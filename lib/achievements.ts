import { translate, type MessageKey } from "./i18n/translate";
import type { Stats } from "./progress";
import type { Locale } from "./types";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  test: (s: Stats) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-workout", title: "First Step", description: "Complete your first workout", test: (s) => s.totalWorkouts >= 1 },
  { id: "five-workouts", title: "Getting Going", description: "Complete 5 workouts", test: (s) => s.totalWorkouts >= 5 },
  { id: "ten-workouts", title: "Double Digits", description: "Complete 10 workouts", test: (s) => s.totalWorkouts >= 10 },
  { id: "twentyfive-workouts", title: "Committed", description: "Complete 25 workouts", test: (s) => s.totalWorkouts >= 25 },
  { id: "fifty-workouts", title: "Half Century", description: "Complete 50 workouts", test: (s) => s.totalWorkouts >= 50 },
  { id: "streak-3", title: "On a Roll", description: "Train 3 days in a row", test: (s) => s.longestStreak >= 3 },
  { id: "streak-7", title: "Week Warrior", description: "Train 7 days in a row", test: (s) => s.longestStreak >= 7 },
  { id: "streak-30", title: "Unstoppable", description: "Train 30 days in a row", test: (s) => s.longestStreak >= 30 },
  { id: "minutes-60", title: "First Hour", description: "Log 60 active minutes", test: (s) => s.totalMinutes >= 60 },
  { id: "minutes-300", title: "Five Hours Strong", description: "Log 300 active minutes", test: (s) => s.totalMinutes >= 300 },
  { id: "minutes-1000", title: "Thousand Club", description: "Log 1,000 active minutes", test: (s) => s.totalMinutes >= 1000 },
  { id: "weekly-goal", title: "Goal Getter", description: "Hit your weekly training goal", test: (s) => s.weeklyGoalPct >= 100 },
];

/** Achievements whose condition is met but which are not yet in `unlocked` */
export function newlyUnlocked(stats: Stats, unlocked: string[]): Achievement[] {
  const have = new Set(unlocked);
  return ACHIEVEMENTS.filter((a) => !have.has(a.id) && a.test(stats));
}

/** A copy of the achievement with its title and description in `locale`. */
export function localizeAchievement<T extends Pick<Achievement, "id" | "title" | "description">>(a: T, locale: Locale = "en"): T {
  if (locale === "en") return a;
  const base = `progress.achievements.${a.id}`;
  const title = translate(locale, `${base}.title` as MessageKey);
  const description = translate(locale, `${base}.description` as MessageKey);
  // translate() returns the key itself for an unknown id; keep the English text then.
  return {
    ...a,
    title: title.startsWith(base) ? a.title : title,
    description: description.startsWith(base) ? a.description : description,
  };
}
