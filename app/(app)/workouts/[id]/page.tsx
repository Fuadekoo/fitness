import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkoutDetail } from "@/components/workout/workout-detail";
import { getWorkout, WORKOUTS } from "@/lib/data/workouts";

/** Content comes from on-device storage and only renders in the browser (behind OnboardingGate), so there is nothing to validate for instant navigation. */
export const instant = false;

export function generateStaticParams() {
  return WORKOUTS.map((w) => ({ id: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/workouts/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getWorkout(id)?.title ?? "Workout" };
}

export default async function WorkoutPage({ params }: PageProps<"/workouts/[id]">) {
  const { id } = await params;
  if (!getWorkout(id)) notFound();
  return <WorkoutDetail id={id} />;
}
