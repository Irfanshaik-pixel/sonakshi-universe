import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Feather,
  Loader2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ChronicleMediaItem, ChronicleMediaOverride } from '../../data/royalChronicle';
import { useSoundtrack } from '../../context/SoundtrackContext';

export type VideoLoadTier = 'active' | 'nearby' | 'far' | 'turning-preview';
type QualityTier = '1080p' | '720p';

const PLAYBACK_RATES = [0.5, 0.75, 1, 1.25, 1.5] as const;

export interface VideoSeekRequest {
  time: number;
  nonce: number;
  autoPlay?: boolean;
  unmute?: boolean;
}

interface ChronicleVideoPlateProps {
  item: ChronicleMediaItem;
  loadTier: VideoLoadTier;
  pauseSignal?: number;
  compact?: boolean;
  seekRequest?: VideoSeekRequest | null;
  onPlaybackActiveChange?: (playing: boolean) => void;
  onUpdateMedia: (id: string, patch: Partial<ChronicleMediaOverride>) => void;
}

function formatDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function selectInitialQuality(): QualityTier {
  if (typeof window === 'undefined') return '1080p';
  const narrow = window.innerWidth < 768;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  const constrainedNet =
    Boolean(nav.connection?.saveData) ||
    nav.connection?.effectiveType === '2g' ||
    nav.connection?.effectiveType === 'slow-2g' ||
    nav.connection?.effectiveType === '3g';
  const lowPowerCpu =
    (typeof navigator.hardwareConcurrency === 'number' &&
      navigator.hardwareConcurrency <= 4) ||
    (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4);

  return narrow || constrainedNet || lowPowerCpu ? '720p' : '1080p';
}

/**
 * High-performance antique-framed video player for Chapter 1's Royal Chronicle.
 * - Uses H.264 +faststart 1080p/720p variants with explicit dimensions (zero CLS).
 * - Never mounts a <video> during 3D page-turn leaf previews or far pages.
 * - Preloads `none` until approached/opened, `metadata` when approaching, and streams
 *   via HTTP 206 byte ranges on play without Blob/Base64 fetching.
 * - Updates seek bar and time readout via DOM refs (ZERO React re-renders per frame!).
 * - Starts muted with zero autoplay; temporarily pauses & restores Yeh Fitoor Mera
 *   when unmuted video audio plays so there is never competing audio.
 */
export const ChronicleVideoPlate = memo(function ChronicleVideoPlate({
  item,
  loadTier,
  pauseSignal = 0,
  compact = false,
  seekRequest = null,
  onPlaybackActiveChange,
  onUpdateMedia,
}: ChronicleVideoPlateProps) {
  const { suspendForEmbeddedMedia, restoreAfterEmbeddedMedia } = useSoundtrack();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameContainerRef = useRef<HTMLDivElement | null>(null);
  const seekInputRef = useRef<HTMLInputElement | null>(null);
  const timeReadoutRef = useRef<HTMLSpanElement | null>(null);
  const durationRef = useRef<number>(0);
  const isSeekingRef = useRef(false);
  const hasPlayedOnceRef = useRef(false);
  const wasApproachedRef = useRef(loadTier === 'nearby');

  if (loadTier === 'nearby') {
    wasApproachedRef.current = true;
  }

  const [quality, setQuality] = useState<QualityTier>(() => selectInitialQuality());
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.85);
  const [buffering, setBuffering] = useState(false);
  const [videoVisible, setVideoVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const [editing, setEditing] = useState(false);
  const [captionDraft, setCaptionDraft] = useState(item.caption || '');
  const [annotationDraft, setAnnotationDraft] = useState(item.annotation || '');

  const resolvedSrc = item.videoVariants
    ? quality === '720p'
      ? item.videoVariants.sd720
      : item.videoVariants.hd1080
    : item.src;

  const updateTimeDom = useCallback((curr: number, dur: number) => {
    const safeDur = Number.isFinite(dur) && dur > 0 ? dur : 0;
    const safeCurr = Number.isFinite(curr) && curr >= 0 ? curr : 0;
    if (seekInputRef.current && !isSeekingRef.current) {
      if (safeDur > 0) {
        seekInputRef.current.max = String(safeDur);
      }
      seekInputRef.current.value = String(safeCurr);
    }
    if (timeReadoutRef.current) {
      timeReadoutRef.current.textContent = `${formatDuration(safeCurr)} / ${formatDuration(safeDur)}`;
    }
  }, []);

  // Coordinate background soundtrack (Yeh Fitoor Mera) when unmuted video audio plays
  useEffect(() => {
    const audioActive = playing && !muted && volume > 0;
    if (audioActive) {
      suspendForEmbeddedMedia();
    } else {
      restoreAfterEmbeddedMedia();
    }
  }, [playing, muted, volume, suspendForEmbeddedMedia, restoreAfterEmbeddedMedia]);

  // Restore soundtrack and notify parent cleanly on unmount
  useEffect(() => {
    return () => {
      restoreAfterEmbeddedMedia();
      onPlaybackActiveChange?.(false);
    };
  }, [restoreAfterEmbeddedMedia, onPlaybackActiveChange]);

  // Notify parent book whenever active decoding state starts or stops (never per frame)
  useEffect(() => {
    onPlaybackActiveChange?.(playing);
  }, [playing, onPlaybackActiveChange]);

  // Pause cleanly when page leaves active view or when user initiates a page turn
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if ((loadTier !== 'active' || pauseSignal > 0) && !el.paused) {
      el.pause();
      setPlaying(false);
    }
  }, [loadTier, pauseSignal]);

  // Sync playback rate without remounting
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Handle interactive timestamp jump requests (e.g., Truth & Dare moment markers)
  useEffect(() => {
    if (!seekRequest || loadTier !== 'active') return;
    const el = videoRef.current;
    if (!el) return;

    const applySeek = () => {
      try {
        const targetTime =
          el.duration && Number.isFinite(el.duration)
            ? Math.min(Math.max(0, seekRequest.time), Math.max(0, el.duration - 0.1))
            : Math.max(0, seekRequest.time);
        el.currentTime = targetTime;
        updateTimeDom(targetTime, el.duration || durationRef.current);
      } catch {
        // Ignore seek range error before metadata resolves
      }
      if (seekRequest.unmute) {
        el.muted = false;
        if (el.volume === 0) {
          el.volume = 0.85;
          setVolume(0.85);
        }
        setMuted(false);
      }
      if (seekRequest.autoPlay) {
        hasPlayedOnceRef.current = true;
        setErrorMessage(null);
        setBuffering(true);
        void el.play().then(
          () => {
            setPlaying(true);
            setBuffering(false);
            setVideoVisible(true);
          },
          () => {
            setPlaying(false);
            setBuffering(false);
          }
        );
      }
    };

    if (el.readyState >= 1) {
      applySeek();
    } else {
      hasPlayedOnceRef.current = true;
      el.preload = 'auto';
      el.load();
      el.addEventListener('loadedmetadata', applySeek, { once: true });
    }
  }, [seekRequest, loadTier, updateTimeDom]);

  const togglePlay = useCallback(async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const el = videoRef.current;
    if (!el) return;

    if (el.paused || el.ended) {
      setErrorMessage(null);
      setBuffering(true);
      hasPlayedOnceRef.current = true;
      try {
        if (el.ended) {
          el.currentTime = 0;
        }
        el.playbackRate = playbackRate;
        await el.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
        setBuffering(false);
      }
    } else {
      el.pause();
      setPlaying(false);
      setBuffering(false);
    }
  }, [playbackRate]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !el.muted;
    el.muted = nextMuted;
    if (!nextMuted && el.volume === 0) {
      el.volume = 0.85;
      setVolume(0.85);
    }
    setMuted(nextMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const el = videoRef.current;
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    if (!el) return;
    el.volume = nextVol;
    const shouldMute = nextVol === 0;
    el.muted = shouldMute;
    setMuted(shouldMute);
  };

  const handleSeekInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const el = videoRef.current;
    const nextTime = Number(e.target.value);
    if (timeReadoutRef.current) {
      timeReadoutRef.current.textContent = `${formatDuration(nextTime)} / ${formatDuration(
        durationRef.current
      )}`;
    }
    if (el && Number.isFinite(nextTime)) {
      el.currentTime = nextTime;
    }
  };

  const handleCycleSpeed = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIdx = PLAYBACK_RATES.indexOf(
      playbackRate as (typeof PLAYBACK_RATES)[number]
    );
    const nextRate = PLAYBACK_RATES[(currentIdx + 1) % PLAYBACK_RATES.length];
    setPlaybackRate(nextRate);
  };

  const handleQualitySwitch = (nextQuality: QualityTier) => {
    if (nextQuality === quality) return;
    const el = videoRef.current;
    const resumeTime = el ? el.currentTime : 0;
    const wasPlaying = Boolean(el && !el.paused && !el.ended);

    setErrorMessage(null);
    setBuffering(true);
    setQuality(nextQuality);

    // Preserve exact timeline position after variant switch
    window.setTimeout(() => {
      const target = videoRef.current;
      if (!target) return;
      const restore = () => {
        try {
          target.currentTime = Math.min(resumeTime, target.duration || resumeTime);
        } catch {
          // Ignore seek range error if duration is not yet parsed
        }
        target.playbackRate = playbackRate;
        if (wasPlaying) {
          void target.play().catch(() => setPlaying(false));
        }
      };
      if (target.readyState >= 1) {
        restore();
      } else {
        target.addEventListener('loadedmetadata', restore, { once: true });
      }
    }, 0);
  };

  const handleRetry = (e: React.MouseEvent) => {
    e.stopPropagation();
    setErrorMessage(null);
    setBuffering(true);
    if (quality === '1080p' && item.videoVariants?.sd720) {
      setQuality('720p');
    } else {
      setRetryToken((t) => t + 1);
      videoRef.current?.load();
    }
  };

  const handleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    const videoEl = videoRef.current as
      | (HTMLVideoElement & { webkitEnterFullscreen?: () => void })
      | null;
    if (!videoEl) return;

    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {
        // Ignore fullscreen exit errors
      });
      return;
    }

    if (videoEl.requestFullscreen) {
      void videoEl.requestFullscreen().catch(() => {
        if (videoEl.webkitEnterFullscreen) {
          videoEl.webkitEnterFullscreen();
        }
      });
    } else if (videoEl.webkitEnterFullscreen) {
      videoEl.webkitEnterFullscreen();
    } else if (frameContainerRef.current?.requestFullscreen) {
      void frameContainerRef.current.requestFullscreen();
    }
  };

  const isPortrait = item.orientation === 'portrait';
  const shouldMountVideo = loadTier === 'active' || loadTier === 'nearby';
  const preloadMode: 'none' | 'metadata' | 'auto' =
    hasPlayedOnceRef.current
      ? 'auto'
      : loadTier === 'nearby' || wasApproachedRef.current
        ? 'metadata'
        : 'none';

  return (
    <figure
      className="w-full flex flex-col items-center gap-2.5"
      onClick={(e) => e.stopPropagation()}
    >
      <div
        ref={frameContainerRef}
        className={`relative w-full ${
          isPortrait
            ? compact
              ? 'max-w-[196px] sm:max-w-[214px]'
              : 'max-w-[244px] sm:max-w-[260px]'
            : 'max-w-full'
        } rounded-[10px] p-2 bg-gradient-to-b from-[#3B1220] via-[#270B15] to-[#1A060D] border border-[#C69F59]/65 ${
          playing
            ? 'shadow-md'
            : 'shadow-[0_14px_32px_-12px_rgba(32,12,18,0.58)]'
        }`}
      >
        <div
          className="relative w-full overflow-hidden rounded-[6px] bg-[#0D050A]"
          style={{ aspectRatio: `${item.width} / ${item.height}` }}
        >
          {/* Real Video Element: Mounted only when page is active or immediately adjacent */}
          {shouldMountVideo && (
            <video
              key={`${resolvedSrc}-${retryToken}`}
              ref={videoRef}
              src={resolvedSrc}
              poster={item.posterSrc}
              width={item.width}
              height={item.height}
              muted={muted}
              playsInline
              preload={preloadMode}
              disablePictureInPicture={false}
              onClick={(e) => void togglePlay(e)}
              onLoadStart={() => {
                if (hasPlayedOnceRef.current) setBuffering(true);
              }}
              onWaiting={() => setBuffering(true)}
              onStalled={() => {
                if (playing) setBuffering(true);
              }}
              onCanPlay={() => setBuffering(false)}
              onLoadedData={() => {
                setBuffering(false);
                if (hasPlayedOnceRef.current) setVideoVisible(true);
              }}
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration || 0;
                durationRef.current = dur;
                e.currentTarget.volume = volume;
                e.currentTarget.playbackRate = playbackRate;
                updateTimeDom(e.currentTarget.currentTime || 0, dur);
              }}
              onPlaying={() => {
                setPlaying(true);
                setBuffering(false);
                setVideoVisible(true);
                setErrorMessage(null);
              }}
              onPause={() => {
                setPlaying(false);
                setBuffering(false);
              }}
              onTimeUpdate={(e) => {
                updateTimeDom(
                  e.currentTarget.currentTime || 0,
                  e.currentTarget.duration || durationRef.current
                );
              }}
              onEnded={() => {
                setPlaying(false);
                setBuffering(false);
                updateTimeDom(durationRef.current, durationRef.current);
              }}
              onError={() => {
                setPlaying(false);
                setBuffering(false);
                setErrorMessage('Could not load the video right now.');
              }}
              className="w-full h-full object-contain bg-[#0D050A] cursor-pointer"
            />
          )}

          {/* Crisp Poster Frame Overlay (Smooth fade into live video; also used alone during 3D page turns) */}
          {item.posterSrc && (
            <img
              src={item.posterSrc}
              alt={item.alt}
              width={item.width}
              height={item.height}
              referrerPolicy="no-referrer"
              decoding="async"
              draggable={false}
              className={`pointer-events-none absolute inset-0 w-full h-full object-contain bg-[#0D050A] transition-opacity duration-300 ${
                videoVisible && shouldMountVideo ? 'opacity-0' : 'opacity-100'
              }`}
            />
          )}

          {/* Loading / Buffering Overlay */}
          {buffering && !errorMessage && loadTier === 'active' && (
            <div
              aria-live="polite"
              aria-label="Loading video"
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35"
            >
              <span className="w-11 h-11 rounded-full bg-[#1C0811]/90 border border-[#E6C79C]/65 text-[#E6C79C] flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              </span>
            </div>
          )}

          {/* Error & Retry Overlay */}
          {errorMessage && loadTier === 'active' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#14070D]/90 p-4 text-center">
              <AlertCircle className="w-6 h-6 text-[#E6C79C]" aria-hidden="true" />
              <p className="text-xs text-[#F5E7D0] leading-snug">{errorMessage}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E6C79C]/55 bg-[#6E2133] text-[#FAF3E6] text-[10px] tracking-[0.15em] uppercase cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Subtle Center Play Button when paused (never rendered in turning preview) */}
          {!playing && !buffering && !errorMessage && loadTier !== 'turning-preview' && (
            <button
              type="button"
              onClick={(e) => void togglePlay(e)}
              aria-label={`Play ${item.title || 'video'}`}
              className="absolute inset-0 flex items-center justify-center bg-black/22 hover:bg-black/12 transition-colors cursor-pointer"
            >
              <span className="w-12 h-12 rounded-full bg-[#1C0811]/88 border border-[#E6C79C]/65 text-[#E6C79C] flex items-center justify-center shadow-md">
                <Play className="w-5 h-5 ml-0.5" aria-hidden="true" />
              </span>
            </button>
          )}
        </div>

        {/* Integrated Archival Video Controls (Touch-friendly, zero-re-render seek & time) */}
        <div
          data-no-page-drag="true"
          className="mt-2 px-2 py-1.5 rounded-md bg-[#16070E]/95 border border-[#E6C79C]/22 space-y-1.5 text-[#F5E7D0]"
        >
          {/* Row 1: Play/Pause, Seek Scrubber, Time Readout */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => void togglePlay(e)}
              aria-label={playing ? 'Pause video' : 'Play video'}
              className="w-8 h-8 rounded bg-white/8 hover:bg-white/16 flex items-center justify-center cursor-pointer shrink-0"
            >
              {playing ? (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <input
              ref={seekInputRef}
              type="range"
              min={0}
              max={2}
              step={0.02}
              defaultValue={0}
              data-no-page-drag="true"
              onPointerDown={() => {
                isSeekingRef.current = true;
              }}
              onPointerUp={() => {
                isSeekingRef.current = false;
              }}
              onTouchStart={() => {
                isSeekingRef.current = true;
              }}
              onTouchEnd={() => {
                isSeekingRef.current = false;
              }}
              onChange={handleSeekInput}
              aria-label="Seek video timeline"
              className="flex-1 accent-[#E6C79C] h-1.5 cursor-pointer min-w-0"
            />

            <span
              ref={timeReadoutRef}
              className="text-[10px] tabular-nums text-[#E6D4B8]/90 shrink-0"
            >
              0:00 / --:--
            </span>
          </div>

          {/* Row 2: Volume/Mute, Speed, Quality (1080p/720p), Fullscreen */}
          <div className="flex items-center justify-between gap-1.5 pt-1 border-t border-white/8">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute video audio' : 'Mute video audio'}
                title={
                  muted
                    ? 'Starts muted; unmuting gently pauses background music while playing'
                    : 'Mute video'
                }
                className="w-8 h-8 rounded bg-white/8 hover:bg-white/16 text-[#E6C79C] flex items-center justify-center cursor-pointer shrink-0"
              >
                {muted ? (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                data-no-page-drag="true"
                onChange={handleVolumeChange}
                aria-label="Video volume"
                className="w-12 sm:w-14 accent-[#E6C79C] h-1 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleCycleSpeed}
                aria-label={`Playback speed ${playbackRate}x — click to change`}
                title="Playback speed"
                className="h-7 px-1.5 rounded bg-white/8 hover:bg-white/16 text-[10px] tabular-nums text-[#E6D4B8] cursor-pointer whitespace-nowrap"
              >
                {playbackRate}×
              </button>

              {item.videoVariants && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleQualitySwitch(quality === '1080p' ? '720p' : '1080p');
                  }}
                  aria-label={`Video quality ${quality} — click to switch`}
                  title="Switch between 1080p and 720p playback"
                  className="h-7 px-1.5 rounded bg-white/8 hover:bg-white/16 text-[10px] tabular-nums text-[#E6C79C] cursor-pointer whitespace-nowrap"
                >
                  {quality}
                </button>
              )}

              <button
                type="button"
                onClick={handleFullscreen}
                aria-label="Play video full screen"
                className="w-8 h-8 rounded bg-white/8 hover:bg-white/16 text-[#E6D4B8] hover:text-white flex items-center justify-center cursor-pointer shrink-0"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Metadata & Editable Caption/Annotation */}
      <figcaption className="w-full text-center space-y-1 px-1">
        {(item.dateLabel || item.eventName) && (
          <p className="text-[10px] tracking-[0.18em] uppercase text-[#8A673B]">
            {[item.dateLabel, item.eventName].filter(Boolean).join(' · ')}
          </p>
        )}
        {item.title && (
          <p className="font-display text-lg sm:text-xl text-[#2E191C] leading-tight">
            {item.title}
          </p>
        )}

        {editing ? (
          <div className="space-y-1.5 pt-1 text-left">
            <textarea
              value={captionDraft}
              onChange={(e) => setCaptionDraft(e.target.value)}
              rows={2}
              placeholder="Write a caption for this video..."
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
                onClick={() => {
                  onUpdateMedia(item.id, {
                    caption: captionDraft.trim(),
                    annotation: annotationDraft.trim(),
                  });
                  setEditing(false);
                }}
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
          <div className="space-y-1">
            {item.caption && (
              <p className="font-hand text-lg text-[#4C312C] leading-snug">{item.caption}</p>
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
    </figure>
  );
});
