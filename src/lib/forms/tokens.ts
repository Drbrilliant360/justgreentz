import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/*
 * Newsletter tokens (SPEC §11.6). The raw token only ever exists in the emailed
 * link; the database keeps its SHA-256 hash, so a database leak cannot be used to
 * confirm or unsubscribe anyone.
 */

export const CONFIRM_TOKEN_TTL_MS = 72 * 60 * 60 * 1000;

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** A random URL-safe token. With `ttlMs`, the expiry time is part of the token. */
export function createToken(ttlMs?: number, now = Date.now()): string {
  const random = randomBytes(32).toString("base64url");
  return ttlMs ? `${(now + ttlMs).toString(36)}.${random}` : random;
}

/**
 * True when a token made with a TTL is past its expiry or malformed. The expiry is
 * covered by the stored hash, so it cannot be edited without invalidating the token.
 */
export function isTokenExpired(token: string, now = Date.now()): boolean {
  const [expiry, random] = token.split(".");
  if (!expiry || !random) return true;
  const expiresAt = Number.parseInt(expiry, 36);
  return !Number.isFinite(expiresAt) || expiresAt <= now;
}

/** Constant-time comparison for secrets and hashes. */
export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
