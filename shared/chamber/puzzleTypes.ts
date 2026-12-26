export type ChamberWingId = 1 | 2 | 3 | 4 | 5;

export type PuzzleMechanicKind =
  | 'logic-scale'
  | 'magic-matrix'
  | 'astrolabe-rings'
  | 'obsidian-echoes'
  | 'clockmaker-circuit'
  | 'polyalphabetic-seal'
  | 'architect-gambit'
  | 'scenario-branch'
  | 'wing4-awaiting-owner'
  | 'irfan-exam'
  | 'chronicle-structural'
  | 'witnesses-archive'
  | 'velvet-rabbit-gallery'
  | 'chronicle-final-synthesis';

export type SceneEnvironmentTheme =
  | 'scale-rotunda'
  | 'celestial-matrix'
  | 'astrolabe-dome'
  | 'obsidian-mirrors'
  | 'horology-vault'
  | 'cipher-scriptorium'
  | 'apex-monolith'
  | 'candle-ledger'
  | 'dual-truth-hall'
  | 'sealed-archive'
  | 'dusk-courtyard'
  | 'anchor-pier'
  | 'mist-parlor'
  | 'prism-observatory'
  | 'calligraphy-loom'
  | 'balcony-alcove'
  | 'pendulum-gallery'
  | 'irfan-parlor'
  | 'irfan-scales'
  | 'irfan-nocturne'
  | 'irfan-curio'
  | 'irfan-ledger'
  | 'midnight-conversation-archive'
  | 'velvet-rabbit-gallery'
  | 'leather-craft-atelier'
  | 'turning-point-chamber'
  | 'witness-dossiers-study'
  | 'chronicle-fragment-vi'
  | 'final-fragment-sanctum';

export type ChronicleMaterialCategory =
  | 'original-witness-material'
  | 'puzzle-instruction'
  | 'owner-content-slot'
  | 'progression-meta';

export type ChronicleClueCompletionStatus = 'locked' | 'available' | 'discovered' | 'verified';

export interface ChronicleClueNode {
  evidenceId: string;
  parentLevelId: string;
  levelNumber: number;
  title: string;
  sourceReference: string;
  category: ChronicleMaterialCategory;
  discoveryCondition: string;
  visibilityCondition: string;
  dependencies: string[];
  crossLevelConnections: string[];
  completionStatus: ChronicleClueCompletionStatus;
}

export interface WitnessCrossRefRelation {
  id: string;
  clueNumber: number;
  sourceWitness: 'snigdha' | 'eva' | 'oggy' | 'sheersh';
  targetWitness?: 'snigdha' | 'eva' | 'oggy' | 'sheersh';
  relationType: 'excludes-position' | 'precedes' | 'immediately-precedes';
  clueText: string;
}

export interface PuzzleHotspotSpec {
  id: string;
  label: string;
  /** Percentage coordinates (0-100) within the fixed cinematic viewpoint */
  xPct: number;
  yPct: number;
  objectType: 'plaque' | 'mechanism' | 'letter' | 'mirror' | 'lantern' | 'lens' | 'relic';
  inspectTitle: string;
  inspectSummary: string;
  inspectDetail: string;
  evidenceTitle: string;
  evidenceExcerpt: string;
}

export interface CompanionAnchorCue {
  /** Reserved Phase 5 binding identifier for Zara & Ash dialogue engine */
  anchorId: string;
  recommendedCompanion: 'zara' | 'ash' | 'both';
  /** High-level thematic cue for future Phase 5 sprite reactions (no pet dialogue text) */
  moodCue: 'analytical' | 'attentive' | 'gentle' | 'observant';
}

export interface WingOneRelicFragment {
  fragmentId: string;
  fromLevel: number;
  label: string;
  value: string;
}

export interface ScenarioChoiceOption {
  id: string;
  label: string;
  toneTag: string;
  /** Evaluates internally on server / DEV simulator; never shows "wrong/guilty" telemetry */
  reasoningFeedback: string;
}

export interface ScenarioStageSpec {
  stageId: string;
  prompt: string;
  contextNote?: string;
  perspectives?: Array<{
    lensId: string;
    speakerLabel: string;
    stance: string;
    innerThought: string;
  }>;
  options: ScenarioChoiceOption[];
}

export interface LogicScaleArtifact {
  id: string;
  name: string;
  symbol: string;
}

export interface MatrixCellAnchor {
  row: number;
  col: number;
  value: number;
  glyph: 'triangle' | 'circle' | 'hexagon';
}

export interface AstrolabeRingTarget {
  ringId: 'outer' | 'middle' | 'inner';
  label: string;
  crestName: string;
  initialStep: number; // 0..7 (x45 deg)
  targetStep: number;  // 0..7 (x45 deg)
}

export interface CircuitNodeSpec {
  id: string;
  label: string;
  kind: 'switch' | 'elbow';
}

export interface ChronicleStageArchitectureSpec {
  stageId: string;
  stageNumber: number;
  label: string;
  mechanismType: string;
  structuralDescription: string;
  ownerSlotStatus: 'awaiting_owner_content' | 'original_material_ready';
}

export interface ChronicleLevelFrame {
  environmentSubtitle: string;
  aestheticNotes: string;
  ownerPromptSlotSummary: string;
  multiStageArchitecture: ChronicleStageArchitectureSpec[];
  connectedClueIds: string[];
  /** Non-identifying structural labels for compartments, plaques, or inspection tables */
  architecturalStations: Array<{
    stationId: string;
    title: string;
    role: string;
    category: ChronicleMaterialCategory;
  }>;
}

export interface ChamberPuzzleSpec {
  puzzleId: string;
  wingId: ChamberWingId;
  levelNumber: number;
  code: string;
  title: string;
  subtitle: string;
  mechanic: PuzzleMechanicKind;
  environmentTheme: SceneEnvironmentTheme;
  contentReadiness: 'published' | 'awaiting_owner_content';
  architecturalCaption: string;
  instructions: string;
  hotspots: PuzzleHotspotSpec[];
  hints: [string, string, string];
  completionReflection: string;
  companionAnchor: CompanionAnchorCue;
  /** Optional mechanic-specific public configuration (never holds private Wing IV/V facts) */
  scaleConfig?: {
    artifacts: LogicScaleArtifact[];
  };
  matrixConfig?: {
    targetSum: number;
    anchors: MatrixCellAnchor[];
  };
  astrolabeConfig?: {
    rings: AstrolabeRingTarget[];
  };
  echoesConfig?: {
    pillars: Array<{ id: string; label: string; motif: string }>;
    sequenceToObserve: string[];
    discrepancyOptions: Array<{ id: string; label: string; description: string }>;
  };
  circuitConfig?: {
    switches: Array<{ id: 'A' | 'B' | 'C' | 'D'; label: string }>;
    elbows: Array<{ id: 'E1' | 'E2'; label: string; targetLabel: string }>;
  };
  cipherConfig?: {
    ciphertext: string;
    keyLength: number;
    dialHintLabel: string;
  };
  gambitConfig?: {
    stages: Array<{
      id: string;
      label: string;
      prompt: string;
      sourceLevels: string;
      placeholder: string;
    }>;
  };
  scenarioConfig?: {
    framingNote: string;
    nuancePromise: string;
    stages: ScenarioStageSpec[];
  };
  wingFourFrame?: {
    structuralPattern: string;
    ownerPromptSlotSummary: string;
    mechanismPreviewTitle: string;
    mechanismPreviewDescription: string;
  };
  chronicleFrame?: ChronicleLevelFrame;
}

export type ChamberSubmissionPayload =
  | {
      mechanic: 'logic-scale';
      weights: Record<string, number>;
    }
  | {
      mechanic: 'magic-matrix';
      cells: Array<{ row: number; col: number; value: number; glyph: 'triangle' | 'circle' | 'hexagon' }>;
    }
  | {
      mechanic: 'astrolabe-rings';
      steps: { outer: number; middle: number; inner: number };
    }
  | {
      mechanic: 'obsidian-echoes';
      sequence: string[];
      discrepancies: string[];
    }
  | {
      mechanic: 'clockmaker-circuit';
      switches: { A: boolean; B: boolean; C: boolean; D: boolean };
      elbows: { E1: string; E2: string };
    }
  | {
      mechanic: 'polyalphabetic-seal';
      keyInput: string;
      decodedWord: string;
    }
  | {
      mechanic: 'architect-gambit';
      owlWeight: number;
      matrixCenter: number;
      astrolabeDeg: number;
      starCount: number;
      circuitBits: string;
      cipherWord: string;
    }
  | {
      mechanic: 'scenario-branch';
      selectedByStage: Record<string, string>;
    }
  | {
      mechanic: 'witnesses-archive';
      drawers: Array<'snigdha' | 'eva' | 'oggy' | 'sheersh' | null>;
      confirmedRelations: string[];
    }
  | {
      mechanic: 'velvet-rabbit-gallery';
      stage: 1 | 2 | 3;
      chronologyOrder?: string[];
      evolutionOutcomeByOption?: Record<string, string>;
      selectedFinalArrangement?: string;
      inspectedOptionIds?: string[];
      morningTileOrder?: string[];
    };

export type VelvetRabbitDeliveryOutcome =
  | 'declined'
  | 'acceptable-option'
  | 'final-agreed';

export interface VelvetRabbitStageProgress {
  stage1Completed: boolean;
  stage2Completed: boolean;
  stage3Completed: boolean;
  verifiedTokenIssued: boolean;
  stage1CompletedAt: string | null;
  stage2CompletedAt: string | null;
  stage3CompletedAt: string | null;
  epiloguePublished: false;
}

export interface PuzzleValidationOutcome {
  correct: boolean;
  feedback: string;
  insight?: string;
  grantedRelic?: WingOneRelicFragment;
}
