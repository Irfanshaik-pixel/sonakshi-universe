import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Check, Expand, Feather, RotateCcw, X } from 'lucide-react';
import {
  DEFAULT_FIRST_FRAME_NARRATIVE,
  IKEA_VISIT_DATE,
  type ChronicleMediaItem,
} from '../../data/royalChronicle';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import { InteractiveWaxSeal, ManuscriptRule } from './ChronicleOrnaments';

interface FirstFrameFolioProps {
  photo: ChronicleMediaItem;
  narrative: string;
  shouldLoad: boolean;
  onSaveNarrative: (next: string) => void;
  onOpenPhoto: (photo: ChronicleMediaItem) => void;
  onContinueToStory: () => void;
}

/**
 * PART A — THE FIRST FRAME
 * Dedicated antique-chronicle folio for the very first photograph taken together
 * (10 September 2026 · IKEA industrial visit).
 *
 * Choreographed reveal sequence (reduced-motion compliant):
 * 1. Parchment folio content fades into view
 * 2. Portrait photograph emerges smoothly
 * 3. Handcrafted antique gold frame & burgundy inner edge assemble around the photograph
 * 4. Date ("10 SEPTEMBER 2026") reveals in a delicate typewriter cadence
 * 5. Editable supplied narrative appears in readable paragraphs
 * 6. Tiny peony illustration unfolds
 * 7. Interactive seal & Continue button settle cleanly
 */
export function FirstFrameFolio({
  photo,
  narrative,
  shouldLoad,
  onSaveNarrative,
  onOpenPhoto,
  onContinueToStory,
}: FirstFrameFolioProps) {
  const reducedMotion = Boolean(useReducedMotion());

  // Step 4: Delicate typewriter reveal for "10 SEPTEMBER 2026"
  const [typedLength, setTypedLength] = useState(
    reducedMotion ? IKEA_VISIT_DATE.length : 0
  );

  useEffect(() => {
    if (reducedMotion) {
      setTypedLength(IKEA_VISIT_DATE.length);
      return;
    }

    setTypedLength(0);
    let intervalId: number | null = null;
    const startTimer = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setTypedLength((prev) => {
          if (prev >= IKEA_VISIT_DATE.length) {
            if (intervalId !== null) window.clearInterval(intervalId);
            return prev;
          }
          return prev + 1;
        });
      }, 36);
    }, 520);

    return () => {
      window.clearTimeout(startTimer);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [reducedMotion, photo.id]);

  // Interactive Element 3: Handwritten annotation toggle
  const [annotationOpen, setAnnotationOpen] = useState(false);

  // Interactive Element 4: Subtle peony bloom/sway micro-animation
  const [peonyPulseCount, setPeonyPulseCount] = useState(0);

  // Editable personal narrative state
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(narrative);

  const paragraphs = useMemo(
    () =>
      narrative
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean),
    [narrative]
  );

  const displayedDate = IKEA_VISIT_DATE.slice(0, typedLength);
  const isTypingDate = !reducedMotion && typedLength < IKEA_VISIT_DATE.length;

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center gap-3.5 px-0.5 sm:px-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Heading, Typewriter Date & Subtitle */}
      <div className="text-center space-y-1">
        <p
          aria-label={IKEA_VISIT_DATE}
          className="text-[11px] tracking-[0.28em] uppercase text-[#7C5A2E] font-medium min-h-[16px] tabular-nums"
        >
          <span>{displayedDate}</span>
          {isTypingDate && (
            <span
              aria-hidden="true"
              className="inline-block w-[1px] h-3 ml-0.5 align-middle bg-[#6E2133]/75 animate-pulse"
            />
          )}
        </p>

        <h3 className="font-display text-2xl sm:text-[1.95rem] text-[#241316] tracking-[0.08em] leading-tight">
          THE FIRST FRAME
        </h3>

        <p className="font-display italic text-sm sm:text-[0.98rem] text-[#5B3932]">
          The first photograph we ever took together.
        </p>

        <ManuscriptRule className="w-36 pt-0.5" />
      </div>

      {/* Generous Portrait Photograph with Assembling Antique Gold & Burgundy Frame */}
      <figure className="w-full flex flex-col items-center gap-2">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, scale: 0.965, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.52, delay: reducedMotion ? 0 : 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-[238px] sm:max-w-[258px]"
        >
          {/* Assembling Outer Antique Gold Frame */}
          <motion.button
            type="button"
            onClick={() => onOpenPhoto(photo)}
            aria-label="Inspect The First Frame photograph in full screen"
            className="group relative block w-full rounded-[11px] p-[9px] bg-gradient-to-b from-[#451322] via-[#2C0B16] to-[#1D060E] shadow-[0_18px_36px_-14px_rgba(32,12,18,0.62)] transition-transform duration-300 hover:scale-[1.012] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6E2133]"
          >
            {/* Animated Gold Filigree Perimeter Draw */}
            <svg
              aria-hidden="true"
              viewBox="0 0 260 340"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full rounded-[11px]"
              fill="none"
            >
              <motion.rect
                x="1.5"
                y="1.5"
                width="257"
                height="337"
                rx="10"
                stroke="#D6B272"
                strokeWidth="1.5"
                strokeOpacity="0.88"
                initial={reducedMotion ? false : { pathLength: 0, opacity: 0.2 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{
                  duration: 0.72,
                  delay: reducedMotion ? 0 : 0.34,
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            </svg>

            {/* Fine Burgundy Inner Mat & Champagne Corner Brackets */}
            <div className="relative rounded-[7px] p-[3px] border border-[#9E354D]/55 bg-[#240912]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 left-1 w-3 h-3 border-t border-l border-[#E6C79C]/80 z-10"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1 right-1 w-3 h-3 border-t border-r border-[#E6C79C]/80 z-10"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-1 w-3 h-3 border-b border-l border-[#E6C79C]/80 z-10"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 right-1 w-3 h-3 border-b border-r border-[#E6C79C]/80 z-10"
              />

              {/* Exact 3:4 Portrait Container — Uncropped, Original Unaltered Photo */}
              <div
                className="relative w-full overflow-hidden rounded-[5px] bg-[#160A14]"
                style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
              >
                {shouldLoad ? (
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    referrerPolicy="no-referrer"
                    decoding="async"
                    draggable={false}
                    className="block w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.018]"
                  />
                ) : (
                  <div className="w-full h-full bg-[#241320]/40" aria-hidden="true" />
                )}

                <span className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#160A14]/82 border border-[#E6C79C]/45 text-[10px] tracking-[0.14em] uppercase text-[#F7F1EB] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <Expand className="w-3 h-3 text-[#E6C79C]" aria-hidden="true" />
                  <span>Inspect</span>
                </span>
              </div>
            </div>
          </motion.button>

          {/* Subtle Date Inscription Plate Beneath Frame */}
          <p className="mt-1.5 text-center text-[10px] tracking-[0.2em] uppercase text-[#8A673B]">
            10 September 2026 · IKEA Industrial Visit
          </p>
        </motion.div>

        {/* Interactive Element 3: Clickable Handwritten Annotation */}
        <div className="w-full max-w-[360px] text-center">
          <button
            type="button"
            onClick={() => setAnnotationOpen((prev) => !prev)}
            aria-expanded={annotationOpen}
            className="inline-flex items-center gap-1.5 font-hand text-base sm:text-[1.08rem] text-[#6E2133] hover:text-[#4D1422] underline decoration-[#9A743B]/55 underline-offset-4 transition-colors cursor-pointer"
          >
            <span>“Why this frame?” — a small note in the margin</span>
          </button>

          <AnimatePresence initial={false}>
            {annotationOpen && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className="mt-2 rounded-lg border border-[#9A743B]/38 bg-[#FAF3E6] px-3.5 py-2.5 text-left shadow-[0_8px_22px_-12px_rgba(32,12,18,0.35)]"
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <p className="text-[10px] tracking-[0.18em] uppercase text-[#6E2133] font-medium">
                    First Frame Note
                  </p>
                  <button
                    type="button"
                    onClick={() => setAnnotationOpen(false)}
                    aria-label="Close archival note"
                    className="text-[#5C4338] hover:text-[#26181A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="font-hand text-base text-[#362321] leading-snug">
                  Taken on 10 September 2026 during our IKEA industrial visit — two REVA students
                  in our college uniforms, sitting together for the very first photograph we ever
                  took together.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </figure>

      {/* Step 5: Exact Verbatim Editable Narrative Paragraphs */}
      <div className="w-full max-w-[390px] pt-1">
        {editing ? (
          <div className="space-y-2 rounded-lg border border-[#9A743B]/45 bg-[#FDF8EE] p-3">
            <label
              htmlFor="first-frame-narrative-editor"
              className="block text-[10px] tracking-[0.18em] uppercase text-[#6E2133]"
            >
              Edit The First Frame Writing
            </label>
            <textarea
              id="first-frame-narrative-editor"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={8}
              className="w-full rounded border border-[#9A743B]/40 bg-[#FFFDF8] px-2.5 py-2 font-serif text-[13px] leading-relaxed text-[#2A191B] focus:outline-none focus:border-[#6E2133]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setDraft(DEFAULT_FIRST_FRAME_NARRATIVE)}
                className="inline-flex items-center gap-1 text-[10px] tracking-[0.14em] uppercase text-[#7A5E42] hover:text-[#6E2133] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Restore original</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(narrative);
                    setEditing(false);
                  }}
                  className="px-2.5 py-1 rounded border border-[#9A743B]/40 text-[#593F35] text-[10px] tracking-[0.14em] uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cleaned = draft.trim() || DEFAULT_FIRST_FRAME_NARRATIVE;
                    onSaveNarrative(cleaned);
                    setEditing(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#6E2133] text-[#FAF3E6] text-[10px] tracking-[0.14em] uppercase cursor-pointer"
                >
                  <Check className="w-3 h-3" aria-hidden="true" />
                  <span>Save</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-center sm:text-left">
            {paragraphs.map((para, idx) => {
              const isDateLine = para === '10 September 2026.';
              const isClosingLine = idx === paragraphs.length - 1;
              return (
                <motion.p
                  key={`${idx}-${para.slice(0, 12)}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.36,
                    delay: reducedMotion ? 0 : 0.72 + idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={
                    isDateLine
                      ? 'font-display text-[13px] tracking-[0.12em] uppercase text-[#6E2133] font-medium'
                      : isClosingLine
                        ? 'font-hand text-[1.12rem] text-[#6E2133] leading-snug pt-0.5'
                        : 'font-serif text-[12.5px] sm:text-[13px] leading-[1.58] text-[#352122]'
                  }
                >
                  {para}
                </motion.p>
              );
            })}

            <div className="pt-0.5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setDraft(narrative);
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1 text-[10px] tracking-[0.15em] uppercase text-[#8A673B] hover:text-[#6E2133] transition-colors cursor-pointer"
              >
                <Feather className="w-3 h-3" aria-hidden="true" />
                <span>Edit writing</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Steps 6 & 7: Interactive Unfolding Peony, Single Meaningful Wax Seal & Continue Button */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: reducedMotion ? 0 : 1.08, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[390px] pt-2 border-t border-[#9A743B]/22 flex items-center justify-between gap-2"
      >
        {/* Interactive Element 4: Tiny Unfolding Peony */}
        <motion.button
          type="button"
          onClick={() => setPeonyPulseCount((c) => c + 1)}
          whileHover={reducedMotion ? undefined : { scale: 1.12, rotate: -6 }}
          whileTap={reducedMotion ? undefined : { scale: 0.94, rotate: 6 }}
          animate={
            reducedMotion || peonyPulseCount === 0
              ? undefined
              : { scale: [1, 1.16, 1], rotate: [0, -8, 4, 0] }
          }
          key={`peony-${peonyPulseCount}`}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Pressed peony ornament — click to gently bloom"
          title="Pressed peony"
          className="p-1 rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A743B] shrink-0"
        >
          <BloomingPeonySvg
            tone="blush"
            size={44}
            animateBloom={!reducedMotion && peonyPulseCount === 0}
            bloomDelay={1.05}
          />
        </motion.button>

        {/* Interactive Element 5: Single Meaningful Wax Seal */}
        <InteractiveWaxSeal
          tone="burgundy"
          monogram="I·S"
          size="sm"
          hiddenNote={{
            label: 'Wax Seal',
            text: 'The first frame, of many.',
          }}
        />

        {/* Interactive Element 6: Continue to IKEA Story */}
        <button
          type="button"
          onClick={onContinueToStory}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#6E2133]/45 bg-[#6E2133]/10 hover:bg-[#6E2133] text-[#6E2133] hover:text-[#FAF3E6] transition-colors text-[10px] tracking-[0.14em] uppercase font-medium whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>IKEA Story</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </motion.div>
    </motion.div>
  );
}
