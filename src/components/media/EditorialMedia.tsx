import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Film,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { isSafeMediaUrl } from '../../lib/mediaUtils';
import { useOptionalPetWorld } from '../../context/PetWorldContext';
import { useSwipeGesture } from '../../hooks/useSwipeGesture';
import type { MediaAspectRatio } from '../../types/archive';
import { useLightboxSlideshow } from './useLightboxSlideshow';

export interface LightboxSlide {
  url: string;
  title: string;
  caption?: string;
  dateLabel?: string;
  location?: string;
}

const ASPECT_CLASS_MAP: Record<MediaAspectRatio, string> = {
  portrait: 'aspect-[4/5]',
  landscape: 'aspect-[16/10]',
  square: 'aspect-square',
};

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function MediaLightboxModal({
  slides,
  initialIndex = 0,
  onClose,
}: {
  slides: LightboxSlide[];
  initialIndex?: number;
  onClose: () => void;
}) {
  const safeSlides = slides.filter((s) => isSafeMediaUrl(s.url, false));
  const reducedMotion = Boolean(useReducedMotion());
  const petWorld = useOptionalPetWorld();
  const reportLightboxChange = petWorld?.reportLightboxChange;
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, safeSlides.length - 1))
  );
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [imgFailed, setImgFailed] = useState(false);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  useEffect(() => {
    reportLightboxChange?.(true);
    return () => {
      reportLightboxChange?.(false);
    };
  }, [reportLightboxChange]);

  useEffect(() => {
    setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, safeSlides.length - 1)));
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setImgFailed(false);
  }, [initialIndex, safeSlides.length]);

  const advanceSlide = useCallback(() => {
    if (safeSlides.length <= 1) return;
    setSlideDirection(1);
    setIndex((prev) => (prev + 1) % safeSlides.length);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setImgFailed(false);
  }, [safeSlides.length]);

  const slideshow = useLightboxSlideshow({
    slideCount: safeSlides.length,
    isOpen: safeSlides.length > 0,
    onAdvance: advanceSlide,
  });

  const goNext = useCallback(() => {
    if (safeSlides.length <= 1) return;
    advanceSlide();
    slideshow.notifyManualNavigation();
  }, [advanceSlide, safeSlides.length, slideshow]);

  const goPrev = useCallback(() => {
    if (safeSlides.length <= 1) return;
    setSlideDirection(-1);
    setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setImgFailed(false);
    slideshow.notifyManualNavigation();
  }, [safeSlides.length, slideshow]);

  const swipe = useSwipeGesture({
    enabled: zoom === 1 && safeSlides.length > 1,
    canGoNext: safeSlides.length > 1,
    canGoPrev: safeSlides.length > 1,
    onNext: goNext,
    onPrev: goPrev,
  });

  const handleClose = useCallback(() => {
    slideshow.exitSlideshow();
    onClose();
  }, [onClose, slideshow]);

  // Preload only the next slide so stepping / slideshow transitions smoothly
  useEffect(() => {
    if (safeSlides.length <= 1) return;
    const nextSlide = safeSlides[(index + 1) % safeSlides.length];
    if (!nextSlide?.url) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = nextSlide.url;
  }, [index, safeSlides]);

  const handleZoomIn = () => {
    setZoom((z) => Math.min(2.5, Math.round((z + 0.5) * 10) / 10));
  };

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Math.round((z - 0.5) * 10) / 10);
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleToggleZoom = () => {
    if (zoom > 1) {
      handleResetZoom();
    } else {
      setZoom(2);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(2.5, Math.round((z + 0.5) * 10) / 10));
      }
      if (e.key === '-') {
        setZoom((z) => {
          const next = Math.max(1, Math.round((z - 0.5) * 10) / 10);
          if (next === 1) setPan({ x: 0, y: 0 });
          return next;
        });
      }
      if (e.key === '0') {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, handleClose]);

  if (safeSlides.length === 0) return null;
  const current = safeSlides[index] || safeSlides[0];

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
      const dx = t.clientX - dragStartRef.current.x;
      const dy = t.clientY - dragStartRef.current.y;
      setPan({
        x: Math.max(-320, Math.min(320, dragStartRef.current.panX + dx)),
        y: Math.max(-320, Math.min(320, dragStartRef.current.panY + dy)),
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
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: Math.max(-360, Math.min(360, dragStartRef.current.panX + dx)),
      y: Math.max(-360, Math.min(360, dragStartRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/94 backdrop-blur-md flex flex-col justify-between p-4 sm:p-7 select-none"
      role="dialog"
      aria-modal="true"
      aria-label={current.title || 'Photograph viewer'}
      onClick={handleClose}
    >
      {/* Top Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-[#C4B7CE]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {safeSlides.length > 1 && (
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-[#E6C79C] tabular-nums shrink-0">
              {index + 1} / {safeSlides.length}
            </span>
          )}
          {safeSlides.length > 1 && !slideshow.isActive && (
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
          {safeSlides.length > 1 && slideshow.isActive && (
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
                className="min-h-[40px] inline-flex items-center px-3 py-1 rounded-full border border-white/18 bg-white/5 hover:bg-white/15 text-[#C4B7CE] hover:text-[#F7F1EB] text-[11px] tracking-[0.1em] uppercase transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6C79C]"
              >
                <span className="hidden sm:inline">Exit Slideshow</span>
                <span className="sm:hidden">Exit</span>
              </button>
            </div>
          )}
          {current.dateLabel && (
            <span className="hidden md:inline tracking-[0.14em] uppercase text-[#E6C79C]/90 truncate">
              {current.dateLabel}
            </span>
          )}
          {current.location && (
            <span className="hidden lg:inline text-[#C4B7CE] truncate">· {current.location}</span>
          )}
        </div>

        {/* Zoom & Close Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= 1}
            aria-label="Zoom out"
            className="w-10 h-10 rounded-full border border-white/18 bg-white/5 text-[#F7F1EB] hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="hidden sm:inline-block min-w-[40px] text-center text-[11px] tabular-nums text-[#E6C79C]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= 2.5}
            aria-label="Zoom in"
            className="w-10 h-10 rounded-full border border-white/18 bg-white/5 text-[#F7F1EB] hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          {zoom > 1 && (
            <button
              type="button"
              onClick={handleResetZoom}
              aria-label="Reset zoom"
              className="w-10 h-10 rounded-full border border-[#E6C79C]/35 bg-white/8 text-[#E6C79C] hover:bg-white/16 flex items-center justify-center cursor-pointer"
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

      {/* Main Centered High-Resolution Image with Zoom & Touch Swipe */}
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
        {safeSlides.length > 1 && (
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
                key={current.url}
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
                src={current.url}
                alt={current.title}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => {
                  setImgFailed(true);
                  slideshow.notifyMediaError();
                }}
                onDoubleClick={handleToggleZoom}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: dragStartRef.current ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  cursor: zoom > 1 ? 'grab' : 'zoom-in',
                }}
                className="max-h-[78vh] max-w-full w-auto h-auto object-contain rounded-lg shadow-2xl border border-white/10"
              />
            </AnimatePresence>
          </div>
        )}

        {safeSlides.length > 1 && (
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

      {/* Caption Footer */}
      <div
        className="max-w-2xl mx-auto text-center space-y-1"
        onClick={(e) => e.stopPropagation()}
      >
        {current.title && (
          <p className="font-display text-xl sm:text-2xl text-[#F7F1EB]">{current.title}</p>
        )}
        {current.caption && (
          <p className="text-xs sm:text-sm text-[#C4B7CE] leading-relaxed">{current.caption}</p>
        )}
        <p className="text-[10px] tracking-[0.16em] uppercase text-[#C4B7CE]/55 pt-0.5">
          {zoom > 1 ? 'Drag to pan · Double-click to reset' : 'Double-click or use + / − to zoom · Swipe or use arrow keys'}
        </p>
      </div>
    </div>
  );
}

export function EditorialPhoto({
  src,
  alt,
  caption,
  dateLabel,
  location,
  aspectRatio = 'landscape',
  aspectClass,
  priority = false,
  className = '',
  onOpenLightbox,
}: {
  src?: string;
  alt: string;
  caption?: string;
  dateLabel?: string;
  location?: string;
  aspectRatio?: MediaAspectRatio;
  aspectClass?: string;
  priority?: boolean;
  className?: string;
  onOpenLightbox?: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [selfLightboxOpen, setSelfLightboxOpen] = useState(false);

  const validSrc = src && isSafeMediaUrl(src, false) ? src.trim() : '';
  const ratioClass = aspectClass || ASPECT_CLASS_MAP[aspectRatio] || 'aspect-[16/10]';

  if (!validSrc || failed) {
    return (
      <EmptyMediaSlot
        aspectClass={ratioClass}
        title={alt}
        description={caption || 'No photo added here yet.'}
        kind="image"
        className={className}
      />
    );
  }

  const handleOpen = () => {
    if (onOpenLightbox) {
      onOpenLightbox();
    } else {
      setSelfLightboxOpen(true);
    }
  };

  return (
    <>
      <figure className={`group space-y-2.5 ${className}`}>
        <button
          type="button"
          data-pet-context="photo"
          data-pet-target={alt}
          onClick={handleOpen}
          aria-label={`View ${alt} full screen`}
          className={`relative block w-full ${ratioClass} overflow-hidden rounded-xl border border-[#F7F1EB]/14 bg-[#140B1E] cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-[#E6C79C]/60`}
        >
          {!loaded && (
            <div className="absolute inset-0 bg-[#1B1028] animate-pulse" aria-hidden="true" />
          )}
          <img
            src={validSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover ${
              aspectRatio === 'portrait' ? 'object-top' : 'object-center'
            } transition-all duration-700 ease-out group-hover:scale-[1.03] ${
              loaded ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          />

          <span className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-black/55 backdrop-blur-sm border border-white/20 text-[#F7F1EB] flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <Expand className="w-4 h-4" />
          </span>
        </button>

        {(caption || dateLabel || location) && (
          <figcaption className="px-0.5 space-y-0.5">
            {(dateLabel || location) && (
              <p className="text-[11px] tracking-[0.15em] uppercase text-[#E6C79C]/85">
                {[dateLabel, location].filter(Boolean).join(' · ')}
              </p>
            )}
            {caption && (
              <p className="text-xs sm:text-sm text-[#C4B7CE] leading-relaxed">{caption}</p>
            )}
          </figcaption>
        )}
      </figure>

      {selfLightboxOpen && (
        <MediaLightboxModal
          slides={[{ url: validSrc, title: alt, caption, dateLabel, location }]}
          onClose={() => setSelfLightboxOpen(false)}
        />
      )}
    </>
  );
}

export function EditorialVideoPlayer({
  src,
  poster,
  title,
  caption,
  dateLabel,
  className = '',
}: {
  src?: string;
  poster?: string;
  title: string;
  caption?: string;
  dateLabel?: string;
  className?: string;
}) {
  const petWorld = useOptionalPetWorld();
  const reportVideoPlayback = petWorld?.reportVideoPlayback;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    reportVideoPlayback?.(playing);
    return () => {
      if (playing) reportVideoPlayback?.(false);
    };
  }, [playing, reportVideoPlayback]);

  const validSrc = src && isSafeMediaUrl(src, false) ? src.trim() : '';
  const validPoster = poster && isSafeMediaUrl(poster, false) ? poster.trim() : undefined;

  if (!validSrc || failed) {
    return (
      <EmptyMediaSlot
        aspectClass="aspect-video"
        title={title}
        description={caption || 'No video added here yet.'}
        kind="video"
        className={className}
      />
    );
  }

  const togglePlay = async () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      setLoading(true);
      try {
        await el.play();
        setPlaying(true);
      } catch {
        setFailed(true);
      } finally {
        setLoading(false);
      }
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const next = !el.muted;
    el.muted = next;
    setMuted(next);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = videoRef.current;
    if (!el || !duration) return;
    const nextTime = Number(e.target.value);
    el.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleFullscreen = () => {
    const el = videoRef.current;
    if (el && el.requestFullscreen) {
      void el.requestFullscreen();
    }
  };

  return (
    <div
      data-pet-context="video"
      data-pet-target={title}
      className={`space-y-2.5 ${className}`}
    >
      <div className="relative rounded-xl overflow-hidden border border-[#F7F1EB]/16 bg-black">
        <video
          ref={videoRef}
          src={validSrc}
          poster={validPoster}
          muted={muted}
          playsInline
          preload="metadata"
          onClick={() => void togglePlay()}
          onWaiting={() => setLoading(true)}
          onCanPlay={() => setLoading(false)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
          onEnded={() => setPlaying(false)}
          onError={() => setFailed(true)}
          className="w-full aspect-video object-contain bg-black cursor-pointer"
        />

        {/* Center Play Overlay when paused */}
        {!playing && (
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={`Play ${title}`}
            className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/20 transition-colors cursor-pointer"
          >
            <span className="w-14 h-14 rounded-full bg-[#110A18]/85 border border-[#E6C79C]/60 text-[#E6C79C] flex items-center justify-center shadow-lg">
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Play className="w-6 h-6 ml-0.5" />}
            </span>
          </button>
        )}

        {/* Custom Darkroom Control Bar */}
        <div className="bg-[#110A18]/92 border-t border-[#F7F1EB]/12 px-3.5 py-2.5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => void togglePlay()}
            aria-label={playing ? 'Pause video' : 'Play video'}
            className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-[#F7F1EB] flex items-center justify-center cursor-pointer shrink-0"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label="Seek video timeline"
            className="flex-1 accent-[#E6C79C] h-1.5 cursor-pointer"
          />

          <span className="text-[11px] tabular-nums text-[#C4B7CE] shrink-0">
            {formatDuration(currentTime)} / {formatDuration(duration)}
          </span>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute video' : 'Mute video'}
            className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-[#E6C79C] flex items-center justify-center cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Enter fullscreen video"
            className="w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-[#C4B7CE] hover:text-[#F7F1EB] flex items-center justify-center cursor-pointer shrink-0"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {(title || caption || dateLabel) && (
        <div className="px-0.5 space-y-0.5">
          {dateLabel && (
            <p className="text-[11px] tracking-[0.15em] uppercase text-[#E6C79C]/85">
              {dateLabel}
            </p>
          )}
          <p className="text-sm font-medium text-[#F7F1EB]">{title}</p>
          {caption && <p className="text-xs text-[#C4B7CE] leading-relaxed">{caption}</p>}
        </div>
      )}
    </div>
  );
}

export function MediaCarousel({
  slides,
  aspectClass = 'aspect-[16/10]',
  onOpenLightbox,
}: {
  slides: LightboxSlide[];
  aspectClass?: string;
  onOpenLightbox?: (index: number) => void;
}) {
  const safeSlides = slides.filter((s) => isSafeMediaUrl(s.url, false));
  const reducedMotion = Boolean(useReducedMotion());
  const [index, setIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [internalLightbox, setInternalLightbox] = useState<number | null>(null);

  const goNext = useCallback(() => {
    if (safeSlides.length <= 1) return;
    setSlideDirection(1);
    setIndex((prev) => (prev + 1) % safeSlides.length);
  }, [safeSlides.length]);

  const goPrev = useCallback(() => {
    if (safeSlides.length <= 1) return;
    setSlideDirection(-1);
    setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
  }, [safeSlides.length]);

  const swipe = useSwipeGesture({
    enabled: safeSlides.length > 1,
    canGoNext: safeSlides.length > 1,
    canGoPrev: safeSlides.length > 1,
    onNext: goNext,
    onPrev: goPrev,
  });

  if (safeSlides.length === 0) return null;
  const active = safeSlides[index] || safeSlides[0];

  const handleOpen = (idx: number) => {
    if (swipe.shouldSuppressClick()) return;
    if (onOpenLightbox) {
      onOpenLightbox(idx);
    } else {
      setInternalLightbox(idx);
    }
  };

  return (
    <div className="space-y-3">
      <div
        className="relative overflow-hidden touch-pan-y select-none"
        {...swipe.handlers}
      >
        <div
          style={{
            transform: `translate3d(${swipe.dragOffset}px, 0, 0)`,
            opacity: swipe.isSwiping ? Math.max(0.75, 1 - Math.abs(swipe.dragOffset) / 560) : 1,
            transition: swipe.isSwiping
              ? 'none'
              : 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out',
          }}
        >
          <AnimatePresence mode="wait" custom={slideDirection}>
            <motion.div
              key={active.url}
              custom={slideDirection}
              variants={{
                enter: (dir: 1 | -1) => ({ opacity: 0.35, x: dir * 32 }),
                center: { opacity: 1, x: 0 },
                exit: (dir: 1 | -1) => ({ opacity: 0.35, x: dir * -32 }),
              }}
              initial={reducedMotion ? false : 'enter'}
              animate="center"
              exit={reducedMotion ? undefined : 'exit'}
              transition={{ duration: reducedMotion ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
            >
              <EditorialPhoto
                src={active.url}
                alt={active.title}
                caption={active.caption}
                dateLabel={active.dateLabel}
                location={active.location}
                aspectClass={aspectClass}
                onOpenLightbox={() => handleOpen(index)}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {safeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-3 top-[42%] -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6C79C]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-3 top-[42%] -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6C79C]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {safeSlides.length > 1 && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-0.5 overflow-x-auto py-0.5">
            {safeSlides.map((slide, idx) => (
              <button
                key={`${slide.url}-${idx}`}
                type="button"
                onClick={() => {
                  setSlideDirection(idx >= index ? 1 : -1);
                  setIndex(idx);
                }}
                aria-label={`Select photo ${idx + 1}: ${slide.title}`}
                className="min-h-[40px] min-w-[24px] px-1 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6C79C] rounded"
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    idx === index ? 'w-7 bg-[#E6C79C]' : 'w-2 bg-[#F7F1EB]/25 hover:bg-[#F7F1EB]/45'
                  }`}
                />
              </button>
            ))}
          </div>
          <span className="text-[11px] tabular-nums text-[#C4B7CE] shrink-0">
            {index + 1} of {safeSlides.length}
          </span>
        </div>
      )}

      {internalLightbox !== null && (
        <MediaLightboxModal
          slides={safeSlides}
          initialIndex={internalLightbox}
          onClose={() => setInternalLightbox(null)}
        />
      )}
    </div>
  );
}

export function EmptyMediaSlot({
  title,
  description,
  kind = 'image',
  aspectClass = 'aspect-[16/10]',
  className = '',
}: {
  title: string;
  description?: string;
  kind?: 'image' | 'video';
  aspectClass?: string;
  className?: string;
}) {
  return (
    <div
      className={`${aspectClass} w-full rounded-xl border border-dashed border-[#E6C79C]/30 bg-[#1B1028]/55 flex flex-col items-center justify-center p-5 text-center gap-2.5 ${className}`}
    >
      <div className="w-10 h-10 rounded-full border border-[#E6C79C]/30 bg-[#E6C79C]/5 flex items-center justify-center text-[#E6C79C]/80">
        {kind === 'video' ? <Film className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
      </div>
      <div className="space-y-1 max-w-xs">
        <p className="font-display text-lg text-[#F7F1EB]/90 leading-snug">{title}</p>
        {description && (
          <p className="text-xs text-[#C4B7CE]/80 leading-relaxed">{description}</p>
        )}
      </div>
    </div>
  );
}
