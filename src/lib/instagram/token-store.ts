import { eq } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";
import { env } from "@/lib/env";
import { decryptToken, encryptToken, parseKey } from "./crypto";

const { instagramTokens } = schema;
// A long-lived token lasts 60 days; assume a little less for the one pasted in by hand.
const INITIAL_LIFETIME_MS = 55 * 24 * 60 * 60 * 1000;

export type StoredToken = { token: string; expiresAt: Date };

/** True when the database and encryption key needed for the feed are both present. */
export function isInstagramConfigured(): boolean {
  return !!env.DATABASE_URL && !!parseKey(env.INSTAGRAM_TOKEN_KEY);
}

export async function saveToken(token: string, expiresAt: Date): Promise<void> {
  const db = getDb();
  const key = parseKey(env.INSTAGRAM_TOKEN_KEY);
  if (!db || !key) throw new Error("Instagram token store is not configured");
  const values = { accessToken: encryptToken(token, key), expiresAt };
  await db
    .insert(instagramTokens)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: instagramTokens.id, set: values });
}

/**
 * The current token, decrypted. The first time, it is seeded from
 * INSTAGRAM_INITIAL_ACCESS_TOKEN (SPEC §20); after that only the database copy is used.
 */
export async function loadToken(): Promise<StoredToken | null> {
  const db = getDb();
  const key = parseKey(env.INSTAGRAM_TOKEN_KEY);
  if (!db || !key) return null;
  const [row] = await db
    .select()
    .from(instagramTokens)
    .where(eq(instagramTokens.id, 1))
    .limit(1);
  if (row) {
    const token = decryptToken(row.accessToken, key);
    return token ? { token, expiresAt: row.expiresAt } : null;
  }
  if (!env.INSTAGRAM_INITIAL_ACCESS_TOKEN) return null;
  const seeded = {
    token: env.INSTAGRAM_INITIAL_ACCESS_TOKEN,
    expiresAt: new Date(Date.now() + INITIAL_LIFETIME_MS),
  };
  await saveToken(seeded.token, seeded.expiresAt);
  return seeded;
}
