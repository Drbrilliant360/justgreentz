import {
  EmailButton,
  EmailLayout,
  FieldTable,
  NotifyEmail,
  oneLine,
  Paragraph,
  type EmailContent,
  type FieldRow,
} from "./components";
import { emailTranslator, type EmailLocale } from "./translator";

export type EventEmailDetails = {
  name: string;
  title: string;
  when: string;
  where?: string | null;
  people: number;
  url: string;
};

function participantEmail(
  locale: EmailLocale,
  kind: "eventConfirmation" | "eventWaitlist",
  event: EventEmailDetails,
): EmailContent {
  const t = emailTranslator(locale);
  const title = oneLine(event.title);
  return {
    subject: t(`Emails.${kind}.subject`, { title }),
    body: (
      <EmailLayout
        locale={locale}
        preview={t(`Emails.${kind}.body`, { title })}
        heading={t(`Emails.${kind}.heading`)}
      >
        <Paragraph>
          {t("Emails.common.greeting", { name: event.name })}
        </Paragraph>
        <Paragraph>{t(`Emails.${kind}.body`, { title })}</Paragraph>
        <FieldTable
          rows={[
            [t("Emails.eventFields.when"), event.when],
            [t("Emails.eventFields.where"), event.where ?? undefined],
            [t("Emails.eventFields.people"), String(event.people)],
          ]}
        />
        {kind === "eventConfirmation" && (
          <Paragraph>{t("Emails.eventConfirmation.calendar")}</Paragraph>
        )}
        <EmailButton href={event.url}>{t(`Emails.${kind}.view`)}</EmailButton>
        <Paragraph>{t("Emails.common.signoff")}</Paragraph>
      </EmailLayout>
    ),
  };
}

/** `event-confirmation`: sent with the .ics file attached (SPEC §12). */
export const eventConfirmation = (
  locale: EmailLocale,
  event: EventEmailDetails,
) => participantEmail(locale, "eventConfirmation", event);

/** `event-waitlist`: the event is full. */
export const eventWaitlist = (locale: EmailLocale, event: EventEmailDetails) =>
  participantEmail(locale, "eventWaitlist", event);

/** `event-notify`: every registration, to the JGTZ inbox. */
export function eventNotify(
  locale: EmailLocale,
  { name, rows }: { name: string; rows: readonly FieldRow[] },
): EmailContent {
  const t = emailTranslator(locale);
  return {
    subject: t("Emails.eventNotify.subject", { name: oneLine(name) }),
    body: (
      <NotifyEmail
        locale={locale}
        heading={t("Emails.eventNotify.heading")}
        intro={t("Emails.eventNotify.intro")}
        rows={rows}
      />
    ),
  };
}
