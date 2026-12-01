import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { CheckCircle2, KeyRound, Lock, Sparkles } from 'lucide-react';
import { LEVEL_ONE_PUZZLES } from '../../data/levelOnePuzzles';
import type { PuzzleId, PuzzleStatus } from '../../types/secretChamber';
import { ChamberAtmosphere } from './ChamberAtmosphere';
import { ChamberTopBar } from './ChamberTopBar';
import { InvestigationNotebook } from './InvestigationNotebook';
import { useSecretChamber } from './ProgressManager';
import { chamberAudio } from './AudioController';

const OBJECT_X_RATIOS: Record<PuzzleId, number> = {
  1: 0.48,
  2: 0.34,
  3: 0.5,
  4: 0.16,
  5: 0.86,
};

function statusLabel(status: PuzzleStatus): string {
  switch (status) {
    case 'SOLVED':
      return 'SOLVED';
    case 'NOT_SOLVED':
      return 'IN PROGRESS';
    case 'AVAILABLE':
      return 'AVAILABLE';
    default:
      return 'LOCKED';
  }
}

function ObjectHoverPlate({
  puzzleId,
  title,
  status,
  hovered,
  evidence,
  positionClass = '-bottom-8 left-1/2 -translate-x-1/2',
}: {
  puzzleId: PuzzleId;
  title: string;
  status: PuzzleStatus;
  hovered: boolean;
  evidence?: string;
  positionClass?: string;
}) {
  const isAvailable = status === 'AVAILABLE' || status === 'NOT_SOLVED';
  const isSolved = status === 'SOLVED';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${positionClass} z-30 whitespace-nowrap px-2.5 py-1 rounded border text-[10px] tracking-[0.15em] uppercase transition-all duration-200 ${
        hovered
          ? 'opacity-100 translate-y-0'
          : isAvailable
            ? 'opacity-90 translate-y-0'
            : 'opacity-0 md:group-hover:opacity-100 translate-y-1'
      } ${
        isSolved
          ? 'bg-[#121C16]/95 border-[#9EE0B5]/55 text-[#C8F0D6] shadow-[0_6px_18px_rgba(0,0,0,0.75)]'
          : isAvailable
            ? 'bg-[#260B14]/95 border-[#E5C47E]/80 text-[#F7E7C4] shadow-[0_6px_20px_rgba(212,175,106,0.28)]'
            : 'bg-[#0C0507]/92 border-[#D4AF6A]/25 text-[#9C877B]'
      }`}
    >
      <span className="tabular-nums">0{puzzleId}</span>
      <span className="mx-1.5 opacity-55">·</span>
      <span>{title}</span>
      <span className="mx-1.5 opacity-55">·</span>
      <span>{evidence ? evidence : statusLabel(status)}</span>
    </div>
  );
}

export function DetectiveStudy() {
  const navigate = useNavigate();
  const reducedMotion = Boolean(useReducedMotion());
  const {
    hydrationReady,
    getLevelStatus,
    getPuzzleStatus,
    progress,
    syncRoomPresence,
    triggerZaraReaction,
    roamTo,
  } = useSecretChamber();

  const [hoveredPuzzle, setHoveredPuzzle] = useState<PuzzleId | null>(null);
  const [rattlingId, setRattlingId] = useState<PuzzleId | null>(null);

  const levelOneStatus = getLevelStatus(1);
  const solvedCount = progress.completedPuzzleIds.length;
  const allSolved = solvedCount === 5;

  useEffect(() => {
    if (!hydrationReady || levelOneStatus === 'locked') return;
    const timer = window.setTimeout(() => {
      syncRoomPresence(
        'looking',
        'beforeGameplay',
        allSolved
          ? 'Every lock in this study has yielded. Ready to claim the golden key?'
          : solvedCount === 0
            ? 'Four crimson envelopes wait on the mahogany desk. Begin with the witnesses.'
            : `${solvedCount} of 5 secrets uncovered. Follow the gold candlelight to the next clue.`,
        5800
      );
    }, 520);
    return () => window.clearTimeout(timer);
  }, [hydrationReady, levelOneStatus, allSolved, solvedCount, syncRoomPresence]);

  if (!hydrationReady) {
    return <main className="min-h-[100vh] w-full bg-[#070305]" />;
  }

  if (levelOneStatus === 'locked') {
    return <Navigate to="/secret-chamber/hub" replace />;
  }

  const handleSelectObject = (puzzleId: PuzzleId) => {
    const status = getPuzzleStatus(puzzleId);
    roamTo(OBJECT_X_RATIOS[puzzleId], 4);

    if (status === 'LOCKED') {
      chamberAudio.playLockMechanism();
      setRattlingId(puzzleId);
      window.setTimeout(() => setRattlingId(null), 500);
      triggerZaraReaction(
        'sarcastic',
        'locked',
        'Locked tight. Solve the earlier secret in the study before touching this.',
        3000
      );
      return;
    }

    if (puzzleId === 1 || puzzleId === 2 || puzzleId === 4) {
      chamberAudio.playPaperMovement();
    } else if (puzzleId === 3) {
      chamberAudio.playClockTick();
    } else {
      chamberAudio.playLockMechanism();
    }

    navigate(`/secret-chamber/level/1/puzzle/${puzzleId}`);
  };

  const p1Status = getPuzzleStatus(1);
  const p2Status = getPuzzleStatus(2);
  const p3Status = getPuzzleStatus(3);
  const p4Status = getPuzzleStatus(4);
  const p5Status = getPuzzleStatus(5);

  return (
    <main className="min-h-[100vh] md:h-[100vh] w-full relative overflow-x-hidden md:overflow-hidden bg-[#070305] text-[#F3E5C8] flex flex-col">
      <ChamberTopBar
        backTo="/secret-chamber/hub"
        backLabel="Chamber Corridor"
        contextLabel="Level 01 · Detective Study"
        progressMode="level1-puzzles"
        showNotebookButton
      />

      <InvestigationNotebook />

      {/* FULL-SCREEN LAYERED 2D VICTORIAN DETECTIVE STUDY STAGE */}
      <section
        aria-label="Interactive Victorian Detective Study Scene"
        className="relative flex-1 w-full min-h-[100vh] md:min-h-0 md:h-full overflow-hidden select-none"
      >
        {/* ===============================================================
            LAYER 1: FULL-SCREEN 2D ILLUSTRATED GOTHIC STUDY BACKGROUND
            =============================================================== */}
        <div
          aria-hidden="true"
          className="detective-study-background absolute inset-0 pointer-events-none overflow-hidden"
        >
          <img
            src="/assets/aistudio/detective_study_bg_2d.jpg"
            alt=""
            referrerPolicy="no-referrer"
            decoding="async"
            className="w-full h-full object-cover object-center block opacity-90"
          />

          {/* Gothic Atmospheric Depth Scrim (Burgundy & Charcoal Vignette) */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 84% 76% at 50% 48%, rgba(28, 7, 14, 0.14) 0%, rgba(16, 5, 9, 0.45) 68%, rgba(7, 3, 5, 0.82) 100%)',
            }}
          />

          {/* Top & Bottom Edge Contrast Scrims for Title & Zara Clearance */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#070305]/80 via-[#0C0407]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#070305]/85 via-[#090306]/40 to-transparent" />
        </div>

        {/* ===============================================================
            LAYER 2: ANIMATED AMBIENT ENVIRONMENTAL OVERLAYS
            =============================================================== */}
        <ChamberAtmosphere intensity={0.95} />

        {/* Animated Rain Streaks Falling Over the Arched Gothic Window (Right Wall) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute right-[7%] top-[14%] w-[13%] h-[50%] overflow-hidden opacity-60"
        >
          <svg viewBox="0 0 160 320" className="w-full h-full">
            {[24, 46, 68, 90, 114, 136].map((rx, i) => (
              <motion.line
                key={rx}
                x1={rx}
                y1={20 + (i % 3) * 35}
                x2={rx - 9}
                y2={56 + (i % 3) * 35}
                stroke="#A5C8E8"
                strokeOpacity="0.48"
                strokeWidth="1.4"
                strokeLinecap="round"
                animate={
                  reducedMotion
                    ? undefined
                    : { y: [-20, 230], opacity: [0.1, 0.55, 0.08] }
                }
                transition={{
                  duration: 1.05 + (i % 4) * 0.2,
                  repeat: Infinity,
                  delay: i * 0.16,
                  ease: 'linear',
                }}
              />
            ))}
          </svg>
        </div>

        {/* Subtle Candlelight Warmth Glow Over Wall Sconces & Hearth */}
        <motion.div
          aria-hidden="true"
          animate={reducedMotion ? undefined : { opacity: [0.35, 0.62, 0.4] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none hidden sm:block absolute left-[12%] bottom-[26%] w-40 h-40 rounded-full blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(245, 158, 11, 0.36) 0%, rgba(139, 30, 47, 0.14) 55%, transparent 78%)',
          }}
        />

        {/* Quiet Case Title Overlay (Top-Left of Stage) */}
        <div className="pointer-events-none relative z-20 max-w-7xl mx-auto px-4 sm:px-8 pt-3 sm:pt-4 flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-0.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.98)]">
            <p className="text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#E5C47E]">
              Irfan’s Private Study · Expert Investigation
            </p>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl tracking-[0.04em] text-[#F6E9CE] text-balance">
              The Uninvited Guest
            </h1>
          </div>

          {allSolved && (
            <Link
              to="/secret-chamber/level/1/complete"
              onClick={() => chamberAudio.playUnlockChime()}
              className="pointer-events-auto min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#491826] to-[#230911] text-xs tracking-[0.16em] uppercase text-[#FFF1CF] hover:shadow-[0_0_24px_rgba(212,175,106,0.4)] transition-all whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5 text-[#F5D896]" />
              <span>Claim Golden Key</span>
            </Link>
          )}
        </div>

        {/* ===============================================================
            LAYER 3: DISTINCT INTERACTIVE WALL & ALCOVE OBJECTS
            =============================================================== */}

        {/* PUZZLE 04 — CORK & BRASS EVIDENCE BOARD (Distinct Child Button, Upper-Left Frame) */}
        <motion.button
          type="button"
          onClick={() => handleSelectObject(4)}
          onMouseEnter={() => setHoveredPuzzle(4)}
          onMouseLeave={() => setHoveredPuzzle(null)}
          aria-label={`Evidence Board — Puzzle 04 (${statusLabel(p4Status)})`}
          whileHover={reducedMotion ? undefined : { scale: 1.03, y: -2 }}
          animate={rattlingId === 4 ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.25 }}
          className={`group absolute left-[8%] sm:left-[9.5%] top-[16%] sm:top-[15%] w-[24%] sm:w-[15%] max-w-[190px] aspect-[5/4] z-20 rounded-md border-[3px] p-2 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] transition-shadow ${
            p4Status === 'LOCKED'
              ? 'border-[#725532]/85 bg-[#24130D]/92 opacity-80 hover:opacity-95'
              : p4Status === 'SOLVED'
                ? 'border-[#E5C47E] bg-[#301A11] shadow-[0_0_24px_rgba(212,175,106,0.34)]'
                : 'border-[#E5C47E] bg-[#311A12] shadow-[0_0_30px_rgba(212,175,106,0.48)]'
          }`}
        >
          {/* Cork surface & pinned dispatches */}
          <div className="relative w-full h-full rounded-sm bg-[#3C2217] border border-[#190C07] overflow-hidden p-1.5">
            <div className="absolute left-[12%] top-[14%] w-[44%] h-[68%] bg-[#E8D8B8] rounded-[2px] shadow-md -rotate-2 p-1">
              <div className="h-1 w-3/4 bg-[#6E4D37]/60 mb-1" />
              <div className="h-1 w-1/2 bg-[#8B1E2F]/70 mb-1" />
              <div className="h-1 w-2/3 bg-[#6E4D37]/50" />
            </div>
            <div className="absolute right-[10%] top-[22%] w-[30%] h-[48%] bg-[#D9C39D] rounded-[2px] shadow-md rotate-3" />
            <svg viewBox="0 0 120 80" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
              <polyline points="34,26 88,36 44,58" fill="none" stroke="#9F1239" strokeWidth="2.2" />
              <circle cx="34" cy="26" r="3.5" fill="#E5C47E" />
              <circle cx="88" cy="36" r="3.5" fill="#E5C47E" />
              <circle cx="44" cy="58" r="3.5" fill="#E5C47E" />
            </svg>
            {p4Status === 'LOCKED' && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                <Lock className="w-4 h-4 text-[#CBB8AC]" />
              </span>
            )}
            {p4Status === 'SOLVED' && (
              <span className="absolute top-1 right-1 text-[#9EE0B5]">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            )}
          </div>

          <ObjectHoverPlate
            puzzleId={4}
            title="Evidence Board"
            status={p4Status}
            hovered={hoveredPuzzle === 4}
            evidence={progress.collectedEvidence[4]}
          />
        </motion.button>

        {/* PUZZLE 03 — ANTIQUE WALL PENDULUM CLOCK (Distinct Child Button, Center Bookcase Pillar) */}
        <motion.button
          type="button"
          onClick={() => handleSelectObject(3)}
          onMouseEnter={() => setHoveredPuzzle(3)}
          onMouseLeave={() => setHoveredPuzzle(null)}
          aria-label={`Wall Pendulum Clock — Puzzle 03 (${statusLabel(p3Status)})`}
          whileHover={reducedMotion ? undefined : { scale: 1.03, y: -2 }}
          animate={rattlingId === 3 ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.25 }}
          className={`group absolute left-[50%] -translate-x-1/2 top-[13%] w-[14%] sm:w-[9.5%] max-w-[116px] aspect-[1/2.15] z-20 rounded-xl border-[3px] p-1.5 flex flex-col items-center justify-between cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] transition-shadow ${
            p3Status === 'LOCKED'
              ? 'border-[#7E5D35]/85 bg-[#210D0C]/94 opacity-80 hover:opacity-95'
              : p3Status === 'SOLVED'
                ? 'border-[#E5C47E] bg-[#29110F] shadow-[0_0_24px_rgba(212,175,106,0.34)]'
                : 'border-[#E5C47E] bg-[#2C1110] shadow-[0_0_30px_rgba(212,175,106,0.48)]'
          }`}
        >
          <div className="relative w-full aspect-square rounded-full border-[3px] border-[#D4AF6A] bg-[#F2E2BE] flex items-center justify-center shadow-inner">
            <span className="absolute top-1 text-[7px] font-display text-[#2C1410]">XII</span>
            <span className="absolute bottom-1 text-[7px] font-display text-[#2C1410]">VI</span>
            <div className="w-0.5 h-[30%] bg-[#1E100C] origin-bottom -translate-y-1/2 rounded-full" />
            <motion.div
              animate={reducedMotion ? undefined : { rotate: [0, 360] }}
              transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
              className="absolute w-[34%] h-0.5 bg-[#7B1E2E] origin-left left-1/2 top-1/2 rounded-full"
            />
            <span className="w-1.5 h-1.5 rounded-full bg-[#1E100C] z-10" />
          </div>

          <div className="relative w-[78%] flex-1 mt-1.5 rounded border border-[#6F512C] bg-[#100607] overflow-hidden flex justify-center">
            <motion.div
              animate={reducedMotion ? undefined : { rotate: [-10, 10, -10] }}
              transition={{
                duration: p3Status === 'SOLVED' ? 1.8 : 2.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="origin-top flex flex-col items-center pt-0.5"
            >
              <div className="w-0.5 h-10 sm:h-12 bg-[#D4AF6A]" />
              <div className="w-4 h-4 rounded-full bg-gradient-to-br from-[#F5DDA6] to-[#8A6329] border border-[#FFF1CE]/40" />
            </motion.div>

            {p3Status === 'LOCKED' && (
              <span className="absolute inset-0 flex items-center justify-center bg-black/40">
                <Lock className="w-3.5 h-3.5 text-[#CBB8AC]" />
              </span>
            )}
          </div>

          <ObjectHoverPlate
            puzzleId={3}
            title="Wall Clock"
            status={p3Status}
            hovered={hoveredPuzzle === 3}
            evidence={progress.collectedEvidence[3]}
          />
        </motion.button>

        {/* PUZZLE 05 — MYSTERIOUS LOCKED VAULT CABINET (Distinct Child Button, Right Alcove) */}
        <motion.button
          type="button"
          onClick={() => handleSelectObject(5)}
          onMouseEnter={() => setHoveredPuzzle(5)}
          onMouseLeave={() => setHoveredPuzzle(null)}
          aria-label={`Locked Vault Cabinet — Puzzle 05 (${statusLabel(p5Status)})`}
          whileHover={reducedMotion ? undefined : { scale: 1.02, y: -2 }}
          animate={rattlingId === 5 ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.25 }}
          className={`group absolute right-[3%] sm:right-[3.5%] bottom-[12%] w-[21%] sm:w-[15%] max-w-[192px] h-[54%] max-h-[365px] z-20 rounded-t-xl rounded-b-md border-[3px] p-2 sm:p-3 flex flex-col justify-between cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] transition-shadow ${
            p5Status === 'LOCKED'
              ? 'border-[#725430]/85 bg-gradient-to-b from-[#210D0E]/94 to-[#110607]/96 opacity-84 hover:opacity-98'
              : p5Status === 'SOLVED'
                ? 'border-[#E5C47E] bg-gradient-to-b from-[#2B1512] to-[#140809] shadow-[0_0_28px_rgba(212,175,106,0.34)]'
                : 'border-[#F5D896] bg-gradient-to-b from-[#341418] to-[#170709] shadow-[0_0_34px_rgba(212,175,106,0.48)]'
          }`}
        >
          <div className="w-full h-full rounded border border-[#A67E43]/75 bg-[#120608] p-2 sm:p-3 flex flex-col items-center justify-between">
            <div className="w-full flex items-center justify-between gap-1 pt-1">
              {[0, 1, 2, 3, 4].map((idx) => (
                <span
                  key={idx}
                  className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full border border-[#D4AF6A] ${
                    solvedCount > idx
                      ? 'bg-[#F5D896] shadow-[0_0_8px_rgba(245,216,150,0.85)]'
                      : 'bg-[#361D19]'
                  }`}
                />
              ))}
            </div>

            <div className="relative w-14 h-14 sm:w-20 sm:h-20 rounded-full border-[3px] border-[#D4AF6A] bg-[#1C0C0E] flex items-center justify-center shadow-[inset_0_0_16px_rgba(0,0,0,0.85)]">
              <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full border-2 border-[#D4AF6A]/75" />
              <span className="absolute inset-y-1.5 w-0.5 bg-[#D4AF6A]/70" />
              <span className="absolute inset-x-1.5 h-0.5 bg-[#D4AF6A]/70" />
              {p5Status === 'LOCKED' ? (
                <Lock className="w-3.5 h-3.5 text-[#CBB8AC] z-10 bg-[#1C0C0E] rounded-full p-0.5" />
              ) : p5Status === 'SOLVED' ? (
                <span className="w-3 h-3 rounded-full bg-[#FDE68A] shadow-[0_0_12px_#FDE68A] z-10" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#F5D896] z-10" />
              )}
            </div>

            <div className="w-full border-t border-[#D4AF6A]/25 pt-1.5 text-center">
              <span className="text-[8px] sm:text-[9px] tracking-[0.18em] uppercase text-[#C8B29D]">
                {p5Status === 'SOLVED' ? 'Vault Unsealed' : 'Grand Vault'}
              </span>
            </div>
          </div>

          <ObjectHoverPlate
            puzzleId={5}
            title="Vault Cabinet"
            status={p5Status}
            hovered={hoveredPuzzle === 5}
            evidence={progress.collectedEvidence[5]}
            positionClass="-top-8 left-1/2 -translate-x-1/2"
          />
        </motion.button>

        {/* ===============================================================
            LAYER 4: ANTIQUE MAHOGANY WRITING DESK (DISTINCT FOREGROUND ELEMENT)
                     CONTAINS PUZZLE 02 MANUSCRIPT & PUZZLE 01 WITNESS ENVELOPES
            =============================================================== */}
        <div
          aria-label="Antique Mahogany Writing Desk"
          className="absolute left-[18%] sm:left-[26%] w-[54%] sm:w-[48%] max-w-[560px] bottom-[11%] sm:bottom-[12%] h-[33%] max-h-[245px] z-20 flex flex-col justify-end"
        >
          <div className="relative w-full flex-1 flex items-end justify-between px-[4%] pb-0.5">
            {/* PUZZLE 02 — CIPHER MANUSCRIPT & BRASS MAGNIFIER */}
            <motion.button
              type="button"
              onClick={() => handleSelectObject(2)}
              onMouseEnter={() => setHoveredPuzzle(2)}
              onMouseLeave={() => setHoveredPuzzle(null)}
              aria-label={`Cipher Manuscript — Puzzle 02 (${statusLabel(p2Status)})`}
              whileHover={reducedMotion ? undefined : { y: -4, scale: 1.04 }}
              animate={rattlingId === 2 ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
              transition={{ duration: 0.24 }}
              className={`group relative w-[30%] sm:w-[27%] max-w-[162px] h-[64px] sm:h-[78px] rounded-md border p-2 text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] transition-shadow ${
                p2Status === 'LOCKED'
                  ? 'border-[#8A6434]/80 bg-[#332218]/94 opacity-84 hover:opacity-98'
                  : p2Status === 'SOLVED'
                    ? 'border-[#E5C47E] bg-[#3B2618] shadow-[0_0_22px_rgba(212,175,106,0.34)]'
                    : 'border-[#F5D896] bg-[#3E2417] shadow-[0_0_26px_rgba(212,175,106,0.48)]'
              }`}
            >
              <div className="w-full h-full rounded-[3px] bg-gradient-to-br from-[#F2E3C4] to-[#D6BC8E] border border-[#8A6434] p-1.5 relative overflow-hidden">
                <div className="w-3/4 h-1 bg-[#5B3A29]/75 mb-1" />
                <div className="w-2/3 h-1 bg-[#7B1E2E]/80 mb-1" />
                <div className="w-1/2 h-1 bg-[#5B3A29]/60" />
                <div className="absolute right-2 bottom-1.5 w-6 h-6 rounded-full border-[2.5px] border-[#B8893D] bg-amber-100/35 shadow-sm" />
                {p2Status === 'LOCKED' && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                    <Lock className="w-3.5 h-3.5 text-[#FFF2D4]" />
                  </span>
                )}
              </div>

              <ObjectHoverPlate
                puzzleId={2}
                title="Cipher Manuscript"
                status={p2Status}
                hovered={hoveredPuzzle === 2}
                evidence={progress.collectedEvidence[2]}
                positionClass="-top-9 left-1/2 -translate-x-1/2"
              />
            </motion.button>

            {/* PUZZLE 01 — FOUR CRIMSON-SEALED WITNESS ENVELOPES */}
            <motion.button
              type="button"
              onClick={() => handleSelectObject(1)}
              onMouseEnter={() => setHoveredPuzzle(1)}
              onMouseLeave={() => setHoveredPuzzle(null)}
              aria-label={`Four Witness Envelopes — Puzzle 01 (${statusLabel(p1Status)})`}
              whileHover={reducedMotion ? undefined : { y: -4, scale: 1.04 }}
              transition={{ duration: 0.24 }}
              className={`group relative w-[45%] sm:w-[42%] max-w-[240px] h-[68px] sm:h-[82px] rounded-md border px-2 py-1.5 flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] transition-shadow ${
                p1Status === 'SOLVED'
                  ? 'border-[#E5C47E] bg-[#2D1416]/96 shadow-[0_0_24px_rgba(212,175,106,0.34)]'
                  : 'border-[#F5D896] bg-[#311218]/96 shadow-[0_0_30px_rgba(212,175,106,0.52)]'
              }`}
            >
              <div className="flex items-center justify-center -space-x-2 sm:-space-x-1.5">
                {[-8, -3, 3, 8].map((deg, idx) => (
                  <div
                    key={idx}
                    style={{ transform: `rotate(${deg}deg)` }}
                    className="w-9 h-7 sm:w-11 sm:h-8 rounded-[3px] bg-gradient-to-b from-[#F1E1BF] to-[#D9BF93] border border-[#9E7940] shadow-md flex items-center justify-center relative"
                  >
                    <span
                      className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full border border-[#F5E0B5] ${
                        p1Status === 'SOLVED' ? 'bg-[#D4AF6A]' : 'bg-[#8B1E2F]'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <ObjectHoverPlate
                puzzleId={1}
                title="Witness Envelopes"
                status={p1Status}
                hovered={hoveredPuzzle === 1}
                evidence={progress.collectedEvidence[1]}
                positionClass="-top-9 left-1/2 -translate-x-1/2"
              />
            </motion.button>

            {/* Desk Brass Candelabra */}
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:flex flex-col items-center justify-end pb-0.5 pr-2 relative"
            >
              <motion.div
                animate={reducedMotion ? undefined : { opacity: [0.6, 0.96, 0.68] }}
                transition={{ duration: 2.3, repeat: Infinity }}
                className="w-24 h-24 -mb-16 rounded-full blur-xl"
                style={{
                  background:
                    'radial-gradient(circle, rgba(254,240,138,0.55) 0%, rgba(245,158,11,0.2) 48%, transparent 75%)',
                }}
              />
              <motion.div
                animate={reducedMotion ? undefined : { scaleY: [1, 1.15, 0.92, 1] }}
                transition={{ duration: 1.35, repeat: Infinity }}
                className="w-2.5 h-4 rounded-full bg-gradient-to-t from-[#F59E0B] via-[#FEF08A] to-white shadow-[0_0_12px_#FDE047]"
              />
              <div className="w-2 h-6 bg-[#F6EAD2]" />
              <div className="w-2 h-8 bg-gradient-to-b from-[#E5C47E] to-[#7C5B26]" />
              <div className="w-9 h-2 rounded-full bg-gradient-to-r from-[#8A662D] via-[#F2D591] to-[#8A662D]" />
            </div>
          </div>

          {/* Mahogany Desk Tabletop & Four Drawer Pedestals */}
          <div className="w-full">
            <div className="h-5 sm:h-6 w-full rounded-[4px] border-2 border-[#7D5A36] bg-gradient-to-b from-[#54261E] via-[#341410] to-[#1E0A08] shadow-[0_10px_28px_rgba(0,0,0,0.9)]" />

            <div className="mx-[3%] h-24 sm:h-28 grid grid-cols-12 items-start shadow-[0_18px_36px_rgba(0,0,0,0.85)]">
              <div className="col-span-3 h-full border-x-2 border-b-2 border-[#4D3321] bg-[#210D0C] p-1.5 flex flex-col justify-evenly gap-1.5">
                {[0, 1].map((d) => (
                  <div
                    key={d}
                    className="flex-1 rounded-[2px] border border-[#5B3D28] bg-[#2B1210] flex items-center justify-center"
                  >
                    <span className="w-5 h-1.5 rounded-full bg-gradient-to-r from-[#8A662D] via-[#E5C47E] to-[#8A662D]" />
                  </div>
                ))}
              </div>

              <div className="col-span-6 h-8 border-b-2 border-[#4D3321] bg-[#2A1110] flex items-center justify-center">
                <span className="w-7 h-1.5 rounded-full bg-gradient-to-r from-[#8A662D] via-[#E5C47E] to-[#8A662D]" />
              </div>

              <div className="col-span-3 h-full border-x-2 border-b-2 border-[#4D3321] bg-[#210D0C] p-1.5 flex flex-col justify-evenly gap-1.5">
                {[0, 1].map((d) => (
                  <div
                    key={d}
                    className="flex-1 rounded-[2px] border border-[#5B3D28] bg-[#2B1210] flex items-center justify-center"
                  >
                    <span className="w-5 h-1.5 rounded-full bg-gradient-to-r from-[#8A662D] via-[#E5C47E] to-[#8A662D]" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Touch-Accessible Quick-Inspect Bar (keeps 100vh desktop room pure) */}
      <nav
        aria-label="Study Objects Quick Access"
        className="md:hidden relative z-20 border-t border-[#D4AF6A]/20 bg-[#0B0407]/95 px-3 py-2.5 pb-28 grid grid-cols-2 gap-2"
      >
        {LEVEL_ONE_PUZZLES.map((puzzle) => {
          const st = getPuzzleStatus(puzzle.id);
          const isLocked = st === 'LOCKED';
          const isSolved = st === 'SOLVED';
          return (
            <button
              key={puzzle.id}
              type="button"
              onClick={() => handleSelectObject(puzzle.id)}
              className={`min-h-[44px] px-3 py-2 rounded-lg border text-left flex items-center justify-between gap-2 cursor-pointer ${
                isSolved
                  ? 'border-[#D4AF6A]/60 bg-[#1B120F] text-[#F3E5C8]'
                  : isLocked
                    ? 'border-[#D4AF6A]/15 bg-[#0E0608] text-[#8E7A71]'
                    : 'border-[#E5C47E] bg-[#270E16] text-[#FFF3DA]'
              }`}
            >
              <span className="text-[11px] leading-tight truncate">{puzzle.studyObjectName}</span>
              {isSolved ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#9EE0B5] shrink-0" />
              ) : isLocked ? (
                <Lock className="w-3.5 h-3.5 text-[#8E7A71] shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#F5D896] shrink-0" />
              )}
            </button>
          );
        })}
      </nav>
    </main>
  );
}
