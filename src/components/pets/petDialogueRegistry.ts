import type { BeginningsChapterId } from '../../data/beginningsBook';
import type { PetAnimationClip, PetDialogueBubble, PetId } from './petTypes';

/**
 * Permanent Family Identity Rules (immutable — zero Mom/Dad toggle, zero visitor detection).
 * Sonakshi is always Mom; Irfan is always Dad.
 */
export const FAMILY_IDENTITY = {
  momName: 'Sonakshi',
  momTitle: 'Mom',
  dadName: 'Irfan',
  dadTitle: 'Dad',
  ash: {
    id: 'ash' as const,
    name: 'Ash',
    primaryBond: 'Mom',
    addressesSonakshiAs: 'Mom',
    addressesIrfanAs: 'Dad',
  },
  zara: {
    id: 'zara' as const,
    name: 'Zara',
    primaryBond: 'Dad',
    addressesSonakshiAs: 'Mom',
    addressesIrfanAs: 'Dad',
  },
} as const;

export type DialogueTopic =
  | 'mom_focused'
  | 'mom_and_dad'
  | 'dad_focused'
  | 'cat_banter'
  | 'site_play';

export type DialogueRecipient = 'mom' | 'dad' | 'zara' | 'ash';

export type DialogueBubbleStyle = 'speech' | 'thought';

export type DialogueTone = PetDialogueBubble['tone'];

export type DialogueSoundCue = 'none' | 'meow' | 'purr' | 'chirp' | 'trill';

export type DialogueScope =
  | 'global'
  | 'home'
  | 'how-it-started'
  | 'special-memories'
  | 'things-we-hold-dear'
  | BeginningsChapterId;

export type DialogueActivityMode = 'active' | 'idle' | 'both' | 'n/a';

export type DialoguePriorityTier = 1 | 2 | 3;

export type DialogueTriggerType =
  // Ambient-eligible triggers
  | 'spontaneous'
  | 'idle'
  | 'idle_reading'
  | 'site_appreciation'
  | 'two_cat_play'
  | 'two_cat_spot'
  | 'explore_pair'
  | 'idle_prompt'
  | 'chapter_ambient'
  // Strictly event-locked triggers
  | 'homepage_greeting'
  | 'touch_pet'
  | 'touch_tap'
  | 'page_opened'
  | 'explore'
  | 'perch_arrive'
  | 'explore_sniff'
  | 'play_finish'
  | 'two_cat_chase'
  | 'two_cat_reunion'
  | 'two_cat_cuddle'
  | 'two_cat_wake_play'
  | 'route_change'
  | 'page_turn'
  | 'photo_non_obstructive'
  | 'scroll_burst'
  | 'chapter_open'
  | 'bunny_landmark'
  | 'sarjapur_route';

export interface DialogueEntry {
  readonly id: string;
  readonly speaker: PetId;
  readonly recipient: DialogueRecipient;
  readonly topic: DialogueTopic;
  readonly scope: DialogueScope;
  readonly text: string;
  readonly trigger: DialogueTriggerType;
  readonly animationClip: PetAnimationClip;
  readonly followUpClip?: PetAnimationClip;
  readonly bubbleStyle: DialogueBubbleStyle;
  readonly tone: DialogueTone;
  readonly soundCue: DialogueSoundCue;
}

export interface DialogueThread {
  readonly threadId: string;
  readonly dialogueIds: readonly string[];
  readonly turn1Topic: DialogueTopic;
  readonly triggerType: DialogueTriggerType;
  readonly ambientEligible: boolean;
  readonly eventLocked: boolean;
  readonly chapterSpecific: boolean;
  readonly chapterScope: DialogueScope;
  readonly activityMode: DialogueActivityMode;
  readonly priorityTier: DialoguePriorityTier;
}

/**
 * Clarified 80/20 ambient weighting formula:
 * 50% mom_focused + 30% mom_and_dad = 80% Mom-related dialogue
 * 8% dad_focused + 7% cat_banter + 5% site_play = 20% other dialogue
 */
export const AMBIENT_CATEGORY_WEIGHTS: Readonly<Record<DialogueTopic, number>> = {
  mom_focused: 0.5,
  mom_and_dad: 0.3,
  dad_focused: 0.08,
  cat_banter: 0.07,
  site_play: 0.05,
};

export const ALL_DIALOGUE_TOPICS: readonly DialogueTopic[] = [
  'mom_focused',
  'mom_and_dad',
  'dad_focused',
  'cat_banter',
  'site_play',
];

export const CHAPTER_IDS: readonly BeginningsChapterId[] = [
  'the-day-of-raised-hands',
  'the-first-hello',
  'the-game-that-changed-things',
  'the-bunny-gift',
  'the-ikea-visit',
  'the-night-we-took-the-long-way',
  'our-first-date',
  'our-outings',
];

export const DIALOGUE_PACING_CONFIG = {
  /** Inactivity threshold dividing Active-Browsing vs. Idle mode in UnifiedAmbientScheduler */
  activeInactivityThresholdMs: 25_000,
  /** Unified scheduler interval when user is actively browsing */
  activeAmbientMinMs: 20_000,
  activeAmbientMaxMs: 35_000,
  /** Unified scheduler interval when user is idle / calmly reading */
  idleAmbientMinMs: 35_000,
  idleAmbientMaxMs: 50_000,
  /** Armed ONLY on Tier 1 and Tier 2 completion; NEVER armed on Tier 3 ambient completion */
  postInteractionGlobalCooldownMs: 10_000,
  /** Scroll-burst coalescing settle debounce & repeat cooldown */
  scrollBurstDebounceMs: 650,
  scrollBurstCooldownMs: 25_000,
  /** Homepage greeting delay & repeat cooldown */
  homepageGreetingDelayMs: 1_800,
  homepageGreetingCooldownMs: 60_000,
  /** Per-chapter opening & per-chapter-local ambient thread revisit cooldown */
  chapterRevisitCooldownMs: 45_000,
  chapterLocalThreadCooldownMs: 45_000,
  /** Non-obstructive photo reaction cooldown & post-lightbox settle buffer */
  photoReactionCooldownMs: 25_000,
  lightboxRecoverySettleMs: 10_000,
  /** Separate touch dialogue cooldown (visual animation always fires immediately at 0ms) */
  touchDialogueCooldownMs: 6_000,
  /** Navigation deduplication window (chapter_open supersedes simultaneous route_change) */
  navigationDedupeWindowMs: 250,
  /** Multi-turn conversational spacing */
  multiTurnSpacingMinMs: 1_800,
  multiTurnSpacingMaxMs: 2_300,
  /** Readable bubble lifetime bounds */
  bubbleMinDurationMs: 2_900,
  bubbleMaxDurationMs: 4_800,
  /** Pool-aware progressive anti-repeat ring capacities */
  globalAntiRepeatHistoryMax: 12,
  chapterAntiRepeatHistoryMax: 6,
} as const;

function e(
  id: string,
  speaker: PetId,
  recipient: DialogueRecipient,
  topic: DialogueTopic,
  scope: DialogueScope,
  text: string,
  trigger: DialogueTriggerType,
  animationClip: PetAnimationClip,
  bubbleStyle: DialogueBubbleStyle,
  tone: DialogueTone,
  soundCue: DialogueSoundCue = 'none',
  followUpClip?: PetAnimationClip
): DialogueEntry {
  return {
    id,
    speaker,
    recipient,
    topic,
    scope,
    text,
    trigger,
    animationClip,
    ...(followUpClip ? { followUpClip } : {}),
    bubbleStyle,
    tone,
    soundCue,
  };
}

/**
 * Complete 150 Verbatim Dialogue Entries (001–150).
 * Exact wording and original speaker assignments preserved character-for-character.
 * Reconciled 5-category partition:
 *   mom_focused: 30 | mom_and_dad: 31 | dad_focused: 21 | cat_banter: 44 | site_play: 24 (Total = 150)
 */
export const DIALOGUE_ENTRIES: readonly DialogueEntry[] = [
  // 001–020: Ash addressing Mom
  e('001', 'ash', 'mom', 'mom_focused', 'home', "Mom! You're here!", 'homepage_greeting', 'excited_perk', 'speech', 'affectionate', 'trill'),
  e('002', 'ash', 'mom', 'mom_focused', 'home', 'Mom, I saved you the coziest spot.', 'homepage_greeting', 'lie_sphinx', 'speech', 'affectionate', 'purr'),
  e('003', 'ash', 'mom', 'mom_focused', 'home', 'Mom, I was waiting for you.', 'homepage_greeting', 'affectionate', 'speech', 'affectionate', 'purr'),
  e('004', 'ash', 'mom', 'mom_focused', 'global', 'Have you seen Zara, Mom?', 'spontaneous', 'glance_back', 'speech', 'curious', 'none'),
  e('005', 'ash', 'mom', 'mom_focused', 'global', 'Mom, Zara has been causing trouble again.', 'spontaneous', 'annoyed', 'speech', 'grumpy', 'none'),
  e('006', 'ash', 'mom', 'mom_focused', 'global', 'Mom, can we stay on this page a little longer?', 'idle', 'head_rub', 'speech', 'affectionate', 'purr'),
  e('007', 'ash', 'mom', 'mom_focused', 'home', 'I like it when you visit us, Mom.', 'homepage_greeting', 'affectionate', 'speech', 'affectionate', 'purr'),
  e('008', 'ash', 'mom', 'mom_focused', 'global', 'Mom, you look lovely today.', 'touch_pet', 'affectionate', 'speech', 'affectionate', 'purr'),
  e('009', 'ash', 'mom', 'mom_and_dad', 'global', 'Did Dad tell you how much work he put into this page, Mom?', 'spontaneous', 'curious', 'speech', 'calm', 'none'),
  e('010', 'ash', 'mom', 'mom_focused', 'special-memories', 'Mom, is that a new memory?', 'page_opened', 'curious', 'speech', 'curious', 'chirp'),
  e('011', 'ash', 'mom', 'mom_focused', 'global', 'Mom, can I sit beside you?', 'touch_tap', 'idle_front', 'speech', 'affectionate', 'trill'),
  e('012', 'ash', 'mom', 'mom_focused', 'global', 'I think Zara wants your attention, Mom.', 'spontaneous', 'glance_back', 'speech', 'calm', 'none'),
  e('013', 'ash', 'mom', 'mom_focused', 'home', "Mom, this place feels warmer when you're here.", 'homepage_greeting', 'cuddle_curl', 'speech', 'affectionate', 'purr'),
  e('014', 'ash', 'mom', 'mom_focused', 'global', 'Did you bring us a little treat, Mom?', 'touch_tap', 'curious', 'speech', 'playful', 'meow'),
  e('015', 'ash', 'mom', 'mom_focused', 'global', 'Mom, I was just thinking about you.', 'idle', 'lie_sphinx', 'thought', 'affectionate', 'none'),
  e('016', 'ash', 'mom', 'mom_focused', 'things-we-hold-dear', "I'll keep this little corner warm for you, Mom.", 'idle', 'cuddle_curl', 'speech', 'affectionate', 'purr'),
  e('017', 'ash', 'mom', 'mom_and_dad', 'global', 'Mom, look how nicely Dad arranged this page.', 'spontaneous', 'idle_side', 'speech', 'calm', 'none'),
  e('018', 'ash', 'mom', 'mom_focused', 'global', "Don't leave just yet, Mom.", 'idle', 'affectionate', 'speech', 'affectionate', 'none'),
  e('019', 'ash', 'mom', 'mom_focused', 'global', "Mom, Zara says she's not sleepy. I disagree.", 'spontaneous', 'idle_front', 'speech', 'calm', 'none'),
  e('020', 'ash', 'mom', 'mom_focused', 'global', 'Love you, Mom. Now, where is Zara?', 'spontaneous', 'head_rub', 'speech', 'affectionate', 'purr'),

  // 021–030: Zara addressing Dad
  e('021', 'zara', 'dad', 'dad_focused', 'global', 'Dad! Look at me!', 'spontaneous', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('022', 'zara', 'dad', 'dad_focused', 'global', 'Dad, did you finish my animation?', 'spontaneous', 'curious', 'speech', 'curious', 'none'),
  e('023', 'zara', 'dad', 'dad_focused', 'global', 'Dad, I want to explore that page.', 'explore', 'trot_side', 'speech', 'playful', 'chirp'),
  e('024', 'zara', 'dad', 'dad_focused', 'global', "You're still fixing things, Dad?", 'spontaneous', 'curious', 'thought', 'curious', 'none'),
  e('025', 'zara', 'dad', 'dad_focused', 'global', 'Dad, can I sit on this corner?', 'perch_arrive', 'idle_side', 'speech', 'curious', 'none'),
  e('026', 'zara', 'dad', 'dad_focused', 'global', 'Ash is pretending not to miss me, Dad.', 'spontaneous', 'glance_back', 'speech', 'playful', 'none'),
  e('027', 'zara', 'dad', 'dad_focused', 'global', 'Dad, look what I found!', 'explore_sniff', 'sniff_low', 'speech', 'playful', 'chirp'),
  e('028', 'zara', 'dad', 'dad_focused', 'global', 'Can we have another adventure, Dad?', 'spontaneous', 'playful_paw', 'speech', 'playful', 'chirp'),
  e('029', 'zara', 'dad', 'mom_and_dad', 'global', "Dad, you made this whole place for Mom. That's sweet.", 'spontaneous', 'affectionate', 'speech', 'affectionate', 'purr'),
  e('030', 'zara', 'dad', 'dad_focused', 'global', "Okay, Dad. One more game, then I'll rest.", 'play_finish', 'roll_side', 'speech', 'playful', 'none'),

  // 031–050: Zara & Ash two-cat conversations
  e('031', 'zara', 'ash', 'cat_banter', 'global', 'Ash! Come play!', 'two_cat_play', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('032', 'ash', 'zara', 'cat_banter', 'global', 'I was comfortable here.', 'two_cat_play', 'lie_sphinx', 'speech', 'calm', 'none'),
  e('033', 'zara', 'ash', 'cat_banter', 'global', 'That sounds boring!', 'two_cat_play', 'swat_lunge', 'speech', 'playful', 'chirp'),
  e('034', 'ash', 'zara', 'cat_banter', 'global', "You call everything boring when I'm resting.", 'two_cat_play', 'annoyed', 'speech', 'grumpy', 'none'),

  e('035', 'zara', 'ash', 'cat_banter', 'global', 'Catch me if you can!', 'two_cat_chase', 'crouch_stalk', 'speech', 'playful', 'chirp', 'run_side'),
  e('036', 'ash', 'zara', 'cat_banter', 'global', 'You are not getting away this time.', 'two_cat_chase', 'excited_perk', 'speech', 'playful', 'none', 'run_side'),
  e('037', 'zara', 'ash', 'cat_banter', 'global', "You're too slow!", 'two_cat_chase', 'glance_back', 'speech', 'playful', 'none'),
  e('038', 'ash', 'zara', 'cat_banter', 'global', 'I was giving you a head start.', 'two_cat_chase', 'brake_stop', 'speech', 'calm', 'none'),

  e('039', 'ash', 'zara', 'cat_banter', 'global', 'Where did you go, Zara?', 'two_cat_reunion', 'glance_back', 'speech', 'curious', 'trill'),
  e('040', 'zara', 'ash', 'cat_banter', 'global', 'I was exploring. You should try it.', 'two_cat_reunion', 'trot_side', 'speech', 'playful', 'none'),

  e('041', 'ash', 'zara', 'cat_banter', 'global', 'Come sit beside me.', 'two_cat_cuddle', 'nose_greet', 'speech', 'affectionate', 'purr'),
  e('042', 'zara', 'ash', 'cat_banter', 'global', 'Only if you stop complaining.', 'two_cat_cuddle', 'head_rub', 'speech', 'playful', 'purr'),

  e('043', 'zara', 'ash', 'cat_banter', 'global', 'I found a comfortable spot!', 'two_cat_spot', 'cuddle_curl', 'speech', 'playful', 'none'),
  e('044', 'ash', 'zara', 'cat_banter', 'global', 'Move a little. I want some space.', 'two_cat_spot', 'annoyed', 'speech', 'grumpy', 'none'),
  e('045', 'zara', 'ash', 'cat_banter', 'global', "There's plenty of space!", 'two_cat_spot', 'roll_side', 'speech', 'playful', 'none'),
  e('046', 'ash', 'zara', 'cat_banter', 'global', 'Apparently not enough for your tail.', 'two_cat_spot', 'lie_sphinx', 'speech', 'calm', 'none'),

  e('047', 'zara', 'ash', 'cat_banter', 'global', 'Are you awake?', 'two_cat_wake_play', 'playful_paw', 'speech', 'curious', 'chirp'),
  e('048', 'ash', 'zara', 'cat_banter', 'global', 'I was. Until you asked.', 'two_cat_wake_play', 'wake_shake', 'speech', 'grumpy', 'none'),
  e('049', 'zara', 'ash', 'cat_banter', 'global', "Good. Let's play!", 'two_cat_wake_play', 'swat_lunge', 'speech', 'playful', 'chirp'),
  e('050', 'ash', 'zara', 'cat_banter', 'global', 'I knew I should have kept sleeping.', 'two_cat_wake_play', 'roll_side', 'speech', 'calm', 'none'),

  // 051–070: Website, browsing, touch & reading interactions
  e('051', 'zara', 'ash', 'site_play', 'global', 'Where are we going now?', 'route_change', 'curious', 'speech', 'curious', 'chirp'),
  e('052', 'ash', 'zara', 'site_play', 'global', "Let's explore this page slowly.", 'route_change', 'walk_slow', 'speech', 'calm', 'none'),
  e('053', 'zara', 'ash', 'site_play', 'global', "Wait! I want to see what's over there.", 'explore_pair', 'trot_side', 'speech', 'playful', 'none'),
  e('054', 'ash', 'zara', 'cat_banter', 'global', 'You always run ahead.', 'explore_pair', 'walk_side', 'speech', 'calm', 'none'),
  e('055', 'zara', 'ash', 'site_play', 'how-it-started', 'A new page! A new adventure!', 'page_turn', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('056', 'ash', 'zara', 'site_play', 'how-it-started', "I think I'll sit here and observe.", 'page_turn', 'idle_side', 'speech', 'calm', 'none'),
  e('057', 'zara', 'ash', 'site_play', 'global', 'Did you see that photograph?', 'photo_non_obstructive', 'curious', 'speech', 'curious', 'none'),
  e('058', 'ash', 'zara', 'site_play', 'global', 'That looks like a memory worth keeping.', 'photo_non_obstructive', 'affectionate', 'speech', 'affectionate', 'none'),
  e('059', 'zara', 'ash', 'dad_focused', 'global', 'Dad has been busy making this place beautiful.', 'site_appreciation', 'idle_front', 'speech', 'affectionate', 'none'),
  e('060', 'ash', 'zara', 'mom_focused', 'global', 'Mom deserves every little detail.', 'site_appreciation', 'head_rub', 'speech', 'affectionate', 'purr'),
  e('061', 'zara', 'ash', 'site_play', 'global', 'Someone is scrolling very quickly!', 'scroll_burst', 'startled', 'speech', 'playful', 'chirp'),
  e('062', 'ash', 'zara', 'site_play', 'global', 'Perhaps we should slow down and look around.', 'scroll_burst', 'idle_side', 'speech', 'calm', 'none'),
  e('063', 'zara', 'mom', 'site_play', 'global', 'Tap me! I have something to say.', 'idle_prompt', 'playful_paw', 'speech', 'playful', 'chirp'),
  e('064', 'ash', 'mom', 'site_play', 'global', 'A gentle pat would be appreciated.', 'idle_prompt', 'idle_front', 'thought', 'calm', 'none'),
  e('065', 'zara', 'mom', 'site_play', 'global', 'That tickles!', 'touch_pet', 'roll_side', 'speech', 'playful', 'purr'),
  e('066', 'ash', 'mom', 'site_play', 'global', 'I could get used to this attention.', 'touch_pet', 'head_rub', 'speech', 'affectionate', 'purr'),
  e('067', 'zara', 'ash', 'site_play', 'global', 'Oh, a photograph! Let me see!', 'photo_non_obstructive', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('068', 'ash', 'zara', 'site_play', 'global', "Careful, don't cover the picture.", 'photo_non_obstructive', 'idle_side', 'speech', 'calm', 'none'),
  e('069', 'zara', 'ash', 'mom_focused', 'global', "Let's wait here while Mom reads.", 'idle_reading', 'lie_sphinx', 'speech', 'calm', 'none'),
  e('070', 'ash', 'zara', 'cat_banter', 'global', "Good idea. I'll rest beside you.", 'idle_reading', 'cuddle_curl', 'speech', 'affectionate', 'purr'),

  // 071–080: Chapter I — The Day of Raised Hands
  e('071', 'ash', 'mom', 'mom_and_dad', 'the-day-of-raised-hands', 'Mom, Dad first noticed you during the CR elections.', 'chapter_open', 'idle_front', 'speech', 'affectionate', 'trill'),
  e('072', 'zara', 'ash', 'mom_and_dad', 'the-day-of-raised-hands', 'She raised her hand, and Dad remembered!', 'chapter_open', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('073', 'ash', 'zara', 'mom_and_dad', 'the-day-of-raised-hands', 'Sometimes a little moment starts a very long story.', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'none'),
  e('074', 'zara', 'ash', 'mom_focused', 'the-day-of-raised-hands', 'I wonder if Mom remembers that day.', 'chapter_ambient', 'curious', 'thought', 'curious', 'none'),
  e('075', 'ash', 'zara', 'dad_focused', 'the-day-of-raised-hands', 'Dad certainly does.', 'chapter_ambient', 'idle_side', 'speech', 'calm', 'none'),
  e('076', 'zara', 'ash', 'mom_and_dad', 'the-day-of-raised-hands', 'So this is where their story began?', 'chapter_ambient', 'curious', 'speech', 'curious', 'none'),
  e('077', 'ash', 'zara', 'mom_focused', 'the-day-of-raised-hands', 'This page is important to Mom.', 'chapter_ambient', 'head_rub', 'speech', 'affectionate', 'purr'),
  e('078', 'zara', 'ash', 'cat_banter', 'the-day-of-raised-hands', 'Everyone looks so serious. Even you, Ash!', 'chapter_ambient', 'playful_paw', 'speech', 'playful', 'none'),
  e('079', 'ash', 'zara', 'cat_banter', 'the-day-of-raised-hands', 'I am always serious.', 'chapter_ambient', 'annoyed', 'speech', 'grumpy', 'none'),
  e('080', 'zara', 'ash', 'cat_banter', 'the-day-of-raised-hands', 'You were just sleeping five seconds ago!', 'chapter_ambient', 'roll_side', 'speech', 'playful', 'none'),

  // 081–090: Chapter II — The First Hello
  e('081', 'ash', 'mom', 'mom_and_dad', 'the-first-hello', 'Mom, this is where you and Dad first spoke.', 'chapter_open', 'affectionate', 'speech', 'affectionate', 'trill'),
  e('082', 'zara', 'ash', 'dad_focused', 'the-first-hello', 'Dad had a very convincing restroom excuse!', 'chapter_open', 'playful_paw', 'speech', 'playful', 'chirp'),
  e('083', 'ash', 'zara', 'mom_and_dad', 'the-first-hello', 'He just wanted to say hello to Mom.', 'chapter_open', 'idle_front', 'speech', 'calm', 'none'),
  e('084', 'zara', 'ash', 'mom_and_dad', 'the-first-hello', 'And then he learned she played professional cricket!', 'chapter_ambient', 'excited_perk', 'speech', 'playful', 'none'),
  e('085', 'ash', 'zara', 'mom_and_dad', 'the-first-hello', 'Mom certainly had an interesting surprise for him.', 'chapter_ambient', 'idle_side', 'speech', 'calm', 'none'),
  e('086', 'zara', 'ash', 'mom_and_dad', 'the-first-hello', 'Swimming, sports, WhatsApp... so many things to talk about!', 'chapter_ambient', 'curious', 'speech', 'playful', 'none'),
  e('087', 'ash', 'zara', 'mom_and_dad', 'the-first-hello', 'And then came the number exchange.', 'chapter_ambient', 'idle_front', 'speech', 'calm', 'none'),
  e('088', 'zara', 'ash', 'dad_focused', 'the-first-hello', 'Dad must have been excited!', 'chapter_ambient', 'excited_perk', 'speech', 'playful', 'none'),
  e('089', 'ash', 'zara', 'mom_focused', 'the-first-hello', 'Mom made a simple corridor conversation memorable.', 'chapter_ambient', 'head_rub', 'speech', 'affectionate', 'purr'),
  e('090', 'zara', 'ash', 'mom_and_dad', 'the-first-hello', 'I like this chapter. It has a beginning!', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'none'),

  // 091–100: Chapter III — The Game That Changed Things
  e('091', 'zara', 'ash', 'cat_banter', 'the-game-that-changed-things', 'Ash, do you want to play Truth or Dare?', 'chapter_open', 'playful_paw', 'speech', 'playful', 'chirp'),
  e('092', 'ash', 'zara', 'cat_banter', 'the-game-that-changed-things', "I already know you'll choose dare.", 'chapter_open', 'idle_side', 'speech', 'calm', 'none'),
  e('093', 'zara', 'ash', 'cat_banter', 'the-game-that-changed-things', "That's because I'm adventurous!", 'chapter_open', 'excited_perk', 'speech', 'playful', 'none'),
  e('094', 'ash', 'zara', 'cat_banter', 'the-game-that-changed-things', "Or because you don't think first.", 'chapter_open', 'annoyed', 'speech', 'grumpy', 'none'),
  e('095', 'zara', 'ash', 'mom_focused', 'the-game-that-changed-things', 'What do you think Mom would choose?', 'chapter_ambient', 'curious', 'speech', 'curious', 'none'),
  e('096', 'ash', 'zara', 'mom_focused', 'the-game-that-changed-things', 'Something interesting, knowing her.', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'none'),
  e('097', 'zara', 'ash', 'dad_focused', 'the-game-that-changed-things', 'Dad seems to have remembered this game very well.', 'chapter_ambient', 'curious', 'speech', 'curious', 'none'),
  e('098', 'ash', 'zara', 'mom_and_dad', 'the-game-that-changed-things', 'Some games become important memories.', 'chapter_ambient', 'lie_sphinx', 'speech', 'calm', 'none'),
  e('099', 'zara', 'ash', 'cat_banter', 'the-game-that-changed-things', 'Can we play too?', 'chapter_ambient', 'swat_lunge', 'speech', 'playful', 'chirp'),
  e('100', 'ash', 'zara', 'cat_banter', 'the-game-that-changed-things', 'Only if you promise not to cheat.', 'chapter_ambient', 'crouch_stalk', 'speech', 'calm', 'none'),

  // 101–110: Chapter IV — The Bunny Gift
  e('101', 'zara', 'ash', 'mom_focused', 'the-bunny-gift', 'Mom got a bunny! How adorable!', 'chapter_open', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('102', 'ash', 'zara', 'mom_and_dad', 'the-bunny-gift', 'That little bunny certainly made an impression.', 'chapter_open', 'affectionate', 'speech', 'affectionate', 'none'),
  e('103', 'zara', 'ash', 'cat_banter', 'the-bunny-gift', 'Look at its fluffy ears!', 'bunny_landmark', 'curious', 'speech', 'playful', 'chirp'),
  e('104', 'ash', 'zara', 'cat_banter', 'the-bunny-gift', 'You are not adopting the bunny too, are you?', 'bunny_landmark', 'idle_side', 'speech', 'calm', 'none'),
  e('105', 'zara', 'ash', 'cat_banter', 'the-bunny-gift', 'Maybe I just want to sniff it.', 'bunny_landmark', 'sniff_low', 'speech', 'curious', 'none'),
  e('106', 'ash', 'zara', 'cat_banter', 'the-bunny-gift', 'Be gentle, Zara.', 'bunny_landmark', 'idle_front', 'speech', 'calm', 'none'),
  e('107', 'zara', 'ash', 'mom_focused', 'the-bunny-gift', 'I think Mom will smile whenever she sees this.', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'none'),
  e('108', 'ash', 'zara', 'mom_and_dad', 'the-bunny-gift', 'Small gifts can hold beautiful memories.', 'chapter_ambient', 'head_rub', 'speech', 'affectionate', 'purr'),
  e('109', 'zara', 'ash', 'dad_focused', 'the-bunny-gift', 'Dad made a whole page for it!', 'chapter_ambient', 'playful_paw', 'speech', 'playful', 'none'),
  e('110', 'ash', 'zara', 'mom_focused', 'the-bunny-gift', 'Then it must be special to Mom.', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'none'),

  // 111–120: Chapter V — The IKEA Visit
  e('111', 'zara', 'ash', 'mom_and_dad', 'the-ikea-visit', 'So this is the IKEA memory!', 'chapter_open', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('112', 'ash', 'zara', 'site_play', 'the-ikea-visit', 'There are so many things to explore.', 'chapter_open', 'curious', 'speech', 'curious', 'none'),
  e('113', 'zara', 'ash', 'cat_banter', 'the-ikea-visit', 'I want to inspect every corner.', 'chapter_ambient', 'trot_side', 'speech', 'playful', 'none'),
  e('114', 'ash', 'zara', 'cat_banter', 'the-ikea-visit', "Please don't climb everything.", 'chapter_ambient', 'annoyed', 'speech', 'grumpy', 'none'),
  e('115', 'zara', 'ash', 'cat_banter', 'the-ikea-visit', 'But exploring is my job!', 'chapter_ambient', 'playful_paw', 'speech', 'playful', 'none'),
  e('116', 'ash', 'zara', 'cat_banter', 'the-ikea-visit', 'I think a soft sofa would suit us.', 'chapter_ambient', 'lie_sphinx', 'speech', 'calm', 'none'),
  e('117', 'zara', 'ash', 'mom_and_dad', 'the-ikea-visit', 'Mom and Dad have another memory together.', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'none'),
  e('118', 'ash', 'zara', 'mom_and_dad', 'the-ikea-visit', 'September tenth. A day preserved in their story.', 'chapter_ambient', 'idle_front', 'speech', 'calm', 'none'),
  e('119', 'zara', 'ash', 'site_play', 'the-ikea-visit', 'Look at all these photographs!', 'chapter_ambient', 'excited_perk', 'speech', 'playful', 'none'),
  e('120', 'ash', 'zara', 'site_play', 'the-ikea-visit', "Let's stay here and admire them.", 'chapter_ambient', 'idle_side', 'speech', 'calm', 'none'),

  // 121–130: Chapter VI — The Night We Took The Long Way
  e('121', 'zara', 'ash', 'dad_focused', 'the-night-we-took-the-long-way', 'Ash, Dad went all the way to Sarjapur!', 'chapter_open', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('122', 'ash', 'zara', 'dad_focused', 'the-night-we-took-the-long-way', 'With Shahul, through the cold and rain.', 'chapter_open', 'idle_side', 'speech', 'calm', 'none'),
  e('123', 'zara', 'ash', 'dad_focused', 'the-night-we-took-the-long-way', "Forty-five kilometres there and back? That's a long journey!", 'chapter_ambient', 'curious', 'speech', 'curious', 'none'),
  e('124', 'ash', 'zara', 'cat_banter', 'the-night-we-took-the-long-way', 'I would have preferred a warm blanket.', 'chapter_ambient', 'cuddle_curl', 'speech', 'calm', 'none'),
  e('125', 'zara', 'ash', 'cat_banter', 'the-night-we-took-the-long-way', 'You prefer a warm blanket everywhere!', 'chapter_ambient', 'playful_paw', 'speech', 'playful', 'none'),
  e('126', 'ash', 'zara', 'cat_banter', 'the-night-we-took-the-long-way', 'Someone has to appreciate comfort.', 'chapter_ambient', 'lie_sphinx', 'speech', 'calm', 'none'),
  e('127', 'zara', 'ash', 'site_play', 'the-night-we-took-the-long-way', 'Look! The little motorcycle is moving!', 'sarjapur_route', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('128', 'ash', 'zara', 'site_play', 'the-night-we-took-the-long-way', "Let's follow its route.", 'sarjapur_route', 'curious', 'speech', 'calm', 'none'),
  e('129', 'zara', 'ash', 'dad_focused', 'the-night-we-took-the-long-way', 'They made it back!', 'sarjapur_route', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('130', 'ash', 'zara', 'dad_focused', 'the-night-we-took-the-long-way', 'A long night becomes a lasting memory.', 'sarjapur_route', 'affectionate', 'speech', 'affectionate', 'none'),

  // 131–140: Chapter VII — Our First Date
  e('131', 'ash', 'zara', 'mom_and_dad', 'our-first-date', "Mom and Dad's first date.", 'chapter_open', 'affectionate', 'speech', 'affectionate', 'trill'),
  e('132', 'zara', 'ash', 'mom_and_dad', 'our-first-date', 'This chapter feels special!', 'chapter_open', 'excited_perk', 'speech', 'affectionate', 'chirp'),
  e('133', 'ash', 'zara', 'mom_and_dad', 'our-first-date', 'Dad made something by hand for Mom.', 'chapter_ambient', 'head_rub', 'speech', 'affectionate', 'purr'),
  e('134', 'zara', 'ash', 'mom_and_dad', 'our-first-date', "The diary! That's such a thoughtful keepsake.", 'chapter_ambient', 'curious', 'speech', 'affectionate', 'none'),
  e('135', 'ash', 'zara', 'mom_and_dad', 'our-first-date', 'Some gifts carry more than their pages.', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'none'),
  e('136', 'zara', 'ash', 'mom_focused', 'our-first-date', 'I wonder what Mom remembers most.', 'chapter_ambient', 'curious', 'thought', 'curious', 'none'),
  e('137', 'ash', 'zara', 'mom_and_dad', 'our-first-date', 'Perhaps the little details matter most.', 'chapter_ambient', 'idle_front', 'speech', 'calm', 'none'),
  e('138', 'zara', 'ash', 'cat_banter', 'our-first-date', 'Can we sit together and read this page?', 'chapter_ambient', 'nose_greet', 'speech', 'affectionate', 'none'),
  e('139', 'ash', 'zara', 'cat_banter', 'our-first-date', 'Of course. This one deserves a slow look.', 'chapter_ambient', 'cuddle_curl', 'speech', 'affectionate', 'purr'),
  e('140', 'zara', 'ash', 'mom_and_dad', 'our-first-date', 'I like happy memories.', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'none'),

  // 141–150: Chapter VIII — Our Outings
  e('141', 'zara', 'ash', 'site_play', 'our-outings', 'Another adventure!', 'chapter_open', 'excited_perk', 'speech', 'playful', 'chirp'),
  e('142', 'ash', 'zara', 'mom_and_dad', 'our-outings', 'How many places have Mom and Dad explored?', 'chapter_open', 'curious', 'speech', 'curious', 'none'),
  e('143', 'zara', 'ash', 'site_play', 'our-outings', 'There are so many photographs to see!', 'chapter_ambient', 'playful_paw', 'speech', 'playful', 'none'),
  e('144', 'ash', 'zara', 'mom_and_dad', 'our-outings', 'Every outing has its own little story.', 'chapter_ambient', 'idle_side', 'speech', 'calm', 'none'),
  e('145', 'zara', 'ash', 'mom_and_dad', 'our-outings', "Let's find our favourite memory.", 'chapter_ambient', 'curious', 'speech', 'playful', 'none'),
  e('146', 'ash', 'zara', 'mom_focused', 'our-outings', 'I like the ones where Mom is smiling.', 'chapter_ambient', 'affectionate', 'speech', 'affectionate', 'purr'),
  e('147', 'zara', 'ash', 'dad_focused', 'our-outings', 'Dad really kept all these moments!', 'chapter_ambient', 'excited_perk', 'speech', 'playful', 'none'),
  e('148', 'ash', 'zara', 'mom_and_dad', 'our-outings', 'He wanted Mom to have a place for them.', 'chapter_ambient', 'head_rub', 'speech', 'affectionate', 'purr'),
  e('149', 'zara', 'ash', 'site_play', 'our-outings', 'Can we explore one more photograph?', 'chapter_ambient', 'playful_paw', 'speech', 'playful', 'none'),
  e('150', 'ash', 'zara', 'site_play', 'our-outings', "Of course. There's always room for another memory.", 'chapter_ambient', 'idle_front', 'speech', 'affectionate', 'none'),
];

export const DIALOGUE_BY_ID: ReadonlyMap<string, DialogueEntry> = new Map(
  DIALOGUE_ENTRIES.map((entry) => [entry.id, entry])
);

function amb(
  threadId: string,
  dialogueIds: readonly string[],
  turn1Topic: DialogueTopic,
  triggerType: DialogueTriggerType,
  chapterSpecific: boolean,
  chapterScope: DialogueScope,
  activityMode: Exclude<DialogueActivityMode, 'n/a'>
): DialogueThread {
  return {
    threadId,
    dialogueIds,
    turn1Topic,
    triggerType,
    ambientEligible: true,
    eventLocked: false,
    chapterSpecific,
    chapterScope,
    activityMode,
    priorityTier: 3,
  };
}

function evt(
  threadId: string,
  dialogueIds: readonly string[],
  turn1Topic: DialogueTopic,
  triggerType: DialogueTriggerType,
  chapterSpecific: boolean,
  chapterScope: DialogueScope,
  priorityTier: DialoguePriorityTier
): DialogueThread {
  return {
    threadId,
    dialogueIds,
    turn1Topic,
    triggerType,
    ambientEligible: false,
    eventLocked: true,
    chapterSpecific,
    chapterScope,
    activityMode: 'n/a',
    priorityTier,
  };
}

/**
 * Complete 80-Thread Eligibility Registry (Exact Partition of All 150 Entries):
 * - 46 Ambient-Eligible Threads (24 global/section + 22 chapter-local)
 * - 34 Strictly Event-Locked Threads (0 overlap; never selected by ambient weighting)
 */
export const DIALOGUE_THREADS: readonly DialogueThread[] = [
  // --- A. AMBIENT-ELIGIBLE THREADS (46 TOTAL: 24 GLOBAL/SECTION + 22 CHAPTER-LOCAL) ---
  // Global / Section Ambient (24)
  amb('T-AMB-MOM-01', ['004'], 'mom_focused', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-MOM-02', ['005'], 'mom_focused', 'spontaneous', false, 'global', 'active'),
  amb('T-AMB-MOM-03', ['006'], 'mom_focused', 'idle', false, 'global', 'idle'),
  amb('T-AMB-MOM-04', ['012'], 'mom_focused', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-MOM-05', ['015'], 'mom_focused', 'idle', false, 'global', 'idle'),
  amb('T-AMB-MOM-06', ['016'], 'mom_focused', 'idle', false, 'things-we-hold-dear', 'idle'),
  amb('T-AMB-MOM-07', ['018'], 'mom_focused', 'idle', false, 'global', 'idle'),
  amb('T-AMB-MOM-08', ['019'], 'mom_focused', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-MOM-09', ['020'], 'mom_focused', 'spontaneous', false, 'global', 'active'),
  amb('T-AMB-MOM-10', ['069', '070'], 'mom_focused', 'idle_reading', false, 'global', 'idle'),
  amb('T-AMB-MD-01', ['009'], 'mom_and_dad', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-MD-02', ['017'], 'mom_and_dad', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-MD-03', ['029'], 'mom_and_dad', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-DAD-01', ['021'], 'dad_focused', 'spontaneous', false, 'global', 'active'),
  amb('T-AMB-DAD-02', ['022'], 'dad_focused', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-DAD-03', ['024'], 'dad_focused', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-DAD-04', ['026'], 'dad_focused', 'spontaneous', false, 'global', 'both'),
  amb('T-AMB-DAD-05', ['028'], 'dad_focused', 'spontaneous', false, 'global', 'active'),
  amb('T-AMB-DAD-06', ['059', '060'], 'dad_focused', 'site_appreciation', false, 'global', 'both'),
  amb('T-AMB-CAT-01', ['031', '032', '033', '034'], 'cat_banter', 'two_cat_play', false, 'global', 'both'),
  amb('T-AMB-CAT-02', ['043', '044', '045', '046'], 'cat_banter', 'two_cat_spot', false, 'global', 'both'),
  amb('T-AMB-SITE-01', ['053', '054'], 'site_play', 'explore_pair', false, 'global', 'active'),
  amb('T-AMB-SITE-02', ['063'], 'site_play', 'idle_prompt', false, 'global', 'both'),
  amb('T-AMB-SITE-03', ['064'], 'site_play', 'idle_prompt', false, 'global', 'both'),

  // Chapter-Local Ambient (22 across Chapters I–VIII)
  amb('T-CH1-AMB-01', ['073', '074', '075'], 'mom_and_dad', 'chapter_ambient', true, 'the-day-of-raised-hands', 'both'),
  amb('T-CH1-AMB-02', ['076', '077'], 'mom_and_dad', 'chapter_ambient', true, 'the-day-of-raised-hands', 'both'),
  amb('T-CH1-AMB-03', ['078', '079', '080'], 'cat_banter', 'chapter_ambient', true, 'the-day-of-raised-hands', 'both'),

  amb('T-CH2-AMB-01', ['084', '085'], 'mom_and_dad', 'chapter_ambient', true, 'the-first-hello', 'both'),
  amb('T-CH2-AMB-02', ['086', '087', '088'], 'mom_and_dad', 'chapter_ambient', true, 'the-first-hello', 'both'),
  amb('T-CH2-AMB-03', ['089', '090'], 'mom_focused', 'chapter_ambient', true, 'the-first-hello', 'both'),

  amb('T-CH3-AMB-01', ['095', '096'], 'mom_focused', 'chapter_ambient', true, 'the-game-that-changed-things', 'both'),
  amb('T-CH3-AMB-02', ['097', '098'], 'dad_focused', 'chapter_ambient', true, 'the-game-that-changed-things', 'both'),
  amb('T-CH3-AMB-03', ['099', '100'], 'cat_banter', 'chapter_ambient', true, 'the-game-that-changed-things', 'both'),

  amb('T-CH4-AMB-01', ['107', '108'], 'mom_focused', 'chapter_ambient', true, 'the-bunny-gift', 'both'),
  amb('T-CH4-AMB-02', ['109', '110'], 'dad_focused', 'chapter_ambient', true, 'the-bunny-gift', 'both'),

  amb('T-CH5-AMB-01', ['113', '114', '115', '116'], 'cat_banter', 'chapter_ambient', true, 'the-ikea-visit', 'both'),
  amb('T-CH5-AMB-02', ['117', '118'], 'mom_and_dad', 'chapter_ambient', true, 'the-ikea-visit', 'both'),
  amb('T-CH5-AMB-03', ['119', '120'], 'site_play', 'chapter_ambient', true, 'the-ikea-visit', 'both'),

  amb('T-CH6-AMB-01', ['123', '124', '125', '126'], 'dad_focused', 'chapter_ambient', true, 'the-night-we-took-the-long-way', 'both'),

  amb('T-CH7-AMB-01', ['133', '134', '135'], 'mom_and_dad', 'chapter_ambient', true, 'our-first-date', 'both'),
  amb('T-CH7-AMB-02', ['136', '137'], 'mom_focused', 'chapter_ambient', true, 'our-first-date', 'both'),
  amb('T-CH7-AMB-03', ['138', '139', '140'], 'cat_banter', 'chapter_ambient', true, 'our-first-date', 'both'),

  amb('T-CH8-AMB-01', ['143', '144'], 'site_play', 'chapter_ambient', true, 'our-outings', 'both'),
  amb('T-CH8-AMB-02', ['145', '146'], 'mom_and_dad', 'chapter_ambient', true, 'our-outings', 'both'),
  amb('T-CH8-AMB-03', ['147', '148'], 'dad_focused', 'chapter_ambient', true, 'our-outings', 'both'),
  amb('T-CH8-AMB-04', ['149', '150'], 'site_play', 'chapter_ambient', true, 'our-outings', 'both'),

  // --- B. STRICTLY EVENT-LOCKED THREADS (34 TOTAL — EXCLUDED FROM AMBIENT WEIGHTING) ---
  evt('T-HOME-01', ['001'], 'mom_focused', 'homepage_greeting', false, 'home', 2),
  evt('T-HOME-02', ['002'], 'mom_focused', 'homepage_greeting', false, 'home', 2),
  evt('T-HOME-03', ['003'], 'mom_focused', 'homepage_greeting', false, 'home', 2),
  evt('T-HOME-04', ['007'], 'mom_focused', 'homepage_greeting', false, 'home', 2),
  evt('T-HOME-05', ['013'], 'mom_focused', 'homepage_greeting', false, 'home', 2),

  evt('T-TOUCH-01', ['008'], 'mom_focused', 'touch_pet', false, 'global', 1),
  evt('T-TOUCH-02', ['011'], 'mom_focused', 'touch_tap', false, 'global', 1),
  evt('T-TOUCH-03', ['014'], 'mom_focused', 'touch_tap', false, 'global', 1),
  evt('T-TOUCH-04', ['065'], 'site_play', 'touch_pet', false, 'global', 1),
  evt('T-TOUCH-05', ['066'], 'site_play', 'touch_pet', false, 'global', 1),

  evt('T-SEC-01', ['010'], 'mom_focused', 'page_opened', false, 'special-memories', 1),

  evt('T-ACT-01', ['023'], 'dad_focused', 'explore', false, 'global', 3),
  evt('T-ACT-02', ['025'], 'dad_focused', 'perch_arrive', false, 'global', 3),
  evt('T-ACT-03', ['027'], 'dad_focused', 'explore_sniff', false, 'global', 3),
  evt('T-ACT-04', ['030'], 'dad_focused', 'play_finish', false, 'global', 3),

  evt('T-EVT-CHASE', ['035', '036', '037', '038'], 'cat_banter', 'two_cat_chase', false, 'global', 3),
  evt('T-EVT-REUNION', ['039', '040'], 'cat_banter', 'two_cat_reunion', false, 'global', 3),
  evt('T-EVT-CUDDLE', ['041', '042'], 'cat_banter', 'two_cat_cuddle', false, 'global', 3),
  evt('T-EVT-WAKE', ['047', '048', '049', '050'], 'cat_banter', 'two_cat_wake_play', false, 'global', 3),

  evt('T-NAV-01', ['051', '052'], 'site_play', 'route_change', false, 'global', 1),
  evt('T-BOOK-01', ['055', '056'], 'site_play', 'page_turn', false, 'how-it-started', 2),
  evt('T-PHOTO-01', ['057', '058'], 'site_play', 'photo_non_obstructive', false, 'global', 2),
  evt('T-PHOTO-02', ['067', '068'], 'site_play', 'photo_non_obstructive', false, 'global', 2),
  evt('T-SCROLL-01', ['061', '062'], 'site_play', 'scroll_burst', false, 'global', 2),

  evt('T-CH1-OPEN', ['071', '072'], 'mom_and_dad', 'chapter_open', true, 'the-day-of-raised-hands', 1),
  evt('T-CH2-OPEN', ['081', '082', '083'], 'mom_and_dad', 'chapter_open', true, 'the-first-hello', 1),
  evt('T-CH3-OPEN', ['091', '092', '093', '094'], 'cat_banter', 'chapter_open', true, 'the-game-that-changed-things', 1),
  evt('T-CH4-OPEN', ['101', '102'], 'mom_focused', 'chapter_open', true, 'the-bunny-gift', 1),
  evt('T-CH4-BUNNY', ['103', '104', '105', '106'], 'cat_banter', 'bunny_landmark', true, 'the-bunny-gift', 2),
  evt('T-CH5-OPEN', ['111', '112'], 'mom_and_dad', 'chapter_open', true, 'the-ikea-visit', 1),
  evt('T-CH6-OPEN', ['121', '122'], 'dad_focused', 'chapter_open', true, 'the-night-we-took-the-long-way', 1),
  evt('T-CH6-ROUTE', ['127', '128', '129', '130'], 'site_play', 'sarjapur_route', true, 'the-night-we-took-the-long-way', 2),
  evt('T-CH7-OPEN', ['131', '132'], 'mom_and_dad', 'chapter_open', true, 'our-first-date', 1),
  evt('T-CH8-OPEN', ['141', '142'], 'site_play', 'chapter_open', true, 'our-outings', 1),
];

export const THREAD_BY_ID: ReadonlyMap<string, DialogueThread> = new Map(
  DIALOGUE_THREADS.map((thread) => [thread.threadId, thread])
);

export const AMBIENT_THREADS: readonly DialogueThread[] = DIALOGUE_THREADS.filter(
  (t) => t.ambientEligible && !t.eventLocked
);

export const EVENT_LOCKED_THREADS: readonly DialogueThread[] = DIALOGUE_THREADS.filter(
  (t) => t.eventLocked && !t.ambientEligible
);

export function getThreadEntries(thread: DialogueThread): DialogueEntry[] {
  return thread.dialogueIds.map((id) => {
    const entry = DIALOGUE_BY_ID.get(id);
    if (!entry) {
      throw new Error(`Missing dialogue entry ${id} referenced by thread ${thread.threadId}`);
    }
    return entry;
  });
}
