import { ReceivedEmail, type EmailContent } from "./components";
import { emailTranslator, type EmailLocale } from "./translator";

export function partnerReceived(
  locale: EmailLocale,
  { name }: { name: string },
): EmailContent {
  const t = emailTranslator(locale);
  return {
    subject: t("Emails.partnerReceived.subject"),
    body: (
      <ReceivedEmail
        locale={locale}
        heading={t("Emails.partnerReceived.heading")}
        greeting={t("Emails.common.greeting", { name })}
        paragraphs={[
          t("Emails.partnerReceived.thanks"),
          t("Emails.partnerReceived.next"),
        ]}
      />
    ),
  };
}
