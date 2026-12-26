import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mergeSceneContextIfChanged } from '../../../src/components/secret-chamber/companions/ChamberCompanionContext';
import type { ChamberCompanionSceneContext } from '../../../src/components/secret-chamber/companions/ChamberCompanionTypes';
import { canEnterWingPortal } from '../../../src/data/chamberAtriumMeta';
import type { ChamberWingState } from '../../../src/data/chamberStructure';

function read(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function run() {
  console.log('Running Atrium Repair Regression Tests...');

  // 1. Regression: identical scene-context patches must preserve exact object identity
  const baseCtx: ChamberCompanionSceneContext = {
    zone: 'atrium',
    wingFiveUnlocked: false,
    isConcentrating: false,
    quietMode: false,
    companionsVisible: true,
  };

  const sameAtriumPatch = mergeSceneContextIfChanged(baseCtx, {
    zone: 'atrium',
    wingFiveUnlocked: false,
    isConcentrating: false,
  });
  assert.strictEqual(
    sameAtriumPatch,
    baseCtx,
    'Identical Atrium patch must return exact same object reference'
  );

  // Empty patch must preserve identity
  assert.strictEqual(mergeSceneContextIfChanged(baseCtx, {}), baseCtx);

  // Single-key arriveInAtrium patch when already in atrium must preserve identity
  assert.strictEqual(mergeSceneContextIfChanged(baseCtx, { zone: 'atrium' }), baseCtx);

  // Genuine change returns a new reference with merged fields
  const concentratingCtx = mergeSceneContextIfChanged(baseCtx, {
    zone: 'atrium',
    wingFiveUnlocked: false,
    isConcentrating: true,
  });
  assert.notStrictEqual(concentratingCtx, baseCtx);
  assert.equal(concentratingCtx.isConcentrating, true);
  assert.equal(concentratingCtx.quietMode, false);

  // Calling again with identical values stabilizes immediately
  assert.strictEqual(
    mergeSceneContextIfChanged(concentratingCtx, {
      zone: 'atrium',
      wingFiveUnlocked: false,
      isConcentrating: true,
    }),
    concentratingCtx
  );

  // Zone change to wing-entrance produces a new ref; repeating preserves it
  const wingCtx = mergeSceneContextIfChanged(concentratingCtx, {
    zone: 'wing-entrance',
    wingId: 1,
    wingFiveUnlocked: false,
    isConcentrating: false,
  });
  assert.notStrictEqual(wingCtx, concentratingCtx);
  assert.equal(wingCtx.zone, 'wing-entrance');
  assert.equal(wingCtx.wingId, 1);
  assert.strictEqual(
    mergeSceneContextIfChanged(wingCtx, {
      zone: 'wing-entrance',
      wingId: 1,
      wingFiveUnlocked: false,
      isConcentrating: false,
    }),
    wingCtx
  );

  // Object reference stability for recentHotspot in trial scenes
  const hotspot = {
    id: 'hs-1',
    label: 'Astrolabe',
    xPct: 50,
    yPct: 50,
    objectType: 'mechanism' as const,
    inspectTitle: 'Astrolabe',
    inspectSummary: 'Brass ring dial',
    inspectDetail: 'Check the dial markings.',
    evidenceTitle: 'Dial Note',
    evidenceExcerpt: 'Aligned north.',
  };
  const trialWithHotspot = mergeSceneContextIfChanged(wingCtx, {
    zone: 'wing-trial',
    wingId: 1,
    levelNumber: 1,
    recentHotspot: hotspot,
  });
  assert.strictEqual(
    mergeSceneContextIfChanged(trialWithHotspot, {
      zone: 'wing-trial',
      wingId: 1,
      levelNumber: 1,
      recentHotspot: hotspot,
    }),
    trialWithHotspot
  );
  const trialCleared = mergeSceneContextIfChanged(trialWithHotspot, {
    recentHotspot: null,
  });
  assert.notStrictEqual(trialCleared, trialWithHotspot);
  assert.equal(trialCleared.recentHotspot, null);

  // 2. Verify effect dependencies in ChamberHub, WingEntranceView, and ChamberTrialView
  const ctxSrc = read('src/components/secret-chamber/companions/ChamberCompanionContext.tsx');
  assert.ok(ctxSrc.includes('mergeSceneContextIfChanged(prev, patch)'));
  assert.ok(ctxSrc.includes("mergeSceneContextIfChanged(prev, { zone: 'atrium' })"));

  for (const file of [
    'src/components/secret-chamber/ChamberHub.tsx',
    'src/components/secret-chamber/atrium/WingEntranceView.tsx',
    'src/components/secret-chamber/engine/ChamberTrialView.tsx',
  ]) {
    const src = read(file);
    assert.ok(
      src.includes('setCompanionSceneContext'),
      `${file} must extract stable setCompanionSceneContext callback`
    );
    const effectBlocks = src.match(/useEffect\([\s\S]*?\}\s*,\s*\[[\s\S]*?\]\s*\);/g) ?? [];
    for (const block of effectBlocks) {
      assert.ok(
        !block.includes('companions?.setSceneContext('),
        `${file} must not call volatile companions?.setSceneContext inside useEffect`
      );
      assert.ok(
        !block.includes('companions?.emitChamberEvent('),
        `${file} must not call volatile companions?.emitChamberEvent inside useEffect`
      );
    }
  }

  // 3. Verify modal stacking above PetAccessibilityControls (z-50) and pointer-event hygiene
  const dossierSrc = read('src/components/secret-chamber/atrium/WingDossierModal.tsx');
  const cinematicSrc = read('src/components/secret-chamber/atrium/WingFiveUnlockCinematic.tsx');
  const sceneSrc = read('src/components/secret-chamber/atrium/AtriumArchitectureScene.tsx');
  const hubSrc = read('src/components/secret-chamber/ChamberHub.tsx');
  const floorMapSrc = read('src/components/secret-chamber/atrium/ChamberFloorMap.tsx');
  const appSrc = read('src/App.tsx');

  assert.ok(dossierSrc.includes('z-[60]'), 'WingDossierModal must stack above z-50 controls');
  assert.ok(cinematicSrc.includes('z-[60]'), 'WingFiveUnlockCinematic must stack above z-50 controls');
  assert.ok(dossierSrc.includes('onEnterWing(wing)'), 'Dossier Enter Wing must invoke onEnterWing');
  assert.ok(dossierSrc.includes("e.key === 'Escape'"), 'Dossier must close on Escape');
  assert.ok(sceneSrc.includes('onClick={() => handlePortalActivate(wing)}'));
  assert.ok(sceneSrc.includes('pointer-events-none relative w-full'));
  assert.ok(hubSrc.includes('navigate(`/secret-chamber/wing/${wing.wingId}${suffix}`)'));
  assert.ok(hubSrc.includes('AnimatePresence'));
  assert.ok(floorMapSrc.includes('sm:hidden'));
  assert.ok(appSrc.includes('path="/secret-chamber/wing/:wingId"'));
  assert.ok(appSrc.includes('path="/secret-chamber/wing/:wingId/level/:levelNumber"'));

  // 4. Verify Wing I–V access gate helper (Wing V remains locked until server reports non-locked)
  const makeWing = (
    wingId: 1 | 2 | 3 | 4 | 5,
    unlockStatus: ChamberWingState['unlockStatus'],
    sealEarned = false
  ): ChamberWingState => ({
    wingId,
    roman: ['I', 'II', 'III', 'IV', 'V'][wingId - 1],
    slug: `wing-${wingId}`,
    title: `Wing ${wingId}`,
    subtitle: 'Test wing',
    sealName: `Seal ${wingId}`,
    levelCount: wingId === 1 || wingId === 5 ? 7 : 5,
    completedLevelsCount: sealEarned ? (wingId === 1 || wingId === 5 ? 7 : 5) : 0,
    unlockStatus,
    contentReadiness: 'published',
    sealEarned,
    sealEarnedAt: null,
    cinematicSeen: false,
    levels: [],
  });

  for (const id of [1, 2, 3, 4] as const) {
    assert.equal(canEnterWingPortal(makeWing(id, 'available')), true, `Wing ${id} must be enterable when available`);
    assert.equal(canEnterWingPortal(makeWing(id, 'in_progress')), true, `Wing ${id} must be enterable when in_progress`);
    assert.equal(canEnterWingPortal(makeWing(id, 'completed', true)), true, `Wing ${id} must be enterable when completed`);
    assert.equal(canEnterWingPortal(makeWing(id, 'locked')), false, `Wing ${id} must stay blocked when locked`);
  }
  assert.equal(canEnterWingPortal(makeWing(5, 'locked')), false, 'Wing V must remain locked until server unseals it');
  assert.equal(canEnterWingPortal(makeWing(5, 'available')), true, 'Wing V opens only when server status is non-locked');
  assert.equal(canEnterWingPortal(makeWing(5, 'completed', true)), true, 'Wing V remains accessible when completed');

  // Verify handleSelectWing guards locked wings before navigating
  assert.ok(hubSrc.includes('if (wing.unlockStatus === \'locked\') return;'));

  // 5. Verify CSS animations exist, ray transform conflict is fixed, and reduced-motion resets all
  const cssSrc = read('src/index.css');
  assert.ok(
    !sceneSrc.includes("transform: 'rotate(-16deg)'"),
    'AtriumArchitectureScene must not apply conflicting inline transform on animated ray'
  );
  assert.ok(sceneSrc.includes("'--ray-rot': '-16deg'"));
  assert.ok(sceneSrc.includes("'--ray-rot': '15deg'"));

  const requiredClasses = [
    '.animate-atrium-ray',
    '.animate-atrium-mote',
    '.animate-atrium-breath',
    '.animate-atrium-vignette',
    '.animate-portal-glow',
    '.animate-rune-glow',
    '.animate-portal-seam',
    '.animate-sanctum-arc',
    '.animate-relic-float',
    '.animate-seal-shimmer',
    '.animate-pedestal-sweep',
  ];

  const reducedMotionIdx = cssSrc.indexOf('@media (prefers-reduced-motion: reduce)');
  assert.ok(reducedMotionIdx >= 0, 'index.css must retain prefers-reduced-motion block');
  const reducedBlock = cssSrc.slice(reducedMotionIdx, cssSrc.indexOf('}', cssSrc.indexOf('.animate-sanctum-ring', reducedMotionIdx)) + 1);

  for (const cls of requiredClasses) {
    assert.ok(cssSrc.includes(`${cls} {`), `Missing animation rule for ${cls}`);
    assert.ok(reducedBlock.includes(cls), `${cls} must be disabled in prefers-reduced-motion`);
  }

  console.log('✓ All Atrium repair regression tests passed.');
}

run();
