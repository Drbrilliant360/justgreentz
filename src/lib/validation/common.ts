import { z } from "zod";
import { ageRanges } from "@/lib/db/schema";
import { normalizeTzPhone } from "./phone";

/*
 * Shared field schemas (SPEC §11.1). Error messages are codes, optionally with a
 * number ("tooLong:500"), translated through `Forms.errors.*` on client and server.
 */

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

export const requiredText = (max: number, min = 1) =>
  z
    .string("required")
    .trim()
    .min(1, "required")
    .min(min, `tooShort:${min}`)
    .max(max, `tooLong:${max}`);

export const optionalText = (max: number) =>
  z.preprocess(
    emptyToUndefined,
    z.string("invalid").trim().max(max, `tooLong:${max}`).optional(),
  );

export const email = z
  .string("required")
  .trim()
  .toLowerCase()
  .min(1, "required")
  .max(254, "email")
  .pipe(z.email("email"));

export const optionalEmail = z.preprocess(emptyToUndefined, email.optional());

/** Accepts 07…, 06…, +2557…, 2557…; outputs +255XXXXXXXXX. */
export const phone = z
  .string("required")
  .trim()
  .min(1, "required")
  .transform((value, ctx) => {
    const normalized = normalizeTzPhone(value);
    if (!normalized) {
      ctx.addIssue({ code: "custom", message: "phone" });
      return z.NEVER;
    }
    return normalized;
  });

export const optionalPhone = z.preprocess(emptyToUndefined, phone.optional());

export const choice = <T extends readonly [string, ...string[]]>(values: T) =>
  z.enum(values, "choose");

export const choices = <T extends readonly [string, ...string[]]>(values: T) =>
  z.array(z.enum(values, "invalid"), "chooseOne").min(1, "chooseOne");

/** Consent must be actively given; the server stores the time, not a boolean. */
export const consent = z.boolean("consent").refine((value) => value, "consent");

export const optIn = z.boolean("invalid").default(false);

export const ageRange = choice(ageRanges);

export const localeField = z.enum(["en", "sw"]).default("en");

/**
 * Turns a submitted form into the plain object the Zod schemas expect:
 * `arrays` collect repeated checkboxes, `booleans` are true when the box was ticked.
 */
export function formDataToObject(
  formData: FormData,
  shape: { arrays?: readonly string[]; booleans?: readonly string[] } = {},
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value !== "string" || key.startsWith("$")) continue;
    if (shape.arrays?.includes(key) || shape.booleans?.includes(key)) continue;
    result[key] = value;
  }
  for (const key of shape.arrays ?? []) {
    result[key] = formData
      .getAll(key)
      .filter((v): v is string => typeof v === "string");
  }
  for (const key of shape.booleans ?? []) {
    const value = formData.get(key);
    result[key] = value === "on" || value === "true";
  }
  return result;
}
