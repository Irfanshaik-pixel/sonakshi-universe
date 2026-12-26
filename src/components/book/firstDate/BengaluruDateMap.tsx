import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Expand, MapPin, Pause, Play, RotateCcw } from 'lucide-react';
import {
  BENGALURU_FULL_LOOP_PATH,
  BENGALURU_ROUTE_LEGS,
  FIRST_DATE_LIGHTBOX_SLIDES,
  FIRST_DATE_STOPS,
  getLightboxSlideIndexForStop,
  type DateJourneyStop,
} from '../../../data/firstDateJourney';
import { useOptionalPetWorld } from '../../../context/PetWorldContext';
import { useSwipeGesture } from '../../../hooks/useSwipeGesture';
import type { LightboxSlide } from '../../media/EditorialMedia';
import { CoupleStickerSvg } from './CoupleStickerSvg';
import { DestinationStickerSvg, VintagePostageStampSvg } from './ScrapbookStickers';

const DWELL_DURATION_MS = 10_000;
const FADE_TRANSITION_MS = 450;

type JourneyPhase = 'DWELL' | 'FADE_OUT' | 'TRAVEL';

interface FootprintMark {
  id: number;
  x: number;
  y: number;
  angleDeg: number;
  opacity: number;
}

interface FloatingHeartMark {
  id: number;
  x: number;
  y: number;
  ageMs: number;
}

interface JourneyRenderState {
  phase: JourneyPhase;
  stopIndex: number; // 0..5
  dwellElapsedMs: number;
  travelProgress: number; // 0..1 on current leg
  x: number;
  y: number;
  facingLeft: boolean;
  walkPhase: number;
  celebrating: boolean;
  footprints: FootprintMark[];
  hearts: FloatingHeartMark[];
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function createInitialJourneyState(stopIndex = 0): JourneyRenderState {
  const stop = FIRST_DATE_STOPS[stopIndex] ?? FIRST_DATE_STOPS[0];
  return {
    phase: 'DWELL',
    stopIndex,
    dwellElapsedMs: 0,
    travelProgress: 0,
    x: stop.mapX,
    y: stop.mapY,
    facingLeft: false,
    walkPhase: 0,
    celebrating: true,
    footprints: [],
    hearts: [],
  };
}

export interface BengaluruDateMapProps {
  active: boolean;
  onOpenLightbox: (slides: LightboxSlide[], index: number) => void;
}

/**
 * Centerpiece Interactive Animated Bengaluru Route Map for Chapter VII (26 October).
 * - Exact clockwise loop reconstructed from Our_Date__Bengaluru_Adventure_Map_f74ee6c3.png.
 * - Single central requestAnimationFrame timeline/state machine (zero competing timers).
 * - Strict 10,000 ms destination dwell (excluding travel & fade-out transition time).
 * - Visibility-safe (pauses cleanly when browser tab is hidden), scroll-independent,
 *   and degrades gracefully to a static interactive map under prefers-reduced-motion.
 */
export function BengaluruDateMap({ active, onOpenLightbox }: BengaluruDateMapProps) {
  const petWorld = useOptionalPetWorld();
  const reportFirstDateMapState = petWorld?.reportFirstDateMapState;
  const reducedMotion = Boolean(useReducedMotion());
  const [isPaused, setIsPaused] = useState<boolean>(reducedMotion);
  const [journey, setJourney] = useState<JourneyRenderState>(() => createInitialJourneyState(0));

  // Refs for SVG leg path sampling & single central RAF loop
  const legPathRefs = useRef<Array<SVGPathElement | null>>([]);
  const stateRef = useRef<JourneyRenderState>(journey);
  stateRef.current = journey;

  const phaseElapsedRef = useRef<number>(0);
  const lastFrameMsRef = useRef<number | null>(null);
  const lastFootprintDistRef = useRef<number>(0);
  const footprintIdRef = useRef<number>(1);
  const heartIdRef = useRef<number>(1);
  const heartSpawnTimerRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(isPaused);
  pausedRef.current = isPaused;
  const activeRef = useRef<boolean>(active);
  activeRef.current = active;
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  reducedMotionRef.current = reducedMotion;

  // Sync reducedMotion changes cleanly
  useEffect(() => {
    if (reducedMotion) {
      setIsPaused(true);
    }
  }, [reducedMotion]);

  const jumpToStop = useCallback((targetIndex: number) => {
    const safeIdx = Math.max(0, Math.min(FIRST_DATE_STOPS.length - 1, targetIndex));
    phaseElapsedRef.current = 0;
    lastFrameMsRef.current = null;
    lastFootprintDistRef.current = 0;
    heartSpawnTimerRef.current = 0;
    const next = createInitialJourneyState(safeIdx);
    stateRef.current = next;
    setJourney(next);
  }, []);

  const stopSwipe = useSwipeGesture({
    enabled: FIRST_DATE_STOPS.length > 1,
    canGoNext: true,
    canGoPrev: true,
    onNext: () =>
      jumpToStop((stateRef.current.stopIndex + 1) % FIRST_DATE_STOPS.length),
    onPrev: () =>
      jumpToStop(
        (stateRef.current.stopIndex - 1 + FIRST_DATE_STOPS.length) % FIRST_DATE_STOPS.length
      ),
    maxOffset: 150,
  });

  const handleRestart = useCallback(() => {
    jumpToStop(0);
    if (!reducedMotionRef.current) {
      setIsPaused(false);
    }
  }, [jumpToStop]);

  const handleTogglePause = useCallback(() => {
    lastFrameMsRef.current = null;
    setIsPaused((prev) => !prev);
  }, []);

  // Single central timeline/state machine (handles visibilitychange + clean unmount)
  useEffect(() => {
    let rafId = 0;
    let disposed = false;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        lastFrameMsRef.current = null;
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const tick = (nowMs: number) => {
      if (disposed) return;
      rafId = window.requestAnimationFrame(tick);

      if (!activeRef.current || pausedRef.current || reducedMotionRef.current || document.hidden) {
        lastFrameMsRef.current = null;
        return;
      }

      if (lastFrameMsRef.current === null) {
        lastFrameMsRef.current = nowMs;
        return;
      }

      // Clamp single-frame dt so waking from sleep never causes teleportation
      const dtMs = Math.min(80, Math.max(0, nowMs - lastFrameMsRef.current));
      lastFrameMsRef.current = nowMs;
      if (dtMs === 0) return;

      const curr = stateRef.current;
      phaseElapsedRef.current += dtMs;

      // Age existing footprints & floating hearts smoothly
      let nextFootprints = curr.footprints
        .map((fp) => ({ ...fp, opacity: Math.max(0, fp.opacity - dtMs / 3600) }))
        .filter((fp) => fp.opacity > 0.04);

      let nextHearts = curr.hearts
        .map((h) => ({ ...h, ageMs: h.ageMs + dtMs }))
        .filter((h) => h.ageMs < 2100);

      if (curr.phase === 'DWELL') {
        const dwellElapsed = Math.min(DWELL_DURATION_MS, phaseElapsedRef.current);
        const celebrating = dwellElapsed < 1400;

        if (phaseElapsedRef.current >= DWELL_DURATION_MS) {
          // Exact 10,000 ms completed -> begin smooth postcard fade-out before moving
          phaseElapsedRef.current = 0;
          const nextState: JourneyRenderState = {
            ...curr,
            phase: 'FADE_OUT',
            dwellElapsedMs: DWELL_DURATION_MS,
            celebrating: false,
            footprints: nextFootprints,
            hearts: nextHearts,
          };
          stateRef.current = nextState;
          setJourney(nextState);
          return;
        }

        const nextState: JourneyRenderState = {
          ...curr,
          dwellElapsedMs: dwellElapsed,
          celebrating,
          footprints: nextFootprints,
          hearts: nextHearts,
        };
        stateRef.current = nextState;
        setJourney(nextState);
        return;
      }

      if (curr.phase === 'FADE_OUT') {
        if (phaseElapsedRef.current >= FADE_TRANSITION_MS) {
          phaseElapsedRef.current = 0;
          lastFootprintDistRef.current = 0;
          heartSpawnTimerRef.current = 0;

          if (curr.stopIndex >= FIRST_DATE_STOPS.length - 1) {
            // Stop 6 (Back to REVA) finished -> loop seamlessly back to Stop 1 (REVA start)
            const restarted = createInitialJourneyState(0);
            stateRef.current = restarted;
            setJourney(restarted);
            return;
          }

          // Begin walking along the leg departing curr.stopIndex
          const nextState: JourneyRenderState = {
            ...curr,
            phase: 'TRAVEL',
            dwellElapsedMs: 0,
            travelProgress: 0,
            celebrating: false,
            footprints: nextFootprints,
            hearts: nextHearts,
          };
          stateRef.current = nextState;
          setJourney(nextState);
          return;
        }

        const nextState: JourneyRenderState = {
          ...curr,
          footprints: nextFootprints,
          hearts: nextHearts,
        };
        stateRef.current = nextState;
        setJourney(nextState);
        return;
      }

      // TRAVEL phase along SVG path BENGALURU_ROUTE_LEGS[curr.stopIndex]
      const legIdx = Math.min(curr.stopIndex, BENGALURU_ROUTE_LEGS.length - 1);
      const leg = BENGALURU_ROUTE_LEGS[legIdx];
      const rawT = Math.min(1, phaseElapsedRef.current / leg.travelDurationMs);
      const easedT = easeInOutCubic(rawT);

      const pathEl = legPathRefs.current[legIdx];
      const targetStop = FIRST_DATE_STOPS[leg.toStop];
      const startStop = FIRST_DATE_STOPS[leg.fromStop];

      let nextX = startStop.mapX + (targetStop.mapX - startStop.mapX) * easedT;
      let nextY = startStop.mapY + (targetStop.mapY - startStop.mapY) * easedT;
      let nextFacingLeft = curr.facingLeft;

      if (pathEl) {
        const totalLen = pathEl.getTotalLength();
        const dist = totalLen * easedT;
        const pt = pathEl.getPointAtLength(dist);
        nextX = pt.x;
        nextY = pt.y;

        // Tangent for natural turn orientation with hysteresis (no vertical flicker)
        const ahead = pathEl.getPointAtLength(Math.min(totalLen, dist + 3.5));
        const behind = pathEl.getPointAtLength(Math.max(0, dist - 3.5));
        const dx = ahead.x - behind.x;
        const dy = ahead.y - behind.y;
        if (dx < -0.6) nextFacingLeft = true;
        else if (dx > 0.6) nextFacingLeft = false;

        // Drop tiny fading footprints along the actual path every ~28px
        if (dist - lastFootprintDistRef.current >= 28) {
          lastFootprintDistRef.current = dist;
          const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
          nextFootprints = [
            ...nextFootprints.slice(-9),
            {
              id: footprintIdRef.current++,
              x: pt.x,
              y: pt.y,
              angleDeg,
              opacity: 0.72,
            },
          ];
        }
      }

      // Occasional gentle floating heart while travelling (not continuous/spammy)
      heartSpawnTimerRef.current += dtMs;
      if (heartSpawnTimerRef.current >= 2400) {
        heartSpawnTimerRef.current = 0;
        nextHearts = [
          ...nextHearts.slice(-2),
          {
            id: heartIdRef.current++,
            x: nextX + (nextFacingLeft ? 8 : -8),
            y: nextY - 38,
            ageMs: 0,
          },
        ];
      }

      if (rawT >= 1) {
        // Arrived cleanly at target destination -> start exact 10,000 ms DWELL
        phaseElapsedRef.current = 0;
        const arrivedState: JourneyRenderState = {
          phase: 'DWELL',
          stopIndex: leg.toStop,
          dwellElapsedMs: 0,
          travelProgress: 0,
          x: targetStop.mapX,
          y: targetStop.mapY,
          facingLeft: nextFacingLeft,
          walkPhase: 0,
          celebrating: true,
          footprints: nextFootprints,
          hearts: [
            ...nextHearts.slice(-1),
            {
              id: heartIdRef.current++,
              x: targetStop.mapX,
              y: targetStop.mapY - 42,
              ageMs: 0,
            },
          ],
        };
        stateRef.current = arrivedState;
        setJourney(arrivedState);
        return;
      }

      const nextState: JourneyRenderState = {
        ...curr,
        travelProgress: easedT,
        x: nextX,
        y: nextY,
        facingLeft: nextFacingLeft,
        walkPhase: curr.walkPhase + dtMs * 0.014,
        celebrating: false,
        footprints: nextFootprints,
        hearts: nextHearts,
      };
      stateRef.current = nextState;
      setJourney(nextState);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const activeStop: DateJourneyStop = FIRST_DATE_STOPS[journey.stopIndex] ?? FIRST_DATE_STOPS[0];
  const showPostcard = reducedMotion || journey.phase === 'DWELL';

  useEffect(() => {
    reportFirstDateMapState?.({
      active,
      stopTitle: active ? activeStop.postcardHeading : null,
    });
    return () => {
      reportFirstDateMapState?.({ active: false, stopTitle: null });
    };
  }, [active, activeStop.postcardHeading, reportFirstDateMapState]);

  const dwellPct = Math.min(100, (journey.dwellElapsedMs / DWELL_DURATION_MS) * 100);
  const remainingSec = Math.max(0, Math.ceil((DWELL_DURATION_MS - journey.dwellElapsedMs) / 1000));

  // Unique physical map pins (Stops 0 and 5 share the REVA University apex)
  const mapMarkers = useMemo(() => FIRST_DATE_STOPS.slice(0, 5), []);

  const isMarkerHighlighted = (markerIdx: number) => {
    if (journey.phase === 'TRAVEL') {
      const nextStopIdx = BENGALURU_ROUTE_LEGS[journey.stopIndex]?.toStop;
      return markerIdx === (nextStopIdx === 5 ? 0 : nextStopIdx);
    }
    const activePinIdx = journey.stopIndex === 5 ? 0 : journey.stopIndex;
    return markerIdx === activePinIdx;
  };

  const isLegCompleted = (legIdx: number) => {
    if (journey.stopIndex > legIdx + 1) return true;
    if (journey.stopIndex === legIdx + 1 && journey.phase !== 'TRAVEL') return true;
    return false;
  };

  return (
    <div
      className="space-y-4"
      data-no-page-drag="true"
      data-pet-section="first-date-map"
      data-pet-context="first-date-map"
      data-pet-target="bengaluru-date-map"
    >
      {/* Top Map Toolbar — Clean Editorial Heading + Accessible Journey Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-[#8C5B46]/25">
        <div className="space-y-1">
          <p className="text-[11px] tracking-[0.22em] uppercase text-[#7A2337] font-medium">
            26 October · Bengaluru Route Diary
          </p>
          <h3 className="font-display text-2xl sm:text-3xl text-[#4E1422] leading-tight text-balance">
            Our Journey Across Bengaluru
          </h3>
          <p className="text-sm text-[#6B483D]">
            REVA University → Mystery Rooms → Nexus Koramangala → Leather Diary Making → Aquarium
            Paradise → Back to REVA
          </p>
        </div>

        {/* Accessible Pause / Resume / Restart Controls */}
        <div
          className="flex items-center gap-2 shrink-0 flex-wrap"
          role="group"
          aria-label="Route animation controls"
        >
          {!reducedMotion && (
            <button
              type="button"
              onClick={handleTogglePause}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#7A2337]/35 bg-[#FAF0DE] hover:bg-[#F3E2C5] text-[#4F1523] text-xs font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337]"
              aria-pressed={isPaused}
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-[#7A2337]" aria-hidden="true" />
                  <span>Resume</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#7A2337]" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleRestart}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#7A2337]/35 bg-[#541524] hover:bg-[#6A1C2F] text-[#FAF0DE] text-xs font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A462]"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#E8C98F]" aria-hidden="true" />
            <span>Restart from REVA</span>
          </button>
        </div>
      </div>

      {/* Main Split Stage: Large Readable Illustrated Map + Side-by-Side (Desktop) / Below (Mobile) Postcard */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.38fr)_minmax(290px,0.88fr)] gap-5 items-stretch">
        {/* LEFT / TOP: Custom Illustrated Bengaluru Route Map */}
        <div className="relative rounded-xl border border-[#8E6548]/40 bg-[#F4E6CC] p-2 sm:p-3 shadow-[0_14px_34px_-18px_rgba(44,14,20,0.45)] overflow-hidden">
          <svg
            viewBox="0 0 640 580"
            role="img"
            aria-label="Illustrated vintage route map of our 26 October date across Bengaluru: REVA University, Mystery Rooms Indiranagar, Nexus Koramangala Mall, Leather Diary Making in Pattabhirama Nagar, Aquarium Paradise, and back to REVA University"
            className="w-full h-auto block select-none rounded-lg"
          >
            <defs>
              <radialGradient id="blrParchmentBg" cx="50%" cy="46%" r="64%">
                <stop offset="0%" stopColor="#FAF1DE" />
                <stop offset="68%" stopColor="#F1E1C2" />
                <stop offset="100%" stopColor="#E4CFA9" />
              </radialGradient>
              <linearGradient id="routeBurgundyStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#9A2A46" />
                <stop offset="50%" stopColor="#7A1D34" />
                <stop offset="100%" stopColor="#A93C56" />
              </linearGradient>
              <filter id="softMapShadow" x="-15%" y="-15%" width="130%" height="130%">
                <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#461522" floodOpacity="0.24" />
              </filter>
            </defs>

            {/* Warm Vintage Parchment Map Canvas */}
            <rect x="0" y="0" width="640" height="580" rx="10" fill="url(#blrParchmentBg)" />

            {/* Subtle Antique Double Inset Map Border */}
            <rect
              x="10"
              y="10"
              width="620"
              height="560"
              rx="6"
              fill="none"
              stroke="#9D7652"
              strokeWidth="1.2"
              strokeOpacity="0.48"
            />
            <rect
              x="16"
              y="16"
              width="608"
              height="548"
              rx="4"
              fill="none"
              stroke="#9D7652"
              strokeWidth="0.7"
              strokeDasharray="4 4"
              strokeOpacity="0.38"
            />

            {/* Muted Bengaluru Parklands & Green Neighbourhood Patches (matching reference map) */}
            <g fill="#B6C098" opacity="0.56">
              {/* North / Yelahanka & Hebbal greenery */}
              <path d="M292 48 C328 36, 378 44, 396 76 C378 106, 336 108, 304 92 C280 80, 276 58, 292 48 Z" />
              <path d="M472 90 C506 84, 540 104, 534 134 C526 160, 488 164, 466 142 C452 126, 454 96, 472 90 Z" />
              {/* Central Cubbon Park & Palace Grounds greenery */}
              <path d="M254 202 C286 188, 332 198, 344 232 C352 256, 320 278, 286 274 C252 270, 236 226, 254 202 Z" />
              {/* East Indiranagar / Ulsoor park pockets */}
              <path d="M518 228 C548 224, 578 248, 570 282 C562 308, 526 312, 506 286 C494 268, 498 232, 518 228 Z" />
              {/* South Lalbagh / Jayanagar & Koramangala parks */}
              <path d="M352 384 C394 374, 434 396, 432 430 C430 460, 386 468, 352 448 C332 434, 330 392, 352 384 Z" />
              <path d="M120 356 C154 344, 186 364, 182 406 C178 442, 134 456, 108 426 C92 404, 96 366, 120 356 Z" />
              {/* Southwest botanical patch */}
              <path d="M214 484 C248 476, 282 496, 274 522 C264 544, 224 542, 206 518 C196 504, 198 488, 214 484 Z" />
            </g>

            {/* Subtle Bengaluru Lakes (Hebbal, Ulsoor, Sankey shimmer) */}
            <g fill="#BDD0D2" stroke="#8CA6AA" strokeWidth="0.8" opacity="0.62">
              <ellipse cx="338" cy="144" rx="22" ry="10" transform="rotate(-14 338 144)" />
              <ellipse cx="436" cy="248" rx="15" ry="8" transform="rotate(18 436 248)" />
              <ellipse cx="206" cy="236" rx="18" ry="9" transform="rotate(-8 206 236)" />
            </g>

            {/* Muted Illustrated Neighbourhood Roads & Arterial Blocks */}
            <g
              stroke="#C9B28F"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.72"
            >
              {/* Major arterial roads */}
              <path d="M132 108 C220 124, 318 118, 412 132 C490 144, 558 128, 608 148" strokeWidth="2.4" />
              <path d="M72 232 C170 218, 282 234, 388 222 C474 214, 542 224, 608 214" strokeWidth="2.4" />
              <path d="M62 346 C158 338, 258 354, 366 344 C462 334, 542 356, 610 342" strokeWidth="2.4" />
              <path d="M98 468 C202 456, 306 476, 422 464 C508 456, 566 472, 608 462" strokeWidth="2.2" />
              <path d="M186 42 C196 154, 174 268, 192 384 C202 454, 190 512, 196 550" strokeWidth="2.2" />
              <path d="M324 38 C316 146, 336 254, 326 364 C320 444, 336 504, 332 552" strokeWidth="2.4" />
              <path d="M482 44 C470 154, 494 262, 480 378 C472 448, 488 506, 484 550" strokeWidth="2.2" />

              {/* Secondary neighbourhood lanes */}
              <path d="M228 158 L398 182 M368 278 L466 308 M234 392 L396 410 M138 286 L256 310" strokeWidth="1.2" strokeDasharray="3 3" />
              <path d="M262 88 L286 196 M402 122 L392 246 M382 316 L362 436 M246 332 L262 444" strokeWidth="1.2" />
            </g>

            {/* Small Decorative Hand-Sketched Trees Scattered in Parklands */}
            <g opacity="0.72">
              {[
                { x: 316, y: 68 },
                { x: 348, y: 78 },
                { x: 506, y: 120 },
                { x: 274, y: 222 },
                { x: 544, y: 266 },
                { x: 382, y: 408 },
                { x: 146, y: 394 },
                { x: 244, y: 506 },
              ].map((t, idx) => (
                <g key={idx} transform={`translate(${t.x}, ${t.y})`}>
                  <line x1="0" y1="3" x2="0" y2="9" stroke="#6E4E37" strokeWidth="1.3" strokeLinecap="round" />
                  <circle cx="0" cy="0" r="5" fill="#82966B" stroke="#4D5F3D" strokeWidth="0.9" />
                  <circle cx="-3" cy="2" r="3.2" fill="#92A67A" />
                  <circle cx="3" cy="2" r="3" fill="#73875E" />
                </g>
              ))}
            </g>

            {/* Central Bengaluru Landmark Vignette (Vidhana Soudha Silhouette + Script) */}
            <g transform="translate(342, 304)" opacity="0.82">
              <g transform="translate(-26, -34)" fill="#C9A276" stroke="#6B3A2C" strokeWidth="1">
                <rect x="6" y="16" width="40" height="12" rx="1" />
                <path d="M18 16 C18 9, 34 9, 34 16 Z" fill="#D8B385" />
                <circle cx="26" cy="7.5" r="2" fill="#8C2A3F" />
                <line x1="12" y1="16" x2="12" y2="28" stroke="#6B3A2C" strokeWidth="0.8" />
                <line x1="20" y1="16" x2="20" y2="28" stroke="#6B3A2C" strokeWidth="0.8" />
                <line x1="32" y1="16" x2="32" y2="28" stroke="#6B3A2C" strokeWidth="0.8" />
                <line x1="40" y1="16" x2="40" y2="28" stroke="#6B3A2C" strokeWidth="0.8" />
              </g>
              <text
                x="0"
                y="14"
                textAnchor="middle"
                fill="#4D1926"
                fontFamily="Georgia, 'Times New Roman', serif"
                fontStyle="italic"
                fontSize="22"
                letterSpacing="0.5"
              >
                Bengaluru ♡
              </text>
              <text
                x="0"
                y="29"
                textAnchor="middle"
                fill="#7D5642"
                fontSize="9"
                letterSpacing="2.4"
                fontFamily="serif"
              >
                26 OCTOBER
              </text>
            </g>

            {/* ================================================================
                THE CUSTOM HAND-DRAWN BENGALURU ROUTE PATH (EXACT 5-LEG LOOP)
               ================================================================ */}
            {/* Soft blush-rose outer route aura */}
            <path
              d={BENGALURU_FULL_LOOP_PATH}
              fill="none"
              stroke="#E29AA9"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.36"
            />
            {/* Primary hand-drawn burgundy route */}
            <path
              d={BENGALURU_FULL_LOOP_PATH}
              fill="none"
              stroke="url(#routeBurgundyStroke)"
              strokeWidth="5.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Delicate stitched cream-parchment dashes along route */}
            <path
              d={BENGALURU_FULL_LOOP_PATH}
              fill="none"
              stroke="#FAF0DC"
              strokeWidth="1.8"
              strokeDasharray="6 7"
              strokeLinecap="round"
              opacity="0.86"
            />

            {/* Individual SVG Leg Paths (used for exact getPointAtLength sampling + completed glow) */}
            {BENGALURU_ROUTE_LEGS.map((leg, idx) => {
              const completed = isLegCompleted(idx);
              const isActiveLeg = journey.phase === 'TRAVEL' && journey.stopIndex === idx;
              return (
                <path
                  key={`leg-${idx}`}
                  ref={(el) => {
                    legPathRefs.current[idx] = el;
                  }}
                  d={leg.d}
                  fill="none"
                  stroke={completed || isActiveLeg ? '#D99E57' : 'transparent'}
                  strokeWidth={completed ? '2.4' : isActiveLeg ? '2.8' : '1'}
                  strokeDasharray={isActiveLeg ? '4 5' : undefined}
                  strokeLinecap="round"
                  opacity={completed ? 0.65 : isActiveLeg ? 0.85 : 0}
                />
              );
            })}

            {/* Subtle Directional Chevrons Showing Clockwise Flow */}
            <g fill="#7A1D34" opacity="0.72">
              <polygon points="0,-4 7,0 0,4" transform="translate(458, 166) rotate(98)" />
              <polygon points="0,-4 7,0 0,4" transform="translate(499, 370) rotate(116)" />
              <polygon points="0,-4 7,0 0,4" transform="translate(362, 470) rotate(182)" />
              <polygon points="0,-4 7,0 0,4" transform="translate(178, 372) rotate(-78)" />
              <polygon points="0,-4 7,0 0,4" transform="translate(332, 164) rotate(-58)" />
            </g>

            {/* Tiny Fading Footprints Behind the Travelling Couple */}
            <g pointerEvents="none">
              {journey.footprints.map((fp, i) => (
                <g
                  key={fp.id}
                  transform={`translate(${fp.x.toFixed(1)}, ${fp.y.toFixed(1)}) rotate(${fp.angleDeg.toFixed(1)})`}
                  opacity={fp.opacity}
                >
                  <ellipse
                    cx="0"
                    cy={i % 2 === 0 ? -3.2 : 3.2}
                    rx="2.6"
                    ry="1.4"
                    fill="#6E1C31"
                  />
                  <circle cx="3" cy={i % 2 === 0 ? -3.2 : 3.2} r="0.9" fill="#6E1C31" />
                </g>
              ))}
            </g>

            {/* ================================================================
                FIVE PHYSICAL DESTINATION MARKERS (REVA = STOP 1 & STOP 6 RETURN)
               ================================================================ */}
            {mapMarkers.map((stop, idx) => {
              const highlighted = isMarkerHighlighted(idx);
              const isReva = idx === 0;
              const isReturnHighlight = isReva && journey.stopIndex === 5;
              const badgeNumber = isReturnHighlight ? '6' : String(idx + 1);
              return (
                <g
                  key={stop.id}
                  transform={`translate(${stop.mapX}, ${stop.mapY})`}
                  onClick={() => jumpToStop(idx)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Jump to Stop ${idx + 1}: ${stop.locationName}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      jumpToStop(idx);
                    }
                  }}
                  className="cursor-pointer focus:outline-none"
                >
                  {/* Warm active destination halo */}
                  {highlighted && (
                    <circle
                      cx="0"
                      cy="0"
                      r="20"
                      fill="#C98943"
                      opacity="0.24"
                    />
                  )}
                  {highlighted && (
                    <circle
                      cx="0"
                      cy="0"
                      r="14"
                      fill="none"
                      stroke="#7A1D34"
                      strokeWidth="1.6"
                      strokeDasharray="3 2.5"
                    />
                  )}

                  {/* Vintage Map Pin */}
                  <g filter="url(#softMapShadow)">
                    <path
                      d="M0 0 C-7 -8, -11 -14, -11 -20 A11 11 0 1 1 11 -20 C11 -14, 7 -8, 0 0 Z"
                      fill={highlighted ? '#7A1D34' : '#9B354B'}
                      stroke="#FAF0DC"
                      strokeWidth="2"
                    />
                    <circle cx="0" cy="-20" r="6.4" fill="#FAF0DC" />
                    <text
                      x="0"
                      y="-16.5"
                      textAnchor="middle"
                      fill="#541524"
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="Georgia, serif"
                    >
                      {badgeNumber}
                    </text>
                  </g>

                  {/* Crisp Parchment Label Tag */}
                  <g transform={`translate(${stop.labelOffsetX}, ${stop.labelOffsetY})`}>
                    <text
                      x="0"
                      y="0"
                      textAnchor={stop.labelAlign}
                      fill="#FAF0DC"
                      stroke="#FAF0DC"
                      strokeWidth="4.2"
                      strokeLinejoin="round"
                      fontSize="11.5"
                      fontWeight="700"
                      fontFamily="Georgia, serif"
                    >
                      {stop.shortMapLabel}
                    </text>
                    <text
                      x="0"
                      y="0"
                      textAnchor={stop.labelAlign}
                      fill={highlighted ? '#541524' : '#3C2224'}
                      fontSize="11.5"
                      fontWeight="700"
                      fontFamily="Georgia, serif"
                    >
                      {stop.shortMapLabel}
                    </text>
                    {isReva && (
                      <>
                        <text
                          x="0"
                          y="12"
                          textAnchor={stop.labelAlign}
                          fill="#FAF0DC"
                          stroke="#FAF0DC"
                          strokeWidth="3.2"
                          strokeLinejoin="round"
                          fontSize="8.8"
                          fontStyle="italic"
                          fontFamily="Georgia, serif"
                        >
                          Start &amp; Return
                        </text>
                        <text
                          x="0"
                          y="12"
                          textAnchor={stop.labelAlign}
                          fill="#7A2337"
                          fontSize="8.8"
                          fontStyle="italic"
                          fontFamily="Georgia, serif"
                        >
                          Start &amp; Return
                        </text>
                      </>
                    )}
                  </g>
                </g>
              );
            })}

            {/* Occasional Delicate Floating Hearts (Never Frantic) */}
            <g pointerEvents="none">
              {journey.hearts.map((h) => {
                const progress = Math.min(1, h.ageMs / 2100);
                const driftY = h.y - progress * 22;
                const opacity = progress < 0.25 ? progress * 4 : Math.max(0, 1 - (progress - 0.25) / 0.75);
                return (
                  <path
                    key={h.id}
                    d="M0 -3 C0 -5.5, 3.2 -5.8, 4 -3.4 C4.8 -5.8, 8 -5.5, 8 -3 C8 0, 4 2.8, 4 2.8 C4 2.8, 0 0, 0 -3 Z"
                    transform={`translate(${(h.x - 4).toFixed(1)}, ${driftY.toFixed(1)}) scale(${(0.85 + progress * 0.25).toFixed(2)})`}
                    fill="#A62B47"
                    opacity={opacity * 0.85}
                  />
                );
              })}
            </g>

            {/* ================================================================
                THE ILLUSTRATED 2D TRAVELLING COUPLE (CONTINUOUS PATH MOVEMENT)
               ================================================================ */}
            <g
              transform={`translate(${journey.x.toFixed(1)}, ${journey.y.toFixed(1)})`}
              pointerEvents="none"
            >
              <CoupleStickerSvg
                isWalking={journey.phase === 'TRAVEL' && !isPaused && !reducedMotion}
                walkPhase={journey.walkPhase}
                facingLeft={journey.facingLeft}
                celebrating={journey.celebrating && journey.phase === 'DWELL'}
              />
            </g>

            {/* Decorative Vintage Compass Rose (Top-Right Corner) */}
            <g transform="translate(576, 62)" opacity="0.88" pointerEvents="none">
              <circle cx="0" cy="0" r="24" fill="#FAF0DC" fillOpacity="0.72" stroke="#8C5B46" strokeWidth="1" />
              <circle cx="0" cy="0" r="19" fill="none" stroke="#8C5B46" strokeWidth="0.6" strokeDasharray="2 2" />
              <polygon points="0,-18 4,-4 0,-7 -4,-4" fill="#7A1D34" />
              <polygon points="0,18 4,4 0,7 -4,4" fill="#9A7254" />
              <polygon points="18,0 4,4 7,0 4,-4" fill="#9A7254" />
              <polygon points="-18,0 -4,4 -7,0 -4,-4" fill="#9A7254" />
              <circle cx="0" cy="0" r="2.6" fill="#D8A762" stroke="#541524" strokeWidth="0.9" />
              <text x="0" y="-26" textAnchor="middle" fill="#541524" fontSize="9" fontWeight="700" fontFamily="serif">
                N
              </text>
              <text x="0" y="34" textAnchor="middle" fill="#7D5642" fontSize="8" fontFamily="serif">
                S
              </text>
              <text x="29" y="3" textAnchor="middle" fill="#7D5642" fontSize="8" fontFamily="serif">
                E
              </text>
              <text x="-29" y="3" textAnchor="middle" fill="#7D5642" fontSize="8" fontFamily="serif">
                W
              </text>
            </g>

            {/* Elegant Compact Map Legend (Bottom-Left Corner) */}
            <g transform="translate(26, 488)" pointerEvents="none">
              <rect
                x="0"
                y="0"
                width="162"
                height="66"
                rx="6"
                fill="#FAF0DC"
                fillOpacity="0.88"
                stroke="#9D7652"
                strokeWidth="1"
              />
              <text
                x="11"
                y="17"
                fill="#541524"
                fontSize="9"
                fontWeight="700"
                letterSpacing="1.6"
                fontFamily="serif"
              >
                ROUTE LEGEND
              </text>
              <line x1="11" y1="29" x2="35" y2="29" stroke="#7A1D34" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="11" y1="29" x2="35" y2="29" stroke="#FAF0DC" strokeWidth="1" strokeDasharray="3 3" />
              <text x="43" y="32" fill="#4A2B29" fontSize="9" fontFamily="Georgia, serif">
                26 Oct Loop Route
              </text>
              <circle cx="23" cy="48" r="5" fill="#7A1D34" stroke="#FAF0DC" strokeWidth="1.2" />
              <text x="43" y="51" fill="#4A2B29" fontSize="9" fontFamily="Georgia, serif">
                Tap any stop to view
              </text>
            </g>
          </svg>
        </div>

        {/* RIGHT (Desktop) / BELOW (Mobile): Animated Miniature Scrapbook Postcard Panel */}
        <div className="flex flex-col justify-between rounded-xl border border-[#8E6548]/38 bg-gradient-to-b from-[#FCF4E4] via-[#F7EAD2] to-[#EFE0C3] p-4 sm:p-5 shadow-[0_14px_32px_-18px_rgba(44,14,20,0.42)]">
          {/* Chronological 6-Stop Selector Strip */}
          <div
            className="flex items-center justify-between gap-1 pb-3 mb-3 border-b border-[#8C5B46]/24"
            role="tablist"
            aria-label="Choose a destination postcard"
          >
            {FIRST_DATE_STOPS.map((stop) => {
              const selected = stop.index === journey.stopIndex;
              return (
                <button
                  key={stop.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-pet-context="first-date-stop"
                  data-pet-target={stop.id}
                  onClick={() => jumpToStop(stop.index)}
                  title={`Stop ${stop.stopNumber}: ${stop.postcardHeading}`}
                  className={`min-h-[42px] sm:min-h-[38px] flex-1 px-1.5 rounded-md text-xs font-serif tabular-nums transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337] ${
                    selected
                      ? 'bg-[#541524] text-[#FAF0DE] font-semibold shadow-sm'
                      : 'bg-[#EDE0C6]/80 text-[#664137] hover:bg-[#E4D1B0] hover:text-[#4F1523]'
                  }`}
                >
                  {stop.stopNumber}
                </button>
              );
            })}
          </div>

          {/* Active Animated Destination Postcard (Visible for exact 10,000 ms during DWELL) */}
          <div
            className="relative flex-1 flex flex-col justify-center min-h-[340px] overflow-hidden touch-pan-y select-none"
            {...stopSwipe.handlers}
          >
            <div
              style={{
                transform: `translate3d(${stopSwipe.dragOffset}px, 0, 0)`,
                opacity: stopSwipe.isSwiping
                  ? Math.max(0.75, 1 - Math.abs(stopSwipe.dragOffset) / 480)
                  : 1,
                transition: stopSwipe.isSwiping
                  ? 'none'
                  : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out',
              }}
            >
            <AnimatePresence mode="wait">
              {showPostcard ? (
                <motion.article
                  key={`postcard-${activeStop.id}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                  aria-live="polite"
                  className="relative rounded-lg border border-[#A57A57]/45 bg-[#FFF9EE] p-3.5 sm:p-4 shadow-[0_10px_24px_-14px_rgba(48,15,24,0.45)] space-y-3"
                >
                  {/* Top Postcard Header: Stop Index + Postage Stamp */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-[10px] tracking-[0.2em] uppercase text-[#8A4455] font-medium">
                        Stop {activeStop.stopNumber} of 06 · 26 October
                      </p>
                      <h4 className="font-display text-xl sm:text-2xl text-[#4E1422] leading-snug">
                        {activeStop.postcardHeading}
                      </h4>
                      <p className="text-xs text-[#6E4D40] leading-snug">
                        {activeStop.addressOrSubtitle}
                      </p>
                    </div>
                    <VintagePostageStampSvg
                      dateText="26 OCT"
                      subtitle={`#${activeStop.stopNumber}`}
                      className="w-11 h-13 shrink-0 opacity-90"
                    />
                  </div>

                  {/* Actual Uploaded Photograph in Vintage Border (Clickable -> Lightbox) */}
                  <button
                    type="button"
                    onClick={() => {
                      if (stopSwipe.shouldSuppressClick()) return;
                      onOpenLightbox(
                        FIRST_DATE_LIGHTBOX_SLIDES,
                        getLightboxSlideIndexForStop(activeStop.index)
                      );
                    }}
                    aria-label={`View full photograph for ${activeStop.postcardHeading}`}
                    className="group relative w-full rounded-md border border-[#C6A27E]/60 bg-[#F5E7CE] p-1.5 shadow-inner overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337]"
                  >
                    <div className="relative w-full h-[185px] sm:h-[205px] rounded-[4px] overflow-hidden bg-[#241317]/6 flex items-center justify-center">
                      <img
                        src={activeStop.displayPhotoUrl ?? activeStop.photoUrl}
                        alt={activeStop.photoAlt}
                        referrerPolicy="no-referrer"
                        loading="eager"
                        decoding="async"
                        draggable={false}
                        className={`w-full h-full block transition-transform duration-500 group-hover:scale-[1.03] ${
                          activeStop.photoAspect === 'envelope-cutout'
                            ? 'object-contain p-2 drop-shadow-[0_10px_16px_rgba(45,14,22,0.34)]'
                            : 'object-contain'
                        }`}
                      />
                      <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#240D13]/82 border border-[#E4C285]/60 text-[#FAF0DE] flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </button>

                  {/* Exact Required Caption + Destination Decorative Sticker */}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-display italic text-base sm:text-[17px] text-[#4E1422] leading-snug">
                        “{activeStop.caption}”
                      </p>
                      <p className="font-hand text-base text-[#7A4448] leading-tight">
                        {activeStop.handwrittenNote}
                      </p>
                    </div>
                    <DestinationStickerSvg
                      kind={activeStop.sticker}
                      className="w-11 h-11 shrink-0"
                    />
                  </div>

                  {/* Subtle 10-Second Dwell Indicator */}
                  {!reducedMotion && (
                    <div className="pt-2 border-t border-[#9A7452]/20 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#7D5645] tabular-nums">
                        <span>
                          {isPaused ? 'Paused at destination' : 'Resting at this memory'}
                        </span>
                        <span>{remainingSec}s</span>
                      </div>
                      <div className="w-full h-1 rounded-full bg-[#E5D2B4] overflow-hidden">
                        <div
                          className="h-full bg-[#7A2337] transition-none"
                          style={{ width: `${dwellPct.toFixed(1)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </motion.article>
              ) : (
                <motion.div
                  key="en-route-card"
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  className="rounded-lg border border-dashed border-[#9A6F55]/45 bg-[#FAF2E1]/85 p-5 text-center space-y-3"
                >
                  <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#7A2337]/12 text-[#7A2337] mx-auto">
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] tracking-[0.2em] uppercase text-[#8A4455]">
                      Walking Along Bengaluru
                    </p>
                    <p className="font-display text-xl text-[#4E1422]">
                      Heading to{' '}
                      {
                        FIRST_DATE_STOPS[
                          BENGALURU_ROUTE_LEGS[journey.stopIndex]?.toStop ?? 0
                        ]?.postcardHeading
                      }
                    </p>
                    <p className="font-hand text-lg text-[#744844]">
                      following the road together...
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </div>

          {/* Static Accessible Route Order Summary (Always Readable, Especially for Reduced Motion) */}
          <div className="pt-3 mt-3 border-t border-[#8C5B46]/24 flex items-center justify-between gap-2 text-xs text-[#6B483D]">
            <span>
              {reducedMotion
                ? 'Reduced motion active · select any stop above'
                : 'Click any photo to open full screen'}
            </span>
            <span className="font-serif tabular-nums text-[#541524] font-medium">
              {activeStop.stopNumber} / 06
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
