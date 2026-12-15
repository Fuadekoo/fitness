"use client";

import { RotateCw, WifiOff } from "lucide-react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { LogoMark } from "./logo";

/**
 * Served by the service worker when a page isn't cached and the network is down.
 * Uses plain anchors (full page loads) so the service worker can answer from cache.
 */
export function OfflineView() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-14" />
      <div className="mt-8 grid size-16 place-items-center rounded-full bg-muted">
        <WifiOff className="size-7" aria-hidden />
      </div>
      <h1 className="mt-6 font-display text-5xl leading-none font-extrabold uppercase italic">{t("shell.offline.title")}</h1>
      <p className="mt-3 max-w-sm text-muted-foreground">{t("shell.offline.body")}</p>
      <div className="mt-8 flex flex-col gap-2 sm:flex-row">
        <Button size="xl" onClick={() => window.location.reload()}>
          <RotateCw /> {t("common.retry")}
        </Button>
        <a href="/dashboard" className="inline-flex h-14 items-center justify-center rounded-full border px-7 font-semibold hover:bg-muted">
          {t("shell.offline.dashboard")}
        </a>
      </div>
    </div>
  );
}

/** Body of the 404 page (app/not-found.tsx). Client-side because the language lives in LocalStorage. */
export function NotFoundView() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-14" />
      <h1 className="mt-8 font-display text-6xl leading-none font-extrabold uppercase italic">{t("shell.notFound.title")}</h1>
      <p className="mt-3 max-w-sm text-muted-foreground">{t("shell.notFound.body")}</p>
      <Link href="/dashboard" className={`${buttonVariants({ size: "xl" })} mt-8`}>
        {t("shell.notFound.home")}
      </Link>
    </div>
  );
}
