"use client";

import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

export const BRAND = {
  name: "Landmark Fitness Center",
  short: "Landmark",
} as const;

/** Brand mark: a bold "L" with a summit and flag. Keep in sync with public/icons/logo.svg. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={cn("size-9", className)} aria-hidden>
      <rect width="512" height="512" rx="112" fill="#0b0b0b" />
      <path d="M128 112 H208 V312 H384 V392 H128 Z" fill="var(--lime)" />
      <path d="M238 296 L311 170 L384 296 Z" fill="none" stroke="#ffffff" strokeWidth="28" strokeLinejoin="round" />
      <path d="M311 170 V112" stroke="#ffffff" strokeWidth="12" strokeLinecap="round" />
      <path d="M311 112 L357 127 L311 142 Z" fill="var(--lime)" />
    </svg>
  );
}

/** Full lockup: mark + two-line wordmark. `compact` shows the mark and "LANDMARK" only. */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { t } = useI18n();
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="flex flex-col leading-none" aria-hidden>
        <span className="font-display text-[1.45rem] leading-[0.85] font-extrabold tracking-tight uppercase italic">
          Landmark
        </span>
        {!compact && (
          <span className="mt-1 text-[0.58rem] font-semibold tracking-[0.32em] text-lime-ink uppercase">
            Fitness Center
          </span>
        )}
      </span>
      <span className="sr-only">{t("common.appName")}</span>
    </span>
  );
}
