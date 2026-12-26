import assert from 'node:assert/strict';
import type { KeepsakeMark } from '../../../context/KeepsakeContext';
import type { BirthdayWish, ContributorEntry } from '../../../types/archive';
import { DEVELOPED_BIRTHDAY_CHARACTERS } from '../../birthday/birthdayRegistry';
import {
  INITIAL_SLIDESHOW_STATE,
  SLIDESHOW_INTERVAL_MS,
  reduceSlideshowState,
} from '../../media/useLightboxSlideshow';
import {
  DEFAULT_PRINT_SECTIONS,
  filterPrintableCollection,
  hasSelectedPrintContent,
  resolveKeepsakeCollection,
  resolveMemoryMetadata,
} from '../keepsakeResolver';

let passed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed += 1;
    console.log(`PASS: ${name}`);
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

const SAMPLE_CONTRIBUTORS: ContributorEntry[] = [
  {
    id: 'contributor-eva',
    name: 'Eva',
    relationship: 'College Bestie',
    starLabel: 'Star 03',
    letter: '',
    birthdayWish: '',
    sharedMemory: '',
    optionalSurprise: '',
    photoUrls: [],
    photoCaptions: [],
    videoUrl: '',
    orderIndex: 3,
    isPublished: true,
  },
];

test('resolveMemoryMetadata maps book chapter and person keepsake IDs to real titles and routes', () => {
  const bookMeta = resolveMemoryMetadata('book:our-first-date', SAMPLE_CONTRIBUTORS);
  assert.equal(bookMeta.title, 'Chapter VII · Our First Date');
  assert.equal(bookMeta.to, '/how-it-started?chapter=our-first-date');

  const personMeta = resolveMemoryMetadata('person:contributor-eva', SAMPLE_CONTRIBUTORS);
  assert.equal(personMeta.title, "Eva's Page");
  assert.equal(personMeta.to, '/people/eva');

  const fallbackMeta = resolveMemoryMetadata('custom:mystery-note', SAMPLE_CONTRIBUTORS);
  assert.equal(fallbackMeta.to, '/chapters');
  assert.ok(fallbackMeta.title.length > 0);
});

test('resolveKeepsakeCollection organises real favourites, margin notes, submitted wishes, and verbatim letters', () => {
  const marks: Record<string, KeepsakeMark> = {
    'book:the-bunny-gift': {
      memoryId: 'book:the-bunny-gift',
      starred: true,
      note: 'Still remember smiling when I saw this.',
      updatedAt: 1700000002000,
    },
    'person:contributor-eva': {
      memoryId: 'person:contributor-eva',
      starred: false,
      note: 'Read this twice.',
      updatedAt: 1700000003000,
    },
  };

  const wishes: BirthdayWish[] = [
    {
      id: 'wish-live-1',
      authorUid: 'visitor',
      authorName: 'Ananya',
      relationship: 'Teammate',
      messageType: 'letter',
      title: 'Happy 18th!',
      body: 'Keep hitting sixes on and off the pitch.',
      birthdayWish: 'May this year bring your India jersey closer.',
      sharedMemory: 'Net practice in the rain.',
      optionalSurprise: '',
      photoUrls: [],
      photoCaptions: [],
      videoUrl: '',
      thumbnailUrl: '',
      contributorId: '',
      status: 'pending',
      createdAt: 1700000004000,
      updatedAt: 1700000004000,
    },
    {
      id: 'wish-rejected',
      authorUid: 'visitor',
      authorName: 'Ignored',
      relationship: 'Other',
      messageType: 'letter',
      title: 'Nope',
      body: 'Should not appear',
      birthdayWish: '',
      sharedMemory: '',
      optionalSurprise: '',
      photoUrls: [],
      photoCaptions: [],
      videoUrl: '',
      thumbnailUrl: '',
      contributorId: '',
      status: 'rejected',
      createdAt: 1700000005000,
      updatedAt: 1700000005000,
    },
  ];

  const resolved = resolveKeepsakeCollection({
    marks,
    contributors: SAMPLE_CONTRIBUTORS,
    wishes,
  });

  assert.equal(resolved.favouriteChapters.length, 1);
  assert.equal(resolved.favouriteChapters[0].title, 'Chapter IV · The Bunny Gift');
  assert.equal(resolved.favouriteChapters[0].note, 'Still remember smiling when I saw this.');

  assert.equal(resolved.personalNotes.length, 2);
  assert.equal(resolved.personalNotes[0].contextTitle, "Eva's Page");
  assert.equal(resolved.personalNotes[0].note, 'Read this twice.');

  assert.equal(resolved.birthdayWishes.length, 1);
  assert.equal(resolved.birthdayWishes[0].authorName, 'Ananya');
  assert.equal(resolved.birthdayWishes[0].body, 'Keep hitting sixes on and off the pitch.');

  assert.equal(resolved.birthdayLetters.length, DEVELOPED_BIRTHDAY_CHARACTERS.length);
  const irfanLetter = resolved.birthdayLetters.find((l) => l.id === 'irfan');
  assert.ok(irfanLetter, 'Expected Irfan verbatim letter in birthdayLetters');
  assert.equal(irfanLetter.paragraphs[0].lines[0], 'To my Golden Eyes,');
  assert.equal(resolved.hasAnySavedMarks, true);
  assert.equal(resolved.hasAnyPrintContent, true);
});

test('resolveKeepsakeCollection keeps favourites and notes cleanly empty when user has saved nothing', () => {
  const emptyResolved = resolveKeepsakeCollection({
    marks: {},
    contributors: [],
    wishes: [],
  });
  assert.equal(emptyResolved.favouriteChapters.length, 0);
  assert.equal(emptyResolved.personalNotes.length, 0);
  assert.equal(emptyResolved.birthdayWishes.length, 0);
  assert.equal(emptyResolved.hasAnySavedMarks, false);
  // Verbatim birthday letters remain available for reading and printing
  assert.equal(emptyResolved.birthdayLetters.length, DEVELOPED_BIRTHDAY_CHARACTERS.length);
  assert.equal(emptyResolved.hasAnyPrintContent, true);
});

test('resolveKeepsakeCollection deduplicates marks, wishes, and birthday letters cleanly', () => {
  const duplicateMarks: Record<string, KeepsakeMark> = {
    'book:our-first-date': {
      memoryId: 'book:our-first-date',
      starred: true,
      note: 'Older note',
      updatedAt: 1700000001000,
    },
    'BOOK:our-first-date ': {
      memoryId: 'BOOK:our-first-date',
      starred: true,
      note: 'Newest note',
      updatedAt: 1700000005000,
    },
  };

  const duplicateWishes: BirthdayWish[] = [
    {
      id: 'wish-dup-1',
      authorUid: 'visitor',
      authorName: 'Riya',
      relationship: 'Friend',
      messageType: 'letter',
      title: 'Happy Birthday!',
      body: 'Wishing you the best year ahead.',
      birthdayWish: 'Stay happy!',
      sharedMemory: '',
      optionalSurprise: '',
      photoUrls: [],
      photoCaptions: [],
      videoUrl: '',
      thumbnailUrl: '',
      contributorId: '',
      status: 'approved',
      createdAt: 1700000001000,
      updatedAt: 1700000001000,
    },
    {
      id: 'wish-dup-1',
      authorUid: 'visitor',
      authorName: 'Riya',
      relationship: 'Friend',
      messageType: 'letter',
      title: 'Happy Birthday!',
      body: 'Wishing you the best year ahead.',
      birthdayWish: 'Stay happy!',
      sharedMemory: '',
      optionalSurprise: '',
      photoUrls: [],
      photoCaptions: [],
      videoUrl: '',
      thumbnailUrl: '',
      contributorId: '',
      status: 'approved',
      createdAt: 1700000001000,
      updatedAt: 1700000001000,
    },
    {
      id: 'wish-dup-2-different-id-same-content',
      authorUid: 'visitor',
      authorName: 'riya',
      relationship: 'Friend',
      messageType: 'letter',
      title: 'Happy Birthday!',
      body: 'Wishing you the best year ahead.',
      birthdayWish: 'Stay happy!',
      sharedMemory: '',
      optionalSurprise: '',
      photoUrls: [],
      photoCaptions: [],
      videoUrl: '',
      thumbnailUrl: '',
      contributorId: '',
      status: 'approved',
      createdAt: 1700000002000,
      updatedAt: 1700000002000,
    },
  ];

  const resolved = resolveKeepsakeCollection({
    marks: duplicateMarks,
    contributors: SAMPLE_CONTRIBUTORS,
    wishes: duplicateWishes,
  });

  assert.equal(resolved.favouriteChapters.length, 1);
  assert.equal(resolved.favouriteChapters[0].note, 'Newest note');
  assert.equal(resolved.personalNotes.length, 1);
  assert.equal(resolved.personalNotes[0].note, 'Newest note');
  assert.equal(resolved.birthdayWishes.length, 1);

  const uniqueLetterIds = new Set(resolved.birthdayLetters.map((l) => l.id));
  assert.equal(resolved.birthdayLetters.length, DEVELOPED_BIRTHDAY_CHARACTERS.length);
  assert.equal(uniqueLetterIds.size, DEVELOPED_BIRTHDAY_CHARACTERS.length);
});

test('Slideshow state starts idle, requires explicit start, resets timer on manual step, and pauses cleanly on triggers', () => {
  assert.equal(SLIDESHOW_INTERVAL_MS, 5000);
  assert.equal(INITIAL_SLIDESHOW_STATE.mode, 'idle');

  // Cannot start with 0 or 1 slide
  const singleSlide = reduceSlideshowState(INITIAL_SLIDESHOW_STATE, {
    type: 'start',
    slideCount: 1,
  });
  assert.equal(singleSlide.mode, 'idle');

  // Explicit start with multiple slides
  const started = reduceSlideshowState(INITIAL_SLIDESHOW_STATE, {
    type: 'start',
    slideCount: 6,
  });
  assert.equal(started.mode, 'playing');
  assert.equal(started.timerGeneration, 1);

  // Manual navigation resets timer generation while remaining in playing mode
  const stepped = reduceSlideshowState(started, { type: 'manual_step' });
  assert.equal(stepped.mode, 'playing');
  assert.equal(stepped.timerGeneration, 2);

  // Auto-pause on tab hidden
  const pausedHidden = reduceSlideshowState(stepped, { type: 'pause', reason: 'tab-hidden' });
  assert.equal(pausedHidden.mode, 'paused');
  assert.equal(pausedHidden.pauseReason, 'tab-hidden');

  // Resume restarts timer generation cleanly
  const resumed = reduceSlideshowState(pausedHidden, { type: 'resume', slideCount: 6 });
  assert.equal(resumed.mode, 'playing');
  assert.equal(resumed.pauseReason, null);
  assert.equal(resumed.timerGeneration, 3);

  // Auto-pause on blocking modal / drawer open
  const pausedModal = reduceSlideshowState(resumed, { type: 'pause', reason: 'modal-open' });
  assert.equal(pausedModal.mode, 'paused');
  assert.equal(pausedModal.pauseReason, 'modal-open');

  // Auto-pause on image load failure
  const resumedBeforeError = reduceSlideshowState(pausedModal, { type: 'resume', slideCount: 6 });
  const pausedError = reduceSlideshowState(resumedBeforeError, {
    type: 'pause',
    reason: 'image-error',
  });
  assert.equal(pausedError.mode, 'paused');
  assert.equal(pausedError.pauseReason, 'image-error');

  // Exit returns strictly to idle initial state
  const exited = reduceSlideshowState(pausedError, { type: 'exit' });
  assert.deepEqual(exited, INITIAL_SLIDESHOW_STATE);
});

test('resolveMemoryMetadata maps all seven chapters and six-hour-conversation accurately', () => {
  const chapterRoutes: Array<[string, string]> = [
    ['chapter_01', '/chapters/the-night-that-forgot-the-clock'],
    ['chapter_02', '/chapters/the-bunny-that-reminded-me-of-you'],
    ['chapter_03', '/chapters/the-first-pages-we-made'],
    ['chapter_04', '/chapters/the-game-that-has-your-heart'],
    ['chapter_05', '/chapters/the-little-things-that-give-you-away'],
    ['chapter_06', '/chapters/the-people-who-know-you'],
    ['chapter_07', '/chapters/december-six'],
    ['six-hour-conversation', '/how-it-started/six-hour-conversation'],
  ];

  for (const [id, expectedRoute] of chapterRoutes) {
    const meta = resolveMemoryMetadata(id, SAMPLE_CONTRIBUTORS);
    assert.equal(meta.to, expectedRoute);
    assert.ok(meta.title.length > 0);
  }
});

test('Memory Book section checkboxes filter printed output and track printable availability accurately', () => {
  const resolved = resolveKeepsakeCollection({
    marks: {
      chapter_04: {
        memoryId: 'chapter_04',
        starred: true,
        note: 'Love this chapter',
        updatedAt: 1700000010000,
      },
    },
    contributors: SAMPLE_CONTRIBUTORS,
    wishes: [
      {
        id: 'wish_abc123456',
        authorUid: 'visitor',
        authorName: 'Sam',
        relationship: 'Friend',
        messageType: 'letter',
        title: 'Happy Birthday',
        body: 'Have the best December 6!',
        birthdayWish: '',
        sharedMemory: '',
        optionalSurprise: '',
        photoUrls: [],
        photoCaptions: [],
        videoUrl: '',
        thumbnailUrl: '',
        contributorId: '',
        status: 'approved',
        createdAt: 1700000020000,
        updatedAt: 1700000020000,
      },
    ],
  });

  // Default all checked has all populated sections
  assert.equal(hasSelectedPrintContent(resolved, DEFAULT_PRINT_SECTIONS), true);

  // Only notes & wishes selected excludes favouriteChapters & birthdayLetters
  const subsetSelection = {
    favouriteChapters: false,
    personalNotes: true,
    birthdayWishes: true,
    birthdayLetters: false,
  };
  assert.equal(hasSelectedPrintContent(resolved, subsetSelection), true);
  const filteredSubset = filterPrintableCollection(resolved, subsetSelection);
  assert.equal(filteredSubset.favouriteChapters.length, 0);
  assert.equal(filteredSubset.personalNotes.length, 1);
  assert.equal(filteredSubset.birthdayWishes.length, 1);
  assert.equal(filteredSubset.birthdayLetters.length, 0);

  // Unchecking all disables printing cleanly
  const noneSelected = {
    favouriteChapters: false,
    personalNotes: false,
    birthdayWishes: false,
    birthdayLetters: false,
  };
  assert.equal(hasSelectedPrintContent(resolved, noneSelected), false);
  const emptyFiltered = filterPrintableCollection(resolved, noneSelected);
  assert.equal(emptyFiltered.hasAnyPrintContent, false);
});

console.log(`\nAll ${passed} enhancement verification tests passed.`);
