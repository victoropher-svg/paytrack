"use client";

import Form from "next/form";
import { useState } from "react";
import { ArrowIcon } from "@/components/ui/icons";
import { incomeKinds, type IncomeKind } from "@/lib/income";

/** An ordinary form that carries the answer to the sign-up page, so it works without JavaScript. */
export function WelcomeForm() {
  const [chosen, setChosen] = useState<IncomeKind>("client");
  return (
    <Form action="/signup" className="enter mt-4.5 [--enter-delay:160ms]">
      <fieldset className="grid gap-2">
        <legend className="eyebrow mb-2.5 text-mute">How does money reach you?</legend>
        {incomeKinds.map(({ value, label, detail }) => (
          <label
            key={value}
            className="group flex min-h-14.5 items-center gap-3.5 rounded-[18px] border border-line bg-card px-4 py-2 transition-colors has-checked:border-royal has-checked:bg-[color-mix(in_srgb,var(--color-royal)_10%,var(--card))] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#4a7bff]"
          >
            <input
              type="radio"
              name="as"
              value={value}
              defaultChecked={value === "client"}
              onChange={() => setChosen(value)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className="size-5.5 flex-none rounded-full border-2 border-field transition-all group-has-checked:border-6 group-has-checked:border-royal group-has-checked:bg-white"
            />
            <span>
              <span className="block font-semibold">{label}</span>
              <span className="block text-[13px] text-mute">{detail}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <button
        type="submit"
        className="press brand-fill group mt-5 flex h-15 w-full items-center justify-between rounded-[18px] pr-1.5 pl-6 font-bold text-white shadow-[0_18px_36px_-18px_rgb(47_84_235/0.8)]"
      >
        Continue as {incomeKinds.find((kind) => kind.value === chosen)!.as}
        <span className="grid size-12 place-items-center rounded-[14px] bg-white text-navy transition-transform group-hover:translate-x-0.5">
          <ArrowIcon size={18} />
        </span>
      </button>
    </Form>
  );
}
