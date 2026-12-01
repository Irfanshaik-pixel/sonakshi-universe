import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
import {
  PUZZLE_04_EXPECTED_CELLS,
  PUZZLE_04_GRID,
  validatePuzzle04,
} from '../../../data/levelOnePuzzles';
import { useSecretChamber } from '../ProgressManager';
import { chamberAudio } from '../AudioController';
import { PuzzleShell } from './PuzzleShell';

export function Puzzle04Grid() {
  const navigate = useNavigate();
  const {
    getPuzzleStatus,
    workingState,
    updateWorkingState,
    solvePuzzle,
    triggerZaraReaction,
  } = useSecretChamber();

  const status = getPuzzleStatus(4);
  const isAlreadySolved = status === 'SOLVED';

  const [selectedCells, setSelectedCells] = useState<Array<{ row: number; col: number }>>(() =>
    isAlreadySolved
      ? PUZZLE_04_EXPECTED_CELLS.map((c) => ({ row: c.row, col: c.col }))
      : workingState.puzzle4SelectedCells
  );
  const [errorShake, setErrorShake] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [justSolved, setJustSolved] = useState(isAlreadySolved);

  const syncSelection = (next: Array<{ row: number; col: number }>) => {
    const sorted = [...next].sort((a, b) => a.col - b.col);
    setSelectedCells(sorted);
    updateWorkingState({ puzzle4SelectedCells: sorted });
    setFeedbackError(null);
  };

  const handleCellClick = (row: number, col: number) => {
    if (justSolved) return;
    const ch = PUZZLE_04_GRID[row]?.[col];
    if (!ch || ch === '·') return;

    chamberAudio.playPaperMovement();
    const existingForCol = selectedCells.find((c) => c.col === col);
    if (existingForCol && existingForCol.row === row) {
      syncSelection(selectedCells.filter((c) => c.col !== col));
      return;
    }
    const withoutCol = selectedCells.filter((c) => c.col !== col);
    syncSelection([...withoutCol, { row, col }]);
  };

  const handleClear = () => {
    if (justSolved) return;
    chamberAudio.playPaperMovement();
    syncSelection([]);
  };

  const handleSubmit = () => {
    if (justSolved) return;
    if (selectedCells.length < 6) {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError('Select one ink glyph from each of the six columns before sealing.');
      window.setTimeout(() => setErrorShake(false), 450);
      return;
    }

    if (validatePuzzle04(selectedCells)) {
      chamberAudio.playWaxSealBreak();
      window.setTimeout(() => chamberAudio.playUnlockChime(), 160);
      setJustSolved(true);
      setFeedbackError(null);
      solvePuzzle(4, 'MIRROR');
      triggerZaraReaction(
        'celebrating',
        'correct',
        'MIRROR. Only the top ink survived the rain — and you spotted all six.',
        4600
      );
    } else {
      chamberAudio.playErrorThud();
      setErrorShake(true);
      setFeedbackError(
        'Not every column is reading from its highest surviving letter. Inspect from top to bottom.'
      );
      triggerZaraReaction('sarcastic', 'incorrect', undefined, 3000);
      window.setTimeout(() => setErrorShake(false), 480);
    }
  };

  const getColSelection = (col: number) => selectedCells.find((c) => c.col === col) || null;

  return (
    <PuzzleShell puzzleId={4}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Cork & Brass Evidence Board with Interactive 5x6 Parchment Grid */}
        <section className="lg:col-span-7 rounded-2xl border border-[#D4AF6A]/35 bg-gradient-to-b from-[#2A1710] to-[#130907] p-5 sm:p-7 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A]">
              Pinned Torn Dispatch · 5 Rows × 6 Columns
            </p>
            {!justSolved && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#C8B9AE] hover:text-[#F3E5C8] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3 text-[#D4AF6A]" />
                <span>Clear Selection</span>
              </button>
            )}
          </div>

          {/* Weathered Parchment Sheet Pinned to Corkboard */}
          <motion.div
            animate={errorShake ? { x: [-7, 7, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.42 }}
            className="relative rounded-xl border border-[#C69F59]/60 bg-gradient-to-b from-[#EFE0BE] via-[#E5CFA4] to-[#D4BA89] p-4 sm:p-7 shadow-[inset_0_0_40px_rgba(92,54,24,0.28)]"
          >
            {/* Brass corner thumbtacks */}
            <span className="absolute top-2.5 left-2.5 w-3 h-3 rounded-full bg-[#B9914C] border border-[#3E2411]" />
            <span className="absolute top-2.5 right-2.5 w-3 h-3 rounded-full bg-[#B9914C] border border-[#3E2411]" />
            <span className="absolute bottom-2.5 left-2.5 w-3 h-3 rounded-full bg-[#B9914C] border border-[#3E2411]" />
            <span className="absolute bottom-2.5 right-2.5 w-3 h-3 rounded-full bg-[#B9914C] border border-[#3E2411]" />

            {/* Column Headers */}
            <div className="grid grid-cols-6 gap-2 sm:gap-3 mb-2">
              {[1, 2, 3, 4, 5, 6].map((colNum) => (
                <div
                  key={colNum}
                  className="text-center text-[10px] tracking-[0.16em] uppercase text-[#6D472A] font-semibold"
                >
                  C{colNum}
                </div>
              ))}
            </div>

            {/* 5x6 Letter Grid */}
            <div className="space-y-2 sm:space-y-3">
              {PUZZLE_04_GRID.map((rowArr, rIdx) => (
                <div key={rIdx} className="grid grid-cols-6 gap-2 sm:gap-3">
                  {rowArr.map((cell, cIdx) => {
                    const isVoid = cell === '·';
                    const isSelected = selectedCells.some(
                      (s) => s.row === rIdx && s.col === cIdx
                    );

                    if (isVoid) {
                      return (
                        <div
                          key={`${rIdx}-${cIdx}`}
                          aria-hidden="true"
                          className="aspect-square rounded-lg border border-[#8B6435]/20 bg-[#D7C096]/45 flex items-center justify-center text-[#8B6435]/60 font-display text-lg select-none"
                        >
                          ·
                        </div>
                      );
                    }

                    return (
                      <button
                        key={`${rIdx}-${cIdx}`}
                        type="button"
                        disabled={justSolved}
                        onClick={() => handleCellClick(rIdx, cIdx)}
                        aria-pressed={isSelected}
                        aria-label={`Row ${rIdx + 1}, Column ${cIdx + 1}: Letter ${cell}`}
                        className={`aspect-square rounded-lg border font-display text-2xl sm:text-3xl transition-all flex items-center justify-center cursor-pointer ${
                          isSelected
                            ? 'border-[#7B1E2E] bg-gradient-to-b from-[#6E1728] to-[#3B0B15] text-[#FFF1CF] shadow-[0_0_16px_rgba(123,30,46,0.4)] scale-[1.03]'
                            : 'border-[#8B6334]/45 bg-[#F6EAD0]/75 text-[#2C1512] hover:border-[#6E1728] hover:bg-[#FFF6E3]'
                        }`}
                      >
                        {cell}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Live Left-to-Right Sequence Preview */}
          <div className="rounded-xl border border-[#D4AF6A]/28 bg-[#120709] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF6A]">
                Selected Column Sequence (Left → Right)
              </p>
              {!justSolved && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2 rounded-lg border border-[#D4AF6A]/80 bg-gradient-to-b from-[#491524] to-[#240911] text-xs tracking-[0.18em] uppercase text-[#F6E8CE] hover:border-[#F5D896] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
                  <span>Confirm Sequence</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-6 gap-2">
              {[0, 1, 2, 3, 4, 5].map((col) => {
                const picked = getColSelection(col);
                const letter = picked ? PUZZLE_04_GRID[picked.row][picked.col] : '';
                return (
                  <div
                    key={col}
                    className={`rounded-lg border py-2.5 text-center ${
                      letter
                        ? 'border-[#E5C47E] bg-[#240E14] text-[#FFF1CF]'
                        : 'border-[#D4AF6A]/20 bg-[#0D0507] text-[#6D5750]'
                    }`}
                  >
                    <p className="text-[9px] tracking-[0.14em] uppercase text-[#B59F95]">
                      Col {col + 1}
                    </p>
                    <p className="font-display text-2xl leading-tight mt-0.5">
                      {letter || '·'}
                    </p>
                  </div>
                );
              })}
            </div>

            {feedbackError && (
              <p role="alert" className="text-xs sm:text-sm text-[#FCA5A5]">
                {feedbackError}
              </p>
            )}
          </div>
        </section>

        {/* Right: Field Deduction Note & Evidence Card */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-[#D4AF6A]/30 bg-gradient-to-b from-[#1B0A10]/95 to-[#0E0508]/98 p-6 space-y-4">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#D4AF6A] border-b border-[#D4AF6A]/18 pb-3">
              Evidence Board Directive
            </p>
            <p className="font-display italic text-xl text-[#F3E5C8] leading-snug">
              “When ink washes downward, only what sits highest in each column still speaks the truth.”
            </p>
            <p className="text-xs sm:text-sm text-[#C8B9AE] leading-relaxed">
              Scan each of the six vertical columns from left to right. Ignore the blank dots and
              select the topmost non-empty letter in every column.
            </p>
          </div>

          {justSolved && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[#E5C47E]/75 bg-gradient-to-b from-[#2A1412] to-[#140808] p-6 space-y-4 shadow-[0_0_32px_rgba(212,175,106,0.22)]"
            >
              <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#B5E2C3]">
                <CheckCircle2 className="w-4 h-4" />
                <span>Puzzle 04 Solved · Evidence Logged</span>
              </div>

              <div className="rounded-xl border border-[#D4AF6A]/40 bg-[#170909] p-4 text-center space-y-1">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#C9B3A6]">
                  Recovered Dispatch Word
                </p>
                <p className="font-display text-4xl tracking-[0.26em] text-[#F5DC9B]">
                  MIRROR
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    chamberAudio.playLockMechanism();
                    navigate('/secret-chamber/level/1/puzzle/5');
                  }}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5C47E] bg-gradient-to-b from-[#4B1625] to-[#260912] text-xs tracking-[0.16em] uppercase text-[#FFF3DA] cursor-pointer"
                >
                  <span>Approach Final Vault</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    chamberAudio.playFootstep();
                    navigate('/secret-chamber/level/1/study');
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[#D4AF6A]/35 text-xs tracking-[0.14em] uppercase text-[#DFCBBB] hover:text-[#F3E5C8] cursor-pointer"
                >
                  Study
                </button>
              </div>
            </motion.div>
          )}
        </aside>
      </div>
    </PuzzleShell>
  );
}
