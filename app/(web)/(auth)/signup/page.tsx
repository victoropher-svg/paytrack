import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignupForm } from "@/components/auth/forms";
import { TransitionLink } from "@/components/transitions/transition-link";
import { asIncomeKind } from "@/lib/income";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create an account",
  description: "Create a PayTrack account and open your dashboard.",
};

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  if (await getSession()) redirect("/dashboard");
  return (
    <>
      <h1 className="display text-[clamp(38px,5vw,52px)]">Start with one honest number.</h1>
      <p className="mt-3 text-lg text-ink-2">Free, and no card needed.</p>
      <SignupForm incomeKind={asIncomeKind((await searchParams).as)} />
      <p className="mt-6 text-[15px] text-ink-2">
        Already have an account?{" "}
        <TransitionLink href="/login" className="font-semibold text-brand hover:underline">
          Log in
        </TransitionLink>
      </p>
    </>
  );
}
