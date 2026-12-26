import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, Feather, Film, KeyRound, Lock, Menu, Pause, Play, Sparkles, Volume2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useUniverse } from '../../context/UniverseContext';
import { useKeepsake } from '../../context/KeepsakeContext';
import { useSoundtrack } from '../../context/SoundtrackContext';
import {
  PRIMARY_STORY_SECTIONS,
  getParentStorySectionForPath,
} from '../../data/storySections';
import { GlowingStarSvg } from '../storybook/StorybookArtwork';

interface UniverseTopBarProps {
  onOpenWishModal: () => void;
}

export function UniverseTopBar({ onOpenWishModal }: UniverseTopBarProps) {
  const { resetVisitorAccess } = useUniverse();
  const { starredCount, notesCount, openDrawer } = useKeepsake();
  const {
    isPlaying,
    suspendedByMedia,
    volume,
    trackTitle,
    setVolume,
    togglePlayback,
  } = useSoundtrack();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isHome = location.pathname === '/chapters' || location.pathname === '/';
  const activeSection = getParentStorySectionForPath(location.pathname);
  const savedMarkCount = starredCount + notesCount;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-[#110A18]/86 backdrop-blur-md border-b border-[#F7F1EB]/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Left Zone: Brand Wordmark */}
          <Link
            to="/chapters"
            className="inline-flex items-center gap-2 text-[#F7F1EB] hover:text-[#E6C79C] transition-colors whitespace-nowrap shrink-0"
          >
            <GlowingStarSvg size={16} />
            <span className="font-display italic text-xl tracking-wide">Sonakshi</span>
          </Link>

          {/* Center Zone: Simplified Primary Navigation (Home + 3 Story Sections) */}
          <nav
            aria-label="Primary story navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8 shrink-0"
          >
            <Link
              to="/chapters"
              data-pet-context="navigation"
              data-pet-target="nav-home"
              className={`text-xs tracking-[0.15em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                isHome ? 'text-[#E6C79C] font-medium' : 'text-[#C4B7CE] hover:text-[#F7F1EB]'
              }`}
            >
              Home
            </Link>

            {PRIMARY_STORY_SECTIONS.map((section) => {
              const active = activeSection?.id === section.id;
              return (
                <Link
                  key={section.id}
                  to={section.path}
                  data-pet-context="navigation"
                  data-pet-target={`nav-${section.id}`}
                  className={`text-xs tracking-[0.15em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-[#E6C79C] font-medium' : 'text-[#C4B7CE] hover:text-[#F7F1EB]'
                  }`}
                >
                  {section.navLabel}
                </Link>
              );
            })}
          </nav>

          {/* Right Zone: Mobile Docked Soundtrack + Write a Wish + Lock Universe + Mobile Menu */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Docked Mobile Soundtrack Toggle (prevents bottom-right overlap on phones) */}
            <button
              type="button"
              data-soundtrack-control="true"
              onClick={togglePlayback}
              aria-pressed={isPlaying}
              aria-label={
                suspendedByMedia
                  ? 'Soundtrack paused for film'
                  : isPlaying
                    ? 'Pause background soundtrack'
                    : 'Play background soundtrack'
              }
              title={suspendedByMedia ? 'Paused for film' : trackTitle}
              className={`sm:hidden min-h-[40px] w-10 inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer shrink-0 ${
                isPlaying
                  ? 'border-[#E6C79C]/55 bg-[#231032] text-[#E6C79C]'
                  : 'border-[#F7F1EB]/14 bg-[#180C22] text-[#C4B7CE] hover:text-[#E6C79C]'
              }`}
            >
              {suspendedByMedia ? (
                <Film className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
              ) : isPlaying ? (
                <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={openDrawer}
              aria-label={
                savedMarkCount > 0
                  ? `Open Saved Keepsakes (${savedMarkCount} saved)`
                  : 'Open Saved Keepsakes'
              }
              title="Saved Keepsakes"
              className="relative min-h-[40px] px-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#F7F1EB]/12 text-[#C4B7CE] hover:text-[#E6C79C] hover:border-[#E6C79C]/45 transition-colors cursor-pointer shrink-0"
            >
              <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
              {savedMarkCount > 0 && (
                <span className="text-[10.5px] tabular-nums text-[#E6C79C] font-medium leading-none">
                  {savedMarkCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenWishModal}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg border border-[#E6C79C]/45 bg-[#1B1028] hover:border-[#E6C79C] text-[#E6C79C] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Feather className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Write a Wish</span>
            </button>

            <button
              type="button"
              onClick={() => void resetVisitorAccess()}
              aria-label="Lock Universe"
              title="Lock Universe"
              className="hidden lg:inline-flex min-h-[40px] w-10 items-center justify-center rounded-lg border border-[#F7F1EB]/12 text-[#C4B7CE] hover:text-[#F7F1EB] hover:border-[#E6C79C]/45 transition-colors cursor-pointer shrink-0"
            >
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-h-[40px] w-10 inline-flex items-center justify-center rounded-lg border border-[#F7F1EB]/14 text-[#E6C79C] hover:border-[#E6C79C]/55 cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Clean Mobile & Tablet Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#08030D]/82 backdrop-blur-md flex justify-end"
            onClick={() => setDrawerOpen(false)}
          >
            <motion.aside
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 40, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-[#160A22] border-l border-[#E6C79C]/18 h-full p-6 flex flex-col justify-between overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-label="Story Navigation"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-[#F7F1EB]/10">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#E6C79C]" aria-hidden="true" />
                    <span className="font-display text-2xl text-[#F7F1EB]">Our Story</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="w-10 h-10 rounded-full border border-[#F7F1EB]/15 flex items-center justify-center text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <nav aria-label="Mobile story navigation" className="space-y-3">
                  <Link
                    to="/chapters"
                    onClick={() => setDrawerOpen(false)}
                    className={`block px-4 py-3 rounded-xl border text-xs uppercase tracking-[0.16em] transition-colors ${
                      isHome
                        ? 'bg-[#251338] border-[#E6C79C]/55 text-[#E6C79C] font-medium'
                        : 'bg-[#1A0D27]/70 border-[#F7F1EB]/10 text-[#F7F1EB]'
                    }`}
                  >
                    Home
                  </Link>

                  {PRIMARY_STORY_SECTIONS.map((section) => {
                    const active = activeSection?.id === section.id;
                    return (
                      <div
                        key={section.id}
                        className={`rounded-xl border p-3.5 space-y-2.5 ${
                          active
                            ? 'bg-[#241236] border-[#E6C79C]/50'
                            : 'bg-[#1A0D27]/65 border-[#F7F1EB]/10'
                        }`}
                      >
                        <Link
                          to={section.path}
                          onClick={() => setDrawerOpen(false)}
                          className="block"
                        >
                          <p
                            className="text-[10px] tracking-[0.2em] uppercase"
                            style={{ color: section.palette.accent }}
                          >
                            Section {section.number}
                          </p>
                          <p className="font-display text-xl text-[#F7F1EB] leading-snug">
                            {section.title}
                          </p>
                        </Link>
                        <div className="pt-2 border-t border-white/8 space-y-1">
                          {section.memories.map((memory) => (
                            <Link
                              key={memory.id}
                              to={memory.path}
                              onClick={() => setDrawerOpen(false)}
                              className="flex items-center gap-2 py-2 text-xs text-[#C4B7CE] hover:text-[#F7F1EB] transition-colors"
                            >
                              <span
                                className="tabular-nums text-[10px]"
                                style={{ color: memory.accentHex }}
                              >
                                {memory.number}
                              </span>
                              <span className="truncate">{memory.title}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  <Link
                    to="/secret-chamber"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between px-4 py-3 rounded-xl border border-[#D4AF6A]/35 bg-[#1B090F]/85 text-[#E5C47E] text-xs uppercase tracking-[0.16em] transition-colors"
                  >
                    <span>The Secret Chamber</span>
                    <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </nav>
              </div>

              <div className="pt-5 mt-6 border-t border-[#F7F1EB]/10 space-y-3">
                {/* Mobile Soundtrack Mini Control inside Drawer */}
                <div
                  data-soundtrack-control="true"
                  className="rounded-xl border border-[#E6C79C]/22 bg-[#1D0F2C]/85 p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] tracking-[0.18em] uppercase text-[#E6C79C]/80">
                        {suspendedByMedia ? 'Paused for film' : 'Soundtrack'}
                      </p>
                      <p className="font-display text-lg text-[#FAF0DE] truncate leading-tight">
                        {trackTitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={togglePlayback}
                      aria-label={isPlaying ? 'Pause soundtrack' : 'Play soundtrack'}
                      className="w-9 h-9 rounded-full border border-[#E6C79C]/45 bg-[#2A1337] text-[#E6C79C] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      {isPlaying ? (
                        <Pause className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current translate-x-[0.5px]" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-3.5 h-3.5 text-[#E6C79C]/75 shrink-0" aria-hidden="true" />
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
                    <span className="text-[10px] tabular-nums text-[#C4B7CE] w-8 text-right">
                      {Math.round(volume * 100)}%
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    openDrawer();
                  }}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-[#F2B8C6]/30 bg-[#1F0F2B]/85 text-[#F7F1EB] hover:border-[#E6C79C]/55 text-xs font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
                  <span>
                    Saved Keepsakes{savedMarkCount > 0 ? ` (${savedMarkCount})` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenWishModal();
                  }}
                  className="w-full min-h-[44px] py-2.5 px-3 rounded-lg bg-[#E6C79C]/15 text-[#E6C79C] hover:bg-[#E6C79C]/25 text-xs font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer"
                >
                  Write a Wish
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    void resetVisitorAccess();
                  }}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-[#F7F1EB]/14 text-xs text-[#C4B7CE] hover:text-[#F7F1EB] transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lock Universe</span>
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
