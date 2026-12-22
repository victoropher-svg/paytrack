import { categoryLabel } from "./categories";
import type { Account, Transaction } from "./types";

function cell(value: string) {
  // Spreadsheets run text that starts like a formula. A quote mark in front makes it plain text.
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(transactions: Transaction[], accounts: Account[]) {
  const nameOf = (id: string | null) => accounts.find((account) => account.id === id)?.name ?? "";
  const rows = transactions.map(
    ({ date, kind, amount, currency, rate, naira, category, account, toAccount, toAmount, note }) => [
      date,
      kind,
      (amount / 100).toFixed(2),
      currency,
      rate === null ? "" : (rate / 100).toFixed(2),
      (naira / 100).toFixed(2),
      kind === "transfer" ? "" : cell(categoryLabel(kind, category)),
      cell(nameOf(account)),
      cell(nameOf(toAccount)),
      toAmount === null ? "" : (toAmount / 100).toFixed(2),
      cell(note),
    ],
  );
  // The mark at the start tells Excel the file is UTF-8.
  return (
    "\uFEFF" +
    [
      [
        "Date",
        "Type",
        "Amount",
        "Currency",
        "Rate",
        "Worth in naira",
        "Category",
        "Account",
        "To",
        "Amount that arrived",
        "Note",
      ],
      ...rows,
    ]
      .map((row) => row.join(","))
      .join("\r\n")
  );
}
