import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Cake,
  Camera,
  Heart,
  Sparkles,
  Star,
} from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { getStorySectionById } from '../data/storySections';
import {
  getContributorPath,
  markChapterPathVisited,
  readVisitedChapterPaths,
} from '../data/chaptersCatalog';
import {
  BIRTHDAY_VIDEO_CONFIG,
  birthdayPhotoCollection,
  resolveBirthdayYouTubeVideo,
} from '../data/birthdayMediaConfig';
import { BirthdayCelebrationRoom } from '../components/birthday/BirthdayCelebrationRoom';
import { DEVELOPED_BIRTHDAY_CHARACTERS } from '../components/birthday/birthdayRegistry';
import { BirthdayOpeningCountdown } from '../components/birthday-page/BirthdayOpeningCountdown';
import { BirthdayFilmShowcase } from '../components/birthday-page/BirthdayFilmShowcase';
import { BirthdayPhotoArchive } from '../components/birthday-page/BirthdayPhotoArchive';
import { CarnationSvg, RanunculusSvg } from '../components/chapters/ChapterArtwork';
import { BloomingPeonySvg } from '../components/opening/FloralSvgArtwork';

function SectionHairlineDivider() {
  return (
    <div aria-hidden="true" className="max-w-5xl mx-auto px-5 sm:px-8">
      <div className="flex items-center gap-4">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/14 to-transparent" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#E6C79C]/55" />
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/14 to-transparent" />
      </div>
    </div>
  );
}

export function ThingsWeHoldDearSectionPage() {
  const { contributors } = useUniverse();
  const reducedMotion = Boolean(useReducedMotion());
  const section = getStorySectionById('things-we-hold-dear');
  const [visitedPaths, setVisitedPaths] = useState<string[]>(() => readVisitedChapterPaths());

  useEffect(() => {
    markChapterPathVisited('/things-we-hold-dear');
    const syncVisited = () => setVisitedPaths(readVisitedChapterPaths());
    syncVisited();
    window.addEventListener('focus', syncVisited);
    window.addEventListener('storage', syncVisited);
    return () => {
      window.removeEventListener('focus', syncVisited);
      window.removeEventListener('storage', syncVisited);
    };
  }, []);

  const birthdayVideo = useMemo(
    () => resolveBirthdayYouTubeVideo(BIRTHDAY_VIDEO_CONFIG.url),
    []
  );

  const openedContributorCount = useMemo(
    () => contributors.filter((p) => visitedPaths.includes(getContributorPath(p))).length,
    [contributors, visitedPaths]
  );

  const [memRemember, memFavourites, memPeople, memBirthday] = section.memories;
  const letterCount = DEVELOPED_BIRTHDAY_CHARACTERS.length;

  const handleReturnToCountdown = () => {
    const target = document.getElementById('birthday-countdown');
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <main
      data-pet-section="things-we-hold-dear"
      className="min-h-screen relative overflow-x-clip pb-24"
      style={{
        background:
          'radial-gradient(ellipse 68% 32% at 16% 3%, rgba(242, 184, 198, 0.14) 0%, transparent 62%), radial-gradient(ellipse 64% 30% at 86% 6%, rgba(184, 216, 238, 0.13) 0%, transparent 60%), radial-gradient(ellipse 56% 24% at 50% 44%, rgba(203, 182, 232, 0.08) 0%, transparent 65%), linear-gradient(176deg, #1E132E 0%, #171128 42%, #131325 76%, #110E1F 100%)',
      }}
    >
      {/* Subtle Pastel Top Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 h-px bg-gradient-to-r from-[#B8D8EE]/35 via-[#F2B8C6]/45 to-[#CBB6E8]/35 z-20"
      />

      {/* 1. Birthday Opening & Real-Time 2027 IST Countdown */}
      <BirthdayOpeningCountdown
        photoCount={birthdayPhotoCollection.length}
        letterCount={letterCount}
      />

      <SectionHairlineDivider />

      {/* 2. Featured YouTube Birthday Video */}
      <BirthdayFilmShowcase
        video={birthdayVideo}
        title={BIRTHDAY_VIDEO_CONFIG.title}
        subtitle={BIRTHDAY_VIDEO_CONFIG.subtitle}
      />

      <SectionHairlineDivider />

      {/* 3. Exclusive Uploaded Birthday Photo Gallery + Full-Screen Lightbox */}
      <BirthdayPhotoArchive photos={birthdayPhotoCollection} />

      <SectionHairlineDivider />

      {/* 4. Existing Character-Based Letter Aisle (100% Preserved & Unmodified) */}
      <section
        id="birthday-corridor"
        data-pet-section="birthday-corridor"
        aria-labelledby="character-letters-heading"
        className="py-16 sm:py-24 relative scroll-mt-20"
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-3.5 mb-10 sm:mb-12"
        >
          <p className="text-xs tracking-[0.22em] uppercase text-[#E6C79C]">
            {letterCount} Personal Birthday Letters · Preserved Word For Word
          </p>
          <h2
            id="character-letters-heading"
            className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F7F1EB] leading-[1.06] text-balance"
          >
            Letters Written For You
          </h2>
          <p className="font-display italic text-xl sm:text-2xl text-[#E9DDF5]">
            Walk along the corridor and tap any character whenever you are ready to open their letter.
          </p>
        </motion.div>

        <div className="max-w-[1680px] mx-auto px-3 sm:px-6 lg:px-10">
          <BirthdayCelebrationRoom />
        </div>
      </section>

      <SectionHairlineDivider />

      {/* 5. Preserved Keepsakes & Little Favourites (All Existing Section 03 Routes Intact) */}
      <section
        id="keepsake-shelf"
        aria-labelledby="keepsake-shelf-heading"
        className="py-16 sm:py-24 relative scroll-mt-20"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8 sm:space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-5">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs tracking-[0.22em] uppercase text-[#CBB6E8]">
                Also Inside Things We Hold Dear
              </p>
              <h2
                id="keepsake-shelf-heading"
                className="font-display text-3xl sm:text-4xl lg:text-5xl text-[#F7F1EB] leading-tight"
              >
                Little Details, Favourites &amp; Keepsakes
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#CFC3DC] max-w-sm">
              Every chapter, keepsake and sealed note from this section remains right where you left it.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
              to={memRemember.path}
              data-pet-context="favourite"
              data-pet-target="things-i-remember"
              className="group rounded-2xl border border-[#F2B8C6]/25 bg-[#1B132B]/85 hover:border-[#F2B8C6]/55 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#F2B8C6]">
                    <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>01 · Little Traits</span>
                  </span>
                  <BloomingPeonySvg tone="blush" size={30} animateBloom={false} />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB] leading-snug">
                  {memRemember.title}
                </h3>
                <p className="font-hand text-xl text-[#F2B8C6]/90">
                  “camera pouts, kunafa laughs, Ash &amp; the quiet side”
                </p>
                <p className="text-sm text-[#CFC3DC] leading-relaxed">{memRemember.description}</p>
              </div>
              <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs tracking-[0.16em] uppercase text-[#F2B8C6]">
                <span>Read what I notice</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </div>
            </Link>

            <Link
              to={memFavourites.path}
              data-pet-context="favourite"
              data-pet-target="little-favourites"
              className="group rounded-2xl border border-[#CBB6E8]/25 bg-[#191430]/85 hover:border-[#CBB6E8]/55 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#CBB6E8]">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>02 · Your Favourites</span>
                  </span>
                  <RanunculusSvg tone="lilac" size={30} />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB] leading-snug">
                  {memFavourites.title}
                </h3>
                <p className="text-sm text-[#CFC3DC] leading-relaxed">
                  KitKat, butter chicken gravy (no chicken), Ye Fitoor Mera, Thangamey, peonies,
                  and a dream trip under the Northern Lights in Norway.
                </p>
              </div>
              <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs tracking-[0.16em] uppercase text-[#CBB6E8]">
                <span>Explore your favourites</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </div>
            </Link>

            <Link
              to={memPeople.path}
              className="group rounded-2xl border border-[#B8D8EE]/25 bg-[#121D34]/85 hover:border-[#B8D8EE]/55 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#B8D8EE]">
                    <Star className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>03 · People Sky</span>
                  </span>
                  <CarnationSvg tone="powder" size={30} />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB] leading-snug">
                  {memPeople.title}
                </h3>
                <p className="text-sm text-[#CFC3DC] leading-relaxed">
                  {contributors.length > 0
                    ? `${contributors.length} wax-sealed keepsake pages in the starfield${
                        openedContributorCount > 0
                          ? ` · ${openedContributorCount} of ${contributors.length} opened`
                          : ' — visit the night sky to break any seal.'
                      }`
                    : memPeople.description}
                </p>
              </div>
              <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs tracking-[0.16em] uppercase text-[#B8D8EE]">
                <span>Open People Sky</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </div>
            </Link>

            <Link
              to={memBirthday.path}
              className="group rounded-2xl border border-[#E6C79C]/28 bg-[#22152C]/85 hover:border-[#E6C79C]/60 p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#E6C79C]">
                    <Cake className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>04 · December 6</span>
                  </span>
                  <Heart className="w-4 h-4 text-[#F2B8C6]/80" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB] leading-snug">
                  {memBirthday.title}
                </h3>
                <p className="text-sm text-[#CFC3DC] leading-relaxed">{memBirthday.description}</p>
              </div>
              <div className="pt-3 border-t border-white/8 flex items-center justify-between text-xs tracking-[0.16em] uppercase text-[#E6C79C]">
                <span>Open December 6 Page</span>
                <ArrowRight
                  className="w-4 h-4 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </div>
            </Link>
          </div>
        </div>
      </section>

      <SectionHairlineDivider />

      {/* 6. Closing Birthday Moment */}
      <section
        aria-labelledby="closing-birthday-heading"
        className="pt-20 sm:pt-28 pb-10 relative"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-12 mx-auto w-[28rem] h-52 rounded-full blur-3xl opacity-18"
          style={{ background: 'radial-gradient(circle, #F2B8C6 0%, transparent 72%)' }}
        />

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-6 relative z-10"
        >
          <div aria-hidden="true" className="flex items-center justify-center gap-3">
            <CarnationSvg tone="powder" size={34} />
            <BloomingPeonySvg tone="blush" size={54} animateBloom={false} />
            <RanunculusSvg tone="lilac" size={34} />
          </div>

          <h2
            id="closing-birthday-heading"
            className="font-display text-4xl sm:text-5xl lg:text-[3.25rem] text-[#F7F1EB] leading-[1.08] text-balance"
          >
            And This Is Still Only A Little Part Of The Story.
          </h2>

          <p className="text-sm sm:text-base text-[#D3C7E0] leading-relaxed max-w-xl mx-auto">
            More memories will be made, more photographs will be taken, and there will always be
            another reason to celebrate you.
          </p>

          <div className="pt-3 flex justify-center">
            <button
              type="button"
              onClick={handleReturnToCountdown}
              className="min-h-[44px] inline-flex items-center gap-2.5 px-6 py-2.5 rounded-xl border border-[#F2B8C6]/40 bg-[#F2B8C6]/10 hover:bg-[#F2B8C6]/18 text-xs tracking-[0.18em] uppercase text-[#FAF2E5] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowUp className="w-4 h-4 text-[#F2B8C6]" aria-hidden="true" />
              <span>Return to the Countdown</span>
            </button>
          </div>
        </motion.div>

        {/* Preserved Section-to-Section Footer Navigation */}
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-20 relative z-10">
          <nav
            aria-label="Story section navigation"
            className="pt-10 border-t border-white/12 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <Link
              to="/special-memories"
              className="group rounded-2xl border border-[#7DD3A8]/25 bg-[#0E241C]/70 hover:border-[#7DD3A8]/60 p-5 flex items-center gap-3 transition-colors"
            >
              <ArrowLeft
                className="w-4 h-4 text-[#7DD3A8] group-hover:-translate-x-1 transition-transform shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#7DD3A8]">
                  Previous · 02
                </p>
                <p className="font-display text-2xl text-[#F7F1EB]">Special Memories</p>
              </div>
            </Link>

            <Link
              to="/chapters"
              className="group rounded-2xl border border-[#E6C79C]/28 bg-black/25 hover:border-[#E6C79C]/60 p-5 flex items-center justify-between gap-3 transition-colors text-right"
            >
              <div className="flex-1">
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#E6C79C]">Return</p>
                <p className="font-display text-2xl text-[#F7F1EB]">Universe Home</p>
              </div>
              <ArrowRight
                className="w-4 h-4 text-[#E6C79C] group-hover:translate-x-1 transition-transform shrink-0"
                aria-hidden="true"
              />
            </Link>
          </nav>
        </div>
      </section>
    </main>
  );
}
