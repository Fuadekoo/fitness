/**
 * PWA install state. `beforeinstallprompt` can fire before React hydrates, so an
 * inline script in the root layout (EARLY_PWA_SCRIPT) stashes the event on
 * window; this module picks it up and keeps listening afterwards.
 */
import { STORAGE_KEYS, updateKey } from "./storage";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

declare global {
  interface Window {
    __fitflowInstallEvent?: BeforeInstallPromptEvent | null;
    __fitflowInstalled?: boolean;
  }
  interface Navigator {
    standalone?: boolean;
  }
}

/** Inline script, runs before hydration */
export const EARLY_PWA_SCRIPT = `
window.__fitflowInstallEvent=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__fitflowInstallEvent=e;});
window.addEventListener('appinstalled',function(){window.__fitflowInstalled=true;window.__fitflowInstallEvent=null;});
`;

export type Platform = "ios" | "android" | "desktop";

export interface InstallSnapshot {
  /** Running as an installed app (standalone display mode) */
  standalone: boolean;
  /** Browser offered a native install prompt we can trigger */
  canPrompt: boolean;
  /** Browser confirmed installation during this session (`appinstalled`) */
  installedThisSession: boolean;
  platform: Platform;
  /** iOS but not Safari: Add to Home Screen is only reliable in Safari */
  iosNonSafari: boolean;
}

const SERVER_SNAPSHOT: InstallSnapshot = {
  standalone: false,
  canPrompt: false,
  installedThisSession: false,
  platform: "desktop",
  iosNonSafari: false,
};

let snapshot: InstallSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();
let initialized = false;

function detectPlatform(): { platform: Platform; iosNonSafari: boolean } {
  const ua = navigator.userAgent;
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (isIOS) {
    const nonSafari = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua);
    return { platform: "ios", iosNonSafari: nonSafari };
  }
  if (/Android/i.test(ua)) return { platform: "android", iosNonSafari: false };
  return { platform: "desktop", iosNonSafari: false };
}

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.navigator.standalone === true
  );
}

function recompute(notify = true) {
  const { platform, iosNonSafari } = detectPlatform();
  snapshot = {
    standalone: isStandalone(),
    canPrompt: !!window.__fitflowInstallEvent,
    installedThisSession: window.__fitflowInstalled === true,
    platform,
    iosNonSafari,
  };
  if (notify) listeners.forEach((l) => l());
}

function init() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    window.__fitflowInstallEvent = e as BeforeInstallPromptEvent;
    recompute();
  });
  window.addEventListener("appinstalled", () => {
    window.__fitflowInstalled = true;
    window.__fitflowInstallEvent = null;
    updateKey(STORAGE_KEYS.install, (s) => ({ ...s, installedAt: new Date().toISOString() }));
    recompute();
  });
  window.matchMedia("(display-mode: standalone)").addEventListener("change", () => recompute());
  // The early inline script may have captured events before this module loaded.
  if (window.__fitflowInstalled) {
    // deferred: init can run during a render
    queueMicrotask(() =>
      updateKey(STORAGE_KEYS.install, (s) => (s.installedAt ? s : { ...s, installedAt: new Date().toISOString() })),
    );
  }
  recompute(false);
}

export function subscribeInstall(listener: () => void): () => void {
  init();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getInstallSnapshot(): InstallSnapshot {
  init();
  return snapshot;
}

export function getServerInstallSnapshot(): InstallSnapshot {
  return SERVER_SNAPSHOT;
}

/**
 * Shows the native install dialog. Resolves with the user's choice.
 * "accepted" means the user agreed; actual installation is confirmed by `appinstalled`.
 */
export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const evt = window.__fitflowInstallEvent;
  if (!evt) return "unavailable";
  await evt.prompt();
  const choice = await evt.userChoice;
  // The event can only be used once.
  window.__fitflowInstallEvent = null;
  recompute();
  return choice.outcome;
}

/**
 * True when we know the app is installed: running standalone, the browser fired
 * `appinstalled` this session, or it fired earlier and the browser no longer
 * offers an install prompt (which it would if the app had been removed).
 */
export function isAppInstalled(state: InstallSnapshot, installedAt: string | null): boolean {
  return state.standalone || state.installedThisSession || (installedAt !== null && !state.canPrompt);
}
