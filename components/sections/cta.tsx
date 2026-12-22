import { TransitionLink } from "@/components/transitions/transition-link";
import { Mark } from "@/components/ui/logo";
import type { CtaSection } from "@/lib/content/types";

export function Cta({ anchor, heading, ctaLabel, ctaHref, note }: CtaSection) {
  return (
    <section id={anchor ?? undefined} className="wrap pt-30">
      <div
        data-reveal="zoom"
        className="relative flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-[36px] bg-[linear-gradient(135deg,#0b1e73_0%,#1f45d6_55%,#4e86ff_100%)] p-[clamp(28px,6vw,80px)] text-white"
      >
        <div data-drift="-140" className="absolute -right-15 -bottom-40 opacity-16">
          <Mark size={420} coin="#fff" />
        </div>
        <h2 className="display relative max-w-[640px] text-[clamp(36px,5vw,68px)] leading-none">{heading}</h2>
        <div className="relative flex flex-col gap-3">
          <TransitionLink
            href={ctaHref}
            className="press group flex h-15 items-center justify-center gap-2.5 rounded-2xl bg-white px-7.5 text-lg font-bold text-navy"
          >
            {ctaLabel}
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
              →
            </span>
          </TransitionLink>
          {note && <p className="max-w-[260px] text-center text-sm">{note}</p>}
        </div>
      </div>
    </section>
  );
}
