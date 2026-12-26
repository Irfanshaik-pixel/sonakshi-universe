import type {
  CodexClauseSpec,
  CodexFinalQuestionSpec,
  FinalQuestionChoice,
} from '../../shared/chamber/codexContent';

export type WingId = 1 | 2 | 3 | 4 | 5;

export type GameplayUnlockStatus = 'locked' | 'available' | 'in_progress' | 'completed';

export type ContentReadinessStatus =
  | 'published'
  | 'awaiting_owner_content'
  | 'structure_only';

export type ChamberAgreementClauseSlot = CodexClauseSpec;

export interface ChamberAgreementStatus {
  accepted: boolean;
  requiresFreshAcceptance?: boolean;
  acceptedAt: string | null;
  finalQuestionAnswer?: FinalQuestionChoice | null;
  clausesVersion: string;
  clausesPublished: boolean;
  readyForActivation: boolean;
  bookTitle: string;
  subtitle?: string;
  preamble: string;
  clauses: readonly CodexClauseSpec[];
  finalQuestion: CodexFinalQuestionSpec;
}

export interface ChamberLevelState {
  wingId: WingId;
  levelNumber: number;
  code: string;
  title: string;
  mechanicTag: string;
  unlockStatus: GameplayUnlockStatus;
  contentReadiness: ContentReadinessStatus;
  attemptsCount: number;
  cooldownRemainingSeconds: number;
  solvedAt: string | null;
}

export interface ChamberWingState {
  wingId: WingId;
  roman: string;
  slug: string;
  title: string;
  subtitle: string;
  sealName: string;
  levelCount: 5 | 7;
  completedLevelsCount: number;
  unlockStatus: GameplayUnlockStatus;
  contentReadiness: ContentReadinessStatus;
  sealEarned: boolean;
  sealEarnedAt: string | null;
  cinematicSeen: boolean;
  levels: ChamberLevelState[];
}

export interface ChamberServerState {
  backendConfigured: boolean;
  backendConnected: boolean;
  profileInitialized: boolean;
  totalMainLevels: 29;
  levelDistribution: [7, 5, 5, 5, 7];
  sealsEarnedCount: number;
  agreement: ChamberAgreementStatus;
  wings: ChamberWingState[];
  convergenceHall: {
    unlockStatus: GameplayUnlockStatus;
    contentReadiness: ContentReadinessStatus;
  };
  finalChamber: {
    unlockStatus: GameplayUnlockStatus;
    contentReadiness: ContentReadinessStatus;
  };
  unavailableReason?: string;
}

export const CHAMBER_EXPECTED_DISTRIBUTION: [7, 5, 5, 5, 7] = [7, 5, 5, 5, 7];
export const CHAMBER_TOTAL_MAIN_LEVELS = 29 as const;
