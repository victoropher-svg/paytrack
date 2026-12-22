"use client";

import { useState } from "react";
import {
  ActionButton,
  ActionForm,
  MoneyField,
  SelectField,
  TextField,
  useFieldState,
  type Option,
} from "@/components/ui/action-form";
import { money } from "@/lib/format";
import { saveTransaction } from "@/lib/money/actions";
import { expenseCategories, incomeCategories } from "@/lib/money/categories";
import { taxEffect } from "@/lib/money/effects";
import { parseMoney } from "@/lib/money/form";
import type { Account, Transaction, TransactionKind } from "@/lib/money/types";

const kinds: { value: TransactionKind; label: string }[] = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "transfer", label: "Transfer" },
];
const toOptions = (labels: Record<string, string>): Option[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

type TransactionFormProps = {
  id: string;
  accounts: Account[];
  today: string;
  kind: TransactionKind;
  /** The transaction being corrected, if this isn't a new one. */
  old?: Transaction;
  /** For the running preview. Left out when correcting. */
  preview?: { safe: number; taxRate: number };
};

/**
 * All three kinds are on the page and CSS shows one, so changing your mind keeps
 * what you typed, and the form works without JavaScript.
 */
export function TransactionForm({ id, accounts, today, kind, old, preview }: TransactionFormProps) {
  const accountOptions = accounts.map(({ id, name, balance }) => ({ value: id, label: `${name} · ${money(balance)}` }));
  return (
    <ActionForm action={saveTransaction} className="group/form grid gap-5">
      <input type="hidden" name="id" value={id} />
      {old && <input type="hidden" name="isEdit" value="1" />}

      <Kinds initial={kind} />

      <div>
        <MoneyField name="amount" label="Amount" autoFocus={!old} defaultValue={old && String(old.amount / 100)} />
        {preview && <Preview {...preview} />}
      </div>

      <div className="hidden group-has-[[value=expense]:checked]/form:block">
        <SelectField
          name="expenseCategory"
          label="Category"
          options={toOptions(expenseCategories)}
          defaultValue={old?.kind === "expense" ? old.category! : "food"}
        />
      </div>
      <div className="hidden group-has-[[value=income]:checked]/form:block">
        <SelectField
          name="incomeCategory"
          label="Category"
          options={toOptions(incomeCategories)}
          defaultValue={old?.kind === "income" ? old.category! : "client"}
        />
      </div>

      <div className="grid gap-5 min-[601px]:grid-cols-2">
        <SelectField name="account" label="Account" options={accountOptions} defaultValue={old?.account} />
        <div className="hidden group-has-[[value=transfer]:checked]/form:block">
          <SelectField
            name="toAccount"
            label="To"
            options={accountOptions}
            defaultValue={old?.toAccount ?? accounts[1]?.id}
          />
        </div>
        <TextField name="date" type="date" label="Date" max={today} defaultValue={old?.date ?? today} />
      </div>
      <TextField
        name="note"
        label="Note (optional)"
        placeholder="Shoprite, invoice 14…"
        maxLength={60}
        defaultValue={old?.note}
      />

      <div className="flex flex-wrap gap-3">
        <ActionButton className="flex-1">Save</ActionButton>
        {!old && (
          <ActionButton tone="quiet" name="then" value="another">
            Save and add another
          </ActionButton>
        )}
      </div>
    </ActionForm>
  );
}

function Kinds({ initial }: { initial: TransactionKind }) {
  const { value: chosen } = useFieldState("kind", initial);
  return (
    // Like the selects, this needs the key: React resets a form after a mistake.
    <fieldset key={chosen} className="grid grid-cols-3 rounded-full bg-ink/6 p-1">
      <legend className="sr-only">Type</legend>
      {kinds.map(({ value, label }) => (
        <label
          key={value}
          className="grid h-11 place-items-center rounded-full text-sm font-semibold text-ink-2 transition-colors has-checked:bg-ink has-checked:text-app has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#4a7bff]"
        >
          <input type="radio" name="kind" value={value} defaultChecked={value === chosen} className="sr-only" />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

/** Reads the form it sits in, so the fields above don't need to know about it. */
function Preview({ safe, taxRate }: { safe: number; taxRate: number }) {
  const [text, setText] = useState("");

  const watch = (element: HTMLParagraphElement | null) => {
    const form = element?.closest("form");
    if (!form) return;
    const update = () => {
      const data = new FormData(form);
      const kind = data.get("kind") as TransactionKind;
      const amount = parseMoney(String(data.get("amount"))) ?? 0;
      const category = String(data.get(kind === "income" ? "incomeCategory" : "expenseCategory"));
      if (amount <= 0) return setText("");
      if (kind === "transfer") return setText("Moves money between your accounts. Not counted as spending.");
      // The tax pot can't drop below zero, but that's too fine a point for a preview.
      const after = safe + (kind === "income" ? amount : -amount) - taxEffect(kind, category, amount, taxRate);
      setText(`Leaves ${money(after)} safe to spend.`);
    };
    // "change" also catches the type and category; the timeout lets React finish first.
    const later = () => setTimeout(update);
    form.addEventListener("input", later);
    form.addEventListener("change", later);
    return () => {
      form.removeEventListener("input", later);
      form.removeEventListener("change", later);
    };
  };

  return (
    <p ref={watch} aria-live="polite" className="mt-2 min-h-5 text-sm text-mute">
      {text}
    </p>
  );
}
