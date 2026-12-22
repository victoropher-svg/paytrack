import { defineArrayMember, defineField, defineType } from "sanity";
import { requiredString } from "./fields";
import { sectionTypes } from "./sections";

/** Paths the app itself owns. A landing page here would never be reachable. */
const RESERVED_SLUGS = ["api", "blog", "concept", "dashboard", "forgot-password", "login", "signup", "studio"];

export const landingPage = defineType({
  name: "landingPage",
  title: "Landing page",
  type: "document",
  fields: [
    requiredString("title", "Title", "Shown in the browser tab and search results."),
    defineField({
      name: "slug",
      type: "slug",
      description: "The page address. Use “home” for the front page.",
      options: { source: "title", maxLength: 60 },
      validation: (rule) =>
        rule.required().custom((slug) => {
          const value = slug?.current ?? "";
          if (RESERVED_SLUGS.includes(value)) return `/${value} is already used by the site`;
          return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) || "Use lowercase letters, numbers and single dashes";
        }),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 2,
      description: "One sentence for search results and link previews.",
      validation: (rule) => [rule.required(), rule.max(160).warning("Search results cut this off")],
    }),
    defineField({
      name: "sections",
      type: "array",
      of: sectionTypes.map(({ name }) => defineArrayMember({ type: name })),
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: { title: "title", slug: "slug.current" },
    prepare: ({ title, slug }) => ({ title, subtitle: slug === "home" ? "/" : `/${slug ?? ""}` }),
  },
});

export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  fields: [
    requiredString("title", "Title"),
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title", maxLength: 80 },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "excerpt", type: "text", rows: 2, validation: (rule) => rule.required().max(200) }),
    requiredString("category", "Category"),
    defineField({
      name: "publishedAt",
      title: "Published",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "image", type: "contentImage" }),
    defineField({
      name: "body",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Text", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Subheading", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
        }),
      ],
      validation: (rule) => rule.required(),
    }),
  ],
  orderings: [{ title: "Newest", name: "newest", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "category", media: "image" } },
});
