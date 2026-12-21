import { TransitionLink } from "@/components/transitions/transition-link";

export default function NotFound() {
  return (
    <div className="wrap py-30 text-center">
      <p className="text-[clamp(90px,18vw,220px)] leading-none font-bold tracking-[-0.06em]">
        <span className="brand-text">₦404</span>
      </p>
      <h1 className="display mt-4 text-[clamp(30px,4vw,48px)]">This page isn&apos;t in the books.</h1>
      <p className="mt-4 text-lg text-ink-2">The address may be wrong, or the page was taken down.</p>
      <TransitionLink
        href="/"
        className="press brand-fill mt-8 inline-flex h-13 items-center rounded-[14px] px-6 font-bold text-white"
      >
        Go to the home page
      </TransitionLink>
    </div>
  );
}
