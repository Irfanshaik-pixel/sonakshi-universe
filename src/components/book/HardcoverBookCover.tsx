import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookOpen, Bookmark, List, RotateCcw } from 'lucide-react';
import type { BeginningsBookmark } from '../../data/beginningsBook';
import { CoverCornerFiligree, CoverPeonyConstellationCrest } from './ChapterMotifArtwork';

interface HardcoverBookCoverProps {
  bookmark: BeginningsBookmark | null;
  isOpening: boolean;
  onOpenFromStart: () => void;
  onContinueReading: () => void;
  onSkipToContents: () => void;
}

/**
 * Luxury Collector's-Edition Hardcover Book Cover ("WHERE IT ALL BEGAN").
 * Physical oxblood/burgundy leather binding with raised spine ribs, thick gilded
 * cream fore-edge page stack, gold-foil peony & constellation crest, subtle desktop
 * 3D cursor-tilt physics, and a 3D hinge-opening cover reveal animation.
 */
export function HardcoverBookCover({
  bookmark,
  isOpening,
  onOpenFromStart,
  onContinueReading,
  onSkipToContents,
}: HardcoverBookCoverProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const bookRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, glareX: 50, glareY: 38 });
  const [hovered, setHovered] = useState(false);

  const hasSavedProgress = Boolean(bookmark && bookmark.pageIndex > 0);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || isOpening || e.pointerType !== 'mouse') return;
    const rect = bookRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1..1
    setTilt({
      rx: Math.max(-5.5, Math.min(5.5, -ny * 5.2)),
      ry: Math.max(-6, Math.min(6, nx * 5.6)),
      glareX: Math.round(((nx + 1) / 2) * 100),
      glareY: Math.round(((ny + 1) / 2) * 100),
    });
  };

  const handlePointerLeave = () => {
    setHovered(false);
    setTilt({ rx: 0, ry: 0, glareX: 50, glareY: 38 });
  };

  const handlePrimaryBookClick = () => {
    if (isOpening) return;
    if (hasSavedProgress) {
      onContinueReading();
    } else {
      onOpenFromStart();
    }
  };

  return (
    <div className="w-full flex flex-col items-center justify-center gap-7 sm:gap-9 py-2 sm:py-4">
      {/* 3D Perspective Stage for the Closed Collector's Hardcover */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
        animate={
          isOpening
            ? { opacity: 1, y: -4, scale: 1.04 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: isOpening ? 0.52 : 0.85, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex items-center justify-center w-full"
        style={{ perspective: '1900px' }}
      >
        {/* Warm Candlelit Table Shadow Beneath the Book */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 w-[290px] sm:w-[370px] h-16 rounded-full blur-2xl transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(12, 3, 7, 0.88) 0%, rgba(12, 3, 7, 0.42) 55%, transparent 78%)',
            opacity: isOpening ? 0.65 : hovered ? 0.95 : 0.82,
          }}
        />

        {/* Ambient Warm Gold Back-Halo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-8 sm:-inset-12 rounded-full blur-3xl opacity-50"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(214, 173, 102, 0.16), rgba(114, 29, 49, 0.1) 46%, transparent 72%)',
          }}
        />

        {/* Interactive 3D Physical Hardcover Container */}
        <motion.div
          ref={bookRef}
          role="button"
          tabIndex={0}
          aria-label={
            hasSavedProgress
              ? `Open Where It All Began and continue reading at ${bookmark?.chapterLabel}, page ${bookmark?.pageNumber}`
              : 'Open Where It All Began hardcover book'
          }
          onClick={handlePrimaryBookClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handlePrimaryBookClick();
            }
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setHovered(true);
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          animate={
            isOpening
              ? { rotateX: 1, rotateY: -6, y: -4 }
              : {
                  rotateX: tilt.rx,
                  rotateY: tilt.ry,
                  y: hovered && !reducedMotion ? -6 : 0,
                }
          }
          transition={{
            type: 'spring',
            stiffness: 180,
            damping: 22,
            mass: 0.75,
          }}
          className="group relative w-[306px] sm:w-[372px] md:w-[404px] aspect-[3/4.18] select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C58A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#19090D] rounded-r-[16px] rounded-l-[7px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Back Hardcover Board & Deep Page-Block Shadow Base */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-r-[16px] rounded-l-[7px] bg-[#21060D] shadow-[0_32px_70px_-14px_rgba(0,0,0,0.92),0_10px_28px_-6px_rgba(0,0,0,0.75)]"
            style={{ transform: 'translateZ(-18px)' }}
          />

          {/* Thick Cream & Aged-Gold Fore-Edge Page Stack Along Right Side */}
          <div
            aria-hidden="true"
            className="absolute top-[7px] bottom-[7px] right-[-13px] w-[16px] rounded-r-[5px] border-y border-r border-[#A6824B]/55 overflow-hidden"
            style={{
              background:
                'repeating-linear-gradient(90deg, #EFE1C6 0px, #EFE1C6 1.5px, #D7BF96 1.5px, #D7BF96 2.7px, #F8EFE0 2.7px, #F8EFE0 4.2px)',
              boxShadow:
                'inset 4px 0 7px rgba(42, 16, 20, 0.36), 3px 4px 14px rgba(0, 0, 0, 0.5)',
            }}
          />

          {/* Subtle Top & Bottom Gilded Page-Edge Rim */}
          <div
            aria-hidden="true"
            className="absolute top-[4px] left-[28px] right-[-8px] h-[4px] rounded-tr-[4px]"
            style={{
              background:
                'linear-gradient(90deg, #B58F52 0%, #F2E2C2 45%, #D3B278 100%)',
              opacity: 0.72,
            }}
          />

          {/* First Interior Parchment Frontispiece Peek (Revealed as Front Cover Swings Open) */}
          <div
            aria-hidden="true"
            className="absolute inset-y-[5px] left-[26px] right-[2px] rounded-r-[11px] bg-gradient-to-br from-[#FBF3E4] via-[#F4E6CD] to-[#EAD7B6] paper-grain-surface border border-[#B8935A]/45 flex flex-col items-center justify-center p-6 text-center overflow-hidden"
            style={{
              boxShadow: 'inset 16px 0 28px -12px rgba(40, 14, 20, 0.45)',
            }}
          >
            <div className="pointer-events-none absolute inset-3 rounded-[4px] border border-[#9A743B]/35" />
            <p className="text-[10px] tracking-[0.26em] uppercase text-[#8A673B]">
              A Keepsake Edition
            </p>
            <p className="mt-2 font-display text-2xl sm:text-3xl tracking-[0.1em] text-[#4E1422]">
              WHERE IT ALL BEGAN
            </p>
            <p className="mt-1.5 font-display italic text-sm text-[#6B4A3A]">
              A Chronicle of Little Beginnings
            </p>
            <div className="mt-4 h-px w-20 bg-[#9A743B]/45" />
            <p className="mt-4 font-hand text-xl text-[#6E2133]">
              Made with memories, kept with love.
            </p>
          </div>

          {/* 3D Left Leather Spine with Raised Ribs & Gold Embossing */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[34px] sm:w-[38px] rounded-l-[8px] z-20 overflow-hidden border-r border-black/45"
            style={{
              background:
                'linear-gradient(90deg, #1E050C 0%, #4A1120 26%, #64192B 48%, #3B0C18 78%, #21060D 100%)',
              boxShadow:
                'inset -3px 0 8px rgba(0,0,0,0.6), inset 2px 0 4px rgba(235, 198, 134, 0.16)',
            }}
          >
            {/* Raised Spine Leather Ribs (Top & Bottom) */}
            {[11, 20, 80, 89].map((pct) => (
              <div
                key={pct}
                className="absolute inset-x-0 h-[5px]"
                style={{
                  top: `${pct}%`,
                  background:
                    'linear-gradient(180deg, rgba(242, 212, 152, 0.42) 0%, rgba(114, 30, 48, 0.7) 45%, rgba(16, 3, 7, 0.82) 100%)',
                }}
              />
            ))}
            {/* Rotated Antique Gold Spine Lettering */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span
                className="font-display text-[9px] sm:text-[10px] tracking-[0.3em] uppercase text-[#E2C182]/85 whitespace-nowrap"
                style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
              >
                WHERE IT ALL BEGAN
              </span>
            </div>
          </div>

          {/* HINGED 3D FRONT BURGUNDY LEATHER HARDCOVER BOARD */}
          <motion.div
            animate={
              isOpening
                ? { rotateY: -152 }
                : { rotateY: hovered && !reducedMotion ? -5 : 0 }
            }
            transition={
              isOpening
                ? { duration: 0.76, ease: [0.32, 0.04, 0.22, 1] }
                : { type: 'spring', stiffness: 170, damping: 24 }
            }
            className="absolute inset-y-0 left-[30px] sm:left-[34px] right-0 rounded-r-[15px] rounded-l-[2px] z-30 overflow-hidden border border-[#C9A462]/30"
            style={{
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
              background:
                'radial-gradient(ellipse 92% 76% at 50% 34%, #641729 0%, #48101E 48%, #2D0812 100%)',
              boxShadow:
                'inset 10px 0 18px -6px rgba(0, 0, 0, 0.65), inset 0 1px 1px rgba(247, 224, 174, 0.25), inset -2px -2px 10px rgba(0,0,0,0.45)',
            }}
          >
            {/* Fine Tactile Oxblood Leather Grain Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.22] mix-blend-overlay"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255,244,226,0.34) 0.55px, transparent 0.55px), radial-gradient(rgba(0,0,0,0.5) 0.6px, transparent 0.6px)',
                backgroundSize: '4px 4px, 6px 6px',
                backgroundPosition: '0 0, 2px 3px',
              }}
            />

            {/* Pressed Hinge Crease Groove Next to Spine */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-[10px] w-[3px]"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.58) 0%, rgba(236, 200, 134, 0.14) 55%, transparent 100%)',
              }}
            />

            {/* Subtle Cursor-Reactive Candlelight Sheen on Leather & Gold Foil */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: hovered ? 0.55 : 0.25,
                background: `radial-gradient(circle 220px at ${tilt.glareX}% ${tilt.glareY}%, rgba(249, 228, 176, 0.18), transparent 72%)`,
              }}
            />

            {/* Slow Sweeping Gold-Foil Glint Across Cover (Disabled on Reduced Motion) */}
            {!reducedMotion && !isOpening && (
              <motion.div
                aria-hidden="true"
                initial={{ x: '-140%', opacity: 0 }}
                animate={{ x: ['-140%', '190%'], opacity: [0, 0.35, 0] }}
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  repeatDelay: 5.5,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12"
                style={{
                  background:
                    'linear-gradient(90deg, transparent 0%, rgba(250, 232, 184, 0.22) 50%, transparent 100%)',
                }}
              />
            )}

            {/* Outer & Inner Gold-Foil Tooled Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[14px] sm:inset-[18px] rounded-[7px] border border-[#D8B572]/55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[20px] sm:inset-[24px] rounded-[4px] border border-[#D8B572]/28"
            />

            {/* Four Restrained Gold-Foil Corner Filigree Brackets */}
            <CoverCornerFiligree className="pointer-events-none absolute top-[12px] left-[12px] sm:top-[15px] sm:left-[15px] w-10 h-10 sm:w-12 sm:h-12" />
            <CoverCornerFiligree className="pointer-events-none absolute top-[12px] right-[12px] sm:top-[15px] sm:right-[15px] w-10 h-10 sm:w-12 sm:h-12 -scale-x-100" />
            <CoverCornerFiligree className="pointer-events-none absolute bottom-[12px] left-[12px] sm:bottom-[15px] sm:left-[15px] w-10 h-10 sm:w-12 sm:h-12 -scale-y-100" />
            <CoverCornerFiligree className="pointer-events-none absolute bottom-[12px] right-[12px] sm:bottom-[15px] sm:right-[15px] w-10 h-10 sm:w-12 sm:h-12 -scale-x-100 -scale-y-100" />

            {/* Front Cover Composition — Foil Crest, Title, Subtitle & Dedication */}
            <div
              className="relative z-10 h-full flex flex-col items-center justify-between px-7 sm:px-9 py-8 sm:py-10 text-center"
              style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
            >
              {/* Top Edition Kicker */}
              <div className="space-y-1">
                <p className="text-[9px] sm:text-[10px] tracking-[0.34em] uppercase text-[#E4C58A]/85">
                  Sonakshi&apos;s Universe · Vol. I
                </p>
              </div>

              {/* Central Gold-Foil Peony & Constellation Emblem */}
              <CoverPeonyConstellationCrest className="w-[152px] sm:w-[178px] h-auto drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]" />

              {/* Embossed Gold-Foil Title & Subtitle */}
              <div className="space-y-2.5 sm:space-y-3">
                <h1
                  className="font-display text-[29px] sm:text-[35px] leading-[1.06] tracking-[0.11em] uppercase"
                  style={{
                    backgroundImage:
                      'linear-gradient(170deg, #FBF0D3 0%, #DFBA72 48%, #B98C43 78%, #F4DFAD 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 1px 1px rgba(18, 4, 8, 0.85))',
                  }}
                >
                  WHERE IT ALL
                  <br />
                  BEGAN
                </h1>

                <div className="flex items-center justify-center gap-2.5" aria-hidden="true">
                  <span className="h-px w-8 bg-[#D8B572]/55" />
                  <span className="w-1.5 h-1.5 rotate-45 bg-[#E4C58A]/85" />
                  <span className="h-px w-8 bg-[#D8B572]/55" />
                </div>

                <p className="font-display italic text-[15px] sm:text-[17px] text-[#EDD8AF]/92 tracking-[0.03em]">
                  A Chronicle of Little Beginnings
                </p>
              </div>

              {/* Cover Dedication */}
              <div className="space-y-1 pt-2 border-t border-[#D8B572]/28 w-full max-w-[230px]">
                <p className="text-[11px] sm:text-xs text-[#E7CFA2]/92 tracking-[0.06em]">
                  A story kept by Irfan, for Sonakshi.
                </p>
                <p className="font-hand text-base sm:text-lg text-[#DFBA7B]/85 leading-none">
                  Made with memories, kept with love.
                </p>
              </div>
            </div>

            {/* Inner Marble Endpaper Face (Seen when cover swings past 90 deg during opening) */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#3B101C]"
              style={{
                transform: 'rotateY(180deg)',
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                backgroundImage:
                  'radial-gradient(ellipse at 30% 30%, rgba(230, 199, 156, 0.14), transparent 60%), linear-gradient(135deg, #431220 0%, #2B0A13 100%)',
              }}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Clean Interactive Controls Directly Beneath the Book */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: isOpening ? 0 : 1, y: isOpening ? 6 : 0 }}
        transition={{ duration: 0.45, delay: isOpening ? 0 : 0.25 }}
        className="flex flex-col items-center gap-3.5 text-center px-4"
      >
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {hasSavedProgress && bookmark ? (
            <>
              <button
                type="button"
                onClick={onContinueReading}
                disabled={isOpening}
                className="min-h-[46px] inline-flex items-center gap-2.5 px-6 py-3 rounded-lg bg-gradient-to-b from-[#DFBD7A] to-[#C29750] hover:from-[#EAD097] hover:to-[#CE9F56] text-[#260910] font-semibold text-xs tracking-[0.18em] uppercase shadow-[0_12px_30px_-8px_rgba(0,0,0,0.7)] transition-all cursor-pointer"
              >
                <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Continue Reading · p. {bookmark.pageNumber}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenFromStart}
                disabled={isOpening}
                className="min-h-[46px] inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[#E2C182]/45 bg-[#2A0B14]/70 hover:bg-[#3A101C]/85 text-[#F4E4C6] text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#E2C182]" aria-hidden="true" />
                <span>Read from the Beginning</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenFromStart}
              disabled={isOpening}
              className="min-h-[46px] inline-flex items-center gap-2.5 px-7 py-3 rounded-lg bg-gradient-to-b from-[#DFBD7A] to-[#C29750] hover:from-[#EAD097] hover:to-[#CE9F56] text-[#260910] font-semibold text-xs tracking-[0.2em] uppercase shadow-[0_12px_30px_-8px_rgba(0,0,0,0.7)] transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>OPEN THE BOOK</span>
            </button>
          )}

          <button
            type="button"
            onClick={onSkipToContents}
            disabled={isOpening}
            className="min-h-[46px] inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[#E2C182]/28 hover:border-[#E2C182]/55 bg-black/20 hover:bg-black/35 text-[#E7D4B3] hover:text-[#FAF1E0] text-xs tracking-[0.16em] uppercase transition-colors cursor-pointer"
          >
            <List className="w-3.5 h-3.5 text-[#E2C182]" aria-hidden="true" />
            <span>Skip to contents</span>
          </button>
        </div>

        {/* Discreet Bottom Instruction */}
        <p className="text-xs sm:text-[13px] tracking-[0.14em] text-[#D7BEA1]/80">
          Open the book to begin.
        </p>
      </motion.div>
    </div>
  );
}
