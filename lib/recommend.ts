import { dayKey, weekdayOf } from "./dates";
import { estimateWorkoutMinutes, WORKOUTS } from "./data/workouts";
import { translate, type MessageKey } from "./i18n/translate";
import type { FitnessLevel, Locale, Preferences, Workout, WorkoutRecord } from "./types";

const LEVEL_RANK: Record<FitnessLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };

export function scoreWorkout(w: Workout, prefs: Preferences): number {
  let score = 0;
  if (prefs.sports.includes(w.activityId)) score += 4;
  if (prefs.level) {
    const diff = LEVEL_RANK[w.level] - LEVEL_RANK[prefs.level];
    if (diff === 0) score += 3;
    else if (diff === -1) score += 1;
    else if (diff > 0) score -= 2 * diff; // too hard
    else score -= 1;
  }
  score += w.goals.filter((g) => prefs.goals.includes(g)).length;
  const diffMin = Math.abs(estimateWorkoutMinutes(w) - prefs.minutesPerSession);
  score -= diffMin / 15;
  return score;
}

export function rankWorkouts(prefs: Preferences): Workout[] {
  return [...WORKOUTS].sort((a, b) => scoreWorkout(b, prefs) - scoreWorkout(a, prefs));
}

export interface Recommendation {
  workout: Workout;
  /** false when today isn't one of the user's preferred days */
  isTrainingDay: boolean;
  reason: string;
}

/** English keeps the raw level id ("beginner"); other languages use the catalog label. */
function levelWord(level: FitnessLevel | null, locale: Locale): string {
  if (!level) return translate(locale, "dashboard.reason.currentLevel");
  return locale === "en" ? level : translate(locale, `catalog.levels.${level}.label` as MessageKey);
}

function dayIndex(d: Date): number {
  return Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000);
}

/**
 * Picks today's workout. Deterministic for a given day, rotates through the
 * best matches, and avoids repeating the most recent workout.
 */
export function todaysRecommendation(
  prefs: Preferences,
  history: WorkoutRecord[],
  now = new Date(),
  locale: Locale = "en",
): Recommendation {
  const isTrainingDay = prefs.preferredDays.length === 0 || prefs.preferredDays.includes(weekdayOf(now));
  const lastId = history[0]?.workoutId;

  // If the user already trained today, show what they actually did (even on a recovery day).
  const todayRecord = history.find((r) => dayKey(new Date(r.completedAt)) === dayKey(now));
  if (todayRecord) {
    const done = WORKOUTS.find((w) => w.id === todayRecord.workoutId);
    if (done) return { workout: done, isTrainingDay, reason: translate(locale, "dashboard.reason.done") };
  }

  if (!isTrainingDay) {
    const recovery = WORKOUTS.find((w) => w.id === "mobility-stretch")!;
    return {
      workout: recovery,
      isTrainingDay,
      reason: translate(locale, "dashboard.reason.recovery"),
    };
  }

  const ranked = rankWorkouts(prefs);

  const pool = ranked.slice(0, 4).filter((w) => w.id !== lastId);
  const pick = pool[dayIndex(now) % pool.length] ?? ranked[0];
  const matchesSport = prefs.sports.includes(pick.activityId);
  return {
    workout: pick,
    isTrainingDay,
    reason: matchesSport
      ? translate(locale, "dashboard.reason.sport", { level: levelWord(prefs.level, locale) })
      : translate(locale, "dashboard.reason.goals", { minutes: prefs.minutesPerSession }),
  };
}
