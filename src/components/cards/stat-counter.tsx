"use client";

import { useEffect, useRef, useState } from "react";

const DURATION = 1200;

/**
 * Impact number. The final value is in the server HTML (no-JS / SEO); it counts up once
 * when scrolled into view unless the visitor prefers reduced motion.
 * A stat whose value is null renders nothing — never show 0 (SPEC §8.1 S4).
 */
export function StatCounter({
  value,
  label,
  prefix = "",
  suffix = "",
  note,
  locale,
}: {
  value: number | null;
  label: string;
  prefix?: string;
  suffix?: string;
  note?: string;
  locale: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(value ?? 0);

  useEffect(() => {
    const element = ref.current;
    if (value === null || !element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / DURATION, 1);
        setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  if (value === null) return null;
  const format = (n: number) =>
    new Intl.NumberFormat(locale === "sw" ? "sw-TZ" : "en-GB").format(n);

  return (
    <div ref={ref}>
      <p className="type-display text-lime-300 tabular-nums">
        <span aria-hidden>
          {prefix}
          {format(shown)}
          {suffix}
        </span>
        <span className="sr-only">
          {prefix}
          {format(value)}
          {suffix}
        </span>
      </p>
      <p className="mt-2 type-body-lg text-sand-50">{label}</p>
      {note && <p className="mt-1 type-small text-mist-300">{note}</p>}
    </div>
  );
}
