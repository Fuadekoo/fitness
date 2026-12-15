"use client";

import { Map as MapIcon, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { playSound } from "@/lib/sound";
import { STORAGE_KEYS } from "@/lib/storage";
import { startTour } from "./guided-tour";

/** Home-screen invitation to take the tour, shown until it has been completed or dismissed. */
export function TourBanner() {
  const [tour, setTour, ready] = useLocalStorage(STORAGE_KEYS.tour);
  const { t } = useI18n();
  if (!ready || (tour.status !== "new" && tour.status !== "skipped")) return null;
  return (
    <section
      aria-labelledby="tour-banner-title"
      className="relative flex flex-col gap-4 overflow-hidden rounded-3xl border border-lime/40 bg-card p-5 sm:flex-row sm:items-center sm:p-6"
    >
      <div className="pointer-events-none absolute -top-16 -left-10 size-48 rounded-full bg-lime/15 blur-3xl" aria-hidden />
      <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
        <MapIcon className="size-6" aria-hidden />
      </span>
      <div className="relative min-w-0 flex-1 pr-8 sm:pr-0">
        <h2 id="tour-banner-title" className="font-semibold">
          {t("tour.banner.title")}
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {t("tour.banner.body")}
        </p>
      </div>
      <Button
        size="pill"
        className="relative self-start sm:self-auto"
        onClick={() => {
          playSound("welcome");
          startTour();
        }}
      >
        <Play className="fill-current" /> {t("tour.banner.start")}
      </Button>
      <button
        type="button"
        onClick={() => setTour({ status: "done", step: 0 })}
        aria-label={t("tour.banner.hide")}
        className="absolute top-3 right-3 grid size-8 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <X className="size-4" aria-hidden />
      </button>
    </section>
  );
}
