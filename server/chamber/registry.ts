import type { ChamberWingDescriptor, WingId } from './types.ts';

/**
 * Authoritative 5-Wing / 29-Level Registry (7 + 5 + 5 + 5 + 7 = 29).
 * Canonical private answers for Wings IV and V NEVER live here or in client assets;
 * this registry separates progression unlock status from owner content readiness.
 */
export const CHAMBER_LEVEL_DISTRIBUTION: [7, 5, 5, 5, 7] = [7, 5, 5, 5, 7];
export const TOTAL_MAIN_LEVELS = 29 as const;

export const CHAMBER_WINGS_REGISTRY: ChamberWingDescriptor[] = [
  {
    wingId: 1,
    roman: 'I',
    slug: 'intelligence',
    title: 'Wing I — The Intelligence Trials',
    subtitle:
      'IQ, logical reasoning, pattern recognition, spatial intelligence, problem-solving, observation, and complex reasoning.',
    sealName: 'Seal of Lucid Logic',
    levelCount: 7,
    contentReadiness: 'published',
    levels: [
      { wingId: 1, levelNumber: 1, code: 'I-01', title: 'The Deductive Scale', mechanicTag: 'logical-deduction', contentReadiness: 'published' },
      { wingId: 1, levelNumber: 2, code: 'I-02', title: 'Matrix of Nine', mechanicTag: 'pattern-recognition', contentReadiness: 'published' },
      { wingId: 1, levelNumber: 3, code: 'I-03', title: 'The Astrolabe Vault', mechanicTag: 'spatial-geometry', contentReadiness: 'published' },
      { wingId: 1, levelNumber: 4, code: 'I-04', title: 'Echoes in Obsidian', mechanicTag: 'memory-observation', contentReadiness: 'published' },
      { wingId: 1, levelNumber: 5, code: 'I-05', title: "The Clockmaker's Circuit", mechanicTag: 'problem-solving', contentReadiness: 'published' },
      { wingId: 1, levelNumber: 6, code: 'I-06', title: 'The Polyalphabetic Seal', mechanicTag: 'cryptographic-perception', contentReadiness: 'published' },
      { wingId: 1, levelNumber: 7, code: 'I-07', title: "The Architect's Gambit", mechanicTag: 'complex-reasoning', contentReadiness: 'published' },
    ],
  },
  {
    wingId: 2,
    roman: 'II',
    slug: 'loyalty',
    title: 'Wing II — The Loyalty Trials',
    subtitle:
      'Thoughtful scenario reflections on trust, honesty, loyalty, privacy, boundaries, and reliability.',
    sealName: 'Seal of Quiet Trust',
    levelCount: 5,
    contentReadiness: 'published',
    levels: [
      { wingId: 2, levelNumber: 1, code: 'II-01', title: 'The Unposted Confidence', mechanicTag: 'trust-discretion', contentReadiness: 'published' },
      { wingId: 2, levelNumber: 2, code: 'II-02', title: 'Two Versions of the Truth', mechanicTag: 'honesty-nuance', contentReadiness: 'published' },
      { wingId: 2, levelNumber: 3, code: 'II-03', title: 'The Sealed Folio', mechanicTag: 'privacy-boundaries', contentReadiness: 'published' },
      { wingId: 2, levelNumber: 4, code: 'II-04', title: 'When Nobody Is Watching', mechanicTag: 'steadfast-loyalty', contentReadiness: 'published' },
      { wingId: 2, levelNumber: 5, code: 'II-05', title: 'The Unbroken Anchor', mechanicTag: 'reliability-judgment', contentReadiness: 'published' },
    ],
  },
  {
    wingId: 3,
    roman: 'III',
    slug: 'emotional-intelligence',
    title: 'Wing III — The Emotional Intelligence Trials',
    subtitle:
      'Empathy, communication, perspective-taking, emotional awareness, situational understanding, and thoughtful decision-making.',
    sealName: 'Seal of Listening Glass',
    levelCount: 5,
    contentReadiness: 'published',
    levels: [
      { wingId: 3, levelNumber: 1, code: 'III-01', title: 'Beneath the Quiet Surface', mechanicTag: 'emotional-awareness', contentReadiness: 'published' },
      { wingId: 3, levelNumber: 2, code: 'III-02', title: 'Through Another Lens', mechanicTag: 'perspective-taking', contentReadiness: 'published' },
      { wingId: 3, levelNumber: 3, code: 'III-03', title: 'The Words Between', mechanicTag: 'compassionate-communication', contentReadiness: 'published' },
      { wingId: 3, levelNumber: 4, code: 'III-04', title: 'Reading the Room', mechanicTag: 'situational-empathy', contentReadiness: 'published' },
      { wingId: 3, levelNumber: 5, code: 'III-05', title: 'The Balanced Heart', mechanicTag: 'thoughtful-decision', contentReadiness: 'published' },
    ],
  },
  {
    wingId: 4,
    roman: 'IV',
    slug: 'irfan',
    title: 'Wing IV — The Irfan Trials',
    subtitle:
      'One hundred typed questions across five chapters. No hints, no partial reveals, and only 100/100 earns the Seal of the Architect.',
    sealName: 'Seal of the Architect',
    levelCount: 5,
    contentReadiness: 'published',
    levels: [
      { wingId: 4, levelNumber: 1, code: 'IV-01', title: 'The Past', mechanicTag: 'irfan-exam', contentReadiness: 'published' },
      { wingId: 4, levelNumber: 2, code: 'IV-02', title: 'The Making', mechanicTag: 'irfan-exam', contentReadiness: 'published' },
      { wingId: 4, levelNumber: 3, code: 'IV-03', title: 'The Person', mechanicTag: 'irfan-exam', contentReadiness: 'published' },
      { wingId: 4, levelNumber: 4, code: 'IV-04', title: 'The Ambition', mechanicTag: 'irfan-exam', contentReadiness: 'published' },
      { wingId: 4, levelNumber: 5, code: 'IV-05', title: 'The Future', mechanicTag: 'irfan-exam', contentReadiness: 'published' },
    ],
  },
  {
    wingId: 5,
    roman: 'V',
    slug: 'chronicle',
    title: 'Wing V — The Chronicle of Us',
    subtitle:
      'The hardest wing: shared memories, meaningful conversations, events, locations, private jokes, and The Witnesses Archive.',
    sealName: 'Seal of the Chronicle',
    levelCount: 7,
    contentReadiness: 'awaiting_owner_content',
    levels: [
      { wingId: 5, levelNumber: 1, code: 'V-01', title: 'Six Hours in the Dark', mechanicTag: 'midnight-conversation-archive', contentReadiness: 'awaiting_owner_content' },
      { wingId: 5, levelNumber: 2, code: 'V-02', title: 'The Velvet Rabbit', mechanicTag: 'forgotten-gift-gallery', contentReadiness: 'awaiting_owner_content' },
      { wingId: 5, levelNumber: 3, code: 'V-03', title: 'Stitched in Leather', mechanicTag: 'memory-craft-atelier', contentReadiness: 'awaiting_owner_content' },
      { wingId: 5, levelNumber: 4, code: 'V-04', title: 'Before It Had a Name', mechanicTag: 'turning-point-chamber', contentReadiness: 'awaiting_owner_content' },
      { wingId: 5, levelNumber: 5, code: 'V-05', title: "The Witnesses' Archive", mechanicTag: 'witnesses-archive', contentReadiness: 'awaiting_owner_content' },
      { wingId: 5, levelNumber: 6, code: 'V-06', title: 'Chronicle Fragment VI', mechanicTag: 'chronicle-fragment-vi', contentReadiness: 'awaiting_owner_content' },
      { wingId: 5, levelNumber: 7, code: 'V-07', title: 'The Final Fragment', mechanicTag: 'chronicle-synthesis', contentReadiness: 'awaiting_owner_content' },
    ],
  },
];

export function getWingDescriptor(wingId: WingId): ChamberWingDescriptor | undefined {
  return CHAMBER_WINGS_REGISTRY.find((w) => w.wingId === wingId);
}

export function getLevelDescriptor(wingId: WingId, levelNumber: number) {
  return getWingDescriptor(wingId)?.levels.find((l) => l.levelNumber === levelNumber);
}
