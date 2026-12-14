import { defineArrayMember, defineField, defineType } from "sanity";
import { seoField } from "../shared";

const titleText = (
  name: string,
  title: string,
  extra: ReturnType<typeof defineField>[] = [],
) =>
  defineArrayMember({
    name,
    title,
    type: "object",
    fields: [
      ...extra,
      defineField({
        name: "title",
        title: "Title",
        type: "localeString",
        validation: (rule) => rule.required(),
      }),
      defineField({ name: "text", title: "Text", type: "localeText" }),
    ],
    preview: { select: { title: "title.en", subtitle: "text.en" } },
  });

const iconField = defineField({
  name: "icon",
  title: "Icon name",
  type: "string",
  description:
    "A lucide icon name, e.g. recycle, droplets, sprout (lucide.dev/icons).",
});

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "org", title: "Organization", default: true },
    { name: "contact", title: "Contact & social" },
    { name: "engage", title: "Volunteering & announcements" },
    { name: "brand", title: "Brand & SEO" },
  ],
  fields: [
    defineField({
      name: "orgName",
      title: "Organization name",
      type: "string",
      group: "org",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "shortName",
      title: "Short name",
      type: "string",
      group: "org",
    }),
    defineField({
      name: "tagline",
      title: "Tagline",
      type: "localeString",
      group: "org",
    }),
    defineField({
      name: "mission",
      title: "Mission",
      type: "localeText",
      group: "org",
    }),
    defineField({
      name: "vision",
      title: "Vision",
      type: "localeText",
      group: "org",
    }),
    defineField({
      name: "values",
      title: "Values",
      type: "array",
      group: "org",
      of: [titleText("value", "Value")],
    }),
    defineField({
      name: "objectives",
      title: "Objectives",
      description: "Shown as a numbered list on the About page, in this order.",
      type: "array",
      group: "org",
      of: [titleText("objective", "Objective")],
    }),
    defineField({
      name: "foundedDate",
      title: "Founded",
      type: "date",
      group: "org",
    }),
    defineField({
      name: "registrationNumber",
      title: "Registration number",
      type: "string",
      group: "org",
    }),
    defineField({
      name: "blueCommunity",
      title: "Blue Community",
      type: "object",
      group: "org",
      fields: [
        defineField({
          name: "designatedDate",
          title: "Designated on",
          type: "date",
        }),
        defineField({ name: "profileUrl", title: "Profile URL", type: "url" }),
        defineField({ name: "badge", title: "Badge / logo", type: "image" }),
      ],
    }),

    defineField({
      name: "email",
      title: "Email",
      type: "string",
      group: "contact",
      validation: (rule) => rule.email(),
    }),
    defineField({
      name: "phone",
      title: "Phone",
      type: "string",
      group: "contact",
    }),
    defineField({
      name: "whatsappNumber",
      title: "WhatsApp number",
      type: "string",
      group: "contact",
      description:
        "Digits only with country code and no “+”, e.g. 255712345678.",
      validation: (rule) =>
        rule.regex(/^255[67]\d{8}$/, { name: "Tanzanian number without +" }),
    }),
    defineField({
      name: "whatsappPrefillText",
      title: "WhatsApp pre-filled message",
      type: "localeString",
      group: "contact",
    }),
    defineField({
      name: "address",
      title: "Address / area",
      type: "localeText",
      group: "contact",
    }),
    defineField({
      name: "location",
      title: "Map location",
      type: "geopoint",
      group: "contact",
    }),
    defineField({
      name: "officeHours",
      title: "Office hours",
      type: "localeString",
      group: "contact",
    }),
    defineField({
      name: "socials",
      title: "Social media",
      type: "object",
      group: "contact",
      fields: [
        "instagram",
        "facebook",
        "x",
        "tiktok",
        "linkedin",
        "youtube",
      ].map((network) =>
        defineField({
          name: network,
          title:
            network === "x"
              ? "X"
              : network[0]!.toUpperCase() + network.slice(1),
          type: "url",
        }),
      ),
    }),

    defineField({
      name: "volunteerWhatsappGroupUrl",
      title: "Volunteer WhatsApp group link",
      type: "url",
      group: "engage",
      description: "Shown only after someone signs up as a volunteer.",
    }),
    defineField({
      name: "volunteerRoles",
      title: "Volunteer roles",
      type: "array",
      group: "engage",
      of: [titleText("role", "Role")],
    }),
    defineField({
      name: "announcementBar",
      title: "Announcement bar",
      type: "object",
      group: "engage",
      fields: [
        defineField({
          name: "enabled",
          title: "Show the bar",
          type: "boolean",
          initialValue: false,
        }),
        defineField({ name: "text", title: "Text", type: "localeString" }),
        defineField({ name: "link", title: "Link (optional)", type: "string" }),
      ],
    }),

    defineField({ name: "logo", title: "Logo", type: "image", group: "brand" }),
    defineField({
      name: "logoOnDark",
      title: "Logo for dark backgrounds",
      type: "image",
      group: "brand",
    }),
    defineField({
      ...seoField,
      name: "defaultSeo",
      title: "Default search & sharing (SEO)",
      group: "brand",
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const homePage = defineType({
  name: "homePage",
  title: "Home page",
  type: "document",
  fields: [
    defineField({ name: "hero", title: "Hero", type: "hero" }),
    defineField({
      name: "missionStatement",
      title: "Mission statement (one sentence)",
      type: "localeText",
    }),
    defineField({
      name: "pillars",
      title: "Three pillars",
      type: "array",
      of: [titleText("pillar", "Pillar", [iconField])],
      validation: (rule) => rule.max(3),
    }),
    defineField({
      name: "featuredProgramsHeading",
      title: "Programs section heading",
      type: "localeString",
    }),
    defineField({
      name: "blueCommunityBand",
      title: "Blue Community band",
      type: "object",
      fields: [
        defineField({ name: "title", title: "Title", type: "localeString" }),
        defineField({ name: "text", title: "Text", type: "localeText" }),
        defineField({ name: "image", title: "Image", type: "imageWithAlt" }),
      ],
    }),
    defineField({
      name: "founderQuote",
      title: "Founder's quote",
      type: "object",
      fields: [
        defineField({ name: "quote", title: "Quote", type: "localeText" }),
        defineField({
          name: "person",
          title: "Person",
          type: "reference",
          to: [{ type: "teamMember" }],
        }),
      ],
    }),
    defineField({
      name: "getInvolved",
      title: "Get involved cards (Volunteer, Join a Cleanup, Partner)",
      type: "array",
      of: [titleText("card", "Card")],
      validation: (rule) => rule.max(3),
    }),
    seoField,
  ],
  preview: { prepare: () => ({ title: "Home page" }) },
});

export const aboutPage = defineType({
  name: "aboutPage",
  title: "About page",
  type: "document",
  fields: [
    defineField({ name: "hero", title: "Hero", type: "hero" }),
    defineField({ name: "story", title: "Our story", type: "localeRichText" }),
    defineField({
      name: "milestones",
      title: "Milestones",
      type: "array",
      of: [
        titleText("milestone", "Milestone", [
          defineField({
            name: "date",
            title: "Date",
            type: "date",
            validation: (rule) => rule.required(),
          }),
        ]),
      ],
    }),
    defineField({
      name: "founderMessage",
      title: "Founder's message",
      type: "localeRichText",
    }),
    seoField,
  ],
  preview: { prepare: () => ({ title: "About page" }) },
});
