import { translate } from "./i18n/translate";
import type { Locale, Weekday } from "./types";

/** Local calendar day key, YYYY-MM-DD */
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Monday-based start of week */
export function startOfWeek(d: Date): Date {
  const s = startOfDay(d);
  const dow = (s.getDay() + 6) % 7; // Mon=0
  return addDays(s, -dow);
}

const WEEKDAY_ORDER: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export function weekdayOf(d: Date): Weekday {
  return WEEKDAY_ORDER[(d.getDay() + 6) % 7];
}

/** "1h 5m", "4m 30s", "45s" in English, or the equivalent in `locale` */
export function formatDuration(totalSec: number, locale: Locale = "en"): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return translate(locale, "progress.duration.hm", { h, m });
  if (m > 0) {
    return sec ? translate(locale, "progress.duration.ms", { m, s: sec }) : translate(locale, "progress.duration.m", { m });
  }
  return translate(locale, "progress.duration.s", { s: sec });
}

/** mm:ss clock */
export function formatClock(totalSec: number): string {
  const s = Math.max(0, Math.ceil(totalSec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export function greeting(d: Date, locale: Locale = "en"): string {
  const h = d.getHours();
  const part = h < 5 ? "evening" : h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
  return translate(locale, `dashboard.greeting.${part}`);
}
