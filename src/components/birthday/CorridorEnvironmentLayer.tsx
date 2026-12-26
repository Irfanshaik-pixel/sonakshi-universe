import type { RefObject } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { CORRIDOR_BAYS, type CorridorBayKey } from './corridorConfig';

interface CorridorEnvironmentLayerProps {
  bayKey: CorridorBayKey;
  stationRef: RefObject<HTMLElement | null>;
  /** True when this station is near/in the viewport; pauses expensive ambient loops & GPU layers when offscreen. */
  isInViewport: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  stationNumber: number;
  /** Taller vaulted ceiling bay (e.g. Station 10 Deekshith) receives slightly deeper parallax travel. */
  isTallBay?: boolean;
}

const DUST_MOTES = [
  { left: '14%', top: '24%', size: 3.2, dur: 9.6, delay: 0.2 },
  { left: '31%', top: '40%', size: 2.5, dur: 11.4, delay: 1.5 },
  { left: '49%', top: '22%', size: 3.4, dur: 10.2, delay: 0.8 },
  { left: '64%', top: '36%', size: 2.6, dur: 12.1, delay: 2.1 },
  { left: '78%', top: '28%', size: 3.0, dur: 9.9, delay: 0.5 },
  { left: '87%', top: '50%', size: 2.4, dur: 11.7, delay: 2.8 },
  { left: '41%', top: '60%', size: 2.2, dur: 10.8, delay: 1.9 },
];

const RAIN_STREAKS = [
  { left: '12%', delay: 0.0, dur: 1.85, len: 24 },
  { left: '28%', delay: 0.45, dur: 2.05, len: 20 },
  { left: '45%', delay: 0.9, dur: 1.75, len: 26 },
  { left: '63%', delay: 0.25, dur: 2.15, len: 22 },
  { left: '79%', delay: 1.15, dur: 1.9, len: 23 },
  { left: '91%', delay: 0.65, dur: 2.0, len: 19 },
];

const PARALLAX_SPRING = {
  stiffness: 150,
  damping: 30,
  mass: 0.24,
} as const;

/**
 * Synchronized 4-Depth-Plane Animated Anime Mansion Corridor Environment:
 *
 * - Plane 0 (Deep Architecture — slowest scroll parallax): Painted anime corridor bay plate
 *   WITH wall sconces, chandelier glow pools, cornice fairy lights, and twilight window rain
 *   anchored directly inside the same transform plane so lighting never drifts off painted fixtures.
 * - Plane 1 (Midground Atmosphere — intermediate parallax): Scroll-responsive mood wash,
 *   hanging antique-gold star ribbons, and sparse floating golden dust motes.
 * - Plane 2 (Stage Ground Plane — 1:1 scroll lock, rendered by CorridorCharacterStation):
 *   Character, cherrywood desk, and floor shadows.
 * - Plane 3 (Foreground Archway Framing — counter-parallax): Carved dark cherrywood side
 *   columns, warm antique-gold molding highlights, upper soffit depth, and gently swaying
 *   burgundy velvet curtains.
 *
 * Uses spring-damped compositor transforms (translateY/scale) to prevent stepped mouse-wheel
 * jitter on Windows Chrome/Edge, and disables continuous animations & GPU layer hints offscreen
 * or under prefers-reduced-motion.
 */
export function CorridorEnvironmentLayer({
  bayKey,
  stationRef,
  isInViewport,
  isMobile,
  reducedMotion,
  stationNumber,
  isTallBay = false,
}: CorridorEnvironmentLayerProps) {
  const bay = CORRIDOR_BAYS[bayKey];
  const shouldAnimate = isInViewport && !reducedMotion;
  const gpuHintClass = shouldAnimate ? 'will-change-transform' : '';

  const { scrollYProgress } = useScroll({
    target: stationRef,
    offset: ['start end', 'end start'],
  });

  // Smooth out stepped Windows scroll-wheel ticks without feeling laggy
  const smoothProgress = useSpring(scrollYProgress, PARALLAX_SPRING);
  const effectiveProgress = reducedMotion ? scrollYProgress : smoothProgress;

  // Plane 0: Deep architectural backdrop + fixture-anchored sconces, fairy lights & window rain
  const bgTravel = reducedMotion ? 0 : isMobile ? 18 : isTallBay ? 48 : 40;
  const bgY = useTransform(effectiveProgress, [0, 1], [-bgTravel, bgTravel]);
  const bgScale = useTransform(
    effectiveProgress,
    [0, 0.5, 1],
    reducedMotion ? [1.02, 1.02, 1.02] : isMobile ? [1.05, 1.075, 1.1] : [1.07, 1.105, 1.14]
  );

  // Plane 1: Midground floating dust motes, star ribbons & atmospheric mood wash
  const midTravel = reducedMotion ? 0 : isMobile ? 10 : 24;
  const midY = useTransform(effectiveProgress, [0, 1], [-midTravel, midTravel]);
  const lightWashOpacity = useTransform(effectiveProgress, [0, 0.5, 1], [0.46, 1, 0.52]);

  // Plane 3: Foreground cherrywood pillars & velvet drapery (subtle counter-motion for real depth)
  const fgTravel = reducedMotion ? 0 : isMobile ? 12 : 34;
  const fgArchY = useTransform(effectiveProgress, [0, 1], [fgTravel, -fgTravel]);

  const activeDustMotes = isMobile ? DUST_MOTES.slice(0, 4) : DUST_MOTES;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-[#12040B]">
      {/* PLANE 0 — Painted Anime Architecture + Fixture-Anchored Sconces, Fairy Lights & Rain */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className={`absolute -inset-y-14 inset-x-0 ${gpuHintClass}`}
      >
        <img
          src={bay.imageUrl}
          alt={bay.alt}
          loading={stationNumber <= 2 ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center brightness-[0.86] contrast-[1.04] saturate-[1.06]"
        />

        {/* Flickering Brass Sconces & Chandelier Blooms — locked to architecture plane */}
        {bay.lights.map((light, idx) => {
          const gradient =
            light.tint === 'twilight'
              ? 'radial-gradient(circle, rgba(164, 200, 255, 0.34) 0%, rgba(120, 162, 232, 0.1) 54%, transparent 76%)'
              : light.tint === 'rose'
              ? 'radial-gradient(circle, rgba(255, 202, 164, 0.48) 0%, rgba(242, 174, 192, 0.16) 54%, transparent 76%)'
              : 'radial-gradient(circle, rgba(255, 212, 134, 0.56) 0%, rgba(235, 152, 74, 0.16) 54%, transparent 76%)';

          return (
            <motion.span
              key={`light-${idx}`}
              animate={
                shouldAnimate
                  ? {
                      opacity: [0.32, 0.64, 0.42, 0.58, 0.32],
                      scale: [0.95, 1.07, 0.98, 1.04, 0.95],
                    }
                  : { opacity: 0.44, scale: 1 }
              }
              transition={{
                duration: light.duration,
                delay: light.delay,
                repeat: shouldAnimate ? Infinity : 0,
                ease: 'easeInOut',
              }}
              style={{
                left: light.left,
                top: light.top,
                width: light.size,
                height: light.size,
                background: gradient,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl mix-blend-screen"
            />
          );
        })}

        {/* Independent Twinkling Cornice Fairy-Light Bulbs — locked to architecture plane */}
        {bay.fairyBulbs.map((bulb, idx) => (
          <motion.span
            key={`fairy-${idx}`}
            animate={
              shouldAnimate
                ? {
                    opacity: [0.26, 0.95, 0.45, 0.88, 0.26],
                    scale: [0.85, 1.32, 0.95, 1.18, 0.85],
                  }
                : { opacity: 0.65, scale: 1 }
            }
            transition={{
              duration: bulb.duration,
              delay: bulb.delay,
              repeat: shouldAnimate ? Infinity : 0,
              ease: 'easeInOut',
            }}
            style={{ left: bulb.left, top: bulb.top }}
            className="absolute w-2 h-2 rounded-full bg-[#FFF0C8] shadow-[0_0_12px_3px_rgba(255,216,138,0.85)]"
          />
        ))}

        {/* Delicate Rain Streaks Outside Tall Twilight Windows — locked to window panes */}
        {shouldAnimate && bay.hasRainWindows && bay.rainRegionClass && (
          <div className={`absolute overflow-hidden opacity-55 ${bay.rainRegionClass}`}>
            {RAIN_STREAKS.map((drop, i) => (
              <motion.span
                key={`rain-${i}`}
                initial={{ y: -28, opacity: 0 }}
                animate={{ y: 360, opacity: [0, 0.62, 0.38, 0] }}
                transition={{
                  duration: drop.dur,
                  delay: drop.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                style={{
                  left: drop.left,
                  height: `${drop.len}px`,
                  transform: 'rotate(9deg)',
                }}
                className="absolute w-[1.3px] rounded-full bg-gradient-to-b from-transparent via-[#D2E4FF]/80 to-transparent"
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* PLANE 1 — Midground Atmospheric Light Wash, Hanging Star Ribbons & Floating Dust Motes */}
      <motion.div
        style={{ y: midY }}
        className={`absolute -inset-y-8 inset-x-0 ${gpuHintClass}`}
      >
        <motion.div
          style={{
            opacity: lightWashOpacity,
            background: `radial-gradient(ellipse 72% 58% at 50% 42%, ${bay.moodTint} 0%, transparent 72%)`,
          }}
          className="absolute inset-0 mix-blend-screen"
        />

        {bay.hasStarRibbons && (
          <div className="hidden sm:block absolute inset-x-0 top-6 h-44 overflow-hidden">
            {[
              { left: '16%', h: 78, dur: 6.8, delay: 0.2 },
              { left: '24%', h: 112, dur: 7.9, delay: 1.1 },
              { left: '76%', h: 96, dur: 7.2, delay: 0.6 },
              { left: '84%', h: 70, dur: 6.4, delay: 1.5 },
            ].map((rib, idx) => (
              <motion.div
                key={`rib-${idx}`}
                animate={
                  shouldAnimate
                    ? { rotate: [-1.8, 1.8, -1.2, 1.4, -1.8] }
                    : { rotate: 0 }
                }
                transition={{
                  duration: rib.dur,
                  delay: rib.delay,
                  repeat: shouldAnimate ? Infinity : 0,
                  ease: 'easeInOut',
                }}
                style={{
                  left: rib.left,
                  height: `${rib.h}px`,
                  transformOrigin: 'top center',
                }}
                className="absolute top-0 flex flex-col items-center opacity-75"
              >
                <span className="w-px flex-1 bg-gradient-to-b from-[#E6C79C]/55 to-[#E6C79C]/90" />
                <span className="w-2.5 h-2.5 rotate-45 bg-[#F6DCA8] shadow-[0_0_12px_rgba(255,222,150,0.8)]" />
              </motion.div>
            ))}
          </div>
        )}

        {shouldAnimate &&
          activeDustMotes.map((mote, i) => (
            <motion.span
              key={`mote-${i}`}
              animate={{
                y: [0, -28, -12, -36, 0],
                x: [0, 12, -8, 9, 0],
                opacity: [0.14, 0.56, 0.28, 0.5, 0.14],
              }}
              transition={{
                duration: mote.dur,
                delay: mote.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
              }}
              className="absolute rounded-full bg-[#FFE9B8] blur-[0.7px]"
            />
          ))}
      </motion.div>

      {/* PLANE 3 — Foreground Counter-Parallax Architectural Pillars & Swaying Velvet Drapery */}
      <motion.div
        style={{ y: fgArchY }}
        className={`hidden lg:block absolute -inset-y-12 inset-x-0 ${gpuHintClass}`}
      >
        {/* Left & Right Carved Dark Cherrywood Fore-Pillars with Subtle Antique-Gold Edge Trim */}
        <div
          className="absolute left-0 inset-y-0 w-11 xl:w-14"
          style={{
            background:
              'linear-gradient(90deg, rgba(14, 3, 9, 0.94) 0%, rgba(34, 10, 19, 0.7) 64%, transparent 100%)',
          }}
        >
          <span className="absolute right-2.5 inset-y-0 w-px bg-gradient-to-b from-transparent via-[#E6C79C]/22 to-transparent" />
        </div>
        <div
          className="absolute right-0 inset-y-0 w-11 xl:w-14"
          style={{
            background:
              'linear-gradient(270deg, rgba(14, 3, 9, 0.94) 0%, rgba(34, 10, 19, 0.7) 64%, transparent 100%)',
          }}
        >
          <span className="absolute left-2.5 inset-y-0 w-px bg-gradient-to-b from-transparent via-[#E6C79C]/22 to-transparent" />
        </div>

        {/* Swaying Foreground Burgundy Velvet Curtain Edges */}
        <motion.div
          animate={
            shouldAnimate
              ? { skewX: [-0.8, 0.9, -0.5, 0.7, -0.8], opacity: [0.42, 0.54, 0.45, 0.52, 0.42] }
              : { skewX: 0, opacity: 0.45 }
          }
          transition={{ duration: 8.6, repeat: shouldAnimate ? Infinity : 0, ease: 'easeInOut' }}
          style={{
            transformOrigin: 'top left',
            background:
              'linear-gradient(108deg, rgba(78, 14, 34, 0.72) 0%, rgba(52, 9, 23, 0.34) 48%, transparent 100%)',
          }}
          className="absolute left-0 top-0 w-24 h-[68%]"
        />
        <motion.div
          animate={
            shouldAnimate
              ? { skewX: [0.7, -0.9, 0.5, -0.7, 0.7], opacity: [0.4, 0.52, 0.43, 0.5, 0.4] }
              : { skewX: 0, opacity: 0.43 }
          }
          transition={{
            duration: 9.4,
            delay: 1.2,
            repeat: shouldAnimate ? Infinity : 0,
            ease: 'easeInOut',
          }}
          style={{
            transformOrigin: 'top right',
            background:
              'linear-gradient(252deg, rgba(78, 14, 34, 0.72) 0%, rgba(52, 9, 23, 0.34) 48%, transparent 100%)',
          }}
          className="absolute right-0 top-0 w-24 h-[68%]"
        />
      </motion.div>

      {/* Atmospheric Film Vignette + Top/Bottom Archway Seamless Blending Scrim */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 92% 84% at 50% 48%, transparent 52%, rgba(12, 3, 8, 0.56) 100%), linear-gradient(180deg, rgba(16, 4, 10, 0.62) 0%, rgba(16, 4, 10, 0.16) 16%, transparent 28%, transparent 74%, rgba(12, 3, 8, 0.78) 100%)',
        }}
      />
    </div>
  );
}

/**
 * Seamless architectural archway threshold connecting sequential corridor bays.
 * Blends the departing floor edge above into the arriving ceiling arch below with
 * warm carved-wood soffit depth and a gentle lantern glow, avoiding abrupt rectangular seams.
 */
export function CorridorArchTransition({
  nextOrderNumber,
  nextName,
  isNextReserved = false,
  reducedMotion,
}: {
  nextOrderNumber: number;
  nextName: string;
  isNextReserved?: boolean;
  reducedMotion: boolean;
}) {
  const numStr = String(nextOrderNumber).padStart(2, '0');

  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden flex items-center justify-center bg-[#12040B] ${
        isNextReserved ? 'h-14 sm:h-16' : 'h-16 sm:h-20'
      }`}
    >
      {/* Curved upper & lower archway soffit gradients merging consecutive bays smoothly */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 120% at 50% 50%, rgba(58, 18, 34, 0.42) 0%, rgba(18, 4, 11, 0.96) 72%)',
        }}
      />

      {/* Carved cherrywood molding hairlines */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E6C79C]/30 to-transparent" />
      <div className="absolute inset-x-6 top-2 h-px bg-gradient-to-r from-transparent via-[#E6C79C]/16 to-transparent" />
      <div className="absolute inset-x-6 bottom-2 h-px bg-gradient-to-r from-transparent via-[#E6C79C]/16 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#E6C79C]/30 to-transparent" />

      {/* Warm corridor lantern pool guiding the visitor forward */}
      <motion.span
        animate={
          reducedMotion
            ? { opacity: 0.42 }
            : { opacity: [0.26, 0.58, 0.26], scale: [0.96, 1.07, 0.96] }
        }
        transition={{ duration: 4.6, repeat: reducedMotion ? 0 : Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute w-64 h-12 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 206, 134, 0.42) 0%, transparent 74%)',
        }}
      />

      <div className="relative z-10 flex items-center gap-3.5 sm:gap-5 px-4">
        <span className="w-8 sm:w-20 h-px bg-gradient-to-r from-transparent to-[#E6C79C]/55" />
        <span className="text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#E6C79C]/90 font-medium tabular-nums whitespace-nowrap">
          Archway {numStr} · {nextName}
        </span>
        <span className="w-8 sm:w-20 h-px bg-gradient-to-l from-transparent to-[#E6C79C]/55" />
      </div>
    </div>
  );
}
