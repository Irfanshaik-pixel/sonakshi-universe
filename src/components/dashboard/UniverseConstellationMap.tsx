import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Compass } from 'lucide-react';
import {
  PRIMARY_STORY_SECTIONS,
  getSectionVisitedCount,
  type PrimaryStorySectionId,
} from '../../data/storySections';

interface HubCoord {
  x: number;
  y: number;
  radius: number;
  satellites: Array<{ dx: number; dy: number }>;
}

const SECTION_HUB_COORDS: Record<PrimaryStorySectionId, HubCoord> = {
  'how-it-started': {
    x: 205,
    y: 225,
    radius: 13,
    satellites: [
      { dx: -96, dy: -52 },
      { dx: -94, dy: 28 },
      { dx: -44, dy: -88 },
      { dx: 38, dy: -84 },
      { dx: 88, dy: -36 },
      { dx: 84, dy: 42 },
      { dx: 2, dy: 86 },
    ],
  },
  'special-memories': {
    x: 480,
    y: 148,
    radius: 13.5,
    satellites: [
      { dx: -84, dy: -46 },
      { dx: 76, dy: -52 },
      { dx: -68, dy: 64 },
      { dx: 78, dy: 56 },
    ],
  },
  'things-we-hold-dear': {
    x: 755,
    y: 222,
    radius: 13,
    satellites: [
      { dx: -78, dy: -54 },
      { dx: 72, dy: -60 },
      { dx: -58, dy: 70 },
      { dx: 84, dy: 50 },
    ],
  },
};

const BACKGROUND_STARS = [
  { x: 64, y: 78, r: 1.1 },
  { x: 145, y: 54, r: 1.3 },
  { x: 328, y: 72, r: 1.2 },
  { x: 356, y: 318, r: 1.1 },
  { x: 482, y: 334, r: 1.3 },
  { x: 616, y: 68, r: 1.2 },
  { x: 632, y: 322, r: 1.0 },
  { x: 885, y: 88, r: 1.3 },
  { x: 904, y: 298, r: 1.1 },
  { x: 98, y: 332, r: 1.2 },
];

interface UniverseConstellationMapProps {
  visitedPaths: string[];
}

export function UniverseConstellationMap({ visitedPaths }: UniverseConstellationMapProps) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<PrimaryStorySectionId>('how-it-started');

  const activeSection =
    PRIMARY_STORY_SECTIONS.find((s) => s.id === activeId) ?? PRIMARY_STORY_SECTIONS[0];
  const activeProgress = getSectionVisitedCount(activeSection, visitedPaths);

  const hub1 = SECTION_HUB_COORDS['how-it-started'];
  const hub2 = SECTION_HUB_COORDS['special-memories'];
  const hub3 = SECTION_HUB_COORDS['things-we-hold-dear'];

  return (
    <div className="rounded-2xl border border-[#E6C79C]/20 bg-gradient-to-b from-[#170C27]/92 via-[#12081F]/95 to-[#0D0616]/96 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.75)] overflow-hidden">
      {/* Header Bar */}
      <div className="px-5 sm:px-7 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[#F7F1EB]/8">
        <div className="flex items-center gap-2.5 text-xs tracking-[0.2em] uppercase text-[#E6C79C]">
          <Compass className="w-4 h-4 text-[#E6C79C]/85" aria-hidden="true" />
          <span>Three Constellations of Our Story</span>
        </div>
        <p className="text-xs text-[#C4B7CE]/85">
          Select a constellation to preview its memories · Click any star to step inside
        </p>
      </div>

      {/* Interactive Celestial SVG Map: 3 Primary Section Constellations + Nested Memory Satellites */}
      <div className="relative px-3 sm:px-6 pt-4 pb-2">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(230, 199, 156, 0.06), rgba(203, 182, 232, 0.04) 45%, transparent 75%)',
          }}
        />

        <svg
          viewBox="0 0 960 390"
          role="img"
          aria-label="Interactive constellation map connecting How It Started, Special Memories, and Things We Hold Dear"
          className="relative z-10 w-full h-auto block select-none overflow-visible"
        >
          <defs>
            <radialGradient id="hubHaloWarm" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF6E6" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#E6C79C" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#E6C79C" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="threeArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E6C79C" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#7DD3A8" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#F2B8C6" stopOpacity="0.65" />
            </linearGradient>
          </defs>

          {/* Subtle celestial coordinate ellipses */}
          <g opacity="0.14" stroke="#CBB6E8" strokeWidth="0.7" fill="none">
            <ellipse cx="480" cy="196" rx="418" ry="148" strokeDasharray="3 8" />
            <ellipse cx="480" cy="196" rx="280" ry="96" strokeDasharray="2 9" />
          </g>

          {/* Background pinpoints */}
          <g aria-hidden="true">
            {BACKGROUND_STARS.map((s, idx) => (
              <circle key={idx} cx={s.x} cy={s.y} r={s.r} fill="#F7F1EB" opacity="0.34" />
            ))}
          </g>

          {/* Primary sweeping arc joining the 3 story constellations */}
          <motion.path
            d={`M ${hub1.x} ${hub1.y} Q 340 164 ${hub2.x} ${hub2.y} Q 620 162 ${hub3.x} ${hub3.y}`}
            fill="none"
            stroke="url(#threeArcGrad)"
            strokeWidth="1.5"
            strokeOpacity="0.68"
            strokeLinecap="round"
            initial={prefersReducedMotion ? false : { pathLength: 0, opacity: 0.15 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Render the 3 Primary Constellations and their Satellite Memory Nodes */}
          {PRIMARY_STORY_SECTIONS.map((section) => {
            const coord = SECTION_HUB_COORDS[section.id];
            const isActive = section.id === activeId;
            const accent = section.palette.accent;

            return (
              <g key={section.id}>
                {/* Subtle orbital ring enclosing this section's nested memory satellites */}
                <circle
                  cx={coord.x}
                  cy={coord.y}
                  r={isActive ? 92 : 82}
                  fill="none"
                  stroke={accent}
                  strokeOpacity={isActive ? 0.3 : 0.12}
                  strokeWidth={isActive ? 1 : 0.7}
                  strokeDasharray="2.5 5.5"
                />

                {/* Tethers & Clickable Satellite Stars for Nested Memories */}
                {section.memories.map((memory, mIdx) => {
                  const sat = coord.satellites[mIdx % coord.satellites.length];
                  const sx = coord.x + sat.dx;
                  const sy = coord.y + sat.dy;
                  const seen = visitedPaths.includes(memory.trackPath);

                  return (
                    <g key={memory.id}>
                      <line
                        x1={coord.x}
                        y1={coord.y}
                        x2={sx}
                        y2={sy}
                        stroke={accent}
                        strokeOpacity={isActive ? 0.42 : 0.18}
                        strokeWidth={isActive ? 1 : 0.7}
                      />
                      <g
                        transform={`translate(${sx}, ${sy})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${section.title} — ${memory.number} ${memory.title}`}
                        className="cursor-pointer focus:outline-none"
                        onMouseEnter={() => setActiveId(section.id)}
                        onFocus={() => setActiveId(section.id)}
                        onClick={() => navigate(memory.path)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            navigate(memory.path);
                          }
                        }}
                      >
                        <circle cx={0} cy={0} r={18} fill="transparent" />
                        <circle
                          cx={0}
                          cy={0}
                          r={isActive ? 4.4 : 3.2}
                          fill={memory.accentHex}
                          fillOpacity={isActive ? 0.95 : 0.65}
                        />
                        {seen && (
                          <circle
                            cx={0}
                            cy={0}
                            r={7.5}
                            fill="none"
                            stroke="#E6C79C"
                            strokeOpacity="0.55"
                            strokeWidth="0.9"
                          />
                        )}
                      </g>
                    </g>
                  );
                })}

                {/* Primary Section Constellation Hub Star */}
                <g
                  transform={`translate(${coord.x}, ${coord.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Section ${section.number}: ${section.title}. ${section.cardSubtitle} Press Enter to open.`}
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => setActiveId(section.id)}
                  onFocus={() => setActiveId(section.id)}
                  onClick={() => {
                    setActiveId(section.id);
                    navigate(section.path);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(section.path);
                    }
                  }}
                >
                  <circle cx={0} cy={0} r={40} fill="transparent" />

                  <circle
                    cx={0}
                    cy={0}
                    r={isActive ? coord.radius * 3.5 : coord.radius * 2.5}
                    fill="url(#hubHaloWarm)"
                    opacity={isActive ? 0.95 : 0.55}
                  />

                  <circle
                    cx={0}
                    cy={0}
                    r={coord.radius + (isActive ? 10 : 6)}
                    fill="none"
                    stroke={accent}
                    strokeOpacity={isActive ? 0.85 : 0.4}
                    strokeWidth={isActive ? 1.3 : 0.9}
                  />

                  {/* Four-point luminous constellation star */}
                  <path
                    d={`M 0 ${-coord.radius * 1.9} L ${coord.radius * 0.34} ${-coord.radius * 0.34} L ${coord.radius * 1.9} 0 L ${coord.radius * 0.34} ${coord.radius * 0.34} L 0 ${coord.radius * 1.9} L ${-coord.radius * 0.34} ${coord.radius * 0.34} L ${-coord.radius * 1.9} 0 L ${-coord.radius * 0.34} ${-coord.radius * 0.34} Z`}
                    fill={accent}
                  />
                  <circle cx={0} cy={0} r={coord.radius * 0.48} fill="#FFF9F0" />

                  {/* Section Numeral & Title */}
                  <text
                    x={0}
                    y={section.id === 'special-memories' ? -36 : 44}
                    textAnchor="middle"
                    fill={accent}
                    fontSize="11"
                    letterSpacing="2.4"
                    className="uppercase font-sans"
                  >
                    {section.number}
                  </text>
                  <text
                    x={0}
                    y={section.id === 'special-memories' ? -54 : 66}
                    textAnchor="middle"
                    fill="#F7F1EB"
                    fontSize="18"
                    className="font-display"
                  >
                    {section.title}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Curatorial Preview Panel for the Active Primary Section */}
      <div className="px-5 sm:px-7 pb-6 pt-2 space-y-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-xl border border-white/12 p-5 sm:p-6 space-y-5"
            style={{
              background: `linear-gradient(135deg, ${activeSection.palette.bgFrom}, ${activeSection.palette.bgVia} 60%, ${activeSection.palette.bgTo})`,
            }}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-3 text-[11px] tracking-[0.2em] uppercase">
                  <span style={{ color: activeSection.palette.accent }}>
                    Section {activeSection.number}
                  </span>
                  <span className="text-[#C4B7CE]/50">·</span>
                  <span className="text-[#C4B7CE]/90">
                    {activeSection.memories.length} Memories
                  </span>
                  {activeProgress.visited > 0 && (
                    <>
                      <span className="text-[#C4B7CE]/50">·</span>
                      <span className="inline-flex items-center gap-1 text-[#E6C79C]">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>
                          {activeProgress.visited}/{activeProgress.total} visited
                        </span>
                      </span>
                    </>
                  )}
                </div>

                <h3 className="font-display text-3xl text-[#F7F1EB]">{activeSection.title}</h3>
                <p className="font-display italic text-lg text-[#E4D8EC]">
                  “{activeSection.narrativeIntro}”
                </p>
              </div>

              <Link
                to={activeSection.path}
                className="min-h-[44px] inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg border text-xs tracking-[0.16em] uppercase font-medium transition-colors shrink-0 self-start md:self-auto"
                style={{
                  borderColor: `${activeSection.palette.accent}88`,
                  color: '#F7F1EB',
                  backgroundColor: 'rgba(17, 10, 24, 0.52)',
                }}
              >
                <span>Enter {activeSection.title}</span>
                <ArrowRight
                  className="w-3.5 h-3.5"
                  style={{ color: activeSection.palette.accent }}
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Nested Memory Satellites inside the Selected Constellation */}
            <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {activeSection.memories.map((memory) => {
                const seen = visitedPaths.includes(memory.trackPath);
                return (
                  <Link
                    key={memory.id}
                    to={memory.path}
                    className="group min-h-[44px] px-3.5 py-2.5 rounded-lg bg-black/25 hover:bg-black/40 border border-white/8 hover:border-white/25 flex items-center justify-between gap-2 transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="text-[11px] font-medium tracking-[0.16em] tabular-nums shrink-0"
                        style={{ color: memory.accentHex }}
                      >
                        {memory.number}
                      </span>
                      <span className="text-xs sm:text-sm text-[#F7F1EB] truncate">
                        {memory.title}
                      </span>
                    </span>
                    {seen ? (
                      <Check
                        className="w-3.5 h-3.5 text-[#E6C79C] shrink-0"
                        aria-label="Visited"
                      />
                    ) : (
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#C4B7CE]/65 group-hover:translate-x-0.5 transition-transform shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Quick 3-Section Selector Bar */}
        <div
          role="tablist"
          aria-label="Select one of the three story constellations"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1"
        >
          {PRIMARY_STORY_SECTIONS.map((section) => {
            const selected = section.id === activeId;
            return (
              <button
                key={section.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveId(section.id)}
                className={`min-h-[44px] px-4 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  selected
                    ? 'bg-white/[0.07] border-[#E6C79C]/45 text-[#F7F1EB]'
                    : 'bg-transparent border-white/8 hover:border-white/20 text-[#C4B7CE]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="text-[11px] tracking-[0.18em] font-medium tabular-nums"
                    style={{ color: section.palette.accent }}
                  >
                    {section.number}
                  </span>
                  <span className="font-display text-lg truncate">{section.title}</span>
                </span>
                <span className="text-[10px] tracking-[0.14em] uppercase text-[#C4B7CE]/75 shrink-0">
                  {section.memories.length} items
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
