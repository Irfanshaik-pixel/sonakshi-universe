import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lock } from 'lucide-react';
import atriumPanorama from '../../../assets/images/grand_atrium_sanctuary_1798305557780.jpg';
import type { ChamberServerState, ChamberWingState } from '../../../data/chamberStructure';
import {
  canEnterWingPortal,
  WING_ATRIUM_VISUALS,
} from '../../../data/chamberAtriumMeta';
import { chamberAudio } from '../AudioController';
import { CompanionSanctuaryAlcove } from './CompanionSanctuaryAlcove';
import {
  ConvergenceHallArchSvg,
  WingPortalSvg,
} from './SanctuarySvgArt';

interface AtriumArchitectureSceneProps {
  state: ChamberServerState;
  onSelectWing: (wing: ChamberWingState) => void;
  onSelectLockedDestination: (title: string, reason: string) => void;
  onInspectWing?: (wing: ChamberWingState) => void;
  onInspectSanctum?: (kind: 'convergence' | 'final') => void;
  activeWingId?: number | null;
}

const AMBIENT_MOTES = [
  { left: '10%', top: '34%', size: 2.5, dx: '14px', dy: '-30px', dur: '13s', delay: '0s' },
  { left: '18%', top: '20%', size: 3.2, dx: '-10px', dy: '-24px', dur: '15s', delay: '1.4s' },
  { left: '26%', top: '56%', size: 2.2, dx: '12px', dy: '-28px', dur: '11s', delay: '2.8s' },
  { left: '34%', top: '28%', size: 3.5, dx: '16px', dy: '-34px', dur: '16s', delay: '0.5s' },
  { left: '43%', top: '18%', size: 2.6, dx: '-12px', dy: '-22px', dur: '12s', delay: '3.6s' },
  { left: '49%', top: '44%', size: 3, dx: '10px', dy: '-26px', dur: '14s', delay: '1.9s' },
  { left: '57%', top: '26%', size: 2.4, dx: '-14px', dy: '-30px', dur: '13s', delay: '4.1s' },
  { left: '64%', top: '52%', size: 3.2, dx: '12px', dy: '-24px', dur: '15s', delay: '0.9s' },
  { left: '72%', top: '22%', size: 2.6, dx: '-10px', dy: '-28px', dur: '12s', delay: '2.3s' },
  { left: '79%', top: '42%', size: 3, dx: '14px', dy: '-22px', dur: '14s', delay: '4.8s' },
  { left: '86%', top: '26%', size: 2.5, dx: '-8px', dy: '-30px', dur: '16s', delay: '1.1s' },
  { left: '38%', top: '68%', size: 2.4, dx: '11px', dy: '-24px', dur: '12s', delay: '5.2s' },
  { left: '61%', top: '66%', size: 2.8, dx: '-11px', dy: '-26px', dur: '13.5s', delay: '3.1s' },
  { left: '14%', top: '64%', size: 2.2, dx: '9px', dy: '-22px', dur: '14.5s', delay: '2.5s' },
] as const;

/**
 * Full-bleed atmospheric Grand Atrium sanctuary vista.
 * - Background: One custom painted sanctuary panorama (strictly decorative) + CSS light rays & motes.
 * - Upper axis: Convergence Hall astrolabe arch (illuminates 0->5 seals) & veiled Final Chamber.
 * - Midground: Five independently interactive bespoke SVG portals (desktop semicircle / tablet 2-tier / mobile vertical).
 * - Foreground: Zara & Ash embedded naturally in the Atrium steps.
 */
export function AtriumArchitectureScene({
  state,
  onSelectWing,
  onSelectLockedDestination,
  onInspectWing,
  onInspectSanctum,
  activeWingId = null,
}: AtriumArchitectureSceneProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [imgFailed, setImgFailed] = useState(false);
  const [hoveredWingId, setHoveredWingId] = useState<number | null>(null);
  const [rattlingWingId, setRattlingWingId] = useState<number | null>(null);
  const [rattlingUpperHall, setRattlingUpperHall] = useState<'convergence' | 'final' | null>(null);

  const orderedWingIds = [1, 2, 5, 3, 4] as const;
  const orderedWings = orderedWingIds
    .map((id) => state.wings.find((w) => w.wingId === id))
    .filter((w): w is ChamberWingState => Boolean(w));

  const outerWings = ([1, 2, 3, 4] as const)
    .map((id) => state.wings.find((w) => w.wingId === id))
    .filter((w): w is ChamberWingState => Boolean(w));
  const wingFive = state.wings.find((w) => w.wingId === 5) ?? null;

  const firstFourEarned = state.wings.filter((w) => w.wingId <= 4 && w.sealEarned).length;
  const convergenceUnlocked = state.convergenceHall.unlockStatus !== 'locked';
  const finalUnlocked = state.finalChamber.unlockStatus !== 'locked';

  const handlePortalActivate = (wing: ChamberWingState) => {
    const unlocked = canEnterWingPortal(wing);
    if (!unlocked) {
      chamberAudio.playLockMechanism();
      setRattlingWingId(wing.wingId);
      window.setTimeout(() => setRattlingWingId(null), 460);
    } else {
      chamberAudio.playClockTick();
    }

    if (onInspectWing) {
      onInspectWing(wing);
      return;
    }

    if (!unlocked) {
      onSelectLockedDestination(
        wing.title,
        wing.wingId === 5
          ? `The Chronicle of Us remains sealed until all four Seals from Wings I–IV are earned (${firstFourEarned} / 4 earned).`
          : 'Complete The Codex of Entry at the Threshold to unseal this Wing.'
      );
      return;
    }

    chamberAudio.playFootstep();
    onSelectWing(wing);
  };

  const handleSanctumActivate = (target: 'convergence' | 'final') => {
    const unlocked = target === 'convergence' ? convergenceUnlocked : finalUnlocked;
    if (!unlocked) {
      chamberAudio.playLockMechanism();
      setRattlingUpperHall(target);
      window.setTimeout(() => setRattlingUpperHall(null), 460);
    } else {
      chamberAudio.playClockTick();
    }

    if (onInspectSanctum) {
      onInspectSanctum(target);
      return;
    }

    onSelectLockedDestination(
      target === 'convergence' ? 'Convergence Hall' : 'The Final Chamber',
      target === 'convergence'
        ? `Convergence Hall unlocks once all five Wing Seals are earned (${state.sealsEarnedCount} / 5 earned).`
        : 'The Final Chamber opens only after Convergence Hall is completed and verified.'
    );
  };

  const renderPortalButton = (
    wing: ChamberWingState,
    variant: 'desktop' | 'mobile-center' | 'mobile-grid'
  ) => {
    const visual = WING_ATRIUM_VISUALS[wing.wingId];
    const unlocked = canEnterWingPortal(wing);
    const completed = wing.unlockStatus === 'completed';
    const isChronicle = wing.wingId === 5;
    const isActive = hoveredWingId === wing.wingId || activeWingId === wing.wingId;
    const cleanTitle = wing.title.replace(/^Wing [IVX]+ — /, '');
    const statusText = completed
      ? 'Completed'
      : !unlocked
        ? isChronicle
          ? `Locked · ${firstFourEarned} / 4 Seals`
          : 'Locked'
        : `${wing.completedLevelsCount} / ${wing.levelCount} trials`;

    const liftClass =
      variant === 'desktop'
        ? isChronicle
          ? 'lg:-mt-10 lg:scale-[1.06] z-20'
          : wing.wingId === 1 || wing.wingId === 4
            ? 'lg:mt-8 z-10'
            : 'lg:mt-2 z-10'
        : '';

    const widthClass =
      variant === 'desktop'
        ? isChronicle
          ? 'w-full max-w-[238px]'
          : 'w-full max-w-[192px]'
        : variant === 'mobile-center'
          ? 'w-full max-w-[250px] mx-auto'
          : 'w-full max-w-[180px] mx-auto';

    return (
      <motion.button
        key={`${variant}-${wing.wingId}`}
        type="button"
        onClick={() => handlePortalActivate(wing)}
        onMouseEnter={() => setHoveredWingId(wing.wingId)}
        onMouseLeave={() => setHoveredWingId((prev) => (prev === wing.wingId ? null : prev))}
        onFocus={() => setHoveredWingId(wing.wingId)}
        onBlur={() => setHoveredWingId((prev) => (prev === wing.wingId ? null : prev))}
        animate={rattlingWingId === wing.wingId && !reducedMotion ? { x: [-5, 5, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.34 }}
        whileHover={unlocked && !reducedMotion ? { y: -6 } : undefined}
        aria-label={`Wing ${wing.roman}: ${cleanTitle}. ${
          unlocked
            ? `${completed ? 'Completed' : 'Accessible'}, ${wing.completedLevelsCount} of ${wing.levelCount} trials completed.`
            : isChronicle
              ? `Locked. Requires all 4 seals from Wings I through IV. Currently ${firstFourEarned} of 4 earned.`
              : 'Locked.'
        } Select for details.`}
        className={`group relative flex flex-col items-center text-center min-h-[44px] px-1 py-2 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] cursor-pointer transition-opacity ${liftClass} ${widthClass}`}
      >
        {/* Soft portal backlight behind SVG */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-[18%] inset-x-[10%] h-[58%] rounded-full blur-2xl transition-opacity duration-300 ${
            unlocked && !reducedMotion ? 'animate-portal-glow' : ''
          }`}
          style={
            {
              backgroundColor: unlocked ? (completed ? '#A7F3D0' : visual.accentHex) : '#3B2825',
              opacity: unlocked ? (isActive ? 0.36 : 0.19) : 0.04,
              '--glow-dur': `${4.6 + wing.wingId * 0.45}s`,
              '--glow-delay': `${wing.wingId * 0.3}s`,
            } as React.CSSProperties
          }
        />

        {/* Subtle distinct selection ring on hover/focus/active dossier */}
        {isActive && (
          <motion.span
            aria-hidden="true"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-none absolute inset-0 rounded-2xl border"
            style={{
              borderColor: unlocked ? `${visual.accentHex}88` : 'rgba(180, 150, 130, 0.35)',
              boxShadow: unlocked
                ? `0 0 28px ${visual.accentHex}33, inset 0 0 18px ${visual.accentHex}18`
                : 'none',
            }}
          />
        )}

        <div className="pointer-events-none relative w-full">
          <WingPortalSvg
            wingId={wing.wingId}
            unlocked={unlocked}
            completed={completed}
            selected={isActive}
            accentHex={visual.accentHex}
            reducedMotion={reducedMotion}
            className="pointer-events-none w-full h-auto drop-shadow-[0_24px_38px_rgba(0,0,0,0.92)] transition-transform duration-300"
          />
        </div>

        {/* Minimal unboxed inscription below portal */}
        <div className="pointer-events-none mt-3 space-y-1 max-w-full">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#C9B49D] flex items-center justify-center gap-1.5 whitespace-nowrap">
            <span style={{ color: unlocked ? visual.accentHex : '#9A857B' }}>
              Wing {wing.roman}
            </span>
            {!unlocked && <Lock className="w-3 h-3 text-[#9A857B]" aria-hidden="true" />}
          </p>
          <h3
            className={`font-display leading-snug text-balance transition-colors duration-200 ${
              isChronicle ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
            } ${unlocked ? 'text-[#F6E8CF] group-hover:text-[#FFF5E2]' : 'text-[#A8968D]'}`}
          >
            {cleanTitle}
          </h3>
          <p
            className={`text-xs tabular-nums ${
              completed
                ? 'text-[#A7F3D0]'
                : unlocked
                  ? 'text-[#C8B7A6]'
                  : 'text-[#A68E7F]'
            }`}
          >
            {statusText}
          </p>
        </div>
      </motion.button>
    );
  };

  return (
    <section
      aria-label="The Grand Atrium Architecture"
      className="relative w-full overflow-hidden rounded-2xl border border-[#D4AF6A]/18 bg-[#080305] shadow-[0_40px_110px_rgba(0,0,0,0.92)]"
    >
      {/* LAYER 1: Pure Atmospheric Sanctuary Panorama (non-interactive backdrop) */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        {!imgFailed && (
          <img
            src={atriumPanorama}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`w-full h-full object-cover object-center opacity-80 ${
              reducedMotion ? 'scale-[1.01]' : 'animate-atrium-breath'
            }`}
          />
        )}
        {/* Rich burgundy/obsidian scrim ensuring AA contrast across all text & SVG layers */}
        <div
          className="absolute inset-0"
          style={{
            background: imgFailed
              ? 'radial-gradient(ellipse 85% 65% at 50% 18%, rgba(112, 24, 42, 0.45) 0%, rgba(16, 6, 10, 0.96) 62%, #070305 100%)'
              : 'linear-gradient(180deg, rgba(7,3,5,0.62) 0%, rgba(14,5,9,0.34) 36%, rgba(11,4,7,0.68) 76%, rgba(7,3,5,0.96) 100%)',
          }}
        />
        <div
          className={`absolute inset-0 ${reducedMotion ? '' : 'animate-atrium-vignette'}`}
          style={{
            background:
              'radial-gradient(ellipse 72% 55% at 50% 28%, rgba(229, 196, 126, 0.16) 0%, rgba(7, 3, 5, 0) 68%)',
          }}
        />

        {/* Dual Volumetric Light Shafts (transform rotation driven solely by --ray-rot in CSS keyframes) */}
        {!reducedMotion && (
          <>
            <div
              className="animate-atrium-ray absolute -top-14 left-[20%] w-[32%] h-[105%] origin-top"
              style={
                {
                  background:
                    'linear-gradient(180deg, rgba(245,216,150,0.22) 0%, rgba(245,216,150,0.06) 52%, rgba(0,0,0,0) 100%)',
                  '--ray-rot': '-16deg',
                  '--ray-dur': '12s',
                  '--ray-delay': '0s',
                  '--ray-min-op': '0.38',
                  '--ray-max-op': '0.88',
                } as React.CSSProperties
              }
            />
            <div
              className="animate-atrium-ray absolute -top-14 right-[18%] w-[24%] h-[96%] origin-top"
              style={
                {
                  background:
                    'linear-gradient(180deg, rgba(229,196,126,0.18) 0%, rgba(242,184,198,0.05) 56%, rgba(0,0,0,0) 100%)',
                  '--ray-rot': '15deg',
                  '--ray-dur': '16s',
                  '--ray-delay': '-5s',
                  '--ray-min-op': '0.28',
                  '--ray-max-op': '0.72',
                } as React.CSSProperties
              }
            />
          </>
        )}

        {/* Restrained Drifting Golden Dust Motes */}
        {!reducedMotion &&
          AMBIENT_MOTES.map((m, idx) => (
            <span
              key={idx}
              className="animate-atrium-mote absolute rounded-full bg-[#F7DFAA] shadow-[0_0_8px_rgba(245,216,150,0.65)]"
              style={
                {
                  left: m.left,
                  top: m.top,
                  width: `${m.size}px`,
                  height: `${m.size}px`,
                  '--mote-dx': m.dx,
                  '--mote-dy': m.dy,
                  '--mote-dur': m.dur,
                  '--mote-delay': m.delay,
                } as React.CSSProperties
              }
            />
          ))}
      </div>

      {/* LAYER 2: Interactive Architectural Sanctuary Elements */}
      <div className="relative z-10 px-4 sm:px-8 lg:px-10 pt-8 sm:pt-10 pb-4 sm:pb-6 space-y-8 sm:space-y-10">
        {/* Upper Sanctum Axis: Convergence Hall & Veiled Final Chamber */}
        <div className="flex flex-col items-center text-center max-w-xl mx-auto">
          <div className="w-full max-w-[340px]">
            <ConvergenceHallArchSvg
              sealsEarnedCount={state.sealsEarnedCount}
              unlocked={convergenceUnlocked}
              finalUnlocked={finalUnlocked}
              reducedMotion={reducedMotion}
              className="w-full h-auto"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 -mt-1">
            <motion.button
              type="button"
              onClick={() => handleSanctumActivate('convergence')}
              animate={
                rattlingUpperHall === 'convergence' && !reducedMotion
                  ? { x: [-4, 4, -3, 3, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.32 }}
              className="min-h-[44px] inline-flex items-center gap-2 px-3 py-1.5 text-xs tracking-[0.16em] uppercase text-[#E6D5C0] hover:text-[#FFF3DA] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] whitespace-nowrap"
            >
              {!convergenceUnlocked && <Lock className="w-3.5 h-3.5 text-[#9A857B]" aria-hidden="true" />}
              <span>Convergence Hall</span>
              <span className="text-[#D4AF6A] tabular-nums">{state.sealsEarnedCount} / 5</span>
            </motion.button>

            <span aria-hidden="true" className="hidden sm:inline text-[#D4AF6A]/40">
              ·
            </span>

            <motion.button
              type="button"
              onClick={() => handleSanctumActivate('final')}
              animate={
                rattlingUpperHall === 'final' && !reducedMotion
                  ? { x: [-4, 4, -3, 3, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.32 }}
              className="min-h-[44px] inline-flex items-center gap-2 px-3 py-1.5 text-xs tracking-[0.16em] uppercase text-[#C0AEA3] hover:text-[#FFF3DA] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] whitespace-nowrap"
            >
              {!finalUnlocked && <Lock className="w-3.5 h-3.5 text-[#8E7A70]" aria-hidden="true" />}
              <span>The Final Chamber</span>
            </motion.button>
          </div>
        </div>

        {/* Desktop Semicircle Colonnade (lg+) */}
        <div className="hidden lg:flex items-end justify-center gap-5 xl:gap-8 pt-6 pb-2">
          {orderedWings.map((wing) => renderPortalButton(wing, 'desktop'))}
        </div>

        {/* Tablet & Mobile Purpose-Built Sanctuary Layout (<lg) */}
        <div className="lg:hidden space-y-8 pt-2">
          {wingFive && (
            <div className="flex justify-center">
              {renderPortalButton(wingFive, 'mobile-center')}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8 max-w-xl mx-auto">
            {outerWings.map((wing) => renderPortalButton(wing, 'mobile-grid'))}
          </div>
        </div>

        {/* Delicate Floor Brass Horizon Line */}
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[#D4AF6A]/35 to-transparent"
        />

        {/* Foreground Stone Steps: Zara & Ash embedded architecturally */}
        <div className="pt-1">
          <CompanionSanctuaryAlcove />
        </div>
      </div>
    </section>
  );
}
