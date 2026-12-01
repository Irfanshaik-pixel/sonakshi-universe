import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, KeyRound, Sparkles } from 'lucide-react';
import { SECRET_CHAMBER_LEVELS } from '../../data/secretChamberLevels';
import { LEVEL_ONE_PUZZLES } from '../../data/levelOnePuzzles';
import type { ChamberLevelId, PuzzleId } from '../../types/secretChamber';
import { ChamberAtmosphere } from './ChamberAtmosphere';
import { ChamberTopBar } from './ChamberTopBar';
import { useSecretChamber } from './ProgressManager';
import { chamberAudio } from './AudioController';

/**
 * Screen E: Level Completion Transition.
 * Strictly guarded: Level 01 can only be viewed once all 5 Level 01 puzzles are solved.
 */
export function LevelCompletionTransition() {
  const { levelId } = useParams<{ levelId: string }>();
  const parsedId = Number(levelId) as ChamberLevelId;
  const level = SECRET_CHAMBER_LEVELS.find((l) => l.id === parsedId);
  const nextLevel = SECRET_CHAMBER_LEVELS.find((l) => l.id === parsedId + 1);

  const { progress, getLevelStatus, hydrationReady, completeLevel, triggerZaraReaction } =
    useSecretChamber();
  const currentStatus = level ? getLevelStatus(level.id) : 'locked';
  const allLevelOnePuzzlesSolved = ([1, 2, 3, 4, 5] as PuzzleId[]).every((p) =>
    progress.completedPuzzleIds.includes(p)
  );

  const allowedToComplete =
    Boolean(level) &&
    currentStatus !== 'locked' &&
    (parsedId !== 1 || allLevelOnePuzzlesSolved);

  useEffect(() => {
    if (!hydrationReady || !allowedToComplete || !level) return;
    completeLevel(level.id);
    chamberAudio.playUnlockChime();
    triggerZaraReaction(
      'celebrating',
      'correct',
      'Oh! Perhaps I underestimated you, Sonakshi. Level 02 awaits in the hall.',
      5200
    );
  }, [hydrationReady, allowedToComplete, level?.id]);

  if (!hydrationReady) {
    return <main className="min-h-screen w-full bg-[#070305]" />;
  }

  if (!level || currentStatus === 'locked') {
    return <Navigate to="/secret-chamber/hub" replace />;
  }

  if (parsedId === 1 && !allLevelOnePuzzlesSolved) {
    return <Navigate to="/secret-chamber/level/1/study" replace />;
  }

  return (
    <main className="min-h-screen w-full relative overflow-hidden bg-[#070305] text-[#F3E5C8] pb-32">
      <ChamberAtmosphere intensity={1.2} />
      <ChamberTopBar
        backTo="/secret-chamber/hub"
        backLabel="Corridor"
        progressMode="level1-puzzles"
      />

      <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 relative z-10">
        <motion.section
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl border border-[#D4AF6A]/55 bg-gradient-to-b from-[#230C14]/95 via-[#14070B]/96 to-[#0B0406]/98 p-8 sm:p-12 text-center shadow-[0_32px_90px_rgba(0,0,0,0.94)] space-y-7"
        >
          {/* Animated Unsealed Golden Key */}
          <motion.div
            initial={{ rotate: -18, scale: 0.78 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="w-20 h-20 mx-auto rounded-full border border-[#F5D896]/80 bg-[#2C1410] flex items-center justify-center shadow-[0_0_38px_rgba(212,175,106,0.38)]"
          >
            <KeyRound className="w-8 h-8 text-[#FDE68A]" />
          </motion.div>

          <div className="space-y-3">
            <p className="text-xs tracking-[0.26em] uppercase text-[#D4AF6A]">
              {level.codeLabel} Completed · Golden Key Claimed
            </p>
            <h1 className="font-display text-4xl sm:text-5xl text-[#F3E5C8] tracking-[0.04em]">
              {level.title}
            </h1>
            <p className="text-sm sm:text-base text-[#D6C7BC] leading-relaxed max-w-lg mx-auto">
              All five secrets within Irfan’s detective study have been recovered and the heavy
              vault stands open.
              {nextLevel
                ? ` Down the corridor, ${nextLevel.codeLabel} — ${nextLevel.title} has unlatched.`
                : ' All five doors of The Secret Chamber have yielded.'}
            </p>
          </div>

          {/* Recovered Five Evidence Words */}
          {parsedId === 1 && (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 max-w-xl mx-auto">
              {LEVEL_ONE_PUZZLES.map((p) => (
                <div
                  key={p.id}
                  className="rounded-lg border border-[#D4AF6A]/38 bg-[#17090D] px-2.5 py-2"
                >
                  <p className="text-[9px] tracking-[0.16em] uppercase text-[#B59F95]">
                    Clue {p.roman}
                  </p>
                  <p className="font-display text-base text-[#F5DC9B] tracking-[0.1em] mt-0.5">
                    {progress.collectedEvidence[p.id] || p.evidenceWord}
                  </p>
                </div>
              ))}
            </div>
          )}

          {nextLevel && (
            <div className="rounded-xl border border-[#D4AF6A]/25 bg-[#19090E]/90 px-5 py-4 max-w-md mx-auto flex items-center justify-between gap-4 text-left">
              <div>
                <p className="text-[11px] tracking-[0.18em] uppercase text-[#D4AF6A]">
                  Newly Unsealed Door
                </p>
                <p className="font-display text-xl text-[#F3E5C8] mt-0.5">
                  {nextLevel.title}
                </p>
              </div>
              <Sparkles className="w-5 h-5 text-[#E5C47E] shrink-0" />
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/secret-chamber/hub"
              onClick={() => chamberAudio.playFootstep()}
              className="min-h-[46px] inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-lg border border-[#D4AF6A]/80 bg-gradient-to-b from-[#431321] to-[#220911] text-[#F6E8CE] hover:border-[#F5D896] transition-all text-xs tracking-[0.18em] uppercase font-medium"
            >
              <span>Return to Chamber Corridor</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF6A]" />
            </Link>

            {parsedId === 1 && (
              <Link
                to="/secret-chamber/level/1/study"
                onClick={() => chamberAudio.playFootstep()}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#D4AF6A]/30 text-xs tracking-[0.16em] uppercase text-[#DFCBBB] hover:text-[#F3E5C8]"
              >
                <span>Revisit Study</span>
              </Link>
            )}
          </div>
        </motion.section>
      </div>
    </main>
  );
}
