import { Skeleton } from "@/components/ui/skeleton";
import { LogoMark } from "./logo";

export function FullScreenLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col items-center justify-center gap-4" role="status" aria-live="polite">
      <LogoMark className="size-12 animate-pulse" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

/** Placeholder block while LocalStorage data hydrates (shadcn Skeleton). */
export function SectionSkeleton({ className = "h-40" }: { className?: string }) {
  return <Skeleton className={`rounded-3xl ${className}`} aria-hidden />;
}
