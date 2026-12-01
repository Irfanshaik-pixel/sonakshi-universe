import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Clock, Moon, Plus, Sun } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import type { MediaCategory, RelatedChapter } from '../types/archive';
import {
  EditorialPhoto,
  EditorialVideoPlayer,
  EmptyMediaSlot,
  MediaCarousel,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

const HOUR_STAGES = [
  {
    hour: '12:00 AM',
    label: 'Hour 01 · Started talking',
    skyFrom: '#060A1C',
    skyVia: '#0D1332',
    skyTo: '#16112C',
    horizonGlow: 'rgba(184, 216, 238, 0.08)',
    moonOpacity: 1,
    sunOpacity: 0,
    note: 'It started like any normal conversation, with zero plan to stay up late.',
  },
  {
    hour: '01:00 AM',
    label: 'Hour 02 · Still going',
    skyFrom: '#070C20',
    skyVia: '#111639',
    skyTo: '#1B1333',
    horizonGlow: 'rgba(203, 182, 232, 0.12)',
    moonOpacity: 0.92,
    sunOpacity: 0,
    note: 'An hour went by without either of us wrapping it up.',
  },
  {
    hour: '02:00 AM',
    label: 'Hour 03 · Random topics',
    skyFrom: '#0A1026',
    skyVia: '#161A3E',
    skyTo: '#221638',
    horizonGlow: 'rgba(203, 182, 232, 0.18)',
    moonOpacity: 0.85,
    sunOpacity: 0.08,
    note: 'One random subject kept turning into another. Neither of us ran out of things to say.',
  },
  {
    hour: '03:00 AM',
    label: 'Hour 04 · Middle of the night',
    skyFrom: '#0E142D',
    skyVia: '#1D1B44',
    skyTo: '#2A183B',
    horizonGlow: 'rgba(242, 184, 198, 0.18)',
    moonOpacity: 0.7,
    sunOpacity: 0.18,
    note: 'Normally everyone is asleep by now, yet we were still wide awake talking.',
  },
  {
    hour: '04:00 AM',
    label: 'Hour 05 · Getting late',
    skyFrom: '#161938',
    skyVia: '#2A214A',
    skyTo: '#3D2244',
    horizonGlow: 'rgba(242, 184, 198, 0.28)',
    moonOpacity: 0.48,
    sunOpacity: 0.42,
    note: 'Four hours in and nobody was really checking the clock.',
  },
  {
    hour: '05:00 AM',
    label: 'Hour 06 · Morning soon',
    skyFrom: '#1F2042',
    skyVia: '#38294F',
    skyTo: '#59334B',
    horizonGlow: 'rgba(230, 199, 156, 0.36)',
    moonOpacity: 0.25,
    sunOpacity: 0.72,
    note: 'Six hours had somehow passed just like that — still talking until morning.',
  },
  {
    hour: '06:00 AM',
    label: 'Morning · Still remember this',
    skyFrom: '#2B2B52',
    skyVia: '#4C3658',
    skyTo: '#7E4E56',
    horizonGlow: 'rgba(230, 199, 156, 0.5)',
    moonOpacity: 0.1,
    sunOpacity: 1,
    note: "I can't even list half the topics anymore, only that talking to you that long felt completely natural.",
  },
];

export function Page01NightClock({
  onOpenMediaUpload,
}: {
  onOpenMediaUpload?: (preset: {
    chapter: RelatedChapter;
    category: MediaCategory;
    subSlot?: string;
  }) => void;
}) {
  const { universeProfile, mediaItems, isAdmin } = useUniverse();
  const reducedMotion = Boolean(useReducedMotion());
  const [stageIdx, setStageIdx] = useState(5);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    markChapterPathVisited('/chapters/the-night-that-forgot-the-clock');
  }, []);

  const stage = HOUR_STAGES[stageIdx] || HOUR_STAGES[0];
  const progressRatio = stageIdx / (HOUR_STAGES.length - 1);

  const chapterPhotos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'image' &&
          (m.relatedChapter === 'chapter_01' || m.category === 'sonakshi_irfan') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const chapterVideos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'video' &&
          (m.relatedChapter === 'chapter_01' || m.category === 'sonakshi_irfan') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const heroPhoto =
    chapterPhotos.find((m) => m.subSlot === 'night_hero' || m.subSlot === 'six_hours') ||
    chapterPhotos[0];

  const slides: LightboxSlide[] = chapterPhotos.map((m) => ({
    url: m.url,
    title: m.title,
    caption: m.caption,
    dateLabel: m.dateLabel,
    location: m.location,
  }));

  const sixHourStory =
    universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-six-hours')?.story ||
    "I honestly don't remember everything we spoke about that night. We talked about so many different things that I couldn't even list them now. All I remember is that we kept talking, and somehow six hours had passed. Neither of us seemed to run out of things to say. That's one conversation I won't forget.";

  return (
    <main
      className="min-h-screen relative overflow-hidden transition-colors duration-700"
      style={{
        background: `linear-gradient(180deg, ${stage.skyFrom} 0%, ${stage.skyVia} 54%, ${stage.skyTo} 100%)`,
      }}
    >
      {/* Horizon Morning Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 h-[42vh] transition-opacity duration-700"
        style={{
          background: `radial-gradient(ellipse 85% 90% at 50% 100%, ${stage.horizonGlow} 0%, transparent 72%)`,
        }}
      />

      {/* Quiet Night Stars */}
      <div className="pointer-events-none fixed inset-0 opacity-60" aria-hidden="true">
        {[
          { left: '10%', top: '18%', s: 2.5 },
          { left: '24%', top: '12%', s: 3 },
          { left: '42%', top: '20%', s: 2 },
          { left: '61%', top: '14%', s: 3 },
          { left: '78%', top: '22%', s: 2.5 },
          { left: '88%', top: '11%', s: 2 },
          { left: '16%', top: '38%', s: 2 },
          { left: '84%', top: '42%', s: 2.5 },
        ].map((star, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-[#FFF7DF]"
            style={{
              left: star.left,
              top: star.top,
              width: star.s,
              height: star.s,
              opacity: Math.max(0.15, stage.moonOpacity),
              boxShadow: '0 0 10px rgba(230, 199, 156, 0.6)',
            }}
          />
        ))}
      </div>

      <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 pb-10 relative z-10 space-y-14">
        {/* Header */}
        <header className="space-y-4 max-w-3xl">
          <p className="text-xs tracking-[0.22em] uppercase text-[#E6C79C]">
            01 · Midnight to Morning
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F7F1EB] leading-[1.06] text-balance">
            That Six-Hour Conversation
          </h1>
          <p className="text-base sm:text-lg text-[#C4B7CE] leading-relaxed">{sixHourStory}</p>
        </header>

        {/* Interactive Six-Hour Clock */}
        <section
          aria-label="Interactive six-hour clock"
          className="rounded-3xl border border-[#B8D8EE]/18 bg-[#0A1024]/75 backdrop-blur-md p-6 sm:p-10 shadow-2xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-56 h-56 sm:w-64 sm:h-64">
                <svg viewBox="0 0 220 220" className="w-full h-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="nightArc" x1="110" y1="22" x2="110" y2="198">
                      <stop offset="0%" stopColor="#B8D8EE" />
                      <stop offset="55%" stopColor="#F2B8C6" />
                      <stop offset="100%" stopColor="#E6C79C" />
                    </linearGradient>
                  </defs>

                  <circle
                    cx="110"
                    cy="110"
                    r="94"
                    fill="#090F22"
                    stroke="#E6C79C"
                    strokeOpacity="0.32"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="110"
                    cy="110"
                    r="78"
                    stroke="#CBB6E8"
                    strokeOpacity="0.16"
                    strokeDasharray="4 6"
                  />

                  <path
                    d="M110 28 A82 82 0 0 1 110 192"
                    stroke="#F7F1EB"
                    strokeOpacity="0.1"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <motion.path
                    d="M110 28 A82 82 0 0 1 110 192"
                    stroke="url(#nightArc)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                    initial={false}
                    animate={{ pathLength: Math.max(0.06, progressRatio) }}
                    transition={{ duration: reducedMotion ? 0.1 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />

                  {Array.from({ length: 12 }).map((_, i) => (
                    <line
                      key={i}
                      x1="110"
                      y1="20"
                      x2="110"
                      y2="27"
                      transform={`rotate(${i * 30} 110 110)`}
                      stroke={i <= 6 ? '#E6C79C' : '#C4B7CE'}
                      strokeOpacity={i <= 6 ? 0.75 : 0.25}
                      strokeWidth="1.6"
                    />
                  ))}

                  <motion.line
                    x1="110"
                    y1="110"
                    x2="110"
                    y2="42"
                    stroke="#FFF4DE"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    style={{ transformOrigin: '110px 110px' }}
                    animate={{ rotate: progressRatio * 180 }}
                    transition={{ duration: reducedMotion ? 0.1 : 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <circle cx="110" cy="110" r="6" fill="#E6C79C" />
                </svg>

                <div className="mt-3 text-center">
                  <p className="font-mono text-2xl text-[#F7F1EB] tabular-nums">{stage.hour}</p>
                  <p className="text-[11px] tracking-[0.18em] uppercase text-[#E6C79C]/90 mt-0.5">
                    {stage.label}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-3 text-xs tracking-[0.16em] uppercase text-[#B8D8EE]">
                {stage.sunOpacity > 0.35 ? (
                  <Sun className="w-4 h-4 text-[#E6C79C]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#B8D8EE]" />
                )}
                <span>Watch the hours go by</span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-black/25 p-5 sm:p-6 space-y-3">
                <p className="font-display italic text-2xl sm:text-3xl text-[#F7F1EB] leading-snug">
                  “{stage.note}”
                </p>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {HOUR_STAGES.map((item, idx) => {
                  const active = idx === stageIdx;
                  return (
                    <button
                      key={item.hour}
                      type="button"
                      onClick={() => setStageIdx(idx)}
                      className={`min-h-[44px] px-2 py-2 rounded-xl border text-xs font-mono tabular-nums transition-all cursor-pointer ${
                        active
                          ? 'bg-[#E6C79C] text-[#110A18] border-[#E6C79C] font-semibold shadow-lg'
                          : 'bg-[#101630]/80 text-[#C4B7CE] border-white/12 hover:border-[#E6C79C]/45 hover:text-[#F7F1EB]'
                      }`}
                    >
                      {item.hour.replace(':00 ', '')}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 pt-1">
                <Clock className="w-4 h-4 text-[#E6C79C] shrink-0" />
                <input
                  type="range"
                  min={0}
                  max={HOUR_STAGES.length - 1}
                  step={1}
                  value={stageIdx}
                  onChange={(e) => setStageIdx(Number(e.target.value))}
                  aria-label="Slide through midnight to 6 AM"
                  className="w-full accent-[#E6C79C] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Photographs */}
        <section aria-labelledby="night-gallery-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#B8D8EE]">Photos</p>
              <h2 id="night-gallery-heading" className="font-display text-3xl sm:text-4xl text-[#F7F1EB] mt-1">
                Us
              </h2>
            </div>
            {isAdmin && onOpenMediaUpload && (
              <button
                type="button"
                onClick={() =>
                  onOpenMediaUpload({
                    chapter: 'chapter_01',
                    category: 'sonakshi_irfan',
                    subSlot: 'night_hero',
                  })
                }
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E6C79C]/15 border border-[#E6C79C]/40 text-xs text-[#E6C79C] hover:bg-[#E6C79C]/25 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Photo</span>
              </button>
            )}
          </div>

          {heroPhoto ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7">
                  <EditorialPhoto
                    src={heroPhoto.url}
                    alt={heroPhoto.title}
                    caption={heroPhoto.caption}
                    dateLabel={heroPhoto.dateLabel}
                    location={heroPhoto.location}
                    aspectRatio={heroPhoto.aspectRatio || 'landscape'}
                    onOpenLightbox={() => setLightboxIdx(0)}
                  />
                </div>
                <div className="lg:col-span-5 space-y-4">
                  <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB]">
                    No Need to Force Anything
                  </h3>
                  <p className="text-sm sm:text-base text-[#C4B7CE] leading-relaxed">
                    You never made talking feel like work. Even six hours went by faster than most
                    ten-minute calls.
                  </p>
                </div>
              </div>

              {slides.length > 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {chapterPhotos.slice(1).map((photo, idx) => (
                    <EditorialPhoto
                      key={photo.id}
                      src={photo.url}
                      alt={photo.title}
                      caption={photo.caption}
                      dateLabel={photo.dateLabel}
                      location={photo.location}
                      aspectRatio={photo.aspectRatio || 'landscape'}
                      onOpenLightbox={() => setLightboxIdx(idx + 1)}
                    />
                  ))}
                </div>
              )}

              {slides.length > 2 && (
                <MediaCarousel
                  slides={slides}
                  aspectClass="aspect-[16/9]"
                  onOpenLightbox={(idx) => setLightboxIdx(idx)}
                />
              )}
            </div>
          ) : (
            <EmptyMediaSlot
              title="Photos of You & Me"
              description="No photos added here yet."
              aspectClass="aspect-[16/9]"
              isAdmin={isAdmin}
              onAdminUpload={() =>
                onOpenMediaUpload?.({
                  chapter: 'chapter_01',
                  category: 'sonakshi_irfan',
                  subSlot: 'night_hero',
                })
              }
            />
          )}

          {chapterVideos.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              {chapterVideos.map((vid) => (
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
          )}
        </section>
      </div>

      <ChapterFooterPager
        currentPath="/chapters/the-night-that-forgot-the-clock"
        accentHex="#E6C79C"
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
