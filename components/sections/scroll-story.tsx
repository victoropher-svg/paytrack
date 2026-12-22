"use client";

import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import type { ScrollStorySection } from "@/lib/content/types";
import { naira } from "@/lib/format";
import { jumpFinished } from "@/lib/section-jump";
import { runningBalances } from "@/lib/story";
import styles from "./scroll-story.module.css";

export function ScrollStory(story: ScrollStorySection) {
  const root = useRef<HTMLElement>(null);
  const balances = useMemo(() => runningBalances(story), [story]);
  const finalBalance = balances[balances.length - 1];

  const beats = [
    { key: "opening", heading: story.openingHeading, body: story.openingBody },
    ...story.deductions.map(({ _key, heading, body }) => ({ key: _key, heading, body })),
    { key: "closing", heading: story.closingHeading, body: story.closingBody },
  ];

  // GSAP takes real time to set up, so it stays out of the page load. The first
  // touch, scroll or key press starts it, well before anyone reaches the story.
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const listeners = new AbortController();
    let stop: (() => void) | undefined;
    let isUnmounted = false;

    const start = async () => {
      listeners.abort();
      const { startStory } = await import("./story-timeline");
      await jumpFinished();
      if (!isUnmounted) stop = startStory(section, balances);
    };

    for (const event of ["pointerdown", "wheel", "keydown", "scroll"]) {
      window.addEventListener(event, start, { passive: true, signal: listeners.signal });
    }
    // Already scrolled: a link straight to a section, or the back button.
    if (window.scrollY > 0) void start();

    return () => {
      isUnmounted = true;
      listeners.abort();
      stop?.();
    };
  }, [balances]);

  return (
    // GSAP moves the stage into a spacer, so React must only ever remove this outer element.
    <section
      ref={root}
      id={story.anchor ?? undefined}
      aria-label={story.closingHeading}
      className={`${styles.story} mt-6`}
      style={{ "--beats": beats.length } as CSSProperties}
    >
      <div data-stage className={styles.stage}>
        <div className="wrap">
          <div className={styles.panel}>
            <div>
              <p className="eyebrow">{story.eyebrow}</p>
              <div className={`${styles.beats} mt-4`}>
                {beats.map(({ key, heading, body }) => (
                  <div key={key} data-beat className={styles.beat}>
                    <h3 className="display">{heading}</h3>
                    <p className="mt-3 max-w-[440px] text-[17px] leading-[1.55] text-ink-2">{body}</p>
                  </div>
                ))}
              </div>
              <div aria-hidden="true" className={`${styles.progress} mt-6 gap-1.5 min-[901px]:mt-10`}>
                {beats.map(({ key }) => (
                  <span key={key} className="h-1.5 w-8 overflow-hidden rounded-full bg-chip">
                    <span data-dot className="block size-full origin-left rounded-full bg-royal" />
                  </span>
                ))}
              </div>
            </div>

            <Receipt story={story} finalBalance={finalBalance} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Receipt({ story, finalBalance }: { story: ScrollStorySection; finalBalance: number }) {
  const share = (amount: number) => `${(amount / story.openingAmount) * 100}%`;

  return (
    <div className="floating mx-auto flex w-full max-w-[500px] gap-4 max-[339px]:gap-3 rounded-[26px] p-4.5 max-[339px]:p-3.5 min-[601px]:p-6.5">
      {/* The balance as a stack: every deduction takes its slice off the top. */}
      <div aria-hidden="true" className="flex w-8 flex-none flex-col gap-1 min-[601px]:mr-1 min-[601px]:w-14">
        {story.deductions.map(({ _key, amount }) => (
          <span
            key={_key}
            data-slice
            className="origin-bottom rounded-lg bg-[#9fb4ff]"
            style={{ height: share(amount), minHeight: 10 }}
          />
        ))}
        <span className="brand-fill flex-1 rounded-lg" />
      </div>

      <div className="min-w-0 flex-1">
        <p
          data-amount
          className="brand-text w-fit text-[clamp(34px,4vw,52px)] max-[339px]:text-[28px] leading-none font-bold tracking-[-0.05em] whitespace-nowrap tabular-nums"
        >
          {naira(finalBalance)}
        </p>
        <div className="mt-2 grid text-sm text-mute">
          <p data-caption aria-hidden="true" className={`${styles.soFar} col-start-1 row-start-1`}>
            so far
          </p>
          <p data-caption className="col-start-1 row-start-1">
            {story.closingLabel}
          </p>
        </div>
        <dl className="mt-4 text-[13px] min-[601px]:mt-5 min-[601px]:text-[15px]">
          <ReceiptRow label={story.openingLabel} amount={story.openingAmount} />
          {story.deductions.map(({ _key, label, amount }) => (
            <ReceiptRow key={_key} label={label} amount={-amount} animated />
          ))}
        </dl>
      </div>
    </div>
  );
}

function ReceiptRow({ label, amount, animated }: { label: string; amount: number; animated?: boolean }) {
  return (
    <div
      data-row={animated ? "" : undefined}
      className="flex flex-wrap justify-between gap-x-3 border-t border-line py-2.5"
    >
      <dt className="text-ink-2">{label}</dt>
      <dd className="font-semibold whitespace-nowrap tabular-nums">{naira(amount)}</dd>
    </div>
  );
}
