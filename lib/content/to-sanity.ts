import type { SanityDocumentStub } from "next-sanity";
import type { ContentImage, LandingPage, Post } from "./types";

/**
 * The reverse of the GROQ projections: bundled content → Sanity documents.
 * `uploadImage` returns the asset ID for a local image path.
 */
type UploadImage = (src: string) => Promise<string>;

async function image(value: ContentImage | null | undefined, uploadImage: UploadImage) {
  if (!value) return undefined;
  const { x, y } = value.hotspot ?? { x: 0.5, y: 0.5 };
  return {
    _type: "contentImage",
    alt: value.alt,
    asset: { _type: "reference", _ref: await uploadImage(value.src) },
    hotspot: { _type: "sanity.imageHotspot", x, y, width: 0.4, height: 0.4 },
  };
}

type WithImage = { image?: ContentImage | null };
const withImage = async <T extends WithImage>(item: T, uploadImage: UploadImage) => ({
  ...item,
  image: await image(item.image, uploadImage),
});

export async function landingPageToSanity(page: LandingPage, uploadImage: UploadImage): Promise<SanityDocumentStub> {
  const sections = await Promise.all(
    page.sections.map(async (section) => {
      switch (section._type) {
        case "hero":
        case "steps":
          return withImage(section, uploadImage);
        case "audience":
          return { ...section, people: await Promise.all(section.people.map((p) => withImage(p, uploadImage))) };
        case "featureCards":
          return { ...section, cards: await Promise.all(section.cards.map((c) => withImage(c, uploadImage))) };
        default:
          return section;
      }
    }),
  );
  return {
    _id: `landingPage-${page.slug}`,
    _type: "landingPage",
    title: page.title,
    slug: { _type: "slug", current: page.slug },
    description: page.description,
    sections,
  };
}

export async function postToSanity(post: Post, uploadImage: UploadImage): Promise<SanityDocumentStub> {
  return {
    ...post,
    _id: `post-${post.slug}`,
    _type: "post",
    slug: { _type: "slug", current: post.slug },
    image: await image(post.image, uploadImage),
  };
}
