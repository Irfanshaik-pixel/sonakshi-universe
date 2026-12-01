import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useUniverse } from '../../context/UniverseContext';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { ZARA_DIALOGUE_POOL } from '../../data/secretChamberLevels';
import type {
  ChamberLevelId,
  ChamberLevelStatus,
  ChamberProgressState,
  CollectedEvidenceMap,
  LevelOneWorkingState,
  PuzzleId,
  PuzzleStatus,
  WitnessId,
  ZaraAnimationState,
  ZaraChamberPosition,
  ZaraDialogueCategory,
  ZaraDialogueMessage,
} from '../../types/secretChamber';
import {
  SecretChamberContext,
  useSecretChamber,
  type ChamberRoamBounds,
  type SecretChamberContextValue,
} from './SecretChamberContext';
import { ZaraCharacter } from './ZaraCharacter';

export { useSecretChamber, type ChamberRoamBounds };

const LOCAL_STORAGE_KEY = 'secret_chamber_progress_v1';
const WORKING_STATE_KEY = 'secret_chamber_l1_working_v1';
const ZARA_STATE_STORAGE_KEY = 'secret_chamber_zara_state_v1';

const DEFAULT_PROGRESS: ChamberProgressState = {
  enteredChamber: false,
  unlockedLevels: [],
  completedLevels: [],
  unlockedPuzzleIds: [1],
  attemptedPuzzleIds: [],
  completedPuzzleIds: [],
  collectedEvidence: {},
  currentPuzzle: 1,
  updatedAt: '',
};

const DEFAULT_WORKING_STATE: LevelOneWorkingState = {
  puzzle1Drawers: [null, null, null, null],
  puzzle2Input: '',
  puzzle3InspectedMarks: [],
  puzzle3Input: '',
  puzzle4SelectedCells: [],
  puzzle5SelectedIndices: [null, null, null, null],
};

const DEFAULT_ZARA_POSITION: ZaraChamberPosition = {
  xRatio: 0.08,
  yOffset: 0,
  facingRight: true,
};

interface PersistedZaraState {
  position: ZaraChamberPosition;
  animation: ZaraAnimationState;
  dialogue: ZaraDialogueMessage | null;
  dialogueExpiresAt: number | null;
}

function readStoredZaraState(): PersistedZaraState {
  if (typeof window === 'undefined') {
    return {
      position: DEFAULT_ZARA_POSITION,
      animation: 'sitting',
      dialogue: null,
      dialogueExpiresAt: null,
    };
  }
  try {
    const raw = window.sessionStorage.getItem(ZARA_STATE_STORAGE_KEY);
    if (!raw) {
      return {
        position: DEFAULT_ZARA_POSITION,
        animation: 'sitting',
        dialogue: null,
        dialogueExpiresAt: null,
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedZaraState>;
    const xRatio =
      typeof parsed.position?.xRatio === 'number'
        ? Math.min(0.95, Math.max(0.02, parsed.position.xRatio))
        : DEFAULT_ZARA_POSITION.xRatio;
    const yOffset =
      typeof parsed.position?.yOffset === 'number'
        ? Math.min(18, Math.max(0, parsed.position.yOffset))
        : 0;
    const facingRight =
      typeof parsed.position?.facingRight === 'boolean' ? parsed.position.facingRight : true;

    const validAnims: ZaraAnimationState[] = [
      'idle',
      'walking',
      'sitting',
      'sleeping',
      'looking',
      'jumping',
      'sarcastic',
      'celebrating',
      'grooming',
      'speaking',
    ];
    const animation: ZaraAnimationState =
      parsed.animation && validAnims.includes(parsed.animation) && parsed.animation !== 'walking'
        ? parsed.animation
        : 'sitting';

    const now = Date.now();
    const hasValidDialogue =
      parsed.dialogue &&
      typeof parsed.dialogue.text === 'string' &&
      typeof parsed.dialogue.id === 'string' &&
      (parsed.dialogueExpiresAt === null ||
        parsed.dialogueExpiresAt === undefined ||
        (typeof parsed.dialogueExpiresAt === 'number' && parsed.dialogueExpiresAt > now));

    return {
      position: { xRatio, yOffset, facingRight },
      animation,
      dialogue: hasValidDialogue ? (parsed.dialogue as ZaraDialogueMessage) : null,
      dialogueExpiresAt:
        hasValidDialogue && typeof parsed.dialogueExpiresAt === 'number'
          ? parsed.dialogueExpiresAt
          : null,
    };
  } catch {
    return {
      position: DEFAULT_ZARA_POSITION,
      animation: 'sitting',
      dialogue: null,
      dialogueExpiresAt: null,
    };
  }
}

function writeStoredZaraState(state: PersistedZaraState) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ZARA_STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function sanitizeLevelIds(raw: unknown): ChamberLevelId[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<ChamberLevelId>();
  for (const item of raw) {
    if (typeof item === 'number' && Number.isInteger(item) && item >= 1 && item <= 5) {
      valid.add(item as ChamberLevelId);
    }
  }
  return Array.from(valid).sort((a, b) => a - b).slice(0, 5);
}

function sanitizePuzzleIds(raw: unknown): PuzzleId[] {
  return sanitizeLevelIds(raw) as PuzzleId[];
}

function sanitizeEvidenceMap(raw: unknown): CollectedEvidenceMap {
  if (!raw || typeof raw !== 'object') return {};
  const source = raw as Record<string, unknown>;
  const clean: CollectedEvidenceMap = {};
  for (const key of ['1', '2', '3', '4', '5'] as const) {
    const val = source[key];
    if (typeof val === 'string' && val.trim().length > 0 && val.trim().length <= 16) {
      clean[Number(key) as PuzzleId] = val.trim().toUpperCase();
    }
  }
  return clean;
}

/**
 * Enforces strict two-system invariants:
 * - System B: Puzzle 1 is always unlocked. Solving Puzzle p unlocks p + 1.
 * - System A: Level 01 becomes completed (and unlocks Level 02) STRICTLY when all 5 Level 01 puzzles are solved.
 *   Any legacy prototype progress that marked Level 1 completed without all 5 puzzles solved is cleansed automatically.
 */
function reconcileProgress(raw: Partial<ChamberProgressState>): ChamberProgressState {
  const enteredChamber = Boolean(raw.enteredChamber);
  const completedPuzzles = sanitizePuzzleIds(raw.completedPuzzleIds);
  const attemptedPuzzles = sanitizePuzzleIds(raw.attemptedPuzzleIds);

  const unlockedPuzzleSet = new Set<PuzzleId>([1]);
  for (const p of completedPuzzles) {
    unlockedPuzzleSet.add(p);
    if (p < 5) {
      unlockedPuzzleSet.add((p + 1) as PuzzleId);
    }
  }

  const allFiveSolved = ([1, 2, 3, 4, 5] as PuzzleId[]).every((p) =>
    completedPuzzles.includes(p)
  );

  // Cleanse stale Phase 01 preview completions: Level 1 requires all 5 puzzles solved
  const rawCompletedLevels = sanitizeLevelIds(raw.completedLevels).filter((lvl) =>
    lvl === 1 ? allFiveSolved : false
  );
  if (allFiveSolved && !rawCompletedLevels.includes(1)) {
    rawCompletedLevels.unshift(1);
  }

  const unlockedLevelSet = new Set<ChamberLevelId>();
  if (enteredChamber) {
    unlockedLevelSet.add(1);
  }
  for (const c of rawCompletedLevels) {
    unlockedLevelSet.add(c);
    if (c < 5) {
      unlockedLevelSet.add((c + 1) as ChamberLevelId);
    }
  }

  const rawCurrent =
    typeof raw.currentPuzzle === 'number' &&
    Number.isInteger(raw.currentPuzzle) &&
    raw.currentPuzzle >= 1 &&
    raw.currentPuzzle <= 5
      ? (raw.currentPuzzle as PuzzleId)
      : 1;
  const currentPuzzle: PuzzleId = unlockedPuzzleSet.has(rawCurrent) ? rawCurrent : 1;

  return {
    enteredChamber,
    unlockedLevels: Array.from(unlockedLevelSet).sort((a, b) => a - b),
    completedLevels: rawCompletedLevels,
    unlockedPuzzleIds: Array.from(unlockedPuzzleSet).sort((a, b) => a - b),
    attemptedPuzzleIds: attemptedPuzzles,
    completedPuzzleIds: completedPuzzles,
    collectedEvidence: sanitizeEvidenceMap(raw.collectedEvidence),
    currentPuzzle,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  };
}

function readLocalProgress(): ChamberProgressState {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ChamberProgressState>;
    return reconcileProgress(parsed);
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function writeLocalProgress(state: ChamberProgressState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function readWorkingState(): LevelOneWorkingState {
  if (typeof window === 'undefined') return DEFAULT_WORKING_STATE;
  try {
    const raw = window.localStorage.getItem(WORKING_STATE_KEY);
    if (!raw) return DEFAULT_WORKING_STATE;
    const parsed = JSON.parse(raw) as Partial<LevelOneWorkingState>;
    const validWitnesses: WitnessId[] = ['snigdha', 'eva', 'oggy', 'sheersh'];
    const drawers: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null] = [
      null,
      null,
      null,
      null,
    ];
    if (Array.isArray(parsed.puzzle1Drawers) && parsed.puzzle1Drawers.length === 4) {
      for (let i = 0; i < 4; i++) {
        const w = parsed.puzzle1Drawers[i];
        drawers[i] =
          typeof w === 'string' && validWitnesses.includes(w as WitnessId)
            ? (w as WitnessId)
            : null;
      }
    }

    const inspectedMarks = Array.isArray(parsed.puzzle3InspectedMarks)
      ? parsed.puzzle3InspectedMarks.filter(
          (m): m is number => typeof m === 'number' && Number.isInteger(m) && m >= 1 && m <= 60
        )
      : [];

    const selectedCells = Array.isArray(parsed.puzzle4SelectedCells)
      ? parsed.puzzle4SelectedCells.filter(
          (c): c is { row: number; col: number } =>
            Boolean(c) &&
            typeof c.row === 'number' &&
            typeof c.col === 'number' &&
            c.row >= 0 &&
            c.row < 5 &&
            c.col >= 0 &&
            c.col < 6
        )
      : [];

    const selectedIndices: [number | null, number | null, number | null, number | null] = [
      null,
      null,
      null,
      null,
    ];
    if (Array.isArray(parsed.puzzle5SelectedIndices) && parsed.puzzle5SelectedIndices.length === 4) {
      for (let i = 0; i < 4; i++) {
        const v = parsed.puzzle5SelectedIndices[i];
        selectedIndices[i] =
          typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 40 ? v : null;
      }
    }

    return {
      puzzle1Drawers: drawers,
      puzzle2Input: typeof parsed.puzzle2Input === 'string' ? parsed.puzzle2Input.slice(0, 12) : '',
      puzzle3InspectedMarks: Array.from(new Set(inspectedMarks)),
      puzzle3Input: typeof parsed.puzzle3Input === 'string' ? parsed.puzzle3Input.slice(0, 12) : '',
      puzzle4SelectedCells: selectedCells.slice(0, 6),
      puzzle5SelectedIndices: selectedIndices,
    };
  } catch {
    return DEFAULT_WORKING_STATE;
  }
}

function writeWorkingState(state: LevelOneWorkingState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WORKING_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function toFirestoreEvidenceMap(evidence: CollectedEvidenceMap): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of [1, 2, 3, 4, 5] as const) {
    const val = evidence[key];
    if (typeof val === 'string' && val.length > 0) {
      out[String(key)] = val.slice(0, 16);
    }
  }
  return out;
}

export function ProgressManager({ children }: { children: React.ReactNode }) {
  const { user, authReady, isAdmin, visitorProfile } = useUniverse();
  const [progress, setProgress] = useState<ChamberProgressState>(() => readLocalProgress());
  const [workingState, setWorkingState] = useState<LevelOneWorkingState>(() => readWorkingState());
  const [hydrationReady, setHydrationReady] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);

  const initialZaraRef = useRef<PersistedZaraState>(readStoredZaraState());
  const [zaraAnimation, setZaraAnimation] = useState<ZaraAnimationState>(
    initialZaraRef.current.animation
  );
  const [zaraPosition, setZaraPosition] = useState<ZaraChamberPosition>(
    initialZaraRef.current.position
  );
  const [isRoaming, setIsRoaming] = useState(false);
  const [dialogue, setDialogue] = useState<ZaraDialogueMessage | null>(
    initialZaraRef.current.dialogue
  );
  const [dialogueExpiresAt, setDialogueExpiresAt] = useState<number | null>(
    initialZaraRef.current.dialogueExpiresAt
  );

  const isRoamingRef = useRef(isRoaming);
  isRoamingRef.current = isRoaming;
  const dialogueRef = useRef(dialogue);
  dialogueRef.current = dialogue;
  const zaraAnimationRef = useRef(zaraAnimation);
  zaraAnimationRef.current = zaraAnimation;

  const lastLineByCategoryRef = useRef<Partial<Record<ZaraDialogueCategory, string>>>({});
  const messageTimerRef = useRef<number | null>(null);
  const animTimerRef = useRef<number | null>(null);
  const roamWalkTimerRef = useRef<number | null>(null);

  const isApprovedRecipient =
    visitorProfile?.status === 'approved' && visitorProfile?.role === 'recipient';

  const canSyncFirestore =
    authReady &&
    Boolean(user && user.emailVerified) &&
    (isAdmin || isApprovedRecipient);

  useEffect(() => {
    if (!initialZaraRef.current.dialogue || !initialZaraRef.current.dialogueExpiresAt) return;
    const remaining = initialZaraRef.current.dialogueExpiresAt - Date.now();
    if (remaining <= 0) {
      setDialogue(null);
      setDialogueExpiresAt(null);
      return;
    }
    messageTimerRef.current = window.setTimeout(() => {
      setDialogue(null);
      setDialogueExpiresAt(null);
      messageTimerRef.current = null;
    }, remaining);
  }, []);

  useEffect(() => {
    writeStoredZaraState({
      position: zaraPosition,
      animation: zaraAnimation,
      dialogue,
      dialogueExpiresAt,
    });
  }, [zaraPosition, zaraAnimation, dialogue, dialogueExpiresAt]);

  const persistProgress = useCallback(
    (next: ChamberProgressState) => {
      writeLocalProgress(next);
      if (canSyncFirestore && user) {
        const docPath = `chamber_progress/${user.uid}`;
        void setDoc(
          doc(db, 'chamber_progress', user.uid),
          {
            uid: user.uid,
            enteredChamber: next.enteredChamber,
            unlockedLevels: next.unlockedLevels,
            completedLevels: next.completedLevels,
            unlockedPuzzleIds: next.unlockedPuzzleIds,
            attemptedPuzzleIds: next.attemptedPuzzleIds,
            completedPuzzleIds: next.completedPuzzleIds,
            collectedEvidence: toFirestoreEvidenceMap(next.collectedEvidence),
            currentPuzzle: next.currentPuzzle,
            updatedAt: serverTimestamp(),
          },
          { merge: false }
        ).catch((err) => {
          handleFirestoreError(err, OperationType.WRITE, docPath);
        });
      }
    },
    [canSyncFirestore, user]
  );

  // Hydrate & reconcile from Firestore when signed-in recipient/admin
  useEffect(() => {
    let active = true;
    if (!authReady) return;

    if (!canSyncFirestore || !user) {
      setHydrationReady(true);
      return;
    }

    const docPath = `chamber_progress/${user.uid}`;
    (async () => {
      try {
        const snap = await getDoc(doc(db, 'chamber_progress', user.uid));
        if (!active) return;
        if (snap.exists()) {
          const data = snap.data() as Partial<ChamberProgressState>;
          const local = readLocalProgress();
          const merged = reconcileProgress({
            enteredChamber: Boolean(data.enteredChamber || local.enteredChamber),
            unlockedLevels: [
              ...local.unlockedLevels,
              ...sanitizeLevelIds(data.unlockedLevels),
            ],
            completedLevels: [
              ...local.completedLevels,
              ...sanitizeLevelIds(data.completedLevels),
            ],
            unlockedPuzzleIds: [
              ...local.unlockedPuzzleIds,
              ...sanitizePuzzleIds(data.unlockedPuzzleIds),
            ],
            attemptedPuzzleIds: [
              ...local.attemptedPuzzleIds,
              ...sanitizePuzzleIds(data.attemptedPuzzleIds),
            ],
            completedPuzzleIds: [
              ...local.completedPuzzleIds,
              ...sanitizePuzzleIds(data.completedPuzzleIds),
            ],
            collectedEvidence: {
              ...sanitizeEvidenceMap(data.collectedEvidence),
              ...local.collectedEvidence,
            },
            currentPuzzle: local.currentPuzzle || data.currentPuzzle || 1,
            updatedAt: new Date().toISOString(),
          });
          setProgress(merged);
          writeLocalProgress(merged);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, docPath);
      } finally {
        if (active) setHydrationReady(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [authReady, canSyncFirestore, user]);

  useEffect(() => {
    return () => {
      if (messageTimerRef.current !== null) window.clearTimeout(messageTimerRef.current);
      if (animTimerRef.current !== null) window.clearTimeout(animTimerRef.current);
      if (roamWalkTimerRef.current !== null) window.clearTimeout(roamWalkTimerRef.current);
    };
  }, []);

  const updateWorkingState = useCallback((patch: Partial<LevelOneWorkingState>) => {
    setWorkingState((prev) => {
      const next = { ...prev, ...patch };
      writeWorkingState(next);
      return next;
    });
  }, []);

  const dismissZaraMessage = useCallback(() => {
    if (messageTimerRef.current !== null) {
      window.clearTimeout(messageTimerRef.current);
      messageTimerRef.current = null;
    }
    setDialogue(null);
    setDialogueExpiresAt(null);
  }, []);

  const sayZara = useCallback(
    (category: ZaraDialogueCategory, customText?: string, durationMs = 5200) => {
      const pool = ZARA_DIALOGUE_POOL[category] || [];
      let chosen = customText;
      if (!chosen && pool.length > 0) {
        const lastUsed = lastLineByCategoryRef.current[category];
        const candidates = pool.length > 1 ? pool.filter((line) => line !== lastUsed) : pool;
        chosen = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
        lastLineByCategoryRef.current[category] = chosen;
      }
      if (!chosen) return;

      if (messageTimerRef.current !== null) {
        window.clearTimeout(messageTimerRef.current);
        messageTimerRef.current = null;
      }

      const now = Date.now();
      const expiresAt = durationMs > 0 ? now + durationMs : null;

      setDialogue({
        id: `${category}-${now}`,
        category,
        text: chosen,
        timestamp: now,
      });
      setDialogueExpiresAt(expiresAt);

      if (durationMs > 0) {
        messageTimerRef.current = window.setTimeout(() => {
          setDialogue(null);
          setDialogueExpiresAt(null);
          messageTimerRef.current = null;
        }, durationMs);
      }
    },
    []
  );

  const syncRoomPresence = useCallback(
    (
      idleAnimation: ZaraAnimationState,
      category: ZaraDialogueCategory,
      customText?: string,
      durationMs = 5500
    ) => {
      const currentAnim = zaraAnimationRef.current;
      if (
        !isRoamingRef.current &&
        (currentAnim === 'idle' ||
          currentAnim === 'sitting' ||
          currentAnim === 'sleeping' ||
          currentAnim === 'grooming')
      ) {
        setZaraAnimation(idleAnimation);
      }
      if (!dialogueRef.current) {
        sayZara(category, customText, durationMs);
      }
    },
    [sayZara]
  );

  const roamTo = useCallback((xRatio: number, yOffset = 4) => {
    if (roamWalkTimerRef.current !== null) {
      window.clearTimeout(roamWalkTimerRef.current);
      roamWalkTimerRef.current = null;
    }

    const clampedX = Number(Math.min(0.92, Math.max(0.04, xRatio)).toFixed(3));
    const clampedY = Math.round(Math.min(18, Math.max(0, yOffset)));

    setZaraPosition((prev) => ({
      xRatio: clampedX,
      yOffset: clampedY,
      facingRight: clampedX >= prev.xRatio,
    }));

    setIsRoaming(true);
    setZaraAnimation('walking');
    roamWalkTimerRef.current = window.setTimeout(() => {
      setIsRoaming(false);
      setZaraAnimation((curr) => (curr === 'walking' ? 'sitting' : curr));
      roamWalkTimerRef.current = null;
    }, 2400);
  }, []);

  const roam = useCallback((bounds?: ChamberRoamBounds) => {
    const minX = Math.max(0.02, bounds?.minXRatio ?? 0.04);
    const maxX = Math.min(0.92, bounds?.maxXRatio ?? 0.88);
    const minY = Math.max(0, bounds?.minYOffset ?? 0);
    const maxY = Math.min(18, bounds?.maxYOffset ?? 14);

    if (roamWalkTimerRef.current !== null) {
      window.clearTimeout(roamWalkTimerRef.current);
      roamWalkTimerRef.current = null;
    }

    setZaraPosition((prev) => {
      let targetX = minX + Math.random() * Math.max(0.1, maxX - minX);
      if (Math.abs(targetX - prev.xRatio) < 0.16) {
        targetX = prev.xRatio > (minX + maxX) * 0.5 ? minX + 0.08 : maxX - 0.08;
      }
      const clampedX = Number(Math.min(maxX, Math.max(minX, targetX)).toFixed(3));
      const nextY = Math.round(minY + Math.random() * Math.max(0, maxY - minY));
      return {
        xRatio: clampedX,
        yOffset: nextY,
        facingRight: clampedX >= prev.xRatio,
      };
    });

    setIsRoaming(true);
    setZaraAnimation('walking');
    roamWalkTimerRef.current = window.setTimeout(() => {
      setIsRoaming(false);
      setZaraAnimation((curr) => (curr === 'walking' ? 'sitting' : curr));
      roamWalkTimerRef.current = null;
    }, 2600);
  }, []);

  const triggerZaraReaction = useCallback(
    (
      animation: ZaraAnimationState,
      category: ZaraDialogueCategory,
      customText?: string,
      revertAfterMs = 2800
    ) => {
      if (animTimerRef.current !== null) {
        window.clearTimeout(animTimerRef.current);
      }
      if (roamWalkTimerRef.current !== null) {
        window.clearTimeout(roamWalkTimerRef.current);
        roamWalkTimerRef.current = null;
      }
      setIsRoaming(false);
      setZaraAnimation(animation);
      sayZara(category, customText);
      if (revertAfterMs > 0) {
        animTimerRef.current = window.setTimeout(() => {
          setZaraAnimation('sitting');
          animTimerRef.current = null;
        }, revertAfterMs);
      }
    },
    [sayZara]
  );

  const enterChamber = useCallback(() => {
    setProgress((prev) => {
      const next = reconcileProgress({
        ...prev,
        enteredChamber: true,
        unlockedLevels: Array.from(new Set<ChamberLevelId>([1, ...prev.unlockedLevels])),
        unlockedPuzzleIds: Array.from(new Set<PuzzleId>([1, ...prev.unlockedPuzzleIds])),
        updatedAt: new Date().toISOString(),
      });
      persistProgress(next);
      return next;
    });
  }, [persistProgress]);

  const markPuzzleAttempted = useCallback(
    (puzzleId: PuzzleId) => {
      setProgress((prev) => {
        if (!prev.unlockedPuzzleIds.includes(puzzleId)) return prev;
        if (prev.completedPuzzleIds.includes(puzzleId)) {
          if (prev.currentPuzzle === puzzleId) return prev;
          const focused = reconcileProgress({
            ...prev,
            currentPuzzle: puzzleId,
            updatedAt: new Date().toISOString(),
          });
          persistProgress(focused);
          return focused;
        }
        const attemptedSet = new Set<PuzzleId>(prev.attemptedPuzzleIds);
        attemptedSet.add(puzzleId);
        const next = reconcileProgress({
          ...prev,
          attemptedPuzzleIds: Array.from(attemptedSet),
          currentPuzzle: puzzleId,
          updatedAt: new Date().toISOString(),
        });
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const solvePuzzle = useCallback(
    (puzzleId: PuzzleId, evidenceWord: string) => {
      setProgress((prev) => {
        const completedSet = new Set<PuzzleId>(prev.completedPuzzleIds);
        completedSet.add(puzzleId);

        const unlockedPuzzleSet = new Set<PuzzleId>(prev.unlockedPuzzleIds);
        unlockedPuzzleSet.add(1);
        unlockedPuzzleSet.add(puzzleId);
        if (puzzleId < 5) {
          unlockedPuzzleSet.add((puzzleId + 1) as PuzzleId);
        }

        const nextEvidence: CollectedEvidenceMap = {
          ...prev.collectedEvidence,
          [puzzleId]: evidenceWord.trim().toUpperCase(),
        };

        const completedPuzzleIds = Array.from(completedSet).sort((a, b) => a - b);
        const allFiveSolved = ([1, 2, 3, 4, 5] as PuzzleId[]).every((p) =>
          completedPuzzleIds.includes(p)
        );

        const completedLevels = new Set<ChamberLevelId>(prev.completedLevels);
        const unlockedLevels = new Set<ChamberLevelId>(prev.unlockedLevels);
        unlockedLevels.add(1);
        if (allFiveSolved) {
          completedLevels.add(1);
          unlockedLevels.add(2);
        }

        const next = reconcileProgress({
          ...prev,
          enteredChamber: true,
          completedPuzzleIds,
          unlockedPuzzleIds: Array.from(unlockedPuzzleSet),
          collectedEvidence: nextEvidence,
          completedLevels: Array.from(completedLevels),
          unlockedLevels: Array.from(unlockedLevels),
          currentPuzzle: puzzleId < 5 ? ((puzzleId + 1) as PuzzleId) : 5,
          updatedAt: new Date().toISOString(),
        });
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const completeLevel = useCallback(
    (levelId: ChamberLevelId) => {
      setProgress((prev) => {
        // Guard Level 1 completion behind all 5 solved puzzles
        if (
          levelId === 1 &&
          !([1, 2, 3, 4, 5] as PuzzleId[]).every((p) => prev.completedPuzzleIds.includes(p))
        ) {
          return prev;
        }
        const completedSet = new Set<ChamberLevelId>(prev.completedLevels);
        completedSet.add(levelId);
        const unlockedSet = new Set<ChamberLevelId>(prev.unlockedLevels);
        unlockedSet.add(1);
        unlockedSet.add(levelId);
        if (levelId < 5) {
          unlockedSet.add((levelId + 1) as ChamberLevelId);
        }
        const next = reconcileProgress({
          ...prev,
          enteredChamber: true,
          unlockedLevels: Array.from(unlockedSet),
          completedLevels: Array.from(completedSet),
          updatedAt: new Date().toISOString(),
        });
        persistProgress(next);
        return next;
      });
    },
    [persistProgress]
  );

  const resetLevelOneProgress = useCallback(() => {
    setWorkingState(DEFAULT_WORKING_STATE);
    writeWorkingState(DEFAULT_WORKING_STATE);
    setProgress((prev) => {
      const next = reconcileProgress({
        enteredChamber: prev.enteredChamber,
        unlockedLevels: prev.enteredChamber ? [1] : [],
        completedLevels: [],
        unlockedPuzzleIds: [1],
        attemptedPuzzleIds: [],
        completedPuzzleIds: [],
        collectedEvidence: {},
        currentPuzzle: 1,
        updatedAt: new Date().toISOString(),
      });
      persistProgress(next);
      return next;
    });
  }, [persistProgress]);

  const resetProgress = useCallback(() => {
    setWorkingState(DEFAULT_WORKING_STATE);
    writeWorkingState(DEFAULT_WORKING_STATE);
    const fresh: ChamberProgressState = {
      ...DEFAULT_PROGRESS,
      updatedAt: new Date().toISOString(),
    };
    setProgress(fresh);
    persistProgress(fresh);
  }, [persistProgress]);

  const getLevelStatus = useCallback(
    (levelId: ChamberLevelId): ChamberLevelStatus => {
      if (progress.completedLevels.includes(levelId)) return 'completed';
      if (progress.enteredChamber && progress.unlockedLevels.includes(levelId)) {
        return 'unlocked';
      }
      return 'locked';
    },
    [progress]
  );

  const getPuzzleStatus = useCallback(
    (puzzleId: PuzzleId): PuzzleStatus => {
      if (progress.completedPuzzleIds.includes(puzzleId)) return 'SOLVED';
      if (!progress.unlockedPuzzleIds.includes(puzzleId)) return 'LOCKED';
      if (progress.attemptedPuzzleIds.includes(puzzleId)) return 'NOT_SOLVED';
      return 'AVAILABLE';
    },
    [progress]
  );

  const value = useMemo<SecretChamberContextValue>(
    () => ({
      progress,
      workingState,
      updateWorkingState,
      hydrationReady,
      getLevelStatus,
      getPuzzleStatus,
      enterChamber,
      markPuzzleAttempted,
      solvePuzzle,
      completeLevel,
      resetLevelOneProgress,
      resetProgress,
      notebookOpen,
      setNotebookOpen,
      zaraAnimation,
      setZaraAnimation,
      zaraPosition,
      isRoaming,
      roam,
      roamTo,
      dialogue,
      zaraMessage: dialogue,
      dismissZaraMessage,
      sayZara,
      syncRoomPresence,
      triggerZaraReaction,
    }),
    [
      progress,
      workingState,
      updateWorkingState,
      hydrationReady,
      getLevelStatus,
      getPuzzleStatus,
      enterChamber,
      markPuzzleAttempted,
      solvePuzzle,
      completeLevel,
      resetLevelOneProgress,
      resetProgress,
      notebookOpen,
      zaraAnimation,
      zaraPosition,
      isRoaming,
      roam,
      roamTo,
      dialogue,
      dismissZaraMessage,
      sayZara,
      syncRoomPresence,
      triggerZaraReaction,
    ]
  );

  return (
    <SecretChamberContext.Provider value={value}>
      <div className="relative min-h-[100vh] w-full flex flex-col bg-[#070305]">
        <div className="flex-1 w-full flex flex-col">{children}</div>
        <ZaraCharacter mode="floating-stage" />
      </div>
    </SecretChamberContext.Provider>
  );
}
