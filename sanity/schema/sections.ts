import { defineArrayMember, defineField, defineType } from "sanity";
import { anchorField, ctaFields, highlightField, nairaField, requiredString, requiredText } from "./fields";

const preview = (title: string, subtitle = "heading") => ({
  select: { subtitle },
  prepare: ({ subtitle: text }: { subtitle?: string }) => ({ title, subtitle: text }),
});

const hero = defineType({
  name: "hero",
  title: "Hero",
  type: "object",
  fields: [
    requiredString("heading", "Heading"),
    highlightField,
    requiredText("subheading", "Subheading"),
    defineField({
      name: "image",
      title: "Cut-out photo",
      type: "contentImage",
      description: "A person on a transparent background, cropped at the waist.",
      validation: (rule) => rule.required(),
    }),
    ...ctaFields,
    requiredString("statValue", "Stat"),
    requiredString("statLabel", "Stat label"),
    requiredString("panelHeading", "Panel heading"),
    requiredText("panelBody", "Panel text"),
  ],
  preview: preview("Hero"),
});

const trustStrip = defineType({
  name: "trustStrip",
  title: "Trust strip",
  type: "object",
  fields: [
    defineField({
      name: "items",
      type: "array",
      validation: (rule) => rule.required().min(2).max(4),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "icon",
              type: "string",
              options: {
                list: [
                  { title: "Currencies", value: "currencies" },
                  { title: "Lock", value: "lock" },
                  { title: "Signal", value: "offline" },
                  { title: "Shield", value: "shield" },
                ],
              },
              validation: (rule) => rule.required(),
            }),
            requiredString("title", "Title"),
            requiredString("body", "Text"),
          ],
        }),
      ],
    }),
  ],
  preview: preview("Trust strip", "items.0.title"),
});

const objectIntro = defineType({
  name: "objectIntro",
  title: "3D mark with heading",
  type: "object",
  fields: [
    anchorField,
    requiredString("heading", "Heading"),
    highlightField,
    defineField({
      name: "audiences",
      title: "Audience switch",
      type: "array",
      description: "Optional. Two or three tabs that change the line under the heading.",
      validation: (rule) => rule.max(3),
      of: [
        defineArrayMember({
          type: "object",
          fields: [requiredString("label", "Tab"), requiredText("line", "Line")],
        }),
      ],
    }),
  ],
  preview: preview("3D mark with heading"),
});

const scrollStory = defineType({
  name: "scrollStory",
  title: "Scroll story",
  type: "object",
  description: "Pins to the screen and subtracts each amount as the visitor scrolls. The page does the sums.",
  fields: [
    anchorField,
    requiredString("eyebrow", "Eyebrow"),
    requiredString("openingHeading", "Opening heading"),
    requiredText("openingBody", "Opening text"),
    requiredString("openingLabel", "Opening amount label"),
    nairaField("openingAmount", "Opening amount"),
    defineField({
      name: "deductions",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            requiredString("label", "Line on the receipt"),
            nairaField("amount", "Amount to subtract"),
            requiredString("heading", "Heading"),
            requiredText("body", "Text"),
          ],
          preview: { select: { title: "label", subtitle: "amount" } },
        }),
      ],
      validation: (rule) => [
        rule.required().min(1).max(4),
        rule.custom((deductions, context) => {
          const opening = (context.parent as { openingAmount?: number } | undefined)?.openingAmount ?? 0;
          const total = ((deductions ?? []) as { amount?: number }[]).reduce((sum, d) => sum + (d.amount ?? 0), 0);
          return total < opening ? true : "The deductions add up to more than the opening amount";
        }),
      ],
    }),
    requiredString("closingHeading", "Closing heading"),
    requiredText("closingBody", "Closing text"),
    requiredString("closingLabel", "Final amount label"),
  ],
  preview: preview("Scroll story", "closingHeading"),
});

const featureCards = defineType({
  name: "featureCards",
  title: "Feature cards",
  type: "object",
  fields: [
    anchorField,
    defineField({
      name: "cards",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            requiredString("eyebrow", "Eyebrow"),
            requiredString("heading", "Heading"),
            requiredText("body", "Text"),
            defineField({ name: "chips", type: "array", of: [defineArrayMember({ type: "string" })] }),
            defineField({
              name: "tone",
              title: "Background",
              type: "string",
              initialValue: "blue",
              options: { layout: "radio", list: ["blue", "violet", "sky", "slate", "brand"] },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "visual",
              title: "Product visual",
              type: "string",
              initialValue: "none",
              options: { list: ["none", "currencies", "accounts", "plans", "savings", "reminders", "invoices"] },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "image",
              title: "Photo beside the card",
              type: "contentImage",
              description: "Full-width cards only.",
              hidden: ({ parent }) => parent?.width === "half",
            }),
            defineField({
              name: "width",
              type: "string",
              initialValue: "full",
              description: "Two half cards in a row sit side by side.",
              options: { layout: "radio", list: ["full", "half"] },
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "heading", subtitle: "eyebrow", media: "image" } },
        }),
      ],
    }),
  ],
  preview: preview("Feature cards", "cards.0.heading"),
});

const steps = defineType({
  name: "steps",
  title: "Steps",
  type: "object",
  fields: [
    anchorField,
    requiredString("eyebrow", "Eyebrow"),
    requiredString("heading", "Heading"),
    requiredText("body", "Text"),
    ...ctaFields,
    defineField({ name: "image", type: "contentImage" }),
    defineField({
      name: "steps",
      type: "array",
      validation: (rule) => rule.required().min(2).max(4),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "visual",
              type: "string",
              options: { list: ["accounts", "entry", "total"] },
              validation: (rule) => rule.required(),
            }),
            requiredString("title", "Title"),
            requiredString("body", "Text"),
          ],
        }),
      ],
    }),
  ],
  preview: preview("Steps"),
});

const audience = defineType({
  name: "audience",
  title: "Who it's for",
  type: "object",
  fields: [
    anchorField,
    requiredString("heading", "Heading"),
    requiredText("intro", "Intro"),
    defineField({
      name: "people",
      type: "array",
      validation: (rule) => rule.required().min(2).max(4),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            requiredString("label", "Label"),
            requiredString("heading", "Heading"),
            requiredText("body", "Text"),
            defineField({ name: "image", type: "contentImage" }),
          ],
          preview: { select: { title: "heading", subtitle: "label", media: "image" } },
        }),
      ],
    }),
  ],
  preview: preview("Who it's for"),
});

const security = defineType({
  name: "security",
  title: "Security",
  type: "object",
  fields: [
    anchorField,
    requiredString("heading", "Heading"),
    requiredText("body", "Text"),
    defineField({
      name: "points",
      type: "array",
      validation: (rule) => rule.required().min(2).max(6),
      of: [
        defineArrayMember({
          type: "object",
          fields: [requiredString("title", "Title"), requiredString("body", "Text")],
        }),
      ],
    }),
  ],
  preview: preview("Security"),
});

const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "object",
  fields: [
    anchorField,
    requiredString("heading", "Heading"),
    defineField({
      name: "items",
      type: "array",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          fields: [requiredString("question", "Question"), requiredText("answer", "Answer")],
        }),
      ],
    }),
  ],
  preview: preview("FAQ"),
});

const cta = defineType({
  name: "cta",
  title: "Call to action",
  type: "object",
  fields: [
    anchorField,
    requiredString("heading", "Heading"),
    ...ctaFields,
    defineField({ name: "note", type: "string", description: "Optional small print under the button." }),
  ],
  preview: preview("Call to action"),
});

const marquee = defineType({
  name: "marquee",
  title: "Marquee",
  type: "object",
  fields: [
    defineField({
      name: "phrases",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.required().min(2).max(4),
    }),
  ],
  preview: preview("Marquee", "phrases.0"),
});

export const sectionTypes = [
  hero,
  trustStrip,
  objectIntro,
  scrollStory,
  featureCards,
  steps,
  audience,
  security,
  faq,
  cta,
  marquee,
];
