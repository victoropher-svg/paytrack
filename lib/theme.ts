export type Theme = "light" | "dark";

export const THEME_KEY = "paytrack-theme";

/** Self-contained on purpose: `themeScript` ships its source as an inline script. */
export function applyTheme(key: string) {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(key);
  } catch {
    // Storage can be blocked. Fall through to the system setting.
  }
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = saved === "light" || saved === "dark" ? saved : system;
}

/** Runs before first paint, so a returning dark-mode visitor never sees a white flash. */
export const themeScript = `(${applyTheme.toString()})("${THEME_KEY}")`;
