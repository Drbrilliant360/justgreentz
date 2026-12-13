import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getSlugs } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo/json-ld";

const staticPaths = [
  "/",
  "/about",
  "/our-work",
  "/impact",
  "/get-involved",
  "/get-involved/volunteer",
  "/get-involved/partner",
  "/events",
  "/news",
  "/contact",
  "/privacy",
  "/safeguarding",
  "/credits",
];

/** All static routes × both locales, plus programs, posts and events (SPEC §15). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [programs, posts, events] = await Promise.all([
    getSlugs("program"),
    getSlugs("post"),
    getSlugs("event"),
  ]);
  const entries = [
    ...staticPaths.map((path) => ({
      path,
      lastModified: undefined as string | undefined,
    })),
    ...programs.map((item) => ({
      path: `/our-work/${item.slug}`,
      lastModified: item._updatedAt,
    })),
    ...posts.map((item) => ({
      path: `/news/${item.slug}`,
      lastModified: item._updatedAt,
    })),
    ...events.map((item) => ({
      path: `/events/${item.slug}`,
      lastModified: item._updatedAt,
    })),
  ];
  const url = (path: string, locale: (typeof routing.locales)[number]) =>
    absoluteUrl(getPathname({ href: path, locale }));

  return entries.flatMap(({ path, lastModified }) =>
    routing.locales.map((locale) => ({
      url: url(path, locale),
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: { en: url(path, "en"), sw: url(path, "sw") } },
    })),
  );
}
