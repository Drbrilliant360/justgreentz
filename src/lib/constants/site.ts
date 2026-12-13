/**
 * Organization facts. Only SPEC §2.1 (confirmed) values are filled in; everything the
 * client has not supplied yet is null and the UI hides it. From Phase 2 these come from
 * the Sanity `siteSettings` singleton.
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
  // TBC from client (SPEC §2.2)
  email: null as string | null,
  phone: null as string | null,
  whatsappNumber: null as string | null, // E.164 without "+", e.g. 2557XXXXXXXX
  location: null as string | null,
  registrationNumber: null as string | null,
} as const;
