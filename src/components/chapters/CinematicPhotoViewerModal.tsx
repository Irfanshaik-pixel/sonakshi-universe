import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GlowingStarSvg } from '../storybook/StorybookArtwork';
import { useSwipeGesture } from '../../hooks/useSwipeGesture';

export interface CinematicViewerSlide {
  src: string;
  alt: string;
  heading?: string;
  caption?: string;
  width: number;
  height: number;
}

interface CinematicPhotoViewerModalProps {
  open: boolean;
  slides?: CinematicViewerSlide[];
  initialIndex?: number;
  returnLabel?: string;
  // Backwards-compatible single-photo props
  src?: string;
  alt?: string;
  heading?: string;
  caption?: string;
  width?: number;
  height?: number;
  onClose: () => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.5;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Full-screen cinematic photograph viewer with smooth transitions,
 * zoom controls, pointer pan, mobile pinch-to-zoom, multi-photo navigation,
 * and intuitive return to the exact page without interrupting soundtrack playback.
 */
export function CinematicPhotoViewerModal({
  open,
  slides,
  initialIndex = 0,
  returnLabel = 'Return to Chapter',
  src,
  alt,
  heading,
  caption,
  width,
  height,
  onClose,
}: CinematicPhotoViewerModalProps) {
  const reducedMotion = Boolean(useReducedMotion());

  const resolvedSlides: CinematicViewerSlide[] =
    slides && slides.length > 0
      ? slides
      : src
        ? [
            {
              src,
              alt: alt || 'Photograph',
              heading,
              caption,
              width: width || 1448,
              height: height || 1086,
            },
          ]
        : [];

  const [index, setIndex] = useState(initialIndex);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const pinchStartRef = useRef<{ dist: number; startZoom: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  const resetView = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const applyZoom = useCallback((nextZoom: number) => {
    const clamped = clamp(Number(nextZoom.toFixed(2)), MIN_ZOOM, MAX_ZOOM);
    setZoom(clamped);
    if (clamped <= 1.01) {
      setOffset({ x: 0, y: 0 });
    } else {
      setOffset((prev) => {
        const limit = (clamped - 1) * 260;
        return {
          x: clamp(prev.x, -limit, limit),
          y: clamp(prev.y, -limit, limit),
        };
      });
    }
  }, []);

  useEffect(() => {
    if (open) {
      setIndex(
        Math.min(Math.max(0, initialIndex), Math.max(0, resolvedSlides.length - 1))
      );
      resetView();
    }
  }, [open, initialIndex, resolvedSlides.length, resetView]);

  const goPrev = useCallback(() => {
    if (resolvedSlides.length <= 1) return;
    setSlideDirection(-1);
    resetView();
    setIndex((prev) => (prev - 1 + resolvedSlides.length) % resolvedSlides.length);
  }, [resolvedSlides.length, resetView]);

  const goNext = useCallback(() => {
    if (resolvedSlides.length <= 1) return;
    setSlideDirection(1);
    resetView();
    setIndex((prev) => (prev + 1) % resolvedSlides.length);
  }, [resolvedSlides.length, resetView]);

  const swipe = useSwipeGesture({
    enabled: zoom <= 1.02 && resolvedSlides.length > 1,
    canGoNext: resolvedSlides.length > 1,
    canGoPrev: resolvedSlides.length > 1,
    onNext: goNext,
    onPrev: goPrev,
  });

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        applyZoom(zoom + ZOOM_STEP);
      } else if (e.key === '-') {
        e.preventDefault();
        applyZoom(zoom - ZOOM_STEP);
      } else if (e.key === '0') {
        e.preventDefault();
        resetView();
      } else if (e.key === 'ArrowLeft' && resolvedSlides.length > 1) {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight' && resolvedSlides.length > 1) {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, applyZoom, resetView, zoom, resolvedSlides.length, goPrev, goNext]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    applyZoom(zoom + delta);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (zoom <= 1) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current || zoom <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const limit = (zoom - 1) * 320;
    setOffset({
      x: clamp(dragStartRef.current.ox + dx, -limit, limit),
      y: clamp(dragStartRef.current.oy + dy, -limit, limit),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleDoubleClick = () => {
    if (zoom > 1.05) {
      resetView();
    } else {
      applyZoom(2);
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartRef.current = {
        dist: Math.hypot(dx, dy) || 1,
        startZoom: zoom,
      };
      dragStartRef.current = null;
      setIsDragging(false);
      swipe.handlers.onTouchCancel();
      return;
    }

    if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        if (zoom > 1.05) {
          resetView();
        } else {
          applyZoom(2);
        }
        lastTapRef.current = 0;
        swipe.handlers.onTouchCancel();
        return;
      }
      lastTapRef.current = now;

      if (zoom > 1.02) {
        dragStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
          ox: offset.x,
          oy: offset.y,
        };
        setIsDragging(true);
      } else {
        swipe.handlers.onTouchStart(e);
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const currentDist = Math.hypot(dx, dy);
      const scaleFactor = currentDist / pinchStartRef.current.dist;
      applyZoom(pinchStartRef.current.startZoom * scaleFactor);
      return;
    }

    if (e.touches.length === 1 && dragStartRef.current && zoom > 1.02) {
      const dx = e.touches[0].clientX - dragStartRef.current.x;
      const dy = e.touches[0].clientY - dragStartRef.current.y;
      const limit = (zoom - 1) * 280;
      setOffset({
        x: clamp(dragStartRef.current.ox + dx, -limit, limit),
        y: clamp(dragStartRef.current.oy + dy, -limit, limit),
      });
    } else if (e.touches.length === 1 && zoom <= 1.02) {
      swipe.handlers.onTouchMove(e);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchStartRef.current = null;
    }
    if (e.touches.length === 0) {
      if (zoom <= 1.02) {
        swipe.handlers.onTouchEnd(e);
      }
      dragStartRef.current = null;
      setIsDragging(false);
    }
  };

  const handleTouchCancel = () => {
    pinchStartRef.current = null;
    dragStartRef.current = null;
    setIsDragging(false);
    swipe.handlers.onTouchCancel();
  };

  if (typeof document === 'undefined' || resolvedSlides.length === 0) return null;
  const current = resolvedSlides[index] ?? resolvedSlides[0];

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="cinematic-photo-viewer"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cinematic-viewer-title"
          className="fixed inset-0 z-[80] bg-[#090410]/96 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 md:p-8 select-none"
          onClick={() => {
            if (zoom <= 1.02) onClose();
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 58% at 50% 48%, rgba(230, 199, 156, 0.08), rgba(45, 19, 68, 0.18) 52%, transparent 82%)',
            }}
          />

          {/* Top Navigation & Zoom Bar */}
          <div
            className="relative z-20 flex flex-wrap items-center justify-between gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E6C79C]/35 bg-[#160B24]/85 text-[#F7F1EB] hover:border-[#E6C79C] hover:bg-[#221235] transition-colors text-xs tracking-[0.16em] uppercase cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-[#E6C79C]" aria-hidden="true" />
                <span>{returnLabel}</span>
              </button>
              {resolvedSlides.length > 1 && (
                <span className="text-xs tracking-[0.16em] uppercase text-[#E6C79C] tabular-nums">
                  {index + 1} / {resolvedSlides.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#160B24]/85 p-1">
                <button
                  type="button"
                  onClick={() => applyZoom(zoom - ZOOM_STEP)}
                  disabled={zoom <= MIN_ZOOM}
                  aria-label="Zoom out"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#F7F1EB] hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="min-w-[3.2rem] text-center text-xs tabular-nums text-[#E6C79C]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => applyZoom(zoom + ZOOM_STEP)}
                  disabled={zoom >= MAX_ZOOM}
                  aria-label="Zoom in"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#F7F1EB] hover:bg-white/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                {zoom > 1.01 && (
                  <button
                    type="button"
                    onClick={resetView}
                    aria-label="Reset zoom"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#C4B7CE] hover:text-[#F7F1EB] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close full-screen viewer"
                className="w-11 h-11 rounded-full border border-white/20 bg-[#160B24]/85 text-[#F7F1EB] hover:border-[#E6C79C] hover:bg-[#221235] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Interactive Zoomable & Pannable Photograph Stage */}
          <div
            ref={stageRef}
            onClick={(e) => e.stopPropagation()}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onDoubleClick={handleDoubleClick}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchCancel}
            className={`relative z-10 flex-1 my-3 sm:my-4 min-h-0 flex items-center justify-center overflow-hidden touch-none ${
              zoom > 1
                ? isDragging
                  ? 'cursor-grabbing'
                  : 'cursor-grab'
                : 'cursor-zoom-in'
            }`}
          >
            {resolvedSlides.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous photograph"
                className="absolute left-1 sm:left-3 z-20 w-11 h-11 rounded-full bg-[#160B24]/85 border border-[#E6C79C]/35 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                transform: zoom <= 1.02 ? `translate3d(${swipe.dragOffset}px, 0, 0)` : undefined,
                opacity:
                  zoom <= 1.02 && swipe.isSwiping
                    ? Math.max(0.7, 1 - Math.abs(swipe.dragOffset) / 520)
                    : 1,
                transition: swipe.isSwiping
                  ? 'none'
                  : 'transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out',
              }}
            >
              <AnimatePresence mode="wait" custom={slideDirection}>
                <motion.div
                  key={current.src}
                  custom={slideDirection}
                  variants={{
                    enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 36, scale: 0.98 }),
                    center: { opacity: 1, x: 0, scale: 1 },
                    exit: (dir: 1 | -1) => ({ opacity: 0, x: dir * -36, scale: 0.98 }),
                  }}
                  initial={reducedMotion ? false : 'enter'}
                  animate="center"
                  exit={reducedMotion ? undefined : 'exit'}
                  transition={{ duration: reducedMotion ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
                  className="relative max-w-full max-h-full flex items-center justify-center"
                  style={{
                    transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
                    transition: isDragging
                      ? 'none'
                      : reducedMotion
                        ? 'none'
                        : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <div className="p-1.5 sm:p-2 rounded-[18px] bg-gradient-to-b from-[#231234] to-[#13081E] border border-[#E6C79C]/35 shadow-[0_32px_90px_-18px_rgba(0,0,0,0.92)]">
                    <img
                      src={current.src}
                      alt={current.alt}
                      width={current.width}
                      height={current.height}
                      draggable={false}
                      decoding="async"
                      className="block max-h-[68vh] sm:max-h-[72vh] max-w-[92vw] w-auto h-auto object-contain rounded-[12px]"
                    />
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {resolvedSlides.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photograph"
                className="absolute right-1 sm:right-3 z-20 w-11 h-11 rounded-full bg-[#160B24]/85 border border-[#E6C79C]/35 text-[#F7F1EB] hover:border-[#E6C79C] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Caption Footer */}
          <div
            className="relative z-20 max-w-2xl mx-auto text-center space-y-1.5 pb-1"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-center gap-2.5">
              <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#E6C79C]/55" />
              <GlowingStarSvg size={14} color="#E6C79C" />
              <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#E6C79C]/55" />
            </div>
            {current.heading && (
              <h2
                id="cinematic-viewer-title"
                className="font-display text-2xl sm:text-3xl text-[#F7F1EB]"
              >
                {current.heading}
              </h2>
            )}
            {current.caption && (
              <p className="font-hand text-xl sm:text-2xl text-[#F1DEC0] leading-snug">
                {current.caption}
              </p>
            )}
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#C4B7CE]/65 pt-0.5">
              {zoom > 1
                ? 'Drag to explore · Pinch or scroll to zoom · Double-tap to reset'
                : 'Double-tap, pinch, or use + to zoom closer'}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
