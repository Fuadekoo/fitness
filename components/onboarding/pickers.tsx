"use client";

import { Check, Minus, Plus } from "lucide-react";
import { ACTIVITY_ICONS, GOAL_ICONS } from "@/components/app/icons";
import { ACTIVITIES } from "@/lib/data/activities";
import { useI18n } from "@/hooks/use-i18n";
import { GOALS, SESSION_LENGTHS } from "@/lib/data/catalog";
import { playSound } from "@/lib/sound";
import { LEVELS, WEEKDAYS } from "@/lib/storage";
import type { ActivityId, FitnessLevel, GoalId, Preferences, Weekday } from "@/lib/types";
import { cn } from "@/lib/utils";

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function CheckBadge({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors",
        on ? "border-primary bg-primary text-primary-foreground" : "border-border",
      )}
      aria-hidden
    >
      {on && <Check className="size-3.5" strokeWidth={3} />}
    </span>
  );
}

const optionBase =
  "relative flex w-full items-center gap-4 rounded-3xl border bg-card p-4 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.99]";
const optionOn = "border-primary ring-1 ring-primary bg-primary/[0.06]";

export function GoalPicker({ value, onChange }: { value: GoalId[]; onChange: (v: GoalId[]) => void }) {
  const { t, c } = useI18n();
  return (
    <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label={t("onboarding.pickers.goals")}>
      {GOALS.map((g) => {
        const text = c.goal(g.id);
        const on = value.includes(g.id);
        const Icon = GOAL_ICONS[g.id];
        return (
          <button
            key={g.id}
            type="button"
            aria-pressed={on}
            onClick={() => {
              playSound("click");
              onChange(toggle(value, g.id));
            }}
            className={cn(optionBase, on && optionOn)}
          >
            <span
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-2xl transition-colors",
                on ? "bg-primary text-primary-foreground" : "bg-muted",
              )}
            >
              <Icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{text.label}</span>
              <span className="block text-xs text-muted-foreground">{text.description}</span>
            </span>
            <CheckBadge on={on} />
          </button>
        );
      })}
    </div>
  );
}

export function SportPicker({ value, onChange }: { value: ActivityId[]; onChange: (v: ActivityId[]) => void }) {
  const { t, c } = useI18n();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="group" aria-label={t("onboarding.pickers.sports")}>
      {ACTIVITIES.map((a) => {
        const text = c.activity(a);
        const on = value.includes(a.id);
        const Icon = ACTIVITY_ICONS[a.id];
        return (
          <button
            key={a.id}
            type="button"
            aria-pressed={on}
            onClick={() => {
              playSound("click");
              onChange(toggle(value, a.id));
            }}
            className={cn(
              "relative flex flex-col items-start gap-3 rounded-3xl border bg-card p-4 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.98]",
              on && optionOn,
            )}
          >
            <span className="flex w-full items-start justify-between">
              <span
                className={cn(
                  "grid size-11 place-items-center rounded-2xl transition-colors",
                  on ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                <Icon className="size-5" aria-hidden />
              </span>
              <CheckBadge on={on} />
            </span>
            <span>
              <span className="block text-sm font-semibold">{text.name}</span>
              <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{text.tagline}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

const LEVEL_BARS: Record<FitnessLevel, number> = { beginner: 1, intermediate: 2, advanced: 3 };

export function LevelPicker({
  value,
  onChange,
}: {
  value: FitnessLevel | null;
  onChange: (v: FitnessLevel) => void;
}) {
  const { t, c } = useI18n();
  return (
    <div className="grid gap-3" role="radiogroup" aria-label={t("onboarding.pickers.level")}>
      {LEVELS.map((lvl) => {
        const on = value === lvl;
        const info = c.level(lvl);
        return (
          <button
            key={lvl}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => {
              playSound("click");
              onChange(lvl);
            }}
            className={cn(optionBase, "items-start p-5", on && optionOn)}
          >
            <span className="flex h-11 items-end gap-1" aria-hidden>
              {[1, 2, 3].map((b) => (
                <span
                  key={b}
                  className={cn(
                    "w-2.5 rounded-full transition-colors",
                    b <= LEVEL_BARS[lvl] ? (on ? "bg-primary" : "bg-foreground/70") : "bg-muted",
                  )}
                  style={{ height: `${b * 33}%` }}
                />
              ))}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-2xl leading-none font-bold uppercase italic">{info.label}</span>
              <span className="mt-1.5 block text-sm">{info.description}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{info.detail}</span>
            </span>
            <span
              className={cn(
                "mt-1 grid size-6 shrink-0 place-items-center rounded-full border-2",
                on ? "border-primary" : "border-border",
              )}
              aria-hidden
            >
              {on && <span className="size-3 rounded-full bg-primary" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function AvailabilityPicker({
  value,
  onChange,
}: {
  value: Pick<Preferences, "daysPerWeek" | "minutesPerSession" | "preferredDays">;
  onChange: (v: Pick<Preferences, "daysPerWeek" | "minutesPerSession" | "preferredDays">) => void;
}) {
  const { t, tn, c, locale } = useI18n();
  const { daysPerWeek, minutesPerSession, preferredDays } = value;

  const setDays = (n: number) => {
    const clamped = Math.min(7, Math.max(1, n));
    playSound("click");
    // keep the selected days consistent with the new count
    onChange({ ...value, daysPerWeek: clamped, preferredDays: preferredDays.slice(0, clamped) });
  };

  const toggleDay = (d: Weekday) => {
    playSound("click");
    if (preferredDays.includes(d)) {
      onChange({ ...value, preferredDays: preferredDays.filter((x) => x !== d) });
    } else if (preferredDays.length < daysPerWeek) {
      onChange({ ...value, preferredDays: WEEKDAYS.filter((x) => x === d || preferredDays.includes(x)) });
    }
  };

  const remaining = daysPerWeek - preferredDays.length;

  return (
    <div className="flex flex-col gap-8">
      <fieldset>
        <legend className="text-sm font-semibold">{t("onboarding.pickers.daysQuestion")}</legend>
        <div className="mt-3 flex items-center gap-4 rounded-3xl border bg-card p-3">
          <button
            type="button"
            onClick={() => setDays(daysPerWeek - 1)}
            disabled={daysPerWeek <= 1}
            className="grid size-12 place-items-center rounded-2xl bg-muted transition-colors hover:bg-accent disabled:opacity-40"
            aria-label={t("onboarding.pickers.fewerDays")}
          >
            <Minus className="size-5" />
          </button>
          <p className="flex-1 text-center" aria-live="polite">
            <span className="font-display text-5xl leading-none font-extrabold italic">{daysPerWeek}</span>
            <span className="ml-2 text-sm text-muted-foreground">{tn("onboarding.pickers.perWeek", daysPerWeek)}</span>
          </p>
          <button
            type="button"
            onClick={() => setDays(daysPerWeek + 1)}
            disabled={daysPerWeek >= 7}
            className="grid size-12 place-items-center rounded-2xl bg-muted transition-colors hover:bg-accent disabled:opacity-40"
            aria-label={t("onboarding.pickers.moreDays")}
          >
            <Plus className="size-5" />
          </button>
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">{t("onboarding.pickers.minutesQuestion")}</legend>
        <div
          className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6"
          role="radiogroup"
          aria-label={t("onboarding.pickers.minutesLabel")}
        >
          {SESSION_LENGTHS.map((m) => {
            const on = minutesPerSession === m;
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  playSound("click");
                  onChange({ ...value, minutesPerSession: m });
                }}
                className={cn(
                  "rounded-2xl border bg-card py-3 text-center transition-all",
                  on && "border-primary bg-primary text-primary-foreground",
                )}
              >
                <span className="block font-display text-2xl leading-none font-bold">{m}</span>
                <span className={cn("text-[11px]", on ? "text-primary-foreground/80" : "text-muted-foreground")}>{t("common.min")}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold">{t("onboarding.pickers.preferredDays")}</legend>
        <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">
          {remaining > 0 ? tn("onboarding.pickers.pickMore", remaining) : t("onboarding.pickers.allSet")}
        </p>
        <div className="mt-3 grid grid-cols-7 gap-1.5" role="group" aria-label={t("onboarding.pickers.preferredDays")}>
          {WEEKDAYS.map((d) => {
            const on = preferredDays.includes(d);
            const full = !on && remaining <= 0;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                aria-label={c.weekday(d).long}
                onClick={() => toggleDay(d)}
                disabled={full}
                className={cn(
                  "aspect-square rounded-2xl border bg-card text-xs font-semibold transition-all sm:text-sm",
                  on && "border-primary bg-primary text-primary-foreground",
                  full && "opacity-40",
                )}
              >
                {locale === "en" ? c.weekday(d).short.slice(0, 2) : c.weekday(d).short}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

export function availabilityValid(p: Pick<Preferences, "daysPerWeek" | "preferredDays">): boolean {
  return p.preferredDays.length === p.daysPerWeek;
}
