import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle, Panel } from "@/components/dashboard/panel";
import { TransactionForm } from "@/components/dashboard/transaction-form";
import { DeleteForm } from "@/components/ui/action-form";
import { requireDb } from "@/lib/db/open";
import { removeTransaction } from "@/lib/money/actions";
import { getAccounts, getTransaction } from "@/lib/money/data";
import { today } from "@/lib/money/dates";

export const metadata: Metadata = { title: "Edit transaction" };

export default async function TransactionPage({ params }: PageProps<"/dashboard/transactions/[id]">) {
  const { id } = await params;
  const db = await requireDb();
  const [transaction, accounts] = await Promise.all([
    /^[a-z0-9]{1,40}$/.test(id) ? getTransaction(db, id) : null,
    getAccounts(db),
  ]);

  return (
    <div className="mx-auto grid w-full max-w-[640px] gap-4">
      {transaction ? (
        <>
          <PageTitle title="Edit transaction">Balances and totals update to match.</PageTitle>
          <Panel id="details" title="Details">
            <TransactionForm
              key={transaction.updateTime}
              id={id}
              accounts={accounts}
              today={today()}
              kind={transaction.kind}
              old={transaction}
            />
          </Panel>
          <DeleteForm action={removeTransaction} id={id} label="Delete transaction" />
        </>
      ) : (
        <PageTitle title="That transaction is gone">
          It may have been deleted.{" "}
          <Link href="/dashboard/accounts" className="font-semibold text-brand hover:underline">
            See your accounts
          </Link>
        </PageTitle>
      )}
    </div>
  );
}
