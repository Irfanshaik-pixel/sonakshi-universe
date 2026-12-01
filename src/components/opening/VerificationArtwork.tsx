import { motion } from 'motion/react';
import { BloomingPeonySvg, BotanicalPetalSvg, type FloralTone } from './FloralSvgArtwork';

interface SealedEnvelopeArtworkProps {
  isUnlocking: boolean;
  shakeTrigger: number;
  reducedMotion: boolean;
}

const SWIRL_PETALS: Array<{
  id: number;
  tone: FloralTone;
  variant: 0 | 1 | 2 | 3;
  startAngle: number;
  distance: number;
  size: number;
  isPeony: boolean;
}> = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  tone: (['blush', 'rose', 'lilac', 'ivory', 'champagne'] as FloralTone[])[i % 5],
  variant: (i % 4) as 0 | 1 | 2 | 3,
  startAngle: (i / 22) * Math.PI * 2,
  distance: 135 + (i % 5) * 44,
  size: i % 4 === 0 ? 44 : 18 + (i % 4) * 4,
  isPeony: i % 4 === 0,
}));

/**
 * Hand-crafted 2D illustrated sealed envelope with botanical peony sprays
 * and a champagne-gold heart-shaped wax seal.
 * Gently shakes on incorrect attempts; glows, opens, and releases a floral swirl on unlock.
 */
export function SealedEnvelopeArtwork({
  isUnlocking,
  shakeTrigger,
  reducedMotion,
}: SealedEnvelopeArtworkProps) {
  return (
    <div className="relative flex items-center justify-center w-64 h-44 mx-auto select-none">
      {/* Champagne & blush aura glow */}
      <motion.div
        aria-hidden="true"
        animate={
          isUnlocking
            ? { scale: reducedMotion ? 1.15 : 2.75, opacity: 0.95 }
            : { scale: [0.95, 1.05, 0.95], opacity: [0.32, 0.48, 0.32] }
        }
        transition={
          isUnlocking
            ? { duration: 1.15, ease: [0.16, 1, 0.3, 1] }
            : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute w-44 h-44 rounded-full pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(230,199,156,0.36) 0%, rgba(242,184,198,0.18) 45%, transparent 72%)',
        }}
      />

      {/* Left & Right tucked 2D Peony illustrations */}
      <motion.div
        aria-hidden="true"
        animate={
          isUnlocking && !reducedMotion
            ? { x: -36, y: -20, rotate: -18, scale: 1.14 }
            : { x: 0, y: 0, rotate: -8, scale: 1 }
        }
        transition={{ duration: 0.95, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="absolute left-2 -bottom-1 z-0 pointer-events-none"
      >
        <BloomingPeonySvg tone="blush" size={76} bloomDelay={0.15} animateBloom={!reducedMotion} />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={
          isUnlocking && !reducedMotion
            ? { x: 36, y: -18, rotate: 18, scale: 1.14 }
            : { x: 0, y: 0, rotate: 10, scale: 1 }
        }
        transition={{ duration: 0.95, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="absolute right-2 -top-1 z-0 pointer-events-none"
      >
        <BloomingPeonySvg tone="lilac" size={68} bloomDelay={0.35} animateBloom={!reducedMotion} />
      </motion.div>

      {/* Outward swirling peonies & petals triggered on successful verification */}
      {isUnlocking && !reducedMotion && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
          aria-hidden="true"
        >
          {SWIRL_PETALS.map((p, idx) => {
            // Spiral curved trajectory: tangential midpoint sweeps into outer bloom
            const midAngle = p.startAngle + 0.65;
            const endAngle = p.startAngle + 1.15;
            const midX = Math.cos(midAngle) * (p.distance * 0.48);
            const midY = Math.sin(midAngle) * (p.distance * 0.48) - 14;
            const targetX = Math.cos(endAngle) * p.distance;
            const targetY = Math.sin(endAngle) * p.distance - 24;

            return (
              <motion.div
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0.25, opacity: 0, rotate: 0 }}
                animate={{
                  x: [0, midX, targetX],
                  y: [0, midY, targetY],
                  scale: [0.25, 1.18, 0.92],
                  opacity: [0, 0.96, 0],
                  rotate: (idx % 2 === 0 ? 1 : -1) * (160 + idx * 12),
                }}
                transition={{
                  duration: 1.45,
                  delay: 0.22 + (idx % 6) * 0.035,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute"
              >
                {p.isPeony ? (
                  <BloomingPeonySvg tone={p.tone} size={p.size} animateBloom={false} />
                ) : (
                  <BotanicalPetalSvg variant={p.variant} tone={p.tone} size={p.size} />
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Illustrated Vellum Envelope SVG with gentle horizontal shake wrapper */}
      <motion.div
        key={`envelope-shake-${shakeTrigger}`}
        animate={
          shakeTrigger > 0 && !reducedMotion
            ? { x: [0, -8, 8, -6, 5, -2, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.52, ease: 'easeInOut' }}
        className="relative z-10 w-48 h-32"
      >
        {/* Inner glowing letter rising smoothly on open */}
        <motion.div
          aria-hidden="true"
          initial={{ y: 6, opacity: 0 }}
          animate={
            isUnlocking
              ? { y: reducedMotion ? -6 : -24, opacity: 1 }
              : { y: 6, opacity: 0 }
          }
          transition={{ duration: 0.85, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-x-4 top-2 h-20 rounded-md bg-gradient-to-b from-[#FFF9F2] to-[#F2E5D5] border border-[#E6C79C]/65 shadow-[0_0_28px_rgba(230,199,156,0.48)] flex items-center justify-center"
        >
          <span className="font-display italic text-sm text-[#3A1C3E] tracking-wide">
            For Sonakshi ♡
          </span>
        </motion.div>

        {/* Envelope Body */}
        <svg
          viewBox="0 0 200 132"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_14px_32px_rgba(6,2,10,0.65)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="envBody" x1="0" y1="0" x2="200" y2="132">
              <stop offset="0%" stopColor="#2A1534" />
              <stop offset="55%" stopColor="#21102A" />
              <stop offset="100%" stopColor="#180B20" />
            </linearGradient>
            <linearGradient id="envFlap" x1="100" y1="0" x2="100" y2="76">
              <stop offset="0%" stopColor="#351B42" />
              <stop offset="100%" stopColor="#24112E" />
            </linearGradient>
            <linearGradient id="heartSealGold" x1="84" y1="50" x2="116" y2="82">
              <stop offset="0%" stopColor="#FFF0D4" />
              <stop offset="48%" stopColor="#E6C79C" />
              <stop offset="100%" stopColor="#B88B4F" />
            </linearGradient>
          </defs>

          {/* Back pocket */}
          <rect
            x="4"
            y="14"
            width="192"
            height="114"
            rx="10"
            fill="url(#envBody)"
            stroke="#E6C79C"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* Side folds */}
          <path
            d="M6 18 L100 76 L194 18"
            stroke="#E6C79C"
            strokeOpacity="0.24"
            strokeWidth="0.9"
          />
          <path
            d="M6 124 L76 68 M194 124 L124 68"
            stroke="#E6C79C"
            strokeOpacity="0.22"
            strokeWidth="0.9"
          />
          <path
            d="M8 124 Q100 66 192 124"
            fill="#1D0E26"
            fillOpacity="0.82"
          />
        </svg>

        {/* Animated Top Flap + Heart-Shaped Champagne Wax Seal */}
        <motion.div
          aria-hidden="true"
          style={{ transformOrigin: '50% 14%' }}
          animate={
            isUnlocking && !reducedMotion
              ? { rotateX: 168, y: -4 }
              : { rotateX: 0, y: 0 }
          }
          transition={{ duration: 0.82, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* Radiant champagne-gold halo behind heart seal on unlock */}
          <motion.div
            animate={
              isUnlocking
                ? { scale: reducedMotion ? 1.15 : [0.9, 1.85, 1.4], opacity: [0.3, 1, 0.85] }
                : { scale: 1, opacity: 0 }
            }
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(255,244,218,0.95) 0%, rgba(230,199,156,0.7) 45%, transparent 75%)',
            }}
          />

          <svg
            viewBox="0 0 200 132"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            <path
              d="M6 17 Q100 84 194 17 Q192 14 186 14 L14 14 Q8 14 6 17 Z"
              fill="url(#envFlap)"
              stroke="#E6C79C"
              strokeOpacity="0.48"
              strokeWidth="1.1"
            />
            {/* Sculpted heart-shaped champagne wax seal */}
            <g
              style={{
                filter: isUnlocking
                  ? 'drop-shadow(0 0 12px rgba(255, 240, 206, 0.95))'
                  : 'drop-shadow(0 3px 6px rgba(10, 4, 15, 0.55))',
              }}
            >
              <path
                d="M100 83 C86 74, 79 64, 83.5 56 C87 50, 94.5 50.5, 100 57 C105.5 50.5, 113 50, 116.5 56 C121 64, 114 74, 100 83 Z"
                fill="url(#heartSealGold)"
                stroke="#FFF4DF"
                strokeOpacity={isUnlocking ? '0.95' : '0.68'}
                strokeWidth="1.2"
              />
              <path
                d="M100 77.5 C90.2 70.8, 85.4 63.8, 88.4 58.6 C90.8 54.6, 96 55.2, 100 59.8 C104 55.2, 109.2 54.6, 111.6 58.6 C114.6 63.8, 109.8 70.8, 100 77.5 Z"
                fill={isUnlocking ? '#FFF6E3' : '#C99E62'}
                fillOpacity={isUnlocking ? '0.92' : '0.42'}
                stroke="#FFF3DC"
                strokeOpacity="0.7"
                strokeWidth="0.7"
              />
            </g>
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}
