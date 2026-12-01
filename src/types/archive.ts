export type VisitorStatus = 'pending' | 'approved' | 'revoked';
export type VisitorRole = 'contributor' | 'recipient';

export interface VisitorAccess {
  uid: string;
  displayName: string;
  email: string;
  relationship: string;
  role: VisitorRole;
  status: VisitorStatus;
  inviteCodeUsed: string;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface InvitePass {
  code: string;
  label: string;
  active: boolean;
  createdBy: string;
  createdAt: unknown;
}

export type WishStatus = 'pending' | 'approved' | 'rejected';
export type WishMessageType = 'letter' | 'video';

export interface BirthdayWish {
  id: string;
  authorUid: string;
  authorName: string;
  relationship: string;
  messageType: WishMessageType;
  title: string;
  body: string;
  birthdayWish: string;
  sharedMemory: string;
  optionalSurprise: string;
  photoUrls: string[];
  photoCaptions: string[];
  videoUrl: string;
  thumbnailUrl: string;
  contributorId: string;
  status: WishStatus;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface ContributorEntry {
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
  createdBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MediaCategory =
  | 'sonakshi_portraits'
  | 'sonakshi_candid'
  | 'sonakshi_irfan'
  | 'cricket_photos'
  | 'cricket_videos'
  | 'bunny_gift'
  | 'first_date'
  | 'diary_making'
  | 'ash_photos'
  | 'friends_photos'
  | 'friends_videos'
  | 'birthday_montage';

export type RelatedChapter =
  | 'chapter_01'
  | 'chapter_02'
  | 'chapter_03'
  | 'chapter_04'
  | 'chapter_05'
  | 'chapter_06'
  | 'chapter_07'
  | 'people';

export type MediaType = 'image' | 'video';
export type MediaAspectRatio = 'landscape' | 'portrait' | 'square';

export interface MediaItem {
  id: string;
  title: string;
  caption: string;
  category: MediaCategory;
  relatedChapter: RelatedChapter;
  subSlot: string;
  mediaType: MediaType;
  url: string;
  thumbnailUrl: string;
  aspectRatio: MediaAspectRatio;
  dateLabel: string;
  location: string;
  orderIndex: number;
  isPublished: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type TimelineCategory = 'life' | 'cricket';

export interface TimelineChapter {
  id: string;
  yearLabel: string;
  title: string;
  subtitle: string;
  narrative: string;
  category: TimelineCategory;
  mediaUrl: string;
  orderIndex: number;
  isPublished: boolean;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteContent {
  slug: string;
  title: string;
  subtitle: string;
  body: string;
  signature: string;
  videoUrl: string;
  posterUrl: string;
  updatedBy: string;
  updatedAt?: unknown;
}

export type AccessTier =
  | 'unauthenticated'
  | 'pending'
  | 'revoked'
  | 'contributor'
  | 'visitor'
  | 'admin';
