import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CHAMBER_TRIAL_CATALOG, getTrialByWingAndLevel } from '../../../shared/chamber/trialCatalog';
import type { ChamberWingId } from '../../../shared/chamber/puzzleTypes';

/**
 * Verifies DEV-only temporary inspection mode wiring, all 5 Wings, all 29 levels,
 * Convergence Hall, Final Chamber, all 6 visual preview states, and production exclusion.
 * Uses Vite-equivalent static transform in memory via esbuild? No — verifies actual source
 * guards and exercises exact preview logic + catalog completeness.
 */
function read(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

async function run() {
  console.log('Running DEV Inspection Mode Verification...');

  // 1. Catalog completeness: 5 wings, 29 levels (7, 5, 5, 5, 7)
  assert.equal(CHAMBER_TRIAL_CATALOG.length, 29, 'Must have exactly 29 trials in catalog');
  const expectedCounts: Record<ChamberWingId, number> = { 1: 7, 2: 5, 3: 5, 4: 5, 5: 7 };
  const playable: string[] = [];
  const structuralOnly: string[] = [];

  for (const w of [1, 2, 3, 4, 5] as const) {
    for (let lvl = 1; lvl <= expectedCounts[w]; lvl++) {
      const spec = getTrialByWingAndLevel(w, lvl);
      assert.ok(spec, `Missing trial spec for Wing ${w} Level ${lvl}`);
      const isInteractivePlayable =
        spec.contentReadiness === 'published' ||
        spec.mechanic === 'velvet-rabbit-gallery' ||
        spec.mechanic === 'witnesses-archive';
      if (isInteractivePlayable) {
        playable.push(`${spec.code} (${spec.mechanic})`);
      } else {
        structuralOnly.push(`${spec.code} (${spec.mechanic}, ${spec.contentReadiness})`);
      }
    }
  }

  console.log(`Catalog verified: 29/29 trials present (${playable.length} interactive playable, ${structuralOnly.length} structural/awaiting_owner_content).`);
  console.log('Structural-only / awaiting owner content trials:');
  for (const s of structuralOnly) console.log(`  - ${s}`);

  // 2. Verify DEV-only gating across every modified file
  const metaSrc = read('src/data/chamberAtriumMeta.ts');
  const simSrc = read('src/lib/chamberDevSim.ts');
  const hubSrc = read('src/components/secret-chamber/ChamberHub.tsx');
  const wingSrc = read('src/components/secret-chamber/atrium/WingEntranceView.tsx');
  const trialSrc = read('src/components/secret-chamber/engine/ChamberTrialView.tsx');
  const sanctumSrc = read('src/components/secret-chamber/atrium/SanctumChamberPreview.tsx');
  const appSrc = read('src/App.tsx');

  // Strict import.meta.env.DEV gates
  assert.ok(metaSrc.includes("if (!import.meta.env.DEV || !value) return false;"));
  assert.ok(metaSrc.includes("if (!import.meta.env.DEV) return false;"));
  assert.ok(metaSrc.includes("if (!import.meta.env.DEV) {\n    return null;"));
  assert.ok(simSrc.includes("if (!import.meta.env.DEV) return false;"));
  assert.ok(sanctumSrc.includes('import.meta.env.DEV &&'));
  assert.ok(hubSrc.includes('import.meta.env.DEV && isDevFixtureActive'));
  assert.ok(hubSrc.includes('if (!import.meta.env.DEV || !isDevFixtureActive || !previewScenario) return;'));
  assert.ok(hubSrc.includes('onEnterSanctum={isDevFixtureActive ? handleEnterSanctum : undefined}'));
  assert.ok(wingSrc.includes('import.meta.env.DEV && previewParam'));
  assert.ok(trialSrc.includes('import.meta.env.DEV && Boolean(previewParam)'));

  // All 6 preview scenarios wired
  for (const id of [
    'all-locked',
    'atrium-open',
    'four-seals-wing5',
    'five-seals-convergence',
    'inspect-all',
    'inspect-all-completed',
  ]) {
    assert.ok(metaSrc.includes(`'${id}'`), `Missing preview scenario '${id}'`);
  }

  // Routes exist for Convergence Hall and Final Chamber
  assert.ok(appSrc.includes('path="/secret-chamber/convergence"'));
  assert.ok(appSrc.includes('path="/secret-chamber/final"'));

  // Zero browser storage persistence in preview modules
  for (const [name, src] of [
    ['chamberAtriumMeta.ts', metaSrc],
    ['chamberDevSim.ts', simSrc],
    ['SanctumChamberPreview.tsx', sanctumSrc],
    ['ChamberHub.tsx', hubSrc],
    ['WingEntranceView.tsx', wingSrc],
  ] as const) {
    assert.ok(!src.includes('localStorage'), `${name} must never touch localStorage`);
    assert.ok(!src.includes('indexedDB'), `${name} must never touch indexedDB`);
  }

  // 3. Execute compiled DEV=true and DEV=false behavior via esbuild transform in temp memory
  const esbuild = await import('esbuild');
  const buildForEnv = async (devFlag: boolean) => {
    const metaBundle = await esbuild.build({
      entryPoints: ['src/data/chamberAtriumMeta.ts'],
      bundle: true,
      platform: 'node',
      format: 'esm',
      write: false,
      define: { 'import.meta.env.DEV': JSON.stringify(devFlag) },
    });
    const simBundle = await esbuild.build({
      entryPoints: ['src/lib/chamberDevSim.ts'],
      bundle: true,
      platform: 'node',
      format: 'esm',
      write: false,
      define: { 'import.meta.env.DEV': JSON.stringify(devFlag) },
    });
    const metaMod = await import(
      `data:text/javascript;base64,${Buffer.from(metaBundle.outputFiles[0].text).toString('base64')}`
    );
    const simMod = await import(
      `data:text/javascript;base64,${Buffer.from(simBundle.outputFiles[0].text).toString('base64')}`
    );
    return { metaMod, simMod };
  };

  // Production build (DEV=false): EVERY override MUST be completely disabled / null
  const prod = await buildForEnv(false);
  assert.equal(prod.metaMod.isDevPreviewScenario('inspect-all'), false);
  assert.equal(prod.metaMod.isDevPreviewScenario('inspect-all-completed'), false);
  assert.equal(prod.metaMod.isDevPreviewScenario('all-locked'), false);
  assert.equal(prod.metaMod.isDevInspectionAllScenario('inspect-all'), false);
  assert.equal(prod.metaMod.buildDevPreviewChamberState('inspect-all'), null);
  assert.equal(prod.metaMod.buildDevPreviewChamberState('inspect-all-completed'), null);
  for (const w of [1, 2, 3, 4, 5] as const) {
    for (let lvl = 1; lvl <= expectedCounts[w]; lvl++) {
      assert.equal(
        prod.simMod.isDevSimLevelAccessible(w, lvl, 'inspect-all'),
        false,
        `DEV=false must deny Wing ${w} L${lvl}`
      );
    }
  }
  console.log('✓ Production build (DEV=false) strictly excludes all inspection overrides.');

  // Development build (DEV=true): verify all 6 scenarios + all 29 levels
  const dev = await buildForEnv(true);
  const allLocked = dev.metaMod.buildDevPreviewChamberState('all-locked');
  assert.equal(allLocked.sealsEarnedCount, 0);
  assert.equal(allLocked.convergenceHall.unlockStatus, 'locked');
  assert.equal(allLocked.finalChamber.unlockStatus, 'locked');
  for (const w of allLocked.wings) {
    assert.equal(w.unlockStatus, 'locked');
    assert.equal(w.sealEarned, false);
    assert.equal(dev.simMod.isDevSimLevelAccessible(w.wingId, 1, 'all-locked'), false);
  }

  const atriumOpen = dev.metaMod.buildDevPreviewChamberState('atrium-open');
  assert.equal(atriumOpen.sealsEarnedCount, 0);
  assert.equal(atriumOpen.wings.find((w: { wingId: number }) => w.wingId === 5).unlockStatus, 'locked');
  assert.equal(atriumOpen.convergenceHall.unlockStatus, 'locked');
  assert.equal(atriumOpen.finalChamber.unlockStatus, 'locked');

  const fourSeals = dev.metaMod.buildDevPreviewChamberState('four-seals-wing5');
  assert.equal(fourSeals.sealsEarnedCount, 4);
  assert.equal(fourSeals.wings.find((w: { wingId: number }) => w.wingId === 5).unlockStatus, 'available');
  assert.equal(fourSeals.convergenceHall.unlockStatus, 'locked');

  const fiveSeals = dev.metaMod.buildDevPreviewChamberState('five-seals-convergence');
  assert.equal(fiveSeals.sealsEarnedCount, 5);
  assert.equal(fiveSeals.convergenceHall.unlockStatus, 'available');
  assert.equal(fiveSeals.finalChamber.unlockStatus, 'locked');

  const inspectOpen = dev.metaMod.buildDevPreviewChamberState('inspect-all');
  assert.equal(inspectOpen.sealsEarnedCount, 0);
  assert.equal(inspectOpen.convergenceHall.unlockStatus, 'available');
  assert.equal(inspectOpen.finalChamber.unlockStatus, 'available');
  for (const w of inspectOpen.wings) {
    assert.equal(w.unlockStatus, 'available');
    assert.equal(w.sealEarned, false);
    for (const lvl of w.levels) {
      assert.equal(lvl.unlockStatus, 'available', `inspect-all should open ${lvl.code}`);
      assert.equal(
        dev.simMod.isDevSimLevelAccessible(w.wingId, lvl.levelNumber, 'inspect-all'),
        true,
        `DEV sim must allow ${lvl.code}`
      );
    }
  }

  const inspectCompleted = dev.metaMod.buildDevPreviewChamberState('inspect-all-completed');
  assert.equal(inspectCompleted.sealsEarnedCount, 5);
  assert.equal(inspectCompleted.convergenceHall.unlockStatus, 'completed');
  assert.equal(inspectCompleted.finalChamber.unlockStatus, 'completed');
  for (const w of inspectCompleted.wings) {
    assert.equal(w.unlockStatus, 'completed');
    assert.equal(w.sealEarned, true);
    for (const lvl of w.levels) {
      assert.equal(lvl.unlockStatus, 'completed', `inspect-all-completed should mark ${lvl.code} completed`);
      assert.equal(
        dev.simMod.isDevSimLevelAccessible(w.wingId, lvl.levelNumber, 'inspect-all-completed'),
        true
      );
    }
  }

  console.log('✓ DEV=true verified: all 5 Wings, all 29 levels, Convergence Hall, Final Chamber, and all 6 preview states.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
