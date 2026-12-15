/**
 * Decides whether this device should stream coach videos ("auto" demo mode).
 * Conservative: any sign of a slow connection, data saver, a low-memory
 * device or a reduced-motion preference means animations instead.
 */
interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export function deviceCanPlayVideo(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { connection?: NetworkInformationLike; deviceMemory?: number };
  if (nav.connection?.saveData) return false;
  if (nav.connection?.effectiveType && /2g$/.test(nav.connection.effectiveType)) return false;
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory < 2) return false;
  if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency <= 2) return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  return true;
}
