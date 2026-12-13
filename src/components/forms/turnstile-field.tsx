"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type Turnstile = {
  render: (
    element: HTMLElement,
    options: { sitekey: string; language?: string; theme?: "light" },
  ) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Cloudflare Turnstile widget (SPEC §11.1). It adds a `cf-turnstile-response` field to
 * the surrounding form, which the Server Action verifies. Renders nothing when no
 * site key is configured (local development). A token works once, so the widget is
 * reset whenever `resetSignal` changes (after a rejected submission).
 */
export function TurnstileField({
  label,
  locale,
  resetSignal,
}: {
  label: string;
  locale: string;
  resetSignal?: unknown;
}) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [ready, setReady] = useState(
    () => typeof window !== "undefined" && !!window.turnstile,
  );

  useEffect(() => {
    if (!SITE_KEY || !ready || !container.current || !window.turnstile) return;
    const turnstile = window.turnstile;
    const id = turnstile.render(container.current, {
      sitekey: SITE_KEY,
      language: locale,
      theme: "light",
    });
    widgetId.current = id;
    return () => {
      turnstile.remove(id);
      widgetId.current = null;
    };
  }, [ready, locale]);

  useEffect(() => {
    if (resetSignal && widgetId.current) {
      window.turnstile?.reset(widgetId.current);
    }
  }, [resetSignal]);

  if (!SITE_KEY) return null;
  return (
    <div>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="lazyOnload"
        onReady={() => setReady(true)}
      />
      <p className="mb-1.5 type-small font-bold text-ink-900">{label}</p>
      <div ref={container} className="min-h-16" />
    </div>
  );
}
