import type { ReactNode } from "react";
import { LockIcon, ShieldIcon, SignalIcon } from "@/components/ui/icons";
import type { TrustIcon, TrustStripSection } from "@/lib/content/types";

const icons: Record<TrustIcon, ReactNode> = {
  currencies: <span aria-hidden="true">₦$£</span>,
  lock: <LockIcon />,
  offline: <SignalIcon />,
  shield: <ShieldIcon />,
};

export function TrustStrip({ items }: TrustStripSection) {
  return (
    <section aria-label="At a glance" className="wrap pt-9">
      <ul
        data-reveal
        className="grid gap-px sm:grid-cols-2 lg:grid-cols-4 overflow-hidden rounded-[20px] border border-line bg-line"
      >
        {items.map((item) => (
          <li key={item._key} className="flex items-center gap-3.5 bg-page px-6 py-5.5 text-[15px] leading-[1.35]">
            <span className="grid size-11 flex-none place-items-center rounded-xl bg-chip font-bold text-brand">
              {icons[item.icon]}
            </span>
            <span>
              <strong className="block">{item.title}</strong>
              <span className="text-mute">{item.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
