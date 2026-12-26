import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHAMBER_WINGS_REGISTRY } from '../registry.ts';
import {
  CHAMBER_TRIAL_CATALOG,
  getPublishedTrialsForWingsOneToThree,
  getTrialByWingAndLevel,
  getWingFourStructuralTrials,
} from '../../../shared/chamber/trialCatalog.ts';
import {
  computeAstrolabeStepAfterRotate,
  decodeVigenereUpper,
  encodeVigenereUpper,
  evaluateClockmakerCircuit,
  validateChamberSubmission,
} from '../../../shared/chamber/puzzleEvaluators.ts';

let passed = 0;

function runTest(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

runTest('Registry and Trial Catalog align on 17 published Wing I–III trials + 5 Wing IV structural levels', () => {
  const playable = getPublishedTrialsForWingsOneToThree();
  const wingFour = getWingFourStructuralTrials();
  assert.equal(playable.length, 17);
  assert.equal(wingFour.length, 5);
  assert.equal(CHAMBER_TRIAL_CATALOG.length, 29);

  const ids = new Set<string>();
  const themes = new Set<string>();

  for (const trial of CHAMBER_TRIAL_CATALOG) {
    assert.equal(ids.has(trial.puzzleId), false, `Duplicate puzzleId ${trial.puzzleId}`);
    ids.add(trial.puzzleId);

    assert.equal(themes.has(trial.environmentTheme), false, `Duplicate environmentTheme ${trial.environmentTheme}`);
    themes.add(trial.environmentTheme);

    if (trial.mechanic === 'irfan-exam') {
      assert.equal(trial.hotspots.length, 0, `${trial.code} must have zero inspectable clues`);
      assert.deepEqual(trial.hints, ['', '', ''], `${trial.code} must have no hints`);
    } else {
      assert.ok(trial.hotspots.length >= 1, `${trial.code} must have inspectable objects`);
      assert.equal(trial.hints.length, 3, `${trial.code} must provide 3 progressive hints`);
    }
    assert.ok(trial.companionAnchor.anchorId.length > 0, `${trial.code} needs Phase 5 companion hook`);

    const regWing = CHAMBER_WINGS_REGISTRY.find((w) => w.wingId === trial.wingId);
    const regLvl = regWing?.levels.find((l) => l.levelNumber === trial.levelNumber);
    assert.ok(regLvl, `Missing registry slot for ${trial.code}`);
    assert.equal(regLvl.title, trial.title);
  }
});

runTest('Wing I-01 The Deductive Scale validates unique equilibrium and rejects invalid balances', () => {
  const ok = validateChamberSubmission(1, 1, {
    mechanic: 'logic-scale',
    weights: { prism: 1, vial: 2, key: 3, owl: 4 },
  });
  assert.equal(ok.correct, true);
  assert.equal(ok.grantedRelic?.value, '4');

  const swappedVialKey = validateChamberSubmission(1, 1, {
    mechanic: 'logic-scale',
    weights: { prism: 1, vial: 3, key: 2, owl: 4 },
  });
  assert.equal(swappedVialKey.correct, false);

  const duplicateWeight = validateChamberSubmission(1, 1, {
    mechanic: 'logic-scale',
    weights: { prism: 1, vial: 2, key: 2, owl: 4 },
  });
  assert.equal(duplicateWeight.correct, false);
});

runTest('Wing I-02 Matrix of Nine enforces magic-sum 15 and row/column Latin glyphs', () => {
  const validCells = [
    { row: 0, col: 0, value: 8, glyph: 'triangle' as const },
    { row: 0, col: 1, value: 1, glyph: 'circle' as const },
    { row: 0, col: 2, value: 6, glyph: 'hexagon' as const },
    { row: 1, col: 0, value: 3, glyph: 'hexagon' as const },
    { row: 1, col: 1, value: 5, glyph: 'triangle' as const },
    { row: 1, col: 2, value: 7, glyph: 'circle' as const },
    { row: 2, col: 0, value: 4, glyph: 'circle' as const },
    { row: 2, col: 1, value: 9, glyph: 'hexagon' as const },
    { row: 2, col: 2, value: 2, glyph: 'triangle' as const },
  ];
  const ok = validateChamberSubmission(1, 2, { mechanic: 'magic-matrix', cells: validCells });
  assert.equal(ok.correct, true);
  assert.equal(ok.grantedRelic?.value, '5');

  const badGlyph = validCells.map((c) =>
    c.row === 0 && c.col === 1 ? { ...c, glyph: 'triangle' as const } : c
  );
  assert.equal(validateChamberSubmission(1, 2, { mechanic: 'magic-matrix', cells: badGlyph }).correct, false);
});

runTest('Wing I-03 The Astrolabe Vault models coupled Middle->Inner pinion physics accurately', () => {
  let pos = { outer: 3, middle: 6, inner: 1 };
  // Rotate outer 5 steps (+225 deg) -> 0
  for (let i = 0; i < 5; i++) pos = computeAstrolabeStepAfterRotate(pos, 'outer', 1);
  // Rotate middle 4 steps -> middle=2 (90°), inner shifts +4 to 5 (225°)
  for (let i = 0; i < 4; i++) pos = computeAstrolabeStepAfterRotate(pos, 'middle', 1);
  assert.deepEqual(pos, { outer: 0, middle: 2, inner: 5 });

  const ok = validateChamberSubmission(1, 3, { mechanic: 'astrolabe-rings', steps: pos });
  assert.equal(ok.correct, true);
  assert.equal(ok.grantedRelic?.value, '90°');

  const misaligned = validateChamberSubmission(1, 3, {
    mechanic: 'astrolabe-rings',
    steps: { outer: 0, middle: 2, inner: 4 },
  });
  assert.equal(misaligned.correct, false);
});

runTest('Wing I-04 Echoes in Obsidian verifies 5-step sequence AND mirror discrepancies', () => {
  const trial = getTrialByWingAndLevel(1, 4)!;
  const seq = trial.echoesConfig!.sequenceToObserve;

  const ok = validateChamberSubmission(1, 4, {
    mechanic: 'obsidian-echoes',
    sequence: seq,
    discrepancies: ['inverted-hourglass', 'missing-seventh-star'],
  });
  assert.equal(ok.correct, true);
  assert.equal(ok.grantedRelic?.value, '7');

  const wrongDisc = validateChamberSubmission(1, 4, {
    mechanic: 'obsidian-echoes',
    sequence: seq,
    discrepancies: ['inverted-hourglass', 'cracked-bell'],
  });
  assert.equal(wrongDisc.correct, false);

  const wrongSeq = validateChamberSubmission(1, 4, {
    mechanic: 'obsidian-echoes',
    sequence: ['north-rose', 'east-sun', 'south-crescent', 'north-rose', 'west-bell'],
    discrepancies: ['inverted-hourglass', 'missing-seventh-star'],
  });
  assert.equal(wrongSeq.correct, false);
});

runTest("Wing I-05 The Clockmaker's Circuit verifies Boolean logic gates and copper elbows", () => {
  const bad = evaluateClockmakerCircuit(
    { A: true, B: true, C: true, D: true },
    { E1: 'east-south', E2: 'west-north' }
  );
  assert.equal(bad.allEnergized, false);

  const ok = validateChamberSubmission(1, 5, {
    mechanic: 'clockmaker-circuit',
    switches: { A: true, B: true, C: false, D: true },
    elbows: { E1: 'east-south', E2: 'west-north' },
  });
  assert.equal(ok.correct, true);
  assert.equal(ok.grantedRelic?.value, '1101');
});

runTest('Wing I-06 Polyalphabetic Seal validates reversible Vigenère math (ZQNWZ <-> LUCID with OWL)', () => {
  assert.equal(encodeVigenereUpper('LUCID', 'OWL'), 'ZQNWZ');
  assert.equal(decodeVigenereUpper('ZQNWZ', 'OWL'), 'LUCID');

  const ok = validateChamberSubmission(1, 6, {
    mechanic: 'polyalphabetic-seal',
    keyInput: 'owl',
    decodedWord: 'lucid',
  });
  assert.equal(ok.correct, true);
  assert.equal(ok.grantedRelic?.value, 'LUCID');

  const bad = validateChamberSubmission(1, 6, {
    mechanic: 'polyalphabetic-seal',
    keyInput: 'OWL',
    decodedWord: 'WRONG',
  });
  assert.equal(bad.correct, false);
});

runTest("Wing I-07 The Architect's Gambit synthesizes all 6 discoveries from I-01..I-06", () => {
  const ok = validateChamberSubmission(1, 7, {
    mechanic: 'architect-gambit',
    owlWeight: 4,
    matrixCenter: 5,
    astrolabeDeg: 90,
    starCount: 7,
    circuitBits: '1101',
    cipherWord: 'LUCID',
  });
  assert.equal(ok.correct, true);

  const incomplete = validateChamberSubmission(1, 7, {
    mechanic: 'architect-gambit',
    owlWeight: 4,
    matrixCenter: 5,
    astrolabeDeg: 45,
    starCount: 7,
    circuitBits: '1101',
    cipherWord: 'LUCID',
  });
  assert.equal(incomplete.correct, false);
});

runTest('All 5 Wing II Loyalty trials accept multiple principled paths and gently reject privacy/trust breaches', () => {
  const wing2ValidCombos: Array<{ level: number; a: Record<string, string>; b: Record<string, string>; bad: Record<string, string> }> = [
    {
      level: 1,
      a: { 'ii01-s1': 'fold-without-reading', 'ii01-s2': 'reassure-privately' },
      b: { 'ii01-s1': 'stay-until-return', 'ii01-s2': 'hand-back-casually' },
      bad: { 'ii01-s1': 'skim-for-context', 'ii01-s2': 'reassure-privately' },
    },
    {
      level: 2,
      a: { 'ii02-s1': 'balanced-honest-context', 'ii02-s2': 'own-the-silence' },
      b: { 'ii02-s1': 'encourage-direct-talk', 'ii02-s2': 'explain-calmly' },
      bad: { 'ii02-s1': 'fabricate-cover', 'ii02-s2': 'own-the-silence' },
    },
    {
      level: 3,
      a: { 'ii03-s1': 'firm-gentle-boundary', 'ii03-s2': 'ask-consent-first' },
      b: { 'ii03-s1': 'redirect-without-hinting', 'ii03-s2': 'let-friend-lead' },
      bad: { 'ii03-s1': 'give-vague-hint', 'ii03-s2': 'ask-consent-first' },
    },
    {
      level: 4,
      a: { 'ii04-s1': 'honor-quietly', 'ii04-s2': 'admit-and-fix' },
      b: { 'ii04-s1': 'renegotiate-early', 'ii04-s2': 'admit-and-fix' },
      bad: { 'ii04-s1': 'skip-quietly', 'ii04-s2': 'hide-slip' },
    },
    {
      level: 5,
      a: { 'ii05-s1': 'stop-rumor-keep-vault', 'ii05-s2': 'calm-transparent-heads-up' },
      b: { 'ii05-s1': 'redirect-firmly', 'ii05-s2': 'offer-presence-choice' },
      bad: { 'ii05-s1': 'debunk-with-secret', 'ii05-s2': 'calm-transparent-heads-up' },
    },
  ];

  for (const row of wing2ValidCombos) {
    assert.equal(
      validateChamberSubmission(2, row.level, { mechanic: 'scenario-branch', selectedByStage: row.a }).correct,
      true,
      `Wing II-${row.level} path A must pass`
    );
    assert.equal(
      validateChamberSubmission(2, row.level, { mechanic: 'scenario-branch', selectedByStage: row.b }).correct,
      true,
      `Wing II-${row.level} path B must pass`
    );
    const badRes = validateChamberSubmission(2, row.level, {
      mechanic: 'scenario-branch',
      selectedByStage: row.bad,
    });
    assert.equal(badRes.correct, false, `Wing II-${row.level} bad path must fail gently`);
    assert.equal(/score|ashamed|guilty/i.test(badRes.feedback), false);
  }
});

runTest('All 5 Wing III Emotional Intelligence trials accept multiple empathetic paths and offer respectful feedback', () => {
  const wing3ValidCombos: Array<{ level: number; a: Record<string, string>; b: Record<string, string>; bad: Record<string, string> }> = [
    {
      level: 1,
      a: { 'iii01-s1': 'depleted-protective', 'iii01-s2': 'low-pressure-warmth' },
      b: { 'iii01-s1': 'quiet-overwhelm', 'iii01-s2': 'gentle-check-door-open' },
      bad: { 'iii01-s1': 'hostile-withdrawal', 'iii01-s2': 'push-for-truth' },
    },
    {
      level: 2,
      a: { 'iii02-s1': 'hold-both-realities', 'iii02-s2': 'ask-listen-or-solve' },
      b: { 'iii02-s1': 'ask-mode-mismatch', 'iii02-s2': 'acknowledge-before-ideas' },
      bad: { 'iii02-s1': 'side-purely-fixer', 'iii02-s2': 'stop-giving-help' },
    },
    {
      level: 3,
      a: { 'iii03-s1': 'acknowledge-impact', 'iii03-s2': 'reassure-and-step' },
      b: { 'iii03-s1': 'curious-empathy', 'iii03-s2': 'gentle-clarify-no-excuse' },
      bad: { 'iii03-s1': 'instant-defense', 'iii03-s2': 'scorekeep' },
    },
    {
      level: 4,
      a: { 'iii04-s1': 'quiet-cover-and-air', 'iii04-s2': 'zero-demand-offer' },
      b: { 'iii04-s1': 'calm-companionship', 'iii04-s2': 'gentle-practical-care' },
      bad: { 'iii04-s1': 'call-them-back', 'iii04-s2': 'public-diag' },
    },
    {
      level: 5,
      a: { 'iii05-s1': 'bounded-warm-anchor', 'iii05-s2': 'reassure-and-keep-limit' },
      b: { 'iii05-s1': 'calm-bridge-next-day', 'iii05-s2': 'affirm-value-and-sleep' },
      bad: { 'iii05-s1': 'abrupt-shutoff', 'iii05-s2': 'reassure-and-keep-limit' },
    },
  ];

  for (const row of wing3ValidCombos) {
    assert.equal(
      validateChamberSubmission(3, row.level, { mechanic: 'scenario-branch', selectedByStage: row.a }).correct,
      true,
      `Wing III-${row.level} path A must pass`
    );
    assert.equal(
      validateChamberSubmission(3, row.level, { mechanic: 'scenario-branch', selectedByStage: row.b }).correct,
      true,
      `Wing III-${row.level} path B must pass`
    );
    assert.equal(
      validateChamberSubmission(3, row.level, { mechanic: 'scenario-branch', selectedByStage: row.bad }).correct,
      false,
      `Wing III-${row.level} unattuned path must decline cleanly`
    );
  }
});

runTest('All 5 Wing IV chambers are published irfan-exam chapters and refuse client-side evaluator bypass', () => {
  const wing4 = getWingFourStructuralTrials();
  assert.equal(wing4.length, 5);
  for (const ch of wing4) {
    assert.equal(ch.contentReadiness, 'published');
    assert.equal(ch.mechanic, 'irfan-exam');
    assert.equal(ch.hotspots.length, 0);
    const attempt = validateChamberSubmission(4, ch.levelNumber, {
      mechanic: 'scenario-branch',
      selectedByStage: {},
    });
    assert.equal(attempt.correct, false);
    assert.ok(attempt.feedback.toLowerCase().includes('owner'));
  }

  // Also ensure Wing V stays strictly excluded from Phase 3 validation
  const w5 = validateChamberSubmission(5, 1, { mechanic: 'logic-scale', weights: {} });
  assert.equal(w5.correct, false);
});

runTest('Phase 3 engine files contain zero localStorage, indexedDB, or legacy Zara references and support reduced motion + mobile ergonomics', () => {
  const engineFiles = [
    'src/components/secret-chamber/engine/ChamberTrialView.tsx',
    'src/components/secret-chamber/engine/ChamberSceneIllustration.tsx',
    'src/components/secret-chamber/engine/EvidenceClueInspector.tsx',
    'src/components/secret-chamber/engine/HintProgressBar.tsx',
    'src/components/secret-chamber/engine/TrialCompletionOverlay.tsx',
    'src/components/secret-chamber/engine/WingFourStructuralRoom.tsx',
    'src/lib/chamberDevSim.ts',
  ];

  for (const rel of engineFiles) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.equal(content.includes('localStorage'), false, `${rel} must not use localStorage`);
    assert.equal(content.includes('indexedDB'), false, `${rel} must not use indexedDB`);
    assert.equal(content.includes('ZaraCharacter'), false, `${rel} must not import ZaraCharacter`);
  }

  const sceneSrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/secret-chamber/engine/ChamberSceneIllustration.tsx'),
    'utf8'
  );
  assert.ok(sceneSrc.includes('useReducedMotion'));
  assert.ok(sceneSrc.includes('sm:hidden'), 'Mobile hotspot strip must aid <640px touch ergonomics');

  const overlaySrc = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/secret-chamber/engine/TrialCompletionOverlay.tsx'),
    'utf8'
  );
  assert.ok(overlaySrc.includes('useReducedMotion'));
});

console.log(`\nAll ${passed} Phase 3 Secret Chamber tests passed!`);
