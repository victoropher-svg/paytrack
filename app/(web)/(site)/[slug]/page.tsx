import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Sections } from "@/components/sections";
import { HOME_SLUG, getLandingPage, getLandingPageSlugs } from "@/lib/content";

/** Any landing page published in Sanity, at /its-slug. New ones need no deploy. */
export async function generateStaticParams() {
  const slugs = await getLandingPageSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const page = await getLandingPage((await params).slug);
  return page ? { title: { absolute: page.title }, description: page.description } : {};
}

export default async function LandingPage({ params }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const page = slug === HOME_SLUG ? null : await getLandingPage(slug);
  if (!page) notFound();
  return <Sections sections={page.sections} />;
}
