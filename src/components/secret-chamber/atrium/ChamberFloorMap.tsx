import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import type { ChamberWingState, ChamberServerState, WingId } from '../../../data/chamberStructure';
import {
  canEnterWingPortal,
  contentReadinessLabel,
  unlockStatusLabel,
  WING_ATRIUM_VISUALS,
} from '../../../data/chamberAtriumMeta';

interface ChamberFloorMapProps {
  state: ChamberServerState;
  onSelectWing: (wing: ChamberWingState) => void;
}

/**
 * Restyled museum-grade cartographic Floor Plan of The Grand Atrium.
 * Preserves <640px touch node selector and reduced-motion compliance.
 */
export function ChamberFloorMap({ state, onSelectWing }: ChamberFloorMapProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [selectedWingId, setSelectedWingId] = useState<WingId>(1);

  const selectedWing =
    state.wings.find((w) => w.wingId === selectedWingId) ?? state.wings[0];

  const wing1To4Earned = state.wings.filter((w) => w.wingId <= 4 && w.sealEarned).length;

  return (
    <section
      aria-label="Interactive Chamber Floor Map"
      className="rounded-2xl border border-[#D4AF6A]/18 bg-gradient-to-b from-[#13060B] to-[#080305] px-5 sm:px-8 lg:px-10 py-8 sm:py-10 shadow-[0_32px_90px_rgba(0,0,0,0.88)] space-y-8"
    >
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D4AF6A]/15 pb-5">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.22em] uppercase text-[#C9B18A]">
            Sanctuary Plan
          </p>
          <h2 className="font-display text-3xl text-[#F5E7CC]">
            Chamber Floor Map
          </h2>
        </div>

        <span className="text-xs tracking-[0.16em] uppercase text-[#B5A399] tabular-nums">
          {state.sealsEarnedCount} / 5 Seals · {state.totalMainLevels} Trials
        </span>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Cartographic SVG Plan */}
        <div className="lg:col-span-8 space-y-4">
          {/* Mobile Quick Touch Selector (<640px where scaled SVG labels grow small) */}
          <div className="grid grid-cols-2 sm:hidden gap-2" role="group" aria-label="Select chamber wing on map">
            {state.wings.map((wing) => {
              const vis = WING_ATRIUM_VISUALS[wing.wingId];
              const isSelected = wing.wingId === selectedWingId;
              return (
                <button
                  key={`mobile-map-${wing.wingId}`}
                  type="button"
                  onClick={() => setSelectedWingId(wing.wingId)}
                  className={`min-h-[48px] px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                    wing.wingId === 5 ? 'col-span-2' : ''
                  } ${
                    isSelected
                      ? 'border-[#E5C47E] bg-[#240D15] text-[#FFF1CF]'
                      : 'border-[#D4AF6A]/20 bg-[#0D0408] text-[#D6C7BC]'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] tracking-[0.12em]">
                    <span style={{ color: canEnterWingPortal(wing) ? vis.accentHex : '#9A857B' }}>
                      Wing {wing.roman}
                    </span>
                    <span className="tabular-nums text-[#BCA99A]">
                      {wing.completedLevelsCount}/{wing.levelCount}
                    </span>
                  </div>
                  <p className="font-display text-base truncate mt-0.5">{vis.shortTitle}</p>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#D4AF6A]/14 bg-[#070305]/90 p-3 sm:p-5 overflow-hidden">
            <svg
              viewBox="0 0 960 440"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Interactive architectural map showing The Threshold, Grand Atrium, Wings I through V, Convergence Hall, and The Final Chamber"
            >
              <defs>
                <pattern id="sanctuaryGrid" width="48" height="48" patternUnits="userSpaceOnUse">
                  <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#D4AF6A" strokeOpacity="0.045" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="960" height="440" fill="url(#sanctuaryGrid)" />

              {/* Threshold Gate */}
              <rect x="385" y="368" width="190" height="44" rx="22" fill="#14070B" stroke="#D4AF6A" strokeOpacity="0.38" />
              <text x="480" y="395" textAnchor="middle" fill="#E5C47E" fontSize="12" letterSpacing="2">
                THE THRESHOLD
              </text>

              {/* Grand Atrium Compass Rings */}
              <circle cx="480" cy="255" r="82" fill="#0E0509" stroke="#D4AF6A" strokeOpacity="0.28" strokeWidth="1.2" />
              <circle cx="480" cy="255" r="64" fill="none" stroke="#D4AF6A" strokeOpacity="0.14" strokeDasharray="4 6" />
              <line x1="480" y1="368" x2="480" y2="337" stroke="#D4AF6A" strokeOpacity="0.4" strokeWidth="1.4" />

              {/* Convergence Hall & Final Chamber */}
              <line x1="480" y1="173" x2="480" y2="124" stroke={state.convergenceHall.unlockStatus === 'locked' ? '#5E4B44' : '#F5D896'} strokeWidth="1.5" strokeDasharray="4 4" />
              <rect
                x="355"
                y="82"
                width="250"
                height="42"
                rx="21"
                fill="#11060A"
                stroke={state.convergenceHall.unlockStatus === 'locked' ? '#5F4C44' : '#F5D896'}
              />
              <text x="480" y="108" textAnchor="middle" fill="#DECDB9" fontSize="11.5" letterSpacing="1.8">
                CONVERGENCE HALL · {state.sealsEarnedCount}/5
              </text>

              <line x1="480" y1="82" x2="480" y2="54" stroke={state.finalChamber.unlockStatus === 'locked' ? '#5E4B44' : '#FFF1CF'} strokeWidth="1.5" strokeDasharray="4 4" />
              <rect
                x="390"
                y="16"
                width="180"
                height="38"
                rx="19"
                fill="#14070B"
                stroke={state.finalChamber.unlockStatus === 'locked' ? '#5F4C44' : '#FFF1CF'}
              />
              <text x="480" y="40" textAnchor="middle" fill="#C9B3A6" fontSize="11.5" letterSpacing="1.8">
                FINAL CHAMBER
              </text>

              {/* Radial Conduits */}
              {[1, 2, 3, 4].map((wId) => {
                const wing = state.wings.find((w) => w.wingId === wId);
                const coord = WING_ATRIUM_VISUALS[wId as WingId].mapCoord;
                const earned = Boolean(wing?.sealEarned);
                return (
                  <line
                    key={`conduit-${wId}`}
                    x1={coord.x}
                    y1={coord.y}
                    x2={480}
                    y2={255}
                    stroke={earned ? WING_ATRIUM_VISUALS[wId as WingId].accentHex : '#5E4B44'}
                    strokeWidth={earned ? 2 : 1.2}
                    strokeOpacity={earned ? 0.8 : 0.38}
                    strokeDasharray={earned ? undefined : '5 5'}
                  />
                );
              })}

              {/* Five Interactive Wing Nodes */}
              {state.wings.map((wing) => {
                const vis = WING_ATRIUM_VISUALS[wing.wingId];
                const isSelected = wing.wingId === selectedWingId;
                const unlocked = canEnterWingPortal(wing);
                const coord = vis.mapCoord;

                return (
                  <g
                    key={wing.wingId}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select Wing ${wing.roman}: ${vis.shortTitle}`}
                    onClick={() => setSelectedWingId(wing.wingId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedWingId(wing.wingId);
                      }
                    }}
                    style={{ cursor: 'pointer', pointerEvents: 'auto' }}
                    className="focus:outline-none focus-visible:opacity-100"
                  >
                    {isSelected && !reducedMotion && (
                      <motion.circle
                        cx={coord.x}
                        cy={coord.y}
                        r={42}
                        fill="none"
                        stroke={vis.accentHex}
                        strokeOpacity="0.45"
                        strokeWidth="1.4"
                        animate={{ r: [38, 45, 38], opacity: [0.3, 0.72, 0.3] }}
                        transition={{ duration: 2.8, repeat: Infinity }}
                      />
                    )}
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={35}
                      fill={unlocked ? '#1B0A11' : '#0B0407'}
                      stroke={
                        isSelected
                          ? '#FFF1CF'
                          : wing.sealEarned
                            ? '#A7F3D0'
                            : unlocked
                              ? vis.accentHex
                              : '#5F4C44'
                      }
                      strokeWidth={isSelected ? 2.4 : 1.5}
                    />
                    <text
                      x={coord.x}
                      y={coord.y - 3}
                      textAnchor="middle"
                      fill={unlocked ? vis.accentHex : '#9A857B'}
                      fontSize="16"
                      fontWeight="600"
                    >
                      {wing.roman}
                    </text>
                    <text
                      x={coord.x}
                      y={coord.y + 16}
                      textAnchor="middle"
                      fill="#DFCFC5"
                      fontSize="12"
                    >
                      {wing.completedLevelsCount}/{wing.levelCount}
                    </text>
                    <text
                      x={coord.x}
                      y={coord.y + 56}
                      textAnchor="middle"
                      fill={isSelected ? '#FFF1CF' : '#C8B8AD'}
                      fontSize="12"
                      letterSpacing="1"
                    >
                      {vis.shortTitle.toUpperCase()}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Right: Quiet Curatorial Wing Summary */}
        <aside className="lg:col-span-4 lg:pl-6 lg:border-l lg:border-[#D4AF6A]/14 space-y-6">
          {selectedWing && (
            <>
              <div className="space-y-2">
                <p className="text-xs tracking-[0.18em] text-[#BCA99A] flex items-center gap-2">
                  <span style={{ color: canEnterWingPortal(selectedWing) ? WING_ATRIUM_VISUALS[selectedWing.wingId].accentHex : '#9A857B' }}>
                    Wing {selectedWing.roman}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{selectedWing.levelCount} Trials</span>
                </p>
                <h3 className="font-display text-3xl text-[#F5E7CC] leading-tight">
                  {selectedWing.title.replace(/^Wing [IVX]+ — /, '')}
                </h3>
                <p className="text-sm text-[#C4B4A9] leading-relaxed">
                  {selectedWing.subtitle}
                </p>
              </div>

              <dl className="divide-y divide-[#D4AF6A]/12 border-y border-[#D4AF6A]/12 text-sm">
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-[#9E8A80]">Access</dt>
                  <dd className="text-[#F5D896]">{unlockStatusLabel(selectedWing.unlockStatus)}</dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-[#9E8A80]">Seal</dt>
                  <dd className="inline-flex items-center gap-1.5 text-[#F5E7CC]">
                    {selectedWing.sealEarned ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#A7F3D0]" aria-hidden="true" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[#9A857B]" aria-hidden="true" />
                    )}
                    <span>{selectedWing.sealName}</span>
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-3">
                  <dt className="text-[#9E8A80]">Progress</dt>
                  <dd className="tabular-nums text-[#F5E7CC]">
                    {selectedWing.completedLevelsCount} / {selectedWing.levelCount}
                  </dd>
                </div>
                {selectedWing.contentReadiness !== 'published' && (
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <dt className="text-[#9E8A80]">Availability</dt>
                    <dd className="text-[#DFB67E]">{contentReadinessLabel(selectedWing.contentReadiness)}</dd>
                  </div>
                )}
              </dl>

              {selectedWing.wingId === 5 && selectedWing.unlockStatus === 'locked' ? (
                <p className="text-sm text-[#BDA99E] leading-relaxed">
                  The Chronicle of Us remains sealed until all four Seals from Wings I–IV are earned ({wing1To4Earned} / 4 earned).
                </p>
              ) : (
                <button
                  type="button"
                  disabled={!canEnterWingPortal(selectedWing)}
                  onClick={() => onSelectWing(selectedWing)}
                  className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border text-sm tracking-[0.06em] transition-colors ${
                    canEnterWingPortal(selectedWing)
                      ? 'border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-[#FFF3DA] hover:border-[#FFF1CF] cursor-pointer'
                      : 'border-[#D4AF6A]/18 bg-[#100609] text-[#7E6B62] cursor-not-allowed'
                  }`}
                >
                  <span>{canEnterWingPortal(selectedWing) ? 'Enter Wing' : 'Locked'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </aside>
      </div>
    </section>
  );
}
