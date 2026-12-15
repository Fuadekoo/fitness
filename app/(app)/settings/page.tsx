import type { Metadata } from "next";
import { SettingsView } from "@/components/profile/settings-view";

/** Content comes from on-device storage and only renders in the browser (behind OnboardingGate), so there is nothing to validate for instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return <SettingsView />;
}
