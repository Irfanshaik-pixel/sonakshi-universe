import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Shield, Sparkles, Trophy } from 'lucide-react';
import { useUniverse } from '../context/UniverseContext';
import { getStorySectionById } from '../data/storySections';
import { markChapterPathVisited } from '../data/chaptersCatalog';
import { FloodlitStadiumSvg } from '../components/chapters/ChapterArtwork';

export function SpecialMemoriesSectionPage() {
  const { universeProfile } = useUniverse();
  const reducedMotion = Boolean(useReducedMotion());
  const section = getStorySectionById('special-memories');

  useEffect(() => {
    markChapterPathVisited('/special-memories');
  }, []);

  const cricket = universeProfile?.cricketStory;

  const cricketMemories = section.memories.slice(0, 3);

  return (
    <main
      data-pet-section="special-memories-cricket"
      className="min-h-screen relative overflow-x-clip pb-24"
      style={{
        background:
          'radial-gradient(ellipse 85% 45% at 75% 4%, rgba(232, 184, 125, 0.16) 0%, transparent 60%), linear-gradient(172deg, #0D261D 0%, #10201C 45%, #0A1116 100%)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 h-px bg-gradient-to-r from-transparent via-[#7DD3A8]/35 to-transparent"
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 space-y-16 sm:space-y-20 relative z-10">
        {/* Top Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/chapters"
            className="inline-flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#E8B87D] hover:text-[#FAF2E5] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Universe</span>
          </Link>
          <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-[#7DD3A8]/85">
            Section {section.number} · {section.themeLabel}
          </span>
        </div>

        {/* Cinematic Sunset & Twilight Stadium Header */}
        <motion.header
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-6"
        >
          <div className="max-w-3xl space-y-3">
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#E8B87D]">
              Section 02 · Shared Moments & The Field
            </p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl text-[#F7F1EB] leading-[1.03] tracking-tight">
              Special Memories
            </h1>
            <p className="font-display italic text-2xl sm:text-3xl text-[#E8B87D]/95">
              “{section.narrativeIntro}”
            </p>
          </div>

          {/* Asymmetric Stadium Feature + Three Cricket Memory Portals */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch pt-2">
            {/* Left 7 Cols: Cinematic Stadium Composition + Her Cricket Identity */}
            <div className="lg:col-span-7 rounded-3xl border border-[#7DD3A8]/25 bg-gradient-to-b from-[#0C241A]/92 to-[#071510]/96 p-5 sm:p-7 flex flex-col justify-between gap-6 shadow-[0_26px_70px_-24px_rgba(0,0,0,0.8)]">
              <FloodlitStadiumSvg lightsOn reducedMotion={reducedMotion} />

              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-3 border-t border-[#7DD3A8]/15 pt-5">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#7DD3A8]">
                      Role
                    </p>
                    <p className="font-display text-xl sm:text-2xl text-[#F7F1EB] mt-0.5">
                      {cricket?.role || 'All-Rounder'}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#7DD3A8]">
                      State
                    </p>
                    <p className="font-display text-xl sm:text-2xl text-[#F7F1EB] mt-0.5">
                      {cricket?.stateLevel || 'Tamil Nadu'}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E8B87D]">
                      Dream
                    </p>
                    <p className="font-display text-xl sm:text-2xl text-[#E8B87D] mt-0.5">
                      India Jersey
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs sm:text-sm text-[#BFD5C9] max-w-md leading-relaxed">
                    {cricket?.personalNote ||
                      "I haven't watched you play yet, but I hope I get to see that side of you one day."}
                  </p>
                  <Link
                    to="/chapters/the-game-that-has-your-heart"
                    className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7DD3A8] text-[#071610] hover:bg-[#9BE0BD] transition-colors text-xs font-mono tracking-[0.14em] uppercase font-semibold shrink-0"
                  >
                    <span>Open Cricket Story</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Stacked Vertical Dossier for Memories 01–03 */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              {cricketMemories.map((memory, idx) => {
                const Icon = idx === 0 ? Sparkles : idx === 1 ? Shield : Trophy;
                return (
                  <Link
                    key={memory.id}
                    to={memory.path}
                    data-pet-context="memory-card"
                    data-pet-target={memory.id}
                    className="group flex-1 rounded-2xl border border-white/12 hover:border-[#E8B87D]/55 bg-[#0C1D19]/88 hover:bg-[#112721]/95 p-5 sm:p-6 flex flex-col justify-between gap-3 transition-all duration-300"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.18em] uppercase"
                          style={{ color: memory.accentHex }}
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {memory.number} · {memory.subtitle.split('&')[0].trim()}
                          </span>
                        </span>
                        <ArrowRight
                          className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all"
                          style={{ color: memory.accentHex }}
                          aria-hidden="true"
                        />
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl text-[#F7F1EB] group-hover:text-white">
                        {memory.title}
                      </h2>
                      <p className="text-sm text-[#C3D4CB] leading-relaxed">{memory.description}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </motion.header>

        {/* Section-to-Section Footer Navigation */}
        <nav
          aria-label="Story section navigation"
          className="pt-10 border-t border-white/12 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <Link
            to="/how-it-started"
            className="group rounded-2xl border border-[#E6C79C]/22 bg-[#201313]/70 hover:border-[#E6C79C]/55 p-5 flex items-center gap-3 transition-colors"
          >
            <ArrowLeft
              className="w-4 h-4 text-[#E6C79C] group-hover:-translate-x-1 transition-transform shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-[11px] tracking-[0.16em] uppercase text-[#E6C79C]">
                Previous · 01
              </p>
              <p className="font-display text-2xl text-[#F7F1EB]">How It Started</p>
            </div>
          </Link>

          <Link
            to="/chapters"
            className="rounded-2xl border border-white/12 bg-black/25 hover:border-white/35 p-5 flex items-center justify-center text-xs tracking-[0.18em] uppercase text-[#E8B87D] transition-colors"
          >
            Back to Universe
          </Link>

          <Link
            to="/things-we-hold-dear"
            className="group rounded-2xl border border-[#F2B8C6]/25 bg-[#22142B]/75 hover:border-[#F2B8C6]/60 p-5 flex items-center justify-between gap-3 transition-colors text-right"
          >
            <div className="flex-1">
              <p className="text-[11px] tracking-[0.16em] uppercase text-[#F2B8C6]">
                Next · 03
              </p>
              <p className="font-display text-2xl text-[#F7F1EB]">Things We Hold Dear</p>
            </div>
            <ArrowRight
              className="w-4 h-4 text-[#F2B8C6] group-hover:translate-x-1 transition-transform shrink-0"
              aria-hidden="true"
            />
          </Link>
        </nav>
      </div>
    </main>
  );
}
