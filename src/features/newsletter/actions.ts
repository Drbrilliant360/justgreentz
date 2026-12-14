"use server";

import { newsletterConfirm } from "@/emails/newsletter-confirm";
import { getPathname, redirect } from "@/i18n/navigation";
import { getDb } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { env } from "@/lib/env";
import { startSubscription, unsubscribe } from "@/lib/forms/newsletter";
import { handleSubmission } from "@/lib/forms/submit";
import type { ActionResult } from "@/lib/forms/types";
import { newsletterSchema } from "@/lib/validation/newsletter";

function linkTo(
  pathname: "/newsletter/confirm" | "/newsletter/unsubscribe",
  token: string,
  locale: "en" | "sw",
) {
  const path = getPathname({ href: { pathname, query: { token } }, locale });
  return new URL(path, env.NEXT_PUBLIC_SITE_URL).toString();
}

/** Newsletter sign-up with double opt-in (SPEC §11.6). */
export async function subscribeNewsletter(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  return handleSubmission({
    action: "newsletter",
    formData,
    schema: newsletterSchema,
    save: async (data, { db, locale }) => {
      const tokens = await startSubscription(db, data.email, locale);
      // Already confirmed: say the same thing and send nothing (no enumeration).
      if (tokens) {
        const unsubscribeUrl = linkTo(
          "/newsletter/unsubscribe",
          tokens.unsubscribeToken,
          locale,
        );
        await sendEmail({
          template: "newsletter-confirm",
          to: data.email,
          content: newsletterConfirm(locale, {
            confirmUrl: linkTo(
              "/newsletter/confirm",
              tokens.confirmToken,
              locale,
            ),
            unsubscribeUrl,
          }),
          headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
        });
      }
      return { ok: true };
    },
  });
}

/** Unsubscribe button on /newsletter/unsubscribe. Runs on POST so link scanners cannot trigger it. */
export async function unsubscribeNewsletter(formData: FormData): Promise<void> {
  const token = formData.get("token");
  const locale = formData.get("locale") === "sw" ? "sw" : "en";
  const db = getDb();
  const done =
    !!db && typeof token === "string" && (await unsubscribe(db, token));
  redirect({
    href: {
      pathname: "/newsletter/unsubscribe",
      query: done ? { done: "1" } : { error: "1" },
    },
    locale,
  });
}
