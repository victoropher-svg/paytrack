"use client";

import { usePathname } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { TransitionLink } from "@/components/transitions/transition-link";
import { navLinks } from "@/lib/site";
import styles from "./mobile-menu.module.css";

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
        <span aria-hidden="true" className="relative flex h-[18px] w-[18px] items-center">
          <span className={styles.bar} />
          <span className={styles.bar} />
          <span className={styles.bar} />
        </span>
      </button>
      <div aria-hidden="true" data-open={isOpen} onClick={close} className={styles.backdrop} />
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        data-open={isOpen}
        inert={!isOpen}
        className={`${styles.panel} absolute inset-x-0 top-full z-30 max-h-[calc(100dvh-var(--nav-space)-12px)] overflow-y-auto overscroll-contain mt-2 rounded-[22px] px-5 pt-2 pb-5 text-lg font-semibold shadow-2xl`}
        style={{ background: "var(--hero-bar)" }}
      >
        <ul>
          {navLinks.map(({ label, href }, order) => (
            <li
              key={href}
              className={`${styles.item} border-b border-white/15`}
              style={{ "--order": order } as CSSProperties}
            >
              <TransitionLink href={href} onClick={close} className="block py-3">
                {label}
              </TransitionLink>
            </li>
          ))}
        </ul>
        <div
          className={`${styles.item} mt-4 grid grid-cols-2 gap-2`}
          style={{ "--order": navLinks.length } as CSSProperties}
        >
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
