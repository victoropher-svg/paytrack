"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { TransitionLink } from "@/components/transitions/transition-link";
import { MenuIcon } from "@/components/ui/icons";
import { navLinks } from "@/lib/site";

export function MobileMenu() {
  const pathname = usePathname();
  // Remember which page it was opened on, so arriving somewhere new closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const isOpen = openOn === pathname;
  const close = () => setOpenOn(null);

  return (
    <div className="min-[1001px]:hidden" onKeyDown={(event) => event.key === "Escape" && close()}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        aria-label="Menu"
        onClick={() => setOpenOn(isOpen ? null : pathname)}
        className="grid size-11 place-items-center rounded-full border border-white/30 bg-white/8 text-white"
      >
        <MenuIcon size={18} />
      </button>
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!isOpen}
        className="absolute inset-x-0 top-full z-30 mt-2 rounded-[22px] px-5 pt-2 pb-5 text-lg font-semibold shadow-2xl"
        style={{ background: "var(--hero-bar)" }}
      >
        <ul>
          {navLinks.map(({ label, href }) => (
            <li key={href} className="border-b border-white/15">
              <TransitionLink href={href} onClick={close} className="block py-3">
                {label}
              </TransitionLink>
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <TransitionLink
            href="/login"
            onClick={close}
            className="grid h-13 place-items-center rounded-[14px] border border-white/40"
          >
            Log in
          </TransitionLink>
          <TransitionLink
            href="/signup"
            onClick={close}
            className="grid h-13 place-items-center rounded-[14px] bg-white text-navy"
          >
            Get started
          </TransitionLink>
        </div>
      </nav>
    </div>
  );
}
