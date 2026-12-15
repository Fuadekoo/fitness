import { workoutsForActivity } from "./data/workouts";
import type { ActivityId, FitnessLevel, Workout } from "./types";

const RANK: Record<FitnessLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/** The best workout to start for an activity, given the user's level. */
export function starterWorkout(id: ActivityId, level: FitnessLevel | null): Workout | undefined {
  const list = workoutsForActivity(id);
  if (list.length === 0) return undefined;
  const target = RANK[level ?? "beginner"];
  return [...list].sort((a, b) => {
    const da = Math.abs(RANK[a.level] - target) + (RANK[a.level] > target ? 0.5 : 0);
    const db = Math.abs(RANK[b.level] - target) + (RANK[b.level] > target ? 0.5 : 0);
    return da - db;
  })[0];
}
