import {
  EmailButton,
  EmailLayout,
  Paragraph,
  type EmailContent,
} from "./components";
import { emailTheme } from "./theme";
import { emailTranslator, type EmailLocale } from "./translator";

export function newsletterConfirm(
  locale: EmailLocale,
  {
    confirmUrl,
    unsubscribeUrl,
  }: { confirmUrl: string; unsubscribeUrl: string },
): EmailContent {
  const t = emailTranslator(locale);
  return {
    subject: t("Emails.newsletterConfirm.subject"),
    body: (
      <EmailLayout
        locale={locale}
        preview={t("Emails.newsletterConfirm.body")}
        heading={t("Emails.newsletterConfirm.heading")}
        footer={
          <p style={{ margin: 0 }}>
            <a href={unsubscribeUrl} style={{ color: emailTheme.leaf }}>
              {t("Emails.newsletterConfirm.unsubscribe")}
            </a>
          </p>
        }
      >
        <Paragraph>{t("Emails.newsletterConfirm.body")}</Paragraph>
        <EmailButton href={confirmUrl}>
          {t("Emails.newsletterConfirm.button")}
        </EmailButton>
        <Paragraph>{t("Emails.newsletterConfirm.expires")}</Paragraph>
        <Paragraph>{t("Emails.newsletterConfirm.ignore")}</Paragraph>
      </EmailLayout>
    ),
  };
}
