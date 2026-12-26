import { memo, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { isPetSpriteDecoded, PET_PROFILES, preloadPetSpriteUrl } from './petAssets';
import type { PetPhysicsStore } from './PetPhysicsStore';
import type {
  PetDialogueBubble,
  PetEntity,
  PetId,
  PetKinematicState,
  PetSuggestionAction,
} from './petTypes';

export interface PetInteractionHandlers {
  onTap: (petId: PetId, pointerX: number, pointerY: number) => void;
  onDoubleTap: (petId: PetId) => void;
  onLongPress: (petId: PetId) => void;
  onPetStroke: (petId: PetId) => void;
  onDragStart: (petId: PetId) => void;
  onDragMove: (petId: PetId, clientX: number, clientY: number) => void;
  onDragEnd: (petId: PetId, clientX: number, clientY: number) => void;
  onAcceptSuggestion?: (suggestion: PetSuggestionAction, petId: PetId) => void;
  onDismissBubble?: (petId: PetId, suggestion?: PetSuggestionAction) => void;
}

export interface PetCharacterProps {
  pet: PetEntity;
  physicsStore: PetPhysicsStore;
  bubble: PetDialogueBubble | null;
  reducedMotion: boolean;
  dragEnabled: boolean;
  isCompactViewport: boolean;
  handlers: PetInteractionHandlers;
}

function MicroCueBadge({ cue, petId }: { cue: PetEntity['microCue']; petId: PetId }) {
  if (cue === 'none') return null;
  const color = petId === 'zara' ? '#F3B478' : '#D5CBE2';

  if (cue === 'heart') {
    return (
      <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#F2A3B3]" fill="currentColor" aria-hidden="true">
        <path d="M10 17.4l-1.25-1.15C4.3 12.2 1.5 9.65 1.5 6.45 1.5 3.9 3.5 2 6.05 2c1.45 0 2.85.68 3.95 1.75C11.1 2.68 12.5 2 13.95 2 16.5 2 18.5 3.9 18.5 6.45c0 3.2-2.8 5.75-7.25 9.8L10 17.4z" />
      </svg>
    );
  }
  if (cue === 'zzz') {
    return (
      <span className="text-[11px] font-serif italic tracking-wider" style={{ color }}>
        zZz
      </span>
    );
  }
  if (cue === 'question') {
    return (
      <span className="text-xs font-serif font-semibold" style={{ color }}>
        ?
      </span>
    );
  }
  if (cue === 'exclaim') {
    return (
      <span className="text-xs font-serif font-semibold" style={{ color }}>
        !
      </span>
    );
  }
  if (cue === 'purr') {
    return (
      <span className="text-[10px] font-serif italic tracking-wide" style={{ color }}>
        purr~
      </span>
    );
  }
  if (cue === 'blink') {
    return (
      <span className="text-[10px] font-serif italic" style={{ color }}>
        ~
      </span>
    );
  }
  if (cue === 'annoyed') {
    return (
      <span className="text-[11px] font-serif italic text-[#E7A1A1]">
        hmph
      </span>
    );
  }
  return null;
}

/**
 * 60fps 2D Sprite Character Renderer for the original approved Zara (ginger longhair)
 * and Ash (grey Persian) transparent PNG sprite sheets.
 * Subscribes directly to PetPhysicsStore to update DOM transforms, grounded shadow,
 * squash/stretch, stride bob, breathing, and frame src at 60fps with zero React thrashing.
 */
function PetCharacterRenderer({
  pet,
  physicsStore,
  bubble,
  reducedMotion,
  dragEnabled,
  isCompactViewport,
  handlers,
}: PetCharacterProps) {
  const profile = PET_PROFILES[pet.id];
  const widthPx = Math.round(profile.baseWidthPx * (isCompactViewport ? 0.78 : 1));
  const heightPx = widthPx;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const bodyWrapRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const lastSrcRef = useRef<string>(profile.clips.idle_front.frames[0]);

  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;
  const widthRef = useRef(widthPx);
  widthRef.current = widthPx;

  const gestureRef = useRef({
    pointerDownAt: 0,
    startX: 0,
    startY: 0,
    strokeDistance: 0,
    dragActive: false,
    longPressTriggered: false,
    longPressTimer: null as number | null,
    lastTapAt: 0,
    lastStrokeAt: 0,
    pointerId: null as number | null,
  });

  // Subscribe directly to 60fps PetPhysicsStore updates (zero React re-render per frame)
  useEffect(() => {
    const applyKinematic = (k: PetKinematicState) => {
      const rootEl = rootRef.current;
      const bodyEl = bodyWrapRef.current;
      const imgEl = imgRef.current;
      const shadowEl = shadowRef.current;
      if (!rootEl || !bodyEl || !imgEl || !shadowEl) return;

      if (!k.present) {
        rootEl.style.display = 'none';
        return;
      }

      rootEl.style.display = 'block';
      const w = widthRef.current;
      const leftPx = k.x - w * 0.5 + k.offsetX;
      const topPx = k.y - w + k.offsetY;
      rootEl.style.transform = `translate3d(${leftPx.toFixed(1)}px, ${topPx.toFixed(1)}px, 0)`;
      rootEl.style.zIndex = String(k.isDragging ? 60 : Math.max(10, Math.round(k.y)));

      // Resolve exact character-locked 2D sprite frame (never falls back to another cat!)
      const clipDef = profile.clips[k.clip] ?? profile.clips.idle_front;
      const frameIdx =
        clipDef.frames.length > 1
          ? Math.min(clipDef.frames.length - 1, Math.floor(k.stridePhase) % clipDef.frames.length)
          : 0;
      const nextSrc = clipDef.frames[frameIdx] ?? profile.clips.idle_front.frames[0];
      if (lastSrcRef.current !== nextSrc) {
        if (isPetSpriteDecoded(nextSrc)) {
          lastSrcRef.current = nextSrc;
          imgEl.src = nextSrc;
        } else {
          preloadPetSpriteUrl(nextSrc, () => {
            if (imgRef.current && lastSrcRef.current !== nextSrc) {
              lastSrcRef.current = nextSrc;
              imgRef.current.src = nextSrc;
            }
          });
        }
      }

      // Natural horizontal facing flip for side poses (never flips front/back poses)
      const flipX = clipDef.allowFlip && k.facing === 'left' ? -1 : 1;

      // Subtle living stride bob & breathing cadence
      const tSec = performance.now() * 0.001;
      const reduced = reducedMotionRef.current;
      const breathe = reduced
        ? 0
        : Math.sin(tSec * (pet.id === 'zara' ? 2.5 : 1.9) + (pet.id === 'zara' ? 0 : 1.4)) *
          clipDef.breatheScale;
      const strideBob =
        !reduced && clipDef.strideBobPx > 0 && k.z === 0
          ? -Math.abs(Math.sin(k.stridePhase * Math.PI * 0.5)) * clipDef.strideBobPx
          : 0;

      const scaleX = flipX * k.squashX * (1 - breathe * 0.45) * (k.isDragging ? 1.05 : 1);
      const scaleY = k.squashY * (1 + breathe) * (k.isDragging ? 1.05 : 1);
      const liftY = -k.z + strideBob;
      const totalTilt = k.tiltDeg + k.headTiltDeg * 0.45;

      bodyEl.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0) rotate(${totalTilt.toFixed(1)}deg) scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`;

      // Grounded soft contact shadow directly beneath paws (scales cleanly with jump height k.z)
      const jumpRatio = Math.max(0.42, 1 - k.z / 160);
      const shadowScaleX = clipDef.shadowScaleX * jumpRatio;
      const shadowOpacity = k.isDragging ? 0.16 : 0.44 * jumpRatio;
      shadowEl.style.transform = `translateX(-50%) scaleX(${shadowScaleX.toFixed(3)}) scaleY(${jumpRatio.toFixed(3)})`;
      shadowEl.style.opacity = shadowOpacity.toFixed(2);
    };

    const unsubscribe = physicsStore.subscribe(pet.id, applyKinematic);
    return () => unsubscribe();
  }, [pet.id, physicsStore, profile]);

  const clearLongPress = () => {
    const g = gestureRef.current;
    if (g.longPressTimer !== null) {
      window.clearTimeout(g.longPressTimer);
      g.longPressTimer = null;
    }
  };

  useEffect(() => {
    return () => clearLongPress();
  }, []);

  if (!pet.present) return null;

  const initialClipDef = profile.clips[pet.clip] ?? profile.clips.idle_front;
  const initialSrc = initialClipDef.frames[0] ?? profile.clips.idle_front.frames[0];

  return (
    <div
      ref={rootRef}
      role="button"
      tabIndex={0}
      aria-label={`${profile.name}, ${profile.coatDescription}. Press or tap to interact.`}
      className="fixed top-0 left-0 pointer-events-auto select-none touch-none focus-visible:outline-2 focus-visible:outline-[#E6C79C] focus-visible:outline-offset-2 rounded-2xl"
      style={{
        width: widthPx,
        height: heightPx,
        cursor: pet.isDragging ? 'grabbing' : dragEnabled ? 'grab' : 'pointer',
      }}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.stopPropagation();
        const g = gestureRef.current;
        g.pointerDownAt = Date.now();
        g.startX = e.clientX;
        g.startY = e.clientY;
        g.strokeDistance = 0;
        g.dragActive = false;
        g.longPressTriggered = false;
        g.pointerId = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);

        clearLongPress();
        g.longPressTimer = window.setTimeout(() => {
          if (!g.dragActive) {
            g.longPressTriggered = true;
            handlers.onLongPress(pet.id);
          }
        }, 540);
      }}
      onPointerMove={(e) => {
        const g = gestureRef.current;
        if (g.pointerId !== e.pointerId) return;
        const dx = e.clientX - g.startX;
        const dy = e.clientY - g.startY;
        const dist = Math.hypot(dx, dy);

        if (g.dragActive) {
          handlers.onDragMove(pet.id, e.clientX, e.clientY);
          return;
        }

        if (dragEnabled && dist > 20 && Date.now() - g.pointerDownAt > 160) {
          clearLongPress();
          g.dragActive = true;
          handlers.onDragStart(pet.id);
          handlers.onDragMove(pet.id, e.clientX, e.clientY);
          return;
        }

        g.strokeDistance += Math.abs(e.movementX) + Math.abs(e.movementY);
        if (g.strokeDistance > 42 && Date.now() - g.lastStrokeAt > 1600) {
          clearLongPress();
          g.lastStrokeAt = Date.now();
          g.longPressTriggered = true;
          handlers.onPetStroke(pet.id);
        }
      }}
      onPointerUp={(e) => {
        const g = gestureRef.current;
        if (g.pointerId !== e.pointerId) return;
        e.stopPropagation();
        clearLongPress();
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
        g.pointerId = null;

        if (g.dragActive) {
          g.dragActive = false;
          handlers.onDragEnd(pet.id, e.clientX, e.clientY);
          return;
        }
        if (g.longPressTriggered) return;

        const now = Date.now();
        if (now - g.lastTapAt < 320) {
          g.lastTapAt = 0;
          handlers.onDoubleTap(pet.id);
        } else {
          g.lastTapAt = now;
          handlers.onTap(pet.id, e.clientX, e.clientY);
        }
      }}
      onPointerCancel={() => {
        const g = gestureRef.current;
        clearLongPress();
        if (g.dragActive) {
          g.dragActive = false;
          const k = physicsStore.get(pet.id);
          handlers.onDragEnd(pet.id, k.x, k.y);
        }
        g.pointerId = null;
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const k = physicsStore.get(pet.id);
          handlers.onTap(pet.id, k.x, k.y - 40);
        }
      }}
    >
      {/* Ground Contact Shadow */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[3px] left-1/2 w-[70%] h-[13px] rounded-full"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(6, 2, 14, 0.65) 0%, rgba(6, 2, 14, 0.24) 55%, rgba(6, 2, 14, 0) 100%)',
          transform: 'translateX(-50%)',
        }}
      />

      {/* Character Sprite Body */}
      <div
        ref={bodyWrapRef}
        className="w-full h-full flex items-end justify-center origin-bottom will-change-transform"
      >
        <img
          ref={imgRef}
          src={initialSrc}
          alt={profile.name}
          draggable={false}
          decoding="async"
          className="w-full h-full object-contain object-bottom pointer-events-none select-none drop-shadow-[0_6px_12px_rgba(8,3,16,0.42)]"
        />
      </div>

      {/* Expressive Micro-Cue (shown when no dialogue bubble is active) */}
      <AnimatePresence>
        {pet.microCue !== 'none' && !bubble && (
          <motion.div
            key={`cue-${pet.microCue}`}
            initial={reducedMotion ? false : { opacity: 0, y: 4, scale: 0.85 }}
            animate={{ opacity: 0.95, y: -6, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.85 }}
            transition={{ duration: 0.22 }}
            aria-hidden="true"
            className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 flex items-center justify-center px-1.5 py-0.5 rounded-full bg-[#160A20]/85 border border-[#E6C79C]/25 shadow-sm"
          >
            <MicroCueBadge cue={pet.microCue} petId={pet.id} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Speech / Thought Dialogue Bubble — viewport-clamped, legible, with dismiss & optional suggestion */}
      <AnimatePresence>
        {bubble && (() => {
          const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
          const kPos = physicsStore.get(pet.id);
          const nearLeft = kPos.x < 190;
          const nearRight = kPos.x > vw - 190;
          const nearTop = kPos.y < 240;
          const alignClass = nearLeft
            ? 'left-0 translate-x-0'
            : nearRight
              ? 'right-0 left-auto translate-x-0'
              : 'left-1/2 -translate-x-1/2';
          const verticalClass = nearTop
            ? 'top-[calc(100%+10px)] bottom-auto'
            : 'bottom-[calc(100%+10px)] top-auto';
          const moodLabel = bubble.mood ? bubble.mood.replace(/_/g, ' ') : null;

          return (
            <motion.div
              key={bubble.id}
              initial={reducedMotion ? false : { opacity: 0, y: nearTop ? -6 : 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: nearTop ? -4 : -4, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              aria-live="polite"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className={`pointer-events-auto absolute ${verticalClass} ${alignClass} w-[min(320px,calc(100vw-28px))] sm:w-max sm:max-w-[344px] px-4 py-3 shadow-[0_14px_34px_rgba(6,2,14,0.82)] backdrop-blur-md z-50`}
              style={{
                backgroundColor: profile.bubbleBg,
                border:
                  bubble.bubbleStyle === 'thought'
                    ? `1px dashed ${profile.bubbleBorder}`
                    : `1px solid ${profile.bubbleBorder}`,
                borderRadius: bubble.bubbleStyle === 'thought' ? '18px' : '15px',
                color: profile.bubbleText,
              }}
            >
              <div className="flex items-center justify-between gap-3 mb-1">
                <span className="inline-flex items-baseline gap-2 min-w-0">
                  <span
                    className="text-[10.5px] uppercase tracking-[0.18em] font-semibold"
                    style={{ color: profile.accentColor }}
                  >
                    {profile.name}
                  </span>
                  {moodLabel && (
                    <span className="text-[10px] italic text-[#CFC3DA]/75 truncate">
                      {moodLabel}
                    </span>
                  )}
                </span>

                <button
                  type="button"
                  onClick={() => handlers.onDismissBubble?.(pet.id, bubble.suggestion)}
                  aria-label={`Dismiss ${profile.name}'s message`}
                  className="w-6 h-6 -mr-1 -mt-0.5 rounded-full flex items-center justify-center text-[#CFC3DA]/70 hover:text-[#FAF0DE] hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <p className="text-[13.5px] sm:text-[14.5px] leading-[1.48] font-serif text-pretty">
                {bubble.text}
              </p>

              {bubble.suggestion && (
                <div className="mt-2.5 pt-2 border-t border-white/12 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handlers.onAcceptSuggestion?.(bubble.suggestion!, pet.id)}
                    className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E6C79C]/18 hover:bg-[#E6C79C]/28 border border-[#E6C79C]/45 text-[#FAF0DE] text-[11.5px] font-medium tracking-[0.04em] transition-colors cursor-pointer"
                  >
                    <span>{bubble.suggestion.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                  </button>
                </div>
              )}
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}

export const ZaraPet = memo(function ZaraPet(props: PetCharacterProps) {
  return <PetCharacterRenderer {...props} />;
});

export const AshPet = memo(function AshPet(props: PetCharacterProps) {
  return <PetCharacterRenderer {...props} />;
});
