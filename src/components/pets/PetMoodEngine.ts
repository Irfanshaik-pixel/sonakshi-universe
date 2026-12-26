import type {
  AshMood,
  PetAnimationClip,
  PetId,
  PetMood,
  PetMoodSnapshot,
  ZaraMood,
} from './petTypes';

export interface MoodDefinition {
  mood: PetMood;
  minDurationMs: number;
  maxDurationMs: number;
  cooldownMs: number;
  recoveryMood: PetMood;
  compatibleClips: PetAnimationClip[];
}

export type MoodEventKind =
  | 'pet_gentle'
  | 'pet_head_tap'
  | 'pet_called'
  | 'pet_drag_end'
  | 'partner_affection'
  | 'partner_play'
  | 'partner_disagreement'
  | 'partner_reconcile'
  | 'semantic_interest'
  | 'media_watching'
  | 'letter_quiet'
  | 'rest_completed'
  | 'exercise_completed';

const ZARA_MOOD_DEFS: Record<ZaraMood, MoodDefinition> = {
  curious: {
    mood: 'curious',
    minDurationMs: 28_000,
    maxDurationMs: 56_000,
    cooldownMs: 18_000,
    recoveryMood: 'content',
    compatibleClips: ['curious', 'sniff_low', 'idle_front', 'walk_side'],
  },
  playful: {
    mood: 'playful',
    minDurationMs: 26_000,
    maxDurationMs: 52_000,
    cooldownMs: 22_000,
    recoveryMood: 'content',
    compatibleClips: ['playful_paw', 'crouch_stalk', 'excited_perk', 'trot_side'],
  },
  mischievous: {
    mood: 'mischievous',
    minDurationMs: 20_000,
    maxDurationMs: 40_000,
    cooldownMs: 36_000,
    recoveryMood: 'playful',
    compatibleClips: ['crouch_stalk', 'hide_peek', 'playful_paw', 'glance_back'],
  },
  excited: {
    mood: 'excited',
    minDurationMs: 18_000,
    maxDurationMs: 36_000,
    cooldownMs: 26_000,
    recoveryMood: 'curious',
    compatibleClips: ['excited_perk', 'trot_side', 'curious', 'playful_paw'],
  },
  affectionate: {
    mood: 'affectionate',
    minDurationMs: 30_000,
    maxDurationMs: 62_000,
    cooldownMs: 20_000,
    recoveryMood: 'content',
    compatibleClips: ['affectionate', 'head_rub', 'cuddle_curl', 'sit'],
  },
  attention_seeking: {
    mood: 'attention_seeking',
    minDurationMs: 22_000,
    maxDurationMs: 42_000,
    cooldownMs: 34_000,
    recoveryMood: 'curious',
    compatibleClips: ['excited_perk', 'idle_front', 'playful_paw', 'walk_front'],
  },
  sleepy: {
    mood: 'sleepy',
    minDurationMs: 45_000,
    maxDurationMs: 90_000,
    cooldownMs: 40_000,
    recoveryMood: 'content',
    compatibleClips: ['sleep', 'cuddle_curl', 'lie_sphinx', 'stretch'],
  },
  sulky: {
    mood: 'sulky',
    minDurationMs: 14_000,
    maxDurationMs: 26_000,
    cooldownMs: 75_000,
    recoveryMood: 'curious',
    compatibleClips: ['turn_away', 'annoyed', 'sit'],
  },
  surprised: {
    mood: 'surprised',
    minDurationMs: 10_000,
    maxDurationMs: 18_000,
    cooldownMs: 45_000,
    recoveryMood: 'curious',
    compatibleClips: ['startled', 'excited_perk', 'curious'],
  },
  proud: {
    mood: 'proud',
    minDurationMs: 22_000,
    maxDurationMs: 42_000,
    cooldownMs: 30_000,
    recoveryMood: 'content',
    compatibleClips: ['sit', 'idle_front', 'groom', 'stretch'],
  },
  restless: {
    mood: 'restless',
    minDurationMs: 20_000,
    maxDurationMs: 38_000,
    cooldownMs: 35_000,
    recoveryMood: 'curious',
    compatibleClips: ['walk_side', 'glance_back', 'sniff_low', 'excited_perk'],
  },
  content: {
    mood: 'content',
    minDurationMs: 32_000,
    maxDurationMs: 68_000,
    cooldownMs: 16_000,
    recoveryMood: 'curious',
    compatibleClips: ['sit', 'lie_sphinx', 'groom', 'idle_side'],
  },
};

const ASH_MOOD_DEFS: Record<AshMood, MoodDefinition> = {
  calm: {
    mood: 'calm',
    minDurationMs: 38_000,
    maxDurationMs: 76_000,
    cooldownMs: 15_000,
    recoveryMood: 'content',
    compatibleClips: ['lie_sphinx', 'sit', 'idle_side', 'groom'],
  },
  observant: {
    mood: 'observant',
    minDurationMs: 32_000,
    maxDurationMs: 64_000,
    cooldownMs: 18_000,
    recoveryMood: 'calm',
    compatibleClips: ['sit', 'curious', 'idle_front', 'glance_back'],
  },
  affectionate: {
    mood: 'affectionate',
    minDurationMs: 34_000,
    maxDurationMs: 68_000,
    cooldownMs: 22_000,
    recoveryMood: 'gentle',
    compatibleClips: ['affectionate', 'head_rub', 'groom_partner', 'cuddle_curl'],
  },
  protective: {
    mood: 'protective',
    minDurationMs: 28_000,
    maxDurationMs: 54_000,
    cooldownMs: 34_000,
    recoveryMood: 'calm',
    compatibleClips: ['sit', 'lie_sphinx', 'idle_front'],
  },
  slightly_grumpy: {
    mood: 'slightly_grumpy',
    minDurationMs: 15_000,
    maxDurationMs: 28_000,
    cooldownMs: 70_000,
    recoveryMood: 'calm',
    compatibleClips: ['annoyed', 'turn_away', 'lie_sphinx'],
  },
  amused: {
    mood: 'amused',
    minDurationMs: 24_000,
    maxDurationMs: 48_000,
    cooldownMs: 24_000,
    recoveryMood: 'content',
    compatibleClips: ['sit', 'curious', 'idle_front', 'playful_paw'],
  },
  sleepy: {
    mood: 'sleepy',
    minDurationMs: 50_000,
    maxDurationMs: 96_000,
    cooldownMs: 36_000,
    recoveryMood: 'calm',
    compatibleClips: ['sleep', 'cuddle_curl', 'lie_sphinx', 'stretch'],
  },
  content: {
    mood: 'content',
    minDurationMs: 36_000,
    maxDurationMs: 74_000,
    cooldownMs: 16_000,
    recoveryMood: 'calm',
    compatibleClips: ['lie_sphinx', 'sit', 'groom', 'cuddle_curl'],
  },
  concerned: {
    mood: 'concerned',
    minDurationMs: 16_000,
    maxDurationMs: 30_000,
    cooldownMs: 42_000,
    recoveryMood: 'gentle',
    compatibleClips: ['curious', 'idle_front', 'walk_slow'],
  },
  playful: {
    mood: 'playful',
    minDurationMs: 22_000,
    maxDurationMs: 42_000,
    cooldownMs: 34_000,
    recoveryMood: 'amused',
    compatibleClips: ['playful_paw', 'walk_side', 'wrestle', 'crouch_stalk'],
  },
  curious: {
    mood: 'curious',
    minDurationMs: 26_000,
    maxDurationMs: 52_000,
    cooldownMs: 22_000,
    recoveryMood: 'observant',
    compatibleClips: ['curious', 'sniff_low', 'walk_slow', 'sit'],
  },
  gentle: {
    mood: 'gentle',
    minDurationMs: 34_000,
    maxDurationMs: 68_000,
    cooldownMs: 20_000,
    recoveryMood: 'calm',
    compatibleClips: ['affectionate', 'sit', 'lie_sphinx', 'groom_face'],
  },
};

function clamp100(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v * 10) / 10));
}

export interface MoodTransitionResult {
  changed: boolean;
  petId: PetId;
  from: PetMood;
  to: PetMood;
  reason: string;
}

/**
 * Individual session-only mood & internal needs engine for Zara (12 moods) and Ash (12 moods).
 *
 * Rules:
 * - Strictly session-only in memory (never uploaded or persisted externally).
 * - Never infers human user emotions.
 * - Never shifts mood merely because the user scrolled or paused briefly.
 * - Transitions are gradual, bounded, cooldown-protected, and paired with clear recovery paths.
 */
export class PetMoodEngine {
  private rng: () => number;
  private moods: Record<PetId, PetMoodSnapshot>;
  private moodCooldownUntil: Record<PetId, Partial<Record<PetMood, number>>> = {
    zara: {},
    ash: {},
  };

  constructor(options?: { now?: number; rng?: () => number }) {
    const now = options?.now ?? Date.now();
    this.rng = options?.rng ?? Math.random;

    this.moods = {
      zara: {
        petId: 'zara',
        currentMood: 'curious',
        previousMood: 'content',
        moodReason: 'session_start',
        moodSince: now,
        moodUntil: now + 42_000,
        energy: 78,
        curiosity: 76,
        playfulness: 72,
        affectionSeeking: 62,
        comfort: 80,
        socialInterest: 74,
        restNeed: 22,
        recentBehaviourHistory: [],
      },
      ash: {
        petId: 'ash',
        currentMood: 'calm',
        previousMood: 'observant',
        moodReason: 'session_start',
        moodSince: now,
        moodUntil: now + 54_000,
        energy: 64,
        curiosity: 56,
        playfulness: 42,
        affectionSeeking: 58,
        comfort: 84,
        socialInterest: 64,
        restNeed: 36,
        recentBehaviourHistory: [],
      },
    };
  }

  public getSnapshot(petId: PetId): PetMoodSnapshot {
    const s = this.moods[petId];
    return {
      ...s,
      recentBehaviourHistory: [...s.recentBehaviourHistory],
    };
  }

  public getMoodDefinition(petId: PetId, mood?: PetMood): MoodDefinition {
    const m = mood ?? this.moods[petId].currentMood;
    if (petId === 'zara') {
      return ZARA_MOOD_DEFS[(m as ZaraMood)] ?? ZARA_MOOD_DEFS.curious;
    }
    return ASH_MOOD_DEFS[(m as AshMood)] ?? ASH_MOOD_DEFS.calm;
  }

  public getCompatibleClips(petId: PetId): PetAnimationClip[] {
    return this.getMoodDefinition(petId).compatibleClips;
  }

  public recordBehaviour(petId: PetId, behaviourKey: string): void {
    const s = this.moods[petId];
    s.recentBehaviourHistory.push(behaviourKey);
    if (s.recentBehaviourHistory.length > 10) {
      s.recentBehaviourHistory.shift();
    }
  }

  /**
   * Gradual time-step drift (called every ~4-8s from the autonomous director).
   * Purely evolves internal feline energy, curiosity, and restNeed — never reacts to scroll.
   */
  public tick(elapsedMs: number, now = Date.now(), isResting: Record<PetId, boolean> = { zara: false, ash: false }): MoodTransitionResult[] {
    const mins = Math.max(0, elapsedMs) / 60_000;
    const transitions: MoodTransitionResult[] = [];

    (['zara', 'ash'] as PetId[]).forEach((id) => {
      const s = this.moods[id];
      const resting = isResting[id];

      if (resting) {
        s.energy = clamp100(s.energy + 9.5 * mins);
        s.restNeed = clamp100(s.restNeed - 14 * mins);
        s.comfort = clamp100(s.comfort + 5 * mins);
      } else {
        s.energy = clamp100(s.energy - (id === 'zara' ? 4.2 : 3.2) * mins);
        s.restNeed = clamp100(s.restNeed + (id === 'zara' ? 4.6 : 5.4) * mins);
      }

      // Natural slow curiosity & social drift toward each cat's baseline temperament
      const targetCuriosity = id === 'zara' ? 70 : 54;
      const targetPlay = id === 'zara' ? 66 : 40;
      const targetSocial = id === 'zara' ? 68 : 58;
      s.curiosity = clamp100(s.curiosity + (targetCuriosity - s.curiosity) * 0.08 * mins);
      s.playfulness = clamp100(s.playfulness + (targetPlay - s.playfulness) * 0.08 * mins);
      s.socialInterest = clamp100(s.socialInterest + (targetSocial - s.socialInterest) * 0.08 * mins);

      // Check if current mood duration elapsed -> gradual recovery or needs-driven shift
      if (now >= s.moodUntil) {
        const next = this.selectNaturalNextMood(id, now);
        if (next && next !== s.currentMood) {
          transitions.push(this.transitionTo(id, next, 'natural_drift', now));
        } else {
          // Extend current mood gently
          s.moodUntil = now + 26_000;
        }
      }
    });

    return transitions;
  }

  /**
   * Apply a genuine feline or explicit site interaction event to a cat's internal state.
   */
  public applyEvent(petId: PetId, event: MoodEventKind, now = Date.now()): MoodTransitionResult {
    const s = this.moods[petId];
    const isZara = petId === 'zara';

    switch (event) {
      case 'pet_gentle':
        s.affectionSeeking = clamp100(s.affectionSeeking - 12);
        s.comfort = clamp100(s.comfort + 14);
        s.socialInterest = clamp100(s.socialInterest + 6);
        return this.transitionTo(petId, 'affectionate', 'petted_by_mom', now, true);

      case 'pet_head_tap':
        s.playfulness = clamp100(s.playfulness + 12);
        s.curiosity = clamp100(s.curiosity + 8);
        return this.transitionTo(
          petId,
          isZara ? 'playful' : 'amused',
          'head_tap_by_mom',
          now,
          true
        );

      case 'pet_called':
        s.affectionSeeking = clamp100(s.affectionSeeking + 10);
        s.curiosity = clamp100(s.curiosity + 10);
        s.restNeed = clamp100(s.restNeed - 10);
        return this.transitionTo(
          petId,
          isZara ? 'excited' : 'curious',
          'called_by_mom',
          now,
          true
        );

      case 'pet_drag_end':
        s.comfort = clamp100(s.comfort - 8);
        s.curiosity = clamp100(s.curiosity + 6);
        return this.transitionTo(
          petId,
          isZara ? 'surprised' : 'slightly_grumpy',
          'repositioned_by_mom',
          now,
          false
        );

      case 'partner_affection':
        s.comfort = clamp100(s.comfort + 12);
        s.socialInterest = clamp100(s.socialInterest + 10);
        return this.transitionTo(
          petId,
          isZara ? 'affectionate' : 'gentle',
          'partner_affection',
          now,
          false
        );

      case 'partner_play':
        s.playfulness = clamp100(s.playfulness + 14);
        s.energy = clamp100(s.energy - 8);
        s.restNeed = clamp100(s.restNeed + 7);
        return this.transitionTo(petId, 'playful', 'partner_play', now, false);

      case 'partner_disagreement':
        s.comfort = clamp100(s.comfort - 10);
        s.socialInterest = clamp100(s.socialInterest - 14);
        return this.transitionTo(
          petId,
          isZara ? 'sulky' : 'slightly_grumpy',
          'partner_disagreement',
          now,
          false
        );

      case 'partner_reconcile':
        s.comfort = clamp100(s.comfort + 14);
        s.socialInterest = clamp100(s.socialInterest + 12);
        return this.transitionTo(
          petId,
          isZara ? 'content' : 'gentle',
          'partner_reconcile',
          now,
          true
        );

      case 'semantic_interest':
        s.curiosity = clamp100(s.curiosity + 12);
        if (s.currentMood === 'sleepy' && s.restNeed > 75) {
          return { changed: false, petId, from: s.currentMood, to: s.currentMood, reason: 'resting' };
        }
        return this.transitionTo(
          petId,
          isZara ? 'curious' : 'observant',
          'semantic_interest',
          now,
          false
        );

      case 'media_watching':
        s.comfort = clamp100(s.comfort + 6);
        s.playfulness = clamp100(s.playfulness - 10);
        return this.transitionTo(
          petId,
          isZara ? 'content' : 'calm',
          'watching_media',
          now,
          false
        );

      case 'letter_quiet':
        s.comfort = clamp100(s.comfort + 8);
        s.playfulness = clamp100(s.playfulness - 14);
        return this.transitionTo(
          petId,
          isZara ? 'affectionate' : 'protective',
          'quiet_during_letter',
          now,
          false
        );

      case 'rest_completed':
        s.energy = clamp100(s.energy + 24);
        s.restNeed = clamp100(s.restNeed - 32);
        return this.transitionTo(
          petId,
          isZara ? 'content' : 'calm',
          'rest_completed',
          now,
          false
        );

      case 'exercise_completed':
        s.energy = clamp100(s.energy - 14);
        s.restNeed = clamp100(s.restNeed + 15);
        if (s.restNeed >= 72) {
          return this.transitionTo(petId, 'sleepy', 'tired_after_play', now, false);
        }
        return this.transitionTo(
          petId,
          isZara ? 'proud' : 'content',
          'exercise_completed',
          now,
          false
        );
    }
  }

  public transitionTo(
    petId: PetId,
    targetMood: PetMood,
    reason: string,
    now = Date.now(),
    bypassCooldown = false
  ): MoodTransitionResult {
    const s = this.moods[petId];
    const prev = s.currentMood;
    if (prev === targetMood) {
      return { changed: false, petId, from: prev, to: targetMood, reason: 'already_in_mood' };
    }

    const cooldownUntil = this.moodCooldownUntil[petId][targetMood] ?? 0;
    if (!bypassCooldown && now < cooldownUntil) {
      return { changed: false, petId, from: prev, to: prev, reason: 'cooldown_active' };
    }

    const def = this.getMoodDefinition(petId, targetMood);
    const dur = def.minDurationMs + this.rng() * (def.maxDurationMs - def.minDurationMs);

    s.previousMood = prev;
    s.currentMood = targetMood;
    s.moodReason = reason;
    s.moodSince = now;
    s.moodUntil = now + dur;
    this.moodCooldownUntil[petId][prev] = now + this.getMoodDefinition(petId, prev).cooldownMs;

    return { changed: true, petId, from: prev, to: targetMood, reason };
  }

  private selectNaturalNextMood(petId: PetId, now: number): PetMood {
    const s = this.moods[petId];
    const currentDef = this.getMoodDefinition(petId);

    // High rest need gently guides toward sleepy
    if (s.restNeed >= 74 && now >= (this.moodCooldownUntil[petId].sleepy ?? 0)) {
      return 'sleepy';
    }

    // Recovery from short/tense moods always follows the defined gentle recovery path
    if (
      s.currentMood === 'sulky' ||
      s.currentMood === 'slightly_grumpy' ||
      s.currentMood === 'surprised' ||
      s.currentMood === 'concerned'
    ) {
      return currentDef.recoveryMood;
    }

    if (petId === 'zara') {
      const candidates: Array<{ mood: ZaraMood; weight: number }> = [
        { mood: 'curious', weight: s.curiosity * 0.9 },
        { mood: 'playful', weight: s.playfulness * (s.energy > 45 ? 0.95 : 0.3) },
        { mood: 'mischievous', weight: s.playfulness * (s.energy > 60 ? 0.5 : 0.1) },
        { mood: 'excited', weight: s.energy > 65 ? 42 : 12 },
        { mood: 'affectionate', weight: s.affectionSeeking * 0.85 },
        { mood: 'attention_seeking', weight: s.affectionSeeking > 65 ? 46 : 16 },
        { mood: 'proud', weight: s.comfort > 70 ? 28 : 10 },
        { mood: 'restless', weight: s.energy > 72 ? 32 : 8 },
        { mood: 'content', weight: s.comfort * 0.75 },
        { mood: 'sleepy', weight: s.restNeed > 55 ? s.restNeed * 0.95 : 8 },
      ];
      return this.weightedSelect(petId, candidates, now) ?? currentDef.recoveryMood;
    }

    const ashCandidates: Array<{ mood: AshMood; weight: number }> = [
      { mood: 'calm', weight: s.comfort * 0.95 },
      { mood: 'observant', weight: s.curiosity * 0.95 },
      { mood: 'affectionate', weight: s.affectionSeeking * 0.8 },
      { mood: 'protective', weight: s.comfort > 65 ? 36 : 14 },
      { mood: 'amused', weight: s.socialInterest * 0.55 },
      { mood: 'content', weight: s.comfort * 0.85 },
      { mood: 'gentle', weight: s.affectionSeeking * 0.78 },
      { mood: 'curious', weight: s.curiosity * 0.7 },
      { mood: 'playful', weight: s.energy > 58 ? s.playfulness * 0.55 : 10 },
      { mood: 'sleepy', weight: s.restNeed > 54 ? s.restNeed * 1.05 : 12 },
    ];
    return this.weightedSelect(petId, ashCandidates, now) ?? currentDef.recoveryMood;
  }

  private weightedSelect<T extends PetMood>(
    petId: PetId,
    candidates: Array<{ mood: T; weight: number }>,
    now: number
  ): T | null {
    const current = this.moods[petId].currentMood;
    const eligible = candidates.filter(
      (c) =>
        c.mood !== current &&
        c.weight > 0 &&
        now >= (this.moodCooldownUntil[petId][c.mood] ?? 0)
    );
    if (eligible.length === 0) return null;
    const total = eligible.reduce((acc, c) => acc + c.weight, 0);
    let roll = this.rng() * total;
    for (const c of eligible) {
      roll -= c.weight;
      if (roll <= 0) return c.mood;
    }
    return eligible[eligible.length - 1].mood;
  }
}
