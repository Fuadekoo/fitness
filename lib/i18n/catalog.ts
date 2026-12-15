/**
 * Localized views of the static catalog (activities, exercises, workouts,
 * goals, levels, weekdays, categories). The data files stay in English;
 * Amharic overlays in ./data/am.ts replace the text fields when present.
 */
import type {
  Activity,
  ActivityCategory,
  ActivityId,
  Exercise,
  FitnessLevel,
  GoalId,
  Locale,
  Weekday,
  Workout,
} from "../types";
import { getActivity } from "../data/activities";
import { getWorkout } from "../data/workouts";
import { AM_DATA } from "./data/am";
import type { DataTranslations } from "./data/types";
import { translate, type MessageKey } from "./translate";

const DATA: Partial<Record<Locale, DataTranslations>> = { am: AM_DATA };

const memo = new Map<string, unknown>();
function cached<T>(key: string, make: () => T): T {
  if (!memo.has(key)) memo.set(key, make());
  return memo.get(key) as T;
}

export function localizeActivity(a: Activity, locale: Locale): Activity {
  const text = DATA[locale]?.activities[a.id];
  if (!text) return a;
  return cached(`a:${locale}:${a.id}`, () => ({ ...a, ...text }));
}

export function localizeExercise(e: Exercise, locale: Locale): Exercise {
  const text = DATA[locale]?.exercises[e.id];
  if (!text) return e;
  return cached(`e:${locale}:${e.id}`, () => ({ ...e, ...text, equipment: text.equipment ?? e.equipment }));
}

export function localizeNote(note: string | undefined, locale: Locale): string | undefined {
  if (!note) return note;
  return DATA[locale]?.notes[note] ?? note;
}

export function localizeWorkout(w: Workout, locale: Locale): Workout {
  const data = DATA[locale];
  if (!data) return w;
  return cached(`w:${locale}:${w.id}`, () => ({
    ...w,
    ...(data.workouts[w.id] ?? {}),
    steps: w.steps.map((s) => (s.note ? { ...s, note: localizeNote(s.note, locale) } : s)),
  }));
}

export function activityNameFor(id: ActivityId, locale: Locale): string {
  const a = getActivity(id);
  return a ? localizeActivity(a, locale).name : id;
}

/** Workout title for a history record: the localized catalog title, or the stored one if the workout no longer exists. */
export function workoutTitleFor(id: string, fallback: string, locale: Locale): string {
  const w = getWorkout(id);
  return w ? localizeWorkout(w, locale).title : fallback;
}

export const goalText = (id: GoalId, locale: Locale) => ({
  label: translate(locale, `catalog.goals.${id}.label` as MessageKey),
  description: translate(locale, `catalog.goals.${id}.description` as MessageKey),
});

export const levelText = (level: FitnessLevel, locale: Locale) => ({
  label: translate(locale, `catalog.levels.${level}.label` as MessageKey),
  description: translate(locale, `catalog.levels.${level}.description` as MessageKey),
  detail: translate(locale, `catalog.levels.${level}.detail` as MessageKey),
});

export const weekdayText = (day: Weekday, locale: Locale) => ({
  short: translate(locale, `catalog.weekdays.${day}.short` as MessageKey),
  long: translate(locale, `catalog.weekdays.${day}.long` as MessageKey),
});

export const categoryLabel = (c: ActivityCategory, locale: Locale) =>
  translate(locale, `catalog.categories.${c}` as MessageKey);
