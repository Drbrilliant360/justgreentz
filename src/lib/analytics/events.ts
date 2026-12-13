import { track } from "@vercel/analytics";

/** The custom events of SPEC §19. They carry a name only — never personal data. */
export const analyticsEvents = [
  "cta_join_cleanup_click",
  "volunteer_submit_success",
  "event_register_success",
  "partner_submit_success",
  "contact_submit_success",
  "newsletter_subscribe",
  "whatsapp_click",
  "language_switch",
] as const;
export type AnalyticsEvent = (typeof analyticsEvents)[number];

export const isAnalyticsEvent = (name: unknown): name is AnalyticsEvent =>
  (analyticsEvents as readonly string[]).includes(name as string);

/** Browser event mirrored for every tracked event, so behaviour can be tested. */
export const ANALYTICS_DOM_EVENT = "jgtz:analytics";

export function trackEvent(name: AnalyticsEvent): void {
  try {
    track(name);
  } catch {
    // Analytics must never break the page (blocked script, old browser).
  }
  window.dispatchEvent(new CustomEvent(ANALYTICS_DOM_EVENT, { detail: name }));
}
