import type {
  ChamberSubmissionPayload,
  PuzzleValidationOutcome,
  VelvetRabbitStageProgress,
} from '../../shared/chamber/puzzleTypes';
import { validateChamberSubmission } from '../../shared/chamber/puzzleEvaluators';
import type { WingId } from '../data/chamberStructure';

/**
 * STRICTLY IN-MEMORY DEVELOPMENT SIMULATION STORE.
 * Never persists to browser storage, IndexedDB, or disk JSON.
 * Stripped completely when `import.meta.env.DEV` is false.
 */
interface DevLevelRuntime {
  solved: boolean;
  attempts: number;
  draftState: Record<string, unknown>;
  discoveredIds: string[];
  hintsRevealed: number;
  relicValue?: string;
  v02Progress?: VelvetRabbitStageProgress;
}

const memoryRuntimeMap = new Map<string, DevLevelRuntime>();

function keyFor(wingId: WingId, levelNumber: number): string {
  return `${wingId}-${levelNumber}`;
}

export function getDevSimLevelRuntime(wingId: WingId, levelNumber: number): DevLevelRuntime | null {
  if (!import.meta.env.DEV) return null;
  const k = keyFor(wingId, levelNumber);
  if (!memoryRuntimeMap.has(k)) {
    memoryRuntimeMap.set(k, {
      solved: false,
      attempts: 0,
      draftState: {},
      discoveredIds: [],
      hintsRevealed: 0,
    });
  }
  return memoryRuntimeMap.get(k)!;
}

export function updateDevSimCheckpoint(
  wingId: WingId,
  levelNumber: number,
  draftState: Record<string, unknown>,
  discoveredIds: string[]
): void {
  if (!import.meta.env.DEV) return;
  const cur = getDevSimLevelRuntime(wingId, levelNumber);
  if (!cur) return;
  cur.draftState = draftState;
  cur.discoveredIds = discoveredIds;
}

export function recordDevSimHint(wingId: WingId, levelNumber: number, count: number): void {
  if (!import.meta.env.DEV) return;
  const cur = getDevSimLevelRuntime(wingId, levelNumber);
  if (!cur) return;
  cur.hintsRevealed = Math.max(cur.hintsRevealed, count);
}

export function getDevSimWingOneRelics(): Record<string, string> {
  if (!import.meta.env.DEV) return {};
  const out: Record<string, string> = {};
  for (let lvl = 1; lvl <= 6; lvl++) {
    const rt = memoryRuntimeMap.get(keyFor(1, lvl));
    if (rt?.relicValue) {
      out[String(lvl)] = rt.relicValue;
    }
  }
  return out;
}

export function getDevSimChronicleDiscoveredIds(): string[] {
  if (!import.meta.env.DEV) return [];
  const out = new Set<string>();
  for (let lvl = 1; lvl <= 7; lvl++) {
    const rt = memoryRuntimeMap.get(keyFor(5, lvl));
    for (const id of rt?.discoveredIds ?? []) {
      out.add(id);
    }
  }
  return Array.from(out);
}

export function runDevSimWitnessArchive(payload: {
  inspectedWitnessIds: string[];
  crossReferenceNotes: Record<string, unknown>;
  reconstructionStage: number;
  submission?: ChamberSubmissionPayload;
}): {
  ok: boolean;
  archiveEvaluation?: { archiveResolved: boolean; recoveredWord: string | null; feedback: string };
  error?: string;
} {
  if (!import.meta.env.DEV) {
    return { ok: false, error: 'Simulation disabled outside development.' };
  }
  const rt = getDevSimLevelRuntime(5, 5)!;
  rt.draftState = {
    inspectedWitnessIds: payload.inspectedWitnessIds,
    crossReferenceNotes: payload.crossReferenceNotes,
    reconstructionStage: payload.reconstructionStage,
  };
  if (payload.submission && payload.submission.mechanic === 'witnesses-archive') {
    const outcome = validateChamberSubmission(5, 5, payload.submission);
    if (outcome.correct && !rt.discoveredIds.includes('ev-v05-witness-cipher-keys:verified')) {
      rt.discoveredIds.push('ev-v05-witness-cipher-keys', 'ev-v05-witness-cipher-keys:verified');
    }
    return {
      ok: true,
      archiveEvaluation: {
        archiveResolved: outcome.correct,
        recoveredWord: outcome.correct ? 'KEYS' : null,
        feedback: outcome.feedback,
      },
    };
  }
  return { ok: true };
}

export function getDevSimV02Progress(): VelvetRabbitStageProgress {
  if (!import.meta.env.DEV) {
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
  const rt = getDevSimLevelRuntime(5, 2)!;
  if (!rt.v02Progress) {
    rt.v02Progress = {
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
  return rt.v02Progress;
}

export function runDevSimV02Submission(
  submission: Extract<ChamberSubmissionPayload, { mechanic: 'velvet-rabbit-gallery' }>
): PuzzleValidationOutcome & {
  stageVerified?: 1 | 2 | 3;
  v02StageProgress?: VelvetRabbitStageProgress;
} {
  if (!import.meta.env.DEV) {
    return {
      correct: false,
      feedback: 'Local simulation is disabled outside development mode.',
    };
  }
  const rt = getDevSimLevelRuntime(5, 2)!;
  const prog = getDevSimV02Progress();
  rt.attempts += 1;
  const nowIso = new Date().toISOString();

  if (submission.stage === 1) {
    const expected = ['vr-offer-boundary', 'vr-bunny-named', 'vr-plan-evolves', 'vr-morning-collected'];
    const ok =
      Array.isArray(submission.chronologyOrder) &&
      submission.chronologyOrder.length === 4 &&
      expected.every((id, i) => submission.chronologyOrder?.[i] === id);
    if (!ok) {
      return {
        correct: false,
        feedback: 'Check the verified dates across 9, 11, and 12 August 2026 before verifying Stage I.',
        v02StageProgress: prog,
      };
    }
    prog.stage1Completed = true;
    prog.stage1CompletedAt = prog.stage1CompletedAt ?? nowIso;
    return {
      correct: true,
      stageVerified: 1,
      feedback: 'DEV Sim · Stage I Chronology aligned.',
      v02StageProgress: { ...prog },
    };
  }

  if (submission.stage === 2) {
    if (!prog.stage1Completed) {
      return {
        correct: false,
        feedback: 'Stage I must be completed before Stage II.',
        v02StageProgress: prog,
      };
    }
    const map = submission.evolutionOutcomeByOption ?? {};
    const inspected = new Set(submission.inspectedOptionIds ?? []);
    const ok =
      inspected.size >= 3 &&
      map['opt-stage-public'] === 'declined' &&
      map['opt-bag-keep'] === 'acceptable-option' &&
      map['opt-desk-under'] === 'final-agreed' &&
      submission.selectedFinalArrangement === 'opt-desk-under';
    if (!ok) {
      return {
        correct: false,
        feedback:
          'Verify all 3 options accurately: stage presentation was declined, bag placement was an acceptable option, and leaving it under her desk was the final agreed plan.',
        v02StageProgress: prog,
      };
    }
    prog.stage2Completed = true;
    prog.stage2CompletedAt = prog.stage2CompletedAt ?? nowIso;
    return {
      correct: true,
      stageVerified: 2,
      feedback: 'DEV Sim · Stage II Delivery Evolution verified.',
      v02StageProgress: { ...prog },
    };
  }

  if (!prog.stage1Completed || !prog.stage2Completed) {
    return {
      correct: false,
      feedback: 'Stages I and II must both complete before Stage III.',
      v02StageProgress: prog,
    };
  }
  const expectedTiles = ['tile-bench-note', 'tile-saw-took', 'tile-so-cute'];
  const ok =
    Array.isArray(submission.morningTileOrder) &&
    submission.morningTileOrder.length === 3 &&
    expectedTiles.every((id, i) => submission.morningTileOrder?.[i] === id);
  if (!ok) {
    return {
      correct: false,
      feedback: 'Align 12 August 2026 fragments strictly by timestamp (09:48 -> 10:10 -> 10:43).',
      v02StageProgress: prog,
    };
  }
  prog.stage3Completed = true;
  prog.stage3CompletedAt = prog.stage3CompletedAt ?? nowIso;
  prog.verifiedTokenIssued = true;
  rt.solved = true;
  if (!rt.discoveredIds.includes('ev-v02-velvet-token:verified')) {
    rt.discoveredIds.push('ev-v02-velvet-token', 'ev-v02-velvet-token:verified');
  }
  return {
    correct: true,
    stageVerified: 3,
    feedback:
      'DEV Sim · Stages I–III verified cleanly (in-memory only; never simulates persistent PostgreSQL approval or unlocks sibling Wing V levels).',
    v02StageProgress: { ...prog },
  };
}

export function runDevSimSubmission(
  wingId: WingId,
  levelNumber: number,
  submission: ChamberSubmissionPayload
): PuzzleValidationOutcome {
  if (!import.meta.env.DEV) {
    return {
      correct: false,
      feedback: 'Local simulation is disabled outside development mode.',
    };
  }
  const cur = getDevSimLevelRuntime(wingId, levelNumber)!;
  cur.attempts += 1;

  const outcome = validateChamberSubmission(wingId, levelNumber, submission);
  if (outcome.correct) {
    cur.solved = true;
    if (outcome.grantedRelic) {
      cur.relicValue = outcome.grantedRelic.value;
    }
  }
  return outcome;
}

export function isDevSimLevelAccessible(
  wingId: WingId,
  levelNumber: number,
  previewScenario?: string | null
): boolean {
  if (!import.meta.env.DEV) return false;
  if (previewScenario === 'all-locked') return false;
  if (previewScenario === 'inspect-all' || previewScenario === 'inspect-all-completed') {
    return true;
  }
  if (wingId === 5) {
    return previewScenario === 'four-seals-wing5' || previewScenario === 'five-seals-convergence';
  }
  if (wingId === 4) return true;  // Wing IV structural frames are accessible from Atrium
  if (levelNumber === 1) return true;
  const prev = memoryRuntimeMap.get(keyFor(wingId, levelNumber - 1));
  if (wingId === 1 && levelNumber <= 3) return true;
  return Boolean(prev?.solved);
}
