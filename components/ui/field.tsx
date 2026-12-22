"use client";

import { useId, useState, type ComponentProps } from "react";
import { useFormStatus } from "react-dom";
import { ArrowIcon } from "@/components/ui/icons";

export const controlClass =
  "h-14 w-full rounded-2xl border border-field bg-card px-4 text-base transition-colors hover:border-mute focus-visible:outline-offset-0 aria-invalid:border-down";

export type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  name: string;
  label: string;
  error?: string;
  hint?: string;
};

export function Field({ name, label, error, hint, type = "text", ...input }: FieldProps) {
  const [isRevealed, setIsRevealed] = useState(false);
  const id = useId();
  const isPassword = type === "password";
  const note = error ?? hint;

  return (
    <div>
      <label htmlFor={id} className="text-[15px] font-semibold">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          name={name}
          type={isPassword && isRevealed ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`${controlClass} ${isPassword ? "pr-20" : ""}`}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={isRevealed ? "Hide password" : "Show password"}
            onClick={() => setIsRevealed(!isRevealed)}
            className="absolute inset-y-1.5 right-1.5 rounded-xl px-3.5 text-sm font-semibold text-brand"
          >
            {isRevealed ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {note && (
        <p id={`${id}-note`} className={`mt-2 text-sm ${error ? "font-medium text-down" : "text-mute"}`}>
          {note}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="press brand-fill group flex h-15 w-full items-center justify-between rounded-[18px] pr-1.5 pl-6 font-bold text-white shadow-[0_18px_36px_-18px_rgb(47_84_235/0.8)] disabled:opacity-70"
    >
      {pending ? pendingLabel : label}
      <span className="grid size-12 place-items-center rounded-[14px] bg-white text-navy transition-transform group-hover:translate-x-0.5">
        <ArrowIcon size={18} />
      </span>
    </button>
  );
}

/** A live region, so screen readers hear a failure that only changes text on the page. */
export function FormMessage({ children }: { children?: string }) {
  return (
    <div role="alert">
      {children && (
        <p className="rounded-2xl border border-down/30 bg-down/8 px-4 py-3 text-[15px] font-medium text-down">
          {children}
        </p>
      )}
    </div>
  );
}
