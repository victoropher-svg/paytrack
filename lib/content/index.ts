import "server-only";
import { createClient, type QueryParams } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";
import { fallbackPages } from "./fallback/pages";
import { fallbackPosts } from "./fallback/posts";
import { landingPageQuery, landingPageSlugsQuery, postQuery, postsQuery } from "./queries";
import type { LandingPage, Post, PostSummary } from "./types";

export const HOME_SLUG = "home";

/** Pages refresh within a minute on their own, or at once when the Sanity webhook hits /api/revalidate. */
const REVALIDATE_SECONDS = 60;

// `useCdn: false` because Next.js is the cache. Reading through Sanity's CDN as
// well could store a stale copy right after a webhook clears ours.
const client = isSanityConfigured
  ? createClient({ projectId, dataset, apiVersion, useCdn: false, perspective: "published" })
  : null;

/** Each result is tagged with its document type, which is what the webhook clears. */
function query<T>(type: "landingPage" | "post", groq: string, params: QueryParams = {}): Promise<T> {
  if (!client) throw new Error("Sanity is not configured");
  return client.fetch<T>(groq, params, { next: { revalidate: REVALIDATE_SECONDS, tags: [type] } });
}

export async function getLandingPage(slug: string): Promise<LandingPage | null> {
  const bundled = fallbackPages.find((page) => page.slug === slug) ?? null;
  if (!isSanityConfigured) return bundled;

  const page = await query<LandingPage | null>("landingPage", landingPageQuery, { slug });
  // A newly connected project has no home document yet. Keep the front door open.
  return page ?? (slug === HOME_SLUG ? bundled : null);
}

export async function getLandingPageSlugs(): Promise<string[]> {
  const slugs = isSanityConfigured
    ? await query<string[]>("landingPage", landingPageSlugsQuery)
    : fallbackPages.map((page) => page.slug);
  return slugs.filter((slug) => slug !== HOME_SLUG);
}

export async function getPosts(): Promise<PostSummary[]> {
  return isSanityConfigured ? query<PostSummary[]>("post", postsQuery) : fallbackPosts;
}

export async function getPost(slug: string): Promise<Post | null> {
  if (isSanityConfigured) return query<Post | null>("post", postQuery, { slug });
  return fallbackPosts.find((post) => post.slug === slug) ?? null;
}
