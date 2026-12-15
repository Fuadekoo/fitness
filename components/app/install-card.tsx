"use client";

import { CheckCircle2, Download, EllipsisVertical, Loader2, Monitor, Share, SquarePlus } from "lucide-react";
import { Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { useInstallState } from "@/hooks/use-install";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { promptInstall, type Platform } from "@/lib/pwa";
import { playSound } from "@/lib/sound";
import { STORAGE_KEYS } from "@/lib/storage";
import { cn } from "@/lib/utils";

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
        {n}
      </span>
      <span className="pt-0.5 text-sm text-muted-foreground">{children}</span>
    </li>
  );
}

/** Fills "{name}" slots in a translated sentence with React nodes (icons, bold labels). */
function rich(text: string, parts: Record<string, React.ReactNode>) {
  return text
    .split(/\{(\w+)\}/)
    .map((seg, i) => (i % 2 === 1 ? <Fragment key={i}>{seg in parts ? parts[seg] : `{${seg}}`}</Fragment> : seg));
}

/** How to install on this platform when the browser has no install prompt we can trigger. */
export function InstallSteps({ platform, iosNonSafari }: { platform: Platform; iosNonSafari: boolean }) {
  const { t } = useI18n();
  const strong = (text: string) => <strong className="text-foreground">{text}</strong>;
  if (platform === "ios") {
    return iosNonSafari ? (
      <p className="text-sm text-muted-foreground">
        {rich(t("shell.install.steps.iosOtherBrowser"), { safari: strong(t("shell.install.steps.safari")) })}
      </p>
    ) : (
      <ol className="flex flex-col gap-2.5">
        <Step n={1}>
          {rich(t("shell.install.steps.iosStep1"), {
            icon: (
              <Share
                className="inline size-4 align-text-bottom text-foreground"
                aria-label={t("shell.install.steps.shareLabel")}
              />
            ),
          })}
        </Step>
        <Step n={2}>
          {rich(t("shell.install.steps.iosStep2"), {
            icon: <SquarePlus className="inline size-4 align-text-bottom text-foreground" aria-hidden />,
            label: strong(t("shell.install.steps.addToHomeScreen")),
          })}
        </Step>
        <Step n={3}>
          {rich(t("shell.install.steps.iosStep3"), { label: strong(t("shell.install.steps.add")) })}
        </Step>
      </ol>
    );
  }
  if (platform === "android") {
    return (
      <ol className="flex flex-col gap-2.5">
        <Step n={1}>
          {rich(t("shell.install.steps.androidStep1"), {
            icon: (
              <EllipsisVertical
                className="inline size-4 align-text-bottom text-foreground"
                aria-label={t("shell.install.steps.menuLabel")}
              />
            ),
          })}
        </Step>
        <Step n={2}>
          {rich(t("shell.install.steps.androidStep2"), {
            install: strong(t("shell.install.steps.androidInstallApp")),
            addToHome: strong(t("shell.install.steps.androidAddToHome")),
          })}
        </Step>
        <Step n={3}>{t("shell.install.steps.androidStep3")}</Step>
      </ol>
    );
  }
  return (
    <p className="flex items-start gap-2 text-sm text-muted-foreground">
      <Monitor className="mt-0.5 size-5 shrink-0" aria-hidden />
      <span>{t("shell.install.steps.desktop")}</span>
    </p>
  );
}

/**
 * Honest install UI: offers the native prompt when the browser provides one,
 * otherwise shows platform-specific instructions. It reports "installed" only
 * when running standalone or after the browser's `appinstalled` event.
 */
export function InstallCard({ className, compact = false }: { className?: string; compact?: boolean }) {
  const state = useInstallState();
  const { t } = useI18n();
  const [install] = useLocalStorage(STORAGE_KEYS.install);
  const [pending, setPending] = useState<"idle" | "prompting" | "accepted" | "dismissed">("idle");

  const confirmedInstalled = state.installedThisSession || install.installedAt !== null;

  async function onInstall() {
    setPending("prompting");
    const outcome = await promptInstall();
    if (outcome === "accepted") {
      setPending("accepted");
      playSound("step");
    } else {
      setPending(outcome === "dismissed" ? "dismissed" : "idle");
    }
  }

  let body: React.ReactNode;
  if (state.standalone) {
    body = (
      <p className="flex items-center gap-2 text-sm">
        <CheckCircle2 className="size-5 text-lime-ink" aria-hidden />
        {t("shell.install.standalone")}
      </p>
    );
  } else if (state.installedThisSession || (confirmedInstalled && !state.canPrompt)) {
    body = (
      <p className="flex items-start gap-2 text-sm">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-lime-ink" aria-hidden />
        <span>{t("shell.install.confirmed")}</span>
      </p>
    );
  } else if (pending === "accepted") {
    body = (
      <p className="flex items-start gap-2 text-sm">
        <Loader2 className="mt-0.5 size-5 shrink-0 animate-spin text-lime-ink" aria-hidden />
        <span>{t("shell.install.installing")}</span>
      </p>
    );
  } else if (state.canPrompt) {
    body = (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">{t("shell.install.pitch")}</p>
        <Button size="pill" onClick={onInstall} disabled={pending === "prompting"} className="self-start">
          {pending === "prompting" ? <Loader2 className="animate-spin" /> : <Download />}
          {t("shell.install.installButton")}
        </Button>
        {pending === "dismissed" && (
          <p className="text-xs text-muted-foreground">{t("shell.install.dismissed")}</p>
        )}
      </div>
    );
  } else {
    body = <InstallSteps platform={state.platform} iosNonSafari={state.iosNonSafari} />;
  }

  return (
    <section className={cn("rounded-3xl border bg-card p-5", className)} aria-labelledby="install-title">
      {!compact && (
        <h2 id="install-title" className="mb-3 flex items-center gap-2 font-semibold">
          <Download className="size-4 text-lime-ink" aria-hidden />
          {t("shell.install.title")}
        </h2>
      )}
      {compact && (
        <h2 id="install-title" className="sr-only">
          {t("shell.install.titleShort")}
        </h2>
      )}
      {body}
    </section>
  );
}
