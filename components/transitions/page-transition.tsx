"use client";

import { LazyMotion, useReducedMotion } from "framer-motion";
import * as m from "framer-motion/m";
import { useRouter } from "next/navigation";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { Mark } from "@/components/ui/logo";

/**
 * Page transitions as a curtain above the page, rather than an exit animation
 * on the page itself. The App Router swaps routes in place, so animating the
 * old page out means freezing Next's private router context. A curtain needs
 * nothing private, and it never puts a transform around the pinned section.
 *
 *   idle → cover (curtain rises) → route changes underneath → reveal → idle
 */
type Phase = "idle" | "cover" | "loading" | "reveal";

const NavigateContext = createContext<((href: string) => boolean) | null>(null);

/** Returns a function that starts a transition, or `false` if the link should navigate normally. */
export function useTransitionNavigate() {
  const navigate = use(NavigateContext);
  if (!navigate) throw new Error("useTransitionNavigate must be used inside <PageTransition>");
  return navigate;
}

const loadFeatures = () => import("./motion-features").then((module) => module.default);

const EASE = [0.76, 0, 0.24, 1] as const;

const curtain = {
  idle: { y: "100%", transition: { duration: 0 } },
  cover: { y: "0%", transition: { duration: 0.45, ease: EASE } },
  loading: { y: "0%", transition: { duration: 0 } },
  reveal: { y: "-100%", transition: { duration: 0.55, ease: EASE } },
};

export function PageTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [isRouting, startRouting] = useTransition();
  const destination = useRef<string | null>(null);

  const navigate = useCallback(
    (href: string) => {
      if (reduceMotion) return false;
      if (destination.current) return true; // Already on the way somewhere.
      destination.current = href;
      router.prefetch(href);
      setPhase("cover");
      return true;
    },
    [reduceMotion, router],
  );

  // The new route has committed once React finishes the routing transition.
  const hasArrived = phase === "loading" && !isRouting;
  useEffect(() => {
    if (!hasArrived) return;
    const frame = requestAnimationFrame(() => setPhase("reveal"));
    return () => cancelAnimationFrame(frame);
  }, [hasArrived]);

  const onAnimationComplete = (finished: unknown) => {
    if (finished === "cover" && destination.current) {
      const href = destination.current;
      startRouting(() => router.push(href));
      setPhase("loading");
    }
    if (finished === "reveal") {
      destination.current = null;
      setPhase("idle");
    }
  };

  const value = useMemo(() => navigate, [navigate]);

  return (
    <NavigateContext value={value}>
      {children}
      <LazyMotion features={loadFeatures} strict>
        <m.div
          aria-hidden="true"
          data-transition={phase}
          className="fixed inset-0 z-50 grid place-items-center"
          style={{ background: "var(--hero-bar)", visibility: phase === "idle" ? "hidden" : "visible" }}
          variants={curtain}
          initial="idle"
          animate={phase}
          onAnimationComplete={onAnimationComplete}
        >
          <Mark size={96} />
        </m.div>
      </LazyMotion>
    </NavigateContext>
  );
}
