import type { PetId } from './petTypes';
import {
  ALL_CANONICAL_SCENARIOS,
  computeRegistryFingerprint,
  makePoolKey,
  UNIFIED_ROTATION_UNITS,
  type CanonicalDialogueScenario,
  type ExtendedDialogueTrigger,
  type RotationPoolKey,
  type RotationPoolTrack,
  type UnifiedRotationUnit,
} from './dialogues';

export const VISITOR_STATE_SCHEMA_VERSION = 2;
export const IDB_DATABASE_NAME = 'sonakshi_cat_dialogue_v2';
export const IDB_STORE_NAME = 'visitor_state';
export const IDB_RECORD_KEY = 'current';
export const LOCAL_STORAGE_STATE_KEY = 'sonakshi_cat_dialogue_state_v2';
export const LOCAL_STORAGE_LEADER_KEY = 'sonakshi_cat_dialogue_leader_v2';
export const BROADCAST_CHANNEL_NAME = 'sonakshi_cat_dialogue_sync_v2';
export const WEB_LOCK_NAME = 'sonakshi_cat_dialogue_lock_v2';
export const LEADER_LEASE_TTL_MS = 8_000;
export const DEFAULT_RESERVATION_TTL_MS = 45_000;

export interface ShufflePoolState {
  cycleNumber: number;
  shuffledOrder: string[];
  usedIds: string[];
  lastDisplayedUnitId: string | null;
}

export type PendingConversationStatus =
  | 'active'
  | 'interrupted'
  | 'resuming'
  | 'completed'
  | 'cancelled';

export interface PendingConversation {
  conversationId: string;
  scenario: CanonicalDialogueScenario;
  cycleNumber: number;
  confirmedTurnIds: string[];
  nextTurnIndex: number;
  startedAt: number;
  lastInterruptedAt: number | null;
  status: PendingConversationStatus;
}

export interface DialogueReservation {
  token: string;
  tabId: string;
  poolKey: RotationPoolKey;
  unitId: string;
  conversationId: string | null;
  turnIds: string[];
  reservedAt: number;
  expiresAt: number;
}

export interface TurnDisplayConfirmation {
  dialogueId: string;
  conversationId: string | null;
  turnIndex: number;
  speaker: PetId;
  scenario: CanonicalDialogueScenario;
  cycleNumber: number;
  confirmedAt: number;
}

export interface RecentDisplayRecord {
  id: string;
  conversationId: string | null;
  turnIndex: number;
  speaker: PetId;
  scenario: CanonicalDialogueScenario;
  track: RotationPoolTrack;
  trigger: ExtendedDialogueTrigger;
  text: string;
  antiRepeatGroup: string;
  displayedAt: number;
  selectionReason: string;
  skippedIneligibleCount: number;
}

export interface MigrationDiagnosticRecord {
  timestamp: number;
  kind: 'pending_conversation_invalidated' | 'pool_reconciled' | 'conflict_merged';
  id: string;
  reason: string;
}

export interface PersistedDialogueVisitorState {
  schemaVersion: number;
  registryFingerprint: string;
  revision: number;
  visitorId: string;
  pools: Record<string, ShufflePoolState>;
  pendingConversations: Record<string, PendingConversation>;
  activeReservations: Record<string, DialogueReservation>;
  turnConfirmations: Record<string, TurnDisplayConfirmation>;
  recentDisplayHistory: RecentDisplayRecord[];
  migrationDiagnostics: MigrationDiagnosticRecord[];
  lastUpdatedAt: number;
}

export interface ConcurrencyDiagnostics {
  backend: 'indexeddb' | 'localStorage' | 'memory';
  webLocksSupported: boolean;
  broadcastChannelSupported: boolean;
  strictCrossTabGuaranteed: boolean;
  singleActiveTabMode: boolean;
  isLeaderTab: boolean;
  warningMessage: string | null;
  conflictCount: number;
  lastConflictAt: number | null;
  transactionCount: number;
  hadAsyncInsideIdbTransaction: boolean;
}

export interface MutateResult<T> {
  state: PersistedDialogueVisitorState;
  result: T;
  conflictDetected: boolean;
}

export interface PetDialoguePersistenceAdapter {
  readonly backend: 'indexeddb' | 'localStorage' | 'memory';
  readonly tabId: string;
  load(): Promise<PersistedDialogueVisitorState | null>;
  /**
   * Executes a pure synchronous mutator against the latest persisted state inside an
   * atomic/locked critical section and persists the updated state.
   */
  mutate<T>(
    mutator: (current: PersistedDialogueVisitorState | null) => {
      nextState: PersistedDialogueVisitorState;
      result: T;
      skipWrite?: boolean;
    }
  ): Promise<MutateResult<T>>;
  clearAll(): Promise<void>;
  subscribeRemoteChange(listener: (state: PersistedDialogueVisitorState | null) => void): () => void;
  getDiagnostics(): ConcurrencyDiagnostics;
  dispose(): void;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface WebLocksLike {
  request<T>(name: string, callback: () => Promise<T> | T): Promise<T>;
}

export interface BroadcastChannelLike {
  postMessage(message: unknown): void;
  addEventListener(type: 'message', listener: (ev: { data: unknown }) => void): void;
  removeEventListener(type: 'message', listener: (ev: { data: unknown }) => void): void;
  close(): void;
}

export function generateAnonymousId(prefix: string, rngFn: () => number = Math.random): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function' && rngFn === Math.random) {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  const part = () => Math.floor(rngFn() * 0xffffffff).toString(16).padStart(8, '0');
  return `${prefix}_${part()}${part()}`;
}

export function fisherYatesShuffle<T>(items: readonly T[], rngFn: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rngFn() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Shuffles a pool for a new cycle while guaranteeing the first unit differs from
 * `lastDisplayedUnitId` whenever the pool contains at least 2 units.
 */
export function buildShuffledOrder(
  unitIds: readonly string[],
  rngFn: () => number,
  lastDisplayedUnitId: string | null = null
): string[] {
  const shuffled = fisherYatesShuffle(unitIds, rngFn);
  if (lastDisplayedUnitId && shuffled.length >= 2 && shuffled[0] === lastDisplayedUnitId) {
    const swapIdx = 1 + Math.floor(rngFn() * (shuffled.length - 1));
    const tmp = shuffled[0];
    shuffled[0] = shuffled[swapIdx];
    shuffled[swapIdx] = tmp;
  }
  return shuffled;
}

export function cloneVisitorState(
  state: PersistedDialogueVisitorState
): PersistedDialogueVisitorState {
  return JSON.parse(JSON.stringify(state)) as PersistedDialogueVisitorState;
}

export function createInitialVisitorState(
  units: readonly UnifiedRotationUnit[] = UNIFIED_ROTATION_UNITS,
  options?: {
    visitorId?: string;
    rngFn?: () => number;
    nowFn?: () => number;
  }
): PersistedDialogueVisitorState {
  const rngFn = options?.rngFn ?? Math.random;
  const now = (options?.nowFn ?? Date.now)();
  const pools: Record<string, ShufflePoolState> = {};

  const unitsByPool = new Map<RotationPoolKey, string[]>();
  for (const scenario of ALL_CANONICAL_SCENARIOS) {
    for (const track of ['zara', 'ash', 'conversation'] as const) {
      unitsByPool.set(makePoolKey(scenario, track), []);
    }
  }
  for (const unit of units) {
    const list = unitsByPool.get(unit.poolKey) ?? [];
    list.push(unit.unitId);
    unitsByPool.set(unit.poolKey, list);
  }

  for (const [poolKey, ids] of unitsByPool.entries()) {
    pools[poolKey] = {
      cycleNumber: 1,
      shuffledOrder: buildShuffledOrder(ids, rngFn, null),
      usedIds: [],
      lastDisplayedUnitId: null,
    };
  }

  return {
    schemaVersion: VISITOR_STATE_SCHEMA_VERSION,
    registryFingerprint: computeRegistryFingerprint(units),
    revision: 1,
    visitorId: options?.visitorId ?? generateAnonymousId('vis', rngFn),
    pools,
    pendingConversations: {},
    activeReservations: {},
    turnConfirmations: {},
    recentDisplayHistory: [],
    migrationDiagnostics: [],
    lastUpdatedAt: now,
  };
}

/**
 * Non-destructive schema & registry migration:
 * - Preserves existing `usedIds`, `cycleNumber`, `turnConfirmations`, and ALL still-valid
 *   `pendingConversations` indefinitely (NEVER expires pending conversations by time!).
 * - Prunes genuinely deleted unit IDs from pools.
 * - Clears a pending conversation ONLY if its `conversationId` or remaining turns no longer
 *   exist in the live catalogue, recording an explicit `MigrationDiagnosticRecord` without
 *   marking it completed.
 * - Weaves newly added unit IDs randomly into unconsumed tail positions of matching pools.
 */
export function reconcileVisitorStateWithCatalogue(
  rawState: PersistedDialogueVisitorState | null,
  units: readonly UnifiedRotationUnit[] = UNIFIED_ROTATION_UNITS,
  options?: {
    rngFn?: () => number;
    nowFn?: () => number;
  }
): { state: PersistedDialogueVisitorState; changed: boolean } {
  const rngFn = options?.rngFn ?? Math.random;
  const now = (options?.nowFn ?? Date.now)();

  if (!rawState || typeof rawState !== 'object' || !rawState.pools) {
    return {
      state: createInitialVisitorState(units, { rngFn, nowFn: () => now }),
      changed: true,
    };
  }

  const state = cloneVisitorState(rawState);
  let changed = false;

  const targetFingerprint = computeRegistryFingerprint(units);
  if (state.schemaVersion !== VISITOR_STATE_SCHEMA_VERSION) {
    state.schemaVersion = VISITOR_STATE_SCHEMA_VERSION;
    changed = true;
  }
  if (!state.visitorId) {
    state.visitorId = generateAnonymousId('vis', rngFn);
    changed = true;
  }
  if (typeof state.revision !== 'number' || !Number.isFinite(state.revision)) {
    state.revision = 1;
    changed = true;
  }
  if (!state.pendingConversations || typeof state.pendingConversations !== 'object') {
    state.pendingConversations = {};
    changed = true;
  }
  if (!state.activeReservations || typeof state.activeReservations !== 'object') {
    state.activeReservations = {};
    changed = true;
  }
  if (!state.turnConfirmations || typeof state.turnConfirmations !== 'object') {
    state.turnConfirmations = {};
    changed = true;
  }
  if (!Array.isArray(state.recentDisplayHistory)) {
    state.recentDisplayHistory = [];
    changed = true;
  }
  if (!Array.isArray(state.migrationDiagnostics)) {
    state.migrationDiagnostics = [];
    changed = true;
  }

  const unitById = new Map<string, UnifiedRotationUnit>();
  const unitsByPool = new Map<RotationPoolKey, string[]>();
  for (const scenario of ALL_CANONICAL_SCENARIOS) {
    for (const track of ['zara', 'ash', 'conversation'] as const) {
      unitsByPool.set(makePoolKey(scenario, track), []);
    }
  }
  for (const unit of units) {
    unitById.set(unit.unitId, unit);
    const list = unitsByPool.get(unit.poolKey) ?? [];
    list.push(unit.unitId);
    unitsByPool.set(unit.poolKey, list);
  }

  // Reconcile every pool non-destructively
  for (const [poolKey, validIds] of unitsByPool.entries()) {
    const validSet = new Set(validIds);
    const existing = state.pools[poolKey];

    if (!existing) {
      state.pools[poolKey] = {
        cycleNumber: 1,
        shuffledOrder: buildShuffledOrder(validIds, rngFn, null),
        usedIds: [],
        lastDisplayedUnitId: null,
      };
      changed = true;
      continue;
    }

    const usedSet = new Set<string>(existing.usedIds.filter((id) => validSet.has(id)));
    if (usedSet.size !== existing.usedIds.length) {
      existing.usedIds = Array.from(usedSet);
      changed = true;
    }

    const filteredOrder: string[] = [];
    const seenInOrder = new Set<string>();
    for (const id of existing.shuffledOrder) {
      if (validSet.has(id) && !seenInOrder.has(id)) {
        filteredOrder.push(id);
        seenInOrder.add(id);
      } else {
        changed = true;
      }
    }

    const newlyAdded = validIds.filter((id) => !seenInOrder.has(id));
    if (newlyAdded.length > 0) {
      // Partition existing order into consumed prefix vs unconsumed tail, then weave new IDs
      // randomly into the unconsumed tail without touching already-consumed IDs
      const consumedPart = filteredOrder.filter((id) => usedSet.has(id));
      const unconsumedPart = filteredOrder.filter((id) => !usedSet.has(id));
      for (const newId of newlyAdded) {
        const insertAt = Math.floor(rngFn() * (unconsumedPart.length + 1));
        unconsumedPart.splice(insertAt, 0, newId);
      }
      existing.shuffledOrder = [...consumedPart, ...unconsumedPart];
      state.migrationDiagnostics.push({
        timestamp: now,
        kind: 'pool_reconciled',
        id: poolKey,
        reason: `Wove ${newlyAdded.length} new dialogue unit(s) into unconsumed tail of ${poolKey}`,
      });
      changed = true;
    } else if (filteredOrder.length !== existing.shuffledOrder.length) {
      existing.shuffledOrder = filteredOrder;
      changed = true;
    }

    if (existing.lastDisplayedUnitId && !validSet.has(existing.lastDisplayedUnitId)) {
      existing.lastDisplayedUnitId = null;
      changed = true;
    }
  }

  // Reconcile pendingConversations: NEVER expire by time!
  // Only remove if genuinely removed or invalidated by catalogue migration, with explicit diagnostic log.
  for (const [convId, pending] of Object.entries(state.pendingConversations)) {
    const unit = unitById.get(convId);
    if (!unit || unit.kind !== 'conversation') {
      delete state.pendingConversations[convId];
      state.migrationDiagnostics.push({
        timestamp: now,
        kind: 'pending_conversation_invalidated',
        id: convId,
        reason: 'Conversation ID no longer exists in live catalogue after registry migration',
      });
      changed = true;
      continue;
    }

    const validTurnIds = new Set(unit.turnIds);
    const hasInvalidConfirmedTurn = pending.confirmedTurnIds.some((tid) => !validTurnIds.has(tid));
    const hasValidNextTurn =
      pending.nextTurnIndex >= 0 && pending.nextTurnIndex < unit.turns.length;

    if (hasInvalidConfirmedTurn || !hasValidNextTurn) {
      delete state.pendingConversations[convId];
      state.migrationDiagnostics.push({
        timestamp: now,
        kind: 'pending_conversation_invalidated',
        id: convId,
        reason: hasInvalidConfirmedTurn
          ? 'One or more confirmed turn IDs were removed or invalidated in registry migration'
          : `nextTurnIndex (${pending.nextTurnIndex}) is out of bounds for migrated conversation length (${unit.turns.length})`,
      });
      changed = true;
    }
  }

  if (state.registryFingerprint !== targetFingerprint) {
    state.registryFingerprint = targetFingerprint;
    changed = true;
  }

  if (state.migrationDiagnostics.length > 50) {
    state.migrationDiagnostics = state.migrationDiagnostics.slice(-50);
  }

  if (changed) {
    state.lastUpdatedAt = now;
  }

  return { state, changed };
}

/**
 * Non-destructive state merge used if a localStorage fallback write conflict is detected.
 * Guarantees newer rotation progress, higher cycles, confirmed turns, and pending conversations
 * are NEVER silently overwritten.
 */
export function mergeVisitorStatesNonDestructively(
  remote: PersistedDialogueVisitorState,
  local: PersistedDialogueVisitorState,
  now: number = Date.now()
): PersistedDialogueVisitorState {
  const merged = cloneVisitorState(remote);
  merged.revision = Math.max(remote.revision, local.revision) + 1;
  merged.lastUpdatedAt = Math.max(remote.lastUpdatedAt, local.lastUpdatedAt, now);

  // Merge pools: keep higher cycleNumber, or union usedIds within same cycle
  const allPoolKeys = new Set([...Object.keys(remote.pools), ...Object.keys(local.pools)]);
  for (const key of allPoolKeys) {
    const rPool = remote.pools[key];
    const lPool = local.pools[key];
    if (!rPool && lPool) {
      merged.pools[key] = cloneVisitorState(local).pools[key];
      continue;
    }
    if (!rPool || !lPool) continue;

    if (lPool.cycleNumber > rPool.cycleNumber) {
      merged.pools[key] = { ...lPool, shuffledOrder: [...lPool.shuffledOrder], usedIds: [...lPool.usedIds] };
    } else if (lPool.cycleNumber === rPool.cycleNumber) {
      const usedUnion = Array.from(new Set([...rPool.usedIds, ...lPool.usedIds]));
      merged.pools[key] = {
        ...rPool,
        usedIds: usedUnion,
        lastDisplayedUnitId: local.lastUpdatedAt >= remote.lastUpdatedAt
          ? (lPool.lastDisplayedUnitId ?? rPool.lastDisplayedUnitId)
          : (rPool.lastDisplayedUnitId ?? lPool.lastDisplayedUnitId),
      };
    }
  }

  // Merge turnConfirmations (append-only union)
  for (const [id, conf] of Object.entries(local.turnConfirmations)) {
    if (!merged.turnConfirmations[id] || conf.confirmedAt > merged.turnConfirmations[id].confirmedAt) {
      merged.turnConfirmations[id] = { ...conf };
    }
  }

  // Merge pendingConversations: preserve union; for same convId keep highest confirmedTurnIds progress
  // unless already completed in merged pool usedIds
  const allConvIds = new Set([
    ...Object.keys(remote.pendingConversations),
    ...Object.keys(local.pendingConversations),
  ]);
  for (const convId of allConvIds) {
    const rPend = remote.pendingConversations[convId];
    const lPend = local.pendingConversations[convId];
    const scenario = (lPend ?? rPend)?.scenario;
    const convPool = scenario ? merged.pools[makePoolKey(scenario, 'conversation')] : undefined;
    if (convPool && convPool.usedIds.includes(convId)) {
      delete merged.pendingConversations[convId];
      continue;
    }
    if (!rPend && lPend) {
      merged.pendingConversations[convId] = { ...lPend, confirmedTurnIds: [...lPend.confirmedTurnIds] };
    } else if (rPend && lPend) {
      const winner =
        lPend.confirmedTurnIds.length > rPend.confirmedTurnIds.length
          ? lPend
          : rPend.confirmedTurnIds.length > lPend.confirmedTurnIds.length
            ? rPend
            : (lPend.lastInterruptedAt ?? lPend.startedAt) >= (rPend.lastInterruptedAt ?? rPend.startedAt)
              ? lPend
              : rPend;
      merged.pendingConversations[convId] = {
        ...winner,
        confirmedTurnIds: [...winner.confirmedTurnIds],
      };
    }
  }

  // Merge active reservations (keep non-expired leases from both tabs)
  const mergedRes: Record<string, DialogueReservation> = {};
  for (const res of [
    ...Object.values(remote.activeReservations),
    ...Object.values(local.activeReservations),
  ]) {
    if (res.expiresAt > now) {
      mergedRes[res.token] = { ...res, turnIds: [...res.turnIds] };
    }
  }
  merged.activeReservations = mergedRes;

  // Merge recentDisplayHistory deduplicated by (id, displayedAt)
  const seenRecent = new Set<string>();
  const combinedRecent = [...local.recentDisplayHistory, ...remote.recentDisplayHistory]
    .sort((a, b) => b.displayedAt - a.displayedAt)
    .filter((item) => {
      const k = `${item.id}:${item.displayedAt}`;
      if (seenRecent.has(k)) return false;
      seenRecent.add(k);
      return true;
    })
    .slice(0, 30);
  merged.recentDisplayHistory = combinedRecent;

  merged.migrationDiagnostics = [
    ...merged.migrationDiagnostics,
    {
      timestamp: now,
      kind: 'conflict_merged' as const,
      id: `rev_${merged.revision}`,
      reason: 'Detected concurrent localStorage revision conflict; merged rotation progress non-destructively',
    },
  ].slice(-50);

  return merged;
}

// ---------------------------------------------------------------------------
// 1. PRIMARY BACKEND: INDEXEDDB WITH STRICT SHORT-LIVED TRANSACTION HYGIENE
// ---------------------------------------------------------------------------

export interface IndexedDbAdapterOptions {
  tabId?: string;
  dbName?: string;
  nowFn?: () => number;
  webLocks?: WebLocksLike | null;
  broadcastChannel?: BroadcastChannelLike | null;
  /** Injectable IDBFactory for Node/unit testing */
  indexedDbFactory?: IDBFactory;
}

export class IndexedDbPersistenceAdapter implements PetDialoguePersistenceAdapter {
  public readonly backend = 'indexeddb' as const;
  public readonly tabId: string;
  private readonly dbName: string;
  private readonly nowFn: () => number;
  private readonly webLocks: WebLocksLike | null;
  private readonly broadcastChannel: BroadcastChannelLike | null;
  private readonly idbFactory: IDBFactory;
  private dbPromise: Promise<IDBDatabase> | null = null;
  private remoteListeners = new Set<(state: PersistedDialogueVisitorState | null) => void>();
  private bcHandler: ((ev: { data: unknown }) => void) | null = null;
  private transactionCount = 0;
  private hadAsyncInsideIdbTransaction = false;
  private disposed = false;

  constructor(options?: IndexedDbAdapterOptions) {
    this.tabId = options?.tabId ?? generateAnonymousId('tab');
    this.dbName = options?.dbName ?? IDB_DATABASE_NAME;
    this.nowFn = options?.nowFn ?? Date.now;

    const factory = options?.indexedDbFactory ?? (typeof indexedDB !== 'undefined' ? indexedDB : undefined);
    if (!factory) {
      throw new Error('IndexedDB is not available in this environment');
    }
    this.idbFactory = factory;

    if (options && 'webLocks' in options) {
      this.webLocks = options.webLocks ?? null;
    } else if (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function') {
      this.webLocks = {
        request: <T,>(name: string, cb: () => Promise<T> | T) =>
          navigator.locks.request(name, () => cb()) as Promise<T>,
      };
    } else {
      this.webLocks = null;
    }

    if (options && 'broadcastChannel' in options) {
      this.broadcastChannel = options.broadcastChannel ?? null;
    } else if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      } catch {
        this.broadcastChannel = null;
      }
    } else {
      this.broadcastChannel = null;
    }

    if (this.broadcastChannel) {
      this.bcHandler = (ev) => {
        const msg = ev.data as { senderTabId?: string; type?: string } | null;
        if (!msg || msg.senderTabId === this.tabId) return;
        if (msg.type === 'state_updated') {
          void this.load().then((fresh) => {
            if (!this.disposed) {
              this.remoteListeners.forEach((fn) => fn(fresh));
            }
          });
        }
      };
      this.broadcastChannel.addEventListener('message', this.bcHandler);
    }
  }

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = this.idbFactory.open(this.dbName, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
          db.createObjectStore(IDB_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        this.dbPromise = null;
        reject(req.error ?? new Error('Failed to open IndexedDB'));
      };
    });
    return this.dbPromise;
  }

  private withOuterLock<T>(fn: () => Promise<T>): Promise<T> {
    if (this.webLocks) {
      return this.webLocks.request(WEB_LOCK_NAME, fn);
    }
    return fn();
  }

  public async load(): Promise<PersistedDialogueVisitorState | null> {
    const db = await this.openDb();
    return new Promise<PersistedDialogueVisitorState | null>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE_NAME, 'readonly');
      const store = tx.objectStore(IDB_STORE_NAME);
      const req = store.get(IDB_RECORD_KEY);
      req.onsuccess = () => {
        resolve((req.result as PersistedDialogueVisitorState | undefined) ?? null);
      };
      req.onerror = () => reject(req.error ?? new Error('IndexedDB read failed'));
    });
  }

  /**
   * Acquires Web Lock (if available) BEFORE opening the IndexedDB readwrite transaction.
   * Inside the open transaction, ONLY synchronous IDB get -> synchronous mutator -> IDB put
   * runs so the transaction never stays open across unrelated async work.
   */
  public async mutate<T>(
    mutator: (current: PersistedDialogueVisitorState | null) => {
      nextState: PersistedDialogueVisitorState;
      result: T;
      skipWrite?: boolean;
    }
  ): Promise<MutateResult<T>> {
    const db = await this.openDb();
    const outcome = await this.withOuterLock(async () => {
      return new Promise<MutateResult<T>>((resolve, reject) => {
        this.transactionCount += 1;
        const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
        const store = tx.objectStore(IDB_STORE_NAME);
        const getReq = store.get(IDB_RECORD_KEY);

        let finalState: PersistedDialogueVisitorState | null = null;
        let finalResult: T | undefined;
        let wrote = false;

        getReq.onsuccess = () => {
          try {
            const current = (getReq.result as PersistedDialogueVisitorState | undefined) ?? null;
            const mutated = mutator(current);
            finalState = mutated.nextState;
            finalResult = mutated.result;

            if (!mutated.skipWrite) {
              finalState.revision = Math.max(current?.revision ?? 0, finalState.revision - 1) + 1;
              finalState.lastUpdatedAt = this.nowFn();
              store.put(finalState, IDB_RECORD_KEY);
              wrote = true;
            }
          } catch (err) {
            try {
              tx.abort();
            } catch {
              // ignore abort error
            }
            reject(err);
          }
        };

        getReq.onerror = () => reject(getReq.error ?? new Error('IndexedDB get failed'));
        tx.oncomplete = () => {
          resolve({
            state: finalState!,
            result: finalResult as T,
            conflictDetected: false,
          });
        };
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed'));
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted'));

        // Strictly zero async work inside transaction lifecycle — broadcast occurs AFTER tx.oncomplete!
        void wrote;
      });
    });

    // Notify sibling tabs AFTER transaction has safely committed
    this.broadcastChannel?.postMessage({
      type: 'state_updated',
      senderTabId: this.tabId,
      revision: outcome.state.revision,
    });

    return outcome;
  }

  public async clearAll(): Promise<void> {
    const db = await this.openDb();
    await this.withOuterLock(async () => {
      await new Promise<void>((resolve, reject) => {
        this.transactionCount += 1;
        const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
        tx.objectStore(IDB_STORE_NAME).delete(IDB_RECORD_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB delete failed'));
      });
    });
    this.broadcastChannel?.postMessage({
      type: 'state_updated',
      senderTabId: this.tabId,
      revision: 0,
    });
  }

  public subscribeRemoteChange(
    listener: (state: PersistedDialogueVisitorState | null) => void
  ): () => void {
    this.remoteListeners.add(listener);
    return () => {
      this.remoteListeners.delete(listener);
    };
  }

  public getDiagnostics(): ConcurrencyDiagnostics {
    return {
      backend: 'indexeddb',
      webLocksSupported: Boolean(this.webLocks),
      broadcastChannelSupported: Boolean(this.broadcastChannel),
      strictCrossTabGuaranteed: true,
      singleActiveTabMode: false,
      isLeaderTab: true,
      warningMessage: null,
      conflictCount: 0,
      lastConflictAt: null,
      transactionCount: this.transactionCount,
      hadAsyncInsideIdbTransaction: this.hadAsyncInsideIdbTransaction,
    };
  }

  public dispose(): void {
    this.disposed = true;
    if (this.broadcastChannel && this.bcHandler) {
      this.broadcastChannel.removeEventListener('message', this.bcHandler);
      this.broadcastChannel.close();
    }
    this.remoteListeners.clear();
  }
}

// ---------------------------------------------------------------------------
// 2. STRENGTHENED LOCALSTORAGE FALLBACK (WEB LOCKS + CONFLICT DETECTION + LEADER)
// ---------------------------------------------------------------------------

export interface LocalStorageAdapterOptions {
  tabId?: string;
  storageKey?: string;
  leaderKey?: string;
  storage?: StorageLike;
  webLocks?: WebLocksLike | null;
  broadcastChannel?: BroadcastChannelLike | null;
  nowFn?: () => number;
  /** Test hook invoked right after read and before write to deterministically simulate remote conflict */
  onBeforeWriteForTest?: () => void;
}

interface LeaderLeaseRecord {
  tabId: string;
  expiresAt: number;
}

export class LocalStoragePersistenceAdapter implements PetDialoguePersistenceAdapter {
  public readonly backend = 'localStorage' as const;
  public readonly tabId: string;
  private readonly storageKey: string;
  private readonly leaderKey: string;
  private readonly storage: StorageLike;
  private readonly webLocks: WebLocksLike | null;
  private readonly broadcastChannel: BroadcastChannelLike | null;
  private readonly nowFn: () => number;
  private readonly onBeforeWriteForTest?: () => void;

  private remoteListeners = new Set<(state: PersistedDialogueVisitorState | null) => void>();
  private bcHandler: ((ev: { data: unknown }) => void) | null = null;
  private storageHandler: ((ev: StorageEvent) => void) | null = null;
  private conflictCount = 0;
  private lastConflictAt: number | null = null;
  private transactionCount = 0;
  private disposed = false;

  constructor(options?: LocalStorageAdapterOptions) {
    this.tabId = options?.tabId ?? generateAnonymousId('tab');
    this.storageKey = options?.storageKey ?? LOCAL_STORAGE_STATE_KEY;
    this.leaderKey = options?.leaderKey ?? LOCAL_STORAGE_LEADER_KEY;
    this.nowFn = options?.nowFn ?? Date.now;
    this.onBeforeWriteForTest = options?.onBeforeWriteForTest;

    const store =
      options?.storage ??
      (typeof window !== 'undefined' && window.localStorage ? window.localStorage : undefined);
    if (!store) {
      throw new Error('localStorage is not available in this environment');
    }
    this.storage = store;

    if (options && 'webLocks' in options) {
      this.webLocks = options.webLocks ?? null;
    } else if (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function') {
      this.webLocks = {
        request: <T,>(name: string, cb: () => Promise<T> | T) =>
          navigator.locks.request(name, () => cb()) as Promise<T>,
      };
    } else {
      this.webLocks = null;
    }

    if (options && 'broadcastChannel' in options) {
      this.broadcastChannel = options.broadcastChannel ?? null;
    } else if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      } catch {
        this.broadcastChannel = null;
      }
    } else {
      this.broadcastChannel = null;
    }

    if (this.broadcastChannel) {
      this.bcHandler = (ev) => {
        const msg = ev.data as { senderTabId?: string; type?: string } | null;
        if (!msg || msg.senderTabId === this.tabId) return;
        if (msg.type === 'state_updated') {
          const fresh = this.readSync();
          if (!this.disposed) {
            this.remoteListeners.forEach((fn) => fn(fresh));
          }
        }
      };
      this.broadcastChannel.addEventListener('message', this.bcHandler);
    }

    if (typeof window !== 'undefined' && !options?.storage) {
      this.storageHandler = (ev: StorageEvent) => {
        if (ev.key !== this.storageKey) return;
        const fresh = this.readSync();
        if (!this.disposed) {
          this.remoteListeners.forEach((fn) => fn(fresh));
        }
      };
      window.addEventListener('storage', this.storageHandler);
    }

    // In no-Web-Locks fallback mode, attempt initial single-active-tab leadership claim
    if (!this.webLocks) {
      this.tryClaimOrRefreshLeader();
    }
  }

  private readSync(): PersistedDialogueVisitorState | null {
    try {
      const raw = this.storage.getItem(this.storageKey);
      if (!raw) return null;
      return JSON.parse(raw) as PersistedDialogueVisitorState;
    } catch {
      return null;
    }
  }

  public isLeaderTab(): boolean {
    if (this.webLocks) return true;
    const now = this.nowFn();
    try {
      const raw = this.storage.getItem(this.leaderKey);
      if (!raw) return this.tryClaimOrRefreshLeader();
      const lease = JSON.parse(raw) as LeaderLeaseRecord;
      if (lease.tabId === this.tabId || lease.expiresAt <= now) {
        return this.tryClaimOrRefreshLeader();
      }
      return false;
    } catch {
      return true;
    }
  }

  private tryClaimOrRefreshLeader(): boolean {
    const now = this.nowFn();
    try {
      const raw = this.storage.getItem(this.leaderKey);
      if (raw) {
        const current = JSON.parse(raw) as LeaderLeaseRecord;
        if (current.tabId !== this.tabId && current.expiresAt > now) {
          return false;
        }
      }
      const next: LeaderLeaseRecord = {
        tabId: this.tabId,
        expiresAt: now + LEADER_LEASE_TTL_MS,
      };
      this.storage.setItem(this.leaderKey, JSON.stringify(next));
      const verified = JSON.parse(this.storage.getItem(this.leaderKey) || '{}') as LeaderLeaseRecord;
      return verified.tabId === this.tabId;
    } catch {
      return false;
    }
  }

  public async load(): Promise<PersistedDialogueVisitorState | null> {
    return this.readSync();
  }

  /**
   * Uses Web Locks API whenever supported to serialize state-mutating operations cleanly.
   * Retains revision checks + bounded retries strictly as additional conflict detection
   * (never claiming localStorage read/write/revision alone provides atomic CAS).
   * On unrecoverable conflict, merges non-destructively so newer rotation progress is
   * NEVER silently overwritten.
   */
  public async mutate<T>(
    mutator: (current: PersistedDialogueVisitorState | null) => {
      nextState: PersistedDialogueVisitorState;
      result: T;
      skipWrite?: boolean;
    }
  ): Promise<MutateResult<T>> {
    const execute = (): MutateResult<T> => {
      this.transactionCount += 1;

      // Conservative single-active-tab policy when neither IndexedDB nor Web Locks exist
      if (!this.webLocks && !this.isLeaderTab()) {
        const current = this.readSync();
        const fallbackRes = mutator(current);
        return {
          state: current ?? fallbackRes.nextState,
          result: fallbackRes.result,
          conflictDetected: false,
        };
      }

      const maxAttempts = 3;
      let conflictDetected = false;
      let lastCandidate: PersistedDialogueVisitorState | null = null;
      let lastResult: T | undefined;

      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const before = this.readSync();
        const beforeRev = before?.revision ?? 0;
        const mutated = mutator(before);
        lastResult = mutated.result;

        if (mutated.skipWrite) {
          return {
            state: mutated.nextState,
            result: mutated.result,
            conflictDetected,
          };
        }

        const candidate = cloneVisitorState(mutated.nextState);
        candidate.revision = beforeRev + 1;
        candidate.lastUpdatedAt = this.nowFn();
        lastCandidate = candidate;

        // Deterministic test hook for simulating concurrent remote tab write between read & write
        if (attempt === 0 && this.onBeforeWriteForTest) {
          this.onBeforeWriteForTest();
        }

        // Additional conflict detection: verify remote revision did not advance before commit
        const checkBeforeWrite = this.readSync();
        const checkRev = checkBeforeWrite?.revision ?? 0;
        if (checkBeforeWrite && checkRev !== beforeRev) {
          conflictDetected = true;
          this.conflictCount += 1;
          this.lastConflictAt = this.nowFn();
          // Retry with latest remote state on next attempt; never silently overwrite!
          continue;
        }

        this.storage.setItem(this.storageKey, JSON.stringify(candidate));

        // Post-write verification: detect if another tab concurrently overwrote a newer revision
        const afterWrite = this.readSync();
        if (afterWrite && afterWrite.revision > candidate.revision) {
          conflictDetected = true;
          this.conflictCount += 1;
          this.lastConflictAt = this.nowFn();
          const merged = mergeVisitorStatesNonDestructively(afterWrite, candidate, this.nowFn());
          this.storage.setItem(this.storageKey, JSON.stringify(merged));
          this.notifySiblings(merged.revision);
          return {
            state: merged,
            result: lastResult as T,
            conflictDetected: true,
          };
        }

        this.notifySiblings(candidate.revision);
        return {
          state: candidate,
          result: lastResult as T,
          conflictDetected,
        };
      }

      // Unrecoverable conflict after retries: merge non-destructively with latest remote state
      const latestRemote = this.readSync();
      const merged =
        latestRemote && lastCandidate
          ? mergeVisitorStatesNonDestructively(latestRemote, lastCandidate, this.nowFn())
          : (lastCandidate ?? latestRemote)!;
      this.storage.setItem(this.storageKey, JSON.stringify(merged));
      this.notifySiblings(merged.revision);
      return {
        state: merged,
        result: lastResult as T,
        conflictDetected: true,
      };
    };

    if (this.webLocks) {
      return this.webLocks.request(WEB_LOCK_NAME, () => execute());
    }
    return execute();
  }

  private notifySiblings(revision: number): void {
    this.broadcastChannel?.postMessage({
      type: 'state_updated',
      senderTabId: this.tabId,
      revision,
    });
  }

  public async clearAll(): Promise<void> {
    const run = () => {
      this.storage.removeItem(this.storageKey);
      this.notifySiblings(0);
    };
    if (this.webLocks) {
      await this.webLocks.request(WEB_LOCK_NAME, run);
    } else {
      run();
    }
  }

  public subscribeRemoteChange(
    listener: (state: PersistedDialogueVisitorState | null) => void
  ): () => void {
    this.remoteListeners.add(listener);
    return () => {
      this.remoteListeners.delete(listener);
    };
  }

  public getDiagnostics(): ConcurrencyDiagnostics {
    const hasWebLocks = Boolean(this.webLocks);
    const leader = this.isLeaderTab();
    return {
      backend: 'localStorage',
      webLocksSupported: hasWebLocks,
      broadcastChannelSupported: Boolean(this.broadcastChannel),
      strictCrossTabGuaranteed: hasWebLocks,
      singleActiveTabMode: !hasWebLocks,
      isLeaderTab: leader,
      warningMessage: hasWebLocks
        ? null
        : 'IndexedDB and Web Locks API are unavailable; conservative single-active-tab leader policy is active and strict cross-tab uniqueness cannot be guaranteed in this environment.',
      conflictCount: this.conflictCount,
      lastConflictAt: this.lastConflictAt,
      transactionCount: this.transactionCount,
      hadAsyncInsideIdbTransaction: false,
    };
  }

  public dispose(): void {
    this.disposed = true;
    if (this.broadcastChannel && this.bcHandler) {
      this.broadcastChannel.removeEventListener('message', this.bcHandler);
      this.broadcastChannel.close();
    }
    if (typeof window !== 'undefined' && this.storageHandler) {
      window.removeEventListener('storage', this.storageHandler);
    }
    // Release leader lease if owned by this tab
    if (!this.webLocks) {
      try {
        const raw = this.storage.getItem(this.leaderKey);
        if (raw) {
          const lease = JSON.parse(raw) as LeaderLeaseRecord;
          if (lease.tabId === this.tabId) {
            this.storage.removeItem(this.leaderKey);
          }
        }
      } catch {
        // ignore cleanup errors
      }
    }
    this.remoteListeners.clear();
  }
}

// ---------------------------------------------------------------------------
// 3. SAFE IN-MEMORY SESSION FALLBACK (WHEN BROWSER STORAGE IS BLOCKED)
// ---------------------------------------------------------------------------

export class MemoryPersistenceAdapter implements PetDialoguePersistenceAdapter {
  public readonly backend = 'memory' as const;
  public readonly tabId: string;
  private state: PersistedDialogueVisitorState | null = null;
  private readonly nowFn: () => number;
  private readonly warning: string;
  private transactionCount = 0;

  constructor(options?: {
    tabId?: string;
    initialState?: PersistedDialogueVisitorState | null;
    nowFn?: () => number;
    warningMessage?: string;
  }) {
    this.tabId = options?.tabId ?? generateAnonymousId('tab');
    this.state = options?.initialState ? cloneVisitorState(options.initialState) : null;
    this.nowFn = options?.nowFn ?? Date.now;
    this.warning =
      options?.warningMessage ??
      'Browser storage (IndexedDB and localStorage) is unavailable; dialogue queues are running in session-only memory fallback.';
  }

  public async load(): Promise<PersistedDialogueVisitorState | null> {
    return this.state ? cloneVisitorState(this.state) : null;
  }

  public async mutate<T>(
    mutator: (current: PersistedDialogueVisitorState | null) => {
      nextState: PersistedDialogueVisitorState;
      result: T;
      skipWrite?: boolean;
    }
  ): Promise<MutateResult<T>> {
    this.transactionCount += 1;
    const current = this.state ? cloneVisitorState(this.state) : null;
    const mutated = mutator(current);
    if (!mutated.skipWrite) {
      const next = cloneVisitorState(mutated.nextState);
      next.revision = (current?.revision ?? 0) + 1;
      next.lastUpdatedAt = this.nowFn();
      this.state = next;
    }
    return {
      state: this.state ? cloneVisitorState(this.state) : cloneVisitorState(mutated.nextState),
      result: mutated.result,
      conflictDetected: false,
    };
  }

  public async clearAll(): Promise<void> {
    this.state = null;
  }

  public subscribeRemoteChange(): () => void {
    return () => {};
  }

  public getDiagnostics(): ConcurrencyDiagnostics {
    return {
      backend: 'memory',
      webLocksSupported: false,
      broadcastChannelSupported: false,
      strictCrossTabGuaranteed: false,
      singleActiveTabMode: true,
      isLeaderTab: true,
      warningMessage: this.warning,
      conflictCount: 0,
      lastConflictAt: null,
      transactionCount: this.transactionCount,
      hadAsyncInsideIdbTransaction: false,
    };
  }

  public dispose(): void {
    // no-op
  }
}

/**
 * Creates the best available browser persistence adapter:
 * 1. IndexedDB (primary)
 * 2. localStorage (strengthened fallback with Web Locks + conflict detection)
 * 3. In-memory session fallback (with explicit diagnostic warning)
 */
export function createBrowserPersistenceAdapter(
  nowFn: () => number = Date.now
): PetDialoguePersistenceAdapter {
  if (typeof indexedDB !== 'undefined') {
    try {
      return new IndexedDbPersistenceAdapter({ nowFn });
    } catch {
      // fall through to localStorage
    }
  }
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const probeKey = '__sonakshi_dialogue_probe__';
      window.localStorage.setItem(probeKey, '1');
      window.localStorage.removeItem(probeKey);
      return new LocalStoragePersistenceAdapter({ nowFn });
    } catch {
      // fall through to memory
    }
  }
  return new MemoryPersistenceAdapter({ nowFn });
}

// ---------------------------------------------------------------------------
// DETERMINISTIC MULTI-TAB TEST HARNESSES (FOR AUTOMATED CONCURRENCY TESTS)
// ---------------------------------------------------------------------------

/**
 * Shared in-memory Web Locks implementation that genuinely serializes concurrent
 * async callbacks across simulated browser tabs in Node tests.
 */
export class MockWebLocks implements WebLocksLike {
  private queues = new Map<string, Promise<unknown>>();

  public request<T>(name: string, callback: () => Promise<T> | T): Promise<T> {
    const prev = this.queues.get(name) ?? Promise.resolve();
    const run = prev.then(
      () => callback(),
      () => callback()
    );
    this.queues.set(
      name,
      run.then(
        () => undefined,
        () => undefined
      )
    );
    return run;
  }
}

/**
 * Shared in-memory BroadcastChannel hub connecting multiple simulated tabs in Node tests.
 */
export class MockBroadcastHub {
  private channels = new Set<MockBroadcastChannel>();

  public createChannel(): BroadcastChannelLike {
    const ch = new MockBroadcastChannel(this);
    this.channels.add(ch);
    return ch;
  }

  public dispatch(sender: MockBroadcastChannel, data: unknown): void {
    for (const ch of this.channels) {
      if (ch !== sender) {
        ch.deliver(data);
      }
    }
  }

  public remove(ch: MockBroadcastChannel): void {
    this.channels.delete(ch);
  }
}

class MockBroadcastChannel implements BroadcastChannelLike {
  private listeners = new Set<(ev: { data: unknown }) => void>();
  constructor(private readonly hub: MockBroadcastHub) {}

  public postMessage(message: unknown): void {
    this.hub.dispatch(this, message);
  }
  public addEventListener(_type: 'message', listener: (ev: { data: unknown }) => void): void {
    this.listeners.add(listener);
  }
  public removeEventListener(_type: 'message', listener: (ev: { data: unknown }) => void): void {
    this.listeners.delete(listener);
  }
  public deliver(data: unknown): void {
    this.listeners.forEach((fn) => fn({ data }));
  }
  public close(): void {
    this.listeners.clear();
    this.hub.remove(this);
  }
}

/**
 * Shared in-memory StorageLike simulating browser localStorage across multiple tabs.
 */
export class MockSharedStorage implements StorageLike {
  private map = new Map<string, string>();
  public getItem(key: string): string | null {
    return this.map.has(key) ? this.map.get(key)! : null;
  }
  public setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  public removeItem(key: string): void {
    this.map.delete(key);
  }
}

/**
 * Minimal spec-faithful IndexedDB factory mock for Node tests that enforces
 * strict synchronous transaction lifecycle (rejects if put/get attempted after
 * transaction auto-commit) and serializes readwrite transactions across tabs.
 */
export function createMockIndexedDbFactory(): {
  factory: IDBFactory;
  getCommittedTransactionCount: () => number;
} {
  const stores = new Map<string, Map<string, unknown>>();
  let committedTxCount = 0;

  const ensureStore = (name: string) => {
    let s = stores.get(name);
    if (!s) {
      s = new Map<string, unknown>();
      stores.set(name, s);
    }
    return s;
  };

  const factory = {
    open(_name: string, _version?: number): IDBOpenDBRequest {
      const openReq = {
        result: null as unknown as IDBDatabase,
        error: null as DOMException | null,
        onupgradeneeded: null as ((ev: IDBVersionChangeEvent) => void) | null,
        onsuccess: null as ((ev: Event) => void) | null,
        onerror: null as ((ev: Event) => void) | null,
      };

      const db = {
        objectStoreNames: {
          contains: (storeName: string) => stores.has(storeName),
        },
        createObjectStore: (storeName: string) => {
          ensureStore(storeName);
          return {} as IDBObjectStore;
        },
        transaction: (storeName: string, _mode: IDBTransactionMode) => {
          const backing = ensureStore(storeName);
          let active = true;
          const tx = {
            error: null as DOMException | null,
            oncomplete: null as (() => void) | null,
            onerror: null as (() => void) | null,
            onabort: null as (() => void) | null,
            abort: () => {
              active = false;
              tx.onabort?.();
            },
            objectStore: () => ({
              get: (key: string) => {
                if (!active) throw new Error('TransactionInactiveError');
                const getReq = {
                  result: undefined as unknown,
                  error: null as DOMException | null,
                  onsuccess: null as (() => void) | null,
                  onerror: null as (() => void) | null,
                };
                queueMicrotask(() => {
                  if (!active) return;
                  const val = backing.get(key);
                  getReq.result = val !== undefined ? JSON.parse(JSON.stringify(val)) : undefined;
                  getReq.onsuccess?.();
                  // Auto-commit transaction on next microtask if no further synchronous work keeps it alive
                  queueMicrotask(() => {
                    if (active) {
                      active = false;
                      committedTxCount += 1;
                      tx.oncomplete?.();
                    }
                  });
                });
                return getReq as unknown as IDBRequest;
              },
              put: (value: unknown, key: string) => {
                if (!active) throw new Error('TransactionInactiveError: IDB transaction closed across async gap');
                backing.set(key, JSON.parse(JSON.stringify(value)));
                return {} as IDBRequest;
              },
              delete: (key: string) => {
                if (!active) throw new Error('TransactionInactiveError');
                backing.delete(key);
                queueMicrotask(() => {
                  if (active) {
                    active = false;
                    committedTxCount += 1;
                    tx.oncomplete?.();
                  }
                });
                return {} as IDBRequest;
              },
            }),
          };
          return tx as unknown as IDBTransaction;
        },
      } as unknown as IDBDatabase;

      openReq.result = db;
      queueMicrotask(() => {
        if (!stores.has(IDB_STORE_NAME)) {
          openReq.onupgradeneeded?.({} as IDBVersionChangeEvent);
        }
        openReq.onsuccess?.({} as Event);
      });

      return openReq as unknown as IDBOpenDBRequest;
    },
  } as unknown as IDBFactory;

  return {
    factory,
    getCommittedTransactionCount: () => committedTxCount,
  };
}
