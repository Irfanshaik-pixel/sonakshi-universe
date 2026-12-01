import { useId } from 'react';
import { motion } from 'motion/react';

/**
 * Hand-drawn 2D Crescent Moon & Drifting Storybook Clouds
 */
export function CrescentMoonSvg({ size = 112 }: { size?: number }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`moonHalo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF4DB" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#E6C79C" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#E6C79C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`moonFace-${uid}`} x1="28" y1="20" x2="88" y2="96">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="55%" stopColor="#F4E2C3" />
          <stop offset="100%" stopColor="#DFBA86" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill={`url(#moonHalo-${uid})`} />
      <path
        d="M72 24 C50 28, 36 46, 40 68 C44 87, 62 99, 82 95 C64 104, 41 96, 31 78 C21 60, 27 36, 46 26 C55 21, 64 21, 72 24 Z"
        fill={`url(#moonFace-${uid})`}
        stroke="#FFF6E5"
        strokeOpacity="0.6"
        strokeWidth="0.9"
      />
      {/* Tiny companion star inside crescent curve */}
      <path
        d="M74 49 L76 54 L81 56 L76 58 L74 63 L72 58 L67 56 L72 54 Z"
        fill="#FFF5DE"
        opacity="0.9"
      />
    </svg>
  );
}

export function StorybookCloudSvg({
  width = 220,
  tone = 'lavender',
  className = '',
}: {
  width?: number;
  tone?: 'lavender' | 'plum' | 'blush';
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const stops =
    tone === 'blush'
      ? ['#3A1E3B', '#25122D']
      : tone === 'plum'
      ? ['#2A1537', '#180B22']
      : ['#311B45', '#1C0E2B'];

  return (
    <svg
      width={width}
      height={width * 0.4}
      viewBox="0 0 220 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`cloud-${uid}`} x1="110" y1="8" x2="110" y2="82">
          <stop offset="0%" stopColor={stops[0]} stopOpacity="0.88" />
          <stop offset="100%" stopColor={stops[1]} stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path
        d="M24 68 C10 68, 8 52, 22 48 C24 32, 42 26, 56 34 C66 16, 94 12, 112 24 C128 14, 154 20, 162 36 C178 34, 198 42, 198 56 C210 60, 206 72, 190 72 L30 72 C26 72, 24 70, 24 68 Z"
        fill={`url(#cloud-${uid})`}
        stroke="#CBB6E8"
        strokeOpacity="0.18"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Glowing 4-point illustrated storybook star
 */
export function GlowingStarSvg({
  size = 28,
  color = '#FFF4DA',
  glowColor = 'rgba(230, 199, 156, 0.85)',
  className = '',
}: {
  size?: number;
  color?: string;
  glowColor?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}
      aria-hidden="true"
    >
      <path
        d="M20 3 C21.2 13.8, 26.2 18.8, 37 20 C26.2 21.2, 21.2 26.2, 20 37 C18.8 26.2, 13.8 21.2, 3 20 C13.8 18.8, 18.8 13.8, 20 3 Z"
        fill={color}
      />
      <circle cx="20" cy="20" r="3.2" fill="#FFFFFF" opacity="0.95" />
    </svg>
  );
}

/**
 * Illustrated 2D Cricket Night Pitch Diorama:
 * Wooden stumps, soft twilight meadow hills, floodlit sky-blue arc, and animated ball trail.
 */
export function CricketNightPitchSvg({
  ballTapped,
  reducedMotion,
}: {
  ballTapped: boolean;
  reducedMotion: boolean;
}) {
  return (
    <svg
      viewBox="0 0 520 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pitchSky" x1="260" y1="0" x2="260" y2="270">
          <stop offset="0%" stopColor="#12091D" />
          <stop offset="52%" stopColor="#1F1634" />
          <stop offset="100%" stopColor="#262847" />
        </linearGradient>
        <radialGradient id="pitchGlow" cx="50%" cy="76%" r="55%">
          <stop offset="0%" stopColor="#B8D8EE" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#CBB6E8" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#140A1E" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pitchTurf" x1="260" y1="220" x2="260" y2="320">
          <stop offset="0%" stopColor="#24313D" />
          <stop offset="100%" stopColor="#141824" />
        </linearGradient>
      </defs>

      {/* Backdrop Night Sky */}
      <rect width="520" height="320" rx="18" fill="url(#pitchSky)" />
      <rect width="520" height="320" rx="18" fill="url(#pitchGlow)" />

      {/* Distant illustrated stadium lanterns & twinkling sky stars */}
      {[
        [64, 52],
        [135, 36],
        [205, 68],
        [312, 42],
        [398, 56],
        [458, 34],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={idx % 2 === 0 ? 2 : 1.3}
          fill={idx % 2 === 0 ? '#B8D8EE' : '#E6C79C'}
          opacity="0.78"
        />
      ))}

      {/* Soft rolling horizon hills */}
      <path
        d="M0 245 Q130 205 265 232 T520 220 L520 320 L0 320 Z"
        fill="#1B2133"
      />
      <path
        d="M0 264 Q190 238 350 258 T520 248 L520 320 L0 320 Z"
        fill="url(#pitchTurf)"
      />

      {/* Matchday crease line */}
      <line x1="150" y1="274" x2="370" y2="274" stroke="#B8D8EE" strokeOpacity="0.35" strokeWidth="1.4" />
      <line x1="205" y1="264" x2="205" y2="284" stroke="#B8D8EE" strokeOpacity="0.28" strokeWidth="1.2" />
      <line x1="315" y1="264" x2="315" y2="284" stroke="#B8D8EE" strokeOpacity="0.28" strokeWidth="1.2" />

      {/* Three illustrated wooden stumps & champagne bails */}
      <g>
        <rect x="242" y="178" width="6" height="94" rx="2.5" fill="#E6C79C" />
        <rect x="257" y="178" width="6" height="94" rx="2.5" fill="#DFBA86" />
        <rect x="272" y="178" width="6" height="94" rx="2.5" fill="#E6C79C" />
        {/* Bails */}
        <motion.g
          animate={
            ballTapped && !reducedMotion
              ? { y: [-2, -16, -4], rotate: [0, -14, 0] }
              : { y: 0, rotate: 0 }
          }
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          <rect x="242" y="173" width="17" height="4" rx="2" fill="#FFF3DC" />
          <rect x="261" y="173" width="17" height="4" rx="2" fill="#FFF3DC" />
        </motion.g>
      </g>

      {/* Hand-drawn cricket bat resting beside crease */}
      <g transform="translate(186 196) rotate(-18)">
        <rect x="8" y="-22" width="4.5" height="24" rx="2" fill="#CBB6E8" />
        <path
          d="M2 2 L19 2 L20 56 C20 62, 15 66, 10.5 66 C6 66, 1 62, 1 56 Z"
          fill="#F4E2C3"
          stroke="#C99D66"
          strokeWidth="1.2"
        />
        <line x1="10.5" y1="4" x2="10.5" y2="56" stroke="#C99D66" strokeOpacity="0.45" strokeWidth="1" />
      </g>

      {/* Golden trajectory arc of a soaring six */}
      <motion.path
        d="M92 238 Q265 44 432 104"
        stroke="#E6C79C"
        strokeOpacity={ballTapped ? 0.85 : 0.38}
        strokeWidth="1.6"
        strokeDasharray="5 6"
        fill="none"
        initial={false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2 }}
      />

      {/* Illustrated stitched leather cricket ball */}
      <motion.g
        animate={
          ballTapped && !reducedMotion
            ? {
                x: [0, -18, 22, 0],
                y: [0, -28, -12, 0],
                rotate: [0, 180, 360],
              }
            : { x: 0, y: 0, rotate: 0 }
        }
        transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: '372px 92px' }}
      >
        <circle cx="372" cy="92" r="14" fill="#B64B63" stroke="#F7D8E1" strokeOpacity="0.5" strokeWidth="1.2" />
        <path
          d="M362 84 Q372 92 382 100"
          stroke="#FFF4DF"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
      </motion.g>

      {/* Tiny twilight peonies framing the boundary */}
      <circle cx="52" cy="274" r="10" fill="#F2B8C6" fillOpacity="0.72" />
      <circle cx="64" cy="280" r="7" fill="#CBB6E8" fillOpacity="0.65" />
      <circle cx="468" cy="268" r="9" fill="#F2B8C6" fillOpacity="0.68" />
    </svg>
  );
}

/**
 * Illustrated 2D Botanical Vine Divider
 */
export function BotanicalVineDividerSvg() {
  return (
    <svg
      viewBox="0 0 600 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-md mx-auto h-9 opacity-75"
      aria-hidden="true"
    >
      <path
        d="M24 18 Q160 6 300 18 T576 18"
        stroke="#E6C79C"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <path d="M180 14 C188 6, 198 8, 194 16 C188 18, 182 16, 180 14 Z" fill="#CBB6E8" fillOpacity="0.55" />
      <path d="M418 22 C410 30, 400 28, 404 20 C410 18, 416 20, 418 22 Z" fill="#F2B8C6" fillOpacity="0.55" />
      <circle cx="300" cy="18" r="4" fill="#E6C79C" />
      <circle cx="300" cy="18" r="8" stroke="#E6C79C" strokeOpacity="0.35" strokeWidth="0.8" />
    </svg>
  );
}

/**
 * Small 2D Emblem Icon for Constellation Memory Stars
 */
export function MemoryEmblemSvg({
  kind,
  color,
}: {
  kind: 'cricket' | 'peonies' | 'palette' | 'chocolate' | 'cinema';
  color: string;
}) {
  if (kind === 'cricket') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <circle cx="24" cy="14" r="6" stroke={color} strokeWidth="1.6" />
        <path d="M20 10 L28 18" stroke={color} strokeWidth="1.2" strokeDasharray="2 2" />
        <path d="M10 31 L22 19" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'peonies') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="5" fill={color} fillOpacity="0.35" stroke={color} strokeWidth="1.4" />
        <path
          d="M20 8 C26 12, 26 17, 20 18 C14 17, 14 12, 20 8 Z M32 20 C28 26, 23 26, 22 20 C23 14, 28 14, 32 20 Z M20 32 C14 28, 14 23, 20 22 C26 23, 26 28, 20 32 Z M8 20 C12 14, 17 14, 18 20 C17 26, 12 26, 8 20 Z"
          stroke={color}
          strokeWidth="1.3"
        />
      </svg>
    );
  }
  if (kind === 'palette') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <circle cx="14" cy="22" r="5.5" fill="#B8D8EE" fillOpacity="0.85" />
        <circle cx="21" cy="14" r="5.5" fill="#CBB6E8" fillOpacity="0.85" />
        <circle cx="27" cy="23" r="5.5" fill="#F2B8C6" fillOpacity="0.85" />
      </svg>
    );
  }
  if (kind === 'chocolate') {
    return (
      <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
        <rect x="9" y="13" width="22" height="17" rx="3" stroke={color} strokeWidth="1.5" />
        <path d="M20 13 V30 M9 21 H31" stroke={color} strokeOpacity="0.7" strokeWidth="1.2" />
        <path d="M20 13 C16 8, 12 10, 16 13 M20 13 C24 8, 28 10, 24 13" stroke={color} strokeWidth="1.3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="11" stroke={color} strokeWidth="1.5" />
      <circle cx="20" cy="20" r="3.5" fill={color} />
      <path d="M13 13 A10 10 0 0 1 27 13" stroke={color} strokeOpacity="0.55" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Illustrated Vintage 2D Projector & Celestial Screening Frame
 */
export function IllustratedProjectorSvg({ playing }: { playing: boolean }) {
  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-24 h-auto"
      aria-hidden="true"
    >
      {/* Spinning Film Reels */}
      <motion.g
        animate={playing ? { rotate: 360 } : { rotate: 0 }}
        transition={playing ? { duration: 4, repeat: Infinity, ease: 'linear' } : { duration: 0.3 }}
        style={{ transformOrigin: '36px 26px' }}
      >
        <circle cx="36" cy="26" r="15" fill="#231230" stroke="#E6C79C" strokeWidth="1.4" />
        <circle cx="36" cy="26" r="3" fill="#E6C79C" />
        <circle cx="36" cy="17" r="2.2" fill="#E6C79C" fillOpacity="0.55" />
        <circle cx="36" cy="35" r="2.2" fill="#E6C79C" fillOpacity="0.55" />
        <circle cx="27" cy="26" r="2.2" fill="#E6C79C" fillOpacity="0.55" />
        <circle cx="45" cy="26" r="2.2" fill="#E6C79C" fillOpacity="0.55" />
      </motion.g>
      <motion.g
        animate={playing ? { rotate: 360 } : { rotate: 0 }}
        transition={playing ? { duration: 4, repeat: Infinity, ease: 'linear' } : { duration: 0.3 }}
        style={{ transformOrigin: '70px 28px' }}
      >
        <circle cx="70" cy="28" r="13" fill="#231230" stroke="#E6C79C" strokeWidth="1.4" />
        <circle cx="70" cy="28" r="2.8" fill="#E6C79C" />
        <circle cx="70" cy="20" r="2" fill="#E6C79C" fillOpacity="0.55" />
        <circle cx="70" cy="36" r="2" fill="#E6C79C" fillOpacity="0.55" />
      </motion.g>
      {/* Projector Body & Lens */}
      <rect x="26" y="42" width="56" height="28" rx="6" fill="#2B163A" stroke="#E6C79C" strokeWidth="1.3" />
      <path d="M82 48 L96 44 V66 L82 62 Z" fill="#E6C79C" fillOpacity="0.82" />
      <line x1="40" y1="70" x2="32" y2="82" stroke="#E6C79C" strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="68" y1="70" x2="76" y2="82" stroke="#E6C79C" strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
