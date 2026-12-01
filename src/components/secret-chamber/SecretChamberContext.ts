import type React from 'react';
import { createContext, useContext } from 'react';
import type {
  ChamberLevelId,
  ChamberLevelStatus,
  ChamberProgressState,
  LevelOneWorkingState,
  PuzzleId,
  PuzzleStatus,
  ZaraAnimationState,
  ZaraChamberPosition,
  ZaraDialogueCategory,
  ZaraDialogueMessage,
} from '../../types/secretChamber';

export interface ChamberRoamBounds {
  minXRatio?: number;
  maxXRatio?: number;
  minYOffset?: number;
  maxYOffset?: number;
}

export interface SecretChamberContextValue {
  progress: ChamberProgressState;
  workingState: LevelOneWorkingState;
  updateWorkingState: (patch: Partial<LevelOneWorkingState>) => void;
  hydrationReady: boolean;
  getLevelStatus: (levelId: ChamberLevelId) => ChamberLevelStatus;
  getPuzzleStatus: (puzzleId: PuzzleId) => PuzzleStatus;
  enterChamber: () => void;
  markPuzzleAttempted: (puzzleId: PuzzleId) => void;
  solvePuzzle: (puzzleId: PuzzleId, evidenceWord: string) => void;
  completeLevel: (levelId: ChamberLevelId) => void;
  resetLevelOneProgress: () => void;
  resetProgress: () => void;
  notebookOpen: boolean;
  setNotebookOpen: React.Dispatch<React.SetStateAction<boolean>>;
  zaraAnimation: ZaraAnimationState;
  setZaraAnimation: React.Dispatch<React.SetStateAction<ZaraAnimationState>>;
  zaraPosition: ZaraChamberPosition;
  isRoaming: boolean;
  roam: (bounds?: ChamberRoamBounds) => void;
  roamTo: (xRatio: number, yOffset?: number) => void;
  dialogue: ZaraDialogueMessage | null;
  zaraMessage: ZaraDialogueMessage | null;
  dismissZaraMessage: () => void;
  sayZara: (category: ZaraDialogueCategory, customText?: string, durationMs?: number) => void;
  syncRoomPresence: (
    idleAnimation: ZaraAnimationState,
    category: ZaraDialogueCategory,
    customText?: string,
    durationMs?: number
  ) => void;
  triggerZaraReaction: (
    animation: ZaraAnimationState,
    category: ZaraDialogueCategory,
    customText?: string,
    revertAfterMs?: number
  ) => void;
}

export const SecretChamberContext = createContext<SecretChamberContextValue | undefined>(undefined);

export function useSecretChamber() {
  const ctx = useContext(SecretChamberContext);
  if (!ctx) {
    throw new Error('useSecretChamber must be used within a ProgressManager');
  }
  return ctx;
}
