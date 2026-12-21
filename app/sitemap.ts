import type { MetadataRoute } from "next";
import { getLandingPageSlugs, getPosts } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, posts] = await Promise.all([getLandingPageSlugs(), getPosts()]);
  return [
    ...["", "/concept", "/blog", ...slugs.map((slug) => `/${slug}`)].map((path) => ({ url: `${siteUrl}${path}` })),
    ...posts.map((post) => ({ url: `${siteUrl}/blog/${post.slug}`, lastModified: post.publishedAt })),
  ];
}
