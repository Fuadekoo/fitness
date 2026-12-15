import { translate } from "./i18n/translate";
import type { Locale } from "./types";

export const NAME_MIN = 2;
export const NAME_MAX = 40;

/**
 * Returns an error message, or null when the name is valid.
 * Pass the current locale to get the message in that language (defaults to English).
 */
export function validateName(raw: string, locale: Locale = "en"): string | null {
  const name = raw.trim();
  if (name.length === 0) return translate(locale, "onboarding.errors.empty");
  if (name.length < NAME_MIN) return translate(locale, "onboarding.errors.tooShort", { min: NAME_MIN });
  if (name.length > NAME_MAX) return translate(locale, "onboarding.errors.tooLong", { max: NAME_MAX });
  // letters from any language, spaces, apostrophes, hyphens and dots
  if (!/^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u.test(name)) return translate(locale, "onboarding.errors.invalid");
  return null;
}

export function cleanName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}
