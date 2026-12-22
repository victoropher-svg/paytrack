import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Ties movement to the scroll position:
 *   data-drift="120"   moves 120px vertically while its section passes
 *   data-drift-x="-8"  moves 8% of its width sideways
 *   data-zoom          settles from slightly enlarged
 */
export function startDrift() {
  const context = gsap.context(() => {
    for (const element of gsap.utils.toArray<HTMLElement>("[data-drift], [data-drift-x], [data-zoom]")) {
      const { drift, driftX, zoom } = element.dataset;
      const section = element.closest("section") ?? element;
      // On the first screen the movement starts from rest, so nothing jumps when this loads.
      const isFirst = section.getBoundingClientRect().top + window.scrollY < window.innerHeight / 2;
      const y = Number(drift ?? 0);

      gsap.fromTo(
        element,
        {
          ...(drift && { y: isFirst ? 0 : -y / 2 }),
          ...(driftX && { xPercent: 0 }),
          ...(zoom !== undefined && { scale: 1.14 }),
        },
        {
          ...(drift && { y: isFirst ? y : y / 2 }),
          ...(driftX && { xPercent: Number(driftX) }),
          ...(zoom !== undefined && { scale: 1 }),
          ease: "none",
          scrollTrigger: {
            trigger: zoom === undefined ? section : element.parentElement,
            start: isFirst ? "top top" : "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );
    }
  });

  // Opening an FAQ answer moves everything below it.
  let timer: ReturnType<typeof setTimeout>;
  let height = document.body.offsetHeight;
  const observer = new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    height = document.body.offsetHeight;
    clearTimeout(timer);
    timer = setTimeout(() => ScrollTrigger.refresh(), 250);
  });
  observer.observe(document.body);

  return () => {
    clearTimeout(timer);
    observer.disconnect();
    context.revert();
  };
}
