import React from 'react';
import type { HoverCornerState, PageTurnState } from './usePageTurnPhysics';

interface RealisticTurningLeafProps {
  turn: PageTurnState;
  frontContent: React.ReactNode;
  backContent: React.ReactNode;
}

/**
 * Renders the physical 3D turning parchment leaf for desktop two-page spreads:
 * - True double-sided cotton-parchment leaf (live front page + live back page)
 * - Explicit 90-degree visibility handoff paired with backfaceVisibility: hidden
 *   to eliminate 1-frame mid-flip flashes and 3D z-fighting across all browsers
 * - Positive Z-lift (always >= 2px) so the leaf stays strictly in front of base pages
 * - Dynamic curved paper arch highlight and soft umber cast shadow
 */
export function RealisticTurningLeaf({
  turn,
  frontContent,
  backContent,
}: RealisticTurningLeafProps) {
  const { direction, progress, verticalBias } = turn;
  const clamped = Math.max(0, Math.min(1, progress));
  const leafOrigin: 'left' | 'right' = direction === 'next' ? 'left' : 'right';
  const rotateY = direction === 'next' ? -180 * clamped : 180 * clamped;
  const isSecondHalf = clamped >= 0.5;

  // Bell curve peaking at mid-turn (progress = 0.5) when leaf rises highest off the stack
  const arch = Math.sin(clamped * Math.PI);
  // Subtle perspective pitch driven by upper/lower corner bias
  const tiltX = -verticalBias * arch * 2.1;
  // Always keep Z strictly above stationary base pages (z = 0) to prevent z-fighting
  const liftZ = 2 + arch * 16;
  const sheenPos = Math.round(14 + clamped * 72);
  const shadowReach = Math.round(18 + arch * 54);

  const frontCornerRound = leafOrigin === 'left' ? 'rounded-r-[7px]' : 'rounded-l-[7px]';
  const backCornerRound = leafOrigin === 'left' ? 'rounded-l-[7px]' : 'rounded-r-[7px]';

  return (
    <>
      {/* Dynamic Cast Shadow across underlying spread pages */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[7px] overflow-hidden"
        style={{
          background:
            direction === 'next'
              ? !isSecondHalf
                ? `linear-gradient(90deg, transparent 48%, rgba(22,8,14,${(arch * 0.34).toFixed(3)}) 50%, rgba(22,8,14,${(arch * 0.2).toFixed(3)}) ${Math.min(98, 50 + shadowReach)}%, transparent 100%)`
                : `linear-gradient(270deg, transparent 48%, rgba(22,8,14,${(arch * 0.32).toFixed(3)}) 50%, rgba(22,8,14,${(arch * 0.16).toFixed(3)}) ${Math.min(98, 50 + shadowReach)}%, transparent 100%)`
              : !isSecondHalf
                ? `linear-gradient(270deg, transparent 48%, rgba(22,8,14,${(arch * 0.34).toFixed(3)}) 50%, rgba(22,8,14,${(arch * 0.2).toFixed(3)}) ${Math.min(98, 50 + shadowReach)}%, transparent 100%)`
                : `linear-gradient(90deg, transparent 48%, rgba(22,8,14,${(arch * 0.32).toFixed(3)}) 50%, rgba(22,8,14,${(arch * 0.16).toFixed(3)}) ${Math.min(98, 50 + shadowReach)}%, transparent 100%)`,
        }}
      />

      {/* Deepening stitched-binding ambient occlusion during mid-turn */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-12 z-20"
        style={{
          opacity: 0.22 + arch * 0.52,
          background:
            'linear-gradient(90deg, transparent 0%, rgba(24,8,14,0.32) 46%, rgba(16,5,10,0.46) 50%, rgba(24,8,14,0.32) 54%, transparent 100%)',
        }}
      />

      {/* Physical 3D Double-Sided Turning Parchment Leaf */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-1/2 z-40 will-change-transform ${
          leafOrigin === 'left' ? 'left-1/2' : 'left-0'
        }`}
        style={{
          transformOrigin: leafOrigin === 'left' ? 'left center' : 'right center',
          transformStyle: 'preserve-3d',
          transform: `translateZ(${liftZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg)`,
        }}
      >
        {/* FRONT FACE OF TURNING SHEET (0deg -> 90deg) */}
        <div
          className={`absolute inset-0 overflow-hidden ${frontCornerRound}`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            visibility: isSecondHalf ? 'hidden' : 'visible',
            transform: 'translateZ(0.5px)',
          }}
        >
          {frontContent}

          {/* Curved paper cylinder shading & warm candlelight sheen */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(${
                leafOrigin === 'left' ? '90deg' : '270deg'
              }, rgba(28,11,16,${(arch * 0.32).toFixed(3)}) 0%, rgba(28,11,16,${(arch * 0.09).toFixed(3)}) 14%, rgba(255,250,236,${(arch * 0.26).toFixed(3)}) ${sheenPos}%, rgba(44,20,22,${(arch * 0.13).toFixed(3)}) 94%, rgba(30,12,16,${(arch * 0.24).toFixed(3)}) 100%)`,
            }}
          />

          {/* Tactile gilded cotton-paper outer thickness rim */}
          <div
            className={`absolute inset-y-0 w-[3px] ${
              leafOrigin === 'left' ? 'right-0' : 'left-0'
            }`}
            style={{
              opacity: 0.3 + arch * 0.7,
              background:
                'linear-gradient(180deg, #D9C39D 0%, #F7ECD8 50%, #C6A777 100%)',
              boxShadow:
                leafOrigin === 'left'
                  ? '-2px 0 8px rgba(32,12,18,0.28)'
                  : '2px 0 8px rgba(32,12,18,0.28)',
            }}
          />
        </div>

        {/* BACK FACE OF TURNING SHEET (90deg -> 180deg) */}
        <div
          className={`absolute inset-0 overflow-hidden ${backCornerRound}`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            visibility: isSecondHalf ? 'visible' : 'hidden',
            transform: 'rotateY(180deg) translateZ(0.5px)',
          }}
        >
          {backContent}

          {/* Reverse curved paper arch lighting as sheet settles onto opposite stack */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(${
                leafOrigin === 'left' ? '270deg' : '90deg'
              }, rgba(28,11,16,${(arch * 0.32).toFixed(3)}) 0%, rgba(28,11,16,${(arch * 0.09).toFixed(3)}) 14%, rgba(255,250,236,${(arch * 0.22).toFixed(3)}) ${100 - sheenPos}%, rgba(44,20,22,${(arch * 0.11).toFixed(3)}) 94%, rgba(30,12,16,${(arch * 0.2).toFixed(3)}) 100%)`,
            }}
          />

          {/* Reverse outer edge paper rim */}
          <div
            className={`absolute inset-y-0 w-[3px] ${
              leafOrigin === 'left' ? 'left-0' : 'right-0'
            }`}
            style={{
              opacity: 0.3 + arch * 0.7,
              background:
                'linear-gradient(180deg, #D9C39D 0%, #F7ECD8 50%, #C6A777 100%)',
            }}
          />
        </div>
      </div>
    </>
  );
}

interface InteractiveCornerCurlProps {
  direction: 'next' | 'prev';
  corner: 'top' | 'bottom';
  activeHover: HoverCornerState | null;
  disabled: boolean;
  hiddenVisual?: boolean;
  onHoverChange: (next: HoverCornerState | null) => void;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  onKeyboardTurn: () => void;
}

/**
 * Tactile interactive parchment corner peel cue on the four outer desktop book corners.
 * Gently folds back on hover to invite dragging or clicking to turn the leaf.
 */
export function InteractiveCornerCurl({
  direction,
  corner,
  activeHover,
  disabled,
  hiddenVisual = false,
  onHoverChange,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onKeyboardTurn,
}: InteractiveCornerCurlProps) {
  if (disabled) return null;

  const isHovered =
    !hiddenVisual &&
    activeHover?.direction === direction &&
    activeHover?.corner === corner;

  const posClass =
    direction === 'next'
      ? corner === 'bottom'
        ? 'bottom-0 right-0'
        : 'top-0 right-0'
      : corner === 'bottom'
        ? 'bottom-0 left-0'
        : 'top-0 left-0';

  const foldGradient =
    direction === 'next'
      ? corner === 'bottom'
        ? 'linear-gradient(315deg, rgba(44,18,24,0.22) 0%, rgba(164,128,76,0.44) 44%, #F9EFE0 49%, #E9D6B5 52%, transparent 54%)'
        : 'linear-gradient(225deg, rgba(44,18,24,0.22) 0%, rgba(164,128,76,0.44) 44%, #F9EFE0 49%, #E9D6B5 52%, transparent 54%)'
      : corner === 'bottom'
        ? 'linear-gradient(45deg, rgba(44,18,24,0.22) 0%, rgba(164,128,76,0.44) 44%, #F9EFE0 49%, #E9D6B5 52%, transparent 54%)'
        : 'linear-gradient(135deg, rgba(44,18,24,0.22) 0%, rgba(164,128,76,0.44) 44%, #F9EFE0 49%, #E9D6B5 52%, transparent 54%)';

  const curlShadow =
    direction === 'next'
      ? corner === 'bottom'
        ? '-4px -4px 12px rgba(32,12,18,0.28)'
        : '-4px 4px 12px rgba(32,12,18,0.26)'
      : corner === 'bottom'
        ? '4px -4px 12px rgba(32,12,18,0.28)'
        : '4px 4px 12px rgba(32,12,18,0.26)';

  const label =
    direction === 'next'
      ? `Drag or click ${corner}-right corner to turn page forward`
      : `Drag or click ${corner}-left corner to turn page backward`;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onPointerEnter={() => onHoverChange({ direction, corner })}
      onPointerLeave={() => onHoverChange(null)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onKeyboardTurn();
        }
      }}
      className={`absolute ${posClass} w-20 h-20 z-30 cursor-grab active:cursor-grabbing touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C69F59]/70`}
    >
      {/* Subtle parchment peel fold triangle */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute ${posClass} block transition-all duration-200 ease-out`}
        style={{
          width: isHovered ? '58px' : corner === 'bottom' ? '34px' : '22px',
          height: isHovered ? '58px' : corner === 'bottom' ? '34px' : '22px',
          opacity: hiddenVisual ? 0 : isHovered ? 1 : corner === 'bottom' ? 0.62 : 0.22,
          background: foldGradient,
          boxShadow: isHovered ? curlShadow : 'none',
        }}
      />
    </div>
  );
}

interface MobileTurningSheetProps {
  turn: PageTurnState;
  topContent: React.ReactNode;
  underContent: React.ReactNode;
}

/**
 * Single-page mobile/tablet tactile page peel:
 * - Forward turn: lifts and swings the current parchment leaf left off the left spine,
 *   progressively unveiling the next page underneath with realistic shadow & paper sheen.
 * - Backward turn: swings the previous parchment leaf back in from the left spine over
 *   the current page.
 */
export function MobileTurningSheet({
  turn,
  topContent,
  underContent,
}: MobileTurningSheetProps) {
  const { direction, progress } = turn;
  const clamped = Math.max(0, Math.min(1, progress));
  const arch = Math.sin(clamped * Math.PI);

  // Forward peels the active sheet away (0 -> -108deg); Backward unfolds the previous sheet back (-108deg -> 0)
  const effectiveProgress = direction === 'next' ? clamped : 1 - clamped;
  const rotateY = -108 * effectiveProgress;
  const shiftX = -16 * effectiveProgress;

  return (
    <div
      className="relative w-full"
      style={{ perspective: '1600px' }}
    >
      {/* Underlying stationary page revealed smoothly underneath */}
      <div className="relative rounded-[7px] overflow-hidden">
        {underContent}
        {/* Dynamic cast shadow falling from the peeling leaf onto the revealed page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background: `linear-gradient(90deg, rgba(22,8,14,${((1 - effectiveProgress) * 0.4).toFixed(3)}) 0%, rgba(22,8,14,${(arch * 0.24).toFixed(3)}) ${Math.round(20 + (1 - effectiveProgress) * 58)}%, transparent 100%)`,
          }}
        />
      </div>

      {/* Live Finger-Tracked Turning Parchment Leaf */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 rounded-[7px] overflow-hidden will-change-transform"
        style={{
          transformOrigin: 'left center',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform: `translateZ(2px) translateX(${shiftX.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg)`,
          boxShadow: `${Math.round(8 + arch * 18)}px 0 ${Math.round(18 + arch * 26)}px rgba(20,7,12,${(0.24 + arch * 0.34).toFixed(3)})`,
        }}
      >
        {topContent}
        {/* Subtle curving paper specular ridge */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(90deg, rgba(28,11,16,${(arch * 0.22).toFixed(3)}) 0%, rgba(255,250,236,${(arch * 0.2).toFixed(3)}) ${Math.round(35 + effectiveProgress * 45)}%, rgba(30,12,16,${(arch * 0.24).toFixed(3)}) 100%)`,
          }}
        />
        <div
          className="absolute inset-y-0 right-0 w-[3px]"
          style={{
            background: 'linear-gradient(180deg, #D9C39D 0%, #F7ECD8 50%, #C6A777 100%)',
          }}
        />
      </div>
    </div>
  );
}
