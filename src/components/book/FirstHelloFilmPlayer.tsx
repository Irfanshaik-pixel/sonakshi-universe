import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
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

interface FirstHelloFilmPlayerProps {
  src: string;
  posterSrc: string;
  title?: string;
  caption: string;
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
 * Bespoke book-integrated HTML5 video player for Chapter II — The First Hello.
 * - Preserves the exact intrinsic aspect ratio of the uploaded MP4 with zero cropping or distortion.
 * - Starts paused on the real extracted corridor poster frame (no autoplay, no pre-click audio).
 * - Enables video audio upon user Play interaction and coordinates seamlessly with the global soundtrack.
 * - Shields all clicks, taps, and slider drags from book page-turn gestures via data-no-page-drag.
 * - Displays an elegant completion state ("THE FIRST HELLO / A memory captured forever.") with Replay.
 */
export const FirstHelloFilmPlayer = memo(function FirstHelloFilmPlayer({
  src,
  posterSrc,
  title = 'THE FIRST HELLO',
  caption,
  loadTier,
  pauseSignal = 0,
  onPlaybackActiveChange,
}: FirstHelloFilmPlayerProps) {
  const { suspendForEmbeddedMedia, restoreAfterEmbeddedMedia } = useSoundtrack();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerShellRef = useRef<HTMLDivElement | null>(null);
  const seekInputRef = useRef<HTMLInputElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const currentTimeRef = useRef<HTMLSpanElement | null>(null);
  const durationDisplayRef = useRef<HTMLSpanElement | null>(null);

  const durationRef = useRef<number>(49.53);
  const isSeekingRef = useRef(false);
  const hasStartedRef = useRef(false);
  const didSuspendSoundtrackRef = useRef(false);

  // Initialized to the verified intrinsic dimensions of VN20261223_221647_777bd80d.mp4
  // and dynamically synced on loadedmetadata so portrait (9:16) or landscape videos
  // always retain their true aspect ratio without cropping or stretching.
  const [intrinsicSize, setIntrinsicSize] = useState<{ width: number; height: number }>({
    width: 1920,
    height: 1080,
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

  // Coordinate global background soundtrack whenever unmuted video playback starts or stops
  useEffect(() => {
    const videoAudioActive = playing && !muted && volume > 0;
    if (videoAudioActive) {
      suspendGlobalMusic();
    } else {
      restoreGlobalMusic();
    }
  }, [playing, muted, volume, suspendGlobalMusic, restoreGlobalMusic]);

  // Notify parent book of active playback state (used for lightweight shadow optimisation)
  useEffect(() => {
    onPlaybackActiveChange?.(playing);
  }, [playing, onPlaybackActiveChange]);

  const prevPauseSignalRef = useRef(pauseSignal);

  // Pause & release audio cleanly whenever reader leaves Chapter II or initiates a page flip
  useEffect(() => {
    const signalIncremented = pauseSignal !== prevPauseSignalRef.current;
    prevPauseSignalRef.current = pauseSignal;

    const el = videoRef.current;
    if ((loadTier !== 'active' || signalIncremented) && el && !el.paused) {
      el.pause();
      setPlaying(false);
      setBuffering(false);
      restoreGlobalMusic();
    }

    if (loadTier === 'far' || loadTier === 'turning-preview') {
      hasStartedRef.current = false;
      setHasStarted(false);
      setHasEnded(false);
      setVideoVisible(false);
      setPlaying(false);
      setBuffering(false);
      restoreGlobalMusic();
    }
  }, [loadTier, pauseSignal, restoreGlobalMusic]);

  // Track fullscreen changes cleanly
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Full cleanup on unmount (leaving book or route)
  useEffect(() => {
    return () => {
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
      setBuffering(true);

      // Enable audio explicitly inside user interaction and suspend global music first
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
        setBuffering(false);
      } catch {
        setPlaying(false);
        setBuffering(false);
        restoreGlobalMusic();
      }
    },
    [muted, volume, suspendGlobalMusic, restoreGlobalMusic, updateProgressDom]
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
        setBuffering(false);
      }
    },
    [startPlayback]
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
          el.currentTime = nextTime;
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

  const handleRetry = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setErrorMessage(null);
    setBuffering(true);
    setRetryToken((n) => n + 1);
    videoRef.current?.load();
  }, []);

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const isPortrait = intrinsicSize.height > intrinsicSize.width;
  const shouldMountVideo = loadTier === 'active' || loadTier === 'nearby';
  const preloadMode: 'none' | 'metadata' | 'auto' = hasStartedRef.current
    ? 'auto'
    : loadTier === 'active' || loadTier === 'nearby'
      ? 'metadata'
      : 'none';

  return (
    <figure
      data-no-page-drag="true"
      onClick={stopBubble}
      onPointerDown={stopBubble}
      onTouchStart={stopBubble}
      className="w-full flex flex-col items-center gap-3.5"
    >
      {/* Framed Exhibition Film Plate — centered with generous parchment margins */}
      <div
        ref={playerShellRef}
        className={`relative w-full mx-auto ${
          isPortrait
            ? 'max-w-[248px] sm:max-w-[272px]'
            : 'max-w-full sm:max-w-[430px]'
        } rounded-[10px] p-2 bg-gradient-to-b from-[#3E1321] via-[#290B16] to-[#1A060D] border border-[#C69F59]/75 ${
          playing
            ? 'shadow-[0_12px_28px_-10px_rgba(32,10,18,0.52)]'
            : 'shadow-[0_18px_38px_-14px_rgba(32,10,18,0.62)]'
        }`}
      >
        {/* Subtle inner hairline gold frame */}
        <div
          className="relative w-full overflow-hidden rounded-[6px] border border-[#D9B675]/35 bg-[#0D050A]"
          style={{
            aspectRatio: `${intrinsicSize.width} / ${intrinsicSize.height}`,
          }}
        >
          {/* Real HTML5 Video Element — never mounted during 3D turning previews */}
          {shouldMountVideo && (
            <video
              key={`${src}-${retryToken}`}
              ref={videoRef}
              src={src}
              poster={posterSrc}
              width={intrinsicSize.width}
              height={intrinsicSize.height}
              playsInline
              preload={preloadMode}
              controls={false}
              onClick={(e) => void handleTogglePlay(e)}
              onLoadStart={() => {
                if (hasStartedRef.current) setBuffering(true);
              }}
              onWaiting={() => setBuffering(true)}
              onStalled={() => {
                if (playing) setBuffering(true);
              }}
              onCanPlay={() => setBuffering(false)}
              onLoadedData={() => {
                setBuffering(false);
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
                setBuffering(false);
                setVideoVisible(true);
                setErrorMessage(null);
              }}
              onPause={() => {
                setPlaying(false);
                setBuffering(false);
              }}
              onTimeUpdate={(e) => {
                updateProgressDom(
                  e.currentTarget.currentTime || 0,
                  e.currentTarget.duration || durationRef.current
                );
              }}
              onEnded={() => {
                setPlaying(false);
                setBuffering(false);
                setHasEnded(true);
                updateProgressDom(durationRef.current, durationRef.current);
              }}
              onError={() => {
                setPlaying(false);
                setBuffering(false);
                restoreGlobalMusic();
                setErrorMessage('Could not load the film right now.');
              }}
              className="w-full h-full object-contain bg-[#0D050A] cursor-pointer block"
            />
          )}

          {/* Crisp Real Video Poster Frame (smoothly fades out once video starts playing) */}
          <img
            src={posterSrc}
            alt="Still frame from The First Hello showing Sonakshi and Irfan speaking in the sunlit REVA University atrium corridor"
            width={intrinsicSize.width}
            height={intrinsicSize.height}
            referrerPolicy="no-referrer"
            decoding="async"
            draggable={false}
            className={`pointer-events-none absolute inset-0 w-full h-full object-contain bg-[#0D050A] transition-opacity duration-300 ${
              videoVisible && shouldMountVideo ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Buffering Spinner */}
          {buffering && !errorMessage && loadTier === 'active' && (
            <div
              aria-live="polite"
              aria-label="Loading film"
              className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35"
            >
              <span className="w-12 h-12 rounded-full bg-[#1C0811]/90 border border-[#E6C79C]/70 text-[#E6C79C] flex items-center justify-center shadow-lg">
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              </span>
            </div>
          )}

          {/* Error & Retry Overlay */}
          {errorMessage && loadTier === 'active' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#14070D]/92 p-4 text-center">
              <AlertCircle className="w-6 h-6 text-[#E6C79C]" aria-hidden="true" />
              <p className="text-xs text-[#F5E7D0] leading-snug">{errorMessage}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-[#E6C79C]/55 bg-[#6E2133] hover:bg-[#82283D] text-[#FAF3E6] text-[11px] tracking-[0.14em] uppercase cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {/* Initial Centered Play Overlay (hidden once playback starts; returns if paused before ending or replay) */}
          {!playing && !buffering && !errorMessage && loadTier !== 'turning-preview' && (
            <button
              type="button"
              onClick={(e) => void handleTogglePlay(e)}
              aria-label={hasEnded ? `Replay ${title}` : `Play ${title}`}
              className="group absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-black/52 via-black/22 to-black/14 hover:bg-black/18 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
            >
              <span className="w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-full bg-[#240A13]/88 border border-[#E6C79C]/80 text-[#F5E2BC] flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                {hasEnded ? (
                  <RotateCcw className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Play className="w-6 h-6 ml-0.5 fill-current" aria-hidden="true" />
                )}
              </span>
              {!hasStarted && (
                <span className="px-3 py-1 rounded-sm bg-[#1A070E]/78 border border-[#E6C79C]/35 text-[10px] tracking-[0.22em] uppercase text-[#F5E4C5] whitespace-nowrap">
                  Play Film · With Sound
                </span>
              )}
            </button>
          )}
        </div>

        {/* Integrated Book-Styled Playback Controls — revealed cleanly once playback begins or always accessible after start */}
        {hasStarted && loadTier !== 'turning-preview' && (
          <div
            data-no-page-drag="true"
            className="mt-2 px-2.5 py-2 rounded-[6px] bg-[#16070E]/96 border border-[#E6C79C]/25 space-y-2 text-[#F5E7D0]"
          >
            {/* Row 1: Play/Pause, Scrubber Bar, Timestamps */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={(e) => void handleTogglePlay(e)}
                aria-label={playing ? 'Pause film' : hasEnded ? 'Replay film' : 'Play film'}
                className="min-w-[40px] min-h-[40px] sm:min-w-[36px] sm:min-h-[36px] rounded-md bg-white/8 hover:bg-white/16 text-[#F5E2BC] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
              >
                {playing ? (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                ) : hasEnded ? (
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
                )}
              </button>

              {/* Custom Styled Progress Track + Accessible Range Input */}
              <div className="relative flex-1 min-w-0 flex items-center h-8">
                <div className="pointer-events-none w-full h-1.5 rounded-full bg-[#F5E7D0]/18 overflow-hidden">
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
                  max={durationRef.current || 50}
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
                  aria-label="Seek film timeline"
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
                  aria-label={muted ? 'Unmute film audio' : 'Mute film audio'}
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
                  aria-label="Film volume"
                  className="w-20 sm:w-24 accent-[#E6C79C] h-1.5 cursor-pointer"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {hasEnded && (
                  <button
                    type="button"
                    onClick={(e) => void handleReplay(e)}
                    aria-label="Replay film from beginning"
                    className="min-h-[40px] sm:min-h-[34px] inline-flex items-center gap-1.5 px-2.5 rounded-md bg-[#6E2133] hover:bg-[#82283D] border border-[#E6C79C]/45 text-[#FAF0DE] text-[10px] tracking-[0.14em] uppercase cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Play film in fullscreen'}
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
      </div>

      {/* Completion State OR Compact Editorial Caption Below Player */}
      {hasEnded ? (
        <div
          role="status"
          aria-live="polite"
          className="w-full max-w-[420px] pt-2 pb-1 border-y border-[#9A743B]/35 text-center space-y-2.5"
        >
          <div className="space-y-0.5">
            <p className="font-display text-lg sm:text-xl tracking-[0.12em] text-[#541524] leading-tight">
              THE FIRST HELLO
            </p>
            <p className="font-display italic text-[15px] sm:text-base text-[#6A4837]">
              A memory captured forever.
            </p>
          </div>
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={(e) => void handleReplay(e)}
              className="min-h-[40px] inline-flex items-center gap-2 px-4 py-1.5 rounded-md bg-[#541524] hover:bg-[#6B1C2F] text-[#FAF0DE] text-[11px] tracking-[0.16em] uppercase font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#E4C58A]" aria-hidden="true" />
              <span>Replay</span>
            </button>
          </div>
        </div>
      ) : (
        <figcaption className="w-full max-w-[420px] text-center px-2">
          <p className="font-chronicle-prose italic text-[13.5px] sm:text-[14.5px] leading-[1.6] text-[#5B3A2E]">
            {caption}
          </p>
        </figcaption>
      )}
    </figure>
  );
});
