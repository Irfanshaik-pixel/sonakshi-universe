import type {
  PetAnimationClip,
  PetContextSnapshot,
  PetEntity,
  PetFacing,
  PetId,
  PetMoodSnapshot,
  PetSpeedTier,
  PetState,
  PetSurfaceKind,
  PetToyProp,
  PetWaypoint,
  RelationshipMemory,
  RelationshipSequence,
  RelationshipState,
} from './petTypes';
import type { PetPhysicsStore } from './PetPhysicsStore';
import { buildSprintPath, pickSafeSpotForCat } from './PetSpatialNavigator';
import type { EventLockedChoreographyTrigger } from './PetDialogueManager';
import { PetBehaviourDirector } from './PetBehaviourDirector';
import type { MoodEventKind } from './PetMoodEngine';

export interface ChoreographerBridge {
  physics: PetPhysicsStore;
  getPets: () => Record<PetId, PetEntity>;
  getContext: () => PetContextSnapshot;
  getRelationship: () => RelationshipState;
  setRelationship: (next: RelationshipState) => void;
  setPetStateMeta: (
    petId: PetId,
    state: PetState,
    clip: PetAnimationClip,
    durationMs: number,
    extras?: Partial<PetEntity>
  ) => void;
  moveCatAlongWaypoints: (
    petId: PetId,
    waypoints: PetWaypoint[],
    state: PetState,
    durationMs: number,
    options?: {
      surface?: PetSurfaceKind;
      lookTarget?: { x: number; y: number } | null;
      microCue?: PetEntity['microCue'];
    }
  ) => void;
  jumpCatTo: (
    petId: PetId,
    x: number,
    y: number,
    peakPx: number,
    kind: 'leap' | 'pounce',
    surface?: PetSurfaceKind
  ) => void;
  triggerChoreographyDialogue: (trigger: EventLockedChoreographyTrigger) => boolean;
  playSound: (petId: PetId, kind: 'meow' | 'purr' | 'chirp' | 'trill' | 'paw') => void;
  setToy: (updater: (prev: PetToyProp) => PetToyProp) => void;
  isReducedMotion: () => boolean;
  getMoods?: () => Record<PetId, PetMoodSnapshot>;
  onBehaviourRecorded?: (petId: PetId, behaviourKey: string) => void;
  onMoodEvent?: (petId: PetId, event: MoodEventKind) => void;
}

function clampX(x: number, vw: number): number {
  return Math.max(82, Math.min(vw - 108, x));
}

function weightedPick<T>(items: Array<{ value: T; weight: number }>): T {
  const valid = items.filter((i) => i.weight > 0);
  const total = valid.reduce((sum, i) => sum + i.weight, 0);
  if (total <= 0) return items[0].value;
  let roll = Math.random() * total;
  for (const item of valid) {
    roll -= item.weight;
    if (roll <= 0) return item.value;
  }
  return valid[valid.length - 1].value;
}

export function createInitialRelationshipMemory(): RelationshipMemory {
  return {
    lastInitiator: null,
    recentAffectionCount: 0,
    recentPlayCount: 0,
    disagreementCount: 0,
    walkedAwayBy: null,
    walkedAwayUntil: 0,
    searchingFor: null,
    willingness: { zara: 82, ash: 78 },
    restingTogether: false,
    lastMutualActionAt: 0,
    distancePx: 300,
  };
}

/**
 * Multi-beat autonomous two-cat relationship choreographer & solo behaviour director.
 * Manages cancellable step sequences so chasing, wrestling, pouncing, cuddling,
 * mutual grooming, mild disagreements, and reconciliations unfold with genuine feline timing.
 */
export class PetChoreographer {
  private bridge: ChoreographerBridge;
  private director: PetBehaviourDirector;
  private activeTimers: number[] = [];
  private sequenceToken = 0;

  constructor(bridge: ChoreographerBridge) {
    this.bridge = bridge;
    this.director = new PetBehaviourDirector();
  }

  public cancelActiveSequence(): void {
    this.sequenceToken += 1;
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];
    const rel = this.bridge.getRelationship();
    if (rel.activeSequence) {
      this.bridge.setRelationship({
        ...rel,
        activeSequence: null,
        durationMs: 0,
      });
    }
  }

  public destroy(): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];
  }

  private scheduleBeat(token: number, delayMs: number, fn: () => void): void {
    const id = window.setTimeout(() => {
      this.activeTimers = this.activeTimers.filter((t) => t !== id);
      if (token !== this.sequenceToken) return;
      const pets = this.bridge.getPets();
      if (!pets.zara.present || !pets.ash.present) return;
      if (pets.zara.isDragging || pets.ash.isDragging) return;
      const currentCtx = this.bridge.getContext();
      if (currentCtx.videoPlaying || currentCtx.letterOpen || currentCtx.readingFocusActive) return;
      fn();
    }, delayMs);
    this.activeTimers.push(id);
  }

  /**
   * Run a complete, multi-beat choreographed two-cat sequence informed by RelationshipMemory.
   */
  public startTwoCatSequence(forcedSequence?: RelationshipSequence): boolean {
    const pets = this.bridge.getPets();
    if (
      !pets.zara.present ||
      !pets.ash.present ||
      pets.zara.leaving ||
      pets.ash.leaving ||
      pets.zara.isDragging ||
      pets.ash.isDragging
    ) {
      return false;
    }
    if (this.bridge.getContext().videoPlaying) return false;

    this.cancelActiveSequence();
    const token = this.sequenceToken;
    const now = Date.now();
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    const floorY = vh - (vw < 640 ? 12 : 14);
    const gap = vw < 640 ? 62 : 78;

    const zk = this.bridge.physics.get('zara');
    const ak = this.bridge.physics.get('ash');
    const ctx = this.bridge.getContext();
    const rel = this.bridge.getRelationship();
    const mem = { ...rel.memory, distancePx: this.bridge.physics.getDistanceBetween() };

    const isCalmZone =
      ctx.section === 'things-we-hold-dear' ||
      ctx.activeChapterId === 'our-first-date' ||
      ctx.activeChapterId === 'the-day-of-raised-hands';
    const isPlayfulZone =
      ctx.activeChapterId === 'the-game-that-changed-things' ||
      ctx.activeChapterId === 'our-outings' ||
      ctx.section === 'home';

    // Choose sequence organically via utility-based PetBehaviourDirector when moods are available
    let seq: RelationshipSequence;
    if (forcedSequence) {
      seq = forcedSequence;
    } else if (this.bridge.getMoods) {
      const moods = this.bridge.getMoods();
      seq = this.director.pickRelationshipSequence({
        now,
        ctx,
        zaraMood: moods.zara,
        ashMood: moods.ash,
        memory: mem,
        bothPresent: true,
        reducedAnimation: this.bridge.isReducedMotion(),
        lastSequenceType: rel.lastSequenceType,
        lastSequenceAt: rel.lastSequenceAt,
      });
    } else if (mem.walkedAwayBy && now > mem.walkedAwayUntil) {
      seq = 'reconcile';
    } else if (mem.restingTogether && Math.random() < 0.65) {
      seq = 'wake_together';
    } else {
      const reduced = this.bridge.isReducedMotion();
      const last = rel.lastSequenceType;
      const candidates: Array<{ value: RelationshipSequence; weight: number }> = [
        { value: 'playful_chase', weight: reduced ? 0.2 : isPlayfulZone ? 3.8 : 2.2 },
        { value: 'play_wrestle', weight: reduced ? 0.1 : isPlayfulZone ? 3.4 : 2.0 },
        { value: 'pounce_ambush', weight: reduced ? 0.1 : isPlayfulZone ? 2.6 : 1.5 },
        { value: 'cuddle_together', weight: isCalmZone ? 4.2 : 2.5 },
        { value: 'mutual_groom', weight: isCalmZone ? 3.2 : 1.9 },
        { value: 'nose_greeting', weight: isCalmZone ? 2.2 : 1.6 },
        { value: 'head_rub', weight: isCalmZone ? 2.5 : 1.8 },
        { value: 'slow_blink_exchange', weight: isCalmZone ? 2.6 : 1.5 },
        { value: 'sit_side_by_side', weight: isCalmZone ? 2.4 : 1.4 },
        { value: 'toy_play', weight: reduced ? 0.2 : isPlayfulZone ? 2.5 : 1.2 },
        {
          value: 'mild_disagreement',
          weight: mem.recentPlayCount >= 2 || mem.willingness.ash < 55 ? 2.1 : 0.85,
        },
        { value: 'sleep_together', weight: isCalmZone ? 3.4 : 1.3 },
        { value: 'watch_sleeping', weight: isCalmZone ? 2.0 : 1.1 },
        { value: 'following', weight: 1.5 },
        { value: 'look_at_reader', weight: 1.1 },
      ];
      seq = weightedPick(
        candidates.map((c) => ({ ...c, weight: c.value === last ? c.weight * 0.15 : c.weight }))
      );
    }

    // Record behaviour & emit mood signals so relationship and individual mood evolve together
    this.bridge.onBehaviourRecorded?.('zara', seq);
    this.bridge.onBehaviourRecorded?.('ash', seq);
    if (
      seq === 'cuddle_together' ||
      seq === 'mutual_groom' ||
      seq === 'head_rub' ||
      seq === 'slow_blink_exchange'
    ) {
      this.bridge.onMoodEvent?.('zara', 'partner_affection');
      this.bridge.onMoodEvent?.('ash', 'partner_affection');
    } else if (
      seq === 'playful_chase' ||
      seq === 'play_wrestle' ||
      seq === 'pounce_ambush' ||
      seq === 'toy_play'
    ) {
      this.bridge.onMoodEvent?.('zara', 'partner_play');
      this.bridge.onMoodEvent?.('ash', 'partner_play');
    } else if (seq === 'mild_disagreement') {
      this.bridge.onMoodEvent?.('zara', 'partner_disagreement');
      this.bridge.onMoodEvent?.('ash', 'partner_disagreement');
    } else if (seq === 'reconcile') {
      this.bridge.onMoodEvent?.('zara', 'partner_reconcile');
      this.bridge.onMoodEvent?.('ash', 'partner_reconcile');
    }

    // Role reversal: Zara initiates most chases/ambushes, Ash initiates most affection,
    // yet either cat can surprise the other!
    const initiator: PetId =
      seq === 'pounce_ambush' || seq === 'toy_play'
        ? 'zara'
        : seq === 'playful_chase' || seq === 'play_wrestle'
          ? Math.random() < 0.72
            ? 'zara'
            : 'ash'
          : seq === 'head_rub' || seq === 'cuddle_together' || seq === 'slow_blink_exchange'
            ? Math.random() < 0.68
              ? 'ash'
              : 'zara'
            : Math.random() < 0.5
              ? 'zara'
              : 'ash';

    const partner: PetId = initiator === 'zara' ? 'ash' : 'zara';
    const meetX = clampX((zk.x + ak.x) * 0.5, vw);

    // Update RelationshipMemory meaningfully
    const updatedMemory: RelationshipMemory = {
      ...mem,
      lastInitiator: initiator,
      lastMutualActionAt: now,
      recentPlayCount:
        seq === 'playful_chase' || seq === 'play_wrestle' || seq === 'pounce_ambush' || seq === 'toy_play'
          ? mem.recentPlayCount + 1
          : Math.max(0, mem.recentPlayCount - 1),
      recentAffectionCount:
        seq === 'cuddle_together' || seq === 'mutual_groom' || seq === 'head_rub' || seq === 'nose_greeting' || seq === 'reconcile'
          ? mem.recentAffectionCount + 1
          : mem.recentAffectionCount,
      restingTogether: seq === 'cuddle_together' || seq === 'sleep_together',
      walkedAwayBy: seq === 'reconcile' ? null : mem.walkedAwayBy,
      willingness: {
        zara: Math.max(30, Math.min(100, mem.willingness.zara + (seq === 'mild_disagreement' ? -15 : 6))),
        ash: Math.max(30, Math.min(100, mem.willingness.ash + (seq === 'mild_disagreement' ? -18 : 5))),
      },
    };

    const durationBySeq: Record<RelationshipSequence, number> = {
      playful_chase: 9400,
      play_wrestle: 10200,
      cuddle_together: 13500,
      pounce_ambush: 7800,
      mild_disagreement: 7200,
      reconcile: 8400,
      mutual_groom: 12400,
      nose_greeting: 6800,
      head_rub: 7400,
      slow_blink_exchange: 7200,
      sit_side_by_side: 8200,
      following: 7000,
      toy_play: 8200,
      watch_sleeping: 11500,
      sleep_together: 14000,
      wake_together: 8600,
      playful_startle: 6400,
      look_at_reader: 6600,
    };

    const durationMs = durationBySeq[seq] ?? 8000;
    this.bridge.setRelationship({
      activeSequence: seq,
      startedAt: now,
      durationMs,
      step: 0,
      initiator,
      affectionScore: Math.max(
        25,
        Math.min(100, rel.affectionScore + (seq === 'mild_disagreement' ? -6 : 5))
      ),
      lastSequenceAt: now,
      lastSequenceType: seq,
      memory: updatedMemory,
    });

    // Clear activeSequence tag cleanly when duration concludes
    this.scheduleBeat(token, durationMs, () => {
      const curr = this.bridge.getRelationship();
      if (curr.activeSequence === seq) {
        this.bridge.setRelationship({ ...curr, activeSequence: null });
      }
    });

    // =========================================================================
    // 1. 12-BEAT PLAYFUL CHASE (Zara OR Ash initiates!)
    // =========================================================================
    if (seq === 'playful_chase') {
      const runner = initiator;
      const chaser = partner;
      const runnerPos = this.bridge.physics.get(runner);
      const chaserPos = this.bridge.physics.get(chaser);

      const goingRight = runnerPos.x < vw * 0.5;
      const farX = goingRight ? Math.min(vw - 140, vw * 0.8) : Math.max(110, vw * 0.18);
      const reboundX = goingRight ? Math.max(130, vw * 0.34) : Math.min(vw - 180, vw * 0.66);

      // Beat 1-3: Runner notices partner & drops into stalking crouch tension
      this.bridge.setPetStateMeta(runner, 'PLAYING', 'crouch_stalk', 900, {
        facing: chaserPos.x >= runnerPos.x ? 'right' : 'left',
        microCue: 'exclaim',
      });
      this.bridge.setPetStateMeta(chaser, 'OBSERVING', 'curious', 1100, {
        facing: runnerPos.x >= chaserPos.x ? 'right' : 'left',
      });

      // Beat 4: Sudden high-speed burst sprint with zigzag curve + mid-run leap!
      this.scheduleBeat(token, 720, () => {
        const start = this.bridge.physics.get(runner);
        const path = buildSprintPath(
          { x: start.x, y: start.y },
          { x: farX, y: floorY },
          'sprint',
          { zigzag: true, includeJump: !this.bridge.isReducedMotion() }
        );
        this.bridge.moveCatAlongWaypoints(runner, path, 'SPRINTING', 3400, { surface: 'floor' });
        this.bridge.playSound(runner, 'chirp');
        this.bridge.triggerChoreographyDialogue('two_cat_chase');
      });

      // Beat 5-6: Chaser perks up excitedly and accelerates in hot pursuit!
      this.scheduleBeat(token, 960, () => {
        this.bridge.setPetStateMeta(chaser, 'PLAYING', 'excited_perk', 340, {
          facing: goingRight ? 'right' : 'left',
          microCue: 'exclaim',
        });
      });

      this.scheduleBeat(token, 1260, () => {
        const cStart = this.bridge.physics.get(chaser);
        const pursueX = clampX(farX + (goingRight ? -gap * 0.95 : gap * 0.95), vw);
        const chasePath = buildSprintPath(
          { x: cStart.x, y: cStart.y },
          { x: pursueX, y: floorY },
          'sprint',
          { zigzag: false, includeJump: false }
        );
        this.bridge.moveCatAlongWaypoints(chaser, chasePath, 'SPRINTING', 3300, { surface: 'floor' });
      });

      // Beat 7-8: Runner pauses, glances back teasingly, then darts in a sharp turn-pivot rebound!
      this.scheduleBeat(token, 3350, () => {
        this.bridge.setPetStateMeta(runner, 'PLAYING', 'glance_back', 850, {
          facing: goingRight ? 'right' : 'left',
        });
      });

      this.scheduleBeat(token, 4150, () => {
        const rNow = this.bridge.physics.get(runner);
        const cNow = this.bridge.physics.get(chaser);
        const reboundPath = buildSprintPath(
          { x: rNow.x, y: rNow.y },
          { x: reboundX, y: floorY },
          'sprint',
          { zigzag: true, includeJump: false }
        );
        this.bridge.moveCatAlongWaypoints(runner, reboundPath, 'SPRINTING', 2400, { surface: 'floor' });

        const catchX = clampX(reboundX + (goingRight ? gap * 0.85 : -gap * 0.85), vw);
        this.bridge.moveCatAlongWaypoints(
          chaser,
          [{ x: catchX, y: floorY, speedTier: 'sprint' }],
          'SPRINTING',
          2600,
          { surface: 'floor' }
        );
        if (Math.hypot(rNow.x - cNow.x, rNow.y - cNow.y) < 120) {
          this.bridge.playSound(chaser, 'trill');
        }
      });

      // Beat 9-11: Braking catch-up + playful paw exchange!
      this.scheduleBeat(token, 6450, () => {
        const rPos = this.bridge.physics.get(runner);
        const cPos = this.bridge.physics.get(chaser);
        const runnerLeft = rPos.x <= cPos.x;
        this.bridge.setPetStateMeta(runner, 'PLAYING', 'swat_lunge', 1800, {
          facing: runnerLeft ? 'right' : 'left',
          microCue: 'none',
        });
        this.bridge.setPetStateMeta(chaser, 'PLAYING', 'playful_paw', 1800, {
          facing: runnerLeft ? 'left' : 'right',
        });
        this.bridge.playSound(runner, 'paw');
      });

      // Beat 12: Happy settle & coat shake
      this.scheduleBeat(token, 8300, () => {
        this.bridge.setPetStateMeta(runner, 'RESTING', 'lie_sphinx', 3400);
        this.bridge.setPetStateMeta(chaser, 'WAKING', 'wake_shake', 1200);
      });
      return true;
    }

    // =========================================================================
    // 2. PLAY-FIGHTING & GENTLE WRESTLING (approach -> swat -> roll -> tumble -> pounce -> settle)
    // =========================================================================
    if (seq === 'play_wrestle') {
      const leftX = clampX(meetX - gap * 0.42, vw);
      const rightX = clampX(leftX + gap * 0.82, vw);

      // Beat 1: Both trot into sparring distance
      this.bridge.moveCatAlongWaypoints(
        'zara',
        [{ x: leftX, y: floorY, speedTier: 'trot', facingOnArrive: 'right' }],
        'TROTTING',
        2000,
        { surface: 'floor' }
      );
      this.bridge.moveCatAlongWaypoints(
        'ash',
        [{ x: rightX, y: floorY, speedTier: 'trot', facingOnArrive: 'left' }],
        'TROTTING',
        2000,
        { surface: 'floor' }
      );

      // Beat 2: Mutual crouch & playful swat lunge
      this.scheduleBeat(token, 1550, () => {
        this.bridge.setPetStateMeta('zara', 'PLAYING', 'swat_lunge', 1200, { facing: 'right' });
        this.bridge.setPetStateMeta('ash', 'PLAYING', 'crouch_stalk', 1200, { facing: 'left' });
        this.bridge.playSound('zara', 'chirp');
      });

      // Beat 3: Reciprocal swat & drop onto sides!
      this.scheduleBeat(token, 2750, () => {
        this.bridge.setPetStateMeta('ash', 'PLAYING', 'swat_lunge', 950, { facing: 'left' });
        this.bridge.setPetStateMeta('zara', 'WRESTLING', 'roll_side', 1050, { facing: 'right' });
      });

      // Beat 4: Full gentle tumbling wrestle together!
      this.scheduleBeat(token, 3750, () => {
        const snugLeft = clampX(meetX - 24, vw);
        const snugRight = clampX(meetX + 24, vw);
        this.bridge.physics.patch('zara', { x: snugLeft, y: floorY });
        this.bridge.physics.patch('ash', { x: snugRight, y: floorY });
        this.bridge.setPetStateMeta('zara', 'WRESTLING', 'wrestle', 2900, {
          facing: 'right',
          microCue: 'none',
        });
        this.bridge.setPetStateMeta('ash', 'WRESTLING', 'wrestle', 2900, {
          facing: 'left',
          microCue: 'none',
        });
        this.bridge.playSound('ash', 'trill');
      });

      // Beat 5: Playful pounce hop break-away!
      this.scheduleBeat(token, 6700, () => {
        const hopX = clampX(meetX - (vw < 640 ? 95 : 145), vw);
        this.bridge.jumpCatTo('zara', hopX, floorY, 56, 'pounce', 'floor');
        this.bridge.setPetStateMeta('ash', 'PLAYING', 'roll_side', 1400, { facing: 'left' });
      });

      // Beat 6: Shake out fluffy coats & groom calmly
      this.scheduleBeat(token, 8300, () => {
        this.bridge.setPetStateMeta('zara', 'WAKING', 'wake_shake', 1100, { facing: 'right' });
        this.bridge.setPetStateMeta('ash', 'GROOMING', 'groom_face', 3200, { facing: 'left' });
        if (Math.random() < 0.45) {
          this.bridge.triggerChoreographyDialogue('play_finish');
        }
      });
      return true;
    }

    // =========================================================================
    // 3. AFFECTION, MUTUAL GROOMING & CUDDLING TOGETHER
    // =========================================================================
    if (seq === 'cuddle_together') {
      const leftX = clampX(meetX - 30, vw);
      const rightX = clampX(leftX + 58, vw);

      // Beat 1: Walk warmly toward each other
      this.bridge.moveCatAlongWaypoints(
        'ash',
        [{ x: leftX, y: floorY, speedTier: 'normal', facingOnArrive: 'right' }],
        'WALKING',
        2200,
        { surface: 'floor' }
      );
      this.bridge.moveCatAlongWaypoints(
        'zara',
        [{ x: rightX, y: floorY, speedTier: 'normal', facingOnArrive: 'left' }],
        'WALKING',
        2200,
        { surface: 'floor' }
      );

      // Beat 2: Nose-to-nose greeting & head rub
      this.scheduleBeat(token, 1950, () => {
        this.bridge.setPetStateMeta('ash', 'AFFECTIONATE', 'nose_greet', 1400, {
          facing: 'right',
          microCue: 'heart',
        });
        this.bridge.setPetStateMeta('zara', 'AFFECTIONATE', 'nose_greet', 1400, {
          facing: 'left',
          microCue: 'heart',
        });
        this.bridge.playSound('ash', 'purr');
        this.bridge.triggerChoreographyDialogue('two_cat_cuddle');
      });

      // Beat 3: Head rub & gentle partner grooming (ANIM-09 Ash grooming Zara)
      this.scheduleBeat(token, 3400, () => {
        this.bridge.setPetStateMeta('ash', 'GROOMING', 'groom_partner', 2400, {
          facing: 'right',
          purring: true,
          microCue: 'heart',
        });
        this.bridge.setPetStateMeta('zara', 'AFFECTIONATE', 'head_rub', 2400, {
          facing: 'left',
          purring: true,
          slowBlinking: true,
        });
      });

      // Beat 4: Snuggle closely & curl up together!
      this.scheduleBeat(token, 5900, () => {
        this.bridge.physics.patch('ash', { x: clampX(meetX - 20, vw), y: floorY });
        this.bridge.physics.patch('zara', { x: clampX(meetX + 20, vw), y: floorY });
        this.bridge.setPetStateMeta('ash', 'CUDDLING', 'cuddle_curl', 4200, {
          facing: 'right',
          purring: true,
          microCue: 'heart',
        });
        this.bridge.setPetStateMeta('zara', 'CUDDLING', 'cuddle_curl', 4200, {
          facing: 'left',
          purring: true,
          microCue: 'purr',
        });
      });

      // Beat 5: Drift off into cozy shared sleep
      this.scheduleBeat(token, 10200, () => {
        this.bridge.setPetStateMeta('ash', 'SLEEPING', 'sleep', 8500, {
          facing: 'right',
          microCue: 'zzz',
        });
        this.bridge.setPetStateMeta('zara', 'SLEEPING', 'sleep', 8500, {
          facing: 'left',
          microCue: 'zzz',
        });
      });
      return true;
    }

    // =========================================================================
    // 4. POUNCE AMBUSH (Hide & Peek -> Stalk -> Parabolic Pounce -> Startled Hop -> Roll!)
    // =========================================================================
    if (seq === 'pounce_ambush') {
      const ashPos = this.bridge.physics.get('ash');
      const hideSpot = pickSafeSpotForCat('zara', ctx, { preferHide: true, avoidPos: ashPos });

      // Beat 1: Zara dashes to hide/peek spot while Ash sits calmly
      this.bridge.moveCatAlongWaypoints(
        'zara',
        [{ x: hideSpot.x, y: hideSpot.y, speedTier: 'trot', clipOnArrive: 'hide_peek' }],
        'HIDING',
        1800,
        { surface: hideSpot.surface }
      );
      this.bridge.setPetStateMeta('ash', 'RESTING', 'lie_sphinx', 3500, {
        facing: hideSpot.x < ashPos.x ? 'right' : 'left',
      });

      // Beat 2: Zara peeks playfully from behind the margin
      this.scheduleBeat(token, 1650, () => {
        const aNow = this.bridge.physics.get('ash');
        this.bridge.setPetStateMeta('zara', 'HIDING', 'hide_peek', 1200, {
          facing: aNow.x >= hideSpot.x ? 'right' : 'left',
          microCue: 'question',
        });
      });

      // Beat 3: Zara springs out with a real parabolic pounce!
      this.scheduleBeat(token, 2900, () => {
        const aNow = this.bridge.physics.get('ash');
        const landX = clampX(aNow.x + (hideSpot.x < aNow.x ? -66 : 66), vw);
        this.bridge.jumpCatTo('zara', landX, aNow.y, 76, 'pounce', 'floor');
        this.bridge.playSound('zara', 'chirp');
      });

      // Beat 4: Ash gives a genuine startled hop!
      this.scheduleBeat(token, 3650, () => {
        const aNow = this.bridge.physics.get('ash');
        const hopBackX = clampX(aNow.x + (hideSpot.x < aNow.x ? 48 : -48), vw);
        this.bridge.jumpCatTo('ash', hopBackX, aNow.y, 44, 'leap', 'floor');
        this.bridge.setPetStateMeta('ash', 'STARTLED', 'startled', 1400, {
          microCue: 'exclaim',
        });
        this.bridge.playSound('ash', 'chirp');
      });

      // Beat 5: Zara rolls belly-up teasingly, Ash shakes his head
      this.scheduleBeat(token, 4750, () => {
        this.bridge.setPetStateMeta('zara', 'PLAYING', 'roll_side', 2400);
        this.bridge.setPetStateMeta('ash', 'OBSERVING', 'annoyed', 2200);
      });
      return true;
    }

    // =========================================================================
    // 5. MILD DISAGREEMENT & HEALTHY FELINE BOUNDARY
    // =========================================================================
    if (seq === 'mild_disagreement') {
      const grumpy = partner;
      const other = initiator;
      const gPos = this.bridge.physics.get(grumpy);
      const approachX = clampX(gPos.x + (gPos.x > vw * 0.5 ? -72 : 72), vw);

      // Update memory so they reconcile later!
      const currRel = this.bridge.getRelationship();
      this.bridge.setRelationship({
        ...currRel,
        memory: {
          ...currRel.memory,
          walkedAwayBy: grumpy,
          walkedAwayUntil: now + 22000,
          disagreementCount: currRel.memory.disagreementCount + 1,
        },
      });

      // Beat 1: Other trots over cheerfully
      this.bridge.moveCatAlongWaypoints(
        other,
        [{ x: approachX, y: gPos.y, speedTier: 'trot' }],
        'TROTTING',
        1600
      );

      // Beat 2: Partner flattens ears in mild feline annoyance
      this.scheduleBeat(token, 1450, () => {
        this.bridge.setPetStateMeta(grumpy, 'ANNOYED', 'annoyed', 1400, {
          facing: approachX >= gPos.x ? 'right' : 'left',
          microCue: 'annoyed',
        });
        this.bridge.setPetStateMeta(other, 'OBSERVING', 'curious', 1600, {
          facing: approachX >= gPos.x ? 'left' : 'right',
          microCue: 'question',
        });
      });

      // Beat 3: Turn away indignantly & walk off to a calm spot
      this.scheduleBeat(token, 2900, () => {
        this.bridge.setPetStateMeta(grumpy, 'ANNOYED', 'turn_away', 1000);
      });

      this.scheduleBeat(token, 3950, () => {
        const awaySpot = pickSafeSpotForCat(grumpy, ctx, { avoidPos: this.bridge.physics.get(other), minDistPx: 220 });
        this.bridge.moveCatAlongWaypoints(
          grumpy,
          [{ x: awaySpot.x, y: awaySpot.y, speedTier: 'normal', clipOnArrive: 'turn_away' }],
          'WALKING',
          2600,
          { surface: awaySpot.surface }
        );
        this.bridge.setPetStateMeta(other, 'OBSERVING', 'glance_back', 2400);
      });
      return true;
    }

    // =========================================================================
    // 6. GENTLE RECONCILIATION AFTER A BOUNDARY
    // =========================================================================
    if (seq === 'reconcile') {
      const shy = mem.walkedAwayBy ?? 'ash';
      const peacemaker: PetId = shy === 'ash' ? 'zara' : 'ash';
      const shyPos = this.bridge.physics.get(shy);
      const meetSpotX = clampX(shyPos.x + (shyPos.x > vw * 0.5 ? -64 : 64), vw);

      // Beat 1: Peacemaker approaches softly at slow walk
      this.bridge.moveCatAlongWaypoints(
        peacemaker,
        [{ x: meetSpotX, y: shyPos.y, speedTier: 'slow' }],
        'RECONCILING',
        2600
      );

      // Beat 2: Gentle nose touch & head rub forgiveness
      this.scheduleBeat(token, 2400, () => {
        const shyRight = shyPos.x >= meetSpotX;
        this.bridge.setPetStateMeta(peacemaker, 'RECONCILING', 'nose_greet', 1800, {
          facing: shyRight ? 'right' : 'left',
          microCue: 'heart',
        });
        this.bridge.setPetStateMeta(shy, 'AFFECTIONATE', 'head_rub', 2200, {
          facing: shyRight ? 'left' : 'right',
          slowBlinking: true,
          microCue: 'heart',
        });
        this.bridge.playSound(shy, 'purr');
        this.bridge.triggerChoreographyDialogue('two_cat_cuddle');
      });

      // Beat 3: Settle warmly side by side
      this.scheduleBeat(token, 4600, () => {
        this.bridge.setPetStateMeta(peacemaker, 'CUDDLING', 'lie_sphinx', 3800, { purring: true });
        this.bridge.setPetStateMeta(shy, 'CUDDLING', 'cuddle_curl', 3800, { purring: true, microCue: 'heart' });
      });
      return true;
    }

    // =========================================================================
    // 7. WAKE UP TOGETHER & PLAY (two_cat_wake_play synced with T-EVT-WAKE 047→050)
    // =========================================================================
    if (seq === 'wake_together') {
      const leftX = clampX(meetX - 32, vw);
      const rightX = clampX(leftX + 64, vw);
      this.bridge.physics.patch('zara', { x: leftX, y: floorY });
      this.bridge.physics.patch('ash', { x: rightX, y: floorY });

      // Synchronized T-EVT-WAKE (047→050):
      // 047 Zara (playful_paw) -> 048 Ash (wake_shake) -> 049 Zara (swat_lunge) -> 050 Ash (roll_side)
      this.bridge.triggerChoreographyDialogue('two_cat_wake_play');

      // Beat 1: Zara gently paws sleeping Ash ("Are you awake?")
      this.bridge.setPetStateMeta('zara', 'PLAYING', 'playful_paw', 2000, {
        facing: 'right',
        microCue: 'question',
      });
      this.bridge.setPetStateMeta('ash', 'SLEEPING', 'sleep', 2000, {
        facing: 'left',
        microCue: 'zzz',
      });
      this.bridge.playSound('zara', 'chirp');

      // Beat 2: Ash wakes up with a coat shake ("I was. Until you asked.")
      this.scheduleBeat(token, 2050, () => {
        this.bridge.setPetStateMeta('ash', 'WAKING', 'wake_shake', 2050, {
          facing: 'left',
          microCue: 'annoyed',
        });
        this.bridge.setPetStateMeta('zara', 'PLAYING', 'excited_perk', 2050, {
          facing: 'right',
        });
      });

      // Beat 3: Zara lunges playfully ("Good. Let's play!")
      this.scheduleBeat(token, 4150, () => {
        this.bridge.setPetStateMeta('zara', 'PLAYING', 'swat_lunge', 2050, {
          facing: 'right',
        });
        this.bridge.setPetStateMeta('ash', 'STRETCHING', 'stretch', 2050, {
          facing: 'left',
        });
        this.bridge.playSound('zara', 'chirp');
      });

      // Beat 4: Ash rolls onto his side ("I knew I should have kept sleeping.")
      this.scheduleBeat(token, 6250, () => {
        this.bridge.setPetStateMeta('ash', 'PLAYING', 'roll_side', 2300, {
          facing: 'left',
        });
        this.bridge.setPetStateMeta('zara', 'STRETCHING', 'stretch', 2300, {
          facing: 'right',
        });
      });
      return true;
    }

    // =========================================================================
    // 8. RECIPROCAL MUTUAL GROOMING (5-Phase Sequence with ANIM-09 & ANIM-10)
    //    1) Ash approaches Zara (walk_side -> nose_greet)
    //    2) Ash visibly grooms Zara's head/cheek (groom_partner ANIM-09)
    //    3) Zara responds affectionately (head_rub)
    //    4) Zara reciprocates grooming Ash's head/cheek (groom_partner ANIM-10)
    //    5) Both settle comfortably together (cuddle_curl / lie_sphinx)
    // =========================================================================
    if (seq === 'mutual_groom') {
      const zaraSpotX = clampX(meetX - 24, vw);
      const ashApproachX = clampX(zaraSpotX + 52, vw);

      // Phase 1: Ash approaches Zara closely & exchanges a gentle nose greeting
      this.bridge.moveCatAlongWaypoints(
        'zara',
        [{ x: zaraSpotX, y: floorY, speedTier: 'slow', facingOnArrive: 'right', clipOnArrive: 'nose_greet' }],
        'WALKING',
        1800,
        { surface: 'floor' }
      );
      this.bridge.moveCatAlongWaypoints(
        'ash',
        [{ x: ashApproachX, y: floorY, speedTier: 'normal', facingOnArrive: 'left', clipOnArrive: 'nose_greet' }],
        'WALKING',
        1800,
        { surface: 'floor' }
      );

      // Phase 2: Ash leans in closely to visibly groom Zara's head/cheek (ANIM-09)
      this.scheduleBeat(token, 1950, () => {
        const contactAshX = clampX(zaraSpotX + 46, vw);
        this.bridge.physics.patch('zara', { x: zaraSpotX, y: floorY });
        this.bridge.physics.patch('ash', { x: contactAshX, y: floorY });
        this.bridge.setPetStateMeta('ash', 'GROOMING', 'groom_partner', 2600, {
          facing: 'left',
          purring: true,
          microCue: 'heart',
        });
        this.bridge.setPetStateMeta('zara', 'AFFECTIONATE', 'affectionate', 2600, {
          facing: 'right',
          purring: true,
          slowBlinking: true,
        });
        this.bridge.playSound('ash', 'purr');
      });

      // Phase 3: Zara responds affectionately with a gentle cheek/head rub lean
      this.scheduleBeat(token, 4650, () => {
        this.bridge.setPetStateMeta('zara', 'AFFECTIONATE', 'head_rub', 1750, {
          facing: 'right',
          purring: true,
          microCue: 'heart',
        });
        this.bridge.setPetStateMeta('ash', 'AFFECTIONATE', 'affectionate', 1750, {
          facing: 'left',
          slowBlinking: true,
          purring: true,
        });
        this.bridge.playSound('zara', 'purr');
      });

      // Phase 4: Zara reciprocates by leaning in to groom Ash's head/cheek (ANIM-10)
      this.scheduleBeat(token, 6500, () => {
        this.bridge.setPetStateMeta('zara', 'GROOMING', 'groom_partner', 2600, {
          facing: 'right',
          purring: true,
          microCue: 'heart',
        });
        this.bridge.setPetStateMeta('ash', 'AFFECTIONATE', 'affectionate', 2600, {
          facing: 'left',
          slowBlinking: true,
          purring: true,
        });
        this.bridge.playSound('ash', 'purr');
      });

      // Phase 5: Both settle warmly side-by-side
      this.scheduleBeat(token, 9200, () => {
        this.bridge.setPetStateMeta('zara', 'CUDDLING', 'cuddle_curl', 3100, {
          facing: 'right',
          purring: true,
          microCue: 'heart',
        });
        this.bridge.setPetStateMeta('ash', 'CUDDLING', 'lie_sphinx', 3100, {
          facing: 'left',
          purring: true,
          slowBlinking: true,
        });
      });
      return true;
    }

    // =========================================================================
    // 9. NOSE GREETING & HEAD RUB
    // =========================================================================
    if (seq === 'nose_greeting' || seq === 'head_rub') {
      const leftX = clampX(meetX - 36, vw);
      const rightX = clampX(leftX + 70, vw);
      this.bridge.moveCatAlongWaypoints('zara', [{ x: leftX, y: floorY, speedTier: 'normal' }], 'WALKING', 2000);
      this.bridge.moveCatAlongWaypoints('ash', [{ x: rightX, y: floorY, speedTier: 'normal' }], 'FOLLOWING', 2000);

      this.scheduleBeat(token, 1900, () => {
        const clip: PetAnimationClip = seq === 'nose_greeting' ? 'nose_greet' : 'head_rub';
        this.bridge.setPetStateMeta('ash', 'AFFECTIONATE', clip, 3800, {
          facing: 'left',
          microCue: 'heart',
          purring: true,
        });
        this.bridge.playSound('ash', 'trill');

        // Zara decides independently: 78% affectionate reciprocation, 22% mischievous dash!
        if (seq === 'nose_greeting' || Math.random() < 0.78) {
          this.bridge.setPetStateMeta('zara', 'AFFECTIONATE', clip, 3800, {
            facing: 'right',
            microCue: 'heart',
            purring: true,
          });
          if (Math.random() < 0.45) {
            this.bridge.triggerChoreographyDialogue('two_cat_cuddle');
          }
        } else {
          const fleeX = leftX > vw * 0.45 ? 115 : vw - 160;
          this.bridge.moveCatAlongWaypoints(
            'zara',
            buildSprintPath({ x: leftX, y: floorY }, { x: fleeX, y: floorY }, 'sprint', { zigzag: true }),
            'SPRINTING',
            2600
          );
          this.bridge.triggerChoreographyDialogue('two_cat_chase');
        }
      });
      return true;
    }

    // =========================================================================
    // 10. SLOW BLINK EXCHANGE
    // =========================================================================
    if (seq === 'slow_blink_exchange') {
      const ashTargetX = clampX(zk.x + (zk.x > vw * 0.5 ? -gap : gap), vw);
      this.bridge.moveCatAlongWaypoints('ash', [{ x: ashTargetX, y: floorY, speedTier: 'slow' }], 'FOLLOWING', 2000);
      this.scheduleBeat(token, 1900, () => {
        const ashRight = this.bridge.physics.get('ash').x > this.bridge.physics.get('zara').x;
        this.bridge.setPetStateMeta('ash', 'AFFECTIONATE', 'affectionate', 4600, {
          facing: ashRight ? 'left' : 'right',
          slowBlinking: true,
          microCue: 'blink',
        });
        this.bridge.setPetStateMeta('zara', 'OBSERVING', 'curious', 1500, {
          facing: ashRight ? 'right' : 'left',
        });
        this.scheduleBeat(token, 1500, () => {
          this.bridge.setPetStateMeta('zara', 'AFFECTIONATE', 'affectionate', 3200, {
            facing: ashRight ? 'right' : 'left',
            slowBlinking: true,
            microCue: 'heart',
          });
        });
      });
      return true;
    }

    // =========================================================================
    // 11. ANIMATED YARN TOY PLAY (Real bouncing ball physics!)
    // =========================================================================
    if (seq === 'toy_play') {
      const toyX = clampX(meetX, vw);
      const toyY = floorY - 12;
      this.bridge.setToy(() => ({ active: true, x: toyX, y: toyY, vx: 0, vy: 0, rotation: 0 }));
      this.bridge.moveCatAlongWaypoints('zara', [{ x: clampX(toyX - 58, vw), y: floorY, speedTier: 'trot' }], 'PLAYING', 1800);
      this.bridge.moveCatAlongWaypoints('ash', [{ x: clampX(toyX + 74, vw), y: floorY, speedTier: 'normal' }], 'OBSERVING', 1900);

      this.scheduleBeat(token, 1750, () => {
        this.bridge.setPetStateMeta('zara', 'PLAYING', 'swat_lunge', 2200, { facing: 'right' });
        this.bridge.setToy((prev) => ({ ...prev, x: prev.x + 36, rotation: prev.rotation + 165 }));
        this.bridge.playSound('zara', 'chirp');
      });

      this.scheduleBeat(token, 3500, () => {
        this.bridge.setPetStateMeta('ash', 'PLAYING', 'playful_paw', 2400, { facing: 'left' });
        this.bridge.setToy((prev) => ({ ...prev, x: prev.x - 42, rotation: prev.rotation - 190 }));
        this.bridge.playSound('ash', 'paw');
      });

      this.scheduleBeat(token, 5400, () => {
        const targetX = clampX(toyX - 24, vw);
        this.bridge.jumpCatTo('zara', targetX, floorY, 52, 'pounce', 'floor');
      });

      this.scheduleBeat(token, 7400, () => {
        this.bridge.setToy(() => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, rotation: 0 }));
      });
      return true;
    }

    // =========================================================================
    // 12. REMAINING SEQUENCES (sit_side_by_side, sleep_together, watch_sleeping, following, look_at_reader)
    // =========================================================================
    if (seq === 'sleep_together') {
      const leftX = clampX(meetX - 24, vw);
      const rightX = clampX(leftX + 48, vw);
      this.bridge.moveCatAlongWaypoints('ash', [{ x: leftX, y: floorY, speedTier: 'slow' }], 'WALKING', 2200);
      this.bridge.moveCatAlongWaypoints('zara', [{ x: rightX, y: floorY, speedTier: 'slow' }], 'WALKING', 2200);
      this.scheduleBeat(token, 2100, () => {
        this.bridge.setPetStateMeta('ash', 'SLEEPING', 'sleep', 11500, { facing: 'right', microCue: 'zzz' });
        this.bridge.setPetStateMeta('zara', 'SLEEPING', 'sleep', 11500, { facing: 'left', microCue: 'zzz' });
      });
      return true;
    }

    if (seq === 'watch_sleeping') {
      const sleeper: PetId = Math.random() < 0.65 ? 'ash' : 'zara';
      const watcher: PetId = sleeper === 'ash' ? 'zara' : 'ash';
      const sx = this.bridge.physics.get(sleeper).x;
      this.bridge.setPetStateMeta(sleeper, 'SLEEPING', 'sleep', 11000, { microCue: 'zzz' });
      const wx = clampX(sx + (sx > vw * 0.5 ? -gap : gap), vw);
      this.bridge.moveCatAlongWaypoints(watcher, [{ x: wx, y: floorY, speedTier: 'slow' }], 'OBSERVING', 2100);
      this.scheduleBeat(token, 2000, () => {
        this.bridge.setPetStateMeta(watcher, 'OBSERVING', 'lie_sphinx', 7200, {
          facing: wx > sx ? 'left' : 'right',
        });
      });
      return true;
    }

    if (seq === 'following') {
      const dest = pickSafeSpotForCat('zara', ctx, { preferElevated: Math.random() < 0.35 });
      const jumpPx = dest.preferredJumpPx && !this.bridge.isReducedMotion() ? dest.preferredJumpPx : undefined;
      this.bridge.moveCatAlongWaypoints(
        'zara',
        [{ x: dest.x, y: dest.y, speedTier: 'trot', jumpArcPx: jumpPx }],
        'EXPLORING',
        2600,
        { surface: dest.surface }
      );
      this.scheduleBeat(token, 650, () => {
        const offset = dest.x > vw * 0.5 ? -gap : gap;
        this.bridge.moveCatAlongWaypoints(
          'ash',
          [{ x: clampX(dest.x + offset, vw), y: dest.y, speedTier: 'normal', jumpArcPx: jumpPx }],
          'FOLLOWING',
          3000,
          { surface: dest.surface }
        );
      });
      return true;
    }

    // sit_side_by_side / look_at_reader
    const leftX = clampX(meetX - gap * 0.45, vw);
    const rightX = clampX(leftX + gap * 0.9, vw);
    this.bridge.moveCatAlongWaypoints('zara', [{ x: leftX, y: floorY, speedTier: 'normal' }], 'WALKING', 2100);
    this.bridge.moveCatAlongWaypoints('ash', [{ x: rightX, y: floorY, speedTier: 'normal' }], 'WALKING', 2100);
    this.scheduleBeat(token, 2050, () => {
      const clip: PetAnimationClip = seq === 'look_at_reader' ? 'idle_front' : 'lie_sphinx';
      this.bridge.setPetStateMeta('zara', 'SITTING', clip, 5800, { facing: 'front' });
      this.bridge.setPetStateMeta('ash', 'SITTING', clip, 5800, { facing: 'front' });
    });
    return true;
  }

  /**
   * Expanded Independent Solo Behaviour Selector covering all 24 Zara actions & 25 Ash actions
   * (slow majestic walk, normal walk, fast trot, spontaneous sprint + glance back, parabolic perch jump,
   * sniff curiously, hide/peek, roll onto side, bow stretch, wash paws, wash face, lie sphinx,
   * sleep, wake & coat-shake, search for partner, follow partner).
   */
  public runSoloBehaviourForCat(petId: PetId): void {
    const pets = this.bridge.getPets();
    const p = pets[petId];
    const partnerId: PetId = petId === 'zara' ? 'ash' : 'zara';
    const partner = pets[partnerId];
    const ctx = this.bridge.getContext();
    const now = Date.now();
    const isZara = petId === 'zara';
    const reduced = this.bridge.isReducedMotion();
    const k = this.bridge.physics.get(petId);
    const pk = this.bridge.physics.get(partnerId);
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;

    // Wake up gracefully with coat shake + stretch if waking from SLEEPING!
    if (p.state === 'SLEEPING') {
      this.bridge.setPetStateMeta(petId, 'WAKING', 'wake_shake', 1350);
      window.setTimeout(() => {
        if (this.bridge.getPets()[petId].state === 'WAKING') {
          this.bridge.setPetStateMeta(petId, 'STRETCHING', 'stretch', 2600);
        }
      }, 1350);
      return;
    }

    const idleSeconds = (now - ctx.lastUserActivityAt) / 1000;
    const isCalmSection =
      ctx.section === 'things-we-hold-dear' ||
      ctx.activeChapterId === 'our-first-date' ||
      ctx.activeChapterId === 'the-day-of-raised-hands';
    const isPlayfulSection =
      ctx.activeChapterId === 'the-game-that-changed-things' ||
      ctx.activeChapterId === 'our-outings' ||
      ctx.section === 'home';

    // If partner is absent, periodically search & look around for them
    if (!partner.present && Math.random() < 0.25) {
      this.bridge.setPetStateMeta(petId, 'OBSERVING', 'glance_back', 4200, {
        microCue: 'question',
      });
      return;
    }

    type SoloAction =
      | 'explore_walk'
      | 'explore_trot'
      | 'spontaneous_sprint'
      | 'jump_to_perch'
      | 'sniff_curiously'
      | 'hide_peek'
      | 'roll_playful'
      | 'bow_stretch'
      | 'groom_paws'
      | 'groom_face'
      | 'lie_sphinx'
      | 'sit_proud'
      | 'sleep'
      | 'follow_partner'
      | 'playful_paw';

    // Use utility-based PetBehaviourDirector when mood snapshots are available
    let action: SoloAction;
    if (this.bridge.getMoods) {
      const mood = this.bridge.getMoods()[petId];
      const soloPick = this.director.pickSoloBehaviour(petId, mood, ctx, reduced);
      this.bridge.onBehaviourRecorded?.(petId, soloPick);
      switch (soloPick) {
        case 'explore_room':
          action =
            !reduced && isZara && Math.random() < 0.35
              ? 'explore_trot'
              : !reduced && vw >= 860 && Math.random() < 0.28
                ? 'jump_to_perch'
                : 'explore_walk';
          break;
        case 'playful_pounce':
          action = !reduced && isZara && Math.random() < 0.4 ? 'spontaneous_sprint' : 'playful_paw';
          break;
        case 'peek_from_edge':
          action = vw >= 860 && !reduced ? 'hide_peek' : 'sniff_curiously';
          break;
        case 'groom_self':
          action = Math.random() < 0.5 ? 'groom_paws' : 'groom_face';
          break;
        case 'stretch_and_sit':
          action = Math.random() < 0.55 ? 'bow_stretch' : 'sit_proud';
          break;
        case 'nap_rest':
          action = 'sleep';
          break;
        case 'observe_quietly':
        default:
          action = Math.random() < 0.5 ? 'lie_sphinx' : 'sit_proud';
          break;
      }
    } else {
      const options: Array<{ value: SoloAction; weight: number }> = [
        { value: 'explore_walk', weight: isZara ? 2.4 : 2.6 },
        { value: 'explore_trot', weight: reduced ? 0.2 : isZara ? 2.6 : 1.4 },
        {
          value: 'spontaneous_sprint',
          weight: reduced || isCalmSection ? 0.15 : isZara ? (isPlayfulSection ? 3.2 : 2.1) : 0.95,
        },
        {
          value: 'jump_to_perch',
          weight: reduced || vw < 860 ? 0.1 : isZara ? 2.8 : 1.9,
        },
        { value: 'sniff_curiously', weight: isZara ? 2.1 : 1.3 },
        { value: 'hide_peek', weight: reduced || vw < 860 ? 0 : isZara ? 1.7 : 0.35 },
        { value: 'roll_playful', weight: isZara ? 1.8 : 0.9 },
        { value: 'bow_stretch', weight: 1.3 },
        { value: 'groom_paws', weight: isZara ? 1.3 : 1.8 },
        { value: 'groom_face', weight: isZara ? 1.3 : 2.0 },
        { value: 'lie_sphinx', weight: (isCalmSection ? 3.0 : 1.8) + (isZara ? 0 : 1.4) },
        { value: 'sit_proud', weight: isZara ? 1.6 : 2.8 },
        {
          value: 'sleep',
          weight:
            (isZara ? 0.9 : 2.2) + (isCalmSection ? 2.2 : 0) + (idleSeconds > 28 ? 2.4 : 0),
        },
        {
          value: 'follow_partner',
          weight: partner.present && !reduced ? (isZara ? 1.2 : 2.5) : 0,
        },
        { value: 'playful_paw', weight: isZara ? 1.8 : 0.85 },
      ];

      action = weightedPick(options);
    }

    if (action === 'spontaneous_sprint') {
      const spot = pickSafeSpotForCat(petId, ctx, {
        avoidPos: { x: k.x, y: k.y },
        preferFloor: true,
        minDistPx: 260,
      });
      const path = buildSprintPath({ x: k.x, y: k.y }, { x: spot.x, y: spot.y }, 'sprint', {
        zigzag: true,
        includeJump: isZara && Math.random() < 0.55,
      });
      path[path.length - 1].clipOnArrive = 'glance_back';
      this.bridge.moveCatAlongWaypoints(petId, path, 'SPRINTING', 3400, { surface: spot.surface });
      this.bridge.playSound(petId, 'chirp');
      return;
    }

    if (action === 'jump_to_perch') {
      const spot = pickSafeSpotForCat(petId, ctx, {
        avoidPos: { x: k.x, y: k.y },
        preferElevated: true,
        minDistPx: 140,
      });
      const peak = spot.preferredJumpPx ?? (isZara ? 68 : 54);
      this.bridge.jumpCatTo(petId, spot.x, spot.y, peak, 'leap', spot.surface);
      if (isZara && Math.random() < 0.22) {
        this.bridge.triggerChoreographyDialogue('perch_arrive');
      }
      return;
    }

    if (action === 'explore_walk' || action === 'explore_trot') {
      const spot = pickSafeSpotForCat(petId, ctx, {
        avoidPos: partner.present ? { x: pk.x, y: pk.y } : { x: k.x, y: k.y },
      });
      const speedTier: PetSpeedTier =
        action === 'explore_trot' ? 'trot' : isZara ? 'normal' : Math.random() < 0.55 ? 'slow' : 'normal';
      const jumpPx =
        Math.abs(spot.y - k.y) > 75 && !reduced ? Math.min(82, Math.abs(spot.y - k.y) * 0.45 + 32) : undefined;
      this.bridge.moveCatAlongWaypoints(
        petId,
        [{ x: spot.x, y: spot.y, speedTier, jumpArcPx: jumpPx }],
        speedTier === 'trot' ? 'TROTTING' : 'EXPLORING',
        4200,
        { surface: spot.surface }
      );
      if (isZara && Math.random() < 0.16) {
        this.bridge.triggerChoreographyDialogue('explore');
      }
      return;
    }

    if (action === 'sniff_curiously') {
      this.bridge.setPetStateMeta(petId, 'SNIFFING', 'sniff_low', 3800, { microCue: 'question' });
      if (isZara && Math.random() < 0.22) {
        this.bridge.triggerChoreographyDialogue('explore_sniff');
      }
      return;
    }

    if (action === 'hide_peek') {
      const hideSpot = pickSafeSpotForCat(petId, ctx, { preferHide: true });
      this.bridge.moveCatAlongWaypoints(
        petId,
        [{ x: hideSpot.x, y: hideSpot.y, speedTier: 'trot', clipOnArrive: 'hide_peek' }],
        'HIDING',
        4200,
        { surface: hideSpot.surface }
      );
      return;
    }

    if (action === 'roll_playful') {
      this.bridge.setPetStateMeta(petId, 'PLAYING', 'roll_side', 4000, {
        microCue: isZara ? 'heart' : 'none',
      });
      return;
    }

    if (action === 'bow_stretch') {
      this.bridge.setPetStateMeta(petId, 'STRETCHING', 'stretch', 3200);
      return;
    }

    if (action === 'groom_paws') {
      this.bridge.setPetStateMeta(petId, 'GROOMING', 'groom', 4800);
      return;
    }

    if (action === 'groom_face') {
      this.bridge.setPetStateMeta(petId, 'GROOMING', 'groom_face', 4800);
      return;
    }

    if (action === 'lie_sphinx') {
      this.bridge.setPetStateMeta(petId, 'RESTING', 'lie_sphinx', isZara ? 5800 : 8400);
      return;
    }

    if (action === 'sleep') {
      this.bridge.setPetStateMeta(petId, 'SLEEPING', 'sleep', isZara ? 9500 : 14500, {
        microCue: 'zzz',
      });
      return;
    }

    if (action === 'follow_partner' && partner.present) {
      const offset = pk.x > vw * 0.5 ? -84 : 84;
      const targetX = clampX(pk.x + offset, vw);
      const jumpPx = Math.abs(pk.y - k.y) > 70 && !reduced ? 56 : undefined;
      this.bridge.moveCatAlongWaypoints(
        petId,
        [{ x: targetX, y: pk.y, speedTier: isZara ? 'trot' : 'normal', jumpArcPx: jumpPx }],
        'FOLLOWING',
        4000,
        { surface: pk.surface }
      );
      return;
    }

    if (action === 'playful_paw') {
      this.bridge.setPetStateMeta(petId, 'PLAYING', 'playful_paw', 3800);
      this.bridge.playSound(petId, 'chirp');
      return;
    }

    // sit_proud default
    this.bridge.setPetStateMeta(
      petId,
      'SITTING',
      Math.random() < 0.5 ? 'idle_front' : 'idle_side',
      isZara ? 5400 : 7800
    );
  }
}
