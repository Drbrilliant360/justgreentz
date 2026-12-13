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

/** Standard page metadata: localized title/description, canonical, hreflang and Open Graph. */
export function pageMetadata({
  title,
  description,
  path,
  locale,
  image,
}: {
  title?: string | null;
  description?: string | null;
  path: string;
  locale: string;
  image?: string | null;
}): Metadata {
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: alternatesFor(path, locale),
    openGraph: {
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      url: alternatesFor(path, locale).canonical as string,
      // A page's own openGraph block replaces the layout's, so the default share
      // image has to be named again here.
      images: [
        image
          ? { url: image }
          : {
              url: `/${locale === "sw" ? "sw" : "en"}/opengraph-image`,
              width: 1200,
              height: 630,
              type: "image/png",
            },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}
