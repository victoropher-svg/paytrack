import { requireDb } from "@/lib/db/open";
import { toCsv } from "@/lib/money/csv";
import { getAccounts, getAllTransactions } from "@/lib/money/data";
import { today } from "@/lib/money/dates";

export async function GET() {
  const db = await requireDb();
  const [transactions, accounts] = await Promise.all([getAllTransactions(db), getAccounts(db)]);
  transactions.sort((a, b) => b.date.localeCompare(a.date));
  return new Response(toCsv(transactions, accounts), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="paytrack-${today()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
