import {
  NotifyEmail,
  oneLine,
  type EmailContent,
  type FieldRow,
} from "./components";
import { emailTranslator, type EmailLocale } from "./translator";

export function volunteerNotify(
  locale: EmailLocale,
  { name, rows }: { name: string; rows: readonly FieldRow[] },
): EmailContent {
  const t = emailTranslator(locale);
  return {
    subject: t("Emails.volunteerNotify.subject", { name: oneLine(name) }),
    body: (
      <NotifyEmail
        locale={locale}
        heading={t("Emails.volunteerNotify.heading")}
        intro={t("Emails.volunteerNotify.intro")}
        rows={rows}
      />
    ),
  };
}
