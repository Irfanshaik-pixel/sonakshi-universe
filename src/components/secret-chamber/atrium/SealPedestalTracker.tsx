import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, Lock } from 'lucide-react';
import type { ChamberWingState, WingId } from '../../../data/chamberStructure';
import { WING_ATRIUM_VISUALS } from '../../../data/chamberAtriumMeta';
import { SealRelicSvg } from './SanctuarySvgArt';

interface SealPedestalTrackerProps {
  wings: ChamberWingState[];
  activeHighlightWing?: WingId | null;
  onSelectWing?: (wing: ChamberWingState) => void;
  spacious?: boolean;
}

/**
 * Dedicated, spacious Seal Pedestal displaying five bespoke SVG sacred relics
 * atop carved obsidian-and-brass plinths. Illumination and acquisition animations
 * strictly follow server-verified `sealEarned` flags.
 */
export function SealPedestalTracker({
  wings,
  activeHighlightWing,
  onSelectWing,
  spacious = false,
}: SealPedestalTrackerProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const earnedCount = wings.filter((w) => w.sealEarned).length;

  // Detect real server-confirmed seal transitions without browser storage
  const prevEarnedRef = useRef<Set<WingId> | null>(null);
  const [newlyEarnedIds, setNewlyEarnedIds] = useState<Set<WingId>>(new Set());

  useEffect(() => {
    const current = new Set<WingId>(wings.filter((w) => w.sealEarned).map((w) => w.wingId));
    if (prevEarnedRef.current !== null) {
      const gained = new Set<WingId>();
      for (const id of current) {
        if (!prevEarnedRef.current.has(id)) gained.add(id);
      }
      if (gained.size > 0) {
        setNewlyEarnedIds(gained);
        const timer = window.setTimeout(() => setNewlyEarnedIds(new Set()), 2200);
        prevEarnedRef.current = current;
        return () => window.clearTimeout(timer);
      }
    }
    prevEarnedRef.current = current;
    return undefined;
  }, [wings]);

  return (
    <section
      aria-label="Chamber Seal Pedestal"
      className={`relative overflow-hidden rounded-2xl border border-[#D4AF6A]/18 bg-gradient-to-b from-[#13060B] via-[#0B0407] to-[#070204] px-5 sm:px-8 lg:px-12 shadow-[0_32px_90px_rgba(0,0,0,0.88)] ${
        spacious ? 'py-12 sm:py-16 space-y-12' : 'py-10 sm:py-12 space-y-10'
      }`}
    >
      {/* Subtle Ambient Header Glow & Gallery Sweep (alive even at 0/5 seals without illuminating sealed relics) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 inset-x-[15%] h-44 rounded-full blur-3xl ${
          reducedMotion ? 'opacity-25' : 'animate-pedestal-sweep'
        }`}
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(212, 175, 106, 0.38), transparent 70%)',
        }}
      />

      <header className="relative z-10 text-center max-w-2xl mx-auto space-y-2.5">
        <p className="text-xs tracking-[0.22em] uppercase text-[#C9B18A] tabular-nums">
          The Seal Pedestal · {earnedCount} of 5 Earned
        </p>
        <h2 className="font-display text-3xl sm:text-4xl text-[#F5E7CC] text-balance">
          Five Relics of Convergence
        </h2>
        <p className="text-sm text-[#BEAC9E] leading-relaxed">
          Each relic awakens upon its plinth only when its Wing is completed and confirmed.
        </p>
      </header>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-y-10 gap-x-6 lg:gap-x-5 items-end max-w-6xl mx-auto">
        {wings.map((wing) => {
          const meta = WING_ATRIUM_VISUALS[wing.wingId];
          const earned = wing.sealEarned;
          const highlighted = activeHighlightWing === wing.wingId;
          const celebrating = newlyEarnedIds.has(wing.wingId) && !reducedMotion;

          return (
            <motion.button
              key={wing.wingId}
              type="button"
              onClick={() => onSelectWing?.(wing)}
              whileHover={reducedMotion ? undefined : { y: -4 }}
              aria-label={`${wing.sealName}, Wing ${wing.roman}. ${
                earned ? 'Earned' : 'Sealed'
              }. ${wing.completedLevelsCount} of ${wing.levelCount} trials completed.`}
              className={`group relative flex flex-col items-center text-center min-h-[44px] pb-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] rounded-xl cursor-pointer ${
                wing.wingId === 5 ? 'sm:col-span-2 lg:col-span-1' : ''
              }`}
            >
              {/* Soft Top Light Beam (Only visible for earned relics) */}
              {earned && (
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 w-28 h-48 blur-2xl opacity-38 ${
                    !reducedMotion ? 'animate-portal-glow' : ''
                  }`}
                  style={
                    {
                      background: `linear-gradient(180deg, ${meta.accentHex} 0%, transparent 100%)`,
                      '--glow-dur': `${4.6 + wing.wingId * 0.45}s`,
                      '--glow-delay': `${wing.wingId * 0.3}s`,
                    } as React.CSSProperties
                  }
                />
              )}

              {/* Acquisition Light-Burst Ring */}
              {celebrating && (
                <motion.span
                  aria-hidden="true"
                  initial={{ scale: 0.65, opacity: 0.9 }}
                  animate={{ scale: 1.9, opacity: 0 }}
                  transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute top-4 w-24 h-24 rounded-full border-2"
                  style={{ borderColor: meta.accentHex }}
                />
              )}

              {/* Floating Relic SVG */}
              <div
                className={`pointer-events-none relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center ${
                  earned && !reducedMotion ? 'animate-relic-float' : ''
                }`}
              >
                <SealRelicSvg
                  wingId={wing.wingId}
                  earned={earned}
                  accentHex={meta.accentHex}
                  reducedMotion={reducedMotion}
                  className="pointer-events-none w-full h-full drop-shadow-[0_18px_28px_rgba(0,0,0,0.88)]"
                />
              </div>

              {/* Sculpted Obsidian & Brass Pedestal Plinth */}
              <div className="relative w-32 -mt-2 flex flex-col items-center" aria-hidden="true">
                <div
                  className="w-24 h-2 rounded-t-sm transition-colors"
                  style={{
                    background: earned
                      ? `linear-gradient(90deg, transparent, ${meta.accentHex}, transparent)`
                      : 'linear-gradient(90deg, transparent, rgba(130,108,95,0.45), transparent)',
                    opacity: earned ? 0.85 : highlighted ? 0.65 : 0.4,
                  }}
                />
                <div className="w-28 h-3 bg-gradient-to-b from-[#2A151B] to-[#14080C] border-x border-t border-[#D4AF6A]/20" />
                <div className="w-32 h-5 bg-gradient-to-b from-[#17090E] to-[#080305] border-x border-b border-[#D4AF6A]/15 shadow-[0_10px_24px_rgba(0,0,0,0.85)]" />
              </div>

              {/* Clean Unboxed Relic Label & Attainment */}
              <div className="mt-4 space-y-1 max-w-[185px]">
                <p className="text-[11px] tracking-[0.18em] uppercase flex items-center justify-center gap-1.5">
                  <span style={{ color: earned ? meta.accentHex : '#9A857B' }}>
                    Wing {wing.roman}
                  </span>
                  <span aria-hidden="true" className="text-[#D4AF6A]/35">
                    ·
                  </span>
                  {earned ? (
                    <span className="inline-flex items-center gap-1 text-[#A7F3D0]">
                      <Check className="w-3 h-3" aria-hidden="true" />
                      Earned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#8F7B71]">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      Sealed
                    </span>
                  )}
                </p>

                <p className={`font-display text-lg leading-snug ${earned ? 'text-[#F6E8CF]' : 'text-[#BDA99E]'}`}>
                  {wing.sealName}
                </p>

                <p className="text-xs text-[#9E8A80] tabular-nums">
                  {wing.completedLevelsCount} / {wing.levelCount} trials
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
