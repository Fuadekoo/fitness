import type { Locale } from "../types";

export type { Locale };

export const LOCALES: readonly Locale[] = ["en", "am"];

export const LOCALE_INFO: Record<Locale, { label: string; short: string; intl: string; english: string }> = {
  en: { label: "English", short: "EN", intl: "en-US", english: "English" },
  am: { label: "አማርኛ", short: "አማ", intl: "am-ET", english: "Amharic" },
};

/**
 * Inline script: sets <html lang> from the saved language before first paint,
 * so Ethiopic typography applies immediately. On a first visit it picks Amharic
 * when the device language is Amharic.
 */
export const LANG_SCRIPT = `(function(){try{var v=localStorage.getItem('fitflow_language');var l=v?JSON.parse(v):((navigator.languages||[navigator.language]).some(function(x){return /^am\\b/i.test(x)})?'am':'en');document.documentElement.lang=l==='am'?'am':'en';}catch(e){}})();`;
