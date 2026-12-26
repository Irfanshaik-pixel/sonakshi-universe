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
  { id: 'contributor-yusra', name: 'Yusra' },
  { id: 'contributor-oggy', name: 'Oggy' },
  { id: 'contributor-deekshith', name: 'Deekshith' },
  { id: 'contributor-sowjanya', name: 'Sowjanya' },
  { id: 'contributor-rohan', name: 'Rohan' },
  { id: 'contributor-sheersh', name: 'Sheersh Gupta' },
  { id: 'contributor-ramya', name: 'Ramya' },
];

const SNIGDHA_DEFAULT_LETTER = [
  'Hiii Paapa… HAPPYYYY BIRTHDAYYY…💖',
  'I love you to “your” moon and back 🌙✨.',
  "I remember the first time we properly met, sat down and talked for, I think, an hour. We talked about cricket, and the rest was just something stupid. I really don't know how fast we got this close, and your nicknames for me always come as a surprise. I'm really glad to have met you. You're genuinely one of those people who make life a little more entertaining, a little more chaotic, and definitely a little less boring. Whether we're laughing over the most unnecessary things, having random conversations, me talking shit about someone and you calming me down, or just being absolute idiots, there's never really a dull moment with you around.",
  "I hope you know how special you are, even though I'm probably never going to say it without making fun of you immediately afterwards.",
  'Wish you endless happiness, success, love, ridiculously good things that life has to offer, and an unlimited supply of donuts. 😜 I hope you never lose that childish side of yours. Keep laughing at stupid jokes, getting excited over the smallest things, and keep saying "Cheppu" every time we talk in Telugu and you don\'t understand (It\'s too cute, BTW…). And please, never stop being the little kid you are. I hope you get to experience all the little things that make you happy, because you genuinely deserve them.',
  "Also, I hope you get everything in BLUE because I don't think I need to explain how obsessed you are with that colour. At this point, I'm convinced you would reject a perfectly good gift just because it isn't blue. 😭💙",
  "On a serious note, I am proud of you for overcoming everything life threw your way this year (in the small amount of time I've known you). And I'm grateful to have seen you crying and to have come and talked to you that day. I hope you know that you never have to pretend to be okay around me. You can always talk, rant, cry or simply sit in silence.",
  'We\'ve come a long way from the girl who sat behind me and yelled "Civic sense!" for every answer in Eco class, and BABYGIRL, your obsession with Gowtham Sir 😭. Paapa, he is very old ma. PLEASE. I still don\'t understand what goes on in that little head of yours.',
  "And I hope you make it to the Indian team one day and make us proud (like we aren't already). I genuinely hope you get to live that dream, and I better be there to witness it. This is definitely for the free tickets and VIP access you could get us…😁. Don't forget us when you become famous, okay? I'll be the first one reminding everyone that I knew you before you became a celebrity.",
  "And you seriously need to stop wearing heels everywhere. It's not like you can walk steadily in flats, let alone in heels that are like 5 inches high. I'm genuinely concerned about your safety at this point. One wrong step and we'll be taking you to the hospital instead of wherever we're supposed to be going. 😭",
  "I hope we make a lot more memories together, have countless stupid conversations, go on random outings, eat way too many donuts, watch cricket matches, and argue about the most unnecessary things. I hope we have years of inside jokes that nobody else understands and stories that we'll look back at and laugh about 🥹.",
  "Thank you for being you, Doll. Thank you for making ordinary days a little more fun and for being someone I can genuinely be myself around. I'm really happy that two random people somehow ended up becoming this close.",
  'With lots of love,\nSnickyy..💋💖',
].join('\n\n');

const EVA_DEFAULT_LETTER = [
  'Heyy Lovee❤️,',
  'Happiestttt 18thh Birthdayyy my babyy girll✨️💋',
  'I am soooo proudd of youu for what youve become and youve grown into such a beautiful babyy🥹🥹❤️. The factt that your an adult and growingg up too fastt but still your my clumsyyy little babyy who thinks about others more than yourself and youve been the onee who has alwaysss been there for me no matter what happened😭🫶. Babyy, You always tell what is meant to happen, it will happen and I am saying God wanted us to be together and it was meant for us to meet and it happened🥹 Like meetingg youu was the bestestt thing everr happened in my life🫠😭 Youve heard my stories atleastttt 10000 times and still hearing all my yappingg idkk how do you handlee mee istgg😭 like Thankkk youu for coming into my life wifeyy💗✨️',
  "1st week of September is when I met youu... in the dome with oggyy and we just introduced ourselves. That was the best decision to come to that dome that same time and seeing you there and then meeting you around once in a while, i never imagined you would become my wifeyy at a point where I cant stopp thinking about you when your not around me... like seriouslyy every single time your not around me... I miss youu a lot and small things just reminds me of youu🫠🫠 I know i literally sound like a husband and I am actuallyy emotional right now... But I never ever wanna losee youu i repeat NEVER😭😭😭 its just been 4 months i have met you, yet feels like we've known each other like foreverr🫶",
  "Its crazy how some people take years to become close while some just walk into your life and they make you feel like home and you are one of them who would just know me if my tone changed or just 1 text which I am sooo happyy and blessed to have youu in my life✨️😭❤️. Your just 1 text of 'Helloooo Babyyy' makes my dayy soo muchhh betterr🫠❤️ . Youve been my partner in crime, my twin, my ' one word and i look at you because we both connect at the same timee', our late night convos and every laugh of ourss, uss beingg crazyy and annoyingg irfan, your my everything wifeyyy❤️ ALWAYS REMEMBER I AM ALWAYS THERE FOR YOU NO MATTER... I will be there by your side always🫶🫶.. I might not be there for youu in your Happiestttt days but for sure i will be there in your bad days. I hope God never separate us😭🫶",
  'Cheers to 18🥂 and I hope you have wonderful and blessed year ahead my love. We have to make manyyy moree memories so that I can tell our kidss about our love storyy👀👀 I am yourss and your minee babyy girl alwayss🥹💋',
  'I LOVEE YOUUUU SOOO MUCHHH MY CHOCOLATEE BABYYY💋💋❤️',
  'ALWAYSS AND FOREVER🥹❤️',
  'Evaaaa',
].join('\n\n');

const SHAHUL_DEFAULT_LETTER = [
  '🤍🫶🏻✨First of all, happiest birthday Sonaa ! 🫶🏻 Unna maari oru friend en life la kedaichadhu honestly romba special. College la unnoda friendship enakku kedaicha one of the best things. Un kooda spend panra ovvoru moment, namma pesura silly things, sirikkura moments, kalaaikura moments ellame enakku romba precious,adhum illamaa irfan Patti pesuradhu ellam eyy Romba funn irudhuchi . Nee just en friend mattum illa, enakku romba close ah irukkura oru person. 💌💌💌Sometimes words la solla mudiyadha alavukku nee enakku important. Eppovume ipdiye happy ah iru, un face la irukkura smile mattum eppovume maraiya koodadhu. Un life la nee nenakkura ellame nadakkanum, un dreams ellame fulfil aaganum. Evlo problems vandhalum strong ah face pannu, because nee deserve panradhu happiness mattum dhaan. Edhum think panna dhaa seriya aprm past ahh marandhu Serii future matum think pannu .Namma friendship college mudinja apramum ipdiye continue aaganum. Future la evlo busy aanaalum namma memories and friendship marakka koodadhu. Unna eppovume tease pannite iruppen, sometimes sanda poduven, but adhellam namma friendship oda part. Thank you for being such a beautiful part of my college life. Once again happiest birthday Sona ma 🤍🤍🤍stay blessed, stay happy and keep shining always! 🫂✨',
  '-Thangamana paiyan shahul',
].join('\n\n');

const OGGY_DEFAULT_LETTER = [
  'Hiiiiiiiiii sonakshiiiiiiiiii!!!!',
  'even though we have not been so close but i remember the very first time i spoke to you to follow me on Instagram and also called u the goat! because you are oneeeee!!!!!!',
  'honestly I’m very greatful to have you in my life.',
  'i really wish all your problems are mine and all my happiness is yours, i wish you the best in life and really want to see u wearing the indian jersey!',
  'life would be really incomplete without knowing that my GOAT is such a wonderful and sweet person.',
  'HAPPY HAPPY HAPPY BIRTHDAYYYYYYYYYYYYYYY!!!!',
  'U are really dear to me and i will not let anyone or anything hurt you in my presence and will always be there to protect you as your elder brother!',
  'sniggy will add some sense to your head because i myself lack that so don’t expect mature shit from me hehehehehe.',
  'i will be there with u whenever you need me and hope you are enjoying todays day!!!!!!',
  'I LOVE YOU SO MUCHHHHH CHOTUUUUU!',
  'WITH LOTS AND LOTS OF GAY ADVICE AND LOVE',
  'OGGY.',
].join('\n\n');

const YUSRA_DEFAULT_LETTER = [
  '🩷🎀',
  'Before anything I say, Happiest Birthday Sona! 🩷✨',
  'We met on the first day of college and we got so close. Now you are one of the ones who have a special place in my heart. 💌😚',
  "I haven't seen a bubbly girl more than you. Such a cutie you're! 🎀 Honestly, it was really difficult to see the girl who always laughed crying 3 months ago. Both of us were taken to different paths but our bond has never vanished. That alone proves how special the bond we share is. I like the way you talk, you smile, your cute expressions and your livelihood. Obviously, your eyes are the best of all! Such pretty eyes you got! 👀🎀",
  "I would say one thing very much and deeply. Sometimes, life takes us to a very difficult phase just to bless us with something so much better than what it had provided. Saw you crying, sobbing, and healing, but haven't seen a girl stronger than you. I am so proud of you for passing this phase and now you're in the best place you needed! 💪🏻🩷",
  "I hope you have a very robust b'day today! May God bless you with a lot of joy and strength. No matter where our lives take us to, I would like to share this special bond always! Lastly, never hesitate to tell me about your challenges cuz I will strongly be there for you always! 🫶🏻💋",
  "Once again, wish you a very special b'day today, cutiepie! 💌🫶🏻 May you receive all the happiness you deserve. Especially, God this gurl cuz she is a very joyful gurlll and has gone through so much. 🤍",
  'Stay happy, stay strong and keep shining always, future cricketer! 🩷🏏',
  '-Yusra',
].join('\n\n');

const DEEKSHITH_DEFAULT_LETTER = [
  'To my cutest Sonakshi, 💗🎀',
  'Happy Birthday in my cutie! 🥹💕',
  "I don't think words are ever enough to tell you how special you are to me, but today I just want to try. I'm so, so blessed to have someone like you in my life. You're not just my best friend, you're one of those little blessings that make life a lot more beautiful. 🫶🏻🫀",
  "Honestly, I'm so grateful that I have such a cutie in my life. Your existence itself is something precious to me, and I hope you never forget how much you mean to me. No matter what happens in life, whether it's your lowest days, your happiest moments, your tears, your laughter, your silence or your chaos, I'll always be there for you. You don't have to face everything alone, okay? ❤️😃",
  "Even if life gets difficult, even if things change, even if we have bad days, I want you to know that my care and love for you won't disappear. I'll always be cheering for you, supporting you, listening to you, and reminding you of how precious you are whenever you forget it. 🥹🫂",
  'You deserve the softest happiness, the biggest smiles, the most beautiful dreams and all the love this world can give. I hope your 5th December is filled with happiness that stays in your heart forever. 🎂✨',
  "And remember one thing, my cutie — I'll always be with you, through your lows and highs, through thick and thin. I'm blessed to have such a cutie as my best friend, and I wouldn't trade this friendship for anything. 💗🙂‍↕️",
  'Deekshu loves you so, so much, Sonakshi. 🥹🩷 Never stop smiling, never doubt your worth, and never forget that you have someone who cares for you a whole lot.',
  'Happy Birthday, my cutest bestie! 🎀💗🫂💋🫶🏼',
  'Forever your Deekshu. ❤️',
].join('\n\n');

const SOWJANYA_DEFAULT_LETTER = [
  'Happy Birthday to my favourite humannnn!❤️',
  '8 years of friendship, countless memories, endless laughter, emotional breakdowns (very similar in that😂) and everything in between. I honestly don’t know how to put into words how much you mean to me. You’ve been there through my highest highs and lowest lows, seen every version of me and still chosen to stay. You’ve been my constant through so many phases of life and I couldn’t be more grateful to have you.',
  'You’re not just my best friend, you’re my safe place, my biggest support system and one of the most important people in my life. Thank you for being someone I can always count on, someone who understands me even when I don’t say a word and someone who makes life a little easier just by being in it.',
  'If there’s one thing I’m sure of, it’s that I never want a version of my life where I don’t have you in it. Eight years down and I hope we have a lifetime of memories, adventures, laughter and growing together ahead of us.',
  'Never forgetting our memorable 5 years of sitting together in classrooms, making fun of you (with inniyan and our list)😂.',
  'May you keep hitting sixes, breaking records and chasing every dream that comes your way. May life always be your biggest winning innings, both on and off the field!',
  'I hope life gives you all the happiness you deserve because nobody deserves it more. No matter where life takes us or how much things change, you’ll always have a special place in my heart.💞',
  'I love you more than words could ever explain. Happiestttt Birthdayyyy, myy babyyyy! ❤️🧿',
  'Sowjanya',
].join('\n\n');

const ROHAN_DEFAULT_LETTER = [
  'Happy Birthday, Sonakshi! ❤️🎂',
  "It's actually crazy how we went from being complete strangers to becoming such good friends. All because of two idiots, we somehow had issues even before seeing each other's faces or properly knowing each other. And yeah, I'm still sorry for that video ahh! 😭",
  'Honestly, I never imagined our bond would turn out this crazy. I still remember our first proper conversation. We barely knew each other, yet somehow ended up chatting for an entire hour. And that juice incident, the idiot who brought it for you but somehow I ended up getting it 😂.',
  "As we started talking, we realised how much we had in common. Both of our roots are from West Bengal, and the craziest part? We're both practically professional cricketers and have played for the same club, just at different times. Like seriously, what are the odds? 😭",
  "It's funny to think about how our story started with so much confusion and anger, and look at us now. A lot has happened in just 2–3 months, but honestly, these have also been some of the best months with some really unforgettable memories.",
  "Thank you for all the conversations, laughs, random moments and memories. I'm genuinely glad that things turned out the way they did.",
  'Wishing you a happy, great, wonderful, cheerful and creamy birthday! 😂🎂❤️',
  'Stay the same, keep smiling and have the best day!',
  'With love (and a little bit of headache),\nRohan Sahoo ❤️😂',
].join('\n\n');

const SHEERSH_DEFAULT_LETTER = [
  'Dear Sonakshi, ❤️🎀',
  'Sabse pehle toh Happiest Birthday, meri chhoti si bachchi! 🥳❤️',
  'Yaar Sonakshi, tu sach mein ek alag hi piece hai! 😂 Kabhi-kabhi toh lagta hai ki tu badi ho hi nahi paayi. Abhi bhi ek chhoti si bachchi hai jo har waqt masti karne, hasne-hasaane aur sabko pareshan karne ke mission par rehti hai.',
  'Teri harkatein dekhkar kabhi hasi aati hai, toh kabhi lagta hai ki bhai, is bachchi ko sambhalega kaun! Fir uske baad Irfan yaad aa jaata hai. 🤣',
  'Honestly, life would be a little less fun without your crazy little antics! 😂',
  'Aur haan, Cricket! 🏏 Tera favourite hai, ye toh sabko pata hai. Cricket ki baat aate hi tere andar alag hi energy aa jaati hai. Lagta hai jaise duniya mein bas cricket hi sab kuch hai. 😂 Kabhi batting, kabhi bowling aur kabhi cricket ke naam par apni alag hi commentary shuru!',
  'Aur teri masti ka toh kya hi kehna! Tu jahan hoti hai, wahan shanti rehna almost impossible hai. Teri nautanki, teri baatein aur tera bachpana hi tujhe itna special banata hai.',
  "Never lose that crazy, childish and fun-loving side of yours because that's what makes you YOU!❤️",
  'Jokes apart, Sonakshi, tu ek bahut hi chhoti si aur mast insaan hai. Teri ye chhoti-chhoti harkatein, tera funny nature aur teri positive energy hamesha yaad rehne wali hain.',
  'Bas meri yahi wish hai ki teri life hamesha khushiyon se bhari rahe. Tere saare dreams poore hon, tujhe har jagah success mile aur tu hamesha aise hi hasti-muskurati rahe.',
  'May you achieve everything you wish for, keep smiling, keep shining and keep annoying everyone around you! 😂❤️',
  'Once again, Happy Birthday, Chhoti Bachchi! 🎂❤️',
  'Aur haan, thodi badi ho ja ab! Har waqt bachchi bani rehti hai! 😂',
  'From your brother\nSheersh Gupta ❤️',
].join('\n\n');

const RAMYA_DEFAULT_LETTER = [
  'Happy Birthday, Sonaaa! 🩷🥳',
  "Wishing you endless happiness, lots of love and success. I'm really glad to have you as a friend. Keep smiling, stay crazy and never stop being yourself. May all your dreams come true and may you always have reasons to smile. Have the best day everrr! Love youuu! ❤️🫂",
  "I hope this new chapter of your life brings you so many beautiful moments, wonderful opportunities and memories that you'll always look back on with a smile. Never stop being the bubbly, fun and lovely person you are. You deserve every little bit of happiness coming your way, and I hope this year gives you countless reasons to feel proud of yourself.",
  'Keep shining, Sonaaa. Sending you the biggest hugs and lots and lots of love! 🩷🎀',
  'With love,\nRamya ♡',
].join('\n\n');

export const PRIVATE_DEFAULT_CONTRIBUTORS: PrivateContributorSlot[] = NAMED_CONTRIBUTORS.map(
  (person, index) => ({
    id: person.id,
    name: person.name,
    relationship: '',
    starLabel: `#${String(index + 1).padStart(2, '0')}`,
    letter:
      person.id === 'contributor-snigdha'
        ? SNIGDHA_DEFAULT_LETTER
        : person.id === 'contributor-eva'
        ? EVA_DEFAULT_LETTER
        : person.id === 'contributor-shahul'
        ? SHAHUL_DEFAULT_LETTER
        : person.id === 'contributor-yusra'
        ? YUSRA_DEFAULT_LETTER
        : person.id === 'contributor-oggy'
        ? OGGY_DEFAULT_LETTER
        : person.id === 'contributor-deekshith'
        ? DEEKSHITH_DEFAULT_LETTER
        : person.id === 'contributor-sowjanya'
        ? SOWJANYA_DEFAULT_LETTER
        : person.id === 'contributor-rohan'
        ? ROHAN_DEFAULT_LETTER
        : person.id === 'contributor-sheersh'
        ? SHEERSH_DEFAULT_LETTER
        : person.id === 'contributor-ramya'
        ? RAMYA_DEFAULT_LETTER
        : '',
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
    title: 'To my Golden Eyes',
    subtitle: 'For December 6, 2026',
    body: [
      'To my Golden Eyes,',
      'Where do I even begin?',
      'So much has happened since July. Sometimes I look back and wonder how one person, who was practically a stranger at the beginning, became part of so many of my everyday thoughts and memories.',
      "I still remember when I first noticed you during the CR elections. You probably don't remember that moment the way I do, but I do. You voted for me, and somehow, that little moment stayed somewhere in my mind.",
      'Then came the conversations. Initially, they were about sports, swimming, badminton, forms, and all those little things. I never imagined that a simple conversation would eventually turn into something with so many chapters.',
      'And somewhere along the way, I started making plans.',
      "I won't pretend I was always natural about it. There were times when I overthought things, calculated my next move, thought about what to say, when to say it, and how to get a little closer to you. Sometimes I was so busy planning how to make things happen that I probably forgot to simply let them happen.",
      'I became more of a calculated person than the naturally silly person who just likes someone and wants to talk to them.',
      "But here's the truth: whatever I did, whatever I planned, and however much I overthought things, it came from a genuine place. I liked you. I wanted to know you better, understand you, make you smile, and become someone whose presence could make an ordinary day a little better.",
      "I still remember the Truth or Dare conversation. The way I ended up telling you something I probably would have kept to myself for much longer. I was nervous, but at least I didn't leave it unsaid. And I remember how calmly and maturely you handled that conversation. It told me something about the kind of person you were.",
      'Then came all those random conversations that slowly became familiar. The good mornings, the late-night talks, the unnecessary teasing, the little misunderstandings, the endless apologies, the random updates, and those conversations that started with absolutely nothing but somehow lasted so long.',
      "Who would have thought that a conversation about cats would lead to discussions about our little babies? Or that a random conversation about food would eventually make kunafa part of our vocabulary? And honestly, I don't think I'll ever be able to look at kunafa without remembering some of our conversations. 😭",
      'There were so many little things that probably seemed ordinary at the time but became memories without us even realising it.',
      "And then there's October 26.",
      "I don't think I can explain that day without smiling. I had spent so much time thinking about how to make it special, planning the little details and hoping everything would go well. But when the day actually arrived, it wasn't the plans that made it memorable. It was seeing you enjoy them.",
      'Your excitement, your expressions, your smile, the little moments in between, and the way the day unfolded — those are the things I remember most.',
      "And that handwritten letter? I wanted you to have something that wasn't just another message on a screen. Something you could keep, hold, and read again whenever you felt like it. Something that would remind you that you are appreciated and that someone took the time to put their thoughts into words just for you.",
      'Your reaction to it meant more to me than I can explain.',
      'Then November came with its own collection of memories, more conversations, more teasing, more little moments, and of course, our very important kunafa discussions. 😂',
      "I also realised something during all this: not every meaningful memory has to be a big occasion. Sometimes it's a random conversation at an odd hour, a silly nickname, a little joke that only makes sense to us, or simply knowing how someone's day went.",
      'Those moments matter too.',
      'And now, coming to your birthday.',
      "For the past month, I've tried to think of everything I could possibly do to make your birthday special. I wanted to create something that wasn't just a celebration of another year, but a collection of moments, efforts, and memories that would make you feel genuinely appreciated.",
      'I planned, created, changed things, stayed up, and probably overthought a hundred little details along the way. I wanted everything to come together beautifully. I hope it did. Actually, I think it definitely did — we planned it, after all.',
      "But more than anything, I hope you enjoyed it. I hope you smiled, laughed, felt special, and had a birthday that you'll remember fondly.",
      "I don't know whether I have managed to put everything into words. There are stories, conversations, moments, and feelings that would take an entire book to explain. And even then, I would probably remember something else after finishing it.",
      "What I do know is that I'm grateful for the memories we've made — from that first conversation in July to everything that followed.",
      'Thank you for being part of so many ordinary and extraordinary moments. Thank you for the conversations, the laughter, the patience, the little gestures, and for being unapologetically yourself.',
      "And please, never lose that energetic, talkative, expressive little personality of yours. Keep chasing your dreams, keep doing amazing things, keep being the champion you're working towards becoming, and never let the world take away that smile.",
      "I genuinely wish to see you achieve everything you've ever dreamed of. I'll always be cheering for you.",
      "And one last thing, Miss Enlightenment: don't overthink everything, okay? Sometimes it's perfectly fine to let things happen naturally. Not everything needs a plan. Some of the best memories happen when we least expect them.",
      'Happy birthday once again, my Golden Eyes.',
      'Stay happy, stay healthy, keep smiling, and keep being the little tornado that you are.',
    ].join('\n\n'),
    signature: 'With lots of love,\nIrfan',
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
