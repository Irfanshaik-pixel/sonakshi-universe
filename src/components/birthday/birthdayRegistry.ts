import type { BirthdayWish, ContributorEntry } from '../../types/archive';
import { getContributorPath } from '../../data/chaptersCatalog';
import type {
  BirthdayCharacterId,
  BirthdayCharacterSpec,
  BirthdayRosterSlot,
  BirthdaySalonAssets,
  LetterNarrationSentence,
  LetterParagraphSpec,
  ResolvedCharacterLetter,
} from './birthdayTypes';

export const BIRTHDAY_SALON_ASSETS: BirthdaySalonAssets = {
  roomBackground: '/assets/birthday/salon/birthday_salon_bg.jpg',
  writingDesk: '/assets/birthday/salon/vintage_writing_desk.png',
  waxEnvelope: '/assets/birthday/salon/crafted_wax_envelope.png',
};

/**
 * Character 01 of 11 — Irfan.
 * Preserved 100% intact: approved assets, exact verbatim letter, greeting, closing, and voice settings.
 */
export const IRFAN_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'irfan',
  contributorId: 'contributor-irfan',
  orderNumber: 1,
  name: 'Irfan',
  deskLabel: 'Irfan',
  hoverPrompt: 'Irfan has something to tell you.',
  greetingLine: 'Hey, birthday girl. I wrote something for you.',
  unfoldLine: 'I hope you have a little time for this one.',
  closingMessage: 'Keep this one somewhere close.',
  letterTitle: 'Before You Turn This Page',
  letterSubtitle: 'From Irfan, with all the words I could never quite say.',
  letterSource: 'static_verbatim',
  paragraphs: [
    { id: 'p-01', tone: 'salutation', lines: ['To my Golden Eyes,'], expression: 'soft' },
    { id: 'p-02', tone: 'body', lines: ['Where do I even begin?'], expression: 'soft' },
    {
      id: 'p-03',
      tone: 'body',
      lines: [
        'So much has happened since July. Sometimes I look back and wonder how one person, who was practically a stranger at the beginning, became part of so many of my everyday thoughts and memories.',
      ],
      expression: 'soft',
    },
    {
      id: 'p-04',
      tone: 'body',
      lines: [
        "I still remember when I first noticed you during the CR elections. You probably don't remember that moment the way I do, but I do. You voted for me, and somehow, that little moment stayed somewhere in my mind.",
      ],
      expression: 'smile',
    },
    {
      id: 'p-05',
      tone: 'body',
      lines: [
        'Then came the conversations. Initially, they were about sports, swimming, badminton, forms, and all those little things. I never imagined that a simple conversation would eventually turn into something with so many chapters.',
      ],
      expression: 'smile',
    },
    {
      id: 'p-06',
      tone: 'body',
      lines: ['And somewhere along the way, I started making plans.'],
      expression: 'soft',
    },
    {
      id: 'p-07',
      tone: 'body',
      lines: [
        "I won't pretend I was always natural about it. There were times when I overthought things, calculated my next move, thought about what to say, when to say it, and how to get a little closer to you. Sometimes I was so busy planning how to make things happen that I probably forgot to simply let them happen.",
      ],
      expression: 'soft',
    },
    {
      id: 'p-08',
      tone: 'body',
      lines: [
        'I became more of a calculated person than the naturally silly person who just likes someone and wants to talk to them.',
      ],
      expression: 'soft',
    },
    {
      id: 'p-09',
      tone: 'body',
      lines: [
        "But here's the truth: whatever I did, whatever I planned, and however much I overthought things, it came from a genuine place. I liked you. I wanted to know you better, understand you, make you smile, and become someone whose presence could make an ordinary day a little better.",
      ],
      expression: 'emotional',
    },
    {
      id: 'p-10',
      tone: 'body',
      lines: [
        "I still remember the Truth or Dare conversation. The way I ended up telling you something I probably would have kept to myself for much longer. I was nervous, but at least I didn't leave it unsaid. And I remember how calmly and maturely you handled that conversation. It told me something about the kind of person you were.",
      ],
      expression: 'emotional',
    },
    {
      id: 'p-11',
      tone: 'body',
      lines: [
        'Then came all those random conversations that slowly became familiar. The good mornings, the late-night talks, the unnecessary teasing, the little misunderstandings, the endless apologies, the random updates, and those conversations that started with absolutely nothing but somehow lasted so long.',
      ],
      expression: 'smile',
    },
    {
      id: 'p-12',
      tone: 'body',
      lines: [
        "Who would have thought that a conversation about cats would lead to discussions about our little babies? Or that a random conversation about food would eventually make kunafa part of our vocabulary? And honestly, I don't think I'll ever be able to look at kunafa without remembering some of our conversations. 😭",
      ],
      expression: 'smile',
    },
    {
      id: 'p-13',
      tone: 'body',
      lines: [
        'There were so many little things that probably seemed ordinary at the time but became memories without us even realising it.',
      ],
      expression: 'soft',
    },
    { id: 'p-14', tone: 'body', lines: ["And then there's October 26."], expression: 'smile' },
    {
      id: 'p-15',
      tone: 'body',
      lines: [
        "I don't think I can explain that day without smiling. I had spent so much time thinking about how to make it special, planning the little details and hoping everything would go well. But when the day actually arrived, it wasn't the plans that made it memorable. It was seeing you enjoy them.",
      ],
      expression: 'smile',
    },
    {
      id: 'p-16',
      tone: 'body',
      lines: [
        'Your excitement, your expressions, your smile, the little moments in between, and the way the day unfolded — those are the things I remember most.',
      ],
      expression: 'soft',
    },
    {
      id: 'p-17',
      tone: 'body',
      lines: [
        "And that handwritten letter? I wanted you to have something that wasn't just another message on a screen. Something you could keep, hold, and read again whenever you felt like it. Something that would remind you that you are appreciated and that someone took the time to put their thoughts into words just for you.",
      ],
      expression: 'emotional',
    },
    {
      id: 'p-18',
      tone: 'body',
      lines: ['Your reaction to it meant more to me than I can explain.'],
      expression: 'emotional',
    },
    {
      id: 'p-19',
      tone: 'body',
      lines: [
        'Then November came with its own collection of memories, more conversations, more teasing, more little moments, and of course, our very important kunafa discussions. 😂',
      ],
      expression: 'smile',
    },
    {
      id: 'p-20',
      tone: 'body',
      lines: [
        "I also realised something during all this: not every meaningful memory has to be a big occasion. Sometimes it's a random conversation at an odd hour, a silly nickname, a little joke that only makes sense to us, or simply knowing how someone's day went.",
      ],
      expression: 'soft',
    },
    { id: 'p-21', tone: 'body', lines: ['Those moments matter too.'], expression: 'soft' },
    { id: 'p-22', tone: 'body', lines: ['And now, coming to your birthday.'], expression: 'smile' },
    {
      id: 'p-23',
      tone: 'body',
      lines: [
        "For the past month, I've tried to think of everything I could possibly do to make your birthday special. I wanted to create something that wasn't just a celebration of another year, but a collection of moments, efforts, and memories that would make you feel genuinely appreciated.",
      ],
      expression: 'soft',
    },
    {
      id: 'p-24',
      tone: 'body',
      lines: [
        'I planned, created, changed things, stayed up, and probably overthought a hundred little details along the way. I wanted everything to come together beautifully. I hope it did. Actually, I think it definitely did — we planned it, after all.',
      ],
      expression: 'smile',
    },
    {
      id: 'p-25',
      tone: 'body',
      lines: [
        "But more than anything, I hope you enjoyed it. I hope you smiled, laughed, felt special, and had a birthday that you'll remember fondly.",
      ],
      expression: 'soft',
    },
    {
      id: 'p-26',
      tone: 'body',
      lines: [
        "I don't know whether I have managed to put everything into words. There are stories, conversations, moments, and feelings that would take an entire book to explain. And even then, I would probably remember something else after finishing it.",
      ],
      expression: 'soft',
    },
    {
      id: 'p-27',
      tone: 'body',
      lines: [
        "What I do know is that I'm grateful for the memories we've made — from that first conversation in July to everything that followed.",
      ],
      expression: 'soft',
    },
    {
      id: 'p-28',
      tone: 'body',
      lines: [
        'Thank you for being part of so many ordinary and extraordinary moments. Thank you for the conversations, the laughter, the patience, the little gestures, and for being unapologetically yourself.',
      ],
      expression: 'emotional',
    },
    {
      id: 'p-29',
      tone: 'body',
      lines: [
        "And please, never lose that energetic, talkative, expressive little personality of yours. Keep chasing your dreams, keep doing amazing things, keep being the champion you're working towards becoming, and never let the world take away that smile.",
      ],
      expression: 'smile',
    },
    {
      id: 'p-30',
      tone: 'body',
      lines: [
        "I genuinely wish to see you achieve everything you've ever dreamed of. I'll always be cheering for you.",
      ],
      expression: 'soft',
    },
    {
      id: 'p-31',
      tone: 'body',
      lines: [
        "And one last thing, Miss Enlightenment: don't overthink everything, okay? Sometimes it's perfectly fine to let things happen naturally. Not everything needs a plan. Some of the best memories happen when we least expect them.",
      ],
      expression: 'smile',
    },
    {
      id: 'p-32',
      tone: 'emphasis',
      lines: ['Happy birthday once again, my Golden Eyes.'],
      expression: 'smile',
    },
    {
      id: 'p-33',
      tone: 'body',
      lines: [
        'Stay happy, stay healthy, keep smiling, and keep being the little tornado that you are.',
      ],
      expression: 'soft',
    },
    { id: 'p-34', tone: 'signature', lines: ['With lots of love,', 'Irfan'], expression: 'smile' },
  ],
  assets: {
    portraitHero: '/assets/birthday/irfan_v2/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/irfan_v2/pose_three_quarter.png',
      front: '/assets/birthday/irfan_v2/pose_front.png',
      threeQuarter: '/assets/birthday/irfan_v2/pose_three_quarter.png',
      side: '/assets/birthday/irfan_v2/pose_side.png',
      back: '/assets/birthday/irfan_v2/pose_back.png',
      walk: '/assets/birthday/irfan_v2/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/irfan_v2/act_wave.png',
      pickup: '/assets/birthday/irfan_v2/act_pickup.png',
      seal: '/assets/birthday/irfan_v2/act_seal.png',
      unfold: '/assets/birthday/irfan_v2/act_unfold.png',
      read: '/assets/birthday/irfan_v2/act_read.png',
      smile: '/assets/birthday/irfan_v2/act_smile.png',
      farewell: '/assets/birthday/irfan_v2/act_farewell.png',
    },
  },
  placement: {
    idleLeftDesktop: 5.5,
    idleLeftMobile: 6.2,
    deskStopLeft: 67,
    walkSpriteFacesLeft: false,
    heightClass: 'h-[178px] sm:h-[322px] lg:h-[388px]',
    blinkBox: {
      left: '53%',
      top: '6.6%',
      width: '19%',
      height: '1.4%',
      lidColor: '#CFA078',
    },
    mouthBox: {
      left: '54.8%',
      top: '44.4%',
      width: '5.2%',
      height: '1.4%',
    },
    deskEnvelopeSlot: {
      left: '11%',
      top: '20.5%',
      width: '11%',
      rotate: -5,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.93,
    pitch: 0.97,
    preferredVoiceHints: [
      'google uk english male',
      'daniel',
      'rishi',
      'arthur',
      'oliver',
      'alex',
      'aaron',
      'ryan',
      'male',
      'natural',
    ],
  },
};

/**
 * Character 02 of 11 — Snigdha.
 * Uses transparent PNG poses extracted directly from her approved character design sheet
 * and dynamically resolves her authentic original letter from UniverseContext.
 */
export const SNIGDHA_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'snigdha',
  contributorId: 'contributor-snigdha',
  orderNumber: 2,
  name: 'Snigdha',
  deskLabel: 'Snigdha',
  hoverPrompt: 'Snigdha has something special for you.',
  greetingLine: 'Hey! I have something special for you.',
  unfoldLine: 'Here — I wrote this for you.',
  closingMessage: 'Thank you for being here, birthday girl. ♡',
  letterTitle: "Snigdha's Birthday Letter",
  letterSubtitle: 'From Snigdha (Snickyy), with all the chaos, love, and donuts.',
  letterSource: 'static_verbatim',
  paragraphs: [
    {
      id: 'sn-01',
      tone: 'salutation',
      lines: ['Hiii Paapa… HAPPYYYY BIRTHDAYYY…💖'],
      expression: 'smile',
    },
    {
      id: 'sn-02',
      tone: 'emphasis',
      lines: ['I love you to “your” moon and back 🌙✨.'],
      expression: 'smile',
    },
    {
      id: 'sn-03',
      tone: 'body',
      lines: [
        "I remember the first time we properly met, sat down and talked for, I think, an hour. We talked about cricket, and the rest was just something stupid. I really don't know how fast we got this close, and your nicknames for me always come as a surprise. I'm really glad to have met you. You're genuinely one of those people who make life a little more entertaining, a little more chaotic, and definitely a little less boring. Whether we're laughing over the most unnecessary things, having random conversations, me talking shit about someone and you calming me down, or just being absolute idiots, there's never really a dull moment with you around.",
      ],
      expression: 'smile',
    },
    {
      id: 'sn-04',
      tone: 'body',
      lines: [
        "I hope you know how special you are, even though I'm probably never going to say it without making fun of you immediately afterwards.",
      ],
      expression: 'soft',
    },
    {
      id: 'sn-05',
      tone: 'body',
      lines: [
        'Wish you endless happiness, success, love, ridiculously good things that life has to offer, and an unlimited supply of donuts. 😜 I hope you never lose that childish side of yours. Keep laughing at stupid jokes, getting excited over the smallest things, and keep saying "Cheppu" every time we talk in Telugu and you don\'t understand (It\'s too cute, BTW…). And please, never stop being the little kid you are. I hope you get to experience all the little things that make you happy, because you genuinely deserve them.',
      ],
      expression: 'smile',
    },
    {
      id: 'sn-06',
      tone: 'body',
      lines: [
        "Also, I hope you get everything in BLUE because I don't think I need to explain how obsessed you are with that colour. At this point, I'm convinced you would reject a perfectly good gift just because it isn't blue. 😭💙",
      ],
      expression: 'smile',
    },
    {
      id: 'sn-07',
      tone: 'body',
      lines: [
        "On a serious note, I am proud of you for overcoming everything life threw your way this year (in the small amount of time I've known you). And I'm grateful to have seen you crying and to have come and talked to you that day. I hope you know that you never have to pretend to be okay around me. You can always talk, rant, cry or simply sit in silence.",
      ],
      expression: 'emotional',
    },
    {
      id: 'sn-08',
      tone: 'body',
      lines: [
        'We\'ve come a long way from the girl who sat behind me and yelled "Civic sense!" for every answer in Eco class, and BABYGIRL, your obsession with Gowtham Sir 😭. Paapa, he is very old ma. PLEASE. I still don\'t understand what goes on in that little head of yours.',
      ],
      expression: 'smile',
    },
    {
      id: 'sn-09',
      tone: 'body',
      lines: [
        "And I hope you make it to the Indian team one day and make us proud (like we aren't already). I genuinely hope you get to live that dream, and I better be there to witness it. This is definitely for the free tickets and VIP access you could get us…😁. Don't forget us when you become famous, okay? I'll be the first one reminding everyone that I knew you before you became a celebrity.",
      ],
      expression: 'smile',
    },
    {
      id: 'sn-10',
      tone: 'body',
      lines: [
        "And you seriously need to stop wearing heels everywhere. It's not like you can walk steadily in flats, let alone in heels that are like 5 inches high. I'm genuinely concerned about your safety at this point. One wrong step and we'll be taking you to the hospital instead of wherever we're supposed to be going. 😭",
      ],
      expression: 'smile',
    },
    {
      id: 'sn-11',
      tone: 'body',
      lines: [
        "I hope we make a lot more memories together, have countless stupid conversations, go on random outings, eat way too many donuts, watch cricket matches, and argue about the most unnecessary things. I hope we have years of inside jokes that nobody else understands and stories that we'll look back at and laugh about 🥹.",
      ],
      expression: 'emotional',
    },
    {
      id: 'sn-12',
      tone: 'body',
      lines: [
        "Thank you for being you, Doll. Thank you for making ordinary days a little more fun and for being someone I can genuinely be myself around. I'm really happy that two random people somehow ended up becoming this close.",
      ],
      expression: 'soft',
    },
    {
      id: 'sn-13',
      tone: 'signature',
      lines: ['With lots of love,', 'Snickyy..💋💖'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/snigdha/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/snigdha/pose_hero_full.png',
      front: '/assets/birthday/snigdha/pose_front.png',
      threeQuarter: '/assets/birthday/snigdha/pose_three_quarter.png',
      side: '/assets/birthday/snigdha/pose_side.png',
      back: '/assets/birthday/snigdha/pose_back.png',
      walk: '/assets/birthday/snigdha/pose_walk.png',
    },
    acting: {
      notice: '/assets/birthday/snigdha/act_notice.png',
      wave: '/assets/birthday/snigdha/act_wave.png',
      pickup: '/assets/birthday/snigdha/act_pickup.png',
      seal: '/assets/birthday/snigdha/act_seal.png',
      unfold: '/assets/birthday/snigdha/act_unfold.png',
      read: '/assets/birthday/snigdha/act_read.png',
      smile: '/assets/birthday/snigdha/act_smile.png',
      farewell: '/assets/birthday/snigdha/act_farewell.png',
    },
  },
  placement: {
    idleLeftDesktop: 14.8,
    idleLeftMobile: 16,
    deskStopLeft: 67.5,
    walkSpriteFacesLeft: false,
    heightClass: 'h-[168px] sm:h-[304px] lg:h-[366px]',
    blinkBox: {
      left: '47.5%',
      top: '6.8%',
      width: '27%',
      height: '1.25%',
      lidColor: '#C58A5E',
    },
    mouthBox: {
      left: '51.5%',
      top: '44.5%',
      width: '5.4%',
      height: '1.3%',
    },
    deskEnvelopeSlot: {
      left: '28%',
      top: '20%',
      width: '11%',
      rotate: -1,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.96,
    pitch: 1.04,
    preferredVoiceHints: [
      'neerja',
      'samantha',
      'google uk english female',
      'karen',
      'moira',
      'victoria',
      'tessa',
      'serena',
      'female',
      'natural',
    ],
  },
};

/**
 * Character 03 of 11 — Eva.
 * Uses transparent PNG poses extracted directly from her approved character reference sheet
 * and preserves every single word, emoji, repeated letter, and expression of her original letter verbatim.
 */
export const EVA_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'eva',
  contributorId: 'contributor-eva',
  orderNumber: 3,
  name: 'Eva',
  deskLabel: 'EVA',
  hoverPrompt: 'Eva is bursting to share her letter with you.',
  greetingLine: 'BABYYY! I have something for youuu!',
  unfoldLine: 'Okayyy, this one is from my heart. Listen to meee.',
  closingMessage: "I love youuu, babyyy. Don't you ever forget that! ❤️",
  letterTitle: "Eva's Birthday Letter",
  letterSubtitle: 'From Eva (Evaaaa), straight from her heart for your 18th.',
  letterSource: 'static_verbatim',
  paragraphs: [
    {
      id: 'ev-01',
      tone: 'salutation',
      lines: ['Heyy Lovee❤️,'],
      expression: 'smile',
    },
    {
      id: 'ev-02',
      tone: 'emphasis',
      lines: ['Happiestttt 18thh Birthdayyy my babyy girll✨️💋'],
      expression: 'smile',
    },
    {
      id: 'ev-03',
      tone: 'body',
      lines: [
        'I am soooo proudd of youu for what youve become and youve grown into such a beautiful babyy🥹🥹❤️. The factt that your an adult and growingg up too fastt but still your my clumsyyy little babyy who thinks about others more than yourself and youve been the onee who has alwaysss been there for me no matter what happened😭🫶. Babyy, You always tell what is meant to happen, it will happen and I am saying God wanted us to be together and it was meant for us to meet and it happened🥹 Like meetingg youu was the bestestt thing everr happened in my life🫠😭 Youve heard my stories atleastttt 10000 times and still hearing all my yappingg idkk how do you handlee mee istgg😭 like Thankkk youu for coming into my life wifeyy💗✨️',
      ],
      expression: 'smile',
    },
    {
      id: 'ev-04',
      tone: 'body',
      lines: [
        "1st week of September is when I met youu... in the dome with oggyy and we just introduced ourselves. That was the best decision to come to that dome that same time and seeing you there and then meeting you around once in a while, i never imagined you would become my wifeyy at a point where I cant stopp thinking about you when your not around me... like seriouslyy every single time your not around me... I miss youu a lot and small things just reminds me of youu🫠🫠 I know i literally sound like a husband and I am actuallyy emotional right now... But I never ever wanna losee youu i repeat NEVER😭😭😭 its just been 4 months i have met you, yet feels like we've known each other like foreverr🫶",
      ],
      expression: 'emotional',
    },
    {
      id: 'ev-05',
      tone: 'body',
      lines: [
        "Its crazy how some people take years to become close while some just walk into your life and they make you feel like home and you are one of them who would just know me if my tone changed or just 1 text which I am sooo happyy and blessed to have youu in my life✨️😭❤️. Your just 1 text of 'Helloooo Babyyy' makes my dayy soo muchhh betterr🫠❤️ . Youve been my partner in crime, my twin, my ' one word and i look at you because we both connect at the same timee', our late night convos and every laugh of ourss, uss beingg crazyy and annoyingg irfan, your my everything wifeyyy❤️ ALWAYS REMEMBER I AM ALWAYS THERE FOR YOU NO MATTER... I will be there by your side always🫶🫶.. I might not be there for youu in your Happiestttt days but for sure i will be there in your bad days. I hope God never separate us😭🫶",
      ],
      expression: 'emotional',
    },
    {
      id: 'ev-06',
      tone: 'body',
      lines: [
        'Cheers to 18🥂 and I hope you have wonderful and blessed year ahead my love. We have to make manyyy moree memories so that I can tell our kidss about our love storyy👀👀 I am yourss and your minee babyy girl alwayss🥹💋',
      ],
      expression: 'smile',
    },
    {
      id: 'ev-07',
      tone: 'emphasis',
      lines: ['I LOVEE YOUUUU SOOO MUCHHH MY CHOCOLATEE BABYYY💋💋❤️'],
      expression: 'smile',
    },
    {
      id: 'ev-08',
      tone: 'emphasis',
      lines: ['ALWAYSS AND FOREVER🥹❤️'],
      expression: 'emotional',
    },
    {
      id: 'ev-09',
      tone: 'signature',
      lines: ['Evaaaa'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/eva/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/eva/pose_three_quarter.png',
      front: '/assets/birthday/eva/pose_front.png',
      threeQuarter: '/assets/birthday/eva/pose_three_quarter.png',
      side: '/assets/birthday/eva/pose_side.png',
      back: '/assets/birthday/eva/pose_back.png',
      walk: '/assets/birthday/eva/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/eva/act_wave.png',
      pickup: '/assets/birthday/eva/act_pickup.png',
      seal: '/assets/birthday/eva/act_seal.png',
      unfold: '/assets/birthday/eva/act_unfold.png',
      read: '/assets/birthday/eva/act_read.png',
      smile: '/assets/birthday/eva/act_smile.png',
      holdChest: '/assets/birthday/eva/act_chest.png',
      farewell: '/assets/birthday/eva/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/eva/act_smile.png',
        soft: '/assets/birthday/eva/act_read.png',
        emotional: '/assets/birthday/eva/act_chest.png',
        neutral: '/assets/birthday/eva/act_read.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 24,
    idleLeftMobile: 25.5,
    deskStopLeft: 68,
    walkSpriteFacesLeft: false,
    heightClass: 'h-[169px] sm:h-[306px] lg:h-[368px]',
    blinkBox: {
      left: '42%',
      top: '5.5%',
      width: '24%',
      height: '1.3%',
      lidColor: '#C98A63',
    },
    mouthBox: {
      left: '44.5%',
      top: '21.8%',
      width: '10.5%',
      height: '1.7%',
    },
    deskEnvelopeSlot: {
      left: '45%',
      top: '20.5%',
      width: '11%',
      rotate: 2,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 1.0,
    pitch: 1.09,
    preferredVoiceHints: [
      'samantha',
      'karen',
      'google us english',
      'neerja',
      'tessa',
      'victoria',
      'moira',
      'female',
      'natural',
    ],
  },
};

/**
 * Character 04 of 11 — Shahul.
 * Uses transparent PNG poses extracted directly from his approved turnaround sheet
 * and preserves every single word, emoji, Tamil-English spelling, punctuation mark,
 * and signature of his original Tanglish letter verbatim.
 */
export const SHAHUL_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'shahul',
  contributorId: 'contributor-shahul',
  orderNumber: 4,
  name: 'Shahul',
  deskLabel: 'SHAHUL',
  hoverPrompt: 'Shahul brought a birthday letter for you.',
  greetingLine: 'Hey Sonakshi! I brought something for you.',
  unfoldLine: 'Here — read this whenever you need a smile.',
  closingMessage: 'Keep smiling, Sonakshi. Happy birthday! ♡',
  letterTitle: 'A Letter From Your Thangamana Paiyan',
  letterSubtitle: 'From Shahul (Thangamana paiyan) · Original Tamil-English birthday letter.',
  letterSource: 'static_verbatim',
  paragraphs: [
    {
      id: 'sh-01',
      tone: 'body',
      lines: [
        '🤍🫶🏻✨First of all, happiest birthday Sonaa ! 🫶🏻 Unna maari oru friend en life la kedaichadhu honestly romba special. College la unnoda friendship enakku kedaicha one of the best things. Un kooda spend panra ovvoru moment, namma pesura silly things, sirikkura moments, kalaaikura moments ellame enakku romba precious,adhum illamaa irfan Patti pesuradhu ellam eyy Romba funn irudhuchi . Nee just en friend mattum illa, enakku romba close ah irukkura oru person. 💌💌💌Sometimes words la solla mudiyadha alavukku nee enakku important. Eppovume ipdiye happy ah iru, un face la irukkura smile mattum eppovume maraiya koodadhu. Un life la nee nenakkura ellame nadakkanum, un dreams ellame fulfil aaganum. Evlo problems vandhalum strong ah face pannu, because nee deserve panradhu happiness mattum dhaan. Edhum think panna dhaa seriya aprm past ahh marandhu Serii future matum think pannu .Namma friendship college mudinja apramum ipdiye continue aaganum. Future la evlo busy aanaalum namma memories and friendship marakka koodadhu. Unna eppovume tease pannite iruppen, sometimes sanda poduven, but adhellam namma friendship oda part. Thank you for being such a beautiful part of my college life. Once again happiest birthday Sona ma 🤍🤍🤍stay blessed, stay happy and keep shining always! 🫂✨',
      ],
      expression: 'smile',
    },
    {
      id: 'sh-02',
      tone: 'signature',
      lines: ['-Thangamana paiyan shahul'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/shahul/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/shahul/pose_three_quarter.png',
      front: '/assets/birthday/shahul/pose_front.png',
      threeQuarter: '/assets/birthday/shahul/pose_three_quarter.png',
      side: '/assets/birthday/shahul/pose_side.png',
      back: '/assets/birthday/shahul/pose_back.png',
      walk: '/assets/birthday/shahul/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/shahul/act_wave.png',
      pickup: '/assets/birthday/shahul/act_pickup.png',
      seal: '/assets/birthday/shahul/act_seal.png',
      unfold: '/assets/birthday/shahul/act_unfold.png',
      read: '/assets/birthday/shahul/act_read.png',
      smile: '/assets/birthday/shahul/act_smile.png',
      farewell: '/assets/birthday/shahul/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/shahul/act_read.png',
        soft: '/assets/birthday/shahul/act_read.png',
        emotional: '/assets/birthday/shahul/act_read.png',
        neutral: '/assets/birthday/shahul/act_read.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 33.8,
    idleLeftMobile: 36,
    deskStopLeft: 68.5,
    walkSpriteFacesLeft: false,
    heightClass: 'h-[178px] sm:h-[320px] lg:h-[386px]',
    blinkBox: {
      left: '58%',
      top: '8.8%',
      width: '24%',
      height: '1.2%',
      lidColor: '#C8926B',
    },
    mouthBox: {
      left: '44%',
      top: '33.5%',
      width: '11%',
      height: '1.6%',
    },
    deskEnvelopeSlot: {
      left: '62%',
      top: '20%',
      width: '11%',
      rotate: 5,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.94,
    pitch: 0.98,
    skipEnglishSlangNormalization: true,
    preferredVoiceHints: [
      'rishi',
      'prabhat',
      'google english india',
      'en-in',
      'india',
      'google uk english male',
      'daniel',
      'arthur',
      'alex',
      'male',
      'natural',
    ],
  },
  narrationLanguageNote:
    'Written in Tamil-English (Tanglish). Optional browser voice reading uses an Indian-English synthetic voice, so Tamil phrases may be approximated — the full original text is preserved verbatim for reading.',
};

/**
 * Character 05 of 11 — Yusra.
 * Positioned immediately after Shahul (04) and before Oggy (06), retaining stable ID 'yusra'.
 * Uses transparent PNG poses extracted directly from her approved character sheet,
 * preserving her dark wavy shoulder-length hair, olive-brown complexion, ruched burgundy top,
 * pearl pendant necklace, dark high-waisted trousers, and cream sneakers.
 * Preserves every word, emoji, spelling, punctuation mark, and paragraph break verbatim.
 */
export const YUSRA_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'yusra',
  contributorId: 'contributor-yusra',
  orderNumber: 5,
  name: 'Yusra',
  deskLabel: 'YUSRA',
  hoverPrompt: 'Yusra has written something special for you.',
  greetingLine: 'Sonaaa! I have written something special for you. 🩷',
  unfoldLine: 'I really wanted you to hear this one. 🫶🏻',
  closingMessage: 'Stay happy and keep shining, Sonaaa! 🩷',
  letterTitle: "Yusra's Birthday Letter",
  letterSubtitle: 'From Yusra · Warmth, pride, and a bond from day one of college.',
  letterSource: 'static_verbatim',
  stationeryMotif: 'yusra_floral',
  paragraphs: [
    {
      id: 'yu-01',
      tone: 'salutation',
      lines: ['🩷🎀'],
      expression: 'smile',
    },
    {
      id: 'yu-02',
      tone: 'salutation',
      lines: ['Before anything I say, Happiest Birthday Sona! 🩷✨'],
      expression: 'smile',
    },
    {
      id: 'yu-03',
      tone: 'body',
      lines: [
        'We met on the first day of college and we got so close. Now you are one of the ones who have a special place in my heart. 💌😚',
      ],
      expression: 'soft',
    },
    {
      id: 'yu-04',
      tone: 'body',
      lines: [
        "I haven't seen a bubbly girl more than you. Such a cutie you're! 🎀 Honestly, it was really difficult to see the girl who always laughed crying 3 months ago. Both of us were taken to different paths but our bond has never vanished. That alone proves how special the bond we share is. I like the way you talk, you smile, your cute expressions and your livelihood. Obviously, your eyes are the best of all! Such pretty eyes you got! 👀🎀",
      ],
      expression: 'neutral',
    },
    {
      id: 'yu-05',
      tone: 'body',
      lines: [
        "I would say one thing very much and deeply. Sometimes, life takes us to a very difficult phase just to bless us with something so much better than what it had provided. Saw you crying, sobbing, and healing, but haven't seen a girl stronger than you. I am so proud of you for passing this phase and now you're in the best place you needed! 💪🏻🩷",
      ],
      expression: 'emotional',
    },
    {
      id: 'yu-06',
      tone: 'body',
      lines: [
        "I hope you have a very robust b'day today! May God bless you with a lot of joy and strength. No matter where our lives take us to, I would like to share this special bond always! Lastly, never hesitate to tell me about your challenges cuz I will strongly be there for you always! 🫶🏻💋",
      ],
      expression: 'emotional',
    },
    {
      id: 'yu-07',
      tone: 'body',
      lines: [
        "Once again, wish you a very special b'day today, cutiepie! 💌🫶🏻 May you receive all the happiness you deserve. Especially, God this gurl cuz she is a very joyful gurlll and has gone through so much. 🤍",
      ],
      expression: 'smile',
    },
    {
      id: 'yu-08',
      tone: 'emphasis',
      lines: ['Stay happy, stay strong and keep shining always, future cricketer! 🩷🏏'],
      expression: 'smile',
    },
    {
      id: 'yu-09',
      tone: 'signature',
      lines: ['-Yusra'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/yusra/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/yusra/pose_three_quarter.png',
      front: '/assets/birthday/yusra/pose_front.png',
      threeQuarter: '/assets/birthday/yusra/pose_three_quarter.png',
      side: '/assets/birthday/yusra/pose_side.png',
      back: '/assets/birthday/yusra/pose_back.png',
      walk: '/assets/birthday/yusra/pose_walk.png',
    },
    acting: {
      notice: '/assets/birthday/yusra/act_notice.png',
      wave: '/assets/birthday/yusra/act_wave.png',
      pickup: '/assets/birthday/yusra/act_pickup.png',
      seal: '/assets/birthday/yusra/act_seal.png',
      unfold: '/assets/birthday/yusra/act_unfold.png',
      read: '/assets/birthday/yusra/act_read.png',
      smile: '/assets/birthday/yusra/act_heart.png',
      holdChest: '/assets/birthday/yusra/act_heart.png',
      farewell: '/assets/birthday/yusra/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/yusra/act_wave.png',
        soft: '/assets/birthday/yusra/act_read.png',
        neutral: '/assets/birthday/yusra/act_shy.png',
        emotional: '/assets/birthday/yusra/act_heart.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 43,
    idleLeftMobile: 45.8,
    deskStopLeft: 69,
    walkSpriteFacesLeft: false,
    heightClass: 'h-[168px] sm:h-[304px] lg:h-[366px]',
    blinkBox: {
      left: '58%',
      top: '6.2%',
      width: '23%',
      height: '1.25%',
      lidColor: '#C99573',
    },
    mouthBox: {
      left: '48%',
      top: '31.5%',
      width: '10.5%',
      height: '1.6%',
    },
    deskEnvelopeSlot: {
      left: '17%',
      top: '34.5%',
      width: '11%',
      rotate: -3,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.94,
    pitch: 1.05,
    preferredVoiceHints: [
      'neerja',
      'heera',
      'google english india',
      'samantha',
      'google uk english female',
      'moira',
      'karen',
      'tessa',
      'female',
      'natural',
    ],
  },
};

/**
 * Character 06 of 11 — Oggy.
 * Positioned immediately after Yusra (05), retaining stable ID 'oggy' and all approved assets & verbatim letter.
 * Uses transparent PNG poses extracted directly from his approved character sheet,
 * preserving his naturally full chubby build, thick curly black hair, light-blue open-collar shirt,
 * dark faded jeans, sneakers, black watch, arm tattoo bands, and zero glasses.
 * Preserves every word, spelling, capitalisation, repeated letter, and line break verbatim.
 */
export const OGGY_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'oggy',
  contributorId: 'contributor-oggy',
  orderNumber: 6,
  name: 'Oggy',
  deskLabel: 'OGGY',
  hoverPrompt: 'Oggy has a birthday letter for his GOAT.',
  greetingLine: "Hiiiiiiiiii Sonaaa! Guess who's got a letter for his GOAT?!",
  unfoldLine: "Okay Chotuuu, I've written something for you. Don't laugh at my handwriting!",
  closingMessage: 'Remember, Chotuuu, your Oggy anna is always cheering for you!',
  letterTitle: 'A Letter From Your Oggy Anna',
  letterSubtitle: 'From Oggy · Playful, protective, and cheering for his GOAT.',
  letterSource: 'static_verbatim',
  stationeryMotif: 'oggy_playful',
  paragraphs: [
    {
      id: 'og-01',
      tone: 'salutation',
      lines: ['Hiiiiiiiiii sonakshiiiiiiiiii!!!!'],
      expression: 'smile',
    },
    {
      id: 'og-02',
      tone: 'body',
      lines: [
        'even though we have not been so close but i remember the very first time i spoke to you to follow me on Instagram and also called u the goat! because you are oneeeee!!!!!!',
      ],
      expression: 'smile',
    },
    {
      id: 'og-03',
      tone: 'body',
      lines: ['honestly I’m very greatful to have you in my life.'],
      expression: 'soft',
    },
    {
      id: 'og-04',
      tone: 'body',
      lines: [
        'i really wish all your problems are mine and all my happiness is yours, i wish you the best in life and really want to see u wearing the indian jersey!',
      ],
      expression: 'smile',
    },
    {
      id: 'og-05',
      tone: 'body',
      lines: [
        'life would be really incomplete without knowing that my GOAT is such a wonderful and sweet person.',
      ],
      expression: 'soft',
    },
    {
      id: 'og-06',
      tone: 'emphasis',
      lines: ['HAPPY HAPPY HAPPY BIRTHDAYYYYYYYYYYYYYYY!!!!'],
      expression: 'smile',
    },
    {
      id: 'og-07',
      tone: 'body',
      lines: [
        'U are really dear to me and i will not let anyone or anything hurt you in my presence and will always be there to protect you as your elder brother!',
      ],
      expression: 'emotional',
    },
    {
      id: 'og-08',
      tone: 'body',
      lines: [
        'sniggy will add some sense to your head because i myself lack that so don’t expect mature shit from me hehehehehe.',
      ],
      expression: 'neutral',
    },
    {
      id: 'og-09',
      tone: 'body',
      lines: [
        'i will be there with u whenever you need me and hope you are enjoying todays day!!!!!!',
      ],
      expression: 'soft',
    },
    {
      id: 'og-10',
      tone: 'emphasis',
      lines: ['I LOVE YOU SO MUCHHHHH CHOTUUUUU!'],
      expression: 'smile',
    },
    {
      id: 'og-11',
      tone: 'body',
      lines: ['WITH LOTS AND LOTS OF GAY ADVICE AND LOVE'],
      expression: 'neutral',
    },
    {
      id: 'og-12',
      tone: 'signature',
      lines: ['OGGY.'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/oggy/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/oggy/pose_three_quarter.png',
      front: '/assets/birthday/oggy/pose_front.png',
      threeQuarter: '/assets/birthday/oggy/pose_three_quarter.png',
      side: '/assets/birthday/oggy/pose_side.png',
      back: '/assets/birthday/oggy/pose_back.png',
      walk: '/assets/birthday/oggy/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/oggy/act_wave.png',
      pickup: '/assets/birthday/oggy/act_pickup.png',
      seal: '/assets/birthday/oggy/act_seal.png',
      unfold: '/assets/birthday/oggy/act_unfold.png',
      read: '/assets/birthday/oggy/act_read.png',
      smile: '/assets/birthday/oggy/act_thumbsup.png',
      holdChest: '/assets/birthday/oggy/act_thumbsup.png',
      farewell: '/assets/birthday/oggy/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/oggy/act_thumbsup.png',
        soft: '/assets/birthday/oggy/act_read.png',
        emotional: '/assets/birthday/oggy/act_thumbsup.png',
        neutral: '/assets/birthday/oggy/act_shrug.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 53,
    idleLeftMobile: 56.2,
    deskStopLeft: 69.5,
    walkSpriteFacesLeft: false,
    heightClass: 'h-[176px] sm:h-[316px] lg:h-[382px]',
    blinkBox: {
      left: '61%',
      top: '6.8%',
      width: '21%',
      height: '1.2%',
      lidColor: '#C58A62',
    },
    mouthBox: {
      left: '48%',
      top: '20.5%',
      width: '10%',
      height: '1.6%',
    },
    deskEnvelopeSlot: {
      left: '37%',
      top: '35%',
      width: '11%',
      rotate: 1,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.98,
    pitch: 0.96,
    preferredVoiceHints: [
      'rishi',
      'prabhat',
      'google english india',
      'daniel',
      'google uk english male',
      'alex',
      'arthur',
      'aaron',
      'male',
      'natural',
    ],
  },
};

/**
 * Character 10 of 11 — Deekshith.
 * The tallest contributor in the Birthday Salon (~6'4" / 193 cm).
 * Uses transparent PNG poses extracted directly from his approved character sheet,
 * preserving his naturally wavy swept-back dark hair, light facial stubble,
 * black vertical white-pinstriped button-up shirt, dark charcoal jeans, white sneakers,
 * silver wrist watch, and tall lean-strong 6'4" proportions on the shared floor baseline.
 * Preserves every single word, emoji, spelling, punctuation mark, signature, and
 * "your 5th December" reference verbatim.
 */
export const DEEKSHITH_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'deekshith',
  contributorId: 'contributor-deekshith',
  orderNumber: 7,
  name: 'Deekshith',
  deskLabel: 'DEEKSHITH',
  hoverPrompt: 'Deekshith has something special for you.',
  greetingLine: 'Hey, my cutest Sonakshi. I have something special for you. 💗',
  unfoldLine: 'I really hope this makes you smile. 🥹',
  closingMessage: "Keep smiling, cutie. You've always got someone cheering for you. ❤️",
  letterTitle: 'To My Cutest Sonakshi',
  letterSubtitle: 'From Deekshith (Deekshu) · Warmth, reassurance, and always cheering for you.',
  letterSource: 'static_verbatim',
  stationeryMotif: 'deekshith_floral',
  paragraphs: [
    {
      id: 'dk-01',
      tone: 'salutation',
      lines: ['To my cutest Sonakshi, 💗🎀'],
      expression: 'smile',
    },
    {
      id: 'dk-02',
      tone: 'emphasis',
      lines: ['Happy Birthday in my cutie! 🥹💕'],
      expression: 'smile',
    },
    {
      id: 'dk-03',
      tone: 'body',
      lines: [
        "I don't think words are ever enough to tell you how special you are to me, but today I just want to try. I'm so, so blessed to have someone like you in my life. You're not just my best friend, you're one of those little blessings that make life a lot more beautiful. 🫶🏻🫀",
      ],
      expression: 'smile',
    },
    {
      id: 'dk-04',
      tone: 'body',
      lines: [
        "Honestly, I'm so grateful that I have such a cutie in my life. Your existence itself is something precious to me, and I hope you never forget how much you mean to me. No matter what happens in life, whether it's your lowest days, your happiest moments, your tears, your laughter, your silence or your chaos, I'll always be there for you. You don't have to face everything alone, okay? ❤️😃",
      ],
      expression: 'soft',
    },
    {
      id: 'dk-05',
      tone: 'body',
      lines: [
        "Even if life gets difficult, even if things change, even if we have bad days, I want you to know that my care and love for you won't disappear. I'll always be cheering for you, supporting you, listening to you, and reminding you of how precious you are whenever you forget it. 🥹🫂",
      ],
      expression: 'neutral',
    },
    {
      id: 'dk-06',
      tone: 'body',
      lines: [
        'You deserve the softest happiness, the biggest smiles, the most beautiful dreams and all the love this world can give. I hope your 5th December is filled with happiness that stays in your heart forever. 🎂✨',
      ],
      expression: 'smile',
    },
    {
      id: 'dk-07',
      tone: 'body',
      lines: [
        "And remember one thing, my cutie — I'll always be with you, through your lows and highs, through thick and thin. I'm blessed to have such a cutie as my best friend, and I wouldn't trade this friendship for anything. 💗🙂‍↕️",
      ],
      expression: 'emotional',
    },
    {
      id: 'dk-08',
      tone: 'body',
      lines: [
        'Deekshu loves you so, so much, Sonakshi. 🥹🩷 Never stop smiling, never doubt your worth, and never forget that you have someone who cares for you a whole lot.',
      ],
      expression: 'soft',
    },
    {
      id: 'dk-09',
      tone: 'emphasis',
      lines: ['Happy Birthday, my cutest bestie! 🎀💗🫂💋🫶🏼'],
      expression: 'smile',
    },
    {
      id: 'dk-10',
      tone: 'signature',
      lines: ['Forever your Deekshu. ❤️'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/deekshith/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/deekshith/pose_three_quarter.png',
      front: '/assets/birthday/deekshith/pose_front.png',
      threeQuarter: '/assets/birthday/deekshith/pose_three_quarter.png',
      side: '/assets/birthday/deekshith/pose_side.png',
      back: '/assets/birthday/deekshith/pose_back.png',
      walk: '/assets/birthday/deekshith/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/deekshith/act_wave.png',
      pickup: '/assets/birthday/deekshith/act_pickup.png',
      seal: '/assets/birthday/deekshith/act_seal.png',
      unfold: '/assets/birthday/deekshith/act_unfold.png',
      read: '/assets/birthday/deekshith/act_read.png',
      smile: '/assets/birthday/deekshith/act_smile.png',
      holdChest: '/assets/birthday/deekshith/act_pickup.png',
      farewell: '/assets/birthday/deekshith/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/deekshith/act_encourage.png',
        soft: '/assets/birthday/deekshith/act_read.png',
        neutral: '/assets/birthday/deekshith/act_read.png',
        emotional: '/assets/birthday/deekshith/act_pickup.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 64.2,
    idleLeftMobile: 68,
    deskStopLeft: 70.5,
    walkSpriteFacesLeft: false,
    heightCm: 193,
    heightClass: 'h-[214px] sm:h-[384px] lg:h-[462px]',
    blinkBox: {
      left: '56%',
      top: '5.5%',
      width: '24%',
      height: '1.15%',
      lidColor: '#B57D58',
    },
    mouthBox: {
      left: '58%',
      top: '24%',
      width: '12%',
      height: '1.8%',
    },
    deskEnvelopeSlot: {
      left: '57%',
      top: '34.5%',
      width: '11%',
      rotate: 4,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.92,
    pitch: 0.94,
    preferredVoiceHints: [
      'rishi',
      'prabhat',
      'google english india',
      'google uk english male',
      'daniel',
      'arthur',
      'oliver',
      'alex',
      'aaron',
      'male',
      'natural',
    ],
  },
};

/**
 * Character 09 of 11 — Rohan (Rohan Sahoo).
 * Uses exclusively the approved native-alpha Rohan anime character sheet cutouts
 * (preserving cream utility jacket, colourful abstract graphic T-shirt, layered silver
 * necklaces + pendant, beige cargo trousers, white sneakers, aviator glasses, wavy dark
 * hair, trimmed beard/moustache, and small hoop earring) and his exact verbatim letter.
 */
export const ROHAN_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'rohan',
  contributorId: 'contributor-rohan',
  orderNumber: 9,
  name: 'Rohan',
  deskLabel: 'ROHAN',
  hoverPrompt: 'Click Rohan',
  greetingLine: 'Hey Sonakshi! I have something for you. Hope this makes you smile.',
  unfoldLine: 'Breaking the burgundy wax seal on this one for you…',
  closingMessage: 'Stay the same, keep smiling and have the best day!',
  letterTitle: 'A Letter From Rohan',
  letterSubtitle: 'Written by Rohan Sahoo · December 6',
  letterSource: 'static_verbatim',
  stationeryMotif: 'classic',
  paragraphs: [
    {
      id: 'rh-01',
      tone: 'salutation',
      lines: ['Happy Birthday, Sonakshi! ❤️🎂'],
      expression: 'smile',
    },
    {
      id: 'rh-02',
      tone: 'body',
      lines: [
        "It's actually crazy how we went from being complete strangers to becoming such good friends. All because of two idiots, we somehow had issues even before seeing each other's faces or properly knowing each other. And yeah, I'm still sorry for that video ahh! 😭",
      ],
      expression: 'smile',
    },
    {
      id: 'rh-03',
      tone: 'body',
      lines: [
        'Honestly, I never imagined our bond would turn out this crazy. I still remember our first proper conversation. We barely knew each other, yet somehow ended up chatting for an entire hour. And that juice incident, the idiot who brought it for you but somehow I ended up getting it 😂.',
      ],
      expression: 'smile',
    },
    {
      id: 'rh-04',
      tone: 'body',
      lines: [
        "As we started talking, we realised how much we had in common. Both of our roots are from West Bengal, and the craziest part? We're both practically professional cricketers and have played for the same club, just at different times. Like seriously, what are the odds? 😭",
      ],
      expression: 'smile',
    },
    {
      id: 'rh-05',
      tone: 'body',
      lines: [
        "It's funny to think about how our story started with so much confusion and anger, and look at us now. A lot has happened in just 2–3 months, but honestly, these have also been some of the best months with some really unforgettable memories.",
      ],
      expression: 'soft',
    },
    {
      id: 'rh-06',
      tone: 'body',
      lines: [
        "Thank you for all the conversations, laughs, random moments and memories. I'm genuinely glad that things turned out the way they did.",
      ],
      expression: 'emotional',
    },
    {
      id: 'rh-07',
      tone: 'emphasis',
      lines: ['Wishing you a happy, great, wonderful, cheerful and creamy birthday! 😂🎂❤️'],
      expression: 'smile',
    },
    {
      id: 'rh-08',
      tone: 'body',
      lines: ['Stay the same, keep smiling and have the best day!'],
      expression: 'soft',
    },
    {
      id: 'rh-09',
      tone: 'signature',
      lines: ['With love (and a little bit of headache),', 'Rohan Sahoo ❤️😂'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/rohan/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/rohan/pose_front.png',
      front: '/assets/birthday/rohan/pose_front.png',
      threeQuarter: '/assets/birthday/rohan/pose_three_quarter.png',
      side: '/assets/birthday/rohan/pose_side.png',
      back: '/assets/birthday/rohan/pose_back.png',
      walk: '/assets/birthday/rohan/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/rohan/act_wave.png',
      pickup: '/assets/birthday/rohan/act_pickup.png',
      seal: '/assets/birthday/rohan/act_seal.png',
      unfold: '/assets/birthday/rohan/act_unfold.png',
      read: '/assets/birthday/rohan/act_read.png',
      smile: '/assets/birthday/rohan/act_smile.png',
      holdChest: '/assets/birthday/rohan/act_pickup.png',
      farewell: '/assets/birthday/rohan/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/rohan/act_smile.png',
        soft: '/assets/birthday/rohan/act_read.png',
        neutral: '/assets/birthday/rohan/act_read.png',
        emotional: '/assets/birthday/rohan/act_pickup.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 21,
    idleLeftMobile: 26,
    deskStopLeft: 33,
    walkSpriteFacesLeft: false,
    heightClass: 'h-[190px] sm:h-[342px] lg:h-[408px]',
    blinkBox: {
      left: '41.5%',
      top: '4.8%',
      width: '16.5%',
      height: '1.05%',
      lidColor: '#B87C56',
    },
    mouthBox: {
      left: '47%',
      top: '26.5%',
      width: '10%',
      height: '1.6%',
    },
    deskEnvelopeSlot: {
      left: '35%',
      top: '22%',
      width: '26%',
      rotate: -3,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.94,
    pitch: 0.96,
    preferredVoiceHints: [
      'rishi',
      'prabhat',
      'google english india',
      'google uk english male',
      'daniel',
      'arthur',
      'oliver',
      'alex',
      'aaron',
      'male',
      'natural',
    ],
  },
};

/**
 * Character 10 of 11 — Sheersh Gupta (The Playful Elder Brother).
 * Uses exclusively the approved native-alpha Sheersh anime character sheet cutouts
 * (preserving his swept-back tied low ponytail/bun, rectangular eyeglasses, left earbud,
 * black button-up shirt, black trousers, black shoes, arms-crossed idle stance, and
 * burgundy wax-sealed envelope / unfolded letter action poses) and his complete original
 * Hindi-English (Roman script) birthday letter word-for-word.
 */
export const SHEERSH_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'sheersh',
  contributorId: 'contributor-sheersh',
  orderNumber: 10,
  name: 'Sheersh Gupta',
  shortName: 'Sheersh',
  deskLabel: 'SHEERSH GUPTA',
  hoverPrompt: 'Click Sheersh Gupta',
  greetingLine: 'Arre Sonakshi! Meri chhoti bachchi, birthday letter ready hai! 😂❤️',
  unfoldLine: 'Breaking the burgundy wax seal — hold on, Chhoti Bachchi…',
  presentLine: 'Pehle letter padh le, phir decide karna kitni badi ho gayi hai! 😂',
  closingMessage: 'Ab ja, birthday enjoy kar! Aur haan, bachchi hi rehna! 😂❤️',
  letterTitle: 'A Letter From Your Elder Brother',
  letterSubtitle: 'Written by Sheersh Gupta · Original Hindi-English birthday letter.',
  letterSource: 'static_verbatim',
  stationeryMotif: 'sheersh_cricket',
  paragraphs: [
    {
      id: 'sg-01',
      tone: 'salutation',
      lines: ['Dear Sonakshi, ❤️🎀'],
      expression: 'smile',
    },
    {
      id: 'sg-02',
      tone: 'emphasis',
      lines: ['Sabse pehle toh Happiest Birthday, meri chhoti si bachchi! 🥳❤️'],
      expression: 'smile',
    },
    {
      id: 'sg-03',
      tone: 'body',
      lines: [
        'Yaar Sonakshi, tu sach mein ek alag hi piece hai! 😂 Kabhi-kabhi toh lagta hai ki tu badi ho hi nahi paayi. Abhi bhi ek chhoti si bachchi hai jo har waqt masti karne, hasne-hasaane aur sabko pareshan karne ke mission par rehti hai.',
      ],
      expression: 'emotional',
    },
    {
      id: 'sg-04',
      tone: 'body',
      lines: [
        'Teri harkatein dekhkar kabhi hasi aati hai, toh kabhi lagta hai ki bhai, is bachchi ko sambhalega kaun! Fir uske baad Irfan yaad aa jaata hai. 🤣',
      ],
      expression: 'emotional',
    },
    {
      id: 'sg-05',
      tone: 'body',
      lines: ['Honestly, life would be a little less fun without your crazy little antics! 😂'],
      expression: 'smile',
    },
    {
      id: 'sg-06',
      tone: 'body',
      lines: [
        'Aur haan, Cricket! 🏏 Tera favourite hai, ye toh sabko pata hai. Cricket ki baat aate hi tere andar alag hi energy aa jaati hai. Lagta hai jaise duniya mein bas cricket hi sab kuch hai. 😂 Kabhi batting, kabhi bowling aur kabhi cricket ke naam par apni alag hi commentary shuru!',
      ],
      expression: 'smile',
    },
    {
      id: 'sg-07',
      tone: 'body',
      lines: [
        'Aur teri masti ka toh kya hi kehna! Tu jahan hoti hai, wahan shanti rehna almost impossible hai. Teri nautanki, teri baatein aur tera bachpana hi tujhe itna special banata hai.',
      ],
      expression: 'neutral',
    },
    {
      id: 'sg-08',
      tone: 'emphasis',
      lines: [
        "Never lose that crazy, childish and fun-loving side of yours because that's what makes you YOU!❤️",
      ],
      expression: 'emotional',
    },
    {
      id: 'sg-09',
      tone: 'body',
      lines: [
        'Jokes apart, Sonakshi, tu ek bahut hi chhoti si aur mast insaan hai. Teri ye chhoti-chhoti harkatein, tera funny nature aur teri positive energy hamesha yaad rehne wali hain.',
      ],
      expression: 'soft',
    },
    {
      id: 'sg-10',
      tone: 'body',
      lines: [
        'Bas meri yahi wish hai ki teri life hamesha khushiyon se bhari rahe. Tere saare dreams poore hon, tujhe har jagah success mile aur tu hamesha aise hi hasti-muskurati rahe.',
      ],
      expression: 'soft',
    },
    {
      id: 'sg-11',
      tone: 'body',
      lines: [
        'May you achieve everything you wish for, keep smiling, keep shining and keep annoying everyone around you! 😂❤️',
      ],
      expression: 'smile',
    },
    {
      id: 'sg-12',
      tone: 'emphasis',
      lines: ['Once again, Happy Birthday, Chhoti Bachchi! 🎂❤️'],
      expression: 'smile',
    },
    {
      id: 'sg-13',
      tone: 'body',
      lines: ['Aur haan, thodi badi ho ja ab! Har waqt bachchi bani rehti hai! 😂'],
      expression: 'emotional',
    },
    {
      id: 'sg-14',
      tone: 'signature',
      lines: ['From your brother', 'Sheersh Gupta ❤️'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/sheersh/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/sheersh/pose_front.png',
      front: '/assets/birthday/sheersh/pose_three_quarter.png',
      threeQuarter: '/assets/birthday/sheersh/pose_three_quarter.png',
      side: '/assets/birthday/sheersh/pose_side.png',
      back: '/assets/birthday/sheersh/pose_back.png',
      walk: '/assets/birthday/sheersh/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/sheersh/act_wave.png',
      pickup: '/assets/birthday/sheersh/act_pickup.png',
      seal: '/assets/birthday/sheersh/act_seal.png',
      unfold: '/assets/birthday/sheersh/act_unfold.png',
      read: '/assets/birthday/sheersh/act_read.png',
      smile: '/assets/birthday/sheersh/act_pickup.png',
      holdChest: '/assets/birthday/sheersh/act_pickup.png',
      farewell: '/assets/birthday/sheersh/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/sheersh/act_wave.png',
        soft: '/assets/birthday/sheersh/act_read.png',
        neutral: '/assets/birthday/sheersh/act_read.png',
        emotional: '/assets/birthday/sheersh/act_pickup.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 79,
    idleLeftMobile: 74,
    deskStopLeft: 66,
    walkSpriteFacesLeft: false,
    heightClass: 'h-[190px] sm:h-[344px] lg:h-[410px]',
    blinkBox: {
      left: '41.5%',
      top: '6.4%',
      width: '17.5%',
      height: '1.0%',
      lidColor: '#BA835A',
    },
    mouthBox: {
      left: '43%',
      top: '34.5%',
      width: '9.5%',
      height: '1.6%',
    },
    deskEnvelopeSlot: {
      left: '35%',
      top: '22%',
      width: '26%',
      rotate: 3,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.94,
    pitch: 0.96,
    skipEnglishSlangNormalization: true,
    preferredVoiceHints: [
      'madhur',
      'prabhat',
      'rishi',
      'google english india',
      'google हिन्दी',
      'en-in',
      'hi-in',
      'india',
      'google uk english male',
      'daniel',
      'arthur',
      'alex',
      'male',
      'natural',
    ],
  },
  narrationLanguageNote:
    'Written in Hindi-English (Roman script). Optional Read Aloud uses your browser’s Indian-English / Hindi male synthetic voice, so Roman Hindi phrasing may be approximated depending on installed system voices — silent reading always displays the complete original letter verbatim.',
};

/**
 * Character 11 of 11 — Ramya.
 * Uses exclusively the approved native-alpha Ramya anime character sheet cutouts
 * (preserving her long voluminous wavy dark-brown hair, brown fitted ribbed top,
 * delicate gold lock-shaped pendant necklace, cream shoulder bag & strap, cream
 * high-waisted wide-leg cargo trousers, white sneakers, burgundy wax-sealed cream
 * envelope pose, and lush blush-pink peony bouquet pose).
 * Keeps her original message 100% verbatim and appends the approved additional lines cleanly after it.
 */
export const RAMYA_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'ramya',
  contributorId: 'contributor-ramya',
  orderNumber: 11,
  name: 'Ramya',
  deskLabel: 'RAMYA',
  hoverPrompt: 'Click Ramya',
  greetingLine: 'Sonaaa! Happiest birthday, cutie! I have something for you. 🩷',
  unfoldLine: 'Breaking the burgundy wax seal on this little letter for you… 🩷',
  presentLine: 'I hope this little letter brings you a smile. Love youuu! ❤️',
  closingMessage: 'Keep shining, Sonaaa! Sending you the biggest hugs! 🩷🎀',
  letterTitle: "Ramya's Birthday Letter",
  letterSubtitle: 'From Ramya · Warm wishes, peonies, and the biggest hugs.',
  letterSource: 'static_verbatim',
  stationeryMotif: 'ramya_peony',
  paragraphs: [
    {
      id: 'rm-01',
      tone: 'salutation',
      lines: ['Happy Birthday, Sonaaa! 🩷🥳'],
      expression: 'smile',
    },
    {
      id: 'rm-02',
      tone: 'body',
      lines: [
        "Wishing you endless happiness, lots of love and success. I'm really glad to have you as a friend. Keep smiling, stay crazy and never stop being yourself. May all your dreams come true and may you always have reasons to smile. Have the best day everrr! Love youuu! ❤️🫂",
      ],
      expression: 'smile',
    },
    {
      id: 'rm-03',
      tone: 'body',
      lines: [
        "I hope this new chapter of your life brings you so many beautiful moments, wonderful opportunities and memories that you'll always look back on with a smile. Never stop being the bubbly, fun and lovely person you are. You deserve every little bit of happiness coming your way, and I hope this year gives you countless reasons to feel proud of yourself.",
      ],
      expression: 'soft',
    },
    {
      id: 'rm-04',
      tone: 'emphasis',
      lines: [
        'Keep shining, Sonaaa. Sending you the biggest hugs and lots and lots of love! 🩷🎀',
      ],
      expression: 'emotional',
    },
    {
      id: 'rm-05',
      tone: 'signature',
      lines: ['With love,', 'Ramya ♡'],
      expression: 'emotional',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/ramya/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/ramya/pose_front.png',
      front: '/assets/birthday/ramya/pose_three_quarter.png',
      threeQuarter: '/assets/birthday/ramya/pose_three_quarter.png',
      side: '/assets/birthday/ramya/pose_side_left.png',
      back: '/assets/birthday/ramya/pose_back.png',
      walk: '/assets/birthday/ramya/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/ramya/act_wave.png',
      pickup: '/assets/birthday/ramya/act_pickup.png',
      seal: '/assets/birthday/ramya/act_seal.png',
      unfold: '/assets/birthday/ramya/act_unfold.png',
      read: '/assets/birthday/ramya/act_read.png',
      smile: '/assets/birthday/ramya/act_smile.png',
      holdChest: '/assets/birthday/ramya/act_peonies.png',
      farewell: '/assets/birthday/ramya/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/ramya/act_read.png',
        soft: '/assets/birthday/ramya/act_read.png',
        neutral: '/assets/birthday/ramya/act_read.png',
        emotional: '/assets/birthday/ramya/act_peonies.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 21,
    idleLeftMobile: 26,
    deskStopLeft: 34,
    walkSpriteFacesLeft: true,
    heightClass: 'h-[170px] sm:h-[308px] lg:h-[372px]',
    blinkBox: {
      left: '44.5%',
      top: '6.2%',
      width: '17%',
      height: '1.05%',
      lidColor: '#CE9771',
    },
    mouthBox: {
      left: '46%',
      top: '32.5%',
      width: '9.5%',
      height: '1.5%',
    },
    deskEnvelopeSlot: {
      left: '35%',
      top: '22%',
      width: '26%',
      rotate: -3,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.95,
    pitch: 1.05,
    preferredVoiceHints: [
      'neerja',
      'heera',
      'google english india',
      'samantha',
      'google uk english female',
      'moira',
      'karen',
      'tessa',
      'victoria',
      'serena',
      'female',
      'natural',
    ],
  },
};

/**
 * Character 08 of 11 — Sowjanya.
 * Uses exclusively the approved native-alpha Sowjanya anime character sheet cutouts
 * (preserving her long voluminous wavy dark hair, warm medium-brown complexion, collared cream
 * button-front lace-up shirt dress, smartwatch, delicate bracelets, small earrings, white sneakers,
 * heart-wax-sealed cream envelope pose, floral keepsake book pose, and warm waving pose).
 * Preserves every single word, emoji, spelling, punctuation mark, and paragraph break verbatim.
 */
export const SOWJANYA_CHARACTER_SPEC: BirthdayCharacterSpec = {
  id: 'sowjanya',
  contributorId: 'contributor-sowjanya',
  orderNumber: 8,
  name: 'Sowjanya',
  deskLabel: 'SOWJANYA',
  hoverPrompt: 'Click Sowjanya',
  greetingLine: 'Sonaaaa! Eight years of memories, and I still have so much to tell you! ❤️',
  unfoldLine: 'Breaking the heart wax seal on eight years of memories… 💞',
  presentLine: "We've come such a long way, haven't we? This one's for you. 💗",
  closingMessage: "Here's to eight years of us, Sonaaa. And to all the years still ahead! 💞",
  letterTitle: 'Eight Years, A Lifetime to Go',
  letterSubtitle: "For all the memories we've made and all the ones still waiting.",
  letterSource: 'static_verbatim',
  stationeryMotif: 'sowjanya_peony',
  paragraphs: [
    {
      id: 'sw-01',
      tone: 'salutation',
      lines: ['Happy Birthday to my favourite humannnn!❤️'],
      expression: 'smile',
    },
    {
      id: 'sw-02',
      tone: 'body',
      lines: [
        '8 years of friendship, countless memories, endless laughter, emotional breakdowns (very similar in that😂) and everything in between. I honestly don’t know how to put into words how much you mean to me. You’ve been there through my highest highs and lowest lows, seen every version of me and still chosen to stay. You’ve been my constant through so many phases of life and I couldn’t be more grateful to have you.',
      ],
      expression: 'soft',
    },
    {
      id: 'sw-03',
      tone: 'body',
      lines: [
        'You’re not just my best friend, you’re my safe place, my biggest support system and one of the most important people in my life. Thank you for being someone I can always count on, someone who understands me even when I don’t say a word and someone who makes life a little easier just by being in it.',
      ],
      expression: 'emotional',
    },
    {
      id: 'sw-04',
      tone: 'body',
      lines: [
        'If there’s one thing I’m sure of, it’s that I never want a version of my life where I don’t have you in it. Eight years down and I hope we have a lifetime of memories, adventures, laughter and growing together ahead of us.',
      ],
      expression: 'soft',
    },
    {
      id: 'sw-05',
      tone: 'body',
      lines: [
        'Never forgetting our memorable 5 years of sitting together in classrooms, making fun of you (with inniyan and our list)😂.',
      ],
      expression: 'smile',
    },
    {
      id: 'sw-06',
      tone: 'body',
      lines: [
        'May you keep hitting sixes, breaking records and chasing every dream that comes your way. May life always be your biggest winning innings, both on and off the field!',
      ],
      expression: 'smile',
    },
    {
      id: 'sw-07',
      tone: 'body',
      lines: [
        'I hope life gives you all the happiness you deserve because nobody deserves it more. No matter where life takes us or how much things change, you’ll always have a special place in my heart.💞',
      ],
      expression: 'emotional',
    },
    {
      id: 'sw-08',
      tone: 'emphasis',
      lines: [
        'I love you more than words could ever explain. Happiestttt Birthdayyyy, myy babyyyy! ❤️🧿',
      ],
      expression: 'smile',
    },
    {
      id: 'sw-09',
      tone: 'signature',
      lines: ['Sowjanya'],
      expression: 'smile',
    },
  ],
  assets: {
    portraitHero: '/assets/birthday/sowjanya/portrait_hero.png',
    poses: {
      standingPrimary: '/assets/birthday/sowjanya/pose_front.png',
      front: '/assets/birthday/sowjanya/pose_three_quarter.png',
      threeQuarter: '/assets/birthday/sowjanya/pose_three_quarter.png',
      side: '/assets/birthday/sowjanya/pose_side_left.png',
      back: '/assets/birthday/sowjanya/pose_back.png',
      walk: '/assets/birthday/sowjanya/pose_walk.png',
    },
    acting: {
      wave: '/assets/birthday/sowjanya/act_wave.png',
      pickup: '/assets/birthday/sowjanya/act_pickup.png',
      seal: '/assets/birthday/sowjanya/act_seal.png',
      unfold: '/assets/birthday/sowjanya/act_unfold.png',
      read: '/assets/birthday/sowjanya/act_read.png',
      smile: '/assets/birthday/sowjanya/act_smile.png',
      holdChest: '/assets/birthday/sowjanya/act_pickup.png',
      farewell: '/assets/birthday/sowjanya/act_farewell.png',
      readingExpressions: {
        smile: '/assets/birthday/sowjanya/act_wave.png',
        soft: '/assets/birthday/sowjanya/act_read.png',
        neutral: '/assets/birthday/sowjanya/act_read.png',
        emotional: '/assets/birthday/sowjanya/act_book.png',
      },
    },
  },
  placement: {
    idleLeftDesktop: 79,
    idleLeftMobile: 74,
    deskStopLeft: 66,
    walkSpriteFacesLeft: true,
    heightClass: 'h-[170px] sm:h-[308px] lg:h-[372px]',
    blinkBox: {
      left: '41.5%',
      top: '6.8%',
      width: '17%',
      height: '1.05%',
      lidColor: '#D19972',
    },
    mouthBox: {
      left: '46%',
      top: '28.5%',
      width: '9.5%',
      height: '1.45%',
    },
    deskEnvelopeSlot: {
      left: '35%',
      top: '22%',
      width: '26%',
      rotate: 3,
    },
  },
  voicePreferences: {
    lang: 'en-IN',
    rate: 0.94,
    pitch: 1.04,
    preferredVoiceHints: [
      'neerja',
      'heera',
      'google english india',
      'samantha',
      'google uk english female',
      'moira',
      'karen',
      'tessa',
      'victoria',
      'serena',
      'female',
      'natural',
    ],
  },
};

/**
 * Developed interactive animated birthday characters currently live in the corridor
 * in sequential order: 01 Irfan, 02 Snigdha, 03 Eva, 04 Shahul, 05 Yusra, 06 Oggy,
 * 07 Deekshith, 08 Sowjanya, 09 Rohan, 10 Sheersh Gupta, 11 Ramya (all 11 confirmed writers).
 */
export const DEVELOPED_BIRTHDAY_CHARACTERS: BirthdayCharacterSpec[] = [
  IRFAN_CHARACTER_SPEC,
  SNIGDHA_CHARACTER_SPEC,
  EVA_CHARACTER_SPEC,
  SHAHUL_CHARACTER_SPEC,
  YUSRA_CHARACTER_SPEC,
  OGGY_CHARACTER_SPEC,
  DEEKSHITH_CHARACTER_SPEC,
  SOWJANYA_CHARACTER_SPEC,
  ROHAN_CHARACTER_SPEC,
  SHEERSH_CHARACTER_SPEC,
  RAMYA_CHARACTER_SPEC,
];

export const DEVELOPED_CHARACTER_MAP: Partial<
  Record<BirthdayCharacterId, BirthdayCharacterSpec>
> = {
  irfan: IRFAN_CHARACTER_SPEC,
  snigdha: SNIGDHA_CHARACTER_SPEC,
  eva: EVA_CHARACTER_SPEC,
  shahul: SHAHUL_CHARACTER_SPEC,
  yusra: YUSRA_CHARACTER_SPEC,
  oggy: OGGY_CHARACTER_SPEC,
  deekshith: DEEKSHITH_CHARACTER_SPEC,
  sowjanya: SOWJANYA_CHARACTER_SPEC,
  rohan: ROHAN_CHARACTER_SPEC,
  sheersh: SHEERSH_CHARACTER_SPEC,
  ramya: RAMYA_CHARACTER_SPEC,
};

/**
 * Complete 11-contributor Birthday Corridor roster of everyone who wrote a letter,
 * neatly numbered 01 through 11 with every station fully animated.
 */
export const ALL_BIRTHDAY_ROSTER_SLOTS: BirthdayRosterSlot[] = [
  { id: 'irfan', contributorId: 'contributor-irfan', orderNumber: 1, name: 'Irfan', hasAnimatedCharacter: true },
  { id: 'snigdha', contributorId: 'contributor-snigdha', orderNumber: 2, name: 'Snigdha', hasAnimatedCharacter: true },
  { id: 'eva', contributorId: 'contributor-eva', orderNumber: 3, name: 'Eva', hasAnimatedCharacter: true },
  { id: 'shahul', contributorId: 'contributor-shahul', orderNumber: 4, name: 'Shahul', hasAnimatedCharacter: true },
  { id: 'yusra', contributorId: 'contributor-yusra', orderNumber: 5, name: 'Yusra', hasAnimatedCharacter: true },
  { id: 'oggy', contributorId: 'contributor-oggy', orderNumber: 6, name: 'Oggy', hasAnimatedCharacter: true },
  { id: 'deekshith', contributorId: 'contributor-deekshith', orderNumber: 7, name: 'Deekshith', hasAnimatedCharacter: true },
  { id: 'sowjanya', contributorId: 'contributor-sowjanya', orderNumber: 8, name: 'Sowjanya', hasAnimatedCharacter: true },
  { id: 'rohan', contributorId: 'contributor-rohan', orderNumber: 9, name: 'Rohan', hasAnimatedCharacter: true },
  { id: 'sheersh', contributorId: 'contributor-sheersh', orderNumber: 10, name: 'Sheersh Gupta', hasAnimatedCharacter: true },
  { id: 'ramya', contributorId: 'contributor-ramya', orderNumber: 11, name: 'Ramya', hasAnimatedCharacter: true },
];

/**
 * Resolves a character's authentic letter verbatim from static verbatim config (Irfan)
 * or live project contributor/wish records (Snigdha & future characters).
 * Never fabricates, paraphrases, or shortens an original message.
 */
export function resolveCharacterLetter(
  character: BirthdayCharacterSpec,
  contributors: ContributorEntry[],
  wishes: BirthdayWish[]
): ResolvedCharacterLetter {
  const matchedContributor = contributors.find(
    (c) =>
      c.id === character.contributorId ||
      c.name.trim().toLowerCase() === character.name.trim().toLowerCase()
  );

  const contributorSlugPath = matchedContributor
    ? getContributorPath(matchedContributor)
    : `/chapters/the-people-who-know-you/${character.id}`;

  if (character.letterSource === 'static_verbatim') {
    return {
      title: character.letterTitle,
      subtitle: character.letterSubtitle,
      relationship: matchedContributor?.relationship?.trim() || '',
      paragraphs: character.paragraphs,
      hasAuthenticContent: true,
      contributorSlugPath,
      attributionLabel: `From ${character.name} · December 6`,
    };
  }

  const matchingWish = matchedContributor
    ? wishes.find((w) => w.status === 'approved' && w.contributorId === matchedContributor.id)
    : wishes.find(
        (w) =>
          w.status === 'approved' &&
          (w.contributorId === character.contributorId ||
            w.authorName.trim().toLowerCase() === character.name.trim().toLowerCase())
      );

  const rawLetter = (matchedContributor?.letter || matchingWish?.body || '').trim();
  const rawWish = (matchedContributor?.birthdayWish || matchingWish?.birthdayWish || '').trim();
  const rawMemory = (matchedContributor?.sharedMemory || matchingWish?.sharedMemory || '').trim();
  const rawSurprise = (
    matchedContributor?.optionalSurprise ||
    matchingWish?.optionalSurprise ||
    ''
  ).trim();
  const relationship = (
    matchedContributor?.relationship ||
    matchingWish?.relationship ||
    ''
  ).trim();

  const paragraphs: LetterParagraphSpec[] = [];
  let seq = 1;

  const pushTextBlocks = (text: string, tone: LetterParagraphSpec['tone'], expression: 'soft' | 'smile' | 'emotional') => {
    const blocks = text
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      .filter(Boolean);
    for (const block of blocks) {
      paragraphs.push({
        id: `${character.id}-p-${seq++}`,
        tone,
        lines: [block],
        expression,
      });
    }
  };

  if (rawLetter) {
    pushTextBlocks(rawLetter, 'body', 'soft');
  }

  if (rawWish) {
    if (rawLetter) {
      paragraphs.push({
        id: `${character.id}-lbl-wish`,
        tone: 'section_label',
        lines: ['Birthday Wish'],
        expression: 'smile',
      });
    }
    pushTextBlocks(rawWish, rawLetter ? 'emphasis' : 'body', 'smile');
  }

  if (rawMemory) {
    paragraphs.push({
      id: `${character.id}-lbl-memory`,
      tone: 'section_label',
      lines: ['A Shared Memory'],
      expression: 'emotional',
    });
    pushTextBlocks(rawMemory, 'body', 'emotional');
  }

  if (rawSurprise) {
    paragraphs.push({
      id: `${character.id}-lbl-surprise`,
      tone: 'section_label',
      lines: ['A Little Note'],
      expression: 'soft',
    });
    pushTextBlocks(rawSurprise, 'ps', 'soft');
  }

  const hasAuthenticContent = paragraphs.length > 0;

  if (hasAuthenticContent) {
    paragraphs.push({
      id: `${character.id}-sig`,
      tone: 'signature',
      lines: ['With love,', character.name],
      expression: 'smile',
    });
  } else {
    paragraphs.push({
      id: `${character.id}-empty`,
      tone: 'empty_notice',
      lines: [
        `${character.name}'s letter is linked directly to her keepsake record in your archive and will appear here word for word as soon as it is added.`,
      ],
      expression: 'soft',
    });
  }

  return {
    title: matchingWish?.title?.trim() || character.letterTitle,
    subtitle: relationship
      ? `From ${character.name} · ${relationship}`
      : character.letterSubtitle,
    relationship,
    paragraphs,
    hasAuthenticContent,
    contributorSlugPath,
    attributionLabel: relationship
      ? `From ${character.name} (${relationship}) · December 6`
      : `From ${character.name} · December 6`,
  };
}

/**
 * Splits a resolved character letter into ordered narration sentences
 * without altering, shortening, or paraphrasing any text.
 */
export function buildNarrationSentencesFromParagraphs(
  paragraphs: LetterParagraphSpec[]
): LetterNarrationSentence[] {
  const sentences: LetterNarrationSentence[] = [];
  let cursor = 0;

  for (const para of paragraphs) {
    if (para.tone === 'empty_notice') continue;
    const joined = para.lines.join(' ');
    const protectedText = joined.replace(/\bP\.S\./g, 'P__S__');
    const rawParts = protectedText
      .split(/(?<=[.!?])\s+/)
      .map((part) => part.replace(/P__S__/g, 'P.S.').trim())
      .filter(Boolean);

    const parts = rawParts.length > 0 ? rawParts : [joined];
    for (const part of parts) {
      sentences.push({
        index: cursor++,
        paragraphId: para.id,
        text: part,
        expression: para.expression ?? 'soft',
      });
    }
  }

  return sentences;
}
