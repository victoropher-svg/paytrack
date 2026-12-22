import { describe, expect, it } from "vitest";
import { amountIn, money } from "@/lib/format";
import { toCsv } from "@/lib/money/csv";
import { addMonths, isDate, lastMonths, nextDue } from "@/lib/money/dates";
import { effectsOfChange, taxEffect } from "@/lib/money/effects";
import { InvalidForm, parseMoney, readForm } from "@/lib/money/form";
import { duePayments, safeToSpend } from "@/lib/money/safe-to-spend";
import { sampleMoney } from "@/lib/money/sample";
import type { Account, Bill, Goal, Profile, Transaction } from "@/lib/money/types";

const bill = (due: string, repeat: Bill["repeat"], amount = 100_00): Bill => ({
  id: "b",
  name: "Bill",
  category: "bills",
  due,
  repeat,
  amount,
  anchorDay: Number(due.slice(8)),
});
const transaction = (changes: Partial<Transaction>): Transaction => ({
  id: "t",
  kind: "expense",
  amount: 4_500_00,
  date: "2026-12-15",
  account: "gt",
  toAccount: null,
  toAmount: null,
  currency: "NGN",
  rate: null,
  naira: changes.amount ?? 4_500_00,
  category: "food",
  note: "",
  tax: 0,
  ...changes,
});

describe("amounts", () => {
  it("reads what people type, without rounding errors", () => {
    expect(parseMoney("₦4,500.50")).toBe(450_050);
    expect(parseMoney("0.07")).toBe(7);
    expect(parseMoney("1.1")).toBe(110);
    expect(parseMoney("-200")).toBe(-20_000);
    for (const bad of ["", "abc", "1.234", "1e5", "99999999999999", "."]) expect(parseMoney(bad), bad).toBeNull();
  });
  it("shows kobo only when there are any", () => {
    expect([money(450_000), money(450_050), money(-7)]).toEqual(["₦4,500", "₦4,500.50", "−₦0.07"]);
  });
});

describe("dates", () => {
  it("a bill on the 31st comes back to the 31st after a short month", () => {
    const january = bill("2027-01-31", "monthly");
    const february = nextDue(january)!;
    expect(february).toBe("2027-02-28");
    expect(nextDue({ ...january, due: february })).toBe("2027-03-31");
  });
  it("crosses year ends and refuses dates that don't exist", () => {
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
    expect(lastMonths("2027-01-31", 3)).toEqual(["2026-11", "2026-12", "2027-01"]);
    expect([isDate("2026-02-30"), isDate("2028-02-29"), isDate("2026-1-1")]).toEqual([false, true, false]);
  });
});

describe("safe to spend", () => {
  const accounts: Account[] = [{ id: "gt", name: "GT", balance: 310_000_00, currency: "NGN", rate: null }];
  const goals: Goal[] = [{ id: "g", name: "Rent", target: 1, saved: 15_500_00, due: null }];
  const profile: Profile = {
    taxRate: 10,
    taxHeld: 32_000_00,
    nextIncome: "2026-12-22",
    defaultAccount: null,
    usualIncome: "client" as const,
  };

  it("matches the sum the website shows", () => {
    const safe = safeToSpend(
      { accounts, goals, profile, bills: [bill("2026-12-20", "monthly", 78_000_00)] },
      "2026-12-16",
    );
    expect(safe.total).toBe(184_500_00);
    expect(safe.perDay).toBe(30_750_00);
  });
  it("counts every repeat before income, overdue ones too, and nothing after it", () => {
    expect(duePayments(bill("2026-12-08", "weekly"), "2026-12-22")).toEqual(["2026-12-08", "2026-12-15", "2026-12-22"]);
    expect(duePayments(bill("2026-12-23", "monthly"), "2026-12-22")).toEqual([]);
    expect(duePayments(bill("2026-12-01", "once"), "2026-12-22")).toHaveLength(1);
  });
  it("looks 30 days ahead when the income date has passed, and never suggests a negative day", () => {
    const safe = safeToSpend({ accounts: [], goals, profile, bills: [] }, "2026-12-22");
    expect(safe).toMatchObject({ until: "2027-01-21", hasIncomeDate: false, perDay: 0 });
    expect(safe.total).toBeLessThan(0);
  });
});

describe("effects of a transaction", () => {
  it("deleting undoes adding exactly", () => {
    for (const item of [
      transaction({}),
      transaction({ kind: "income", category: "client", tax: 450_00 }),
      transaction({ kind: "transfer", toAccount: "kuda", category: null }),
    ]) {
      expect(effectsOfChange({ add: [item], remove: [item] })).toEqual({});
    }
  });
  it("editing moves money between accounts, months and categories", () => {
    const old = transaction({});
    const next = transaction({ account: "kuda", date: "2026-11-30", category: "fun", amount: 5_000_00 });
    expect(effectsOfChange({ add: [next], remove: [old] })).toEqual({
      "accounts/gt": { balance: 4_500_00 },
      "accounts/kuda": { balance: -5_000_00 },
      "months/2026-11": { spending: 5_000_00, "categories.fun": 5_000_00 },
      "months/2026-12": { spending: -4_500_00, "categories.food": -4_500_00 },
    });
  });
  it("transfers don't count as income or spending", () => {
    const effects = effectsOfChange({ add: [transaction({ kind: "transfer", toAccount: "kuda", category: null })] });
    expect(Object.keys(effects)).toEqual(["accounts/gt", "accounts/kuda"]);
  });
  it("holds tax from client work and sales only, and paying tax releases it", () => {
    expect(taxEffect("income", "client", 1_000_00, 10)).toBe(100_00);
    expect(taxEffect("income", "sales", 1_000_00, 10)).toBe(100_00);
    expect(taxEffect("income", "gift", 1_000_00, 10)).toBe(0);
    expect(taxEffect("expense", "tax", 80_00, 10)).toBe(-80_00);
  });
});

it("a form reports every mistake at once", () => {
  const form = new FormData();
  form.set("amount", "-5");
  const read = readForm(form);
  read.text("name", "Name it.");
  read.money("amount");
  read.date("due");
  expect(() => read.check()).toThrow(InvalidForm);
  try {
    read.check();
  } catch (error) {
    expect(Object.keys((error as InvalidForm).errors)).toEqual(["name", "amount", "due"]);
  }
});

it("exported notes can't run as spreadsheet formulas or break the columns", () => {
  const csv = toCsv(
    [transaction({ note: '=HYPERLINK("x"),y' })],
    [{ id: "gt", name: "GT, main", balance: 0, currency: "NGN", rate: null }],
  );
  expect(csv).toContain(`"GT, main",,,"'=HYPERLINK(""x""),y"`);
});

it("the sample adds up on any day of the year", () => {
  for (const day of ["2026-12-22", "2027-01-01", "2027-03-31", "2028-02-29"]) {
    const documents = sampleMoney(day);
    const items = Object.entries(documents).filter(([path]) => path.startsWith("transactions/"));
    const months = Object.entries(documents).filter(([path]) => path.startsWith("months/"));
    const sum = (kind: string) =>
      items.reduce((total, [, item]) => total + (item.kind === kind ? Number(item.naira) : 0), 0);
    expect(months.reduce((total, [, month]) => total + Number(month.spending), 0)).toBe(sum("expense"));
    expect(months.reduce((total, [, month]) => total + Number(month.income), 0)).toBe(sum("income"));
    expect(items.every(([, item]) => String(item.date) <= day && isDate(String(item.date)))).toBe(true);
    expect(documents[""].taxHeld).toBe(119_200_00);
  }
});

describe("foreign accounts", () => {
  const payment = transaction({
    ...{ kind: "income", category: "client", account: "grey", currency: "USD" },
    ...{ amount: 600_00, rate: 1_520_00, naira: 912_000_00, tax: 91_200_00 },
  });

  it("puts dollars in the account and naira in the month", () => {
    expect(effectsOfChange({ add: [payment] })).toEqual({
      "accounts/grey": { balance: 600_00 },
      "months/2026-12": { income: 912_000_00 },
      "": { taxHeld: 91_200_00 },
    });
  });
  it("converting takes one amount out and puts another in", () => {
    const transfer = transaction({
      ...{ kind: "transfer", category: null, account: "grey", toAccount: "gt", currency: "USD" },
      ...{ amount: 480_00, toAmount: 729_600_00 },
    });
    expect(effectsOfChange({ add: [transfer] })).toEqual({
      "accounts/grey": { balance: -480_00 },
      "accounts/gt": { balance: 729_600_00 },
    });
  });
  it("counts what's left at the account's rate today", () => {
    const accounts: Account[] = [
      { id: "gt", name: "GT", balance: 1_000_00, currency: "NGN", rate: null },
      { id: "grey", name: "Grey", balance: 10_33, currency: "USD", rate: 1_535_50 },
    ];
    const profile: Profile = {
      taxRate: 0,
      taxHeld: 0,
      nextIncome: null,
      defaultAccount: null,
      usualIncome: "client" as const,
    };
    // $10.33 × ₦1,535.50 = ₦15,861.715, to the nearest kobo.
    expect(safeToSpend({ accounts, profile, bills: [], goals: [] }, "2026-12-22").cash).toBe(1_000_00 + 15_861_72);
  });
  it("shows cents, and reads any currency symbol", () => {
    expect([amountIn("USD", 600_00), amountIn("GBP", -5)]).toEqual(["$600.00", "−£0.05"]);
    expect(parseMoney("$1,240.50")).toBe(1_240_50);
  });
});
