import { createHash } from "node:crypto";
import { sql } from "drizzle-orm";
import type { Db } from "@/lib/db";

/*
 * Rate limiting (SPEC §11.1, §18): 5 submissions per 10 minutes, per IP, per action.
 * The IP is only ever used inside a salted SHA-256 hash; counters older than 24 hours
 * are purged.
 */

export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const PURGE_AFTER_MS = 24 * 60 * 60 * 1000;

export function rateLimitKey(salt: string, ip: string, action: string): string {
  return createHash("sha256").update(`${salt}:${ip}:${action}`).digest("hex");
}

/** Counts a hit in the current window and returns the new count. */
export interface RateLimitStore {
  hit(key: string, now: Date, windowMs: number): Promise<number>;
}

/** Returns true when this submission is allowed, counting it either way. */
export async function checkRateLimit(
  store: RateLimitStore,
  key: string,
  now = new Date(),
): Promise<boolean> {
  const count = await store.hit(key, now, RATE_LIMIT_WINDOW_MS);
  return count <= RATE_LIMIT_MAX;
}

/** In-memory store for tests and local development without a database. */
export function memoryStore(): RateLimitStore {
  const windows = new Map<string, { start: number; count: number }>();
  return {
    hit(key, now, windowMs) {
      const current = windows.get(key);
      const next =
        current && now.getTime() - current.start < windowMs
          ? { start: current.start, count: current.count + 1 }
          : { start: now.getTime(), count: 1 };
      windows.set(key, next);
      return Promise.resolve(next.count);
    },
  };
}

/** Postgres store: one atomic upsert per hit, so concurrent requests cannot race. */
export function postgresStore(db: Db): RateLimitStore {
  return {
    async hit(key, now, windowMs) {
      const nowIso = now.toISOString();
      const windowStart = new Date(now.getTime() - windowMs).toISOString();
      const purgeBefore = new Date(
        now.getTime() - PURGE_AFTER_MS,
      ).toISOString();
      await db.execute(
        sql`delete from rate_limits where window_start < ${purgeBefore}::timestamptz`,
      );
      const rows = await db.execute<{ count: number }>(sql`
        insert into rate_limits (key, window_start, count)
        values (${key}, ${nowIso}::timestamptz, 1)
        on conflict (key) do update set
          count = case
            when rate_limits.window_start <= ${windowStart}::timestamptz then 1
            else rate_limits.count + 1
          end,
          window_start = case
            when rate_limits.window_start <= ${windowStart}::timestamptz
              then ${nowIso}::timestamptz
            else rate_limits.window_start
          end
        returning count
      `);
      return Number(rows[0]?.count ?? 1);
    },
  };
}
