import { monthOf } from "./dates";
import type { Transaction } from "./types";

/** Amounts to add, by document, then by field. The empty path is the person's own document. */
export type Effects = Record<string, Record<string, number>>;

type Draft = Omit<Transaction, "id">;

function effectsOf({
  kind,
  amount,
  naira,
  date,
  account,
  toAccount,
  toAmount,
  category,
  tax,
}: Draft): [string, string, number][] {
  const month = `months/${monthOf(date)}`;
  if (kind === "transfer") {
    return [
      [`accounts/${account}`, "balance", -amount],
      [`accounts/${toAccount}`, "balance", toAmount ?? amount],
    ];
  }
  if (kind === "income") {
    return [
      [`accounts/${account}`, "balance", amount],
      [month, "income", naira],
      ["", "taxHeld", tax],
    ];
  }
  return [
    [`accounts/${account}`, "balance", -amount],
    [month, "spending", naira],
    [month, `categories.${category}`, naira],
    ["", "taxHeld", tax],
  ];
}

/**
 * Everything a change to the transactions does to balances and totals. Adding,
 * editing and deleting all go through here, so undoing one is always exact.
 */
export function effectsOfChange({ add = [], remove = [] }: { add?: Draft[]; remove?: Draft[] }): Effects {
  const effects: Effects = {};
  const apply = (transaction: Draft, sign: 1 | -1) => {
    for (const [path, field, amount] of effectsOf(transaction)) {
      const fields = (effects[path] ??= {});
      fields[field] = (fields[field] ?? 0) + sign * amount;
    }
  };
  add.forEach((transaction) => apply(transaction, 1));
  remove.forEach((transaction) => apply(transaction, -1));

  for (const [path, fields] of Object.entries(effects)) {
    for (const field of Object.keys(fields)) if (!fields[field]) delete fields[field];
    if (!Object.keys(fields).length) delete effects[path];
  }
  return effects;
}

/** Tax is held back from client work and sales, and paying tax uses up what was held. */
export function taxEffect(kind: Transaction["kind"], category: string | null, naira: number, taxRate: number) {
  if (kind === "income" && (category === "client" || category === "sales")) return Math.round((naira * taxRate) / 100);
  if (kind === "expense" && category === "tax") return -naira;
  return 0;
}
