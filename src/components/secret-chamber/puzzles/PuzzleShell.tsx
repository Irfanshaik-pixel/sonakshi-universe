import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import { LEVEL_ONE_PUZZLES } from '../../../data/levelOnePuzzles';
import type { PuzzleId } from '../../../types/secretChamber';
import { ChamberAtmosphere } from '../ChamberAtmosphere';
import { ChamberAudioBar } from '../ChamberAudioBar';
import { InvestigationNotebook } from '../InvestigationNotebook';
import { useSecretChamber } from '../ProgressManager';
import { chamberAudio } from '../AudioController';

export function PuzzleShell({
  puzzleId,
  children,
}: {
  puzzleId: PuzzleId;
  children: React.ReactNode;
}) {
  const {
    progress,
    getPuzzleStatus,
    markPuzzleAttempted,
    notebookOpen,
    setNotebookOpen,
  } = useSecretChamber();

  const meta = LEVEL_ONE_PUZZLES.find((p) => p.id === puzzleId)!;
  const status = getPuzzleStatus(puzzleId);
  const solvedCount = progress.completedPuzzleIds.length;

  useEffect(() => {
    if (status === 'LOCKED') return;
    markPuzzleAttempted(puzzleId);
  }, [puzzleId, status, markPuzzleAttempted]);

  return (
    <main className="min-h-screen w-full relative overflow-hidden bg-[#070305] text-[#F3E5C8] flex flex-col pb-36">
      <ChamberAtmosphere intensity={0.98} />

      {/* Puzzle Top Bar */}
      <header className="sticky top-0 z-30 w-full bg-[#090406]/92 backdrop-blur-md border-b border-[#D4AF6A]/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-7 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/secret-chamber/level/1/study"
              onClick={() => chamberAudio.playFootstep()}
              className="min-h-[40px] inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#D4AF6A]/30 bg-[#15080D] text-xs tracking-[0.14em] uppercase text-[#E8DACB] hover:border-[#E5C47E] hover:text-[#FFF3DA] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#D4AF6A]" />
              <span>Detective Study</span>
            </Link>

            <div className="hidden md:flex items-center gap-2.5 min-w-0">
              <span className="text-[11px] tracking-[0.2em] uppercase text-[#D4AF6A] whitespace-nowrap">
                {meta.code}
              </span>
              <span className="text-[#5F4B45]">·</span>
              <span className="font-display text-lg tracking-[0.04em] text-[#F3E5C8] truncate">
                {meta.title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase tabular-nums px-2.5 py-1 rounded border ${
                status === 'SOLVED'
                  ? 'border-[#9EE0B5]/45 bg-[#132219]/80 text-[#C8F0D6]'
                  : 'border-[#D4AF6A]/25 bg-[#16090D] text-[#D4AF6A]'
              }`}
            >
              {status === 'SOLVED' ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{solvedCount}/5 Solved</span>
            </span>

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
              <span className="text-[11px] text-[#D4AF6A] tabular-nums">{solvedCount}/5</span>
            </button>

            <ChamberAudioBar />
          </div>
        </div>
      </header>

      <InvestigationNotebook />

      {/* Main Puzzle Stage */}
      <div className="max-w-5xl w-full mx-auto px-4 sm:px-8 pt-7 sm:pt-10 relative z-10 flex-1 space-y-6">
        <div className="space-y-1.5 border-b border-[#D4AF6A]/18 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] tracking-[0.22em] uppercase text-[#D4AF6A]">
            <span>
              Level 01 · {meta.code} · {meta.studyObjectName}
            </span>
            <span>
              Status: {status === 'NOT_SOLVED' ? 'NOT SOLVED' : status}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#F3E5C8] tracking-[0.04em]">
            {meta.title}
          </h1>
          <p className="text-sm sm:text-base text-[#C8B9AE]">{meta.subtitle}</p>
        </div>

        {children}
      </div>
    </main>
  );
}
