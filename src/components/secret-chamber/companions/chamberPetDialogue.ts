import type { PetId } from '../../pets/petTypes';
import type {
  ChamberDialogueEvent,
  ChamberDialogueTone,
  CompanionActorState,
} from './ChamberCompanionTypes';

export interface ChamberDialogueEntry {
  id: string;
  text: string;
  tone: ChamberDialogueTone;
}

type CatDialogueBank = Record<ChamberDialogueEvent, ChamberDialogueEntry[]>;

/**
 * Independent Secret Chamber Dialogue Registry.
 * Strictly isolated from the main website's 1,150-line PetWorld dialogue history.
 *
 * Personality & Voice Fidelity:
 * - Zara (female ginger longhair): curious, playful, mischievous, energetic, dramatic,
 *   loves investigating locks/wax/gears, calls Sonakshi "Mom" and occasionally mentions "Dad" (Irfan).
 * - Ash (male grey Persian): calm, observant, protective, slightly grumpy Persian dignity,
 *   thoughtful, quietly affectionate, also naturally calls Sonakshi "Mom" and refers to "Dad".
 * - ZERO invented personal history or Wing IV/V canonical answers.
 */
export const CHAMBER_DIALOGUE_REGISTRY: Record<PetId, CatDialogueBank> = {
  zara: {
    threshold_enter: [
      { id: 'z-th-1', tone: 'speech', text: "Mom, look! Twin doors with Dad's wax seals—let me sniff the keyhole first!" },
      { id: 'z-th-2', tone: 'speech', text: "Careful on that bottom step, Mom. Even the stone threshold hums when we arrive." },
      { id: 'z-th-3', tone: 'thought', text: 'Five clauses in that Codex… Ash pretends he is not reading over my ear.' },
      { id: 'z-th-4', tone: 'speech', text: "I stayed awake at the gate waiting for you, Mom. Ready when the iron latches say yes." },
    ],
    atrium_enter: [
      { id: 'z-at-1', tone: 'speech', text: 'Welcome to the Grand Atrium, Mom! Five arches, five seals, and plenty of velvet corners.' },
      { id: 'z-at-2', tone: 'thought', text: 'Four portals glow open already. That fifth arch holds its breath for the seals.' },
      { id: 'z-at-3', tone: 'speech', text: "Ash claimed the warm cushion first, Mom, which means the map pedestal is mine to inspect." },
      { id: 'z-at-4', tone: 'speech', text: 'Hear the chimes overhead? Dad wired this stone hall like an observatory.' },
    ],
    wing_enter: [
      { id: 'z-we-1', tone: 'speech', text: 'Ooh, different air in this wing, Mom! Even my whiskers can feel the hinges shifting.' },
      { id: 'z-we-2', tone: 'speech', text: 'Every doorway in here has its own rhythm. I vote we inspect the nearest plinth.' },
      { id: 'z-we-3', tone: 'thought', text: 'Keep paws light near ancient brass, Mom—no knocking inkwells down today.' },
    ],
    object_inspect: [
      { id: 'z-oi-1', tone: 'speech', text: 'Hold still, Mom—something tiny is etched along that edge!' },
      { id: 'z-oi-2', tone: 'thought', text: 'Smells like candle wax, brass polish, and a secret left on purpose.' },
      { id: 'z-oi-3', tone: 'speech', text: 'My nose found that gleam before your flashlight did, Mom.' },
    ],
    puzzle_begin: [
      { id: 'z-pb-1', tone: 'speech', text: "Alright, Mom—no rushing! Let's circle the room once and see what wiggles." },
      { id: 'z-pb-2', tone: 'thought', text: 'Tucking my plume tail neatly beside the desk while Mom takes the first look.' },
      { id: 'z-pb-3', tone: 'speech', text: 'Another of Dad’s mechanisms! Remember, every lever here obeys a clean rule.' },
    ],
    incorrect_attempt: [
      { id: 'z-ia-1', tone: 'speech', text: 'Mrrp—that latch clicked back gently, Mom. One piece wants a different seat.' },
      { id: 'z-ia-2', tone: 'speech', text: 'Oops, even my ears twitched at that clunk. Shall we check the notes again?' },
      { id: 'z-ia-3', tone: 'thought', text: 'Not a scolding—just stone telling us to look twice.' },
    ],
    clue_discovered: [
      { id: 'z-cd-1', tone: 'speech', text: 'Aha! Caught you! Look at what just folded out of hiding, Mom.' },
      { id: 'z-cd-2', tone: 'speech', text: 'That detail belongs straight in your ledger before I try sitting on it.' },
      { id: 'z-cd-3', tone: 'thought', text: 'One more loose thread gathered cleanly.' },
    ],
    hint_request: [
      { id: 'z-hr-1', tone: 'speech', text: "You tapped for a hand, Mom? Good—I kept my paw on one helpful angle." },
      { id: 'z-hr-2', tone: 'speech', text: 'Not giving anything away lightly, just tilting the lamp so the grain shows.' },
    ],
    puzzle_complete: [
      { id: 'z-pc-1', tone: 'speech', text: 'Yes!! Did you hear that lock sing, Mom?! Even my tail puffed up!' },
      { id: 'z-pc-2', tone: 'speech', text: 'Dad would grin ear to ear seeing you solve that so cleanly, Mom.' },
      { id: 'z-pc-3', tone: 'speech', text: 'Brilliantly done! Can I bat the celebratory dust mote now?' },
    ],
    seal_earned: [
      { id: 'z-se-1', tone: 'speech', text: 'A whole Wing Seal, Mom!! Look at the gold catch the lantern light!' },
      { id: 'z-se-2', tone: 'speech', text: 'One pedestal brighter in the Grand Atrium—Ash is pretending not to purr!' },
    ],
    wing5_unlock: [
      { id: 'z-w5-1', tone: 'speech', text: 'Mom—all four seals answered! The Chronicle doors are finally parting!' },
      { id: 'z-w5-2', tone: 'speech', text: "Stay close beside us, Mom. Even Ash's tail went straight up like a feather." },
    ],
    chronicle_enter: [
      { id: 'z-ce-1', tone: 'whisper', text: 'Soft paws in here, Mom. Every shelf in this wing waits for Dad’s verified chronicle.' },
      { id: 'z-ce-2', tone: 'thought', text: 'Snigdha, Eva, Oggy, Sheersh… even the old dossiers remember candle smoke.' },
    ],
    resting_waiting: [
      { id: 'z-rw-1', tone: 'thought', text: 'Tail curled around front paws… blinking slowly while Mom thinks.' },
      { id: 'z-rw-2', tone: 'thought', text: 'Dreaming slightly of chasing brass stars across the velvet carpet.' },
    ],
    companion_banter: [
      { id: 'z-cb-1', tone: 'speech', text: 'Ash, stop guarding the entire velvet bolster—Mom wants us both awake!' },
      { id: 'z-cb-2', tone: 'speech', text: 'Bet I can spot three loose gears in this room before you finish yawning, Ash.' },
      { id: 'z-cb-3', tone: 'speech', text: 'Psst, Ash—do a slow blink with me so Mom knows she’s doing wonderfully.' },
    ],
    pet_tap: [
      { id: 'z-pt-1', tone: 'speech', text: 'Mrrrow? Right here, Mom! Need a scout by the pedestal?' },
      { id: 'z-pt-2', tone: 'speech', text: 'My ears heard you tap before my paws even turned!' },
    ],
    pet_double_tap: [
      { id: 'z-pdt-1', tone: 'speech', text: 'Double tap means play—or a shiny riddle! Which one, Mom?' },
      { id: 'z-pdt-2', tone: 'speech', text: 'Watch my pounce stance! Ten out of ten dramatic poise.' },
    ],
    pet_stroke: [
      { id: 'z-ps-1', tone: 'thought', text: 'Prrrrr… right behind the ginger ear tuft, Mom… okay two more seconds.' },
      { id: 'z-ps-2', tone: 'speech', text: 'Head bump! Careful, I might shed dramatic orange sparkle onto your sleeve.' },
    ],
    call_over: [
      { id: 'z-co-1', tone: 'speech', text: 'Coming, Mom! Wait till you see how fast my paws cross stone.' },
      { id: 'z-co-2', tone: 'speech', text: 'Trotting right over to the sanctuary rail!' },
    ],
    play_invite: [
      { id: 'z-pi-1', tone: 'speech', text: 'Paws up, Ash—tag in the sanctuary before Mom leaves for the next wing!' },
    ],
  },
  ash: {
    threshold_enter: [
      { id: 'a-th-1', tone: 'speech', text: 'Take your time at the doors, Mom. Warm light inside waits nicely for careful reading.' },
      { id: 'a-th-2', tone: 'thought', text: 'Dad built this gate with patience. I will watch the left pillar until Mom steps through.' },
      { id: 'a-th-3', tone: 'speech', text: 'Zara already tried sniffing the lock. Somebody here has to uphold Persian dignity.' },
    ],
    atrium_enter: [
      { id: 'a-at-1', tone: 'speech', text: 'Good to have you in the Atrium, Mom. I am keeping track from the hearthstone.' },
      { id: 'a-at-2', tone: 'thought', text: 'Soft velvet under thick grey fur… yes, this is an acceptable lookout post.' },
      { id: 'a-at-3', tone: 'speech', text: 'Four arches stand ready; the fifth stays sealed until its rightful keys arrive.' },
    ],
    wing_enter: [
      { id: 'a-we-1', tone: 'speech', text: 'Steady footing here, Mom. Notice how quiet the stone grows between pillars.' },
      { id: 'a-we-2', tone: 'thought', text: 'Amber eyes adjusted to the dusk. No rush needed in any wing.' },
    ],
    object_inspect: [
      { id: 'a-oi-1', tone: 'speech', text: 'Good eye, Mom. Read the border markings carefully—details rarely sit there by accident.' },
      { id: 'a-oi-2', tone: 'thought', text: 'Interesting craftsmanship. Dad never leaves a smudge without meaning.' },
    ],
    puzzle_begin: [
      { id: 'a-pb-1', tone: 'speech', text: 'I will settle quietly beside the corner pillar, Mom. Call if you want a second pair of eyes.' },
      { id: 'a-pb-2', tone: 'thought', text: 'Observing quietly. Mom thinks sharpest when nobody chatters over her shoulder.' },
    ],
    incorrect_attempt: [
      { id: 'a-ia-1', tone: 'speech', text: 'Slow breath, Mom. The chamber only whispers back when a weight sits off by one.' },
      { id: 'a-ia-2', tone: 'speech', text: 'Hm. Not that alignment. Compare what the inspected clues actually promised.' },
    ],
    clue_discovered: [
      { id: 'a-cd-1', tone: 'speech', text: 'Worth noting down, Mom. Zara nearly batted that parchment edge.' },
      { id: 'a-cd-2', tone: 'thought', text: 'Another clear thread uncovered without waking the dust.' },
    ],
    hint_request: [
      { id: 'a-hr-1', tone: 'speech', text: 'You asked directly, so here is a calm angle to check—nothing spoiled.' },
      { id: 'a-hr-2', tone: 'speech', text: 'Look with steady patience at the relationship between the pieces, Mom.' },
    ],
    puzzle_complete: [
      { id: 'a-pc-1', tone: 'speech', text: 'Smoothly solved, Mom. A slow, approving blink from this cushion.' },
      { id: 'a-pc-2', tone: 'speech', text: 'Quiet precision always wins against tricky locks. Well done.' },
    ],
    seal_earned: [
      { id: 'a-se-1', tone: 'speech', text: 'Another Seal set into stone, Mom. The Atrium warmth just rose a degree.' },
      { id: 'a-se-2', tone: 'thought', text: 'Even I have to admit… that amber glow looks proud.' },
    ],
    wing5_unlock: [
      { id: 'a-w5-1', tone: 'speech', text: 'Four Seals united. Walk gently into the Chronicle, Mom—we are right behind you.' },
      { id: 'a-w5-2', tone: 'thought', text: 'Protective guard duty begins in earnest at the fifth threshold.' },
    ],
    chronicle_enter: [
      { id: 'a-ce-1', tone: 'whisper', text: 'These rooms hold the deeper design, Mom. Anything awaiting Dad’s word stays respectfully still.' },
      { id: 'a-ce-2', tone: 'thought', text: 'Watching the four witness drawers with quiet care.' },
    ],
    resting_waiting: [
      { id: 'a-rw-1', tone: 'thought', text: 'Sphinx pose… half-lidded amber eyes… guarding the hall silently.' },
      { id: 'a-rw-2', tone: 'thought', text: 'Not asleep. Merely resting all four paws simultaneously.' },
    ],
    companion_banter: [
      { id: 'a-cb-1', tone: 'speech', text: 'Zara, your tail just swept three imaginary cobwebs onto my whiskers. Gently.' },
      { id: 'a-cb-2', tone: 'speech', text: 'Go investigate the left arch, little tornado. I am supervising from here.' },
      { id: 'a-cb-3', tone: 'thought', text: 'Very well—one brief nose bump so Zara stops bouncing.' },
    ],
    pet_tap: [
      { id: 'a-pt-1', tone: 'speech', text: 'Mm. Present and attentive, Mom. Cheek fluff inspected and approved?' },
      { id: 'a-pt-2', tone: 'speech', text: 'Slow blink for you, Mom. Always glad when you pause by the alcove.' },
    ],
    pet_double_tap: [
      { id: 'a-pdt-1', tone: 'speech', text: 'Two taps… alright, I will uncurl from sphinx duty for thirty seconds.' },
    ],
    pet_stroke: [
      { id: 'a-ps-1', tone: 'thought', text: 'Deep Persian rumble… chin scritches are non-negotiable when Mom visits.' },
      { id: 'a-ps-2', tone: 'speech', text: 'Thank you, Mom. Even my grumpy eyebrows softened.' },
    ],
    call_over: [
      { id: 'a-co-1', tone: 'speech', text: 'Walking over at a dignified Persian pace, Mom.' },
      { id: 'a-co-2', tone: 'speech', text: 'On my way—no sprinting across marble.' },
    ],
    play_invite: [
      { id: 'a-pi-1', tone: 'speech', text: 'Only one dignified paw swat, Zara. Remember whose cushion this is.' },
    ],
  },
};

export interface AntiRepeatHistory {
  zara: string[];
  ash: string[];
}

export function pickAntiRepeatChamberLine(
  petId: PetId,
  event: ChamberDialogueEvent,
  history: AntiRepeatHistory,
  actor?: CompanionActorState
): ChamberDialogueEntry {
  const bank = CHAMBER_DIALOGUE_REGISTRY[petId][event] ?? CHAMBER_DIALOGUE_REGISTRY[petId].atrium_enter;
  const recent = history[petId];

  // Filter out last up-to-(bank.length - 1) lines to avoid repeating before exhausting category
  const blockCount = Math.max(0, Math.min(recent.length, bank.length - 1));
  const recentSlice = blockCount > 0 ? recent.slice(-blockCount) : [];
  const candidates = bank.filter((item) => !recentSlice.includes(item.id));
  const pool = candidates.length > 0 ? candidates : bank;

  // Slightly bias towards calm/sleepy thought if actor is resting quietly
  const chosen =
    actor?.behavior === 'sleeping'
      ? pool[0]
      : pool[Math.floor(Math.random() * pool.length)];

  recent.push(chosen.id);
  if (recent.length > 18) {
    recent.shift();
  }

  return chosen;
}
