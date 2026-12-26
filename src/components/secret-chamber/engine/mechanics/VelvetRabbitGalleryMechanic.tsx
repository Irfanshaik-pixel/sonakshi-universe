import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  Eye,
  KeyRound,
  Lock,
  RotateCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type {
  ChamberPuzzleSpec,
  ChamberSubmissionPayload,
  VelvetRabbitDeliveryOutcome,
  VelvetRabbitStageProgress,
} from '../../../../../shared/chamber/puzzleTypes';
import {
  VELVET_RABBIT_ARCHIVAL_SEAL_CONFIRMATION,
  VELVET_RABBIT_DELIVERY_OUTCOME_OPTIONS,
  VELVET_RABBIT_FRAMING_STATEMENT,
  VELVET_RABBIT_STAGE1_CARDS,
  VELVET_RABBIT_STAGE2_PROPOSALS,
  VELVET_RABBIT_STAGE3_TILES,
  type VelvetRabbitExcerptLine,
} from '../../../../../shared/chamber/velvetRabbitContent';
import { chamberAudio } from '../../AudioController';

interface Props {
  spec: ChamberPuzzleSpec;
  stageProgress: VelvetRabbitStageProgress;
  initialDraft?: Record<string, unknown>;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (submission: ChamberSubmissionPayload) => Promise<void>;
}

function readStringArrayDraft(
  draft: Record<string, unknown> | undefined,
  key: string,
  validIds: string[],
  fallback: string[]
): string[] {
  const raw = draft?.[key];
  if (!Array.isArray(raw)) return fallback;
  const filtered = raw.filter(
    (x): x is string => typeof x === 'string' && validIds.includes(x)
  );
  const unique = Array.from(new Set(filtered));
  return unique.length === validIds.length ? unique : fallback;
}

function ExcerptLineList({ lines }: { lines: readonly VelvetRabbitExcerptLine[] }) {
  return (
    <ul className="space-y-2">
      {lines.map((line, i) => (
        <li
          key={`${line.dateLabel}-${line.timestamp}-${i}`}
          className="rounded-lg border border-[#D9B56D]/18 bg-[#080C1C]/85 px-3 py-2 text-xs space-y-1"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] tracking-[0.12em]">
            <span className="font-mono text-[#D9B56D] tabular-nums">
              {line.dateLabel} · {line.timestamp}
            </span>
            <span className="text-[#E6D5B8]">
              {line.sourceSpeaker}{' '}
              <span className="text-[#9CA3B8]">({line.verifiedIdentity})</span>
            </span>
          </div>
          <p className="text-[#F2ECE1] leading-relaxed font-medium">{line.quote}</p>
          {line.contextNote && (
            <p className="text-[11px] italic text-[#A9B1C7]">{line.contextNote}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

const DEFAULT_STAGE1_IDS = VELVET_RABBIT_STAGE1_CARDS.map((c) => c.id);
const DEFAULT_STAGE2_IDS = VELVET_RABBIT_STAGE2_PROPOSALS.map((p) => p.id);
const DEFAULT_STAGE3_IDS = VELVET_RABBIT_STAGE3_TILES.map((t) => t.id);

export function VelvetRabbitGalleryMechanic({
  spec,
  stageProgress,
  initialDraft,
  submitting,
  onDraftChange,
  onSubmit,
}: Props) {
  const reducedMotion = Boolean(useReducedMotion());

  const [activeStage, setActiveStage] = useState<1 | 2 | 3>(() => {
    if (stageProgress.stage3Completed) return 3;
    if (stageProgress.stage2Completed) return 3;
    if (stageProgress.stage1Completed) return 2;
    return 1;
  });

  // Automatically step into the newly unlocked stage after server confirmation
  useEffect(() => {
    if (stageProgress.stage3Completed) {
      setActiveStage(3);
    } else if (stageProgress.stage2Completed) {
      setActiveStage(3);
    } else if (stageProgress.stage1Completed) {
      setActiveStage((prev) => (prev < 2 ? 2 : prev));
    }
  }, [stageProgress.stage1Completed, stageProgress.stage2Completed, stageProgress.stage3Completed]);

  // Subtle ambient entry chime respecting reduced audio
  useEffect(() => {
    chamberAudio.playPaperMovement();
  }, []);

  // Stage 1 State
  const [chronologyOrder, setChronologyOrder] = useState<string[]>(() =>
    readStringArrayDraft(initialDraft, 'chronologyOrder', DEFAULT_STAGE1_IDS, DEFAULT_STAGE1_IDS)
  );
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  // Stage 2 State
  const [inspectedOptionIds, setInspectedOptionIds] = useState<string[]>(() => {
    const raw = initialDraft?.inspectedOptionIds;
    if (!Array.isArray(raw)) return [];
    return raw.filter((x): x is string => typeof x === 'string' && DEFAULT_STAGE2_IDS.includes(x));
  });
  const [expandedProposalId, setExpandedProposalId] = useState<string>('opt-bag-keep');
  const [evolutionOutcomeByOption, setEvolutionOutcomeByOption] = useState<
    Record<string, VelvetRabbitDeliveryOutcome | undefined>
  >(() => {
    const raw = initialDraft?.evolutionOutcomeByOption;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const out: Record<string, VelvetRabbitDeliveryOutcome> = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (
        DEFAULT_STAGE2_IDS.includes(k) &&
        (v === 'declined' || v === 'acceptable-option' || v === 'final-agreed')
      ) {
        out[k] = v;
      }
    }
    return out;
  });
  const [selectedFinalArrangement, setSelectedFinalArrangement] = useState<string>(() =>
    typeof initialDraft?.selectedFinalArrangement === 'string' &&
    DEFAULT_STAGE2_IDS.includes(initialDraft.selectedFinalArrangement)
      ? initialDraft.selectedFinalArrangement
      : ''
  );

  // Stage 3 State
  const [morningTileOrder, setMorningTileOrder] = useState<string[]>(() =>
    readStringArrayDraft(initialDraft, 'morningTileOrder', DEFAULT_STAGE3_IDS, DEFAULT_STAGE3_IDS)
  );
  const [selectedTileId, setSelectedTileId] = useState<string | null>(null);

  // Sync allowed draft snapshot cleanly
  useEffect(() => {
    onDraftChange?.({
      chronologyOrder,
      inspectedOptionIds,
      evolutionOutcomeByOption,
      selectedFinalArrangement,
      morningTileOrder,
      activeStage,
    });
  }, [
    activeStage,
    chronologyOrder,
    evolutionOutcomeByOption,
    inspectedOptionIds,
    morningTileOrder,
    onDraftChange,
    selectedFinalArrangement,
  ]);

  const cardById = useMemo(
    () => new Map(VELVET_RABBIT_STAGE1_CARDS.map((c) => [c.id, c])),
    []
  );
  const tileById = useMemo(
    () => new Map(VELVET_RABBIT_STAGE3_TILES.map((t) => [t.id, t])),
    []
  );

  const shiftOrder = (
    list: string[],
    idx: number,
    delta: -1 | 1,
    setter: (next: string[]) => void
  ) => {
    const target = idx + delta;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    chamberAudio.playClockTick();
    setter(copy);
  };

  const handleSwapOrSelectCard = (cardId: string) => {
    if (!selectedCardId) {
      setSelectedCardId(cardId);
      chamberAudio.playPaperMovement();
      return;
    }
    if (selectedCardId === cardId) {
      setSelectedCardId(null);
      return;
    }
    const idxA = chronologyOrder.indexOf(selectedCardId);
    const idxB = chronologyOrder.indexOf(cardId);
    if (idxA >= 0 && idxB >= 0) {
      const next = [...chronologyOrder];
      [next[idxA], next[idxB]] = [next[idxB], next[idxA]];
      setChronologyOrder(next);
      chamberAudio.playPaperMovement();
    }
    setSelectedCardId(null);
  };

  const handleSwapOrSelectTile = (tileId: string) => {
    if (!selectedTileId) {
      setSelectedTileId(tileId);
      chamberAudio.playClockTick();
      return;
    }
    if (selectedTileId === tileId) {
      setSelectedTileId(null);
      return;
    }
    const idxA = morningTileOrder.indexOf(selectedTileId);
    const idxB = morningTileOrder.indexOf(tileId);
    if (idxA >= 0 && idxB >= 0) {
      const next = [...morningTileOrder];
      [next[idxA], next[idxB]] = [next[idxB], next[idxA]];
      setMorningTileOrder(next);
      chamberAudio.playClockTick();
    }
    setSelectedTileId(null);
  };

  const inspectProposal = (optId: string) => {
    setExpandedProposalId(optId);
    chamberAudio.playDrawerSlide();
    setInspectedOptionIds((prev) => (prev.includes(optId) ? prev : [...prev, optId]));
  };

  const setOutcomeForProposal = (optId: string, val: VelvetRabbitDeliveryOutcome) => {
    chamberAudio.playClockTick();
    setInspectedOptionIds((prev) => (prev.includes(optId) ? prev : [...prev, optId]));
    setEvolutionOutcomeByOption((prev) => ({ ...prev, [optId]: val }));
  };

  const allStage2Classified =
    inspectedOptionIds.length === 3 &&
    DEFAULT_STAGE2_IDS.every((id) => Boolean(evolutionOutcomeByOption[id])) &&
    Boolean(selectedFinalArrangement);

  return (
    <div className="space-y-6">
      {/* Midnight-Velvet Showcase Frame + Minimalist Antique-Gold Symbolic Rabbit */}
      <section
        aria-label={`${spec.title} Symbolic Vitrine`}
        className="relative rounded-2xl border border-[#D9B56D]/32 bg-gradient-to-b from-[#0B1026] via-[#1B0B17] to-[#070914] p-5 sm:p-6 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.8)]"
      >
        {/* Subtle floating dust motes (transform/opacity only) */}
        {!reducedMotion && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-45" aria-hidden="true">
            <motion.span
              animate={{ y: [-6, 8, -6], opacity: [0.25, 0.65, 0.25] }}
              transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-6 left-[18%] w-1.5 h-1.5 rounded-full bg-[#D9B56D]"
            />
            <motion.span
              animate={{ y: [7, -7, 7], opacity: [0.2, 0.55, 0.2] }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-12 right-[22%] w-1 h-1 rounded-full bg-[#F2ECE1]"
            />
          </div>
        )}

        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5">
          {/* Frosted-Glass Halo & Fine Antique-Gold Line-Art Silhouette */}
          <div
            className={`relative w-32 h-32 shrink-0 rounded-2xl border transition-all duration-500 flex items-center justify-center backdrop-blur-md ${
              stageProgress.stage3Completed
                ? 'border-[#D9B56D]/75 bg-[#3B1120]/45 shadow-[0_0_38px_rgba(217,181,109,0.28)]'
                : 'border-[#D9B56D]/30 bg-[#0B1026]/65'
            }`}
          >
            <svg
              viewBox="0 0 120 120"
              className="w-24 h-24"
              role="img"
              aria-label="Minimalist antique-gold silhouette of the symbolic velvet rabbit"
            >
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="#D9B56D"
                strokeOpacity={stageProgress.stage3Completed ? 0.45 : 0.2}
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <motion.path
                d="M 48 94 C 39 94 34 83 37 72 C 39 63 44 59 47 54 C 42 49 41 40 46 34 C 42 22 42 9 48 6 C 53 4 56 14 57 27 C 60 26 63 26 65 27 C 67 14 71 4 76 7 C 81 11 79 25 73 35 C 78 41 77 50 71 55 C 75 61 80 68 81 78 C 82 87 76 94 68 94 Z"
                fill="none"
                stroke="#D9B56D"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: reducedMotion ? 0 : 1.4, ease: 'easeOut' }}
              />
            </svg>
          </div>

          <div className="space-y-2.5 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] tracking-[0.18em] uppercase text-[#D9B56D]">
              <span>Wing V · Trial V-02</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#F2ECE1]">Symbolic Gallery Representation</span>
            </div>
            <p className="text-xs sm:text-sm text-[#DCE1F0] leading-relaxed">
              {VELVET_RABBIT_FRAMING_STATEMENT}
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] text-[#B8C0D6]">
              <span>Verified Record: 9, 11 &amp; 12 August 2026</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#E5C47E]">
                Closing narration: awaiting_owner_content (not published)
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Server-Verified Three-Stage Progression Stepper */}
      <nav aria-label="V-02 Gallery Verification Stages" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            num: 1 as const,
            label: 'Stage I · Chronology',
            sub: 'Four Turning Points',
            done: stageProgress.stage1Completed,
            accessible: true,
          },
          {
            num: 2 as const,
            label: 'Stage II · Delivery Plan',
            sub: 'Adaptation & Desk Plan',
            done: stageProgress.stage2Completed,
            accessible: stageProgress.stage1Completed,
          },
          {
            num: 3 as const,
            label: 'Stage III · Confirmation',
            sub: '12 Aug Brass Tiles',
            done: stageProgress.stage3Completed,
            accessible: stageProgress.stage1Completed && stageProgress.stage2Completed,
          },
        ].map((st) => {
          const isCurrent = activeStage === st.num;
          return (
            <button
              key={st.num}
              type="button"
              disabled={!st.accessible}
              onClick={() => {
                if (!st.accessible) return;
                chamberAudio.playClockTick();
                setActiveStage(st.num);
              }}
              className={`min-h-[54px] rounded-xl border px-3.5 py-2.5 text-left transition-all flex items-center justify-between gap-2 ${
                !st.accessible
                  ? 'border-[#D9B56D]/15 bg-[#090C19]/75 text-[#6F768C] cursor-not-allowed'
                  : isCurrent
                    ? 'border-[#D9B56D] bg-[#241020] text-[#F2ECE1] cursor-pointer shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
                    : 'border-[#D9B56D]/30 bg-[#0D1124]/90 text-[#CED5E8] hover:border-[#D9B56D]/65 cursor-pointer'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] tracking-[0.14em] uppercase font-medium truncate">
                  {st.label}
                </p>
                <p className="text-[11px] opacity-80 truncate">{st.sub}</p>
              </div>
              {st.done ? (
                <CheckCircle2 className="w-4 h-4 text-[#5EEAD4] shrink-0" aria-label="Server verified" />
              ) : st.accessible ? (
                <Sparkles className="w-4 h-4 text-[#D9B56D] shrink-0" aria-hidden="true" />
              ) : (
                <Lock className="w-4 h-4 text-[#6F768C] shrink-0" aria-label="Locked" />
              )}
            </button>
          );
        })}
      </nav>

      {/* STAGE I — CHRONOLOGY RECONSTRUCTION */}
      {activeStage === 1 && (
        <motion.section
          key="v02-stage-1"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          className="rounded-2xl border border-[#D9B56D]/35 bg-[#0B1026]/95 p-5 sm:p-6 space-y-5 shadow-xl"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D9B56D]/18 pb-4">
            <div className="space-y-1">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#D9B56D]">
                Stage I · Chronology Reconstruction
              </p>
              <h2 className="font-display text-2xl text-[#F2ECE1]">
                Arrange the Four Verified Moments in Order
              </h2>
              <p className="text-xs text-[#C2C9DC] leading-relaxed">
                Order these four gallery records from earliest to latest using the Move Earlier /
                Move Later arrows or by tapping two cards to swap positions.
              </p>
            </div>
            {stageProgress.stage1Completed && (
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#5EEAD4]">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Server Verified</span>
              </span>
            )}
          </div>

          <ol className="space-y-3">
            {chronologyOrder.map((cardId, idx) => {
              const card = cardById.get(cardId);
              if (!card) return null;
              const isSelected = selectedCardId === card.id;
              return (
                <motion.li
                  key={card.id}
                  layout={!reducedMotion}
                  transition={{ duration: reducedMotion ? 0 : 0.18 }}
                  className={`rounded-xl border p-4 space-y-3 transition-colors ${
                    isSelected
                      ? 'border-[#5EEAD4] bg-[#141E36]'
                      : 'border-[#D9B56D]/28 bg-[#12172E]/88'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleSwapOrSelectCard(card.id)}
                      className="text-left flex-1 min-w-[200px] min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4] rounded-lg cursor-pointer"
                    >
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#D9B56D]">
                        <span>Position {idx + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span>{card.dateHeading}</span>
                        {isSelected && (
                          <span className="text-[#5EEAD4] font-sans uppercase tracking-[0.12em]">
                            · Tap another card to swap
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-lg sm:text-xl text-[#F2ECE1] mt-0.5">
                        {card.exhibitTitle}
                      </h3>
                      <p className="text-xs text-[#C7CEE0] leading-relaxed mt-1">{card.summary}</p>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={`Move ${card.exhibitTitle} earlier`}
                        onClick={() => shiftOrder(chronologyOrder, idx, -1, setChronologyOrder)}
                        className="w-12 h-12 rounded-xl border border-[#D9B56D]/35 bg-[#0A0E1E] text-[#F2ECE1] disabled:opacity-35 hover:border-[#D9B56D] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === chronologyOrder.length - 1}
                        aria-label={`Move ${card.exhibitTitle} later`}
                        onClick={() => shiftOrder(chronologyOrder, idx, 1, setChronologyOrder)}
                        className="w-12 h-12 rounded-xl border border-[#D9B56D]/35 bg-[#0A0E1E] text-[#F2ECE1] disabled:opacity-35 hover:border-[#D9B56D] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <ExcerptLineList lines={card.excerpts} />
                </motion.li>
              );
            })}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                void onSubmit({
                  mechanic: 'velvet-rabbit-gallery',
                  stage: 1,
                  chronologyOrder,
                })
              }
              className="min-h-[48px] px-6 py-3 rounded-xl border border-[#D9B56D] bg-gradient-to-b from-[#4E1629] to-[#290A15] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              {submitting
                ? 'Verifying Chronology…'
                : stageProgress.stage1Completed
                  ? 'Re-Verify Stage I Chronology'
                  : 'Verify Stage I Chronology'}
            </button>
            {stageProgress.stage1Completed && (
              <button
                type="button"
                onClick={() => setActiveStage(2)}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-[#5EEAD4]/55 bg-[#0D2124] text-xs tracking-[0.16em] uppercase text-[#B9F3EA] hover:border-[#5EEAD4] cursor-pointer"
              >
                Proceed to Stage II →
              </button>
            )}
          </div>
        </motion.section>
      )}

      {/* STAGE II — DELIVERY-PLAN EVOLUTION & CLASSROOM DESK DIORAMA */}
      {activeStage === 2 && (
        <motion.section
          key="v02-stage-2"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          className="rounded-2xl border border-[#D9B56D]/35 bg-[#0B1026]/95 p-5 sm:p-6 space-y-5 shadow-xl"
        >
          {!stageProgress.stage1Completed ? (
            <div className="p-6 text-center space-y-3">
              <Lock className="w-6 h-6 text-[#D9B56D] mx-auto" aria-hidden="true" />
              <p className="text-sm text-[#DCE1F0]">
                Stage I chronology must be verified on the server before opening Stage II.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D9B56D]/18 pb-4">
                <div className="space-y-1">
                  <p className="text-[11px] tracking-[0.18em] uppercase text-[#D9B56D]">
                    Stage II · Delivery-Plan Evolution (11 August 2026)
                  </p>
                  <h2 className="font-display text-2xl text-[#F2ECE1]">
                    Trace How the Plan Adapted to Comfort
                  </h2>
                  <p className="text-xs text-[#C2C9DC] leading-relaxed">
                    Inspect all three proposals discussed that night, identify each option’s true
                    historical role without misreading earlier possibilities as rejections, and commit
                    the final agreed arrangement to unlatch the classroom desk compartment.
                  </p>
                </div>
                {stageProgress.stage2Completed && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#5EEAD4]">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Server Verified</span>
                  </span>
                )}
              </div>

              {/* Interactive Classroom Desk & Handoff Diorama */}
              <div className="rounded-xl border border-[#D9B56D]/25 bg-[#070A18] p-4">
                <svg
                  viewBox="0 0 680 175"
                  className="w-full h-auto max-h-[175px]"
                  role="img"
                  aria-label="Architectural classroom desk diorama showing the concealed lower bench compartment"
                >
                  {/* Auditorium stage outline */}
                  <rect x="24" y="28" width="144" height="114" rx="8" fill="#131830" stroke="#8C2D49" strokeOpacity="0.6" />
                  <path d="M 46 60 Q 96 36 146 60" fill="none" stroke="#8C2D49" strokeWidth="1.5" />
                  <text x="96" y="102" textAnchor="middle" fill="#A9B1C7" fontSize="11">
                    Public Stage
                  </text>
                  <text x="96" y="118" textAnchor="middle" fill="#8C2D49" fontSize="10">
                    Declined (21:57)
                  </text>

                  {/* Bag Satchel Option */}
                  <rect x="210" y="34" width="166" height="104" rx="8" fill="#121831" stroke="#D9B56D" strokeOpacity="0.45" />
                  <rect x="268" y="54" width="50" height="36" rx="6" fill="none" stroke="#D9B56D" strokeWidth="1.6" />
                  <path d="M 281 54 C 281 44 305 44 305 54" fill="none" stroke="#D9B56D" strokeWidth="1.4" />
                  <text x="293" y="108" textAnchor="middle" fill="#F2ECE1" fontSize="11">
                    Bag Option
                  </text>
                  <text x="293" y="124" textAnchor="middle" fill="#D9B56D" fontSize="10">
                    Acceptable Possibility (22:08)
                  </text>

                  {/* Classroom Desk & Hidden Lower Compartment */}
                  <rect x="418" y="26" width="236" height="122" rx="8" fill="#1A0C18" stroke={stageProgress.stage2Completed ? '#5EEAD4' : '#D9B56D'} strokeWidth={stageProgress.stage2Completed ? '2' : '1.4'} />
                  {/* Desk Surface */}
                  <line x1="446" y1="62" x2="626" y2="62" stroke="#D9B56D" strokeWidth="2.5" />
                  <line x1="458" y1="62" x2="458" y2="128" stroke="#D9B56D" strokeOpacity="0.6" strokeWidth="2" />
                  <line x1="614" y1="62" x2="614" y2="128" stroke="#D9B56D" strokeOpacity="0.6" strokeWidth="2" />
                  {/* Under-desk Compartment Door */}
                  <motion.rect
                    x="484"
                    y="76"
                    width="104"
                    height="30"
                    rx="4"
                    fill={stageProgress.stage2Completed ? '#0D292A' : '#0B1026'}
                    stroke={stageProgress.stage2Completed ? '#5EEAD4' : '#D9B56D'}
                    strokeWidth="1.5"
                    animate={
                      reducedMotion
                        ? undefined
                        : { y: stageProgress.stage2Completed ? 82 : 76 }
                    }
                  />
                  <text x="536" y={stageProgress.stage2Completed ? 101 : 95} textAnchor="middle" fill={stageProgress.stage2Completed ? '#5EEAD4' : '#F2ECE1'} fontSize="10.5">
                    {stageProgress.stage2Completed ? 'Compartment Unlatched' : 'Under Her Desk'}
                  </text>
                  <text x="536" y="138" textAnchor="middle" fill="#5EEAD4" fontSize="10">
                    Final Agreed Plan (22:21–22:22)
                  </text>
                </svg>
              </div>

              {/* Three Inspectable & Classifiable Proposals */}
              <div className="space-y-3">
                {VELVET_RABBIT_STAGE2_PROPOSALS.map((prop) => {
                  const isInspected = inspectedOptionIds.includes(prop.id);
                  const isExpanded = expandedProposalId === prop.id;
                  const chosenOutcome = evolutionOutcomeByOption[prop.id];
                  return (
                    <div
                      key={prop.id}
                      className={`rounded-xl border p-4 space-y-3 transition-colors ${
                        isExpanded
                          ? 'border-[#D9B56D]/65 bg-[#151A33]'
                          : 'border-[#D9B56D]/25 bg-[#10152B]/90'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-[10px] font-mono text-[#D9B56D]">
                            <span>{prop.timestampLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{prop.architecturalTag}</span>
                          </div>
                          <h3 className="font-display text-lg text-[#F2ECE1]">{prop.title}</h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => inspectProposal(prop.id)}
                          className={`min-h-[48px] px-4 py-2 rounded-xl border text-xs tracking-[0.14em] uppercase inline-flex items-center gap-2 cursor-pointer ${
                            isInspected
                              ? 'border-[#5EEAD4]/55 bg-[#0C2224] text-[#B9F3EA]'
                              : 'border-[#D9B56D]/45 bg-[#230E1A] text-[#FFF1CF]'
                          }`}
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                          <span>{isInspected ? 'Inspected' : 'Inspect Evidence'}</span>
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="space-y-3 pt-1">
                          <p className="text-xs text-[#C7CEE0] leading-relaxed">{prop.summary}</p>
                          <ExcerptLineList lines={prop.supportingExcerpts} />
                        </div>
                      )}

                      <div className="space-y-1.5 pt-1">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#A9B1C7]">
                          Historical Classification:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {VELVET_RABBIT_DELIVERY_OUTCOME_OPTIONS.map((opt) => {
                            const active = chosenOutcome === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setOutcomeForProposal(prop.id, opt.value)}
                                className={`min-h-[48px] rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#D9B56D] bg-[#3B1120] text-[#FFF3DA]'
                                    : 'border-[#D9B56D]/22 bg-[#090D1D] text-[#C5CCE0] hover:border-[#D9B56D]/50'
                                }`}
                              >
                                <span className="font-medium block">{opt.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Final Agreed Arrangement Selection */}
              <div className="rounded-xl border border-[#D9B56D]/30 bg-[#140A14] p-4 space-y-3">
                <p className="text-xs uppercase tracking-[0.15em] text-[#D9B56D]">
                  Confirm Final Agreed Arrangement for Next Morning
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {VELVET_RABBIT_STAGE2_PROPOSALS.map((prop) => {
                    const selected = selectedFinalArrangement === prop.id;
                    return (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() => {
                          chamberAudio.playDrawerSlide();
                          setSelectedFinalArrangement(prop.id);
                        }}
                        className={`min-h-[48px] rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                          selected
                            ? 'border-[#5EEAD4] bg-[#0E2629] text-[#E6FFFA]'
                            : 'border-[#D9B56D]/25 bg-[#090D1D] text-[#CFD6E8] hover:border-[#D9B56D]/55'
                        }`}
                      >
                        <span className="font-medium block">{prop.title}</span>
                        <span className="text-[10px] font-mono opacity-80">{prop.timestampLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={submitting || !allStage2Classified}
                  onClick={() =>
                    void onSubmit({
                      mechanic: 'velvet-rabbit-gallery',
                      stage: 2,
                      inspectedOptionIds,
                      evolutionOutcomeByOption: evolutionOutcomeByOption as Record<string, string>,
                      selectedFinalArrangement,
                    })
                  }
                  className="min-h-[48px] px-6 py-3 rounded-xl border border-[#D9B56D] bg-gradient-to-b from-[#4E1629] to-[#290A15] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                >
                  {submitting
                    ? 'Verifying Delivery Evolution…'
                    : stageProgress.stage2Completed
                      ? 'Re-Verify Stage II Evolution'
                      : 'Verify Stage II & Unlatch Desk'}
                </button>
                {stageProgress.stage2Completed && (
                  <button
                    type="button"
                    onClick={() => setActiveStage(3)}
                    className="min-h-[48px] px-5 py-3 rounded-xl border border-[#5EEAD4]/55 bg-[#0D2124] text-xs tracking-[0.16em] uppercase text-[#B9F3EA] hover:border-[#5EEAD4] cursor-pointer"
                  >
                    Proceed to Stage III →
                  </button>
                )}
              </div>
            </>
          )}
        </motion.section>
      )}

      {/* STAGE III — ENGRAVED BRASS MORNING CONFIRMATION TILES */}
      {activeStage === 3 && (
        <motion.section
          key="v02-stage-3"
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.2 }}
          className="rounded-2xl border border-[#D9B56D]/35 bg-[#0B1026]/95 p-5 sm:p-6 space-y-5 shadow-xl"
        >
          {!stageProgress.stage1Completed || !stageProgress.stage2Completed ? (
            <div className="p-6 text-center space-y-3">
              <Lock className="w-6 h-6 text-[#D9B56D] mx-auto" aria-hidden="true" />
              <p className="text-sm text-[#DCE1F0]">
                Stages I and II must both be verified on the server before unlocking the Stage III
                brass confirmation lock.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#D9B56D]/18 pb-4">
                <div className="space-y-1">
                  <p className="text-[11px] tracking-[0.18em] uppercase text-[#D9B56D]">
                    Stage III · Next Morning Engraved Brass Lock (12 August 2026)
                  </p>
                  <h2 className="font-display text-2xl text-[#F2ECE1]">
                    Align the Three Morning Confirmation Fragments
                  </h2>
                  <p className="text-xs text-[#C2C9DC] leading-relaxed">
                    Rotate and order these three exact WhatsApp fragments from 12 August 2026
                    strictly by timestamp (09:48 → 10:10 → 10:43) to verify V-02’s historical record.
                  </p>
                </div>
                {stageProgress.stage3Completed && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[#5EEAD4]">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Stages I–III Verified</span>
                  </span>
                )}
              </div>

              {/* Rotating 3-Tumbler Lock Preview */}
              <div className="rounded-xl border border-[#D9B56D]/28 bg-[#090C1C] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs text-[#D9B56D]">
                  <RotateCw
                    className={`w-4 h-4 ${
                      stageProgress.stage3Completed ? 'text-[#5EEAD4]' : 'text-[#D9B56D]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="uppercase tracking-[0.14em]">
                    Gallery Brass Tumblers ({morningTileOrder.length}/3 Aligned)
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#B9C2D8]">
                  {morningTileOrder
                    .map((id) => tileById.get(id)?.timestamp ?? '--:--')
                    .join('  →  ')}
                </span>
              </div>

              {/* Three Engraved Brass Tiles */}
              <ol className="grid grid-cols-1 gap-3">
                {morningTileOrder.map((tileId, idx) => {
                  const tile = tileById.get(tileId);
                  if (!tile) return null;
                  const isSelected = selectedTileId === tile.id;
                  return (
                    <motion.li
                      key={tile.id}
                      layout={!reducedMotion}
                      transition={{ duration: reducedMotion ? 0 : 0.18 }}
                      className={`rounded-xl border p-4 transition-colors ${
                        stageProgress.stage3Completed
                          ? 'border-[#D9B56D]/65 bg-gradient-to-r from-[#2D1418] to-[#13172C]'
                          : isSelected
                            ? 'border-[#5EEAD4] bg-[#16203B]'
                            : 'border-[#D9B56D]/38 bg-gradient-to-r from-[#1E131B] to-[#10152B]'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => handleSwapOrSelectTile(tile.id)}
                          className="text-left flex-1 min-w-[200px] min-h-[48px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4] rounded-lg cursor-pointer space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#D9B56D]">
                            <span>Tumbler Slot {idx + 1}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {tile.dateLabel}, {tile.timestamp}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans text-[#E6D5B8]">
                              {tile.sourceSpeaker}{' '}
                              <span className="text-[#9CA3B8]">({tile.verifiedIdentity})</span>
                            </span>
                          </div>
                          <p className="font-display text-lg sm:text-xl text-[#FFF3DA]">
                            {tile.quote}
                          </p>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            aria-label={`Move ${tile.timestamp} fragment earlier`}
                            onClick={() => shiftOrder(morningTileOrder, idx, -1, setMorningTileOrder)}
                            className="w-12 h-12 rounded-xl border border-[#D9B56D]/40 bg-[#0A0E1E] text-[#F2ECE1] disabled:opacity-35 hover:border-[#D9B56D] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowUp className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === morningTileOrder.length - 1}
                            aria-label={`Move ${tile.timestamp} fragment later`}
                            onClick={() => shiftOrder(morningTileOrder, idx, 1, setMorningTileOrder)}
                            className="w-12 h-12 rounded-xl border border-[#D9B56D]/40 bg-[#0A0E1E] text-[#F2ECE1] disabled:opacity-35 hover:border-[#D9B56D] flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
                          >
                            <ArrowDown className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </ol>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    void onSubmit({
                      mechanic: 'velvet-rabbit-gallery',
                      stage: 3,
                      morningTileOrder,
                    })
                  }
                  className="min-h-[48px] px-6 py-3 rounded-xl border border-[#D9B56D] bg-gradient-to-b from-[#4E1629] to-[#290A15] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:brightness-110 disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? 'Completing Final Server Archive Check…'
                    : stageProgress.stage3Completed
                      ? 'Re-Verify Stage III Archive Seal'
                      : 'Verify Stage III & Seal V-02'}
                </button>
              </div>
            </>
          )}
        </motion.section>
      )}

      {/* Owner-Pending Epilogue Separation & Server-Owned Seal Status */}
      <section className="rounded-2xl border border-[#D9B56D]/30 bg-[#0B0F22]/95 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] tracking-[0.18em] uppercase text-[#D9B56D] flex items-center gap-2">
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>V-02 Chronicle Evidence &amp; Epilogue Separation</span>
          </span>
          <span className="text-[11px] font-mono text-[#A9B1C7]">
            {stageProgress.verifiedTokenIssued
              ? 'ev-v02-velvet-token:verified'
              : 'ev-v02-velvet-token:pending'}
          </span>
        </div>

        {stageProgress.stage3Completed && stageProgress.verifiedTokenIssued ? (
          <div className="rounded-xl border border-[#5EEAD4]/40 bg-[#0A1F21] p-4 space-y-2 text-xs text-[#D4FAF3]">
            <p className="font-medium text-[#5EEAD4] uppercase tracking-[0.14em] text-[11px]">
              Historical Stages I–III Sealed on Server
            </p>
            <p className="leading-relaxed">{VELVET_RABBIT_ARCHIVAL_SEAL_CONFIRMATION}</p>
          </div>
        ) : (
          <p className="text-xs text-[#B9C2D8] leading-relaxed">
            Stages I, II, and III verify sequentially on the server. Sibling Wing V levels (V-01,
            V-03 through V-07), the Seal of the Chronicle, and Convergence Hall stay locked
            independently.
          </p>
        )}

        <div className="rounded-xl border border-dashed border-[#D9B56D]/40 bg-[#140A15] p-3.5 flex items-start gap-2.5 text-xs text-[#C7CEE0]">
          {stageProgress.epiloguePublished ? null : (
            <>
              <Clock className="w-4 h-4 text-[#D9B56D] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#D9B56D]">
                  Closing Exhibit Narration · awaiting_owner_content
                </p>
                <p className="leading-relaxed">
                  Curated closing gallery narration awaits Irfan&apos;s explicit review and approval
                  before publication and is intentionally withheld from live display.
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex items-start gap-2 text-[11px] text-[#98A1B8]">
          <ShieldAlert className="w-3.5 h-3.5 text-[#D9B56D] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Authoritative stage flags and token ev-v02-velvet-token can only be written by
            server-side stage verification handlers.
          </span>
        </div>
      </section>
    </div>
  );
}
