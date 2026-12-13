import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * Localized field objects (SPEC §9.1). English is required; Kiswahili is optional and
 * the website falls back to English when it is empty.
 */
const swHint = "Optional — the site shows English when this is empty.";

export const localeString = defineType({
  name: "localeString",
  title: "Localized text (one line)",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({
      name: "en",
      title: "English",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "sw",
      title: "Kiswahili",
      type: "string",
      description: swHint,
    }),
  ],
});

export const localeText = defineType({
  name: "localeText",
  title: "Localized text",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({
      name: "en",
      title: "English",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "sw",
      title: "Kiswahili",
      type: "text",
      rows: 3,
      description: swHint,
    }),
  ],
});

export const localeRichText = defineType({
  name: "localeRichText",
  title: "Localized rich text",
  type: "object",
  fields: [
    defineField({
      name: "en",
      title: "English",
      type: "richText",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "sw",
      title: "Kiswahili",
      type: "richText",
      description: swHint,
    }),
  ],
});

/** Portable Text used for articles, pages and recaps (SPEC §8.7). */
export const richText = defineType({
  name: "richText",
  title: "Rich text",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        { title: "Heading", value: "h2" },
        { title: "Sub-heading", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bulleted", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
        ],
        annotations: [
          {
            name: "link",
            title: "Link",
            type: "object",
            fields: [
              defineField({
                name: "href",
                title: "URL",
                type: "url",
                validation: (rule) =>
                  rule.required().uri({
                    allowRelative: true,
                    scheme: ["http", "https", "mailto", "tel"],
                  }),
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({ type: "imageWithAlt", title: "Image" }),
    defineArrayMember({
      name: "embed",
      title: "YouTube / Instagram link card",
      type: "object",
      fields: [
        defineField({
          name: "url",
          title: "URL",
          type: "url",
          description:
            "Shown as a link card (no third-party scripts are loaded).",
          validation: (rule) => rule.required().uri({ scheme: ["https"] }),
        }),
        defineField({ name: "caption", title: "Caption", type: "string" }),
      ],
      preview: { select: { title: "url", subtitle: "caption" } },
    }),
  ],
});
