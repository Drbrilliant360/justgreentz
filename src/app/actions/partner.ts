"use server";

import { partnerNotify } from "@/emails/partner-notify";
import { partnerReceived } from "@/emails/partner-received";
import { emailTranslator } from "@/emails/translator";
import { schema } from "@/lib/db";
import { contactNotifyAddress } from "@/lib/email/addresses";
import { sendEmails } from "@/lib/email/send";
import { handleSubmission } from "@/lib/forms/submit";
import type { ActionResult } from "@/lib/forms/types";
import { partnerSchema, partnerShape } from "@/lib/validation/partner";

/** Partnership inquiry (SPEC §11.4). */
export async function submitPartner(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  return handleSubmission({
    action: "partner",
    formData,
    schema: partnerSchema,
    shape: partnerShape,
    save: async (data, { db, locale }) => {
      await db.insert(schema.partnershipInquiries).values({
        organizationName: data.organizationName,
        contactName: data.contactName,
        role: data.role,
        email: data.email,
        phone: data.phone,
        orgType: data.orgType,
        interests: data.interests,
        message: data.message,
        privacyConsentAt: new Date(),
        locale,
      });

      const t = emailTranslator(locale);
      await sendEmails([
        {
          template: "partner-received",
          to: data.email,
          content: partnerReceived(locale, { name: data.contactName }),
        },
        {
          template: "partner-notify",
          to: contactNotifyAddress(),
          replyTo: data.email,
          content: partnerNotify(locale, {
            name: data.organizationName,
            rows: [
              [t("Partner.fields.organizationName"), data.organizationName],
              [t("Partner.fields.contactName"), data.contactName],
              [t("Partner.fields.role"), data.role],
              [t("Partner.fields.email"), data.email],
              [t("Partner.fields.phone"), data.phone],
              [
                t("Partner.fields.orgType"),
                t(`Partner.orgTypes.${data.orgType}`),
              ],
              [
                t("Partner.fields.interests"),
                data.interests
                  .map((item) => t(`Partner.interests.${item}`))
                  .join(", "),
              ],
              [t("Partner.fields.message"), data.message],
            ],
          }),
        },
      ]);
      return { ok: true };
    },
  });
}
