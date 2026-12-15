export type GoalId =
  | "lose-weight"
  | "build-muscle"
  | "improve-strength"
  | "improve-endurance"
  | "increase-flexibility"
  | "maintain-fitness"
  | "overall-health";

export type ActivityId =
  | "gym"
  | "running"
  | "walking"
  | "cycling"
  | "swimming"
  | "football"
  | "basketball"
  | "volleyball"
  | "tennis"
  | "boxing"
  | "yoga"
  | "pilates"
  | "hiit"
  | "calisthenics"
  | "hiking"
  | "dancing"
  | "home";

export type FitnessLevel = "beginner" | "intermediate" | "advanced";

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type ThemeMode = "dark" | "light" | "system";

/** fitflow_user */
export interface UserProfile {
  name: string;
  createdAt: string; // ISO
}

/** fitflow_preferences */
export interface Preferences {
  goals: GoalId[];
  sports: ActivityId[];
  level: FitnessLevel | null;
  daysPerWeek: number;
  minutesPerSession: number;
  preferredDays: Weekday[];
}

/** fitflow_onboarding */
export interface OnboardingState {
  step: number;
  completed: boolean;
  completedAt: string | null;
}

/** One entry in fitflow_workout_history */
export interface WorkoutRecord {
  id: string;
  workoutId: string;
  workoutTitle: string;
  activityId: ActivityId;
  startedAt: string; // ISO
  completedAt: string; // ISO
  /** Active time in seconds, pauses excluded */
  durationSec: number;
  exercisesCompleted: number;
  totalExercises: number;
  /** True when every exercise in the plan was completed */
  fullCompletion: boolean;
}

/** fitflow_progress: things we can't derive from history alone */
export interface ProgressState {
  unlockedAchievements: string[];
  bestStreak: number;
}

/** fitflow_sound_settings */
export interface SoundSettings {
  enabled: boolean;
  volume: number; // 0..1
}

/** fitflow_installed_prompt */
export interface InstallPromptState {
  dismissedAt: string | null;
  /** Set only when the browser fires `appinstalled` */
  installedAt: string | null;
}

/** fitflow_tour: the in-app guided tour */
export type TourStatus = "new" | "active" | "done" | "skipped";
export interface TourState {
  status: TourStatus;
  /** Current step while active */
  step: number;
}

/** fitflow_language */
export type Locale = "en" | "am";

/** fitflow_demo_mode: how exercise demos are shown */
export type DemoMode = "auto" | "video" | "animation";

export type ExerciseMode = "time" | "reps";

export type PoseId =
  | "stand"
  | "jack"
  | "squat"
  | "pushup"
  | "plank"
  | "lunge"
  | "highknee"
  | "punch"
  | "stretch"
  | "bridge"
  | "crunch"
  | "run"
  | "cycle"
  | "swim"
  | "yoga"
  | "jump"
  | "row"
  | "press"
  | "shuffle"
  | "dance";

export interface Exercise {
  id: string;
  name: string;
  pose: PoseId;
  instructions: string[];
  cue: string;
  muscles: string[];
  equipment?: string;
}

export interface WorkoutStep {
  exerciseId: string;
  mode: ExerciseMode;
  /** seconds for "time", repetitions for "reps" */
  value: number;
  /** seconds of rest after this step; 0 for none */
  restAfter: number;
  /** optional per-step note, e.g. "each side" */
  note?: string;
}

export interface Workout {
  id: string;
  title: string;
  description: string;
  activityId: ActivityId;
  level: FitnessLevel;
  focus: string;
  goals: GoalId[];
  steps: WorkoutStep[];
}

export type ActivityCategory = "strength" | "cardio" | "sports" | "mind-body" | "outdoor";

export interface Activity {
  id: ActivityId;
  name: string;
  tagline: string;
  description: string;
  category: ActivityCategory;
  difficulty: FitnessLevel;
  durationMin: [number, number];
  benefits: string[];
  tips: string[];
}
