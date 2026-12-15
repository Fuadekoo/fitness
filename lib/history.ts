import { newlyUnlocked, type Achievement } from "./achievements";
import { computeStats, type Stats } from "./progress";
import { readKey, STORAGE_KEYS, writeKey } from "./storage";
import type { Workout, WorkoutRecord } from "./types";

export interface SaveResult {
  ok: boolean;
  record: WorkoutRecord;
  stats: Stats;
  unlocked: Achievement[];
}

/** Persist a finished session (called only after the user taps Finish). */
export function saveWorkout(
  workout: Workout,
  input: { startedAt: string; activeMs: number; exercisesCompleted: number },
): SaveResult {
  const completedAt = new Date().toISOString();
  const record: WorkoutRecord = {
    id: `${workout.id}-${Date.now().toString(36)}`,
    workoutId: workout.id,
    workoutTitle: workout.title,
    activityId: workout.activityId,
    startedAt: input.startedAt,
    completedAt,
    durationSec: Math.round(input.activeMs / 1000),
    exercisesCompleted: input.exercisesCompleted,
    totalExercises: workout.steps.length,
    fullCompletion: input.exercisesCompleted === workout.steps.length,
  };

  const history = [record, ...readKey(STORAGE_KEYS.history)];
  const ok = writeKey(STORAGE_KEYS.history, history);

  const prefs = readKey(STORAGE_KEYS.preferences);
  const stats = computeStats(history, prefs);
  const progress = readKey(STORAGE_KEYS.progress);
  const unlocked = ok ? newlyUnlocked(stats, progress.unlockedAchievements) : [];
  writeKey(STORAGE_KEYS.progress, {
    unlockedAchievements: [...progress.unlockedAchievements, ...unlocked.map((a) => a.id)],
    bestStreak: Math.max(progress.bestStreak, stats.longestStreak),
  });

  return { ok, record, stats, unlocked };
}

export function deleteRecord(id: string): void {
  writeKey(
    STORAGE_KEYS.history,
    readKey(STORAGE_KEYS.history).filter((r) => r.id !== id),
  );
}
