import type { BeginningsChapterId } from '../../data/beginningsBook';
import type {
  PetAnimationClip,
  PetDialogueFrequency,
  PetId,
  PetMood,
  PetSiteSection,
  PetSuggestionAction,
  PetSuggestionActionId,
  RelationshipSequence,
} from './petTypes';
import {
  ALL_DIALOGUE_TOPICS,
  AMBIENT_CATEGORY_WEIGHTS,
  AMBIENT_THREADS,
  DIALOGUE_PACING_CONFIG,
  THREAD_BY_ID,
  getThreadEntries,
  type DialogueEntry,
  type DialoguePriorityTier,
  type DialogueScope,
  type DialogueThread,
  type DialogueTopic,
} from './petDialogueRegistry';
import {
  type CanonicalDialogueScenario,
  type ExtendedDialogueEntry,
  type ExtendedDialogueTrigger,
  type RotationPoolTrack,
} from './dialogues';
import { MemoryPersistenceAdapter } from './PetDialoguePersistence';
import {
  PetDialogueRotationEngine,
  type ReservedDialogueSelection,
} from './PetDialogueRotationEngine';

export interface ActiveTurnPayload {
  thread: DialogueThread;
  entry: DialogueEntry;
  turnIndex: number;
  totalTurns: number;
  durationMs: number;
  token: number;
  mood?: PetMood;
  animationClip?: PetAnimationClip;
  linkedSequence?: RelationshipSequence;
  suggestion?: PetSuggestionAction;
  dismissalPolicy?: 'auto' | 'manual_or_auto';
  reservationToken?: string;
  scenario?: CanonicalDialogueScenario;
  isResumedConversation?: boolean;
}

export interface DialogueContextState {
  section: PetSiteSection;
  semanticSectionId?: string | null;
  activeChapterId: BeginningsChapterId | null;
  presentPets?: Readonly<Record<PetId, boolean>>;
  moods?: Partial<Record<PetId, PetMood>>;
  dialogueFrequency?: PetDialogueFrequency;
  contextualReactionsEnabled?: boolean;
  readingFocusActive?: boolean;
  letterOpen?: boolean;
  letterNarrationPlaying?: boolean;
  soundtrackPlaying?: boolean;
  visitedSections?: readonly string[];
  acceptedSuggestionIds?: readonly PetSuggestionActionId[];
  dismissedSuggestionIds?: readonly PetSuggestionActionId[];
}

export interface AmbientSelectionResult {
  thread: DialogueThread;
  poolKind: 'chapter_local' | 'global' | 'global_fallback';
  activityMode: 'active' | 'idle';
  eligibleCategories: DialogueTopic[];
  renormalizedWeights: Record<DialogueTopic, number>;
  selectedCategory: DialogueTopic;
  candidateCountBeforeAntiRepeat: number;
  candidateCountAfterAntiRepeat: number;
}

export interface CatDialogueManagerOptions {
  rotationEngine?: PetDialogueRotationEngine;
  confirmMode?: 'auto' | 'explicit';
  nowFn?: () => number;
  rngFn?: () => number;
  setTimeoutFn?: (cb: () => void, ms: number) => unknown;
  clearTimeoutFn?: (handle: unknown) => void;
  onEmitTurn: (payload: ActiveTurnPayload) => void;
  onClearBubbles: () => void;
  onThreadStarted?: (thread: DialogueThread, tier: DialoguePriorityTier) => void;
  onThreadCompleted?: (thread: DialogueThread, tier: DialoguePriorityTier) => void;
  onAmbientChoreographyTrigger?: (trigger: 'two_cat_play' | 'two_cat_spot' | 'explore_pair') => void;
}

export type EventLockedChoreographyTrigger =
  | 'two_cat_chase'
  | 'two_cat_reunion'
  | 'two_cat_cuddle'
  | 'two_cat_wake_play'
  | 'explore'
  | 'perch_arrive'
  | 'explore_sniff'
  | 'play_finish'
  | 'relationship.invite'
  | 'relationship.sequence.complete'
  | 'partner.approach'
  | 'partner.rest';

export function resolveActiveContextScenario(ctx: {
  section: PetSiteSection;
  semanticSectionId?: string | null;
  activeChapterId: BeginningsChapterId | null;
}): CanonicalDialogueScenario {
  if (
    ctx.activeChapterId === 'our-first-date' ||
    ctx.activeChapterId === 'our-outings' ||
    ctx.semanticSectionId === 'first-date-map'
  ) {
    return 'first_date_map_outings';
  }
  if (ctx.semanticSectionId === 'birthday-film') {
    return 'videos_music';
  }
  if (ctx.semanticSectionId === 'photo-archive') {
    return 'photos_galleries';
  }
  if (ctx.semanticSectionId === 'birthday-corridor' || ctx.section === 'person-story') {
    return 'letter_corridor';
  }
  if (
    ctx.section === 'how-it-started' ||
    ctx.section === 'chapter-standalone' ||
    ctx.semanticSectionId === 'beginnings-book'
  ) {
    return 'digital_book_chapters';
  }
  if (
    ctx.section === 'special-memories' ||
    ctx.semanticSectionId === 'special-memories-cricket'
  ) {
    return 'special_memories_cricket';
  }
  if (
    ctx.section === 'things-we-hold-dear' ||
    ctx.semanticSectionId === 'things-we-hold-dear' ||
    ctx.semanticSectionId === 'birthday-countdown'
  ) {
    return 'things_we_hold_dear_birthday';
  }
  if (ctx.section === 'home') {
    return 'homepage_navigation';
  }
  return 'moods_idle_return_visits';
}

export function resolveScenarioForTrigger(
  trigger: ExtendedDialogueTrigger,
  ctx: {
    section: PetSiteSection;
    semanticSectionId?: string | null;
    activeChapterId: BeginningsChapterId | null;
  }
): CanonicalDialogueScenario {
  switch (trigger) {
    case 'session.return':
      return ctx.section === 'home' ? 'homepage_navigation' : 'moods_idle_return_visits';
    case 'route.enter':
    case 'navigation.hover.dwell':
      return 'homepage_navigation';
    case 'book.page.turn':
    case 'chapter.section.visible':
    case 'book.open':
    case 'chapter.photo.open':
      return 'digital_book_chapters';
    case 'cricket-memory.open':
    case 'special-memories.section.visible':
    case 'memory-card.hover.dwell':
      return 'special_memories_cricket';
    case 'favourite.hover.dwell':
    case 'birthday-folder.open':
    case 'favourites.section.visible':
      return 'things_we_hold_dear_birthday';
    case 'contributor.station.visible':
    case 'letter.envelope.presented':
    case 'letter-corridor.enter':
      return 'letter_corridor';
    case 'date-map.open':
    case 'date-map.stop.select':
    case 'date-memory.section.visible':
    case 'date-photo.open':
      return 'first_date_map_outings';
    case 'photo.open':
    case 'lightbox.close':
    case 'photo.hover.dwell':
      return 'photos_galleries';
    case 'video.play':
    case 'soundtrack.play':
    case 'video.pause':
    case 'soundtrack.pause':
      return 'videos_music';
    case 'semantic-target.hover.dwell':
    case 'semantic-target.click':
      return 'cursor_hover_click';
    case 'cat.pet':
    case 'cat.head.tap':
    case 'cat.call':
    case 'cat.drag.end':
      return 'petting_direct_interaction';
    case 'relationship.invite':
    case 'relationship.sequence.complete':
    case 'partner.approach':
    case 'partner.rest':
      return 'zara_ash_relationship';
    case 'mood.transition':
    case 'ambient.opportunity':
      return 'moods_idle_return_visits';
    case 'conversation.continue':
    default:
      return resolveActiveContextScenario(ctx);
  }
}

function mapChoreographyToCanonicalTrigger(
  trigger: EventLockedChoreographyTrigger
): ExtendedDialogueTrigger {
  switch (trigger) {
    case 'two_cat_chase':
    case 'two_cat_wake_play':
    case 'relationship.invite':
      return 'relationship.invite';
    case 'two_cat_reunion':
    case 'partner.approach':
      return 'partner.approach';
    case 'two_cat_cuddle':
    case 'partner.rest':
      return 'partner.rest';
    case 'play_finish':
    case 'relationship.sequence.complete':
    case 'explore':
    case 'perch_arrive':
    case 'explore_sniff':
    default:
      return 'relationship.sequence.complete';
  }
}

/**
 * Deterministic seedable PRNG (Mulberry32) used by automated tests and
 * seeded rotation engines.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function applyProgressiveAntiRepeat(
  candidates: readonly DialogueThread[],
  history: readonly string[]
): DialogueThread[] {
  if (candidates.length <= 1 || history.length === 0) {
    return [...candidates];
  }

  const lastId = history[0];
  const withoutImmediate = candidates.filter((t) => t.threadId !== lastId);
  const basePool = withoutImmediate.length > 0 ? withoutImmediate : [...candidates];

  const byCategory = new Map<DialogueTopic, DialogueThread[]>();
  for (const thread of basePool) {
    const bucket = byCategory.get(thread.turn1Topic);
    if (bucket) {
      bucket.push(thread);
    } else {
      byCategory.set(thread.turn1Topic, [thread]);
    }
  }

  const result: DialogueThread[] = [];
  for (const catCandidates of byCategory.values()) {
    if (catCandidates.length <= 1) {
      result.push(...catCandidates);
      continue;
    }

    const catIds = new Set(catCandidates.map((t) => t.threadId));
    const catHistory = history.filter((id) => catIds.has(id));
    if (catHistory.length === 0) {
      result.push(...catCandidates);
      continue;
    }

    let chosen: DialogueThread[] | null = null;
    const maxDepth = Math.min(catHistory.length, catCandidates.length - 1);
    for (let depth = maxDepth; depth >= 1; depth -= 1) {
      const excluded = new Set(catHistory.slice(0, depth));
      const filtered = catCandidates.filter((t) => !excluded.has(t.threadId));
      if (filtered.length > 0) {
        chosen = filtered;
        break;
      }
    }
    result.push(...(chosen ?? catCandidates));
  }

  return result.length > 0 ? result : basePool;
}

export function computeRenormalizedCategoryWeights(
  eligibleCategories: readonly DialogueTopic[]
): Record<DialogueTopic, number> {
  const unique = new Set(eligibleCategories);
  let totalWeight = 0;
  for (const topic of ALL_DIALOGUE_TOPICS) {
    if (unique.has(topic)) {
      totalWeight += AMBIENT_CATEGORY_WEIGHTS[topic];
    }
  }

  const out: Record<DialogueTopic, number> = {
    mom_focused: 0,
    mom_and_dad: 0,
    dad_focused: 0,
    cat_banter: 0,
    site_play: 0,
  };

  if (totalWeight <= 0) return out;
  for (const topic of ALL_DIALOGUE_TOPICS) {
    if (unique.has(topic)) {
      out[topic] = AMBIENT_CATEGORY_WEIGHTS[topic] / totalWeight;
    }
  }
  return out;
}

export class UnifiedAmbientScheduler {
  private ambientTimerId: unknown | null = null;
  private scheduledFireAt: number | null = null;
  private lastUserActivityAt: number;
  private readonly nowFn: () => number;
  private readonly rngFn: () => number;
  private readonly setTimeoutFn: (cb: () => void, ms: number) => unknown;
  private readonly clearTimeoutFn: (handle: unknown) => void;
  private readonly onTick: (mode: 'active' | 'idle') => void;

  constructor(params: {
    nowFn: () => number;
    rngFn: () => number;
    setTimeoutFn: (cb: () => void, ms: number) => unknown;
    clearTimeoutFn: (handle: unknown) => void;
    onTick: (mode: 'active' | 'idle') => void;
  }) {
    this.nowFn = params.nowFn;
    this.rngFn = params.rngFn;
    this.setTimeoutFn = params.setTimeoutFn;
    this.clearTimeoutFn = params.clearTimeoutFn;
    this.onTick = params.onTick;
    this.lastUserActivityAt = this.nowFn();
  }

  public recordUserActivity(at?: number): void {
    this.lastUserActivityAt = at ?? this.nowFn();
  }

  public getLastUserActivityAt(): number {
    return this.lastUserActivityAt;
  }

  public getActivityMode(at?: number): 'active' | 'idle' {
    const now = at ?? this.nowFn();
    const msSince = Math.max(0, now - this.lastUserActivityAt);
    return msSince < DIALOGUE_PACING_CONFIG.activeInactivityThresholdMs ? 'active' : 'idle';
  }

  private frequencyMode: PetDialogueFrequency = 'balanced';

  public setFrequencyMode(mode: PetDialogueFrequency): void {
    this.frequencyMode = mode;
  }

  public computeFreshDelayMs(mode?: 'active' | 'idle'): number {
    const resolvedMode = mode ?? this.getActivityMode();
    const mult =
      this.frequencyMode === 'quiet' ? 1.75 : this.frequencyMode === 'chatty' ? 0.72 : 1.0;
    if (resolvedMode === 'active') {
      const minMs = DIALOGUE_PACING_CONFIG.activeAmbientMinMs;
      const maxMs = Math.max(DIALOGUE_PACING_CONFIG.activeAmbientMaxMs, 40_000);
      return Math.round((minMs + this.rngFn() * (maxMs - minMs)) * mult);
    }
    const minMs = Math.max(DIALOGUE_PACING_CONFIG.idleAmbientMinMs, 45_000);
    const maxMs = Math.max(DIALOGUE_PACING_CONFIG.idleAmbientMaxMs, 75_000);
    return Math.round((minMs + this.rngFn() * (maxMs - minMs)) * mult);
  }

  public clear(): void {
    if (this.ambientTimerId !== null) {
      this.clearTimeoutFn(this.ambientTimerId);
      this.ambientTimerId = null;
      this.scheduledFireAt = null;
    }
  }

  public scheduleNext(minDelayMs = 0): number {
    this.clear();
    const now = this.nowFn();
    const mode = this.getActivityMode(now);
    const freshDelay = this.computeFreshDelayMs(mode);
    const delayMs = Math.max(freshDelay, Math.max(0, Math.ceil(minDelayMs)));
    this.scheduledFireAt = now + delayMs;
    this.ambientTimerId = this.setTimeoutFn(() => {
      this.ambientTimerId = null;
      this.scheduledFireAt = null;
      const fireMode = this.getActivityMode(this.nowFn());
      this.onTick(fireMode);
    }, delayMs);
    return delayMs;
  }

  public getActiveTimerCount(): number {
    return this.ambientTimerId === null ? 0 : 1;
  }

  public getScheduledFireAt(): number | null {
    return this.scheduledFireAt;
  }
}

const CHAPTER_OPEN_THREAD_MAP: Readonly<Record<BeginningsChapterId, string>> = {
  'the-day-of-raised-hands': 'T-CH1-OPEN',
  'the-first-hello': 'T-CH2-OPEN',
  'the-game-that-changed-things': 'T-CH3-OPEN',
  'the-bunny-gift': 'T-CH4-OPEN',
  'the-ikea-visit': 'T-CH5-OPEN',
  'the-night-we-took-the-long-way': 'T-CH6-OPEN',
  'our-first-date': 'T-CH7-OPEN',
  'our-outings': 'T-CH8-OPEN',
};

interface ActiveExecutionState {
  thread: DialogueThread;
  tier: DialoguePriorityTier;
  token: number;
  startedAt: number;
  selection: ReservedDialogueSelection | null;
  emittedIndex: number;
  confirmedTurnIds: Set<string>;
  turnDurations: number[];
  turnPauses: number[];
  completedCalled: boolean;
}

/**
 * Unified Persistent Shuffle-Bag Dialogue Orchestrator for Zara & Ash.
 * Routes ALL live triggers, ambient intervals, relationship events, and multi-turn
 * conversations through PetDialogueRotationEngine with strict display confirmation
 * and non-destructive indefinite interruption recovery.
 */
export class CatDialogueManager {
  private readonly rotationEngine: PetDialogueRotationEngine;
  private readonly ownsRotationEngine: boolean;
  private readonly confirmMode: 'auto' | 'explicit';
  private readonly nowFn: () => number;
  private readonly rngFn: () => number;
  private readonly setTimeoutFn: (cb: () => void, ms: number) => unknown;
  private readonly clearTimeoutFn: (handle: unknown) => void;
  private readonly onEmitTurn: (payload: ActiveTurnPayload) => void;
  private readonly onClearBubbles: () => void;
  private readonly onThreadStarted?: (thread: DialogueThread, tier: DialoguePriorityTier) => void;
  private readonly onThreadCompleted?: (thread: DialogueThread, tier: DialoguePriorityTier) => void;
  private readonly onAmbientChoreographyTrigger?: (
    trigger: 'two_cat_play' | 'two_cat_spot' | 'explore_pair'
  ) => void;

  public readonly scheduler: UnifiedAmbientScheduler;

  private context: DialogueContextState = {
    section: 'home',
    semanticSectionId: null,
    activeChapterId: null,
    presentPets: { zara: true, ash: true },
  };

  private disposed = false;
  private enabled = true;
  private videoSuppressed = false;
  private lightboxSuppressed = false;
  private readingSuppressed = false;
  private letterSuppressed = false;

  private unsolicitedTimestamps: number[] = [];

  private activeThreadToken = 0;
  private activeThread: ActiveExecutionState | null = null;
  private turnTimers: unknown[] = [];

  private postInteractionCooldownUntil = 0;
  private lastTouchDialogueAt = -Infinity;
  private lastHomepageGreetingAt = -Infinity;
  private lastScrollBurstAt = -Infinity;
  private lastPhotoReactionAt = -Infinity;
  private lastPageTurnDialogueAt = -Infinity;
  private lastBunnyLandmarkAt = -Infinity;
  private lastSarjapurRouteAt = -Infinity;
  private lastChapterOpenAt: Partial<Record<BeginningsChapterId, number>> = {};
  private lastChapterOpenTriggerAt = -Infinity;

  private pendingRouteTimerId: unknown | null = null;
  private pendingGreetingTimerId: unknown | null = null;
  private scrollDebounceTimerId: unknown | null = null;

  private globalAmbientHistory: string[] = [];
  private chapterAmbientHistory: Partial<Record<BeginningsChapterId, string[]>> = {};
  private threadLastPlayedAt: Record<string, number> = {};

  constructor(options: CatDialogueManagerOptions) {
    this.nowFn = options.nowFn ?? (() => Date.now());
    this.rngFn = options.rngFn ?? (() => Math.random());
    this.setTimeoutFn =
      options.setTimeoutFn ??
      ((cb, ms) => (typeof window !== 'undefined' ? window.setTimeout(cb, ms) : setTimeout(cb, ms)));
    this.clearTimeoutFn =
      options.clearTimeoutFn ??
      ((h) => {
        if (typeof window !== 'undefined') {
          window.clearTimeout(h as number);
        } else {
          clearTimeout(h as ReturnType<typeof setTimeout>);
        }
      });
    this.onEmitTurn = options.onEmitTurn;
    this.onClearBubbles = options.onClearBubbles;
    this.onThreadStarted = options.onThreadStarted;
    this.onThreadCompleted = options.onThreadCompleted;
    this.onAmbientChoreographyTrigger = options.onAmbientChoreographyTrigger;
    this.confirmMode = options.confirmMode ?? 'auto';

    if (options.rotationEngine) {
      this.rotationEngine = options.rotationEngine;
      this.ownsRotationEngine = false;
    } else {
      this.rotationEngine = new PetDialogueRotationEngine({
        adapter: new MemoryPersistenceAdapter({ nowFn: this.nowFn }),
        rngFn: this.rngFn,
        nowFn: this.nowFn,
      });
      this.ownsRotationEngine = true;
    }

    this.scheduler = new UnifiedAmbientScheduler({
      nowFn: this.nowFn,
      rngFn: this.rngFn,
      setTimeoutFn: this.setTimeoutFn,
      clearTimeoutFn: this.clearTimeoutFn,
      onTick: (mode) => this.handleUnifiedAmbientTick(mode),
    });
  }

  public getRotationEngine(): PetDialogueRotationEngine {
    return this.rotationEngine;
  }

  public start(): void {
    if (this.disposed) return;
    if (!this.isSuppressed() && this.enabled && this.scheduler.getActiveTimerCount() === 0) {
      this.scheduler.scheduleNext();
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.cancelActiveThread(true);
    this.scheduler.clear();
    this.clearPendingRouteTimer();
    this.clearPendingGreetingTimer();
    this.clearScrollDebounceTimer();
    if (this.ownsRotationEngine) {
      this.rotationEngine.dispose();
    }
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.cancelActiveThread(true);
      this.scheduler.clear();
      this.clearPendingRouteTimer();
      this.clearPendingGreetingTimer();
      this.clearScrollDebounceTimer();
    } else if (!this.isSuppressed()) {
      this.scheduler.scheduleNext();
    }
  }

  public updateContext(patch: Partial<DialogueContextState>): void {
    this.context = {
      ...this.context,
      ...patch,
    };
    if (patch.dialogueFrequency) {
      this.scheduler.setFrequencyMode(patch.dialogueFrequency);
    }
    if (typeof patch.readingFocusActive === 'boolean') {
      this.setReadingFocusActive(patch.readingFocusActive);
    }
    if (typeof patch.letterOpen === 'boolean' || typeof patch.letterNarrationPlaying === 'boolean') {
      const nextLetterSuppressed = Boolean(
        this.context.letterOpen || this.context.letterNarrationPlaying
      );
      this.setLetterSuppressed(nextLetterSuppressed);
    }
  }

  public getContext(): Readonly<DialogueContextState> {
    return this.context;
  }

  public recordUserActivity(at?: number): void {
    this.scheduler.recordUserActivity(at);
  }

  public setReadingFocusActive(active: boolean): void {
    if (active === this.readingSuppressed) return;
    this.readingSuppressed = active;
    if (active) {
      this.cancelActiveThread(true);
      this.scheduler.clear();
    } else if (!this.isSuppressed()) {
      this.scheduler.scheduleNext();
    }
  }

  public setLetterSuppressed(active: boolean): void {
    if (active === this.letterSuppressed) return;
    this.letterSuppressed = active;
    if (active) {
      this.cancelActiveThread(true);
      this.scheduler.clear();
    } else if (!this.isSuppressed()) {
      this.scheduler.scheduleNext();
    }
  }

  public dismissActiveBubble(): void {
    if (this.activeThread) {
      this.cancelActiveThread(true);
      if (!this.isSuppressed()) {
        this.scheduler.scheduleNext(10_000);
      }
    } else {
      this.onClearBubbles();
    }
  }

  public isSuppressed(): boolean {
    return (
      this.videoSuppressed ||
      this.lightboxSuppressed ||
      this.readingSuppressed ||
      this.letterSuppressed ||
      !this.enabled ||
      this.disposed
    );
  }

  public getActiveThread(): {
    thread: DialogueThread;
    tier: DialoguePriorityTier;
    token: number;
  } | null {
    return this.activeThread
      ? {
          thread: this.activeThread.thread,
          tier: this.activeThread.tier,
          token: this.activeThread.token,
        }
      : null;
  }

  public getPostInteractionCooldownUntil(): number {
    return this.postInteractionCooldownUntil;
  }

  public getGlobalAmbientHistory(): readonly string[] {
    return this.globalAmbientHistory;
  }

  public getChapterAmbientHistory(chapterId: BeginningsChapterId): readonly string[] {
    return this.chapterAmbientHistory[chapterId] ?? [];
  }

  public getPendingTurnTimerCount(): number {
    return this.turnTimers.length;
  }

  // ---------------------------------------------------------------------------
  // CONFIRMATION & RESERVATION HANDOFF (STRICT EXPLICIT / AUTO SUPPORT)
  // ---------------------------------------------------------------------------

  public confirmTurnDisplayed(
    reservationToken: string,
    dialogueId: string
  ): { confirmed: boolean; conversationCompleted: boolean } {
    const active = this.activeThread;
    const outcome = this.rotationEngine.confirmTurnDisplayed(
      reservationToken,
      dialogueId,
      active?.selection
        ? {
            selectionReason: active.selection.selectionReason,
            skippedIneligibleCount: active.selection.skippedIneligibleCount,
          }
        : undefined
    );

    if (!outcome.confirmed || !active || active.selection?.reservationToken !== reservationToken) {
      return outcome;
    }

    active.confirmedTurnIds.add(dialogueId);

    // In explicit mode, ONLY schedule the next turn AFTER the current turn's display is confirmed!
    if (this.confirmMode === 'explicit' && !outcome.conversationCompleted) {
      const justConfirmedIdx = active.selection.turnsToPlay.findIndex((t) => t.id === dialogueId);
      const nextIdx = justConfirmedIdx + 1;
      if (justConfirmedIdx >= 0 && nextIdx < active.selection.turnsToPlay.length && nextIdx > active.emittedIndex) {
        const waitMs =
          (active.turnDurations[justConfirmedIdx] ?? 4_500) +
          (active.turnPauses[justConfirmedIdx] ?? 750);
        const capturedToken = active.token;
        const handle = this.setTimeoutFn(() => {
          this.emitTurnAtIndex(capturedToken, nextIdx);
        }, waitMs);
        this.turnTimers.push(handle);
      }
    }

    return outcome;
  }

  public releaseReservation(reservationToken: string, reason = 'cancelled'): boolean {
    const released = this.rotationEngine.releaseReservation(reservationToken, reason);
    if (this.activeThread?.selection?.reservationToken === reservationToken) {
      this.cancelActiveThread(true);
    }
    return released;
  }

  // ---------------------------------------------------------------------------
  // TIER 0: HARD SUPPRESSION & EXPLICIT RECOVERY RULES
  // ---------------------------------------------------------------------------

  public setVideoPlaying(playing: boolean): void {
    if (playing === this.videoSuppressed) return;
    this.videoSuppressed = playing;

    if (playing) {
      this.cancelActiveThread(true);
      this.scheduler.clear();
      this.clearPendingRouteTimer();
      this.clearPendingGreetingTimer();
      return;
    }

    if (!this.isSuppressed()) {
      this.scheduler.scheduleNext();
    }
  }

  public setLightboxOpen(open: boolean): void {
    if (open === this.lightboxSuppressed) return;
    this.lightboxSuppressed = open;

    if (open) {
      this.cancelActiveThread(true);
      this.scheduler.clear();
      this.clearPendingRouteTimer();
      this.clearPendingGreetingTimer();
      return;
    }

    if (this.isSuppressed()) return;

    const now = this.nowFn();
    const canFirePhotoReaction =
      !this.videoSuppressed &&
      (this.activeThread === null || this.activeThread.tier > 1) &&
      now - this.lastPhotoReactionAt >= DIALOGUE_PACING_CONFIG.photoReactionCooldownMs;

    if (canFirePhotoReaction) {
      const fired = this.triggerPhotoReaction(now);
      if (fired) return;
    }

    this.scheduler.scheduleNext(DIALOGUE_PACING_CONFIG.lightboxRecoverySettleMs);
  }

  // ---------------------------------------------------------------------------
  // TIER 1: DIRECT USER / NAVIGATION EVENTS (WITH 250ms DEDUPLICATION)
  // ---------------------------------------------------------------------------

  public triggerRouteChange(section: PetSiteSection): boolean {
    const now = this.nowFn();
    this.recordUserActivity(now);
    this.updateContext({ section });

    if (this.isSuppressed()) return false;

    if (now - this.lastChapterOpenTriggerAt <= DIALOGUE_PACING_CONFIG.navigationDedupeWindowMs) {
      return false;
    }

    if (section === 'home') {
      this.clearPendingRouteTimer();
      this.triggerHomepageGreeting();
      return true;
    }

    this.clearPendingRouteTimer();
    this.pendingRouteTimerId = this.setTimeoutFn(() => {
      this.pendingRouteTimerId = null;
      if (this.isSuppressed()) return;
      const fireNow = this.nowFn();
      if (fireNow - this.lastChapterOpenTriggerAt <= DIALOGUE_PACING_CONFIG.navigationDedupeWindowMs) {
        return;
      }
      const scenario = resolveActiveContextScenario({
        section,
        semanticSectionId: this.context.semanticSectionId,
        activeChapterId: this.context.activeChapterId,
      });
      this.triggerFromEngine({
        scenario,
        trigger: 'route.enter',
        tier: 1,
        strictTrigger: false,
        bypassRateLimit: true,
        bypassContextualToggle: true,
      });
    }, DIALOGUE_PACING_CONFIG.navigationDedupeWindowMs);

    return true;
  }

  public triggerChapterOpen(chapterId: BeginningsChapterId): boolean {
    const now = this.nowFn();
    this.recordUserActivity(now);
    this.lastChapterOpenTriggerAt = now;
    this.updateContext({ activeChapterId: chapterId });

    this.clearPendingRouteTimer();
    this.clearPendingGreetingTimer();

    if (this.isSuppressed()) return false;

    const lastOpened = this.lastChapterOpenAt[chapterId] ?? -Infinity;
    if (now - lastOpened < DIALOGUE_PACING_CONFIG.chapterRevisitCooldownMs) {
      return false;
    }

    const isDateChapter = chapterId === 'our-first-date' || chapterId === 'our-outings';
    const selected = this.triggerFromEngine({
      scenario: isDateChapter ? 'first_date_map_outings' : 'digital_book_chapters',
      trigger: isDateChapter ? 'date-map.open' : 'book.open',
      tier: 1,
      strictTrigger: false,
      bypassRateLimit: true,
      bypassContextualToggle: true,
    });
    if (selected) {
      this.lastChapterOpenAt[chapterId] = now;
      return true;
    }
    return false;
  }

  public triggerTouch(petId: PetId, kind: 'tap' | 'pet'): boolean {
    const now = this.nowFn();
    this.recordUserActivity(now);

    if (this.isSuppressed()) return false;
    if (now - this.lastTouchDialogueAt < DIALOGUE_PACING_CONFIG.touchDialogueCooldownMs) {
      return false;
    }

    const selected = this.triggerFromEngine({
      scenario: 'petting_direct_interaction',
      trigger: kind === 'pet' ? 'cat.pet' : 'cat.head.tap',
      preferredSpeaker: petId,
      tier: 1,
      strictTrigger: false,
      bypassRateLimit: true,
      bypassContextualToggle: true,
    });
    if (selected) {
      this.lastTouchDialogueAt = now;
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // TIER 2: CONTEXTUAL REACTIONS
  // ---------------------------------------------------------------------------

  public triggerHomepageGreeting(immediateForTest = false): boolean {
    const now = this.nowFn();
    if (this.isSuppressed()) return false;
    if (now - this.lastHomepageGreetingAt < DIALOGUE_PACING_CONFIG.homepageGreetingCooldownMs) {
      return false;
    }

    const fire = (): boolean => {
      this.pendingGreetingTimerId = null;
      if (this.isSuppressed()) return false;
      if (this.context.section !== 'home') return false;
      if (this.activeThread && this.activeThread.tier <= 1) return false;

      const fireNow = this.nowFn();
      if (fireNow - this.lastHomepageGreetingAt < DIALOGUE_PACING_CONFIG.homepageGreetingCooldownMs) {
        return false;
      }

      const selected = this.triggerFromEngine({
        scenario: 'homepage_navigation',
        trigger: 'session.return',
        tier: 2,
        strictTrigger: false,
        bypassRateLimit: true,
      });
      if (selected) {
        this.lastHomepageGreetingAt = fireNow;
        return true;
      }
      return false;
    };

    if (immediateForTest) {
      this.clearPendingGreetingTimer();
      return fire();
    }

    this.clearPendingGreetingTimer();
    this.pendingGreetingTimerId = this.setTimeoutFn(
      () => {
        fire();
      },
      DIALOGUE_PACING_CONFIG.homepageGreetingDelayMs
    );
    return true;
  }

  public triggerReturnVisitGreeting(): ExtendedDialogueEntry | null {
    if (this.isSuppressed()) return null;
    if (this.activeThread && this.activeThread.tier <= 1) return null;

    const scenario: CanonicalDialogueScenario =
      this.context.section === 'home' ? 'homepage_navigation' : 'moods_idle_return_visits';
    return this.triggerFromEngine({
      scenario,
      trigger: 'session.return',
      tier: 2,
      strictTrigger: false,
      bypassRateLimit: true,
    });
  }

  public triggerPageTurn(): boolean {
    const now = this.nowFn();
    this.recordUserActivity(now);
    if (this.isSuppressed()) return false;
    if (this.activeThread && this.activeThread.tier <= 1) return false;
    if (now - this.lastPageTurnDialogueAt < 18_000) return false;

    const selected = this.triggerFromEngine({
      scenario: 'digital_book_chapters',
      trigger: 'book.page.turn',
      tier: 2,
      strictTrigger: false,
      bypassRateLimit: true,
    });
    if (selected) {
      this.lastPageTurnDialogueAt = now;
      return true;
    }
    return false;
  }

  public reportScrollActivity(_absDeltaY: number): void {
    this.recordUserActivity(this.nowFn());
  }

  public triggerExtendedContextEvent(
    trigger: ExtendedDialogueTrigger,
    options?: {
      tier?: DialoguePriorityTier;
      preferredSpeaker?: PetId;
      preferredTrack?: RotationPoolTrack;
      preferConversation?: boolean;
      allowConversation?: boolean;
      scenarioOverride?: CanonicalDialogueScenario;
      strictTrigger?: boolean;
      bypassContextualToggle?: boolean;
      bypassRateLimit?: boolean;
    }
  ): ExtendedDialogueEntry | null {
    const scenario =
      options?.scenarioOverride ?? resolveScenarioForTrigger(trigger, this.context);
    return this.triggerFromEngine({
      scenario,
      trigger,
      tier: options?.tier ?? 2,
      preferredSpeaker: options?.preferredSpeaker,
      preferredTrack: options?.preferredTrack,
      preferConversation: options?.preferConversation,
      allowConversation: options?.allowConversation,
      strictTrigger: options?.strictTrigger ?? false,
      bypassContextualToggle: options?.bypassContextualToggle,
      bypassRateLimit: options?.bypassRateLimit,
    });
  }

  public triggerBunnyLandmark(): boolean {
    const now = this.nowFn();
    if (this.isSuppressed()) return false;
    if (this.context.activeChapterId !== 'the-bunny-gift') return false;
    if (this.activeThread && this.activeThread.tier <= 1) return false;
    if (now - this.lastBunnyLandmarkAt < DIALOGUE_PACING_CONFIG.chapterRevisitCooldownMs) {
      return false;
    }

    const selected = this.triggerFromEngine({
      scenario: 'digital_book_chapters',
      trigger: 'chapter.section.visible',
      tier: 2,
      strictTrigger: false,
      bypassRateLimit: true,
    });
    if (selected) {
      this.lastBunnyLandmarkAt = now;
      return true;
    }
    return false;
  }

  public triggerSarjapurRoute(): boolean {
    const now = this.nowFn();
    if (this.isSuppressed()) return false;
    if (this.context.activeChapterId !== 'the-night-we-took-the-long-way') return false;
    if (this.activeThread && this.activeThread.tier <= 1) return false;
    if (now - this.lastSarjapurRouteAt < DIALOGUE_PACING_CONFIG.chapterRevisitCooldownMs) {
      return false;
    }

    const selected = this.triggerFromEngine({
      scenario: 'digital_book_chapters',
      trigger: 'chapter.section.visible',
      tier: 2,
      strictTrigger: false,
      bypassRateLimit: true,
    });
    if (selected) {
      this.lastSarjapurRouteAt = now;
      return true;
    }
    return false;
  }

  public triggerPhotoReaction(at?: number): boolean {
    const now = at ?? this.nowFn();
    if (this.isSuppressed()) return false;
    if (this.activeThread && this.activeThread.tier <= 1) return false;
    if (now - this.lastPhotoReactionAt < DIALOGUE_PACING_CONFIG.photoReactionCooldownMs) {
      return false;
    }

    const selected = this.triggerFromEngine({
      scenario: 'photos_galleries',
      trigger: 'photo.open',
      tier: 2,
      strictTrigger: false,
      bypassRateLimit: true,
    });
    if (selected) {
      this.lastPhotoReactionAt = now;
      return true;
    }
    return false;
  }

  // ---------------------------------------------------------------------------
  // TIER 3: CHOREOGRAPHY & UNIFIED AMBIENT SCHEDULER (ROTATION ENGINE)
  // ---------------------------------------------------------------------------

  public triggerChoreographyDialogue(trigger: EventLockedChoreographyTrigger): boolean {
    const now = this.nowFn();
    if (this.isSuppressed()) return false;
    if (this.activeThread !== null) return false;
    if (now < this.postInteractionCooldownUntil) return false;

    const canonicalTrigger = mapChoreographyToCanonicalTrigger(trigger);
    const selected = this.triggerFromEngine({
      scenario: 'zara_ash_relationship',
      trigger: canonicalTrigger,
      tier: 3,
      preferConversation: true,
      strictTrigger: false,
      bypassContextualToggle: true,
      bypassRateLimit: true,
    });
    return selected !== null;
  }

  public selectAmbientThread(
    modeOverride?: 'active' | 'idle',
    at?: number
  ): AmbientSelectionResult | null {
    const now = at ?? this.nowFn();
    const activityMode = modeOverride ?? this.scheduler.getActivityMode(now);
    const activeChapter = this.context.activeChapterId;
    const activeSection = this.context.section;

    const matchesActivity = (t: DialogueThread) =>
      t.activityMode === 'both' || t.activityMode === activityMode;

    const matchesPresence = (t: DialogueThread) => this.areThreadSpeakersPresent(t);

    let candidates: DialogueThread[] = [];
    let poolKind: AmbientSelectionResult['poolKind'] = 'global';
    let history: string[] = this.globalAmbientHistory;

    if (activeChapter !== null) {
      const localEligible = AMBIENT_THREADS.filter(
        (t) =>
          t.ambientEligible &&
          !t.eventLocked &&
          t.chapterSpecific &&
          t.chapterScope === activeChapter &&
          matchesActivity(t) &&
          matchesPresence(t) &&
          now - (this.threadLastPlayedAt[t.threadId] ?? -Infinity) >=
            DIALOGUE_PACING_CONFIG.chapterLocalThreadCooldownMs
      );

      if (localEligible.length > 0) {
        candidates = localEligible;
        poolKind = 'chapter_local';
        history = this.chapterAmbientHistory[activeChapter] ?? [];
      } else {
        candidates = AMBIENT_THREADS.filter(
          (t) =>
            t.ambientEligible &&
            !t.eventLocked &&
            !t.chapterSpecific &&
            t.chapterScope === 'global' &&
            matchesActivity(t) &&
            matchesPresence(t)
        );
        poolKind = 'global_fallback';
        history = this.globalAmbientHistory;
      }
    } else {
      candidates = AMBIENT_THREADS.filter(
        (t) =>
          t.ambientEligible &&
          !t.eventLocked &&
          !t.chapterSpecific &&
          (t.chapterScope === 'global' || t.chapterScope === activeSection) &&
          matchesActivity(t) &&
          matchesPresence(t)
      );
      poolKind = 'global';
      history = this.globalAmbientHistory;
    }

    if (candidates.length === 0) return null;

    const candidateCountBeforeAntiRepeat = candidates.length;
    const eligibleAfterAntiRepeat = applyProgressiveAntiRepeat(candidates, history);
    const candidateCountAfterAntiRepeat = eligibleAfterAntiRepeat.length;

    const eligibleCategorySet = new Set<DialogueTopic>();
    for (const thread of eligibleAfterAntiRepeat) {
      eligibleCategorySet.add(thread.turn1Topic);
    }
    const eligibleCategories = ALL_DIALOGUE_TOPICS.filter((c) => eligibleCategorySet.has(c));
    if (eligibleCategories.length === 0) return null;

    const renormalizedWeights = computeRenormalizedCategoryWeights(eligibleCategories);
    const roll = this.rngFn();
    let cumulative = 0;
    let selectedCategory: DialogueTopic = eligibleCategories[eligibleCategories.length - 1];
    for (const cat of eligibleCategories) {
      cumulative += renormalizedWeights[cat];
      if (roll < cumulative) {
        selectedCategory = cat;
        break;
      }
    }

    const categoryPool = eligibleAfterAntiRepeat.filter((t) => t.turn1Topic === selectedCategory);
    const chosenIndex = Math.min(
      categoryPool.length - 1,
      Math.floor(this.rngFn() * categoryPool.length)
    );
    const selectedThread = categoryPool[chosenIndex];
    if (!selectedThread) return null;

    this.recordAmbientSelection(selectedThread, activeChapter, poolKind, now);

    return {
      thread: selectedThread,
      poolKind,
      activityMode,
      eligibleCategories,
      renormalizedWeights,
      selectedCategory,
      candidateCountBeforeAntiRepeat,
      candidateCountAfterAntiRepeat,
    };
  }

  public handleUnifiedAmbientTick(_modeOverride?: 'active' | 'idle'): AmbientSelectionResult | null {
    const now = this.nowFn();
    if (this.isSuppressed()) {
      return null;
    }
    if (this.activeThread !== null) {
      return null;
    }
    if (now < this.postInteractionCooldownUntil) {
      const remaining = this.postInteractionCooldownUntil - now;
      this.scheduler.scheduleNext(remaining + 250);
      return null;
    }

    if (!this.canEmitUnsolicited(now)) {
      this.scheduler.scheduleNext();
      return null;
    }

    const contextScenario = resolveActiveContextScenario({
      section: this.context.section,
      semanticSectionId: this.context.semanticSectionId,
      activeChapterId: this.context.activeChapterId,
    });
    const present = this.context.presentPets ?? { zara: true, ash: true };
    const bothPresent = Boolean(present.zara && present.ash);
    const scenarioToUse: CanonicalDialogueScenario =
      bothPresent && this.rngFn() < 0.22
        ? 'zara_ash_relationship'
        : this.rngFn() < 0.65
          ? contextScenario
          : 'moods_idle_return_visits';

    const selected = this.triggerFromEngine({
      scenario: scenarioToUse,
      trigger: 'ambient.opportunity',
      tier: 3,
      strictTrigger: false,
      bypassRateLimit: true,
      bypassContextualToggle: true,
    });

    if (!selected) {
      // Fallback to context scenario if idle/moods returned empty
      if (scenarioToUse !== contextScenario) {
        const retry = this.triggerFromEngine({
          scenario: contextScenario,
          trigger: 'ambient.opportunity',
          tier: 3,
          strictTrigger: false,
          bypassRateLimit: true,
          bypassContextualToggle: true,
        });
        if (retry) return null;
      }
      this.scheduler.scheduleNext();
    }
    return null;
  }

  // ---------------------------------------------------------------------------
  // CORE ROTATION ENGINE DISPATCH & STRICT TURN-ORDER EXECUTION
  // ---------------------------------------------------------------------------

  private triggerFromEngine(params: {
    scenario: CanonicalDialogueScenario;
    trigger: ExtendedDialogueTrigger;
    tier: DialoguePriorityTier;
    preferredSpeaker?: PetId;
    preferredTrack?: RotationPoolTrack;
    preferConversation?: boolean;
    allowConversation?: boolean;
    strictTrigger?: boolean;
    bypassContextualToggle?: boolean;
    bypassRateLimit?: boolean;
  }): ExtendedDialogueEntry | null {
    const now = this.nowFn();
    const { tier } = params;

    if (this.isSuppressed()) return null;
    if (
      !params.bypassContextualToggle &&
      this.context.contextualReactionsEnabled === false &&
      tier > 1
    ) {
      return null;
    }

    if (this.activeThread !== null) {
      if (tier === 3) return null;
      if (tier === 2 && this.activeThread.tier <= 1) return null;
    }

    if (!params.bypassRateLimit && tier >= 2) {
      if (!this.canEmitUnsolicited(now)) return null;
    }

    const handledSuggestions = new Set<PetSuggestionActionId>([
      ...(this.context.acceptedSuggestionIds ?? []),
      ...(this.context.dismissedSuggestionIds ?? []),
    ]);

    const selection = this.rotationEngine.selectAndReserve({
      scenario: params.scenario,
      trigger: params.trigger,
      section: this.context.section,
      activeChapterId: this.context.activeChapterId,
      presentPets: this.context.presentPets ?? { zara: true, ash: true },
      moods: this.context.moods,
      preferredSpeaker: params.preferredSpeaker,
      preferredTrack: params.preferredTrack,
      preferConversation: params.preferConversation,
      allowConversation: params.allowConversation,
      strictTrigger: params.strictTrigger,
      quietMode: this.context.dialogueFrequency === 'quiet',
      handledSuggestionIds: handledSuggestions,
    });

    if (!selection || selection.turnsToPlay.length === 0) {
      return null;
    }

    const executed = this.executeSelectedUnit(selection, tier);
    if (!executed) {
      this.rotationEngine.releaseReservation(selection.reservationToken, 'execution_aborted');
      return null;
    }

    return selection.turnsToPlay[0];
  }

  private executeSelectedUnit(
    selection: ReservedDialogueSelection,
    tier: DialoguePriorityTier
  ): boolean {
    if (this.isSuppressed() || selection.turnsToPlay.length === 0) return false;
    if (this.activeThread !== null) {
      if (tier === 3) return false;
      if (tier === 2 && this.activeThread.tier <= 1) return false;
    }

    this.cancelActiveThread(true);
    this.scheduler.clear();

    const now = this.nowFn();
    if (tier >= 2) {
      this.recordUnsolicitedEmit(now);
    }

    const turns = selection.turnsToPlay;
    const syntheticThread: DialogueThread = {
      threadId: selection.unit.unitId,
      dialogueIds: turns.map((t) => t.id),
      turn1Topic: 'mom_focused',
      triggerType: tier === 3 ? 'spontaneous' : 'page_opened',
      ambientEligible: tier === 3,
      eventLocked: tier !== 3,
      chapterSpecific: Boolean(selection.unit.chapterScope),
      chapterScope: selection.unit.chapterScope ?? 'global',
      activityMode: 'both',
      priorityTier: tier,
    };

    const turnDurations = turns.map((ext) => this.computeBubbleDurationMs(ext.text, ext.minDisplayMs));
    const turnPauses = turns.map(() => Math.round(650 + this.rngFn() * 300));

    const token = ++this.activeThreadToken;
    const activeState: ActiveExecutionState = {
      thread: syntheticThread,
      tier,
      token,
      startedAt: now,
      selection,
      emittedIndex: -1,
      confirmedTurnIds: new Set<string>(),
      turnDurations,
      turnPauses,
      completedCalled: false,
    };
    this.activeThread = activeState;
    this.onThreadStarted?.(syntheticThread, tier);

    if (selection.track === 'conversation' && selection.isResumedConversation === false) {
      this.onAmbientChoreographyTrigger?.('two_cat_spot');
    }

    // Emit Turn 0 immediately
    this.emitTurnAtIndex(token, 0);

    if (this.confirmMode === 'auto') {
      // Auto-confirm mode (legacy unit tests): schedule remaining turns and completion cleanly
      let offsetMs = turnDurations[0] + turnPauses[0];
      let lastEndMs = turnDurations[0];

      for (let i = 1; i < turns.length; i += 1) {
        const turnDelayMs = offsetMs;
        const idx = i;
        const h = this.setTimeoutFn(() => {
          this.emitTurnAtIndex(token, idx);
        }, turnDelayMs);
        this.turnTimers.push(h);
        lastEndMs = turnDelayMs + turnDurations[idx];
        offsetMs = lastEndMs + turnPauses[idx];
      }

      const completeHandle = this.setTimeoutFn(() => {
        this.finishExecution(token);
      }, lastEndMs);
      this.turnTimers.push(completeHandle);
    } else {
      // Explicit mode: subsequent turns ONLY schedule inside confirmTurnDisplayed()
      // once preceding turn display is explicitly confirmed!
      // Still schedule a safety end check after Turn 0's reading window in case no confirm arrives.
      const singleTurnFinishMs = turnDurations[0];
      const guardHandle = this.setTimeoutFn(() => {
        const cur = this.activeThread;
        if (!cur || cur.token !== token) return;
        const currentTurn = cur.selection?.turnsToPlay[cur.emittedIndex];
        const curConfirmed = currentTurn ? cur.confirmedTurnIds.has(currentTurn.id) : false;
        const isLast = cur.selection ? cur.emittedIndex >= cur.selection.turnsToPlay.length - 1 : true;
        if (!curConfirmed || isLast) {
          this.finishExecution(token);
        } else {
          // Next turn was confirmed & scheduled -> wait until after final turn duration
          const remainingTurns = cur.selection!.turnsToPlay.length - 1 - cur.emittedIndex;
          if (remainingTurns <= 0) {
            this.finishExecution(token);
          }
        }
      }, singleTurnFinishMs + 60);
      this.turnTimers.push(guardHandle);
    }

    return true;
  }

  private emitTurnAtIndex(token: number, idx: number): void {
    const active = this.activeThread;
    if (!active || active.token !== token || this.isSuppressed() || !active.selection) {
      return;
    }
    const turns = active.selection.turnsToPlay;
    if (idx < 0 || idx >= turns.length) return;

    // Hard turn-ordering guard in explicit mode: never emit idx > 0 unless previous turn was confirmed
    if (this.confirmMode === 'explicit' && idx > 0) {
      const prevTurn = turns[idx - 1];
      if (!active.confirmedTurnIds.has(prevTurn.id)) {
        return;
      }
    }

    const ext = turns[idx];
    const durationMs = active.turnDurations[idx] ?? this.computeBubbleDurationMs(ext.text, ext.minDisplayMs);
    active.emittedIndex = idx;

    const adaptedEntry: DialogueEntry = {
      id: ext.id,
      speaker: ext.speaker,
      recipient: ext.recipient === 'both' ? 'mom' : ext.recipient,
      topic: 'mom_focused',
      scope: ext.chapterScope ?? 'global',
      text: ext.text,
      trigger: active.tier === 3 ? 'spontaneous' : 'page_opened',
      animationClip: ext.animationClip,
      bubbleStyle: ext.bubbleStyle,
      tone: ext.tone,
      soundCue: 'none',
    };

    if (this.confirmMode === 'auto') {
      this.rotationEngine.confirmTurnDisplayed(active.selection.reservationToken, ext.id, {
        selectionReason: active.selection.selectionReason,
        skippedIneligibleCount: active.selection.skippedIneligibleCount,
      });
      active.confirmedTurnIds.add(ext.id);
    } else if (idx === turns.length - 1 && idx > 0) {
      // Schedule completion cleanly after the final turn finishes rendering
      const endHandle = this.setTimeoutFn(() => {
        this.finishExecution(token);
      }, durationMs);
      this.turnTimers.push(endHandle);
    }

    const suppressSuggestion =
      !ext.suggestion ||
      this.context.dialogueFrequency === 'quiet' ||
      this.context.acceptedSuggestionIds?.includes(ext.suggestion.actionId) ||
      this.context.dismissedSuggestionIds?.includes(ext.suggestion.actionId) ||
      this.rotationEngine.isSuggestionRedundantOnSection(
        ext.suggestion.actionId,
        this.context.section,
        this.context.activeChapterId
      );

    this.onEmitTurn({
      thread: active.thread,
      entry: adaptedEntry,
      turnIndex: active.selection.startTurnIndex + idx,
      totalTurns: active.selection.unit.turns.length,
      durationMs,
      token,
      mood: ext.mood,
      animationClip: ext.animationClip,
      linkedSequence: ext.linkedSequence,
      suggestion: suppressSuggestion ? undefined : ext.suggestion,
      dismissalPolicy: ext.dismissalPolicy,
      reservationToken: active.selection.reservationToken,
      scenario: active.selection.scenario,
      isResumedConversation: active.selection.isResumedConversation,
    });
  }

  private finishExecution(token: number): void {
    const active = this.activeThread;
    if (!active || active.token !== token || active.completedCalled) return;
    active.completedCalled = true;

    for (const handle of this.turnTimers) {
      this.clearTimeoutFn(handle);
    }
    this.turnTimers = [];

    // Release any unconfirmed tail cleanly (preserves partial conversations indefinitely!)
    if (active.selection) {
      this.rotationEngine.releaseReservation(active.selection.reservationToken, 'execution_finished');
    }

    this.activeThread = null;
    this.onClearBubbles();
    if (this.disposed) return;
    this.onThreadCompleted?.(active.thread, active.tier);
    if (this.isSuppressed()) return;

    const finishNow = this.nowFn();
    if (active.tier === 1 || active.tier === 2) {
      this.postInteractionCooldownUntil =
        finishNow + DIALOGUE_PACING_CONFIG.postInteractionGlobalCooldownMs;
      this.scheduler.scheduleNext(
        DIALOGUE_PACING_CONFIG.postInteractionGlobalCooldownMs + 500
      );
    } else {
      this.scheduler.scheduleNext();
    }
  }

  private canEmitUnsolicited(now: number): boolean {
    const windowMs = 60_000;
    this.unsolicitedTimestamps = this.unsolicitedTimestamps.filter((t) => now - t < windowMs);
    const maxPerMin = this.context.dialogueFrequency === 'quiet' ? 1 : 3;
    return this.unsolicitedTimestamps.length < maxPerMin;
  }

  private recordUnsolicitedEmit(now: number): void {
    this.unsolicitedTimestamps.push(now);
    if (this.unsolicitedTimestamps.length > 12) {
      this.unsolicitedTimestamps.shift();
    }
  }

  private cancelActiveThread(clearBubbles: boolean): void {
    const prev = this.activeThread;
    this.activeThreadToken += 1;
    for (const handle of this.turnTimers) {
      this.clearTimeoutFn(handle);
    }
    this.turnTimers = [];
    this.activeThread = null;

    if (prev?.selection) {
      this.rotationEngine.releaseReservation(prev.selection.reservationToken, 'cancelled_or_interrupted');
    }
    if (clearBubbles) {
      this.onClearBubbles();
    }
  }

  private recordAmbientSelection(
    thread: DialogueThread,
    activeChapter: BeginningsChapterId | null,
    poolKind: AmbientSelectionResult['poolKind'],
    now: number
  ): void {
    this.threadLastPlayedAt[thread.threadId] = now;

    if (poolKind === 'chapter_local' && activeChapter !== null) {
      const prev = this.chapterAmbientHistory[activeChapter] ?? [];
      this.chapterAmbientHistory[activeChapter] = [
        thread.threadId,
        ...prev.filter((id) => id !== thread.threadId),
      ].slice(0, DIALOGUE_PACING_CONFIG.chapterAntiRepeatHistoryMax);
    } else {
      this.globalAmbientHistory = [
        thread.threadId,
        ...this.globalAmbientHistory.filter((id) => id !== thread.threadId),
      ].slice(0, DIALOGUE_PACING_CONFIG.globalAntiRepeatHistoryMax);
    }
  }

  private areThreadSpeakersPresent(thread: DialogueThread): boolean {
    const present = this.context.presentPets;
    if (!present) return true;
    const entries = getThreadEntries(thread);
    return entries.every((entry) => present[entry.speaker]);
  }

  public computeBubbleDurationMs(text: string, minDisplayMs?: number): number {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    const wordBasedMs = 3_600 + words * 330;
    const floorMs = Math.max(4_500, minDisplayMs ?? 4_500);
    return Math.max(floorMs, Math.min(12_800, wordBasedMs));
  }

  private clearPendingRouteTimer(): void {
    if (this.pendingRouteTimerId !== null) {
      this.clearTimeoutFn(this.pendingRouteTimerId);
      this.pendingRouteTimerId = null;
    }
  }

  private clearPendingGreetingTimer(): void {
    if (this.pendingGreetingTimerId !== null) {
      this.clearTimeoutFn(this.pendingGreetingTimerId);
      this.pendingGreetingTimerId = null;
    }
  }

  private clearScrollDebounceTimer(): void {
    if (this.scrollDebounceTimerId !== null) {
      this.clearTimeoutFn(this.scrollDebounceTimerId);
      this.scrollDebounceTimerId = null;
    }
  }
}

export function isChapterScope(scope: DialogueScope): scope is BeginningsChapterId {
  return scope in CHAPTER_OPEN_THREAD_MAP;
}
