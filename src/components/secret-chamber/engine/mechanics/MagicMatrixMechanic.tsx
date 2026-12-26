import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { ChamberPuzzleSpec, ChamberSubmissionPayload } from '../../../../../shared/chamber/puzzleTypes';

type Glyph = 'triangle' | 'circle' | 'hexagon';

interface MatrixCell {
  row: number;
  col: number;
  value: number;
  glyph: Glyph;
  locked: boolean;
}

interface Props {
  spec: ChamberPuzzleSpec;
  submitting: boolean;
  onDraftChange?: (draft: Record<string, unknown>) => void;
  onSubmit: (payload: ChamberSubmissionPayload) => void;
}

const GLYPH_META: Record<Glyph, { symbol: string; label: string }> = {
  triangle: { symbol: '△', label: 'Triangle' },
  circle: { symbol: '○', label: 'Circle' },
  hexagon: { symbol: '⬡', label: 'Hexagon' },
};

function buildInitialCells(spec: ChamberPuzzleSpec): MatrixCell[] {
  const anchors = spec.matrixConfig?.anchors ?? [];
  const list: MatrixCell[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const anchor = anchors.find((a) => a.row === r && a.col === c);
      list.push({
        row: r,
        col: c,
        value: anchor ? anchor.value : 0,
        glyph: anchor ? anchor.glyph : 'circle',
        locked: Boolean(anchor),
      });
    }
  }
  return list;
}

export function MagicMatrixMechanic({ spec, submitting, onDraftChange, onSubmit }: Props) {
  const [cells, setCells] = useState<MatrixCell[]>(() => buildInitialCells(spec));
  const [selectedCoord, setSelectedCoord] = useState<{ row: number; col: number }>({
    row: 0,
    col: 1,
  });

  const selectedCell = cells.find(
    (c) => c.row === selectedCoord.row && c.col === selectedCoord.col
  );

  const rowSums = [0, 1, 2].map((r) =>
    cells.filter((c) => c.row === r).reduce((sum, c) => sum + c.value, 0)
  );
  const colSums = [0, 1, 2].map((col) =>
    cells.filter((c) => c.col === col).reduce((sum, c) => sum + c.value, 0)
  );

  const updateSelectedCell = (patch: Partial<Pick<MatrixCell, 'value' | 'glyph'>>) => {
    setCells((prev) => {
      const next = prev.map((c) =>
        c.row === selectedCoord.row && c.col === selectedCoord.col && !c.locked
          ? { ...c, ...patch }
          : c
      );
      onDraftChange?.({ cells: next });
      return next;
    });
  };

  const resetLattice = () => {
    const fresh = buildInitialCells(spec);
    setCells(fresh);
    onDraftChange?.({ cells: fresh });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* 3x3 Lattice */}
        <div className="md:col-span-7 rounded-2xl border border-[#D4AF6A]/30 bg-[#0B0509] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[#BDA99E]">
            <span className="uppercase tracking-[0.14em] text-[#5EEAD4]">
              3×3 Sanctuary Lattice (Target Sum: 15)
            </span>
            <span className="tabular-nums font-mono">
              Col Sums: {colSums.join(' / ')}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {cells.map((cell) => {
              const isSelected =
                cell.row === selectedCoord.row && cell.col === selectedCoord.col;
              const g = GLYPH_META[cell.glyph];
              return (
                <button
                  key={`${cell.row}-${cell.col}`}
                  type="button"
                  onClick={() => setSelectedCoord({ row: cell.row, col: cell.col })}
                  aria-label={`Row ${cell.row + 1} Column ${cell.col + 1}, value ${cell.value || 'empty'}, glyph ${g.label}${cell.locked ? ', fixed anchor' : ''}`}
                  className={`min-h-[76px] sm:min-h-[84px] rounded-xl border flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                    cell.locked
                      ? isSelected
                        ? 'border-[#F5D896] bg-[#221116] text-[#F5D896]'
                        : 'border-[#D4AF6A]/35 bg-[#170A0F] text-[#E5C47E]'
                      : isSelected
                        ? 'border-[#5EEAD4] bg-[#0F2426] text-[#E6FFFA]'
                        : 'border-[#D4AF6A]/22 bg-[#11080D] text-[#F3E5C8] hover:border-[#D4AF6A]/55'
                  }`}
                >
                  <span className="font-mono text-xl sm:text-2xl tabular-nums">
                    {cell.value === 0 ? '?' : cell.value}
                  </span>
                  <span className="text-sm text-[#8DE2D8]" aria-hidden="true">
                    {g.symbol}
                  </span>
                  {cell.locked && (
                    <span className="text-[9px] tracking-[0.14em] uppercase opacity-75">
                      Fixed
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[#B5A399] pt-1">
            <span>Row Sums: {rowSums.join(' / ')}</span>
            <span>Diag Sum: {cells[0].value + cells[4].value + cells[8].value} / {cells[2].value + cells[4].value + cells[6].value}</span>
          </div>
        </div>

        {/* Active Socket Calibration Controls */}
        <div className="md:col-span-5 rounded-2xl border border-[#D4AF6A]/28 bg-[#12070C]/92 p-4 sm:p-5 space-y-4">
          <div className="border-b border-[#D4AF6A]/18 pb-2.5">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF6A]">
              Selected Socket ({selectedCoord.row + 1}, {selectedCoord.col + 1})
            </p>
            <p className="text-xs text-[#BDA99E] mt-0.5">
              {selectedCell?.locked
                ? 'This anchor is carved permanently in gilded brass.'
                : 'Set an unused numeral (1–9) and balance its row/column glyph.'}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#B5A399]">Numeral</p>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
                const active = selectedCell?.value === num;
                return (
                  <button
                    key={num}
                    type="button"
                    disabled={Boolean(selectedCell?.locked)}
                    onClick={() => updateSelectedCell({ value: num })}
                    className={`min-h-[42px] rounded-lg border font-mono text-sm tabular-nums transition-colors ${
                      selectedCell?.locked
                        ? 'border-[#D4AF6A]/12 bg-[#0B0407] text-[#695951] cursor-not-allowed'
                        : active
                          ? 'border-[#5EEAD4] bg-[#122D2E] text-[#E6FFFA] cursor-pointer'
                          : 'border-[#D4AF6A]/25 bg-[#0C0508] text-[#DFCFC5] hover:border-[#D4AF6A] cursor-pointer'
                    }`}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] tracking-[0.14em] uppercase text-[#B5A399]">Geometric Glyph</p>
            <div className="grid grid-cols-3 gap-2">
              {(['triangle', 'circle', 'hexagon'] as Glyph[]).map((gKey) => {
                const active = selectedCell?.glyph === gKey;
                const g = GLYPH_META[gKey];
                return (
                  <button
                    key={gKey}
                    type="button"
                    disabled={Boolean(selectedCell?.locked)}
                    onClick={() => updateSelectedCell({ glyph: gKey })}
                    className={`min-h-[44px] rounded-lg border text-xs flex flex-col items-center justify-center py-1 transition-colors ${
                      selectedCell?.locked
                        ? 'border-[#D4AF6A]/12 bg-[#0B0407] text-[#695951] cursor-not-allowed'
                        : active
                          ? 'border-[#FFF1CF] bg-[#36111D] text-[#FFF1CF] cursor-pointer'
                          : 'border-[#D4AF6A]/25 bg-[#0C0508] text-[#CBBBAE] hover:border-[#D4AF6A] cursor-pointer'
                    }`}
                  >
                    <span className="text-base">{g.symbol}</span>
                    <span className="text-[10px]">{g.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={resetLattice}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D4AF6A]/25 bg-[#100609] text-xs tracking-[0.14em] uppercase text-[#B5A399] hover:text-[#FFF1CF] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset Matrix</span>
        </button>

        <button
          type="button"
          disabled={submitting}
          onClick={() =>
            onSubmit({
              mechanic: 'magic-matrix',
              cells: cells.map(({ row, col, value, glyph }) => ({ row, col, value, glyph })),
            })
          }
          className="min-h-[46px] px-6 py-3 rounded-xl border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.18em] uppercase text-[#FFF3DA] hover:shadow-[0_0_24px_rgba(212,175,106,0.3)] disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Verifying Lattice…' : 'Seal Matrix of Nine'}
        </button>
      </div>
    </div>
  );
}
