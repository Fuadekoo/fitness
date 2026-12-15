import { GENERATED_VIDEOS } from "./exercise-videos.generated";

/** A short (3–5 s), muted, looping coach clip for one exercise. */
export interface ExerciseVideo {
  src: string;
  poster?: string;
}

export function getExerciseVideo(exerciseId: string): ExerciseVideo | null {
  return GENERATED_VIDEOS[exerciseId] ?? null;
}

export const EXERCISE_VIDEO_COUNT = Object.keys(GENERATED_VIDEOS).length;
