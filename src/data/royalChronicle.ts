import type { MediaItem } from '../types/archive';
import { isSafeMediaUrl } from '../lib/mediaUtils';

export type MediaOrientation = 'landscape' | 'portrait' | 'square';
export type ChronicleMediaType = 'image' | 'video';

export type StorySectionId =
  | 'sec-01'
  | 'sec-02'
  | 'sec-03'
  | 'sec-04'
  | 'sec-05'
  | 'sec-06'
  | 'sec-07'
  | 'sec-08';

export type ChronicleSectionId = 'opening' | StorySectionId | 'closing';

export type ChronicleSectionMotif =
  | 'first-glance'
  | 'first-conversation'
  | 'bunny-gift'
  | 'ikea-frame'
  | 'freshers-day'
  | 'iskcon-peace'
  | 'movie-mall'
  | 'dandiya-night';

export type ChronicleMediaRole =
  | 'first-frame'
  | 'ikea-video'
  | 'ikea-mirror'
  | 'ikea-group'
  | 'general';

export interface ChronicleVideoVariants {
  hd1080: string;
  sd720: string;
  original: string;
}

export interface ChronicleMediaItem {
  id: string;
  mediaType: ChronicleMediaType;
  src: string;
  videoVariants?: ChronicleVideoVariants;
  posterSrc?: string;
  alt: string;
  title?: string;
  eventName?: string;
  dateLabel?: string;
  caption?: string;
  annotation?: string;
  role?: ChronicleMediaRole;
  sectionId: StorySectionId;
  sequencePosition: number;
  width: number;
  height: number;
  orientation: MediaOrientation;
}

export interface ChronicleMediaOverride {
  sectionId?: StorySectionId;
  sequencePosition?: number;
  caption?: string;
  annotation?: string;
  eventName?: string;
  dateLabel?: string;
}

export interface StorySectionDefinition {
  id: StorySectionId;
  order: number;
  romanNumeral: string;
  title: string;
  eventName: string;
  subtitle: string;
  confirmedDate?: string;
  motif: ChronicleSectionMotif;
  accentHex: string;
  accentSoftBg: string;
  borderTint: string;
  ornamentLabel: string;
}

export interface ChronicleSectionOverride {
  title?: string;
  eventName?: string;
  subtitle?: string;
  dateLabel?: string;
  narrative?: string;
  caption?: string;
  hiddenNote?: string;
  timelineEntry?: string;
}

export interface ResolvedStorySection extends StorySectionDefinition {
  displayDate?: string;
  narrative: string;
  caption: string;
  hiddenNote: string;
  timelineEntry: string;
}

export interface ChronicleTocEntry {
  section: ResolvedStorySection;
  startPageIndex: number;
  firstMemoryPageIndex: number;
  endPageIndex: number;
  pageRangeLabel: string;
  mediaCount: number;
}

export type ChroniclePageTemplate =
  | 'title-frontispiece'
  | 'table-of-contents'
  | 'section-opening'
  | 'section-memory-canvas'
  | 'first-frame-feature'
  | 'ikea-video-lens'
  | 'ikea-little-moments'
  | 'ikea-day-unfolds'
  | 'video-feature'
  | 'royal-portrait'
  | 'cinematic-landscape'
  | 'botanical-spread'
  | 'vintage-collage'
  | 'chronological-sequence'
  | 'closing-seal';

export interface ChronicleHiddenNote {
  label: string;
  text: string;
}

export interface ChroniclePage {
  id: string;
  sectionId: ChronicleSectionId;
  storySectionId?: StorySectionId;
  pageNumber: number;
  romanNumeral: string;
  folioBadge?: string;
  tocTitle: string;
  sectionLabel: string;
  sectionSubtitle?: string;
  template: ChroniclePageTemplate;
  media: ChronicleMediaItem[];
  ornamentKind: 'peony' | 'carnation' | 'ranunculus' | 'crest' | 'wax-seal' | 'vine';
  motif?: ChronicleSectionMotif;
  accentHex?: string;
}

// =============================================================================
// CHAPTER 1 IDENTITY — WHERE IT ALL BEGAN
// =============================================================================

export const CHRONICLE_BOOK_TITLE = 'WHERE IT ALL BEGAN';
export const CHRONICLE_BOOK_SUBTITLE = 'A CHRONICLE OF LITTLE BEGINNINGS';
export const CHRONICLE_SUPPORTING_LINE = 'Eight moments. One unfolding story.';

export const IKEA_VISIT_DATE = '10 SEPTEMBER 2026';
export const IKEA_VISIT_DATE_TITLE = '10 September 2026';

/**
 * Exact user-supplied narrative for the 10 September 2026 IKEA first photograph.
 * Preserved verbatim inside Section IV (Our First Frame) only.
 */
export const DEFAULT_FIRST_FRAME_NARRATIVE = [
  'There are photographs we take without thinking much about them. And then there are photographs that quietly become the beginning of something worth remembering.',
  '10 September 2026.',
  'Our IKEA industrial visit. Two REVA students, dressed in our college uniforms, sitting together for what would become the first photograph we ever took together.',
  'Look at that little victory sign. And look at us, probably not knowing that this ordinary photograph would one day deserve a whole page of its own.',
  'Nothing grand. No special arrangement. Just one little moment, captured.',
  'But this was our first frame, and I wanted to make sure it never got lost among all the others.',
  'Oka chinna memory… but one I wanted to keep.',
].join('\n\n');

export const DEFAULT_CLOSING_MESSAGE_PLACEHOLDER =
  'A quiet colophon reserved for your closing note — click "Write personal note" whenever you wish to inscribe it.';

// =============================================================================
// THE EIGHT CHRONOLOGICAL CHAPTER SECTIONS (EXACT ORDER, NO FABRICATED CONTENT)
// =============================================================================

export const STORY_SECTION_ORDER: StorySectionId[] = [
  'sec-01',
  'sec-02',
  'sec-03',
  'sec-04',
  'sec-05',
  'sec-06',
  'sec-07',
  'sec-08',
];

export const STORY_SECTIONS: Record<StorySectionId, StorySectionDefinition> = {
  'sec-01': {
    id: 'sec-01',
    order: 1,
    romanNumeral: 'I',
    title: 'THE FIRST GLANCE',
    eventName: 'CR Elections',
    subtitle: 'The first time I saw you.',
    motif: 'first-glance',
    accentHex: '#A67C37',
    accentSoftBg: 'rgba(166, 124, 55, 0.08)',
    borderTint: 'rgba(166, 124, 55, 0.36)',
    ornamentLabel: 'Golden Star Motif',
  },
  'sec-02': {
    id: 'sec-02',
    order: 2,
    romanNumeral: 'II',
    title: 'A CONVERSATION BEGINS',
    eventName: 'First conversation',
    subtitle: 'The first time I spoke to you.',
    motif: 'first-conversation',
    accentHex: '#7A2337',
    accentSoftBg: 'rgba(122, 35, 55, 0.07)',
    borderTint: 'rgba(122, 35, 55, 0.34)',
    ornamentLabel: 'Letter & Quill Motif',
  },
  'sec-03': {
    id: 'sec-03',
    order: 3,
    romanNumeral: 'III',
    title: 'A LITTLE SOMETHING FOR YOU',
    eventName: 'The Bunny Gift',
    subtitle: 'A small handmade memory.',
    motif: 'bunny-gift',
    accentHex: '#9E4D62',
    accentSoftBg: 'rgba(158, 77, 98, 0.08)',
    borderTint: 'rgba(158, 77, 98, 0.35)',
    ornamentLabel: 'Bunny & Ribbon Motif',
  },
  'sec-04': {
    id: 'sec-04',
    order: 4,
    romanNumeral: 'IV',
    title: 'OUR FIRST FRAME',
    eventName: 'IKEA Industrial Visit',
    subtitle: 'Our first photograph and first video together.',
    confirmedDate: IKEA_VISIT_DATE_TITLE,
    motif: 'ikea-frame',
    accentHex: '#8C6234',
    accentSoftBg: 'rgba(140, 98, 52, 0.08)',
    borderTint: 'rgba(140, 98, 52, 0.38)',
    ornamentLabel: 'Vintage Camera & Frame Motif',
  },
  'sec-05': {
    id: 'sec-05',
    order: 5,
    romanNumeral: 'V',
    title: 'A NEW CHAPTER TOGETHER',
    eventName: 'Freshers Day',
    subtitle: 'A new university memory.',
    motif: 'freshers-day',
    accentHex: '#6B3459',
    accentSoftBg: 'rgba(107, 52, 89, 0.08)',
    borderTint: 'rgba(107, 52, 89, 0.34)',
    ornamentLabel: 'Floral & University Crest Motif',
  },
  'sec-06': {
    id: 'sec-06',
    order: 6,
    romanNumeral: 'VI',
    title: 'A MOMENT OF PEACE',
    eventName: 'ISKCON Temple Visit',
    subtitle: 'A day to remember.',
    motif: 'iskcon-peace',
    accentHex: '#9E6932',
    accentSoftBg: 'rgba(158, 105, 50, 0.08)',
    borderTint: 'rgba(158, 105, 50, 0.36)',
    ornamentLabel: 'Lotus & Devotional Ornament',
  },
  'sec-07': {
    id: 'sec-07',
    order: 7,
    romanNumeral: 'VII',
    title: 'AN UNEXPECTED ADVENTURE',
    eventName: 'Paradise Movie and Mall of Asia group outing',
    subtitle: 'A day out with the group.',
    motif: 'movie-mall',
    accentHex: '#4E3B5D',
    accentSoftBg: 'rgba(78, 59, 93, 0.08)',
    borderTint: 'rgba(78, 59, 93, 0.34)',
    ornamentLabel: 'Vintage Cinema Ticket & Film Motif',
  },
  'sec-08': {
    id: 'sec-08',
    order: 8,
    romanNumeral: 'VIII',
    title: 'UNDER A THOUSAND COLOURS',
    eventName: 'Dandiya Night Celebrations',
    subtitle: 'A colourful evening to remember.',
    motif: 'dandiya-night',
    accentHex: '#942838',
    accentSoftBg: 'rgba(148, 40, 56, 0.08)',
    borderTint: 'rgba(148, 40, 56, 0.36)',
    ornamentLabel: 'Festive Mandala & Dandiya Motif',
  },
};

export const ASSIGNABLE_MEDIA_SECTIONS: StorySectionId[] = STORY_SECTION_ORDER;

/**
 * Real user-supplied Chapter 1 media manifest.
 * Section IV (IKEA Industrial Visit · 10 September 2026) retains all confirmed
 * photographs and the hardware-optimised 1080p/720p video (original untouched).
 * Sections I–III and V–VIII remain clean placeholders awaiting real uploads.
 */
export const CHRONICLE_CURATED_MEDIA: ChronicleMediaItem[] = [
  {
    id: 'ikea-first-frame-photo',
    mediaType: 'image',
    src: '/assets/aistudio/IMG-20260910-WA0246_bb83b94b.jpg',
    alt: 'Irfan and Sonakshi in REVA college uniforms during the 10 September 2026 IKEA industrial visit — the first photograph ever taken together',
    title: 'THE FIRST FRAME',
    eventName: 'IKEA Industrial Visit',
    dateLabel: IKEA_VISIT_DATE_TITLE,
    caption: 'The first photograph we ever took together.',
    annotation: 'Two REVA students in uniform · 10 September 2026',
    role: 'first-frame',
    sectionId: 'sec-04',
    sequencePosition: 10,
    width: 960,
    height: 1280,
    orientation: 'portrait',
  },
  {
    id: 'ikea-first-video',
    mediaType: 'video',
    src: '/assets/aistudio/ikea_first_video_1080p.mp4',
    videoVariants: {
      hd1080: '/assets/aistudio/ikea_first_video_1080p.mp4',
      sd720: '/assets/aistudio/ikea_first_video_720p.mp4',
      original:
        '/assets/aistudio/dji_export_20260910_185306_1789046586230_editor_ae1bd766.mp4',
    },
    posterSrc: '/assets/aistudio/ikea_first_video_poster.jpg',
    alt: 'First video recorded together at IKEA during the 10 September 2026 industrial visit',
    title: 'Through the Lens — Our First Video',
    eventName: 'IKEA Industrial Visit',
    dateLabel: IKEA_VISIT_DATE_TITLE,
    caption: 'The first video we took together during our IKEA industrial visit.',
    role: 'ikea-video',
    sectionId: 'sec-04',
    sequencePosition: 20,
    width: 1080,
    height: 1920,
    orientation: 'portrait',
  },
  {
    id: 'ikea-mirror-01',
    mediaType: 'image',
    src: '/assets/aistudio/IMG-20260910-WA0167_88dec119.jpg',
    alt: 'IKEA industrial visit showroom mirror photograph I in REVA college uniforms',
    title: 'IKEA Showroom · Frame I',
    eventName: 'IKEA Industrial Visit',
    dateLabel: IKEA_VISIT_DATE_TITLE,
    role: 'ikea-mirror',
    sectionId: 'sec-04',
    sequencePosition: 30,
    width: 3024,
    height: 4032,
    orientation: 'portrait',
  },
  {
    id: 'ikea-mirror-02',
    mediaType: 'image',
    src: '/assets/aistudio/IMG-20260910-WA0228_e4d00bf8.jpg',
    alt: 'IKEA industrial visit showroom mirror photograph II in REVA college uniforms',
    title: 'IKEA Showroom · Frame II',
    eventName: 'IKEA Industrial Visit',
    dateLabel: IKEA_VISIT_DATE_TITLE,
    role: 'ikea-mirror',
    sectionId: 'sec-04',
    sequencePosition: 40,
    width: 3024,
    height: 4032,
    orientation: 'portrait',
  },
  {
    id: 'ikea-sofa-01',
    mediaType: 'image',
    src: '/assets/aistudio/IMG_0145_a712b7c5.jpg',
    alt: 'IKEA industrial visit group photograph I in REVA college uniforms',
    title: 'IKEA Visit · Group Frame I',
    eventName: 'IKEA Industrial Visit',
    dateLabel: IKEA_VISIT_DATE_TITLE,
    role: 'ikea-group',
    sectionId: 'sec-04',
    sequencePosition: 50,
    width: 4032,
    height: 2268,
    orientation: 'landscape',
  },
  {
    id: 'ikea-sofa-02',
    mediaType: 'image',
    src: '/assets/aistudio/IMG_0147_10f1908b.jpg',
    alt: 'IKEA industrial visit group photograph II in REVA college uniforms',
    title: 'IKEA Visit · Group Frame II',
    eventName: 'IKEA Industrial Visit',
    dateLabel: IKEA_VISIT_DATE_TITLE,
    role: 'ikea-group',
    sectionId: 'sec-04',
    sequencePosition: 60,
    width: 4032,
    height: 2268,
    orientation: 'landscape',
  },
];

// =============================================================================
// STORAGE KEYS (SCOPED TO CHAPTER 1 CHRONICLE ONLY)
// =============================================================================

const BOOKMARKS_KEY = 'sonakshi_chronicle_bookmarks_v2';
const MEDIA_OVERRIDES_KEY = 'sonakshi_chronicle_media_overrides_v3';
const SECTION_OVERRIDES_KEY = 'sonakshi_chronicle_section_overrides_v1';
const VISITED_SECTIONS_KEY = 'sonakshi_chronicle_visited_sections_v1';
const CLOSING_NOTE_KEY = 'sonakshi_chronicle_closing_note_v1';
const FIRST_FRAME_NARRATIVE_KEY = 'sonakshi_chronicle_first_frame_narrative_v1';

export function isStorySectionId(value: unknown): value is StorySectionId {
  return typeof value === 'string' && STORY_SECTION_ORDER.includes(value as StorySectionId);
}

export function toRomanNumeral(num: number): string {
  const map: Array<[number, string]> = [
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.max(1, Math.floor(num));
  let result = '';
  for (const [val, sym] of map) {
    while (n >= val) {
      result += sym;
      n -= val;
    }
  }
  return result;
}

export function resolveStorySections(
  overrides: Record<string, ChronicleSectionOverride> = {}
): Record<StorySectionId, ResolvedStorySection> {
  const resolved = {} as Record<StorySectionId, ResolvedStorySection>;
  for (const id of STORY_SECTION_ORDER) {
    const base = STORY_SECTIONS[id];
    const ov = overrides[id] ?? {};
    const customDate = ov.dateLabel !== undefined ? ov.dateLabel.trim() : undefined;
    resolved[id] = {
      ...base,
      title: ov.title && ov.title.trim().length > 0 ? ov.title.trim() : base.title,
      eventName:
        ov.eventName && ov.eventName.trim().length > 0 ? ov.eventName.trim() : base.eventName,
      subtitle: ov.subtitle && ov.subtitle.trim().length > 0 ? ov.subtitle.trim() : base.subtitle,
      displayDate:
        customDate !== undefined
          ? customDate.length > 0
            ? customDate
            : undefined
          : base.confirmedDate,
      narrative: ov.narrative ?? '',
      caption: ov.caption ?? '',
      hiddenNote: ov.hiddenNote ?? '',
      timelineEntry: ov.timelineEntry ?? '',
    };
  }
  return resolved;
}

function inferStorySectionForArchiveItem(item: MediaItem): StorySectionId {
  const haystack = `${item.title || ''} ${item.location || ''} ${item.subSlot || ''} ${item.caption || ''}`.toLowerCase();
  if (/cr\s*election|first\s*glance/.test(haystack)) return 'sec-01';
  if (/first\s*conv|spoke/.test(haystack)) return 'sec-02';
  if (/bunny|handmade\s*gift/.test(haystack)) return 'sec-03';
  if (/ikea|industrial\s*visit/.test(haystack)) return 'sec-04';
  if (/fresher/.test(haystack)) return 'sec-05';
  if (/iskcon|temple/.test(haystack)) return 'sec-06';
  if (/paradise|mall\s*of\s*asia|movie/.test(haystack)) return 'sec-07';
  if (/dandiya|garba/.test(haystack)) return 'sec-08';
  return 'sec-04';
}

export function collectChronicleMedia(
  mediaItems: MediaItem[],
  overrides: Record<string, ChronicleMediaOverride> = {}
): ChronicleMediaItem[] {
  const base: ChronicleMediaItem[] = CHRONICLE_CURATED_MEDIA.map((item) => ({ ...item }));
  const seenUrls = new Set(base.map((m) => m.src));

  let autoSequence = 200;
  for (const item of mediaItems) {
    if (
      item.isPublished &&
      (item.mediaType === 'image' || item.mediaType === 'video') &&
      item.relatedChapter === 'chapter_01' &&
      isSafeMediaUrl(item.url, false) &&
      !seenUrls.has(item.url)
    ) {
      seenUrls.add(item.url);
      const orientation: MediaOrientation =
        item.aspectRatio === 'portrait'
          ? 'portrait'
          : item.aspectRatio === 'square'
            ? 'square'
            : 'landscape';

      base.push({
        id: item.id,
        mediaType: item.mediaType,
        src: item.url,
        posterSrc:
          item.thumbnailUrl && isSafeMediaUrl(item.thumbnailUrl, false)
            ? item.thumbnailUrl
            : undefined,
        alt: item.title || (item.mediaType === 'video' ? 'Shared video' : 'Shared photograph'),
        title: item.title || undefined,
        eventName: item.location || undefined,
        dateLabel: item.dateLabel || undefined,
        caption: item.caption || undefined,
        role: 'general',
        sectionId: inferStorySectionForArchiveItem(item),
        sequencePosition: autoSequence,
        width: orientation === 'portrait' ? 1080 : orientation === 'square' ? 1200 : 1440,
        height: orientation === 'portrait' ? 1350 : orientation === 'square' ? 1200 : 1080,
        orientation,
      });
      autoSequence += 10;
    }
  }

  return base
    .map((item) => {
      const ov = overrides[item.id];
      if (!ov) return item;
      return {
        ...item,
        sectionId: isStorySectionId(ov.sectionId) ? ov.sectionId : item.sectionId,
        sequencePosition:
          typeof ov.sequencePosition === 'number' ? ov.sequencePosition : item.sequencePosition,
        caption: ov.caption !== undefined ? ov.caption : item.caption,
        annotation: ov.annotation !== undefined ? ov.annotation : item.annotation,
        eventName: ov.eventName !== undefined ? ov.eventName : item.eventName,
        dateLabel: ov.dateLabel !== undefined ? ov.dateLabel : item.dateLabel,
      };
    })
    .sort((a, b) => a.sequencePosition - b.sequencePosition);
}

function appendAdaptiveMediaPages(
  target: Omit<ChroniclePage, 'pageNumber' | 'romanNumeral'>[],
  section: ResolvedStorySection,
  items: ChronicleMediaItem[],
  startOffset: number
): void {
  const ornaments: ChroniclePage['ornamentKind'][] = ['peony', 'carnation', 'ranunculus', 'vine'];

  let cursor = 0;
  let blockIdx = startOffset;

  while (cursor < items.length) {
    const current = items[cursor];

    if (current.mediaType === 'video') {
      target.push({
        id: `folio-${section.id}-vid-${current.id}`,
        sectionId: section.id,
        storySectionId: section.id,
        folioBadge: `Section ${section.romanNumeral} · Moving Frame`,
        tocTitle: current.title || `${section.title} — Video`,
        sectionLabel: `${section.romanNumeral}. ${section.title}`,
        sectionSubtitle: section.eventName,
        template: 'video-feature',
        media: [current],
        ornamentKind: ornaments[blockIdx % ornaments.length],
        motif: section.motif,
        accentHex: section.accentHex,
      });
      cursor += 1;
      blockIdx += 1;
      continue;
    }

    const nextPhotoRun: ChronicleMediaItem[] = [];
    let scan = cursor;
    while (scan < items.length && items[scan].mediaType === 'image' && nextPhotoRun.length < 4) {
      nextPhotoRun.push(items[scan]);
      scan += 1;
    }

    const runLen = nextPhotoRun.length;
    if (runLen === 4 && blockIdx % 3 === 2) {
      target.push({
        id: `folio-${section.id}-collage-${blockIdx}`,
        sectionId: section.id,
        storySectionId: section.id,
        folioBadge: `Section ${section.romanNumeral} · Archival Collage`,
        tocTitle: `${section.title} — Collage`,
        sectionLabel: `${section.romanNumeral}. ${section.title}`,
        sectionSubtitle: section.eventName,
        template: 'vintage-collage',
        media: nextPhotoRun,
        ornamentKind: ornaments[blockIdx % ornaments.length],
        motif: section.motif,
        accentHex: section.accentHex,
      });
      cursor += 4;
    } else if (runLen >= 2 && blockIdx % 2 === 1) {
      const pair = nextPhotoRun.slice(0, 2);
      const useTimeline = pair.some((p) => Boolean(p.dateLabel || p.eventName));
      target.push({
        id: `folio-${section.id}-pair-${blockIdx}`,
        sectionId: section.id,
        storySectionId: section.id,
        folioBadge: `Section ${section.romanNumeral} · Paired Frames`,
        tocTitle: pair[0].title || `${section.title} — Paired Frames`,
        sectionLabel: `${section.romanNumeral}. ${section.title}`,
        sectionSubtitle: section.eventName,
        template: useTimeline ? 'chronological-sequence' : 'botanical-spread',
        media: pair,
        ornamentKind: ornaments[blockIdx % ornaments.length],
        motif: section.motif,
        accentHex: section.accentHex,
      });
      cursor += 2;
    } else {
      target.push({
        id: `folio-${section.id}-single-${current.id}`,
        sectionId: section.id,
        storySectionId: section.id,
        folioBadge: `Section ${section.romanNumeral} · Memory Plate`,
        tocTitle: current.title || section.title,
        sectionLabel: `${section.romanNumeral}. ${section.title}`,
        sectionSubtitle: section.eventName,
        template: current.orientation === 'portrait' ? 'royal-portrait' : 'cinematic-landscape',
        media: [current],
        ornamentKind: ornaments[blockIdx % ornaments.length],
        motif: section.motif,
        accentHex: section.accentHex,
      });
      cursor += 1;
    }

    blockIdx += 1;
  }
}

function buildPagesForStorySection(
  section: ResolvedStorySection,
  items: ChronicleMediaItem[]
): Omit<ChroniclePage, 'pageNumber' | 'romanNumeral'>[] {
  const out: Omit<ChroniclePage, 'pageNumber' | 'romanNumeral'>[] = [];

  // 1. Dedicated Section Opening Page (always present for all 8 sections)
  out.push({
    id: `folio-${section.id}-opening`,
    sectionId: section.id,
    storySectionId: section.id,
    folioBadge: `Section ${section.romanNumeral} · Opening Leaf`,
    tocTitle: `${section.romanNumeral}. ${section.title}`,
    sectionLabel: `${section.romanNumeral}. ${section.title}`,
    sectionSubtitle: section.eventName,
    template: 'section-opening',
    media: items,
    ornamentKind: 'crest',
    motif: section.motif,
    accentHex: section.accentHex,
  });

  // 2. Section IV (IKEA Industrial Visit · 10 September 2026) preserves verified photos & optimised video
  if (section.id === 'sec-04' && items.length > 0) {
    const usedIds = new Set<string>();

    const firstFramePhoto =
      items.find((m) => m.role === 'first-frame' || m.id === 'ikea-first-frame-photo') ??
      items.find((m) => m.mediaType === 'image');
    if (firstFramePhoto) {
      usedIds.add(firstFramePhoto.id);
      out.push({
        id: 'folio-first-frame',
        sectionId: 'sec-04',
        storySectionId: 'sec-04',
        folioBadge: 'Section IV · Folio I · First Frame',
        tocTitle: 'THE FIRST FRAME (10 Sept 2026)',
        sectionLabel: `${section.romanNumeral}. ${section.title}`,
        sectionSubtitle: section.displayDate
          ? `${section.eventName} · ${section.displayDate}`
          : section.eventName,
        template: 'first-frame-feature',
        media: [firstFramePhoto],
        ornamentKind: 'peony',
        motif: section.motif,
        accentHex: section.accentHex,
      });
    }

    const ikeaVideo =
      items.find((m) => m.role === 'ikea-video' && !usedIds.has(m.id)) ??
      items.find((m) => m.mediaType === 'video' && !usedIds.has(m.id));
    if (ikeaVideo) {
      usedIds.add(ikeaVideo.id);
      out.push({
        id: 'folio-ikea-through-the-lens',
        sectionId: 'sec-04',
        storySectionId: 'sec-04',
        folioBadge: 'Section IV · Folio II · Through the Lens',
        tocTitle: 'THROUGH THE LENS (IKEA Video)',
        sectionLabel: `${section.romanNumeral}. ${section.title}`,
        sectionSubtitle: section.displayDate
          ? `${section.eventName} · ${section.displayDate}`
          : section.eventName,
        template: 'ikea-video-lens',
        media: [ikeaVideo],
        ornamentKind: 'crest',
        motif: section.motif,
        accentHex: section.accentHex,
      });
    }

    const mirrorPhotos = items.filter((m) => m.role === 'ikea-mirror' && !usedIds.has(m.id));
    if (mirrorPhotos.length > 0) {
      mirrorPhotos.forEach((m) => usedIds.add(m.id));
      out.push({
        id: 'folio-ikea-little-moments',
        sectionId: 'sec-04',
        storySectionId: 'sec-04',
        folioBadge: 'Section IV · Folio III · Showroom Frames',
        tocTitle: 'IKEA SHOWROOM FRAMES',
        sectionLabel: `${section.romanNumeral}. ${section.title}`,
        sectionSubtitle: section.eventName,
        template: 'ikea-little-moments',
        media: mirrorPhotos,
        ornamentKind: 'peony',
        motif: section.motif,
        accentHex: section.accentHex,
      });
    }

    const groupPhotos = items.filter((m) => m.role === 'ikea-group' && !usedIds.has(m.id));
    if (groupPhotos.length > 0) {
      groupPhotos.forEach((m) => usedIds.add(m.id));
      out.push({
        id: 'folio-ikea-day-unfolds',
        sectionId: 'sec-04',
        storySectionId: 'sec-04',
        folioBadge: 'Section IV · Folio IV · Group Frames',
        tocTitle: 'IKEA GROUP FRAMES',
        sectionLabel: `${section.romanNumeral}. ${section.title}`,
        sectionSubtitle: section.eventName,
        template: 'ikea-day-unfolds',
        media: groupPhotos,
        ornamentKind: 'carnation',
        motif: section.motif,
        accentHex: section.accentHex,
      });
    }

    const remainingIkea = items.filter((m) => !usedIds.has(m.id));
    if (remainingIkea.length > 0) {
      appendAdaptiveMediaPages(out, section, remainingIkea, 2);
    }

    // Dedicated editable narrative & hidden-note canvas leaf for Section IV
    out.push({
      id: `folio-${section.id}-memory-canvas`,
      sectionId: section.id,
      storySectionId: section.id,
      folioBadge: `Section ${section.romanNumeral} · Memory Notes`,
      tocTitle: `${section.title} — Memory Notes`,
      sectionLabel: `${section.romanNumeral}. ${section.title}`,
      sectionSubtitle: section.eventName,
      template: 'section-memory-canvas',
      media: items,
      ornamentKind: 'peony',
      motif: section.motif,
      accentHex: section.accentHex,
    });

    return out;
  }

  // 3. All other sections: adaptive uploaded media spreads (if added later) + reserved Memory Canvas
  if (items.length > 0) {
    appendAdaptiveMediaPages(out, section, items, 0);
  }

  out.push({
    id: `folio-${section.id}-memory-canvas`,
    sectionId: section.id,
    storySectionId: section.id,
    folioBadge: `Section ${section.romanNumeral} · Memory Folio`,
    tocTitle: `${section.title} — Memory Folio`,
    sectionLabel: `${section.romanNumeral}. ${section.title}`,
    sectionSubtitle: section.eventName,
    template: 'section-memory-canvas',
    media: items,
    ornamentKind: 'peony',
    motif: section.motif,
    accentHex: section.accentHex,
  });

  return out;
}

export interface BuiltChronicleBook {
  pages: ChroniclePage[];
  sections: Record<StorySectionId, ResolvedStorySection>;
  tocEntries: ChronicleTocEntry[];
  contentsPageIndex: number;
  closingPageIndex: number;
  sectionStartPageIndex: Record<StorySectionId, number>;
  sectionFirstMemoryPageIndex: Record<StorySectionId, number>;
}

export function buildChronicleBook(
  media: ChronicleMediaItem[],
  sectionOverrides: Record<string, ChronicleSectionOverride> = {}
): BuiltChronicleBook {
  const sections = resolveStorySections(sectionOverrides);
  const rawPages: Omit<ChroniclePage, 'pageNumber' | 'romanNumeral'>[] = [];

  // Page 1 — Chronicle Frontispiece (WHERE IT ALL BEGAN)
  rawPages.push({
    id: 'folio-frontispiece',
    sectionId: 'opening',
    folioBadge: 'Frontispiece',
    tocTitle: CHRONICLE_BOOK_TITLE,
    sectionLabel: CHRONICLE_BOOK_TITLE,
    sectionSubtitle: CHRONICLE_BOOK_SUBTITLE,
    template: 'title-frontispiece',
    media: [],
    ornamentKind: 'crest',
  });

  // Page 2 — Interactive Eight-Section Table of Contents
  rawPages.push({
    id: 'folio-contents',
    sectionId: 'opening',
    folioBadge: 'Table of Contents',
    tocTitle: 'Index of Eight Beginnings',
    sectionLabel: 'Table of Contents',
    sectionSubtitle: CHRONICLE_SUPPORTING_LINE,
    template: 'table-of-contents',
    media: [],
    ornamentKind: 'peony',
  });

  // Pages 3..N — Exactly Eight Chronological Sections in Order
  for (const secId of STORY_SECTION_ORDER) {
    const sec = sections[secId];
    const secMedia = media.filter((m) => m.sectionId === secId);
    rawPages.push(...buildPagesForStorySection(sec, secMedia));
  }

  // Final Page — Royal Closing Colophon & Wax Seal
  rawPages.push({
    id: 'folio-closing-seal',
    sectionId: 'closing',
    folioBadge: 'Colophon',
    tocTitle: 'Closing Seal',
    sectionLabel: 'Closing Seal',
    sectionSubtitle: CHRONICLE_BOOK_TITLE,
    template: 'closing-seal',
    media: [],
    ornamentKind: 'wax-seal',
  });

  const pages: ChroniclePage[] = rawPages.map((page, index) => ({
    ...page,
    pageNumber: index + 1,
    romanNumeral: toRomanNumeral(index + 1),
  }));

  const tocEntries: ChronicleTocEntry[] = [];
  const sectionStartPageIndex = {} as Record<StorySectionId, number>;
  const sectionFirstMemoryPageIndex = {} as Record<StorySectionId, number>;

  for (const secId of STORY_SECTION_ORDER) {
    const indices = pages
      .map((p, i) => (p.sectionId === secId ? i : -1))
      .filter((i) => i >= 0);

    const startIdx = indices[0] ?? 2;
    const endIdx = indices[indices.length - 1] ?? startIdx;
    const firstMemoryIdx = indices[1] ?? startIdx;

    sectionStartPageIndex[secId] = startIdx;
    sectionFirstMemoryPageIndex[secId] = firstMemoryIdx;

    const pageRangeLabel =
      startIdx === endIdx ? `p. ${startIdx + 1}` : `pp. ${startIdx + 1}–${endIdx + 1}`;

    tocEntries.push({
      section: sections[secId],
      startPageIndex: startIdx,
      firstMemoryPageIndex: firstMemoryIdx,
      endPageIndex: endIdx,
      pageRangeLabel,
      mediaCount: media.filter((m) => m.sectionId === secId).length,
    });
  }

  return {
    pages,
    sections,
    tocEntries,
    contentsPageIndex: 1,
    closingPageIndex: pages.length - 1,
    sectionStartPageIndex,
    sectionFirstMemoryPageIndex,
  };
}

// =============================================================================
// LOCAL PERSISTENCE HELPERS (BOOKMARKS, VISITED SECTIONS, EDITABLE METADATA)
// =============================================================================

export function readChronicleBookmarks(): string[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleChronicleBookmark(pageId: string): string[] {
  const existing = readChronicleBookmarks();
  const next = existing.includes(pageId)
    ? existing.filter((id) => id !== pageId)
    : [...existing, pageId];
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function readVisitedSections(): StorySectionId[] {
  try {
    const raw = window.localStorage.getItem(VISITED_SECTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isStorySectionId) : [];
  } catch {
    return [];
  }
}

export function markChronicleSectionVisited(sectionId: StorySectionId): StorySectionId[] {
  const existing = readVisitedSections();
  if (existing.includes(sectionId)) return existing;
  const next = [...existing, sectionId];
  try {
    window.localStorage.setItem(VISITED_SECTIONS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function readSectionOverrides(): Record<string, ChronicleSectionOverride> {
  try {
    const raw = window.localStorage.getItem(SECTION_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, ChronicleSectionOverride>)
      : {};
  } catch {
    return {};
  }
}

export function saveSectionOverrides(
  overrides: Record<string, ChronicleSectionOverride>
): Record<string, ChronicleSectionOverride> {
  try {
    window.localStorage.setItem(SECTION_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota errors
  }
  return overrides;
}

export function readMediaOverrides(): Record<string, ChronicleMediaOverride> {
  try {
    const raw = window.localStorage.getItem(MEDIA_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, ChronicleMediaOverride>)
      : {};
  } catch {
    return {};
  }
}

export function saveMediaOverrides(
  overrides: Record<string, ChronicleMediaOverride>
): Record<string, ChronicleMediaOverride> {
  try {
    window.localStorage.setItem(MEDIA_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota errors
  }
  return overrides;
}

export function readFirstFrameNarrative(): string {
  try {
    const raw = window.localStorage.getItem(FIRST_FRAME_NARRATIVE_KEY);
    return typeof raw === 'string' && raw.trim().length > 0 ? raw : DEFAULT_FIRST_FRAME_NARRATIVE;
  } catch {
    return DEFAULT_FIRST_FRAME_NARRATIVE;
  }
}

export function saveFirstFrameNarrative(text: string): void {
  try {
    window.localStorage.setItem(FIRST_FRAME_NARRATIVE_KEY, text);
  } catch {
    // Ignore storage quota errors
  }
}

export function readClosingNote(): string {
  try {
    const raw = window.localStorage.getItem(CLOSING_NOTE_KEY);
    return typeof raw === 'string' ? raw : '';
  } catch {
    return '';
  }
}

export function saveClosingNote(note: string): void {
  try {
    window.localStorage.setItem(CLOSING_NOTE_KEY, note);
  } catch {
    // Ignore storage quota errors
  }
}
