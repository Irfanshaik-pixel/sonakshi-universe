import type { MediaItem } from '../types/archive';
import type { UniverseProfileData } from '../context/UniverseContext';
import {
  CHRONICLE_CURATED_MEDIA,
  DEFAULT_FIRST_FRAME_NARRATIVE,
  IKEA_VISIT_DATE_TITLE,
  STORY_SECTIONS,
  type ChronicleMediaItem,
} from './royalChronicle';
import { isSafeMediaUrl } from '../lib/mediaUtils';

export type BeginningsChapterId =
  | 'the-day-of-raised-hands'
  | 'the-first-hello'
  | 'the-game-that-changed-things'
  | 'the-bunny-gift'
  | 'the-ikea-visit'
  | 'the-night-we-took-the-long-way'
  | 'our-first-date'
  | 'our-outings';

export type BeginningsChapterRoman = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI' | 'VII' | 'VIII';

export interface BeginningsChapterDef {
  id: BeginningsChapterId;
  order: number;
  roman: BeginningsChapterRoman;
  number: string;
  title: string;
  supportingLine: string;
  description: string;
  featuredFilmTitle?: string;
  accentHex: string;
  tintBg: string;
}

export const BEGINNINGS_CHAPTERS: BeginningsChapterDef[] = [
  {
    id: 'the-day-of-raised-hands',
    order: 1,
    roman: 'I',
    number: '01',
    title: 'The Day of Raised Hands',
    supportingLine: 'The CR Elections.',
    description:
      'A classroom, an election speech, the votes, the victory and the first time Irfan noticed Sonakshi.',
    featuredFilmTitle: 'THE FIRST GLANCE',
    accentHex: '#A67C37',
    tintBg: 'rgba(166, 124, 55, 0.09)',
  },
  {
    id: 'the-first-hello',
    order: 2,
    roman: 'II',
    number: '02',
    title: 'The First Hello',
    supportingLine: 'A little excuse. A corridor. And our first conversation.',
    description:
      'The first meeting after the first period, the restroom excuse, the greetings and the conversation about joining the university swimming team.',
    featuredFilmTitle: 'THE FIRST HELLO / THE CORRIDOR',
    accentHex: '#7A2337',
    tintBg: 'rgba(122, 35, 55, 0.08)',
  },
  {
    id: 'the-game-that-changed-things',
    order: 3,
    roman: 'III',
    number: '03',
    title: 'The Game That Changed Things',
    supportingLine: 'Truth and Dare.',
    description:
      'The game with friends and the moment that led towards their first date.',
    featuredFilmTitle: 'TRUTH AND DARE',
    accentHex: '#9E7334',
    tintBg: 'rgba(158, 115, 52, 0.08)',
  },
  {
    id: 'the-bunny-gift',
    order: 4,
    roman: 'IV',
    number: '04',
    title: 'The Bunny Gift',
    supportingLine: 'The First Gift I Got You.',
    description:
      'The bunny Irfan picked out for Sonakshi and the story behind the gift.',
    accentHex: '#A64D68',
    tintBg: 'rgba(166, 77, 104, 0.08)',
  },
  {
    id: 'the-ikea-visit',
    order: 5,
    roman: 'V',
    number: '05',
    title: 'The IKEA Visit',
    supportingLine: 'September 10, 2026.',
    description:
      'Their IKEA visit, wandering around, choosing things and enjoying the experience together.',
    accentHex: '#8C6234',
    tintBg: 'rgba(140, 98, 52, 0.08)',
  },
  {
    id: 'the-night-we-took-the-long-way',
    order: 6,
    roman: 'VI',
    number: '06',
    title: 'The Night We Took the Long Way',
    supportingLine: 'REVA to Sarjapur. With Shahul.',
    description:
      'A late-night journey through cold weather and rain from REVA towards Sarjapur and back.',
    featuredFilmTitle: 'ONE COLD, RAINY NIGHT',
    accentHex: '#B8843B',
    tintBg: 'rgba(184, 132, 59, 0.11)',
  },
  {
    id: 'our-first-date',
    order: 7,
    roman: 'VII',
    number: '07',
    title: 'Our First Date',
    supportingLine: '26 October · Our Little Adventure.',
    description:
      'Our 26 October Bengaluru adventure: REVA University, Mystery Rooms, Nexus Koramangala Mall, Leather Diary Making, Aquarium Paradise, and back to REVA.',
    featuredFilmTitle: 'OUR LITTLE ADVENTURE · 26 OCTOBER',
    accentHex: '#7A2337',
    tintBg: 'rgba(122, 35, 55, 0.08)',
  },
  {
    id: 'our-outings',
    order: 8,
    roman: 'VIII',
    number: '08',
    title: 'Our Outings',
    supportingLine: 'The Little Adventures.',
    description:
      'The other outings, trips, stops, photographs and memories collected together.',
    accentHex: '#7A2337',
    tintBg: 'rgba(122, 35, 55, 0.08)',
  },
];

export interface BookPhotoAsset {
  id: string;
  url: string;
  alt: string;
  title?: string;
  caption?: string;
  dateLabel?: string;
  location?: string;
  orientation?: 'portrait' | 'landscape' | 'square';
  objectPosition?: string;
}

export interface BookVideoAsset {
  id: string;
  url: string;
  poster?: string;
  title?: string;
  caption?: string;
  dateLabel?: string;
}

export interface OutingStopItem {
  id: string;
  roman: string;
  title: string;
  eventName: string;
  subtitle: string;
  confirmedDate?: string;
}

export type BeginningsPageKind =
  | 'dedication-ex-libris'
  | 'title-frontispiece'
  | 'table-of-contents-1'
  | 'table-of-contents-2'
  | 'ch1-cr-elections'
  | 'ch1-first-glance-film'
  | 'ch2-opening'
  | 'ch2-corridor-film'
  | 'ch3-truth-dare-opener'
  | 'ch3-truth-dare-film'
  | 'ch4-bunny-opener'
  | 'ch4-bunny-gallery'
  | 'ch5-ikea-first-frame'
  | 'ch5-ikea-video'
  | 'ch5-ikea-showroom'
  | 'ch5-ikea-group'
  | 'ch6-sarjapur-opening'
  | 'ch6-sarjapur-film'
  | 'ch6-sarjapur-photo-plate'
  | 'ch6-first-date-opener'
  | 'ch6-diary-craft'
  | 'ch7-outings-opener'
  | 'ch7-closing-colophon';

export type SarjapurStickerTheme = 'moto-pin' | 'rain-arrow' | 'cloud-road' | 'closing-stamp';

export interface BeginningsBookPageData {
  id: string;
  pageNumber: number;
  kind: BeginningsPageKind;
  chapterId?: BeginningsChapterId;
  chapterRoman?: BeginningsChapterRoman;
  chapterTitle?: string;
  headerLabel: string;
  categoryLabel?: string;
  title: string;
  subtitle?: string;
  companionLine?: string;
  routeLabel?: string;
  journeyMetadata?: Array<{ label: string; value: string }>;
  openingQuote?: string;
  closingLine?: string;
  handwrittenCaption?: string;
  featuredFilmTitle?: string;
  youtubeVideoId?: string;
  paragraphs?: string[];
  dateLabel?: string;
  photos?: BookPhotoAsset[];
  /** Full chapter photograph collection for seamless full-screen lightbox browsing */
  galleryPhotos?: BookPhotoAsset[];
  /** Starting slide index inside galleryPhotos for this page's primary photograph */
  photoStartIndex?: number;
  /** Decorative travel-journal sticker theme placed in margins around photographs */
  stickerTheme?: SarjapurStickerTheme;
  videos?: BookVideoAsset[];
  firstGlanceVideoItem?: ChronicleMediaItem;
  corridorVideoItem?: ChronicleMediaItem;
  truthDareVideoItem?: ChronicleMediaItem;
  bunnyVideoItem?: ChronicleMediaItem;
  ikeaVideoItem?: ChronicleMediaItem;
  outingStops?: OutingStopItem[];
  accentHex: string;
}

export interface BuiltBeginningsBook {
  pages: BeginningsBookPageData[];
  chapterStartPageIndex: Record<BeginningsChapterId, number>;
  contentsPageIndex: number;
  contentsContinuationPageIndex: number;
}

export interface BeginningsBookmark {
  pageIndex: number;
  pageId?: string;
  chapterId?: BeginningsChapterId;
  chapterLabel: string;
  pageNumber: number;
  savedAt: number;
}

const BOOKMARK_STORAGE_KEY = 'sonakshi_where_it_all_began_bookmark_v1';

export function isBeginningsChapterId(value: string | null | undefined): value is BeginningsChapterId {
  return Boolean(value && BEGINNINGS_CHAPTERS.some((c) => c.id === value));
}

/**
 * Resolves both current 7-chapter route IDs and legacy 6-chapter IDs
 * so existing links and bookmarks migrate seamlessly with zero broken routes.
 */
export function resolveBeginningsChapterId(
  value: string | null | undefined
): BeginningsChapterId | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  if (
    normalized === 'first-glance' ||
    normalized === 'the-first-glance' ||
    normalized === 'cr-elections'
  ) {
    return 'the-day-of-raised-hands';
  }
  if (normalized === 'our-chatting' || normalized === 'first-hello') {
    return 'the-first-hello';
  }
  if (normalized === 'truth-and-dare' || normalized === 'truth-or-dare') {
    return 'the-game-that-changed-things';
  }
  if (
    normalized === 'sarjapur' ||
    normalized === 'reva-to-sarjapur' ||
    normalized === 'long-way' ||
    normalized === 'the-long-way'
  ) {
    return 'the-night-we-took-the-long-way';
  }
  return isBeginningsChapterId(normalized) ? normalized : null;
}

export function getBeginningsChapterDef(id?: BeginningsChapterId): BeginningsChapterDef | undefined {
  if (!id) return undefined;
  return BEGINNINGS_CHAPTERS.find((c) => c.id === id);
}

export function readBeginningsBookmark(): BeginningsBookmark | null {
  try {
    const raw = window.localStorage.getItem(BOOKMARK_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Omit<BeginningsBookmark, 'chapterId'>> & {
      chapterId?: string;
    };
    if (
      typeof parsed.pageIndex === 'number' &&
      parsed.pageIndex >= 0 &&
      typeof parsed.pageNumber === 'number' &&
      typeof parsed.chapterLabel === 'string'
    ) {
      const resolvedChapter = resolveBeginningsChapterId(parsed.chapterId) ?? undefined;
      const chapterDef = getBeginningsChapterDef(resolvedChapter);
      return {
        pageIndex: parsed.pageIndex,
        pageId: typeof parsed.pageId === 'string' ? parsed.pageId : undefined,
        chapterId: resolvedChapter,
        chapterLabel: chapterDef
          ? `Ch. ${chapterDef.roman} · ${chapterDef.title}`
          : parsed.chapterLabel,
        pageNumber: parsed.pageNumber,
        savedAt: typeof parsed.savedAt === 'number' ? parsed.savedAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Re-aligns a persisted bookmark against the current book's page array so that
 * any restructuring or pagination change automatically preserves reading progress
 * and displays the true recalculated page number.
 */
export function resolveBookmarkPosition(
  bookmark: BeginningsBookmark | null,
  book: BuiltBeginningsBook
): BeginningsBookmark | null {
  if (!bookmark) return null;

  let resolvedIndex = -1;
  if (bookmark.pageId) {
    resolvedIndex = book.pages.findIndex((p) => p.id === bookmark.pageId);
  }
  if (resolvedIndex < 0 && bookmark.chapterId) {
    resolvedIndex = book.chapterStartPageIndex[bookmark.chapterId] ?? -1;
  }
  if (resolvedIndex < 0) {
    resolvedIndex = Math.min(Math.max(0, bookmark.pageIndex), Math.max(0, book.pages.length - 1));
  }

  const targetPage = book.pages[resolvedIndex];
  if (!targetPage) return null;

  const chapterDef = getBeginningsChapterDef(targetPage.chapterId);
  return {
    ...bookmark,
    pageIndex: resolvedIndex,
    pageId: targetPage.id,
    chapterId: targetPage.chapterId,
    chapterLabel: chapterDef
      ? `Ch. ${chapterDef.roman} · ${chapterDef.title}`
      : targetPage.title,
    pageNumber: targetPage.pageNumber,
  };
}

export function saveBeginningsBookmark(bookmark: BeginningsBookmark): void {
  try {
    window.localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(bookmark));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearBeginningsBookmark(): void {
  try {
    window.localStorage.removeItem(BOOKMARK_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function mapMediaToPhotos(items: MediaItem[]): BookPhotoAsset[] {
  return items
    .filter((m) => m.isPublished && m.mediaType === 'image' && isSafeMediaUrl(m.url, false))
    .map((m) => ({
      id: m.id,
      url: m.url,
      alt: m.title || 'Photograph from our archive',
      title: m.title,
      caption: m.caption,
      dateLabel: m.dateLabel,
      location: m.location,
      orientation: m.aspectRatio,
    }));
}

function mapMediaToVideos(items: MediaItem[]): BookVideoAsset[] {
  return items
    .filter((m) => m.isPublished && m.mediaType === 'video' && isSafeMediaUrl(m.url, false))
    .map((m) => ({
      id: m.id,
      url: m.url,
      poster: m.thumbnailUrl && isSafeMediaUrl(m.thumbnailUrl, false) ? m.thumbnailUrl : undefined,
      title: m.title,
      caption: m.caption,
      dateLabel: m.dateLabel,
    }));
}

function toChronicleVideoItem(
  item: MediaItem,
  sectionId: 'sec-01' | 'sec-02',
  fallbackTitle: string
): ChronicleMediaItem {
  return {
    id: item.id,
    mediaType: 'video',
    src: item.url,
    posterSrc:
      item.thumbnailUrl && isSafeMediaUrl(item.thumbnailUrl, false)
        ? item.thumbnailUrl
        : undefined,
    alt: item.title || fallbackTitle,
    title: item.title || fallbackTitle,
    eventName: item.location || fallbackTitle,
    dateLabel: item.dateLabel,
    caption: item.caption,
    role: 'general',
    sectionId,
    sequencePosition: 1,
    width: item.aspectRatio === 'portrait' ? 720 : 1280,
    height: item.aspectRatio === 'portrait' ? 1280 : 720,
    orientation: item.aspectRatio || 'landscape',
  };
}

/**
 * Builds the complete 24-page (12 balanced desktop spreads) luxury hardcover book
 * across the exact 7 chronological chapters from real project stories, artwork,
 * photographs, and optimised video assets. Never assigns a video to the wrong
 * chapter or uses placeholder footage as if it were a finished film.
 */
export function buildBeginningsBook(
  universeProfile: UniverseProfileData | null,
  mediaItems: MediaItem[]
): BuiltBeginningsBook {
  const memTruth = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-truth-dare');
  const memFirstDate = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-first-date');
  const memDiary = universeProfile?.scrapbookMemories.find((m) => m.id === 'mem-diary');

  // Detect any real uploaded Chapter I ("The First Glance") or Chapter II ("The First Hello / Corridor") films
  const publishedVideos = mediaItems.filter(
    (m) => m.isPublished && m.mediaType === 'video' && isSafeMediaUrl(m.url, false)
  );

  const firstGlanceUploadedVideo = publishedVideos.find((m) => {
    const haystack = `${m.subSlot ?? ''} ${m.title ?? ''} ${m.caption ?? ''}`.toLowerCase();
    return (
      m.subSlot === 'first_glance' ||
      /first\s*glance|cr\s*election|raised\s*hands/.test(haystack)
    );
  });

  const firstGlancePhotos = mapMediaToPhotos(
    mediaItems.filter((m) => m.subSlot === 'first_glance')
  );
  const truthPhotos = mapMediaToPhotos(
    mediaItems.filter((m) => m.subSlot === 'truth_or_dare')
  );
  const bunnyItems = mediaItems.filter(
    (m) => m.category === 'bunny_gift' || m.relatedChapter === 'chapter_02'
  );
  const bunnyPhotos = mapMediaToPhotos(bunnyItems);

  const dateAndDiaryItems = mediaItems.filter(
    (m) =>
      m.category === 'first_date' ||
      m.category === 'diary_making' ||
      m.subSlot === 'first_date' ||
      m.subSlot === 'diary_making' ||
      m.subSlot === 'diary_spread' ||
      m.relatedChapter === 'chapter_03'
  );
  const firstDatePhotos = mapMediaToPhotos(dateAndDiaryItems);
  const firstDateVideos = mapMediaToVideos(dateAndDiaryItems);

  // Confirmed 10 September 2026 IKEA assets (preserved untouched, including 1080p/720p video)
  const ikeaFirstFrame = CHRONICLE_CURATED_MEDIA.find((m) => m.role === 'first-frame');
  const ikeaVideo = CHRONICLE_CURATED_MEDIA.find((m) => m.role === 'ikea-video');
  const ikeaShowroom = CHRONICLE_CURATED_MEDIA.filter((m) => m.role === 'ikea-mirror');
  const ikeaGroup = CHRONICLE_CURATED_MEDIA.filter((m) => m.role === 'ikea-group');

  // Real shared photo + any additional published shared photos for Chapter VII (Our Outings)
  const usedUrls = new Set<string>([
    ...CHRONICLE_CURATED_MEDIA.map((m) => m.src),
    ...firstDatePhotos.map((p) => p.url),
    ...bunnyPhotos.map((p) => p.url),
    ...truthPhotos.map((p) => p.url),
    ...firstGlancePhotos.map((p) => p.url),
  ]);

  const extraOutingPhotos = mapMediaToPhotos(
    mediaItems.filter(
      (m) =>
        m.isPublished &&
        m.mediaType === 'image' &&
        (m.category === 'sonakshi_irfan' || m.relatedChapter === 'chapter_01') &&
        !usedUrls.has(m.url)
    )
  );

  const keptSharedPortrait: BookPhotoAsset = {
    id: 'shared-kept-portrait',
    url: '/assets/aistudio/file_00000000fab482079c193bea686c31f5_f184c102.png',
    alt: 'Photograph of Irfan and Sonakshi smiling together',
    title: 'A Moment We Kept',
  };

  // Existing outings already documented in the project's royalChronicle data (no invented places)
  const existingOutings: OutingStopItem[] = (
    ['sec-05', 'sec-06', 'sec-07', 'sec-08'] as const
  ).map((id, idx) => {
    const sec = STORY_SECTIONS[id];
    const romans = ['I', 'II', 'III', 'IV'] as const;
    return {
      id: sec.id,
      roman: romans[idx],
      title: sec.title,
      eventName: sec.eventName,
      subtitle: sec.subtitle,
      confirmedDate: sec.confirmedDate,
    };
  });

  const rawPages: Omit<BeginningsBookPageData, 'pageNumber'>[] = [
    // =========================================================================
    // SPREAD 0 — EX LIBRIS DEDICATION & TITLE FRONTISPIECE (Pages 01–02)
    // =========================================================================
    {
      id: 'dedication-ex-libris',
      kind: 'dedication-ex-libris',
      headerLabel: 'Ex Libris · Volume I',
      title: 'For Sonakshi',
      subtitle: 'So none of the little beginnings are ever forgotten.',
      handwrittenCaption: 'Kept with love, by Irfan.',
      paragraphs: [
        'Eight chapters from the beginning of our story — bound in order, from the morning of the CR elections to every small adventure that followed.',
      ],
      accentHex: '#9A743B',
    },
    {
      id: 'frontispiece',
      kind: 'title-frontispiece',
      headerLabel: 'A Keepsake Edition',
      title: 'WHERE IT ALL BEGAN',
      subtitle: 'A Chronicle of Little Beginnings',
      handwrittenCaption: 'Made with memories, kept with love.',
      paragraphs: ['A story kept by Irfan, for Sonakshi.'],
      accentHex: '#9A743B',
    },

    // =========================================================================
    // SPREAD 1 — TWO-PAGE TABLE OF CONTENTS (Pages 03–04, EXACT 8 CHAPTERS)
    // =========================================================================
    {
      id: 'table-of-contents-1',
      kind: 'table-of-contents-1',
      headerLabel: 'WHERE IT ALL BEGAN',
      title: 'OUR STORY',
      subtitle: 'Eight chapters. One unfolding story.',
      accentHex: '#9A743B',
    },
    {
      id: 'table-of-contents-2',
      kind: 'table-of-contents-2',
      headerLabel: 'OUR STORY · CONTINUED',
      title: 'OUR STORY',
      subtitle: 'Chapters V through VIII',
      accentHex: '#9A743B',
    },

    // =========================================================================
    // SPREAD 2 — CHAPTER I: THE DAY OF RAISED HANDS (Pages 05–06)
    // =========================================================================
    {
      id: 'ch1-cr-elections',
      kind: 'ch1-cr-elections',
      chapterId: 'the-day-of-raised-hands',
      chapterRoman: 'I',
      chapterTitle: 'The Day of Raised Hands',
      headerLabel: 'Chapter I · The Day of Raised Hands',
      categoryLabel: 'THE CR ELECTIONS · JULY 28, 2026',
      title: 'THE DAY OF RAISED HANDS',
      subtitle: 'The CR Elections.',
      dateLabel: 'July 28, 2026',
      openingQuote:
        '“Before a single word was ever spoken, one morning in a classroom changed what I noticed first.”',
      paragraphs: [
        'Standing at the podium during the CR elections, speaking in front of the whole classroom — and looking out across the rows of desks to notice you sitting by the sunlit window.',
        'When the votes were called and hands rose around the room, yours went up too. Everyone else clapped for an election win; I kept the quiet glance walking back to my seat.',
      ],
      handwrittenCaption: 'the very first time I noticed you',
      photos: [
        {
          id: 'ch1-film-still-first-glance',
          url: '/assets/book/chapter1/film_still_first_glance.jpg',
          alt: 'Frame from The First Glance animated film showing Irfan at the classroom podium noticing Sonakshi seated by the sunlit window during CR elections',
          title: 'The First Glance · July 28, 2026',
          dateLabel: 'July 28, 2026',
          orientation: 'landscape',
        },
        ...firstGlancePhotos,
      ],
      accentHex: '#A67C37',
    },
    {
      id: 'ch1-first-glance-film',
      kind: 'ch1-first-glance-film',
      chapterId: 'the-day-of-raised-hands',
      chapterRoman: 'I',
      chapterTitle: 'The Day of Raised Hands',
      headerLabel: 'Chapter I · Featured Film',
      categoryLabel: 'FEATURED FILM · JULY 28, 2026',
      title: 'THE FIRST GLANCE',
      subtitle: 'A classroom, an election speech, the votes, and the victory.',
      dateLabel: 'July 28, 2026',
      featuredFilmTitle: 'THE FIRST GLANCE',
      paragraphs: [
        'Press play with sound — or jump straight to a moment from the morning of the CR elections.',
      ],
      photos: [
        {
          id: 'ch1-film-still-raised-hands',
          url: '/assets/aistudio/first_glance_poster.jpg',
          alt: 'Frame from The First Glance showing Sonakshi raising her hand in the sunlit classroom during the CR election vote',
          title: 'The Day of Raised Hands',
          dateLabel: 'July 28, 2026',
          orientation: 'landscape',
        },
      ],
      firstGlanceVideoItem: firstGlanceUploadedVideo
        ? toChronicleVideoItem(firstGlanceUploadedVideo, 'sec-01', 'THE FIRST GLANCE')
        : {
            id: 'ch1-the-first-glance-film',
            mediaType: 'video',
            src: '/assets/aistudio/first_glance_1080p.mp4',
            videoVariants: {
              hd1080: '/assets/aistudio/first_glance_1080p.mp4',
              sd720: '/assets/aistudio/first_glance_720p.mp4',
              original: '/assets/aistudio/VN20261218_215525__1__b938b949.mp4',
            },
            posterSrc: '/assets/aistudio/first_glance_poster.jpg',
            alt: 'Animated short film The First Glance recreating the July 28, 2026 REVA University CR elections',
            title: 'THE FIRST GLANCE — CR Elections',
            eventName: 'REVA University · CR Elections',
            dateLabel: 'July 28, 2026',
            caption: 'CR Elections · July 28, 2026 — Where it all started.',
            role: 'general',
            sectionId: 'sec-01',
            sequencePosition: 1,
            width: 1920,
            height: 1080,
            orientation: 'landscape',
          },
      accentHex: '#A67C37',
    },

    // =========================================================================
    // SPREAD 3 — CHAPTER II: THE FIRST HELLO (Pages 07–08)
    // =========================================================================
    {
      id: 'ch2-opening',
      kind: 'ch2-opening',
      chapterId: 'the-first-hello',
      chapterRoman: 'II',
      chapterTitle: 'The First Hello',
      headerLabel: 'Chapter II · The First Hello',
      categoryLabel: 'THE DAY WE FINALLY SPOKE',
      title: 'THE FIRST HELLO',
      subtitle: 'A little excuse. A corridor. And our first conversation.',
      paragraphs: [
        "I had noticed you during the CR elections, but we hadn't really spoken yet.",
        'Then came the first period.',
        'When it ended, I decided I wanted to talk to you. So I told everyone I needed to use the restroom. A convenient excuse, really.',
        'And just as I stepped out into the corridor, there you were, walking towards me.',
        'So I gathered myself and said hello.',
      ],
      accentHex: '#7A2337',
    },
    {
      id: 'ch2-corridor-film',
      kind: 'ch2-corridor-film',
      chapterId: 'the-first-hello',
      chapterRoman: 'II',
      chapterTitle: 'The First Hello',
      headerLabel: 'Chapter II · The Film',
      categoryLabel: 'THE FILM',
      title: 'THE FIRST HELLO',
      subtitle: 'The conversation that turned a corridor encounter into a memory.',
      featuredFilmTitle: 'THE FIRST HELLO',
      paragraphs: [
        'One unexpected conversation. A little cricket, a little swimming, a WhatsApp group, and the beginning of something worth remembering.',
      ],
      corridorVideoItem: {
        id: 'ch2-the-first-hello-film',
        mediaType: 'video',
        src: '/assets/aistudio/VN20261223_221647_777bd80d.mp4',
        posterSrc: '/assets/aistudio/the_first_hello_poster.jpg',
        alt: 'The First Hello animated film recreating Irfan and Sonakshi’s first conversation in the REVA University atrium corridor',
        title: 'THE FIRST HELLO',
        eventName: 'REVA University Atrium Corridor',
        caption:
          'One unexpected conversation. A little cricket, a little swimming, a WhatsApp group, and the beginning of something worth remembering.',
        role: 'general',
        sectionId: 'sec-02',
        sequencePosition: 1,
        width: 1920,
        height: 1080,
        orientation: 'landscape',
      },
      accentHex: '#7A2337',
    },

    // =========================================================================
    // SPREAD 6 — CHAPTER III: THE GAME THAT CHANGED THINGS (Pages 13–14)
    // =========================================================================
    {
      id: 'ch3-truth-dare-opener',
      kind: 'ch3-truth-dare-opener',
      chapterId: 'the-game-that-changed-things',
      chapterRoman: 'III',
      chapterTitle: 'The Game That Changed Things',
      headerLabel: 'Chapter III · The Game That Changed Things',
      title: 'The Game That Changed Things',
      subtitle: 'Truth and Dare.',
      handwrittenCaption: memTruth?.handwrittenCaption || 'when it first came out',
      paragraphs: [
        memTruth?.story ||
          'Playing truth or dare with friends when someone asked who I thought was attractive and might actually date — and the honest answer was you.',
        'The game with friends and the moment that quietly led towards our first date.',
      ],
      accentHex: '#9E7334',
    },
    {
      id: 'ch3-truth-dare-film',
      kind: 'ch3-truth-dare-film',
      chapterId: 'the-game-that-changed-things',
      chapterRoman: 'III',
      chapterTitle: 'The Game That Changed Things',
      headerLabel: 'Chapter III · Truth and Dare',
      categoryLabel: 'FEATURED FILM · TRUTH AND DARE',
      title: 'The Moment I Said Your Name',
      subtitle: 'Around friends, when the question came up.',
      featuredFilmTitle: 'TRUTH AND DARE',
      paragraphs: [
        'Press play — or jump straight to the moment the answer finally came out.',
      ],
      photos: truthPhotos,
      truthDareVideoItem: {
        id: 'truth-dare-reveal-video',
        mediaType: 'video',
        src: '/assets/aistudio/truth_dare_video_faststart.mp4',
        posterSrc: '/assets/aistudio/truth_dare_video_poster.jpg',
        alt: 'Truth and Dare video with friends when Irfan answered Sonakshi',
        title: 'Truth & Dare — The Honest Answer',
        eventName: 'Truth and Dare with Friends',
        caption: 'The exact moment the honest answer came out.',
        role: 'general',
        sectionId: 'sec-01',
        sequencePosition: 5,
        width: 478,
        height: 850,
        orientation: 'portrait',
      },
      accentHex: '#9E7334',
    },

    // =========================================================================
    // SPREAD 7 — CHAPTER IV: THE BUNNY GIFT (Pages 15–16)
    // =========================================================================
    {
      id: 'ch4-bunny-opener',
      kind: 'ch4-bunny-opener',
      chapterId: 'the-bunny-gift',
      chapterRoman: 'IV',
      chapterTitle: 'The Bunny Gift',
      headerLabel: 'Chapter IV · A Little Keepsake',
      categoryLabel: 'A LITTLE KEEPSAKE',
      title: 'THE BUNNY GIFT',
      subtitle: 'A little bundle of softness, a memory to keep.',
      paragraphs: [
        'Some gifts are special for reasons that are hard to explain. A little white bunny, with its soft fluffy ears and sweet little face, became one of those things that brings a smile just by looking at it.',
        'Small, adorable, and full of affection — a tiny keepsake that found its place in our story.',
      ],
      photos: [
        {
          id: 'ch4-bunny-keepsake-sticker',
          url: '/images/bunny-gift.png',
          alt: 'Illustration of the little white fluffy bunny keepsake with a pink heart nose and outstretched arms',
          title: 'The Bunny Gift',
          orientation: 'portrait',
        },
      ],
      accentHex: '#A64D68',
    },
    {
      id: 'ch4-bunny-gallery',
      kind: 'ch4-bunny-gallery',
      chapterId: 'the-bunny-gift',
      chapterRoman: 'IV',
      chapterTitle: 'The Bunny Gift',
      headerLabel: 'Chapter IV · A Little Moment',
      categoryLabel: 'A LITTLE MOMENT',
      title: 'THE BUNNY IN MOTION',
      subtitle: 'A tiny keepsake, caught in motion.',
      bunnyVideoItem: {
        id: 'ch4-the-bunny-gift-video',
        mediaType: 'video',
        src: '/assets/aistudio/bunny_gift_720p.mp4',
        videoVariants: {
          sd720: '/assets/aistudio/bunny_gift_720p.mp4',
          hd1080: '/assets/aistudio/bunny_gift_1080p.mp4',
          original: '/assets/aistudio/VN20261223_230731_5db1cc1a.mp4',
        },
        posterSrc: '/assets/aistudio/bunny_gift_poster.jpg',
        alt: 'Original video of the little white bunny gift with its pink heart nose',
        title: 'THE BUNNY IN MOTION',
        eventName: 'The Bunny Gift',
        caption: 'Soft fluffy ears, a sweet little face, and a memory to keep.',
        role: 'general',
        sectionId: 'sec-02',
        sequencePosition: 1,
        width: 720,
        height: 1280,
        orientation: 'portrait',
      },
      accentHex: '#A64D68',
    },

    // =========================================================================
    // SPREADS 8–9 — CHAPTER V: THE IKEA VISIT (Pages 17–20)
    // =========================================================================
    {
      id: 'ch5-ikea-first-frame',
      kind: 'ch5-ikea-first-frame',
      chapterId: 'the-ikea-visit',
      chapterRoman: 'V',
      chapterTitle: 'The IKEA Visit',
      headerLabel: 'Chapter V · The IKEA Visit',
      title: 'The IKEA Visit',
      subtitle: 'September 10, 2026.',
      dateLabel: IKEA_VISIT_DATE_TITLE,
      paragraphs: DEFAULT_FIRST_FRAME_NARRATIVE.split('\n\n'),
      photos: ikeaFirstFrame
        ? [
            {
              id: ikeaFirstFrame.id,
              url: ikeaFirstFrame.src,
              alt: ikeaFirstFrame.alt,
              title: ikeaFirstFrame.title,
              caption: ikeaFirstFrame.caption,
              dateLabel: ikeaFirstFrame.dateLabel,
              location: ikeaFirstFrame.eventName,
              orientation: ikeaFirstFrame.orientation,
            },
          ]
        : [],
      accentHex: '#8C6234',
    },
    {
      id: 'ch5-ikea-video',
      kind: 'ch5-ikea-video',
      chapterId: 'the-ikea-visit',
      chapterRoman: 'V',
      chapterTitle: 'The IKEA Visit',
      headerLabel: 'Chapter V · Moving Frame',
      title: 'Through the Lens — Our First Video',
      subtitle: 'Recorded during our IKEA industrial visit.',
      dateLabel: IKEA_VISIT_DATE_TITLE,
      ikeaVideoItem: ikeaVideo,
      accentHex: '#8C6234',
    },
    {
      id: 'ch5-ikea-showroom',
      kind: 'ch5-ikea-showroom',
      chapterId: 'the-ikea-visit',
      chapterRoman: 'V',
      chapterTitle: 'The IKEA Visit',
      headerLabel: 'Chapter V · Showroom Frames',
      title: 'Wandering Through the Aisles',
      subtitle: 'The IKEA Moments which are my favorite',
      dateLabel: IKEA_VISIT_DATE_TITLE,
      photos: ikeaShowroom.map((m) => ({
        id: m.id,
        url: m.src,
        alt: m.alt,
        title: m.title,
        dateLabel: m.dateLabel,
        location: m.eventName,
        orientation: m.orientation,
      })),
      accentHex: '#8C6234',
    },
    {
      id: 'ch5-ikea-group',
      kind: 'ch5-ikea-group',
      chapterId: 'the-ikea-visit',
      chapterRoman: 'V',
      chapterTitle: 'The IKEA Visit',
      headerLabel: 'Chapter V · Group Frames',
      title: 'The Day Unfolds',
      subtitle: 'Settled on the IKEA showroom sofa with everyone.',
      dateLabel: IKEA_VISIT_DATE_TITLE,
      photos: ikeaGroup.map((m) => ({
        id: m.id,
        url: m.src,
        alt: m.alt,
        title: m.title,
        dateLabel: m.dateLabel,
        location: m.eventName,
        orientation: m.orientation,
      })),
      accentHex: '#8C6234',
    },

    // =========================================================================
    // SPREADS 8–10 — CHAPTER VI: THE NIGHT WE TOOK THE LONG WAY (MULTI-PAGE JOURNAL)
    // =========================================================================
    ...(() => {
      const sarjapurPhotos: BookPhotoAsset[] = [
        {
          id: 'sarjapur-photo-hero',
          url: '/assets/aistudio/memory_photo_2_2.3x3.5in_300dpi_13a67bfb.jpg',
          alt: 'Close-up night photograph from the REVA to Sarjapur journey with a wrapped red rose',
          title: 'The Night We Took the Long Way',
          caption: 'A quiet night moment, kept with a red rose.',
          orientation: 'portrait',
        },
        {
          id: 'sarjapur-photo-road-rose',
          url: '/assets/aistudio/file_00000000f4388211804b73df4aa25346_e94234a6.png',
          alt: 'Night photograph beside the warm-lit street holding the red rose and card',
          title: 'Along the Night Road',
          caption: 'Standing under warm streetlights along the night road.',
          orientation: 'portrait',
        },
        {
          id: 'sarjapur-photo-rose-offer',
          url: '/assets/aistudio/memory_photo_1_2.3x3.5in_300dpi_7ac392d6.jpg',
          alt: 'Photograph of offering the wrapped red rose at night',
          title: 'A Red Rose in the Night Glow',
          caption: 'Offering a wrapped red rose in the evening glow.',
          orientation: 'portrait',
        },
        {
          id: 'sarjapur-photo-roadside',
          url: '/assets/aistudio/IMG-20261017-WA0042_7fecf812.jpg',
          alt: 'Photograph standing together beside the quiet damp roadside',
          title: 'By the Quiet Roadside',
          caption: 'A quiet stop beside the road.',
          orientation: 'portrait',
        },
        {
          id: 'sarjapur-photo-hug',
          url: '/assets/aistudio/Screenshot_2026-10-21-20-08-17-37_92460851df6f172a4592fca41cc2d2e6_4e472f12.jpg',
          alt: 'Candid night photograph smiling together on the street',
          title: 'A Warm Night Frame',
          caption: 'A candid smile from that cold, rainy night.',
          orientation: 'landscape',
        },
      ];

      const galleryRemainder = sarjapurPhotos.slice(1);
      const stickerCycle: SarjapurStickerTheme[] = [
        'moto-pin',
        'rain-arrow',
        'cloud-road',
        'closing-stamp',
      ];

      // Data-driven photo-page builder: gives every detailed/portrait/candid photo
      // its own full-size uncropped presentation page so no photograph is ever cramped
      const dynamicPhotoPages: Omit<BeginningsBookPageData, 'pageNumber'>[] =
        galleryRemainder.map((photo, idx) => {
          const isLast = idx === galleryRemainder.length - 1;
          const plateNumber = idx + 2;
          return {
            id: `ch6-sarjapur-photo-${idx + 1}`,
            kind: 'ch6-sarjapur-photo-plate',
            chapterId: 'the-night-we-took-the-long-way',
            chapterRoman: 'VI',
            chapterTitle: 'The Night We Took the Long Way',
            headerLabel: `Chapter VI · Photograph ${String(plateNumber).padStart(2, '0')} of ${String(sarjapurPhotos.length).padStart(2, '0')}`,
            categoryLabel: isLast ? 'THE LONG WAY HOME' : 'FROM THE JOURNEY',
            title: photo.title || 'From That Night',
            subtitle: photo.caption,
            photos: [photo],
            galleryPhotos: sarjapurPhotos,
            photoStartIndex: idx + 1,
            stickerTheme: isLast ? 'closing-stamp' : stickerCycle[idx % 3],
            accentHex: '#B8843B',
          };
        });

      const chapterPages: Omit<BeginningsBookPageData, 'pageNumber'>[] = [
        // Page One of Chapter VI — The Journey Begins
        {
          id: 'ch6-sarjapur-opening',
          kind: 'ch6-sarjapur-opening',
          chapterId: 'the-night-we-took-the-long-way',
          chapterRoman: 'VI',
          chapterTitle: 'The Night We Took the Long Way',
          headerLabel: 'Chapter VI · A Late-Night Journey',
          categoryLabel: 'A LATE-NIGHT JOURNEY',
          title: 'THE NIGHT WE TOOK THE LONG WAY',
          subtitle: 'REVA TO SARJAPUR',
          companionLine: 'WITH SHAHUL',
          routeLabel: 'REVA → SARJAPUR → REVA',
          journeyMetadata: [
            { label: 'JOURNEY', value: 'APPROX. 45 KM THERE AND BACK' },
            { label: 'CONDITIONS', value: 'COLD WEATHER AND RAIN' },
          ],
          paragraphs: [
            'Some nights turn into stories without us even realising it.',
            'That night, Shahul and I set out from REVA towards Sarjapur. What followed was a long journey through cold weather and rain, travelling nearly 45 kilometres there and back.',
            'The weather was anything but comfortable, but the journey became one of those memories worth keeping.',
            'Not every memorable adventure is about the destination. Sometimes, the journey itself is the story.',
          ],
          photos: [sarjapurPhotos[0]],
          galleryPhotos: sarjapurPhotos,
          photoStartIndex: 0,
          accentHex: '#B8843B',
        },
        // Page Two of Chapter VI — The Journey in Motion + Animated Route Map
        {
          id: 'ch6-sarjapur-film',
          kind: 'ch6-sarjapur-film',
          chapterId: 'the-night-we-took-the-long-way',
          chapterRoman: 'VI',
          chapterTitle: 'The Night We Took the Long Way',
          headerLabel: 'Chapter VI · The Journey in Motion',
          categoryLabel: 'THE JOURNEY IN MOTION',
          title: 'ONE COLD, RAINY NIGHT',
          subtitle: 'The actual journey from REVA to Sarjapur.',
          featuredFilmTitle: 'ONE COLD, RAINY NIGHT',
          youtubeVideoId: 'cmgPu07YQEE',
          galleryPhotos: sarjapurPhotos,
          accentHex: '#B8843B',
        },
        ...dynamicPhotoPages,
      ];

      return chapterPages;
    })(),

    // =========================================================================
    // SPREAD 11 — CHAPTER VII: OUR FIRST DATE (26 OCTOBER INTERACTIVE DIARY)
    // =========================================================================
    {
      id: 'ch6-first-date-opener',
      kind: 'ch6-first-date-opener',
      chapterId: 'our-first-date',
      chapterRoman: 'VII',
      chapterTitle: 'Our First Date',
      headerLabel: 'Chapter VII · Our First Date',
      dateLabel: '26 October',
      title: 'Our Little Adventure ♡',
      subtitle: 'A day that became one of our favourite memories.',
      handwrittenCaption: '26 October · our little adventure ♡',
      paragraphs: [
        memFirstDate?.story ||
          "I still remember making that diary with you on our first date. I helped you cut the leather and showed you how to put it together. It might seem like a small thing, but I genuinely enjoyed that day. We actually got to make something together, and that's what makes it a memory worth keeping.",
      ],
      accentHex: '#7A2337',
    },
    {
      id: 'ch6-diary-craft',
      kind: 'ch6-diary-craft',
      chapterId: 'our-first-date',
      chapterRoman: 'VII',
      chapterTitle: 'Our First Date',
      headerLabel: 'Chapter VII · 26 October Diary',
      dateLabel: '26 October',
      title: 'The Plan & Our Film',
      subtitle: 'Six stops across Bengaluru, one unforgettable loop.',
      handwrittenCaption: 'Some days become memories. This one became ours. ♡',
      featuredFilmTitle: 'OUR FIRST DATE · 26 OCTOBER',
      youtubeVideoId: '36ZxECwLHsM',
      paragraphs: [
        memDiary?.story ||
          'Sitting there cutting the leather and helping you put the pages together was simple, hands-on, and honestly one of my favourite parts of the day.',
      ],
      photos: firstDatePhotos,
      videos: firstDateVideos,
      accentHex: '#7A2337',
    },

    // =========================================================================
    // SPREAD 10 — CHAPTER VIII: OUR OUTINGS & CLOSING COLOPHON (Pages 21–22)
    // =========================================================================
    {
      id: 'ch7-outings-opener',
      kind: 'ch7-outings-opener',
      chapterId: 'our-outings',
      chapterRoman: 'VIII',
      chapterTitle: 'Our Outings',
      headerLabel: 'Chapter VIII · Our Outings',
      title: 'Our Outings',
      subtitle: 'The Little Adventures.',
      paragraphs: [
        'The other outings, trips, stops, photographs and memories collected together along the way.',
      ],
      photos: [keptSharedPortrait, ...extraOutingPhotos.slice(0, 2)],
      outingStops: existingOutings,
      accentHex: '#7A2337',
    },
    {
      id: 'ch7-closing-colophon',
      kind: 'ch7-closing-colophon',
      chapterId: 'our-outings',
      chapterRoman: 'VIII',
      chapterTitle: 'Our Outings',
      headerLabel: 'Colophon · Where It All Began',
      title: 'Still Unfolding',
      handwrittenCaption: 'Made with memories, kept with love.',
      paragraphs: [
        'Eight chapters from the beginning of our story — kept between burgundy covers so none of the small moments are ever forgotten.',
      ],
      photos: extraOutingPhotos.slice(2, 4),
      accentHex: '#7A2337',
    },
  ];

  // Automatic page numbering calculated from actual content sequence
  const pages: BeginningsBookPageData[] = rawPages.map((p, idx) => ({
    ...p,
    pageNumber: idx + 1,
  }));

  const chapterStartPageIndex = {} as Record<BeginningsChapterId, number>;
  for (const ch of BEGINNINGS_CHAPTERS) {
    const foundIdx = pages.findIndex((p) => p.chapterId === ch.id);
    chapterStartPageIndex[ch.id] = foundIdx >= 0 ? foundIdx : 2;
  }

  const contentsPageIndex = pages.findIndex((p) => p.kind === 'table-of-contents-1');
  const contentsContinuationPageIndex = pages.findIndex((p) => p.kind === 'table-of-contents-2');

  return {
    pages,
    chapterStartPageIndex,
    contentsPageIndex: contentsPageIndex >= 0 ? contentsPageIndex : 2,
    contentsContinuationPageIndex:
      contentsContinuationPageIndex >= 0 ? contentsContinuationPageIndex : 3,
  };
}
