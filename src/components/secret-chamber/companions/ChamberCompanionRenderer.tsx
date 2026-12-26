import { memo, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import type { PetId } from '../../pets/petTypes';
import {
  getApprovedProfileSnapshot,
  preloadSingleCompanionClip,
} from './ChamberCompanionAnimations';
import type {
  ChamberDialogueBubble,
  CompanionActorState,
} from './ChamberCompanionTypes';

interface ChamberCompanionRendererProps {
  actor: CompanionActorState;
  bubble: ChamberDialogueBubble | null;
  compactStage?: boolean;
  onTap: (petId: PetId) => void;
  onDoubleTap: (petId: PetId) => void;
  onStroke: (petId: PetId) => void;
  onDismissBubble: (petId: PetId) => void;
}

export const ChamberCompanionRenderer = memo(function ChamberCompanionRenderer({
  actor,
  bubble,
  compactStage = false,
  onTap,
  onDoubleTap,
  onStroke,
  onDismissBubble,
}: ChamberCompanionRendererProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const profile = getApprovedProfileSnapshot(actor.petId);
  const clipDef = profile.clips[actor.clip] ?? profile.clips.idle_front;

  const [frameIndex, setFrameIndex] = useState(0);
  const strokeDistanceRef = useRef(0);
  const lastPointerXRef = useRef<number | null>(null);
  const lastStrokeTriggerRef = useRef(0);
  const lastTapTimeRef = useRef(0);

  useEffect(() => {
    setFrameIndex(0);
    preloadSingleCompanionClip(actor.petId, actor.clip);
  }, [actor.petId, actor.clip]);

  useEffect(() => {
    if (reducedMotion || clipDef.frames.length <= 1) {
      setFrameIndex(0);
      return;
    }

    const intervalMs = Math.max(90, Math.round(1000 / Math.max(1, clipDef.fps)));
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setFrameIndex((prev) => {
        if (!clipDef.loop && prev >= clipDef.frames.length - 1) return prev;
        return (prev + 1) % clipDef.frames.length;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [clipDef, reducedMotion]);

  const currentFrameUrl = clipDef.frames[frameIndex] ?? clipDef.frames[0];
  const shouldMirror = clipDef.allowFlip && actor.facing === 'left';

  // Scale cleanly for Sanctuary Plinth vs compact trial floor rail without distorting proportions
  const widthPx = compactStage
    ? Math.round(profile.baseWidthPx * 0.72)
    : Math.round(profile.baseWidthPx * 0.86);

  const isWalking = actor.behavior === 'walking' || actor.behavior === 'approaching';
  const bubbleAlignClass =
    actor.xPct < 26
      ? 'left-0 translate-x-0'
      : actor.xPct > 74
        ? 'right-0 translate-x-0'
        : 'left-1/2 -translate-x-1/2';

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    lastPointerXRef.current = e.clientX;
    strokeDistanceRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (lastPointerXRef.current === null) return;
    const dx = Math.abs(e.clientX - lastPointerXRef.current);
    lastPointerXRef.current = e.clientX;
    strokeDistanceRef.current += dx;

    const now = Date.now();
    if (strokeDistanceRef.current >= 42 && now - lastStrokeTriggerRef.current > 2200) {
      strokeDistanceRef.current = 0;
      lastStrokeTriggerRef.current = now;
      onStroke(actor.petId);
    }
  };

  const handlePointerUpOrCancel = () => {
    lastPointerXRef.current = null;
    strokeDistanceRef.current = 0;
  };

  const handleClick = () => {
    const now = Date.now();
    if (now - lastTapTimeRef.current < 320) {
      lastTapTimeRef.current = 0;
      onDoubleTap(actor.petId);
    } else {
      lastTapTimeRef.current = now;
      onTap(actor.petId);
    }
  };

  const travelTransitionMs = isWalking ? Math.max(950, actor.behaviorDurationMs) : 650;

  return (
    <div
      data-companion-id={actor.petId}
      data-companion-behavior={actor.behavior}
      data-companion-clip={actor.clip}
      style={{
        left: `${actor.xPct}%`,
        bottom: `${8 + actor.yOffsetPx}px`,
        transform: 'translateX(-50%)',
        transition: reducedMotion
          ? 'none'
          : `left ${travelTransitionMs}ms cubic-bezier(0.22, 1, 0.36, 1), bottom 550ms ease-out`,
      }}
      className="absolute z-20 flex flex-col items-center pointer-events-none select-none"
    >
      {/* Clamped Speech / Thought Bubble */}
      {bubble && (
        <div
          role="status"
          aria-live="polite"
          style={{
            backgroundColor: profile.bubbleBg,
            borderColor: profile.bubbleBorder,
            color: profile.bubbleText,
          }}
          className={`pointer-events-auto absolute bottom-full mb-2 ${bubbleAlignClass} w-max max-w-[min(248px,76vw)] rounded-xl border px-3 py-2 text-[11px] sm:text-xs leading-snug shadow-[0_12px_28px_rgba(0,0,0,0.75)] backdrop-blur-md z-30 ${
            bubble.tone === 'thought'
              ? 'border-dashed'
              : bubble.tone === 'whisper'
                ? 'italic border-opacity-70'
                : ''
          }`}
        >
          <div className="flex items-start gap-2">
            <div className="space-y-0.5 flex-1 min-w-0">
              <span
                className="block text-[9px] uppercase tracking-[0.18em] font-semibold"
                style={{ color: profile.accentColor }}
              >
                {profile.name}
                {bubble.tone === 'thought' ? ' · softly' : ''}
              </span>
              <p className="text-[11px] sm:text-xs leading-relaxed break-words">
                {bubble.text}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDismissBubble(actor.petId);
              }}
              aria-label={`Dismiss ${profile.name} note`}
              className="w-5 h-5 rounded-full flex items-center justify-center opacity-70 hover:opacity-100 shrink-0 cursor-pointer"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Grounded Ambient Stone Shadow */}
      <div
        aria-hidden="true"
        style={{
          width: `${Math.round(widthPx * 0.72 * clipDef.shadowScaleX)}px`,
        }}
        className="h-2 rounded-full bg-black/65 blur-[2px] -mb-2 translate-y-1 transition-all duration-300"
      />

      {/* Interactive Sprite Button (>=44x44px hit target) */}
      <motion.button
        type="button"
        onClick={handleClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        aria-label={`${profile.name} (${profile.coatDescription}) — currently ${actor.behavior.replace('_', ' ')}. Tap to interact or stroke gently.`}
        className="pointer-events-auto relative min-w-[48px] min-h-[48px] p-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] cursor-pointer group touch-manipulation"
        animate={
          reducedMotion
            ? undefined
            : actor.slowBlinkPulse
              ? { scaleY: [1, 0.965, 1], y: [0, 1, 0] }
              : actor.behavior === 'celebrating'
                ? { y: [0, -5, 0] }
                : {
                    scaleY: [1, 1 + clipDef.breatheScale, 1],
                    y: clipDef.strideBobPx > 0 ? [0, -clipDef.strideBobPx, 0] : 0,
                  }
        }
        transition={
          reducedMotion
            ? undefined
            : {
                duration: actor.slowBlinkPulse ? 2.4 : isWalking ? 0.42 : 2.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
      >
        <img
          src={currentFrameUrl}
          alt={profile.name}
          draggable={false}
          style={{
            width: `${widthPx}px`,
            height: `${Math.round(widthPx * 0.92)}px`,
            transform: shouldMirror ? 'scaleX(-1)' : undefined,
          }}
          className="object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.72)] select-none"
        />

        <span
          aria-hidden="true"
          className="sr-only group-hover:not-sr-only group-focus-visible:not-sr-only absolute -bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-[#0D0508]/95 border border-[#D4AF6A]/45 text-[9px] uppercase tracking-[0.16em] text-[#F5D896] whitespace-nowrap"
        >
          {profile.name}
        </span>
      </motion.button>
    </div>
  );
});
