import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  Columns2,
  FileSearch,
  GitMerge,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CHRONICLE_ORIGINAL_WITNESSES,
  CHRONICLE_ORIGINAL_WITNESS_CLUES,
  WITNESS_CROSS_REFERENCE_RELATIONS,
} from '../../../../../shared/chamber/chronicleClues';
import type { ChamberPuzzleSpec, ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';
import type { WitnessId } from '../../../../types/secretChamber';
import { chamberAudio } from '../../AudioController';

interface Props {
  spec: ChamberPuzzleSpec;
  submitting: boolean;
  onSaveArchiveState?: (payload: {
    inspectedWitnessIds: string[];
    crossReferenceNotes: Record<string, unknown>;
    reconstructionStage: number;
    submission?: ChamberSubmissionPayload;
  }) => Promise<{
    ok: boolean;
    archiveEvaluation?: { archiveResolved: boolean; recoveredWord: string | null; feedback: string };
    error?: string;
  }>;
  onDraftChange?: (draft: Record<string, unknown>) => void;
}

const WAX_SEAL_ICON_GLYPH: Record<string, string> = {
  Crescent: '☾',
  Quill: '✒',
  Compass: '◈',
  Keyhole: '⚷',
};

export function WitnessArchiveMechanic({
  spec,
  submitting,
  onSaveArchiveState,
  onDraftChange,
}: Props) {
  const reducedMotion = Boolean(useReducedMotion());

  const [activeTab, setActiveTab] = useState<'dossiers' | 'compare' | 'matrix' | 'drawers'>('dossiers');
  const [inspectedIds, setInspectedIds] = useState<WitnessId[]>(['snigdha']);
  const [focusedDossierId, setFocusedDossierId] = useState<WitnessId>('snigdha');

  // Side-by-Side Comparison picks
  const [compareLeftId, setCompareLeftId] = useState<WitnessId>('snigdha');
  const [compareRightId, setCompareRightId] = useState<WitnessId>('eva');

  // Cross-Reference Relation confirmations
  const [confirmedRelations, setConfirmedRelations] = useState<string[]>([]);

  // 4 Mahogany Desk Drawers (1-4)
  const [drawers, setDrawers] = useState<[WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null]>([
    null,
    null,
    null,
    null,
  ]);
  const [selectedCard, setSelectedCard] = useState<WitnessId | null>(null);

  const [archiveOutcome, setArchiveOutcome] = useState<{
    resolved: boolean;
    recoveredWord: string | null;
    feedback: string;
  } | null>(null);
  const [errorShake, setErrorShake] = useState(false);

  const focusedWitness =
    CHRONICLE_ORIGINAL_WITNESSES.find((w) => w.id === focusedDossierId) ??
    CHRONICLE_ORIGINAL_WITNESSES[0];
  const leftWitness =
    CHRONICLE_ORIGINAL_WITNESSES.find((w) => w.id === compareLeftId) ??
    CHRONICLE_ORIGINAL_WITNESSES[0];
  const rightWitness =
    CHRONICLE_ORIGINAL_WITNESSES.find((w) => w.id === compareRightId) ??
    CHRONICLE_ORIGINAL_WITNESSES[1];

  const placedSet = useMemo(() => new Set(drawers.filter(Boolean) as WitnessId[]), [drawers]);

  const emitDraft = (
    nextInspected: WitnessId[],
    nextRelations: string[],
    nextDrawers: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null]
  ) => {
    onDraftChange?.({
      inspectedIds: nextInspected,
      confirmedRelations: nextRelations,
      drawers: nextDrawers,
    });
  };

  const handleInspectDossier = (id: WitnessId) => {
    chamberAudio.playPaperMovement();
    setFocusedDossierId(id);
    setInspectedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      emitDraft(next, confirmedRelations, drawers);
      return next;
    });
  };

  const handleToggleRelation = (relId: string) => {
    chamberAudio.playPaperMovement();
    setConfirmedRelations((prev) => {
      const next = prev.includes(relId) ? prev.filter((x) => x !== relId) : [...prev, relId];
      emitDraft(inspectedIds, next, drawers);
      return next;
    });
  };

  const handleAssignDrawer = (witnessId: WitnessId, targetDrawerIdx: number) => {
    if (archiveOutcome?.resolved) return;
    chamberAudio.playPaperMovement();
    const next: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null] = [...drawers];
    const currentIdx = next.indexOf(witnessId);
    const displaced = next[targetDrawerIdx];
    if (currentIdx !== -1) {
      next[currentIdx] = displaced;
    }
    next[targetDrawerIdx] = witnessId;
    setDrawers(next);
    setSelectedCard(null);
    setArchiveOutcome(null);
    emitDraft(inspectedIds, confirmedRelations, next);
  };

  const handleTapDrawer = (drawerIdx: number) => {
    if (archiveOutcome?.resolved) return;
    const occupant = drawers[drawerIdx];
    if (selectedCard) {
      if (occupant === selectedCard) {
        setSelectedCard(null);
        return;
      }
      handleAssignDrawer(selectedCard, drawerIdx);
      return;
    }
    if (occupant) {
      chamberAudio.playPaperMovement();
      setSelectedCard(occupant);
    }
  };

  const handleRemoveFromDrawer = (drawerIdx: number) => {
    if (archiveOutcome?.resolved || !drawers[drawerIdx]) return;
    chamberAudio.playPaperMovement();
    const next: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null] = [...drawers];
    const removed = next[drawerIdx];
    next[drawerIdx] = null;
    setDrawers(next);
    if (selectedCard === removed) setSelectedCard(null);
    setArchiveOutcome(null);
    emitDraft(inspectedIds, confirmedRelations, next);
  };

  const handleResetDesk = () => {
    if (archiveOutcome?.resolved) return;
    chamberAudio.playPaperMovement();
    const empty: [WitnessId | null, WitnessId | null, WitnessId | null, WitnessId | null] = [
      null,
      null,
      null,
      null,
    ];
    setDrawers(empty);
    setSelectedCard(null);
    setArchiveOutcome(null);
    emitDraft(inspectedIds, confirmedRelations, empty);
  };

  const handleUnsealArchive = async () => {
    const submission: ChamberSubmissionPayload = {
      mechanic: 'witnesses-archive',
      drawers,
      confirmedRelations,
    };

    if (onSaveArchiveState) {
      const res = await onSaveArchiveState({
        inspectedWitnessIds: inspectedIds,
        crossReferenceNotes: {
          confirmedRelations,
          compareLeftId,
          compareRightId,
        },
        reconstructionStage: archiveOutcome?.resolved ? 2 : 1,
        submission,
      });

      if (!res.ok || !res.archiveEvaluation) {
        setArchiveOutcome({
          resolved: false,
          recoveredWord: null,
          feedback: res.error || 'Archive verification unavailable right now.',
        });
        return;
      }

      if (res.archiveEvaluation.archiveResolved) {
        chamberAudio.playDrawerSlide();
        window.setTimeout(() => chamberAudio.playUnlockChime(), 160);
        setArchiveOutcome({
          resolved: true,
          recoveredWord: res.archiveEvaluation.recoveredWord,
          feedback: res.archiveEvaluation.feedback,
        });
      } else {
        chamberAudio.playErrorThud();
        setErrorShake(true);
        setArchiveOutcome({
          resolved: false,
          recoveredWord: null,
          feedback: res.archiveEvaluation.feedback,
        });
        window.setTimeout(() => setErrorShake(false), 460);
      }
    }
  };

  const relationCheckPassedCount = confirmedRelations.length;

  return (
    <div className="space-y-6">
      {/* Provenance Distinction Banner */}
      <div className="rounded-2xl border border-[#9F1239]/50 bg-gradient-to-r from-[#260910] via-[#170609] to-[#12060A] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-[10px] tracking-[0.2em] uppercase text-[#FDA4AF]">
            Chronicle V-05 · Preserved Archival Case + Extension Engine
          </p>
          <p className="text-xs text-[#DFCFC5] leading-relaxed">
            Original approved dossiers (<strong>Snigdha, Eva, Oggy, Sheersh</strong>) &amp; crimson
            wax seals are preserved verbatim; Stage 3 personal Chronicle prompt awaits Irfan.
          </p>
        </div>
        <span className="text-[10px] tracking-[0.16em] uppercase px-2.5 py-1 rounded-md border border-[#E5C47E]/40 bg-[#1B0B0D] text-[#F5D896] tabular-nums">
          Dossiers {inspectedIds.length}/4 · Clues {relationCheckPassedCount}/4
        </span>
      </div>

      {/* Investigation Navigation Tabs (Accessible on Mobile & Desktop) */}
      <div
        role="tablist"
        aria-label="Witnesses Archive Investigation Modes"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2"
      >
        {[
          { id: 'dossiers', label: '1. Four Dossiers', icon: FileSearch },
          { id: 'compare', label: '2. Side-by-Side', icon: Columns2 },
          { id: 'matrix', label: '3. Clue Matrix', icon: GitMerge },
          { id: 'drawers', label: '4. Archive Lock', icon: KeyRound },
        ].map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                chamberAudio.playPaperMovement();
                setActiveTab(id as typeof activeTab);
              }}
              className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs tracking-[0.1em] uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                active
                  ? 'border-[#F5D896] bg-gradient-to-b from-[#3E131D] to-[#20080E] text-[#FFF1CF]'
                  : 'border-[#D4AF6A]/25 bg-[#120609] text-[#B9A49A] hover:border-[#D4AF6A]/60 hover:text-[#F3E5C8]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Four Individually Inspectable Dossiers */}
      {activeTab === 'dossiers' && (
        <section className="rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#1E0A0F] to-[#0D0406] p-5 sm:p-6 space-y-5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF6A]/20 pb-3">
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#E5C47E]">
                Original Witness Material · PUZZLE_01_WITNESSES
              </p>
              <h3 className="font-display text-2xl text-[#FFF1CF]">
                The Four Witness Dossiers
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('compare')}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#D4AF6A]/40 bg-[#17080B] text-[11px] tracking-[0.14em] uppercase text-[#F5D896] hover:border-[#FFF1CF] cursor-pointer"
            >
              Compare Side-by-Side
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {CHRONICLE_ORIGINAL_WITNESSES.map((w) => {
              const isFocused = focusedDossierId === w.id;
              const isInspected = inspectedIds.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => handleInspectDossier(w.id)}
                  className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer space-y-2 ${
                    isFocused
                      ? 'border-[#F5D896] bg-[#301018] shadow-[0_0_20px_rgba(212,175,106,0.28)]'
                      : 'border-[#D4AF6A]/30 bg-[#15070A] hover:border-[#D4AF6A]/65'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="w-7 h-7 rounded-full bg-[#8B1E2F] border border-[#F5D896]/60 flex items-center justify-center text-sm text-[#FFF1CF]">
                      {WAX_SEAL_ICON_GLYPH[w.waxMark] ?? '✦'}
                    </span>
                    {isInspected && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <p className="font-display text-xl text-[#FFF1CF]">{w.name}</p>
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#C9B3A6]">
                      {w.waxMark} Seal
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Focused Dossier Close-Up Card */}
          <div className="rounded-xl border border-[#E5C47E]/40 bg-[#120508] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-[#8B1E2F] border-2 border-[#F5D896]/70 flex items-center justify-center text-lg text-[#FFF1CF]">
                  {WAX_SEAL_ICON_GLYPH[focusedWitness.waxMark]}
                </span>
                <div>
                  <p className="text-[10px] tracking-[0.16em] uppercase text-[#D4AF6A]">
                    Dossier Folio · {focusedWitness.waxMark} Crimson Wax
                  </p>
                  <h4 className="font-display text-2xl text-[#FFF1CF]">{focusedWitness.name}</h4>
                </div>
              </div>
              <span className="text-[10px] tracking-[0.14em] uppercase px-2.5 py-1 rounded border border-[#9F1239]/50 bg-[#250910] text-[#FECDD3]">
                Original Witness Record
              </span>
            </div>

            <p className="text-sm text-[#E7D8CB] leading-relaxed italic border-l-2 border-[#9F1239] pl-3">
              “{focusedWitness.epigraph}”
            </p>

            <div className="space-y-1.5 pt-1">
              <p className="text-[10px] tracking-[0.16em] uppercase text-[#B59F95]">
                Clues Referencing {focusedWitness.name}:
              </p>
              <ul className="space-y-1.5">
                {WITNESS_CROSS_REFERENCE_RELATIONS.filter(
                  (r) => r.sourceWitness === focusedWitness.id || r.targetWitness === focusedWitness.id
                ).map((rel) => (
                  <li
                    key={rel.id}
                    className="text-xs text-[#DFCFC5] bg-[#19090D] border border-[#D4AF6A]/18 rounded-lg px-3 py-2"
                  >
                    <span className="text-[#D4AF6A] font-semibold mr-2">0{rel.clueNumber}.</span>
                    {rel.clueText}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: Side-by-Side Comparison View */}
      {activeTab === 'compare' && (
        <section className="rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#1E0A0F] to-[#0D0406] p-5 sm:p-6 space-y-5 shadow-2xl">
          <div className="border-b border-[#D4AF6A]/20 pb-3">
            <p className="text-[10px] tracking-[0.18em] uppercase text-[#5EEAD4]">
              Chronicle Extension · Side-by-Side Evidence Table
            </p>
            <h3 className="font-display text-2xl text-[#FFF1CF]">
              Witness Dossier Comparison
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { side: 'Left Folio', value: compareLeftId, setter: setCompareLeftId, item: leftWitness },
              { side: 'Right Folio', value: compareRightId, setter: setCompareRightId, item: rightWitness },
            ].map((col) => (
              <div
                key={col.side}
                className="rounded-xl border border-[#D4AF6A]/35 bg-[#120609] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] tracking-[0.16em] uppercase text-[#D4AF6A]">
                    {col.side}
                  </span>
                  <select
                    aria-label={`Select witness for ${col.side}`}
                    value={col.value}
                    onChange={(e) => {
                      chamberAudio.playPaperMovement();
                      col.setter(e.target.value as WitnessId);
                    }}
                    className="rounded-lg border border-[#D4AF6A]/45 bg-[#1E0B10] px-2.5 py-1.5 text-xs text-[#FFF1CF]"
                  >
                    {CHRONICLE_ORIGINAL_WITNESSES.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({w.waxMark})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-full bg-[#8B1E2F] border border-[#F5D896]/60 flex items-center justify-center text-sm text-[#FFF1CF]">
                    {WAX_SEAL_ICON_GLYPH[col.item.waxMark]}
                  </span>
                  <div>
                    <p className="font-display text-xl text-[#FFF1CF]">{col.item.name}</p>
                    <p className="text-[11px] text-[#B59F95]">{col.item.waxMark} Crimson Wax</p>
                  </div>
                </div>

                <p className="text-xs text-[#D8C9BC] leading-relaxed">{col.item.epigraph}</p>

                <div className="space-y-1 pt-1 border-t border-[#D4AF6A]/15">
                  {WITNESS_CROSS_REFERENCE_RELATIONS.filter(
                    (r) => r.sourceWitness === col.item.id || r.targetWitness === col.item.id
                  ).map((rel) => (
                    <p key={rel.id} className="text-[11px] text-[#DFCFC5]">
                      <span className="text-[#E5C47E]">Clue 0{rel.clueNumber}:</span> {rel.clueText}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Cross-Reference Connection Matrix */}
      {activeTab === 'matrix' && (
        <section className="rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#1E0A0F] to-[#0D0406] p-5 sm:p-6 space-y-4 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF6A]/20 pb-3">
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#5EEAD4]">
                Chronicle Extension · Relational Deduction Ledger
              </p>
              <h3 className="font-display text-2xl text-[#FFF1CF]">
                Cross-Reference Connections
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('drawers')}
              className="min-h-[38px] px-3 py-1.5 rounded-lg border border-[#E5C47E]/50 bg-[#2A0E15] text-[11px] tracking-[0.14em] uppercase text-[#FFF1CF] cursor-pointer"
            >
              Proceed to Drawers
            </button>
          </div>

          <p className="text-xs text-[#CBBBAE] leading-relaxed">
            Verify each directional ordering rule derived from the four preserved witness clues before
            unsealing the mahogany drawers.
          </p>

          <div className="space-y-2.5">
            {WITNESS_CROSS_REFERENCE_RELATIONS.map((rel) => {
              const checked = confirmedRelations.includes(rel.id);
              return (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => handleToggleRelation(rel.id)}
                  aria-pressed={checked}
                  className={`w-full text-left rounded-xl border p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                    checked
                      ? 'border-[#5EEAD4]/60 bg-[#0A191A]'
                      : 'border-[#D4AF6A]/25 bg-[#13060A] hover:border-[#D4AF6A]/60'
                  }`}
                >
                  <span
                    className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center border shrink-0 text-xs ${
                      checked
                        ? 'border-[#5EEAD4] bg-[#0D2E30] text-[#5EEAD4]'
                        : 'border-[#D4AF6A]/45 text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <div className="space-y-1 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] tracking-[0.15em] uppercase text-[#E5C47E]">
                        Constraint 0{rel.clueNumber} · {rel.relationType.replace('-', ' ')}
                      </span>
                      <span className="text-[10px] tracking-[0.14em] uppercase text-[#9E8B80]">
                        Original Witness Clue
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#EFE3D7] leading-relaxed">
                      {rel.clueText}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: Chronological Drawer Reconstruction & Multi-Stage Archive Lock */}
      {activeTab === 'drawers' && (
        <motion.section
          animate={errorShake && !reducedMotion ? { x: [-6, 6, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-2xl border border-[#D4AF6A]/40 bg-gradient-to-b from-[#210A0E] to-[#0D0406] p-5 sm:p-6 space-y-5 shadow-2xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF6A]/20 pb-3">
            <div>
              <p className="text-[10px] tracking-[0.18em] uppercase text-[#D4AF6A]">
                Original Mechanics Preserved · Mahogany Desk Drawers 1–4
              </p>
              <h3 className="font-display text-2xl text-[#FFF1CF]">
                Chronological Reconstruction &amp; Archive Lock
              </h3>
            </div>
            {!archiveOutcome?.resolved && (
              <button
                type="button"
                onClick={handleResetDesk}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4AF6A]/35 bg-[#15070A] text-[11px] tracking-[0.14em] uppercase text-[#DFCFC5] hover:text-[#FFF1CF] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 text-[#D4AF6A]" aria-hidden="true" />
                <span>Reset Desk</span>
              </button>
            )}
          </div>

          {/* Witness Envelope Selection Tray */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CHRONICLE_ORIGINAL_WITNESSES.map((w) => {
              const placedIdx = drawers.indexOf(w.id);
              const isPlaced = placedSet.has(w.id);
              const isSelected = selectedCard === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={Boolean(archiveOutcome?.resolved)}
                  onClick={() => {
                    chamberAudio.playPaperMovement();
                    setSelectedCard((curr) => (curr === w.id ? null : w.id));
                  }}
                  aria-pressed={isSelected}
                  className={`min-h-[68px] rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#FFF1CF] bg-[#36111A]'
                      : isPlaced
                        ? 'border-[#D4AF6A]/25 bg-[#120609] opacity-70'
                        : 'border-[#D4AF6A]/50 bg-[#1D090E] hover:border-[#F5D896]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-lg text-[#FFF1CF]">{w.name}</span>
                    <span className="text-xs text-[#F5D896]">
                      {archiveOutcome?.resolved ? w.hiddenLetter : WAX_SEAL_ICON_GLYPH[w.waxMark]}
                    </span>
                  </div>
                  <p className="text-[10px] tracking-[0.14em] uppercase text-[#B59F95] mt-1">
                    {isPlaced ? `Drawer 0${placedIdx + 1}` : `${w.waxMark} Seal`}
                  </p>
                </button>
              );
            })}
          </div>

          {/* 4 Drawers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((idx) => {
              const assigned = drawers[idx];
              const witness = CHRONICLE_ORIGINAL_WITNESSES.find((w) => w.id === assigned) ?? null;
              return (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleTapDrawer(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTapDrawer(idx);
                    }
                  }}
                  className={`rounded-xl border p-4 min-h-[108px] flex flex-col justify-between transition-colors cursor-pointer ${
                    archiveOutcome?.resolved
                      ? 'border-[#E5C47E] bg-[#2D1812]'
                      : selectedCard
                        ? 'border-[#F5D896]/75 bg-[#2A1015]'
                        : witness
                          ? 'border-[#D4AF6A]/55 bg-[#1B090C]'
                          : 'border-dashed border-[#D4AF6A]/30 bg-[#100507]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF6A]">
                      Drawer 0{idx + 1}
                    </span>
                    {archiveOutcome?.resolved && witness && (
                      <span className="w-7 h-7 rounded-full border border-[#F5D896] bg-[#3E1C14] flex items-center justify-center font-display text-base text-[#FFF3DA]">
                        {witness.hiddenLetter}
                      </span>
                    )}
                  </div>

                  {witness ? (
                    <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-[#D4AF6A]/35 bg-[#260D11] px-3 py-2">
                      <div>
                        <p className="font-display text-xl text-[#FFF1CF]">{witness.name}</p>
                        <p className="text-[10px] tracking-[0.14em] uppercase text-[#B59F95]">
                          {witness.waxMark} Seal
                        </p>
                      </div>
                      {!archiveOutcome?.resolved && (
                        <button
                          type="button"
                          aria-label={`Remove ${witness.name} from Drawer ${idx + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFromDrawer(idx);
                          }}
                          className="min-h-[32px] min-w-[32px] rounded border border-[#D4AF6A]/30 bg-[#140609] flex items-center justify-center text-[#C8B9AE] hover:text-[#FFF1CF]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-[#8D776F] pt-3">
                      {selectedCard
                        ? `Tap to assign ${CHRONICLE_ORIGINAL_WITNESSES.find((w) => w.id === selectedCard)?.name}`
                        : 'Select a witness above, then tap drawer'}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {!archiveOutcome?.resolved && (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#C9B3A6]">
                {relationCheckPassedCount < 4
                  ? `Confirm all 4 clues in Tab 3 (${relationCheckPassedCount}/4) & place all 4 witnesses.`
                  : 'All 4 clues confirmed. Arrange drawers 1–4 and unseal.'}
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleUnsealArchive()}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#491524] to-[#240911] text-xs tracking-[0.16em] uppercase text-[#FFF1CF] hover:border-[#FFF1CF] disabled:opacity-60 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F5D896]" aria-hidden="true" />
                <span>{submitting ? 'Verifying…' : 'Unseal Four-Drawer Lock'}</span>
              </button>
            </div>
          )}

          {archiveOutcome && (
            <div
              role="status"
              className={`rounded-xl border p-4 space-y-2 text-xs sm:text-sm ${
                archiveOutcome.resolved
                  ? 'border-[#E5C47E]/70 bg-[#25120F] text-[#FFF1CF]'
                  : 'border-[#FCA5A5]/45 bg-[#26090F] text-[#FECDD3]'
              }`}
            >
              {archiveOutcome.resolved && archiveOutcome.recoveredWord && (
                <div className="flex items-center justify-between border-b border-[#D4AF6A]/25 pb-2">
                  <span className="text-[11px] tracking-[0.18em] uppercase text-[#5EEAD4]">
                    Original Cipher Recovered
                  </span>
                  <span className="font-display text-2xl tracking-[0.25em] text-[#F5DC9B]">
                    {archiveOutcome.recoveredWord}
                  </span>
                </div>
              )}
              <p className="leading-relaxed">{archiveOutcome.feedback}</p>
            </div>
          )}
        </motion.section>
      )}

      {/* Multi-Stage Final Archive Status (Preserved Original Material vs Owner-Content Slot) */}
      <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#120609] p-5 space-y-3">
        <p className="text-[10px] tracking-[0.2em] uppercase text-[#D4AF6A]">
          Multi-Stage Final Archive Lock · Provenance Separation
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl border border-[#D4AF6A]/25 bg-[#19090D] p-3 space-y-1">
            <span className="text-[10px] tracking-[0.15em] uppercase text-[#5EEAD4]">
              Stage 1 · Original Material
            </span>
            <p className="text-[#FFF1CF] font-medium">Dossiers &amp; Clues</p>
            <p className="text-[#B59F95]">{inspectedIds.length}/4 inspected verbatim</p>
          </div>
          <div className="rounded-xl border border-[#D4AF6A]/25 bg-[#19090D] p-3 space-y-1">
            <span className="text-[10px] tracking-[0.15em] uppercase text-[#5EEAD4]">
              Stage 2 · Archive Lock
            </span>
            <p className="text-[#FFF1CF] font-medium">4-Drawer KEYS Cipher</p>
            <p className="text-[#B59F95]">
              {archiveOutcome?.resolved ? 'Recovered: KEYS' : 'Awaiting drawer solution'}
            </p>
          </div>
          <div className="rounded-xl border border-dashed border-[#E5C47E]/45 bg-[#14060A] p-3 space-y-1">
            <span className="text-[10px] tracking-[0.15em] uppercase text-[#E5C47E] flex items-center gap-1">
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Stage 3 · Owner Lock</span>
            </span>
            <p className="text-[#FFF1CF] font-medium">Chronicle Personal Q&amp;A</p>
            <p className="text-[#9E8B80]">awaiting_owner_content</p>
          </div>
        </div>
        <div className="flex items-start gap-2 text-[11px] text-[#B59F95] pt-1">
          <ShieldAlert className="w-3.5 h-3.5 text-[#E5C47E] shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {spec.chronicleFrame?.ownerPromptSlotSummary} Never uses contributor birthday letters as
            witness statements.
          </span>
        </div>
      </div>
    </div>
  );
}
