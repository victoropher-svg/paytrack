"use client";

import { useState } from "react";
import { compactNaira, monthName } from "@/lib/format";
import type { Month } from "@/lib/money/types";
import { Panel, pillClass, pillGroupClass } from "./panel";

/** The next round number above the tallest bar: 1, 2 or 5 and some zeros. */
function scaleFor(months: Month[]) {
  const tallest = Math.max(1000_00, ...months.flatMap(({ income, spending }) => [income, spending]));
  const power = 10 ** Math.floor(Math.log10(tallest));
  return [1, 2, 5, 10].map((step) => step * power).find((top) => top >= tallest)!;
}

export function CashFlow({ months }: { months: Month[] }) {
  const [period, setPeriod] = useState(6);
  const [selectedId, setSelectedId] = useState(months.at(-1)!.id);

  const shown = months.slice(-period);
  const selected = shown.find(({ id }) => id === selectedId) ?? shown.at(-1)!;
  const net = selected.income - selected.spending;
  const top = scaleFor(shown);
  const compact = (kobo: number) => compactNaira(kobo / 100);

  return (
    <Panel
      id="cash-flow"
      title="Cash flow"
      aside={
        <div role="group" aria-label="Period" className={pillGroupClass}>
          {[6, 12].map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={count === period}
              onClick={() => setPeriod(count)}
              className={pillClass}
            >
              {count} months
            </button>
          ))}
        </div>
      }
    >
      <p aria-live="polite" className="text-sm text-mute tabular-nums">
        <strong className="font-semibold text-ink">{monthName(selected.id)}</strong> · In {compact(selected.income)} ·
        Out {compact(selected.spending)} ·{" "}
        <span className={`font-semibold ${net < 0 ? "text-down" : "text-up"}`}>
          Net {net < 0 ? "−" : "+"}
          {compact(Math.abs(net))}
        </span>
      </p>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-mute">
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-ink" /> Income
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-[3px] bg-bar" /> Spending
        </li>
      </ul>

      <div className="mt-4 flex gap-3">
        <div
          aria-hidden="true"
          className="flex h-[188px] flex-col justify-between text-right text-[11px] text-mute tabular-nums"
        >
          <span>{compact(top)}</span>
          <span>{compact(top / 2)}</span>
          <span>0</span>
        </div>
        <div className="flex min-w-0 flex-1 gap-1">
          {shown.map((month) => (
            <button
              key={month.id}
              type="button"
              aria-pressed={month === selected}
              aria-label={`${monthName(month.id).slice(0, 3)} ${month.id.slice(0, 4)}: in ${compact(month.income)}, out ${compact(month.spending)}`}
              onClick={() => setSelectedId(month.id)}
              className="group min-w-0 flex-1 text-xs text-mute aria-pressed:font-bold aria-pressed:text-ink"
            >
              <span className="flex h-[188px] items-end justify-center gap-[3px] rounded-t-[14px] border-b border-ink/10 transition-colors group-hover:bg-ink/4 group-aria-pressed:bg-ink/7">
                <span
                  className="grow-up w-[34%] max-w-4 rounded-t-md bg-ink"
                  style={{ height: `${(month.income / top) * 100}%` }}
                />
                <span
                  className="grow-up w-[34%] max-w-4 rounded-t-md bg-bar"
                  style={{ height: `${(month.spending / top) * 100}%` }}
                />
              </span>
              <span className="mt-2 block">{monthName(month.id).slice(0, period === 12 ? 1 : 3)}</span>
            </button>
          ))}
        </div>
      </div>
    </Panel>
  );
}
