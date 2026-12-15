"use client";

import { Clock, ListOrdered } from "lucide-react";
import Link from "next/link";
import { ActivityArt } from "@/components/illustrations/activity-art";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/hooks/use-i18n";
import { estimateWorkoutMinutes } from "@/lib/data/workouts";
import type { Workout } from "@/lib/types";
import { cn } from "@/lib/utils";

export function LevelBadge({ level, className }: { level: Workout["level"]; className?: string }) {
  const { c } = useI18n();
  return (
    <Badge variant="secondary" className={cn("h-6 gap-1 px-2.5 text-[11px] font-semibold tracking-wide uppercase", className)}>
      <span className="flex items-end gap-px" aria-hidden>
        {[1, 2, 3].map((b) => (
          <span
            key={b}
            className={cn(
              "w-[3px] rounded-full",
              b <= { beginner: 1, intermediate: 2, advanced: 3 }[level] ? "bg-lime-ink" : "bg-foreground/20",
            )}
            style={{ height: 3 + b * 2 }}
          />
        ))}
      </span>
      {c.level(level).label}
    </Badge>
  );
}

export function WorkoutCard({ workout: source, className }: { workout: Workout; className?: string }) {
  const { t, tn, c } = useI18n();
  const workout = c.workout(source);
  return (
    <Link
      href={`/workouts/${workout.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-3xl border bg-card transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99]",
        className,
      )}
    >
      <ActivityArt id={workout.activityId} name={workout.title} size="lg" />
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
          {c.activityName(workout.activityId)} · {workout.focus}
        </p>
        <h3 className="mt-1 font-display text-2xl leading-tight font-bold uppercase italic group-hover:text-lime-ink">
          {workout.title}
        </h3>
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden /> {t("workouts.minutes", { count: estimateWorkoutMinutes(workout) })}
          </span>
          <span className="inline-flex items-center gap-1">
            <ListOrdered className="size-3.5" aria-hidden /> {tn("workouts.exercises", workout.steps.length)}
          </span>
          <LevelBadge level={workout.level} className="ml-auto" />
        </div>
      </div>
    </Link>
  );
}
