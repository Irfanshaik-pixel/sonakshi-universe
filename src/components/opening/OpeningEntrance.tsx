import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import {
  BloomingPeonySvg,
  BotanicalPetalSvg,
  type FloralTone,
} from './FloralSvgArtwork';

interface OpeningEntranceProps {
  onEnterUniverse: () => void;
}

interface StarSpec {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  dur: number;
  color: string;
}

interface RainPetalSpec {
  id: number;
  kind: 'peony' | 'petal';
  tone: FloralTone;
  variant: 0 | 1 | 2 | 3;
  size: number;
  leftPct: number;
  delay: number;
  duration: number;
  swayAmp: number;
  swayFreq: number;
  spinSpeed: number;
  opacity: number;
  zDepth: 'far' | 'mid' | 'near';
}

interface SpiralNodeSpec {
  id: number;
  kind: 'peony' | 'petal';
  tone: FloralTone;
  variant: 0 | 1 | 2 | 3;
  size: number;
  baseAngle: number;
  radiusX: number;
  radiusY: number;
  angularSpeed: number;
  radialWobble: number;
  opacity: number;
  bloomDelay: number;
}

const TONES: FloralTone[] = ['blush', 'rose', 'lilac', 'ivory', 'champagne'];

export function OpeningEntrance({ onEnterUniverse }: OpeningEntranceProps) {
  const [exiting, setExiting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isCompactScreen, setIsCompactScreen] = useState(false);

  const rainRefs = useRef<Array<HTMLDivElement | null>>([]);
  const spiralRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sweepRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      setReducedMotion(mq.matches);
      setIsCompactScreen(window.innerWidth < 768);
    };
    update();
    mq.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Scene 1: Curated tiny softly glowing stars
  const stars = useMemo<StarSpec[]>(() => {
    const colors = ['#F7F1EB', '#E6C79C', '#CBB6E8', '#F2B8C6'];
    return Array.from({ length: 42 }, (_, i) => ({
      id: i,
      x: ((i * 37 + 11) % 97) + 1.5,
      y: ((i * 53 + 7) % 94) + 2,
      size: i % 5 === 0 ? 3 : i % 2 === 0 ? 2 : 1.4,
      delay: (i * 0.23) % 3.2,
      dur: 3.4 + (i % 5) * 0.85,
      color: colors[i % colors.length],
    }));
  }, []);

  // Scene 2: Art-directed falling peonies & petals across depth planes
  const rainItems = useMemo<RainPetalSpec[]>(() => {
    const count = isCompactScreen ? 14 : 22;
    return Array.from({ length: count }, (_, i) => {
      const zDepth: RainPetalSpec['zDepth'] =
        i % 4 === 0 ? 'near' : i % 3 === 0 ? 'far' : 'mid';
      const kind: RainPetalSpec['kind'] = i % 5 === 0 ? 'peony' : 'petal';
      const baseSize =
        kind === 'peony'
          ? zDepth === 'near'
            ? 56
            : zDepth === 'mid'
            ? 42
            : 32
          : zDepth === 'near'
          ? 28
          : zDepth === 'mid'
          ? 21
          : 15;

      return {
        id: i,
        kind,
        tone: TONES[i % TONES.length],
        variant: (i % 4) as 0 | 1 | 2 | 3,
        size: baseSize,
        leftPct: 4 + ((i * 17.3) % 92),
        delay: 0.65 + (i % 8) * 0.55,
        duration: zDepth === 'near' ? 10.5 : zDepth === 'mid' ? 13.5 : 17,
        swayAmp: 18 + (i % 4) * 11,
        swayFreq: 0.7 + (i % 3) * 0.35,
        spinSpeed: (i % 2 === 0 ? 1 : -1) * (14 + (i % 5) * 6),
        opacity: zDepth === 'near' ? 0.88 : zDepth === 'mid' ? 0.68 : 0.42,
        zDepth,
      };
    });
  }, [isCompactScreen]);

  // Scene 3: Organic central floral spiral & blooming peonies
  const spiralItems = useMemo<SpiralNodeSpec[]>(() => {
    const count = isCompactScreen ? 12 : 16;
    const scale = isCompactScreen ? 0.62 : 1;
    return Array.from({ length: count }, (_, i) => {
      const isPeony = i % 4 === 0;
      const ring = i % 3;
      const radiusX = (ring === 0 ? 175 : ring === 1 ? 255 : 330) * scale;
      const radiusY = (ring === 0 ? 115 : ring === 1 ? 168 : 220) * scale;
      return {
        id: i,
        kind: isPeony ? 'peony' : 'petal',
        tone: TONES[(i + 1) % TONES.length],
        variant: ((i + 2) % 4) as 0 | 1 | 2 | 3,
        size: isPeony ? (isCompactScreen ? 52 : 70) : isCompactScreen ? 20 : 25,
        baseAngle: (i / count) * Math.PI * 2,
        radiusX,
        radiusY,
        angularSpeed: ring === 0 ? 0.19 : ring === 1 ? 0.14 : 0.1,
        radialWobble: 14 + (i % 4) * 6,
        opacity: ring === 0 ? 0.86 : ring === 1 ? 0.68 : 0.46,
        bloomDelay: 1.7 + (i % 4) * 0.35,
      };
    });
  }, [isCompactScreen]);

  // Scene 4: Gentle stream of 5 petals passing across the title
  const titleStreamPetals = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        id: i,
        tone: TONES[i % TONES.length],
        variant: (i % 4) as 0 | 1 | 2 | 3,
        size: 18 + (i % 3) * 4,
        yOffset: -36 + i * 18,
        delay: 2.75 + i * 0.32,
      })),
    []
  );

  // Single lightweight GPU-composited animation loop for Scenes 2, 3, and 4
  useEffect(() => {
    if (reducedMotion) return;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      const vh = window.innerHeight;

      // Scene 2: Floral rain
      rainItems.forEach((item, idx) => {
        const el = rainRefs.current[idx];
        if (!el) return;
        if (elapsed < item.delay) {
          el.style.opacity = '0';
          return;
        }
        const localT = (elapsed - item.delay) % item.duration;
        const progress = localT / item.duration;
        const y = -90 + progress * (vh + 180);
        const x = Math.sin(localT * item.swayFreq + idx) * item.swayAmp;
        const rot = localT * item.spinSpeed;
        const fadeEdge =
          progress < 0.08
            ? progress / 0.08
            : progress > 0.86
            ? (1 - progress) / 0.14
            : 1;

        el.style.opacity = String((item.opacity * Math.max(0, fadeEdge)).toFixed(3));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      });

      // Scene 3: Organic floral spiral around centre
      const spiralFade = Math.min(1, Math.max(0, (elapsed - 1.65) / 1.4));
      spiralItems.forEach((node, idx) => {
        const el = spiralRefs.current[idx];
        if (!el) return;
        const angle =
          node.baseAngle +
          elapsed * node.angularSpeed +
          Math.sin(elapsed * 0.45 + idx) * 0.16;
        const organicR = Math.sin(elapsed * 0.7 + idx * 1.3) * node.radialWobble;
        const x = Math.cos(angle) * (node.radiusX + organicR);
        const y = Math.sin(angle) * (node.radiusY + organicR * 0.65);
        const rot = (angle * 180) / Math.PI + Math.sin(elapsed + idx) * 18;
        const depthScale = 0.88 + 0.16 * Math.sin(angle);

        el.style.opacity = String((node.opacity * spiralFade).toFixed(3));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(${depthScale.toFixed(3)})`;
      });

      // Scene 4: Gentle stream of petals across the title band
      titleStreamPetals.forEach((p, idx) => {
        const el = sweepRefs.current[idx];
        if (!el) return;
        if (elapsed < p.delay) {
          el.style.opacity = '0';
          return;
        }
        const cycle = 7.5;
        const t = (elapsed - p.delay) % cycle;
        const prog = Math.min(1, t / 4.2);
        if (t > 4.2) {
          el.style.opacity = '0';
          return;
        }
        const x = -220 + prog * 440;
        const y = p.yOffset + Math.sin(prog * Math.PI * 2 + idx) * 16;
        const rot = prog * 140 + idx * 35;
        const alpha = Math.sin(prog * Math.PI) * 0.72;
        el.style.opacity = String(alpha.toFixed(3));
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [rainItems, spiralItems, titleStreamPetals, reducedMotion]);

  const handleEnterClick = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => {
      onEnterUniverse();
    }, reducedMotion ? 10 : 420);
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: exiting ? 0.42 : 0.9, ease: [0.16, 1, 0.3, 1] }}
      className="relative min-h-screen w-full overflow-hidden flex flex-col items-center justify-center px-5 py-12 select-none"
      style={{
        background:
          'radial-gradient(ellipse 85% 70% at 50% 42%, #241030 0%, #16091E 48%, #0C0512 100%)',
      }}
      aria-label="Opening Experience — A Universe Called Sonakshi"
    >
      {/* Scene 1: Atmospheric Lavender, Blush & Champagne Nebula Gradients */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.6, ease: 'easeOut' }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 22% 24%, rgba(242, 184, 198, 0.11), transparent 46%), radial-gradient(circle at 78% 28%, rgba(203, 182, 232, 0.11), transparent 48%), radial-gradient(circle at 50% 72%, rgba(230, 199, 156, 0.08), transparent 52%)',
        }}
      />

      {/* Scene 1: Softly Glowing 2D Vector Stars & Floating Light Particles */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {stars.map((star) => (
          <span
            key={star.id}
            className="absolute rounded-full animate-star-twinkle"
            style={
              {
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                backgroundColor: star.color,
                boxShadow: `0 0 ${star.size * 4}px ${star.color}`,
                '--twinkle-dur': `${star.dur}s`,
                '--twinkle-delay': `${star.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <motion.span
            key={`mote-${i}`}
            className="absolute rounded-full"
            initial={
              reducedMotion
                ? { opacity: 0.35 }
                : { opacity: 0, y: 24 }
            }
            animate={
              reducedMotion
                ? { opacity: 0.35 }
                : {
                    opacity: [0, 0.55, 0],
                    y: [-10, -75 - (i % 3) * 20],
                    x: [0, (i % 2 === 0 ? 1 : -1) * 18],
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0.01 }
                : {
                    duration: 7 + (i % 4) * 1.4,
                    delay: 0.4 + i * 0.45,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
            style={{
              left: `${10 + ((i * 9.3) % 80)}%`,
              top: `${22 + ((i * 13) % 62)}%`,
              width: `${4 + (i % 3) * 2}px`,
              height: `${4 + (i % 3) * 2}px`,
              background:
                i % 2 === 0
                  ? 'radial-gradient(circle, rgba(230,199,156,0.9) 0%, transparent 72%)'
                  : 'radial-gradient(circle, rgba(242,184,198,0.85) 0%, transparent 72%)',
            }}
          />
        ))}
      </div>

      {/* Delicate 2D Botanical Orbital Hairline Ring */}
      <motion.svg
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 0.24, scale: 1 }}
        transition={{ duration: 2.2, delay: 1.3, ease: [0.16, 1, 0.3, 1] }}
        viewBox="0 0 800 800"
        className="absolute w-[min(92vw,760px)] h-[min(92vw,760px)] pointer-events-none"
      >
        <ellipse
          cx="400"
          cy="400"
          rx="340"
          ry="230"
          stroke="#E6C79C"
          strokeOpacity="0.32"
          strokeWidth="0.75"
          strokeDasharray="3 8"
          fill="none"
        />
        <ellipse
          cx="400"
          cy="400"
          rx="260"
          ry="172"
          stroke="#F2B8C6"
          strokeOpacity="0.25"
          strokeWidth="0.6"
          fill="none"
        />
      </motion.svg>

      {/* Scene 2: Falling Illustrated Peonies & Petals */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {rainItems.map((item, idx) => (
          <div
            key={item.id}
            ref={(el) => {
              rainRefs.current[idx] = el;
            }}
            className="absolute top-0 will-change-transform"
            style={{
              left: `${item.leftPct}%`,
              opacity: reducedMotion ? item.opacity * 0.45 : 0,
              transform: reducedMotion
                ? `translate3d(0px, ${14 + (idx % 6) * 13}vh, 0) rotate(${idx * 25}deg)`
                : 'translate3d(0px, -100px, 0)',
            }}
          >
            {item.kind === 'peony' ? (
              <BloomingPeonySvg
                tone={item.tone}
                size={item.size}
                animateBloom={false}
              />
            ) : (
              <BotanicalPetalSvg
                variant={item.variant}
                tone={item.tone}
                size={item.size}
              />
            )}
          </div>
        ))}
      </div>

      {/* Scene 3: Organic Central Floral Spiral & Blooming Peonies */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden"
        aria-hidden="true"
      >
        {spiralItems.map((node, idx) => {
          const fallbackX = Math.cos(node.baseAngle) * node.radiusX;
          const fallbackY = Math.sin(node.baseAngle) * node.radiusY;
          return (
            <div
              key={node.id}
              ref={(el) => {
                spiralRefs.current[idx] = el;
              }}
              className="absolute will-change-transform"
              style={{
                opacity: reducedMotion ? node.opacity : 0,
                transform: reducedMotion
                  ? `translate3d(${fallbackX}px, ${fallbackY}px, 0)`
                  : 'translate3d(0px, 0px, 0)',
              }}
            >
              {node.kind === 'peony' ? (
                <BloomingPeonySvg
                  tone={node.tone}
                  size={node.size}
                  bloomDelay={node.bloomDelay}
                  animateBloom={!reducedMotion}
                />
              ) : (
                <BotanicalPetalSvg
                  variant={node.variant}
                  tone={node.tone}
                  size={node.size}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Corner Illustrated Botanical Flourishes (Subtle Editorial Framing) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 0.75, scale: 1 }}
        transition={{ duration: 2.4, delay: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="hidden sm:block absolute -top-6 -left-6 pointer-events-none"
      >
        <BloomingPeonySvg tone="rose" size={140} bloomDelay={1.5} animateBloom={!reducedMotion} />
      </motion.div>
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 0.72, scale: 1 }}
        transition={{ duration: 2.4, delay: 1.8, ease: [0.16, 1, 0.3, 1] }}
        className="hidden sm:block absolute -bottom-8 -right-6 pointer-events-none"
      >
        <BloomingPeonySvg tone="lilac" size={150} bloomDelay={1.8} animateBloom={!reducedMotion} />
      </motion.div>

      {/* Scene 4 & Scene 5: Centerpiece Title Reveal & Invitation */}
      <div className="relative z-10 max-w-3xl w-full text-center flex flex-col items-center">
        {/* Gentle stream of petals passing across the title */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          aria-hidden="true"
        >
          {titleStreamPetals.map((petal, idx) => (
            <div
              key={petal.id}
              ref={(el) => {
                sweepRefs.current[idx] = el;
              }}
              className="absolute will-change-transform"
              style={{ opacity: 0 }}
            >
              <BotanicalPetalSvg
                variant={petal.variant}
                tone={petal.tone}
                size={petal.size}
              />
            </div>
          ))}
        </div>

        {/* Tiny illustrated peony crest above title */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.65 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, delay: 2.1, ease: [0.16, 1, 0.3, 1] }}
          className="mb-5"
        >
          <BloomingPeonySvg
            tone="ivory"
            size={68}
            bloomDelay={2.1}
            animateBloom={!reducedMotion}
          />
        </motion.div>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 12, letterSpacing: '0.28em' }}
          animate={{ opacity: 1, y: 0, letterSpacing: '0.22em' }}
          transition={{ duration: 1.1, delay: 2.45, ease: [0.16, 1, 0.3, 1] }}
          className="font-display italic text-xl sm:text-2xl md:text-3xl text-[#E6C79C]/95 mb-3"
        >
          A Universe Called
        </motion.p>

        <motion.h1
          initial={reducedMotion ? false : { opacity: 0, y: 16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.25, delay: 2.75, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-medium tracking-[0.14em] sm:tracking-[0.18em] text-5xl sm:text-7xl md:text-8xl leading-none title-champagne-shimmer drop-shadow-[0_10px_35px_rgba(230,199,156,0.16)]"
        >
          SONAKSHI
        </motion.h1>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scaleX: 0 }}
          animate={{ opacity: 0.55, scaleX: 1 }}
          transition={{ duration: 1.0, delay: 3.15, ease: [0.16, 1, 0.3, 1] }}
          className="w-36 h-px bg-gradient-to-r from-transparent via-[#E6C79C] to-transparent my-7"
        />

        {/* Scene 5: Refined Invitation CTA */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 3.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <button
            type="button"
            onClick={handleEnterClick}
            className="group relative inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#1C0D26]/85 border border-[#E6C79C]/45 hover:border-[#E6C79C] text-[#F7F1EB] text-sm sm:text-base font-medium tracking-wide transition-all duration-300 hover:bg-[#281336] hover:shadow-[0_0_32px_rgba(230,199,156,0.24)] cursor-pointer whitespace-nowrap"
          >
            <span>This Universe is Yours ♡</span>
            <ArrowRight className="w-4 h-4 text-[#E6C79C] transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </motion.div>
      </div>

      {/* Subtle Skip Control for Returning Visitors */}
      <motion.button
        type="button"
        onClick={handleEnterClick}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 0.65 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.1 }}
        className="absolute bottom-6 left-6 z-20 text-xs tracking-[0.14em] uppercase text-[#C4B7CE] hover:text-[#E6C79C] transition-colors cursor-pointer"
      >
        Skip to Verification
      </motion.button>
    </motion.main>
  );
}
