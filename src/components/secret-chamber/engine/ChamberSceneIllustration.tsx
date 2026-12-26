import { Eye, Sparkles } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type {
  PuzzleHotspotSpec,
  SceneEnvironmentTheme,
} from '../../../../shared/chamber/puzzleTypes';

interface ThemePalette {
  skyTop: string;
  skyBottom: string;
  stone: string;
  accent: string;
  secondary: string;
  motif:
    | 'scale'
    | 'matrix'
    | 'astrolabe'
    | 'mirrors'
    | 'gears'
    | 'cipher'
    | 'monolith'
    | 'desk'
    | 'arch'
    | 'vault'
    | 'lantern'
    | 'pier'
    | 'parlor'
    | 'prism'
    | 'loom'
    | 'balcony'
    | 'pendulum'
    | 'irfan'
    | 'midnight-archive'
    | 'rabbit-gallery'
    | 'leather-atelier'
    | 'turning-point'
    | 'witness-study'
    | 'conduit-vi'
    | 'final-sanctum';
}

const THEME_PALETTES: Record<SceneEnvironmentTheme, ThemePalette> = {
  'scale-rotunda': { skyTop: '#1A0D10', skyBottom: '#090406', stone: '#261419', accent: '#E5C47E', secondary: '#5EEAD4', motif: 'scale' },
  'celestial-matrix': { skyTop: '#0E1226', skyBottom: '#07060F', stone: '#191D33', accent: '#8DE2D8', secondary: '#E5C47E', motif: 'matrix' },
  'astrolabe-dome': { skyTop: '#1C140F', skyBottom: '#080506', stone: '#2A1D15', accent: '#F2CA78', secondary: '#67E8F9', motif: 'astrolabe' },
  'obsidian-mirrors': { skyTop: '#12101B', skyBottom: '#060509', stone: '#1B1826', accent: '#CBD5E1', secondary: '#5EEAD4', motif: 'mirrors' },
  'horology-vault': { skyTop: '#1B110D', skyBottom: '#070405', stone: '#2B1B14', accent: '#D4AF6A', secondary: '#38BDF8', motif: 'gears' },
  'cipher-scriptorium': { skyTop: '#210F18', skyBottom: '#090407', stone: '#2E1622', accent: '#F5D08A', secondary: '#5EEAD4', motif: 'cipher' },
  'apex-monolith': { skyTop: '#191026', skyBottom: '#06030A', stone: '#261A36', accent: '#F7DC9C', secondary: '#5EEAD4', motif: 'monolith' },
  'candle-ledger': { skyTop: '#1B1011', skyBottom: '#080406', stone: '#2A181A', accent: '#E8C587', secondary: '#5EEAD4', motif: 'desk' },
  'dual-truth-hall': { skyTop: '#0F1A1E', skyBottom: '#06080A', stone: '#18282D', accent: '#5EEAD4', secondary: '#E5C47E', motif: 'arch' },
  'sealed-archive': { skyTop: '#121622', skyBottom: '#07080D', stone: '#1E2434', accent: '#A7F3D0', secondary: '#D4AF6A', motif: 'vault' },
  'dusk-courtyard': { skyTop: '#16111F', skyBottom: '#060509', stone: '#221C30', accent: '#F3C68F', secondary: '#5EEAD4', motif: 'lantern' },
  'anchor-pier': { skyTop: '#0B1620', skyBottom: '#04080C', stone: '#142433', accent: '#5EEAD4', secondary: '#F5D896', motif: 'pier' },
  'mist-parlor': { skyTop: '#24121B', skyBottom: '#0A0508', stone: '#321926', accent: '#F2B8C6', secondary: '#E5C47E', motif: 'parlor' },
  'prism-observatory': { skyTop: '#1A1324', skyBottom: '#07050B', stone: '#271D34', accent: '#F2B8C6', secondary: '#67E8F9', motif: 'prism' },
  'calligraphy-loom': { skyTop: '#23131A', skyBottom: '#090407', stone: '#341D26', accent: '#F4C6D2', secondary: '#D4AF6A', motif: 'loom' },
  'balcony-alcove': { skyTop: '#141728', skyBottom: '#06070D', stone: '#20243C', accent: '#F2B8C6', secondary: '#93C5FD', motif: 'balcony' },
  'pendulum-gallery': { skyTop: '#1D1221', skyBottom: '#070409', stone: '#2B1B31', accent: '#F7C9D6', secondary: '#5EEAD4', motif: 'pendulum' },
  'irfan-parlor': { skyTop: '#22140F', skyBottom: '#0A0505', stone: '#301C16', accent: '#E5C47E', secondary: '#5EEAD4', motif: 'irfan' },
  'irfan-scales': { skyTop: '#1F1311', skyBottom: '#080405', stone: '#2E1B19', accent: '#E5C47E', secondary: '#5EEAD4', motif: 'scale' },
  'irfan-nocturne': { skyTop: '#141222', skyBottom: '#06050B', stone: '#211E33', accent: '#D4AF6A', secondary: '#67E8F9', motif: 'gears' },
  'irfan-curio': { skyTop: '#211512', skyBottom: '#080506', stone: '#311F1B', accent: '#F5D08A', secondary: '#5EEAD4', motif: 'vault' },
  'irfan-ledger': { skyTop: '#26141A', skyBottom: '#080406', stone: '#381C25', accent: '#F5D896', secondary: '#5EEAD4', motif: 'monolith' },
  'midnight-conversation-archive': { skyTop: '#1D0A0E', skyBottom: '#060204', stone: '#2D1215', accent: '#E5C47E', secondary: '#9F1239', motif: 'midnight-archive' },
  'velvet-rabbit-gallery': { skyTop: '#0B1026', skyBottom: '#050713', stone: '#3B1120', accent: '#D9B56D', secondary: '#8C2D49', motif: 'rabbit-gallery' },
  'leather-craft-atelier': { skyTop: '#22100B', skyBottom: '#070303', stone: '#351A13', accent: '#D4AF6A', secondary: '#9F1239', motif: 'leather-atelier' },
  'turning-point-chamber': { skyTop: '#1B090E', skyBottom: '#050204', stone: '#2C1118', accent: '#E8C587', secondary: '#E11D48', motif: 'turning-point' },
  'witness-dossiers-study': { skyTop: '#230C10', skyBottom: '#060203', stone: '#381619', accent: '#F5D08A', secondary: '#9F1239', motif: 'witness-study' },
  'chronicle-fragment-vi': { skyTop: '#190B12', skyBottom: '#050205', stone: '#29121C', accent: '#E5C47E', secondary: '#5EEAD4', motif: 'conduit-vi' },
  'final-fragment-sanctum': { skyTop: '#260A10', skyBottom: '#040103', stone: '#3A1119', accent: '#F7DC9C', secondary: '#E11D48', motif: 'final-sanctum' },
};

interface ChamberSceneIllustrationProps {
  theme: SceneEnvironmentTheme;
  title: string;
  caption: string;
  hotspots: PuzzleHotspotSpec[];
  activeHotspotId: string | null;
  discoveredIds: string[];
  onInspectHotspot: (hotspot: PuzzleHotspotSpec) => void;
}

export function ChamberSceneIllustration({
  theme,
  title,
  caption,
  hotspots,
  activeHotspotId,
  discoveredIds,
  onInspectHotspot,
}: ChamberSceneIllustrationProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const palette = THEME_PALETTES[theme];

  return (
    <div className="relative rounded-2xl border border-[#D4AF6A]/30 bg-[#080406] overflow-hidden shadow-[0_24px_64px_rgba(0,0,0,0.85)]">
      {/* Multi-Layered 2D Architectural Illustration Stage */}
      <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] min-h-[210px]">
        <svg
          viewBox="0 0 960 400"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full select-none"
          role="img"
          aria-label={`Architectural illustration of ${title}`}
        >
          <defs>
            <linearGradient id={`bg-${theme}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.skyTop} />
              <stop offset="100%" stopColor={palette.skyBottom} />
            </linearGradient>
            <radialGradient id={`glow-${theme}`} cx="50%" cy="42%" r="55%">
              <stop offset="0%" stopColor={palette.accent} stopOpacity="0.24" />
              <stop offset="55%" stopColor={palette.secondary} stopOpacity="0.08" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Layer 1: Background Chamber Vault */}
          <rect width="960" height="400" fill={`url(#bg-${theme})`} />
          <rect width="960" height="400" fill={`url(#glow-${theme})`} />

          {/* Architectural Background Ribbing & Vault Arches */}
          <g stroke={palette.accent} strokeOpacity="0.14" fill="none" strokeWidth="1.2">
            <path d="M 80 400 L 80 150 Q 480 -20 880 150 L 880 400" />
            <path d="M 180 400 L 180 175 Q 480 45 780 175 L 780 400" />
            <path d="M 300 400 L 300 205 Q 480 115 660 205 L 660 400" />
          </g>

          {/* Cyan Futuristic Intelligence Grid Traces */}
          <g stroke={palette.secondary} strokeOpacity="0.2" fill="none" strokeWidth="1">
            <line x1="0" y1="322" x2="960" y2="322" strokeDasharray="6 8" />
            <circle cx="480" cy="185" r="118" strokeDasharray="3 7" />
            <circle cx="480" cy="185" r="82" strokeOpacity="0.28" />
          </g>

          {/* Layer 2: Middle-Ground Motif Architecture tailored to Chamber */}
          {palette.motif === 'scale' && (
            <g stroke={palette.accent} fill="none" strokeWidth="2">
              <line x1="480" y1="95" x2="480" y2="310" strokeWidth="3" />
              <line x1="340" y1="150" x2="620" y2="150" strokeWidth="3" />
              <path d="M 340 150 L 305 235 L 375 235 Z" fill={palette.stone} fillOpacity="0.7" />
              <path d="M 620 150 L 585 235 L 655 235 Z" fill={palette.stone} fillOpacity="0.7" />
              <rect x="420" y="305" width="120" height="24" rx="4" fill={palette.stone} />
            </g>
          )}

          {palette.motif === 'matrix' && (
            <g>
              {[0, 1, 2].map((r) =>
                [0, 1, 2].map((c) => (
                  <rect
                    key={`m-${r}-${c}`}
                    x={405 + c * 52}
                    y={108 + r * 52}
                    width="44"
                    height="44"
                    rx="6"
                    fill={palette.stone}
                    stroke={palette.accent}
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                ))
              )}
            </g>
          )}

          {(palette.motif === 'astrolabe' || palette.motif === 'prism') && (
            <g stroke={palette.accent} fill="none" strokeWidth="1.6">
              <circle cx="480" cy="185" r="95" strokeOpacity="0.7" />
              <circle cx="480" cy="185" r="68" stroke={palette.secondary} strokeOpacity="0.65" />
              <circle cx="480" cy="185" r="38" strokeOpacity="0.85" />
              <line x1="365" y1="185" x2="595" y2="185" strokeOpacity="0.45" />
              <line x1="480" y1="70" x2="480" y2="300" strokeOpacity="0.45" />
            </g>
          )}

          {(palette.motif === 'mirrors' || palette.motif === 'arch') && (
            <g>
              {[220, 390, 570, 740].map((x, idx) => (
                <g key={x}>
                  <rect
                    x={x - 36}
                    y="108"
                    width="72"
                    height="196"
                    rx="36"
                    fill={palette.stone}
                    stroke={idx % 2 === 0 ? palette.accent : palette.secondary}
                    strokeOpacity="0.5"
                    strokeWidth="1.6"
                  />
                  <line
                    x1={x - 16}
                    y1="145"
                    x2={x + 16}
                    y2="255"
                    stroke={palette.secondary}
                    strokeOpacity="0.24"
                  />
                </g>
              ))}
            </g>
          )}

          {palette.motif === 'gears' && (
            <g stroke={palette.accent} fill="none" strokeWidth="2">
              <circle cx="385" cy="185" r="56" strokeDasharray="10 6" />
              <circle cx="515" cy="175" r="76" stroke={palette.secondary} strokeDasharray="12 6" />
              <circle cx="625" cy="215" r="42" strokeDasharray="8 5" />
              <line x1="480" y1="185" x2="480" y2="310" strokeWidth="2.5" />
              <circle cx="480" cy="312" r="14" fill={palette.accent} fillOpacity="0.65" />
            </g>
          )}

          {(palette.motif === 'cipher' || palette.motif === 'desk' || palette.motif === 'parlor' || palette.motif === 'loom') && (
            <g>
              <rect x="270" y="212" width="420" height="106" rx="10" fill={palette.stone} stroke={palette.accent} strokeOpacity="0.45" />
              <circle cx="480" cy="162" r="52" fill="#0B0609" stroke={palette.accent} strokeOpacity="0.65" strokeWidth="1.8" />
              <circle cx="480" cy="162" r="34" fill="none" stroke={palette.secondary} strokeOpacity="0.65" strokeDasharray="4 4" />
            </g>
          )}

          {(palette.motif === 'monolith' || palette.motif === 'vault' || palette.motif === 'irfan' || palette.motif === 'pendulum') && (
            <g>
              <polygon
                points="425,315 445,86 515,86 535,315"
                fill={palette.stone}
                stroke={palette.accent}
                strokeOpacity="0.6"
                strokeWidth="2"
              />
              <circle cx="480" cy="168" r="24" fill="none" stroke={palette.secondary} strokeWidth="2" />
              <line x1="480" y1="90" x2="480" y2="310" stroke={palette.secondary} strokeOpacity="0.45" strokeDasharray="5 5" />
            </g>
          )}

          {(palette.motif === 'lantern' || palette.motif === 'pier' || palette.motif === 'balcony') && (
            <g stroke={palette.accent} fill="none" strokeWidth="1.6">
              <path d="M 140 285 L 820 285" strokeOpacity="0.55" />
              {[250, 480, 710].map((lx) => (
                <g key={lx}>
                  <line x1={lx} y1="125" x2={lx} y2="285" strokeOpacity="0.5" />
                  <polygon
                    points={`${lx - 14},125 ${lx + 14},125 ${lx + 10},162 ${lx - 10},162`}
                    fill={palette.secondary}
                    fillOpacity="0.22"
                    stroke={palette.accent}
                  />
                </g>
              ))}
            </g>
          )}

          {palette.motif === 'midnight-archive' && (
            <g>
              <rect x="190" y="96" width="160" height="225" rx="6" fill={palette.stone} stroke={palette.accent} strokeOpacity="0.45" />
              <rect x="610" y="96" width="160" height="225" rx="6" fill={palette.stone} stroke={palette.accent} strokeOpacity="0.45" />
              {[135, 185, 235, 285].map((y) => (
                <g key={y} stroke={palette.accent} strokeOpacity="0.28">
                  <line x1="205" y1={y} x2="335" y2={y} />
                  <line x1="625" y1={y} x2="755" y2={y} />
                </g>
              ))}
              <circle cx="480" cy="175" r="76" fill="#0B0406" stroke={palette.accent} strokeWidth="2" />
              <circle cx="480" cy="175" r="58" fill="none" stroke={palette.secondary} strokeWidth="1.5" strokeDasharray="6 5" />
              <line x1="480" y1="175" x2="480" y2="128" stroke={palette.accent} strokeWidth="2.4" />
              <line x1="480" y1="175" x2="520" y2="195" stroke={palette.secondary} strokeWidth="2" />
              <rect x="405" y="274" width="150" height="44" rx="5" fill="#18080B" stroke={palette.accent} strokeOpacity="0.6" />
            </g>
          )}

          {palette.motif === 'rabbit-gallery' && (
            <g>
              {/* Recessed Midnight-Velvet & Burgundy Gallery Alcove */}
              <rect x="356" y="84" width="248" height="190" rx="18" fill="#0B1026" stroke={palette.accent} strokeWidth="1.4" strokeOpacity="0.55" />
              <rect x="378" y="102" width="204" height="154" rx="12" fill={palette.stone} fillOpacity="0.58" stroke={palette.secondary} strokeOpacity="0.65" />
              {/* Frosted Glass Vitrine Halo */}
              <circle cx="480" cy="182" r="64" fill="#F2ECE1" fillOpacity="0.06" stroke={palette.accent} strokeWidth="0.9" strokeOpacity="0.35" strokeDasharray="3 5" />
              <ellipse cx="480" cy="244" rx="46" ry="6" fill={palette.accent} fillOpacity="0.16" />
              {/* Delicate Antique-Gold Line-Art Symbolic Rabbit Silhouette (no solid fills or physical toy traits) */}
              <path
                d="M 465 240 C 454 240 448 225 452 210 C 455 198 462 192 465 186 C 458 179 457 167 464 159 C 459 144 458 124 466 116 C 472 111 477 125 478 144 C 481 143 485 143 488 145 C 490 126 496 112 502 117 C 509 124 507 145 498 160 C 505 168 504 180 496 187 C 501 195 508 205 509 218 C 510 231 502 240 492 240 Z"
                fill="none"
                stroke={palette.accent}
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Subtle under-desk architectural pedestal reference */}
              <rect x="336" y="274" width="288" height="48" rx="6" fill="#180810" stroke={palette.accent} strokeOpacity="0.55" strokeWidth="1.3" />
              <rect x="436" y="286" width="88" height="24" rx="4" fill="#0B1026" stroke={palette.accent} strokeWidth="1.1" strokeOpacity="0.7" />
              <line x1="452" y1="298" x2="508" y2="298" stroke={palette.accent} strokeWidth="1.2" strokeOpacity="0.65" />
            </g>
          )}

          {palette.motif === 'leather-atelier' && (
            <g>
              <rect x="230" y="218" width="500" height="104" rx="8" fill={palette.stone} stroke={palette.accent} strokeOpacity="0.55" strokeWidth="1.8" />
              <rect x="360" y="132" width="240" height="114" rx="8" fill="#2C120E" stroke={palette.accent} strokeWidth="2" />
              <line x1="480" y1="132" x2="480" y2="246" stroke={palette.secondary} strokeWidth="3" strokeDasharray="7 5" />
              {[152, 178, 204, 228].map((y) => (
                <g key={y}>
                  <line x1="468" y1={y} x2="492" y2={y} stroke={palette.accent} strokeWidth="2.2" />
                  <circle cx="465" cy={y} r="2.5" fill={palette.accent} />
                  <circle cx="495" cy={y} r="2.5" fill={palette.accent} />
                </g>
              ))}
              <rect x="576" y="168" width="28" height="44" rx="4" fill={palette.accent} fillOpacity="0.85" />
            </g>
          )}

          {palette.motif === 'turning-point' && (
            <g>
              <polygon points="235,318 265,168 355,168 375,318" fill={palette.stone} stroke={palette.accent} strokeOpacity="0.6" strokeWidth="1.8" />
              <polygon points="585,318 605,168 695,168 725,318" fill={palette.stone} stroke={palette.accent} strokeOpacity="0.6" strokeWidth="1.8" />
              <line x1="355" y1="180" x2="605" y2="180" stroke={palette.accent} strokeOpacity="0.45" strokeDasharray="6 6" />
              <line x1="480" y1="88" x2="480" y2="262" stroke={palette.accent} strokeWidth="2.4" />
              <circle cx="480" cy="264" r="22" fill={palette.secondary} fillOpacity="0.85" stroke={palette.accent} strokeWidth="2" />
            </g>
          )}

          {palette.motif === 'witness-study' && (
            <g>
              <rect x="210" y="198" width="540" height="122" rx="8" fill={palette.stone} stroke={palette.accent} strokeOpacity="0.65" strokeWidth="2" />
              {[0, 1, 2, 3].map((idx) => {
                const dx = 232 + idx * 128;
                return (
                  <g key={dx}>
                    <rect x={dx} y="220" width="112" height="76" rx="6" fill="#18080A" stroke={palette.accent} strokeOpacity="0.5" />
                    <circle cx={dx + 56} cy="252" r="14" fill={palette.secondary} stroke={palette.accent} strokeWidth="1.4" />
                    <rect x={dx + 36} y="278" width="40" height="6" rx="3" fill={palette.accent} fillOpacity="0.75" />
                  </g>
                );
              })}
              <rect x="340" y="106" width="280" height="72" rx="6" fill="#120608" stroke={palette.accent} strokeOpacity="0.4" />
              <line x1="368" y1="130" x2="592" y2="130" stroke={palette.secondary} strokeOpacity="0.65" strokeDasharray="4 4" />
              <line x1="368" y1="154" x2="592" y2="154" stroke={palette.accent} strokeOpacity="0.45" />
            </g>
          )}

          {palette.motif === 'conduit-vi' && (
            <g>
              <polygon points="420,320 442,92 518,92 540,320" fill={palette.stone} stroke={palette.accent} strokeWidth="2" />
              <path d="M 160 280 Q 320 265 445 190" fill="none" stroke="#BE123C" strokeWidth="3" />
              <path d="M 800 280 Q 640 265 515 190" fill="none" stroke={palette.secondary} strokeWidth="3" />
              <circle cx="480" cy="185" r="32" fill="#0B0407" stroke={palette.accent} strokeWidth="2.2" />
              <circle cx="480" cy="185" r="16" fill="#BE123C" fillOpacity="0.75" />
            </g>
          )}

          {palette.motif === 'final-sanctum' && (
            <g>
              {[180, 290, 390, 570, 670, 780].map((cx, idx) => (
                <line
                  key={cx}
                  x1={cx}
                  y1={idx % 2 === 0 ? 315 : 85}
                  x2="480"
                  y2="188"
                  stroke={idx === 4 ? '#E5C47E' : palette.secondary}
                  strokeOpacity="0.55"
                  strokeWidth="2"
                  strokeDasharray={idx === 4 ? undefined : '5 5'}
                />
              ))}
              <circle cx="480" cy="188" r="78" fill="#140509" stroke={palette.accent} strokeWidth="2.4" />
              <circle cx="480" cy="188" r="52" fill="none" stroke={palette.secondary} strokeWidth="2" />
              <polygon points="480,148 514,188 480,228 446,188" fill="#9F1239" stroke={palette.accent} strokeWidth="2" />
            </g>
          )}

          {/* Layer 3: Foreground Obsidian Columns Framing Fixed Viewpoint */}
          <rect x="0" y="0" width="44" height="400" fill="#060204" />
          <rect x="916" y="0" width="44" height="400" fill="#060204" />
          <rect x="0" y="328" width="960" height="72" fill="#050203" fillOpacity="0.82" />
        </svg>

        {/* Subtle Top Architectural Caption */}
        <div className="relative z-10 flex items-center justify-between gap-3 px-4 sm:px-6 pt-3 pointer-events-none">
          <span className="text-[11px] tracking-[0.18em] uppercase text-[#E5C47E]/90 bg-[#080305]/75 px-2.5 py-1 rounded-md border border-[#D4AF6A]/20">
            {caption}
          </span>
          <span className="text-[11px] tracking-[0.14em] uppercase text-[#B5A399] bg-[#080305]/75 px-2.5 py-1 rounded-md border border-[#D4AF6A]/20 tabular-nums">
            Inspect Objects ({discoveredIds.length}/{hotspots.length})
          </span>
        </div>

        {/* Interactive Close-Up Hotspots */}
        <div className="absolute inset-0 z-20">
          {hotspots.map((hs) => {
            const isActive = hs.id === activeHotspotId;
            const isDiscovered = discoveredIds.includes(hs.id);

            return (
              <motion.button
                key={hs.id}
                type="button"
                onClick={() => onInspectHotspot(hs)}
                style={{ left: `${hs.xPct}%`, top: `${hs.yPct}%` }}
                whileHover={reducedMotion ? undefined : { scale: 1.05 }}
                whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                aria-label={`Inspect ${hs.label}`}
                aria-pressed={isActive}
                className={`-translate-x-1/2 -translate-y-1/2 absolute min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5EEAD4] ${
                  isActive
                    ? 'border-[#FFF1CF] bg-[#2D1119]/95 text-[#FFF1CF]'
                    : isDiscovered
                      ? 'border-[#5EEAD4]/60 bg-[#0C191A]/90 text-[#B9F3EA]'
                      : 'border-[#D4AF6A]/65 bg-[#16080D]/92 text-[#F5D896] hover:border-[#FFF1CF]'
                }`}
              >
                {isDiscovered ? (
                  <Sparkles className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
                ) : (
                  <Eye className="w-3.5 h-3.5 text-[#E5C47E] shrink-0" aria-hidden="true" />
                )}
                <span className="whitespace-nowrap hidden sm:inline">{hs.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Mobile-friendly explicit Hotspot Strip so small viewports can inspect cleanly without hunting tiny coordinates */}
      <div className="sm:hidden border-t border-[#D4AF6A]/18 bg-[#0C0508] px-3 py-2.5 flex flex-wrap gap-2">
        {hotspots.map((hs) => {
          const isActive = hs.id === activeHotspotId;
          const isDiscovered = discoveredIds.includes(hs.id);
          return (
            <button
              key={`mob-${hs.id}`}
              type="button"
              onClick={() => onInspectHotspot(hs)}
              className={`min-h-[40px] flex-1 basis-[45%] px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#FFF1CF] bg-[#2D1119] text-[#FFF1CF]'
                  : isDiscovered
                    ? 'border-[#5EEAD4]/45 bg-[#0C191A] text-[#B9F3EA]'
                    : 'border-[#D4AF6A]/35 bg-[#15080C] text-[#F5D896]'
              }`}
            >
              <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{hs.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
