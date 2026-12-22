"use client";

import { useState } from "react";
import { transactions } from "@/lib/dashboard-sample";
import { Choice, Panel } from "./panel";

type Filter = "all" | "in" | "out";

const amountColor = { in: "text-up", out: "text-ink", move: "text-mute" };

export function Activity() {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = transactions.filter(({ kind }) => filter === "all" || kind === filter);

  return (
    <Panel
      id="activity"
      title="Recent activity"
      aside={
        <Choice<Filter>
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "All" },
            { value: "in", label: "Money in" },
            { value: "out", label: "Money out" },
          ]}
        />
      }
    >
      <ul>
        {shown.map(({ kind, name, category, account, date, amount }) => (
          <li
            key={name}
            className="grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-ink/5 py-3 last:border-0 min-[701px]:grid-cols-[40px_minmax(0,2fr)_minmax(0,1.3fr)_60px_minmax(0,1fr)]"
          >
            <span
              aria-hidden="true"
              className={`grid size-10 place-items-center rounded-full font-bold ${kind === "in" ? "bg-up/14 text-up" : "bg-ink/7"}`}
            >
              {kind === "move" ? "⇄" : name[0]}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-medium">{name}</span>
              <span className="block truncate text-[13px] text-mute">
                {category}
                <span className="min-[701px]:hidden"> · {date}</span>
              </span>
            </span>
            <span className="hidden text-sm text-ink-2 min-[701px]:block">{account}</span>
            <span className="hidden text-sm text-mute min-[701px]:block">{date}</span>
            <span className={`text-right text-[15px] font-semibold tabular-nums ${amountColor[kind]}`}>{amount}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
