import type { ChamberWingId, PuzzleHotspotSpec } from '../../../../shared/chamber/puzzleTypes';
import type { PetAnimationClip, PetId } from '../../pets/petTypes';

export type ChamberSceneZone =
  | 'threshold'
  | 'atrium'
  | 'wing-entrance'
  | 'wing-trial';

export type ChamberCompanionMood =
  | 'curious'
  | 'playful'
  | 'mischievous'
  | 'energetic'
  | 'affectionate'
  | 'dramatic'
  | 'observant'
  | 'calm'
  | 'protective'
  | 'grumpy'
  | 'thoughtful'
  | 'sleepy';

export type ChamberCompanionBehavior =
  | 'idle'
  | 'looking'
  | 'walking'
  | 'investigating'
  | 'sitting'
  | 'sleeping'
  | 'grooming'
  | 'playing'
  | 'approaching'
  | 'head_rub'
  | 'slow_blinking'
  | 'celebrating'
  | 'surprised'
  | 'resting'
  | 'grooming_partner'
  | 'cuddling'
  | 'hide_peek';

export type ChamberDialogueEvent =
  | 'threshold_enter'
  | 'atrium_enter'
  | 'wing_enter'
  | 'object_inspect'
  | 'puzzle_begin'
  | 'incorrect_attempt'
  | 'clue_discovered'
  | 'hint_request'
  | 'puzzle_complete'
  | 'seal_earned'
  | 'wing5_unlock'
  | 'chronicle_enter'
  | 'resting_waiting'
  | 'companion_banter'
  | 'pet_tap'
  | 'pet_double_tap'
  | 'pet_stroke'
  | 'call_over'
  | 'play_invite';

export type ChamberDialogueTone = 'speech' | 'thought' | 'whisper';

export interface ChamberDialogueBubble {
  id: string;
  petId: PetId;
  event: ChamberDialogueEvent;
  tone: ChamberDialogueTone;
  text: string;
  timestamp: number;
  durationMs: number;
}

export interface CompanionSceneAnchor {
  id: string;
  label: string;
  /** Safe percentage across room sanctuary rail (8..92) */
  xPct: number;
  /** Vertical resting offset on sanctuary rail (px) */
  yOffsetPx: number;
  preferredBehavior: ChamberCompanionBehavior;
}

export interface CompanionActorState {
  petId: PetId;
  behavior: ChamberCompanionBehavior;
  clip: PetAnimationClip;
  mood: ChamberCompanionMood;
  /** Current position percentage along room sanctuary track (8..92) */
  xPct: number;
  targetXPct: number;
  yOffsetPx: number;
  facing: 'left' | 'right';
  energy: number; // 0..100
  curiosity: number; // 0..100
  comfort: number; // 0..100
  trustLevel: number; // >= 1
  nextDecisionAt: number;
  cooldownUntil: number;
  behaviorStartedAt: number;
  behaviorDurationMs: number;
  /** Sub-cadence flag for CSS slow-blink pulse when clip is affectionate */
  slowBlinkPulse: boolean;
  /** Whether the cat is currently resting quietly without unsolicited dialogue */
  isQuietRest: boolean;
  activeAnchorId: string;
}

export interface CompanionSocialExchange {
  active: boolean;
  kind:
    | 'nose_greet'
    | 'head_rub'
    | 'groom_partner'
    | 'play_wrestle'
    | 'cuddle_together'
    | 'slow_blink_exchange'
    | null;
  initiator: PetId;
  startedAt: number;
  endsAt: number;
  meetingXPct: number;
}

export interface ChamberCompanionSceneContext {
  zone: ChamberSceneZone;
  wingId?: ChamberWingId;
  levelNumber?: number;
  trialTitle?: string;
  wingFiveUnlocked: boolean;
  contentReadiness?: 'published' | 'awaiting_owner_content' | 'structure_only';
  /** Active concentration mode during answer reading/entry or overlays */
  isConcentrating: boolean;
  /** Companion speech toggle inside Secret Chamber */
  quietMode: boolean;
  /** Companions visibility toggle inside Secret Chamber */
  companionsVisible: boolean;
  recentHotspot?: PuzzleHotspotSpec | null;
}

export type HintTierNumber = 1 | 2 | 3;

export interface CompanionHintDelivery {
  tier: HintTierNumber;
  tierTitle: 'Subtle Nudge' | 'Mechanism Clue' | 'Directional Breakdown';
  speaker: PetId;
  speakerLabel: 'Zara' | 'Ash';
  introLine: string;
  hintText: string;
}
