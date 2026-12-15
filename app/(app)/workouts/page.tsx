import type { Metadata } from "next";
import { WorkoutLibrary } from "@/components/workout/workout-library";

/** Content comes from on-device storage and only renders in the browser (behind OnboardingGate), so there is nothing to validate for instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Workouts" };

export default function WorkoutsPage() {
  return <WorkoutLibrary />;
}
