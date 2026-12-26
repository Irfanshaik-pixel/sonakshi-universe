import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSoundtrack } from '../../context/SoundtrackContext';
import { buildNarrationSentencesFromParagraphs } from './birthdayRegistry';
import type { BirthdayCharacterSpec, LetterParagraphSpec } from './birthdayTypes';

export type NarrationStatus = 'idle' | 'speaking' | 'paused' | 'finished' | 'unsupported';

export interface LetterNarrationController {
  status: NarrationStatus;
  isSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  isMouthMoving: boolean;
  activeSentenceIndex: number | null;
  activeParagraphId: string | null;
  activeExpression: 'soft' | 'smile' | 'emotional' | 'neutral';
  progressPercent: number;
  volume: number;
  noticeText: string | null;
  canNarrate: boolean;
  start: () => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  restart: () => void;
  setVolume: (next: number) => void;
}

function selectWarmVoice(
  voices: SpeechSynthesisVoice[],
  preferredHints: string[]
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const englishVoices = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith('en') ||
      v.lang.toLowerCase().startsWith('ta') ||
      v.lang.toLowerCase().startsWith('hi')
  );
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  for (const hint of preferredHints) {
    const normalizedHint = hint.toLowerCase();
    const match = pool.find(
      (v) =>
        v.name.toLowerCase().includes(normalizedHint) ||
        v.lang.toLowerCase().includes(normalizedHint)
    );
    if (match) return match;
  }

  const indianOrUk = pool.find(
    (v) => v.lang.toLowerCase().includes('en-in') || v.lang.toLowerCase().includes('en-gb')
  );
  return indianOrUk ?? pool[0] ?? null;
}

/**
 * Single global optional voice narration controller for the active birthday character.
 * - Never auto-plays: starts strictly on explicit user click.
 * - Automatically cancels and resets whenever the active character changes so narration can never overlap.
 * - Coordinates with SoundtrackContext to gently pause background music while speaking.
 */
export function useLetterNarration(
  character: BirthdayCharacterSpec | null,
  paragraphs: LetterParagraphSpec[]
): LetterNarrationController {
  const { suspendForEmbeddedMedia, restoreAfterEmbeddedMedia } = useSoundtrack();
  const sentences = useMemo(
    () => buildNarrationSentencesFromParagraphs(paragraphs),
    [paragraphs]
  );

  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [status, setStatus] = useState<NarrationStatus>(isSupported ? 'idle' : 'unsupported');
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
  const [volume, setVolumeState] = useState<number>(0.92);
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [mouthCadenceOn, setMouthCadenceOn] = useState<boolean>(false);

  const sessionIdRef = useRef<number>(0);
  const volumeRef = useRef<number>(0.92);
  const activeIndexRef = useRef<number>(0);
  const suspendedAudioRef = useRef<boolean>(false);
  const pauseTimerRef = useRef<number | null>(null);
  const isPausedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isSupported) return;
    const synth = window.speechSynthesis;
    const loadVoices = () => {
      const list = synth.getVoices();
      if (list.length > 0) setVoices(list);
    };
    loadVoices();
    synth.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      synth.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const clearPendingPauseTimer = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  }, []);

  const releaseSoundtrack = useCallback(() => {
    if (suspendedAudioRef.current) {
      suspendedAudioRef.current = false;
      restoreAfterEmbeddedMedia();
    }
  }, [restoreAfterEmbeddedMedia]);

  const stop = useCallback(() => {
    sessionIdRef.current += 1;
    isPausedRef.current = false;
    clearPendingPauseTimer();
    setMouthCadenceOn(false);
    setActiveSentenceIndex(null);
    setNoticeText(null);
    if (isSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel quirks
      }
      setStatus('idle');
    } else {
      setStatus('unsupported');
    }
    releaseSoundtrack();
  }, [clearPendingPauseTimer, isSupported, releaseSoundtrack]);

  // Hard reset whenever the active character switches — prevents overlapping narration across characters
  const activeCharId = character?.id ?? null;
  useEffect(() => {
    stop();
  }, [activeCharId, stop]);

  const speakSentenceAt = useCallback(
    (index: number, sessionId: number) => {
      if (!character) return;
      if (!isSupported) {
        setStatus('unsupported');
        setNoticeText(
          'Voice reading is unavailable in this browser — you can read the letter at your own pace.'
        );
        return;
      }

      if (sessionId !== sessionIdRef.current || isPausedRef.current) {
        return;
      }

      if (index >= sentences.length) {
        setStatus('finished');
        setMouthCadenceOn(false);
        setActiveSentenceIndex(null);
        releaseSoundtrack();
        return;
      }

      const synth = window.speechSynthesis;
      const item = sentences[index];
      activeIndexRef.current = index;
      setActiveSentenceIndex(index);
      setStatus('speaking');

      // Separate spoken-only pronunciation smoothing so emojis are never read aloud.
      // For bilingual Tamil-English (Tanglish) letters, skip English-only slang/letter-collapse rewrites
      // so Tamil words remain intact for Indian-English browser speech synthesis.
      const emojiStripped = item.text
        .replace(/\p{Extended_Pictographic}|\uFE0F|\u200D|\u{1F3FB}|\u{1F3FC}|\u{1F3FD}|\u{1F3FE}|\u{1F3FF}/gu, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();

      if (!emojiStripped) {
        clearPendingPauseTimer();
        pauseTimerRef.current = window.setTimeout(() => {
          pauseTimerRef.current = null;
          speakSentenceAt(index + 1, sessionId);
        }, 160);
        return;
      }

      const spokenText = character.voicePreferences.skipEnglishSlangNormalization
        ? emojiStripped
        : emojiStripped
            .replace(/\bistgg+\b/gi, 'I swear to god')
            .replace(/\bidkk+\b/gi, "I don't know")
            .replace(/\byouve\b/gi, "you've")
            .replace(/\bcant\b/gi, "can't")
            .replace(/\btodays\b/gi, "today's")
            .replace(/\bb'day\b/gi, 'birthday')
            .replace(/\bcuz\b/gi, 'because')
            .replace(/\bgurl+\b/gi, 'girl')
            .replace(/\bu\b/gi, 'you')
            .replace(/\b(?:he){3,}\b/gi, 'haha')
            .replace(/\b18thh+\b/gi, '18th')
            .replace(/\b10000\b/g, 'ten thousand')
            .replace(/([a-zA-Z])\1{2,}/g, '$1')
            .replace(
              /\b(love|happiest|birthday|baby|girl|proud|you|fact|growing|fast|clumsy|one|always|meeting|bestest|ever|atleast|yapping|handle|me|thank|wifey|seriously|stop|reminds|actually|lose|forever|happy|hello|day|much|better|time|ours|us|being|crazy|annoying|many|more|kids|story|yours|mine|chocolate|eva|chotu|sonakshi|oggy|greatful)\b/gi,
              (m) => m.toLowerCase()
            )
            .replace(/\s{2,}/g, ' ')
            .trim() || emojiStripped;
      const utterance = new SpeechSynthesisUtterance(spokenText);
      const chosenVoice = selectWarmVoice(
        voices.length > 0 ? voices : synth.getVoices(),
        character.voicePreferences.preferredVoiceHints
      );
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = character.voicePreferences.lang;
      }

      utterance.rate = character.voicePreferences.rate;
      utterance.pitch = character.voicePreferences.pitch;
      utterance.volume = volumeRef.current;

      utterance.onstart = () => {
        if (sessionId !== sessionIdRef.current) return;
        setMouthCadenceOn(true);
      };

      utterance.onboundary = () => {
        if (sessionId !== sessionIdRef.current || isPausedRef.current) return;
        setMouthCadenceOn(true);
      };

      utterance.onend = () => {
        if (sessionId !== sessionIdRef.current) return;
        setMouthCadenceOn(false);
        if (isPausedRef.current) return;

        const nextItem = sentences[index + 1];
        const isParagraphBreak = nextItem && nextItem.paragraphId !== item.paragraphId;
        const pauseMs = isParagraphBreak ? 460 : 210;

        clearPendingPauseTimer();
        pauseTimerRef.current = window.setTimeout(() => {
          pauseTimerRef.current = null;
          speakSentenceAt(index + 1, sessionId);
        }, pauseMs);
      };

      utterance.onerror = (event) => {
        if (sessionId !== sessionIdRef.current) return;
        if (event.error === 'interrupted' || event.error === 'canceled') {
          return;
        }
        setMouthCadenceOn(false);
        setStatus('idle');
        setActiveSentenceIndex(null);
        setNoticeText(
          'Your browser could not start voice playback right now — the full letter remains open to read.'
        );
        releaseSoundtrack();
      };

      try {
        synth.speak(utterance);
      } catch {
        setMouthCadenceOn(false);
        setStatus('idle');
        setNoticeText(
          'Voice playback is unavailable right now — the full letter remains open to read.'
        );
        releaseSoundtrack();
      }
    },
    [character, clearPendingPauseTimer, isSupported, releaseSoundtrack, sentences, voices]
  );

  const start = useCallback(() => {
    if (!character || sentences.length === 0) return;
    if (!isSupported) {
      setStatus('unsupported');
      setNoticeText(
        'Voice reading is not supported in this browser — the letter is ready to read below.'
      );
      return;
    }

    sessionIdRef.current += 1;
    const nextSession = sessionIdRef.current;
    isPausedRef.current = false;
    clearPendingPauseTimer();
    setNoticeText(null);

    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore cancel quirks
    }

    if (!suspendedAudioRef.current) {
      suspendedAudioRef.current = true;
      suspendForEmbeddedMedia();
    }

    activeIndexRef.current = 0;
    speakSentenceAt(0, nextSession);
  }, [character, clearPendingPauseTimer, isSupported, sentences.length, speakSentenceAt, suspendForEmbeddedMedia]);

  const pause = useCallback(() => {
    if (!isSupported || status !== 'speaking') return;
    isPausedRef.current = true;
    clearPendingPauseTimer();
    setMouthCadenceOn(false);
    setStatus('paused');
    sessionIdRef.current += 1;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser errors
    }
    releaseSoundtrack();
  }, [clearPendingPauseTimer, isSupported, releaseSoundtrack, status]);

  const resume = useCallback(() => {
    if (!isSupported || status !== 'paused' || !character) return;
    isPausedRef.current = false;
    sessionIdRef.current += 1;
    const nextSession = sessionIdRef.current;
    if (!suspendedAudioRef.current) {
      suspendedAudioRef.current = true;
      suspendForEmbeddedMedia();
    }
    speakSentenceAt(activeIndexRef.current, nextSession);
  }, [character, isSupported, speakSentenceAt, status, suspendForEmbeddedMedia]);

  const restart = useCallback(() => {
    start();
  }, [start]);

  const setVolume = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(1, next));
    volumeRef.current = clamped;
    setVolumeState(clamped);
  }, []);

  useEffect(() => {
    return () => {
      sessionIdRef.current += 1;
      clearPendingPauseTimer();
      if (isSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore unmount cancel error
        }
      }
      if (suspendedAudioRef.current) {
        suspendedAudioRef.current = false;
        restoreAfterEmbeddedMedia();
      }
    };
  }, [clearPendingPauseTimer, isSupported, restoreAfterEmbeddedMedia]);

  const activeSentence =
    activeSentenceIndex !== null ? sentences[activeSentenceIndex] ?? null : null;

  const progressPercent =
    status === 'finished'
      ? 100
      : activeSentenceIndex !== null && sentences.length > 0
      ? Math.round(((activeSentenceIndex + 1) / sentences.length) * 100)
      : 0;

  return {
    status,
    isSupported,
    isSpeaking: status === 'speaking',
    isPaused: status === 'paused',
    isMouthMoving: status === 'speaking' && mouthCadenceOn,
    activeSentenceIndex,
    activeParagraphId: activeSentence?.paragraphId ?? null,
    activeExpression: activeSentence?.expression ?? 'soft',
    progressPercent,
    volume,
    noticeText,
    canNarrate: isSupported && sentences.length > 0,
    start,
    pause,
    resume,
    stop,
    restart,
    setVolume,
  };
}
