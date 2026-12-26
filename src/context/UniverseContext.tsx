import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type {
  BirthdayWish,
  ContributorEntry,
  MediaItem,
  SiteContent,
  TimelineChapter,
  WishMessageType,
} from '../types/archive';

export interface ScrapbookMemoryItem {
  id: string;
  title: string;
  dateLabel: string;
  handwrittenCaption: string;
  story: string;
  accent: 'pink' | 'blue' | 'lilac' | 'gold';
  moodKey: string;
}

export interface CricketMilestoneItem {
  id: string;
  phase: string;
  title: string;
  detail: string;
}

export interface UniverseProfileData {
  fullName: string;
  firstName: string;
  birthdayISO: string;
  birthdayDisplay: string;
  city: string;
  origin: string;
  creatorName: string;
  catName: string;
  nicknames: Array<{ name: string; context: string }>;
  favoriteColors: Array<{ name: string; hex: string }>;
  favoriteFlowers: Array<{ name: string; note: string }>;
  personalityTraits: Array<{ trait: string; description: string }>;
  chapterOneCopy: string;
  personalDetails: {
    chocolate: string;
    food: string;
    drinks: string;
    books: string;
    songs: string[];
    travelDream: string;
    habits: string;
  };
  scrapbookMemories: ScrapbookMemoryItem[];
  cricketStory: {
    startedWith: string;
    familyYears: string;
    stateLevel: string;
    role: string;
    battingNote: string;
    bowlingNote: string;
    setbackNote: string;
    favouritePlayers: Array<{ name: string; detail: string }>;
    dreamOutfit: string;
    personalNote: string;
    milestones: CricketMilestoneItem[];
  };
  loveNote: {
    heading: string;
    paragraphs: string[];
    closing: string;
  };
  secretChamber: {
    title: string;
    subtitle: string;
    hint: string;
    cards: Array<{
      id: string;
      title: string;
      nicknameTag: string;
      message: string;
      moodKey: string;
    }>;
  };
}

export interface VerifyCodeResult {
  ok: boolean;
  invalidCode?: boolean;
  error?: string;
  unavailable?: boolean;
  retryAfterSeconds?: number;
}

interface UniverseContextValue {
  serverAuthReady: boolean;
  serverUnlocked: boolean;
  archiveReady: boolean;
  universeProfile: UniverseProfileData | null;
  moodAssets: Record<string, string>;
  mediaItems: MediaItem[];
  timelineChapters: TimelineChapter[];
  contributors: ContributorEntry[];
  wishes: BirthdayWish[];
  siteContent: Record<string, SiteContent>;
  verifyAccessCode: (code: string) => Promise<VerifyCodeResult>;
  finalizeServerUnlock: () => void;
  resetVisitorAccess: () => Promise<void>;
  submitWish: (input: {
    authorName: string;
    relationship: string;
    messageType: WishMessageType;
    title: string;
    body: string;
    birthdayWish?: string;
    sharedMemory?: string;
    optionalSurprise?: string;
    photoUrls?: string[];
    photoCaptions?: string[];
    videoUrl?: string;
    thumbnailUrl?: string;
  }) => Promise<void>;
  deleteWish: (wishId: string) => Promise<void>;
}

const UniverseContext = createContext<UniverseContextValue | undefined>(undefined);

interface PrivateArchiveResponse {
  profile: UniverseProfileData;
  moodAssets: Record<string, string>;
  mediaItems?: Array<Omit<MediaItem, 'createdAt' | 'updatedAt' | 'createdBy'> & { createdBy?: string }>;
  siteContent?: Record<string, Omit<SiteContent, 'updatedAt' | 'updatedBy'> & { updatedBy?: string }>;
  timelineChapters?: Array<
    Omit<TimelineChapter, 'createdAt' | 'updatedAt' | 'createdBy'> & { createdBy?: string }
  >;
  contributors?: Array<
    Omit<ContributorEntry, 'createdAt' | 'updatedAt' | 'createdBy'> & { createdBy?: string }
  >;
  defaultSiteContent?: Record<string, Omit<SiteContent, 'updatedAt' | 'updatedBy'> & { updatedBy?: string }>;
  defaultTimelineChapters?: Array<
    Omit<TimelineChapter, 'createdAt' | 'updatedAt' | 'createdBy'> & { createdBy?: string }
  >;
  defaultContributors?: Array<
    Omit<ContributorEntry, 'createdAt' | 'updatedAt' | 'createdBy'> & { createdBy?: string }
  >;
  wishes?: BirthdayWish[];
}

const DEV_PREVIEW_SESSION_KEY = 'universe_dev_preview_token';

function readDevPreviewToken(): string | null {
  if (!import.meta.env.DEV) return null;
  try {
    return window.sessionStorage.getItem(DEV_PREVIEW_SESSION_KEY);
  } catch {
    return null;
  }
}

function writeDevPreviewToken(token: string | null): void {
  if (!import.meta.env.DEV) return;
  try {
    if (token) {
      window.sessionStorage.setItem(DEV_PREVIEW_SESSION_KEY, token);
    } else {
      window.sessionStorage.removeItem(DEV_PREVIEW_SESSION_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export function buildApiHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
    ...extra,
  };
  if (import.meta.env.DEV) {
    const devToken = readDevPreviewToken();
    if (devToken) {
      headers.Authorization = `Bearer ${devToken}`;
    }
  }
  return headers;
}

export function UniverseProvider({ children }: { children: React.ReactNode }) {
  const [serverAuthReady, setServerAuthReady] = useState(false);
  const [serverUnlocked, setServerUnlocked] = useState(false);

  const [universeProfile, setUniverseProfile] = useState<UniverseProfileData | null>(null);
  const [moodAssets, setMoodAssets] = useState<Record<string, string>>({});
  const [siteContent, setSiteContent] = useState<Record<string, SiteContent>>({});
  const [timelineChapters, setTimelineChapters] = useState<TimelineChapter[]>([]);
  const [contributors, setContributors] = useState<ContributorEntry[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [wishes, setWishes] = useState<BirthdayWish[]>([]);
  const archiveLoadedRef = useRef(false);

  const loadPrivateArchive = useCallback(async () => {
    try {
      const res = await fetch('/api/archive/content', {
        credentials: 'include',
        headers: buildApiHeaders(),
      });
      if (!res.ok) {
        if (res.status === 401) {
          writeDevPreviewToken(null);
          archiveLoadedRef.current = false;
          setServerUnlocked(false);
          setUniverseProfile(null);
        }
        return false;
      }
      const data = (await res.json()) as PrivateArchiveResponse;
      setUniverseProfile(data.profile);

      const devToken = readDevPreviewToken();
      const rawMoodAssets = data.moodAssets || {};
      if (import.meta.env.DEV && devToken) {
        const decorated: Record<string, string> = {};
        Object.entries(rawMoodAssets).forEach(([k, url]) => {
          decorated[k] = url.startsWith('/api/media/')
            ? `${url}${url.includes('?') ? '&' : '?'}pt=${encodeURIComponent(devToken)}`
            : url;
        });
        setMoodAssets(decorated);
      } else {
        setMoodAssets(rawMoodAssets);
      }

      const rawSite = data.siteContent || data.defaultSiteContent || {};
      const mappedSite: Record<string, SiteContent> = {};
      Object.entries(rawSite).forEach(([slug, docItem]) => {
        mappedSite[slug] = {
          ...docItem,
          updatedBy: docItem.updatedBy || 'server',
          updatedAt: null,
        };
      });
      setSiteContent(mappedSite);

      const rawTimeline = data.timelineChapters || data.defaultTimelineChapters || [];
      setTimelineChapters(
        rawTimeline.map((item) => ({
          ...item,
          createdBy: item.createdBy || 'server',
          createdAt: null,
          updatedAt: null,
        }))
      );

      const rawContributors = data.contributors || data.defaultContributors || [];
      setContributors(
        rawContributors.map((item) => ({
          ...item,
          createdBy: item.createdBy || 'server',
          createdAt: null,
          updatedAt: null,
        }))
      );

      setMediaItems(
        (data.mediaItems || []).map((item) => ({
          ...item,
          createdBy: item.createdBy || 'server',
          createdAt: null,
          updatedAt: null,
        }))
      );

      if (Array.isArray(data.wishes)) {
        setWishes(data.wishes);
      }
      archiveLoadedRef.current = true;
      return true;
    } catch {
      return false;
    }
  }, []);

  // 1. Check server visitor session on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/access/status', {
          credentials: 'include',
          headers: buildApiHeaders(),
        });
        if (!active) return;
        if (res.ok) {
          const data = (await res.json()) as { unlocked?: boolean };
          if (!data.unlocked) {
            writeDevPreviewToken(null);
          }
          setServerUnlocked(Boolean(data.unlocked));
        } else {
          writeDevPreviewToken(null);
          setServerUnlocked(false);
        }
      } catch {
        if (active) setServerUnlocked(false);
      } finally {
        if (active) setServerAuthReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // 2. Fetch protected archive content once visitor session is verified
  useEffect(() => {
    if (!serverUnlocked) {
      archiveLoadedRef.current = false;
      setUniverseProfile(null);
      setMoodAssets({});
      setSiteContent({});
      setTimelineChapters([]);
      setContributors([]);
      setMediaItems([]);
      setWishes([]);
      return;
    }
    if (!archiveLoadedRef.current) {
      void loadPrivateArchive();
    }
  }, [serverUnlocked, loadPrivateArchive]);

  const verifyAccessCode = async (code: string): Promise<VerifyCodeResult> => {
    try {
      const res = await fetch('/api/verify-code', {
        method: 'POST',
        credentials: 'include',
        headers: buildApiHeaders({
          'Content-Type': 'application/json',
        }),
        body: JSON.stringify({ code }),
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.toLowerCase().includes('application/json');
      const data = isJson
        ? ((await res.json().catch(() => ({}))) as {
            ok?: boolean;
            previewToken?: string;
            error?: string;
            retryAfterSeconds?: number;
          })
        : {};

      if (!res.ok || !data.ok) {
        const isInvalidPhrase = isJson && (res.status === 400 || res.status === 401);
        if (!isInvalidPhrase) {
          console.warn('[Verify] Verification request did not succeed', {
            endpoint: '/api/verify-code',
            status: res.status,
            isJson,
          });
        }
        return {
          ok: false,
          invalidCode: isInvalidPhrase,
          error:
            data.error ||
            (isInvalidPhrase
              ? "That's not the code. Try again ♡"
              : 'Unable to verify right now. Please try again shortly.'),
          unavailable: !isInvalidPhrase,
          retryAfterSeconds: data.retryAfterSeconds,
        };
      }

      if (import.meta.env.DEV && typeof data.previewToken === 'string' && data.previewToken) {
        writeDevPreviewToken(data.previewToken);
      }

      // Immediately confirm the visitor session is active and preload the private archive
      const loaded = await loadPrivateArchive();
      if (!loaded) {
        console.warn('[Verify] Session was not retained on /api/archive/content');
        return {
          ok: false,
          invalidCode: false,
          unavailable: true,
          error:
            'Verification succeeded, but your browser did not retain the session cookie. Please allow cookies for this site and try again.',
        };
      }

      return { ok: true };
    } catch {
      console.warn('[Verify] Network error calling /api/verify-code');
      return {
        ok: false,
        invalidCode: false,
        error: 'Unable to verify right now. Please check your connection and try again.',
        unavailable: true,
      };
    }
  };

  const finalizeServerUnlock = () => {
    setServerUnlocked(true);
    if (!archiveLoadedRef.current) {
      void loadPrivateArchive();
    }
  };

  // Visitor access-reset feature (revokes server visitor session & locks universe)
  const resetVisitorAccess = async () => {
    try {
      await fetch('/api/access/reset', {
        method: 'POST',
        credentials: 'include',
        headers: buildApiHeaders(),
      });
    } catch {
      // Ignore network errors while clearing local session view
    }
    writeDevPreviewToken(null);
    archiveLoadedRef.current = false;
    setServerUnlocked(false);
    setUniverseProfile(null);
    setMoodAssets({});
    setSiteContent({});
    setTimelineChapters([]);
    setContributors([]);
    setMediaItems([]);
    setWishes([]);
  };

  const submitWish: UniverseContextValue['submitWish'] = async (input) => {
    const res = await fetch('/api/wishes', {
      method: 'POST',
      credentials: 'include',
      headers: buildApiHeaders({
        'Content-Type': 'application/json',
      }),
      body: JSON.stringify(input),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      wish?: BirthdayWish;
      error?: string;
    };

    if (!res.ok || !data.ok || !data.wish) {
      throw new Error(data.error || 'Could not save your birthday message right now.');
    }

    setWishes((prev) =>
      prev.some((w) => w.id === data.wish!.id) ? prev : [data.wish!, ...prev]
    );
  };

  const deleteWish: UniverseContextValue['deleteWish'] = async (wishId) => {
    const res = await fetch(`/api/wishes/${encodeURIComponent(wishId)}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: buildApiHeaders(),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      error?: string;
    };

    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not remove this birthday message right now.');
    }

    setWishes((prev) => prev.filter((w) => w.id !== wishId));
  };

  return (
    <UniverseContext.Provider
      value={{
        serverAuthReady,
        serverUnlocked,
        archiveReady: Boolean(universeProfile),
        universeProfile,
        moodAssets,
        mediaItems,
        timelineChapters,
        contributors,
        wishes,
        siteContent,
        verifyAccessCode,
        finalizeServerUnlock,
        resetVisitorAccess,
        submitWish,
        deleteWish,
      }}
    >
      {children}
    </UniverseContext.Provider>
  );
}

export function useUniverse() {
  const ctx = useContext(UniverseContext);
  if (!ctx) throw new Error('useUniverse must be used within UniverseProvider');
  return ctx;
}
