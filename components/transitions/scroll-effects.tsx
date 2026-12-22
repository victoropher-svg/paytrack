"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { jumpFinished } from "@/lib/section-jump";

const REDUCED = "(prefers-reduced-motion: reduce)";
const STAGGER_MS = 90;

/**
 * Brings [data-reveal] elements in as they reach the screen. Only elements below
 * the first screen are ever hidden, and only by this script. So nothing blinks on
 * load, and nothing stays hidden if the script doesn't run.
 */
function startReveals() {
  const elements = document.querySelectorAll<HTMLElement>("[data-reveal]");
  const observer = new IntersectionObserver(
    (entries) => {
      let order = 0;
      for (const { target, isIntersecting, boundingClientRect } of entries) {
        const element = target as HTMLElement;
        if (element.dataset.shown === "no") {
          if (!isIntersecting && boundingClientRect.top > 0) continue;
          // Neighbours that arrive together come in one after another.
          element.style.setProperty("--reveal-delay", `${Math.min(order++, 5) * STAGGER_MS}ms`);
          element.dataset.shown = "yes";
        } else if (boundingClientRect.top > window.innerHeight) {
          element.dataset.shown = "no";
          continue;
        }
        observer.unobserve(element);
      }
    },
    // Everything above the screen counts as reached, so a fast flick or a jump can't skip anything.
    { rootMargin: "1000000px 0px -8% 0px" },
  );
  elements.forEach((element) => observer.observe(element));
  return () => {
    observer.disconnect();
    elements.forEach((element) => delete element.dataset.shown);
  };
}

/** GSAP moves things with the scroll position. Like the pinned story, it loads on the first scroll. */
function startScrollMotion() {
  const listener = new AbortController();
  let stop: (() => void) | undefined;
  let isStopped = false;

  const start = async () => {
    listener.abort();
    const { startDrift } = await import("./scroll-drift");
    await jumpFinished();
    if (!isStopped) stop = startDrift();
  };
  window.addEventListener("scroll", start, { passive: true, signal: listener.signal });
  if (window.scrollY > 0) void start();

  return () => {
    isStopped = true;
    listener.abort();
    stop?.();
  };
}

export function ScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return;
    const stops = [startReveals(), startScrollMotion()];
    return () => stops.forEach((stop) => stop());
  }, [pathname]);

  return null;
}
