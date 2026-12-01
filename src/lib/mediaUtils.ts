import type { MediaCategory, RelatedChapter } from '../types/archive';

/**
 * Security & media utilities for safe URL validation, category metadata, and client-side compression.
 */
export function isSafeMediaUrl(url: string, allowEmpty = false): boolean {
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (
    trimmed.startsWith('/api/media/') ||
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('/assets/aistudio/')
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getSafeImageAttributes(url: string) {
  return {
    src: isSafeMediaUrl(url) ? url : '',
    referrerPolicy: 'no-referrer' as const,
    loading: 'lazy' as const,
    decoding: 'async' as const,
  };
}

export const MEDIA_CATEGORY_OPTIONS: Array<{
  value: MediaCategory;
  label: string;
  defaultChapter: RelatedChapter;
  defaultMediaType: 'image' | 'video';
}> = [
  {
    value: 'sonakshi_portraits',
    label: 'Sonakshi portraits',
    defaultChapter: 'chapter_07',
    defaultMediaType: 'image',
  },
  {
    value: 'sonakshi_candid',
    label: 'Sonakshi candid photographs',
    defaultChapter: 'chapter_05',
    defaultMediaType: 'image',
  },
  {
    value: 'sonakshi_irfan',
    label: 'Photos of Sonakshi and Irfan',
    defaultChapter: 'chapter_01',
    defaultMediaType: 'image',
  },
  {
    value: 'bunny_gift',
    label: 'Bunny gift memories',
    defaultChapter: 'chapter_02',
    defaultMediaType: 'image',
  },
  {
    value: 'first_date',
    label: 'First-date photographs',
    defaultChapter: 'chapter_03',
    defaultMediaType: 'image',
  },
  {
    value: 'diary_making',
    label: 'Diary-making photographs',
    defaultChapter: 'chapter_03',
    defaultMediaType: 'image',
  },
  {
    value: 'cricket_photos',
    label: 'Cricket photographs',
    defaultChapter: 'chapter_04',
    defaultMediaType: 'image',
  },
  {
    value: 'cricket_videos',
    label: 'Cricket videos',
    defaultChapter: 'chapter_04',
    defaultMediaType: 'video',
  },
  {
    value: 'ash_photos',
    label: 'Cat Ash photographs',
    defaultChapter: 'chapter_05',
    defaultMediaType: 'image',
  },
  {
    value: 'friends_photos',
    label: 'Friends’ photographs',
    defaultChapter: 'chapter_06',
    defaultMediaType: 'image',
  },
  {
    value: 'friends_videos',
    label: 'Friends’ video wishes',
    defaultChapter: 'chapter_06',
    defaultMediaType: 'video',
  },
  {
    value: 'birthday_montage',
    label: 'Final birthday montage',
    defaultChapter: 'chapter_07',
    defaultMediaType: 'image',
  },
];

export const CHAPTER_OPTIONS: Array<{ value: RelatedChapter; label: string }> = [
  { value: 'chapter_01', label: '01 · That Six-Hour Conversation' },
  { value: 'chapter_02', label: '02 · The First Gift I Got You' },
  { value: 'chapter_03', label: '03 · Our First Date and That Diary' },
  { value: 'chapter_04', label: '04 · The Cricket Side of You' },
  { value: 'chapter_05', label: '05 · Things I Remember About You' },
  { value: 'chapter_06', label: '06 · Messages From Your People' },
  { value: 'chapter_07', label: "07 · It's Your Day, Sonakshi" },
  { value: 'people', label: "Friends & Family Individual Pages" },
];

export const SUB_SLOT_SUGGESTIONS: Record<RelatedChapter, Array<{ value: string; label: string }>> = {
  chapter_01: [
    { value: 'night_hero', label: 'Main Photo (Six-Hour Night)' },
    { value: 'six_hours', label: 'Additional Night Photos' },
  ],
  chapter_02: [
    { value: 'bunny_hero', label: 'Main Bunny Photo' },
    { value: 'bunny_gallery', label: 'Extra Bunny Photos / Clips' },
  ],
  chapter_03: [
    { value: 'first_date', label: 'First Date Photos & Clips' },
    { value: 'diary_making', label: 'Making the Leather Diary' },
    { value: 'diary_spread', label: 'More Photos From That Day' },
  ],
  chapter_04: [
    { value: 'cricket_hero', label: 'Main Cricket Portrait' },
    { value: 'cricket_action', label: 'Match & Practice Photos' },
    { value: 'cricket_video', label: 'Cricket Videos' },
  ],
  chapter_05: [
    { value: 'camera', label: 'Camera Poses & Pouts' },
    { value: 'kunafa', label: 'Kunafa Outing' },
    { value: 'ash', label: 'Ash (Your Cat)' },
    { value: 'cricket_switch', label: 'Playful vs Match Focus' },
    { value: 'three_colours', label: 'Your Three Colours' },
    { value: 'favourites', label: 'Little Favourites' },
  ],
  chapter_06: [
    { value: 'sky_gallery', label: 'Group Photos With Friends' },
    { value: 'sky_videos', label: 'Friends Video Wishes' },
  ],
  chapter_07: [
    { value: 'dec6_hero', label: 'Cover Portrait' },
    { value: 'montage', label: 'Birthday Photo Montage' },
    { value: 'montage_film', label: 'Birthday Video Montage' },
  ],
  people: [{ value: 'person_gallery', label: 'Contributor Photo / Memory' }],
};

/**
 * Compresses an image File client-side into WebP dimensions & returns both preview URL and Blob
 * ready for Firebase Storage upload.
 */
export async function compressImageToBlob(
  file: File,
  maxDimension = 1920,
  quality = 0.85
): Promise<{
  blob: Blob;
  previewUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
  mimeType: string;
}> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    bitmap.close();
    throw new Error('Canvas 2D context unavailable');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error('Failed to encode compressed image'));
      },
      'image/webp',
      quality
    );
  });

  return {
    blob,
    previewUrl: URL.createObjectURL(blob),
    originalBytes: file.size,
    compressedBytes: blob.size,
    width,
    height,
    mimeType: blob.type || 'image/webp',
  };
}

export async function compressImagePreview(
  file: File,
  maxDimension = 1920,
  quality = 0.84
) {
  return compressImageToBlob(file, maxDimension, quality);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
