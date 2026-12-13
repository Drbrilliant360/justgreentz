import { z } from "zod";
import {
  choice,
  consent,
  email,
  localeField,
  optionalPhone,
  requiredText,
} from "./common";

/** Contact form subjects (SPEC §10 `contact_messages.subject`). Shared by server and client. */
export const contactSubjects = [
  "general",
  "volunteering",
  "school_visit",
  "partnership",
  "media",
  "other",
] as const;
export type ContactSubject = (typeof contactSubjects)[number];

export const contactShape = { booleans: ["privacyConsent"] } as const;

export const contactSchema = z.object({
  name: requiredText(120, 2),
  email,
  phone: optionalPhone,
  subject: choice(contactSubjects),
  message: requiredText(2000, 10),
  privacyConsent: consent,
  locale: localeField,
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
