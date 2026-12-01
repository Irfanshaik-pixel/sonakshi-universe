import React, { useState } from 'react';
import { Feather, Loader2, LogOut, Plus, Sparkles, Trash2, Upload } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { FIELD_LIMITS, uploadMediaToStorage } from '../lib/firebase';
import { compressImageToBlob, isSafeMediaUrl } from '../lib/mediaUtils';
import type { WishMessageType } from '../types/archive';

interface AttachedPhoto {
  url: string;
  caption: string;
}

/**
 * Isolated Contributor Portal:
 * Invited contributors can submit their birthday letter, short wish, shared memory,
 * optional surprise, captioned photos (uploaded to Firebase Storage or HTTPS), and video wish,
 * and inspect ONLY their own submissions without accessing the full 7-chapter site.
 */
export function ContributorPortal({ onBackToGate }: { onBackToGate: () => void }) {
  const { user, visitorProfile, accessTier, wishes, submitWish, deleteWish, signOutUser } =
    useUniverse();

  const [messageType, setMessageType] = useState<WishMessageType>('letter');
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
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [uploadingKind, setUploadingKind] = useState<'photo' | 'video' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddPhotoUrl = () => {
    const trimmed = photoInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('https://')) {
      setError('Photograph URLs must begin with https://');
      return;
    }
    if (photos.length >= FIELD_LIMITS.maxPhotosPerEntry) {
      setError(`Maximum ${FIELD_LIMITS.maxPhotosPerEntry} photographs per entry.`);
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
      setError(`Maximum ${FIELD_LIMITS.maxPhotosPerEntry} photographs per entry.`);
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
    setFeedback(null);

    if (videoUrl.trim() && (!isSafeMediaUrl(videoUrl, true) || !videoUrl.startsWith('https://'))) {
      setError('Video URL must begin with https://');
      return;
    }
    if (thumbnailUrl && !isSafeMediaUrl(thumbnailUrl, true)) {
      setError('Poster image URL must begin with https://');
      return;
    }

    setSubmitting(true);
    try {
      await submitWish({
        authorName,
        relationship,
        messageType: videoUrl.trim() ? 'video' : messageType,
        title: title.trim() || `Birthday Note from ${authorName.trim()}`,
        body,
        birthdayWish,
        sharedMemory,
        optionalSurprise,
        photoUrls: photos.map((p) => p.url),
        photoCaptions: photos.map((p) => p.caption),
        videoUrl: videoUrl.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
      });
      setFeedback(
        'Received with gratitude. Your contribution is safely stored for curator review before December 6.'
      );
      setTitle('');
      setBody('');
      setBirthdayWish('');
      setSharedMemory('');
      setOptionalSurprise('');
      setPhotos([]);
      setVideoUrl('');
      setThumbnailUrl('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your tribute right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className="min-h-screen w-full px-5 sm:px-8 py-12 relative"
      style={{
        background:
          'radial-gradient(ellipse 85% 65% at 50% 15%, #231135 0%, #14081D 55%, #0B0411 100%)',
      }}
    >
      <div className="max-w-3xl mx-auto space-y-8 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F7F1EB]/12">
          <div>
            <p className="text-xs tracking-[0.2em] uppercase text-[#E6C79C] mb-1">
              Private Contributor Portal
            </p>
            <h1 className="font-display text-3xl sm:text-4xl text-[#F7F1EB]">
              Messages From Your People
            </h1>
            <p className="text-xs sm:text-sm text-[#C4B7CE] mt-1">
              Signed in as {user?.email}. Only you and the curator can see your pending entry.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToGate}
              className="px-3.5 py-2 rounded-lg border border-[#F7F1EB]/15 text-xs text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer whitespace-nowrap"
            >
              Gate Screen
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#F2B8C6]/30 text-xs text-[#F2B8C6] hover:bg-[#F2B8C6]/10 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {accessTier === 'pending' && (
          <div className="bg-[#1A1024] border border-[#E6C79C]/25 rounded-2xl p-6 space-y-2">
            <p className="font-display text-2xl text-[#E6C79C]">Approval Pending</p>
            <p className="text-sm text-[#C4B7CE] leading-relaxed">
              Your access request has been received. Once an invitation pass is verified or
              the curator approves your account, your submission studio will open right here.
            </p>
          </div>
        )}

        {accessTier === 'revoked' && (
          <div className="bg-[#1A1024] border border-[#F2B8C6]/25 rounded-2xl p-6 space-y-2">
            <p className="font-display text-2xl text-[#F2B8C6]">Access Paused</p>
            <p className="text-sm text-[#C4B7CE] leading-relaxed">
              This contributor pass is no longer active. Please reach out to the curator if you
              need an updated invite link.
            </p>
          </div>
        )}

        {accessTier === 'contributor' && (
          <>
            <form
              onSubmit={handleSubmit}
              className="bg-[#190D25]/92 border border-[#E6C79C]/22 rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <div className="flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#E6C79C]">
                <Feather className="w-4 h-4" />
                <span>Your Message for Sonakshi</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="cp-name">
                    Your Name
                  </label>
                  <input
                    id="cp-name"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.displayNameMax}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="cp-rel">
                    How You Know Sonakshi
                  </label>
                  <input
                    id="cp-rel"
                    type="text"
                    required
                    maxLength={FIELD_LIMITS.relationshipMax}
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="cp-title">
                  Star Title / Headline
                </label>
                <input
                  id="cp-title"
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.titleMax}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Happy Birthday, Sonakshi!"
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
                />
              </div>

              {/* A. Written birthday letter */}
              <div>
                <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="cp-body">
                  A · Your Written Birthday Letter
                </label>
                <textarea
                  id="cp-body"
                  required
                  rows={5}
                  maxLength={FIELD_LIMITS.wishBodyMax}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your letter for Sonakshi..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB] leading-relaxed"
                />
              </div>

              {/* B. Memories + Captioned Photographs */}
              <div className="space-y-3 rounded-xl bg-[#110A18]/65 border border-[#F7F1EB]/10 p-4">
                <label className="block text-xs text-[#E6C79C]" htmlFor="cp-mem">
                  B · Favourite Memory with Sonakshi &amp; Photographs
                </label>
                <textarea
                  id="cp-mem"
                  rows={3}
                  maxLength={FIELD_LIMITS.sharedMemoryMax}
                  value={sharedMemory}
                  onChange={(e) => setSharedMemory(e.target.value)}
                  placeholder="Describe a favourite memory or moment with Sonakshi..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
                />

                <div className="space-y-2 pt-1">
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.photoCaptionMax}
                    value={photoCaptionInput}
                    onChange={(e) => setPhotoCaptionInput(e.target.value)}
                    placeholder="Caption for the next photo you attach (optional)"
                    className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-2 text-xs text-[#F7F1EB]"
                  />

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#241731] border border-[#E6C79C]/35 text-xs text-[#E6C79C] hover:bg-[#E6C79C]/15 cursor-pointer">
                      {uploadingKind === 'photo' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {uploadingKind === 'photo'
                          ? `Uploading ${uploadPct ?? 0}%`
                          : 'Upload Photo File'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={Boolean(uploadingKind)}
                        onChange={(e) => void handlePhotoFileUpload(e)}
                        className="sr-only"
                      />
                    </label>

                    <span className="text-[11px] text-[#C4B7CE]/70">or paste HTTPS link:</span>

                    <div className="flex flex-1 min-w-[210px] gap-2">
                      <input
                        type="url"
                        value={photoInput}
                        onChange={(e) => setPhotoInput(e.target.value)}
                        placeholder="https://.../memory-photo.jpg"
                        className="flex-1 rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3 py-1.5 text-xs text-[#F7F1EB]"
                      />
                      <button
                        type="button"
                        onClick={handleAddPhotoUrl}
                        className="px-3 py-1.5 rounded-lg border border-[#E6C79C]/35 text-[#E6C79C] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>

                  {photos.length > 0 && (
                    <div className="space-y-2 pt-2">
                      {photos.map((p, idx) => (
                        <div
                          key={`${p.url}-${idx}`}
                          className="flex items-center justify-between gap-2 text-xs bg-[#190D25] border border-[#F7F1EB]/10 rounded-lg px-3 py-2"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="truncate text-[#B8D8EE]">{p.url}</p>
                            <input
                              type="text"
                              maxLength={FIELD_LIMITS.photoCaptionMax}
                              value={p.caption}
                              onChange={(e) =>
                                setPhotos((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, caption: e.target.value } : item
                                  )
                                )
                              }
                              placeholder="Add photo caption..."
                              className="w-full rounded bg-[#110A18] border border-[#F7F1EB]/12 px-2.5 py-1 text-xs text-[#F7F1EB]"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setPhotos((prev) => prev.filter((_, i) => i !== idx))
                            }
                            aria-label="Remove photograph"
                            className="text-[#F2B8C6] p-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* C. Video Upload or URL */}
              <div className="space-y-2.5 rounded-xl bg-[#110A18]/65 border border-[#F7F1EB]/10 p-4">
                <label className="block text-xs text-[#E6C79C]" htmlFor="cp-video">
                  C · Short Video Wish (Optional)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#241731] border border-[#B8D8EE]/35 text-xs text-[#B8D8EE] hover:bg-[#B8D8EE]/15 cursor-pointer">
                    {uploadingKind === 'video' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {uploadingKind === 'video'
                        ? `Uploading Video ${uploadPct ?? 0}%`
                        : 'Upload Video File'}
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
                    id="cp-video"
                    type="url"
                    maxLength={FIELD_LIMITS.wishUrlMax}
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="Or paste https://.../wish.mp4"
                    className="flex-1 min-w-[210px] rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2 text-xs text-[#F7F1EB]"
                  />
                </div>
              </div>

              {/* D. Short Birthday Wish */}
              <div>
                <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="cp-wish">
                  D · Short Birthday Wish (One-line or headline toast)
                </label>
                <input
                  id="cp-wish"
                  type="text"
                  maxLength={FIELD_LIMITS.birthdayWishMax}
                  value={birthdayWish}
                  onChange={(e) => setBirthdayWish(e.target.value)}
                  placeholder="Wishing you a fearless year on and off the field..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
                />
              </div>

              {/* E. Optional Surprise */}
              <div>
                <label className="block text-xs text-[#C4B7CE] mb-1.5" htmlFor="cp-surprise">
                  E · Optional Surprise (Funny incident, inside joke, or memorable story)
                </label>
                <textarea
                  id="cp-surprise"
                  rows={2}
                  maxLength={FIELD_LIMITS.optionalSurpriseMax}
                  value={optionalSurprise}
                  onChange={(e) => setOptionalSurprise(e.target.value)}
                  placeholder="Any inside joke or funny story to tuck into the surprise section..."
                  className="w-full rounded-lg bg-[#110A18] border border-[#F7F1EB]/15 px-3.5 py-2.5 text-sm text-[#F7F1EB]"
                />
              </div>

              {error && (
                <p className="text-xs text-[#F2B8C6] bg-[#F2B8C6]/10 border border-[#F2B8C6]/25 rounded-lg px-3.5 py-2.5">
                  {error}
                </p>
              )}
              {feedback && (
                <p className="text-xs text-[#B8D8EE] bg-[#B8D8EE]/10 border border-[#B8D8EE]/25 rounded-lg px-3.5 py-2.5">
                  {feedback}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting || Boolean(uploadingKind)}
                  className="px-6 py-2.5 rounded-lg bg-[#E6C79C] hover:bg-[#F2B8C6] disabled:opacity-60 text-[#110A18] text-sm font-medium transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Submit My Contribution'}
                </button>
              </div>
            </form>

            {/* Contributor's own submissions only */}
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#C4B7CE]">
                <Sparkles className="w-3.5 h-3.5 text-[#E6C79C]" />
                <span>Your Submitted Entries ({wishes.length})</span>
              </div>
              {wishes.length === 0 ? (
                <p className="text-sm text-[#C4B7CE]/80">
                  You haven’t submitted a birthday entry yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {wishes.map((w) => (
                    <div
                      key={w.id}
                      className="bg-[#1A1024] border border-[#F7F1EB]/12 rounded-xl p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-2xl text-[#F7F1EB]">{w.title}</p>
                          <p className="text-xs text-[#C4B7CE]">
                            Status: <span className="text-[#E6C79C]">{w.status}</span>
                          </p>
                        </div>
                        {w.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => void deleteWish(w.id)}
                            aria-label={`Withdraw ${w.title}`}
                            className="p-2 rounded-lg border border-[#F2B8C6]/25 text-[#F2B8C6] hover:bg-[#F2B8C6]/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-sm text-[#C4B7CE] whitespace-pre-line">{w.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
