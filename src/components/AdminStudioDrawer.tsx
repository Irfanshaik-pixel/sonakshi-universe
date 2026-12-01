import React, { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  FileImage,
  KeyRound,
  Loader2,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { FIELD_LIMITS, uploadMediaToStorage } from '../lib/firebase';
import {
  CHAPTER_OPTIONS,
  compressImageToBlob,
  formatBytes,
  isSafeMediaUrl,
  MEDIA_CATEGORY_OPTIONS,
  SUB_SLOT_SUGGESTIONS,
} from '../lib/mediaUtils';
import type {
  ContributorEntry,
  MediaAspectRatio,
  MediaCategory,
  MediaItem,
  MediaType,
  RelatedChapter,
  TimelineCategory,
} from '../types/archive';

export type StudioTab =
  | 'media'
  | 'contributors'
  | 'wishes'
  | 'visitors'
  | 'timeline'
  | 'content';

export interface AdminMediaPreset {
  tab?: StudioTab;
  chapter?: RelatedChapter;
  category?: MediaCategory;
  subSlot?: string;
}

interface AdminStudioDrawerProps {
  open: boolean;
  initialPreset?: AdminMediaPreset | null;
  onClose: () => void;
}

export function AdminStudioDrawer({
  open,
  initialPreset,
  onClose,
}: AdminStudioDrawerProps) {
  const {
    user,
    contributors,
    wishes,
    visitors,
    invites,
    mediaItems,
    timelineChapters,
    siteContent,
    saveContributorEntry,
    deleteContributorEntry,
    seedDefaultContributors,
    promoteWishToContributor,
    moderateWish,
    deleteWish,
    approveOrRevokeVisitor,
    createInvitePass,
    toggleInvitePass,
    deleteInvitePass,
    saveMediaItem,
    toggleMediaPublished,
    deleteMediaItem,
    saveTimelineChapter,
    deleteTimelineChapter,
    saveSiteContent,
  } = useUniverse();

  const [tab, setTab] = useState<StudioTab>('media');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Contributor editor state (11+ Sky Stars, Sections A-E)
  const [editingContribId, setEditingContribId] = useState<string>('');
  const [contribName, setContribName] = useState('');
  const [contribRelationship, setContribRelationship] = useState('');
  const [contribStarLabel, setContribStarLabel] = useState('');
  const [contribLetter, setContribLetter] = useState('');
  const [contribWish, setContribWish] = useState('');
  const [contribMemory, setContribMemory] = useState('');
  const [contribSurprise, setContribSurprise] = useState('');
  const [contribPhotosText, setContribPhotosText] = useState('');
  const [contribCaptionsText, setContribCaptionsText] = useState('');
  const [contribVideoUrl, setContribVideoUrl] = useState('');
  const [contribOrderIndex, setContribOrderIndex] = useState<number>(1);
  const [contribPublished, setContribPublished] = useState<boolean>(true);
  const [wishAssignTarget, setWishAssignTarget] = useState<Record<string, string>>({});

  // Invites state
  const [newInviteCode, setNewInviteCode] = useState('SONAKSHI-DEC6');
  const [newInviteLabel, setNewInviteLabel] = useState('Close Friends & Family');

  // Admin Media Manager state
  const [editingMediaId, setEditingMediaId] = useState<string>('');
  const [mediaTitle, setMediaTitle] = useState('');
  const [mediaCaption, setMediaCaption] = useState('');
  const [mediaCategory, setMediaCategory] = useState<MediaCategory>('sonakshi_portraits');
  const [mediaChapter, setMediaChapter] = useState<RelatedChapter>('chapter_01');
  const [mediaSubSlot, setMediaSubSlot] = useState('');
  const [mediaType, setMediaType] = useState<MediaType>('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaThumb, setMediaThumb] = useState('');
  const [mediaAspect, setMediaAspect] = useState<MediaAspectRatio>('portrait');
  const [mediaDate, setMediaDate] = useState('');
  const [mediaLocation, setMediaLocation] = useState('');
  const [mediaOrderIndex, setMediaOrderIndex] = useState<number>(1);
  const [mediaPublished, setMediaPublished] = useState<boolean>(true);
  const [mediaFilterCategory, setMediaFilterCategory] = useState<string>('all');
  const [mediaUploadPct, setMediaUploadPct] = useState<number | null>(null);
  const [uploadingMediaFile, setUploadingMediaFile] = useState(false);
  const [compressionStats, setCompressionStats] = useState<{
    originalBytes: number;
    compressedBytes: number;
    width: number;
    height: number;
  } | null>(null);

  // Timeline form state
  const [chapYear, setChapYear] = useState('');
  const [chapTitle, setChapTitle] = useState('');
  const [chapSubtitle, setChapSubtitle] = useState('');
  const [chapNarrative, setChapNarrative] = useState('');
  const [chapCategory, setChapCategory] = useState<TimelineCategory>('cricket');
  const [chapMediaUrl, setChapMediaUrl] = useState('');

  // Site Content state
  const [activeSlug, setActiveSlug] = useState<'irfan_letter' | 'birthday_film' | 'closing_note'>(
    'irfan_letter'
  );
  const currentDoc = siteContent[activeSlug];
  const [docTitle, setDocTitle] = useState(currentDoc?.title || '');
  const [docSubtitle, setDocSubtitle] = useState(currentDoc?.subtitle || '');
  const [docBody, setDocBody] = useState(currentDoc?.body || '');
  const [docSignature, setDocSignature] = useState(currentDoc?.signature || '');
  const [docVideoUrl, setDocVideoUrl] = useState(currentDoc?.videoUrl || '');
  const [docPosterUrl, setDocPosterUrl] = useState(currentDoc?.posterUrl || '');

  useEffect(() => {
    if (!open || !initialPreset) return;
    if (initialPreset.tab) setTab(initialPreset.tab);
    if (initialPreset.category) {
      setMediaCategory(initialPreset.category);
      const meta = MEDIA_CATEGORY_OPTIONS.find((c) => c.value === initialPreset.category);
      if (meta) setMediaType(meta.defaultMediaType);
    }
    if (initialPreset.chapter) setMediaChapter(initialPreset.chapter);
    if (initialPreset.subSlot !== undefined) setMediaSubSlot(initialPreset.subSlot);
  }, [open, initialPreset]);

  useEffect(() => {
    if (!open || !currentDoc) return;
    setDocTitle(currentDoc.title || '');
    setDocSubtitle(currentDoc.subtitle || '');
    setDocBody(currentDoc.body || '');
    setDocSignature(currentDoc.signature || '');
    setDocVideoUrl(currentDoc.videoUrl || '');
    setDocPosterUrl(currentDoc.posterUrl || '');
  }, [open, activeSlug, currentDoc]);

  if (!open) return null;

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
  };

  const handleCategoryChange = (cat: MediaCategory) => {
    setMediaCategory(cat);
    const meta = MEDIA_CATEGORY_OPTIONS.find((o) => o.value === cat);
    if (meta) {
      setMediaChapter(meta.defaultChapter);
      setMediaType(meta.defaultMediaType);
      setMediaAspect(meta.defaultChapter === 'chapter_01' ? 'portrait' : 'landscape');
    }
  };

  const resetMediaForm = () => {
    setEditingMediaId('');
    setMediaTitle('');
    setMediaCaption('');
    setMediaSubSlot('');
    setMediaUrl('');
    setMediaThumb('');
    setMediaDate('');
    setMediaLocation('');
    setMediaOrderIndex(mediaItems.length + 1);
    setMediaPublished(true);
    setCompressionStats(null);
  };

  const loadMediaForEdit = (m: MediaItem) => {
    setEditingMediaId(m.id);
    setMediaTitle(m.title);
    setMediaCaption(m.caption || '');
    setMediaCategory(m.category);
    setMediaChapter(m.relatedChapter);
    setMediaSubSlot(m.subSlot || '');
    setMediaType(m.mediaType);
    setMediaUrl(m.url);
    setMediaThumb(m.thumbnailUrl || '');
    setMediaAspect(m.aspectRatio || 'landscape');
    setMediaDate(m.dateLabel || '');
    setMediaLocation(m.location || '');
    setMediaOrderIndex(m.orderIndex || 1);
    setMediaPublished(m.isPublished);
  };

  const handleDirectMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    setErrorMsg(null);
    setUploadingMediaFile(true);
    setMediaUploadPct(0);

    try {
      const isVideo = file.type.startsWith('video/');
      if (isVideo) {
        setMediaType('video');
        const url = await uploadMediaToStorage(
          file,
          `archive/${mediaChapter}/${mediaCategory}`,
          file.name,
          setMediaUploadPct
        );
        setMediaUrl(url);
        if (!mediaTitle.trim()) {
          setMediaTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
        }
        notify('Video uploaded to Firebase Storage. Set details and click Save Media.');
      } else {
        setMediaType('image');
        const compressed = await compressImageToBlob(file);
        setCompressionStats({
          originalBytes: compressed.originalBytes,
          compressedBytes: compressed.compressedBytes,
          width: compressed.width,
          height: compressed.height,
        });
        setMediaAspect(
          compressed.height > compressed.width * 1.08
            ? 'portrait'
            : Math.abs(compressed.width - compressed.height) < compressed.width * 0.1
              ? 'square'
              : 'landscape'
        );
        const url = await uploadMediaToStorage(
          compressed.blob,
          `archive/${mediaChapter}/${mediaCategory}`,
          `${file.name.replace(/\.[^.]+$/, '')}.webp`,
          setMediaUploadPct
        );
        setMediaUrl(url);
        if (!mediaTitle.trim()) {
          setMediaTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
        }
        notify(
          `Optimized to ${formatBytes(compressed.compressedBytes)} (${compressed.width}×${compressed.height} WebP) & uploaded.`
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to upload file.');
    } finally {
      setUploadingMediaFile(false);
      setMediaUploadPct(null);
    }
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!isSafeMediaUrl(mediaUrl, false)) {
      setErrorMsg('Media URL must start with https:// or /src/assets/.');
      return;
    }
    try {
      await saveMediaItem({
        id: editingMediaId || undefined,
        title: mediaTitle,
        caption: mediaCaption,
        category: mediaCategory,
        relatedChapter: mediaChapter,
        subSlot: mediaSubSlot,
        mediaType,
        url: mediaUrl,
        thumbnailUrl: mediaThumb,
        aspectRatio: mediaAspect,
        dateLabel: mediaDate,
        location: mediaLocation,
        orderIndex: Number(mediaOrderIndex) || mediaItems.length + 1,
        isPublished: mediaPublished,
      });
      notify(editingMediaId ? 'Updated media entry in Firestore.' : 'Added media to archive.');
      resetMediaForm();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save media item.');
    }
  };

  const loadSlugIntoForm = (slug: 'irfan_letter' | 'birthday_film' | 'closing_note') => {
    setActiveSlug(slug);
    const d = siteContent[slug];
    setDocTitle(d?.title || '');
    setDocSubtitle(d?.subtitle || '');
    setDocBody(d?.body || '');
    setDocSignature(d?.signature || '');
    setDocVideoUrl(d?.videoUrl || '');
    setDocPosterUrl(d?.posterUrl || '');
  };

  const loadContributorForEdit = (entry: ContributorEntry) => {
    setEditingContribId(entry.id);
    setContribName(entry.name);
    setContribRelationship(entry.relationship || '');
    setContribStarLabel(entry.starLabel);
    setContribLetter(entry.letter || '');
    setContribWish(entry.birthdayWish || '');
    setContribMemory(entry.sharedMemory || '');
    setContribSurprise(entry.optionalSurprise || '');
    setContribPhotosText((entry.photoUrls || []).join('\n'));
    setContribCaptionsText((entry.photoCaptions || []).join('\n'));
    setContribVideoUrl(entry.videoUrl || '');
    setContribOrderIndex(entry.orderIndex);
    setContribPublished(entry.isPublished);
  };

  const resetContributorForm = () => {
    setEditingContribId('');
    setContribName('');
    setContribRelationship('');
    setContribStarLabel(`Star ${String(contributors.length + 1).padStart(2, '0')}`);
    setContribLetter('');
    setContribWish('');
    setContribMemory('');
    setContribSurprise('');
    setContribPhotosText('');
    setContribCaptionsText('');
    setContribVideoUrl('');
    setContribOrderIndex(contributors.length + 1);
    setContribPublished(true);
  };

  const handleSaveContributor = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsedPhotos = contribPhotosText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const url of parsedPhotos) {
      if (!url.startsWith('https://')) {
        setErrorMsg('Every contributor photograph link must begin with https://');
        return;
      }
    }
    const parsedCaptions = contribCaptionsText.split('\n').map((s) => s.trim());

    if (contribVideoUrl.trim() && !contribVideoUrl.trim().startsWith('https://')) {
      setErrorMsg('Contributor video URL must begin with https://');
      return;
    }

    try {
      await saveContributorEntry({
        id: editingContribId || undefined,
        name: contribName,
        relationship: contribRelationship,
        starLabel: contribStarLabel || contribName.split(' ')[0] || 'Star',
        letter: contribLetter,
        birthdayWish: contribWish,
        sharedMemory: contribMemory,
        optionalSurprise: contribSurprise,
        photoUrls: parsedPhotos.slice(0, FIELD_LIMITS.maxPhotosPerEntry),
        photoCaptions: parsedCaptions.slice(0, FIELD_LIMITS.maxPhotosPerEntry),
        videoUrl: contribVideoUrl.trim(),
        orderIndex: Number(contribOrderIndex) || contributors.length + 1,
        isPublished: contribPublished,
      });
      notify(`Saved "${contribName.trim()}" in Messages From Your People.`);
      resetContributorForm();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save contributor entry.');
    }
  };

  const handleSeedSlots = async () => {
    setErrorMsg(null);
    try {
      await seedDefaultContributors();
      notify('All 11 named contributors synchronized to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not sync contributor slots.');
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await createInvitePass(newInviteCode, newInviteLabel);
      notify(`Invitation pass "${newInviteCode.trim()}" created.`);
      setNewInviteCode('');
      setNewInviteLabel('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create invite code.');
    }
  };

  const handleAddChapter = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (chapMediaUrl && !isSafeMediaUrl(chapMediaUrl, true)) {
      setErrorMsg('Chapter image URL must start with https:// or /src/assets/.');
      return;
    }
    try {
      await saveTimelineChapter({
        yearLabel: chapYear,
        title: chapTitle,
        subtitle: chapSubtitle,
        narrative: chapNarrative,
        category: chapCategory,
        mediaUrl: chapMediaUrl,
        orderIndex: timelineChapters.length + 1,
        isPublished: true,
      });
      notify('Timeline chapter saved to Firestore.');
      setChapYear('');
      setChapTitle('');
      setChapSubtitle('');
      setChapNarrative('');
      setChapMediaUrl('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save timeline chapter.');
    }
  };

  const handleSaveSiteDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (docVideoUrl && !isSafeMediaUrl(docVideoUrl, true)) {
      setErrorMsg('Video URL must use https://');
      return;
    }
    if (docPosterUrl && !isSafeMediaUrl(docPosterUrl, true)) {
      setErrorMsg('Poster URL must use https:// or /src/assets/.');
      return;
    }
    try {
      await saveSiteContent(activeSlug, {
        title: docTitle,
        subtitle: docSubtitle,
        body: docBody,
        signature: docSignature,
        videoUrl: docVideoUrl,
        posterUrl: docPosterUrl,
      });
      notify(`Updated "${activeSlug.replace('_', ' ')}" successfully.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save editorial content.');
    }
  };

  const filteredMedia = mediaItems.filter((m) =>
    mediaFilterCategory === 'all' ? true : m.category === mediaFilterCategory
  );
  const subSlotChoices = SUB_SLOT_SUGGESTIONS[mediaChapter] || [];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Curator Studio & Media Manager"
    >
      <div className="w-full max-w-3xl bg-[#110A18] border-l border-[#F7F1EB]/14 h-full flex flex-col overflow-hidden">
        <div className="px-6 py-5 border-b border-[#F7F1EB]/10 flex items-center justify-between bg-[#1A1024]">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#E6C79C]">
              Administrator Console
            </p>
            <h2 className="font-display text-3xl text-[#F7F1EB]">
              Curator Studio &amp; Media Manager
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Curator Studio"
            className="w-10 h-10 rounded-lg border border-[#F7F1EB]/12 text-[#C4B7CE] hover:text-[#F7F1EB] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="px-6 py-3 border-b border-[#F7F1EB]/10 bg-[#1A1024]/60 flex items-center gap-2 overflow-x-auto">
          {(
            [
              ['media', `Media Manager (${mediaItems.length})`],
              ['contributors', `People in Her Sky (${contributors.length})`],
              ['wishes', `Wishes (${wishes.filter((w) => w.status === 'pending').length} pending)`],
              ['visitors', `Invites (${visitors.length})`],
              ['timeline', 'Cricket & Journey'],
              ['content', 'Dec 6 Letter & Film'],
            ] as Array<[StudioTab, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                tab === key
                  ? 'bg-[#E6C79C] text-[#110A18]'
                  : 'text-[#C4B7CE] hover:text-[#F7F1EB] hover:bg-[#F7F1EB]/5'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {statusMsg && (
            <p className="text-xs text-[#B8D8EE] bg-[#B8D8EE]/10 border border-[#B8D8EE]/25 rounded-lg px-4 py-3">
              {statusMsg}
            </p>
          )}
          {errorMsg && (
            <p className="text-xs text-[#F2B8C6] bg-[#F2B8C6]/10 border border-[#F2B8C6]/25 rounded-lg px-4 py-3 leading-relaxed">
              {errorMsg}
            </p>
          )}

          {/* ADMIN MEDIA MANAGER */}
          {tab === 'media' && (
            <div className="space-y-8">
              <form
                onSubmit={handleSaveMedia}
                className="bg-[#1A1024] border border-[#E6C79C]/25 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#E6C79C]">
                    <FileImage className="w-4 h-4" />
                    <span>
                      {editingMediaId ? 'Edit Media Item' : 'Upload or Link Sonakshi Media'}
                    </span>
                  </div>
                  {editingMediaId && (
                    <button
                      type="button"
                      onClick={resetMediaForm}
                      className="text-xs text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                {/* Direct File Upload to Firebase Storage (auto-compresses images to WebP) */}
                <div className="rounded-xl bg-[#110A18] border border-dashed border-[#E6C79C]/35 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium text-[#F7F1EB]">
                        Upload Photo or Video Directly
                      </p>
                      <p className="text-[11px] text-[#C4B7CE]/80">
                        Photos are auto-compressed to 1920px WebP before uploading to Firebase
                        Storage. Videos upload up to 85 MB.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E6C79C] text-[#110A18] text-xs font-medium cursor-pointer shrink-0">
                      {uploadingMediaFile ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {uploadingMediaFile
                          ? `Uploading ${mediaUploadPct ?? 0}%`
                          : 'Choose Photo / Video'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        disabled={uploadingMediaFile}
                        onChange={(e) => void handleDirectMediaUpload(e)}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  {compressionStats && (
                    <p className="text-[11px] text-[#B8D8EE]">
                      Compressed {formatBytes(compressionStats.originalBytes)} →{' '}
                      {formatBytes(compressionStats.compressedBytes)} ({compressionStats.width}×
                      {compressionStats.height} WebP)
                    </p>
                  )}
                </div>

                {/* 11 Categories + Related Chapter + Sub-Slot */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#C4B7CE] mb-1">
                      Category (12 Archives)
                    </label>
                    <select
                      value={mediaCategory}
                      onChange={(e) => handleCategoryChange(e.target.value as MediaCategory)}
                      className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                    >
                      {MEDIA_CATEGORY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#C4B7CE] mb-1">
                      Related Chapter
                    </label>
                    <select
                      value={mediaChapter}
                      onChange={(e) => setMediaChapter(e.target.value as RelatedChapter)}
                      className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                    >
                      {CHAPTER_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#C4B7CE] mb-1">
                      Chapter Feature Slot (Optional)
                    </label>
                    <select
                      value={mediaSubSlot}
                      onChange={(e) => setMediaSubSlot(e.target.value)}
                      className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                    >
                      <option value="">General chapter feed</option>
                      {subSlotChoices.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#C4B7CE] mb-1">Media Type</label>
                    <select
                      value={mediaType}
                      onChange={(e) => setMediaType(e.target.value as MediaType)}
                      className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                    >
                      <option value="image">Photograph</option>
                      <option value="video">Video Clip</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#C4B7CE] mb-1">Aspect Ratio</label>
                    <select
                      value={mediaAspect}
                      onChange={(e) => setMediaAspect(e.target.value as MediaAspectRatio)}
                      className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                    >
                      <option value="portrait">Portrait (4:5)</option>
                      <option value="landscape">Landscape (16:10)</option>
                      <option value="square">Square (1:1)</option>
                    </select>
                  </div>
                </div>

                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.titleMax}
                  value={mediaTitle}
                  onChange={(e) => setMediaTitle(e.target.value)}
                  placeholder="Title (e.g. Sonakshi at dusk / Practice nets)"
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />

                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.urlMax}
                  value={mediaUrl}
                  onChange={(e) => setMediaUrl(e.target.value)}
                  placeholder="Hosted HTTPS URL (auto-filled on upload)"
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.dateLabelMax}
                    value={mediaDate}
                    onChange={(e) => setMediaDate(e.target.value)}
                    placeholder="Date (e.g. Oct 2026)"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                  />
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.locationMax}
                    value={mediaLocation}
                    onChange={(e) => setMediaLocation(e.target.value)}
                    placeholder="Location (optional)"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                  />
                  <input
                    type="number"
                    min={1}
                    max={999}
                    value={mediaOrderIndex}
                    onChange={(e) => setMediaOrderIndex(Number(e.target.value))}
                    placeholder="Display order"
                    aria-label="Display order"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                  />
                </div>

                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.captionMax}
                  value={mediaCaption}
                  onChange={(e) => setMediaCaption(e.target.value)}
                  placeholder="Personal caption / description..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />

                <div className="flex items-center justify-between gap-4">
                  <label className="flex items-center gap-2 text-xs text-[#C4B7CE] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mediaPublished}
                      onChange={(e) => setMediaPublished(e.target.checked)}
                      className="accent-[#E6C79C]"
                    />
                    <span>Publish immediately (visible in chapters)</span>
                  </label>
                  <button
                    type="submit"
                    disabled={uploadingMediaFile}
                    className="px-5 py-2.5 rounded-lg bg-[#E6C79C] disabled:opacity-60 text-[#110A18] text-xs font-medium cursor-pointer"
                  >
                    {editingMediaId ? 'Update Media' : 'Save Media'}
                  </button>
                </div>
              </form>

              {/* Curated Media Library List */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-xs tracking-[0.16em] uppercase text-[#C4B7CE]">
                    Library ({filteredMedia.length})
                  </h4>
                  <select
                    value={mediaFilterCategory}
                    onChange={(e) => setMediaFilterCategory(e.target.value)}
                    className="rounded-lg bg-[#1A1024] border border-[#F7F1EB]/15 px-2.5 py-1.5 text-xs text-[#F7F1EB]"
                  >
                    <option value="all">All Categories</option>
                    {MEDIA_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredMedia.length === 0 ? (
                  <p className="text-sm text-[#C4B7CE]/75">
                    No photographs or videos uploaded in this filter yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {filteredMedia.map((m) => (
                      <div
                        key={m.id}
                        className="flex flex-wrap items-center justify-between gap-3 bg-[#1A1024] border border-[#F7F1EB]/10 rounded-lg px-4 py-3 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {m.mediaType === 'image' && isSafeMediaUrl(m.url) && (
                            <img
                              src={m.url}
                              alt=""
                              className="w-11 h-11 rounded object-cover border border-white/10 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-[#F7F1EB] font-medium truncate">
                              #{m.orderIndex} · {m.title}
                            </p>
                            <p className="text-[#C4B7CE] truncate">
                              {m.category} · {m.relatedChapter}
                              {m.subSlot ? ` (${m.subSlot})` : ''} ·{' '}
                              <span className={m.isPublished ? 'text-[#7DD3A8]' : 'text-[#F2B8C6]'}>
                                {m.isPublished ? 'Published' : 'Unpublished'}
                              </span>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void toggleMediaPublished(m.id, !m.isPublished)}
                            aria-label={m.isPublished ? 'Unpublish' : 'Publish'}
                            title={m.isPublished ? 'Unpublish' : 'Publish'}
                            className="p-1.5 rounded border border-[#F7F1EB]/15 text-[#E6C79C] hover:bg-white/5 cursor-pointer"
                          >
                            {m.isPublished ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => loadMediaForEdit(m)}
                            aria-label={`Edit ${m.title}`}
                            className="p-1.5 rounded border border-[#F7F1EB]/15 text-[#B8D8EE] hover:bg-white/5 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteMediaItem(m.id)}
                            className="text-[#F2B8C6] p-1.5 cursor-pointer"
                            aria-label={`Delete ${m.title}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CHAPTER 05 SKY CONTRIBUTORS (11 INITIAL + ADDABLE) */}
          {tab === 'contributors' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1A1024] border border-[#F7F1EB]/12 rounded-xl p-5">
                <div>
                  <h3 className="font-display text-2xl text-[#F7F1EB]">
                    Messages From Your People
                  </h3>
                  <p className="text-xs text-[#C4B7CE] mt-1">
                    Configure A–E tributes (Letter, Memories + Photos, Video, Wish, Optional
                    Surprise) for the 11 named stars and any additional contributors.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleSeedSlots()}
                  className="px-4 py-2 rounded-lg border border-[#E6C79C]/40 text-xs text-[#E6C79C] hover:bg-[#E6C79C]/10 cursor-pointer whitespace-nowrap"
                >
                  Sync 11 People to DB
                </button>
              </div>

              <form
                onSubmit={handleSaveContributor}
                className="bg-[#1A1024] border border-[#E6C79C]/20 rounded-xl p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#E6C79C]">
                    <Star className="w-4 h-4" />
                    <span>
                      {editingContribId
                        ? `Editing ${contribName || editingContribId}`
                        : 'Add New Contributor'}
                    </span>
                  </div>
                  {editingContribId && (
                    <button
                      type="button"
                      onClick={resetContributorForm}
                      className="text-xs text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer"
                    >
                      Clear Selection
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.displayNameMax}
                    value={contribName}
                    onChange={(e) => setContribName(e.target.value)}
                    placeholder="Contributor name"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.contributorRelationshipMax}
                    value={contribRelationship}
                    onChange={(e) => setContribRelationship(e.target.value)}
                    placeholder="Relationship (optional)"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.starLabelMax}
                    value={contribStarLabel}
                    onChange={(e) => setContribStarLabel(e.target.value)}
                    placeholder="Star label (e.g. Star 01)"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                </div>

                <textarea
                  rows={4}
                  maxLength={FIELD_LIMITS.contributorLetterMax}
                  value={contribLetter}
                  onChange={(e) => setContribLetter(e.target.value)}
                  placeholder="A · Their letter for Sonakshi..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />

                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.sharedMemoryMax}
                  value={contribMemory}
                  onChange={(e) => setContribMemory(e.target.value)}
                  placeholder="B · Shared memories / favourite moment with Sonakshi..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <textarea
                    rows={2}
                    value={contribPhotosText}
                    onChange={(e) => setContribPhotosText(e.target.value)}
                    placeholder="B · Up to 4 HTTPS photo URLs (one per line)"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                  />
                  <textarea
                    rows={2}
                    value={contribCaptionsText}
                    onChange={(e) => setContribCaptionsText(e.target.value)}
                    placeholder="B · Photo captions matching each line (optional)"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                  />
                </div>

                <input
                  type="url"
                  maxLength={FIELD_LIMITS.wishUrlMax}
                  value={contribVideoUrl}
                  onChange={(e) => setContribVideoUrl(e.target.value)}
                  placeholder="C · Their HTTPS MP4 video wish URL (optional)"
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                />

                <input
                  type="text"
                  maxLength={FIELD_LIMITS.birthdayWishMax}
                  value={contribWish}
                  onChange={(e) => setContribWish(e.target.value)}
                  placeholder="D · Their short birthday wish..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />

                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.optionalSurpriseMax}
                  value={contribSurprise}
                  onChange={(e) => setContribSurprise(e.target.value)}
                  placeholder="E · Optional surprise (funny incident / inside joke / memorable story)..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />

                <div className="flex items-center justify-between gap-2 text-xs text-[#C4B7CE]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={contribPublished}
                      onChange={(e) => setContribPublished(e.target.checked)}
                      className="accent-[#E6C79C]"
                    />
                    <span>Visible in Chapter 06 &amp; /people page</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span>Order #</span>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={contribOrderIndex}
                      onChange={(e) => setContribOrderIndex(Number(e.target.value))}
                      className="w-20 rounded bg-[#110A18] border border-[#F7F1EB]/15 px-2 py-1 text-xs text-[#F7F1EB]"
                      aria-label="Order index"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#E6C79C] text-[#110A18] text-xs font-medium cursor-pointer"
                >
                  {editingContribId ? 'Update Person Entry' : 'Add Contributor'}
                </button>
              </form>

              <div className="space-y-2">
                {contributors.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex flex-wrap items-center justify-between gap-3 bg-[#1A1024] border border-[#F7F1EB]/10 rounded-xl px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[#F7F1EB] font-medium truncate">
                        #{slot.orderIndex} · {slot.name}{' '}
                        <span className="text-[#E6C79C]/80">({slot.starLabel})</span>
                      </p>
                      <p className="text-[#C4B7CE] truncate">
                        {slot.relationship || 'Pending relationship'} ·{' '}
                        {slot.letter || slot.birthdayWish || slot.videoUrl
                          ? 'Contribution ready'
                          : 'Waiting for submission'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => loadContributorForEdit(slot)}
                        className="px-3 py-1.5 rounded-lg border border-[#E6C79C]/35 text-[#E6C79C] hover:bg-[#E6C79C]/10 cursor-pointer"
                      >
                        Configure
                      </button>
                      {slot.orderIndex > 11 && (
                        <button
                          type="button"
                          onClick={() => void deleteContributorEntry(slot.id)}
                          aria-label={`Delete ${slot.name}`}
                          className="p-1.5 text-[#F2B8C6] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WISHES MODERATION */}
          {tab === 'wishes' && (
            <div className="space-y-4">
              <h3 className="font-display text-2xl text-[#F7F1EB]">
                Friends’ Submissions Queue
              </h3>
              {wishes.length === 0 ? (
                <p className="text-sm text-[#C4B7CE]">
                  No friend wishes have been submitted yet.
                </p>
              ) : (
                wishes.map((w) => (
                  <div
                    key={w.id}
                    className="bg-[#1A1024] border border-[#F7F1EB]/12 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-[#F7F1EB]">{w.title}</p>
                        <p className="text-xs text-[#C4B7CE]">
                          {w.authorName} · {w.relationship} · Status:{' '}
                          <span className="text-[#E6C79C]">{w.status}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {w.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => void moderateWish(w.id, 'approved')}
                            className="px-3 py-1.5 rounded-lg bg-[#E6C79C] text-[#110A18] text-xs font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve</span>
                          </button>
                        )}
                        {w.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => void moderateWish(w.id, 'rejected')}
                            className="px-3 py-1.5 rounded-lg border border-[#F7F1EB]/15 text-xs text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer"
                          >
                            Hide
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void deleteWish(w.id)}
                          aria-label={`Delete wish ${w.title}`}
                          className="p-1.5 rounded-lg border border-[#F2B8C6]/25 text-[#F2B8C6] hover:bg-[#F2B8C6]/10 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#C4B7CE] whitespace-pre-line">{w.body}</p>
                    {w.birthdayWish && (
                      <p className="text-xs text-[#E6C79C]">Wish: {w.birthdayWish}</p>
                    )}
                    {w.sharedMemory && (
                      <p className="text-xs text-[#B8D8EE] italic">
                        Memory: {w.sharedMemory}
                      </p>
                    )}
                    {w.optionalSurprise && (
                      <p className="text-xs text-[#F2B8C6]">Surprise: {w.optionalSurprise}</p>
                    )}

                    <div className="pt-2 border-t border-[#F7F1EB]/8 flex flex-wrap items-center gap-2">
                      <select
                        value={wishAssignTarget[w.id] || ''}
                        onChange={(e) =>
                          setWishAssignTarget((prev) => ({
                            ...prev,
                            [w.id]: e.target.value,
                          }))
                        }
                        className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-2.5 py-1.5 text-xs text-[#F7F1EB]"
                      >
                        <option value="">Create New Person Entry</option>
                        {contributors.map((c) => (
                          <option key={c.id} value={c.id}>
                            Map to #{c.orderIndex} ({c.name})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          void promoteWishToContributor(
                            w,
                            wishAssignTarget[w.id] || undefined
                          ).then(() => notify(`Published ${w.authorName} to their dedicated page!`))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#241731] border border-[#E6C79C]/35 text-xs text-[#E6C79C] hover:bg-[#E6C79C]/15 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Publish to Person Profile</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* VISITORS & INVITES */}
          {tab === 'visitors' && (
            <div className="space-y-8">
              <div className="bg-[#1A1024] border border-[#F7F1EB]/12 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#E6C79C]">
                  <KeyRound className="w-4 h-4" />
                  <span>Create Contributor Invitation Pass</span>
                </div>
                <form onSubmit={handleCreateInvite} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={newInviteCode}
                    onChange={(e) => setNewInviteCode(e.target.value)}
                    placeholder="SONAKSHI-DEC6"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                  <input
                    type="text"
                    required
                    value={newInviteLabel}
                    onChange={(e) => setNewInviteLabel(e.target.value)}
                    placeholder="Group label"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#E6C79C] text-[#110A18] text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Pass</span>
                  </button>
                </form>

                {invites.length > 0 && (
                  <div className="pt-3 border-t border-[#F7F1EB]/10 space-y-2">
                    {invites.map((inv) => (
                      <div
                        key={inv.code}
                        className="flex items-center justify-between text-xs py-2 border-b border-[#F7F1EB]/6 last:border-0"
                      >
                        <div>
                          <span className="font-mono text-[#F7F1EB]">{inv.code}</span>
                          <span className="text-[#C4B7CE] ml-2">· {inv.label}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void toggleInvitePass(inv.code, !inv.active)}
                            className="px-2.5 py-1 rounded border border-[#F7F1EB]/15 text-[#E6C79C] cursor-pointer"
                          >
                            {inv.active ? 'Active (Pause)' : 'Paused (Enable)'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteInvitePass(inv.code)}
                            aria-label={`Delete invite ${inv.code}`}
                            className="p-1 text-[#F2B8C6] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-2xl text-[#F7F1EB]">Registered Contributors</h3>
                {visitors.length === 0 ? (
                  <p className="text-sm text-[#C4B7CE]">No contributors have registered yet.</p>
                ) : (
                  visitors.map((v) => (
                    <div
                      key={v.uid}
                      className="bg-[#1A1024] border border-[#F7F1EB]/12 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-sm text-[#F7F1EB] font-medium">{v.displayName}</p>
                        <p className="text-xs text-[#C4B7CE]">
                          {v.email} · {v.relationship} ·{' '}
                          <span className="text-[#E6C79C]">{v.status}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {v.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => void approveOrRevokeVisitor(v.uid, 'approved', 'contributor')}
                            className="px-3 py-1.5 rounded-lg bg-[#E6C79C] text-[#110A18] text-xs font-medium cursor-pointer"
                          >
                            Approve Contributor
                          </button>
                        )}
                        {v.status !== 'revoked' && (
                          <button
                            type="button"
                            onClick={() => void approveOrRevokeVisitor(v.uid, 'revoked')}
                            className="px-3 py-1.5 rounded-lg border border-[#F2B8C6]/30 text-xs text-[#F2B8C6] cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TIMELINE CHAPTERS */}
          {tab === 'timeline' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddChapter}
                className="bg-[#1A1024] border border-[#F7F1EB]/12 rounded-xl p-5 space-y-4"
              >
                <h3 className="font-display text-2xl text-[#F7F1EB]">
                  Add Verified Journey or Cricket Chapter
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.dateLabelMax}
                    value={chapYear}
                    onChange={(e) => setChapYear(e.target.value)}
                    placeholder="Phase / Year Label"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                  <select
                    value={chapCategory}
                    onChange={(e) => setChapCategory(e.target.value as TimelineCategory)}
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  >
                    <option value="cricket">Cricket Journey</option>
                    <option value="life">Life Journey</option>
                  </select>
                  <input
                    type="text"
                    maxLength={200}
                    value={chapSubtitle}
                    onChange={(e) => setChapSubtitle(e.target.value)}
                    placeholder="Subtitle (optional)"
                    className="rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                </div>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.titleMax}
                  value={chapTitle}
                  onChange={(e) => setChapTitle(e.target.value)}
                  placeholder="Chapter headline"
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.urlMax}
                  value={chapMediaUrl}
                  onChange={(e) => setChapMediaUrl(e.target.value)}
                  placeholder="Optional HTTPS photograph URL"
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />
                <textarea
                  required
                  rows={3}
                  maxLength={FIELD_LIMITS.narrativeMax}
                  value={chapNarrative}
                  onChange={(e) => setChapNarrative(e.target.value)}
                  placeholder="Verified milestone story..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#E6C79C] text-[#110A18] text-xs font-medium cursor-pointer"
                >
                  Save Chapter
                </button>
              </form>

              <div className="space-y-2">
                {timelineChapters
                  .filter((c) => c.createdBy !== 'curated-template')
                  .map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between bg-[#1A1024] border border-[#F7F1EB]/10 rounded-lg px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="text-[#F7F1EB] font-medium">
                          {c.yearLabel} — {c.title}
                        </p>
                        <p className="text-[#C4B7CE]">{c.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteTimelineChapter(c.id)}
                        className="text-[#F2B8C6] p-1.5 cursor-pointer"
                        aria-label={`Delete chapter ${c.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* EDITORIAL LETTERS & FILM */}
          {tab === 'content' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['irfan_letter', 'Dec 6 Letter from Irfan'],
                    ['birthday_film', 'Birthday Film / Montage'],
                    ['closing_note', 'Closing Scene Note'],
                  ] as const
                ).map(([slug, label]) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => loadSlugIntoForm(slug)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer ${
                      activeSlug === slug
                        ? 'bg-[#241731] text-[#E6C79C] border border-[#E6C79C]/40'
                        : 'bg-[#1A1024] text-[#C4B7CE] border border-[#F7F1EB]/10'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSaveSiteDoc}
                className="bg-[#1A1024] border border-[#F7F1EB]/12 rounded-xl p-5 space-y-4"
              >
                <div>
                  <label className="block text-xs text-[#C4B7CE] mb-1">Title</label>
                  <input
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.titleMax}
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#C4B7CE] mb-1">Subtitle</label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.subtitleMax}
                    value={docSubtitle}
                    onChange={(e) => setDocSubtitle(e.target.value)}
                    className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#C4B7CE] mb-1">Body Copy</label>
                  <textarea
                    rows={8}
                    maxLength={FIELD_LIMITS.siteBodyMax}
                    value={docBody}
                    onChange={(e) => setDocBody(e.target.value)}
                    className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB] leading-relaxed"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#C4B7CE] mb-1">Signature</label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.signatureMax}
                      value={docSignature}
                      onChange={(e) => setDocSignature(e.target.value)}
                      className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#C4B7CE] mb-1">
                      MP4 Video URL (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.urlMax}
                      value={docVideoUrl}
                      onChange={(e) => setDocVideoUrl(e.target.value)}
                      placeholder="https://.../birthday-film.mp4"
                      className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#C4B7CE] mb-1">Poster Image URL</label>
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.urlMax}
                    value={docPosterUrl}
                    onChange={(e) => setDocPosterUrl(e.target.value)}
                    className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-sm text-[#F7F1EB]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#E6C79C] text-[#110A18] text-xs font-medium cursor-pointer"
                >
                  Save Changes
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
