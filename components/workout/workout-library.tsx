"use client";

import { Dumbbell } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/app/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { estimateWorkoutMinutes, WORKOUTS } from "@/lib/data/workouts";
import { rankWorkouts } from "@/lib/recommend";
import type { MessageKey } from "@/lib/i18n/translate";
import { LEVELS, STORAGE_KEYS } from "@/lib/storage";
import type { FitnessLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { WorkoutCard } from "./workout-card";

type LengthFilter = "any" | "short" | "medium" | "long";
const LENGTHS: { id: LengthFilter; label: MessageKey; test: (m: number) => boolean }[] = [
  { id: "any", label: "workouts.lengthAny", test: () => true },
  { id: "short", label: "workouts.lengthShort", test: (m) => m < 20 },
  { id: "medium", label: "workouts.lengthMedium", test: (m) => m >= 20 && m <= 35 },
  { id: "long", label: "workouts.lengthLong", test: (m) => m > 35 },
];


export function WorkoutLibrary() {
  const { t, tn, c } = useI18n();
  const [prefs, , ready] = useLocalStorage(STORAGE_KEYS.preferences);
  const [level, setLevel] = useState<FitnessLevel | "all">("all");
  const [length, setLength] = useState<LengthFilter>("any");
  const [mine, setMine] = useState(false);

  const recommended = useMemo(() => (ready ? rankWorkouts(prefs).slice(0, 3) : []), [prefs, ready]);

  const list = useMemo(() => {
    const lengthTest = LENGTHS.find((l) => l.id === length)!.test;
    return WORKOUTS.filter(
      (w) =>
        (level === "all" || w.level === level) &&
        lengthTest(estimateWorkoutMinutes(w)) &&
        (!mine || prefs.sports.includes(w.activityId)),
    );
  }, [level, length, mine, prefs.sports]);

  const filtered = level !== "all" || length !== "any" || mine;

  return (
    <div>
      <PageHeader
        eyebrow={t("workouts.eyebrow")}
        title={t("workouts.title")}
        subtitle={t("workouts.subtitle", { count: WORKOUTS.length })}
      />

      {recommended.length > 0 && !filtered && (
        <section aria-labelledby="rec-title" className="mb-10">
          <h2 id="rec-title" className="mb-3 font-display text-2xl font-bold uppercase italic">
            {t("workouts.recommended")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.map((w) => (
              <WorkoutCard key={w.id} workout={w} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="all-title">
        <h2 id="all-title" className="mb-3 font-display text-2xl font-bold uppercase italic">
          {filtered ? tn("workouts.count", list.length) : t("workouts.allWorkouts")}
        </h2>
        <div data-tour="workout-filters" className="flex flex-col gap-2">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            <ToggleGroup
              aria-label={t("workouts.filterLevel")}
              value={[level]}
              onValueChange={(v) => setLevel((v[0] as FitnessLevel | "all" | undefined) ?? "all")}
              variant="chip"
              size="chip"
            >
              <ToggleGroupItem value="all" variant="chip" size="chip">
                {t("workouts.allLevels")}
              </ToggleGroupItem>
              {LEVELS.map((l) => (
                <ToggleGroupItem key={l} value={l} variant="chip" size="chip">
                  {c.level(l).label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
            {prefs.sports.length > 0 && (
              <Toggle pressed={mine} onPressedChange={setMine} variant="chip" size="chip" className="shrink-0">
                {t("workouts.myActivities")}
              </Toggle>
            )}
          </div>
          <ToggleGroup
            aria-label={t("workouts.filterLength")}
            value={[length]}
            onValueChange={(v) => setLength((v[0] as LengthFilter | undefined) ?? "any")}
            variant="chip"
            size="chip"
            className="no-scrollbar w-full overflow-x-auto"
          >
            {LENGTHS.map((l) => (
              <ToggleGroupItem key={l.id} value={l.id} variant="chip" size="chip">
                {t(l.label)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {list.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed p-10 text-center">
            <Dumbbell className="size-8 text-muted-foreground" aria-hidden />
            <p className="mt-3 font-semibold">{t("workouts.emptyTitle")}</p>
            <button
              type="button"
              className={cn(buttonVariants({ variant: "outline", size: "pill" }), "mt-4")}
              onClick={() => {
                setLevel("all");
                setLength("any");
                setMine(false);
              }}
            >
              {t("workouts.resetFilters")}
            </button>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((w) => (
              <WorkoutCard key={w.id} workout={w} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
