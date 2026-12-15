"use client";

import { usePathname } from "next/navigation";
import { BottomNav, Navbar } from "./navbar";
import { GuidedTour } from "@/components/tour/guided-tour";
import { OnboardingGate } from "./onboarding-gate";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <OnboardingGate>
      <div className="flex min-h-dvh w-full flex-col">
        <Navbar pathname={pathname} />
        <main className="min-w-0 flex-1 pb-28 lg:pb-16">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
        <BottomNav pathname={pathname} />
      </div>
      <GuidedTour />
    </OnboardingGate>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
  eyebrow,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <header className="flex items-end justify-between gap-4 pt-6 pb-6 lg:pt-10">
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-semibold tracking-widest text-lime-ink uppercase">{eyebrow}</p>}
        <h1 className="font-display text-4xl leading-none font-extrabold uppercase italic sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
