"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { jumpToSection } from "@/lib/section-jump";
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
          window.history.pushState(null, "", `#${hash}`);
          jumpToSection(target);
          return;
        }

        if (navigate(href)) event.preventDefault();
      }}
      {...props}
    />
  );
}
