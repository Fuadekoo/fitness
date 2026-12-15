"use client";

import { RotateCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "./logo";

/**
 * Served by the service worker when a page isn't cached and the network is down.
 * Uses plain anchors (full page loads) so the service worker can answer from cache.
 */
export function OfflineView() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-14" />
      <div className="mt-8 grid size-16 place-items-center rounded-full bg-muted">
        <WifiOff className="size-7" aria-hidden />
      </div>
      <h1 className="mt-6 font-display text-5xl leading-none font-extrabold uppercase italic">You&apos;re offline</h1>
      <p className="mt-3 max-w-sm text-muted-foreground">
        This page hasn&apos;t been saved for offline use yet. Your workouts and progress are safe on this device. Pages
        you&apos;ve visited before still work.
      </p>
      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        <Button size="xl" onClick={() => window.location.reload()}>
          <RotateCw /> Try again
        </Button>
        <a href="/dashboard" className="inline-flex h-14 items-center justify-center rounded-full border px-7 font-semibold hover:bg-muted">
          Go to dashboard
        </a>
      </div>
    </div>
  );
}
