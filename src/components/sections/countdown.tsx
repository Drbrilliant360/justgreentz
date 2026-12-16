"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

/**
 * Days and hours until an event. Rendered after hydration only, because the value
 * depends on the visitor's clock; `aria-live="off"` keeps screen readers from
 * announcing every change (SPEC §8.1 S7).
 */
export function Countdown({ start }: { start: string }) {
  const t = useTranslations("Home.NextEvent");
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === null) return null;
  const remaining = new Date(start).getTime() - now;
  if (remaining <= 0) return null;
  const totalHours = Math.floor(remaining / 3_600_000);
  return (
    <p
      aria-live="off"
      className="type-small font-bold text-forest-900 tabular-nums"
    >
      {t("startsIn")} {t("days", { count: Math.floor(totalHours / 24) })} ·{" "}
      {t("hours", { count: totalHours % 24 })}
    </p>
  );
}
