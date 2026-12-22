import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ForgotPasswordForm } from "@/components/auth/forms";
import { TransitionLink } from "@/components/transitions/transition-link";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Reset your password",
  description: "Get a link to choose a new PayTrack password.",
};

export default async function ForgotPasswordPage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <>
      <h1 className="display text-[clamp(38px,5vw,52px)]">Forgot your password?</h1>
      <p className="mt-3 text-lg text-ink-2">Enter your email and we&apos;ll send a link to choose a new one.</p>
      <ForgotPasswordForm />
      <p className="mt-6 text-[15px] text-ink-2">
        Remembered it?{" "}
        <TransitionLink href="/login" className="font-semibold text-brand hover:underline">
          Log in
        </TransitionLink>
      </p>
    </>
  );
}
