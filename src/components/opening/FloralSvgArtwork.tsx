import { useId } from 'react';
import { motion } from 'motion/react';

export type FloralTone = 'blush' | 'rose' | 'lilac' | 'ivory' | 'champagne';

const TONE_PALETTE: Record<
  FloralTone,
  { outer: string; mid: string; inner: string; stroke: string; glow: string }
> = {
  blush: {
    outer: '#F2B8C6',
    mid: '#E69FB3',
    inner: '#FAD9E2',
    stroke: '#FCECF0',
    glow: 'rgba(242, 184, 198, 0.35)',
  },
  rose: {
    outer: '#C97A92',
    mid: '#D98FA5',
    inner: '#EEBDCB',
    stroke: '#F7D8E1',
    glow: 'rgba(201, 122, 146, 0.32)',
  },
  lilac: {
    outer: '#CBB6E8',
    mid: '#B69EDB',
    inner: '#E3D7F5',
    stroke: '#F2ECFB',
    glow: 'rgba(203, 182, 232, 0.32)',
  },
  ivory: {
    outer: '#F7F1EB',
    mid: '#EAE0D5',
    inner: '#FFFDF9',
    stroke: '#FFFFFF',
    glow: 'rgba(247, 241, 235, 0.3)',
  },
  champagne: {
    outer: '#E6C79C',
    mid: '#D8B380',
    inner: '#F5E4C8',
    stroke: '#FFF4E2',
    glow: 'rgba(230, 199, 156, 0.35)',
  },
};

interface BloomingPeonyProps {
  tone?: FloralTone;
  size?: number;
  bloomDelay?: number;
  className?: string;
  animateBloom?: boolean;
}

/**
 * Hand-crafted multi-layered 2D SVG peony illustration with animated botanical unfolding.
 */
export function BloomingPeonySvg({
  tone = 'blush',
  size = 96,
  bloomDelay = 0,
  className = '',
  animateBloom = true,
}: BloomingPeonyProps) {
  const uid = useId().replace(/:/g, '');
  const palette = TONE_PALETTE[tone];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`outer-${uid}`} cx="50%" cy="42%" r="60%">
          <stop offset="0%" stopColor={palette.inner} stopOpacity="0.95" />
          <stop offset="65%" stopColor={palette.outer} stopOpacity="0.92" />
          <stop offset="100%" stopColor={palette.mid} stopOpacity="0.85" />
        </radialGradient>
        <radialGradient id={`mid-${uid}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={palette.stroke} stopOpacity="0.96" />
          <stop offset="55%" stopColor={palette.mid} stopOpacity="0.95" />
          <stop offset="100%" stopColor={palette.outer} stopOpacity="0.9" />
        </radialGradient>
        <radialGradient id={`center-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF5E0" />
          <stop offset="65%" stopColor="#E6C79C" />
          <stop offset="100%" stopColor="#C99D66" />
        </radialGradient>
      </defs>

      {/* Subtle botanical leaves behind blossom */}
      <g opacity="0.58">
        <path
          d="M60 60 C35 80, 16 95, 12 106 C26 102, 46 86, 60 60 Z"
          fill="#2D3B38"
          stroke="#6A7D76"
          strokeWidth="0.6"
        />
        <path
          d="M60 60 C84 78, 102 92, 108 102 C93 98, 74 84, 60 60 Z"
          fill="#263331"
          stroke="#6A7D76"
          strokeWidth="0.6"
        />
      </g>

      {/* Outer scalloped guard petals */}
      <motion.g
        style={{ transformOrigin: '60px 60px' }}
        initial={animateBloom ? { scale: 0.45, rotate: -18, opacity: 0.3 } : false}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{
          duration: 2.4,
          delay: bloomDelay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {[0, 72, 144, 216, 288].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <path
              d="M60 58 C42 46, 30 24, 44 14 C51 9, 57 14, 60 11 C63 14, 69 9, 76 14 C90 24, 78 46, 60 58 Z"
              fill={`url(#outer-${uid})`}
              stroke={palette.stroke}
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
            <path
              d="M60 54 C58 38, 57 26, 60 17"
              stroke={palette.stroke}
              strokeOpacity="0.28"
              strokeWidth="0.6"
              strokeLinecap="round"
            />
          </g>
        ))}
      </motion.g>

      {/* Mid cupped peony petals */}
      <motion.g
        style={{ transformOrigin: '60px 60px' }}
        initial={animateBloom ? { scale: 0.32, rotate: 24, opacity: 0.2 } : false}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{
          duration: 2.2,
          delay: bloomDelay + 0.25,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {[36, 108, 180, 252, 324].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <path
              d="M60 59 C46 50, 39 31, 49 23 C54 19, 58 22, 60 20 C62 22, 66 19, 71 23 C81 31, 74 50, 60 59 Z"
              fill={`url(#mid-${uid})`}
              stroke={palette.stroke}
              strokeOpacity="0.52"
              strokeWidth="0.65"
            />
          </g>
        ))}
      </motion.g>

      {/* Inner ruffled petals */}
      <motion.g
        style={{ transformOrigin: '60px 60px' }}
        initial={animateBloom ? { scale: 0.25, rotate: -20, opacity: 0.2 } : false}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{
          duration: 2.0,
          delay: bloomDelay + 0.45,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {[12, 84, 156, 228, 300].map((deg) => (
          <g key={deg} transform={`rotate(${deg} 60 60)`}>
            <path
              d="M60 60 C50 53, 46 39, 53 33 C57 30, 63 30, 67 33 C74 39, 70 53, 60 60 Z"
              fill={palette.inner}
              fillOpacity="0.92"
              stroke={palette.stroke}
              strokeOpacity="0.6"
              strokeWidth="0.6"
            />
          </g>
        ))}

        {/* Champagne stamen core */}
        <circle cx="60" cy="60" r="6.2" fill={`url(#center-${uid})`} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <circle
            key={deg}
            cx={60 + Math.cos((deg * Math.PI) / 180) * 8.2}
            cy={60 + Math.sin((deg * Math.PI) / 180) * 8.2}
            r="1.15"
            fill="#F5E4C8"
            opacity="0.9"
          />
        ))}
      </motion.g>
    </svg>
  );
}

interface BotanicalPetalProps {
  variant?: 0 | 1 | 2 | 3;
  tone?: FloralTone;
  size?: number;
  className?: string;
}

const PETAL_PATHS = [
  'M18 3 C29 8, 33 21, 24 31 C19 36, 12 34, 8 27 C4 19, 9 7, 18 3 Z',
  'M18 2 C27 6, 31 16, 28 26 C25 33, 17 36, 11 31 C5 25, 8 11, 18 2 Z',
  'M17 4 C24 3, 32 12, 29 24 C26 32, 16 35, 10 29 C5 23, 8 8, 17 4 Z',
  'M19 3 C28 9, 30 22, 23 31 C17 35, 9 30, 8 20 C7 11, 12 5, 19 3 Z',
];

/**
 * Delicate 2D illustrated single peony petal with soft gradient & fine botanical shading.
 */
export function BotanicalPetalSvg({
  variant = 0,
  tone = 'blush',
  size = 28,
  className = '',
}: BotanicalPetalProps) {
  const uid = useId().replace(/:/g, '');
  const palette = TONE_PALETTE[tone];
  const path = PETAL_PATHS[variant % PETAL_PATHS.length];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`petal-${uid}`} x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor={palette.inner} stopOpacity="0.95" />
          <stop offset="55%" stopColor={palette.outer} stopOpacity="0.9" />
          <stop offset="100%" stopColor={palette.mid} stopOpacity="0.82" />
        </linearGradient>
      </defs>
      <path
        d={path}
        fill={`url(#petal-${uid})`}
        stroke={palette.stroke}
        strokeOpacity="0.45"
        strokeWidth="0.65"
      />
      <path
        d="M18 8 C17 16, 17 24, 18 30"
        stroke={palette.stroke}
        strokeOpacity="0.3"
        strokeWidth="0.55"
        strokeLinecap="round"
      />
    </svg>
  );
}
