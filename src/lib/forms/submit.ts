import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import type { z } from "zod";
import { getDb, type Db } from "@/lib/db";
import { env } from "@/lib/env";
import { formDataToObject } from "@/lib/validation/common";
import {
  checkRateLimit,
  postgresStore,
  rateLimitKey,
} from "@/lib/security/rate-limit";
import { verifyTurnstile } from "@/lib/security/turnstile";
import type { ActionResult } from "./types";

type Locale = "en" | "sw";

/** Translates an error code such as "required" or "tooLong:500". */
export function errorMessage(
  code: string,
  t: (key: string, values?: Record<string, number>) => string,
  has: (key: string) => boolean,
): string {
  const [key = "invalid", count] = code.split(":");
  const known = has(key) ? key : "invalid";
  return t(known, count ? { count: Number(count) } : undefined);
}

/**
 * The visitor's address as reported by the hosting platform. Vercel sets both headers
 * itself and overwrites anything the browser sends, so they cannot be spoofed there;
 * behind any other proxy, make sure it does the same.
 */
async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/**
 * The shared pipeline for every public form (SPEC §11.1):
 * honeypot → validation → Turnstile → rate limit → save.
 * `save` stores the submission and sends emails; it must not throw for email failures.
 */
export async function handleSubmission<Schema extends z.ZodType>({
  action,
  formData,
  schema,
  shape,
  save,
}: {
  action: string;
  formData: FormData;
  schema: Schema;
  shape?: { arrays?: readonly string[]; booleans?: readonly string[] };
  save: (
    data: z.output<Schema>,
    context: { db: Db; locale: Locale },
  ) => Promise<ActionResult>;
}): Promise<ActionResult> {
  const locale: Locale = formData.get("locale") === "sw" ? "sw" : "en";
  const t = await getTranslations({ locale, namespace: "Forms" });

  // 1. Honeypot: bots that fill the hidden field get a fake success and nothing is stored.
  if (formData.get("website")) return { ok: true };

  // 2. Validation with the same schema the browser used.
  const parsed = schema.safeParse(formDataToObject(formData, shape));
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      (fieldErrors[field] ??= []).push(
        errorMessage(
          issue.message,
          (key, values) => t(`errors.${key}` as "errors.invalid", values),
          (key) => t.has(`errors.${key}` as "errors.invalid"),
        ),
      );
    }
    return { ok: false, fieldErrors };
  }

  const requestId = randomUUID().slice(0, 8);
  try {
    // 3. Turnstile.
    const ip = await clientIp();
    const token = formData.get("cf-turnstile-response");
    const human = await verifyTurnstile(
      typeof token === "string" ? token : null,
      { secret: env.TURNSTILE_SECRET_KEY, ip },
    );
    if (!human) return { ok: false, formError: t("formErrors.turnstile") };

    const db = getDb();
    if (!db) {
      console.error(`[form:${action}] ${requestId} DATABASE_URL is not set`);
      return { ok: false, formError: t("formErrors.unavailable") };
    }

    // 4. Rate limit, keyed on a salted hash of the IP.
    const key = rateLimitKey(
      env.RATE_LIMIT_SALT ?? "dev-only-salt",
      ip,
      action,
    );
    if (!(await checkRateLimit(postgresStore(db), key))) {
      return { ok: false, formError: t("formErrors.rateLimited") };
    }

    // 5. Save (and email).
    return await save(parsed.data, { db, locale });
  } catch (error) {
    // Log the kind of failure only — never the submitted personal details.
    console.error(
      `[form:${action}] ${requestId} failed:`,
      error instanceof Error ? error.name : "unknown error",
      (error as { code?: string } | null)?.code ?? "",
    );
    return { ok: false, formError: t("formErrors.generic") };
  }
}

/** Postgres unique-violation check for friendly duplicate messages. */
export function isUniqueViolation(error: unknown): boolean {
  const code =
    (error as { code?: string } | null)?.code ??
    (error as { cause?: { code?: string } } | null)?.cause?.code;
  return code === "23505";
}
