import type { PoolClient } from 'pg';
import {
  DatabaseUnavailableError,
  isDatabaseConfigured,
  withChamberTransaction,
} from '../db/pool.ts';
import { ensureChamberMigrations } from '../db/migrate.ts';
import { isAgreementRowAuthorizedForV2 } from './agreement.ts';
import {
  getChapterQuestionRecords,
  getIrfanChapterMeta,
  getPublicChapterQuestions,
  IRFAN_EXAM_CHAPTERS,
  type IrfanChapterNumber,
  type PublicIrfanChapterPayload,
} from './irfanExamKey.ts';
import {
  evaluateIrfanChapterWithGemini,
  type IrfanBatchEvaluatorFn,
} from './irfanExamEvaluator.ts';

const FORBIDDEN_SUBMISSION_FIELDS = [
  'rawScore',
  'raw_score',
  'score',
  'marks',
  'percentage',
  'passed',
  'awardedMark',
  'awarded_mark',
  'completed',
  'sealEarned',
  'seal_earned',
  'unlockStatus',
  'unlock_status',
  'status',
  'correct',
  'isCorrect',
  'evaluatorNotes',
] as const;

const MAX_ANSWER_LENGTH = 2000;

export type IrfanChapterRoundStatus =
  | 'not_started'
  | 'draft_saved'
  | 'submitted_pending_round'
  | 'evaluation_failed'
  | 'completed_pass';

export interface IrfanExamFinalResultPayload {
  heading: 'YOUR KNOWLEDGE OF IRFAN';
  percentage: number;
  percentageLabel: string;
  status: 'pass' | 'retry';
  message: string;
  sealAwarded?: string;
}

export interface IrfanExamChapterSummary {
  chapterNumber: IrfanChapterNumber;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  code: 'IV-01' | 'IV-02' | 'IV-03' | 'IV-04' | 'IV-05';
  title: string;
  answeredCount: number;
  questionCount: 20;
  status: IrfanChapterRoundStatus;
  canSubmit: boolean;
  canRetryEvaluation: boolean;
}

export interface IrfanExamOverviewPayload {
  wingId: 4;
  totalQuestions: 100;
  currentRound: number;
  submittedInRoundCount: number;
  roundComplete: boolean;
  passed: boolean;
  chapters: IrfanExamChapterSummary[];
  /** Present ONLY when all 5 chapters in the current round are evaluated. Never contains per-chapter or per-question scores. */
  finalResult: IrfanExamFinalResultPayload | null;
}

export interface IrfanChapterDetailPayload {
  chapter: PublicIrfanChapterPayload;
  draftAnswers: Record<string, string>;
  chapterSummary: IrfanExamChapterSummary;
  overview: IrfanExamOverviewPayload;
}

export type IrfanExamServiceResult<T> =
  | ({ ok: true } & T)
  | {
      ok: false;
      status: number;
      code: string;
      error: string;
      overview?: IrfanExamOverviewPayload;
    };

function isValidChapterNumber(num: number): num is IrfanChapterNumber {
  return Number.isInteger(num) && num >= 1 && num <= 5;
}

export function findForgedExamFields(body: unknown): string[] {
  if (!body || typeof body !== 'object') return [];
  const rec = body as Record<string, unknown>;
  return FORBIDDEN_SUBMISSION_FIELDS.filter((field) => field in rec);
}

function formatPercentageLabel(pct: number): string {
  if (Number.isInteger(pct)) return `${pct}%`;
  return `${pct.toFixed(1)}%`;
}

export function buildFinalExamResult(
  totalScoreOutOf100: number,
  includeSealAwarded = false
): IrfanExamFinalResultPayload {
  const clamped = Math.max(0, Math.min(100, Math.round(totalScoreOutOf100 * 2) / 2));
  const passed = clamped === 100;
  return {
    heading: 'YOUR KNOWLEDGE OF IRFAN',
    percentage: clamped,
    percentageLabel: formatPercentageLabel(clamped),
    status: passed ? 'pass' : 'retry',
    message: passed
      ? 'Every detail remembered. The Architect recognises you.'
      : 'The examination remains incomplete.',
    ...(passed && includeSealAwarded ? { sealAwarded: 'Seal of the Architect' } : {}),
  };
}

function sanitizeDraftAnswersMap(
  chapterNumber: IrfanChapterNumber,
  rawAnswers: unknown
): { ok: true; answers: Record<string, string> } | { ok: false; error: string } {
  if (!rawAnswers || typeof rawAnswers !== 'object' || Array.isArray(rawAnswers)) {
    return { ok: false, error: 'Answers payload must be an object mapping question IDs to text.' };
  }
  const questions = getChapterQuestionRecords(chapterNumber);
  const validIds = new Set(questions.map((q) => String(q.id)));
  const cleaned: Record<string, string> = {};

  for (const [k, v] of Object.entries(rawAnswers as Record<string, unknown>)) {
    if (!validIds.has(k)) {
      return { ok: false, error: `Question ID ${k} does not belong to Chapter ${chapterNumber}.` };
    }
    if (typeof v !== 'string') {
      return { ok: false, error: `Answer for question ${k} must be typed text.` };
    }
    cleaned[k] = v.replace(/\u0000/g, '').slice(0, MAX_ANSWER_LENGTH);
  }
  return { ok: true, answers: cleaned };
}

export function validateCompleteChapterSubmission(
  chapterNumber: IrfanChapterNumber,
  rawAnswers: unknown
):
  | { ok: true; answersByQuestionId: Record<number, string> }
  | { ok: false; code: string; error: string } {
  const sanitized = sanitizeDraftAnswersMap(chapterNumber, rawAnswers);
  if (!sanitized.ok) {
    return { ok: false, code: 'INVALID_ANSWERS_PAYLOAD', error: sanitized.error };
  }

  const questions = getChapterQuestionRecords(chapterNumber);
  const out: Record<number, string> = {};
  let missingCount = 0;

  for (const q of questions) {
    const val = (sanitized.answers[String(q.id)] ?? '').trim();
    if (!val) {
      missingCount += 1;
    } else {
      out[q.id] = val;
    }
  }

  if (missingCount > 0) {
    return {
      ok: false,
      code: 'INCOMPLETE_CHAPTER',
      error: `All 20 questions in this chapter must be answered before submission (${missingCount} remaining).`,
    };
  }

  return { ok: true, answersByQuestionId: out };
}

async function resolveAuthorizedProfileTx(
  client: PoolClient,
  visitorKey: string
): Promise<
  | { ok: true; profileId: string }
  | { ok: false; status: number; code: string; error: string }
> {
  const profileRes = await client.query<{ id: string }>(
    `SELECT id FROM chamber_profiles WHERE visitor_key = $1`,
    [visitorKey]
  );
  const profileId = profileRes.rows[0]?.id;
  if (!profileId) {
    return {
      ok: false,
      status: 403,
      code: 'AGREEMENT_REQUIRED',
      error: 'Fresh acceptance of The Codex of Entry is required before entering The Secret Chamber.',
    };
  }

  const agRes = await client.query<{
    clauses_version: string;
    accepted_clause_ids: unknown;
    final_question_answer: string | null;
    liked_irfan: boolean | null;
    acceptance_confirmed: boolean | null;
  }>(
    `SELECT clauses_version, accepted_clause_ids, final_question_answer, liked_irfan, acceptance_confirmed
       FROM chamber_agreements
      WHERE profile_id = $1`,
    [profileId]
  );

  if (!isAgreementRowAuthorizedForV2(agRes.rows[0])) {
    return {
      ok: false,
      status: 403,
      code: 'AGREEMENT_REQUIRED',
      error: 'Fresh acceptance of The Codex of Entry is required before entering The Secret Chamber.',
    };
  }

  const wingRes = await client.query<{ unlock_status: string }>(
    `SELECT unlock_status FROM chamber_wing_states WHERE profile_id = $1 AND wing_id = 4`,
    [profileId]
  );
  if (!wingRes.rows[0] || wingRes.rows[0].unlock_status === 'locked') {
    return {
      ok: false,
      status: 403,
      code: 'WING_LOCKED',
      error: 'Wing IV is currently locked.',
    };
  }

  return { ok: true, profileId };
}

interface InternalAttemptRow {
  id: string;
  chapter_number: number;
  attempt_number: number;
  status: 'pending_evaluation' | 'evaluated' | 'evaluation_failed';
  raw_score: string | null;
  passed: boolean;
}

async function computeOverviewTx(
  client: PoolClient,
  profileId: string
): Promise<{
  overview: IrfanExamOverviewPayload;
  latestByChapter: Map<number, InternalAttemptRow>;
  draftsByChapter: Map<number, Record<string, string>>;
  activeRound: number;
  wingCompleted: boolean;
}> {
  const wingRes = await client.query<{ unlock_status: string; seal_earned: boolean }>(
    `SELECT unlock_status, seal_earned
       FROM chamber_wing_states
      WHERE profile_id = $1 AND wing_id = 4`,
    [profileId]
  );
  const wingCompleted = Boolean(wingRes.rows[0]?.seal_earned);

  const draftsRes = await client.query<{
    chapter_number: number;
    answers: Record<string, string> | null;
  }>(
    `SELECT chapter_number, answers
       FROM chamber_irfan_exam_drafts
      WHERE profile_id = $1`,
    [profileId]
  );
  const draftsByChapter = new Map<number, Record<string, string>>();
  for (const row of draftsRes.rows) {
    draftsByChapter.set(row.chapter_number, row.answers ?? {});
  }

  const attemptsRes = await client.query<InternalAttemptRow>(
    `SELECT DISTINCT ON (chapter_number)
       id, chapter_number, attempt_number, status, raw_score::text, passed
       FROM chamber_irfan_exam_attempts
      WHERE profile_id = $1
      ORDER BY chapter_number, attempt_number DESC`,
    [profileId]
  );
  const latestByChapter = new Map<number, InternalAttemptRow>();
  let maxAttemptNum = 0;
  for (const row of attemptsRes.rows) {
    latestByChapter.set(row.chapter_number, row);
    if (row.attempt_number > maxAttemptNum) {
      maxAttemptNum = row.attempt_number;
    }
  }

  const activeRound = Math.max(1, maxAttemptNum);

  let evaluatedInActiveRound = 0;
  let totalScoreInActiveRound = 0;
  let allFiveInActiveRound = true;

  for (const meta of IRFAN_EXAM_CHAPTERS) {
    const latest = latestByChapter.get(meta.chapterNumber);
    if (!latest || latest.attempt_number !== activeRound) {
      allFiveInActiveRound = false;
      continue;
    }
    if (latest.status === 'evaluated' && latest.raw_score !== null) {
      evaluatedInActiveRound += 1;
      totalScoreInActiveRound += Number(latest.raw_score);
    } else {
      allFiveInActiveRound = false;
    }
  }

  const roundComplete = maxAttemptNum >= 1 && allFiveInActiveRound && evaluatedInActiveRound === 5;
  const passed = wingCompleted || (roundComplete && totalScoreInActiveRound === 100);
  const finalResult = roundComplete
    ? buildFinalExamResult(totalScoreInActiveRound, passed)
    : null;

  // Next round can start ONLY after the previous round completed with retry status.
  const canStartNewRound = roundComplete && !passed;

  const chapters: IrfanExamChapterSummary[] = IRFAN_EXAM_CHAPTERS.map((meta) => {
    const draft = draftsByChapter.get(meta.chapterNumber) ?? {};
    const answeredCount = getChapterQuestionRecords(meta.chapterNumber).reduce(
      (acc, q) => acc + ((draft[String(q.id)] ?? '').trim().length > 0 ? 1 : 0),
      0
    );
    const latest = latestByChapter.get(meta.chapterNumber);

    let status: IrfanChapterRoundStatus = answeredCount > 0 ? 'draft_saved' : 'not_started';
    let canSubmit = !passed;
    let canRetryEvaluation = false;

    if (passed) {
      status = 'completed_pass';
      canSubmit = false;
    } else if (latest && latest.attempt_number === activeRound) {
      if (latest.status === 'evaluation_failed' || latest.status === 'pending_evaluation') {
        status = 'evaluation_failed';
        canSubmit = false;
        canRetryEvaluation = latest.status === 'evaluation_failed';
      } else if (latest.status === 'evaluated') {
        status = 'submitted_pending_round';
        // Lock chapter during active incomplete round to prevent delta-probing / substitution.
        canSubmit = canStartNewRound;
      }
    }

    return {
      chapterNumber: meta.chapterNumber,
      roman: meta.roman,
      code: meta.code,
      title: meta.title,
      answeredCount,
      questionCount: 20,
      status,
      canSubmit,
      canRetryEvaluation,
    };
  });

  const submittedInRoundCount = IRFAN_EXAM_CHAPTERS.reduce((acc, meta) => {
    const latest = latestByChapter.get(meta.chapterNumber);
    return acc + (latest && latest.attempt_number === activeRound && latest.status === 'evaluated' ? 1 : 0);
  }, 0);

  return {
    overview: {
      wingId: 4,
      totalQuestions: 100,
      currentRound: canStartNewRound ? activeRound + 1 : activeRound,
      submittedInRoundCount,
      roundComplete,
      passed,
      chapters,
      finalResult,
    },
    latestByChapter,
    draftsByChapter,
    activeRound,
    wingCompleted,
  };
}

async function finalizePassIfPerfectTx(
  client: PoolClient,
  profileId: string
): Promise<boolean> {
  const { overview, wingCompleted } = await computeOverviewTx(client, profileId);
  if (wingCompleted) return true;
  if (!overview.roundComplete || !overview.finalResult || overview.finalResult.status !== 'pass') {
    return false;
  }

  // Atomically mark all 5 Wing IV levels completed and award Seal of the Architect.
  await client.query(
    `UPDATE chamber_level_states
        SET unlock_status = 'completed',
            cooldown_until = NULL,
            solved_at = COALESCE(solved_at, NOW()),
            updated_at = NOW()
      WHERE profile_id = $1
        AND wing_id = 4
        AND level_number BETWEEN 1 AND 5`,
    [profileId]
  );

  await client.query(
    `UPDATE chamber_wing_states
        SET unlock_status = 'completed',
            seal_earned = TRUE,
            seal_earned_at = COALESCE(seal_earned_at, NOW()),
            updated_at = NOW()
      WHERE profile_id = $1
        AND wing_id = 4`,
    [profileId]
  );

  // Preserve exact existing Wing V unlock rule: all four seals I–IV required.
  const firstFourRes = await client.query<{ cnt: string }>(
    `SELECT COUNT(*)::text AS cnt
       FROM chamber_wing_states
      WHERE profile_id = $1 AND wing_id BETWEEN 1 AND 4 AND seal_earned = TRUE`,
    [profileId]
  );
  if (Number(firstFourRes.rows[0]?.cnt ?? '0') === 4) {
    await client.query(
      `UPDATE chamber_wing_states
          SET unlock_status = CASE WHEN unlock_status = 'locked' THEN 'available' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 5`,
      [profileId]
    );
    await client.query(
      `UPDATE chamber_level_states
          SET unlock_status = CASE WHEN unlock_status = 'locked' THEN 'available' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 5 AND level_number IN (1, 2)`,
      [profileId]
    );
  }

  return true;
}

export async function fetchIrfanExamOverview(
  visitorKey: string
): Promise<IrfanExamServiceResult<{ overview: IrfanExamOverviewPayload }>> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Wing IV examination state cannot be loaded.'
    );
  }
  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const auth = await resolveAuthorizedProfileTx(client, visitorKey);
    if (!auth.ok) return auth;
    const { overview } = await computeOverviewTx(client, auth.profileId);
    return { ok: true, overview };
  });
}

export async function fetchIrfanChapterDetail(
  visitorKey: string,
  chapterNumberInput: number
): Promise<IrfanExamServiceResult<{ detail: IrfanChapterDetailPayload }>> {
  if (!isValidChapterNumber(chapterNumberInput)) {
    return { ok: false, status: 400, code: 'INVALID_CHAPTER', error: 'Invalid chapter number.' };
  }
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Wing IV examination questions cannot be loaded.'
    );
  }
  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const auth = await resolveAuthorizedProfileTx(client, visitorKey);
    if (!auth.ok) return auth;

    const { overview, draftsByChapter } = await computeOverviewTx(client, auth.profileId);
    const chapterSummary = overview.chapters.find((c) => c.chapterNumber === chapterNumberInput)!;
    const draftAnswers = draftsByChapter.get(chapterNumberInput) ?? {};

    return {
      ok: true,
      detail: {
        chapter: getPublicChapterQuestions(chapterNumberInput),
        draftAnswers,
        chapterSummary,
        overview,
      },
    };
  });
}

export async function saveIrfanChapterDraft(
  visitorKey: string,
  chapterNumberInput: number,
  body: unknown
): Promise<IrfanExamServiceResult<{ overview: IrfanExamOverviewPayload; answeredCount: number }>> {
  if (!isValidChapterNumber(chapterNumberInput)) {
    return { ok: false, status: 400, code: 'INVALID_CHAPTER', error: 'Invalid chapter number.' };
  }

  const forged = findForgedExamFields(body);
  if (forged.length > 0) {
    return {
      ok: false,
      status: 400,
      code: 'FORGED_EXAM_FIELD',
      error: `Authoritative examination fields (${forged.join(', ')}) cannot be supplied by the client.`,
    };
  }

  const rawAnswers = (body as { answers?: unknown } | null)?.answers;
  const sanitized = sanitizeDraftAnswersMap(chapterNumberInput, rawAnswers);
  if (!sanitized.ok) {
    return { ok: false, status: 400, code: 'INVALID_ANSWERS_PAYLOAD', error: sanitized.error };
  }

  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Draft answers cannot be saved.'
    );
  }
  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const auth = await resolveAuthorizedProfileTx(client, visitorKey);
    if (!auth.ok) return auth;

    const existingWing = await client.query<{ seal_earned: boolean }>(
      `SELECT seal_earned FROM chamber_wing_states WHERE profile_id = $1 AND wing_id = 4`,
      [auth.profileId]
    );
    if (existingWing.rows[0]?.seal_earned) {
      return {
        ok: false,
        status: 409,
        code: 'EXAM_ALREADY_PASSED',
        error: 'The Irfan Trials have already been completed.',
      };
    }

    await client.query(
      `INSERT INTO chamber_irfan_exam_drafts (profile_id, chapter_number, answers, updated_at)
       VALUES ($1, $2, $3::jsonb, NOW())
       ON CONFLICT (profile_id, chapter_number) DO UPDATE
         SET answers = EXCLUDED.answers,
             updated_at = NOW()`,
      [auth.profileId, chapterNumberInput, JSON.stringify(sanitized.answers)]
    );

    await client.query(
      `UPDATE chamber_level_states
          SET unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 4 AND level_number = $2`,
      [auth.profileId, chapterNumberInput]
    );

    await client.query(
      `UPDATE chamber_wing_states
          SET unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 4`,
      [auth.profileId]
    );

    const { overview } = await computeOverviewTx(client, auth.profileId);
    const chapterSummary = overview.chapters.find((c) => c.chapterNumber === chapterNumberInput)!;
    return {
      ok: true,
      overview,
      answeredCount: chapterSummary.answeredCount,
    };
  });
}

export async function submitIrfanChapterAttempt(
  visitorKey: string,
  chapterNumberInput: number,
  body: unknown,
  evaluator: IrfanBatchEvaluatorFn = evaluateIrfanChapterWithGemini
): Promise<
  IrfanExamServiceResult<{
    overview: IrfanExamOverviewPayload;
    evaluationStatus: 'evaluated' | 'evaluation_failed';
    message: string;
    sealAwarded?: string;
  }>
> {
  if (!isValidChapterNumber(chapterNumberInput)) {
    return { ok: false, status: 400, code: 'INVALID_CHAPTER', error: 'Invalid chapter number.' };
  }

  const forged = findForgedExamFields(body);
  if (forged.length > 0) {
    return {
      ok: false,
      status: 400,
      code: 'FORGED_EXAM_FIELD',
      error: `Authoritative examination fields (${forged.join(', ')}) cannot be supplied by the client.`,
    };
  }

  const validated = validateCompleteChapterSubmission(
    chapterNumberInput,
    (body as { answers?: unknown } | null)?.answers
  );
  if (!validated.ok) {
    return {
      ok: false,
      status: 400,
      code: validated.code,
      error: validated.error,
    };
  }

  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Examination submissions require the database.'
    );
  }
  await ensureChamberMigrations();

  // Phase 1 TX: Persist immutable attempt + all 20 typed answers BEFORE calling Gemini.
  const prepared = await withChamberTransaction(async (client) => {
    const auth = await resolveAuthorizedProfileTx(client, visitorKey);
    if (!auth.ok) return auth;

    const { overview, latestByChapter } = await computeOverviewTx(client, auth.profileId);
    const chapterSummary = overview.chapters.find((c) => c.chapterNumber === chapterNumberInput)!;

    if (overview.passed) {
      return {
        ok: false as const,
        status: 409,
        code: 'EXAM_ALREADY_PASSED',
        error: 'The Irfan Trials have already been completed.',
        overview,
      };
    }

    if (!chapterSummary.canSubmit) {
      return {
        ok: false as const,
        status: 409,
        code: chapterSummary.canRetryEvaluation
          ? 'EVALUATION_RETRY_REQUIRED'
          : 'CHAPTER_ALREADY_SUBMITTED_IN_ROUND',
        error: chapterSummary.canRetryEvaluation
          ? 'Your saved answers for this chapter are awaiting evaluation retry.'
          : 'This chapter has already been submitted in the current examination round. Complete the remaining chapters first.',
        overview,
      };
    }

    const prevLatest = latestByChapter.get(chapterNumberInput);
    const nextAttemptNumber = (prevLatest?.attempt_number ?? 0) + 1;

    // Persist draft too so user answers survive regardless of outcome.
    const draftPayload: Record<string, string> = {};
    for (const [qId, text] of Object.entries(validated.answersByQuestionId)) {
      draftPayload[qId] = text;
    }
    await client.query(
      `INSERT INTO chamber_irfan_exam_drafts (profile_id, chapter_number, answers, updated_at)
       VALUES ($1, $2, $3::jsonb, NOW())
       ON CONFLICT (profile_id, chapter_number) DO UPDATE
         SET answers = EXCLUDED.answers,
             updated_at = NOW()`,
      [auth.profileId, chapterNumberInput, JSON.stringify(draftPayload)]
    );

    const attemptInsert = await client.query<{ id: string }>(
      `INSERT INTO chamber_irfan_exam_attempts (
         profile_id, wing_id, chapter_number, attempt_number, status, total_questions
       )
       VALUES ($1, 4, $2, $3, 'pending_evaluation', 20)
       RETURNING id`,
      [auth.profileId, chapterNumberInput, nextAttemptNumber]
    );
    const attemptId = attemptInsert.rows[0].id;

    const questions = getChapterQuestionRecords(chapterNumberInput);
    for (const q of questions) {
      await client.query(
        `INSERT INTO chamber_irfan_exam_answers (
           attempt_id, profile_id, chapter_number, question_id, answer_text, evaluator_status
         )
         VALUES ($1, $2, $3, $4, $5, 'pending')`,
        [attemptId, auth.profileId, chapterNumberInput, q.id, validated.answersByQuestionId[q.id]]
      );
    }

    await client.query(
      `UPDATE chamber_level_states
          SET attempts_count = attempts_count + 1,
              unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 4 AND level_number = $2`,
      [auth.profileId, chapterNumberInput]
    );

    await client.query(
      `UPDATE chamber_wing_states
          SET unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 4`,
      [auth.profileId]
    );

    return {
      ok: true as const,
      profileId: auth.profileId,
      attemptId,
      attemptNumber: nextAttemptNumber,
    };
  });

  if (!prepared.ok) return prepared;

  // Phase 2 (outside DB transaction): Run free-tier Gemini semantic evaluation.
  const questions = getChapterQuestionRecords(chapterNumberInput);
  const evalOutcome = await evaluator(questions, validated.answersByQuestionId);

  // Phase 3 TX: Persist evaluation outcome (or preserve answers marked failed, never correct).
  return withChamberTransaction(async (client) => {
    if (!evalOutcome.ok) {
      await client.query(
        `UPDATE chamber_irfan_exam_attempts
            SET status = 'evaluation_failed',
                raw_score = NULL,
                passed = FALSE,
                evaluation_error = $2
          WHERE id = $1`,
        [prepared.attemptId, evalOutcome.code]
      );
      await client.query(
        `UPDATE chamber_irfan_exam_answers
            SET awarded_mark = NULL,
                evaluator_status = 'failed'
          WHERE attempt_id = $1`,
        [prepared.attemptId]
      );
      await client.query(
        `INSERT INTO chamber_attempt_logs (profile_id, target_scope, wing_id, level_number, succeeded, cooldown_applied_seconds)
         VALUES ($1, 'main_level', 4, $2, FALSE, 0)`,
        [prepared.profileId, chapterNumberInput]
      );
      const { overview } = await computeOverviewTx(client, prepared.profileId);
      return {
        ok: true,
        evaluationStatus: 'evaluation_failed',
        message: evalOutcome.error,
        overview,
      };
    }

    let chapterTotal = 0;
    for (const s of evalOutcome.scores) {
      chapterTotal += s.mark;
      await client.query(
        `UPDATE chamber_irfan_exam_answers
            SET awarded_mark = $3,
                evaluator_status = 'scored',
                evaluator_notes = $4
          WHERE attempt_id = $1 AND question_id = $2`,
        [prepared.attemptId, s.questionId, s.mark, s.internalNote]
      );
    }

    // Round safely to nearest 0.5
    const normalizedScore = Math.round(chapterTotal * 2) / 2;
    const chapterPerfect = normalizedScore === 20;

    await client.query(
      `UPDATE chamber_irfan_exam_attempts
          SET status = 'evaluated',
              raw_score = $2,
              passed = $3,
              evaluation_model = $4,
              evaluation_error = NULL,
              evaluated_at = NOW()
        WHERE id = $1`,
      [prepared.attemptId, normalizedScore, chapterPerfect, evalOutcome.model]
    );

    const passedAllFive = await finalizePassIfPerfectTx(client, prepared.profileId);

    await client.query(
      `INSERT INTO chamber_attempt_logs (profile_id, target_scope, wing_id, level_number, succeeded, cooldown_applied_seconds)
       VALUES ($1, 'main_level', 4, $2, $3, 0)`,
      [prepared.profileId, chapterNumberInput, passedAllFive]
    );

    const { overview } = await computeOverviewTx(client, prepared.profileId);
    const meta = getIrfanChapterMeta(chapterNumberInput)!;
    return {
      ok: true,
      evaluationStatus: 'evaluated',
      message: overview.roundComplete
        ? overview.finalResult!.message
        : `Chapter ${meta.roman} recorded. Complete all five chapters to receive your final result.`,
      ...(passedAllFive ? { sealAwarded: 'Seal of the Architect' } : {}),
      overview,
    };
  });
}

/**
 * Retries Gemini evaluation on an existing immutable `'evaluation_failed'` attempt
 * WITHOUT allowing the examinee to substitute any submitted answer.
 */
export async function retryIrfanChapterEvaluation(
  visitorKey: string,
  chapterNumberInput: number,
  evaluator: IrfanBatchEvaluatorFn = evaluateIrfanChapterWithGemini
): Promise<
  IrfanExamServiceResult<{
    overview: IrfanExamOverviewPayload;
    evaluationStatus: 'evaluated' | 'evaluation_failed';
    message: string;
    sealAwarded?: string;
  }>
> {
  if (!isValidChapterNumber(chapterNumberInput)) {
    return { ok: false, status: 400, code: 'INVALID_CHAPTER', error: 'Invalid chapter number.' };
  }
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Evaluation retry requires the database.'
    );
  }
  await ensureChamberMigrations();

  const loaded = await withChamberTransaction(async (client) => {
    const auth = await resolveAuthorizedProfileTx(client, visitorKey);
    if (!auth.ok) return auth;

    const attemptRes = await client.query<{
      id: string;
      status: string;
    }>(
      `SELECT id, status
         FROM chamber_irfan_exam_attempts
        WHERE profile_id = $1 AND chapter_number = $2
        ORDER BY attempt_number DESC
        LIMIT 1`,
      [auth.profileId, chapterNumberInput]
    );
    const latest = attemptRes.rows[0];
    if (!latest || latest.status !== 'evaluation_failed') {
      return {
        ok: false as const,
        status: 409,
        code: 'NO_FAILED_EVALUATION',
        error: 'There is no pending failed evaluation to retry for this chapter.',
      };
    }

    const ansRes = await client.query<{ question_id: number; answer_text: string }>(
      `SELECT question_id, answer_text
         FROM chamber_irfan_exam_answers
        WHERE attempt_id = $1
        ORDER BY question_id ASC`,
      [latest.id]
    );
    const answersByQuestionId: Record<number, string> = {};
    for (const r of ansRes.rows) {
      answersByQuestionId[r.question_id] = r.answer_text;
    }

    return {
      ok: true as const,
      profileId: auth.profileId,
      attemptId: latest.id,
      answersByQuestionId,
    };
  });

  if (!loaded.ok) return loaded;

  const questions = getChapterQuestionRecords(chapterNumberInput);
  const evalOutcome = await evaluator(questions, loaded.answersByQuestionId);

  return withChamberTransaction(async (client) => {
    if (!evalOutcome.ok) {
      await client.query(
        `UPDATE chamber_irfan_exam_attempts
            SET status = 'evaluation_failed',
                raw_score = NULL,
                passed = FALSE,
                evaluation_error = $2
          WHERE id = $1`,
        [loaded.attemptId, evalOutcome.code]
      );
      const { overview } = await computeOverviewTx(client, loaded.profileId);
      return {
        ok: true,
        evaluationStatus: 'evaluation_failed',
        message: evalOutcome.error,
        overview,
      };
    }

    let chapterTotal = 0;
    for (const s of evalOutcome.scores) {
      chapterTotal += s.mark;
      await client.query(
        `UPDATE chamber_irfan_exam_answers
            SET awarded_mark = $3,
                evaluator_status = 'scored',
                evaluator_notes = $4
          WHERE attempt_id = $1 AND question_id = $2`,
        [loaded.attemptId, s.questionId, s.mark, s.internalNote]
      );
    }

    const normalizedScore = Math.round(chapterTotal * 2) / 2;
    await client.query(
      `UPDATE chamber_irfan_exam_attempts
          SET status = 'evaluated',
              raw_score = $2,
              passed = $3,
              evaluation_model = $4,
              evaluation_error = NULL,
              evaluated_at = NOW()
        WHERE id = $1`,
      [loaded.attemptId, normalizedScore, normalizedScore === 20, evalOutcome.model]
    );

    const passedAllFive = await finalizePassIfPerfectTx(client, loaded.profileId);
    const { overview } = await computeOverviewTx(client, loaded.profileId);
    const meta = getIrfanChapterMeta(chapterNumberInput)!;
    return {
      ok: true,
      evaluationStatus: 'evaluated',
      message: overview.roundComplete
        ? overview.finalResult!.message
        : `Chapter ${meta.roman} recorded. Complete all five chapters to receive your final result.`,
      ...(passedAllFive ? { sealAwarded: 'Seal of the Architect' } : {}),
      overview,
    };
  });
}
