import { eq } from "drizzle-orm";
import { schema, type Db } from "@/lib/db";
import {
  CONFIRM_TOKEN_TTL_MS,
  createToken,
  hashToken,
  isTokenExpired,
} from "./tokens";

const { newsletterSubscribers: subscribers } = schema;

/**
 * Starts (or restarts) double opt-in for an address (SPEC §11.6). Returns fresh
 * tokens to email, or null when the address is already confirmed — the caller shows
 * the same neutral message either way, so addresses cannot be enumerated.
 */
export async function startSubscription(
  db: Db,
  email: string,
  locale: "en" | "sw",
): Promise<{ confirmToken: string; unsubscribeToken: string } | null> {
  const [existing] = await db
    .select({ status: subscribers.status })
    .from(subscribers)
    .where(eq(subscribers.email, email))
    .limit(1);
  if (existing?.status === "confirmed") return null;

  const confirmToken = createToken(CONFIRM_TOKEN_TTL_MS);
  const unsubscribeToken = createToken();
  const values = {
    locale,
    status: "pending" as const,
    confirmTokenHash: hashToken(confirmToken),
    unsubscribeTokenHash: hashToken(unsubscribeToken),
    confirmedAt: null,
  };
  await db
    .insert(subscribers)
    .values({ email, ...values })
    .onConflictDoUpdate({ target: subscribers.email, set: values });
  return { confirmToken, unsubscribeToken };
}

/** Confirms a subscription. Opening the same valid link twice still succeeds. */
export async function confirmSubscription(
  db: Db,
  token: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: subscribers.id, status: subscribers.status })
    .from(subscribers)
    .where(eq(subscribers.confirmTokenHash, hashToken(token)))
    .limit(1);
  if (!row) return false;
  if (row.status === "confirmed") return true;
  if (row.status !== "pending" || isTokenExpired(token)) return false;
  await db
    .update(subscribers)
    .set({ status: "confirmed", confirmedAt: new Date() })
    .where(eq(subscribers.id, row.id));
  return true;
}

/** True when the token belongs to a subscriber (used to show the unsubscribe prompt). */
export async function isUnsubscribeToken(
  db: Db,
  token: string,
): Promise<boolean> {
  const [row] = await db
    .select({ id: subscribers.id })
    .from(subscribers)
    .where(eq(subscribers.unsubscribeTokenHash, hashToken(token)))
    .limit(1);
  return !!row;
}

export async function unsubscribe(db: Db, token: string): Promise<boolean> {
  const rows = await db
    .update(subscribers)
    .set({ status: "unsubscribed", confirmTokenHash: null })
    .where(eq(subscribers.unsubscribeTokenHash, hashToken(token)))
    .returning({ id: subscribers.id });
  return rows.length > 0;
}
