import type { SchemaTypeDefinition } from "sanity";
import {
  activityLocation,
  beforeAfter,
  event,
  faq,
  galleryItem,
  impactStat,
  legalPage,
  partner,
  post,
  program,
  report,
  teamMember,
} from "./documents/content";
import { aboutPage, homePage, siteSettings } from "./documents/singletons";
import { cta, hero, imageWithAlt, seo } from "./objects/common";
import {
  localeRichText,
  localeString,
  localeText,
  richText,
} from "./objects/locale";

export const singletonTypes = [
  "siteSettings",
  "homePage",
  "aboutPage",
] as const;

export const schemaTypes: SchemaTypeDefinition[] = [
  // objects
  localeString,
  localeText,
  richText,
  localeRichText,
  imageWithAlt,
  seo,
  cta,
  hero,
  // singletons
  siteSettings,
  homePage,
  aboutPage,
  // documents
  program,
  event,
  post,
  impactStat,
  activityLocation,
  beforeAfter,
  teamMember,
  partner,
  faq,
  galleryItem,
  report,
  legalPage,
];
