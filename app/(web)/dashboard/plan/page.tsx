import type { Metadata } from "next";
import { BillDate, BillNote, BudgetLine } from "@/components/dashboard/overview";
import { Disclosure, PageTitle, Panel } from "@/components/dashboard/panel";
import { ActionButton, ActionForm, DeleteForm, MoneyField, SelectField, TextField } from "@/components/ui/action-form";
import { requireDb } from "@/lib/db/open";
import { money } from "@/lib/format";
import { payBill, removeBill, removeBudget, saveBill, saveBudget } from "@/lib/money/actions";
import { expenseCategories } from "@/lib/money/categories";
import { getAccounts, getBills, getBudgets, getSummary } from "@/lib/money/data";
import { today as getToday } from "@/lib/money/dates";
import type { Bill } from "@/lib/money/types";

export const metadata: Metadata = { title: "Plan" };

const categoryOptions = Object.entries(expenseCategories).map(([value, label]) => ({ value, label }));
const repeatOptions = [
  { value: "monthly", label: "Every month" },
  { value: "weekly", label: "Every week" },
  { value: "yearly", label: "Every year" },
  { value: "once", label: "Just once" },
];

function BillForm({ bill, today }: { bill?: Bill; today: string }) {
  return (
    <ActionForm action={saveBill}>
      {bill && <input type="hidden" name="id" value={bill.id} />}
      <div className="grid gap-4 min-[601px]:grid-cols-2">
        <TextField name="name" label="Name" placeholder="DStv" maxLength={60} defaultValue={bill?.name} />
        <MoneyField name="amount" label="Amount" defaultValue={bill && String(bill.amount / 100)} />
        <TextField name="due" type="date" label="Next due" defaultValue={bill?.due ?? today} />
        <SelectField name="repeat" label="Repeats" options={repeatOptions} defaultValue={bill?.repeat ?? "monthly"} />
        <SelectField
          name="category"
          label="Category"
          options={categoryOptions}
          defaultValue={bill?.category ?? "bills"}
        />
      </div>
      <ActionButton className="justify-self-start">{bill ? "Save" : "Add bill"}</ActionButton>
    </ActionForm>
  );
}

export default async function PlanPage() {
  const db = await requireDb();
  const today = getToday();
  const [accounts, bills, budgets, { months }] = await Promise.all([
    getAccounts(db),
    getBills(db),
    getBudgets(db),
    getSummary(db, today, 1),
  ]);
  const accountOptions = accounts
    .filter(({ currency }) => currency === "NGN")
    .map(({ id, name, balance }) => ({ value: id, label: `${name} · ${money(balance)}` }));
  const unbudgeted = categoryOptions.filter(({ value }) => !budgets.some(({ id }) => id === value));

  return (
    <>
      <PageTitle title="Plan">
        Bills come out of your safe-to-spend number before they&apos;re due. Budgets warn you, but never block you.
      </PageTitle>
      <div className="grid items-start gap-4 min-[1201px]:grid-cols-2">
        <Panel id="bills" title="Bills">
          <ul>
            {bills.map((bill) => (
              <li key={bill.id} className="border-b border-ink/5">
                <Disclosure
                  summary={
                    <span className="flex items-center gap-3">
                      <BillDate due={bill.due} today={today} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-medium wrap-anywhere">{bill.name}</span>
                        <BillNote due={bill.due} today={today} />
                      </span>
                      <span className="text-[15px] font-semibold tabular-nums">{money(bill.amount)}</span>
                    </span>
                  }
                >
                  {accountOptions.length > 0 && (
                    <ActionForm action={payBill} className="grid gap-4 rounded-2xl bg-ink/5 p-4">
                      <input type="hidden" name="id" value={bill.id} />
                      <input type="hidden" name="due" value={bill.due} />
                      <SelectField name="account" label="Paid from" options={accountOptions} />
                      <ActionButton className="justify-self-start">Mark as paid</ActionButton>
                    </ActionForm>
                  )}
                  <BillForm key={bill.due} bill={bill} today={today} />
                  <DeleteForm action={removeBill} id={bill.id} label="Delete bill" />
                </Disclosure>
              </li>
            ))}
          </ul>
          <Disclosure isOpen={!bills.length} summary={<span className="text-[15px] font-semibold">Add a bill</span>}>
            <BillForm today={today} />
          </Disclosure>
        </Panel>

        <Panel id="budgets" title="Budgets this month">
          <ul>
            {budgets.map((budget) => (
              <li key={budget.id} className="border-b border-ink/5">
                <Disclosure
                  summary={<BudgetLine budget={budget} spent={months[0].categories[budget.id] ?? 0} />}
                  className="py-1"
                >
                  <ActionForm action={saveBudget}>
                    <input type="hidden" name="category" value={budget.id} />
                    <MoneyField name="limit" label="Monthly limit" defaultValue={String(budget.limit / 100)} />
                    <ActionButton className="justify-self-start">Save</ActionButton>
                  </ActionForm>
                  <DeleteForm action={removeBudget} id={budget.id} label="Delete budget" />
                </Disclosure>
              </li>
            ))}
          </ul>
          {unbudgeted.length > 0 && (
            <Disclosure
              isOpen={!budgets.length}
              summary={<span className="text-[15px] font-semibold">Add a budget</span>}
            >
              <ActionForm action={saveBudget}>
                <div className="grid gap-4 min-[601px]:grid-cols-2">
                  <SelectField key={unbudgeted.length} name="category" label="Category" options={unbudgeted} />
                  <MoneyField name="limit" label="Monthly limit" />
                </div>
                <ActionButton className="justify-self-start">Add budget</ActionButton>
              </ActionForm>
            </Disclosure>
          )}
        </Panel>
      </div>
    </>
  );
}
