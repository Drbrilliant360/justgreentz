import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/** Canonical + hreflang alternates for a route (SPEC §14.3). `path` is locale-less, e.g. "/about". */
export function alternatesFor(
  path: string,
  locale: string,
): NonNullable<Metadata["alternates"]> {
  const url = (l: (typeof routing.locales)[number]) =>
    getPathname({ href: path, locale: l });
  return {
    canonical: url(locale === "sw" ? "sw" : "en"),
    languages: { en: url("en"), sw: url("sw"), "x-default": url("en") },
  };
}
