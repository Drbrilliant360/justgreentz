import { defineQuery } from "next-sanity";

/*
 * All GROQ lives here (CLAUDE.md §6). Localized fields are resolved in the query with
 * `coalesce(field[$locale], field.en)` so Kiswahili falls back to English (SPEC §9.1).
 * Page queries are added in Phase 3 alongside the pages that use them.
 */

export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings"][0]{
  orgName,
  shortName,
  "tagline": coalesce(tagline[$locale], tagline.en),
  "mission": coalesce(mission[$locale], mission.en),
  foundedDate,
  registrationNumber,
  email,
  phone,
  whatsappNumber,
  "whatsappPrefillText": coalesce(whatsappPrefillText[$locale], whatsappPrefillText.en),
  "address": coalesce(address[$locale], address.en),
  "officeHours": coalesce(officeHours[$locale], officeHours.en),
  socials,
  blueCommunity{designatedDate, profileUrl},
  announcementBar{enabled, "text": coalesce(text[$locale], text.en), link}
}`);

/** Slugs for generateStaticParams and the sitemap. */
export const slugsByTypeQuery = defineQuery(
  `*[_type == $type && defined(slug.current)]{"slug": slug.current, _updatedAt}`,
);

/** Everything the content audit inspects: published documents only. */
export const auditQuery = defineQuery(
  `*[!(_type match "system.*") && !(_type match "sanity.*") && !(_id in path("drafts.**"))]`,
);
