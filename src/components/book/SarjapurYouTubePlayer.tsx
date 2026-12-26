import { useCallback, useEffect, useRef, useState } from 'react';
import { useSoundtrack } from '../../context/SoundtrackContext';
import type { VideoLoadTier } from '../chronicle/ChronicleVideoPlate';

interface SarjapurYouTubePlayerProps {
  videoId: string;
  title: string;
  loadTier: VideoLoadTier;
  pauseSignal: number;
  onPlaybackActiveChange?: (playing: boolean) => void;
}

const YOUTUBE_EMBED_ORIGIN_ALLOWLIST = new Set([
  'https://www.youtube-nocookie.com',
  'https://www.youtube.com',
]);

/**
 * Framed, responsive 16:9 landscape YouTube embed player for Chapter VII
 * ("The Night We Took the Long Way"). Uses privacy-enhanced youtube-nocookie.com,
 * lazy loading, zero autoplay, native YouTube controls & fullscreen, inline mobile
 * playback, page-drag shielding, and smooth soundtrack suspension/restoration.
 */
export function SarjapurYouTubePlayer({
  videoId,
  title,
  loadTier,
  pauseSignal,
  onPlaybackActiveChange,
}: SarjapurYouTubePlayerProps) {
  const { suspendForEmbeddedMedia, restoreAfterEmbeddedMedia } = useSoundtrack();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const suspendedByThisPlayerRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const shouldMountIframe = loadTier === 'active' || loadTier === 'nearby';
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1&enablejsapi=1`;
  const posterUrl = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;

  const markPlaying = useCallback(() => {
    setIsPlaying(true);
    onPlaybackActiveChange?.(true);
    if (!suspendedByThisPlayerRef.current) {
      suspendedByThisPlayerRef.current = true;
      suspendForEmbeddedMedia();
    }
  }, [onPlaybackActiveChange, suspendForEmbeddedMedia]);

  const markStopped = useCallback(() => {
    setIsPlaying(false);
    onPlaybackActiveChange?.(false);
    if (suspendedByThisPlayerRef.current) {
      suspendedByThisPlayerRef.current = false;
      restoreAfterEmbeddedMedia();
    }
  }, [onPlaybackActiveChange, restoreAfterEmbeddedMedia]);

  const sendYouTubeCommand = useCallback((func: 'pauseVideo' | 'stopVideo') => {
    const targetWindow = iframeRef.current?.contentWindow;
    if (!targetWindow) return;
    try {
      targetWindow.postMessage(
        JSON.stringify({ event: 'command', func, args: '' }),
        '*'
      );
    } catch {
      // Ignore cross-origin postMessage restrictions
    }
  }, []);

  // Register YouTube iframe listener once loaded so state transitions sync cleanly
  const handleIframeLoad = useCallback(() => {
    const targetWindow = iframeRef.current?.contentWindow;
    if (!targetWindow) return;
    try {
      targetWindow.postMessage(
        JSON.stringify({ event: 'listening', id: `sarjapur-yt-${videoId}` }),
        '*'
      );
    } catch {
      // Ignore cross-origin errors
    }
  }, [videoId]);

  // Listen for YouTube player state events (1 = playing, 2 = paused, 0 = ended)
  useEffect(() => {
    if (!shouldMountIframe) return;

    const handleMessage = (event: MessageEvent) => {
      if (!YOUTUBE_EMBED_ORIGIN_ALLOWLIST.has(event.origin)) return;
      if (iframeRef.current && event.source !== iframeRef.current.contentWindow) return;

      let payload: unknown = event.data;
      if (typeof payload === 'string') {
        try {
          payload = JSON.parse(payload);
        } catch {
          return;
        }
      }
      if (!payload || typeof payload !== 'object') return;
      const msg = payload as {
        event?: string;
        info?: number | { playerState?: number };
      };

      let playerState: number | undefined;
      if (msg.event === 'onStateChange' && typeof msg.info === 'number') {
        playerState = msg.info;
      } else if (
        msg.event === 'infoDelivery' &&
        msg.info &&
        typeof msg.info === 'object' &&
        typeof msg.info.playerState === 'number'
      ) {
        playerState = msg.info.playerState;
      }

      if (playerState === 1) {
        markPlaying();
      } else if (playerState === 0 || playerState === 2) {
        markStopped();
      }
    };

    // Secondary fallback: if user clicks directly inside the YouTube iframe,
    // suspend ambient site soundtrack right away so audio never overlaps
    const handleWindowBlur = () => {
      if (
        loadTier === 'active' &&
        iframeRef.current &&
        document.activeElement === iframeRef.current
      ) {
        markPlaying();
      }
    };

    window.addEventListener('message', handleMessage);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      window.removeEventListener('message', handleMessage);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [loadTier, markPlaying, markStopped, shouldMountIframe]);

  // Pause & restore ambient soundtrack whenever reader turns pages or leaves Chapter VII
  useEffect(() => {
    if (loadTier !== 'active') {
      sendYouTubeCommand('pauseVideo');
      markStopped();
    }
  }, [loadTier, markStopped, sendYouTubeCommand]);

  useEffect(() => {
    if (pauseSignal > 0) {
      sendYouTubeCommand('pauseVideo');
      markStopped();
    }
  }, [pauseSignal, markStopped, sendYouTubeCommand]);

  // Clean unmount guarantee
  useEffect(() => {
    return () => {
      if (suspendedByThisPlayerRef.current) {
        suspendedByThisPlayerRef.current = false;
        restoreAfterEmbeddedMedia();
      }
      onPlaybackActiveChange?.(false);
    };
  }, [onPlaybackActiveChange, restoreAfterEmbeddedMedia]);

  return (
    <div
      data-no-page-drag="true"
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-[424px] mx-auto"
    >
      {/* Rainy-Night Charcoal & Antique Gold Framed 16:9 Cinema Plate */}
      <div
        className={`relative rounded-[10px] p-[5px] bg-gradient-to-b from-[#231E29] via-[#1C1620] to-[#141018] border transition-all duration-500 ${
          isPlaying
            ? 'border-[#DFB46B]/85 shadow-[0_16px_38px_-12px_rgba(24,14,18,0.82),0_0_24px_-6px_rgba(216,155,82,0.34)]'
            : 'border-[#B88B49]/65 shadow-[0_14px_30px_-14px_rgba(24,14,18,0.72)]'
        }`}
      >
        <div className="relative w-full aspect-video rounded-[6px] overflow-hidden bg-[#0E0C12] ring-1 ring-[#D8A960]/25">
          {shouldMountIframe ? (
            <iframe
              ref={iframeRef}
              src={embedUrl}
              title={title}
              loading="lazy"
              onLoad={handleIframeLoad}
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 w-full h-full border-0 block"
            />
          ) : (
            /* Lightweight 16:9 preview plate during 3D page-turn animation */
            <div className="relative w-full h-full bg-[#121017] flex items-center justify-center">
              <img
                src={posterUrl}
                alt={title}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="w-full h-full object-contain block opacity-85"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#120E16]/70 via-transparent to-[#120E16]/35"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
