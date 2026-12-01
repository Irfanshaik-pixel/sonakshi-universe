import { getPrivateArchivePayload, MOOD_ASSET_FILES } from '../../server/privateContent';

interface Env {
  UNIVERSE_ACCESS_CODE?: string;
  SESSION_SECRET?: string;
  ASSETS?: { fetch: (request: Request | string) => Promise<Response> };
}

interface CfContext {
  request: Request;
  env: Env;
}

const SESSION_COOKIE = 'universe_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

// Salted PBKDF2-SHA256 verifier used when UNIVERSE_ACCESS_CODE secret is unset
const FALLBACK_PBKDF2 = {
  salt: '25cd02cb13de1ed45a6c099f4999ca44',
  hashHex: '098556fb7c2009a52b0992ca8953f749fa39bfa05c3628cbcd84866e7a1f55aa',
};

// Per-isolate rate limit guard (pair with Cloudflare WAF Rate Limiting rules in production)
const attemptTracker = new Map<string, { count: number; resetAt: number }>();

async function verifyPbkdf2(candidate: string): Promise<boolean> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(candidate), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(FALLBACK_PBKDF2.salt),
      iterations: 100000,
      hash: 'SHA-256',
    },
    key,
    256
  );
  const derivedHex = Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return constantTimeCompare(derivedHex, FALLBACK_PBKDF2.hashHex);
}

function constantTimeCompare(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aBytes = enc.encode(a);
  const bBytes = enc.encode(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }
  return diff === 0;
}

async function signPayload(payloadB64: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payloadB64));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

async function createToken(secret: string): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = btoa(JSON.stringify({ role: 'visitor', exp }))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  const sig = await signPayload(payload, secret);
  return `${payload}.${sig}`;
}

async function verifyToken(token: string | undefined, secret: string): Promise<boolean> {
  if (!token || !secret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expected = await signPayload(payload, secret);
  if (!constantTimeCompare(sig, expected)) return false;
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof json.exp === 'number' && json.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}

function getCookie(req: Request, name: string): string | undefined {
  const raw = req.headers.get('cookie') || '';
  for (const part of raw.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return undefined;
}

function isSameOriginRequest(req: Request): boolean {
  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return req.headers.get('x-requested-with') === 'XMLHttpRequest';
}

export async function onRequest(context: CfContext): Promise<Response> {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname;
  const accessCode = (env.UNIVERSE_ACCESS_CODE || '').trim();
  const secret = env.SESSION_SECRET || accessCode || `${FALLBACK_PBKDF2.salt}:${FALLBACK_PBKDF2.hashHex}`;

  const cookieToken = getCookie(request, SESSION_COOKIE);
  const authHeader = request.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  const isAuthenticated =
    (await verifyToken(cookieToken, secret)) || (await verifyToken(bearerToken, secret));

  if (path === '/api/auth/status' && request.method === 'GET') {
    return Response.json({ unlocked: isAuthenticated });
  }

  if (path === '/api/verify-code' && request.method === 'POST') {
    if (!isSameOriginRequest(request)) {
      return Response.json({ error: 'Unable to continue right now.' }, { status: 403 });
    }

    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    const now = Date.now();
    const record = attemptTracker.get(ip);
    if (record && now < record.resetAt && record.count >= 5) {
      return Response.json(
        { error: 'Take a quiet breath for a few moments before trying again ♡' },
        { status: 429 }
      );
    }

    let body: { code?: unknown } = {};
    try {
      body = (await request.json()) as { code?: unknown };
    } catch {
      return Response.json(
        { error: "Oops! That's not the secret, sweetheart. Try again ♡" },
        { status: 400 }
      );
    }

    const submitted = typeof body.code === 'string' ? body.code.trim() : '';
    if (!submitted) {
      return Response.json(
        { error: "Oops! That's not the secret, sweetheart. Try again ♡" },
        { status: 400 }
      );
    }

    const matches =
      accessCode.length > 0
        ? constantTimeCompare(submitted, accessCode)
        : await verifyPbkdf2(submitted);

    if (!matches) {
      const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
      attemptTracker.set(ip, {
        count: nextCount,
        resetAt: record && now < record.resetAt ? record.resetAt : now + 15 * 60 * 1000,
      });
      return Response.json(
        { error: "Oops! That's not the secret, sweetheart. Try again ♡" },
        { status: 401 }
      );
    }

    attemptTracker.delete(ip);
    const token = await createToken(secret);
    const headers = new Headers({
      'Content-Type': 'application/json',
      'Set-Cookie': `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${SESSION_TTL_SECONDS}`,
    });
    return new Response(JSON.stringify({ ok: true, sessionToken: token }), {
      status: 200,
      headers,
    });
  }

  if (path === '/api/auth/logout' && request.method === 'POST') {
    if (!isSameOriginRequest(request)) {
      return Response.json({ error: 'Origin check failed.' }, { status: 403 });
    }
    const headers = new Headers({
      'Content-Type': 'application/json',
      'Set-Cookie': `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`,
    });
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  }

  if (path === '/api/archive/content' && request.method === 'GET') {
    if (!isAuthenticated) {
      return Response.json({ error: 'Verification required.' }, { status: 401 });
    }
    return Response.json(getPrivateArchivePayload());
  }

  if (path.startsWith('/api/media/mood/') && request.method === 'GET') {
    if (!isAuthenticated) {
      return Response.json({ error: 'Verification required.' }, { status: 401 });
    }
    const key = path.slice('/api/media/mood/'.length);
    const fileName = Object.prototype.hasOwnProperty.call(MOOD_ASSET_FILES, key)
      ? MOOD_ASSET_FILES[key]
      : undefined;
    if (!fileName || !env.ASSETS) {
      return Response.json({ error: 'Media not found.' }, { status: 404 });
    }
    const assetUrl = new URL(`/src/assets/images/${fileName}`, url.origin);
    const assetRes = await env.ASSETS.fetch(new Request(assetUrl.toString()));
    const headers = new Headers(assetRes.headers);
    headers.set('Cache-Control', 'private, no-store');
    return new Response(assetRes.body, { status: assetRes.status, headers });
  }

  return Response.json({ error: 'Not found' }, { status: 404 });
}
