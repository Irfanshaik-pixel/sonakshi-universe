import { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Expand } from 'lucide-react';
import { GlowingStarSvg } from '../storybook/StorybookArtwork';
import { CinematicPhotoViewerModal } from './CinematicPhotoViewerModal';

const SHARED_PHOTO_SRC =
  '/assets/aistudio/file_00000000fab482079c193bea686c31f5_f184c102.png';
const SHARED_PHOTO_WIDTH = 1448;
const SHARED_PHOTO_HEIGHT = 1086;

const MOMENT_HEADING = 'A Moment We Kept';
const MOMENT_CAPTION =
  "Some memories don't need a grand occasion. Sometimes, one little moment is enough to make you smile all over again.";

const AMBIENT_PARTICLES = [
  { left: '8%', top: '14%', size: 2.5, color: '#E6C79C', dur: 6.8, delay: 0.2 },
  { left: '16%', top: '78%', size: 2, color: '#F2B8C6', dur: 7.4, delay: 1.4 },
  { left: '26%', top: '10%', size: 1.8, color: '#F7F1EB', dur: 5.9, delay: 2.1 },
  { left: '74%', top: '12%', size: 2.4, color: '#E6C79C', dur: 7.1, delay: 0.7 },
  { left: '88%', top: '24%', size: 2, color: '#CBB6E8', dur: 8.0, delay: 1.9 },
  { left: '92%', top: '72%', size: 2.5, color: '#E6C79C', dur: 6.5, delay: 0.5 },
  { left: '12%', top: '46%', size: 2, color: '#E6C79C', dur: 7.8, delay: 2.6 },
  { left: '84%', top: '52%', size: 1.8, color: '#F2B8C6', dur: 6.4, delay: 1.1 },
];

/**
 * Chapter 01 — "A Moment We Kept"
 * Interactive, museum-curated reveal and presentation for the shared photograph
 * of Irfan and Sonakshi. Preserves the exact original 1448x1086 photograph uncropped
 * and unaltered, with a choreographed entrance, vintage archival frame, and
 * full-screen zoomable viewer.
 */
export function MomentWeKeptExperience() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const isInView = useInView(stageRef, { once: true, amount: 0.24 });
  const revealed = reducedMotion || isInView;

  const [viewerOpen, setViewerOpen] = useState(false);

  return (
    <>
      <div
        ref={stageRef}
        className="relative rounded-[28px] overflow-hidden border border-[#E6C79C]/22 px-4 sm:px-8 md:px-12 py-10 sm:py-14 shadow-[0_32px_90px_-28px_rgba(0,0,0,0.85)]"
        style={{
          background:
            'radial-gradient(ellipse 85% 70% at 50% 42%, #231135 0%, #160A24 58%, #0E0618 100%)',
        }}
      >
        {/* Step 1: Gentle surrounding darkening veil when the visitor reaches the memory */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ duration: reducedMotion ? 0.01 : 1.1, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 66% 58% at 50% 46%, rgba(230, 199, 156, 0.09) 0%, rgba(11, 5, 20, 0.38) 58%, rgba(6, 3, 12, 0.72) 100%)',
          }}
        />

        {/* Delicate floating ambient particles behind and around the archival frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {AMBIENT_PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0 }}
              animate={{ opacity: revealed ? 0.72 : 0 }}
              transition={{
                duration: reducedMotion ? 0.01 : 1.2,
                delay: reducedMotion ? 0 : 0.4 + idx * 0.08,
              }}
              className="absolute rounded-full animate-firefly"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                boxShadow: `0 0 ${p.size * 4.5}px ${p.color}`,
                ['--ff-dur' as string]: `${p.dur}s`,
                ['--ff-delay' as string]: `${p.delay}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center text-center space-y-7 sm:space-y-8">
          {/* Step 2: Small golden star emerging above the frame */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.45, y: 6 }}
            animate={revealed ? { opacity: 1, scale: 1, y: 0 } : undefined}
            transition={{
              duration: reducedMotion ? 0.01 : 0.75,
              delay: reducedMotion ? 0 : 0.18,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="flex items-center justify-center gap-4"
            aria-hidden="true"
          >
            <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent via-[#E6C79C]/45 to-[#E6C79C]/75" />
            <GlowingStarSvg size={22} color="#E6C79C" />
            <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent via-[#E6C79C]/45 to-[#E6C79C]/75" />
          </motion.div>

          {/* Step 3: Vintage-inspired archival frame with soft ambient lighting & warm light sweep */}
          <motion.figure
            initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.97 }}
            animate={revealed ? { opacity: 1, y: 0, scale: 1 } : undefined}
            transition={{
              duration: reducedMotion ? 0.01 : 1.05,
              delay: reducedMotion ? 0 : 0.38,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="w-full space-y-6"
          >
            <div className="relative mx-auto max-w-[740px]">
              {/* Soft warm ambient glow behind the frame */}
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: revealed ? 1 : 0 }}
                transition={{ duration: reducedMotion ? 0.01 : 1.3, delay: reducedMotion ? 0 : 0.45 }}
                className="pointer-events-none absolute -inset-4 sm:-inset-6 rounded-[32px] blur-2xl"
                style={{
                  background:
                    'radial-gradient(ellipse 75% 65% at 50% 48%, rgba(230, 199, 156, 0.24), rgba(242, 184, 198, 0.12) 48%, transparent 78%)',
                }}
              />

              {/* Interactive vintage-inspired passe-partout frame */}
              <button
                type="button"
                onClick={() => setViewerOpen(true)}
                aria-label="Open A Moment We Kept photograph full screen"
                className="group relative block w-full rounded-[22px] p-2.5 sm:p-4 bg-gradient-to-b from-[#251335] via-[#190C26] to-[#12081C] border border-[#E6C79C]/38 hover:border-[#E6C79C]/70 shadow-[0_26px_70px_-18px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(247,241,235,0.14)] transition-all duration-500 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
              >
                {/* Delicate vintage corner brackets on the outer mat */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t border-l border-[#E6C79C]/55 rounded-tl-md"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t border-r border-[#E6C79C]/55 rounded-tr-md"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b border-l border-[#E6C79C]/55 rounded-bl-md"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b border-r border-[#E6C79C]/55 rounded-br-md"
                />

                {/* Inner champagne hairline bevel & uncropped 4:3 photograph */}
                <div className="relative overflow-hidden rounded-[14px] border border-[#E6C79C]/25 bg-[#11081A]">
                  <img
                    src={SHARED_PHOTO_SRC}
                    alt="Irfan and Sonakshi smiling together"
                    width={SHARED_PHOTO_WIDTH}
                    height={SHARED_PHOTO_HEIGHT}
                    loading="lazy"
                    decoding="async"
                    className="block w-full h-auto rounded-[13px] transition-transform duration-700 ease-out group-hover:scale-[1.015]"
                  />

                  {/* One-time warm light sweep across the frame on reveal (clears completely afterward) */}
                  {!reducedMotion && revealed && (
                    <motion.div
                      aria-hidden="true"
                      initial={{ x: '-130%', opacity: 0.7 }}
                      animate={{ x: '160%', opacity: 0 }}
                      transition={{
                        duration: 1.55,
                        delay: 0.72,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(255, 241, 214, 0.28) 50%, transparent 100%)',
                      }}
                    />
                  )}

                  {/* Quiet corner expand affordance */}
                  <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#11081A]/75 backdrop-blur-sm border border-[#E6C79C]/40 text-[11px] tracking-[0.14em] uppercase text-[#F7F1EB] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 transition-opacity duration-300">
                    <Expand className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                    <span>View Closer</span>
                  </span>
                </div>
              </button>
            </div>

            {/* Step 4: Personal Heading & Handwritten Caption */}
            <motion.figcaption
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={revealed ? { opacity: 1, y: 0 } : undefined}
              transition={{
                duration: reducedMotion ? 0.01 : 0.85,
                delay: reducedMotion ? 0 : 0.85,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="max-w-xl mx-auto space-y-2.5 px-2 pt-1"
            >
              <h3 className="font-display text-3xl sm:text-4xl text-[#F7F1EB] tracking-tight">
                {MOMENT_HEADING}
              </h3>
              <p className="font-hand text-2xl sm:text-[1.75rem] text-[#F1DEC0] leading-snug">
                {MOMENT_CAPTION}
              </p>
              <p className="pt-1 text-[11px] tracking-[0.18em] uppercase text-[#C4B7CE]/75">
                Tap or click the photograph to open full screen
              </p>
            </motion.figcaption>
          </motion.figure>
        </div>
      </div>

      {/* Full-Screen Cinematic Zoomable Viewer */}
      <CinematicPhotoViewerModal
        open={viewerOpen}
        src={SHARED_PHOTO_SRC}
        alt="Irfan and Sonakshi smiling together"
        heading={MOMENT_HEADING}
        caption={MOMENT_CAPTION}
        width={SHARED_PHOTO_WIDTH}
        height={SHARED_PHOTO_HEIGHT}
        onClose={() => setViewerOpen(false)}
      />
    </>
  );
}
