import { memo } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface BunnyKeepsakeStickerProps {
  src?: string;
  alt?: string;
  /** True when Chapter IV is the currently visible spread/page */
  active?: boolean;
  /** True when the companion video on the right page is actively playing */
  subdued?: boolean;
}

/**
 * Transparent white bunny keepsake sticker resting naturally on the antique
 * parchment leaf of Chapter IV — The Bunny Gift.
 *
 * - Renders the true alpha-transparent PNG with zero visible rectangular background.
 * - Rests over a soft, grounded contact shadow that breathes gently with the float.
 * - Features delicate gold ornamental framing and subtle rising hearts when idle.
 * - Calms immediately when the right-page video is playing or when
 *   prefers-reduced-motion is enabled.
 */
export const BunnyKeepsakeSticker = memo(function BunnyKeepsakeSticker({
  src = '/images/bunny-gift.png',
  alt = 'Illustration of the little white fluffy bunny keepsake with a pink heart nose and outstretched arms',
  active = true,
  subdued = false,
}: BunnyKeepsakeStickerProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const shouldAnimateIdle = active && !subdued && !reducedMotion;

  return (
    <div
      data-pet-landmark="bunny-sticker"
      className="relative flex flex-col items-center justify-center py-1 select-none"
    >
      {/* Subtle Parchment Luminous Halo & Delicate Antique Gold Filigree Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="w-[228px] h-[228px] sm:w-[254px] sm:h-[254px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255,250,240,0.72) 0%, rgba(246,232,208,0.34) 48%, rgba(235,214,182,0) 74%)',
          }}
        />
        <svg
          viewBox="0 0 260 260"
          className="absolute w-[224px] h-[224px] sm:w-[250px] sm:h-[250px] text-[#B58C4E]/45"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Hairline ornamental oval medallion */}
          <ellipse
            cx="130"
            cy="132"
            rx="106"
            ry="116"
            stroke="currentColor"
            strokeWidth="0.9"
            strokeDasharray="3 4"
          />
          <ellipse
            cx="130"
            cy="132"
            rx="98"
            ry="108"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="0.65"
          />
          {/* Top & bottom antique gold diamond stars */}
          <path
            d="M130 11L132.4 15.6L137 18L132.4 20.4L130 25L127.6 20.4L123 18L127.6 15.6L130 11Z"
            fill="#C79E5C"
            fillOpacity="0.72"
          />
          <path
            d="M130 241L131.8 244.2L135 246L131.8 247.8L130 251L128.2 247.8L125 246L128.2 244.2L130 241Z"
            fill="#C79E5C"
            fillOpacity="0.6"
          />
        </svg>
      </div>

      {/* Occasional Subtle Floating Tiny Hearts (paused cleanly during video playback or reduced motion) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-visible transition-opacity duration-500 ${
          shouldAnimateIdle ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Gentle bloom heart on upper-left beside the bunny */}
        <motion.svg
          viewBox="0 0 24 24"
          className="absolute left-[14%] sm:left-[18%] top-[16%] w-3.5 h-3.5 text-[#C76A82]"
          fill="none"
          initial={reducedMotion ? false : { opacity: 0, scale: 0.7, y: 6 }}
          animate={
            shouldAnimateIdle
              ? {
                  opacity: [0, 0.58, 0.45, 0],
                  y: [6, -10, -20, -28],
                  x: [0, -3, 2, -1],
                  scale: [0.8, 1.04, 0.96, 0.85],
                }
              : { opacity: 0, y: 0, scale: 0.8 }
          }
          transition={
            shouldAnimateIdle
              ? {
                  duration: 5.4,
                  repeat: Infinity,
                  repeatDelay: 2.2,
                  ease: 'easeInOut',
                }
              : { duration: 0.35 }
          }
        >
          <path
            d="M12 20.2C12 20.2 4.5 15.2 4.5 9.6C4.5 7.2 6.3 5.4 8.5 5.4C10 5.4 11.3 6.2 12 7.5C12.7 6.2 14 5.4 15.5 5.4C17.7 5.4 19.5 7.2 19.5 9.6C19.5 15.2 12 20.2 12 20.2Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="rgba(232,140,164,0.22)"
          />
        </motion.svg>

        {/* Secondary delicate floating heart on upper-right */}
        <motion.svg
          viewBox="0 0 24 24"
          className="absolute right-[15%] sm:right-[19%] top-[24%] w-3 h-3 text-[#C89B5B]"
          fill="none"
          initial={reducedMotion ? false : { opacity: 0, scale: 0.7, y: 8 }}
          animate={
            shouldAnimateIdle
              ? {
                  opacity: [0, 0.52, 0.4, 0],
                  y: [8, -8, -18, -26],
                  x: [0, 3, -2, 2],
                  scale: [0.75, 1, 0.92, 0.82],
                }
              : { opacity: 0, y: 0, scale: 0.75 }
          }
          transition={
            shouldAnimateIdle
              ? {
                  duration: 6.1,
                  delay: 2.6,
                  repeat: Infinity,
                  repeatDelay: 2.8,
                  ease: 'easeInOut',
                }
              : { duration: 0.35 }
          }
        >
          <path
            d="M12 19.5C12 19.5 5 14.9 5 9.8C5 7.6 6.7 6 8.7 6C10.1 6 11.3 6.8 12 7.9C12.7 6.8 13.9 6 15.3 6C17.3 6 19 7.6 19 9.8C19 14.9 12 19.5 12 19.5Z"
            fill="currentColor"
            fillOpacity="0.48"
          />
        </motion.svg>
      </div>

      {/* Main Animated Transparent Bunny Sticker */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center"
      >
        <motion.div
          animate={
            shouldAnimateIdle
              ? {
                  y: [0, -5, 0],
                  rotate: [-1.1, 1.1, -1.1],
                  scale: [1, 1.016, 1],
                }
              : {
                  y: 0,
                  rotate: 0,
                  scale: 1,
                }
          }
          transition={
            shouldAnimateIdle
              ? {
                  y: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
                  rotate: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
                  scale: { duration: 5.2, repeat: Infinity, ease: 'easeInOut' },
                }
              : { duration: 0.45, ease: 'easeOut' }
          }
          style={{ transformOrigin: '50% 62%' }}
          className="will-change-transform"
        >
          <img
            src={src}
            alt={alt}
            width={639}
            height={780}
            decoding="async"
            draggable={false}
            className="w-[158px] sm:w-[178px] lg:w-[186px] h-auto object-contain block"
            style={{
              filter: 'drop-shadow(0 10px 14px rgba(68, 34, 30, 0.16))',
            }}
          />
        </motion.div>

        {/* Soft Natural Elliptical Contact Shadow Grounding the Bunny on Parchment */}
        <motion.div
          aria-hidden="true"
          animate={
            shouldAnimateIdle
              ? {
                  scaleX: [1, 0.91, 1],
                  opacity: [0.85, 0.58, 0.85],
                }
              : {
                  scaleX: 1,
                  opacity: 0.78,
                }
          }
          transition={
            shouldAnimateIdle
              ? { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.45 }
          }
          className="-mt-1.5 w-[116px] sm:w-[132px] h-[14px] rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(66, 36, 30, 0.24) 0%, rgba(82, 48, 38, 0.11) 48%, rgba(82, 48, 38, 0) 76%)',
          }}
        />
      </motion.div>
    </div>
  );
});
