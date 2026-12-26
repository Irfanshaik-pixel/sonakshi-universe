import type { PetAnimationClip, PetId, PetSpeedTier } from './petTypes';

export interface PetClipDefinition {
  frames: string[];
  fps: number;
  loop: boolean;
  /** Reference linear speed (px/s) for velocity-coupled locomotion frame rates (0 = static cadence) */
  refSpeedPx: number;
  /** Gentle resting bob / breathing scale */
  breatheScale: number;
  strideBobPx: number;
  shadowScaleX: number;
  /** Whether horizontal mirroring applies when facing left */
  allowFlip: boolean;
}

export interface PetIdentityProfile {
  id: PetId;
  name: string;
  gender: 'female' | 'male';
  coatDescription: string;
  accentColor: string;
  bubbleBg: string;
  bubbleBorder: string;
  bubbleText: string;
  pawColor: string;
  /** Visual width baseline (Ash is slightly broader/fluffier Persian build) */
  baseWidthPx: number;
  /** Full realistic feline locomotion speed tiers (desktop CSS px/sec) */
  speeds: Record<PetSpeedTier, number>;
  /** Legacy shortcuts kept for compatibility */
  walkSpeed: number;
  runSpeed: number;
  /** Acceleration & deceleration in px/s^2 */
  accelPx: number;
  decelPx: number;
  clips: Record<PetAnimationClip, PetClipDefinition>;
}

function buildClipsForCat(cat: PetId): Record<PetAnimationClip, PetClipDefinition> {
  const isZara = cat === 'zara';
  const base = `/assets/pets/${cat}`;
  const s = isZara ? 1 : 1.06; // Ash's fluffier Persian shadow footprint

  return {
    idle_front: {
      frames: [`${base}/idle/sit_front.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: isZara ? 0.018 : 0.016,
      strideBobPx: 0,
      shadowScaleX: 0.82 * s,
      allowFlip: false,
    },
    idle_side: {
      frames: [`${base}/idle/sit_side.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: isZara ? 0.018 : 0.016,
      strideBobPx: 0,
      shadowScaleX: 0.86 * s,
      allowFlip: true,
    },
    sit: {
      frames: [`${base}/idle/sit_front.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.017,
      strideBobPx: 0,
      shadowScaleX: 0.82 * s,
      allowFlip: false,
    },
    walk_slow: {
      frames: [
        `${base}/walking/walk_side_1.png`,
        `${base}/walking/walk_side_2.png`,
        `${base}/walking/walk_side_3.png`,
        `${base}/walking/walk_side_4.png`,
      ],
      fps: isZara ? 5.2 : 4.6,
      loop: true,
      refSpeedPx: isZara ? 52 : 44,
      breatheScale: 0.008,
      strideBobPx: 1.4,
      shadowScaleX: 0.98 * s,
      allowFlip: true,
    },
    walk_side: {
      frames: [
        `${base}/walking/walk_side_1.png`,
        `${base}/walking/walk_side_2.png`,
        `${base}/walking/walk_side_3.png`,
        `${base}/walking/walk_side_4.png`,
      ],
      fps: isZara ? 8.0 : 6.8,
      loop: true,
      refSpeedPx: isZara ? 96 : 78,
      breatheScale: 0.008,
      strideBobPx: 2.2,
      shadowScaleX: 1.0 * s,
      allowFlip: true,
    },
    walk_front: {
      frames: [
        `${base}/walking/walk_front_1.png`,
        `${base}/walking/walk_front_2.png`,
        `${base}/walking/walk_front_3.png`,
        `${base}/walking/walk_front_2.png`,
      ],
      fps: isZara ? 7.0 : 6.0,
      loop: true,
      refSpeedPx: isZara ? 92 : 76,
      breatheScale: 0.01,
      strideBobPx: 1.8,
      shadowScaleX: 0.88 * s,
      allowFlip: false,
    },
    walk_back: {
      frames: [
        `${base}/walking/walk_back_1.png`,
        `${base}/walking/walk_back_2.png`,
        `${base}/walking/walk_back_3.png`,
        `${base}/walking/walk_back_2.png`,
      ],
      fps: isZara ? 7.0 : 6.0,
      loop: true,
      refSpeedPx: isZara ? 92 : 76,
      breatheScale: 0.01,
      strideBobPx: 1.8,
      shadowScaleX: 0.88 * s,
      allowFlip: false,
    },
    // Temporary Stage 1 faster walk cycle fallback (not a genuine feline trot —
    // uses continuous walk_side_1..4 frames at higher FPS to prevent walk/run frame popping
    // until dedicated ANIM-08 trot frames are created and visually verified).
    trot_side: {
      frames: [
        `${base}/walking/walk_side_1.png`,
        `${base}/walking/walk_side_2.png`,
        `${base}/walking/walk_side_3.png`,
        `${base}/walking/walk_side_4.png`,
      ],
      fps: isZara ? 11.2 : 9.6,
      loop: true,
      refSpeedPx: isZara ? 175 : 148,
      breatheScale: 0.01,
      strideBobPx: 3.2,
      shadowScaleX: 0.98 * s,
      allowFlip: true,
    },
    run_side: {
      frames: [
        `${base}/running/run_1.png`,
        `${base}/running/run_2.png`,
        `${base}/running/run_3.png`,
        `${base}/running/run_4.png`,
      ],
      fps: isZara ? 14.0 : 12.2,
      loop: true,
      refSpeedPx: isZara ? 330 : 275,
      breatheScale: 0.01,
      strideBobPx: 5.8,
      shadowScaleX: 0.92 * s,
      allowFlip: true,
    },
    crouch_stalk: {
      frames: [`${base}/jumping/crouch_stalk.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.012,
      strideBobPx: 0,
      shadowScaleX: 1.06 * s,
      allowFlip: true,
    },
    jump_takeoff: {
      frames: [`${base}/jumping/jump_takeoff.png`],
      fps: 1,
      loop: false,
      refSpeedPx: 0,
      breatheScale: 0,
      strideBobPx: 0,
      shadowScaleX: 0.78 * s,
      allowFlip: true,
    },
    jump_leap: {
      frames: [`${base}/jumping/jump_leap.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0,
      strideBobPx: 0,
      shadowScaleX: 0.72 * s,
      allowFlip: true,
    },
    jump_land: {
      frames: [`${base}/jumping/jump_land.png`],
      fps: 1,
      loop: false,
      refSpeedPx: 0,
      breatheScale: 0,
      strideBobPx: 0,
      shadowScaleX: 1.04 * s,
      allowFlip: true,
    },
    pounce: {
      frames: [`${base}/jumping/pounce_down.png`],
      fps: 1,
      loop: false,
      refSpeedPx: 0,
      breatheScale: 0,
      strideBobPx: 0,
      shadowScaleX: 0.86 * s,
      allowFlip: true,
    },
    brake_stop: {
      frames: [`${base}/jumping/brake_stop.png`],
      fps: 1,
      loop: false,
      refSpeedPx: 0,
      breatheScale: 0.008,
      strideBobPx: 0,
      shadowScaleX: 1.04 * s,
      allowFlip: true,
    },
    glance_back: {
      frames: [`${base}/jumping/glance_back.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.015,
      strideBobPx: 0,
      shadowScaleX: 0.92 * s,
      allowFlip: true,
    },
    turn_pivot: {
      frames: [`${base}/jumping/turn_pivot.png`],
      fps: 1,
      loop: false,
      refSpeedPx: 0,
      breatheScale: 0,
      strideBobPx: 1.2,
      shadowScaleX: 0.94 * s,
      allowFlip: true,
    },
    roll_side: {
      frames: [`${base}/wrestling/roll_side.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.02,
      strideBobPx: 0,
      shadowScaleX: 1.08 * s,
      allowFlip: true,
    },
    wrestle: {
      frames: [
        `${base}/wrestling/wrestle_1.png`,
        `${base}/wrestling/wrestle_2.png`,
        `${base}/wrestling/roll_side.png`,
        `${base}/wrestling/wrestle_2.png`,
      ],
      fps: isZara ? 5.2 : 4.6,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.014,
      strideBobPx: 2.0,
      shadowScaleX: 1.06 * s,
      allowFlip: true,
    },
    swat_lunge: {
      frames: [
        `${base}/wrestling/swat_lunge.png`,
        `${base}/actions/paw_playful.png`,
        `${base}/wrestling/swat_lunge.png`,
      ],
      fps: isZara ? 4.8 : 4.2,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.012,
      strideBobPx: 1.6,
      shadowScaleX: 0.94 * s,
      allowFlip: true,
    },
    lie_sphinx: {
      frames: [`${base}/resting/lie_sphinx.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.022,
      strideBobPx: 0,
      shadowScaleX: 1.08 * s,
      allowFlip: true,
    },
    cuddle_curl: {
      frames: [`${base}/resting/cuddle_curl.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.024,
      strideBobPx: 0,
      shadowScaleX: 1.08 * s,
      allowFlip: true,
    },
    sleep: {
      frames: [`${base}/sleeping/sleep_curl.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.026,
      strideBobPx: 0,
      shadowScaleX: 1.06 * s,
      allowFlip: true,
    },
    stretch: {
      frames: [`${base}/actions/stretch.png`],
      fps: 1,
      loop: false,
      refSpeedPx: 0,
      breatheScale: 0.016,
      strideBobPx: 0,
      shadowScaleX: 1.08 * s,
      allowFlip: true,
    },
    groom: {
      frames: [`${base}/actions/groom_1.png`, `${base}/actions/groom_2.png`],
      fps: isZara ? 2.6 : 2.2,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.012,
      strideBobPx: 0.7,
      shadowScaleX: 0.9 * s,
      allowFlip: true,
    },
    groom_face: {
      frames: [`${base}/actions/groom_face.png`, `${base}/actions/groom_2.png`],
      fps: isZara ? 2.5 : 2.1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.012,
      strideBobPx: 0.6,
      shadowScaleX: 0.9 * s,
      allowFlip: true,
    },
    wake_shake: {
      frames: [`${base}/actions/wake_shake.png`, `${base}/idle/sit_side.png`],
      fps: 5.5,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.01,
      strideBobPx: 1.8,
      shadowScaleX: 0.96 * s,
      allowFlip: true,
    },
    sniff_low: {
      frames: [`${base}/actions/sniff_low.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.014,
      strideBobPx: 0,
      shadowScaleX: 1.02 * s,
      allowFlip: true,
    },
    curious: {
      frames: [`${base}/expressions/curious.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.015,
      strideBobPx: 0,
      shadowScaleX: 0.86 * s,
      allowFlip: true,
    },
    playful_paw: {
      frames: [
        `${base}/idle/sit_front.png`,
        `${base}/actions/paw_playful.png`,
        `${base}/actions/paw_playful.png`,
      ],
      fps: isZara ? 3.2 : 2.7,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.014,
      strideBobPx: 1.1,
      shadowScaleX: 0.88 * s,
      allowFlip: true,
    },
    affectionate: {
      frames: [`${base}/expressions/affectionate.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.02,
      strideBobPx: 0,
      shadowScaleX: 0.88 * s,
      allowFlip: true,
    },
    startled: {
      frames: [`${base}/expressions/startled.png`],
      fps: 1,
      loop: false,
      refSpeedPx: 0,
      breatheScale: 0.01,
      strideBobPx: 3.5,
      shadowScaleX: 0.96 * s,
      allowFlip: true,
    },
    nose_greet: {
      frames: [`${base}/social/nose_greet.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.015,
      strideBobPx: 0,
      shadowScaleX: 0.94 * s,
      allowFlip: true,
    },
    head_rub: {
      frames: [`${base}/social/head_rub.png`, `${base}/expressions/affectionate.png`],
      fps: 1.8,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.018,
      strideBobPx: 0.6,
      shadowScaleX: 0.92 * s,
      allowFlip: true,
    },
    annoyed: {
      frames: [`${base}/social/annoyed.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.012,
      strideBobPx: 0,
      shadowScaleX: 0.9 * s,
      allowFlip: true,
    },
    turn_away: {
      frames: [`${base}/social/turn_away.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.014,
      strideBobPx: 0,
      shadowScaleX: 0.9 * s,
      allowFlip: true,
    },
    excited_perk: {
      frames: [`${base}/social/excited_perk.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.016,
      strideBobPx: 1.0,
      shadowScaleX: 0.88 * s,
      allowFlip: true,
    },
    hide_peek: {
      frames: [`${base}/social/hide_peek.png`],
      fps: 1,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.012,
      strideBobPx: 0,
      shadowScaleX: 0.86 * s,
      allowFlip: true,
    },
    // Dedicated reciprocal partner-grooming frames (ANIM-09 Ash & ANIM-10 Zara)
    groom_partner: {
      frames: [
        `${base}/social/groom_partner_1.png`,
        `${base}/social/groom_partner_2.png`,
      ],
      fps: isZara ? 2.8 : 2.4,
      loop: true,
      refSpeedPx: 0,
      breatheScale: 0.014,
      strideBobPx: 0.5,
      shadowScaleX: 0.94 * s,
      allowFlip: true,
    },
  };
}

/**
 * Authoritative 98-sprite transparent PNG manifest (49 Zara + 49 Ash:
 * 94 original sprites + 4 dedicated partner-grooming sprites ANIM-09/ANIM-10).
 * Zara is ALWAYS female ginger longhair; Ash is ALWAYS male grey Persian longhair.
 * Neither cat ever reuses the other's artwork.
 */
export const PET_PROFILES: Record<PetId, PetIdentityProfile> = {
  zara: {
    id: 'zara',
    name: 'Zara',
    gender: 'female',
    coatDescription: 'Ginger longhair cat with greenish-yellow eyes, pink nose, and plume tail',
    accentColor: '#E5954A',
    bubbleBg: 'rgba(32, 16, 28, 0.94)',
    bubbleBorder: 'rgba(235, 174, 114, 0.55)',
    bubbleText: '#FFF4E6',
    pawColor: 'rgba(229, 149, 74, 0.34)',
    baseWidthPx: 108,
    speeds: {
      rest: 0,
      slow: 52,
      normal: 98,
      trot: 185,
      sprint: 355,
    },
    walkSpeed: 98,
    runSpeed: 355,
    accelPx: 680,
    decelPx: 760,
    clips: buildClipsForCat('zara'),
  },
  ash: {
    id: 'ash',
    name: 'Ash',
    gender: 'male',
    coatDescription: 'Thick grey Persian longhair cat with amber-copper eyes and bushy tail',
    accentColor: '#C99655',
    bubbleBg: 'rgba(22, 18, 30, 0.94)',
    bubbleBorder: 'rgba(186, 176, 198, 0.48)',
    bubbleText: '#F4F1F8',
    pawColor: 'rgba(166, 158, 178, 0.34)',
    baseWidthPx: 114,
    speeds: {
      rest: 0,
      slow: 42,
      normal: 80,
      trot: 152,
      sprint: 295,
    },
    walkSpeed: 80,
    runSpeed: 295,
    accelPx: 540,
    decelPx: 640,
    clips: buildClipsForCat('ash'),
  },
};

const preloadedUrls = new Set<string>();
const decodedUrls = new Set<string>();
const decodedImages = new Map<string, HTMLImageElement>();

export function isPetSpriteDecoded(url: string): boolean {
  return decodedUrls.has(url);
}

export function preloadPetSpriteUrl(url: string, onDecoded?: () => void): void {
  if (typeof window === 'undefined') return;
  if (decodedUrls.has(url)) {
    onDecoded?.();
    return;
  }
  if (preloadedUrls.has(url)) {
    const existing = decodedImages.get(url);
    if (existing && typeof existing.decode === 'function') {
      existing
        .decode()
        .then(() => {
          decodedUrls.add(url);
          onDecoded?.();
        })
        .catch(() => {
          decodedUrls.add(url);
          onDecoded?.();
        });
    }
    return;
  }

  preloadedUrls.add(url);
  const img = new Image();
  img.decoding = 'async';
  decodedImages.set(url, img);

  const markReady = () => {
    decodedUrls.add(url);
    onDecoded?.();
  };

  img.onload = () => {
    if (typeof img.decode === 'function') {
      img.decode().then(markReady).catch(markReady);
    } else {
      markReady();
    }
  };
  img.onerror = () => {
    // Allow fallback without leaving permanent lock
    preloadedUrls.delete(url);
  };
  img.src = url;
}

export function preloadPetClipGroup(petId: PetId, clips: PetAnimationClip[]): void {
  const profile = PET_PROFILES[petId];
  for (const clip of clips) {
    const def = profile.clips[clip];
    if (!def) continue;
    for (const url of def.frames) {
      preloadPetSpriteUrl(url);
    }
  }
}

/**
 * Staged idle preloader so initial page paint stays instant while
 * sprinting, jumping, wrestling, cuddling, and social transitions never flicker.
 */
export function scheduleIdlePetPreload(): () => void {
  if (typeof window === 'undefined') return () => {};

  const stage1: PetAnimationClip[] = [
    'idle_front',
    'idle_side',
    'walk_side',
    'run_side',
    'crouch_stalk',
    'jump_takeoff',
    'jump_leap',
    'jump_land',
    'pounce',
    'sleep',
  ];
  const stage2: PetAnimationClip[] = [
    'walk_front',
    'walk_back',
    'brake_stop',
    'glance_back',
    'turn_pivot',
    'roll_side',
    'wrestle',
    'swat_lunge',
    'lie_sphinx',
    'cuddle_curl',
  ];
  const stage3: PetAnimationClip[] = [
    'stretch',
    'groom',
    'groom_face',
    'wake_shake',
    'sniff_low',
    'curious',
    'playful_paw',
    'affectionate',
    'startled',
    'nose_greet',
    'head_rub',
    'annoyed',
    'turn_away',
    'excited_perk',
    'hide_peek',
    'groom_partner',
  ];

  preloadPetClipGroup('zara', stage1);
  preloadPetClipGroup('ash', stage1);

  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  };

  const t1 = window.setTimeout(() => {
    const load2 = () => {
      preloadPetClipGroup('zara', stage2);
      preloadPetClipGroup('ash', stage2);
    };
    if (typeof w.requestIdleCallback === 'function') {
      w.requestIdleCallback(load2, { timeout: 3000 });
    } else {
      load2();
    }
  }, 900);

  const t2 = window.setTimeout(() => {
    const load3 = () => {
      preloadPetClipGroup('zara', stage3);
      preloadPetClipGroup('ash', stage3);
    };
    if (typeof w.requestIdleCallback === 'function') {
      w.requestIdleCallback(load3, { timeout: 5000 });
    } else {
      load3();
    }
  }, 2400);

  return () => {
    window.clearTimeout(t1);
    window.clearTimeout(t2);
  };
}
