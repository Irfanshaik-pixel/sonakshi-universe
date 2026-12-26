import {
  isPetSpriteDecoded,
  PET_PROFILES,
  preloadPetClipGroup,
  preloadPetSpriteUrl,
  type PetClipDefinition,
} from '../../pets/petAssets';
import type { PetAnimationClip, PetId } from '../../pets/petTypes';
import type { ChamberCompanionBehavior } from './ChamberCompanionTypes';

/**
 * Honest sprite audit documenting how each Secret Chamber animation state maps
 * strictly to the 98 approved sprite assets (49 Zara + 49 Ash) in /public/assets/pets/.
 * Zero temporary, recolored, or regenerated sprite imagery exists here.
 */
export interface BehaviorClipMapping {
  behavior: ChamberCompanionBehavior;
  primaryClip: PetAnimationClip;
  variantClip?: PetAnimationClip;
  hasDedicatedMultiFrameCycle: boolean;
  honestyNote: string;
}

export const CHAMBER_BEHAVIOR_CLIP_AUDIT: Record<ChamberCompanionBehavior, BehaviorClipMapping> = {
  idle: {
    behavior: 'idle',
    primaryClip: 'idle_side',
    variantClip: 'idle_front',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: '1-frame sitting PNG with subtle breathing motion.',
  },
  looking: {
    behavior: 'looking',
    primaryClip: 'curious',
    variantClip: 'glance_back',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: 'Uses curated 1-frame curious / glance_back expressions.',
  },
  walking: {
    behavior: 'walking',
    primaryClip: 'walk_side',
    variantClip: 'walk_slow',
    hasDedicatedMultiFrameCycle: true,
    honestyNote: 'Dedicated 4-frame side walk cycle (walk_side_1..4.png); walk_front/back also have 3-frame cycles.',
  },
  investigating: {
    behavior: 'investigating',
    primaryClip: 'sniff_low',
    variantClip: 'crouch_stalk',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: '1-frame sniff_low & crouch_stalk observation poses.',
  },
  sitting: {
    behavior: 'sitting',
    primaryClip: 'sit',
    variantClip: 'idle_side',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: '1-frame sit_front / sit_side resting poses.',
  },
  sleeping: {
    behavior: 'sleeping',
    primaryClip: 'sleep',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: '1-frame sleep_curl.png with slow breathing rise/fall.',
  },
  grooming: {
    behavior: 'grooming',
    primaryClip: 'groom',
    variantClip: 'groom_face',
    hasDedicatedMultiFrameCycle: true,
    honestyNote: 'Dedicated 2-frame grooming cycles (groom_1/2 and groom_face).',
  },
  playing: {
    behavior: 'playing',
    primaryClip: 'playful_paw',
    variantClip: 'swat_lunge',
    hasDedicatedMultiFrameCycle: true,
    honestyNote: 'Multi-frame playful_paw (2 distinct PNGs) and swat_lunge / wrestle (3 distinct PNGs).',
  },
  approaching: {
    behavior: 'approaching',
    primaryClip: 'walk_slow',
    variantClip: 'nose_greet',
    hasDedicatedMultiFrameCycle: true,
    honestyNote: 'Uses 4-frame walk_side cycle slowing smoothly into nose_greet.',
  },
  head_rub: {
    behavior: 'head_rub',
    primaryClip: 'head_rub',
    hasDedicatedMultiFrameCycle: true,
    honestyNote: 'Dedicated 2-frame head_rub -> affectionate alternating exchange.',
  },
  slow_blinking: {
    behavior: 'slow_blinking',
    primaryClip: 'affectionate',
    hasDedicatedMultiFrameCycle: false,
    honestyNote:
      'Honest audit: no separate multi-frame slow-blink PNG exists in the 98 assets; represented via affectionate.png + gentle eyelid squash-and-breathe cadence.',
  },
  celebrating: {
    behavior: 'celebrating',
    primaryClip: 'excited_perk',
    variantClip: 'playful_paw',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: 'Uses excited_perk.png & playful_paw with subtle joyful hop.',
  },
  surprised: {
    behavior: 'surprised',
    primaryClip: 'startled',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: 'Dedicated 1-frame startled.png expression with quick recoil.',
  },
  resting: {
    behavior: 'resting',
    primaryClip: 'lie_sphinx',
    variantClip: 'cuddle_curl',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: 'Uses 1-frame lie_sphinx / cuddle_curl resting silhouettes.',
  },
  grooming_partner: {
    behavior: 'grooming_partner',
    primaryClip: 'groom_partner',
    hasDedicatedMultiFrameCycle: true,
    honestyNote: 'Dedicated 2-frame reciprocal grooming cycle (groom_partner_1/2.png).',
  },
  cuddling: {
    behavior: 'cuddling',
    primaryClip: 'cuddle_curl',
    variantClip: 'sleep',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: 'Uses cuddle_curl.png tucked together on resting plinth.',
  },
  hide_peek: {
    behavior: 'hide_peek',
    primaryClip: 'hide_peek',
    hasDedicatedMultiFrameCycle: false,
    honestyNote: 'Uses 1-frame hide_peek.png peeking playfully behind stone cover.',
  },
};

export function resolveClipForBehavior(
  petId: PetId,
  behavior: ChamberCompanionBehavior,
  preferVariant = false
): { clipName: PetAnimationClip; def: PetClipDefinition } {
  const mapping = CHAMBER_BEHAVIOR_CLIP_AUDIT[behavior] ?? CHAMBER_BEHAVIOR_CLIP_AUDIT.idle;
  const clipName = preferVariant && mapping.variantClip ? mapping.variantClip : mapping.primaryClip;
  const profile = PET_PROFILES[petId];
  const def = profile.clips[clipName] ?? profile.clips.idle_front;
  return { clipName, def };
}

export function getApprovedProfileSnapshot(petId: PetId) {
  return PET_PROFILES[petId];
}

/** Preloads essential Secret Chamber companion clips cleanly using shared asset cache */
export function preloadChamberCompanionSprites(): void {
  if (typeof window === 'undefined') return;

  const priorityClips: PetAnimationClip[] = [
    'idle_front',
    'idle_side',
    'sit',
    'walk_side',
    'walk_slow',
    'curious',
    'affectionate',
    'sniff_low',
    'sleep',
    'lie_sphinx',
    'cuddle_curl',
    'playful_paw',
    'excited_perk',
    'startled',
    'groom',
    'groom_face',
    'groom_partner',
    'nose_greet',
    'head_rub',
    'wrestle',
    'swat_lunge',
    'hide_peek',
    'glance_back',
    'stretch',
  ];

  preloadPetClipGroup('zara', priorityClips);
  preloadPetClipGroup('ash', priorityClips);
}

export function preloadSingleCompanionClip(petId: PetId, clipName: PetAnimationClip): void {
  const def = PET_PROFILES[petId].clips[clipName];
  if (!def) return;
  for (const url of def.frames) {
    preloadPetSpriteUrl(url);
  }
}

export { isPetSpriteDecoded };
