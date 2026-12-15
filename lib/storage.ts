/**
 * Centralized, SSR-safe LocalStorage access for Landmark.
 *
 * Every key has a sanitizer that turns whatever is stored (possibly missing,
 * corrupted or from an older version) into a valid typed value. Components
 * read through `hooks/use-local-storage.ts`, which subscribes to changes made
 * by this module, so every component sees the same data without reloading.
 */
import type {
  ActivityId,
  DemoMode,
  Locale,
  FitnessLevel,
  GoalId,
  InstallPromptState,
  OnboardingState,
  Preferences,
  ProgressState,
  SoundSettings,
  ThemeMode,
  TourState,
  TourStatus,
  UserProfile,
  Weekday,
  WorkoutRecord,
} from "./types";

export const STORAGE_KEYS = {
  user: "fitflow_user",
  onboarding: "fitflow_onboarding",
  preferences: "fitflow_preferences",
  history: "fitflow_workout_history",
  progress: "fitflow_progress",
  sound: "fitflow_sound_settings",
  install: "fitflow_installed_prompt",
  theme: "fitflow_theme",
  tour: "fitflow_tour",
  language: "fitflow_language",
  demoMode: "fitflow_demo_mode",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

// ---------- validation helpers ----------

type Sanitizer<T> = (raw: unknown) => T;

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);

const num = (v: unknown, fallback: number, min: number, max: number): number =>
  typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;

const isoOrNull = (v: unknown): string | null =>
  typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : null;

function oneOf<T extends string>(allowed: readonly T[]) {
  return (v: unknown): v is T => typeof v === "string" && (allowed as readonly string[]).includes(v);
}

function listOf<T extends string>(v: unknown, allowed: readonly T[]): T[] {
  if (!Array.isArray(v)) return [];
  const guard = oneOf(allowed);
  return Array.from(new Set(v.filter(guard)));
}

export const GOAL_IDS: readonly GoalId[] = [
  "lose-weight",
  "build-muscle",
  "improve-strength",
  "improve-endurance",
  "increase-flexibility",
  "maintain-fitness",
  "overall-health",
];

export const ACTIVITY_IDS: readonly ActivityId[] = [
  "gym",
  "running",
  "walking",
  "cycling",
  "swimming",
  "football",
  "basketball",
  "volleyball",
  "tennis",
  "boxing",
  "yoga",
  "pilates",
  "hiit",
  "calisthenics",
  "hiking",
  "dancing",
  "home",
];

export const LEVELS: readonly FitnessLevel[] = ["beginner", "intermediate", "advanced"];
export const WEEKDAYS: readonly Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const THEMES: readonly ThemeMode[] = ["dark", "light", "system"];

// ---------- defaults ----------

export const DEFAULT_PREFERENCES: Preferences = {
  goals: [],
  sports: [],
  level: null,
  daysPerWeek: 3,
  minutesPerSession: 30,
  preferredDays: [],
};

export const DEFAULT_ONBOARDING: OnboardingState = { step: 0, completed: false, completedAt: null };
export const DEFAULT_PROGRESS: ProgressState = { unlockedAchievements: [], bestStreak: 0 };
export const DEFAULT_SOUND: SoundSettings = { enabled: true, volume: 0.6 };
export const DEFAULT_INSTALL: InstallPromptState = { dismissedAt: null, installedAt: null };
export const DEFAULT_THEME: ThemeMode = "dark";
export const DEFAULT_TOUR: TourState = { status: "new", step: 0 };
export const DEFAULT_LOCALE: Locale = "en";
const LOCALE_IDS: readonly Locale[] = ["en", "am"];
export const DEFAULT_DEMO_MODE: DemoMode = "auto";
const DEMO_MODES: readonly DemoMode[] = ["auto", "video", "animation"];
const TOUR_STATUSES: readonly TourStatus[] = ["new", "active", "done", "skipped"];

// ---------- sanitizers ----------

const sanitizeUser: Sanitizer<UserProfile | null> = (raw) => {
  if (!isObj(raw)) return null;
  const name = str(raw.name).trim().slice(0, 40);
  if (!name) return null;
  return { name, createdAt: isoOrNull(raw.createdAt) ?? new Date(0).toISOString() };
};

const sanitizePreferences: Sanitizer<Preferences> = (raw) => {
  if (!isObj(raw)) return DEFAULT_PREFERENCES;
  return {
    goals: listOf(raw.goals, GOAL_IDS),
    sports: listOf(raw.sports, ACTIVITY_IDS),
    level: oneOf(LEVELS)(raw.level) ? raw.level : null,
    daysPerWeek: Math.round(num(raw.daysPerWeek, 3, 1, 7)),
    minutesPerSession: Math.round(num(raw.minutesPerSession, 30, 10, 120)),
    preferredDays: listOf(raw.preferredDays, WEEKDAYS),
  };
};

const sanitizeOnboarding: Sanitizer<OnboardingState> = (raw) => {
  if (!isObj(raw)) return DEFAULT_ONBOARDING;
  return {
    step: Math.round(num(raw.step, 0, 0, 5)),
    completed: raw.completed === true,
    completedAt: isoOrNull(raw.completedAt),
  };
};

const sanitizeRecord = (raw: unknown): WorkoutRecord | null => {
  if (!isObj(raw)) return null;
  const startedAt = isoOrNull(raw.startedAt);
  const completedAt = isoOrNull(raw.completedAt);
  const workoutId = str(raw.workoutId);
  if (!startedAt || !completedAt || !workoutId) return null;
  const total = Math.round(num(raw.totalExercises, 0, 0, 500));
  const done = Math.round(num(raw.exercisesCompleted, 0, 0, total));
  return {
    id: str(raw.id) || `${workoutId}-${completedAt}`,
    workoutId,
    workoutTitle: str(raw.workoutTitle, "Workout"),
    activityId: oneOf(ACTIVITY_IDS)(raw.activityId) ? raw.activityId : "home",
    startedAt,
    completedAt,
    durationSec: Math.round(num(raw.durationSec, 0, 0, 60 * 60 * 12)),
    exercisesCompleted: done,
    totalExercises: total,
    fullCompletion: raw.fullCompletion === true,
  };
};

const sanitizeHistory: Sanitizer<WorkoutRecord[]> = (raw) => {
  if (!Array.isArray(raw)) return [];
  return raw
    .map(sanitizeRecord)
    .filter((r): r is WorkoutRecord => r !== null)
    .sort((a, b) => b.completedAt.localeCompare(a.completedAt));
};

const sanitizeProgress: Sanitizer<ProgressState> = (raw) => {
  if (!isObj(raw)) return DEFAULT_PROGRESS;
  const ach = Array.isArray(raw.unlockedAchievements)
    ? raw.unlockedAchievements.filter((a): a is string => typeof a === "string")
    : [];
  return {
    unlockedAchievements: Array.from(new Set(ach)),
    bestStreak: Math.round(num(raw.bestStreak, 0, 0, 10000)),
  };
};

const sanitizeSound: Sanitizer<SoundSettings> = (raw) => {
  if (!isObj(raw)) return DEFAULT_SOUND;
  return {
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_SOUND.enabled,
    volume: num(raw.volume, DEFAULT_SOUND.volume, 0, 1),
  };
};

const sanitizeInstall: Sanitizer<InstallPromptState> = (raw) => {
  if (!isObj(raw)) return DEFAULT_INSTALL;
  return { dismissedAt: isoOrNull(raw.dismissedAt), installedAt: isoOrNull(raw.installedAt) };
};

const sanitizeTour: Sanitizer<TourState> = (raw) => {
  if (!isObj(raw)) return DEFAULT_TOUR;
  return {
    status: oneOf(TOUR_STATUSES)(raw.status) ? raw.status : "new",
    step: Math.round(num(raw.step, 0, 0, 50)),
  };
};

const sanitizeLocale: Sanitizer<Locale> = (raw) => (oneOf(LOCALE_IDS)(raw) ? raw : DEFAULT_LOCALE);
const sanitizeDemoMode: Sanitizer<DemoMode> = (raw) => (oneOf(DEMO_MODES)(raw) ? raw : DEFAULT_DEMO_MODE);

const sanitizeTheme: Sanitizer<ThemeMode> = (raw) => (oneOf(THEMES)(raw) ? raw : DEFAULT_THEME);

export interface StorageSchema {
  [STORAGE_KEYS.user]: UserProfile | null;
  [STORAGE_KEYS.onboarding]: OnboardingState;
  [STORAGE_KEYS.preferences]: Preferences;
  [STORAGE_KEYS.history]: WorkoutRecord[];
  [STORAGE_KEYS.progress]: ProgressState;
  [STORAGE_KEYS.sound]: SoundSettings;
  [STORAGE_KEYS.install]: InstallPromptState;
  [STORAGE_KEYS.theme]: ThemeMode;
  [STORAGE_KEYS.tour]: TourState;
  [STORAGE_KEYS.language]: Locale;
  [STORAGE_KEYS.demoMode]: DemoMode;
}

const SANITIZERS: { [K in StorageKey]: Sanitizer<StorageSchema[K]> } = {
  [STORAGE_KEYS.user]: sanitizeUser,
  [STORAGE_KEYS.onboarding]: sanitizeOnboarding,
  [STORAGE_KEYS.preferences]: sanitizePreferences,
  [STORAGE_KEYS.history]: sanitizeHistory,
  [STORAGE_KEYS.progress]: sanitizeProgress,
  [STORAGE_KEYS.sound]: sanitizeSound,
  [STORAGE_KEYS.install]: sanitizeInstall,
  [STORAGE_KEYS.theme]: sanitizeTheme,
  [STORAGE_KEYS.tour]: sanitizeTour,
  [STORAGE_KEYS.language]: sanitizeLocale,
  [STORAGE_KEYS.demoMode]: sanitizeDemoMode,
};

// ---------- low-level access ----------

const canUseStorage = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const probe = "__fitflow_probe__";
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
};

let storageAvailable: boolean | null = null;
export function isStorageAvailable(): boolean {
  if (storageAvailable === null) storageAvailable = canUseStorage();
  return storageAvailable;
}

/** Parsed-value cache so repeated reads return the same reference (needed by useSyncExternalStore). */
const cache = new Map<StorageKey, { raw: string | null; value: unknown }>();
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    // another tab changed something
    if (e.key === null || e.key.startsWith("fitflow_")) {
      cache.clear();
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function readKey<K extends StorageKey>(key: K): StorageSchema[K] {
  const sanitize = SANITIZERS[key] as Sanitizer<StorageSchema[K]>;
  if (!isStorageAvailable()) return sanitize(undefined);
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    raw = null;
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as StorageSchema[K];
  let parsed: unknown = undefined;
  if (raw !== null) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = undefined; // corrupted: fall back to defaults
    }
  }
  const value = sanitize(parsed);
  cache.set(key, { raw, value });
  return value;
}

export function writeKey<K extends StorageKey>(key: K, value: StorageSchema[K]): boolean {
  if (!isStorageAvailable()) return false;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
    cache.delete(key);
    emit();
    return true;
  } catch {
    // quota exceeded or blocked
    return false;
  }
}

export function updateKey<K extends StorageKey>(
  key: K,
  updater: (prev: StorageSchema[K]) => StorageSchema[K],
): boolean {
  return writeKey(key, updater(readKey(key)));
}

// ---------- export / reset ----------

export interface ExportFile {
  app: "Landmark Fitness Center";
  version: 1;
  exportedAt: string;
  data: Partial<StorageSchema>;
}

export function exportAll(): ExportFile {
  const data: Partial<Record<StorageKey, unknown>> = {};
  (Object.values(STORAGE_KEYS) as StorageKey[]).forEach((k) => {
    data[k] = readKey(k);
  });
  return { app: "Landmark Fitness Center", version: 1, exportedAt: new Date().toISOString(), data: data as Partial<StorageSchema> };
}

export function clearAll(): void {
  if (!isStorageAvailable()) return;
  (Object.values(STORAGE_KEYS) as StorageKey[]).forEach((k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      /* ignore */
    }
  });
  cache.clear();
  emit();
}

const defaults = new Map<StorageKey, unknown>();
/** The default value for a key. Used as the server/hydration snapshot so markup matches. */
export function readDefault<K extends StorageKey>(key: K): StorageSchema[K] {
  if (!defaults.has(key)) defaults.set(key, (SANITIZERS[key] as Sanitizer<StorageSchema[K]>)(undefined));
  return defaults.get(key) as StorageSchema[K];
}
