import { Navigate, useParams } from 'react-router-dom';

/**
 * Legacy route redirector: routes `/secret-chamber/level/1/play` directly into
 * the playable Screen 02 Detective Study, and other levels back to their door briefing.
 */
export function LevelEntryPoint() {
  const { levelId } = useParams<{ levelId: string }>();
  if (Number(levelId) === 1) {
    return <Navigate to="/secret-chamber/level/1/study" replace />;
  }
  return <Navigate to={`/secret-chamber/level/${levelId || '1'}`} replace />;
}
