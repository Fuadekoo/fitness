"use client";

import { Database, Download, Monitor, Moon, RotateCcw, Sun, Volume2, VolumeX } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useCloseOnHide } from "@/hooks/use-close-on-hide";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { playSound } from "@/lib/sound";
import { clearAll, exportAll, STORAGE_KEYS } from "@/lib/storage";
import type { ThemeMode } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SettingsCard({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("rounded-3xl py-5 [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)] sm:py-6", className)} aria-label={title} role="region">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <Icon className="size-4 text-lime-ink" aria-hidden /> {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function SoundSettings() {
  const { t } = useI18n();
  const [sound, setSound] = useLocalStorage(STORAGE_KEYS.sound);
  const switchId = useId();
  const volumeId = useId();
  return (
    <SettingsCard title={t("settings.sound.title")} icon={sound.enabled ? Volume2 : VolumeX}>
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor={switchId} className="flex-col items-start gap-0.5">
          <span className="font-medium">{t("settings.sound.effects")}</span>
          <span className="text-xs font-normal text-muted-foreground">{t("settings.sound.effectsHint")}</span>
        </Label>
        <Switch
          id={switchId}
          checked={sound.enabled}
          onCheckedChange={(enabled) => {
            setSound((s) => ({ ...s, enabled }));
            if (enabled) window.setTimeout(() => playSound("click"), 0);
          }}
        />
      </div>
      <div className={cn("mt-5 flex items-center gap-4", !sound.enabled && "pointer-events-none opacity-40")}>
        <Label id={volumeId} className="w-16 shrink-0">
          {t("settings.sound.volume")}
        </Label>
        <Slider
          aria-labelledby={volumeId}
          min={0}
          max={1}
          step={0.1}
          value={[sound.volume]}
          disabled={!sound.enabled}
          onValueChange={(v) => setSound((s) => ({ ...s, volume: Array.isArray(v) ? v[0] : v }))}
          onValueCommitted={() => playSound("countdown")}
          className="flex-1"
        />
        <Button variant="outline" size="pill" className="h-9" onClick={() => playSound("success")} disabled={!sound.enabled}>
          {t("settings.sound.test")}
        </Button>
      </div>
    </SettingsCard>
  );
}

const THEMES: { id: ThemeMode; icon: typeof Moon }[] = [
  { id: "dark", icon: Moon },
  { id: "light", icon: Sun },
  { id: "system", icon: Monitor },
];

export function ThemeSettings() {
  const { t } = useI18n();
  const [theme, setTheme] = useLocalStorage(STORAGE_KEYS.theme);
  return (
    <SettingsCard title={t("settings.theme.title")} icon={theme === "light" ? Sun : Moon}>
      <ToggleGroup
        aria-label={t("settings.theme.label")}
        value={[theme]}
        onValueChange={(v) => {
          // single select: ignore attempts to un-press the active theme
          const next = v[0] as ThemeMode | undefined;
          if (!next) return;
          setTheme(next);
          playSound("click");
        }}
        variant="chip"
        spacing={2}
        className="grid w-full grid-cols-3"
      >
        {THEMES.map(({ id, icon: Icon }) => (
          <ToggleGroupItem key={id} value={id} variant="chip" className="h-auto flex-col gap-2 rounded-2xl py-4 [&_svg:not([class*='size-'])]:size-5">
            <Icon aria-hidden />
            {t(`settings.theme.${id}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </SettingsCard>
  );
}

export function DataSettings() {
  const { t, tn } = useI18n();
  const [history] = useLocalStorage(STORAGE_KEYS.history);
  const [confirm, setConfirm] = useState(false);
  useCloseOnHide(() => setConfirm(false));

  const onExport = () => {
    try {
      const data = exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `landmark-fitness-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(t("settings.data.exported"));
    } catch {
      toast.error(t("settings.data.exportFailed"));
    }
  };

  const onReset = () => {
    clearAll();
    setConfirm(false);
    playSound("click");
    // full reload: also discards routes React keeps mounted in memory
    window.location.replace("/");
  };

  return (
    <SettingsCard title={t("settings.data.title")} icon={Database}>
      <p className="text-sm text-muted-foreground">{t("settings.data.body")}</p>
      <p className="mt-2 text-xs text-muted-foreground">{tn("settings.data.stored", history.length)}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button variant="outline" size="pill" onClick={onExport}>
          <Download /> {t("settings.data.export")}
        </Button>
        <AlertDialog open={confirm} onOpenChange={setConfirm}>
          <AlertDialogTrigger render={<Button variant="destructive" size="pill" />}>
            <RotateCcw /> {t("settings.data.reset")}
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-3xl p-6">
            <AlertDialogHeader>
              <AlertDialogTitle className="font-display text-3xl font-extrabold uppercase italic">
                {t("settings.data.resetTitle")}
              </AlertDialogTitle>
              <AlertDialogDescription>{t("settings.data.resetBody")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="-mx-6 -mb-6 rounded-b-3xl p-6">
              <AlertDialogCancel size="pill">{t("common.cancel")}</AlertDialogCancel>
              <AlertDialogAction size="pill" variant="destructive" onClick={onReset}>
                {t("settings.data.resetConfirm")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </SettingsCard>
  );
}
