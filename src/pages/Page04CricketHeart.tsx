import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Lightbulb, Plus, RefreshCw, Shield, Trophy } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import type { MediaCategory, RelatedChapter } from '../types/archive';
import { FloodlitStadiumSvg } from '../components/chapters/ChapterArtwork';
import {
  EditorialPhoto,
  EditorialVideoPlayer,
  EmptyMediaSlot,
  MediaCarousel,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

export function Page04CricketHeart({
  onOpenMediaUpload,
}: {
  onOpenMediaUpload?: (preset: {
    chapter: RelatedChapter;
    category: MediaCategory;
    subSlot?: string;
  }) => void;
}) {
  const { universeProfile, timelineChapters, mediaItems, isAdmin } = useUniverse();
  const reducedMotion = Boolean(useReducedMotion());
  const [lightsOn, setLightsOn] = useState(true);
  const [cardSide, setCardSide] = useState<'batting' | 'bowling'>('batting');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    markChapterPathVisited('/chapters/the-game-that-has-your-heart');
  }, []);

  const cricket = universeProfile?.cricketStory;

  const cricketPhotos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'image' &&
          (m.category === 'cricket_photos' || m.relatedChapter === 'chapter_04') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const cricketVideos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'video' &&
          (m.category === 'cricket_videos' ||
            (m.relatedChapter === 'chapter_04' && m.mediaType === 'video')) &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const cricketTimeline = useMemo(
    () => timelineChapters.filter((t) => t.isPublished && t.category === 'cricket'),
    [timelineChapters]
  );

  const slides: LightboxSlide[] = cricketPhotos.map((m) => ({
    url: m.url,
    title: m.title,
    caption: m.caption,
    dateLabel: m.dateLabel,
    location: m.location,
  }));

  return (
    <main
      className="min-h-screen relative overflow-hidden"
      style={{
        background:
          'linear-gradient(175deg, #071610 0%, #0E291D 48%, #07130E 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 h-px bg-gradient-to-r from-transparent via-[#7DD3A8]/30 to-transparent"
      />

      <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 pb-10 relative z-10 space-y-14">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#7DD3A8]">
              04 · Cricket
            </p>
            <h1 className="font-display text-4xl sm:text-6xl text-[#F7F1EB] leading-[1.05] text-balance">
              The Cricket Side of You
            </h1>
            <p className="text-base sm:text-lg text-[#C6D9CE] leading-relaxed">
              I know how much cricket means to you. I've heard about the time and effort you've put
              into it, and I know it hasn't always been easy. You had to take a break after your
              finger injury and start again. What I notice is that you keep putting effort into
              something that matters so much to you. I haven't watched you play yet, but I hope I
              get to see that completely different side of you one day.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setLightsOn((p) => !p)}
            className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-mono uppercase tracking-[0.14em] transition-colors cursor-pointer shrink-0 ${
              lightsOn
                ? 'bg-[#7DD3A8] text-[#071610] border-[#7DD3A8] font-semibold'
                : 'bg-[#0C2218] text-[#C6D9CE] border-[#7DD3A8]/35 hover:border-[#7DD3A8]'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>{lightsOn ? 'Floodlights On' : 'Turn Lights On'}</span>
          </button>
        </header>

        <section className="rounded-3xl border border-[#7DD3A8]/25 bg-[#091D14]/90 p-5 sm:p-7 shadow-2xl space-y-6">
          <FloodlitStadiumSvg lightsOn={lightsOn} reducedMotion={reducedMotion} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#7DD3A8]/15 pt-5">
            <div className="rounded-xl bg-[#06130D] border border-[#7DD3A8]/20 p-4">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#7DD3A8]">
                Role
              </p>
              <p className="font-display text-2xl text-[#F7F1EB] mt-1">
                {cricket?.role || 'All-Rounder'}
              </p>
            </div>
            <div className="rounded-xl bg-[#06130D] border border-[#7DD3A8]/20 p-4">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#7DD3A8]">
                Level
              </p>
              <p className="font-display text-2xl text-[#F7F1EB] mt-1">
                {cricket?.stateLevel || 'Tamil Nadu'}
              </p>
            </div>
            <div className="rounded-xl bg-[#06130D] border border-[#7DD3A8]/20 p-4">
              <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#7DD3A8]">
                Goal
              </p>
              <p className="font-display text-2xl text-[#E6C79C] mt-1">The Indian Jersey</p>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 rounded-3xl border border-[#E6C79C]/28 bg-[#0B2318]/92 p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs tracking-[0.18em] uppercase text-[#E6C79C]">
                  Both Sides
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCardSide((prev) => (prev === 'batting' ? 'bowling' : 'batting'))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6C79C]/15 border border-[#E6C79C]/35 text-[11px] font-mono uppercase tracking-[0.12em] text-[#E6C79C] hover:bg-[#E6C79C]/25 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{cardSide === 'batting' ? 'Switch to Bowling' : 'Switch to Batting'}</span>
                </button>
              </div>

              <motion.div
                key={cardSide}
                initial={{ opacity: 0, rotateX: 8 }}
                animate={{ opacity: 1, rotateX: 0 }}
                transition={{ duration: 0.35 }}
                className="rounded-2xl bg-[#06130D] border border-[#7DD3A8]/25 p-5 space-y-3"
              >
                <p className="font-mono text-[11px] tracking-[0.18em] uppercase text-[#7DD3A8]">
                  {cardSide === 'batting' ? 'Batting' : 'Bowling'}
                </p>
                <h2 className="font-display text-3xl text-[#F7F1EB]">
                  {cardSide === 'batting' ? 'All-Rounder Focus' : 'Match Intensity'}
                </h2>
                <p className="text-sm text-[#C6D9CE] leading-relaxed">
                  {cardSide === 'batting'
                    ? cricket?.battingNote
                    : cricket?.bowlingNote}
                </p>
              </motion.div>
            </div>

            <div className="rounded-xl bg-black/25 border border-white/10 p-4 space-y-1.5 text-xs text-[#C6D9CE]">
              <p className="font-mono uppercase tracking-[0.14em] text-[#E6C79C]">Where It Started</p>
              <p>{cricket?.startedWith}</p>
              <p className="text-[#9AB9A8]">{cricket?.familyYears}</p>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-3">
              {(cricket?.milestones || []).map((ms, idx) => (
                <div
                  key={ms.id}
                  className="rounded-2xl border border-[#7DD3A8]/20 bg-[#0A2016]/88 p-5 flex gap-4 items-start"
                >
                  <span className="font-mono text-xs text-[#7DD3A8] border border-[#7DD3A8]/35 rounded-lg px-2.5 py-1 shrink-0 mt-0.5">
                    0{idx + 1}
                  </span>
                  <div className="space-y-1">
                    <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#E6C79C]">
                      {ms.phase}
                    </p>
                    <h3 className="font-display text-2xl text-[#F7F1EB]">{ms.title}</h3>
                    <p className="text-sm text-[#C6D9CE] leading-relaxed">{ms.detail}</p>
                  </div>
                </div>
              ))}

              {cricketTimeline
                .filter(
                  (t) =>
                    !['chapter-badminton', 'chapter-tamil-nadu', 'chapter-resilience'].includes(
                      t.id
                    )
                )
                .map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-[#E6C79C]/25 bg-[#0A2016]/88 p-5 space-y-1.5"
                  >
                    <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#E6C79C]">
                      {item.yearLabel} · {item.subtitle}
                    </p>
                    <h3 className="font-display text-2xl text-[#F7F1EB]">{item.title}</h3>
                    <p className="text-sm text-[#C6D9CE] leading-relaxed">{item.narrative}</p>
                  </div>
                ))}
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 rounded-3xl border border-[#F2B8C6]/25 bg-[#12201C]/90 p-6 sm:p-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.16em] uppercase text-[#F2B8C6]">
              <Shield className="w-4 h-4" />
              <span>Starting Again</span>
            </div>
            <h2 className="font-display text-3xl text-[#F7F1EB]">
              Your Finger Injury & Effort
            </h2>
            <p className="text-sm sm:text-base text-[#C6D9CE] leading-relaxed">
              {cricket?.setbackNote}
            </p>
            <blockquote className="pt-2 border-t border-white/10 font-display italic text-xl text-[#E6C79C] leading-relaxed">
              “{cricket?.personalNote}”
            </blockquote>
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-[#7DD3A8]/25 bg-[#0A2016]/90 p-6 sm:p-8 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono tracking-[0.16em] uppercase text-[#7DD3A8]">
              <Trophy className="w-4 h-4" />
              <span>Who You Look Up To</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(cricket?.favouritePlayers || []).map((player) => (
                <div
                  key={player.name}
                  className="rounded-2xl bg-[#06130D] border border-[#7DD3A8]/22 p-4 space-y-1.5"
                >
                  <p className="font-display text-2xl text-[#E6C79C]">{player.name}</p>
                  <p className="text-xs sm:text-sm text-[#C6D9CE] leading-relaxed">
                    {player.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl bg-gradient-to-r from-[#0F315A]/75 via-[#13294B]/80 to-[#0B2318]/80 border border-[#B8D8EE]/30 p-5 space-y-1.5">
              <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#B8D8EE]">
                What You Want Most
              </p>
              <p className="font-display text-2xl text-[#F7F1EB]">{cricket?.dreamOutfit}</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="cricket-media-heading" className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#7DD3A8]/15 pb-4">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] uppercase text-[#7DD3A8]">
                Photos & Videos
              </p>
              <h2 id="cricket-media-heading" className="font-display text-3xl sm:text-4xl text-[#F7F1EB] mt-1">
                On the Field
              </h2>
            </div>
            {isAdmin && onOpenMediaUpload && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenMediaUpload({
                      chapter: 'chapter_04',
                      category: 'cricket_photos',
                      subSlot: 'cricket_action',
                    })
                  }
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#7DD3A8]/15 border border-[#7DD3A8]/40 text-xs text-[#7DD3A8] hover:bg-[#7DD3A8]/25 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Cricket Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenMediaUpload({
                      chapter: 'chapter_04',
                      category: 'cricket_videos',
                      subSlot: 'cricket_video',
                    })
                  }
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E6C79C]/15 border border-[#E6C79C]/40 text-xs text-[#E6C79C] hover:bg-[#E6C79C]/25 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Cricket Video</span>
                </button>
              </div>
            )}
          </div>

          {slides.length > 0 ? (
            <div className="space-y-6">
              <MediaCarousel
                slides={slides}
                aspectClass="aspect-[16/9]"
                onOpenLightbox={(idx) => setLightboxIdx(idx)}
              />
              {cricketPhotos.length > 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {cricketPhotos.map((photo, idx) => (
                    <EditorialPhoto
                      key={photo.id}
                      src={photo.url}
                      alt={photo.title}
                      caption={photo.caption}
                      dateLabel={photo.dateLabel}
                      location={photo.location}
                      aspectRatio={photo.aspectRatio || 'landscape'}
                      onOpenLightbox={() => setLightboxIdx(idx)}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <EmptyMediaSlot
              title="Cricket Photos"
              description="No cricket photos uploaded yet."
              aspectClass="aspect-[16/9]"
              isAdmin={isAdmin}
              onAdminUpload={() =>
                onOpenMediaUpload?.({
                  chapter: 'chapter_04',
                  category: 'cricket_photos',
                  subSlot: 'cricket_hero',
                })
              }
            />
          )}

          {cricketVideos.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cricketVideos.map((vid) => (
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
          ) : (
            <EmptyMediaSlot
              title="Cricket Videos"
              description="No cricket clips uploaded yet."
              kind="video"
              aspectClass="aspect-video"
              isAdmin={isAdmin}
              onAdminUpload={() =>
                onOpenMediaUpload?.({
                  chapter: 'chapter_04',
                  category: 'cricket_videos',
                  subSlot: 'cricket_video',
                })
              }
            />
          )}
        </section>
      </div>

      <ChapterFooterPager
        currentPath="/chapters/the-game-that-has-your-heart"
        accentHex="#7DD3A8"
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
