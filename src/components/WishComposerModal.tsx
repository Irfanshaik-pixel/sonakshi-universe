import React, { useState } from 'react';
import { Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { FIELD_LIMITS, uploadMediaToStorage } from '../lib/firebase';
import { compressImageToBlob, isSafeMediaUrl } from '../lib/mediaUtils';
import type { WishMessageType } from '../types/archive';

interface WishComposerModalProps {
  open: boolean;
  defaultType?: WishMessageType;
  onClose: () => void;
}

interface AttachedPhoto {
  url: string;
  caption: string;
}

export function WishComposerModal({
  open,
  defaultType = 'letter',
  onClose,
}: WishComposerModalProps) {
  const { user, visitorProfile, submitWish, signInWithGoogle, authError } = useUniverse();

  const [messageType, setMessageType] = useState<WishMessageType>(defaultType);
  const [authorName, setAuthorName] = useState(
    visitorProfile?.displayName || user?.displayName || ''
  );
  const [relationship, setRelationship] = useState(
    visitorProfile?.relationship || 'Friend'
  );
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [birthdayWish, setBirthdayWish] = useState('');
  const [sharedMemory, setSharedMemory] = useState('');
  const [optionalSurprise, setOptionalSurprise] = useState('');
  const [photoInput, setPhotoInput] = useState('');
  const [photoCaptionInput, setPhotoCaptionInput] = useState('');
  const [photos, setPhotos] = useState<AttachedPhoto[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadingKind, setUploadingKind] = useState<'photo' | 'video' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleAddPhotoUrl = () => {
    const trimmed = photoInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('https://')) {
      setError('Photograph links must start with https://');
      return;
    }
    if (photos.length >= FIELD_LIMITS.maxPhotosPerEntry) {
      setError(`You can attach up to ${FIELD_LIMITS.maxPhotosPerEntry} photographs.`);
      return;
    }
    setError(null);
    setPhotos((prev) => [
      ...prev,
      {
        url: trimmed.slice(0, FIELD_LIMITS.wishUrlMax),
        caption: photoCaptionInput.trim().slice(0, FIELD_LIMITS.photoCaptionMax),
      },
    ]);
    setPhotoInput('');
    setPhotoCaptionInput('');
  };

  const handlePhotoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    if (photos.length >= FIELD_LIMITS.maxPhotosPerEntry) {
      setError(`You can attach up to ${FIELD_LIMITS.maxPhotosPerEntry} photographs.`);
      return;
    }
    setError(null);
    setUploadingKind('photo');
    setUploadPct(0);
    try {
      const compressed = await compressImageToBlob(file);
      const url = await uploadMediaToStorage(
        compressed.blob,
        `contributors/${user.uid}/photos`,
        `${file.name.replace(/\.[^.]+$/, '')}.webp`,
        setUploadPct
      );
      setPhotos((prev) => [
        ...prev,
        {
          url: url.slice(0, FIELD_LIMITS.wishUrlMax),
          caption: photoCaptionInput.trim().slice(0, FIELD_LIMITS.photoCaptionMax),
        },
      ]);
      setPhotoCaptionInput('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload photograph.');
    } finally {
      setUploadingKind(null);
      setUploadPct(null);
    }
  };

  const handleVideoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !user) return;
    setError(null);
    setUploadingKind('video');
    setUploadPct(0);
    try {
      const url = await uploadMediaToStorage(
        file,
        `contributors/${user.uid}/videos`,
        file.name,
        setUploadPct
      );
      setVideoUrl(url.slice(0, FIELD_LIMITS.wishUrlMax));
      setMessageType('video');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to upload video.');
    } finally {
      setUploadingKind(null);
      setUploadPct(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (videoUrl.trim() && (!isSafeMediaUrl(videoUrl, true) || !videoUrl.startsWith('https://'))) {
      setError('Video URL must begin with https://');
      return;
    }

    setSubmitting(true);
    try {
      await submitWish({
        authorName,
        relationship,
        messageType: videoUrl.trim() ? 'video' : messageType,
        title: title.trim() || `Tribute from ${authorName.trim()}`,
        body,
        birthdayWish,
        sharedMemory,
        optionalSurprise,
        photoUrls: photos.map((p) => p.url),
        photoCaptions: photos.map((p) => p.caption),
        videoUrl: videoUrl.trim(),
        thumbnailUrl: '',
      });
      setSubmitted(true);
      setTitle('');
      setBody('');
      setBirthdayWish('');
      setSharedMemory('');
      setOptionalSurprise('');
      setPhotos([]);
      setVideoUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your birthday tribute.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Submit a Birthday Tribute"
    >
      <div className="max-w-xl w-full bg-[#1A1024] border border-[#F7F1EB]/14 rounded-2xl p-6 sm:p-8 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#F7F1EB]/10">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#E6C79C] mb-1">
              Messages From Your People
            </p>
            <h2 className="font-display text-3xl text-[#F7F1EB]">
              Leave a Message for Sonakshi
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              onClose();
            }}
            aria-label="Close composer"
            className="w-10 h-10 rounded-lg border border-[#F7F1EB]/12 text-[#C4B7CE] hover:text-[#F7F1EB] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!user ? (
          <div className="py-8 space-y-5 text-center">
            <h3 className="font-display text-3xl text-[#F7F1EB]">
              Sign In to Leave Your Message
            </h3>
            <p className="text-sm text-[#C4B7CE] leading-relaxed max-w-md mx-auto">
              Please sign in with Google before adding your letter, photos, memory, or video for
              Sonakshi.
            </p>
            {authError && <p className="text-xs text-[#F2B8C6]">{authError}</p>}
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="px-6 py-2.5 rounded-lg bg-[#E6C79C] hover:bg-[#F2B8C6] text-[#110A18] text-sm font-medium transition-colors cursor-pointer"
            >
              Continue with Google
            </button>
          </div>
        ) : submitted ? (
          <div className="py-8 space-y-5 text-center">
            <h3 className="font-display text-3xl text-[#E6C79C]">Got It, Thank You</h3>
            <p className="text-sm text-[#C4B7CE] leading-relaxed max-w-md mx-auto">
              Your message has been sent and will appear on your page once approved.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="px-6 py-2.5 rounded-lg bg-[#E6C79C] text-[#110A18] text-sm font-medium cursor-pointer"
            >
              Return
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="wish-author">
                  Your Name
                </label>
                <input
                  id="wish-author"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.displayNameMax}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="wish-rel">
                  How You Know Sonakshi
                </label>
                <input
                  id="wish-rel"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.relationshipMax}
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  placeholder="Close friend, Teammate, Family..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="wish-title">
                Headline or Subject
              </label>
              <input
                id="wish-title"
                type="text"
                required
                maxLength={FIELD_LIMITS.titleMax}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Happy Birthday, Sonakshi!"
                className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-[#C4B7CE]" htmlFor="wish-body">
                  A · Written Birthday Letter
                </label>
                <span className="text-[11px] tabular-nums text-[#C4B7CE]/70">
                  {body.length} / {FIELD_LIMITS.wishBodyMax}
                </span>
              </div>
              <textarea
                id="wish-body"
                required
                rows={4}
                maxLength={FIELD_LIMITS.wishBodyMax}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write a heartfelt birthday letter for Sonakshi..."
                className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB] leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="wish-memory">
                B · Describe a Favourite Memory with Sonakshi
              </label>
              <textarea
                id="wish-memory"
                rows={2}
                maxLength={FIELD_LIMITS.sharedMemoryMax}
                value={sharedMemory}
                onChange={(e) => setSharedMemory(e.target.value)}
                placeholder="A favourite moment you both shared..."
                className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
              />
            </div>

            <div className="space-y-2 rounded-xl bg-[#110A18]/65 border border-[#F7F1EB]/10 p-3.5">
              <p className="text-xs text-[#E6C79C]">Photographs (Up to 4 with Captions)</p>
              <input
                type="text"
                maxLength={FIELD_LIMITS.photoCaptionMax}
                value={photoCaptionInput}
                onChange={(e) => setPhotoCaptionInput(e.target.value)}
                placeholder="Caption for the next photo (optional)"
                className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
              />
              <div className="flex flex-wrap gap-2 items-center">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#241731] border border-[#E6C79C]/35 text-xs text-[#E6C79C] cursor-pointer">
                  {uploadingKind === 'photo' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {uploadingKind === 'photo'
                      ? `Uploading ${uploadPct ?? 0}%`
                      : 'Upload Photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={Boolean(uploadingKind)}
                    onChange={(e) => void handlePhotoFileUpload(e)}
                    className="sr-only"
                  />
                </label>
                <input
                  type="url"
                  value={photoInput}
                  onChange={(e) => setPhotoInput(e.target.value)}
                  placeholder="or paste https://.../photo.jpg"
                  className="flex-1 min-w-[160px] rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                />
                <button
                  type="button"
                  onClick={handleAddPhotoUrl}
                  className="px-3 py-2 rounded-lg border border-[#E6C79C]/35 text-[#E6C79C] text-xs font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {photos.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {photos.map((p, idx) => (
                    <div
                      key={`${p.url}-${idx}`}
                      className="flex items-center justify-between gap-2 text-xs bg-[#1A1024] border border-[#F7F1EB]/10 rounded-lg px-3 py-1.5"
                    >
                      <span className="truncate text-[#C4B7CE]">
                        {p.caption ? `${p.caption} · ` : ''}
                        {p.url}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove photo"
                        className="text-[#F2B8C6] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs text-[#C4B7CE]" htmlFor="wish-video">
                C · Short Video Wish (Optional)
              </label>
              <div className="flex flex-wrap gap-2 items-center">
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#241731] border border-[#B8D8EE]/35 text-xs text-[#B8D8EE] cursor-pointer">
                  {uploadingKind === 'video' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {uploadingKind === 'video'
                      ? `Uploading ${uploadPct ?? 0}%`
                      : 'Upload Video'}
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    disabled={Boolean(uploadingKind)}
                    onChange={(e) => void handleVideoFileUpload(e)}
                    className="sr-only"
                  />
                </label>
                <input
                  id="wish-video"
                  type="url"
                  maxLength={FIELD_LIMITS.wishUrlMax}
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="or paste https://.../your-birthday-message.mp4"
                  className="flex-1 min-w-[180px] rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="wish-short">
                D · Short Birthday Wish
              </label>
              <input
                id="wish-short"
                type="text"
                maxLength={FIELD_LIMITS.birthdayWishMax}
                value={birthdayWish}
                onChange={(e) => setBirthdayWish(e.target.value)}
                placeholder="One-line wish for her December 6 year ahead..."
                className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="wish-surprise">
                E · Optional Surprise (Funny incident or inside joke)
              </label>
              <textarea
                id="wish-surprise"
                rows={2}
                maxLength={FIELD_LIMITS.optionalSurpriseMax}
                value={optionalSurprise}
                onChange={(e) => setOptionalSurprise(e.target.value)}
                placeholder="An optional funny story or inside joke..."
                className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
              />
            </div>

            {error && (
              <p className="text-xs text-[#F2B8C6] bg-[#F2B8C6]/10 border border-[#F2B8C6]/25 rounded-lg px-3.5 py-2.5">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between gap-4 pt-2">
              <p className="text-[11px] text-[#C4B7CE]/80">
                Appears in Messages From Your People once approved.
              </p>
              <button
                type="submit"
                disabled={submitting || Boolean(uploadingKind)}
                className="px-5 py-2.5 rounded-lg bg-[#E6C79C] hover:bg-[#F2B8C6] disabled:opacity-60 text-[#110A18] text-sm font-medium transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Submit for Approval'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
