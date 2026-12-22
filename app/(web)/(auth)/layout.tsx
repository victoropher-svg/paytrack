import Image from "next/image";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { TransitionLink } from "@/components/transitions/transition-link";
import { ArrowIcon } from "@/components/ui/icons";
import { Highlighted } from "@/components/ui/highlighted";
import { Mark } from "@/components/ui/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-app lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col px-5 py-5 min-[601px]:px-10 min-[601px]:py-7">
        <header className="flex items-center justify-between">
          <TransitionLink href="/" className="flex items-center gap-2.5">
            <span className="brand-fill grid size-9 place-items-center rounded-[11px]">
              <Mark size={22} />
            </span>
            <span className="text-[22px] font-bold tracking-[-0.04em]">paytrack</span>
          </TransitionLink>
          <ThemeToggle className="border-line bg-card" />
        </header>
        <main className="mx-auto my-auto w-full max-w-[420px] py-12 short:py-4">
          <TransitionLink
            href="/"
            className="group mb-8 inline-flex short:mb-2 h-11 items-center gap-2 text-[15px] font-semibold text-ink-2 transition-colors hover:text-ink"
          >
            <span className="rotate-180 transition-transform group-hover:-translate-x-1">
              <ArrowIcon size={16} />
            </span>
            Back to website
          </TransitionLink>
          {children}
        </main>
      </div>

      {/* The onboarding artboard, given a side of its own. */}
      <aside className="relative m-3 hidden overflow-hidden rounded-[32px] bg-[var(--hero-page)] lg:block">
        <div
          aria-hidden="true"
          className="absolute -top-[300px] left-[38%] h-[1700px] w-[340px] -rotate-36 opacity-80 dark:opacity-60"
          style={{
            background:
              "linear-gradient(180deg, rgb(74 123 255 / 0) 0%, #c7d5ff 26%, #7fa2ff 50%, #9fe0ff 78%, rgb(159 224 255 / 0.1) 100%)",
          }}
        />
        <p className="display relative px-10 pt-12 text-[clamp(40px,4.4vw,68px)]">
          <Highlighted text="Know what's yours to spend." highlight="yours" />
        </p>
        <Image
          src="/images/hero.webp"
          alt=""
          width={967}
          height={1350}
          sizes="50vw"
          className="absolute inset-x-0 bottom-0 mx-auto h-[68%] w-auto object-contain object-bottom"
        />
      </aside>
    </div>
  );
}
