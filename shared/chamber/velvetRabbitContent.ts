import type { VelvetRabbitDeliveryOutcome } from './puzzleTypes.ts';

/**
 * Public archival material for Wing V — Level 2 (The Velvet Rabbit: The Forgotten Gift Gallery).
 *
 * Strictly embeds ONLY the approved V-02 WhatsApp excerpts with verified speakers, dates,
 * timestamps, wording, and punctuation preserved verbatim.
 *
 * SECURITY BOUNDARY:
 * Canonical stage answers, card ordering, and winning classifications are NEVER placed in this
 * shared module and remain strictly server-side inside `server/chamber/velvetRabbitVerifier.ts`.
 */

export interface VelvetRabbitExcerptLine {
  dateLabel: string;
  timestamp: string;
  sourceSpeaker: 'Shaik irfan' | 'Golden Eyes 👀';
  verifiedIdentity: 'Irfan' | 'Sonakshi';
  quote: string;
  contextNote?: string;
}

export interface VelvetRabbitChronologyCard {
  id: string;
  exhibitTitle: string;
  dateHeading: string;
  summary: string;
  excerpts: VelvetRabbitExcerptLine[];
}

export interface VelvetRabbitDeliveryProposal {
  id: string;
  title: string;
  timestampLabel: string;
  architecturalTag: string;
  summary: string;
  supportingExcerpts: VelvetRabbitExcerptLine[];
}

export interface VelvetRabbitMorningTile {
  id: string;
  dateLabel: string;
  timestamp: string;
  sourceSpeaker: 'Shaik irfan' | 'Golden Eyes 👀';
  verifiedIdentity: 'Irfan' | 'Sonakshi';
  quote: string;
  slotCue: string;
}

/**
 * Intentionally non-chronological initial presentation order so the interface never reveals
 * the canonical Stage 1 sequence before server verification.
 */
export const VELVET_RABBIT_STAGE1_CARDS: readonly VelvetRabbitChronologyCard[] = [
  {
    id: 'vr-plan-evolves',
    exhibitTitle: 'Changing Arrangements',
    dateHeading: '11 August 2026',
    summary:
      'A playful public suggestion is set aside, keeping it inside her bag is considered as a viable option, and leaving it discreetly under her desk becomes the agreed plan.',
    excerpts: [
      {
        dateLabel: '11 August 2026',
        timestamp: '21:57',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"Noooo" / "Don’t do it"',
        contextNote: 'Response to the public stage presentation idea',
      },
      {
        dateLabel: '11 August 2026',
        timestamp: '22:08',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote:
          '"That’s better" / "You can keep it in my bag" / "If possible ?" / "Otherwise just give to me directly"',
      },
      {
        dateLabel: '11 August 2026',
        timestamp: '22:21',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"Or leaving it under ur desk" / "I will take it from there"',
      },
      {
        dateLabel: '11 August 2026',
        timestamp: '22:22',
        sourceSpeaker: 'Shaik irfan',
        verifiedIdentity: 'Irfan',
        quote: '"Ok I will leave it Under Your Desk"',
      },
    ],
  },
  {
    id: 'vr-offer-boundary',
    exhibitTitle: 'The First Offer & Boundary',
    dateHeading: '9 August 2026',
    summary:
      'Irfan mentions having bought something; Sonakshi shares that she already values someone in her life, offers friendship, declines accepting it at first, and Irfan respects her boundary.',
    excerpts: [
      {
        dateLabel: '9 August 2026',
        timestamp: '22:10',
        sourceSpeaker: 'Shaik irfan',
        verifiedIdentity: 'Irfan',
        quote: '"I bought something For youu"',
      },
      {
        dateLabel: '9 August 2026',
        timestamp: '22:53',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"i already have someone in my life… I don’t want to hurt them, i value him a lot…"',
      },
      {
        dateLabel: '9 August 2026',
        timestamp: '22:53',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"We can be friends Irfan for sure.."',
      },
      {
        dateLabel: '9 August 2026',
        timestamp: '23:06',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"I respect you Irfan but I don’t think i will be able to take it.."',
      },
      {
        dateLabel: '9 August 2026',
        timestamp: '23:07',
        sourceSpeaker: 'Shaik irfan',
        verifiedIdentity: 'Irfan',
        quote: '"See I respect That if you don\'t Want it I will Not"',
      },
    ],
  },
  {
    id: 'vr-morning-collected',
    exhibitTitle: 'The Next Morning Confirmation',
    dateHeading: '12 August 2026',
    summary:
      'Irfan lets her know it is under her bench; Sonakshi finds and takes it, shares her delight, and remarks it was the first time she received a gift so cute.',
    excerpts: [
      {
        dateLabel: '12 August 2026',
        timestamp: '09:48',
        sourceSpeaker: 'Shaik irfan',
        verifiedIdentity: 'Irfan',
        quote: '"It\'s under your bench take it..."',
      },
      {
        dateLabel: '12 August 2026',
        timestamp: '10:10',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"Yeah I saw it, took it"',
      },
      {
        dateLabel: '12 August 2026',
        timestamp: '10:10',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"It’s very cute 💯💯💯"',
      },
      {
        dateLabel: '12 August 2026',
        timestamp: '10:43',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"For the first time I received a gift so cute"',
      },
    ],
  },
  {
    id: 'vr-bunny-named',
    exhibitTitle: 'The Gift Is Named',
    dateHeading: '11 August 2026',
    summary:
      'When asked about the toy he bought, Sonakshi recognizes it as the bunny toy and agrees she can receive it the following day.',
    excerpts: [
      {
        dateLabel: '11 August 2026',
        timestamp: '21:28',
        sourceSpeaker: 'Shaik irfan',
        verifiedIdentity: 'Irfan',
        quote: '"The toy i bought"',
      },
      {
        dateLabel: '11 August 2026',
        timestamp: '21:28',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"Bunny one ?"',
      },
      {
        dateLabel: '11 August 2026',
        timestamp: '21:30',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"Okay fine give it to me tomorrow?"',
      },
    ],
  },
];

export const VELVET_RABBIT_DELIVERY_OUTCOME_OPTIONS: readonly {
  value: VelvetRabbitDeliveryOutcome;
  label: string;
  helper: string;
}[] = [
  {
    value: 'declined',
    label: 'Declined',
    helper: 'Rejected as uncomfortable.',
  },
  {
    value: 'acceptable-option',
    label: 'Acceptable Earlier Possibility',
    helper: 'Genuinely discussed as workable before a simpler spot was agreed.',
  },
  {
    value: 'final-agreed',
    label: 'Final Agreed Arrangement',
    helper: 'Confirmed by both as the closing handoff location.',
  },
];

/**
 * Intentionally ordered non-linearly so players inspect and classify each option from the chat
 * record rather than clicking the bottom-most row blindly.
 */
export const VELVET_RABBIT_STAGE2_PROPOSALS: readonly VelvetRabbitDeliveryProposal[] = [
  {
    id: 'opt-bag-keep',
    title: 'Keeping It Inside Her Bag',
    timestampLabel: '11 August 2026 · 22:08',
    architecturalTag: 'Satchel Placement Option',
    summary:
      'Following the Mission Impossible suggestion, placing it inside her bag was discussed openly as an acceptable arrangement if feasible.',
    supportingExcerpts: [
      {
        dateLabel: '11 August 2026',
        timestamp: '22:08',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote:
          '"That’s better" / "You can keep it in my bag" / "If possible ?" / "Otherwise just give to me directly"',
      },
    ],
  },
  {
    id: 'opt-desk-under',
    title: 'Leaving It Under Her Classroom Desk',
    timestampLabel: '11 August 2026 · 22:21–22:22',
    architecturalTag: 'Lower Bench Alcove',
    summary:
      'Suggested as a calm, low-attention spot she could collect from directly the next morning, and confirmed by Irfan.',
    supportingExcerpts: [
      {
        dateLabel: '11 August 2026',
        timestamp: '22:21',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"Or leaving it under ur desk" / "I will take it from there"',
      },
      {
        dateLabel: '11 August 2026',
        timestamp: '22:22',
        sourceSpeaker: 'Shaik irfan',
        verifiedIdentity: 'Irfan',
        quote: '"Ok I will leave it Under Your Desk"',
      },
    ],
  },
  {
    id: 'opt-stage-public',
    title: 'Presenting It Publicly on Stage',
    timestampLabel: '11 August 2026 · 21:57',
    architecturalTag: 'Open Auditorium Plinth',
    summary:
      'A lighthearted exaggeration of turning a quiet gesture into a public stage presentation.',
    supportingExcerpts: [
      {
        dateLabel: '11 August 2026',
        timestamp: '21:57',
        sourceSpeaker: 'Golden Eyes 👀',
        verifiedIdentity: 'Sonakshi',
        quote: '"Noooo" / "Don’t do it"',
        contextNote: 'Response to the public stage presentation idea',
      },
    ],
  },
];

/**
 * Intentionally scrambled presentation order for Stage 3 engraved brass confirmation tiles.
 */
export const VELVET_RABBIT_STAGE3_TILES: readonly VelvetRabbitMorningTile[] = [
  {
    id: 'tile-so-cute',
    dateLabel: '12 August 2026',
    timestamp: '10:43',
    sourceSpeaker: 'Golden Eyes 👀',
    verifiedIdentity: 'Sonakshi',
    quote: '"For the first time I received a gift so cute"',
    slotCue: 'Engraved Brass Tile · Quiet Reflection',
  },
  {
    id: 'tile-bench-note',
    dateLabel: '12 August 2026',
    timestamp: '09:48',
    sourceSpeaker: 'Shaik irfan',
    verifiedIdentity: 'Irfan',
    quote: '"It\'s under your bench take it..."',
    slotCue: 'Engraved Brass Tile · Desk Notice',
  },
  {
    id: 'tile-saw-took',
    dateLabel: '12 August 2026',
    timestamp: '10:10',
    sourceSpeaker: 'Golden Eyes 👀',
    verifiedIdentity: 'Sonakshi',
    quote: '"Yeah I saw it, took it"',
    slotCue: 'Engraved Brass Tile · Collected Note',
  },
];

export const VELVET_RABBIT_FRAMING_STATEMENT =
  'Historical archive record only: documents the boundary, friendship, adapted classroom plan, and gift delivery without portraying gift acceptance as romantic commitment or relationship consent.';

/**
 * Verified archival completion message (never includes unpublished owner-review epilogue prose).
 */
export const VELVET_RABBIT_ARCHIVAL_SEAL_CONFIRMATION =
  'Stages I–III of the historical record (9, 11, and 12 August 2026) are verified and sealed into archival token ev-v02-velvet-token. The closing exhibit narration remains unpublished until Irfan approves it.';

export const VELVET_RABBIT_DRAFT_ALLOWED_KEYS = [
  'chronologyOrder',
  'evolutionOutcomeByOption',
  'selectedFinalArrangement',
  'inspectedOptionIds',
  'morningTileOrder',
  'activeStage',
] as const;
