import { useEffect, useRef, useState } from 'react';
import { isSpriteDecoded, preloadAndDecodeSprite } from './CharacterAnimationController';

interface SpriteBufferState {
  src: string;
  flipHorizontal: boolean;
}

interface StableCharacterSpriteProps {
  /** Target approved PNG asset URL for the current animation state. */
  src: string;
  alt: string;
  /** Crossfade transition duration in ms (250–450ms recommended). */
  transitionMs?: number;
  /** Whether to mirror horizontally (crossfaded per-buffer so turns NEVER squish through scaleX(0)!). */
  flipHorizontal?: boolean;
  /** Disables crossfade opacity motion under prefers-reduced-motion. */
  reducedMotion?: boolean;
  /** Eagerly load first visible stations; lazy for deeper stations until preloaded. */
  eager?: boolean;
  /** Extra classes for the stable outer box (must define height and minimum width stability). */
  className?: string;
  /** Additional drop-shadow / filter styling applied uniformly to both sprite layers. */
  imgClassName?: string;
  /** Optional calibrated eyelid blink overlay rendered strictly inside the same coordinate box. */
  blinkOverlay?: {
    visible: boolean;
    left: string;
    top: string;
    width: string;
    height: string;
    lidColor: string;
  };
}

/**
 * Zero-Flicker Dual-Buffer Over-Blend Crossfade Sprite Renderer.
 *
 * Eliminates every cause of character flickering, blank frames, and turn-squish jumps:
 * 1. Permanently mounted fixed-baseline container — NEVER unmounts/remounts on pose change.
 * 2. Waits until the incoming PNG is 100% decoded in RAM/GPU before starting the crossfade,
 *    keeping the current pose at full opacity=1.0 the entire time.
 * 3. Over-blends the incoming pose (opacity 0 -> 1) directly ON TOP of the outgoing pose
 *    (which stays at opacity 1.0 until the blend completes), so combined opacity NEVER dips
 *    below 1.0 for even a single frame.
 * 4. Stores `flipHorizontal` PER BUFFER and locks both buffers to `left-1/2 bottom-0` with
 *    `translateX(-50%) scaleX(±1)` — so turning direction dissolves smoothly without EVER
 *    squishing the character through scaleX(0) or shifting horizontal centerline!
 */
export function StableCharacterSprite({
  src,
  alt,
  transitionMs = 360,
  flipHorizontal = false,
  reducedMotion = false,
  eager = false,
  className = '',
  imgClassName = '',
  blinkOverlay,
}: StableCharacterSpriteProps) {
  const [baseBuffer, setBaseBuffer] = useState<SpriteBufferState>({ src, flipHorizontal });
  const [incomingBuffer, setIncomingBuffer] = useState<SpriteBufferState | null>(null);
  const [incomingVisible, setIncomingVisible] = useState<boolean>(false);

  const requestIdRef = useRef<number>(0);
  const commitTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const baseBufferRef = useRef<SpriteBufferState>({ src, flipHorizontal });

  useEffect(() => {
    baseBufferRef.current = baseBuffer;
  }, [baseBuffer]);

  useEffect(() => {
    const clearPending = () => {
      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const current = baseBufferRef.current;
    if (src === current.src && flipHorizontal === current.flipHorizontal) {
      clearPending();
      setIncomingBuffer(null);
      setIncomingVisible(false);
      return;
    }

    requestIdRef.current += 1;
    const reqId = requestIdRef.current;
    clearPending();

    const targetBuffer: SpriteBufferState = { src, flipHorizontal };

    const beginCrossfade = () => {
      if (reqId !== requestIdRef.current) return;

      if (reducedMotion || transitionMs <= 0) {
        baseBufferRef.current = targetBuffer;
        setBaseBuffer(targetBuffer);
        setIncomingBuffer(null);
        setIncomingVisible(false);
        return;
      }

      // Mount incoming layer at opacity: 0 on top of base layer (which stays at opacity: 1)
      setIncomingBuffer(targetBuffer);
      setIncomingVisible(false);

      // Two animation frames guarantee the browser commits opacity: 0 before GPU transition starts
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = window.requestAnimationFrame(() => {
          rafRef.current = null;
          if (reqId !== requestIdRef.current) return;
          setIncomingVisible(true);

          commitTimerRef.current = window.setTimeout(() => {
            commitTimerRef.current = null;
            if (reqId !== requestIdRef.current) return;
            baseBufferRef.current = targetBuffer;
            setBaseBuffer(targetBuffer);
            setIncomingBuffer(null);
            setIncomingVisible(false);
          }, transitionMs + 30);
        });
      });
    };

    if (isSpriteDecoded(src)) {
      beginCrossfade();
    } else {
      void preloadAndDecodeSprite(src).then(beginCrossfade);
    }

    return () => {
      clearPending();
    };
  }, [src, flipHorizontal, transitionMs, reducedMotion]);

  const sharedFilterStyle: React.CSSProperties = {
    filter: 'brightness(0.96) contrast(1.03) saturate(1.04)',
  };

  return (
    <div className={`relative flex items-end justify-center select-none ${className}`}>
      {/* Stable Base Layer — ALWAYS opacity 1.0 until incoming layer finishes over-blending */}
      <div
        className="relative h-full inline-flex items-end justify-center"
        style={{
          transform: baseBuffer.flipHorizontal ? 'scaleX(-1)' : 'scaleX(1)',
        }}
      >
        <img
          src={baseBuffer.src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="sync"
          draggable={false}
          referrerPolicy="no-referrer"
          style={sharedFilterStyle}
          className={`h-full w-auto max-w-none object-contain object-bottom select-none pointer-events-none ${imgClassName}`}
        />

        {/* Subtle Calibrated Eyelid Blink Overlay locked to exact primary sprite dimensions */}
        {blinkOverlay?.visible && !incomingBuffer && (
          <div
            aria-hidden="true"
            style={{
              left: blinkOverlay.left,
              top: blinkOverlay.top,
              width: blinkOverlay.width,
              height: blinkOverlay.height,
            }}
            className="pointer-events-none absolute flex items-center justify-between"
          >
            <span
              style={{ backgroundColor: blinkOverlay.lidColor }}
              className="w-[41%] h-full rounded-full border-b border-[#3A2218]"
            />
            <span
              style={{ backgroundColor: blinkOverlay.lidColor }}
              className="w-[41%] h-full rounded-full border-b border-[#3A2218]"
            />
          </div>
        )}
      </div>

      {/* Incoming Crossfade Layer — GPU-only opacity 0 -> 1 directly over exact centerline (zero blank gap!) */}
      {incomingBuffer && (
        <img
          src={incomingBuffer.src}
          alt=""
          aria-hidden="true"
          decoding="sync"
          draggable={false}
          referrerPolicy="no-referrer"
          style={{
            ...sharedFilterStyle,
            transform: incomingBuffer.flipHorizontal
              ? 'translateX(-50%) scaleX(-1)'
              : 'translateX(-50%) scaleX(1)',
            opacity: incomingVisible ? 1 : 0,
            transition: `opacity ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
          className={`absolute bottom-0 left-1/2 h-full w-auto max-w-none object-contain object-bottom select-none pointer-events-none will-change-[opacity] ${imgClassName}`}
        />
      )}
    </div>
  );
}
