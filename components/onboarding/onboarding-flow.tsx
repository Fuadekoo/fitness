"use client";

import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { ACTIVITY_ICONS, GOAL_ICONS } from "@/components/app/icons";
import { LanguageToggle } from "@/components/app/language-switcher";
import { FullScreenLoader } from "@/components/app/loader";
import { Logo } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { playSound } from "@/lib/sound";
import { STORAGE_KEYS } from "@/lib/storage";
import { cleanName, NAME_MAX, validateName } from "@/lib/validation";
import { cn } from "@/lib/utils";
import { AvailabilityPicker, availabilityValid, GoalPicker, LevelPicker, SportPicker } from "./pickers";

const STEPS = [
  { key: "name" },
  { key: "goals" },
  { key: "sports" },
  { key: "level" },
  { key: "availability" },
  { key: "done" },
] as const;

const LAST = STEPS.length - 1;

function NameStep({ onValid }: { onValid: (name: string) => void }) {
  const { t, locale } = useI18n();
  const [user] = useLocalStorage(STORAGE_KEYS.user);
  const [name, setName] = useState(user?.name ?? "");
  const [touched, setTouched] = useState(false);
  const id = useId();
  const error = validateName(name, locale);
  const cleaned = cleanName(name);

  return (
    <form
      id="step-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (!error) onValid(cleaned);
      }}
    >
      <label htmlFor={id} className="sr-only">
        {t("onboarding.name.label")}
      </label>
      <Input
        id={id}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => setTouched(true)}
        placeholder={t("onboarding.name.placeholder")}
        autoComplete="given-name"
        autoFocus
        maxLength={NAME_MAX + 5}
        aria-invalid={touched && !!error}
        aria-describedby={`${id}-msg`}
        className="h-16 rounded-2xl px-5 text-xl font-semibold md:text-xl"
      />
      <p id={`${id}-msg`} className="mt-3 min-h-6 text-sm" aria-live="polite">
        {touched && error ? (
          <span className="text-destructive">{error}</span>
        ) : !error ? (
          <span className="animate-rise inline-block">
            {t("onboarding.name.greetingBefore")}
            <strong className="text-lime-ink">{cleaned}</strong>
            {t("onboarding.name.greetingAfter")}
          </span>
        ) : null}
      </p>
    </form>
  );
}

function Summary() {
  const { t, c } = useI18n();
  const [user] = useLocalStorage(STORAGE_KEYS.user);
  const [prefs] = useLocalStorage(STORAGE_KEYS.preferences);
  return (
    <div className="animate-rise">
      <div className="animate-pop mb-6 grid size-16 place-items-center rounded-3xl bg-primary text-primary-foreground">
        <Sparkles className="size-8" aria-hidden />
      </div>
      <h1 className="font-display text-5xl leading-[0.9] font-extrabold uppercase italic sm:text-6xl">
        {t("onboarding.summary.welcomeBefore")}
        <span className="text-lime-ink">{user?.name}</span>
        {t("onboarding.summary.welcomeAfter")}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground">{t("onboarding.summary.journey")}</p>

      <dl className="mt-8 grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl border bg-card p-5 sm:col-span-2">
          <dt className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{t("onboarding.summary.goals")}</dt>
          <dd className="mt-3 flex flex-wrap gap-2">
            {prefs.goals.map((g) => {
              const Icon = GOAL_ICONS[g];
              return (
                <span key={g} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm">
                  <Icon className="size-4 text-lime-ink" aria-hidden />
                  {c.goal(g).label}
                </span>
              );
            })}
          </dd>
        </div>
        <div className="rounded-3xl border bg-card p-5 sm:col-span-2">
          <dt className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            {t("onboarding.summary.activities")}
          </dt>
          <dd className="mt-3 flex flex-wrap gap-2">
            {prefs.sports.map((s) => {
              const Icon = ACTIVITY_ICONS[s];
              return (
                <span key={s} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm">
                  <Icon className="size-4 text-lime-ink" aria-hidden />
                  {c.activityName(s)}
                </span>
              );
            })}
          </dd>
        </div>
        <div className="rounded-3xl border bg-card p-5">
          <dt className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{t("onboarding.summary.level")}</dt>
          <dd className="mt-2 font-display text-3xl font-bold uppercase italic">
            {prefs.level ? c.level(prefs.level).label : "—"}
          </dd>
        </div>
        <div className="rounded-3xl border bg-card p-5">
          <dt className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
            {t("onboarding.summary.schedule")}
          </dt>
          <dd className="mt-2">
            <span className="font-display text-3xl font-bold italic">
              {t("onboarding.summary.scheduleValue", { days: prefs.daysPerWeek, minutes: prefs.minutesPerSession })}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">
              {prefs.preferredDays.map((d) => c.weekday(d).short).join(" · ")}
            </span>
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function OnboardingFlow() {
  const { t, tn } = useI18n();
  const router = useRouter();
  const [onboarding, setOnboarding, ready] = useLocalStorage(STORAGE_KEYS.onboarding);
  const [user, setUser] = useLocalStorage(STORAGE_KEYS.user);
  const [prefs, setPrefs] = useLocalStorage(STORAGE_KEYS.preferences);

  // Already onboarded: nothing to do here.
  useEffect(() => {
    if (ready && onboarding.completed && user) router.replace("/dashboard");
  }, [ready, onboarding.completed, user, router]);

  if (!ready || (onboarding.completed && user)) return <FullScreenLoader />;

  // Never show a later step without a name (e.g. storage was partially cleared).
  const step = user ? Math.min(onboarding.step, LAST) : 0;
  const meta = STEPS[step];

  const goTo = (next: number) => {
    setOnboarding((o) => ({ ...o, step: next }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const advance = () => {
    playSound("step");
    goTo(step + 1);
  };

  const canContinue =
    (meta.key === "goals" && prefs.goals.length > 0) ||
    (meta.key === "sports" && prefs.sports.length > 0) ||
    (meta.key === "level" && prefs.level !== null) ||
    (meta.key === "availability" && availabilityValid(prefs));

  const hint =
    meta.key === "goals"
      ? t("onboarding.hints.goals")
      : meta.key === "sports"
        ? t("onboarding.hints.sports")
        : meta.key === "level"
          ? t("onboarding.hints.level")
          : meta.key === "availability"
            ? tn("onboarding.hints.days", prefs.daysPerWeek)
            : "";

  const finish = () => {
    setOnboarding({ step: LAST, completed: true, completedAt: new Date().toISOString() });
    playSound("success");
    router.replace("/dashboard");
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="pt-safe sticky top-0 z-10 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-5 py-4">
          {step > 0 && step < LAST ? (
            <Button
              variant="ghost"
              size="icon-lg"
              onClick={() => goTo(step - 1)}
              aria-label={t("onboarding.header.previous")}
              className="rounded-full"
            >
              <ArrowLeft className="size-5" />
            </Button>
          ) : (
            <Logo className="[&_svg]:size-8 [&>span]:text-xl" />
          )}
          {step < LAST && (
            <div
              className="flex flex-1 items-center gap-1.5"
              aria-label={t("onboarding.header.progress", { step: step + 1, total: LAST })}
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={LAST}
              aria-valuenow={step + 1}
            >
              {STEPS.slice(0, LAST).map((s, i) => (
                <span
                  key={s.key}
                  className={cn("h-1.5 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-primary" : "bg-muted")}
                />
              ))}
            </div>
          )}
          {step < LAST && (
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {step + 1}/{LAST}
            </span>
          )}
          <LanguageToggle size="sm" className={cn("shrink-0", step === LAST && "ml-auto")} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pt-4 pb-36">
        {meta.key !== "done" && (
          <div key={meta.key} className="animate-rise mb-8">
            <p className="mb-2 text-xs font-semibold tracking-widest text-lime-ink uppercase">
              {meta.key === "name" ? t("onboarding.eyebrow.start") : t("onboarding.eyebrow.hi", { name: user?.name ?? "" })}
            </p>
            <h1 className="font-display text-4xl leading-[0.95] font-extrabold uppercase italic sm:text-5xl">
              {t(`onboarding.steps.${meta.key}.title`)}
            </h1>
            <p className="mt-2 text-muted-foreground">{t(`onboarding.steps.${meta.key}.subtitle`)}</p>
          </div>
        )}

        <div key={`${meta.key}-body`} className="animate-rise [animation-delay:60ms]">
          {meta.key === "name" && (
            <NameStep
              onValid={(name) => {
                setUser({ name, createdAt: user?.createdAt ?? new Date().toISOString() });
                advance();
              }}
            />
          )}
          {meta.key === "goals" && <GoalPicker value={prefs.goals} onChange={(goals) => setPrefs((p) => ({ ...p, goals }))} />}
          {meta.key === "sports" && (
            <SportPicker value={prefs.sports} onChange={(sports) => setPrefs((p) => ({ ...p, sports }))} />
          )}
          {meta.key === "level" && <LevelPicker value={prefs.level} onChange={(level) => setPrefs((p) => ({ ...p, level }))} />}
          {meta.key === "availability" && (
            <AvailabilityPicker value={prefs} onChange={(v) => setPrefs((p) => ({ ...p, ...v }))} />
          )}
          {meta.key === "done" && <Summary />}
        </div>
      </main>

      <footer className="pb-safe fixed inset-x-0 bottom-0 z-10 border-t bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl flex-col gap-2 px-5 py-4">
          {meta.key === "name" ? (
            <Button type="submit" form="step-form" size="xl" className="w-full">
              {t("common.continue")} <ArrowRight />
            </Button>
          ) : meta.key === "done" ? (
            <>
              <Button size="xl" className="w-full" onClick={finish}>
                {t("onboarding.footer.startJourney")} <ArrowRight />
              </Button>
              <Button variant="ghost" size="pill" onClick={() => goTo(1)}>
                {t("onboarding.footer.editAnswers")}
              </Button>
            </>
          ) : (
            <>
              <Button size="xl" className="w-full" onClick={advance} disabled={!canContinue}>
                {step === LAST - 1 ? t("onboarding.footer.finishSetup") : t("common.continue")} <ArrowRight />
              </Button>
              {!canContinue && <p className="text-center text-xs text-muted-foreground">{hint}</p>}
            </>
          )}
        </div>
      </footer>
    </div>
  );
}
