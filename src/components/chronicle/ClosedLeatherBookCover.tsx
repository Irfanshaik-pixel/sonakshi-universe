import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookOpen, FastForward } from 'lucide-react';
import {
  CHRONICLE_BOOK_SUBTITLE,
  CHRONICLE_BOOK_TITLE,
  CHRONICLE_SUPPORTING_LINE,
} from '../../data/royalChronicle';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';

interface ClosedLeatherBookCoverProps {
  onOpened: () => void;
  onSkipAnimation: () => void;
  onPlayOpenSound: () => void;
}

const LIBRARY_DUST = [
  { left: '12%', top: '20%', size: 2.2, dur: 8.2, delay: 0.3 },
  { left: '24%', top: '74%', size: 1.8, dur: 9.4, delay: 1.5 },
  { left: '36%', top: '14%', size: 2.4, dur: 7.6, delay: 2.2 },
  { left: '68%', top: '18%', size: 2.0, dur: 8.8, delay: 0.9 },
  { left: '82%', top: '34%', size: 2.4, dur: 7.4, delay: 1.8 },
  { left: '86%', top: '78%', size: 1.9, dur: 9.1, delay: 0.6 },
  { left: '18%', top: '48%', size: 1.7, dur: 8.5, delay: 2.7 },
  { left: '74%', top: '66%', size: 2.1, dur: 7.9, delay: 1.2 },
];

/**
 * Antique Indian royal leather chronicle cover for WHERE IT ALL BEGAN.
 * Features deep burgundy leather, champagne-gold Indian cusped-arch embossing,
 * pressed peony crest, raised spine ribs, warm candlelit depth, and a realistic
 * 3D hinged cover-opening animation that reveals the eight-section index beneath.
 */
export function ClosedLeatherBookCover({
  onOpened,
  onSkipAnimation,
  onPlayOpenSound,
}: ClosedLeatherBookCoverProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [opening, setOpening] = useState(false);

  const handleOpenCover = () => {
    if (opening) return;
    onPlayOpenSound();
    if (reducedMotion) {
      onOpened();
      return;
    }
    setOpening(true);
    window.setTimeout(() => {
      onOpened();
    }, 980);
  };

  return (
    <div className="relative py-8 sm:py-12 px-4 flex flex-col items-center justify-center min-h-[560px] sm:min-h-[630px]">
      {/* Warm candlelit royal library glow */}
      <motion.div
        aria-hidden="true"
        animate={
          reducedMotion
            ? undefined
            : { opacity: [0.68, 0.92, 0.74, 0.88, 0.68], scale: [0.99, 1.02, 1.0, 1.015, 0.99] }
        }
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 56% 52% at 50% 48%, rgba(230, 185, 118, 0.17) 0%, rgba(114, 29, 48, 0.18) 44%, transparent 78%)',
        }}
      />

      {/* Quiet floating golden motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {LIBRARY_DUST.map((mote, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-[#F2D5A5] animate-firefly"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              opacity: 0.45,
              boxShadow: '0 0 8px rgba(230, 199, 156, 0.65)',
              ['--ff-dur' as string]: `${mote.dur}s`,
              ['--ff-delay' as string]: `${mote.delay}s`,
            }}
          />
        ))}
      </div>

      {/* 3D Perspective Closed Royal Book */}
      <div
        className="relative z-10 w-full max-w-[360px] sm:max-w-[420px] aspect-[3/4.2]"
        style={{ perspective: '1900px' }}
      >
        {/* Soft velvet reading-desk shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-5 -bottom-6 h-12 rounded-full bg-black/72 blur-xl"
        />

        {/* Aged ivory parchment leaf revealed underneath as the leather cover swings open */}
        <div
          aria-hidden="true"
          className="absolute inset-y-[6px] left-[14px] right-[4px] rounded-r-[14px] rounded-l-[4px] border border-[#9A743B]/38 overflow-hidden shadow-inner flex flex-col items-center justify-center p-7 text-center"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 90% 85% at 50% 45%, #FBF5E9 0%, #F1E4CD 68%, #E4D0B1 100%)',
          }}
        >
          <div className="absolute inset-3 border border-[#9A743B]/32 rounded-[3px]" />
          <BloomingPeonySvg tone="blush" size={50} animateBloom={false} />
          <p className="mt-3 text-[10px] tracking-[0.26em] uppercase text-[#8A673B]">
            Table of Contents
          </p>
          <p className="mt-1.5 font-display text-2xl text-[#2B171A] tracking-[0.06em]">
            {CHRONICLE_BOOK_TITLE}
          </p>
          <p className="mt-1 text-[10px] tracking-[0.2em] uppercase text-[#6E2133]">
            {CHRONICLE_BOOK_SUBTITLE}
          </p>
          <p className="mt-2 font-display italic text-sm text-[#5C3A33]">
            {CHRONICLE_SUPPORTING_LINE}
          </p>
        </div>

        {/* Stacked aged parchment leaf edges on right side */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-[9px] right-0 w-[10px] rounded-r-[10px]"
          style={{
            background:
              'repeating-linear-gradient(90deg, #E8D9BE 0px, #E8D9BE 1.5px, #CBB794 1.5px, #CBB794 3px)',
            boxShadow: 'inset 2px 0 4px rgba(34,15,18,0.35)',
          }}
        />

        {/* Hinged Burgundy Leather Front Cover */}
        <motion.button
          type="button"
          onClick={handleOpenCover}
          disabled={opening}
          aria-label="Open Where It All Began royal chronicle book"
          initial={false}
          animate={
            opening
              ? {
                  rotateY: -152,
                  boxShadow: '-22px 20px 50px rgba(0,0,0,0.65)',
                }
              : {
                  rotateY: 0,
                  boxShadow: '14px 22px 48px rgba(0,0,0,0.72)',
                }
          }
          whileHover={
            opening || reducedMotion
              ? undefined
              : {
                  rotateY: -9,
                  transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
                }
          }
          transition={{
            duration: 0.96,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
          }}
          className="group relative w-full h-full rounded-r-[16px] rounded-l-[6px] text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
        >
          {/* Front Burgundy Leather Face */}
          <div
            className="absolute inset-0 rounded-r-[16px] rounded-l-[6px] overflow-hidden border border-[#C6A164]/48 flex flex-col justify-between p-6 sm:p-8"
            style={{
              backfaceVisibility: 'hidden',
              background:
                'radial-gradient(ellipse 95% 85% at 58% 36%, #59182B 0%, #3C0E1C 52%, #220710 100%)',
            }}
          >
            {/* Fine antique leather grain */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255, 240, 215, 0.45) 0.6px, transparent 0.6px)',
                backgroundSize: '4px 4px',
              }}
            />

            {/* Raised stitched leather spine & gold cord ribs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-7 sm:w-8 border-r border-[#C6A164]/28"
              style={{
                background:
                  'linear-gradient(90deg, #1A050C 0%, #41111F 45%, #230811 85%, #120308 100%)',
              }}
            >
              {[18, 38, 62, 82].map((pct) => (
                <span
                  key={pct}
                  className="absolute inset-x-0.5 h-1.5 rounded-full bg-gradient-to-b from-[#DFBE83]/50 via-[#7A592A]/35 to-black/50"
                  style={{ top: `${pct}%` }}
                />
              ))}
            </div>

            {/* Embossed antique Indian cusped arch & champagne-gold double border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 left-10 sm:left-11 rounded-[6px] border border-[#D4B073]/55"
            >
              <div className="absolute inset-1.5 rounded-[3px] border border-[#D4B073]/28" />

              {/* Subtle royal Indian jharokha arch inside cover frame */}
              <svg
                viewBox="0 0 260 360"
                className="absolute inset-0 w-full h-full text-[#DFBE83]/32"
                fill="none"
                preserveAspectRatio="none"
              >
                <path
                  d="M18 342 V72 C18 46 38 36 62 34 C90 31 112 21 130 12 C148 21 170 31 198 34 C222 36 242 46 242 72 V342 Z"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
              </svg>

              {/* Engraved brass corner clasps */}
              {[
                '-top-[1px] -left-[1px]',
                '-top-[1px] -right-[1px] -scale-x-100',
                '-bottom-[1px] -left-[1px] -scale-y-100',
                '-bottom-[1px] -right-[1px] -scale-x-100 -scale-y-100',
              ].map((cls, idx) => (
                <svg
                  key={idx}
                  viewBox="0 0 28 28"
                  className={`absolute ${cls} w-6 h-6 text-[#D9B67A]`}
                  fill="none"
                >
                  <path
                    d="M1 27V5C1 2.8 2.8 1 5 1H27"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M6 18V8C6 6.9 6.9 6 8 6H18"
                    stroke="currentColor"
                    strokeWidth="0.9"
                    strokeOpacity="0.65"
                  />
                </svg>
              ))}
            </div>

            {/* Top Royal Crest & Peony */}
            <div className="relative z-10 pl-5 pt-4 flex flex-col items-center gap-2">
              <span className="text-[10px] tracking-[0.28em] uppercase text-[#DEC08D]/90">
                Chapter I · Royal Chronicle
              </span>
              <div className="opacity-92">
                <BloomingPeonySvg tone="champagne" size={46} animateBloom={false} />
              </div>
            </div>

            {/* Embossed Gold Identity: WHERE IT ALL BEGAN */}
            <div className="relative z-10 pl-5 space-y-3">
              <h2
                className="font-display text-[2rem] sm:text-[2.35rem] tracking-[0.08em] leading-[1.12] text-[#EED5A5] text-balance"
                style={{
                  textShadow:
                    '0 1px 0 rgba(255, 244, 214, 0.25), 0 2px 8px rgba(10, 2, 6, 0.85)',
                }}
              >
                {CHRONICLE_BOOK_TITLE}
              </h2>

              <p className="text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#DFBE83]/92">
                {CHRONICLE_BOOK_SUBTITLE}
              </p>

              <div
                aria-hidden="true"
                className="mx-auto w-24 h-px bg-gradient-to-r from-transparent via-[#DFBE83]/75 to-transparent"
              />

              <p className="font-display italic text-base sm:text-lg text-[#EAD7BA]/92">
                {CHRONICLE_SUPPORTING_LINE}
              </p>
            </div>

            {/* Clear Interactive Open Invitation */}
            <div className="relative z-10 pl-5 pb-2 flex flex-col items-center gap-2">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#DFBE83]/50 bg-[#1B060D]/78 text-[11px] tracking-[0.2em] uppercase text-[#F4E1BE] group-hover:border-[#F6E2BC] group-hover:bg-[#270913]/90 transition-colors whitespace-nowrap">
                <BookOpen className="w-3.5 h-3.5 text-[#DFBE83]" aria-hidden="true" />
                <span>{opening ? 'Opening Chronicle...' : 'Open the Chronicle'}</span>
              </span>
            </div>
          </div>

          {/* Inside Back of Leather Cover (visible past 90deg) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-l-[16px] rounded-r-[6px] border border-[#C6A164]/30"
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              background:
                'radial-gradient(ellipse at center, #3A121E 0%, #240912 75%, #16050B 100%)',
            }}
          />
        </motion.button>
      </div>

      {/* Accessible Direct Open Option */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-4 text-xs text-[#C8B9AE]">
        <button
          type="button"
          onClick={() => {
            onPlayOpenSound();
            onSkipAnimation();
          }}
          className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6C79C]/25 hover:border-[#E6C79C]/60 bg-[#180A14]/70 text-[#E6D3B5] hover:text-[#FFF4E0] transition-colors text-[11px] tracking-[0.16em] uppercase cursor-pointer whitespace-nowrap"
        >
          <FastForward className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
          <span>Open Directly to Contents</span>
        </button>
      </div>
    </div>
  );
}
