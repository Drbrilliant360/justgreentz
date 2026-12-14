"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { subscribeNewsletter } from "@/features/newsletter/actions";
import { Honeypot } from "@/components/forms/form-field";
import { TurnstileField } from "@/components/forms/turnstile-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackEvent } from "@/lib/analytics/events";
import type { ActionResult } from "@/lib/forms/types";

/**
 * Footer newsletter sign-up with double opt-in (SPEC §11.6). Sits on the dark footer.
 *
 * It is on every page, so unlike the full forms it ships no validation library: the
 * Server Action validates the one field and returns the translated message (SPEC §17).
 */
export function NewsletterForm() {
  const t = useTranslations();
  const locale = useLocale();
  const [state, formAction, pending] = useActionState<
    ActionResult | null,
    FormData
  >(async (previous, formData) => {
    try {
      return await subscribeNewsletter(previous, formData);
    } catch {
      // The request never reached the server (offline, dropped connection).
      return { ok: false, formError: t("Forms.formErrors.network") };
    }
  }, null);
  // True once React has attached to the form; lets tests know it is interactive.
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  // Controlled, so the address survives the form reset that follows a failed attempt.
  const [email, setEmail] = useState("");
  const statusRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLParagraphElement>(null);

  // Move focus to the outcome so screen-reader and keyboard users are not left behind.
  useEffect(() => {
    if (!state) return;
    (state.ok ? successRef : statusRef).current?.focus();
    if (state.ok && state.notice !== "duplicate")
      trackEvent("newsletter_subscribe");
  }, [state]);

  if (state?.ok) {
    return (
      <p
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="max-w-md type-body font-bold text-lime-300"
      >
        {t("Newsletter.success")}
      </p>
    );
  }

  const error = state
    ? (state.fieldErrors?.email?.[0] ?? state.formError)
    : undefined;

  return (
    <form
      action={formAction}
      noValidate
      data-hydrated={hydrated || undefined}
      className="w-full max-w-md"
    >
      <label
        htmlFor="newsletter-email"
        className="mb-1.5 block type-small font-bold text-sand-50"
      >
        {t("Footer.emailLabel")}{" "}
        <span className="font-medium">{t("Common.required")}</span>
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-required
          aria-invalid={error ? true : undefined}
          aria-describedby="newsletter-status"
        />
        <Button type="submit" variant="onDark" loading={pending}>
          {pending ? t("Forms.sending") : t("Footer.subscribe")}
        </Button>
      </div>
      <Honeypot />
      <input type="hidden" name="locale" value={locale} />
      <TurnstileField
        label={t("Forms.securityCheck")}
        locale={locale}
        resetSignal={state && !state.ok ? state : undefined}
      />
      <p
        id="newsletter-status"
        ref={statusRef}
        tabIndex={-1}
        role="alert"
        className="mt-2 min-h-5 type-small font-bold text-lime-300 outline-none"
      >
        {error ?? ""}
      </p>
    </form>
  );
}
