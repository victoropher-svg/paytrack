import { AnimatedDetails } from "@/components/ui/animated-details";
import type { FaqSection } from "@/lib/content/types";

export function Faq({ _key, anchor, heading, items }: FaqSection) {
  return (
    <section id={anchor ?? undefined} className="wrap max-w-[900px] pt-30">
      <h2 data-reveal className="display text-center text-[clamp(36px,4.6vw,60px)]">
        {heading}
      </h2>
      <div data-reveal className="mt-10 border-t border-line">
        {items.map((item, index) => (
          <AnimatedDetails
            key={item._key}
            group={`faq-${_key}`}
            isOpen={index === 0}
            className="border-b border-line"
            summary={item.question}
            summaryClassName="justify-between gap-5 py-6 text-[clamp(17px,1.6vw,20px)] font-semibold"
            markerClassName="size-9 bg-chip text-xl text-brand"
            contentClassName="pr-14 pb-6 text-base leading-[1.6] text-ink-2"
          >
            {item.answer}
          </AnimatedDetails>
        ))}
      </div>
    </section>
  );
}
