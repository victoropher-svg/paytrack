import "server-only";
import { getMany, getOne, list, query, type Db } from "@/lib/db/firestore";
import { lastMonths } from "./dates";
import type { Account, Bill, Budget, Goal, Month, Profile, Transaction } from "./types";

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

export const getAccounts = async (db: Db) => (await list<Account>(db, "accounts")).sort(byName);
export const getGoals = async (db: Db) => (await list<Goal>(db, "goals")).sort(byName);
export const getBudgets = (db: Db) => list<Budget>(db, "budgets");
export const getBills = async (db: Db) =>
  (await list<Bill>(db, "bills")).sort((a, b) => a.due.localeCompare(b.due) || byName(a, b));

/** Every field is optional in storage: the document starts out as just a tax total, or missing. */
const withDefaults = (saved: Partial<Profile> | null): Profile => ({
  taxRate: saved?.taxRate ?? 0,
  taxHeld: saved?.taxHeld ?? 0,
  nextIncome: saved?.nextIncome ?? null,
});

export const getProfile = async (db: Db) => withDefaults(await getOne<Partial<Profile>>(db, ""));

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

export const getTransaction = (db: Db, id: string) => getOne<Transaction>(db, `transactions/${id}`);

export const getRecentTransactions = (db: Db, limit: number) =>
  query<Transaction>(db, "transactions", { newestBy: "date", limit });

export const getMonthTransactions = (db: Db, month: string) =>
  query<Transaction>(db, "transactions", {
    where: [
      ["date", "GREATER_THAN_OR_EQUAL", `${month}-01`],
      ["date", "LESS_THAN_OR_EQUAL", `${month}-31`],
    ],
    newestBy: "date",
  });
