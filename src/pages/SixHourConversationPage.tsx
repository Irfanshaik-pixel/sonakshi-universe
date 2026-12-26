import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, Clock, Moon } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import { NightClockSvg } from '../components/chapters/ChapterArtwork';
import {
  EditorialPhoto,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { MemoryKeepsakeBar } from '../components/keepsake/MemoryKeepsakeBar';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

const NIGHT_HOURS = [
  { hour: 0, label: '12:00 AM', note: 'Still talking like the night had just started.' },
  { hour: 2, label: '02:00 AM', note: 'Random stories spilling into each other without watching the time.' },
  { hour: 4, label: '04:00 AM', note: 'The quietest part of the night, and neither of us hung up.' },
  { hour: 6, label: '06:00 AM', note: 'Morning arrived before either of us realised six hours had gone by.' },
];

export function SixHourConversationPage() {
  const { universeProfile, mediaItems } = useUniverse();
  const reducedMotion = Boolean(useReducedMotion());
  const [selectedHourIdx, setSelectedHourIdx] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    markChapterPathVisited('/how-it-started/six-hour-conversation');
  }, []);

  const memSixHours = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-six-hours');

  const nightPhotos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'image' &&
          (m.subSlot === 'night_hero' ||
            m.category === 'sonakshi_irfan' ||
            m.relatedChapter === 'chapter_01') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const slides: LightboxSlide[] = nightPhotos.map((m) => ({
    url: m.url,
    title: m.title,
    caption: m.caption,
    dateLabel: m.dateLabel,
    location: m.location,
  }));

  const currentMark = NIGHT_HOURS[selectedHourIdx] ?? NIGHT_HOURS[0];

  const selectHour = useCallback(
    (idx: number) => {
      if (idx === selectedHourIdx || idx < 0 || idx >= NIGHT_HOURS.length) return;
      setSlideDirection(idx > selectedHourIdx ? 1 : -1);
      setSelectedHourIdx(idx);
    },
    [selectedHourIdx]
  );

  const goNextHour = useCallback(() => {
    if (selectedHourIdx >= NIGHT_HOURS.length - 1) return;
    setSlideDirection(1);
    setSelectedHourIdx((prev) => Math.min(NIGHT_HOURS.length - 1, prev + 1));
  }, [selectedHourIdx]);

  const goPrevHour = useCallback(() => {
    if (selectedHourIdx <= 0) return;
    setSlideDirection(-1);
    setSelectedHourIdx((prev) => Math.max(0, prev - 1));
  }, [selectedHourIdx]);

  const hourSwipe = useSwipeGesture({
    enabled: true,
    canGoNext: selectedHourIdx < NIGHT_HOURS.length - 1,
    canGoPrev: selectedHourIdx > 0,
    onNext: goNextHour,
    onPrev: goPrevHour,
    maxOffset: 120,
  });

  return (
    <main
      className="min-h-screen relative overflow-x-clip"
      style={{
        background:
          'linear-gradient(170deg, #0B1126 0%, #16183A 52%, #1D122C 100%)',
      }}
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-10 relative z-10 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/how-it-started"
            className="min-h-[44px] inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#E6C79C] hover:text-[#F5E4C8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to How It Started</span>
          </Link>

          <span className="text-[11px] tracking-[0.2em] uppercase text-[#B8D8EE]/80">
            How It Started · Memory 02
          </span>
        </div>

        <header className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#B8D8EE]">
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Midnight Until Morning</span>
            </div>

            <h1 className="font-display text-4xl sm:text-6xl text-[#F7F1EB] leading-[1.06] text-balance">
              {memSixHours?.title || 'That Six-Hour Conversation'}
            </h1>

            {memSixHours?.handwrittenCaption && (
              <p className="font-hand text-2xl sm:text-3xl text-[#E6C79C]">
                “{memSixHours.handwrittenCaption}”
              </p>
            )}

            <p className="text-base sm:text-lg text-[#D1C6DC] leading-relaxed">
              {memSixHours?.story ||
                "We talked about so many random things I can't even list them now — just six hours passing before either of us noticed."}
            </p>
          </div>

          <div
            className="lg:col-span-5 flex flex-col items-center gap-5 rounded-3xl border border-[#B8D8EE]/20 bg-[#0D132B]/85 p-6 sm:p-8 shadow-2xl overflow-hidden touch-pan-y select-none"
            {...hourSwipe.handlers}
          >
            <NightClockSvg active={selectedHourIdx > 0} />

            <div
              role="tablist"
              aria-label="Hours of the six-hour call"
              className="grid grid-cols-4 gap-1.5 w-full"
            >
              {NIGHT_HOURS.map((mark, idx) => {
                const active = idx === selectedHourIdx;
                return (
                  <button
                    key={mark.label}
                    type="button"
                    role="tab"
                    id={`night-tab-${idx}`}
                    aria-controls="night-hour-panel"
                    aria-selected={active}
                    onClick={() => selectHour(idx)}
                    className={`min-h-[44px] rounded-lg text-[11px] font-mono transition-colors cursor-pointer border ${
                      active
                        ? 'bg-[#E6C79C] text-[#110A18] border-[#E6C79C] font-semibold'
                        : 'bg-black/25 text-[#C4B7CE] border-white/12 hover:border-[#E6C79C]/50'
                    }`}
                  >
                    {mark.label.replace(':00 ', '')}
                  </button>
                );
              })}
            </div>

            <div
              id="night-hour-panel"
              role="tabpanel"
              aria-labelledby={`night-tab-${selectedHourIdx}`}
              className="w-full overflow-hidden"
            >
              <div
                style={{
                  transform: `translate3d(${hourSwipe.dragOffset}px, 0, 0)`,
                  opacity: hourSwipe.isSwiping
                    ? Math.max(0.7, 1 - Math.abs(hourSwipe.dragOffset) / 360)
                    : 1,
                  transition: hourSwipe.isSwiping
                    ? 'none'
                    : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out',
                }}
              >
                <AnimatePresence mode="wait" custom={slideDirection}>
                  <motion.div
                    key={currentMark.label}
                    custom={slideDirection}
                    variants={{
                      enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 24 }),
                      center: { opacity: 1, x: 0 },
                      exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -24 }),
                    }}
                    initial={reducedMotion ? false : 'enter'}
                    animate="center"
                    exit={reducedMotion ? undefined : 'exit'}
                    transition={{ duration: reducedMotion ? 0 : 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="text-center space-y-1"
                  >
                    <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] uppercase text-[#E6C79C]">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{currentMark.label}</span>
                    </p>
                    <p className="text-xs sm:text-sm text-[#C4B7CE] leading-relaxed">
                      {currentMark.note}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {nightPhotos.length > 0 && (
          <section aria-labelledby="six-hour-photos-heading" className="space-y-5">
            <div className="border-b border-white/10 pb-3">
              <p className="text-xs tracking-[0.2em] uppercase text-[#B8D8EE]">Kept Frames</p>
              <h2
                id="six-hour-photos-heading"
                className="font-display text-3xl text-[#F7F1EB] mt-1"
              >
                Photos From Our Archive
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {nightPhotos.slice(0, 6).map((photo, idx) => (
                <EditorialPhoto
                  key={photo.id}
                  src={photo.url}
                  alt={photo.title}
                  caption={photo.caption}
                  dateLabel={photo.dateLabel}
                  location={photo.location}
                  aspectRatio={photo.aspectRatio || 'portrait'}
                  onOpenLightbox={() => setLightboxIdx(idx)}
                />
              ))}
            </div>
          </section>
        )}

        <section
          aria-label="Save this memory"
          className="rounded-2xl border border-[#B8D8EE]/20 bg-black/24 px-5 py-4"
        >
          <MemoryKeepsakeBar
            memoryId="six-hour-conversation"
            label="That Six-Hour Conversation"
          />
        </section>
      </div>

      <ChapterFooterPager
        currentPath="/how-it-started/six-hour-conversation"
        accentHex="#B8D8EE"
      />

      {lightboxIdx !== null && slides.length > 0 && (
        <MediaLightboxModal
          slides={slides}
          initialIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </main>
  );
}
