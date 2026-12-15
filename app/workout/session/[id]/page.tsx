import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OnboardingGate } from "@/components/app/onboarding-gate";
import { SessionPlayer } from "@/components/workout/session-player";
import { getWorkout, WORKOUTS } from "@/lib/data/workouts";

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
