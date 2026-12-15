"use client";

import { Dumbbell } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/app/app-shell";
import { buttonVariants } from "@/components/ui/button";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LEVEL_INFO } from "@/lib/data/catalog";
import { estimateWorkoutMinutes, WORKOUTS } from "@/lib/data/workouts";
import { rankWorkouts } from "@/lib/recommend";
import { LEVELS, STORAGE_KEYS } from "@/lib/storage";
import type { FitnessLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { WorkoutCard } from "./workout-card";

type LengthFilter = "any" | "short" | "medium" | "long";
const LENGTHS: { id: LengthFilter; label: string; test: (m: number) => boolean }[] = [
  { id: "any", label: "Any length", test: () => true },
  { id: "short", label: "Under 20 min", test: (m) => m < 20 },
  { id: "medium", label: "20–35 min", test: (m) => m >= 20 && m <= 35 },
  { id: "long", label: "Over 35 min", test: (m) => m > 35 },
];

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
        on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
      )}
    >
      {children}
    </button>
  );
}

export function WorkoutLibrary() {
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
      <PageHeader eyebrow="Library" title="Workouts" subtitle={`${WORKOUTS.length} guided sessions`} />

      {recommended.length > 0 && !filtered && (
        <section aria-labelledby="rec-title" className="mb-10">
          <h2 id="rec-title" className="mb-3 font-display text-2xl font-bold uppercase italic">
            Recommended for you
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
          {filtered ? `${list.length} ${list.length === 1 ? "workout" : "workouts"}` : "All workouts"}
        </h2>
        <div className="flex flex-col gap-2">
          <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="Filter by level">
            <Chip on={level === "all"} onClick={() => setLevel("all")}>
              All levels
            </Chip>
            {LEVELS.map((l) => (
              <Chip key={l} on={level === l} onClick={() => setLevel(l)}>
                {LEVEL_INFO[l].label}
              </Chip>
            ))}
            {prefs.sports.length > 0 && (
              <Chip on={mine} onClick={() => setMine((m) => !m)}>
                My activities
              </Chip>
            )}
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto" role="group" aria-label="Filter by length">
            {LENGTHS.map((l) => (
              <Chip key={l.id} on={length === l.id} onClick={() => setLength(l.id)}>
                {l.label}
              </Chip>
            ))}
          </div>
        </div>

        {list.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed p-10 text-center">
            <Dumbbell className="size-8 text-muted-foreground" aria-hidden />
            <p className="mt-3 font-semibold">No workouts match these filters</p>
            <button
              type="button"
              className={cn(buttonVariants({ variant: "outline", size: "pill" }), "mt-4")}
              onClick={() => {
                setLevel("all");
                setLength("any");
                setMine(false);
              }}
            >
              Reset filters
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
