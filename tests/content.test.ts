import { evaluate, parse } from "groq-js";
import { describe, expect, it } from "vitest";
import { fallbackPages } from "@/lib/content/fallback/pages";
import { fallbackPosts } from "@/lib/content/fallback/posts";
import { landingPageQuery, landingPageSlugsQuery, postQuery, postsQuery } from "@/lib/content/queries";
import { landingPageToSanity, postToSanity } from "@/lib/content/to-sanity";
import type { ContentImage, LandingPage, Post } from "@/lib/content/types";

/**
 * Runs the real GROQ queries against an in-memory dataset built from the seed
 * content. What comes out must match what the components are typed to receive.
 */
const images = new Map<string, ContentImage>();
const collect = (value: unknown): void => {
  if (!value || typeof value !== "object") return;
  if ("src" in value && "width" in value) images.set((value as ContentImage).src, value as ContentImage);
  Object.values(value).forEach(collect);
};
[fallbackPages, fallbackPosts].forEach(collect);

const assetId = (src: string) => `image-${src.replace(/\W+/g, "-")}`;

async function run<T>(query: string, params: Record<string, unknown> = {}): Promise<T> {
  const dataset = [
    ...(await Promise.all(fallbackPages.map((page) => landingPageToSanity(page, async (src) => assetId(src))))),
    ...(await Promise.all(fallbackPosts.map((post) => postToSanity(post, async (src) => assetId(src))))),
    ...[...images.values()].map(({ src, width, height }) => ({
      _id: assetId(src),
      _type: "sanity.imageAsset",
      url: src,
      metadata: { dimensions: { width, height }, lqip: "data:," },
    })),
  ];
  const result = await evaluate(parse(query, { params }), { dataset, params });
  // A JSON round trip drops undefined, exactly as the HTTP API would.
  return JSON.parse(JSON.stringify(await result.get())) as T;
}

/** Sanity returns null (and always a hotspot and blur) where bundled content leaves the key out. */
function normalise(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalise);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, entry]) => entry != null && key !== "blur" && key !== "hotspot")
      .map(([key, entry]) => [key, normalise(entry)]),
  );
}

describe("Sanity queries", () => {
  it.each(fallbackPages.map((page) => [page.slug, page]))(
    "returns the %s page in the shape components use",
    async (slug, page) => {
      const result = await run<LandingPage>(landingPageQuery, { slug });
      expect(normalise(result)).toEqual(normalise(page));
    },
  );

  it("returns null for an unknown page", async () => {
    expect(await run(landingPageQuery, { slug: "nope" })).toBeNull();
  });

  it("lists every page slug", async () => {
    expect((await run<string[]>(landingPageSlugsQuery)).sort()).toEqual(fallbackPages.map(({ slug }) => slug).sort());
  });

  it("lists posts newest first, without their bodies", async () => {
    const posts = await run<Post[]>(postsQuery);
    expect(posts.map(({ slug }) => slug)).toEqual(fallbackPosts.map(({ slug }) => slug));
    expect(posts[0]).not.toHaveProperty("body");
  });

  it("returns a post with its body", async () => {
    const [post] = fallbackPosts;
    expect(normalise(await run<Post>(postQuery, { slug: post.slug }))).toEqual(normalise(post));
  });
});
