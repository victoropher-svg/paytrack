import { TransitionLink } from "@/components/transitions/transition-link";
import { Mark } from "@/components/ui/logo";
import { navLinks } from "@/lib/site";
import { MobileMenu } from "./mobile-menu";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <div data-site-header className="sticky top-0 z-20 px-3 pt-3 short:pt-1.5">
      <header
        className="relative rounded-[22px] text-white shadow-[0_20px_40px_-28px_rgb(11_30_115/0.7)]"
        style={{ background: "var(--hero-bar)" }}
      >
        <div className="mx-auto flex max-w-[1416px] items-center justify-between gap-4 max-[339px]:gap-2 px-5 py-3.5 max-[339px]:px-3 min-[601px]:px-7 short:py-1.5">
          <TransitionLink href="/" className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-[11px] bg-white">
              <Mark size={22} ring="#2f54eb" coin="#0a0f1f" />
            </span>
            <span className="text-[22px] font-bold tracking-[-0.04em] max-[299px]:text-lg">paytrack</span>
          </TransitionLink>

          <nav aria-label="Main" className="hidden gap-7 text-[15px] font-medium min-[1001px]:flex">
            {navLinks.map(({ label, href }) => (
              <TransitionLink key={href} href={href} className="-my-2 py-2 transition-opacity hover:opacity-65">
                {label}
              </TransitionLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <TransitionLink
              href="/login"
              className="press hidden h-11 items-center rounded-xl border border-white/40 px-5 text-[15px] font-semibold min-[1001px]:flex"
            >
              Log in
            </TransitionLink>
            <TransitionLink
              href="/signup"
              className="press hidden h-11 items-center rounded-xl bg-white px-5 text-[15px] font-bold text-navy min-[1001px]:flex"
            >
              Get started free
            </TransitionLink>
            <MobileMenu />
          </div>
        </div>
      </header>
    </div>
  );
}
