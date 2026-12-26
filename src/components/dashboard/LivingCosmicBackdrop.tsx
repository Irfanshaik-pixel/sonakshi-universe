import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { BotanicalPetalSvg, type FloralTone } from '../opening/FloralSvgArtwork';
import { StorybookCloudSvg } from '../storybook/StorybookArtwork';

interface StarSpec {
  id: string;
  x: number;
  y: number;
  size: number;
  color: string;
  dur: number;
  delay: number;
  opacity: number;
}

interface PetalSpec {
  id: string;
  left: string;
  tone: FloralTone;
  variant: 0 | 1 | 2 | 3;
  size: number;
  duration: number;
  delay: number;
  driftX: string;
}

const FAR_STARS: StarSpec[] = [
  { id: 'f1', x: 6, y: 8, size: 1.8, color: '#F7F1EB', dur: 4.6, delay: 0.2, opacity: 0.55 },
  { id: 'f2', x: 14, y: 22, size: 1.4, color: '#CBB6E8', dur: 5.4, delay: 1.1, opacity: 0.45 },
  { id: 'f3', x: 24, y: 12, size: 2.0, color: '#E6C79C', dur: 4.1, delay: 0.6, opacity: 0.6 },
  { id: 'f4', x: 35, y: 6, size: 1.5, color: '#F7F1EB', dur: 6.0, delay: 2.0, opacity: 0.45 },
  { id: 'f5', x: 48, y: 15, size: 1.8, color: '#F2B8C6', dur: 5.1, delay: 0.4, opacity: 0.5 },
  { id: 'f6', x: 59, y: 9, size: 1.4, color: '#B8D8EE', dur: 4.8, delay: 1.7, opacity: 0.45 },
  { id: 'f7', x: 71, y: 18, size: 2.0, color: '#E6C79C', dur: 5.7, delay: 0.9, opacity: 0.58 },
  { id: 'f8', x: 84, y: 11, size: 1.6, color: '#F7F1EB', dur: 4.4, delay: 2.3, opacity: 0.5 },
  { id: 'f9', x: 93, y: 24, size: 1.8, color: '#CBB6E8', dur: 5.9, delay: 0.5, opacity: 0.48 },
  { id: 'f10', x: 10, y: 42, size: 1.5, color: '#B8D8EE', dur: 6.2, delay: 1.3, opacity: 0.42 },
  { id: 'f11', x: 28, y: 36, size: 1.7, color: '#F7F1EB', dur: 4.9, delay: 2.8, opacity: 0.48 },
  { id: 'f12', x: 44, y: 44, size: 1.4, color: '#E6C79C', dur: 5.5, delay: 0.7, opacity: 0.44 },
  { id: 'f13', x: 63, y: 38, size: 1.9, color: '#F2B8C6', dur: 4.7, delay: 1.9, opacity: 0.5 },
  { id: 'f14', x: 78, y: 46, size: 1.5, color: '#F7F1EB', dur: 6.1, delay: 0.3, opacity: 0.46 },
  { id: 'f15', x: 91, y: 52, size: 1.7, color: '#E6C79C', dur: 5.2, delay: 2.4, opacity: 0.5 },
  { id: 'f16', x: 8, y: 68, size: 1.6, color: '#CBB6E8', dur: 5.8, delay: 1.0, opacity: 0.45 },
  { id: 'f17', x: 21, y: 76, size: 2.0, color: '#E6C79C', dur: 4.5, delay: 2.1, opacity: 0.55 },
  { id: 'f18', x: 39, y: 70, size: 1.4, color: '#F7F1EB', dur: 6.3, delay: 0.8, opacity: 0.42 },
  { id: 'f19', x: 54, y: 82, size: 1.8, color: '#B8D8EE', dur: 5.0, delay: 1.6, opacity: 0.48 },
  { id: 'f20', x: 69, y: 72, size: 1.5, color: '#F2B8C6', dur: 4.9, delay: 2.7, opacity: 0.46 },
  { id: 'f21', x: 85, y: 80, size: 1.9, color: '#E6C79C', dur: 5.6, delay: 0.4, opacity: 0.54 },
  { id: 'f22', x: 95, y: 88, size: 1.5, color: '#F7F1EB', dur: 6.0, delay: 1.4, opacity: 0.44 },
];

const NEAR_MOTES: StarSpec[] = [
  { id: 'n1', x: 12, y: 16, size: 3.2, color: '#E6C79C', dur: 7.2, delay: 0.4, opacity: 0.58 },
  { id: 'n2', x: 31, y: 26, size: 2.6, color: '#F2B8C6', dur: 8.4, delay: 1.8, opacity: 0.48 },
  { id: 'n3', x: 52, y: 12, size: 3.0, color: '#F7F1EB', dur: 6.8, delay: 2.5, opacity: 0.55 },
  { id: 'n4', x: 76, y: 20, size: 3.4, color: '#E6C79C', dur: 7.8, delay: 0.9, opacity: 0.62 },
  { id: 'n5', x: 88, y: 34, size: 2.8, color: '#CBB6E8', dur: 8.8, delay: 3.1, opacity: 0.5 },
  { id: 'n6', x: 18, y: 56, size: 3.0, color: '#B8D8EE', dur: 7.5, delay: 1.2, opacity: 0.48 },
  { id: 'n7', x: 46, y: 60, size: 2.6, color: '#E6C79C', dur: 8.2, delay: 2.2, opacity: 0.52 },
  { id: 'n8', x: 67, y: 54, size: 3.2, color: '#F2B8C6', dur: 7.0, delay: 0.6, opacity: 0.5 },
  { id: 'n9', x: 82, y: 66, size: 2.8, color: '#F7F1EB', dur: 8.6, delay: 2.9, opacity: 0.46 },
  { id: 'n10', x: 27, y: 86, size: 3.0, color: '#E6C79C', dur: 7.4, delay: 1.5, opacity: 0.54 },
  { id: 'n11', x: 60, y: 89, size: 2.8, color: '#CBB6E8', dur: 8.1, delay: 0.3, opacity: 0.48 },
];

const DRIFTING_PETALS: PetalSpec[] = [
  { id: 'p1', left: '9%', tone: 'blush', variant: 0, size: 20, duration: 28, delay: 2, driftX: '48px' },
  { id: 'p2', left: '34%', tone: 'rose', variant: 1, size: 17, duration: 34, delay: 11, driftX: '-36px' },
  { id: 'p3', left: '62%', tone: 'champagne', variant: 2, size: 18, duration: 31, delay: 6, driftX: '42px' },
  { id: 'p4', left: '84%', tone: 'lilac', variant: 3, size: 19, duration: 36, delay: 16, driftX: '-44px' },
];

/**
 * Multi-layer living cosmic sky for the central universe dashboard:
 * - Soft plum nebula gradients
 * - Parallax starfields & subtle floating light particles
 * - Occasional drifting illustrated peony petals
 * - Full prefers-reduced-motion compliance
 */
export function LivingCosmicBackdrop() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const farLayerY = useTransform(scrollY, [0, 2200], [0, prefersReducedMotion ? 0 : -44]);
  const nearLayerY = useTransform(scrollY, [0, 2200], [0, prefersReducedMotion ? 0 : -96]);
  const cloudLayerY = useTransform(scrollY, [0, 2200], [0, prefersReducedMotion ? 0 : -32]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle layered plum-and-starlight nebula glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 86% 52% at 50% 4%, rgba(62, 31, 96, 0.58) 0%, rgba(22, 10, 36, 0.25) 56%, transparent 100%), radial-gradient(ellipse 46% 38% at 14% 24%, rgba(242, 184, 198, 0.085), transparent 72%), radial-gradient(ellipse 48% 40% at 86% 18%, rgba(230, 199, 156, 0.08), transparent 72%), radial-gradient(ellipse 55% 42% at 52% 76%, rgba(184, 216, 238, 0.06), transparent 74%)',
        }}
      />

      {/* Layer 1: Distant slow-twinkling starfield with gentle scroll parallax */}
      <motion.div
        style={{ y: farLayerY }}
        className="absolute -inset-y-16 inset-x-0 will-change-transform"
      >
        {FAR_STARS.map((star) => (
          <span
            key={star.id}
            className="absolute rounded-full animate-star-twinkle"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              backgroundColor: star.color,
              opacity: star.opacity,
              boxShadow: `0 0 ${star.size * 3.5}px ${star.color}`,
              ['--twinkle-dur' as string]: `${star.dur}s`,
              ['--twinkle-delay' as string]: `${star.delay}s`,
            }}
          />
        ))}
      </motion.div>

      {/* Layer 2: Closer luminous motes with deeper scroll parallax */}
      <motion.div
        style={{ y: nearLayerY }}
        className="absolute -inset-y-24 inset-x-0 will-change-transform"
      >
        {NEAR_MOTES.map((mote) => (
          <span
            key={mote.id}
            className="absolute rounded-full animate-firefly"
            style={{
              left: `${mote.x}%`,
              top: `${mote.y}%`,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              backgroundColor: mote.color,
              opacity: mote.opacity,
              boxShadow: `0 0 ${mote.size * 4.5}px ${mote.color}`,
              ['--ff-dur' as string]: `${mote.dur}s`,
              ['--ff-delay' as string]: `${mote.delay}s`,
            }}
          />
        ))}
      </motion.div>

      {/* Soft twilight clouds */}
      <motion.div
        style={{ y: cloudLayerY }}
        className="absolute inset-x-0 top-16 flex justify-between px-4 sm:px-14 opacity-35 will-change-transform"
      >
        <div className="animate-cloud-drift" style={{ ['--cloud-dur' as string]: '24s' }}>
          <StorybookCloudSvg width={210} tone="lavender" />
        </div>
        <div
          className="hidden md:block mt-10 animate-cloud-drift"
          style={{ ['--cloud-dur' as string]: '28s' }}
        >
          <StorybookCloudSvg width={175} tone="plum" />
        </div>
      </motion.div>

      {/* Occasional drifting peony petals (suppressed under reduced motion) */}
      {!prefersReducedMotion && (
        <div className="absolute inset-0 overflow-hidden">
          {DRIFTING_PETALS.map((petal) => (
            <div
              key={petal.id}
              className="absolute -top-10 animate-petal-drift opacity-0 will-change-transform"
              style={{
                left: petal.left,
                ['--petal-dur' as string]: `${petal.duration}s`,
                ['--petal-delay' as string]: `${petal.delay}s`,
                ['--petal-drift-x' as string]: petal.driftX,
              }}
            >
              <BotanicalPetalSvg
                tone={petal.tone}
                variant={petal.variant}
                size={petal.size}
                className="opacity-55 drop-shadow-[0_4px_12px_rgba(242,184,198,0.28)]"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
