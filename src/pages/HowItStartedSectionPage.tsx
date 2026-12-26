import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { useReadingFocus } from '../context/ReadingFocusContext';
import { BotanicalPetalSvg } from '../components/opening/FloralSvgArtwork';
import { WhereItAllBeganBook } from '../components/book/WhereItAllBeganBook';

const AMBIENT_GOLD_MOTES = [
  { left: '12%', top: '24%', size: 3, delay: 0, dur: 9.5 },
  { left: '24%', top: '68%', size: 2.5, delay: 2.1, dur: 11.2 },
  { left: '78%', top: '22%', size: 3, delay: 1.4, dur: 10.4 },
  { left: '86%', top: '64%', size: 2.5, delay: 3.3, dur: 12.0 },
  { left: '48%', top: '16%', size: 2, delay: 0.8, dur: 8.8 },
  { left: '66%', top: '78%', size: 2.5, delay: 4.0, dur: 10.6 },
] as const;

const DRIFTING_PETALS = [
  { left: '9%', top: '18%', tone: 'blush' as const, variant: 0 as const, size: 22, delay: 0.4, dur: 14 },
  { left: '84%', top: '26%', tone: 'champagne' as const, variant: 1 as const, size: 19, delay: 2.8, dur: 16 },
  { left: '16%', top: '76%', tone: 'champagne' as const, variant: 2 as const, size: 18, delay: 5.2, dur: 15 },
  { left: '88%', top: '74%', tone: 'blush' as const, variant: 3 as const, size: 20, delay: 1.6, dur: 17 },
] as const;

/**
 * SECTION 01 — HOW IT STARTED
 * Unified, single-focus collector's hardcover book sanctuary ("WHERE IT ALL BEGAN").
 * Replaces the previous redundant intro card + chapter list + separate leather book.
 */
export function HowItStartedSectionPage() {
  const reducedMotion = Boolean(useReducedMotion());
  const { focusMode } = useReadingFocus();

  useEffect(() => {
    markChapterPathVisited('/how-it-started');
  }, []);

  return (
    <main
      className={`relative w-full overflow-x-clip flex flex-col justify-between ${
        focusMode ? 'min-h-screen' : 'min-h-[calc(100vh-4rem)]'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 72% 54% at 50% 42%, rgba(98, 28, 44, 0.36) 0%, rgba(44, 14, 21, 0.42) 48%, transparent 78%), linear-gradient(180deg, #1E0B10 0%, #16080C 52%, #11060A 100%)',
      }}
    >
      {/* Subtle Warm Candlelit Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(226, 193, 130, 0.07) 0%, transparent 56%)',
        }}
      />

      {/* Lightweight Slow Floating Antique Gold Particles & Delicate Peony Petals */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden hidden sm:block"
        >
          {AMBIENT_GOLD_MOTES.map((mote, idx) => (
            <motion.span
              key={`mote-${idx}`}
              initial={{ opacity: 0.14, y: 0 }}
              animate={{ opacity: [0.14, 0.55, 0.14], y: [-14, 10, -14] }}
              transition={{
                duration: mote.dur,
                delay: mote.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute rounded-full bg-[#E8C98F]"
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                boxShadow: '0 0 8px rgba(232, 201, 143, 0.45)',
              }}
            />
          ))}

          {DRIFTING_PETALS.map((petal, idx) => (
            <motion.div
              key={`petal-${idx}`}
              initial={{ opacity: 0.18, y: 0, rotate: -8 }}
              animate={{
                opacity: [0.14, 0.32, 0.14],
                y: [-16, 18, -16],
                x: [-8, 10, -8],
                rotate: [-8, 12, -8],
              }}
              transition={{
                duration: petal.dur,
                delay: petal.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute"
              style={{ left: petal.left, top: petal.top }}
            >
              <BotanicalPetalSvg
                tone={petal.tone}
                variant={petal.variant}
                size={petal.size}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Minimal Top-Left Navigation Only — "Back to Universe" (hidden in Focus Mode) */}
      {!focusMode && (
        <div className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-8">
          <Link
            to="/chapters"
            className="min-h-[40px] inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#E2C182]/90 hover:text-[#FAF0DE] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Universe</span>
          </Link>
        </div>
      )}

      {/* Single Dominant Centered Interactive Hardcover Book Experience */}
      <section
        aria-label="Where It All Began interactive hardcover book"
        className={`relative z-10 flex-1 w-full mx-auto px-4 sm:px-8 flex items-center justify-center ${
          focusMode ? 'max-w-[1220px] py-4 sm:py-6' : 'max-w-6xl py-6 sm:py-10'
        }`}
      >
        <WhereItAllBeganBook />
      </section>
    </main>
  );
}
