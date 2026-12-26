import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSoundtrack } from '../../context/SoundtrackContext';
import type { VideoLoadTier } from '../chronicle/ChronicleVideoPlate';

interface BunnyGiftVideoPlayerProps {
  src: string;
  fallbackSrcs?: string[];
  posterSrc: string;
  title?: string;
  caption?: string;
  loadTier: VideoLoadTier;
  pauseSignal?: number;
  onPlaybackActiveChange?: (playing: boolean) => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Luxury book-integrated portrait HTML5 video player for Chapter IV — The Bunny Gift.
 *
 * - Streams the fast-start H.264 Main@L4.1 rendition with automatic silent fallback
 *   to HD/original sources for smooth, lag-free playback across desktop and mobile.
 * - Preserves the exact 9:16 portrait aspect ratio with zero cropping or distortion.
 * - Starts paused on the real extracted bunny poster frame (no autoplay, no pre-click audio).
 * - Coordinates seamlessly with the global soundtrack and shields all controls from page turns.
 */
export const BunnyGiftVideoPlayer = memo(function BunnyGiftVideoPlayer({
  src,
  fallbackSrcs,
  posterSrc,
  title = 'THE BUNNY IN MOTION',
  caption = 'Soft fluffy ears, a sweet little face, and a memory to keep.',
  loadTier,
  pauseSignal = 0,
  onPlaybackActiveChange,
}: BunnyGiftVideoPlayerProps) {
  const { suspendForEmbeddedMedia, restoreAfterEmbeddedMedia } = useSoundtrack();

  const sourceList = useMemo(() => {
    const raw = [src, ...(fallbackSrcs ?? [])].filter(Boolean);
    return Array.from(new Set(raw));
  }, [src, fallbackSrcs]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerShellRef = useRef<HTMLDivElement | null>(null);
  const seekInputRef = useRef<HTMLInputElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const currentTimeRef = useRef<HTMLSpanElement | null>(null);
  const durationDisplayRef = useRef<HTMLSpanElement | null>(null);

  const durationRef = useRef<number>(45.95);
  const isSeekingRef = useRef(false);
  const hasStartedRef = useRef(false);
  const didSuspendSoundtrackRef = useRef(false);
  const bufferingTimerRef = useRef<number | null>(null);
  const resumeTimeOnFallbackRef = useRef<number>(0);

  const [sourceIndex, setSourceIndex] = useState(0);
  const activeSrc = sourceList[sourceIndex] ?? src;

  const [intrinsicSize, setIntrinsicSize] = useState<{ width: number; height: number }>({
    width: 720,
    height: 1280,
  });
  const [hasStarted, setHasStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.9);
  const [buffering, setBuffering] = useState(false);
  const [videoVisible, setVideoVisible] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  // Reset source index if primary src prop changes
  useEffect(() => {
    setSourceIndex(0);
    setErrorMessage(null);
  }, [src]);

  const clearBufferingIndicator = useCallback(() => {
    if (bufferingTimerRef.current !== null) {
      window.clearTimeout(bufferingTimerRef.current);
      bufferingTimerRef.current = null;
    }
    setBuffering(false);
  }, []);

  const scheduleBufferingIndicator = useCallback(() => {
    if (bufferingTimerRef.current !== null) return;
    bufferingTimerRef.current = window.setTimeout(() => {
      bufferingTimerRef.current = null;
      const el = videoRef.current;
      if (el && !el.paused && el.readyState < 3) {
        setBuffering(true);
      }
    }, 280);
  }, []);

  const suspendGlobalMusic = useCallback(() => {
    if (!didSuspendSoundtrackRef.current) {
      didSuspendSoundtrackRef.current = true;
      suspendForEmbeddedMedia();
    }
  }, [suspendForEmbeddedMedia]);

  const restoreGlobalMusic = useCallback(() => {
    if (didSuspendSoundtrackRef.current) {
      didSuspendSoundtrackRef.current = false;
      restoreAfterEmbeddedMedia();
    }
  }, [restoreAfterEmbeddedMedia]);

  const updateProgressDom = useCallback((curr: number, dur: number) => {
    const safeDur = Number.isFinite(dur) && dur > 0 ? dur : durationRef.current || 0;
    const safeCurr = Number.isFinite(curr) && curr >= 0 ? Math.min(curr, safeDur || curr) : 0;
    const pct = safeDur > 0 ? Math.min(100, Math.max(0, (safeCurr / safeDur) * 100)) : 0;

    if (seekInputRef.current && !isSeekingRef.current) {
      if (safeDur > 0) {
        seekInputRef.current.max = String(safeDur);
      }
      seekInputRef.current.value = String(safeCurr);
    }
    if (progressFillRef.current) {
      progressFillRef.current.style.width = `${pct}%`;
    }
    if (currentTimeRef.current) {
      currentTimeRef.current.textContent = formatTime(safeCurr);
    }
    if (durationDisplayRef.current && safeDur > 0) {
      durationDisplayRef.current.textContent = formatTime(safeDur);
    }
  }, []);

  // Coordinate global soundtrack whenever unmuted video playback starts or stops
  useEffect(() => {
    const videoAudioActive = playing && !muted && volume > 0;
    if (videoAudioActive) {
      suspendGlobalMusic();
    } else {
      restoreGlobalMusic();
    }
  }, [playing, muted, volume, suspendGlobalMusic, restoreGlobalMusic]);

  // Notify parent book of active playback (used for cinema dimming & calming left-page sticker)
  useEffect(() => {
    onPlaybackActiveChange?.(playing);
  }, [playing, onPlaybackActiveChange]);

  const prevPauseSignalRef = useRef(pauseSignal);

  // Pause & release audio cleanly whenever reader turns away from Chapter IV
  useEffect(() => {
    const signalIncremented = pauseSignal !== prevPauseSignalRef.current;
    prevPauseSignalRef.current = pauseSignal;

    const el = videoRef.current;
    if ((loadTier !== 'active' || signalIncremented) && el && !el.paused) {
      el.pause();
      setPlaying(false);
      clearBufferingIndicator();
      restoreGlobalMusic();
    }

    if (loadTier === 'far' || loadTier === 'turning-preview') {
      hasStartedRef.current = false;
      setHasStarted(false);
      setHasEnded(false);
      setVideoVisible(false);
      setPlaying(false);
      clearBufferingIndicator();
      restoreGlobalMusic();
    }
  }, [loadTier, pauseSignal, restoreGlobalMusic, clearBufferingIndicator]);

  // Track fullscreen changes cleanly
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Full cleanup on unmount
  useEffect(() => {
    return () => {
      if (bufferingTimerRef.current !== null) {
        window.clearTimeout(bufferingTimerRef.current);
      }
      const el = videoRef.current;
      if (el) {
        el.pause();
      }
      restoreGlobalMusic();
      onPlaybackActiveChange?.(false);
    };
  }, [restoreGlobalMusic, onPlaybackActiveChange]);

  const startPlayback = useCallback(
    async (fromBeginning = false) => {
      const el = videoRef.current;
      if (!el) return;

      setErrorMessage(null);
      setHasEnded(false);
      setHasStarted(true);
      hasStartedRef.current = true;

      if (el.readyState < 3) {
        scheduleBufferingIndicator();
      }

      const targetVolume = volume > 0 ? volume : 0.9;
      if (fromBeginning || el.ended) {
        try {
          el.currentTime = 0;
        } catch {
          // Ignore if metadata is still loading
        }
        updateProgressDom(0, el.duration || durationRef.current);
      }

      if (muted && fromBeginning) {
        el.muted = false;
        el.volume = targetVolume;
        setMuted(false);
        setVolume(targetVolume);
      } else {
        el.muted = muted;
        el.volume = muted ? 0 : targetVolume;
      }

      if (!el.muted && el.volume > 0) {
        suspendGlobalMusic();
      }

      try {
        await el.play();
        setPlaying(true);
        setVideoVisible(true);
        clearBufferingIndicator();
      } catch (err) {
        const errorName = err instanceof DOMException ? err.name : '';

        // Ignore benign AbortError caused by rapid pause/seek/re-trigger
        if (errorName === 'AbortError') {
          clearBufferingIndicator();
          return;
        }

        // If a strict mobile browser blocks unmuted play, gracefully retry muted
        if (errorName === 'NotAllowedError' && !el.muted) {
          try {
            el.muted = true;
            setMuted(true);
            restoreGlobalMusic();
            await el.play();
            setPlaying(true);
            setVideoVisible(true);
            clearBufferingIndicator();
            return;
          } catch {
            // Fall through cleanly below
          }
        }

        setPlaying(false);
        clearBufferingIndicator();
        restoreGlobalMusic();
      }
    },
    [
      muted,
      volume,
      suspendGlobalMusic,
      restoreGlobalMusic,
      updateProgressDom,
      scheduleBufferingIndicator,
      clearBufferingIndicator,
    ]
  );

  const handleTogglePlay = useCallback(
    async (e?: React.MouseEvent) => {
      e?.stopPropagation();
      const el = videoRef.current;
      if (!el) return;

      if (el.paused || el.ended) {
        await startPlayback(el.ended);
      } else {
        el.pause();
        setPlaying(false);
        clearBufferingIndicator();
      }
    },
    [startPlayback, clearBufferingIndicator]
  );

  const handleReplay = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      await startPlayback(true);
    },
    [startPlayback]
  );

  const handleToggleMute = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const el = videoRef.current;
      const nextMuted = !muted;
      setMuted(nextMuted);
      if (el) {
        el.muted = nextMuted;
        if (!nextMuted && el.volume === 0) {
          el.volume = 0.9;
          setVolume(0.9);
        }
      }
    },
    [muted]
  );

  const handleVolumeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const nextVol = Number(e.target.value);
    const shouldMute = nextVol <= 0.01;
    setVolume(nextVol);
    setMuted(shouldMute);
    const el = videoRef.current;
    if (el) {
      el.volume = nextVol;
      el.muted = shouldMute;
    }
  }, []);

  const handleSeekChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      e.stopPropagation();
      const nextTime = Number(e.target.value);
      const el = videoRef.current;
      const dur = el?.duration || durationRef.current;
      if (Number.isFinite(nextTime)) {
        if (el) {
          try {
            el.currentTime = nextTime;
          } catch {
            // Ignore seek before metadata ready
          }
        }
        if (hasEnded && nextTime < dur - 0.25) {
          setHasEnded(false);
        }
        updateProgressDom(nextTime, dur);
      }
    },
    [hasEnded, updateProgressDom]
  );

  const handleFullscreen = useCallback((e: React.MouseEvent) => {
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
    } else if (playerShellRef.current?.requestFullscreen) {
      void playerShellRef.current.requestFullscreen();
    }
  }, []);

  const handleRetry = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setErrorMessage(null);
      setSourceIndex(0);
      setRetryToken((n) => n + 1);
      scheduleBufferingIndicator();
      videoRef.current?.load();
    },
    [scheduleBufferingIndicator]
  );

  const handleVideoError = useCallback(() => {
    const el = videoRef.current;
    // Automatically step through fallback renditions silently before showing any error UI
    if (sourceIndex + 1 < sourceList.length) {
      resumeTimeOnFallbackRef.current = el?.currentTime || 0;
      setSourceIndex((idx) => idx + 1);
      return;
    }

    setPlaying(false);
    clearBufferingIndicator();
    restoreGlobalMusic();
    setErrorMessage('Could not load the bunny video right now.');
  }, [sourceIndex, sourceList.length, clearBufferingIndicator, restoreGlobalMusic]);

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const shouldMountVideo = loadTier === 'active' || loadTier === 'nearby';
  const preloadMode: 'none' | 'metadata' | 'auto' =
    hasStartedRef.current || loadTier === 'active'
      ? 'auto'
      : loadTier === 'nearby'
        ? 'metadata'
        : 'none';

  return (
    <figure
      data-no-page-drag="true"
      onClick={stopBubble}
      onPointerDown={stopBubble}
      onTouchStart={stopBubble}
      className="w-full flex flex-col items-center gap-2.5"
    >
      {/* Framed Luxury Portrait Video Plate (Preserves exact 9:16 aspect ratio with zero crop) */}
      <div
        ref={playerShellRef}
        className={`relative w-full max-w-[196px] sm:max-w-[208px] mx-auto rounded-[10px] p-[7px] bg-gradient-to-b from-[#451525] via-[#2C0C18] to-[#1A060E] border border-[#C69F59]/75 ${
          playing
            ? 'shadow-[0_12px_28px_-10px_rgba(32,10,18,0.52)]'
            : 'shadow-[0_18px_36px_-14px_rgba(32,10,18,0.62)]'
        }`}
      >
        <div
          className="relative w-full overflow-hidden rounded-[6px] border border-[#D9B675]/38 bg-[#0E050A]"
          style={{
            aspectRatio: `${intrinsicSize.width} / ${intrinsicSize.height}`,
          }}
        >
          {shouldMountVideo && (
            <video
              key={`${activeSrc}-${retryToken}`}
              ref={videoRef}
              src={activeSrc}
              poster={posterSrc}
              width={intrinsicSize.width}
              height={intrinsicSize.height}
              playsInline
              preload={preloadMode}
              controls={false}
              disablePictureInPicture
              onClick={(e) => void handleTogglePlay(e)}
              onWaiting={() => {
                if (hasStartedRef.current) scheduleBufferingIndicator();
              }}
              onStalled={() => {
                if (playing) scheduleBufferingIndicator();
              }}
              onCanPlay={() => {
                clearBufferingIndicator();
                if (resumeTimeOnFallbackRef.current > 0 && videoRef.current) {
                  try {
                    videoRef.current.currentTime = resumeTimeOnFallbackRef.current;
                  } catch {
                    // Ignore seek errors on fallback
                  }
                  resumeTimeOnFallbackRef.current = 0;
                  if (hasStartedRef.current) {
                    void videoRef.current.play().catch(() => {
                      // Handled by user tap if blocked
                    });
                  }
                }
              }}
              onCanPlayThrough={() => clearBufferingIndicator()}
              onLoadedData={() => {
                clearBufferingIndicator();
                if (hasStartedRef.current) setVideoVisible(true);
              }}
              onLoadedMetadata={(e) => {
                const target = e.currentTarget;
                if (target.videoWidth > 0 && target.videoHeight > 0) {
                  setIntrinsicSize({
                    width: target.videoWidth,
                    height: target.videoHeight,
                  });
                }
                const dur = target.duration || 0;
                if (dur > 0 && Number.isFinite(dur)) {
                  durationRef.current = dur;
                }
                target.volume = muted ? 0 : volume;
                target.muted = muted;
                updateProgressDom(target.currentTime || 0, dur);
              }}
              onPlaying={() => {
                setPlaying(true);
                setHasStarted(true);
                setHasEnded(false);
                clearBufferingIndicator();
                setVideoVisible(true);
                setErrorMessage(null);
              }}
              onPause={() => {
                setPlaying(false);
                clearBufferingIndicator();
              }}
              onTimeUpdate={(e) => {
                const target = e.currentTarget;
                if (!target.paused && target.readyState >= 3) {
                  clearBufferingIndicator();
                }
                updateProgressDom(
                  target.currentTime || 0,
                  target.duration || durationRef.current
                );
              }}
              onEnded={() => {
                setPlaying(false);
                clearBufferingIndicator();
                setHasEnded(true);
                updateProgressDom(durationRef.current, durationRef.current);
              }}
              onError={handleVideoError}
              style={{
                transform: 'translateZ(0)',
                backfaceVisibility: 'hidden',
              }}
              className="w-full h-full object-contain bg-[#0E050A] cursor-pointer block"
            />
          )}

          {/* Crisp Real Video Poster Frame (fades smoothly once video begins) */}
          <img
            src={posterSrc}
            alt="Still frame from The Bunny in Motion showing the little white bunny with its pink heart nose"
            width={intrinsicSize.width}
            height={intrinsicSize.height}
            referrerPolicy="no-referrer"
            decoding="async"
            draggable={false}
            className={`pointer-events-none absolute inset-0 w-full h-full object-contain bg-[#0E050A] transition-opacity duration-300 ${
              videoVisible && shouldMountVideo ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Buffering Spinner (only shown after 280ms real wait so scrubbing stays flicker-free) */}
          {buffering && !errorMessage && loadTier === 'active' && (
            <div
              aria-live="polite"
              aria-label="Loading bunny video"
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35"
            >
              <span className="w-11 h-11 rounded-full bg-[#1C0811]/90 border border-[#E6C79C]/70 text-[#E6C79C] flex items-center justify-center shadow-lg">
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              </span>
            </div>
          )}

          {/* Error & Retry Overlay */}
          {errorMessage && loadTier === 'active' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#14070D]/92 p-3 text-center">
              <AlertCircle className="w-5 h-5 text-[#E6C79C]" aria-hidden="true" />
              <p className="text-[11px] text-[#F5E7D0] leading-snug">{errorMessage}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E6C79C]/55 bg-[#6E2133] hover:bg-[#82283D] text-[#FAF3E6] text-[10px] tracking-[0.14em] uppercase cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Centered Play / Replay Overlay */}
          {!playing && !buffering && !errorMessage && loadTier !== 'turning-preview' && (
            <button
              type="button"
              onClick={(e) => void handleTogglePlay(e)}
              aria-label={hasEnded ? `Replay ${title}` : `Play ${title}`}
              className="group absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-black/52 via-black/18 to-black/10 hover:bg-black/16 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
            >
              <span className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#240A13]/88 border border-[#E6C79C]/82 text-[#F5E2BC] flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.62)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                {hasEnded ? (
                  <RotateCcw className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5 fill-current" aria-hidden="true" />
                )}
              </span>
              {!hasStarted && (
                <span className="px-2.5 py-1 rounded-sm bg-[#1A070E]/82 border border-[#E6C79C]/38 text-[9.5px] tracking-[0.2em] uppercase text-[#F5E4C5] whitespace-nowrap">
                  Play Video
                </span>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Matching Burgundy-Gold Control Console (full readable width below portrait frame) */}
      {hasStarted && loadTier !== 'turning-preview' && (
        <div
          data-no-page-drag="true"
          className="w-full max-w-[332px] px-2.5 py-2 rounded-[8px] bg-gradient-to-b from-[#2A0B16] to-[#1A060E] border border-[#C69F59]/55 shadow-[0_10px_22px_-12px_rgba(32,10,18,0.55)] space-y-1.5 text-[#F5E7D0]"
        >
          {/* Row 1: Play/Pause, Scrubber Bar, Timestamps */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => void handleTogglePlay(e)}
              aria-label={playing ? 'Pause bunny video' : hasEnded ? 'Replay bunny video' : 'Play bunny video'}
              className="min-w-[40px] min-h-[40px] sm:min-w-[34px] sm:min-h-[34px] rounded-md bg-white/8 hover:bg-white/16 text-[#F5E2BC] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              {playing ? (
                <Pause className="w-4 h-4" aria-hidden="true" />
              ) : hasEnded ? (
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
              )}
            </button>

            <div className="relative flex-1 min-w-0 flex items-center h-8">
              <div className="pointer-events-none w-full h-1.5 rounded-full bg-[#F5E7D0]/20 overflow-hidden">
                <div
                  ref={progressFillRef}
                  className="h-full bg-gradient-to-r from-[#C69F59] to-[#EBD09B] rounded-full"
                  style={{ width: '0%' }}
                />
              </div>
              <input
                ref={seekInputRef}
                type="range"
                min={0}
                max={durationRef.current || 46}
                step={0.05}
                defaultValue={0}
                data-no-page-drag="true"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  isSeekingRef.current = true;
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  isSeekingRef.current = false;
                }}
                onTouchStart={(e) => {
                  e.stopPropagation();
                  isSeekingRef.current = true;
                }}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                  isSeekingRef.current = false;
                }}
                onChange={handleSeekChange}
                aria-label="Seek bunny video timeline"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>

            <div className="text-[11px] tabular-nums text-[#E8D5B7] shrink-0 whitespace-nowrap">
              <span ref={currentTimeRef}>0:00</span>
              <span className="text-[#C69F59]/65 mx-1">/</span>
              <span ref={durationDisplayRef}>{formatTime(durationRef.current)}</span>
            </div>
          </div>

          {/* Row 2: Mute/Unmute, Volume Slider, Replay & Fullscreen */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={muted ? 'Unmute video audio' : 'Mute video audio'}
                className="min-w-[40px] min-h-[40px] sm:min-w-[34px] sm:min-h-[34px] rounded-md bg-white/8 hover:bg-white/16 text-[#E6C79C] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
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
                aria-label="Bunny video volume"
                className="w-20 sm:w-24 accent-[#E6C79C] h-1.5 cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {hasEnded && (
                <button
                  type="button"
                  onClick={(e) => void handleReplay(e)}
                  aria-label="Replay bunny video"
                  className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-2.5 rounded-md bg-[#6E2133] hover:bg-[#82283D] border border-[#E6C79C]/45 text-[#FAF0DE] text-[10px] tracking-[0.14em] uppercase cursor-pointer whitespace-nowrap transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                  <span>Replay</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Play video in fullscreen'}
                className="min-w-[40px] min-h-[40px] sm:min-w-[34px] sm:min-h-[34px] rounded-md bg-white/8 hover:bg-white/16 text-[#E8D5B7] hover:text-white flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiet Completion Banner OR Restrained Caption */}
      {hasEnded ? (
        <div
          role="status"
          aria-live="polite"
          className="w-full max-w-[332px] pt-1.5 pb-0.5 border-y border-[#9A743B]/32 text-center flex items-center justify-between gap-2 px-1"
        >
          <p className="font-display italic text-[14px] text-[#5B3A2E]">
            A little moment, kept forever.
          </p>
          <button
            type="button"
            onClick={(e) => void handleReplay(e)}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#541524] hover:bg-[#6B1C2F] text-[#FAF0DE] text-[10px] tracking-[0.16em] uppercase font-medium transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3 text-[#E4C58A]" aria-hidden="true" />
            <span>Replay</span>
          </button>
        </div>
      ) : (
        caption && (
          <figcaption className="w-full max-w-[330px] text-center px-2">
            <p className="font-chronicle-prose italic text-[13px] sm:text-[13.5px] leading-[1.55] text-[#5B3A2E]">
              {caption}
            </p>
          </figcaption>
        )
      )}
    </figure>
  );
});
