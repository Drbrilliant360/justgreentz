import { ReceivedEmail, type EmailContent } from "./components";
import { emailTranslator, type EmailLocale } from "./translator";

export function volunteerWelcome(
  locale: EmailLocale,
  { name }: { name: string },
): EmailContent {
  const t = emailTranslator(locale);
  return {
    subject: t("Emails.volunteerWelcome.subject"),
    body: (
      <ReceivedEmail
        locale={locale}
        heading={t("Emails.volunteerWelcome.heading")}
        greeting={t("Emails.common.greeting", { name })}
        paragraphs={[
          t("Emails.volunteerWelcome.thanks"),
          t("Emails.volunteerWelcome.next"),
          t("Emails.common.reply"),
        ]}
      />
    ),
  };
}
