import { useEffect, useState } from 'react';
import { useUniverse } from '../context/UniverseContext';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import {
  CHRONICLE_BOOK_SUBTITLE,
  CHRONICLE_BOOK_TITLE,
  CHRONICLE_SUPPORTING_LINE,
} from '../data/royalChronicle';
import { RoyalChronicleBook } from '../components/chronicle/RoyalChronicleBook';
import { MemoryKeepsakeBar } from '../components/keepsake/MemoryKeepsakeBar';
import { ChapterFooterPager } from '../components/navigation/ChapterFooterPager';

export function Page01NightClock() {
  const { mediaItems } = useUniverse();
  const [chronicleVideoPlaying, setChronicleVideoPlaying] = useState(false);

  useEffect(() => {
    markChapterPathVisited('/chapters/the-night-that-forgot-the-clock');
  }, []);

  return (
    <main
      className="min-h-screen relative overflow-x-clip"
      style={{
        background:
          'linear-gradient(180deg, #120710 0%, #1C0B16 48%, #10060D 100%)',
      }}
    >
      {/* Warm antique candlelight ambient horizon (suspended during active video decode) */}
      {!chronicleVideoPlaying && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 top-0 h-[44vh]"
            style={{
              background:
                'radial-gradient(ellipse 72% 70% at 50% 0%, rgba(230, 199, 156, 0.1) 0%, rgba(114, 29, 48, 0.14) 46%, transparent 78%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-x-0 bottom-0 h-[36vh]"
            style={{
              background:
                'radial-gradient(ellipse 80% 85% at 50% 100%, rgba(122, 35, 55, 0.14) 0%, transparent 74%)',
            }}
          />
        </>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-10 sm:pt-14 pb-10 relative z-10 space-y-8 sm:space-y-10">
        {/* Chapter I Royal Chronicle Header — WHERE IT ALL BEGAN */}
        <header className="text-center max-w-3xl mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2 text-[11px] tracking-[0.26em] uppercase text-[#E6C79C]/90">
            <span>Chapter I</span>
            <span aria-hidden="true" className="text-[#E6C79C]/45">
              ·
            </span>
            <span>{CHRONICLE_BOOK_SUBTITLE}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#F7EFE5] tracking-[0.06em] leading-[1.08] text-balance">
            {CHRONICLE_BOOK_TITLE}
          </h1>

          <p className="font-display italic text-lg sm:text-xl text-[#DFC8B6]">
            {CHRONICLE_SUPPORTING_LINE}
          </p>
        </header>

        {/* Interactive Antique Indian Royal Chronicle Storybook */}
        <section aria-label="Where It All Began interactive royal storybook">
          <RoyalChronicleBook
            mediaItems={mediaItems}
            onVideoPlayingChange={setChronicleVideoPlaying}
          />
        </section>

        <section
          aria-label="Save this chapter"
          className="rounded-2xl border border-[#E6C79C]/20 bg-black/24 px-5 py-4"
        >
          <MemoryKeepsakeBar memoryId="chapter_01" label="Chapter I: How Everything Started" />
        </section>
      </div>

      <ChapterFooterPager
        currentPath="/chapters/the-night-that-forgot-the-clock"
        accentHex="#E6C79C"
      />
    </main>
  );
}
