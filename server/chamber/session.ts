import crypto from 'node:crypto';
import type { Request, Response } from 'express';

const CHAMBER_PROFILE_COOKIE = 'chamber_profile';
const PROFILE_TTL_SECONDS = 60 * 60 * 24 * 180; // 180 days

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

export function extractChamberVisitorKey(
  req: Request,
  signingSecret: string
): string | null {
  const cookies = parseCookies(req);
  const raw = cookies[CHAMBER_PROFILE_COOKIE] || (req.headers['x-chamber-profile'] as string | undefined);
  if (!raw || raw.length > 512) return null;

  const parts = raw.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;

  const expectedSig = crypto
    .createHmac('sha256', signingSecret)
    .update(payloadB64)
    .digest('base64url');

  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      vk?: unknown;
      exp?: unknown;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      typeof parsed.vk !== 'string' ||
      !/^[a-zA-Z0-9_-]{16,64}$/.test(parsed.vk) ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= nowSec
    ) {
      return null;
    }
    return parsed.vk;
  } catch {
    return null;
  }
}

export function signChamberVisitorCookieValue(
  visitorKey: string,
  signingSecret: string
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(
    JSON.stringify({
      vk: visitorKey,
      iat: nowSec,
      exp: nowSec + PROFILE_TTL_SECONDS,
    }),
    'utf8'
  ).toString('base64url');

  const sig = crypto
    .createHmac('sha256', signingSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function setChamberVisitorCookie(
  req: Request,
  res: Response,
  visitorKey: string,
  signingSecret: string,
  isProduction: boolean
): void {
  const token = signChamberVisitorCookieValue(visitorKey, signingSecret);
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const originIsHttps =
    typeof req.headers.origin === 'string' && req.headers.origin.toLowerCase().startsWith('https://');
  const isHttps = isProduction || req.secure || forwardedProto === 'https' || originIsHttps;

  const attrs = ['Path=/', 'HttpOnly', `Max-Age=${PROFILE_TTL_SECONDS}`];
  if (isProduction) {
    attrs.push('Secure', 'SameSite=Lax');
  } else if (isHttps) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }

  // Append alongside any existing Set-Cookie headers cleanly
  const headerVal = `${CHAMBER_PROFILE_COOKIE}=${encodeURIComponent(token)}; ${attrs.join('; ')}`;
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', headerVal);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, headerVal]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), headerVal]);
  }
}

export function generateVisitorKey(): string {
  return `cp_${crypto.randomBytes(18).toString('base64url')}`;
}
