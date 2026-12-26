import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { AlertCircle, ArrowLeft, BookOpen, BookOpenCheck, Check, KeyRound } from 'lucide-react';
import {
  CODEX_ACCEPTANCE_SECTION,
  CODEX_CLAUSES,
  CODEX_FINAL_QUESTION,
  CODEX_NON_YES_RESPONSES,
  CODEX_PASSAGE_SUBTITLE,
  type CodexClauseId,
  type FinalQuestionChoice,
} from '../../../../shared/chamber/codexContent';
import type { ChamberAgreementStatus } from '../../../data/chamberStructure';
import { areAllClausesAuthoritative } from '../../../data/chamberAgreement';
import { chamberAudio } from '../AudioController';

interface ThresholdAgreementBookProps {
  agreement: ChamberAgreementStatus;
  backendConfigured: boolean;
  backendConnected: boolean;
  acceptedClauseIds: CodexClauseId[];
  acceptanceConfirmed: boolean;
  finalQuestionAnswer: FinalQuestionChoice | null;
  submitting: boolean;
  submitError: string | null;
  onToggleClause: (clauseId: CodexClauseId) => void;
  onToggleAcceptanceConfirmed: () => void;
  onSelectFinalQuestion: (choice: FinalQuestionChoice | null) => void;
  onEnterChamber: () => void;
  onContinueEntered?: () => void;
  onReturnToInvitation: () => void;
}

export function ThresholdAgreementBook({
  agreement,
  backendConfigured,
  backendConnected,
  acceptedClauseIds,
  acceptanceConfirmed,
  finalQuestionAnswer,
  submitting,
  submitError,
  onToggleClause,
  onToggleAcceptanceConfirmed,
  onSelectFinalQuestion,
  onEnterChamber,
  onContinueEntered,
  onReturnToInvitation,
}: ThresholdAgreementBookProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeClauseId, setActiveClauseId] = useState<CodexClauseId>('clause-1');
  const clauseRefs = useRef<Partial<Record<CodexClauseId, HTMLElement | null>>>({});

  const clausesAuthoritative = areAllClausesAuthoritative(agreement);
  const databaseReady = backendConfigured && backendConnected;
  const allClausesChecked = agreement.clauses.every((c) => acceptedClauseIds.includes(c.id));
  const nonYesResponse =
    finalQuestionAnswer && finalQuestionAnswer !== 'yes'
      ? CODEX_NON_YES_RESPONSES[finalQuestionAnswer]
      : null;
  const canSubmit =
    clausesAuthoritative &&
    allClausesChecked &&
    acceptanceConfirmed &&
    finalQuestionAnswer === 'yes' &&
    !submitting;

  const scrollToClause = (clauseId: CodexClauseId) => {
    setActiveClauseId(clauseId);
    chamberAudio.playPaperMovement();
    const target = clauseRefs.current[clauseId];
    if (target) {
      target.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  if (agreement.accepted && clausesAuthoritative && databaseReady) {
    return (
      <motion.section
        aria-label="The Codex of Entry"
        initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-2xl mx-auto rounded-2xl border border-[#D4AF6A]/45 bg-gradient-to-b from-[#1B0C12]/96 via-[#12070B]/98 to-[#090306]/98 p-7 sm:p-10 shadow-[0_32px_85px_rgba(0,0,0,0.92)] space-y-6 text-center"
      >
        <div className="w-12 h-12 rounded-full border border-[#D4AF6A]/65 bg-[#2A1019] flex items-center justify-center mx-auto">
          <BookOpenCheck className="w-5 h-5 text-[#F5D896]" aria-hidden="true" />
        </div>
        <div className="space-y-2.5">
          <p className="text-xs tracking-[0.22em] uppercase text-[#5EEAD4]/90">
            The Codex of Entry · Sealed
          </p>
          <h2 className="font-display text-3xl text-[#F5E7CC] text-balance">
            Your Entrance Pact Is Recorded
          </h2>
          <p className="text-sm text-[#D6C7BC] max-w-md mx-auto leading-relaxed">
            The threshold doors already know your passage. Step inside the Grand Atrium whenever
            you are ready.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onContinueEntered}
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#491524] to-[#230911] text-xs tracking-[0.2em] uppercase text-[#FFF1CF] hover:shadow-[0_0_24px_rgba(212,175,106,0.34)] transition-all cursor-pointer whitespace-nowrap"
          >
            <KeyRound className="w-4 h-4 text-[#F5D896]" aria-hidden="true" />
            <span>ENTER THE CHAMBER</span>
          </button>

          <button
            type="button"
            onClick={onReturnToInvitation}
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#D4AF6A]/28 bg-[#12070B]/90 text-xs tracking-[0.16em] uppercase text-[#CBBBAE] hover:text-[#F3E5C8] hover:border-[#D4AF6A]/55 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A]" aria-hidden="true" />
            <span>Return to Threshold</span>
          </button>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section
      aria-labelledby="codex-title"
      data-codex-book="open"
      initial={
        reducedMotion
          ? false
          : { opacity: 0, y: 20, scale: 0.96, rotateX: 8 }
      }
      animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
      transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-6xl mx-auto rounded-2xl border border-[#D4AF6A]/42 bg-gradient-to-b from-[#1E0C13]/96 via-[#13070B]/98 to-[#0B0407]/99 shadow-[0_38px_100px_rgba(0,0,0,0.96)] overflow-hidden"
    >
      {/* Stone & Brass Tome Pedestal Crown */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#E5C47E]/80 to-transparent" />

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Folio / Bound Stone Cover Leaf: Index I-V & Calm Exit */}
        <aside className="lg:col-span-4 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[#D4AF6A]/25 bg-gradient-to-b from-[#1B0B11]/95 to-[#0D0407]/98 flex flex-col justify-between gap-6">
          <div className="space-y-6 lg:sticky lg:top-8">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#D4AF6A]">
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{CODEX_PASSAGE_SUBTITLE}</span>
              </div>

              <h2
                id="codex-title"
                className="font-display text-3xl sm:text-4xl text-[#F5E7CC] tracking-[0.04em] text-balance"
              >
                {agreement.bookTitle}
              </h2>

              <p className="text-sm text-[#D6C7BC] italic leading-relaxed border-t border-[#D4AF6A]/18 pt-3">
                {agreement.preamble}
              </p>
            </div>

            {/* Discreet Roman Chapter Index I-V */}
            <nav aria-label="Codex conditions index" className="space-y-1.5">
              <p className="text-xs tracking-[0.18em] uppercase text-[#B59E92] mb-2">
                Chapter Index
              </p>
              <div className="grid grid-cols-5 lg:grid-cols-1 gap-1.5">
                {CODEX_CLAUSES.map((clause) => {
                  const checked = acceptedClauseIds.includes(clause.id);
                  const active = activeClauseId === clause.id;
                  return (
                    <button
                      key={clause.id}
                      type="button"
                      onClick={() => scrollToClause(clause.id)}
                      className={`min-h-[44px] w-full text-left px-3 py-2 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] ${
                        active
                          ? 'border-[#D4AF6A]/70 bg-[#2A1019] text-[#FFF3DA]'
                          : 'border-[#D4AF6A]/18 bg-[#12060B]/85 text-[#CBBBAE] hover:border-[#D4AF6A]/45 hover:text-[#F5E7CC]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="font-display text-sm text-[#E5C47E] shrink-0">
                          {clause.roman}
                        </span>
                        <span className="hidden lg:inline text-xs truncate">{clause.title}</span>
                      </span>
                      {checked && (
                        <Check
                          className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0"
                          aria-label={`Condition ${clause.roman} checked`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Unobtrusive Navigation Back Without Pressure */}
            <div className="pt-4 border-t border-[#D4AF6A]/18 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onReturnToInvitation}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D4AF6A]/30 bg-[#12070B] hover:border-[#E5C47E] text-xs tracking-[0.16em] uppercase text-[#E9D7C2] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A]" aria-hidden="true" />
                <span>Return to Threshold</span>
              </button>

              <Link
                to="/chapters"
                onClick={() => chamberAudio.playFootstep()}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#D4AF6A]/18 bg-transparent hover:border-[#D4AF6A]/45 text-xs tracking-[0.14em] uppercase text-[#B9A79D] hover:text-[#F5E7CC] transition-colors"
              >
                <span>Return to Birthday Archive</span>
              </Link>
            </div>
          </div>
        </aside>

        {/* Right Folio: Continuous Illuminated Scrollable Parchment Pages */}
        <div className="lg:col-span-8 p-4 sm:p-6 lg:p-8 bg-[#0E0508]/90">
          <div className="rounded-xl border border-[#C69E53]/45 bg-gradient-to-b from-[#F5EBD6] via-[#EFE3C8] to-[#E9D9B9] text-[#241612] shadow-[inset_0_0_48px_rgba(128,88,36,0.14)] p-5 sm:p-8 lg:p-10 space-y-10">
            {/* Scrollable Five Conditions of Passage */}
            <div className="space-y-10">
              {CODEX_CLAUSES.map((clause, idx) => {
                const checked = acceptedClauseIds.includes(clause.id);

                return (
                  <motion.article
                    key={clause.id}
                    id={`codex-${clause.id}`}
                    ref={(el) => {
                      clauseRefs.current[clause.id] = el;
                    }}
                    initial={reducedMotion ? false : { opacity: 0.82, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="scroll-mt-8 space-y-4"
                  >
                    <header className="space-y-1.5">
                      <p className="text-xs tracking-[0.22em] uppercase text-[#7A541C] font-medium">
                        Condition {clause.roman}
                      </p>
                      <h3 className="font-display text-2xl sm:text-3xl text-[#38131E] tracking-[0.02em] text-balance">
                        {clause.heading}
                      </h3>
                    </header>

                    <div className="space-y-3.5 text-[15px] sm:text-base leading-[1.72] text-[#2B1B17] max-w-[68ch]">
                      {clause.paragraphs.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                      <p className="pt-1 font-medium text-[#471624]">
                        <strong>The principle:</strong> {clause.principle}
                      </p>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={checked}
                        onClick={() => {
                          setActiveClauseId(clause.id);
                          onToggleClause(clause.id);
                        }}
                        className={`min-h-[48px] w-full sm:w-auto inline-flex items-center gap-3 px-4 py-2.5 rounded-lg border text-left text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#581C2E] ${
                          checked
                            ? 'border-[#581C2E] bg-[#4A1725] text-[#FBF4E6]'
                            : 'border-[#9F7A3E]/55 bg-[#F8F1E1] text-[#3B1821] hover:border-[#581C2E]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                            checked
                              ? 'border-[#E5C47E] bg-[#D4AF6A] text-[#260D14]'
                              : 'border-[#8D682B]/70 bg-white/75'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
                        </span>
                        <span>I have read and accept Condition {clause.roman}</span>
                      </button>
                    </div>

                    {idx < CODEX_CLAUSES.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="pt-4 flex items-center gap-4 text-[#9B7738]/65"
                      >
                        <span className="h-px flex-1 bg-[#B68E4C]/35" />
                        <span className="font-display text-xs tracking-[0.25em] uppercase">
                          ✦
                        </span>
                        <span className="h-px flex-1 bg-[#B68E4C]/35" />
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </div>

            {/* Decorative Divider Before Separate Final Question */}
            <div aria-hidden="true" className="pt-2 flex items-center gap-4 text-[#7D5A20]">
              <span className="h-px flex-1 bg-[#9C7636]/45" />
              <span className="font-display text-xs tracking-[0.24em] uppercase">Finis</span>
              <span className="h-px flex-1 bg-[#9C7636]/45" />
            </div>

            {/* Required Question Before Entry (4 explicit choices) */}
            <section
              aria-labelledby="codex-final-question-heading"
              className="rounded-xl border border-[#A47E40]/45 bg-[#E7D8BA]/65 p-5 sm:p-6 space-y-4"
            >
              <div className="space-y-1">
                <p className="text-xs tracking-[0.2em] uppercase text-[#76521B] font-medium">
                  {CODEX_FINAL_QUESTION.sectionHeading}
                </p>
                <h3
                  id="codex-final-question-heading"
                  className="font-display text-2xl sm:text-3xl text-[#38131E]"
                >
                  {CODEX_FINAL_QUESTION.prompt}
                </h3>
                <p className="text-sm text-[#4A322B]">{CODEX_FINAL_QUESTION.subtitle}</p>
              </div>

              <div
                role="radiogroup"
                aria-label={CODEX_FINAL_QUESTION.prompt}
                aria-required="true"
                className="flex flex-col sm:flex-row flex-wrap gap-2.5"
              >
                {CODEX_FINAL_QUESTION.options.map((opt) => {
                  const selected = finalQuestionAnswer === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onSelectFinalQuestion(opt.id)}
                      className={`min-h-[46px] px-4 py-2.5 rounded-lg border text-sm font-medium inline-flex items-center gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#581C2E] ${
                        selected
                          ? 'border-[#581C2E] bg-[#4A1725] text-[#FBF4E6]'
                          : 'border-[#9F7A3E]/55 bg-[#F7EFE0] text-[#35171F] hover:border-[#581C2E]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          selected
                            ? 'border-[#F5D896] bg-[#D4AF6A]'
                            : 'border-[#8D682B]/70 bg-white/75'
                        }`}
                      >
                        {selected && <span className="w-1.5 h-1.5 rounded-full bg-[#2B0E17]" />}
                      </span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs sm:text-sm italic text-[#5B4037]">
                {CODEX_FINAL_QUESTION.reassurance}
              </p>

              {/* Calm, pressure-free response panel for every non-yes choice */}
              {nonYesResponse && (
                <motion.div
                  key={finalQuestionAnswer}
                  role="status"
                  aria-live="polite"
                  data-entry-response={finalQuestionAnswer}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="rounded-xl border border-[#8E692C]/45 bg-[#F9F2E4] p-5 sm:p-6 space-y-3 text-[#2E1914]"
                >
                  {nonYesResponse.heading && (
                    <h4 className="font-display text-xl sm:text-2xl text-[#3F1622]">
                      {nonYesResponse.heading}
                    </h4>
                  )}
                  <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-[#3A221C] max-w-[64ch]">
                    {nonYesResponse.paragraphs.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </div>
                  <div className="pt-1">
                    <Link
                      to="/chapters"
                      onClick={() => chamberAudio.playFootstep()}
                      className="min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#7A541C]/55 bg-[#EFE3C8] hover:bg-[#E7D8BA] text-xs tracking-[0.16em] uppercase font-medium text-[#3B1821] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#581C2E]"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 text-[#7A541C]" aria-hidden="true" />
                      <span>{nonYesResponse.actionLabel}</span>
                    </Link>
                  </div>
                </motion.div>
              )}
            </section>

            {/* The Acceptance Confirmation & Chamber Entry */}
            <section
              aria-labelledby="codex-acceptance-heading"
              className="rounded-xl border border-[#8E692C]/55 bg-[#F9F2E4] p-5 sm:p-7 space-y-5 shadow-sm"
            >
              <div className="space-y-2">
                <p
                  id="codex-acceptance-heading"
                  className="text-xs tracking-[0.22em] uppercase text-[#6D4B16] font-semibold"
                >
                  {CODEX_ACCEPTANCE_SECTION.sectionHeading}
                </p>
                <p className="text-base sm:text-lg font-medium leading-relaxed text-[#2C151B]">
                  {CODEX_ACCEPTANCE_SECTION.statement}
                </p>
              </div>

              <button
                type="button"
                role="checkbox"
                aria-checked={acceptanceConfirmed}
                onClick={onToggleAcceptanceConfirmed}
                className={`min-h-[50px] w-full text-left px-4 py-3 rounded-lg border flex items-center gap-3.5 text-sm sm:text-base font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#581C2E] ${
                  acceptanceConfirmed
                    ? 'border-[#581C2E] bg-[#4A1725] text-[#FBF4E6]'
                    : 'border-[#9F7A3E]/65 bg-white/80 text-[#35171F] hover:border-[#581C2E]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                    acceptanceConfirmed
                      ? 'border-[#E5C47E] bg-[#D4AF6A] text-[#260D14]'
                      : 'border-[#8D682B] bg-white'
                  }`}
                >
                  {acceptanceConfirmed && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
                </span>
                <span>{CODEX_ACCEPTANCE_SECTION.checkboxLabel}</span>
              </button>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#7F1D1D]/40 bg-[#4A151B] px-4 py-3.5 text-sm text-[#FCE7E7] space-y-2"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F5D896]" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                  <div className="pl-6">
                    <Link
                      to="/chapters"
                      className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase underline underline-offset-4 text-[#F5D896] hover:text-white"
                    >
                      <span>Return to Birthday Archive</span>
                    </Link>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#9B7738]/30">
                <p className="text-xs sm:text-sm italic text-[#5B4037] max-w-md">
                  {CODEX_ACCEPTANCE_SECTION.closingNote}
                </p>

                <button
                  type="button"
                  disabled={!canSubmit}
                  onClick={onEnterChamber}
                  className={`min-h-[48px] inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-xl border text-xs tracking-[0.2em] uppercase font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] ${
                    canSubmit
                      ? 'border-[#D4AF6A] bg-gradient-to-b from-[#4B1625] to-[#260912] text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(75,22,37,0.38)] cursor-pointer'
                      : 'border-[#B69B71]/50 bg-[#DDD0B6] text-[#7D6857] cursor-not-allowed'
                  }`}
                >
                  <KeyRound className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {submitting ? 'Unsealing Threshold…' : CODEX_ACCEPTANCE_SECTION.ctaLabel}
                  </span>
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
