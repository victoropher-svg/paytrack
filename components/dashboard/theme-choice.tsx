"use client";

import { useSyncExternalStore } from "react";
import { applyTheme, THEME_KEY } from "@/lib/theme";

const choices = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Match device" },
];

function subscribe(onChange: () => void) {
  // The quick switch in the sidebar changes the same setting.
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function read() {
  try {
    return localStorage.getItem(THEME_KEY) ?? "system";
  } catch {
    return "system";
  }
}

export function ThemeChoice() {
  const chosen = useSyncExternalStore(subscribe, read, () => "system");

  const choose = (value: string) => {
    try {
      if (value === "system") localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, value);
    } catch {
      // Storage can be blocked, and then there's nowhere to keep a choice.
    }
    applyTheme(THEME_KEY);
  };

  return (
    <fieldset>
      <legend className="text-[15px] font-semibold">Appearance on this device</legend>
      <div className="mt-2 grid grid-cols-3 rounded-full bg-ink/6 p-1">
        {choices.map(({ value, label }) => (
          <label
            key={value}
            className="grid h-11 place-items-center rounded-full text-sm font-semibold text-ink-2 transition-colors has-checked:bg-ink has-checked:text-app has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#4a7bff]"
          >
            <input
              type="radio"
              name="theme"
              checked={value === chosen}
              onChange={() => choose(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
