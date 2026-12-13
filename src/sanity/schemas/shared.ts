import { defineField } from "sanity";
import { regions } from "@/lib/constants/regions";

export const regionOptions = regions.map((region) => ({
  title: region,
  value: region,
}));

/** `title` (localized, required) + `slug` generated from the English title (SPEC §9.1). */
export const titleAndSlug = [
  defineField({
    name: "title",
    title: "Title",
    type: "localeString",
    validation: (rule) => rule.required(),
  }),
  defineField({
    name: "slug",
    title: "Slug (web address)",
    type: "slug",
    description: "Generated from the English title. Lowercase, no spaces.",
    options: { source: "title.en", maxLength: 96 },
    validation: (rule) => rule.required(),
  }),
];

export const orderField = defineField({
  name: "order",
  title: "Order",
  type: "number",
  description: "Lower numbers appear first.",
  initialValue: 100,
});

export const seoField = defineField({
  name: "seo",
  title: "Search & sharing (SEO)",
  type: "seo",
});

export const orderings = [
  {
    title: "Order",
    name: "order",
    by: [{ field: "order", direction: "asc" as const }],
  },
];
