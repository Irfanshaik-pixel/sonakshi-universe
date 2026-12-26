import assert from 'node:assert/strict';
import type { BeginningsChapterId } from '../../../data/beginningsBook';
import {
  ALL_CANONICAL_SCENARIOS,
  ALL_EXTENDED_DIALOGUES,
  auditDialogueRegistry,
  makePoolKey as buildPoolKey,
  getLegacyMappingReport,
  ORIGINAL_150_ADAPTED,
  UNIFIED_ROTATION_UNITS,
  UNIFIED_UNITS_BY_POOL,
  type CanonicalDialogueScenario,
  type ExtendedDialogueEntry,
  type RotationPoolTrack,
  type UnifiedRotationUnit,
} from '../dialogues';
import { DIALOGUE_ENTRIES, DIALOGUE_THREADS } from '../petDialogueRegistry';
import {
  createMockIndexedDbFactory,
  IndexedDbPersistenceAdapter,
  LocalStoragePersistenceAdapter,
  MemoryPersistenceAdapter,
  mergeVisitorStatesNonDestructively,
  MockBroadcastHub,
  MockSharedStorage,
  MockWebLocks,
  reconcileVisitorStateWithCatalogue,
  type PersistedDialogueVisitorState,
} from '../PetDialoguePersistence';
import { PetDialogueRotationEngine } from '../PetDialogueRotationEngine';
import {
  CatDialogueManager,
  createSeededRng,
  type ActiveTurnPayload,
} from '../PetDialogueManager';
import { CatContextManager } from '../CatContextManager';
import {
  createInitialRelationshipMemory,
  PetChoreographer,
} from '../PetChoreographer';
import { PetPhysicsStore } from '../PetPhysicsStore';
import {
  mapClickTargetToTrigger,
  mapHoverTargetToTrigger,
  mapSectionIdToTrigger,
  resolveSectionFromPathname,
} from '../PetWebsiteEventBridge';
import type {
  PetContextSnapshot,
  PetEntity,
  PetId,
  PetSiteSection,
  RelationshipState,
} from '../petTypes';

interface TestRecord {
  name: string;
  passed: boolean;
  error?: unknown;
}

const records: TestRecord[] = [];

async function runTest(name: string, fn: () => void | Promise<void>): Promise<void> {
  try {
    await fn();
    records.push({ name, passed: true });
    console.log(`  PASS  ${name}`);
  } catch (error) {
    records.push({ name, passed: false, error });
    console.error(`  FAIL  ${name}`);
    console.error(`        ${error instanceof Error ? error.stack ?? error.message : String(error)}`);
  }
}

function makeSyntheticEntry(
  id: string,
  speaker: PetId,
  scenario: CanonicalDialogueScenario,
  opts?: {
    conversationId?: string;
    turnIndex?: number;
    nextId?: string;
    chapterScope?: BeginningsChapterId;
    routeScope?: PetSiteSection;
    trigger?: ExtendedDialogueEntry['trigger'];
  }
): ExtendedDialogueEntry {
  return {
    id,
    speaker,
    recipient: opts?.conversationId ? (speaker === 'zara' ? 'ash' : 'zara') : 'mom',
    dialogueType: opts?.conversationId ? 'conversation_turn' : 'solo',
    source: 'expanded',
    scenario,
    trigger: opts?.trigger ?? 'ambient.opportunity',
    mood: speaker === 'zara' ? 'curious' : 'calm',
    ...(opts?.routeScope ? { routeScope: [opts.routeScope] } : {}),
    ...(opts?.chapterScope ? { chapterScope: opts.chapterScope } : {}),
    text: `Synthetic line ${id}`,
    animationIntent: 'idle_blink',
    animationClip: 'idle_front',
    bubbleStyle: 'speech',
    tone: 'affectionate',
    priority: 50,
    ...(opts?.conversationId ? { conversationId: opts.conversationId } : {}),
    ...(typeof opts?.turnIndex === 'number' ? { turnIndex: opts.turnIndex } : {}),
    ...(opts?.nextId ? { followUpId: opts.nextId } : {}),
    minDisplayMs: 4500,
    dismissalPolicy: 'manual_or_auto',
    autoDismissAfterMs: 6000,
    cooldownMs: 30000,
    antiRepeatGroup: opts?.conversationId ?? id,
  };
}

function makeSyntheticUnit(
  unitId: string,
  scenario: CanonicalDialogueScenario,
  track: RotationPoolTrack,
  opts?: {
    turnCount?: number;
    chapterScope?: BeginningsChapterId;
    routeScope?: PetSiteSection;
    trigger?: ExtendedDialogueEntry['trigger'];
  }
): UnifiedRotationUnit {
  const turnCount = track === 'conversation' ? (opts?.turnCount ?? 2) : 1;
  const trigger = opts?.trigger ?? 'ambient.opportunity';
  const turns: ExtendedDialogueEntry[] = [];
  for (let i = 0; i < turnCount; i += 1) {
    const speaker: PetId =
      track === 'zara' ? 'zara' : track === 'ash' ? 'ash' : i % 2 === 0 ? 'zara' : 'ash';
    const turnId = turnCount === 1 ? unitId : `${unitId}-t${i + 1}`;
    const nextId = i < turnCount - 1 ? `${unitId}-t${i + 2}` : undefined;
    turns.push(
      makeSyntheticEntry(turnId, speaker, scenario, {
        conversationId: track === 'conversation' ? unitId : undefined,
        turnIndex: track === 'conversation' ? i : undefined,
        nextId,
        chapterScope: opts?.chapterScope,
        routeScope: opts?.routeScope,
        trigger,
      })
    );
  }
  return {
    unitId,
    kind: track === 'conversation' ? 'conversation' : 'solo',
    source: 'expanded',
    scenario,
    track,
    poolKey: buildPoolKey(scenario, track),
    speaker: track === 'conversation' ? 'both' : track,
    trigger,
    triggers: [trigger],
    ...(opts?.routeScope ? { routeScope: [opts.routeScope] } : {}),
    ...(opts?.chapterScope ? { chapterScope: opts.chapterScope } : {}),
    antiRepeatGroup: unitId,
    requiresBothPresent: track === 'conversation',
    turns,
    turnIds: turns.map((t) => t.id),
  };
}

async function main(): Promise<void> {
  console.log('\n=== Zara & Ash Persistent Scenario Shuffle-Bag Dialogue Engine — Full Verification Suite ===\n');

  // -------------------------------------------------------------------------
  // SECTION 1: 10-METRIC REGISTRY INTEGRITY AUDIT & 80-THREAD LEGACY MAPPING
  // -------------------------------------------------------------------------
  console.log('[1] Registry Integrity Audit & Complete Legacy Mapping');

  const audit = auditDialogueRegistry();
  const legacyReport = getLegacyMappingReport();

  await runTest('Audit: 1,150 dialogue records (150 verbatim legacy + 1,000 expanded), 0 integrity issues', () => {
    assert.equal(audit.valid, true, JSON.stringify(audit, null, 2));
    assert.equal(audit.accounting.totalDialogueRecords, 1150);
    assert.equal(audit.originalLegacyRecords, 150);
    assert.equal(audit.originalLegacyThreads, 80);
    assert.equal(audit.expandedRecords, 1000);
    assert.equal(audit.totalUniqueIds, 1150);
    assert.equal(ALL_EXTENDED_DIALOGUES.length, 1150);
    assert.equal(audit.duplicateIds.length, 0, `Duplicate IDs: ${audit.duplicateIds.join(', ')}`);
    assert.equal(audit.duplicateNormalizedTexts.length, 0, `Normalized duplicate texts found`);
    assert.equal(audit.crossLibraryDuplicateTexts.length, 0, `Cross-library duplicate texts found`);
    assert.equal(audit.missingScenarioAssignments.length, 0, `Missing scenario assignments`);
    assert.equal(audit.invalidTriggers.length, 0, `Invalid triggers found`);
    assert.equal(audit.invalidConversationRelationships.length, 0, `Invalid conversation links`);
    assert.equal(audit.invalidClips.length, 0, `Invalid clips found`);
    assert.equal(audit.invalidSuggestions.length, 0, `Invalid suggestions found`);
    assert.equal(
      audit.accounting.zaraSoloRecords +
        audit.accounting.ashSoloRecords +
        audit.accounting.individualConversationTurns,
      1150
    );
    assert.equal(
      audit.accounting.zaraSoloRecords +
        audit.accounting.ashSoloRecords +
        audit.accounting.completeLinkedConversations,
      audit.accounting.atomicRotationUnits
    );
  });

  await runTest('Audit: All 80 legacy threads & 150 original records mapped verbatim into 12 canonical scenarios', () => {
    assert.equal(legacyReport.length, 80);
    assert.equal(DIALOGUE_THREADS.length, 80);
    const totalMappedIds = legacyReport.reduce((sum, r) => sum + r.dialogueIds.length, 0);
    assert.equal(totalMappedIds, 150);
    for (let i = 0; i < DIALOGUE_ENTRIES.length; i += 1) {
      assert.equal(ORIGINAL_150_ADAPTED[i].id, DIALOGUE_ENTRIES[i].id);
      assert.equal(ORIGINAL_150_ADAPTED[i].text, DIALOGUE_ENTRIES[i].text);
      assert.equal(ORIGINAL_150_ADAPTED[i].speaker, DIALOGUE_ENTRIES[i].speaker);
    }
    const validScenarioSet = new Set<string>(ALL_CANONICAL_SCENARIOS);
    for (const row of legacyReport) {
      assert.ok(validScenarioSet.has(row.canonicalScenario), `Invalid scenario ${row.canonicalScenario}`);
    }
  });

  // -------------------------------------------------------------------------
  // SECTION 2: CORE AUTOMATED TESTS (TESTS A–K)
  // -------------------------------------------------------------------------
  console.log('\n[2] Core Rotation, Persistence & Concurrency Tests (A–K)');

  await runTest('Test A: No Repetition across 100-item pool; cycle 2 begins cleanly without boundary repeat', () => {
    const units = Array.from({ length: 100 }, (_, i) =>
      makeSyntheticUnit(`U-${String(i + 1).padStart(3, '0')}`, 'homepage_navigation', 'zara')
    );
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units,
      rngFn: createSeededRng(101),
    });

    const seen = new Set<string>();
    let lastUnitId = '';
    for (let i = 0; i < 100; i += 1) {
      const sel = engine.selectAndReserve({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      assert.ok(sel, `Selection ${i + 1} returned null`);
      assert.equal(seen.has(sel.unit.unitId), false, `Repeated ${sel.unit.unitId} inside cycle 1`);
      seen.add(sel.unit.unitId);
      lastUnitId = sel.unit.unitId;
      const conf = engine.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
      assert.equal(conf.confirmed, true);
    }
    assert.equal(seen.size, 100);

    const sel101 = engine.selectAndReserve({
      scenario: 'homepage_navigation',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'zara',
    });
    assert.ok(sel101);
    assert.equal(sel101.cycleNumber, 2);
    assert.notEqual(sel101.unit.unitId, lastUnitId, 'Cycle 2 first entry repeated cycle 1 last entry');
    engine.dispose();
  });

  await runTest('Test B: Persistence Across Reload (IndexedDB & localStorage) completes remaining 60 with 0 repeats', async () => {
    const units = Array.from({ length: 100 }, (_, i) =>
      makeSyntheticUnit(`R-${String(i + 1).padStart(3, '0')}`, 'homepage_navigation', 'zara')
    );

    // Sub-check 1: IndexedDB primary adapter
    const idbMock = createMockIndexedDbFactory();
    const locks = new MockWebLocks();
    const hub = new MockBroadcastHub();
    const adapter1 = new IndexedDbPersistenceAdapter({
      indexedDbFactory: idbMock.factory,
      webLocks: locks,
      broadcastChannel: hub.createChannel(),
    });
    const engine1 = new PetDialogueRotationEngine({
      adapter: adapter1,
      units,
      rngFn: createSeededRng(202),
    });
    await engine1.ready();

    const first40 = new Set<string>();
    for (let i = 0; i < 40; i += 1) {
      const sel = await engine1.selectAndReserveAsync({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      assert.ok(sel);
      first40.add(sel.unit.unitId);
      await engine1.confirmTurnDisplayedAsync(sel.reservationToken, sel.turnsToPlay[0].id);
    }
    engine1.dispose();

    // Reload fresh engine against same IndexedDB store
    const adapter2 = new IndexedDbPersistenceAdapter({
      indexedDbFactory: idbMock.factory,
      webLocks: locks,
      broadcastChannel: hub.createChannel(),
    });
    const engine2 = new PetDialogueRotationEngine({
      adapter: adapter2,
      units,
      rngFn: createSeededRng(303),
    });
    await engine2.ready();

    const next60 = new Set<string>();
    for (let i = 0; i < 60; i += 1) {
      const sel = await engine2.selectAndReserveAsync({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      assert.ok(sel);
      assert.equal(first40.has(sel.unit.unitId), false, `Reload repeated ${sel.unit.unitId} from first 40`);
      assert.equal(next60.has(sel.unit.unitId), false, `Reload repeated ${sel.unit.unitId} inside next 60`);
      next60.add(sel.unit.unitId);
      await engine2.confirmTurnDisplayedAsync(sel.reservationToken, sel.turnsToPlay[0].id);
    }
    assert.equal(first40.size + next60.size, 100);
    engine2.dispose();

    // Sub-check 2: localStorage fallback adapter reload
    const sharedStorage = new MockSharedStorage();
    const ls1 = new LocalStoragePersistenceAdapter({
      storage: sharedStorage,
      webLocks: new MockWebLocks(),
    });
    const lsEngine1 = new PetDialogueRotationEngine({
      adapter: ls1,
      units,
      rngFn: createSeededRng(404),
    });
    await lsEngine1.ready();
    const lsFirst = new Set<string>();
    for (let i = 0; i < 25; i += 1) {
      const sel = await lsEngine1.selectAndReserveAsync({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      assert.ok(sel);
      lsFirst.add(sel.unit.unitId);
      await lsEngine1.confirmTurnDisplayedAsync(sel.reservationToken, sel.turnsToPlay[0].id);
    }
    lsEngine1.dispose();

    const ls2 = new LocalStoragePersistenceAdapter({
      storage: sharedStorage,
      webLocks: new MockWebLocks(),
    });
    const lsEngine2 = new PetDialogueRotationEngine({
      adapter: ls2,
      units,
      rngFn: createSeededRng(505),
    });
    await lsEngine2.ready();
    for (let i = 0; i < 75; i += 1) {
      const sel = await lsEngine2.selectAndReserveAsync({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      assert.ok(sel);
      assert.equal(lsFirst.has(sel.unit.unitId), false);
      await lsEngine2.confirmTurnDisplayedAsync(sel.reservationToken, sel.turnsToPlay[0].id);
    }
    lsEngine2.dispose();
  });

  await runTest('Test C: Scenario Separation — exhausting Scenario A leaves Scenario B untouched', () => {
    const units = [
      ...Array.from({ length: 12 }, (_, i) =>
        makeSyntheticUnit(`SA-${i}`, 'homepage_navigation', 'zara')
      ),
      ...Array.from({ length: 12 }, (_, i) =>
        makeSyntheticUnit(`SB-${i}`, 'special_memories_cricket', 'zara')
      ),
    ];
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units,
      rngFn: createSeededRng(11),
    });

    for (let i = 0; i < 12; i += 1) {
      const sel = engine.selectAndReserve({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      assert.ok(sel);
      engine.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
    }

    const snap = engine.getDiagnosticsSnapshot();
    const poolA = snap.pools.find((p) => p.poolKey === buildPoolKey('homepage_navigation', 'zara'))!;
    const poolB = snap.pools.find(
      (p) => p.poolKey === buildPoolKey('special_memories_cricket', 'zara')
    )!;
    assert.equal(poolA.usedUnitsCount, 12);
    assert.equal(poolA.remainingUnitsCount, 0);
    assert.equal(poolB.usedUnitsCount, 0);
    assert.equal(poolB.remainingUnitsCount, 12);
    assert.equal(poolB.cycleNumber, 1);
    engine.dispose();
  });

  await runTest('Test D: Speaker Separation — exhausting Zara leaves Ash and Conversation tracks intact', () => {
    const units = [
      ...Array.from({ length: 6 }, (_, i) => makeSyntheticUnit(`Z-${i}`, 'homepage_navigation', 'zara')),
      ...Array.from({ length: 6 }, (_, i) => makeSyntheticUnit(`A-${i}`, 'homepage_navigation', 'ash')),
      ...Array.from({ length: 4 }, (_, i) =>
        makeSyntheticUnit(`C-${i}`, 'homepage_navigation', 'conversation', { turnCount: 2 })
      ),
    ];
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units,
      rngFn: createSeededRng(22),
    });

    for (let i = 0; i < 6; i += 1) {
      const sel = engine.selectAndReserve({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      assert.ok(sel);
      engine.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
    }

    const snap = engine.getDiagnosticsSnapshot();
    assert.equal(
      snap.pools.find((p) => p.poolKey === buildPoolKey('homepage_navigation', 'zara'))!.usedUnitsCount,
      6
    );
    assert.equal(
      snap.pools.find((p) => p.poolKey === buildPoolKey('homepage_navigation', 'ash'))!.usedUnitsCount,
      0
    );
    assert.equal(
      snap.pools.find((p) => p.poolKey === buildPoolKey('homepage_navigation', 'conversation'))!
        .usedUnitsCount,
      0
    );
    engine.dispose();
  });

  await runTest('Test E: 4-Level Accounting & Linked Conversation Atomicity (Turn 1 alone NEVER completes conversation)', () => {
    const conv = makeSyntheticUnit('CONV-ATOM', 'zara_ash_relationship', 'conversation', {
      turnCount: 2,
    });
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units: [conv],
      rngFn: createSeededRng(33),
    });

    const sel = engine.selectAndReserve({
      scenario: 'zara_ash_relationship',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    });
    assert.ok(sel);
    assert.equal(sel.turnsToPlay.length, 2);

    // Confirm Turn 1 ONLY
    const c1 = engine.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
    assert.equal(c1.confirmed, true);
    assert.equal(c1.conversationCompleted, false);

    // Interrupt before Turn 2
    engine.releaseReservation(sel.reservationToken, 'interrupted_after_turn_1');

    const stateMid = engine.getStateSnapshot();
    const poolMid = stateMid.pools[buildPoolKey('zara_ash_relationship', 'conversation')];
    assert.equal(poolMid.usedIds.includes('CONV-ATOM'), false, 'Turn 1 alone must NOT complete conversation');
    assert.ok(stateMid.pendingConversations['CONV-ATOM'], 'Pending conversation must be persisted');
    assert.deepEqual(stateMid.pendingConversations['CONV-ATOM'].confirmedTurnIds, ['CONV-ATOM-t1']);
    assert.equal(stateMid.pendingConversations['CONV-ATOM'].nextTurnIndex, 1);
    assert.ok(stateMid.turnConfirmations['CONV-ATOM-t1']);
    assert.equal(stateMid.turnConfirmations['CONV-ATOM-t1']?.turnIndex, 0);
    assert.equal(stateMid.turnConfirmations['CONV-ATOM-t2'], undefined);

    // Now resume & confirm Turn 2
    const sel2 = engine.selectAndReserve({
      scenario: 'zara_ash_relationship',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    });
    assert.ok(sel2);
    assert.equal(sel2.isResumedConversation, true);
    assert.equal(sel2.startTurnIndex, 1);
    assert.equal(sel2.turnsToPlay.length, 1);
    assert.equal(sel2.turnsToPlay[0].id, 'CONV-ATOM-t2');

    const c2 = engine.confirmTurnDisplayed(sel2.reservationToken, 'CONV-ATOM-t2');
    assert.equal(c2.confirmed, true);
    assert.equal(c2.conversationCompleted, true);

    const stateEnd = engine.getStateSnapshot();
    assert.equal(stateEnd.pools[buildPoolKey('zara_ash_relationship', 'conversation')].usedIds.includes('CONV-ATOM'), true);
    assert.equal(stateEnd.pendingConversations['CONV-ATOM'], undefined);
    engine.dispose();
  });

  await runTest('Test F: Non-Destructive Temporary Ineligibility preserves skipped entry for later eligibility', () => {
    const units = [
      makeSyntheticUnit('CH-BUNNY', 'digital_book_chapters', 'zara', {
        chapterScope: 'the-bunny-gift',
      }),
      makeSyntheticUnit('CH-GLOBAL-1', 'digital_book_chapters', 'zara'),
      makeSyntheticUnit('CH-GLOBAL-2', 'digital_book_chapters', 'zara'),
    ];
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units,
      rngFn: createSeededRng(44),
    });

    // Under chapter 'the-first-hello', CH-BUNNY is temporarily ineligible
    const displayedOnFirstHello: string[] = [];
    for (let i = 0; i < 3; i += 1) {
      const sel = engine.selectAndReserve({
        scenario: 'digital_book_chapters',
        trigger: 'ambient.opportunity',
        section: 'how-it-started',
        activeChapterId: 'the-first-hello',
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      if (!sel) break;
      displayedOnFirstHello.push(sel.unit.unitId);
      engine.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
    }

    assert.equal(displayedOnFirstHello.includes('CH-BUNNY'), false);
    assert.equal(displayedOnFirstHello.length, 2);

    // CH-BUNNY MUST still be unused (NOT consumed or discarded!)
    const poolMid = engine.getStateSnapshot().pools[buildPoolKey('digital_book_chapters', 'zara')];
    assert.equal(poolMid.usedIds.includes('CH-BUNNY'), false);
    assert.equal(poolMid.cycleNumber, 1);

    // Switch to 'the-bunny-gift' -> CH-BUNNY immediately becomes eligible and finishes cycle 1!
    const selBunny = engine.selectAndReserve({
      scenario: 'digital_book_chapters',
      trigger: 'ambient.opportunity',
      section: 'how-it-started',
      activeChapterId: 'the-bunny-gift',
      presentPets: { zara: true, ash: true },
      preferredTrack: 'zara',
    });
    assert.ok(selBunny);
    assert.equal(selBunny.unit.unitId, 'CH-BUNNY');
    assert.equal(selBunny.cycleNumber, 1);
    engine.confirmTurnDisplayed(selBunny.reservationToken, selBunny.turnsToPlay[0].id);

    const poolAfter = engine.getStateSnapshot().pools[buildPoolKey('digital_book_chapters', 'zara')];
    assert.equal(poolAfter.usedIds.length, 3);
    engine.dispose();
  });

  await runTest('Test G: Cycle Completion & Boundary Anti-Repeat across 3 full cycles', () => {
    const units = Array.from({ length: 15 }, (_, i) =>
      makeSyntheticUnit(`G-${i}`, 'photos_galleries', 'ash')
    );
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units,
      rngFn: createSeededRng(55),
    });

    let prevCycleLast = '';
    for (let cycle = 1; cycle <= 3; cycle += 1) {
      const seenInCycle = new Set<string>();
      for (let i = 0; i < 15; i += 1) {
        const sel = engine.selectAndReserve({
          scenario: 'photos_galleries',
          trigger: 'ambient.opportunity',
          section: 'things-we-hold-dear',
          activeChapterId: null,
          presentPets: { zara: true, ash: true },
          preferredTrack: 'ash',
        });
        assert.ok(sel);
        assert.equal(sel.cycleNumber, cycle);
        if (i === 0 && prevCycleLast) {
          assert.notEqual(
            sel.unit.unitId,
            prevCycleLast,
            `Boundary repeat at cycle ${cycle}: ${sel.unit.unitId}`
          );
        }
        assert.equal(seenInCycle.has(sel.unit.unitId), false);
        seenInCycle.add(sel.unit.unitId);
        if (i === 14) prevCycleLast = sel.unit.unitId;
        engine.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
      }
      assert.equal(seenInCycle.size, 15);
    }
    engine.dispose();
  });

  await runTest('Test H: Zero Unrelated Fallback — returns null peacefully when 0 entries eligible', () => {
    const units = [
      makeSyntheticUnit('ONLY-BUNNY', 'digital_book_chapters', 'zara', {
        chapterScope: 'the-bunny-gift',
      }),
      makeSyntheticUnit('OTHER-SCENARIO', 'homepage_navigation', 'zara'),
    ];
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units,
      rngFn: createSeededRng(66),
    });

    const sel = engine.selectAndReserve({
      scenario: 'digital_book_chapters',
      trigger: 'ambient.opportunity',
      section: 'how-it-started',
      activeChapterId: 'the-first-hello',
      presentPets: { zara: true, ash: true },
      preferredTrack: 'zara',
    });
    assert.equal(sel, null, 'Must return null instead of falling back to another scenario or chapter');
    engine.dispose();
  });

  await runTest('Test I: Registry Update Migration appends new units and prunes removed ones non-destructively', () => {
    const v1Units = Array.from({ length: 10 }, (_, i) =>
      makeSyntheticUnit(`M-${i}`, 'homepage_navigation', 'zara')
    );
    const engine1 = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units: v1Units,
      rngFn: createSeededRng(77),
    });

    const usedInV1: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      const sel = engine1.selectAndReserve({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      });
      assert.ok(sel);
      usedInV1.push(sel.unit.unitId);
      engine1.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
    }

    const oldState = engine1.getStateSnapshot();
    const removedIds = new Set([v1Units[0].unitId, v1Units[9].unitId]);
    const v2Units = [
      ...v1Units.filter((u) => !removedIds.has(u.unitId)),
      ...Array.from({ length: 5 }, (_, i) =>
        makeSyntheticUnit(`M-NEW-${i}`, 'homepage_navigation', 'zara')
      ),
    ];

    const { state: reconciled } = reconcileVisitorStateWithCatalogue(oldState, v2Units, {
      rngFn: createSeededRng(88),
      nowFn: () => 5000,
    });
    const pool = reconciled.pools[buildPoolKey('homepage_navigation', 'zara')];
    assert.equal(pool.shuffledOrder.length, 13);
    for (const removed of removedIds) {
      assert.equal(pool.shuffledOrder.includes(removed), false);
      assert.equal(pool.usedIds.includes(removed), false);
    }
    for (let i = 0; i < 5; i += 1) {
      assert.equal(pool.shuffledOrder.includes(`M-NEW-${i}`), true);
      assert.equal(pool.usedIds.includes(`M-NEW-${i}`), false);
    }
    for (const u of usedInV1) {
      if (!removedIds.has(u)) {
        assert.equal(pool.usedIds.includes(u), true, `Valid used ID ${u} should be preserved`);
      }
    }
    engine1.dispose();
  });

  await runTest('Test J: Cross-Tab Concurrency (IndexedDB short-lived tx, localStorage Web Locks + conflict merge, no-locks leader warning)', async () => {
    const units = Array.from({ length: 30 }, (_, i) =>
      makeSyntheticUnit(`CT-${i}`, 'homepage_navigation', 'zara')
    );

    // J1: IndexedDB + Web Locks + BroadcastChannel across 2 concurrent tabs
    const idbMock = createMockIndexedDbFactory();
    const locks = new MockWebLocks();
    const hub = new MockBroadcastHub();

    const idbAdapter1 = new IndexedDbPersistenceAdapter({
      indexedDbFactory: idbMock.factory,
      webLocks: locks,
      broadcastChannel: hub.createChannel(),
    });
    const idbAdapter2 = new IndexedDbPersistenceAdapter({
      indexedDbFactory: idbMock.factory,
      webLocks: locks,
      broadcastChannel: hub.createChannel(),
    });

    const tab1 = new PetDialogueRotationEngine({
      adapter: idbAdapter1,
      units,
      rngFn: createSeededRng(1001),
    });
    const tab2 = new PetDialogueRotationEngine({
      adapter: idbAdapter2,
      units,
      rngFn: createSeededRng(1002),
    });
    await Promise.all([tab1.ready(), tab2.ready()]);

    const pickedByTabs: string[] = [];
    for (let round = 0; round < 15; round += 1) {
      const [r1, r2] = await Promise.all([
        tab1.selectAndReserveAsync({
          scenario: 'homepage_navigation',
          trigger: 'ambient.opportunity',
          section: 'home',
          activeChapterId: null,
          presentPets: { zara: true, ash: true },
          preferredTrack: 'zara',
        }),
        tab2.selectAndReserveAsync({
          scenario: 'homepage_navigation',
          trigger: 'ambient.opportunity',
          section: 'home',
          activeChapterId: null,
          presentPets: { zara: true, ash: true },
          preferredTrack: 'zara',
        }),
      ]);
      assert.ok(r1 && r2);
      assert.notEqual(
        r1.unit.unitId,
        r2.unit.unitId,
        `Two tabs reserved the SAME dialogue ${r1.unit.unitId} simultaneously!`
      );
      pickedByTabs.push(r1.unit.unitId, r2.unit.unitId);
      await Promise.all([
        tab1.confirmTurnDisplayedAsync(r1.reservationToken, r1.turnsToPlay[0].id),
        tab2.confirmTurnDisplayedAsync(r2.reservationToken, r2.turnsToPlay[0].id),
      ]);
    }
    assert.equal(new Set(pickedByTabs).size, 30, 'All 30 units must be uniquely distributed across tabs');
    assert.equal(idbAdapter1.getDiagnostics().hadAsyncInsideIdbTransaction, false);
    assert.equal(idbAdapter2.getDiagnostics().hadAsyncInsideIdbTransaction, false);
    assert.ok(idbMock.getCommittedTransactionCount() > 0);
    tab1.dispose();
    tab2.dispose();

    // J2: localStorage + Web Locks + forced revision conflict non-destructive merge
    const sharedStorage = new MockSharedStorage();
    const lsLocks = new MockWebLocks();
    const lsTab1 = new PetDialogueRotationEngine({
      adapter: new LocalStoragePersistenceAdapter({ storage: sharedStorage, webLocks: lsLocks }),
      units,
      rngFn: createSeededRng(2001),
    });
    const lsTab2 = new PetDialogueRotationEngine({
      adapter: new LocalStoragePersistenceAdapter({ storage: sharedStorage, webLocks: lsLocks }),
      units,
      rngFn: createSeededRng(2002),
    });
    await Promise.all([lsTab1.ready(), lsTab2.ready()]);

    const [lsR1, lsR2] = await Promise.all([
      lsTab1.selectAndReserveAsync({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      }),
      lsTab2.selectAndReserveAsync({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'zara',
      }),
    ]);
    assert.ok(lsR1 && lsR2);
    assert.notEqual(lsR1.unit.unitId, lsR2.unit.unitId);

    // Direct non-destructive merge check: newer progress from Tab A and Tab B both survive merge
    await lsTab1.confirmTurnDisplayedAsync(lsR1.reservationToken, lsR1.turnsToPlay[0].id);
    const stateA = lsTab1.getStateSnapshot();
    const stateB: PersistedDialogueVisitorState = structuredClone(stateA);
    const poolKey = buildPoolKey('homepage_navigation', 'zara');
    stateB.pools[poolKey].usedIds = [...new Set([...stateB.pools[poolKey].usedIds, 'CT-29'])];
    stateB.turnConfirmations['CT-29'] = {
      dialogueId: 'CT-29',
      conversationId: null,
      turnIndex: 0,
      speaker: 'zara',
      scenario: 'homepage_navigation',
      cycleNumber: 1,
      confirmedAt: Date.now() + 10,
    };
    const merged = mergeVisitorStatesNonDestructively(stateA, stateB);
    assert.equal(merged.pools[poolKey].usedIds.includes(lsR1.unit.unitId), true);
    assert.equal(merged.pools[poolKey].usedIds.includes('CT-29'), true);
    lsTab1.dispose();
    lsTab2.dispose();

    // J3: No-IndexedDB + No-Web-Locks conservative single-active-tab fallback warning
    const noLockStorage = new MockSharedStorage();
    const fallbackAdapter = new LocalStoragePersistenceAdapter({
      storage: noLockStorage,
      webLocks: null,
      broadcastChannel: null,
    });
    const diag = fallbackAdapter.getDiagnostics();
    assert.equal(diag.webLocksSupported, false);
    assert.equal(diag.singleActiveTabMode, true);
    assert.ok(
      diag.warningMessage && diag.warningMessage.toLowerCase().includes('web locks'),
      'Must emit explicit diagnostic capability warning when Web Locks API is unavailable'
    );
    fallbackAdapter.dispose();
  });

  await runTest('Test K: Reservation Recovery releases unconfirmed reservation cleanly without consuming ID', () => {
    const units = [makeSyntheticUnit('REC-1', 'homepage_navigation', 'zara')];
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units,
      rngFn: createSeededRng(99),
    });

    const first = engine.selectAndReserve({
      scenario: 'homepage_navigation',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'zara',
    });
    assert.ok(first);
    assert.equal(first.unit.unitId, 'REC-1');

    // Simulate renderer suppression / abort BEFORE confirmation
    engine.releaseReservation(first.reservationToken, 'renderer_suppressed');

    const poolAfterRelease = engine.getStateSnapshot().pools[buildPoolKey('homepage_navigation', 'zara')];
    assert.equal(poolAfterRelease.usedIds.length, 0);
    assert.equal(Object.keys(engine.getStateSnapshot().activeReservations).length, 0);

    // Must still be selectable in Cycle 1!
    const retry = engine.selectAndReserve({
      scenario: 'homepage_navigation',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'zara',
    });
    assert.ok(retry);
    assert.equal(retry.unit.unitId, 'REC-1');
    assert.equal(retry.cycleNumber, 1);
    engine.dispose();
  });

  // -------------------------------------------------------------------------
  // SECTION 3: PERSISTENT CONVERSATION RECOVERY TESTS (R1–R8)
  // -------------------------------------------------------------------------
  console.log('\n[3] Persistent Conversation Recovery & Priority Tests (R1–R8)');

  await runTest('Test R1: 3-day (>=72h) & 30-day return resumes Turn 2 indefinitely (never expires, never restarts Turn 1)', async () => {
    let clock = 1_700_000_000_000;
    const idbMock = createMockIndexedDbFactory();
    const conv = makeSyntheticUnit('CONV-LONG-GAP', 'zara_ash_relationship', 'conversation', {
      turnCount: 3,
    });

    const eng1 = new PetDialogueRotationEngine({
      adapter: new IndexedDbPersistenceAdapter({
        indexedDbFactory: idbMock.factory,
        webLocks: new MockWebLocks(),
      }),
      units: [conv],
      nowFn: () => clock,
      rngFn: createSeededRng(301),
    });
    await eng1.ready();

    const s1 = await eng1.selectAndReserveAsync({
      scenario: 'zara_ash_relationship',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    });
    assert.ok(s1);
    assert.equal(s1.turnsToPlay[0].id, 'CONV-LONG-GAP-t1');
    await eng1.confirmTurnDisplayedAsync(s1.reservationToken, 'CONV-LONG-GAP-t1');
    await eng1.releaseReservationAsync(s1.reservationToken, 'tab_closed');
    eng1.dispose();

    // Advance 30 days (far past any 72-hour gap!)
    clock += 30 * 24 * 60 * 60 * 1000;

    const eng2 = new PetDialogueRotationEngine({
      adapter: new IndexedDbPersistenceAdapter({
        indexedDbFactory: idbMock.factory,
        webLocks: new MockWebLocks(),
      }),
      units: [conv],
      nowFn: () => clock,
      rngFn: createSeededRng(302),
    });
    await eng2.ready();

    const pending = eng2.getStateSnapshot().pendingConversations['CONV-LONG-GAP'];
    assert.ok(pending, 'Pending conversation MUST survive 30 days without auto-expiration');
    assert.equal(pending.nextTurnIndex, 1);

    const s2 = await eng2.selectAndReserveAsync({
      scenario: 'zara_ash_relationship',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    });
    assert.ok(s2);
    assert.equal(s2.isResumedConversation, true);
    assert.equal(s2.startTurnIndex, 1);
    assert.deepEqual(
      s2.turnsToPlay.map((t) => t.id),
      ['CONV-LONG-GAP-t2', 'CONV-LONG-GAP-t3']
    );
    eng2.dispose();
  });

  await runTest('Test R2, R3, R4: Multi-scenario pending conversations coexist independently, resume cleanly without overwriting each other, and never count complete early', () => {
    const clock = 2_000_000;
    const convA = makeSyntheticUnit('CONV-SCEN-A', 'homepage_navigation', 'conversation', { turnCount: 2 });
    const convB = makeSyntheticUnit('CONV-SCEN-B', 'special_memories_cricket', 'conversation', {
      turnCount: 2,
    });
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units: [convA, convB],
      nowFn: () => clock,
      rngFn: createSeededRng(401),
    });

    // Interrupt Scenario A after Turn 1
    const rA = engine.selectAndReserve({
      scenario: 'homepage_navigation',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    })!;
    engine.confirmTurnDisplayed(rA.reservationToken, 'CONV-SCEN-A-t1');
    engine.releaseReservation(rA.reservationToken, 'navigated_to_cricket');

    // Interrupt Scenario B after Turn 1
    const rB = engine.selectAndReserve({
      scenario: 'special_memories_cricket',
      trigger: 'ambient.opportunity',
      section: 'special-memories',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    })!;
    engine.confirmTurnDisplayed(rB.reservationToken, 'CONV-SCEN-B-t1');
    engine.releaseReservation(rB.reservationToken, 'navigated_back_home');

    // R2 + R4: Both preserved independently AND neither in usedIds
    const snapMid = engine.getStateSnapshot();
    assert.ok(snapMid.pendingConversations['CONV-SCEN-A']);
    assert.ok(snapMid.pendingConversations['CONV-SCEN-B']);
    assert.equal(
      snapMid.pools[buildPoolKey('homepage_navigation', 'conversation')].usedIds.includes('CONV-SCEN-A'),
      false
    );
    assert.equal(
      snapMid.pools[buildPoolKey('special_memories_cricket', 'conversation')].usedIds.includes('CONV-SCEN-B'),
      false
    );

    // R3: Returning to Scenario A resumes CONV-SCEN-A from Turn 2 without touching CONV-SCEN-B
    const resumeA = engine.selectAndReserve({
      scenario: 'homepage_navigation',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    })!;
    assert.equal(resumeA.unit.unitId, 'CONV-SCEN-A');
    assert.equal(resumeA.startTurnIndex, 1);
    const doneA = engine.confirmTurnDisplayed(resumeA.reservationToken, 'CONV-SCEN-A-t2');
    assert.equal(doneA.conversationCompleted, true);

    const snapAfterA = engine.getStateSnapshot();
    assert.equal(snapAfterA.pendingConversations['CONV-SCEN-A'], undefined);
    assert.ok(
      snapAfterA.pendingConversations['CONV-SCEN-B'],
      'Resuming Scenario A must NOT overwrite or clear Scenario B pending conversation'
    );
    assert.equal(
      snapAfterA.pools[buildPoolKey('homepage_navigation', 'conversation')].usedIds.includes('CONV-SCEN-A'),
      true
    );
    assert.equal(
      snapAfterA.pools[buildPoolKey('special_memories_cricket', 'conversation')].usedIds.includes('CONV-SCEN-B'),
      false
    );
    engine.dispose();
  });

  await runTest('Test R5: Zero repeated confirmed turns, hard turn-order guard & cross-tab simultaneous resume lock', async () => {
    const conv = makeSyntheticUnit('CONV-GUARD', 'homepage_navigation', 'conversation', {
      turnCount: 2,
    });

    // Hard turn-order guard in CatDialogueManager: if Turn 1 is never confirmed in explicit mode, Turn 2 is blocked!
    let clock = 50_000;
    const timers: Array<{ id: number; at: number; cb: () => void; cleared: boolean }> = [];
    let tid = 1;
    const emitted: ActiveTurnPayload[] = [];
    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units: [conv],
      nowFn: () => clock,
      rngFn: createSeededRng(501),
    });
    const mgr = new CatDialogueManager({
      rotationEngine: engine,
      confirmMode: 'explicit',
      nowFn: () => clock,
      rngFn: createSeededRng(501),
      setTimeoutFn: (cb, ms) => {
        const id = tid++;
        timers.push({ id, at: clock + ms, cb, cleared: false });
        return id;
      },
      clearTimeoutFn: (h) => {
        const t = timers.find((x) => x.id === h);
        if (t) t.cleared = true;
      },
      onEmitTurn: (p) => {
        emitted.push(p);
        // Deliberately do NOT confirm Turn 1!
      },
      onClearBubbles: () => {},
    });

    mgr.triggerExtendedContextEvent('ambient.opportunity', {
      tier: 1,
      scenarioOverride: 'homepage_navigation',
      preferredTrack: 'conversation',
      bypassRateLimit: true,
    });
    assert.equal(emitted.length, 1);
    assert.equal(emitted[0].turnIndex, 0);

    // Advance past Turn 1 duration -> Turn 2 MUST be blocked because Turn 1 was unconfirmed
    for (const t of timers.filter((x) => !x.cleared).sort((a, b) => a.at - b.at)) {
      if (t.cleared) continue;
      t.cleared = true;
      clock = t.at;
      t.cb();
    }
    assert.equal(emitted.length, 1, 'Turn 2 must NEVER emit when Turn 1 was not confirmed');
    mgr.dispose();

    // Cross-tab simultaneous resume lock: Tab 1 reserves pending CONV-GUARD -> Tab 2 cannot reserve it
    const idbMock = createMockIndexedDbFactory();
    const locks = new MockWebLocks();
    const tab1 = new PetDialogueRotationEngine({
      adapter: new IndexedDbPersistenceAdapter({ indexedDbFactory: idbMock.factory, webLocks: locks }),
      units: [conv],
      rngFn: createSeededRng(502),
    });
    const tab2 = new PetDialogueRotationEngine({
      adapter: new IndexedDbPersistenceAdapter({ indexedDbFactory: idbMock.factory, webLocks: locks }),
      units: [conv],
      rngFn: createSeededRng(503),
    });
    await Promise.all([tab1.ready(), tab2.ready()]);

    const t1Start = await tab1.selectAndReserveAsync({
      scenario: 'homepage_navigation',
      trigger: 'ambient.opportunity',
      section: 'home',
      activeChapterId: null,
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    });
    assert.ok(t1Start);
    await tab1.confirmTurnDisplayedAsync(t1Start.reservationToken, 'CONV-GUARD-t1');
    await tab1.releaseReservationAsync(t1Start.reservationToken, 'paused');

    // Now Tab 1 and Tab 2 race to resume CONV-GUARD simultaneously
    const [res1, res2] = await Promise.all([
      tab1.selectAndReserveAsync({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'conversation',
      }),
      tab2.selectAndReserveAsync({
        scenario: 'homepage_navigation',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'conversation',
      }),
    ]);
    const winners = [res1, res2].filter(Boolean);
    assert.equal(winners.length, 1, 'Exactly one tab may reserve a pending conversation at a time');
    assert.equal(winners[0]!.startTurnIndex, 1);
    tab1.dispose();
    tab2.dispose();
  });

  await runTest('Test R6: Registry migration preserves valid pendingConversations and clears only removed/invalidated ones with diagnostic', () => {
    const cKeep = makeSyntheticUnit('C-KEEP', 'homepage_navigation', 'conversation', { turnCount: 2 });
    const cRemove = makeSyntheticUnit('C-REMOVE', 'homepage_navigation', 'conversation', { turnCount: 2 });
    const cBroken = makeSyntheticUnit('C-BROKEN', 'homepage_navigation', 'conversation', { turnCount: 2 });

    const eng = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units: [cKeep, cRemove, cBroken],
      rngFn: createSeededRng(601),
    });

    const baseState = eng.getStateSnapshot();
    baseState.pendingConversations['C-KEEP'] = {
      conversationId: 'C-KEEP',
      scenario: 'homepage_navigation',
      cycleNumber: 1,
      confirmedTurnIds: ['C-KEEP-t1'],
      nextTurnIndex: 1,
      startedAt: 1000,
      lastInterruptedAt: 1500,
      status: 'interrupted',
    };
    baseState.pendingConversations['C-REMOVE'] = {
      conversationId: 'C-REMOVE',
      scenario: 'homepage_navigation',
      cycleNumber: 1,
      confirmedTurnIds: ['C-REMOVE-t1'],
      nextTurnIndex: 1,
      startedAt: 1100,
      lastInterruptedAt: 1600,
      status: 'interrupted',
    };
    baseState.pendingConversations['C-BROKEN'] = {
      conversationId: 'C-BROKEN',
      scenario: 'homepage_navigation',
      cycleNumber: 1,
      confirmedTurnIds: ['C-BROKEN-OLD-TURN-ID'],
      nextTurnIndex: 1,
      startedAt: 1200,
      lastInterruptedAt: 1700,
      status: 'interrupted',
    };

    // New catalogue keeps C-KEEP and C-BROKEN (with different turn ID), removes C-REMOVE
    const { state: reconciled } = reconcileVisitorStateWithCatalogue(baseState, [cKeep, cBroken], {
      rngFn: createSeededRng(602),
      nowFn: () => 9999,
    });

    assert.ok(reconciled.pendingConversations['C-KEEP'], 'Valid pending conversation must be preserved');
    assert.equal(reconciled.pendingConversations['C-REMOVE'], undefined);
    assert.equal(reconciled.pendingConversations['C-BROKEN'], undefined);
    assert.ok(
      reconciled.migrationDiagnostics.some(
        (d) => d.kind === 'pending_conversation_invalidated' && d.id === 'C-REMOVE'
      )
    );
    assert.ok(
      reconciled.migrationDiagnostics.some(
        (d) => d.kind === 'pending_conversation_invalidated' && d.id === 'C-BROKEN'
      )
    );

    const pool = reconciled.pools[buildPoolKey('homepage_navigation', 'conversation')];
    assert.equal(pool.usedIds.includes('C-REMOVE'), false);
    assert.equal(pool.usedIds.includes('C-BROKEN'), false);
    eng.dispose();
  });

  await runTest('Test R7: Same-scenario oldest-eligible priority (startedAt ASC, conversationId ASC) blocks fresh shuffle-bag conversations', async () => {
    const cTieA = makeSyntheticUnit('C-TIE-A', 'zara_ash_relationship', 'conversation', { turnCount: 2 });
    const cTieB = makeSyntheticUnit('C-TIE-B', 'zara_ash_relationship', 'conversation', { turnCount: 2 });
    const cLate = makeSyntheticUnit('C-LATE', 'zara_ash_relationship', 'conversation', { turnCount: 2 });
    const cFresh = makeSyntheticUnit('C-FRESH', 'zara_ash_relationship', 'conversation', { turnCount: 2 });

    let clock = 1000;
    const adapter = new MemoryPersistenceAdapter();
    const eng1 = new PetDialogueRotationEngine({
      adapter,
      units: [cTieA, cTieB, cLate, cFresh],
      nowFn: () => clock,
      rngFn: createSeededRng(701),
    });
    await eng1.ready();

    // Seed 3 interrupted pending conversations directly via adapter.mutate
    const seeded = eng1.getStateSnapshot();
    seeded.pendingConversations = {
      'C-LATE': {
        conversationId: 'C-LATE',
        scenario: 'zara_ash_relationship',
        cycleNumber: 1,
        confirmedTurnIds: ['C-LATE-t1'],
        nextTurnIndex: 1,
        startedAt: 3000,
        lastInterruptedAt: 3500,
        status: 'interrupted',
      },
      'C-TIE-B': {
        conversationId: 'C-TIE-B',
        scenario: 'zara_ash_relationship',
        cycleNumber: 1,
        confirmedTurnIds: ['C-TIE-B-t1'],
        nextTurnIndex: 1,
        startedAt: 1000,
        lastInterruptedAt: 1500,
        status: 'interrupted',
      },
      'C-TIE-A': {
        conversationId: 'C-TIE-A',
        scenario: 'zara_ash_relationship',
        cycleNumber: 1,
        confirmedTurnIds: ['C-TIE-A-t1'],
        nextTurnIndex: 1,
        startedAt: 1000,
        lastInterruptedAt: 1400,
        status: 'interrupted',
      },
    };
    await adapter.mutate(() => ({ nextState: seeded, result: true }));

    const eng2 = new PetDialogueRotationEngine({
      adapter,
      units: [cTieA, cTieB, cLate, cFresh],
      nowFn: () => (clock += 1000),
      rngFn: createSeededRng(702),
    });
    await eng2.ready();

    const resumedOrder: string[] = [];
    for (let i = 0; i < 4; i += 1) {
      const sel = eng2.selectAndReserve({
        scenario: 'zara_ash_relationship',
        trigger: 'ambient.opportunity',
        section: 'home',
        activeChapterId: null,
        presentPets: { zara: true, ash: true },
        preferredTrack: 'conversation',
      });
      assert.ok(sel);
      resumedOrder.push(sel.unit.unitId);
      if (i < 3) {
        assert.equal(
          sel.isResumedConversation,
          true,
          `Pick ${i + 1} must resume waiting pending conversation before starting fresh`
        );
        assert.equal(sel.startTurnIndex, 1);
        eng2.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
      } else {
        assert.equal(sel.isResumedConversation, false);
        assert.equal(sel.unit.unitId, 'C-FRESH');
        eng2.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[0].id);
        eng2.confirmTurnDisplayed(sel.reservationToken, sel.turnsToPlay[1].id);
      }
    }

    assert.deepEqual(resumedOrder, ['C-TIE-A', 'C-TIE-B', 'C-LATE', 'C-FRESH']);
    eng1.dispose();
    eng2.dispose();
  });

  await runTest('Test R8: Same-scenario temporarily ineligible older pending conversation is preserved while newer eligible pending resumes first, then older resumes when valid', async () => {
    const cOldBunny = makeSyntheticUnit('C-OLD-BUNNY', 'digital_book_chapters', 'conversation', {
      turnCount: 2,
      chapterScope: 'the-bunny-gift',
    });
    const cNewIkea = makeSyntheticUnit('C-NEW-IKEA', 'digital_book_chapters', 'conversation', {
      turnCount: 2,
      chapterScope: 'the-ikea-visit',
    });
    const cFreshIkea = makeSyntheticUnit('C-FRESH-IKEA', 'digital_book_chapters', 'conversation', {
      turnCount: 2,
      chapterScope: 'the-ikea-visit',
    });

    const adapter = new MemoryPersistenceAdapter();
    const eng1 = new PetDialogueRotationEngine({
      adapter,
      units: [cOldBunny, cNewIkea, cFreshIkea],
      rngFn: createSeededRng(801),
    });
    await eng1.ready();

    const state = eng1.getStateSnapshot();
    state.pendingConversations = {
      'C-OLD-BUNNY': {
        conversationId: 'C-OLD-BUNNY',
        scenario: 'digital_book_chapters',
        cycleNumber: 1,
        confirmedTurnIds: ['C-OLD-BUNNY-t1'],
        nextTurnIndex: 1,
        startedAt: 1000,
        lastInterruptedAt: 1500,
        status: 'interrupted',
      },
      'C-NEW-IKEA': {
        conversationId: 'C-NEW-IKEA',
        scenario: 'digital_book_chapters',
        cycleNumber: 1,
        confirmedTurnIds: ['C-NEW-IKEA-t1'],
        nextTurnIndex: 1,
        startedAt: 2000,
        lastInterruptedAt: 2500,
        status: 'interrupted',
      },
    };
    await adapter.mutate(() => ({ nextState: state, result: true }));

    const eng2 = new PetDialogueRotationEngine({
      adapter,
      units: [cOldBunny, cNewIkea, cFreshIkea],
      rngFn: createSeededRng(802),
    });
    await eng2.ready();

    // While on 'the-ikea-visit', C-OLD-BUNNY is temporarily ineligible -> C-NEW-IKEA resumes first!
    const pick1 = eng2.selectAndReserve({
      scenario: 'digital_book_chapters',
      trigger: 'ambient.opportunity',
      section: 'how-it-started',
      activeChapterId: 'the-ikea-visit',
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    });
    assert.ok(pick1);
    assert.equal(pick1.unit.unitId, 'C-NEW-IKEA');
    assert.equal(pick1.isResumedConversation, true);
    assert.equal(pick1.startTurnIndex, 1);
    eng2.confirmTurnDisplayed(pick1.reservationToken, 'C-NEW-IKEA-t2');

    // C-OLD-BUNNY MUST still be preserved untouched!
    assert.ok(
      eng2.getStateSnapshot().pendingConversations['C-OLD-BUNNY'],
      'Temporarily ineligible older pending conversation must NEVER be discarded'
    );

    // Even if we stay on 'the-ikea-visit' and trigger again, C-OLD-BUNNY is STILL skipped non-destructively while C-FRESH-IKEA runs
    const pick2 = eng2.selectAndReserve({
      scenario: 'digital_book_chapters',
      trigger: 'ambient.opportunity',
      section: 'how-it-started',
      activeChapterId: 'the-ikea-visit',
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    });
    assert.ok(pick2);
    assert.equal(pick2.unit.unitId, 'C-FRESH-IKEA');
    eng2.confirmTurnDisplayed(pick2.reservationToken, 'C-FRESH-IKEA-t1');
    eng2.confirmTurnDisplayed(pick2.reservationToken, 'C-FRESH-IKEA-t2');
    assert.ok(eng2.getStateSnapshot().pendingConversations['C-OLD-BUNNY']);

    // Now switch to 'the-bunny-gift' -> C-OLD-BUNNY immediately resumes at Turn 2 and completes!
    const pick3 = eng2.selectAndReserve({
      scenario: 'digital_book_chapters',
      trigger: 'ambient.opportunity',
      section: 'how-it-started',
      activeChapterId: 'the-bunny-gift',
      presentPets: { zara: true, ash: true },
      preferredTrack: 'conversation',
    });
    assert.ok(pick3);
    assert.equal(pick3.unit.unitId, 'C-OLD-BUNNY');
    assert.equal(pick3.isResumedConversation, true);
    assert.equal(pick3.startTurnIndex, 1);
    const doneOld = eng2.confirmTurnDisplayed(pick3.reservationToken, 'C-OLD-BUNNY-t2');
    assert.equal(doneOld.conversationCompleted, true);
    assert.equal(eng2.getStateSnapshot().pendingConversations['C-OLD-BUNNY'], undefined);

    eng1.dispose();
    eng2.dispose();
  });

  // -------------------------------------------------------------------------
  // SECTION 4: FULL DETERMINISTIC CYCLE-EXHAUSTION MATRIX (ALL 1,150 RECORDS)
  // -------------------------------------------------------------------------
  console.log('\n[4] Full Deterministic Cycle-Exhaustion Matrix (Every Populated Scenario x Track)');

  interface MatrixRow {
    scenario: CanonicalDialogueScenario;
    track: RotationPoolTrack;
    catalogueRecords: number;
    atomicUnits: number;
    contextuallyEligibleUnits: number;
    successfullyDisplayedUnits: number;
    temporarilyIneligibleAtStart: number;
    unresolvedUnreachableUnits: number;
    repeatsInCycle: number;
    cycleRolledOver: boolean;
    boundaryAntiRepeatPassed: boolean;
    midCycleReloadPassed: boolean;
  }

  const matrixRows: MatrixRow[] = [];

  await runTest('Cycle Exhaustion Matrix: 100% of populated (scenario x track) pools exhaust cleanly with 0 repeats, 0 unreachable, reload persistence & boundary anti-repeat', async () => {
    const CHAPTER_CONTEXTS: Array<BeginningsChapterId | null> = [
      null,
      'the-day-of-raised-hands',
      'the-first-hello',
      'the-game-that-changed-things',
      'the-bunny-gift',
      'the-ikea-visit',
      'the-night-we-took-the-long-way',
      'our-first-date',
      'our-outings',
    ];

    const sectionForScenario = (s: CanonicalDialogueScenario): PetSiteSection => {
      switch (s) {
        case 'digital_book_chapters':
        case 'first_date_map_outings':
          return 'how-it-started';
        case 'special_memories_cricket':
          return 'special-memories';
        case 'things_we_hold_dear_birthday':
        case 'letter_corridor':
        case 'photos_galleries':
        case 'videos_music':
          return 'things-we-hold-dear';
        default:
          return 'home';
      }
    };

    const tracks: RotationPoolTrack[] = ['zara', 'ash', 'conversation'];
    let totalCatalogueRecordsVerified = 0;
    let totalAtomicUnitsVerified = 0;

    for (const scenario of ALL_CANONICAL_SCENARIOS) {
      for (const track of tracks) {
        const poolKey = buildPoolKey(scenario, track);
        const poolUnits = UNIFIED_UNITS_BY_POOL.get(poolKey) ?? [];
        if (poolUnits.length === 0) continue;

        const catalogueRecords = poolUnits.reduce((sum, u) => sum + u.turns.length, 0);
        const atomicUnits = poolUnits.length;
        totalCatalogueRecordsVerified += catalogueRecords;
        totalAtomicUnitsVerified += atomicUnits;

        const neutralIneligible = poolUnits.filter((u) => Boolean(u.chapterScope)).length;

        const idbMock = createMockIndexedDbFactory();
        const locks = new MockWebLocks();
        let engine = new PetDialogueRotationEngine({
          adapter: new IndexedDbPersistenceAdapter({
            indexedDbFactory: idbMock.factory,
            webLocks: locks,
          }),
          units: UNIFIED_ROTATION_UNITS,
          rngFn: createSeededRng(4242),
        });
        await engine.ready();

        const displayedIds = new Set<string>();
        let repeatsInCycle = 0;
        let lastDisplayedUnitId = '';
        let midCycleReloadPassed = true;
        const reloadCheckpoint = Math.max(1, Math.floor(atomicUnits / 2));

        const contextsToTry: Array<BeginningsChapterId | null> =
          neutralIneligible > 0 ? CHAPTER_CONTEXTS : [null];

        for (let step = 0; step < atomicUnits; step += 1) {
          if (step === reloadCheckpoint && atomicUnits >= 2) {
            engine.dispose();
            engine = new PetDialogueRotationEngine({
              adapter: new IndexedDbPersistenceAdapter({
                indexedDbFactory: idbMock.factory,
                webLocks: locks,
              }),
              units: UNIFIED_ROTATION_UNITS,
              rngFn: createSeededRng(4343),
            });
            await engine.ready();
          }

          let selected = null;
          for (const chapterId of contextsToTry) {
            selected = await engine.selectAndReserveAsync({
              scenario,
              trigger: 'ambient.opportunity',
              section: sectionForScenario(scenario),
              activeChapterId: chapterId,
              presentPets: { zara: true, ash: true },
              preferredTrack: track,
              strictTrigger: false,
            });
            if (selected) break;
          }

          assert.ok(
            selected,
            `Pool ${poolKey} stalled at step ${step + 1}/${atomicUnits} before exhausting all units`
          );

          if (displayedIds.has(selected.unit.unitId)) {
            repeatsInCycle += 1;
            if (step >= reloadCheckpoint) midCycleReloadPassed = false;
          }
          displayedIds.add(selected.unit.unitId);
          lastDisplayedUnitId = selected.unit.unitId;

          for (const turn of selected.turnsToPlay) {
            const conf = await engine.confirmTurnDisplayedAsync(selected.reservationToken, turn.id);
            assert.equal(conf.confirmed, true);
          }
        }

        const poolAfterC1 = engine.getStateSnapshot().pools[poolKey];
        assert.equal(poolAfterC1.usedIds.length, atomicUnits, `${poolKey} did not mark all units used`);
        assert.equal(repeatsInCycle, 0, `${poolKey} had ${repeatsInCycle} repeats in cycle 1`);

        // Simulate post-cycle reload and verify Cycle 2 rollover + boundary anti-repeat
        engine.dispose();
        engine = new PetDialogueRotationEngine({
          adapter: new IndexedDbPersistenceAdapter({
            indexedDbFactory: idbMock.factory,
            webLocks: locks,
          }),
          units: UNIFIED_ROTATION_UNITS,
          rngFn: createSeededRng(4444),
        });
        await engine.ready();

        let firstC2 = null;
        for (const chapterId of contextsToTry) {
          firstC2 = await engine.selectAndReserveAsync({
            scenario,
            trigger: 'ambient.opportunity',
            section: sectionForScenario(scenario),
            activeChapterId: chapterId,
            presentPets: { zara: true, ash: true },
            preferredTrack: track,
            strictTrigger: false,
          });
          if (firstC2) break;
        }
        assert.ok(firstC2, `${poolKey} failed to roll over into cycle 2`);
        const cycleRolledOver = firstC2.cycleNumber === 2;
        const boundaryAntiRepeatPassed =
          atomicUnits < 2 ? true : firstC2.unit.unitId !== lastDisplayedUnitId;

        assert.equal(cycleRolledOver, true, `${poolKey} did not advance to cycle 2`);
        assert.equal(
          boundaryAntiRepeatPassed,
          true,
          `${poolKey} repeated last cycle-1 unit ${lastDisplayedUnitId} on cycle-2 start`
        );

        matrixRows.push({
          scenario,
          track,
          catalogueRecords,
          atomicUnits,
          contextuallyEligibleUnits: displayedIds.size,
          successfullyDisplayedUnits: displayedIds.size,
          temporarilyIneligibleAtStart: neutralIneligible,
          unresolvedUnreachableUnits: atomicUnits - displayedIds.size,
          repeatsInCycle,
          cycleRolledOver,
          boundaryAntiRepeatPassed,
          midCycleReloadPassed,
        });

        engine.dispose();
      }
    }

    assert.equal(totalCatalogueRecordsVerified, 1150, 'Matrix must verify all 1,150 dialogue records');
    assert.equal(totalAtomicUnitsVerified, UNIFIED_ROTATION_UNITS.length);
  });

  // -------------------------------------------------------------------------
  // SECTION 5: LAYER B — REAL WEBSITE EVENT-INTEGRATION TESTS (13 FLOWS)
  // -------------------------------------------------------------------------
  console.log('\n[5] Layer B — Real Website Event-Integration Tests (All 13 Live Website Flows)');

  interface LiveFlowCheck {
    flowName: string;
    expectedScenario: CanonicalDialogueScenario;
    actualScenario: CanonicalDialogueScenario;
    dialogueId: string;
    confirmed: boolean;
  }
  const liveFlowChecks: LiveFlowCheck[] = [];

  await runTest('Layer B: All 13 real website interaction flows route through live mappers, CatContextManager, PetChoreographer & explicit-confirmation CatDialogueManager', () => {
    let clock = 5_000_000;
    const timers: Array<{ id: number; at: number; cb: () => void; cleared: boolean }> = [];
    let tid = 1;
    let suppressedByRenderer = false;
    const emitted: ActiveTurnPayload[] = [];

    const engine = new PetDialogueRotationEngine({
      adapter: new MemoryPersistenceAdapter(),
      units: UNIFIED_ROTATION_UNITS,
      nowFn: () => clock,
      rngFn: createSeededRng(9090),
    });

    const mgr = new CatDialogueManager({
      rotationEngine: engine,
      confirmMode: 'explicit',
      nowFn: () => clock,
      rngFn: createSeededRng(9090),
      setTimeoutFn: (cb, ms) => {
        const id = tid++;
        timers.push({ id, at: clock + ms, cb, cleared: false });
        return id;
      },
      clearTimeoutFn: (h) => {
        const t = timers.find((x) => x.id === h);
        if (t) t.cleared = true;
      },
      onEmitTurn: (payload) => {
        if (suppressedByRenderer) {
          if (payload.reservationToken) {
            engine.releaseReservation(payload.reservationToken, 'renderer_suppressed');
          }
          return;
        }
        emitted.push(payload);
        if (payload.reservationToken) {
          mgr.confirmTurnDisplayed(payload.reservationToken, payload.entry.id);
        }
      },
      onClearBubbles: () => {},
    });

    const flushTimersUpTo = (targetClock: number) => {
      while (true) {
        const next = timers
          .filter((t) => !t.cleared && t.at <= targetClock)
          .sort((a, b) => a.at - b.at)[0];
        if (!next) break;
        next.cleared = true;
        clock = next.at;
        next.cb();
      }
      clock = targetClock;
    };

    const ctxMgr = new CatContextManager(
      {
        onPointerGazeUpdate: () => {},
        onHoverDwell: (target) => {
          const trigger = mapHoverTargetToTrigger(target);
          mgr.triggerExtendedContextEvent(trigger, { tier: 2, bypassRateLimit: true });
        },
        onHoverLeave: () => {},
        onSemanticClick: (target) => {
          const cur = mgr.getContext();
          const trigger = mapClickTargetToTrigger(target, {
            section: cur.section,
            activeChapterId: cur.activeChapterId,
          });
          mgr.triggerExtendedContextEvent(trigger, { tier: 2, bypassRateLimit: true });
        },
        onVisibleSectionsChange: () => {},
      },
      { hoverDwellMs: 0, targetCooldownMs: 1000 }
    );

    const recordFlow = (flowName: string, expectedScenario: CanonicalDialogueScenario) => {
      const last = emitted[emitted.length - 1];
      assert.ok(last, `Flow "${flowName}" emitted no dialogue`);
      assert.equal(
        last.scenario,
        expectedScenario,
        `Flow "${flowName}" expected scenario ${expectedScenario}, got ${last.scenario}`
      );
      const confirmed = Boolean(engine.getStateSnapshot().turnConfirmations[last.entry.id]);
      assert.equal(confirmed, true, `Flow "${flowName}" did not confirm displayed turn`);
      liveFlowChecks.push({
        flowName,
        expectedScenario,
        actualScenario: last.scenario!,
        dialogueId: last.entry.id,
        confirmed,
      });
    };

    const resetBetweenFlows = () => {
      mgr.dismissActiveBubble();
      clock += 90_000;
      flushTimersUpTo(clock);
    };

    // Flow 1: Route entry
    const homeSec = resolveSectionFromPathname('/');
    assert.equal(homeSec, 'home');
    mgr.updateContext({ section: homeSec, contextualReactionsEnabled: true });
    mgr.triggerRouteChange(resolveSectionFromPathname('/special-memories'));
    flushTimersUpTo(clock + 500);
    recordFlow('1. Route Entry (/special-memories)', 'special_memories_cricket');
    resetBetweenFlows();

    // Flow 2: Homepage greetings
    mgr.updateContext({ section: resolveSectionFromPathname('/'), activeChapterId: null });
    mgr.triggerHomepageGreeting(true);
    recordFlow('2. Homepage Greeting', 'homepage_navigation');
    resetBetweenFlows();

    // Flow 3: Chapter open & page turns
    mgr.updateContext({ section: resolveSectionFromPathname('/how-it-started') });
    assert.equal(mgr.triggerChapterOpen('the-bunny-gift'), true);
    recordFlow('3a. Chapter Open (the-bunny-gift)', 'digital_book_chapters');
    resetBetweenFlows();
    assert.equal(mgr.triggerPageTurn(), true);
    recordFlow('3b. Book Page Turn', 'digital_book_chapters');
    resetBetweenFlows();

    // Flow 4: Cricket memory interactions
    mgr.updateContext({ section: resolveSectionFromPathname('/special-memories'), activeChapterId: null });
    assert.equal(
      ctxMgr.triggerClickForTarget(
        { contextKind: 'memory-card', targetId: 'cricket-win', timestamp: clock },
        clock
      ),
      true
    );
    recordFlow('4. Cricket Memory Card Click', 'special_memories_cricket');
    resetBetweenFlows();

    // Flow 5: Birthday countdown & birthday film section visibility
    mgr.updateContext({ section: resolveSectionFromPathname('/things-we-hold-dear') });
    const countdownTrigger = mapSectionIdToTrigger('birthday-countdown');
    assert.equal(countdownTrigger, 'favourites.section.visible');
    mgr.triggerExtendedContextEvent(countdownTrigger!, { tier: 2, bypassRateLimit: true });
    recordFlow('5a. Birthday Countdown Section Visible', 'things_we_hold_dear_birthday');
    resetBetweenFlows();
    const filmTrigger = mapSectionIdToTrigger('birthday-film');
    assert.equal(filmTrigger, 'video.play');
    mgr.triggerExtendedContextEvent(filmTrigger!, { tier: 2, bypassRateLimit: true });
    recordFlow('5b. Birthday Film Section Pre-Play Visible', 'videos_music');
    resetBetweenFlows();

    // Flow 6: Birthday photo archive
    const archiveTrigger = mapSectionIdToTrigger('photo-archive');
    assert.equal(archiveTrigger, 'photo.hover.dwell');
    mgr.triggerExtendedContextEvent(archiveTrigger!, { tier: 2, bypassRateLimit: true });
    recordFlow('6. Birthday Photo Archive Visible', 'photos_galleries');
    resetBetweenFlows();

    // Flow 7: Character letter corridor
    assert.equal(
      ctxMgr.triggerHoverDwellForTarget(
        { contextKind: 'corridor-station', targetId: 'station-amogh', timestamp: clock },
        clock
      ),
      true
    );
    recordFlow('7. Character Letter Corridor Station Dwell', 'letter_corridor');
    mgr.updateContext({ letterOpen: true });
    assert.equal(mgr.isSuppressed(), true);
    mgr.updateContext({ letterOpen: false });
    resetBetweenFlows();

    // Flow 8: Date-map interactions
    mgr.updateContext({ section: 'how-it-started', activeChapterId: 'our-first-date' });
    assert.equal(
      ctxMgr.triggerClickForTarget(
        { contextKind: 'first-date-stop', targetId: 'stop-1', timestamp: clock },
        clock
      ),
      true
    );
    recordFlow('8. First Date Map Stop Select', 'first_date_map_outings');
    resetBetweenFlows();

    // Flow 9: Photo lightbox interactions
    mgr.setLightboxOpen(true);
    assert.equal(mgr.isSuppressed(), true);
    assert.equal(mgr.triggerExtendedContextEvent('photo.open', { tier: 2 }), null);
    mgr.setLightboxOpen(false);
    recordFlow('9. Photo Lightbox Close Recovery', 'photos_galleries');
    resetBetweenFlows();

    // Flow 10: Video & soundtrack controls
    mgr.setVideoPlaying(true);
    assert.equal(mgr.isSuppressed(), true);
    assert.equal(mgr.triggerExtendedContextEvent('video.play', { tier: 2 }), null);
    mgr.setVideoPlaying(false);
    mgr.triggerExtendedContextEvent('soundtrack.play', { tier: 2, bypassRateLimit: true });
    recordFlow('10. Video & Soundtrack Controls', 'videos_music');
    resetBetweenFlows();

    // Flow 11: Zara & Ash petting
    assert.equal(mgr.triggerTouch('zara', 'pet'), true);
    recordFlow('11. Zara Direct Petting', 'petting_direct_interaction');
    resetBetweenFlows();

    // Flow 12: Two-cat relationship sequence via REAL PetChoreographer
    const physics = new PetPhysicsStore({
      zara: { x: 300, y: 760 },
      ash: { x: 460, y: 760 },
    });
    const fakePets: Record<PetId, PetEntity> = {
      zara: {
        id: 'zara',
        present: true,
        entering: false,
        leaving: false,
        entryEdge: 'left',
        state: 'SITTING',
        clip: 'idle_front',
        facing: 'right',
        x: 300,
        y: 760,
        targetX: 300,
        targetY: 760,
        speedPxPerSec: 120,
        speedTier: 'rest',
        surface: 'floor',
        stateChangedAt: clock,
        stateDurationMs: 3000,
        stateCooldowns: {},
        blinking: false,
        slowBlinking: false,
        purring: false,
        earPerk: 0,
        headTiltDeg: 0,
        lookTarget: null,
        microCue: 'none',
        sessionInteractions: 0,
        lastInteractedAt: 0,
        isDragging: false,
      },
      ash: {
        id: 'ash',
        present: true,
        entering: false,
        leaving: false,
        entryEdge: 'right',
        state: 'RESTING',
        clip: 'lie_sphinx',
        facing: 'left',
        x: 460,
        y: 760,
        targetX: 460,
        targetY: 760,
        speedPxPerSec: 100,
        speedTier: 'rest',
        surface: 'floor',
        stateChangedAt: clock,
        stateDurationMs: 3000,
        stateCooldowns: {},
        blinking: false,
        slowBlinking: false,
        purring: false,
        earPerk: 0,
        headTiltDeg: 0,
        lookTarget: null,
        microCue: 'none',
        sessionInteractions: 0,
        lastInteractedAt: 0,
        isDragging: false,
      },
    };
    let rel: RelationshipState = {
      activeSequence: null,
      startedAt: 0,
      durationMs: 0,
      step: 0,
      initiator: null,
      affectionScore: 75,
      lastSequenceAt: 0,
      lastSequenceType: null,
      memory: createInitialRelationshipMemory(),
    };
    const fakeSiteCtx: PetContextSnapshot = {
      pathname: '/',
      pageId: 'home',
      section: 'home',
      semanticSectionId: null,
      visibleSectionIds: [],
      bookOpen: false,
      activeChapterId: null,
      activePageNumber: null,
      videoPlaying: false,
      soundtrackPlaying: false,
      lightboxOpen: false,
      letterOpen: false,
      letterCharacterName: null,
      letterNarrationPlaying: false,
      readingFocusActive: false,
      modalOpen: false,
      sarjapurRouteActive: false,
      sarjapurPhase: null,
      firstDateMapActive: false,
      firstDateStopTitle: null,
      bunnyVisible: false,
      hoveredTarget: null,
      lastClickedTarget: null,
      lastInteractionKind: null,
      lastUserActivityAt: clock,
      lastScrollAt: 0,
      lastScrollDeltaY: 0,
      lastPageTurnAt: 0,
      revisitedChapter: false,
      visitedSections: [],
      acceptedSuggestionIds: [],
      dismissedSuggestionIds: [],
    };

    const origWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {
      innerWidth: 1280,
      innerHeight: 800,
      setTimeout: (cb: () => void, ms: number) => {
        const id = tid++;
        timers.push({ id, at: clock + ms, cb, cleared: false });
        return id;
      },
      clearTimeout: (h: number) => {
        const t = timers.find((x) => x.id === h);
        if (t) t.cleared = true;
      },
    };
    try {
      const choreo = new PetChoreographer({
        physics,
        getPets: () => fakePets,
        getContext: () => fakeSiteCtx,
        getRelationship: () => rel,
        setRelationship: (next) => {
          rel = next;
        },
        setPetStateMeta: () => {},
        moveCatAlongWaypoints: () => {},
        jumpCatTo: () => {},
        triggerChoreographyDialogue: (trig) => mgr.triggerChoreographyDialogue(trig),
        playSound: () => {},
        setToy: () => {},
        isReducedMotion: () => false,
      });
      assert.equal(choreo.startTwoCatSequence('wake_together'), true);
      recordFlow('12. Two-Cat Relationship Sequence (PetChoreographer)', 'zara_ash_relationship');
      choreo.destroy();
    } finally {
      (globalThis as { window?: unknown }).window = origWindow;
    }
    resetBetweenFlows();

    // Flow 13: Idle & return visits + generic cursor hover/click
    mgr.updateContext({ section: 'special-memories', activeChapterId: null });
    assert.ok(mgr.triggerReturnVisitGreeting() !== null);
    recordFlow('13a. Return Visit Greeting (non-home)', 'moods_idle_return_visits');
    resetBetweenFlows();

    assert.equal(
      ctxMgr.triggerHoverDwellForTarget(
        { contextKind: 'peony-floral', targetId: 'peony-crest', timestamp: clock },
        clock
      ),
      true
    );
    recordFlow('13b. Generic Cursor Hover Dwell', 'cursor_hover_click');

    // Verify renderer suppression releases reservation without confirming!
    resetBetweenFlows();
    const confirmedBefore = Object.keys(engine.getStateSnapshot().turnConfirmations).length;
    suppressedByRenderer = true;
    mgr.triggerTouch('ash', 'tap');
    assert.equal(Object.keys(engine.getStateSnapshot().turnConfirmations).length, confirmedBefore);
    assert.equal(Object.keys(engine.getStateSnapshot().activeReservations).length, 0);

    mgr.dispose();
  });

  // -------------------------------------------------------------------------
  // PRINT STRUCTURED AUDIT & MATRIX REPORT
  // -------------------------------------------------------------------------
  console.log('\n--- 10-Metric Registry Audit Summary ---');
  console.log(
    JSON.stringify(
      {
        valid: audit.valid,
        totalDialogueRecords: audit.accounting.totalDialogueRecords,
        originalLegacyRecords: audit.originalLegacyRecords,
        originalLegacyThreads: audit.originalLegacyThreads,
        expandedRecords: audit.expandedRecords,
        totalUniqueIds: audit.totalUniqueIds,
        atomicRotationUnits: audit.accounting.atomicRotationUnits,
        zaraSoloRecords: audit.accounting.zaraSoloRecords,
        ashSoloRecords: audit.accounting.ashSoloRecords,
        completeLinkedConversations: audit.accounting.completeLinkedConversations,
        individualConversationTurns: audit.accounting.individualConversationTurns,
        duplicateIds: audit.duplicateIds.length,
        duplicateNormalizedTexts: audit.duplicateNormalizedTexts.length,
        crossLibraryDuplicateTexts: audit.crossLibraryDuplicateTexts.length,
        missingScenarioAssignments: audit.missingScenarioAssignments.length,
        invalidTriggers: audit.invalidTriggers.length,
        invalidConversationRelationships: audit.invalidConversationRelationships.length,
        unresolvedAnimationIntents: audit.unresolvedAnimationIntents.length,
        invalidClips: audit.invalidClips.length,
        invalidSuggestions: audit.invalidSuggestions.length,
      },
      null,
      2
    )
  );

  console.log('\n--- Cycle-Exhaustion Matrix (All Populated Scenario x Track Pools) ---');
  console.log(
    'Scenario | Track | Records | Units | Eligible | Displayed | TempInelig | Unreachable | Repeats | C1->C2 | Boundary | Reload'
  );
  for (const r of matrixRows) {
    console.log(
      `${r.scenario} | ${r.track} | ${r.catalogueRecords} | ${r.atomicUnits} | ${r.contextuallyEligibleUnits} | ${r.successfullyDisplayedUnits} | ${r.temporarilyIneligibleAtStart} | ${r.unresolvedUnreachableUnits} | ${r.repeatsInCycle} | ${r.cycleRolledOver} | ${r.boundaryAntiRepeatPassed} | ${r.midCycleReloadPassed}`
    );
  }

  console.log(`\n--- Layer B Real Website Integration Flows Verified: ${liveFlowChecks.length} ---`);
  for (const f of liveFlowChecks) {
    console.log(`  OK  ${f.flowName} -> ${f.actualScenario} (dialogue ${f.dialogueId}, confirmed=${f.confirmed})`);
  }

  const passed = records.filter((r) => r.passed).length;
  const failed = records.filter((r) => !r.passed).length;
  console.log(`\nDialogue Rebuild Summary: ${passed}/${records.length} passed, ${failed} failed.\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

void main();
