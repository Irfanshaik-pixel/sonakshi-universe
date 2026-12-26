import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { useReadingFocus } from '../../context/ReadingFocusContext';
import { useOptionalPetWorld } from '../../context/PetWorldContext';
import { MemoryKeepsakeBar } from '../keepsake/MemoryKeepsakeBar';
import {
  BEGINNINGS_CHAPTERS,
  buildBeginningsBook,
  readBeginningsBookmark,
  resolveBeginningsChapterId,
  resolveBookmarkPosition,
  saveBeginningsBookmark,
  type BeginningsBookmark,
  type BeginningsChapterId,
} from '../../data/beginningsBook';
import {
  readMediaOverrides,
  saveMediaOverrides,
  type ChronicleMediaItem,
  type ChronicleMediaOverride,
} from '../../data/royalChronicle';
import { usePageTurnPhysics } from '../chronicle/usePageTurnPhysics';
import {
  InteractiveCornerCurl,
  MobileTurningSheet,
  RealisticTurningLeaf,
} from '../chronicle/RealisticTurningLeaf';
import {
  playBookOpenSound,
  playPagePickSound,
  playPageSettleSound,
  playPageTurnSound,
  readChronicleSfxEnabled,
  saveChronicleSfxEnabled,
} from '../chronicle/chronicleSound';
import type { VideoLoadTier, VideoSeekRequest } from '../chronicle/ChronicleVideoPlate';
import { MediaLightboxModal, type LightboxSlide } from '../media/EditorialMedia';
import { HardcoverBookCover } from './HardcoverBookCover';
import { BeginningsBookPage } from './BeginningsBookPage';
import { FirstDateJourneyFolio } from './firstDate/FirstDateJourneyFolio';

type BookStage = 'closed' | 'opening' | 'open';

function useIsDesktopSpread(): boolean {
  const [desktop, setDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return desktop;
}

function applyVideoOverride(
  item: ChronicleMediaItem | undefined,
  overrides: Record<string, ChronicleMediaOverride>
): ChronicleMediaItem | undefined {
  if (!item) return undefined;
  const ov = overrides[item.id];
  if (!ov) return item;
  return {
    ...item,
    caption: ov.caption !== undefined ? ov.caption : item.caption,
    annotation: ov.annotation !== undefined ? ov.annotation : item.annotation,
  };
}

/**
 * Unified Luxury Hardcover Book Experience ("WHERE IT ALL BEGAN").
 * Physical 3D oxblood leather hardcover opening into balanced double-page
 * parchment spreads on desktop (single-page touch-swipe reader on mobile)
 * across the exact 7 chronological chapters.
 */
export function WhereItAllBeganBook() {
  const { universeProfile, mediaItems } = useUniverse();
  const { focusMode, setFocusMode, toggleFocusMode } = useReadingFocus();
  const petWorld = useOptionalPetWorld();
  const reportBookState = petWorld?.reportBookState;
  const reportPageTurn = petWorld?.reportPageTurn;
  const reportVideoPlayback = petWorld?.reportVideoPlayback;
  const [searchParams, setSearchParams] = useSearchParams();
  const reducedMotion = Boolean(useReducedMotion());
  const isDesktopSpread = useIsDesktopSpread();

  const [mediaOverrides, setMediaOverrides] = useState<Record<string, ChronicleMediaOverride>>(
    () => readMediaOverrides()
  );

  const builtBook = useMemo(() => {
    const base = buildBeginningsBook(universeProfile, mediaItems);
    // Apply any user-saved caption/annotation overrides to embedded video items
    const patchedPages = base.pages.map((p) => ({
      ...p,
      firstGlanceVideoItem: applyVideoOverride(p.firstGlanceVideoItem, mediaOverrides),
      corridorVideoItem: applyVideoOverride(p.corridorVideoItem, mediaOverrides),
      truthDareVideoItem: applyVideoOverride(p.truthDareVideoItem, mediaOverrides),
      bunnyVideoItem: applyVideoOverride(p.bunnyVideoItem, mediaOverrides),
      ikeaVideoItem: applyVideoOverride(p.ikeaVideoItem, mediaOverrides),
    }));
    return { ...base, pages: patchedPages };
  }, [universeProfile, mediaItems, mediaOverrides]);

  const { pages, chapterStartPageIndex, contentsPageIndex, contentsContinuationPageIndex } =
    builtBook;
  const totalPages = pages.length;

  const [stage, setStage] = useState<BookStage>('closed');
  const [pageCursor, setPageCursor] = useState(0);
  const [sfxEnabled, setSfxEnabled] = useState(() => readChronicleSfxEnabled());
  const [rawBookmark, setRawBookmark] = useState<BeginningsBookmark | null>(() =>
    readBeginningsBookmark()
  );

  // Automatically re-align persisted bookmarks to true page indices/folios after restructuring
  const bookmark = useMemo(
    () => resolveBookmarkPosition(rawBookmark, builtBook),
    [rawBookmark, builtBook]
  );

  const [bookmarkToast, setBookmarkToast] = useState<string | null>(null);
  const [videoPauseSignal, setVideoPauseSignal] = useState(0);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [firstGlanceSeekRequest, setFirstGlanceSeekRequest] = useState<VideoSeekRequest | null>(null);
  const [truthDareSeekRequest, setTruthDareSeekRequest] = useState<VideoSeekRequest | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    slides: LightboxSlide[];
    index: number;
  } | null>(null);

  const bookSurfaceRef = useRef<HTMLDivElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const handledChapterParamRef = useRef<string | null>(null);

  // Clean up any pending timers and exit Focus Mode on unmount
  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) window.clearTimeout(openTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      setFocusMode(false);
    };
  }, [setFocusMode]);

  const openBookAtIndex = useCallback(
    (targetPageIndex: number, instant = false) => {
      const clamped = Math.min(Math.max(0, targetPageIndex), Math.max(0, totalPages - 1));
      const aligned = isDesktopSpread ? Math.floor(clamped / 2) * 2 : clamped;

      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
        openTimerRef.current = null;
      }

      if (instant || reducedMotion) {
        setPageCursor(aligned);
        setStage('open');
        return;
      }

      playBookOpenSound(sfxEnabled);
      setStage('opening');
      openTimerRef.current = window.setTimeout(() => {
        setPageCursor(aligned);
        setStage('open');
        openTimerRef.current = null;
      }, 640);
    },
    [isDesktopSpread, reducedMotion, sfxEnabled, totalPages]
  );

  // Support deep-linking from Universe Home Constellation Map / legacy routes (?chapter=<id>)
  const chapterQuery = searchParams.get('chapter');
  useEffect(() => {
    const resolvedId = resolveBeginningsChapterId(chapterQuery);
    if (!resolvedId) return;
    if (handledChapterParamRef.current === resolvedId) return;
    handledChapterParamRef.current = resolvedId;

    // Normalize legacy ?chapter= URLs cleanly to the canonical 7-chapter identifier
    if (chapterQuery && chapterQuery !== resolvedId) {
      const next = new URLSearchParams(searchParams);
      next.set('chapter', resolvedId);
      setSearchParams(next, { replace: true });
    }

    const targetIdx = chapterStartPageIndex[resolvedId] ?? contentsPageIndex;
    openBookAtIndex(targetIdx, stage === 'open');
  }, [
    chapterQuery,
    chapterStartPageIndex,
    contentsPageIndex,
    openBookAtIndex,
    searchParams,
    setSearchParams,
    stage,
  ]);

  // Keep desktop pageCursor strictly even-aligned when switching from mobile to desktop
  useEffect(() => {
    if (isDesktopSpread) {
      setPageCursor((prev) => {
        const clamped = Math.min(Math.max(0, prev), Math.max(0, totalPages - 1));
        return Math.floor(clamped / 2) * 2;
      });
    }
  }, [isDesktopSpread, totalPages]);

  const handleCommitPageCursor = useCallback(
    (nextCursor: number) => {
      const clamped = Math.min(Math.max(0, nextCursor), Math.max(0, totalPages - 1));
      const aligned = isDesktopSpread ? Math.floor(clamped / 2) * 2 : clamped;
      setPageCursor(aligned);
      setVideoPauseSignal((n) => n + 1);

      const activePage = pages[aligned];
      if (activePage?.chapterId !== 'the-day-of-raised-hands') {
        setFirstGlanceSeekRequest(null);
      }
      if (activePage?.chapterId !== 'the-game-that-changed-things') {
        setTruthDareSeekRequest(null);
      }

      // Quietly update saved reading position so "Continue Reading" always resumes cleanly
      if (activePage && aligned > 0) {
        const chapterLabel = activePage.chapterTitle
          ? `Ch. ${activePage.chapterRoman} · ${activePage.chapterTitle}`
          : activePage.title;
        const nextMark: BeginningsBookmark = {
          pageIndex: aligned,
          pageId: activePage.id,
          chapterId: activePage.chapterId,
          chapterLabel,
          pageNumber: activePage.pageNumber,
          savedAt: Date.now(),
        };
        setRawBookmark(nextMark);
        saveBeginningsBookmark(nextMark);
      }

      reportPageTurn?.(activePage?.chapterId ?? null);
    },
    [isDesktopSpread, pages, reportPageTurn, totalPages]
  );

  // Sync active book stage, chapter, and video state to Zara & Ash contextual engine
  useEffect(() => {
    const activePage = pages[pageCursor];
    reportBookState?.({
      bookOpen: stage === 'open',
      chapterId: stage === 'open' ? (activePage?.chapterId ?? null) : null,
      pageNumber: stage === 'open' ? (activePage?.pageNumber ?? null) : null,
    });
  }, [pageCursor, pages, reportBookState, stage]);

  useEffect(() => {
    reportVideoPlayback?.(videoPlaying);
  }, [reportVideoPlayback, videoPlaying]);

  const handlePlayTurnSfx = useCallback(() => playPageTurnSound(sfxEnabled), [sfxEnabled]);
  const handlePlayPickSfx = useCallback(() => playPagePickSound(sfxEnabled), [sfxEnabled]);
  const handlePlaySettleSfx = useCallback(() => playPageSettleSound(sfxEnabled), [sfxEnabled]);

  const physics = usePageTurnPhysics({
    isDesktopSpread,
    pageCursor,
    totalPages,
    reducedMotion,
    bookSurfaceRef,
    onCommitPageCursor: handleCommitPageCursor,
    onPlayTurnSound: handlePlayTurnSfx,
    onPlayPickSound: handlePlayPickSfx,
    onPlaySettleSound: handlePlaySettleSfx,
  });

  const { turnForward, turnBackward, turnToPageIndex } = physics;

  // Pause embedded video ONCE when a page turn starts (never on every animation frame)
  const isTurning = Boolean(physics.turn);
  const prevIsTurningRef = useRef(false);
  useEffect(() => {
    if (isTurning && !prevIsTurningRef.current) {
      setVideoPauseSignal((n) => n + 1);
    }
    prevIsTurningRef.current = isTurning;
  }, [isTurning]);

  // Keyboard navigation while book is open (ArrowLeft / ArrowRight / Escape exits focus mode)
  useEffect(() => {
    if (stage !== 'open' || lightboxState) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        turnForward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnBackward();
      } else if (e.key === 'Escape' && focusMode) {
        e.preventDefault();
        setFocusMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, lightboxState, turnForward, turnBackward, focusMode, setFocusMode]);

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    saveChronicleSfxEnabled(next);
  };

  const handleSaveManualBookmark = () => {
    const activePage = pages[pageCursor];
    if (!activePage) return;
    const chapterLabel = activePage.chapterTitle
      ? `Ch. ${activePage.chapterRoman} · ${activePage.chapterTitle}`
      : activePage.title;
    const nextMark: BeginningsBookmark = {
      pageIndex: pageCursor,
      pageId: activePage.id,
      chapterId: activePage.chapterId,
      chapterLabel,
      pageNumber: activePage.pageNumber,
      savedAt: Date.now(),
    };
    setRawBookmark(nextMark);
    saveBeginningsBookmark(nextMark);
    setBookmarkToast(`Saved bookmark · p. ${String(activePage.pageNumber).padStart(2, '0')}`);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setBookmarkToast(null);
      toastTimerRef.current = null;
    }, 2200);
  };

  const handleSelectChapter = useCallback(
    (chapterId: BeginningsChapterId) => {
      const idx = chapterStartPageIndex[chapterId] ?? contentsPageIndex;
      setVideoPauseSignal((n) => n + 1);
      turnToPageIndex(idx);
    },
    [chapterStartPageIndex, contentsPageIndex, turnToPageIndex]
  );

  const handleJumpToContents = useCallback(() => {
    setVideoPauseSignal((n) => n + 1);
    turnToPageIndex(contentsPageIndex);
  }, [contentsPageIndex, turnToPageIndex]);

  const handleJumpToContentsContinuation = useCallback(() => {
    setVideoPauseSignal((n) => n + 1);
    turnToPageIndex(contentsContinuationPageIndex);
  }, [contentsContinuationPageIndex, turnToPageIndex]);

  const handleCloseToCover = useCallback(() => {
    setVideoPauseSignal((n) => n + 1);
    setFirstGlanceSeekRequest(null);
    setTruthDareSeekRequest(null);
    setFocusMode(false);
    setStage('closed');
    handledChapterParamRef.current = null;
    if (searchParams.has('chapter')) {
      const next = new URLSearchParams(searchParams);
      next.delete('chapter');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, setFocusMode]);

  const handleUpdateChronicleMedia = useCallback(
    (id: string, patch: Partial<ChronicleMediaOverride>) => {
      setMediaOverrides((prev) => {
        const next = { ...prev, [id]: { ...(prev[id] || {}), ...patch } };
        saveMediaOverrides(next);
        return next;
      });
    },
    []
  );

  const handleOpenLightbox = useCallback((slides: LightboxSlide[], startIndex: number) => {
    setLightboxState({ slides, index: startIndex });
  }, []);

  const handleTriggerFirstGlanceMoment = useCallback(
    (time: number, unmute = true) => {
      const filmPageIdx = pages.findIndex((p) => p.kind === 'ch1-first-glance-film');
      const fireRequest = () => {
        setFirstGlanceSeekRequest({
          time,
          nonce: Date.now() + Math.random(),
          autoPlay: true,
          unmute,
        });
      };

      if (!isDesktopSpread && filmPageIdx >= 0 && pageCursor !== filmPageIdx) {
        turnToPageIndex(filmPageIdx);
        window.setTimeout(fireRequest, reducedMotion ? 60 : 520);
        return;
      }

      fireRequest();
    },
    [pages, isDesktopSpread, pageCursor, turnToPageIndex, reducedMotion]
  );

  const handleTriggerTruthDareMoment = useCallback(
    (time: number, unmute = true) => {
      const videoPageIdx = pages.findIndex((p) => p.kind === 'ch3-truth-dare-film');
      const fireRequest = () => {
        setTruthDareSeekRequest({
          time,
          nonce: Date.now() + Math.random(),
          autoPlay: true,
          unmute,
        });
      };

      // On mobile single-page view, turn to the Truth & Dare video page first
      if (!isDesktopSpread && videoPageIdx >= 0 && pageCursor !== videoPageIdx) {
        turnToPageIndex(videoPageIdx);
        window.setTimeout(fireRequest, reducedMotion ? 60 : 520);
        return;
      }

      fireRequest();
    },
    [pages, isDesktopSpread, pageCursor, turnToPageIndex, reducedMotion]
  );

  // Compute current active chapter & automatic page readout for reading toolbar
  const currentSpreadIndex = physics.currentSpread;
  const leftPage = isDesktopSpread ? pages[currentSpreadIndex * 2] : pages[pageCursor];
  const rightPage = isDesktopSpread ? pages[currentSpreadIndex * 2 + 1] : undefined;

  const activeChapterInfo = useMemo(() => {
    const refPage = rightPage?.chapterId ? rightPage : leftPage;
    if (refPage?.chapterId) {
      const def = BEGINNINGS_CHAPTERS.find((c) => c.id === refPage.chapterId);
      if (def) return `Chapter ${def.roman} · ${def.title}`;
    }
    if (
      leftPage?.kind === 'table-of-contents-1' ||
      leftPage?.kind === 'table-of-contents-2' ||
      rightPage?.kind === 'table-of-contents-1' ||
      rightPage?.kind === 'table-of-contents-2'
    ) {
      return 'Our Story · Table of Contents';
    }
    return 'Where It All Began';
  }, [leftPage, rightPage]);

  const pageReadout = isDesktopSpread
    ? rightPage
      ? `Pages ${String(leftPage.pageNumber).padStart(2, '0')}–${String(rightPage.pageNumber).padStart(2, '0')} of ${totalPages}`
      : `Page ${String(leftPage.pageNumber).padStart(2, '0')} of ${totalPages}`
    : `Page ${String(leftPage.pageNumber).padStart(2, '0')} of ${totalPages}`;

  const getVideoLoadTier = useCallback(
    (pageIndex: number, isPreviewLeaf = false): VideoLoadTier => {
      if (isPreviewLeaf) return 'turning-preview';
      if (stage !== 'open') return 'far';
      if (isDesktopSpread) {
        const spreadOfPage = Math.floor(pageIndex / 2);
        const dist = Math.abs(spreadOfPage - currentSpreadIndex);
        if (dist === 0) return 'active';
        if (dist === 1) return 'nearby';
        return 'far';
      }
      const dist = Math.abs(pageIndex - pageCursor);
      if (dist === 0) return 'active';
      if (dist === 1) return 'nearby';
      return 'far';
    },
    [stage, isDesktopSpread, currentSpreadIndex, pageCursor]
  );

  const renderPageNode = useCallback(
    (
      pageIndex: number,
      side: 'left' | 'right' | 'single',
      isPreviewLeaf = false
    ) => {
      const data = pages[pageIndex];
      if (!data) {
        return (
          <div
            key={`blank-page-${pageIndex}-${side}`}
            className="relative w-full h-full min-h-[550px] sm:min-h-[615px] lg:min-h-[650px] bg-gradient-to-br from-[#F7EBD5] via-[#EFE0C3] to-[#E5D1AD] paper-grain-surface flex flex-col items-center justify-center p-8 text-center"
            style={{
              boxShadow: 'inset 18px 0 26px -14px rgba(42, 16, 22, 0.24)',
            }}
          >
            <div className="pointer-events-none absolute inset-4 rounded-[4px] border border-[#9A743B]/35" />
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#8A673B]">
              Ex Libris · Sonakshi&apos;s Universe
            </p>
            <p className="mt-3 font-display italic text-2xl text-[#541524]">
              Where It All Began
            </p>
            <div className="mt-3 h-px w-16 bg-[#9A743B]/45" />
            <p className="mt-3 font-hand text-xl text-[#7A3540]">
              Kept with love, by Irfan.
            </p>
          </div>
        );
      }
      return (
        <BeginningsBookPage
          key={`${data.id}-${isPreviewLeaf ? 'leaf' : 'base'}`}
          page={data}
          chapterStartPageIndex={chapterStartPageIndex}
          side={side}
          videoLoadTier={getVideoLoadTier(pageIndex, isPreviewLeaf)}
          videoPauseSignal={videoPauseSignal}
          isVideoPlaying={videoPlaying}
          firstGlanceSeekRequest={
            data.kind === 'ch1-first-glance-film' && !isPreviewLeaf ? firstGlanceSeekRequest : null
          }
          onTriggerFirstGlanceMoment={handleTriggerFirstGlanceMoment}
          truthDareSeekRequest={
            data.kind === 'ch3-truth-dare-film' && !isPreviewLeaf ? truthDareSeekRequest : null
          }
          onTriggerTruthDareMoment={handleTriggerTruthDareMoment}
          onVideoPlaybackChange={setVideoPlaying}
          onUpdateChronicleMedia={handleUpdateChronicleMedia}
          onSelectChapter={handleSelectChapter}
          onOpenContents={handleJumpToContents}
          onOpenContentsContinuation={handleJumpToContentsContinuation}
          onCloseToCover={handleCloseToCover}
          onOpenLightbox={handleOpenLightbox}
        />
      );
    },
    [
      pages,
      chapterStartPageIndex,
      getVideoLoadTier,
      videoPauseSignal,
      videoPlaying,
      firstGlanceSeekRequest,
      handleTriggerFirstGlanceMoment,
      truthDareSeekRequest,
      handleTriggerTruthDareMoment,
      handleUpdateChronicleMedia,
      handleSelectChapter,
      handleJumpToContents,
      handleJumpToContentsContinuation,
      handleCloseToCover,
      handleOpenLightbox,
    ]
  );

  // Determine underlying & turning page indices during active 3D flip
  const activeTurn = physics.turn;
  const desktopTurn = activeTurn && activeTurn.mode === 'desktop' ? activeTurn : null;
  const mobileTurn = activeTurn && activeTurn.mode === 'mobile' ? activeTurn : null;

  const desktopBaseLeftIdx = desktopTurn
    ? desktopTurn.direction === 'next'
      ? desktopTurn.fromIndex * 2
      : desktopTurn.toIndex * 2
    : currentSpreadIndex * 2;
  const desktopBaseRightIdx = desktopTurn
    ? desktopTurn.direction === 'next'
      ? desktopTurn.toIndex * 2 + 1
      : desktopTurn.fromIndex * 2 + 1
    : currentSpreadIndex * 2 + 1;

  const desktopFrontIdx = desktopTurn
    ? desktopTurn.direction === 'next'
      ? desktopTurn.fromIndex * 2 + 1
      : desktopTurn.fromIndex * 2
    : -1;
  const desktopFrontSide: 'left' | 'right' =
    desktopTurn?.direction === 'next' ? 'right' : 'left';
  const desktopBackIdx = desktopTurn
    ? desktopTurn.direction === 'next'
      ? desktopTurn.toIndex * 2
      : desktopTurn.toIndex * 2 + 1
    : -1;
  const desktopBackSide: 'left' | 'right' =
    desktopTurn?.direction === 'next' ? 'left' : 'right';

  const mobileTopIdx = mobileTurn
    ? mobileTurn.direction === 'next'
      ? mobileTurn.fromIndex
      : mobileTurn.toIndex
    : -1;
  const mobileUnderIdx = mobileTurn
    ? mobileTurn.direction === 'next'
      ? mobileTurn.toIndex
      : mobileTurn.fromIndex
    : pageCursor;

  // Memoize rendered page elements by page indices so 60fps progress updates never re-render pages
  const desktopBaseLeftNode = useMemo(
    () => renderPageNode(desktopBaseLeftIdx, 'left'),
    [renderPageNode, desktopBaseLeftIdx]
  );
  const desktopBaseRightNode = useMemo(
    () => renderPageNode(desktopBaseRightIdx, 'right'),
    [renderPageNode, desktopBaseRightIdx]
  );
  const desktopTurningFrontNode = useMemo(
    () => (desktopFrontIdx >= 0 ? renderPageNode(desktopFrontIdx, desktopFrontSide, true) : null),
    [renderPageNode, desktopFrontIdx, desktopFrontSide]
  );
  const desktopTurningBackNode = useMemo(
    () => (desktopBackIdx >= 0 ? renderPageNode(desktopBackIdx, desktopBackSide, true) : null),
    [renderPageNode, desktopBackIdx, desktopBackSide]
  );
  const mobileTopNode = useMemo(
    () => (mobileTopIdx >= 0 ? renderPageNode(mobileTopIdx, 'single', true) : null),
    [renderPageNode, mobileTopIdx]
  );
  const mobileUnderNode = useMemo(
    () => renderPageNode(mobileUnderIdx, 'single'),
    [renderPageNode, mobileUnderIdx]
  );

  const isBookmarkedHere = Boolean(
    bookmark &&
      (bookmark.pageIndex === pageCursor ||
        (isDesktopSpread && bookmark.pageIndex === pageCursor + 1))
  );
  const bookmarkOnRightPage = Boolean(
    isDesktopSpread && bookmark && bookmark.pageIndex === pageCursor + 1
  );
  const activeChapterDef = useMemo(() => {
    const refPage = rightPage?.chapterId ? rightPage : leftPage;
    if (!refPage?.chapterId) return null;
    return BEGINNINGS_CHAPTERS.find((c) => c.id === refPage.chapterId) ?? null;
  }, [leftPage, rightPage]);

  return (
    <div
      data-pet-section="beginnings-book"
      className="w-full flex flex-col items-center justify-center"
    >
      {/* Gentle Cinema Dimming Backdrop Whenever an Embedded Film Plays */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-20 bg-[#070208]/72 transition-opacity ${
          reducedMotion ? 'duration-150' : 'duration-500'
        } ${stage === 'open' && videoPlaying ? 'opacity-100' : 'opacity-0'}`}
      />

      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div
            key="book-cover-stage"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <HardcoverBookCover
              bookmark={bookmark}
              isOpening={stage === 'opening'}
              onOpenFromStart={() => openBookAtIndex(0)}
              onContinueReading={() =>
                openBookAtIndex(bookmark ? bookmark.pageIndex : 0)
              }
              onSkipToContents={() => openBookAtIndex(contentsPageIndex)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="book-open-stage"
            initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-30 w-full mx-auto flex flex-col items-center gap-4 sm:gap-5 transition-[max-width] duration-300 ${
              focusMode ? 'max-w-[1140px]' : 'max-w-[1060px]'
            }`}
          >
            {/* Discreet Top Reading Toolbar */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2.5 px-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-pet-context="book-control"
                  data-pet-target="book-contents"
                  onClick={handleJumpToContents}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2C182]/32 bg-[#250A12]/80 hover:border-[#E2C182]/65 hover:bg-[#330E19] text-[#F5E7CE] text-[11px] tracking-[0.15em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <List className="w-3.5 h-3.5 text-[#E2C182]" aria-hidden="true" />
                  <span>Contents</span>
                </button>

                <button
                  type="button"
                  data-pet-context="book-control"
                  data-pet-target="book-cover"
                  onClick={handleCloseToCover}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2C182]/25 bg-[#250A12]/65 hover:border-[#E2C182]/55 text-[#E4CFAF] hover:text-[#FAF0DE] text-[11px] tracking-[0.15em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#E2C182]" aria-hidden="true" />
                  <span>Cover</span>
                </button>
              </div>

              {/* Current Chapter & Automatic Page Readout */}
              <div className="hidden md:flex items-center gap-2 text-xs text-[#E7D3B5]">
                <span className="font-display italic text-base text-[#FAF0DE]">
                  {activeChapterInfo}
                </span>
                <span className="text-[#E2C182]/45">·</span>
                <span className="tracking-[0.14em] uppercase text-[11px] tabular-nums text-[#D8BE9A]">
                  {pageReadout}
                </span>
              </div>

              {/* Bookmark, Focus Reading Mode & Paper-Turn Sound Controls */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-pet-context="book-control"
                  data-pet-target="book-bookmark"
                  onClick={handleSaveManualBookmark}
                  aria-label="Bookmark current page"
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isBookmarkedHere
                      ? 'border-[#E2C182]/65 bg-[#4B1524] text-[#FAF0DE]'
                      : 'border-[#E2C182]/25 bg-[#250A12]/65 hover:border-[#E2C182]/55 text-[#E4CFAF]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      isBookmarkedHere ? 'fill-[#E2C182] text-[#E2C182]' : 'text-[#E2C182]'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">
                    {bookmarkToast ? 'Saved' : 'Bookmark'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleFocusMode}
                  aria-pressed={focusMode}
                  aria-label={focusMode ? 'Exit focus reading mode' : 'Enter focus reading mode'}
                  title={focusMode ? 'Exit Focus Mode (Esc)' : 'Focus Reading Mode'}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    focusMode
                      ? 'border-[#E2C182]/75 bg-[#4B1524] text-[#FAF0DE]'
                      : 'border-[#E2C182]/25 bg-[#250A12]/65 hover:border-[#E2C182]/55 text-[#E4CFAF]'
                  }`}
                >
                  {focusMode ? (
                    <Minimize2 className="w-3.5 h-3.5 text-[#E2C182]" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="w-3.5 h-3.5 text-[#E2C182]" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{focusMode ? 'Exit Focus' : 'Focus'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleSfx}
                  aria-label={sfxEnabled ? 'Mute paper page-turn sound' : 'Enable paper page-turn sound'}
                  title={sfxEnabled ? 'Paper sound on' : 'Paper sound off'}
                  className="min-h-[40px] w-10 rounded-lg border border-[#E2C182]/25 bg-[#250A12]/65 hover:border-[#E2C182]/55 text-[#E2C182] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  {sfxEnabled ? (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-4 h-4 opacity-60" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Chapter & Page Readout */}
            <div className="md:hidden w-full flex items-center justify-between px-1 text-xs text-[#E7D3B5]">
              <span className="font-display italic text-[15px] text-[#FAF0DE] truncate">
                {activeChapterInfo}
              </span>
              <span className="text-[10px] tracking-[0.16em] uppercase tabular-nums text-[#D8BE9A] shrink-0 pl-2">
                {pageReadout}
              </span>
            </div>

            {/* PHYSICAL OPEN HARDCOVER BINDING FRAME */}
            <div className="relative w-full">
              {/* Tactile Burgundy & Gold Silk Ribbon Bookmark Peeking from Top Edge */}
              <AnimatePresence>
                {isBookmarkedHere && (
                  <motion.div
                    key={`silk-ribbon-${bookmark?.pageIndex ?? 0}`}
                    initial={reducedMotion ? false : { y: -12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={reducedMotion ? undefined : { y: -8, opacity: 0 }}
                    transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-[10px] z-30 drop-shadow-[0_8px_12px_rgba(0,0,0,0.55)] ${
                      isDesktopSpread
                        ? bookmarkOnRightPage
                          ? 'right-[11%]'
                          : 'left-[11%]'
                        : 'right-7'
                    }`}
                  >
                    <svg
                      width="28"
                      height="68"
                      viewBox="0 0 28 68"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <defs>
                        <linearGradient id="silkRibbonGrad" x1="0" y1="0" x2="28" y2="68" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#8F1D36" />
                          <stop offset="48%" stopColor="#6B1328" />
                          <stop offset="100%" stopColor="#4A0B1B" />
                        </linearGradient>
                        <linearGradient id="silkSheen" x1="0" y1="0" x2="28" y2="0" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="rgba(255,255,255,0.06)" />
                          <stop offset="42%" stopColor="rgba(255,232,210,0.22)" />
                          <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M2 0H26V65L14 55L2 65V0Z"
                        fill="url(#silkRibbonGrad)"
                      />
                      <path
                        d="M2 0H26V65L14 55L2 65V0Z"
                        fill="url(#silkSheen)"
                      />
                      {/* Gold woven selvedge threads */}
                      <line x1="5" y1="0" x2="5" y2="60" stroke="#E2C182" strokeOpacity="0.65" strokeWidth="1" />
                      <line x1="23" y1="0" x2="23" y2="60" stroke="#E2C182" strokeOpacity="0.65" strokeWidth="1" />
                      {/* Tiny gold star emboss */}
                      <path
                        d="M14 22L15.3 25.2L18.5 26.5L15.3 27.8L14 31L12.7 27.8L9.5 26.5L12.7 25.2L14 22Z"
                        fill="#E8C98F"
                        fillOpacity="0.9"
                      />
                    </svg>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Leather Hardcover Board Rim Surrounding the Open Parchment Spread */}
              <div
                ref={bookSurfaceRef}
                onTouchStart={physics.handleMobileTouchStart}
                onTouchMove={physics.handleMobileTouchMove}
                onTouchEnd={physics.handleMobileTouchEnd}
                onTouchCancel={physics.handleMobileTouchEnd}
                className={`relative w-full rounded-[14px] p-[8px] sm:p-[11px] bg-gradient-to-b from-[#541424] via-[#3A0C18] to-[#260710] border border-[#C9A462]/42 transition-shadow duration-500 ${
                  videoPlaying
                    ? 'shadow-[0_0_90px_-14px_rgba(226,193,130,0.24),0_28px_72px_-12px_rgba(0,0,0,0.95)]'
                    : 'shadow-[0_34px_84px_-18px_rgba(0,0,0,0.92),0_12px_32px_-10px_rgba(0,0,0,0.75)]'
                }`}
              >
                {/* Thin Gilded Paper Block Stack Visible on Left & Right Outer Edges (Desktop) */}
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute inset-y-[12px] left-[4px] w-[7px] rounded-l-[4px]"
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, #E8D5B5 0px, #E8D5B5 1.4px, #C7AA7C 1.4px, #C7AA7C 2.5px)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="hidden lg:block pointer-events-none absolute inset-y-[12px] right-[4px] w-[7px] rounded-r-[4px]"
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, #C7AA7C 0px, #C7AA7C 1.4px, #EFE0C4 1.4px, #EFE0C4 2.5px)',
                  }}
                />

                {/* DESKTOP TWO-PAGE HARDCOVER SPREAD (lg+) */}
                {isDesktopSpread ? (
                  <div
                    className="relative grid grid-cols-2 rounded-[7px] bg-[#F5E9D2]"
                    style={{ perspective: '2200px' }}
                  >
                    {/* Left Page */}
                    <div className="relative rounded-l-[7px] overflow-hidden border-r border-[#8E6C42]/28">
                      {desktopBaseLeftNode}
                    </div>

                    {/* Right Page */}
                    <div className="relative rounded-r-[7px] overflow-hidden">
                      {desktopBaseRightNode}
                    </div>

                    {/* Central Sewn Book Spine Gutter Crease */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 z-10"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(36, 12, 18, 0.16) 36%, rgba(24, 7, 12, 0.34) 50%, rgba(36, 12, 18, 0.16) 64%, transparent 100%)',
                      }}
                    />

                    {/* Live 3D Double-Sided Turning Parchment Leaf */}
                    {desktopTurn && desktopTurningFrontNode && desktopTurningBackNode && (
                      <RealisticTurningLeaf
                        turn={desktopTurn}
                        frontContent={desktopTurningFrontNode}
                        backContent={desktopTurningBackNode}
                      />
                    )}

                    {/* Four Tactile Outer Corner Peel Zones (stay mounted so pointer drags never drop) */}
                    <InteractiveCornerCurl
                      direction="next"
                      corner="bottom"
                      activeHover={physics.hoverCorner}
                      disabled={!physics.canGoNext}
                      hiddenVisual={Boolean(desktopTurn)}
                      onHoverChange={physics.setHoverCorner}
                      onPointerDown={(e) =>
                        physics.handleDesktopDragStart('next', e, 'bottom')
                      }
                      onPointerMove={physics.handleDesktopDragMove}
                      onPointerUp={physics.handleDesktopDragEnd}
                      onKeyboardTurn={physics.turnForward}
                    />
                    <InteractiveCornerCurl
                      direction="next"
                      corner="top"
                      activeHover={physics.hoverCorner}
                      disabled={!physics.canGoNext}
                      hiddenVisual={Boolean(desktopTurn)}
                      onHoverChange={physics.setHoverCorner}
                      onPointerDown={(e) =>
                        physics.handleDesktopDragStart('next', e, 'top')
                      }
                      onPointerMove={physics.handleDesktopDragMove}
                      onPointerUp={physics.handleDesktopDragEnd}
                      onKeyboardTurn={physics.turnForward}
                    />
                    <InteractiveCornerCurl
                      direction="prev"
                      corner="bottom"
                      activeHover={physics.hoverCorner}
                      disabled={!physics.canGoPrev}
                      hiddenVisual={Boolean(desktopTurn)}
                      onHoverChange={physics.setHoverCorner}
                      onPointerDown={(e) =>
                        physics.handleDesktopDragStart('prev', e, 'bottom')
                      }
                      onPointerMove={physics.handleDesktopDragMove}
                      onPointerUp={physics.handleDesktopDragEnd}
                      onKeyboardTurn={physics.turnBackward}
                    />
                    <InteractiveCornerCurl
                      direction="prev"
                      corner="top"
                      activeHover={physics.hoverCorner}
                      disabled={!physics.canGoPrev}
                      hiddenVisual={Boolean(desktopTurn)}
                      onHoverChange={physics.setHoverCorner}
                      onPointerDown={(e) =>
                        physics.handleDesktopDragStart('prev', e, 'top')
                      }
                      onPointerMove={physics.handleDesktopDragMove}
                      onPointerUp={physics.handleDesktopDragEnd}
                      onKeyboardTurn={physics.turnBackward}
                    />
                  </div>
                ) : (
                  /* MOBILE & TABLET SINGLE-PAGE TOUCH-SWIPE READER */
                  <div className="relative rounded-[7px] bg-[#F5E9D2]">
                    {mobileTurn && mobileTopNode ? (
                      <MobileTurningSheet
                        turn={mobileTurn}
                        topContent={mobileTopNode}
                        underContent={mobileUnderNode}
                      />
                    ) : (
                      <div className="rounded-[7px] overflow-hidden">{mobileUnderNode}</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Navigation Controls — Previous / 7-Chapter Jump / Next */}
            <div className="w-full flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={physics.turnBackward}
                disabled={!physics.canGoPrev}
                className="min-h-[46px] inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg border border-[#E2C182]/35 bg-[#250A12]/80 hover:border-[#E2C182]/70 hover:bg-[#350F1B] disabled:opacity-35 disabled:cursor-not-allowed text-[#FAF0DE] text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#E2C182]" aria-hidden="true" />
                <span>Previous</span>
              </button>

              {/* Subtle 7-Chapter Progress Indicator Buttons (Clickable to Jump) */}
              <div
                className="hidden sm:flex items-center gap-1.5"
                role="navigation"
                aria-label="Jump to chapter"
              >
                {BEGINNINGS_CHAPTERS.map((ch) => {
                  const isActiveCh =
                    leftPage?.chapterId === ch.id || rightPage?.chapterId === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectChapter(ch.id)}
                      title={`Chapter ${ch.roman}: ${ch.title}`}
                      aria-label={`Jump to Chapter ${ch.roman}: ${ch.title}`}
                      className={`min-h-[36px] px-2.5 rounded-md border text-[10px] tracking-[0.16em] uppercase transition-all cursor-pointer ${
                        isActiveCh
                          ? 'border-[#E2C182]/75 bg-[#4D1626] text-[#FAF0DE] font-medium'
                          : 'border-[#E2C182]/22 bg-[#220911]/60 hover:border-[#E2C182]/50 text-[#D7BEA1]'
                      }`}
                    >
                      {ch.roman}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={physics.turnForward}
                disabled={!physics.canGoNext}
                className="min-h-[46px] inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg border border-[#E2C182]/35 bg-[#250A12]/80 hover:border-[#E2C182]/70 hover:bg-[#350F1B] disabled:opacity-35 disabled:cursor-not-allowed text-[#FAF0DE] text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 text-[#E2C182]" aria-hidden="true" />
              </button>
            </div>

            {/* Mobile Scrollable Chapter Quick-Jump Strip (I–VII) */}
            <div
              className="sm:hidden w-full overflow-x-auto pb-0.5 -mx-1 px-1"
              role="navigation"
              aria-label="Jump to chapter on mobile"
            >
              <div className="flex items-center gap-1.5 w-max mx-auto">
                {BEGINNINGS_CHAPTERS.map((ch) => {
                  const isActiveCh =
                    leftPage?.chapterId === ch.id || rightPage?.chapterId === ch.id;
                  return (
                    <button
                      key={`mob-${ch.id}`}
                      type="button"
                      onClick={() => handleSelectChapter(ch.id)}
                      aria-label={`Jump to Chapter ${ch.roman}: ${ch.title}`}
                      className={`min-h-[40px] min-w-[42px] px-2.5 rounded-md border text-[11px] tracking-[0.16em] uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        isActiveCh
                          ? 'border-[#E2C182]/80 bg-[#4D1626] text-[#FAF0DE] font-semibold'
                          : 'border-[#E2C182]/24 bg-[#220911]/70 active:bg-[#3A101D] text-[#D7BEA1]'
                      }`}
                    >
                      {ch.roman}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personal Chapter Keepsake Bar (Favourite Heart & Private Margin Note) */}
            {activeChapterDef && (
              <div className="w-full max-w-2xl mx-auto rounded-xl border border-[#E2C182]/22 bg-[#210A11]/72 px-4 py-2">
                <MemoryKeepsakeBar
                  memoryId={`book:${activeChapterDef.id}`}
                  label={`Chapter ${activeChapterDef.roman}: ${activeChapterDef.title}`}
                  variant="dark"
                  compact
                />
              </div>
            )}

            {/* Subtle Tactile Hint & Bookmark Toast */}
            <div className="text-center min-h-[20px]">
              {bookmarkToast ? (
                <p className="text-xs tracking-[0.16em] uppercase text-[#E4C58A]">
                  {bookmarkToast}
                </p>
              ) : (
                <p className="text-[11px] tracking-[0.12em] text-[#CDB499]/70">
                  {isDesktopSpread
                    ? 'Drag any corner, use arrow keys, or tap Next to turn the pages.'
                    : 'Swipe across the page or tap Next to turn.'}
                </p>
              )}
            </div>

            {/* Chapter VII Expanded Interactive 26 October Travel Diary & Animated Bengaluru Map */}
            {activeChapterDef?.id === 'our-first-date' && (
              <FirstDateJourneyFolio
                active={stage === 'open'}
                pauseSignal={videoPauseSignal}
                onOpenLightbox={(slides, index) => setLightboxState({ slides, index })}
                onVideoPlaybackChange={setVideoPlaying}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Cinematic Lightbox for Book Photographs */}
      {lightboxState && (
        <MediaLightboxModal
          slides={lightboxState.slides}
          initialIndex={lightboxState.index}
          onClose={() => setLightboxState(null)}
        />
      )}
    </div>
  );
}
