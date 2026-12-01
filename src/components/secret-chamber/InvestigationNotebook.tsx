import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, CheckCircle2, KeyRound, Lock, Sparkles, X } from 'lucide-react';
import { LEVEL_ONE_PUZZLES } from '../../data/levelOnePuzzles';
import type { PuzzleStatus } from '../../types/secretChamber';
import { useSecretChamber } from './ProgressManager';
import { chamberAudio } from './AudioController';

function statusMeta(status: PuzzleStatus) {
  switch (status) {
    case 'SOLVED':
      return {
        label: 'SOLVED',
        textClass: 'text-[#B5E2C3]',
        borderClass: 'border-[#D4AF6A]/65 bg-[#1E0F12]/95',
      };
    case 'NOT_SOLVED':
      return {
        label: 'NOT SOLVED',
        textClass: 'text-[#E7B574]',
        borderClass: 'border-[#D4AF6A]/40 bg-[#180A0F]/92',
      };
    case 'AVAILABLE':
      return {
        label: 'AVAILABLE',
        textClass: 'text-[#F3DFB1]',
        borderClass: 'border-[#D4AF6A]/55 bg-[#200C13]/95',
      };
    default:
      return {
        label: 'LOCKED',
        textClass: 'text-[#8B7870]',
        borderClass: 'border-[#D4AF6A]/14 bg-[#0D0608]/85 opacity-75',
      };
  }
}

export function InvestigationNotebook() {
  const navigate = useNavigate();
  const { progress, getPuzzleStatus, notebookOpen, setNotebookOpen } = useSecretChamber();

  useEffect(() => {
    if (!notebookOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotebookOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notebookOpen, setNotebookOpen]);

  const solvedCount = progress.completedPuzzleIds.length;
  const collectedEntries = LEVEL_ONE_PUZZLES.filter((p) =>
    Boolean(progress.collectedEvidence[p.id])
  );

  return (
    <AnimatePresence>
      {notebookOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Case Investigation Notebook"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              chamberAudio.playPaperMovement();
              setNotebookOpen(false);
            }}
            className="absolute inset-0 bg-[#040102]/82 backdrop-blur-sm"
          />

          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#D4AF6A]/45 bg-gradient-to-b from-[#1D0B11] via-[#12060A] to-[#0A0406] text-[#F3E5C8] shadow-[0_32px_90px_rgba(0,0,0,0.95)] p-5 sm:p-8 space-y-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#D4AF6A]/22 pb-4">
              <div className="space-y-1">
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#D4AF6A] flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Case Ledger · Level 01</span>
                </p>
                <h2 className="font-display text-2xl sm:text-3xl tracking-[0.04em] text-[#F3E5C8]">
                  The Uninvited Guest — Investigation Notes
                </h2>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs tracking-[0.16em] uppercase text-[#D4AF6A] tabular-nums">
                  {solvedCount} / 5 Solved
                </span>
                <button
                  type="button"
                  onClick={() => {
                    chamberAudio.playPaperMovement();
                    setNotebookOpen(false);
                  }}
                  aria-label="Close investigation notebook"
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#D4AF6A]/35 bg-[#17090E] text-[#F3E5C8] hover:border-[#E5C47E] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Collected Evidence Strip */}
            <div className="rounded-xl border border-[#D4AF6A]/28 bg-[#0E0508]/90 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A] flex items-center gap-2">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Collected Evidence Archive</span>
                </p>
                <span className="text-[11px] text-[#B8A59B] tabular-nums">
                  {collectedEntries.length} / 5 Words
                </span>
              </div>

              {collectedEntries.length === 0 ? (
                <p className="text-xs sm:text-sm text-[#9F8B82] italic">
                  No words logged yet. Solve Puzzle 01 on the mahogany desk to record your first piece of evidence.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {LEVEL_ONE_PUZZLES.map((p) => {
                    const word = progress.collectedEvidence[p.id];
                    return (
                      <div
                        key={p.id}
                        className={`rounded-lg border px-3 py-2.5 text-center ${
                          word
                            ? 'border-[#D4AF6A]/55 bg-gradient-to-b from-[#291319] to-[#17090D]'
                            : 'border-[#D4AF6A]/15 bg-[#100609]/60'
                        }`}
                      >
                        <p className="text-[10px] tracking-[0.16em] uppercase text-[#B59F95]">
                          Clue {p.roman}
                        </p>
                        <p
                          className={`font-display text-lg tracking-[0.12em] mt-0.5 ${
                            word ? 'text-[#F3DCAB]' : 'text-[#5A4741]'
                          }`}
                        >
                          {word || '— — —'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Five Puzzle Entries */}
            <div className="space-y-3">
              {LEVEL_ONE_PUZZLES.map((puzzle) => {
                const status = getPuzzleStatus(puzzle.id);
                const meta = statusMeta(status);
                const evidence = progress.collectedEvidence[puzzle.id];
                const isLocked = status === 'LOCKED';

                return (
                  <button
                    key={puzzle.id}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      if (isLocked) return;
                      chamberAudio.playPaperMovement();
                      setNotebookOpen(false);
                      navigate(`/secret-chamber/level/1/puzzle/${puzzle.id}`);
                    }}
                    className={`w-full text-left rounded-xl border p-4 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${meta.borderClass} ${
                      isLocked
                        ? 'cursor-not-allowed'
                        : 'hover:border-[#E5C47E] cursor-pointer'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 text-[11px] tracking-[0.18em] uppercase">
                        <span className="text-[#D4AF6A]">{puzzle.code}</span>
                        <span className="text-[#6F5852]">·</span>
                        <span className={meta.textClass}>{meta.label}</span>
                      </div>
                      <h3 className="font-display text-xl text-[#F3E5C8] tracking-[0.03em]">
                        {puzzle.title}
                      </h3>
                      <p className="text-xs text-[#BDA99E]">
                        {isLocked
                          ? 'Seal remains locked until the preceding investigation yields.'
                          : puzzle.studyObjectName}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {evidence ? (
                        <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#D4AF6A] font-medium">
                          <CheckCircle2 className="w-4 h-4 text-[#B5E2C3]" />
                          <span>{evidence}</span>
                        </span>
                      ) : isLocked ? (
                        <Lock className="w-4 h-4 text-[#7A645E]" />
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#E5C47E]">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Examine</span>
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
