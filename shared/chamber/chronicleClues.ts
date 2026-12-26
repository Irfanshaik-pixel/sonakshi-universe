import {
  PUZZLE_01_CLUES,
  PUZZLE_01_CORRECT_ORDER,
  PUZZLE_01_WITNESSES,
  validatePuzzle01,
} from '../../src/data/levelOnePuzzles.ts';
import type {
  ChronicleClueCompletionStatus,
  ChronicleClueNode,
  WitnessCrossRefRelation,
} from './puzzleTypes.ts';

/**
 * Re-exported verbatim from the retired Level 1 Witnesses Case without altering names,
 * crimson wax marks, hidden letters (K, E, Y, S), epigraphs, or clues.
 */
export const CHRONICLE_ORIGINAL_WITNESSES = PUZZLE_01_WITNESSES;
export const CHRONICLE_ORIGINAL_WITNESS_CLUES = PUZZLE_01_CLUES;
export const CHRONICLE_ORIGINAL_WITNESS_ORDER = PUZZLE_01_CORRECT_ORDER;
export const validateOriginalWitnessDrawerOrder = validatePuzzle01;

/**
 * Structured cross-reference constraints derived directly from the 4 verbatim clues
 * for interactive side-by-side witness comparison & relation tracing in V-05.
 */
export const WITNESS_CROSS_REFERENCE_RELATIONS: WitnessCrossRefRelation[] = [
  {
    id: 'rel-snigdha-not-3',
    clueNumber: 1,
    sourceWitness: 'snigdha',
    relationType: 'excludes-position',
    clueText: PUZZLE_01_CLUES[0],
  },
  {
    id: 'rel-snigdha-before-sheersh',
    clueNumber: 2,
    sourceWitness: 'snigdha',
    targetWitness: 'sheersh',
    relationType: 'precedes',
    clueText: PUZZLE_01_CLUES[1],
  },
  {
    id: 'rel-eva-imm-oggy',
    clueNumber: 3,
    sourceWitness: 'eva',
    targetWitness: 'oggy',
    relationType: 'immediately-precedes',
    clueText: PUZZLE_01_CLUES[2],
  },
  {
    id: 'rel-oggy-before-sheersh',
    clueNumber: 4,
    sourceWitness: 'oggy',
    targetWitness: 'sheersh',
    relationType: 'precedes',
    clueText: PUZZLE_01_CLUES[3],
  },
];

/**
 * Interconnected Chronicle Clue Dependency Graph (V-01 through V-07).
 * Every upstream clue carries explicit `evidenceId`, `parentLevelId`, `sourceReference`,
 * `discoveryCondition`, `visibilityCondition`, `dependencies`, and `crossLevelConnections`.
 * Earlier Chronicle clues unlock downstream linkages culminating in V-07 (The Final Fragment).
 */
export const CHRONICLE_CLUE_GRAPH: ChronicleClueNode[] = [
  {
    evidenceId: 'ev-v01-midnight-thread',
    parentLevelId: 'wing-5-level-1',
    levelNumber: 1,
    title: 'Midnight Ledger Key Fragment',
    sourceReference: 'V-01 · Six Hours in the Dark (Midnight Conversation Archive)',
    category: 'owner-content-slot',
    discoveryCondition: 'Verify Irfan-approved Midnight Conversation Archive reconstruction in V-01.',
    visibilityCondition: 'Visible after Wing V server-unlock (4 preceding Seals earned).',
    dependencies: [],
    crossLevelConnections: ['wing-5-level-4', 'wing-5-level-7'],
    completionStatus: 'available',
  },
  {
    evidenceId: 'ev-v02-velvet-token',
    parentLevelId: 'wing-5-level-2',
    levelNumber: 2,
    title: 'Velvet Vitrine Seal Fragment',
    sourceReference: 'V-02 · The Velvet Rabbit (Forgotten Gift Gallery)',
    category: 'owner-content-slot',
    discoveryCondition: 'Complete server-verified Stages I–III inside V-02 (Chronology, Delivery Evolution, and Morning Confirmation).',
    visibilityCondition: 'Updates V-02 status and Chronicle Evidence Web relationships without unlocking V-03 or V-07.',
    dependencies: ['ev-v01-midnight-thread'],
    crossLevelConnections: ['wing-5-level-3', 'wing-5-level-7'],
    completionStatus: 'available',
  },
  {
    evidenceId: 'ev-v03-leather-stitch',
    parentLevelId: 'wing-5-level-3',
    levelNumber: 3,
    title: 'Stitched Folio Margin Mark',
    sourceReference: 'V-03 · Stitched in Leather (Memory Craft Atelier)',
    category: 'owner-content-slot',
    discoveryCondition: 'Complete atelier binding sequence & material inspection in V-03.',
    visibilityCondition: 'Reveals downstream craft thread linking V-02 gift memory to V-07.',
    dependencies: ['ev-v02-velvet-token'],
    crossLevelConnections: ['wing-5-level-7'],
    completionStatus: 'available',
  },
  {
    evidenceId: 'ev-v04-unspoken-turn',
    parentLevelId: 'wing-5-level-4',
    levelNumber: 4,
    title: 'Turning-Point Chronology Shard',
    sourceReference: 'V-04 · Before It Had a Name (Turning Point Chamber)',
    category: 'owner-content-slot',
    discoveryCondition: 'Reconstruct verified turning-point dialogue chronology in V-04.',
    visibilityCondition: 'References V-01 Midnight Archive context; feeds V-07 Synthesis Lock.',
    dependencies: ['ev-v01-midnight-thread'],
    crossLevelConnections: ['wing-5-level-6', 'wing-5-level-7'],
    completionStatus: 'available',
  },
  {
    evidenceId: 'ev-v05-witness-cipher-keys',
    parentLevelId: 'wing-5-level-5',
    levelNumber: 5,
    title: 'Recovered Archive Word: KEYS',
    sourceReference: "V-05 · The Witnesses' Archive (PUZZLE_01_WITNESSES · Snigdha, Eva, Oggy, Sheersh)",
    category: 'original-witness-material',
    discoveryCondition:
      'Inspect all four witness dossiers, align cross-reference clues, and unseal Drawers 1–4 in canonical order.',
    visibilityCondition:
      'Original approved archival cipher recoverable inside V-05; final owner story lock awaits Irfan copy.',
    dependencies: [],
    crossLevelConnections: ['wing-5-level-6', 'wing-5-level-7'],
    completionStatus: 'available',
  },
  {
    evidenceId: 'ev-v06-chronicle-shard',
    parentLevelId: 'wing-5-level-6',
    levelNumber: 6,
    title: 'Chronicle Fragment VI Conduit',
    sourceReference: 'V-06 · Chronicle Fragment VI',
    category: 'owner-content-slot',
    discoveryCondition:
      'Resolve the reserved Fragment VI mechanism referencing V-04 and V-05 once owner content is published.',
    visibilityCondition: 'Bridges V-04 and V-05 discoveries into V-07 Final Fragment.',
    dependencies: ['ev-v04-unspoken-turn', 'ev-v05-witness-cipher-keys'],
    crossLevelConnections: ['wing-5-level-7'],
    completionStatus: 'available',
  },
  {
    evidenceId: 'ev-v07-master-synthesis',
    parentLevelId: 'wing-5-level-7',
    levelNumber: 7,
    title: 'The Final Fragment Synthesis Seal',
    sourceReference: 'V-07 · The Final Fragment (Sanctum Synthesis Lock)',
    category: 'owner-content-slot',
    discoveryCondition:
      'Connect verified clues from V-01 through V-06 and resolve Irfan’s approved final Chronicle synthesis.',
    visibilityCondition:
      'Synthesis slots inspectable when Wing V unlocks; Seal completion requires all verified fragments.',
    dependencies: [
      'ev-v01-midnight-thread',
      'ev-v02-velvet-token',
      'ev-v03-leather-stitch',
      'ev-v04-unspoken-turn',
      'ev-v05-witness-cipher-keys',
      'ev-v06-chronicle-shard',
    ],
    crossLevelConnections: [],
    completionStatus: 'available',
  },
];

export interface ResolvedChronicleClueNode extends ChronicleClueNode {
  effectiveStatus: ChronicleClueCompletionStatus;
  upstreamSatisfiedCount: number;
  upstreamTotalCount: number;
}

/**
 * Evaluates live Chronicle clue state across V-01..V-07 from verified level completion
 * and discovered evidence IDs without fabricating unreleased owner answers.
 */
export function resolveChronicleClueStates(opts: {
  wingFiveUnlocked: boolean;
  completedLevelNumbers: number[];
  discoveredEvidenceIds: string[];
}): ResolvedChronicleClueNode[] {
  const completedSet = new Set(opts.completedLevelNumbers);
  const discoveredSet = new Set(opts.discoveredEvidenceIds);

  const rawVerified = new Map<string, boolean>();
  for (const node of CHRONICLE_CLUE_GRAPH) {
    const isVerified =
      completedSet.has(node.levelNumber) || discoveredSet.has(`${node.evidenceId}:verified`);
    rawVerified.set(node.evidenceId, isVerified);
  }

  return CHRONICLE_CLUE_GRAPH.map((node) => {
    const upstreamSatisfiedCount = node.dependencies.filter((depId) => rawVerified.get(depId)).length;
    const upstreamTotalCount = node.dependencies.length;

    let effectiveStatus: ChronicleClueCompletionStatus = 'locked';
    if (opts.wingFiveUnlocked) {
      if (rawVerified.get(node.evidenceId)) {
        effectiveStatus = 'verified';
      } else if (discoveredSet.has(node.evidenceId)) {
        effectiveStatus = 'discovered';
      } else if (upstreamSatisfiedCount === upstreamTotalCount) {
        effectiveStatus = 'available';
      } else {
        effectiveStatus = 'locked';
      }
    }

    return {
      ...node,
      effectiveStatus,
      upstreamSatisfiedCount,
      upstreamTotalCount,
    };
  });
}
