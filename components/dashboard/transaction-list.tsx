import Link from "next/link";
import { categoryLabel } from "@/lib/money/categories";
import type { Account, Transaction } from "@/lib/money/types";
import { amountIn, money, shortDate } from "@/lib/format";

const amountColor = { income: "text-up", expense: "text-ink", transfer: "text-mute" };
const sign = { income: "+", expense: "−", transfer: "" };

/** Each row opens the transaction, where it can be corrected or deleted. */
export function TransactionList({ transactions, accounts }: { transactions: Transaction[]; accounts: Account[] }) {
  const nameOf = (id: string | null) => accounts.find((account) => account.id === id)?.name ?? "Deleted account";

  return (
    <ul>
      {transactions.map(({ id, kind, amount, currency, rate, naira, date, account, toAccount, category, note }) => {
        const label = categoryLabel(kind, category);
        const name = note || (kind === "transfer" ? `To ${nameOf(toAccount)}` : label);
        const where = kind === "transfer" ? `${nameOf(account)} → ${nameOf(toAccount)}` : nameOf(account);
        return (
          <li key={id} className="border-b border-ink/5 last:border-0">
            <Link
              href={`/dashboard/transactions/${id}`}
              className="-mx-2 grid grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-x-3 rounded-2xl px-2 py-3 transition-colors hover:bg-ink/4 min-[701px]:grid-cols-[40px_minmax(0,2fr)_minmax(0,1.3fr)_60px_minmax(150px,1fr)]"
            >
              <span
                aria-hidden="true"
                className={`grid size-10 place-items-center rounded-full font-bold ${kind === "income" ? "bg-up/14 text-up" : "bg-ink/7"}`}
              >
                {kind === "transfer" ? "⇄" : [...name][0].toUpperCase()}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[15px] font-medium">{name}</span>
                <span className="block truncate text-[13px] text-mute">
                  {label}
                  <span className="min-[701px]:hidden"> · {shortDate(date)}</span>
                </span>
              </span>
              <span className="hidden truncate text-sm text-ink-2 min-[701px]:block">{where}</span>
              <span className="hidden text-sm text-mute min-[701px]:block">{shortDate(date)}</span>
              <span className={`text-right text-[15px] font-semibold tabular-nums ${amountColor[kind]}`}>
                {sign[kind]}
                {amountIn(currency, amount)}
                {rate !== null && (
                  <span className="block text-[13px] font-normal whitespace-nowrap text-mute">
                    {money(naira)} at {money(rate)}
                  </span>
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
