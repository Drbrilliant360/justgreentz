import { defineField, defineType } from "sanity";

export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "object",
  fields: [
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: { hotspot: true },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Description for screen readers (alt text)",
      type: "localeString",
      description:
        "Describe what is in the photo, e.g. “Students sorting plastic bottles at a beach cleanup”.",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "caption", title: "Caption", type: "localeString" }),
    defineField({ name: "credit", title: "Photo credit", type: "string" }),
    defineField({
      name: "consentConfirmed",
      title: "Consent confirmed for everyone identifiable in this photo",
      type: "boolean",
      initialValue: false,
      // A warning, not an error: editors can save drafts, but are reminded before publishing.
      validation: (rule) =>
        rule
          .custom(
            (value) =>
              value === true ||
              "Only publish photos of people who have given consent.",
          )
          .warning(),
    }),
  ],
  preview: { select: { title: "alt.en", media: "image", subtitle: "credit" } },
});

export const seo = defineType({
  name: "seo",
  title: "Search & sharing (SEO)",
  type: "object",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({ name: "title", title: "Title", type: "localeString" }),
    defineField({
      name: "description",
      title: "Description (max 160 characters)",
      type: "localeText",
      validation: (rule) =>
        rule.custom((value: { en?: string; sw?: string } | undefined) =>
          [value?.en, value?.sw].some((text) => (text?.length ?? 0) > 160)
            ? "Keep each language under 160 characters."
            : true,
        ),
    }),
    defineField({ name: "ogImage", title: "Sharing image", type: "image" }),
  ],
});

export const cta = defineType({
  name: "cta",
  title: "Button",
  type: "object",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "href",
      title: "Link",
      type: "string",
      description:
        "A page on this site (e.g. /our-work) or a full https:// address.",
      validation: (rule) => rule.required(),
    }),
  ],
});

export const hero = defineType({
  name: "hero",
  title: "Hero",
  type: "object",
  fields: [
    defineField({
      name: "eyebrow",
      title: "Eyebrow (small line above the title)",
      type: "localeString",
    }),
    defineField({
      name: "title",
      title: "Title",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "lede", title: "Introduction", type: "localeText" }),
    defineField({ name: "image", title: "Image", type: "imageWithAlt" }),
    defineField({
      name: "mobileImage",
      title: "Image for phones (portrait, optional)",
      type: "imageWithAlt",
    }),
    defineField({
      name: "video",
      title: "Background video (optional, desktop only)",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
    }),
    defineField({ name: "primaryCta", title: "Main button", type: "cta" }),
    defineField({ name: "secondaryCta", title: "Second button", type: "cta" }),
  ],
});
