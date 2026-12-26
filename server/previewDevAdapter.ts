import crypto from 'node:crypto';

/**
 * Dedicated development-only verification adapter for Google AI Studio preview.
 *
 * Security invariants:
 * - Strictly disabled whenever NODE_ENV === 'production' or RENDER === 'true'.
 * - Never imported in client code or bundled into production frontend assets.
 * - Accepts only the exact case-sensitive phrase (after outer whitespace trimming)
 *   using constant-time SHA-256 digest comparison when UNIVERSE_ACCESS_CODE is unset
 *   in local development preview.
 */
const DEV_PREVIEW_PHRASE_DIGEST = Buffer.from(
  'b2a900af378d5e8c112f2419f8dd492dde2939124cfe49f9c2813b9bf1c3c174',
  'hex'
);

export function isPreviewDevMode(isProduction: boolean): boolean {
  if (isProduction) return false;
  if (process.env.NODE_ENV === 'production') return false;
  if (process.env.RENDER === 'true') return false;
  return true;
}

export function verifyPreviewDevPhrase(candidate: string, isProduction: boolean): boolean {
  if (!isPreviewDevMode(isProduction)) {
    return false;
  }
  const digest = crypto.createHash('sha256').update(candidate, 'utf8').digest();
  if (digest.length !== DEV_PREVIEW_PHRASE_DIGEST.length) {
    return false;
  }
  return crypto.timingSafeEqual(digest, DEV_PREVIEW_PHRASE_DIGEST);
}
