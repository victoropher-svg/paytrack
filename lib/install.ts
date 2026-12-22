"use client";

import { useSyncExternalStore } from "react";
import { INSTALL_CHANGED as CHANGED } from "./install-script";

type InstallPrompt = Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed" }> };
declare global {
  interface Window {
    paytrackInstall?: InstallPrompt;
  }
}

/** `ready`: the browser will show its own install box. `ios` and `manual`: the person has to use a menu. */
type InstallState = "installed" | "ready" | "ios" | "manual";

function read(): InstallState {
  if (matchMedia("(display-mode: standalone)").matches || ("standalone" in navigator && navigator.standalone))
    return "installed";
  if (window.paytrackInstall) return "ready";
  // An iPad calls itself a Mac, but no Mac has a touch screen.
  const isIos =
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return isIos ? "ios" : "manual";
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}

export const useInstallState = () => useSyncExternalStore<InstallState>(subscribe, read, () => "manual");

export async function install() {
  const offer = window.paytrackInstall;
  if (!offer) return;
  // The browser accepts each offer once. If it's turned down, it sends another later.
  delete window.paytrackInstall;
  await offer.prompt();
  window.dispatchEvent(new Event(CHANGED));
}
