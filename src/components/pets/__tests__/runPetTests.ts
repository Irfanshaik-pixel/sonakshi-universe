import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PET_PROFILES } from '../petAssets';
import {
  ALL_EXTENDED_DIALOGUES,
  EXPANDED_CONVERSATION_CHAINS,
  ORIGINAL_150_ADAPTED,
  SUGGESTION_ACTION_REGISTRY,
  validateDialogueCatalogue,
} from '../dialogues';
import {
  DIALOGUE_ENTRIES,
  DIALOGUE_THREADS,
  FAMILY_IDENTITY,
} from '../petDialogueRegistry';
import { CatContextManager } from '../CatContextManager';
import { PetMoodEngine } from '../PetMoodEngine';
import { PetBehaviourDirector } from '../PetBehaviourDirector';
import { PetPhysicsStore } from '../PetPhysicsStore';
import {
  CatDialogueManager,
  createSeededRng,
  type ActiveTurnPayload,
} from '../PetDialogueManager';
import type {
  AshMood,
  PetContextSnapshot,
  RelationshipMemory,
  ZaraMood,
} from '../petTypes';

interface TestResult {
  name: string;
  passed: boolean;
  error?: unknown;
}

const results: TestResult[] = [];

function runTest(name: string, fn: () => void): void {
  try {
    fn();
    results.push({ name, passed: true });
    console.log(`  PASS  ${name}`);
  } catch (error) {
    results.push({ name, passed: false, error });
    console.error(`  FAIL  ${name}`);
    console.error(`        ${error instanceof Error ? error.message : String(error)}`);
  }
}

function collectPngFilesRecursively(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectPngFilesRecursively(full));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.png')) {
      out.push(full);
    }
  }
  return out;
}

function makeBaseContext(overrides?: Partial<PetContextSnapshot>): PetContextSnapshot {
  return {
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
    lastUserActivityAt: 0,
    lastScrollAt: 0,
    lastScrollDeltaY: 0,
    lastPageTurnAt: 0,
    revisitedChapter: false,
    visitedSections: [],
    acceptedSuggestionIds: [],
    dismissedSuggestionIds: [],
    ...overrides,
  };
}

function makeBaseMemory(overrides?: Partial<RelationshipMemory>): RelationshipMemory {
  return {
    lastInitiator: null,
    recentAffectionCount: 1,
    recentPlayCount: 0,
    disagreementCount: 0,
    walkedAwayBy: null,
    walkedAwayUntil: 0,
    searchingFor: null,
    willingness: { zara: 80, ash: 75 },
    restingTogether: false,
    lastMutualActionAt: 0,
    distancePx: 140,
    ...overrides,
  };
}

console.log('\n=== Zara & Ash Autonomous Companion System — Automated Test Suite ===\n');

// ---------------------------------------------------------------------------
// 1. DIALOGUE & DATA INTEGRITY TESTS
// ---------------------------------------------------------------------------
console.log('[1] Dialogue & Data Integrity');

runTest('Immutable family identity: Sonakshi is ALWAYS Mom, Irfan is ALWAYS Dad', () => {
  assert.equal(FAMILY_IDENTITY.momName, 'Sonakshi');
  assert.equal(FAMILY_IDENTITY.momTitle, 'Mom');
  assert.equal(FAMILY_IDENTITY.dadName, 'Irfan');
  assert.equal(FAMILY_IDENTITY.dadTitle, 'Dad');
  assert.equal(FAMILY_IDENTITY.zara.addressesSonakshiAs, 'Mom');
  assert.equal(FAMILY_IDENTITY.zara.addressesIrfanAs, 'Dad');
  assert.equal(FAMILY_IDENTITY.ash.addressesSonakshiAs, 'Mom');
  assert.equal(FAMILY_IDENTITY.ash.addressesIrfanAs, 'Dad');
});

runTest('150 original verbatim dialogue entries & 80 original threads preserved intact', () => {
  assert.equal(DIALOGUE_ENTRIES.length, 150);
  assert.equal(DIALOGUE_THREADS.length, 80);
  assert.equal(ORIGINAL_150_ADAPTED.length, 150);
  for (let i = 0; i < DIALOGUE_ENTRIES.length; i++) {
    assert.equal(ORIGINAL_150_ADAPTED[i].id, DIALOGUE_ENTRIES[i].id);
    assert.equal(ORIGINAL_150_ADAPTED[i].text, DIALOGUE_ENTRIES[i].text);
    assert.equal(ORIGINAL_150_ADAPTED[i].speaker, DIALOGUE_ENTRIES[i].speaker);
  }
});

runTest('1,150-entry combined catalogue validates with 0 duplicates, 0 invalid clips, 0 invalid suggestions', () => {
  const report = validateDialogueCatalogue();
  assert.equal(report.valid, true, JSON.stringify(report, null, 2));
  assert.equal(report.totalEntries, 1150);
  assert.equal(report.originalCount, 150);
  assert.equal(report.expandedCount, 1000);
  assert.ok(report.zaraSoloCount >= 400, `Expected >=400 Zara solo, got ${report.zaraSoloCount}`);
  assert.ok(report.ashSoloCount >= 400, `Expected >=400 Ash solo, got ${report.ashSoloCount}`);
  assert.ok(
    report.conversationTurnCount >= 200,
    `Expected >=200 conversation turns, got ${report.conversationTurnCount}`
  );
  assert.equal(report.conversationChainCount, 100);
  assert.equal(report.originalThreadCount, 80);
  assert.equal(report.duplicateIds.length, 0);
  assert.equal(report.duplicateTexts.length, 0);
  assert.equal(report.invalidClips.length, 0);
  assert.equal(report.invalidSuggestions.length, 0);
});

runTest('All suggestion actions require explicit click (never auto-navigate)', () => {
  const actions = Object.values(SUGGESTION_ACTION_REGISTRY);
  assert.ok(actions.length > 0);
  for (const action of actions) {
    assert.equal(
      action.requiresExplicitClick,
      true,
      `Action ${action.actionId} must require explicit click`
    );
    assert.ok(action.label.trim().length > 0);
    if (action.targetRoute) {
      assert.ok(action.targetRoute.startsWith('/'), `Invalid route: ${action.targetRoute}`);
    }
  }
});

runTest('Strict chapter isolation: chapter-scoped extended lines never leak across chapters', () => {
  const rng = createSeededRng(42);
  let clock = 100_000;
  const emitted: ActiveTurnPayload[] = [];
  const mgr = new CatDialogueManager({
    nowFn: () => clock,
    rngFn: rng,
    setTimeoutFn: () => 0,
    clearTimeoutFn: () => {},
    onEmitTurn: (p) => emitted.push(p),
    onClearBubbles: () => {},
  });

  mgr.updateContext({
    section: 'how-it-started',
    activeChapterId: 'the-bunny-gift',
    contextualReactionsEnabled: true,
  });

  for (let i = 0; i < 40; i++) {
    clock += 120_000;
    mgr.dismissActiveBubble();
    const chosen = mgr.triggerExtendedContextEvent('chapter.section.visible', {
      tier: 1,
      bypassRateLimit: true,
    });
    if (chosen && chosen.chapterScope) {
      assert.equal(
        chosen.chapterScope,
        'the-bunny-gift',
        `Chapter leak detected: got ${chosen.chapterScope} while on the-bunny-gift`
      );
    }
  }

  for (const chain of EXPANDED_CONVERSATION_CHAINS) {
    const scopes = new Set(chain.turns.map((t) => t.chapterScope).filter(Boolean));
    assert.ok(scopes.size <= 1, `Conversation ${chain.conversationId} spans multiple chapters`);
  }

  assert.equal(ALL_EXTENDED_DIALOGUES.length, 1150);
  mgr.dispose();
});

// ---------------------------------------------------------------------------
// 2. CONTEXT & PRIVACY TESTS
// ---------------------------------------------------------------------------
console.log('\n[2] Semantic Context & Privacy');

runTest('CatContextManager enforces hover-dwell deduplication cooldown & click observation', () => {
  const hovers: string[] = [];
  const clicks: string[] = [];
  const ctxMgr = new CatContextManager(
    {
      onHoverDwell: (t) => hovers.push(`${t.contextKind}:${t.targetId}`),
      onHoverLeave: () => {},
      onSemanticClick: (t) => clicks.push(`${t.contextKind}:${t.targetId}`),
      onVisibleSectionsChange: () => {},
      onPointerGazeUpdate: () => {},
    },
    { hoverDwellMs: 800, targetCooldownMs: 15_000 }
  );

  const sampleTarget = {
    contextKind: 'chapter-card' as const,
    targetId: 'the-bunny-gift',
    timestamp: 1_000,
  };

  assert.equal(ctxMgr.triggerHoverDwellForTarget(sampleTarget, 1_000), true);
  assert.equal(ctxMgr.triggerHoverDwellForTarget(sampleTarget, 5_000), false);
  assert.equal(ctxMgr.triggerHoverDwellForTarget(sampleTarget, 17_000), true);
  assert.equal(hovers.length, 2);

  assert.equal(ctxMgr.triggerClickForTarget(sampleTarget, 1_000), true);
  assert.equal(ctxMgr.triggerClickForTarget(sampleTarget, 2_000), false);
  assert.equal(clicks.length, 1);

  ctxMgr.setEnabled(false);
  assert.equal(ctxMgr.triggerHoverDwellForTarget(sampleTarget, 50_000), false);
  assert.equal(ctxMgr.triggerClickForTarget(sampleTarget, 50_000), false);
});

runTest('CatContextManager tracks ephemeral single-slot gaze (no trail array) & session-only suggestion state', () => {
  const ctxMgr = new CatContextManager({
    onHoverDwell: () => {},
    onHoverLeave: () => {},
    onSemanticClick: () => {},
    onVisibleSectionsChange: () => {},
    onPointerGazeUpdate: () => {},
  });

  const gaze = ctxMgr.getEphemeralGaze();
  assert.equal(typeof gaze.x, 'number');
  assert.equal(typeof gaze.y, 'number');
  assert.equal(typeof gaze.updatedAt, 'number');
  assert.equal(Array.isArray(gaze), false);

  ctxMgr.markSuggestionAccepted('open_first_date_map');
  ctxMgr.markSuggestionDismissed('open_special_memories');
  assert.deepEqual(ctxMgr.getAcceptedSuggestions(), ['open_first_date_map']);
  assert.deepEqual(ctxMgr.getDismissedSuggestions(), ['open_special_memories']);
});

// ---------------------------------------------------------------------------
// 3. BEHAVIOUR, MOOD, SCROLL & PACING TESTS
// ---------------------------------------------------------------------------
console.log('\n[3] Mood Engine, Behaviour Director, Scroll Freedom & Dialogue Pacing');

runTest('PetMoodEngine defines all 12 Zara moods & 12 Ash moods with bounded 0..100 dimensions & recovery paths', () => {
  const zaraMoods: ZaraMood[] = [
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
  ];
  const ashMoods: AshMood[] = [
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
  ];

  const rng = createSeededRng(7);
  let now = 10_000;
  const engine = new PetMoodEngine({ now, rng });

  for (const m of zaraMoods) {
    const def = engine.getMoodDefinition('zara', m);
    assert.equal(def.mood, m);
    assert.ok(def.compatibleClips.length > 0);
    for (const clip of def.compatibleClips) {
      assert.ok(PET_PROFILES.zara.clips[clip], `Invalid Zara mood clip: ${clip}`);
    }
  }
  for (const m of ashMoods) {
    const def = engine.getMoodDefinition('ash', m);
    assert.equal(def.mood, m);
    assert.ok(def.compatibleClips.length > 0);
    for (const clip of def.compatibleClips) {
      assert.ok(PET_PROFILES.ash.clips[clip], `Invalid Ash mood clip: ${clip}`);
    }
  }

  engine.applyEvent('zara', 'partner_disagreement', now);
  engine.applyEvent('ash', 'partner_disagreement', now);
  assert.equal(engine.getSnapshot('zara').currentMood, 'sulky');
  assert.equal(engine.getSnapshot('ash').currentMood, 'slightly_grumpy');

  now += 35_000;
  engine.tick(35_000, now);
  assert.equal(engine.getSnapshot('zara').currentMood, 'curious');
  assert.equal(engine.getSnapshot('ash').currentMood, 'calm');
  const blocked = engine.transitionTo('zara', 'sulky', 'test_spam', now + 1000, false);
  assert.equal(blocked.changed, false);

  for (let i = 0; i < 60; i++) {
    now += 15_000;
    engine.tick(15_000, now, { zara: i % 3 === 0, ash: i % 2 === 0 });
    for (const petId of ['zara', 'ash'] as const) {
      const s = engine.getSnapshot(petId);
      for (const dim of [
        s.energy,
        s.curiosity,
        s.playfulness,
        s.affectionSeeking,
        s.comfort,
        s.socialInterest,
        s.restNeed,
      ]) {
        assert.ok(dim >= 0 && dim <= 100, `Out-of-bounds mood dimension for ${petId}: ${dim}`);
      }
    }
  }
});

runTest('PetBehaviourDirector suppresses energetic play in quiet contexts & is deterministic with seeded PRNG', () => {
  const moodEngine = new PetMoodEngine({ now: 1_000, rng: createSeededRng(11) });
  const zaraMood = moodEngine.getSnapshot('zara');
  const ashMood = moodEngine.getSnapshot('ash');
  const memory = makeBaseMemory();

  const quietFlags: Array<Partial<PetContextSnapshot>> = [
    { videoPlaying: true },
    { readingFocusActive: true },
    { letterOpen: true },
    { letterNarrationPlaying: true },
    { lightboxOpen: true },
  ];

  const energeticSequences = new Set([
    'playful_chase',
    'play_wrestle',
    'pounce_ambush',
    'toy_play',
    'playful_startle',
  ]);

  const director = new PetBehaviourDirector({ rng: createSeededRng(99) });
  for (const flag of quietFlags) {
    const scored = director.scoreRelationshipSequences({
      now: 10_000,
      ctx: makeBaseContext(flag),
      zaraMood,
      ashMood,
      memory,
      bothPresent: true,
      reducedAnimation: false,
      lastSequenceType: null,
      lastSequenceAt: 0,
    });
    for (const candidate of scored) {
      assert.equal(
        energeticSequences.has(candidate.action),
        false,
        `Energetic sequence ${candidate.action} should be suppressed for ${JSON.stringify(flag)}`
      );
    }

    const soloZara = director.scoreSoloBehaviours('zara', zaraMood, makeBaseContext(flag), false);
    assert.equal(
      soloZara.some((c) => c.action === 'playful_pounce'),
      false,
      `Solo playful_pounce should be suppressed for ${JSON.stringify(flag)}`
    );
  }

  const dirA = new PetBehaviourDirector({ rng: createSeededRng(1234) });
  const dirB = new PetBehaviourDirector({ rng: createSeededRng(1234) });
  const activeInput = {
    now: 20_000,
    ctx: makeBaseContext(),
    zaraMood,
    ashMood,
    memory,
    bothPresent: true,
    reducedAnimation: false,
    lastSequenceType: null,
    lastSequenceAt: 0,
  };
  for (let i = 0; i < 10; i++) {
    assert.equal(dirA.pickRelationshipSequence(activeInput), dirB.pickRelationshipSequence(activeInput));
  }
});

runTest('Scroll freedom: PetPhysicsStore.applyScrollDelta produces strictly 0px cat locomotion', () => {
  const store = new PetPhysicsStore({
    zara: { x: 240, y: 780 },
    ash: { x: 960, y: 780 },
  });

  const beforeZara = { ...store.get('zara') };
  const beforeAsh = { ...store.get('ash') };

  store.applyScrollDelta(500);
  store.applyScrollDelta(-500);
  store.applyScrollDelta(1200);
  store.step(0.016, false, 1000);

  const afterZara = store.get('zara');
  const afterAsh = store.get('ash');

  assert.equal(afterZara.x, beforeZara.x);
  assert.equal(afterZara.y, beforeZara.y);
  assert.equal(afterZara.z, 0);
  assert.equal(afterZara.vx, 0);
  assert.equal(afterZara.vy, 0);
  assert.equal(afterZara.waypoints.length, 0);
  assert.equal(afterZara.jumpPhase, 'none');

  assert.equal(afterAsh.x, beforeAsh.x);
  assert.equal(afterAsh.y, beforeAsh.y);
  assert.equal(afterAsh.z, 0);
  assert.equal(afterAsh.vx, 0);
  assert.equal(afterAsh.vy, 0);
  assert.equal(afterAsh.waypoints.length, 0);
  assert.equal(afterAsh.jumpPhase, 'none');
});

runTest('Dialogue pacing: readable 4.5s–12.8s durations, full turn-completion multi-turn spacing, quiet suppression & <=3/min rate limit', () => {
  let clock = 1_000_000;
  interface ScheduledTimer {
    id: number;
    fireAt: number;
    cb: () => void;
    cleared: boolean;
  }
  let nextTimerId = 1;
  const timers: ScheduledTimer[] = [];
  const emitted: Array<{ at: number; payload: ActiveTurnPayload }> = [];

  const mgr = new CatDialogueManager({
    nowFn: () => clock,
    rngFn: createSeededRng(2026),
    setTimeoutFn: (cb, ms) => {
      const id = nextTimerId++;
      timers.push({ id, fireAt: clock + ms, cb, cleared: false });
      return id;
    },
    clearTimeoutFn: (handle) => {
      const t = timers.find((item) => item.id === handle);
      if (t) t.cleared = true;
    },
    onEmitTurn: (payload) => emitted.push({ at: clock, payload }),
    onClearBubbles: () => {},
  });

  const advanceTo = (targetClock: number) => {
    while (true) {
      const next = timers
        .filter((t) => !t.cleared && t.fireAt <= targetClock)
        .sort((a, b) => a.fireAt - b.fireAt)[0];
      if (!next) break;
      next.cleared = true;
      clock = next.fireAt;
      next.cb();
    }
    clock = targetClock;
  };

  // Duration bounds test
  const shortDur = mgr.computeBubbleDurationMs('Hi Mom.');
  const medDur = mgr.computeBubbleDurationMs('Mom, I love this quiet page with you and Dad.');
  const longDur = mgr.computeBubbleDurationMs(
    'Mom, every single time we walk through this chapter together, I still remember how soft and calm the evening felt when you both laughed all the way home.'
  );
  assert.ok(shortDur >= 4500 && shortDur <= 12800, `Short duration out of range: ${shortDur}`);
  assert.ok(medDur >= 4500 && medDur <= 12800, `Medium duration out of range: ${medDur}`);
  assert.ok(longDur >= 4500 && longDur <= 12800, `Long duration out of range: ${longDur}`);
  assert.ok(longDur > medDur && medDur > shortDur);

  // Scroll activity NEVER emits dialogue
  const countBeforeScroll = emitted.length;
  mgr.reportScrollActivity(800);
  mgr.reportScrollActivity(1600);
  advanceTo(clock + 3000);
  assert.equal(emitted.length, countBeforeScroll);

  // Multi-turn conversation spacing: pick a real trigger that has expanded conversation chains
  const sampleChain = EXPANDED_CONVERSATION_CHAINS[0];
  assert.ok(sampleChain && sampleChain.turns.length >= 2, 'Expected expanded conversation chains');

  mgr.updateContext({
    section: 'home',
    activeChapterId: sampleChain.turns[0].chapterScope ?? null,
    contextualReactionsEnabled: true,
    dialogueFrequency: 'balanced',
  });
  const startedConv = mgr.triggerExtendedContextEvent(sampleChain.trigger, {
    tier: 1,
    preferConversation: true,
    bypassRateLimit: true,
  });
  assert.ok(startedConv !== null, `Expected a multi-turn conversation for ${sampleChain.trigger}`);
  const turn1 = emitted[emitted.length - 1];
  assert.equal(turn1.payload.turnIndex, 0);
  assert.ok(turn1.payload.totalTurns >= 2, 'Expected at least 2 turns');

  advanceTo(turn1.at + turn1.payload.durationMs + 2_000);
  const turn2 = emitted[emitted.length - 1];
  assert.equal(turn2.payload.turnIndex, 1);
  const gapAfterTurn1 = turn2.at - (turn1.at + turn1.payload.durationMs);
  assert.ok(
    gapAfterTurn1 >= 650,
    `Turn 2 overlapped Turn 1! Gap after Turn 1 completion was ${gapAfterTurn1}ms`
  );

  // Finish the conversation cleanly
  advanceTo(turn2.at + turn2.payload.durationMs + 1_000);

  // Quiet-context hard suppression tests
  mgr.setVideoPlaying(true);
  assert.equal(mgr.isSuppressed(), true);
  assert.equal(mgr.triggerExtendedContextEvent('route.enter', { tier: 2 }), null);
  mgr.setVideoPlaying(false);

  mgr.updateContext({ readingFocusActive: true });
  assert.equal(mgr.isSuppressed(), true);
  assert.equal(mgr.triggerExtendedContextEvent('route.enter', { tier: 2 }), null);
  mgr.updateContext({ readingFocusActive: false });

  mgr.updateContext({ letterOpen: true });
  assert.equal(mgr.isSuppressed(), true);
  assert.equal(mgr.triggerExtendedContextEvent('route.enter', { tier: 2 }), null);
  mgr.updateContext({ letterOpen: false });

  mgr.setLightboxOpen(true);
  assert.equal(mgr.isSuppressed(), true);
  assert.equal(mgr.triggerExtendedContextEvent('route.enter', { tier: 2 }), null);
  mgr.setLightboxOpen(false);

  // Unsolicited rate-limiting: max 3 unsolicited (Tier 2/3) comments within 60 seconds
  clock += 120_000;
  let unsolicitedEmits = 0;
  for (let i = 0; i < 6; i++) {
    mgr.dismissActiveBubble();
    const res = mgr.triggerExtendedContextEvent('route.enter', { tier: 2 });
    if (res) unsolicitedEmits++;
    clock += 1_000;
  }
  assert.ok(
    unsolicitedEmits <= 3,
    `Rate limit exceeded: emitted ${unsolicitedEmits} unsolicited comments within 60s`
  );

  mgr.dispose();
});

// ---------------------------------------------------------------------------
// 4. ANIMATION & SPRITE INTEGRITY TESTS
// ---------------------------------------------------------------------------
console.log('\n[4] Animation & Sprite Asset Integrity');

runTest('All 39 Zara clips & 39 Ash clips resolve to valid, non-corrupted PNGs with zero cross-contamination', () => {
  const publicDir = path.resolve(process.cwd(), 'public');
  const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const seenByPet: Record<'zara' | 'ash', Set<string>> = {
    zara: new Set(),
    ash: new Set(),
  };

  for (const petId of ['zara', 'ash'] as const) {
    const profile = PET_PROFILES[petId];
    const clipEntries = Object.entries(profile.clips);
    assert.equal(clipEntries.length, 39, `Expected 39 clips for ${petId}, got ${clipEntries.length}`);

    for (const [clipName, clipDef] of clipEntries) {
      assert.ok(clipDef.frames.length >= 1, `Clip ${petId}.${clipName} has 0 frames`);
      for (const urlPath of clipDef.frames) {
        assert.ok(
          urlPath.startsWith(`/assets/pets/${petId}/`),
          `Cross-contamination or wrong directory on ${petId}.${clipName}: ${urlPath}`
        );
        const absPath = path.join(publicDir, urlPath.replace(/^\//, ''));
        assert.equal(fs.existsSync(absPath), true, `Missing sprite PNG: ${absPath}`);

        const buf = fs.readFileSync(absPath);
        assert.ok(buf.length > 24, `Truncated PNG: ${absPath}`);
        assert.equal(buf.subarray(0, 8).equals(PNG_MAGIC), true, `Invalid PNG magic: ${absPath}`);
        const width = buf.readUInt32BE(16);
        const height = buf.readUInt32BE(20);
        assert.ok(width > 0 && height > 0, `Invalid IHDR dimensions on ${absPath}: ${width}x${height}`);

        seenByPet[petId].add(path.relative(path.join(publicDir, 'assets/pets', petId), absPath));
      }
    }
  }

  // Verify exact disk count across all 10 subdirectories: 49 Zara PNGs + 49 Ash PNGs = 98 PNGs
  const zaraDisk = collectPngFilesRecursively(path.join(publicDir, 'assets/pets/zara'));
  const ashDisk = collectPngFilesRecursively(path.join(publicDir, 'assets/pets/ash'));

  assert.equal(zaraDisk.length, 49, `Expected 49 Zara PNGs on disk, got ${zaraDisk.length}`);
  assert.equal(ashDisk.length, 49, `Expected 49 Ash PNGs on disk, got ${ashDisk.length}`);
  assert.equal(seenByPet.zara.size, 49, `Expected all 49 Zara PNGs referenced, got ${seenByPet.zara.size}`);
  assert.equal(seenByPet.ash.size, 49, `Expected all 49 Ash PNGs referenced, got ${seenByPet.ash.size}`);
});

// ---------------------------------------------------------------------------
// SUMMARY
// ---------------------------------------------------------------------------
const passed = results.filter((r) => r.passed).length;
const failed = results.filter((r) => !r.passed).length;

console.log(`\nSummary: ${passed}/${results.length} passed, ${failed} failed.\n`);

if (failed > 0) {
  process.exit(1);
}
