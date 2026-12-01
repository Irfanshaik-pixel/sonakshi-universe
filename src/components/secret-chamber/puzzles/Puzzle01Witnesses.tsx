import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion, type PanInfo } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  GripVertical,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import {
  PUZZLE_01_CLUES,
  PUZZLE_01_CORRECT_ORDER,
  PUZZLE_01_WITNESSES,
  validatePuzzle01,
} from '../../../data/levelOnePuzzles';
import type { WitnessId } from '../../../types/secretChamber';
import { useSecretChamber } from '../ProgressManager';
import { chamberAudio } from '../AudioController';
import { PuzzleShell } from './PuzzleShell';

function getPointerClientCoords(
  event: MouseEvent | TouchEvent | PointerEvent,
  info: PanInfo
): { x: number; y: number } {
  if ('clientX' in event && typeof event.clientX === 'number') {
    return { x: event.clientX, y: event.clientY };
  }
  if ('changedTouches' in event && event.changedTouches.length > 0) {
    return {
      x: event.changedTouches[0].clientX,
      y: event.changedTouches[0].clientY,
    };
  }
  return {
    x: info.point.x - window.scrollX,
    y: info.point.y - window.scrollY,
  };
}

export function Puzzle01Witnesses() {
  const navigate = useNavigate();
  const reducedMotion = Boolean(useReducedMotion());
  const {
    getPuzzleStatus,
    workingState,
    updateWorkingState,
    solvePuzzle,
    triggerZaraReaction,
  } = useSecretChamber();

  const status = getPuzzleStatus(1);
  const isAlreadySolved = status === 'SOLVED';

  const [drawers, setDrawers] = useState<
    [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null]
  >(() =>
    isAlreadySolved ? [...PUZZLE_01_CORRECT_ORDER] : [...workingState.puzzle1Drawers]
  );

  const [selectedWitness, setSelectedWitness] = useState<WitnessId | null>(null);
  const [dragOverDrawer, setDragOverDrawer] = useState<number | null>(null);
  const [dragOverTray, setDragOverTray] = useState(false);
  const [recentlySnapped, setRecentlySnapped] = useState<Record<number, number>>({});
  const [errorShake, setErrorShake] = useState(false);
  const [justSolved, setJustSolved] = useState(isAlreadySolved);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const drawerRefs = useRef<Array<HTMLDivElement | null>>([null, null, null, null]);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const didDragRef = useRef(false);

  const syncDrawers = (
    next: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null]
  ) => {
    setDrawers(next);
    updateWorkingState({ puzzle1Drawers: next });
    setFeedbackError(null);
  };

  const markDrawerSnapped = (drawerIndex: number) => {
    setRecentlySnapped((prev) => ({ ...prev, [drawerIndex]: Date.now() }));
  };

  const assignWitnessToDrawer = (witnessId: WitnessId, targetIndex: number) => {
    if (justSolved) return;
    chamberAudio.playPaperMovement();
    const next: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null] = [
      ...drawers,
    ];
    const existingIndex = next.indexOf(witnessId);
    const displaced = next[targetIndex];
    if (existingIndex !== -1) {
      next[existingIndex] = displaced;
      if (displaced) markDrawerSnapped(existingIndex);
    }
    next[targetIndex] = witnessId;
    syncDrawers(next);
    markDrawerSnapped(targetIndex);
    setSelectedWitness(null);
    setDragOverDrawer(null);
    setDragOverTray(false);
  };

  const handleRemoveFromDrawer = (drawerIndex: number) => {
    if (justSolved) return;
    if (!drawers[drawerIndex]) return;
    chamberAudio.playPaperMovement();
    const removed = drawers[drawerIndex];
    const next: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null] = [
      ...drawers,
    ];
    next[drawerIndex] = null;
    syncDrawers(next);
    if (selectedWitness === removed) {
      setSelectedWitness(null);
    }
  };

  const handleClearAll = () => {
    if (justSolved) return;
    chamberAudio.playPaperMovement();
    syncDrawers([null, null, null, null]);
    setSelectedWitness(null);
  };

  const findHoveredDrawerIndex = (x: number, y: number): number | null => {
    for (let i = 0; i < drawerRefs.current.length; i++) {
      const el = drawerRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (x >= rect.left - 8 && x <= rect.right + 8 && y >= rect.top - 8 && y <= rect.bottom + 8) {
        return i;
      }
    }
    return null;
  };

  const isPointInTray = (x: number, y: number): boolean => {
    const el = trayRef.current;
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
  };

  const handleMotionDragStart = () => {
    didDragRef.current = true;
  };

  const handleMotionDrag = (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
    fromDrawerIndex: number | null
  ) => {
    if (justSolved) return;
    const { x, y } = getPointerClientCoords(event, info);
    const hoveredDrawer = findHoveredDrawerIndex(x, y);
    if (hoveredDrawer !== dragOverDrawer) {
      setDragOverDrawer(hoveredDrawer);
    }
    const overTray = fromDrawerIndex !== null && hoveredDrawer === null && isPointInTray(x, y);
    if (overTray !== dragOverTray) {
      setDragOverTray(overTray);
    }
  };

  const handleMotionDragEnd = (
    witnessId: WitnessId,
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo,
    fromDrawerIndex: number | null
  ) => {
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 80);

    if (justSolved) {
      setDragOverDrawer(null);
      setDragOverTray(false);
      return;
    }

    const { x, y } = getPointerClientCoords(event, info);
    const targetDrawer = findHoveredDrawerIndex(x, y);
    if (targetDrawer !== null) {
      assignWitnessToDrawer(witnessId, targetDrawer);
      return;
    }

    if (fromDrawerIndex !== null && isPointInTray(x, y)) {
      handleRemoveFromDrawer(fromDrawerIndex);
    }

    setDragOverDrawer(null);
    setDragOverTray(false);
  };

  const handleTapWitnessCard = (witnessId: WitnessId) => {
    if (justSolved || didDragRef.current) return;
    chamberAudio.playPaperMovement();
    setSelectedWitness((curr) => (curr === witnessId ? null : witnessId));
  };

  const handleTapDrawer = (drawerIndex: number) => {
    if (justSolved || didDragRef.current) return;
    const occupant = drawers[drawerIndex];

    if (selectedWitness) {
      if (occupant === selectedWitness) {
        chamberAudio.playPaperMovement();
        setSelectedWitness(null);
        return;
      }
      assignWitnessToDrawer(selectedWitness, drawerIndex);
      return;
    }

    if (occupant) {
      // Mobile tap-to-select directly from a placed slot so users can move cards between slots
      chamberAudio.playPaperMovement();
      setSelectedWitness(occupant);
    }
  };

  const handleSubmit = () => {
    if (drawers.some((d) => d === null)) {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError('Every desk drawer must hold one witness envelope before turning the lock.');
      window.setTimeout(() => setErrorShake(false), 450);
      return;
    }

    if (validatePuzzle01(drawers)) {
      chamberAudio.playDrawerSlide();
      window.setTimeout(() => chamberAudio.playUnlockChime(), 180);
      setJustSolved(true);
      setSelectedWitness(null);
      setFeedbackError(null);
      solvePuzzle(1, 'KEYS');
      triggerZaraReaction(
        'celebrating',
        'correct',
        'Snigdha, Eva, Oggy, Sheersh — clean logic. And look inside those drawers: KEYS.',
        4600
      );
    } else {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError(
        'The brass drawer latches refuse to catch. Re-read the four witness clues carefully.'
      );
      triggerZaraReaction('sarcastic', 'incorrect', undefined, 3000);
      window.setTimeout(() => setErrorShake(false), 480);
    }
  };

  const placedSet = new Set(drawers.filter(Boolean) as WitnessId[]);
  const selectedWitnessMeta = PUZZLE_01_WITNESSES.find((w) => w.id === selectedWitness) || null;

  return (
    <PuzzleShell puzzleId={1}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mahogany 4-Drawer Desk & Witness Envelopes */}
        <section className="lg:col-span-7 space-y-5">
          {/* Crimson-Sealed Witness Envelopes Tray */}
          <div
            ref={trayRef}
            onClick={() => {
              if (!justSolved && selectedWitness && placedSet.has(selectedWitness)) {
                const idx = drawers.indexOf(selectedWitness);
                if (idx !== -1) handleRemoveFromDrawer(idx);
              }
            }}
            className={`rounded-2xl border p-5 space-y-4 shadow-2xl transition-colors ${
              dragOverTray
                ? 'border-[#F5D896] bg-gradient-to-b from-[#2B1018] to-[#13060B]'
                : 'border-[#D4AF6A]/30 bg-gradient-to-b from-[#1A090F] to-[#0E0508]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A]">
                Witness Envelopes — Drag or Tap to Assign
              </p>
              {!justSolved && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClearAll();
                  }}
                  className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#C8B9AE] hover:text-[#F3E5C8] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3 text-[#D4AF6A]" />
                  <span>Reset Desk</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {PUZZLE_01_WITNESSES.map((witness) => {
                const isPlaced = placedSet.has(witness.id);
                const isSelected = selectedWitness === witness.id;
                const canDragFromTray = !justSolved && !isPlaced;

                return (
                  <motion.div
                    key={`${witness.id}-${isPlaced ? 'placed' : 'tray'}`}
                    drag={canDragFromTray}
                    dragSnapToOrigin
                    dragElastic={0.18}
                    dragMomentum={false}
                    onDragStart={handleMotionDragStart}
                    onDrag={(e, info) => handleMotionDrag(e, info, null)}
                    onDragEnd={(e, info) => handleMotionDragEnd(witness.id, e, info, null)}
                    whileHover={canDragFromTray && !reducedMotion ? { y: -3, rotate: -0.8 } : undefined}
                    whileTap={!justSolved && !reducedMotion ? { scale: 0.97 } : undefined}
                    whileDrag={
                      reducedMotion
                        ? undefined
                        : {
                            scale: 1.07,
                            rotate: -2.8,
                            zIndex: 50,
                            boxShadow:
                              '0 22px 42px rgba(0, 0, 0, 0.78), 0 0 24px rgba(212, 175, 106, 0.35)',
                          }
                    }
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTapWitnessCard(witness.id);
                    }}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`${witness.name} witness card${isPlaced ? ' (placed in drawer)' : ''}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleTapWitnessCard(witness.id);
                      }
                    }}
                    className={`relative select-none touch-none rounded-xl border p-3.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#F5D896] bg-[#2D1119] shadow-[0_0_22px_rgba(212,175,106,0.34)]'
                        : isPlaced
                          ? 'border-[#D4AF6A]/20 bg-[#12070A]/75 opacity-55 cursor-pointer'
                          : 'border-[#D4AF6A]/45 bg-[#200B12] hover:border-[#E5C47E] cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    {/* Subtle Drag Grip Handle */}
                    {canDragFromTray && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 text-[#D4AF6A]/55"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </span>
                    )}

                    {/* Custom SVG Crimson Wax Envelope */}
                    <svg
                      viewBox="0 0 120 68"
                      className="w-full h-14 mb-2 pointer-events-none"
                      aria-hidden="true"
                    >
                      <rect
                        x="4"
                        y="6"
                        width="112"
                        height="56"
                        rx="4"
                        fill="#E8D6B3"
                        stroke="#A88247"
                        strokeWidth="2"
                      />
                      <polyline
                        points="4,6 60,40 116,6"
                        fill="none"
                        stroke="#8B6334"
                        strokeWidth="1.8"
                      />
                      <circle
                        cx="60"
                        cy="38"
                        r="11"
                        fill={justSolved ? '#D4AF6A' : '#8B1E2F'}
                        stroke="#F6E6C4"
                        strokeWidth="1.5"
                      />
                      {justSolved && (
                        <text
                          x="60"
                          y="42"
                          textAnchor="middle"
                          fill="#1B0A0E"
                          fontSize="12"
                          fontWeight="700"
                        >
                          {witness.hiddenLetter}
                        </text>
                      )}
                    </svg>
                    <p className="font-display text-lg text-[#F3E5C8] leading-none">
                      {witness.name}
                    </p>
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#B59F95] mt-1">
                      {isSelected
                        ? 'Selected'
                        : isPlaced
                          ? `Drawer 0${drawers.indexOf(witness.id) + 1}`
                          : `${witness.waxMark} Seal`}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* 4 Numbered Mahogany Desk Drawers */}
          <motion.div
            animate={errorShake ? { x: [-7, 7, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.42 }}
            className={`rounded-2xl border p-5 sm:p-6 space-y-3.5 transition-colors ${
              errorShake
                ? 'border-[#DC2626]/75 bg-[#24090F]'
                : justSolved
                  ? 'border-[#D4AF6A]/75 bg-gradient-to-b from-[#231410] to-[#130908]'
                  : 'border-[#D4AF6A]/35 bg-gradient-to-b from-[#25110E] to-[#140807]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A]">
                Mahogany Desk Drawers (1 — 4)
              </p>
              {selectedWitnessMeta && !justSolved && (
                <span className="text-[11px] tracking-[0.12em] uppercase text-[#F5D896]">
                  Tap any drawer to place or swap {selectedWitnessMeta.name}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[0, 1, 2, 3].map((drawerIndex) => {
                const assignedId = drawers[drawerIndex];
                const witness = PUZZLE_01_WITNESSES.find((w) => w.id === assignedId) || null;
                const isCardSelected = Boolean(witness && selectedWitness === witness.id);
                const canPlaceSelected = Boolean(selectedWitness) && !justSolved;
                const isDragHovered = dragOverDrawer === drawerIndex;
                const snapTick = recentlySnapped[drawerIndex] || 0;

                return (
                  <div
                    key={drawerIndex}
                    ref={(el) => {
                      drawerRefs.current[drawerIndex] = el;
                    }}
                    onClick={() => handleTapDrawer(drawerIndex)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Drawer ${drawerIndex + 1}${witness ? `, holding ${witness.name}` : ', empty'}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleTapDrawer(drawerIndex);
                      }
                    }}
                    className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF6A] rounded-xl"
                  >
                    <motion.div
                      animate={
                        justSolved
                          ? { y: -3, boxShadow: '0 10px 24px rgba(212,175,106,0.22)' }
                          : isDragHovered
                            ? { scale: 1.02 }
                            : { y: 0, scale: 1 }
                      }
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 22,
                        delay: justSolved ? drawerIndex * 0.1 : 0,
                      }}
                      className={`rounded-xl border p-4 min-h-[126px] flex flex-col justify-between transition-colors cursor-pointer ${
                        justSolved
                          ? 'border-[#E5C47E] bg-[#2D1A12]'
                          : isDragHovered
                            ? 'border-[#F5D896] bg-[#3B181F] shadow-[0_0_26px_rgba(245,216,150,0.34)]'
                            : isCardSelected
                              ? 'border-[#F5D896] bg-[#2E1319] shadow-[0_0_20px_rgba(212,175,106,0.28)]'
                              : canPlaceSelected
                                ? 'border-[#F5D896]/75 bg-[#2A1216] hover:bg-[#35171C]'
                                : witness
                                  ? 'border-[#D4AF6A]/55 bg-[#1D0C0C] hover:border-[#E5C47E]'
                                  : 'border-[#D4AF6A]/22 border-dashed bg-[#110707]/85 hover:border-[#D4AF6A]/48'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF6A]">
                          Drawer 0{drawerIndex + 1}
                        </span>

                        {justSolved && witness ? (
                          <motion.span
                            initial={{ scale: 0.6, rotate: -14 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                            className="w-7 h-7 rounded-full border border-[#F5D896] bg-[#3E1C14] flex items-center justify-center font-display text-base text-[#FFF3DA] font-semibold"
                          >
                            {witness.hiddenLetter}
                          </motion.span>
                        ) : (
                          <span className="w-8 h-2 rounded-full bg-gradient-to-r from-[#8A6732] via-[#E5C47E] to-[#8A6732]" />
                        )}
                      </div>

                      {witness ? (
                        <motion.div
                          key={`${witness.id}-${drawerIndex}-${snapTick}`}
                          drag={!justSolved}
                          dragSnapToOrigin
                          dragElastic={0.18}
                          dragMomentum={false}
                          onDragStart={handleMotionDragStart}
                          onDrag={(e, info) => handleMotionDrag(e, info, drawerIndex)}
                          onDragEnd={(e, info) =>
                            handleMotionDragEnd(witness.id, e, info, drawerIndex)
                          }
                          initial={
                            reducedMotion
                              ? undefined
                              : { scale: 1.09, rotate: drawerIndex % 2 === 0 ? -4 : 4, y: -6 }
                          }
                          animate={{ scale: 1, rotate: 0, y: 0 }}
                          whileDrag={
                            reducedMotion
                              ? undefined
                              : {
                                  scale: 1.07,
                                  rotate: 2.6,
                                  zIndex: 50,
                                  boxShadow:
                                    '0 22px 42px rgba(0, 0, 0, 0.8), 0 0 24px rgba(212, 175, 106, 0.36)',
                                }
                          }
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 20,
                            mass: 0.85,
                          }}
                          className={`mt-2.5 rounded-lg border px-3 py-2.5 flex items-center justify-between gap-2 select-none touch-none ${
                            isCardSelected
                              ? 'border-[#F5D896] bg-[#36161D]'
                              : 'border-[#D4AF6A]/40 bg-[#261112]'
                          } ${!justSolved ? 'cursor-grab active:cursor-grabbing' : ''}`}
                        >
                          <div>
                            <p className="font-display text-2xl text-[#F3E5C8] leading-none">
                              {witness.name}
                            </p>
                            <p className="text-[10px] tracking-[0.14em] uppercase text-[#B59F95] mt-1">
                              {justSolved
                                ? 'Drawer Unsealed'
                                : isCardSelected
                                  ? 'Tap another drawer to move'
                                  : `${witness.waxMark} Seal`}
                            </p>
                          </div>

                          {!justSolved && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveFromDrawer(drawerIndex);
                              }}
                              aria-label={`Remove ${witness.name} from Drawer ${drawerIndex + 1}`}
                              className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-md border border-[#D4AF6A]/25 bg-[#190A0D] text-[#C8B9AE] hover:text-[#FFF3DA] hover:border-[#E5C47E] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </motion.div>
                      ) : (
                        <p className="text-xs text-[#8D776F] pt-5">
                          {isDragHovered
                            ? 'Release to snap envelope into drawer'
                            : canPlaceSelected
                              ? `Tap to place ${selectedWitnessMeta?.name}`
                              : 'Drop or tap a witness envelope'}
                        </p>
                      )}
                    </motion.div>
                  </div>
                );
              })}
            </div>

            {feedbackError && (
              <p role="alert" className="text-xs sm:text-sm text-[#FCA5A5] pt-1">
                {feedbackError}
              </p>
            )}

            {!justSolved && (
              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#B59F95]">
                  {selectedWitnessMeta
                    ? `Selected: ${selectedWitnessMeta.name}. Tap a drawer to place or swap.`
                    : 'Drag envelopes or tap to select and move between drawers.'}
                </p>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-[#D4AF6A]/80 bg-gradient-to-b from-[#491524] to-[#240911] text-xs tracking-[0.18em] uppercase text-[#F6E8CE] hover:border-[#F5D896] transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
                  <span>Unseal Drawers</span>
                </button>
              </div>
            )}
          </motion.div>
        </section>

        {/* Right: Four Witness Clues & Recovered Evidence Scroll */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#D4AF6A]/30 bg-gradient-to-b from-[#1B0A10]/95 to-[#0E0508]/98 p-6 space-y-4">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#D4AF6A] border-b border-[#D4AF6A]/18 pb-3">
              Case Ledger · Witness Clues
            </p>
            <ol className="space-y-3">
              {PUZZLE_01_CLUES.map((clue, i) => (
                <li
                  key={clue}
                  className="flex items-start gap-3 rounded-lg border border-[#D4AF6A]/15 bg-[#14070B]/85 p-3 text-xs sm:text-sm text-[#DFCFC5] leading-relaxed"
                >
                  <span className="font-display text-base text-[#D4AF6A] shrink-0">
                    0{i + 1}.
                  </span>
                  <span>{clue}</span>
                </li>
              ))}
            </ol>
          </div>

          {justSolved && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="rounded-2xl border border-[#E5C47E]/75 bg-gradient-to-b from-[#2A1412] to-[#140808] p-6 space-y-4 shadow-[0_0_32px_rgba(212,175,106,0.22)]"
            >
              <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#B5E2C3]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Puzzle 01 Solved · Evidence Logged</span>
              </div>

              <div className="rounded-xl border border-[#D4AF6A]/40 bg-[#170909] p-4 text-center space-y-1">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#C9B3A6]">
                  Hidden Letters Revealed (Drawers 1–4)
                </p>
                <p className="font-display text-4xl tracking-[0.26em] text-[#F5DC9B]">
                  KEYS
                </p>
              </div>

              <p className="text-xs sm:text-sm text-[#D6C7BC] leading-relaxed">
                Saved to your Case Investigation Notebook. The cipher manuscript on the left
                corner of the desk is now unsealed.
              </p>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    chamberAudio.playPaperMovement();
                    navigate('/secret-chamber/level/1/puzzle/2');
                  }}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.16em] uppercase text-[#FFF3DA] cursor-pointer"
                >
                  <span>Proceed to Puzzle 02</span>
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
