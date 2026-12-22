"use client";

import { useState } from "react";
import { naira } from "@/lib/format";

/** Adds up to the bills in the home page's scroll story. */
const bills = [
  { name: "DStv", amount: 15000, day: 12 },
  { name: "Internet", amount: 18000, day: 14 },
  { name: "Generator fuel", amount: 25000, day: 18 },
  { name: "Electricity", amount: 20000, day: 20 },
];

/** Like the app: paying a bill moves it to next month, past the date the money has to last to. */
export function BillsVisual() {
  const [paid, setPaid] = useState<string[]>([]);
  const left = bills.filter(({ name }) => !paid.includes(name)).reduce((total, { amount }) => total + amount, 0);
  const toggle = (name: string) =>
    setPaid((names) => (names.includes(name) ? names.filter((other) => other !== name) : [...names, name]));

  return (
    <div className="floating rounded-[26px] p-[clamp(18px,2vw,26px)]">
      <p aria-live="polite" className="flex items-baseline justify-between gap-3">
        <span className="text-sm text-mute">Bills until 22 Dec</span>
        <strong className="text-2xl tracking-[-0.04em] tabular-nums">{naira(left)}</strong>
      </p>
      <ul className="mt-3 text-[15px]">
        {bills.map(({ name, amount, day }) => {
          const isPaid = paid.includes(name);
          return (
            <li key={name} className="flex items-center gap-3 border-t border-line py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{name}</span>
                <span className="block text-[13px] text-mute tabular-nums">
                  {naira(amount)} · {isPaid ? `next ${day} Jan` : `due ${day} Dec`}
                </span>
              </span>
              <button
                type="button"
                data-paid={isPaid || undefined}
                onClick={() => toggle(name)}
                className="press h-11 rounded-full border border-line px-4 text-sm font-semibold data-paid:border-royal data-paid:bg-royal data-paid:text-white"
              >
                {isPaid ? "✓ Paid" : "Mark paid"}
                <span className="sr-only">: {name}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 rounded-2xl bg-surface p-4 text-sm">
        <p className="flex justify-between gap-3">
          <span className="font-semibold">Food budget</span>
          <span className="text-mute tabular-nums">₦63,000 of ₦75,000</span>
        </p>
        <div aria-hidden="true" className="mt-2.5 h-2 overflow-hidden rounded-full bg-chip">
          <span className="fill-in block h-full w-[84%] rounded-full bg-warn" />
        </div>
        <p className="mt-2 text-[13px] text-warn">₦12,000 left</p>
      </div>
    </div>
  );
}
