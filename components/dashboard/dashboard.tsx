"use client";

import { ArrowRight, Check, CheckCircle2, Clock, Flame, ListOrdered, Play, Target, Timer, Trophy } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { GOAL_ICONS } from "@/components/app/icons";
import { SectionSkeleton } from "@/components/app/loader";
import { ActivityArt } from "@/components/illustrations/activity-art";
import { SimpleBarChart } from "@/components/progress/bar-chart";
import { ProgressRing, StatTile } from "@/components/progress/stat-tile";
import { buttonVariants } from "@/components/ui/button";
import { LevelBadge, WorkoutCard } from "@/components/workout/workout-card";
import { useFitnessData } from "@/hooks/use-fitness-data";
import { activityName } from "@/lib/data/activities";
import { goalLabel, WEEKDAY_LABELS } from "@/lib/data/catalog";
import { estimateWorkoutMinutes } from "@/lib/data/workouts";
import { addDays, dayKey, formatDuration, greeting, startOfWeek } from "@/lib/dates";
import { weekSeries } from "@/lib/progress";
import { rankWorkouts, todaysRecommendation } from "@/lib/recommend";
import { WEEKDAYS } from "@/lib/storage";
import { cn } from "@/lib/utils";

export function Dashboard() {
  const { ready, user, prefs, history, stats } = useFitnessData();
  const now = useMemo(() => new Date(), []);
  const rec = useMemo(() => todaysRecommendation(prefs, history, now), [prefs, history, now]);
  const week = useMemo(() => weekSeries(history, now), [history, now]);
  const more = useMemo(
    () => rankWorkouts(prefs).filter((w) => w.id !== rec.workout.id).slice(0, 3),
    [prefs, rec.workout.id],
  );

  if (!ready || !user) {
    return (
      <div className="flex flex-col gap-4 pt-10">
        <SectionSkeleton className="h-16" />
        <SectionSkeleton className="h-72" />
        <SectionSkeleton className="h-32" />
      </div>
    );
  }

  const w = rec.workout;
  const weekStart = startOfWeek(now);
  const todayKey = dayKey(now);

  return (
    <div className="flex flex-col gap-6 pb-6">
      <header className="flex items-center justify-between gap-4 pt-6 lg:pt-10">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            {now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="mt-1 font-display text-4xl leading-[0.95] break-words font-extrabold uppercase italic sm:text-5xl">
            {greeting(now)},{" "}
            <span className="text-lime-ink">{user.name}</span>
          </h1>
        </div>
        <Link
          href="/profile"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-lime font-display text-2xl font-bold text-black uppercase lg:hidden"
          aria-label="Your profile"
        >
          {user.name.charAt(0)}
        </Link>
      </header>

      {/* Today's workout */}
      <section aria-labelledby="today-title" className="overflow-hidden rounded-[2rem] border bg-card">
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <ActivityArt id={w.activityId} name={w.title} animate size="lg" className="md:aspect-auto md:h-full" />
          <div className="flex flex-col p-5 sm:p-6">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-widest text-lime-ink uppercase">
              {stats.todayDone ? <CheckCircle2 className="size-4" aria-hidden /> : <Flame className="size-4" aria-hidden />}
              {stats.todayDone ? "Completed today" : rec.isTrainingDay ? "Today's workout" : "Recovery day"}
            </p>
            <h2 id="today-title" className="mt-2 font-display text-4xl leading-[0.95] font-extrabold uppercase italic">
              {w.title}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{rec.reason}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-4 text-muted-foreground" aria-hidden />
                {estimateWorkoutMinutes(w)} min
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ListOrdered className="size-4 text-muted-foreground" aria-hidden />
                {w.steps.length} exercises
              </span>
              <LevelBadge level={w.level} />
            </div>
            <div className="mt-auto flex flex-wrap gap-2 pt-6">
              <Link href={`/workout/session/${w.id}`} className={buttonVariants({ size: "xl" })}>
                <Play className="fill-current" /> {stats.todayDone ? "Train again" : "Start workout"}
              </Link>
              <Link href={`/workouts/${w.id}`} className={buttonVariants({ variant: "outline", size: "xl" })}>
                Details
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Key numbers */}
      <section aria-label="Your stats" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={Trophy} label="Workouts completed" value={stats.totalWorkouts} />
        <StatTile icon={Timer} label="Active minutes" value={stats.totalMinutes} unit="min" />
        <StatTile
          icon={Flame}
          label="Current streak"
          value={stats.currentStreak}
          unit={stats.currentStreak === 1 ? "day" : "days"}
          hint={stats.longestStreak > 0 ? `Best: ${stats.longestStreak}` : undefined}
        />
        <StatTile
          icon={Target}
          label="This week"
          value={stats.thisWeekWorkouts}
          unit={stats.thisWeekWorkouts === 1 ? "workout" : "workouts"}
          hint={`${stats.thisWeekMinutes} active min`}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        {/* Weekly goal */}
        <section aria-labelledby="goal-title" className="rounded-3xl border bg-card p-5 sm:p-6">
          <h2 id="goal-title" className="font-semibold">
            Weekly goal
          </h2>
          <div className="mt-4 flex items-center gap-5">
            <ProgressRing value={stats.weeklyGoalPct} label="Weekly goal completion">
              <span>
                <span className="block font-display text-3xl leading-none font-extrabold">{stats.weeklyGoalPct}%</span>
                <span className="text-[11px] text-muted-foreground">complete</span>
              </span>
            </ProgressRing>
            <div className="min-w-0">
              <p className="text-sm">
                <strong className="font-semibold">
                  {stats.thisWeekDays} of {stats.weeklyGoal}
                </strong>{" "}
                training days done
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats.weeklyGoalPct >= 100 ? "Goal reached. Anything extra is a bonus!" : "Keep it up: every session counts."}
              </p>
            </div>
          </div>
          <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label="This week">
            {WEEKDAYS.map((d, i) => {
              const key = dayKey(addDays(weekStart, i));
              const done = stats.activeDays.has(key);
              const planned = prefs.preferredDays.includes(d);
              const isToday = key === todayKey;
              return (
                <li key={d} className="flex flex-col items-center gap-1.5">
                  <span
                    className={cn(
                      "grid aspect-square w-full max-w-10 place-items-center rounded-full border text-xs",
                      done && "border-primary bg-primary text-primary-foreground",
                      !done && planned && "border-dashed border-foreground/40",
                      isToday && !done && "ring-2 ring-primary ring-offset-2 ring-offset-card",
                    )}
                    aria-label={`${WEEKDAY_LABELS[d].long}: ${done ? "trained" : planned ? "planned" : "rest"}`}
                  >
                    {done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : null}
                  </span>
                  <span className={cn("text-[11px]", isToday ? "font-bold" : "text-muted-foreground")}>
                    {WEEKDAY_LABELS[d].short.charAt(0)}
                  </span>
                </li>
              );
            })}
          </ol>
          <div className="mt-5 border-t pt-4">
            <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">Your goals</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {prefs.goals.map((g) => {
                const Icon = GOAL_ICONS[g];
                return (
                  <li key={g} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs">
                    <Icon className="size-3.5 text-lime-ink" aria-hidden />
                    {goalLabel(g)}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Weekly chart */}
        <section aria-labelledby="week-title" className="rounded-3xl border bg-card p-5 sm:p-6">
          <h2 id="week-title" className="font-semibold">
            Active minutes this week
          </h2>
          <p className="mb-6 text-xs text-muted-foreground">{stats.thisWeekMinutes} min so far</p>
          <SimpleBarChart
            title="Active minutes per day this week"
            unit="min"
            height={220}
            data={week.map((d) => ({
              label: d.label,
              value: d.minutes,
              highlight: d.isToday,
              detail: new Date(`${d.date}T12:00:00`).toLocaleDateString(undefined, {
                weekday: "long",
                month: "short",
                day: "numeric",
              }),
            }))}
          />
        </section>
      </div>

      {/* Recent */}
      <section aria-labelledby="recent-title">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="recent-title" className="font-display text-2xl font-bold uppercase italic">
            Recent activity
          </h2>
          {history.length > 0 && (
            <Link href="/progress" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              All history <ArrowRight className="size-4" />
            </Link>
          )}
        </div>
        {history.length === 0 ? (
          <div className="rounded-3xl border border-dashed p-6 text-center">
            <p className="font-semibold">No workouts yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Start today&apos;s workout and your progress will appear here.</p>
          </div>
        ) : (
          <ul className="divide-y rounded-3xl border bg-card">
            {history.slice(0, 3).map((r) => (
              <li key={r.id} className="flex items-center gap-4 p-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
                  <CheckCircle2 className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{r.workoutTitle}</p>
                  <p className="text-xs text-muted-foreground">
                    {activityName(r.activityId)} ·{" "}
                    {new Date(r.completedAt).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatDuration(r.durationSec)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* More */}
      <section aria-labelledby="more-title">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="more-title" className="font-display text-2xl font-bold uppercase italic">
            More for you
          </h2>
          <Link href="/workouts" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            Library <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
          {more.map((wk) => (
            <WorkoutCard key={wk.id} workout={wk} className="w-[78%] shrink-0 snap-start sm:w-auto" />
          ))}
        </div>
      </section>
    </div>
  );
}
