import { render } from "@react-email/render";
import { Resend } from "resend";
import type { EmailContent } from "@/emails/components";
import { env } from "@/lib/env";

let resend: Resend | undefined;

/**
 * Sends one email through Resend with an HTML body and a plain-text alternative
 * (SPEC §12). Never throws: a failed or unconfigured email must not fail the form
 * submission (SPEC §11.1). Logs the template name only — never addresses or content.
 */
export async function sendEmail({
  template,
  to,
  content,
  replyTo,
  headers,
  attachments,
}: {
  template: string;
  to: string | undefined;
  content: EmailContent;
  replyTo?: string;
  headers?: Record<string, string>;
  attachments?: { filename: string; content: string; contentType: string }[];
}): Promise<boolean> {
  if (!to) return false;
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    console.warn(`[email] ${template} not sent: email is not configured`);
    return false;
  }
  try {
    resend ??= new Resend(env.RESEND_API_KEY);
    const [html, text] = await Promise.all([
      render(content.body),
      render(content.body, { plainText: true }),
    ]);
    const { error } = await resend.emails.send({
      from: env.EMAIL_FROM,
      to,
      subject: content.subject,
      html,
      text,
      ...(replyTo ? { replyTo } : {}),
      ...(headers ? { headers } : {}),
      ...(attachments
        ? {
            attachments: attachments.map((file) => ({
              filename: file.filename,
              content: Buffer.from(file.content, "utf8"),
              contentType: file.contentType,
            })),
          }
        : {}),
    });
    if (error) {
      console.error(`[email] ${template} failed: ${error.name}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(
      `[email] ${template} failed:`,
      error instanceof Error ? error.name : "unknown error",
    );
    return false;
  }
}

/** Sends several emails without letting one failure affect the others. */
export async function sendEmails(
  emails: Parameters<typeof sendEmail>[0][],
): Promise<void> {
  await Promise.allSettled(emails.map((email) => sendEmail(email)));
}
