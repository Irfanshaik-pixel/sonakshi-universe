import type { PuzzleId, WitnessId } from '../types/secretChamber';

export interface PuzzleMetadata {
  id: PuzzleId;
  roman: string;
  code: string;
  title: string;
  studyObjectName: string;
  subtitle: string;
  evidenceWord: string;
  evidenceLabel: string;
  promptNote: string;
}

export const LEVEL_ONE_PUZZLES: PuzzleMetadata[] = [
  {
    id: 1,
    roman: 'I',
    code: 'PUZZLE 01',
    title: 'THE FOUR WITNESSES',
    studyObjectName: 'Witness Envelopes & Desk Drawers',
    subtitle: 'Assign each sealed witness envelope to its rightful mahogany desk drawer.',
    evidenceWord: 'KEYS',
    evidenceLabel: 'Recovered Word',
    promptNote: 'Arranged four witnesses across the mahogany drawers to recover the cipher key.',
  },
  {
    id: 2,
    roman: 'II',
    code: 'PUZZLE 02',
    title: 'THE FORGOTTEN ALPHABET',
    studyObjectName: 'Cipher Manuscript',
    subtitle: 'Reverse the companion shift upon the encrypted parchment using your first discovery.',
    evidenceWord: 'CLOCK',
    evidenceLabel: 'Decrypted Word',
    promptNote: 'Reversed the five-letter manuscript cipher under zero-based companion shifts.',
  },
  {
    id: 3,
    roman: 'III',
    code: 'PUZZLE 03',
    title: 'THE CLOCK WITHOUT TIME',
    studyObjectName: 'Wall Pendulum Clock',
    subtitle: 'Inspect the five golden Roman seals set around the silent dial.',
    evidenceWord: 'NORTH',
    evidenceLabel: 'Horological Word',
    promptNote: 'Converted Roman-ordered minute markings (A = 1) into a directional bearing.',
  },
  {
    id: 4,
    roman: 'IV',
    code: 'PUZZLE 04',
    title: 'THE INVISIBLE MESSAGE',
    studyObjectName: 'Cork & Brass Evidence Board',
    subtitle: 'Isolate the highest remaining ink in each column of the torn dispatch.',
    evidenceWord: 'MIRROR',
    evidenceLabel: 'Grid Word',
    promptNote: 'Harvested the topmost non-empty glyph in all six columns from left to right.',
  },
  {
    id: 5,
    roman: 'V',
    code: 'PUZZLE 05',
    title: 'THE LAST INDEX',
    studyObjectName: 'Locked Vault Cabinet',
    subtitle: 'Use the exact length of each earlier discovery to index four engraved verses.',
    evidenceWord: 'OPEN',
    evidenceLabel: 'Vault Word',
    promptNote: 'Indexed each engraved line by the letter-length of the preceding four discoveries.',
  },
];

export interface WitnessEnvelopeItem {
  id: WitnessId;
  name: string;
  hiddenLetter: string;
  waxMark: string;
  epigraph: string;
}

export const PUZZLE_01_WITNESSES: WitnessEnvelopeItem[] = [
  {
    id: 'snigdha',
    name: 'Snigdha',
    hiddenLetter: 'K',
    waxMark: 'Crescent',
    epigraph: 'Envelope sealed in deep crimson wax; inked initial visible beneath the flap.',
  },
  {
    id: 'eva',
    name: 'Eva',
    hiddenLetter: 'E',
    waxMark: 'Quill',
    epigraph: 'Fine cotton stationery stamped with an antique brass quill emblem.',
  },
  {
    id: 'oggy',
    name: 'Oggy',
    hiddenLetter: 'Y',
    waxMark: 'Compass',
    epigraph: 'Heavy parchment folded thrice; carries faint cedarwood resin from the desk.',
  },
  {
    id: 'sheersh',
    name: 'Sheersh',
    hiddenLetter: 'S',
    waxMark: 'Keyhole',
    epigraph: 'Dark-edged folio weighed down by a notched iron clasp.',
  },
];

export const PUZZLE_01_CLUES: string[] = [
  'Snigdha did not occupy drawer number 3.',
  'Snigdha occupied a drawer before Sheersh.',
  'Eva occupied the drawer immediately before Oggy.',
  'Oggy occupied a drawer before Sheersh.',
];

export const PUZZLE_01_CORRECT_ORDER: [WitnessId, WitnessId, WitnessId, WitnessId] = [
  'snigdha',
  'eva',
  'oggy',
  'sheersh',
];

export function validatePuzzle01(
  drawers: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null]
): boolean {
  return PUZZLE_01_CORRECT_ORDER.every((expectedId, index) => drawers[index] === expectedId);
}

export const PUZZLE_02_CONFIG = {
  ciphertext: 'MPMUU',
  key: 'KEYS',
  inscription: 'A letter never travels alone. Its companion determines how far it moves.',
  instruction:
    'Shift each encrypted letter backward using the repeating key from Puzzle 01, where A = 0, B = 1 … Z = 25 (modulo 26).',
  expectedAnswer: 'CLOCK',
};

export function validatePuzzle02(input: string): boolean {
  return input.trim().toUpperCase().replace(/[^A-Z]/g, '') === PUZZLE_02_CONFIG.expectedAnswer;
}

export interface ClockGoldenMark {
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  minute: number;
  note: string;
}

export const PUZZLE_03_CLOCK_MARKS: ClockGoldenMark[] = [
  { roman: 'I', minute: 14, note: 'First golden seal — positioned just past the second hour marker.' },
  { roman: 'II', minute: 15, note: 'Second golden seal — aligned squarely upon the quarter-hour tick.' },
  { roman: 'III', minute: 18, note: 'Third golden seal — set three minutes past the eastern quarter.' },
  { roman: 'IV', minute: 20, note: 'Fourth golden seal — resting beside the fourth-hour bezel.' },
  { roman: 'V', minute: 8, note: 'Fifth golden seal — pinned high near the upper-right rim.' },
];

export const PUZZLE_03_CONFIG = {
  inscription: 'Follow the Roman seals I through V, and let the first letter of the tongue stand for 1.',
  expectedAnswer: 'NORTH',
};

export function validatePuzzle03(input: string): boolean {
  return input.trim().toUpperCase().replace(/[^A-Z]/g, '') === PUZZLE_03_CONFIG.expectedAnswer;
}

/**
 * 5 rows x 6 columns parchment grid.
 * '·' represents an empty weathered parchment cell.
 * Reading the topmost non-empty letter in each column from left to right yields: M I R R O R.
 */
export const PUZZLE_04_GRID: string[][] = [
  ['·', '·', '·', 'R', '·', '·'],
  ['·', 'I', '·', 'A', '·', 'R'],
  ['M', '·', 'R', '·', 'O', '·'],
  ['A', 'R', 'O', 'N', 'T', 'E'],
  ['T', 'E', 'W', '·', 'H', 'D'],
];

export const PUZZLE_04_EXPECTED_CELLS: Array<{ row: number; col: number; letter: string }> = [
  { row: 2, col: 0, letter: 'M' },
  { row: 1, col: 1, letter: 'I' },
  { row: 2, col: 2, letter: 'R' },
  { row: 0, col: 3, letter: 'R' },
  { row: 2, col: 4, letter: 'O' },
  { row: 1, col: 5, letter: 'R' },
];

export function validatePuzzle04(selectedCells: Array<{ row: number; col: number }>): boolean {
  if (selectedCells.length !== PUZZLE_04_EXPECTED_CELLS.length) return false;
  return PUZZLE_04_EXPECTED_CELLS.every(
    (expected, idx) =>
      selectedCells[idx]?.row === expected.row && selectedCells[idx]?.col === expected.col
  );
}

export interface VaultIndexLine {
  lineNumber: 1 | 2 | 3 | 4;
  text: string;
  sourcePuzzle: PuzzleId;
  sourceWord: string;
  expectedAlphabeticIndex: number; // 1-based among alphabetic letters only
  expectedLetter: string;
}

export const PUZZLE_05_LINES: VaultIndexLine[] = [
  {
    lineNumber: 1,
    text: 'The old lock remembers.',
    sourcePuzzle: 1,
    sourceWord: 'KEYS',
    expectedAlphabeticIndex: 4,
    expectedLetter: 'O',
  },
  {
    lineNumber: 2,
    text: 'A deep promise waits.',
    sourcePuzzle: 2,
    sourceWord: 'CLOCK',
    expectedAlphabeticIndex: 5,
    expectedLetter: 'P',
  },
  {
    lineNumber: 3,
    text: 'One secret remains.',
    sourcePuzzle: 3,
    sourceWord: 'NORTH',
    expectedAlphabeticIndex: 5,
    expectedLetter: 'E',
  },
  {
    lineNumber: 4,
    text: 'Hidden doors remember.',
    sourcePuzzle: 4,
    sourceWord: 'MIRROR',
    expectedAlphabeticIndex: 6,
    expectedLetter: 'N',
  },
];

export function extractLineLetters(text: string): string[] {
  return text.replace(/[^A-Za-z]/g, '').split('');
}

export function validatePuzzle05(selectedIndices: Array<number | null>): boolean {
  if (selectedIndices.length !== PUZZLE_05_LINES.length) return false;
  const word = PUZZLE_05_LINES.map((line, i) => {
    const idx = selectedIndices[i];
    if (idx === null || idx === undefined) return '';
    const letters = extractLineLetters(line.text);
    return (letters[idx] || '').toUpperCase();
  }).join('');
  return word === 'OPEN';
}
