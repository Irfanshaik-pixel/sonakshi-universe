import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useOptionalPetWorld } from '../../context/PetWorldContext';

interface SarjapurRouteAnimationProps {
  /** Only run the animation loop when this page is actively visible */
  active?: boolean;
}

interface Point {
  x: number;
  y: number;
}

// Cubic Bézier coordinates for the stylised illustrative route (not a literal GPS map)
// Outbound: REVA University (left) -> Sarjapur (right) along upper curve
const OUT_P0: Point = { x: 66, y: 120 };
const OUT_P1: Point = { x: 148, y: 42 };
const OUT_P2: Point = { x: 268, y: 38 };
const OUT_P3: Point = { x: 354, y: 86 };

// Return: Sarjapur (right) -> REVA University (left) along lower curve
const RET_P0: Point = { x: 354, y: 94 };
const RET_P1: Point = { x: 274, y: 158 };
const RET_P2: Point = { x: 152, y: 162 };
const RET_P3: Point = { x: 66, y: 128 };

const OUTBOUND_PATH_D = `M ${OUT_P0.x} ${OUT_P0.y} C ${OUT_P1.x} ${OUT_P1.y}, ${OUT_P2.x} ${OUT_P2.y}, ${OUT_P3.x} ${OUT_P3.y}`;
const RETURN_PATH_D = `M ${RET_P0.x} ${RET_P0.y} C ${RET_P1.x} ${RET_P1.y}, ${RET_P2.x} ${RET_P2.y}, ${RET_P3.x} ${RET_P3.y}`;

function evalCubicBezier(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function evalCubicTangentAngle(p0: Point, p1: Point, p2: Point, p3: Point, t: number): number {
  const u = 1 - t;
  const dx =
    3 * u * u * (p1.x - p0.x) +
    6 * u * t * (p2.x - p1.x) +
    3 * t * t * (p3.x - p2.x);
  const dy =
    3 * u * u * (p1.y - p0.y) +
    6 * u * t * (p2.y - p1.y) +
    3 * t * t * (p3.y - p2.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

function easeInOutSine(t: number): number {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

// Total smooth loop duration in milliseconds (12s for restrained, unhurried pacing)
const CYCLE_MS = 12000;

interface AnimationSnapshot {
  outboundProgress: number; // 0..1
  returnProgress: number; // 0..1
  bikeX: number;
  bikeY: number;
  bikeAngle: number; // degrees
  facingLeft: boolean;
  rainOpacity: number; // 0..1
  rainShift: number; // 0..1 cyclic drizzle offset
  sarjapurStamped: boolean;
  completedStamped: boolean;
  phaseLabel: string;
}

function computeSnapshot(elapsedMs: number): AnimationSnapshot {
  const ms = ((elapsedMs % CYCLE_MS) + CYCLE_MS) % CYCLE_MS;
  const rainShift = (ms % 950) / 950;

  // 1. 0..950ms: Motorcycle waits beside REVA starting marker
  if (ms < 950) {
    return {
      outboundProgress: 0,
      returnProgress: 0,
      bikeX: OUT_P0.x,
      bikeY: OUT_P0.y,
      bikeAngle: -8,
      facingLeft: false,
      rainOpacity: 0.15,
      rainShift,
      sarjapurStamped: false,
      completedStamped: false,
      phaseLabel: 'DEPARTING REVA UNIVERSITY',
    };
  }

  // 2 & 3 & 4. 950..4550ms: Outbound line draws & two-rider motorcycle travels to Sarjapur in rain
  if (ms < 4550) {
    const rawT = (ms - 950) / 3600;
    const t = easeInOutSine(rawT);
    const pt = evalCubicBezier(OUT_P0, OUT_P1, OUT_P2, OUT_P3, t);
    const angle = evalCubicTangentAngle(OUT_P0, OUT_P1, OUT_P2, OUT_P3, t);
    const rainOpacity = Math.min(1, 0.2 + rawT * 1.15);
    return {
      outboundProgress: t,
      returnProgress: 0,
      bikeX: pt.x,
      bikeY: pt.y,
      bikeAngle: Math.max(-24, Math.min(24, angle)),
      facingLeft: false,
      rainOpacity,
      rainShift,
      sarjapurStamped: false,
      completedStamped: false,
      phaseLabel: 'THROUGH COLD WEATHER & RAIN',
    };
  }

  // 5 & 6. 4550..5950ms: Arrived at Sarjapur — "SARJAPUR REACHED" stamp appears
  if (ms < 5950) {
    return {
      outboundProgress: 1,
      returnProgress: 0,
      bikeX: OUT_P3.x,
      bikeY: OUT_P3.y,
      bikeAngle: 4,
      facingLeft: false,
      rainOpacity: 0.9,
      rainShift,
      sarjapurStamped: true,
      completedStamped: false,
      phaseLabel: 'SARJAPUR REACHED',
    };
  }

  // 7 & 8. 5950..9550ms: Return line draws & two-rider motorcycle rides back to REVA
  if (ms < 9550) {
    const rawT = (ms - 5950) / 3600;
    const t = easeInOutSine(rawT);
    const pt = evalCubicBezier(RET_P0, RET_P1, RET_P2, RET_P3, t);
    const tangent = evalCubicTangentAngle(RET_P0, RET_P1, RET_P2, RET_P3, t);
    // Since motorcycle SVG faces left via scale(-1, 1), adjust angle relative to 180deg
    let relAngle = tangent - 180;
    if (relAngle < -180) relAngle += 360;
    if (relAngle > 180) relAngle -= 360;
    const clampedTilt = Math.max(-22, Math.min(22, -relAngle));
    return {
      outboundProgress: 1,
      returnProgress: t,
      bikeX: pt.x,
      bikeY: pt.y,
      bikeAngle: clampedTilt,
      facingLeft: true,
      rainOpacity: Math.max(0.3, 1 - rawT * 0.45),
      rainShift,
      sarjapurStamped: true,
      completedStamped: false,
      phaseLabel: 'RETURNING TO REVA UNIVERSITY',
    };
  }

  // 9. 9550..12000ms: Back at REVA — "JOURNEY COMPLETED" indicator shines
  return {
    outboundProgress: 1,
    returnProgress: 1,
    bikeX: RET_P3.x,
    bikeY: RET_P3.y,
    bikeAngle: 0,
    facingLeft: true,
    rainOpacity: 0.35,
    rainShift,
    sarjapurStamped: true,
    completedStamped: true,
    phaseLabel: 'JOURNEY COMPLETED · ~45 KM',
  };
}

const STATIC_REDUCED_SNAPSHOT: AnimationSnapshot = {
  outboundProgress: 1,
  returnProgress: 1,
  bikeX: 210,
  bikeY: 60,
  bikeAngle: -2,
  facingLeft: false,
  rainOpacity: 0.8,
  rainShift: 0.25,
  sarjapurStamped: true,
  completedStamped: true,
  phaseLabel: 'APPROX. 45 KM · THERE AND BACK',
};

/**
 * Signature animated travel-journal route illustration for Chapter VI.
 * Shows REVA UNIVERSITY -> SARJAPUR -> REVA UNIVERSITY with a single hand-drawn
 * motorcycle carrying TWO helmeted riders (Irfan & Shahul), rain clouds/raindrops,
 * animated dotted outbound & return trails, and vintage destination/completion stamps.
 * Falls back to a crisp static illustration when prefers-reduced-motion is enabled.
 */
export function SarjapurRouteAnimation({ active = true }: SarjapurRouteAnimationProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const petWorld = useOptionalPetWorld();
  const reportSarjapurRoutePhase = petWorld?.reportSarjapurRoutePhase;
  const [snap, setSnap] = useState<AnimationSnapshot>(() =>
    prefersReducedMotion ? STATIC_REDUCED_SNAPSHOT : computeSnapshot(0)
  );
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    reportSarjapurRoutePhase?.(active, snap.phaseLabel);
  }, [active, reportSarjapurRoutePhase, snap.phaseLabel]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setSnap(STATIC_REDUCED_SNAPSHOT);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const tick = (now: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = now;
      }
      const elapsed = now - startTimeRef.current;
      setSnap(computeSnapshot(elapsed));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [active, prefersReducedMotion]);

  const outLen = 340;
  const retLen = 340;
  const outDashOffset = outLen * (1 - snap.outboundProgress);
  const retDashOffset = retLen * (1 - snap.returnProgress);

  return (
    <div
      data-pet-landmark="sarjapur-route"
      className="w-full max-w-[424px] mx-auto rounded-[10px] border border-[#9E7840]/45 bg-gradient-to-b from-[#FAF0DD]/92 via-[#F3E5CA]/92 to-[#EAD7B6]/92 shadow-[inset_0_1px_0_rgba(255,250,240,0.75),0_10px_24px_-16px_rgba(38,16,22,0.45)] px-3 py-2.5"
    >
      {/* Top Route Strip Header */}
      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#9A743B]/24">
        <p className="text-[9.5px] tracking-[0.2em] uppercase font-semibold text-[#541524] truncate">
          REVA → SARJAPUR → REVA
        </p>
        <p className="text-[8.5px] tracking-[0.16em] uppercase text-[#7E5B32] shrink-0 tabular-nums">
          APPROX. 45 KM · THERE AND BACK
        </p>
      </div>

      {/* Responsive Animated Travel-Journal Route SVG */}
      <div className="relative w-full pt-1">
        <svg
          viewBox="0 0 420 182"
          fill="none"
          role="img"
          aria-label="Animated travel route from REVA University to Sarjapur and back with two helmeted riders on one motorcycle travelling through rain"
          className="w-full h-auto block overflow-visible"
        >
          <defs>
            <radialGradient id="routeAmberGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#E6AE54" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E6AE54" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="headlightCone" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#F0BE69" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#F0BE69" stopOpacity="0" />
            </linearGradient>
            {/* Masks so the dotted strokes reveal progressively */}
            <mask id="outboundRevealMask">
              <path
                d={OUTBOUND_PATH_D}
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={outLen}
                strokeDashoffset={outDashOffset}
              />
            </mask>
            <mask id="returnRevealMask">
              <path
                d={RETURN_PATH_D}
                stroke="white"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={retLen}
                strokeDashoffset={retDashOffset}
              />
            </mask>
          </defs>

          {/* Subtle Vintage Parchment Compass Rose in Lower-Center Open Space */}
          <g transform="translate(210 105)" opacity="0.22">
            <circle cx="0" cy="0" r="14" stroke="#8C6736" strokeWidth="0.7" strokeDasharray="2 2.5" />
            <path d="M0 -17 V17 M-17 0 H17" stroke="#8C6736" strokeWidth="0.7" />
            <path d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z" fill="#8C6736" />
          </g>

          {/* Subtle Rain Clouds & Animated Raindrops Appearing Along the Ride */}
          <g style={{ opacity: snap.rainOpacity, transition: 'opacity 320ms ease' }}>
            {/* Cloud 1 — Upper Left-Center */}
            <g transform="translate(132 10)">
              <path
                d="M9 17 H30 C33.5 17, 36 14.7, 36 11.7 C36 9, 33.9 6.8, 31.2 6.6 C30.3 3.2, 27 1, 23 1 C18.8 1, 15.5 3.6, 14.8 7.2 C14.1 7, 13.5 6.9, 12.8 6.9 C9 6.9, 6 9.6, 6 12.9 C6 15.3, 7.3 17, 9 17 Z"
                fill="#393346"
                fillOpacity="0.14"
                stroke="#4D4359"
                strokeWidth="1.15"
              />
              {[0, 1, 2].map((i) => {
                const offset = ((snap.rainShift + i * 0.33) % 1) * 14;
                const x = 13 + i * 8 - offset * 0.25;
                const y = 20 + offset;
                return (
                  <line
                    key={`c1-${i}`}
                    x1={x}
                    y1={y}
                    x2={x - 2}
                    y2={y + 4.8}
                    stroke="#6B5A6E"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    strokeOpacity={Math.sin(((snap.rainShift + i * 0.33) % 1) * Math.PI)}
                  />
                );
              })}
            </g>

            {/* Cloud 2 — Upper Right-Center */}
            <g transform="translate(248 6)">
              <path
                d="M8 16 H27 C30.2 16, 32.5 13.9, 32.5 11.2 C32.5 8.7, 30.6 6.7, 28.1 6.5 C27.2 3.5, 24.3 1.5, 20.6 1.5 C16.9 1.5, 13.9 3.9, 13.2 7.1 C12.6 6.9, 12 6.8, 11.4 6.8 C8 6.8, 5.4 9.2, 5.4 12.1 C5.4 14.3, 6.5 16, 8 16 Z"
                fill="#393346"
                fillOpacity="0.14"
                stroke="#4D4359"
                strokeWidth="1.15"
              />
              {[0, 1, 2].map((i) => {
                const offset = ((snap.rainShift + 0.5 + i * 0.33) % 1) * 14;
                const x = 11 + i * 7.5 - offset * 0.25;
                const y = 19 + offset;
                return (
                  <line
                    key={`c2-${i}`}
                    x1={x}
                    y1={y}
                    x2={x - 2}
                    y2={y + 4.8}
                    stroke="#8E6837"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    strokeOpacity={Math.sin(((snap.rainShift + 0.5 + i * 0.33) % 1) * Math.PI)}
                  />
                );
              })}
            </g>
          </g>

          {/* Faint Guide Arcs Underlay so Route Shape Reads Immediately */}
          <path
            d={OUTBOUND_PATH_D}
            stroke="#9A743B"
            strokeWidth="1.2"
            strokeOpacity="0.18"
            strokeDasharray="3 4"
            strokeLinecap="round"
          />
          <path
            d={RETURN_PATH_D}
            stroke="#6E1F32"
            strokeWidth="1.15"
            strokeOpacity="0.15"
            strokeDasharray="3 4"
            strokeLinecap="round"
          />

          {/* Active Animated Outbound Dotted Route Line (REVA -> SARJAPUR) */}
          <path
            d={OUTBOUND_PATH_D}
            stroke="#A17230"
            strokeWidth="2.1"
            strokeDasharray="4.5 4"
            strokeLinecap="round"
            mask="url(#outboundRevealMask)"
          />

          {/* Active Animated Return Dotted Route Line (SARJAPUR -> REVA) */}
          <path
            d={RETURN_PATH_D}
            stroke="#722034"
            strokeWidth="2.1"
            strokeDasharray="4.5 4"
            strokeLinecap="round"
            mask="url(#returnRevealMask)"
          />

          {/* START / RETURN PIN: REVA UNIVERSITY */}
          <g transform="translate(58 124)">
            <circle cx="0" cy="0" r="14" fill="url(#routeAmberGlow)" />
            <path
              d="M0 -18 C-5.4 -18, -9.2 -13.9, -9.2 -8.6 C-9.2 -2.4, 0 5.2, 0 5.2 C0 5.2, 9.2 -2.4, 9.2 -8.6 C9.2 -13.9, 5.4 -18, 0 -18 Z"
              fill="#541524"
              stroke="#E2BC7A"
              strokeWidth="1.35"
            />
            <circle cx="0" cy="-9" r="3" fill="#FAF0DE" />
            <text
              x="0"
              y="18"
              textAnchor="middle"
              fill="#491622"
              fontSize="7.4"
              fontWeight="700"
              letterSpacing="1.1"
            >
              REVA
            </text>
            <text
              x="0"
              y="26.5"
              textAnchor="middle"
              fill="#7A5A34"
              fontSize="6.4"
              fontWeight="600"
              letterSpacing="1"
            >
              UNIVERSITY
            </text>
            <text
              x="0"
              y="34.5"
              textAnchor="middle"
              fill="#8D6838"
              fontSize="5.8"
              letterSpacing="1.1"
            >
              START · RETURN
            </text>
          </g>

          {/* DESTINATION PIN: SARJAPUR */}
          <g transform="translate(362 90)">
            <circle cx="0" cy="0" r="15" fill="url(#routeAmberGlow)" />
            <path
              d="M0 -18 C-5.4 -18, -9.2 -13.9, -9.2 -8.6 C-9.2 -2.4, 0 5.2, 0 5.2 C0 5.2, 9.2 -2.4, 9.2 -8.6 C9.2 -13.9, 5.4 -18, 0 -18 Z"
              fill="#A17230"
              stroke="#491622"
              strokeWidth="1.25"
            />
            <circle cx="0" cy="-9" r="3" fill="#FAF0DE" />
            <text
              x="0"
              y="18"
              textAnchor="middle"
              fill="#491622"
              fontSize="7.5"
              fontWeight="700"
              letterSpacing="1.15"
            >
              SARJAPUR
            </text>
            <text
              x="0"
              y="26.5"
              textAnchor="middle"
              fill="#7A5A34"
              fontSize="5.9"
              letterSpacing="1.1"
            >
              DESTINATION
            </text>
          </g>

          {/* DESTINATION STAMP: "SARJAPUR REACHED" (Appears on arrival at Sarjapur) */}
          <g
            transform="translate(328 24) rotate(7)"
            style={{
              opacity: snap.sarjapurStamped ? 1 : 0,
              transition: 'opacity 380ms ease',
            }}
          >
            <rect
              x="-44"
              y="-12"
              width="88"
              height="24"
              rx="4"
              fill="#FBF1DD"
              fillOpacity="0.94"
              stroke="#7A2236"
              strokeWidth="1.2"
            />
            <rect
              x="-41.5"
              y="-9.5"
              width="83"
              height="19"
              rx="2.5"
              stroke="#B28441"
              strokeWidth="0.7"
              strokeDasharray="2 1.8"
            />
            <text
              x="0"
              y="2.5"
              textAnchor="middle"
              fill="#621829"
              fontSize="6.7"
              fontWeight="700"
              letterSpacing="1.2"
            >
              SARJAPUR REACHED
            </text>
          </g>

          {/* COMPLETION STAMP: "JOURNEY COMPLETED" (Appears upon return to REVA) */}
          <g
            transform="translate(212 162)"
            style={{
              opacity: snap.completedStamped ? 1 : 0,
              transition: 'opacity 420ms ease',
            }}
          >
            <rect
              x="-68"
              y="-11"
              width="136"
              height="22"
              rx="11"
              fill="#541524"
              fillOpacity="0.94"
              stroke="#DFB874"
              strokeWidth="1"
            />
            <text
              x="0"
              y="2.6"
              textAnchor="middle"
              fill="#FAF0DE"
              fontSize="6.8"
              fontWeight="600"
              letterSpacing="1.6"
            >
              ★ JOURNEY COMPLETED ★
            </text>
          </g>

          {/* SINGLE HAND-DRAWN MOTORCYCLE WITH EXACTLY TWO HELMETED RIDERS (IRFAN & SHAHUL) */}
          <g
            transform={`translate(${snap.bikeX.toFixed(1)} ${(snap.bikeY - 12).toFixed(1)}) scale(${
              snap.facingLeft ? -1 : 1
            }, 1) rotate(${snap.bikeAngle.toFixed(1)})`}
          >
            {/* Warm amber headlight beam */}
            <polygon points="15,-2 34,-9 34,4" fill="url(#headlightCone)" />

            {/* Soft ground shadow */}
            <ellipse cx="0" cy="11.5" rx="16" ry="2.6" fill="#2A161C" fillOpacity="0.2" />

            {/* Rear wheel */}
            <circle cx="-11" cy="6.5" r="5.2" fill="#EFE0C6" stroke="#241C28" strokeWidth="1.5" />
            <circle cx="-11" cy="6.5" r="1.5" fill="#9E7234" />
            {/* Front wheel */}
            <circle cx="11.5" cy="6.5" r="5.2" fill="#EFE0C6" stroke="#241C28" strokeWidth="1.5" />
            <circle cx="11.5" cy="6.5" r="1.5" fill="#9E7234" />

            {/* Motorcycle frame, swingarm, fork & exhaust */}
            <path
              d="M-11 6.5 L-2 0.5 L8 0.5 L11.5 6.5 M-2 0.5 L3 6.5 L10 4.5"
              stroke="#241C28"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M-14 4.5 H-6" stroke="#6E5A4C" strokeWidth="1.35" strokeLinecap="round" />

            {/* Burgundy fuel tank with gold trim & dual seat */}
            <path
              d="M1 -1.5 C4.5 -4, 9.5 -3.6, 10.6 -0.2 L2 0.8 Z"
              fill="#6E1F32"
              stroke="#241C28"
              strokeWidth="1"
            />
            <path d="M-10.5 -0.8 H1.5" stroke="#3A2830" strokeWidth="2.4" strokeLinecap="round" />

            {/* Handlebars & headlight */}
            <path d="M8.5 -0.5 L11 -6 L13.5 -5.4" stroke="#241C28" strokeWidth="1.35" strokeLinecap="round" />
            <circle cx="13.8" cy="-2" r="2" fill="#EBB45A" stroke="#241C28" strokeWidth="0.85" />

            {/* RIDER 1 (FRONT — IRFAN) WITH HELMET */}
            <g>
              {/* Torso & arms holding handlebars */}
              <path
                d="M2.5 -7.5 L5.5 -2.2 L11 -4.8"
                stroke="#241C28"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Leg on footpeg */}
              <path
                d="M2 -1.2 L5.8 2.2 L4.2 6"
                stroke="#2D2330"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Helmet with visor */}
              <circle cx="4" cy="-11.5" r="3.4" fill="#6E1F32" stroke="#241C28" strokeWidth="1.05" />
              <path d="M5.4 -12.2 H7.5" stroke="#FAF0DE" strokeWidth="1.15" strokeLinecap="round" />
            </g>

            {/* RIDER 2 (PILLION — SHAHUL) SEATED BEHIND ON SAME MOTORCYCLE WITH HELMET */}
            <g>
              {/* Torso & arm holding front rider */}
              <path
                d="M-6.2 -6.8 L-2.6 -2.2 L2.5 -3.2"
                stroke="#372C3E"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Leg on rear footpeg */}
              <path
                d="M-6.5 -0.8 L-3 2.8 L-4.8 6.2"
                stroke="#372C3E"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Second Rider Helmet with gold-tinted visor */}
              <circle cx="-5.4" cy="-10.8" r="3.3" fill="#2C2838" stroke="#241C28" strokeWidth="1.05" />
              <path d="M-3.9 -11.5 H-2" stroke="#E4C17E" strokeWidth="1.1" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </div>

      {/* Subtle Bottom Route Status Caption */}
      <div className="pt-1 border-t border-[#9A743B]/20 flex items-center justify-between gap-2 text-[8.5px] tracking-[0.16em] uppercase text-[#6E4D36]">
        <span>IRFAN &amp; SHAHUL · TWO RIDERS</span>
        <span className="text-[#541524] font-medium truncate">{snap.phaseLabel}</span>
      </div>
    </div>
  );
}
