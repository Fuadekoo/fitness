"use client";

import { Clapperboard } from "lucide-react";
import { useSyncExternalStore } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { EXERCISE_VIDEO_COUNT } from "@/lib/data/exercise-videos";
import { deviceCanPlayVideo } from "@/lib/media";
import { playSound } from "@/lib/sound";
import { STORAGE_KEYS } from "@/lib/storage";
import type { DemoMode } from "@/lib/types";
import { SettingsCard } from "./settings-sections";

const MODES: DemoMode[] = ["auto", "video", "animation"];
const noopSubscribe = () => () => {};

/** Choose between coach videos and animations for exercise demos. */
export function DemoSettings() {
  const { t, tn } = useI18n();
  const [mode, setMode] = useLocalStorage(STORAGE_KEYS.demoMode);
  const capable = useSyncExternalStore(noopSubscribe, deviceCanPlayVideo, () => false);
  const hint = { auto: t("media.autoHint"), video: t("media.videoHint"), animation: t("media.animationHint") }[mode];

  return (
    <SettingsCard title={t("media.title")} icon={Clapperboard}>
      <p className="mb-3 text-sm text-muted-foreground">{t("media.hint")}</p>
      <ToggleGroup
        aria-label={t("media.title")}
        value={[mode]}
        onValueChange={(v) => {
          if (!v[0]) return;
          setMode(v[0] as DemoMode);
          playSound("click");
        }}
        variant="chip"
        size="chip"
        className="flex-wrap"
      >
        {MODES.map((m) => (
          <ToggleGroupItem key={m} value={m} variant="chip" size="chip">
            {t(`media.${m}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="mt-3 text-sm">{hint}</p>
      <p className="mt-2 text-xs text-muted-foreground">
        {mode === "auto" && (capable ? t("media.usingVideo") : t("media.usingAnimation"))}{" "}
        {EXERCISE_VIDEO_COUNT > 0 ? tn("media.available", EXERCISE_VIDEO_COUNT) : t("media.noneYet")}
      </p>
    </SettingsCard>
  );
}
