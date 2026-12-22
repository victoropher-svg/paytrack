"use client";

import { InstallButton } from "@/components/layout/install-button";
import { useInstallState } from "@/lib/install";

const advice = {
  installed: "You're using the installed app.",
  ready: "PayTrack gets its own icon and opens without the browser bar. It takes a second and no app store.",
  ios: "On an iPhone or iPad: tap the Share button, then Add to Home Screen. You'll log in once more inside the app.",
  manual:
    "Open your browser's menu and choose Install app or Add to Home screen. If you've already installed it, open it from its icon.",
};

export function InstallApp() {
  const state = useInstallState();
  return (
    <>
      <p className="text-[15px] leading-[1.55] text-ink-2">{advice[state]}</p>
      <InstallButton className="press brand-fill mt-4 h-12 rounded-full px-5 text-[15px] font-semibold text-white" />
    </>
  );
}
