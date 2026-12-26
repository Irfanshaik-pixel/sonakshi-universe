import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { useOptionalChamberCompanions } from './companions/ChamberCompanionContext';

export { useSecretChamber };
export type { ChamberRoamBounds, SecretChamberContextValue };

const PROGRESS_STORAGE_KEY = 'secret_chamber_progress_v1';
const WORKING_STORAGE_KEY = 'secret_chamber_l1_working_v1';

const ALL_PUZZLE_IDS: PuzzleId[] = [1, 2, 3, 4, 5];
const VALID_WITNESS_IDS: ReadonlySet<string> = new Set<WitnessId>([
  'snigdha',
  'eva',
  'oggy',
  'sheersh',
]);

function createDefaultProgress(): ChamberProgressState {
  return {
    enteredChamber: false,
    unlockedLevels: [],
    completedLevels: [],
    unlockedPuzzleIds: [1],
    attemptedPuzzleIds: [],
    completedPuzzleIds: [],
    collectedEvidence: {},
    currentPuzzle: 1,
    updatedAt: new Date().toISOString(),
  };
}

function createDefaultWorkingState(): LevelOneWorkingState {
  return {
    puzzle1Drawers: [null, null, null, null],
    puzzle2Input: '',
    puzzle3InspectedMarks: [],
    puzzle3Input: '',
    puzzle4SelectedCells: [],
    puzzle5SelectedIndices: [null, null, null, null],
  };
}

const DEFAULT_COMPANION_POSITION: ZaraChamberPosition = {
  xRatio: 0.14,
  yOffset: 4,
  facingRight: true,
};

function isValidLevelId(n: unknown): n is ChamberLevelId {
  return n === 1 || n === 2 || n === 3 || n === 4 || n === 5;
}

function isValidPuzzleId(n: unknown): n is PuzzleId {
  return n === 1 || n === 2 || n === 3 || n === 4 || n === 5;
}

function normalizeProgress(raw: unknown): ChamberProgressState {
  const fallback = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;

  const enteredChamber = Boolean(obj.enteredChamber);
  const completedLevels = Array.isArray(obj.completedLevels)
    ? Array.from(new Set(obj.completedLevels.filter(isValidLevelId))).sort((a, b) => a - b)
    : [];

  const unlockedLevelsSet = new Set<ChamberLevelId>(
    Array.isArray(obj.unlockedLevels) ? obj.unlockedLevels.filter(isValidLevelId) : []
  );
  if (enteredChamber) {
    unlockedLevelsSet.add(1);
  }
  for (const lvl of completedLevels) {
    unlockedLevelsSet.add(lvl);
    const nextLvl = (lvl + 1) as ChamberLevelId;
    if (isValidLevelId(nextLvl)) {
      unlockedLevelsSet.add(nextLvl);
    }
  }

  const completedPuzzleIds = Array.isArray(obj.completedPuzzleIds)
    ? Array.from(new Set(obj.completedPuzzleIds.filter(isValidPuzzleId))).sort((a, b) => a - b)
    : [];

  const unlockedPuzzleSet = new Set<PuzzleId>([1]);
  if (Array.isArray(obj.unlockedPuzzleIds)) {
    for (const id of obj.unlockedPuzzleIds) {
      if (isValidPuzzleId(id)) unlockedPuzzleSet.add(id);
    }
  }
  for (const id of completedPuzzleIds) {
    unlockedPuzzleSet.add(id);
    const nextId = (id + 1) as PuzzleId;
    if (isValidPuzzleId(nextId)) unlockedPuzzleSet.add(nextId);
  }

  const attemptedPuzzleIds = Array.isArray(obj.attemptedPuzzleIds)
    ? Array.from(new Set(obj.attemptedPuzzleIds.filter(isValidPuzzleId))).sort((a, b) => a - b)
    : [];

  const collectedEvidence: CollectedEvidenceMap = {};
  if (obj.collectedEvidence && typeof obj.collectedEvidence === 'object') {
    for (const id of ALL_PUZZLE_IDS) {
      const value = (obj.collectedEvidence as Record<string, unknown>)[String(id)];
      if (typeof value === 'string' && value.trim()) {
        collectedEvidence[id] = value.trim().slice(0, 64);
      }
    }
  }

  const currentPuzzle = isValidPuzzleId(obj.currentPuzzle)
    ? obj.currentPuzzle
    : (ALL_PUZZLE_IDS.find((id) => !completedPuzzleIds.includes(id)) ?? 5);

  return {
    enteredChamber,
    unlockedLevels: Array.from(unlockedLevelsSet).sort((a, b) => a - b),
    completedLevels,
    unlockedPuzzleIds: Array.from(unlockedPuzzleSet).sort((a, b) => a - b),
    attemptedPuzzleIds,
    completedPuzzleIds,
    collectedEvidence,
    currentPuzzle,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

function normalizeWorkingState(raw: unknown): LevelOneWorkingState {
  const fallback = createDefaultWorkingState();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;

  const puzzle1Drawers: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null] = [
    null,
    null,
    null,
    null,
  ];
  if (Array.isArray(obj.puzzle1Drawers)) {
    for (let i = 0; i < 4; i++) {
      const val = obj.puzzle1Drawers[i];
      puzzle1Drawers[i] =
        typeof val === 'string' && VALID_WITNESS_IDS.has(val) ? (val as WitnessId) : null;
    }
  }

  const puzzle3InspectedMarks = Array.isArray(obj.puzzle3InspectedMarks)
    ? Array.from(
        new Set(
          obj.puzzle3InspectedMarks.filter(
            (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 10
          )
        )
      )
    : [];

  const puzzle4SelectedCells = Array.isArray(obj.puzzle4SelectedCells)
    ? obj.puzzle4SelectedCells
        .filter(
          (cell): cell is { row: number; col: number } =>
            Boolean(cell) &&
            typeof cell === 'object' &&
            typeof (cell as { row?: unknown }).row === 'number' &&
            typeof (cell as { col?: unknown }).col === 'number'
        )
        .slice(0, 12)
    : [];

  const puzzle5SelectedIndices: [number | null, number | null, number | null, number | null] = [
    null,
    null,
    null,
    null,
  ];
  if (Array.isArray(obj.puzzle5SelectedIndices)) {
    for (let i = 0; i < 4; i++) {
      const val = obj.puzzle5SelectedIndices[i];
      puzzle5SelectedIndices[i] =
        typeof val === 'number' && Number.isInteger(val) && val >= 0 && val < 64 ? val : null;
    }
  }

  return {
    puzzle1Drawers,
    puzzle2Input: typeof obj.puzzle2Input === 'string' ? obj.puzzle2Input.slice(0, 32) : '',
    puzzle3InspectedMarks,
    puzzle3Input: typeof obj.puzzle3Input === 'string' ? obj.puzzle3Input.slice(0, 32) : '',
    puzzle4SelectedCells,
    puzzle5SelectedIndices,
  };
}

function readLocalProgress(): ChamberProgressState {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return createDefaultProgress();
  }
}

function writeLocalProgress(progress: ChamberProgressState) {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private-browsing failures
  }
}

function readLocalWorkingState(): LevelOneWorkingState {
  try {
    const raw = window.localStorage.getItem(WORKING_STORAGE_KEY);
    if (!raw) return createDefaultWorkingState();
    return normalizeWorkingState(JSON.parse(raw));
  } catch {
    return createDefaultWorkingState();
  }
}

function writeLocalWorkingState(state: LevelOneWorkingState) {
  try {
    window.localStorage.setItem(WORKING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private-browsing failures
  }
}

function pickLegacyCategoryToEvent(category: ZaraDialogueCategory) {
  switch (category) {
    case 'landing':
      return 'threshold_enter' as const;
    case 'hub':
      return 'atrium_enter' as const;
    case 'unlocking':
      return 'puzzle_complete' as const;
    case 'incorrect':
      return 'incorrect_attempt' as const;
    case 'correct':
      return 'puzzle_complete' as const;
    case 'beforeGameplay':
      return 'puzzle_begin' as const;
    case 'witnesses':
      return 'object_inspect' as const;
    default:
      return 'atrium_enter' as const;
  }
}

export function ProgressManager({ children }: { children: React.ReactNode }) {
  const chamberCompanions = useOptionalChamberCompanions();
  const [progress, setProgress] = useState<ChamberProgressState>(() => readLocalProgress());
  const [workingState, setWorkingState] = useState<LevelOneWorkingState>(() =>
    readLocalWorkingState()
  );
  const [notebookOpen, setNotebookOpen] = useState(false);

  const [zaraAnimation, setZaraAnimation] = useState<ZaraAnimationState>('sitting');
  const [zaraPosition] = useState<ZaraChamberPosition>(DEFAULT_COMPANION_POSITION);
  const [isRoaming] = useState(false);
  const [dialogue] = useState<ZaraDialogueMessage | null>(null);

  const dialogueTimerRef = useRef<number | null>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const roamTimerRef = useRef<number | null>(null);

  useEffect(() => {
    writeLocalProgress(progress);
  }, [progress]);

  useEffect(() => {
    writeLocalWorkingState(workingState);
  }, [workingState]);

  useEffect(() => {
    return () => {
      if (dialogueTimerRef.current !== null) window.clearTimeout(dialogueTimerRef.current);
      if (reactionTimerRef.current !== null) window.clearTimeout(reactionTimerRef.current);
      if (roamTimerRef.current !== null) window.clearTimeout(roamTimerRef.current);
    };
  }, []);

  const updateWorkingState = useCallback((patch: Partial<LevelOneWorkingState>) => {
    setWorkingState((prev) => ({
      ...prev,
      ...patch,
    }));
  }, []);

  const getLevelStatus = useCallback(
    (levelId: ChamberLevelId): ChamberLevelStatus => {
      if (!progress.enteredChamber) return 'locked';
      if (progress.completedLevels.includes(levelId)) return 'completed';
      if (progress.unlockedLevels.includes(levelId)) return 'unlocked';
      return 'locked';
    },
    [progress.enteredChamber, progress.completedLevels, progress.unlockedLevels]
  );

  const getPuzzleStatus = useCallback(
    (puzzleId: PuzzleId): PuzzleStatus => {
      if (progress.completedPuzzleIds.includes(puzzleId)) return 'SOLVED';
      if (!progress.unlockedPuzzleIds.includes(puzzleId)) return 'LOCKED';
      if (progress.attemptedPuzzleIds.includes(puzzleId)) return 'NOT_SOLVED';
      return 'AVAILABLE';
    },
    [progress.completedPuzzleIds, progress.unlockedPuzzleIds, progress.attemptedPuzzleIds]
  );

  const enterChamber = useCallback(() => {
    setProgress((prev) => {
      const unlockedLevels = prev.unlockedLevels.includes(1)
        ? prev.unlockedLevels
        : ([1, ...prev.unlockedLevels] as ChamberLevelId[]).sort((a, b) => a - b);
      return {
        ...prev,
        enteredChamber: true,
        unlockedLevels,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const markPuzzleAttempted = useCallback((puzzleId: PuzzleId) => {
    setProgress((prev) => {
      if (
        prev.completedPuzzleIds.includes(puzzleId) ||
        prev.attemptedPuzzleIds.includes(puzzleId)
      ) {
        return prev;
      }
      return {
        ...prev,
        attemptedPuzzleIds: [...prev.attemptedPuzzleIds, puzzleId].sort((a, b) => a - b),
        currentPuzzle: puzzleId,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const solvePuzzle = useCallback((puzzleId: PuzzleId, evidenceWord: string) => {
    setProgress((prev) => {
      const completedPuzzleIds = prev.completedPuzzleIds.includes(puzzleId)
        ? prev.completedPuzzleIds
        : [...prev.completedPuzzleIds, puzzleId].sort((a, b) => a - b);

      const nextPuzzle = (puzzleId + 1) as PuzzleId;
      const unlockedPuzzleSet = new Set<PuzzleId>(prev.unlockedPuzzleIds);
      unlockedPuzzleSet.add(puzzleId);
      if (isValidPuzzleId(nextPuzzle)) {
        unlockedPuzzleSet.add(nextPuzzle);
      }

      const collectedEvidence: CollectedEvidenceMap = {
        ...prev.collectedEvidence,
        [puzzleId]: evidenceWord.trim().toUpperCase(),
      };

      const allSolved = ALL_PUZZLE_IDS.every((id) => completedPuzzleIds.includes(id));
      const completedLevels = allSolved
        ? Array.from(new Set([...prev.completedLevels, 1 as ChamberLevelId])).sort((a, b) => a - b)
        : prev.completedLevels;
      const unlockedLevels = allSolved
        ? Array.from(new Set([...prev.unlockedLevels, 1 as ChamberLevelId, 2 as ChamberLevelId])).sort(
            (a, b) => a - b
          )
        : prev.unlockedLevels;

      return {
        ...prev,
        unlockedLevels,
        completedLevels,
        unlockedPuzzleIds: Array.from(unlockedPuzzleSet).sort((a, b) => a - b),
        completedPuzzleIds,
        collectedEvidence,
        currentPuzzle: isValidPuzzleId(nextPuzzle) ? nextPuzzle : puzzleId,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const completeLevel = useCallback((levelId: ChamberLevelId) => {
    setProgress((prev) => {
      const completedLevels = Array.from(new Set([...prev.completedLevels, levelId])).sort(
        (a, b) => a - b
      );
      const nextLevel = (levelId + 1) as ChamberLevelId;
      const unlockedSet = new Set<ChamberLevelId>([...prev.unlockedLevels, levelId]);
      if (isValidLevelId(nextLevel)) {
        unlockedSet.add(nextLevel);
      }
      return {
        ...prev,
        enteredChamber: true,
        unlockedLevels: Array.from(unlockedSet).sort((a, b) => a - b),
        completedLevels,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const resetLevelOneProgress = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      completedLevels: prev.completedLevels.filter((id) => id !== 1),
      unlockedPuzzleIds: [1],
      attemptedPuzzleIds: [],
      completedPuzzleIds: [],
      collectedEvidence: {},
      currentPuzzle: 1,
      updatedAt: new Date().toISOString(),
    }));
    setWorkingState(createDefaultWorkingState());
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(createDefaultProgress());
    setWorkingState(createDefaultWorkingState());
    setNotebookOpen(false);
    setZaraAnimation('sitting');
  }, []);

  const dismissZaraMessage = useCallback(() => {
    chamberCompanions?.dismissBubble('zara');
  }, [chamberCompanions]);

  const sayZara = useCallback(
    (category: ZaraDialogueCategory, customText?: string) => {
      chamberCompanions?.emitChamberEvent(pickLegacyCategoryToEvent(category), {
        preferredSpeaker: 'zara',
        overrideText: customText,
      });
    },
    [chamberCompanions]
  );

  const syncRoomPresence = useCallback(
    (
      idleAnimation: ZaraAnimationState,
      category: ZaraDialogueCategory,
      customText?: string
    ) => {
      setZaraAnimation(idleAnimation);
      sayZara(category, customText);
    },
    [sayZara]
  );

  const triggerZaraReaction = useCallback(
    (
      animation: ZaraAnimationState,
      category: ZaraDialogueCategory,
      customText?: string
    ) => {
      setZaraAnimation(animation);
      sayZara(category, customText);
    },
    [sayZara]
  );

  const roamTo = useCallback((_targetXRatio: number, _targetYOffset?: number) => {
    chamberCompanions?.callCompanionsOver();
  }, [chamberCompanions]);

  const roam = useCallback((_bounds?: ChamberRoamBounds) => {
    chamberCompanions?.callCompanionsOver();
  }, [chamberCompanions]);

  const value = useMemo<SecretChamberContextValue>(
    () => ({
      progress,
      workingState,
      updateWorkingState,
      hydrationReady: true,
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

  return <SecretChamberContext.Provider value={value}>{children}</SecretChamberContext.Provider>;
}

export const SecretChamberProvider = ProgressManager;
