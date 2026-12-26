import { PET_PROFILES } from './petAssets';
import type {
  PetAnimationClip,
  PetFacing,
  PetId,
  PetKinematicState,
  PetSpeedTier,
  PetSurfaceKind,
  PetWaypoint,
} from './petTypes';

const GRAVITY_PX = 1320; // Crisp, lively feline parabolic gravity (px/s^2)

type KinematicListener = (state: PetKinematicState) => void;

export interface ArrivalEvent {
  petId: PetId;
  x: number;
  y: number;
  clipOnArrive?: PetAnimationClip;
  facingOnArrive?: PetFacing;
}

export interface PawStepEvent {
  petId: PetId;
  x: number;
  y: number;
  angle: number;
  fast: boolean;
}

function resolveFacingForVelocity(vx: number, vy: number, current: PetFacing): PetFacing {
  if (Math.abs(vx) < 8 && Math.abs(vy) < 8) return current;
  if (Math.abs(vy) > Math.abs(vx) * 1.45 && Math.hypot(vx, vy) < 130) {
    return vy > 0 ? 'front' : 'back';
  }
  return vx >= 0 ? 'right' : 'left';
}

function resolveLocomotionClip(
  facing: PetFacing,
  speedPx: number,
  tier: PetSpeedTier
): PetAnimationClip {
  if (tier === 'sprint' || speedPx >= 235) return 'run_side';
  if (tier === 'trot' || speedPx >= 135) return 'trot_side';
  if (facing === 'front') return 'walk_front';
  if (facing === 'back') return 'walk_back';
  if (tier === 'slow' || speedPx < 64) return 'walk_slow';
  return 'walk_side';
}

function getMobileSpeedScale(): number {
  if (typeof window === 'undefined') return 1;
  const w = window.innerWidth;
  if (w < 480) return 0.72;
  if (w < 768) return 0.85;
  return 1;
}

function createInitialKinematic(id: PetId, x: number, y: number): PetKinematicState {
  return {
    id,
    present: true,
    isDragging: false,
    x,
    y,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    speed: 0,
    speedTier: 'rest',
    facing: id === 'zara' ? 'right' : 'left',
    clip: id === 'zara' ? 'idle_front' : 'idle_side',
    surface: 'floor',
    squashX: 1,
    squashY: 1,
    tiltDeg: 0,
    offsetX: 0,
    offsetY: 0,
    stridePhase: 0,
    jumpPhase: 'none',
    jumpPhaseTimerMs: 0,
    jumpKind: 'leap',
    pendingJumpTarget: null,
    brakeTimerMs: 0,
    pivotTimerMs: 0,
    wrestlePhase: 0,
    waypoints: [],
    lookTarget: null,
    headTiltDeg: 0,
    blinking: false,
    slowBlinking: false,
    purring: false,
  };
}

/**
 * 60fps decoupled feline physics & animation store.
 * Runs acceleration, deceleration, braking skids, turning pivots, true parabolic jumps/pounces,
 * wrestling tumble motion, scroll inertia, and speed-coupled stride frames with ZERO React re-renders.
 */
export class PetPhysicsStore {
  private states: Record<PetId, PetKinematicState>;
  private listeners: Record<PetId, Set<KinematicListener>> = {
    zara: new Set(),
    ash: new Set(),
  };
  private lastPawAt: Record<PetId, number> = { zara: 0, ash: 0 };

  public onArrive: ((ev: ArrivalEvent) => void) | null = null;
  public onPawStep: ((ev: PawStepEvent) => void) | null = null;

  constructor(initialPositions: { zara: { x: number; y: number }; ash: { x: number; y: number } }) {
    this.states = {
      zara: createInitialKinematic('zara', initialPositions.zara.x, initialPositions.zara.y),
      ash: createInitialKinematic('ash', initialPositions.ash.x, initialPositions.ash.y),
    };
  }

  public get(petId: PetId): PetKinematicState {
    return this.states[petId];
  }

  public getDistanceBetween(): number {
    const z = this.states.zara;
    const a = this.states.ash;
    return Math.hypot(z.x - a.x, z.y - a.y);
  }

  public subscribe(petId: PetId, fn: KinematicListener): () => void {
    this.listeners[petId].add(fn);
    fn(this.states[petId]);
    return () => {
      this.listeners[petId].delete(fn);
    };
  }

  private emit(petId: PetId): void {
    const st = this.states[petId];
    this.listeners[petId].forEach((fn) => fn(st));
  }

  public patch(petId: PetId, partial: Partial<PetKinematicState>): void {
    const st = this.states[petId];
    Object.assign(st, partial);
    this.emit(petId);
  }

  /**
   * Queue one or more locomotion waypoints (walk, slow walk, trot, sprint, zigzag, or jump arc).
   */
  public setWaypoints(
    petId: PetId,
    waypoints: PetWaypoint[],
    options?: {
      surface?: PetSurfaceKind;
      lookTarget?: { x: number; y: number } | null;
      clearVelocity?: boolean;
    }
  ): void {
    const st = this.states[petId];
    st.waypoints = waypoints.map((w) => ({ ...w }));
    if (options?.surface) st.surface = options.surface;
    if (options?.lookTarget !== undefined) st.lookTarget = options.lookTarget;
    if (options?.clearVelocity) {
      st.vx = 0;
      st.vy = 0;
      st.speed = 0;
    }
    st.brakeTimerMs = 0;

    // If first waypoint requests a parabolic jump, enter crouch anticipation immediately!
    const first = st.waypoints[0];
    if (first && first.jumpArcPx && first.jumpArcPx > 12 && st.jumpPhase === 'none') {
      this.beginJumpAnticipation(st, first.x, first.y, first.jumpArcPx, first.jumpKind ?? 'leap');
    }
    this.emit(petId);
  }

  /**
   * Launch an immediate parabolic jump or pounce arc from current position to (targetX, targetY).
   */
  public launchJump(
    petId: PetId,
    targetX: number,
    targetY: number,
    peakHeightPx = 64,
    kind: 'leap' | 'pounce' = 'leap',
    surface?: PetSurfaceKind
  ): void {
    const st = this.states[petId];
    st.waypoints = [{ x: targetX, y: targetY, speedTier: 'trot', jumpArcPx: peakHeightPx, jumpKind: kind }];
    if (surface) st.surface = surface;
    this.beginJumpAnticipation(st, targetX, targetY, peakHeightPx, kind);
    this.emit(petId);
  }

  /**
   * Set a stationary/expressive pose smoothly (with optional braking skid if currently moving fast!).
   */
  public setStationaryClip(
    petId: PetId,
    clip: PetAnimationClip,
    options?: {
      facing?: PetFacing;
      lookTarget?: { x: number; y: number } | null;
      headTiltDeg?: number;
      purring?: boolean;
      slowBlinking?: boolean;
      allowBrakeSkid?: boolean;
    }
  ): void {
    const st = this.states[petId];
    st.waypoints = [];
    st.pendingJumpTarget = null;
    if (st.jumpPhase === 'crouch') {
      st.jumpPhase = 'none';
      st.jumpPhaseTimerMs = 0;
    }

    // Natural braking skid if coming to a stop from a fast run/trot
    if (options?.allowBrakeSkid && st.speed > 170 && st.z === 0) {
      st.brakeTimerMs = 260;
      st.clip = 'brake_stop';
    } else {
      st.clip = clip;
      st.vx = 0;
      st.vy = 0;
      st.speed = 0;
      st.speedTier = 'rest';
    }

    if (options?.facing) st.facing = options.facing;
    if (options?.lookTarget !== undefined) st.lookTarget = options.lookTarget;
    if (options?.headTiltDeg !== undefined) st.headTiltDeg = options.headTiltDeg;
    if (options?.purring !== undefined) st.purring = options.purring;
    if (options?.slowBlinking !== undefined) st.slowBlinking = options.slowBlinking;
    st.stridePhase = 0;
    this.emit(petId);
  }

  /**
   * Scrolling must NEVER force Zara or Ash to walk, hop, translate, or relocate.
   * Autonomous locomotion is owned exclusively by the behaviour director; scrolling
   * only informs semantic visibility/context awareness elsewhere.
   */
  public applyScrollDelta(_deltaY: number): void {
    // Intentionally a no-op: page scroll never alters cat positions, velocity, or waypoints.
  }

  public clampToViewport(vw: number, vh: number): void {
    (['zara', 'ash'] as PetId[]).forEach((id) => {
      const st = this.states[id];
      st.x = Math.max(54, Math.min(vw - 64, st.x));
      st.y = Math.max(145, Math.min(vh - 12, st.y));
      st.waypoints.forEach((wp) => {
        wp.x = Math.max(54, Math.min(vw - 64, wp.x));
        wp.y = Math.max(145, Math.min(vh - 12, wp.y));
      });
      this.emit(id);
    });
  }

  private beginJumpAnticipation(
    st: PetKinematicState,
    targetX: number,
    targetY: number,
    peakPx: number,
    kind: 'leap' | 'pounce'
  ): void {
    st.jumpPhase = 'crouch';
    st.jumpPhaseTimerMs = kind === 'pounce' ? 240 : 190;
    st.jumpKind = kind;
    st.pendingJumpTarget = { x: targetX, y: targetY, peakPx, kind };
    st.clip = 'crouch_stalk';
    st.facing = targetX >= st.x ? 'right' : 'left';
    st.vx *= 0.25;
    st.vy *= 0.25;
  }

  private launchParabolicArc(st: PetKinematicState): void {
    const tgt = st.pendingJumpTarget;
    if (!tgt) {
      st.jumpPhase = 'none';
      return;
    }
    const peak = Math.max(28, Math.min(135, tgt.peakPx));
    const vz0 = Math.sqrt(2 * GRAVITY_PX * peak);
    const flightDurationSec = Math.max(0.28, (2 * vz0) / GRAVITY_PX);

    st.vx = (tgt.x - st.x) / flightDurationSec;
    st.vy = (tgt.y - st.y) / flightDurationSec;
    st.vz = vz0;
    st.z = 1;
    st.speed = Math.hypot(st.vx, st.vy);
    st.facing = tgt.x >= st.x ? 'right' : 'left';
    st.jumpPhase = 'air';
    st.jumpPhaseTimerMs = 110; // initial takeoff pose window
    st.clip = 'jump_takeoff';
    st.squashX = 0.91;
    st.squashY = 1.12;
  }

  /**
   * Main 60fps physics step. Called from a single requestAnimationFrame loop in PetWorldContext.
   */
  public step(dtSec: number, reducedMotion: boolean, nowMs: number): void {
    const dt = Math.min(0.045, Math.max(0.001, dtSec));
    const speedScale = getMobileSpeedScale() * (reducedMotion ? 0.65 : 1);

    (['zara', 'ash'] as PetId[]).forEach((id) => {
      const st = this.states[id];
      if (!st.present || st.isDragging) return;

      const profile = PET_PROFILES[id];
      let dirty = false;

      // Gently decay elastic squash/stretch, tilt, and scroll sway back toward neutral
      const relaxRate = Math.min(1, dt * 11);
      if (Math.abs(st.squashX - 1) > 0.002) {
        st.squashX += (1 - st.squashX) * relaxRate;
        dirty = true;
      } else {
        st.squashX = 1;
      }
      if (Math.abs(st.squashY - 1) > 0.002) {
        st.squashY += (1 - st.squashY) * relaxRate;
        dirty = true;
      } else {
        st.squashY = 1;
      }
      if (Math.abs(st.offsetY) > 0.15 && st.clip !== 'wrestle' && st.clip !== 'roll_side') {
        st.offsetY *= Math.max(0, 1 - dt * 9);
        dirty = true;
      } else if (st.clip !== 'wrestle' && st.clip !== 'roll_side') {
        st.offsetY = 0;
      }
      if (Math.abs(st.offsetX) > 0.15 && st.clip !== 'wrestle' && st.clip !== 'roll_side') {
        st.offsetX *= Math.max(0, 1 - dt * 9);
        dirty = true;
      } else if (st.clip !== 'wrestle' && st.clip !== 'roll_side') {
        st.offsetX = 0;
      }

      // 1. JUMPING / POUNCING PARABOLIC STATE MACHINE
      if (st.jumpPhase === 'crouch') {
        dirty = true;
        st.squashX = 1.07;
        st.squashY = 0.91;
        st.tiltDeg = st.facing === 'right' ? 3 : -3;
        st.jumpPhaseTimerMs -= dt * 1000;
        if (st.jumpPhaseTimerMs <= 0) {
          this.launchParabolicArc(st);
        }
      } else if (st.jumpPhase === 'air') {
        dirty = true;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.z += st.vz * dt;
        st.vz -= GRAVITY_PX * dt;
        st.jumpPhaseTimerMs -= dt * 1000;

        // Swap clip organically across takeoff -> mid-air leap -> downward pounce
        if (st.jumpPhaseTimerMs <= 0) {
          if (st.vz < -120 && st.jumpKind === 'pounce') {
            st.clip = 'pounce';
          } else {
            st.clip = 'jump_leap';
          }
        }
        // Subtle nose pitch matching vertical arc velocity
        const dirSign = st.facing === 'right' ? 1 : -1;
        st.tiltDeg = Math.max(-12, Math.min(12, (-st.vz / 480) * 9 * dirSign));

        // Ground contact & landing compression
        if (st.z <= 0) {
          st.z = 0;
          st.vz = 0;
          st.vx *= 0.28;
          st.vy *= 0.28;
          st.speed = Math.hypot(st.vx, st.vy);
          st.jumpPhase = 'land';
          st.jumpPhaseTimerMs = 200;
          st.clip = 'jump_land';
          st.squashX = 1.11;
          st.squashY = 0.87;
          st.tiltDeg = 0;

          // Consume the jump waypoint
          const finished = st.waypoints.shift();
          st.pendingJumpTarget = null;
          if (finished) {
            st.x = finished.x;
            st.y = finished.y;
          }
          if (st.waypoints.length === 0) {
            this.onArrive?.({
              petId: id,
              x: st.x,
              y: st.y,
              clipOnArrive: finished?.clipOnArrive,
              facingOnArrive: finished?.facingOnArrive,
            });
          }
        }
      } else if (st.jumpPhase === 'land') {
        dirty = true;
        st.vx *= Math.max(0, 1 - dt * 10);
        st.vy *= Math.max(0, 1 - dt * 10);
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.jumpPhaseTimerMs -= dt * 1000;
        if (st.jumpPhaseTimerMs <= 0) {
          st.jumpPhase = 'none';
          st.vx = 0;
          st.vy = 0;
          st.speed = 0;
          if (st.waypoints.length === 0 && st.clip === 'jump_land') {
            st.clip = 'idle_side';
          }
        }
      } else if (st.brakeTimerMs > 0) {
        // 2. BRAKING SKID DECELERATION
        dirty = true;
        st.brakeTimerMs -= dt * 1000;
        const decelFactor = Math.max(0, 1 - dt * 9.5);
        st.vx *= decelFactor;
        st.vy *= decelFactor;
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.speed = Math.hypot(st.vx, st.vy);
        st.clip = 'brake_stop';
        st.squashX = 1.05;
        st.squashY = 0.94;
        st.tiltDeg = st.facing === 'right' ? -4.5 : 4.5;
        if (st.brakeTimerMs <= 0) {
          st.vx = 0;
          st.vy = 0;
          st.speed = 0;
          st.speedTier = 'rest';
          st.tiltDeg = 0;
        }
      } else if (st.pivotTimerMs > 0) {
        // 3. HIGH-SPEED TURNING PIVOT BEAT
        dirty = true;
        st.pivotTimerMs -= dt * 1000;
        st.vx *= Math.max(0, 1 - dt * 6);
        st.vy *= Math.max(0, 1 - dt * 6);
        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.clip = 'turn_pivot';
      } else if (st.waypoints.length > 0) {
        // 4. ACCELERATED WAYPOINT LOCOMOTION (slow / normal / trot / sprint)
        dirty = true;
        const wp = st.waypoints[0];
        if (wp.jumpArcPx && wp.jumpArcPx > 12) {
          this.beginJumpAnticipation(st, wp.x, wp.y, wp.jumpArcPx, wp.jumpKind ?? 'leap');
        } else {
          const dx = wp.x - st.x;
          const dy = wp.y - st.y;
          const dist = Math.hypot(dx, dy);

          // Check sharp horizontal direction reversal while moving fast -> trigger crisp turn_pivot!
          if (
            !reducedMotion &&
            st.speed > 155 &&
            Math.abs(dx) > 24 &&
            ((st.vx > 60 && dx < -24) || (st.vx < -60 && dx > 24))
          ) {
            st.facing = dx >= 0 ? 'right' : 'left';
            st.pivotTimerMs = 145;
            st.clip = 'turn_pivot';
          } else {
            const targetMaxSpeed = Math.max(32, profile.speeds[wp.speedTier] * speedScale);
            st.speedTier = wp.speedTier;

            // Smooth arrival deceleration on final waypoint
            const isFinalWp = st.waypoints.length === 1;
            const slowRadius = isFinalWp ? Math.max(26, targetMaxSpeed * 0.24) : 16;
            const desiredSpeed =
              isFinalWp && dist < slowRadius
                ? Math.max(24, targetMaxSpeed * (dist / slowRadius))
                : targetMaxSpeed;

            if (dist <= Math.max(5, st.speed * dt * 1.15)) {
              // Arrived at waypoint
              st.x = wp.x;
              st.y = wp.y;
              const finished = st.waypoints.shift();
              if (st.waypoints.length === 0) {
                const wasFast = st.speed > 185;
                if (wasFast && !reducedMotion && !finished?.clipOnArrive) {
                  st.brakeTimerMs = 240;
                  st.clip = 'brake_stop';
                  st.vx *= 0.42;
                  st.vy *= 0.42;
                } else {
                  st.vx = 0;
                  st.vy = 0;
                  st.speed = 0;
                  st.speedTier = 'rest';
                  st.tiltDeg = 0;
                  if (finished?.clipOnArrive) st.clip = finished.clipOnArrive;
                }
                if (finished?.facingOnArrive) st.facing = finished.facingOnArrive;
                this.onArrive?.({
                  petId: id,
                  x: st.x,
                  y: st.y,
                  clipOnArrive: finished?.clipOnArrive,
                  facingOnArrive: finished?.facingOnArrive,
                });
              }
            } else {
              const nx = dx / dist;
              const ny = dy / dist;
              const desiredVx = nx * desiredSpeed;
              const desiredVy = ny * desiredSpeed;

              // Force-driven acceleration toward desired velocity
              const maxDv = (desiredSpeed > st.speed ? profile.accelPx : profile.decelPx) * dt;
              const dvx = desiredVx - st.vx;
              const dvy = desiredVy - st.vy;
              const dvMag = Math.hypot(dvx, dvy);
              if (dvMag <= maxDv) {
                st.vx = desiredVx;
                st.vy = desiredVy;
              } else {
                st.vx += (dvx / dvMag) * maxDv;
                st.vy += (dvy / dvMag) * maxDv;
              }

              st.x += st.vx * dt;
              st.y += st.vy * dt;
              st.speed = Math.hypot(st.vx, st.vy);
              st.facing = resolveFacingForVelocity(st.vx, st.vy, st.facing);
              st.clip = resolveLocomotionClip(st.facing, st.speed, wp.speedTier);

              // Subtle forward lean during fast trots & sprints
              const lean = st.speed > 150 ? Math.min(5.5, (st.speed - 140) * 0.022) : 0;
              st.tiltDeg = st.facing === 'right' ? lean : st.facing === 'left' ? -lean : 0;

              // Emit soft fading paw prints at natural stride cadence
              if (!reducedMotion && st.z === 0) {
                const pawCooldown = st.speed > 210 ? 220 : st.speed > 125 ? 340 : 520;
                if (nowMs - this.lastPawAt[id] > pawCooldown) {
                  this.lastPawAt[id] = nowMs;
                  const angle = (Math.atan2(st.vy, st.vx) * 180) / Math.PI;
                  this.onPawStep?.({
                    petId: id,
                    x: st.x,
                    y: st.y - 3,
                    angle,
                    fast: st.speed > 185,
                  });
                }
              }
            }
          }
        }
      } else {
        // 5. STATIONARY / EXPRESSIVE / WRESTLING MOTION
        st.tiltDeg *= Math.max(0, 1 - dt * 8);
        if (!reducedMotion && (st.clip === 'wrestle' || st.clip === 'roll_side')) {
          dirty = true;
          st.wrestlePhase += dt * (st.clip === 'wrestle' ? 8.5 : 3.2);
          const dir = id === 'zara' ? 1 : -1;
          st.offsetX = Math.sin(st.wrestlePhase) * (st.clip === 'wrestle' ? 7 : 2.5) * dir;
          st.offsetY = -Math.abs(Math.cos(st.wrestlePhase * 1.15)) * (st.clip === 'wrestle' ? 5.5 : 1.5);
          st.tiltDeg = Math.sin(st.wrestlePhase) * (st.clip === 'wrestle' ? 7.5 : 3) * dir;
        } else if (!reducedMotion && st.clip === 'wake_shake') {
          dirty = true;
          st.wrestlePhase += dt * 26;
          st.offsetX = Math.sin(st.wrestlePhase) * 2.4;
          st.tiltDeg = Math.cos(st.wrestlePhase) * 2.2;
        } else if (!reducedMotion && st.clip === 'swat_lunge') {
          dirty = true;
          st.wrestlePhase += dt * 7.2;
          const lunge = Math.max(0, Math.sin(st.wrestlePhase));
          const dir = st.facing === 'right' ? 1 : -1;
          st.offsetX = lunge * 7 * dir;
          st.offsetY = -lunge * 2.5;
        }
      }

      // 6. SPEED-COUPLED MULTI-FRAME STRIDE PROGRESSION (ZERO SLIDING!)
      const clipDef = profile.clips[st.clip] ?? profile.clips.idle_front;
      if (!reducedMotion && clipDef.frames.length > 1) {
        let effectiveFps = clipDef.fps;
        if (clipDef.refSpeedPx > 0 && st.speed > 4) {
          const ratio = Math.max(0.55, Math.min(1.65, st.speed / clipDef.refSpeedPx));
          effectiveFps = clipDef.fps * ratio;
        }
        st.stridePhase += effectiveFps * dt;
        if (clipDef.loop) {
          st.stridePhase %= clipDef.frames.length;
        } else {
          st.stridePhase = Math.min(clipDef.frames.length - 0.01, st.stridePhase);
        }
        dirty = true;
      } else if (clipDef.frames.length <= 1) {
        st.stridePhase = 0;
      }

      if (dirty) {
        this.emit(id);
      }
    });
  }
}
