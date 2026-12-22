import Link from "next/link";
import { CashFlow } from "@/components/dashboard/cash-flow";
import { Budgets, Greeting, MonthStats, SafeToSpend, Upcoming } from "@/components/dashboard/overview";
import { Panel } from "@/components/dashboard/panel";
import { TransactionList } from "@/components/dashboard/transaction-list";
import { Welcome } from "@/components/dashboard/welcome";
import { getSession } from "@/lib/auth/session";
import { requireDb } from "@/lib/db/open";
import { greetingAt, money } from "@/lib/format";
import { getAccounts, getBills, getBudgets, getGoals, getRecentTransactions, getSummary } from "@/lib/money/data";
import { today as getToday } from "@/lib/money/dates";
import { safeToSpend } from "@/lib/money/safe-to-spend";

export default async function OverviewPage() {
  const db = await requireDb();
  const today = getToday();
  const [accounts, bills, goals, budgets, { profile, months }, recent] = await Promise.all([
    getAccounts(db),
    getBills(db),
    getGoals(db),
    getBudgets(db),
    getSummary(db, today, 12),
    getRecentTransactions(db, 6),
  ]);
  const name = (await getSession())!.name.split(" ")[0];
  if (!accounts.length) return <Welcome name={name} />;

  const safe = safeToSpend({ accounts, bills, goals, profile }, today);
  const columns = "grid gap-4 min-[1201px]:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]";
  return (
    <>
      <div className={columns}>
        <Greeting greeting={greetingAt(new Date())} name={name}>
          {safe.total < 0
            ? `Your bills, tax and goals add up to ${money(-safe.total)} more than you have. Moving a goal or a bill would close the gap.`
            : `After bills, tax and goals, ${money(safe.total)} is yours to spend.`}
        </Greeting>
        <SafeToSpend safe={safe} />
      </div>
      <MonthStats
        months={months}
        budgets={budgets}
        taxHeld={profile.taxHeld}
        taxRate={profile.taxRate}
        saved={safe.saved}
        goalCount={goals.length}
      />
      <div className={columns}>
        <CashFlow months={months} />
        <Upcoming bills={bills} until={safe.until} total={safe.billsDue} today={today} />
        <Panel
          id="activity"
          title="Recent activity"
          aside={
            <Link
              href="/dashboard/accounts#activity"
              className="-my-2 inline-block py-2 text-sm font-semibold text-brand hover:underline"
            >
              See all
            </Link>
          }
        >
          {recent.length ? (
            <TransactionList transactions={recent} accounts={accounts} />
          ) : (
            <p className="text-[15px] text-mute">
              Nothing yet.{" "}
              <Link href="/dashboard/add" className="font-semibold text-brand hover:underline">
                Add your first transaction
              </Link>
            </p>
          )}
        </Panel>
        <Budgets budgets={budgets} month={months.at(-1)!} />
      </div>
    </>
  );
}
