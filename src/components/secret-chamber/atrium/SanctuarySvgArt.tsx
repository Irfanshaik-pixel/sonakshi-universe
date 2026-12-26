import type { WingId } from '../../../data/chamberStructure';

interface WingPortalSvgProps {
  wingId: WingId;
  unlocked: boolean;
  completed: boolean;
  selected: boolean;
  accentHex: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Individually crafted SVG architectural portals for Wings I–V.
 * Wing V (The Chronicle of Us) is taller and monumentally crowned, yet when
 * locked it remains unmistakably obsidian, chained, and unlit so prominence
 * never implies unlock eligibility.
 */
export function WingPortalSvg({
  wingId,
  unlocked,
  completed,
  selected,
  accentHex,
  reducedMotion = false,
  className = '',
}: WingPortalSvgProps) {
  const strokePrimary = completed
    ? '#B7F0D6'
    : unlocked
      ? selected
        ? '#FFF1CF'
        : accentHex
      : '#5C4A43';
  const strokeMuted = unlocked ? 'rgba(212, 175, 106, 0.42)' : 'rgba(110, 90, 82, 0.34)';
  const innerTop = completed
    ? '#163024'
    : unlocked
      ? wingId === 2
        ? '#0E2E30'
        : wingId === 3
          ? '#321422'
          : wingId === 4
            ? '#2E1A11'
            : wingId === 5
              ? '#3D1520'
              : '#311B11'
      : '#090406';
  const innerBottom = unlocked ? '#0D0508' : '#050203';
  const gradId = `portal-inner-${wingId}-${unlocked ? 'open' : 'shut'}`;
  const glowId = `portal-glow-${wingId}`;
  const isChronicle = wingId === 5;

  return (
    <svg
      viewBox={isChronicle ? '0 0 220 310' : '0 0 180 265'}
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={innerTop} stopOpacity={unlocked ? 0.96 : 0.98} />
          <stop offset="68%" stopColor={unlocked ? '#16080D' : '#070305'} stopOpacity={0.98} />
          <stop offset="100%" stopColor={innerBottom} stopOpacity={1} />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="38%" r="55%">
          <stop
            offset="0%"
            stopColor={completed ? '#A7F3D0' : accentHex}
            stopOpacity={unlocked ? (selected ? 0.46 : 0.24) : 0.04}
          />
          <stop offset="100%" stopColor="#070305" stopOpacity="0" />
        </radialGradient>
      </defs>

      {isChronicle ? (
        <g>
          {/* Monumental Outer Stone Plinth & Twin Buttresses */}
          <path
            d="M 16 300 L 16 122 C 16 56 62 18 110 10 C 158 18 204 56 204 122 L 204 300 Z"
            fill="#0D0508"
            stroke={strokeMuted}
            strokeWidth="1.4"
          />
          <path
            d="M 28 300 L 28 128 C 28 70 68 34 110 26 C 152 34 192 70 192 128 L 192 300 Z"
            fill={`url(#${gradId})`}
            stroke={strokePrimary}
            strokeWidth={selected ? 2.2 : 1.5}
          />
          {/* Subtle Inner Sanctuary Light */}
          <ellipse
            cx="110"
            cy="148"
            rx="74"
            ry="104"
            fill={`url(#${glowId})`}
            className={unlocked && !reducedMotion ? 'animate-portal-glow' : undefined}
            style={
              unlocked && !reducedMotion
                ? ({ '--glow-dur': '4.8s', '--glow-delay': '0.4s' } as React.CSSProperties)
                : undefined
            }
          />

          {/* Crowned Finial */}
          <polygon
            points="110,2 117,15 110,24 103,15"
            fill={unlocked ? accentHex : '#3B2D28'}
            stroke={strokePrimary}
            strokeWidth="0.9"
            className={unlocked && !reducedMotion ? 'animate-rune-glow' : undefined}
            style={
              unlocked && !reducedMotion
                ? ({ '--rune-glow-color': accentHex, '--rune-delay': '0.2s' } as React.CSSProperties)
                : undefined
            }
          />
          <circle cx="110" cy="54" r="18" fill="none" stroke={strokeMuted} strokeWidth="1" />
          <polygon
            points="110,38 114,50 126,54 114,58 110,70 106,58 94,54 106,50"
            fill={unlocked ? accentHex : 'none'}
            stroke={strokePrimary}
            strokeWidth="1"
            opacity={unlocked ? 0.9 : 0.45}
            className={unlocked && !reducedMotion ? 'animate-rune-glow' : undefined}
            style={
              unlocked && !reducedMotion
                ? ({ '--rune-glow-color': accentHex, '--rune-delay': '0.8s' } as React.CSSProperties)
                : undefined
            }
          />

          {/* Twin Obsidian Doors */}
          <rect x="40" y="96" width="68" height="202" rx="4" fill={unlocked ? '#1B0910' : '#080406'} stroke={strokeMuted} strokeWidth="1" />
          <rect x="112" y="96" width="68" height="202" rx="4" fill={unlocked ? '#1B0910' : '#080406'} stroke={strokeMuted} strokeWidth="1" />
          {/* Engraved vertical panels */}
          <rect x="52" y="114" width="44" height="162" fill="none" stroke={strokeMuted} strokeWidth="0.8" opacity="0.65" />
          <rect x="124" y="114" width="44" height="162" fill="none" stroke={strokeMuted} strokeWidth="0.8" opacity="0.65" />

          {unlocked ? (
            /* Warm luminous seam when genuinely unlocked by server */
            <g className={!reducedMotion ? 'animate-portal-seam' : undefined}>
              <line x1="110" y1="90" x2="110" y2="298" stroke={completed ? '#B7F0D6' : '#FFE7B5'} strokeWidth={selected ? 4 : 2.6} opacity="0.88" />
              <line x1="110" y1="90" x2="110" y2="298" stroke="#FFF9EA" strokeWidth="1" opacity="0.92" />
              <circle cx="96" cy="196" r="3.2" fill={accentHex} />
              <circle cx="124" cy="196" r="3.2" fill={accentHex} />
            </g>
          ) : (
            /* Unmistakable sealed ironwork & crossed brass chains when locked */
            <g>
              <path d="M 38 148 Q 110 212 182 148" fill="none" stroke="#856A5A" strokeWidth="2.8" strokeDasharray="6 4" opacity="0.85" />
              <path d="M 38 242 Q 110 176 182 242" fill="none" stroke="#856A5A" strokeWidth="2.8" strokeDasharray="6 4" opacity="0.85" />
              <circle cx="110" cy="196" r="21" fill="#0B0507" stroke="#A68A62" strokeWidth="1.6" />
              <path
                d="M 103 193 v -5 a 7 7 0 0 1 14 0 v 5"
                fill="none"
                stroke="#C9AF82"
                strokeWidth="1.8"
              />
              <rect x="100" y="193" width="20" height="14" rx="2.5" fill="#180D0E" stroke="#C9AF82" strokeWidth="1.5" />
              <circle cx="110" cy="199" r="2" fill="#C9AF82" />
              <line x1="110" y1="201" x2="110" y2="204.5" stroke="#C9AF82" strokeWidth="1.4" />
            </g>
          )}

          {/* Threshold Step */}
          <rect x="4" y="298" width="212" height="10" rx="2" fill="#14080C" stroke={strokeMuted} strokeWidth="1" />
        </g>
      ) : (
        <g>
          {/* Outer Carved Arch Surround */}
          <path
            d={
              wingId === 1
                ? 'M 14 256 L 14 106 C 14 54 48 22 90 12 C 132 22 166 54 166 106 L 166 256 Z'
                : wingId === 2
                  ? 'M 16 256 L 16 96 C 16 46 48 20 90 20 C 132 20 164 46 164 96 L 164 256 Z'
                  : wingId === 3
                    ? 'M 16 256 L 16 120 C 16 62 56 26 90 10 C 124 26 164 62 164 120 L 164 256 Z'
                    : 'M 14 256 L 14 98 L 36 42 L 90 14 L 144 42 L 166 98 L 166 256 Z'
            }
            fill="#0D0508"
            stroke={strokeMuted}
            strokeWidth="1.3"
          />

          {/* Inner Architectural Doorway */}
          <path
            d={
              wingId === 1
                ? 'M 28 254 L 28 112 C 28 66 56 36 90 28 C 124 36 152 66 152 112 L 152 254 Z'
                : wingId === 2
                  ? 'M 30 254 L 30 100 C 30 58 56 34 90 34 C 124 34 150 58 150 100 L 150 254 Z'
                  : wingId === 3
                    ? 'M 30 254 L 30 122 C 30 72 62 40 90 26 C 118 40 150 72 150 122 L 150 254 Z'
                    : 'M 28 254 L 28 104 L 46 54 L 90 30 L 134 54 L 152 104 L 152 254 Z'
            }
            fill={`url(#${gradId})`}
            stroke={strokePrimary}
            strokeWidth={selected ? 2.1 : 1.4}
          />

          {/* Soft Interior Atmosphere */}
          <ellipse
            cx="90"
            cy="140"
            rx="54"
            ry="86"
            fill={`url(#${glowId})`}
            className={unlocked && !reducedMotion ? 'animate-portal-glow' : undefined}
            style={
              unlocked && !reducedMotion
                ? ({
                    '--glow-dur': `${4.4 + wingId * 0.55}s`,
                    '--glow-delay': `${wingId * 0.35}s`,
                  } as React.CSSProperties)
                : undefined
            }
          />

          {/* Distinct Architectural Motif per Wing (runes breathe only when unlocked) */}
          {wingId === 1 && (
            /* Wing I: Astrolabe Rings & Deductive Prism */
            <g
              opacity={unlocked ? 0.92 : 0.35}
              className={unlocked && !reducedMotion ? 'animate-rune-glow' : undefined}
              style={
                unlocked && !reducedMotion
                  ? ({ '--rune-glow-color': accentHex, '--rune-delay': '0s' } as React.CSSProperties)
                  : undefined
              }
            >
              <circle cx="90" cy="116" r="34" fill="none" stroke={strokePrimary} strokeWidth="1" />
              <circle cx="90" cy="116" r="22" fill="none" stroke={strokeMuted} strokeWidth="0.9" strokeDasharray="3 3" />
              <polygon points="90,82 118,136 62,136" fill="none" stroke={strokePrimary} strokeWidth="1.2" />
              <line x1="90" y1="74" x2="90" y2="254" stroke={strokeMuted} strokeWidth="0.9" />
              <circle cx="90" cy="116" r="4.5" fill={unlocked ? accentHex : 'none'} stroke={strokePrimary} strokeWidth="1" />
            </g>
          )}

          {wingId === 2 && (
            /* Wing II: Twin Pillars & Interlocked Oath Rings */
            <g
              opacity={unlocked ? 0.92 : 0.35}
              className={unlocked && !reducedMotion ? 'animate-rune-glow' : undefined}
              style={
                unlocked && !reducedMotion
                  ? ({ '--rune-glow-color': accentHex, '--rune-delay': '0.9s' } as React.CSSProperties)
                  : undefined
              }
            >
              <line x1="56" y1="72" x2="56" y2="254" stroke={strokeMuted} strokeWidth="1.2" />
              <line x1="124" y1="72" x2="124" y2="254" stroke={strokeMuted} strokeWidth="1.2" />
              <circle cx="79" cy="122" r="18" fill="none" stroke={strokePrimary} strokeWidth="1.2" />
              <circle cx="101" cy="122" r="18" fill="none" stroke={strokePrimary} strokeWidth="1.2" />
              <line x1="90" y1="152" x2="90" y2="254" stroke={strokePrimary} strokeWidth="0.9" opacity="0.55" />
            </g>
          )}

          {wingId === 3 && (
            /* Wing III: Fluted Listening Glass Lancet & Crescent */
            <g
              opacity={unlocked ? 0.92 : 0.35}
              className={unlocked && !reducedMotion ? 'animate-rune-glow' : undefined}
              style={
                unlocked && !reducedMotion
                  ? ({ '--rune-glow-color': accentHex, '--rune-delay': '1.6s' } as React.CSSProperties)
                  : undefined
              }
            >
              <path d="M 60 254 L 60 120 Q 90 62 120 120 L 120 254" fill="none" stroke={strokeMuted} strokeWidth="1" />
              <path
                d="M 98 92 C 74 96 68 118 80 136 C 86 144 98 144 105 138 C 89 138 80 124 84 108 C 86 100 92 94 98 92 Z"
                fill={unlocked ? accentHex : 'none'}
                stroke={strokePrimary}
                strokeWidth="1.15"
              />
              <path d="M 74 176 Q 90 166 106 176" fill="none" stroke={strokeMuted} strokeWidth="1" />
              <path d="M 66 198 Q 90 184 114 198" fill="none" stroke={strokeMuted} strokeWidth="0.9" />
            </g>
          )}

          {wingId === 4 && (
            /* Wing IV: Architect's Study Tracery & Diamond Nib */
            <g
              opacity={unlocked ? 0.92 : 0.35}
              className={unlocked && !reducedMotion ? 'animate-rune-glow' : undefined}
              style={
                unlocked && !reducedMotion
                  ? ({ '--rune-glow-color': accentHex, '--rune-delay': '2.2s' } as React.CSSProperties)
                  : undefined
              }
            >
              <polygon points="90,72 114,120 90,168 66,120" fill="none" stroke={strokePrimary} strokeWidth="1.2" />
              <line x1="90" y1="72" x2="90" y2="254" stroke={strokeMuted} strokeWidth="0.9" />
              <line x1="48" y1="120" x2="132" y2="120" stroke={strokeMuted} strokeWidth="0.8" opacity="0.65" />
              <circle cx="90" cy="120" r="6" fill={unlocked ? accentHex : 'none'} stroke={strokePrimary} strokeWidth="1" />
              <rect x="64" y="182" width="52" height="54" fill="none" stroke={strokeMuted} strokeWidth="0.8" opacity="0.65" />
            </g>
          )}

          {/* Subtle Glowing Floor Threshold Bar for Open Portals */}
          {unlocked ? (
            <rect
              x="34"
              y="249"
              width="112"
              height="3"
              rx="1.5"
              fill={completed ? '#B7F0D6' : accentHex}
              opacity={selected ? 0.98 : 0.65}
              className={!reducedMotion ? 'animate-portal-seam' : undefined}
            />
          ) : (
            /* Restrained lock clasp for locked outer wings */
            <g>
              <circle cx="90" cy="196" r="14" fill="#0B0507" stroke="#856A5A" strokeWidth="1.3" />
              <path
                d="M 85 194 v -4 a 5 5 0 0 1 10 0 v 4"
                fill="none"
                stroke="#B29672"
                strokeWidth="1.4"
              />
              <rect x="83" y="194" width="14" height="10" rx="2" fill="#180D0E" stroke="#B29672" strokeWidth="1.2" />
            </g>
          )}

          {/* Carved Threshold Step */}
          <rect x="4" y="254" width="172" height="9" rx="2" fill="#13070B" stroke={strokeMuted} strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}

interface ConvergenceHallArchSvgProps {
  sealsEarnedCount: number;
  unlocked: boolean;
  finalUnlocked: boolean;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Sacred astrolabe arch crowning The Grand Atrium.
 * Its five brass arcs progressively illuminate strictly from server-verified seals (0 -> 5).
 */
export function ConvergenceHallArchSvg({
  sealsEarnedCount,
  unlocked,
  finalUnlocked,
  reducedMotion = false,
  className = '',
}: ConvergenceHallArchSvgProps) {
  const arcColors = ['#E5C47E', '#5EEAD4', '#E8A6B8', '#D4A25A', '#F5D896'];
  const clampedSeals = Math.max(0, Math.min(5, sealsEarnedCount));

  return (
    <svg viewBox="0 0 360 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="conv-halo" cx="50%" cy="68%" r="48%">
          <stop
            offset="0%"
            stopColor={unlocked ? '#F5D896' : '#D4AF6A'}
            stopOpacity={0.07 + clampedSeals * 0.068}
          />
          <stop offset="100%" stopColor="#070305" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse
        cx="180"
        cy="84"
        rx="150"
        ry="62"
        fill="url(#conv-halo)"
        className={!reducedMotion && clampedSeals > 0 ? 'animate-portal-glow' : undefined}
        style={
          !reducedMotion && clampedSeals > 0
            ? ({ '--glow-dur': '5.4s', '--glow-delay': '0s' } as React.CSSProperties)
            : undefined
        }
      />

      {/* Five Progressive Seal Arcs (illuminate strictly from server-confirmed seals) */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const lit = idx < clampedSeals;
        const r = 44 + idx * 14;
        const d = `M ${180 - r} 108 A ${r} ${r * 0.72} 0 0 1 ${180 + r} 108`;
        return (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={lit ? arcColors[idx] : '#5A4842'}
            strokeWidth={lit ? 2.2 : 1}
            strokeOpacity={lit ? 0.94 : 0.36}
            strokeDasharray={lit ? undefined : '4 5'}
            className={lit && !reducedMotion ? 'animate-sanctum-arc' : undefined}
            style={
              lit && !reducedMotion
                ? ({ '--arc-delay': `${idx * 0.45}s` } as React.CSSProperties)
                : undefined
            }
          />
        );
      })}

      {/* Five Node Jewels Along Apex */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const lit = idx < clampedSeals;
        const angles = [-138, -114, -90, -66, -42];
        const rad = (angles[idx] * Math.PI) / 180;
        const cx = 180 + Math.cos(rad) * 100;
        const cy = 108 + Math.sin(rad) * 72;
        return (
          <circle
            key={`jewel-${idx}`}
            cx={cx}
            cy={cy}
            r={lit ? 4.6 : 2.8}
            fill={lit ? arcColors[idx] : '#160B0E'}
            stroke={lit ? '#FFF4DA' : '#6C5850'}
            strokeWidth={lit ? 1.2 : 1}
            className={lit && !reducedMotion ? 'animate-rune-glow' : undefined}
            style={
              lit && !reducedMotion
                ? ({ '--rune-glow-color': arcColors[idx], '--rune-delay': `${idx * 0.45}s` } as React.CSSProperties)
                : undefined
            }
          />
        );
      })}

      {/* Innermost Final Chamber Mystery Crest */}
      <circle
        cx="180"
        cy="82"
        r="19"
        fill={finalUnlocked ? '#2E131B' : '#0B0407'}
        stroke={finalUnlocked ? '#FFF0CC' : unlocked ? '#E5C47E' : '#5F4D46'}
        strokeWidth={unlocked || finalUnlocked ? 1.7 : 1.1}
      />
      <polygon
        points="180,68 184,78 194,82 184,86 180,96 176,86 166,82 176,78"
        fill={finalUnlocked ? '#FFF0CC' : unlocked ? '#E5C47E' : 'none'}
        stroke={finalUnlocked || unlocked ? '#F5D896' : '#7A655D'}
        strokeWidth="1"
        className={(unlocked || finalUnlocked) && !reducedMotion ? 'animate-rune-glow' : undefined}
        style={
          (unlocked || finalUnlocked) && !reducedMotion
            ? ({ '--rune-glow-color': '#F5D896', '--rune-delay': '0.3s' } as React.CSSProperties)
            : undefined
        }
      />
      <line x1="20" y1="108" x2="340" y2="108" stroke="#D4AF6A" strokeOpacity="0.22" strokeWidth="1" />
    </svg>
  );
}

interface SealRelicSvgProps {
  wingId: WingId;
  earned: boolean;
  accentHex: string;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Five bespoke sacred relics representing the permanent Wing Seals.
 * Visual brilliance is driven strictly by server-verified `sealEarned`.
 */
export function SealRelicSvg({
  wingId,
  earned,
  accentHex,
  reducedMotion = false,
  className = '',
}: SealRelicSvgProps) {
  const stroke = earned ? accentHex : '#6A5851';
  const accentHighlight = earned ? '#FFF3D8' : '#4E3E38';
  const fillCore = earned ? accentHex : 'none';
  const id = `relic-halo-${wingId}-${earned ? 'lit' : 'dim'}`;
  const clipId = `relic-clip-${wingId}-${earned ? 'lit' : 'dim'}`;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={earned ? accentHex : '#5C4A43'} stopOpacity={earned ? 0.42 : 0.06} />
          <stop offset="100%" stopColor="#070305" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipId}>
          <circle cx="60" cy="60" r="45" />
        </clipPath>
        <linearGradient id={`${id}-glint`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF7E6" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFF7E6" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#FFF7E6" stopOpacity="0" />
        </linearGradient>
      </defs>

      <circle
        cx="60"
        cy="60"
        r="54"
        fill={`url(#${id})`}
        className={earned && !reducedMotion ? 'animate-portal-glow' : undefined}
        style={
          earned && !reducedMotion
            ? ({ '--glow-dur': `${4.8 + wingId * 0.4}s`, '--glow-delay': `${wingId * 0.35}s` } as React.CSSProperties)
            : undefined
        }
      />
      <circle cx="60" cy="60" r="46" fill="#0B0407" fillOpacity={earned ? 0.9 : 0.72} stroke={stroke} strokeWidth={earned ? 1.8 : 1.1} />
      <circle
        cx="60"
        cy="60"
        r="39"
        fill="none"
        stroke={earned ? accentHighlight : '#54433D'}
        strokeOpacity={earned ? 0.48 : 0.32}
        strokeWidth="0.9"
        strokeDasharray="3 4"
      />

      {/* Moving light reflection glint strictly on earned relics */}
      {earned && !reducedMotion && (
        <g clipPath={`url(#${clipId})`}>
          <rect
            x="20"
            y="0"
            width="28"
            height="120"
            fill={`url(#${id}-glint)`}
            className="animate-seal-shimmer"
            style={{ '--shimmer-delay': `${wingId * 0.9}s` } as React.CSSProperties}
          />
        </g>
      )}

      {wingId === 1 && (
        /* Seal of Lucid Logic — Celestial Prism & Astrolabe */
        <g>
          <polygon points="60,22 92,78 28,78" fill="none" stroke={stroke} strokeWidth="1.8" />
          <polygon points="60,34 80,71 40,71" fill="none" stroke={accentHighlight} strokeWidth="0.9" opacity="0.7" />
          <circle cx="60" cy="59" r="10" fill={fillCore} fillOpacity={earned ? 0.85 : 0} stroke={stroke} strokeWidth="1.5" />
          <line x1="60" y1="14" x2="60" y2="28" stroke={stroke} strokeWidth="1.2" />
          <line x1="60" y1="78" x2="60" y2="96" stroke={stroke} strokeWidth="1.2" />
        </g>
      )}

      {wingId === 2 && (
        /* Seal of Quiet Trust — Interlocked Compass Knot */
        <g>
          <rect x="38" y="38" width="44" height="44" rx="5" transform="rotate(45 60 60)" fill="none" stroke={stroke} strokeWidth="1.7" />
          <circle cx="49" cy="60" r="12" fill="none" stroke={stroke} strokeWidth="1.7" />
          <circle cx="71" cy="60" r="12" fill="none" stroke={stroke} strokeWidth="1.7" />
          <circle cx="60" cy="60" r="5" fill={fillCore} fillOpacity={earned ? 0.9 : 0} stroke={accentHighlight} strokeWidth="1" />
        </g>
      )}

      {wingId === 3 && (
        /* Seal of Listening Glass — Crescent & Harmonic Rings */
        <g>
          <path
            d="M 71 28 C 44 31 35 58 49 80 C 57 90 71 91 80 84 C 60 83 49 66 54 46 C 56 36 63 30 71 28 Z"
            fill={fillCore}
            fillOpacity={earned ? 0.88 : 0}
            stroke={stroke}
            strokeWidth="1.6"
          />
          <circle cx="77" cy="56" r="5" fill={earned ? accentHighlight : 'none'} stroke={stroke} strokeWidth="1.2" />
          <path d="M 85 45 A 16 16 0 0 1 85 67" fill="none" stroke={accentHighlight} strokeWidth="1.1" opacity={earned ? 0.8 : 0.35} />
        </g>
      )}

      {wingId === 4 && (
        /* Seal of the Architect — Crowned Compass Nib */
        <g>
          <path d="M 60 22 L 82 59 L 60 96 L 38 59 Z" fill="none" stroke={stroke} strokeWidth="1.8" />
          <path d="M 60 32 L 73 59 L 60 84 L 47 59 Z" fill={fillCore} fillOpacity={earned ? 0.25 : 0} stroke={accentHighlight} strokeWidth="0.9" />
          <line x1="60" y1="36" x2="60" y2="96" stroke={stroke} strokeWidth="1.3" />
          <circle cx="60" cy="59" r="6.5" fill={fillCore} fillOpacity={earned ? 0.92 : 0} stroke={accentHighlight} strokeWidth="1.1" />
        </g>
      )}

      {wingId === 5 && (
        /* Seal of the Chronicle — Star Constellation Medallion */
        <g>
          <circle cx="60" cy="60" r="30" fill="none" stroke={stroke} strokeWidth="1.1" opacity="0.65" />
          <polygon
            points="60,22 68,49 95,60 68,71 60,98 52,71 25,60 52,49"
            fill={fillCore}
            fillOpacity={earned ? 0.82 : 0}
            stroke={stroke}
            strokeWidth="1.5"
          />
          <circle cx="60" cy="60" r="6" fill={earned ? '#FFF7E4' : 'none'} stroke={stroke} strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}
