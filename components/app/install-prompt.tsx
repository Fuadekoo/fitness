"use client";

import { CheckCircle2, Download, Loader2, Smartphone, WifiOff, X, Zap } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/hooks/use-i18n";
import { useInstallState } from "@/hooks/use-install";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { markOverlay, otherOverlayOpen } from "@/lib/overlays";
import { isAppInstalled, promptInstall } from "@/lib/pwa";
import { playSound } from "@/lib/sound";
import { readKey, STORAGE_KEYS } from "@/lib/storage";
import { InstallSteps } from "./install-card";
import { LogoMark } from "./logo";

/** After "Not now", ask again this long later, until the app is installed. */
export const INSTALL_REMINDER_MS = 20 * 60 * 1000;
const FIRST_DELAY_MS = 1500;
const CHECK_EVERY_MS = 30 * 1000;
/** Never interrupt a workout or the offline screen. */
const QUIET_ROUTES = ["/workout/session", "/offline"];

const BENEFITS = [
  { icon: Zap, title: "shell.installPrompt.benefits.oneTapTitle", text: "shell.installPrompt.benefits.oneTapText" },
  { icon: WifiOff, title: "shell.installPrompt.benefits.offlineTitle", text: "shell.installPrompt.benefits.offlineText" },
  { icon: Smartphone, title: "shell.installPrompt.benefits.nativeTitle", text: "shell.installPrompt.benefits.nativeText" },
] as const;

function isDue(dismissedAt: string | null, now: number) {
  if (!dismissedAt) return true;
  const t = Date.parse(dismissedAt);
  return Number.isNaN(t) || now - t >= INSTALL_REMINDER_MS;
}

/**
 * Install popup. Appears on the first visit and, after "Not now", again every
 * 20 minutes while the app is open, until the browser confirms it is installed.
 */
export function InstallPrompt() {
  const pathname = usePathname();
  const state = useInstallState();
  const { t } = useI18n();
  const [install, setInstall, ready] = useLocalStorage(STORAGE_KEYS.install);
  const [tour] = useLocalStorage(STORAGE_KEYS.tour);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "prompting" | "accepted">("idle");
  const primaryRef = useRef<HTMLButtonElement>(null);

  const installed = isAppInstalled(state, install.installedAt);
  const quiet = QUIET_ROUTES.some((r) => pathname.startsWith(r)) || tour.status === "active";
  const eligible = ready && !installed && !quiet;

  useEffect(() => {
    if (!eligible) return;
    const check = () => {
      if (document.visibilityState !== "visible" || otherOverlayOpen("install")) return;
      if (isDue(readKey(STORAGE_KEYS.install).dismissedAt, Date.now())) {
        setPhase("idle");
        setOpen(true);
      }
    };
    const first = window.setTimeout(check, FIRST_DELAY_MS);
    const timer = window.setInterval(check, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [eligible]);

  useEffect(() => {
    markOverlay("install", open);
    return () => markOverlay("install", false);
  }, [open]);

  function close() {
    setOpen(false);
    // Snooze: the reminder comes back 20 minutes from now unless the app gets installed.
    if (!installed) setInstall((s) => ({ ...s, dismissedAt: new Date().toISOString() }));
  }

  async function onInstall() {
    playSound("click");
    setPhase("prompting");
    const outcome = await promptInstall();
    if (outcome === "accepted") {
      setPhase("accepted");
      playSound("step");
    } else {
      setPhase("idle");
      if (outcome === "dismissed") close();
    }
  }

  const success = installed;

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <DialogContent
        showCloseButton={false}
        initialFocus={primaryRef}
        className="top-auto bottom-0 left-0 w-full max-w-full translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-t-[2rem] rounded-b-none p-0 pb-[env(safe-area-inset-bottom)] max-sm:data-open:slide-in-from-bottom-10 max-sm:data-open:zoom-in-100 sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[2rem] sm:pb-0"
      >
        <div className="dark relative overflow-hidden bg-[#0b0b0b] px-6 pt-8 pb-6 text-white">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-[var(--lime)] opacity-25 blur-3xl"
            aria-hidden
          />
          <div className="bg-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" aria-hidden />
          <button
            type="button"
            onClick={close}
            aria-label={t("common.close")}
            className="absolute top-4 right-4 z-10 grid size-9 place-items-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white focus-visible:ring-3 focus-visible:ring-[var(--lime)]/50 focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden />
          </button>
          <div className="relative flex flex-col items-center text-center">
            <div className="relative">
              <LogoMark className="size-20 rounded-[1.4rem] shadow-[0_18px_40px_-12px_var(--lime)] ring-1 ring-white/15" />
              {success && (
                <CheckCircle2 className="absolute -right-2 -bottom-2 size-8 rounded-full bg-[#0b0b0b] text-[var(--lime)]" aria-hidden />
              )}
            </div>
            <p className="mt-5 text-[0.65rem] font-semibold tracking-[0.3em] text-[var(--lime)] uppercase">{t("common.appName")}</p>
            <DialogTitle className="mt-1 font-display text-4xl leading-none font-extrabold uppercase italic">
              {success ? t("shell.installPrompt.installedTitle") : t("shell.installPrompt.getTitle")}
            </DialogTitle>
            <DialogDescription className="mt-2 max-w-xs text-sm text-white/70">
              {success ? t("shell.installPrompt.installedText") : t("shell.installPrompt.getText")}
            </DialogDescription>
          </div>
        </div>

        <div className="flex flex-col gap-5 p-6">
          {!success && (
            <ul className="grid gap-3">
              {BENEFITS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{t(title)}</span>
                    <span className="block text-xs text-muted-foreground">{t(text)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}

          {success ? (
            <Button ref={primaryRef} size="xl" className="w-full" onClick={() => setOpen(false)}>
              {t("common.done")}
            </Button>
          ) : phase === "accepted" ? (
            <p className="flex items-center justify-center gap-2 rounded-2xl bg-muted p-4 text-sm">
              <Loader2 className="size-4 animate-spin text-lime-ink" aria-hidden />
              {t("shell.installPrompt.installing")}
            </p>
          ) : state.canPrompt ? (
            <div className="flex flex-col gap-2">
              <Button ref={primaryRef} size="xl" className="w-full" onClick={onInstall} disabled={phase === "prompting"}>
                {phase === "prompting" ? <Loader2 className="animate-spin" /> : <Download />}
                {t("shell.installPrompt.installApp")}
              </Button>
              <Button variant="ghost" size="pill" className="w-full" onClick={close}>
                {t("shell.installPrompt.notNow")}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border bg-muted/40 p-4">
                <p className="mb-3 text-xs font-semibold tracking-widest text-lime-ink uppercase">{t("shell.installPrompt.howTo")}</p>
                <InstallSteps platform={state.platform} iosNonSafari={state.iosNonSafari} />
              </div>
              <Button ref={primaryRef} variant="outline" size="xl" className="w-full" onClick={close}>
                {t("shell.installPrompt.notNow")}
              </Button>
            </div>
          )}

          {!success && (
            <p className="text-center text-xs text-muted-foreground">
              {t("shell.installPrompt.reminder")}
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
