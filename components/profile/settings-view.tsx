"use client";

import { ChevronRight, Info, Map as MapIcon, Play, QrCode as QrIcon, Share2, UserRound, WifiOff } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/app/app-shell";
import { InstallCard } from "@/components/app/install-card";
import { isLocalUrl, QrCode, useAppUrl } from "@/components/app/qr-code";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { startTour } from "@/components/tour/guided-tour";
import { playSound } from "@/lib/sound";
import { DataSettings, SettingsCard, SoundSettings, ThemeSettings } from "./settings-sections";

function TourCard() {
  return (
    <SettingsCard title="App tour" icon={MapIcon}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          A one-minute guided walk through every part of Landmark: workouts, sports, progress and settings.
        </p>
        <Button
          size="pill"
          className="shrink-0 self-start sm:self-auto"
          onClick={() => {
            playSound("click");
            startTour();
          }}
        >
          <Play className="fill-current" /> Start the tour
        </Button>
      </div>
    </SettingsCard>
  );
}

function ShareCard() {
  const url = useAppUrl();
  if (!url) return null;

  const share = async () => {
    const data = { title: "Landmark Fitness Center", text: "Train with me at Landmark Fitness Center", url };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch (e) {
      if ((e as DOMException)?.name !== "AbortError") toast.error("Couldn't share the link");
    }
  };

  return (
    <SettingsCard title="Share Landmark" icon={QrIcon}>
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <QrCode value={url} className="size-40 shrink-0" />
        <div className="text-center sm:text-left">
          <p className="text-sm text-muted-foreground">Scan this code with a phone camera to open Landmark.</p>
          <p className="mt-1 text-xs break-all text-muted-foreground">{url}</p>
          {isLocalUrl(url) && (
            <p className="mt-2 text-xs text-muted-foreground">
              This is a local address that phones can&apos;t reach. Deploy the app (or set <code>NEXT_PUBLIC_APP_URL</code>) so
              the QR code points to your public URL.
            </p>
          )}
          <Button variant="outline" size="pill" className="mt-3" onClick={share}>
            <Share2 /> Share link
          </Button>
        </div>
      </div>
    </SettingsCard>
  );
}

export function SettingsView() {
  return (
    <div className="flex flex-col gap-4 pb-6">
      <PageHeader eyebrow="App" title="Settings" />

      <Link href="/profile" className="flex items-center justify-between rounded-3xl border bg-card p-5 hover:bg-muted">
        <span className="flex items-center gap-3 font-semibold">
          <UserRound className="size-5 text-lime-ink" aria-hidden /> Edit profile & training preferences
        </span>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </Link>

      <div data-tour="settings-prefs" className="grid gap-4 lg:grid-cols-2">
        <SoundSettings />
        <ThemeSettings />
      </div>

      <div id="install" data-tour="settings-install" className="scroll-mt-24">
        <InstallCard />
      </div>
      <TourCard />
      <ShareCard />
      <div data-tour="settings-data">
        <DataSettings />
      </div>

      <SettingsCard title="About" icon={Info}>
        <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden />
            Pages you&apos;ve opened are saved for offline use once the app is installed or the service worker is active.
            Your workout data never leaves this device.
          </li>
          <li>Landmark is general fitness guidance, not medical advice. Stop if you feel pain or dizziness.</li>
          <li className="text-xs">Version 1.0</li>
        </ul>
      </SettingsCard>
    </div>
  );
}
