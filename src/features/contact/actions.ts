"use server";

import { contactNotify } from "@/emails/contact-notify";
import { contactReceived } from "@/emails/contact-received";
import { emailTranslator } from "@/emails/translator";
import { schema } from "@/lib/db";
import { contactNotifyAddress } from "@/lib/email/addresses";
import { sendEmails } from "@/lib/email/send";
import { handleSubmission } from "@/lib/forms/submit";
import type { ActionResult } from "@/lib/forms/types";
import { contactSchema, contactShape } from "@/lib/validation/contact";

/** Contact message (SPEC §11.5). */
export async function submitContact(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  return handleSubmission({
    action: "contact",
    formData,
    schema: contactSchema,
    shape: contactShape,
    save: async (data, { db, locale }) => {
      await db.insert(schema.contactMessages).values({
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
        privacyConsentAt: new Date(),
        locale,
      });

      const t = emailTranslator(locale);
      await sendEmails([
        {
          template: "contact-received",
          to: data.email,
          content: contactReceived(locale, { name: data.name }),
        },
        {
          template: "contact-notify",
          to: contactNotifyAddress(),
          replyTo: data.email,
          content: contactNotify(locale, {
            name: data.name,
            rows: [
              [t("Contact.name"), data.name],
              [t("Contact.email"), data.email],
              [t("Contact.phone"), data.phone],
              [t("Contact.subject"), t(`Contact.subjects.${data.subject}`)],
              [t("Contact.message"), data.message],
            ],
          }),
        },
      ]);
      return { ok: true };
    },
  });
}
