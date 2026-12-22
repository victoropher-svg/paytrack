import Link from "next/link";
import { Mark } from "@/components/ui/logo";
import { money, monthName, shortDate } from "@/lib/format";
import { categoryLabel } from "@/lib/money/categories";
import { daysBetween } from "@/lib/money/dates";
import { duePayments, type safeToSpend } from "@/lib/money/safe-to-spend";
import type { Bill, Budget, Month } from "@/lib/money/types";
import { Meter, Panel } from "./panel";

const linkClass = "-my-2 inline-block py-2 text-sm font-semibold text-brand hover:underline";

export function Greeting({ greeting, name, children }: { greeting: string; name: string; children: React.ReactNode }) {
  return (
    <div className="relative flex min-w-0 flex-col justify-center gap-4 overflow-hidden rounded-[30px] border border-line bg-card p-6 min-[601px]:px-9 min-[601px]:py-8">
      <Mark
        size={230}
        ring="var(--ink)"
        coin="#3d6bff"
        className="absolute -right-10 -bottom-15 opacity-10 max-[900px]:hidden"
      />
      <h1 className="display relative text-[clamp(38px,4.6vw,60px)] wrap-anywhere">
        {greeting}, {name}
        <span className="text-bar">.</span>
      </h1>
      <div className="relative max-w-[500px] text-[17px] leading-[1.5] text-ink-2">{children}</div>
    </div>
  );
}

export function SafeToSpend({ safe }: { safe: ReturnType<typeof safeToSpend> }) {
  const lines = [
    { label: "Cash you have", amount: safe.cash },
    { label: `Bills until ${shortDate(safe.until)}`, amount: -safe.billsDue },
    { label: "Tax set aside", amount: -safe.tax },
    { label: "Goals", amount: -safe.saved },
  ];
  return (
    <section
      aria-labelledby="safe-title"
      className="relative min-w-0 overflow-hidden rounded-[30px] p-6 text-white min-[601px]:p-[30px]"
      style={{ background: "linear-gradient(135deg, #1631b8 0%, #2747d8 60%, #2f5be6 100%)" }}
    >
      <div className="flex items-center justify-between text-[13px] font-semibold">
        <h2 id="safe-title" className="text-xs font-bold tracking-[0.12em] uppercase">
          Safe to spend
        </h2>
        <span>until {shortDate(safe.until)}</span>
      </div>
      <p className="mt-3 mb-4 text-[clamp(36px,4.6vw,62px)] leading-none font-bold tracking-[-0.05em] wrap-anywhere tabular-nums">
        {money(safe.total)}
      </p>
      <dl className="text-[15px]">
        {lines.map(({ label, amount }) => (
          <div key={label} className="flex justify-between gap-3 border-t border-white/24 py-[11px]">
            <dt>{label}</dt>
            <dd className="font-bold tabular-nums">{money(amount)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 inline-block rounded-full bg-white/14 px-4 py-2 text-sm font-semibold">
        {safe.total < 0
          ? "More is spoken for than you have"
          : `About ${money(Math.floor(safe.perDay / 100) * 100)} a day`}
      </p>
      {!safe.hasIncomeDate && (
        <p className="mt-3 text-sm">
          <Link href="/dashboard/settings" className="font-semibold underline underline-offset-3">
            Add your next income date
          </Link>{" "}
          for a better number. This one looks 30 days ahead.
        </p>
      )}
    </section>
  );
}

const percentChange = (now: number, before: number) => Math.round(((now - before) / before) * 100);

export function MonthStats({
  months,
  budgets,
  taxHeld,
  taxRate,
  saved,
  goalCount,
}: {
  months: Month[];
  budgets: Budget[];
  taxHeld: number;
  taxRate: number;
  saved: number;
  goalCount: number;
}) {
  const [before, now] = months.slice(-2);
  const label = monthName(now.id).slice(0, 3);
  const change = before.income ? percentChange(now.income, before.income) : null;
  const leftInBudgets = budgets.reduce((sum, { id, limit }) => sum + Math.max(0, limit - (now.categories[id] ?? 0)), 0);

  const stats = [
    {
      label: `Income · ${label}`,
      amount: now.income,
      note: change === null ? "First month tracked" : `${change < 0 ? "↓" : "↑"} ${Math.abs(change)}% vs last month`,
    },
    {
      label: `Spending · ${label}`,
      amount: now.spending,
      note: budgets.length ? `${money(leftInBudgets)} left in budgets` : "No budgets yet",
    },
    {
      label: "Tax set aside",
      amount: Math.max(0, taxHeld),
      note: taxRate ? `${taxRate}% of client work and sales` : "Set a rate in Settings",
    },
    {
      label: "In goals",
      amount: saved,
      note: goalCount === 1 ? "1 goal" : `${goalCount || "No"} goals${goalCount ? "" : " yet"}`,
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 min-[601px]:gap-4 min-[1201px]:grid-cols-4">
      {stats.map(({ label, amount, note }) => (
        <div key={label} className="min-w-0 rounded-[26px] border border-line bg-card p-4 min-[601px]:p-[22px]">
          <dt className="text-xs font-semibold tracking-[0.08em] text-mute uppercase">{label}</dt>
          <dd className="mt-4 text-[clamp(20px,2.4vw,34px)] leading-none font-bold tracking-[-0.045em] wrap-anywhere tabular-nums">
            {money(amount)}
          </dd>
          <dd className="mt-3 text-sm text-mute">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

const dueNote = (days: number) => {
  if (days < 0) return "Overdue";
  if (days === 0) return "Due today";
  return days === 1 ? "Due tomorrow" : `Due in ${days} days`;
};

export function BillDate({ due, today }: { due: string; today: string }) {
  const [day, month] = shortDate(due).split(" ");
  const isSoon = daysBetween(today, due) <= 3;
  return (
    <span
      className={`grid size-12 flex-none max-[339px]:hidden place-content-center rounded-2xl text-center leading-none ${isSoon ? "bg-warn/14 text-warn" : "bg-ink/6"}`}
    >
      <span className="text-[17px] font-bold">{day}</span>
      <span className="mt-0.5 text-[11px] font-semibold uppercase">{month}</span>
    </span>
  );
}

export function BillNote({ due, today }: { due: string; today: string }) {
  const days = daysBetween(today, due);
  return <span className={`block text-[13px] ${days <= 3 ? "text-warn" : "text-mute"}`}>{dueNote(days)}</span>;
}

export function Upcoming({
  bills,
  until,
  total,
  today,
}: {
  bills: Bill[];
  until: string;
  total: number;
  today: string;
}) {
  const shown = bills.filter((bill) => duePayments(bill, until).length).slice(0, 5);
  return (
    <Panel
      id="coming-up"
      title="Coming up"
      className="flex flex-col"
      aside={
        <Link href="/dashboard/plan" className={linkClass}>
          All bills
        </Link>
      }
    >
      {shown.length ? (
        <ul>
          {shown.map(({ id, name, due, amount }) => (
            <li key={id} className="flex items-center gap-3 py-2.5">
              <BillDate due={due} today={today} />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium wrap-anywhere">{name}</span>
                <BillNote due={due} today={today} />
              </span>
              <span className="text-[15px] font-semibold tabular-nums">{money(amount)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pb-4 text-[15px] text-mute">Nothing due before {shortDate(until)}.</p>
      )}
      <p className="mt-auto flex justify-between gap-3 rounded-2xl bg-ink/5 px-4 py-3.5 text-sm">
        <span className="text-mute">Due by {shortDate(until)}</span>
        <strong className="tabular-nums">{money(total)}</strong>
      </p>
    </Panel>
  );
}

export function BudgetLine({ budget, spent }: { budget: Budget; spent: number }) {
  const used = spent / budget.limit;
  const color = used >= 1 ? "text-down" : used >= 0.8 ? "text-warn" : "text-ink";
  const over = spent - budget.limit;
  const note = over > 0 ? `${money(over)} over` : over === 0 ? "Limit reached" : `${money(-over)} left`;
  return (
    <span className="block">
      <span className="flex justify-between gap-3 text-sm">
        <span className="font-medium">{categoryLabel("expense", budget.id)}</span>
        <span className="text-mute tabular-nums">
          {money(spent)} of {money(budget.limit)}
        </span>
      </span>
      <span className="mt-2 block">
        <Meter used={used} color={color} />
      </span>
      <span className={`mt-1.5 block text-[13px] ${color === "text-ink" ? "text-mute" : color}`}>{note}</span>
    </span>
  );
}

export function Budgets({ budgets, month }: { budgets: Budget[]; month: Month }) {
  return (
    <Panel
      id="budgets"
      title="Budgets"
      aside={
        <Link href="/dashboard/plan#budgets" className={linkClass}>
          Edit
        </Link>
      }
    >
      {budgets.length ? (
        <ul className="grid gap-5">
          {budgets.map((budget) => (
            <li key={budget.id}>
              <BudgetLine budget={budget} spent={month.categories[budget.id] ?? 0} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[15px] text-mute">Set a monthly limit for food, transport or anything else you watch.</p>
      )}
    </Panel>
  );
}
