import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useOptionalPetWorld } from '../../context/PetWorldContext';
import { useSwipeGesture } from '../../hooks/useSwipeGesture';
import type { BirthdayPhotoEntry } from '../../data/birthdayMediaConfig';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import { useLightboxSlideshow } from '../media/useLightboxSlideshow';

const INITIAL_BATCH_SIZE = 24;
const BATCH_INCREMENT = 24;

interface BirthdayPhotoTileProps {
  photo: BirthdayPhotoEntry;
  index: number;
  total: number;
  priority?: boolean;
  onSelect: () => void;
}

function BirthdayPhotoTile({
  photo,
  index,
  total,
  priority = false,
  onSelect,
}: BirthdayPhotoTileProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [naturalDims, setNaturalDims] = useState<{ width: number; height: number } | null>(() =>
    photo.width && photo.height ? { width: photo.width, height: photo.height } : null
  );

  return (
    <figure className="break-inside-avoid mb-5 sm:mb-6 group">
      <div className="rounded-2xl border border-white/10 bg-[#181129]/85 overflow-hidden transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#F2B8C6]/40 shadow-[0_18px_42px_-24px_rgba(0,0,0,0.8)]">
        {failed ? (
          <div
            className="w-full flex flex-col items-center justify-center gap-2.5 p-6 text-center bg-[#1D1430]"
            style={{
              aspectRatio: naturalDims ? `${naturalDims.width} / ${naturalDims.height}` : '4 / 3',
            }}
          >
            <ImageIcon className="w-6 h-6 text-[#CBB6E8]/75" aria-hidden="true" />
            <p className="text-xs text-[#C4B7CE]">Photograph {index + 1} could not be loaded.</p>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSelect}
            data-pet-context="photo"
            data-pet-target={photo.id}
            data-pet-label={`Birthday photo ${index + 1}`}
            aria-label={`Open birthday photograph ${index + 1} of ${total}`}
            className="relative block w-full overflow-hidden bg-[#130C22] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
            style={
              naturalDims
                ? { aspectRatio: `${naturalDims.width} / ${naturalDims.height}` }
                : undefined
            }
          >
            {!loaded && (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#23183A] via-[#1A122C] to-[#130D21] animate-pulse"
              />
            )}
            <img
              src={photo.src}
              alt={photo.alt}
              width={naturalDims?.width}
              height={naturalDims?.height}
              referrerPolicy="no-referrer"
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                  setNaturalDims({ width: img.naturalWidth, height: img.naturalHeight });
                }
                setLoaded(true);
              }}
              onError={() => setFailed(true)}
              className={`w-full h-auto block transition-all duration-500 ease-out group-hover:scale-[1.015] ${
                loaded ? 'opacity-100' : 'opacity-0'
              }`}
            />

            {/* Subtle Hover Scrim & Expand Affordance */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 text-[#F7F1EB] flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200"
            >
              <Expand className="w-4 h-4" />
            </span>
          </button>
        )}

        {/* Render caption ONLY if explicitly provided by the user */}
        {photo.caption && (
          <figcaption className="px-4 py-3 text-xs sm:text-sm text-[#CFC3DC] leading-relaxed">
            {photo.caption}
          </figcaption>
        )}
      </div>
    </figure>
  );
}

interface BirthdayPhotoLightboxProps {
  photos: BirthdayPhotoEntry[];
  initialIndex: number;
  onClose: () => void;
}

function BirthdayPhotoLightbox({ photos, initialIndex, onClose }: BirthdayPhotoLightboxProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const petWorld = useOptionalPetWorld();
  const reportLightboxChange = petWorld?.reportLightboxChange;

  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, photos.length - 1))
  );
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [imgFailed, setImgFailed] = useState(false);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  useEffect(() => {
    reportLightboxChange?.(true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      reportLightboxChange?.(false);
      document.body.style.overflow = prevOverflow;
    };
  }, [reportLightboxChange]);

  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setImgFailed(false);
  }, []);

  const advanceSlide = useCallback(() => {
    if (photos.length <= 1) return;
    setSlideDirection(1);
    setIndex((prev) => (prev + 1) % photos.length);
    resetView();
  }, [photos.length, resetView]);

  const slideshow = useLightboxSlideshow({
    slideCount: photos.length,
    isOpen: true,
    onAdvance: advanceSlide,
  });

  const goNext = useCallback(() => {
    if (photos.length <= 1) return;
    advanceSlide();
    slideshow.notifyManualNavigation();
  }, [advanceSlide, photos.length, slideshow]);

  const goPrev = useCallback(() => {
    if (photos.length <= 1) return;
    setSlideDirection(-1);
    setIndex((prev) => (prev - 1 + photos.length) % photos.length);
    resetView();
    slideshow.notifyManualNavigation();
  }, [photos.length, resetView, slideshow]);

  const swipe = useSwipeGesture({
    enabled: zoom === 1 && photos.length > 1,
    canGoNext: photos.length > 1,
    canGoPrev: photos.length > 1,
    onNext: goNext,
    onPrev: goPrev,
  });

  const handleClose = useCallback(() => {
    slideshow.exitSlideshow();
    onClose();
  }, [onClose, slideshow]);

  // Preload adjacent lightbox photographs for instant stepping
  useEffect(() => {
    if (photos.length <= 1) return;
    const prevPhoto = photos[(index - 1 + photos.length) % photos.length];
    const nextPhoto = photos[(index + 1) % photos.length];
    [prevPhoto, nextPhoto].forEach((p) => {
      if (!p?.src) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = p.src;
    });
  }, [index, photos]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      else if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2.5, Math.round((z + 0.5) * 10) / 10));
      } else if (e.key === '-') {
        setZoom((z) => {
          const next = Math.max(1, Math.round((z - 0.5) * 10) / 10);
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      } else if (e.key === '0') {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, handleClose]);

  const current = photos[index];
  if (!current) return null;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) {
      dragStartRef.current = null;
      swipe.handlers.onTouchCancel();
      return;
    }
    const t = e.touches[0];
    if (zoom > 1) {
      dragStartRef.current = { x: t.clientX, y: t.clientY, panX: pan.x, panY: pan.y };
    } else {
      dragStartRef.current = null;
      swipe.handlers.onTouchStart(e);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (zoom > 1 && dragStartRef.current && e.touches.length === 1) {
      const t = e.touches[0];
      setPan({
        x: Math.max(
          -340,
          Math.min(340, dragStartRef.current.panX + (t.clientX - dragStartRef.current.x))
        ),
        y: Math.max(
          -340,
          Math.min(340, dragStartRef.current.panY + (t.clientY - dragStartRef.current.y))
        ),
      });
    } else if (zoom === 1) {
      swipe.handlers.onTouchMove(e);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (zoom === 1) {
      swipe.handlers.onTouchEnd(e);
    }
    dragStartRef.current = null;
  };

  const handleTouchCancel = () => {
    swipe.handlers.onTouchCancel();
    dragStartRef.current = null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    if (zoom <= 1 || e.pointerType === 'touch') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    if (zoom <= 1 || !dragStartRef.current || e.pointerType === 'touch') return;
    setPan({
      x: Math.max(
        -360,
        Math.min(360, dragStartRef.current.panX + (e.clientX - dragStartRef.current.x))
      ),
      y: Math.max(
        -360,
        Math.min(360, dragStartRef.current.panY + (e.clientY - dragStartRef.current.y))
      ),
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reducedMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.2 }}
      role="dialog"
      aria-modal="true"
      aria-label={`Birthday photograph ${index + 1} of ${photos.length}`}
      onClick={handleClose}
      className="fixed inset-0 z-[75] bg-[#090511]/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-7 select-none"
    >
      {/* Top Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#CFC3DC]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="tabular-nums text-[#E6C79C] font-medium shrink-0">
            {index + 1} / {photos.length}
          </span>

          {photos.length > 1 && !slideshow.isActive && (
            <button
              type="button"
              onClick={slideshow.startSlideshow}
              aria-label="Play Slideshow"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E6C79C]/35 bg-white/6 hover:bg-white/14 text-[#E6C79C] text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#E6C79C]"
            >
              <Play className="w-3 h-3 fill-current" aria-hidden="true" />
              <span className="hidden sm:inline">Play Slideshow</span>
              <span className="sm:hidden">Slideshow</span>
            </button>
          )}

          {photos.length > 1 && slideshow.isActive && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  slideshow.isPlaying
                    ? slideshow.pauseSlideshow('manual')
                    : slideshow.resumeSlideshow()
                }
                aria-label={slideshow.isPlaying ? 'Pause slideshow' : 'Resume slideshow'}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#E6C79C]/45 bg-[#E6C79C]/14 hover:bg-[#E6C79C]/24 text-[#E6C79C] text-[11px] tracking-[0.12em] uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6C79C]"
              >
                {slideshow.isPlaying ? (
                  <>
                    <Pause className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>Resume</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={slideshow.exitSlideshow}
                aria-label="Exit Slideshow"
                className="min-h-[40px] inline-flex items-center px-3 py-1 rounded-full border border-white/18 bg-white/5 hover:bg-white/15 text-[#CFC3DC] hover:text-[#F7F1EB] text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6C79C]"
              >
                <span className="hidden sm:inline">Exit Slideshow</span>
                <span className="sm:hidden">Exit</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setZoom((z) => {
                const next = Math.max(1, Math.round((z - 0.5) * 10) / 10);
                if (next === 1) setPan({ x: 0, y: 0 });
                return next;
              })
            }
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="w-10 h-10 rounded-full border border-white/18 bg-white/5 text-[#F7F1EB] hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="hidden sm:inline-block min-w-[42px] text-center text-[11px] tabular-nums text-[#E6C79C]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Math.round((z + 0.5) * 10) / 10))}
            disabled={zoom >= 2.5}
            aria-label="Zoom in"
            className="w-10 h-10 rounded-full border border-white/18 bg-white/5 text-[#F7F1EB] hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              aria-label="Reset zoom"
              className="w-10 h-10 rounded-full border border-[#E6C79C]/35 bg-white/8 text-[#E6C79C] hover:bg-white/15 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close photograph viewer"
            className="w-11 h-11 rounded-full border border-white/25 bg-white/8 text-[#F7F1EB] hover:bg-white/18 flex items-center justify-center cursor-pointer ml-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Centered Full-Resolution Photograph */}
      <div
        className={`relative flex-1 flex items-center justify-center my-3 min-h-0 overflow-hidden ${
          zoom > 1 ? 'touch-none' : 'touch-pan-y'
        }`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
      >
        {photos.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous photograph"
            className="absolute left-1 sm:left-3 z-10 w-11 h-11 rounded-full bg-black/65 border border-white/22 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        {imgFailed ? (
          <div className="rounded-2xl border border-white/15 bg-[#19112A] px-8 py-10 text-center space-y-2 max-w-sm">
            <ImageIcon className="w-8 h-8 text-[#CBB6E8] mx-auto" aria-hidden="true" />
            <p className="text-xs text-[#C4B7CE]">This image file could not be displayed.</p>
          </div>
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={{
              transform: zoom === 1 ? `translate3d(${swipe.dragOffset}px, 0, 0)` : undefined,
              opacity: zoom === 1 && swipe.isSwiping ? Math.max(0.7, 1 - Math.abs(swipe.dragOffset) / 520) : 1,
              transition: swipe.isSwiping
                ? 'none'
                : 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out',
            }}
          >
            <AnimatePresence mode="wait" custom={slideDirection}>
              <motion.img
                key={current.id}
                custom={slideDirection}
                variants={{
                  enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 36 }),
                  center: { opacity: 1, x: 0 },
                  exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -36 }),
                }}
                initial={reducedMotion ? false : 'enter'}
                animate="center"
                exit={reducedMotion ? undefined : 'exit'}
                transition={{
                  duration: reducedMotion ? 0 : slideshow.isActive ? 0.42 : 0.24,
                  ease: [0.16, 1, 0.3, 1],
                }}
                src={current.src}
                alt={current.alt}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => {
                  setImgFailed(true);
                  slideshow.notifyMediaError();
                }}
                onDoubleClick={() => {
                  if (zoom > 1) {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  } else {
                    setZoom(2);
                  }
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: dragStartRef.current
                    ? 'none'
                    : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  cursor: zoom > 1 ? 'grab' : 'zoom-in',
                }}
                className="max-h-[78vh] max-w-full w-auto h-auto object-contain rounded-lg shadow-2xl border border-white/10"
              />
            </AnimatePresence>
          </div>
        )}

        {photos.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next photograph"
            className="absolute right-1 sm:right-3 z-10 w-11 h-11 rounded-full bg-black/65 border border-white/22 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Minimal Navigation Hint (plus optional user-supplied caption only) */}
      <div
        className="max-w-2xl mx-auto text-center space-y-1"
        onClick={(e) => e.stopPropagation()}
      >
        {current.caption && (
          <p className="text-xs sm:text-sm text-[#E5DAEF] leading-relaxed">{current.caption}</p>
        )}
        <p className="text-[11px] text-[#C4B7CE]/70">
          {zoom > 1
            ? 'Drag to pan · Double-click to reset'
            : 'Swipe or use arrow keys · Double-click or + / − to zoom'}
        </p>
      </div>
    </motion.div>
  );
}

interface BirthdayPhotoArchiveProps {
  photos: BirthdayPhotoEntry[];
}

export function BirthdayPhotoArchive({ photos }: BirthdayPhotoArchiveProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos = photos.slice(0, visibleCount);
  const hasMore = photos.length > visibleCount;

  return (
    <section
      id="photo-archive"
      data-pet-section="photo-archive"
      aria-labelledby="photo-archive-heading"
      className="py-16 sm:py-24 relative scroll-mt-20"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8 sm:space-y-10">
        {/* Section Heading & Count */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6"
        >
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs tracking-[0.2em] uppercase text-[#F2B8C6]">
              <BloomingPeonySvg tone="blush" size={26} animateBloom={false} />
              <span>Birthday Photo Gallery</span>
            </div>
            <h2
              id="photo-archive-heading"
              className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F7F1EB] leading-[1.06]"
            >
              Moments From Your Birthday
            </h2>
            <p className="text-sm sm:text-base text-[#CFC3DC] leading-relaxed">
              Every photograph kept here belongs exclusively to your birthday collection — preserved
              in its original frame. Tap any photograph to view it full-screen.
            </p>
          </div>

          {photos.length > 0 && (
            <p className="text-xs sm:text-sm text-[#E6C79C] tabular-nums shrink-0">
              Showing {visiblePhotos.length} of {photos.length}{' '}
              {photos.length === 1 ? 'photograph' : 'photographs'}
            </p>
          )}
        </motion.div>

        {/* Exclusive Birthday Photo Masonry Grid OR Serene Empty State */}
        {photos.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-[#181129]/75 px-6 py-16 text-center space-y-4">
            <div className="flex justify-center">
              <BloomingPeonySvg tone="blush" size={44} animateBloom={false} />
            </div>
            <h3 className="font-display text-2xl sm:text-3xl text-[#F7F1EB]">
              Birthday Photographs Will Gather Here
            </h3>
            <p className="text-sm text-[#CFC3DC] max-w-md mx-auto leading-relaxed">
              Add birthday photographs to{' '}
              <span className="text-[#E6C79C]">birthdayPhotoCollection</span> to display them in
              this gallery.
            </p>
          </div>
        ) : (
          <>
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-5 sm:gap-6">
              {visiblePhotos.map((photo, idx) => (
                <BirthdayPhotoTile
                  key={photo.id}
                  photo={photo}
                  index={idx}
                  total={photos.length}
                  priority={idx < 3}
                  onSelect={() => setLightboxIndex(idx)}
                />
              ))}
            </div>

            {/* Scalable Batch Pagination for Future Growth */}
            {hasMore && (
              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + BATCH_INCREMENT)}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl border border-[#E6C79C]/45 bg-[#E6C79C]/12 text-xs tracking-[0.16em] uppercase text-[#E6C79C] hover:bg-[#E6C79C]/22 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Load More Photographs
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleCount(photos.length)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl border border-white/15 text-xs tracking-[0.16em] uppercase text-[#CFC3DC] hover:text-[#F7F1EB] hover:border-white/30 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Show All ({photos.length})
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Full-Screen High-Resolution Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && photos.length > 0 && (
          <BirthdayPhotoLightbox
            photos={photos}
            initialIndex={lightboxIndex}
            onClose={() => setLightboxIndex(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
