import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LayoutGrid } from 'lucide-react';
import { CHAPTERS_DIRECTORY } from '../../data/chaptersCatalog';

export function ChapterFooterPager({
  currentPath,
  accentHex = '#E6C79C',
}: {
  currentPath: string;
  accentHex?: string;
}) {
  const idx = CHAPTERS_DIRECTORY.findIndex((c) => c.path === currentPath);
  const prevChapter = idx > 0 ? CHAPTERS_DIRECTORY[idx - 1] : null;
  const nextChapter =
    idx >= 0 && idx < CHAPTERS_DIRECTORY.length - 1 ? CHAPTERS_DIRECTORY[idx + 1] : null;

  return (
    <nav
      aria-label="Chapter page navigation"
      className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-16 border-t border-white/12 mt-12"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
        {prevChapter ? (
          <Link
            to={prevChapter.path}
            className="group rounded-2xl border border-white/12 bg-black/25 hover:border-white/30 p-4 sm:p-5 flex items-center gap-3 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#C4B7CE] group-hover:-translate-x-1 transition-transform shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] tracking-[0.15em] uppercase text-[#C4B7CE]">
                Previous · {prevChapter.number}
              </p>
              <p className="font-display text-lg text-[#F7F1EB] truncate">{prevChapter.title}</p>
            </div>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        <Link
          to="/chapters"
          className="rounded-2xl border border-white/16 bg-black/30 hover:bg-black/45 p-4 sm:p-5 flex items-center justify-center gap-2 text-xs tracking-[0.16em] uppercase transition-colors"
          style={{ color: accentHex }}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Back to All Pages</span>
        </Link>

        {nextChapter ? (
          <Link
            to={nextChapter.path}
            className="group rounded-2xl border border-white/15 bg-black/25 hover:border-white/35 p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors text-right"
          >
            <div className="min-w-0 flex-1">
              <p
                className="text-[11px] tracking-[0.15em] uppercase"
                style={{ color: nextChapter.worldPalette.accent }}
              >
                Next · {nextChapter.number}
              </p>
              <p className="font-display text-lg text-[#F7F1EB] truncate">{nextChapter.title}</p>
            </div>
            <ArrowRight
              className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0"
              style={{ color: nextChapter.worldPalette.accent }}
            />
          </Link>
        ) : (
          <Link
            to="/chapters/the-people-who-know-you"
            className="group rounded-2xl border border-white/12 bg-black/25 hover:border-white/30 p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors text-right"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[11px] tracking-[0.15em] uppercase text-[#B8D8EE]">Look back at</p>
              <p className="font-display text-lg text-[#F7F1EB] truncate">
                Messages From Your People
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#B8D8EE] group-hover:translate-x-1 transition-transform shrink-0" />
          </Link>
        )}
      </div>
    </nav>
  );
}
