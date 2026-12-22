const running = new WeakMap<HTMLDetailsElement, Animation>();
const EASING = "cubic-bezier(0.4, 0, 0.2, 1)";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function slide(details: HTMLDetailsElement, content: HTMLElement, isOpening: boolean) {
  // Starting from the height on screen means a second tap turns it round smoothly.
  const from = details.open ? content.getBoundingClientRect().height : 0;
  const fromOpacity = details.open ? getComputedStyle(content).opacity : "0";
  running.get(details)?.cancel();
  details.toggleAttribute("data-closing", !isOpening);
  details.open = true;

  const to = isOpening ? content.scrollHeight : 0;
  const animation = content.animate(
    { height: [`${from}px`, `${to}px`], opacity: [fromOpacity, isOpening ? "1" : "0"] },
    { duration: reducedMotion() ? 0 : 380, easing: EASING },
  );
  running.set(details, animation);
  animation.onfinish = () => {
    if (!isOpening) details.open = false;
    details.removeAttribute("data-closing");
    running.delete(details);
  };
}

const contentOf = (details: HTMLDetailsElement) => details.querySelector<HTMLElement>(":scope > [data-content]")!;

/** Opens or closes a <details> smoothly, and closes the others in its group. */
export function toggleDetails(details: HTMLDetailsElement) {
  const isOpening = !details.open || details.hasAttribute("data-closing");
  const group = details.dataset.group;
  if (isOpening && group) {
    for (const other of document.querySelectorAll<HTMLDetailsElement>(`details[data-group="${CSS.escape(group)}"]`)) {
      if (other !== details && other.open && !other.hasAttribute("data-closing")) slide(other, contentOf(other), false);
    }
  }
  slide(details, contentOf(details), isOpening);
}
