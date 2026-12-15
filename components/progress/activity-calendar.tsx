"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { useI18n } from "@/hooks/use-i18n";
import { addDays, dayKey, formatDuration } from "@/lib/dates";
import { WEEKDAYS } from "@/lib/storage";
import type { WorkoutRecord } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ActivityCalendar({ history }: { history: WorkoutRecord[] }) {
  const { t, tn, locale, formatDate, c } = useI18n();
  const today = useMemo(() => new Date(), []);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<string>(dayKey(today));

  const byDay = useMemo(() => {
    const map = new Map<string, WorkoutRecord[]>();
    for (const r of history) {
      const k = dayKey(new Date(r.completedAt));
      map.set(k, [...(map.get(k) ?? []), r]);
    }
    return map;
  }, [history]);

  const cells = useMemo(() => {
    const first = month;
    const lead = (first.getDay() + 6) % 7; // Monday-first grid
    const start = addDays(first, -lead);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [month]);

  const monthCount = cells.filter((d) => d.getMonth() === month.getMonth() && byDay.has(dayKey(d))).length;
  const isCurrentMonth = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
  const selectedRecords = byDay.get(selected) ?? [];
  const todayKey = dayKey(today);

  const shift = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <p className="font-semibold">{formatDate(month, { month: "long", year: "numeric" })}</p>
          <p className="text-xs text-muted-foreground">
            {tn("progress.calendar.activeDays", monthCount)}
          </p>
        </div>
        <div className="flex gap-1">
          <button type="button" onClick={() => shift(-1)} className="grid size-9 place-items-center rounded-full hover:bg-muted" aria-label={t("progress.calendar.previous")}>
            <ChevronLeft className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            disabled={isCurrentMonth}
            className="grid size-9 place-items-center rounded-full hover:bg-muted disabled:opacity-30"
            aria-label={t("progress.calendar.next")}
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center" role="grid" aria-label={t("progress.calendar.grid")}>
        {WEEKDAYS.map((d) => {
          const short = c.weekday(d).short;
          return (
            <div key={d} role="columnheader" className="pb-1 text-[11px] text-muted-foreground">
              {short.charAt(0)}
              <span className="sr-only">{short.slice(1)}</span>
            </div>
          );
        })}
        {cells.map((d) => {
          const k = dayKey(d);
          const inMonth = d.getMonth() === month.getMonth();
          const count = byDay.get(k)?.length ?? 0;
          const future = d > today && k !== todayKey;
          return (
            <button
              key={k}
              type="button"
              role="gridcell"
              disabled={future || !inMonth}
              onClick={() => setSelected(k)}
              aria-selected={selected === k}
              aria-label={t("progress.calendar.dayLabel", {
                date: formatDate(d, { weekday: "long", month: "long", day: "numeric" }),
                status: count ? tn("progress.calendar.workouts", count) : t("progress.calendar.noWorkouts"),
              })}
              className={cn(
                "relative mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full text-sm tabular-nums transition-colors",
                !inMonth && "invisible",
                future && "text-muted-foreground/40",
                count > 0 && "bg-primary font-semibold text-primary-foreground",
                count === 0 && !future && "hover:bg-muted",
                k === todayKey && count === 0 && "ring-1 ring-foreground/40",
                selected === k && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
              )}
            >
              {d.getDate()}
              {count > 1 && (
                <span className="absolute -top-0.5 -right-0.5 grid size-4 place-items-center rounded-full bg-foreground text-[9px] text-background">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 border-t pt-4" aria-live="polite">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          {formatDate(new Date(`${selected}T12:00:00`), { weekday: "long", month: "short", day: "numeric" })}
        </p>
        {selectedRecords.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">{t("progress.calendar.noWorkoutsDay")}</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1.5">
            {selectedRecords.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate">{c.workoutTitle(r.workoutId, r.workoutTitle)}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums">{formatDuration(r.durationSec, locale)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
