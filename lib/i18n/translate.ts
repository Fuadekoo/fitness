/**
 * Tiny typed translation core. Messages live in ./messages/<area>.ts, each
 * exporting `{ en, am }` where `am` mirrors the shape of `en`.
 *
 *   t("nav.home")                      -> "Home" / "መነሻ"
 *   t("dashboard.greeting", { name })  -> "{name}" placeholders are filled in
 *   tn("progress.workouts", 3)         -> picks "workouts_one" or "workouts_other",
 *                                          and fills {count}
 */
import type { Locale } from "../types";
import { MESSAGES } from "./messages";

type Messages = (typeof MESSAGES)["en"];

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<Messages>;
export type PluralKey = MessageKey extends infer L ? (L extends `${infer B}_other` ? B : never) : never;
export type Vars = Record<string, string | number>;

function lookup(tree: unknown, key: string): string | undefined {
  let node: unknown = tree;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : undefined;
}

function fill(text: string, vars?: Vars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

export function translate(locale: Locale, key: MessageKey, vars?: Vars): string {
  // Fall back to English, then to the key itself, so a missing string never breaks the UI.
  const text = lookup(MESSAGES[locale], key) ?? lookup(MESSAGES.en, key) ?? key;
  return fill(text, vars);
}

export function translatePlural(locale: Locale, key: PluralKey, count: number, vars?: Vars): string {
  const form = count === 1 ? "one" : "other";
  return translate(locale, `${key}_${form}` as MessageKey, { count, ...vars });
}

export type TFunction = (key: MessageKey, vars?: Vars) => string;
export type TNFunction = (key: PluralKey, count: number, vars?: Vars) => string;
