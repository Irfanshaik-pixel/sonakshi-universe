import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, KeyRound } from 'lucide-react';
import {
  CHAMBER_VISITOR_UNAVAILABLE_MESSAGE,
  CODEX_VERSION,
  type CodexClauseId,
  type FinalQuestionChoice,
} from '../../../shared/chamber/codexContent';
import { CHAMBER_AGREEMENT_FALLBACK } from '../../data/chamberAgreement';
import type { ChamberServerState } from '../../data/chamberStructure';
import { fetchChamberServerState, submitThresholdAgreement } from '../../lib/chamberApi';
import { chamberAudio } from './AudioController';
import { ChamberAudioBar } from './ChamberAudioBar';
import { ThresholdAgreementBook } from './threshold/ThresholdAgreementBook';
import { ThresholdPortalBackdrop } from './threshold/ThresholdPortalBackdrop';

type ThresholdScreen = 'invitation' | 'codex';

export function SecretChamberLanding() {
  const navigate = useNavigate();
  const reducedMotion = Boolean(useReducedMotion());

  const [screen, setScreen] = useState<ThresholdScreen>('invitation');
  const [doorsIlluminated, setDoorsIlluminated] = useState(false);
  const [serverState, setServerState] = useState<ChamberServerState | null>(null);
  const [acceptedClauseIds, setAcceptedClauseIds] = useState<CodexClauseId[]>([]);
  const [acceptanceConfirmed, setAcceptanceConfirmed] = useState(false);
  const [finalQuestionAnswer, setFinalQuestionAnswer] =
    useState<FinalQuestionChoice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [openingDoors, setOpeningDoors] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetchChamberServerState();
      if (active && res.state) {
        setServerState(res.state);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const agreement = serverState?.agreement ?? CHAMBER_AGREEMENT_FALLBACK;

  const progressRatio =
    screen === 'codex'
      ? (acceptedClauseIds.length + (acceptanceConfirmed ? 1 : 0)) /
        (agreement.clauses.length + 1)
      : 0;

  const handleOpenCodex = () => {
    if (doorsIlluminated || screen === 'codex') return;
    chamberAudio.playPaperMovement();
    setSubmitError(null);
    setDoorsIlluminated(true);
    window.setTimeout(
      () => {
        setScreen('codex');
      },
      reducedMotion ? 80 : 320
    );
  };

  const handleReturnToInvitation = () => {
    chamberAudio.playFootstep();
    setSubmitError(null);
    setDoorsIlluminated(false);
    setScreen('invitation');
  };

  const handleToggleClause = (clauseId: CodexClauseId) => {
    chamberAudio.playPaperMovement();
    setSubmitError(null);
    setAcceptedClauseIds((prev) =>
      prev.includes(clauseId) ? prev.filter((id) => id !== clauseId) : [...prev, clauseId]
    );
  };

  const handleToggleAcceptanceConfirmed = () => {
    chamberAudio.playClockTick();
    setSubmitError(null);
    setAcceptanceConfirmed((prev) => !prev);
  };

  const handleSelectFinalQuestion = (choice: FinalQuestionChoice | null) => {
    chamberAudio.playClockTick();
    setSubmitError(null);
    setFinalQuestionAnswer(choice);
  };

  const handleProceedToAtrium = () => {
    if (openingDoors) return;
    setOpeningDoors(true);
    chamberAudio.playDoorOpening();
    window.setTimeout(
      () => {
        navigate('/secret-chamber/hub', {
          state: { justEnteredChamber: true },
        });
      },
      reducedMotion ? 240 : 1050
    );
  };

  const handleEnterChamber = async () => {
    if (submitting || openingDoors) return;
    if (finalQuestionAnswer !== 'yes') return;

    setSubmitting(true);
    setSubmitError(null);

    const result = await submitThresholdAgreement({
      clausesVersion: CODEX_VERSION,
      acceptedClauseIds,
      acceptanceConfirmed,
      finalQuestionAnswer,
    });

    setSubmitting(false);

    if (!result.ok || !result.state) {
      chamberAudio.playErrorThud();
      // Preserve temporary React selections without creating browser-storage authority
      setSubmitError(result.error || CHAMBER_VISITOR_UNAVAILABLE_MESSAGE);
      return;
    }

    setServerState(result.state);
    handleProceedToAtrium();
  };

  return (
    <main className="min-h-[100vh] w-full relative overflow-hidden bg-[#060204] text-[#F3E5C8] flex flex-col justify-between">
      <ThresholdPortalBackdrop
        openingDoors={openingDoors}
        doorsIlluminated={doorsIlluminated}
        progressRatio={progressRatio}
      />

      {/* Restrained Threshold Header */}
      <header className="relative z-20 max-w-6xl w-full mx-auto px-4 sm:px-8 pt-5 flex items-center justify-between gap-3">
        <Link
          to="/chapters"
          onClick={() => chamberAudio.playFootstep()}
          className="min-h-[44px] inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D4AF6A]/22 bg-[#100509]/75 text-xs tracking-[0.16em] uppercase text-[#CBBBAE] hover:text-[#F3E5C8] hover:border-[#D4AF6A]/50 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A]" aria-hidden="true" />
          <span>RETURN TO BIRTHDAY ARCHIVE</span>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          <ChamberAudioBar />
        </div>
      </header>

      {/* Main Threshold Stage: Two-Screen Flow (Invitation -> Codex) */}
      <section className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 pb-16 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {screen === 'invitation' ? (
            <motion.div
              key="threshold-invitation"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center space-y-8 max-w-2xl my-auto py-6"
            >
              {/* Monumental Twin Doors */}
              <div
                aria-hidden="true"
                className="relative w-44 h-56 sm:w-56 sm:h-72 rounded-t-[120px] rounded-b-lg border border-[#D4AF6A]/55 bg-[#0A0406]/94 shadow-[0_30px_80px_rgba(0,0,0,0.92)] overflow-hidden"
              >
                <motion.div
                  animate={{ opacity: doorsIlluminated ? 1 : 0.45 }}
                  transition={{ duration: 0.45 }}
                  className="absolute inset-0 flex items-center justify-center"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(245, 216, 150, 0.72) 0%, rgba(94, 234, 212, 0.22) 48%, #090406 90%)',
                  }}
                />

                <motion.div
                  animate={
                    openingDoors
                      ? { x: '-90%', opacity: 0.25 }
                      : doorsIlluminated
                        ? { x: '-6%' }
                        : { x: '0%', opacity: 1 }
                  }
                  transition={{ duration: openingDoors ? 0.95 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-y-0 left-0 w-1/2 border-r border-[#D4AF6A]/40 bg-gradient-to-br from-[#291119] via-[#15080D] to-[#0A0406]"
                >
                  <div className="absolute inset-3 border border-[#D4AF6A]/22 rounded-tl-[96px]" />
                </motion.div>

                <motion.div
                  animate={
                    openingDoors
                      ? { x: '90%', opacity: 0.25 }
                      : doorsIlluminated
                        ? { x: '6%' }
                        : { x: '0%', opacity: 1 }
                  }
                  transition={{ duration: openingDoors ? 0.95 : 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-y-0 right-0 w-1/2 border-l border-[#D4AF6A]/40 bg-gradient-to-bl from-[#291119] via-[#15080D] to-[#0A0406]"
                >
                  <div className="absolute inset-3 border border-[#D4AF6A]/22 rounded-tr-[96px]" />
                </motion.div>

                <motion.div
                  animate={
                    doorsIlluminated
                      ? { boxShadow: '0 0 36px rgba(245, 216, 150, 0.65)' }
                      : { boxShadow: '0 0 18px rgba(212, 175, 106, 0.25)' }
                  }
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-10 h-14 rounded-full border border-[#D4AF6A]/80 bg-[#17090E] flex items-center justify-center"
                >
                  <span className="w-3 h-3 rounded-full bg-[#F5D896]" />
                </motion.div>
              </div>

              <div className="space-y-4">
                <h1 className="font-display text-4xl sm:text-5xl md:text-6xl tracking-[0.06em] text-[#F5E7CC] text-balance">
                  THE SECRET CHAMBER
                </h1>
                <p className="text-sm sm:text-base text-[#D4C5BB] leading-relaxed max-w-lg mx-auto">
                  Beyond these twin doors lies a quiet sanctuary of memories and trials. The Codex
                  of Entry must be reviewed before stepping inside.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleOpenCodex}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#491524] to-[#230911] text-xs tracking-[0.2em] uppercase font-medium text-[#FFF3DA] hover:shadow-[0_0_28px_rgba(212,175,106,0.38)] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E]"
                >
                  <KeyRound className="w-4 h-4 text-[#F5D896]" aria-hidden="true" />
                  <span>ENTER THE CHAMBER</span>
                </button>

                <Link
                  to="/chapters"
                  onClick={() => chamberAudio.playFootstep()}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-[#D4AF6A]/30 bg-[#12070B]/85 text-xs tracking-[0.16em] uppercase text-[#CBBBAE] hover:text-[#F5E7CC] hover:border-[#D4AF6A]/55 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E]"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A]" aria-hidden="true" />
                  <span>RETURN TO BIRTHDAY ARCHIVE</span>
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="threshold-codex"
              initial={reducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="w-full space-y-6"
            >
              <div className="text-center space-y-1.5">
                <p className="text-xs tracking-[0.24em] uppercase text-[#D4AF6A]">
                  The Secret Chamber
                </p>
                <h1 className="font-display text-3xl sm:text-4xl tracking-[0.05em] text-[#F5E7CC]">
                  THE CODEX OF ENTRY
                </h1>
              </div>

              <ThresholdAgreementBook
                agreement={agreement}
                backendConfigured={serverState?.backendConfigured ?? false}
                backendConnected={serverState?.backendConnected ?? false}
                acceptedClauseIds={acceptedClauseIds}
                acceptanceConfirmed={acceptanceConfirmed}
                finalQuestionAnswer={finalQuestionAnswer}
                submitting={submitting}
                submitError={submitError}
                onToggleClause={handleToggleClause}
                onToggleAcceptanceConfirmed={handleToggleAcceptanceConfirmed}
                onSelectFinalQuestion={handleSelectFinalQuestion}
                onEnterChamber={() => void handleEnterChamber()}
                onContinueEntered={handleProceedToAtrium}
                onReturnToInvitation={handleReturnToInvitation}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </main>
  );
}
