"use client";

import { ChevronRight, Info, Languages, Map as MapIcon, Play, QrCode as QrIcon, Share2, UserRound, WifiOff } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/app/app-shell";
import { InstallCard } from "@/components/app/install-card";
import { LanguageToggle } from "@/components/app/language-switcher";
import { isLocalUrl, QrCode, useAppUrl } from "@/components/app/qr-code";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { startTour } from "@/components/tour/guided-tour";
import { useI18n } from "@/hooks/use-i18n";
import { playSound } from "@/lib/sound";
import { DemoSettings } from "./demo-settings";
import { DataSettings, SettingsCard, SoundSettings, ThemeSettings } from "./settings-sections";

function LanguageCard() {
  const { t } = useI18n();
  return (
    <SettingsCard title={t("common.language.label")} icon={Languages}>
      <p className="mb-3 text-sm text-muted-foreground">{t("common.language.hint")}</p>
      <LanguageToggle />
    </SettingsCard>
  );
}

function TourCard() {
  const { t } = useI18n();
  return (
    <SettingsCard title={t("settings.tour.title")} icon={MapIcon}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">{t("settings.tour.body")}</p>
        <Button
          size="pill"
          className="shrink-0 self-start sm:self-auto"
          onClick={() => {
            playSound("click");
            startTour();
          }}
        >
          <Play className="fill-current" /> {t("settings.tour.start")}
        </Button>
      </div>
    </SettingsCard>
  );
}

function ShareCard() {
  const { t } = useI18n();
  const url = useAppUrl();
  if (!url) return null;

  const share = async () => {
    const data = { title: t("settings.share.shareTitle"), text: t("settings.share.shareText"), url };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success(t("settings.share.copied"));
    } catch (e) {
      if ((e as DOMException)?.name !== "AbortError") toast.error(t("settings.share.failed"));
    }
  };

  return (
    <SettingsCard title={t("settings.share.title")} icon={QrIcon}>
      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <QrCode value={url} className="size-40 shrink-0" />
        <div className="text-center sm:text-left">
          <p className="text-sm text-muted-foreground">{t("settings.share.scan")}</p>
          <p className="mt-1 text-xs break-all text-muted-foreground">{url}</p>
          {isLocalUrl(url) && (
            <p className="mt-2 text-xs text-muted-foreground">
              {t("settings.share.localBefore")} <code>NEXT_PUBLIC_APP_URL</code>
              {t("settings.share.localAfter")}
            </p>
          )}
          <Button variant="outline" size="pill" className="mt-3" onClick={share}>
            <Share2 /> {t("settings.share.button")}
          </Button>
        </div>
      </div>
    </SettingsCard>
  );
}

export function SettingsView() {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-4 pb-6">
      <PageHeader eyebrow={t("settings.eyebrow")} title={t("settings.title")} />

      <Link href="/profile" className="flex items-center justify-between rounded-3xl border bg-card p-5 hover:bg-muted">
        <span className="flex items-center gap-3 font-semibold">
          <UserRound className="size-5 text-lime-ink" aria-hidden /> {t("settings.editProfile")}
        </span>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </Link>

      <LanguageCard />

      <div data-tour="settings-prefs" className="grid gap-4 lg:grid-cols-2">
        <SoundSettings />
        <ThemeSettings />
      </div>

      <DemoSettings />

      <div id="install" data-tour="settings-install" className="scroll-mt-24">
        <InstallCard />
      </div>
      <TourCard />
      <ShareCard />
      <div data-tour="settings-data">
        <DataSettings />
      </div>

      <SettingsCard title={t("settings.about.title")} icon={Info}>
        <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
          <li className="flex items-start gap-2">
            <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("settings.about.offline")}
          </li>
          <li>{t("settings.about.disclaimer")}</li>
          <li className="text-xs">{t("settings.about.version", { version: "1.0" })}</li>
        </ul>
      </SettingsCard>
    </div>
  );
}
