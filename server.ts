import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  CHAMBER_ASSET_FILES,
  getPrivateArchivePayload,
  MOOD_ASSET_FILES,
} from './server/privateContent.ts';
import {
  isPreviewDevMode,
  verifyPreviewDevPhrase,
} from './server/previewDevAdapter.ts';
import { registerChamberRoutes } from './server/chamber/routes.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION =
  process.env.NODE_ENV === 'production' || process.env.RENDER === 'true';
const SESSION_COOKIE_NAME = 'universe_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours
const MIN_SESSION_SECRET_LENGTH = 32;
const MAX_FAILED_ATTEMPTS = 5;
const VERIFY_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_WISH_SUBMISSIONS = 10;
const WISH_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_TRACKER_ENTRIES = 5000;

function stripOuterQuotes(raw: string | undefined): string {
  let value = (raw || '').trim();
  if (
    value.length >= 2 &&
    ((value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'")))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

function getConfiguredSessionSecret(): string {
  return stripOuterQuotes(process.env.SESSION_SECRET);
}

function isStrongSessionSecret(secret: string): boolean {
  if (secret.length < MIN_SESSION_SECRET_LENGTH) return false;
  const uniqueChars = new Set(secret).size;
  return uniqueChars >= 8;
}

function initializeSessionSecret(): string {
  const configured = getConfiguredSessionSecret();
  if (isStrongSessionSecret(configured)) {
    return configured;
  }

  if (IS_PRODUCTION) {
    console.error(
      '[SECURITY] Refusing to start in production: SESSION_SECRET must be configured and at least 32 characters with at least 8 distinct characters.'
    );
    process.exit(1);
  }

  console.warn(
    '[SECURITY] SESSION_SECRET is missing or weak in development; using an ephemeral session secret for this process.'
  );
  return crypto.randomBytes(32).toString('hex');
}

const SESSION_SIGNING_SECRET = initializeSessionSecret();

// In-memory sliding window rate limiters keyed by IP
interface RateLimitEntry {
  count: number;
  resetAt: number;
}
const verifyAttemptTracker = new Map<string, RateLimitEntry>();
const wishSubmissionTracker = new Map<string, RateLimitEntry>();

// Server-side revoked session IDs (jti -> expiration unix seconds)
const revokedSessions = new Map<string, number>();

interface StoredVisitorWish {
  id: string;
  authorUid: string;
  authorName: string;
  relationship: string;
  messageType: 'letter' | 'video';
  title: string;
  body: string;
  birthdayWish: string;
  sharedMemory: string;
  optionalSurprise: string;
  photoUrls: string[];
  photoCaptions: string[];
  videoUrl: string;
  thumbnailUrl: string;
  contributorId: string;
  status: 'approved';
  createdAt: number;
  updatedAt: number;
}

const MAX_STORED_WISHES = 200;
const WISH_ID_REGEX = /^wish_[a-z0-9]{6,32}$/i;
const VISITOR_WISHES_FILE = path.resolve(process.cwd(), '.data', 'visitor-wishes.json');

function loadPersistedVisitorWishes(): StoredVisitorWish[] {
  try {
    if (!fs.existsSync(VISITOR_WISHES_FILE)) return [];
    const raw = fs.readFileSync(VISITOR_WISHES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const loaded: StoredVisitorWish[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const w = item as Partial<StoredVisitorWish>;
      if (
        typeof w.id !== 'string' ||
        !WISH_ID_REGEX.test(w.id) ||
        typeof w.authorName !== 'string' ||
        !w.authorName.trim() ||
        typeof w.body !== 'string' ||
        !w.body.trim()
      ) {
        continue;
      }
      loaded.push({
        id: w.id,
        authorUid: typeof w.authorUid === 'string' ? w.authorUid : 'visitor',
        authorName: w.authorName.trim().slice(0, 100),
        relationship: typeof w.relationship === 'string' ? w.relationship.trim().slice(0, 80) : 'Friend',
        messageType: w.messageType === 'video' ? 'video' : 'letter',
        title: typeof w.title === 'string' ? w.title.trim().slice(0, 160) : '',
        body: w.body.trim().slice(0, 3000),
        birthdayWish: typeof w.birthdayWish === 'string' ? w.birthdayWish.trim().slice(0, 800) : '',
        sharedMemory: typeof w.sharedMemory === 'string' ? w.sharedMemory.trim().slice(0, 2000) : '',
        optionalSurprise: typeof w.optionalSurprise === 'string' ? w.optionalSurprise.trim().slice(0, 1500) : '',
        photoUrls: Array.isArray(w.photoUrls) ? w.photoUrls.filter((u): u is string => isSafeHttpsUrl(u, 600)).slice(0, 4) : [],
        photoCaptions: Array.isArray(w.photoCaptions) ? w.photoCaptions.map((c) => (typeof c === 'string' ? c.trim().slice(0, 300) : '')).slice(0, 4) : [],
        videoUrl: isSafeHttpsUrl(w.videoUrl, 600) ? w.videoUrl.trim() : '',
        thumbnailUrl: isSafeHttpsUrl(w.thumbnailUrl, 600) ? w.thumbnailUrl.trim() : '',
        contributorId: typeof w.contributorId === 'string' ? w.contributorId.slice(0, 80) : '',
        status: 'approved',
        createdAt: typeof w.createdAt === 'number' ? w.createdAt : Date.now(),
        updatedAt: typeof w.updatedAt === 'number' ? w.updatedAt : Date.now(),
      });
      if (loaded.length >= MAX_STORED_WISHES) break;
    }
    return loaded;
  } catch {
    return [];
  }
}

const visitorWishes: StoredVisitorWish[] = loadPersistedVisitorWishes();

function persistVisitorWishesToDisk() {
  try {
    const dir = path.dirname(VISITOR_WISHES_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(VISITOR_WISHES_FILE, JSON.stringify(visitorWishes, null, 2), 'utf8');
  } catch {
    // Graceful fallback if filesystem is read-only
  }
}

interface StoredKeepsakeMark {
  memoryId: string;
  starred: boolean;
  note: string;
  updatedAt: number;
}

const MAX_KEEPSAKE_MARKS = 120;
const KEEPSAKE_ID_REGEX = /^[a-z0-9][a-z0-9:_-]{1,79}$/;
const KEEPSAKE_DATA_FILE = path.resolve(process.cwd(), '.data', 'keepsake-marks.json');

function loadPersistedKeepsakeMarks(): Map<string, StoredKeepsakeMark> {
  const map = new Map<string, StoredKeepsakeMark>();
  try {
    if (!fs.existsSync(KEEPSAKE_DATA_FILE)) return map;
    const raw = fs.readFileSync(KEEPSAKE_DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, Partial<StoredKeepsakeMark>>;
    if (!parsed || typeof parsed !== 'object') return map;
    for (const [id, item] of Object.entries(parsed)) {
      if (!KEEPSAKE_ID_REGEX.test(id) || !item || typeof item !== 'object') continue;
      const starred = Boolean(item.starred);
      const note = typeof item.note === 'string' ? item.note.trim().slice(0, 280) : '';
      if (!starred && !note) continue;
      map.set(id, {
        memoryId: id,
        starred,
        note,
        updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
      });
      if (map.size >= MAX_KEEPSAKE_MARKS) break;
    }
  } catch {
    // Graceful fallback to in-memory store if file is unreadable
  }
  return map;
}

const keepsakeMarks = loadPersistedKeepsakeMarks();

function persistKeepsakeMarksToDisk() {
  try {
    const dir = path.dirname(KEEPSAKE_DATA_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const serialized: Record<string, StoredKeepsakeMark> = {};
    for (const [key, val] of keepsakeMarks.entries()) {
      serialized[key] = val;
    }
    fs.writeFileSync(KEEPSAKE_DATA_FILE, JSON.stringify(serialized, null, 2), 'utf8');
  } catch {
    // Graceful fallback if filesystem is read-only
  }
}

function pruneExpiredEntries() {
  const nowMs = Date.now();
  const nowSec = Math.floor(nowMs / 1000);

  for (const [key, entry] of verifyAttemptTracker) {
    if (nowMs >= entry.resetAt) {
      verifyAttemptTracker.delete(key);
    }
  }
  for (const [key, entry] of wishSubmissionTracker) {
    if (nowMs >= entry.resetAt) {
      wishSubmissionTracker.delete(key);
    }
  }
  for (const [jti, exp] of revokedSessions) {
    if (nowSec >= exp) {
      revokedSessions.delete(jti);
    }
  }
}

const cleanupInterval = setInterval(pruneExpiredEntries, 5 * 60 * 1000);
cleanupInterval.unref();

function timingSafeComparePhrase(candidate: string, expected: string): boolean {
  const key = crypto.randomBytes(32);
  const macA = crypto.createHmac('sha256', key).update(candidate, 'utf8').digest();
  const macB = crypto.createHmac('sha256', key).update(expected, 'utf8').digest();
  return crypto.timingSafeEqual(macA, macB);
}

function getConfiguredAccessCode(): string {
  return stripOuterQuotes(process.env.UNIVERSE_ACCESS_CODE);
}

function signVisitorSessionToken(): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'visitor',
      jti: crypto.randomUUID(),
      iat: nowSec,
      exp: nowSec + SESSION_TTL_SECONDS,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

interface VerifiedSession {
  valid: boolean;
  jti?: string;
  exp?: number;
}

function verifyVisitorSessionToken(token: string | undefined): VerifiedSession {
  if (!token || token.length > 2048) return { valid: false };
  const parts = token.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return { valid: false };
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: unknown;
      jti?: unknown;
      exp?: unknown;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      parsed.sub !== 'visitor' ||
      typeof parsed.jti !== 'string' ||
      parsed.jti.length < 16 ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= nowSec
    ) {
      return { valid: false };
    }
    if (revokedSessions.has(parsed.jti)) {
      return { valid: false };
    }
    return { valid: true, jti: parsed.jti, exp: parsed.exp };
  } catch {
    return { valid: false };
  }
}

function parseCookies(req: Request): Record<string, string> {
  const raw = req.headers.cookie || '';
  const out: Record<string, string> = {};
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

function extractSessionToken(req: Request): string | undefined {
  const cookies = parseCookies(req);
  if (cookies[SESSION_COOKIE_NAME]) {
    return cookies[SESSION_COOKIE_NAME];
  }
  // Development-only AI Studio iframe fallback when third-party iframe cookies are blocked by browser settings.
  // Strictly disabled in production (NODE_ENV=production or RENDER=true).
  if (isPreviewDevMode(IS_PRODUCTION)) {
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      const bearer = authHeader.slice(7).trim();
      if (bearer) return bearer;
    }
    const queryToken = req.query?.pt;
    if (typeof queryToken === 'string' && queryToken.trim().length > 0) {
      return queryToken.trim();
    }
  }
  return undefined;
}

function resolveVisitorSession(req: Request): VerifiedSession {
  const token = extractSessionToken(req);
  return verifyVisitorSessionToken(token);
}

function normalizeHostValue(raw: string | undefined): string {
  if (!raw) return '';
  const first = raw.split(',')[0].trim().toLowerCase();
  return first.replace(/:(80|443)$/, '');
}

function isSameOriginMutation(req: Request): boolean {
  const secFetchSite = String(req.headers['sec-fetch-site'] || '').trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    return false;
  }

  const origin = req.headers.origin;
  const hasXhrHeader = req.headers['x-requested-with'] === 'XMLHttpRequest';
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  const isJsonRequest = contentType.includes('application/json');

  if (origin) {
    try {
      const originHost = normalizeHostValue(new URL(origin).host);
      const forwardedHost = normalizeHostValue(req.headers['x-forwarded-host'] as string | undefined);
      const directHost = normalizeHostValue(req.headers.host);
      if (originHost && (originHost === forwardedHost || originHost === directHost)) {
        return true;
      }
      // Behind reverse proxies (e.g., Render / Cloudflare) that rewrite Host without forwarding
      // X-Forwarded-Host, browsers still enforce CORS preflight on custom X-Requested-With +
      // application/json headers because this server emits no Access-Control-Allow-Origin header.
      if (
        hasXhrHeader &&
        (secFetchSite === 'same-origin' ||
          ((!secFetchSite || secFetchSite === 'none') && isJsonRequest))
      ) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  return hasXhrHeader;
}

function buildCookieAttributes(req: Request, maxAgeSeconds: number): string[] {
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const originIsHttps =
    typeof req.headers.origin === 'string' && req.headers.origin.toLowerCase().startsWith('https://');
  const isHttps = IS_PRODUCTION || req.secure || forwardedProto === 'https' || originIsHttps;
  const parts = ['Path=/', 'HttpOnly', `Max-Age=${maxAgeSeconds}`];

  if (IS_PRODUCTION) {
    // Production site runs first-party over HTTPS: strict Lax protects against cross-site exposure.
    parts.push('Secure', 'SameSite=Lax');
  } else if (isHttps) {
    // HTTPS dev preview may render inside an embedded iframe; Partitioned scopes cookie to top-level site.
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts;
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const attrs = buildCookieAttributes(req, SESSION_TTL_SECONDS);
  res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; ${attrs.join('; ')}`);
}

function clearSessionCookie(req: Request, res: Response) {
  const attrs = buildCookieAttributes(req, 0);
  res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=; ${attrs.join('; ')}`);
}

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'local';
}

function isSafeHttpsUrl(raw: unknown, maxLen = 600): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > maxLen) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use('/api/chamber/wings/4/exam', express.json({ limit: '64kb' }));
  app.use(express.json({ limit: '16kb' }));

  // Baseline security headers (omit X-Frame-Options to remain compatible with preview iframe)
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  function logVerifyDiagnostic(payload: Record<string, unknown>) {
    console.info('[VERIFY]', JSON.stringify(payload));
  }

  app.get('/api/health', (_req: Request, res: Response) => {
    const accessCodeConfigured = Boolean(getConfiguredAccessCode());
    const sessionSecretConfigured = isStrongSessionSecret(getConfiguredSessionSecret());
    const previewAdapterActive = !accessCodeConfigured && isPreviewDevMode(IS_PRODUCTION);
    const distReady = fs.existsSync(path.resolve(process.cwd(), 'dist', 'index.html'));
    res.json({
      ok: true,
      service: 'universe-express',
      mode: IS_PRODUCTION ? 'production' : 'development',
      config: {
        accessCodeConfigured,
        sessionSecretConfigured,
        previewAdapterActive,
        distReady,
      },
      verificationConfigured:
        (accessCodeConfigured && sessionSecretConfigured) || previewAdapterActive,
    });
  });

  app.get('/api/access/status', (req: Request, res: Response) => {
    const session = resolveVisitorSession(req);
    res.json({ unlocked: session.valid });
  });

  app.post('/api/verify-code', (req: Request, res: Response) => {
    const envCode = getConfiguredAccessCode();
    const envConfigured = Boolean(envCode);
    const usePreviewAdapter = !envConfigured && isPreviewDevMode(IS_PRODUCTION);

    logVerifyDiagnostic({
      event: 'request_received',
      method: req.method,
      endpoint: req.originalUrl,
      mode: IS_PRODUCTION ? 'production' : 'development',
      accessCodeConfigured: envConfigured,
      previewAdapterActive: usePreviewAdapter,
      hasCodeField: typeof req.body?.code === 'string',
      hasOrigin: Boolean(req.headers.origin),
      secFetchSite: String(req.headers['sec-fetch-site'] || 'absent'),
    });

    try {
      if (!isSameOriginMutation(req)) {
        logVerifyDiagnostic({
          event: 'verification_result',
          endpoint: req.originalUrl,
          result: 'origin_rejected',
          sessionCreated: false,
          status: 403,
        });
        res.status(403).json({ error: 'Unable to continue right now.' });
        return;
      }

      const clientKey = getClientKey(req);
      const now = Date.now();
      const record = verifyAttemptTracker.get(clientKey);
      if (record && now < record.resetAt && record.count >= MAX_FAILED_ATTEMPTS) {
        const retrySeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
        res.setHeader('Retry-After', String(retrySeconds));
        logVerifyDiagnostic({
          event: 'verification_result',
          endpoint: req.originalUrl,
          result: 'rate_limited',
          sessionCreated: false,
          status: 429,
        });
        res.status(429).json({
          error: 'Take a quiet breath for a few moments before trying again ♡',
          retryAfterSeconds: retrySeconds,
        });
        return;
      }

      if (!envConfigured && !usePreviewAdapter) {
        logVerifyDiagnostic({
          event: 'verification_result',
          endpoint: req.originalUrl,
          accessCodeConfigured: false,
          result: 'env_missing',
          sessionCreated: false,
          status: 503,
        });
        res.status(503).json({
          error: 'Access verification is currently unavailable. Please try again shortly.',
        });
        return;
      }

      const candidate = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
      if (!candidate || candidate.length > 128) {
        logVerifyDiagnostic({
          event: 'verification_result',
          endpoint: req.originalUrl,
          result: 'invalid_input',
          sessionCreated: false,
          status: 400,
        });
        res.status(400).json({ error: "That's not the code. Try again ♡" });
        return;
      }

      const matches = envConfigured
        ? timingSafeComparePhrase(candidate, envCode)
        : verifyPreviewDevPhrase(candidate, IS_PRODUCTION);

      if (!matches) {
        if (verifyAttemptTracker.size >= MAX_TRACKER_ENTRIES) {
          pruneExpiredEntries();
        }
        const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
        verifyAttemptTracker.set(clientKey, {
          count: nextCount,
          resetAt: record && now < record.resetAt ? record.resetAt : now + VERIFY_WINDOW_MS,
        });
        logVerifyDiagnostic({
          event: 'verification_result',
          endpoint: req.originalUrl,
          result: 'phrase_mismatch',
          sessionCreated: false,
          status: 401,
        });
        res.status(401).json({
          error: "That's not the code. Try again ♡",
        });
        return;
      }

      verifyAttemptTracker.delete(clientKey);
      const token = signVisitorSessionToken();
      setSessionCookie(req, res, token);
      logVerifyDiagnostic({
        event: 'verification_result',
        endpoint: req.originalUrl,
        accessCodeConfigured: envConfigured,
        previewAdapterActive: usePreviewAdapter,
        result: 'accepted',
        sessionCreated: true,
        status: 200,
      });

      if (isPreviewDevMode(IS_PRODUCTION)) {
        res.json({ ok: true, previewToken: token });
      } else {
        res.json({ ok: true });
      }
    } catch (err) {
      const sanitizedName = err instanceof Error ? err.name : 'UnknownError';
      const sanitizedCode =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      console.error(
        '[VERIFY]',
        JSON.stringify({
          event: 'verification_exception',
          endpoint: req.originalUrl,
          errorName: sanitizedName,
          errorCode: sanitizedCode || undefined,
          sessionCreated: false,
          status: 500,
        })
      );
      res.status(500).json({
        error: 'Unable to verify right now. Please try again shortly.',
      });
    }
  });

  // Visitor access-reset endpoint (revokes the current visitor session server-side)
  app.post('/api/access/reset', (req: Request, res: Response) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    const session = resolveVisitorSession(req);
    if (session.valid && session.jti && session.exp) {
      revokedSessions.set(session.jti, session.exp);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/archive/content', (req: Request, res: Response) => {
    const hasSessionCookie = Boolean(extractSessionToken(req));
    const session = resolveVisitorSession(req);
    if (!session.valid) {
      logVerifyDiagnostic({
        event: 'archive_access',
        endpoint: req.originalUrl,
        hasCookieHeader: Boolean(req.headers.cookie),
        hasSessionCookie,
        sessionValid: false,
        status: 401,
      });
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    logVerifyDiagnostic({
      event: 'archive_access',
      endpoint: req.originalUrl,
      hasSessionCookie: true,
      sessionValid: true,
      status: 200,
    });
    const payload = getPrivateArchivePayload();
    res.json({
      ...payload,
      wishes: visitorWishes,
    });
  });

  app.post('/api/wishes', (req: Request, res: Response) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    const session = resolveVisitorSession(req);
    if (!session.valid) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    const clientKey = getClientKey(req);
    const now = Date.now();
    const record = wishSubmissionTracker.get(clientKey);
    if (record && now < record.resetAt && record.count >= MAX_WISH_SUBMISSIONS) {
      const retrySeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySeconds));
      res.status(429).json({ error: 'Please wait a few moments before sending another wish.' });
      return;
    }

    const body = req.body ?? {};
    const authorName = typeof body.authorName === 'string' ? body.authorName.trim().slice(0, 100) : '';
    const relationship = typeof body.relationship === 'string' ? body.relationship.trim().slice(0, 80) : '';
    const title = typeof body.title === 'string' ? body.title.trim().slice(0, 160) : '';
    const messageBody = typeof body.body === 'string' ? body.body.trim().slice(0, 3000) : '';
    const birthdayWish = typeof body.birthdayWish === 'string' ? body.birthdayWish.trim().slice(0, 800) : '';
    const sharedMemory = typeof body.sharedMemory === 'string' ? body.sharedMemory.trim().slice(0, 2000) : '';
    const optionalSurprise =
      typeof body.optionalSurprise === 'string' ? body.optionalSurprise.trim().slice(0, 1500) : '';
    const messageType = body.messageType === 'video' ? 'video' : 'letter';

    if (!authorName || !relationship || !title || !messageBody) {
      res.status(400).json({ error: 'Please fill in your name, how you know Sonakshi, headline, and letter.' });
      return;
    }

    const rawPhotos = Array.isArray(body.photoUrls) ? body.photoUrls.slice(0, 4) : [];
    const rawCaptions = Array.isArray(body.photoCaptions) ? body.photoCaptions.slice(0, 4) : [];
    const photoUrls: string[] = [];
    const photoCaptions: string[] = [];

    for (let i = 0; i < rawPhotos.length; i++) {
      if (isSafeHttpsUrl(rawPhotos[i], 600)) {
        photoUrls.push(rawPhotos[i].trim());
        photoCaptions.push(
          typeof rawCaptions[i] === 'string' ? rawCaptions[i].trim().slice(0, 300) : ''
        );
      }
    }

    let videoUrl = '';
    if (typeof body.videoUrl === 'string' && body.videoUrl.trim().length > 0) {
      if (!isSafeHttpsUrl(body.videoUrl, 600)) {
        res.status(400).json({ error: 'Video links must begin with https://' });
        return;
      }
      videoUrl = body.videoUrl.trim();
    }

    if (wishSubmissionTracker.size >= MAX_TRACKER_ENTRIES) {
      pruneExpiredEntries();
    }
    wishSubmissionTracker.set(clientKey, {
      count: record && now < record.resetAt ? record.count + 1 : 1,
      resetAt: record && now < record.resetAt ? record.resetAt : now + WISH_WINDOW_MS,
    });

    const wish: StoredVisitorWish = {
      id: `wish_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      authorUid: 'visitor',
      authorName,
      relationship,
      messageType: videoUrl ? 'video' : messageType,
      title,
      body: messageBody,
      birthdayWish,
      sharedMemory,
      optionalSurprise,
      photoUrls,
      photoCaptions,
      videoUrl,
      thumbnailUrl: '',
      contributorId: '',
      status: 'approved',
      createdAt: now,
      updatedAt: now,
    };

    visitorWishes.unshift(wish);
    if (visitorWishes.length > MAX_STORED_WISHES) {
      visitorWishes.length = MAX_STORED_WISHES;
    }
    persistVisitorWishesToDisk();

    res.status(201).json({ ok: true, wish });
  });

  app.delete('/api/wishes/:wishId', (req: Request, res: Response) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    const session = resolveVisitorSession(req);
    if (!session.valid) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    const wishId = String(req.params.wishId || '').trim();
    if (!WISH_ID_REGEX.test(wishId)) {
      res.status(400).json({ error: 'Invalid wish identifier.' });
      return;
    }

    const index = visitorWishes.findIndex((w) => w.id === wishId);
    if (index === -1) {
      res.status(404).json({ error: 'Birthday wish not found.' });
      return;
    }

    visitorWishes.splice(index, 1);
    persistVisitorWishesToDisk();
    res.json({ ok: true, deletedId: wishId });
  });

  // Personal Keepsake Marks (favourite stars & private margin notes)
  app.get('/api/keepsake/marks', (req: Request, res: Response) => {
    const session = resolveVisitorSession(req);
    if (!session.valid) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const marks: Record<string, StoredKeepsakeMark> = {};
    for (const [key, val] of keepsakeMarks.entries()) {
      marks[key] = val;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.json({ ok: true, marks });
  });

  app.put('/api/keepsake/marks/:memoryId', (req: Request, res: Response) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    const session = resolveVisitorSession(req);
    if (!session.valid) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }

    const memoryId = String(req.params.memoryId || '').trim().toLowerCase();
    if (!KEEPSAKE_ID_REGEX.test(memoryId)) {
      res.status(400).json({ error: 'Invalid memory identifier.' });
      return;
    }

    const body = req.body ?? {};
    const existing = keepsakeMarks.get(memoryId);
    const starred =
      typeof body.starred === 'boolean' ? body.starred : Boolean(existing?.starred);
    const note =
      typeof body.note === 'string'
        ? body.note.trim().slice(0, 280)
        : existing?.note || '';

    if (!starred && !note) {
      keepsakeMarks.delete(memoryId);
      persistKeepsakeMarksToDisk();
      res.json({ ok: true, mark: null });
      return;
    }

    if (!existing && keepsakeMarks.size >= MAX_KEEPSAKE_MARKS) {
      res.status(400).json({ error: 'Keepsake note limit reached.' });
      return;
    }

    const saved: StoredKeepsakeMark = {
      memoryId,
      starred,
      note,
      updatedAt: Date.now(),
    };
    keepsakeMarks.set(memoryId, saved);
    persistKeepsakeMarksToDisk();
    res.json({ ok: true, mark: saved });
  });

  function resolvePrivateImagePath(fileName: string): string | null {
    const srcPath = path.resolve(process.cwd(), 'src/assets/images', fileName);
    if (fs.existsSync(srcPath)) return srcPath;
    const distPath = path.resolve(process.cwd(), 'dist/src/assets/images', fileName);
    if (fs.existsSync(distPath)) return distPath;
    return null;
  }

  app.get('/api/media/mood/:key', (req: Request, res: Response) => {
    const session = resolveVisitorSession(req);
    if (!session.valid) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const key = String(req.params.key || '');
    const fileName = Object.prototype.hasOwnProperty.call(MOOD_ASSET_FILES, key)
      ? MOOD_ASSET_FILES[key]
      : undefined;
    if (!fileName) {
      res.status(404).json({ error: 'Media not found.' });
      return;
    }
    const filePath = resolvePrivateImagePath(fileName);
    if (!filePath) {
      res.status(404).json({ error: 'Media unavailable.' });
      return;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.type('image/jpeg');
    res.sendFile(filePath);
  });

  app.get('/api/media/chamber/:key', (req: Request, res: Response) => {
    const session = resolveVisitorSession(req);
    if (!session.valid) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    const key = String(req.params.key || '');
    const fileName = Object.prototype.hasOwnProperty.call(CHAMBER_ASSET_FILES, key)
      ? CHAMBER_ASSET_FILES[key]
      : undefined;
    if (!fileName) {
      res.status(404).json({ error: 'Media not found.' });
      return;
    }
    const filePath = resolvePrivateImagePath(fileName);
    if (!filePath) {
      res.status(404).json({ error: 'Media unavailable.' });
      return;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.type('image/jpeg');
    res.sendFile(filePath);
  });

  registerChamberRoutes(app, {
    resolveUniverseSessionValid: (req) => resolveVisitorSession(req).valid,
    isSameOriginMutation,
    signingSecret: SESSION_SIGNING_SECRET,
    isProduction: IS_PRODUCTION,
  });

  // Always return JSON for unknown /api/* routes instead of falling through to HTML
  app.use('/api', (req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint not found.' });
  });

  // Protect raw image asset directory from unauthenticated direct URL access
  app.use('/src/assets', (req: Request, res: Response, next: NextFunction) => {
    const session = resolveVisitorSession(req);
    if (!session.valid) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    next();
  });

  // JSON error handler for malformed JSON bodies or unexpected API middleware errors
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (!req.path.startsWith('/api')) {
      next(err);
      return;
    }
    const status =
      typeof err === 'object' &&
      err !== null &&
      'status' in err &&
      typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const errorName = err instanceof Error ? err.name : 'MiddlewareError';
    console.error(
      '[API_ERROR]',
      JSON.stringify({
        method: req.method,
        endpoint: req.originalUrl,
        errorName,
        status,
      })
    );
    res.status(status).json({
      error:
        status === 400
          ? 'Invalid request format.'
          : 'Unable to verify right now. Please try again shortly.',
    });
  });

  // Strictly block direct HTTP access to server-side source files, answer keys, env, and local data
  app.use((req: Request, res: Response, next: NextFunction) => {
    let decodedPath = req.path;
    try {
      decodedPath = decodeURIComponent(req.path);
    } catch {
      res.status(400).end();
      return;
    }
    const normalized = decodedPath.replace(/\\+/g, '/').toLowerCase();
    if (
      normalized === '/server' ||
      normalized.startsWith('/server/') ||
      normalized.startsWith('/@fs/') && normalized.includes('/server/') ||
      normalized === '/.env' ||
      normalized.startsWith('/.env.') ||
      normalized.startsWith('/.data/')
    ) {
      res.status(404).json({ error: 'Not found.' });
      return;
    }
    next();
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const distReady = fs.existsSync(path.resolve(process.cwd(), 'dist', 'index.html'));
  if (IS_PRODUCTION && !distReady) {
    console.error(
      '[STARTUP] dist/index.html is missing in production. Ensure Render Build Command runs "npm install && npm run build".'
    );
  }
  if (!getConfiguredAccessCode()) {
    console.warn(
      '[SECURITY] UNIVERSE_ACCESS_CODE is not configured. Verification will fail securely with 503 until set.'
    );
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.info(
      '[STARTUP]',
      JSON.stringify({
        mode: IS_PRODUCTION ? 'production' : 'development',
        port: PORT,
        accessCodeConfigured: Boolean(getConfiguredAccessCode()),
        sessionSecretConfigured: isStrongSessionSecret(getConfiguredSessionSecret()),
        distReady,
      })
    );
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
