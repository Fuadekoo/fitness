"use client";

import { CheckCircle2, Download, EllipsisVertical, Loader2, Monitor, Share, SquarePlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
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

/** How to install on this platform when the browser has no install prompt we can trigger. */
export function InstallSteps({ platform, iosNonSafari }: { platform: Platform; iosNonSafari: boolean }) {
  if (platform === "ios") {
    return iosNonSafari ? (
      <p className="text-sm text-muted-foreground">
        On iPhone and iPad, installing works from <strong className="text-foreground">Safari</strong>. Open this page in
        Safari, then tap Share → Add to Home Screen.
      </p>
    ) : (
      <ol className="flex flex-col gap-2.5">
        <Step n={1}>
          Tap the <Share className="inline size-4 align-text-bottom text-foreground" aria-label="Share" /> Share button
          in Safari&apos;s toolbar.
        </Step>
        <Step n={2}>
          Scroll and choose <SquarePlus className="inline size-4 align-text-bottom text-foreground" aria-hidden />{" "}
          <strong className="text-foreground">Add to Home Screen</strong>.
        </Step>
        <Step n={3}>
          Tap <strong className="text-foreground">Add</strong>. Landmark appears on your home screen.
        </Step>
      </ol>
    );
  }
  if (platform === "android") {
    return (
      <ol className="flex flex-col gap-2.5">
        <Step n={1}>
          Open your browser menu{" "}
          <EllipsisVertical className="inline size-4 align-text-bottom text-foreground" aria-label="menu" />.
        </Step>
        <Step n={2}>
          Choose <strong className="text-foreground">Install app</strong> or{" "}
          <strong className="text-foreground">Add to Home screen</strong>.
        </Step>
        <Step n={3}>Confirm, then launch Landmark from your home screen.</Step>
      </ol>
    );
  }
  return (
    <p className="flex items-start gap-2 text-sm text-muted-foreground">
      <Monitor className="mt-0.5 size-5 shrink-0" aria-hidden />
      <span>
        In Chrome or Edge, use the install icon in the address bar. Other browsers may not support installing; you can
        keep using Landmark right here.
      </span>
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
        You&apos;re using the installed Landmark app.
      </p>
    );
  } else if (state.installedThisSession || (confirmedInstalled && !state.canPrompt)) {
    body = (
      <p className="flex items-start gap-2 text-sm">
        <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-lime-ink" aria-hidden />
        <span>
          Your browser confirmed Landmark is installed. Open it from your home screen or app list for the full-screen
          experience.
        </span>
      </p>
    );
  } else if (pending === "accepted") {
    body = (
      <p className="flex items-start gap-2 text-sm">
        <Loader2 className="mt-0.5 size-5 shrink-0 animate-spin text-lime-ink" aria-hidden />
        <span>Installing… Your browser is adding Landmark. This message updates once installation is confirmed.</span>
      </p>
    );
  } else if (state.canPrompt) {
    body = (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">
          Add Landmark to your device for one-tap access, full-screen workouts and offline use.
        </p>
        <Button size="pill" onClick={onInstall} disabled={pending === "prompting"} className="self-start">
          {pending === "prompting" ? <Loader2 className="animate-spin" /> : <Download />}
          Install App
        </Button>
        {pending === "dismissed" && (
          <p className="text-xs text-muted-foreground">No problem. You can install any time from Settings.</p>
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
          Install Landmark on your device
        </h2>
      )}
      {compact && (
        <h2 id="install-title" className="sr-only">
          Install Landmark
        </h2>
      )}
      {body}
    </section>
  );
}
