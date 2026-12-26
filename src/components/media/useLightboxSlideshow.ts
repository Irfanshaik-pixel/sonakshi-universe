import { useCallback, useEffect, useRef, useState } from 'react';
import { useOptionalKeepsake } from '../../context/KeepsakeContext';

export const SLIDESHOW_INTERVAL_MS = 5000;

export type SlideshowMode = 'idle' | 'playing' | 'paused';
export type SlideshowPauseReason = 'manual' | 'tab-hidden' | 'modal-open' | 'image-error' | null;

export interface SlideshowState {
  mode: SlideshowMode;
  pauseReason: SlideshowPauseReason;
  timerGeneration: number;
}

export const INITIAL_SLIDESHOW_STATE: SlideshowState = {
  mode: 'idle',
  pauseReason: null,
  timerGeneration: 0,
};

export type SlideshowAction =
  | { type: 'start'; slideCount: number }
  | { type: 'pause'; reason: Exclude<SlideshowPauseReason, null> }
  | { type: 'resume'; slideCount: number }
  | { type: 'exit' }
  | { type: 'manual_step' };

export function reduceSlideshowState(
  state: SlideshowState,
  action: SlideshowAction
): SlideshowState {
  switch (action.type) {
    case 'start':
      if (action.slideCount <= 1) return state;
      return {
        mode: 'playing',
        pauseReason: null,
        timerGeneration: state.timerGeneration + 1,
      };
    case 'pause':
      if (state.mode !== 'playing') return state;
      return {
        mode: 'paused',
        pauseReason: action.reason,
        timerGeneration: state.timerGeneration,
      };
    case 'resume':
      if (action.slideCount <= 1 || state.mode === 'idle') return state;
      return {
        mode: 'playing',
        pauseReason: null,
        timerGeneration: state.timerGeneration + 1,
      };
    case 'exit':
      return INITIAL_SLIDESHOW_STATE;
    case 'manual_step':
      if (state.mode !== 'playing') return state;
      return {
        mode: 'playing',
        pauseReason: null,
        timerGeneration: state.timerGeneration + 1,
      };
    default:
      return state;
  }
}

export interface UseLightboxSlideshowOptions {
  slideCount: number;
  isOpen?: boolean;
  isBlocked?: boolean;
  intervalMs?: number;
  onAdvance: () => void;
}

export function useLightboxSlideshow({
  slideCount,
  isOpen = true,
  isBlocked = false,
  intervalMs = SLIDESHOW_INTERVAL_MS,
  onAdvance,
}: UseLightboxSlideshowOptions) {
  const keepsake = useOptionalKeepsake();
  const [state, setState] = useState<SlideshowState>(INITIAL_SLIDESHOW_STATE);
  const [externalDialogBlocked, setExternalDialogBlocked] = useState(false);

  const onAdvanceRef = useRef(onAdvance);
  onAdvanceRef.current = onAdvance;

  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Detect any secondary blocking dialog rendered above the lightbox
  useEffect(() => {
    if (typeof document === 'undefined' || !isOpen) {
      setExternalDialogBlocked(false);
      return;
    }
    const checkDialogs = () => {
      const dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
      setExternalDialogBlocked(dialogs.length > 1);
    };
    checkDialogs();
    const observer = new MutationObserver(checkDialogs);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [isOpen]);

  const effectiveBlocked = Boolean(isBlocked || keepsake?.drawerOpen || externalDialogBlocked);

  const startSlideshow = useCallback(() => {
    setState((prev) => reduceSlideshowState(prev, { type: 'start', slideCount }));
  }, [slideCount]);

  const pauseSlideshow = useCallback((reason: Exclude<SlideshowPauseReason, null> = 'manual') => {
    clearTimer();
    setState((prev) => reduceSlideshowState(prev, { type: 'pause', reason }));
  }, [clearTimer]);

  const resumeSlideshow = useCallback(() => {
    setState((prev) => reduceSlideshowState(prev, { type: 'resume', slideCount }));
  }, [slideCount]);

  const exitSlideshow = useCallback(() => {
    clearTimer();
    setState(INITIAL_SLIDESHOW_STATE);
  }, [clearTimer]);

  const notifyManualNavigation = useCallback(() => {
    setState((prev) => reduceSlideshowState(prev, { type: 'manual_step' }));
  }, []);

  const notifyMediaError = useCallback(() => {
    clearTimer();
    setState((prev) => reduceSlideshowState(prev, { type: 'pause', reason: 'image-error' }));
  }, [clearTimer]);

  // Reset & cleanup when closed or insufficient slides
  useEffect(() => {
    if (!isOpen || slideCount <= 1) {
      clearTimer();
      setState(INITIAL_SLIDESHOW_STATE);
    }
  }, [clearTimer, isOpen, slideCount]);

  // Auto-pause if browser tab becomes hidden
  useEffect(() => {
    if (typeof document === 'undefined' || state.mode !== 'playing') return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        clearTimer();
        setState((prev) => reduceSlideshowState(prev, { type: 'pause', reason: 'tab-hidden' }));
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [clearTimer, state.mode]);

  // Auto-pause when a blocking modal or keepsake drawer opens
  useEffect(() => {
    if (effectiveBlocked && state.mode === 'playing') {
      clearTimer();
      setState((prev) => reduceSlideshowState(prev, { type: 'pause', reason: 'modal-open' }));
    }
  }, [clearTimer, effectiveBlocked, state.mode]);

  // Single-step timer scheduling — always cleans up previous timer cleanly
  useEffect(() => {
    clearTimer();
    if (!isOpen || state.mode !== 'playing' || slideCount <= 1 || effectiveBlocked) {
      return;
    }
    if (typeof document !== 'undefined' && document.hidden) {
      setState((prev) => reduceSlideshowState(prev, { type: 'pause', reason: 'tab-hidden' }));
      return;
    }

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onAdvanceRef.current();
      setState((prev) =>
        prev.mode === 'playing'
          ? { ...prev, timerGeneration: prev.timerGeneration + 1 }
          : prev
      );
    }, intervalMs);

    return clearTimer;
  }, [clearTimer, effectiveBlocked, intervalMs, isOpen, slideCount, state.mode, state.timerGeneration]);

  // Guarantee cleanup on unmount
  useEffect(() => clearTimer, [clearTimer]);

  return {
    isActive: state.mode !== 'idle',
    isPlaying: state.mode === 'playing',
    isPaused: state.mode === 'paused',
    pauseReason: state.pauseReason,
    startSlideshow,
    pauseSlideshow,
    resumeSlideshow,
    exitSlideshow,
    notifyManualNavigation,
    notifyMediaError,
  };
}
