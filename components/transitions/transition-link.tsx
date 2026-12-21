"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { useTransitionNavigate } from "./page-transition";

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

/**
 * A normal Next.js link that plays the page transition. `onNavigate` only fires
 * for real client navigations, so new-tab clicks and external links are untouched.
 */
export function TransitionLink({ href, ...props }: TransitionLinkProps) {
  const pathname = usePathname();
  const navigate = useTransitionNavigate();

  return (
    <Link
      href={href}
      onNavigate={(event) => {
        const [path, hash] = href.split("#");

        if (!path || path === pathname) {
          const target = hash ? document.getElementById(hash) : null;
          if (!target) return;
          event.preventDefault();
          scrollToSection(target, `#${hash}`);
          return;
        }

        if (navigate(href)) event.preventDefault();
      }}
      {...props}
    />
  );
}

function scrollToSection(target: HTMLElement, hash: string) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.history.pushState(null, "", hash);
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  // Move the keyboard too, or the next Tab would start back at the link.
  target.setAttribute("tabindex", "-1");
  target.style.outline = "none";
  target.focus({ preventScroll: true });
}
