export type SwipeAxis = 'horizontal' | 'vertical' | null;
export type SwipeDirection = 'next' | 'prev';

export interface SwipeEvaluationInput {
  dx: number;
  dy: number;
  durationMs: number;
  lockedAxis: SwipeAxis;
  canGoNext: boolean;
  canGoPrev: boolean;
  distanceThreshold?: number;
  velocityThreshold?: number;
  flickMinDistance?: number;
}

export interface SwipeEvaluationResult {
  triggered: boolean;
  direction: SwipeDirection | null;
  numericDirection: 1 | -1 | 0;
}

export function detectSwipeAxis(
  dx: number,
  dy: number,
  lockThreshold = 8
): SwipeAxis {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX < lockThreshold && absY < lockThreshold) {
    return null;
  }
  if (absX > absY * 1.15) {
    return 'horizontal';
  }
  return 'vertical';
}

export function computeDampedDragOffset(
  dx: number,
  canGoNext: boolean,
  canGoPrev: boolean,
  maxOffset = 220
): number {
  const clamped = Math.max(-maxOffset, Math.min(maxOffset, dx));
  if (clamped < 0 && !canGoNext) {
    return Math.round(clamped * 0.28);
  }
  if (clamped > 0 && !canGoPrev) {
    return Math.round(clamped * 0.28);
  }
  return Math.round(clamped);
}

export function evaluateSwipeRelease({
  dx,
  dy,
  durationMs,
  lockedAxis,
  canGoNext,
  canGoPrev,
  distanceThreshold = 46,
  velocityThreshold = 0.34,
  flickMinDistance = 22,
}: SwipeEvaluationInput): SwipeEvaluationResult {
  if (lockedAxis === 'vertical') {
    return { triggered: false, direction: null, numericDirection: 0 };
  }

  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  if (absX <= absY * 1.1) {
    return { triggered: false, direction: null, numericDirection: 0 };
  }

  const safeDuration = Math.max(1, durationMs);
  const velocity = absX / safeDuration;
  const qualifiesByDistance = absX >= distanceThreshold;
  const qualifiesByFlick = absX >= flickMinDistance && velocity >= velocityThreshold;

  if (!qualifiesByDistance && !qualifiesByFlick) {
    return { triggered: false, direction: null, numericDirection: 0 };
  }

  if (dx < 0) {
    if (!canGoNext) {
      return { triggered: false, direction: null, numericDirection: 0 };
    }
    return { triggered: true, direction: 'next', numericDirection: 1 };
  }

  if (!canGoPrev) {
    return { triggered: false, direction: null, numericDirection: 0 };
  }
  return { triggered: true, direction: 'prev', numericDirection: -1 };
}
