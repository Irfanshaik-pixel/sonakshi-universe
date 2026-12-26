import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FIRST_DATE_ENVELOPE_CUTOUT } from '../../../data/firstDateJourney';

interface AnimatedCoverEnvelopeProps {
  compact?: boolean;
  onInspectFullPhoto?: () => void;
}

/**
 * Displays the actual uploaded burgundy wax-sealed cover letter with its wood
 * background cleanly removed (/assets/book/first_date_cover_envelope.png).
 * Gently animates (soft breathing hover + wax-seal shimmer) and unfolds a small
 * handwritten diary note card from behind the envelope.
 */
export function AnimatedCoverEnvelope({
  compact = false,
  onInspectFullPhoto,
}: AnimatedCoverEnvelopeProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [letterOpen, setLetterOpen] = useState(false);

  // Gently unfold the handwritten note shortly after appearing so the reader experiences the reveal
  useEffect(() => {
    if (reducedMotion) {
      setLetterOpen(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setLetterOpen(true);
    }, 950);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  return (
    <div
      className={`relative w-full flex flex-col items-center ${compact ? 'gap-2' : 'gap-3'}`}
      data-no-page-drag="true"
    >
      {/* Unfolding Handwritten Diary Note Emerging Above/Behind the Wax-Sealed Envelope */}
      <AnimatePresence initial={false}>
        {letterOpen && (
          <motion.div
            key="diary-note-sheet"
            initial={reducedMotion ? false : { opacity: 0, y: 18, scaleY: 0.84 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 14, scaleY: 0.88 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'bottom center' }}
            className={`relative z-10 w-full ${
              compact ? 'max-w-[330px] px-3.5 py-2.5' : 'max-w-[400px] px-5 py-3.5'
            } rounded-md border border-[#C39D77]/55 bg-[#FFF9EC] shadow-[0_10px_22px_-12px_rgba(52,15,24,0.38)]`}
          >
            <p className="text-[10px] tracking-[0.2em] uppercase text-[#863B4D] text-center">
              Diary Note · 26 October
            </p>
            <p
              className={`font-hand text-center text-[#4B1824] leading-snug mt-1 ${
                compact ? 'text-[17px]' : 'text-[20px]'
              }`}
            >
              “From our first escape-room medals to stitching leather pages by hand—every stop
              today felt like a memory I wanted to fold away and keep.”
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background-Removed Real Burgundy Wax-Sealed Envelope with Subtle Organic Motion */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setLetterOpen((prev) => !prev);
        }}
        aria-expanded={letterOpen}
        aria-label={letterOpen ? 'Fold cover letter note' : 'Unfold cover letter note'}
        className="group relative flex flex-col items-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337] rounded-xl"
      >
        <motion.div
          animate={
            reducedMotion
              ? undefined
              : {
                  y: [0, -5, 0],
                  rotate: [-0.8, 0.7, -0.8],
                }
          }
          transition={
            reducedMotion
              ? undefined
              : {
                  duration: 5.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          whileHover={reducedMotion ? undefined : { scale: 1.025, y: -3 }}
          whileTap={reducedMotion ? undefined : { scale: 0.99 }}
          className="relative"
        >
          <img
            src={FIRST_DATE_ENVELOPE_CUTOUT}
            alt="Our burgundy wax-sealed keepsake envelope with dried purple flowers"
            referrerPolicy="no-referrer"
            draggable={false}
            className={`w-auto h-auto object-contain block select-none ${
              compact ? 'max-h-[112px] sm:max-h-[124px]' : 'max-h-[168px] sm:max-h-[192px]'
            } drop-shadow-[0_14px_20px_rgba(48,12,20,0.34)]`}
          />
          {/* Subtle warm candlelight glint over the golden rose wax seal */}
          {!reducedMotion && (
            <motion.span
              aria-hidden="true"
              animate={{ opacity: [0.12, 0.42, 0.12], scale: [0.92, 1.08, 0.92] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute left-1/2 top-[53%] -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(244, 212, 152, 0.55) 0%, rgba(244, 212, 152, 0) 70%)',
              }}
            />
          )}
        </motion.div>

        <span className="mt-1 text-[10.5px] tracking-[0.16em] uppercase text-[#7A4448] group-hover:text-[#541524] transition-colors">
          {letterOpen ? 'Tap envelope to tuck note' : 'Tap wax-sealed envelope to open'}
        </span>
      </button>

      {onInspectFullPhoto && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInspectFullPhoto();
          }}
          className="text-[10.5px] underline underline-offset-4 text-[#6E3E38] hover:text-[#541524] transition-colors cursor-pointer"
        >
          View original keepsake photograph
        </button>
      )}
    </div>
  );
}
