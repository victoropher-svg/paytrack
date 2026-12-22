import { ActionButton, ActionForm, SelectField, TextField } from "@/components/ui/action-form";
import { saveAccount } from "@/lib/money/actions";
import { currencies, currencyIds } from "@/lib/money/currency";
import type { Account } from "@/lib/money/types";

const options = currencyIds.map((id) => ({ value: id, label: currencies[id].label, isForeign: id !== "NGN" }));

export function AccountForm({ account }: { account?: Account }) {
  const isForeign = account && account.currency !== "NGN";
  return (
    <ActionForm action={saveAccount} className="group/form grid gap-4">
      {account && <input type="hidden" name="id" value={account.id} />}
      <div className="grid gap-4 min-[601px]:grid-cols-2">
        <TextField
          name="name"
          label="Account name"
          placeholder="GTBank Current"
          maxLength={60}
          defaultValue={account?.name}
        />
        {!account && <SelectField name="currency" label="Currency" options={options} defaultValue="NGN" />}
        <TextField
          name="balance"
          label={account ? `Balance today (${currencies[account.currency].symbol})` : "Balance today"}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0"
          defaultValue={account && String(account.balance / 100)}
        />
        {/* CSS shows this once a foreign currency is picked, so it works without JavaScript. */}
        <div className={isForeign ? "" : "hidden group-has-[[data-foreign]:checked]/form:block"}>
          <TextField
            name="rate"
            label="Rate today (₦ for one)"
            inputMode="decimal"
            autoComplete="off"
            placeholder="1,520"
            hint="Counts this balance towards safe to spend. Past payments keep their own rates."
            defaultValue={account?.rate ? String(account.rate / 100) : undefined}
          />
        </div>
      </div>
      <ActionButton className="justify-self-start">{account ? "Save" : "Add account"}</ActionButton>
    </ActionForm>
  );
}
