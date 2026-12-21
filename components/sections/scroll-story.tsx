"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMemo, useRef } from "react";
import type { ScrollStorySection } from "@/lib/content/types";
import { naira } from "@/lib/format";
import { runningBalances } from "@/lib/story";
import styles from "./scroll-story.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Reduced motion and very short screens keep the static layout. */
const CAN_PIN = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";

/** Scroll distance per beat, as a share of the screen height. */
const SCROLL_PER_BEAT = 0.7;

export function ScrollStory(story: ScrollStorySection) {
  const root = useRef<HTMLElement>(null);
  const balances = useMemo(() => runningBalances(story), [story]);
  const finalBalance = balances[balances.length - 1];

  const beats = [
    { key: "opening", heading: story.openingHeading, body: story.openingBody },
    ...story.deductions.map(({ _key, heading, body }) => ({ key: _key, heading, body })),
    { key: "closing", heading: story.closingHeading, body: story.closingBody },
  ];

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add(CAN_PIN, () => {
        const select = gsap.utils.selector(root);
        const [stage] = select<HTMLElement>("[data-stage]");
        const [amount] = select<HTMLElement>("[data-amount]");
        const beatElements = select<HTMLElement>("[data-beat]");
        // The rules between rows stay put; only what's written on them moves.
        const rows = select<HTMLElement>("[data-row]").map((row) => [...row.children]);
        const slices = select<HTMLElement>("[data-slice]");
        const dots = select<HTMLElement>("[data-dot]");
        const captions = select<HTMLElement>("[data-caption]");

        stage.dataset.live = "";

        const counter = { value: balances[0] };
        const showCounter = () => {
          amount.textContent = naira(counter.value);
        };
        showCounter();

        gsap.set(beatElements.slice(1), { autoAlpha: 0, y: 48 });
        gsap.set(rows.flat(), { autoAlpha: 0, x: 32 });
        gsap.set(captions[1], { autoAlpha: 0 });
        gsap.set(dots.slice(1), { scaleX: 0 });

        const timeline = gsap.timeline({
          defaults: { ease: "power2.out", duration: 0.45 },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * SCROLL_PER_BEAT * beatElements.length}`,
            pin: true,
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        });

        // Each beat owns one unit of timeline: swap the copy, then move the money.
        for (let beat = 1; beat < beatElements.length; beat++) {
          const at = beat - 0.35;
          timeline
            .to(beatElements[beat - 1], { autoAlpha: 0, y: -48, duration: 0.25, ease: "power2.in" }, at)
            .to(beatElements[beat], { autoAlpha: 1, y: 0 }, at + 0.2)
            .to(dots[beat], { scaleX: 1, ease: "none" }, at + 0.1);

          const deduction = beat - 1;
          if (deduction < rows.length) {
            timeline
              .to(rows[deduction], { autoAlpha: 1, x: 0 }, at + 0.2)
              .to(slices[deduction], { scaleY: 0, autoAlpha: 0 }, at + 0.25)
              .to(counter, { value: balances[beat], ease: "none", onUpdate: showCounter }, at + 0.25);
          } else {
            timeline
              .to(captions[0], { autoAlpha: 0, duration: 0.2 }, at + 0.1)
              .to(captions[1], { autoAlpha: 1, duration: 0.2 }, at + 0.3)
              .fromTo(amount, { scale: 1 }, { scale: 1.12, transformOrigin: "left center" }, at + 0.3);
          }
        }
        // Hold on the answer before letting the page go.
        timeline.to({}, { duration: 0.5 });

        // The pin adds height, so a link straight to a later section would land short.
        const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
        if (target) requestAnimationFrame(() => target.scrollIntoView());

        return () => {
          delete stage.dataset.live;
          amount.textContent = naira(finalBalance);
        };
      });
    },
    { scope: root, dependencies: [balances], revertOnUpdate: true },
  );

  return (
    // GSAP moves the stage into a spacer, so React must only ever remove this outer element.
    <section ref={root} id={story.anchor ?? undefined} aria-label={story.closingHeading} className="mt-6">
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
    <div className="floating mx-auto flex w-full max-w-[500px] gap-4 rounded-[26px] p-4.5 min-[601px]:p-6.5">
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
          className="brand-text w-fit text-[clamp(34px,4vw,52px)] leading-none font-bold tracking-[-0.05em] whitespace-nowrap tabular-nums"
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
    <div data-row={animated ? "" : undefined} className="flex justify-between gap-3 border-t border-line py-2.5">
      <dt className="text-ink-2">{label}</dt>
      <dd className="font-semibold whitespace-nowrap tabular-nums">{naira(amount)}</dd>
    </div>
  );
}
