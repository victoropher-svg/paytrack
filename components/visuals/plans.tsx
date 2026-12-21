"use client";

import { useId, useState, type ReactNode } from "react";

const plans = [
  {
    id: "mmf",
    name: "Money market fund",
    meta: "From ₦5,000 · withdraw in 1–3 days",
    risk: "Low risk",
    steps: [
      ["Pick a fund manager", "Check it is registered on sec.gov.ng"],
      ["Open an account", "Your BVN and a valid ID"],
      ["Make your first transfer", "Start with ₦50,000 or less"],
      ["Set a monthly top-up", "PayTrack reminds you on payday"],
    ],
  },
  {
    id: "bills",
    name: "Treasury bills, 91 days",
    meta: "From ₦100,000 · locked until maturity",
    risk: "Low risk",
    steps: [
      ["Choose your bank or broker", "They bid at the CBN auction for you"],
      ["Place your order", "Before the auction date"],
      ["Fund the amount", "Interest is paid up front"],
      ["Note the maturity date", "PayTrack reminds you to roll over"],
    ],
  },
  {
    id: "index",
    name: "Stock index fund",
    meta: "From ₦10,000 · hold 3+ years",
    risk: "Medium risk",
    steps: [
      ["Pick a fund manager or broker", "Check it is registered on sec.gov.ng"],
      ["Complete KYC", "BVN, ID and a utility bill"],
      ["Buy your first units", "Any amount above the minimum"],
      ["Set a monthly amount", "Small and steady beats big and rare"],
    ],
  },
];

/** Fills a whole card: `children` is the card's copy, shown above the plan picker. */
export function PlansVisual({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState(plans[0]);
  const [done, setDone] = useState<number[]>([]);
  const [isTracked, setIsTracked] = useState(false);
  const groupName = useId();

  const choose = (next: (typeof plans)[number]) => {
    setPlan(next);
    setDone([]);
    setIsTracked(false);
  };
  const toggleStep = (step: number) =>
    setDone((steps) => (steps.includes(step) ? steps.filter((s) => s !== step) : [...steps, step]));

  return (
    <>
      <div className="flex-[1_1_min(380px,100%)]">
        {children}
        <fieldset className="mt-6 flex max-w-[520px] flex-col gap-2">
          <legend className="sr-only">Investment plan</legend>
          {plans.map((option) => (
            <label
              key={option.id}
              className="flex w-full items-center gap-3 rounded-[18px] border border-line bg-card px-4 py-3 has-checked:border-royal has-checked:bg-[color-mix(in_srgb,#2f54eb_9%,var(--card))] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#4a7bff]"
            >
              <input
                type="radio"
                name={groupName}
                checked={option.id === plan.id}
                onChange={() => choose(option)}
                className="sr-only"
              />
              <span className="flex-1">
                <span className="block font-bold">{option.name}</span>
                <span className="mt-0.5 block text-[13px] text-mute">{option.meta}</span>
              </span>
              <span className="rounded-full bg-chip px-2.5 py-1 text-xs font-bold whitespace-nowrap text-brand">
                {option.risk}
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className="floating flex flex-[1_1_min(400px,100%)] flex-col gap-4 rounded-[26px] p-[clamp(18px,2vw,26px)]">
        {isTracked ? (
          <Tracking name={plan.name} onBack={() => setIsTracked(false)} />
        ) : (
          <>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-lg font-bold tracking-[-0.03em]">How to start: {plan.name}</p>
              <p aria-live="polite" className="text-[13px] whitespace-nowrap text-mute tabular-nums">
                {done.length} of {plan.steps.length} done
              </p>
            </div>
            <ol className="flex flex-col gap-2">
              {plan.steps.map(([title, detail], index) => {
                const isDone = done.includes(index);
                return (
                  <li key={title}>
                    <button
                      type="button"
                      aria-pressed={isDone}
                      onClick={() => toggleStep(index)}
                      className="flex w-full items-start gap-3 rounded-2xl border border-line bg-surface px-3.5 py-2.5 text-left"
                    >
                      <span
                        className={`grid size-[26px] flex-none place-items-center rounded-full text-[13px] font-bold ${
                          isDone ? "bg-royal text-white" : "bg-chip text-brand"
                        }`}
                      >
                        {isDone ? "✓" : index + 1}
                      </span>
                      <span className="text-[15px] leading-[1.4]">
                        <b>{title}</b>
                        <span className="block text-[13px] text-mute">{detail}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <button
              type="button"
              onClick={() => setIsTracked(true)}
              className="press h-13.5 rounded-2xl bg-[linear-gradient(135deg,#1631b8,#2e54ee_60%,#3d6df0)] font-bold text-white shadow-[0_18px_36px_-18px_rgb(47_84_235/0.8)]"
            >
              I&apos;ve invested, track it
            </button>
          </>
        )}
        <p className="text-xs leading-[1.45] text-mute">
          Sample figures. PayTrack never holds or moves your money. Returns aren&apos;t guaranteed.
        </p>
      </div>
    </>
  );
}

function Tracking({ name, onBack }: { name: string; onBack: () => void }) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="brand-fill grid size-11 place-items-center rounded-[14px] text-xl text-white"
        >
          ✓
        </span>
        <div>
          <p className="text-lg font-bold tracking-[-0.03em]">Tracking {name}</p>
          <p className="text-sm text-mute">Started 17 Dec · ₦50,000</p>
        </div>
      </div>
      <svg viewBox="0 0 300 90" preserveAspectRatio="none" aria-hidden="true" className="h-[90px] w-full">
        <defs>
          <linearGradient id="growth" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#4A7BFF" stopOpacity=".35" />
            <stop offset="1" stopColor="#4A7BFF" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 80 L50 74 L100 66 L150 60 L200 46 L250 38 L300 24 L300 90 L0 90 Z" fill="url(#growth)" />
        <polyline
          points="0,80 50,74 100,66 150,60 200,46 250,38 300,24"
          fill="none"
          stroke="#4A7BFF"
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <dl className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-surface p-3.5">
          <dt className="text-xs text-mute">Next top-up</dt>
          <dd className="mt-1 font-bold">1 Jan · ₦20,000</dd>
        </div>
        <div className="rounded-2xl bg-surface p-3.5">
          <dt className="text-xs text-mute">Reminder</dt>
          <dd className="mt-1 font-bold">Monthly, on payday</dd>
        </div>
      </dl>
      <button type="button" onClick={onBack} className="h-11.5 rounded-[14px] border border-line text-sm font-semibold">
        Back to the steps
      </button>
    </div>
  );
}
