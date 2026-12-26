import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, ChevronUp, Film, Pause, Play, Volume1, Volume2, VolumeX } from 'lucide-react';
import { useSoundtrack } from '../../context/SoundtrackContext';

interface FloatingSoundtrackControlProps {
  /** When true, mobile (< sm) uses the docked control inside UniverseTopBar to prevent overlapping book/page footers */
  dockedInMobileHeader?: boolean;
}

export function FloatingSoundtrackControl({
  dockedInMobileHeader = false,
}: FloatingSoundtrackControlProps) {
  const {
    isPlaying,
    autoplayBlocked,
    suspendedByMedia,
    volume,
    trackTitle,
    trackSubtitle,
    setVolume,
    togglePlayback,
  } = useSoundtrack();
  const reducedMotion = Boolean(useReducedMotion());
  const [expanded, setExpanded] = useState(false);
  const lastNonZeroVolumeRef = useRef(volume > 0.05 ? volume : 0.65);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (volume > 0.05) {
      lastNonZeroVolumeRef.current = volume;
    }
  }, [volume]);

  // Close expanded mini drawer on outside click or Escape
  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [expanded]);

  const statusLabel = suspendedByMedia
    ? 'Paused for film'
    : isPlaying
      ? trackTitle
      : autoplayBlocked
        ? 'Tap for music'
        : 'Play music';

  const handleToggleMute = () => {
    if (volume > 0.02) {
      setVolume(0);
    } else {
      setVolume(lastNonZeroVolumeRef.current || 0.65);
    }
  };

  return (
    <div
      ref={containerRef}
      data-soundtrack-control="true"
      data-pet-context="soundtrack"
      data-pet-target="soundtrack-player"
      className={`fixed bottom-5 right-5 z-50 pointer-events-auto flex flex-col items-end gap-2 ${
        dockedInMobileHeader ? 'hidden sm:flex' : 'flex'
      }`}
    >
      {/* Expandable Mini Soundtrack Panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="region"
            aria-label="Soundtrack controls"
            className="w-64 rounded-2xl border border-[#E6C79C]/35 bg-[#160A20]/94 backdrop-blur-lg p-4 shadow-[0_18px_48px_rgba(6,2,12,0.78)] space-y-3.5 text-[#F7F1EB]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[10px] tracking-[0.2em] uppercase text-[#E6C79C]/85">
                  Now Playing
                </p>
                <p className="font-display text-xl text-[#FAF0DE] leading-tight truncate">
                  {trackTitle}
                </p>
                <p className="text-xs text-[#C4B7CE] truncate">{trackSubtitle}</p>
              </div>
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? 'Pause background soundtrack' : 'Play background soundtrack'}
                className="w-9 h-9 rounded-full border border-[#E6C79C]/45 bg-[#2A1337] hover:bg-[#3A1B4B] text-[#E6C79C] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" aria-hidden="true" />
                )}
              </button>
            </div>

            {suspendedByMedia && (
              <div className="flex items-center gap-2 text-[11px] text-[#E6C79C] border-t border-white/10 pt-2.5">
                <Film className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Paused while your film plays</span>
              </div>
            )}

            {/* Smooth Volume Slider */}
            <div className="space-y-1.5 border-t border-white/10 pt-3">
              <div className="flex items-center justify-between text-[10.5px] tracking-[0.14em] uppercase text-[#C4B7CE]">
                <span>Volume</span>
                <span className="tabular-nums text-[#E6C79C]">{Math.round(volume * 100)}%</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={volume > 0.02 ? 'Mute soundtrack' : 'Unmute soundtrack'}
                  className="w-9 h-9 rounded-md flex items-center justify-center text-[#E6C79C]/85 hover:text-[#FAF0DE] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[#E6C79C]"
                >
                  {volume <= 0.02 ? (
                    <VolumeX className="w-4 h-4" aria-hidden="true" />
                  ) : volume < 0.5 ? (
                    <Volume1 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(volume * 100)}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                  aria-label="Soundtrack volume"
                  className="w-full h-1.5 rounded-full appearance-none bg-white/15 accent-[#E6C79C] cursor-pointer"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Compact Floating Capsule */}
      <div
        className={`relative inline-flex items-center min-h-[44px] rounded-full backdrop-blur-md border transition-[border-color,background-color,box-shadow] duration-200 select-none ${
          isPlaying
            ? 'bg-[#190C24]/86 border-[#E6C79C]/50 text-[#F7F1EB] shadow-[0_8px_28px_rgba(8,3,14,0.6),0_0_24px_rgba(230,199,156,0.16)]'
            : suspendedByMedia
              ? 'bg-[#1A0D1E]/86 border-[#E6C79C]/40 text-[#E6C79C] shadow-[0_8px_24px_rgba(8,3,14,0.55)]'
              : 'bg-[#150A1F]/80 border-[#E6C79C]/25 hover:border-[#E6C79C]/55 text-[#C4B7CE] hover:text-[#F7F1EB] shadow-[0_8px_24px_rgba(8,3,14,0.5)]'
        }`}
      >
        {/* Play / Pause Primary Button */}
        <button
          type="button"
          onClick={togglePlayback}
          aria-pressed={isPlaying}
          aria-label={
            suspendedByMedia
              ? 'Soundtrack paused for film. Click to resume.'
              : isPlaying
                ? 'Pause background soundtrack'
                : 'Play background soundtrack'
          }
          title={suspendedByMedia ? 'Paused for film' : isPlaying ? 'Pause soundtrack' : 'Play soundtrack'}
          className="group relative inline-flex items-center gap-2.5 pl-2.5 pr-2 py-1.5 min-h-[42px] rounded-l-full cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#E6C79C] focus-visible:outline-offset-2"
        >
          <span
            className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center border transition-colors duration-200 ${
              isPlaying
                ? 'bg-[#E6C79C]/14 border-[#E6C79C]/45 text-[#E6C79C]'
                : 'bg-[#241433]/80 border-[#E6C79C]/22 text-[#E6C79C]/80 group-hover:border-[#E6C79C]/45 group-hover:text-[#E6C79C]'
            }`}
          >
            {suspendedByMedia ? (
              <Film className="w-3.5 h-3.5" aria-hidden="true" />
            ) : isPlaying ? (
              <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" aria-hidden="true" />
            )}
          </span>

          {/* Delicate 3-bar harmonic wave */}
          <span
            aria-hidden="true"
            className="relative z-10 inline-flex items-end gap-[2.5px] h-3.5 w-3.5 justify-center"
          >
            <span
              className={`w-[2px] h-full rounded-full origin-bottom transition-opacity duration-200 ${
                isPlaying
                  ? 'bg-[#E6C79C] opacity-95 soundtrack-wave-1'
                  : 'bg-[#C4B7CE]/55 opacity-55 scale-y-[0.38]'
              }`}
            />
            <span
              className={`w-[2px] h-full rounded-full origin-bottom transition-opacity duration-200 ${
                isPlaying
                  ? 'bg-[#F2B8C6] opacity-95 soundtrack-wave-2'
                  : 'bg-[#C4B7CE]/55 opacity-55 scale-y-[0.65]'
              }`}
            />
            <span
              className={`w-[2px] h-full rounded-full origin-bottom transition-opacity duration-200 ${
                isPlaying
                  ? 'bg-[#E6C79C] opacity-95 soundtrack-wave-3'
                  : 'bg-[#C4B7CE]/55 opacity-55 scale-y-[0.45]'
              }`}
            />
          </span>

          <span className="relative z-10 hidden sm:inline text-xs font-medium tracking-[0.05em]">
            {statusLabel}
          </span>
        </button>

        {/* Subtle Divider & Expand Toggle */}
        <span aria-hidden="true" className="h-5 w-px bg-[#E6C79C]/20" />
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse soundtrack controls' : 'Expand soundtrack volume and details'}
          title="Volume & Track"
          className="min-h-[42px] px-2.5 rounded-r-full flex items-center justify-center text-[#E6C79C]/80 hover:text-[#FAF0DE] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E6C79C] focus-visible:outline-offset-2"
        >
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
