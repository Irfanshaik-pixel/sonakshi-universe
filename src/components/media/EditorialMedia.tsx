import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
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
  Plus,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { isSafeMediaUrl } from '../../lib/mediaUtils';
import type { MediaAspectRatio } from '../../types/archive';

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
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, safeSlides.length - 1))
  );

  useEffect(() => {
    setIndex(Math.min(Math.max(0, initialIndex), Math.max(0, safeSlides.length - 1)));
  }, [initialIndex, safeSlides.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && safeSlides.length > 1) {
        setIndex((prev) => (prev + 1) % safeSlides.length);
      }
      if (e.key === 'ArrowLeft' && safeSlides.length > 1) {
        setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, safeSlides.length]);

  if (safeSlides.length === 0) return null;
  const current = safeSlides[index] || safeSlides[0];

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={current.title || 'Photograph viewer'}
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-4 text-xs text-[#C4B7CE]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          {safeSlides.length > 1 && (
            <span className="px-2.5 py-1 rounded-md bg-white/10 text-[#E6C79C] tabular-nums">
              {index + 1} / {safeSlides.length}
            </span>
          )}
          {current.dateLabel && (
            <span className="tracking-[0.14em] uppercase text-[#E6C79C]/90">
              {current.dateLabel}
            </span>
          )}
          {current.location && <span className="text-[#C4B7CE]">· {current.location}</span>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photograph viewer"
          className="w-11 h-11 rounded-full border border-white/20 bg-white/5 text-[#F7F1EB] hover:bg-white/15 flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Centered Image */}
      <div
        className="relative flex-1 flex items-center justify-center my-4 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {safeSlides.length > 1 && (
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length)}
            aria-label="Previous photograph"
            className="absolute left-1 sm:left-3 z-10 w-11 h-11 rounded-full bg-black/60 border border-white/20 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <motion.img
          key={current.url}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          src={current.url}
          alt={current.title}
          referrerPolicy="no-referrer"
          className="max-h-[75vh] max-w-full w-auto h-auto object-contain rounded-lg shadow-2xl border border-white/10"
        />

        {safeSlides.length > 1 && (
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % safeSlides.length)}
            aria-label="Next photograph"
            className="absolute right-1 sm:right-3 z-10 w-11 h-11 rounded-full bg-black/60 border border-white/20 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer"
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
          <p className="font-display text-2xl sm:text-3xl text-[#F7F1EB]">{current.title}</p>
        )}
        {current.caption && (
          <p className="text-xs sm:text-sm text-[#C4B7CE] leading-relaxed">{current.caption}</p>
        )}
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
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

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
    <div className={`space-y-2.5 ${className}`}>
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
  const [index, setIndex] = useState(0);
  const [internalLightbox, setInternalLightbox] = useState<number | null>(null);

  if (safeSlides.length === 0) return null;
  const active = safeSlides[index] || safeSlides[0];

  const handleOpen = (idx: number) => {
    if (onOpenLightbox) {
      onOpenLightbox(idx);
    } else {
      setInternalLightbox(idx);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.url}
            initial={{ opacity: 0.35 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.3 }}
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

        {safeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + safeSlides.length) % safeSlides.length)}
              aria-label="Previous slide"
              className="absolute left-3 top-[42%] -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % safeSlides.length)}
              aria-label="Next slide"
              className="absolute right-3 top-[42%] -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {safeSlides.length > 1 && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {safeSlides.map((slide, idx) => (
              <button
                key={`${slide.url}-${idx}`}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Select photo ${idx + 1}: ${slide.title}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === index ? 'w-7 bg-[#E6C79C]' : 'w-2 bg-[#F7F1EB]/25 hover:bg-[#F7F1EB]/45'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] tabular-nums text-[#C4B7CE]">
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
  isAdmin = false,
  onAdminUpload,
  className = '',
}: {
  title: string;
  description?: string;
  kind?: 'image' | 'video';
  aspectClass?: string;
  isAdmin?: boolean;
  onAdminUpload?: () => void;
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
      {isAdmin && onAdminUpload && (
        <button
          type="button"
          onClick={onAdminUpload}
          className="mt-1 min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#E6C79C]/15 border border-[#E6C79C]/40 text-xs text-[#E6C79C] hover:bg-[#E6C79C]/25 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Upload via Media Manager</span>
        </button>
      )}
    </div>
  );
}
