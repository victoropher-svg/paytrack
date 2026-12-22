import type { Metadata } from "next";
import Link from "next/link";
import { Disclosure, PageTitle, Panel, pillClass, pillGroupClass } from "@/components/dashboard/panel";
import { TransactionList } from "@/components/dashboard/transaction-list";
import { ActionButton, ActionForm, DeleteForm, MoneyField, TextField } from "@/components/ui/action-form";
import { requireDb } from "@/lib/db/open";
import { money, monthName } from "@/lib/format";
import { removeAccount, saveAccount } from "@/lib/money/actions";
import { getAccounts, getMonthTransactions } from "@/lib/money/data";
import { addMonths, isDate, monthOf, today } from "@/lib/money/dates";
import type { Account } from "@/lib/money/types";

export const metadata: Metadata = { title: "Accounts" };

const filters = [
  { show: "all", label: "All" },
  { show: "income", label: "Money in" },
  { show: "expense", label: "Money out" },
];

function AccountForm({ account }: { account?: Account }) {
  return (
    <ActionForm action={saveAccount}>
      {account && <input type="hidden" name="id" value={account.id} />}
      <div className="grid gap-4 min-[601px]:grid-cols-2">
        <TextField name="name" label="Account name" maxLength={60} defaultValue={account?.name} />
        <MoneyField name="balance" label="Balance today" defaultValue={account && String(account.balance / 100)} />
      </div>
      <ActionButton className="justify-self-start">{account ? "Save" : "Add account"}</ActionButton>
    </ActionForm>
  );
}

export default async function AccountsPage({ searchParams }: PageProps<"/dashboard/accounts">) {
  const params = await searchParams;
  const thisMonth = monthOf(today());
  const month = isDate(`${params.month}-01`) ? String(params.month) : thisMonth;
  const show = filters.find((filter) => filter.show === params.show)?.show ?? "all";

  const db = await requireDb();
  const [accounts, transactions] = await Promise.all([getAccounts(db), getMonthTransactions(db, month)]);
  const shown = transactions.filter(({ kind }) => show === "all" || kind === show);
  const total = accounts.reduce((sum, { balance }) => sum + balance, 0);

  const step = (by: number) => monthOf(addMonths(`${month}-01`, by));
  const link = (toMonth: string, toShow = show) => `/dashboard/accounts?month=${toMonth}&show=${toShow}#activity`;
  const arrowClass = "grid size-9 place-items-center rounded-full bg-ink/6 font-bold hover:bg-ink/12";

  return (
    <>
      <PageTitle title="Accounts">
        {accounts.length
          ? `${money(total)} across ${accounts.length === 1 ? "one account" : `${accounts.length} accounts`}.`
          : "Add the places you keep money: a bank, a wallet, cash."}
      </PageTitle>
      <div className="grid items-start gap-4 min-[1201px]:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)]">
        <Panel id="accounts" title="Where your money is">
          <ul>
            {accounts.map((account) => (
              <li key={account.id} className="border-b border-ink/5">
                <Disclosure
                  summary={
                    <span className="flex flex-wrap justify-between gap-x-3 text-[15px]">
                      <span className="font-medium wrap-anywhere">{account.name}</span>
                      <span className="font-semibold tabular-nums">{money(account.balance)}</span>
                    </span>
                  }
                >
                  <p className="text-sm text-mute">
                    Does the balance not match your bank? Type the real one. It won&apos;t count as income or spending.
                  </p>
                  <AccountForm key={account.balance} account={account} />
                  <DeleteForm action={removeAccount} id={account.id} label="Delete account" />
                </Disclosure>
              </li>
            ))}
          </ul>
          <Disclosure
            isOpen={!accounts.length}
            summary={<span className="text-[15px] font-semibold">Add an account</span>}
          >
            <AccountForm />
          </Disclosure>
        </Panel>

        <Panel
          id="activity"
          title="Activity"
          aside={
            <nav aria-label="Filter activity" className={pillGroupClass}>
              {filters.map((filter) => (
                <Link
                  key={filter.show}
                  href={link(month, filter.show)}
                  scroll={false}
                  aria-current={filter.show === show ? "true" : undefined}
                  className={pillClass}
                >
                  {filter.label}
                </Link>
              ))}
            </nav>
          }
        >
          <div className="mb-2 flex items-center gap-3">
            <Link
              href={link(step(-1))}
              scroll={false}
              aria-label={`Go to ${monthName(step(-1))}`}
              className={arrowClass}
            >
              ←
            </Link>
            <h3 className="min-w-36 text-center text-[15px] font-semibold">{monthName(month)}</h3>
            {month < thisMonth && (
              <Link
                href={link(step(1))}
                scroll={false}
                aria-label={`Go to ${monthName(step(1))}`}
                className={arrowClass}
              >
                →
              </Link>
            )}
          </div>
          {shown.length ? (
            <TransactionList transactions={shown} accounts={accounts} />
          ) : (
            <p className="py-6 text-[15px] text-mute">Nothing here for {monthName(month)}.</p>
          )}
        </Panel>
      </div>
    </>
  );
}
