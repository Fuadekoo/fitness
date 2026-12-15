"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import {
  activityNameFor,
  categoryLabel,
  goalText,
  levelText,
  localizeActivity,
  localizeExercise,
  localizeNote,
  localizeWorkout,
  weekdayText,
  workoutTitleFor,
} from "@/lib/i18n/catalog";
import { LOCALE_INFO } from "@/lib/i18n/config";
import { translate, translatePlural, type MessageKey, type PluralKey, type Vars } from "@/lib/i18n/translate";
import { STORAGE_KEYS } from "@/lib/storage";
import type { Activity, ActivityCategory, ActivityId, Exercise, FitnessLevel, GoalId, Weekday, Workout } from "@/lib/types";

/**
 * The current language plus everything needed to show text in it.
 *
 *   const { t, tn, locale, formatDate, c } = useI18n();
 *   t("nav.home");  tn("common.minutes", 5);  c.workout(w).title;  c.goal("lose-weight").label
 *
 * Renders English on the server and during hydration, then switches to the saved language.
 */
export function useI18n() {
  const [stored, setLocale, ready] = useLocalStorage(STORAGE_KEYS.language);
  const locale = ready ? stored : "en";
  return useMemo(() => {
    const intl = LOCALE_INFO[locale].intl;
    return {
      locale,
      setLocale,
      ready,
      t: (key: MessageKey, vars?: Vars) => translate(locale, key, vars),
      tn: (key: PluralKey, count: number, vars?: Vars) => translatePlural(locale, key, count, vars),
      formatDate: (d: Date | number, opts?: Intl.DateTimeFormatOptions) => new Date(d).toLocaleDateString(intl, opts),
      formatTime: (d: Date | number, opts?: Intl.DateTimeFormatOptions) =>
        new Date(d).toLocaleTimeString(intl, opts ?? { hour: "numeric", minute: "2-digit" }),
      formatNumber: (n: number, opts?: Intl.NumberFormatOptions) => n.toLocaleString(intl, opts),
      /** Localized catalog data */
      c: {
        activity: (a: Activity) => localizeActivity(a, locale),
        activityName: (id: ActivityId) => activityNameFor(id, locale),
        exercise: (e: Exercise) => localizeExercise(e, locale),
        workout: (w: Workout) => localizeWorkout(w, locale),
        workoutTitle: (id: string, fallback: string) => workoutTitleFor(id, fallback, locale),
        note: (note: string | undefined) => localizeNote(note, locale),
        goal: (id: GoalId) => goalText(id, locale),
        level: (l: FitnessLevel) => levelText(l, locale),
        weekday: (d: Weekday) => weekdayText(d, locale),
        category: (cat: ActivityCategory) => categoryLabel(cat, locale),
      },
    };
  }, [locale, setLocale, ready]);
}

export type I18n = ReturnType<typeof useI18n>;
