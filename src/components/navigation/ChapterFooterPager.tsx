import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { getParentStorySectionForPath } from '../../data/storySections';

interface JourneyStop {
  path: string;
  sectionLabel: string;
  title: string;
  accent: string;
}

const ORDERED_MEMORY_JOURNEY: JourneyStop[] = [
  {
    path: '/chapters/the-night-that-forgot-the-clock',
    sectionLabel: 'How It Started · 01',
    title: 'The First Glance',
    accent: '#E6C79C',
  },
  {
    path: '/how-it-started/six-hour-conversation',
    sectionLabel: 'How It Started · 02',
    title: 'That Six-Hour Conversation',
    accent: '#B8D8EE',
  },
  {
    path: '/chapters/the-bunny-that-reminded-me-of-you',
    sectionLabel: 'How It Started · 03',
    title: 'The First Gift I Got You',
    accent: '#F2B8C6',
  },
  {
    path: '/chapters/the-first-pages-we-made',
    sectionLabel: 'How It Started · 04',
    title: 'Our First Date & That Diary',
    accent: '#E6C79C',
  },
  {
    path: '/chapters/the-game-that-has-your-heart',
    sectionLabel: 'Special Memories · 01',
    title: 'The Cricket Side of You',
    accent: '#7DD3A8',
  },
  {
    path: '/chapters/the-little-things-that-give-you-away',
    sectionLabel: 'Things We Hold Dear · 01',
    title: 'Things I Remember About You',
    accent: '#CBB6E8',
  },
  {
    path: '/chapters/the-people-who-know-you',
    sectionLabel: 'Things We Hold Dear · 03',
    title: 'Messages From Your People',
    accent: '#B8D8EE',
  },
  {
    path: '/chapters/december-six',
    sectionLabel: 'Things We Hold Dear · 04',
    title: "It's Your Day, Sonakshi",
    accent: '#E6C79C',
  },
];

export function ChapterFooterPager({
  currentPath,
  accentHex = '#E6C79C',
}: {
  currentPath: string;
  accentHex?: string;
}) {
  const idx = ORDERED_MEMORY_JOURNEY.findIndex((c) => c.path === currentPath);
  const prevStop = idx > 0 ? ORDERED_MEMORY_JOURNEY[idx - 1] : null;
  const nextStop =
    idx >= 0 && idx < ORDERED_MEMORY_JOURNEY.length - 1 ? ORDERED_MEMORY_JOURNEY[idx + 1] : null;

  const parentSection = getParentStorySectionForPath(currentPath);
  const backPath = parentSection ? parentSection.path : '/chapters';
  const backLabel = parentSection ? `Back to ${parentSection.title}` : 'Back to Universe';

  return (
    <nav
      aria-label="Memory page navigation"
      className="max-w-5xl mx-auto px-5 sm:px-8 pt-10 pb-16 border-t border-white/12 mt-12"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
        {prevStop ? (
          <Link
            to={prevStop.path}
            className="group rounded-2xl border border-white/12 bg-black/25 hover:border-white/30 p-4 sm:p-5 flex items-center gap-3 transition-colors"
          >
            <ArrowLeft
              className="w-4 h-4 text-[#C4B7CE] group-hover:-translate-x-1 transition-transform shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-[11px] tracking-[0.15em] uppercase text-[#C4B7CE] truncate">
                Previous · {prevStop.sectionLabel}
              </p>
              <p className="font-display text-lg text-[#F7F1EB] truncate">{prevStop.title}</p>
            </div>
          </Link>
        ) : (
          <div className="hidden sm:block" />
        )}

        <Link
          to={backPath}
          className="rounded-2xl border border-white/16 bg-black/30 hover:bg-black/45 p-4 sm:p-5 flex items-center justify-center gap-2 text-xs tracking-[0.15em] uppercase text-center transition-colors"
          style={{ color: accentHex }}
        >
          <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        {nextStop ? (
          <Link
            to={nextStop.path}
            className="group rounded-2xl border border-white/15 bg-black/25 hover:border-white/35 p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors text-right"
          >
            <div className="min-w-0 flex-1">
              <p
                className="text-[11px] tracking-[0.15em] uppercase truncate"
                style={{ color: nextStop.accent }}
              >
                Next · {nextStop.sectionLabel}
              </p>
              <p className="font-display text-lg text-[#F7F1EB] truncate">{nextStop.title}</p>
            </div>
            <ArrowRight
              className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0"
              style={{ color: nextStop.accent }}
              aria-hidden="true"
            />
          </Link>
        ) : (
          <Link
            to="/chapters"
            className="group rounded-2xl border border-white/12 bg-black/25 hover:border-white/30 p-4 sm:p-5 flex items-center justify-between gap-3 transition-colors text-right"
          >
            <div className="min-w-0 flex-1">
              <p className="text-[11px] tracking-[0.15em] uppercase text-[#E6C79C]">Return</p>
              <p className="font-display text-lg text-[#F7F1EB] truncate">Universe Home</p>
            </div>
            <ArrowRight
              className="w-4 h-4 text-[#E6C79C] group-hover:translate-x-1 transition-transform shrink-0"
              aria-hidden="true"
            />
          </Link>
        )}
      </div>
    </nav>
  );
}
