import type { FaqSection } from "@/lib/content/types";

/** Native <details>: works without script, and a shared `name` keeps one open at a time. */
export function Faq({ _key, anchor, heading, items }: FaqSection) {
  return (
    <section id={anchor ?? undefined} className="wrap max-w-[900px] pt-30">
      <h2 className="display text-center text-[clamp(36px,4.6vw,60px)]">{heading}</h2>
      <div className="mt-10 border-t border-line">
        {items.map((item, index) => (
          <details key={item._key} name={`faq-${_key}`} open={index === 0} className="group border-b border-line">
            <summary className="flex list-none items-center justify-between gap-5 py-6 text-[clamp(17px,1.6vw,20px)] font-semibold [&::-webkit-details-marker]:hidden">
              {item.question}
              <span
                aria-hidden="true"
                className="grid size-9 flex-none place-items-center rounded-full bg-chip text-xl text-brand transition-transform duration-300 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="pr-14 pb-6 text-base leading-[1.6] text-ink-2">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
