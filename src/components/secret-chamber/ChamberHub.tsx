import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { KeyRound } from 'lucide-react';
import { SECRET_CHAMBER_LEVELS } from '../../data/secretChamberLevels';
import type { ChamberLevelDefinition } from '../../types/secretChamber';
import { ChamberAtmosphere } from './ChamberAtmosphere';
import { ChamberTopBar } from './ChamberTopBar';
import { LevelDoor } from './LevelDoor';
import { useSecretChamber } from './ProgressManager';
import { chamberAudio } from './AudioController';

export function ChamberHub() {
  const navigate = useNavigate();
  const {
    progress,
    getLevelStatus,
    syncRoomPresence,
    triggerZaraReaction,
  } = useSecretChamber();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncRoomPresence(
        'sitting',
        'hub',
        progress.enteredChamber
          ? 'Five doors. Five secrets. Think you can handle that?'
          : 'Not a single door opens until you pass the main threshold.',
        6000
      );
    }, 550);
    return () => window.clearTimeout(timer);
  }, [progress.enteredChamber, syncRoomPresence]);

  const handleOpenLevel = (level: ChamberLevelDefinition) => {
    chamberAudio.playFootstep();
    navigate(`/secret-chamber/level/${level.id}`);
  };

  const handleLockedClick = (level: ChamberLevelDefinition) => {
    chamberAudio.playLockMechanism();
    triggerZaraReaction(
      'sarcastic',
      'locked',
      level.id === 1
        ? 'The outer chamber doors are still shut. Go back and enter properly.'
        : "Not so fast. You haven't earned this one yet.",
      3200
    );
  };

  return (
    <main className="min-h-[100vh] w-full relative overflow-hidden bg-[#070305] text-[#F3E5C8] flex flex-col pb-28">
      <ChamberAtmosphere intensity={1} />

      <ChamberTopBar
        backTo="/secret-chamber"
        backLabel="Chamber Doors"
        onAfterReset={() => navigate('/secret-chamber')}
      />

      <div className="max-w-6xl w-full mx-auto px-5 sm:px-8 pt-10 sm:pt-14 relative z-10 flex-1 space-y-10">
        <motion.header
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-3"
        >
          <p className="text-xs tracking-[0.24em] uppercase text-[#D4AF6A]">
            The Inner Corridor · Five Sealed Chambers
          </p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#F3E5C8] tracking-[0.04em] text-balance">
            Choose Your Door
          </h1>
          <p className="text-sm sm:text-base text-[#C8B9AE] leading-relaxed">
            Each door holds its own room and its own lock. Only the chambers you have earned will
            open.
          </p>

          {!progress.enteredChamber && (
            <div className="pt-2">
              <Link
                to="/secret-chamber"
                className="min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#D4AF6A]/65 bg-[#240B13] text-xs tracking-[0.16em] uppercase text-[#F3E5C8] hover:border-[#F0D18C] transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#D4AF6A]" />
                <span>Unseal Outer Double Doors First</span>
              </Link>
            </div>
          )}
        </motion.header>

        {/* Five Distinct Gothic Doors */}
        <section
          aria-label="Five chamber doors"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch"
        >
          {SECRET_CHAMBER_LEVELS.map((level, idx) => (
            <motion.div
              key={level.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className={level.id === 5 ? 'md:col-span-2 lg:col-span-1' : ''}
            >
              <LevelDoor
                level={level}
                status={getLevelStatus(level.id)}
                onSelectUnlocked={handleOpenLevel}
                onSelectLocked={handleLockedClick}
              />
            </motion.div>
          ))}
        </section>
      </div>
    </main>
  );
}
