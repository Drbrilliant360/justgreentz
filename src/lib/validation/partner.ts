import { z } from "zod";
import { orgTypes } from "@/lib/db/schema";
import {
  choice,
  choices,
  consent,
  email,
  localeField,
  optionalPhone,
  optionalText,
  requiredText,
} from "./common";

/** Ways an organization can work with JustGreenTz (SPEC §11.4). */
export const partnerInterests = [
  "event_collaboration",
  "in_kind",
  "technical_expertise",
  "research_data",
  "media_communications",
  "school_programme",
] as const;

export const partnerShape = {
  arrays: ["interests"],
  booleans: ["privacyConsent"],
} as const;

export const partnerSchema = z.object({
  organizationName: requiredText(160, 2),
  contactName: requiredText(120, 2),
  role: optionalText(120),
  email,
  phone: optionalPhone,
  orgType: choice(orgTypes),
  interests: choices(partnerInterests),
  message: requiredText(2000, 20),
  privacyConsent: consent,
  locale: localeField,
});

export type PartnerInput = z.input<typeof partnerSchema>;
export type PartnerData = z.output<typeof partnerSchema>;
