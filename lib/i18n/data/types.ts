import type { ActivityId } from "../../types";

export interface ActivityText {
  name: string;
  tagline: string;
  description: string;
  benefits: string[];
  tips: string[];
}

export interface ExerciseText {
  name: string;
  cue: string;
  instructions: string[];
  muscles: string[];
  equipment?: string;
}

export interface WorkoutText {
  title: string;
  description: string;
  focus: string;
}

export interface DataTranslations {
  activities: Partial<Record<ActivityId, ActivityText>>;
  exercises: Partial<Record<string, ExerciseText>>;
  workouts: Partial<Record<string, WorkoutText>>;
  /** Per-step notes, keyed by the English note (e.g. "Per leg"). */
  notes: Partial<Record<string, string>>;
}
