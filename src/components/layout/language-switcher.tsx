"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/** `EN | SW` — keeps the visitor on the same page when switching (SPEC §14.2). */
export function LanguageSwitcher({
  onDark,
  className,
}: {
  onDark?: boolean;
  className?: string;
}) {
  const t = useTranslations("LanguageSwitcher");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")} className={className}>
      <ul className="flex items-center">
        {routing.locales.map((code, index) => (
          <li key={code} className="flex items-center">
            {index > 0 && (
              <span
                aria-hidden
                className={cn(
                  "px-0.5",
                  onDark ? "text-sand-50/60" : "text-ink-600",
                )}
              >
                |
              </span>
            )}
            <Link
              href={pathname}
              locale={code}
              // Prefetching the other locale would flip the locale cookie and poison the router cache.
              prefetch={false}
              lang={code}
              hrefLang={code}
              aria-current={code === locale ? "true" : undefined}
              data-analytics="language_switch"
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-pill text-sm font-bold uppercase",
                onDark
                  ? "text-sand-50 hover:bg-sand-50/15"
                  : "text-ink-900 hover:bg-leaf-100",
                code === locale &&
                  "underline decoration-2 underline-offset-[6px]",
              )}
            >
              {code}
              <span className="sr-only"> — {t(code)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
