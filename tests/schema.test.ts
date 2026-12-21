import { createSchema } from "sanity";
import { describe, expect, it } from "vitest";
import { fallbackPages } from "@/lib/content/fallback/pages";
import { fallbackPosts } from "@/lib/content/fallback/posts";
import { landingPageToSanity, postToSanity } from "@/lib/content/to-sanity";
import { schemaTypes } from "@/sanity/schema";

const schema = createSchema({ name: "default", types: schemaTypes });

type SchemaField = { name: string; type: SchemaType };
type SchemaType = { name: string; jsonType: string; fields?: SchemaField[]; of?: SchemaType[] };

/** Every key in a document that the Studio would flag as an unknown field. */
function unknownFields(value: unknown, type: SchemaType, path = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => {
      const member = type.of?.find(({ name }) => name === item?._type) ?? type.of?.[0];
      return member ? unknownFields(item, member, `${path}[${index}]`) : [];
    });
  }
  if (!value || typeof value !== "object" || type.jsonType !== "object" || type.name === "block") return [];
  return Object.entries(value).flatMap(([key, entry]) => {
    if (key.startsWith("_") || entry === undefined) return [];
    const field = type.fields?.find(({ name }) => name === key);
    return field ? unknownFields(entry, field.type, `${path}.${key}`) : [`${path}.${key}`];
  });
}

describe("Sanity schema", () => {
  it("has no definition problems", () => {
    const problems = (schema._validation ?? []).flatMap(({ problems }) => problems);
    expect(problems.filter(({ severity }) => severity === "error")).toEqual([]);
  });

  it("knows every field the seed content writes", async () => {
    const upload = async () => "image-abc-1x1-jpg";
    for (const page of fallbackPages) {
      const document = await landingPageToSanity(page, upload);
      expect(unknownFields(document, schema.get("landingPage") as unknown as SchemaType)).toEqual([]);
    }
    for (const post of fallbackPosts) {
      expect(unknownFields(await postToSanity(post, upload), schema.get("post") as unknown as SchemaType)).toEqual([]);
    }
  });
});
