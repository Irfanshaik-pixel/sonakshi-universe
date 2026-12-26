import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowRight, Bookmark, Compass, LayoutGrid, Sparkles } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { getContributorPath, readVisitedChapterPaths } from '../data/chaptersCatalog';
import {
  BEGINNINGS_CHAPTERS,
  readBeginningsBookmark,
  type BeginningsBookmark,
} from '../data/beginningsBook';
import {
  PRIMARY_STORY_SECTIONS,
  getSectionVisitedCount,
  type PrimaryStorySectionId,
} from '../data/storySections';
import {
  EditorialPhoto,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { GlowingStarSvg } from '../components/storybook/StorybookArtwork';
import {
  CarnationSvg,
  FloodlitStadiumSvg,
  LeatherDiaryCraftSvg,
  RanunculusSvg,
} from '../components/chapters/ChapterArtwork';
import { BloomingPeonySvg } from '../components/opening/FloralSvgArtwork';
import { LivingCosmicBackdrop } from '../components/dashboard/LivingCosmicBackdrop';
import { UniverseConstellationMap } from '../components/dashboard/UniverseConstellationMap';

type BrowseMode = 'entrances' | 'constellation';

export function ChaptersDirectoryPage() {
  const { mediaItems, contributors } = useUniverse();
  const navigate = useNavigate();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [browseMode, setBrowseMode] = useState<BrowseMode>('entrances');
  const [visitedPaths, setVisitedPaths] = useState<string[]>(() => readVisitedChapterPaths());
  const [bookBookmark, setBookBookmark] = useState<BeginningsBookmark | null>(() =>
    readBeginningsBookmark()
  );

  useEffect(() => {
    const syncProgress = () => {
      setVisitedPaths(readVisitedChapterPaths());
      setBookBookmark(readBeginningsBookmark());
    };
    syncProgress();
    window.addEventListener('focus', syncProgress);
    window.addEventListener('storage', syncProgress);
    return () => {
      window.removeEventListener('focus', syncProgress);
      window.removeEventListener('storage', syncProgress);
    };
  }, []);

  const randomMemoryDestinations = useMemo(() => {
    const pool: string[] = [
      ...BEGINNINGS_CHAPTERS.map((ch) => `/how-it-started?chapter=${ch.id}`),
      '/special-memories',
      '/chapters/the-game-that-has-your-heart',
      '/things-we-hold-dear',
      '/chapters/the-little-things-that-give-you-away',
      '/chapters/the-people-who-know-you',
      '/chapters/december-six',
    ];
    contributors.forEach((person) => {
      if (person.letter?.trim() || person.birthdayWish?.trim() || person.sharedMemory?.trim()) {
        pool.push(getContributorPath(person));
      }
    });
    return pool;
  }, [contributors]);

  const handleOpenRandomMemory = () => {
    if (randomMemoryDestinations.length === 0) return;
    const pick =
      randomMemoryDestinations[Math.floor(Math.random() * randomMemoryDestinations.length)];
    navigate(pick);
  };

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

  const scrollToStoryEntrances = () => {
    const target = document.getElementById('story-entrances');
    if (target) {
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const renderSectionArtwork = (sectionId: PrimaryStorySectionId) => {
    if (sectionId === 'how-it-started') {
      return (
        <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#E6C79C]/25 bg-gradient-to-br from-[#FBF2E2] via-[#F2E2C7] to-[#E2C9A3] flex items-center justify-center p-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full blur-2xl opacity-70"
            style={{ background: 'radial-gradient(circle, #FFF8E6, transparent 70%)' }}
          />
          <div className="relative z-10 flex items-center justify-center gap-2 scale-90 sm:scale-95 transition-transform duration-500 ease-out group-hover:scale-100">
            <LeatherDiaryCraftSvg stitched />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-3 opacity-85"
          >
            <BloomingPeonySvg tone="blush" size={44} animateBloom={false} />
          </div>
          <span className="pointer-events-none absolute bottom-3 right-4 font-hand text-xl text-[#7D4B37]">
            the beginning
          </span>
        </div>
      );
    }

    if (sectionId === 'special-memories') {
      return (
        <div className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#7DD3A8]/25 bg-gradient-to-b from-[#0E2B20] via-[#0A1E17] to-[#081312] flex items-center justify-center p-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 inset-x-6 h-24 rounded-full blur-2xl opacity-45"
            style={{ background: 'radial-gradient(circle, #E8B87D, transparent 72%)' }}
          />
          <div className="relative z-10 w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
            <FloodlitStadiumSvg lightsOn reducedMotion={prefersReducedMotion} />
          </div>
          <span className="pointer-events-none absolute bottom-3 right-4 font-hand text-xl text-[#E8B87D]/95">
            moments kept
          </span>
        </div>
      );
    }

    return (
      <div
        className="relative h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#F2B8C6]/28 flex items-center justify-center p-5"
        style={{
          background:
            'radial-gradient(circle at 22% 28%, rgba(184, 216, 238, 0.34), transparent 55%), radial-gradient(circle at 78% 24%, rgba(242, 184, 198, 0.32), transparent 55%), radial-gradient(circle at 52% 88%, rgba(203, 182, 232, 0.34), transparent 60%), linear-gradient(155deg, #25193A 0%, #1C142E 100%)',
        }}
      >
        <div className="relative z-10 flex items-center justify-center gap-2 transition-transform duration-500 ease-out group-hover:scale-105">
          <CarnationSvg tone="powder" size={62} />
          <BloomingPeonySvg tone="blush" size={82} animateBloom={false} />
          <RanunculusSvg tone="lilac" size={64} />
        </div>
        <span className="pointer-events-none absolute bottom-3 right-4 font-hand text-xl text-[#F2B8C6]">
          little favourites
        </span>
      </div>
    );
  };

  return (
    <main
      className="min-h-screen relative overflow-x-clip px-5 sm:px-8 pt-10 sm:pt-14 pb-28"
      style={{
        background:
          'radial-gradient(ellipse 92% 62% at 50% 4%, #25133E 0%, #160A24 55%, #0F0716 100%)',
      }}
    >
      <LivingCosmicBackdrop />

      <div className="max-w-6xl mx-auto relative z-10 space-y-20 sm:space-y-24">
        {/* CINEMATIC, CALM, EMOTIONAL HERO */}
        <section
          data-pet-section="home-hero"
          aria-labelledby="hero-sonakshi-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-2 sm:pt-4"
        >
          {/* Framed Portrait Column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 max-w-sm sm:max-w-md mx-auto lg:max-w-none w-full"
          >
            <div className="relative rounded-[24px] p-[1.5px] bg-gradient-to-b from-[#E6C79C]/65 via-[#F2B8C6]/35 to-[#8A2237]/45 shadow-[0_30px_80px_-20px_rgba(122,18,32,0.58)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[32px] blur-2xl opacity-55"
                style={{
                  background:
                    'radial-gradient(circle at 38% 30%, rgba(168, 28, 46, 0.45), rgba(230, 199, 156, 0.2) 55%, transparent 82%)',
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 -left-3 z-20 opacity-85"
              >
                <GlowingStarSvg size={20} color="#E6C79C" />
              </div>

              <div className="relative rounded-[22px] p-2 bg-gradient-to-b from-[#2A0E19] via-[#1C0A14] to-[#140812]">
                <EditorialPhoto
                  src={heroPortrait?.url || heroDefaultSlide.url}
                  alt={heroPortrait?.title || 'Sonakshi Agarwal'}
                  caption={heroPortrait?.caption}
                  dateLabel={heroPortrait?.dateLabel}
                  location={heroPortrait?.location}
                  aspectRatio="portrait"
                  aspectClass="aspect-[3/4]"
                  priority
                  className="[&_button]:rounded-[16px] [&_button]:border-[#F2D2D8]/22 [&_button]:bg-[#220912]"
                  onOpenLightbox={() => setLightboxOpen(true)}
                />
              </div>
            </div>
          </motion.div>

          {/* Restrained Editorial Hero Copy + Single Primary CTA */}
          <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-4"
            >
              <p className="font-display italic text-2xl sm:text-3xl text-[#E6C79C]">
                Hey Sonakshi.
              </p>

              <h1
                id="hero-sonakshi-heading"
                className="font-display text-4xl sm:text-6xl lg:text-[3.9rem] text-[#F7F1EB] tracking-tight text-balance leading-[1.08]"
              >
                Some moments deserve their own little universe.
              </h1>

              <p className="text-base sm:text-lg text-[#D2C6DC] leading-relaxed max-w-xl mx-auto lg:mx-0">
                A collection of beginnings, memories and little things I hope you always remember.
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3"
            >
              <button
                type="button"
                onClick={scrollToStoryEntrances}
                className="min-h-[48px] inline-flex items-center gap-3 px-7 py-3.5 rounded-xl bg-[#E6C79C] text-[#110A18] hover:bg-[#F3DAB4] transition-colors text-xs tracking-[0.2em] uppercase font-semibold cursor-pointer shadow-[0_14px_38px_-12px_rgba(230,199,156,0.55)] whitespace-nowrap"
              >
                <span>Explore Our Story</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleOpenRandomMemory}
                className="min-h-[48px] inline-flex items-center gap-2.5 px-5 py-3.5 rounded-xl border border-[#E6C79C]/35 bg-[#1B1028]/75 hover:border-[#E6C79C]/75 hover:bg-[#251536] text-[#E6C79C] hover:text-[#FAF0DE] transition-colors text-xs tracking-[0.16em] uppercase font-medium cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Open a Random Memory</span>
              </button>
            </motion.div>
          </div>
        </section>

        {/* THREE LARGE VISUAL STORY ENTRANCE CARDS (OR 3-SECTION CONSTELLATION MAP) */}
        <section
          id="story-entrances"
          data-pet-section="story-entrances"
          aria-labelledby="story-entrances-heading"
          className="scroll-mt-24 space-y-9"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 border-b border-[#F7F1EB]/10 pb-5">
            <div className="space-y-1.5">
              <p className="text-xs tracking-[0.24em] uppercase text-[#E6C79C]">
                Three Chapters of the Story
              </p>
              <h2
                id="story-entrances-heading"
                className="font-display text-3xl sm:text-5xl text-[#F7F1EB]"
              >
                Where Would You Like to Begin?
              </h2>
            </div>

            {/* Clean Toggle: Three Entrance Cards | Constellation Map */}
            <div
              role="tablist"
              aria-label="Choose how to explore the three story sections"
              className="inline-flex items-center self-start md:self-auto p-1 rounded-xl border border-[#F7F1EB]/14 bg-[#140A22]/85"
            >
              <button
                type="button"
                role="tab"
                aria-selected={browseMode === 'entrances'}
                onClick={() => setBrowseMode('entrances')}
                className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                  browseMode === 'entrances'
                    ? 'bg-[#E6C79C]/16 text-[#F7F1EB] border border-[#E6C79C]/45'
                    : 'text-[#C4B7CE] hover:text-[#F7F1EB] border border-transparent'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                <span>Story Sections</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={browseMode === 'constellation'}
                onClick={() => setBrowseMode('constellation')}
                className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                  browseMode === 'constellation'
                    ? 'bg-[#E6C79C]/16 text-[#F7F1EB] border border-[#E6C79C]/45'
                    : 'text-[#C4B7CE] hover:text-[#F7F1EB] border border-transparent'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                <span>Constellation Map</span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {browseMode === 'constellation' ? (
              <motion.div
                key="constellation-mode"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <UniverseConstellationMap visitedPaths={visitedPaths} />
              </motion.div>
            ) : (
              <motion.div
                key="entrances-mode"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch"
              >
                {PRIMARY_STORY_SECTIONS.map((section, idx) => {
                  const isBookSection = section.id === 'how-it-started';
                  const sectionProgress = getSectionVisitedCount(section, visitedPaths);
                  const hasBookResume = Boolean(isBookSection && bookBookmark?.chapterId);
                  const cardTargetPath = hasBookResume && bookBookmark?.chapterId
                    ? `/how-it-started?chapter=${bookBookmark.chapterId}`
                    : section.path;

                  const progressMeta = isBookSection
                    ? bookBookmark?.pageNumber
                      ? `p. ${String(bookBookmark.pageNumber).padStart(2, '0')} bookmarked`
                      : '8 chapters inside'
                    : sectionProgress.visited >= sectionProgress.total && sectionProgress.total > 0
                      ? 'All explored'
                      : `${sectionProgress.visited} of ${sectionProgress.total} explored`;

                  const footerLabel = hasBookResume && bookBookmark?.chapterLabel
                    ? `Continue · ${bookBookmark.chapterLabel}`
                    : isBookSection
                      ? 'Open Hardcover Book'
                      : 'Enter Section';

                  return (
                    <motion.div
                      key={section.id}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.55,
                        delay: prefersReducedMotion ? 0 : idx * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="flex"
                    >
                      <Link
                        to={cardTargetPath}
                        data-pet-context="story-section"
                        data-pet-target={section.id}
                        className="group relative w-full rounded-[26px] border border-white/12 hover:border-white/32 p-5 sm:p-6 flex flex-col justify-between gap-6 transition-all duration-300 hover:-translate-y-1.5 shadow-[0_24px_65px_-24px_rgba(0,0,0,0.82)] overflow-hidden"
                        style={{
                          background: `linear-gradient(155deg, ${section.palette.bgFrom}, ${section.palette.bgVia} 56%, ${section.palette.bgTo})`,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute top-0 left-8 right-8 h-px opacity-40 group-hover:opacity-95 transition-opacity duration-300"
                          style={{
                            background: `linear-gradient(90deg, transparent, ${section.palette.accent}, transparent)`,
                          }}
                        />

                        <div className="space-y-5">
                          {renderSectionArtwork(section.id)}

                          <div className="space-y-2 px-1">
                            <p className="text-[11px] tracking-[0.2em] uppercase font-medium tabular-nums flex items-center gap-2 flex-wrap">
                              <span style={{ color: section.palette.accent }}>
                                Section {section.number}
                              </span>
                              <span className="text-white/25" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-[#CFC2DA]/80 tracking-[0.14em] normal-case font-normal">
                                {progressMeta}
                              </span>
                            </p>
                            <h3 className="font-display text-3xl sm:text-[2.1rem] text-[#F7F1EB] leading-tight group-hover:text-white transition-colors">
                              {section.title}
                            </h3>
                            <p className="font-display italic text-lg sm:text-xl text-[#DCD0E4] leading-snug">
                              {section.cardSubtitle}
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 px-1 border-t border-white/10 flex items-center justify-between gap-2 text-xs tracking-[0.16em] uppercase font-medium">
                          <span
                            className="inline-flex items-center gap-1.5 min-w-0 truncate"
                            style={{ color: section.palette.accent }}
                          >
                            {hasBookResume && (
                              <Bookmark
                                className="w-3.5 h-3.5 fill-current shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate">{footerLabel}</span>
                          </span>
                          <ArrowRight
                            className="w-4 h-4 shrink-0 group-hover:translate-x-1.5 transition-transform duration-300"
                            style={{ color: section.palette.accent }}
                            aria-hidden="true"
                          />
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Small Personal Closing Line */}
        <footer className="pt-2 pb-4 text-center space-y-2">
          <div className="flex items-center justify-center gap-2 opacity-75" aria-hidden="true">
            <GlowingStarSvg size={14} color="#E6C79C" />
          </div>
          <p className="font-display italic text-lg sm:text-xl text-[#D1C3DB]/90 max-w-xl mx-auto">
            Take your time with every page — all of this was kept here for you.
          </p>
        </footer>
      </div>

      {lightboxOpen && heroSlides.length > 0 && (
        <MediaLightboxModal slides={heroSlides} onClose={() => setLightboxOpen(false)} />
      )}
    </main>
  );
}
