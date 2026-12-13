import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

export type Db = PostgresJsDatabase<typeof schema>;

// Reuse one pool across hot reloads and warm serverless invocations.
const globalForDb = globalThis as { jgtzDb?: Db };

/** The database, or null when `DATABASE_URL` is not set (forms then say so politely). */
export function getDb(): Db | null {
  if (!env.DATABASE_URL) return null;
  globalForDb.jgtzDb ??= drizzle(
    // `prepare: false` keeps this compatible with Neon's pooled (PgBouncer) endpoint.
    postgres(env.DATABASE_URL, { max: 5, idle_timeout: 20, prepare: false }),
    { schema },
  );
  return globalForDb.jgtzDb;
}

export { schema };
