import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Compass,
  Eye,
  EyeOff,
  Hand,
  Heart,
  PauseCircle,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { usePetWorld } from '../../context/PetWorldContext';
import { useSoundtrack } from '../../context/SoundtrackContext';
import type { PetDialogueFrequency, PetPresenceMode } from './petTypes';

const PRESENCE_OPTIONS: Array<{ value: PetPresenceMode; label: string }> = [
  { value: 'dynamic', label: 'Natural' },
  { value: 'both', label: 'Both' },
  { value: 'zara', label: 'Zara' },
  { value: 'ash', label: 'Ash' },
];

const FREQUENCY_OPTIONS: Array<{ value: PetDialogueFrequency; label: string }> = [
  { value: 'quiet', label: 'Quiet' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'chatty', label: 'Chatty' },
];

/**
 * Compact, keyboard-accessible companion controls for Zara & Ash.
 * Styled to harmonize quietly with the plum-and-champagne editorial universe.
 */
export function PetAccessibilityControls() {
  const {
    pets,
    moods,
    preferences,
    effectiveReducedMotion,
    setEnabled,
    setSoundEnabled,
    setReducedAnimation,
    setPresenceMode,
    setDragEnabled,
    setDialogueFrequency,
    setContextualReactionsEnabled,
    triggerMoment,
  } = usePetWorld();
  const { isPlaying: soundtrackPlaying } = useSoundtrack();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const presentNames = [
    pets.zara.present ? 'Zara' : null,
    pets.ash.present ? 'Ash' : null,
  ].filter(Boolean);

  return (
    <div
      ref={containerRef}
      data-pet-control="true"
      data-pet-layer="true"
      className="fixed bottom-4 left-4 sm:bottom-5 sm:left-5 z-50 pointer-events-auto flex flex-col items-start gap-2"
    >
      <AnimatePresence>
        {open && (
          <motion.div
            initial={effectiveReducedMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={effectiveReducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Zara and Ash companion settings"
            className="w-[292px] max-h-[82vh] overflow-y-auto rounded-2xl border border-[#E6C79C]/35 bg-[#160A20]/96 backdrop-blur-lg p-4 shadow-[0_18px_48px_rgba(6,2,12,0.84)] space-y-3.5 text-[#F7F1EB]"
          >
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-white/10">
              <div className="min-w-0">
                <p className="font-display text-xl text-[#FAF0DE] leading-tight">Zara &amp; Ash</p>
                <p className="text-[11.5px] text-[#C4B7CE]">
                  {!preferences.enabled
                    ? 'Hidden for now'
                    : presentNames.length === 2
                      ? 'Both keeping you company'
                      : presentNames.length === 1
                        ? `${presentNames[0]} is exploring`
                        : 'Resting off-page'}
                </p>
                {preferences.enabled && (
                  <p className="text-[10.5px] text-[#E6C79C]/85 italic mt-0.5">
                    Zara: {moods.zara.currentMood.replace(/_/g, ' ')} · Ash:{' '}
                    {moods.ash.currentMood.replace(/_/g, ' ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close companion settings"
                className="w-8 h-8 rounded-full border border-white/12 text-[#C4B7CE] hover:text-[#FAF0DE] hover:border-[#E6C79C]/45 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Primary Visibility Toggle */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#E6DFEA]">Show cats</span>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.enabled}
                onClick={() => setEnabled(!preferences.enabled)}
                className={`min-h-[34px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  preferences.enabled
                    ? 'border-[#E6C79C]/55 bg-[#2A143A] text-[#E6C79C]'
                    : 'border-white/14 bg-[#1C0E28] text-[#C4B7CE]'
                }`}
              >
                {preferences.enabled ? (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Shown</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hidden</span>
                  </>
                )}
              </button>
            </div>

            {/* Presence Mode Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs text-[#C4B7CE]">Who visits</span>
              <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#1F102C] border border-white/10">
                {PRESENCE_OPTIONS.map((opt) => {
                  const active = preferences.presenceMode === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setPresenceMode(opt.value)}
                      className={`min-h-[30px] px-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#E6C79C] text-[#1A0D24]'
                          : 'text-[#C4B7CE] hover:text-[#FAF0DE]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sound Toggle */}
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#E6DFEA]">Cat sounds</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.soundEnabled}
                  onClick={() => setSoundEnabled(!preferences.soundEnabled)}
                  className={`min-h-[34px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                    preferences.soundEnabled
                      ? 'border-[#E6C79C]/55 bg-[#2A143A] text-[#E6C79C]'
                      : 'border-white/14 bg-[#1C0E28] text-[#C4B7CE]'
                  }`}
                >
                  {preferences.soundEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>On</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Muted</span>
                    </>
                  )}
                </button>
              </div>
              {preferences.soundEnabled && soundtrackPlaying && (
                <p className="text-[10.5px] text-[#C4B7CE]/80 leading-snug">
                  Cat sounds pause quietly while background music or videos play.
                </p>
              )}
            </div>

            {/* Reduced Animation Toggle */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#E6DFEA]">Gentle motion</span>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.reducedAnimation}
                onClick={() => setReducedAnimation(!preferences.reducedAnimation)}
                className={`min-h-[34px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  preferences.reducedAnimation
                    ? 'border-[#E6C79C]/55 bg-[#2A143A] text-[#E6C79C]'
                    : 'border-white/14 bg-[#1C0E28] text-[#C4B7CE]'
                }`}
              >
                <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{preferences.reducedAnimation ? 'Calm' : 'Lively'}</span>
              </button>
            </div>

            {/* Gentle Drag Toggle */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#E6DFEA]">Pick up &amp; move</span>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.dragEnabled}
                onClick={() => setDragEnabled(!preferences.dragEnabled)}
                className={`min-h-[34px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  preferences.dragEnabled
                    ? 'border-[#E6C79C]/55 bg-[#2A143A] text-[#E6C79C]'
                    : 'border-white/14 bg-[#1C0E28] text-[#C4B7CE]'
                }`}
              >
                <Hand className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{preferences.dragEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>

            {/* Dialogue Frequency Selector */}
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <span className="block text-xs text-[#C4B7CE]">Chatter pace</span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#1F102C] border border-white/10">
                {FREQUENCY_OPTIONS.map((opt) => {
                  const active = preferences.dialogueFrequency === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDialogueFrequency(opt.value)}
                      className={`min-h-[30px] px-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#E6C79C] text-[#1A0D24]'
                          : 'text-[#C4B7CE] hover:text-[#FAF0DE]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contextual Reactions Toggle */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-[#E6DFEA]">Page awareness</span>
              <button
                type="button"
                role="switch"
                aria-checked={preferences.contextualReactionsEnabled}
                onClick={() =>
                  setContextualReactionsEnabled(!preferences.contextualReactionsEnabled)
                }
                className={`min-h-[34px] px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  preferences.contextualReactionsEnabled
                    ? 'border-[#E6C79C]/55 bg-[#2A143A] text-[#E6C79C]'
                    : 'border-white/14 bg-[#1C0E28] text-[#C4B7CE]'
                }`}
              >
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{preferences.contextualReactionsEnabled ? 'On' : 'Off'}</span>
              </button>
            </div>

            {/* Playful Two-Cat Moments (also run autonomously!) */}
            <div className="pt-2.5 border-t border-white/10 space-y-2">
              <span className="block text-[11px] text-[#C4B7CE]">Watch a moment together</span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerMoment('playful_chase');
                    setOpen(false);
                  }}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#261236] hover:bg-[#321947] border border-[#E6C79C]/28 text-[#FAF0DE] text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Wind className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                  <span>Chase</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerMoment('play_wrestle');
                    setOpen(false);
                  }}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#261236] hover:bg-[#321947] border border-[#E6C79C]/28 text-[#FAF0DE] text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                  <span>Wrestle</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerMoment('cuddle_together');
                    setOpen(false);
                  }}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#261236] hover:bg-[#321947] border border-[#E6C79C]/28 text-[#FAF0DE] text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Heart className="w-3.5 h-3.5 text-[#F2A3B3]" aria-hidden="true" />
                  <span>Cuddle</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerMoment('pounce_ambush');
                    setOpen(false);
                  }}
                  className="min-h-[34px] px-2.5 rounded-lg bg-[#E6C79C]/16 hover:bg-[#E6C79C]/24 border border-[#E6C79C]/40 text-[#FAF0DE] text-[11.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                  <span>Pounce</span>
                </button>
              </div>
            </div>

            {/* Clear Local & Session-Only Privacy Explanation */}
            <div className="pt-2.5 border-t border-white/10 flex items-start gap-2 text-[10.5px] text-[#C4B7CE]/80 leading-relaxed">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E6C79C]/80 shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                Zara &amp; Ash notice open pages locally in this session only. Nothing is uploaded,
                and camera, microphone, or form inputs are never accessed.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Editorial Paw-Print Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={
          preferences.enabled
            ? 'Open Zara and Ash companion controls'
            : 'Zara and Ash are hidden. Open companion controls'
        }
        title="Zara & Ash"
        className={`min-h-[42px] px-3 py-1.5 rounded-full backdrop-blur-md border inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E6C79C] focus-visible:outline-offset-2 ${
          preferences.enabled
            ? 'bg-[#190C24]/86 border-[#E6C79C]/40 text-[#FAF0DE] hover:border-[#E6C79C]/65 shadow-[0_8px_24px_rgba(8,3,14,0.58)]'
            : 'bg-[#150A1F]/76 border-[#E6C79C]/20 text-[#C4B7CE] hover:text-[#FAF0DE] shadow-[0_6px_18px_rgba(8,3,14,0.45)]'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 text-[#E6C79C] shrink-0"
          fill="currentColor"
          aria-hidden="true"
        >
          <ellipse cx="12" cy="15.2" rx="4.4" ry="3.4" />
          <circle cx="7.2" cy="10.2" r="1.8" />
          <circle cx="10.4" cy="8.1" r="1.9" />
          <circle cx="13.8" cy="8.1" r="1.9" />
          <circle cx="16.9" cy="10.2" r="1.8" />
        </svg>
        <span className="hidden sm:inline text-xs font-medium tracking-[0.04em]">
          {preferences.enabled ? 'Zara & Ash' : 'Cats hidden'}
        </span>
      </button>
    </div>
  );
}
