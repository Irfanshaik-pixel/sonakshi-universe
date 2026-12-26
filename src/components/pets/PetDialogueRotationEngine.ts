import type { BeginningsChapterId } from '../../data/beginningsBook';
import type { PetId, PetMood, PetSiteSection, PetSuggestionActionId } from './petTypes';
import {
  ALL_CANONICAL_SCENARIOS,
  auditDialogueRegistry,
  makePoolKey,
  normalizeDialogueText,
  UNIFIED_ROTATION_UNITS,
  type CanonicalDialogueScenario,
  type DialogueRegistryAuditReport,
  type ExtendedDialogueEntry,
  type ExtendedDialogueTrigger,
  type RotationPoolKey,
  type RotationPoolTrack,
  type UnifiedRotationUnit,
} from './dialogues';
import {
  buildShuffledOrder,
  cloneVisitorState,
  createBrowserPersistenceAdapter,
  createInitialVisitorState,
  DEFAULT_RESERVATION_TTL_MS,
  generateAnonymousId,
  MemoryPersistenceAdapter,
  reconcileVisitorStateWithCatalogue,
  type ConcurrencyDiagnostics,
  type DialogueReservation,
  type PendingConversation,
  type PersistedDialogueVisitorState,
  type PetDialoguePersistenceAdapter,
  type RecentDisplayRecord,
  type ShufflePoolState,
  type TurnDisplayConfirmation,
} from './PetDialoguePersistence';

export interface SelectionContextInput {
  scenario: CanonicalDialogueScenario;
  trigger: ExtendedDialogueTrigger;
  section: PetSiteSection;
  activeChapterId: BeginningsChapterId | null;
  presentPets?: Readonly<Record<PetId, boolean>>;
  moods?: Partial<Record<PetId, PetMood>>;
  preferredSpeaker?: PetId;
  preferredTrack?: RotationPoolTrack;
  preferConversation?: boolean;
  allowConversation?: boolean;
  /**
   * When true, candidate trigger must exactly match `request.trigger` (or be a pending conversation
   * eligible for this scenario/context). When false (default for scenario-wide ambient/browsing),
   * exact trigger match is preferred first, then any contextually eligible unit in the active scenario.
   */
  strictTrigger?: boolean;
  /** When true, routeScope is strictly enforced against `context.section` */
  strictRoute?: boolean;
  quietMode?: boolean;
  handledSuggestionIds?: ReadonlySet<PetSuggestionActionId>;
  reservationTtlMs?: number;
}

export interface ReservedDialogueSelection {
  reservationToken: string;
  unit: UnifiedRotationUnit;
  scenario: CanonicalDialogueScenario;
  track: RotationPoolTrack;
  poolKey: RotationPoolKey;
  cycleNumber: number;
  /** Turns to play starting from `startTurnIndex` (length 1 for solo, or remaining turns for resumed conv) */
  turnsToPlay: readonly ExtendedDialogueEntry[];
  /** 0-based index into `unit.turns` where playback begins (0 for fresh, >0 for resumed pending conv) */
  startTurnIndex: number;
  isResumedConversation: boolean;
  selectionReason: string;
  skippedIneligibleCount: number;
}

export interface PoolDiagnosticsView {
  poolKey: RotationPoolKey;
  scenario: CanonicalDialogueScenario;
  track: RotationPoolTrack;
  cycleNumber: number;
  totalUnits: number;
  totalDialogueRecords: number;
  usedUnitsCount: number;
  remainingUnitsCount: number;
  activeReservationCount: number;
  pendingConversationCount: number;
  lastDisplayedUnitId: string | null;
  upcomingUnusedIds: string[];
}

export interface RotationEngineDiagnosticsSnapshot {
  visitorId: string;
  isReturningVisitor: boolean;
  hydrated: boolean;
  revision: number;
  registryFingerprint: string;
  concurrency: ConcurrencyDiagnostics;
  registryAudit: DialogueRegistryAuditReport;
  pools: PoolDiagnosticsView[];
  pendingConversations: PendingConversation[];
  activeReservations: DialogueReservation[];
  turnConfirmationsCount: number;
  recentDisplayHistory: RecentDisplayRecord[];
  migrationDiagnostics: PersistedDialogueVisitorState['migrationDiagnostics'];
}

export interface PetDialogueRotationEngineOptions {
  units?: readonly UnifiedRotationUnit[];
  adapter?: PetDialoguePersistenceAdapter;
  rngFn?: () => number;
  nowFn?: () => number;
  reservationTtlMs?: number;
  autoHydrate?: boolean;
}

export class PetDialogueRotationEngine {
  private readonly units: readonly UnifiedRotationUnit[];
  private readonly unitById: Map<string, UnifiedRotationUnit>;
  private readonly unitsByPool: Map<RotationPoolKey, UnifiedRotationUnit[]>;
  private readonly adapter: PetDialoguePersistenceAdapter;
  private readonly rngFn: () => number;
  private readonly nowFn: () => number;
  private readonly reservationTtlMs: number;

  private state: PersistedDialogueVisitorState;
  private hydrated = false;
  private isReturningVisitor = false;
  private unsubscribeRemote: (() => void) | null = null;
  private writeChain: Promise<unknown> = Promise.resolve();
  private hydrationPromise: Promise<void> | null = null;
  private lastSoloSpeakerByScenario = new Map<CanonicalDialogueScenario, PetId>();
  private disposed = false;

  constructor(options?: PetDialogueRotationEngineOptions) {
    this.units = options?.units ?? UNIFIED_ROTATION_UNITS;
    this.rngFn = options?.rngFn ?? Math.random;
    this.nowFn = options?.nowFn ?? Date.now;
    this.reservationTtlMs = options?.reservationTtlMs ?? DEFAULT_RESERVATION_TTL_MS;

    this.unitById = new Map(this.units.map((u) => [u.unitId, u]));
    this.unitsByPool = new Map();
    for (const scenario of ALL_CANONICAL_SCENARIOS) {
      for (const track of ['zara', 'ash', 'conversation'] as const) {
        this.unitsByPool.set(makePoolKey(scenario, track), []);
      }
    }
    for (const unit of this.units) {
      const list = this.unitsByPool.get(unit.poolKey) ?? [];
      list.push(unit);
      this.unitsByPool.set(unit.poolKey, list);
    }

    this.adapter =
      options?.adapter ??
      (typeof window !== 'undefined'
        ? createBrowserPersistenceAdapter(this.nowFn)
        : new MemoryPersistenceAdapter({ nowFn: this.nowFn }));

    // Synchronous initial state so callers can never crash before async hydration finishes
    this.state = createInitialVisitorState(this.units, {
      rngFn: this.rngFn,
      nowFn: this.nowFn,
    });

    this.unsubscribeRemote = this.adapter.subscribeRemoteChange((remote) => {
      if (!remote || this.disposed) return;
      const { state: reconciled } = reconcileVisitorStateWithCatalogue(remote, this.units, {
        rngFn: this.rngFn,
        nowFn: this.nowFn,
      });
      this.state = reconciled;
    });

    if (options?.autoHydrate !== false) {
      this.hydrationPromise = this.hydrate();
    }
  }

  public async hydrate(): Promise<void> {
    if (this.hydrated) return;
    try {
      const existing = await this.adapter.load();
      if (existing) {
        this.isReturningVisitor = true;
        const { state: reconciled, changed } = reconcileVisitorStateWithCatalogue(
          existing,
          this.units,
          { rngFn: this.rngFn, nowFn: this.nowFn }
        );
        // Sweep any expired active tab reservations (NEVER touch pendingConversations!)
        const swept = this.reclaimExpiredReservations(reconciled, this.nowFn());
        this.state = reconciled;
        if (changed || swept) {
          await this.adapter.mutate((curr) => {
            const base = curr
              ? reconcileVisitorStateWithCatalogue(curr, this.units, {
                  rngFn: this.rngFn,
                  nowFn: this.nowFn,
                }).state
              : cloneVisitorState(reconciled);
            this.reclaimExpiredReservations(base, this.nowFn());
            return { nextState: base, result: undefined };
          });
        }
      } else {
        this.isReturningVisitor = false;
        const fresh = createInitialVisitorState(this.units, {
          rngFn: this.rngFn,
          nowFn: this.nowFn,
        });
        const saved = await this.adapter.mutate((curr) => {
          if (curr) {
            const { state: rec } = reconcileVisitorStateWithCatalogue(curr, this.units, {
              rngFn: this.rngFn,
              nowFn: this.nowFn,
            });
            return { nextState: rec, result: true, skipWrite: true };
          }
          return { nextState: fresh, result: false };
        });
        this.isReturningVisitor = saved.result;
        this.state = saved.state;
      }
    } catch {
      // Keep safe in-memory state if storage read fails
    } finally {
      this.hydrated = true;
    }
  }

  public async ready(): Promise<void> {
    if (this.hydrationPromise) {
      await this.hydrationPromise;
    } else if (!this.hydrated) {
      await this.hydrate();
    }
  }

  public async flush(): Promise<void> {
    await this.ready();
    await this.writeChain;
  }

  public isReturningVisitorSession(): boolean {
    return this.isReturningVisitor;
  }

  public getTabId(): string {
    return this.adapter.tabId;
  }

  public getStateSnapshot(): PersistedDialogueVisitorState {
    return cloneVisitorState(this.state);
  }

  public getUnitById(unitId: string): UnifiedRotationUnit | undefined {
    return this.unitById.get(unitId);
  }

  public getUnitsForPool(poolKey: RotationPoolKey): readonly UnifiedRotationUnit[] {
    return this.unitsByPool.get(poolKey) ?? [];
  }

  // ---------------------------------------------------------------------------
  // STRICT TURN-ORDER & CONTEXTUAL ELIGIBILITY CHECKS
  // ---------------------------------------------------------------------------

  /**
   * Verifies whether a unit (solo or linked conversation) is eligible in the given context.
   * For resumed pending conversations, checks the remaining turn (`startTurnIndex`) and enforces
   * the hard turn-ordering invariant (every turn 0..startTurnIndex-1 must already be confirmed).
   */
  private isUnitEligibleInContext(
    unit: UnifiedRotationUnit,
    req: SelectionContextInput,
    startTurnIndex: number,
    options?: { matchTriggerExactly?: boolean; confirmedTurnIds?: readonly string[] }
  ): boolean {
    const present = req.presentPets ?? { zara: true, ash: true };

    if (startTurnIndex < 0 || startTurnIndex >= unit.turns.length) {
      return false;
    }

    // Hard turn-ordering invariant: never allow turnIndex > 0 unless all preceding turns confirmed
    if (startTurnIndex > 0) {
      const confirmed = new Set(options?.confirmedTurnIds ?? []);
      for (let i = 0; i < startTurnIndex; i += 1) {
        if (!confirmed.has(unit.turns[i].id)) {
          return false;
        }
      }
    }

    // Speaker presence check for all remaining turns to be played
    if (unit.kind === 'conversation' && unit.requiresBothPresent && startTurnIndex === 0) {
      if (!present.zara || !present.ash) return false;
    }
    for (let i = startTurnIndex; i < unit.turns.length; i += 1) {
      if (!present[unit.turns[i].speaker]) return false;
    }

    // Chapter isolation check (STRICT: chapter-scoped lines NEVER leak into another chapter!)
    if (unit.chapterScope && unit.chapterScope !== req.activeChapterId) {
      return false;
    }

    // Route scope check (when strictRoute is enabled and unit defines routeScope)
    if (req.strictRoute && unit.routeScope && unit.routeScope.length > 0) {
      if (!unit.routeScope.includes(req.section)) {
        return false;
      }
    }

    // Trigger compatibility check
    const matchExact = options?.matchTriggerExactly ?? Boolean(req.strictTrigger);
    if (matchExact) {
      // Pending conversation turn > 0 uses 'conversation.continue', so validate against
      // either the conversation's opening trigger or any valid scenario trigger when strictTrigger is false
      if (unit.trigger !== req.trigger) {
        return false;
      }
    }

    // Optional suggestion chips are filtered at emit time if redundant/quiet/handled,
    // so valid scenario dialogues remain 100% reachable in their own home scenarios.
    return true;
  }

  public isSuggestionRedundantOnSection(
    actionId: PetSuggestionActionId,
    section: PetSiteSection,
    chapterId: BeginningsChapterId | null
  ): boolean {
    if (actionId === 'open_chapters_directory' && section === 'home') return true;
    if (actionId === 'open_beginnings_book' && section === 'how-it-started') return true;
    if (actionId === 'open_special_memories' && section === 'special-memories') return true;
    if (actionId === 'open_things_we_hold_dear' && section === 'things-we-hold-dear') return true;
    if (actionId === 'open_first_date_map' && chapterId === 'our-first-date') return true;
    return false;
  }

  /**
   * Reclaims ONLY expired active tab reservations (crashes/refreshes/timeouts).
   * NEVER expires or removes entries from `pendingConversations`!
   * If a stale reservation belonged to a partially confirmed conversation whose status was
   * still 'active' or 'resuming', transitions it cleanly to 'interrupted' so it can resume.
   */
  private reclaimExpiredReservations(state: PersistedDialogueVisitorState, now: number): boolean {
    let changed = false;
    for (const [token, res] of Object.entries(state.activeReservations)) {
      if (res.expiresAt <= now) {
        delete state.activeReservations[token];
        if (res.conversationId) {
          const pending = state.pendingConversations[res.conversationId];
          if (pending && (pending.status === 'active' || pending.status === 'resuming')) {
            pending.status = 'interrupted';
            pending.lastInterruptedAt = pending.lastInterruptedAt ?? now;
          }
        }
        changed = true;
      }
    }
    return changed;
  }

  private isUnitReserved(
    state: PersistedDialogueVisitorState,
    unitId: string,
    conversationId: string | null,
    now: number
  ): boolean {
    for (const res of Object.values(state.activeReservations)) {
      if (res.expiresAt <= now) continue;
      if (res.unitId === unitId) return true;
      if (conversationId && res.conversationId === conversationId) return true;
    }
    return false;
  }

  private ensurePoolReady(
    state: PersistedDialogueVisitorState,
    poolKey: RotationPoolKey
  ): ShufflePoolState {
    const poolUnits = this.unitsByPool.get(poolKey) ?? [];
    let pool = state.pools[poolKey];
    if (!pool) {
      pool = {
        cycleNumber: 1,
        shuffledOrder: buildShuffledOrder(
          poolUnits.map((u) => u.unitId),
          this.rngFn,
          null
        ),
        usedIds: [],
        lastDisplayedUnitId: null,
      };
      state.pools[poolKey] = pool;
    }
    // Check if pool cycle is 100% exhausted (all units confirmed complete)
    if (poolUnits.length > 0 && pool.usedIds.length >= poolUnits.length) {
      pool.cycleNumber += 1;
      pool.usedIds = [];
      pool.shuffledOrder = buildShuffledOrder(
        poolUnits.map((u) => u.unitId),
        this.rngFn,
        pool.lastDisplayedUnitId
      );
    }
    return pool;
  }

  /**
   * Pure synchronous selection & reservation mutator applied identically by both the
   * sync fast path and atomic IndexedDB / Web-Locks async transactions.
   */
  private applySelectAndReserve(
    state: PersistedDialogueVisitorState,
    req: SelectionContextInput
  ): ReservedDialogueSelection | null {
    const now = this.nowFn();
    this.reclaimExpiredReservations(state, now);

    const present = req.presentPets ?? { zara: true, ash: true };
    const bothPresent = Boolean(present.zara && present.ash);
    const allowConversation =
      req.allowConversation !== false &&
      (!req.preferredTrack || req.preferredTrack === 'conversation') &&
      !req.preferredSpeaker;

    // -------------------------------------------------------------------------
    // STEP 1: PENDING CONVERSATION PRIORITY & FAIR RECOVERY
    // Evaluate ALL pending conversations in this scenario against current context.
    // Resume oldest eligible first by (startedAt ASC, conversationId ASC).
    // Never discard/consume temporarily ineligible pending conversations.
    // Never start a new conversation from this scenario's shuffle-bag while an
    // eligible pending conversation is waiting.
    // -------------------------------------------------------------------------
    if (allowConversation) {
      const pendingInScenario = Object.values(state.pendingConversations).filter(
        (p) => p.scenario === req.scenario && p.status !== 'completed' && p.status !== 'cancelled'
      );

      if (pendingInScenario.length > 0) {
        // Deterministic ordering: oldest startedAt ASC, stable conversationId ASC tie-breaker
        pendingInScenario.sort((a, b) => {
          if (a.startedAt !== b.startedAt) return a.startedAt - b.startedAt;
          return a.conversationId.localeCompare(b.conversationId);
        });

        let skippedPending = 0;
        for (const pending of pendingInScenario) {
          const unit = this.unitById.get(pending.conversationId);
          if (!unit || unit.kind !== 'conversation') {
            skippedPending += 1;
            continue;
          }
          if (this.isUnitReserved(state, unit.unitId, unit.unitId, now)) {
            skippedPending += 1;
            continue;
          }
          const eligible = this.isUnitEligibleInContext(unit, req, pending.nextTurnIndex, {
            matchTriggerExactly: Boolean(req.strictTrigger),
            confirmedTurnIds: pending.confirmedTurnIds,
          });
          if (!eligible) {
            // Temporarily ineligible pending conversation: preserve completely untouched!
            skippedPending += 1;
            continue;
          }

          // Reserve and resume this oldest eligible pending conversation from nextTurnIndex!
          const poolKey = unit.poolKey;
          const pool = this.ensurePoolReady(state, poolKey);
          const remainingTurns = unit.turns.slice(pending.nextTurnIndex);
          const token = generateAnonymousId('res', this.rngFn);

          state.activeReservations[token] = {
            token,
            tabId: this.adapter.tabId,
            poolKey,
            unitId: unit.unitId,
            conversationId: unit.unitId,
            turnIds: remainingTurns.map((t) => t.id),
            reservedAt: now,
            expiresAt: now + (req.reservationTtlMs ?? this.reservationTtlMs),
          };
          pending.status = 'resuming';

          return {
            reservationToken: token,
            unit,
            scenario: req.scenario,
            track: 'conversation',
            poolKey,
            cycleNumber: pending.cycleNumber || pool.cycleNumber,
            turnsToPlay: remainingTurns,
            startTurnIndex: pending.nextTurnIndex,
            isResumedConversation: true,
            selectionReason: `resumed_pending_conversation:${unit.unitId}@turn_${pending.nextTurnIndex}`,
            skippedIneligibleCount: skippedPending,
          };
        }
      }
    }

    // -------------------------------------------------------------------------
    // STEP 2: DETERMINE ORDERED CANDIDATE TRACKS TO SCAN
    // -------------------------------------------------------------------------
    const tracksToTry: RotationPoolTrack[] = [];

    if (req.preferredTrack) {
      tracksToTry.push(req.preferredTrack);
    } else if (req.preferredSpeaker) {
      tracksToTry.push(req.preferredSpeaker);
    } else {
      const convUnits = this.unitsByPool.get(makePoolKey(req.scenario, 'conversation')) ?? [];
      const canTryConv = allowConversation && bothPresent && convUnits.length > 0;
      const wantConvFirst = canTryConv && (req.preferConversation || this.rngFn() < 0.28);

      // Speaker fairness: alternate Zara & Ash solo tracks cleanly per scenario
      const lastSolo = this.lastSoloSpeakerByScenario.get(req.scenario);
      const soloOrder: RotationPoolTrack[] =
        !present.zara && present.ash
          ? ['ash']
          : present.zara && !present.ash
            ? ['zara']
            : lastSolo === 'zara'
              ? ['ash', 'zara']
              : lastSolo === 'ash'
                ? ['zara', 'ash']
                : this.rngFn() < 0.5
                  ? ['zara', 'ash']
                  : ['ash', 'zara'];

      if (wantConvFirst) {
        tracksToTry.push('conversation', ...soloOrder);
      } else {
        tracksToTry.push(...soloOrder);
        if (canTryConv) tracksToTry.push('conversation');
      }
    }

    // -------------------------------------------------------------------------
    // STEP 3: NON-DESTRUCTIVE SHUFFLE-BAG SCAN ACROSS TRACKS
    // Exact trigger match pass first; if !strictTrigger and none match exact trigger,
    // allow scenario-matched unused units so every valid scenario line rotates fairly.
    // Temporarily ineligible unused entries remain untouched in `shuffledOrder`.
    // -------------------------------------------------------------------------
    const triggerPasses: boolean[] = req.strictTrigger ? [true] : [true, false];
    let totalSkippedIneligible = 0;

    const lastRecentGroup = state.recentDisplayHistory[0]?.antiRepeatGroup ?? null;

    for (const track of tracksToTry) {
      const poolKey = makePoolKey(req.scenario, track);
      const poolUnits = this.unitsByPool.get(poolKey) ?? [];
      if (poolUnits.length === 0) continue;

      const pool = this.ensurePoolReady(state, poolKey);
      const usedSet = new Set(pool.usedIds);

      // Build normalized-text set of lines already confirmed in THIS pool's current cycle
      const usedNormTextsInCycle = new Set<string>();
      for (const uid of pool.usedIds) {
        const u = this.unitById.get(uid);
        if (u) {
          for (const turn of u.turns) {
            usedNormTextsInCycle.add(normalizeDialogueText(turn.text));
          }
        }
      }

      for (const matchTriggerExactly of triggerPasses) {
        let bestCandidate: UnifiedRotationUnit | null = null;
        let fallbackSameGroupOrMood: UnifiedRotationUnit | null = null;
        let skippedInPass = 0;

        for (const unitId of pool.shuffledOrder) {
          if (usedSet.has(unitId)) continue;
          // Never re-select a conversation that already has an active/interrupted pending record
          if (state.pendingConversations[unitId]) continue;
          if (this.isUnitReserved(state, unitId, track === 'conversation' ? unitId : null, now)) {
            continue;
          }

          const unit = this.unitById.get(unitId);
          if (!unit) continue;

          // Hard contextual eligibility check (non-destructive skip if ineligible!)
          if (!this.isUnitEligibleInContext(unit, req, 0, { matchTriggerExactly })) {
            skippedInPass += 1;
            continue;
          }

          // Layer 2 anti-repeat: skip duplicate normalized text within same cycle if any
          const hasDupTextInCycle = unit.turns.some((t) =>
            usedNormTextsInCycle.has(normalizeDialogueText(t.text))
          );
          if (hasDupTextInCycle) {
            skippedInPass += 1;
            continue;
          }

          // Soft anti-repeat group spacing & mood preference (never starves remaining units!)
          const sameImmediateGroup = Boolean(
            lastRecentGroup && unit.antiRepeatGroup === lastRecentGroup
          );
          const targetMood = req.moods?.[unit.turns[0].speaker];
          const moodMatches = !targetMood || unit.turns[0].mood === targetMood;

          if (!sameImmediateGroup && moodMatches) {
            bestCandidate = unit;
            break;
          }
          if (!fallbackSameGroupOrMood) {
            fallbackSameGroupOrMood = unit;
          } else if (
            !sameImmediateGroup &&
            fallbackSameGroupOrMood.antiRepeatGroup === lastRecentGroup
          ) {
            fallbackSameGroupOrMood = unit;
          }
        }

        totalSkippedIneligible += skippedInPass;
        const chosen = bestCandidate ?? fallbackSameGroupOrMood;
        if (chosen) {
          const token = generateAnonymousId('res', this.rngFn);
          state.activeReservations[token] = {
            token,
            tabId: this.adapter.tabId,
            poolKey,
            unitId: chosen.unitId,
            conversationId: chosen.kind === 'conversation' ? chosen.unitId : null,
            turnIds: [...chosen.turnIds],
            reservedAt: now,
            expiresAt: now + (req.reservationTtlMs ?? this.reservationTtlMs),
          };

          if (chosen.kind === 'solo') {
            this.lastSoloSpeakerByScenario.set(req.scenario, chosen.turns[0].speaker);
          }

          return {
            reservationToken: token,
            unit: chosen,
            scenario: req.scenario,
            track,
            poolKey,
            cycleNumber: pool.cycleNumber,
            turnsToPlay: chosen.turns,
            startTurnIndex: 0,
            isResumedConversation: false,
            selectionReason: matchTriggerExactly
              ? `shuffle_bag_exact_trigger:${poolKey}:${req.trigger}`
              : `shuffle_bag_scenario_pool:${poolKey}`,
            skippedIneligibleCount: totalSkippedIneligible,
          };
        }
      }
    }

    // Zero eligible entries -> remain peacefully silent (zero unrelated fallback!)
    return null;
  }

  /**
   * Applies per-turn display confirmation inside state:
   * - Records individual `turnConfirmations[dialogueId]`.
   * - Appends to `recentDisplayHistory`.
   * - For solo units: commits `unitId` to `pool.usedIds`, sets `lastDisplayedUnitId`, and releases reservation.
   * - For linked conversations: enforces strict turn ordering, updates `pendingConversations[conversationId]`
   *   with `confirmedTurnIds` & `nextTurnIndex`, and commits `conversationId` to `pool.usedIds` + clears
   *   `pendingConversations[conversationId]` + releases reservation ONLY when the FINAL turn confirms display.
   */
  private applyConfirmTurnDisplayed(
    state: PersistedDialogueVisitorState,
    reservationToken: string,
    dialogueId: string,
    selectionReason = 'display_confirmed',
    skippedIneligibleCount = 0
  ): { confirmed: boolean; conversationCompleted: boolean; cycleRolledOver: boolean } {
    const now = this.nowFn();
    const reservation = state.activeReservations[reservationToken];
    if (!reservation) {
      return { confirmed: false, conversationCompleted: false, cycleRolledOver: false };
    }

    const unit = this.unitById.get(reservation.unitId);
    if (!unit) {
      delete state.activeReservations[reservationToken];
      return { confirmed: false, conversationCompleted: false, cycleRolledOver: false };
    }

    const turnIdx = unit.turns.findIndex((t) => t.id === dialogueId);
    if (turnIdx === -1) {
      return { confirmed: false, conversationCompleted: false, cycleRolledOver: false };
    }

    const turnEntry = unit.turns[turnIdx];
    const pool = this.ensurePoolReady(state, unit.poolKey);

    if (unit.kind === 'conversation') {
      const existingPending = state.pendingConversations[unit.unitId];
      // Strict turn-order guard: turnIdx > 0 MUST have all preceding turns confirmed
      if (turnIdx > 0) {
        const confirmedSet = new Set(existingPending?.confirmedTurnIds ?? []);
        for (let i = 0; i < turnIdx; i += 1) {
          if (!confirmedSet.has(unit.turns[i].id)) {
            return { confirmed: false, conversationCompleted: false, cycleRolledOver: false };
          }
        }
      }

      const pending: PendingConversation = existingPending ?? {
        conversationId: unit.unitId,
        scenario: unit.scenario,
        cycleNumber: pool.cycleNumber,
        confirmedTurnIds: [],
        nextTurnIndex: 0,
        startedAt: reservation.reservedAt,
        lastInterruptedAt: null,
        status: 'active',
      };

      if (!pending.confirmedTurnIds.includes(dialogueId)) {
        pending.confirmedTurnIds.push(dialogueId);
      }
      pending.nextTurnIndex = Math.max(pending.nextTurnIndex, turnIdx + 1);
      pending.status = 'active';
      state.pendingConversations[unit.unitId] = pending;

      // Record per-turn display confirmation
      state.turnConfirmations[dialogueId] = {
        dialogueId,
        conversationId: unit.unitId,
        turnIndex: turnIdx,
        speaker: turnEntry.speaker,
        scenario: unit.scenario,
        cycleNumber: pending.cycleNumber,
        confirmedAt: now,
      };

      this.pushRecentDisplay(state, {
        id: dialogueId,
        conversationId: unit.unitId,
        turnIndex: turnIdx,
        speaker: turnEntry.speaker,
        scenario: unit.scenario,
        track: 'conversation',
        trigger: turnEntry.trigger,
        text: turnEntry.text,
        antiRepeatGroup: unit.antiRepeatGroup,
        displayedAt: now,
        selectionReason,
        skippedIneligibleCount,
      });

      // Conversation is marked completed ONLY when EVERY turn has confirmed display!
      const allTurnsConfirmed = unit.turnIds.every((tid) => pending.confirmedTurnIds.includes(tid));
      if (allTurnsConfirmed) {
        pending.status = 'completed';
        delete state.pendingConversations[unit.unitId];
        delete state.activeReservations[reservationToken];

        if (!pool.usedIds.includes(unit.unitId)) {
          pool.usedIds.push(unit.unitId);
        }
        pool.lastDisplayedUnitId = unit.unitId;

        return {
          confirmed: true,
          conversationCompleted: true,
          cycleRolledOver: false,
        };
      }

      // Refresh reservation expiry while awaiting next turn so active playback isn't reclaimed
      reservation.expiresAt = now + this.reservationTtlMs;
      return {
        confirmed: true,
        conversationCompleted: false,
        cycleRolledOver: false,
      };
    }

    // Solo dialogue unit: confirm turn + commit unitId immediately + release reservation
    state.turnConfirmations[dialogueId] = {
      dialogueId,
      conversationId: null,
      turnIndex: 0,
      speaker: turnEntry.speaker,
      scenario: unit.scenario,
      cycleNumber: pool.cycleNumber,
      confirmedAt: now,
    };

    this.pushRecentDisplay(state, {
      id: dialogueId,
      conversationId: null,
      turnIndex: 0,
      speaker: turnEntry.speaker,
      scenario: unit.scenario,
      track: unit.track,
      trigger: turnEntry.trigger,
      text: turnEntry.text,
      antiRepeatGroup: unit.antiRepeatGroup,
      displayedAt: now,
      selectionReason,
      skippedIneligibleCount,
    });

    if (!pool.usedIds.includes(unit.unitId)) {
      pool.usedIds.push(unit.unitId);
    }
    pool.lastDisplayedUnitId = unit.unitId;
    delete state.activeReservations[reservationToken];

    return {
      confirmed: true,
      conversationCompleted: true,
      cycleRolledOver: false,
    };
  }

  /**
   * Releases an active reservation without advancing pool consumption.
   * If a multi-turn conversation already had >= 1 confirmed turn, preserves it indefinitely
   * in `pendingConversations[conversationId]` with `status = 'interrupted'`.
   */
  private applyReleaseReservation(
    state: PersistedDialogueVisitorState,
    reservationToken: string,
    _reason: string
  ): boolean {
    const now = this.nowFn();
    const reservation = state.activeReservations[reservationToken];
    if (!reservation) return false;

    delete state.activeReservations[reservationToken];

    if (reservation.conversationId) {
      const pending = state.pendingConversations[reservation.conversationId];
      if (pending) {
        if (pending.confirmedTurnIds.length === 0) {
          // Turn 1 never actually appeared -> clean up empty pending record so Turn 1 stays in bag
          delete state.pendingConversations[reservation.conversationId];
        } else {
          // Turn 1+ confirmed, later turn interrupted -> preserve indefinitely for resumption!
          pending.status = 'interrupted';
          pending.lastInterruptedAt = now;
        }
      }
    }
    return true;
  }

  private pushRecentDisplay(
    state: PersistedDialogueVisitorState,
    record: RecentDisplayRecord
  ): void {
    state.recentDisplayHistory = [record, ...state.recentDisplayHistory].slice(0, 30);
  }

  // ---------------------------------------------------------------------------
  // PUBLIC SYNC + ASYNC ATOMIC API
  // ---------------------------------------------------------------------------

  /**
   * Synchronous selection & reservation against the active snapshot + serialized
   * background persistence commit (preserves 0ms UI handler responsiveness).
   */
  public selectAndReserve(req: SelectionContextInput): ReservedDialogueSelection | null {
    const selected = this.applySelectAndReserve(this.state, req);
    if (!selected) return null;

    const snapshotRes = cloneVisitorState(this.state).activeReservations[selected.reservationToken];
    const snapshotPending =
      selected.unit.kind === 'conversation'
        ? this.state.pendingConversations[selected.unit.unitId]
          ? { ...this.state.pendingConversations[selected.unit.unitId] }
          : null
        : null;
    const snapshotPool = {
      ...this.state.pools[selected.poolKey],
      shuffledOrder: [...this.state.pools[selected.poolKey].shuffledOrder],
      usedIds: [...this.state.pools[selected.poolKey].usedIds],
    };

    this.enqueuePersist((current) => {
      const base = current
        ? reconcileVisitorStateWithCatalogue(current, this.units, {
            rngFn: this.rngFn,
            nowFn: this.nowFn,
          }).state
        : cloneVisitorState(this.state);
      this.reclaimExpiredReservations(base, this.nowFn());
      if (snapshotRes) {
        base.activeReservations[snapshotRes.token] = snapshotRes;
      }
      if (snapshotPending) {
        base.pendingConversations[snapshotPending.conversationId] = {
          ...snapshotPending,
          confirmedTurnIds: [...snapshotPending.confirmedTurnIds],
        };
      }
      if (!base.pools[selected.poolKey] || base.pools[selected.poolKey].cycleNumber < snapshotPool.cycleNumber) {
        base.pools[selected.poolKey] = snapshotPool;
      }
      return { nextState: base, result: selected };
    });

    return selected;
  }

  /**
   * Full atomic cross-tab selection & reservation directly inside the persistence
   * transaction / Web Lock critical section (guarantees two tabs racing simultaneously
   * never reserve the same dialogue or conversation).
   */
  public async selectAndReserveAsync(
    req: SelectionContextInput
  ): Promise<ReservedDialogueSelection | null> {
    await this.ready();
    const outcome = await this.adapter.mutate((current) => {
      const base = current
        ? reconcileVisitorStateWithCatalogue(current, this.units, {
            rngFn: this.rngFn,
            nowFn: this.nowFn,
          }).state
        : cloneVisitorState(this.state);
      const selected = this.applySelectAndReserve(base, req);
      return {
        nextState: base,
        result: selected,
        skipWrite: selected === null,
      };
    });
    this.state = outcome.state;
    return outcome.result;
  }

  public confirmTurnDisplayed(
    reservationToken: string,
    dialogueId: string,
    meta?: { selectionReason?: string; skippedIneligibleCount?: number }
  ): { confirmed: boolean; conversationCompleted: boolean } {
    const res = this.applyConfirmTurnDisplayed(
      this.state,
      reservationToken,
      dialogueId,
      meta?.selectionReason,
      meta?.skippedIneligibleCount
    );
    if (!res.confirmed) return { confirmed: false, conversationCompleted: false };

    const confirmedCopy = cloneVisitorState(this.state);
    this.enqueuePersist((current) => {
      if (!current) return { nextState: confirmedCopy, result: res };
      const base = reconcileVisitorStateWithCatalogue(current, this.units, {
        rngFn: this.rngFn,
        nowFn: this.nowFn,
      }).state;
      // Ensure reservation exists in remote base before applying confirmation idempotently
      if (!base.activeReservations[reservationToken]) {
        const turnEntry = this.units.flatMap((u) => u.turns).find((t) => t.id === dialogueId);
        const unit = this.units.find((u) => u.turnIds.includes(dialogueId));
        if (unit && turnEntry) {
          base.activeReservations[reservationToken] = {
            token: reservationToken,
            tabId: this.adapter.tabId,
            poolKey: unit.poolKey,
            unitId: unit.unitId,
            conversationId: unit.kind === 'conversation' ? unit.unitId : null,
            turnIds: [...unit.turnIds],
            reservedAt: this.nowFn(),
            expiresAt: this.nowFn() + this.reservationTtlMs,
          };
        }
      }
      this.applyConfirmTurnDisplayed(
        base,
        reservationToken,
        dialogueId,
        meta?.selectionReason,
        meta?.skippedIneligibleCount
      );
      return { nextState: base, result: res };
    });

    return { confirmed: res.confirmed, conversationCompleted: res.conversationCompleted };
  }

  public async confirmTurnDisplayedAsync(
    reservationToken: string,
    dialogueId: string,
    meta?: { selectionReason?: string; skippedIneligibleCount?: number }
  ): Promise<{ confirmed: boolean; conversationCompleted: boolean }> {
    await this.ready();
    const outcome = await this.adapter.mutate((current) => {
      const base = current
        ? reconcileVisitorStateWithCatalogue(current, this.units, {
            rngFn: this.rngFn,
            nowFn: this.nowFn,
          }).state
        : cloneVisitorState(this.state);
      const res = this.applyConfirmTurnDisplayed(
        base,
        reservationToken,
        dialogueId,
        meta?.selectionReason,
        meta?.skippedIneligibleCount
      );
      return {
        nextState: base,
        result: res,
        skipWrite: !res.confirmed,
      };
    });
    this.state = outcome.state;
    return {
      confirmed: outcome.result.confirmed,
      conversationCompleted: outcome.result.conversationCompleted,
    };
  }

  public releaseReservation(reservationToken: string, reason = 'cancelled'): boolean {
    const released = this.applyReleaseReservation(this.state, reservationToken, reason);
    if (!released) return false;

    const copy = cloneVisitorState(this.state);
    this.enqueuePersist((current) => {
      const base = current
        ? reconcileVisitorStateWithCatalogue(current, this.units, {
            rngFn: this.rngFn,
            nowFn: this.nowFn,
          }).state
        : copy;
      this.applyReleaseReservation(base, reservationToken, reason);
      return { nextState: base, result: true };
    });
    return true;
  }

  public async releaseReservationAsync(
    reservationToken: string,
    reason = 'cancelled'
  ): Promise<boolean> {
    await this.ready();
    const outcome = await this.adapter.mutate((current) => {
      const base = current
        ? reconcileVisitorStateWithCatalogue(current, this.units, {
            rngFn: this.rngFn,
            nowFn: this.nowFn,
          }).state
        : cloneVisitorState(this.state);
      const released = this.applyReleaseReservation(base, reservationToken, reason);
      return {
        nextState: base,
        result: released,
        skipWrite: !released,
      };
    });
    this.state = outcome.state;
    return outcome.result;
  }

  private enqueuePersist<T>(
    mutator: (current: PersistedDialogueVisitorState | null) => {
      nextState: PersistedDialogueVisitorState;
      result: T;
      skipWrite?: boolean;
    }
  ): void {
    this.writeChain = this.writeChain
      .then(async () => {
        if (this.disposed) return;
        const outcome = await this.adapter.mutate(mutator);
        this.state = outcome.state;
      })
      .catch(() => {
        // Non-fatal persistence write failure; in-memory state remains coherent
      });
  }

  // ---------------------------------------------------------------------------
  // DEV-ONLY RESET & DIAGNOSTICS
  // ---------------------------------------------------------------------------

  /**
   * Explicit development-only reset (only callable from Dev Debug Panel or automated tests).
   */
  public async devResetVisitorQueues(): Promise<void> {
    await this.adapter.clearAll();
    const fresh = createInitialVisitorState(this.units, {
      rngFn: this.rngFn,
      nowFn: this.nowFn,
    });
    const saved = await this.adapter.mutate(() => ({
      nextState: fresh,
      result: undefined,
    }));
    this.state = saved.state;
    this.lastSoloSpeakerByScenario.clear();
  }

  public getDiagnosticsSnapshot(): RotationEngineDiagnosticsSnapshot {
    const now = this.nowFn();
    const pools: PoolDiagnosticsView[] = [];

    for (const scenario of ALL_CANONICAL_SCENARIOS) {
      for (const track of ['zara', 'ash', 'conversation'] as const) {
        const poolKey = makePoolKey(scenario, track);
        const units = this.unitsByPool.get(poolKey) ?? [];
        const pool = this.state.pools[poolKey];
        const usedSet = new Set(pool?.usedIds ?? []);
        const totalRecords = units.reduce((sum, u) => sum + u.turns.length, 0);
        const activeResCount = Object.values(this.state.activeReservations).filter(
          (r) => r.poolKey === poolKey && r.expiresAt > now
        ).length;
        const pendingCount =
          track === 'conversation'
            ? Object.values(this.state.pendingConversations).filter((p) => p.scenario === scenario)
                .length
            : 0;
        const upcomingUnusedIds = (pool?.shuffledOrder ?? [])
          .filter((id) => !usedSet.has(id))
          .slice(0, 8);

        pools.push({
          poolKey,
          scenario,
          track,
          cycleNumber: pool?.cycleNumber ?? 1,
          totalUnits: units.length,
          totalDialogueRecords: totalRecords,
          usedUnitsCount: usedSet.size,
          remainingUnitsCount: Math.max(0, units.length - usedSet.size),
          activeReservationCount: activeResCount,
          pendingConversationCount: pendingCount,
          lastDisplayedUnitId: pool?.lastDisplayedUnitId ?? null,
          upcomingUnusedIds,
        });
      }
    }

    return {
      visitorId: this.state.visitorId,
      isReturningVisitor: this.isReturningVisitor,
      hydrated: this.hydrated,
      revision: this.state.revision,
      registryFingerprint: this.state.registryFingerprint,
      concurrency: this.adapter.getDiagnostics(),
      registryAudit: auditDialogueRegistry(),
      pools,
      pendingConversations: Object.values(this.state.pendingConversations).sort(
        (a, b) => a.startedAt - b.startedAt || a.conversationId.localeCompare(b.conversationId)
      ),
      activeReservations: Object.values(this.state.activeReservations).filter(
        (r) => r.expiresAt > now
      ),
      turnConfirmationsCount: Object.keys(this.state.turnConfirmations).length,
      recentDisplayHistory: [...this.state.recentDisplayHistory],
      migrationDiagnostics: [...this.state.migrationDiagnostics],
    };
  }

  public exportDiagnosticsJson(): string {
    return JSON.stringify(
      {
        exportedAt: new Date(this.nowFn()).toISOString(),
        diagnostics: this.getDiagnosticsSnapshot(),
        persistedState: this.getStateSnapshot(),
      },
      null,
      2
    );
  }

  public dispose(): void {
    this.disposed = true;
    this.unsubscribeRemote?.();
    this.unsubscribeRemote = null;
    this.adapter.dispose();
  }
}
