"use client";

import { useEffect } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { installAudioUnlock } from "@/lib/sound";
import { STORAGE_KEYS } from "@/lib/storage";
import { applyTheme } from "@/lib/theme";
import { ToastProvider } from "./toast";

function useServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    // In development the SW would cache hot-reloading assets, so only register in production.
    if (process.env.NODE_ENV !== "production") return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {
      /* registration can fail on insecure origins; the app still works */
    });
  }, []);
}

function useThemeSync() {
  const [theme, , ready] = useLocalStorage(STORAGE_KEYS.theme);
  useEffect(() => {
    if (!ready) return;
    applyTheme(theme);
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme, ready]);
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  useServiceWorker();
  useThemeSync();
  useEffect(() => installAudioUnlock(), []);
  return <ToastProvider>{children}</ToastProvider>;
}
