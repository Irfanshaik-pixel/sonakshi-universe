import { memo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Camera,
  Check,
  Expand,
  Feather,
  Film,
  Image as ImageIcon,
  PencilLine,
  RotateCcw,
} from 'lucide-react';
import {
  CHRONICLE_BOOK_SUBTITLE,
  CHRONICLE_BOOK_TITLE,
  CHRONICLE_SUPPORTING_LINE,
  DEFAULT_CLOSING_MESSAGE_PLACEHOLDER,
  IKEA_VISIT_DATE_TITLE,
  STORY_SECTION_ORDER,
  type ChronicleMediaItem,
  type ChronicleMediaOverride,
  type ChroniclePage,
  type ChronicleSectionOverride,
  type ChronicleTocEntry,
  type ResolvedStorySection,
  type StorySectionId,
} from '../../data/royalChronicle';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import {
  InteractiveWaxSeal,
  ManuscriptCornerFrame,
  ManuscriptRule,
  PressedBotanicalAccent,
} from './ChronicleOrnaments';
import { ChronicleSectionIllustration } from './ChronicleSectionIllustrations';
import { ChronicleVideoPlate, type VideoLoadTier } from './ChronicleVideoPlate';
import { FirstFrameFolio } from './FirstFrameFolio';

interface ChroniclePageContentProps {
  page: ChroniclePage;
  sections: Record<StorySectionId, ResolvedStorySection>;
  tocEntries: ChronicleTocEntry[];
  visitedSections: StorySectionId[];
  sectionStartPageIndex: Record<StorySectionId, number>;
  sectionFirstMemoryPageIndex: Record<StorySectionId, number>;
  side: 'left' | 'right' | 'single';
  isBookmarked: boolean;
  shouldLoadMedia: boolean;
  videoLoadTier?: VideoLoadTier;
  videoPauseSignal?: number;
  onVideoPlaybackChange?: (playing: boolean) => void;
  firstFrameNarrative: string;
  closingNote: string;
  onUpdateMedia: (mediaId: string, patch: Partial<ChronicleMediaOverride>) => void;
  onUpdateSection: (sectionId: StorySectionId, patch: Partial<ChronicleSectionOverride>) => void;
  onSaveFirstFrameNarrative: (text: string) => void;
  onSaveClosingNote: (note: string) => void;
  onOpenPhoto: (photo: ChronicleMediaItem) => void;
  onContinueFromFirstFrame: () => void;
  onNavigateToPageIndex: (pageIndex: number) => void;
  onOpenOrganiser: () => void;
  onReturnToStart: () => void;
}

/**
 * Uncropped archival photograph plate preserving exact natural aspect ratio
 * and editable caption/annotation metadata.
 */
function ArchivalPhotoPlate({
  item,
  variant = 'royal',
  shouldLoad,
  onUpdateMedia,
  onOpenPhoto,
  compact = false,
  showCompactCaption = false,
}: {
  item: ChronicleMediaItem;
  variant?: 'royal' | 'botanical' | 'collage' | 'cinematic';
  shouldLoad: boolean;
  onUpdateMedia: (mediaId: string, patch: Partial<ChronicleMediaOverride>) => void;
  onOpenPhoto: (photo: ChronicleMediaItem) => void;
  compact?: boolean;
  showCompactCaption?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [captionDraft, setCaptionDraft] = useState(item.caption || '');
  const [annotationDraft, setAnnotationDraft] = useState(item.annotation || '');

  const frameStyle =
    variant === 'royal'
      ? 'p-2 sm:p-2.5 bg-gradient-to-b from-[#3B1220] via-[#270B15] to-[#1D0810] border border-[#C69F59]/65 shadow-[0_14px_30px_-12px_rgba(32,12,18,0.58)]'
      : variant === 'collage'
        ? 'p-1.5 bg-[#FAF4E8] border border-[#9A743B]/45 shadow-[0_10px_24px_-10px_rgba(32,12,18,0.38)]'
        : 'p-1.5 sm:p-2 bg-[#2B0F1A] border border-[#B99252]/58 shadow-[0_14px_32px_-12px_rgba(32,12,18,0.52)]';

  const handleSave = () => {
    onUpdateMedia(item.id, {
      caption: captionDraft.trim(),
      annotation: annotationDraft.trim(),
    });
    setEditing(false);
  };

  return (
    <figure className="w-full flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onOpenPhoto(item);
        }}
        aria-label={`Inspect ${item.title || item.alt} full screen`}
        className={`group relative block w-full rounded-[10px] ${frameStyle} transition-transform duration-300 hover:scale-[1.01] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6E2133]`}
      >
        {(variant === 'royal' || variant === 'cinematic') && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 left-1 w-2.5 h-2.5 border-t border-l border-[#E6C79C]/65"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 right-1 w-2.5 h-2.5 border-t border-r border-[#E6C79C]/65"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 left-1 w-2.5 h-2.5 border-b border-l border-[#E6C79C]/65"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 right-1 w-2.5 h-2.5 border-b border-r border-[#E6C79C]/65"
            />
          </>
        )}

        <div
          className="relative w-full overflow-hidden rounded-[6px] bg-[#160A14]"
          style={{ aspectRatio: `${item.width} / ${item.height}` }}
        >
          {shouldLoad ? (
            <img
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              referrerPolicy="no-referrer"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="block w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full bg-[#241320]/40" aria-hidden="true" />
          )}

          <span className="pointer-events-none absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#160A14]/82 border border-[#E6C79C]/40 text-[9px] tracking-[0.14em] uppercase text-[#F7F1EB] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
            <Expand className="w-2.5 h-2.5 text-[#E6C79C]" aria-hidden="true" />
            <span>Inspect</span>
          </span>
        </div>
      </button>

      {(!compact || showCompactCaption) && (
        <figcaption
          className="w-full text-center space-y-1 px-1"
          onClick={(e) => e.stopPropagation()}
        >
          {!compact && (item.dateLabel || item.eventName) && (
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#8A673B]">
              {[item.dateLabel, item.eventName].filter(Boolean).join(' · ')}
            </p>
          )}
          {item.title && (
            <p
              className={
                compact
                  ? 'font-display text-sm sm:text-base text-[#2E191C] leading-tight'
                  : 'font-display text-lg sm:text-xl text-[#2E191C] leading-tight'
              }
            >
              {item.title}
            </p>
          )}

          {editing ? (
            <div className="space-y-1.5 pt-1 text-left">
              <textarea
                value={captionDraft}
                onChange={(e) => setCaptionDraft(e.target.value)}
                rows={2}
                placeholder="Write a personal caption for this photograph..."
                className="w-full rounded-md border border-[#9A743B]/50 bg-[#FDF8EE] px-2.5 py-1.5 font-hand text-base text-[#2E191C] focus:outline-none focus:border-[#6E2133]"
              />
              <input
                type="text"
                value={annotationDraft}
                onChange={(e) => setAnnotationDraft(e.target.value)}
                placeholder="Short personal annotation (optional)"
                className="w-full rounded-md border border-[#9A743B]/40 bg-[#FDF8EE] px-2.5 py-1 text-xs text-[#4C312C] focus:outline-none focus:border-[#6E2133]"
              />
              <div className="flex items-center justify-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleSave}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#6E2133] text-[#FAF3E6] text-[10px] tracking-[0.14em] uppercase cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCaptionDraft(item.caption || '');
                    setAnnotationDraft(item.annotation || '');
                    setEditing(false);
                  }}
                  className="px-2.5 py-1 rounded border border-[#9A743B]/40 text-[#593F35] text-[10px] tracking-[0.14em] uppercase cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-0.5">
              {item.caption && (
                <p
                  className={
                    compact
                      ? 'font-hand text-base text-[#4C312C] leading-snug'
                      : 'font-hand text-lg sm:text-[1.18rem] text-[#4C312C] leading-snug'
                  }
                >
                  {item.caption}
                </p>
              )}
              {item.annotation && (
                <p className="text-[11px] italic text-[#7A5E42]">{item.annotation}</p>
              )}
              <button
                type="button"
                onClick={() => {
                  setCaptionDraft(item.caption || '');
                  setAnnotationDraft(item.annotation || '');
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1 text-[10px] tracking-[0.15em] uppercase text-[#8A673B] hover:text-[#6E2133] transition-colors cursor-pointer"
              >
                <Feather className="w-3 h-3" aria-hidden="true" />
                <span>{item.caption || item.annotation ? 'Edit note' : 'Add note'}</span>
              </button>
            </div>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Individual Section Opening Page (Sections I–VIII).
 * Displays section number, editable title/event/subtitle/date (only when known),
 * dedicated bespoke illustration, reserved media area, reserved narrative area,
 * and a clear Enter Memory action — with zero fabricated personal stories.
 */
function SectionOpeningLeaf({
  section,
  sectionMedia,
  firstMemoryPageIndex,
  onUpdateSection,
  onEnterMemory,
  onOpenPhoto,
  onOpenOrganiser,
}: {
  section: ResolvedStorySection;
  sectionMedia: ChronicleMediaItem[];
  firstMemoryPageIndex: number;
  onUpdateSection: (sectionId: StorySectionId, patch: Partial<ChronicleSectionOverride>) => void;
  onEnterMemory: (targetIdx: number) => void;
  onOpenPhoto: (photo: ChronicleMediaItem) => void;
  onOpenOrganiser: () => void;
}) {
  const [editingMeta, setEditingMeta] = useState(false);
  const [titleDraft, setTitleDraft] = useState(section.title);
  const [eventDraft, setEventDraft] = useState(section.eventName);
  const [subtitleDraft, setSubtitleDraft] = useState(section.subtitle);
  const [dateDraft, setDateDraft] = useState(section.displayDate || '');

  const photoCount = sectionMedia.filter((m) => m.mediaType === 'image').length;
  const videoCount = sectionMedia.filter((m) => m.mediaType === 'video').length;

  const handleSaveMeta = () => {
    onUpdateSection(section.id, {
      title: titleDraft.trim() || section.title,
      eventName: eventDraft.trim() || section.eventName,
      subtitle: subtitleDraft.trim() || section.subtitle,
      dateLabel: dateDraft.trim(),
    });
    setEditingMeta(false);
  };

  return (
    <div className="space-y-4 px-0.5 flex flex-col justify-between">
      {/* Header: Roman Numeral · Event · Confirmed Date · Editable Title */}
      <div className="text-center space-y-1.5">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-[10px] tracking-[0.24em] uppercase text-[#7E5D35]">
          <span className="font-semibold" style={{ color: section.accentHex }}>
            Section {section.romanNumeral} of VIII
          </span>
          <span aria-hidden="true">·</span>
          <span>{section.eventName}</span>
          {section.displayDate && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#6E2133] font-medium">
                {section.displayDate}
              </span>
            </>
          )}
        </div>

        <h3 className="font-display text-[1.65rem] sm:text-[1.95rem] tracking-[0.07em] text-[#241316] leading-tight text-balance">
          {section.title}
        </h3>

        <p className="font-display italic text-sm sm:text-[15px] text-[#5B3A32]">
          {section.subtitle}
        </p>

        <ManuscriptRule className="w-36" />
      </div>

      {/* Dedicated Section-Specific Antique Illustration Plate */}
      <div className="py-0.5">
        <ChronicleSectionIllustration
          motif={section.motif}
          accentHex={section.accentHex}
          variant="plate"
        />
      </div>

      {/* Inline Metadata Editor (keeps structural labels editable anytime) */}
      {editingMeta ? (
        <div
          className="rounded-lg border border-[#9A743B]/45 bg-[#FDF7EB] p-3 space-y-2 text-left"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="block space-y-0.5">
              <span className="text-[9px] tracking-[0.18em] uppercase text-[#7A5E42]">
                Section Title
              </span>
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="w-full rounded border border-[#9A743B]/40 bg-white px-2 py-1 text-xs text-[#261619] focus:outline-none focus:border-[#6E2133]"
              />
            </label>
            <label className="block space-y-0.5">
              <span className="text-[9px] tracking-[0.18em] uppercase text-[#7A5E42]">
                Event Name
              </span>
              <input
                type="text"
                value={eventDraft}
                onChange={(e) => setEventDraft(e.target.value)}
                className="w-full rounded border border-[#9A743B]/40 bg-white px-2 py-1 text-xs text-[#261619] focus:outline-none focus:border-[#6E2133]"
              />
            </label>
            <label className="block space-y-0.5">
              <span className="text-[9px] tracking-[0.18em] uppercase text-[#7A5E42]">
                Subtitle
              </span>
              <input
                type="text"
                value={subtitleDraft}
                onChange={(e) => setSubtitleDraft(e.target.value)}
                className="w-full rounded border border-[#9A743B]/40 bg-white px-2 py-1 text-xs text-[#261619] focus:outline-none focus:border-[#6E2133]"
              />
            </label>
            <label className="block space-y-0.5">
              <span className="text-[9px] tracking-[0.18em] uppercase text-[#7A5E42]">
                Date (Optional)
              </span>
              <input
                type="text"
                value={dateDraft}
                onChange={(e) => setDateDraft(e.target.value)}
                placeholder="Add confirmed date"
                className="w-full rounded border border-[#9A743B]/40 bg-white px-2 py-1 text-xs text-[#261619] focus:outline-none focus:border-[#6E2133]"
              />
            </label>
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditingMeta(false)}
              className="px-2.5 py-1 rounded border border-[#9A743B]/35 text-[10px] tracking-[0.15em] uppercase text-[#593F35] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveMeta}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#6E2133] text-[#FAF3E6] text-[10px] tracking-[0.15em] uppercase cursor-pointer"
            >
              <Check className="w-3 h-3" />
              <span>Save labels</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {/* Reserved Media Area */}
          <div
            className="rounded-lg border p-3 text-left"
            style={{
              backgroundColor: section.accentSoftBg,
              borderColor: section.borderTint,
            }}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#6D4D2C]">
                Media Folio
              </span>
              <span className="text-[10px] tracking-[0.12em] text-[#7A5E42] tabular-nums">
                {sectionMedia.length > 0
                  ? [
                      photoCount > 0 ? `${photoCount} ${photoCount === 1 ? 'photo' : 'photos'}` : null,
                      videoCount > 0 ? `${videoCount} ${videoCount === 1 ? 'video' : 'videos'}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')
                  : 'Reserved for photographs & videos'}
              </span>
            </div>

            {sectionMedia.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {sectionMedia.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.mediaType === 'image') {
                        onOpenPhoto(item);
                      } else {
                        onEnterMemory(firstMemoryPageIndex);
                      }
                    }}
                    className="group relative aspect-[4/3] rounded border border-[#9A743B]/45 bg-[#1B0A13] overflow-hidden cursor-pointer"
                  >
                    <img
                      src={item.mediaType === 'video' ? item.posterSrc || '' : item.src}
                      alt={item.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    {item.mediaType === 'video' && (
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-[8px] tracking-[0.14em] uppercase text-[#F3DCBA]">
                        Video
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 py-1.5 border border-dashed border-[#9A743B]/40 rounded px-3 bg-[#FBF6EB]/70">
                <div className="flex items-center gap-2 text-xs text-[#614239]">
                  <ImageIcon className="w-3.5 h-3.5 text-[#8A673B] shrink-0" aria-hidden="true" />
                  <Film className="w-3.5 h-3.5 text-[#8A673B] shrink-0" aria-hidden="true" />
                  <span className="font-display italic text-[13px]">
                    Space prepared for photographs & moving frames
                  </span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenOrganiser();
                  }}
                  className="text-[10px] tracking-[0.14em] uppercase text-[#6E2133] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Organise
                </button>
              </div>
            )}
          </div>

          {/* Reserved Narrative Area (Zero Fabricated Text) */}
          <div className="rounded-lg border border-[#9A743B]/32 bg-[#FAF2E3]/75 px-3.5 py-2.5 text-left space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#6D4D2C]">
                Narrative Leaf
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setTitleDraft(section.title);
                  setEventDraft(section.eventName);
                  setSubtitleDraft(section.subtitle);
                  setDateDraft(section.displayDate || '');
                  setEditingMeta(true);
                }}
                className="inline-flex items-center gap-1 text-[10px] tracking-[0.14em] uppercase text-[#8A673B] hover:text-[#6E2133] cursor-pointer"
              >
                <PencilLine className="w-3 h-3" aria-hidden="true" />
                <span>Edit labels</span>
              </button>
            </div>
            {section.narrative.trim().length > 0 ? (
              <p className="font-chronicle-prose text-sm text-[#352020] line-clamp-2">
                {section.narrative}
              </p>
            ) : (
              <p className="font-display italic text-[13px] text-[#6B4E42] leading-relaxed">
                Reserved for your personal story, captions, and hidden notes — ready when you
                supply them.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Primary Enter Memory Action */}
      <div className="pt-1 flex items-center justify-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEnterMemory(firstMemoryPageIndex);
          }}
          className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-md border border-[#8A673B]/65 bg-[#6E2133] text-[#FAF1E2] hover:bg-[#5B1929] transition-colors text-[11px] tracking-[0.2em] uppercase shadow-[0_6px_18px_-6px_rgba(74,18,32,0.55)] whitespace-nowrap cursor-pointer"
        >
          <span>
            {sectionMedia.length > 0 ? 'Enter Memory Folios' : 'Enter Memory Workspace'}
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

/**
 * Dedicated Memory Canvas Folio inside each section.
 * Prepares editable long-form narrative (English, Telugu, Tamil & Hinglish ready),
 * personal caption, timeline/date entry, reserved media framing, and hidden wax-seal note
 * without fabricating any personal stories or dates.
 */
function SectionMemoryCanvasLeaf({
  section,
  sectionMedia,
  nextSectionId,
  nextSectionLabel,
  nextSectionPageIndex,
  onUpdateSection,
  onOpenOrganiser,
  onNavigateToPageIndex,
}: {
  section: ResolvedStorySection;
  sectionMedia: ChronicleMediaItem[];
  nextSectionId: StorySectionId | null;
  nextSectionLabel: string | null;
  nextSectionPageIndex: number;
  onUpdateSection: (sectionId: StorySectionId, patch: Partial<ChronicleSectionOverride>) => void;
  onOpenOrganiser: () => void;
  onNavigateToPageIndex: (pageIndex: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [narrativeDraft, setNarrativeDraft] = useState(section.narrative);
  const [captionDraft, setCaptionDraft] = useState(section.caption);
  const [dateDraft, setDateDraft] = useState(section.displayDate || '');
  const [hiddenNoteDraft, setHiddenNoteDraft] = useState(section.hiddenNote);

  const handleSave = () => {
    onUpdateSection(section.id, {
      narrative: narrativeDraft,
      caption: captionDraft.trim(),
      dateLabel: dateDraft.trim(),
      hiddenNote: hiddenNoteDraft.trim(),
    });
    setEditing(false);
  };

  return (
    <div className="space-y-4 px-0.5 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="text-center space-y-1">
        <p className="text-[10px] tracking-[0.24em] uppercase text-[#8A673B]">
          Section {section.romanNumeral} · Memory Folio
        </p>
        <h3 className="font-display text-xl sm:text-2xl text-[#241316] tracking-[0.05em]">
          {section.eventName}
        </h3>
        {section.displayDate && (
          <p className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#6E2133] tabular-nums">
            <Calendar className="w-3 h-3 text-[#8A673B]" aria-hidden="true" />
            <span>{section.displayDate}</span>
          </p>
        )}
        <ManuscriptRule className="w-28" />
      </div>

      {/* Expandable Media & Narrative Slots */}
      {editing ? (
        <div
          className="space-y-2.5 text-left rounded-lg border border-[#9A743B]/45 bg-[#FDF7EB] p-3.5"
          onClick={(e) => e.stopPropagation()}
        >
          <label className="block space-y-1">
            <span className="text-[10px] tracking-[0.18em] uppercase text-[#6E2133]">
              Long-Form Personal Narrative (English, Telugu, Tamil or Hinglish)
            </span>
            <textarea
              value={narrativeDraft}
              onChange={(e) => setNarrativeDraft(e.target.value)}
              rows={5}
              placeholder="Write the memory for this section when ready..."
              className="w-full rounded border border-[#9A743B]/45 bg-white px-3 py-2 font-chronicle-prose text-sm text-[#261619] focus:outline-none focus:border-[#6E2133]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <label className="block space-y-0.5">
              <span className="text-[9px] tracking-[0.18em] uppercase text-[#7A5E42]">
                Personal Caption
              </span>
              <input
                type="text"
                value={captionDraft}
                onChange={(e) => setCaptionDraft(e.target.value)}
                placeholder="Handwritten line or caption"
                className="w-full rounded border border-[#9A743B]/40 bg-white px-2.5 py-1.5 font-hand text-base text-[#261619] focus:outline-none focus:border-[#6E2133]"
              />
            </label>
            <label className="block space-y-0.5">
              <span className="text-[9px] tracking-[0.18em] uppercase text-[#7A5E42]">
                Confirmed Date
              </span>
              <input
                type="text"
                value={dateDraft}
                onChange={(e) => setDateDraft(e.target.value)}
                placeholder="e.g., 10 September 2026"
                className="w-full rounded border border-[#9A743B]/40 bg-white px-2.5 py-1.5 text-xs text-[#261619] focus:outline-none focus:border-[#6E2133]"
              />
            </label>
          </div>

          <label className="block space-y-0.5">
            <span className="text-[9px] tracking-[0.18em] uppercase text-[#7A5E42]">
              Hidden Wax-Seal Note (Optional)
            </span>
            <input
              type="text"
              value={hiddenNoteDraft}
              onChange={(e) => setHiddenNoteDraft(e.target.value)}
              placeholder="A quiet note tucked behind the wax seal"
              className="w-full rounded border border-[#9A743B]/40 bg-white px-2.5 py-1.5 font-hand text-base text-[#261619] focus:outline-none focus:border-[#6E2133]"
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-3 py-1.5 rounded border border-[#9A743B]/40 text-[10px] tracking-[0.16em] uppercase text-[#593F35] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#6E2133] text-[#FAF3E6] text-[10px] tracking-[0.16em] uppercase cursor-pointer"
            >
              <Check className="w-3 h-3" />
              <span>Save Entry</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* Reserved Archival Media Mounting Slot */}
          <div className="rounded-lg border border-dashed border-[#9A743B]/45 bg-[#FAF2E3]/70 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase text-[#7A5E42]">
                <Camera className="w-3.5 h-3.5 text-[#8A673B]" aria-hidden="true" />
                <span>Photographs & Videos Slot</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenOrganiser();
                }}
                className="text-[10px] tracking-[0.15em] uppercase text-[#6E2133] hover:underline cursor-pointer"
              >
                Manage media
              </button>
            </div>
            <p className="font-display italic text-[13px] text-[#5B3D34]">
              {sectionMedia.length > 0
                ? `${sectionMedia.length} media ${sectionMedia.length === 1 ? 'item is' : 'items are'} linked to Section ${section.romanNumeral}. Additional photographs or videos can be added in sequence.`
                : 'Ready to receive photographs, videos, and archival captions for this chapter section without changing the book layout.'}
            </p>
          </div>

          {/* Long-Form Narrative Parchment Canvas */}
          <div className="rounded-lg border border-[#9A743B]/32 bg-[#FBF6EB]/85 p-4 text-left space-y-2.5 min-h-[156px]">
            <div className="flex items-center justify-between gap-2 border-b border-[#9A743B]/20 pb-1.5">
              <span className="text-[10px] tracking-[0.2em] uppercase text-[#7A5E42]">
                Personal Narrative & Annotations
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNarrativeDraft(section.narrative);
                  setCaptionDraft(section.caption);
                  setDateDraft(section.displayDate || '');
                  setHiddenNoteDraft(section.hiddenNote);
                  setEditing(true);
                }}
                className="inline-flex items-center gap-1 text-[10px] tracking-[0.16em] uppercase text-[#6E2133] hover:underline cursor-pointer"
              >
                <Feather className="w-3 h-3" aria-hidden="true" />
                <span>{section.narrative ? 'Edit writing' : 'Write memory'}</span>
              </button>
            </div>

            {section.narrative.trim().length > 0 ? (
              <div className="space-y-2.5 font-chronicle-prose text-[15px] text-[#2F1B1D] whitespace-pre-line">
                {section.narrative}
              </div>
            ) : (
              <div className="space-y-2.5 py-2">
                <p className="font-display italic text-sm text-[#6B4E42]">
                  Uninscribed parchment leaf — awaiting your personal story for{' '}
                  <span className="text-[#3A2022] not-italic">{section.eventName}</span>.
                </p>
                <div aria-hidden="true" className="space-y-2.5 pt-1 opacity-40">
                  <div className="h-px bg-[#9A743B]/55" />
                  <div className="h-px bg-[#9A743B]/45" />
                  <div className="h-px bg-[#9A743B]/35 w-4/5" />
                </div>
              </div>
            )}

            {section.caption && (
              <p className="pt-1 font-hand text-lg text-[#5C3135] border-t border-[#9A743B]/18">
                “{section.caption}”
              </p>
            )}
          </div>
        </div>
      )}

      {/* Footer Row: Hidden Wax Seal + Next Section Link */}
      <div className="pt-2 flex items-end justify-between gap-3">
        <InteractiveWaxSeal
          tone="burgundy"
          monogram={section.romanNumeral}
          size="sm"
          hiddenNote={{
            label: section.hiddenNote ? 'Hidden Note' : 'Hidden Note Slot',
            text:
              section.hiddenNote ||
              'A sealed space ready for a private handwritten note — use "Write memory" to inscribe one.',
          }}
        />

        {nextSectionId && nextSectionLabel && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigateToPageIndex(nextSectionPageIndex);
            }}
            className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#9A743B]/45 bg-[#F6E9D2]/85 text-[10px] tracking-[0.16em] uppercase text-[#5A1D2B] hover:border-[#6E2133] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Next · {nextSectionLabel}</span>
            <ArrowRight className="w-3 h-3 text-[#8A673B]" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Renders one aged-parchment manuscript leaf of WHERE IT ALL BEGAN.
 */
export const ChroniclePageContent = memo(function ChroniclePageContent({
  page,
  sections,
  tocEntries,
  visitedSections,
  sectionStartPageIndex,
  sectionFirstMemoryPageIndex,
  side,
  isBookmarked,
  shouldLoadMedia,
  videoLoadTier = 'active',
  videoPauseSignal = 0,
  onVideoPlaybackChange,
  firstFrameNarrative,
  closingNote,
  onUpdateMedia,
  onUpdateSection,
  onSaveFirstFrameNarrative,
  onSaveClosingNote,
  onOpenPhoto,
  onContinueFromFirstFrame,
  onNavigateToPageIndex,
  onOpenOrganiser,
  onReturnToStart,
}: ChroniclePageContentProps) {
  const [editingClosing, setEditingClosing] = useState(false);
  const [closingDraft, setClosingDraft] = useState(closingNote);

  const spineShadowClass =
    side === 'left'
      ? 'bg-gradient-to-l from-[#2A1419]/22 via-[#2A1419]/06 to-transparent right-0'
      : side === 'right'
        ? 'bg-gradient-to-r from-[#2A1419]/22 via-[#2A1419]/06 to-transparent left-0'
        : 'hidden';

  const isOrnateFrame =
    page.template === 'title-frontispiece' ||
    page.template === 'section-opening' ||
    page.template === 'first-frame-feature' ||
    page.template === 'ikea-video-lens' ||
    page.template === 'closing-seal';

  const activeStorySection = page.storySectionId ? sections[page.storySectionId] : null;
  const currentOrderIdx = page.storySectionId
    ? STORY_SECTION_ORDER.indexOf(page.storySectionId)
    : -1;
  const nextSectionId =
    currentOrderIdx >= 0 && currentOrderIdx < STORY_SECTION_ORDER.length - 1
      ? STORY_SECTION_ORDER[currentOrderIdx + 1]
      : null;

  return (
    <article
      aria-label={`Page ${page.pageNumber}: ${page.tocTitle}`}
      className="relative w-full h-full min-h-[600px] sm:min-h-[660px] lg:min-h-[690px] flex flex-col justify-between px-6 sm:px-9 py-7 sm:py-8 text-[#26181A] select-none overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 95% 85% at 50% 45%, #FBF5E9 0%, #F3E8D4 58%, #E7D6B9 100%)',
      }}
    >
      {/* Cotton parchment grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(rgba(96, 66, 38, 0.14) 0.75px, transparent 0.75px)',
          backgroundSize: '14px 14px',
        }}
      />

      {/* Realistic inner spine gutter depth */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 w-9 ${spineShadowClass}`}
      />

      {/* Antique Indian royal manuscript border */}
      <ManuscriptCornerFrame ornate={isOrnateFrame} accentColor={page.accentHex || '#9A743B'} />

      {/* Top Running Header */}
      <header className="relative z-10 flex items-center justify-between gap-2 pb-2.5 border-b border-[#9A743B]/25">
        <span className="text-[10px] tracking-[0.2em] uppercase text-[#7A5E42] truncate">
          {page.folioBadge || page.sectionLabel}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          {isBookmarked && (
            <Bookmark
              className="w-3.5 h-3.5 text-[#6E2133] fill-[#6E2133]"
              aria-label="Bookmarked page"
            />
          )}
          <span className="text-[10px] tracking-[0.2em] uppercase text-[#7A5E42] tabular-nums">
            Folio {page.romanNumeral}
          </span>
        </div>
      </header>

      {/* Main Folio Body */}
      <div className="relative z-10 flex-1 flex flex-col justify-center py-4">
        {/* 1. OPENING FRONTISPIECE — WHERE IT ALL BEGAN */}
        {page.template === 'title-frontispiece' && (
          <div className="flex flex-col items-center text-center space-y-4 px-2">
            <BloomingPeonySvg tone="blush" size={68} animateBloom={false} />

            <div className="space-y-2">
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#8A673B]">
                Chapter I · Antique Royal Chronicle
              </p>
              <h3 className="font-display text-3xl sm:text-[2.45rem] tracking-[0.07em] text-[#241316] leading-[1.12] text-balance">
                {CHRONICLE_BOOK_TITLE}
              </h3>
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#6E2133]">
                {CHRONICLE_BOOK_SUBTITLE}
              </p>
            </div>

            <ManuscriptRule />

            <p className="font-display italic text-lg sm:text-xl text-[#4C2F2B]">
              {CHRONICLE_SUPPORTING_LINE}
            </p>

            {/* Unfabricated Structural Summary */}
            <div className="w-full max-w-sm rounded-lg border border-[#9A743B]/32 bg-[#FAF2E3]/75 px-4 py-3 text-center space-y-1">
              <p className="text-[10px] tracking-[0.2em] uppercase text-[#7A5E42]">
                Chronological Volume
              </p>
              <p className="font-display text-sm text-[#432724] leading-relaxed">
                Eight sequential chapters from the first glance at CR Elections through Dandiya
                Night Celebrations — prepared for photographs, videos, personal stories, and notes.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateToPageIndex(sectionStartPageIndex['sec-01']);
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#8A673B]/60 bg-[#6E2133] text-[#FAF1E2] hover:bg-[#5B1929] transition-colors text-[10px] tracking-[0.2em] uppercase cursor-pointer whitespace-nowrap"
              >
                <span>Begin at Section I</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigateToPageIndex(1);
                }}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#9A743B]/45 bg-[#F6E9D2]/80 text-[#5B1F2D] hover:border-[#6E2133] transition-colors text-[10px] tracking-[0.18em] uppercase cursor-pointer whitespace-nowrap"
              >
                <span>View Index</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. INTERACTIVE EIGHT-SECTION TABLE OF CONTENTS */}
        {page.template === 'table-of-contents' && (
          <div className="space-y-3 px-0.5">
            <div className="text-center space-y-1">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#8A673B]">
                Chronological Index
              </p>
              <h3 className="font-display text-2xl sm:text-[1.75rem] text-[#241316] tracking-[0.06em]">
                Table of Contents
              </h3>
              <p className="font-display italic text-xs sm:text-sm text-[#5B3A32]">
                {CHRONICLE_SUPPORTING_LINE}
              </p>
              <ManuscriptRule className="w-32" />
            </div>

            <ol className="divide-y divide-[#9A743B]/22 border-y border-[#9A743B]/28">
              {tocEntries.map((entry) => {
                const isVisited = visitedSections.includes(entry.section.id);
                return (
                  <li key={entry.section.id}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToPageIndex(entry.startPageIndex);
                      }}
                      className="w-full py-1.5 px-1.5 flex items-center justify-between gap-2.5 text-left hover:bg-[#9A743B]/10 transition-colors cursor-pointer group rounded"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-8 h-8 rounded-full border flex items-center justify-center shrink-0 bg-[#FAF2E3]"
                          style={{ borderColor: entry.section.borderTint }}
                        >
                          <ChronicleSectionIllustration
                            motif={entry.section.motif}
                            accentHex={entry.section.accentHex}
                            variant="medallion"
                            className="w-7 h-7"
                          />
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="text-[10px] tracking-[0.16em] uppercase font-semibold tabular-nums shrink-0"
                              style={{ color: entry.section.accentHex }}
                            >
                              {entry.section.romanNumeral}.
                            </span>
                            <span className="font-display text-[15px] sm:text-base text-[#241316] group-hover:text-[#6E2133] transition-colors truncate">
                              {entry.section.title}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-[#66493E]">
                            <span className="truncate">{entry.section.eventName}</span>
                            {entry.section.displayDate && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[#6E2133] font-medium tabular-nums whitespace-nowrap">
                                  {entry.section.displayDate}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isVisited && (
                          <span
                            title="Explored"
                            className="w-4 h-4 rounded-full border border-[#9A743B]/50 bg-[#F4E4C8] flex items-center justify-center"
                          >
                            <Check className="w-2.5 h-2.5 text-[#6E2133]" aria-hidden="true" />
                          </span>
                        )}
                        <span className="text-[10px] tracking-[0.12em] uppercase text-[#7A5E42] tabular-nums">
                          p. {entry.startPageIndex + 1}
                        </span>
                        <ArrowRight
                          className="w-3 h-3 text-[#9A743B] group-hover:translate-x-0.5 transition-transform"
                          aria-hidden="true"
                        />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}

        {/* 3. INDIVIDUAL SECTION OPENING PAGE (ALL EIGHT SECTIONS I–VIII) */}
        {page.template === 'section-opening' && activeStorySection && (
          <SectionOpeningLeaf
            section={activeStorySection}
            sectionMedia={page.media}
            firstMemoryPageIndex={sectionFirstMemoryPageIndex[activeStorySection.id]}
            onUpdateSection={onUpdateSection}
            onEnterMemory={onNavigateToPageIndex}
            onOpenPhoto={onOpenPhoto}
            onOpenOrganiser={onOpenOrganiser}
          />
        )}

        {/* 4. SECTION MEMORY WORKSPACE FOLIO (READY FOR MEDIA, PROSE & HIDDEN NOTES) */}
        {page.template === 'section-memory-canvas' && activeStorySection && (
          <SectionMemoryCanvasLeaf
            section={activeStorySection}
            sectionMedia={page.media}
            nextSectionId={nextSectionId}
            nextSectionLabel={
              nextSectionId
                ? `${sections[nextSectionId].romanNumeral}. ${sections[nextSectionId].eventName}`
                : null
            }
            nextSectionPageIndex={nextSectionId ? sectionStartPageIndex[nextSectionId] : -1}
            onUpdateSection={onUpdateSection}
            onOpenOrganiser={onOpenOrganiser}
            onNavigateToPageIndex={onNavigateToPageIndex}
          />
        )}

        {/* 5. SECTION IV — FOLIO I: THE FIRST FRAME (10 SEPTEMBER 2026 FIRST PHOTO) */}
        {page.template === 'first-frame-feature' && page.media[0] && (
          <FirstFrameFolio
            photo={page.media[0]}
            narrative={firstFrameNarrative}
            shouldLoad={shouldLoadMedia}
            onSaveNarrative={onSaveFirstFrameNarrative}
            onOpenPhoto={onOpenPhoto}
            onContinueToStory={onContinueFromFirstFrame}
          />
        )}

        {/* 6. SECTION IV — FOLIO II: THROUGH THE LENS (OPTIMISED IKEA VIDEO) */}
        {page.template === 'ikea-video-lens' && page.media[0] && (
          <div className="space-y-3 px-0.5">
            <div className="text-center space-y-1">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#8A673B]">
                Section IV · {IKEA_VISIT_DATE_TITLE}
              </p>
              <h3 className="font-display text-2xl sm:text-[1.85rem] text-[#241316] tracking-[0.06em] leading-tight">
                THROUGH THE LENS
              </h3>
              <p className="font-display italic text-sm text-[#5B3932]">
                Our first video taken together at IKEA — muted by default so the soundtrack stays
                unbroken.
              </p>
              <ManuscriptRule className="w-32" />
            </div>

            <ChronicleVideoPlate
              item={page.media[0]}
              loadTier={videoLoadTier}
              pauseSignal={videoPauseSignal}
              onUpdateMedia={onUpdateMedia}
              onPlaybackActiveChange={onVideoPlaybackChange}
            />
          </div>
        )}

        {/* 7. SECTION IV — FOLIO III: IKEA SHOWROOM PORTRAIT FRAMES */}
        {page.template === 'ikea-little-moments' && (
          <div className="space-y-4 px-0.5">
            <div className="text-center space-y-1">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#8A673B]">
                Section IV · {IKEA_VISIT_DATE_TITLE}
              </p>
              <h3 className="font-display text-2xl sm:text-[1.85rem] text-[#241316] tracking-[0.06em] leading-tight">
                SHOWROOM FRAMES
              </h3>
              <p className="font-display italic text-sm text-[#5B3932]">
                IKEA Industrial Visit · {IKEA_VISIT_DATE_TITLE}
              </p>
              <ManuscriptRule className="w-32" />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 items-start">
              {page.media.map((photo) => (
                <ArchivalPhotoPlate
                  key={photo.id}
                  item={photo}
                  variant="royal"
                  shouldLoad={shouldLoadMedia}
                  onUpdateMedia={onUpdateMedia}
                  onOpenPhoto={onOpenPhoto}
                  compact
                  showCompactCaption
                />
              ))}
            </div>
          </div>
        )}

        {/* 8. SECTION IV — FOLIO IV: IKEA GROUP FRAMES */}
        {page.template === 'ikea-day-unfolds' && (
          <div className="space-y-3.5 px-0.5">
            <div className="text-center space-y-1">
              <p className="text-[10px] tracking-[0.26em] uppercase text-[#8A673B]">
                Section IV · {IKEA_VISIT_DATE_TITLE}
              </p>
              <h3 className="font-display text-2xl sm:text-[1.8rem] text-[#241316] tracking-[0.06em] leading-tight">
                GROUP FRAMES
              </h3>
              <p className="font-display italic text-sm text-[#5B3932]">
                IKEA Industrial Visit · {IKEA_VISIT_DATE_TITLE}
              </p>
              <ManuscriptRule className="w-32" />
            </div>

            <div className="space-y-3.5">
              {page.media.map((photo) => (
                <ArchivalPhotoPlate
                  key={photo.id}
                  item={photo}
                  variant="cinematic"
                  shouldLoad={shouldLoadMedia}
                  onUpdateMedia={onUpdateMedia}
                  onOpenPhoto={onOpenPhoto}
                  compact
                  showCompactCaption
                />
              ))}
            </div>
          </div>
        )}

        {/* 9. ADAPTIVE MEDIA TEMPLATES FOR FUTURE PHOTO & VIDEO UPLOADS IN ANY SECTION */}
        {page.template === 'video-feature' && page.media[0] && (
          <div className="space-y-4">
            <ChronicleVideoPlate
              item={page.media[0]}
              loadTier={videoLoadTier}
              pauseSignal={videoPauseSignal}
              onUpdateMedia={onUpdateMedia}
              onPlaybackActiveChange={onVideoPlaybackChange}
            />
          </div>
        )}

        {page.template === 'royal-portrait' && page.media[0] && (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-full max-w-[300px] sm:max-w-[330px]">
              <ArchivalPhotoPlate
                item={page.media[0]}
                variant="royal"
                shouldLoad={shouldLoadMedia}
                onUpdateMedia={onUpdateMedia}
                onOpenPhoto={onOpenPhoto}
              />
            </div>
            <PressedBotanicalAccent kind={page.ornamentKind} size={44} />
          </div>
        )}

        {page.template === 'cinematic-landscape' && page.media[0] && (
          <div className="flex flex-col items-center space-y-4">
            <div className="w-full">
              <ArchivalPhotoPlate
                item={page.media[0]}
                variant="cinematic"
                shouldLoad={shouldLoadMedia}
                onUpdateMedia={onUpdateMedia}
                onOpenPhoto={onOpenPhoto}
              />
            </div>
            <ManuscriptRule className="w-32" />
          </div>
        )}

        {(page.template === 'botanical-spread' || page.template === 'chronological-sequence') && (
          <div className="space-y-4">
            {page.media.map((photo) => (
              <ArchivalPhotoPlate
                key={photo.id}
                item={photo}
                variant="botanical"
                shouldLoad={shouldLoadMedia}
                onUpdateMedia={onUpdateMedia}
                onOpenPhoto={onOpenPhoto}
                compact
                showCompactCaption
              />
            ))}
          </div>
        )}

        {page.template === 'vintage-collage' && (
          <div className="grid grid-cols-2 gap-3">
            {page.media.map((photo) => (
              <ArchivalPhotoPlate
                key={photo.id}
                item={photo}
                variant="collage"
                shouldLoad={shouldLoadMedia}
                onUpdateMedia={onUpdateMedia}
                onOpenPhoto={onOpenPhoto}
                compact
              />
            ))}
          </div>
        )}

        {/* 10. CLOSING COLOPHON & ROYAL WAX SEAL */}
        {page.template === 'closing-seal' && (
          <div className="flex flex-col items-center text-center space-y-5 px-2">
            <BloomingPeonySvg tone="blush" size={58} animateBloom={false} />

            <div className="space-y-1.5">
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#8A673B]">
                Colophon · Chapter I
              </p>
              <h3 className="font-display text-2xl sm:text-3xl text-[#241316] tracking-[0.06em]">
                {CHRONICLE_BOOK_TITLE}
              </h3>
              <p className="font-display italic text-sm text-[#5B3A32]">
                {CHRONICLE_SUPPORTING_LINE}
              </p>
            </div>

            <ManuscriptRule className="w-36" />

            {editingClosing ? (
              <div
                className="w-full max-w-sm space-y-2.5 text-left"
                onClick={(e) => e.stopPropagation()}
              >
                <textarea
                  value={closingDraft}
                  onChange={(e) => setClosingDraft(e.target.value)}
                  rows={4}
                  placeholder="Write your own personal closing note..."
                  className="w-full rounded-md border border-[#9A743B]/50 bg-[#FDF8EE] px-3 py-2 font-chronicle-prose text-base text-[#2E191C] focus:outline-none focus:border-[#6E2133]"
                />
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onSaveClosingNote(closingDraft.trim());
                      setEditingClosing(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#6E2133] text-[#FAF3E6] text-[10px] tracking-[0.16em] uppercase cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    <span>Seal note</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setClosingDraft(closingNote);
                      setEditingClosing(false);
                    }}
                    className="px-3 py-1.5 rounded border border-[#9A743B]/45 text-[#593F35] text-[10px] tracking-[0.16em] uppercase cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-w-sm space-y-2.5">
                <p
                  className={
                    closingNote
                      ? 'font-chronicle-prose text-lg text-[#352020] leading-relaxed'
                      : 'font-display italic text-sm text-[#6B4E42] leading-relaxed'
                  }
                >
                  {closingNote || DEFAULT_CLOSING_MESSAGE_PLACEHOLDER}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setClosingDraft(closingNote);
                    setEditingClosing(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase text-[#8A673B] hover:text-[#6E2133] transition-colors cursor-pointer"
                >
                  <Feather className="w-3 h-3" aria-hidden="true" />
                  <span>{closingNote ? 'Edit personal note' : 'Write personal note'}</span>
                </button>
              </div>
            )}

            <InteractiveWaxSeal
              tone="burgundy"
              monogram="S"
              hiddenNote={{
                label: 'Royal Seal',
                text:
                  closingNote ||
                  'Eight beginnings preserved in order — ready for every photograph, video, and story to come.',
              }}
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onReturnToStart();
              }}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-[#9A743B]/45 bg-[#F6E9D2]/85 text-[10px] tracking-[0.18em] uppercase text-[#5B1F2D] hover:border-[#6E2133] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 text-[#8A673B]" aria-hidden="true" />
              <span>Return to Contents</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom Folio Footer */}
      <footer className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-[#9A743B]/20 text-[10px] tracking-[0.18em] uppercase text-[#7A5E42]">
        <span className="truncate">{page.sectionLabel}</span>
        <span className="tabular-nums shrink-0">p. {page.pageNumber}</span>
      </footer>
    </article>
  );
});
