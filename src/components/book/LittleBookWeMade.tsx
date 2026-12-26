import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Scissors,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { isSafeMediaUrl } from '../../lib/mediaUtils';
import { usePageTurnPhysics } from '../chronicle/usePageTurnPhysics';
import {
  InteractiveCornerCurl,
  MobileTurningSheet,
  RealisticTurningLeaf,
} from '../chronicle/RealisticTurningLeaf';
import {
  playBookOpenSound,
  playPagePickSound,
  playPageSettleSound,
  playPageTurnSound,
  readChronicleSfxEnabled,
  saveChronicleSfxEnabled,
} from '../chronicle/chronicleSound';
import { CarnationSvg, LeatherDiaryCraftSvg, RanunculusSvg } from '../chapters/ChapterArtwork';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import { MediaLightboxModal, type LightboxSlide } from '../media/EditorialMedia';
import type { MediaItem } from '../../types/archive';

interface DiaryLeaf {
  id: string;
  pageNumber: number;
  eyebrow: string;
  title: string;
  handwrittenCaption?: string;
  body: string;
  kind: 'opening' | 'first-date' | 'diary-craft' | 'truth-dare' | 'kept-frame' | 'closing';
  photos: Array<{
    url: string;
    alt: string;
    caption?: string;
    dateLabel?: string;
    location?: string;
  }>;
  emptyLabel?: string;
  flower: 'peony' | 'carnation' | 'ranunculus';
}

function useIsDesktopBook(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return isDesktop;
}

function toLeafPhotos(items: MediaItem[]): DiaryLeaf['photos'] {
  return items
    .filter((m) => m.isPublished && m.mediaType === 'image' && isSafeMediaUrl(m.url, false))
    .map((m) => ({
      url: m.url,
      alt: m.title || 'Photograph from our archive',
      caption: m.caption,
      dateLabel: m.dateLabel,
      location: m.location,
    }));
}

export function LittleBookWeMade() {
  const { universeProfile, mediaItems } = useUniverse();
  const reducedMotion = Boolean(useReducedMotion());
  const isDesktopSpread = useIsDesktopBook();

  const [isOpen, setIsOpen] = useState(false);
  const [pageCursor, setPageCursor] = useState(0);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => readChronicleSfxEnabled());
  const [lightboxSlides, setLightboxSlides] = useState<LightboxSlide[]>([]);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const bookSurfaceRef = useRef<HTMLDivElement | null>(null);

  const memFirstDate = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-first-date');
  const memDiary = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-diary');
  const memTruth = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-truth-dare');

  const firstDatePhotos = useMemo(
    () =>
      toLeafPhotos(
        mediaItems.filter((m) => m.category === 'first_date' || m.subSlot === 'first_date')
      ),
    [mediaItems]
  );

  const diaryPhotos = useMemo(
    () =>
      toLeafPhotos(
        mediaItems.filter(
          (m) =>
            m.category === 'diary_making' ||
            m.subSlot === 'diary_making' ||
            m.subSlot === 'diary_spread'
        )
      ),
    [mediaItems]
  );

  const chapterThreePhotos = useMemo(
    () =>
      toLeafPhotos(
        mediaItems.filter(
          (m) => m.relatedChapter === 'chapter_03' || m.category === 'sonakshi_irfan'
        )
      ),
    [mediaItems]
  );

  const leaves: DiaryLeaf[] = useMemo(
    () => [
      {
        id: 'leaf-opening',
        pageNumber: 1,
        eyebrow: 'Opening Note',
        title: 'The Little Book We Made',
        handwrittenCaption: 'cut by hand, stitched side by side',
        body: "I still remember making that diary with you on our first date. I helped you cut the leather and showed you how to put it together. It might seem like a small thing, but I genuinely enjoyed that day. We actually got to make something together, and that's what makes it a memory worth keeping.",
        kind: 'opening',
        photos: [],
        flower: 'peony',
      },
      {
        id: 'leaf-first-date',
        pageNumber: 2,
        eyebrow: 'Page II · First Date',
        title: memFirstDate?.title || 'Our First Date',
        handwrittenCaption: memFirstDate?.handwrittenCaption || 'the day we made that diary',
        body:
          memFirstDate?.story ||
          'Our first date — unhurried, simple, and spent actually making something together with our own hands.',
        kind: 'first-date',
        photos: firstDatePhotos,
        emptyLabel: 'Reserved for photographs from our first date.',
        flower: 'carnation',
      },
      {
        id: 'leaf-diary-craft',
        pageNumber: 3,
        eyebrow: 'Page III · The Craft',
        title: memDiary?.title || 'Making That Leather Diary',
        handwrittenCaption:
          memDiary?.handwrittenCaption || 'cutting leather and lining up the pages',
        body:
          memDiary?.story ||
          'Cutting the leather cover, lining up the pages, and stitching it together side by side.',
        kind: 'diary-craft',
        photos: diaryPhotos,
        emptyLabel: 'Reserved for photographs of the leather diary we stitched.',
        flower: 'ranunculus',
      },
      {
        id: 'leaf-truth-dare',
        pageNumber: 4,
        eyebrow: 'Page IV · How It Came Out',
        title: memTruth?.title || 'That Truth-or-Dare Game',
        handwrittenCaption: memTruth?.handwrittenCaption || 'one honest question around friends',
        body:
          memTruth?.story ||
          'Funny how one simple question during a game with friends ended up leading to making a diary together on a first date.',
        kind: 'truth-dare',
        photos: chapterThreePhotos.slice(0, 2),
        emptyLabel: 'Reserved for shared frames from those early days.',
        flower: 'peony',
      },
      {
        id: 'leaf-kept-frame',
        pageNumber: 5,
        eyebrow: 'Page V · A Moment Kept',
        title: 'You and Me',
        handwrittenCaption: 'a real frame worth keeping inside these pages',
        body: 'Some photographs earn a quiet place between parchment covers — kept exactly as they were taken, without needing anything added.',
        kind: 'kept-frame',
        photos: [
          {
            url: '/assets/aistudio/file_00000000fab482079c193bea686c31f5_f184c102.png',
            alt: 'Photograph of Irfan and Sonakshi smiling together',
          },
        ],
        flower: 'carnation',
      },
      {
        id: 'leaf-closing',
        pageNumber: 6,
        eyebrow: 'Closing Page',
        title: 'Still More Pages Ahead',
        handwrittenCaption: 'kept safely for Sonakshi',
        body: 'Every page we made together started small — a piece of leather, a stack of blank paper, and a quiet afternoon. Whenever you want to revisit the full first-date archive or add new photographs, it lives right here.',
        kind: 'closing',
        photos: [],
        flower: 'ranunculus',
      },
    ],
    [memFirstDate, memDiary, memTruth, firstDatePhotos, diaryPhotos, chapterThreePhotos]
  );

  const totalPages = leaves.length;

  const onPlayTurnSound = useCallback(() => playPageTurnSound(sfxEnabled), [sfxEnabled]);
  const onPlayPickSound = useCallback(() => playPagePickSound(sfxEnabled), [sfxEnabled]);
  const onPlaySettleSound = useCallback(() => playPageSettleSound(sfxEnabled), [sfxEnabled]);

  const physics = usePageTurnPhysics({
    isDesktopSpread,
    pageCursor,
    totalPages,
    reducedMotion,
    bookSurfaceRef,
    onCommitPageCursor: setPageCursor,
    onPlayTurnSound,
    onPlayPickSound,
    onPlaySettleSound,
  });

  // Keyboard navigation when the leather book is open
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        lightboxIdx !== null
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        physics.turnForward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        physics.turnBackward();
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, lightboxIdx, physics]);

  const handleOpenBook = () => {
    playBookOpenSound(sfxEnabled);
    setPageCursor(0);
    setIsOpen(true);
  };

  const handleCloseBook = () => {
    playBookOpenSound(sfxEnabled);
    setIsOpen(false);
  };

  const toggleSfx = () => {
    setSfxEnabled((prev) => {
      const next = !prev;
      saveChronicleSfxEnabled(next);
      return next;
    });
  };

  const openPhotoLightbox = (photos: DiaryLeaf['photos'], idx: number) => {
    if (photos.length === 0) return;
    setLightboxSlides(
      photos.map((p) => ({
        url: p.url,
        title: p.alt,
        caption: p.caption,
        dateLabel: p.dateLabel,
        location: p.location,
      }))
    );
    setLightboxIdx(idx);
  };

  const renderFlower = (flower: DiaryLeaf['flower'], size = 44) => {
    if (flower === 'peony') {
      return <BloomingPeonySvg tone="blush" size={size} animateBloom={false} />;
    }
    if (flower === 'carnation') {
      return <CarnationSvg tone="powder" size={size} />;
    }
    return <RanunculusSvg tone="lilac" size={size} />;
  };

  const renderLeaf = (leaf: DiaryLeaf | undefined, side: 'left' | 'right' | 'single') => {
    if (!leaf) {
      return (
        <div className="h-full min-h-[470px] sm:min-h-[540px] bg-[#F6EBD8] paper-grain-surface p-6 sm:p-9 flex items-center justify-center">
          <div className="opacity-35">{renderFlower('peony', 58)}</div>
        </div>
      );
    }

    const innerShadow =
      side === 'left'
        ? 'inset -18px 0 28px -18px rgba(46,24,18,0.26)'
        : side === 'right'
          ? 'inset 18px 0 28px -18px rgba(46,24,18,0.26)'
          : 'inset 10px 0 20px -16px rgba(46,24,18,0.22)';

    return (
      <div
        className="relative h-full min-h-[480px] sm:min-h-[550px] bg-gradient-to-br from-[#FBF2E2] via-[#F6E9D3] to-[#EFE0C5] text-[#2C1A15] paper-grain-surface p-6 sm:p-8 lg:p-9 flex flex-col justify-between select-none"
        style={{ boxShadow: innerShadow }}
      >
        {/* Fine double-hairline manuscript border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 sm:inset-4 rounded-lg border border-[#B99668]/38"
        />

        {/* Subtle pressed flower watermark in top-right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-5 right-5 opacity-75"
        >
          {renderFlower(leaf.flower, 40)}
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-[#8A5A3E] pr-12">
            {leaf.kind === 'diary-craft' ? (
              <Scissors className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : leaf.kind === 'truth-dare' ? (
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{leaf.eyebrow}</span>
          </div>

          <div className="space-y-1.5 pr-8">
            <h3 className="font-display text-2xl sm:text-3xl text-[#271510] leading-tight">
              {leaf.title}
            </h3>
            {leaf.handwrittenCaption && (
              <p className="font-hand text-xl sm:text-2xl text-[#8A4D39] leading-snug">
                “{leaf.handwrittenCaption}”
              </p>
            )}
          </div>

          <div className="h-px w-20 bg-gradient-to-r from-[#B99668]/75 to-transparent" />

          <p className="text-sm sm:text-[15px] text-[#452B22] leading-relaxed">{leaf.body}</p>

          {/* Leaf Visuals — ONLY real photos or handcrafted craft SVG */}
          {leaf.kind === 'opening' && (
            <div className="pt-3 flex flex-col items-center justify-center gap-2">
              <div className="scale-90 origin-center">
                <LeatherDiaryCraftSvg stitched />
              </div>
              <p className="font-hand text-lg text-[#7C503B]">
                Drag a page corner or use the arrows below to turn through
              </p>
            </div>
          )}

          {leaf.photos.length > 0 && (
            <div
              data-no-page-drag="true"
              className={`pt-2 grid gap-3 ${
                leaf.photos.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {leaf.photos.slice(0, 2).map((photo, idx) => (
                <button
                  key={`${leaf.id}-photo-${idx}`}
                  type="button"
                  onClick={() => openPhotoLightbox(leaf.photos, idx)}
                  className="group relative overflow-hidden rounded-lg border-4 border-[#FFFDF8] bg-[#241310] shadow-[0_10px_24px_-10px_rgba(38,20,14,0.45)] cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A5A3E]"
                >
                  <div
                    className={
                      leaf.photos.length === 1
                        ? 'aspect-[4/3] w-full overflow-hidden'
                        : 'aspect-square w-full overflow-hidden'
                    }
                  >
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      referrerPolicy="no-referrer"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  {photo.caption && (
                    <span className="block bg-[#FFFDF8] px-2.5 py-1.5 font-hand text-base text-[#5E3A2D] truncate">
                      {photo.caption}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {leaf.photos.length === 0 && leaf.emptyLabel && (
            <div className="pt-2">
              <div className="rounded-lg border border-dashed border-[#B28B5E]/55 bg-[#EFE1C8]/65 px-4 py-6 text-center space-y-1">
                <p className="font-display italic text-base text-[#6A4533]">{leaf.emptyLabel}</p>
                <p className="text-[11px] tracking-[0.14em] uppercase text-[#8E6A49]">
                  Archival frame ready
                </p>
              </div>
            </div>
          )}

          {leaf.kind === 'closing' && (
            <div
              data-no-page-drag="true"
              className="pt-3 flex flex-wrap items-center gap-3"
            >
              <Link
                to="/chapters/the-first-pages-we-made"
                className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4B261C] text-[#FAF0DE] hover:bg-[#5E3124] transition-colors text-xs tracking-[0.14em] uppercase"
              >
                <span>Open Full First-Date Archive</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleCloseBook}
                className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#8A5A3E]/40 text-[#5C392B] hover:bg-[#EAD8BA] transition-colors text-xs tracking-[0.14em] uppercase cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Close Cover</span>
              </button>
            </div>
          )}
        </div>

        {/* Parchment Folio Footer */}
        <div className="relative z-10 pt-5 mt-4 border-t border-[#B99668]/28 flex items-center justify-between text-[11px] tracking-[0.18em] uppercase text-[#8A6243]">
          <span>The Little Book We Made</span>
          <span className="tabular-nums">
            {String(leaf.pageNumber).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
          </span>
        </div>
      </div>
    );
  };

  // Compute spread pairs cleanly for desktop 3D page turns
  const activeSpread = physics.currentSpread;
  const turn = physics.turn;

  const getSpreadLeaves = (spreadIdx: number): [DiaryLeaf | undefined, DiaryLeaf | undefined] => [
    leaves[spreadIdx * 2],
    leaves[spreadIdx * 2 + 1],
  ];

  let desktopBaseLeft: DiaryLeaf | undefined;
  let desktopBaseRight: DiaryLeaf | undefined;
  let turnFront: DiaryLeaf | undefined;
  let turnBack: DiaryLeaf | undefined;

  if (turn && turn.mode === 'desktop') {
    const [fromLeft, fromRight] = getSpreadLeaves(turn.fromIndex);
    const [toLeft, toRight] = getSpreadLeaves(turn.toIndex);
    if (turn.direction === 'next') {
      desktopBaseLeft = fromLeft;
      desktopBaseRight = toRight;
      turnFront = fromRight;
      turnBack = toLeft;
    } else {
      desktopBaseLeft = toLeft;
      desktopBaseRight = fromRight;
      turnFront = fromLeft;
      turnBack = toRight;
    }
  } else {
    [desktopBaseLeft, desktopBaseRight] = getSpreadLeaves(activeSpread);
  }

  const pageRangeReadout = isDesktopSpread
    ? `Pages ${activeSpread * 2 + 1}–${Math.min(activeSpread * 2 + 2, totalPages)} of ${totalPages}`
    : `Page ${pageCursor + 1} of ${totalPages}`;

  return (
    <section
      id="the-little-book"
      aria-labelledby="little-book-heading"
      className="scroll-mt-24 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs tracking-[0.22em] uppercase text-[#E6C79C]">
            Featured Keepsake · Memory 05
          </p>
          <h2
            id="little-book-heading"
            className="font-display text-3xl sm:text-5xl text-[#FAF2E5] leading-tight"
          >
            The Little Book We Made
          </h2>
          <p className="text-sm sm:text-base text-[#D7C6B6] max-w-2xl">
            {isOpen
              ? 'Turn the parchment pages by dragging a corner, swiping on mobile, or using the controls below.'
              : 'Tap the stitched leather cover to open the handmade diary we made together.'}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleSfx}
            aria-label={sfxEnabled ? 'Mute paper page sounds' : 'Enable paper page sounds'}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6C79C]/28 bg-[#1E1211]/80 text-[#E6C79C] hover:border-[#E6C79C]/65 text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            {sfxEnabled ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{sfxEnabled ? 'Paper Sound On' : 'Paper Sound Off'}</span>
          </button>

          {isOpen && (
            <button
              type="button"
              onClick={handleCloseBook}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#F7F1EB]/18 bg-[#1E1211]/80 text-[#E8D8C8] hover:text-white hover:border-[#E6C79C]/55 text-xs tracking-[0.14em] uppercase transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Close Book</span>
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!isOpen ? (
          /* CLOSED HANDCRAFTED LEATHER BOOK CENTERPIECE */
          <motion.div
            key="closed-leather-book"
            initial={reducedMotion ? false : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="py-4 sm:py-6 flex justify-center"
          >
            <button
              type="button"
              onClick={handleOpenBook}
              aria-label="Open The Little Book We Made"
              className="group relative w-full max-w-[460px] text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C] rounded-[24px]"
            >
              {/* Soft warm table shadow beneath the physical book */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-4 -bottom-5 h-12 rounded-full blur-2xl opacity-70"
                style={{ background: 'rgba(10, 4, 4, 0.82)' }}
              />

              {/* Stacked gilded parchment edges peeking out on the right side */}
              <div
                aria-hidden="true"
                className="absolute top-3 bottom-3 -right-2.5 sm:-right-3.5 w-5 rounded-r-xl border border-[#C6A26D]/55"
                style={{
                  background:
                    'repeating-linear-gradient(90deg, #F5E8D0 0px, #F5E8D0 2px, #D7BF97 2px, #D7BF97 3.5px)',
                  boxShadow: '6px 6px 20px rgba(0,0,0,0.48)',
                }}
              />

              {/* Handcrafted Stitched Leather Front Cover */}
              <div
                className="relative rounded-l-[14px] rounded-r-[22px] overflow-hidden border border-[#E6C79C]/45 transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:shadow-[0_32px_70px_-18px_rgba(0,0,0,0.92)] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.85)]"
                style={{
                  background:
                    'linear-gradient(142deg, #653728 0%, #4E271C 45%, #371A13 100%)',
                }}
              >
                {/* Raised Leather Spine & Binding Ribs on the Left */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-12 border-r border-black/35"
                  style={{
                    background:
                      'linear-gradient(90deg, #2D140E 0%, #4A2419 42%, #321610 100%)',
                    boxShadow: 'inset -6px 0 12px rgba(0,0,0,0.35)',
                  }}
                >
                  {[18, 38, 62, 82].map((pct) => (
                    <span
                      key={pct}
                      className="block absolute inset-x-1.5 h-2 rounded-full opacity-45"
                      style={{
                        top: `${pct}%`,
                        background:
                          'linear-gradient(180deg, rgba(230,199,156,0.4), rgba(0,0,0,0.65))',
                      }}
                    />
                  ))}
                </div>

                {/* Saddle-Stitched Inner Perimeter */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-4 left-14 right-4 sm:inset-y-5 sm:left-16 sm:right-5 rounded-xl border border-dashed border-[#E6C79C]/48"
                />

                {/* Brass Corner Clasps */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2.5 right-2.5 w-6 h-6 border-t-2 border-r-2 border-[#E6C79C]/75 rounded-tr-lg"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-2.5 right-2.5 w-6 h-6 border-b-2 border-r-2 border-[#E6C79C]/75 rounded-br-lg"
                />

                {/* Cover Content */}
                <div className="relative z-10 pl-16 pr-8 sm:pl-20 sm:pr-10 py-11 sm:py-14 flex flex-col items-center text-center space-y-6">
                  <div className="flex items-center gap-3 opacity-90" aria-hidden="true">
                    <BloomingPeonySvg tone="blush" size={46} animateBloom={false} />
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-[11px] tracking-[0.26em] uppercase text-[#E6C79C]/85">
                      Handmade Leather Diary
                    </p>
                    <h3 className="font-display text-4xl sm:text-[2.75rem] text-[#FAF0DD] leading-[1.08] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                      The Little Book We Made
                    </h3>
                    <div className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-[#E6C79C]/70 to-transparent" />
                    <p className="font-hand text-2xl text-[#E6C79C]/90">
                      first date · cut leather · kept pages
                    </p>
                  </div>

                  <div className="pt-2">
                    <span className="min-h-[44px] inline-flex items-center gap-2.5 px-6 py-2.5 rounded-lg bg-[#E6C79C] text-[#28140E] group-hover:bg-[#F4DFC0] transition-colors text-xs tracking-[0.18em] uppercase font-semibold shadow-lg">
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>Open the Book</span>
                    </span>
                  </div>
                </div>
              </div>
            </button>
          </motion.div>
        ) : (
          /* OPEN INTERACTIVE 3D PARCHMENT BOOK */
          <motion.div
            key="open-leather-book"
            initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {/* Outer Leather Book Board Frame */}
            <div
              className="relative rounded-[22px] p-2.5 sm:p-4 border border-[#E6C79C]/38 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.88)]"
              style={{
                background: 'linear-gradient(145deg, #4B261C 0%, #341811 55%, #26100C 100%)',
              }}
            >
              {/* Open Parchment Surface */}
              <div
                ref={bookSurfaceRef}
                onTouchStart={physics.handleMobileTouchStart}
                onTouchMove={physics.handleMobileTouchMove}
                onTouchEnd={physics.handleMobileTouchEnd}
                className="relative rounded-[14px] overflow-hidden border border-[#C6A26D]/55 bg-[#F6E9D3]"
                style={{ perspective: '2000px' }}
              >
                {isDesktopSpread ? (
                  <div className="relative grid grid-cols-2">
                    {/* Left & Right Stationary Spread Leaves */}
                    <div className="relative">{renderLeaf(desktopBaseLeft, 'left')}</div>
                    <div className="relative">{renderLeaf(desktopBaseRight, 'right')}</div>

                    {/* Center Stitched Spine Crease */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 z-10"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(44,20,16,0.16) 44%, rgba(28,12,10,0.34) 50%, rgba(44,20,16,0.16) 56%, transparent 100%)',
                      }}
                    />

                    {/* Active 3D Turning Leaf Overlay */}
                    {turn && turn.mode === 'desktop' && (
                      <RealisticTurningLeaf
                        turn={turn}
                        frontContent={renderLeaf(
                          turnFront,
                          turn.direction === 'next' ? 'right' : 'left'
                        )}
                        backContent={renderLeaf(
                          turnBack,
                          turn.direction === 'next' ? 'left' : 'right'
                        )}
                      />
                    )}

                    {/* Four Interactive Corner Curls for Mouse Drag / Click */}
                    <InteractiveCornerCurl
                      direction="prev"
                      corner="top"
                      activeHover={physics.hoverCorner}
                      disabled={!physics.canGoPrev}
                      onHoverChange={physics.setHoverCorner}
                      onPointerDown={(e) => physics.handleDesktopDragStart('prev', e, 'top')}
                      onPointerMove={physics.handleDesktopDragMove}
                      onPointerUp={physics.handleDesktopDragEnd}
                      onKeyboardTurn={physics.turnBackward}
                    />
                    <InteractiveCornerCurl
                      direction="prev"
                      corner="bottom"
                      activeHover={physics.hoverCorner}
                      disabled={!physics.canGoPrev}
                      onHoverChange={physics.setHoverCorner}
                      onPointerDown={(e) => physics.handleDesktopDragStart('prev', e, 'bottom')}
                      onPointerMove={physics.handleDesktopDragMove}
                      onPointerUp={physics.handleDesktopDragEnd}
                      onKeyboardTurn={physics.turnBackward}
                    />
                    <InteractiveCornerCurl
                      direction="next"
                      corner="top"
                      activeHover={physics.hoverCorner}
                      disabled={!physics.canGoNext}
                      onHoverChange={physics.setHoverCorner}
                      onPointerDown={(e) => physics.handleDesktopDragStart('next', e, 'top')}
                      onPointerMove={physics.handleDesktopDragMove}
                      onPointerUp={physics.handleDesktopDragEnd}
                      onKeyboardTurn={physics.turnForward}
                    />
                    <InteractiveCornerCurl
                      direction="next"
                      corner="bottom"
                      activeHover={physics.hoverCorner}
                      disabled={!physics.canGoNext}
                      onHoverChange={physics.setHoverCorner}
                      onPointerDown={(e) => physics.handleDesktopDragStart('next', e, 'bottom')}
                      onPointerMove={physics.handleDesktopDragMove}
                      onPointerUp={physics.handleDesktopDragEnd}
                      onKeyboardTurn={physics.turnForward}
                    />
                  </div>
                ) : turn && turn.mode === 'mobile' ? (
                  <MobileTurningSheet
                    turn={turn}
                    topContent={renderLeaf(
                      leaves[turn.direction === 'next' ? turn.fromIndex : turn.toIndex],
                      'single'
                    )}
                    underContent={renderLeaf(
                      leaves[turn.direction === 'next' ? turn.toIndex : turn.fromIndex],
                      'single'
                    )}
                  />
                ) : (
                  renderLeaf(leaves[pageCursor], 'single')
                )}
              </div>

              {/* Clean Book Navigation Controls */}
              <div className="pt-3.5 px-1 flex flex-wrap items-center justify-between gap-3 text-xs text-[#F4E6D2]">
                <button
                  type="button"
                  disabled={!physics.canGoPrev}
                  onClick={physics.turnBackward}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E6C79C]/30 bg-black/25 hover:border-[#E6C79C]/70 disabled:opacity-35 disabled:cursor-default cursor-pointer transition-colors tracking-[0.14em] uppercase"
                >
                  <ChevronLeft className="w-4 h-4 text-[#E6C79C]" aria-hidden="true" />
                  <span>Previous Page</span>
                </button>

                <div className="flex items-center gap-2">
                  <span className="tracking-[0.18em] uppercase text-[#E6C79C] tabular-nums">
                    {pageRangeReadout}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!physics.canGoNext}
                  onClick={physics.turnForward}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E6C79C]/30 bg-black/25 hover:border-[#E6C79C]/70 disabled:opacity-35 disabled:cursor-default cursor-pointer transition-colors tracking-[0.14em] uppercase"
                >
                  <span>Next Page</span>
                  <ChevronRight className="w-4 h-4 text-[#E6C79C]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {lightboxIdx !== null && lightboxSlides.length > 0 && (
        <MediaLightboxModal
          slides={lightboxSlides}
          initialIndex={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
        />
      )}
    </section>
  );
}
