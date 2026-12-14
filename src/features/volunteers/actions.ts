"use server";

import { contactNotifyAddress } from "@/lib/email/addresses";
import { sendEmails } from "@/lib/email/send";
import { emailTranslator } from "@/emails/translator";
import { volunteerNotify } from "@/emails/volunteer-notify";
import { volunteerWelcome } from "@/emails/volunteer-welcome";
import { schema } from "@/lib/db";
import { handleSubmission, isUniqueViolation } from "@/lib/forms/submit";
import type { ActionResult } from "@/lib/forms/types";
import {
  generalInterests,
  volunteerSchema,
  volunteerShape,
} from "@/lib/validation/volunteer";

/** Volunteer sign-up (SPEC §11.2). */
export async function submitVolunteer(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  return handleSubmission({
    action: "volunteer",
    formData,
    schema: volunteerSchema,
    shape: volunteerShape,
    save: async (data, { db, locale }) => {
      try {
        await db.insert(schema.volunteers).values({
          fullName: data.fullName,
          phone: data.phone,
          email: data.email,
          ageRange: data.ageRange,
          guardianName: data.guardianName,
          guardianPhone: data.guardianPhone,
          region: data.region,
          institution: data.institution,
          interests: data.interests,
          availability: data.availability,
          skills: data.skills,
          howHeard: data.howHeard,
          whatsappOptIn: data.whatsappOptIn,
          privacyConsentAt: new Date(),
          locale,
        });
      } catch (error) {
        // Same phone again: a friendly note, not an error (SPEC §11.2).
        if (isUniqueViolation(error)) return { ok: true, notice: "duplicate" };
        throw error;
      }

      const t = emailTranslator(locale);
      const general: readonly string[] = generalInterests;
      const yesNo = (value: boolean) =>
        t(value ? "Emails.common.yes" : "Emails.common.no");
      await sendEmails([
        {
          template: "volunteer-welcome",
          to: data.email,
          content: volunteerWelcome(locale, { name: data.fullName }),
        },
        {
          template: "volunteer-notify",
          to: contactNotifyAddress(),
          replyTo: data.email,
          content: volunteerNotify(locale, {
            name: data.fullName,
            rows: [
              [t("Volunteer.fields.fullName"), data.fullName],
              [t("Volunteer.fields.phone"), data.phone],
              [t("Volunteer.fields.email"), data.email],
              [
                t("Volunteer.fields.ageRange"),
                t(`Volunteer.ageRanges.${data.ageRange}`),
              ],
              [t("Volunteer.fields.guardianName"), data.guardianName],
              [t("Volunteer.fields.guardianPhone"), data.guardianPhone],
              [t("Volunteer.fields.region"), data.region],
              [t("Volunteer.fields.institution"), data.institution],
              [
                t("Volunteer.fields.interests"),
                data.interests
                  .map((interest) =>
                    general.includes(interest)
                      ? t(
                          `Volunteer.interests.${interest as (typeof generalInterests)[number]}`,
                        )
                      : interest,
                  )
                  .join(", "),
              ],
              [
                t("Volunteer.fields.availability"),
                data.availability
                  .map((item) => t(`Volunteer.availability.${item}`))
                  .join(", "),
              ],
              [t("Volunteer.fields.skills"), data.skills],
              [
                t("Volunteer.fields.howHeard"),
                data.howHeard && t(`Volunteer.howHeard.${data.howHeard}`),
              ],
              [t("Volunteer.fields.whatsappOptIn"), yesNo(data.whatsappOptIn)],
            ],
          }),
        },
      ]);
      return { ok: true };
    },
  });
}
