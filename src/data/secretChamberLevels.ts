import type { ChamberLevelDefinition } from '../types/secretChamber';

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

