export type BirthdayCharacterId =
  | 'irfan'
  | 'snigdha'
  | 'eva'
  | 'shahul'
  | 'yusra'
  | 'oggy'
  | 'deekshith'
  | 'sowjanya'
  | 'rohan'
  | 'sheersh'
  | 'ramya';

/**
 * Standardized canonical state machine shared across ALL animated Birthday Corridor characters:
 * idle -> selected -> notice -> turn -> greet -> approach_letter_station -> retrieve_envelope
 * -> open_envelope -> unfold_letter -> present_letter -> dialogue_hold -> await_user_choice
 * -> letter_reading -> finish -> farewell -> return -> idle
 */
export type CharacterAnimState =
  | 'idle'
  | 'selected'
  | 'notice'
  | 'turn'
  | 'greet'
  | 'approach_letter_station'
  | 'retrieve_envelope'
  | 'open_envelope'
  | 'unfold_letter'
  | 'present_letter'
  | 'dialogue_hold'
  | 'await_user_choice'
  | 'letter_reading'
  | 'finish'
  | 'farewell'
  | 'return';

export interface CharacterDialogueLine {
  id: string;
  text: string;
  /** Minimum comfortable reading time in ms (>= 6000 ms, scaled at ~190 WPM + comprehension cushion). */
  minReadMs: number;
  /** Subtle expression pose key paired with this dialogue line during dialogue_hold. */
  poseHint: 'read' | 'smile' | 'wave';
}

export type LetterBlockTone = 'salutation' | 'body' | 'emphasis' | 'signature' | 'ps' | 'section_label' | 'empty_notice';

export interface LetterParagraphSpec {
  id: string;
  tone: LetterBlockTone;
  /** Exact verbatim lines inside this paragraph (signature uses two lines: e.g. "With love," and "Irfan"). */
  lines: string[];
  /** Optional emotional expression hint synced when this paragraph is narrated aloud. */
  expression?: 'soft' | 'smile' | 'emotional' | 'neutral';
}

export interface BirthdayCharacterAssets {
  portraitHero: string;
  poses: {
    standingPrimary: string;
    front: string;
    threeQuarter: string;
    side: string;
    back: string;
    walk: string;
  };
  acting: {
    notice?: string;
    wave: string;
    pickup: string;
    seal: string;
    unfold: string;
    read: string;
    smile: string;
    holdChest?: string;
    farewell: string;
    readingExpressions?: Partial<Record<'soft' | 'smile' | 'emotional' | 'neutral', string>>;
  };
}

export interface BirthdaySalonAssets {
  roomBackground: string;
  writingDesk: string;
  waxEnvelope: string;
}

export interface CharacterStagePlacement {
  /** Idle horizontal center percentage on desktop (0-100). */
  idleLeftDesktop: number;
  /** Idle horizontal center percentage on mobile (0-100). */
  idleLeftMobile: number;
  /** Horizontal center percentage when standing beside the writing desk. */
  deskStopLeft: number;
  /** Whether the native walk sprite faces right (false) or left (true) by default. */
  walkSpriteFacesLeft?: boolean;
  /** Relative visual height classes so characters match realistic anime height proportions. */
  heightClass: string;
  /** Optional real-world height reference in cm (e.g., 193 cm for Deekshith at ~6'4"). */
  heightCm?: number;
  /** Calibrated eyelid blink box percentages over standingPrimary pose. */
  blinkBox: {
    left: string;
    top: string;
    width: string;
    height: string;
    lidColor: string;
  };
  /** Calibrated subtle mouth pulse box over acting.read cutout. */
  mouthBox: {
    left: string;
    top: string;
    width: string;
    height: string;
  };
  /** Envelope placement percentages on the shared writing desk blotter. */
  deskEnvelopeSlot: {
    left: string;
    top: string;
    width: string;
    rotate: number;
  };
}

export interface BirthdayCharacterSpec {
  id: BirthdayCharacterId;
  contributorId: string;
  orderNumber: number;
  name: string;
  /** Optional concise first name used inside action buttons like "Open Sheersh's Letter". */
  shortName?: string;
  deskLabel: string;
  hoverPrompt: string;
  greetingLine: string;
  unfoldLine: string;
  /** Optional distinct dialogue bubble shown specifically during Stage 4 letter presentation. */
  presentLine?: string;
  closingMessage: string;
  letterTitle: string;
  letterSubtitle: string;
  /** Static verbatim letter (used for Irfan); dynamic contributor records resolve live from UniverseContext. */
  letterSource: 'static_verbatim' | 'archive_contributor';
  paragraphs: LetterParagraphSpec[];
  assets: BirthdayCharacterAssets;
  placement: CharacterStagePlacement;
  voicePreferences: {
    lang: string;
    rate: number;
    pitch: number;
    preferredVoiceHints: string[];
    /** When true, avoids English-only slang/letter-collapse rewrites so bilingual Tamil-English words stay intact. */
    skipEnglishSlangNormalization?: boolean;
  };
  /** Optional honest note displayed quietly under voice controls (e.g., bilingual Tanglish TTS note). */
  narrationLanguageNote?: string;
  /** Optional subtle parchment header motif tailored to the character's personality. */
  stationeryMotif?: 'classic' | 'oggy_playful' | 'yusra_floral' | 'deekshith_floral' | 'sheersh_cricket' | 'ramya_peony' | 'sowjanya_peony';
}

export interface BirthdayRosterSlot {
  id: BirthdayCharacterId;
  contributorId: string;
  orderNumber: number;
  name: string;
  hasAnimatedCharacter: boolean;
}

export interface ResolvedCharacterLetter {
  title: string;
  subtitle: string;
  relationship: string;
  paragraphs: LetterParagraphSpec[];
  hasAuthenticContent: boolean;
  contributorSlugPath: string;
  attributionLabel: string;
}

export interface LetterNarrationSentence {
  index: number;
  paragraphId: string;
  text: string;
  expression: 'soft' | 'smile' | 'emotional' | 'neutral';
}
