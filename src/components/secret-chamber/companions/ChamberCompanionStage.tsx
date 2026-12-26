import { ChamberCompanionRenderer } from './ChamberCompanionRenderer';
import { useChamberCompanions } from './ChamberCompanionContext';

interface ChamberCompanionStageProps {
  /** Compact height fits cleanly along Wing & Trial foreground ledges without crowding controls */
  compact?: boolean;
  /** Semantic landmark description for screen readers only (no visible dashboard label/toolbar) */
  surfaceLabel?: string;
}

/**
 * Architectural foreground layer placing Zara and Ash directly onto Chamber stonework
 * across the Grand Atrium steps, Wing entrance arches, and Trial plinths.
 * Zero card boxes, companion grids, or floating pet toolbars.
 */
export function ChamberCompanionStage({
  compact = false,
  surfaceLabel = 'Secret Chamber architectural foreground',
}: ChamberCompanionStageProps) {
  const {
    actors,
    bubbles,
    sceneContext,
    tapCompanion,
    doubleTapCompanion,
    strokeCompanion,
    dismissBubble,
  } = useChamberCompanions();

  if (!sceneContext.companionsVisible || sceneContext.zone === 'threshold') {
    return null;
  }

  return (
    <div
      role="region"
      aria-label={surfaceLabel}
      data-companion-stage={sceneContext.zone}
      className="relative w-full pointer-events-none select-none overflow-visible"
    >
      <div
        className={`relative w-full ${compact ? 'h-[92px] sm:h-[104px]' : 'h-[116px] sm:h-[132px]'} overflow-visible`}
      >
        {/* Subtle carved stone ledge & soft architectural floor shadow integrated into the scene */}
        <div
          aria-hidden="true"
          className="absolute inset-x-4 bottom-0 h-5 rounded-full bg-gradient-to-t from-[#050203]/80 via-[#15080D]/35 to-transparent blur-[1px]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-6 bottom-1 h-px bg-gradient-to-r from-transparent via-[#D4AF6A]/22 to-transparent"
        />

        <ChamberCompanionRenderer
          actor={actors.zara}
          bubble={bubbles.zara}
          compactStage={compact}
          onTap={tapCompanion}
          onDoubleTap={doubleTapCompanion}
          onStroke={strokeCompanion}
          onDismissBubble={dismissBubble}
        />
        <ChamberCompanionRenderer
          actor={actors.ash}
          bubble={bubbles.ash}
          compactStage={compact}
          onTap={tapCompanion}
          onDoubleTap={doubleTapCompanion}
          onStroke={strokeCompanion}
          onDismissBubble={dismissBubble}
        />
      </div>
    </div>
  );
}
