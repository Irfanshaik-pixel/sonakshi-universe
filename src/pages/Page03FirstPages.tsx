import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpen, ChevronLeft, ChevronRight, Scissors, Sparkles } from 'lucide-react';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import { useUniverse } from '../context/UniverseContext';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import { CarnationSvg, LeatherDiaryCraftSvg } from '../components/chapters/ChapterArtwork';
import {
  EditorialPhoto,
  EditorialVideoPlayer,
  EmptyMediaSlot,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { MemoryKeepsakeBar } from '../components/keepsake/MemoryKeepsakeBar';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

type SpreadKey = 'first-date' | 'diary-craft' | 'truth-dare';

export function Page03FirstPages() {
  const { universeProfile, mediaItems } = useUniverse();
  const { hash } = useLocation();
  const reducedMotion = Boolean(useReducedMotion());
  const [coverOpen, setCoverOpen] = useState(true);
  const [spread, setSpread] = useState<SpreadKey>('first-date');
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [truthRevealed, setTruthRevealed] = useState(true);
  const [lightboxSlides, setLightboxSlides] = useState<LightboxSlide[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    markChapterPathVisited('/chapters/the-first-pages-we-made');
  }, []);

  useEffect(() => {
    if (hash === '#diary') {
      setCoverOpen(true);
      setSpread('diary-craft');
    } else if (hash === '#truth-dare') {
      setCoverOpen(true);
      setSpread('truth-dare');
    } else if (hash === '#first-date') {
      setCoverOpen(true);
      setSpread('first-date');
    }
  }, [hash]);

  const firstDateMedia = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          (m.category === 'first_date' || m.subSlot === 'first_date') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const diaryMedia = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          (m.category === 'diary_making' ||
            m.subSlot === 'diary_making' ||
            m.subSlot === 'diary_spread') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const sharedSnapshots = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'image' &&
          (m.relatedChapter === 'chapter_03' || m.category === 'sonakshi_irfan') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const openLightbox = (items: typeof firstDateMedia, idx: number) => {
    const imgs = items
      .filter((m) => m.mediaType === 'image')
      .map((m) => ({
        url: m.url,
        title: m.title,
        caption: m.caption,
        dateLabel: m.dateLabel,
        location: m.location,
      }));
    if (imgs.length === 0) return;
    setLightboxSlides(imgs);
    setLightboxIdx(Math.min(idx, imgs.length - 1));
  };

  const memFirstDate = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-first-date');
  const memDiary = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-diary');
  const memTruth = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-truth-dare');

  const spreadOrder: SpreadKey[] = ['first-date', 'diary-craft', 'truth-dare'];
  const currentSpreadIndex = spreadOrder.indexOf(spread);

  const selectSpread = useCallback(
    (nextSpread: SpreadKey) => {
      const nextIdx = spreadOrder.indexOf(nextSpread);
      if (nextIdx === -1 || nextIdx === currentSpreadIndex) return;
      setSlideDirection(nextIdx > currentSpreadIndex ? 1 : -1);
      setSpread(nextSpread);
    },
    [currentSpreadIndex]
  );

  const goNextSpread = useCallback(() => {
    if (currentSpreadIndex >= spreadOrder.length - 1) return;
    setSlideDirection(1);
    setSpread(spreadOrder[currentSpreadIndex + 1]);
  }, [currentSpreadIndex]);

  const goPrevSpread = useCallback(() => {
    if (currentSpreadIndex <= 0) return;
    setSlideDirection(-1);
    setSpread(spreadOrder[currentSpreadIndex - 1]);
  }, [currentSpreadIndex]);

  const spreadSwipe = useSwipeGesture({
    enabled: coverOpen,
    canGoNext: currentSpreadIndex < spreadOrder.length - 1,
    canGoPrev: currentSpreadIndex > 0,
    onNext: goNextSpread,
    onPrev: goPrevSpread,
  });

  return (
    <main
      className="min-h-screen relative overflow-x-clip"
      style={{
        background:
          'linear-gradient(170deg, #271612 0%, #1C100E 52%, #130B14 100%)',
      }}
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 pb-10 relative z-10 space-y-12">
        <header className="space-y-4 max-w-3xl">
          <p className="text-xs tracking-[0.22em] uppercase text-[#E6C79C]">
            03 · First Date & Leather Diary
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F7F1EB] leading-[1.06] text-balance">
            Our First Date and That Diary
          </h1>
          <p className="text-base sm:text-lg text-[#D7C7BA] leading-relaxed">
            I still remember making that diary with you on our first date. I helped you cut the
            leather and showed you how to put it together. It might seem like a small thing, but I
            genuinely enjoyed that day. We actually got to make something together, and that's what
            makes it a memory worth keeping.
          </p>
        </header>

        <section id="first-date" aria-label="Handmade leather diary" className="scroll-mt-24">
          <span id="diary" className="sr-only" aria-hidden="true" />
          {!coverOpen ? (
            <motion.div
              initial={{ opacity: 0.6, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-xl mx-auto rounded-3xl bg-gradient-to-br from-[#5D3628] via-[#48281D] to-[#341C14] border border-[#E6C79C]/45 p-8 sm:p-12 text-center shadow-2xl space-y-6 relative"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-4 rounded-2xl border border-dashed border-[#E6C79C]/45"
              />
              <div className="relative z-10 flex justify-center">
                <LeatherDiaryCraftSvg stitched />
              </div>
              <div className="relative z-10 space-y-2">
                <p className="text-xs tracking-[0.2em] uppercase text-[#E6C79C]">
                  The Leather Diary
                </p>
                <h2 className="font-display text-3xl sm:text-4xl text-[#FAF0DE]">
                  The One We Made Together
                </h2>
                <p className="text-sm text-[#DFCBBB]">
                  Open the cover to see the photos and how the day went.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCoverOpen(true)}
                className="relative z-10 min-h-[44px] inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E6C79C] text-[#241410] font-medium text-xs tracking-[0.14em] uppercase hover:bg-[#F2D7B2] transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Open Cover</span>
              </button>
            </motion.div>
          ) : (
            <div className="rounded-3xl border border-[#E6C79C]/35 bg-[#3A2119] p-3 sm:p-5 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 px-2">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { key: 'first-date' as const, label: '01 · Our First Date' },
                    { key: 'diary-craft' as const, label: '02 · Making That Diary' },
                    { key: 'truth-dare' as const, label: '03 · Truth or Dare' },
                  ].map((tab) => {
                    const active = spread === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => selectSpread(tab.key)}
                        className={`min-h-[44px] px-4 py-2 rounded-lg text-xs tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FAF0DE] text-[#2B1712] font-semibold'
                            : 'bg-black/25 text-[#DFCBBB] hover:text-[#FAF0DE] border border-[#E6C79C]/20'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setCoverOpen(false)}
                  className="min-h-[44px] inline-flex items-center text-xs text-[#E6C79C]/85 hover:text-[#FAF0DE] underline-offset-4 hover:underline cursor-pointer px-2 py-1"
                >
                  Close Cover
                </button>
              </div>

              <div className="overflow-hidden rounded-2xl touch-pan-y" {...spreadSwipe.handlers}>
                <div
                  style={{
                    transform: `translate3d(${spreadSwipe.dragOffset}px, 0, 0)`,
                    opacity: spreadSwipe.isSwiping
                      ? Math.max(0.82, 1 - Math.abs(spreadSwipe.dragOffset) / 680)
                      : 1,
                    transition: spreadSwipe.isSwiping
                      ? 'none'
                      : 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out',
                  }}
                >
                  <AnimatePresence mode="wait" custom={slideDirection}>
                    <motion.div
                      key={spread}
                      custom={slideDirection}
                      variants={{
                        enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 32 }),
                        center: { opacity: 1, x: 0 },
                        exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -32 }),
                      }}
                      initial={reducedMotion ? false : 'enter'}
                      animate="center"
                      exit={reducedMotion ? undefined : 'exit'}
                      transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="rounded-2xl bg-[#FAF0DE] text-[#2B1813] paper-grain-surface p-6 sm:p-10 shadow-inner border border-[#D4B896] space-y-8 relative overflow-hidden"
                    >
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-transparent via-[#8C6447]/15 to-transparent"
                />

                {spread === 'first-date' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-5 space-y-5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] tracking-[0.18em] uppercase text-[#7E4C37]">
                          First Date
                        </span>
                        <CarnationSvg tone="blush" size={44} />
                      </div>
                      <h2 className="font-display text-3xl sm:text-4xl text-[#271410]">
                        {memFirstDate?.title || 'Our First Date'}
                      </h2>
                      <p className="font-hand text-2xl text-[#8A4E3B]">
                        “{memFirstDate?.handwrittenCaption || 'the day we made that diary'}”
                      </p>
                      <p className="text-sm sm:text-base text-[#4A2E25] leading-relaxed">
                        {memFirstDate?.story}
                      </p>
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                      {firstDateMedia.filter((m) => m.mediaType === 'image').length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {firstDateMedia
                            .filter((m) => m.mediaType === 'image')
                            .map((photo, idx) => (
                              <EditorialPhoto
                                key={photo.id}
                                src={photo.url}
                                alt={photo.title}
                                caption={photo.caption}
                                dateLabel={photo.dateLabel}
                                location={photo.location}
                                aspectRatio={photo.aspectRatio || 'portrait'}
                                onOpenLightbox={() => openLightbox(firstDateMedia, idx)}
                              />
                            ))}
                        </div>
                      ) : (
                        <EmptyMediaSlot
                          title="First-Date Photos"
                          description="No first-date photos added yet."
                          aspectClass="aspect-[16/10]"
                        />
                      )}

                      {firstDateMedia
                        .filter((m) => m.mediaType === 'video')
                        .map((vid) => (
                          <EditorialVideoPlayer
                            key={vid.id}
                            src={vid.url}
                            poster={vid.thumbnailUrl}
                            title={vid.title}
                            caption={vid.caption}
                            dateLabel={vid.dateLabel}
                          />
                        ))}
                    </div>
                  </div>
                )}

                {spread === 'diary-craft' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-5 space-y-5">
                      <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[#7E4C37]">
                        <Scissors className="w-3.5 h-3.5" />
                        <span>Making the Diary</span>
                      </div>
                      <h2 className="font-display text-3xl sm:text-4xl text-[#271410]">
                        {memDiary?.title || 'Making That Leather Diary'}
                      </h2>
                      <p className="font-hand text-2xl text-[#8A4E3B]">
                        “{memDiary?.handwrittenCaption || 'cutting leather and putting the pages together'}”
                      </p>
                      <p className="text-sm sm:text-base text-[#4A2E25] leading-relaxed">
                        {memDiary?.story}
                      </p>
                      <div className="rounded-xl border border-[#8C6447]/25 bg-[#F2E2C7] p-4 space-y-2 text-xs text-[#4A2E25]">
                        <p className="uppercase tracking-[0.14em] text-[#7E4C37] font-medium">
                          What We Made
                        </p>
                        <p>Cutting the leather cover, lining up the pages, and stitching it together side by side.</p>
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                      {diaryMedia.filter((m) => m.mediaType === 'image').length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {diaryMedia
                            .filter((m) => m.mediaType === 'image')
                            .map((photo, idx) => (
                              <EditorialPhoto
                                key={photo.id}
                                src={photo.url}
                                alt={photo.title}
                                caption={photo.caption}
                                dateLabel={photo.dateLabel}
                                location={photo.location}
                                aspectRatio={photo.aspectRatio || 'landscape'}
                                onOpenLightbox={() => openLightbox(diaryMedia, idx)}
                              />
                            ))}
                        </div>
                      ) : (
                        <EmptyMediaSlot
                          title="Diary-Making Photos"
                          description="No diary-making photos added yet."
                          aspectClass="aspect-[16/10]"
                        />
                      )}

                      {diaryMedia
                        .filter((m) => m.mediaType === 'video')
                        .map((vid) => (
                          <EditorialVideoPlayer
                            key={vid.id}
                            src={vid.url}
                            poster={vid.thumbnailUrl}
                            title={vid.title}
                            caption={vid.caption}
                            dateLabel={vid.dateLabel}
                          />
                        ))}
                    </div>
                  </div>
                )}

                {spread === 'truth-dare' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-6 space-y-5">
                      <div className="inline-flex items-center gap-2 text-[11px] tracking-[0.18em] uppercase text-[#7E4C37]">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Truth or Dare</span>
                      </div>
                      <h2 className="font-display text-3xl sm:text-4xl text-[#271410]">
                        {memTruth?.title || 'That Truth-or-Dare Game'}
                      </h2>

                      <div className="rounded-2xl border border-[#8C6447]/30 bg-[#F2E3CA] p-5 space-y-3">
                        <p className="text-xs tracking-[0.15em] uppercase text-[#7E4C37]">
                          How It Came Out
                        </p>
                        {truthRevealed ? (
                          <p className="text-sm sm:text-base text-[#3D251D] leading-relaxed">
                            {memTruth?.story}
                          </p>
                        ) : (
                          <p className="text-sm italic text-[#6D4B3E]">
                            Tap below to read it again.
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => setTruthRevealed((p) => !p)}
                          className="text-xs font-medium tracking-[0.14em] uppercase text-[#7E4C37] underline underline-offset-4 cursor-pointer"
                        >
                          {truthRevealed ? 'Hide' : 'Show'}
                        </button>
                      </div>

                      <p className="text-sm sm:text-base text-[#4A2E25] leading-relaxed">
                        Funny how one simple question during a game with friends ended up leading to
                        making a diary together on a first date.
                      </p>
                    </div>

                    <div className="lg:col-span-6 space-y-4">
                      {sharedSnapshots.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {sharedSnapshots.slice(0, 4).map((photo, idx) => (
                            <EditorialPhoto
                              key={photo.id}
                              src={photo.url}
                              alt={photo.title}
                              caption={photo.caption}
                              dateLabel={photo.dateLabel}
                              location={photo.location}
                              aspectRatio={photo.aspectRatio || 'portrait'}
                              onOpenLightbox={() => openLightbox(sharedSnapshots, idx)}
                            />
                          ))}
                        </div>
                      ) : (
                        <EmptyMediaSlot
                          title="Photos Together"
                          description="No photos added here yet."
                          aspectClass="aspect-[4/3]"
                        />
                      )}
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-[#8C6447]/20 flex items-center justify-between gap-4 text-xs text-[#6B4638]">
                  <button
                    type="button"
                    disabled={currentSpreadIndex === 0}
                    onClick={goPrevSpread}
                    className="min-h-[44px] px-2 inline-flex items-center gap-1.5 font-medium disabled:opacity-35 cursor-pointer disabled:cursor-default"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>
                  <span className="tracking-[0.16em] uppercase tabular-nums text-center">
                    {currentSpreadIndex + 1} of {spreadOrder.length}
                  </span>
                  <button
                    type="button"
                    disabled={currentSpreadIndex === spreadOrder.length - 1}
                    onClick={goNextSpread}
                    className="min-h-[44px] px-2 inline-flex items-center gap-1.5 font-medium disabled:opacity-35 cursor-pointer disabled:cursor-default"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}
        </section>

        <section
          aria-label="Save this chapter"
          className="rounded-2xl border border-[#E6C79C]/22 bg-black/24 px-5 py-4"
        >
          <MemoryKeepsakeBar
            memoryId="chapter_03"
            label="Chapter III: Our First Date and That Diary"
          />
        </section>
      </div>

      <ChapterFooterPager
        currentPath="/chapters/the-first-pages-we-made"
        accentHex="#E6C79C"
      />

      {lightboxIdx !== null && lightboxSlides.length > 0 && (
        <MediaLightboxModal
          slides={lightboxSlides}
          initialIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </main>
  );
}
