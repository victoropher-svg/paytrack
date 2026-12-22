import type { MarqueeSection } from "@/lib/content/types";

/**
 * Decorative, so the words live in CSS content: nothing to select, search or read aloud.
 * The phrases run twice, and the strip loops at the halfway point.
 */
export function Marquee({ phrases }: MarqueeSection) {
  return (
    <div aria-hidden="true" className="mt-25 overflow-hidden">
      <div data-drift-x="-6">
        <div className="flex w-max animate-[marquee_45s_linear_infinite] text-[clamp(64px,10vw,150px)] leading-[1.1] font-bold tracking-[-0.05em] whitespace-nowrap">
          {[...phrases, ...phrases].map((phrase, index) => (
            <span
              key={index}
              data-phrase={phrase}
              className={`pr-14 before:content-[attr(data-phrase)] ${(index % phrases.length) % 2 ? "before:brand-text" : "text-line"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
