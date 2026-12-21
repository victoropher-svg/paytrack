"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/use-media-query";
import { currencies } from "./currencies";
import type { BrandScene } from "./scene";
import still from "./still.webp";

/**
 * The static picture is what everyone gets first. Three.js replaces it only
 * when the visitor scrolls near, hasn't asked for less motion or less data,
 * and has a GPU that can handle it. If anything fails, the picture stays.
 */
export function BrandObject() {
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)", true);
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<BrandScene | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [currency, setCurrency] = useState(0);

  useEffect(() => {
    if (reduceMotion || wantsLessData() || !hasCapableGpu() || !container.current) return;

    let isCancelled = false;
    let isLoading = false;
    let isVisible = false;

    const tearDown = () => {
      scene.current?.dispose();
      scene.current = null;
      setIsLive(false);
      setCurrency(0);
    };

    const load = async () => {
      isLoading = true;
      try {
        const element = container.current;
        if (!element) return;
        // Only the first family. The generated fallback is a local font that many
        // phones don't have, and one missing face rejects the whole load.
        const fontFamily = getComputedStyle(element).fontFamily.split(",")[0];
        const symbols = currencies.map(({ symbol }) => symbol);
        const [{ createBrandScene }] = await Promise.all([
          import("./scene"),
          document.fonts.load(`700 320px ${fontFamily}`, symbols.join("")),
        ]);
        if (isCancelled || !canvas.current) return;
        scene.current = createBrandScene({
          canvas: canvas.current,
          symbols,
          fontFamily,
          onFlip: setCurrency,
          onContextLost: tearDown,
        });
        scene.current.setActive(isVisible);
        setIsLive(true);
      } catch {
        // A failed download or a lost context: keep the picture.
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible && !isLoading) void load();
        scene.current?.setActive(isVisible);
      },
      { rootMargin: "100px" },
    );
    observer.observe(container.current);

    return () => {
      isCancelled = true;
      observer.disconnect();
      tearDown();
    };
  }, [reduceMotion]);

  return (
    <div className="flex flex-col items-center">
      <div
        ref={container}
        role="img"
        aria-label="The PayTrack mark in 3D: a blue quarter ring sheltering a coin"
        className="relative aspect-square w-[min(340px,78vw)]"
      >
        <Image
          src={still}
          alt=""
          sizes="340px"
          className={`absolute inset-0 size-full transition-opacity duration-300 ${isLive ? "opacity-0" : ""}`}
        />
        {/* Vertical swipes still scroll the page; only sideways ones spin the object. */}
        <canvas
          ref={canvas}
          className={`absolute inset-0 size-full touch-pan-y transition-opacity duration-300 ${isLive ? "" : "pointer-events-none opacity-0"}`}
        />
      </div>
      {/* Fixed height: this sits above the pinned section. */}
      <div className="flex h-11 items-center gap-3 text-sm text-mute">
        {isLive ? (
          <>
            <button
              type="button"
              onClick={() => scene.current?.flip()}
              className="press h-9 rounded-full border border-line bg-card px-4 font-semibold text-ink"
            >
              Flip the coin
            </button>
            <span aria-live="polite" className="min-w-[10.5em] text-left tabular-nums">
              {currencies[currency].caption}
            </span>
          </>
        ) : (
          <span className="tabular-nums">$1 is ₦1,452 · £1 is ₦1,935</span>
        )}
      </div>
    </div>
  );
}

/** Asked before downloading Three.js. Software renderers count as no. */
function hasCapableGpu(): boolean {
  const context = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return context !== null;
}

function wantsLessData(): boolean {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return connection?.saveData === true;
}
