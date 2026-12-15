export const NAME_MIN = 2;
export const NAME_MAX = 40;

/** Returns an error message, or null when the name is valid. */
export function validateName(raw: string): string | null {
  const name = raw.trim();
  if (name.length === 0) return "Please enter your name.";
  if (name.length < NAME_MIN) return `Your name needs at least ${NAME_MIN} characters.`;
  if (name.length > NAME_MAX) return `Please keep it under ${NAME_MAX} characters.`;
  // letters from any language, spaces, apostrophes, hyphens and dots
  if (!/^[\p{L}\p{M}][\p{L}\p{M}' .-]*$/u.test(name)) return "Use letters only (spaces, ' and - are fine).";
  return null;
}

export function cleanName(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}
