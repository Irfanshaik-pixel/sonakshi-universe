import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { FIELD_LIMITS } from '../lib/firebase';
import { isSafeMediaUrl } from '../lib/mediaUtils';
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
  const { submitWish } = useUniverse();

  const [messageType] = useState<WishMessageType>(defaultType);
  const [authorName, setAuthorName] = useState('');
  const [relationship, setRelationship] = useState('Friend');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [birthdayWish, setBirthdayWish] = useState('');
  const [sharedMemory, setSharedMemory] = useState('');
  const [optionalSurprise, setOptionalSurprise] = useState('');
  const [photoInput, setPhotoInput] = useState('');
  const [photoCaptionInput, setPhotoCaptionInput] = useState('');
  const [photos, setPhotos] = useState<AttachedPhoto[]>([]);
  const [videoUrl, setVideoUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const handleClose = useCallback(() => {
    setSubmitted(false);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, handleClose]);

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
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-xl w-full bg-[#1A1024] border border-[#F7F1EB]/14 rounded-2xl p-5 sm:p-8 my-6 max-h-[90vh] overflow-y-auto"
      >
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
            ref={closeButtonRef}
            type="button"
            onClick={handleClose}
            aria-label="Close composer"
            className="w-11 h-11 rounded-lg border border-[#F7F1EB]/12 text-[#C4B7CE] hover:text-[#F7F1EB] flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C79C]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-8 space-y-5 text-center">
            <h3 className="font-display text-3xl text-[#E6C79C]">Got It, Thank You</h3>
            <p className="text-sm text-[#C4B7CE] leading-relaxed max-w-md mx-auto">
              Your birthday note has been added to Messages From Your People.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#E6C79C] text-[#110A18] text-sm font-medium cursor-pointer"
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
              <p className="text-xs text-[#E6C79C]">Photographs (Up to 4 HTTPS Links)</p>
              <input
                type="text"
                maxLength={FIELD_LIMITS.photoCaptionMax}
                value={photoCaptionInput}
                onChange={(e) => setPhotoCaptionInput(e.target.value)}
                placeholder="Caption for the next photo (optional)"
                className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
              />
              <div className="flex flex-wrap gap-2 items-center">
                <input
                  type="url"
                  value={photoInput}
                  onChange={(e) => setPhotoInput(e.target.value)}
                  placeholder="Paste https://.../photo.jpg"
                  className="flex-1 min-w-[160px] rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                />
                <button
                  type="button"
                  onClick={handleAddPhotoUrl}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[#E6C79C]/35 text-[#E6C79C] text-xs font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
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
              <input
                id="wish-video"
                type="url"
                maxLength={FIELD_LIMITS.wishUrlMax}
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Paste https://.../your-birthday-message.mp4"
                className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
              />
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

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-[11px] text-[#C4B7CE]/80">
                Adds your note to Messages From Your People.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#E6C79C] hover:bg-[#F2B8C6] disabled:opacity-60 text-[#110A18] text-sm font-medium transition-colors cursor-pointer shrink-0"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
