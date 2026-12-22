import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageTitle, Panel } from "@/components/dashboard/panel";
import { TransactionForm } from "@/components/dashboard/transaction-form";
import { requireDb } from "@/lib/db/open";
import { getAccounts, getBills, getGoals, getProfile } from "@/lib/money/data";
import { today as getToday } from "@/lib/money/dates";
import { safeToSpend } from "@/lib/money/safe-to-spend";
import { newId } from "@/lib/money/submit";
import type { TransactionKind } from "@/lib/money/types";

export const metadata: Metadata = { title: "Add transaction" };

export default async function AddPage({ searchParams }: PageProps<"/dashboard/add">) {
  const { kind, saved } = await searchParams;
  const db = await requireDb();
  const today = getToday();
  const [accounts, bills, goals, profile] = await Promise.all([
    getAccounts(db),
    getBills(db),
    getGoals(db),
    getProfile(db),
  ]);
  if (!accounts.length) redirect("/dashboard");

  const id = newId();
  const initialKind = (["income", "transfer"].includes(String(kind)) ? kind : "expense") as TransactionKind;
  return (
    <div className="mx-auto grid w-full max-w-[640px] gap-4">
      <PageTitle title="Add transaction" />
      {typeof saved === "string" && (
        <p role="status" className="rounded-2xl bg-up/12 px-4 py-3 text-[15px] font-semibold text-up">
          Saved {saved.slice(0, 100)}
        </p>
      )}
      <Panel id="details" title="Details">
        <TransactionForm
          key={id}
          id={id}
          accounts={accounts}
          today={today}
          kind={initialKind}
          defaultAccount={profile.defaultAccount}
          usualIncome={profile.usualIncome}
          preview={{ safe: safeToSpend({ accounts, bills, goals, profile }, today).total, taxRate: profile.taxRate }}
        />
      </Panel>
    </div>
  );
}
