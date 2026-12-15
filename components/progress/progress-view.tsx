"use client";

import { CalendarDays, CheckCircle2, CircleDashed, Flame, Lock, Medal, Target, Timer, Trash2, Trophy } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/app/app-shell";
import { SectionSkeleton } from "@/components/app/loader";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCloseOnHide } from "@/hooks/use-close-on-hide";
import { useFitnessData } from "@/hooks/use-fitness-data";
import { useI18n, type I18n } from "@/hooks/use-i18n";
import { ACHIEVEMENTS, localizeAchievement } from "@/lib/achievements";
import { formatDuration } from "@/lib/dates";
import { deleteRecord } from "@/lib/history";
import { monthCount, monthlyTotals, weeklyTotals, weekSeries } from "@/lib/progress";
import type { WorkoutRecord } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ActivityCalendar } from "./activity-calendar";
import { SimpleBarChart } from "./bar-chart";
import { ProgressRing, StatTile } from "./stat-tile";

type Range = "week" | "weeks" | "months";
const RANGES: Range[] = ["week", "weeks", "months"];

function groupByDate(history: WorkoutRecord[], formatDate: I18n["formatDate"]) {
  const groups: { label: string; items: WorkoutRecord[] }[] = [];
  for (const r of history) {
    const label = formatDate(new Date(r.completedAt), {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const g = groups.at(-1);
    if (g && g.label === label) g.items.push(r);
    else groups.push({ label, items: [r] });
  }
  return groups;
}

export function ProgressView() {
  const { ready, history, stats, progress } = useFitnessData();
  const { t, tn, locale, formatDate, formatTime, c } = useI18n();
  const [range, setRange] = useState<Range>("week");
  const [toDelete, setToDelete] = useState<WorkoutRecord | null>(null);
  useCloseOnHide(() => setToDelete(null));
  const [showAll, setShowAll] = useState(false);

  const chart = useMemo(() => {
    if (range === "week") {
      return {
        title: t("progress.chart.weekTitle"),
        unit: t("common.min"),
        data: weekSeries(history, undefined, locale).map((d) => ({
          label: d.label,
          value: d.minutes,
          highlight: d.isToday,
          detail: formatDate(new Date(`${d.date}T12:00:00`), { weekday: "long", month: "short", day: "numeric" }),
        })),
      };
    }
    if (range === "weeks") {
      const pts = weeklyTotals(history, 8, undefined, locale);
      return {
        title: t("progress.chart.weeksTitle"),
        unit: t("common.min"),
        data: pts.map((p, i) => ({
          label: p.label,
          value: p.minutes,
          highlight: i === pts.length - 1,
          detail: t("progress.chart.weekOf", { label: p.label }),
        })),
      };
    }
    const pts = monthlyTotals(history, 6, undefined, locale);
    return {
      title: t("progress.chart.monthsTitle"),
      unit: t("progress.chart.unitWorkouts"),
      data: pts.map((p, i) => ({ label: p.label, value: p.workouts, highlight: i === pts.length - 1 })),
    };
  }, [range, history, t, locale, formatDate]);

  if (!ready) {
    return (
      <div className="flex flex-col gap-4 pt-10">
        <SectionSkeleton className="h-16" />
        <SectionSkeleton className="h-32" />
        <SectionSkeleton className="h-72" />
      </div>
    );
  }

  const fullRate = history.length ? Math.round((history.filter((r) => r.fullCompletion).length / history.length) * 100) : 0;
  const unlocked = new Set(progress.unlockedAchievements);
  const groups = groupByDate(showAll ? history : history.slice(0, 15), formatDate);

  return (
    <div className="flex flex-col gap-6 pb-6">
      <PageHeader eyebrow={t("progress.eyebrow")} title={t("progress.title")} subtitle={t("progress.subtitle")} />

      {history.length === 0 && (
        <div className="flex flex-col items-center rounded-3xl border border-dashed p-8 text-center">
          <CircleDashed className="size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 font-semibold">{t("progress.empty.title")}</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {t("progress.empty.body")}
          </p>
          <Link href="/dashboard" className={cn(buttonVariants({ size: "pill" }), "mt-4")}>
            {t("progress.empty.cta")}
          </Link>
        </div>
      )}

      <section aria-label={t("progress.totals")} className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          icon={Trophy}
          label={t("progress.completedWorkouts")}
          value={stats.totalWorkouts}
          hint={t("progress.thisMonth", { count: monthCount(history) })} />
        <StatTile
          icon={Timer}
          label={t("progress.activeMinutes")}
          value={stats.totalMinutes}
          unit={t("common.min")}
          hint={t("progress.thisWeek", { count: stats.thisWeekMinutes })} />
        <StatTile
          icon={Flame}
          label={t("progress.currentStreak")}
          value={stats.currentStreak}
          unit={tn("progress.unitDays", stats.currentStreak)}
        />
        <StatTile
          icon={Medal}
          label={t("progress.longestStreak")}
          value={Math.max(stats.longestStreak, progress.bestStreak)}
          unit={tn("progress.unitDays", Math.max(stats.longestStreak, progress.bestStreak))}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section data-tour="progress-chart" aria-labelledby="activity-title" className="rounded-3xl border bg-card p-5 sm:p-6">
          <h2 id="activity-title" className="font-semibold">
            {t("progress.activity")}
          </h2>
          <Tabs value={range} onValueChange={(v) => setRange(v as Range)} className="mt-3 mb-14">
            <TabsList aria-label={t("progress.timeRange")} className="h-10! w-full rounded-full p-1">
              {RANGES.map((r) => (
                <TabsTrigger key={r} value={r} className="rounded-full data-active:bg-background">
                  {t(`progress.ranges.${r}`)}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <SimpleBarChart key={range} title={chart.title} unit={chart.unit} data={chart.data} height={240} />
        </section>

        <section aria-labelledby="goal-title" className="flex flex-col gap-4 rounded-3xl border bg-card p-5 sm:p-6">
          <h2 id="goal-title" className="font-semibold">
            {t("progress.goalCompletion")}
          </h2>
          <div className="flex items-center gap-5">
            <ProgressRing value={stats.weeklyGoalPct} label={t("progress.weeklyGoalCompletion")} size={110}>
              <span className="font-display text-3xl leading-none font-extrabold">{stats.weeklyGoalPct}%</span>
            </ProgressRing>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <Target className="size-4 text-lime-ink" aria-hidden /> {t("progress.weeklyGoal")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("progress.daysThisWeek", { done: stats.thisWeekDays, goal: stats.weeklyGoal })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-5 border-t pt-4">
            <ProgressRing value={fullRate} label={t("progress.finishedInFull")} size={110}>
              <span className="font-display text-3xl leading-none font-extrabold">{fullRate}%</span>
            </ProgressRing>
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold">
                <CheckCircle2 className="size-4 text-lime-ink" aria-hidden /> {t("progress.completionRate")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{t("progress.completionRateHint")}</p>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section data-tour="progress-calendar" aria-labelledby="cal-title" className="rounded-3xl border bg-card p-5 sm:p-6">
          <h2 id="cal-title" className="mb-4 flex items-center gap-2 font-semibold">
            <CalendarDays className="size-4 text-lime-ink" aria-hidden /> {t("progress.calendarTitle")}
          </h2>
          <ActivityCalendar history={history} />
        </section>

        <section aria-labelledby="ach-title" className="rounded-3xl border bg-card p-5 sm:p-6">
          <h2 id="ach-title" className="flex items-center justify-between font-semibold">
            <span className="flex items-center gap-2">
              <Trophy className="size-4 text-lime-ink" aria-hidden /> {t("progress.achievementsTitle")}
            </span>
            <span className="text-xs font-normal text-muted-foreground">
              {unlocked.size}/{ACHIEVEMENTS.length}
            </span>
          </h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ACHIEVEMENTS.map((achievement) => {
              const a = localizeAchievement(achievement, locale);
              const on = unlocked.has(a.id);
              return (
                <li
                  key={a.id}
                  className={cn("flex flex-col items-start gap-2 rounded-2xl border p-3", on ? "border-primary/50 bg-primary/10" : "opacity-60")}
                >
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-full",
                      on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {on ? <Trophy className="size-4" aria-hidden /> : <Lock className="size-3.5" aria-hidden />}
                  </span>
                  <span>
                    <span className="block text-sm leading-tight font-semibold">{a.title}</span>
                    <span className="block text-[11px] leading-snug text-muted-foreground">{a.description}</span>
                  </span>
                  <span className="sr-only">{on ? t("progress.unlocked") : t("progress.locked")}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section aria-labelledby="history-title">
        <h2 id="history-title" className="mb-3 font-display text-2xl font-bold uppercase italic">
          {t("progress.history.title")}
        </h2>
        {history.length === 0 ? (
          <p className="rounded-3xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            {t("progress.history.empty")}
          </p>
        ) : (
          <div className="flex flex-col gap-5">
            {groups.map((g) => (
              <div key={g.label}>
                <p className="mb-2 text-xs font-semibold tracking-widest text-muted-foreground uppercase">{g.label}</p>
                <ul className="divide-y rounded-3xl border bg-card">
                  {g.items.map((r) => (
                    <li key={r.id} className="flex items-center gap-4 p-4">
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-2xl",
                          r.fullCompletion ? "bg-primary text-primary-foreground" : "bg-muted",
                        )}
                      >
                        <CheckCircle2 className="size-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link href={`/workouts/${r.workoutId}`} className="block truncate font-semibold hover:underline">
                          {c.workoutTitle(r.workoutId, r.workoutTitle)}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                          {c.activityName(r.activityId)} ·{" "}
                          {t("progress.history.exercises", { done: r.exercisesCompleted, total: r.totalExercises })} ·{" "}
                          {formatTime(new Date(r.completedAt), { hour: "numeric", minute: "2-digit" })}
                        </p>
                      </div>
                      <span className="text-sm font-semibold tabular-nums">{formatDuration(r.durationSec, locale)}</span>
                      <button
                        type="button"
                        onClick={() => setToDelete(r)}
                        className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-destructive"
                        aria-label={t("progress.history.delete", { title: c.workoutTitle(r.workoutId, r.workoutTitle) })}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            {history.length > 15 && (
              <Button variant="outline" size="pill" className="self-center" onClick={() => setShowAll((v) => !v)}>
                {showAll ? t("progress.history.showLess") : t("progress.history.showAll", { count: history.length })}
              </Button>
            )}
          </div>
        )}
      </section>

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent className="rounded-3xl p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-3xl font-extrabold uppercase italic">
              {t("progress.deleteDialog.title")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {toDelete
                ? t("progress.deleteDialog.body", { title: c.workoutTitle(toDelete.workoutId, toDelete.workoutTitle) })
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="-mx-6 -mb-6 rounded-b-3xl p-6">
            <AlertDialogCancel size="pill">{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              size="pill"
              variant="destructive"
              onClick={() => {
                if (toDelete) deleteRecord(toDelete.id);
                setToDelete(null);
                toast.success(t("progress.deleteDialog.removed"));
              }}
            >
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
