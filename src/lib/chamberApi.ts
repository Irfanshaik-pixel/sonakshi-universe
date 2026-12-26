import { buildApiHeaders } from '../context/UniverseContext';
import {
  CHAMBER_VISITOR_UNAVAILABLE_MESSAGE,
  type FinalQuestionChoice,
} from '../../shared/chamber/codexContent';
import type {
  ChamberSubmissionPayload,
  VelvetRabbitStageProgress,
} from '../../shared/chamber/puzzleTypes';
import type { ChamberServerState, WingId } from '../data/chamberStructure';

export interface AcceptAgreementResult {
  ok: boolean;
  state?: ChamberServerState;
  code?: string;
  error?: string;
}

export interface ServerLevelDetail {
  wingId: WingId;
  levelNumber: number;
  unlockStatus: 'locked' | 'available' | 'in_progress' | 'completed';
  contentReadiness: 'published' | 'awaiting_owner_content' | 'structure_only';
  attemptsCount: number;
  cooldownRemainingSeconds: number;
  solvedAt: string | null;
  draftState: Record<string, unknown>;
  discoveredEvidence: string[];
  hintsRevealedCount: number;
  collectedWingOneRelics: Record<string, string>;
  v02StageProgress?: VelvetRabbitStageProgress;
}

export function sanitizeVisitorChamberMessage(rawMessage?: string | null): string {
  if (!rawMessage) return CHAMBER_VISITOR_UNAVAILABLE_MESSAGE;
  if (/postgres|database|database_url|render|sql|503|unavailable|unreachable|connection/i.test(rawMessage)) {
    return CHAMBER_VISITOR_UNAVAILABLE_MESSAGE;
  }
  return rawMessage;
}

export async function fetchChamberServerState(): Promise<{
  ok: boolean;
  state?: ChamberServerState;
  error?: string;
}> {
  try {
    const res = await fetch('/api/chamber/state', {
      method: 'GET',
      credentials: 'include',
      headers: buildApiHeaders(),
    });
    const data = (await res.json().catch(() => null)) as
      | (ChamberServerState & { error?: string })
      | null;

    if (!res.ok || !data) {
      return {
        ok: false,
        state: data ?? undefined,
        error: CHAMBER_VISITOR_UNAVAILABLE_MESSAGE,
      };
    }

    return { ok: true, state: data };
  } catch {
    return {
      ok: false,
      error: CHAMBER_VISITOR_UNAVAILABLE_MESSAGE,
    };
  }
}

export async function submitThresholdAgreement(payload: {
  clausesVersion: string;
  acceptedClauseIds: string[];
  acceptanceConfirmed: boolean;
  finalQuestionAnswer: FinalQuestionChoice | null;
}): Promise<AcceptAgreementResult> {
  try {
    const res = await fetch('/api/chamber/agreement/accept', {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; state?: ChamberServerState; code?: string; error?: string }
      | null;

    if (!res.ok || !data?.ok || !data.state) {
      const fallbackError =
        res.status >= 500 || data?.code === 'DB_UNAVAILABLE'
          ? CHAMBER_VISITOR_UNAVAILABLE_MESSAGE
          : sanitizeVisitorChamberMessage(data?.error);
      return {
        ok: false,
        code: data?.code || 'REQUEST_FAILED',
        error: fallbackError,
      };
    }

    return { ok: true, state: data.state };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: CHAMBER_VISITOR_UNAVAILABLE_MESSAGE,
    };
  }
}

export async function notifyWingFiveCinematicSeen(): Promise<AcceptAgreementResult> {
  try {
    const res = await fetch('/api/chamber/wings/5/unlock-cinematic-seen', {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({}),
    });
    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; state?: ChamberServerState; code?: string; error?: string }
      | null;

    if (!res.ok || !data?.ok || !data.state) {
      return {
        ok: false,
        code: data?.code || 'REQUEST_FAILED',
        error: data?.error || 'Could not record Chronicle unlock state.',
      };
    }

    return { ok: true, state: data.state };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Unable to contact server.',
    };
  }
}

export async function fetchChamberLevelState(
  wingId: WingId,
  levelNumber: number
): Promise<{
  ok: boolean;
  detail?: ServerLevelDetail;
  state?: ChamberServerState;
  code?: string;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/chamber/wings/${wingId}/levels/${levelNumber}`, {
      method: 'GET',
      credentials: 'include',
      headers: buildApiHeaders(),
    });
    const data = (await res.json().catch(() => null)) as
      | {
          ok?: boolean;
          detail?: ServerLevelDetail;
          state?: ChamberServerState;
          code?: string;
          error?: string;
        }
      | null;

    if (!res.ok || !data?.ok || !data.detail) {
      return {
        ok: false,
        code: data?.code || 'DB_UNAVAILABLE',
        error: data?.error || 'PostgreSQL backend is not connected yet.',
      };
    }

    return { ok: true, detail: data.detail, state: data.state };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Unable to contact Secret Chamber backend.',
    };
  }
}

export async function saveChamberLevelCheckpoint(
  wingId: WingId,
  levelNumber: number,
  draftState: Record<string, unknown>,
  discoveredIds: string[]
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/chamber/wings/${wingId}/levels/${levelNumber}/checkpoint`, {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ draftState, discoveredIds }),
    });
    const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Checkpoint save failed.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Unable to reach server for checkpoint.' };
  }
}

export async function requestChamberHint(
  wingId: WingId,
  levelNumber: number,
  hintIndex: number
): Promise<{
  ok: boolean;
  hintsRevealedCount?: number;
  hintText?: string;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/chamber/wings/${wingId}/levels/${levelNumber}/hint`, {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ hintIndex }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      hintsRevealedCount?: number;
      hintText?: string;
      error?: string;
    } | null;

    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Hint unavailable right now.' };
    }
    return {
      ok: true,
      hintsRevealedCount: data.hintsRevealedCount,
      hintText: data.hintText,
    };
  } catch {
    return { ok: false, error: 'Unable to reach server for hint.' };
  }
}

export async function submitChamberAttempt(
  wingId: WingId,
  levelNumber: number,
  submission: ChamberSubmissionPayload
): Promise<{
  ok: boolean;
  correct?: boolean;
  feedback?: string;
  insight?: string;
  sealAwarded?: string;
  cooldownRemainingSeconds?: number;
  stageVerified?: 1 | 2 | 3;
  alreadyCompleted?: boolean;
  v02StageProgress?: VelvetRabbitStageProgress;
  state?: ChamberServerState;
  code?: string;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/chamber/wings/${wingId}/levels/${levelNumber}/attempt`, {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ submission }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      correct?: boolean;
      feedback?: string;
      insight?: string;
      sealAwarded?: string;
      cooldownRemainingSeconds?: number;
      stageVerified?: 1 | 2 | 3;
      alreadyCompleted?: boolean;
      v02StageProgress?: VelvetRabbitStageProgress;
      state?: ChamberServerState;
      code?: string;
      error?: string;
    } | null;

    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        code: data?.code || 'REQUEST_FAILED',
        error: data?.error || 'Could not verify submission.',
        cooldownRemainingSeconds: data?.cooldownRemainingSeconds,
      };
    }

    return {
      ok: true,
      correct: data.correct,
      feedback: data.feedback,
      insight: data.insight,
      sealAwarded: data.sealAwarded,
      cooldownRemainingSeconds: data.cooldownRemainingSeconds,
      stageVerified: data.stageVerified,
      alreadyCompleted: data.alreadyCompleted,
      v02StageProgress: data.v02StageProgress,
      state: data.state,
    };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Unable to contact server for verification.',
    };
  }
}

export async function saveWitnessArchiveProgress(payload: {
  inspectedWitnessIds?: string[];
  crossReferenceNotes?: Record<string, unknown>;
  reconstructionStage?: number;
  submission?: ChamberSubmissionPayload;
}): Promise<{
  ok: boolean;
  archiveEvaluation?: { archiveResolved: boolean; recoveredWord: string | null; feedback: string };
  code?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/chamber/wings/5/witnesses-archive', {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      archiveEvaluation?: { archiveResolved: boolean; recoveredWord: string | null; feedback: string };
      code?: string;
      error?: string;
    } | null;

    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        code: data?.code || 'REQUEST_FAILED',
        error: data?.error || 'Could not update Witnesses Archive.',
      };
    }

    return { ok: true, archiveEvaluation: data.archiveEvaluation };
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Unable to contact server for Witnesses Archive update.',
    };
  }
}

export async function syncChamberCompanionState(payload: {
  zaraTrustLevel: number;
  ashTrustLevel: number;
  lastDialogueCue: string;
  hintKey?: string;
}): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/chamber/companion-state', {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      return { ok: false, error: 'Companion state sync paused until PostgreSQL is configured.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error syncing companion state.' };
  }
}

export type IrfanChapterRoundStatus =
  | 'not_started'
  | 'draft_saved'
  | 'submitted_pending_round'
  | 'evaluation_failed'
  | 'completed_pass';

export interface IrfanExamFinalResult {
  heading: 'YOUR KNOWLEDGE OF IRFAN';
  percentage: number;
  percentageLabel: string;
  status: 'pass' | 'retry';
  message: string;
  sealAwarded?: string;
}

export interface IrfanExamChapterSummary {
  chapterNumber: 1 | 2 | 3 | 4 | 5;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  code: 'IV-01' | 'IV-02' | 'IV-03' | 'IV-04' | 'IV-05';
  title: string;
  answeredCount: number;
  questionCount: 20;
  status: IrfanChapterRoundStatus;
  canSubmit: boolean;
  canRetryEvaluation: boolean;
}

export interface IrfanExamOverview {
  wingId: 4;
  totalQuestions: 100;
  currentRound: number;
  submittedInRoundCount: number;
  roundComplete: boolean;
  passed: boolean;
  chapters: IrfanExamChapterSummary[];
  finalResult: IrfanExamFinalResult | null;
}

export interface IrfanChapterDetail {
  chapter: {
    chapterNumber: 1 | 2 | 3 | 4 | 5;
    roman: 'I' | 'II' | 'III' | 'IV' | 'V';
    code: 'IV-01' | 'IV-02' | 'IV-03' | 'IV-04' | 'IV-05';
    title: string;
    subtitle: string;
    questionCount: 20;
    questions: Array<{ id: number; prompt: string }>;
  };
  draftAnswers: Record<string, string>;
  chapterSummary: IrfanExamChapterSummary;
  overview: IrfanExamOverview;
}

export async function fetchIrfanExamOverviewApi(): Promise<{
  ok: boolean;
  overview?: IrfanExamOverview;
  code?: string;
  error?: string;
}> {
  try {
    const res = await fetch('/api/chamber/wings/4/exam', {
      method: 'GET',
      credentials: 'include',
      headers: buildApiHeaders(),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      overview?: IrfanExamOverview;
      code?: string;
      error?: string;
    } | null;
    if (!res.ok || !data?.ok || !data.overview) {
      return { ok: false, code: data?.code, error: data?.error || 'Could not load examination overview.' };
    }
    return { ok: true, overview: data.overview };
  } catch {
    return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to reach examination server.' };
  }
}

export async function fetchIrfanChapterDetailApi(chapterNumber: number): Promise<{
  ok: boolean;
  detail?: IrfanChapterDetail;
  code?: string;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/chamber/wings/4/exam/chapters/${chapterNumber}`, {
      method: 'GET',
      credentials: 'include',
      headers: buildApiHeaders(),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      detail?: IrfanChapterDetail;
      code?: string;
      error?: string;
    } | null;
    if (!res.ok || !data?.ok || !data.detail) {
      return { ok: false, code: data?.code, error: data?.error || 'Could not load chapter questions.' };
    }
    return { ok: true, detail: data.detail };
  } catch {
    return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to reach examination server.' };
  }
}

export async function saveIrfanChapterDraftApi(
  chapterNumber: number,
  answers: Record<string, string>
): Promise<{
  ok: boolean;
  overview?: IrfanExamOverview;
  answeredCount?: number;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/chamber/wings/4/exam/chapters/${chapterNumber}/draft`, {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ answers }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      overview?: IrfanExamOverview;
      answeredCount?: number;
      error?: string;
    } | null;
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Could not save draft answers.' };
    }
    return { ok: true, overview: data.overview, answeredCount: data.answeredCount };
  } catch {
    return { ok: false, error: 'Unable to reach server while saving draft.' };
  }
}

export async function submitIrfanChapterAttemptApi(
  chapterNumber: number,
  answers: Record<string, string>
): Promise<{
  ok: boolean;
  evaluationStatus?: 'evaluated' | 'evaluation_failed';
  message?: string;
  sealAwarded?: string;
  overview?: IrfanExamOverview;
  code?: string;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/chamber/wings/4/exam/chapters/${chapterNumber}/submit`, {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ answers }),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      evaluationStatus?: 'evaluated' | 'evaluation_failed';
      message?: string;
      sealAwarded?: string;
      overview?: IrfanExamOverview;
      code?: string;
      error?: string;
    } | null;
    if (!res.ok || !data?.ok) {
      return {
        ok: false,
        code: data?.code,
        overview: data?.overview,
        error: data?.error || 'Could not submit chapter answers.',
      };
    }
    return {
      ok: true,
      evaluationStatus: data.evaluationStatus,
      message: data.message,
      sealAwarded: data.sealAwarded,
      overview: data.overview,
    };
  } catch {
    return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to reach examination server.' };
  }
}

export async function retryIrfanChapterEvaluationApi(chapterNumber: number): Promise<{
  ok: boolean;
  evaluationStatus?: 'evaluated' | 'evaluation_failed';
  message?: string;
  sealAwarded?: string;
  overview?: IrfanExamOverview;
  error?: string;
}> {
  try {
    const res = await fetch(`/api/chamber/wings/4/exam/chapters/${chapterNumber}/retry-evaluation`, {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({}),
    });
    const data = (await res.json().catch(() => null)) as {
      ok?: boolean;
      evaluationStatus?: 'evaluated' | 'evaluation_failed';
      message?: string;
      sealAwarded?: string;
      overview?: IrfanExamOverview;
      error?: string;
    } | null;
    if (!res.ok || !data?.ok) {
      return { ok: false, error: data?.error || 'Could not retry evaluation.' };
    }
    return {
      ok: true,
      evaluationStatus: data.evaluationStatus,
      message: data.message,
      sealAwarded: data.sealAwarded,
      overview: data.overview,
    };
  } catch {
    return { ok: false, error: 'Unable to reach examination server.' };
  }
}

