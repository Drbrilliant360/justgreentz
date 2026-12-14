"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import {
  eventConfirmation,
  eventNotify,
  eventWaitlist,
} from "@/emails/event-emails";
import { emailTranslator } from "@/emails/translator";
import { getPathname } from "@/i18n/navigation";
import { getEventForRegistration } from "@/lib/content";
import { registerForEvent } from "@/lib/db/registrations";
import { contactNotifyAddress } from "@/lib/email/addresses";
import { sendEmails } from "@/lib/email/send";
import { eventIcs } from "@/lib/events/calendar";
import { registrationState } from "@/lib/events/status";
import { handleSubmission } from "@/lib/forms/submit";
import type { ActionResult } from "@/lib/forms/types";
import { absoluteUrl } from "@/lib/seo/json-ld";
import { formatDateTime } from "@/lib/utils";
import {
  eventRegistrationSchema,
  eventRegistrationShape,
} from "@/lib/validation/event-registration";

/** Event registration with capacity, waitlist and duplicate rules (SPEC §11.3). */
export async function submitEventRegistration(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  return handleSubmission({
    action: "event-registration",
    formData,
    schema: eventRegistrationSchema,
    shape: eventRegistrationShape,
    save: async (data, { db, locale }) => {
      const tForms = await getTranslations({ locale, namespace: "Forms" });
      const closed: ActionResult = {
        ok: false,
        formError: tForms("formErrors.registrationClosed"),
      };

      // The CMS decides whether this event exists and is open — never the browser.
      const event = await getEventForRegistration(locale, data.eventId);
      const startDateTime = event?.startDateTime;
      if (!event?.slug || !event.title || !startDateTime) return closed;
      if (registrationState({ ...event, startDateTime }) !== "open")
        return closed;

      const outcome = await registerForEvent(db, {
        eventId: event._id,
        eventSlug: event.slug,
        capacity: event.capacity,
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
        groupSize: data.groupSize,
        organization: data.organization,
        ageRange: data.ageRange,
        guardianConsent: data.guardianConsent,
        whatsappOptIn: data.whatsappOptIn,
        locale,
      });
      if (outcome === "duplicate") return { ok: true, notice: "duplicate" };

      // Seats left changed: refresh the pages that show it.
      revalidatePath("/[locale]/events/[slug]", "page");
      revalidatePath("/[locale]/events", "page");
      revalidatePath("/[locale]", "page");

      const t = emailTranslator(locale);
      const url = absoluteUrl(
        getPathname({ href: `/events/${event.slug}`, locale }),
      );
      const where = [event.locationName, event.address]
        .filter(Boolean)
        .join(", ");
      const details = {
        name: data.fullName,
        title: event.title,
        when: formatDateTime(startDateTime, locale),
        where,
        people: data.groupSize,
        url,
      };
      await sendEmails([
        outcome === "registered"
          ? {
              template: "event-confirmation",
              to: data.email,
              content: eventConfirmation(locale, details),
              attachments: [
                {
                  filename: `${event.slug}.ics`,
                  contentType: "text/calendar; charset=utf-8",
                  content: eventIcs({
                    id: event._id,
                    title: event.title,
                    description: event.summary,
                    location: where,
                    startDateTime,
                    endDateTime: event.endDateTime,
                    url,
                    lat: event.lat,
                    lng: event.lng,
                  }),
                },
              ],
            }
          : {
              template: "event-waitlist",
              to: data.email,
              content: eventWaitlist(locale, details),
            },
        {
          template: "event-notify",
          to: contactNotifyAddress(),
          replyTo: data.email,
          content: eventNotify(locale, {
            name: data.fullName,
            rows: [
              [t("Emails.eventNotify.event"), event.title],
              [t("Emails.eventFields.when"), details.when],
              [
                t("Emails.eventNotify.status"),
                t(`Emails.eventNotify.${outcome}`),
              ],
              [t("Events.form.fields.fullName"), data.fullName],
              [t("Events.form.fields.phone"), data.phone],
              [t("Events.form.fields.email"), data.email],
              [t("Events.form.fields.groupSize"), String(data.groupSize)],
              [t("Events.form.fields.organization"), data.organization],
              [
                t("Events.form.fields.ageRange"),
                t(`Volunteer.ageRanges.${data.ageRange}`),
              ],
              [
                t("Events.form.fields.guardianConsent"),
                data.ageRange === "under_18"
                  ? t("Emails.common.yes")
                  : undefined,
              ],
              [
                t("Events.form.fields.whatsappOptIn"),
                t(
                  data.whatsappOptIn ? "Emails.common.yes" : "Emails.common.no",
                ),
              ],
            ],
          }),
        },
      ]);
      return outcome === "waitlisted"
        ? { ok: true, notice: "waitlisted" }
        : { ok: true };
    },
  });
}
