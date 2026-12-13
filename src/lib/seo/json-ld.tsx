import { site } from "@/lib/constants/site";
import { env } from "@/lib/env";

type Json = Record<string, unknown>;

export const absoluteUrl = (path: string) =>
  new URL(path, env.NEXT_PUBLIC_SITE_URL).toString();

/** Renders a JSON-LD script. "<" is escaped so CMS text can never close the tag. */
export function JsonLd({ data }: { data: Json }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/** Site-wide organization data (SPEC §15). Unknown contact fields are simply omitted. */
export function ngoJsonLd(
  settings: {
    email?: string | null;
    phone?: string | null;
    socials?: Record<string, string | null> | null;
  } | null,
): Json {
  const sameAs = [
    ...new Set([
      site.instagramUrl,
      ...Object.values(settings?.socials ?? {}),
      site.blueCommunity.profileUrl,
    ]),
  ].filter(
    (url): url is string => typeof url === "string" && url.startsWith("http"),
  );
  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    "@id": absoluteUrl("/#organization"),
    name: site.name,
    alternateName: site.shortName,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/brand/logo-mark.svg"),
    foundingDate: site.founded,
    founder: { "@type": "Person", name: site.founder },
    areaServed: { "@type": "Country", name: "Tanzania" },
    sameAs,
    ...(settings?.email ? { email: settings.email } : {}),
    ...(settings?.phone ? { telephone: settings.phone } : {}),
  };
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[],
): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function articleJsonLd(post: {
  title: string;
  description?: string | null;
  path: string;
  image?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  author?: string | null;
  locale: string;
}): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    ...(post.description ? { description: post.description } : {}),
    ...(post.image ? { image: [post.image] } : {}),
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    dateModified: post.updatedAt ?? post.publishedAt ?? undefined,
    inLanguage: post.locale,
    mainEntityOfPage: absoluteUrl(post.path),
    author: post.author
      ? { "@type": "Person", name: post.author }
      : { "@type": "Organization", name: site.name },
    publisher: {
      "@type": "Organization",
      name: site.name,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/brand/logo-mark.svg"),
      },
    },
  };
}

/** Event structured data (SPEC §15). Events are in person and free to attend. */
export function eventJsonLd(event: {
  title: string;
  description?: string | null;
  path: string;
  image?: string | null;
  startDateTime: string;
  endDateTime?: string | null;
  locationName?: string | null;
  address?: string | null;
  region?: string | null;
  lat?: number | null;
  lng?: number | null;
  cancelled?: boolean;
}): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    ...(event.description ? { description: event.description } : {}),
    ...(event.image ? { image: [event.image] } : {}),
    url: absoluteUrl(event.path),
    startDate: event.startDateTime,
    ...(event.endDateTime ? { endDate: event.endDateTime } : {}),
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    isAccessibleForFree: true,
    location: {
      "@type": "Place",
      name: event.locationName ?? "Tanzania",
      address: {
        "@type": "PostalAddress",
        ...(event.address ? { streetAddress: event.address } : {}),
        ...(event.region ? { addressRegion: event.region } : {}),
        addressCountry: "TZ",
      },
      ...(typeof event.lat === "number" && typeof event.lng === "number"
        ? {
            geo: {
              "@type": "GeoCoordinates",
              latitude: event.lat,
              longitude: event.lng,
            },
          }
        : {}),
    },
    organizer: {
      "@type": "NGO",
      "@id": absoluteUrl("/#organization"),
      name: site.name,
      url: absoluteUrl("/"),
    },
  };
}
