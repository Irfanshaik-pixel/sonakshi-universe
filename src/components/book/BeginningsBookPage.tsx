import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Expand,
  Film,
  Heart,
  List,
  MapPin,
  Play,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  BEGINNINGS_CHAPTERS,
  type BeginningsBookPageData,
  type BeginningsChapterDef,
  type BeginningsChapterId,
  type BookPhotoAsset,
} from '../../data/beginningsBook';
import type { ChronicleMediaOverride } from '../../data/royalChronicle';
import {
  IlluminatedInitial,
  InteractiveWaxSeal,
  ManuscriptCornerFrame,
  ManuscriptRule,
} from '../chronicle/ChronicleOrnaments';
import {
  ChronicleVideoPlate,
  type VideoLoadTier,
  type VideoSeekRequest,
} from '../chronicle/ChronicleVideoPlate';
import { LeatherDiaryCraftSvg } from '../chapters/ChapterArtwork';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import { EditorialVideoPlayer, type LightboxSlide } from '../media/EditorialMedia';
import {
  ChapterOrnamentIcon,
  CoverPeonyConstellationCrest,
} from './ChapterMotifArtwork';
import { FirstHelloFilmPlayer } from './FirstHelloFilmPlayer';
import { BunnyKeepsakeSticker } from './BunnyKeepsakeSticker';
import { BunnyGiftVideoPlayer } from './BunnyGiftVideoPlayer';
import { SarjapurYouTubePlayer } from './SarjapurYouTubePlayer';
import { SarjapurRouteAnimation } from './SarjapurRouteAnimation';
import {
  GoldRouteArrowSvg,
  HelmetStickerSvg,
  JourneyCompletedStampSvg,
  LocationPinStickerSvg,
  MotorcycleStickerSvg,
  RainCloudStickerSvg,
  RainDropletsStickerSvg,
  WindingRoadStickerSvg,
} from './TravelJournalStickers';
import {
  FIRST_DATE_COVER_PHOTO,
  FIRST_DATE_LIGHTBOX_SLIDES,
  FIRST_DATE_STOPS,
  FIRST_DATE_YOUTUBE_ID,
} from '../../data/firstDateJourney';
import { AnimatedCoverEnvelope } from './firstDate/AnimatedCoverEnvelope';
import { VintagePeonyCornerSvg } from './firstDate/ScrapbookStickers';

interface BeginningsBookPageProps {
  page: BeginningsBookPageData;
  chapterStartPageIndex: Record<BeginningsChapterId, number>;
  side: 'left' | 'right' | 'single';
  videoLoadTier: VideoLoadTier;
  videoPauseSignal: number;
  isVideoPlaying?: boolean;
  firstGlanceSeekRequest?: VideoSeekRequest | null;
  onTriggerFirstGlanceMoment?: (time: number, unmute?: boolean) => void;
  truthDareSeekRequest?: VideoSeekRequest | null;
  onTriggerTruthDareMoment?: (time: number, unmute?: boolean) => void;
  onVideoPlaybackChange: (playing: boolean) => void;
  onUpdateChronicleMedia: (id: string, patch: Partial<ChronicleMediaOverride>) => void;
  onSelectChapter: (chapterId: BeginningsChapterId) => void;
  onOpenContents: () => void;
  onOpenContentsContinuation?: () => void;
  onCloseToCover: () => void;
  onOpenLightbox: (slides: LightboxSlide[], startIndex: number) => void;
}

const FIRST_GLANCE_MOMENTS = [
  { id: 'speech', time: 9, label: '0:09', caption: 'The Speech' },
  { id: 'glance', time: 18, label: '0:18', caption: 'First Glance' },
  { id: 'hands', time: 62, label: '1:02', caption: 'Raised Hands', highlight: true },
  { id: 'smile', time: 86, label: '1:26', caption: 'The Smile' },
] as const;

const TRUTH_DARE_MOMENTS = [
  { id: 'setup', time: 0, label: '0:00', caption: 'The Setup' },
  { id: 'dance', time: 4, label: '0:04', caption: 'Friends Hyping' },
  { id: 'buildup', time: 19, label: '0:19', caption: 'Wait for It' },
  { id: 'reveal', time: 22, label: '0:22', caption: 'The Answer', highlight: true },
] as const;

function BookplateIllustration({
  photo,
  allPhotos,
  index,
  onOpenLightbox,
  maxHeightClass = 'max-h-[210px] sm:max-h-[228px]',
  sunlightGlow = false,
  captionLabel,
}: {
  photo: BookPhotoAsset;
  allPhotos: BookPhotoAsset[];
  index: number;
  onOpenLightbox: (slides: LightboxSlide[], startIndex: number) => void;
  maxHeightClass?: string;
  sunlightGlow?: boolean;
  captionLabel?: string;
}) {
  const slides: LightboxSlide[] = allPhotos.map((p) => ({
    url: p.url,
    title: p.title || p.alt,
    caption: p.caption,
  }));

  return (
    <figure className="w-full flex flex-col items-center gap-1">
      <button
        type="button"
        data-no-page-drag="true"
        onClick={(e) => {
          e.stopPropagation();
          onOpenLightbox(slides, index);
        }}
        aria-label={`View illustration full screen: ${photo.title || photo.alt}`}
        className={`group relative w-full rounded-[6px] p-[5px] bg-gradient-to-b from-[#FCF5E6] to-[#EAD7B6] border border-[#A68049]/55 overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337] ${
          sunlightGlow
            ? 'shadow-[0_12px_30px_-10px_rgba(166,120,56,0.42),0_0_0_1px_rgba(232,199,138,0.45)]'
            : 'shadow-[0_10px_24px_-12px_rgba(44,18,24,0.36)]'
        }`}
      >
        <div className="relative w-full overflow-hidden rounded-[3px] border border-[#9A743B]/30 bg-[#EFE1C6]">
          <img
            src={photo.url}
            alt={photo.alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            draggable={false}
            className={`w-full h-auto ${maxHeightClass} object-cover mx-auto block transition-transform duration-700 ease-out group-hover:scale-[1.02]`}
          />
          {sunlightGlow && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,244,214,0.18) 0%, transparent 45%, rgba(62,22,28,0.08) 100%)',
              }}
            />
          )}
          <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#240B13]/72 border border-[#E6C79C]/45 text-[#FAF0DE] flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <Expand className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </button>
      {captionLabel && (
        <figcaption className="text-[10.5px] italic text-[#6D4D3D] text-center leading-tight">
          {captionLabel}
        </figcaption>
      )}
    </figure>
  );
}

function PhotoPlate({
  photo,
  allPhotos,
  index,
  onOpenLightbox,
  polaroid = false,
  maxHeightClass = 'max-h-[250px] sm:max-h-[285px]',
}: {
  photo: BookPhotoAsset;
  allPhotos: BookPhotoAsset[];
  index: number;
  onOpenLightbox: (slides: LightboxSlide[], startIndex: number) => void;
  polaroid?: boolean;
  maxHeightClass?: string;
}) {
  const slides: LightboxSlide[] = allPhotos.map((p) => ({
    url: p.url,
    title: p.title || p.alt,
    caption: p.caption,
    dateLabel: p.dateLabel,
    location: p.location,
  }));

  if (polaroid) {
    return (
      <figure className="w-full flex flex-col items-center">
        <button
          type="button"
          data-no-page-drag="true"
          onClick={(e) => {
            e.stopPropagation();
            onOpenLightbox(slides, index);
          }}
          aria-label={`View ${photo.title || photo.alt} full screen`}
          className="group relative bg-[#FFFDF8] p-2.5 pb-7 rounded-[5px] border border-[#C6A77A]/55 shadow-[0_14px_30px_-14px_rgba(38,16,20,0.48)] -rotate-[1.2deg] hover:rotate-0 transition-transform duration-300 cursor-pointer max-w-[295px] w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6234]"
        >
          <div className="relative w-full overflow-hidden rounded-[2px] bg-[#211216]">
            <img
              src={photo.url}
              alt={photo.alt}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`w-full h-auto ${maxHeightClass} object-contain mx-auto block`}
            />
            <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/60 text-[#FAF2E4] flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <Expand className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2.5 font-hand text-lg text-[#4B2724] text-center leading-none">
            {photo.title || 'A moment we kept'}
          </p>
        </button>
      </figure>
    );
  }

  return (
    <figure className="w-full flex flex-col items-center gap-1.5">
      <button
        type="button"
        data-no-page-drag="true"
        onClick={(e) => {
          e.stopPropagation();
          onOpenLightbox(slides, index);
        }}
        aria-label={`View ${photo.title || photo.alt} full screen`}
        className="group relative w-full rounded-[8px] p-1.5 bg-gradient-to-b from-[#FAF1DF] to-[#ECDCBF] border border-[#A8824B]/55 shadow-[0_10px_24px_-12px_rgba(40,16,22,0.45)] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6234]"
      >
        <div className="relative w-full overflow-hidden rounded-[5px] bg-[#1D0C12]">
          <img
            src={photo.url}
            alt={photo.alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            draggable={false}
            className={`w-full h-auto ${maxHeightClass} object-contain mx-auto block transition-transform duration-500 group-hover:scale-[1.02]`}
          />
          <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#1C0811]/80 border border-[#E6C79C]/45 text-[#F8EBCE] flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <Expand className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </div>
      </button>
      {(photo.title || photo.dateLabel) && (
        <figcaption className="text-center px-1">
          {photo.title && (
            <p className="text-[11px] font-medium tracking-[0.06em] text-[#4E232B]">
              {photo.title}
            </p>
          )}
          {photo.dateLabel && (
            <p className="text-[10px] tracking-[0.14em] uppercase text-[#7E5D38]">
              {photo.dateLabel}
            </p>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Clean, spacious Table of Contents row displaying strictly:
 * Roman numeral, small chapter motif icon, chapter title, short subtitle,
 * automatic page number, and small navigation arrow.
 */
function ContentsChapterRow({
  chapter,
  startPageNumber,
  onSelect,
}: {
  chapter: BeginningsChapterDef;
  startPageNumber: number;
  onSelect: (chapterId: BeginningsChapterId) => void;
}) {
  return (
    <li>
      <button
        type="button"
        data-no-page-drag="true"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(chapter.id);
        }}
        className="group w-full min-h-[64px] px-3 py-2.5 rounded-md border border-transparent hover:border-[#9A743B]/45 hover:bg-[#EFE0C3]/75 text-left flex items-center gap-3.5 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6E2133]"
      >
        <span
          className="w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
          style={{
            borderColor: `${chapter.accentHex}48`,
            backgroundColor: chapter.tintBg,
          }}
        >
          <ChapterOrnamentIcon
            chapterId={chapter.id}
            color={chapter.accentHex}
            size={21}
          />
        </span>

        <div className="flex-1 min-w-0 space-y-0.5">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[12px] tracking-[0.18em] uppercase font-semibold text-[#8A673B] shrink-0">
              {chapter.roman}
            </span>
            <span className="text-[#9A743B]/50" aria-hidden="true">
              ·
            </span>
            <span className="font-display text-[17.5px] sm:text-[19px] text-[#3F141F] group-hover:text-[#6E2133] leading-snug truncate">
              {chapter.title}
            </span>
          </div>
          <p className="text-[12.5px] sm:text-[13px] italic text-[#664A3D] leading-snug truncate">
            {chapter.supportingLine}
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 pl-1">
          <span className="font-display text-sm tabular-nums text-[#7E5D38] group-hover:text-[#541524]">
            p. {String(startPageNumber).padStart(2, '0')}
          </span>
          <ArrowRight
            className="w-3.5 h-3.5 text-[#9A743B] group-hover:text-[#541524] group-hover:translate-x-0.5 transition-all"
            aria-hidden="true"
          />
        </div>
      </button>
    </li>
  );
}

/**
 * Renders one individual antique parchment leaf inside the hardcover book
 * "WHERE IT ALL BEGAN". High contrast serif typography, warm ivory paper,
 * restrained gold-foil rules, and chapter-specific subtle artwork across all 7 chapters.
 */
export const BeginningsBookPage = memo(function BeginningsBookPage({
  page,
  chapterStartPageIndex,
  side,
  videoLoadTier,
  videoPauseSignal,
  isVideoPlaying = false,
  firstGlanceSeekRequest = null,
  onTriggerFirstGlanceMoment,
  truthDareSeekRequest = null,
  onTriggerTruthDareMoment,
  onVideoPlaybackChange,
  onUpdateChronicleMedia,
  onSelectChapter,
  onOpenContents,
  onOpenContentsContinuation,
  onCloseToCover,
  onOpenLightbox,
}: BeginningsBookPageProps) {
  const [cardMode, setCardMode] = useState<'truth' | 'dare'>('truth');
  const [truthCardRevealed, setTruthCardRevealed] = useState(false);
  const [activeFirstGlanceMomentId, setActiveFirstGlanceMomentId] = useState<string | null>(null);
  const [activeMomentId, setActiveMomentId] = useState<string | null>(null);

  const gutterShadow =
    side === 'left'
      ? 'inset -18px 0 26px -14px rgba(42, 16, 22, 0.24)'
      : side === 'right'
        ? 'inset 18px 0 26px -14px rgba(42, 16, 22, 0.24)'
        : 'inset 12px 0 20px -12px rgba(42, 16, 22, 0.22)';

  const renderFirstParagraph = (text: string) => {
    const trimmed = text.trim();
    if (trimmed.length < 2) return <p className="font-chronicle-prose text-[#2C1919]">{trimmed}</p>;
    const first = trimmed[0];
    const rest = trimmed.slice(1);
    return (
      <p className="font-chronicle-prose text-[15.5px] sm:text-[16.5px] leading-[1.7] text-[#2C1919]">
        <IlluminatedInitial letter={first} />
        {rest}
      </p>
    );
  };

  const renderBody = () => {
    switch (page.kind) {
      /* =====================================================================
         PAGE 01 — EX LIBRIS / DEDICATION LEAF
         ===================================================================== */
      case 'dedication-ex-libris':
        return (
          <div className="h-full flex flex-col items-center justify-between text-center py-6 sm:py-8">
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#8A673B]">
              Sonakshi&apos;s Universe · Volume I
            </p>

            <div className="my-auto space-y-5 max-w-xs mx-auto">
              <div className="flex justify-center">
                <BloomingPeonySvg tone="blush" size={44} animateBloom={false} />
              </div>

              <div className="space-y-2">
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#7E5D38]">
                  Ex Libris
                </p>
                <h2 className="font-display italic text-3xl sm:text-[34px] text-[#541524] leading-tight">
                  {page.title}
                </h2>
                {page.subtitle && (
                  <p className="font-display italic text-[15px] sm:text-base text-[#6A4837]">
                    {page.subtitle}
                  </p>
                )}
              </div>

              <ManuscriptRule />

              {page.paragraphs?.[0] && (
                <p className="font-chronicle-prose text-[15px] leading-[1.72] text-[#3B2222]">
                  {page.paragraphs[0]}
                </p>
              )}

              {page.handwrittenCaption && (
                <p className="font-hand text-2xl text-[#6E2133] pt-1">
                  {page.handwrittenCaption}
                </p>
              )}
            </div>

            <p className="text-[10px] tracking-[0.24em] uppercase text-[#8A673B]/80">
              Eight Chapters · Chronological Edition
            </p>
          </div>
        );

      /* =====================================================================
         PAGE 02 — FRONTISPIECE TITLE PAGE
         ===================================================================== */
      case 'title-frontispiece':
        return (
          <div className="h-full flex flex-col items-center justify-between text-center py-4 sm:py-6">
            <p className="text-[10px] sm:text-[11px] tracking-[0.28em] uppercase text-[#7E5D38]">
              Sonakshi&apos;s Universe · Collector&apos;s Keepsake
            </p>

            <div className="space-y-4 sm:space-y-5 max-w-sm mx-auto">
              <div className="w-36 sm:w-44 mx-auto opacity-90">
                <CoverPeonyConstellationCrest className="w-full h-auto" />
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl tracking-[0.12em] text-[#541524] leading-[1.08]">
                  WHERE IT ALL
                  <br />
                  BEGAN
                </h2>
                <p className="font-display italic text-lg sm:text-xl text-[#6A4837]">
                  A Chronicle of Little Beginnings
                </p>
              </div>

              <ManuscriptRule />

              <div className="space-y-1.5 pt-1">
                <p className="font-chronicle-prose text-[16px] text-[#352020]">
                  A story kept by Irfan, for Sonakshi.
                </p>
                <p className="font-hand text-2xl text-[#6E2133]">
                  Made with memories, kept with love.
                </p>
              </div>
            </div>

            <button
              type="button"
              data-no-page-drag="true"
              onClick={(e) => {
                e.stopPropagation();
                onOpenContents();
              }}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#9A743B]/45 bg-[#F4E6CC]/75 hover:bg-[#ECD9B7] text-[#541524] text-[11px] tracking-[0.18em] uppercase font-medium transition-colors cursor-pointer"
            >
              <List className="w-3.5 h-3.5 text-[#8A673B]" aria-hidden="true" />
              <span>Turn to Our Story</span>
            </button>
          </div>
        );

      /* =====================================================================
         PAGE 03 — TABLE OF CONTENTS (PART I · CHAPTERS I–IV)
         ===================================================================== */
      case 'table-of-contents-1': {
        const firstPartChapters = BEGINNINGS_CHAPTERS.slice(0, 4);
        return (
          <div className="h-full flex flex-col justify-between py-1">
            <div className="text-center space-y-1.5 pb-3.5 border-b border-[#9A743B]/30">
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#7E5D38]">
                WHERE IT ALL BEGAN
              </p>
              <h2 className="font-display text-3xl sm:text-[34px] tracking-[0.1em] text-[#541524] leading-none">
                OUR STORY
              </h2>
              <p className="font-display italic text-[15px] sm:text-base text-[#6C4A3A]">
                Eight chapters. One unfolding story.
              </p>
            </div>

            <ol className="my-auto py-3 space-y-3 sm:space-y-3.5">
              {firstPartChapters.map((ch) => (
                <ContentsChapterRow
                  key={ch.id}
                  chapter={ch}
                  startPageNumber={(chapterStartPageIndex[ch.id] ?? 4) + 1}
                  onSelect={onSelectChapter}
                />
              ))}
            </ol>

            <div className="pt-2.5 border-t border-[#9A743B]/25 flex items-center justify-center">
              {side === 'single' && onOpenContentsContinuation ? (
                <button
                  type="button"
                  data-no-page-drag="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenContentsContinuation();
                  }}
                  className="min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md border border-[#9A743B]/45 bg-[#F4E6CE] hover:bg-[#EAD6B4] text-[#4E1624] text-[10.5px] tracking-[0.16em] uppercase font-medium cursor-pointer"
                >
                  <span>Chapters V – VIII</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#8A673B]" aria-hidden="true" />
                </button>
              ) : (
                <p className="text-center text-[10.5px] tracking-[0.16em] uppercase text-[#7E5D38]/85">
                  Chapters I – IV · Continued on facing page
                </p>
              )}
            </div>
          </div>
        );
      }

      /* =====================================================================
         PAGE 04 — TABLE OF CONTENTS (PART II · CHAPTERS V–VIII)
         ===================================================================== */
      case 'table-of-contents-2': {
        const secondPartChapters = BEGINNINGS_CHAPTERS.slice(4);
        return (
          <div className="h-full flex flex-col justify-between py-1">
            <div className="text-center space-y-1.5 pb-3.5 border-b border-[#9A743B]/30">
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#7E5D38]">
                CONTENTS · CONTINUED
              </p>
              <h2 className="font-display text-3xl sm:text-[34px] tracking-[0.1em] text-[#541524] leading-none">
                OUR STORY
              </h2>
              <p className="font-display italic text-[15px] sm:text-base text-[#6C4A3A]">
                Chapters V through VIII
              </p>
            </div>

            <div className="my-auto py-3 space-y-4">
              <ol className="space-y-3 sm:space-y-3.5">
                {secondPartChapters.map((ch) => (
                  <ContentsChapterRow
                    key={ch.id}
                    chapter={ch}
                    startPageNumber={(chapterStartPageIndex[ch.id] ?? 12) + 1}
                    onSelect={onSelectChapter}
                  />
                ))}
              </ol>

              {/* Balanced Botanical Tailpiece */}
              <div className="pt-1 flex flex-col items-center text-center space-y-1">
                <div className="flex items-center justify-center gap-3">
                  <span className="h-px w-10 bg-[#9A743B]/40" aria-hidden="true" />
                  <BloomingPeonySvg tone="blush" size={24} animateBloom={false} />
                  <span className="h-px w-10 bg-[#9A743B]/40" aria-hidden="true" />
                </div>
                <p className="font-hand text-lg text-[#7A3540]">
                  Every chapter in the order it unfolded.
                </p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#9A743B]/25 flex items-center justify-center">
              {side === 'single' ? (
                <button
                  type="button"
                  data-no-page-drag="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenContents();
                  }}
                  className="min-h-[38px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md border border-[#9A743B]/45 bg-[#F4E6CE] hover:bg-[#EAD6B4] text-[#4E1624] text-[10.5px] tracking-[0.16em] uppercase font-medium cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#8A673B]" aria-hidden="true" />
                  <span>Back to Chapters I – IV</span>
                </button>
              ) : (
                <p className="text-center text-[10.5px] tracking-[0.16em] uppercase text-[#7E5D38]/85">
                  Select any chapter to turn directly to its opening leaf
                </p>
              )}
            </div>
          </div>
        );
      }

      /* =====================================================================
         PAGE 05 — CHAPTER I OPENER: THE DAY OF RAISED HANDS (THE CR ELECTIONS)
         ===================================================================== */
      case 'ch1-cr-elections': {
        const electionArt = page.photos?.[0];
        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-0.5">
            <div className="text-center space-y-1 pb-1.5 border-b border-[#A67C37]/30">
              <div className="inline-flex items-center justify-center gap-2">
                <ChapterOrnamentIcon
                  chapterId="the-day-of-raised-hands"
                  color="#A67C37"
                  size={22}
                />
                <span className="text-[10px] tracking-[0.26em] uppercase text-[#8A673B] font-medium">
                  Chapter {page.chapterRoman || 'I'} · {page.categoryLabel || 'THE CR ELECTIONS'}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-[31px] tracking-[0.06em] text-[#541524] leading-[1.08]">
                {page.title}
              </h2>
              {page.subtitle && (
                <p className="font-display italic text-[15px] sm:text-base text-[#6C4A3A]">
                  {page.subtitle}
                </p>
              )}
            </div>

            {electionArt && (
              <BookplateIllustration
                photo={electionArt}
                allPhotos={page.photos || [electionArt]}
                index={0}
                onOpenLightbox={onOpenLightbox}
                maxHeightClass="max-h-[205px] sm:max-h-[222px]"
                sunlightGlow
              />
            )}

            <div className="space-y-2.5 my-auto font-chronicle-prose text-[15px] sm:text-[15.5px] leading-[1.64] text-[#2C1919]">
              {page.paragraphs?.[0] && renderFirstParagraph(page.paragraphs[0])}
              {page.paragraphs?.slice(1).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {page.handwrittenCaption && (
              <div className="pt-1.5 border-t border-[#A67C37]/25 text-center">
                <p className="font-hand text-2xl text-[#7A3540]">{page.handwrittenCaption}</p>
              </div>
            )}
          </div>
        );
      }

      /* =====================================================================
         PAGE 06 — CHAPTER I COMPANION: FEATURED FILM — THE FIRST GLANCE
         ===================================================================== */
      case 'ch1-first-glance-film': {
        const glanceArt = page.photos?.[0];
        return (
          <div className="h-full flex flex-col justify-between gap-2 py-0.5">
            <div className="text-center space-y-0.5 pb-1 border-b border-[#A67C37]/28">
              <p className="inline-flex items-center justify-center gap-1.5 text-[10px] tracking-[0.24em] uppercase text-[#8A673B]">
                <Film className="w-3 h-3" aria-hidden="true" />
                <span>Featured Film · {page.dateLabel || 'July 28, 2026'}</span>
              </p>
              <h3 className="font-display text-2xl sm:text-[26px] tracking-[0.06em] text-[#541524] leading-tight">
                {page.title}
              </h3>
            </div>

            <div className="my-auto flex flex-col items-center gap-2.5">
              {page.firstGlanceVideoItem ? (
                <>
                  <div className="w-full flex justify-center">
                    <ChronicleVideoPlate
                      item={page.firstGlanceVideoItem}
                      loadTier={videoLoadTier}
                      pauseSignal={videoPauseSignal}
                      compact
                      seekRequest={firstGlanceSeekRequest}
                      onPlaybackActiveChange={onVideoPlaybackChange}
                      onUpdateMedia={onUpdateChronicleMedia}
                    />
                  </div>

                  {/* Interactive Scene Moment Jumps for The First Glance */}
                  <div
                    data-no-page-drag="true"
                    className="w-full space-y-1.5"
                  >
                    <p className="text-center text-[10px] tracking-[0.18em] uppercase text-[#7E5D38]">
                      Jump to a Scene (with sound)
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {FIRST_GLANCE_MOMENTS.map((m) => {
                        const isSelected = activeFirstGlanceMomentId === m.id;
                        const isHighlight = 'highlight' in m && m.highlight;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveFirstGlanceMomentId(m.id);
                              onTriggerFirstGlanceMoment?.(m.time, true);
                            }}
                            className={`min-h-[36px] px-2.5 py-1.5 rounded-md border text-left flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#541524] bg-[#541524] text-[#FAF0DE] shadow-sm'
                                : isHighlight
                                  ? 'border-[#A67C37]/75 bg-[#EFE0BF] hover:bg-[#E7D2A5] text-[#4C1422] font-medium'
                                  : 'border-[#9A743B]/38 bg-[#F6E9D2]/85 hover:bg-[#EDD9B8] text-[#3F1F1D]'
                            }`}
                          >
                            <span className="text-[11px] leading-tight truncate">{m.caption}</span>
                            <span
                              className={`text-[10px] tabular-nums shrink-0 ${
                                isSelected ? 'text-[#E4C58A]' : 'text-[#8A673B]'
                              }`}
                            >
                              {m.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {glanceArt && (
                    <BookplateIllustration
                      photo={glanceArt}
                      allPhotos={page.photos || [glanceArt]}
                      index={0}
                      onOpenLightbox={onOpenLightbox}
                      maxHeightClass="max-h-[218px] sm:max-h-[238px]"
                      sunlightGlow
                    />
                  )}
                  <div className="w-full rounded-md border border-[#A67C37]/38 bg-[#F4E6CE]/70 px-4 py-2.5 text-center space-y-1">
                    <p className="text-[10px] tracking-[0.22em] uppercase text-[#7E5D38] font-medium">
                      Film Plate · {page.featuredFilmTitle || 'THE FIRST GLANCE'}
                    </p>
                    <p className="font-chronicle-prose italic text-[13.5px] text-[#5B3A2E] leading-snug">
                      {page.paragraphs?.[0]}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div
              data-no-page-drag="true"
              className="pt-1.5 border-t border-[#A67C37]/25 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectChapter('the-first-hello');
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#541524] hover:bg-[#6B1C2F] text-[#FAF0DE] text-[10px] tracking-[0.15em] uppercase font-medium transition-colors cursor-pointer"
              >
                <span>Continue to Chapter II · The First Hello</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E4C58A]" aria-hidden="true" />
              </button>
            </div>
          </div>
        );
      }

      /* =====================================================================
         PAGE 07 — CHAPTER II LEFT PAGE: THE STORY BEHIND THE FIRST HELLO
         ===================================================================== */
      case 'ch2-opening': {
        const storyParagraphs = page.paragraphs || [];
        return (
          <div className="h-full flex flex-col justify-between gap-4 py-1">
            {/* Chapter II Literary Header */}
            <div className="text-center space-y-2 pt-1">
              <div className="inline-flex items-center justify-center gap-2">
                <ChapterOrnamentIcon chapterId="the-first-hello" color="#7A2337" size={20} />
                <span className="text-[10px] tracking-[0.26em] uppercase text-[#8A673B] font-medium">
                  CHAPTER II · {page.categoryLabel || 'THE DAY WE FINALLY SPOKE'}
                </span>
              </div>

              <h2 className="font-display text-3xl sm:text-[36px] tracking-[0.08em] text-[#541524] leading-[1.06] text-balance">
                {page.title}
              </h2>

              {page.subtitle && (
                <p className="font-display italic text-[15.5px] sm:text-[17px] text-[#6B4A3A] leading-snug max-w-sm mx-auto">
                  {page.subtitle}
                </p>
              )}

              <div className="pt-1.5">
                <ManuscriptRule />
              </div>
            </div>

            {/* Spacious Narrative Prose */}
            <div className="my-auto max-w-[400px] mx-auto w-full space-y-3.5 font-chronicle-prose text-[15.5px] sm:text-[16.5px] leading-[1.74] text-[#2C1919] px-1">
              {storyParagraphs[0] && renderFirstParagraph(storyParagraphs[0])}
              {storyParagraphs.slice(1).map((para, idx) => {
                const isFinalLine = idx === storyParagraphs.length - 2;
                return (
                  <p
                    key={idx}
                    className={
                      isFinalLine ? 'italic text-[#541524] font-medium pt-0.5' : undefined
                    }
                  >
                    {para}
                  </p>
                );
              })}
            </div>

            {/* Restrained Archival Metadata */}
            <div className="pt-3.5 border-t border-[#9A743B]/30 text-center space-y-1.5">
              <p className="text-[10px] sm:text-[10.5px] tracking-[0.22em] uppercase text-[#7E5D38]">
                THE PLACE <span aria-hidden="true">·</span> REVA UNIVERSITY ATRIUM CORRIDOR
              </p>
              <p className="text-[10px] sm:text-[10.5px] tracking-[0.22em] uppercase text-[#6E2133]/90">
                THE MOMENT <span aria-hidden="true">·</span> OUR FIRST CONVERSATION
              </p>
            </div>
          </div>
        );
      }

      /* =====================================================================
         PAGE 08 — CHAPTER II RIGHT PAGE: THE ACTUAL FILM (THE FIRST HELLO)
         ===================================================================== */
      case 'ch2-corridor-film': {
        const film = page.corridorVideoItem;
        const captionText =
          page.paragraphs?.[0] ||
          film?.caption ||
          'One unexpected conversation. A little cricket, a little swimming, a WhatsApp group, and the beginning of something worth remembering.';

        return (
          <div className="h-full flex flex-col justify-between gap-3 py-1">
            {/* Film Page Header */}
            <div className="text-center space-y-1.5 pt-1 pb-2.5 border-b border-[#9A743B]/30">
              <p className="inline-flex items-center justify-center gap-1.5 text-[10px] tracking-[0.26em] uppercase text-[#8A673B] font-medium">
                <Film className="w-3 h-3" aria-hidden="true" />
                <span>CHAPTER II · THE FILM</span>
              </p>

              <h3 className="font-display text-3xl sm:text-[34px] tracking-[0.08em] text-[#541524] leading-[1.06] text-balance">
                {page.title}
              </h3>

              {page.subtitle && (
                <p className="font-display italic text-[14.5px] sm:text-[16px] text-[#6B4A3A] leading-snug max-w-sm mx-auto">
                  {page.subtitle}
                </p>
              )}
            </div>

            {/* Centered Framed Film Player (Hero of Page 08) */}
            <div className="my-auto py-2 px-1 sm:px-3 flex flex-col items-center justify-center">
              {film && (
                <FirstHelloFilmPlayer
                  src={film.src}
                  posterSrc={film.posterSrc || '/assets/aistudio/the_first_hello_poster.jpg'}
                  title={page.title}
                  caption={captionText}
                  loadTier={videoLoadTier}
                  pauseSignal={videoPauseSignal}
                  onPlaybackActiveChange={onVideoPlaybackChange}
                />
              )}
            </div>

            {/* Quiet Gold Ornamental Rule Balancing the Page */}
            <div className="pt-1">
              <ManuscriptRule />
            </div>
          </div>
        );
      }

      /* =====================================================================
         PAGE 13 — CHAPTER III OPENER: THE GAME THAT CHANGED THINGS (TRUTH & DARE)
         ===================================================================== */
      case 'ch3-truth-dare-opener':
        return (
          <div className="h-full flex flex-col justify-between gap-3 py-0.5">
            <div className="text-center space-y-1.5 pb-2 border-b border-[#9A743B]/28">
              <div className="inline-flex items-center justify-center gap-2">
                <ChapterOrnamentIcon
                  chapterId="the-game-that-changed-things"
                  color="#9E7334"
                  size={22}
                />
                <span className="text-[11px] tracking-[0.24em] uppercase text-[#8A673B] font-medium">
                  Chapter {page.chapterRoman || 'III'}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-[31px] text-[#541524] leading-tight">
                {page.title}
              </h2>
              {page.subtitle && (
                <p className="font-display italic text-[15px] sm:text-base text-[#6C4A3A]">
                  {page.subtitle}
                </p>
              )}
            </div>

            <div className="space-y-3 my-auto">
              {page.paragraphs?.[0] && renderFirstParagraph(page.paragraphs[0])}

              {/* Interactive Truth or Dare Choice Deck */}
              <div
                data-no-page-drag="true"
                className="rounded-xl border border-[#9E7334]/45 bg-gradient-to-br from-[#2C101A] via-[#411623] to-[#230B14] p-3.5 text-[#F8EBD4] shadow-[0_12px_26px_-12px_rgba(38,14,20,0.6)] space-y-3"
              >
                {/* Mode Toggle: Truth vs Dare */}
                <div className="grid grid-cols-2 gap-1.5" role="tablist" aria-label="Choose Truth or Dare">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={cardMode === 'truth'}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardMode('truth');
                    }}
                    className={`min-h-[36px] rounded-md text-[10px] tracking-[0.2em] uppercase font-semibold transition-colors cursor-pointer ${
                      cardMode === 'truth'
                        ? 'bg-[#DFBD7A] text-[#280B13]'
                        : 'bg-white/8 text-[#E8D2AA] hover:bg-white/14'
                    }`}
                  >
                    Pick Truth
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={cardMode === 'dare'}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCardMode('dare');
                    }}
                    className={`min-h-[36px] rounded-md text-[10px] tracking-[0.2em] uppercase font-semibold transition-colors cursor-pointer ${
                      cardMode === 'dare'
                        ? 'bg-[#DFBD7A] text-[#280B13]'
                        : 'bg-white/8 text-[#E8D2AA] hover:bg-white/14'
                    }`}
                  >
                    Pick Dare
                  </button>
                </div>

                {/* Active Interactive Card Body */}
                <div className="rounded-lg border border-[#E2C182]/35 bg-black/20 p-3 text-center space-y-2">
                  {cardMode === 'truth' ? (
                    <>
                      <p className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.22em] uppercase text-[#E2C182]">
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        <span>{truthCardRevealed ? 'The Honest Answer' : 'The Question Asked'}</span>
                      </p>
                      <p className="font-display italic text-[17px] sm:text-[18px] text-[#FAF0DE] leading-snug">
                        {truthCardRevealed
                          ? 'The honest answer — without hesitating — was you.'
                          : '“Who do you think is attractive and might actually date?”'}
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTruthCardRevealed((prev) => !prev);
                          }}
                          className="min-h-[36px] px-3 py-1.5 rounded-md border border-[#E2C182]/55 bg-[#531929] hover:bg-[#662033] text-[#FAF0DE] text-[10px] tracking-[0.16em] uppercase font-medium cursor-pointer transition-colors"
                        >
                          {truthCardRevealed ? 'Flip Question Back' : 'Reveal the Answer'}
                        </button>
                        {truthCardRevealed && onTriggerTruthDareMoment && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTriggerTruthDareMoment(22, true);
                            }}
                            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#DFBD7A] hover:bg-[#EAD097] text-[#260910] text-[10px] tracking-[0.15em] uppercase font-semibold cursor-pointer transition-colors"
                          >
                            <Play className="w-3 h-3" aria-hidden="true" />
                            <span>Watch the Reveal (0:22)</span>
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.22em] uppercase text-[#E2C182]">
                        <Volume2 className="w-3 h-3" aria-hidden="true" />
                        <span>Your Dare</span>
                      </p>
                      <p className="font-display italic text-[16px] sm:text-[17px] text-[#FAF0DE] leading-snug">
                        Turn the sound on and watch Irfan get teased by his friends until he finally says your name.
                      </p>
                      {onTriggerTruthDareMoment && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTriggerTruthDareMoment(0, true);
                            }}
                            className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#DFBD7A] hover:bg-[#EAD097] text-[#260910] text-[10px] tracking-[0.15em] uppercase font-semibold cursor-pointer transition-colors"
                          >
                            <Play className="w-3 h-3" aria-hidden="true" />
                            <span>Accept Dare · Play With Sound</span>
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {page.handwrittenCaption && (
              <div className="pt-1.5 border-t border-[#9A743B]/22 text-center">
                <p className="font-hand text-2xl text-[#7A3540]">{page.handwrittenCaption}</p>
              </div>
            )}
          </div>
        );

      /* =====================================================================
         PAGE 14 — CHAPTER III COMPANION: REAL TRUTH & DARE FILM + MOMENT JUMPS
         ===================================================================== */
      case 'ch3-truth-dare-film':
        return (
          <div className="h-full flex flex-col justify-between gap-2 py-0.5">
            <div className="text-center space-y-0.5">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#8A673B]">
                {page.categoryLabel || 'FEATURED FILM · TRUTH AND DARE'}
              </p>
              <h3 className="font-display text-2xl sm:text-[26px] text-[#541524] leading-tight">
                {page.title}
              </h3>
            </div>

            {/* Real Embedded Truth & Dare Video */}
            <div className="my-auto flex flex-col items-center gap-2.5">
              {page.truthDareVideoItem && (
                <div
                  className={`w-full flex justify-center transition-all duration-500 ${
                    activeMomentId === 'reveal'
                      ? 'drop-shadow-[0_0_16px_rgba(214,169,88,0.45)]'
                      : ''
                  }`}
                >
                  <ChronicleVideoPlate
                    item={page.truthDareVideoItem}
                    loadTier={videoLoadTier}
                    pauseSignal={videoPauseSignal}
                    compact
                    seekRequest={truthDareSeekRequest}
                    onPlaybackActiveChange={onVideoPlaybackChange}
                    onUpdateMedia={onUpdateChronicleMedia}
                  />
                </div>
              )}

              {/* Interactive Scene Bookmark Jump Buttons */}
              <div
                data-no-page-drag="true"
                className="w-full max-w-[330px] space-y-1.5"
              >
                <p className="text-center text-[10px] tracking-[0.18em] uppercase text-[#7E5D38]">
                  Jump to a Moment (with sound)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {TRUTH_DARE_MOMENTS.map((m) => {
                    const isSelected = activeMomentId === m.id;
                    const isReveal = 'highlight' in m && m.highlight;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMomentId(m.id);
                          onTriggerTruthDareMoment?.(m.time, true);
                        }}
                        className={`min-h-[38px] px-2.5 py-1.5 rounded-md border text-left flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#541524] bg-[#541524] text-[#FAF0DE] shadow-sm'
                            : isReveal
                              ? 'border-[#9E7334]/75 bg-[#EFE0BF] hover:bg-[#E7D2A5] text-[#4C1422] font-medium'
                              : 'border-[#9A743B]/38 bg-[#F6E9D2]/85 hover:bg-[#EDD9B8] text-[#3F1F1D]'
                        }`}
                      >
                        <span className="text-[11px] leading-tight truncate">{m.caption}</span>
                        <span
                          className={`text-[10px] tabular-nums shrink-0 ${
                            isSelected ? 'text-[#E4C58A]' : 'text-[#8A673B]'
                          }`}
                        >
                          {m.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );

      /* =====================================================================
         PAGE 15 — CHAPTER IV LEFT PAGE: THE BUNNY KEEPSAKE
         ===================================================================== */
      case 'ch4-bunny-opener': {
        const stickerPhoto = page.photos?.[0];
        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-0.5">
            {/* Chapter IV Keepsake Header */}
            <div className="text-center space-y-1.5 pt-0.5 pb-2 border-b border-[#9A743B]/30">
              <div className="inline-flex items-center justify-center gap-1.5">
                <ChapterOrnamentIcon chapterId="the-bunny-gift" color="#9A425D" size={18} />
                <span className="text-[10px] tracking-[0.25em] uppercase text-[#8A673B] font-medium">
                  CHAPTER {page.chapterRoman || 'IV'} · {page.categoryLabel || 'A LITTLE KEEPSAKE'}
                </span>
              </div>
              <h2 className="font-display text-3xl sm:text-[34px] tracking-[0.08em] text-[#541524] leading-[1.06]">
                {page.title}
              </h2>
              {page.subtitle && (
                <p className="font-display italic text-[14.5px] sm:text-[16px] text-[#6B4A3A] leading-snug">
                  {page.subtitle}
                </p>
              )}
            </div>

            {/* Centerpiece: Animated Transparent White Bunny Sticker on Parchment */}
            <div className="my-auto flex flex-col items-center justify-center gap-3">
              <BunnyKeepsakeSticker
                src={stickerPhoto?.url || '/images/bunny-gift.png'}
                alt={stickerPhoto?.alt}
                active={videoLoadTier === 'active'}
                subdued={isVideoPlaying}
              />

              {/* Short Story Passage with Generous Breathing Space */}
              <div className="max-w-[388px] mx-auto w-full space-y-2.5 px-1 text-left">
                {page.paragraphs?.[0] && renderFirstParagraph(page.paragraphs[0])}
                {page.paragraphs?.[1] && (
                  <p className="font-chronicle-prose italic text-[14.5px] sm:text-[15.5px] leading-[1.64] text-[#541524]/92 text-center pt-0.5">
                    {page.paragraphs[1]}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-0.5">
              <ManuscriptRule />
            </div>
          </div>
        );
      }

      /* =====================================================================
         PAGE 16 — CHAPTER IV RIGHT PAGE: THE BUNNY VIDEO (THE BUNNY IN MOTION)
         ===================================================================== */
      case 'ch4-bunny-gallery': {
        const bunnyVideo = page.bunnyVideoItem;
        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-0.5">
            {/* Video Page Header */}
            <div className="text-center space-y-1.5 pt-0.5 pb-2 border-b border-[#9A743B]/30">
              <p className="inline-flex items-center justify-center gap-1.5 text-[10px] tracking-[0.26em] uppercase text-[#8A673B] font-medium">
                <Film className="w-3 h-3" aria-hidden="true" />
                <span>{page.categoryLabel || 'A LITTLE MOMENT'}</span>
              </p>

              <h3 className="font-display text-2xl sm:text-[31px] tracking-[0.08em] text-[#541524] leading-[1.08] text-balance">
                {page.title}
              </h3>
            </div>

            {/* Framed Luxury 9:16 Portrait Bunny Video Player */}
            <div className="my-auto py-1 px-1 sm:px-2 flex flex-col items-center justify-center">
              {bunnyVideo && (
                <BunnyGiftVideoPlayer
                  src={bunnyVideo.src}
                  fallbackSrcs={[
                    bunnyVideo.videoVariants?.hd1080,
                    bunnyVideo.videoVariants?.original,
                  ].filter((v): v is string => Boolean(v))}
                  posterSrc={bunnyVideo.posterSrc || '/assets/aistudio/bunny_gift_poster.jpg'}
                  title={page.title}
                  caption={bunnyVideo.caption}
                  loadTier={videoLoadTier}
                  pauseSignal={videoPauseSignal}
                  onPlaybackActiveChange={onVideoPlaybackChange}
                />
              )}
            </div>

            <div className="pt-0.5">
              <ManuscriptRule />
            </div>
          </div>
        );
      }

      /* =====================================================================
         PAGE 17 — CHAPTER V OPENER: THE IKEA VISIT & FIRST FRAME (10 SEPT 2026)
         ===================================================================== */
      case 'ch5-ikea-first-frame': {
        const firstPhoto = page.photos?.[0];
        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-0.5">
            <div className="text-center space-y-1 pb-1.5 border-b border-[#8C6234]/30">
              <div className="inline-flex items-center justify-center gap-2">
                <ChapterOrnamentIcon chapterId="the-ikea-visit" color="#8C6234" size={20} />
                <span className="text-[10px] tracking-[0.22em] uppercase text-[#8C6234] font-medium">
                  Chapter {page.chapterRoman || 'V'} · {page.dateLabel || '10 September 2026'}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-[30px] text-[#541524] leading-tight">
                {page.title}
              </h2>
            </div>

            {firstPhoto && (
              <PhotoPlate
                photo={firstPhoto}
                allPhotos={page.photos || [firstPhoto]}
                index={0}
                onOpenLightbox={onOpenLightbox}
                maxHeightClass="max-h-[215px] sm:max-h-[235px]"
              />
            )}

            {/* Verbatim User-Supplied Narrative (Preserved Intact) */}
            <div className="space-y-1.5 text-[13.5px] sm:text-[14px] leading-[1.52] font-chronicle-prose text-[#2C1919]">
              {page.paragraphs?.slice(0, 4).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
              {page.paragraphs?.[6] && (
                <p className="font-hand text-xl text-[#6E2133] text-center pt-0.5">
                  {page.paragraphs[6]}
                </p>
              )}
            </div>
          </div>
        );
      }

      /* =====================================================================
         PAGE 18 — CHAPTER V PAGE 2: PLAYABLE IKEA FIRST VIDEO
         ===================================================================== */
      case 'ch5-ikea-video':
        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-0.5">
            <div className="text-center space-y-1">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#8C6234]">
                {page.dateLabel || '10 September 2026'} · IKEA Industrial Visit
              </p>
              <h3 className="font-display text-2xl sm:text-[26px] text-[#541524] leading-tight">
                {page.title}
              </h3>
            </div>

            <div className="my-auto flex flex-col items-center">
              {page.ikeaVideoItem && (
                <ChronicleVideoPlate
                  item={page.ikeaVideoItem}
                  loadTier={videoLoadTier}
                  pauseSignal={videoPauseSignal}
                  onPlaybackActiveChange={onVideoPlaybackChange}
                  onUpdateMedia={onUpdateChronicleMedia}
                />
              )}
            </div>

            <p className="text-center text-[11px] italic text-[#6C4F3A]">
              Wandering, choosing, and being together.
            </p>
          </div>
        );

      /* =====================================================================
         PAGE 19 — CHAPTER V PAGE 3: IKEA SHOWROOM MIRROR FRAMES
         ===================================================================== */
      case 'ch5-ikea-showroom':
        return (
          <div className="h-full flex flex-col justify-between gap-3 py-1">
            <div className="text-center space-y-1 pb-1.5 border-b border-[#8C6234]/25">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#8C6234]">
                {page.dateLabel || '10 September 2026'} · Showroom Frames
              </p>
              <h3 className="font-display text-2xl sm:text-[28px] text-[#541524] leading-tight">
                {page.title}
              </h3>
              {page.subtitle && (
                <p className="font-display italic text-sm sm:text-[15px] text-[#6B4A3A]">
                  {page.subtitle}
                </p>
              )}
            </div>

            <div className="my-auto grid grid-cols-2 gap-3 items-start">
              {(page.photos || []).map((photo, idx) => (
                <PhotoPlate
                  key={photo.id}
                  photo={photo}
                  allPhotos={page.photos || []}
                  index={idx}
                  onOpenLightbox={onOpenLightbox}
                  maxHeightClass="max-h-[250px] sm:max-h-[285px]"
                />
              ))}
            </div>

            <p className="text-center text-[11px] tracking-[0.14em] uppercase text-[#7E5D38]">
              Tap either photograph to view full screen
            </p>
          </div>
        );

      /* =====================================================================
         PAGE 20 — CHAPTER V PAGE 4: IKEA GROUP SOFA FRAMES
         ===================================================================== */
      case 'ch5-ikea-group':
        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-1">
            <div className="text-center space-y-1 pb-1.5 border-b border-[#8C6234]/25">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#8C6234]">
                {page.dateLabel || '10 September 2026'} · With Everyone
              </p>
              <h3 className="font-display text-2xl sm:text-[28px] text-[#541524] leading-tight">
                {page.title}
              </h3>
              {page.subtitle && (
                <p className="font-display italic text-sm sm:text-[15px] text-[#6B4A3A]">
                  {page.subtitle}
                </p>
              )}
            </div>

            <div className="my-auto space-y-3">
              {(page.photos || []).map((photo, idx) => (
                <PhotoPlate
                  key={photo.id}
                  photo={photo}
                  allPhotos={page.photos || []}
                  index={idx}
                  onOpenLightbox={onOpenLightbox}
                  maxHeightClass="max-h-[168px] sm:max-h-[185px]"
                />
              ))}
            </div>

            <ManuscriptRule />
          </div>
        );

      /* =====================================================================
         CHAPTER VII PAGE 1 — OUR LITTLE ADVENTURE ♡ (26 OCTOBER OPENING)
         ===================================================================== */
      case 'ch6-first-date-opener':
        return (
          <div className="relative h-full flex flex-col justify-between gap-2.5 py-0.5">
            {/* Subtle Vintage Peony Corner Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 -right-3 opacity-75 hidden sm:block"
            >
              <VintagePeonyCornerSvg className="w-14 h-14" />
            </div>

            <div className="text-center space-y-1 pb-2 border-b border-[#7A2337]/28">
              <div className="inline-flex items-center justify-center gap-2">
                <ChapterOrnamentIcon chapterId="our-first-date" color="#7A2337" size={20} />
                <span className="text-[10px] tracking-[0.24em] uppercase text-[#7A2337] font-medium">
                  Chapter {page.chapterRoman || 'VII'} · 26 October
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-[31px] text-[#4E1422] leading-tight">
                Our Little Adventure ♡
              </h2>
              <p className="font-display italic text-[13.5px] sm:text-[15px] text-[#6E3E3B]">
                A day that became one of our favourite memories.
              </p>
            </div>

            {/* Tilted Instant-Film Cover Mirror Selfie + Animated Transparent Cover Envelope */}
            <div className="my-auto flex flex-col items-center gap-3">
              <figure className="w-full max-w-[272px] mx-auto -rotate-[1.2deg]">
                <button
                  type="button"
                  data-no-page-drag="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLightbox(FIRST_DATE_LIGHTBOX_SLIDES, 0);
                  }}
                  aria-label="Open our 26 October mall mirror selfie full screen"
                  className="group relative w-full rounded-[4px] bg-[#FFFDF7] p-2 pb-7 border border-[#C6A27E]/65 shadow-[0_14px_26px_-14px_rgba(44,12,20,0.5)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A2337]"
                >
                  <div className="relative w-full aspect-[4/3] overflow-hidden rounded-[2px] bg-[#211316]/10">
                    <img
                      src={FIRST_DATE_COVER_PHOTO.url}
                      alt={FIRST_DATE_COVER_PHOTO.alt}
                      referrerPolicy="no-referrer"
                      loading="eager"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-cover object-top block transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-[#240D13]/82 border border-[#E4C285]/60 text-[#FAF0DE] flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <Expand className="w-3 h-3" aria-hidden="true" />
                    </span>
                  </div>
                  <span className="absolute bottom-1.5 inset-x-2.5 flex items-center justify-between text-left">
                    <span className="font-hand text-[15px] text-[#5B1D2C]">
                      26 October · our first date ♡
                    </span>
                    <Heart
                      className="w-3 h-3 text-[#8A233B] fill-[#8A233B]/35 shrink-0"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </figure>

              {/* Background-Removed Gently Animated Burgundy Wax-Sealed Cover Letter */}
              <AnimatedCoverEnvelope compact />
            </div>
          </div>
        );

      /* =====================================================================
         CHAPTER VII PAGE 2 — THE PLAN ♡ & 26 OCTOBER DATE FILM
         ===================================================================== */
      case 'ch6-diary-craft':
        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-0.5">
            <div className="text-center space-y-0.5 pb-1.5 border-b border-[#7A2337]/25">
              <p className="inline-flex items-center justify-center gap-1.5 text-[9.5px] tracking-[0.22em] uppercase text-[#7A2337] font-medium">
                <Film className="w-3 h-3" aria-hidden="true" />
                <span>26 October · Our Date Film &amp; Plan</span>
              </p>
              <h3 className="font-display text-2xl sm:text-[26px] text-[#4E1422] leading-tight">
                {page.title}
              </h3>
            </div>

            {/* Embedded 16:9 YouTube Date Video (36ZxECwLHsM) */}
            <div className="w-full flex flex-col items-center">
              <SarjapurYouTubePlayer
                videoId={page.youtubeVideoId || FIRST_DATE_YOUTUBE_ID}
                title="Our First Date — 26 October"
                loadTier={videoLoadTier}
                pauseSignal={videoPauseSignal}
                onPlaybackActiveChange={onVideoPlaybackChange}
              />
            </div>

            {/* Vintage Torn-Paper "The Plan ♡" Six-Stop Chronological Route Summary */}
            <div
              className="my-auto rounded-lg border border-[#B28B6B]/45 bg-[#FFF9ED]/92 px-3.5 py-2.5 shadow-[0_8px_18px_-14px_rgba(48,14,22,0.38)] space-y-1.5"
              data-no-page-drag="true"
            >
              <div className="flex items-center justify-between border-b border-[#9A744B]/24 pb-1">
                <p className="font-hand text-lg text-[#541524] leading-none">The Plan ♡</p>
                <span className="text-[9.5px] tracking-[0.18em] uppercase text-[#7D5642]">
                  6 Stops · Bengaluru
                </span>
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-[11.5px] text-[#3B2123]">
                {FIRST_DATE_STOPS.map((stop) => (
                  <li key={`plan-${stop.id}`} className="flex items-baseline gap-1.5 min-w-0">
                    <span className="font-serif text-[10px] font-semibold text-[#7A2337] tabular-nums shrink-0">
                      {stop.stopNumber}.
                    </span>
                    <span className="truncate">{stop.postcardHeading}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Smooth Jump Button to the Full Interactive Bengaluru Route Map & Scrapbook Below */}
            <div className="pt-1 flex justify-center" data-no-page-drag="true">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const el = document.getElementById('first-date-route-map');
                  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="min-h-[38px] inline-flex items-center gap-2 px-4 py-1.5 rounded-lg border border-[#7A2337]/38 bg-[#541524] hover:bg-[#6A1C2F] text-[#FAF0DE] text-[11px] tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A462]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#E8C98F]" aria-hidden="true" />
                <span>Explore Interactive Map &amp; Diary Below</span>
              </button>
            </div>
          </div>
        );

      /* =====================================================================
         CHAPTER VI PAGE 1 — THE JOURNEY BEGINS (OPENING STORY & HERO PHOTO)
         ===================================================================== */
      case 'ch6-sarjapur-opening': {
        const gallery = page.galleryPhotos || page.photos || [];
        const heroPhoto = page.photos?.[0] || gallery[0];
        const lightboxSlides: LightboxSlide[] = gallery.map((p) => ({
          url: p.url,
          title: p.title || 'The Night We Took the Long Way',
          caption: p.caption,
        }));

        return (
          <div className="h-full flex flex-col justify-between gap-2 py-0.5">
            {/* Travel Journal Opening Header with Subtle Margin Stickers */}
            <div className="relative text-center space-y-1 pb-1.5 border-b border-[#9A743B]/32">
              <div className="hidden sm:block pointer-events-none absolute -top-1 left-0 opacity-80">
                <HelmetStickerSvg className="w-7 h-7" />
              </div>
              <div className="hidden sm:block pointer-events-none absolute -top-0.5 right-0 opacity-80">
                <RainDropletsStickerSvg className="w-7 h-6" />
              </div>

              <div className="inline-flex items-center justify-center gap-1.5">
                <ChapterOrnamentIcon
                  chapterId="the-night-we-took-the-long-way"
                  color="#9E6E2E"
                  size={18}
                />
                <span className="text-[9.5px] tracking-[0.24em] uppercase text-[#865F2D] font-medium">
                  CHAPTER {page.chapterRoman || 'VI'} ·{' '}
                  {page.categoryLabel || 'A LATE-NIGHT JOURNEY'}
                </span>
              </div>
              <h2 className="font-display text-[21px] sm:text-[25px] tracking-[0.06em] text-[#2F161D] leading-[1.08] text-balance px-4 sm:px-7">
                {page.title}
              </h2>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#6D4735] font-medium">
                {page.subtitle || 'REVA TO SARJAPUR'}
                {page.companionLine && (
                  <>
                    <span className="mx-1.5 text-[#B8843B]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#541524]">{page.companionLine}</span>
                  </>
                )}
              </p>
            </div>

            {/* Uncropped Hero Photograph (Full Aspect Ratio Preserved with object-contain) */}
            {heroPhoto && (
              <figure className="w-full flex flex-col items-center">
                <button
                  type="button"
                  data-no-page-drag="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLightbox(lightboxSlides, page.photoStartIndex ?? 0);
                  }}
                  aria-label="View hero photograph full screen"
                  className="group relative inline-flex justify-center rounded-[8px] p-[5px] bg-gradient-to-b from-[#FAF0DD] to-[#EAD7B6] border border-[#B08442]/65 shadow-[0_12px_26px_-14px_rgba(28,14,18,0.58)] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6234]"
                >
                  <div className="relative rounded-[4px] overflow-hidden bg-[#15111A]">
                    <img
                      src={heroPhoto.url}
                      alt={heroPhoto.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="max-h-[188px] sm:max-h-[214px] w-auto h-auto max-w-full object-contain block transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#19131D]/82 border border-[#DFB46B]/55 text-[#FAF0DE] flex items-center justify-center opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              </figure>
            )}

            {/* Clean Unboxed Journey Details Strip (Zero Pills) */}
            <div className="py-1 border-y border-[#9A743B]/26 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-0.5 text-[9px] tracking-[0.17em] uppercase text-[#644232]">
              <span className="font-semibold text-[#541524]">APPROX. 45 KM THERE &amp; BACK</span>
              <span className="text-[#B8843B]" aria-hidden="true">
                ·
              </span>
              <span>COLD WEATHER AND RAIN</span>
            </div>

            {/* Exact Verbatim Story Text */}
            <div className="my-auto space-y-1.5 font-chronicle-prose text-[12.8px] sm:text-[13.5px] leading-[1.52] text-[#28171A] px-0.5">
              {page.paragraphs?.[0] && (
                <p className="font-chronicle-prose text-[13.2px] sm:text-[13.8px] leading-[1.52] text-[#28171A]">
                  <IlluminatedInitial letter={page.paragraphs[0][0]} />
                  {page.paragraphs[0].slice(1)}
                </p>
              )}
              {page.paragraphs?.slice(1, -1).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
              {page.paragraphs && page.paragraphs.length > 1 && (
                <p className="italic text-[#4D1724] font-medium pt-0.5">
                  {page.paragraphs[page.paragraphs.length - 1]}
                </p>
              )}
            </div>

            <div className="pt-0.5">
              <ManuscriptRule />
            </div>
          </div>
        );
      }

      /* =====================================================================
         CHAPTER VI PAGE 2 — THE JOURNEY IN MOTION + SIGNATURE ANIMATED ROUTE
         ===================================================================== */
      case 'ch6-sarjapur-film': {
        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-0.5">
            {/* Dedicated Film Page Header */}
            <div className="text-center space-y-1 pb-1.5 border-b border-[#9A743B]/30">
              <p className="inline-flex items-center justify-center gap-1.5 text-[9.5px] tracking-[0.25em] uppercase text-[#865F2D] font-medium">
                <Film className="w-3 h-3" aria-hidden="true" />
                <span>{page.categoryLabel || 'THE JOURNEY IN MOTION'}</span>
              </p>
              <h3 className="font-display text-2xl sm:text-[28px] tracking-[0.06em] text-[#2F161D] leading-[1.06] text-balance">
                {page.title}
              </h3>
              {page.subtitle && (
                <p className="font-display italic text-[13.5px] sm:text-[14.5px] text-[#664638] leading-snug">
                  {page.subtitle}
                </p>
              )}
            </div>

            {/* Large, Prominent Framed 16:9 YouTube Film Player */}
            <div className="w-full flex flex-col items-center">
              <SarjapurYouTubePlayer
                videoId={page.youtubeVideoId || 'cmgPu07YQEE'}
                title="REVA to Sarjapur — One Cold, Rainy Night"
                loadTier={videoLoadTier}
                pauseSignal={videoPauseSignal}
                onPlaybackActiveChange={onVideoPlaybackChange}
              />
            </div>

            {/* Signature Animated REVA -> SARJAPUR -> REVA Two-Rider Route Map */}
            <div className="my-auto w-full flex flex-col items-center">
              <SarjapurRouteAnimation active={videoLoadTier === 'active'} />
            </div>
          </div>
        );
      }

      /* =====================================================================
         CHAPTER VI PAGES 3–6 — DEDICATED FULL-VISIBILITY PHOTOGRAPH PLATES
         ===================================================================== */
      case 'ch6-sarjapur-photo-plate': {
        const photo = page.photos?.[0];
        const gallery = page.galleryPhotos || page.photos || [];
        const slideIndex = page.photoStartIndex ?? 0;
        const isClosingPlate = page.stickerTheme === 'closing-stamp';
        const isLandscape = photo?.orientation === 'landscape';

        const lightboxSlides: LightboxSlide[] = gallery.map((p) => ({
          url: p.url,
          title: p.title || 'The Night We Took the Long Way',
          caption: p.caption,
        }));

        const renderTopMarginStickers = () => {
          switch (page.stickerTheme) {
            case 'moto-pin':
              return (
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#9A743B]/28">
                  <LocationPinStickerSvg label="REVA" tone="gold" />
                  <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#865F2D] font-medium truncate">
                    {page.categoryLabel || 'FROM THE JOURNEY'}
                  </p>
                  <MotorcycleStickerSvg className="w-12 h-8 shrink-0 opacity-90" />
                </div>
              );
            case 'rain-arrow':
              return (
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#9A743B]/28">
                  <RainDropletsStickerSvg className="w-7 h-6 shrink-0 opacity-85" />
                  <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#865F2D] font-medium truncate">
                    {page.categoryLabel || 'FROM THE JOURNEY'}
                  </p>
                  <GoldRouteArrowSvg className="w-12 h-4 shrink-0 opacity-85" />
                </div>
              );
            case 'cloud-road':
              return (
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#9A743B]/28">
                  <RainCloudStickerSvg className="w-10 h-8 shrink-0 opacity-85" />
                  <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#865F2D] font-medium truncate">
                    {page.categoryLabel || 'FROM THE JOURNEY'}
                  </p>
                  <WindingRoadStickerSvg className="w-16 h-6 shrink-0 opacity-85" />
                </div>
              );
            case 'closing-stamp':
            default:
              return (
                <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#9A743B]/28">
                  <LocationPinStickerSvg label="SARJAPUR" tone="burgundy" />
                  <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#865F2D] font-medium truncate">
                    {page.categoryLabel || 'THE LONG WAY HOME'}
                  </p>
                  <LocationPinStickerSvg label="REVA" tone="gold" />
                </div>
              );
          }
        };

        return (
          <div className="h-full flex flex-col justify-between gap-2.5 py-0.5">
            {/* Travel-Journal Margin Sticker Header */}
            {renderTopMarginStickers()}

            {/* Large, Full-Visibility Uncropped Photograph (object-contain, Zero Cropping) */}
            {photo && (
              <figure className="my-auto w-full flex flex-col items-center justify-center gap-2.5">
                <button
                  type="button"
                  data-no-page-drag="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenLightbox(lightboxSlides, slideIndex);
                  }}
                  aria-label={`View photograph full screen: ${photo.title || photo.alt}`}
                  className="group relative inline-flex items-center justify-center max-w-full rounded-[10px] p-2 bg-gradient-to-b from-[#FCF3E2] to-[#EAD8B8] border border-[#B08442]/65 shadow-[0_14px_30px_-14px_rgba(32,14,18,0.52)] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6234]"
                >
                  <div className="relative rounded-[5px] overflow-hidden bg-[#141019]">
                    <img
                      src={photo.url}
                      alt={photo.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className={`w-auto h-auto max-w-full object-contain block transition-transform duration-500 group-hover:scale-[1.015] ${
                        isClosingPlate
                          ? 'max-h-[295px] sm:max-h-[330px]'
                          : isLandscape
                            ? 'max-h-[340px] sm:max-h-[380px]'
                            : 'max-h-[395px] sm:max-h-[435px]'
                      }`}
                    />
                    <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#19131D]/84 border border-[#DFB46B]/60 text-[#FAF0DE] flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow-md">
                      <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>

                {/* Understated Truthful Caption (Zero Invented Dates/Places) */}
                {photo.caption && (
                  <figcaption className="text-center max-w-sm px-2 space-y-0.5">
                    <p className="font-display italic text-[14.5px] sm:text-[15.5px] text-[#4E232B] leading-snug">
                      {photo.caption}
                    </p>
                  </figcaption>
                )}
              </figure>
            )}

            {/* Closing Travel-Journal Stamp on Final Photo Page, or Subtle Viewer Hint */}
            {isClosingPlate ? (
              <div className="pt-1.5 border-t border-[#9A743B]/26 flex items-center justify-between gap-3">
                <div className="text-left space-y-0.5 min-w-0">
                  <p className="text-[9.5px] tracking-[0.2em] uppercase font-semibold text-[#541524]">
                    REVA → SARJAPUR → REVA
                  </p>
                  <p className="text-[9.5px] tracking-[0.15em] uppercase text-[#7A5B36]">
                    Approx. 45 km · With Shahul · Tap photo to zoom
                  </p>
                </div>
                <JourneyCompletedStampSvg className="w-20 h-20 shrink-0 -rotate-6 opacity-90" />
              </div>
            ) : (
              <div className="pt-1 border-t border-[#9A743B]/22 flex items-center justify-between gap-2 text-[9.5px] tracking-[0.16em] uppercase text-[#7A5B36]">
                <span>Tap photograph to view full screen</span>
                <span className="tabular-nums text-[#541524]/80 font-medium">
                  {String(slideIndex + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
        );
      }

      /* =====================================================================
         CHAPTER VIII OPENER: OUR OUTINGS & POLAROID MOMENT
         ===================================================================== */
      case 'ch7-outings-opener': {
        const heroPhoto = page.photos?.[0];
        return (
          <div className="h-full flex flex-col justify-between gap-3 py-0.5">
            <div className="text-center space-y-1 pb-1.5 border-b border-[#7A2337]/28">
              <div className="inline-flex items-center justify-center gap-2">
                <ChapterOrnamentIcon chapterId="our-outings" color="#7A2337" size={22} />
                <span className="text-[10px] tracking-[0.24em] uppercase text-[#7A2337] font-medium">
                  Chapter {page.chapterRoman || 'VIII'}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-[32px] text-[#541524] leading-tight">
                {page.title}
              </h2>
              {page.subtitle && (
                <p className="font-display italic text-sm sm:text-[15px] text-[#6B4A3A]">
                  {page.subtitle}
                </p>
              )}
            </div>

            {/* Real Preserved Shared Portrait in Polaroid Frame */}
            {heroPhoto && (
              <PhotoPlate
                photo={heroPhoto}
                allPhotos={page.photos || [heroPhoto]}
                index={0}
                onOpenLightbox={onOpenLightbox}
                polaroid
                maxHeightClass="max-h-[175px] sm:max-h-[195px]"
              />
            )}

            {/* Existing Documented Outings Route Log (No fabricated destinations) */}
            {page.outingStops && page.outingStops.length > 0 && (
              <div className="rounded-lg border border-[#9A743B]/35 bg-[#F6E9D2]/75 px-3.5 py-2.5 space-y-1.5">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#7A2337] flex items-center gap-1.5">
                  <MapPin className="w-3 h-3" aria-hidden="true" />
                  <span>Stops Along the Way</span>
                </p>
                <ul className="space-y-1">
                  {page.outingStops.map((stop) => (
                    <li
                      key={stop.id}
                      className="flex items-baseline justify-between gap-2 text-[12.5px] sm:text-[13px] text-[#351F1F] border-b border-dotted border-[#9A743B]/25 last:border-b-0 pb-1 last:pb-0"
                    >
                      <span className="font-medium text-[#4E1624] truncate">
                        {stop.roman}. {stop.eventName}
                      </span>
                      <span className="italic text-[11.5px] text-[#6C4F3A] shrink-0">
                        {stop.subtitle}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      }

      /* =====================================================================
         PAGE 24 — CLOSING COLOPHON & NEXT SECTION LINK
         ===================================================================== */
      case 'ch7-closing-colophon':
        return (
          <div className="h-full flex flex-col items-center justify-between text-center py-3 sm:py-4">
            <div className="space-y-1">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#7E5D38]">
                End of Volume I · Colophon
              </p>
              <h3 className="font-display text-3xl sm:text-4xl text-[#541524] leading-tight">
                {page.title}
              </h3>
            </div>

            <div className="my-auto space-y-4 max-w-sm mx-auto">
              <InteractiveWaxSeal
                tone="burgundy"
                monogram="S"
                hiddenNote={{
                  label: 'Irfan’s Seal',
                  text: 'Every chapter inside this book is real, kept carefully for Sonakshi.',
                }}
              />

              {page.paragraphs?.[0] && (
                <p className="font-chronicle-prose text-[16px] leading-[1.72] text-[#2F1B1A]">
                  {page.paragraphs[0]}
                </p>
              )}

              <ManuscriptRule />

              <p className="font-hand text-2xl text-[#6E2133]">
                {page.handwrittenCaption || 'Made with memories, kept with love.'}
              </p>

              <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.18em] uppercase text-[#7E5D38]">
                <Heart className="w-3 h-3 text-[#7A2337]" aria-hidden="true" />
                <span>Kept by Irfan, for Sonakshi</span>
              </p>
            </div>

            <div
              data-no-page-drag="true"
              className="w-full pt-3 border-t border-[#9A743B]/28 space-y-2.5"
            >
              <Link
                to="/special-memories"
                onClick={(e) => e.stopPropagation()}
                className="group w-full rounded-lg border border-[#7A2337]/35 bg-gradient-to-r from-[#541524] via-[#651A2C] to-[#541524] hover:from-[#651A2C] hover:to-[#782035] px-4 py-3 text-left flex items-center justify-between gap-3 transition-all shadow-[0_10px_24px_-12px_rgba(64,14,26,0.65)]"
              >
                <div className="min-w-0">
                  <p className="text-[9.5px] tracking-[0.22em] uppercase text-[#E4C58A]">
                    The Story Continues · Section 02
                  </p>
                  <p className="font-display text-lg sm:text-xl text-[#FAF0DE] leading-snug">
                    Step into Special Memories
                  </p>
                </div>
                <ArrowRight
                  className="w-4 h-4 text-[#E4C58A] shrink-0 group-hover:translate-x-1 transition-transform"
                  aria-hidden="true"
                />
              </Link>

              <div className="flex items-center justify-center gap-4 text-[10px] tracking-[0.16em] uppercase text-[#6E4738]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenContents();
                  }}
                  className="min-h-[36px] inline-flex items-center gap-1.5 hover:text-[#541524] transition-colors cursor-pointer"
                >
                  <List className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Contents</span>
                </button>

                <span className="text-[#9A743B]/45" aria-hidden="true">
                  ·
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseToCover();
                  }}
                  className="min-h-[36px] inline-flex items-center gap-1.5 hover:text-[#541524] transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Close Cover</span>
                </button>
              </div>
            </div>
          </div>
        );
    }
  };

  const isRainyNightChapter = page.chapterId === 'the-night-we-took-the-long-way';

  return (
    <article
      className={`relative w-full h-full min-h-[550px] sm:min-h-[615px] lg:min-h-[650px] paper-grain-surface text-[#2C1919] flex flex-col justify-between px-6 py-7 sm:px-9 sm:py-8 overflow-hidden ${
        isRainyNightChapter
          ? 'bg-gradient-to-br from-[#F4EBDC] via-[#ECE0CC] to-[#E1D0B6]'
          : 'bg-gradient-to-br from-[#FBF4E5] via-[#F5E9D2] to-[#EEDDC1]'
      }`}
      style={{ boxShadow: gutterShadow }}
    >
      {/* Subtle Rainy-Night Dusk & Warm Streetlight Glow Wash for Chapter VII */}
      {isRainyNightChapter && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 80% 42% at 50% 0%, rgba(34, 28, 42, 0.08) 0%, transparent 65%), radial-gradient(ellipse 65% 38% at 85% 95%, rgba(214, 154, 72, 0.11) 0%, transparent 70%)',
          }}
        />
      )}

      {/* Antique Manuscript Corner Frame */}
      <ManuscriptCornerFrame
        ornate={
          page.kind === 'dedication-ex-libris' ||
          page.kind === 'title-frontispiece' ||
          page.kind === 'table-of-contents-1' ||
          page.kind === 'table-of-contents-2' ||
          page.kind === 'ch1-cr-elections' ||
          page.kind === 'ch2-opening' ||
          page.kind === 'ch6-sarjapur-opening'
        }
        accentColor={page.accentHex}
      />

      {/* Running Top Folio Header */}
      <header className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.2em] uppercase text-[#7E5D38]/90 pb-2 mb-1 border-b border-[#9A743B]/20">
        <span className="truncate">{page.headerLabel}</span>
        {page.chapterRoman && (
          <span className="font-display italic text-xs tracking-normal normal-case text-[#6E2133] shrink-0 pl-2">
            Ch. {page.chapterRoman}
          </span>
        )}
      </header>

      {/* Main Page Content */}
      <div className="relative z-10 flex-1 flex flex-col">{renderBody()}</div>

      {/* Traditional Centered Bottom Automatic Folio Number */}
      <footer className="relative z-10 pt-2 mt-1 flex items-center justify-center">
        <span className="font-display text-sm tabular-nums text-[#7E5D38]">
          — {String(page.pageNumber).padStart(2, '0')} —
        </span>
      </footer>
    </article>
  );
});
