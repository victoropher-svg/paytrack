import type { Metadata } from "next";
import { Disclosure, Meter, PageTitle, Panel } from "@/components/dashboard/panel";
import { ActionButton, ActionForm, DeleteForm, MoneyField, TextField } from "@/components/ui/action-form";
import { requireDb } from "@/lib/db/open";
import { money, shortDate } from "@/lib/format";
import { moveGoalMoney, removeGoal, saveGoal } from "@/lib/money/actions";
import { getGoals } from "@/lib/money/data";
import { daysBetween, today as getToday } from "@/lib/money/dates";
import type { Goal } from "@/lib/money/types";

export const metadata: Metadata = { title: "Goals" };

function GoalForm({ goal, today }: { goal?: Goal; today: string }) {
  return (
    <ActionForm action={saveGoal}>
      {goal && <input type="hidden" name="id" value={goal.id} />}
      <div className="grid gap-4 min-[601px]:grid-cols-2">
        <TextField name="name" label="Name" placeholder="Rent" maxLength={60} defaultValue={goal?.name} />
        <MoneyField name="target" label="Target" defaultValue={goal && String(goal.target / 100)} />
        <TextField name="due" type="date" label="By (optional)" min={today} defaultValue={goal?.due ?? ""} />
      </div>
      <ActionButton className="justify-self-start">{goal ? "Save" : "Add goal"}</ActionButton>
    </ActionForm>
  );
}

function pace({ target, saved, due }: Goal, today: string) {
  if (saved >= target) return "You're there.";
  if (!due) return `${money(target - saved)} to go`;
  if (due <= today) return `${money(target - saved)} short on ${shortDate(due)}`;
  const months = Math.max(1, Math.ceil(daysBetween(today, due) / 30.4));
  // Rounded up to a whole naira: nobody saves in kobo.
  const each = Math.ceil((target - saved) / months / 100) * 100;
  return `Save ${money(each)} a month to get there by ${shortDate(due)}`;
}

export default async function GoalsPage() {
  const db = await requireDb();
  const today = getToday();
  const goals = await getGoals(db);

  return (
    <>
      <PageTitle title="Goals">
        Setting money aside here doesn&apos;t move it. It stays in your account, and comes out of your safe-to-spend
        number.
      </PageTitle>
      <div className="grid items-start gap-4 min-[901px]:grid-cols-2">
        {goals.map((goal) => (
          <Panel key={goal.id} id={`goal-${goal.id}`} title={goal.name}>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-[38px] leading-none font-bold tracking-[-0.05em] tabular-nums">
                {money(goal.saved)}
              </span>
              <span className="text-[15px] text-mute tabular-nums">of {money(goal.target)}</span>
            </p>
            <div className="mt-4">
              <Meter used={goal.saved / goal.target} />
            </div>
            <p className="mt-2.5 mb-5 flex justify-between gap-3 text-sm text-ink-2">
              <span>{pace(goal, today)}</span>
              <span className="tabular-nums">{Math.floor((goal.saved / goal.target) * 100)}%</span>
            </p>
            <ActionForm action={moveGoalMoney}>
              <input type="hidden" name="id" value={goal.id} />
              <MoneyField name="amount" label="Amount" />
              <div className="flex flex-wrap gap-3">
                <ActionButton name="move" value="in">
                  Set aside
                </ActionButton>
                <ActionButton tone="quiet" name="move" value="out">
                  Take out
                </ActionButton>
              </div>
            </ActionForm>
            <Disclosure
              className="mt-3 border-t border-ink/5"
              summary={<span className="text-[15px] font-semibold">Edit goal</span>}
            >
              <GoalForm goal={goal} today={today} />
              <DeleteForm
                action={removeGoal}
                id={goal.id}
                label="Delete goal"
                question="Delete it? The money goes back to safe to spend."
              />
            </Disclosure>
          </Panel>
        ))}
        <Panel id="new-goal" title={goals.length ? "Add a goal" : "Add your first goal"}>
          <GoalForm today={today} />
        </Panel>
      </div>
    </>
  );
}
