import type { ChamberPuzzleSpec } from '../../../../shared/chamber/puzzleTypes';
import type { PetId } from '../../pets/petTypes';
import { pickAntiRepeatChamberLine, type AntiRepeatHistory } from './chamberPetDialogue';
import { applyBehaviorToActor } from './ChamberCompanionDirector';
import type {
  ChamberCompanionBehavior,
  ChamberCompanionSceneContext,
  ChamberDialogueBubble,
  ChamberDialogueEvent,
  CompanionActorState,
  CompanionHintDelivery,
  HintTierNumber,
} from './ChamberCompanionTypes';

export const HINT_TIER_LABELS: Record<HintTierNumber, CompanionHintDelivery['tierTitle']> = {
  1: 'Subtle Nudge',
  2: 'Mechanism Clue',
  3: 'Directional Breakdown',
};

const TIER_INTRO_LINES: Record<PetId, Record<HintTierNumber, string>> = {
  zara: {
    1: "Here's a gentle first nudge from my corner, Mom—no pressure at all:",
    2: 'I peeked closer at the mechanism—watch how this piece moves:',
    3: 'Alright, Mom, let us line the whole frame up together step by step:',
  },
  ash: {
    1: 'A quiet first observation from the hearthstone, Mom:',
    2: 'Look calmly at the underlying rule connecting these pieces:',
    3: 'Here is the clearest directional guide I can give without rushing you:',
  },
};

/**
 * Generates strictly three-tier companion guidance ONLY upon explicit user request.
 * Never invents personal Wing IV/V facts when a trial awaits owner approval.
 */
export function buildCompanionThreeTierHint(
  spec: ChamberPuzzleSpec,
  tier: HintTierNumber
): CompanionHintDelivery {
  const rec = spec.companionAnchor.recommendedCompanion;
  const speaker: PetId =
    rec === 'ash' ? 'ash' : rec === 'zara' ? 'zara' : tier === 2 ? 'ash' : 'zara';
  const speakerLabel = speaker === 'zara' ? 'Zara' : 'Ash';

  const allowVerifiedHistoricalHints = spec.puzzleId === 'wing-5-level-2';

  if (spec.contentReadiness !== 'published' && !allowVerifiedHistoricalHints) {
    return {
      tier,
      tierTitle: HINT_TIER_LABELS[tier],
      speaker,
      speakerLabel,
      introLine:
        speaker === 'zara'
          ? 'Soft paws here, Mom—neither Ash nor I will ever make up private memories:'
          : 'Respectfully keeping still here, Mom:',
      hintText:
        spec.wingId === 4 || spec.wingId === 5
          ? 'Personal trials and canonical clues in this room await Irfan’s verified wording before hints or solutions activate.'
          : spec.hints[tier - 1] ?? '',
    };
  }

  return {
    tier,
    tierTitle: HINT_TIER_LABELS[tier],
    speaker,
    speakerLabel,
    introLine: TIER_INTRO_LINES[speaker][tier],
    hintText: spec.hints[tier - 1] ?? '',
  };
}

export function createSpeechBubble(
  petId: PetId,
  event: ChamberDialogueEvent,
  history: AntiRepeatHistory,
  actor?: CompanionActorState,
  overrideText?: string,
  durationMs = 5400
): ChamberDialogueBubble {
  const picked = pickAntiRepeatChamberLine(petId, event, history, actor);
  return {
    id: `${petId}-${event}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    petId,
    event,
    tone: picked.tone,
    text: overrideText?.trim() || picked.text,
    timestamp: Date.now(),
    durationMs,
  };
}

export interface DirectCompanionActionOutcome {
  nextActor: CompanionActorState;
  bubble: ChamberDialogueBubble | null;
  lastDialogueCue: string;
}

export function interactWithCompanion(
  action: 'tap' | 'double_tap' | 'stroke' | 'call_over',
  actor: CompanionActorState,
  scene: ChamberCompanionSceneContext,
  history: AntiRepeatHistory,
  now = Date.now(),
  callTargetXPct?: number
): DirectCompanionActionOutcome {
  let behavior: ChamberCompanionBehavior = 'curious' as ChamberCompanionBehavior;
  let event: ChamberDialogueEvent = 'pet_tap';
  let durationMs = 4200;
  let trustIncrement = 0;

  if (action === 'tap') {
    behavior = actor.petId === 'zara' ? 'looking' : 'slow_blinking';
    event = 'pet_tap';
  } else if (action === 'double_tap') {
    behavior = actor.petId === 'zara' ? 'playing' : 'looking';
    event = 'pet_double_tap';
    durationMs = 4800;
    trustIncrement = 1;
  } else if (action === 'stroke') {
    behavior = Math.random() < 0.55 ? 'head_rub' : 'slow_blinking';
    event = 'pet_stroke';
    durationMs = 5000;
    trustIncrement = 1;
  } else if (action === 'call_over') {
    behavior = 'walking';
    event = 'call_over';
    durationMs = 2400;
  }

  const nextActor = applyBehaviorToActor(
    {
      ...actor,
      comfort: Math.min(100, actor.comfort + 6),
      trustLevel: actor.trustLevel + trustIncrement,
      cooldownUntil: now + 1800,
    },
    behavior,
    now,
    durationMs,
    {
      targetXPct: callTargetXPct !== undefined ? callTargetXPct : actor.targetXPct,
      isQuietRest: false,
    }
  );

  // Even if speech is muted in scene settings, visual response remains responsive; emit bubble unless hard muted
  const bubble = scene.quietMode
    ? null
    : createSpeechBubble(actor.petId, event, history, nextActor, undefined, 5000);

  return {
    nextActor,
    bubble,
    lastDialogueCue: bubble?.text ?? `${actor.petId}:${action}`,
  };
}
