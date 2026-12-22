"use client";

import { useActionState } from "react";
import { TransitionLink } from "@/components/transitions/transition-link";
import { logIn, requestPasswordReset, signUp } from "@/lib/auth/actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validate";
import type { IncomeKind } from "@/lib/income";
import { Field, FormMessage, SubmitButton } from "@/components/ui/field";

const formClass = "mt-8 grid gap-5";

export function LoginForm() {
  const [{ message, errors, values }, action] = useActionState(logIn, {});
  return (
    <form action={action} noValidate className={formClass}>
      <FormMessage>{message}</FormMessage>
      <Field
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        defaultValue={values?.email}
        error={errors?.email}
      />
      <div>
        <Field
          name="password"
          type="password"
          label="Password"
          autoComplete="current-password"
          required
          error={errors?.password}
        />
        <TransitionLink
          href="/forgot-password"
          className="mt-2 inline-block py-1 text-sm font-semibold text-brand hover:underline"
        >
          Forgot your password?
        </TransitionLink>
      </div>
      <SubmitButton label="Log in" pendingLabel="Logging in…" />
    </form>
  );
}

export function SignupForm({ incomeKind }: { incomeKind: IncomeKind | null }) {
  const [{ message, errors, values }, action] = useActionState(signUp, {});
  return (
    <form action={action} noValidate className={formClass}>
      {incomeKind && <input type="hidden" name="incomeKind" value={incomeKind} />}
      <FormMessage>{message}</FormMessage>
      <Field
        name="name"
        label="Name"
        autoComplete="name"
        maxLength={60}
        required
        defaultValue={values?.name}
        error={errors?.name}
      />
      <Field
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        defaultValue={values?.email}
        error={errors?.email}
      />
      <Field
        name="password"
        type="password"
        label="Password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD_LENGTH}
        required
        hint={`At least ${MIN_PASSWORD_LENGTH} characters. Don't reuse one from another site.`}
        error={errors?.password}
      />
      <SubmitButton label="Create account" pendingLabel="Creating your account…" />
    </form>
  );
}

export function ForgotPasswordForm() {
  const [{ message, errors, values, isSent }, action] = useActionState(requestPasswordReset, {});
  if (isSent) {
    return (
      <p role="status" className="mt-8 rounded-2xl border border-line bg-card p-5 leading-[1.6] text-ink-2">
        If <strong className="text-ink">{values?.email}</strong> has an account, a reset link is on its way. Check your
        spam folder too.
      </p>
    );
  }
  return (
    <form action={action} noValidate className={formClass}>
      <FormMessage>{message}</FormMessage>
      <Field
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        required
        defaultValue={values?.email}
        error={errors?.email}
      />
      <SubmitButton label="Send reset link" pendingLabel="Sending…" />
    </form>
  );
}
