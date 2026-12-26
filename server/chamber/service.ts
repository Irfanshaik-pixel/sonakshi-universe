import crypto from 'node:crypto';
import type { PoolClient } from 'pg';
import {
  checkDatabaseHealth,
  DatabaseUnavailableError,
  isDatabaseConfigured,
  withChamberTransaction,
} from '../db/pool.ts';
import { ensureChamberMigrations } from '../db/migrate.ts';
import {
  CHAMBER_AGREEMENT_CONFIG,
  isAgreementReadyForActivation,
  isAgreementRowAuthorizedForV2,
  validateAgreementAcceptanceSubmission,
} from './agreement.ts';
import {
  CHAMBER_LEVEL_DISTRIBUTION,
  CHAMBER_WINGS_REGISTRY,
  TOTAL_MAIN_LEVELS,
} from './registry.ts';
import type { FinalQuestionChoice } from '../../shared/chamber/codexContent.ts';
import type {
  ChamberLevelStatePayload,
  ChamberStateResponse,
  ChamberWingStatePayload,
  GameplayUnlockStatus,
  WingId,
} from './types.ts';
import type {
  ChamberSubmissionPayload,
  VelvetRabbitStageProgress,
} from '../../shared/chamber/puzzleTypes.ts';
import { getTrialByWingAndLevel } from '../../shared/chamber/trialCatalog.ts';
import { validateChamberSubmission } from '../../shared/chamber/puzzleEvaluators.ts';
import {
  extractServerOwnedVelvetRabbitProgress,
  extractServerVerifiedTokens,
  findForgedProgressionFields,
  sanitizeCheckpointDiscoveredIds,
  sanitizeVelvetRabbitDraftState,
  stripReservedFieldsFromGenericDraft,
  V02_VERIFIED_EVIDENCE_STATUS_KEY,
  V02_VERIFIED_EVIDENCE_TOKEN,
  validateVelvetRabbitStageSubmission,
} from './velvetRabbitVerifier.ts';

function buildLockedWingsSnapshot(): ChamberWingStatePayload[] {
  return CHAMBER_WINGS_REGISTRY.map((wing) => ({
    wingId: wing.wingId,
    roman: wing.roman,
    slug: wing.slug,
    title: wing.title,
    subtitle: wing.subtitle,
    sealName: wing.sealName,
    levelCount: wing.levelCount,
    completedLevelsCount: 0,
    unlockStatus: 'locked',
    contentReadiness: wing.contentReadiness,
    sealEarned: false,
    sealEarnedAt: null,
    cinematicSeen: false,
    levels: wing.levels.map((lvl) => ({
      wingId: lvl.wingId,
      levelNumber: lvl.levelNumber,
      code: lvl.code,
      title: lvl.title,
      mechanicTag: lvl.mechanicTag,
      unlockStatus: 'locked',
      contentReadiness: lvl.contentReadiness,
      attemptsCount: 0,
      cooldownRemainingSeconds: 0,
      solvedAt: null,
    })),
  }));
}

export function buildUnconfiguredChamberState(reason: string): ChamberStateResponse {
  return {
    backendConfigured: isDatabaseConfigured(),
    backendConnected: false,
    profileInitialized: false,
    totalMainLevels: TOTAL_MAIN_LEVELS,
    levelDistribution: CHAMBER_LEVEL_DISTRIBUTION,
    sealsEarnedCount: 0,
    agreement: {
      accepted: false,
      acceptedAt: null,
      finalQuestionAnswer: null,
      clausesVersion: CHAMBER_AGREEMENT_CONFIG.version,
      clausesPublished: CHAMBER_AGREEMENT_CONFIG.clausesPublished,
      readyForActivation: isAgreementReadyForActivation(),
      bookTitle: CHAMBER_AGREEMENT_CONFIG.bookTitle,
      subtitle: CHAMBER_AGREEMENT_CONFIG.subtitle,
      preamble: CHAMBER_AGREEMENT_CONFIG.preamble,
      clauses: CHAMBER_AGREEMENT_CONFIG.clauses,
      finalQuestion: CHAMBER_AGREEMENT_CONFIG.finalQuestion,
    },
    wings: buildLockedWingsSnapshot(),
    convergenceHall: {
      unlockStatus: 'locked',
      contentReadiness: 'awaiting_owner_content',
    },
    finalChamber: {
      unlockStatus: 'locked',
      contentReadiness: 'awaiting_owner_content',
    },
    unavailableReason: reason,
  };
}

async function ensureWingAndLevelRowsForProfile(
  client: PoolClient,
  profileId: string
): Promise<void> {
  for (const wing of CHAMBER_WINGS_REGISTRY) {
    await client.query(
      `INSERT INTO chamber_wing_states (profile_id, wing_id, total_levels, unlock_status, seal_earned, cinematic_seen)
       VALUES ($1, $2, $3, 'locked', FALSE, FALSE)
       ON CONFLICT (profile_id, wing_id) DO NOTHING`,
      [profileId, wing.wingId, wing.levelCount]
    );

    for (const lvl of wing.levels) {
      await client.query(
        `INSERT INTO chamber_level_states (profile_id, wing_id, level_number, unlock_status)
         VALUES ($1, $2, $3, 'locked')
         ON CONFLICT (profile_id, wing_id, level_number) DO NOTHING`,
        [profileId, wing.wingId, lvl.levelNumber]
      );
    }
  }
}

async function getOrCreateProfileTx(
  client: PoolClient,
  visitorKey: string
): Promise<{
  id: string;
  visitor_key: string;
  convergence_unlocked: boolean;
  convergence_solved_at: Date | null;
  final_chamber_unlocked: boolean;
  final_chamber_completed_at: Date | null;
}> {
  const existing = await client.query<{
    id: string;
    visitor_key: string;
    convergence_unlocked: boolean;
    convergence_solved_at: Date | null;
    final_chamber_unlocked: boolean;
    final_chamber_completed_at: Date | null;
  }>(
    `SELECT id, visitor_key, convergence_unlocked, convergence_solved_at,
            final_chamber_unlocked, final_chamber_completed_at
       FROM chamber_profiles
      WHERE visitor_key = $1`,
    [visitorKey]
  );

  if (existing.rows[0]) {
    await ensureWingAndLevelRowsForProfile(client, existing.rows[0].id);
    return existing.rows[0];
  }

  const recoveryHash = crypto
    .createHash('sha256')
    .update(crypto.randomUUID())
    .digest('hex');

  const inserted = await client.query<{
    id: string;
    visitor_key: string;
    convergence_unlocked: boolean;
    convergence_solved_at: Date | null;
    final_chamber_unlocked: boolean;
    final_chamber_completed_at: Date | null;
  }>(
    `INSERT INTO chamber_profiles (visitor_key, recovery_code_hash)
     VALUES ($1, $2)
     RETURNING id, visitor_key, convergence_unlocked, convergence_solved_at,
               final_chamber_unlocked, final_chamber_completed_at`,
    [visitorKey, recoveryHash]
  );

  const profile = inserted.rows[0];
  await ensureWingAndLevelRowsForProfile(client, profile.id);
  return profile;
}

const AGREEMENT_REQUIRED_RESPONSE = {
  ok: false as const,
  status: 403,
  code: 'AGREEMENT_REQUIRED',
  error:
    'Fresh acceptance of The Codex of Entry is required before entering The Secret Chamber.',
};

async function requireActiveV2AgreementTx(
  client: Pick<PoolClient, 'query'>,
  profileId: string
): Promise<boolean> {
  const res = await client.query<{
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
  return isAgreementRowAuthorizedForV2(res.rows[0]);
}

async function readProfileStateTx(
  client: PoolClient,
  visitorKey: string
): Promise<ChamberStateResponse> {
  const profile = await getOrCreateProfileTx(client, visitorKey);

  const agreementRes = await client.query<{
    clauses_version: string;
    accepted_clause_ids: unknown;
    accepted_at: Date;
    final_question_answer: FinalQuestionChoice | null;
    liked_irfan: boolean | null;
    acceptance_confirmed: boolean | null;
  }>(
    `SELECT clauses_version, accepted_clause_ids, accepted_at, final_question_answer, liked_irfan, acceptance_confirmed
       FROM chamber_agreements
      WHERE profile_id = $1`,
    [profile.id]
  );
  const agreementRow = agreementRes.rows[0];
  const v2Authorized = isAgreementRowAuthorizedForV2(agreementRow);

  // Strict privacy & policy boundary: legacy agreements (including legacy 'yes')
  // NEVER authorize entry or expose private Chamber progression until fresh v2 acceptance commits.
  if (!v2Authorized) {
    return {
      backendConfigured: true,
      backendConnected: true,
      profileInitialized: true,
      totalMainLevels: TOTAL_MAIN_LEVELS,
      levelDistribution: CHAMBER_LEVEL_DISTRIBUTION,
      sealsEarnedCount: 0,
      agreement: {
        accepted: false,
        requiresFreshAcceptance: Boolean(agreementRow),
        acceptedAt: null,
        finalQuestionAnswer: null,
        clausesVersion: CHAMBER_AGREEMENT_CONFIG.version,
        clausesPublished: CHAMBER_AGREEMENT_CONFIG.clausesPublished,
        readyForActivation: isAgreementReadyForActivation(),
        bookTitle: CHAMBER_AGREEMENT_CONFIG.bookTitle,
        subtitle: CHAMBER_AGREEMENT_CONFIG.subtitle,
        preamble: CHAMBER_AGREEMENT_CONFIG.preamble,
        clauses: CHAMBER_AGREEMENT_CONFIG.clauses,
        finalQuestion: CHAMBER_AGREEMENT_CONFIG.finalQuestion,
      },
      wings: buildLockedWingsSnapshot(),
      convergenceHall: {
        unlockStatus: 'locked',
        contentReadiness: 'awaiting_owner_content',
      },
      finalChamber: {
        unlockStatus: 'locked',
        contentReadiness: 'awaiting_owner_content',
      },
    };
  }

  const wingsRes = await client.query<{
    wing_id: number;
    unlock_status: GameplayUnlockStatus;
    seal_earned: boolean;
    seal_earned_at: Date | null;
    cinematic_seen: boolean;
  }>(
    `SELECT wing_id, unlock_status, seal_earned, seal_earned_at, cinematic_seen
       FROM chamber_wing_states
      WHERE profile_id = $1
      ORDER BY wing_id ASC`,
    [profile.id]
  );

  const levelsRes = await client.query<{
    wing_id: number;
    level_number: number;
    unlock_status: GameplayUnlockStatus;
    attempts_count: number;
    cooldown_until: Date | null;
    solved_at: Date | null;
  }>(
    `SELECT wing_id, level_number, unlock_status, attempts_count, cooldown_until, solved_at
       FROM chamber_level_states
      WHERE profile_id = $1
      ORDER BY wing_id ASC, level_number ASC`,
    [profile.id]
  );

  const wingRowMap = new Map(wingsRes.rows.map((r) => [r.wing_id as WingId, r]));
  const dbWing5 = wingRowMap.get(5);
  const dbWing5Lvl2 = levelsRes.rows.find((r) => r.wing_id === 5 && r.level_number === 2);
  if (dbWing5 && dbWing5.unlock_status !== 'locked' && dbWing5Lvl2?.unlock_status === 'locked') {
    await client.query(
      `UPDATE chamber_level_states
          SET unlock_status = 'available',
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 5 AND level_number = 2 AND unlock_status = 'locked'`,
      [profile.id]
    );
    dbWing5Lvl2.unlock_status = 'available';
  }
  const nowMs = Date.now();

  const wings: ChamberWingStatePayload[] = CHAMBER_WINGS_REGISTRY.map((desc) => {
    const dbWing = wingRowMap.get(desc.wingId);
    const wingLevels: ChamberLevelStatePayload[] = desc.levels.map((lvlDesc) => {
      const dbLvl = levelsRes.rows.find(
        (r) => r.wing_id === lvlDesc.wingId && r.level_number === lvlDesc.levelNumber
      );
      const cooldownSeconds =
        dbLvl?.cooldown_until && dbLvl.cooldown_until.getTime() > nowMs
          ? Math.ceil((dbLvl.cooldown_until.getTime() - nowMs) / 1000)
          : 0;

      return {
        wingId: lvlDesc.wingId,
        levelNumber: lvlDesc.levelNumber,
        code: lvlDesc.code,
        title: lvlDesc.title,
        mechanicTag: lvlDesc.mechanicTag,
        unlockStatus: dbLvl?.unlock_status ?? 'locked',
        contentReadiness: lvlDesc.contentReadiness,
        attemptsCount: dbLvl?.attempts_count ?? 0,
        cooldownRemainingSeconds: cooldownSeconds,
        solvedAt: dbLvl?.solved_at ? dbLvl.solved_at.toISOString() : null,
      };
    });

    const completedCount = wingLevels.filter((l) => l.unlockStatus === 'completed').length;

    return {
      wingId: desc.wingId,
      roman: desc.roman,
      slug: desc.slug,
      title: desc.title,
      subtitle: desc.subtitle,
      sealName: desc.sealName,
      levelCount: desc.levelCount,
      completedLevelsCount: completedCount,
      unlockStatus: dbWing?.unlock_status ?? 'locked',
      contentReadiness: desc.contentReadiness,
      sealEarned: Boolean(dbWing?.seal_earned),
      sealEarnedAt: dbWing?.seal_earned_at ? dbWing.seal_earned_at.toISOString() : null,
      cinematicSeen: Boolean(dbWing?.cinematic_seen),
      levels: wingLevels,
    };
  });

  const sealsEarnedCount = wings.filter((w) => w.sealEarned).length;

  return {
    backendConfigured: true,
    backendConnected: true,
    profileInitialized: true,
    totalMainLevels: TOTAL_MAIN_LEVELS,
    levelDistribution: CHAMBER_LEVEL_DISTRIBUTION,
    sealsEarnedCount,
    agreement: {
      accepted: true,
      requiresFreshAcceptance: false,
      acceptedAt: agreementRow ? agreementRow.accepted_at.toISOString() : null,
      finalQuestionAnswer: 'yes',
      clausesVersion: CHAMBER_AGREEMENT_CONFIG.version,
      clausesPublished: CHAMBER_AGREEMENT_CONFIG.clausesPublished,
      readyForActivation: isAgreementReadyForActivation(),
      bookTitle: CHAMBER_AGREEMENT_CONFIG.bookTitle,
      subtitle: CHAMBER_AGREEMENT_CONFIG.subtitle,
      preamble: CHAMBER_AGREEMENT_CONFIG.preamble,
      clauses: CHAMBER_AGREEMENT_CONFIG.clauses,
      finalQuestion: CHAMBER_AGREEMENT_CONFIG.finalQuestion,
    },
    wings,
    convergenceHall: {
      unlockStatus: profile.convergence_solved_at
        ? 'completed'
        : profile.convergence_unlocked
          ? 'available'
          : 'locked',
      contentReadiness: 'awaiting_owner_content',
    },
    finalChamber: {
      unlockStatus: profile.final_chamber_completed_at
        ? 'completed'
        : profile.final_chamber_unlocked
          ? 'available'
          : 'locked',
      contentReadiness: 'awaiting_owner_content',
    },
  };
}

export async function fetchChamberState(visitorKey: string): Promise<ChamberStateResponse> {
  if (!isDatabaseConfigured()) {
    return buildUnconfiguredChamberState(
      'Managed PostgreSQL is not connected yet. Review and approve Render PostgreSQL pricing to enable persistent progression.'
    );
  }

  const health = await checkDatabaseHealth();
  if (!health.connected) {
    return buildUnconfiguredChamberState(
      'Secret Chamber PostgreSQL database is temporarily unreachable. Progression remains safely locked.'
    );
  }

  await ensureChamberMigrations();
  return withChamberTransaction((client) => readProfileStateTx(client, visitorKey));
}

export async function persistThresholdAgreementTx(
  client: Pick<PoolClient, 'query'>,
  params: {
    profileId: string;
    clausesVersion: string;
    acceptedClauseIds: string[];
    finalQuestionAnswer: 'yes';
    legacyLikedIrfan: true;
  }
): Promise<{ archivedLegacyId: string | null }> {
  if (params.clausesVersion !== CHAMBER_AGREEMENT_CONFIG.version) {
    throw new Error('Only the current codex-v2-required-yes policy version may be persisted.');
  }
  if (params.finalQuestionAnswer !== 'yes' || params.legacyLikedIrfan !== true) {
    throw new Error('Only an explicit "yes" answer may satisfy codex-v2-required-yes acceptance.');
  }

  // Lock any existing active agreement row inside the same transaction.
  // Archive ONLY legacy policy versions — never an already-active codex-v2-required-yes row.
  const existingRes = await client.query<{
    id: string;
    profile_id: string;
    clauses_version: string;
    accepted_clause_ids: unknown;
    final_question_answer: string | null;
    liked_irfan: boolean | null;
    acceptance_confirmed: boolean;
    accepted_at: Date;
  }>(
    `SELECT id, profile_id, clauses_version, accepted_clause_ids, final_question_answer,
            liked_irfan, acceptance_confirmed, accepted_at
       FROM chamber_agreements
      WHERE profile_id = $1
      FOR UPDATE`,
    [params.profileId]
  );

  let archivedLegacyId: string | null = null;
  const existing = existingRes.rows[0];
  if (existing && existing.clauses_version !== CHAMBER_AGREEMENT_CONFIG.version) {
    await client.query(
      `INSERT INTO chamber_agreement_history (
         source_agreement_id,
         profile_id,
         clauses_version,
         accepted_clause_ids,
         final_question_answer,
         liked_irfan,
         acceptance_confirmed,
         original_accepted_at
       )
       VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)
       ON CONFLICT (source_agreement_id) DO NOTHING`,
      [
        existing.id,
        existing.profile_id,
        existing.clauses_version,
        JSON.stringify(existing.accepted_clause_ids ?? []),
        existing.final_question_answer,
        existing.liked_irfan,
        existing.acceptance_confirmed ?? true,
        existing.accepted_at,
      ]
    );
    archivedLegacyId = existing.id;
  }

  await client.query(
    `INSERT INTO chamber_agreements (
       profile_id,
       clauses_version,
       accepted_clause_ids,
       final_question_answer,
       liked_irfan,
       acceptance_confirmed
     )
     VALUES ($1, $2, $3::jsonb, $4, $5, TRUE)
     ON CONFLICT (profile_id) DO UPDATE
       SET clauses_version = EXCLUDED.clauses_version,
           accepted_clause_ids = EXCLUDED.accepted_clause_ids,
           final_question_answer = EXCLUDED.final_question_answer,
           liked_irfan = EXCLUDED.liked_irfan,
           acceptance_confirmed = TRUE,
           accepted_at = CASE
             WHEN chamber_agreements.clauses_version = EXCLUDED.clauses_version
               THEN chamber_agreements.accepted_at
             ELSE NOW()
           END`,
    [
      params.profileId,
      params.clausesVersion,
      JSON.stringify(params.acceptedClauseIds),
      params.finalQuestionAnswer,
      params.legacyLikedIrfan,
    ]
  );

  await client.query(
    `UPDATE chamber_profiles
        SET entered_threshold_at = COALESCE(entered_threshold_at, NOW()),
            updated_at = NOW()
      WHERE id = $1`,
    [params.profileId]
  );

  // Approved Grand Atrium rule: Wings I–IV unlock in any order; Wing V stays strictly locked.
  await client.query(
    `UPDATE chamber_wing_states
        SET unlock_status = CASE
          WHEN unlock_status = 'locked' THEN 'available'
          ELSE unlock_status
        END,
            updated_at = NOW()
      WHERE profile_id = $1
        AND wing_id IN (1, 2, 3, 4)`,
    [params.profileId]
  );

  // Unlock Level 1 sequentially within Wings I–III; make all 5 Wing IV structural shells inspectable (awaiting owner content); keep Wing V locked.
  await client.query(
    `UPDATE chamber_level_states
        SET unlock_status = CASE
          WHEN unlock_status = 'locked' THEN 'available'
          ELSE unlock_status
        END,
            updated_at = NOW()
      WHERE profile_id = $1
        AND ((wing_id IN (1, 2, 3) AND level_number = 1) OR wing_id = 4)`,
    [params.profileId]
  );
  return { archivedLegacyId };
}

export async function acceptThresholdAgreement(
  visitorKey: string,
  submissionBody: unknown
): Promise<
  | { ok: true; state: ChamberStateResponse }
  | { ok: false; status: number; code: string; error: string }
> {
  const validation = validateAgreementAcceptanceSubmission(submissionBody);
  if (!validation.ok) {
    return validation;
  }

  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Threshold activation requires the managed database.'
    );
  }

  await ensureChamberMigrations();

  const state = await withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    await persistThresholdAgreementTx(client, {
      profileId: profile.id,
      clausesVersion: CHAMBER_AGREEMENT_CONFIG.version,
      acceptedClauseIds: validation.acceptedClauseIds,
      finalQuestionAnswer: validation.finalQuestionAnswer,
      legacyLikedIrfan: validation.legacyLikedIrfan,
    });
    return readProfileStateTx(client, visitorKey);
  });

  return { ok: true, state };
}

export async function markWingFiveCinematicSeen(
  visitorKey: string
): Promise<
  | { ok: true; state: ChamberStateResponse }
  | { ok: false; status: number; code: string; error: string }
> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Wing V unlock state requires the managed database.'
    );
  }

  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    if (!(await requireActiveV2AgreementTx(client, profile.id))) {
      return AGREEMENT_REQUIRED_RESPONSE;
    }
    const wingRes = await client.query<{
      wing_id: number;
      unlock_status: GameplayUnlockStatus;
      seal_earned: boolean;
    }>(
      `SELECT wing_id, unlock_status, seal_earned
         FROM chamber_wing_states
        WHERE profile_id = $1`,
      [profile.id]
    );

    const earnedFirstFour = wingRes.rows.filter(
      (r) => r.wing_id >= 1 && r.wing_id <= 4 && r.seal_earned
    ).length;
    const wing5 = wingRes.rows.find((r) => r.wing_id === 5);

    if (earnedFirstFour < 4 || !wing5 || wing5.unlock_status === 'locked') {
      return {
        ok: false,
        status: 403,
        code: 'WING_FIVE_LOCKED',
        error: 'The Chronicle of Us remains locked until all four preceding Wing Seals are earned.',
      };
    }

    await client.query(
      `UPDATE chamber_wing_states
          SET cinematic_seen = TRUE,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 5`,
      [profile.id]
    );

    const state = await readProfileStateTx(client, visitorKey);
    return { ok: true, state };
  });
}

export interface ChamberLevelDetailPayload {
  wingId: WingId;
  levelNumber: number;
  unlockStatus: GameplayUnlockStatus;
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

export async function fetchChamberLevelDetail(
  visitorKey: string,
  wingId: WingId,
  levelNumber: number
): Promise<
  | { ok: true; detail: ChamberLevelDetailPayload; state: ChamberStateResponse }
  | { ok: false; status: number; code: string; error: string }
> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Trial state cannot be loaded cleanly.'
    );
  }

  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    if (!(await requireActiveV2AgreementTx(client, profile.id))) {
      return AGREEMENT_REQUIRED_RESPONSE;
    }
    const state = await readProfileStateTx(client, visitorKey);
    const wing = state.wings.find((w) => w.wingId === wingId);
    const lvl = wing?.levels.find((l) => l.levelNumber === levelNumber);

    if (!wing || !lvl) {
      return { ok: false, status: 404, code: 'TRIAL_NOT_FOUND', error: 'Requested trial does not exist.' };
    }
    if (wing.unlockStatus === 'locked' || lvl.unlockStatus === 'locked') {
      return {
        ok: false,
        status: 403,
        code: wingId === 5 ? 'WING_FIVE_LOCKED' : 'LEVEL_LOCKED',
        error: 'This trial remains locked on the server until prerequisite steps are completed.',
      };
    }

    const lvlRowRes = await client.query<{
      draft_state: Record<string, unknown> | null;
      discovered_evidence: unknown;
    }>(
      `SELECT draft_state, discovered_evidence
         FROM chamber_level_states
        WHERE profile_id = $1 AND wing_id = $2 AND level_number = $3`,
      [profile.id, wingId, levelNumber]
    );

    const compRes = await client.query<{ hints_used: Record<string, number> | null }>(
      `SELECT hints_used FROM chamber_companion_state WHERE profile_id = $1`,
      [profile.id]
    );

    const allWingOneEvidenceRes =
      wingId === 1
        ? await client.query<{ level_number: number; discovered_evidence: unknown }>(
            `SELECT level_number, discovered_evidence
               FROM chamber_level_states
              WHERE profile_id = $1 AND wing_id = 1`,
            [profile.id]
          )
        : null;

    const rawEvidence = lvlRowRes.rows[0]?.discovered_evidence;
    const evidenceArr = Array.isArray(rawEvidence)
      ? rawEvidence.filter((x): x is string => typeof x === 'string')
      : [];

    const hintsMap = compRes.rows[0]?.hints_used ?? {};
    const hintKey = `${wingId}-${levelNumber}`;

    const collectedWingOneRelics: Record<string, string> = {};
    if (allWingOneEvidenceRes) {
      for (const r of allWingOneEvidenceRes.rows) {
        if (r.discovered_evidence && typeof r.discovered_evidence === 'object' && !Array.isArray(r.discovered_evidence)) {
          const obj = r.discovered_evidence as { relicValue?: string; discoveredIds?: string[] };
          if (typeof obj.relicValue === 'string') {
            collectedWingOneRelics[String(r.level_number)] = obj.relicValue;
          }
        }
      }
    }

    const normalizedEvidence =
      rawEvidence && typeof rawEvidence === 'object' && !Array.isArray(rawEvidence)
        ? Array.isArray((rawEvidence as { discoveredIds?: unknown }).discoveredIds)
          ? ((rawEvidence as { discoveredIds: unknown[] }).discoveredIds.filter(
              (x): x is string => typeof x === 'string'
            ))
          : []
        : evidenceArr;

    const serverVerifiedTokens = extractServerVerifiedTokens(rawEvidence);
    const mergedDiscoveredEvidence = Array.from(
      new Set([...normalizedEvidence, ...serverVerifiedTokens])
    );

    const v02StageProgress =
      wingId === 5 && levelNumber === 2
        ? extractServerOwnedVelvetRabbitProgress(rawEvidence)
        : undefined;

    return {
      ok: true,
      state,
      detail: {
        wingId,
        levelNumber,
        unlockStatus: lvl.unlockStatus,
        contentReadiness: lvl.contentReadiness,
        attemptsCount: lvl.attemptsCount,
        cooldownRemainingSeconds: lvl.cooldownRemainingSeconds,
        solvedAt: lvl.solvedAt,
        draftState: lvlRowRes.rows[0]?.draft_state ?? {},
        discoveredEvidence: mergedDiscoveredEvidence,
        hintsRevealedCount: typeof hintsMap[hintKey] === 'number' ? hintsMap[hintKey] : 0,
        collectedWingOneRelics,
        v02StageProgress,
      },
    };
  });
}

export async function saveChamberLevelCheckpoint(
  visitorKey: string,
  wingId: WingId,
  levelNumber: number,
  draftState: Record<string, unknown>,
  discoveredIds: string[]
): Promise<{ ok: true } | { ok: false; status: number; code: string; error: string }> {
  const forgedFields = findForgedProgressionFields(draftState, discoveredIds);
  if (forgedFields.length > 0) {
    return {
      ok: false,
      status: 400,
      code: 'FORGED_PROGRESSION_FIELD',
      error: `Authoritative progression fields (${forgedFields.join(', ')}) cannot be written through client checkpoints.`,
    };
  }

  const cleanDraftState =
    wingId === 5 && levelNumber === 2
      ? sanitizeVelvetRabbitDraftState(draftState)
      : stripReservedFieldsFromGenericDraft(draftState);
  const cleanDiscoveredIds = sanitizeCheckpointDiscoveredIds(
    wingId,
    levelNumber,
    discoveredIds
  );

  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Checkpoints require the managed database.'
    );
  }

  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    if (!(await requireActiveV2AgreementTx(client, profile.id))) {
      return AGREEMENT_REQUIRED_RESPONSE;
    }
    const res = await client.query<{ unlock_status: GameplayUnlockStatus }>(
      `SELECT unlock_status
         FROM chamber_level_states
        WHERE profile_id = $1 AND wing_id = $2 AND level_number = $3`,
      [profile.id, wingId, levelNumber]
    );
    const row = res.rows[0];
    if (!row || row.unlock_status === 'locked') {
      return { ok: false, status: 403, code: 'LEVEL_LOCKED', error: 'Cannot checkpoint a locked level.' };
    }

    await client.query(
      `UPDATE chamber_level_states
          SET draft_state = $4::jsonb,
              discovered_evidence = jsonb_set(
                CASE WHEN jsonb_typeof(discovered_evidence) = 'object' THEN discovered_evidence ELSE '{}'::jsonb END,
                '{discoveredIds}',
                $5::jsonb,
                TRUE
              ),
              unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = $2 AND level_number = $3`,
      [
        profile.id,
        wingId,
        levelNumber,
        JSON.stringify(cleanDraftState),
        JSON.stringify(cleanDiscoveredIds),
      ]
    );

    await client.query(
      `UPDATE chamber_wing_states
          SET unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = $2`,
      [profile.id, wingId]
    );

    return { ok: true };
  });
}

export async function requestChamberLevelHint(
  visitorKey: string,
  wingId: WingId,
  levelNumber: number,
  requestedIndex: number
): Promise<
  | { ok: true; hintsRevealedCount: number; hintText: string }
  | { ok: false; status: number; code: string; error: string }
> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Hint requests require the managed database.'
    );
  }

  if (wingId === 4) {
    return {
      ok: false,
      status: 403,
      code: 'HINTS_DISABLED',
      error: 'Hints are disabled for The Irfan Trials.',
    };
  }

  const trial = getTrialByWingAndLevel(wingId, levelNumber);
  const isV02MechanicsActive = wingId === 5 && levelNumber === 2;
  if (!trial || (trial.contentReadiness !== 'published' && !isV02MechanicsActive)) {
    return {
      ok: false,
      status: 409,
      code: 'OWNER_CONTENT_PENDING',
      error: 'Hints activate only after owner-approved trial content is published.',
    };
  }

  const safeIdx = Math.max(0, Math.min(2, Math.floor(requestedIndex)));

  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    if (!(await requireActiveV2AgreementTx(client, profile.id))) {
      return AGREEMENT_REQUIRED_RESPONSE;
    }
    const lvlRes = await client.query<{ unlock_status: GameplayUnlockStatus }>(
      `SELECT unlock_status
         FROM chamber_level_states
        WHERE profile_id = $1 AND wing_id = $2 AND level_number = $3`,
      [profile.id, wingId, levelNumber]
    );
    if (!lvlRes.rows[0] || lvlRes.rows[0].unlock_status === 'locked') {
      return { ok: false, status: 403, code: 'LEVEL_LOCKED', error: 'Level is locked.' };
    }

    await client.query(
      `INSERT INTO chamber_companion_state (profile_id, hints_used)
       VALUES ($1, jsonb_build_object($2::text, $3::int))
       ON CONFLICT (profile_id) DO UPDATE
         SET hints_used = jsonb_set(
               chamber_companion_state.hints_used,
               ARRAY[$2::text],
               to_jsonb(GREATEST(COALESCE((chamber_companion_state.hints_used->>$2::text)::int, 0), $3::int)),
               TRUE
             ),
             updated_at = NOW()`,
      [profile.id, `${wingId}-${levelNumber}`, safeIdx + 1]
    );

    return {
      ok: true,
      hintsRevealedCount: safeIdx + 1,
      hintText: trial.hints[safeIdx],
    };
  });
}

export interface VelvetRabbitTxClient {
  query: <T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ) => Promise<{ rows: T[] }>;
}

export type ChamberAttemptResult =
  | {
      ok: true;
      correct: boolean;
      feedback: string;
      insight?: string;
      sealAwarded?: string;
      cooldownRemainingSeconds: number;
      stageVerified?: 1 | 2 | 3;
      alreadyCompleted?: boolean;
      v02StageProgress?: VelvetRabbitStageProgress;
      state: ChamberStateResponse;
    }
  | {
      ok: false;
      status: number;
      code: string;
      error: string;
      cooldownRemainingSeconds?: number;
    };

export async function executeVelvetRabbitStageTx(
  client: VelvetRabbitTxClient,
  params: {
    profileId: string;
    visitorKey: string;
    wingUnlockStatus: GameplayUnlockStatus;
    levelRow: {
      unlock_status: GameplayUnlockStatus;
      attempts_count: number;
      cooldown_until: Date | null;
      discovered_evidence: unknown;
      solved_at: Date | null;
    };
    submission: Extract<ChamberSubmissionPayload, { mechanic: 'velvet-rabbit-gallery' }>;
    nowMs?: number;
    readState: () => Promise<ChamberStateResponse>;
  }
): Promise<ChamberAttemptResult> {
  const {
    profileId,
    wingUnlockStatus,
    levelRow,
    submission,
    readState,
  } = params;
  const nowMs = params.nowMs ?? Date.now();

  if (wingUnlockStatus === 'locked' || levelRow.unlock_status === 'locked') {
    return {
      ok: false,
      status: 403,
      code: 'WING_FIVE_LOCKED',
      error: 'The Chronicle of Us remains locked on the server until all four preceding Wing Seals are earned.',
    };
  }

  if (levelRow.cooldown_until && levelRow.cooldown_until.getTime() > nowMs) {
    const rem = Math.ceil((levelRow.cooldown_until.getTime() - nowMs) / 1000);
    return {
      ok: false,
      status: 429,
      code: 'COOLDOWN_ACTIVE',
      error: `Please pause briefly (${rem}s) to reflect before another attempt.`,
      cooldownRemainingSeconds: rem,
    };
  }

  const serverProgress = extractServerOwnedVelvetRabbitProgress(levelRow.discovered_evidence);
  const existingTokens = extractServerVerifiedTokens(levelRow.discovered_evidence);

  // Strict server-side stage-order gate
  if (submission.stage === 2 && !serverProgress.stage1Completed) {
    return {
      ok: false,
      status: 409,
      code: 'STAGE_ORDER_VIOLATION',
      error: 'Stage I chronology must be verified on the server before verifying Stage II.',
    };
  }
  if (
    submission.stage === 3 &&
    (!serverProgress.stage1Completed || !serverProgress.stage2Completed)
  ) {
    return {
      ok: false,
      status: 409,
      code: 'STAGE_ORDER_VIOLATION',
      error:
        'Stages I and II must both be verified and persisted on the server before verifying Stage III.',
    };
  }

  const outcome = validateVelvetRabbitStageSubmission(submission);

  // Idempotent replay protection on already-verified stages
  if (submission.stage === 1 && serverProgress.stage1Completed && outcome.correct) {
    const state = await readState();
    return {
      ok: true,
      correct: true,
      alreadyCompleted: true,
      stageVerified: 1,
      feedback: outcome.feedback,
      insight: outcome.insight,
      cooldownRemainingSeconds: 0,
      v02StageProgress: serverProgress,
      state,
    };
  }
  if (submission.stage === 2 && serverProgress.stage2Completed && outcome.correct) {
    const state = await readState();
    return {
      ok: true,
      correct: true,
      alreadyCompleted: true,
      stageVerified: 2,
      feedback: outcome.feedback,
      insight: outcome.insight,
      cooldownRemainingSeconds: 0,
      v02StageProgress: serverProgress,
      state,
    };
  }
  if (
    submission.stage === 3 &&
    levelRow.unlock_status === 'completed' &&
    serverProgress.stage3Completed &&
    serverProgress.verifiedTokenIssued &&
    outcome.correct
  ) {
    const state = await readState();
    return {
      ok: true,
      correct: true,
      alreadyCompleted: true,
      stageVerified: 3,
      feedback: outcome.feedback,
      insight: outcome.insight,
      sealAwarded: undefined,
      cooldownRemainingSeconds: 0,
      v02StageProgress: serverProgress,
      state,
    };
  }

  const nextAttempts = levelRow.attempts_count + 1;
  const cooldownSeconds =
    outcome.correct || nextAttempts < 3 ? 0 : Math.min(60, (nextAttempts - 2) * 10);

  await client.query(
    `INSERT INTO chamber_attempt_logs (profile_id, target_scope, wing_id, level_number, succeeded, cooldown_applied_seconds)
     VALUES ($1, 'main_level', 5, 2, $2, $3)`,
    [profileId, outcome.correct, cooldownSeconds]
  );

  if (!outcome.correct) {
    await client.query(
      `UPDATE chamber_level_states
          SET attempts_count = $2,
              cooldown_until = CASE WHEN $3 > 0 THEN NOW() + ($3 * INTERVAL '1 second') ELSE NULL END,
              unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 5 AND level_number = 2`,
      [profileId, nextAttempts, cooldownSeconds]
    );
    const state = await readState();
    return {
      ok: true,
      correct: false,
      feedback: outcome.feedback,
      cooldownRemainingSeconds: cooldownSeconds,
      v02StageProgress: serverProgress,
      state,
    };
  }

  const verifiedAtIso = new Date(nowMs).toISOString();

  if (submission.stage === 1 || submission.stage === 2) {
    const nextProgress: VelvetRabbitStageProgress =
      submission.stage === 1
        ? {
            ...serverProgress,
            stage1Completed: true,
            stage1CompletedAt: serverProgress.stage1CompletedAt ?? verifiedAtIso,
            epiloguePublished: false,
          }
        : {
            ...serverProgress,
            stage2Completed: true,
            stage2CompletedAt: serverProgress.stage2CompletedAt ?? verifiedAtIso,
            epiloguePublished: false,
          };

    await client.query(
      `UPDATE chamber_level_states
          SET unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              attempts_count = $2,
              cooldown_until = NULL,
              discovered_evidence = jsonb_set(
                CASE WHEN jsonb_typeof(discovered_evidence) = 'object' THEN discovered_evidence ELSE '{}'::jsonb END,
                '{serverV02Progress}',
                $3::jsonb,
                TRUE
              ),
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 5 AND level_number = 2`,
      [profileId, nextAttempts, JSON.stringify(nextProgress)]
    );

    await client.query(
      `UPDATE chamber_wing_states
          SET unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = 5`,
      [profileId]
    );

    const state = await readState();
    return {
      ok: true,
      correct: true,
      stageVerified: submission.stage,
      feedback: outcome.feedback,
      insight: outcome.insight,
      cooldownRemainingSeconds: 0,
      v02StageProgress: nextProgress,
      state,
    };
  }

  // Stage 3 final archive check: independently verify Stages 1 & 2 persisted timestamps & flags
  if (
    !serverProgress.stage1Completed ||
    !serverProgress.stage2Completed ||
    !serverProgress.stage1CompletedAt ||
    !serverProgress.stage2CompletedAt
  ) {
    return {
      ok: false,
      status: 409,
      code: 'STAGE_ORDER_VIOLATION',
      error:
        'Final Stage III confirmation requires intact Stage I and Stage II verification records in PostgreSQL.',
    };
  }

  const finalProgress: VelvetRabbitStageProgress = {
    ...serverProgress,
    stage3Completed: true,
    stage3CompletedAt: serverProgress.stage3CompletedAt ?? verifiedAtIso,
    verifiedTokenIssued: true,
    epiloguePublished: false,
  };
  const nextTokens = Array.from(
    new Set([
      ...existingTokens,
      V02_VERIFIED_EVIDENCE_TOKEN,
      V02_VERIFIED_EVIDENCE_STATUS_KEY,
    ])
  );

  // Atomically update ONLY V-02 completion & server-verified token (never unlocks V-03/V-07, awards seals, or unlocks Convergence Hall).
  await client.query(
    `UPDATE chamber_level_states
        SET unlock_status = 'completed',
            attempts_count = $2,
            cooldown_until = NULL,
            solved_at = COALESCE(solved_at, NOW()),
            discovered_evidence = jsonb_set(
              jsonb_set(
                CASE WHEN jsonb_typeof(discovered_evidence) = 'object' THEN discovered_evidence ELSE '{}'::jsonb END,
                '{serverV02Progress}',
                $3::jsonb,
                TRUE
              ),
              '{verifiedEvidenceTokens}',
              $4::jsonb,
              TRUE
            ),
            updated_at = NOW()
      WHERE profile_id = $1 AND wing_id = 5 AND level_number = 2`,
    [profileId, nextAttempts, JSON.stringify(finalProgress), JSON.stringify(nextTokens)]
  );

  await client.query(
    `UPDATE chamber_wing_states
        SET unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
            updated_at = NOW()
      WHERE profile_id = $1 AND wing_id = 5`,
    [profileId]
  );

  const state = await readState();
  return {
    ok: true,
    correct: true,
    stageVerified: 3,
    feedback: outcome.feedback,
    insight: outcome.insight,
    sealAwarded: undefined,
    cooldownRemainingSeconds: 0,
    v02StageProgress: finalProgress,
    state,
  };
}

export async function submitChamberLevelAttempt(
  visitorKey: string,
  wingId: WingId,
  levelNumber: number,
  submission: ChamberSubmissionPayload
): Promise<ChamberAttemptResult> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Permanent progression cannot be verified or saved.'
    );
  }

  const isV02Submission =
    wingId === 5 && levelNumber === 2 && submission.mechanic === 'velvet-rabbit-gallery';

  if (wingId === 4) {
    return {
      ok: false,
      status: 409,
      code: 'EXAM_ENDPOINT_REQUIRED',
      error: 'Wing IV answers must be submitted through the dedicated server-evaluated Irfan Examination endpoint.',
    };
  }

  if (wingId === 5 && !isV02Submission) {
    return {
      ok: false,
      status: 409,
      code: 'OWNER_CONTENT_PENDING',
      error: 'This Wing awaits owner-approved content before submissions can be validated.',
    };
  }

  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    if (!(await requireActiveV2AgreementTx(client, profile.id))) {
      return AGREEMENT_REQUIRED_RESPONSE;
    }
    const wingRes = await client.query<{
      unlock_status: GameplayUnlockStatus;
      total_levels: number;
      seal_earned: boolean;
    }>(
      `SELECT unlock_status, total_levels, seal_earned
         FROM chamber_wing_states
        WHERE profile_id = $1 AND wing_id = $2`,
      [profile.id, wingId]
    );
    const wingRow = wingRes.rows[0];
    if (!wingRow || wingRow.unlock_status === 'locked') {
      return { ok: false, status: 403, code: 'WING_LOCKED', error: 'This Wing is locked.' };
    }

    if (isV02Submission) {
      const v02LvlRes = await client.query<{
        unlock_status: GameplayUnlockStatus;
        attempts_count: number;
        cooldown_until: Date | null;
        discovered_evidence: unknown;
        solved_at: Date | null;
      }>(
        `SELECT unlock_status, attempts_count, cooldown_until, discovered_evidence, solved_at
           FROM chamber_level_states
          WHERE profile_id = $1 AND wing_id = 5 AND level_number = 2
          FOR UPDATE`,
        [profile.id]
      );
      const v02Row = v02LvlRes.rows[0];
      if (!v02Row) {
        return { ok: false, status: 403, code: 'LEVEL_LOCKED', error: 'This level is still locked.' };
      }
      if (v02Row.unlock_status === 'locked') {
        await client.query(
          `UPDATE chamber_level_states
              SET unlock_status = 'available', updated_at = NOW()
            WHERE profile_id = $1 AND wing_id = 5 AND level_number = 2 AND unlock_status = 'locked'`,
          [profile.id]
        );
        v02Row.unlock_status = 'available';
      }
      return executeVelvetRabbitStageTx(client as unknown as VelvetRabbitTxClient, {
        profileId: profile.id,
        visitorKey,
        wingUnlockStatus: wingRow.unlock_status,
        levelRow: v02Row,
        submission,
        readState: () => readProfileStateTx(client, visitorKey),
      });
    }

    const lvlRes = await client.query<{
      unlock_status: GameplayUnlockStatus;
      attempts_count: number;
      cooldown_until: Date | null;
    }>(
      `SELECT unlock_status, attempts_count, cooldown_until
         FROM chamber_level_states
        WHERE profile_id = $1 AND wing_id = $2 AND level_number = $3`,
      [profile.id, wingId, levelNumber]
    );
    const lvlRow = lvlRes.rows[0];
    if (!lvlRow || lvlRow.unlock_status === 'locked') {
      return { ok: false, status: 403, code: 'LEVEL_LOCKED', error: 'This level is still locked.' };
    }

    const nowMs = Date.now();
    if (lvlRow.cooldown_until && lvlRow.cooldown_until.getTime() > nowMs) {
      const rem = Math.ceil((lvlRow.cooldown_until.getTime() - nowMs) / 1000);
      return {
        ok: false,
        status: 429,
        code: 'COOLDOWN_ACTIVE',
        error: `Please pause briefly (${rem}s) to reflect before another attempt.`,
        cooldownRemainingSeconds: rem,
      };
    }

    const outcome = validateChamberSubmission(wingId, levelNumber, submission);
    const nextAttempts = lvlRow.attempts_count + 1;
    const cooldownSeconds =
      outcome.correct || nextAttempts < 3 ? 0 : Math.min(60, (nextAttempts - 2) * 10);

    await client.query(
      `INSERT INTO chamber_attempt_logs (profile_id, target_scope, wing_id, level_number, succeeded, cooldown_applied_seconds)
       VALUES ($1, 'main_level', $2, $3, $4, $5)`,
      [profile.id, wingId, levelNumber, outcome.correct, cooldownSeconds]
    );

    if (!outcome.correct) {
      await client.query(
        `UPDATE chamber_level_states
            SET attempts_count = $4,
                cooldown_until = CASE WHEN $5 > 0 THEN NOW() + ($5 * INTERVAL '1 second') ELSE NULL END,
                unlock_status = CASE WHEN unlock_status = 'available' THEN 'in_progress' ELSE unlock_status END,
                updated_at = NOW()
          WHERE profile_id = $1 AND wing_id = $2 AND level_number = $3`,
        [profile.id, wingId, levelNumber, nextAttempts, cooldownSeconds]
      );

      const state = await readProfileStateTx(client, visitorKey);
      return {
        ok: true,
        correct: false,
        feedback: outcome.feedback,
        cooldownRemainingSeconds: cooldownSeconds,
        state,
      };
    }

    await client.query(
      `UPDATE chamber_level_states
          SET unlock_status = 'completed',
              attempts_count = $4,
              cooldown_until = NULL,
              solved_at = COALESCE(solved_at, NOW()),
              discovered_evidence = CASE
                WHEN $5::text IS NOT NULL THEN jsonb_set(
                  CASE WHEN jsonb_typeof(discovered_evidence) = 'object' THEN discovered_evidence ELSE '{}'::jsonb END,
                  '{relicValue}',
                  to_jsonb($5::text),
                  TRUE
                )
                ELSE discovered_evidence
              END,
              updated_at = NOW()
        WHERE profile_id = $1 AND wing_id = $2 AND level_number = $3`,
      [profile.id, wingId, levelNumber, nextAttempts, outcome.grantedRelic?.value ?? null]
    );

    if (levelNumber < wingRow.total_levels) {
      await client.query(
        `UPDATE chamber_level_states
            SET unlock_status = CASE WHEN unlock_status = 'locked' THEN 'available' ELSE unlock_status END,
                updated_at = NOW()
          WHERE profile_id = $1 AND wing_id = $2 AND level_number = $3`,
        [profile.id, wingId, levelNumber + 1]
      );
    }

    const completedRes = await client.query<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt
         FROM chamber_level_states
        WHERE profile_id = $1 AND wing_id = $2 AND unlock_status = 'completed'`,
      [profile.id, wingId]
    );
    const completedCount = Number(completedRes.rows[0]?.cnt ?? '0');

    let sealAwarded: string | undefined;
    if (completedCount >= wingRow.total_levels) {
      await client.query(
        `UPDATE chamber_wing_states
            SET unlock_status = 'completed',
                seal_earned = TRUE,
                seal_earned_at = COALESCE(seal_earned_at, NOW()),
                updated_at = NOW()
          WHERE profile_id = $1 AND wing_id = $2`,
        [profile.id, wingId]
      );

      const wingMeta = CHAMBER_WINGS_REGISTRY.find((w) => w.wingId === wingId);
      sealAwarded = wingMeta?.sealName;

      // Check if Wings 1-4 all have seals earned; if so, unlock Wing 5 cleanly.
      const firstFourRes = await client.query<{ cnt: string }>(
        `SELECT COUNT(*)::text AS cnt
           FROM chamber_wing_states
          WHERE profile_id = $1 AND wing_id BETWEEN 1 AND 4 AND seal_earned = TRUE`,
        [profile.id]
      );
      if (Number(firstFourRes.rows[0]?.cnt ?? '0') === 4) {
        await client.query(
          `UPDATE chamber_wing_states
              SET unlock_status = CASE WHEN unlock_status = 'locked' THEN 'available' ELSE unlock_status END,
                  updated_at = NOW()
            WHERE profile_id = $1 AND wing_id = 5`,
          [profile.id]
        );
        await client.query(
          `UPDATE chamber_level_states
              SET unlock_status = CASE WHEN unlock_status = 'locked' THEN 'available' ELSE unlock_status END,
                  updated_at = NOW()
            WHERE profile_id = $1 AND wing_id = 5 AND level_number IN (1, 2)`,
          [profile.id]
        );
      }
    } else {
      await client.query(
        `UPDATE chamber_wing_states
            SET unlock_status = 'in_progress',
                updated_at = NOW()
          WHERE profile_id = $1 AND wing_id = $2 AND unlock_status = 'available'`,
        [profile.id, wingId]
      );
    }

    const state = await readProfileStateTx(client, visitorKey);
    return {
      ok: true,
      correct: true,
      feedback: outcome.feedback,
      insight: outcome.insight,
      sealAwarded,
      cooldownRemainingSeconds: 0,
      state,
    };
  });
}

const VALID_WITNESS_IDS = new Set(['snigdha', 'eva', 'oggy', 'sheersh']);

export interface WitnessArchiveRecordPayload {
  witnessId: 'snigdha' | 'eva' | 'oggy' | 'sheersh';
  inspected: boolean;
  crossReferenceNotes: Record<string, unknown>;
  reconstructionStage: number;
}

export async function fetchWingFiveWitnessArchive(visitorKey: string): Promise<
  | {
      ok: true;
      records: WitnessArchiveRecordPayload[];
      chronicleClues: ReturnType<typeof import('../../shared/chamber/chronicleClues.ts').resolveChronicleClueStates>;
    }
  | { ok: false; status: number; code: string; error: string }
> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Wing V archive records require the managed database.'
    );
  }

  await ensureChamberMigrations();
  const { resolveChronicleClueStates } = await import('../../shared/chamber/chronicleClues.ts');

  return withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    if (!(await requireActiveV2AgreementTx(client, profile.id))) {
      return AGREEMENT_REQUIRED_RESPONSE;
    }
    const state = await readProfileStateTx(client, visitorKey);
    const wing5 = state.wings.find((w) => w.wingId === 5);
    if (!wing5 || wing5.unlockStatus === 'locked') {
      return {
        ok: false,
        status: 403,
        code: 'WING_FIVE_LOCKED',
        error: 'The Chronicle of Us stays strictly locked until all four preceding Wing Seals are earned.',
      };
    }

    const wRes = await client.query<{
      witness_id: 'snigdha' | 'eva' | 'oggy' | 'sheersh';
      inspected: boolean;
      cross_reference_notes: Record<string, unknown> | null;
      reconstruction_stage: number;
    }>(
      `SELECT witness_id, inspected, cross_reference_notes, reconstruction_stage
         FROM chamber_witness_archives
        WHERE profile_id = $1
        ORDER BY witness_id ASC`,
      [profile.id]
    );

    const lvlEvidenceRes = await client.query<{ level_number: number; discovered_evidence: unknown }>(
      `SELECT level_number, discovered_evidence
         FROM chamber_level_states
        WHERE profile_id = $1 AND wing_id = 5`,
      [profile.id]
    );
    const discoveredIds: string[] = [];
    for (const r of lvlEvidenceRes.rows) {
      if (r.discovered_evidence && typeof r.discovered_evidence === 'object' && !Array.isArray(r.discovered_evidence)) {
        const ids = (r.discovered_evidence as { discoveredIds?: unknown }).discoveredIds;
        if (Array.isArray(ids)) {
          for (const id of ids) {
            if (typeof id === 'string') discoveredIds.push(id);
          }
        }
        for (const verifiedToken of extractServerVerifiedTokens(r.discovered_evidence)) {
          discoveredIds.push(verifiedToken);
        }
      }
    }

    const completedNums = wing5.levels
      .filter((l) => l.unlockStatus === 'completed')
      .map((l) => l.levelNumber);

    const chronicleClues = resolveChronicleClueStates({
      wingFiveUnlocked: true,
      completedLevelNumbers: completedNums,
      discoveredEvidenceIds: discoveredIds,
    });

    return {
      ok: true,
      records: wRes.rows.map((r) => ({
        witnessId: r.witness_id,
        inspected: r.inspected,
        crossReferenceNotes: r.cross_reference_notes ?? {},
        reconstructionStage: r.reconstruction_stage,
      })),
      chronicleClues,
    };
  });
}

export async function saveWingFiveWitnessArchive(
  visitorKey: string,
  payload: {
    inspectedWitnessIds?: string[];
    crossReferenceNotes?: Record<string, unknown>;
    reconstructionStage?: number;
    submission?: ChamberSubmissionPayload;
  }
): Promise<
  | {
      ok: true;
      archiveEvaluation?: { archiveResolved: boolean; recoveredWord: string | null; feedback: string };
    }
  | { ok: false; status: number; code: string; error: string }
> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Wing V archive records require the managed database.'
    );
  }

  await ensureChamberMigrations();
  const { evaluateWitnessesArchiveMechanics } = await import('../../shared/chamber/puzzleEvaluators.ts');

  return withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    if (!(await requireActiveV2AgreementTx(client, profile.id))) {
      return AGREEMENT_REQUIRED_RESPONSE;
    }
    const wingRes = await client.query<{ unlock_status: GameplayUnlockStatus }>(
      `SELECT unlock_status FROM chamber_wing_states WHERE profile_id = $1 AND wing_id = 5`,
      [profile.id]
    );

    if (!wingRes.rows[0] || wingRes.rows[0].unlock_status === 'locked') {
      return {
        ok: false,
        status: 403,
        code: 'WING_FIVE_LOCKED',
        error: 'The Chronicle of Us remains strictly locked until Seals I–IV are earned.',
      };
    }

    const stage = Math.max(0, Math.min(3, Math.floor(payload.reconstructionStage ?? 0)));
    const inspectedIds = (payload.inspectedWitnessIds ?? []).filter((id) => VALID_WITNESS_IDS.has(id));
    const notesJson = JSON.stringify(payload.crossReferenceNotes ?? {});

    for (const witnessId of inspectedIds) {
      await client.query(
        `INSERT INTO chamber_witness_archives (profile_id, witness_id, inspected, inspected_at, cross_reference_notes, reconstruction_stage)
         VALUES ($1, $2, TRUE, NOW(), $3::jsonb, $4)
         ON CONFLICT (profile_id, witness_id) DO UPDATE
           SET inspected = TRUE,
               inspected_at = COALESCE(chamber_witness_archives.inspected_at, NOW()),
               cross_reference_notes = EXCLUDED.cross_reference_notes,
               reconstruction_stage = GREATEST(chamber_witness_archives.reconstruction_stage, EXCLUDED.reconstruction_stage)`,
        [profile.id, witnessId, notesJson, stage]
      );
    }

    let archiveEvaluation:
      | { archiveResolved: boolean; recoveredWord: string | null; feedback: string }
      | undefined;

    if (payload.submission && payload.submission.mechanic === 'witnesses-archive') {
      const outcome = evaluateWitnessesArchiveMechanics(
        payload.submission.drawers,
        payload.submission.confirmedRelations
      );
      archiveEvaluation = {
        archiveResolved: outcome.archiveResolved,
        recoveredWord: outcome.recoveredWord,
        feedback: outcome.feedback,
      };
    }

    return {
      ok: true,
      archiveEvaluation,
    };
  });
}

export async function saveChamberCompanionState(
  visitorKey: string,
  payload: {
    zaraTrustLevel?: number;
    ashTrustLevel?: number;
    lastDialogueCue?: string;
    hintKey?: string;
  }
): Promise<{ ok: true } | { ok: false; status: number; code: string; error: string }> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError(
      'PostgreSQL is not configured. Companion state persistence remains fail-closed.'
    );
  }

  await ensureChamberMigrations();

  return withChamberTransaction(async (client) => {
    const profile = await getOrCreateProfileTx(client, visitorKey);
    if (!(await requireActiveV2AgreementTx(client, profile.id))) {
      return AGREEMENT_REQUIRED_RESPONSE;
    }
    const zaraTrust = Math.max(1, Math.min(999, Math.floor(payload.zaraTrustLevel ?? 1)));
    const ashTrust = Math.max(1, Math.min(999, Math.floor(payload.ashTrustLevel ?? 1)));
    const cue = typeof payload.lastDialogueCue === 'string'
      ? payload.lastDialogueCue.trim().slice(0, 160)
      : '';
    const hintPatch =
      typeof payload.hintKey === 'string' && payload.hintKey.trim().length > 0
        ? { [payload.hintKey.trim().slice(0, 48)]: true }
        : {};

    await client.query(
      `INSERT INTO chamber_companion_state (profile_id, zara_trust_level, ash_trust_level, hints_used, last_dialogue_cue, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, $5, NOW())
       ON CONFLICT (profile_id) DO UPDATE
         SET zara_trust_level = GREATEST(chamber_companion_state.zara_trust_level, EXCLUDED.zara_trust_level),
             ash_trust_level = GREATEST(chamber_companion_state.ash_trust_level, EXCLUDED.ash_trust_level),
             hints_used = chamber_companion_state.hints_used || EXCLUDED.hints_used,
             last_dialogue_cue = CASE WHEN EXCLUDED.last_dialogue_cue <> '' THEN EXCLUDED.last_dialogue_cue ELSE chamber_companion_state.last_dialogue_cue END,
             updated_at = NOW()`,
      [profile.id, zaraTrust, ashTrust, JSON.stringify(hintPatch), cue]
    );

    return { ok: true };
  });
}

