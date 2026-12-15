import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActivityDetail } from "@/components/explore/activity-detail";
import { ACTIVITIES, getActivity } from "@/lib/data/activities";

/** Content comes from on-device storage and only renders in the browser (behind OnboardingGate), so there is nothing to validate for instant navigation. */
export const instant = false;

export function generateStaticParams() {
  return ACTIVITIES.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: PageProps<"/explore/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: getActivity(id)?.name ?? "Activity" };
}

export default async function ActivityPage({ params }: PageProps<"/explore/[id]">) {
  const { id } = await params;
  const activity = getActivity(id);
  if (!activity) notFound();
  return <ActivityDetail id={activity.id} />;
}
