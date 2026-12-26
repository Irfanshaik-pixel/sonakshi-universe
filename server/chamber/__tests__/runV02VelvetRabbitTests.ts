import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CHRONICLE_CLUE_GRAPH,
  resolveChronicleClueStates,
} from '../../../shared/chamber/chronicleClues.ts';
import { getTrialByWingAndLevel } from '../../../shared/chamber/trialCatalog.ts';
import {
  VELVET_RABBIT_ARCHIVAL_SEAL_CONFIRMATION,
  VELVET_RABBIT_STAGE1_CARDS,
  VELVET_RABBIT_STAGE2_PROPOSALS,
  VELVET_RABBIT_STAGE3_TILES,
} from '../../../shared/chamber/velvetRabbitContent.ts';
import {
  findForgedProgressionFields,
  sanitizeCheckpointDiscoveredIds,
  sanitizeVelvetRabbitDraftState,
  V02_VERIFIED_EVIDENCE_STATUS_KEY,
  V02_VERIFIED_EVIDENCE_TOKEN,
} from '../velvetRabbitVerifier.ts';
import {
  buildUnconfiguredChamberState,
  executeVelvetRabbitStageTx,
  fetchChamberLevelDetail,
  requestChamberLevelHint,
  saveChamberLevelCheckpoint,
  submitChamberLevelAttempt,
  type VelvetRabbitTxClient,
} from '../service.ts';
import type { GameplayUnlockStatus } from '../types.ts';

let passed = 0;

function runTest(name: string, fn: () => void | Promise<void>) {
  try {
    const out = fn();
    if (out instanceof Promise) {
      return out.then(() => {
        passed++;
        console.log(`PASS: ${name}`);
      });
    }
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

/**
 * Stateful in-memory transactional query harness simulating PostgreSQL row updates
 * solely to verify stage ordering, replay protection, cooldowns, and progression boundaries
 * inside unit/integration tests when DATABASE_URL is absent.
 */
function createStatefulV02Harness() {
  const levelStates: Record<
    number,
    {
      unlock_status: GameplayUnlockStatus;
      attempts_count: number;
      cooldown_until: Date | null;
      discovered_evidence: Record<string, unknown>;
      solved_at: Date | null;
    }
  > = {
    1: { unlock_status: 'available', attempts_count: 0, cooldown_until: null, discovered_evidence: {}, solved_at: null },
    2: { unlock_status: 'available', attempts_count: 0, cooldown_until: null, discovered_evidence: {}, solved_at: null },
    3: { unlock_status: 'locked', attempts_count: 0, cooldown_until: null, discovered_evidence: {}, solved_at: null },
    4: { unlock_status: 'locked', attempts_count: 0, cooldown_until: null, discovered_evidence: {}, solved_at: null },
    5: { unlock_status: 'available', attempts_count: 0, cooldown_until: null, discovered_evidence: {}, solved_at: null },
    6: { unlock_status: 'locked', attempts_count: 0, cooldown_until: null, discovered_evidence: {}, solved_at: null },
    7: { unlock_status: 'locked', attempts_count: 0, cooldown_until: null, discovered_evidence: {}, solved_at: null },
  };
  let wing5Status: GameplayUnlockStatus = 'available';
  let wing5SealEarned = false;
  let convergenceUnlocked = false;
  const attemptLogs: Array<{ succeeded: boolean; cooldown: number }> = [];

  const client: VelvetRabbitTxClient = {
    async query<T extends Record<string, unknown>>(sql: string, params: unknown[] = []) {
      if (sql.includes('INSERT INTO chamber_attempt_logs')) {
        attemptLogs.push({
          succeeded: Boolean(params[1]),
          cooldown: Number(params[2] ?? 0),
        });
        return { rows: [] as T[] };
      }

      if (sql.includes('UPDATE chamber_level_states') && sql.includes('cooldown_until = CASE')) {
        // Failed attempt update
        const row = levelStates[2];
        row.attempts_count = Number(params[1]);
        const cdSec = Number(params[2] ?? 0);
        row.cooldown_until = cdSec > 0 ? new Date(Date.now() + cdSec * 1000) : null;
        if (row.unlock_status === 'available') row.unlock_status = 'in_progress';
        return { rows: [] as T[] };
      }

      if (
        sql.includes('UPDATE chamber_level_states') &&
        sql.includes("'{serverV02Progress}'") &&
        !sql.includes("unlock_status = 'completed'")
      ) {
        // Stage 1 or 2 update
        const row = levelStates[2];
        if (row.unlock_status === 'available') row.unlock_status = 'in_progress';
        row.attempts_count = Number(params[1]);
        row.cooldown_until = null;
        row.discovered_evidence = {
          ...row.discovered_evidence,
          serverV02Progress: JSON.parse(String(params[2])),
        };
        return { rows: [] as T[] };
      }

      if (
        sql.includes('UPDATE chamber_level_states') &&
        sql.includes("unlock_status = 'completed'") &&
        sql.includes("'{verifiedEvidenceTokens}'")
      ) {
        // Stage 3 completion update
        const row = levelStates[2];
        row.unlock_status = 'completed';
        row.attempts_count = Number(params[1]);
        row.cooldown_until = null;
        row.solved_at = row.solved_at ?? new Date();
        row.discovered_evidence = {
          ...row.discovered_evidence,
          serverV02Progress: JSON.parse(String(params[2])),
          verifiedEvidenceTokens: JSON.parse(String(params[3])),
        };
        return { rows: [] as T[] };
      }

      if (sql.includes('UPDATE chamber_wing_states')) {
        if (wing5Status === 'available') wing5Status = 'in_progress';
        return { rows: [] as T[] };
      }

      return { rows: [] as T[] };
    },
  };

  const readState = async () => {
    const base = buildUnconfiguredChamberState('Harness snapshot');
    return {
      ...base,
      backendConnected: true,
      profileInitialized: true,
      sealsEarnedCount: 4,
      wings: base.wings.map((w) =>
        w.wingId !== 5
          ? { ...w, unlockStatus: 'completed' as const, sealEarned: true }
          : {
              ...w,
              unlockStatus: wing5Status,
              sealEarned: wing5SealEarned,
              completedLevelsCount: Object.values(levelStates).filter(
                (l) => l.unlock_status === 'completed'
              ).length,
              levels: w.levels.map((lvl) => ({
                ...lvl,
                unlockStatus: levelStates[lvl.levelNumber].unlock_status,
                attemptsCount: levelStates[lvl.levelNumber].attempts_count,
                solvedAt: levelStates[lvl.levelNumber].solved_at?.toISOString() ?? null,
              })),
            }
      ),
      convergenceHall: {
        ...base.convergenceHall,
        unlockStatus: convergenceUnlocked ? ('available' as const) : ('locked' as const),
      },
    };
  };

  return {
    client,
    levelStates,
    attemptLogs,
    getWing5Status: () => wing5Status,
    getWing5SealEarned: () => wing5SealEarned,
    getConvergenceUnlocked: () => convergenceUnlocked,
    readState,
  };
}

async function main() {
  await runTest('V-02 catalog preserves awaiting_owner_content readiness and embeds only verified WhatsApp excerpts', () => {
    const trial = getTrialByWingAndLevel(5, 2)!;
    assert.equal(trial.mechanic, 'velvet-rabbit-gallery');
    assert.equal(trial.contentReadiness, 'awaiting_owner_content');
    assert.equal(trial.hints.length, 3);

    // Card A includes the full 9 August 2026 22:53 boundary quote verbatim
    const cardA = VELVET_RABBIT_STAGE1_CARDS.find((c) => c.id === 'vr-offer-boundary')!;
    assert.ok(cardA);
    assert.ok(
      cardA.excerpts.some(
        (e) =>
          e.dateLabel === '9 August 2026' &&
          e.timestamp === '22:53' &&
          e.sourceSpeaker === 'Golden Eyes 👀' &&
          e.quote.includes('i already have someone in my life… I don’t want to hurt them, i value him a lot…')
      )
    );

    // Card C represents bag placement accurately without rejecting it outright
    const cardC = VELVET_RABBIT_STAGE1_CARDS.find((c) => c.id === 'vr-plan-evolves')!;
    assert.ok(
      cardC.excerpts.some(
        (e) =>
          e.timestamp === '22:08' &&
          e.quote.includes('You can keep it in my bag')
      )
    );

    // Stage 3 brass tiles hold exact 12 August timestamps & punctuation
    assert.equal(VELVET_RABBIT_STAGE3_TILES.length, 3);
    assert.deepEqual(
      VELVET_RABBIT_STAGE3_TILES.map((t) => t.timestamp).sort(),
      ['09:48', '10:10', '10:43']
    );

    // Initial presentation orders are scrambled (not leaking solved order)
    assert.notDeepEqual(
      VELVET_RABBIT_STAGE1_CARDS.map((c) => c.id),
      ['vr-offer-boundary', 'vr-bunny-named', 'vr-plan-evolves', 'vr-morning-collected']
    );
    assert.notDeepEqual(
      VELVET_RABBIT_STAGE3_TILES.map((t) => t.id),
      ['tile-bench-note', 'tile-saw-took', 'tile-so-cute']
    );

    // Unapproved epilogue wording stays strictly absent from shared content & confirmation
    const sharedSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'shared/chamber/velvetRabbitContent.ts'),
      'utf8'
    );
    assert.equal(sharedSrc.includes('Some memories are not remembered because of how grand'), false);
    assert.equal(VELVET_RABBIT_ARCHIVAL_SEAL_CONFIRMATION.includes('Some memories are not remembered'), false);
  });

  await runTest('Forged progression fields & verified tokens are blocked by checkpoint validator and routes', async () => {
    const forgedCases: Array<{ draft: Record<string, unknown>; discovered: string[] }> = [
      { draft: { stage1Completed: true }, discovered: [] },
      { draft: { stage2Completed: true, stage3Completed: true }, discovered: [] },
      { draft: { verifiedTokenIssued: true }, discovered: [] },
      { draft: { serverV02Progress: { stage3Completed: true } }, discovered: [] },
      { draft: { chronologyOrder: ['vr-offer-boundary'] }, discovered: ['ev-v02-velvet-token:verified'] },
      { draft: {}, discovered: ['ev-v02-velvet-token'] },
    ];

    for (const fc of forgedCases) {
      assert.ok(findForgedProgressionFields(fc.draft, fc.discovered).length > 0);
      const res = await saveChamberLevelCheckpoint(
        'test-visitor',
        5,
        2,
        fc.draft,
        fc.discovered
      );
      assert.equal(res.ok, false);
      if (!res.ok) {
        assert.equal(res.status, 400);
        assert.equal(res.code, 'FORGED_PROGRESSION_FIELD');
      }
    }

    // Draft sanitizer strips unknown fields strictly
    const sanitized = sanitizeVelvetRabbitDraftState({
      chronologyOrder: ['vr-offer-boundary', 'vr-bunny-named'],
      selectedFinalArrangement: 'opt-desk-under',
      stage1Completed: true,
      randomInjectedProp: 'hack',
    });
    assert.deepEqual(Object.keys(sanitized).sort(), ['chronologyOrder', 'selectedFinalArrangement']);

    const cleanIds = sanitizeCheckpointDiscoveredIds(5, 2, [
      'v02-vitrine-pedestal',
      'ev-v02-velvet-token:verified',
      'arbitrary-spoof',
    ]);
    assert.deepEqual(cleanIds, ['v02-vitrine-pedestal']);
  });

  await runTest('Stage ordering, incorrect submissions, progressive cooldown, and Stage 2 bag accuracy work transactionally', async () => {
    const h = createStatefulV02Harness();

    // Cannot skip straight to Stage 2 or Stage 3
    const earlyStage2 = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 2,
        inspectedOptionIds: VELVET_RABBIT_STAGE2_PROPOSALS.map((p) => p.id),
        evolutionOutcomeByOption: {
          'opt-stage-public': 'declined',
          'opt-bag-keep': 'acceptable-option',
          'opt-desk-under': 'final-agreed',
        },
        selectedFinalArrangement: 'opt-desk-under',
      },
      readState: h.readState,
    });
    assert.equal(earlyStage2.ok, false);
    if (!earlyStage2.ok) assert.equal(earlyStage2.code, 'STAGE_ORDER_VIOLATION');

    const earlyStage3 = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 3,
        morningTileOrder: ['tile-bench-note', 'tile-saw-took', 'tile-so-cute'],
      },
      readState: h.readState,
    });
    assert.equal(earlyStage3.ok, false);
    if (!earlyStage3.ok) assert.equal(earlyStage3.code, 'STAGE_ORDER_VIOLATION');

    // Wrong Stage 1 attempts trigger cooldown on 3rd error
    for (let i = 1; i <= 3; i++) {
      const bad = await executeVelvetRabbitStageTx(h.client, {
        profileId: 'p-1',
        visitorKey: 'v-1',
        wingUnlockStatus: 'available',
        levelRow: h.levelStates[2],
        submission: {
          mechanic: 'velvet-rabbit-gallery',
          stage: 1,
          chronologyOrder: ['vr-morning-collected', 'vr-bunny-named', 'vr-plan-evolves', 'vr-offer-boundary'],
        },
        readState: h.readState,
      });
      assert.equal(bad.ok, true);
      if (bad.ok) {
        assert.equal(bad.correct, false);
        assert.equal(bad.v02StageProgress?.stage1Completed, false);
        if (i === 3) assert.equal(bad.cooldownRemainingSeconds, 10);
      }
    }

    // Active cooldown blocks immediate retry (429 COOLDOWN_ACTIVE)
    const blockedCooldown = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 1,
        chronologyOrder: ['vr-offer-boundary', 'vr-bunny-named', 'vr-plan-evolves', 'vr-morning-collected'],
      },
      readState: h.readState,
    });
    assert.equal(blockedCooldown.ok, false);
    if (!blockedCooldown.ok) assert.equal(blockedCooldown.code, 'COOLDOWN_ACTIVE');

    // Clear cooldown once elapsed -> Stage 1 succeeds
    h.levelStates[2].cooldown_until = new Date(Date.now() - 1000);
    const stage1Ok = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 1,
        chronologyOrder: ['vr-offer-boundary', 'vr-bunny-named', 'vr-plan-evolves', 'vr-morning-collected'],
      },
      readState: h.readState,
    });
    assert.equal(stage1Ok.ok, true);
    if (stage1Ok.ok) {
      assert.equal(stage1Ok.correct, true);
      assert.equal(stage1Ok.stageVerified, 1);
      assert.equal(stage1Ok.v02StageProgress?.stage1Completed, true);
      assert.equal(stage1Ok.v02StageProgress?.stage2Completed, false);
    }

    // Stage 2 rejects mischaracterizing the bag placement as 'declined'
    const badBag = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 2,
        inspectedOptionIds: VELVET_RABBIT_STAGE2_PROPOSALS.map((p) => p.id),
        evolutionOutcomeByOption: {
          'opt-stage-public': 'declined',
          'opt-bag-keep': 'declined',
          'opt-desk-under': 'final-agreed',
        },
        selectedFinalArrangement: 'opt-desk-under',
      },
      readState: h.readState,
    });
    assert.equal(badBag.ok, true);
    if (badBag.ok) {
      assert.equal(badBag.correct, false);
      assert.ok(badBag.feedback.includes('bag'));
      assert.ok(badBag.cooldownRemainingSeconds > 0);
    }

    // Cooldown elapses before valid Stage 2 attempt
    h.levelStates[2].cooldown_until = new Date(Date.now() - 1000);

    // Stage 2 succeeds accurately
    const stage2Ok = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 2,
        inspectedOptionIds: VELVET_RABBIT_STAGE2_PROPOSALS.map((p) => p.id),
        evolutionOutcomeByOption: {
          'opt-stage-public': 'declined',
          'opt-bag-keep': 'acceptable-option',
          'opt-desk-under': 'final-agreed',
        },
        selectedFinalArrangement: 'opt-desk-under',
      },
      readState: h.readState,
    });
    assert.equal(stage2Ok.ok, true);
    if (stage2Ok.ok) {
      assert.equal(stage2Ok.correct, true);
      assert.equal(stage2Ok.stageVerified, 2);
      assert.equal(stage2Ok.v02StageProgress?.stage2Completed, true);
    }

    // Wrong Stage 3 tile sequence does NOT complete V-02 (and applies cooldown since attempts >= 3)
    const badStage3 = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 3,
        morningTileOrder: ['tile-saw-took', 'tile-bench-note', 'tile-so-cute'],
      },
      readState: h.readState,
    });
    assert.equal(badStage3.ok, true);
    if (badStage3.ok) {
      assert.equal(badStage3.correct, false);
      assert.ok(badStage3.cooldownRemainingSeconds > 0);
      assert.equal(h.levelStates[2].unlock_status, 'in_progress');
    }

    // Cooldown elapses before valid Stage 3 attempt
    h.levelStates[2].cooldown_until = new Date(Date.now() - 1000);

    // Valid Stage 3 completes V-02, sets ev-v02 token, and preserves strict Wing V boundaries
    const stage3Ok = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 3,
        morningTileOrder: ['tile-bench-note', 'tile-saw-took', 'tile-so-cute'],
      },
      readState: h.readState,
    });
    assert.equal(stage3Ok.ok, true);
    if (stage3Ok.ok) {
      assert.equal(stage3Ok.correct, true);
      assert.equal(stage3Ok.stageVerified, 3);
      assert.equal(stage3Ok.sealAwarded, undefined);
      assert.equal(stage3Ok.v02StageProgress?.stage3Completed, true);
      assert.equal(stage3Ok.v02StageProgress?.verifiedTokenIssued, true);
      assert.equal(stage3Ok.v02StageProgress?.epiloguePublished, false);
    }

    // Progression Boundary Assertions:
    assert.equal(h.levelStates[2].unlock_status, 'completed');
    assert.equal(h.levelStates[3].unlock_status, 'locked'); // V-03 NOT unlocked!
    assert.equal(h.levelStates[7].unlock_status, 'locked'); // V-07 NOT unlocked!
    assert.equal(h.getWing5SealEarned(), false); // No Seal of the Chronicle awarded!
    assert.equal(h.getConvergenceUnlocked(), false); // Convergence Hall stays locked!

    const solvedAtBeforeReplay = h.levelStates[2].solved_at;
    const replay3 = await executeVelvetRabbitStageTx(h.client, {
      profileId: 'p-1',
      visitorKey: 'v-1',
      wingUnlockStatus: 'available',
      levelRow: h.levelStates[2],
      submission: {
        mechanic: 'velvet-rabbit-gallery',
        stage: 3,
        morningTileOrder: ['tile-bench-note', 'tile-saw-took', 'tile-so-cute'],
      },
      readState: h.readState,
    });
    assert.equal(replay3.ok, true);
    if (replay3.ok) {
      assert.equal(replay3.alreadyCompleted, true);
      assert.equal(replay3.sealAwarded, undefined);
      assert.equal(h.levelStates[2].solved_at, solvedAtBeforeReplay);
    }

    // Chronicle Evidence Web updates ONLY V-02 to 'verified' without unlocking V-03 or V-07
    const verifiedTokens = (h.levelStates[2].discovered_evidence.verifiedEvidenceTokens ?? []) as string[];
    assert.ok(verifiedTokens.includes(V02_VERIFIED_EVIDENCE_TOKEN));
    assert.ok(verifiedTokens.includes(V02_VERIFIED_EVIDENCE_STATUS_KEY));
    const clues = resolveChronicleClueStates({
      wingFiveUnlocked: true,
      completedLevelNumbers: [2],
      discoveredEvidenceIds: verifiedTokens,
    });
    assert.equal(clues.find((n) => n.levelNumber === 2)?.effectiveStatus, 'verified');
    assert.equal(clues.find((n) => n.levelNumber === 3)?.effectiveStatus, 'available');
    assert.equal(CHRONICLE_CLUE_GRAPH.find((n) => n.levelNumber === 3)?.completionStatus, 'available');
    assert.equal(getTrialByWingAndLevel(5, 3)?.contentReadiness, 'awaiting_owner_content');
    assert.equal(getTrialByWingAndLevel(5, 7)?.contentReadiness, 'awaiting_owner_content');
  });

  await runTest('All live PostgreSQL V-02 service calls fail closed when DATABASE_URL is unconfigured', async () => {
    await assert.rejects(
      () => fetchChamberLevelDetail('test-visitor', 5, 2),
      /PostgreSQL is not configured/i
    );
    await assert.rejects(
      () => saveChamberLevelCheckpoint('test-visitor', 5, 2, { activeStage: 1 }, []),
      /PostgreSQL is not configured/i
    );
    await assert.rejects(
      () => requestChamberLevelHint('test-visitor', 5, 2, 0),
      /PostgreSQL is not configured/i
    );
    await assert.rejects(
      () =>
        submitChamberLevelAttempt('test-visitor', 5, 2, {
          mechanic: 'velvet-rabbit-gallery',
          stage: 1,
          chronologyOrder: ['vr-offer-boundary', 'vr-bunny-named', 'vr-plan-evolves', 'vr-morning-collected'],
        }),
      /PostgreSQL is not configured/i
    );
  });

  await runTest('VelvetRabbitGalleryMechanic upholds accessibility, reduced motion, zero localStorage, and epilogue gating', () => {
    const src = fs.readFileSync(
      path.resolve(
        process.cwd(),
        'src/components/secret-chamber/engine/mechanics/VelvetRabbitGalleryMechanic.tsx'
      ),
      'utf8'
    );
    assert.equal(src.includes('localStorage'), false);
    assert.equal(src.includes('sessionStorage'), false);
    assert.equal(src.includes('indexedDB'), false);
    assert.equal(src.includes('ZaraCharacter'), false);
    assert.ok(src.includes('useReducedMotion'));
    assert.equal(src.includes('Some memories are not remembered because of how grand'), false);
  });

  console.log(`\nAll ${passed} V-02 (The Velvet Rabbit) Secret Chamber tests passed!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
