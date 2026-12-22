import type { IncomeKind } from "@/lib/income";

/**
 * Every amount is a whole number of kobo, or of cents for a foreign account, so
 * sums never pick up rounding errors. Dates are "2026-12-31".
 */
export type Currency = "NGN" | "USD" | "GBP" | "EUR";

export type Account = {
  id: string;
  name: string;
  currency: Currency;
  /** In the account's own currency. */
  balance: number;
  /** Kobo for one dollar, pound or euro today. Null for naira. */
  rate: number | null;
};

export type TransactionKind = "expense" | "income" | "transfer";

export type Transaction = {
  id: string;
  kind: TransactionKind;
  /** In the currency of `account`. */
  amount: number;
  currency: Currency;
  /** The rate on the day, in kobo for one unit. It never changes when the account's rate does. Null for naira and transfers. */
  rate: number | null;
  /** What it was worth in kobo. Monthly totals and tax use this. */
  naira: number;
  date: string;
  /** The account the money left, or for income, the one it reached. */
  account: string;
  /** Only for transfers. */
  toAccount: string | null;
  /** What arrived, in the other account's currency. */
  toAmount: number | null;
  category: string | null;
  note: string;
  /** How much this added to the tax set-aside. Negative when it paid tax. */
  tax: number;
};

export type Repeat = "once" | "weekly" | "monthly" | "yearly";

export type Bill = {
  id: string;
  name: string;
  amount: number;
  due: string;
  /** The day it was first due, so a bill on the 31st goes back to the 31st after February. */
  anchorDay: number;
  repeat: Repeat;
  category: string;
};

export type Goal = { id: string; name: string; target: number; saved: number; due: string | null };

/** The ID is the category. */
export type Budget = { id: string; limit: number };

/** The ID is the month, "2026-12". Kept up to date with every transaction. */
export type Month = { id: string; income: number; spending: number; categories: Record<string, number> };

export type Profile = {
  taxRate: number;
  taxHeld: number;
  nextIncome: string | null;
  defaultAccount: string | null;
  usualIncome: IncomeKind;
};
