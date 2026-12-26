import { useState } from 'react';
import { Clock, GitBranch, Layers, Lock, ShieldAlert, Sparkles } from 'lucide-react';
import {
  resolveChronicleClueStates,
  type ResolvedChronicleClueNode,
} from '../../../../shared/chamber/chronicleClues';
import type { ChamberPuzzleSpec } from '../../../../shared/chamber/puzzleTypes';
import { chamberAudio } from '../AudioController';

interface Props {
  spec: ChamberPuzzleSpec;
  wingFiveUnlocked: boolean;
  completedLevelNumbers: number[];
  discoveredEvidenceIds: string[];
}

/**
 * Architectural & Interconnected Clue Room for Wing V — The Chronicle of Us
 * (V-01..V-04, V-06 Structural Environments, plus V-07 The Final Fragment Synthesis).
 * Strictly preserves zero fabricated personal memories, private dialogue, or answers
 * while surfacing multi-stage mechanics and live cross-level clue linkages.
 */
export function ChronicleStructuralRoom({
  spec,
  wingFiveUnlocked,
  completedLevelNumbers,
  discoveredEvidenceIds,
}: Props) {
  const frame = spec.chronicleFrame;
  const [selectedStationId, setSelectedStationId] = useState<string>(
    frame?.architecturalStations[0]?.stationId ?? ''
  );

  const clueStates: ResolvedChronicleClueNode[] = resolveChronicleClueStates({
    wingFiveUnlocked,
    completedLevelNumbers,
    discoveredEvidenceIds,
  });

  const activeStation =
    frame?.architecturalStations.find((s) => s.stationId === selectedStationId) ??
    frame?.architecturalStations[0];

  const isFinalSynthesis = spec.mechanic === 'chronicle-final-synthesis';
  const relevantNodes = isFinalSynthesis
    ? clueStates
    : clueStates.filter(
        (n) =>
          n.levelNumber === spec.levelNumber ||
          n.crossLevelConnections.includes(spec.puzzleId) ||
          (frame?.connectedClueIds.includes(n.evidenceId) ?? false)
      );

  return (
    <div className="space-y-5">
      {/* Dark Mahogany & Crimson Chronicle Frame */}
      <div className="rounded-2xl border border-[#9F1239]/55 bg-gradient-to-b from-[#230B10] via-[#140609] to-[#080305] p-5 sm:p-7 space-y-5 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF6A]/20 pb-4">
          <div className="space-y-1">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#FDA4AF] flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-[#E5C47E]" aria-hidden="true" />
              <span>{frame?.environmentSubtitle ?? 'Chronicle Environment'}</span>
            </p>
            <h3 className="font-display text-2xl text-[#FFF1CF]">
              {isFinalSynthesis
                ? 'Master Chronicle Multi-Stage Synthesis'
                : `${spec.code} · Architectural Puzzle Matrix`}
            </h3>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#F5D896] border border-[#D4AF6A]/40 bg-[#18070B] px-3 py-1.5 rounded-lg">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>awaiting_owner_content</span>
          </span>
        </div>

        {/* Interactive Architectural Stations (Mahogany Compartments / Gallery Vitrines / Lecterns) */}
        {frame && frame.architecturalStations.length > 0 && (
          <div className="space-y-3">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#D4AF6A]">
              Inspectable Room Stations
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {frame.architecturalStations.map((st) => {
                const isSelected = activeStation?.stationId === st.stationId;
                return (
                  <button
                    key={st.stationId}
                    type="button"
                    onClick={() => {
                      chamberAudio.playPaperMovement();
                      setSelectedStationId(st.stationId);
                    }}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'border-[#F5D896] bg-[#301017]'
                        : 'border-[#D4AF6A]/25 bg-[#120609] hover:border-[#D4AF6A]/60'
                    }`}
                  >
                    <span className="text-[10px] tracking-[0.14em] uppercase text-[#E5C47E]">
                      {st.category.replace(/-/g, ' ')}
                    </span>
                    <p className="text-xs font-medium text-[#FFF1CF]">{st.title}</p>
                  </button>
                );
              })}
            </div>

            {activeStation && (
              <div className="rounded-xl border border-[#D4AF6A]/28 bg-[#120508] p-4 space-y-1">
                <p className="text-xs font-medium text-[#F5D896]">{activeStation.title}</p>
                <p className="text-xs text-[#D6C7BC] leading-relaxed">{activeStation.role}</p>
              </div>
            )}
          </div>
        )}

        {/* Multi-Stage Puzzle Pipeline */}
        {frame && (
          <div className="space-y-3">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#D4AF6A] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Multi-Stage Chronicle Mechanism</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {frame.multiStageArchitecture.map((st) => (
                <div
                  key={st.stageId}
                  className="rounded-xl border border-dashed border-[#D4AF6A]/35 bg-[#0F0507] p-4 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-[10px] tracking-[0.16em] uppercase text-[#C9B3A6]">
                    <span>Stage 0{st.stageNumber}</span>
                    <Sparkles className="w-3 h-3 text-[#E5C47E]" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-medium text-[#FFF1CF]">{st.label}</p>
                  <p className="text-[11px] text-[#FDA4AF]">{st.mechanismType}</p>
                  <p className="text-[11px] text-[#9E8B80] leading-relaxed">
                    {st.structuralDescription}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interconnected Chronicle Clue Engine Live Dependency Graph */}
        <div className="rounded-xl border border-[#D4AF6A]/30 bg-[#100407] p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#5EEAD4] flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isFinalSynthesis
                  ? 'Six-Fragment Cross-Level Synthesis Matrix (V-01..V-06 → V-07)'
                  : 'Connected Chronicle Evidence Graph'}
              </span>
            </p>
            <span className="text-[10px] tracking-[0.14em] uppercase text-[#B59F95]">
              {relevantNodes.length} Linked Nodes
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {relevantNodes.map((node) => (
              <div
                key={node.evidenceId}
                className="rounded-lg border border-[#D4AF6A]/22 bg-[#18080B] p-3 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-[#E5C47E]">{node.evidenceId}</span>
                  <span
                    className={`text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded border ${
                      node.effectiveStatus === 'verified'
                        ? 'border-[#5EEAD4]/50 bg-[#0B2223] text-[#5EEAD4]'
                        : node.effectiveStatus === 'discovered'
                          ? 'border-[#F5D896]/50 bg-[#26140D] text-[#F5D896]'
                          : 'border-[#D4AF6A]/25 bg-[#120609] text-[#B59F95]'
                    }`}
                  >
                    {node.effectiveStatus}
                  </span>
                </div>
                <p className="font-medium text-[#FFF1CF]">{node.title}</p>
                <p className="text-[11px] text-[#9E8B80]">
                  Depends on:{' '}
                  {node.dependencies.length > 0 ? node.dependencies.join(', ') : 'None (Root Node)'}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Strict Zero-Fabrication & Seal Guard Notice */}
        <div className="rounded-xl border border-[#E5C47E]/30 bg-[#16070B] p-4 flex items-start gap-3 text-xs text-[#CBBBAE]">
          <ShieldAlert className="w-4 h-4 text-[#E5C47E] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="text-[#F5D896] font-medium">
              Zero Invented Personal Memories · Chronicle Readiness Guard
            </p>
            <p className="leading-relaxed">
              Target owner content: {frame?.ownerPromptSlotSummary}. Incomplete Chronicle rooms
              never fabricate memories or prematurely grant the Seal of the Chronicle.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
