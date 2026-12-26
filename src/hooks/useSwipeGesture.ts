import { useCallback, useRef, useState } from 'react';
import type React from 'react';
import {
  computeDampedDragOffset,
  detectSwipeAxis,
  evaluateSwipeRelease,
  type SwipeAxis,
} from '../lib/swipeGesture';

export interface UseSwipeGestureOptions {
  enabled?: boolean;
  canGoNext?: boolean;
  canGoPrev?: boolean;
  onNext: () => void;
  onPrev: () => void;
  maxOffset?: number;
  distanceThreshold?: number;
}

export interface SwipeGestureResult {
  dragOffset: number;
  isSwiping: boolean;
  swipeDirection: 1 | -1;
  setSwipeDirection: React.Dispatch<React.SetStateAction<1 | -1>>;
  shouldSuppressClick: () => boolean;
  handlers: {
    onTouchStart: (e: React.TouchEvent<HTMLElement>) => void;
    onTouchMove: (e: React.TouchEvent<HTMLElement>) => void;
    onTouchEnd: (e: React.TouchEvent<HTMLElement>) => void;
    onTouchCancel: () => void;
  };
}

export function useSwipeGesture({
  enabled = true,
  canGoNext = true,
  canGoPrev = true,
  onNext,
  onPrev,
  maxOffset = 200,
  distanceThreshold = 46,
}: UseSwipeGestureOptions): SwipeGestureResult {
  const [dragOffset, setDragOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState<1 | -1>(1);

  const startRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const axisRef = useRef<SwipeAxis>(null);
  const suppressClickUntilRef = useRef<number>(0);

  const resetGesture = useCallback(() => {
    startRef.current = null;
    axisRef.current = null;
    setDragOffset(0);
    setIsSwiping(false);
  }, []);

  const onTouchStart = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!enabled || e.touches.length !== 1) {
        resetGesture();
        return;
      }
      const touch = e.touches[0];
      startRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
      };
      axisRef.current = null;
      setDragOffset(0);
      setIsSwiping(false);
    },
    [enabled, resetGesture]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!enabled || !startRef.current || e.touches.length !== 1) {
        if (e.touches.length > 1) {
          resetGesture();
        }
        return;
      }

      const touch = e.touches[0];
      const dx = touch.clientX - startRef.current.x;
      const dy = touch.clientY - startRef.current.y;

      if (axisRef.current === null) {
        axisRef.current = detectSwipeAxis(dx, dy);
      }

      if (axisRef.current !== 'horizontal') {
        return;
      }

      suppressClickUntilRef.current = Date.now() + 180;
      setIsSwiping(true);
      setDragOffset(computeDampedDragOffset(dx, canGoNext, canGoPrev, maxOffset));
    },
    [canGoNext, canGoPrev, enabled, maxOffset, resetGesture]
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLElement>) => {
      if (!enabled || !startRef.current) {
        resetGesture();
        return;
      }

      const touch = e.changedTouches[0];
      if (!touch) {
        resetGesture();
        return;
      }

      const dx = touch.clientX - startRef.current.x;
      const dy = touch.clientY - startRef.current.y;
      const durationMs = Date.now() - startRef.current.time;
      const lockedAxis = axisRef.current;

      const result = evaluateSwipeRelease({
        dx,
        dy,
        durationMs,
        lockedAxis,
        canGoNext,
        canGoPrev,
        distanceThreshold,
      });

      resetGesture();

      if (result.triggered && result.direction) {
        suppressClickUntilRef.current = Date.now() + 200;
        setSwipeDirection(result.numericDirection === -1 ? -1 : 1);
        if (result.direction === 'next') {
          onNext();
        } else {
          onPrev();
        }
      }
    },
    [canGoNext, canGoPrev, distanceThreshold, enabled, onNext, onPrev, resetGesture]
  );

  const onTouchCancel = useCallback(() => {
    resetGesture();
  }, [resetGesture]);

  const shouldSuppressClick = useCallback(
    () => Date.now() < suppressClickUntilRef.current,
    []
  );

  return {
    dragOffset,
    isSwiping,
    swipeDirection,
    setSwipeDirection,
    shouldSuppressClick,
    handlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel,
    },
  };
}
