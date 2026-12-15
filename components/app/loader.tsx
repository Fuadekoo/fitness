"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useI18n } from "@/hooks/use-i18n";
import { LogoMark } from "./logo";

export function FullScreenLoader({ label }: { label?: string }) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <LogoMark className="size-12 animate-pulse" />
      <p className="text-sm text-muted-foreground">{label ?? t("common.loading")}</p>
    </div>
  );
}

/** Placeholder block while LocalStorage data hydrates (shadcn Skeleton). */
export function SectionSkeleton({ className = "h-40" }: { className?: string }) {
  return <Skeleton className={`rounded-3xl ${className}`} aria-hidden />;
}
