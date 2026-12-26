import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { buildUnconfiguredChamberState } from '../service.ts';
import type { ChamberServerState, WingId } from '../../../src/data/chamberStructure.ts';
import {
  canEnterWingPortal,
  contentReadinessLabel,
  shouldTriggerWingFiveCinematic,
  unlockStatusLabel,
  WING_ATRIUM_VISUALS,
} from '../../../src/data/chamberAtriumMeta.ts';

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

function makeSimulatedConnectedState(opts: {
  earnedFirstFour: number;
  fifthEarned?: boolean;
  fifthCinematicSeen?: boolean;
}): ChamberServerState {
  const base = buildUnconfiguredChamberState('connected-sim');
  const wings = base.wings.map((w) => {
    if (w.wingId <= 4) {
      const earned = w.wingId <= opts.earnedFirstFour;
      return {
        ...w,
        unlockStatus: earned ? ('completed' as const) : ('available' as const),
        sealEarned: earned,
        completedLevelsCount: earned ? w.levelCount : 0,
      };
    }
    const wing5Unlocked = opts.earnedFirstFour === 4;
    const fifthDone = Boolean(opts.fifthEarned) && wing5Unlocked;
    return {
      ...w,
      unlockStatus: fifthDone
        ? ('completed' as const)
        : wing5Unlocked
          ? ('available' as const)
          : ('locked' as const),
      sealEarned: fifthDone,
      cinematicSeen: Boolean(opts.fifthCinematicSeen),
      completedLevelsCount: fifthDone ? w.levelCount : 0,
    };
  });

  const totalSeals = wings.filter((w) => w.sealEarned).length;

  return {
    ...base,
    backendConfigured: true,
    backendConnected: true,
    profileInitialized: true,
    sealsEarnedCount: totalSeals,
    agreement: { ...base.agreement, accepted: true },
    wings,
    convergenceHall: {
      ...base.convergenceHall,
      unlockStatus: totalSeals === 5 ? 'available' : 'locked',
    },
    finalChamber: {
      ...base.finalChamber,
      unlockStatus: 'locked',
    },
  };
}

runTest('Atrium visuals map all 5 Wing portals with distinct map coordinates', () => {
  const wingIds: WingId[] = [1, 2, 3, 4, 5];
  const coords = new Set<string>();
  for (const id of wingIds) {
    const vis = WING_ATRIUM_VISUALS[id];
    assert.ok(vis);
    const key = `${vis.mapCoord.x},${vis.mapCoord.y}`;
    assert.equal(coords.has(key), false, `Duplicate coordinate on Wing ${id}`);
    coords.add(key);
  }
});

runTest('Without DATABASE_URL all 5 Wing portals, Convergence Hall, and Final Chamber fail closed', () => {
  const state = buildUnconfiguredChamberState('No DB');
  assert.equal(state.backendConfigured, false);
  assert.equal(state.backendConnected, false);
  assert.deepEqual(state.levelDistribution, [7, 5, 5, 5, 7]);
  assert.equal(state.totalMainLevels, 29);
  assert.equal(state.convergenceHall.unlockStatus, 'locked');
  assert.equal(state.finalChamber.unlockStatus, 'locked');
  for (const w of state.wings) {
    assert.equal(canEnterWingPortal(w), false);
  }
  assert.equal(shouldTriggerWingFiveCinematic(state), false);
});

runTest('Wings I–IV open after agreement while Wing V stays locked through 3 seals', () => {
  const state = makeSimulatedConnectedState({ earnedFirstFour: 3 });
  for (const id of [1, 2, 3, 4] as WingId[]) {
    const w = state.wings.find((x) => x.wingId === id)!;
    assert.equal(canEnterWingPortal(w), true);
  }
  const wing5 = state.wings.find((x) => x.wingId === 5)!;
  assert.equal(wing5.unlockStatus, 'locked');
  assert.equal(canEnterWingPortal(wing5), false);
  assert.equal(shouldTriggerWingFiveCinematic(state), false);
  assert.equal(state.convergenceHall.unlockStatus, 'locked');
  assert.equal(state.finalChamber.unlockStatus, 'locked');
});

runTest('Wing IV stays accessible and published with the five Irfan Trials chapters', () => {
  const state = makeSimulatedConnectedState({ earnedFirstFour: 0 });
  const wing4 = state.wings.find((w) => w.wingId === 4)!;
  assert.equal(canEnterWingPortal(wing4), true);
  assert.equal(wing4.unlockStatus, 'available');
  assert.equal(wing4.contentReadiness, 'published');
  assert.equal(unlockStatusLabel(wing4.unlockStatus), 'Available');
  assert.equal(contentReadinessLabel(wing4.contentReadiness), 'Trials Published');
});

runTest('Wing V cinematic triggers only at 4 seals before seen, and Convergence unlocks only at 5 seals', () => {
  const atFourUnseen = makeSimulatedConnectedState({
    earnedFirstFour: 4,
    fifthCinematicSeen: false,
  });
  assert.equal(canEnterWingPortal(atFourUnseen.wings[4]), true);
  assert.equal(shouldTriggerWingFiveCinematic(atFourUnseen), true);
  assert.equal(atFourUnseen.convergenceHall.unlockStatus, 'locked');

  const atFourSeen = makeSimulatedConnectedState({
    earnedFirstFour: 4,
    fifthCinematicSeen: true,
  });
  assert.equal(shouldTriggerWingFiveCinematic(atFourSeen), false);

  const atFive = makeSimulatedConnectedState({
    earnedFirstFour: 4,
    fifthEarned: true,
    fifthCinematicSeen: true,
  });
  assert.equal(atFive.sealsEarnedCount, 5);
  assert.equal(atFive.convergenceHall.unlockStatus, 'available');
  assert.equal(atFive.finalChamber.unlockStatus, 'locked');
});

runTest('Phase 2 Atrium files contain zero temporary cat components or legacy Zara references', () => {
  const atriumFiles = [
    'src/components/secret-chamber/ChamberHub.tsx',
    'src/components/secret-chamber/atrium/AtriumArchitectureScene.tsx',
    'src/components/secret-chamber/atrium/ChamberFloorMap.tsx',
    'src/components/secret-chamber/atrium/SealPedestalTracker.tsx',
    'src/components/secret-chamber/atrium/WingFiveUnlockCinematic.tsx',
    'src/components/secret-chamber/atrium/CompanionSanctuaryAlcove.tsx',
    'src/components/secret-chamber/atrium/WingEntranceView.tsx',
  ];
  for (const rel of atriumFiles) {
    const content = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.equal(content.includes('ZaraCharacter'), false, `${rel} must not import ZaraCharacter`);
    assert.equal(content.includes('localStorage'), false, `${rel} must not use localStorage`);
    assert.equal(content.includes('indexedDB'), false, `${rel} must not use indexedDB`);
  }
});

runTest('Phase 2 Atrium components support 375px mobile controls and reduced-motion preferences', () => {
  const floorMap = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/secret-chamber/atrium/ChamberFloorMap.tsx'),
    'utf8',
  );
  assert.ok(floorMap.includes('sm:hidden'), 'ChamberFloorMap must expose <640px touch node selector');
  assert.ok(floorMap.includes('useReducedMotion'), 'ChamberFloorMap must respect reduced motion');

  const hub = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/secret-chamber/ChamberHub.tsx'),
    'utf8',
  );
  assert.ok(hub.includes('flex-wrap'), 'ChamberHub viewpoint nav must wrap cleanly at narrow widths');
  assert.ok(hub.includes('useReducedMotion'), 'ChamberHub must respect reduced motion');

  for (const rel of [
    'src/components/secret-chamber/atrium/AtriumArchitectureScene.tsx',
    'src/components/secret-chamber/atrium/SealPedestalTracker.tsx',
    'src/components/secret-chamber/atrium/WingFiveUnlockCinematic.tsx',
  ]) {
    const src = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
    assert.ok(src.includes('useReducedMotion'), `${rel} must respect useReducedMotion`);
  }
});

console.log(`\nAll ${passed} Phase 2 Secret Chamber tests passed!`);
