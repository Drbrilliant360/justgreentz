import { z } from "zod";
import {
  ageRange,
  consent,
  localeField,
  optIn,
  optionalEmail,
  optionalText,
  phone,
  requiredText,
} from "./common";

export const eventRegistrationShape = {
  booleans: ["guardianConsent", "whatsappOptIn", "privacyConsent"],
} as const;

/** Event registration (SPEC §11.3). `eventId` is the Sanity document id. */
export const eventRegistrationSchema = z
  .object({
    eventId: z.string("invalid").regex(/^[A-Za-z0-9._-]{1,128}$/, "invalid"),
    fullName: requiredText(120, 2),
    phone,
    email: optionalEmail,
    groupSize: z.coerce
      .number<string | number>("groupSize")
      .int("groupSize")
      .min(1, "groupSize")
      .max(20, "groupSize"),
    organization: optionalText(160),
    ageRange,
    guardianConsent: optIn,
    whatsappOptIn: optIn,
    privacyConsent: consent,
    locale: localeField,
  })
  .superRefine((data, ctx) => {
    // Under-18s need a parent or guardian's agreement (SPEC §11.1, §18).
    if (data.ageRange === "under_18" && !data.guardianConsent) {
      ctx.addIssue({
        code: "custom",
        message: "guardianConsent",
        path: ["guardianConsent"],
      });
    }
  });

export type EventRegistrationData = z.output<typeof eventRegistrationSchema>;
