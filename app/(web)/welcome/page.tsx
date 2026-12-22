import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { WelcomeForm } from "@/components/auth/welcome-form";
import { TransitionLink } from "@/components/transitions/transition-link";
import { Highlighted } from "@/components/ui/highlighted";
import { Mark } from "@/components/ui/logo";
import { getSession } from "@/lib/auth/session";
import styles from "./welcome.module.css";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };

/** Where the installed app opens. Anyone still logged in goes straight to their money. */
export default async function WelcomePage() {
  if (await getSession()) redirect("/dashboard");
  return (
    <main id="main" className={styles.screen}>
      <div aria-hidden="true" className={styles.band} />

      <div className={styles.content}>
        <p className="flex items-center gap-2.5">
          <span className="brand-fill grid size-9 place-items-center rounded-[11px]">
            <Mark size={22} />
          </span>
          <span className="text-[22px] font-bold tracking-[-0.04em]">paytrack</span>
        </p>

        <div className={`${styles.photo} enter`}>
          <p aria-hidden="true" className={styles.ghost}>
            PAYTRACK
          </p>
          <Image src="/images/hero.webp" alt="" fill preload sizes="340px" className="object-contain object-bottom" />
        </div>

        <h1 className="display enter mt-3.5 text-[38px] leading-none [--enter-delay:80ms]">
          <Highlighted text="Know what's yours to spend." highlight="yours" />
        </h1>

        <WelcomeForm />

        <p className="mt-2 text-center text-[15px] text-ink-2">
          Been here before?{" "}
          <TransitionLink href="/login" className="inline-block px-1 py-3 font-semibold text-brand hover:underline">
            Log in
          </TransitionLink>
        </p>
      </div>
    </main>
  );
}
