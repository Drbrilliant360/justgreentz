import {
  NotifyEmail,
  oneLine,
  type EmailContent,
  type FieldRow,
} from "./components";
import { emailTranslator, type EmailLocale } from "./translator";

export function contactNotify(
  locale: EmailLocale,
  { name, rows }: { name: string; rows: readonly FieldRow[] },
): EmailContent {
  const t = emailTranslator(locale);
  return {
    subject: t("Emails.contactNotify.subject", { name: oneLine(name) }),
    body: (
      <NotifyEmail
        locale={locale}
        heading={t("Emails.contactNotify.heading")}
        intro={t("Emails.contactNotify.intro")}
        rows={rows}
      />
    ),
  };
}
