import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";

/** Content comes from on-device storage and only renders in the browser (behind OnboardingGate), so there is nothing to validate for instant navigation. */
export const instant = false;

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return <ProfileView />;
}
