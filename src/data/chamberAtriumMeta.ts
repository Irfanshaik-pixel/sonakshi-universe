import type {
  ChamberServerState,
  ChamberWingState,
  ContentReadinessStatus,
  GameplayUnlockStatus,
  WingId,
} from './chamberStructure';
import { CHAMBER_AGREEMENT_FALLBACK } from './chamberAgreement';

export interface WingAtriumVisualMeta {
  wingId: WingId;
  roman: string;
  shortTitle: string;
  architecturalDomain: string;
  accentHex: string;
  glowHex: string;
  backdropGradient: string;
  chamberArtKey?: string;
  mapCoord: { x: number; y: number };
}

export const WING_ATRIUM_VISUALS: Record<WingId, WingAtriumVisualMeta> = {
  1: {
    wingId: 1,
    roman: 'I',
    shortTitle: 'Intelligence',
    architecturalDomain: 'Astrolabe & Logic Colonade',
    accentHex: '#E5C47E',
    glowHex: 'rgba(229, 196, 126, 0.35)',
    backdropGradient: 'from-[#2A1710] via-[#170A0D] to-[#090406]',
    chamberArtKey: '/api/media/chamber/level2Library',
    mapCoord: { x: 185, y: 265 },
  },
  2: {
    wingId: 2,
    roman: 'II',
    shortTitle: 'Loyalty',
    architecturalDomain: 'Vault of Quiet Oaths',
    accentHex: '#5EEAD4',
    glowHex: 'rgba(94, 234, 212, 0.28)',
    backdropGradient: 'from-[#0E2223] via-[#110C14] to-[#080407]',
    chamberArtKey: '/api/media/chamber/level1Study',
    mapCoord: { x: 315, y: 175 },
  },
  3: {
    wingId: 3,
    roman: 'III',
    shortTitle: 'Emotional IQ',
    architecturalDomain: 'Listening Glass Gallery',
    accentHex: '#F2B8C6',
    glowHex: 'rgba(242, 184, 198, 0.32)',
    backdropGradient: 'from-[#2C121D] via-[#16080E] to-[#090406]',
    chamberArtKey: '/api/media/chamber/level4Writing',
    mapCoord: { x: 645, y: 175 },
  },
  4: {
    wingId: 4,
    roman: 'IV',
    shortTitle: 'The Irfan Trials',
    architecturalDomain: "Architect's Private Balcony",
    accentHex: '#D4AF6A',
    glowHex: 'rgba(212, 175, 106, 0.36)',
    backdropGradient: 'from-[#281611] via-[#180A0D] to-[#0A0406]',
    chamberArtKey: '/api/media/chamber/level3Clockroom',
    mapCoord: { x: 775, y: 265 },
  },
  5: {
    wingId: 5,
    roman: 'V',
    shortTitle: 'Chronicle of Us',
    architecturalDomain: 'Obsidian Sanctum Doors',
    accentHex: '#F5D896',
    glowHex: 'rgba(245, 216, 150, 0.42)',
    backdropGradient: 'from-[#32101A] via-[#17060C] to-[#070204]',
    chamberArtKey: '/api/media/chamber/level5Vault',
    mapCoord: { x: 480, y: 255 },
  },
};

export function unlockStatusLabel(status: GameplayUnlockStatus): string {
  switch (status) {
    case 'completed':
      return 'Sealed & Completed';
    case 'in_progress':
      return 'In Progress';
    case 'available':
      return 'Available';
    default:
      return 'Locked';
  }
}

export function contentReadinessLabel(status: ContentReadinessStatus): string {
  switch (status) {
    case 'published':
      return 'Trials Published';
    case 'awaiting_owner_content':
      return 'Awaiting Irfan Approval';
    default:
      return 'Architectural Shell (Phase 3/4)';
  }
}

export function canEnterWingPortal(wing: ChamberWingState): boolean {
  return wing.unlockStatus !== 'locked';
}

export function shouldTriggerWingFiveCinematic(state: ChamberServerState): boolean {
  if (!state.backendConnected) return false;
  const firstFourEarned = state.wings
    .filter((w) => w.wingId >= 1 && w.wingId <= 4 && w.sealEarned)
    .length;
  const wing5 = state.wings.find((w) => w.wingId === 5);
  return (
    firstFourEarned === 4 &&
    Boolean(wing5) &&
    wing5!.unlockStatus !== 'locked' &&
    !wing5!.cinematicSeen
  );
}

export type DevPreviewScenario =
  | 'all-locked'
  | 'atrium-open'
  | 'four-seals-wing5'
  | 'five-seals-convergence'
  | 'inspect-all'
  | 'inspect-all-completed';

export const DEV_PREVIEW_SCENARIOS: ReadonlyArray<{
  id: DevPreviewScenario;
  label: string;
}> = [
  { id: 'all-locked', label: 'All Locked' },
  { id: 'atrium-open', label: 'Atrium Open' },
  { id: 'four-seals-wing5', label: '4 Seals · Wing V' },
  { id: 'five-seals-convergence', label: '5 Seals · Convergence' },
  { id: 'inspect-all', label: 'Inspect All · Open' },
  { id: 'inspect-all-completed', label: 'Inspect All · Completed' },
];

export function isDevPreviewScenario(
  value: string | null | undefined
): value is DevPreviewScenario {
  if (!import.meta.env.DEV || !value) return false;
  return (
    value === 'all-locked' ||
    value === 'atrium-open' ||
    value === 'four-seals-wing5' ||
    value === 'five-seals-convergence' ||
    value === 'inspect-all' ||
    value === 'inspect-all-completed'
  );
}

export function isDevInspectionAllScenario(
  value: string | null | undefined
): boolean {
  if (!import.meta.env.DEV) return false;
  return value === 'inspect-all' || value === 'inspect-all-completed';
}

/**
 * STRICTLY DEVELOPMENT-ONLY VISUAL PREVIEW FIXTURE.
 * Stripped cleanly when `import.meta.env.DEV` is false (production builds).
 * Never grants real access, never saves progression, and never fabricates answers.
 */
export function buildDevPreviewChamberState(
  scenario: DevPreviewScenario
): ChamberServerState | null {
  if (!import.meta.env.DEV) {
    return null;
  }

  const isInspectAll = scenario === 'inspect-all' || scenario === 'inspect-all-completed';
  const isInspectCompleted = scenario === 'inspect-all-completed';
  const isAllLocked = scenario === 'all-locked';

  const counts: Record<WingId, number> = { 1: 7, 2: 5, 3: 5, 4: 5, 5: 7 };
  const metadata: Array<{
    wingId: WingId;
    roman: string;
    slug: string;
    title: string;
    subtitle: string;
    sealName: string;
    readiness: ContentReadinessStatus;
    titles: string[];
  }> = [
    {
      wingId: 1,
      roman: 'I',
      slug: 'intelligence',
      title: 'Wing I — The Intelligence Trials',
      subtitle:
        'IQ, logical reasoning, pattern recognition, spatial intelligence, problem-solving, observation, and complex reasoning.',
      sealName: 'Seal of Lucid Logic',
      readiness: 'published',
      titles: [
        'The Deductive Scale',
        'Matrix of Nine',
        'The Astrolabe Vault',
        'Echoes in Obsidian',
        "The Clockmaker's Circuit",
        'The Polyalphabetic Seal',
        "The Architect's Gambit",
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
      readiness: 'published',
      titles: [
        'The Unposted Confidence',
        'Two Versions of the Truth',
        'The Sealed Folio',
        'When Nobody Is Watching',
        'The Unbroken Anchor',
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
      readiness: 'published',
      titles: [
        'Beneath the Quiet Surface',
        'Through Another Lens',
        'The Words Between',
        'Reading the Room',
        'The Balanced Heart',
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
      readiness: 'published',
      titles: [
        'The Past',
        'The Making',
        'The Person',
        'The Ambition',
        'The Future',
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
      readiness: 'awaiting_owner_content',
      titles: [
        'Six Hours in the Dark',
        'The Velvet Rabbit',
        'Stitched in Leather',
        'Before It Had a Name',
        "The Witnesses' Archive",
        'Chronicle Fragment VI',
        'The Final Fragment',
      ],
    },
  ];

  const wings: ChamberWingState[] = metadata.map((m) => {
    const levelCount = counts[m.wingId] as 5 | 7;
    const isCompleted =
      isInspectCompleted ||
      (scenario === 'four-seals-wing5' && m.wingId <= 4) ||
      scenario === 'five-seals-convergence';
    const isWing5Open =
      m.wingId === 5 &&
      (isInspectAll ||
        scenario === 'four-seals-wing5' ||
        scenario === 'five-seals-convergence');

    const unlockStatus: GameplayUnlockStatus = isAllLocked
      ? 'locked'
      : isInspectCompleted
        ? 'completed'
        : isInspectAll
          ? 'available'
          : m.wingId <= 4
            ? isCompleted
              ? 'completed'
              : m.wingId === 1
                ? 'in_progress'
                : 'available'
            : isCompleted
              ? 'completed'
              : isWing5Open
                ? 'available'
                : 'locked';

    return {
      wingId: m.wingId,
      roman: m.roman,
      slug: m.slug,
      title: m.title,
      subtitle: m.subtitle,
      sealName: m.sealName,
      levelCount,
      completedLevelsCount: isCompleted
        ? levelCount
        : m.wingId === 1 && scenario === 'atrium-open'
          ? 2
          : 0,
      unlockStatus,
      contentReadiness: m.readiness,
      sealEarned: isCompleted,
      sealEarnedAt: isCompleted ? new Date().toISOString() : null,
      cinematicSeen: false,
      levels: Array.from({ length: levelCount }, (_, idx) => {
        const levelNumber = idx + 1;
        const lvlCompleted =
          isCompleted ||
          (m.wingId === 1 && scenario === 'atrium-open' && levelNumber <= 2);
        const lvlAvailable =
          !isAllLocked &&
          (isInspectAll ||
            (unlockStatus !== 'locked' &&
              (lvlCompleted ||
                m.wingId === 4 ||
                isWing5Open ||
                levelNumber === 1 ||
                (m.wingId === 1 && scenario === 'atrium-open' && levelNumber === 3))));
        return {
          wingId: m.wingId,
          levelNumber,
          code: `${m.roman}-0${levelNumber}`,
          title: m.titles[idx] ?? `Trial ${m.roman}-${levelNumber}`,
          mechanicTag: m.wingId === 5 && levelNumber === 5 ? 'witnesses-archive' : 'trial-slot',
          unlockStatus: lvlCompleted ? 'completed' : lvlAvailable ? 'available' : 'locked',
          contentReadiness: m.readiness,
          attemptsCount: 0,
          cooldownRemainingSeconds: 0,
          solvedAt: lvlCompleted ? new Date().toISOString() : null,
        };
      }),
    };
  });

  const sealsEarnedCount = wings.filter((w) => w.sealEarned).length;

  return {
    backendConfigured: false,
    backendConnected: false,
    profileInitialized: false,
    totalMainLevels: 29,
    levelDistribution: [7, 5, 5, 5, 7],
    sealsEarnedCount,
    agreement: {
      ...CHAMBER_AGREEMENT_FALLBACK,
      accepted: true,
    },
    wings,
    convergenceHall: {
      unlockStatus:
        isInspectCompleted
          ? 'completed'
          : isInspectAll || scenario === 'five-seals-convergence'
            ? 'available'
            : 'locked',
      contentReadiness: 'awaiting_owner_content',
    },
    finalChamber: {
      unlockStatus: isInspectCompleted
        ? 'completed'
        : isInspectAll
          ? 'available'
          : 'locked',
      contentReadiness: 'awaiting_owner_content',
    },
    unavailableReason:
      'Development visual preview active (non-authoritative; Render PostgreSQL not provisioned).',
  };
}
