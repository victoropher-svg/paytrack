"use client";

import { createContext, use, useActionState, useId, useState, type ComponentProps, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/money/form";
import { controlClass, Field, FormMessage, type FieldProps } from "./field";

type Action = (previous: FormState, form: FormData) => Promise<FormState>;

const StateContext = createContext<FormState>({});

/** A form tied to a server action. The fields inside find their own errors and refill themselves after a mistake. */
export function ActionForm({
  action,
  children,
  className = "grid gap-4",
}: {
  action: Action;
  children: ReactNode;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <StateContext value={state}>
      <form action={formAction} noValidate className={className}>
        <FormMessage>{state.message}</FormMessage>
        {children}
        <p role="status" className="text-sm font-semibold text-up empty:hidden">
          {state.saved}
        </p>
      </form>
    </StateContext>
  );
}

/** What a field should show: what was typed before a mistake, or its starting value. */
export const useFieldState = (name: string, initial?: string) => {
  const { errors, values } = use(StateContext);
  return { error: errors?.[name], value: values?.[name] ?? initial };
};

export function TextField({
  defaultValue,
  ...props
}: Omit<FieldProps, "error" | "defaultValue"> & { defaultValue?: string }) {
  const { error, value } = useFieldState(props.name, defaultValue);
  return <Field {...props} error={error} defaultValue={value} />;
}

export const MoneyField = (props: ComponentProps<typeof TextField>) => (
  <TextField inputMode="decimal" autoComplete="off" placeholder="0" {...props} label={`${props.label} (₦)`} />
);

export type Option = { value: string; label: string; isForeign?: boolean };

export function SelectField({
  name,
  label,
  options,
  defaultValue,
}: {
  name: string;
  label: string;
  options: Option[];
  defaultValue?: string;
}) {
  const id = useId();
  const { error, value } = useFieldState(name, defaultValue);
  return (
    <div>
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
      </label>
      {/* The key matters: a select that's already on the page ignores a new default value. */}
      <select
        key={value}
        id={id}
        name={name}
        defaultValue={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-note` : undefined}
        className={`${controlClass} select-arrow mt-2`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} data-foreign={option.isForeign || undefined}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-note`} className="mt-2 text-sm font-medium text-down">
          {error}
        </p>
      )}
    </div>
  );
}

export function ActionButton({
  children,
  tone = "main",
  className = "",
  ...props
}: ComponentProps<"button"> & { tone?: "main" | "quiet" | "danger" }) {
  const { pending } = useFormStatus();
  const tones = {
    main: "brand-fill text-white",
    quiet: "border border-line bg-card",
    danger: "border border-down/40 text-down",
  };
  return (
    <button
      type="submit"
      disabled={pending}
      className={`press h-12 rounded-full px-5 text-[15px] font-semibold disabled:opacity-60 ${tones[tone]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** Deleting takes two taps. Without JavaScript the first one is enough. */
export function DeleteForm({
  action,
  id,
  label = "Delete",
  question = "Delete this for good?",
}: {
  action: Action;
  id?: string;
  label?: string;
  question?: string;
}) {
  const [isAsking, setIsAsking] = useState(false);
  return (
    <ActionForm action={action} className="flex flex-wrap items-center gap-3">
      {id && <input type="hidden" name="id" value={id} />}
      {isAsking && (
        <span role="status" className="text-sm font-medium">
          {question}
        </span>
      )}
      <ActionButton
        key={String(isAsking)}
        tone="danger"
        autoFocus={isAsking}
        onClick={(event) => {
          if (isAsking) return;
          event.preventDefault();
          setIsAsking(true);
        }}
      >
        {isAsking ? "Yes, delete" : label}
      </ActionButton>
      {isAsking && (
        <button type="button" onClick={() => setIsAsking(false)} className="h-12 px-3 text-[15px] font-semibold">
          Keep
        </button>
      )}
    </ActionForm>
  );
}
