import type { Express, Request, Response } from 'express';
import { checkDatabaseHealth, DatabaseUnavailableError, isDatabaseConfigured } from '../db/pool.ts';
import type { WingId } from './types.ts';
import type { ChamberSubmissionPayload } from '../../shared/chamber/puzzleTypes.ts';
import {
  acceptThresholdAgreement,
  buildUnconfiguredChamberState,
  fetchChamberLevelDetail,
  fetchChamberState,
  fetchWingFiveWitnessArchive,
  markWingFiveCinematicSeen,
  requestChamberLevelHint,
  saveChamberCompanionState,
  saveChamberLevelCheckpoint,
  saveWingFiveWitnessArchive,
  submitChamberLevelAttempt,
} from './service.ts';
import {
  extractChamberVisitorKey,
  generateVisitorKey,
  setChamberVisitorCookie,
} from './session.ts';
import {
  fetchIrfanChapterDetail,
  fetchIrfanExamOverview,
  retryIrfanChapterEvaluation,
  saveIrfanChapterDraft,
  submitIrfanChapterAttempt,
} from './irfanExamService.ts';

function parseWingAndLevelParams(req: Request): { wingId: WingId; levelNumber: number } | null {
  const wingNum = Number(req.params.wingId);
  const levelNum = Number(req.params.levelNumber);
  if (![1, 2, 3, 4, 5].includes(wingNum) || !Number.isInteger(levelNum) || levelNum < 1 || levelNum > 7) {
    return null;
  }
  return { wingId: wingNum as WingId, levelNumber: levelNum };
}

export interface ChamberRouteDeps {
  resolveUniverseSessionValid: (req: Request) => boolean;
  isSameOriginMutation: (req: Request) => boolean;
  signingSecret: string;
  isProduction: boolean;
}

export function registerChamberRoutes(app: Express, deps: ChamberRouteDeps): void {
  app.get('/api/chamber/health', async (req: Request, res: Response) => {
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    const dbHealth = await checkDatabaseHealth();
    res.json({
      ok: true,
      dbConfigured: dbHealth.configured,
      dbConnected: dbHealth.connected,
      failClosed: true,
    });
  });

  app.get('/api/chamber/state', async (req: Request, res: Response) => {
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    if (!isDatabaseConfigured()) {
      res.json(
        buildUnconfiguredChamberState(
          'Managed PostgreSQL is awaiting approval and configuration. Entrance remains sealed.'
        )
      );
      return;
    }

    try {
      let visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        visitorKey = generateVisitorKey();
        setChamberVisitorCookie(
          req,
          res,
          visitorKey,
          deps.signingSecret,
          deps.isProduction
        );
      }

      const state = await fetchChamberState(visitorKey);
      res.json(state);
    } catch (err) {
      console.error('[CHAMBER_API] Failed to hydrate chamber state:', err);
      res.status(503).json({
        error: 'Secret Chamber archive is temporarily unavailable.',
        ...buildUnconfiguredChamberState('PostgreSQL service temporarily unavailable.'),
      });
    }
  });

  app.post('/api/chamber/agreement/accept', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    try {
      let visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        visitorKey = generateVisitorKey();
        setChamberVisitorCookie(
          req,
          res,
          visitorKey,
          deps.signingSecret,
          deps.isProduction
        );
      }

      const result = await acceptThresholdAgreement(visitorKey, req.body);
      if (!result.ok) {
        res.status(result.status).json({
          code: result.code,
          error: result.error,
        });
        return;
      }

      res.json({ ok: true, state: result.state });
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({
          code: 'DB_UNAVAILABLE',
          error:
            'The Chamber is temporarily unavailable. Your progress has not been changed. Please return to the Birthday Archive.',
        });
        return;
      }
      console.error('[CHAMBER_API] Agreement acceptance error:', err);
      res.status(503).json({
        code: 'DB_UNAVAILABLE',
        error:
          'The Chamber is temporarily unavailable. Your progress has not been changed. Please return to the Birthday Archive.',
      });
    }
  });

  app.post('/api/chamber/wings/5/unlock-cinematic-seen', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }

      const result = await markWingFiveCinematicSeen(visitorKey);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json({ ok: true, state: result.state });
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Wing 5 cinematic update error:', err);
      res.status(503).json({
        code: 'DB_UNAVAILABLE',
        error: 'Secret Chamber database is temporarily unavailable.',
      });
    }
  });

  app.get('/api/chamber/wings/:wingId/levels/:levelNumber', async (req: Request, res: Response) => {
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    const parsed = parseWingAndLevelParams(req);
    if (!parsed) {
      res.status(400).json({ code: 'INVALID_PARAMS', error: 'Invalid Wing or level number.' });
      return;
    }

    if (!isDatabaseConfigured()) {
      res.status(503).json({
        code: 'DB_UNAVAILABLE',
        error: 'PostgreSQL is not connected yet. Trial state cannot be loaded cleanly.',
      });
      return;
    }

    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }

      const result = await fetchChamberLevelDetail(visitorKey, parsed.wingId, parsed.levelNumber);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json({ ok: true, detail: result.detail, state: result.state });
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Level detail fetch error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.post('/api/chamber/wings/:wingId/levels/:levelNumber/checkpoint', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const parsed = parseWingAndLevelParams(req);
    if (!parsed) {
      res.status(400).json({ code: 'INVALID_PARAMS', error: 'Invalid Wing or level number.' });
      return;
    }

    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }

      const body = (req.body ?? {}) as Record<string, unknown>;
      const forbiddenTopLevel = [
        'stage1Completed',
        'stage2Completed',
        'stage3Completed',
        'verifiedTokenIssued',
        'velvetTokenVerified',
        'serverV02Progress',
        'verifiedEvidenceTokens',
        'v02StageProgress',
        'discoveredEvidence',
        'unlockStatus',
        'unlock_status',
        'solvedAt',
        'sealEarned',
      ].filter((k) => k in body);
      if (forbiddenTopLevel.length > 0) {
        res.status(400).json({
          code: 'FORGED_PROGRESSION_FIELD',
          error: `Authoritative progression fields (${forbiddenTopLevel.join(', ')}) cannot be modified by client checkpoints.`,
        });
        return;
      }

      const result = await saveChamberLevelCheckpoint(
        visitorKey,
        parsed.wingId,
        parsed.levelNumber,
        (body.draftState as Record<string, unknown>) ?? {},
        Array.isArray(body.discoveredIds) ? (body.discoveredIds as string[]) : []
      );
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Checkpoint error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.post('/api/chamber/wings/:wingId/levels/:levelNumber/hint', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const parsed = parseWingAndLevelParams(req);
    if (!parsed) {
      res.status(400).json({ code: 'INVALID_PARAMS', error: 'Invalid Wing or level number.' });
      return;
    }

    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }

      const body = (req.body ?? {}) as { hintIndex?: number };
      const result = await requestChamberLevelHint(
        visitorKey,
        parsed.wingId,
        parsed.levelNumber,
        typeof body.hintIndex === 'number' ? body.hintIndex : 0
      );
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Hint request error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.post('/api/chamber/wings/:wingId/levels/:levelNumber/attempt', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const parsed = parseWingAndLevelParams(req);
    if (!parsed) {
      res.status(400).json({ code: 'INVALID_PARAMS', error: 'Invalid Wing or level number.' });
      return;
    }

    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }

      const body = (req.body ?? {}) as { submission?: ChamberSubmissionPayload };
      if (!body.submission) {
        res.status(400).json({ code: 'MISSING_SUBMISSION', error: 'Submission payload is required.' });
        return;
      }

      const result = await submitChamberLevelAttempt(
        visitorKey,
        parsed.wingId,
        parsed.levelNumber,
        body.submission
      );
      if (!result.ok) {
        res.status(result.status).json({
          code: result.code,
          error: result.error,
          cooldownRemainingSeconds: result.cooldownRemainingSeconds,
        });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Trial attempt validation error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.get('/api/chamber/wings/5/witnesses-archive', async (req: Request, res: Response) => {
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    if (!isDatabaseConfigured()) {
      res.status(503).json({
        code: 'DB_UNAVAILABLE',
        error: 'PostgreSQL is not connected yet. Wing V Witnesses Archive remains locked.',
      });
      return;
    }

    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }
      const result = await fetchWingFiveWitnessArchive(visitorKey);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Witness archive fetch error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.post('/api/chamber/wings/5/witnesses-archive', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }
      const result = await saveWingFiveWitnessArchive(visitorKey, (req.body ?? {}) as Record<string, unknown>);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Witness archive save error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.post('/api/chamber/companion-state', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    if (!isDatabaseConfigured()) {
      res.status(503).json({
        code: 'DB_UNAVAILABLE',
        error: 'PostgreSQL is not configured. Companion persistence remains fail-closed.',
      });
      return;
    }

    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }
      const body = (req.body ?? {}) as {
        zaraTrustLevel?: number;
        ashTrustLevel?: number;
        lastDialogueCue?: string;
        hintKey?: string;
      };
      const result = await saveChamberCompanionState(visitorKey, body);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json({ ok: true });
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Companion state save error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  // =========================================================================
  // WING IV — THE IRFAN TRIALS (100-Question Server-Evaluated Examination)
  // All endpoints enforce session auth, CSRF on mutations, Codex v2, and
  // NEVER expose reference answers, rubrics, or per-question/intermediate scores.
  // =========================================================================
  app.get('/api/chamber/wings/4/exam', async (req: Request, res: Response) => {
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }
      const result = await fetchIrfanExamOverview(visitorKey);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Wing IV exam overview error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.get('/api/chamber/wings/4/exam/chapters/:chapterNumber', async (req: Request, res: Response) => {
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const chapterNum = Number(req.params.chapterNumber);
    if (!Number.isInteger(chapterNum) || chapterNum < 1 || chapterNum > 5) {
      res.status(400).json({ code: 'INVALID_CHAPTER', error: 'Invalid chapter number.' });
      return;
    }
    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }
      const result = await fetchIrfanChapterDetail(visitorKey, chapterNum);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Wing IV chapter fetch error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.post('/api/chamber/wings/4/exam/chapters/:chapterNumber/draft', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const chapterNum = Number(req.params.chapterNumber);
    if (!Number.isInteger(chapterNum) || chapterNum < 1 || chapterNum > 5) {
      res.status(400).json({ code: 'INVALID_CHAPTER', error: 'Invalid chapter number.' });
      return;
    }
    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }
      const result = await saveIrfanChapterDraft(visitorKey, chapterNum, req.body);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Wing IV draft save error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.post('/api/chamber/wings/4/exam/chapters/:chapterNumber/submit', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const chapterNum = Number(req.params.chapterNumber);
    if (!Number.isInteger(chapterNum) || chapterNum < 1 || chapterNum > 5) {
      res.status(400).json({ code: 'INVALID_CHAPTER', error: 'Invalid chapter number.' });
      return;
    }
    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }
      const result = await submitIrfanChapterAttempt(visitorKey, chapterNum, req.body);
      if (!result.ok) {
        res.status(result.status).json({
          code: result.code,
          error: result.error,
          overview: result.overview,
        });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Wing IV submit error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });

  app.post('/api/chamber/wings/4/exam/chapters/:chapterNumber/retry-evaluation', async (req: Request, res: Response) => {
    if (!deps.isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    if (!deps.resolveUniverseSessionValid(req)) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const chapterNum = Number(req.params.chapterNumber);
    if (!Number.isInteger(chapterNum) || chapterNum < 1 || chapterNum > 5) {
      res.status(400).json({ code: 'INVALID_CHAPTER', error: 'Invalid chapter number.' });
      return;
    }
    try {
      const visitorKey = extractChamberVisitorKey(req, deps.signingSecret);
      if (!visitorKey) {
        res.status(401).json({ code: 'SESSION_MISSING', error: 'Chamber session not initialized.' });
        return;
      }
      const result = await retryIrfanChapterEvaluation(visitorKey, chapterNum);
      if (!result.ok) {
        res.status(result.status).json({ code: result.code, error: result.error });
        return;
      }
      res.json(result);
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) {
        res.status(503).json({ code: 'DB_UNAVAILABLE', error: err.message });
        return;
      }
      console.error('[CHAMBER_API] Wing IV retry-evaluation error:', err);
      res.status(503).json({ code: 'DB_UNAVAILABLE', error: 'Database temporarily unavailable.' });
    }
  });
}
