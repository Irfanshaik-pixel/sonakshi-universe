import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  FIELD_LIMITS,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { MoodAssetMap, UniverseProfile } from '../data/universeContent';
import type {
  AccessTier,
  BirthdayWish,
  ContributorEntry,
  InvitePass,
  MediaItem,
  SiteContent,
  TimelineChapter,
  VisitorAccess,
  VisitorRole,
  VisitorStatus,
  WishMessageType,
  WishStatus,
} from '../types/archive';

interface PrivateArchivePayload {
  profile: UniverseProfile;
  moodAssets: MoodAssetMap;
  mediaItems: MediaItem[];
  timelineChapters: TimelineChapter[];
  contributors: ContributorEntry[];
  siteContent: Record<string, SiteContent>;
}

interface UniverseContextValue {
  user: User | null;
  authReady: boolean;
  serverAuthReady: boolean;
  serverUnlocked: boolean;
  sessionToken: string | null;
  accessTier: AccessTier;
  visitorProfile: VisitorAccess | null;
  isAdmin: boolean;
  universeProfile: UniverseProfile | null;
  moodAssets: MoodAssetMap | null;
  mediaItems: MediaItem[];
  timelineChapters: TimelineChapter[];
  contributors: ContributorEntry[];
  wishes: BirthdayWish[];
  siteContent: Record<string, SiteContent>;
  visitors: VisitorAccess[];
  invites: InvitePass[];
  dataLoading: boolean;
  authError: string | null;
  verifyAccessCode: (code: string) => Promise<{ ok: boolean; error?: string; status?: number }>;
  finalizeServerUnlock: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  submitVisitorAccess: (input: {
    displayName: string;
    relationship: string;
    inviteCode?: string;
  }) => Promise<'approved' | 'pending'>;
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
    videoUrl: string;
    thumbnailUrl: string;
    contributorId?: string;
  }) => Promise<void>;
  moderateWish: (wishId: string, status: WishStatus) => Promise<void>;
  deleteWish: (wishId: string) => Promise<void>;
  approveOrRevokeVisitor: (uid: string, status: VisitorStatus, role?: VisitorRole) => Promise<void>;
  saveContributorEntry: (
    entry: Omit<ContributorEntry, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'> & {
      id?: string;
    }
  ) => Promise<void>;
  deleteContributorEntry: (id: string) => Promise<void>;
  seedDefaultContributors: () => Promise<void>;
  promoteWishToContributor: (wish: BirthdayWish, targetSlotId?: string) => Promise<void>;
  saveMediaItem: (
    item: Omit<MediaItem, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<void>;
  toggleMediaPublished: (id: string, isPublished: boolean) => Promise<void>;
  deleteMediaItem: (id: string) => Promise<void>;
  saveTimelineChapter: (
    chapter: Omit<TimelineChapter, 'id' | 'createdBy' | 'createdAt' | 'updatedAt'> & { id?: string }
  ) => Promise<void>;
  deleteTimelineChapter: (id: string) => Promise<void>;
  saveSiteContent: (
    slug: string,
    payload: Pick<SiteContent, 'title' | 'subtitle' | 'body' | 'signature' | 'videoUrl' | 'posterUrl'>
  ) => Promise<void>;
  createInvitePass: (code: string, label: string) => Promise<void>;
  toggleInvitePass: (code: string, active: boolean) => Promise<void>;
  deleteInvitePass: (code: string) => Promise<void>;
}

const UniverseContext = createContext<UniverseContextValue | undefined>(undefined);

function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}-${Date.now()}-${randomPart}`.slice(0, FIELD_LIMITS.idMax);
}

function sanitizePhotoUrls(urls?: string[]): string[] {
  if (!Array.isArray(urls)) return [];
  return urls
    .map((u) => u.trim().slice(0, FIELD_LIMITS.wishUrlMax))
    .filter((u) => u.startsWith('https://'))
    .slice(0, FIELD_LIMITS.maxPhotosPerEntry);
}

function sanitizePhotoCaptions(captions?: string[], count?: number): string[] {
  if (!Array.isArray(captions)) return [];
  const sliceCount = typeof count === 'number' ? Math.min(FIELD_LIMITS.maxPhotosPerEntry, count) : FIELD_LIMITS.maxPhotosPerEntry;
  return captions
    .slice(0, sliceCount)
    .map((c) => (typeof c === 'string' ? c.trim().slice(0, FIELD_LIMITS.photoCaptionMax) : ''));
}

export function UniverseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [serverAuthReady, setServerAuthReady] = useState(false);
  const [serverUnlocked, setServerUnlocked] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);

  const [isAdminUser, setIsAdminUser] = useState(false);
  const [visitorProfile, setVisitorProfile] = useState<VisitorAccess | null>(null);
  const [visitorChecked, setVisitorChecked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [privateArchive, setPrivateArchive] = useState<PrivateArchivePayload | null>(null);
  const [firestoreMedia, setFirestoreMedia] = useState<MediaItem[]>([]);
  const [firestoreTimeline, setFirestoreTimeline] = useState<TimelineChapter[]>([]);
  const [firestoreContributors, setFirestoreContributors] = useState<ContributorEntry[]>([]);
  const [wishes, setWishes] = useState<BirthdayWish[]>([]);
  const [firestoreContent, setFirestoreContent] = useState<Record<string, SiteContent>>({});
  const [visitors, setVisitors] = useState<VisitorAccess[]>([]);
  const [invites, setInvites] = useState<InvitePass[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  const fetchProtectedArchive = useCallback(
    async (tokenOverride?: string | null) => {
      const token = tokenOverride ?? sessionToken;
      const headers: Record<string, string> = {};
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      try {
        const res = await fetch('/api/archive/content', {
          method: 'GET',
          credentials: 'include',
          headers,
        });
        if (!res.ok) return false;
        const data = (await res.json()) as PrivateArchivePayload;
        setPrivateArchive(data);
        return true;
      } catch {
        return false;
      }
    },
    [sessionToken]
  );

  // Check server session cookie on initial load
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch('/api/auth/status', { credentials: 'include' });
        if (res.ok && active) {
          const data = (await res.json()) as {
            unlocked?: boolean;
          };
          if (data.unlocked) {
            await fetchProtectedArchive(null);
            if (active) setServerUnlocked(true);
          }
        }
      } catch {
        // Keep locked on network error
      } finally {
        if (active) setServerAuthReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [fetchProtectedArchive]);

  // 1. Firebase Auth Listener & Role Resolution
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      setVisitorProfile(null);

      if (!nextUser || !nextUser.emailVerified) {
        setIsAdminUser(false);
        setVisitorChecked(true);
        setAuthReady(true);
        return;
      }

      try {
        const isBootstrapped = nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
        let hasAdminDoc = false;
        if (!isBootstrapped) {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
            hasAdminDoc = adminSnap.exists();
          } catch {
            hasAdminDoc = false;
          }
        }
        setIsAdminUser(isBootstrapped || hasAdminDoc);

        try {
          const visitorSnap = await getDoc(doc(db, 'visitors', nextUser.uid));
          if (visitorSnap.exists()) {
            setVisitorProfile(visitorSnap.data() as VisitorAccess);
          } else {
            setVisitorProfile(null);
          }
        } catch (err) {
          console.warn('Visitor status lookup skipped:', err instanceof Error ? err.message : err);
          setVisitorProfile(null);
        }
      } finally {
        setVisitorChecked(true);
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  // Watch own visitor record in real time when signed in via Google and not admin
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || isAdminUser) return;
    const refDoc = doc(db, 'visitors', user.uid);
    const unsub = onSnapshot(
      refDoc,
      (snap) => {
        setVisitorProfile(snap.exists() ? (snap.data() as VisitorAccess) : null);
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, `visitors/${user.uid}`);
      }
    );
    return () => unsub();
  }, [authReady, user, isAdminUser]);

  const isRecipientAccount =
    Boolean(user && user.emailVerified) &&
    visitorChecked &&
    visitorProfile?.status === 'approved' &&
    visitorProfile?.role === 'recipient';

  const isContributorAccount =
    Boolean(user && user.emailVerified) &&
    !isAdminUser &&
    visitorChecked &&
    visitorProfile?.status === 'approved' &&
    visitorProfile?.role !== 'recipient';

  const firebaseFullArchiveApproved =
    Boolean(user && user.emailVerified) && (isAdminUser || isRecipientAccount);

  // Sync Firebase Admin / Recipient session ONLY
  useEffect(() => {
    if (!firebaseFullArchiveApproved || !user || privateArchive) return;
    let cancelled = false;
    (async () => {
      try {
        const idToken = await user.getIdToken();
        const res = await fetch('/api/auth/firebase-session', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
          body: JSON.stringify({ idToken }),
        });
        if (res.ok && !cancelled) {
          const data = (await res.json()) as { sessionToken?: string };
          if (data.sessionToken) setSessionToken(data.sessionToken);
          setServerUnlocked(true);
          await fetchProtectedArchive(data.sessionToken ?? null);
        } else if (!cancelled) {
          await fetchProtectedArchive(idToken);
        }
      } catch {
        // Ignore transient failure
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [firebaseFullArchiveApproved, user, privateArchive, fetchProtectedArchive]);

  const accessTier: AccessTier = useMemo(() => {
    if (isAdminUser && user?.emailVerified) return 'admin';
    if (serverUnlocked || isRecipientAccount) return 'visitor';
    if (!user || !user.emailVerified) return 'unauthenticated';
    if (!visitorChecked) return 'pending';
    if (visitorProfile?.status === 'revoked') return 'revoked';
    if (visitorProfile?.status === 'approved') return 'contributor';
    return 'pending';
  }, [isAdminUser, user, serverUnlocked, isRecipientAccount, visitorChecked, visitorProfile]);

  const canReadFullFirestore =
    authReady && Boolean(user && user.emailVerified) && (isAdminUser || isRecipientAccount);
  const canReadOwnContributorWishes =
    authReady && Boolean(user && user.emailVerified) && isContributorAccount;

  // 2. Real-time Firestore Subscriptions with strict role separation
  useEffect(() => {
    if ((!canReadFullFirestore && !canReadOwnContributorWishes) || !user) {
      setFirestoreMedia([]);
      setFirestoreTimeline([]);
      setFirestoreContributors([]);
      setWishes([]);
      setFirestoreContent({});
      setVisitors([]);
      setInvites([]);
      return;
    }

    setDataLoading(true);
    const unsubs: Array<() => void> = [];

    if (canReadFullFirestore) {
      const mediaQuery = isAdminUser
        ? query(collection(db, 'media_items'), orderBy('orderIndex', 'asc'))
        : query(collection(db, 'media_items'), where('isPublished', '==', true));
      unsubs.push(
        onSnapshot(
          mediaQuery,
          (snap) => {
            const list = snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<MediaItem, 'id'>),
            }));
            list.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
            setFirestoreMedia(list);
            setDataLoading(false);
          },
          (err) => {
            console.error('Firestore media listener error:', err.message);
            setDataLoading(false);
          }
        )
      );

      const timelineQuery = isAdminUser
        ? query(collection(db, 'timeline_chapters'), orderBy('orderIndex', 'asc'))
        : query(collection(db, 'timeline_chapters'), where('isPublished', '==', true));
      unsubs.push(
        onSnapshot(
          timelineQuery,
          (snap) => {
            const list = snap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<TimelineChapter, 'id'>),
            }));
            list.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
            setFirestoreTimeline(list);
          },
          (err) => {
            console.error('Firestore timeline listener error:', err.message);
          }
        )
      );

      const contributorsQuery = isAdminUser
        ? query(collection(db, 'contributors'), orderBy('orderIndex', 'asc'))
        : query(collection(db, 'contributors'), where('isPublished', '==', true));
      unsubs.push(
        onSnapshot(
          contributorsQuery,
          (snap) => {
            const list = snap.docs.map((d) => d.data() as ContributorEntry);
            list.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
            setFirestoreContributors(list);
          },
          (err) => {
            console.error('Firestore contributors listener error:', err.message);
          }
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'site_content'),
          (snap) => {
            const map: Record<string, SiteContent> = {};
            snap.docs.forEach((d) => {
              map[d.id] = d.data() as SiteContent;
            });
            setFirestoreContent(map);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'site_content')
        )
      );
    }

    if (isAdminUser) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'wishes'), orderBy('createdAt', 'desc')),
          (snap) => {
            setWishes(
              snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BirthdayWish, 'id'>) }))
            );
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'wishes')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'visitors'), orderBy('createdAt', 'desc')),
          (snap) => {
            setVisitors(snap.docs.map((d) => d.data() as VisitorAccess));
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'visitors')
        )
      );

      unsubs.push(
        onSnapshot(
          query(collection(db, 'invites'), orderBy('createdAt', 'desc')),
          (snap) => {
            setInvites(snap.docs.map((d) => d.data() as InvitePass));
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'invites')
        )
      );
    } else if (isRecipientAccount) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'wishes'), where('status', '==', 'approved')),
          (snap) => {
            setWishes(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<BirthdayWish, 'id'>),
              }))
            );
            setDataLoading(false);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'wishes?status=approved')
        )
      );
    } else if (canReadOwnContributorWishes) {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'wishes'), where('authorUid', '==', user.uid)),
          (snap) => {
            setWishes(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<BirthdayWish, 'id'>),
              }))
            );
            setDataLoading(false);
          },
          (err) => handleFirestoreError(err, OperationType.LIST, `wishes?authorUid=${user.uid}`)
        )
      );
    }

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [
    canReadFullFirestore,
    canReadOwnContributorWishes,
    isAdminUser,
    isRecipientAccount,
    user,
  ]);

  const mediaItems = useMemo(() => {
    if (firestoreMedia.length > 0) return firestoreMedia;
    return privateArchive?.mediaItems ?? [];
  }, [firestoreMedia, privateArchive]);

  const timelineChapters = useMemo(() => {
    if (firestoreTimeline.length > 0) return firestoreTimeline;
    return privateArchive?.timelineChapters ?? [];
  }, [firestoreTimeline, privateArchive]);

  const contributors = useMemo(() => {
    const base = privateArchive?.contributors ?? [];
    if (firestoreContributors.length === 0) return base;
    const byId = new Map<string, ContributorEntry>();
    for (const slot of base) byId.set(slot.id, slot);
    for (const live of firestoreContributors) byId.set(live.id, live);
    return Array.from(byId.values()).sort((a, b) => a.orderIndex - b.orderIndex);
  }, [firestoreContributors, privateArchive]);

  const siteContent = useMemo(() => {
    const base = privateArchive?.siteContent ?? {};
    const merged: Record<string, SiteContent> = {};
    for (const [slug, defaults] of Object.entries(base)) {
      merged[slug] = firestoreContent[slug] ?? defaults;
    }
    return merged;
  }, [firestoreContent, privateArchive]);

  // 3. Server Access Code Verification
  const verifyAccessCode = async (code: string) => {
    const res = await fetch('/api/verify-code', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({ code }),
    });
    const payload = (await res.json()) as {
      ok?: boolean;
      error?: string;
      sessionToken?: string;
    };
    if (!res.ok || !payload.ok) {
      return {
        ok: false,
        status: res.status,
        error: payload.error || "Oops! That's not the secret, sweetheart. Try again ♡",
      };
    }
    const token = payload.sessionToken ?? null;
    if (token) setSessionToken(token);
    await fetchProtectedArchive(token);
    return { ok: true };
  };

  const finalizeServerUnlock = async () => {
    if (!privateArchive) {
      await fetchProtectedArchive(sessionToken);
    }
    setServerUnlocked(true);
  };

  // 4. Firebase Auth & Mutations
  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to complete sign-in.';
      setAuthError(msg);
      throw error;
    }
  };

  const signOutUser = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
    } catch {
      // Proceed with local cleanup
    }
    setSessionToken(null);
    setServerUnlocked(false);
    setPrivateArchive(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
  };

  const submitVisitorAccess = async (input: {
    displayName: string;
    relationship: string;
    inviteCode?: string;
  }): Promise<'approved' | 'pending'> => {
    if (!user || !user.email) {
      throw new Error('Please sign in with Google first.');
    }

    const cleanName = input.displayName.trim().slice(0, FIELD_LIMITS.displayNameMax) || 'Friend';
    const cleanRel = input.relationship.trim().slice(0, FIELD_LIMITS.relationshipMax) || 'Friend';
    const cleanCode = (input.inviteCode || '').trim().slice(0, FIELD_LIMITS.inviteCodeMax);

    const refDoc = doc(db, 'visitors', user.uid);
    const existingSnap = await getDoc(refDoc);

    if (existingSnap.exists()) {
      const current = existingSnap.data() as VisitorAccess;
      if (current.status === 'pending' && cleanCode) {
        try {
          await updateDoc(refDoc, {
            status: 'approved',
            inviteCodeUsed: cleanCode,
            updatedAt: serverTimestamp(),
          });
          return 'approved';
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `visitors/${user.uid}`);
        }
      }
      return current.status === 'approved' ? 'approved' : 'pending';
    }

    const targetStatus: VisitorStatus = cleanCode ? 'approved' : 'pending';
    try {
      await setDoc(refDoc, {
        uid: user.uid,
        displayName: cleanName,
        email: user.email,
        relationship: cleanRel,
        role: 'contributor',
        status: targetStatus,
        inviteCodeUsed: cleanCode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return targetStatus === 'approved' ? 'approved' : 'pending';
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `visitors/${user.uid}`);
    }
  };

  const submitWish: UniverseContextValue['submitWish'] = async (input) => {
    if (!user) throw new Error('Authentication required');
    const wishId = generateSafeId('wish');
    const path = `wishes/${wishId}`;
    const cleanPhotos = sanitizePhotoUrls(input.photoUrls);
    const cleanCaptions = sanitizePhotoCaptions(input.photoCaptions, cleanPhotos.length);
    try {
      await setDoc(doc(db, 'wishes', wishId), {
        authorUid: user.uid,
        authorName: input.authorName.trim().slice(0, FIELD_LIMITS.displayNameMax),
        relationship: input.relationship.trim().slice(0, FIELD_LIMITS.relationshipMax),
        messageType: input.messageType,
        title: input.title.trim().slice(0, FIELD_LIMITS.titleMax),
        body: input.body.trim().slice(0, FIELD_LIMITS.wishBodyMax),
        birthdayWish: (input.birthdayWish || '').trim().slice(0, FIELD_LIMITS.birthdayWishMax),
        sharedMemory: (input.sharedMemory || '').trim().slice(0, FIELD_LIMITS.sharedMemoryMax),
        optionalSurprise: (input.optionalSurprise || '').trim().slice(0, FIELD_LIMITS.optionalSurpriseMax),
        photoUrls: cleanPhotos,
        photoCaptions: cleanCaptions,
        videoUrl: input.videoUrl.trim().slice(0, FIELD_LIMITS.wishUrlMax),
        thumbnailUrl: input.thumbnailUrl.trim().slice(0, FIELD_LIMITS.wishUrlMax),
        contributorId: (input.contributorId || '').trim().slice(0, FIELD_LIMITS.idMax),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const moderateWish = async (wishId: string, status: WishStatus) => {
    const path = `wishes/${wishId}`;
    try {
      await updateDoc(doc(db, 'wishes', wishId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteWish = async (wishId: string) => {
    const path = `wishes/${wishId}`;
    try {
      await deleteDoc(doc(db, 'wishes', wishId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const approveOrRevokeVisitor = async (
    uid: string,
    status: VisitorStatus,
    role?: VisitorRole
  ) => {
    const path = `visitors/${uid}`;
    try {
      const updatePayload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (role) {
        updatePayload.role = role;
      }
      await updateDoc(doc(db, 'visitors', uid), updatePayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const saveContributorEntry: UniverseContextValue['saveContributorEntry'] = async (entry) => {
    if (!user) throw new Error('Authentication required');
    const id = entry.id || generateSafeId('contributor');
    const path = `contributors/${id}`;
    const cleanPhotos = sanitizePhotoUrls(entry.photoUrls);
    const cleanCaptions = sanitizePhotoCaptions(entry.photoCaptions, cleanPhotos.length);
    try {
      const refDoc = doc(db, 'contributors', id);
      const existingSnap = await getDoc(refDoc);
      const basePayload = {
        name: entry.name.trim().slice(0, FIELD_LIMITS.displayNameMax) || 'Contributor',
        relationship: entry.relationship.trim().slice(0, FIELD_LIMITS.contributorRelationshipMax),
        starLabel: entry.starLabel.trim().slice(0, FIELD_LIMITS.starLabelMax) || 'Star',
        letter: entry.letter.trim().slice(0, FIELD_LIMITS.contributorLetterMax),
        birthdayWish: (entry.birthdayWish || '').trim().slice(0, FIELD_LIMITS.birthdayWishMax),
        sharedMemory: entry.sharedMemory.trim().slice(0, FIELD_LIMITS.sharedMemoryMax),
        optionalSurprise: (entry.optionalSurprise || '').trim().slice(0, FIELD_LIMITS.optionalSurpriseMax),
        photoUrls: cleanPhotos,
        photoCaptions: cleanCaptions,
        videoUrl: entry.videoUrl.trim().slice(0, FIELD_LIMITS.wishUrlMax),
        orderIndex: Math.trunc(entry.orderIndex),
        isPublished: entry.isPublished,
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(refDoc, basePayload);
      } else {
        await setDoc(refDoc, {
          id,
          ...basePayload,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteContributorEntry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'contributors', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `contributors/${id}`);
    }
  };

  const seedDefaultContributors = async () => {
    if (!user) throw new Error('Authentication required');
    const slots = privateArchive?.contributors ?? [];
    for (const slot of slots) {
      const refDoc = doc(db, 'contributors', slot.id);
      const snap = await getDoc(refDoc);
      if (!snap.exists()) {
        await setDoc(refDoc, {
          id: slot.id,
          name: slot.name,
          relationship: slot.relationship || '',
          starLabel: slot.starLabel,
          letter: slot.letter || '',
          birthdayWish: slot.birthdayWish || '',
          sharedMemory: slot.sharedMemory || '',
          optionalSurprise: slot.optionalSurprise || '',
          photoUrls: slot.photoUrls || [],
          photoCaptions: slot.photoCaptions || [],
          videoUrl: slot.videoUrl || '',
          orderIndex: slot.orderIndex,
          isPublished: slot.isPublished,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
  };

  const promoteWishToContributor = async (wish: BirthdayWish, targetSlotId?: string) => {
    if (!user) throw new Error('Authentication required');
    const slotId = targetSlotId || wish.contributorId || generateSafeId('contributor');
    const existingSlot = contributors.find((c) => c.id === slotId);
    await saveContributorEntry({
      id: slotId,
      name: wish.authorName,
      relationship: wish.relationship,
      starLabel: existingSlot?.starLabel || wish.authorName.split(' ')[0] || 'Star',
      letter: wish.body,
      birthdayWish: wish.birthdayWish || wish.title || '',
      sharedMemory: wish.sharedMemory || '',
      optionalSurprise: wish.optionalSurprise || '',
      photoUrls: wish.photoUrls || [],
      photoCaptions: wish.photoCaptions || [],
      videoUrl: wish.videoUrl || '',
      orderIndex: existingSlot?.orderIndex ?? contributors.length + 1,
      isPublished: true,
    });
    await moderateWish(wish.id, 'approved');
  };

  const saveMediaItem: UniverseContextValue['saveMediaItem'] = async (item) => {
    if (!user) throw new Error('Authentication required');
    const id = item.id || generateSafeId('media');
    const path = `media_items/${id}`;
    try {
      const payload = {
        title: item.title.trim().slice(0, FIELD_LIMITS.titleMax),
        caption: item.caption.trim().slice(0, FIELD_LIMITS.captionMax),
        category: item.category,
        relatedChapter: item.relatedChapter,
        subSlot: (item.subSlot || '').trim().slice(0, FIELD_LIMITS.subSlotMax),
        mediaType: item.mediaType,
        url: item.url.trim().slice(0, FIELD_LIMITS.urlMax),
        thumbnailUrl: item.thumbnailUrl.trim().slice(0, FIELD_LIMITS.urlMax),
        aspectRatio: item.aspectRatio,
        dateLabel: item.dateLabel.trim().slice(0, FIELD_LIMITS.dateLabelMax),
        location: item.location.trim().slice(0, FIELD_LIMITS.locationMax),
        orderIndex: Math.trunc(item.orderIndex),
        isPublished: item.isPublished,
        updatedAt: serverTimestamp(),
      };
      if (item.id && firestoreMedia.some((m) => m.id === item.id)) {
        await updateDoc(doc(db, 'media_items', id), payload);
      } else {
        await setDoc(doc(db, 'media_items', id), {
          ...payload,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const toggleMediaPublished = async (id: string, isPublished: boolean) => {
    const path = `media_items/${id}`;
    try {
      await updateDoc(doc(db, 'media_items', id), {
        isPublished,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteMediaItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'media_items', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `media_items/${id}`);
    }
  };

  const saveTimelineChapter: UniverseContextValue['saveTimelineChapter'] = async (chapter) => {
    if (!user) throw new Error('Authentication required');
    const id = chapter.id || generateSafeId('chapter');
    const path = `timeline_chapters/${id}`;
    try {
      const payload = {
        yearLabel: chapter.yearLabel.trim().slice(0, FIELD_LIMITS.dateLabelMax),
        title: chapter.title.trim().slice(0, FIELD_LIMITS.titleMax),
        subtitle: chapter.subtitle.trim().slice(0, 200),
        narrative: chapter.narrative.trim().slice(0, FIELD_LIMITS.narrativeMax),
        category: chapter.category,
        mediaUrl: chapter.mediaUrl.trim().slice(0, FIELD_LIMITS.urlMax),
        orderIndex: Math.trunc(chapter.orderIndex),
        isPublished: chapter.isPublished,
        updatedAt: serverTimestamp(),
      };
      if (chapter.id && firestoreTimeline.some((c) => c.id === chapter.id)) {
        await updateDoc(doc(db, 'timeline_chapters', id), payload);
      } else {
        await setDoc(doc(db, 'timeline_chapters', id), {
          ...payload,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteTimelineChapter = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'timeline_chapters', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `timeline_chapters/${id}`);
    }
  };

  const saveSiteContent: UniverseContextValue['saveSiteContent'] = async (slug, payload) => {
    if (!user) throw new Error('Authentication required');
    const path = `site_content/${slug}`;
    try {
      const refDoc = doc(db, 'site_content', slug);
      const existingSnap = await getDoc(refDoc);
      const data = {
        title: payload.title.trim().slice(0, FIELD_LIMITS.titleMax),
        subtitle: payload.subtitle.trim().slice(0, FIELD_LIMITS.subtitleMax),
        body: payload.body.trim().slice(0, FIELD_LIMITS.siteBodyMax),
        signature: payload.signature.trim().slice(0, FIELD_LIMITS.signatureMax),
        videoUrl: payload.videoUrl.trim().slice(0, FIELD_LIMITS.urlMax),
        posterUrl: payload.posterUrl.trim().slice(0, FIELD_LIMITS.urlMax),
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      };
      if (existingSnap.exists()) {
        await updateDoc(refDoc, data);
      } else {
        await setDoc(refDoc, {
          slug,
          ...data,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const createInvitePass = async (code: string, label: string) => {
    if (!user) throw new Error('Authentication required');
    const cleanCode = code.trim();
    if (!FIELD_LIMITS.idRegex.test(cleanCode) || cleanCode.length < 4 || cleanCode.length > 64) {
      throw new Error('Invite code must be 4–64 letters, numbers, underscores, or hyphens.');
    }
    const path = `invites/${cleanCode}`;
    try {
      await setDoc(doc(db, 'invites', cleanCode), {
        code: cleanCode,
        label: label.trim().slice(0, 120) || 'Friends & Family Pass',
        active: true,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const toggleInvitePass = async (code: string, active: boolean) => {
    try {
      await updateDoc(doc(db, 'invites', code), { active });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `invites/${code}`);
    }
  };

  const deleteInvitePass = async (code: string) => {
    try {
      await deleteDoc(doc(db, 'invites', code));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `invites/${code}`);
    }
  };

  return (
    <UniverseContext.Provider
      value={{
        user,
        authReady,
        serverAuthReady,
        serverUnlocked,
        sessionToken,
        accessTier,
        visitorProfile,
        isAdmin: isAdminUser,
        universeProfile: privateArchive?.profile ?? null,
        moodAssets: privateArchive?.moodAssets ?? null,
        mediaItems,
        timelineChapters,
        contributors,
        wishes,
        siteContent,
        visitors,
        invites,
        dataLoading,
        authError,
        verifyAccessCode,
        finalizeServerUnlock,
        signInWithGoogle,
        signOutUser,
        submitVisitorAccess,
        submitWish,
        moderateWish,
        deleteWish,
        approveOrRevokeVisitor,
        saveContributorEntry,
        deleteContributorEntry,
        seedDefaultContributors,
        promoteWishToContributor,
        saveMediaItem,
        toggleMediaPublished,
        deleteMediaItem,
        saveTimelineChapter,
        deleteTimelineChapter,
        saveSiteContent,
        createInvitePass,
        toggleInvitePass,
        deleteInvitePass,
      }}
    >
      {children}
    </UniverseContext.Provider>
  );
}

export function useUniverse() {
  const ctx = useContext(UniverseContext);
  if (!ctx) throw new Error('useUniverse must be used inside UniverseProvider');
  return ctx;
}
