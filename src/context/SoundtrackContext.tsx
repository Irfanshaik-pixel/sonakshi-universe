import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export const SOUNDTRACK_SRC =
  '/assets/aistudio/yeh-fitoor-mera-slowed-reverb_mnwg2bcV_9ae32dd8.mp3';

export const SOUNDTRACK_TITLE = 'Ye Fitoor Mera';
export const SOUNDTRACK_SUBTITLE = 'Slowed & Reverb';

const STORAGE_KEY = 'universe_soundtrack_pref_v1';
const VOLUME_STORAGE_KEY = 'universe_soundtrack_vol_v1';
const DEFAULT_VOLUME = 0.65;
const ENTRANCE_FADE_IN_MS = 2600;
const RESUME_FADE_IN_MS = 1600;
const PAUSE_FADE_OUT_MS = 280;

export type SoundtrackPreference = 'playing' | 'paused' | null;

interface SoundtrackContextValue {
  isPlaying: boolean;
  preference: SoundtrackPreference;
  autoplayBlocked: boolean;
  suspendedByMedia: boolean;
  volume: number;
  trackTitle: string;
  trackSubtitle: string;
  setVolume: (nextVolume: number) => void;
  startOnEntrance: () => void;
  enterLockScreen: () => void;
  exitLockScreen: () => void;
  togglePlayback: () => void;
  suspendForEmbeddedMedia: () => void;
  restoreAfterEmbeddedMedia: () => void;
}

const SoundtrackContext = createContext<SoundtrackContextValue | undefined>(undefined);

function writeStoredPreference(pref: 'playing' | 'paused'): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // Ignore storage access errors
  }
}

function readStoredVolume(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw !== null) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_VOLUME;
}

function writeStoredVolume(vol: number): void {
  try {
    window.localStorage.setItem(VOLUME_STORAGE_KEY, String(Math.round(vol * 100) / 100));
  } catch {
    // Ignore storage access errors
  }
}

function safeSetVolume(audio: HTMLAudioElement, value: number): void {
  const clamped = Math.max(0, Math.min(1, value));
  try {
    audio.volume = clamped;
  } catch {
    // iOS Safari treats HTMLMediaElement.volume as read-only in some environments
  }
}

export function SoundtrackProvider({ children }: { children: ReactNode }) {
  // Always start with music enabled when the website opens, even if the user paused or muted it earlier.
  const initialVolume = useMemo(() => {
    const stored = readStoredVolume();
    return stored > 0.02 ? stored : DEFAULT_VOLUME;
  }, []);

  const [isPlaying, setIsPlaying] = useState(false);
  const [preference, setPreference] = useState<SoundtrackPreference>('playing');
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [suspendedByMedia, setSuspendedByMedia] = useState(false);
  const [volume, setVolumeState] = useState<number>(initialVolume);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioAbortRef = useRef<AbortController | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const isFadingOutRef = useRef(false);
  const playAttemptInFlightRef = useRef(false);
  const lockScreenActiveRef = useRef(false);
  const preferenceRef = useRef<SoundtrackPreference>('playing');
  const suspendedByMediaRef = useRef(false);
  const targetVolumeRef = useRef<number>(initialVolume);
  const lastAudibleVolumeRef = useRef<number>(initialVolume);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
    isFadingOutRef.current = false;
  }, []);

  const getOrCreateAudio = useCallback((): HTMLAudioElement => {
    if (audioRef.current) {
      return audioRef.current;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const audio = new Audio(SOUNDTRACK_SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.setAttribute('playsinline', 'true');
    audio.setAttribute('webkit-playsinline', 'true');
    safeSetVolume(audio, 0);

    audio.addEventListener(
      'play',
      () => {
        if (!isFadingOutRef.current) {
          setIsPlaying(true);
          setAutoplayBlocked(false);
        }
      },
      { signal }
    );

    audio.addEventListener(
      'pause',
      () => {
        playAttemptInFlightRef.current = false;
        setIsPlaying(false);
      },
      { signal }
    );

    // Defensive continuous loop fallback for browsers with loop quirks
    audio.addEventListener(
      'ended',
      () => {
        playAttemptInFlightRef.current = false;
        if (preferenceRef.current !== 'paused' && !suspendedByMediaRef.current) {
          audio.currentTime = 0;
          const retry = audio.play();
          if (retry && typeof retry.catch === 'function') {
            retry.catch(() => {
              setAutoplayBlocked(true);
              setIsPlaying(false);
            });
          }
        }
      },
      { signal }
    );

    audio.addEventListener(
      'error',
      () => {
        playAttemptInFlightRef.current = false;
        setIsPlaying(false);
      },
      { signal }
    );

    audioAbortRef.current = controller;
    audioRef.current = audio;
    return audio;
  }, []);

  const fadeVolume = useCallback(
    (
      audio: HTMLAudioElement,
      from: number,
      to: number,
      durationMs: number,
      onComplete?: () => void
    ) => {
      cancelFade();

      if (durationMs <= 0) {
        safeSetVolume(audio, to);
        onComplete?.();
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        // Smooth ease-out cubic curve for gentle atmospheric swell
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = from + (to - from) * eased;
        safeSetVolume(audio, current);

        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onComplete?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const setVolume = useCallback(
    (nextVolume: number) => {
      const clamped = Math.max(0, Math.min(1, nextVolume));
      targetVolumeRef.current = clamped;
      if (clamped > 0.02) {
        lastAudibleVolumeRef.current = clamped;
      }
      setVolumeState(clamped);
      writeStoredVolume(clamped);

      const audio = audioRef.current;
      if (audio) {
        audio.muted = clamped <= 0;
        if (!audio.paused && !isFadingOutRef.current) {
          cancelFade();
          safeSetVolume(audio, clamped);
        }
      }
    },
    [cancelFade]
  );

  const ensureAudibleVolume = useCallback((audio: HTMLAudioElement) => {
    audio.muted = false;
    if (targetVolumeRef.current <= 0.02) {
      const restored =
        lastAudibleVolumeRef.current > 0.02 ? lastAudibleVolumeRef.current : DEFAULT_VOLUME;
      targetVolumeRef.current = restored;
      setVolumeState(restored);
      writeStoredVolume(restored);
    }
  }, []);

  const playWithFade = useCallback(
    (fadeDurationMs: number, persistAsPlaying: boolean, fromUserGesture = false) => {
      const audio = getOrCreateAudio();
      cancelFade();

      if (persistAsPlaying) {
        preferenceRef.current = 'playing';
        setPreference('playing');
        writeStoredPreference('playing');
      }

      const targetVol = targetVolumeRef.current;

      // Already playing smoothly — do not restart or interrupt playback
      if (!audio.paused && !audio.ended) {
        playAttemptInFlightRef.current = false;
        setIsPlaying(true);
        setAutoplayBlocked(false);
        const currentVol = typeof audio.volume === 'number' ? audio.volume : 0;
        if (Math.abs(currentVol - targetVol) > 0.02) {
          fadeVolume(audio, currentVol, targetVol, Math.min(fadeDurationMs, 1400));
        }
        return;
      }

      // Prevent overlapping non-gesture play() calls, but NEVER skip a real user gesture
      // (a user gesture must synchronously call audio.play() to unlock browser autoplay).
      if (playAttemptInFlightRef.current && !fromUserGesture) {
        return;
      }

      // Start from silence for a smooth fade-in (synchronous play() preserves mobile user gesture)
      audio.muted = false;
      safeSetVolume(audio, 0);
      playAttemptInFlightRef.current = true;

      let playPromise: Promise<void> | undefined;
      try {
        playPromise = audio.play();
      } catch {
        playAttemptInFlightRef.current = false;
        setAutoplayBlocked(true);
        setIsPlaying(false);
        return;
      }

      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            playAttemptInFlightRef.current = false;
            if (preferenceRef.current === 'paused' || isFadingOutRef.current) {
              audio.pause();
              setIsPlaying(false);
              return;
            }
            writeStoredPreference('playing');
            setIsPlaying(true);
            setAutoplayBlocked(false);
            fadeVolume(audio, 0, targetVolumeRef.current, fadeDurationMs);
          })
          .catch(() => {
            playAttemptInFlightRef.current = false;
            if (preferenceRef.current !== 'paused' && !isFadingOutRef.current) {
              setAutoplayBlocked(true);
            }
            setIsPlaying(false);
          });
      } else {
        playAttemptInFlightRef.current = false;
        writeStoredPreference('playing');
        setIsPlaying(true);
        setAutoplayBlocked(false);
        fadeVolume(audio, 0, targetVol, fadeDurationMs);
      }
    },
    [cancelFade, fadeVolume, getOrCreateAudio]
  );

  const pauseWithFade = useCallback(() => {
    const audio = audioRef.current;
    playAttemptInFlightRef.current = false;
    suspendedByMediaRef.current = false;
    setSuspendedByMedia(false);
    preferenceRef.current = 'paused';
    setPreference('paused');
    setAutoplayBlocked(false);
    setIsPlaying(false);
    writeStoredPreference('paused');

    if (!audio || audio.paused) {
      cancelFade();
      return;
    }

    const startVol = typeof audio.volume === 'number' ? audio.volume : targetVolumeRef.current;
    isFadingOutRef.current = true;
    fadeVolume(audio, startVol, 0, PAUSE_FADE_OUT_MS, () => {
      isFadingOutRef.current = false;
      audio.pause();
    });
  }, [cancelFade, fadeVolume]);

  const suspendForEmbeddedMedia = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused || isFadingOutRef.current || preferenceRef.current === 'paused') {
      return;
    }
    suspendedByMediaRef.current = true;
    setSuspendedByMedia(true);
    const startVol = typeof audio.volume === 'number' ? audio.volume : targetVolumeRef.current;
    isFadingOutRef.current = true;
    fadeVolume(audio, startVol, 0, 220, () => {
      isFadingOutRef.current = false;
      audio.pause();
      setIsPlaying(false);
    });
  }, [fadeVolume]);

  const restoreAfterEmbeddedMedia = useCallback(() => {
    if (!suspendedByMediaRef.current) {
      return;
    }
    suspendedByMediaRef.current = false;
    setSuspendedByMedia(false);
    if (preferenceRef.current === 'paused') {
      return;
    }
    playWithFade(850, false);
  }, [playWithFade]);

  const enterLockScreen = useCallback(() => {
    lockScreenActiveRef.current = true;
    suspendedByMediaRef.current = false;
    setSuspendedByMedia(false);
    preferenceRef.current = 'playing';
    setPreference('playing');
    writeStoredPreference('playing');

    const audio = getOrCreateAudio();
    ensureAudibleVolume(audio);

    // If already playing smoothly (not fading out), keep the single instance running
    if (!audio.paused && !audio.ended && !isFadingOutRef.current) {
      setIsPlaying(true);
      setAutoplayBlocked(false);
      const currentVol = typeof audio.volume === 'number' ? audio.volume : 0;
      if (Math.abs(currentVol - targetVolumeRef.current) > 0.02) {
        fadeVolume(audio, currentVol, targetVolumeRef.current, 900);
      }
      return;
    }

    playWithFade(ENTRANCE_FADE_IN_MS, true, false);
  }, [ensureAudibleVolume, fadeVolume, getOrCreateAudio, playWithFade]);

  const exitLockScreen = useCallback(() => {
    lockScreenActiveRef.current = false;
  }, []);

  const startOnEntrance = useCallback(() => {
    suspendedByMediaRef.current = false;
    setSuspendedByMedia(false);
    const audio = getOrCreateAudio();
    ensureAudibleVolume(audio);
    playWithFade(ENTRANCE_FADE_IN_MS, true, true);
  }, [ensureAudibleVolume, getOrCreateAudio, playWithFade]);

  const togglePlayback = useCallback(() => {
    suspendedByMediaRef.current = false;
    setSuspendedByMedia(false);
    const audio = audioRef.current;
    const currentlyActive = Boolean(
      isPlaying || (audio && !audio.paused && !isFadingOutRef.current)
    );

    if (currentlyActive) {
      pauseWithFade();
    } else {
      const targetAudio = getOrCreateAudio();
      ensureAudibleVolume(targetAudio);
      const duration = targetAudio.currentTime > 0.25 ? RESUME_FADE_IN_MS : ENTRANCE_FADE_IN_MS;
      playWithFade(duration, true, true);
    }
  }, [ensureAudibleVolume, getOrCreateAudio, isPlaying, pauseWithFade, playWithFade]);

  // Automatically start playback as soon as the website opens
  useEffect(() => {
    writeStoredPreference('playing');
    const audio = getOrCreateAudio();
    ensureAudibleVolume(audio);
    if (!audio.paused) {
      return;
    }

    playWithFade(ENTRANCE_FADE_IN_MS, true, false);
  }, [ensureAudibleVolume, getOrCreateAudio, playWithFade]);

  // Unlock seamlessly on the very first user gesture whenever music should be playing
  // but hasn't started yet (e.g. browser autoplay policy or while still buffering).
  useEffect(() => {
    if (isPlaying || preference === 'paused' || suspendedByMedia) {
      return;
    }

    const handleFirstGesture = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-soundtrack-control="true"]')) {
        return;
      }
      if (preferenceRef.current === 'paused' || suspendedByMediaRef.current) {
        return;
      }
      const audio = getOrCreateAudio();
      if (!audio.paused && !audio.ended) {
        return;
      }
      ensureAudibleVolume(audio);
      playWithFade(ENTRANCE_FADE_IN_MS, true, true);
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true, capture: true });
    window.addEventListener('touchstart', handleFirstGesture, { passive: true, capture: true });
    window.addEventListener('touchend', handleFirstGesture, { passive: true, capture: true });
    window.addEventListener('mousedown', handleFirstGesture, { passive: true, capture: true });
    window.addEventListener('click', handleFirstGesture, { passive: true, capture: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true, capture: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture, { capture: true });
      window.removeEventListener('touchstart', handleFirstGesture, { capture: true });
      window.removeEventListener('touchend', handleFirstGesture, { capture: true });
      window.removeEventListener('mousedown', handleFirstGesture, { capture: true });
      window.removeEventListener('click', handleFirstGesture, { capture: true });
      window.removeEventListener('keydown', handleFirstGesture, { capture: true });
    };
  }, [ensureAudibleVolume, getOrCreateAudio, isPlaying, preference, playWithFade, suspendedByMedia]);

  // Cleanup only on full application unmount
  useEffect(() => {
    return () => {
      cancelFade();
      audioAbortRef.current?.abort();
      audioAbortRef.current = null;
      playAttemptInFlightRef.current = false;
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, [cancelFade]);

  const value = useMemo<SoundtrackContextValue>(
    () => ({
      isPlaying,
      preference,
      autoplayBlocked,
      suspendedByMedia,
      volume,
      trackTitle: SOUNDTRACK_TITLE,
      trackSubtitle: SOUNDTRACK_SUBTITLE,
      setVolume,
      startOnEntrance,
      enterLockScreen,
      exitLockScreen,
      togglePlayback,
      suspendForEmbeddedMedia,
      restoreAfterEmbeddedMedia,
    }),
    [
      autoplayBlocked,
      enterLockScreen,
      exitLockScreen,
      isPlaying,
      preference,
      restoreAfterEmbeddedMedia,
      setVolume,
      startOnEntrance,
      suspendForEmbeddedMedia,
      suspendedByMedia,
      togglePlayback,
      volume,
    ]
  );

  return (
    <SoundtrackContext.Provider value={value}>
      {children}
    </SoundtrackContext.Provider>
  );
}

export function useSoundtrack(): SoundtrackContextValue {
  const context = useContext(SoundtrackContext);
  if (!context) {
    throw new Error('useSoundtrack must be used inside SoundtrackProvider');
  }
  return context;
}
