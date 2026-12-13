import { ReceivedEmail, type EmailContent } from "./components";
import { emailTranslator, type EmailLocale } from "./translator";

export function contactReceived(
  locale: EmailLocale,
  { name }: { name: string },
): EmailContent {
  const t = emailTranslator(locale);
  return {
    subject: t("Emails.contactReceived.subject"),
    body: (
      <ReceivedEmail
        locale={locale}
        heading={t("Emails.contactReceived.heading")}
        greeting={t("Emails.common.greeting", { name })}
        paragraphs={[
          t("Emails.contactReceived.thanks"),
          t("Emails.contactReceived.next"),
        ]}
      />
    ),
  };
}
