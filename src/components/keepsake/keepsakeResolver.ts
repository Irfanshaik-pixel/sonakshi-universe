import type { KeepsakeMark } from '../../context/KeepsakeContext';
import type { BirthdayWish, ContributorEntry } from '../../types/archive';
import { BEGINNINGS_CHAPTERS } from '../../data/beginningsBook';
import {
  CHAPTERS_DIRECTORY,
  getContributorPath,
  getContributorSlug,
} from '../../data/chaptersCatalog';
import { PRIMARY_STORY_SECTIONS } from '../../data/storySections';
import {
  DEVELOPED_BIRTHDAY_CHARACTERS,
  resolveCharacterLetter,
} from '../birthday/birthdayRegistry';
import type { LetterParagraphSpec } from '../birthday/birthdayTypes';

export interface ResolvedMemoryMeta {
  memoryId: string;
  title: string;
  subtitle: string;
  contextLabel: string;
  to: string;
}

export interface SavedFavouriteChapter {
  memoryId: string;
  title: string;
  subtitle: string;
  contextLabel: string;
  to: string;
  note?: string;
  updatedAt: number;
}

export interface SavedPersonalNote {
  memoryId: string;
  contextTitle: string;
  contextSubtitle: string;
  contextLabel: string;
  to: string;
  note: string;
  starred: boolean;
  updatedAt: number;
}

export interface SavedBirthdayWishItem {
  id: string;
  authorName: string;
  relationship: string;
  title: string;
  body: string;
  birthdayWish: string;
  sharedMemory: string;
  optionalSurprise: string;
  to: string;
}

export interface SavedBirthdayLetterItem {
  id: string;
  orderNumber: number;
  name: string;
  title: string;
  subtitle: string;
  relationship: string;
  attributionLabel: string;
  paragraphs: LetterParagraphSpec[];
  corridorRoute: string;
  personRoute: string;
}

export type PrintSectionKey =
  | 'favouriteChapters'
  | 'personalNotes'
  | 'birthdayWishes'
  | 'birthdayLetters';

export type PrintSectionSelection = Record<PrintSectionKey, boolean>;

export const DEFAULT_PRINT_SECTIONS: PrintSectionSelection = {
  favouriteChapters: true,
  personalNotes: true,
  birthdayWishes: true,
  birthdayLetters: true,
};

export interface ResolvedKeepsakeCollection {
  favouriteChapters: SavedFavouriteChapter[];
  personalNotes: SavedPersonalNote[];
  birthdayWishes: SavedBirthdayWishItem[];
  birthdayLetters: SavedBirthdayLetterItem[];
  hasAnySavedMarks: boolean;
  hasAnyPrintContent: boolean;
}

export function hasSelectedPrintContent(
  collection: ResolvedKeepsakeCollection,
  selection: PrintSectionSelection
): boolean {
  return (
    (selection.favouriteChapters && collection.favouriteChapters.length > 0) ||
    (selection.personalNotes && collection.personalNotes.length > 0) ||
    (selection.birthdayWishes && collection.birthdayWishes.length > 0) ||
    (selection.birthdayLetters && collection.birthdayLetters.length > 0)
  );
}

export function filterPrintableCollection(
  collection: ResolvedKeepsakeCollection,
  selection: PrintSectionSelection
): ResolvedKeepsakeCollection {
  const favouriteChapters = selection.favouriteChapters ? collection.favouriteChapters : [];
  const personalNotes = selection.personalNotes ? collection.personalNotes : [];
  const birthdayWishes = selection.birthdayWishes ? collection.birthdayWishes : [];
  const birthdayLetters = selection.birthdayLetters ? collection.birthdayLetters : [];
  const hasAnyPrintContent =
    favouriteChapters.length > 0 ||
    personalNotes.length > 0 ||
    birthdayWishes.length > 0 ||
    birthdayLetters.length > 0;
  return {
    favouriteChapters,
    personalNotes,
    birthdayWishes,
    birthdayLetters,
    hasAnySavedMarks: favouriteChapters.length > 0 || personalNotes.length > 0,
    hasAnyPrintContent,
  };
}

function formatFallbackMemoryTitle(rawId: string): string {
  const cleaned = rawId.replace(/^[a-z]+:/i, '').replace(/[-_]+/g, ' ').trim();
  if (!cleaned) return 'Saved Page';
  return cleaned.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function resolveMemoryMetadata(
  memoryId: string,
  contributors: ContributorEntry[]
): ResolvedMemoryMeta {
  const normalized = memoryId.trim().toLowerCase();

  if (normalized.startsWith('book:')) {
    const chapterId = normalized.slice('book:'.length);
    const chapter = BEGINNINGS_CHAPTERS.find((ch) => ch.id === chapterId);
    if (chapter) {
      return {
        memoryId,
        title: `Chapter ${chapter.roman} · ${chapter.title}`,
        subtitle: chapter.supportingLine,
        contextLabel: 'How It Started · Story Book',
        to: `/how-it-started?chapter=${chapter.id}`,
      };
    }
  }

  if (normalized.startsWith('person:')) {
    const personKey = normalized.slice('person:'.length);
    const contributor = contributors.find(
      (c) =>
        c.id.toLowerCase() === personKey ||
        c.id.toLowerCase() === `contributor-${personKey}` ||
        getContributorSlug(c) === personKey
    );

    if (contributor) {
      return {
        memoryId,
        title: `${contributor.name}'s Page`,
        subtitle: contributor.relationship
          ? `${contributor.starLabel} · ${contributor.relationship}`
          : contributor.starLabel,
        contextLabel: 'Messages From Your People',
        to: getContributorPath(contributor),
      };
    }

    const character = DEVELOPED_BIRTHDAY_CHARACTERS.find(
      (charSpec) =>
        charSpec.contributorId.toLowerCase() === personKey ||
        charSpec.id.toLowerCase() === personKey
    );

    if (character) {
      return {
        memoryId,
        title: `${character.name}'s Page`,
        subtitle: character.letterTitle,
        contextLabel: 'Messages From Your People',
        to: `/people/${character.id}`,
      };
    }
  }

  if (
    normalized === 'six-hour-conversation' ||
    normalized === 'chapter:six-hour-conversation'
  ) {
    return {
      memoryId,
      title: 'That Six-Hour Conversation',
      subtitle: 'Midnight until morning',
      contextLabel: 'How It Started · Memory 02',
      to: '/how-it-started/six-hour-conversation',
    };
  }

  const chapterByKeyOrSlug = CHAPTERS_DIRECTORY.find(
    (ch) =>
      ch.key.toLowerCase() === normalized ||
      ch.slug.toLowerCase() === normalized ||
      `chapter:${ch.slug}` === normalized ||
      `chapter:${ch.key}` === normalized
  );
  if (chapterByKeyOrSlug) {
    return {
      memoryId,
      title: chapterByKeyOrSlug.title,
      subtitle: chapterByKeyOrSlug.subtitle,
      contextLabel: `Chapter ${chapterByKeyOrSlug.number}`,
      to: chapterByKeyOrSlug.path,
    };
  }

  for (const section of PRIMARY_STORY_SECTIONS) {
    const mem = section.memories.find((m) => m.id.toLowerCase() === normalized);
    if (mem) {
      return {
        memoryId,
        title: mem.title,
        subtitle: mem.subtitle,
        contextLabel: section.title,
        to: mem.path,
      };
    }
  }

  return {
    memoryId,
    title: formatFallbackMemoryTitle(memoryId),
    subtitle: 'Saved memory page',
    contextLabel: 'Saved Keepsake',
    to: '/chapters',
  };
}

export function resolveKeepsakeCollection({
  marks,
  contributors,
  wishes,
}: {
  marks: Record<string, KeepsakeMark>;
  contributors: ContributorEntry[];
  wishes: BirthdayWish[];
}): ResolvedKeepsakeCollection {
  const dedupedMarksById = new Map<string, KeepsakeMark>();
  for (const [key, rawMark] of Object.entries(marks)) {
    if (!rawMark || typeof rawMark !== 'object') continue;
    const normalizedId = (rawMark.memoryId || key).trim().toLowerCase();
    if (!normalizedId) continue;

    const existing = dedupedMarksById.get(normalizedId);
    if (!existing || (rawMark.updatedAt || 0) >= (existing.updatedAt || 0)) {
      dedupedMarksById.set(normalizedId, {
        ...rawMark,
        memoryId: normalizedId,
        starred: Boolean(rawMark.starred),
        note: typeof rawMark.note === 'string' ? rawMark.note : '',
        updatedAt: typeof rawMark.updatedAt === 'number' ? rawMark.updatedAt : 0,
      });
    }
  }
  const allMarks = Array.from(dedupedMarksById.values());

  const favouriteChapters: SavedFavouriteChapter[] = allMarks
    .filter((mark) => Boolean(mark.starred))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0) || a.memoryId.localeCompare(b.memoryId))
    .map((mark) => {
      const meta = resolveMemoryMetadata(mark.memoryId, contributors);
      const trimmedNote = mark.note?.trim();
      return {
        memoryId: mark.memoryId,
        title: meta.title,
        subtitle: meta.subtitle,
        contextLabel: meta.contextLabel,
        to: meta.to,
        note: trimmedNote || undefined,
        updatedAt: mark.updatedAt || 0,
      };
    });

  const personalNotes: SavedPersonalNote[] = allMarks
    .filter((mark) => Boolean(mark.note && mark.note.trim().length > 0))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0) || a.memoryId.localeCompare(b.memoryId))
    .map((mark) => {
      const meta = resolveMemoryMetadata(mark.memoryId, contributors);
      return {
        memoryId: mark.memoryId,
        contextTitle: meta.title,
        contextSubtitle: meta.subtitle,
        contextLabel: meta.contextLabel,
        to: meta.to,
        note: mark.note.trim(),
        starred: Boolean(mark.starred),
        updatedAt: mark.updatedAt || 0,
      };
    });

  const seenWishIds = new Set<string>();
  const seenWishSignatures = new Set<string>();
  const birthdayWishes: SavedBirthdayWishItem[] = [];

  for (const wish of wishes) {
    if (!wish || wish.status === 'rejected') continue;
    const body = wish.body?.trim() || '';
    const birthdayWish = wish.birthdayWish?.trim() || '';
    const sharedMemory = wish.sharedMemory?.trim() || '';
    const optionalSurprise = wish.optionalSurprise?.trim() || '';
    if (!body && !birthdayWish && !sharedMemory && !optionalSurprise) continue;

    const wishId = (wish.id || '').trim();
    if (wishId && seenWishIds.has(wishId)) continue;

    const authorName = wish.authorName?.trim() || 'A Friend';
    const relationship = wish.relationship?.trim() || '';
    const title = wish.title?.trim() || '';
    const signature = [authorName, relationship, title, body, birthdayWish, sharedMemory, optionalSurprise]
      .map((s) => s.toLowerCase())
      .join('|');
    if (seenWishSignatures.has(signature)) continue;

    if (wishId) seenWishIds.add(wishId);
    seenWishSignatures.add(signature);

    const matchedContributor = wish.contributorId
      ? contributors.find((c) => c.id === wish.contributorId)
      : undefined;

    birthdayWishes.push({
      id: wishId || `wish-sig-${birthdayWishes.length + 1}`,
      authorName,
      relationship,
      title,
      body,
      birthdayWish,
      sharedMemory,
      optionalSurprise,
      to: matchedContributor
        ? getContributorPath(matchedContributor)
        : '/chapters/the-people-who-know-you',
    });
  }

  const seenLetterIds = new Set<string>();
  const birthdayLetters: SavedBirthdayLetterItem[] = [];
  for (const character of DEVELOPED_BIRTHDAY_CHARACTERS) {
    if (seenLetterIds.has(character.id)) continue;
    const resolved = resolveCharacterLetter(character, contributors, wishes);
    if (!resolved.hasAuthenticContent) continue;
    seenLetterIds.add(character.id);
    birthdayLetters.push({
      id: character.id,
      orderNumber: character.orderNumber,
      name: character.name,
      title: resolved.title,
      subtitle: resolved.subtitle,
      relationship: resolved.relationship,
      attributionLabel: resolved.attributionLabel,
      paragraphs: resolved.paragraphs,
      corridorRoute: '/things-we-hold-dear#birthday-corridor',
      personRoute: resolved.contributorSlugPath,
    });
  }
  birthdayLetters.sort((a, b) => a.orderNumber - b.orderNumber);

  const hasAnySavedMarks = favouriteChapters.length > 0 || personalNotes.length > 0;
  const hasAnyPrintContent =
    favouriteChapters.length > 0 ||
    personalNotes.length > 0 ||
    birthdayWishes.length > 0 ||
    birthdayLetters.length > 0;

  return {
    favouriteChapters,
    personalNotes,
    birthdayWishes,
    birthdayLetters,
    hasAnySavedMarks,
    hasAnyPrintContent,
  };
}
