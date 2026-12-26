import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BirthdayCharacterId } from './birthdayTypes';
import { CORRIDOR_STATIONS } from './corridorConfig';
import { DEVELOPED_CHARACTER_MAP } from './birthdayRegistry';

interface CorridorProgressBarProps {
  activeIndex: number;
  readMap: Partial<Record<BirthdayCharacterId, boolean>>;
  visitedMap: Partial<Record<BirthdayCharacterId, boolean>>;
  onNavigateIndex: (index: number) => void;
}

/**
 * Slim, unobtrusive sticky corridor wayfinding bar:
 * Displays "05 / 11 — YUSRA", letters opened count, interactive 11-station scrubber,
 * and smooth Previous / Next controls without auto-opening letters.
 */
export function CorridorProgressBar({
  activeIndex,
  readMap,
  visitedMap,
  onNavigateIndex,
}: CorridorProgressBarProps) {
  const activeStation = CORRIDOR_STATIONS[activeIndex] ?? CORRIDOR_STATIONS[0];
  const totalStations = CORRIDOR_STATIONS.length;
  const orderPadded = String(activeStation.orderNumber).padStart(2, '0');
  const openedCount = CORRIDOR_STATIONS.filter((s) => Boolean(readMap[s.id])).length;
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < totalStations - 1;

  return (
    <div
      role="navigation"
      aria-label="Birthday Letter Corridor progress and wayfinding"
      className="sticky top-[64px] sm:top-[70px] z-30 rounded-2xl border border-[#E6C79C]/35 bg-[#190711]/94 backdrop-blur-md px-3 sm:px-5 py-2 sm:py-2.5 shadow-[0_18px_40px_-16px_rgba(4,1,4,0.88)]"
    >
      <div className="flex items-center justify-between gap-2.5 sm:gap-3">
        {/* Left: Current Station Readout (e.g. "12 / 12 — ROHAN") */}
        <div className="flex items-baseline gap-2.5 sm:gap-3 min-w-0">
          <span className="font-display text-base sm:text-xl text-[#FAF2E5] tracking-wide tabular-nums whitespace-nowrap truncate">
            {orderPadded} / {totalStations} —{' '}
            <span className="text-[#F3D5AA] uppercase tracking-[0.08em] text-sm sm:text-lg">
              {activeStation.name}
            </span>
          </span>
          <span className="hidden md:inline text-xs text-[#D3BBC8] tabular-nums whitespace-nowrap shrink-0">
            {openedCount} of {totalStations} letters opened
          </span>
        </div>

        {/* Center: Compact 11-Station Wayfinding Scrubber */}
        <div className="hidden lg:flex items-center gap-1.5" aria-label="Jump to contributor station">
          {CORRIDOR_STATIONS.map((station, idx) => {
            const isCurrent = idx === activeIndex;
            const isRead = Boolean(readMap[station.id]);
            const isVisited = Boolean(visitedMap[station.id]);
            const hasCharacter = Boolean(DEVELOPED_CHARACTER_MAP[station.id]);

            return (
              <button
                key={station.id}
                type="button"
                onClick={() => onNavigateIndex(idx)}
                title={`${String(station.orderNumber).padStart(2, '0')} — ${station.name}${
                  isRead ? ' (Opened)' : hasCharacter ? ' (Animated guest)' : ' (Letter station)'
                }`}
                aria-label={`Scroll to station ${station.orderNumber}: ${station.name}`}
                aria-current={isCurrent ? 'step' : undefined}
                className={`min-w-[30px] h-8 rounded-lg text-[11px] font-medium tabular-nums transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C] ${
                  isCurrent
                    ? 'bg-[#E6C79C] text-[#1A0812] font-semibold px-2.5 shadow-[0_0_16px_rgba(230,199,156,0.45)]'
                    : isRead
                    ? 'bg-[#4E1A30]/85 text-[#F6DCE3] border border-[#E6C79C]/45 hover:bg-[#64223E]'
                    : isVisited
                    ? 'bg-[#2C1020]/90 text-[#E6C79C]/90 border border-[#E6C79C]/25 hover:border-[#E6C79C]/55'
                    : hasCharacter
                    ? 'bg-[#220B18]/80 text-[#D7C3CE] border border-white/14 hover:border-[#E6C79C]/45'
                    : 'bg-[#1A0913]/65 text-[#A792A0] border border-white/10 hover:border-[#F2B8C6]/35'
                }`}
              >
                {String(station.orderNumber).padStart(2, '0')}
              </button>
            );
          })}
        </div>

        {/* Right: Previous & Next Smooth Scroll Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onNavigateIndex(activeIndex - 1)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E6C79C]/35 text-[#F4DFC0] hover:bg-[#E6C79C]/12 disabled:opacity-35 disabled:cursor-not-allowed transition-colors text-xs tracking-[0.14em] uppercase whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
          >
            <ChevronLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Previous</span>
            <span className="sm:hidden">Prev</span>
          </button>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onNavigateIndex(activeIndex + 1)}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E6C79C]/16 border border-[#E6C79C]/45 text-[#FAF2E5] hover:bg-[#E6C79C]/26 disabled:opacity-35 disabled:cursor-not-allowed transition-colors text-xs tracking-[0.14em] uppercase whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C]"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Subtle continuous progress hairline along bottom edge */}
      <div className="mt-2 h-[2px] w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-[#F2B8C6] via-[#E6C79C] to-[#F5DFB6] transition-all duration-500 ease-out"
          style={{ width: `${((activeIndex + 1) / CORRIDOR_STATIONS.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
