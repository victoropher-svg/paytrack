import { Photo } from "@/components/ui/photo";
import type { AudienceSection } from "@/lib/content/types";

export function Audience({ anchor, heading, intro, people }: AudienceSection) {
  return (
    <section id={anchor ?? undefined} className="wrap pt-30">
      <div data-reveal className="flex flex-wrap items-end justify-between gap-5">
        <h2 className="display max-w-[680px] text-[clamp(36px,4.6vw,64px)]">{heading}</h2>
        <p className="max-w-[380px] text-[17px] leading-[1.55] text-mute">{intro}</p>
      </div>
      <div className="mt-11 grid gap-3.5 md:grid-cols-3">
        {people.map((person) => (
          <div key={person._key} data-reveal>
            <article className="lift h-full overflow-hidden rounded-[28px] border border-line bg-surface">
              {person.image && (
                <div className="overflow-hidden">
                  <Photo
                    data-zoom=""
                    image={person.image}
                    sizes="(max-width: 660px) 100vw, (max-width: 1000px) 50vw, 430px"
                    className="aspect-4/3 w-full object-cover"
                  />
                </div>
              )}
              <div className="p-6">
                <p className="text-[13px] font-semibold text-brand">{person.label}</p>
                <h3 className="mt-2 text-2xl font-bold tracking-[-0.03em]">{person.heading}</h3>
                <p className="mt-2.5 text-[15px] leading-[1.55] text-ink-2">{person.body}</p>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
