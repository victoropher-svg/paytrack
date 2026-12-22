import { nairaValue } from "./currency";
import { addDays, daysBetween, nextDue } from "./dates";
import type { Account, Bill, Goal, Profile } from "./types";

const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + amount, 0);

/** Every payment a bill needs up to and including `until`. Overdue ones count too. */
export function duePayments(bill: Bill, until: string): string[] {
  const dates: string[] = [];
  let due: string | null = bill.due;
  // The cap only matters for a weekly bill that's been ignored for years.
  while (due && due <= until && dates.length < 100) {
    dates.push(due);
    due = nextDue({ ...bill, due });
  }
  return dates;
}

type Money = { accounts: Account[]; bills: Bill[]; goals: Goal[]; profile: Profile };

/** What's left once everything already spoken for is taken out of the cash in hand. */
export function safeToSpend({ accounts, bills, goals, profile }: Money, today: string) {
  const hasIncomeDate = Boolean(profile.nextIncome && profile.nextIncome > today);
  // With no date to plan for, look a month ahead.
  const until = hasIncomeDate ? profile.nextIncome! : addDays(today, 30);

  const cash = sum(accounts.map(nairaValue));
  const billsDue = sum(bills.map((bill) => bill.amount * duePayments(bill, until).length));
  const tax = Math.max(0, profile.taxHeld);
  const saved = sum(goals.map((goal) => goal.saved));
  const total = cash - billsDue - tax - saved;

  return {
    cash,
    billsDue,
    tax,
    saved,
    total,
    until,
    hasIncomeDate,
    perDay: Math.max(0, Math.floor(total / daysBetween(today, until))),
  };
}
