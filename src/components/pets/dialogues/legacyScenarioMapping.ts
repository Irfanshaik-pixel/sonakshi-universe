import type { BeginningsChapterId } from '../../../data/beginningsBook';
import {
  DIALOGUE_BY_ID,
  DIALOGUE_THREADS,
  type DialogueThread,
} from '../petDialogueRegistry';
import type { PetSiteSection } from '../petTypes';
import type {
  CanonicalDialogueScenario,
  ExtendedDialogueTrigger,
} from './dialogueTypes';

export interface LegacyThreadScenarioMapping {
  readonly threadId: string;
  readonly dialogueIds: readonly string[];
  readonly speakerOrConversation: 'zara' | 'ash' | 'two_cat_conversation';
  readonly assignedScenario: CanonicalDialogueScenario;
  readonly canonicalScenario: CanonicalDialogueScenario;
  readonly resolvedTrigger: ExtendedDialogueTrigger;
  readonly routeScope?: readonly PetSiteSection[];
  readonly chapterScope?: BeginningsChapterId;
}

interface RawThreadMapping {
  scenario: CanonicalDialogueScenario;
  trigger: ExtendedDialogueTrigger;
  routeScope?: readonly PetSiteSection[];
  chapterScope?: BeginningsChapterId;
}

/**
 * Explicit, complete mapping of all 80 original legacy threads (150 verbatim dialogue records)
 * into the 12 canonical scenarios and canonical triggers.
 * ZERO original wording or speaker identities are modified.
 */
const RAW_LEGACY_THREAD_MAPPINGS: Readonly<Record<string, RawThreadMapping>> = {
  // Homepage & Navigation (12 threads)
  'T-HOME-01': { scenario: 'homepage_navigation', trigger: 'route.enter', routeScope: ['home'] },
  'T-HOME-02': { scenario: 'homepage_navigation', trigger: 'route.enter', routeScope: ['home'] },
  'T-HOME-03': { scenario: 'homepage_navigation', trigger: 'route.enter', routeScope: ['home'] },
  'T-HOME-04': { scenario: 'homepage_navigation', trigger: 'session.return', routeScope: ['home'] },
  'T-HOME-05': { scenario: 'homepage_navigation', trigger: 'session.return', routeScope: ['home'] },
  'T-NAV-01': { scenario: 'homepage_navigation', trigger: 'route.enter' },
  'T-SCROLL-01': { scenario: 'homepage_navigation', trigger: 'navigation.hover.dwell' },
  'T-ACT-01': { scenario: 'homepage_navigation', trigger: 'route.enter' },
  'T-AMB-MD-01': { scenario: 'homepage_navigation', trigger: 'route.enter' },
  'T-AMB-MD-02': { scenario: 'homepage_navigation', trigger: 'route.enter' },
  'T-AMB-MD-03': { scenario: 'homepage_navigation', trigger: 'route.enter' },
  'T-AMB-DAD-06': { scenario: 'homepage_navigation', trigger: 'route.enter' },

  // Digital Book & Chapters I–VI (25 threads)
  'T-BOOK-01': {
    scenario: 'digital_book_chapters',
    trigger: 'book.page.turn',
    routeScope: ['how-it-started', 'chapter-standalone'],
  },
  'T-CH1-OPEN': {
    scenario: 'digital_book_chapters',
    trigger: 'book.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-day-of-raised-hands',
  },
  'T-CH1-AMB-01': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-day-of-raised-hands',
  },
  'T-CH1-AMB-02': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-day-of-raised-hands',
  },
  'T-CH1-AMB-03': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-day-of-raised-hands',
  },
  'T-CH2-OPEN': {
    scenario: 'digital_book_chapters',
    trigger: 'book.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-first-hello',
  },
  'T-CH2-AMB-01': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-first-hello',
  },
  'T-CH2-AMB-02': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-first-hello',
  },
  'T-CH2-AMB-03': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-first-hello',
  },
  'T-CH3-OPEN': {
    scenario: 'digital_book_chapters',
    trigger: 'book.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-game-that-changed-things',
  },
  'T-CH3-AMB-01': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-game-that-changed-things',
  },
  'T-CH3-AMB-02': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-game-that-changed-things',
  },
  'T-CH3-AMB-03': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-game-that-changed-things',
  },
  'T-CH4-OPEN': {
    scenario: 'digital_book_chapters',
    trigger: 'book.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-bunny-gift',
  },
  'T-CH4-BUNNY': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-bunny-gift',
  },
  'T-CH4-AMB-01': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-bunny-gift',
  },
  'T-CH4-AMB-02': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-bunny-gift',
  },
  'T-CH5-OPEN': {
    scenario: 'digital_book_chapters',
    trigger: 'book.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-ikea-visit',
  },
  'T-CH5-AMB-01': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-ikea-visit',
  },
  'T-CH5-AMB-02': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-ikea-visit',
  },
  'T-CH5-AMB-03': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.photo.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-ikea-visit',
  },
  'T-CH6-OPEN': {
    scenario: 'digital_book_chapters',
    trigger: 'book.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-night-we-took-the-long-way',
  },
  'T-CH6-AMB-01': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-night-we-took-the-long-way',
  },
  'T-CH6-ROUTE': {
    scenario: 'digital_book_chapters',
    trigger: 'chapter.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'the-night-we-took-the-long-way',
  },

  // First Date Map & Outings — Chapters VII & VIII (9 threads)
  'T-CH7-OPEN': {
    scenario: 'first_date_map_outings',
    trigger: 'date-map.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-first-date',
  },
  'T-CH7-AMB-01': {
    scenario: 'first_date_map_outings',
    trigger: 'date-memory.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-first-date',
  },
  'T-CH7-AMB-02': {
    scenario: 'first_date_map_outings',
    trigger: 'date-memory.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-first-date',
  },
  'T-CH7-AMB-03': {
    scenario: 'first_date_map_outings',
    trigger: 'date-memory.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-first-date',
  },
  'T-CH8-OPEN': {
    scenario: 'first_date_map_outings',
    trigger: 'date-memory.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-outings',
  },
  'T-CH8-AMB-01': {
    scenario: 'first_date_map_outings',
    trigger: 'date-photo.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-outings',
  },
  'T-CH8-AMB-02': {
    scenario: 'first_date_map_outings',
    trigger: 'date-memory.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-outings',
  },
  'T-CH8-AMB-03': {
    scenario: 'first_date_map_outings',
    trigger: 'date-memory.section.visible',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-outings',
  },
  'T-CH8-AMB-04': {
    scenario: 'first_date_map_outings',
    trigger: 'date-photo.open',
    routeScope: ['how-it-started', 'chapter-standalone'],
    chapterScope: 'our-outings',
  },

  // Special Memories & Cricket (1 thread)
  'T-SEC-01': {
    scenario: 'special_memories_cricket',
    trigger: 'special-memories.section.visible',
    routeScope: ['special-memories', 'chapter-standalone'],
  },

  // Things We Hold Dear / Birthday (1 thread)
  'T-AMB-MOM-06': {
    scenario: 'things_we_hold_dear_birthday',
    trigger: 'favourites.section.visible',
    routeScope: ['things-we-hold-dear', 'chapter-standalone'],
  },

  // Photos & Galleries (2 threads)
  'T-PHOTO-01': { scenario: 'photos_galleries', trigger: 'photo.open' },
  'T-PHOTO-02': { scenario: 'photos_galleries', trigger: 'lightbox.close' },

  // Petting & Direct Interaction (7 threads)
  'T-TOUCH-01': { scenario: 'petting_direct_interaction', trigger: 'cat.pet' },
  'T-TOUCH-02': { scenario: 'petting_direct_interaction', trigger: 'cat.head.tap' },
  'T-TOUCH-03': { scenario: 'petting_direct_interaction', trigger: 'cat.call' },
  'T-TOUCH-04': { scenario: 'petting_direct_interaction', trigger: 'cat.pet' },
  'T-TOUCH-05': { scenario: 'petting_direct_interaction', trigger: 'cat.pet' },
  'T-AMB-SITE-02': { scenario: 'petting_direct_interaction', trigger: 'cat.head.tap' },
  'T-AMB-SITE-03': { scenario: 'petting_direct_interaction', trigger: 'cat.pet' },

  // Zara & Ash Relationship (8 threads)
  'T-AMB-CAT-01': { scenario: 'zara_ash_relationship', trigger: 'relationship.invite' },
  'T-AMB-CAT-02': { scenario: 'zara_ash_relationship', trigger: 'partner.rest' },
  'T-AMB-SITE-01': { scenario: 'zara_ash_relationship', trigger: 'partner.approach' },
  'T-EVT-CHASE': { scenario: 'zara_ash_relationship', trigger: 'relationship.invite' },
  'T-EVT-REUNION': { scenario: 'zara_ash_relationship', trigger: 'partner.approach' },
  'T-EVT-CUDDLE': { scenario: 'zara_ash_relationship', trigger: 'partner.rest' },
  'T-EVT-WAKE': { scenario: 'zara_ash_relationship', trigger: 'relationship.sequence.complete' },
  'T-ACT-04': { scenario: 'zara_ash_relationship', trigger: 'relationship.sequence.complete' },

  // Moods, Idle & Return Visits (15 threads)
  'T-AMB-MOM-01': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-MOM-02': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-MOM-03': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-MOM-04': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-MOM-05': { scenario: 'moods_idle_return_visits', trigger: 'mood.transition' },
  'T-AMB-MOM-07': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-MOM-08': { scenario: 'moods_idle_return_visits', trigger: 'mood.transition' },
  'T-AMB-MOM-09': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-MOM-10': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-DAD-01': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-DAD-02': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-DAD-03': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-AMB-DAD-04': { scenario: 'moods_idle_return_visits', trigger: 'mood.transition' },
  'T-AMB-DAD-05': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-ACT-02': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
  'T-ACT-03': { scenario: 'moods_idle_return_visits', trigger: 'ambient.opportunity' },
};

function resolveSpeakerOrConversation(thread: DialogueThread): 'zara' | 'ash' | 'two_cat_conversation' {
  if (thread.dialogueIds.length > 1) {
    return 'two_cat_conversation';
  }
  const entry = DIALOGUE_BY_ID.get(thread.dialogueIds[0]);
  return entry?.speaker === 'zara' ? 'zara' : 'ash';
}

export const LEGACY_THREAD_SCENARIO_MAPPINGS: readonly LegacyThreadScenarioMapping[] =
  DIALOGUE_THREADS.map((thread) => {
    const raw = RAW_LEGACY_THREAD_MAPPINGS[thread.threadId];
    if (!raw) {
      throw new Error(`Missing canonical scenario mapping for legacy thread ${thread.threadId}`);
    }
    return {
      threadId: thread.threadId,
      dialogueIds: thread.dialogueIds,
      speakerOrConversation: resolveSpeakerOrConversation(thread),
      assignedScenario: raw.scenario,
      canonicalScenario: raw.scenario,
      resolvedTrigger: raw.trigger,
      routeScope: raw.routeScope,
      chapterScope: raw.chapterScope,
    };
  });

export const LEGACY_THREAD_MAPPING_BY_THREAD_ID = new Map<string, LegacyThreadScenarioMapping>(
  LEGACY_THREAD_SCENARIO_MAPPINGS.map((m) => [m.threadId, m])
);

export const LEGACY_THREAD_MAPPING_BY_ENTRY_ID = new Map<
  string,
  { mapping: LegacyThreadScenarioMapping; turnIndex: number; totalTurns: number }
>();

for (const mapping of LEGACY_THREAD_SCENARIO_MAPPINGS) {
  mapping.dialogueIds.forEach((entryId, idx) => {
    LEGACY_THREAD_MAPPING_BY_ENTRY_ID.set(entryId, {
      mapping,
      turnIndex: idx,
      totalTurns: mapping.dialogueIds.length,
    });
  });
}

export function getLegacyMappingReport(): readonly LegacyThreadScenarioMapping[] {
  return LEGACY_THREAD_SCENARIO_MAPPINGS;
}
