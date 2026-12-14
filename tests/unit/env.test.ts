import { afterEach, describe, expect, it, vi } from "vitest";

const forms = {
  DATABASE_URL: "postgres://user:pass@host/db",
  RESEND_API_KEY: "re_test",
  EMAIL_FROM: "JustGreenTz <hello@example.org>",
  EMAIL_NOTIFY_TO: "team@example.org",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "site-key",
  TURNSTILE_SECRET_KEY: "secret-key",
  RATE_LIMIT_SALT: "salt",
};

/**
 * Variables the runner may already have set (CI sets DATABASE_URL for the form
 * tests). env.ts parses process.env on import, so they are blanked for every case
 * or a partial form set from the runner would fail the import.
 */
const runnerVariables = [
  ...Object.keys(forms),
  "NEXT_PUBLIC_SITE_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
];

/** env.ts reads VERCEL_ENV once at import, so each case loads a fresh copy. */
async function load(vars: Record<string, string>) {
  vi.resetModules();
  vi.unstubAllEnvs();
  for (const name of runnerVariables) vi.stubEnv(name, "");
  for (const [name, value] of Object.entries(vars)) vi.stubEnv(name, value);
  return import("@/lib/env");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("production environment", () => {
  const production = {
    VERCEL_ENV: "production",
    VERCEL_PROJECT_PRODUCTION_URL: "example.vercel.app",
  };

  it("deploys with the forms off when no form variable is set", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { parseEnv, formsConfigured } = await load(production);
    const parsed = parseEnv({});
    expect(formsConfigured(parsed)).toBe(false);
    expect(parsed.NEXT_PUBLIC_SITE_URL).toBe("https://example.vercel.app");
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Forms are OFF"));
  });

  it("stops when the forms are only partly configured", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const { parseEnv } = await load(production);
    expect(() => parseEnv({ DATABASE_URL: forms.DATABASE_URL })).toThrow(
      /TURNSTILE_SECRET_KEY is missing/,
    );
  });

  it("accepts a full form configuration and an explicit site URL", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { parseEnv, formsConfigured } = await load(production);
    warn.mockClear(); // the import itself parsed an environment with no forms
    const parsed = parseEnv({
      ...forms,
      NEXT_PUBLIC_SITE_URL: "https://justgreentz.org",
    });
    expect(formsConfigured(parsed)).toBe(true);
    expect(parsed.NEXT_PUBLIC_SITE_URL).toBe("https://justgreentz.org");
    expect(warn).not.toHaveBeenCalledWith(
      expect.stringContaining("Forms are OFF"),
    );
  });

  it("still needs a site URL when Vercel gives no project domain", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    // env.ts parses process.env on import, so the import itself fails.
    await expect(load({ VERCEL_ENV: "production" })).rejects.toThrow(
      /NEXT_PUBLIC_SITE_URL is required/,
    );
  });
});

describe("outside production", () => {
  it("accepts a partial form configuration", async () => {
    const { parseEnv } = await load({ VERCEL_ENV: "preview" });
    expect(() => parseEnv({ DATABASE_URL: forms.DATABASE_URL })).not.toThrow();
  });
});
