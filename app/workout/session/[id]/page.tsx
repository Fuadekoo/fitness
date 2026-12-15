import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OnboardingGate } from "@/components/app/onboarding-gate";
import { SessionPlayer } from "@/components/workout/session-player";
import { getWorkout, WORKOUTS } from "@/lib/data/workouts";

/** Content comes from on-device storage and only renders in the browser (behind OnboardingGate), so there is nothing to validate for instant navigation. */
export const instant = false;

export function generateStaticParams() {
  return WORKOUTS.map((w) => ({ id: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/workout/session/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getWorkout(id)?.title ?? "Workout" };
}

export default async function SessionPage({ params }: PageProps<"/workout/session/[id]">) {
  const { id } = await params;
  if (!getWorkout(id)) notFound();
  return (
    <OnboardingGate>
      {/* keyed so starting the same workout again begins a fresh session */}
      <SessionPlayer key={id} id={id} />
    </OnboardingGate>
  );
}
