import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Expand, Film, Heart } from 'lucide-react';
import {
  FIRST_DATE_COVER_PHOTO,
  FIRST_DATE_LIGHTBOX_SLIDES,
  FIRST_DATE_STOPS,
  FIRST_DATE_YOUTUBE_ID,
  getLightboxSlideIndexForStop,
} from '../../../data/firstDateJourney';
import type { LightboxSlide } from '../../media/EditorialMedia';
import { SarjapurYouTubePlayer } from '../SarjapurYouTubePlayer';
import { AnimatedCoverEnvelope } from './AnimatedCoverEnvelope';
import { BengaluruDateMap } from './BengaluruDateMap';
import {
  DelicateButterflySvg,
  DestinationStickerSvg,
  VintageCameraDoodleSvg,
  VintagePeonyCornerSvg,
  VintagePostageStampSvg,
  VintageWaxSealSvg,
} from './ScrapbookStickers';

export interface FirstDateJourneyFolioProps {
  active: boolean;
  pauseSignal: number;
  onOpenLightbox: (slides: LightboxSlide[], index: number) => void;
  onVideoPlaybackChange?: (playing: boolean) => void;
  /** Optional anchor id so the book spread can scroll smoothly to the interactive map */
  mapSectionId?: string;
}

/**
 * Complete handcrafted 26 October Interactive Travel Diary Folio for Chapter VII — Our First Date.
 * Styled to match the website's deep burgundy, dusty rose, blush, warm parchment, and muted brown identity.
 */
export function FirstDateJourneyFolio({
  active,
  pauseSignal,
  onOpenLightbox,
  onVideoPlaybackChange,
  mapSectionId = 'first-date-route-map',
}: FirstDateJourneyFolioProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [keepsakeFolded, setKeepsakeFolded] = useState(false);

  return (
    <section
      aria-label="Chapter VII — 26 October Our First Date Interactive Travel Diary"
      className="relative w-full mt-6 rounded-[14px] p-[8px] sm:p-[11px] bg-gradient-to-b from-[#541424] via-[#3B0C18] to-[#260710] border border-[#C9A462]/42 shadow-[0_30px_72px_-20px_rgba(0,0,0,0.9)]"
      data-no-page-drag="true"
    >
      {/* Inner Warm Parchment Scrapbook Folio Surface */}
      <div className="relative rounded-[8px] paper-grain-surface bg-gradient-to-br from-[#FBF4E5] via-[#F4E7CF] to-[#EBDCBF] text-[#2C1919] px-4 py-7 sm:px-8 sm:py-10 lg:px-11 lg:py-12 overflow-hidden space-y-12 sm:space-y-16">
        {/* Subtle Antique Double Border Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[5px] border border-[#9A744B]/32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[17px] sm:inset-[21px] rounded-[4px] border border-dashed border-[#9A744B]/22"
        />

        {/* Delicate Corner Botanical Peony Accents */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 -left-2 opacity-85 hidden sm:block"
        >
          <VintagePeonyCornerSvg className="w-20 h-20" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 -right-2 rotate-180 opacity-80 hidden sm:block"
        >
          <VintagePeonyCornerSvg className="w-20 h-20" />
        </div>

        {/* ====================================================================
            SECTION 1 — OPENING: OUR LITTLE ADVENTURE ♡ + ANIMATED COVER ENVELOPE
           ==================================================================== */}
        <header className="relative z-10 max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2.5">
            <div className="inline-flex items-center justify-center gap-2.5 text-[11px] tracking-[0.24em] uppercase text-[#7A2337] font-medium">
              <span>Chapter VII</span>
              <span aria-hidden="true">·</span>
              <span>26 October</span>
              <span aria-hidden="true">·</span>
              <span>Bengaluru</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl text-[#4E1422] leading-[1.08] text-balance">
              Our Little Adventure ♡
            </h2>

            <p className="font-display italic text-lg sm:text-xl text-[#6E3E3B] max-w-xl mx-auto">
              A day that became one of our favourite memories.
            </p>
          </div>

          {/* Two-Column Vintage Scrapbook Opening: Unfolding Wax-Sealed Cover Letter + Tilted Cover Mirror Selfie */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 sm:gap-9 items-center">
            {/* Left: Background-Removed Animated Burgundy Wax-Sealed Cover Letter */}
            <div className="flex flex-col items-center justify-center space-y-3 px-2">
              <AnimatedCoverEnvelope
                onInspectFullPhoto={() => onOpenLightbox(FIRST_DATE_LIGHTBOX_SLIDES, 3)}
              />
            </div>

            {/* Right: Tilted Vintage Instant-Film Cover Mirror Selfie */}
            <div className="relative flex flex-col items-center justify-center px-2">
              {/* Subtle floating peony & tiny butterfly accent */}
              {!reducedMotion && (
                <motion.div
                  aria-hidden="true"
                  animate={{ y: [-3, 4, -3], rotate: [-4, 5, -4] }}
                  transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="pointer-events-none absolute -top-4 right-3 sm:right-6 z-20 opacity-90"
                >
                  <DelicateButterflySvg className="w-8 h-7" />
                </motion.div>
              )}

              <motion.figure
                initial={reducedMotion ? false : { opacity: 0, y: 14, rotate: -2.2 }}
                whileInView={{ opacity: 1, y: 0, rotate: -1.4 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="relative max-w-[360px] w-full"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(FIRST_DATE_LIGHTBOX_SLIDES, 0)}
                  aria-label="Open our 26 October mall mirror selfie full screen"
                  className="group relative w-full rounded-[4px] bg-[#FFFDF7] p-2.5 pb-10 border border-[#C9A882]/65 shadow-[0_18px_36px_-16px_rgba(44,12,20,0.48)] transition-transform duration-300 hover:scale-[1.015] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337]"
                >
                  {/* Delicate translucent vintage tape strip at top */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-5 bg-[#E6D1AE]/75 border border-[#C7AC82]/45 -rotate-2 shadow-xs"
                  />

                  <div className="relative w-full aspect-[4/3] overflow-hidden rounded-[2px] bg-[#211316]/10">
                    <img
                      src={FIRST_DATE_COVER_PHOTO.url}
                      alt={FIRST_DATE_COVER_PHOTO.alt}
                      referrerPolicy="no-referrer"
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-cover object-top block transition-transform duration-500 group-hover:scale-[1.025]"
                    />
                    <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#240D13]/82 border border-[#E4C285]/60 text-[#FAF0DE] flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>

                  {/* Handwritten Instant-Film Margin Annotation */}
                  <div className="absolute bottom-2 inset-x-3 flex items-center justify-between gap-2">
                    <span className="font-hand text-lg text-[#5B1D2C]">
                      26 October · our little adventure ♡
                    </span>
                    <Heart
                      className="w-3.5 h-3.5 text-[#8A233B] fill-[#8A233B]/35 shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              </motion.figure>
            </div>
          </div>
        </header>

        {/* Hairline Vintage Divider */}
        <div
          aria-hidden="true"
          className="relative z-10 flex items-center justify-center gap-3 max-w-lg mx-auto"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#9A744B]/45 to-transparent" />
          <VintageCameraDoodleSvg className="w-9 h-7 opacity-80" />
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#9A744B]/45 to-transparent" />
        </div>

        {/* ====================================================================
            SECTION 2 — MAIN ATTRACTION: INTERACTIVE ANIMATED BENGALURU ROUTE MAP
           ==================================================================== */}
        <section
          id={mapSectionId}
          aria-label="Interactive animated Bengaluru route map"
          className="relative z-10 scroll-mt-20"
        >
          <BengaluruDateMap active={active} onOpenLightbox={onOpenLightbox} />
        </section>

        {/* ====================================================================
            SECTION 3 — OUR 26 OCTOBER FILM (YOUTUBE EMBED: 36ZxECwLHsM)
           ==================================================================== */}
        <section
          aria-label="26 October Date Video"
          className="relative z-10 max-w-2xl mx-auto space-y-4 pt-2"
        >
          <div className="text-center space-y-1.5">
            <p className="inline-flex items-center justify-center gap-1.5 text-[11px] tracking-[0.22em] uppercase text-[#7A2337] font-medium">
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
              <span>26 October · Captured in Motion</span>
            </p>
            <h3 className="font-display text-2xl sm:text-3xl text-[#4E1422] leading-tight">
              Moments From Our First Date
            </h3>
            <p className="font-display italic text-sm sm:text-base text-[#6B483D]">
              Press play to relive the little clips from our day together.
            </p>
          </div>

          <div className="w-full max-w-[540px] mx-auto">
            <SarjapurYouTubePlayer
              videoId={FIRST_DATE_YOUTUBE_ID}
              title="Our First Date — 26 October"
              loadTier={active ? 'active' : 'nearby'}
              pauseSignal={pauseSignal}
              onPlaybackActiveChange={onVideoPlaybackChange}
            />
          </div>
        </section>

        {/* Hairline Vintage Divider */}
        <div
          aria-hidden="true"
          className="relative z-10 flex items-center justify-center gap-4 max-w-lg mx-auto"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#9A744B]/45 to-transparent" />
          <span className="font-hand text-lg text-[#7A2337]">every stop along the way</span>
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#9A744B]/45 to-transparent" />
        </div>

        {/* ====================================================================
            SECTION 4 — ALTERNATING SCRAPBOOK MEMORY POSTCARD TIMELINE
           ==================================================================== */}
        <section aria-label="Chronological memory postcard timeline" className="relative z-10 space-y-8">
          <div className="text-center space-y-1.5 max-w-xl mx-auto">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#7A2337] font-medium">
              Six Stops · One Unforgettable Loop
            </p>
            <h3 className="font-display text-2xl sm:text-4xl text-[#4E1422] leading-tight">
              Postcards From 26 October
            </h3>
            <p className="text-sm text-[#6B483D]">
              Tap any photograph to open the original memory full screen.
            </p>
          </div>

          <ol className="relative max-w-4xl mx-auto space-y-9 sm:space-y-12">
            {/* Subtle vertical stitched thread running down center on md+ */}
            <div
              aria-hidden="true"
              className="hidden md:block pointer-events-none absolute top-6 bottom-6 left-1/2 -translate-x-1/2 w-px border-l border-dashed border-[#9A6F52]/40"
            />

            {FIRST_DATE_STOPS.map((stop, idx) => {
              const photoFirst = idx % 2 === 0;
              const tiltClass = idx % 2 === 0 ? '-rotate-[0.9deg]' : 'rotate-[0.9deg]';
              return (
                <motion.li
                  key={`timeline-${stop.id}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="relative grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-9 items-center"
                >
                  {/* Center Chronological Stop Medallion on md+ */}
                  <div
                    aria-hidden="true"
                    className="hidden md:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#541524] border-2 border-[#FAF0DC] text-[#FAF0DE] font-serif text-xs font-semibold tabular-nums shadow-md"
                  >
                    {stop.stopNumber}
                  </div>

                  {/* Photograph Plate (Original Proportions Preserved + Clickable Lightbox) */}
                  <div
                    className={`flex justify-center ${
                      photoFirst ? 'md:order-1 md:pr-6' : 'md:order-2 md:pl-6'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onOpenLightbox(
                          FIRST_DATE_LIGHTBOX_SLIDES,
                          getLightboxSlideIndexForStop(stop.index)
                        )
                      }
                      aria-label={`Open full photograph for Stop ${stop.stopNumber}: ${stop.locationName}`}
                      className={`group relative w-full max-w-[360px] rounded-[5px] bg-[#FFFDF6] p-2.5 pb-4 border border-[#C6A27E]/65 shadow-[0_16px_32px_-16px_rgba(44,12,20,0.45)] transition-transform duration-300 hover:scale-[1.015] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337] ${tiltClass}`}
                    >
                      {/* Paper corner tape detail */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 w-14 h-4 bg-[#E5CFA9]/72 border border-[#C3A67B]/40"
                      />

                      <div className="relative w-full rounded-[3px] overflow-hidden bg-[#F3E5CB] flex items-center justify-center">
                        <img
                          src={stop.displayPhotoUrl ?? stop.photoUrl}
                          alt={stop.photoAlt}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className={`w-auto h-auto max-w-full object-contain block transition-transform duration-500 group-hover:scale-[1.02] ${
                            stop.photoAspect === 'envelope-cutout'
                              ? 'max-h-[220px] py-3 px-2 drop-shadow-[0_12px_18px_rgba(45,14,22,0.34)]'
                              : stop.photoAspect === 'portrait'
                                ? 'max-h-[280px]'
                                : 'max-h-[245px]'
                          }`}
                        />
                        <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#240D13]/82 border border-[#E4C285]/60 text-[#FAF0DE] flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                          <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                        </span>
                      </div>

                      <div className="mt-2.5 px-1 flex items-center justify-between gap-2 text-left">
                        <span className="font-hand text-base text-[#6E3540]">
                          {stop.handwrittenNote}
                        </span>
                        <DestinationStickerSvg
                          kind={stop.sticker}
                          className="w-8 h-8 shrink-0"
                        />
                      </div>
                    </button>
                  </div>

                  {/* Handwritten Postcard Story Note */}
                  <div
                    className={`${
                      photoFirst ? 'md:order-2 md:pl-7' : 'md:order-1 md:pr-7 md:text-right'
                    }`}
                  >
                    <div className="rounded-lg border border-[#B28B6B]/35 bg-[#FFF8EB]/85 p-5 sm:p-6 shadow-[0_10px_24px_-16px_rgba(48,15,24,0.35)] space-y-2.5">
                      <div
                        className={`flex items-center gap-3 ${
                          photoFirst ? 'justify-between' : 'justify-between md:flex-row-reverse'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <p className="text-[10.5px] tracking-[0.2em] uppercase text-[#8A4455] font-medium tabular-nums">
                            Stop {stop.stopNumber} · 26 October
                          </p>
                          <h4 className="font-display text-2xl text-[#4E1422] leading-snug">
                            {stop.locationName}
                          </h4>
                        </div>
                        <VintagePostageStampSvg
                          dateText="26 OCT"
                          subtitle={stop.stopNumber}
                          className="w-11 h-13 shrink-0 opacity-85"
                        />
                      </div>

                      <p className="text-xs text-[#735144] leading-relaxed">
                        {stop.addressOrSubtitle}
                      </p>

                      <p className="font-display italic text-lg text-[#4E1422] pt-1 leading-snug">
                        “{stop.caption}”
                      </p>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </section>

        {/* ====================================================================
            SECTION 5 — CLOSING: A DAY WORTH KEEPING
           ==================================================================== */}
        <footer className="relative z-10 max-w-2xl mx-auto pt-4">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-xl border border-[#9E7555]/45 bg-gradient-to-b from-[#FFF9EC] via-[#F6E8CE] to-[#ECD8B6] px-6 py-8 sm:px-10 sm:py-10 text-center shadow-[0_18px_38px_-18px_rgba(48,14,22,0.44)] overflow-hidden"
          >
            {/* Subtle folded-paper top triangle crease illusion */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 opacity-30"
              style={{
                background:
                  'linear-gradient(155deg, transparent 48%, rgba(122, 35, 55, 0.16) 50%, transparent 52%), linear-gradient(205deg, transparent 48%, rgba(122, 35, 55, 0.16) 50%, transparent 52%)',
              }}
            />

            <div className="relative z-10 flex flex-col items-center space-y-4">
              <motion.button
                type="button"
                onClick={() => setKeepsakeFolded((prev) => !prev)}
                animate={
                  reducedMotion
                    ? undefined
                    : {
                        scale: keepsakeFolded ? 0.96 : 1,
                        rotate: keepsakeFolded ? -4 : 0,
                      }
                }
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                aria-label="Toggle keepsake wax seal note"
                className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337] rounded-full"
              >
                <VintageWaxSealSvg className="w-12 h-12 drop-shadow-[0_6px_12px_rgba(64,14,26,0.35)]" />
              </motion.button>

              <p className="text-[11px] tracking-[0.24em] uppercase text-[#8A4455]">
                26 October · A Day Worth Keeping
              </p>

              <blockquote className="font-display text-2xl sm:text-3xl text-[#4E1422] leading-snug text-balance">
                Some days become memories.
                <br />
                This one became ours. ♡
              </blockquote>

              <motion.div
                initial={false}
                animate={{
                  opacity: keepsakeFolded ? 0.72 : 1,
                  scaleY: keepsakeFolded ? 0.92 : 1,
                }}
                transition={{ duration: 0.35 }}
                className="pt-2 border-t border-[#9A744B]/28 max-w-md space-y-1"
              >
                <p className="font-hand text-xl text-[#6E3540]">
                  {keepsakeFolded
                    ? 'Sealed gently inside our diary — tap the wax seal anytime.'
                    : 'REVA → Mystery Rooms → Nexus Mall → Leather Diary → Aquarium Paradise → REVA'}
                </p>
              </motion.div>
            </div>
          </motion.div>
        </footer>
      </div>
    </section>
  );
}
