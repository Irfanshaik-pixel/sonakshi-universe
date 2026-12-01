import type {
  ChamberLevelDefinition,
  ZaraDialogueCategory,
} from '../types/secretChamber';

export const CHAMBER_LANDING_ARTWORK = '/api/media/chamber/landingDoors';

export const SECRET_CHAMBER_LEVELS: ChamberLevelDefinition[] = [
  {
    id: 1,
    romanNumeral: 'I',
    codeLabel: 'Level 01',
    title: 'THE UNINVITED GUEST',
    environmentName: 'Antique Detective Study',
    difficulty: 'EXPERT INVESTIGATION',
    description:
      'An antique study where crimson wax envelopes, stray evidence, and old manuscripts sit undisturbed by candlelit velvet drapes.',
    lockedWhisper: 'Unseal the double doors of the chamber first.',
    lockStyle: 'wax-keyhole',
    artworkUrl: '/api/media/chamber/level1Study',
    accentHex: '#D4AF6A',
    auraHex: 'rgba(139, 30, 47, 0.42)',
    isPlayableInPhaseOne: true,
  },
  {
    id: 2,
    romanNumeral: 'II',
    codeLabel: 'Level 02',
    title: 'THE FORGOTTEN ALPHABET',
    environmentName: 'Cryptography Library',
    difficulty: 'CIPHER ARCHIVE',
    description:
      'High oak shelves of ciphered grimoires, engraved stone tablets, and an antique brass astrolabe waiting to be decoded.',
    lockedWhisper: 'Complete The Uninvited Guest before touching these shelves.',
    lockStyle: 'cipher-ring',
    artworkUrl: '/api/media/chamber/level2Library',
    accentHex: '#C9A25D',
    auraHex: 'rgba(110, 42, 54, 0.36)',
    isPlayableInPhaseOne: false,
  },
  {
    id: 3,
    romanNumeral: 'III',
    codeLabel: 'Level 03',
    title: 'THE CLOCK WITHOUT TIME',
    environmentName: "Clockmaker's Chamber",
    difficulty: 'HOROLOGICAL ENIGMA',
    description:
      'Interlocking brass gears, moon-phase pendulums, and an astronomical clock frozen on a night nobody recorded.',
    lockedWhisper: 'Only solved ciphers turn the clockmaker’s brass latch.',
    lockStyle: 'gear-pendulum',
    artworkUrl: '/api/media/chamber/level3Clockroom',
    accentHex: '#DFB976',
    auraHex: 'rgba(148, 74, 34, 0.34)',
    isPlayableInPhaseOne: false,
  },
  {
    id: 4,
    romanNumeral: 'IV',
    codeLabel: 'Level 04',
    title: 'THE THINGS LEFT UNSAID',
    environmentName: 'Private Writing Room',
    difficulty: 'CONFIDENTIAL CORRESPONDENCE',
    description:
      'Beeswax candlelight and cool window rain over ribbon-tied photographs, unposted letters, and quiet inkwells.',
    lockedWhisper: 'The writing room stays bolted until time itself moves again.',
    lockStyle: 'ribbon-seal',
    artworkUrl: '/api/media/chamber/level4Writing',
    accentHex: '#D8A48F',
    auraHex: 'rgba(122, 24, 44, 0.38)',
    isPlayableInPhaseOne: false,
  },
  {
    id: 5,
    romanNumeral: 'V',
    codeLabel: 'Level 05',
    title: 'THE LAST INDEX',
    environmentName: 'The Grand Vault',
    difficulty: 'MASTER COMBINATION',
    description:
      'Beneath black stone arches, an iron-and-brass vault wheel seals the final record behind five concentric tumblers.',
    lockedWhisper: 'All four preceding chambers must yield before the vault stirs.',
    lockStyle: 'vault-wheel',
    artworkUrl: '/api/media/chamber/level5Vault',
    accentHex: '#E5C47E',
    auraHex: 'rgba(165, 36, 48, 0.44)',
    isPlayableInPhaseOne: false,
  },
];

export const LEVEL_ONE_INTRO_CONTENT = {
  title: 'THE UNINVITED GUEST',
  description: 'Four witnesses. Five secrets. One door that should never have been opened.',
  difficulty: 'EXPERT INVESTIGATION',
  puzzleCountLabel: '05 PUZZLES',
  ctaLabel: 'BEGIN INVESTIGATION',
};

export const ZARA_DIALOGUE_POOL: Record<ZaraDialogueCategory, string[]> = {
  landing: [
    'Well, look who finally found the entrance.',
    'Careful with the brass handle. It remembers fingerprints.',
    'You took your time getting here, Sonakshi.',
  ],
  hub: [
    'Five doors. Five secrets. Think you can handle that?',
    'Only one door yields tonight. Choose carefully.',
    'I keep track of every key in this hall. Mostly because nobody else can.',
  ],
  locked: [
    "Not so fast. You haven't earned this one yet.",
    'Locked tight. Even my claws cannot pry this latch open yet.',
    'Patience, detective. Finish the earlier clue first.',
  ],
  unlocking: [
    'Hear that brass click? Now things get interesting.',
    'One seal broken. Do not get overconfident just yet.',
  ],
  beforeGameplay: [
    "All right, detective. Let's see what you've got.",
    'Irfan left this study undisturbed for tonight. Every object in here keeps a secret.',
    'Do try to pay attention, Sonakshi. I dislike repeating clues.',
  ],
  incorrect: [
    "Really? That's your answer?",
    'Irfan expected sharper instincts than that.',
    'I would blink slowly at you, if I were not already doing it.',
    'That lock did not even flinch. Try reading the evidence again.',
  ],
  correct: [
    'Oh! Perhaps I underestimated you.',
    'Acceptable work, Sonakshi. Do not expect me to clap with paws.',
    'Clean deduction. Even Irfan would raise an eyebrow at that.',
  ],
  roaming: [
    'These floorboards creak less than your footsteps.',
    'I heard something rattle behind the wainscot. Probably nothing.',
    'Yes, I am watching you read.',
    'Irfan always leaves the best parchment near the rain-streaked glass.',
  ],
  sleeping: [
    'Wake me only if you find a clue worth my amber eyes.',
    'Resting my eyes. Definitely not napping on duty.',
  ],
  pet: [
    'Behind the left ear. Briefly. Then back to work.',
    'Purring is involuntary. Do not read into it.',
    'Very well, you may admire the fur for two seconds.',
  ],
  witnesses: [
    'Snigdha, Eva, Oggy, Sheersh... four names, four wax seals, and zero patience from me.',
    'Sheersh always leaves a heavy footprint, though Snigdha never stays where you first look.',
    'Eva and Oggy are practically inseparable on paper, just as on that mahogany desk.',
  ],
};
