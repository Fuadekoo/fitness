"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { STORAGE_KEYS } from "@/lib/storage";
import { FullScreenLoader } from "./loader";

/**
 * Sends people who haven't finished onboarding to /onboarding.
 * This is a convenience flow check based on LocalStorage, not security.
 */
export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [onboarding, , ready] = useLocalStorage(STORAGE_KEYS.onboarding);
  const [user] = useLocalStorage(STORAGE_KEYS.user);
  const allowed = ready && onboarding.completed && user !== null;

  useEffect(() => {
    if (ready && !allowed) router.replace("/onboarding");
  }, [ready, allowed, router]);

  if (!allowed) return <FullScreenLoader label={ready ? "Taking you to setup…" : "Loading your plan…"} />;
  return <>{children}</>;
}
