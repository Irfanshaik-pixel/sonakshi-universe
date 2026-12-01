import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, Compass, Feather, KeyRound, LayoutGrid, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useUniverse } from '../../context/UniverseContext';
import { CHAPTERS_DIRECTORY, readVisitedChapterPaths } from '../../data/chaptersCatalog';
import { GlowingStarSvg } from '../storybook/StorybookArtwork';

interface UniverseTopBarProps {
  onOpenWishModal: () => void;
  onOpenAdminDrawer: () => void;
}

export function UniverseTopBar({ onOpenWishModal, onOpenAdminDrawer }: UniverseTopBarProps) {
  const { isAdmin, signOutUser, user } = useUniverse();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentChapter = CHAPTERS_DIRECTORY.find((ch) => location.pathname === ch.path);
  const isPersonPage = location.pathname.startsWith('/people/');
  const isDirectory = location.pathname === '/chapters' || location.pathname === '/';
  const visitedPaths = readVisitedChapterPaths();

  return (
    <>
      <header className="sticky top-0 z-30 w-full bg-[#110A18]/82 backdrop-blur-md border-b border-[#F7F1EB]/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left Zone: Wordmark + Exact Active Route Context */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-initial overflow-hidden">
            <Link
              to="/chapters"
              className="inline-flex items-center gap-1.5 sm:gap-2 text-[#F7F1EB] hover:text-[#E6C79C] transition-colors whitespace-nowrap shrink-0"
            >
              <GlowingStarSvg size={16} />
              <span className="font-display italic text-lg sm:text-xl tracking-wide">Sonakshi</span>
            </Link>

            <span className="hidden sm:inline lg:hidden xl:inline text-[#F7F1EB]/20 select-none shrink-0">
              /
            </span>

            <span className="hidden sm:inline lg:hidden xl:inline text-xs tracking-[0.16em] uppercase text-[#C4B7CE] truncate min-w-0">
              {currentChapter
                ? `${currentChapter.number} · ${currentChapter.shortTitle}`
                : isPersonPage
                  ? '06 · Personal Note'
                  : 'All Chapters'}
            </span>
          </div>

          {/* Center Zone: Clean Multi-Page Route Links */}
          <nav
            aria-label="Primary route navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-6 shrink-0"
          >
            {!isDirectory && (
              <Link
                to="/chapters"
                className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#E6C79C] hover:text-[#F2B8C6] transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
            )}
            {isPersonPage && (
              <Link
                to="/chapters/the-people-who-know-you"
                className="text-xs tracking-[0.14em] uppercase text-[#B8D8EE] hover:text-[#F7F1EB] transition-colors whitespace-nowrap shrink-0"
              >
                People
              </Link>
            )}
            <Link
              to="/chapters"
              className={`text-xs tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                isDirectory ? 'text-[#E6C79C] font-medium' : 'text-[#C4B7CE] hover:text-[#F7F1EB]'
              }`}
            >
              All 7 Pages
            </Link>
            <Link
              to="/secret-chamber"
              className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#D4AF6A] hover:text-[#F3E5C8] transition-colors whitespace-nowrap shrink-0"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Secret Chamber</span>
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#C4B7CE] hover:text-[#F7F1EB] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5 text-[#F2B8C6]" />
              <span>Chapter List</span>
            </button>
          </nav>

          {/* Right Zone: Mobile Directory/Index + Primary Studio/Wish Action */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {!isDirectory && (
              <Link
                to="/chapters"
                aria-label="Back to Chapter Directory"
                className="lg:hidden min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#F7F1EB]/14 text-xs text-[#F7F1EB] whitespace-nowrap shrink-0"
              >
                <LayoutGrid className="w-3.5 h-3.5 text-[#E6C79C] shrink-0" />
                <span className="hidden sm:inline">Chapters</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open chapters directory drawer"
              className="lg:hidden min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#F7F1EB]/14 text-xs text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Compass className="w-3.5 h-3.5 text-[#F2B8C6] shrink-0" />
              <span className="hidden sm:inline">Index</span>
            </button>

            {isAdmin ? (
              <button
                type="button"
                onClick={onOpenAdminDrawer}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg bg-[#E6C79C] hover:bg-[#F2B8C6] text-[#110A18] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Feather className="w-3.5 h-3.5 shrink-0" />
                <span>Curator Studio</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenWishModal}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg border border-[#E6C79C]/45 bg-[#1B1028] hover:border-[#E6C79C] text-[#E6C79C] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Feather className="w-3.5 h-3.5 shrink-0" />
                <span>Add a Wish</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Slide-out Chapter Index Drawer */}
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
              className="w-full max-w-sm bg-[#160A22] border-l border-[#E6C79C]/18 h-full p-6 sm:p-7 flex flex-col justify-between overflow-y-auto"
              role="dialog"
              aria-modal="true"
              aria-label="Chapter Index"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#F7F1EB]/10">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#E6C79C]" />
                    <span className="font-display text-2xl text-[#F7F1EB]">All Pages</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close menu"
                    className="w-10 h-10 rounded-full border border-[#F7F1EB]/15 flex items-center justify-center text-[#C4B7CE] hover:text-[#F7F1EB] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  <Link
                    to="/chapters"
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs uppercase tracking-[0.16em] transition-colors ${
                      isDirectory
                        ? 'bg-[#251338] border-[#E6C79C]/50 text-[#E6C79C]'
                        : 'bg-[#1A0D27]/70 border-[#F7F1EB]/10 text-[#C4B7CE] hover:text-[#F7F1EB]'
                    }`}
                  >
                    <span>All Chapters Home</span>
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    to="/secret-chamber"
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#D4AF6A]/35 bg-[#1B090F]/85 text-[#E5C47E] hover:border-[#D4AF6A]/65 text-xs uppercase tracking-[0.16em] transition-colors"
                  >
                    <span>The Secret Chamber</span>
                    <KeyRound className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <nav className="mt-4 space-y-2" aria-label="Seven chapters routes">
                  {CHAPTERS_DIRECTORY.map((ch) => {
                    const active = location.pathname === ch.path;
                    const visited = visitedPaths.includes(ch.path);
                    return (
                      <Link
                        key={ch.path}
                        to={ch.path}
                        onClick={() => setDrawerOpen(false)}
                        className={`block px-3.5 py-3 rounded-xl border transition-colors ${
                          active
                            ? 'bg-[#251338] border-[#E6C79C]/55'
                            : 'bg-[#1A0D27]/65 border-[#F7F1EB]/8 hover:border-[#F7F1EB]/22 hover:bg-[#221133]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-[11px] tracking-[0.16em] uppercase"
                            style={{ color: ch.worldPalette.accent }}
                          >
                            {ch.number}
                          </span>
                          {visited && (
                            <span className="text-[10px] tracking-[0.12em] uppercase text-[#C4B7CE]/70">
                              Seen
                            </span>
                          )}
                        </div>
                        <p className="font-display text-lg text-[#F7F1EB] mt-0.5 leading-snug">
                          {ch.title}
                        </p>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-5 mt-6 border-t border-[#F7F1EB]/10 space-y-3">
                <p className="text-xs text-[#C4B7CE] truncate">
                  {user?.email || 'Made for Sonakshi'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenWishModal();
                    }}
                    className="flex-1 py-2.5 px-3 rounded-lg bg-[#E6C79C]/15 text-[#E6C79C] hover:bg-[#E6C79C]/25 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Write a Wish
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        onOpenAdminDrawer();
                      }}
                      className="flex-1 py-2.5 px-3 rounded-lg bg-[#F2B8C6]/15 text-[#F2B8C6] hover:bg-[#F2B8C6]/25 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Curator Studio
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    void signOutUser();
                  }}
                  className="w-full py-2.5 px-3 rounded-lg border border-[#F7F1EB]/12 text-xs text-[#C4B7CE] hover:text-[#F7F1EB] transition-colors cursor-pointer"
                >
                  {user ? 'Sign Out' : 'Lock Universe'}
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
