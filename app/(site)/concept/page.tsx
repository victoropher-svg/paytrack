import type { Metadata } from "next";
import { TransitionLink } from "@/components/transitions/transition-link";

export const metadata: Metadata = {
  title: "About this concept",
  description: "PayTrack is a concept project. There is no product to sign up for.",
};

const parts = [
  ["Next.js and TypeScript", "App Router, server components and cached content."],
  ["GSAP ScrollTrigger", "The pinned “safe to spend” story."],
  ["Three.js", "The mark you can spin, with a still picture as the fallback."],
  ["Framer Motion", "The curtain you just saw between pages."],
  ["Sanity", "Every landing page and blog post, built from reusable sections."],
];

export default function ConceptPage() {
  return (
    <div className="wrap max-w-[900px] pt-20">
      <p className="eyebrow">Concept project</p>
      <h1 className="display mt-4 text-[clamp(38px,5.4vw,72px)]">There&apos;s nothing to sign up for.</h1>
      <p className="mt-6 max-w-[620px] text-lg leading-[1.6] text-ink-2">
        PayTrack isn&apos;t a real product. It&apos;s a fictional startup, designed and built to show how a marketing
        site can explain a money app through motion. No account, no waiting list, and nothing here collects your
        details.
      </p>
      <h2 className="mt-14 text-2xl font-bold tracking-[-0.03em]">What it&apos;s made with</h2>
      <dl className="mt-5 border-t border-line">
        {parts.map(([name, use]) => (
          <div key={name} className="grid gap-1 border-b border-line py-4 min-[601px]:grid-cols-[240px_1fr]">
            <dt className="font-semibold">{name}</dt>
            <dd className="text-ink-2">{use}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10 flex flex-wrap gap-3">
        <TransitionLink
          href="/"
          className="press brand-fill flex h-13 items-center rounded-[14px] px-6 font-bold text-white"
        >
          Back to the site
        </TransitionLink>
        <a
          href="https://github.com/victoropher-svg/paytrack"
          className="press flex h-13 items-center rounded-[14px] border border-line px-6 font-semibold"
        >
          Read the code
        </a>
      </div>
    </div>
  );
}
