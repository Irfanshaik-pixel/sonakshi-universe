import { motion, useReducedMotion } from 'motion/react';
import { CHAMBER_LANDING_ARTWORK } from '../../../data/secretChamberLevels';
import { ChamberAtmosphere } from '../ChamberAtmosphere';

interface ThresholdPortalBackdropProps {
  openingDoors: boolean;
  doorsIlluminated?: boolean;
  progressRatio: number; // 0..1 based on checked agreement conditions
}

/**
 * Architectural & atmospheric backdrop for The Threshold:
 * blends ancient carved basalt/burgundy stonework and brass seals with subtle
 * futuristic intelligence telemetry rings and refractive light.
 */
export function ThresholdPortalBackdrop({
  openingDoors,
  doorsIlluminated = false,
  progressRatio,
}: ThresholdPortalBackdropProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const glowOpacity = 0.25 + (doorsIlluminated ? 0.18 : 0) + progressRatio * 0.45;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060204]"
      aria-hidden="true"
    >
      <ChamberAtmosphere intensity={1.08} />

      {/* Subtle atmospheric stone background texture */}
      <motion.img
        src={CHAMBER_LANDING_ARTWORK}
        alt=""
        referrerPolicy="no-referrer"
        initial={{ scale: 1.04, opacity: 0 }}
        animate={{
          scale: openingDoors ? 1.1 : 1.01,
          opacity: openingDoors ? 0.42 : 0.3,
        }}
        transition={{ duration: openingDoors ? 1.2 : 1.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full h-full object-cover object-center mix-blend-luminosity"
      />

      {/* Deep obsidian + antique crimson vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 68% at 50% 42%, rgba(72, 16, 28, 0.28) 0%, rgba(11, 5, 8, 0.84) 64%, #050203 100%)',
        }}
      />

      {/* Ancient Stone Arch + Futuristic Astrolabe Geometry */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-75"
      >
        <defs>
          <radialGradient id="thresholdCoreGlow" cx="50%" cy="46%" r="48%">
            <stop offset="0%" stopColor="#F5D896" stopOpacity={glowOpacity} />
            <stop offset="45%" stopColor="#5EEAD4" stopOpacity={0.07 + progressRatio * 0.12} />
            <stop offset="100%" stopColor="#070305" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pillarTone" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0A0406" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#240F16" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#0A0406" stopOpacity="0.92" />
          </linearGradient>
        </defs>

        {/* Central photonic intelligence illumination */}
        <circle cx="720" cy="410" r="420" fill="url(#thresholdCoreGlow)" />

        {/* Twin Fluted Basalt Columns */}
        <rect x="110" y="0" width="94" height="900" fill="url(#pillarTone)" />
        <rect x="1236" y="0" width="94" height="900" fill="url(#pillarTone)" />
        <line x1="204" y1="0" x2="204" y2="900" stroke="#D4AF6A" strokeOpacity="0.16" />
        <line x1="1236" y1="0" x2="1236" y2="900" stroke="#D4AF6A" strokeOpacity="0.16" />

        {/* Carved outer stone arch */}
        <path
          d="M 270 900 L 270 390 C 270 155 470 55 720 55 C 970 55 1170 155 1170 390 L 1170 900"
          fill="none"
          stroke="#D4AF6A"
          strokeOpacity="0.24"
          strokeWidth="2"
        />
        <path
          d="M 308 900 L 308 402 C 308 190 490 95 720 95 C 950 95 1132 190 1132 402 L 1132 900"
          fill="none"
          stroke="#5EEAD4"
          strokeOpacity="0.12"
          strokeWidth="1"
          strokeDasharray="6 10"
        />

        {/* Rotating Futuristic Telemetry Rings Behind Threshold Gate */}
        <motion.g
          style={{ transformOrigin: '720px 395px' }}
          animate={reducedMotion ? undefined : { rotate: [0, 360] }}
          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx="720"
            cy="395"
            r="310"
            fill="none"
            stroke="#D4AF6A"
            strokeOpacity="0.18"
            strokeWidth="1.2"
            strokeDasharray="14 8 3 8"
          />
        </motion.g>

        <motion.g
          style={{ transformOrigin: '720px 395px' }}
          animate={reducedMotion ? undefined : { rotate: [360, 0] }}
          transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
        >
          <circle
            cx="720"
            cy="395"
            r="248"
            fill="none"
            stroke="#67E8F9"
            strokeOpacity={0.14 + progressRatio * 0.16}
            strokeWidth="1"
            strokeDasharray="4 12"
          />
        </motion.g>

        {/* Horizontal sanctum calibration horizon lines */}
        <line x1="204" y1="395" x2="430" y2="395" stroke="#D4AF6A" strokeOpacity="0.15" />
        <line x1="1010" y1="395" x2="1236" y2="395" stroke="#D4AF6A" strokeOpacity="0.15" />
      </svg>
    </div>
  );
}
