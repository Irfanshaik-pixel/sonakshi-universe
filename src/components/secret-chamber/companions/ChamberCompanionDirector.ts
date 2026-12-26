import type { PetId } from '../../pets/petTypes';
import { resolveClipForBehavior } from './ChamberCompanionAnimations';
import type {
  ChamberCompanionBehavior,
  ChamberCompanionMood,
  ChamberCompanionSceneContext,
  ChamberSceneZone,
  CompanionActorState,
  CompanionSceneAnchor,
  CompanionSocialExchange,
} from './ChamberCompanionTypes';

/**
 * Curated resting & observation hotspots along each viewpoint's foreground stone plinth / floor track.
 * Coordinates keep Zara and Ash safely anchored below/beside interactive mechanisms & hotspots
 * so puzzle controls, clues, and text are never obstructed on desktop or 375px mobile.
 */
export const SCENE_ANCHORS_BY_ZONE: Record<ChamberSceneZone, CompanionSceneAnchor[]> = {
  threshold: [],
  atrium: [
    { id: 'at-velvet-left', label: 'Lower Basalt Steps', xPct: 16, yOffsetPx: 2, preferredBehavior: 'looking' },
    { id: 'at-compass-edge', label: 'Compass Rose Border', xPct: 36, yOffsetPx: 0, preferredBehavior: 'investigating' },
    { id: 'at-seal-steps', label: 'Seal Pedestal Steps', xPct: 64, yOffsetPx: 4, preferredBehavior: 'looking' },
    { id: 'at-hearth-right', label: 'Eastern Pillar Alcove', xPct: 82, yOffsetPx: 2, preferredBehavior: 'resting' },
  ],
  'wing-entrance': [
    { id: 'we-arch-left', label: 'Archway Ledge', xPct: 18, yOffsetPx: 2, preferredBehavior: 'investigating' },
    { id: 'we-lantern-post', label: 'Braided Brass Post', xPct: 48, yOffsetPx: 0, preferredBehavior: 'looking' },
    { id: 'we-medallion-step', label: 'Medallion Step', xPct: 78, yOffsetPx: 3, preferredBehavior: 'resting' },
  ],
  'wing-trial': [
    { id: 'wt-left-ledge', label: 'Study Corner Plinth', xPct: 14, yOffsetPx: 2, preferredBehavior: 'looking' },
    { id: 'wt-edge-desk', label: 'Foreground Stone Step', xPct: 34, yOffsetPx: 0, preferredBehavior: 'investigating' },
    { id: 'wt-right-cushion', label: 'Quiet Observation Alcove', xPct: 84, yOffsetPx: 2, preferredBehavior: 'resting' },
  ],
};

function clampXPct(x: number): number {
  return Math.max(12, Math.min(88, x));
}

export function createInitialActorStates(now = Date.now()): Record<PetId, CompanionActorState> {
  const zaraClip = resolveClipForBehavior('zara', 'looking');
  const ashClip = resolveClipForBehavior('ash', 'sitting');

  return {
    zara: {
      petId: 'zara',
      behavior: 'looking',
      clip: zaraClip.clipName,
      mood: 'curious',
      xPct: 24,
      targetXPct: 24,
      yOffsetPx: 0,
      facing: 'right',
      energy: 78,
      curiosity: 86,
      comfort: 82,
      trustLevel: 1,
      nextDecisionAt: now + 3400,
      cooldownUntil: 0,
      behaviorStartedAt: now,
      behaviorDurationMs: 4200,
      slowBlinkPulse: false,
      isQuietRest: false,
      activeAnchorId: 'at-velvet-left',
    },
    ash: {
      petId: 'ash',
      behavior: 'sitting',
      clip: ashClip.clipName,
      mood: 'observant',
      xPct: 78,
      targetXPct: 78,
      yOffsetPx: 2,
      facing: 'left',
      energy: 54,
      curiosity: 62,
      comfort: 88,
      trustLevel: 1,
      nextDecisionAt: now + 5100, // Deliberately staggered vs Zara!
      cooldownUntil: 0,
      behaviorStartedAt: now,
      behaviorDurationMs: 6500,
      slowBlinkPulse: false,
      isQuietRest: false,
      activeAnchorId: 'at-hearth-right',
    },
  };
}

export function startAtriumArrivalWalk(
  actors: Record<PetId, CompanionActorState>,
  now = Date.now()
): Record<PetId, CompanionActorState> {
  return {
    zara: applyBehaviorToActor(
      { ...actors.zara, xPct: 12 },
      'walking',
      now,
      2100,
      {
        targetXPct: 36,
        yOffsetPx: 0,
        facing: 'right',
        anchorId: 'at-compass-edge',
        isQuietRest: false,
      }
    ),
    ash: applyBehaviorToActor(
      { ...actors.ash, xPct: 86 },
      'walking',
      now,
      2400,
      {
        targetXPct: 78,
        yOffsetPx: 2,
        facing: 'left',
        anchorId: 'at-hearth-right',
        preferVariantClip: true,
        isQuietRest: false,
      }
    ),
  };
}

export function createEmptySocialExchange(): CompanionSocialExchange {
  return {
    active: false,
    kind: null,
    initiator: 'zara',
    startedAt: 0,
    endsAt: 0,
    meetingXPct: 50,
  };
}

function chooseMoodForCat(petId: PetId, behavior: ChamberCompanionBehavior): ChamberCompanionMood {
  if (behavior === 'sleeping' || behavior === 'resting') {
    return petId === 'zara' ? 'affectionate' : 'calm';
  }
  if (behavior === 'playing' || behavior === 'hide_peek') {
    return petId === 'zara' ? 'mischievous' : 'playful';
  }
  if (behavior === 'slow_blinking' || behavior === 'head_rub' || behavior === 'cuddling') {
    return 'affectionate';
  }
  if (behavior === 'celebrating') {
    return petId === 'zara' ? 'energetic' : 'protective';
  }
  if (behavior === 'surprised') {
    return petId === 'zara' ? 'dramatic' : 'observant';
  }
  if (behavior === 'investigating' || behavior === 'looking') {
    return petId === 'zara' ? 'curious' : 'thoughtful';
  }
  return petId === 'zara' ? 'playful' : 'observant';
}

export function applyBehaviorToActor(
  actor: CompanionActorState,
  behavior: ChamberCompanionBehavior,
  now: number,
  durationMs: number,
  opts?: {
    targetXPct?: number;
    yOffsetPx?: number;
    facing?: 'left' | 'right';
    preferVariantClip?: boolean;
    anchorId?: string;
    isQuietRest?: boolean;
  }
): CompanionActorState {
  const nextTarget = opts?.targetXPct !== undefined ? clampXPct(opts.targetXPct) : actor.targetXPct;
  const resolved = resolveClipForBehavior(actor.petId, behavior, Boolean(opts?.preferVariantClip));
  const autoFacing: 'left' | 'right' =
    opts?.facing ??
    (Math.abs(nextTarget - actor.xPct) > 1.5
      ? nextTarget >= actor.xPct
        ? 'right'
        : 'left'
      : actor.facing);

  return {
    ...actor,
    behavior,
    clip: resolved.clipName,
    mood: chooseMoodForCat(actor.petId, behavior),
    xPct: nextTarget,
    targetXPct: nextTarget,
    yOffsetPx: opts?.yOffsetPx ?? actor.yOffsetPx,
    facing: autoFacing,
    behaviorStartedAt: now,
    behaviorDurationMs: durationMs,
    nextDecisionAt: now + durationMs,
    slowBlinkPulse: behavior === 'slow_blinking',
    isQuietRest: opts?.isQuietRest ?? (behavior === 'sleeping' || behavior === 'resting'),
    activeAnchorId: opts?.anchorId ?? actor.activeAnchorId,
  };
}

/**
 * Independent autonomous behavior step for a single cat.
 * Each cat maintains separate timing, mood weights, rest probability, and spatial targets.
 */
export function stepSingleCatAutonomousBehavior(
  actor: CompanionActorState,
  otherActor: CompanionActorState,
  scene: ChamberCompanionSceneContext,
  now: number
): CompanionActorState {
  if (now < actor.nextDecisionAt) {
    return actor;
  }

  // If cat just finished walking/approaching, settle neatly at its anchor
  if (actor.behavior === 'walking' || actor.behavior === 'approaching') {
    const anchors = SCENE_ANCHORS_BY_ZONE[scene.zone];
    const settledAnchor =
      anchors.find((a) => a.id === actor.activeAnchorId) ?? anchors[0];
    const settleBehavior: ChamberCompanionBehavior =
      actor.petId === 'zara'
        ? scene.isConcentrating
          ? 'looking'
          : settledAnchor.preferredBehavior
        : scene.isConcentrating
          ? 'resting'
          : 'sitting';

    return applyBehaviorToActor(
      { ...actor, xPct: actor.targetXPct },
      settleBehavior,
      now,
      4600 + Math.round(Math.random() * 2800),
      {
        targetXPct: actor.targetXPct,
        yOffsetPx: settledAnchor.yOffsetPx,
        isQuietRest: settleBehavior === 'resting' || settleBehavior === 'sleeping',
      }
    );
  }

  // Energy recovery during sleep/rest
  const energyDelta =
    actor.behavior === 'sleeping' || actor.behavior === 'resting'
      ? +14
      : actor.behavior === 'playing'
        ? -12
        : -3;
  const nextEnergy = Math.max(15, Math.min(100, actor.energy + energyDelta));

  const anchors = SCENE_ANCHORS_BY_ZONE[scene.zone];
  // Avoid picking the exact spot the other cat already occupies
  const freeAnchors = anchors.filter((a) => Math.abs(a.xPct - otherActor.xPct) > 10);
  const candidateAnchors = freeAnchors.length > 0 ? freeAnchors : anchors;

  // Low energy -> natural nap or sphinx rest
  if (nextEnergy < 34) {
    const restBehavior: ChamberCompanionBehavior =
      actor.petId === 'ash' || Math.random() < 0.65 ? 'sleeping' : 'resting';
    return applyBehaviorToActor(
      { ...actor, energy: nextEnergy },
      restBehavior,
      now,
      7800 + Math.round(Math.random() * 3800),
      { isQuietRest: true, preferVariantClip: actor.petId === 'zara' && Math.random() < 0.4 }
    );
  }

  // Concentration hush mode during active trial work: stay peaceful & low-distraction
  if (scene.isConcentrating) {
    const calmChoices: ChamberCompanionBehavior[] =
      actor.petId === 'zara'
        ? ['looking', 'sitting', 'resting', 'slow_blinking', 'grooming']
        : ['resting', 'sleeping', 'sitting', 'slow_blinking'];
    const picked = calmChoices[Math.floor(Math.random() * calmChoices.length)];
    return applyBehaviorToActor(
      { ...actor, energy: nextEnergy },
      picked,
      now,
      6200 + Math.round(Math.random() * 3500),
      { isQuietRest: true }
    );
  }

  // Choose next independent action biased by authentic Zara vs Ash temperament
  const roll = Math.random();
  if (roll < 0.34) {
    // Walk to a different room anchor
    const targetAnchor = candidateAnchors[Math.floor(Math.random() * candidateAnchors.length)];
    const dist = Math.abs(targetAnchor.xPct - actor.xPct);
    const walkMs = Math.max(1800, Math.round(dist * 38));
    return applyBehaviorToActor(
      { ...actor, energy: nextEnergy },
      'walking',
      now,
      walkMs,
      {
        targetXPct: targetAnchor.xPct,
        yOffsetPx: targetAnchor.yOffsetPx,
        anchorId: targetAnchor.id,
        preferVariantClip: actor.petId === 'ash',
        isQuietRest: false,
      }
    );
  }

  if (actor.petId === 'zara') {
    const zaraPool: ChamberCompanionBehavior[] = [
      'looking',
      'investigating',
      'playing',
      'grooming',
      'hide_peek',
      'slow_blinking',
      'resting',
    ];
    const picked = zaraPool[Math.floor(Math.random() * zaraPool.length)];
    return applyBehaviorToActor(
      { ...actor, energy: nextEnergy },
      picked,
      now,
      4200 + Math.round(Math.random() * 3200),
      { preferVariantClip: Math.random() < 0.45, isQuietRest: picked === 'resting' }
    );
  } else {
    const ashPool: ChamberCompanionBehavior[] = [
      'sitting',
      'resting',
      'grooming',
      'looking',
      'slow_blinking',
      'sleeping',
      'investigating',
    ];
    const picked = ashPool[Math.floor(Math.random() * ashPool.length)];
    return applyBehaviorToActor(
      { ...actor, energy: nextEnergy },
      picked,
      now,
      5400 + Math.round(Math.random() * 3800),
      { preferVariantClip: Math.random() < 0.35, isQuietRest: picked === 'resting' || picked === 'sleeping' }
    );
  }
}

/**
 * Initiates a coordinated two-cat exchange so Zara and Ash feel genuinely aware of each other.
 */
export function startTwoCatSocialExchange(
  zara: CompanionActorState,
  ash: CompanionActorState,
  kind: Exclude<CompanionSocialExchange['kind'], null>,
  now: number
): {
  zara: CompanionActorState;
  ash: CompanionActorState;
  exchange: CompanionSocialExchange;
} {
  const midX = Math.max(24, Math.min(76, Math.round((zara.xPct + ash.xPct) / 2)));
  const zaraSpot = clampXPct(midX - 7);
  const ashSpot = clampXPct(midX + 7);
  const durationMs = kind === 'cuddle_together' ? 8800 : 5400;

  let zBeh: ChamberCompanionBehavior = 'looking';
  let aBeh: ChamberCompanionBehavior = 'looking';
  let zVariant = false;
  let aVariant = false;

  switch (kind) {
    case 'nose_greet':
      zBeh = 'approaching';
      aBeh = 'approaching';
      zVariant = true;
      aVariant = true;
      break;
    case 'head_rub':
      zBeh = 'head_rub';
      aBeh = 'head_rub';
      break;
    case 'groom_partner':
      zBeh = 'grooming_partner';
      aBeh = 'slow_blinking';
      break;
    case 'play_wrestle':
      zBeh = 'playing';
      aBeh = 'playing';
      zVariant = true; // uses swat_lunge / wrestle
      aVariant = true;
      break;
    case 'cuddle_together':
      zBeh = 'cuddling';
      aBeh = 'cuddling';
      break;
    case 'slow_blink_exchange':
      zBeh = 'slow_blinking';
      aBeh = 'slow_blinking';
      break;
  }

  const nextZara = applyBehaviorToActor(zara, zBeh, now, durationMs, {
    targetXPct: zaraSpot,
    facing: 'right',
    preferVariantClip: zVariant,
    isQuietRest: kind === 'cuddle_together' || kind === 'slow_blink_exchange',
  });
  const nextAsh = applyBehaviorToActor(ash, aBeh, now, durationMs, {
    targetXPct: ashSpot,
    facing: 'left',
    preferVariantClip: aVariant,
    isQuietRest: kind === 'cuddle_together' || kind === 'slow_blink_exchange',
  });

  return {
    zara: nextZara,
    ash: nextAsh,
    exchange: {
      active: true,
      kind,
      initiator: kind === 'groom_partner' ? 'zara' : 'ash',
      startedAt: now,
      endsAt: now + durationMs,
      meetingXPct: midX,
    },
  };
}
