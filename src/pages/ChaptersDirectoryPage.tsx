import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, KeyRound, Sparkles, Star } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import {
  CHAPTERS_DIRECTORY,
  getContributorPath,
  readVisitedChapterPaths,
} from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import type { MediaCategory, MediaItem, RelatedChapter } from '../types/archive';
import {
  EditorialPhoto,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { CrescentMoonSvg, GlowingStarSvg, StorybookCloudSvg } from '../components/storybook/StorybookArtwork';
import { BloomingPeonySvg } from '../components/opening/FloralSvgArtwork';
import {
  BunnyGiftSvg,
  CarnationSvg,
  LeatherDiaryCraftSvg,
  NightClockSvg,
} from '../components/chapters/ChapterArtwork';

function pickPreviewMediaForChapter(
  chapterKey: RelatedChapter,
  mediaItems: MediaItem[]
): MediaItem | undefined {
  const published = mediaItems.filter((m) => m.isPublished && m.mediaType === 'image');
  const direct = published.find((m) => m.relatedChapter === chapterKey);
  if (direct) return direct;
  const fallbackByChapter: Partial<Record<RelatedChapter, MediaCategory[]>> = {
    chapter_01: ['sonakshi_irfan', 'sonakshi_portraits'],
    chapter_02: ['bunny_gift'],
    chapter_03: ['diary_making', 'first_date'],
    chapter_04: ['cricket_photos'],
    chapter_05: ['sonakshi_candid', 'ash_photos'],
    chapter_06: ['friends_photos'],
    chapter_07: ['birthday_montage', 'sonakshi_portraits'],
  };
  const cats = fallbackByChapter[chapterKey] || [];
  return published.find((m) => cats.includes(m.category));
}

function ChapterCardVisualPreview({
  chapterKey,
  previewMedia,
}: {
  chapterKey: RelatedChapter;
  previewMedia?: MediaItem;
}) {
  if (previewMedia && isSafeMediaUrl(previewMedia.url, false)) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/12 bg-[#140B1E]">
        <img
          src={previewMedia.url}
          alt={previewMedia.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/12 bg-[#140B1E]/75 flex items-center justify-center p-4">
      {chapterKey === 'chapter_01' && <NightClockSvg active />}
      {chapterKey === 'chapter_02' && <BunnyGiftSvg opened />}
      {chapterKey === 'chapter_03' && <LeatherDiaryCraftSvg stitched />}
      {chapterKey === 'chapter_04' && (
        <div className="text-center space-y-1.5">
          <p className="text-[10px] tracking-[0.22em] uppercase text-[#7DD3A8]">
            Tamil Nadu · All-Rounder
          </p>
          <p className="font-display italic text-2xl text-[#E6C79C]">Cricket</p>
        </div>
      )}
      {chapterKey === 'chapter_05' && (
        <div className="flex items-center gap-3">
          <CarnationSvg tone="powder" size={56} />
          <BloomingPeonySvg tone="blush" size={64} animateBloom={false} />
        </div>
      )}
      {chapterKey === 'chapter_06' && (
        <div className="flex items-center gap-3">
          <GlowingStarSvg size={20} color="#B8D8EE" />
          <GlowingStarSvg size={28} color="#E6C79C" />
          <GlowingStarSvg size={20} color="#7DD3A8" />
        </div>
      )}
      {chapterKey === 'chapter_07' && <BloomingPeonySvg tone="blush" size={84} animateBloom={false} />}
    </div>
  );
}

export function ChaptersDirectoryPage({
  onOpenMediaUpload,
}: {
  onOpenMediaUpload?: (preset: {
    chapter: RelatedChapter;
    category: MediaCategory;
    subSlot?: string;
  }) => void;
}) {
  const { universeProfile, mediaItems, contributors, isAdmin } = useUniverse();
  const [selectedTraitIdx, setSelectedTraitIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const visitedPaths = readVisitedChapterPaths();
  const traits = universeProfile?.personalityTraits ?? [];
  const activeTrait = traits[selectedTraitIdx] || traits[0];

  const heroPhotos = mediaItems.filter(
    (m) =>
      m.isPublished &&
      m.mediaType === 'image' &&
      (m.category === 'sonakshi_portraits' || m.category === 'birthday_montage')
  );
  const heroPortrait = heroPhotos[0];
  const heroDefaultSlide: LightboxSlide = {
    url: '/assets/aistudio/Playful_Bouquet_Portrait_in_Burgundy_Glow_f91954bf.png',
    title: 'Sonakshi Agarwal',
  };
  const heroSlides: LightboxSlide[] =
    heroPhotos.length > 0
      ? heroPhotos.map((m) => ({
          url: m.url,
          title: m.title,
          caption: m.caption,
          dateLabel: m.dateLabel,
          location: m.location,
        }))
      : [heroDefaultSlide];

  return (
    <main
      className="min-h-screen relative overflow-hidden px-5 sm:px-8 pt-10 pb-24"
      style={{
        background:
          'radial-gradient(ellipse 90% 60% at 50% 8%, #25133E 0%, #160A24 55%, #0F0716 100%)',
      }}
    >
      {/* Subtle drifting twilight clouds */}
      <div
        className="pointer-events-none fixed inset-x-0 top-16 flex justify-between px-6 sm:px-14 opacity-40"
        aria-hidden="true"
      >
        <StorybookCloudSvg width={200} tone="lavender" />
        <div className="hidden md:block mt-8">
          <StorybookCloudSvg width={170} tone="plum" />
        </div>
      </div>

      <div className="max-w-6xl mx-auto relative z-10 space-y-16">
        {/* Editorial Arrival Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="relative group rounded-[24px] p-[2px] shadow-[0_24px_60px_-14px_rgba(122,18,32,0.55)]">
              <motion.div
                aria-hidden="true"
                animate={{ opacity: [0.45, 0.78, 0.45], scale: [0.985, 1.015, 0.985] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute -inset-2 rounded-[28px] blur-xl"
                style={{
                  background:
                    'radial-gradient(circle at 35% 30%, rgba(168, 28, 46, 0.52), rgba(230, 199, 156, 0.22) 55%, transparent 82%)',
                }}
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[24px] overflow-hidden"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                  className="absolute -inset-[45%]"
                  style={{
                    background:
                      'conic-gradient(from 0deg, rgba(230,199,156,0.88), rgba(242,184,198,0.48), rgba(139,24,42,0.78), rgba(45,12,24,0.65), rgba(230,199,156,0.88))',
                  }}
                />
              </div>

              <div className="relative rounded-[22px] p-2 bg-gradient-to-b from-[#2A0E19] via-[#1C0A14] to-[#140812] ring-1 ring-inset ring-[#E6C79C]/25">
                <EditorialPhoto
                  src={heroPortrait?.url || heroDefaultSlide.url}
                  alt={heroPortrait?.title || 'Sonakshi Agarwal'}
                  caption={heroPortrait?.caption}
                  dateLabel={heroPortrait?.dateLabel}
                  location={heroPortrait?.location}
                  aspectRatio="portrait"
                  aspectClass="aspect-[3/4]"
                  priority
                  className="[&_button]:rounded-[16px] [&_button]:border-[#F2D2D8]/25 [&_button]:bg-[#220912]"
                  onOpenLightbox={() => setLightboxOpen(true)}
                />
              </div>
            </div>
            {isAdmin && onOpenMediaUpload && (
              <div className="mt-3 flex justify-center lg:justify-start">
                <button
                  type="button"
                  onClick={() =>
                    onOpenMediaUpload({
                      chapter: 'chapter_07',
                      category: 'sonakshi_portraits',
                      subSlot: 'dec6_hero',
                    })
                  }
                  className="text-xs text-[#E6C79C]/80 hover:text-[#E6C79C] underline underline-offset-4 cursor-pointer"
                >
                  Change cover photo
                </button>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            <div className="flex items-center justify-center lg:justify-start gap-3">
              <CrescentMoonSvg size={54} />
              <GlowingStarSvg size={20} color="#E6C79C" />
            </div>

            <div className="space-y-2">
              <p className="text-xs tracking-[0.22em] uppercase text-[#E6C79C]">
                December 6, 2026
              </p>
              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl text-[#F7F1EB] tracking-tight text-balance">
                Hey Sonakshi
              </h1>
            </div>

            <blockquote className="rounded-2xl bg-[#1A0E2C]/75 border border-[#CBB6E8]/22 px-6 py-5 backdrop-blur-sm">
              <p className="font-display italic text-xl sm:text-2xl text-[#F7F1EB]/95 leading-relaxed">
                “{universeProfile?.chapterOneCopy}”
              </p>
            </blockquote>

            {traits.length > 0 && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  {traits.map((item, idx) => {
                    const active = idx === selectedTraitIdx;
                    return (
                      <button
                        key={item.trait}
                        type="button"
                        onClick={() => setSelectedTraitIdx(idx)}
                        className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs transition-colors cursor-pointer border ${
                          active
                            ? 'bg-[#E6C79C] text-[#110A18] border-[#E6C79C] font-medium'
                            : 'bg-[#1A102B]/75 text-[#F7F1EB] border-[#CBB6E8]/25 hover:border-[#E6C79C]/55'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>{item.trait}</span>
                      </button>
                    );
                  })}
                </div>
                {activeTrait && (
                  <p className="text-sm sm:text-base text-[#C4B7CE] leading-relaxed">
                    {activeTrait.description}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </section>

        {/* Main 7-Chapter Visual Directory Grid */}
        <section aria-labelledby="directory-heading" className="space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F7F1EB]/10 pb-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#B8D8EE]">
                Take a look around
              </p>
              <h2 id="directory-heading" className="font-display text-3xl sm:text-4xl text-[#F7F1EB] mt-1">
                Everything I Put Together for You
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#C4B7CE]">
              Open any page below in whichever order you feel like.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CHAPTERS_DIRECTORY.map((chapter, idx) => {
              const previewMedia = pickPreviewMediaForChapter(chapter.key, mediaItems);
              const visited = visitedPaths.includes(chapter.path);
              const isFinale = chapter.key === 'chapter_07';

              return (
                <Link
                  key={chapter.path}
                  to={chapter.path}
                  className={`group rounded-2xl border border-white/12 hover:border-white/30 p-5 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1 shadow-xl ${
                    isFinale ? 'md:col-span-2 lg:col-span-3' : ''
                  }`}
                  style={{
                    background: `linear-gradient(155deg, ${chapter.worldPalette.bgFrom}, ${chapter.worldPalette.bgVia} 55%, ${chapter.worldPalette.bgTo})`,
                  }}
                >
                  <div
                    className={
                      isFinale
                        ? 'grid grid-cols-1 md:grid-cols-12 gap-6 items-center'
                        : 'space-y-4'
                    }
                  >
                    <div className={isFinale ? 'md:col-span-5' : ''}>
                      <ChapterCardVisualPreview
                        chapterKey={chapter.key}
                        previewMedia={previewMedia}
                      />
                    </div>

                    <div className={isFinale ? 'md:col-span-7 space-y-3' : 'space-y-2.5'}>
                      <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.18em] uppercase">
                        <span style={{ color: chapter.worldPalette.accent }}>
                          {chapter.number} · 0{idx + 1} / 07
                        </span>
                        {visited && (
                          <span className="text-[#C4B7CE]/80">Seen</span>
                        )}
                      </div>

                      <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB] leading-snug">
                        {chapter.title}
                      </h3>

                      <p className="text-xs tracking-[0.12em] uppercase text-[#C4B7CE]/85">
                        {chapter.subtitle}
                      </p>

                      <p className="text-sm text-[#C4B7CE] leading-relaxed">
                        {chapter.summary}
                      </p>

                      <div className="pt-2 inline-flex items-center gap-2 text-xs font-medium tracking-[0.14em] uppercase">
                        <span style={{ color: chapter.worldPalette.accent }}>
                          {isFinale ? 'Take a look' : 'See this memory'}
                        </span>
                        <ArrowRight
                          className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                          style={{ color: chapter.worldPalette.accent }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Direct Links to Contributors' Personal Story Pages */}
        {contributors.length > 0 && (
          <section className="rounded-2xl border border-[#B8D8EE]/18 bg-[#0A182D]/82 p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs tracking-[0.2em] uppercase text-[#B8D8EE]">
                  From Your Friends & Family
                </p>
                <h2 className="font-display text-2xl sm:text-3xl text-[#F7F1EB] mt-1">
                  See what everyone has written for you
                </h2>
              </div>
              <Link
                to="/chapters/the-people-who-know-you"
                className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#E6C79C] hover:text-[#F2B8C6]"
              >
                <span>Open all messages</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {contributors.map((person) => (
                <Link
                  key={person.id}
                  to={getContributorPath(person)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#071120] border border-[#B8D8EE]/16 hover:border-[#E6C79C]/55 flex items-center gap-2 transition-colors"
                >
                  <Star className="w-3.5 h-3.5 text-[#E6C79C] shrink-0" />
                  <span className="text-xs sm:text-sm text-[#F7F1EB] truncate">
                    {person.name}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Independent Secret Chamber Mystery Wing */}
        <section
          aria-labelledby="secret-chamber-entry-heading"
          className="rounded-2xl border border-[#D4AF6A]/32 bg-gradient-to-br from-[#19090F] via-[#11060A] to-[#080305] p-6 sm:p-8 shadow-2xl"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center">
            <div className="md:col-span-5 aspect-[16/10] rounded-xl overflow-hidden border border-[#D4AF6A]/30">
              <img
                src="/assets/aistudio/chamber_entry_2d.jpg"
                alt="2D illustration of gothic double doors with a glowing golden keyhole and an orange Persian cat in a candlelit burgundy hallway"
                referrerPolicy="no-referrer"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-7 space-y-4">
              <p className="text-xs tracking-[0.24em] uppercase text-[#D4AF6A]">
                Private Mystery Experience
              </p>
              <h2
                id="secret-chamber-entry-heading"
                className="font-display text-3xl sm:text-4xl text-[#F3E5C8] tracking-[0.04em]"
              >
                THE SECRET CHAMBER
              </h2>
              <p className="text-sm sm:text-base text-[#C8B9AE] leading-relaxed">
                Five locked doors, five secrets, and an orange Persian cat who thinks she runs the
                hallway. Step inside when you are ready.
              </p>
              <div className="pt-1">
                <Link
                  to="/secret-chamber"
                  className="min-h-[44px] inline-flex items-center gap-2.5 px-6 py-3 rounded-lg border border-[#D4AF6A]/70 bg-gradient-to-b from-[#3E1320] to-[#1E080F] text-[#F6E8CE] hover:border-[#F5D896] transition-colors text-xs tracking-[0.18em] uppercase font-medium"
                >
                  <KeyRound className="w-4 h-4 text-[#D4AF6A]" />
                  <span>Approach the Chamber Doors</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D4AF6A]" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      {lightboxOpen && heroSlides.length > 0 && (
        <MediaLightboxModal slides={heroSlides} onClose={() => setLightboxOpen(false)} />
      )}
    </main>
  );
}
