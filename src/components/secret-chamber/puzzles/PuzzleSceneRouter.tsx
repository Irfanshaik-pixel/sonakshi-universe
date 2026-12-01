import { Navigate, useParams } from 'react-router-dom';
import type { PuzzleId } from '../../../types/secretChamber';
import { useSecretChamber } from '../ProgressManager';
import { Puzzle01Witnesses } from './Puzzle01Witnesses';
import { Puzzle02Cipher } from './Puzzle02Cipher';
import { Puzzle03Clock } from './Puzzle03Clock';
import { Puzzle04Grid } from './Puzzle04Grid';
import { Puzzle05LastIndex } from './Puzzle05LastIndex';

export function PuzzleSceneRouter() {
  const { puzzleId } = useParams<{ puzzleId: string }>();
  const { hydrationReady, getLevelStatus, getPuzzleStatus } = useSecretChamber();

  if (!hydrationReady) {
    return <main className="min-h-screen w-full bg-[#070305]" />;
  }

  if (getLevelStatus(1) === 'locked') {
    return <Navigate to="/secret-chamber/hub" replace />;
  }

  const parsed = Number(puzzleId) as PuzzleId;
  if (![1, 2, 3, 4, 5].includes(parsed)) {
    return <Navigate to="/secret-chamber/level/1/study" replace />;
  }

  if (getPuzzleStatus(parsed) === 'LOCKED') {
    return <Navigate to="/secret-chamber/level/1/study" replace />;
  }

  switch (parsed) {
    case 1:
      return <Puzzle01Witnesses />;
    case 2:
      return <Puzzle02Cipher />;
    case 3:
      return <Puzzle03Clock />;
    case 4:
      return <Puzzle04Grid />;
    case 5:
      return <Puzzle05LastIndex />;
    default:
      return <Navigate to="/secret-chamber/level/1/study" replace />;
  }
}
