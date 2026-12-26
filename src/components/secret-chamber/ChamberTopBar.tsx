import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, KeyRound, RotateCcw } from 'lucide-react';
import { ChamberAudioBar } from './ChamberAudioBar';
import { useSecretChamber } from './ProgressManager';
import { chamberAudio } from './AudioController';

export function ChamberTopBar({
  backTo,
  backLabel,
  contextLabel,
  progressMode = 'levels',
  progressSummary,
  showNotebookButton = false,
  onAfterReset,
}: {
  backTo: string;
  backLabel: string;
  contextLabel?: string;
  progressMode?: 'levels' | 'level1-puzzles';
  progressSummary?: string;
  showNotebookButton?: boolean;
  onAfterReset?: () => void;
}) {
  const {
    progress,
    resetLevelOneProgress,
    resetProgress,
    notebookOpen,
    setNotebookOpen,
  } = useSecretChamber();
  const [searchParams] = useSearchParams();
  const [brandTapCount, setBrandTapCount] = useState(0);

  const devResetVisible = searchParams.get('dev') === '1' || brandTapCount >= 3;

  const progressText =
    progressSummary ??
    (progressMode === 'level1-puzzles'
      ? `${progress.completedPuzzleIds.length} / 5 Puzzles`
      : `${progress.completedLevels.length} / 5 Unsealed`);

  const handleReset = () => {
    chamberAudio.playLockMechanism();
    if (progressMode === 'level1-puzzles') {
      resetLevelOneProgress();
    } else {
      resetProgress();
    }
    onAfterReset?.();
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-[#090406]/90 backdrop-blur-md border-b border-[#D4AF6A]/18">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Brand Zone + Hidden Dev Trigger (triple-click keyhole) */}
        <div className="flex items-center gap-2 min-w-0 flex-1 lg:flex-initial">
          <button
            type="button"
            onClick={() => setBrandTapCount((c) => c + 1)}
            aria-label="Chamber emblem"
            className="p-1.5 rounded-md text-[#D4AF6A] hover:text-[#F3DCAB] cursor-pointer focus:outline-none shrink-0"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          <Link
            to="/secret-chamber"
            className="inline-flex items-center min-w-0 max-w-full text-[#F3E5C8] hover:text-[#D4AF6A] transition-colors"
          >
            <span className="font-display text-sm sm:text-base xl:text-lg tracking-[0.06em] uppercase truncate block">
              {contextLabel || 'The Secret Chamber'}
            </span>
          </Link>
        </div>

        {/* Navigation Zone */}
        <nav
          aria-label="Secret Chamber navigation"
          className="hidden lg:flex items-center gap-4 xl:gap-6 shrink-0"
        >
          <Link
            to={backTo}
            onClick={() => chamberAudio.playFootstep()}
            className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#C8B9AE] hover:text-[#F3E5C8] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
            <span className="whitespace-nowrap">{backLabel}</span>
          </Link>

          <Link
            to="/chapters"
            className="text-xs tracking-[0.14em] uppercase text-[#A4948B] hover:text-[#F3E5C8] transition-colors whitespace-nowrap shrink-0"
          >
            Birthday Archive
          </Link>

          <span className="text-xs tracking-[0.14em] text-[#D4AF6A] tabular-nums whitespace-nowrap shrink-0">
            {progressText}
          </span>
        </nav>

        {/* Actions Zone */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={backTo}
            onClick={() => chamberAudio.playFootstep()}
            className="lg:hidden min-h-[40px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border border-[#D4AF6A]/22 text-xs text-[#E8DACB] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />
            <span className="hidden sm:inline">{backLabel}</span>
          </Link>

          {showNotebookButton && (
            <button
              type="button"
              onClick={() => {
                chamberAudio.playPaperMovement();
                setNotebookOpen((o) => !o);
              }}
              aria-expanded={notebookOpen}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D4AF6A]/45 bg-[#1B0A10] hover:border-[#E5C47E] text-xs text-[#F3E5C8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#D4AF6A]" />
              <span className="hidden sm:inline">Notebook</span>
              <span className="text-[11px] text-[#D4AF6A] tabular-nums">
                {progress.completedPuzzleIds.length}/5
              </span>
            </button>
          )}

          <ChamberAudioBar />

          {devResetVisible && (
            <button
              type="button"
              onClick={handleReset}
              title="Developer Progress Reset"
              aria-label="Developer Progress Reset"
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#7B1E2E]/65 bg-[#1F080E] hover:border-[#D4AF6A] text-xs text-[#F3DCAB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D4AF6A]" />
              <span className="hidden lg:inline">Dev Reset</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
