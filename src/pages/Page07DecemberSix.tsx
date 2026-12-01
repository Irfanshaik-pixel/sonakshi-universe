import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Cake, Film, Flame, Music, Plus } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import { ambientScore } from '../lib/ambientAudio';
import type { MediaCategory, RelatedChapter } from '../types/archive';
import { BirthdayCakeSvg, CarnationSvg } from '../components/chapters/ChapterArtwork';
import { BloomingPeonySvg } from '../components/opening/FloralSvgArtwork';
import { CountdownDigits } from '../components/CountdownSection';
import {
  EditorialPhoto,
  EditorialVideoPlayer,
  EmptyMediaSlot,
  MediaCarousel,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

export function Page07DecemberSix({
  onOpenMediaUpload,
}: {
  onOpenMediaUpload?: (preset: {
    chapter: RelatedChapter;
    category: MediaCategory;
    subSlot?: string;
  }) => void;
}) {
  const { siteContent, mediaItems, isAdmin } = useUniverse();
  const reducedMotion = Boolean(useReducedMotion());
  const [candlesLit, setCandlesLit] = useState<boolean[]>([true, true, true, true, true]);
  const [scorePlaying, setScorePlaying] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    markChapterPathVisited('/chapters/december-six');
  }, []);

  const montagePhotos = useMemo(() => {
    const primary = mediaItems.filter(
      (m) =>
        m.isPublished &&
        m.mediaType === 'image' &&
        (m.category === 'birthday_montage' || m.relatedChapter === 'chapter_07') &&
        isSafeMediaUrl(m.url, false)
    );
    if (primary.length > 0) return primary;
    return mediaItems.filter(
      (m) =>
        m.isPublished &&
        m.mediaType === 'image' &&
        (m.category === 'sonakshi_portraits' || m.category === 'sonakshi_candid') &&
        isSafeMediaUrl(m.url, false)
    );
  }, [mediaItems]);

  const birthdayVideos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'video' &&
          (m.category === 'birthday_montage' ||
            m.relatedChapter === 'chapter_07' ||
            m.subSlot === 'montage_film') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const filmSection = siteContent.birthday_film;
  const irfanLetter = siteContent.irfan_letter;
  const closingNote = siteContent.closing_note;

  const slides: LightboxSlide[] = montagePhotos.map((m) => ({
    url: m.url,
    title: m.title,
    caption: m.caption,
    dateLabel: m.dateLabel,
    location: m.location,
  }));

  const allOut = candlesLit.every((c) => !c);

  const toggleCandle = (idx: number) => {
    setCandlesLit((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const toggleAllCandles = () => {
    setCandlesLit((prev) => (prev.some(Boolean) ? prev.map(() => false) : prev.map(() => true)));
  };

  const toggleAmbientMusic = async () => {
    if (scorePlaying) {
      ambientScore.stop();
      setScorePlaying(false);
    } else {
      const ok = await ambientScore.play();
      setScorePlaying(ok);
    }
  };

  const letterParagraphs = (irfanLetter?.body || '').split(/\n\n+/).filter(Boolean);

  return (
    <main
      className="min-h-screen relative overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 85% 55% at 50% 8%, #311734 0%, #1C0F25 54%, #100816 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-16 left-1/3 w-96 h-96 rounded-full blur-3xl opacity-20"
        style={{ background: '#E6C79C' }}
      />

      <div className="max-w-5xl mx-auto px-5 sm:px-8 pt-12 pb-12 relative z-10 space-y-16">
        {/* Header */}
        <header className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-3">
            <BloomingPeonySvg tone="blush" size={50} animateBloom={false} />
            <p className="text-xs tracking-[0.24em] uppercase text-[#E6C79C]">
              07 · December 6, 2026
            </p>
            <CarnationSvg tone="powder" size={50} />
          </div>
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl text-[#F7F1EB] leading-[1.05] text-balance">
            It's Your Day, Sonakshi
          </h1>
          <p className="text-base sm:text-lg text-[#D5C7DB] leading-relaxed">
            Your birthday photos, video montage, a cake to make a wish on, and what I wanted to say
            to you today.
          </p>
        </header>

        {/* IST Countdown */}
        <section className="rounded-3xl border border-[#E6C79C]/28 bg-[#180E22]/85 p-6 sm:p-8 text-center space-y-6 shadow-2xl">
          <CountdownDigits />

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void toggleAmbientMusic()}
              className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer ${
                scorePlaying
                  ? 'bg-[#E6C79C] text-[#110A18] border-[#E6C79C] font-medium'
                  : 'bg-[#221432] text-[#E6C79C] border-[#E6C79C]/35 hover:border-[#E6C79C]'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>{scorePlaying ? 'Pause Music' : 'Play Background Music'}</span>
            </button>
          </div>
        </section>

        {/* Photo Montage */}
        <section aria-labelledby="montage-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E6C79C]/18 pb-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#B8D8EE]">Photos</p>
              <h2 id="montage-heading" className="font-display text-3xl sm:text-4xl text-[#F7F1EB] mt-1">
                Birthday Photo Montage
              </h2>
            </div>
            {isAdmin && onOpenMediaUpload && (
              <button
                type="button"
                onClick={() =>
                  onOpenMediaUpload({
                    chapter: 'chapter_07',
                    category: 'birthday_montage',
                    subSlot: 'montage',
                  })
                }
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E6C79C]/15 border border-[#E6C79C]/40 text-xs text-[#E6C79C] hover:bg-[#E6C79C]/25 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Montage Photo</span>
              </button>
            )}
          </div>

          {slides.length > 0 ? (
            <div className="space-y-6">
              <MediaCarousel
                slides={slides}
                aspectClass="aspect-[16/9]"
                onOpenLightbox={(idx) => setLightboxIdx(idx)}
              />
              {montagePhotos.length > 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {montagePhotos.map((photo, idx) => (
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
              )}
            </div>
          ) : (
            <EmptyMediaSlot
              title="Birthday Photo Montage"
              description="No montage photos uploaded yet."
              aspectClass="aspect-[16/9]"
              isAdmin={isAdmin}
              onAdminUpload={() =>
                onOpenMediaUpload?.({
                  chapter: 'chapter_07',
                  category: 'birthday_montage',
                  subSlot: 'montage',
                })
              }
            />
          )}
        </section>

        {/* Birthday Video Montage */}
        <section aria-labelledby="screening-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F2B8C6]/18 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#F2B8C6]">
                <Film className="w-4 h-4" />
                <span>Video Montage</span>
              </div>
              <h2 id="screening-heading" className="font-display text-3xl sm:text-4xl text-[#F7F1EB]">
                {filmSection?.title || 'Birthday Video Montage'}
              </h2>
            </div>

            {isAdmin && onOpenMediaUpload && (
              <button
                type="button"
                onClick={() =>
                  onOpenMediaUpload({
                    chapter: 'chapter_07',
                    category: 'birthday_montage',
                    subSlot: 'montage_film',
                  })
                }
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F2B8C6]/15 border border-[#F2B8C6]/40 text-xs text-[#F2B8C6] hover:bg-[#F2B8C6]/25 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Video</span>
              </button>
            )}
          </div>

          {filmSection?.videoUrl && isSafeMediaUrl(filmSection.videoUrl, false) ? (
            <EditorialVideoPlayer
              src={filmSection.videoUrl}
              poster={filmSection.posterUrl}
              title={filmSection.title}
              caption={filmSection.body}
              dateLabel={filmSection.signature}
            />
          ) : birthdayVideos.length > 0 ? (
            <div className="grid grid-cols-1 gap-6">
              {birthdayVideos.map((vid) => (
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
              title="Birthday Video Montage"
              description="No birthday video uploaded yet."
              kind="video"
              aspectClass="aspect-video"
              isAdmin={isAdmin}
              onAdminUpload={() =>
                onOpenMediaUpload?.({
                  chapter: 'chapter_07',
                  category: 'birthday_montage',
                  subSlot: 'montage_film',
                })
              }
            />
          )}
        </section>

        {/* Interactive Cake */}
        <section
          aria-labelledby="cake-heading"
          className="rounded-3xl border border-[#F2B8C6]/28 bg-gradient-to-b from-[#23132D]/90 to-[#170C1F]/90 p-6 sm:p-10 text-center space-y-6 shadow-2xl"
        >
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#F2B8C6]">
              <Cake className="w-4 h-4" />
              <span>Make a Wish</span>
            </div>
            <h2 id="cake-heading" className="font-display text-3xl sm:text-4xl text-[#F7F1EB]">
              Tap the Candles
            </h2>
          </div>

          <BirthdayCakeSvg
            candlesLit={candlesLit}
            onToggleCandle={toggleCandle}
            reducedMotion={reducedMotion}
          />

          <div className="space-y-3">
            {allOut ? (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-display italic text-2xl sm:text-3xl text-[#E6C79C]"
              >
                Hope you get everything you wished for this year.
              </motion.p>
            ) : (
              <p className="text-sm text-[#C4B7CE]">
                Tap each candle or blow all five out together.
              </p>
            )}

            <button
              type="button"
              onClick={toggleAllCandles}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E6C79C]/15 border border-[#E6C79C]/45 text-xs tracking-[0.14em] uppercase text-[#E6C79C] hover:bg-[#E6C79C]/25 cursor-pointer"
            >
              <Flame className="w-4 h-4" />
              <span>{allOut ? 'Relight Candles' : 'Blow Out All Candles'}</span>
            </button>
          </div>
        </section>

        {/* Personal Birthday Letter from Irfan */}
        <article
          aria-labelledby="letter-heading"
          className="rounded-3xl bg-[#FAF0E2] text-[#2B1928] paper-grain-surface border border-[#E6C79C]/55 p-7 sm:p-12 shadow-2xl space-y-6 max-w-3xl mx-auto"
        >
          <div className="space-y-2 border-b border-[#8C6450]/20 pb-5">
            <p className="text-xs tracking-[0.2em] uppercase text-[#834B5E]">From Me</p>
            <h2 id="letter-heading" className="font-display text-3xl sm:text-5xl text-[#261322]">
              {irfanLetter?.title || 'Happy Birthday, Sonakshi'}
            </h2>
            {irfanLetter?.subtitle && (
              <p className="text-sm text-[#6B4A58]">{irfanLetter.subtitle}</p>
            )}
          </div>

          <div className="space-y-5 text-base sm:text-lg leading-relaxed text-[#382132]">
            {letterParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          <p className="font-hand text-3xl text-[#7D3F5A] pt-4">
            {irfanLetter?.signature || '— Irfan'}
          </p>
        </article>

        {/* Closing Note */}
        <section className="pt-8 pb-6 text-center space-y-4 max-w-2xl mx-auto">
          <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB]">
            {closingNote?.title || "It's Your Day, Sonakshi"}
          </h3>
          <p className="text-sm sm:text-base text-[#C4B7CE] leading-relaxed">
            {closingNote?.body ||
              'No matter how hectic things get, you always have people in your corner cheering for you.'}
          </p>
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#E6C79C]/80 pt-2">
            {closingNote?.signature || 'sonakshibirthday.online · December 6, 2026'}
          </p>
        </section>
      </div>

      <ChapterFooterPager currentPath="/chapters/december-six" accentHex="#E6C79C" />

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
