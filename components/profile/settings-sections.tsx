"use client";

import { Database, Download, Monitor, Moon, RotateCcw, Sun, Volume2, VolumeX } from "lucide-react";
import { useId, useState } from "react";
import { useToast } from "@/components/app/toast";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/confirm-dialog";
import { Switch } from "@/components/ui/switch";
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
    <section className={cn("rounded-3xl border bg-card p-5 sm:p-6", className)} aria-label={title}>
      <h2 className="mb-4 flex items-center gap-2 font-semibold">
        <Icon className="size-4 text-lime-ink" aria-hidden /> {title}
      </h2>
      {children}
    </section>
  );
}

export function SoundSettings() {
  const [sound, setSound] = useLocalStorage(STORAGE_KEYS.sound);
  const switchId = useId();
  const volumeId = useId();
  return (
    <SettingsCard title="Sound" icon={sound.enabled ? Volume2 : VolumeX}>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={switchId} className="text-sm">
          <span className="block font-medium">Sound effects</span>
          <span className="block text-xs text-muted-foreground">Coaching beeps, rest alerts and celebrations</span>
        </label>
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
        <label htmlFor={volumeId} className="w-16 shrink-0 text-sm font-medium">
          Volume
        </label>
        <input
          id={volumeId}
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={sound.volume}
          disabled={!sound.enabled}
          onChange={(e) => setSound((s) => ({ ...s, volume: Number(e.target.value) }))}
          onPointerUp={() => playSound("countdown")}
          onKeyUp={() => playSound("countdown")}
          className="h-2 flex-1 cursor-pointer accent-[var(--lime-ink)]"
        />
        <Button variant="outline" size="pill" className="h-9" onClick={() => playSound("success")} disabled={!sound.enabled}>
          Test
        </Button>
      </div>
    </SettingsCard>
  );
}

const THEMES: { id: ThemeMode; label: string; icon: typeof Moon }[] = [
  { id: "dark", label: "Dark", icon: Moon },
  { id: "light", label: "Light", icon: Sun },
  { id: "system", label: "System", icon: Monitor },
];

export function ThemeSettings() {
  const [theme, setTheme] = useLocalStorage(STORAGE_KEYS.theme);
  return (
    <SettingsCard title="Appearance" icon={theme === "light" ? Sun : Moon}>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
        {THEMES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={theme === id}
            onClick={() => {
              setTheme(id);
              playSound("click");
            }}
            className={cn(
              "flex flex-col items-center gap-2 rounded-2xl border py-4 text-sm font-medium transition-colors",
              theme === id ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </button>
        ))}
      </div>
    </SettingsCard>
  );
}

export function DataSettings() {
  const toast = useToast();
  const [history] = useLocalStorage(STORAGE_KEYS.history);
  const [confirm, setConfirm] = useState(false);

  const onExport = () => {
    try {
      const data = exportAll();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `fitflow-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast("Your data was exported");
    } catch {
      toast("Export failed. Please try again.", "error");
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
    <SettingsCard title="Your data" icon={Database}>
      <p className="text-sm text-muted-foreground">
        FitFlow stores everything in this browser&apos;s LocalStorage, on this device only. There is no account and no cloud
        sync: other browsers or devices won&apos;t see your progress, and clearing site data erases it. Export a backup to
        keep a copy.
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        {history.length} {history.length === 1 ? "workout" : "workouts"} stored.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <Button variant="outline" size="pill" onClick={onExport}>
          <Download /> Export data (JSON)
        </Button>
        <Button variant="destructive" size="pill" onClick={() => setConfirm(true)}>
          <RotateCcw /> Reset application
        </Button>
      </div>

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset FitFlow?"
        description="This permanently deletes your name, preferences, workout history, achievements and settings from this device. Consider exporting your data first."
      >
        <div className="flex flex-col gap-2">
          <Button size="xl" variant="destructive" onClick={onReset}>
            Delete everything
          </Button>
          <Button size="xl" variant="outline" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
        </div>
      </Dialog>
    </SettingsCard>
  );
}
