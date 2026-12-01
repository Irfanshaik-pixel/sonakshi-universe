import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Feather, Plus } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { getContributorPath, markChapterPathVisited } from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import type { ContributorEntry, MediaCategory, RelatedChapter } from '../types/archive';
import { GlowingStarSvg } from '../components/storybook/StorybookArtwork';
import {
  EditorialPhoto,
  EditorialVideoPlayer,
  EmptyMediaSlot,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

const STAR_COORDS = [
  { x: 50, y: 20, size: 28, color: '#E6C79C' }, // Irfan
  { x: 24, y: 31, size: 22, color: '#B8D8EE' }, // Snigdha
  { x: 75, y: 27, size: 24, color: '#F2B8C6' }, // Eva
  { x: 14, y: 54, size: 21, color: '#7DD3A8' }, // Shahul
  { x: 38, y: 46, size: 22, color: '#CBB6E8' }, // Oggy
  { x: 64, y: 45, size: 22, color: '#E6C79C' }, // Disha
  { x: 86, y: 48, size: 21, color: '#B8D8EE' }, // Pranav
  { x: 20, y: 76, size: 21, color: '#F2B8C6' }, // Yusra
  { x: 43, y: 70, size: 21, color: '#7DD3A8' }, // Robin
  { x: 63, y: 74, size: 21, color: '#CBB6E8' }, // Deekshith
  { x: 82, y: 75, size: 22, color: '#E6C79C' }, // Sowjanya
];

const STAR_LINKS: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [0, 5],
  [2, 6],
  [4, 5],
  [3, 7],
  [4, 8],
  [5, 9],
  [6, 10],
  [8, 9],
];

function isContributorSubmitted(person: ContributorEntry): boolean {
  return Boolean(
    person.letter?.trim() ||
      person.birthdayWish?.trim() ||
      person.sharedMemory?.trim() ||
      person.photoUrls.length > 0 ||
      person.videoUrl?.trim()
  );
}

export function Page06PeopleSky({
  onOpenWishModal,
  onOpenMediaUpload,
}: {
  onOpenWishModal: () => void;
  onOpenMediaUpload?: (preset: {
    chapter: RelatedChapter;
    category: MediaCategory;
    subSlot?: string;
  }) => void;
}) {
  const { contributors, wishes, mediaItems, isAdmin } = useUniverse();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    markChapterPathVisited('/chapters/the-people-who-know-you');
  }, []);

  const friendsPhotos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'image' &&
          (m.category === 'friends_photos' || m.relatedChapter === 'chapter_06') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const friendsVideos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'video' &&
          (m.category === 'friends_videos' ||
            (m.relatedChapter === 'chapter_06' && m.mediaType === 'video')) &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const slides: LightboxSlide[] = friendsPhotos.map((m) => ({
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
          'linear-gradient(175deg, #0D2640 0%, #09172B 52%, #060E1B 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[55vh] animate-aurora opacity-65"
        style={{
          background:
            'radial-gradient(ellipse 65% 40% at 28% 18%, rgba(125, 211, 168, 0.25), transparent 72%), radial-gradient(ellipse 55% 42% at 72% 16%, rgba(184, 216, 238, 0.22), transparent 70%), radial-gradient(ellipse 50% 35% at 50% 10%, rgba(203, 182, 232, 0.2), transparent 70%)',
        }}
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-10 relative z-10 space-y-14">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4 max-w-3xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#7DD3A8]">
              06 · Your People
            </p>
            <h1 className="font-display text-4xl sm:text-6xl text-[#F7F1EB] leading-[1.06] text-balance">
              Messages From Your People
            </h1>
            <p className="text-base sm:text-lg text-[#B8D8EE]/85 leading-relaxed">
              I wanted to bring together some of the people who are part of your life and let them
              leave something for you here. Everyone has their own memories, photographs and things
              they want to say. Open their names and see what they've prepared for you.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenWishModal}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E6C79C] hover:bg-[#F2D7B2] text-[#08121E] font-medium text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer shrink-0"
          >
            <Feather className="w-4 h-4" />
            <span>Leave a Message</span>
          </button>
        </header>

        {/* Interactive Sky Map */}
        <section
          aria-label="Friends and family sky map"
          className="rounded-3xl border border-[#B8D8EE]/20 bg-[#061120]/82 backdrop-blur-md p-4 sm:p-7 shadow-2xl space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 text-xs text-[#B8D8EE]/85">
            <span>Tap any name to open what they sent</span>
            <span className="text-[#E6C79C]">{contributors.length} People</span>
          </div>

          <div className="relative w-full h-[360px] sm:h-[430px] rounded-2xl overflow-hidden border border-[#B8D8EE]/14 bg-gradient-to-b from-[#0C2138] via-[#071426] to-[#050C17]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-60 animate-aurora"
              style={{
                background:
                  'linear-gradient(105deg, rgba(125,211,168,0.22), rgba(184,216,238,0.2), rgba(203,182,232,0.18), transparent)',
              }}
            />

            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {STAR_LINKS.map(([a, b], i) => {
                if (!contributors[a] || !contributors[b]) return null;
                const p1 = STAR_COORDS[a];
                const p2 = STAR_COORDS[b];
                if (!p1 || !p2) return null;
                return (
                  <line
                    key={i}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke="#B8D8EE"
                    strokeOpacity="0.24"
                    strokeWidth="0.28"
                    strokeDasharray="0.9 1.1"
                  />
                );
              })}
            </svg>

            {contributors.map((person, index) => {
              const fallbackX = 15 + ((index * 19) % 72);
              const fallbackY = 22 + ((index * 23) % 62);
              const coord = STAR_COORDS[index] || {
                x: fallbackX,
                y: fallbackY,
                size: 20,
                color: '#E6C79C',
              };
              const ready = isContributorSubmitted(person);
              const hovered = hoveredId === person.id;

              return (
                <Link
                  key={person.id}
                  to={getContributorPath(person)}
                  onMouseEnter={() => setHoveredId(person.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(person.id)}
                  onBlur={() => setHoveredId(null)}
                  aria-label={`Open ${person.name}'s message`}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 focus:outline-none"
                  style={{ left: `${coord.x}%`, top: `${coord.y}%` }}
                >
                  <span
                    className={`rounded-full p-1.5 transition-transform duration-300 group-hover:scale-125 group-focus:scale-125 ${
                      ready ? 'bg-white/10 ring-1 ring-[#E6C79C]/50' : ''
                    }`}
                  >
                    <GlowingStarSvg size={coord.size} color={coord.color} />
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                      hovered
                        ? 'bg-[#E6C79C] text-[#071222]'
                        : 'bg-[#061120]/85 text-[#F7F1EB] border border-white/12'
                    }`}
                  >
                    {person.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* People List */}
        <section aria-labelledby="contributors-grid-heading" className="space-y-6">
          <div className="border-b border-[#B8D8EE]/15 pb-4">
            <p className="text-xs tracking-[0.2em] uppercase text-[#B8D8EE]">Everyone's Page</p>
            <h2
              id="contributors-grid-heading"
              className="font-display text-3xl sm:text-4xl text-[#F7F1EB] mt-1"
            >
              See what everyone has written for you
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {contributors.map((person) => {
              const ready = isContributorSubmitted(person);
              const matchedWish = wishes.find(
                (w) => w.status === 'approved' && w.contributorId === person.id
              );
              const hasContent = ready || Boolean(matchedWish);
              const previewText =
                person.birthdayWish ||
                person.letter ||
                matchedWish?.birthdayWish ||
                matchedWish?.body ||
                '';

              return (
                <Link
                  key={person.id}
                  to={getContributorPath(person)}
                  className="group rounded-2xl border border-[#B8D8EE]/18 bg-[#0A182D]/85 hover:border-[#E6C79C]/55 hover:bg-[#0E213D]/90 p-5 flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-0.5 shadow-lg"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.15em] uppercase">
                      <span className="text-[#B8D8EE]">
                        {person.starLabel}
                        {person.relationship ? ` · ${person.relationship}` : ''}
                      </span>
                      <span className={hasContent ? 'text-[#7DD3A8]' : 'text-[#C4B7CE]/75'}>
                        {hasContent ? 'Sent' : 'Nothing yet'}
                      </span>
                    </div>

                    <h3 className="font-display text-3xl text-[#F7F1EB] group-hover:text-[#E6C79C] transition-colors">
                      {person.name}
                    </h3>

                    {previewText ? (
                      <p className="text-sm text-[#C4B7CE] line-clamp-2 leading-relaxed">
                        {previewText}
                      </p>
                    ) : (
                      <p className="text-sm italic text-[#9EB7CE]/75 leading-relaxed">
                        Nothing here yet. Their message will appear once they've sent it.
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-white/8 flex items-center justify-between text-xs tracking-[0.14em] uppercase text-[#E6C79C]">
                    <span>Read {person.name}'s message</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Group Photos & Video Wishes */}
        <section aria-labelledby="friends-gallery-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#B8D8EE]/15 pb-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#7DD3A8]">
                Photos & Video Wishes
              </p>
              <h2
                id="friends-gallery-heading"
                className="font-display text-3xl sm:text-4xl text-[#F7F1EB] mt-1"
              >
                Photos With Your Friends
              </h2>
            </div>

            {isAdmin && onOpenMediaUpload && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenMediaUpload({
                      chapter: 'chapter_06',
                      category: 'friends_photos',
                      subSlot: 'sky_gallery',
                    })
                  }
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#B8D8EE]/15 border border-[#B8D8EE]/40 text-xs text-[#B8D8EE] hover:bg-[#B8D8EE]/25 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Friends Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenMediaUpload({
                      chapter: 'chapter_06',
                      category: 'friends_videos',
                      subSlot: 'sky_videos',
                    })
                  }
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#E6C79C]/15 border border-[#E6C79C]/40 text-xs text-[#E6C79C] hover:bg-[#E6C79C]/25 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Video Wish</span>
                </button>
              </div>
            )}
          </div>

          {friendsPhotos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {friendsPhotos.map((photo, idx) => (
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
          ) : (
            <EmptyMediaSlot
              title="Group Photos"
              description="No group photos uploaded yet."
              aspectClass="aspect-[16/9]"
              isAdmin={isAdmin}
              onAdminUpload={() =>
                onOpenMediaUpload?.({
                  chapter: 'chapter_06',
                  category: 'friends_photos',
                  subSlot: 'sky_gallery',
                })
              }
            />
          )}

          {friendsVideos.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {friendsVideos.map((vid) => (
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

        <div className="rounded-2xl border border-[#B8D8EE]/18 bg-[#071222]/85 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm text-[#C4B7CE]">
            Want to add your own message, photo, or video for Sonakshi?
          </p>
          <button
            type="button"
            onClick={onOpenWishModal}
            className="text-xs font-medium tracking-[0.14em] uppercase text-[#E6C79C] hover:text-[#F2B8C6] underline underline-offset-4 cursor-pointer"
          >
            Leave a Message
          </button>
        </div>
      </div>

      <ChapterFooterPager
        currentPath="/chapters/the-people-who-know-you"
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
