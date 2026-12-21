import type { PortableTextBlock } from "@portabletext/react";

/**
 * The shape every page is rendered from. GROQ queries in `queries.ts` project
 * Sanity documents into these types, and the bundled fallback content is
 * written in them directly, so components never know which source they got.
 */

export type ContentImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  blur?: string | null;
  hotspot?: { x: number; y: number } | null;
};

type SectionBase<T extends string> = { _type: T; _key: string; anchor?: string | null };

export type Tone = "blue" | "violet" | "sky" | "slate" | "brand";

export type CardVisual = "none" | "currencies" | "accounts" | "plans" | "savings" | "reminders" | "invoices";

export type HeroSection = SectionBase<"hero"> & {
  heading: string;
  highlight?: string | null;
  subheading: string;
  image?: ContentImage | null;
  ctaLabel: string;
  ctaHref: string;
  statValue: string;
  statLabel: string;
  panelHeading: string;
  panelBody: string;
};

export type TrustIcon = "currencies" | "lock" | "offline" | "shield";

export type TrustStripSection = SectionBase<"trustStrip"> & {
  items: { _key: string; icon: TrustIcon; title: string; body: string }[];
};

export type ObjectIntroSection = SectionBase<"objectIntro"> & {
  heading: string;
  highlight?: string | null;
  audiences?: { _key: string; label: string; line: string }[] | null;
};

export type ScrollStorySection = SectionBase<"scrollStory"> & {
  eyebrow: string;
  openingHeading: string;
  openingBody: string;
  openingLabel: string;
  openingAmount: number;
  deductions: { _key: string; label: string; amount: number; heading: string; body: string }[];
  closingHeading: string;
  closingBody: string;
  closingLabel: string;
};

export type FeatureCard = {
  _key: string;
  eyebrow: string;
  heading: string;
  body: string;
  chips?: string[] | null;
  tone: Tone;
  visual: CardVisual;
  image?: ContentImage | null;
  width: "full" | "half";
};

export type FeatureCardsSection = SectionBase<"featureCards"> & { cards: FeatureCard[] };

export type StepsSection = SectionBase<"steps"> & {
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  image?: ContentImage | null;
  steps: { _key: string; visual: "accounts" | "entry" | "total"; title: string; body: string }[];
};

export type AudienceSection = SectionBase<"audience"> & {
  heading: string;
  intro: string;
  people: { _key: string; label: string; heading: string; body: string; image?: ContentImage | null }[];
};

export type SecuritySection = SectionBase<"security"> & {
  heading: string;
  body: string;
  points: { _key: string; title: string; body: string }[];
};

export type FaqSection = SectionBase<"faq"> & {
  heading: string;
  items: { _key: string; question: string; answer: string }[];
};

export type CtaSection = SectionBase<"cta"> & {
  heading: string;
  ctaLabel: string;
  ctaHref: string;
  note?: string | null;
};

export type MarqueeSection = SectionBase<"marquee"> & { phrases: string[] };

export type Section =
  | HeroSection
  | TrustStripSection
  | ObjectIntroSection
  | ScrollStorySection
  | FeatureCardsSection
  | StepsSection
  | AudienceSection
  | SecuritySection
  | FaqSection
  | CtaSection
  | MarqueeSection;

export type LandingPage = {
  title: string;
  slug: string;
  description: string;
  sections: Section[];
};

export type PostSummary = {
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  image?: ContentImage | null;
};

export type Post = PostSummary & { body: PortableTextBlock[] };
