import type { ContributorEntry, MediaCategory, RelatedChapter } from '../types/archive';

export interface ChapterDirectoryItem {
  number: string;
  key: RelatedChapter;
  slug: string;
  path: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  summary: string;
  worldPalette: {
    bgFrom: string;
    bgVia: string;
    bgTo: string;
    accent: string;
    secondary: string;
    cardBg: string;
  };
  defaultCategory: MediaCategory;
  defaultSubSlot: string;
  heroLabel: string;
}

export const CHAPTERS_DIRECTORY: ChapterDirectoryItem[] = [
  {
    number: '01',
    key: 'chapter_01',
    slug: 'the-night-that-forgot-the-clock',
    path: '/chapters/the-night-that-forgot-the-clock',
    title: 'That Six-Hour Conversation',
    shortTitle: 'Six-Hour Call',
    subtitle: 'Midnight until morning',
    summary:
      "We talked about so many random things I can't even list them now — just six hours passing before either of us noticed.",
    worldPalette: {
      bgFrom: '#0A1026',
      bgVia: '#141738',
      bgTo: '#211433',
      accent: '#E6C79C',
      secondary: '#B8D8EE',
      cardBg: 'rgba(13, 18, 42, 0.85)',
    },
    defaultCategory: 'sonakshi_irfan',
    defaultSubSlot: 'night_hero',
    heroLabel: 'Six Hours Until Morning',
  },
  {
    number: '02',
    key: 'chapter_02',
    slug: 'the-bunny-that-reminded-me-of-you',
    path: '/chapters/the-bunny-that-reminded-me-of-you',
    title: 'The First Gift I Got You',
    shortTitle: 'The Bunny',
    subtitle: 'Why I picked it out',
    summary:
      'I went looking around for something small and ended up picking that bunny because it felt just like your playful side.',
    worldPalette: {
      bgFrom: '#171225',
      bgVia: '#221830',
      bgTo: '#161B2E',
      accent: '#F2B8C6',
      secondary: '#B8D8EE',
      cardBg: 'rgba(30, 22, 42, 0.86)',
    },
    defaultCategory: 'bunny_gift',
    defaultSubSlot: 'bunny_hero',
    heroLabel: 'The Bunny Gift',
  },
  {
    number: '03',
    key: 'chapter_03',
    slug: 'the-first-pages-we-made',
    path: '/chapters/the-first-pages-we-made',
    title: 'Our First Date and That Diary',
    shortTitle: 'First Date & Diary',
    subtitle: 'Cutting leather and putting it together',
    summary:
      'Making that leather diary together on our first date, plus the truth-or-dare moment around friends that started everything.',
    worldPalette: {
      bgFrom: '#241410',
      bgVia: '#1A0F0E',
      bgTo: '#120A14',
      accent: '#E6C79C',
      secondary: '#F4E4CB',
      cardBg: 'rgba(38, 22, 18, 0.88)',
    },
    defaultCategory: 'diary_making',
    defaultSubSlot: 'diary_making',
    heroLabel: 'First Date & Handmade Diary',
  },
  {
    number: '04',
    key: 'chapter_04',
    slug: 'the-game-that-has-your-heart',
    path: '/chapters/the-game-that-has-your-heart',
    title: 'The Cricket Side of You',
    shortTitle: 'Cricket',
    subtitle: 'Tamil Nadu, recovery & effort',
    summary:
      'All the time and work you put into cricket, bouncing back after your finger injury, Shreyas Iyer, Rishabh Pant, and your dream India jersey.',
    worldPalette: {
      bgFrom: '#133C2B',
      bgVia: '#0C241A',
      bgTo: '#06130D',
      accent: '#7DD3A8',
      secondary: '#E6C79C',
      cardBg: 'rgba(11, 34, 24, 0.9)',
    },
    defaultCategory: 'cricket_photos',
    defaultSubSlot: 'cricket_hero',
    heroLabel: 'Cricket',
  },
  {
    number: '05',
    key: 'chapter_05',
    slug: 'the-little-things-that-give-you-away',
    path: '/chapters/the-little-things-that-give-you-away',
    title: 'Things I Remember About You',
    shortTitle: 'Little Things',
    subtitle: 'Poses, kunafa, Ash & your favourites',
    summary:
      'Your camera pouts, the kunafa laughs, Ash, your three colours, KitKat, butter chicken gravy without chicken, and Norway.',
    worldPalette: {
      bgFrom: '#19142B',
      bgVia: '#1E152E',
      bgTo: '#131629',
      accent: '#CBB6E8',
      secondary: '#B8D8EE',
      cardBg: 'rgba(28, 20, 44, 0.88)',
    },
    defaultCategory: 'sonakshi_candid',
    defaultSubSlot: 'camera',
    heroLabel: 'Little Things',
  },
  {
    number: '06',
    key: 'chapter_06',
    slug: 'the-people-who-know-you',
    path: '/chapters/the-people-who-know-you',
    title: 'Messages From Your People',
    shortTitle: 'Your People',
    subtitle: 'Notes, photos & videos from friends',
    summary:
      "Letters, photos, and wishes left by the people in your life. Open each person's name to see what they sent for you.",
    worldPalette: {
      bgFrom: '#0F2A46',
      bgVia: '#09172B',
      bgTo: '#060E1B',
      accent: '#B8D8EE',
      secondary: '#7DD3A8',
      cardBg: 'rgba(10, 25, 48, 0.88)',
    },
    defaultCategory: 'friends_photos',
    defaultSubSlot: 'sky_gallery',
    heroLabel: 'Messages From Your People',
  },
  {
    number: '07',
    key: 'chapter_07',
    slug: 'december-six',
    path: '/chapters/december-six',
    title: "It's Your Day, Sonakshi",
    shortTitle: 'December 6',
    subtitle: 'Photos, video montage & birthday note',
    summary:
      'Your birthday photo montage, video screening, countdown to December 6, cake candles, and what I wanted to say to you today.',
    worldPalette: {
      bgFrom: '#261428',
      bgVia: '#1A0F24',
      bgTo: '#110A18',
      accent: '#E6C79C',
      secondary: '#F2B8C6',
      cardBg: 'rgba(28, 17, 38, 0.9)',
    },
    defaultCategory: 'birthday_montage',
    defaultSubSlot: 'montage',
    heroLabel: 'December 6',
  },
];

export function getContributorSlug(entry: Pick<ContributorEntry, 'id' | 'name'>): string {
  if (entry.id.startsWith('contributor-')) {
    return entry.id.slice('contributor-'.length).toLowerCase();
  }
  const clean = entry.name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || entry.id.toLowerCase();
}

export function getContributorPath(entry: Pick<ContributorEntry, 'id' | 'name'>): string {
  return `/people/${getContributorSlug(entry)}`;
}

export function findContributorBySlug(
  contributors: ContributorEntry[],
  slug: string | undefined
): ContributorEntry | undefined {
  if (!slug) return undefined;
  const target = slug.trim().toLowerCase();
  return contributors.find(
    (c) => getContributorSlug(c) === target || c.id.toLowerCase() === target
  );
}

const VISITED_STORAGE_KEY = 'sonakshi_visited_chapter_paths_v2';

const EXTRA_TRACKABLE_PATHS = new Set<string>([
  '/how-it-started',
  '/how-it-started/six-hour-conversation',
  '/special-memories',
  '/things-we-hold-dear',
]);

function isTrackablePath(path: string): boolean {
  return (
    EXTRA_TRACKABLE_PATHS.has(path) ||
    CHAPTERS_DIRECTORY.some((ch) => ch.path === path) ||
    /^\/people\/[a-z0-9-]+$/i.test(path)
  );
}

export function readVisitedChapterPaths(): string[] {
  try {
    const raw = window.localStorage.getItem(VISITED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((p): p is string => typeof p === 'string' && isTrackablePath(p));
  } catch {
    return [];
  }
}

export function markChapterPathVisited(path: string): string[] {
  const existing = readVisitedChapterPaths();
  if (!isTrackablePath(path)) {
    return existing;
  }
  if (existing.includes(path)) {
    return existing;
  }
  const next = [...existing, path];
  try {
    window.localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}
