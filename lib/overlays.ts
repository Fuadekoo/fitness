/**
 * Keeps the app's first-run overlays (install popup, tour) from stacking on
 * top of each other. Each overlay marks itself open and checks the others
 * before appearing.
 */
const open = new Set<string>();

export type OverlayName = "install" | "tour";

export function markOverlay(name: OverlayName, isOpen: boolean) {
  if (isOpen) open.add(name);
  else open.delete(name);
}

export function otherOverlayOpen(name: OverlayName): boolean {
  for (const n of open) if (n !== name) return true;
  return false;
}
