/**
 * Pure functions that derive statistics from the workout history.
 * History is the single source of truth; nothing here is invented.
 */
import { addDays, dayKey, startOfDay, startOfWeek } from "./dates";
import { LOCALE_INFO } from "./i18n/config";
import { translate, type MessageKey } from "./i18n/translate";
import type { Locale, Preferences, WorkoutRecord } from "./types";

/** Without a locale, keep the device default (previous behaviour). */
const intlOf = (locale?: Locale) => (locale ? LOCALE_INFO[locale].intl : undefined);

export interface Stats {
  totalWorkouts: number;
  totalMinutes: number;
  currentStreak: number;
  longestStreak: number;
  thisWeekWorkouts: number;
  thisWeekMinutes: number;
  /** distinct days trained this week */
  thisWeekDays: number;
  weeklyGoal: number;
  weeklyGoalPct: number;
  activeDays: Set<string>;
  todayDone: boolean;
}

export function activeDaySet(history: WorkoutRecord[]): Set<string> {
  return new Set(history.map((r) => dayKey(new Date(r.completedAt))));
}

export function currentStreak(days: Set<string>, now = new Date()): number {
  let cursor = startOfDay(now);
  // A streak is still alive if the last workout was yesterday.
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function longestStreak(days: Set<string>): number {
  const sorted = Array.from(days).sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const k of sorted) {
    const [y, m, d] = k.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    run = prev && dayKey(addDays(prev, 1)) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}

const minutesOf = (records: WorkoutRecord[]) =>
  Math.round(records.reduce((acc, r) => acc + r.durationSec, 0) / 60);

export function computeStats(history: WorkoutRecord[], prefs: Preferences, now = new Date()): Stats {
  const days = activeDaySet(history);
  const weekStart = startOfWeek(now).getTime();
  const thisWeek = history.filter((r) => new Date(r.completedAt).getTime() >= weekStart);
  const thisWeekDays = new Set(thisWeek.map((r) => dayKey(new Date(r.completedAt)))).size;
  const weeklyGoal = Math.max(1, prefs.daysPerWeek);
  return {
    totalWorkouts: history.length,
    totalMinutes: minutesOf(history),
    currentStreak: currentStreak(days, now),
    longestStreak: longestStreak(days),
    thisWeekWorkouts: thisWeek.length,
    thisWeekMinutes: minutesOf(thisWeek),
    thisWeekDays,
    weeklyGoal,
    // Goal is measured in active days, so two workouts on one day count once.
    weeklyGoalPct: Math.min(100, Math.round((thisWeekDays / weeklyGoal) * 100)),
    activeDays: days,
    todayDone: days.has(dayKey(now)),
  };
}

export interface DayPoint {
  label: string;
  date: string;
  minutes: number;
  workouts: number;
  isToday: boolean;
}

/** Current Monday–Sunday week */
export function weekSeries(history: WorkoutRecord[], now = new Date(), locale: Locale = "en"): DayPoint[] {
  const start = startOfWeek(now);
  const todayKey = dayKey(now);
  const days = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
  const labels = days.map((d) => translate(locale, `catalog.weekdays.${d}.short` as MessageKey));
  return labels.map((label, i) => {
    const key = dayKey(addDays(start, i));
    const recs = history.filter((r) => dayKey(new Date(r.completedAt)) === key);
    return { label, date: key, minutes: minutesOf(recs), workouts: recs.length, isToday: key === todayKey };
  });
}

export interface PeriodPoint {
  label: string;
  minutes: number;
  workouts: number;
}

/** Totals per week for the last `weeks` weeks (oldest first) */
export function weeklyTotals(history: WorkoutRecord[], weeks = 8, now = new Date(), locale?: Locale): PeriodPoint[] {
  const thisWeek = startOfWeek(now);
  const out: PeriodPoint[] = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const start = addDays(thisWeek, -7 * i);
    const end = addDays(start, 7);
    const recs = history.filter((r) => {
      const t = new Date(r.completedAt).getTime();
      return t >= start.getTime() && t < end.getTime();
    });
    out.push({
      label: start.toLocaleDateString(intlOf(locale), { month: "short", day: "numeric" }),
      minutes: minutesOf(recs),
      workouts: recs.length,
    });
  }
  return out;
}

/** Totals per calendar month for the last `months` months (oldest first) */
export function monthlyTotals(history: WorkoutRecord[], months = 6, now = new Date(), locale?: Locale): PeriodPoint[] {
  const out: PeriodPoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const recs = history.filter((r) => {
      const t = new Date(r.completedAt).getTime();
      return t >= start.getTime() && t < end.getTime();
    });
    out.push({
      label: start.toLocaleDateString(intlOf(locale), { month: "short" }),
      minutes: minutesOf(recs),
      workouts: recs.length,
    });
  }
  return out;
}

/** Workouts this calendar month */
export function monthCount(history: WorkoutRecord[], now = new Date()): number {
  return history.filter((r) => {
    const d = new Date(r.completedAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  }).length;
}
