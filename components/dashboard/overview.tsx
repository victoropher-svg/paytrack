import { Mark } from "@/components/ui/logo";
import { budgets, safeToSpend, upcoming } from "@/lib/dashboard-sample";
import { naira } from "@/lib/format";
import { Panel } from "./panel";

export function Greeting({ greeting, name }: { greeting: string; name: string }) {
  return (
    <div className="relative flex min-w-0 flex-col justify-center gap-4 overflow-hidden rounded-[30px] border border-line bg-card p-6 min-[601px]:px-9 min-[601px]:py-8">
      <Mark
        size={230}
        ring="var(--ink)"
        coin="#3d6bff"
        className="absolute -right-10 -bottom-15 opacity-10 max-[900px]:hidden"
      />
      <p className="eyebrow relative">Sample data · 16 December</p>
      <h1 className="display relative text-[clamp(38px,4.6vw,60px)] wrap-anywhere">
        {greeting}, {name}
        <span className="text-bar">.</span>
      </h1>
      <p className="relative max-w-[500px] text-[17px] leading-[1.5] text-ink-2">
        Your account is ready. You can&apos;t add your own money yet, so here&apos;s how a freelancer&apos;s December
        looks: rent covered, tax set aside, and a clear number to spend.
      </p>
    </div>
  );
}

export function SafeToSpend() {
  const { total, until, perDay, lines } = safeToSpend;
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
        <span>until {until}</span>
      </div>
      <p className="mt-3 mb-4 text-[clamp(48px,5vw,62px)] leading-none font-bold tracking-[-0.05em] tabular-nums">
        {naira(total)}
      </p>
      <dl className="text-[15px]">
        {lines.map(({ label, amount }) => (
          <div key={label} className="flex justify-between border-t border-white/24 py-[11px]">
            <dt>{label}</dt>
            <dd className="font-bold tabular-nums">{naira(amount)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 inline-block rounded-full bg-white/14 px-4 py-2 text-sm font-semibold">
        About {naira(perDay)} a day
      </p>
    </section>
  );
}

const stats = [
  { label: "Income · Dec", amount: 1_240_000, highlight: "↑ 12%", rest: "vs November", color: "text-up" },
  { label: "Spending · Dec", amount: 612_300, highlight: "₦75,700", rest: "left in budgets", color: "text-ink" },
  { label: "Tax set aside", amount: 96_000, highlight: "75%", rest: "of the estimate", color: "text-ink" },
  { label: "Owed to you", amount: 1_040_000, highlight: "12 days late:", rest: "Kolade & Co", color: "text-down" },
];

export function MonthStats() {
  return (
    <dl className="grid grid-cols-2 gap-3 min-[601px]:gap-4 min-[1201px]:grid-cols-4">
      {stats.map(({ label, amount, highlight, rest, color }) => (
        <div key={label} className="min-w-0 rounded-[26px] border border-line bg-card p-4 min-[601px]:p-[22px]">
          <dt className="text-xs font-semibold tracking-[0.08em] text-mute uppercase">{label}</dt>
          <dd className="mt-4 text-[clamp(22px,2.6vw,36px)] leading-none font-bold tracking-[-0.045em] tabular-nums">
            {naira(amount)}
          </dd>
          <dd className="mt-3 text-sm text-mute">
            <span className={`font-semibold ${color}`}>{highlight}</span> {rest}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Upcoming() {
  const total = upcoming.reduce((sum, { amount }) => sum + amount, 0);
  return (
    <Panel id="coming-up" title="Coming up" className="flex flex-col">
      <ul>
        {upcoming.map(({ day, name, note, amount, isSoon }) => (
          <li key={name} className="flex items-center gap-3 py-2.5">
            <span
              className={`grid size-12 flex-none place-content-center rounded-2xl text-center leading-none ${isSoon ? "bg-warn/14 text-warn" : "bg-ink/6"}`}
            >
              <span className="text-[17px] font-bold">{day}</span>
              <span className="mt-0.5 text-[10px] font-semibold">DEC</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium">{name}</span>
              <span className={`block text-[13px] ${isSoon ? "text-warn" : "text-mute"}`}>{note}</span>
            </span>
            <span className="text-[15px] font-semibold tabular-nums">{naira(amount)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-auto flex justify-between rounded-2xl bg-ink/5 px-4 py-3.5 text-sm">
        <span className="text-mute">Before next income</span>
        <strong className="tabular-nums">{naira(total)}</strong>
      </p>
    </Panel>
  );
}

function budgetColor(used: number) {
  if (used >= 1) return "text-down";
  return used >= 0.8 ? "text-warn" : "text-ink";
}

export function Budgets() {
  return (
    <Panel id="budgets" title="Budgets">
      <ul className="grid gap-5">
        {budgets.map(({ name, spent, limit, expected, note }) => {
          const color = budgetColor(Math.round((spent / limit) * 100) / 100);
          return (
            <li key={name}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="font-medium">{name}</span>
                <span className="text-mute tabular-nums">
                  {naira(spent)} / {limit / 1000}k
                </span>
              </div>
              <div aria-hidden="true" className={`mt-2 flex h-2.5 overflow-hidden rounded-full bg-ink/7 ${color}`}>
                <span className="bg-current" style={{ width: `${(spent / limit) * 100}%` }} />
                <span className="hatch opacity-60" style={{ width: `${((expected - spent) / limit) * 100}%` }} />
              </div>
              {note && <p className={`mt-1.5 text-[13px] ${color}`}>{note}</p>}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
