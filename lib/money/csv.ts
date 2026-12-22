import { categoryLabel } from "./categories";
import type { Account, Transaction } from "./types";

function cell(value: string) {
  // Spreadsheets run text that starts like a formula. A quote mark in front makes it plain text.
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCsv(transactions: Transaction[], accounts: Account[]) {
  const nameOf = (id: string | null) => accounts.find((account) => account.id === id)?.name ?? "";
  const rows = transactions.map(({ date, kind, amount, category, account, toAccount, note }) => [
    date,
    kind,
    (amount / 100).toFixed(2),
    kind === "transfer" ? "" : cell(categoryLabel(kind, category)),
    cell(nameOf(account)),
    cell(nameOf(toAccount)),
    cell(note),
  ]);
  // The mark at the start tells Excel the file is UTF-8.
  return (
    "\uFEFF" +
    [["Date", "Type", "Amount (NGN)", "Category", "Account", "To", "Note"], ...rows]
      .map((row) => row.join(","))
      .join("\r\n")
  );
}
