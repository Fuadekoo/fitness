import type { Metadata } from "next";
import { ProgressView } from "@/components/progress/progress-view";

/** Content comes from on-device storage and only renders in the browser (behind OnboardingGate), so there is nothing to validate for instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return <ProgressView />;
}
