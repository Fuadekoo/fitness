"use client";

import { ArrowLeft, ChevronDown, Clock, Dumbbell, ListOrdered, Play, Target, Timer } from "lucide-react";
import Link from "next/link";
import { ActivityArt } from "@/components/illustrations/activity-art";
import { ExerciseFigure } from "@/components/illustrations/exercise-figure";
import { buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getExercise } from "@/lib/data/exercises";
import { estimateWorkoutMinutes, getWorkout } from "@/lib/data/workouts";
import { formatClock } from "@/lib/dates";
import { translate, type TFunction } from "@/lib/i18n/translate";
import { STORAGE_KEYS } from "@/lib/storage";
import type { WorkoutStep } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LevelBadge } from "./workout-card";

/** "30 sec", "1:30" or "12 reps". Pass the `t` from useI18n() for localized text (English otherwise). */
export function stepTarget(step: WorkoutStep, t: TFunction = (key, vars) => translate("en", key, vars)): string {
  if (step.mode === "time") {
    return step.value >= 60 ? formatClock(step.value) : t("workouts.targetSec", { count: step.value });
  }
  return t("workouts.targetReps", { count: step.value });
}

export function WorkoutDetail({ id }: { id: string }) {
  const { t, tn, c } = useI18n();
  const workout = c.workout(getWorkout(id)!);
  const [history, , ready] = useLocalStorage(STORAGE_KEYS.history);
  const timesDone = ready ? history.filter((r) => r.workoutId === id).length : 0;
  const equipment = Array.from(
    new Set(workout.steps.map((s) => c.exercise(getExercise(s.exerciseId)).equipment).filter((e): e is string => !!e)),
  );

  return (
    <div className="pb-28 lg:pb-6">
      <div className="pt-6 lg:pt-10">
        <Link href="/workouts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> {t("workouts.title")}
        </Link>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="overflow-hidden rounded-[2rem] border">
          <ActivityArt id={workout.activityId} name={workout.title} animate size="md" className="h-full" />
        </div>
        <div className="flex flex-col">
          <p className="text-xs font-semibold tracking-widest text-lime-ink uppercase">
            {c.activityName(workout.activityId)} · {workout.focus}
          </p>
          <h1 className="mt-1 font-display text-5xl leading-[0.9] font-extrabold uppercase italic">{workout.title}</h1>
          <p className="mt-3 text-muted-foreground">{workout.description}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-muted-foreground" aria-hidden />
              {t("workouts.approxMinutes", { count: estimateWorkoutMinutes(workout) })}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ListOrdered className="size-4 text-muted-foreground" aria-hidden />
              {tn("workouts.exercises", workout.steps.length)}
            </span>
            <LevelBadge level={workout.level} />
          </div>
          {equipment.length > 0 && (
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Dumbbell className="size-4" aria-hidden /> {t("workouts.youllNeed", { items: equipment.join(t("workouts.listSeparator")) })}
            </p>
          )}
          {timesDone > 0 && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Target className="size-4 text-lime-ink" aria-hidden /> {tn("workouts.completed", timesDone)}
            </p>
          )}
          <div className="mt-6 hidden lg:block">
            <Link href={`/workout/session/${workout.id}`} className={buttonVariants({ size: "xl" })}>
              <Play className="fill-current" /> {t("workouts.startWorkout")}
            </Link>
          </div>
        </div>
      </div>

      <section className="mt-10" aria-labelledby="plan-title">
        <h2 id="plan-title" className="mb-3 font-display text-2xl font-bold uppercase italic">
          {t("workouts.plan")}
        </h2>
        <ol className="flex flex-col gap-2">
          {workout.steps.map((step, i) => {
            const ex = c.exercise(getExercise(step.exerciseId));
            const isLast = i === workout.steps.length - 1;
            return (
              <li key={`${step.exerciseId}-${i}`}>
                <details className="group rounded-3xl border bg-card [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center gap-4 p-3 pr-4">
                    <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-muted">
                      <ExerciseFigure pose={ex.pose} paused label={ex.name} className="size-14" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-muted-foreground">{t("workouts.exerciseN", { n: i + 1 })}</span>
                      <span className="block truncate font-semibold">{ex.name}</span>
                      <span className="block text-sm text-lime-ink">
                        {stepTarget(step, t)}
                        {step.note ? <span className="text-muted-foreground"> · {step.note}</span> : null}
                      </span>
                    </span>
                    <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
                  </summary>
                  <div className="border-t px-4 py-4 sm:pl-[5.75rem]">
                    <ol className="flex list-decimal flex-col gap-1 pl-4 text-sm text-muted-foreground">
                      {ex.instructions.map((ins) => (
                        <li key={ins}>{ins}</li>
                      ))}
                    </ol>
                    <p className="mt-3 text-sm">
                      <span className="font-semibold">{t("workouts.coachCue")}</span> {ex.cue}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("workouts.works", { muscles: ex.muscles.join(t("workouts.listSeparator")) })}
                    </p>
                  </div>
                </details>
                {!isLast && step.restAfter > 0 && (
                  <p className="flex items-center gap-2 py-2 pl-8 text-xs text-muted-foreground">
                    <Timer className="size-3.5" aria-hidden /> {t("workouts.restSec", { count: step.restAfter })}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="pb-safe fixed inset-x-0 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 px-4 pb-3 lg:hidden">
        <Link
          href={`/workout/session/${workout.id}`}
          className={cn(buttonVariants({ size: "xl" }), "w-full shadow-xl shadow-black/30")}
        >
          <Play className="fill-current" /> {t("workouts.startWorkout")}
        </Link>
      </div>
    </div>
  );
}
