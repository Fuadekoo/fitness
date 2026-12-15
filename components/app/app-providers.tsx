"use client";

import { useEffect } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { installAudioUnlock } from "@/lib/sound";
import { STORAGE_KEYS } from "@/lib/storage";
import { applyTheme } from "@/lib/theme";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { InstallPrompt } from "./install-prompt";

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

/** Keeps <html lang> in step with the chosen language; on a first visit, defaults to Amharic on Amharic devices. */
function useLanguageSync() {
  const [locale, setLocale, ready] = useLocalStorage(STORAGE_KEYS.language);
  useEffect(() => {
    if (!ready) return;
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEYS.language);
    } catch {
      /* storage blocked */
    }
    if (stored === null && (navigator.languages ?? [navigator.language]).some((l) => /^am\b/i.test(l))) {
      setLocale("am");
      return;
    }
    document.documentElement.lang = locale;
  }, [locale, ready, setLocale]);
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  useServiceWorker();
  useThemeSync();
  useLanguageSync();
  useEffect(() => installAudioUnlock(), []);
  return (
    <TooltipProvider delay={300}>
      {children}
      <InstallPrompt />
      <Toaster position="top-center" offset={{ top: "max(1rem, env(safe-area-inset-top))" }} />
    </TooltipProvider>
  );
}
