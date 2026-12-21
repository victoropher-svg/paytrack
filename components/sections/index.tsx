import type { ComponentType } from "react";
import type { Section } from "@/lib/content/types";
import { Audience } from "./audience";
import { Cta } from "./cta";
import { Faq } from "./faq";
import { FeatureCards } from "./feature-cards";
import { Hero } from "./hero";
import { Marquee } from "./marquee";
import { ObjectIntro } from "./object-intro";
import { ScrollStory } from "./scroll-story";
import { Security } from "./security";
import { Steps } from "./steps";
import { TrustStrip } from "./trust-strip";

/** One component per section type. A type without an entry here is a compile error. */
const sectionComponents: { [T in Section["_type"]]: ComponentType<Extract<Section, { _type: T }>> } = {
  hero: Hero,
  trustStrip: TrustStrip,
  objectIntro: ObjectIntro,
  scrollStory: ScrollStory,
  featureCards: FeatureCards,
  steps: Steps,
  audience: Audience,
  security: Security,
  faq: Faq,
  cta: Cta,
  marquee: Marquee,
};

export function Sections({ sections }: { sections: Section[] }) {
  return sections.map((section) => {
    // TypeScript can't link the key to the props across a union, hence the cast.
    const Component = sectionComponents[section._type] as ComponentType<Section> | undefined;
    // Undefined when the Studio is deployed with a section this build doesn't have yet.
    return Component ? <Component key={section._key} {...section} /> : null;
  });
}
