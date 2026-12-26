import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Feather,
  Film,
  Image as ImageIcon,
  LayoutGrid,
  Sparkles,
  Star,
} from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import {
  findContributorBySlug,
  getContributorPath,
  markChapterPathVisited,
} from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import { BloomingPeonySvg } from '../components/opening/FloralSvgArtwork';
import { GlowingStarSvg } from '../components/storybook/StorybookArtwork';
import { MemoryKeepsakeBar } from '../components/keepsake/MemoryKeepsakeBar';
import {
  EditorialPhoto,
  EditorialVideoPlayer,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';

interface PersonTheme {
  bg: string;
  accent: string;
  secondary: string;
  border: string;
}

const PERSON_THEMES: PersonTheme[] = [
  {
    bg: 'radial-gradient(ellipse 85% 55% at 50% 8%, #2D182F 0%, #170D21 55%, #0E0715 100%)',
    accent: '#E6C79C',
    secondary: '#F2B8C6',
    border: 'rgba(230, 199, 156, 0.28)',
  },
  {
    bg: 'radial-gradient(ellipse 85% 55% at 50% 8%, #102B42 0%, #091829 55%, #050E18 100%)',
    accent: '#B8D8EE',
    secondary: '#7DD3A8',
    border: 'rgba(184, 216, 238, 0.28)',
  },
  {
    bg: 'radial-gradient(ellipse 85% 55% at 50% 8%, #30172C 0%, #1B0E1E 55%, #110814 100%)',
    accent: '#F2B8C6',
    secondary: '#CBB6E8',
    border: 'rgba(242, 184, 198, 0.28)',
  },
  {
    bg: 'radial-gradient(ellipse 85% 55% at 50% 8%, #0E2A26 0%, #091B19 55%, #050F0F 100%)',
    accent: '#7DD3A8',
    secondary: '#B8D8EE',
    border: 'rgba(125, 211, 168, 0.28)',
  },
  {
    bg: 'radial-gradient(ellipse 85% 55% at 50% 8%, #23183A 0%, #140E26 55%, #0B0716 100%)',
    accent: '#CBB6E8',
    secondary: '#E6C79C',
    border: 'rgba(203, 182, 232, 0.28)',
  },
];

export function PersonStoryPage({ onOpenWishModal }: { onOpenWishModal: () => void }) {
  const { slug } = useParams<{ slug: string }>();
  const { contributors, wishes } = useUniverse();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const person = useMemo(() => findContributorBySlug(contributors, slug), [contributors, slug]);
  const personIndex = person ? contributors.findIndex((c) => c.id === person.id) : -1;
  const prevPerson = personIndex > 0 ? contributors[personIndex - 1] : null;
  const nextPerson =
    personIndex >= 0 && personIndex < contributors.length - 1
      ? contributors[personIndex + 1]
      : null;

  const theme = PERSON_THEMES[Math.max(0, personIndex) % PERSON_THEMES.length];

  const matchingWish = useMemo(() => {
    if (!person) return undefined;
    return wishes.find((w) => w.status === 'approved' && w.contributorId === person.id);
  }, [person, wishes]);

  useEffect(() => {
    if (person) {
      markChapterPathVisited(getContributorPath(person));
    }
  }, [person]);

  if (!person) {
    return (
      <main
        className="min-h-screen flex items-center justify-center px-5 py-20"
        style={{ background: PERSON_THEMES[1].bg }}
      >
        <div className="max-w-lg w-full rounded-3xl border border-[#B8D8EE]/25 bg-[#0A182D]/90 p-8 text-center space-y-5">
          <GlowingStarSvg size={32} color="#E6C79C" />
          <h1 className="font-display text-4xl text-[#F7F1EB]">Page Not Found</h1>
          <p className="text-sm text-[#C4B7CE] leading-relaxed">
            Couldn't find that person's page. You can check the full list of people instead.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/chapters/the-people-who-know-you"
              className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E6C79C] text-[#110A18] text-xs font-medium tracking-[0.12em] uppercase"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Messages</span>
            </Link>
            <Link
              to="/things-we-hold-dear"
              className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/18 text-[#F7F1EB] text-xs tracking-[0.12em] uppercase"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Things We Hold Dear</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const letter = (person.letter || matchingWish?.body || '').trim();
  const sharedMemory = (person.sharedMemory || matchingWish?.sharedMemory || '').trim();
  const birthdayWish = (person.birthdayWish || matchingWish?.birthdayWish || '').trim();
  const optionalSurprise = (person.optionalSurprise || matchingWish?.optionalSurprise || '').trim();
  const relationship = (person.relationship || matchingWish?.relationship || '').trim();
  const videoUrl = (person.videoUrl || matchingWish?.videoUrl || '').trim();

  const rawPhotos =
    person.photoUrls.length > 0 ? person.photoUrls : matchingWish?.photoUrls || [];
  const rawCaptions =
    person.photoCaptions.length > 0
      ? person.photoCaptions
      : matchingWish?.photoCaptions || [];

  const photos = rawPhotos
    .map((url, idx) => ({
      url,
      caption: rawCaptions[idx] || '',
    }))
    .filter((item) => isSafeMediaUrl(item.url, false));

  const slides: LightboxSlide[] = photos.map((p, idx) => ({
    url: p.url,
    title: `${person.name} · Photo ${idx + 1}`,
    caption: p.caption,
  }));

  const hasAnySubmission = Boolean(
    letter || sharedMemory || birthdayWish || optionalSurprise || photos.length > 0 || videoUrl
  );

  return (
    <main
      data-pet-section="person-archive"
      data-pet-context="person-archive"
      data-pet-target={person.id}
      className="min-h-screen relative overflow-hidden"
      style={{ background: theme.bg }}
    >
      <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-20 relative z-10 space-y-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/chapters/the-people-who-know-you"
            className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase hover:underline underline-offset-4"
            style={{ color: theme.accent }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Messages From Your People</span>
          </Link>

          <Link
            to="/things-we-hold-dear"
            className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#C4B7CE] hover:text-[#F7F1EB]"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Things We Hold Dear</span>
          </Link>
        </div>

        <header
          className="rounded-3xl p-7 sm:p-10 shadow-2xl space-y-5 relative overflow-hidden"
          style={{
            border: `1px solid ${theme.border}`,
            background: 'rgba(10, 14, 28, 0.72)',
          }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div
                className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase"
                style={{ color: theme.accent }}
              >
                <Star className="w-3.5 h-3.5" />
                <span>
                  {person.starLabel}
                  {relationship ? ` · ${relationship}` : ''}
                </span>
              </div>
              <h1 className="font-display text-5xl sm:text-6xl text-[#F7F1EB]">
                {person.name}
              </h1>
              <p className="text-sm sm:text-base text-[#C4B7CE]">
                {hasAnySubmission
                  ? `What ${person.name} wrote and sent for your birthday.`
                  : `Reserved for ${person.name}.`}
              </p>
            </div>

            <div className="hidden sm:block shrink-0" aria-hidden="true">
              {personIndex % 2 === 0 ? (
                <GlowingStarSvg size={38} color={theme.accent} />
              ) : (
                <BloomingPeonySvg tone="blush" size={56} animateBloom={false} />
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <MemoryKeepsakeBar
              memoryId={`person:${person.id}`}
              label={`${person.name}'s letter`}
              variant="dark"
            />
          </div>
        </header>

        {!hasAnySubmission ? (
          <section
            aria-label="Nothing here yet"
            className="rounded-3xl border border-dashed border-white/20 bg-black/25 p-8 sm:p-12 text-center space-y-5"
          >
            <GlowingStarSvg size={30} color={theme.accent} />
            <h2 className="font-display text-3xl sm:text-4xl text-[#F7F1EB]">Nothing here yet</h2>
            <p className="text-sm sm:text-base text-[#C4B7CE] max-w-xl mx-auto leading-relaxed">
              Nothing here yet. Their message will appear once they've sent it.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenWishModal}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-medium tracking-[0.14em] uppercase cursor-pointer"
                style={{ backgroundColor: theme.accent, color: '#0B0F1A' }}
              >
                <Feather className="w-4 h-4" />
                <span>Send {person.name}'s Message</span>
              </button>
            </div>
          </section>
        ) : (
          <div className="space-y-8">
            {letter && (
              <section
                aria-label="Letter"
                className="rounded-3xl p-7 sm:p-10 space-y-4 shadow-xl"
                style={{
                  border: `1px solid ${theme.border}`,
                  background: 'rgba(13, 18, 34, 0.85)',
                }}
              >
                <p
                  className="text-xs tracking-[0.2em] uppercase"
                  style={{ color: theme.accent }}
                >
                  Letter
                </p>
                <div className="space-y-4 text-base sm:text-lg text-[#F7F1EB]/95 leading-relaxed whitespace-pre-line">
                  {letter}
                </div>
              </section>
            )}

            {(sharedMemory || photos.length > 0) && (
              <section
                aria-label="Shared memory and photos"
                className="rounded-3xl p-7 sm:p-10 space-y-6 shadow-xl"
                style={{
                  border: `1px solid ${theme.border}`,
                  background: 'rgba(13, 18, 34, 0.85)',
                }}
              >
                <div
                  className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase"
                  style={{ color: theme.secondary }}
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>Memory & Photos</span>
                </div>

                {sharedMemory && (
                  <p className="text-sm sm:text-base text-[#D4DCE6] leading-relaxed whitespace-pre-line">
                    {sharedMemory}
                  </p>
                )}

                {photos.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {photos.map((photo, idx) => (
                      <EditorialPhoto
                        key={`${photo.url}-${idx}`}
                        src={photo.url}
                        alt={`${person.name} photo ${idx + 1}`}
                        caption={photo.caption}
                        aspectRatio="portrait"
                        onOpenLightbox={() => setLightboxIdx(idx)}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {videoUrl && isSafeMediaUrl(videoUrl, false) && (
              <section
                aria-label="Video wish"
                className="rounded-3xl p-7 sm:p-10 space-y-5 shadow-xl"
                style={{
                  border: `1px solid ${theme.border}`,
                  background: 'rgba(13, 18, 34, 0.85)',
                }}
              >
                <div
                  className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase"
                  style={{ color: theme.accent }}
                >
                  <Film className="w-4 h-4" />
                  <span>Video</span>
                </div>
                <EditorialVideoPlayer
                  src={videoUrl}
                  title={`Video from ${person.name}`}
                  caption={relationship ? `From ${person.name} (${relationship})` : undefined}
                />
              </section>
            )}

            {birthdayWish && (
              <section
                aria-label="Birthday wish"
                className="rounded-3xl p-7 sm:p-9 space-y-3"
                style={{
                  border: `1px solid ${theme.border}`,
                  background: 'rgba(20, 24, 42, 0.88)',
                }}
              >
                <p
                  className="text-xs tracking-[0.2em] uppercase"
                  style={{ color: theme.secondary }}
                >
                  Birthday Wish
                </p>
                <blockquote className="font-display italic text-2xl sm:text-3xl text-[#F7F1EB] leading-snug">
                  “{birthdayWish}”
                </blockquote>
              </section>
            )}

            {optionalSurprise && (
              <section
                aria-label="Extra note"
                className="rounded-3xl p-7 sm:p-9 space-y-3"
                style={{
                  border: `1px solid ${theme.border}`,
                  background: 'rgba(13, 18, 34, 0.85)',
                }}
              >
                <div
                  className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase"
                  style={{ color: theme.accent }}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Extra Note</span>
                </div>
                <p className="text-sm sm:text-base text-[#E2DCE8] leading-relaxed whitespace-pre-line">
                  {optionalSurprise}
                </p>
              </section>
            )}
          </div>
        )}

        <nav
          aria-label="Other messages"
          className="pt-8 border-t border-white/12 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          {prevPerson ? (
            <Link
              to={getContributorPath(prevPerson)}
              className="rounded-2xl border border-white/12 bg-black/25 hover:border-white/30 p-4 flex items-center gap-3 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#C4B7CE] shrink-0" />
              <div className="min-w-0">
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#C4B7CE]">Previous</p>
                <p className="font-display text-xl text-[#F7F1EB] truncate">{prevPerson.name}</p>
              </div>
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}

          <Link
            to="/chapters/the-people-who-know-you"
            className="rounded-2xl border border-white/15 bg-black/30 hover:bg-black/45 p-4 flex items-center justify-center gap-2 text-xs tracking-[0.15em] uppercase transition-colors"
            style={{ color: theme.accent }}
          >
            <span>All Messages</span>
          </Link>

          {nextPerson ? (
            <Link
              to={getContributorPath(nextPerson)}
              className="rounded-2xl border border-white/12 bg-black/25 hover:border-white/30 p-4 flex items-center justify-between gap-3 transition-colors text-right"
            >
              <div className="min-w-0 flex-1">
                <p className="text-[11px] tracking-[0.14em] uppercase" style={{ color: theme.accent }}>
                  Next
                </p>
                <p className="font-display text-xl text-[#F7F1EB] truncate">{nextPerson.name}</p>
              </div>
              <ArrowRight className="w-4 h-4 shrink-0" style={{ color: theme.accent }} />
            </Link>
          ) : (
            <div className="hidden sm:block" />
          )}
        </nav>
      </div>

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
