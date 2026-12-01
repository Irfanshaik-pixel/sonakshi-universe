import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, KeyRound, Lock, LockOpen, Sparkles } from 'lucide-react';
import {
  extractLineLetters,
  PUZZLE_05_LINES,
  validatePuzzle05,
} from '../../../data/levelOnePuzzles';
import { useSecretChamber } from '../ProgressManager';
import { chamberAudio } from '../AudioController';
import { PuzzleShell } from './PuzzleShell';

export function Puzzle05LastIndex() {
  const navigate = useNavigate();
  const {
    progress,
    getPuzzleStatus,
    workingState,
    updateWorkingState,
    solvePuzzle,
    triggerZaraReaction,
  } = useSecretChamber();

  const status = getPuzzleStatus(5);
  const isAlreadySolved = status === 'SOLVED';

  const [selectedIndices, setSelectedIndices] = useState<
    [number | null, number | null, number | null, number | null]
  >(() =>
    isAlreadySolved
      ? [
          PUZZLE_05_LINES[0].expectedAlphabeticIndex - 1,
          PUZZLE_05_LINES[1].expectedAlphabeticIndex - 1,
          PUZZLE_05_LINES[2].expectedAlphabeticIndex - 1,
          PUZZLE_05_LINES[3].expectedAlphabeticIndex - 1,
        ]
      : [...workingState.puzzle5SelectedIndices]
  );
  const [errorShake, setErrorShake] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [justSolved, setJustSolved] = useState(isAlreadySolved);
  const [vaultOpeningAnim, setVaultOpeningAnim] = useState(isAlreadySolved);

  const handleSelectLetter = (lineIdx: number, alphaIdx: number) => {
    if (justSolved) return;
    chamberAudio.playLockMechanism();
    const next: [number | null, number | null, number | null, number | null] = [
      ...selectedIndices,
    ];
    next[lineIdx] = next[lineIdx] === alphaIdx ? null : alphaIdx;
    setSelectedIndices(next);
    updateWorkingState({ puzzle5SelectedIndices: next });
    setFeedbackError(null);
  };

  const handleSubmit = () => {
    if (justSolved) return;
    if (selectedIndices.some((v) => v === null)) {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError('Select one letter from each of the four engraved verses first.');
      window.setTimeout(() => setErrorShake(false), 450);
      return;
    }

    if (validatePuzzle05(selectedIndices)) {
      chamberAudio.playVaultOpen();
      setVaultOpeningAnim(true);
      setJustSolved(true);
      setFeedbackError(null);
      solvePuzzle(5, 'OPEN');
      triggerZaraReaction(
        'celebrating',
        'correct',
        'Well done, Sonakshi. All five locks yielded — and the golden key is yours.',
        5200
      );
    } else {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError(
        'The five vault tumblers refuse to align. Count only alphabetic letters using each clue word’s exact length.'
      );
      triggerZaraReaction('sarcastic', 'incorrect', undefined, 3200);
      window.setTimeout(() => setErrorShake(false), 480);
    }
  };

  const chosenLetters = PUZZLE_05_LINES.map((line, i) => {
    const idx = selectedIndices[i];
    if (idx === null) return '';
    return (extractLineLetters(line.text)[idx] || '').toUpperCase();
  });

  return (
    <PuzzleShell puzzleId={5}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Engraved Verses & Selectable Letters */}
        <section className="lg:col-span-7 space-y-5">
          <motion.div
            animate={errorShake ? { x: [-7, 7, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.42 }}
            className="rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#1B0A10] to-[#0C0407] p-5 sm:p-7 shadow-2xl space-y-5"
          >
            {/* 5 Mechanical Vault Locks Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#D4AF6A]/20 pb-4">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A]">
                Grand Vault Cabinet · 5 Brass Locks
              </p>
              <div className="flex items-center gap-2">
                {[0, 1, 2, 3, 4].map((lockIdx) => (
                  <motion.span
                    key={lockIdx}
                    animate={
                      vaultOpeningAnim
                        ? { y: -3, scale: [1, 1.15, 1] }
                        : { y: 0 }
                    }
                    transition={{ duration: 0.35, delay: lockIdx * 0.12 }}
                    className={`w-7 h-7 rounded-full border flex items-center justify-center ${
                      vaultOpeningAnim
                        ? 'border-[#F5D896] bg-[#3B2112] text-[#FFF1CF]'
                        : 'border-[#D4AF6A]/35 bg-[#12070B] text-[#9E8479]'
                    }`}
                  >
                    {vaultOpeningAnim ? (
                      <LockOpen className="w-3.5 h-3.5 text-[#F5D896]" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* 4 Engraved Verse Strips */}
            <div className="space-y-4">
              {PUZZLE_05_LINES.map((line, lineIdx) => {
                const evidenceWord =
                  progress.collectedEvidence[line.sourcePuzzle] || line.sourceWord;
                let alphaCursor = -1;

                return (
                  <div
                    key={line.lineNumber}
                    className="rounded-xl border border-[#D4AF6A]/28 bg-[#12070B]/95 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.16em] uppercase">
                      <span className="text-[#D4AF6A]">Verse 0{line.lineNumber}</span>
                      <span className="text-[#C8B9AE]">
                        Evidence {line.lineNumber}:{' '}
                        <strong className="text-[#F3DCAB]">{evidenceWord}</strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1 leading-none">
                      {line.text.split('').map((char, rawIdx) => {
                        const isAlpha = /[A-Za-z]/.test(char);
                        if (!isAlpha) {
                          return (
                            <span
                              key={rawIdx}
                              aria-hidden="true"
                              className={
                                char === ' '
                                  ? 'w-2.5 inline-block'
                                  : 'font-display text-xl text-[#9E877E] px-0.5'
                              }
                            >
                              {char === ' ' ? '' : char}
                            </span>
                          );
                        }

                        alphaCursor += 1;
                        const thisAlphaIdx = alphaCursor;
                        const isPicked = selectedIndices[lineIdx] === thisAlphaIdx;

                        return (
                          <button
                            key={rawIdx}
                            type="button"
                            disabled={justSolved}
                            onClick={() => handleSelectLetter(lineIdx, thisAlphaIdx)}
                            aria-pressed={isPicked}
                            aria-label={`Verse ${line.lineNumber}, letter ${thisAlphaIdx + 1}: ${char}`}
                            className={`min-w-[28px] h-9 px-1.5 rounded border font-display text-lg transition-all cursor-pointer ${
                              isPicked
                                ? 'border-[#F5D896] bg-gradient-to-b from-[#6E1728] to-[#3B0C16] text-[#FFF4D6] shadow-[0_0_14px_rgba(212,175,106,0.35)] -translate-y-0.5'
                                : 'border-[#D4AF6A]/18 bg-[#1B0C11] text-[#E9D7C2] hover:border-[#D4AF6A]/60 hover:bg-[#271018]'
                            }`}
                          >
                            {char}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Final 4-Letter Vault Combination */}
            <div className="rounded-xl border border-[#D4AF6A]/35 bg-[#0F0508] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                {[0, 1, 2, 3].map((slot) => (
                  <span
                    key={slot}
                    className={`w-12 h-13 rounded-lg border flex items-center justify-center font-display text-2xl ${
                      justSolved
                        ? 'border-[#F5D896] bg-[#301912] text-[#FFF2CF]'
                        : chosenLetters[slot]
                          ? 'border-[#D4AF6A]/70 bg-[#220C13] text-[#F3E5C8]'
                          : 'border-[#D4AF6A]/22 bg-[#110609] text-[#6B564E]'
                    }`}
                  >
                    {chosenLetters[slot] || '·'}
                  </span>
                ))}
              </div>

              {!justSolved && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg border border-[#D4AF6A]/85 bg-gradient-to-b from-[#491524] to-[#240911] text-xs tracking-[0.18em] uppercase text-[#F6E8CE] hover:border-[#F5D896] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
                  <span>Turn Vault Wheel</span>
                </button>
              )}
            </div>

            {feedbackError && (
              <p role="alert" className="text-xs sm:text-sm text-[#FCA5A5]">
                {feedbackError}
              </p>
            )}
          </motion.div>
        </section>

        {/* Right: Indexing Guidance + Animated Vault / Golden Key Reveal */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#D4AF6A]/30 bg-gradient-to-b from-[#1B0A10]/95 to-[#0E0508]/98 p-6 space-y-4">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#D4AF6A] border-b border-[#D4AF6A]/18 pb-3">
              The Final Index Rule
            </p>
            <p className="text-xs sm:text-sm text-[#DFCFC5] leading-relaxed">
              Each earlier clue determines how deeply to read into its companion verse. Count
              only letters (ignoring spaces and punctuation), then select the letter standing at
              that exact count.
            </p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              {[1, 2, 3, 4].map((pNum) => {
                const word =
                  progress.collectedEvidence[pNum as 1 | 2 | 3 | 4] ||
                  PUZZLE_05_LINES[pNum - 1].sourceWord;
                return (
                  <div
                    key={pNum}
                    className="rounded-lg border border-[#D4AF6A]/22 bg-[#13070B] px-3 py-2 flex items-center justify-between gap-2"
                  >
                    <span className="text-[10px] tracking-[0.14em] uppercase text-[#B59F95]">
                      Clue 0{pNum}
                    </span>
                    <span className="font-display text-base text-[#F3DCAB] tracking-[0.08em]">
                      {word}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {justSolved && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-2xl border border-[#F5D896] bg-gradient-to-b from-[#2E1813] via-[#1C0D0C] to-[#0E0506] p-6 space-y-5 shadow-[0_0_48px_rgba(212,175,106,0.3)] text-center"
            >
              <motion.div
                initial={{ rotate: -18, scale: 0.7 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="w-16 h-16 mx-auto rounded-full border border-[#F5D896] bg-[#3E2115] flex items-center justify-center shadow-[0_0_24px_rgba(245,216,150,0.4)]"
              >
                <KeyRound className="w-7 h-7 text-[#FDE68A]" />
              </motion.div>

              <div className="space-y-2">
                <p className="text-xs tracking-[0.22em] uppercase text-[#B5E2C3] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Vault Unsealed · Golden Key Recovered</span>
                </p>
                <p className="font-display text-4xl tracking-[0.26em] text-[#F5DC9B]">
                  OPEN
                </p>
                <p className="text-xs sm:text-sm text-[#DFCFC5] leading-relaxed">
                  All five secrets of The Uninvited Guest have yielded. Level 02 — The Forgotten
                  Alphabet now stands unlocked in the corridor.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  chamberAudio.playUnlockChime();
                  navigate('/secret-chamber/level/1/complete');
                }}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg border border-[#F5D896] bg-gradient-to-b from-[#4F1A29] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_26px_rgba(245,216,150,0.38)] cursor-pointer"
              >
                <span>Complete Level 01 Ceremony</span>
                <ArrowRight className="w-4 h-4 text-[#F5D896]" />
              </button>
            </motion.div>
          )}
        </aside>
      </div>
    </PuzzleShell>
  );
}
