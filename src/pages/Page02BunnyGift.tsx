import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Gift, Plus, Sparkles } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import type { MediaCategory, RelatedChapter } from '../types/archive';
import { BunnyGiftSvg } from '../components/chapters/ChapterArtwork';
import { BloomingPeonySvg } from '../components/opening/FloralSvgArtwork';
import {
  EditorialPhoto,
  EditorialVideoPlayer,
  EmptyMediaSlot,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

export function Page02BunnyGift({
  onOpenMediaUpload,
}: {
  onOpenMediaUpload?: (preset: {
    chapter: RelatedChapter;
    category: MediaCategory;
    subSlot?: string;
  }) => void;
}) {
  const { universeProfile, mediaItems, isAdmin } = useUniverse();
  const [boxStage, setBoxStage] = useState<'sealed' | 'opening' | 'revealed'>('opening');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    markChapterPathVisited('/chapters/the-bunny-that-reminded-me-of-you');
  }, []);

  const bunnyPhotos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'image' &&
          (m.category === 'bunny_gift' || m.relatedChapter === 'chapter_02') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const bunnyVideos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'video' &&
          (m.category === 'bunny_gift' || m.relatedChapter === 'chapter_02') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const heroPhoto =
    bunnyPhotos.find((m) => m.subSlot === 'bunny_hero') || bunnyPhotos[0];

  const slides: LightboxSlide[] = bunnyPhotos.map((m) => ({
    url: m.url,
    title: m.title,
    caption: m.caption,
    dateLabel: m.dateLabel,
    location: m.location,
  }));

  const bunnyCopy =
    universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-bunny')?.story ||
    'This was the first gift I got you. I remember going around looking for something, and I ended up choosing that bunny because it reminded me of you. It was cute, sweet and playful, just like the way I see you. I wanted you to feel happy whenever you looked at it. More than anything, I wanted you to feel appreciated.';

  const cycleBox = () => {
    setBoxStage((prev) => {
      if (prev === 'sealed') return 'opening';
      if (prev === 'opening') return 'revealed';
      return 'sealed';
    });
  };

  return (
    <main
      className="min-h-screen relative overflow-hidden"
      style={{
        background:
          'linear-gradient(165deg, #171225 0%, #22172F 48%, #161B2E 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl"
        style={{ background: '#F2B8C6' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-1/5 w-96 h-96 rounded-full opacity-18 blur-3xl"
        style={{ background: '#B8D8EE' }}
      />

      <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 pb-10 relative z-10 space-y-14">
        <header className="space-y-4 max-w-3xl">
          <div className="flex items-center gap-3">
            <BloomingPeonySvg tone="blush" size={44} animateBloom={false} />
            <p className="text-xs tracking-[0.22em] uppercase text-[#F2B8C6]">
              02 · Why I Picked the Bunny
            </p>
          </div>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F7F1EB] leading-[1.06] text-balance">
            The First Gift I Got You
          </h1>
          <p className="text-base sm:text-lg text-[#C4B7CE] leading-relaxed">
            I went around looking for something for you, and the second I saw this bunny I knew it
            made complete sense.
          </p>
        </header>

        {/* Interactive Gift Box */}
        <section
          aria-label="Interactive gift box"
          className="rounded-3xl border border-[#F2B8C6]/25 bg-[#1B1328]/85 p-6 sm:p-10 shadow-2xl relative"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-2xl border border-dashed border-[#FFF4EB]/14"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col items-center text-center space-y-5">
              <div className="w-full max-w-[280px] aspect-square rounded-2xl bg-gradient-to-b from-[#B8D8EE]/15 via-[#F2B8C6]/12 to-[#FFF4EB]/8 border border-[#B8D8EE]/25 flex flex-col items-center justify-center p-5">
                {boxStage === 'revealed' && heroPhoto ? (
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(0)}
                    className="w-full h-full rounded-xl overflow-hidden border border-white/20 cursor-pointer"
                  >
                    <img
                      src={heroPhoto.url}
                      alt={heroPhoto.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ) : (
                  <BunnyGiftSvg opened={boxStage !== 'sealed'} />
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={cycleBox}
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F2B8C6] text-[#171225] font-medium text-xs tracking-[0.12em] uppercase hover:bg-[#F7CCD7] transition-colors cursor-pointer"
                >
                  <Gift className="w-4 h-4" />
                  <span>
                    {boxStage === 'sealed'
                      ? 'Open the box'
                      : boxStage === 'opening'
                        ? heroPhoto
                          ? 'See the photo'
                          : 'Take a closer look'
                        : 'Close the box'}
                  </span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#B8D8EE]">
                <Sparkles className="w-3.5 h-3.5 text-[#F2B8C6]" />
                <span>
                  {boxStage === 'sealed'
                    ? 'Closed'
                    : boxStage === 'opening'
                      ? 'Lid lifted'
                      : 'Inside'}
                </span>
              </div>

              <motion.blockquote
                key={boxStage}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="rounded-2xl bg-[#FFF6EE]/95 text-[#2B182E] p-6 sm:p-7 shadow-xl border border-[#E6C79C]/40 space-y-3"
              >
                <p className="font-hand text-2xl sm:text-3xl leading-snug text-[#6E3B55]">
                  “{bunnyCopy}”
                </p>
                <p className="text-xs tracking-[0.15em] uppercase text-[#7C5B6E]">
                  Picked for you — Irfan
                </p>
              </motion.blockquote>
            </div>
          </div>
        </section>

        {/* Real Photographs & Video of the Bunny Gift */}
        <section aria-labelledby="bunny-gallery-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#B8D8EE]">Photos</p>
              <h2 id="bunny-gallery-heading" className="font-display text-3xl sm:text-4xl text-[#F7F1EB] mt-1">
                Photos of the Bunny
              </h2>
            </div>
            {isAdmin && onOpenMediaUpload && (
              <button
                type="button"
                onClick={() =>
                  onOpenMediaUpload({
                    chapter: 'chapter_02',
                    category: 'bunny_gift',
                    subSlot: 'bunny_hero',
                  })
                }
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B8C6]/15 border border-[#F2B8C6]/45 text-xs text-[#F2B8C6] hover:bg-[#F2B8C6]/25 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Bunny Photo</span>
              </button>
            )}
          </div>

          {bunnyPhotos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {bunnyPhotos.map((photo, idx) => (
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
          ) : (
            <EmptyMediaSlot
              title="Bunny Photos"
              description="No bunny photos uploaded yet."
              aspectClass="aspect-[16/9]"
              isAdmin={isAdmin}
              onAdminUpload={() =>
                onOpenMediaUpload?.({
                  chapter: 'chapter_02',
                  category: 'bunny_gift',
                  subSlot: 'bunny_hero',
                })
              }
            />
          )}

          {bunnyVideos.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {bunnyVideos.map((vid) => (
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
        currentPath="/chapters/the-bunny-that-reminded-me-of-you"
        accentHex="#F2B8C6"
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
