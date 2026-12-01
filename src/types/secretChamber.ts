export type ChamberLevelId = 1 | 2 | 3 | 4 | 5;

export type ChamberLevelStatus = 'locked' | 'unlocked' | 'completed';

export type PuzzleId = 1 | 2 | 3 | 4 | 5;

export type PuzzleStatus = 'LOCKED' | 'AVAILABLE' | 'NOT_SOLVED' | 'SOLVED';

export type CollectedEvidenceMap = Partial<Record<PuzzleId, string>>;

export type WitnessId = 'snigdha' | 'eva' | 'oggy' | 'sheersh';

export interface LevelOneWorkingState {
  puzzle1Drawers: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null];
  puzzle2Input: string;
  puzzle3InspectedMarks: number[];
  puzzle3Input: string;
  puzzle4SelectedCells: Array<{ row: number; col: number }>;
  puzzle5SelectedIndices: [number | null, number | null, number | null, number | null];
}

export type LockMechanismStyle =
  | 'wax-keyhole'
  | 'cipher-ring'
  | 'gear-pendulum'
  | 'ribbon-seal'
  | 'vault-wheel';

export interface ChamberLevelDefinition {
  id: ChamberLevelId;
  romanNumeral: string;
  codeLabel: string;
  title: string;
  environmentName: string;
  difficulty: string;
  description: string;
  lockedWhisper: string;
  lockStyle: LockMechanismStyle;
  artworkUrl: string;
  accentHex: string;
  auraHex: string;
  isPlayableInPhaseOne: boolean;
}

export interface ChamberProgressState {
  enteredChamber: boolean;
  unlockedLevels: ChamberLevelId[];
  completedLevels: ChamberLevelId[];
  unlockedPuzzleIds: PuzzleId[];
  attemptedPuzzleIds: PuzzleId[];
  completedPuzzleIds: PuzzleId[];
  collectedEvidence: CollectedEvidenceMap;
  currentPuzzle: PuzzleId;
  updatedAt: string;
}

export type ZaraAnimationState =
  | 'idle'
  | 'walking'
  | 'sitting'
  | 'sleeping'
  | 'looking'
  | 'jumping'
  | 'sarcastic'
  | 'celebrating'
  | 'grooming'
  | 'speaking';

export interface ZaraChamberPosition {
  /** Normalized horizontal coordinate within safe chamber bounds (0 = left edge, 1 = right edge) */
  xRatio: number;
  /** Subtle vertical floor depth offset inside lower chamber corridor (0..18 px) */
  yOffset: number;
  facingRight: boolean;
}

export type ZaraDialogueCategory =
  | 'landing'
  | 'hub'
  | 'locked'
  | 'unlocking'
  | 'beforeGameplay'
  | 'incorrect'
  | 'correct'
  | 'roaming'
  | 'sleeping'
  | 'pet'
  | 'witnesses';

export interface ZaraDialogueMessage {
  id: string;
  category: ZaraDialogueCategory;
  text: string;
  timestamp: number;
}
