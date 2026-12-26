import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  BirthdayCharacterId,
  BirthdayCharacterSpec,
  CharacterAnimState,
  CharacterDialogueLine,
} from './birthdayTypes';
import { DEVELOPED_CHARACTER_MAP } from './birthdayRegistry';
import { CORRIDOR_STATIONS, type CorridorStationSpec } from './corridorConfig';

// ============================================================================
// 1. GLOBAL SPRITE PRELOAD & DECODE CACHE (Prevents Mid-Transition Blank Frames)
// ============================================================================

const decodedImageCache = new Map<string, Promise<void>>();
const readyImageUrls = new Set<string>();

/**
 * Eagerly loads and decodes a single PNG sprite into the browser image decode cache.
 * Never rejects — always resolves cleanly so animation timelines cannot stall.
 */
export function preloadAndDecodeSprite(url: string | undefined): Promise<void> {
  if (!url || typeof window === 'undefined') return Promise.resolve();
  if (readyImageUrls.has(url)) return Promise.resolve();

  const existing = decodedImageCache.get(url);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      readyImageUrls.add(url);
      resolve();
    };

    // Safety cap so a slow network asset never blocks a user click indefinitely
    const fallbackTimer = window.setTimeout(finish, 1800);

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .catch(() => undefined)
          .finally(() => {
            window.clearTimeout(fallbackTimer);
            finish();
          });
      } else {
        window.clearTimeout(fallbackTimer);
        finish();
      }
    };

    img.onerror = () => {
      window.clearTimeout(fallbackTimer);
      finish();
    };

    img.src = url;
  });

  decodedImageCache.set(url, promise);
  return promise;
}

export function isSpriteDecoded(url: string | undefined): boolean {
  return Boolean(url && readyImageUrls.has(url));
}

/**
 * Collects every unique sprite URL referenced by a character spec (poses + acting + portrait).
 */
export function getCharacterUniqueSpriteUrls(character: BirthdayCharacterSpec): string[] {
  const urls = new Set<string>();
  urls.add(character.assets.portraitHero);
  urls.add(character.assets.poses.standingPrimary);
  urls.add(character.assets.poses.front);
  urls.add(character.assets.poses.threeQuarter);
  urls.add(character.assets.poses.side);
  urls.add(character.assets.poses.back);
  urls.add(character.assets.poses.walk);
  urls.add(character.assets.acting.wave);
  urls.add(character.assets.acting.pickup);
  urls.add(character.assets.acting.seal);
  urls.add(character.assets.acting.unfold);
  urls.add(character.assets.acting.read);
  urls.add(character.assets.acting.smile);
  urls.add(character.assets.acting.farewell);
  if (character.assets.acting.notice) urls.add(character.assets.acting.notice);
  if (character.assets.acting.holdChest) urls.add(character.assets.acting.holdChest);
  if (character.assets.acting.readingExpressions) {
    for (const val of Object.values(character.assets.acting.readingExpressions)) {
      if (val) urls.add(val);
    }
  }
  return Array.from(urls).filter(Boolean);
}

/**
 * Preloads and decodes all sprites for a character in parallel before transitions run.
 */
export function preloadCharacterSprites(character: BirthdayCharacterSpec): Promise<void> {
  const urls = getCharacterUniqueSpriteUrls(character);
  return Promise.all(urls.map((u) => preloadAndDecodeSprite(u))).then(() => undefined);
}

// ============================================================================
// 2. DIALOGUE READING-TIME CALCULATOR & LINE BUILDER
// ============================================================================

const MIN_DIALOGUE_READ_MS = 6000; // Strict 6.0-second floor for every dialogue line
const COMFORTABLE_WORDS_PER_MINUTE = 190; // Midpoint of 180-220 WPM comfortable pace
const COMPREHENSION_BUFFER_MS = 1800; // Extra time for visual transition + reading settle

/**
 * Calculates a comfortable minimum reading time based on actual word count
 * (~190 WPM + 1.8s comprehension buffer), never shorter than 6.0 seconds.
 */
export function calculateDialogueReadingMs(text: string): number {
  const cleaned = text
    .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, ' ')
    .replace(/[^\p{L}\p{N}'’-]+/gu, ' ')
    .trim();
  const wordCount = cleaned ? cleaned.split(/\s+/).filter(Boolean).length : 0;
  const readingTimeMs = Math.round((wordCount / COMFORTABLE_WORDS_PER_MINUTE) * 60_000);
  return Math.max(MIN_DIALOGUE_READ_MS, readingTimeMs + COMPREHENSION_BUFFER_MS);
}

/**
 * Resolves the complete ordered spoken dialogue lines for any registered contributor.
 * Filters out stage-action captions (e.g. "Breaking the burgundy wax seal...") so only
 * genuine personal dialogue appears inside the speech bubble, one line at a time.
 */
export function getCharacterDialogueLines(
  character: BirthdayCharacterSpec
): CharacterDialogueLine[] {
  const lines: CharacterDialogueLine[] = [];

  const first = character.greetingLine?.trim();
  if (first) {
    lines.push({
      id: `${character.id}-dlg-0`,
      text: first,
      minReadMs: calculateDialogueReadingMs(first),
      poseHint: 'smile',
    });
  }

  const candidateSecond = character.presentLine?.trim()
    ? character.presentLine.trim()
    : character.unfoldLine?.trim() &&
      !/^breaking the /i.test(character.unfoldLine.trim())
    ? character.unfoldLine.trim()
    : '';

  if (candidateSecond && candidateSecond !== first) {
    lines.push({
      id: `${character.id}-dlg-1`,
      text: candidateSecond,
      minReadMs: calculateDialogueReadingMs(candidateSecond),
      poseHint: 'read',
    });
  }

  // Fallback safeguard: always guarantee at least 1 readable line
  if (lines.length === 0) {
    const fallback = `Happy birthday, Sonakshi. I wrote a letter for you.`;
    lines.push({
      id: `${character.id}-dlg-0`,
      text: fallback,
      minReadMs: calculateDialogueReadingMs(fallback),
      poseHint: 'read',
    });
  }

  return lines;
}

// ============================================================================
// 3. DISTANCE-PROPORTIONAL CHOREOGRAPHY TIMING ENGINE
// ============================================================================

export interface CharacterChoreographyTimings {
  noticeMs: number;
  turnMs: number;
  greetMs: number;
  walkToDeskMs: number;
  retrieveEnvelopeMs: number;
  openEnvelopeMs: number;
  unfoldLetterMs: number;
  presentLetterMs: number;
  finishMs: number;
  farewellMs: number;
  returnWalkMs: number;
}

/**
 * Computes distance-dependent walking duration and personality-tuned choreography timings.
 * Ensures walking speed scales naturally with actual travel distance (never teleporting).
 */
export function computeChoreographyTimings(
  personality: CorridorStationSpec['personality'],
  walkDistancePx: number,
  isMobile: boolean
): CharacterChoreographyTimings {
  // Grounded walking speed in px/sec tuned subtly by personality
  const speedPxPerSec =
    personality === 'enthusiastic'
      ? 98
      : personality === 'tall_warm' || personality === 'reflective'
      ? 78
      : personality === 'gentle'
      ? 84
      : 88;

  const rawWalkMs = Math.round((Math.abs(walkDistancePx) / speedPxPerSec) * 1000);
  const walkToDeskMs = isMobile
    ? Math.max(1250, Math.min(1800, rawWalkMs + 650))
    : Math.max(1650, Math.min(2450, rawWalkMs));
  const returnWalkMs = Math.round(walkToDeskMs * 0.92);

  if (personality === 'enthusiastic') {
    return {
      noticeMs: 620,
      turnMs: 480,
      greetMs: 980,
      walkToDeskMs,
      retrieveEnvelopeMs: 780,
      openEnvelopeMs: 880,
      unfoldLetterMs: 840,
      presentLetterMs: 600,
      finishMs: 760,
      farewellMs: 1250,
      returnWalkMs,
    };
  }

  if (personality === 'tall_warm' || personality === 'reflective') {
    return {
      noticeMs: 780,
      turnMs: 580,
      greetMs: 1120,
      walkToDeskMs,
      retrieveEnvelopeMs: 920,
      openEnvelopeMs: 1020,
      unfoldLetterMs: 980,
      presentLetterMs: 700,
      finishMs: 860,
      farewellMs: 1450,
      returnWalkMs,
    };
  }

  return {
    noticeMs: 700,
    turnMs: 520,
    greetMs: 1050,
    walkToDeskMs,
    retrieveEnvelopeMs: 850,
    openEnvelopeMs: 950,
    unfoldLetterMs: 920,
    presentLetterMs: 650,
    finishMs: 800,
    farewellMs: 1350,
    returnWalkMs,
  };
}

// ============================================================================
// 4. SHARED CHARACTER ANIMATION CONTROLLER HOOK (SINGLE SOURCE OF TRUTH)
// ============================================================================

export interface BirthdayCharacterControllerOptions {
  isMobile: boolean;
  reducedMotion: boolean;
  onStopAudio: () => void;
  onMarkCharacterRead: (id: BirthdayCharacterId) => void;
}

export interface BirthdayCharacterControllerState {
  /** Currently locked active character ID (null when corridor is idle/unlocked). */
  activeCharacterId: BirthdayCharacterId | null;
  /** Current standardized state-machine phase for the active character. */
  phase: CharacterAnimState;
  /** ID of the character whose full letter modal is currently open (only in letter_reading). */
  openLetterCharacterId: BirthdayCharacterId | null;
  /** Active choreography timings for smooth CSS/Motion synchronization. */
  activeTimings: CharacterChoreographyTimings | null;
  /** Ordered spoken dialogue lines for the active character. */
  dialogueLines: CharacterDialogueLine[];
  /** Zero-based index of the currently visible dialogue line during dialogue_hold. */
  dialogueLineIndex: number;
  /** True once the current dialogue line's minimum reading time (>= 6s) has elapsed. */
  canContinueDialogue: boolean;
  /** Epoch timestamp when the current dialogue line's reading timer began (for smooth CSS progress bar without per-frame React state!). */
  dialogueLineStartedAt: number;
  /** Current line's required reading duration in ms. */
  dialogueLineMinReadMs: number;
  /** Timestamp when current interaction started (used to guard scroll-away settle). */
  interactionStartedAt: number;
  /** Click-only activation entry point. Ignores clicks if any character already holds the lock. */
  selectCharacter: (id: BirthdayCharacterId, walkDistancePx: number) => void;
  /** Discreet Skip Intro action during entrance choreography — jumps to dialogue_hold (NEVER opens letter!). */
  skipIntroToDialogue: () => void;
  /** Explicit user Continue button during dialogue_hold — advances to next line or await_user_choice. */
  continueDialogue: () => void;
  /** Explicit user click on OPEN [NAME]'S LETTER during await_user_choice. */
  openLetter: (id: BirthdayCharacterId) => void;
  /** Closes the letter modal, restores exact scroll position, stops audio, and plays return-to-idle. */
  closeLetter: () => void;
  /** Gracefully returns active character to idle (e.g. manual dismiss or scrolled away). */
  returnToIdle: (mode: 'after_reading' | 'manual_dismiss' | 'scrolled_away') => void;
}

/**
 * Single shared CharacterAnimationController managing ALL registered birthday characters.
 *
 * Architectural guarantees:
 * - Strict synchronous single-active-character lock (no concurrent sequences).
 * - Monotonic session token prevents stale timers, rapid-click races, or duplicate timelines.
 * - Preloads & decodes every pose PNG before transitions run so sprites never flicker/blank.
 * - Never auto-dismisses dialogue and NEVER auto-opens letters.
 * - Keeps animation progress out of per-frame React state (zero rAF setState loops).
 */
export function useBirthdayCharacterController({
  isMobile,
  reducedMotion,
  onStopAudio,
  onMarkCharacterRead,
}: BirthdayCharacterControllerOptions): BirthdayCharacterControllerState {
  const [activeCharacterId, setActiveCharacterId] = useState<BirthdayCharacterId | null>(null);
  const [phase, setPhase] = useState<CharacterAnimState>('idle');
  const [openLetterCharacterId, setOpenLetterCharacterId] =
    useState<BirthdayCharacterId | null>(null);
  const [activeTimings, setActiveTimings] = useState<CharacterChoreographyTimings | null>(null);
  const [dialogueLineIndex, setDialogueLineIndex] = useState<number>(0);
  const [canContinueDialogue, setCanContinueDialogue] = useState<boolean>(false);
  const [dialogueLineStartedAt, setDialogueLineStartedAt] = useState<number>(0);
  const [dialogueLineMinReadMs, setDialogueLineMinReadMs] = useState<number>(MIN_DIALOGUE_READ_MS);
  const [interactionStartedAt, setInteractionStartedAt] = useState<number>(0);

  // Refs for race-free synchronous guards and zero dependency churn
  const activeIdRef = useRef<BirthdayCharacterId | null>(null);
  const phaseRef = useRef<CharacterAnimState>('idle');
  const sessionTokenRef = useRef<number>(0);
  const timersRef = useRef<number[]>([]);
  const dialogueTimerRef = useRef<number | null>(null);
  const savedScrollYRef = useRef<number>(0);
  const activeTimingsRef = useRef<CharacterChoreographyTimings | null>(null);
  const dialogueLinesRef = useRef<CharacterDialogueLine[]>([]);
  const dialogueIndexRef = useRef<number>(0);
  const canContinueRef = useRef<boolean>(false);

  // Keep latest callbacks in refs so callers returning fresh objects (e.g. narration) never re-trigger effects
  const onStopAudioRef = useRef(onStopAudio);
  const onMarkCharacterReadRef = useRef(onMarkCharacterRead);
  const reducedMotionRef = useRef(reducedMotion);
  const isMobileRef = useRef(isMobile);

  useEffect(() => {
    onStopAudioRef.current = onStopAudio;
  }, [onStopAudio]);

  useEffect(() => {
    onMarkCharacterReadRef.current = onMarkCharacterRead;
  }, [onMarkCharacterRead]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    isMobileRef.current = isMobile;
  }, [isMobile]);

  const clearTimelineTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const clearDialogueTimer = useCallback(() => {
    if (dialogueTimerRef.current !== null) {
      window.clearTimeout(dialogueTimerRef.current);
      dialogueTimerRef.current = null;
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    clearTimelineTimers();
    clearDialogueTimer();
  }, [clearDialogueTimer, clearTimelineTimers]);

  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      clearAllTimers();
      onStopAudioRef.current();
    };
  }, [clearAllTimers]);

  const scheduleForToken = useCallback(
    (token: number, delayMs: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        if (token !== sessionTokenRef.current) return;
        fn();
      }, delayMs);
      timersRef.current.push(id);
    },
    []
  );

  const commitPhase = useCallback((nextPhase: CharacterAnimState) => {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }, []);

  const enterDialogueLine = useCallback(
    (token: number, lineIndex: number) => {
      if (token !== sessionTokenRef.current) return;
      const lines = dialogueLinesRef.current;
      const targetLine = lines[lineIndex];
      if (!targetLine) {
        canContinueRef.current = true;
        setCanContinueDialogue(true);
        commitPhase('await_user_choice');
        return;
      }

      clearDialogueTimer();
      dialogueIndexRef.current = lineIndex;
      setDialogueLineIndex(lineIndex);
      commitPhase('dialogue_hold');

      // Under prefers-reduced-motion: keep dialogue fully readable and allow immediate user continuation
      // without forcing long animation waits, while still NEVER auto-opening the letter.
      if (reducedMotionRef.current) {
        canContinueRef.current = true;
        setCanContinueDialogue(true);
        setDialogueLineMinReadMs(0);
        setDialogueLineStartedAt(Date.now());
        return;
      }

      const requiredMs = targetLine.minReadMs;
      canContinueRef.current = false;
      setCanContinueDialogue(false);
      setDialogueLineMinReadMs(requiredMs);
      setDialogueLineStartedAt(Date.now());

      dialogueTimerRef.current = window.setTimeout(() => {
        dialogueTimerRef.current = null;
        if (token !== sessionTokenRef.current) return;
        if (phaseRef.current !== 'dialogue_hold') return;
        // Unlock explicit Continue control — NEVER auto-dismiss or auto-advance!
        canContinueRef.current = true;
        setCanContinueDialogue(true);
      }, requiredMs);
    },
    [clearDialogueTimer, commitPhase]
  );

  const releaseLockToIdle = useCallback(() => {
    clearAllTimers();
    activeIdRef.current = null;
    phaseRef.current = 'idle';
    activeTimingsRef.current = null;
    dialogueLinesRef.current = [];
    dialogueIndexRef.current = 0;
    canContinueRef.current = false;

    setActiveCharacterId(null);
    setPhase('idle');
    setOpenLetterCharacterId(null);
    setActiveTimings(null);
    setDialogueLineIndex(0);
    setCanContinueDialogue(false);
  }, [clearAllTimers]);

  // ============================================================================
  // RETURN TO IDLE (Graceful finish -> farewell -> walk back -> release lock)
  // ============================================================================
  const returnToIdle = useCallback(
    (mode: 'after_reading' | 'manual_dismiss' | 'scrolled_away') => {
      if (!activeIdRef.current) return;
      const current = phaseRef.current;
      if (current === 'idle' || current === 'return') return;

      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;
      clearAllTimers();
      onStopAudioRef.current();

      if (reducedMotionRef.current || mode === 'scrolled_away') {
        releaseLockToIdle();
        return;
      }

      const timings =
        activeTimingsRef.current ??
        computeChoreographyTimings('gentle', isMobileRef.current ? 40 : 160, isMobileRef.current);

      if (mode === 'manual_dismiss') {
        commitPhase('finish');
        scheduleForToken(token, 580, () => {
          commitPhase('return');
        });
        scheduleForToken(token, 580 + timings.returnWalkMs + 120, () => {
          releaseLockToIdle();
        });
        return;
      }

      // Full warm closing after reading the letter: finish -> farewell -> return -> idle
      commitPhase('finish');

      scheduleForToken(token, timings.finishMs, () => {
        commitPhase('farewell');
      });

      const tReturn = timings.finishMs + timings.farewellMs;
      scheduleForToken(token, tReturn, () => {
        commitPhase('return');
      });

      scheduleForToken(token, tReturn + timings.returnWalkMs + 140, () => {
        releaseLockToIdle();
      });
    },
    [clearAllTimers, commitPhase, releaseLockToIdle, scheduleForToken]
  );

  // ============================================================================
  // EXPLICIT CLICK-ONLY ACTIVATION (The Sole Entry Point Out of IDLE)
  // ============================================================================
  const selectCharacter = useCallback(
    (id: BirthdayCharacterId, walkDistancePx: number) => {
      // Synchronous strict lock guard — prevents double-starts and overlapping characters
      if (activeIdRef.current !== null || phaseRef.current !== 'idle') {
        return;
      }
      const character = DEVELOPED_CHARACTER_MAP[id];
      if (!character) return;

      const station = CORRIDOR_STATIONS.find((s) => s.id === id);
      const personality = station?.personality ?? 'gentle';
      const timings = computeChoreographyTimings(
        personality,
        walkDistancePx,
        isMobileRef.current
      );
      const lines = getCharacterDialogueLines(character);

      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;
      clearAllTimers();
      onStopAudioRef.current();

      // Acquire lock immediately
      const now = Date.now();
      activeIdRef.current = id;
      activeTimingsRef.current = timings;
      dialogueLinesRef.current = lines;
      dialogueIndexRef.current = 0;
      canContinueRef.current = false;

      setActiveCharacterId(id);
      setActiveTimings(timings);
      setInteractionStartedAt(now);
      setDialogueLineIndex(0);
      setCanContinueDialogue(false);
      commitPhase('selected');

      // Preload & decode ALL poses for this character BEFORE running state transitions
      // so zero poses ever flash blank mid-choreography.
      void preloadCharacterSprites(character).then(() => {
        if (token !== sessionTokenRef.current) return;

        if (reducedMotionRef.current) {
          // Restrained entrance: jump directly to readable dialogue_hold with immediate user control
          enterDialogueLine(token, 0);
          return;
        }

        // Connected sequential timeline:
        // notice -> turn -> greet -> approach_letter_station -> retrieve_envelope
        // -> open_envelope -> unfold_letter -> present_letter -> dialogue_hold
        commitPhase('notice');
        let elapsed = timings.noticeMs;

        scheduleForToken(token, elapsed, () => commitPhase('turn'));
        elapsed += timings.turnMs;

        scheduleForToken(token, elapsed, () => commitPhase('greet'));
        elapsed += timings.greetMs;

        scheduleForToken(token, elapsed, () => commitPhase('approach_letter_station'));
        elapsed += timings.walkToDeskMs;

        scheduleForToken(token, elapsed, () => commitPhase('retrieve_envelope'));
        elapsed += timings.retrieveEnvelopeMs;

        scheduleForToken(token, elapsed, () => commitPhase('open_envelope'));
        elapsed += timings.openEnvelopeMs;

        scheduleForToken(token, elapsed, () => commitPhase('unfold_letter'));
        elapsed += timings.unfoldLetterMs;

        scheduleForToken(token, elapsed, () => commitPhase('present_letter'));
        elapsed += timings.presentLetterMs;

        scheduleForToken(token, elapsed, () => {
          enterDialogueLine(token, 0);
        });
      });
    },
    [clearAllTimers, commitPhase, enterDialogueLine, scheduleForToken]
  );

  // ============================================================================
  // DISCREET SKIP INTRO (Jumps to dialogue_hold ONLY — NEVER opens letter!)
  // ============================================================================
  const skipIntroToDialogue = useCallback(() => {
    if (!activeIdRef.current) return;
    const current = phaseRef.current;
    const isIntroPhase =
      current === 'selected' ||
      current === 'notice' ||
      current === 'turn' ||
      current === 'greet' ||
      current === 'approach_letter_station' ||
      current === 'retrieve_envelope' ||
      current === 'open_envelope' ||
      current === 'unfold_letter' ||
      current === 'present_letter';
    if (!isIntroPhase) return;

    sessionTokenRef.current += 1;
    const token = sessionTokenRef.current;
    clearTimelineTimers();
    enterDialogueLine(token, 0);
  }, [clearTimelineTimers, enterDialogueLine]);

  // ============================================================================
  // EXPLICIT CONTINUE CONTROL DURING DIALOGUE_HOLD
  // ============================================================================
  const continueDialogue = useCallback(() => {
    if (!activeIdRef.current) return;
    if (phaseRef.current !== 'dialogue_hold') return;
    if (!canContinueRef.current) return; // Respect minimum comfortable reading time

    const nextIdx = dialogueIndexRef.current + 1;
    if (nextIdx < dialogueLinesRef.current.length) {
      enterDialogueLine(sessionTokenRef.current, nextIdx);
    } else {
      // Final dialogue line read & confirmed -> move to explicit user choice (OPEN [NAME]'S LETTER)
      clearDialogueTimer();
      commitPhase('await_user_choice');
    }
  }, [clearDialogueTimer, commitPhase, enterDialogueLine]);

  // ============================================================================
  // EXPLICIT OPEN LETTER (ONLY after dialogue -> await_user_choice!)
  // ============================================================================
  const openLetter = useCallback(
    (id: BirthdayCharacterId) => {
      if (activeIdRef.current !== id) return;
      if (phaseRef.current !== 'await_user_choice') return;
      if (!DEVELOPED_CHARACTER_MAP[id]) return;

      sessionTokenRef.current += 1;
      clearAllTimers();
      onStopAudioRef.current();
      savedScrollYRef.current = window.scrollY;
      onMarkCharacterReadRef.current(id);

      commitPhase('letter_reading');
      setOpenLetterCharacterId(id);
    },
    [clearAllTimers, commitPhase]
  );

  // ============================================================================
  // CLOSE LETTER -> RESTORE EXACT SCROLL POSITION -> GRACEFUL RETURN TO IDLE
  // ============================================================================
  const closeLetter = useCallback(() => {
    if (!activeIdRef.current || phaseRef.current !== 'letter_reading') return;
    const restoreY = savedScrollYRef.current;

    onStopAudioRef.current();
    setOpenLetterCharacterId(null);

    // Restore exact corridor scroll position immediately on next frame
    window.requestAnimationFrame(() => {
      window.scrollTo({
        top: restoreY,
        behavior: 'instant' as ScrollBehavior,
      });
    });

    returnToIdle('after_reading');
  }, [returnToIdle]);

  const dialogueLines = useMemo(() => {
    if (!activeCharacterId) return [];
    const spec = DEVELOPED_CHARACTER_MAP[activeCharacterId];
    return spec ? getCharacterDialogueLines(spec) : [];
  }, [activeCharacterId]);

  return {
    activeCharacterId,
    phase,
    openLetterCharacterId,
    activeTimings,
    dialogueLines,
    dialogueLineIndex,
    canContinueDialogue,
    dialogueLineStartedAt,
    dialogueLineMinReadMs,
    interactionStartedAt,
    selectCharacter,
    skipIntroToDialogue,
    continueDialogue,
    openLetter,
    closeLetter,
    returnToIdle,
  };
}
