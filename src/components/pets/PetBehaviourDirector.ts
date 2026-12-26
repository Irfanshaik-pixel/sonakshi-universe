import type {
  PetContextSnapshot,
  PetId,
  PetMoodSnapshot,
  RelationshipMemory,
  RelationshipSequence,
} from './petTypes';

export type SoloBehaviourAction =
  | 'explore_room'
  | 'observe_quietly'
  | 'groom_self'
  | 'stretch_and_sit'
  | 'nap_rest'
  | 'playful_pounce'
  | 'peek_from_edge';

export interface BehaviourDecisionInput {
  now: number;
  ctx: PetContextSnapshot;
  zaraMood: PetMoodSnapshot;
  ashMood: PetMoodSnapshot;
  memory: RelationshipMemory;
  bothPresent: boolean;
  reducedAnimation: boolean;
  lastSequenceType: RelationshipSequence | null;
  lastSequenceAt: number;
}

export interface ScoredCandidate<T extends string> {
  action: T;
  score: number;
  reason: string;
}

/**
 * Utility-based Autonomous Behaviour Director for Zara & Ash.
 *
 * Replaces raw random choice with structured utility scoring over:
 * - Individual mood & internal needs (energy, restNeed, curiosity, playfulness, affectionSeeking, socialInterest)
 * - Recent behaviour history (anti-repetition decay)
 * - Current page & media context (video playing, reading focus mode, open letter, lightbox)
 * - Partner mood, distance & relationship willingness
 * - Cooldowns & reduced-motion accessibility settings
 *
 * Feeds directly into the single existing PetChoreographer (no duplicate choreographers).
 */
export class PetBehaviourDirector {
  private rng: () => number;

  constructor(options?: { rng?: () => number }) {
    this.rng = options?.rng ?? Math.random;
  }

  public isQuietContext(ctx: PetContextSnapshot): boolean {
    return Boolean(
      ctx.videoPlaying ||
        ctx.readingFocusActive ||
        ctx.letterOpen ||
        ctx.letterNarrationPlaying ||
        ctx.lightboxOpen
    );
  }

  /**
   * Score all eligible two-cat relationship sequences and return ranked candidates.
   */
  public scoreRelationshipSequences(
    input: BehaviourDecisionInput
  ): ScoredCandidate<RelationshipSequence>[] {
    const { ctx, zaraMood, ashMood, memory, reducedAnimation, lastSequenceType, now } = input;
    const quiet = this.isQuietContext(ctx);
    const avgWillingness = (memory.willingness.zara + memory.willingness.ash) * 0.5;
    const avgEnergy = (zaraMood.energy + ashMood.energy) * 0.5;
    const avgRestNeed = (zaraMood.restNeed + ashMood.restNeed) * 0.5;
    const avgSocial = (zaraMood.socialInterest + ashMood.socialInterest) * 0.5;

    // Must reconcile after a disagreement once walk-away pause ends
    if (memory.disagreementCount > 0 && now >= memory.walkedAwayUntil) {
      return [{ action: 'reconcile', score: 120, reason: 'post_disagreement_reconciliation' }];
    }

    const raw: ScoredCandidate<RelationshipSequence>[] = [
      {
        action: 'nose_greeting',
        score: 36 + avgSocial * 0.35 + (memory.distancePx > 180 ? 14 : 4),
        reason: 'friendly_greeting',
      },
      {
        action: 'slow_blink_exchange',
        score: 34 + (quiet ? 28 : 8) + ashMood.comfort * 0.25,
        reason: 'quiet_affection',
      },
      {
        action: 'head_rub',
        score: 32 + (zaraMood.affectionSeeking + ashMood.affectionSeeking) * 0.28,
        reason: 'warm_affection',
      },
      {
        action: 'sit_side_by_side',
        score: 38 + (quiet ? 34 : 10) + ashMood.comfort * 0.2,
        reason: 'companionable_sitting',
      },
      {
        action: 'mutual_groom',
        score: 32 + ashMood.comfort * 0.3 + (zaraMood.currentMood === 'affectionate' ? 18 : 0),
        reason: 'mutual_grooming_bond',
      },
      {
        action: 'cuddle_together',
        score: 30 + avgRestNeed * 0.42 + (quiet ? 24 : 4),
        reason: 'shared_comfort',
      },
      {
        action: 'sleep_together',
        score: avgRestNeed >= 58 ? 44 + avgRestNeed * 0.55 + (quiet ? 20 : 0) : 8,
        reason: 'shared_rest_need',
      },
      {
        action: 'watch_sleeping',
        score: ashMood.restNeed >= 60 || zaraMood.restNeed >= 60 ? 38 + avgRestNeed * 0.35 : 10,
        reason: 'gentle_watchfulness',
      },
      {
        action: 'look_at_reader',
        score: 34 + (zaraMood.curiosity + ashMood.curiosity) * 0.22,
        reason: 'shared_attention_to_mom',
      },
      {
        action: 'following',
        score: quiet || reducedAnimation ? 4 : 28 + zaraMood.curiosity * 0.28,
        reason: 'companion_following',
      },
      {
        action: 'playful_chase',
        score:
          quiet || reducedAnimation
            ? 0
            : avgEnergy > 52 && avgWillingness > 55
              ? 30 + zaraMood.playfulness * 0.45
              : 6,
        reason: 'high_energy_play',
      },
      {
        action: 'play_wrestle',
        score:
          quiet || reducedAnimation
            ? 0
            : avgEnergy > 55 && avgWillingness > 60
              ? 26 + (zaraMood.playfulness + ashMood.playfulness) * 0.3
              : 4,
        reason: 'playful_tumble',
      },
      {
        action: 'pounce_ambush',
        score:
          quiet || reducedAnimation
            ? 0
            : zaraMood.currentMood === 'mischievous' || zaraMood.playfulness > 62
              ? 32 + zaraMood.playfulness * 0.32
              : 8,
        reason: 'zara_mischievous_pounce',
      },
      {
        action: 'toy_play',
        score: quiet || reducedAnimation ? 0 : 28 + zaraMood.playfulness * 0.38,
        reason: 'shared_toy_play',
      },
      {
        action: 'playful_startle',
        score: quiet || reducedAnimation ? 0 : 18 + zaraMood.playfulness * 0.22,
        reason: 'light_surprise_play',
      },
      {
        action: 'mild_disagreement',
        score:
          quiet || memory.disagreementCount > 0
            ? 0
            : ashMood.currentMood === 'slightly_grumpy' || memory.recentPlayCount >= 3
              ? 28
              : 5,
        reason: 'natural_boundary_moment',
      },
    ];

    // Penalize immediate repetition of last sequence
    return raw
      .map((item) => {
        let score = item.score;
        if (item.action === lastSequenceType) score *= 0.22;
        if (zaraMood.recentBehaviourHistory.includes(item.action)) score *= 0.6;
        return { ...item, score: Math.max(0, Math.round(score * 10) / 10) };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  public pickRelationshipSequence(input: BehaviourDecisionInput): RelationshipSequence {
    const ranked = this.scoreRelationshipSequences(input);
    if (ranked.length === 0) return 'sit_side_by_side';
    // Weighted pick among top 4 highest-utility actions for natural variation without raw randomness
    const topK = ranked.slice(0, Math.min(4, ranked.length));
    return this.weightedPick(topK);
  }

  /**
   * Score solo behaviour options for an individual cat based on their own mood, needs, and context.
   */
  public scoreSoloBehaviours(
    petId: PetId,
    mood: PetMoodSnapshot,
    ctx: PetContextSnapshot,
    reducedAnimation: boolean
  ): ScoredCandidate<SoloBehaviourAction>[] {
    const quiet = this.isQuietContext(ctx);
    const isZara = petId === 'zara';

    const raw: ScoredCandidate<SoloBehaviourAction>[] = [
      {
        action: 'observe_quietly',
        score: 36 + (quiet ? 42 : 8) + mood.curiosity * 0.25 + (isZara ? 0 : 12),
        reason: 'attentive_resting_posture',
      },
      {
        action: 'groom_self',
        score: 28 + mood.comfort * 0.34 + (quiet ? 14 : 4),
        reason: 'relaxed_grooming',
      },
      {
        action: 'stretch_and_sit',
        score: 26 + (mood.restNeed > 40 ? 18 : 8) + mood.comfort * 0.2,
        reason: 'comfortable_stretch',
      },
      {
        action: 'nap_rest',
        score: mood.restNeed >= 52 ? 42 + mood.restNeed * 0.55 + (quiet ? 20 : 0) : 10,
        reason: 'rest_recovery',
      },
      {
        action: 'explore_room',
        score:
          quiet || reducedAnimation
            ? 4
            : 28 + mood.curiosity * 0.42 + (mood.energy > 50 ? 14 : -10),
        reason: 'curious_roaming',
      },
      {
        action: 'playful_pounce',
        score:
          quiet || reducedAnimation
            ? 0
            : isZara
              ? 24 + mood.playfulness * 0.45 + (mood.energy > 55 ? 12 : -14)
              : 10 + mood.playfulness * 0.28,
        reason: 'playful_energy_burst',
      },
      {
        action: 'peek_from_edge',
        score: quiet || reducedAnimation ? 4 : 20 + mood.curiosity * 0.3 + (isZara ? 10 : 0),
        reason: 'playful_peeking',
      },
    ];

    return raw
      .map((item) => {
        const recentCount = mood.recentBehaviourHistory.filter((b) => b === item.action).length;
        const decay = recentCount === 0 ? 1 : recentCount === 1 ? 0.55 : 0.25;
        return { ...item, score: Math.max(0, Math.round(item.score * decay * 10) / 10) };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score);
  }

  public pickSoloBehaviour(
    petId: PetId,
    mood: PetMoodSnapshot,
    ctx: PetContextSnapshot,
    reducedAnimation: boolean
  ): SoloBehaviourAction {
    const ranked = this.scoreSoloBehaviours(petId, mood, ctx, reducedAnimation);
    if (ranked.length === 0) return 'observe_quietly';
    const topK = ranked.slice(0, Math.min(3, ranked.length));
    return this.weightedPick(topK);
  }

  private weightedPick<T extends string>(candidates: ScoredCandidate<T>[]): T {
    const total = candidates.reduce((acc, c) => acc + c.score, 0);
    if (total <= 0) return candidates[0].action;
    let roll = this.rng() * total;
    for (const c of candidates) {
      roll -= c.score;
      if (roll <= 0) return c.action;
    }
    return candidates[candidates.length - 1].action;
  }
}
