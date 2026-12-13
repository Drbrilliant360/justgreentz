import type { Locale } from "@/i18n/routing";
import { sanityFetch } from "@/lib/sanity/fetch";
import {
  aboutPageQuery,
  eventBySlugQuery,
  eventForRegistrationQuery,
  eventsQuery,
  faqsByCategoryQuery,
  homePageQuery,
  impactPageQuery,
  legalPageQuery,
  postBySlugQuery,
  postsQuery,
  programBySlugQuery,
  programsQuery,
  siteSettingsQuery,
  slugsByTypeQuery,
} from "@/lib/sanity/queries";
import type {
  AboutPageQueryResult,
  EventBySlugQueryResult,
  EventForRegistrationQueryResult,
  EventsQueryResult,
  FaqsByCategoryQueryResult,
  HomePageQueryResult,
  ImpactPageQueryResult,
  LegalPageQueryResult,
  PostBySlugQueryResult,
  PostsQueryResult,
  ProgramBySlugQueryResult,
  ProgramsQueryResult,
  SiteSettingsQueryResult,
  SlugsByTypeQueryResult,
} from "@/lib/sanity/types";

/*
 * The only place pages get CMS content from. Each getter names the document types it
 * reads as cache tags, so the Sanity webhook can refresh exactly the affected pages.
 */

export const getSiteSettings = (locale: Locale) =>
  sanityFetch<SiteSettingsQueryResult>({
    query: siteSettingsQuery,
    params: { locale },
    tags: ["siteSettings"],
  });

export const getHomePage = (locale: Locale) =>
  sanityFetch<HomePageQueryResult>({
    query: homePageQuery,
    params: { locale },
    tags: [
      "homePage",
      "program",
      "impactStat",
      "post",
      "partner",
      "galleryItem",
      "teamMember",
    ],
  });

export const getAboutPage = (locale: Locale) =>
  sanityFetch<AboutPageQueryResult>({
    query: aboutPageQuery,
    params: { locale },
    tags: ["aboutPage", "teamMember", "faq"],
  });

export const getPrograms = async (locale: Locale) =>
  (await sanityFetch<ProgramsQueryResult>({
    query: programsQuery,
    params: { locale },
    tags: ["program"],
  })) ?? [];

export const getProgram = (locale: Locale, slug: string) =>
  sanityFetch<ProgramBySlugQueryResult>({
    query: programBySlugQuery,
    params: { locale, slug },
    tags: ["program", "impactStat", "post"],
  });

export const getImpactPage = (locale: Locale) =>
  sanityFetch<ImpactPageQueryResult>({
    query: impactPageQuery,
    params: { locale },
    tags: [
      "impactStat",
      "activityLocation",
      "beforeAfter",
      "report",
      "aboutPage",
      "program",
    ],
  });

export const getFaqs = async (
  locale: Locale,
  category: "about" | "get-involved" | "events",
) =>
  (await sanityFetch<FaqsByCategoryQueryResult>({
    query: faqsByCategoryQuery,
    params: { locale, category },
    tags: ["faq"],
  })) ?? [];

/** Posts that have a title in production (placeholder posts are dropped there). */
export const getPosts = async (locale: Locale) =>
  (
    (await sanityFetch<PostsQueryResult>({
      query: postsQuery,
      params: { locale },
      tags: ["post"],
    })) ?? []
  ).filter((post) => post.title && post.slug);

export const getPost = (locale: Locale, slug: string) =>
  sanityFetch<PostBySlugQueryResult>({
    query: postBySlugQuery,
    params: { locale, slug },
    tags: ["post", "teamMember"],
  });

/** Events with a title and slug, earliest first (placeholder events are dropped in production). */
export const getEvents = async (locale: Locale) =>
  (
    (await sanityFetch<EventsQueryResult>({
      query: eventsQuery,
      params: { locale },
      tags: ["event"],
    })) ?? []
  ).filter((event) => event.title && event.slug && event.startDateTime);

export const getEvent = (locale: Locale, slug: string) =>
  sanityFetch<EventBySlugQueryResult>({
    query: eventBySlugQuery,
    params: { locale, slug },
    tags: ["event", "program"],
  });

export const getEventForRegistration = (locale: Locale, id: string) =>
  sanityFetch<EventForRegistrationQueryResult>({
    query: eventForRegistrationQuery,
    params: { locale, id },
    tags: ["event"],
  });

export const getLegalPage = (
  locale: Locale,
  slug: "privacy" | "safeguarding",
) =>
  sanityFetch<LegalPageQueryResult>({
    query: legalPageQuery,
    params: { locale, slug },
    tags: ["legalPage"],
  });

export const getSlugs = async (type: "program" | "post" | "event") =>
  (await sanityFetch<SlugsByTypeQueryResult>({
    query: slugsByTypeQuery,
    params: { type },
    tags: [type],
  })) ?? [];
