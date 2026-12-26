import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  STORY_SECTION_ORDER,
  type ChronicleTocEntry,
  type StorySectionId,
} from '../../data/royalChronicle';
import { ChronicleSectionIllustration } from './ChronicleSectionIllustrations';

interface ChronicleTimelineRailProps {
  tocEntries: ChronicleTocEntry[];
  activeSectionId: StorySectionId | null;
  visitedSections: StorySectionId[];
  onSelectSection: (sectionId: StorySectionId) => void;
  onPrevSection: () => void;
  onNextSection: () => void;
  canPrevSection: boolean;
  canNextSection: boolean;
}

/**
 * Chronological Visual Timeline connecting all eight sections of WHERE IT ALL BEGAN.
 * Decorative champagne-gold connectors and bespoke illustrated markers highlight the
 * active section, place a quiet archival seal on explored sections, and keep future
 * sections clearly visible and directly navigable without competitive progress scores.
 */
export function ChronicleTimelineRail({
  tocEntries,
  activeSectionId,
  visitedSections,
  onSelectSection,
  onPrevSection,
  onNextSection,
  canPrevSection,
  canNextSection,
}: ChronicleTimelineRailProps) {
  const activeEntry = activeSectionId
    ? tocEntries.find((e) => e.section.id === activeSectionId) ?? null
    : null;

  return (
    <section
      aria-label="Chronological timeline of eight sections"
      className="mx-auto max-w-[1100px] rounded-2xl border border-[#C6A164]/28 bg-[#180A12]/88 px-3.5 sm:px-5 py-3.5 sm:py-4 shadow-[0_14px_34px_-16px_rgba(0,0,0,0.75)]"
    >
      {/* Top quiet location row + Previous/Next Section controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6C79C]/12">
        <div className="min-w-0 flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase">
          <span className="text-[#E6C79C] whitespace-nowrap shrink-0">
            {activeEntry
              ? `Section ${activeEntry.section.romanNumeral} of VIII`
              : 'Chronicle Index'}
          </span>
          <span aria-hidden="true" className="text-[#E6C79C]/40">
            ·
          </span>
          <span className="text-[#E9DCC9] truncate">
            {activeEntry
              ? `${activeEntry.section.title} — ${activeEntry.section.eventName}`
              : 'Eight moments · Select any chapter marker below'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onPrevSection}
            disabled={!canPrevSection}
            aria-label="Previous section"
            className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E6C79C]/25 bg-[#230E18]/80 text-[10px] tracking-[0.15em] uppercase text-[#EAD8BE] hover:border-[#E6C79C]/70 disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
            <span className="hidden sm:inline">Prev Section</span>
          </button>
          <button
            type="button"
            onClick={onNextSection}
            disabled={!canNextSection}
            aria-label="Next section"
            className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E6C79C]/25 bg-[#230E18]/80 text-[10px] tracking-[0.15em] uppercase text-[#EAD8BE] hover:border-[#E6C79C]/70 disabled:opacity-35 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="hidden sm:inline">Next Section</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#E6C79C]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable on mobile, full 8-marker illuminated timeline on desktop */}
      <div className="pt-3.5 overflow-x-auto pb-1">
        <div className="relative min-w-[680px] lg:min-w-0 grid grid-cols-8 gap-1.5 items-start">
          {/* Decorative continuous champagne-gold connecting line behind medallions */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[22px] left-[6.25%] right-[6.25%] h-px"
            style={{
              background:
                'linear-gradient(90deg, rgba(230,199,156,0.22) 0%, rgba(230,199,156,0.62) 50%, rgba(230,199,156,0.22) 100%)',
            }}
          />

          {STORY_SECTION_ORDER.map((secId, index) => {
            const entry = tocEntries.find((e) => e.section.id === secId);
            if (!entry) return null;

            const isCurrent = activeSectionId === secId;
            const isVisited = visitedSections.includes(secId);

            return (
              <div key={secId} className="relative flex flex-col items-center">
                {/* Tiny golden diamond filigree between adjacent markers */}
                {index < STORY_SECTION_ORDER.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[19px] -right-[4px] w-1.5 h-1.5 rotate-45 bg-[#C6A164]/55"
                  />
                )}

                <button
                  type="button"
                  onClick={() => onSelectSection(secId)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Section ${entry.section.romanNumeral}: ${entry.section.title} (${entry.section.eventName})${entry.section.displayDate ? ` — ${entry.section.displayDate}` : ''}`}
                  className="group relative flex flex-col items-center text-center w-full px-1 py-0.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C79C] cursor-pointer"
                >
                  {/* Illustrated Medallion Node */}
                  <span
                    className={`relative z-10 w-11 h-11 rounded-full flex items-center justify-center transition-all duration-200 ${
                      isCurrent
                        ? 'bg-[#F8EEDB] border-2 border-[#E6C79C] shadow-[0_0_18px_rgba(230,199,156,0.45)] scale-105'
                        : isVisited
                          ? 'bg-[#2C111E] border border-[#E6C79C]/65 group-hover:border-[#F3DCBA] group-hover:scale-105'
                          : 'bg-[#1D0B15] border border-[#E6C79C]/32 group-hover:border-[#E6C79C]/75 group-hover:scale-105'
                    }`}
                  >
                    <ChronicleSectionIllustration
                      motif={entry.section.motif}
                      accentHex={isCurrent ? entry.section.accentHex : '#DFBE83'}
                      variant="medallion"
                      className="w-8 h-8"
                    />

                    {/* Subtle archival seal for visited sections (non-current) */}
                    {isVisited && !isCurrent && (
                      <span
                        aria-hidden="true"
                        title="Explored"
                        className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#6E2133] border border-[#E6C79C]/80 flex items-center justify-center"
                      >
                        <Check className="w-2 h-2 text-[#F7E5C4]" strokeWidth={3} />
                      </span>
                    )}
                  </span>

                  {/* Roman Numeral & Event Title */}
                  <span
                    className={`mt-1.5 text-[10px] tracking-[0.2em] uppercase tabular-nums transition-colors ${
                      isCurrent
                        ? 'text-[#F6DFB7] font-semibold'
                        : isVisited
                          ? 'text-[#DFBE83]/90'
                          : 'text-[#CBBBA8]/75 group-hover:text-[#EAD4B0]'
                    }`}
                  >
                    {entry.section.romanNumeral}
                  </span>

                  <span
                    className={`mt-0.5 font-display text-[12px] leading-tight line-clamp-2 max-w-[116px] transition-colors ${
                      isCurrent
                        ? 'text-[#FFF6E8]'
                        : 'text-[#D6C5BA]/82 group-hover:text-[#F8EDE0]'
                    }`}
                  >
                    {entry.section.eventName}
                  </span>

                  {entry.section.displayDate && (
                    <span className="mt-0.5 text-[9px] tracking-[0.08em] text-[#E6C79C]/85 tabular-nums whitespace-nowrap">
                      {entry.section.displayDate}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
