import { requireDb } from "@/lib/db/open";
import { list } from "@/lib/db/firestore";
import { toCsv } from "@/lib/money/csv";
import { getAccounts } from "@/lib/money/data";
import { today } from "@/lib/money/dates";
import type { Transaction } from "@/lib/money/types";

export async function GET() {
  const db = await requireDb();
  const [transactions, accounts] = await Promise.all([list<Transaction>(db, "transactions"), getAccounts(db)]);
  transactions.sort((a, b) => b.date.localeCompare(a.date));
  return new Response(toCsv(transactions, accounts), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="paytrack-${today()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
