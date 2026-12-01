import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Camera,
  Cat,
  Compass,
  Laugh,
  Music,
  Palette,
  Plus,
  Sparkles,
  Swords,
  Utensils,
} from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { isSafeMediaUrl } from '../lib/mediaUtils';
import type { MediaCategory, RelatedChapter } from '../types/archive';
import { CarnationSvg, RanunculusSvg } from '../components/chapters/ChapterArtwork';
import { BloomingPeonySvg } from '../components/opening/FloralSvgArtwork';
import {
  EditorialPhoto,
  EmptyMediaSlot,
  MediaCarousel,
  MediaLightboxModal,
  type LightboxSlide,
} from '../components/media/EditorialMedia';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

type StudioColour = { name: string; hex: string; note: string };

const STUDIO_COLOURS: StudioColour[] = [
  { name: 'Powder Blue', hex: '#B8D8EE', note: 'One of your go-to colours.' },
  { name: 'Blush Pink', hex: '#F2B8C6', note: 'Soft pink — always suits you.' },
  { name: 'Lilac', hex: '#CBB6E8', note: 'Your third favourite shade.' },
];

const LITTLE_FAVOURITES = [
  {
    id: 'kitkat',
    label: 'Snack',
    title: 'KitKat',
    detail: 'Easy chocolate favourite — never a wrong time for one.',
    accent: '#F2B8C6',
    icon: Sparkles,
  },
  {
    id: 'gravy',
    label: 'Food Rule',
    title: 'Butter Chicken Gravy (No Chicken)',
    detail: 'Just the gravy, strictly without the chicken. I remembered.',
    accent: '#E6C79C',
    icon: Utensils,
  },
  {
    id: 'songs',
    label: 'Songs',
    title: 'Ye Fitoor Mera & Thangamey',
    detail: 'Two songs you actually put on — different moods, both very you.',
    accent: '#CBB6E8',
    icon: Music,
  },
  {
    id: 'drinks-books',
    label: 'Random',
    title: "Easy With Drinks · Not Big on Books",
    detail: "You're fine with whatever drink is around, and you don't really read many books.",
    accent: '#B8D8EE',
    icon: Sparkles,
  },
  {
    id: 'norway',
    label: 'Bucket List',
    title: 'Norway & The Northern Lights',
    detail: 'You wanting to see the Northern Lights in Norway one day.',
    accent: '#7DD3A8',
    icon: Compass,
  },
];

export function Page05LittleThings({
  onOpenMediaUpload,
}: {
  onOpenMediaUpload?: (preset: {
    chapter: RelatedChapter;
    category: MediaCategory;
    subSlot?: string;
  }) => void;
}) {
  const { mediaItems, isAdmin } = useUniverse();

  const [cameraMode, setCameraMode] = useState<'pout' | 'angry'>('pout');
  const [kunafaOpen, setKunafaOpen] = useState(true);
  const [cricketMode, setCricketMode] = useState<'off-field' | 'on-pitch'>('off-field');
  const [selectedColour, setSelectedColour] = useState<StudioColour>(STUDIO_COLOURS[2]);
  const [selectedFavouriteId, setSelectedFavouriteId] = useState<string>('norway');
  const [lightboxSlides, setLightboxSlides] = useState<LightboxSlide[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    markChapterPathVisited('/chapters/the-little-things-that-give-you-away');
  }, []);

  const candidPhotos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'image' &&
          (m.category === 'sonakshi_candid' ||
            (m.relatedChapter === 'chapter_05' && m.category !== 'ash_photos')) &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const ashPhotos = useMemo(
    () =>
      mediaItems.filter(
        (m) =>
          m.isPublished &&
          m.mediaType === 'image' &&
          (m.category === 'ash_photos' || m.subSlot === 'ash') &&
          isSafeMediaUrl(m.url, false)
      ),
    [mediaItems]
  );

  const cameraPhotos = candidPhotos.filter((m) => m.subSlot === 'camera' || !m.subSlot);
  const kunafaPhotos = candidPhotos.filter((m) => m.subSlot === 'kunafa');

  const activeFav =
    LITTLE_FAVOURITES.find((f) => f.id === selectedFavouriteId) || LITTLE_FAVOURITES[0];

  const openGallery = (items: typeof candidPhotos, idx: number) => {
    if (items.length === 0) return;
    setLightboxSlides(
      items.map((m) => ({
        url: m.url,
        title: m.title,
        caption: m.caption,
        dateLabel: m.dateLabel,
        location: m.location,
      }))
    );
    setLightboxIdx(idx);
  };

  return (
    <main
      className="min-h-screen relative overflow-hidden transition-colors duration-700"
      style={{
        background:
          'linear-gradient(165deg, #19142B 0%, #201631 48%, #13182A 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-20 right-10 w-[420px] h-[420px] rounded-full blur-3xl opacity-20 transition-colors duration-700"
        style={{ backgroundColor: selectedColour.hex }}
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-10 relative z-10 space-y-14">
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-4 max-w-3xl">
            <p className="text-xs tracking-[0.22em] uppercase text-[#CBB6E8]">
              05 · Little Details
            </p>
            <h1 className="font-display text-4xl sm:text-6xl text-[#F7F1EB] leading-[1.06] text-balance">
              Things I Remember About You
            </h1>
            <div className="space-y-3 text-base sm:text-lg text-[#C4B7CE] leading-relaxed">
              <p>There's a lot about you that I don't think you even realise I notice.</p>
              <p>
                The way you immediately start posing when someone takes out a camera. Your pouts.
                Your expressions when you're annoyed. The way you can be so energetic and then
                suddenly go completely quiet when something hurts you.
              </p>
              <p>
                And don't even get me started on the kunafa situation. The way you laugh when I
                accidentally say something with a double meaning is genuinely hilarious.
              </p>
              <p>
                I also know how much you enjoy talking about cricket and Ash. These are all such
                random little things, but they're part of what makes you you.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0" aria-hidden="true">
            <BloomingPeonySvg tone="blush" size={62} animateBloom={false} />
            <RanunculusSvg tone="lilac" size={56} />
            <CarnationSvg tone="powder" size={54} />
          </div>
        </header>

        {/* VIGNETTE 01 & 02: Camera Pout + Kunafa Incident */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <article className="lg:col-span-6 rounded-3xl border border-[#F2B8C6]/28 bg-[#1E142C]/90 p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#F2B8C6]">
                <Camera className="w-4 h-4" />
                <span>01 · Camera Poses & Faces</span>
              </div>
              <button
                type="button"
                onClick={() => setCameraMode((m) => (m === 'pout' ? 'angry' : 'pout'))}
                className="px-3 py-1.5 rounded-lg bg-[#F2B8C6]/15 border border-[#F2B8C6]/35 text-[11px] uppercase tracking-[0.12em] text-[#F2B8C6] cursor-pointer"
              >
                {cameraMode === 'pout' ? 'Show: Annoyed Face' : 'Show: Camera Pout'}
              </button>
            </div>

            <div className="rounded-2xl bg-[#FFF6F8] text-[#2A172B] p-3.5 sm:p-4 shadow-lg space-y-3">
              {cameraPhotos[0] ? (
                <EditorialPhoto
                  src={cameraPhotos[0].url}
                  alt={cameraPhotos[0].title}
                  caption={cameraPhotos[0].caption}
                  aspectRatio="portrait"
                  aspectClass="aspect-[4/3]"
                  onOpenLightbox={() => openGallery(cameraPhotos, 0)}
                />
              ) : (
                <EmptyMediaSlot
                  title="Camera Pose Photos"
                  description="No photos uploaded here yet."
                  aspectClass="aspect-[4/3]"
                  isAdmin={isAdmin}
                  onAdminUpload={() =>
                    onOpenMediaUpload?.({
                      chapter: 'chapter_05',
                      category: 'sonakshi_candid',
                      subSlot: 'camera',
                    })
                  }
                />
              )}
              <div className="flex items-center justify-between px-1">
                <p className="font-hand text-2xl text-[#6B3751]">
                  {cameraMode === 'pout'
                    ? 'camera comes out -> instant pout'
                    : 'annoyed expression (still cute though)'}
                </p>
                <span className="text-[11px] uppercase tracking-[0.14em] text-[#8E6A7C]">
                  Chil Champa
                </span>
              </div>
            </div>

            <p className="text-sm text-[#C4B7CE] leading-relaxed">
              The second anyone pulls out a camera, your poses and pouts come right out. Even when
              you are angry or annoyed, your expressions still look funny and cute.
            </p>
          </article>

          <article className="lg:col-span-6 rounded-3xl border border-[#E6C79C]/28 bg-[#221629]/90 p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xl">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#E6C79C]">
                <Laugh className="w-4 h-4" />
                <span>02 · The Kunafa Situation</span>
              </div>
              <button
                type="button"
                onClick={() => setKunafaOpen((o) => !o)}
                className="px-3 py-1.5 rounded-lg bg-[#E6C79C]/15 border border-[#E6C79C]/35 text-[11px] uppercase tracking-[0.12em] text-[#E6C79C] cursor-pointer"
              >
                {kunafaOpen ? 'Hide Note' : 'Show Note'}
              </button>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-3xl text-[#F7F1EB]">
                Zero Filter Once You Start Laughing
              </h2>
              <p className="text-sm sm:text-base text-[#D7C9DE] leading-relaxed">
                Me eating kunafa and accidentally saying things with a double meaning — honestly,
                watching you lose it laughing like that was funnier than whatever I said.
              </p>

              {kunafaOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-2xl border border-[#E6C79C]/30 bg-[#140B1A]/85 p-4 space-y-1.5"
                >
                  <p className="font-hand text-2xl text-[#E6C79C]">
                    “Should not have phrased it like that while eating kunafa.”
                  </p>
                  <p className="text-xs text-[#C4B7CE]">Still hilarious · Thangamey</p>
                </motion.div>
              )}
            </div>

            {kunafaPhotos[0] ? (
              <EditorialPhoto
                src={kunafaPhotos[0].url}
                alt={kunafaPhotos[0].title}
                caption={kunafaPhotos[0].caption}
                aspectRatio="landscape"
                aspectClass="aspect-[16/9]"
                onOpenLightbox={() => openGallery(kunafaPhotos, 0)}
              />
            ) : (
              <EmptyMediaSlot
                title="Kunafa Outing Photo"
                description="No photo uploaded here yet."
                aspectClass="aspect-[16/9]"
                isAdmin={isAdmin}
                onAdminUpload={() =>
                  onOpenMediaUpload?.({
                    chapter: 'chapter_05',
                    category: 'sonakshi_candid',
                    subSlot: 'kunafa',
                  })
                }
              />
            )}
          </article>
        </section>

        {/* VIGNETTE 03: ASH — HER CAT */}
        <section
          aria-labelledby="ash-heading"
          className="rounded-3xl border border-[#B8D8EE]/28 bg-gradient-to-br from-[#121B2E]/95 via-[#18172E]/95 to-[#1E142C]/95 p-6 sm:p-9 shadow-2xl"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#B8D8EE]">
                <Cat className="w-4 h-4" />
                <span>03 · Ash</span>
              </div>
              <h2 id="ash-heading" className="font-display text-4xl sm:text-5xl text-[#F7F1EB]">
                Ash, Your Cat
              </h2>
              <p className="text-sm sm:text-base text-[#C8D9E6] leading-relaxed">
                I know how much you enjoy talking about Ash. Your whole mood changes the moment
                your cat comes up.
              </p>
              {isAdmin && onOpenMediaUpload && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenMediaUpload({
                      chapter: 'chapter_05',
                      category: 'ash_photos',
                      subSlot: 'ash',
                    })
                  }
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#B8D8EE]/15 border border-[#B8D8EE]/45 text-xs text-[#B8D8EE] hover:bg-[#B8D8EE]/25 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Ash Photo</span>
                </button>
              )}
            </div>

            <div className="lg:col-span-7">
              {ashPhotos.length > 0 ? (
                ashPhotos.length > 1 ? (
                  <MediaCarousel
                    slides={ashPhotos.map((m) => ({
                      url: m.url,
                      title: m.title,
                      caption: m.caption,
                      dateLabel: m.dateLabel,
                      location: m.location,
                    }))}
                    aspectClass="aspect-[16/10]"
                    onOpenLightbox={(idx) => openGallery(ashPhotos, idx)}
                  />
                ) : (
                  <EditorialPhoto
                    src={ashPhotos[0].url}
                    alt={ashPhotos[0].title}
                    caption={ashPhotos[0].caption}
                    dateLabel={ashPhotos[0].dateLabel}
                    aspectRatio={ashPhotos[0].aspectRatio || 'landscape'}
                    onOpenLightbox={() => openGallery(ashPhotos, 0)}
                  />
                )
              ) : (
                <EmptyMediaSlot
                  title="Photos of Ash"
                  description="No photos of Ash added yet."
                  aspectClass="aspect-[16/10]"
                  isAdmin={isAdmin}
                  onAdminUpload={() =>
                    onOpenMediaUpload?.({
                      chapter: 'chapter_05',
                      category: 'ash_photos',
                      subSlot: 'ash',
                    })
                  }
                />
              )}
            </div>
          </div>
        </section>

        {/* VIGNETTE 04 & 05: The Cricket Switch + Your Three Colours & Flowers */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <article className="lg:col-span-6 rounded-3xl border border-[#7DD3A8]/25 bg-[#112022]/90 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#7DD3A8]">
                  <Swords className="w-4 h-4" />
                  <span>04 · Two Sides</span>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-black/35 border border-white/10">
                <button
                  type="button"
                  onClick={() => setCricketMode('off-field')}
                  className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    cricketMode === 'off-field'
                      ? 'bg-[#F2B8C6] text-[#19142B]'
                      : 'text-[#C4B7CE] hover:text-[#F7F1EB]'
                  }`}
                >
                  Normally
                </button>
                <button
                  type="button"
                  onClick={() => setCricketMode('on-pitch')}
                  className={`min-h-[40px] rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    cricketMode === 'on-pitch'
                      ? 'bg-[#7DD3A8] text-[#071610]'
                      : 'text-[#C4B7CE] hover:text-[#F7F1EB]'
                  }`}
                >
                  During Cricket
                </button>
              </div>

              <motion.div
                key={cricketMode}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-white/12 bg-black/25 p-5 space-y-2.5"
              >
                <h3 className="font-display text-3xl text-[#F7F1EB]">
                  {cricketMode === 'off-field'
                    ? 'Chaotic, Funny & Quiet When Hurt'
                    : 'Completely Serious & Competitive'}
                </h3>
                <p className="text-sm sm:text-base text-[#C8D9CE] leading-relaxed">
                  {cricketMode === 'off-field'
                    ? "Most of the time you're loud, playful, kind, and impossible to predict — except when something genuinely hurts you, and you go completely quiet."
                    : 'As soon as cricket comes up, that playful mode turns off and your serious, competitive focus takes over.'}
                </p>
              </motion.div>
            </div>
            <p className="text-xs tracking-[0.15em] uppercase text-[#E6C79C]/85">
              Both sides are just you
            </p>
          </article>

          <article className="lg:col-span-6 rounded-3xl border border-white/16 bg-[#1A1329]/90 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#CBB6E8]">
                <Palette className="w-4 h-4" />
                <span>05 · Colours & Flowers You Like</span>
              </div>

              <h3 className="font-display text-3xl text-[#F7F1EB]">
                Powder Blue, Blush Pink & Lilac
              </h3>

              <div className="grid grid-cols-3 gap-3">
                {STUDIO_COLOURS.map((col) => {
                  const active = selectedColour.name === col.name;
                  return (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setSelectedColour(col)}
                      className={`rounded-2xl p-3.5 border text-left transition-all cursor-pointer space-y-2.5 ${
                        active
                          ? 'bg-white/10 border-white/50 shadow-lg -translate-y-0.5'
                          : 'bg-black/20 border-white/12 hover:border-white/30'
                      }`}
                    >
                      <span
                        className="block w-full h-12 rounded-xl border border-white/25"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span className="block text-xs font-medium text-[#F7F1EB]">{col.name}</span>
                    </button>
                  );
                })}
              </div>

              <div
                className="rounded-2xl p-5 border flex items-center justify-between gap-4 transition-colors duration-500"
                style={{
                  borderColor: `${selectedColour.hex}55`,
                  backgroundColor: `${selectedColour.hex}14`,
                }}
              >
                <div className="space-y-1">
                  <p className="font-display text-2xl text-[#F7F1EB]">{selectedColour.name}</p>
                  <p className="text-xs sm:text-sm text-[#C4B7CE]">
                    {selectedColour.note} Paired with peonies, ranunculus, and carnations.
                  </p>
                </div>
                {selectedColour.name === 'Powder Blue' ? (
                  <CarnationSvg tone="powder" size={56} />
                ) : (
                  <BloomingPeonySvg
                    tone={selectedColour.name === 'Blush Pink' ? 'blush' : 'lilac'}
                    size={56}
                    animateBloom={false}
                  />
                )}
              </div>
            </div>
          </article>
        </section>

        {/* VIGNETTE 06: Random Favourites */}
        <section
          aria-labelledby="favourites-heading"
          className="rounded-3xl border border-[#CBB6E8]/25 bg-[#171128]/90 p-6 sm:p-9 space-y-6 shadow-xl"
        >
          <div className="space-y-2">
            <p className="text-xs tracking-[0.2em] uppercase text-[#CBB6E8]">
              06 · Random Things You Like
            </p>
            <h2 id="favourites-heading" className="font-display text-3xl sm:text-4xl text-[#F7F1EB]">
              Things You've Mentioned Before
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {LITTLE_FAVOURITES.map((item) => {
              const Icon = item.icon;
              const active = item.id === activeFav.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedFavouriteId(item.id)}
                  className={`rounded-2xl p-4 border text-left transition-all cursor-pointer space-y-2 ${
                    active
                      ? 'bg-[#251B3E] border-[#E6C79C]/60 shadow-lg'
                      : 'bg-black/25 border-white/10 hover:border-white/25'
                  }`}
                >
                  <Icon className="w-4 h-4" style={{ color: item.accent }} />
                  <p className="text-[10px] tracking-[0.14em] uppercase text-[#C4B7CE]">
                    {item.label}
                  </p>
                  <p className="font-display text-lg text-[#F7F1EB] leading-snug">{item.title}</p>
                </button>
              );
            })}
          </div>

          <motion.div
            key={activeFav.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-white/12 bg-black/25 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <p className="text-[11px] tracking-[0.16em] uppercase" style={{ color: activeFav.accent }}>
                {activeFav.label}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB]">{activeFav.title}</h3>
              <p className="text-sm text-[#C4B7CE] leading-relaxed max-w-2xl">{activeFav.detail}</p>
            </div>
            <RanunculusSvg tone="lilac" size={64} />
          </motion.div>
        </section>

        <section aria-labelledby="candid-gallery-heading" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs tracking-[0.2em] uppercase text-[#F2B8C6]">Photos</p>
              <h2 id="candid-gallery-heading" className="font-display text-3xl text-[#F7F1EB] mt-1">
                Candid Shots
              </h2>
            </div>
            {isAdmin && onOpenMediaUpload && (
              <button
                type="button"
                onClick={() =>
                  onOpenMediaUpload({
                    chapter: 'chapter_05',
                    category: 'sonakshi_candid',
                    subSlot: 'camera',
                  })
                }
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#CBB6E8]/15 border border-[#CBB6E8]/40 text-xs text-[#CBB6E8] hover:bg-[#CBB6E8]/25 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Candid Photo</span>
              </button>
            )}
          </div>

          {candidPhotos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {candidPhotos.map((photo, idx) => (
                <EditorialPhoto
                  key={photo.id}
                  src={photo.url}
                  alt={photo.title}
                  caption={photo.caption}
                  dateLabel={photo.dateLabel}
                  location={photo.location}
                  aspectRatio={photo.aspectRatio || 'portrait'}
                  onOpenLightbox={() => openGallery(candidPhotos, idx)}
                />
              ))}
            </div>
          ) : (
            <EmptyMediaSlot
              title="Candid Photos"
              description="No candid photos added here yet."
              aspectClass="aspect-[16/9]"
              isAdmin={isAdmin}
              onAdminUpload={() =>
                onOpenMediaUpload?.({
                  chapter: 'chapter_05',
                  category: 'sonakshi_candid',
                  subSlot: 'camera',
                })
              }
            />
          )}
        </section>
      </div>

      <ChapterFooterPager
        currentPath="/chapters/the-little-things-that-give-you-away"
        accentHex="#CBB6E8"
      />

      {lightboxIdx !== null && lightboxSlides.length > 0 && (
        <MediaLightboxModal
          slides={lightboxSlides}
          initialIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </main>
  );
}
