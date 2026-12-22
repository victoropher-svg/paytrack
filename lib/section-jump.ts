let jump: Promise<void> = Promise.resolve();

/** Scrolls to a section on this page and moves the keyboard there too. */
export function jumpToSection(target: HTMLElement) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  jump = scrollingStops();

  // Without this, the next Tab would start back at the link.
  target.setAttribute("tabindex", "-1");
  target.style.outline = "none";
  target.focus({ preventScroll: true });
}

/** Resolves once no jump is running. Setting up ScrollTrigger during one would cancel it. */
export const jumpFinished = () => jump;

// A quiet spell rather than `scrollend`, which older Safari versions don't have.
function scrollingStops() {
  return new Promise<void>((resolve) => {
    const finish = () => {
      window.removeEventListener("scroll", wait);
      resolve();
    };
    let timer = setTimeout(finish, 200);
    const wait = () => {
      clearTimeout(timer);
      timer = setTimeout(finish, 200);
    };
    window.addEventListener("scroll", wait, { passive: true });
  });
}
