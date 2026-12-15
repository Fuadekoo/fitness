"use client";

import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Flame,
  Info,
  Pause,
  Play,
  Plus,
  SkipForward,
  Trophy,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ExerciseFigure } from "@/components/illustrations/exercise-figure";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCloseOnHide } from "@/hooks/use-close-on-hide";
import { useI18n } from "@/hooks/use-i18n";
import { useWorkoutSession } from "@/hooks/use-workout-session";
import { getExercise } from "@/lib/data/exercises";
import { estimateWorkoutMinutes, getWorkout } from "@/lib/data/workouts";
import { formatClock } from "@/lib/dates";
import type { TFunction } from "@/lib/i18n/translate";
import { COUNTDOWN_MS, type SessionState } from "@/lib/session";
import type { Workout } from "@/lib/types";
import { localizeAchievement } from "@/lib/achievements";
import { cn } from "@/lib/utils";
import { DemoVideo, useDemoVideo } from "./exercise-demo";
import { stepTarget } from "./workout-detail";

/** "1h 5m", "4m 30s", "45s" from the session area strings. */
function formatDurationText(totalSec: number, t: TFunction): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return t("session.durationHM", { h, m });
  if (m > 0) return sec ? t("session.durationMS", { m, s: sec }) : t("session.durationM", { m });
  return t("session.durationS", { s: sec });
}

function TimerRing({
  remainingMs,
  totalMs,
  size = 220,
  children,
}: {
  remainingMs: number;
  totalMs: number;
  size?: number;
  children: React.ReactNode;
}) {
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          style={{ transition: "stroke-dashoffset 200ms linear" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

function SegmentedProgress({ workout, state }: { workout: Workout; state: SessionState }) {
  const { t } = useI18n();
  return (
    <div
      className="flex gap-1"
      role="progressbar"
      aria-label={t("session.progressLabel")}
      aria-valuemin={0}
      aria-valuemax={workout.steps.length}
      aria-valuenow={state.completed.filter(Boolean).length}
    >
      {workout.steps.map((_, i) => {
        const current = i === state.index && (state.phase === "work" || state.phase === "countdown");
        const frac =
          current && state.totalMs && state.remainingMs !== null ? 1 - state.remainingMs / state.totalMs : current ? 0.5 : 0;
        return (
          <span key={i} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/15">
            <span
              className={cn("absolute inset-y-0 left-0 rounded-full", state.completed[i] ? "bg-lime" : "bg-white/70")}
              style={{
                width: state.completed[i] ? "100%" : current ? `${Math.max(8, frac * 100)}%` : "0%",
                transition: "width 200ms linear",
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

function ReadyScreen({ workout, onStart }: { workout: Workout; onStart: () => void }) {
  const { t, tn, c } = useI18n();
  const first = c.exercise(getExercise(workout.steps[0].exerciseId));
  const demo = useDemoVideo(first.id);
  return (
    <div className="animate-rise flex flex-1 flex-col items-center justify-center px-6 text-center">
      {demo.video ? (
        <div className="size-56 overflow-hidden rounded-full ring-2 ring-lime/70 ring-offset-4 ring-offset-black">
          <DemoVideo video={demo.video} label={first.name} onFail={demo.markFailed} className="size-full" />
        </div>
      ) : (
        <div className="size-48 rounded-full bg-white/5 p-6">
          <ExerciseFigure pose={first.pose} label={first.name} className="size-full text-white" />
        </div>
      )}
      <p className="mt-8 text-xs font-semibold tracking-widest text-lime uppercase">{t("session.getReady")}</p>
      <h1 className="mt-2 font-display text-5xl leading-[0.9] font-extrabold uppercase italic">{workout.title}</h1>
      <p className="mt-3 flex items-center gap-4 text-sm text-white/70">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="size-4" aria-hidden /> {t("session.approxMinutes", { count: estimateWorkoutMinutes(workout) })}
        </span>
        <span>{tn("session.exercises", workout.steps.length)}</span>
      </p>
      <p className="mt-6 max-w-sm text-sm text-white/60">
        {t("session.firstUpBefore")}
        <span className="text-white">{first.name}</span>
        {t("session.firstUpAfter")}
      </p>
      <Button size="xl" onClick={onStart} className="mt-10 w-full max-w-xs">
        <Play className="fill-current" /> {t("session.start")}
      </Button>
    </div>
  );
}

function CountdownScreen({ state }: { state: SessionState }) {
  const { t } = useI18n();
  const n = Math.max(1, Math.ceil((state.remainingMs ?? COUNTDOWN_MS) / 1000));
  return (
    <div className="flex flex-1 flex-col items-center justify-center" aria-live="assertive">
      <p className="text-sm font-semibold tracking-widest text-white/60 uppercase">{t("session.startingIn")}</p>
      <p key={n} className="animate-pop font-display text-[10rem] leading-none font-extrabold text-lime italic">
        {state.paused ? "II" : n}
      </p>
    </div>
  );
}

function WorkScreen({
  workout,
  state,
  onDoneReps,
}: {
  workout: Workout;
  state: SessionState;
  onDoneReps: () => void;
}) {
  const step = workout.steps[state.index];
  const { t, c } = useI18n();
  const ex = c.exercise(getExercise(step.exerciseId));
  const demo = useDemoVideo(ex.id);
  const [showHow, setShowHow] = useState(false);

  return (
    <div key={state.index} className="animate-rise flex flex-1 flex-col items-center px-6 pt-4 text-center">
      <p className="text-xs font-semibold tracking-widest text-white/60 uppercase">
        {t("session.exerciseOf", { n: state.index + 1, total: workout.steps.length })}
      </p>
      <h1 className="mt-1 font-display text-4xl leading-[0.95] font-extrabold uppercase italic sm:text-5xl">{ex.name}</h1>
      {step.note && <p className="mt-1 text-sm text-white/60">{step.note}</p>}

      <div className="relative my-6 flex items-center justify-center">
        {step.mode === "time" && state.remainingMs !== null && state.totalMs !== null ? (
          <TimerRing remainingMs={state.remainingMs} totalMs={state.totalMs} size={250}>
            {demo.video ? (
              <div className="relative size-[214px] overflow-hidden rounded-full">
                <DemoVideo
                  video={demo.video}
                  label={ex.name}
                  paused={state.paused}
                  onFail={demo.markFailed}
                  className="size-full"
                />
                <span
                  className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent pt-10 pb-5 font-display text-5xl leading-none font-extrabold tabular-nums"
                  aria-live="off"
                >
                  {formatClock(state.remainingMs / 1000)}
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <ExerciseFigure pose={ex.pose} paused={state.paused} label={ex.name} className="size-28 text-white" speed={1} />
                <span className="font-display text-6xl leading-none font-extrabold tabular-nums" aria-live="off">
                  {formatClock(state.remainingMs / 1000)}
                </span>
              </div>
            )}
          </TimerRing>
        ) : (
          <div className="flex flex-col items-center">
            {demo.video ? (
              <div className="size-56 overflow-hidden rounded-full ring-2 ring-lime/70 ring-offset-4 ring-offset-black">
                <DemoVideo
                  video={demo.video}
                  label={ex.name}
                  paused={state.paused}
                  onFail={demo.markFailed}
                  className="size-full"
                />
              </div>
            ) : (
              <div className="size-48 rounded-full bg-white/5 p-5">
                <ExerciseFigure pose={ex.pose} paused={state.paused} label={ex.name} className="size-full text-white" />
              </div>
            )}
            <p className="mt-4 font-display text-7xl leading-none font-extrabold">
              {step.value}
              <span className="ml-2 text-3xl text-white/60 uppercase">{t("session.reps")}</span>
            </p>
          </div>
        )}
      </div>

      <p className="max-w-sm text-base text-white/80">
        <span className="font-semibold text-lime">{t("session.coach")}</span> {ex.cue}
      </p>

      {step.mode === "reps" && (
        <Button size="xl" onClick={onDoneReps} className="mt-6 w-full max-w-xs" disabled={state.paused}>
          <Check strokeWidth={3} /> {t("session.doneReps", { count: step.value })}
        </Button>
      )}

      <button
        type="button"
        onClick={() => setShowHow((v) => !v)}
        aria-expanded={showHow}
        className="mt-5 inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-white"
      >
        <Info className="size-4" /> {showHow ? t("session.hideInstructions") : t("session.howTo")}
      </button>
      {showHow && (
        <ol className="animate-rise mt-3 max-w-sm list-decimal space-y-1 pl-5 text-left text-sm text-white/70">
          {ex.instructions.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ol>
      )}
    </div>
  );
}

function RestScreen({
  workout,
  state,
  onAdd,
  onSkip,
}: {
  workout: Workout;
  state: SessionState;
  onAdd: () => void;
  onSkip: () => void;
}) {
  const { t, c } = useI18n();
  const next = workout.steps[state.index + 1];
  const nextEx = next ? c.exercise(getExercise(next.exerciseId)) : null;
  return (
    <div className="animate-rise flex flex-1 flex-col items-center px-6 pt-4 text-center">
      <p className="text-xs font-semibold tracking-widest text-lime uppercase">{t("session.restBreathe")}</p>
      <div className="my-6 text-lime">
        <TimerRing remainingMs={state.remainingMs ?? 0} totalMs={state.totalMs ?? 1} size={250}>
          <div>
            <p className="font-display text-7xl leading-none font-extrabold text-white tabular-nums">
              {formatClock((state.remainingMs ?? 0) / 1000)}
            </p>
            <p className="mt-1 text-sm text-white/60">{state.paused ? t("session.paused") : t("session.recover")}</p>
          </div>
        </TimerRing>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="pill" onClick={onAdd} className="border-white/20 bg-white/5 text-white hover:bg-white/10">
          <Plus /> {t("session.addRest")}
        </Button>
        <Button variant="outline" size="pill" onClick={onSkip} className="border-white/20 bg-white/5 text-white hover:bg-white/10">
          <SkipForward /> {t("session.skipRest")}
        </Button>
      </div>
      {nextEx && next && (
        <div className="mt-8 flex w-full max-w-sm items-center gap-4 rounded-3xl bg-white/5 p-3 text-left">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-white/5">
            <ExerciseFigure pose={nextEx.pose} label={nextEx.name} className="size-14 text-white" />
          </span>
          <span>
            <span className="block text-xs text-white/50">{t("session.upNext")}</span>
            <span className="block font-semibold">{nextEx.name}</span>
            <span className="block text-sm text-lime">{stepTarget(next, t)}</span>
          </span>
        </div>
      )}
    </div>
  );
}

function ReviewScreen({ workout, completed, onFinish }: { workout: Workout; completed: number; onFinish: () => void }) {
  const { t } = useI18n();
  return (
    <div className="animate-rise flex flex-1 flex-col items-center justify-center px-6 text-center">
      <div className="animate-pop grid size-24 place-items-center rounded-full bg-lime text-black">
        <Flag className="size-11" aria-hidden />
      </div>
      <h1 className="mt-6 font-display text-5xl leading-[0.9] font-extrabold uppercase italic">{t("session.lastRepDone")}</h1>
      <p className="mt-3 text-white/70">
        {t("session.reviewText", { done: completed, total: workout.steps.length })}
      </p>
      <Button size="xl" onClick={onFinish} className="mt-8 w-full max-w-xs">
        <Check strokeWidth={3} /> {t("session.finishWorkout")}
      </Button>
    </div>
  );
}

function CompleteScreen({
  workout,
  result,
}: {
  workout: Workout;
  result: NonNullable<ReturnType<typeof useWorkoutSession>["result"]>;
}) {
  const { t, tn, locale } = useI18n();
  const { record, stats, unlocked, ok } = result;
  return (
    <div className="flex flex-1 flex-col items-center px-6 pt-10 pb-10 text-center">
      <div className="animate-pop grid size-28 place-items-center rounded-full bg-lime text-black shadow-[0_0_80px_-10px_var(--lime)]">
        <Trophy className="size-14" aria-hidden />
      </div>
      <p className="mt-8 text-xs font-semibold tracking-widest text-lime uppercase">{t("session.workoutComplete")}</p>
      <h1 className="mt-2 font-display text-5xl leading-[0.9] font-extrabold uppercase italic sm:text-6xl">
        {record.fullCompletion ? t("session.crushedIt") : t("session.niceWork")}
      </h1>
      <p className="mt-2 text-white/70">{workout.title}</p>

      <dl className="mt-8 grid w-full max-w-md grid-cols-3 gap-2">
        <div className="rounded-3xl bg-white/5 p-4">
          <dt className="text-xs text-white/50">{t("session.duration")}</dt>
          <dd className="mt-1 font-display text-2xl font-extrabold">{formatDurationText(record.durationSec, t)}</dd>
        </div>
        <div className="rounded-3xl bg-white/5 p-4">
          <dt className="text-xs text-white/50">{t("session.exercisesLabel")}</dt>
          <dd className="mt-1 font-display text-2xl font-extrabold">
            {record.exercisesCompleted}/{record.totalExercises}
          </dd>
        </div>
        <div className="rounded-3xl bg-white/5 p-4">
          <dt className="flex items-center justify-center gap-1 text-xs text-white/50">
            <Flame className="size-3" aria-hidden /> {t("session.streak")}
          </dt>
          <dd className="mt-1 font-display text-2xl font-extrabold">
            {tn("session.streakDays", stats.currentStreak)}
          </dd>
        </div>
      </dl>

      {unlocked.length > 0 && (
        <section className="mt-6 w-full max-w-md" aria-labelledby="ach-title">
          <h2 id="ach-title" className="text-sm font-semibold text-lime">
            {tn("session.achievements", unlocked.length)}
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {unlocked.map((raw) => localizeAchievement(raw, locale)).map((a, i) => (
              <li
                key={a.id}
                className="animate-rise flex items-center gap-3 rounded-2xl border border-lime/40 bg-lime/10 p-3 text-left"
                style={{ animationDelay: `${600 + i * 150}ms` }}
              >
                <Trophy className="size-5 shrink-0 text-lime" aria-hidden />
                <span>
                  <span className="block font-semibold">{a.title}</span>
                  <span className="block text-xs text-white/60">{a.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!ok && (
        <p className="mt-6 max-w-md rounded-2xl bg-destructive/20 p-3 text-sm">
          {t("session.saveFailed")}
        </p>
      )}

      <div className="mt-10 flex w-full max-w-xs flex-col gap-2">
        <Link href="/dashboard" className={buttonVariants({ size: "xl" })}>
          {t("session.done")} <ArrowRight />
        </Link>
        <Link href="/progress" className={cn(buttonVariants({ variant: "ghost", size: "pill" }), "text-white hover:bg-white/10")}>
          {t("session.viewProgress")}
        </Link>
      </div>
    </div>
  );
}

export function SessionPlayer({ id }: { id: string }) {
  const { t, tn, c } = useI18n();
  const source = getWorkout(id)!;
  // the session (and the saved record) keeps the English workout; only the display is localized
  const workout = c.workout(source);
  const router = useRouter();
  const { state, actions, finish, result, inProgress, completed } = useWorkoutSession(source);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [resumeAfterDialog, setResumeAfterDialog] = useState(false);
  useCloseOnHide(() => setConfirmOpen(false));

  const showControls = state.phase === "work" || state.phase === "rest" || state.phase === "countdown";

  const openEndDialog = () => {
    if (!inProgress) {
      router.push(`/workouts/${id}`);
      return;
    }
    if (state.phase === "review") {
      finish();
      return;
    }
    setResumeAfterDialog(!state.paused);
    actions.pause();
    setConfirmOpen(true);
  };

  const closeDialog = () => {
    setConfirmOpen(false);
    if (resumeAfterDialog) actions.resume();
  };

  return (
    <div className="dark flex min-h-dvh flex-col bg-[#0b0b0b] text-white">
      {state.phase !== "complete" && (
        <header className="pt-safe sticky top-0 z-10 bg-[#0b0b0b]/90 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 pt-3 pb-3">
            <Button
              variant="ghost"
              size="icon-xl"
              onClick={openEndDialog}
              aria-label={inProgress ? t("session.endWorkout") : t("session.close")}
              className="size-11 text-white hover:bg-white/10"
            >
              <X />
            </Button>
            <div className="min-w-0 flex-1 text-center">
              <p className="truncate text-sm font-semibold">{workout.title}</p>
              <p className="text-xs text-white/50 tabular-nums">
                {inProgress
                  ? t("session.active", { time: formatClock(state.activeMs / 1000) })
                  : tn("session.exercises", workout.steps.length)}
              </p>
            </div>
            <span className="w-11 text-right text-xs text-white/50 tabular-nums">
              {Math.min(state.index + 1, workout.steps.length)}/{workout.steps.length}
            </span>
          </div>
          {inProgress && (
            <div className="mx-auto max-w-2xl px-4 pb-3">
              <SegmentedProgress workout={workout} state={state} />
            </div>
          )}
        </header>
      )}

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
        {state.phase === "ready" && <ReadyScreen workout={workout} onStart={actions.start} />}
        {state.phase === "countdown" && <CountdownScreen state={state} />}
        {state.phase === "work" && <WorkScreen workout={workout} state={state} onDoneReps={actions.doneReps} />}
        {state.phase === "rest" && (
          <RestScreen workout={workout} state={state} onAdd={() => actions.addRest(15)} onSkip={actions.next} />
        )}
        {state.phase === "review" && <ReviewScreen workout={workout} completed={completed} onFinish={finish} />}
        {state.phase === "complete" && result && <CompleteScreen workout={workout} result={result} />}
      </main>

      {showControls && (
        <footer className="pb-safe sticky bottom-0 bg-[#0b0b0b]/90 backdrop-blur">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-6 pt-3 pb-4">
            <Button
              variant="ghost"
              size="icon-xl"
              onClick={actions.prev}
              disabled={state.phase === "countdown" || (state.phase === "work" && state.index === 0)}
              aria-label={t("session.previousExercise")}
              className="bg-white/5 text-white hover:bg-white/10"
            >
              <ChevronLeft />
            </Button>
            <Button
              size="icon-xl"
              onClick={state.paused ? actions.resume : actions.pause}
              aria-label={state.paused ? t("session.resumeWorkout") : t("session.pauseWorkout")}
              className="size-20 [&_svg:not([class*='size-'])]:size-8"
            >
              {state.paused ? <Play className="fill-current" /> : <Pause className="fill-current" />}
            </Button>
            <Button
              variant="ghost"
              size="icon-xl"
              onClick={actions.next}
              aria-label={state.phase === "rest" ? t("session.skipRest") : t("session.nextExercise")}
              className="bg-white/5 text-white hover:bg-white/10"
            >
              <ChevronRight />
            </Button>
          </div>
          <div className="mx-auto max-w-2xl px-6 pb-3 text-center">
            <button type="button" onClick={openEndDialog} className="text-sm text-white/60 underline-offset-4 hover:text-white hover:underline">
              {t("session.finishWorkout")}
            </button>
          </div>
          {state.paused && (
            <p className="pb-3 text-center text-xs font-semibold tracking-widest text-lime uppercase" aria-live="polite">
              {t("session.paused")}
            </p>
          )}
        </footer>
      )}

      <AlertDialog open={confirmOpen} onOpenChange={(open) => !open && closeDialog()}>
        {/* "dark" keeps the dialog in the player's dark look even in light theme */}
        <AlertDialogContent className="dark max-w-[calc(100%-2rem)] rounded-3xl p-6">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-3xl font-extrabold uppercase italic">{t("session.endTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {completed > 0
                ? t("session.endWithProgress", { done: completed, total: workout.steps.length })
                : t("session.endNoProgress")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col gap-2">
            {completed > 0 && (
              <AlertDialogAction
                size="xl"
                onClick={() => {
                  setConfirmOpen(false);
                  finish();
                }}
              >
                {t("session.saveFinish")}
              </AlertDialogAction>
            )}
            <AlertDialogCancel size="xl">{t("session.keepGoing")}</AlertDialogCancel>
            <Button
              size="pill"
              variant="ghost"
              className="text-destructive hover:text-destructive"
              onClick={() => {
                setConfirmOpen(false);
                router.push(`/workouts/${id}`);
              }}
            >
              {t("session.discard")}
            </Button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
