export const INSTALL_CHANGED = "paytrack-install";

/** Runs inline, because the browser can offer installation before React has started. */
export const installScript = `addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.paytrackInstall=e;dispatchEvent(new Event("${INSTALL_CHANGED}"))});addEventListener("appinstalled",()=>{delete window.paytrackInstall;dispatchEvent(new Event("${INSTALL_CHANGED}"))})`;
