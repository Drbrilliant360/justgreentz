import { defineArrayMember, defineField, defineType } from "sanity";
import {
  orderField,
  orderings,
  regionOptions,
  seoField,
  titleAndSlug,
} from "../shared";

const programRef = (name = "program", title = "Program") =>
  defineField({ name, title, type: "reference", to: [{ type: "program" }] });

export const program = defineType({
  name: "program",
  title: "Program",
  type: "document",
  orderings,
  fields: [
    ...titleAndSlug,
    defineField({
      name: "summary",
      title: "Summary (1–2 lines)",
      type: "localeText",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "icon",
      title: "Icon name",
      type: "string",
      description: "A lucide icon name, e.g. recycle (lucide.dev/icons).",
    }),
    defineField({ name: "heroImage", title: "Image", type: "imageWithAlt" }),
    defineField({
      name: "problem",
      title: "The problem",
      type: "localeRichText",
    }),
    defineField({
      name: "approach",
      title: "What we do",
      type: "localeRichText",
    }),
    defineField({
      name: "activities",
      title: "Activities",
      type: "array",
      of: [
        defineArrayMember({
          name: "activity",
          type: "object",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "localeString",
              validation: (rule) => rule.required(),
            }),
            defineField({ name: "text", title: "Text", type: "localeText" }),
            defineField({ name: "icon", title: "Icon name", type: "string" }),
          ],
          preview: { select: { title: "title.en", subtitle: "text.en" } },
        }),
      ],
    }),
    defineField({
      name: "places",
      title: "Where (places)",
      type: "array",
      of: [defineArrayMember({ type: "localeString" })],
    }),
    defineField({
      name: "sdgs",
      title: "Sustainable Development Goals",
      type: "array",
      of: [defineArrayMember({ type: "number" })],
      options: {
        list: Array.from({ length: 17 }, (_, i) => ({
          title: `SDG ${i + 1}`,
          value: i + 1,
        })),
      },
    }),
    defineField({
      name: "featured",
      title: "Show on the home page",
      type: "boolean",
      initialValue: true,
    }),
    orderField,
    seoField,
  ],
  preview: {
    select: {
      title: "title.en",
      subtitle: "summary.en",
      media: "heroImage.image",
    },
  },
});

export const impactStat = defineType({
  name: "impactStat",
  title: "Impact number",
  type: "document",
  orderings,
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "value",
      title: "Number",
      type: "number",
      description:
        "Leave empty if not known yet — the site hides the stat. Never enter 0 as a placeholder.",
    }),
    defineField({ name: "prefix", title: "Before the number", type: "string" }),
    defineField({
      name: "suffix",
      title: "After the number (e.g. +)",
      type: "string",
    }),
    defineField({
      name: "unit",
      title: "Unit (e.g. kg)",
      type: "localeString",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "localeText",
    }),
    defineField({ name: "asOfDate", title: "As of", type: "date" }),
    defineField({
      name: "sourceNote",
      title: "Source note",
      type: "localeString",
    }),
    programRef(),
    defineField({
      name: "featured",
      title: "Show on the home page (max 4)",
      type: "boolean",
      initialValue: false,
    }),
    orderField,
  ],
  preview: {
    select: { title: "label.en", value: "value" },
    prepare: ({ title, value }) => ({
      title,
      subtitle:
        value == null ? "No number yet — hidden on the site" : String(value),
    }),
  },
});

export const activityLocation = defineType({
  name: "activityLocation",
  title: "Activity location (map pin)",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Place name",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "region",
      title: "Region",
      type: "string",
      options: { list: regionOptions },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "point",
      title: "Map point",
      type: "geopoint",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "date", title: "Date", type: "date" }),
    programRef(),
    defineField({
      name: "event",
      title: "Event",
      type: "reference",
      to: [{ type: "event" }],
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "localeText",
    }),
  ],
  preview: { select: { title: "name.en", subtitle: "region" } },
});

export const beforeAfter = defineType({
  name: "beforeAfter",
  title: "Before & after",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "location", title: "Location", type: "localeString" }),
    defineField({
      name: "before",
      title: "Before photo",
      type: "imageWithAlt",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "after",
      title: "After photo",
      type: "imageWithAlt",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "date", title: "Date", type: "date" }),
  ],
  preview: { select: { title: "title.en", media: "after.image" } },
});

export const event = defineType({
  name: "event",
  title: "Event",
  type: "document",
  groups: [
    { name: "main", title: "Details", default: true },
    { name: "place", title: "Place" },
    { name: "registration", title: "Registration" },
    { name: "after", title: "After the event" },
  ],
  orderings: [
    {
      title: "Date, newest first",
      name: "dateDesc",
      by: [{ field: "startDateTime", direction: "desc" }],
    },
  ],
  fields: [
    ...titleAndSlug.map((field) => ({ ...field, group: "main" })),
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      group: "main",
      options: {
        list: [
          { title: "Cleanup", value: "cleanup" },
          { title: "Workshop", value: "workshop" },
          { title: "School visit", value: "school-visit" },
          { title: "Campaign", value: "campaign" },
          { title: "Webinar", value: "webinar" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    { ...programRef(), group: "main" },
    defineField({
      name: "summary",
      title: "Summary",
      type: "localeText",
      group: "main",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "localeRichText",
      group: "main",
    }),
    defineField({
      name: "startDateTime",
      title: "Starts (East Africa Time)",
      type: "datetime",
      group: "main",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "endDateTime",
      title: "Ends",
      type: "datetime",
      group: "main",
      validation: (rule) =>
        rule
          .min(rule.valueOfField("startDateTime"))
          .error("The end must be after the start."),
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "imageWithAlt",
      group: "main",
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      group: "main",
      initialValue: false,
    }),

    defineField({
      name: "locationName",
      title: "Place name",
      type: "localeString",
      group: "place",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "address",
      title: "Address",
      type: "localeText",
      group: "place",
    }),
    defineField({
      name: "region",
      title: "Region",
      type: "string",
      group: "place",
      options: { list: regionOptions },
    }),
    defineField({
      name: "point",
      title: "Map point",
      type: "geopoint",
      group: "place",
    }),
    defineField({
      name: "meetingPoint",
      title: "Meeting point",
      type: "localeText",
      group: "place",
    }),
    defineField({
      name: "whatToBring",
      title: "What to bring",
      type: "array",
      group: "place",
      of: [defineArrayMember({ type: "localeString" })],
    }),

    defineField({
      name: "capacity",
      title: "Capacity (seats)",
      type: "number",
      group: "registration",
      description:
        "Leave empty for unlimited. When full, new sign-ups join the waitlist.",
      validation: (rule) => rule.integer().positive(),
    }),
    defineField({
      name: "registrationOpen",
      title: "Registration open",
      type: "boolean",
      group: "registration",
      initialValue: true,
    }),
    defineField({
      name: "registrationDeadline",
      title: "Registration deadline",
      type: "datetime",
      group: "registration",
    }),

    defineField({
      name: "recap",
      title: "Recap",
      type: "localeRichText",
      group: "after",
    }),
    defineField({
      name: "gallery",
      title: "Gallery",
      type: "array",
      group: "after",
      of: [defineArrayMember({ type: "imageWithAlt" })],
    }),
    { ...seoField, group: "main" },
  ],
  preview: {
    select: {
      title: "title.en",
      subtitle: "startDateTime",
      media: "coverImage.image",
    },
  },
});

export const post = defineType({
  name: "post",
  title: "News post",
  type: "document",
  orderings: [
    {
      title: "Published, newest first",
      name: "publishedDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  fields: [
    ...titleAndSlug,
    defineField({
      name: "excerpt",
      title: "Excerpt (1–2 lines)",
      type: "localeText",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "coverImage",
      title: "Cover image",
      type: "imageWithAlt",
    }),
    defineField({
      name: "body",
      title: "Body",
      type: "localeRichText",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "News", value: "news" },
          { title: "Story", value: "story" },
          { title: "Campaign", value: "campaign" },
          { title: "Press", value: "press" },
        ],
        layout: "radio",
      },
      initialValue: "news",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "teamMember" }],
    }),
    defineField({
      name: "publishedAt",
      title: "Published",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "programs",
      title: "Related programs",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "program" }] })],
    }),
    seoField,
  ],
  preview: {
    select: {
      title: "title.en",
      subtitle: "category",
      media: "coverImage.image",
    },
  },
});

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  orderings,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "role",
      title: "Role",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "bio", title: "Short bio", type: "localeText" }),
    defineField({ name: "photo", title: "Photo", type: "imageWithAlt" }),
    defineField({
      name: "group",
      title: "Group",
      type: "string",
      options: {
        list: [
          { title: "Leadership", value: "leadership" },
          { title: "Team", value: "team" },
          { title: "Advisors", value: "advisors" },
          { title: "Ambassadors", value: "ambassadors" },
        ],
        layout: "radio",
      },
      initialValue: "team",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "linkedin", title: "LinkedIn", type: "url" }),
    orderField,
    defineField({
      name: "showOnSite",
      title: "Show on the website",
      type: "boolean",
      description:
        "Only switch on when this person has agreed to be published.",
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "role.en", media: "photo.image" },
  },
});

export const partner = defineType({
  name: "partner",
  title: "Partner / network",
  type: "document",
  orderings,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "image",
      description: "Only upload logos you have permission to display.",
    }),
    defineField({ name: "url", title: "Website", type: "url" }),
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      options: {
        list: [
          { title: "Network", value: "network" },
          { title: "Partner", value: "partner" },
          { title: "Supporter", value: "supporter" },
          { title: "Media", value: "media" },
        ],
        layout: "radio",
      },
      initialValue: "partner",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "localeText",
    }),
    orderField,
  ],
  preview: { select: { title: "name", subtitle: "type", media: "logo" } },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  orderings,
  fields: [
    defineField({
      name: "question",
      title: "Question",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "answer",
      title: "Answer",
      type: "localeRichText",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Shown on",
      type: "string",
      options: {
        list: [
          { title: "About", value: "about" },
          { title: "Get involved", value: "get-involved" },
          { title: "Events", value: "events" },
        ],
        layout: "radio",
      },
      validation: (rule) => rule.required(),
    }),
    orderField,
  ],
  preview: { select: { title: "question.en", subtitle: "category" } },
});

export const galleryItem = defineType({
  name: "galleryItem",
  title: "Gallery photo",
  type: "document",
  fields: [
    defineField({
      name: "image",
      title: "Photo",
      type: "imageWithAlt",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "caption", title: "Caption", type: "localeString" }),
    defineField({ name: "date", title: "Date", type: "date" }),
    programRef(),
  ],
  preview: {
    select: { title: "caption.en", subtitle: "date", media: "image.image" },
  },
});

export const report = defineType({
  name: "report",
  title: "Report / document",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "year",
      title: "Year",
      type: "number",
      validation: (rule) => rule.required().integer().min(2025),
    }),
    defineField({
      name: "file",
      title: "PDF file",
      type: "file",
      options: { accept: "application/pdf" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "localeText",
    }),
  ],
  preview: { select: { title: "title.en", subtitle: "year" } },
});

export const legalPage = defineType({
  name: "legalPage",
  title: "Legal page",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "localeString",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Page",
      type: "slug",
      options: { source: "title.en", maxLength: 96 },
      description: "Must be “privacy” or “safeguarding”.",
      validation: (rule) =>
        rule
          .required()
          .custom((value) =>
            ["privacy", "safeguarding"].includes(value?.current ?? "")
              ? true
              : "Use “privacy” or “safeguarding”.",
          ),
    }),
    defineField({
      name: "body",
      title: "Text",
      type: "localeRichText",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "lastUpdated", title: "Last updated", type: "date" }),
  ],
  preview: { select: { title: "title.en", subtitle: "slug.current" } },
});
