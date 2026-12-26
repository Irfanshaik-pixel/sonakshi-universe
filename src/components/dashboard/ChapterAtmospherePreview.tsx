import { useReducedMotion } from 'motion/react';
import { isSafeMediaUrl } from '../../lib/mediaUtils';
import type { MediaItem, RelatedChapter } from '../../types/archive';
import {
  BunnyGiftSvg,
  CarnationSvg,
  FloodlitStadiumSvg,
  LeatherDiaryCraftSvg,
  NightClockSvg,
  RanunculusSvg,
} from '../chapters/ChapterArtwork';
import { BloomingPeonySvg } from '../opening/FloralSvgArtwork';
import { CrescentMoonSvg, GlowingStarSvg } from '../storybook/StorybookArtwork';

interface ChapterAtmospherePreviewProps {
  chapterKey: RelatedChapter;
  accent: string;
  secondary: string;
  previewMedia?: MediaItem;
}

/**
 * Distinct atmospheric visual cover for each of the 7 chapters.
 * Prioritizes real published photographs when available, otherwise presents
 * a chapter-specific illustrated vignette with gentle hover motion.
 */
export function ChapterAtmospherePreview({
  chapterKey,
  accent,
  secondary,
  previewMedia,
}: ChapterAtmospherePreviewProps) {
  const prefersReducedMotion = useReducedMotion();

  if (previewMedia && isSafeMediaUrl(previewMedia.url, false)) {
    return (
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/14 bg-[#140B1E]">
        <img
          src={previewMedia.url}
          alt={previewMedia.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/12 flex items-center justify-center p-4"
      style={{
        background: `radial-gradient(circle at 50% 42%, ${accent}22 0%, ${secondary}14 42%, rgba(12, 7, 19, 0.84) 100%)`,
      }}
    >
      {/* Subtle corner star dust */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3.5 left-4 w-1 h-1 rounded-full opacity-55"
        style={{ backgroundColor: accent, boxShadow: `0 0 8px ${accent}` }}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-5 w-1.5 h-1.5 rounded-full opacity-45"
        style={{ backgroundColor: secondary, boxShadow: `0 0 10px ${secondary}` }}
      />

      {chapterKey === 'chapter_01' && (
        <div className="relative flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-[1.05]">
          <div className="pointer-events-none absolute -top-2 -right-5 opacity-75">
            <GlowingStarSvg size={16} color="#E6C79C" />
          </div>
          <NightClockSvg active />
        </div>
      )}

      {chapterKey === 'chapter_02' && (
        <div className="relative flex items-center justify-center transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-[1.04]">
          <BunnyGiftSvg opened />
        </div>
      )}

      {chapterKey === 'chapter_03' && (
        <div className="relative flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          <LeatherDiaryCraftSvg stitched />
        </div>
      )}

      {chapterKey === 'chapter_04' && (
        <div className="relative w-full h-full flex flex-col items-center justify-center gap-2 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          <div className="w-full max-w-[230px] opacity-90">
            <FloodlitStadiumSvg
              lightsOn
              reducedMotion={Boolean(prefersReducedMotion)}
            />
          </div>
          <p className="text-[10px] tracking-[0.22em] uppercase text-[#7DD3A8]">
            Tamil Nadu · All-Rounder
          </p>
        </div>
      )}

      {chapterKey === 'chapter_05' && (
        <div className="relative flex items-end justify-center gap-2.5 transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          <div className="-rotate-6">
            <CarnationSvg tone="powder" size={56} />
          </div>
          <BloomingPeonySvg tone="blush" size={72} animateBloom={false} />
          <div className="rotate-6">
            <RanunculusSvg tone="lilac" size={52} />
          </div>
        </div>
      )}

      {chapterKey === 'chapter_06' && (
        <div className="relative w-full h-full flex items-center justify-center transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          <svg
            viewBox="0 0 220 110"
            className="w-full max-w-[210px] h-auto"
            aria-hidden="true"
          >
            <g stroke="#B8D8EE" strokeOpacity="0.34" strokeWidth="1" strokeDasharray="3 4">
              <line x1="34" y1="68" x2="82" y2="34" />
              <line x1="82" y1="34" x2="122" y2="62" />
              <line x1="122" y1="62" x2="164" y2="32" />
              <line x1="164" y1="32" x2="192" y2="70" />
            </g>
            {[
              { x: 34, y: 68, c: '#B8D8EE', r: 3.5 },
              { x: 82, y: 34, c: '#E6C79C', r: 5 },
              { x: 122, y: 62, c: '#F2B8C6', r: 4 },
              { x: 164, y: 32, c: '#7DD3A8', r: 4.5 },
              { x: 192, y: 70, c: '#CBB6E8', r: 3.5 },
            ].map((node, i) => (
              <g key={i}>
                <circle cx={node.x} cy={node.y} r={node.r * 2.4} fill={node.c} opacity="0.2" />
                <circle cx={node.x} cy={node.y} r={node.r} fill={node.c} />
                <circle cx={node.x} cy={node.y} r={node.r * 0.45} fill="#FFFDF9" />
              </g>
            ))}
          </svg>
        </div>
      )}

      {chapterKey === 'chapter_07' && (
        <div className="relative flex items-center justify-center gap-4 transition-transform duration-500 ease-out group-hover:scale-[1.04]">
          <CrescentMoonSvg size={42} />
          <BloomingPeonySvg tone="blush" size={88} animateBloom={false} />
          <div className="flex flex-col gap-2">
            <GlowingStarSvg size={18} color="#E6C79C" />
            <GlowingStarSvg size={13} color="#F2B8C6" />
          </div>
        </div>
      )}
    </div>
  );
}
