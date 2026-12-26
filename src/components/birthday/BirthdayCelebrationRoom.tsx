import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Heart,
  Mail,
  MailOpen,
  X,
} from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { useOptionalPetWorld } from '../../context/PetWorldContext';
import { getContributorPath } from '../../data/chaptersCatalog';
import {
  BIRTHDAY_SALON_ASSETS,
  DEVELOPED_BIRTHDAY_CHARACTERS,
  DEVELOPED_CHARACTER_MAP,
  resolveCharacterLetter,
} from './birthdayRegistry';
import type { BirthdayCharacterId, CharacterDialogueLine } from './birthdayTypes';
import { CORRIDOR_BAYS, CORRIDOR_STATIONS } from './corridorConfig';
import {
  preloadAndDecodeSprite,
  preloadCharacterSprites,
  useBirthdayCharacterController,
} from './CharacterAnimationController';
import { CorridorArchTransition } from './CorridorEnvironmentLayer';
import { CorridorProgressBar } from './CorridorProgressBar';
import { CorridorCharacterStation } from './CorridorCharacterStation';
import { BirthdayLetterPanel } from './BirthdayLetterPanel';
import { useLetterNarration } from './useLetterNarration';

const READ_STORAGE_KEY = 'universe_birthday_salon_read_v1';
const EMPTY_DIALOGUE_LINES: CharacterDialogueLine[] = [];

function readStoredReadMap(): Partial<Record<BirthdayCharacterId, boolean>> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(READ_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeStoredReadMap(next: Partial<Record<BirthdayCharacterId, boolean>>) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fully Animated, Vertically Explorable 11-Station Birthday Letter Corridor
 * inside *Things We Hold Dear*.
 *
 * CLEAN SEPARATION OF CONTROLLERS:
 * 1) CORRIDOR SCROLL CONTROLLER (Scroll-Driven ONLY):
 *    - Tracks visible corridor sections for ambient animation pause & passive sprite preloading.
 *    - Updates the sticky CorridorProgressBar station readout.
 *    - Drives 4-plane environmental parallax and archway transitions.
 *    - NEVER starts any character greeting, walk, envelope retrieval, or letter presentation.
 *
 * 2) SHARED CHARACTER ANIMATION CONTROLLER (Explicit Click-Driven ONLY):
 *    - Managed centrally by useBirthdayCharacterController across ALL 11 contributors.
 *    - Single global interaction lock + monotonic session token (zero duplicate timelines).
 *    - Standardized 16-state machine:
 *      idle -> selected -> notice -> turn -> greet -> approach_letter_station -> retrieve_envelope
 *      -> open_envelope -> unfold_letter -> present_letter -> dialogue_hold -> await_user_choice
 *      -> letter_reading -> finish -> farewell -> return -> idle
 *    - Minimum >= 6.0s length-scaled dialogue reading time with explicit Continue / Continue to the Letter
 *      controls; NEVER auto-dismisses dialogue and NEVER auto-opens letters.
 */
export function BirthdayCelebrationRoom() {
  const { contributors, wishes } = useUniverse();
  const petWorld = useOptionalPetWorld();
  const reportLetterState = petWorld?.reportLetterState;
  const reducedMotion = Boolean(useReducedMotion());

  // --- CORRIDOR SCROLL CONTROLLER STATE (Wayfinding & Environment ONLY — NEVER activates characters!) ---
  const [visibleStationIndex, setVisibleStationIndex] = useState<number>(0);
  const [inViewportMap, setInViewportMap] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [strictlyOnScreenMap, setStrictlyOnScreenMap] = useState<Record<number, boolean>>({ 0: true });
  const [visitedMap, setVisitedMap] = useState<Partial<Record<BirthdayCharacterId, boolean>>>({
    irfan: true,
  });
  const [readMap, setReadMap] = useState<Partial<Record<BirthdayCharacterId, boolean>>>(() =>
    readStoredReadMap()
  );

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  const stationElsRef = useRef<(HTMLElement | null)[]>(
    Array.from({ length: CORRIDOR_STATIONS.length }, () => null)
  );
  const intersectionRatiosRef = useRef<Record<number, number>>({});
  const visibleStationIndexRef = useRef<number>(0);
  const narrationStopRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    visibleStationIndexRef.current = visibleStationIndex;
  }, [visibleStationIndex]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => {
      mq.removeEventListener?.('change', sync);
    };
  }, []);

  const markCharacterRead = useCallback((id: BirthdayCharacterId) => {
    setReadMap((prev) => {
      if (prev[id]) return prev;
      const next = { ...prev, [id]: true };
      writeStoredReadMap(next);
      return next;
    });
  }, []);

  const stopNarrationSafely = useCallback(() => {
    narrationStopRef.current();
  }, []);

  // --- SINGLE SHARED CHARACTER ANIMATION CONTROLLER FOR ALL 11 CONTRIBUTORS ---
  const controller = useBirthdayCharacterController({
    isMobile,
    reducedMotion,
    onStopAudio: stopNarrationSafely,
    onMarkCharacterRead: markCharacterRead,
  });

  const activeLetterCharacter = controller.openLetterCharacterId
    ? DEVELOPED_CHARACTER_MAP[controller.openLetterCharacterId] ?? null
    : null;

  const resolvedOpenLetter = useMemo(() => {
    if (!activeLetterCharacter) return null;
    return resolveCharacterLetter(activeLetterCharacter, contributors, wishes);
  }, [activeLetterCharacter, contributors, wishes]);

  const narration = useLetterNarration(
    activeLetterCharacter,
    resolvedOpenLetter?.paragraphs ?? []
  );

  useEffect(() => {
    narrationStopRef.current = narration.stop;
  }, [narration.stop]);

  const registerStationEl = useCallback((index: number, el: HTMLElement | null) => {
    stationElsRef.current[index] = el;
  }, []);

  // ============================================================================
  // CORRIDOR SCROLL OBSERVERS (Strictly passive: wayfinding, offscreen pause, & scroll-away return)
  // NEVER calls controller.selectCharacter!
  // ============================================================================
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;

    const elements = stationElsRef.current.filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    // 1. Wide margin observer: pauses offscreen ambient corridor animations cleanly
    const ambientVisibilityObserver = new IntersectionObserver(
      (entries) => {
        setInViewportMap((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const entry of entries) {
            const idx = Number((entry.target as HTMLElement).dataset.stationIndex);
            if (Number.isNaN(idx)) continue;
            if (Boolean(next[idx]) !== entry.isIntersecting) {
              next[idx] = entry.isIntersecting;
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      },
      {
        rootMargin: '260px 0px 260px 0px',
        threshold: 0.01,
      }
    );

    // 2. Strict viewport observer: detects when an active character's section scrolls completely offscreen
    const strictViewportObserver = new IntersectionObserver(
      (entries) => {
        setStrictlyOnScreenMap((prev) => {
          let changed = false;
          const next = { ...prev };
          for (const entry of entries) {
            const idx = Number((entry.target as HTMLElement).dataset.stationIndex);
            if (Number.isNaN(idx)) continue;
            if (Boolean(next[idx]) !== entry.isIntersecting) {
              next[idx] = entry.isIntersecting;
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      },
      {
        rootMargin: '0px',
        threshold: 0.02,
      }
    );

    // 3. Wayfinding observer: updates ONLY the sticky progress bar station indicator
    const wayfindingObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const idx = Number((entry.target as HTMLElement).dataset.stationIndex);
          if (Number.isNaN(idx)) continue;
          intersectionRatiosRef.current[idx] = entry.intersectionRatio;
        }

        const viewportMid = window.innerHeight * 0.5;
        const scoreStation = (idx: number): number => {
          const ratio = intersectionRatiosRef.current[idx] ?? 0;
          if (ratio <= 0.01) return 0;
          const el = stationElsRef.current[idx];
          if (!el) return ratio;
          const rect = el.getBoundingClientRect();
          const elMid = rect.top + rect.height * 0.5;
          const distNorm = Math.min(
            1,
            Math.abs(elMid - viewportMid) / Math.max(1, window.innerHeight * 0.85)
          );
          return ratio * 0.65 + (1 - distNorm) * 0.35;
        };

        const currentIdx = visibleStationIndexRef.current;
        const currentRatio = intersectionRatiosRef.current[currentIdx] ?? 0;
        const currentScore = scoreStation(currentIdx);

        let bestIdx = currentIdx;
        let bestScore = currentScore;
        let bestRatio = currentRatio;

        for (let i = 0; i < CORRIDOR_STATIONS.length; i++) {
          const s = scoreStation(i);
          if (s > bestScore) {
            bestScore = s;
            bestIdx = i;
            bestRatio = intersectionRatiosRef.current[i] ?? 0;
          }
        }

        const shouldSwitch =
          bestIdx !== currentIdx &&
          ((bestRatio >= 0.28 && bestScore >= currentScore + 0.09) ||
            (currentRatio < 0.14 && bestRatio >= 0.18));

        if (shouldSwitch) {
          visibleStationIndexRef.current = bestIdx;
          setVisibleStationIndex(bestIdx);
        }
      },
      {
        rootMargin: '-10% 0px -12% 0px',
        threshold: [0, 0.14, 0.25, 0.38, 0.52, 0.68, 0.85],
      }
    );

    for (const el of elements) {
      ambientVisibilityObserver.observe(el);
      strictViewportObserver.observe(el);
      wayfindingObserver.observe(el);
    }

    return () => {
      ambientVisibilityObserver.disconnect();
      strictViewportObserver.disconnect();
      wayfindingObserver.disconnect();
    };
  }, []);

  // Passively preload & decode current + adjacent stations' sprites so clicking NEVER causes a decode flicker
  useEffect(() => {
    const currentStation = CORRIDOR_STATIONS[visibleStationIndex];
    if (currentStation) {
      setVisitedMap((prev) =>
        prev[currentStation.id] ? prev : { ...prev, [currentStation.id]: true }
      );
      const currChar = DEVELOPED_CHARACTER_MAP[currentStation.id];
      if (currChar) {
        void preloadCharacterSprites(currChar);
      }
    }

    const nextStation = CORRIDOR_STATIONS[visibleStationIndex + 1];
    if (nextStation) {
      void preloadAndDecodeSprite(CORRIDOR_BAYS[nextStation.bay]?.imageUrl);
      const nextChar = DEVELOPED_CHARACTER_MAP[nextStation.id];
      if (nextChar) {
        void preloadCharacterSprites(nextChar);
      }
    }
  }, [visibleStationIndex]);

  // ============================================================================
  // GRACEFUL SCROLL-AWAY HANDLING
  // If Sonakshi scrolls completely past an active character before opening their letter,
  // return them cleanly to their original spot and release the lock — NEVER forcing scroll back!
  // ============================================================================
  useEffect(() => {
    if (!controller.activeCharacterId) return;
    if (controller.openLetterCharacterId !== null) return;
    if (
      controller.phase === 'idle' ||
      controller.phase === 'finish' ||
      controller.phase === 'farewell' ||
      controller.phase === 'return' ||
      controller.phase === 'letter_reading'
    ) {
      return;
    }

    const activeStationIdx = CORRIDOR_STATIONS.findIndex(
      (s) => s.id === controller.activeCharacterId
    );
    if (activeStationIdx < 0) return;

    if (strictlyOnScreenMap[activeStationIdx] !== false) return;
    if (Date.now() - controller.interactionStartedAt < 650) return;

    controller.returnToIdle('scrolled_away');
  }, [
    controller.activeCharacterId,
    controller.interactionStartedAt,
    controller.openLetterCharacterId,
    controller.phase,
    controller.returnToIdle,
    strictlyOnScreenMap,
  ]);

  const handleDismissPresentation = useCallback(() => {
    controller.returnToIdle('manual_dismiss');
  }, [controller.returnToIdle]);

  // Smooth wayfinding navigation — reveals target station in IDLE state ONLY (never activates character!)
  const handleNavigateIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(CORRIDOR_STATIONS.length - 1, index));
      const targetEl = stationElsRef.current[clamped];
      if (!targetEl) return;

      const stickyOffset = isMobile ? 118 : 134;
      const targetTop = Math.max(
        0,
        targetEl.getBoundingClientRect().top + window.scrollY - stickyOffset
      );

      window.scrollTo({
        top: targetTop,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [isMobile, reducedMotion]
  );

  // Lock background page scroll & bind Escape key while letter focus overlay is open
  useEffect(() => {
    if (!controller.openLetterCharacterId) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        controller.closeLetter();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [controller.closeLetter, controller.openLetterCharacterId]);

  const openedTotalCount = CORRIDOR_STATIONS.filter((s) => Boolean(readMap[s.id])).length;
  const isLetterModalOpen = Boolean(
    controller.openLetterCharacterId && activeLetterCharacter && resolvedOpenLetter
  );
  const lockedCharacterName = controller.activeCharacterId
    ? DEVELOPED_CHARACTER_MAP[controller.activeCharacterId]?.name ?? null
    : null;

  useEffect(() => {
    reportLetterState?.({
      open: isLetterModalOpen,
      characterName: activeLetterCharacter?.name ?? null,
      narrationPlaying: Boolean(narration.isSpeaking),
    });
    return () => {
      reportLetterState?.({ open: false, characterName: null, narrationPlaying: false });
    };
  }, [activeLetterCharacter?.name, isLetterModalOpen, narration.isSpeaking, reportLetterState]);

  return (
    <section
      aria-labelledby="birthday-corridor-heading"
      className="relative space-y-5 sm:space-y-6"
    >
      {/* Editorial Corridor Opening Header — Clean, Unboxed Metadata */}
      <div className="max-w-6xl mx-auto px-2 sm:px-2 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs tracking-[0.22em] uppercase text-[#F2B8C6] tabular-nums">
            Birthday Letter Corridor · {CORRIDOR_STATIONS.length} Friends in Sequence
          </p>
          <h2
            id="birthday-corridor-heading"
            className="font-display text-3xl sm:text-4xl lg:text-[46px] text-[#FAF2E5] leading-tight text-balance"
          >
            Walk the Birthday Corridor
          </h2>
          <p className="text-sm sm:text-base text-[#D7C3CE] max-w-2xl leading-relaxed">
            Scroll gently down the candlelit hallway to discover each friend waiting in their
            archway. Click or tap any character whenever you are ready to greet them and receive
            their birthday letter — one friend at a time.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-1 shrink-0">
          <span className="text-xs tracking-[0.16em] uppercase text-[#E6C79C] tabular-nums">
            {lockedCharacterName
              ? `Now with ${lockedCharacterName}`
              : CORRIDOR_STATIONS.length === DEVELOPED_BIRTHDAY_CHARACTERS.length
              ? `${String(DEVELOPED_BIRTHDAY_CHARACTERS.length).padStart(2, '0')} Animated Guests · All Letters Ready`
              : `${String(DEVELOPED_BIRTHDAY_CHARACTERS.length).padStart(2, '0')} Animated Guests · ${String(
                  CORRIDOR_STATIONS.length - DEVELOPED_BIRTHDAY_CHARACTERS.length
                ).padStart(2, '0')} Wax-Sealed Stations`}
          </span>
          <span className="text-xs text-[#CBB5C4] tabular-nums">
            {openedTotalCount} of {CORRIDOR_STATIONS.length} birthday letters opened
          </span>
        </div>
      </div>

      {/* Slim Sticky Corridor Wayfinding Progress Bar (Scroll-driven readout ONLY) */}
      <CorridorProgressBar
        activeIndex={visibleStationIndex}
        readMap={readMap}
        visitedMap={visitedMap}
        onNavigateIndex={handleNavigateIndex}
      />

      {/* CONTINUOUS 11-STATION ANIMATED BIRTHDAY LETTER CORRIDOR */}
      <div className="relative rounded-[26px] border border-[#E6C79C]/35 bg-[#14050C] shadow-[0_36px_96px_-24px_rgba(4,1,4,0.94)] overflow-hidden">
        {CORRIDOR_STATIONS.map((station, idx) => {
          const character = DEVELOPED_CHARACTER_MAP[station.id] ?? null;
          const matchedContributor = !character
            ? contributors.find(
                (c) =>
                  c.id === station.id ||
                  c.name.trim().toLowerCase() === station.name.toLowerCase()
              )
            : null;
          const reservedHref = matchedContributor
            ? getContributorPath(matchedContributor)
            : `/chapters/the-people-who-know-you/${station.id}`;
          const reservedHasSavedText = Boolean(
            matchedContributor?.letter?.trim() ||
              matchedContributor?.birthdayWish?.trim() ||
              matchedContributor?.sharedMemory?.trim()
          );

          const isThisCharacterActive = controller.activeCharacterId === station.id;
          const isLockedByOther =
            controller.activeCharacterId !== null && !isThisCharacterActive;
          const nextStation = CORRIDOR_STATIONS[idx + 1];

          return (
            <div key={station.id}>
              <CorridorCharacterStation
                station={station}
                character={character}
                characterPhase={isThisCharacterActive ? controller.phase : 'idle'}
                isThisCharacterActive={isThisCharacterActive}
                isLockedByOther={isLockedByOther}
                lockedByCharacterName={lockedCharacterName}
                activeTimings={isThisCharacterActive ? controller.activeTimings : null}
                dialogueLines={
                  isThisCharacterActive ? controller.dialogueLines : EMPTY_DIALOGUE_LINES
                }
                dialogueLineIndex={isThisCharacterActive ? controller.dialogueLineIndex : 0}
                canContinueDialogue={isThisCharacterActive ? controller.canContinueDialogue : false}
                dialogueLineStartedAt={
                  isThisCharacterActive ? controller.dialogueLineStartedAt : 0
                }
                dialogueLineMinReadMs={
                  isThisCharacterActive ? controller.dialogueLineMinReadMs : 6000
                }
                isInViewport={Boolean(inViewportMap[idx])}
                isLetterModalOpen={isLetterModalOpen}
                hasBeenRead={Boolean(readMap[station.id])}
                reservedStationHref={reservedHref}
                reservedHasSavedText={reservedHasSavedText}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
                registerStationEl={registerStationEl}
                stationIndex={idx}
                onSelectCharacter={controller.selectCharacter}
                onSkipIntro={controller.skipIntroToDialogue}
                onContinueDialogue={controller.continueDialogue}
                onOpenLetter={controller.openLetter}
                onDismissPresentation={handleDismissPresentation}
              />

              {nextStation && (
                <CorridorArchTransition
                  nextOrderNumber={nextStation.orderNumber}
                  nextName={nextStation.name}
                  isNextReserved={!DEVELOPED_CHARACTER_MAP[nextStation.id]}
                  reducedMotion={reducedMotion}
                />
              )}
            </div>
          );
        })}

        {/* CORRIDOR FINALE SECTION — Exact Closing Line + Compact 11-Guest Revisit Roster */}
        <footer
          aria-labelledby="corridor-finale-heading"
          className="relative border-t border-[#E6C79C]/30 bg-gradient-to-b from-[#1A0712] via-[#1E0815] to-[#13050C] px-5 sm:px-10 lg:px-14 py-12 sm:py-16 overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[540px] h-[220px] rounded-full blur-3xl opacity-30"
            style={{
              background:
                'radial-gradient(circle, rgba(242, 184, 198, 0.45) 0%, rgba(230, 199, 156, 0.25) 50%, transparent 75%)',
            }}
          />

          <div className="relative z-10 max-w-6xl mx-auto space-y-8">
            <div className="text-center space-y-4 max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 text-xs tracking-[0.24em] uppercase text-[#E6C79C]">
                <Heart className="w-3.5 h-3.5 text-[#F2B8C6]" aria-hidden="true" />
                <span>End of the Birthday Corridor</span>
              </div>

              <h3
                id="corridor-finale-heading"
                className="font-display italic text-3xl sm:text-4xl lg:text-[46px] text-[#FAF2E5] leading-snug text-balance"
              >
                Eleven letters. Eleven people. One very special birthday. ♡
              </h3>

              <p className="text-sm sm:text-base text-[#D7C3CE] leading-relaxed">
                Every archway stays lit whenever you want to walk back through and revisit any
                friend&apos;s words.
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleNavigateIndex(0)}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#E6C79C]/45 bg-[#2A0E1D]/85 text-[#FAF2E5] hover:bg-[#3A1428] transition-colors text-xs tracking-[0.16em] uppercase font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
                >
                  <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  <span>Walk Back to Station 01</span>
                </button>
              </div>
            </div>

            {/* Clean 11-Guest Corridor Revisit Index (Scrolls to station in IDLE state — never auto-activates!) */}
            <div className="pt-6 border-t border-[#E6C79C]/18 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs tracking-[0.2em] uppercase text-[#E6C79C]/90">
                  Revisit Any Corridor Station
                </p>
                <span className="text-xs text-[#CBB5C4] tabular-nums">
                  {openedTotalCount} of {CORRIDOR_STATIONS.length} opened
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {CORRIDOR_STATIONS.map((station, idx) => {
                  const numLabel = String(station.orderNumber).padStart(2, '0');
                  const developedSpec = DEVELOPED_CHARACTER_MAP[station.id];
                  const isRead = Boolean(readMap[station.id]);

                  if (developedSpec) {
                    return (
                      <button
                        key={station.id}
                        type="button"
                        data-pet-context="corridor-station"
                        data-pet-target={station.id}
                        onClick={() => handleNavigateIndex(idx)}
                        className="group text-left min-h-[68px] rounded-xl p-3 border border-[#E6C79C]/30 bg-[#210B17]/80 hover:border-[#E6C79C]/75 hover:bg-[#2C1020] transition-colors flex items-center gap-3 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
                      >
                        <div className="w-11 h-11 rounded-lg overflow-hidden border border-[#E6C79C]/35 bg-[#150710] shrink-0 flex items-end justify-center">
                          <img
                            src={developedSpec.assets.portraitHero}
                            alt={developedSpec.name}
                            loading="lazy"
                            draggable={false}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-display text-lg text-[#FAF2E5] leading-tight truncate">
                              {numLabel}. {station.name}
                            </span>
                            {isRead ? (
                              <BookOpen
                                className="w-3.5 h-3.5 text-[#E6C79C]/80 shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Mail
                                className="w-3.5 h-3.5 text-[#F2B8C6] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <p className="text-[11px] text-[#D2BCC9] mt-0.5 truncate">
                            {isRead ? 'Opened · Jump to archway' : 'Animated guest · Jump to archway'}
                          </p>
                        </div>
                      </button>
                    );
                  }

                  const matchedContributor = contributors.find(
                    (c) =>
                      c.id === station.id ||
                      c.name.trim().toLowerCase() === station.name.toLowerCase()
                  );
                  const stationHref = matchedContributor
                    ? getContributorPath(matchedContributor)
                    : `/chapters/the-people-who-know-you/${station.id}`;

                  return (
                    <Link
                      key={station.id}
                      to={stationHref}
                      className="group min-h-[68px] rounded-xl p-3 border border-white/12 bg-[#170914]/70 hover:border-[#F2B8C6]/45 hover:bg-[#210D1C] transition-colors flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B8C6]"
                    >
                      <div className="w-11 h-11 rounded-lg border border-[#E6C79C]/22 bg-[#230E1D] shrink-0 flex items-center justify-center">
                        <MailOpen className="w-4 h-4 text-[#E6C79C]/80" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display text-lg text-[#F2E9EE] leading-tight truncate group-hover:text-[#FAF2E5]">
                            {numLabel}. {station.name}
                          </span>
                          <ArrowRight
                            className="w-3.5 h-3.5 text-[#D7C3CE]/60 group-hover:text-[#F2B8C6] group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-[11px] text-[#BFA9B7] mt-0.5 truncate">
                          Wax-sealed letter station
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* SEAMLESS FULL-VIEWPORT LETTER FOCUS MODAL OVERLAY (Preserves exact corridor scroll underneath!) */}
      <AnimatePresence>
        {isLetterModalOpen && activeLetterCharacter && resolvedOpenLetter && (
          <motion.div
            key={`letter-modal-${activeLetterCharacter.id}`}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeLetterCharacter.name}'s Birthday Letter`}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-[#11040A]/94 backdrop-blur-md"
          >
            <div className="min-h-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5">
              {/* Top Modal Return Bar */}
              <div className="flex items-center justify-between gap-4 border-b border-[#E6C79C]/22 pb-4">
                <button
                  type="button"
                  onClick={controller.closeLetter}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#E6C79C]/35 text-[#F6E2C4] hover:bg-[#E6C79C]/12 transition-colors text-xs tracking-[0.16em] uppercase font-medium cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Return to Corridor</span>
                </button>

                <span className="hidden sm:inline text-xs tracking-[0.2em] uppercase text-[#E6C79C]/90 tabular-nums">
                  Station {String(activeLetterCharacter.orderNumber).padStart(2, '0')} /{' '}
                  {CORRIDOR_STATIONS.length} · {activeLetterCharacter.name}
                </span>

                <button
                  type="button"
                  onClick={controller.closeLetter}
                  aria-label="Close letter and return to corridor"
                  className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#E6C79C]/30 text-[#F6E2C4] hover:bg-[#E6C79C]/12 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Existing Verbatim BirthdayLetterPanel (Zero alterations to letter text or narration logic!) */}
              <BirthdayLetterPanel
                character={activeLetterCharacter}
                resolvedLetter={resolvedOpenLetter}
                salonAssets={BIRTHDAY_SALON_ASSETS}
                narration={narration}
                reducedMotion={reducedMotion}
                onFinishReading={controller.closeLetter}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
