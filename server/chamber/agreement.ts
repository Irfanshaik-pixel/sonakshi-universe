import {
  CODEX_BOOK_TITLE,
  CODEX_CLAUSES,
  CODEX_FINAL_QUESTION,
  CODEX_PASSAGE_SUBTITLE,
  CODEX_PREAMBLE,
  CODEX_VERSION,
  type FinalQuestionChoice,
} from '../../shared/chamber/codexContent.ts';
import type { ChamberAgreementConfig } from './types.ts';

/**
 * Central Server-Side Codex of Entry Configuration & Validation.
 * Policy version: codex-v2-required-yes.
 * Every visitor (including legacy visitors with prior v1 rows) must submit:
 * - all five exact approved clause IDs
 * - the current published clausesVersion (when specified)
 * - explicit acceptanceConfirmed === true
 * - canonical finalQuestionAnswer === 'yes' (never no/unsure/prefer_not_to_answer/null)
 * Non-yes submissions are rejected BEFORE opening any database transaction.
 */
export const CHAMBER_AGREEMENT_CONFIG: ChamberAgreementConfig = {
  version: CODEX_VERSION,
  clausesPublished: true,
  bookTitle: CODEX_BOOK_TITLE,
  subtitle: CODEX_PASSAGE_SUBTITLE,
  preamble: CODEX_PREAMBLE,
  clauses: CODEX_CLAUSES,
  finalQuestion: CODEX_FINAL_QUESTION,
};

export interface PersistedAgreementRowLike {
  clauses_version: string;
  accepted_clause_ids?: unknown;
  final_question_answer: string | null;
  liked_irfan: boolean | null;
  acceptance_confirmed?: boolean | null;
}

export function isAgreementReadyForActivation(
  config: ChamberAgreementConfig = CHAMBER_AGREEMENT_CONFIG
): boolean {
  if (!config.clausesPublished) return false;
  if (config.clauses.length !== 5) return false;
  return config.clauses.every(
    (clause) => typeof clause.text === 'string' && clause.text.trim().length > 0
  );
}

const VALID_FINAL_QUESTION_CHOICES = new Set<FinalQuestionChoice>([
  'yes',
  'no',
  'unsure',
  'prefer_not_to_answer',
]);

/**
 * Strict v2 eligibility check — ZERO historical Yes grandfathering.
 * A row authorizes Chamber entry ONLY when it matches codex-v2-required-yes,
 * holds all five exact approved clause IDs, has explicit acceptance_confirmed === true,
 * and records final_question_answer === 'yes' consistently with liked_irfan === true.
 */
export function isAgreementRowAuthorizedForV2(
  row: PersistedAgreementRowLike | null | undefined,
  config: ChamberAgreementConfig = CHAMBER_AGREEMENT_CONFIG
): boolean {
  if (!row) return false;
  if (row.clauses_version !== config.version) return false;
  if (row.final_question_answer !== 'yes') return false;
  if (row.liked_irfan !== true) return false;
  if (row.acceptance_confirmed !== true) return false;

  if (!Array.isArray(row.accepted_clause_ids)) return false;
  const acceptedSet = new Set(
    row.accepted_clause_ids.filter((id): id is string => typeof id === 'string')
  );
  return config.clauses
    .filter((c) => c.required)
    .every((c) => acceptedSet.has(c.id));
}

/**
 * Mirrors the exact PostgreSQL NULL-safe CHECK constraint:
 *   clauses_version <> 'codex-v2-required-yes'
 *   OR (
 *     final_question_answer IS NOT DISTINCT FROM 'yes'
 *     AND liked_irfan IS TRUE
 *     AND acceptance_confirmed IS TRUE
 *   )
 */
export function evaluateV2RequiredYesCheckConstraint(row: {
  clauses_version: string;
  final_question_answer: string | null | undefined;
  liked_irfan: boolean | null | undefined;
  acceptance_confirmed: boolean | null | undefined;
}): boolean {
  if (row.clauses_version !== 'codex-v2-required-yes') return true;
  const answerIsYes = row.final_question_answer === 'yes'; // matches IS NOT DISTINCT FROM 'yes'
  const legacyIsTrue = row.liked_irfan === true;
  const confirmedIsTrue = row.acceptance_confirmed === true;
  return answerIsYes && legacyIsTrue && confirmedIsTrue;
}

/**
 * Maps canonical final question answer -> derived legacy liked_irfan boolean column.
 * Under codex-v2-required-yes only 'yes' -> true is persisted on new submissions.
 */
export function deriveLegacyLikedIrfanFromCanonical(
  choice: FinalQuestionChoice | null
): boolean | null {
  if (choice === 'yes') return true;
  if (choice === 'no' || choice === 'unsure') return false;
  return null;
}

export function resolveCanonicalFinalQuestionAnswer(record: {
  finalQuestionAnswer?: unknown;
  likedIrfan?: unknown;
}):
  | { ok: true; finalQuestionAnswer: FinalQuestionChoice | null; legacyLikedIrfan: boolean | null }
  | { ok: false; status: number; code: string; error: string } {
  const hasCanonicalField =
    Object.prototype.hasOwnProperty.call(record, 'finalQuestionAnswer') &&
    record.finalQuestionAnswer !== undefined;
  const hasLegacyField =
    Object.prototype.hasOwnProperty.call(record, 'likedIrfan') &&
    record.likedIrfan !== undefined;

  let canonical: FinalQuestionChoice | null = null;

  if (hasCanonicalField) {
    if (record.finalQuestionAnswer === null) {
      canonical = null;
    } else if (
      typeof record.finalQuestionAnswer === 'string' &&
      VALID_FINAL_QUESTION_CHOICES.has(record.finalQuestionAnswer as FinalQuestionChoice)
    ) {
      canonical = record.finalQuestionAnswer as FinalQuestionChoice;
    } else {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_FINAL_QUESTION_VALUE',
        error: 'Invalid selection for the entry question.',
      };
    }
  }

  // Reject any conflict between canonical finalQuestionAnswer and legacy likedIrfan.
  // Never let forged likedIrfan: true bypass canonical validation.
  if (hasLegacyField) {
    if (
      record.likedIrfan !== null &&
      typeof record.likedIrfan !== 'boolean'
    ) {
      return {
        ok: false,
        status: 400,
        code: 'INVALID_FINAL_QUESTION_VALUE',
        error: 'Invalid value for the entry question.',
      };
    }

    if (hasCanonicalField) {
      const expectedLegacy = deriveLegacyLikedIrfanFromCanonical(canonical);
      if (record.likedIrfan !== expectedLegacy) {
        return {
          ok: false,
          status: 400,
          code: 'CONFLICTING_FINAL_QUESTION_VALUE',
          error: 'Conflicting values supplied for the entry question.',
        };
      }
    } else {
      // Missing canonical field — legacy likedIrfan alone cannot authorize v2 entry
      return {
        ok: false,
        status: 400,
        code: 'CANONICAL_FINAL_QUESTION_REQUIRED',
        error: 'Please answer "Do you like Irfan?" directly before entering the Chamber.',
      };
    }
  }

  if (!hasCanonicalField) {
    return {
      ok: false,
      status: 400,
      code: 'FINAL_QUESTION_REQUIRED',
      error: 'Please answer "Do you like Irfan?" before entering the Chamber.',
    };
  }

  return {
    ok: true,
    finalQuestionAnswer: canonical,
    legacyLikedIrfan: deriveLegacyLikedIrfanFromCanonical(canonical),
  };
}

export function validateAgreementAcceptanceSubmission(
  body: unknown,
  config: ChamberAgreementConfig = CHAMBER_AGREEMENT_CONFIG
):
  | {
      ok: true;
      clausesVersion: string;
      acceptedClauseIds: string[];
      finalQuestionAnswer: 'yes';
      legacyLikedIrfan: true;
    }
  | { ok: false; status: number; code: string; error: string } {
  if (!isAgreementReadyForActivation(config)) {
    return {
      ok: false,
      status: 409,
      code: 'AGREEMENT_CLAUSES_PENDING',
      error: 'The Codex of Entry is not ready yet.',
    };
  }

  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_SUBMISSION',
      error: 'Please review and accept all five conditions before entering the Chamber.',
    };
  }

  const record = body as {
    clausesVersion?: unknown;
    acceptedClauseIds?: unknown;
    acceptanceConfirmed?: unknown;
    finalQuestionAnswer?: unknown;
    likedIrfan?: unknown;
  };

  if (
    record.clausesVersion !== undefined &&
    record.clausesVersion !== config.version
  ) {
    return {
      ok: false,
      status: 400,
      code: 'AGREEMENT_VERSION_MISMATCH',
      error: 'Please refresh and accept the current version of The Codex of Entry.',
    };
  }

  if (!Array.isArray(record.acceptedClauseIds)) {
    return {
      ok: false,
      status: 400,
      code: 'CLAUSES_REQUIRED',
      error: 'Every condition in The Codex of Entry must be accepted.',
    };
  }

  const providedSet = new Set(
    record.acceptedClauseIds.filter((id): id is string => typeof id === 'string')
  );
  const requiredIds = config.clauses.filter((c) => c.required).map((c) => c.id);
  const missingClause = requiredIds.find((id) => !providedSet.has(id));
  if (missingClause) {
    return {
      ok: false,
      status: 400,
      code: 'MISSING_MANDATORY_CLAUSE',
      error: 'All five Conditions of Passage must be checked before entering the Chamber.',
    };
  }

  if (record.acceptanceConfirmed !== true) {
    return {
      ok: false,
      status: 400,
      code: 'ACCEPTANCE_CONFIRMATION_REQUIRED',
      error: 'Please check the confirmation under The Acceptance to enter the Chamber.',
    };
  }

  const finalQ = resolveCanonicalFinalQuestionAnswer(record);
  if (!finalQ.ok) {
    return finalQ;
  }

  if (finalQ.finalQuestionAnswer !== 'yes' || finalQ.legacyLikedIrfan !== true) {
    return {
      ok: false,
      status: 400,
      code: 'ENTRY_QUESTION_YES_REQUIRED',
      error: 'You can return to the Birthday Archive at any time without any pressure.',
    };
  }

  return {
    ok: true,
    clausesVersion: config.version,
    acceptedClauseIds: requiredIds,
    finalQuestionAnswer: 'yes',
    legacyLikedIrfan: true,
  };
}
