import { z } from "zod";

/**
 * Environment validation (SPEC §20). The app fails fast with a clear message when a
 * required variable is missing. Variables for later phases are optional until the
 * phase that needs them makes them required here.
 */
const isProduction = process.env.VERCEL_ENV === "production";

const optional = z.preprocess(
  (v) => (v === "" ? undefined : v),
  z.string().optional(),
);

const schema = z.object({
  NEXT_PUBLIC_SITE_URL: isProduction
    ? z.url({
        error:
          "NEXT_PUBLIC_SITE_URL is required in production (e.g. https://justgreentz.org)",
      })
    : z.preprocess(
        (v) => (v === "" || v === undefined ? "http://localhost:3000" : v),
        z.url(),
      ),

  // Phase 2 — Sanity
  NEXT_PUBLIC_SANITY_PROJECT_ID: optional,
  NEXT_PUBLIC_SANITY_DATASET: optional,
  NEXT_PUBLIC_SANITY_API_VERSION: optional,
  SANITY_API_READ_TOKEN: optional,
  SANITY_API_WRITE_TOKEN: optional,
  SANITY_REVALIDATE_SECRET: optional,
  // Phase 4 — database, email, anti-spam
  DATABASE_URL: optional,
  RESEND_API_KEY: optional,
  EMAIL_FROM: optional,
  EMAIL_NOTIFY_TO: optional,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optional,
  TURNSTILE_SECRET_KEY: optional,
  RATE_LIMIT_SALT: optional,
  // Phase 6 — Instagram
  INSTAGRAM_INITIAL_ACCESS_TOKEN: optional,
  INSTAGRAM_TOKEN_KEY: optional,
  CRON_SECRET: optional,
  // Phase 7 — admin
  AUTH_SECRET: optional,
  ADMIN_EMAILS: optional,
});

export type Env = z.infer<typeof schema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = schema.safeParse(source);
  if (!result.success) {
    const lines = result.error.issues.map(
      (i) => `  - ${i.path.join(".")}: ${i.message}`,
    );
    throw new Error(
      `Invalid environment variables:\n${lines.join("\n")}\nSee .env.example.`,
    );
  }
  return result.data;
}

export const env = parseEnv(process.env);
