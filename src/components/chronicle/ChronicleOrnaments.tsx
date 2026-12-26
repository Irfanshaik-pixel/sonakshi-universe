import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { BloomingPeonySvg, BotanicalPetalSvg } from '../opening/FloralSvgArtwork';
import { CarnationSvg, RanunculusSvg } from '../chapters/ChapterArtwork';
import type { ChronicleHiddenNote, ChroniclePage } from '../../data/royalChronicle';

/**
 * Fine antique Indian royal gold-leaf manuscript corner filigree border.
 */
export function ManuscriptCornerFrame({
  ornate = false,
  accentColor = '#9A743B',
}: {
  ornate?: boolean;
  accentColor?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-3 sm:inset-4 rounded-[4px] border"
      style={{ borderColor: `${accentColor}4A` }}
    >
      {ornate && (
        <div
          className="absolute inset-1.5 rounded-[2px] border"
          style={{ borderColor: 'rgba(110, 33, 51, 0.2)' }}
        />
      )}

      {/* Subtle antique Indian cusped crest crown at top center on ornate leaves */}
      {ornate && (
        <svg
          viewBox="0 0 120 18"
          className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-24 h-3.5"
          fill="none"
        >
          <path
            d="M8 10 C28 10, 42 4, 60 2 C78 4, 92 10, 112 10"
            stroke={accentColor}
            strokeOpacity="0.65"
            strokeWidth="1"
          />
          <path
            d="M60 1 L64 6 L60 11 L56 6 Z"
            fill={accentColor}
            fillOpacity="0.72"
          />
          <circle cx="42" cy="7" r="1.2" fill={accentColor} fillOpacity="0.6" />
          <circle cx="78" cy="7" r="1.2" fill={accentColor} fillOpacity="0.6" />
        </svg>
      )}

      {/* Four engraved ink-and-gold corner flourishes */}
      {[
        'top-0 left-0',
        'top-0 right-0 -scale-x-100',
        'bottom-0 left-0 -scale-y-100',
        'bottom-0 right-0 -scale-x-100 -scale-y-100',
      ].map((pos, idx) => (
        <svg
          key={idx}
          viewBox="0 0 36 36"
          className={`absolute ${pos} w-7 h-7 sm:w-8 sm:h-8`}
          style={{ color: accentColor }}
          fill="none"
        >
          <path
            d="M3 33V8C3 5.2 5.2 3 8 3H33"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeOpacity="0.75"
          />
          <path
            d="M7 26V11C7 8.8 8.8 7 11 7H26"
            stroke="currentColor"
            strokeWidth="0.75"
            strokeOpacity="0.45"
          />
          <circle cx="8" cy="8" r="1.6" fill="currentColor" fillOpacity="0.68" />
          {ornate && (
            <path
              d="M12 12 C15 9, 19 9, 21 11 C19 14, 15 16, 12 12 Z"
              fill="#7A2438"
              fillOpacity="0.28"
            />
          )}
        </svg>
      ))}
    </div>
  );
}

/**
 * Fine horizontal royal ink-and-gold divider.
 */
export function ManuscriptRule({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 16"
      className={`w-44 sm:w-52 h-4 mx-auto text-[#9A743B] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M4 8H92" stroke="currentColor" strokeWidth="0.85" strokeOpacity="0.55" />
      <path d="M148 8H236" stroke="currentColor" strokeWidth="0.85" strokeOpacity="0.55" />
      <path
        d="M120 2 L125 8 L120 14 L115 8 Z"
        fill="currentColor"
        fillOpacity="0.72"
      />
      <circle cx="102" cy="8" r="1.4" fill="currentColor" fillOpacity="0.58" />
      <circle cx="138" cy="8" r="1.4" fill="currentColor" fillOpacity="0.58" />
    </svg>
  );
}

/**
 * Illuminated medieval drop-cap initial rendered in burgundy & muted gold.
 */
export function IlluminatedInitial({ letter }: { letter: string }) {
  return (
    <span className="float-left mr-3 mt-0.5 mb-1 w-11 h-11 sm:w-12 sm:h-12 rounded-[4px] border border-[#9A743B]/55 bg-gradient-to-br from-[#F7EBD5] via-[#EFE0C3] to-[#E3CFA8] shadow-[inset_0_0_0_2px_rgba(110,33,51,0.18)] flex items-center justify-center font-display text-3xl sm:text-4xl font-semibold text-[#6E2133] leading-none select-none">
      {letter}
    </span>
  );
}

/**
 * Interactive antique wax seal (champagne gold or royal burgundy).
 * Clicking reveals a subtle hidden marginalia slip without inventing personal facts.
 */
export function InteractiveWaxSeal({
  tone = 'gold',
  monogram = 'S',
  hiddenNote,
  size = 'md',
}: {
  tone?: 'gold' | 'burgundy';
  monogram?: string;
  hiddenNote?: ChronicleHiddenNote;
  size?: 'sm' | 'md';
}) {
  const [noteOpen, setNoteOpen] = useState(false);
  const reducedMotion = Boolean(useReducedMotion());

  const palette =
    tone === 'gold'
      ? {
          outer: '#C8A361',
          mid: '#A9813F',
          inner: '#DFC086',
          ring: '#7D5C25',
          text: '#47300D',
        }
      : {
          outer: '#7D2034',
          mid: '#5B1323',
          inner: '#9B2D44',
          ring: '#3F0C18',
          text: '#F2DCBA',
        };

  const dims = size === 'sm' ? 'w-11 h-11' : 'w-14 h-14';

  return (
    <div className="relative inline-flex flex-col items-center">
      <motion.button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (hiddenNote) setNoteOpen((prev) => !prev);
        }}
        whileHover={reducedMotion ? undefined : { scale: 1.06 }}
        whileTap={reducedMotion ? undefined : { scale: 0.96 }}
        aria-expanded={hiddenNote ? noteOpen : undefined}
        aria-label={
          hiddenNote
            ? `${hiddenNote.label}: toggle hidden archival note`
            : 'Decorative royal wax seal'
        }
        className={`relative ${dims} rounded-full flex items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A743B]`}
      >
        <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_4px_10px_rgba(38,24,26,0.34)]" aria-hidden="true">
          {/* Irregular organic wax edge */}
          <path
            d="M32 3 C40 3, 47 6, 53 11 C58 16, 61 23, 60 32 C61 40, 57 48, 51 54 C46 59, 39 61, 31 60 C23 61, 15 58, 10 52 C5 46, 3 39, 4 31 C3 23, 6 15, 12 10 C18 5, 24 3, 32 3 Z"
            fill={palette.outer}
            stroke={palette.ring}
            strokeWidth="1.2"
          />
          <circle cx="32" cy="32" r="21" fill={palette.mid} />
          <circle
            cx="32"
            cy="32"
            r="17.5"
            fill={palette.inner}
            stroke={palette.ring}
            strokeWidth="0.9"
            strokeDasharray="2 2"
          />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center font-display italic font-semibold text-base sm:text-lg"
          style={{ color: palette.text }}
        >
          {monogram}
        </span>
      </motion.button>

      {hiddenNote && (
        <span className="mt-1 text-[10px] tracking-[0.16em] uppercase text-[#7A5E42]/80">
          {noteOpen ? 'Close note' : hiddenNote.label}
        </span>
      )}

      <AnimatePresence>
        {hiddenNote && noteOpen && (
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-full mb-2.5 z-30 w-56 sm:w-64 rounded-lg border border-[#9A743B]/45 bg-[#FAF3E6] p-3.5 text-left shadow-[0_14px_34px_-10px_rgba(25,12,18,0.45)]"
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#6E2133] font-medium">
                {hiddenNote.label}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setNoteOpen(false);
                }}
                aria-label="Dismiss note"
                className="text-[#5C4338] hover:text-[#26181A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="font-hand text-base sm:text-lg text-[#362321] leading-snug">
              {hiddenNote.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Pressed botanical sprig appropriate to each folio's ornamentKind.
 */
export function PressedBotanicalAccent({
  kind,
  size = 54,
}: {
  kind: ChroniclePage['ornamentKind'];
  size?: number;
}) {
  if (kind === 'peony') {
    return (
      <div className="opacity-85 drop-shadow-[0_3px_8px_rgba(68,32,38,0.18)]">
        <BloomingPeonySvg tone="blush" size={size} animateBloom={false} />
      </div>
    );
  }
  if (kind === 'carnation') {
    return (
      <div className="opacity-85">
        <CarnationSvg tone="blush" size={size} />
      </div>
    );
  }
  if (kind === 'ranunculus') {
    return (
      <div className="opacity-85">
        <RanunculusSvg tone="blush" size={size} />
      </div>
    );
  }
  if (kind === 'vine') {
    return (
      <div className="flex items-center gap-1 opacity-80">
        <BotanicalPetalSvg tone="blush" variant={0} size={Math.round(size * 0.48)} />
        <BotanicalPetalSvg tone="champagne" variant={2} size={Math.round(size * 0.42)} />
      </div>
    );
  }
  return (
    <svg
      width={size}
      height={Math.round(size * 0.55)}
      viewBox="0 0 80 44"
      fill="none"
      aria-hidden="true"
      className="text-[#9A743B] opacity-85"
    >
      <path
        d="M40 6 C46 14, 54 16, 68 18 C56 22, 48 28, 40 38 C32 28, 24 22, 12 18 C26 16, 34 14, 40 6 Z"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="#E6C79C"
        fillOpacity="0.22"
      />
      <circle cx="40" cy="21" r="3" fill="#6E2133" fillOpacity="0.65" />
    </svg>
  );
}
