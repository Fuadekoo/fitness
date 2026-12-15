import type { FitnessLevel, GoalId, Weekday } from "../types";

export const GOALS: { id: GoalId; label: string; description: string }[] = [
  { id: "lose-weight", label: "Lose weight", description: "Burn more energy with consistent cardio and full-body work." },
  { id: "build-muscle", label: "Build muscle", description: "Progressive resistance training to add lean muscle." },
  { id: "improve-strength", label: "Improve strength", description: "Lift, push and pull more with focused strength work." },
  { id: "improve-endurance", label: "Improve endurance", description: "Go longer with a stronger heart and lungs." },
  { id: "increase-flexibility", label: "Increase flexibility", description: "Move freely with mobility, stretching and yoga." },
  { id: "maintain-fitness", label: "Maintain fitness", description: "Keep the level you have with balanced weekly training." },
  { id: "overall-health", label: "Improve overall health", description: "Feel better day to day: energy, sleep and mood." },
];

export const LEVEL_INFO: Record<FitnessLevel, { label: string; description: string; detail: string }> = {
  beginner: {
    label: "Beginner",
    description: "New to training or returning after a long break.",
    detail: "Shorter sessions, simple movements and more rest.",
  },
  intermediate: {
    label: "Intermediate",
    description: "You train 2–3 times a week and know the basics.",
    detail: "Moderate intensity, more volume and less rest.",
  },
  advanced: {
    label: "Advanced",
    description: "You train consistently and want a real challenge.",
    detail: "High intensity, complex movements and short rest.",
  },
};

export const WEEKDAY_LABELS: Record<Weekday, { short: string; long: string }> = {
  mon: { short: "Mon", long: "Monday" },
  tue: { short: "Tue", long: "Tuesday" },
  wed: { short: "Wed", long: "Wednesday" },
  thu: { short: "Thu", long: "Thursday" },
  fri: { short: "Fri", long: "Friday" },
  sat: { short: "Sat", long: "Saturday" },
  sun: { short: "Sun", long: "Sunday" },
};

export const SESSION_LENGTHS = [15, 20, 30, 45, 60, 90] as const;

export function goalLabel(id: GoalId): string {
  return GOALS.find((g) => g.id === id)?.label ?? id;
}
