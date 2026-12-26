export type PrimaryStorySectionId =
  | 'how-it-started'
  | 'special-memories'
  | 'things-we-hold-dear';

export interface NestedMemoryItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  path: string;
  /** Canonical base path used for visited-progress tracking */
  trackPath: string;
  accentHex: string;
  featured?: boolean;
}

export interface PrimaryStorySection {
  id: PrimaryStorySectionId;
  romanNumeral: string;
  number: string;
  title: string;
  navLabel: string;
  path: string;
  /** Short poetic subtitle displayed on the three homepage entrance cards */
  cardSubtitle: string;
  /** Full narrative intro displayed at the top of the section landing page */
  narrativeIntro: string;
  themeLabel: string;
  palette: {
    bgFrom: string;
    bgVia: string;
    bgTo: string;
    accent: string;
    secondary: string;
    tertiary: string;
    surfaceTint: string;
  };
  /** Routes belonging inside this primary narrative section (for active nav & back-links) */
  memberPaths: string[];
  memories: NestedMemoryItem[];
}

export const PRIMARY_STORY_SECTIONS: PrimaryStorySection[] = [
  {
    id: 'how-it-started',
    romanNumeral: 'I',
    number: '01',
    title: 'How It Started',
    navLabel: 'How It Started',
    path: '/how-it-started',
    cardSubtitle: 'Every story has a beginning.',
    narrativeIntro: 'Every story has a beginning. This is ours.',
    themeLabel: 'The beginning of the story',
    palette: {
      bgFrom: '#2C1B18',
      bgVia: '#1F1315',
      bgTo: '#130B14',
      accent: '#E6C79C',
      secondary: '#F5E4C8',
      tertiary: '#D99B8C',
      surfaceTint: 'rgba(230, 199, 156, 0.14)',
    },
    memberPaths: [
      '/how-it-started',
      '/how-it-started/six-hour-conversation',
      '/chapters/the-night-that-forgot-the-clock',
      '/chapters/the-bunny-that-reminded-me-of-you',
      '/chapters/the-first-pages-we-made',
    ],
    memories: [
      {
        id: 'the-day-of-raised-hands',
        number: '01',
        title: 'The Day of Raised Hands',
        subtitle: 'Chapter I · The CR Elections.',
        description:
          'A classroom, an election speech, the votes, the victory and the first time Irfan noticed Sonakshi.',
        path: '/how-it-started?chapter=the-day-of-raised-hands',
        trackPath: '/how-it-started',
        accentHex: '#E6C79C',
      },
      {
        id: 'the-first-hello',
        number: '02',
        title: 'The First Hello',
        subtitle: 'Chapter II · A little excuse. A corridor. And our first conversation.',
        description:
          'The first meeting after the first period, the restroom excuse, the greetings and the conversation about joining the university swimming team.',
        path: '/how-it-started?chapter=the-first-hello',
        trackPath: '/how-it-started',
        accentHex: '#D99B8C',
      },
      {
        id: 'the-game-that-changed-things',
        number: '03',
        title: 'The Game That Changed Things',
        subtitle: 'Chapter III · Truth and Dare.',
        description:
          'The game with friends and the moment that led towards their first date.',
        path: '/how-it-started?chapter=the-game-that-changed-things',
        trackPath: '/how-it-started',
        accentHex: '#E8C589',
      },
      {
        id: 'the-bunny-gift',
        number: '04',
        title: 'The Bunny Gift',
        subtitle: 'Chapter IV · The First Gift I Got You.',
        description:
          'The bunny Irfan picked out for Sonakshi and the story behind the gift.',
        path: '/how-it-started?chapter=the-bunny-gift',
        trackPath: '/how-it-started',
        accentHex: '#F2B8C6',
      },
      {
        id: 'the-ikea-visit',
        number: '05',
        title: 'The IKEA Visit',
        subtitle: 'Chapter V · September 10, 2026.',
        description:
          'Their IKEA visit, wandering around, choosing things and enjoying the experience together.',
        path: '/how-it-started?chapter=the-ikea-visit',
        trackPath: '/how-it-started',
        accentHex: '#E8B87D',
      },
      {
        id: 'the-night-we-took-the-long-way',
        number: '06',
        title: 'The Night We Took the Long Way',
        subtitle: 'Chapter VI · REVA to Sarjapur. With Shahul.',
        description:
          'A late-night journey through cold weather and rain from REVA towards Sarjapur and back.',
        path: '/how-it-started?chapter=the-night-we-took-the-long-way',
        trackPath: '/how-it-started',
        accentHex: '#D89B52',
      },
      {
        id: 'our-first-date',
        number: '07',
        title: 'Our First Date',
        subtitle: 'Chapter VII · The Diary We Made Together.',
        description:
          'Their first date and the handmade leather diary they created together.',
        path: '/how-it-started?chapter=our-first-date',
        trackPath: '/how-it-started',
        accentHex: '#D99B8C',
      },
      {
        id: 'our-outings',
        number: '08',
        title: 'Our Outings',
        subtitle: 'Chapter VIII · The Little Adventures.',
        description:
          'The other outings, trips, stops, photographs and memories collected together.',
        path: '/how-it-started?chapter=our-outings',
        trackPath: '/how-it-started',
        accentHex: '#F4DFC0',
        featured: true,
      },
    ],
  },
  {
    id: 'special-memories',
    romanNumeral: 'II',
    number: '02',
    title: 'Special Memories',
    navLabel: 'Special Memories',
    path: '/special-memories',
    cardSubtitle: 'The moments that became memories.',
    narrativeIntro: "Some moments stay with us long after they've passed.",
    themeLabel: 'Shared experiences & her world',
    palette: {
      bgFrom: '#163529',
      bgVia: '#132420',
      bgTo: '#0D1318',
      accent: '#E8B87D',
      secondary: '#7DD3A8',
      tertiary: '#B8D8EE',
      surfaceTint: 'rgba(232, 184, 125, 0.14)',
    },
    memberPaths: [
      '/special-memories',
      '/chapters/the-game-that-has-your-heart',
    ],
    memories: [
      {
        id: 'cricket-side',
        number: '01',
        title: 'The Cricket Side of You',
        subtitle: 'Tamil Nadu, all-rounder identity & dedication',
        description:
          'The focus, discipline, and competitive fire you carry onto the field — both batting and bowling as an all-rounder.',
        path: '/chapters/the-game-that-has-your-heart#cricket-side',
        trackPath: '/chapters/the-game-that-has-your-heart',
        accentHex: '#7DD3A8',
      },
      {
        id: 'journey-and-comebacks',
        number: '02',
        title: 'The Journey and the Comebacks',
        subtitle: 'Effort & recovery after your finger injury',
        description:
          'Having to pause after your finger injury and still choosing to come back and keep putting in the work for what matters.',
        path: '/chapters/the-game-that-has-your-heart#comebacks',
        trackPath: '/chapters/the-game-that-has-your-heart',
        accentHex: '#F2B8C6',
      },
      {
        id: 'your-inspirations',
        number: '03',
        title: 'Your Inspirations',
        subtitle: 'Shreyas Iyer, Rishabh Pant & the India jersey dream',
        description:
          'The players whose game you admire and the blue India jersey you dream of wearing one day.',
        path: '/chapters/the-game-that-has-your-heart#inspirations',
        trackPath: '/chapters/the-game-that-has-your-heart',
        accentHex: '#B8D8EE',
      },
    ],
  },
  {
    id: 'things-we-hold-dear',
    romanNumeral: 'III',
    number: '03',
    title: 'Things We Hold Dear',
    navLabel: 'Things We Hold Dear',
    path: '/things-we-hold-dear',
    cardSubtitle: 'The little things that mean everything.',
    narrativeIntro: 'The smallest things are sometimes the ones we remember most.',
    themeLabel: 'Personal details, friends & December 6',
    palette: {
      bgFrom: '#261835',
      bgVia: '#1D142B',
      bgTo: '#131629',
      accent: '#F2B8C6',
      secondary: '#B8D8EE',
      tertiary: '#CBB6E8',
      surfaceTint: 'rgba(242, 184, 198, 0.14)',
    },
    memberPaths: [
      '/things-we-hold-dear',
      '/chapters/the-little-things-that-give-you-away',
      '/chapters/the-people-who-know-you',
      '/chapters/december-six',
    ],
    memories: [
      {
        id: 'remember-about-you',
        number: '01',
        title: 'Things I Remember About You',
        subtitle: 'Camera poses, kunafa laughs, Ash & little traits',
        description:
          'Your instant camera pouts, the kunafa double-meaning laughs, talking about Ash, and the quiet side when something hurts.',
        path: '/chapters/the-little-things-that-give-you-away#remember-about-you',
        trackPath: '/chapters/the-little-things-that-give-you-away',
        accentHex: '#F2B8C6',
      },
      {
        id: 'little-favourites',
        number: '02',
        title: 'Your Little Favourites',
        subtitle: 'Pastel colours, KitKat, gravy without chicken, songs & Norway',
        description:
          'Powder blue, blush pink, lilac, KitKat, butter chicken gravy strictly without chicken, Ye Fitoor Mera, Thangamey, and the Northern Lights.',
        path: '/chapters/the-little-things-that-give-you-away#favourites',
        trackPath: '/chapters/the-little-things-that-give-you-away',
        accentHex: '#CBB6E8',
      },
      {
        id: 'messages-from-your-people',
        number: '03',
        title: 'Messages From Your People',
        subtitle: 'Letters, photos & videos from the people in your life',
        description:
          'Every personal page left by your friends and family — open any name to read what they sent for your birthday.',
        path: '/chapters/the-people-who-know-you',
        trackPath: '/chapters/the-people-who-know-you',
        accentHex: '#B8D8EE',
      },
      {
        id: 'december-six-finale',
        number: '04',
        title: "It's Your Day, Sonakshi",
        subtitle: 'Birthday photos, montage, countdown, cake & Irfan’s letter',
        description:
          'Your December 6 celebration with photos, video screening, IST countdown, interactive candles, and a letter written for you.',
        path: '/chapters/december-six',
        trackPath: '/chapters/december-six',
        accentHex: '#E6C79C',
        featured: true,
      },
    ],
  },
];

export function getStorySectionById(id: PrimaryStorySectionId): PrimaryStorySection {
  return PRIMARY_STORY_SECTIONS.find((s) => s.id === id) ?? PRIMARY_STORY_SECTIONS[0];
}

export function getParentStorySectionForPath(pathname: string): PrimaryStorySection | null {
  if (pathname.startsWith('/people/')) {
    return getStorySectionById('things-we-hold-dear');
  }
  for (const section of PRIMARY_STORY_SECTIONS) {
    if (section.memberPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
      return section;
    }
  }
  return null;
}

export function getSectionVisitedCount(
  section: PrimaryStorySection,
  visitedPaths: string[]
): { visited: number; total: number } {
  const uniqueTargets = Array.from(new Set(section.memories.map((m) => m.trackPath)));
  const visited = uniqueTargets.filter((p) => visitedPaths.includes(p)).length;
  return { visited, total: uniqueTargets.length };
}
