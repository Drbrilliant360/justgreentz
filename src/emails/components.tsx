import type { CSSProperties, ReactElement, ReactNode } from "react";
import { site } from "@/lib/constants/site";
import { emailTheme as c } from "./theme";
import { emailTranslator, type EmailLocale } from "./translator";

/** What every template returns: a subject line and the React body. */
export type EmailContent = { subject: string; body: ReactElement };

const text: CSSProperties = {
  margin: "0 0 16px",
  fontSize: 16,
  lineHeight: "24px",
  color: c.ink,
};

/** Shared shell: sand background, forest header with the wordmark, quiet footer. */
export function EmailLayout({
  locale,
  preview,
  heading,
  children,
  footer,
}: {
  locale: EmailLocale;
  preview: string;
  heading: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const t = emailTranslator(locale);
  return (
    <html lang={locale}>
      {/* eslint-disable-next-line @next/next/no-head-element -- this is an email, not a page */}
      <head>
        <meta httpEquiv="Content-Type" content="text/html; charset=UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{heading}</title>
      </head>
      <body style={{ margin: 0, backgroundColor: c.sand, fontFamily: c.font }}>
        <div style={{ display: "none", maxHeight: 0, overflow: "hidden" }}>
          {preview}
        </div>
        <table
          role="presentation"
          width="100%"
          cellPadding={0}
          cellSpacing={0}
          style={{ backgroundColor: c.sand }}
        >
          <tbody>
            <tr>
              <td align="center" style={{ padding: "24px 12px" }}>
                <table
                  role="presentation"
                  width="100%"
                  cellPadding={0}
                  cellSpacing={0}
                  style={{ maxWidth: 560, backgroundColor: c.white }}
                >
                  <tbody>
                    <tr>
                      <td
                        style={{
                          backgroundColor: c.forest,
                          padding: "20px 28px",
                          color: c.white,
                          fontSize: 20,
                          fontWeight: 700,
                        }}
                      >
                        {site.name}
                      </td>
                    </tr>
                    <tr>
                      <td style={{ padding: "28px 28px 12px" }}>
                        <h1
                          style={{
                            margin: "0 0 16px",
                            fontSize: 24,
                            lineHeight: "30px",
                            color: c.forest,
                          }}
                        >
                          {heading}
                        </h1>
                        {children}
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          padding: "16px 28px 24px",
                          borderTop: `1px solid ${c.line}`,
                          fontSize: 13,
                          lineHeight: "20px",
                          color: c.inkSoft,
                        }}
                      >
                        <p style={{ margin: "0 0 8px" }}>
                          {t("Emails.common.footer")}
                        </p>
                        <p style={{ margin: "0 0 8px" }}>
                          <a href={site.instagramUrl} style={{ color: c.leaf }}>
                            {t("Emails.common.instagram", {
                              handle: site.instagramHandle,
                            })}
                          </a>
                        </p>
                        {footer}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}

/** Keeps user-supplied text on one line, for subject lines. */
export function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim().slice(0, 120);
}

export function Paragraph({ children }: { children: ReactNode }) {
  return <p style={text}>{children}</p>;
}

export function EmailButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <p style={{ margin: "8px 0 24px" }}>
      <a
        href={href}
        style={{
          display: "inline-block",
          backgroundColor: c.leaf,
          color: c.white,
          padding: "12px 22px",
          borderRadius: 999,
          fontSize: 16,
          fontWeight: 700,
          textDecoration: "none",
        }}
      >
        {children}
      </a>
    </p>
  );
}

export type FieldRow = readonly [label: string, value: string | undefined];

/** Label/value table for internal notifications; empty values are left out. */
export function FieldTable({ rows }: { rows: readonly FieldRow[] }) {
  return (
    <table
      role="presentation"
      width="100%"
      cellPadding={0}
      cellSpacing={0}
      style={{ margin: "0 0 16px" }}
    >
      <tbody>
        {rows
          .filter((row) => row[1])
          .map(([label, value]) => (
            <tr key={label}>
              <td
                style={{
                  padding: "8px 12px 8px 0",
                  borderBottom: `1px solid ${c.line}`,
                  fontSize: 14,
                  fontWeight: 700,
                  color: c.inkSoft,
                  verticalAlign: "top",
                  width: "38%",
                }}
              >
                {label}
              </td>
              <td
                style={{
                  padding: "8px 0",
                  borderBottom: `1px solid ${c.line}`,
                  fontSize: 15,
                  lineHeight: "22px",
                  color: c.ink,
                  whiteSpace: "pre-wrap",
                }}
              >
                {value}
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}

/** Confirmation sent to the person who filled in a form. */
export function ReceivedEmail({
  locale,
  heading,
  greeting,
  paragraphs,
}: {
  locale: EmailLocale;
  heading: string;
  greeting: string;
  paragraphs: readonly string[];
}) {
  const t = emailTranslator(locale);
  return (
    <EmailLayout
      locale={locale}
      preview={paragraphs[0] ?? heading}
      heading={heading}
    >
      <Paragraph>{greeting}</Paragraph>
      {paragraphs.map((paragraph) => (
        <Paragraph key={paragraph}>{paragraph}</Paragraph>
      ))}
      <Paragraph>{t("Emails.common.signoff")}</Paragraph>
    </EmailLayout>
  );
}

/** Internal notification listing everything that was submitted (never IP hashes). */
export function NotifyEmail({
  locale,
  heading,
  intro,
  rows,
}: {
  locale: EmailLocale;
  heading: string;
  intro: string;
  rows: readonly FieldRow[];
}) {
  return (
    <EmailLayout locale={locale} preview={intro} heading={heading}>
      <Paragraph>{intro}</Paragraph>
      <FieldTable rows={rows} />
    </EmailLayout>
  );
}
