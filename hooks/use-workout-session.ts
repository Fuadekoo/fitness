"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { saveWorkout, type SaveResult } from "@/lib/history";
import { completedCount, initialSession, sessionReducer, type SessionState } from "@/lib/session";
import { playSound, vibrate } from "@/lib/sound";
import type { Workout } from "@/lib/types";

const RUNNING = new Set(["countdown", "work", "rest"]);

function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const request = () => {
      navigator.wakeLock
        .request("screen")
        .then((l) => {
          if (cancelled) void l.release();
          else lock = l;
        })
        .catch(() => {
          /* not allowed (e.g. low battery); the workout still works */
        });
    };
    request();
    // the lock is dropped when the tab is hidden; take it back on return
    const onVisible = () => {
      if (document.visibilityState === "visible") request();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, [active]);
}

function useSessionSounds(workout: Workout, s: SessionState) {
  const prev = useRef<{ phase: string; index: number; second: number | null }>({ phase: s.phase, index: s.index, second: null });

  useEffect(() => {
    const p = prev.current;
    const second = s.remainingMs !== null ? Math.ceil(s.remainingMs / 1000) : null;

    if (p.phase !== s.phase || p.index !== s.index) {
      if (s.phase === "work") {
        playSound("go");
        vibrate(60);
      } else if (s.phase === "rest") {
        playSound("rest");
        vibrate([40, 60, 40]);
      } else if (s.phase === "review") {
        playSound("step");
      }
    } else if (!s.paused && second !== null && second !== p.second && second >= 1 && second <= 3) {
      const step = workout.steps[s.index];
      const longEnough = s.phase !== "work" || (step.mode === "time" && step.value >= 10);
      if (longEnough) playSound(s.phase === "rest" && second === 3 ? "restEnd" : "countdown");
    }

    prev.current = { phase: s.phase, index: s.index, second };
  }, [s.phase, s.index, s.remainingMs, s.paused, workout]);
}

export function useWorkoutSession(workout: Workout) {
  const reducer = useMemo(() => sessionReducer(workout), [workout]);
  const [state, dispatch] = useReducer(reducer, workout, initialSession);
  const [result, setResult] = useState<SaveResult | null>(null);

  const running = RUNNING.has(state.phase) && !state.paused;
  const inProgress = state.phase !== "ready" && state.phase !== "complete";

  // Clock
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => dispatch({ type: "TICK", now: Date.now() }), 200);
    return () => window.clearInterval(id);
  }, [running]);

  // Next.js keeps visited routes mounted but hidden (React Activity). When this
  // screen is hidden, pause a running session and clear a finished one so that
  // coming back starts fresh instead of showing the old summary.
  useLayoutEffect(() => {
    return () => {
      dispatch({ type: "HIDDEN", now: Date.now() });
      setResult((r) => (r ? null : r));
    };
  }, []);

  useSessionSounds(workout, state);
  useWakeLock(inProgress);

  // Warn before closing the tab mid-workout
  useEffect(() => {
    if (!inProgress) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [inProgress]);

  const finish = useCallback(() => {
    if (state.phase === "complete" || state.phase === "ready" || !state.startedAt) return;
    // account for time since the last tick
    const extra = state.lastTick !== null && !state.paused && state.phase !== "countdown" ? Date.now() - state.lastTick : 0;
    const res = saveWorkout(workout, {
      startedAt: state.startedAt,
      activeMs: state.activeMs + Math.max(0, extra),
      exercisesCompleted: completedCount(state),
    });
    setResult(res);
    dispatch({ type: "FINISHED" });
    playSound("success");
    vibrate([80, 60, 160]);
    if (res.unlocked.length > 0) window.setTimeout(() => playSound("achievement"), 1000);
  }, [state, workout]);

  const actions = useMemo(
    () => ({
      start: () => dispatch({ type: "START", now: Date.now() }),
      doneReps: () => dispatch({ type: "DONE_REPS", now: Date.now() }),
      next: () => dispatch({ type: "NEXT", now: Date.now() }),
      prev: () => dispatch({ type: "PREV", now: Date.now() }),
      pause: () => dispatch({ type: "PAUSE", now: Date.now() }),
      resume: () => dispatch({ type: "RESUME", now: Date.now() }),
      addRest: (seconds: number) => dispatch({ type: "ADD_REST", seconds }),
    }),
    [],
  );

  return { state, actions, finish, result, inProgress, completed: completedCount(state) };
}
