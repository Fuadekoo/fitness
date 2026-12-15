import type { Metadata } from "next";
import { WorkoutLibrary } from "@/components/workout/workout-library";

export const metadata: Metadata = { title: "Workouts" };

export default function WorkoutsPage() {
  return <WorkoutLibrary />;
}
