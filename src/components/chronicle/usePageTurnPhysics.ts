import React, { useCallback, useEffect, useRef, useState } from 'react';

export interface PageTurnState {
  mode: 'desktop' | 'mobile';
  direction: 'next' | 'prev';
  progress: number; // 0 to 1
  fromIndex: number; // spread index on desktop, page index on mobile
  toIndex: number; // spread index on desktop, page index on mobile
  dragging: boolean;
  verticalBias: number; // -1 (top corner) .. 0 (mid edge) .. +1 (bottom corner)
}

export interface HoverCornerState {
  direction: 'next' | 'prev';
  corner: 'top' | 'bottom';
}

interface VelocitySample {
  x: number;
  t: number;
}

interface UsePageTurnPhysicsOptions {
  isDesktopSpread: boolean;
  pageCursor: number;
  totalPages: number;
  reducedMotion: boolean;
  bookSurfaceRef: React.RefObject<HTMLDivElement | null>;
  onCommitPageCursor: (nextPageCursor: number) => void;
  onPlayTurnSound: () => void;
  onPlayPickSound: () => void;
  onPlaySettleSound: () => void;
}

function isInteractiveInputTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    tag === 'OPTION' ||
    tag === 'BUTTON' ||
    tag === 'A' ||
    tag === 'VIDEO' ||
    tag === 'AUDIO'
  ) {
    return true;
  }
  return Boolean(
    target.closest(
      'input, textarea, select, button, a, video, audio, [role="button"], [data-no-page-drag="true"]'
    )
  );
}

/**
 * Deterministic, critically damped spring-physics & gesture controller for realistic
 * tactile page turning on both two-page desktop spreads and single-page mobile views.
 *
 * Guarantees:
 * - Pages never skip, jump randomly, or freeze mid-flip under rapid clicks, drags, or resizes.
 * - Window-level pointer tracking during desktop corner/edge drags prevents stranded drags
 *   even if the pointer leaves the corner target or browser window.
 * - Hard animation settlement cap guarantees every turn finishes cleanly even in backgrounded tabs.
 */
export function usePageTurnPhysics({
  isDesktopSpread,
  pageCursor,
  totalPages,
  reducedMotion,
  bookSurfaceRef,
  onCommitPageCursor,
  onPlayTurnSound,
  onPlayPickSound,
  onPlaySettleSound,
}: UsePageTurnPhysicsOptions) {
  const totalSpreads = Math.max(1, Math.ceil(totalPages / 2));
  const safePageCursor = Math.min(Math.max(0, pageCursor), Math.max(0, totalPages - 1));
  const currentSpread = Math.min(Math.floor(safePageCursor / 2), totalSpreads - 1);

  const [turn, setTurn] = useState<PageTurnState | null>(null);
  const [hoverCorner, setHoverCorner] = useState<HoverCornerState | null>(null);

  // Live logical index (accounts for an in-flight committing turn so rapid clicks advance 1->2->3 cleanly)
  const effectiveDesktopSpread =
    turn && turn.mode === 'desktop' && !turn.dragging ? turn.toIndex : currentSpread;
  const effectiveMobilePage =
    turn && turn.mode === 'mobile' && !turn.dragging ? turn.toIndex : safePageCursor;

  const canGoPrev = isDesktopSpread ? effectiveDesktopSpread > 0 : effectiveMobilePage > 0;
  const canGoNext = isDesktopSpread
    ? effectiveDesktopSpread < totalSpreads - 1
    : effectiveMobilePage < totalPages - 1;

  const turnRef = useRef<PageTurnState | null>(null);
  turnRef.current = turn;

  const rafRef = useRef<number | null>(null);
  const animIdRef = useRef(0);
  const pendingCommitRef = useRef<{
    targetCursor: number;
    toIndex: number;
    mode: 'desktop' | 'mobile';
  } | null>(null);

  const desktopDragRef = useRef<{
    direction: 'next' | 'prev';
    startX: number;
    dragSpan: number;
    pointerId: number;
    moved: boolean;
    verticalBias: number;
    fromIndex: number;
    toIndex: number;
    samples: VelocitySample[];
  } | null>(null);

  const windowListenersCleanupRef = useRef<(() => void) | null>(null);

  const mobileTouchRef = useRef<{
    startX: number;
    startY: number;
    dragSpan: number;
    locked: 'none' | 'horizontal' | 'vertical';
    direction: 'next' | 'prev' | null;
    verticalBias: number;
    fromIndex: number;
    toIndex: number;
    samples: VelocitySample[];
  } | null>(null);

  // Keep latest callbacks in refs so window-level listeners never read stale closures
  const callbacksRef = useRef({
    onCommitPageCursor,
    onPlayTurnSound,
    onPlayPickSound,
    onPlaySettleSound,
  });
  callbacksRef.current = {
    onCommitPageCursor,
    onPlayTurnSound,
    onPlayPickSound,
    onPlaySettleSound,
  };

  const cleanupWindowDragListeners = useCallback(() => {
    if (windowListenersCleanupRef.current) {
      windowListenersCleanupRef.current();
      windowListenersCleanupRef.current = null;
    }
  }, []);

  const cancelAnimation = useCallback(() => {
    animIdRef.current += 1;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingCommitRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      cancelAnimation();
      cleanupWindowDragListeners();
      desktopDragRef.current = null;
      mobileTouchRef.current = null;
    };
  }, [cancelAnimation, cleanupWindowDragListeners]);

  // Clear any in-flight turn if viewport mode switches between desktop & mobile
  useEffect(() => {
    cancelAnimation();
    cleanupWindowDragListeners();
    desktopDragRef.current = null;
    mobileTouchRef.current = null;
    turnRef.current = null;
    setTurn(null);
    setHoverCorner(null);
  }, [isDesktopSpread, cancelAnimation, cleanupWindowDragListeners]);

  const computeVerticalBias = useCallback(
    (clientY: number): number => {
      const rect = bookSurfaceRef.current?.getBoundingClientRect();
      if (!rect || rect.height <= 0) return 0.55;
      const normalized = ((clientY - rect.top) / rect.height) * 2 - 1;
      return Math.max(-1, Math.min(1, normalized));
    },
    [bookSurfaceRef]
  );

  /**
   * Integrates a critically damped parchment-weight spring cleanly to target (0 or 1)
   * with zero bounce, zero stale-RAF commits, and a hard max-duration guarantee.
   */
  const animateSpringTo = useCallback(
    (
      base: Omit<PageTurnState, 'dragging'>,
      target: 0 | 1,
      initialVelocity: number,
      commitMeta: { targetCursor: number; toIndex: number; mode: 'desktop' | 'mobile' } | null,
      onComplete: () => void
    ) => {
      cancelAnimation();
      const myAnimId = animIdRef.current;

      if (reducedMotion) {
        turnRef.current = null;
        setTurn(null);
        onComplete();
        return;
      }

      pendingCommitRef.current = target === 1 ? commitMeta : null;

      let pos = Math.max(0, Math.min(1, base.progress));
      let vel = Math.max(-4.5, Math.min(5.2, initialVelocity));
      // Critically damped spring: crisp, tactile (~420–480ms), zero overshoot
      const stiffness = target === 1 ? 48 : 54;
      const damping = target === 1 ? 14.0 : 15.0;
      const startTime = performance.now();
      let lastTime = startTime;
      const maxDurationMs = 620;

      const initialState: PageTurnState = {
        ...base,
        progress: pos,
        dragging: false,
      };
      turnRef.current = initialState;
      setTurn(initialState);

      const step = (now: number) => {
        if (animIdRef.current !== myAnimId) return;

        const elapsed = now - startTime;
        const dt = Math.min(0.032, Math.max(0.004, (now - lastTime) / 1000));
        lastTime = now;

        const force = (target - pos) * stiffness;
        const accel = force - vel * damping;
        vel += accel * dt;
        pos += vel * dt;

        if (target === 1 && pos >= 1) {
          pos = 1;
          vel = 0;
        } else if (target === 0 && pos <= 0) {
          pos = 0;
          vel = 0;
        }

        const settled =
          elapsed >= maxDurationMs ||
          (Math.abs(target - pos) < 0.004 && Math.abs(vel) < 0.06);

        if (settled) {
          rafRef.current = null;
          pendingCommitRef.current = null;
          turnRef.current = null;
          setTurn(null);
          onComplete();
          return;
        }

        const nextState: PageTurnState = {
          ...base,
          progress: Math.max(0, Math.min(1, pos)),
          dragging: false,
        };
        turnRef.current = nextState;
        setTurn(nextState);
        rafRef.current = window.requestAnimationFrame(step);
      };

      rafRef.current = window.requestAnimationFrame(step);
    },
    [cancelAnimation, reducedMotion]
  );

  /**
   * If a previous spring turn is mid-flight toward a committed page, finalize its
   * commit synchronously and return the true up-to-date spread/page index so chained
   * navigation (rapid Next/Prev clicks or chapter jumps) never skips or jumps backwards.
   */
  const flushInFlightTurn = useCallback((): { spread: number; page: number } => {
    const pending = pendingCommitRef.current;
    if (pending) {
      cancelAnimation();
      turnRef.current = null;
      setTurn(null);
      callbacksRef.current.onCommitPageCursor(pending.targetCursor);
      if (pending.mode === 'desktop') {
        return { spread: pending.toIndex, page: pending.targetCursor };
      }
      return { spread: Math.floor(pending.toIndex / 2), page: pending.toIndex };
    }

    if (turnRef.current && !turnRef.current.dragging) {
      cancelAnimation();
      turnRef.current = null;
      setTurn(null);
    }

    return { spread: currentSpread, page: safePageCursor };
  }, [cancelAnimation, currentSpread, safePageCursor]);

  const turnToPageIndex = useCallback(
    (targetPageIndex: number) => {
      // Do not interrupt an active user drag
      if (desktopDragRef.current || (turnRef.current && turnRef.current.dragging)) {
        return;
      }

      const clampedPage = Math.min(Math.max(0, targetPageIndex), Math.max(0, totalPages - 1));
      const { spread: fromSpread, page: fromPage } = flushInFlightTurn();

      if (isDesktopSpread) {
        const targetSpread = Math.min(Math.floor(clampedPage / 2), totalSpreads - 1);
        const alignedCursor = targetSpread * 2;

        if (targetSpread === fromSpread) {
          callbacksRef.current.onCommitPageCursor(alignedCursor);
          return;
        }

        const direction: 'next' | 'prev' = targetSpread > fromSpread ? 'next' : 'prev';
        callbacksRef.current.onPlayTurnSound();

        if (reducedMotion) {
          callbacksRef.current.onCommitPageCursor(alignedCursor);
          return;
        }

        animateSpringTo(
          {
            mode: 'desktop',
            direction,
            progress: 0.02,
            fromIndex: fromSpread,
            toIndex: targetSpread,
            verticalBias: 0.58,
          },
          1,
          2.2,
          { targetCursor: alignedCursor, toIndex: targetSpread, mode: 'desktop' },
          () => {
            callbacksRef.current.onPlaySettleSound();
            callbacksRef.current.onCommitPageCursor(alignedCursor);
          }
        );
        return;
      }

      // Mobile single-page turn
      if (clampedPage === fromPage) return;
      const direction: 'next' | 'prev' = clampedPage > fromPage ? 'next' : 'prev';
      callbacksRef.current.onPlayTurnSound();

      if (reducedMotion) {
        callbacksRef.current.onCommitPageCursor(clampedPage);
        return;
      }

      animateSpringTo(
        {
          mode: 'mobile',
          direction,
          progress: 0.02,
          fromIndex: fromPage,
          toIndex: clampedPage,
          verticalBias: 0.5,
        },
        1,
        2.3,
        { targetCursor: clampedPage, toIndex: clampedPage, mode: 'mobile' },
        () => {
          callbacksRef.current.onPlaySettleSound();
          callbacksRef.current.onCommitPageCursor(clampedPage);
        }
      );
    },
    [
      totalPages,
      totalSpreads,
      isDesktopSpread,
      reducedMotion,
      flushInFlightTurn,
      animateSpringTo,
    ]
  );

  const turnForward = useCallback(() => {
    if (desktopDragRef.current || (turnRef.current && turnRef.current.dragging)) return;
    const baseSpread =
      pendingCommitRef.current?.mode === 'desktop'
        ? pendingCommitRef.current.toIndex
        : currentSpread;
    const basePage =
      pendingCommitRef.current?.mode === 'mobile'
        ? pendingCommitRef.current.toIndex
        : safePageCursor;

    if (isDesktopSpread) {
      if (baseSpread >= totalSpreads - 1) return;
      turnToPageIndex((baseSpread + 1) * 2);
    } else {
      if (basePage >= totalPages - 1) return;
      turnToPageIndex(basePage + 1);
    }
  }, [isDesktopSpread, currentSpread, safePageCursor, totalSpreads, totalPages, turnToPageIndex]);

  const turnBackward = useCallback(() => {
    if (desktopDragRef.current || (turnRef.current && turnRef.current.dragging)) return;
    const baseSpread =
      pendingCommitRef.current?.mode === 'desktop'
        ? pendingCommitRef.current.toIndex
        : currentSpread;
    const basePage =
      pendingCommitRef.current?.mode === 'mobile'
        ? pendingCommitRef.current.toIndex
        : safePageCursor;

    if (isDesktopSpread) {
      if (baseSpread <= 0) return;
      turnToPageIndex((baseSpread - 1) * 2);
    } else {
      if (basePage <= 0) return;
      turnToPageIndex(basePage - 1);
    }
  }, [isDesktopSpread, currentSpread, safePageCursor, turnToPageIndex]);

  const applyDesktopDragMove = useCallback(
    (clientX: number, clientY: number) => {
      const meta = desktopDragRef.current;
      if (!meta) return;

      const deltaX =
        meta.direction === 'next' ? meta.startX - clientX : clientX - meta.startX;
      if (Math.abs(deltaX) > 6) {
        meta.moved = true;
      }

      const now = performance.now();
      meta.samples.push({ x: clientX, t: now });
      while (meta.samples.length > 6 && now - meta.samples[0].t > 95) {
        meta.samples.shift();
      }

      const liveBias = computeVerticalBias(clientY);
      meta.verticalBias = meta.verticalBias * 0.75 + liveBias * 0.25;

      const progress = Math.min(0.985, Math.max(0.015, deltaX / meta.dragSpan));
      const nextState: PageTurnState = {
        mode: 'desktop',
        direction: meta.direction,
        progress,
        fromIndex: meta.fromIndex,
        toIndex: meta.toIndex,
        dragging: true,
        verticalBias: meta.verticalBias,
      };
      turnRef.current = nextState;
      setTurn(nextState);
    },
    [computeVerticalBias]
  );

  const finalizeDesktopDrag = useCallback(
    (cancelled = false) => {
      const meta = desktopDragRef.current;
      if (!meta) return;
      desktopDragRef.current = null;
      cleanupWindowDragListeners();

      const active = turnRef.current;
      const currentProgress = active?.progress ?? 0.04;

      let vProg = 0;
      if (meta.samples.length >= 2) {
        const first = meta.samples[0];
        const last = meta.samples[meta.samples.length - 1];
        const dtMs = Math.max(8, last.t - first.t);
        const signedDx =
          meta.direction === 'next' ? first.x - last.x : last.x - first.x;
        vProg = (signedDx / meta.dragSpan) / (dtMs / 1000);
      }

      const shouldCommit = cancelled
        ? false
        : !meta.moved
          ? true
          : vProg > 0.65 && currentProgress > 0.05
            ? true
            : vProg < -0.65 && currentProgress < 0.92
              ? false
              : currentProgress >= 0.3;

      const alignedCursor = meta.toIndex * 2;

      if (shouldCommit) {
        callbacksRef.current.onPlayTurnSound();
        const launchVel = !meta.moved ? 2.2 : Math.max(1.1, vProg);
        animateSpringTo(
          {
            mode: 'desktop',
            direction: meta.direction,
            progress: currentProgress,
            fromIndex: meta.fromIndex,
            toIndex: meta.toIndex,
            verticalBias: meta.verticalBias,
          },
          1,
          launchVel,
          { targetCursor: alignedCursor, toIndex: meta.toIndex, mode: 'desktop' },
          () => {
            callbacksRef.current.onPlaySettleSound();
            callbacksRef.current.onCommitPageCursor(alignedCursor);
          }
        );
      } else {
        animateSpringTo(
          {
            mode: 'desktop',
            direction: meta.direction,
            progress: currentProgress,
            fromIndex: meta.fromIndex,
            toIndex: meta.toIndex,
            verticalBias: meta.verticalBias,
          },
          0,
          Math.min(-0.8, vProg),
          null,
          () => {
            callbacksRef.current.onPlaySettleSound();
          }
        );
      }
    },
    [animateSpringTo, cleanupWindowDragListeners]
  );

  // Desktop edge & corner pointer drag handlers (backed by window-level listeners)
  const handleDesktopDragStart = useCallback(
    (
      direction: 'next' | 'prev',
      e: React.PointerEvent<HTMLDivElement>,
      presetCorner?: 'top' | 'bottom'
    ) => {
      if (!isDesktopSpread) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (desktopDragRef.current) return;

      const { spread: fromSpread } = flushInFlightTurn();
      if (direction === 'next' && fromSpread >= totalSpreads - 1) return;
      if (direction === 'prev' && fromSpread <= 0) return;

      e.preventDefault();
      e.stopPropagation();

      setHoverCorner(null);

      const rect = bookSurfaceRef.current?.getBoundingClientRect();
      const dragSpan = rect ? Math.max(240, rect.width * 0.72) : 520;
      const verticalBias =
        presetCorner === 'top'
          ? -0.78
          : presetCorner === 'bottom'
            ? 0.78
            : computeVerticalBias(e.clientY);

      const toIndex = direction === 'next' ? fromSpread + 1 : fromSpread - 1;
      const now = performance.now();
      const pointerId = e.pointerId;

      desktopDragRef.current = {
        direction,
        startX: e.clientX,
        dragSpan,
        pointerId,
        moved: false,
        verticalBias,
        fromIndex: fromSpread,
        toIndex,
        samples: [{ x: e.clientX, t: now }],
      };

      // Window-level listeners ensure drag NEVER gets stranded even if element hides or pointer leaves window
      cleanupWindowDragListeners();
      const onWinMove = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        applyDesktopDragMove(ev.clientX, ev.clientY);
      };
      const onWinUp = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        finalizeDesktopDrag(false);
      };
      const onWinCancel = (ev: PointerEvent) => {
        if (ev.pointerId !== pointerId) return;
        finalizeDesktopDrag(true);
      };
      const onWinBlur = () => {
        finalizeDesktopDrag(true);
      };

      window.addEventListener('pointermove', onWinMove);
      window.addEventListener('pointerup', onWinUp);
      window.addEventListener('pointercancel', onWinCancel);
      window.addEventListener('blur', onWinBlur);

      windowListenersCleanupRef.current = () => {
        window.removeEventListener('pointermove', onWinMove);
        window.removeEventListener('pointerup', onWinUp);
        window.removeEventListener('pointercancel', onWinCancel);
        window.removeEventListener('blur', onWinBlur);
      };

      callbacksRef.current.onPlayPickSound();

      const initialDragState: PageTurnState = {
        mode: 'desktop',
        direction,
        progress: 0.035,
        fromIndex: fromSpread,
        toIndex,
        dragging: true,
        verticalBias,
      };
      turnRef.current = initialDragState;
      setTurn(initialDragState);
    },
    [
      isDesktopSpread,
      totalSpreads,
      flushInFlightTurn,
      bookSurfaceRef,
      computeVerticalBias,
      cleanupWindowDragListeners,
      applyDesktopDragMove,
      finalizeDesktopDrag,
    ]
  );

  // Kept as safe no-op/forwarding handlers for full prop compatibility across both book components
  const handleDesktopDragMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!desktopDragRef.current || desktopDragRef.current.pointerId !== e.pointerId) return;
      applyDesktopDragMove(e.clientX, e.clientY);
    },
    [applyDesktopDragMove]
  );

  const handleDesktopDragEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!desktopDragRef.current || desktopDragRef.current.pointerId !== e.pointerId) return;
      finalizeDesktopDrag(e.type === 'pointercancel');
    },
    [finalizeDesktopDrag]
  );

  // Mobile single-page live interactive drag (1:1 finger peel + velocity flick)
  const handleMobileTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (isDesktopSpread || e.touches.length !== 1) return;
      if (isInteractiveInputTarget(e.target)) return;
      if (turnRef.current && turnRef.current.dragging) return;

      const { page: fromPage } = flushInFlightTurn();
      const touch = e.touches[0];
      const rect = bookSurfaceRef.current?.getBoundingClientRect();
      const dragSpan = rect ? Math.max(210, rect.width * 0.86) : 320;
      const now = performance.now();

      mobileTouchRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        dragSpan,
        locked: 'none',
        direction: null,
        verticalBias: computeVerticalBias(touch.clientY),
        fromIndex: fromPage,
        toIndex: fromPage,
        samples: [{ x: touch.clientX, t: now }],
      };
    },
    [isDesktopSpread, flushInFlightTurn, bookSurfaceRef, computeVerticalBias]
  );

  const handleMobileTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const meta = mobileTouchRef.current;
      if (!meta || e.touches.length !== 1) return;

      const touch = e.touches[0];
      const dx = touch.clientX - meta.startX;
      const dy = touch.clientY - meta.startY;

      if (meta.locked === 'none') {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) {
          meta.locked = 'vertical';
          return;
        }
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
          const dir: 'next' | 'prev' = dx < 0 ? 'next' : 'prev';
          if (
            (dir === 'next' && meta.fromIndex >= totalPages - 1) ||
            (dir === 'prev' && meta.fromIndex <= 0)
          ) {
            meta.locked = 'vertical';
            return;
          }
          meta.locked = 'horizontal';
          meta.direction = dir;
          meta.toIndex = dir === 'next' ? meta.fromIndex + 1 : meta.fromIndex - 1;
          callbacksRef.current.onPlayPickSound();
        } else {
          return;
        }
      }

      if (meta.locked !== 'horizontal' || !meta.direction) return;

      const now = performance.now();
      meta.samples.push({ x: touch.clientX, t: now });
      while (meta.samples.length > 6 && now - meta.samples[0].t > 95) {
        meta.samples.shift();
      }

      const rawTravel = meta.direction === 'next' ? -dx : dx;
      const progress = Math.min(0.98, Math.max(0.015, rawTravel / meta.dragSpan));

      const nextState: PageTurnState = {
        mode: 'mobile',
        direction: meta.direction,
        progress,
        fromIndex: meta.fromIndex,
        toIndex: meta.toIndex,
        dragging: true,
        verticalBias: meta.verticalBias,
      };
      turnRef.current = nextState;
      setTurn(nextState);
    },
    [totalPages]
  );

  const handleMobileTouchEnd = useCallback(
    (e?: React.TouchEvent<HTMLDivElement>) => {
      const meta = mobileTouchRef.current;
      mobileTouchRef.current = null;
      if (!meta || meta.locked !== 'horizontal' || !meta.direction) return;

      const cancelled = e?.type === 'touchcancel';
      const active = turnRef.current;
      const currentProgress = active?.progress ?? 0;

      let vProg = 0;
      if (meta.samples.length >= 2) {
        const first = meta.samples[0];
        const last = meta.samples[meta.samples.length - 1];
        const dtMs = Math.max(8, last.t - first.t);
        const signedDx =
          meta.direction === 'next' ? first.x - last.x : last.x - first.x;
        vProg = (signedDx / meta.dragSpan) / (dtMs / 1000);
      }

      const shouldCommit = cancelled
        ? false
        : vProg > 0.55 && currentProgress > 0.05
          ? true
          : vProg < -0.55 && currentProgress < 0.92
            ? false
            : currentProgress >= 0.28;

      if (shouldCommit) {
        callbacksRef.current.onPlayTurnSound();
        animateSpringTo(
          {
            mode: 'mobile',
            direction: meta.direction,
            progress: currentProgress,
            fromIndex: meta.fromIndex,
            toIndex: meta.toIndex,
            verticalBias: meta.verticalBias,
          },
          1,
          Math.max(1.2, vProg),
          { targetCursor: meta.toIndex, toIndex: meta.toIndex, mode: 'mobile' },
          () => {
            callbacksRef.current.onPlaySettleSound();
            callbacksRef.current.onCommitPageCursor(meta.toIndex);
          }
        );
      } else {
        animateSpringTo(
          {
            mode: 'mobile',
            direction: meta.direction,
            progress: currentProgress,
            fromIndex: meta.fromIndex,
            toIndex: meta.toIndex,
            verticalBias: meta.verticalBias,
          },
          0,
          Math.min(-0.8, vProg),
          null,
          () => {
            callbacksRef.current.onPlaySettleSound();
          }
        );
      }
    },
    [animateSpringTo]
  );

  return {
    turn,
    hoverCorner,
    setHoverCorner,
    totalSpreads,
    currentSpread,
    canGoPrev,
    canGoNext,
    turnForward,
    turnBackward,
    turnToPageIndex,
    handleDesktopDragStart,
    handleDesktopDragMove,
    handleDesktopDragEnd,
    handleMobileTouchStart,
    handleMobileTouchMove,
    handleMobileTouchEnd,
  };
}
