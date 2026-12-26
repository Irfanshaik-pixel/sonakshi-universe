// =============================================================================
// DEDICATED BIRTHDAY MEDIA MANIFEST — THINGS WE HOLD DEAR
// Isolated exclusively for Sonakshi's Birthday Celebration page.
// Do NOT import or mix media from other sections of the website here.
// =============================================================================

export const BIRTHDAY_YOUTUBE_URL = 'https://youtu.be/BDaIBoCCeSQ';

export const BIRTHDAY_VIDEO_CONFIG = {
  url: BIRTHDAY_YOUTUBE_URL,
  title: 'A Little Film About You',
  subtitle: 'Some memories deserve more than a photograph.',
} as const;

export interface ParsedYouTubeVideoValid {
  status: 'valid';
  rawUrl: string;
  videoId: string;
  isShorts: boolean;
  aspectRatio: '16 / 9' | '9 / 16';
  embedUrl: string;
  watchUrl: string;
  posterUrls: string[];
}

export interface ParsedYouTubeVideoEmpty {
  status: 'empty';
  rawUrl: string;
}

export interface ParsedYouTubeVideoInvalid {
  status: 'invalid';
  rawUrl: string;
  reason: string;
}

export type ParsedYouTubeVideo =
  | ParsedYouTubeVideoValid
  | ParsedYouTubeVideoEmpty
  | ParsedYouTubeVideoInvalid;

const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts and validates a YouTube video ID from standard watch URLs,
 * youtu.be short links, Shorts URLs, and embed URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): {
  videoId: string | null;
  isShorts: boolean;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) return { videoId: null, isShorts: false };

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { videoId: null, isShorts: false };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { videoId: null, isShorts: false };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const segments = parsed.pathname.split('/').filter(Boolean);

  let candidate: string | null = null;
  let isShorts = false;

  if (host === 'youtu.be') {
    candidate = segments[0] ?? null;
  } else if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    if (segments[0] === 'watch') {
      candidate = parsed.searchParams.get('v');
    } else if (segments[0] === 'shorts' && segments[1]) {
      candidate = segments[1];
      isShorts = true;
    } else if ((segments[0] === 'embed' || segments[0] === 'live') && segments[1]) {
      candidate = segments[1];
    }
  }

  if (!candidate || !YOUTUBE_VIDEO_ID_PATTERN.test(candidate)) {
    return { videoId: null, isShorts: false };
  }

  return { videoId: candidate, isShorts };
}

/**
 * Builds a validated privacy-enhanced YouTube embed configuration from a supplied URL.
 */
export function resolveBirthdayYouTubeVideo(
  rawUrl: string = BIRTHDAY_VIDEO_CONFIG.url
): ParsedYouTubeVideo {
  const trimmed = (rawUrl ?? '').trim();
  if (!trimmed) {
    return { status: 'empty', rawUrl: '' };
  }

  const { videoId, isShorts } = extractYouTubeVideoId(trimmed);
  if (!videoId) {
    return {
      status: 'invalid',
      rawUrl: trimmed,
      reason: 'The configured birthday video link is not a valid YouTube URL.',
    };
  }

  const embedParams = new URLSearchParams({
    autoplay: '1',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    iv_load_policy: '3',
  });

  return {
    status: 'valid',
    rawUrl: trimmed,
    videoId,
    isShorts,
    aspectRatio: isShorts ? '9 / 16' : '16 / 9',
    embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?${embedParams.toString()}`,
    watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
    posterUrls: [
      `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    ],
  };
}

// =============================================================================
// EXCLUSIVE BIRTHDAY PHOTO COLLECTION
// Contains ONLY the photographs uploaded specifically for Sonakshi's birthday.
// To add more birthday photographs later, simply append { id, src } entries here.
// =============================================================================

export interface BirthdayPhotoEntry {
  id: string;
  src: string;
  alt: string;
  /** Optional natural pixel dimensions to prevent layout shift before load */
  width?: number;
  height?: number;
  /** Optional user-supplied caption (never auto-invented) */
  caption?: string;
}

export const birthdayPhotoCollection: BirthdayPhotoEntry[] = [
  {
    id: 'birthday-photo-01',
    src: '/assets/aistudio/IMG-20261204-WA0031_e4f30aa6.jpg',
    alt: 'Birthday photograph 1 of 15',
    width: 1280,
    height: 960,
  },
  {
    id: 'birthday-photo-02',
    src: '/assets/aistudio/IMG-20261204-WA0040_1bf95363.jpg',
    alt: 'Birthday photograph 2 of 15',
    width: 720,
    height: 1280,
  },
  {
    id: 'birthday-photo-03',
    src: '/assets/aistudio/IMG-20261204-WA0132_16bdae69.jpg',
    alt: 'Birthday photograph 3 of 15',
    width: 1280,
    height: 960,
  },
  {
    id: 'birthday-photo-04',
    src: '/assets/aistudio/IMG-20261204-WA0133_45015134.jpg',
    alt: 'Birthday photograph 4 of 15',
    width: 1280,
    height: 960,
  },
  {
    id: 'birthday-photo-05',
    src: '/assets/aistudio/IMG-20261204-WA0135_4cc67c55.jpg',
    alt: 'Birthday photograph 5 of 15',
    width: 1280,
    height: 960,
  },
  {
    id: 'birthday-photo-06',
    src: '/assets/aistudio/IMG-20261204-WA0172_5f1bef3d.jpg',
    alt: 'Birthday photograph 6 of 15',
    width: 720,
    height: 1280,
  },
  {
    id: 'birthday-photo-07',
    src: '/assets/aistudio/IMG-20261204-WA0146_e77cea5a.jpg',
    alt: 'Birthday photograph 7 of 15',
    width: 4032,
    height: 3024,
  },
  {
    id: 'birthday-photo-08',
    src: '/assets/aistudio/IMG-20261204-WA0148_72052d7b.jpg',
    alt: 'Birthday photograph 8 of 15',
    width: 4032,
    height: 3024,
  },
  {
    id: 'birthday-photo-09',
    src: '/assets/aistudio/IMG-20261204-WA0150_5ddd6f7c.jpg',
    alt: 'Birthday photograph 9 of 15',
    width: 4032,
    height: 3024,
  },
  {
    id: 'birthday-photo-10',
    src: '/assets/aistudio/IMG20261204173411_8a8a3424.jpg',
    alt: 'Birthday photograph 10 of 15',
    width: 4096,
    height: 1840,
  },
  {
    id: 'birthday-photo-11',
    src: '/assets/aistudio/IMG20261204183108_cbef83ad.jpg',
    alt: 'Birthday photograph 11 of 15',
    width: 4608,
    height: 2080,
  },
  {
    id: 'birthday-photo-12',
    src: '/assets/aistudio/IMG20261204173443_add5d5e0.jpg',
    alt: 'Birthday photograph 12 of 15',
    width: 3840,
    height: 2160,
  },
  {
    id: 'birthday-photo-13',
    src: '/assets/aistudio/IMG20261204173538_4329e0f2.jpg',
    alt: 'Birthday photograph 13 of 15',
    width: 3840,
    height: 2160,
  },
  {
    id: 'birthday-photo-14',
    src: '/assets/aistudio/IMG20261204173349_a75cd76b.jpg',
    alt: 'Birthday photograph 14 of 15',
    width: 4096,
    height: 1840,
  },
  {
    id: 'birthday-photo-15',
    src: '/assets/aistudio/IMG20261204173441_0ebcbab6.jpg',
    alt: 'Birthday photograph 15 of 15',
    width: 3840,
    height: 2160,
  },
];
