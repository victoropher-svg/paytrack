import type { Metadata } from "next";
import { PageTitle, Panel } from "@/components/dashboard/panel";
import { ActionButton, ActionForm, DeleteForm, TextField } from "@/components/ui/action-form";
import { requireDb } from "@/lib/db/open";
import { clearMoney, closeAccount, saveSettings } from "@/lib/money/actions";
import { getProfile } from "@/lib/money/data";
import { addDays, today } from "@/lib/money/dates";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { nextIncome, taxRate } = await getProfile(await requireDb());
  const isUpcoming = nextIncome && nextIncome > today();
  return (
    <>
      <PageTitle title="Settings" />
      <div className="grid items-start gap-4 min-[1201px]:grid-cols-2">
        <Panel id="numbers" title="Your numbers">
          <ActionForm action={saveSettings}>
            <TextField
              name="nextIncome"
              type="date"
              label="Next income"
              min={addDays(today(), 1)}
              hint="Safe to spend has to last until this day."
              defaultValue={isUpcoming ? nextIncome : ""}
            />
            <TextField
              name="taxRate"
              label="Tax to hold back (%)"
              inputMode="numeric"
              hint="Taken from every client payment and business sale you add from now on. Use 0 for none."
              defaultValue={String(taxRate)}
            />
            <ActionButton className="justify-self-start">Save</ActionButton>
          </ActionForm>
        </Panel>

        <Panel id="data" title="Your data">
          <p className="mb-4 text-[15px] leading-[1.55] text-ink-2">
            Download every transaction as a spreadsheet, or start again with an empty account.
          </p>
          <div className="flex flex-wrap items-start gap-3">
            {/* A plain link: this is a download, not a page to move to. */}
            <a
              href="/dashboard/export"
              download
              className="press flex h-12 items-center rounded-full border border-line bg-card px-5 text-[15px] font-semibold"
            >
              Download CSV
            </a>
            <DeleteForm
              action={clearMoney}
              label="Clear my data"
              question="Delete every account, bill, goal and transaction?"
            />
          </div>
        </Panel>

        <Panel id="close" title="Delete your PayTrack account">
          <p className="mb-4 text-[15px] leading-[1.55] text-ink-2">
            This deletes your login and everything you&apos;ve saved, straight away. It can&apos;t be undone.
          </p>
          <ActionForm action={closeAccount}>
            <TextField name="password" type="password" label="Your password" autoComplete="current-password" />
            <ActionButton tone="danger" className="justify-self-start">
              Delete everything
            </ActionButton>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
