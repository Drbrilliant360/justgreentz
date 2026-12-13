import {
  NotifyEmail,
  oneLine,
  type EmailContent,
  type FieldRow,
} from "./components";
import { emailTranslator, type EmailLocale } from "./translator";

export function partnerNotify(
  locale: EmailLocale,
  { name, rows }: { name: string; rows: readonly FieldRow[] },
): EmailContent {
  const t = emailTranslator(locale);
  return {
    subject: t("Emails.partnerNotify.subject", { name: oneLine(name) }),
    body: (
      <NotifyEmail
        locale={locale}
        heading={t("Emails.partnerNotify.heading")}
        intro={t("Emails.partnerNotify.intro")}
        rows={rows}
      />
    ),
  };
}
