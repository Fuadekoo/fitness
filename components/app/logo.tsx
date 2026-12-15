import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={cn("size-9", className)} aria-hidden>
      <rect width="512" height="512" rx="112" fill="#0b0b0b" />
      <circle cx="256" cy="256" r="150" fill="none" stroke="#2a2a2a" strokeWidth="36" />
      <path
        d="M256 106 A150 150 0 1 1 106 256"
        fill="none"
        stroke="var(--lime)"
        strokeWidth="36"
        strokeLinecap="round"
      />
      <path d="M276 160 L196 276 H252 L232 352 L316 230 H258 Z" fill="var(--lime)" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-2xl font-extrabold uppercase italic tracking-tight">
        Fit<span className="text-lime-ink">Flow</span>
      </span>
    </span>
  );
}
