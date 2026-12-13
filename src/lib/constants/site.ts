/**
 * Organization facts. Only SPEC §2.1 (confirmed) values live here. Contact details
 * and everything else the client supplies come from the Sanity `siteSettings` singleton
 * and are hidden while empty.
 */
export const site = {
  name: "JustGreenTz",
  shortName: "JGTZ",
  founded: "2025-05",
  founder: "Maria Mukami",
  instagramUrl: "https://www.instagram.com/justgreentz/",
  instagramHandle: "@justgreentz",
  blueCommunity: {
    designated: "2026-06",
    profileUrl: "https://blue-community.net/justgreentz/",
  },
} as const;
