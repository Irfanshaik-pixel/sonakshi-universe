import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHAMBER_WINGS_REGISTRY, TOTAL_MAIN_LEVELS } from '../registry.ts';
import { buildUnconfiguredChamberState, submitChamberLevelAttempt } from '../service.ts';
import {
  CHAMBER_TRIAL_CATALOG,
  getTrialByWingAndLevel,
  getWingFiveChronicleTrials,
} from '../../../shared/chamber/trialCatalog.ts';
import {
  CHRONICLE_CLUE_GRAPH,
  CHRONICLE_ORIGINAL_WITNESS_CLUES,
  CHRONICLE_ORIGINAL_WITNESS_ORDER,
  CHRONICLE_ORIGINAL_WITNESSES,
  resolveChronicleClueStates,
  WITNESS_CROSS_REFERENCE_RELATIONS,
} from '../../../shared/chamber/chronicleClues.ts';
import {
  evaluateWitnessesArchiveMechanics,
  validateChamberSubmission,
} from '../../../shared/chamber/puzzleEvaluators.ts';
import {
  PUZZLE_01_CLUES,
  PUZZLE_01_CORRECT_ORDER,
  PUZZLE_01_WITNESSES,
  validatePuzzle01,
} from '../../../src/data/levelOnePuzzles.ts';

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

async function main() {
  await runTest('All 29 trials exist (7+5+5+5+7) and Wing V holds exact Phase 4 titles', () => {
    assert.equal(TOTAL_MAIN_LEVELS, 29);
    assert.equal(CHAMBER_TRIAL_CATALOG.length, 29);

    const wingFive = getWingFiveChronicleTrials();
    assert.equal(wingFive.length, 7);

    const expectedTitles = [
      'Six Hours in the Dark',
      'The Velvet Rabbit',
      'Stitched in Leather',
      'Before It Had a Name',
      "The Witnesses' Archive",
      'Chronicle Fragment VI',
      'The Final Fragment',
    ];

    const regWing5 = CHAMBER_WINGS_REGISTRY.find((w) => w.wingId === 5)!;
    assert.equal(regWing5.levels.length, 7);

    const themes = new Set<string>();
    wingFive.forEach((trial, idx) => {
      assert.equal(trial.levelNumber, idx + 1);
      assert.equal(trial.code, `V-0${idx + 1}`);
      assert.equal(trial.title, expectedTitles[idx]);
      assert.equal(regWing5.levels[idx].title, expectedTitles[idx]);
      assert.equal(trial.contentReadiness, 'awaiting_owner_content');
      assert.equal(themes.has(trial.environmentTheme), false);
      themes.add(trial.environmentTheme);
      assert.ok(trial.chronicleFrame, `${trial.code} must define chronicleFrame`);
      assert.ok(trial.hotspots.length >= 1, `${trial.code} must define inspectable hotspots`);
      assert.equal(trial.hints.length, 3, `${trial.code} must define 3 hints`);
      assert.ok(trial.companionAnchor.anchorId.startsWith('wing5-'));
    });

    assert.equal(getTrialByWingAndLevel(5, 5)?.mechanic, 'witnesses-archive');
    assert.equal(getTrialByWingAndLevel(5, 7)?.mechanic, 'chronicle-final-synthesis');
  });

  await runTest('Original Witnesses Material (Snigdha, Eva, Oggy, Sheersh) is preserved verbatim without mutation', () => {
    assert.deepEqual(CHRONICLE_ORIGINAL_WITNESSES, PUZZLE_01_WITNESSES);
    assert.deepEqual(CHRONICLE_ORIGINAL_WITNESS_CLUES, PUZZLE_01_CLUES);
    assert.deepEqual(CHRONICLE_ORIGINAL_WITNESS_ORDER, PUZZLE_01_CORRECT_ORDER);

    assert.deepEqual(
      CHRONICLE_ORIGINAL_WITNESSES.map((w) => ({ id: w.id, name: w.name, letter: w.hiddenLetter, wax: w.waxMark })),
      [
        { id: 'snigdha', name: 'Snigdha', letter: 'K', wax: 'Crescent' },
        { id: 'eva', name: 'Eva', letter: 'E', wax: 'Quill' },
        { id: 'oggy', name: 'Oggy', letter: 'Y', wax: 'Compass' },
        { id: 'sheersh', name: 'Sheersh', letter: 'S', wax: 'Keyhole' },
      ]
    );
    assert.equal(validatePuzzle01(['snigdha', 'eva', 'oggy', 'sheersh']), true);
    assert.equal(validatePuzzle01(['eva', 'snigdha', 'oggy', 'sheersh']), false);
  });

  await runTest('V-05 Witnesses Archive mechanics verify cross-reference clues and 4-drawer seal into KEYS', () => {
    const allRelIds = WITNESS_CROSS_REFERENCE_RELATIONS.map((r) => r.id);
    assert.equal(allRelIds.length, 4);

    // Missing clue verification
    const missingRel = evaluateWitnessesArchiveMechanics(
      ['snigdha', 'eva', 'oggy', 'sheersh'],
      allRelIds.slice(0, 2)
    );
    assert.equal(missingRel.archiveResolved, false);
    assert.equal(missingRel.missingRelations, 2);

    // Wrong drawer arrangement
    const wrongOrder = evaluateWitnessesArchiveMechanics(
      ['eva', 'oggy', 'snigdha', 'sheersh'],
      allRelIds
    );
    assert.equal(wrongOrder.archiveResolved, false);

    // Correct reconstruction
    const solved = validateChamberSubmission(5, 5, {
      mechanic: 'witnesses-archive',
      drawers: ['snigdha', 'eva', 'oggy', 'sheersh'],
      confirmedRelations: allRelIds,
    });
    assert.equal(solved.correct, true);
    assert.ok(solved.feedback.includes('KEYS'));
    assert.ok(solved.feedback.includes('awaiting') || solved.feedback.includes('awaits'));
  });

  await runTest('Interconnected Chronicle Clue Engine links V-01..V-06 into V-07 cleanly', () => {
    assert.equal(CHRONICLE_CLUE_GRAPH.length, 7);
    for (const node of CHRONICLE_CLUE_GRAPH) {
      assert.ok(node.evidenceId.startsWith('ev-v0'));
      assert.ok(node.parentLevelId.startsWith('wing-5-level-'));
      assert.ok(node.sourceReference.length > 0);
      assert.ok(node.discoveryCondition.length > 0);
      assert.ok(node.visibilityCondition.length > 0);
      assert.ok(Array.isArray(node.dependencies));
      assert.ok(Array.isArray(node.crossLevelConnections));
    }

    const v7Node = CHRONICLE_CLUE_GRAPH.find((n) => n.levelNumber === 7)!;
    assert.equal(v7Node.dependencies.length, 6);

    // Locked when Wing V is locked
    const lockedStates = resolveChronicleClueStates({
      wingFiveUnlocked: false,
      completedLevelNumbers: [],
      discoveredEvidenceIds: [],
    });
    assert.equal(lockedStates.every((s) => s.effectiveStatus === 'locked'), true);

    // When Wing V is unlocked and V-05 KEYS archive resolved, V-05 turns verified and V-06/V-07 track dependency count
    const midStates = resolveChronicleClueStates({
      wingFiveUnlocked: true,
      completedLevelNumbers: [],
      discoveredEvidenceIds: ['ev-v05-witness-cipher-keys', 'ev-v05-witness-cipher-keys:verified'],
    });
    const v5Resolved = midStates.find((s) => s.levelNumber === 5)!;
    const v6Resolved = midStates.find((s) => s.levelNumber === 6)!;
    const v7Resolved = midStates.find((s) => s.levelNumber === 7)!;

    assert.equal(v5Resolved.effectiveStatus, 'verified');
    assert.equal(v6Resolved.upstreamSatisfiedCount, 1);
    assert.equal(v6Resolved.upstreamTotalCount, 2);
    assert.equal(v7Resolved.upstreamSatisfiedCount, 1);
    assert.equal(v7Resolved.upstreamTotalCount, 6);
  });

  await runTest('Wing V remains strictly fail-closed & cannot auto-award Seal of the Chronicle', async () => {
    const unconfigured = buildUnconfiguredChamberState('No DB');
    const wing5 = unconfigured.wings.find((w) => w.wingId === 5)!;
    assert.equal(wing5.unlockStatus, 'locked');
    assert.equal(wing5.sealEarned, false);
    assert.equal(wing5.levels.every((l) => l.unlockStatus === 'locked'), true);

    // Submitting to V-01..V-07 when DB absent throws fail-closed DatabaseUnavailableError
    await assert.rejects(
      () =>
        submitChamberLevelAttempt('test-visitor', 5, 1, {
          mechanic: 'chronicle-structural',
        } as never),
      /PostgreSQL is not configured/i
    );
  });

  await runTest('Phase 4 UI & shared modules contain zero browser-storage authority or legacy Zara refs and support reduced motion', () => {
    const phase4Files = [
      'shared/chamber/chronicleClues.ts',
      'src/components/secret-chamber/engine/ChronicleStructuralRoom.tsx',
      'src/components/secret-chamber/engine/mechanics/WitnessArchiveMechanic.tsx',
      'src/components/secret-chamber/engine/ChamberTrialView.tsx',
      'src/components/secret-chamber/engine/ChamberSceneIllustration.tsx',
    ];
    for (const rel of phase4Files) {
      const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      assert.equal(src.includes('localStorage'), false, `${rel} must not use localStorage`);
      assert.equal(src.includes('indexedDB'), false, `${rel} must not use indexedDB`);
      assert.equal(src.includes('ZaraCharacter'), false, `${rel} must not use ZaraCharacter`);
    }

    const witnessSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/secret-chamber/engine/mechanics/WitnessArchiveMechanic.tsx'),
      'utf8'
    );
    assert.ok(witnessSrc.includes('useReducedMotion'));
  });

  console.log(`\nAll ${passed} Phase 4 Wing V Secret Chamber tests passed!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
