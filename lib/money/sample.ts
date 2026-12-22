import type { Data } from "@/lib/db/firestore";
import { addDays, addMonths, monthOf } from "./dates";
import { effectsOfChange, taxEffect } from "./effects";
import type { Transaction } from "./types";

const TAX_RATE = 10;

type Entry = [kind: "income" | "expense", naira: number, category: string, note: string, account?: string];

const recent: [daysAgo: number, ...Entry][] = [
  [1, "income", 960_000, "client", "Acme Studio, invoice 14"],
  [1, "expense", 4_500, "transport", "Bolt"],
  [2, "expense", 38_200, "food", "Shoprite Lekki", "kuda"],
  [3, "expense", 14_000, "data", "MTN data", "kuda"],
  [4, "expense", 30_000, "family", "Mum"],
  [6, "expense", 27_000, "transport", "Fuel"],
  [8, "income", 280_000, "client", "Brightwave Ltd"],
  [9, "expense", 58_200, "food", "Market run"],
];

/** Repeated for each earlier month. Income is per month, because a freelancer's never matches. */
const earlierIncome = [780_000, 1_100_000, 700_000, 1_050_000, 900_000];
const everyMonth: [day: number, ...Entry][] = [
  [3, "expense", 250_000, "rent", "Rent"],
  [6, "expense", 92_000, "food", "Groceries", "kuda"],
  [11, "expense", 41_500, "transport", "Fuel and rides"],
  [15, "expense", 60_000, "family", "Family support"],
  [18, "expense", 21_000, "data", "Data and airtime", "kuda"],
  [22, "expense", 48_000, "fun", "Eating out"],
];

/** A freelancer's money, dated around today, as documents ready to save. */
export function sampleMoney(today: string): Record<string, Data> {
  const transactions: Omit<Transaction, "id">[] = [];
  const add = (date: string, [kind, naira, category, note, account = "gtbank"]: Entry) => {
    const amount = naira * 100;
    const tax = taxEffect(kind, category, amount, TAX_RATE);
    transactions.push({ kind, amount, date, account, toAccount: null, category, note, tax });
  };

  recent.forEach(([daysAgo, ...entry]) => add(addDays(today, -daysAgo), entry));
  earlierIncome.forEach((income, index) => {
    // At least ten days back, so these never land on top of the recent ones.
    const month = monthOf(addMonths(`${monthOf(addDays(today, -10))}-01`, -index - 1));
    everyMonth.forEach(([day, ...entry]) => add(`${month}-${String(day).padStart(2, "0")}`, entry));
    add(`${month}-24`, ["income", income, "client", "Client invoices"]);
    add(`${month}-26`, ["expense", income / 10, "tax", "Tax payment"]);
  });

  const documents: Record<string, Data> = {
    "": { taxRate: TAX_RATE, taxHeld: 0, nextIncome: addDays(today, 9) },
    // Real balances, not sums of the list: like anyone, this person had money before they started tracking it.
    "accounts/gtbank": { name: "GTBank Current", balance: 412_000_00 },
    "accounts/kuda": { name: "Kuda", balance: 96_500_00 },
    "accounts/cash": { name: "Cash", balance: 25_800_00 },
    "goals/rent": { name: "Rent", target: 1_200_000_00, saved: 120_000_00, due: addMonths(today, 8) },
    "goals/laptop": { name: "New laptop", target: 900_000_00, saved: 45_000_00, due: null },
    "budgets/food": { limit: 120_000_00 },
    "budgets/family": { limit: 60_000_00 },
    "budgets/transport": { limit: 50_000_00 },
    "budgets/data": { limit: 25_000_00 },
  };

  const bills: [id: string, name: string, naira: number, inDays: number, category: string][] = [
    ["internet", "Spectranet", 18_500, 2, "data"],
    ["tv", "DStv Compact", 14_500, 4, "bills"],
    ["fuel", "Generator fuel", 25_000, 7, "transport"],
    ["ajo", "Ajo contribution", 20_000, 12, "other"],
  ];
  for (const [id, name, naira, inDays, category] of bills) {
    const due = addDays(today, inDays);
    documents[`bills/${id}`] = {
      name,
      amount: naira * 100,
      due,
      anchorDay: Number(due.slice(8)),
      repeat: "monthly",
      category,
    };
  }

  transactions.forEach((transaction, index) => {
    documents[`transactions/sample${String(100 - index)}`] = transaction;
  });

  for (const [path, fields] of Object.entries(effectsOfChange({ add: transactions }))) {
    if (path === "") documents[""].taxHeld = fields.taxHeld;
    if (!path.startsWith("months/")) continue;
    const categories = Object.entries(fields)
      .filter(([field]) => field.startsWith("categories."))
      .map(([field, amount]) => [field.slice("categories.".length), amount]);
    documents[path] = {
      income: fields.income ?? 0,
      spending: fields.spending ?? 0,
      categories: Object.fromEntries(categories),
    };
  }
  return documents;
}
