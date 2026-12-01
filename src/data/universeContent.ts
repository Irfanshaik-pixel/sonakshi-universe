/**
 * Safe public structural constants & TypeScript interfaces.
 * All private birthday personalization, letters, memories, contributor slots,
 * and timeline records are fetched exclusively from /api/archive/content after
 * server-enforced verification.
 */

export interface GardenFlowerDetail {
  id: string;
  subSlot: string;
  species: 'peony' | 'ranunculus' | 'carnation';
  tone: 'powder' | 'blush' | 'lilac';
  label: string;
  title: string;
  subtitle: string;
  note: string;
  highlights: string[];
  nicknameTag?: string;
}

export interface PaletteSwatch {
  name: string;
  hex: string;
  note: string;
}

export interface CricketMilestone {
  id: string;
  phase: string;
  title: string;
  detail: string;
}

export interface ScrapbookMemory {
  id: string;
  subSlot: string;
  label: string;
  title: string;
  handwrittenCaption: string;
  story: string;
  visualKind: 'clock' | 'bunny' | 'first-date' | 'diary' | 'truth-dare';
  photoPlaceholderLabel: string;
  audioNotePrompt: string;
}

export interface UniverseProfile {
  siteTitle: string;
  domain: string;
  openingLine: string;
  chapterOneCopy: string;
  subtitle: string;
  recipientName: string;
  birthdayYear: number;
  birthdayMonth: number;
  birthdayDay: number;
  nicknames: Array<{ name: string; context: string }>;
  personalityTraits: Array<{ trait: string; description: string }>;
  favouriteColours: PaletteSwatch[];
  gardenFlowers: GardenFlowerDetail[];
  cricketStory: {
    role: string;
    stateLevel: string;
    familyYears: string;
    startedWith: string;
    battingNote: string;
    bowlingNote: string;
    milestones: CricketMilestone[];
    setbackNote: string;
    favouritePlayers: Array<{ name: string; detail: string }>;
    dreamOutfit: string;
    personalNote: string;
  };
  scrapbookMemories: ScrapbookMemory[];
  favouriteQuickFacts: Array<{ category: string; value: string }>;
}

export interface MoodAssetMap {
  heroPeonies: string;
  cricketTwilight: string;
  lettersAndSweets: string;
  cinemaProjector: string;
  lilacHorizon: string;
}

export const PUBLIC_BIRTHDAY_DATE = {
  year: 2026,
  month: 12,
  day: 6,
  siteTitle: 'A Universe Called Sonakshi',
  domain: 'sonakshibirthday.online',
};
