import type { ThemeMode } from "./types";

/** Inline script: applies the saved theme before first paint (no flash). Dark is the default. */
export const THEME_SCRIPT = `(function(){try{var t=JSON.parse(localStorage.getItem('fitflow_theme')||'"dark"');var d=t==='light'?false:t==='system'?window.matchMedia('(prefers-color-scheme: dark)').matches:true;var r=document.documentElement;r.classList.toggle('dark',d);r.style.colorScheme=d?'dark':'light';}catch(e){document.documentElement.classList.add('dark');}})();`;

export function resolveDark(mode: ThemeMode): boolean {
  if (mode === "light") return false;
  if (mode === "system") return window.matchMedia("(prefers-color-scheme: dark)").matches;
  return true;
}

export function applyTheme(mode: ThemeMode): void {
  const dark = resolveDark(mode);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#0b0b0b" : "#f6f7f2");
}
