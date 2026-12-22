"use client";

import { install, useInstallState } from "@/lib/install";

/** Only there when the browser is ready to install. */
export function InstallButton({ className }: { className: string }) {
  if (useInstallState() !== "ready") return null;
  return (
    <button type="button" onClick={install} className={className}>
      Install app
    </button>
  );
}
