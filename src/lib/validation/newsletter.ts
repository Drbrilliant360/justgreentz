import { z } from "zod";
import { email, localeField } from "./common";

export const newsletterSchema = z.object({ email, locale: localeField });

export type NewsletterInput = z.input<typeof newsletterSchema>;
