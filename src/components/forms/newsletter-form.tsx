"use client";

import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/**
 * Footer newsletter sign-up. UI only for now: the double opt-in Server Action lands in
 * Phase 4 (SPEC §11.6). Until then submitting shows an honest "opens soon" note.
 */
export function NewsletterForm() {
  const t = useTranslations("Footer");
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md">
      <label
        htmlFor="newsletter-email"
        className="mb-1.5 block type-small font-bold text-sand-50"
      >
        {t("emailLabel")}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="newsletter-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-describedby="newsletter-status"
        />
        <Button type="submit" variant="onDark">
          {t("subscribe")}
        </Button>
      </div>
      <p
        id="newsletter-status"
        role="status"
        className="mt-2 min-h-5 type-small text-lime-300"
      >
        {submitted ? t("newsletterSoon") : ""}
      </p>
    </form>
  );
}
