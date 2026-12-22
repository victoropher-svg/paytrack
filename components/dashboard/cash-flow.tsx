"use client";

import { useState } from "react";
import { forecast, months } from "@/lib/dashboard-sample";
import { compactNaira } from "@/lib/format";
import { Choice, Panel } from "./panel";

/** The latest real month, counted from the end of the chart. */
const THIS_MONTH = forecast.length + 1;
const SCALE_MAX = 1_500_000;
const height = (amount: number) => `${(amount / SCALE_MAX) * 100}%`;

export function CashFlow() {
  const [period, setPeriod] = useState<"6" | "12">("6");
  // Counted from the end, so the same month stays selected when the period changes.
  const [fromEnd, setFromEnd] = useState(THIS_MONTH);

  const shown = [...months.slice(-Number(period)), ...forecast];
  const selected = shown.at(-fromEnd) ?? shown.at(-THIS_MONTH)!;
  const net = selected.income - selected.spending;

  return (
    <Panel
      id="cash-flow"
      title="Cash flow"
      aside={
        <Choice
          label="Period"
          value={period}
          onChange={setPeriod}
          options={[
            { value: "6", label: "6 months" },
            { value: "12", label: "12 months" },
          ]}
        />
      }
    >
      <p aria-live="polite" className="text-sm text-mute tabular-nums">
        <strong className="font-semibold text-ink">
          {selected.label}
          {selected.isForecast && " (forecast)"}
        </strong>{" "}
        · In {compactNaira(selected.income)} · Out {compactNaira(selected.spending)} ·{" "}
        <span className="font-semibold text-up">Net +{compactNaira(net)}</span>
      </p>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-mute">
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-ink" /> Income
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-bar" /> Spending
        </li>
        <li className="flex items-center gap-2">
          <span className="hatch size-2.5 rounded-[3px] text-bar" /> Forecast
        </li>
      </ul>

      <div className="mt-4 flex gap-3">
        <div
          aria-hidden="true"
          className="flex h-[188px] flex-col justify-between text-right text-[11px] text-mute tabular-nums"
        >
          <span>₦1.5m</span>
          <span>₦1m</span>
          <span>₦0.5m</span>
          <span>0</span>
        </div>
        <div className="flex min-w-0 flex-1 gap-1">
          {shown.map((month, index) => {
            const position = shown.length - index;
            const isSelected = month === selected;
            return (
              <button
                key={position}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${month.label}${month.isForecast ? " forecast" : ""}: in ${compactNaira(month.income)}, out ${compactNaira(month.spending)}`}
                onClick={() => setFromEnd(position)}
                className="group min-w-0 flex-1 text-xs text-mute aria-pressed:font-bold aria-pressed:text-ink"
              >
                <span className="flex h-[188px] items-end justify-center gap-[3px] rounded-t-[14px] border-b border-ink/10 transition-colors group-hover:bg-ink/4 group-aria-pressed:bg-ink/7">
                  <span
                    className={`w-[34%] max-w-4 rounded-t-md ${month.isForecast ? "hatch text-ink" : "bg-ink"}`}
                    style={{ height: height(month.income) }}
                  />
                  <span
                    className={`w-[34%] max-w-4 rounded-t-md ${month.isForecast ? "hatch text-bar" : "bg-bar"}`}
                    style={{ height: height(month.spending) }}
                  />
                </span>
                <span className="mt-2 block">{month.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Panel>
  );
}
