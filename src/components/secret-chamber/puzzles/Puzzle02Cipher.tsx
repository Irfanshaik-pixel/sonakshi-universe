import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, KeyRound, Sparkles } from 'lucide-react';
import { PUZZLE_02_CONFIG, validatePuzzle02 } from '../../../data/levelOnePuzzles';
import { useSecretChamber } from '../ProgressManager';
import { chamberAudio } from '../AudioController';
import { PuzzleShell } from './PuzzleShell';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export function Puzzle02Cipher() {
  const navigate = useNavigate();
  const {
    progress,
    getPuzzleStatus,
    workingState,
    updateWorkingState,
    solvePuzzle,
    triggerZaraReaction,
  } = useSecretChamber();

  const status = getPuzzleStatus(2);
  const isAlreadySolved = status === 'SOLVED';
  const recoveredKey = progress.collectedEvidence[1] || PUZZLE_02_CONFIG.key;

  const [answer, setAnswer] = useState(() =>
    isAlreadySolved ? PUZZLE_02_CONFIG.expectedAnswer : workingState.puzzle2Input
  );
  const [inspectIdx, setInspectIdx] = useState<number>(0);
  const [errorShake, setErrorShake] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [justSolved, setJustSolved] = useState(isAlreadySolved);

  const handleInputChange = (val: string) => {
    if (justSolved) return;
    const cleaned = val.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
    setAnswer(cleaned);
    updateWorkingState({ puzzle2Input: cleaned });
    setFeedbackError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (justSolved) return;

    if (answer.length < 5) {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError('Enter all five decrypted letters of the manuscript word.');
      window.setTimeout(() => setErrorShake(false), 450);
      return;
    }

    if (validatePuzzle02(answer)) {
      chamberAudio.playWaxSealBreak();
      window.setTimeout(() => chamberAudio.playUnlockChime(), 180);
      setJustSolved(true);
      setFeedbackError(null);
      solvePuzzle(2, 'CLOCK');
      triggerZaraReaction(
        'celebrating',
        'correct',
        'CLOCK. Look up at the mahogany wall clock when you are ready.',
        4600
      );
    } else {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError(
        'That word breaks the manuscript seal not a millimeter. Reverse the shift using A = 0.'
      );
      triggerZaraReaction('sarcastic', 'incorrect', undefined, 3000);
      window.setTimeout(() => setErrorShake(false), 480);
    }
  };

  const cipherChars = PUZZLE_02_CONFIG.ciphertext.split('');
  const keyChars = recoveredKey.split('');

  return (
    <PuzzleShell puzzleId={2}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Illuminated Candlelit Cipher Manuscript */}
        <section className="lg:col-span-7 rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#1B0B10] to-[#0D0507] p-6 sm:p-8 shadow-2xl space-y-6">
          {/* Aged Parchment Manuscript Sheet */}
          <div className="relative rounded-xl border border-[#C69F59]/55 bg-gradient-to-b from-[#EFE0BE] via-[#E5CFA4] to-[#D4BA89] text-[#2A1512] p-6 sm:p-8 shadow-[inset_0_0_40px_rgba(92,54,24,0.28)] space-y-6">
            <div className="flex items-center justify-between gap-3 border-b border-[#8B6334]/35 pb-3">
              <span className="text-[11px] tracking-[0.22em] uppercase text-[#6D3B26] font-semibold">
                Encrypted Manuscript · Folio II
              </span>
              <span
                className={`w-7 h-7 rounded-full border border-[#F5E4BC] flex items-center justify-center text-[11px] font-bold ${
                  justSolved ? 'bg-[#D4AF6A] text-[#220B0E]' : 'bg-[#7B1E2E] text-[#F8E9CE]'
                }`}
              >
                {justSolved ? '✓' : 'II'}
              </span>
            </div>

            <blockquote className="font-display italic text-xl sm:text-2xl text-[#331614] leading-snug text-center">
              “{PUZZLE_02_CONFIG.inscription}”
            </blockquote>

            {/* Paired Ciphertext + Companion Key Alignment Strip */}
            <div className="grid grid-cols-5 gap-2 sm:gap-3 pt-2">
              {cipherChars.map((ch, idx) => {
                const companion = keyChars[idx % keyChars.length];
                const selected = inspectIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      chamberAudio.playPaperMovement();
                      setInspectIdx(idx);
                    }}
                    className={`rounded-lg border p-2.5 sm:p-3 text-center transition-all cursor-pointer ${
                      selected
                        ? 'border-[#6E1728] bg-[#F7EBD0] shadow-md'
                        : 'border-[#8A6232]/40 bg-[#E6D1A7]/70 hover:bg-[#F2E2BF]'
                    }`}
                  >
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#6B4B2E]">
                      Cipher
                    </p>
                    <p className="font-display text-2xl sm:text-3xl font-semibold text-[#5E1322]">
                      {ch}
                    </p>
                    <div className="mt-2 pt-1.5 border-t border-[#8A6232]/30">
                      <p className="text-[9px] tracking-[0.14em] uppercase text-[#6B4B2E]">
                        Key
                      </p>
                      <p className="font-display text-lg text-[#2C1810] font-medium">
                        {companion}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="text-xs sm:text-sm text-[#4A2C22] leading-relaxed text-center">
              {PUZZLE_02_CONFIG.instruction}
            </p>
          </div>

          {/* Decryption Entry Form */}
          <motion.form
            onSubmit={handleSubmit}
            animate={errorShake ? { x: [-7, 7, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.42 }}
            className="space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label
                htmlFor="puzzle2-answer"
                className="text-xs tracking-[0.18em] uppercase text-[#D4AF6A]"
              >
                Decrypted 5-Letter Word
              </label>

              {/* 5 Letter Tile Preview */}
              <div className="flex items-center gap-2">
                {[0, 1, 2, 3, 4].map((slot) => (
                  <span
                    key={slot}
                    className={`w-10 h-11 rounded-lg border flex items-center justify-center font-display text-xl ${
                      justSolved
                        ? 'border-[#E5C47E] bg-[#2D1A12] text-[#FFF1CF]'
                        : answer[slot]
                          ? 'border-[#D4AF6A]/65 bg-[#1D0C12] text-[#F3E5C8]'
                          : 'border-[#D4AF6A]/25 bg-[#100609] text-[#6F5A52]'
                    }`}
                  >
                    {answer[slot] || '·'}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="puzzle2-answer"
                type="text"
                value={answer}
                onChange={(e) => handleInputChange(e.target.value)}
                disabled={justSolved}
                maxLength={5}
                autoComplete="off"
                placeholder="Enter 5 letters…"
                className="flex-1 min-h-[46px] px-4 rounded-lg border border-[#D4AF6A]/45 bg-[#11060A] text-[#F3E5C8] placeholder:text-[#78635B] tracking-[0.22em] uppercase text-sm focus:outline-none focus:border-[#F5D896]"
              />

              {!justSolved && (
                <button
                  type="submit"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg border border-[#D4AF6A]/80 bg-gradient-to-b from-[#491524] to-[#240911] text-xs tracking-[0.18em] uppercase text-[#F6E8CE] hover:border-[#F5D896] transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
                  <span>Break Seal</span>
                </button>
              )}
            </div>

            {feedbackError && (
              <p role="alert" className="text-xs sm:text-sm text-[#FCA5A5]">
                {feedbackError}
              </p>
            )}
          </motion.form>
        </section>

        {/* Right: Zero-Based Alphabet Reference Table & Evidence Card */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#D4AF6A]/30 bg-gradient-to-b from-[#1B0A10]/95 to-[#0E0508]/98 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#D4AF6A]/18 pb-3">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Alphabet Shift Table (A = 0)</span>
              </p>
              <span className="text-xs text-[#DFCBBB]">Key: {recoveredKey}</span>
            </div>

            <p className="text-xs text-[#BDA99E] leading-relaxed">
              Selected Pair #{inspectIdx + 1}: Cipher{' '}
              <strong className="text-[#F3E5C8]">{cipherChars[inspectIdx]}</strong> with Companion{' '}
              <strong className="text-[#D4AF6A]">
                {keyChars[inspectIdx % keyChars.length]}
              </strong>
              . Count backward modulo 26.
            </p>

            <div className="grid grid-cols-6 sm:grid-cols-7 gap-1.5">
              {ALPHABET.map((letter, num) => (
                <div
                  key={letter}
                  className={`rounded border px-1.5 py-1.5 text-center ${
                    letter === cipherChars[inspectIdx] ||
                    letter === keyChars[inspectIdx % keyChars.length]
                      ? 'border-[#E5C47E] bg-[#2D121A] text-[#FFF1CF]'
                      : 'border-[#D4AF6A]/15 bg-[#12070B] text-[#C8B9AE]'
                  }`}
                >
                  <p className="font-display text-sm leading-none">{letter}</p>
                  <p className="text-[10px] text-[#9A857C] tabular-nums mt-0.5">{num}</p>
                </div>
              ))}
            </div>
          </div>

          {justSolved && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[#E5C47E]/75 bg-gradient-to-b from-[#2A1412] to-[#140808] p-6 space-y-4 shadow-[0_0_32px_rgba(212,175,106,0.22)]"
            >
              <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#B5E2C3]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Puzzle 02 Solved · Evidence Logged</span>
              </div>

              <div className="rounded-xl border border-[#D4AF6A]/40 bg-[#170909] p-4 text-center space-y-1">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#C9B3A6]">
                  Decrypted Manuscript Word
                </p>
                <p className="font-display text-4xl tracking-[0.26em] text-[#F5DC9B]">
                  CLOCK
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    chamberAudio.playClockTick();
                    navigate('/secret-chamber/level/1/puzzle/3');
                  }}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.16em] uppercase text-[#FFF3DA] cursor-pointer"
                >
                  <span>Proceed to Puzzle 03</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    chamberAudio.playFootstep();
                    navigate('/secret-chamber/level/1/study');
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[#D4AF6A]/35 text-xs tracking-[0.14em] uppercase text-[#DFCBBB] hover:text-[#F3E5C8] cursor-pointer"
                >
                  Study
                </button>
              </div>
            </motion.div>
          )}
        </aside>
      </div>
    </PuzzleShell>
  );
}
