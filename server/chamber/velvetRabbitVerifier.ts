import type {
  ChamberSubmissionPayload,
  PuzzleValidationOutcome,
  VelvetRabbitStageProgress,
} from '../../shared/chamber/puzzleTypes.ts';
import {
  VELVET_RABBIT_ARCHIVAL_SEAL_CONFIRMATION,
  VELVET_RABBIT_DRAFT_ALLOWED_KEYS,
} from '../../shared/chamber/velvetRabbitContent.ts';

/**
 * SERVER-ONLY VERIFIER FOR WING V — LEVEL 2 (V-02: THE VELVET RABBIT).
 *
 * Never import this module from `src/` or `shared/`.
 * Holds canonical stage sequences, Stage 2 delivery-plan evolution truth,
 * and strict anti-forgery checkpoint sanitization.
 */

const STAGE1_CANONICAL_CHRONOLOGY = [
  'vr-offer-boundary',
  'vr-bunny-named',
  'vr-plan-evolves',
  'vr-morning-collected',
] as const;

const STAGE2_CANONICAL_EVOLUTION: Record<
  string,
  'declined' | 'acceptable-option' | 'final-agreed'
> = {
  'opt-stage-public': 'declined',
  'opt-bag-keep': 'acceptable-option',
  'opt-desk-under': 'final-agreed',
};

const STAGE2_FINAL_ARRANGEMENT_ID = 'opt-desk-under';

const STAGE3_CANONICAL_MORNING_TILES = [
  'tile-bench-note',
  'tile-saw-took',
  'tile-so-cute',
] as const;

export const V02_VERIFIED_EVIDENCE_TOKEN = 'ev-v02-velvet-token';
export const V02_VERIFIED_EVIDENCE_STATUS_KEY = 'ev-v02-velvet-token:verified';

const ALLOWED_V02_DISCOVERED_HOTSPOT_IDS = new Set<string>([
  'v02-vitrine-pedestal',
  'v02-compartment-latch',
]);

const RESERVED_AUTHORITATIVE_KEYS = new Set<string>([
  'stage1Completed',
  'stage2Completed',
  'stage3Completed',
  'stage1CompletedAt',
  'stage2CompletedAt',
  'stage3CompletedAt',
  'verifiedTokenIssued',
  'velvetTokenVerified',
  'serverV02Progress',
  'verifiedEvidenceTokens',
  'v02StageProgress',
  'unlockStatus',
  'unlock_status',
  'solvedAt',
  'solved_at',
  'sealEarned',
  'seal_earned',
  'relicValue',
  'epiloguePublished',
  'completed',
  'completedStages',
]);

export function createInitialVelvetRabbitProgress(): VelvetRabbitStageProgress {
  return {
    stage1Completed: false,
    stage2Completed: false,
    stage3Completed: false,
    verifiedTokenIssued: false,
    stage1CompletedAt: null,
    stage2CompletedAt: null,
    stage3CompletedAt: null,
    epiloguePublished: false,
  };
}

export function extractServerOwnedVelvetRabbitProgress(
  rawDiscoveredEvidence: unknown
): VelvetRabbitStageProgress {
  const base = createInitialVelvetRabbitProgress();
  if (
    !rawDiscoveredEvidence ||
    typeof rawDiscoveredEvidence !== 'object' ||
    Array.isArray(rawDiscoveredEvidence)
  ) {
    return base;
  }
  const rawObj = (rawDiscoveredEvidence as { serverV02Progress?: unknown }).serverV02Progress;
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) {
    return base;
  }
  const p = rawObj as Record<string, unknown>;
  return {
    stage1Completed: p.stage1Completed === true,
    stage2Completed: p.stage2Completed === true,
    stage3Completed: p.stage3Completed === true,
    verifiedTokenIssued: p.verifiedTokenIssued === true,
    stage1CompletedAt: typeof p.stage1CompletedAt === 'string' ? p.stage1CompletedAt : null,
    stage2CompletedAt: typeof p.stage2CompletedAt === 'string' ? p.stage2CompletedAt : null,
    stage3CompletedAt: typeof p.stage3CompletedAt === 'string' ? p.stage3CompletedAt : null,
    epiloguePublished: false,
  };
}

export function extractServerVerifiedTokens(rawDiscoveredEvidence: unknown): string[] {
  if (
    !rawDiscoveredEvidence ||
    typeof rawDiscoveredEvidence !== 'object' ||
    Array.isArray(rawDiscoveredEvidence)
  ) {
    return [];
  }
  const raw = (rawDiscoveredEvidence as { verifiedEvidenceTokens?: unknown }).verifiedEvidenceTokens;
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === 'string');
}

/**
 * Inspects client checkpoint payloads for any attempt to inject authoritative progression flags
 * or spoof verified evidence tokens.
 */
export function findForgedProgressionFields(
  draftState: unknown,
  discoveredIds: unknown
): string[] {
  const forged: string[] = [];

  if (draftState && typeof draftState === 'object' && !Array.isArray(draftState)) {
    for (const key of Object.keys(draftState as Record<string, unknown>)) {
      if (RESERVED_AUTHORITATIVE_KEYS.has(key)) {
        forged.push(`draftState.${key}`);
      }
    }
  }

  if (Array.isArray(discoveredIds)) {
    for (const id of discoveredIds) {
      if (typeof id !== 'string') continue;
      if (
        id === V02_VERIFIED_EVIDENCE_TOKEN ||
        id === V02_VERIFIED_EVIDENCE_STATUS_KEY ||
        id.includes(':verified') ||
        id.startsWith('ev-v0')
      ) {
        forged.push(`discoveredIds:${id}`);
      }
    }
  }

  return forged;
}

const ALLOWED_V02_DRAFT_SET = new Set<string>(VELVET_RABBIT_DRAFT_ALLOWED_KEYS);

export function sanitizeVelvetRabbitDraftState(
  rawDraft: unknown
): Record<string, unknown> {
  if (!rawDraft || typeof rawDraft !== 'object' || Array.isArray(rawDraft)) {
    return {};
  }
  const input = rawDraft as Record<string, unknown>;
  const safe: Record<string, unknown> = {};

  for (const key of Object.keys(input)) {
    if (!ALLOWED_V02_DRAFT_SET.has(key)) continue;
    const val = input[key];
    if (key === 'chronologyOrder' || key === 'inspectedOptionIds' || key === 'morningTileOrder') {
      if (Array.isArray(val)) {
        safe[key] = val.filter((x): x is string => typeof x === 'string').slice(0, 8);
      }
    } else if (key === 'evolutionOutcomeByOption') {
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        const cleanMap: Record<string, string> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          if (typeof v === 'string' && STAGE2_CANONICAL_EVOLUTION[k]) {
            cleanMap[k] = v;
          }
        }
        safe[key] = cleanMap;
      }
    } else if (key === 'selectedFinalArrangement') {
      if (typeof val === 'string') {
        safe[key] = val;
      }
    } else if (key === 'activeStage') {
      if (val === 1 || val === 2 || val === 3) {
        safe[key] = val;
      }
    }
  }
  return safe;
}

export function sanitizeCheckpointDiscoveredIds(
  wingId: number,
  levelNumber: number,
  rawIds: unknown
): string[] {
  if (!Array.isArray(rawIds)) return [];
  const filtered = rawIds.filter(
    (id): id is string =>
      typeof id === 'string' &&
      !id.includes(':verified') &&
      !id.startsWith('ev-v0') &&
      id !== V02_VERIFIED_EVIDENCE_TOKEN
  );
  if (wingId === 5 && levelNumber === 2) {
    return filtered.filter((id) => ALLOWED_V02_DISCOVERED_HOTSPOT_IDS.has(id));
  }
  return filtered;
}

export function stripReservedFieldsFromGenericDraft(
  rawDraft: unknown
): Record<string, unknown> {
  if (!rawDraft || typeof rawDraft !== 'object' || Array.isArray(rawDraft)) {
    return {};
  }
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rawDraft as Record<string, unknown>)) {
    if (!RESERVED_AUTHORITATIVE_KEYS.has(k)) {
      clean[k] = v;
    }
  }
  return clean;
}

export function validateVelvetRabbitStageSubmission(
  submission: Extract<ChamberSubmissionPayload, { mechanic: 'velvet-rabbit-gallery' }>
): PuzzleValidationOutcome {
  if (submission.stage === 1) {
    const order = Array.isArray(submission.chronologyOrder)
      ? submission.chronologyOrder
      : [];
    if (order.length !== STAGE1_CANONICAL_CHRONOLOGY.length) {
      return {
        correct: false,
        feedback:
          'Arrange all four dated memory cards along the gallery rail before verifying the chronology.',
      };
    }
    const matches = STAGE1_CANONICAL_CHRONOLOGY.every((expected, idx) => order[idx] === expected);
    if (!matches) {
      return {
        correct: false,
        feedback:
          'One or more dates are out of chronological sequence. Follow the verified timestamps from 9 August through 11 August into 12 August 2026.',
      };
    }
    return {
      correct: true,
      feedback:
        'Stage I Chronology verified on the server: 9 August boundary and respect -> 11 August identification -> evolving delivery plan -> 12 August collection.',
      insight:
        'Each stage from hesitation and mutual respect to comfort-first planning sits in its verified order.',
    };
  }

  if (submission.stage === 2) {
    const inspected = new Set(submission.inspectedOptionIds ?? []);
    const allOptions = Object.keys(STAGE2_CANONICAL_EVOLUTION);
    const missingInspection = allOptions.filter((id) => !inspected.has(id));
    if (missingInspection.length > 0) {
      return {
        correct: false,
        feedback:
          'Inspect all three 11 August 2026 proposals on the classroom floor plan before committing the delivery evolution.',
      };
    }

    const mapping = submission.evolutionOutcomeByOption ?? {};
    for (const optId of allOptions) {
      if (!mapping[optId]) {
        return {
          correct: false,
          feedback:
            'Assign each of the three proposals its historical role (Declined, Acceptable Earlier Possibility, or Final Agreed Arrangement).',
        };
      }
      if (mapping[optId] !== STAGE2_CANONICAL_EVOLUTION[optId]) {
        if (optId === 'opt-bag-keep') {
          return {
            correct: false,
            feedback:
              'Re-read the 22:08 message carefully: keeping the bunny in her bag was genuinely accepted as a possible option ("That’s better" / "You can keep it in my bag"), not an outright rejection.',
          };
        }
        return {
          correct: false,
          feedback:
            'Match each proposal to what actually happened on 11 August 2026: stage presentation was declined (21:57), bag placement was an acceptable possibility (22:08), and leaving it under her desk was agreed cleanly (22:21–22:22).',
        };
      }
    }

    if (submission.selectedFinalArrangement !== STAGE2_FINAL_ARRANGEMENT_ID) {
      return {
        correct: false,
        feedback:
          'Select the final arrangement confirmed at 22:21–22:22 to open the concealed classroom desk compartment.',
      };
    }

    return {
      correct: true,
      feedback:
        'Stage II Delivery Evolution verified on the server: stage presentation declined, bag placement honestly noted as an acceptable possibility, and leaving it under her desk confirmed as the final agreed arrangement.',
      insight:
        'Restraint and adaptability shaped the final plan so morning pickup would feel comfortable and unpressured.',
    };
  }

  if (submission.stage === 3) {
    const tiles = Array.isArray(submission.morningTileOrder) ? submission.morningTileOrder : [];
    if (tiles.length !== STAGE3_CANONICAL_MORNING_TILES.length) {
      return {
        correct: false,
        feedback:
          'Place all three 12 August 2026 engraved brass confirmation fragments into the rotating gallery lock.',
      };
    }
    const matches = STAGE3_CANONICAL_MORNING_TILES.every((expected, idx) => tiles[idx] === expected);
    if (!matches) {
      return {
        correct: false,
        feedback:
          'Align the three 12 August 2026 morning brass tiles strictly by timestamp: 09:48 desk notice -> 10:10 pickup confirmation -> 10:43 reflection.',
      };
    }

    return {
      correct: true,
      feedback: VELVET_RABBIT_ARCHIVAL_SEAL_CONFIRMATION,
      insight:
        'Archival evidence token ev-v02-velvet-token verified server-side. Curated closing exhibit narration stays unpublished awaiting Irfan approval.',
    };
  }

  return {
    correct: false,
    feedback: 'Invalid gallery stage specified.',
  };
}
