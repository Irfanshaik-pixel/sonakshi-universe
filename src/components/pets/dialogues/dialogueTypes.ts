import type { BeginningsChapterId } from '../../../data/beginningsBook';
import type {
  AshMood,
  PetAnimationClip,
  PetId,
  PetMood,
  PetSiteSection,
  PetSuggestionAction,
  PetSuggestionActionId,
  RelationshipSequence,
  ZaraMood,
} from '../petTypes';

export const ALL_CANONICAL_SCENARIOS = [
  'homepage_navigation',
  'digital_book_chapters',
  'special_memories_cricket',
  'things_we_hold_dear_birthday',
  'letter_corridor',
  'first_date_map_outings',
  'photos_galleries',
  'videos_music',
  'cursor_hover_click',
  'petting_direct_interaction',
  'zara_ash_relationship',
  'moods_idle_return_visits',
] as const;

export type CanonicalDialogueScenario = (typeof ALL_CANONICAL_SCENARIOS)[number];

export type ExtendedDialogueScenario = CanonicalDialogueScenario | 'legacy_core';

export const ALL_EXTENDED_TRIGGERS = [
  'session.return',
  'route.enter',
  'navigation.hover.dwell',
  'book.page.turn',
  'chapter.section.visible',
  'book.open',
  'chapter.photo.open',
  'cricket-memory.open',
  'special-memories.section.visible',
  'memory-card.hover.dwell',
  'favourite.hover.dwell',
  'birthday-folder.open',
  'favourites.section.visible',
  'contributor.station.visible',
  'letter.envelope.presented',
  'letter-corridor.enter',
  'date-map.open',
  'date-map.stop.select',
  'date-memory.section.visible',
  'date-photo.open',
  'photo.open',
  'lightbox.close',
  'photo.hover.dwell',
  'video.play',
  'soundtrack.play',
  'video.pause',
  'soundtrack.pause',
  'semantic-target.hover.dwell',
  'semantic-target.click',
  'cat.pet',
  'cat.head.tap',
  'cat.call',
  'cat.drag.end',
  'relationship.invite',
  'relationship.sequence.complete',
  'partner.approach',
  'partner.rest',
  'mood.transition',
  'ambient.opportunity',
  'conversation.continue',
] as const;

export type ExtendedDialogueTrigger = (typeof ALL_EXTENDED_TRIGGERS)[number];

export type DialogueRecipient = 'mom' | 'zara' | 'ash' | 'both';

export type DialogueDismissalPolicy = 'auto' | 'manual_or_auto';

export interface ExtendedDialogueEntry {
  id: string;
  speaker: PetId;
  recipient: DialogueRecipient;
  dialogueType: 'solo' | 'conversation_turn';
  scenario: ExtendedDialogueScenario;
  trigger: ExtendedDialogueTrigger;
  routeScope?: PetSiteSection[];
  chapterScope?: BeginningsChapterId;
  text: string;
  mood: PetMood;
  tone: 'playful' | 'calm' | 'affectionate' | 'curious' | 'grumpy';
  bubbleStyle: 'speech' | 'thought';
  animationIntent: string;
  animationClip: PetAnimationClip;
  linkedSequence?: RelationshipSequence;
  priority: number;
  minDisplayMs: number;
  dismissalPolicy: DialogueDismissalPolicy;
  autoDismissAfterMs: number;
  cooldownMs: number;
  antiRepeatGroup: string;
  conversationId?: string;
  turnIndex?: number;
  followUpId?: string;
  suggestion?: PetSuggestionAction;
  source: 'original' | 'expanded';
}

export interface ExtendedConversationChain {
  conversationId: string;
  scenario: ExtendedDialogueScenario;
  trigger: ExtendedDialogueTrigger;
  turns: ExtendedDialogueEntry[];
  linkedSequence?: RelationshipSequence;
  requiresBothPresent: boolean;
}

/**
 * Verified project route/UI action registry for optional clickable companion suggestions.
 * Every target maps to a real verified route or anchor in src/App.tsx.
 * Cats NEVER trigger navigation automatically — every suggestion requires explicit click.
 */
export const SUGGESTION_ACTION_REGISTRY: Record<PetSuggestionActionId, PetSuggestionAction> = {
  open_chapters_directory: {
    actionId: 'open_chapters_directory',
    label: 'Explore the chapters',
    targetRoute: '/chapters',
    requiresExplicitClick: true,
  },
  open_beginnings_book: {
    actionId: 'open_beginnings_book',
    label: 'Open the digital book',
    targetRoute: '/how-it-started',
    requiresExplicitClick: true,
  },
  open_special_memories: {
    actionId: 'open_special_memories',
    label: 'Explore Special Memories',
    targetRoute: '/special-memories',
    requiresExplicitClick: true,
  },
  open_things_we_hold_dear: {
    actionId: 'open_things_we_hold_dear',
    label: 'See the favourites',
    targetRoute: '/things-we-hold-dear',
    requiresExplicitClick: true,
  },
  scroll_to_letter_corridor: {
    actionId: 'scroll_to_letter_corridor',
    label: 'Return to the letters',
    targetRoute: '/things-we-hold-dear',
    targetHash: '#birthday-corridor',
    requiresExplicitClick: true,
  },
  open_first_date_map: {
    actionId: 'open_first_date_map',
    label: 'Explore the date map',
    targetRoute: '/how-it-started?chapter=our-first-date',
    requiresExplicitClick: true,
  },
  open_current_gallery: {
    actionId: 'open_current_gallery',
    label: 'View the photographs',
    targetRoute: '/how-it-started?chapter=the-ikea-visit',
    requiresExplicitClick: true,
  },
  open_media_section: {
    actionId: 'open_media_section',
    label: 'Explore videos and music',
    targetRoute: '/how-it-started?chapter=the-day-of-raised-hands',
    requiresExplicitClick: true,
  },
};

export const ZARA_MOODS: readonly ZaraMood[] = [
  'curious',
  'playful',
  'mischievous',
  'excited',
  'affectionate',
  'attention_seeking',
  'sleepy',
  'sulky',
  'surprised',
  'proud',
  'restless',
  'content',
] as const;

export const ASH_MOODS: readonly AshMood[] = [
  'calm',
  'observant',
  'affectionate',
  'protective',
  'slightly_grumpy',
  'amused',
  'sleepy',
  'content',
  'concerned',
  'playful',
  'curious',
  'gentle',
] as const;

const ZARA_MOOD_SET = new Set<string>(ZARA_MOODS);
const ASH_MOOD_SET = new Set<string>(ASH_MOODS);

/**
 * Normalizes any mood string into Zara's exact 12 moods or Ash's exact 12 moods.
 */
export function normalizeMoodForPet(petId: PetId, rawMood: string): PetMood {
  const m = (rawMood || '').trim().toLowerCase();
  if (petId === 'zara') {
    if (ZARA_MOOD_SET.has(m)) return m as ZaraMood;
    switch (m) {
      case 'calm':
      case 'gentle':
      case 'respectful':
        return 'content';
      case 'observant':
      case 'focused':
        return 'curious';
      case 'alert':
        return 'excited';
      case 'amused':
        return 'playful';
      case 'protective':
      case 'concerned':
        return 'affectionate';
      case 'slightly_grumpy':
        return 'sulky';
      default:
        return 'curious';
    }
  }

  if (ASH_MOOD_SET.has(m)) return m as AshMood;
  switch (m) {
    case 'focused':
    case 'alert':
      return 'observant';
    case 'respectful':
      return 'gentle';
    case 'excited':
    case 'proud':
      return 'amused';
    case 'mischievous':
    case 'restless':
      return 'playful';
    case 'attention_seeking':
      return 'affectionate';
    case 'sulky':
      return 'slightly_grumpy';
    case 'surprised':
      return 'concerned';
    default:
      return 'calm';
  }
}

export function moodToBubbleTone(
  mood: PetMood
): 'playful' | 'calm' | 'affectionate' | 'curious' | 'grumpy' {
  switch (mood) {
    case 'playful':
    case 'mischievous':
    case 'excited':
    case 'amused':
    case 'proud':
    case 'restless':
      return 'playful';
    case 'affectionate':
    case 'attention_seeking':
    case 'gentle':
    case 'protective':
      return 'affectionate';
    case 'curious':
    case 'observant':
    case 'surprised':
    case 'concerned':
      return 'curious';
    case 'slightly_grumpy':
    case 'sulky':
      return 'grumpy';
    case 'calm':
    case 'sleepy':
    case 'content':
    default:
      return 'calm';
  }
}

/**
 * Maps every semantic animation intent from the 1,000-entry catalogue
 * to a strictly validated PetAnimationClip defined in petAssets.ts.
 */
export const ANIMATION_INTENT_TO_CLIP: Record<string, PetAnimationClip> = {
  look_toward_navigation: 'curious',
  idle_blink: 'idle_front',
  curious_head_tilt: 'curious',
  look_toward_book: 'curious',
  head_tilt: 'curious',
  sit_and_observe: 'sit',
  look_toward_memory: 'curious',
  playful_tail_flick: 'excited_perk',
  curious_look: 'curious',
  look_toward_keepsake: 'affectionate',
  gentle_blink: 'sit',
  sit_nearby: 'sit',
  look_toward_envelope: 'curious',
  sit_quietly: 'lie_sphinx',
  gentle_head_tilt: 'curious',
  look_toward_map: 'curious',
  follow_route_with_gaze: 'excited_perk',
  curious_sniff: 'sniff_low',
  look_toward_photo: 'curious',
  slow_blink: 'affectionate',
  look_toward_media: 'sit',
  settle_and_watch: 'lie_sphinx',
  tail_sway: 'idle_side',
  eye_gaze_target: 'curious',
  small_head_turn: 'glance_back',
  paw_reach_if_safe: 'playful_paw',
  lean_into_pet: 'affectionate',
  purr_idle: 'affectionate',
  paw_playful: 'playful_paw',
  partner_head_rub: 'head_rub',
  partner_groom: 'groom_partner',
  play_bow: 'crouch_stalk',
  partner_cuddle: 'cuddle_curl',
  idle_breathing: 'idle_front',
  stretch: 'stretch',
  settle_to_rest: 'sleep',
};

export function resolveClipForIntent(intent: string): PetAnimationClip {
  return ANIMATION_INTENT_TO_CLIP[intent] ?? 'idle_front';
}

export function resolveLinkedSequenceForIntent(intent: string): RelationshipSequence | undefined {
  switch (intent) {
    case 'partner_head_rub':
      return 'head_rub';
    case 'partner_groom':
      return 'mutual_groom';
    case 'play_bow':
      return 'playful_chase';
    case 'partner_cuddle':
      return 'cuddle_together';
    default:
      return undefined;
  }
}

export interface CompactDialogueRow {
  id: string;
  speaker: PetId;
  dialogueType: 'solo' | 'conversation_turn';
  scenario: ExtendedDialogueScenario;
  trigger: ExtendedDialogueTrigger;
  text: string;
  mood: string;
  animationIntent: string;
  priority: number;
  minDisplayMs: number;
  dismissalPolicy: DialogueDismissalPolicy;
  autoDismissAfterMs: number;
  cooldownMs: number;
  conversationId?: string;
  turnIndex?: number;
  suggestionActionId?: PetSuggestionActionId;
  chapterScope?: BeginningsChapterId;
}

const SCENARIO_DEFAULT_ROUTES: Partial<Record<ExtendedDialogueScenario, PetSiteSection[]>> = {
  homepage_navigation: ['home'],
  digital_book_chapters: ['how-it-started', 'chapter-standalone'],
  special_memories_cricket: ['special-memories', 'chapter-standalone'],
  things_we_hold_dear_birthday: ['things-we-hold-dear', 'chapter-standalone'],
  letter_corridor: ['things-we-hold-dear', 'person-story'],
  first_date_map_outings: ['how-it-started', 'chapter-standalone'],
};

export function hydrateCompactDialogueRow(row: CompactDialogueRow): ExtendedDialogueEntry {
  const normalizedMood = normalizeMoodForPet(row.speaker, row.mood);
  const animationClip = resolveClipForIntent(row.animationIntent);
  const linkedSequence = resolveLinkedSequenceForIntent(row.animationIntent);
  const recipient: DialogueRecipient =
    row.dialogueType === 'conversation_turn'
      ? row.speaker === 'zara'
        ? 'ash'
        : 'zara'
      : 'mom';

  const suggestion = row.suggestionActionId
    ? SUGGESTION_ACTION_REGISTRY[row.suggestionActionId]
    : undefined;

  return {
    id: row.id,
    speaker: row.speaker,
    recipient,
    dialogueType: row.dialogueType,
    scenario: row.scenario,
    trigger: row.trigger,
    routeScope: SCENARIO_DEFAULT_ROUTES[row.scenario],
    chapterScope: row.chapterScope,
    text: row.text,
    mood: normalizedMood,
    tone: moodToBubbleTone(normalizedMood),
    bubbleStyle: 'speech',
    animationIntent: row.animationIntent,
    animationClip,
    linkedSequence,
    priority: row.priority,
    minDisplayMs: Math.max(4_500, row.minDisplayMs),
    dismissalPolicy: row.dismissalPolicy,
    autoDismissAfterMs: Math.max(5_200, row.autoDismissAfterMs),
    cooldownMs: row.cooldownMs,
    antiRepeatGroup: row.conversationId || `${row.scenario}:${row.trigger}:${row.speaker}`,
    conversationId: row.conversationId,
    turnIndex: row.turnIndex,
    suggestion,
    source: 'expanded',
  };
}
