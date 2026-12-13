import { defineQuery } from "next-sanity";

/*
 * All GROQ lives here (CLAUDE.md §6). Localized fields are resolved in the query with
 * `coalesce(select($locale == "sw" => field.sw), field.en)` so Kiswahili falls back to English (SPEC §9.1).
 * Every query takes $locale.
 */

const IMAGE = `{
  "alt": coalesce(select($locale == "sw" => alt.sw), alt.en),
  "caption": coalesce(select($locale == "sw" => caption.sw), caption.en),
  credit,
  "asset": image.asset,
  "hotspot": image.hotspot,
  "crop": image.crop,
  "width": image.asset->metadata.dimensions.width,
  "height": image.asset->metadata.dimensions.height,
  "lqip": image.asset->metadata.lqip
}`;

const SEO = `{
  "title": coalesce(select($locale == "sw" => seo.title.sw), seo.title.en),
  "description": coalesce(select($locale == "sw" => seo.description.sw), seo.description.en),
  "ogImage": seo.ogImage.asset
}`;

const HERO = `{
  "eyebrow": coalesce(select($locale == "sw" => eyebrow.sw), eyebrow.en),
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "lede": coalesce(select($locale == "sw" => lede.sw), lede.en),
  "image": image${IMAGE},
  "mobileImage": mobileImage${IMAGE},
  "videoUrl": video.asset->url,
  primaryCta{"label": coalesce(select($locale == "sw" => label.sw), label.en), href},
  secondaryCta{"label": coalesce(select($locale == "sw" => label.sw), label.en), href}
}`;

const PROGRAM_CARD = `{
  _id,
  "slug": slug.current,
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "summary": coalesce(select($locale == "sw" => summary.sw), summary.en),
  icon,
  "image": heroImage${IMAGE}
}`;

const STAT = `{
  _id,
  "label": coalesce(select($locale == "sw" => label.sw), label.en),
  value,
  prefix,
  suffix,
  "unit": coalesce(select($locale == "sw" => unit.sw), unit.en),
  "description": coalesce(select($locale == "sw" => description.sw), description.en),
  asOfDate,
  "sourceNote": coalesce(select($locale == "sw" => sourceNote.sw), sourceNote.en)
}`;

const POST_CARD = `{
  _id,
  "slug": slug.current,
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "excerpt": coalesce(select($locale == "sw" => excerpt.sw), excerpt.en),
  category,
  publishedAt,
  "image": coverImage${IMAGE}
}`;

const FAQ = `{
  _id,
  "question": coalesce(select($locale == "sw" => question.sw), question.en),
  "answer": coalesce(select($locale == "sw" => answer.sw), answer.en)
}`;

const MILESTONES = `milestones[]{
  _key,
  date,
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "text": coalesce(select($locale == "sw" => text.sw), text.en)
}`;

export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings"][0]{
  orgName,
  shortName,
  "tagline": coalesce(select($locale == "sw" => tagline.sw), tagline.en),
  "mission": coalesce(select($locale == "sw" => mission.sw), mission.en),
  "vision": coalesce(select($locale == "sw" => vision.sw), vision.en),
  values[]{_key, "title": coalesce(select($locale == "sw" => title.sw), title.en), "text": coalesce(select($locale == "sw" => text.sw), text.en)},
  objectives[]{_key, "title": coalesce(select($locale == "sw" => title.sw), title.en), "text": coalesce(select($locale == "sw" => text.sw), text.en)},
  foundedDate,
  registrationNumber,
  email,
  phone,
  whatsappNumber,
  volunteerWhatsappGroupUrl,
  "whatsappPrefillText": coalesce(select($locale == "sw" => whatsappPrefillText.sw), whatsappPrefillText.en),
  "address": coalesce(select($locale == "sw" => address.sw), address.en),
  location,
  "officeHours": coalesce(select($locale == "sw" => officeHours.sw), officeHours.en),
  socials,
  blueCommunity{designatedDate, profileUrl, "badge": badge.asset},
  volunteerRoles[]{_key, "title": coalesce(select($locale == "sw" => title.sw), title.en), "text": coalesce(select($locale == "sw" => text.sw), text.en)},
  announcementBar{enabled, "text": coalesce(select($locale == "sw" => text.sw), text.en), link},
  "seo": defaultSeo${SEO}
}`);

export const homePageQuery = defineQuery(`{
  "home": *[_type == "homePage"][0]{
    "hero": hero${HERO},
    "missionStatement": coalesce(select($locale == "sw" => missionStatement.sw), missionStatement.en),
    pillars[]{_key, icon, "title": coalesce(select($locale == "sw" => title.sw), title.en), "text": coalesce(select($locale == "sw" => text.sw), text.en)},
    "programsHeading": coalesce(select($locale == "sw" => featuredProgramsHeading.sw), featuredProgramsHeading.en),
    blueCommunityBand{
      "title": coalesce(select($locale == "sw" => title.sw), title.en),
      "text": coalesce(select($locale == "sw" => text.sw), text.en),
      "image": image${IMAGE}
    },
    founderQuote{
      "quote": coalesce(select($locale == "sw" => quote.sw), quote.en),
      person->{name, "role": coalesce(select($locale == "sw" => role.sw), role.en), showOnSite, "photo": photo${IMAGE}}
    },
    getInvolved[]{_key, "title": coalesce(select($locale == "sw" => title.sw), title.en), "text": coalesce(select($locale == "sw" => text.sw), text.en)},
    "seo": ${SEO}
  },
  "programs": *[_type == "program" && featured == true] | order(order asc)${PROGRAM_CARD},
  "stats": *[_type == "impactStat" && featured == true && defined(value)] | order(order asc)[0...4]${STAT},
  "posts": *[_type == "post" && defined(slug.current)] | order(publishedAt desc)[0...3]${POST_CARD},
  "partners": *[_type == "partner"] | order(order asc){_id, name, url, type, "logo": logo.asset},
  "gallery": *[_type == "galleryItem"] | order(date desc)[0...6]{
    _id,
    "caption": coalesce(select($locale == "sw" => caption.sw), caption.en),
    "image": image${IMAGE}
  }
}`);

export const aboutPageQuery = defineQuery(`{
  "about": *[_type == "aboutPage"][0]{
    "hero": hero${HERO},
    "story": coalesce(select($locale == "sw" => story.sw), story.en),
    ${MILESTONES},
    "founderMessage": coalesce(select($locale == "sw" => founderMessage.sw), founderMessage.en),
    "seo": ${SEO}
  },
  "founder": *[_type == "teamMember" && group == "leadership"] | order(order asc)[0]{
    name, "role": coalesce(select($locale == "sw" => role.sw), role.en), showOnSite, "photo": photo${IMAGE}
  },
  "team": *[_type == "teamMember" && showOnSite == true] | order(order asc){
    _id,
    name,
    "role": coalesce(select($locale == "sw" => role.sw), role.en),
    "bio": coalesce(select($locale == "sw" => bio.sw), bio.en),
    group,
    linkedin,
    "photo": photo${IMAGE}
  },
  "faqs": *[_type == "faq" && category == "about"] | order(order asc)${FAQ}
}`);

export const programsQuery = defineQuery(
  `*[_type == "program" && defined(slug.current)] | order(order asc)${PROGRAM_CARD}`,
);

export const programBySlugQuery =
  defineQuery(`*[_type == "program" && slug.current == $slug][0]{
  _id,
  "slug": slug.current,
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "summary": coalesce(select($locale == "sw" => summary.sw), summary.en),
  icon,
  "image": heroImage${IMAGE},
  "problem": coalesce(select($locale == "sw" => problem.sw), problem.en),
  "approach": coalesce(select($locale == "sw" => approach.sw), approach.en),
  activities[]{_key, icon, "title": coalesce(select($locale == "sw" => title.sw), title.en), "text": coalesce(select($locale == "sw" => text.sw), text.en)},
  "places": places[]{_key, "name": coalesce(select($locale == "sw" => sw), en)},
  sdgs,
  "stats": *[_type == "impactStat" && program._ref == ^._id && defined(value)] | order(order asc)${STAT},
  "posts": *[_type == "post" && references(^._id)] | order(publishedAt desc)[0...3]${POST_CARD},
  "seo": ${SEO},
  _updatedAt
}`);

export const impactPageQuery = defineQuery(`{
  "stats": *[_type == "impactStat" && defined(value)] | order(order asc)${STAT},
  "locations": *[_type == "activityLocation" && defined(point)] | order(region asc, date desc){
    _id,
    "name": coalesce(select($locale == "sw" => name.sw), name.en),
    region,
    "lat": point.lat,
    "lng": point.lng,
    date,
    "description": coalesce(select($locale == "sw" => description.sw), description.en),
    "program": program->{"title": coalesce(select($locale == "sw" => title.sw), title.en), "slug": slug.current}
  },
  "beforeAfter": *[_type == "beforeAfter"] | order(date desc){
    _id,
    "title": coalesce(select($locale == "sw" => title.sw), title.en),
    "location": coalesce(select($locale == "sw" => location.sw), location.en),
    date,
    "before": before${IMAGE},
    "after": after${IMAGE}
  },
  "reports": *[_type == "report" && defined(file.asset)] | order(year desc){
    _id,
    "title": coalesce(select($locale == "sw" => title.sw), title.en),
    "description": coalesce(select($locale == "sw" => description.sw), description.en),
    year,
    "url": file.asset->url,
    "size": file.asset->size
  },
  "about": *[_type == "aboutPage"][0]{${MILESTONES}}
}`);

export const faqsByCategoryQuery = defineQuery(
  `*[_type == "faq" && category == $category] | order(order asc)${FAQ}`,
);

export const postsQuery = defineQuery(
  `*[_type == "post" && defined(slug.current)] | order(publishedAt desc)${POST_CARD}`,
);

export const postBySlugQuery =
  defineQuery(`*[_type == "post" && slug.current == $slug][0]{
  _id,
  "slug": slug.current,
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "excerpt": coalesce(select($locale == "sw" => excerpt.sw), excerpt.en),
  category,
  publishedAt,
  _updatedAt,
  "image": coverImage${IMAGE},
  "body": coalesce(select($locale == "sw" => body.sw), body.en),
  "wordCount": length(string::split(pt::text(coalesce(select($locale == "sw" => body.sw), body.en)), " ")),
  author->{name, "role": coalesce(select($locale == "sw" => role.sw), role.en)},
  "related": *[_type == "post" && _id != ^._id && defined(slug.current)
    && (category == ^.category || count(programs[@._ref in ^.^.programs[]._ref]) > 0)]
    | order(publishedAt desc)[0...3]${POST_CARD},
  "seo": ${SEO}
}`);

export const legalPageQuery =
  defineQuery(`*[_type == "legalPage" && slug.current == $slug][0]{
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "body": coalesce(select($locale == "sw" => body.sw), body.en),
  lastUpdated
}`);

const EVENT_CARD = `{
  _id,
  "slug": slug.current,
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "summary": coalesce(select($locale == "sw" => summary.sw), summary.en),
  type,
  startDateTime,
  endDateTime,
  "locationName": coalesce(select($locale == "sw" => locationName.sw), locationName.en),
  region,
  capacity,
  registrationOpen,
  registrationDeadline,
  featured
}`;

/** Every event; pages split them into upcoming/past and filter by type and region. */
export const eventsQuery = defineQuery(
  `*[_type == "event" && defined(slug.current) && defined(startDateTime)] | order(startDateTime asc)${EVENT_CARD}`,
);

export const eventBySlugQuery =
  defineQuery(`*[_type == "event" && slug.current == $slug][0]{
  _id,
  "slug": slug.current,
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "summary": coalesce(select($locale == "sw" => summary.sw), summary.en),
  "description": coalesce(select($locale == "sw" => description.sw), description.en),
  type,
  startDateTime,
  endDateTime,
  "locationName": coalesce(select($locale == "sw" => locationName.sw), locationName.en),
  "address": coalesce(select($locale == "sw" => address.sw), address.en),
  region,
  "lat": point.lat,
  "lng": point.lng,
  "meetingPoint": coalesce(select($locale == "sw" => meetingPoint.sw), meetingPoint.en),
  "whatToBring": whatToBring[]{_key, "text": coalesce(select($locale == "sw" => sw), en)},
  capacity,
  registrationOpen,
  registrationDeadline,
  "image": coverImage${IMAGE},
  "recap": coalesce(select($locale == "sw" => recap.sw), recap.en),
  "gallery": gallery[]{_key, ...${IMAGE}},
  "program": program->{"slug": slug.current, "title": coalesce(select($locale == "sw" => title.sw), title.en)},
  "seo": ${SEO},
  _updatedAt
}`);

/** The few fields the registration action needs, looked up by document id. */
export const eventForRegistrationQuery =
  defineQuery(`*[_type == "event" && _id == $id][0]{
  _id,
  "slug": slug.current,
  "title": coalesce(select($locale == "sw" => title.sw), title.en),
  "summary": coalesce(select($locale == "sw" => summary.sw), summary.en),
  startDateTime,
  endDateTime,
  "locationName": coalesce(select($locale == "sw" => locationName.sw), locationName.en),
  "address": coalesce(select($locale == "sw" => address.sw), address.en),
  "lat": point.lat,
  "lng": point.lng,
  capacity,
  registrationOpen,
  registrationDeadline
}`);

/** Slugs for generateStaticParams and the sitemap. */
export const slugsByTypeQuery = defineQuery(
  `*[_type == $type && defined(slug.current)]{"slug": slug.current, _updatedAt}`,
);

/** Everything the content audit inspects: published documents only. */
export const auditQuery = defineQuery(
  `*[!(_type match "system.*") && !(_type match "sanity.*") && !(_id in path("drafts.**"))]`,
);
