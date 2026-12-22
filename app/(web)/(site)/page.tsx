import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Sections } from "@/components/sections";
import { HOME_SLUG, getLandingPage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getLandingPage(HOME_SLUG);
  return { title: { absolute: page?.title ?? "PayTrack" }, description: page?.description };
}

export default async function HomePage() {
  const page = await getLandingPage(HOME_SLUG);
  if (!page) notFound();
  return <Sections sections={page.sections} />;
}
