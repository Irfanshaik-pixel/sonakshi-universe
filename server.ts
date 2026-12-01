import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import {
  CHAMBER_ASSET_FILES,
  getPrivateArchivePayload,
  MOOD_ASSET_FILES,
} from './server/privateContent.ts';

const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE_NAME = 'universe_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

// Read Firebase projectId cleanly without hardcoding secrets
const firebaseConfigPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
let firebaseProjectId = process.env.VITE_FIREBASE_PROJECT_ID || '';
if (!firebaseProjectId && fs.existsSync(firebaseConfigPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf8')) as { projectId?: string };
    firebaseProjectId = raw.projectId || '';
  } catch {
    firebaseProjectId = '';
  }
}

if (firebaseProjectId) {
  if (!getApps().length) {
    initializeApp({ projectId: firebaseProjectId });
  } else {
    getApp();
  }
}

// Signing key: read from process.env or generate ephemeral CSPRNG key in memory
const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

// Salted scrypt verifier used when UNIVERSE_ACCESS_CODE is not yet set in Secrets
const FALLBACK_PASSCODE_VERIFIER = {
  salt: '98b598f8df290a821bfa2e2527cd1ee6',
  hashHex:
    'd8309d6d5c78d26849b4c04f7b14371095aaeddbdea34696dbe57a7ba9b1a0a9d8292f6ade06bf44cbfc94f3a321ece1e1a1ba07ac0819c23c5bd78f23fc995a',
};

// In-memory sliding window rate limiter keyed by IP
interface AttemptEntry {
  count: number;
  resetAt: number;
}
const attemptTracker = new Map<string, AttemptEntry>();

function hashWithScrypt(secretText: string, salt: string): Buffer {
  return crypto.scryptSync(secretText, salt, 64);
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const salt = 'universe-const-compare-salt';
  const hashA = hashWithScrypt(a, salt);
  const hashB = hashWithScrypt(b, salt);
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyAgainstSaltedHash(candidate: string): boolean {
  const derived = hashWithScrypt(candidate, FALLBACK_PASSCODE_VERIFIER.salt);
  const expected = Buffer.from(FALLBACK_PASSCODE_VERIFIER.hashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function getConfiguredCode(): string {
  return (process.env.UNIVERSE_ACCESS_CODE || '').trim();
}

function signSessionToken(role: 'visitor' | 'firebase'): string {
  const payload = Buffer.from(
    JSON.stringify({
      role,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }),
    'utf8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): { valid: boolean; role?: string } {
  if (!token) return { valid: false };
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
      role?: string;
      exp?: number;
    };
    if (typeof parsed.exp !== 'number' || parsed.exp <= Math.floor(Date.now() / 1000)) {
      return { valid: false };
    }
    return { valid: true, role: parsed.role };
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
      out[key] = decodeURIComponent(val);
    }
  }
  return out;
}

function isSameOriginMutation(req: Request): boolean {
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return req.headers['x-requested-with'] === 'XMLHttpRequest';
}

function setSessionCookie(req: Request, res: Response, token: string) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

async function resolveAuth(req: Request): Promise<boolean> {
  const cookies = parseCookies(req);
  if (verifySessionToken(cookies[SESSION_COOKIE_NAME]).valid) {
    return true;
  }

  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  if (!bearer) return false;

  if (verifySessionToken(bearer).valid) {
    return true;
  }

  if (firebaseProjectId) {
    try {
      const decoded = await getAdminAuth().verifyIdToken(bearer);
      return Boolean(decoded.uid && decoded.email_verified);
    } catch {
      return false;
    }
  }

  return false;
}

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'local';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/auth/status', async (req: Request, res: Response) => {
    const unlocked = await resolveAuth(req);
    res.json({ unlocked });
  });

  app.post('/api/verify-code', (req: Request, res: Response) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Unable to continue right now.' });
      return;
    }

    const clientKey = getClientKey(req);
    const now = Date.now();
    const record = attemptTracker.get(clientKey);
    if (record && now < record.resetAt && record.count >= MAX_FAILED_ATTEMPTS) {
      const retrySeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySeconds));
      res.status(429).json({
        error: 'Take a quiet breath for a few moments before trying again ♡',
        retryAfterSeconds: retrySeconds,
      });
      return;
    }

    const candidate = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
    if (!candidate) {
      res.status(400).json({ error: "Oops! That's not the secret, sweetheart. Try again ♡" });
      return;
    }

    const envCode = getConfiguredCode();
    const matches =
      envCode.length > 0
        ? timingSafeCompareStrings(candidate, envCode)
        : verifyAgainstSaltedHash(candidate);

    if (!matches) {
      const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
      attemptTracker.set(clientKey, {
        count: nextCount,
        resetAt: record && now < record.resetAt ? record.resetAt : now + WINDOW_MS,
      });
      res.status(401).json({
        error: "Oops! That's not the secret, sweetheart. Try again ♡",
      });
      return;
    }

    attemptTracker.delete(clientKey);
    const token = signSessionToken('visitor');
    setSessionCookie(req, res, token);
    res.json({ ok: true, sessionToken: token });
  });

  app.post('/api/auth/firebase-session', async (req: Request, res: Response) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    if (!idToken || !firebaseProjectId) {
      res.status(400).json({ error: 'Valid Firebase token required.' });
      return;
    }
    try {
      const decoded = await getAdminAuth().verifyIdToken(idToken);
      if (!decoded.uid || !decoded.email_verified) {
        res.status(403).json({ error: 'Verified email account required.' });
        return;
      }
      const token = signSessionToken('firebase');
      setSessionCookie(req, res, token);
      res.json({ ok: true, sessionToken: token });
    } catch {
      res.status(401).json({ error: 'Could not verify Firebase session.' });
    }
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    if (!isSameOriginMutation(req)) {
      res.status(403).json({ error: 'Origin verification failed.' });
      return;
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/archive/content', async (req: Request, res: Response) => {
    const authorized = await resolveAuth(req);
    if (!authorized) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json(getPrivateArchivePayload());
  });

  app.get('/api/media/mood/:key', async (req: Request, res: Response) => {
    const authorized = await resolveAuth(req);
    if (!authorized) {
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
    const filePath = path.resolve(process.cwd(), 'src/assets/images', fileName);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Media unavailable.' });
      return;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.type('image/jpeg');
    res.sendFile(filePath);
  });

  app.get('/api/media/chamber/:key', async (req: Request, res: Response) => {
    const authorized = await resolveAuth(req);
    if (!authorized) {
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
    const filePath = path.resolve(process.cwd(), 'src/assets/images', fileName);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Media unavailable.' });
      return;
    }
    res.setHeader('Cache-Control', 'private, no-store');
    res.type('image/jpeg');
    res.sendFile(filePath);
  });

  // Protect raw image asset directory from unauthenticated direct URL access
  app.use('/src/assets', async (req: Request, res: Response, next) => {
    const authorized = await resolveAuth(req);
    if (!authorized) {
      res.status(401).json({ error: 'Verification required.' });
      return;
    }
    next();
  });

  if (process.env.NODE_ENV !== 'production') {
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
