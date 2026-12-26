import type {
  CodexClauseSpec,
  CodexFinalQuestionSpec,
  FinalQuestionChoice,
} from '../../shared/chamber/codexContent.ts';

export type WingId = 1 | 2 | 3 | 4 | 5;

export type GameplayUnlockStatus = 'locked' | 'available' | 'in_progress' | 'completed';

export type ContentReadinessStatus =
  | 'published'
  | 'awaiting_owner_content'
  | 'structure_only';

export type ChamberAgreementClauseSlot = CodexClauseSpec;

export interface ChamberAgreementConfig {
  version: string;
  clausesPublished: boolean;
  bookTitle: string;
  subtitle: string;
  preamble: string;
  clauses: readonly CodexClauseSpec[];
  finalQuestion: CodexFinalQuestionSpec;
}

export interface ChamberLevelDescriptor {
  wingId: WingId;
  levelNumber: number;
  code: string;
  title: string;
  mechanicTag: string;
  /** Independent of unlock status: tracks whether owner-approved content/answer is published */
  contentReadiness: ContentReadinessStatus;
}

export interface ChamberWingDescriptor {
  wingId: WingId;
  roman: string;
  slug: string;
  title: string;
  subtitle: string;
  sealName: string;
  levelCount: 5 | 7;
  /** Independent of unlock status */
  contentReadiness: ContentReadinessStatus;
  levels: ChamberLevelDescriptor[];
}

export interface ChamberAgreementStatusPayload {
  accepted: boolean;
  requiresFreshAcceptance?: boolean;
  acceptedAt: string | null;
  finalQuestionAnswer: FinalQuestionChoice | null;
  clausesVersion: string;
  clausesPublished: boolean;
  readyForActivation: boolean;
  bookTitle: string;
  subtitle: string;
  preamble: string;
  clauses: readonly CodexClauseSpec[];
  finalQuestion: CodexFinalQuestionSpec;
}

export interface ChamberLevelStatePayload {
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

export interface ChamberWingStatePayload {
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
  levels: ChamberLevelStatePayload[];
}

export interface ChamberStateResponse {
  backendConfigured: boolean;
  backendConnected: boolean;
  profileInitialized: boolean;
  totalMainLevels: 29;
  levelDistribution: [7, 5, 5, 5, 7];
  sealsEarnedCount: number;
  agreement: ChamberAgreementStatusPayload;
  wings: ChamberWingStatePayload[];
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
