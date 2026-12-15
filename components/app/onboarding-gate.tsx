"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useI18n } from "@/hooks/use-i18n";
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
  const { t } = useI18n();
  const allowed = ready && onboarding.completed && user !== null;

  useEffect(() => {
    if (ready && !allowed) router.replace("/onboarding");
  }, [ready, allowed, router]);

  // Children always render (hidden until allowed) so Next.js can prerender and
  // validate every page segment for instant navigation.
  return (
    <>
      {!allowed && <FullScreenLoader label={ready ? t("shell.loader.toSetup") : t("shell.loader.plan")} />}
      <div hidden={!allowed}>{children}</div>
    </>
  );
}
