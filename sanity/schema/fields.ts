import { defineField } from "sanity";

/** Small builders for fields that repeat across sections. */

export const requiredString = (name: string, title: string, description?: string) =>
  defineField({ name, title, type: "string", description, validation: (rule) => rule.required() });

export const requiredText = (name: string, title: string) =>
  defineField({ name, title, type: "text", rows: 3, validation: (rule) => rule.required() });

export const anchorField = defineField({
  name: "anchor",
  title: "Anchor",
  type: "string",
  description: "Optional. Lets links jump here: “faq” becomes /page#faq.",
  validation: (rule) => rule.regex(/^[a-z][a-z0-9-]*$/, { name: "lowercase letters, numbers and dashes" }),
});

export const highlightField = defineField({
  name: "highlight",
  title: "Highlighted words",
  type: "string",
  description: "Optional. Part of the heading, copied exactly, to show in the brand gradient.",
  validation: (rule) =>
    rule.custom((highlight, context) => {
      const heading = (context.parent as { heading?: string } | undefined)?.heading ?? "";
      return !highlight || heading.includes(highlight) ? true : "These words aren't in the heading";
    }),
});

export const ctaFields = [
  requiredString("ctaLabel", "Button label"),
  defineField({
    name: "ctaHref",
    title: "Button link",
    type: "string",
    description: "A path on this site (/concept), an anchor (#faq) or a full https:// address.",
    validation: (rule) =>
      rule.required().regex(/^(\/(?!\/)|#|https:\/\/)/, { name: "a path, an anchor or an https link" }),
  }),
];

/** Money in whole naira. The page formats it and does the arithmetic. */
export const nairaField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "number",
    description: "Whole naira, no commas.",
    validation: (rule) => rule.required().integer().positive(),
  });
