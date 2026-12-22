import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/forms";
import { TransitionLink } from "@/components/transitions/transition-link";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Log in", description: "Log in to PayTrack." };

export default async function LoginPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <>
      <h1 className="display text-[clamp(38px,5vw,52px)]">Welcome back.</h1>
      <p className="mt-3 text-lg text-ink-2">Your number is waiting.</p>
      <LoginForm />
      <p className="mt-6 text-[15px] text-ink-2">
        New to PayTrack?{" "}
        <TransitionLink href="/signup" className="font-semibold text-brand hover:underline">
          Create an account
        </TransitionLink>
      </p>
    </>
  );
}
