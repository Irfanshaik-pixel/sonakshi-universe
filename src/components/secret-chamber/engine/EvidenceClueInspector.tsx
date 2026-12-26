import { BookOpen, CheckCircle2, Eye, KeyRound, X } from 'lucide-react';
import type { PuzzleHotspotSpec } from '../../../../shared/chamber/puzzleTypes';
import { WING_ONE_RELICS_BY_LEVEL } from '../../../../shared/chamber/puzzleEvaluators';

interface EvidenceClueInspectorProps {
  wingId: number;
  levelNumber: number;
  hotspots: PuzzleHotspotSpec[];
  activeHotspot: PuzzleHotspotSpec | null;
  discoveredIds: string[];
  collectedWingOneRelics: Record<string, string>;
  onCloseInspection: () => void;
  onSelectEvidenceHotspot: (hs: PuzzleHotspotSpec) => void;
}

export function EvidenceClueInspector({
  wingId,
  levelNumber,
  hotspots,
  activeHotspot,
  discoveredIds,
  collectedWingOneRelics,
  onCloseInspection,
  onSelectEvidenceHotspot,
}: EvidenceClueInspectorProps) {
  const discoveredHotspots = hotspots.filter((h) => discoveredIds.includes(h.id));
  const relicEntries = Object.entries(collectedWingOneRelics);

  return (
    <aside className="space-y-4">
      {/* Close-Up Inspection Lens Panel */}
      {activeHotspot && (
        <section
          aria-label="Close-up object inspection"
          className="rounded-2xl border border-[#E5C47E]/45 bg-gradient-to-b from-[#1D0C12] to-[#0D0508] p-5 space-y-3 shadow-xl"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[#D4AF6A]/18 pb-3">
            <div>
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#5EEAD4]">
                Close-Up Inspection · {activeHotspot.label}
              </p>
              <h3 className="font-display text-xl text-[#FFF1CF] mt-0.5">
                {activeHotspot.inspectTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={onCloseInspection}
              aria-label="Close inspection panel"
              className="min-h-[40px] min-w-[40px] rounded-lg border border-[#D4AF6A]/25 bg-[#12060A] text-[#CBBBAE] hover:text-[#FFF1CF] flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-[#BDA99E] leading-relaxed">{activeHotspot.inspectSummary}</p>
          <blockquote className="rounded-xl border border-[#D4AF6A]/25 bg-[#090305] p-3.5 text-sm text-[#F5E7CC] leading-relaxed italic">
            {activeHotspot.inspectDetail}
          </blockquote>

          <div className="flex items-center gap-2 text-xs text-[#A7F3D0]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Recorded to Evidence Folio: {activeHotspot.evidenceTitle}</span>
          </div>
        </section>
      )}

      {/* Room Evidence Folio */}
      <section
        aria-label="Collected evidence and clues"
        className="rounded-2xl border border-[#D4AF6A]/25 bg-[#11060B]/92 p-5 space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#D4AF6A]/15 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#D4AF6A]" aria-hidden="true" />
            <h3 className="text-xs tracking-[0.18em] uppercase text-[#F5D896]">
              Evidence &amp; Clues Folio
            </h3>
          </div>
          <span className="text-xs tabular-nums text-[#B5A399]">
            {discoveredHotspots.length} / {hotspots.length}
          </span>
        </div>

        {discoveredHotspots.length === 0 ? (
          <p className="text-xs text-[#9E8B80] leading-relaxed">
            Select glowing objects inside the architectural chamber above to examine inscriptions, transcripts, and physical mechanisms.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {discoveredHotspots.map((hs) => (
              <li key={hs.id}>
                <button
                  type="button"
                  onClick={() => onSelectEvidenceHotspot(hs)}
                  className="w-full text-left rounded-xl border border-[#D4AF6A]/22 bg-[#0B0407] hover:border-[#E5C47E]/55 p-3 transition-colors cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#F5E7CC]">{hs.evidenceTitle}</span>
                    <Eye className="w-3.5 h-3.5 text-[#5EEAD4] shrink-0" aria-hidden="true" />
                  </div>
                  <p className="text-xs text-[#BDA99E] leading-relaxed">{hs.evidenceExcerpt}</p>
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* Wing I Cross-Level Relic Carryover for Level 7 Architect's Gambit */}
        {wingId === 1 && (levelNumber === 7 || relicEntries.length > 0) && (
          <div className="pt-3 border-t border-[#D4AF6A]/18 space-y-2">
            <div className="flex items-center gap-2 text-[11px] tracking-[0.16em] uppercase text-[#5EEAD4]">
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Wing I Archive Fragments ({relicEntries.length}/6)</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {[1, 2, 3, 4, 5, 6].map((lvl) => {
                const meta = WING_ONE_RELICS_BY_LEVEL[lvl];
                const val = collectedWingOneRelics[String(lvl)];
                return (
                  <div
                    key={lvl}
                    className={`rounded-lg border px-2.5 py-2 ${
                      val
                        ? 'border-[#5EEAD4]/40 bg-[#0A1819] text-[#D2FBF4]'
                        : 'border-[#D4AF6A]/15 bg-[#090305] text-[#7D6C63]'
                    }`}
                  >
                    <div className="text-[10px] uppercase tracking-[0.14em] opacity-80">
                      I-0{lvl} · {meta.label}
                    </div>
                    <div className="font-mono tabular-nums text-xs mt-0.5">
                      {val ? val : 'Unclaimed'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </aside>
  );
}
