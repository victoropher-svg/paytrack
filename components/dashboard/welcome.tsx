import { ActionButton, ActionForm, MoneyField, TextField } from "@/components/ui/action-form";
import { loadSample, saveAccount } from "@/lib/money/actions";
import { PageTitle, Panel } from "./panel";

export function Welcome({ name }: { name: string }) {
  return (
    <>
      <PageTitle title={`Welcome, ${name}.`}>
        Start with where your money is now. Everything else builds on that one number.
      </PageTitle>
      <div className="grid items-start gap-4 min-[1201px]:grid-cols-2">
        <Panel id="first-account" title="Add your first account">
          <ActionForm action={saveAccount}>
            <TextField name="name" label="Account name" placeholder="GTBank Current" maxLength={60} />
            <MoneyField name="balance" label="Balance today" />
            <ActionButton>Add account</ActionButton>
          </ActionForm>
        </Panel>
        <Panel id="sample" title="Just looking around?">
          <p className="mb-5 text-[15px] leading-[1.55] text-ink-2">
            Fill your account with six months of a made-up freelancer&apos;s money. You can change any of it, and delete
            it all in Settings.
          </p>
          <ActionForm action={loadSample}>
            <ActionButton tone="quiet">Use sample data</ActionButton>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
