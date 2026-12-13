import type { MetadataRoute } from "next";

/** Only production is indexable; previews and local builds are closed to crawlers. */
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/studio",
        "/admin",
        "/api",
        "/newsletter/",
        "/design-system",
        "/sw/design-system",
      ],
    },
  };
}
