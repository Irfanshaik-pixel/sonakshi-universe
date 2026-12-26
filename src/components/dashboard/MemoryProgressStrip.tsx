import { Link } from 'react-router-dom';
import { CHAPTERS_DIRECTORY } from '../../data/chaptersCatalog';

interface MemoryProgressStripProps {
  visitedPaths: string[];
}

/**
 * Quiet, museum-editorial exploration indicator.
 * Shows which of the seven chapters have been opened without scoreboards, percentages, or pressure.
 */
export function MemoryProgressStrip({ visitedPaths }: MemoryProgressStripProps) {
  const visitedCount = CHAPTERS_DIRECTORY.filter((ch) =>
    visitedPaths.includes(ch.path)
  ).length;
  const totalCount = CHAPTERS_DIRECTORY.length;

  const statusText =
    visitedCount === 0
      ? 'Seven memories waiting to be opened · wander in any order'
      : visitedCount === totalCount
        ? 'All seven memories explored · revisit any page whenever you like'
        : `${visitedCount} of ${totalCount} memories explored · open any page in your own time`;

  return (
    <aside
      aria-label="Memory exploration progress"
      className="border-y border-[#F7F1EB]/10 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="space-y-0.5">
        <p className="text-[11px] tracking-[0.22em] uppercase text-[#E6C79C]/90">
          Your Journey Through the Universe
        </p>
        <p className="text-xs sm:text-sm text-[#C4B7CE]">{statusText}</p>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 sm:pb-0">
        {CHAPTERS_DIRECTORY.map((chapter) => {
          const visited = visitedPaths.includes(chapter.path);
          return (
            <Link
              key={chapter.path}
              to={chapter.path}
              title={`Chapter ${chapter.number}: ${chapter.title}${visited ? ' (Explored)' : ''}`}
              aria-label={`Chapter ${chapter.number}: ${chapter.title}${visited ? ', explored' : ', not yet explored'}`}
              className={`min-w-[40px] min-h-[40px] px-2 rounded-lg inline-flex flex-col items-center justify-center gap-1 border transition-colors ${
                visited
                  ? 'border-[#E6C79C]/45 bg-[#E6C79C]/10 text-[#F7F1EB] hover:border-[#E6C79C]'
                  : 'border-[#F7F1EB]/10 bg-transparent text-[#C4B7CE]/75 hover:border-[#CBB6E8]/40 hover:text-[#F7F1EB]'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-1.5 h-1.5 rounded-full transition-transform"
                style={{
                  backgroundColor: visited ? chapter.worldPalette.accent : 'transparent',
                  border: visited ? 'none' : '1px solid rgba(196, 183, 206, 0.5)',
                  boxShadow: visited ? `0 0 8px ${chapter.worldPalette.accent}` : 'none',
                }}
              />
              <span className="text-[10px] tracking-[0.14em] tabular-nums">
                {chapter.number}
              </span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
