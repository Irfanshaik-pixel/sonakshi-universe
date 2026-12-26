import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  BookMarked,
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Image as ImageIcon,
  List,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { MediaItem } from '../../types/archive';
import {
  ASSIGNABLE_MEDIA_SECTIONS,
  buildChronicleBook,
  CHRONICLE_BOOK_TITLE,
  collectChronicleMedia,
  markChronicleSectionVisited,
  readChronicleBookmarks,
  readClosingNote,
  readFirstFrameNarrative,
  readMediaOverrides,
  readSectionOverrides,
  readVisitedSections,
  saveClosingNote,
  saveFirstFrameNarrative,
  saveMediaOverrides,
  saveSectionOverrides,
  STORY_SECTION_ORDER,
  toggleChronicleBookmark,
  type ChronicleMediaItem,
  type ChronicleMediaOverride,
  type ChronicleSectionOverride,
  type StorySectionId,
} from '../../data/royalChronicle';
import {
  playBookOpenSound,
  playPagePickSound,
  playPageSettleSound,
  playPageTurnSound,
  readChronicleSfxEnabled,
  saveChronicleSfxEnabled,
} from './chronicleSound';
import { ClosedLeatherBookCover } from './ClosedLeatherBookCover';
import { ChroniclePageContent } from './ChroniclePageContent';
import { ChronicleSectionIllustration } from './ChronicleSectionIllustrations';
import { ChronicleTimelineRail } from './ChronicleTimelineRail';
import {
  InteractiveCornerCurl,
  MobileTurningSheet,
  RealisticTurningLeaf,
} from './RealisticTurningLeaf';
import { usePageTurnPhysics } from './usePageTurnPhysics';
import { CinematicPhotoViewerModal } from '../chapters/CinematicPhotoViewerModal';

interface RoyalChronicleBookProps {
  mediaItems: MediaItem[];
  onVideoPlayingChange?: (playing: boolean) => void;
}

function EndpaperLeaf() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-full min-h-[660px] flex items-center justify-center p-8"
      style={{
        background:
          'radial-gradient(ellipse at center, #3A121E 0%, #240912 72%, #16050B 100%)',
      }}
    >
      <div className="border border-[#C6A164]/30 rounded-lg p-8 text-center space-y-1.5">
        <p className="text-[10px] tracking-[0.26em] uppercase text-[#DFBE83]/75">
          Chapter I · Royal Chronicle
        </p>
        <p className="font-display italic text-lg text-[#E6D2B2]/85">
          {CHRONICLE_BOOK_TITLE}
        </p>
      </div>
    </div>
  );
}

/**
 * WHERE IT ALL BEGAN — A CHRONICLE OF LITTLE BEGINNINGS
 * Antique Indian royal chronicle with burgundy leather opening cover, eight-section
 * interactive Table of Contents, chronological visual timeline with illustrated markers,
 * eight distinct section opening pages & expandable memory workspaces, preserved
 * 10 September 2026 IKEA photos & optimised video in Section IV, 3D corner-drag page
 * turning, mobile finger peel, keyboard navigation, bookmarks, and independent paper SFX.
 */
export function RoyalChronicleBook({
  mediaItems,
  onVideoPlayingChange,
}: RoyalChronicleBookProps) {
  const reducedMotion = Boolean(useReducedMotion());

  const [mediaOverrides, setMediaOverrides] = useState<
    Record<string, ChronicleMediaOverride>
  >(() => readMediaOverrides());

  const [sectionOverrides, setSectionOverrides] = useState<
    Record<string, ChronicleSectionOverride>
  >(() => readSectionOverrides());

  const chronicleMedia = useMemo(
    () => collectChronicleMedia(mediaItems, mediaOverrides),
    [mediaItems, mediaOverrides]
  );

  const book = useMemo(
    () => buildChronicleBook(chronicleMedia, sectionOverrides),
    [chronicleMedia, sectionOverrides]
  );

  const {
    pages,
    sections,
    tocEntries,
    contentsPageIndex,
    sectionStartPageIndex,
    sectionFirstMemoryPageIndex,
  } = book;

  const chroniclePhotos = useMemo(
    () => chronicleMedia.filter((m) => m.mediaType === 'image'),
    [chronicleMedia]
  );

  const [isOpen, setIsOpen] = useState(false);
  const [isDesktopSpread, setIsDesktopSpread] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 900 : true
  );
  const [pageCursor, setPageCursor] = useState(0);

  const [bookmarks, setBookmarks] = useState<string[]>(() => readChronicleBookmarks());
  const [visitedSections, setVisitedSections] = useState<StorySectionId[]>(() =>
    readVisitedSections()
  );
  const [firstFrameNarrative, setFirstFrameNarrative] = useState<string>(() =>
    readFirstFrameNarrative()
  );
  const [closingNote, setClosingNote] = useState<string>(() => readClosingNote());
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => readChronicleSfxEnabled());

  const [activePanel, setActivePanel] = useState<'toc' | 'bookmarks' | 'organise' | null>(null);
  const [viewerPhotoIdx, setViewerPhotoIdx] = useState<number | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoPauseSignal, setVideoPauseSignal] = useState(0);

  const bookSurfaceRef = useRef<HTMLDivElement | null>(null);

  const handleVideoPlaybackChange = useCallback(
    (playing: boolean) => {
      setIsVideoPlaying(playing);
      onVideoPlayingChange?.(playing);
    },
    [onVideoPlayingChange]
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)');
    const onChange = () => setIsDesktopSpread(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (pageCursor >= pages.length) {
      setPageCursor(Math.max(0, pages.length - 1));
    }
  }, [pageCursor, pages.length]);

  const handleCommitPageCursor = useCallback((nextIdx: number) => {
    setPageCursor(nextIdx);
  }, []);

  const handlePlayTurnSound = useCallback(() => {
    playPageTurnSound(sfxEnabled);
  }, [sfxEnabled]);

  const handlePlayPickSound = useCallback(() => {
    playPagePickSound(sfxEnabled);
  }, [sfxEnabled]);

  const handlePlaySettleSound = useCallback(() => {
    playPageSettleSound(sfxEnabled);
  }, [sfxEnabled]);

  const {
    turn,
    hoverCorner,
    setHoverCorner,
    currentSpread,
    canGoPrev,
    canGoNext,
    turnForward,
    turnBackward,
    turnToPageIndex,
    handleDesktopDragStart,
    handleDesktopDragMove,
    handleDesktopDragEnd,
    handleMobileTouchStart,
    handleMobileTouchMove,
    handleMobileTouchEnd,
  } = usePageTurnPhysics({
    isDesktopSpread,
    pageCursor,
    totalPages: pages.length,
    reducedMotion,
    bookSurfaceRef,
    onCommitPageCursor: handleCommitPageCursor,
    onPlayTurnSound: handlePlayTurnSound,
    onPlayPickSound: handlePlayPickSound,
    onPlaySettleSound: handlePlaySettleSound,
  });

  // Pause active video cleanly before any 3D turn starts
  useEffect(() => {
    if (turn && isVideoPlaying) {
      setVideoPauseSignal((s) => s + 1);
    }
  }, [turn, isVideoPlaying]);

  const leftPageIndex = currentSpread * 2;
  const rightPageIndex = Math.min(leftPageIndex + 1, pages.length - 1);

  const activeSinglePage = pages[pageCursor] ?? pages[0];
  const leftPage = pages[leftPageIndex] ?? pages[0];
  const rightPage = pages[rightPageIndex] ?? pages[pages.length - 1];

  // Determine active story section (I–VIII) for timeline highlight & section prev/next
  const activeStorySectionId: StorySectionId | null = useMemo(() => {
    if (isDesktopSpread) {
      return leftPage.storySectionId ?? rightPage.storySectionId ?? null;
    }
    return activeSinglePage.storySectionId ?? null;
  }, [isDesktopSpread, leftPage.storySectionId, rightPage.storySectionId, activeSinglePage.storySectionId]);

  // Gently record explored sections for the chronological timeline marker
  useEffect(() => {
    if (!isOpen || !activeStorySectionId) return;
    setVisitedSections((prev) =>
      prev.includes(activeStorySectionId)
        ? prev
        : markChronicleSectionVisited(activeStorySectionId)
    );
  }, [isOpen, activeStorySectionId]);

  const activeSectionOrderIdx = activeStorySectionId
    ? STORY_SECTION_ORDER.indexOf(activeStorySectionId)
    : -1;

  const navigateToPageIndex = useCallback(
    (targetIdx: number) => {
      setActivePanel(null);
      turnToPageIndex(targetIdx);
    },
    [turnToPageIndex]
  );

  const handleSelectSection = useCallback(
    (sectionId: StorySectionId) => {
      const target = sectionStartPageIndex[sectionId];
      if (typeof target === 'number') {
        navigateToPageIndex(target);
      }
    },
    [sectionStartPageIndex, navigateToPageIndex]
  );

  const handlePrevSection = useCallback(() => {
    if (activeSectionOrderIdx > 0) {
      handleSelectSection(STORY_SECTION_ORDER[activeSectionOrderIdx - 1]);
    } else if (activeSectionOrderIdx === 0) {
      navigateToPageIndex(isDesktopSpread ? 0 : contentsPageIndex);
    }
  }, [activeSectionOrderIdx, handleSelectSection, navigateToPageIndex, isDesktopSpread, contentsPageIndex]);

  const handleNextSection = useCallback(() => {
    if (activeSectionOrderIdx < 0) {
      handleSelectSection(STORY_SECTION_ORDER[0]);
    } else if (activeSectionOrderIdx < STORY_SECTION_ORDER.length - 1) {
      handleSelectSection(STORY_SECTION_ORDER[activeSectionOrderIdx + 1]);
    }
  }, [activeSectionOrderIdx, handleSelectSection]);

  const canPrevSection = activeSectionOrderIdx >= 0;
  const canNextSection = activeSectionOrderIdx < STORY_SECTION_ORDER.length - 1;

  // Open cover directly to the Table of Contents (Spread 0 shows Frontispiece + Contents on desktop;
  // mobile opens straight onto the Table of Contents leaf)
  const handleBookOpened = useCallback(() => {
    setPageCursor(isDesktopSpread ? 0 : contentsPageIndex);
    setIsOpen(true);
  }, [isDesktopSpread, contentsPageIndex]);

  const handleContinueFromFirstFrame = useCallback(() => {
    if (canGoNext) {
      turnForward();
    }
  }, [canGoNext, turnForward]);

  // Keyboard arrow navigation when book is open and photo viewer is closed
  useEffect(() => {
    if (!isOpen || viewerPhotoIdx !== null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        turnForward();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        turnBackward();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, viewerPhotoIdx, turnForward, turnBackward]);

  const handleUpdateMedia = useCallback(
    (mediaId: string, patch: Partial<ChronicleMediaOverride>) => {
      setMediaOverrides((prev) => {
        const next = {
          ...prev,
          [mediaId]: {
            ...prev[mediaId],
            ...patch,
          },
        };
        return saveMediaOverrides(next);
      });
    },
    []
  );

  const handleUpdateSection = useCallback(
    (sectionId: StorySectionId, patch: Partial<ChronicleSectionOverride>) => {
      setSectionOverrides((prev) => {
        const next = {
          ...prev,
          [sectionId]: {
            ...prev[sectionId],
            ...patch,
          },
        };
        return saveSectionOverrides(next);
      });
    },
    []
  );

  const handleMoveSequence = (mediaId: string, direction: 'up' | 'down') => {
    const idx = chronicleMedia.findIndex((m) => m.id === mediaId);
    if (idx < 0) return;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= chronicleMedia.length) return;

    const reordered = [...chronicleMedia];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, moved);

    setMediaOverrides((prev) => {
      const next = { ...prev };
      reordered.forEach((item, orderIdx) => {
        next[item.id] = {
          ...next[item.id],
          sequencePosition: (orderIdx + 1) * 10,
        };
      });
      return saveMediaOverrides(next);
    });
  };

  const handleMoveSection = (mediaId: string, sectionId: StorySectionId) => {
    handleUpdateMedia(mediaId, { sectionId });
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    saveChronicleSfxEnabled(next);
  };

  const activeBookmarkPageId = isDesktopSpread ? leftPage.id : activeSinglePage.id;
  const isCurrentBookmarked = bookmarks.includes(activeBookmarkPageId);

  const handleToggleBookmark = () => {
    setBookmarks(toggleChronicleBookmark(activeBookmarkPageId));
  };

  const handleSaveFirstFrameNarrative = useCallback((text: string) => {
    setFirstFrameNarrative(text);
    saveFirstFrameNarrative(text);
  }, []);

  const handleSaveClosingNote = useCallback((note: string) => {
    setClosingNote(note);
    saveClosingNote(note);
  }, []);

  const handleOpenPhoto = useCallback(
    (photo: ChronicleMediaItem) => {
      const idx = chroniclePhotos.findIndex((p) => p.id === photo.id);
      setViewerPhotoIdx(idx >= 0 ? idx : 0);
    },
    [chroniclePhotos]
  );

  const handleReturnToContents = useCallback(() => {
    navigateToPageIndex(isDesktopSpread ? 0 : contentsPageIndex);
  }, [navigateToPageIndex, isDesktopSpread, contentsPageIndex]);

  const handleOpenOrganiser = useCallback(() => {
    setActivePanel('organise');
  }, []);

  const shouldLoadPageIndex = (idx: number) => Math.abs(idx - pageCursor) <= 3;

  const getVideoLoadTier = (idx: number): 'active' | 'nearby' | 'far' => {
    if (isDesktopSpread) {
      if (idx === leftPageIndex || idx === rightPageIndex) return 'active';
      if (Math.abs(idx - leftPageIndex) <= 2 || Math.abs(idx - rightPageIndex) <= 2) {
        return 'nearby';
      }
      return 'far';
    }
    if (idx === pageCursor) return 'active';
    if (Math.abs(idx - pageCursor) === 1) return 'nearby';
    return 'far';
  };

  const sharedPageProps = useMemo(
    () => ({
      sections,
      tocEntries,
      visitedSections,
      sectionStartPageIndex,
      sectionFirstMemoryPageIndex,
      videoPauseSignal,
      onVideoPlaybackChange: handleVideoPlaybackChange,
      firstFrameNarrative,
      closingNote,
      onUpdateMedia: handleUpdateMedia,
      onUpdateSection: handleUpdateSection,
      onSaveFirstFrameNarrative: handleSaveFirstFrameNarrative,
      onSaveClosingNote: handleSaveClosingNote,
      onOpenPhoto: handleOpenPhoto,
      onContinueFromFirstFrame: handleContinueFromFirstFrame,
      onNavigateToPageIndex: navigateToPageIndex,
      onOpenOrganiser: handleOpenOrganiser,
      onReturnToStart: handleReturnToContents,
    }),
    [
      sections,
      tocEntries,
      visitedSections,
      sectionStartPageIndex,
      sectionFirstMemoryPageIndex,
      videoPauseSignal,
      handleVideoPlaybackChange,
      firstFrameNarrative,
      closingNote,
      handleUpdateMedia,
      handleUpdateSection,
      handleSaveFirstFrameNarrative,
      handleSaveClosingNote,
      handleOpenPhoto,
      handleContinueFromFirstFrame,
      navigateToPageIndex,
      handleOpenOrganiser,
      handleReturnToContents,
    ]
  );

  const renderDesktopSpread = () => {
    const desktopTurn = turn && turn.mode === 'desktop' ? turn : null;

    let baseLeftIdx = leftPageIndex;
    let baseRightIdx = rightPageIndex;
    let turningFrontNode: React.ReactNode = null;
    let turningBackNode: React.ReactNode = null;

    const isOddEndSpread = (spreadIdx: number) =>
      pages.length % 2 === 1 && spreadIdx * 2 === pages.length - 1;

    if (desktopTurn) {
      if (desktopTurn.direction === 'next') {
        baseLeftIdx = desktopTurn.fromIndex * 2;
        baseRightIdx = Math.min(desktopTurn.toIndex * 2 + 1, pages.length - 1);

        const frontIdx = Math.min(desktopTurn.fromIndex * 2 + 1, pages.length - 1);
        const backIsEndpaper = isOddEndSpread(desktopTurn.toIndex);
        const backIdx = desktopTurn.toIndex * 2;

        turningFrontNode = (
          <ChroniclePageContent
            page={pages[frontIdx]}
            side="right"
            isBookmarked={bookmarks.includes(pages[frontIdx].id)}
            shouldLoadMedia={true}
            videoLoadTier="turning-preview"
            {...sharedPageProps}
          />
        );
        turningBackNode = backIsEndpaper ? (
          <EndpaperLeaf />
        ) : (
          <ChroniclePageContent
            page={pages[backIdx]}
            side="left"
            isBookmarked={bookmarks.includes(pages[backIdx].id)}
            shouldLoadMedia={true}
            videoLoadTier="turning-preview"
            {...sharedPageProps}
          />
        );
      } else {
        baseLeftIdx = desktopTurn.toIndex * 2;
        baseRightIdx = Math.min(desktopTurn.fromIndex * 2 + 1, pages.length - 1);

        const frontIsEndpaper = isOddEndSpread(desktopTurn.fromIndex);
        const frontIdx = desktopTurn.fromIndex * 2;
        const backIdx = Math.min(desktopTurn.toIndex * 2 + 1, pages.length - 1);

        turningFrontNode = frontIsEndpaper ? (
          <EndpaperLeaf />
        ) : (
          <ChroniclePageContent
            page={pages[frontIdx]}
            side="left"
            isBookmarked={bookmarks.includes(pages[frontIdx].id)}
            shouldLoadMedia={true}
            videoLoadTier="turning-preview"
            {...sharedPageProps}
          />
        );
        turningBackNode = (
          <ChroniclePageContent
            page={pages[backIdx]}
            side="right"
            isBookmarked={bookmarks.includes(pages[backIdx].id)}
            shouldLoadMedia={true}
            videoLoadTier="turning-preview"
            {...sharedPageProps}
          />
        );
      }
    }

    const baseLeftPage = pages[baseLeftIdx] ?? pages[0];
    const baseRightPage = pages[baseRightIdx] ?? pages[pages.length - 1];
    const showLeftEndpaper =
      (!desktopTurn && isOddEndSpread(currentSpread)) ||
      (desktopTurn?.direction === 'prev' && isOddEndSpread(desktopTurn.toIndex));

    const use3DStage = Boolean(desktopTurn) || !isVideoPlaying;

    return (
      <div
        ref={bookSurfaceRef}
        className={`relative mx-auto w-full max-w-[1100px] rounded-[20px] p-3 sm:p-4 bg-gradient-to-b from-[#421221] via-[#2B0A14] to-[#1A050C] border border-[#C6A164]/45 ${
          isVideoPlaying ? 'shadow-xl' : 'shadow-[0_32px_85px_-20px_rgba(0,0,0,0.9)]'
        }`}
        style={use3DStage ? { perspective: '2200px' } : undefined}
      >
        {/* Layered parchment page-block thickness edges */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-5 left-1.5 w-2 rounded-l bg-gradient-to-r from-[#BDA47C] via-[#F2E6CE] to-[#D1BC96]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-5 right-1.5 w-2 rounded-r bg-gradient-to-l from-[#BDA47C] via-[#F2E6CE] to-[#D1BC96]"
        />

        <div
          className="relative grid grid-cols-2 rounded-[10px] overflow-hidden shadow-[inset_0_0_24px_rgba(32,12,18,0.22)]"
          style={use3DStage ? { transformStyle: 'preserve-3d' } : undefined}
        >
          {/* Base Left Page */}
          <div className="relative border-r border-[#7A5E42]/25">
            {showLeftEndpaper ? (
              <EndpaperLeaf />
            ) : (
              <ChroniclePageContent
                page={baseLeftPage}
                side="left"
                isBookmarked={bookmarks.includes(baseLeftPage.id)}
                shouldLoadMedia={shouldLoadPageIndex(baseLeftIdx)}
                videoLoadTier={desktopTurn ? 'turning-preview' : getVideoLoadTier(baseLeftIdx)}
                {...sharedPageProps}
              />
            )}
          </div>

          {/* Base Right Page */}
          <div className="relative">
            <ChroniclePageContent
              page={baseRightPage}
              side="right"
              isBookmarked={bookmarks.includes(baseRightPage.id)}
              shouldLoadMedia={shouldLoadPageIndex(baseRightIdx)}
              videoLoadTier={desktopTurn ? 'turning-preview' : getVideoLoadTier(baseRightIdx)}
              {...sharedPageProps}
            />
          </div>

          {/* Central Stitched Binding Crease */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 z-20"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(35,15,20,0.18) 38%, rgba(20,7,12,0.34) 50%, rgba(35,15,20,0.18) 62%, transparent 100%)',
            }}
          />

          {/* Realistic 3D Turning Leaf */}
          {desktopTurn && turningFrontNode && turningBackNode && (
            <RealisticTurningLeaf
              turn={desktopTurn}
              frontContent={turningFrontNode}
              backContent={turningBackNode}
            />
          )}

          {/* Outer Margin Drag Strips */}
          {canGoPrev && (
            <div
              role="button"
              tabIndex={-1}
              aria-label="Drag left margin to turn page backward"
              onPointerDown={(e) => handleDesktopDragStart('prev', e)}
              onPointerMove={handleDesktopDragMove}
              onPointerUp={handleDesktopDragEnd}
              onPointerCancel={handleDesktopDragEnd}
              className="absolute top-20 bottom-20 left-0 w-9 z-30 cursor-grab active:cursor-grabbing touch-none"
            />
          )}
          {canGoNext && (
            <div
              role="button"
              tabIndex={-1}
              aria-label="Drag right margin to turn page forward"
              onPointerDown={(e) => handleDesktopDragStart('next', e)}
              onPointerMove={handleDesktopDragMove}
              onPointerUp={handleDesktopDragEnd}
              onPointerCancel={handleDesktopDragEnd}
              className="absolute top-20 bottom-20 right-0 w-9 z-30 cursor-grab active:cursor-grabbing touch-none"
            />
          )}

          {/* Four Interactive Corner Curl Hotzones */}
          <InteractiveCornerCurl
            direction="prev"
            corner="top"
            activeHover={hoverCorner}
            disabled={!canGoPrev}
            hiddenVisual={Boolean(desktopTurn)}
            onHoverChange={setHoverCorner}
            onPointerDown={(e) => handleDesktopDragStart('prev', e, 'top')}
            onPointerMove={handleDesktopDragMove}
            onPointerUp={handleDesktopDragEnd}
            onKeyboardTurn={turnBackward}
          />
          <InteractiveCornerCurl
            direction="prev"
            corner="bottom"
            activeHover={hoverCorner}
            disabled={!canGoPrev}
            hiddenVisual={Boolean(desktopTurn)}
            onHoverChange={setHoverCorner}
            onPointerDown={(e) => handleDesktopDragStart('prev', e, 'bottom')}
            onPointerMove={handleDesktopDragMove}
            onPointerUp={handleDesktopDragEnd}
            onKeyboardTurn={turnBackward}
          />
          <InteractiveCornerCurl
            direction="next"
            corner="top"
            activeHover={hoverCorner}
            disabled={!canGoNext}
            hiddenVisual={Boolean(desktopTurn)}
            onHoverChange={setHoverCorner}
            onPointerDown={(e) => handleDesktopDragStart('next', e, 'top')}
            onPointerMove={handleDesktopDragMove}
            onPointerUp={handleDesktopDragEnd}
            onKeyboardTurn={turnForward}
          />
          <InteractiveCornerCurl
            direction="next"
            corner="bottom"
            activeHover={hoverCorner}
            disabled={!canGoNext}
            hiddenVisual={Boolean(desktopTurn)}
            onHoverChange={setHoverCorner}
            onPointerDown={(e) => handleDesktopDragStart('next', e, 'bottom')}
            onPointerMove={handleDesktopDragMove}
            onPointerUp={handleDesktopDragEnd}
            onKeyboardTurn={turnForward}
          />
        </div>
      </div>
    );
  };

  const renderMobileSinglePage = () => {
    const mobileTurn = turn && turn.mode === 'mobile' ? turn : null;

    return (
      <div
        ref={bookSurfaceRef}
        onTouchStart={handleMobileTouchStart}
        onTouchMove={handleMobileTouchMove}
        onTouchEnd={handleMobileTouchEnd}
        onTouchCancel={handleMobileTouchEnd}
        className={`relative mx-auto w-full max-w-[490px] rounded-[18px] p-2.5 bg-gradient-to-b from-[#421221] via-[#2B0A14] to-[#1A050C] border border-[#C6A164]/45 ${
          isVideoPlaying ? 'shadow-lg' : 'shadow-[0_24px_70px_-18px_rgba(0,0,0,0.88)]'
        }`}
      >
        <div className="relative rounded-[10px] overflow-hidden">
          {mobileTurn ? (
            <MobileTurningSheet
              turn={mobileTurn}
              topContent={
                <ChroniclePageContent
                  page={
                    pages[
                      mobileTurn.direction === 'next'
                        ? mobileTurn.fromIndex
                        : mobileTurn.toIndex
                    ] ?? activeSinglePage
                  }
                  side="single"
                  isBookmarked={bookmarks.includes(
                    (
                      pages[
                        mobileTurn.direction === 'next'
                          ? mobileTurn.fromIndex
                          : mobileTurn.toIndex
                      ] ?? activeSinglePage
                    ).id
                  )}
                  shouldLoadMedia={true}
                  videoLoadTier="turning-preview"
                  {...sharedPageProps}
                />
              }
              underContent={
                <ChroniclePageContent
                  page={
                    pages[
                      mobileTurn.direction === 'next'
                        ? mobileTurn.toIndex
                        : mobileTurn.fromIndex
                    ] ?? activeSinglePage
                  }
                  side="single"
                  isBookmarked={bookmarks.includes(
                    (
                      pages[
                        mobileTurn.direction === 'next'
                          ? mobileTurn.toIndex
                          : mobileTurn.fromIndex
                      ] ?? activeSinglePage
                    ).id
                  )}
                  shouldLoadMedia={true}
                  videoLoadTier="turning-preview"
                  {...sharedPageProps}
                />
              }
            />
          ) : (
            <div className="relative">
              <ChroniclePageContent
                page={activeSinglePage}
                side="single"
                isBookmarked={bookmarks.includes(activeSinglePage.id)}
                shouldLoadMedia={true}
                videoLoadTier={getVideoLoadTier(pageCursor)}
                {...sharedPageProps}
              />

              {canGoNext && (
                <button
                  type="button"
                  onClick={turnForward}
                  aria-label="Turn to next page"
                  className="absolute bottom-0 right-0 w-12 h-12 z-20 cursor-pointer focus:outline-none"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 right-0 w-8 h-8 opacity-75"
                    style={{
                      background:
                        'linear-gradient(315deg, rgba(44,18,24,0.22) 0%, rgba(164,128,76,0.45) 45%, #F9EFE0 50%, transparent 54%)',
                    }}
                  />
                </button>
              )}
              {canGoPrev && (
                <button
                  type="button"
                  onClick={turnBackward}
                  aria-label="Turn to previous page"
                  className="absolute bottom-0 left-0 w-12 h-12 z-20 cursor-pointer focus:outline-none"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 w-8 h-8 opacity-55"
                    style={{
                      background:
                        'linear-gradient(45deg, rgba(44,18,24,0.2) 0%, rgba(164,128,76,0.4) 45%, #F9EFE0 50%, transparent 54%)',
                    }}
                  />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const pageCounterText = isDesktopSpread
    ? leftPageIndex === rightPageIndex
      ? `Page ${leftPageIndex + 1} of ${pages.length}`
      : `Pages ${leftPageIndex + 1}–${rightPageIndex + 1} of ${pages.length}`
    : `Page ${pageCursor + 1} of ${pages.length}`;

  const viewerSlides = useMemo(
    () =>
      chroniclePhotos.map((p) => ({
        src: p.src,
        alt: p.alt,
        heading: p.title || sections[p.sectionId].title,
        caption: [p.dateLabel, p.caption].filter(Boolean).join(' — '),
        width: p.width,
        height: p.height,
      })),
    [chroniclePhotos, sections]
  );

  return (
    <div
      className={`relative rounded-[28px] border border-[#C6A164]/28 overflow-hidden px-3.5 sm:px-6 lg:px-8 py-6 sm:py-9 ${
        isVideoPlaying ? 'shadow-xl' : 'shadow-[0_32px_95px_-26px_rgba(0,0,0,0.88)]'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 90% 70% at 50% 35%, #260E19 0%, #150811 58%, #0A040A 100%)',
      }}
    >
      {!isVideoPlaying && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 50% at 50% 0%, rgba(230, 199, 156, 0.08), transparent 65%)',
          }}
        />
      )}

      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.div
            key="closed-book"
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35 }}
          >
            <ClosedLeatherBookCover
              onOpened={handleBookOpened}
              onSkipAnimation={handleBookOpened}
              onPlayOpenSound={() => playBookOpenSound(sfxEnabled)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="open-book"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 space-y-5"
          >
            {/* Chronological Visual Timeline Connecting All Eight Sections */}
            <ChronicleTimelineRail
              tocEntries={tocEntries}
              activeSectionId={activeStorySectionId}
              visitedSections={visitedSections}
              onSelectSection={handleSelectSection}
              onPrevSection={handlePrevSection}
              onNextSection={handleNextSection}
              canPrevSection={canPrevSection}
              canNextSection={canNextSection}
            />

            {/* Open Leather-Bound Parchment Book */}
            {isDesktopSpread ? renderDesktopSpread() : renderMobileSinglePage()}

            {/* Unobtrusive Reading Bar */}
            <nav
              aria-label="Chronicle book navigation"
              className="mx-auto max-w-[1100px] flex flex-wrap items-center justify-between gap-2.5 pt-1"
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={turnBackward}
                  disabled={!canGoPrev}
                  aria-label="Previous page"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6C79C]/30 bg-[#1B0B14]/85 text-[#F4E6CF] hover:border-[#E6C79C] disabled:opacity-35 disabled:cursor-not-allowed transition-colors text-xs tracking-[0.14em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4 text-[#E6C79C]" aria-hidden="true" />
                  <span className="hidden sm:inline">Prev Page</span>
                </button>

                <span className="px-2.5 py-2 text-xs tracking-[0.15em] uppercase text-[#E6C79C] tabular-nums whitespace-nowrap">
                  {pageCounterText}
                </span>

                <button
                  type="button"
                  onClick={turnForward}
                  disabled={!canGoNext}
                  aria-label="Next page"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6C79C]/30 bg-[#1B0B14]/85 text-[#F4E6CF] hover:border-[#E6C79C] disabled:opacity-35 disabled:cursor-not-allowed transition-colors text-xs tracking-[0.14em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="hidden sm:inline">Next Page</span>
                  <ChevronRight className="w-4 h-4 text-[#E6C79C]" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleReturnToContents}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6C79C]/25 bg-[#1B0B14]/85 text-[#E8D8C0] hover:border-[#E6C79C]/65 transition-colors text-xs tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <List className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                  <span>Index Leaf</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActivePanel((p) => (p === 'toc' ? null : 'toc'))}
                  aria-expanded={activePanel === 'toc'}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePanel === 'toc'
                      ? 'border-[#E6C79C] bg-[#E6C79C]/15 text-[#FFF5E2]'
                      : 'border-[#E6C79C]/25 bg-[#1B0B14]/85 text-[#E8D8C0] hover:border-[#E6C79C]/60'
                  }`}
                >
                  <span>All 8 Sections</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActivePanel((p) => (p === 'organise' ? null : 'organise'))
                  }
                  aria-expanded={activePanel === 'organise'}
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePanel === 'organise'
                      ? 'border-[#E6C79C] bg-[#E6C79C]/15 text-[#FFF5E2]'
                      : 'border-[#E6C79C]/25 bg-[#1B0B14]/85 text-[#E8D8C0] hover:border-[#E6C79C]/60'
                  }`}
                >
                  <SlidersHorizontal
                    className="w-3.5 h-3.5 text-[#E6C79C]"
                    aria-hidden="true"
                  />
                  <span>Organise</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleBookmark}
                  aria-pressed={isCurrentBookmarked}
                  aria-label={
                    isCurrentBookmarked
                      ? 'Remove bookmark from this page'
                      : 'Bookmark this page'
                  }
                  className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCurrentBookmarked
                      ? 'border-[#E6C79C] bg-[#6E2133]/85 text-[#FFF5E2]'
                      : 'border-[#E6C79C]/25 bg-[#1B0B14]/85 text-[#E8D8C0] hover:border-[#E6C79C]/60'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 text-[#E6C79C] ${
                      isCurrentBookmarked ? 'fill-[#E6C79C]' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span className="hidden md:inline">
                    {isCurrentBookmarked ? 'Saved' : 'Bookmark'}
                  </span>
                </button>

                {bookmarks.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setActivePanel((p) => (p === 'bookmarks' ? null : 'bookmarks'))
                    }
                    aria-expanded={activePanel === 'bookmarks'}
                    className={`min-h-[40px] inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border text-xs tracking-[0.12em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activePanel === 'bookmarks'
                        ? 'border-[#E6C79C] bg-[#E6C79C]/15 text-[#FFF5E2]'
                        : 'border-[#E6C79C]/25 bg-[#1B0B14]/85 text-[#E8D8C0] hover:border-[#E6C79C]/60'
                    }`}
                  >
                    <BookMarked className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                    <span className="tabular-nums">{bookmarks.length}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleSfx}
                  aria-pressed={sfxEnabled}
                  aria-label={
                    sfxEnabled
                      ? 'Mute subtle page-turn sound effects'
                      : 'Enable subtle page-turn sound effects'
                  }
                  title="Page-turn sound effects (independent of background music)"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-[#E6C79C]/25 bg-[#1B0B14]/85 text-[#E8D8C0] hover:border-[#E6C79C]/60 transition-colors text-xs tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {sfxEnabled ? (
                    <Volume2 className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-[#C4B7CE]/70" aria-hidden="true" />
                  )}
                  <span className="hidden xl:inline">Paper SFX</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playBookOpenSound(sfxEnabled);
                    setIsOpen(false);
                    setActivePanel(null);
                  }}
                  aria-label="Close leather cover"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-white/14 bg-[#140810]/80 text-[#C8B9AE] hover:text-[#F7F1EB] hover:border-[#E6C79C]/45 transition-colors text-xs tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">Cover</span>
                </button>
              </div>
            </nav>

            <p className="text-center text-[11px] tracking-[0.14em] uppercase text-[#C4B7CE]/70">
              {isDesktopSpread
                ? 'Hover & drag any page corner or margin, click timeline markers, or use ← / → keys'
                : 'Swipe across parchment to peel pages, or tap timeline markers & corners'}
            </p>

            {/* Expandable Drawers Below Book: Eight-Section Directory, Bookmarks & Media Organiser */}
            <AnimatePresence mode="wait">
              {activePanel === 'toc' && (
                <motion.div
                  key="panel-toc"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.22 }}
                  className="mx-auto max-w-[1100px] rounded-xl border border-[#E6C79C]/30 bg-[#170A13]/95 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <p className="text-xs tracking-[0.2em] uppercase text-[#E6C79C]">
                      Eight Chronological Sections
                    </p>
                    <button
                      type="button"
                      onClick={() => setActivePanel(null)}
                      aria-label="Close section index"
                      className="text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {tocEntries.map((entry) => {
                      const isCurrentSection = activeStorySectionId === entry.section.id;
                      const isVisited = visitedSections.includes(entry.section.id);

                      return (
                        <button
                          key={entry.section.id}
                          type="button"
                          onClick={() => navigateToPageIndex(entry.startPageIndex)}
                          className={`min-h-[60px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                            isCurrentSection
                              ? 'border-[#E6C79C]/75 bg-[#E6C79C]/14 text-[#FFF4E0]'
                              : 'border-white/10 bg-white/[0.02] text-[#D7C7BE] hover:border-[#E6C79C]/45'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-full border border-[#E6C79C]/35 bg-[#2A101D] flex items-center justify-center shrink-0">
                              <ChronicleSectionIllustration
                                motif={entry.section.motif}
                                accentHex="#DFBE83"
                                variant="medallion"
                                className="w-7 h-7"
                              />
                            </span>
                            <div className="min-w-0">
                              <p className="font-display text-base leading-tight truncate">
                                <span className="text-[#E6C79C] mr-1.5">
                                  {entry.section.romanNumeral}.
                                </span>
                                {entry.section.title}
                              </p>
                              <p className="text-[11px] text-[#C4B7CE]/82 truncate">
                                {entry.section.eventName}
                                {entry.section.displayDate ? ` · ${entry.section.displayDate}` : ''}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isVisited && (
                              <Check className="w-3.5 h-3.5 text-[#E6C79C]" aria-label="Explored" />
                            )}
                            <span className="text-[10px] tracking-[0.14em] uppercase text-[#E6C79C] tabular-nums">
                              {entry.pageRangeLabel}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {activePanel === 'organise' && (
                <motion.div
                  key="panel-organise"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.22 }}
                  className="mx-auto max-w-[1100px] rounded-xl border border-[#E6C79C]/30 bg-[#170A13]/95 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-2.5">
                    <div>
                      <p className="text-xs tracking-[0.2em] uppercase text-[#E6C79C]">
                        Chronological Media Organiser
                      </p>
                      <p className="text-xs text-[#C4B7CE]/80 mt-0.5">
                        Assign photographs & videos across any of the eight sections and arrange
                        their chronological sequence.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActivePanel(null)}
                      aria-label="Close media organiser"
                      className="text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                    {chronicleMedia.map((item, idx) => (
                      <div
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 rounded-lg border border-white/10 bg-white/[0.02]"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <span className="text-[11px] font-mono text-[#E6C79C]/80 tabular-nums w-6 shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="w-9 h-9 rounded border border-[#E6C79C]/25 bg-[#230E18] overflow-hidden flex items-center justify-center shrink-0">
                            {item.mediaType === 'video' ? (
                              <Film className="w-4 h-4 text-[#E6C79C]" aria-hidden="true" />
                            ) : (
                              <img
                                src={item.src}
                                alt=""
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-base text-[#F7EFE4] truncate">
                              {item.title || item.alt}
                            </p>
                            <p className="text-[11px] text-[#C4B7CE]/75 truncate">
                              {item.mediaType === 'video' ? 'Video' : 'Photograph'}
                              {item.dateLabel ? ` · ${item.dateLabel}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Section for ${item.title || item.alt}`}
                            value={item.sectionId}
                            onChange={(e) =>
                              handleMoveSection(item.id, e.target.value as StorySectionId)
                            }
                            className="min-h-[34px] rounded border border-[#E6C79C]/30 bg-[#1F0C16] px-2 py-1 text-xs text-[#F4E6CF] focus:outline-none focus:border-[#E6C79C]"
                          >
                            {ASSIGNABLE_MEDIA_SECTIONS.map((secId) => (
                              <option key={secId} value={secId}>
                                {sections[secId].romanNumeral}. {sections[secId].eventName}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => handleMoveSequence(item.id, 'up')}
                            disabled={idx === 0}
                            aria-label="Move earlier in sequence"
                            className="w-8 h-8 rounded border border-white/12 flex items-center justify-center text-[#E6C79C] hover:border-[#E6C79C]/60 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSequence(item.id, 'down')}
                            disabled={idx === chronicleMedia.length - 1}
                            aria-label="Move later in sequence"
                            className="w-8 h-8 rounded border border-white/12 flex items-center justify-center text-[#E6C79C] hover:border-[#E6C79C]/60 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {chronicleMedia.length === 0 && (
                      <div className="py-6 text-center text-xs text-[#C4B7CE]/80 flex flex-col items-center gap-2">
                        <ImageIcon className="w-5 h-5 text-[#E6C79C]/70" aria-hidden="true" />
                        <p>No media uploaded yet.</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activePanel === 'bookmarks' && (
                <motion.div
                  key="panel-bookmarks"
                  initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: 6 }}
                  transition={{ duration: 0.22 }}
                  className="mx-auto max-w-[1100px] rounded-xl border border-[#E6C79C]/30 bg-[#170A13]/95 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <p className="text-xs tracking-[0.2em] uppercase text-[#E6C79C]">
                      Bookmarked Leaves
                    </p>
                    <button
                      type="button"
                      onClick={() => setActivePanel(null)}
                      aria-label="Close bookmarks"
                      className="text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                    {bookmarks.map((bmId) => {
                      const idx = pages.findIndex((p) => p.id === bmId);
                      if (idx < 0) return null;
                      const bmPage = pages[idx];
                      return (
                        <button
                          key={bmId}
                          type="button"
                          onClick={() => navigateToPageIndex(idx)}
                          className="min-h-[44px] px-3.5 py-2 rounded-lg border border-[#E6C79C]/25 bg-white/[0.02] hover:border-[#E6C79C]/65 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer"
                        >
                          <span className="font-display text-base text-[#F4E6CF] truncate">
                            {bmPage.tocTitle}
                          </span>
                          <span className="text-[10px] tracking-[0.16em] uppercase text-[#E6C79C] tabular-nums shrink-0">
                            p. {idx + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Zoomable Photo Viewer Modal */}
      <CinematicPhotoViewerModal
        open={viewerPhotoIdx !== null && viewerSlides.length > 0}
        slides={viewerSlides}
        initialIndex={viewerPhotoIdx ?? 0}
        returnLabel="Return to Chronicle"
        onClose={() => setViewerPhotoIdx(null)}
      />
    </div>
  );
}
