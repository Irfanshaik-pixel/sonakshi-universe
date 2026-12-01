import { useId } from 'react';
import { motion } from 'motion/react';

export type GardenTone = 'powder' | 'blush' | 'lilac';

const GARDEN_TONES: Record<
  GardenTone,
  { outer: string; mid: string; inner: string; rim: string; glow: string }
> = {
  powder: {
    outer: '#9EC8E6',
    mid: '#B8D8EE',
    inner: '#E2F1FA',
    rim: '#F4FAFF',
    glow: 'rgba(184, 216, 238, 0.4)',
  },
  blush: {
    outer: '#EA9DB1',
    mid: '#F2B8C6',
    inner: '#FCE2E9',
    rim: '#FFF4F7',
    glow: 'rgba(242, 184, 198, 0.42)',
  },
  lilac: {
    outer: '#B69CE0',
    mid: '#CBB6E8',
    inner: '#EAE0FA',
    rim: '#F7F3FE',
    glow: 'rgba(203, 182, 232, 0.42)',
  },
};

/**
 * Hand-drawn 2D Ranunculus with tightly whorled concentric petals.
 */
export function RanunculusSvg({
  tone = 'lilac',
  size = 96,
  bloomed = true,
}: {
  tone?: GardenTone;
  size?: number;
  bloomed?: boolean;
}) {
  const palette = GARDEN_TONES[tone];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="46" fill={palette.glow} opacity={bloomed ? 0.35 : 0.15} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <ellipse
          key={`outer-${deg}`}
          cx="60"
          cy="34"
          rx="18"
          ry="20"
          transform={`rotate(${deg} 60 60)`}
          fill={palette.outer}
          fillOpacity="0.88"
          stroke={palette.rim}
          strokeOpacity="0.45"
          strokeWidth="0.7"
        />
      ))}
      {[22, 67, 112, 157, 202, 247, 292, 337].map((deg) => (
        <ellipse
          key={`mid-${deg}`}
          cx="60"
          cy="41"
          rx="14"
          ry="15"
          transform={`rotate(${deg} 60 60)`}
          fill={palette.mid}
          fillOpacity="0.92"
          stroke={palette.rim}
          strokeOpacity="0.55"
          strokeWidth="0.65"
        />
      ))}
      {[10, 70, 130, 190, 250, 310].map((deg) => (
        <ellipse
          key={`inner-${deg}`}
          cx="60"
          cy="49"
          rx="9"
          ry="10"
          transform={`rotate(${deg} 60 60)`}
          fill={palette.inner}
          stroke={palette.rim}
          strokeOpacity="0.7"
          strokeWidth="0.6"
        />
      ))}
      <circle cx="60" cy="60" r="7" fill="#E6C79C" />
      <circle cx="60" cy="60" r="3.5" fill="#FFF4DE" />
    </svg>
  );
}

/**
 * Hand-drawn 2D Carnation with ruffled, pinked petal edges.
 */
export function CarnationSvg({
  tone = 'powder',
  size = 96,
  bloomed = true,
}: {
  tone?: GardenTone;
  size?: number;
  bloomed?: boolean;
}) {
  const palette = GARDEN_TONES[tone];
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="46" fill={palette.glow} opacity={bloomed ? 0.35 : 0.14} />
      {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
        <path
          key={`c-out-${deg}`}
          d="M60 60 L46 22 L52 25 L57 18 L60 23 L63 18 L68 25 L74 22 Z"
          transform={`rotate(${deg} 60 60)`}
          fill={palette.outer}
          fillOpacity="0.88"
          stroke={palette.rim}
          strokeOpacity="0.5"
          strokeWidth="0.65"
        />
      ))}
      {[18, 54, 90, 126, 162, 198, 234, 270, 306, 342].map((deg) => (
        <path
          key={`c-mid-${deg}`}
          d="M60 60 L50 32 L55 34 L60 29 L65 34 L70 32 Z"
          transform={`rotate(${deg} 60 60)`}
          fill={palette.mid}
          fillOpacity="0.94"
          stroke={palette.rim}
          strokeOpacity="0.6"
          strokeWidth="0.6"
        />
      ))}
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path
          key={`c-in-${deg}`}
          d="M60 60 L53 43 L60 39 L67 43 Z"
          transform={`rotate(${deg} 60 60)`}
          fill={palette.inner}
          stroke={palette.rim}
          strokeOpacity="0.7"
          strokeWidth="0.55"
        />
      ))}
      <circle cx="60" cy="60" r="5.5" fill="#F4E2C3" />
    </svg>
  );
}

/**
 * Chapter 03 Floodlit Stadium Illustration with interactive light switch-on beams.
 */
export function FloodlitStadiumSvg({
  lightsOn,
  reducedMotion,
}: {
  lightsOn: boolean;
  reducedMotion: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 640 310" fill="none" className="w-full h-auto" aria-hidden="true">
      <defs>
        <linearGradient id={`stadSky-${uid}`} x1="320" y1="0" x2="320" y2="230">
          <stop offset="0%" stopColor="#07130F" />
          <stop offset="65%" stopColor="#0E241C" />
          <stop offset="100%" stopColor="#14372A" />
        </linearGradient>
        <linearGradient id={`turf-${uid}`} x1="320" y1="190" x2="320" y2="310">
          <stop offset="0%" stopColor={lightsOn ? '#1D5239' : '#113022'} />
          <stop offset="100%" stopColor="#0B2016" />
        </linearGradient>
        <linearGradient id={`beamL-${uid}`} x1="90" y1="36" x2="320" y2="270">
          <stop offset="0%" stopColor="#FFF7DF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#B8D8EE" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`beamR-${uid}`} x1="550" y1="36" x2="320" y2="270">
          <stop offset="0%" stopColor="#FFF7DF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#E6C79C" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="640" height="310" rx="18" fill={`url(#stadSky-${uid})`} />

      {/* Floodlight Towers */}
      <g>
        <line x1="88" y1="195" x2="88" y2="42" stroke="#8FA89C" strokeWidth="3" />
        <rect x="66" y="26" width="44" height="18" rx="4" fill="#1C332B" stroke="#E6C79C" strokeOpacity="0.45" />
        {[74, 83, 93, 102].map((cx) => (
          <circle key={cx} cx={cx} cy="35" r="3" fill={lightsOn ? '#FFF8E2' : '#4C635A'} />
        ))}

        <line x1="552" y1="195" x2="552" y2="42" stroke="#8FA89C" strokeWidth="3" />
        <rect x="530" y="26" width="44" height="18" rx="4" fill="#1C332B" stroke="#E6C79C" strokeOpacity="0.45" />
        {[538, 547, 557, 566].map((cx) => (
          <circle key={cx} cx={cx} cy="35" r="3" fill={lightsOn ? '#FFF8E2' : '#4C635A'} />
        ))}
      </g>

      {/* Floodlight Cones */}
      <motion.polygon
        points="70,44 108,44 430,275 180,275"
        fill={`url(#beamL-${uid})`}
        initial={false}
        animate={{ opacity: lightsOn ? 0.9 : 0.05 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.85, ease: 'easeOut' }}
      />
      <motion.polygon
        points="532,44 570,44 460,275 210,275"
        fill={`url(#beamR-${uid})`}
        initial={false}
        animate={{ opacity: lightsOn ? 0.9 : 0.05 }}
        transition={{ duration: reducedMotion ? 0.1 : 0.85, ease: 'easeOut', delay: 0.12 }}
      />

      {/* Stadium Pavilion Silhouette */}
      <path
        d="M0 202 Q160 165 320 175 Q480 165 640 202 L640 310 L0 310 Z"
        fill="#0E261D"
      />
      {/* Deep Green Pitch & Boundary Oval */}
      <ellipse cx="320" cy="264" rx="295" ry="62" fill={`url(#turf-${uid})`} />
      <ellipse
        cx="320"
        cy="264"
        rx="268"
        ry="48"
        stroke="#E6C79C"
        strokeOpacity={lightsOn ? 0.45 : 0.2}
        strokeWidth="1.4"
        strokeDasharray="6 6"
      />
      {/* 22-yard strip */}
      <polygon points="295,214 345,214 366,294 274,294" fill="#9E8768" fillOpacity="0.34" />
      <line x1="286" y1="226" x2="354" y2="226" stroke="#F7F1EB" strokeOpacity="0.6" strokeWidth="1.4" />
      <line x1="278" y1="282" x2="362" y2="282" stroke="#F7F1EB" strokeOpacity="0.6" strokeWidth="1.4" />

      {/* Three Wooden Stumps */}
      <rect x="313" y="250" width="3.5" height="32" rx="1.5" fill="#F2D7AC" />
      <rect x="319" y="250" width="3.5" height="32" rx="1.5" fill="#E6C79C" />
      <rect x="325" y="250" width="3.5" height="32" rx="1.5" fill="#F2D7AC" />
      <rect x="313" y="248" width="15.5" height="2.4" rx="1" fill="#FFF4DE" />
    </svg>
  );
}

/**
 * Chapter 04 Memory 1: Six-Hour Night Clock Until Morning
 */
export function NightClockSvg({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 140 140" className="w-28 h-28" fill="none" aria-hidden="true">
      <circle cx="70" cy="70" r="62" fill="#19102A" stroke="#E6C79C" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="70" cy="70" r="54" stroke="#CBB6E8" strokeOpacity="0.22" strokeDasharray="3 4" />
      {/* Arc representing 6 midnight-to-morning hours */}
      <motion.path
        d="M70 22 A48 48 0 0 1 70 118"
        stroke="#F2B8C6"
        strokeWidth="4"
        strokeLinecap="round"
        initial={false}
        animate={{ pathLength: active ? 1 : 0.35 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="70"
          y1="18"
          x2="70"
          y2="23"
          transform={`rotate(${deg} 70 70)`}
          stroke="#E6C79C"
          strokeOpacity="0.6"
          strokeWidth="1.4"
        />
      ))}
      <motion.line
        x1="70"
        y1="70"
        x2="70"
        y2="34"
        stroke="#FFF4DE"
        strokeWidth="2.2"
        strokeLinecap="round"
        style={{ transformOrigin: '70px 70px' }}
        animate={{ rotate: active ? 180 : 0 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />
      <circle cx="70" cy="70" r="4" fill="#E6C79C" />
    </svg>
  );
}

/**
 * Chapter 04 Memory 2: Interactive Bunny & Gift Box Illustration
 */
export function BunnyGiftSvg({ opened }: { opened: boolean }) {
  return (
    <svg viewBox="0 0 160 150" className="w-32 h-32" fill="none" aria-hidden="true">
      {/* Peeking Little Bunny */}
      <motion.g
        initial={false}
        animate={{ y: opened ? -10 : 12, opacity: opened ? 1 : 0.6 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Left & Right Ears */}
        <ellipse cx="64" cy="40" rx="8" ry="22" transform="rotate(-10 64 40)" fill="#F7F1EB" />
        <ellipse cx="64" cy="41" rx="4" ry="14" transform="rotate(-10 64 41)" fill="#F2B8C6" />
        <ellipse cx="96" cy="40" rx="8" ry="22" transform="rotate(10 96 40)" fill="#F7F1EB" />
        <ellipse cx="96" cy="41" rx="4" ry="14" transform="rotate(10 96 41)" fill="#F2B8C6" />
        {/* Bunny Head */}
        <circle cx="80" cy="68" r="22" fill="#FFF9F3" stroke="#E6C79C" strokeOpacity="0.4" />
        <circle cx="72" cy="66" r="2.3" fill="#2A1734" />
        <circle cx="88" cy="66" r="2.3" fill="#2A1734" />
        <ellipse cx="66" cy="72" rx="4" ry="2.2" fill="#F2B8C6" fillOpacity="0.6" />
        <ellipse cx="94" cy="72" rx="4" ry="2.2" fill="#F2B8C6" fillOpacity="0.6" />
        <path d="M77 72 Q80 75 83 72" stroke="#C97A92" strokeWidth="1.4" strokeLinecap="round" />
      </motion.g>

      {/* Velvet Gift Box */}
      <rect x="40" y="84" width="80" height="48" rx="6" fill="#B8D8EE" fillOpacity="0.9" stroke="#F7F1EB" strokeOpacity="0.55" />
      <rect x="75" y="84" width="10" height="48" fill="#F2B8C6" />
      {/* Box Lid */}
      <motion.g
        style={{ transformOrigin: '40px 84px' }}
        animate={{ rotate: opened ? -14 : 0, y: opened ? -6 : 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      >
        <rect x="35" y="75" width="90" height="12" rx="4" fill="#9EC8E6" stroke="#F7F1EB" strokeOpacity="0.55" />
        <rect x="75" y="75" width="10" height="12" fill="#F2B8C6" />
        <path d="M80 75 C70 64, 58 68, 68 75 M80 75 C90 64, 102 68, 92 75" stroke="#F2B8C6" strokeWidth="2.5" strokeLinecap="round" />
      </motion.g>
    </svg>
  );
}

/**
 * Chapter 04 Memory 3: Handmade Stitched Leather Diary Illustration
 */
export function LeatherDiaryCraftSvg({ stitched }: { stitched: boolean }) {
  return (
    <svg viewBox="0 0 160 140" className="w-32 h-28" fill="none" aria-hidden="true">
      {/* Cream Pages */}
      <rect x="36" y="24" width="94" height="96" rx="6" fill="#F7EBD7" />
      {/* Leather Cover */}
      <rect x="28" y="20" width="94" height="100" rx="7" fill="#5D372A" stroke="#E6C79C" strokeOpacity="0.55" strokeWidth="1.4" />
      {/* Spine */}
      <rect x="28" y="20" width="14" height="100" rx="4" fill="#47281E" />
      {/* Animated Saddle Stitching */}
      <motion.rect
        x="47"
        y="27"
        width="68"
        height="86"
        rx="4"
        stroke="#E6C79C"
        strokeWidth="1.5"
        strokeDasharray="5 5"
        initial={false}
        animate={{ pathLength: stitched ? 1 : 0.4 }}
        transition={{ duration: 1.2 }}
      />
      <path d="M72 62 C72 56, 88 56, 88 62 C88 70, 80 75, 80 75 C80 75, 72 70, 72 62 Z" fill="#E6C79C" fillOpacity="0.85" />
      <line x1="62" y1="88" x2="98" y2="88" stroke="#E6C79C" strokeOpacity="0.45" strokeWidth="1.2" />
    </svg>
  );
}

/**
 * Chapter 06 Interactive Birthday Cake with Glowing Blowable Candles
 */
export function BirthdayCakeSvg({
  candlesLit,
  onToggleCandle,
  reducedMotion,
}: {
  candlesLit: boolean[];
  onToggleCandle: (idx: number) => void;
  reducedMotion: boolean;
}) {
  const candleXs = [104, 134, 164, 194, 224];
  return (
    <svg viewBox="0 0 328 235" className="w-full max-w-[320px] h-auto mx-auto" aria-hidden="false">
      {/* Soft Candlelight Halo */}
      {candlesLit.some(Boolean) && (
        <ellipse cx="164" cy="68" rx="95" ry="44" fill="#E6C79C" fillOpacity="0.16" />
      )}

      {/* Porcelain Pedestal Plate */}
      <ellipse cx="164" cy="204" rx="126" ry="16" fill="#2A1734" stroke="#E6C79C" strokeOpacity="0.45" />
      <rect x="148" y="204" width="32" height="16" rx="3" fill="#23122C" />
      <ellipse cx="164" cy="222" rx="64" ry="8" fill="#1B0D22" stroke="#E6C79C" strokeOpacity="0.3" />

      {/* Bottom Cake Tier — Powder Blue Frosting */}
      <rect x="64" y="142" width="200" height="58" rx="14" fill="#B8D8EE" />
      <path
        d="M64 152 Q84 166 104 152 T144 152 T184 152 T224 152 T264 152 L264 142 L64 142 Z"
        fill="#FFF7EE"
        fillOpacity="0.72"
      />

      {/* Top Cake Tier — Blush Pink Frosting */}
      <rect x="92" y="96" width="144" height="48" rx="12" fill="#F2B8C6" />
      <path
        d="M92 106 Q110 118 128 106 T164 106 T200 106 T236 106 L236 96 L92 96 Z"
        fill="#FFF4F7"
        fillOpacity="0.82"
      />

      {/* Tiny Lilac & Champagne Sugar Blossoms */}
      <circle cx="84" cy="186" r="7" fill="#CBB6E8" />
      <circle cx="244" cy="186" r="7" fill="#CBB6E8" />
      <circle cx="164" cy="134" r="5" fill="#E6C79C" />

      {/* 5 Interactive Glowing Candles */}
      {candleXs.map((x, idx) => {
        const lit = candlesLit[idx];
        return (
          <g
            key={x}
            onClick={() => onToggleCandle(idx)}
            role="button"
            tabIndex={0}
            aria-label={lit ? `Blow out candle ${idx + 1}` : `Relight candle ${idx + 1}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onToggleCandle(idx);
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            {/* Invisible generous touch hit area */}
            <rect x={x - 13} y="24" width="26" height="72" fill="transparent" />
            <rect x={x - 4} y="58" width="8" height="38" rx="3" fill="#FFF4DE" stroke="#E6C79C" />
            <line x1={x} y1="53" x2={x} y2="58" stroke="#4D342F" strokeWidth="1.4" />
            {lit && (
              <motion.g
                style={{ transformOrigin: `${x}px 50px` }}
                animate={
                  reducedMotion
                    ? undefined
                    : { scale: [1, 1.09, 0.96, 1], rotate: [-2, 2.5, -1.5, 0] }
                }
                transition={{
                  duration: 1.5 + idx * 0.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <ellipse cx={x} cy="43" rx="9" ry="12" fill="#E6C79C" fillOpacity="0.28" />
                <path
                  d={`M${x} 31 C${x + 6} 40, ${x + 5} 51, ${x} 52 C${x - 5} 51, ${x - 6} 40, ${x} 31 Z`}
                  fill="#FFB969"
                />
                <path
                  d={`M${x} 37 C${x + 3} 42, ${x + 2.5} 49, ${x} 50 C${x - 2.5} 49, ${x - 3} 42, ${x} 37 Z`}
                  fill="#FFF7DC"
                />
              </motion.g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
