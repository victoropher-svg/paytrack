import { defineQuery } from "next-sanity";

const image = /* groq */ `{
  "src": asset->url,
  "alt": coalesce(alt, ""),
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height,
  "blur": asset->metadata.lqip,
  "hotspot": hotspot{x, y}
}`;

const postSummary = /* groq */ `
  title,
  "slug": slug.current,
  excerpt,
  category,
  publishedAt,
  "image": image${image}
`;

export const landingPageQuery = defineQuery(/* groq */ `
  *[_type == "landingPage" && slug.current == $slug][0]{
    title,
    "slug": slug.current,
    description,
    "sections": sections[]{
      ...,
      _type in ["hero", "steps"] => {"image": image${image}},
      _type == "audience" => {"people": people[]{..., "image": image${image}}},
      _type == "featureCards" => {"cards": cards[]{..., "image": image${image}}}
    }
  }
`);

export const landingPageSlugsQuery = defineQuery(/* groq */ `
  *[_type == "landingPage" && defined(slug.current)].slug.current
`);

export const postsQuery = defineQuery(/* groq */ `
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc){${postSummary}}
`);

export const postQuery = defineQuery(/* groq */ `
  *[_type == "post" && slug.current == $slug][0]{${postSummary}, body}
`);
