import { z } from "zod";

/**
 * Environment validation (SPEC §20). The app fails fast with a clear message when a
 * variable is malformed or a group is only partly set. Variables for later phases
 * are optional until the phase that needs them makes them required here.
 */
const isProduction = process.env.VERCEL_ENV === "production";

const optional = z.preprocess(
  (v) => (v === "" ? undefined : v),
  z.string().optional(),
);

/**
 * Vercel sets this to the project's production domain (no scheme) on every build,
 * so a first deploy works before NEXT_PUBLIC_SITE_URL is chosen. Set
 * NEXT_PUBLIC_SITE_URL once the real domain is live: it always wins.
 */
const vercelSiteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

/** Phase 4: database, email and anti-spam. The public forms need all of them. */
export const formVariables = [
  "DATABASE_URL",
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "EMAIL_NOTIFY_TO",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
  "TURNSTILE_SECRET_KEY",
  "RATE_LIMIT_SALT",
] as const;

const schema = z
  .object({
    NEXT_PUBLIC_SITE_URL: isProduction
      ? z.preprocess(
          (v) => (v === "" || v === undefined ? vercelSiteUrl : v),
          z.url({
            error:
              "NEXT_PUBLIC_SITE_URL is required in production (e.g. https://justgreentz.org)",
          }),
        )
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
    // Phase 4 — database, email, anti-spam. See the all-or-nothing rule below.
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
  })
  // In production the forms are either fully configured or fully off (they then
  // tell visitors they are unavailable). A partial set stops the build, so the
  // forms can never go live half-configured, e.g. saving without anti-spam.
  .superRefine((value, context) => {
    if (!isProduction) return;
    const missing = formVariables.filter((name) => !value[name]);
    if (missing.length === 0 || missing.length === formVariables.length) return;
    for (const name of missing) {
      context.addIssue({
        code: "custom",
        path: [name],
        message: `${name} is missing: set all ${formVariables.length} form variables, or none to keep the forms off`,
      });
    }
  });

/** True when the public forms can save, email and check for spam. */
export const formsConfigured = (value: Env) =>
  formVariables.every((name) => !!value[name]);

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
  if (isProduction && !formsConfigured(result.data)) {
    console.warn(
      `[env] Forms are OFF: none of ${formVariables.join(", ")} is set. Visitors are told the forms are unavailable. See .env.example.`,
    );
  }
  return result.data;
}

export const env = parseEnv(process.env);
