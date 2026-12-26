import type { BeginningsChapterId } from '../../data/beginningsBook';

export type PetId = 'zara' | 'ash';

export type PetState =
  | 'IDLE'
  | 'WALKING'
  | 'TROTTING'
  | 'RUNNING'
  | 'SPRINTING'
  | 'BRAKING'
  | 'JUMPING'
  | 'POUNCING'
  | 'SITTING'
  | 'SLEEPING'
  | 'WAKING'
  | 'GROOMING'
  | 'STRETCHING'
  | 'SNIFFING'
  | 'OBSERVING'
  | 'PLAYING'
  | 'WRESTLING'
  | 'CUDDLING'
  | 'HIDING'
  | 'EXPLORING'
  | 'INTERACTING'
  | 'FOLLOWING'
  | 'AFFECTIONATE'
  | 'ANNOYED'
  | 'RECONCILING'
  | 'STARTLED'
  | 'RESTING'
  | 'LEAVING'
  | 'RETURNING';

export type PetFacing = 'left' | 'right' | 'front' | 'back';

export type PetSpeedTier = 'rest' | 'slow' | 'normal' | 'trot' | 'sprint';

export type PetAnimationClip =
  | 'idle_front'
  | 'idle_side'
  | 'sit'
  | 'walk_slow'
  | 'walk_side'
  | 'walk_front'
  | 'walk_back'
  | 'trot_side'
  | 'run_side'
  | 'crouch_stalk'
  | 'jump_takeoff'
  | 'jump_leap'
  | 'jump_land'
  | 'pounce'
  | 'brake_stop'
  | 'glance_back'
  | 'turn_pivot'
  | 'roll_side'
  | 'wrestle'
  | 'swat_lunge'
  | 'lie_sphinx'
  | 'cuddle_curl'
  | 'sleep'
  | 'stretch'
  | 'groom'
  | 'groom_face'
  | 'wake_shake'
  | 'sniff_low'
  | 'curious'
  | 'playful_paw'
  | 'affectionate'
  | 'startled'
  | 'nose_greet'
  | 'head_rub'
  | 'annoyed'
  | 'turn_away'
  | 'excited_perk'
  | 'hide_peek'
  | 'groom_partner';

export type RelationshipSequence =
  | 'nose_greeting'
  | 'slow_blink_exchange'
  | 'head_rub'
  | 'sit_side_by_side'
  | 'mutual_groom'
  | 'following'
  | 'playful_chase'
  | 'play_wrestle'
  | 'cuddle_together'
  | 'mild_disagreement'
  | 'reconcile'
  | 'pounce_ambush'
  | 'toy_play'
  | 'watch_sleeping'
  | 'sleep_together'
  | 'wake_together'
  | 'playful_startle'
  | 'look_at_reader';

export type ZaraMood =
  | 'curious'
  | 'playful'
  | 'mischievous'
  | 'excited'
  | 'affectionate'
  | 'attention_seeking'
  | 'sleepy'
  | 'sulky'
  | 'surprised'
  | 'proud'
  | 'restless'
  | 'content';

export type AshMood =
  | 'calm'
  | 'observant'
  | 'affectionate'
  | 'protective'
  | 'slightly_grumpy'
  | 'amused'
  | 'sleepy'
  | 'content'
  | 'concerned'
  | 'playful'
  | 'curious'
  | 'gentle';

export type PetMood = ZaraMood | AshMood;

export type PetDialogueFrequency = 'quiet' | 'balanced' | 'chatty';

export type PetPresenceMode = 'dynamic' | 'both' | 'zara' | 'ash';

export type PetSiteSection =
  | 'home'
  | 'how-it-started'
  | 'special-memories'
  | 'things-we-hold-dear'
  | 'chapter-standalone'
  | 'secret-chamber'
  | 'person-story'
  | 'other';

export interface PetPreferences {
  enabled: boolean;
  soundEnabled: boolean;
  reducedAnimation: boolean;
  presenceMode: PetPresenceMode;
  dragEnabled: boolean;
  dialogueFrequency: PetDialogueFrequency;
  contextualReactionsEnabled: boolean;
}

export type PetSuggestionActionId =
  | 'open_chapters_directory'
  | 'open_beginnings_book'
  | 'open_special_memories'
  | 'open_things_we_hold_dear'
  | 'scroll_to_letter_corridor'
  | 'open_first_date_map'
  | 'open_current_gallery'
  | 'open_media_section';

export interface PetSuggestionAction {
  actionId: PetSuggestionActionId;
  label: string;
  targetRoute?: string;
  targetHash?: string;
  requiresExplicitClick: true;
}

export interface PetDialogueBubble {
  id: number;
  petId: PetId;
  text: string;
  tone: 'playful' | 'calm' | 'affectionate' | 'curious' | 'grumpy';
  bubbleStyle: 'speech' | 'thought';
  dialogueId?: string;
  threadId?: string;
  mood?: PetMood;
  suggestion?: PetSuggestionAction;
  dismissalPolicy?: 'auto' | 'manual_or_auto';
  expiresAt: number;
}

export interface PawPrintMark {
  id: number;
  petId: PetId;
  x: number;
  y: number;
  angle: number;
  createdAt: number;
}

export interface PetToyProp {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
}

export interface PetWaypoint {
  x: number;
  y: number;
  speedTier: PetSpeedTier;
  /** Optional parabolic jump height in px when leaping to this waypoint */
  jumpArcPx?: number;
  /** Whether the jump is a downward pounce attack vs graceful leap */
  jumpKind?: 'leap' | 'pounce';
  /** Optional facing once arriving at this waypoint */
  facingOnArrive?: PetFacing;
  /** Optional clip once arriving at this waypoint */
  clipOnArrive?: PetAnimationClip;
}

export type PetSurfaceKind = 'floor' | 'margin' | 'perch' | 'hide-edge' | 'landmark';

export type SemanticContextKind =
  | 'navigation'
  | 'chapter-card'
  | 'book-control'
  | 'photo'
  | 'video'
  | 'soundtrack'
  | 'memory-card'
  | 'favourite'
  | 'birthday-corridor'
  | 'corridor-station'
  | 'birthday-letter'
  | 'first-date-map'
  | 'first-date-stop'
  | 'peony-floral'
  | 'secret-chamber'
  | 'person-archive'
  | 'story-section';

export interface SemanticInteractionTarget {
  contextKind: SemanticContextKind;
  targetId: string;
  action?: string;
  label?: string;
  rect?: { x: number; y: number; width: number; height: number };
  timestamp: number;
}

/**
 * High-frequency 60fps kinematic state kept outside React Context
 * so smooth movement, jumping arcs, braking, wrestling tumbles, and
 * speed-coupled sprite frame stepping run at 60fps with zero React thrashing.
 */
export interface PetKinematicState {
  id: PetId;
  present: boolean;
  isDragging: boolean;
  x: number;
  y: number;
  /** Jump height above ground baseline in CSS px (>= 0) */
  z: number;
  vx: number;
  vy: number;
  vz: number;
  speed: number;
  speedTier: PetSpeedTier;
  facing: PetFacing;
  clip: PetAnimationClip;
  surface: PetSurfaceKind;
  /** Squash & stretch multipliers for jump anticipation, takeoff, landing & wrestling */
  squashX: number;
  squashY: number;
  tiltDeg: number;
  /** Extra playful tumble/hop offset used during wrestling or startle */
  offsetX: number;
  offsetY: number;
  /** Speed-coupled continuous frame phase */
  stridePhase: number;
  /** Remaining phase timers (ms) */
  jumpPhase: 'none' | 'crouch' | 'air' | 'land';
  jumpPhaseTimerMs: number;
  jumpKind: 'leap' | 'pounce';
  pendingJumpTarget: { x: number; y: number; peakPx: number; kind: 'leap' | 'pounce' } | null;
  brakeTimerMs: number;
  pivotTimerMs: number;
  wrestlePhase: number;
  /** Current waypoint queue */
  waypoints: PetWaypoint[];
  /** Look target for subtle gaze tracking */
  lookTarget: { x: number; y: number } | null;
  headTiltDeg: number;
  blinking: boolean;
  slowBlinking: boolean;
  purring: boolean;
}

export interface PetEntity {
  id: PetId;
  present: boolean;
  entering: boolean;
  leaving: boolean;
  entryEdge: 'left' | 'right';
  state: PetState;
  clip: PetAnimationClip;
  facing: PetFacing;
  /** Viewport X in CSS px (center of cat) — synced on discrete events / low-freq checkpoints */
  x: number;
  /** Viewport Y in CSS px (bottom baseline / paws of cat) */
  y: number;
  targetX: number;
  targetY: number;
  speedPxPerSec: number;
  speedTier: PetSpeedTier;
  surface: PetSurfaceKind;
  stateChangedAt: number;
  stateDurationMs: number;
  stateCooldowns: Partial<Record<PetState, number>>;
  /** Secondary expressive channels */
  blinking: boolean;
  slowBlinking: boolean;
  purring: boolean;
  earPerk: number;
  headTiltDeg: number;
  lookTarget: { x: number; y: number } | null;
  microCue: 'none' | 'heart' | 'zzz' | 'question' | 'exclaim' | 'purr' | 'blink' | 'annoyed';
  /** Session-only interaction affinity (never persisted externally) */
  sessionInteractions: number;
  lastInteractedAt: number;
  /** Optional drag override */
  isDragging: boolean;
}

/**
 * Session-only bounded mood & internal needs state per cat.
 * Never persisted externally and never infers human user emotions.
 */
export interface PetMoodSnapshot {
  petId: PetId;
  currentMood: PetMood;
  previousMood: PetMood;
  moodReason: string;
  moodSince: number;
  moodUntil: number;
  /** Bounded internal state dimensions (0..100) */
  energy: number;
  curiosity: number;
  playfulness: number;
  affectionSeeking: number;
  comfort: number;
  socialInterest: number;
  restNeed: number;
  recentBehaviourHistory: string[];
}

/**
 * In-session social memory between Zara & Ash (never sent off-device or stored permanently).
 * Shapes willingness to play, cuddle, groom, walk away, search, or reconcile naturally.
 */
export interface RelationshipMemory {
  lastInitiator: PetId | null;
  recentAffectionCount: number;
  recentPlayCount: number;
  disagreementCount: number;
  walkedAwayBy: PetId | null;
  walkedAwayUntil: number;
  searchingFor: PetId | null;
  willingness: Record<PetId, number>; // 0..100
  restingTogether: boolean;
  lastMutualActionAt: number;
  distancePx: number;
}

export interface RelationshipState {
  activeSequence: RelationshipSequence | null;
  startedAt: number;
  durationMs: number;
  step: number;
  initiator: PetId | null;
  affectionScore: number; // 0..100 local mood warmth
  lastSequenceAt: number;
  lastSequenceType: RelationshipSequence | null;
  memory: RelationshipMemory;
}

export interface PetContextSnapshot {
  pathname: string;
  pageId: string;
  section: PetSiteSection;
  semanticSectionId: string | null;
  visibleSectionIds: string[];
  bookOpen: boolean;
  activeChapterId: BeginningsChapterId | null;
  activePageNumber: number | null;
  videoPlaying: boolean;
  soundtrackPlaying: boolean;
  lightboxOpen: boolean;
  letterOpen: boolean;
  letterCharacterName: string | null;
  letterNarrationPlaying: boolean;
  readingFocusActive: boolean;
  modalOpen: boolean;
  sarjapurRouteActive: boolean;
  sarjapurPhase: string | null;
  firstDateMapActive: boolean;
  firstDateStopTitle: string | null;
  bunnyVisible: boolean;
  hoveredTarget: SemanticInteractionTarget | null;
  lastClickedTarget: SemanticInteractionTarget | null;
  lastInteractionKind: string | null;
  lastUserActivityAt: number;
  lastScrollAt: number;
  lastScrollDeltaY: number;
  lastPageTurnAt: number;
  revisitedChapter: boolean;
  visitedSections: string[];
  acceptedSuggestionIds: PetSuggestionActionId[];
  dismissedSuggestionIds: PetSuggestionActionId[];
}
