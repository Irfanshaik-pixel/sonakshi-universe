export interface PrivateContributorSlot {
  id: string;
  name: string;
  relationship: string;
  starLabel: string;
  letter: string;
  birthdayWish: string;
  sharedMemory: string;
  optionalSurprise: string;
  photoUrls: string[];
  photoCaptions: string[];
  videoUrl: string;
  orderIndex: number;
  isPublished: boolean;
}

export const MOOD_ASSET_FILES: Record<string, string> = {
  heroPeonies: 'hero_peonies_still_life_1795630670852.jpg',
  cricketTwilight: 'mood_cricket_twilight_1795630671894.jpg',
  lettersAndSweets: 'mood_letters_vinyl_1795630672898.jpg',
  cinemaProjector: 'mood_cinema_reel_1795630671939.jpg',
  lilacHorizon: 'mood_lilac_horizon_1795630672623.jpg',
};

export const CHAMBER_ASSET_FILES: Record<string, string> = {
  landingDoors: 'chamber_landing_doors_1795763875309.jpg',
  entry2d: 'chamber_entry_2d_1795790074394.jpg',
  level1Study: 'chamber_level1_study_1795763877482.jpg',
  level2Library: 'chamber_level2_library_1795763877970.jpg',
  level3Clockroom: 'chamber_level3_clockroom_1795763877403.jpg',
  level4Writing: 'chamber_level4_writing_1795763879208.jpg',
  level5Vault: 'chamber_level5_vault_1795763878552.jpg',
};

export const PRIVATE_MOOD_ASSETS = {
  heroPeonies: '/api/media/mood/heroPeonies',
  cricketTwilight: '/api/media/mood/cricketTwilight',
  lettersAndSweets: '/api/media/mood/lettersAndSweets',
  cinemaProjector: '/api/media/mood/cinemaProjector',
  lilacHorizon: '/api/media/mood/lilacHorizon',
};

export const PRIVATE_UNIVERSE_PROFILE = {
  siteTitle: 'A Universe Called Sonakshi',
  domain: 'sonakshibirthday.online',
  openingLine: 'Made for you, Sonakshi.',
  chapterOneCopy:
    "I wanted to put a few real things together in one place for you. The night we talked for six hours, the bunny, making that leather diary, the side of you that shows up on the cricket field, and the small habits you probably don't realise I notice. Take a look around.",
  subtitle: 'Made for Sonakshi Agarwal — December 6, 2026.',
  recipientName: 'Sonakshi Agarwal',
  birthdayYear: 2026,
  birthdayMonth: 12,
  birthdayDay: 6,
  nicknames: [
    {
      name: 'Chil Champa',
      context: 'Fits how loud, fun, and lively you get without even trying.',
    },
    {
      name: 'Golden Eyes',
      context: 'The code that let you in here.',
    },
    {
      name: 'Kohinoor',
      context: 'One of your names — strong and impossible to miss.',
    },
    {
      name: 'Thangamey',
      context: 'A song you like, and a name that suits you.',
    },
    {
      name: 'Bangaram',
      context: 'What I call you when you are being playful or quiet.',
    },
  ],
  personalityTraits: [
    {
      trait: 'Chaotic & Funny',
      description:
        'A conversation with you never stays predictable for long. Half the time we end up laughing over something completely random.',
    },
    {
      trait: 'Thoughtful & Kind',
      description:
        'Even when you are dealing with your own hectic days or recovery, you still check in and show up for people.',
    },
    {
      trait: 'Playful on Camera',
      description:
        'The moment someone pulls out a phone, your pose and pout show up automatically.',
    },
    {
      trait: 'Competitive on the Field',
      description:
        'Off the field you are goofy and warm. The second cricket starts, that whole switch flips.',
    },
  ],
  favouriteColours: [
    { name: 'Powder Blue', hex: '#B8D8EE', note: 'One of your go-to colours.' },
    { name: 'Blush Pink', hex: '#F2B8C6', note: 'Soft pink — always suits you.' },
    { name: 'Lilac', hex: '#CBB6E8', note: 'Your third favourite shade.' },
  ],
  gardenFlowers: [
    {
      id: 'camera-flower',
      subSlot: 'camera',
      species: 'peony' as const,
      tone: 'blush' as const,
      label: '01 · Camera Poses',
      title: 'The Camera Pout',
      subtitle: 'Instant pose every time',
      note: 'The way you immediately start posing when someone takes out a camera — and your pouts that show up right away.',
      highlights: ['Automatic pout', 'Cute camera poses', 'Never caught unprepared'],
      nicknameTag: 'Chil Champa',
    },
    {
      id: 'chaos-flower',
      subSlot: 'chaos',
      species: 'ranunculus' as const,
      tone: 'lilac' as const,
      label: '02 · Moods',
      title: 'Chaotic, Annoyed & Quiet',
      subtitle: 'All your different moods',
      note: 'You can be super energetic and funny one minute, make the funniest faces when you are angry or annoyed, and go completely quiet when something actually hurts you.',
      highlights: [
        'Unpredictable sense of humour',
        'Funny expressions when annoyed',
        'Completely quiet when hurt',
      ],
      nicknameTag: 'Bangaram',
    },
    {
      id: 'cricket-flower',
      subSlot: 'cricket',
      species: 'carnation' as const,
      tone: 'powder' as const,
      label: '03 · Cricket',
      title: 'The Cricket Switch',
      subtitle: 'Different person on the pitch',
      note: 'Whenever cricket comes up, you lock in completely. The playful side steps back and you get serious and competitive.',
      highlights: ['All-rounder mindset', 'Competitive focus', 'Serious about the work'],
      nicknameTag: 'Kohinoor',
    },
    {
      id: 'ash-flower',
      subSlot: 'ash',
      species: 'peony' as const,
      tone: 'powder' as const,
      label: '04 · Ash',
      title: 'Ash, Your Cat',
      subtitle: 'Always brightens your mood',
      note: 'I know how much you enjoy talking about Ash. Bringing up your cat is probably the quickest way to get a genuine smile out of you.',
      highlights: ['Your cat Ash', 'Favourite topic', 'Instant smile'],
      nicknameTag: 'Golden Eyes',
    },
    {
      id: 'kunafa-flower',
      subSlot: 'kunafa',
      species: 'ranunculus' as const,
      tone: 'blush' as const,
      label: '05 · Kunafa',
      title: 'The Kunafa Incident',
      subtitle: 'I still hear about this',
      note: "Don't even get me started on the kunafa situation. Watching me eat kunafa and accidentally say something with a double meaning left you laughing way too hard.",
      highlights: ['Eating kunafa', 'Accidental double meaning', 'Unstoppable laughing'],
      nicknameTag: 'Thangamey',
    },
    {
      id: 'favourites-flower',
      subSlot: 'favourites',
      species: 'carnation' as const,
      tone: 'lilac' as const,
      label: '06 · Random Favourites',
      title: 'Little Favourites',
      subtitle: 'Details I remember',
      note: 'Butter chicken gravy without the chicken, KitKat, Ye Fitoor Mera and Thangamey, peonies, ranunculus, carnations, and wanting to see the Northern Lights in Norway.',
      highlights: [
        'Colours: Powder Blue, Blush Pink, Lilac',
        'Flowers: Peonies, Ranunculus, Carnations',
        'Food: Butter chicken gravy (no chicken), KitKat, Kunafa',
        'Songs: Ye Fitoor Mera & Thangamey',
        'Trip: Norway for the Northern Lights',
      ],
    },
  ],
  cricketStory: {
    role: 'All-Rounder',
    stateLevel: 'Tamil Nadu',
    familyYears: 'Around 4 years of cricket around the house',
    startedWith: 'Started with badminton first',
    battingNote: 'Focused, patient when needed, and never backs away from a challenge.',
    bowlingNote: 'Brings competitive energy and keeps pushing even when things get tough.',
    milestones: [
      {
        id: 'ms-badminton',
        phase: 'How it started',
        title: 'Started With Badminton',
        detail:
          'Before cricket took over, you actually started out playing badminton.',
      },
      {
        id: 'ms-roots',
        phase: 'Family background',
        title: 'Around 4 Years of Cricket Around Home',
        detail:
          'Having cricket in the family for about four years naturally pulled you closer to the game.',
      },
      {
        id: 'ms-tn',
        phase: 'Tamil Nadu',
        title: 'Played at State Level',
        detail:
          'Put in the work as an all-rounder and played cricket for Tamil Nadu.',
      },
    ],
    setbackNote:
      "I know it hasn't always been smooth. Having to take a break because of your finger injury and start all over again takes real patience. Even while juggling recovery, health, and busy days, you still keep showing up for the things and people that matter to you.",
    favouritePlayers: [
      {
        name: 'Shreyas Iyer',
        detail: 'You like his game and even his jersey number.',
      },
      {
        name: 'Rishabh Pant',
        detail: 'One of your favourites to watch — plus his jersey number too.',
      },
    ],
    dreamOutfit: 'Playing for India and wearing the Indian jersey.',
    personalNote:
      "I haven't watched you play a match yet, but I hope I get to see that completely different side of you one day.",
  },
  scrapbookMemories: [
    {
      id: 'mem-six-hours',
      subSlot: 'six_hours',
      label: 'Memory 01 · Six Hours',
      title: 'That Six-Hour Conversation',
      handwrittenCaption: 'kept talking right into morning',
      story:
        "I honestly don't remember everything we spoke about that night. We talked about so many different things that I couldn't even list them now. All I remember is that we kept talking, and somehow six hours had passed. Neither of us seemed to run out of things to say. That's one conversation I won't forget.",
      visualKind: 'clock' as const,
      photoPlaceholderLabel: 'No photos added here yet.',
      audioNotePrompt: 'Six-hour night conversation',
    },
    {
      id: 'mem-bunny',
      subSlot: 'bunny_gift',
      label: 'Memory 02 · First Gift',
      title: 'The First Gift I Got You',
      handwrittenCaption: 'picked it out because it reminded me of you',
      story:
        'This was the first gift I got you. I remember going around looking for something, and I ended up choosing that bunny because it reminded me of you. It was cute, sweet and playful, just like the way I see you. I wanted you to feel happy whenever you looked at it. More than anything, I wanted you to feel appreciated.',
      visualKind: 'bunny' as const,
      photoPlaceholderLabel: 'No bunny photos added yet.',
      audioNotePrompt: 'The bunny gift',
    },
    {
      id: 'mem-first-date',
      subSlot: 'first_date',
      label: 'Memory 03 · First Date',
      title: 'Our First Date',
      handwrittenCaption: 'the day we made that diary',
      story:
        "I still remember making that diary with you on our first date. I helped you cut the leather and showed you how to put it together. It might seem like a small thing, but I genuinely enjoyed that day. We actually got to make something together, and that's what makes it a memory worth keeping.",
      visualKind: 'first-date' as const,
      photoPlaceholderLabel: 'No first-date photos added yet.',
      audioNotePrompt: 'First date photos',
    },
    {
      id: 'mem-diary',
      subSlot: 'diary_making',
      label: 'Memory 04 · Handmade Diary',
      title: 'Making That Leather Diary',
      handwrittenCaption: 'cutting leather and putting the pages together',
      story:
        'Sitting there cutting the leather and helping you put the pages together was simple, hands-on, and honestly one of my favourite parts of the day.',
      visualKind: 'diary' as const,
      photoPlaceholderLabel: 'No diary workshop photos added yet.',
      audioNotePrompt: 'Making the diary',
    },
    {
      id: 'mem-truth-dare',
      subSlot: 'truth_or_dare',
      label: 'Memory 05 · Truth or Dare',
      title: 'That Truth-or-Dare Game',
      handwrittenCaption: 'when it first came out',
      story:
        'Playing truth or dare with friends when someone asked who I thought was attractive and might actually date — and the honest answer was you.',
      visualKind: 'truth-dare' as const,
      photoPlaceholderLabel: 'No group photos added here yet.',
      audioNotePrompt: 'Truth or dare moment',
    },
  ],
  favouriteQuickFacts: [
    { category: 'Colours', value: 'Powder Blue, Blush Pink & Lilac' },
    { category: 'Flowers', value: 'Peonies, Ranunculus & Carnations' },
    { category: 'Food', value: 'Butter chicken gravy (no chicken), KitKat & Kunafa' },
    { category: 'Songs', value: 'Ye Fitoor Mera & Thangamey' },
    { category: 'Habits', value: "Easygoing with drinks · Doesn't read many books" },
    { category: 'Bucket List', value: 'Seeing the Northern Lights in Norway' },
  ],
};

const NAMED_CONTRIBUTORS: Array<{ id: string; name: string }> = [
  { id: 'contributor-irfan', name: 'Irfan' },
  { id: 'contributor-snigdha', name: 'Snigdha' },
  { id: 'contributor-eva', name: 'Eva' },
  { id: 'contributor-shahul', name: 'Shahul' },
  { id: 'contributor-oggy', name: 'Oggy' },
  { id: 'contributor-disha', name: 'Disha' },
  { id: 'contributor-pranav', name: 'Pranav' },
  { id: 'contributor-yusra', name: 'Yusra' },
  { id: 'contributor-robin', name: 'Robin' },
  { id: 'contributor-deekshith', name: 'Deekshith' },
  { id: 'contributor-sowjanya', name: 'Sowjanya' },
];

export const PRIVATE_DEFAULT_CONTRIBUTORS: PrivateContributorSlot[] = NAMED_CONTRIBUTORS.map(
  (person, index) => ({
    id: person.id,
    name: person.name,
    relationship: '',
    starLabel: `#${String(index + 1).padStart(2, '0')}`,
    letter: '',
    birthdayWish: '',
    sharedMemory: '',
    optionalSurprise: '',
    photoUrls: [],
    photoCaptions: [],
    videoUrl: '',
    orderIndex: index + 1,
    isPublished: true,
  })
);

// Intentionally empty by default so only real photographs and videos of Sonakshi are shown.
export const PRIVATE_DEFAULT_GALLERY: never[] = [];

export const PRIVATE_DEFAULT_TIMELINE = [
  {
    id: 'chapter-badminton',
    yearLabel: 'Beginnings',
    title: 'Started With Badminton',
    subtitle: 'Before cricket',
    narrative:
      'Before cricket became your main sport, you started out playing badminton.',
    category: 'cricket',
    mediaUrl: '',
    orderIndex: 1,
    isPublished: true,
    createdBy: 'curated-template',
  },
  {
    id: 'chapter-tamil-nadu',
    yearLabel: 'State Level',
    title: 'Playing for Tamil Nadu',
    subtitle: 'All-rounder & family cricket roots',
    narrative:
      'With around four years of cricket around your family, you stepped up and played at the Tamil Nadu level as an all-rounder.',
    category: 'cricket',
    mediaUrl: '',
    orderIndex: 2,
    isPublished: true,
    createdBy: 'curated-template',
  },
  {
    id: 'chapter-resilience',
    yearLabel: 'Comeback',
    title: 'Starting Again After Your Finger Injury',
    subtitle: 'Putting the work back in',
    narrative:
      'Having to stop after breaking your finger and build back up again takes real effort, and you never stopped caring about the game.',
    category: 'cricket',
    mediaUrl: '',
    orderIndex: 3,
    isPublished: true,
    createdBy: 'curated-template',
  },
];

export const PRIVATE_DEFAULT_SITE_CONTENT = {
  irfan_letter: {
    slug: 'irfan_letter',
    title: "Happy Birthday, Sonakshi",
    subtitle: 'For December 6, 2026',
    body: [
      'Happy birthday, Sonakshi.',
      "I hope today reminds you of how many people appreciate having you in their lives. I hope you give yourself some credit for everything you've worked for, especially the things that haven't been easy — like coming back from your finger injury and still showing up for everyone even when your own schedule is packed.",
      "Keep being your chaotic, funny, competitive and genuinely thoughtful self. Keep going after the things you want, especially cricket. I still haven't gotten to watch you play a match in person, so I'm holding onto that for later — along with hoping you get to see the Northern Lights in Norway one day.",
      "And please, never underestimate how much the little things you do mean to the people around you.",
    ].join('\n\n'),
    signature: '— Irfan',
    videoUrl: '',
    posterUrl: '',
    updatedBy: 'curated-template',
  },
  birthday_film: {
    slug: 'birthday_film',
    title: 'Birthday Video Montage',
    subtitle: 'Clips & moments for December 6',
    body: 'Real clips and photos put together for your birthday.',
    signature: 'December 6, 2026',
    videoUrl: '',
    posterUrl: '',
    updatedBy: 'curated-template',
  },
  closing_note: {
    slug: 'closing_note',
    title: "It's Your Day, Sonakshi",
    subtitle: 'Come back here whenever you feel like it.',
    body: 'No matter how hectic things get, you always have people in your corner cheering for you.',
    signature: 'sonakshibirthday.online · December 6, 2026',
    videoUrl: '',
    posterUrl: '',
    updatedBy: 'curated-template',
  },
};

export function getPrivateArchivePayload() {
  return {
    profile: PRIVATE_UNIVERSE_PROFILE,
    moodAssets: PRIVATE_MOOD_ASSETS,
    mediaItems: PRIVATE_DEFAULT_GALLERY,
    timelineChapters: PRIVATE_DEFAULT_TIMELINE,
    contributors: PRIVATE_DEFAULT_CONTRIBUTORS,
    siteContent: PRIVATE_DEFAULT_SITE_CONTENT,
  };
}
