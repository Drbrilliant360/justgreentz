"use client";

import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { useEffect } from "react";
import { isAnalyticsEvent, trackEvent } from "@/lib/analytics/events";

/**
 * Vercel Web Analytics + Speed Insights (SPEC §19) and one click listener for every
 * element marked `data-analytics="<event>"`. The Vercel scripts only exist on Vercel,
 * so they are loaded there only (`enabled`); elsewhere events are simply not sent.
 */
export function Analytics({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const name = event.target
        .closest("[data-analytics]")
        ?.getAttribute("data-analytics");
      if (isAnalyticsEvent(name)) trackEvent(name);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (!enabled) return null;
  return (
    <>
      <VercelAnalytics />
      <SpeedInsights />
    </>
  );
}
