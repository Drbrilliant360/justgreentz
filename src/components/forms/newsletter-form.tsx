"use client";

import { useTranslations } from "next-intl";
import { subscribeNewsletter } from "@/app/actions/newsletter";
import { Honeypot } from "@/components/forms/form-field";
import { TurnstileField } from "@/components/forms/turnstile-field";
import { useActionForm } from "@/components/forms/use-action-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { newsletterSchema } from "@/lib/validation/newsletter";

/** Footer newsletter sign-up with double opt-in (SPEC §11.6). Sits on the dark footer. */
export function NewsletterForm() {
  const t = useTranslations();
  const f = useActionForm({
    formId: "newsletter",
    successEvent: "newsletter_subscribe",
    schema: newsletterSchema,
    action: subscribeNewsletter,
    defaultValues: { email: "" },
  });
  const { focusSummaryNode, focusSuccessNode } = f;
  const error = f.error("email") ?? f.formError;

  if (f.state?.ok) {
    return (
      <p
        ref={focusSuccessNode}
        tabIndex={-1}
        role="status"
        className="max-w-md type-body font-bold text-lime-300"
      >
        {t("Newsletter.success")}
      </p>
    );
  }

  return (
    <form {...f.formProps} className="w-full max-w-md">
      <label
        htmlFor={f.id("email")}
        className="mb-1.5 block type-small font-bold text-sand-50"
      >
        {t("Footer.emailLabel")}{" "}
        <span className="font-medium">{f.requiredLabel}</span>
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id={f.id("email")}
          type="email"
          autoComplete="email"
          aria-required
          aria-invalid={error ? true : undefined}
          aria-describedby="newsletter-status"
          {...f.register("email")}
        />
        <Button type="submit" variant="onDark" disabled={f.pending}>
          {f.pending ? f.sendingLabel : t("Footer.subscribe")}
        </Button>
      </div>
      <Honeypot />
      <input type="hidden" name="locale" value={f.locale} />
      <TurnstileField
        label={f.securityLabel}
        locale={f.locale}
        resetSignal={f.state && !f.state.ok ? f.state : undefined}
      />
      <p
        id="newsletter-status"
        ref={focusSummaryNode}
        tabIndex={-1}
        role="alert"
        className="mt-2 min-h-5 type-small font-bold text-lime-300 outline-none"
      >
        {error ?? ""}
      </p>
    </form>
  );
}
