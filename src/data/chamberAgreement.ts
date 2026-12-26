import {
  CODEX_BOOK_TITLE,
  CODEX_CLAUSES,
  CODEX_FINAL_QUESTION,
  CODEX_PASSAGE_SUBTITLE,
  CODEX_PREAMBLE,
  CODEX_VERSION,
} from '../../shared/chamber/codexContent';
import type { ChamberAgreementStatus } from './chamberStructure';

/**
 * Central client Codex of Entry definition matching server-side rules verbatim.
 */
export const CHAMBER_AGREEMENT_FALLBACK: ChamberAgreementStatus = {
  accepted: false,
  acceptedAt: null,
  finalQuestionAnswer: null,
  clausesVersion: CODEX_VERSION,
  clausesPublished: true,
  readyForActivation: true,
  bookTitle: CODEX_BOOK_TITLE,
  subtitle: CODEX_PASSAGE_SUBTITLE,
  preamble: CODEX_PREAMBLE,
  clauses: CODEX_CLAUSES,
  finalQuestion: CODEX_FINAL_QUESTION,
};

export function areAllClausesAuthoritative(agreement: ChamberAgreementStatus): boolean {
  if (!agreement.clausesPublished || !agreement.readyForActivation) return false;
  if (agreement.clauses.length !== 5) return false;
  return agreement.clauses.every(
    (c) => typeof c.text === 'string' && c.text.trim().length > 0
  );
}
