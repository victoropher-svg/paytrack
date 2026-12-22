import "server-only";
import { commit, getMany, getOne, list, query, type Db, type Saved, upsert } from "@/lib/db/firestore";
import type { IncomeKind } from "@/lib/income";
import { lastMonths } from "./dates";
import type { Account, Bill, Budget, Goal, Month, Profile, Transaction } from "./types";

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

/** Accounts and transactions saved before there were currencies are all naira. */
const asAccount = (saved: Saved<Account>): Saved<Account> => ({
  ...saved,
  currency: saved.currency ?? "NGN",
  rate: saved.rate ?? null,
});
const asTransaction = (saved: Saved<Transaction>): Saved<Transaction> => ({
  ...saved,
  currency: saved.currency ?? "NGN",
  rate: saved.rate ?? null,
  naira: saved.naira ?? saved.amount,
  toAmount: saved.toAmount ?? (saved.kind === "transfer" ? saved.amount : null),
});

export const getAccounts = async (db: Db) => (await list<Account>(db, "accounts")).map(asAccount).sort(byName);
export const getGoals = async (db: Db) => (await list<Goal>(db, "goals")).sort(byName);
export const getBudgets = (db: Db) => list<Budget>(db, "budgets");
export const getBills = async (db: Db) =>
  (await list<Bill>(db, "bills")).sort((a, b) => a.due.localeCompare(b.due) || byName(a, b));

/** Every field is optional in storage: the document starts out as just a tax total, or missing. */
const withDefaults = (saved: Partial<Profile> | null): Profile => ({
  taxRate: saved?.taxRate ?? 0,
  taxHeld: saved?.taxHeld ?? 0,
  nextIncome: saved?.nextIncome ?? null,
  defaultAccount: saved?.defaultAccount ?? null,
  usualIncome: saved?.usualIncome ?? "client",
});

export const getProfile = async (db: Db) => withDefaults(await getOne<Partial<Profile>>(db, ""));

export const saveUsualIncome = (db: Db, usualIncome: IncomeKind) => commit(db, [upsert(db, "", { usualIncome })]);

/** The profile and the last few months, in one read. */
export async function getSummary(db: Db, today: string, monthCount: number) {
  const ids = lastMonths(today, monthCount);
  const [profile, ...months] = await getMany<Partial<Profile & Month>>(db, ["", ...ids.map((id) => `months/${id}`)]);
  return {
    profile: withDefaults(profile),
    months: ids.map((id, index): Month => {
      const saved = months[index];
      return { id, income: saved?.income ?? 0, spending: saved?.spending ?? 0, categories: saved?.categories ?? {} };
    }),
  };
}

export async function getTransaction(db: Db, id: string) {
  const saved = await getOne<Transaction>(db, `transactions/${id}`);
  return saved && asTransaction(saved);
}

export const getAllTransactions = async (db: Db) => (await list<Transaction>(db, "transactions")).map(asTransaction);

export const getRecentTransactions = async (db: Db, limit: number) =>
  (await query<Transaction>(db, "transactions", { newestBy: "date", limit })).map(asTransaction);

export async function getMonthTransactions(db: Db, month: string) {
  const transactions = await query<Transaction>(db, "transactions", {
    where: [
      ["date", "GREATER_THAN_OR_EQUAL", `${month}-01`],
      ["date", "LESS_THAN_OR_EQUAL", `${month}-31`],
    ],
    newestBy: "date",
  });
  return transactions.map(asTransaction);
}
