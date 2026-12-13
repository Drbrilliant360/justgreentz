import { z } from "zod";
import { regions } from "@/lib/constants/regions";
import {
  ageRange,
  choice,
  choices,
  consent,
  localeField,
  optIn,
  optionalEmail,
  optionalText,
  phone,
  requiredText,
} from "./common";

/** Interests that are not CMS programs (SPEC §11.2). Program slugs are added at runtime. */
export const generalInterests = [
  "events_cleanups",
  "social_media",
  "research_data",
  "logistics",
] as const;
export const availabilityOptions = [
  "weekdays",
  "weekends",
  "school_holidays",
  "remote",
] as const;
export const howHeardOptions = [
  "instagram",
  "friend",
  "school_university",
  "event",
  "blue_community",
  "other",
] as const;

export const volunteerShape = {
  arrays: ["interests", "availability"],
  booleans: ["whatsappOptIn", "privacyConsent"],
} as const;

export const volunteerSchema = z
  .object({
    fullName: requiredText(120, 2),
    phone,
    email: optionalEmail,
    ageRange,
    guardianName: optionalText(120),
    // Validated as a phone number below, only when it is needed.
    guardianPhone: optionalText(20),
    region: z.enum(regions, "choose"),
    institution: optionalText(160),
    // Program slugs or one of `generalInterests`.
    interests: z
      .array(z.string().regex(/^[a-z0-9_-]{1,80}$/, "invalid"), "chooseOne")
      .min(1, "chooseOne")
      .max(20, "invalid"),
    availability: choices(availabilityOptions),
    skills: optionalText(500),
    howHeard: z.preprocess(
      (v) => (v === "" ? undefined : v),
      choice(howHeardOptions).optional(),
    ),
    whatsappOptIn: optIn,
    privacyConsent: consent,
    locale: localeField,
  })
  .transform((data, ctx) => {
    // Under-18s need a parent or guardian we can reach (SPEC §11.1, §18).
    if (data.ageRange !== "under_18") {
      return { ...data, guardianName: undefined, guardianPhone: undefined };
    }
    if (!data.guardianName) {
      ctx.addIssue({
        code: "custom",
        message: "guardianRequired",
        path: ["guardianName"],
      });
    }
    const guardianPhone = phone.safeParse(data.guardianPhone ?? "");
    if (!guardianPhone.success) {
      ctx.addIssue({
        code: "custom",
        message: data.guardianPhone ? "phone" : "guardianRequired",
        path: ["guardianPhone"],
      });
      return z.NEVER;
    }
    return { ...data, guardianPhone: guardianPhone.data };
  });

export type VolunteerInput = z.input<typeof volunteerSchema>;
export type VolunteerData = z.output<typeof volunteerSchema>;
