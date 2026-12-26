import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PET_PROFILES } from '../../../src/components/pets/petAssets.ts';
import {
  CHAMBER_BEHAVIOR_CLIP_AUDIT,
  resolveClipForBehavior,
} from '../../../src/components/secret-chamber/companions/ChamberCompanionAnimations.ts';
import {
  CHAMBER_DIALOGUE_REGISTRY,
  pickAntiRepeatChamberLine,
  type AntiRepeatHistory,
} from '../../../src/components/secret-chamber/companions/chamberPetDialogue.ts';
import {
  createInitialActorStates,
  startTwoCatSocialExchange,
  stepSingleCatAutonomousBehavior,
} from '../../../src/components/secret-chamber/companions/ChamberCompanionDirector.ts';
import {
  buildCompanionThreeTierHint,
  HINT_TIER_LABELS,
  interactWithCompanion,
} from '../../../src/components/secret-chamber/companions/ChamberCompanionInteractions.ts';
import type { ChamberDialogueEvent } from '../../../src/components/secret-chamber/companions/ChamberCompanionTypes.ts';
import { getTrialByWingAndLevel } from '../../../shared/chamber/trialCatalog.ts';
import { saveChamberCompanionState } from '../service.ts';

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
  await runTest('All 98 approved sprite assets (49 Zara + 49 Ash) exist on disk and match PET_PROFILES', () => {
    const countPngs = (dir: string): string[] => {
      const results: string[] = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) results.push(...countPngs(full));
        else if (entry.name.endsWith('.png')) results.push(full);
      }
      return results;
    };

    const zaraFiles = countPngs(path.resolve(process.cwd(), 'public/assets/pets/zara'));
    const ashFiles = countPngs(path.resolve(process.cwd(), 'public/assets/pets/ash'));
    assert.equal(zaraFiles.length, 49, 'Zara must have 49 approved sprites');
    assert.equal(ashFiles.length, 49, 'Ash must have 49 approved sprites');

    for (const petId of ['zara', 'ash'] as const) {
      const profile = PET_PROFILES[petId];
      for (const [clipName, def] of Object.entries(profile.clips)) {
        assert.ok(def.frames.length >= 1, `${petId}.${clipName} missing frames`);
        for (const relUrl of def.frames) {
          assert.ok(
            relUrl.startsWith(`/assets/pets/${petId}/`),
            `${petId}.${clipName} must reference own sprite tree, got ${relUrl}`
          );
          const diskPath = path.resolve(process.cwd(), 'public', relUrl.slice(1));
          assert.ok(fs.existsSync(diskPath), `Missing sprite on disk: ${diskPath}`);
        }
      }
    }
  });

  await runTest('Obsolete chamber ZaraCharacter, ZaraDialogue, and ZARA_DIALOGUE_POOL are cleanly retired', () => {
    assert.equal(
      fs.existsSync(path.resolve(process.cwd(), 'src/components/secret-chamber/ZaraCharacter.tsx')),
      false
    );
    assert.equal(
      fs.existsSync(path.resolve(process.cwd(), 'src/components/secret-chamber/ZaraDialogue.tsx')),
      false
    );

    const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
    assert.equal(appSrc.includes('ZaraCharacter'), false);
    assert.ok(appSrc.includes('ChamberCompanionProvider'));

    const levelsDataSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/data/secretChamberLevels.ts'),
      'utf8'
    );
    assert.equal(levelsDataSrc.includes('ZARA_DIALOGUE_POOL'), false);

    const pmSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/secret-chamber/ProgressManager.tsx'),
      'utf8'
    );
    assert.equal(pmSrc.includes('ZARA_STORAGE_KEY'), false);
    assert.equal(pmSrc.includes('ZARA_DIALOGUE_POOL'), false);
  });

  await runTest('Companion animation clip mapping is strictly honest about single-frame vs multi-frame clips', () => {
    assert.equal(CHAMBER_BEHAVIOR_CLIP_AUDIT.walking.hasDedicatedMultiFrameCycle, true);
    assert.equal(CHAMBER_BEHAVIOR_CLIP_AUDIT.grooming_partner.hasDedicatedMultiFrameCycle, true);
    assert.equal(CHAMBER_BEHAVIOR_CLIP_AUDIT.head_rub.hasDedicatedMultiFrameCycle, true);
    assert.equal(CHAMBER_BEHAVIOR_CLIP_AUDIT.slow_blinking.hasDedicatedMultiFrameCycle, false);
    assert.ok(
      CHAMBER_BEHAVIOR_CLIP_AUDIT.slow_blinking.honestyNote.toLowerCase().includes('affectionate.png')
    );

    const walkZ = resolveClipForBehavior('zara', 'walking');
    assert.equal(walkZ.def.frames.length, 4);
    const partnerA = resolveClipForBehavior('ash', 'grooming_partner');
    assert.equal(partnerA.def.frames.length, 2);
  });

  await runTest('Independent Secret Chamber Companion system never imports PetWorldContext or PetDialogueManager', () => {
    const companionDir = path.resolve(process.cwd(), 'src/components/secret-chamber/companions');
    for (const file of fs.readdirSync(companionDir)) {
      if (!file.endsWith('.ts') && !file.endsWith('.tsx')) continue;
      const src = fs.readFileSync(path.join(companionDir, file), 'utf8');
      assert.equal(src.includes('PetWorldContext'), false, `${file} must stay isolated from PetWorldContext`);
      assert.equal(src.includes('PetDialogueManager'), false, `${file} must stay isolated from PetDialogueManager`);
      assert.equal(src.includes('localStorage'), false, `${file} must never use localStorage`);
      assert.equal(src.includes('indexedDB'), false, `${file} must never use indexedDB`);
      assert.equal(src.includes('ZaraCharacter'), false, `${file} must never reference old ZaraCharacter`);
    }
  });

  await runTest('Zara & Ash directors run with independent timing, moods, quiet concentration, and social sequences', () => {
    const now = 100_000;
    const actors = createInitialActorStates(now);
    assert.notEqual(actors.zara.nextDecisionAt, actors.ash.nextDecisionAt);
    assert.notEqual(actors.zara.mood, actors.ash.mood);

    // Trigger independent decision tick for Zara only when now reaches Zara timer before Ash timer
    const zaraTickOnlyTime = actors.zara.nextDecisionAt + 10;
    assert.ok(zaraTickOnlyTime < actors.ash.nextDecisionAt);

    const hushScene = {
      zone: 'wing-trial' as const,
      wingFiveUnlocked: false,
      isConcentrating: true,
      quietMode: false,
      companionsVisible: true,
    };

    const nextZ = stepSingleCatAutonomousBehavior(actors.zara, actors.ash, hushScene, zaraTickOnlyTime);
    const nextA = stepSingleCatAutonomousBehavior(actors.ash, actors.zara, hushScene, zaraTickOnlyTime);
    assert.notEqual(nextZ, actors.zara, 'Zara should advance independently on her timer');
    assert.equal(nextA, actors.ash, 'Ash should still wait on his separate timer');
    assert.equal(nextZ.isQuietRest, true, 'Hush mode keeps autonomous step peaceful');

    // Coordinated two-cat social exchange
    const exchangeResult = startTwoCatSocialExchange(actors.zara, actors.ash, 'groom_partner', now + 500);
    assert.equal(exchangeResult.exchange.active, true);
    assert.equal(exchangeResult.zara.behavior, 'grooming_partner');
    assert.equal(exchangeResult.zara.facing, 'right');
    assert.equal(exchangeResult.ash.facing, 'left');
    assert.ok(Math.abs(exchangeResult.zara.xPct - exchangeResult.ash.xPct) <= 20);
  });

  await runTest('Dialogue registry covers all 14 core chamber events + interactions with anti-repeat & natural Mom/Dad phrasing', () => {
    const requiredEvents: ChamberDialogueEvent[] = [
      'threshold_enter',
      'atrium_enter',
      'wing_enter',
      'object_inspect',
      'puzzle_begin',
      'incorrect_attempt',
      'clue_discovered',
      'hint_request',
      'puzzle_complete',
      'seal_earned',
      'wing5_unlock',
      'chronicle_enter',
      'resting_waiting',
      'companion_banter',
      'pet_tap',
      'pet_double_tap',
      'pet_stroke',
      'call_over',
    ];

    for (const petId of ['zara', 'ash'] as const) {
      for (const ev of requiredEvents) {
        const lines = CHAMBER_DIALOGUE_REGISTRY[petId][ev];
        assert.ok(Array.isArray(lines) && lines.length >= 1, `Missing lines for ${petId}.${ev}`);
      }
    }

    // Confirm Mom and Dad appear naturally in companion dialogue
    const allTexts = [
      ...Object.values(CHAMBER_DIALOGUE_REGISTRY.zara).flat(),
      ...Object.values(CHAMBER_DIALOGUE_REGISTRY.ash).flat(),
    ].map((d) => d.text);
    assert.ok(allTexts.some((t) => t.includes('Mom')));
    assert.ok(allTexts.some((t) => t.includes('Dad')));

    // Confirm anti-repeat cycles cleanly across full multi-line bank
    const hist: AntiRepeatHistory = { zara: [], ash: [] };
    const seen = new Set<string>();
    const bankSize = CHAMBER_DIALOGUE_REGISTRY.zara.threshold_enter.length;
    for (let i = 0; i < bankSize; i++) {
      const picked = pickAntiRepeatChamberLine('zara', 'threshold_enter', hist);
      assert.equal(seen.has(picked.id), false, `Repeated ${picked.id} before exhausting bank`);
      seen.add(picked.id);
    }

    // Direct interaction updates trust & triggers response
    const initial = createInitialActorStates(50_000);
    const interacted = interactWithCompanion(
      'stroke',
      initial.ash,
      { zone: 'atrium', wingFiveUnlocked: false, isConcentrating: false, quietMode: false, companionsVisible: true },
      hist,
      51_000
    );
    assert.equal(interacted.nextActor.trustLevel, 2);
    assert.ok(interacted.bubble && interacted.bubble.text.length > 0);
  });

  await runTest('Three-tier hints format cleanly for published Wing I–III and refuse inventing personal facts for Wing IV/V', () => {
    assert.deepEqual(HINT_TIER_LABELS, {
      1: 'Subtle Nudge',
      2: 'Mechanism Clue',
      3: 'Directional Breakdown',
    });

    const w1 = getTrialByWingAndLevel(1, 1)!;
    const t1 = buildCompanionThreeTierHint(w1, 1);
    const t2 = buildCompanionThreeTierHint(w1, 2);
    const t3 = buildCompanionThreeTierHint(w1, 3);
    assert.equal(t1.tierTitle, 'Subtle Nudge');
    assert.equal(t2.tierTitle, 'Mechanism Clue');
    assert.equal(t3.tierTitle, 'Directional Breakdown');
    assert.equal(t1.hintText, w1.hints[0]);

    const w4 = getTrialByWingAndLevel(4, 1)!;
    assert.equal(w4.mechanic, 'irfan-exam');
    assert.deepEqual(w4.hints, ['', '', '']);

    const w5 = getTrialByWingAndLevel(5, 1)!;
    const w5Hint = buildCompanionThreeTierHint(w5, 1);
    assert.ok(w5Hint.hintText.includes('Irfan'));
  });

  await runTest('Backend companion persistence fails closed cleanly when DATABASE_URL is absent & renderer supports reduced motion', async () => {
    await assert.rejects(
      () =>
        saveChamberCompanionState('visitor-test', {
          zaraTrustLevel: 2,
          ashTrustLevel: 2,
          lastDialogueCue: 'Atrium greeting',
        }),
      /PostgreSQL is not configured/i
    );

    const rendererSrc = fs.readFileSync(
      path.resolve(
        process.cwd(),
        'src/components/secret-chamber/companions/ChamberCompanionRenderer.tsx'
      ),
      'utf8'
    );
    assert.ok(rendererSrc.includes('useReducedMotion'));
    assert.ok(rendererSrc.includes('min-w-[48px] min-h-[48px]'));

    const atriumSrc = fs.readFileSync(
      path.resolve(
        process.cwd(),
        'src/components/secret-chamber/atrium/CompanionSanctuaryAlcove.tsx'
      ),
      'utf8'
    );
    assert.ok(atriumSrc.includes('data-companion-anchor="atrium-sanctuary"'));
  });

  console.log(`\nAll ${passed} Phase 5 Zara & Ash Secret Chamber Companion tests passed!`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
