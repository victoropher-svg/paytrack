import { ShieldIcon } from "@/components/ui/icons";
import type { SecuritySection } from "@/lib/content/types";

export function Security({ anchor, heading, body, points }: SecuritySection) {
  return (
    <section id={anchor ?? undefined} className="wrap pt-30">
      <div
        data-reveal
        className="flex flex-wrap gap-12 rounded-[36px] border border-line bg-surface p-[clamp(22px,5vw,64px)]"
      >
        <div className="flex-[1_1_min(360px,100%)]">
          <span className="grid size-14 place-items-center rounded-2xl bg-chip text-brand">
            <ShieldIcon size={26} />
          </span>
          <h2 className="display mt-5 text-[clamp(34px,4vw,54px)]">{heading}</h2>
          <p className="mt-4 max-w-[440px] text-[17px] leading-[1.55] text-ink-2">{body}</p>
        </div>
        <ul className="grid flex-[1_1_min(420px,100%)] gap-3 sm:grid-cols-2">
          {points.map((point) => (
            <li key={point._key} data-reveal className="rounded-[20px] border border-line bg-card p-5">
              <h3 className="text-[17px] font-bold">{point.title}</h3>
              <p className="mt-1.5 text-[15px] leading-normal text-mute">{point.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
