import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import {
  PUZZLE_03_CLOCK_MARKS,
  PUZZLE_03_CONFIG,
  validatePuzzle03,
  type ClockGoldenMark,
} from '../../../data/levelOnePuzzles';
import { useSecretChamber } from '../ProgressManager';
import { chamberAudio } from '../AudioController';
import { PuzzleShell } from './PuzzleShell';

const ALPHABET_ONE_BASED = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function polarPoint(cx: number, cy: number, radius: number, minute: number) {
  const rad = ((minute / 60) * 360 - 90) * (Math.PI / 180);
  return {
    x: cx + Math.cos(rad) * radius,
    y: cy + Math.sin(rad) * radius,
  };
}

export function Puzzle03Clock() {
  const navigate = useNavigate();
  const reducedMotion = Boolean(useReducedMotion());
  const {
    getPuzzleStatus,
    workingState,
    updateWorkingState,
    solvePuzzle,
    triggerZaraReaction,
  } = useSecretChamber();

  const status = getPuzzleStatus(3);
  const isAlreadySolved = status === 'SOLVED';

  const [inspectedMarks, setInspectedMarks] = useState<number[]>(() =>
    isAlreadySolved
      ? PUZZLE_03_CLOCK_MARKS.map((m) => m.minute)
      : workingState.puzzle3InspectedMarks
  );
  const [activeMark, setActiveMark] = useState<ClockGoldenMark>(PUZZLE_03_CLOCK_MARKS[0]);
  const [answer, setAnswer] = useState(() =>
    isAlreadySolved ? PUZZLE_03_CONFIG.expectedAnswer : workingState.puzzle3Input
  );
  const [errorShake, setErrorShake] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [justSolved, setJustSolved] = useState(isAlreadySolved);

  const handleInspectMark = (mark: ClockGoldenMark) => {
    chamberAudio.playClockTick();
    setActiveMark(mark);
    if (!inspectedMarks.includes(mark.minute)) {
      const nextMarks = [...inspectedMarks, mark.minute];
      setInspectedMarks(nextMarks);
      updateWorkingState({ puzzle3InspectedMarks: nextMarks });
    }
  };

  const handleAnswerChange = (val: string) => {
    if (justSolved) return;
    const cleaned = val.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
    setAnswer(cleaned);
    updateWorkingState({ puzzle3Input: cleaned });
    setFeedbackError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (justSolved) return;

    if (answer.length < 5) {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError('Enter all five letters translated from the five golden clock seals.');
      window.setTimeout(() => setErrorShake(false), 450);
      return;
    }

    if (validatePuzzle03(answer)) {
      chamberAudio.playClockTick();
      window.setTimeout(() => chamberAudio.playUnlockChime(), 160);
      setJustSolved(true);
      setFeedbackError(null);
      solvePuzzle(3, 'NORTH');
      triggerZaraReaction(
        'celebrating',
        'correct',
        'NORTH. Listen — the escapement gears finally caught.',
        4600
      );
    } else {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError('The brass hands jam. Follow Roman numerals I through V with A = 1.');
      triggerZaraReaction('sarcastic', 'incorrect', undefined, 3000);
      window.setTimeout(() => setErrorShake(false), 480);
    }
  };

  const handAngle = (activeMark.minute / 60) * 360;

  return (
    <PuzzleShell puzzleId={3}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Illustrated Antique Mechanical Clock */}
        <section className="lg:col-span-7 rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#1B0B10] to-[#0B0407] p-5 sm:p-7 shadow-2xl flex flex-col items-center gap-5">
          <div className="w-full max-w-[430px] relative">
            <svg
              viewBox="0 0 420 470"
              className="w-full h-auto drop-shadow-[0_24px_50px_rgba(0,0,0,0.9)]"
              role="img"
              aria-label="Antique brass and mahogany clock dial with sixty minute marks and five golden Roman seals"
            >
              <defs>
                <radialGradient id="clockDialWood" cx="50%" cy="45%" r="55%">
                  <stop offset="0%" stopColor="#F4E5C2" />
                  <stop offset="72%" stopColor="#DEC596" />
                  <stop offset="100%" stopColor="#B8955A" />
                </radialGradient>
                <linearGradient id="clockBrassRim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5DEAA" />
                  <stop offset="50%" stopColor="#C89B4F" />
                  <stop offset="100%" stopColor="#725222" />
                </linearGradient>
              </defs>

              {/* Swinging Brass Pendulum Below Dial */}
              <motion.g
                style={{ transformOrigin: '210px 210px', transformBox: 'view-box' }}
                animate={
                  reducedMotion
                    ? undefined
                    : justSolved
                      ? { rotate: [-12, 12, -12] }
                      : { rotate: [-5, 5, -5] }
                }
                transition={{
                  duration: justSolved ? 1.8 : 3.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <line x1="210" y1="220" x2="210" y2="432" stroke="#B68B44" strokeWidth="4" />
                <circle
                  cx="210"
                  cy="432"
                  r="22"
                  fill="url(#clockBrassRim)"
                  stroke="#3E2510"
                  strokeWidth="2"
                />
              </motion.g>

              {/* Outer Mahogany & Brass Frame */}
              <circle
                cx="210"
                cy="200"
                r="182"
                fill="#1D0B0D"
                stroke="url(#clockBrassRim)"
                strokeWidth="9"
              />
              <circle
                cx="210"
                cy="200"
                r="164"
                fill="url(#clockDialWood)"
                stroke="#6C4E26"
                strokeWidth="2.5"
              />

              {/* Subtle Rotating Inner Mechanical Brass Gears */}
              <motion.g
                style={{ transformOrigin: '210px 200px', transformBox: 'view-box' }}
                animate={
                  reducedMotion ? undefined : { rotate: justSolved ? 360 : 30 }
                }
                transition={{
                  duration: justSolved ? 16 : 24,
                  repeat: Infinity,
                  repeatType: justSolved ? 'loop' : 'reverse',
                  ease: 'linear',
                }}
                opacity="0.22"
              >
                <circle
                  cx="210"
                  cy="200"
                  r="76"
                  fill="none"
                  stroke="#6D4821"
                  strokeWidth="7"
                  strokeDasharray="10 6"
                />
                <circle
                  cx="210"
                  cy="200"
                  r="48"
                  fill="none"
                  stroke="#5E3A19"
                  strokeWidth="5"
                  strokeDasharray="6 6"
                />
              </motion.g>

              {/* 60 Minute Tick Markings */}
              {Array.from({ length: 60 }, (_, m) => {
                const isMajor = m % 5 === 0;
                const outer = polarPoint(210, 200, 158, m);
                const inner = polarPoint(210, 200, isMajor ? 142 : 149, m);
                return (
                  <line
                    key={m}
                    x1={outer.x}
                    y1={outer.y}
                    x2={inner.x}
                    y2={inner.y}
                    stroke={isMajor ? '#3E1C17' : '#6A4D35'}
                    strokeWidth={isMajor ? 2.6 : 1.3}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* 12 Hour Numbers (Subtle Clock Reference) */}
              {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((hour, idx) => {
                const pt = polarPoint(210, 200, 122, idx * 5);
                return (
                  <text
                    key={hour}
                    x={pt.x}
                    y={pt.y + 5}
                    textAnchor="middle"
                    fill="#4A271B"
                    fontSize="13"
                    fontWeight="600"
                  >
                    {hour}
                  </text>
                );
              })}

              {/* Brass Inspection Hand Pointing to Active Seal */}
              <motion.g
                style={{ transformOrigin: '210px 200px', transformBox: 'view-box' }}
                animate={{ rotate: handAngle }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <line
                  x1="210"
                  y1="216"
                  x2="210"
                  y2="68"
                  stroke="#6E1728"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <polygon points="210,58 205,74 215,74" fill="#6E1728" />
              </motion.g>

              {/* Hour Hand */}
              <line
                x1="210"
                y1="200"
                x2="156"
                y2="162"
                stroke="#29140E"
                strokeWidth="5.5"
                strokeLinecap="round"
                opacity="0.72"
              />

              {/* Center Brass Cap */}
              <circle cx="210" cy="200" r="10" fill="#2A120F" stroke="#D4AF6A" strokeWidth="2.5" />

              {/* 5 Clickable Golden Seals at Exact Minute Marks (14, 15, 18, 20, 8) */}
              {PUZZLE_03_CLOCK_MARKS.map((mark) => {
                const pt = polarPoint(210, 200, 148, mark.minute);
                const isSelected = activeMark.roman === mark.roman;
                const isInspected = inspectedMarks.includes(mark.minute);

                return (
                  <g
                    key={mark.roman}
                    onClick={() => handleInspectMark(mark)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Inspect Golden Mark ${mark.roman} at minute ${mark.minute}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleInspectMark(mark);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 19 : 15}
                      fill={isSelected ? '#7B1E2E' : isInspected ? '#D4AF6A' : '#B8893A'}
                      stroke="#FFF3DA"
                      strokeWidth={isSelected ? 2.6 : 1.6}
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 4}
                      textAnchor="middle"
                      fill={isSelected ? '#FFF4D8' : '#1D0C0B'}
                      fontSize="11"
                      fontWeight="700"
                    >
                      {mark.roman}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Active Seal Readout Strip */}
          <div className="w-full rounded-xl border border-[#D4AF6A]/35 bg-[#12070B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>Golden Seal {activeMark.roman}</span>
              </p>
              <p className="text-xs sm:text-sm text-[#DFCFC5]">{activeMark.note}</p>
            </div>
            <div className="shrink-0 rounded-lg border border-[#D4AF6A]/50 bg-[#1F0B12] px-4 py-2 text-center">
              <p className="text-[10px] tracking-[0.16em] uppercase text-[#C8B9AE]">Minute Mark</p>
              <p className="font-display text-2xl text-[#F5DC9B] tabular-nums">
                {activeMark.minute}
              </p>
            </div>
          </div>
        </section>

        {/* Right: Roman Inspection Log, A=1 Cipher Strip & Answer Entry */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#D4AF6A]/30 bg-gradient-to-b from-[#1B0A10]/95 to-[#0E0508]/98 p-6 space-y-5">
            <div className="space-y-2 border-b border-[#D4AF6A]/18 pb-4">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A]">
                Horological Inscription
              </p>
              <p className="font-display italic text-lg text-[#F3E5C8] leading-snug">
                “{PUZZLE_03_CONFIG.inscription}”
              </p>
            </div>

            {/* Five Roman Seals Log */}
            <div className="grid grid-cols-5 gap-2">
              {PUZZLE_03_CLOCK_MARKS.map((mark) => {
                const isInspected = inspectedMarks.includes(mark.minute);
                const isSelected = activeMark.roman === mark.roman;
                return (
                  <button
                    key={mark.roman}
                    type="button"
                    onClick={() => handleInspectMark(mark)}
                    className={`rounded-lg border py-2.5 px-1.5 text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#F5D896] bg-[#2C1018]'
                        : isInspected
                          ? 'border-[#D4AF6A]/55 bg-[#1B0C11]'
                          : 'border-[#D4AF6A]/20 bg-[#110609]'
                    }`}
                  >
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#D4AF6A]">
                      Seal {mark.roman}
                    </p>
                    <p className="font-display text-xl text-[#F3E5C8] tabular-nums mt-0.5">
                      {isInspected ? mark.minute : '?'}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* A = 1 .. Z = 26 Reference Strip */}
            <div className="space-y-2">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#B59F95]">
                Alphabet Index (A = 1 … Z = 26)
              </p>
              <div className="grid grid-cols-7 gap-1">
                {ALPHABET_ONE_BASED.map((letter, idx) => {
                  const num = idx + 1;
                  const matchesActive = num === activeMark.minute;
                  return (
                    <div
                      key={letter}
                      className={`rounded border py-1 text-center text-[11px] ${
                        matchesActive
                          ? 'border-[#F5D896] bg-[#2D121A] text-[#FFF1CF]'
                          : 'border-[#D4AF6A]/14 bg-[#12070B] text-[#BDA99E]'
                      }`}
                    >
                      <span className="font-display text-xs block leading-none">{letter}</span>
                      <span className="text-[9px] text-[#8F7A70] tabular-nums">{num}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Answer Form */}
            <motion.form
              onSubmit={handleSubmit}
              animate={errorShake ? { x: [-7, 7, -5, 5, 0] } : { x: 0 }}
              transition={{ duration: 0.42 }}
              className="space-y-3 pt-3 border-t border-[#D4AF6A]/18"
            >
              <label
                htmlFor="puzzle3-answer"
                className="block text-xs tracking-[0.18em] uppercase text-[#D4AF6A]"
              >
                5-Letter Bearing Word (I → V)
              </label>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="puzzle3-answer"
                  type="text"
                  value={answer}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  disabled={justSolved}
                  maxLength={5}
                  autoComplete="off"
                  placeholder="5 letters…"
                  className="flex-1 min-h-[46px] px-4 rounded-lg border border-[#D4AF6A]/45 bg-[#11060A] text-[#F3E5C8] placeholder:text-[#78635B] tracking-[0.22em] uppercase text-sm focus:outline-none focus:border-[#F5D896]"
                />
                {!justSolved && (
                  <button
                    type="submit"
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-[#D4AF6A]/80 bg-gradient-to-b from-[#491524] to-[#240911] text-xs tracking-[0.18em] uppercase text-[#F6E8CE] hover:border-[#F5D896] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
                    <span>Set Clock</span>
                  </button>
                )}
              </div>

              {feedbackError && (
                <p role="alert" className="text-xs text-[#FCA5A5]">
                  {feedbackError}
                </p>
              )}
            </motion.form>
          </div>

          {justSolved && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[#E5C47E]/75 bg-gradient-to-b from-[#2A1412] to-[#140808] p-6 space-y-4 shadow-[0_0_32px_rgba(212,175,106,0.22)]"
            >
              <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#B5E2C3]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Puzzle 03 Solved · Evidence Logged</span>
              </div>

              <div className="rounded-xl border border-[#D4AF6A]/40 bg-[#170909] p-4 text-center space-y-1">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#C9B3A6]">
                  Horological Word Recovered
                </p>
                <p className="font-display text-4xl tracking-[0.26em] text-[#F5DC9B]">
                  NORTH
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    chamberAudio.playPaperMovement();
                    navigate('/secret-chamber/level/1/puzzle/4');
                  }}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.16em] uppercase text-[#FFF3DA] cursor-pointer"
                >
                  <span>Proceed to Puzzle 04</span>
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
