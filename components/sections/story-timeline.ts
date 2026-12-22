import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { naira } from "@/lib/format";

gsap.registerPlugin(ScrollTrigger);

/**
 * Reduced motion and short screens keep the static layout. Phones need more height,
 * because the panel stacks. The CSS that reserves space uses the same rule.
 */
const CAN_PIN =
  "(prefers-reduced-motion: no-preference) and (min-height: 650px), (prefers-reduced-motion: no-preference) and (min-height: 600px) and (min-width: 901px)";

/** Pins the story and ties it to the scroll position. Returns a function that undoes everything. */
export function startStory(section: HTMLElement, balances: number[]) {
  const media = gsap.matchMedia();

  media.add(CAN_PIN, () => {
    const select = gsap.utils.selector(section);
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
        // CSS reserves the scroll distance, so pinning never moves the rest of the page.
        end: () => `+=${section.offsetHeight - stage.offsetHeight}`,
        pin: true,
        pinSpacing: false,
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

    return () => {
      delete stage.dataset.live;
      amount.textContent = naira(balances[balances.length - 1]);
    };
  });

  return () => media.revert();
}
