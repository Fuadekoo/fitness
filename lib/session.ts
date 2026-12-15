/**
 * Workout session state machine (pure, no React, no timers).
 *
 *   ready ─START→ countdown ─3s→ work ⇄ rest … → review ─FINISHED→ complete
 *
 * Timed phases use a deadline (ms timestamp) while running and a frozen
 * `remainingMs` while paused, so the clock stays accurate even when the tab
 * is throttled. A workout only reaches `complete` through an explicit user
 * action (FINISHED), never automatically.
 */
import type { Workout } from "./types";

export type Phase = "ready" | "countdown" | "work" | "rest" | "review" | "complete";

export interface SessionState {
  phase: Phase;
  index: number;
  completed: boolean[];
  paused: boolean;
  /** when the running timer hits zero (null if untimed or paused) */
  deadline: number | null;
  /** remaining ms of the current timed phase (kept up to date on every tick) */
  remainingMs: number | null;
  /** full length of the current timed phase, for progress rings */
  totalMs: number | null;
  /** active training time, pauses excluded */
  activeMs: number;
  startedAt: string | null;
  lastTick: number | null;
}

export type SessionAction =
  | { type: "START"; now: number }
  | { type: "TICK"; now: number }
  | { type: "DONE_REPS"; now: number }
  | { type: "NEXT"; now: number }
  | { type: "PREV"; now: number }
  | { type: "PAUSE"; now: number }
  | { type: "RESUME"; now: number }
  | { type: "ADD_REST"; seconds: number }
  | { type: "FINISHED" }
  /** the screen was hidden (navigation): pause a running session, reset a finished one */
  | { type: "HIDDEN"; now: number };

export const COUNTDOWN_MS = 3000;

export function initialSession(workout: Workout): SessionState {
  return {
    phase: "ready",
    index: 0,
    completed: workout.steps.map(() => false),
    paused: false,
    deadline: null,
    remainingMs: null,
    totalMs: null,
    activeMs: 0,
    startedAt: null,
    lastTick: null,
  };
}

function timed(state: SessionState, now: number, ms: number): SessionState {
  return { ...state, deadline: now + ms, remainingMs: ms, totalMs: ms, lastTick: now };
}

function enterWork(workout: Workout, state: SessionState, index: number, now: number): SessionState {
  const step = workout.steps[index];
  const base: SessionState = { ...state, phase: "work", index, paused: false };
  if (step.mode === "time") return timed(base, now, step.value * 1000);
  return { ...base, deadline: null, remainingMs: null, totalMs: null, lastTick: now };
}

/** After finishing (or skipping) the current exercise */
function afterWork(workout: Workout, state: SessionState, now: number, markDone: boolean): SessionState {
  const completed = markDone ? state.completed.map((c, i) => (i === state.index ? true : c)) : state.completed;
  const next = { ...state, completed };
  const isLast = state.index >= workout.steps.length - 1;
  if (isLast) return { ...next, phase: "review", deadline: null, remainingMs: null, totalMs: null, paused: false };
  const rest = workout.steps[state.index].restAfter;
  if (markDone && rest > 0) return timed({ ...next, phase: "rest", paused: false }, now, rest * 1000);
  return enterWork(workout, next, state.index + 1, now);
}

export function sessionReducer(workout: Workout) {
  return function reduce(state: SessionState, action: SessionAction): SessionState {
    switch (action.type) {
      case "START":
        if (state.phase !== "ready") return state;
        return timed({ ...state, phase: "countdown", startedAt: new Date(action.now).toISOString() }, action.now, COUNTDOWN_MS);

      case "TICK": {
        if (state.paused || state.lastTick === null) return state;
        if (state.phase === "ready" || state.phase === "review" || state.phase === "complete") return state;
        const dt = Math.max(0, action.now - state.lastTick);
        const activeMs = state.phase === "countdown" ? state.activeMs : state.activeMs + dt;
        const base = { ...state, activeMs, lastTick: action.now };
        if (base.deadline === null) return base;
        const remainingMs = base.deadline - action.now;
        if (remainingMs > 0) return { ...base, remainingMs };
        // timer finished
        if (base.phase === "countdown") return enterWork(workout, base, base.index, action.now);
        if (base.phase === "work") return afterWork(workout, base, action.now, true);
        if (base.phase === "rest") return enterWork(workout, base, base.index + 1, action.now);
        return base;
      }

      case "DONE_REPS":
        if (state.phase !== "work") return state;
        return afterWork(workout, { ...state, paused: false }, action.now, true);

      case "NEXT":
        if (state.phase === "rest") return enterWork(workout, state, state.index + 1, action.now);
        if (state.phase === "work") return afterWork(workout, state, action.now, false);
        if (state.phase === "countdown") return enterWork(workout, state, state.index, action.now);
        return state;

      case "PREV":
        if (state.phase === "rest" || state.phase === "review") return enterWork(workout, state, state.index, action.now);
        if (state.phase === "work") return enterWork(workout, state, Math.max(0, state.index - 1), action.now);
        return state;

      case "PAUSE":
        if (state.paused || !["countdown", "work", "rest"].includes(state.phase)) return state;
        return {
          ...state,
          paused: true,
          activeMs:
            state.lastTick !== null && state.phase !== "countdown"
              ? state.activeMs + Math.max(0, action.now - state.lastTick)
              : state.activeMs,
          remainingMs: state.deadline !== null ? Math.max(0, state.deadline - action.now) : state.remainingMs,
          deadline: null,
          lastTick: null,
        };

      case "RESUME":
        if (!state.paused) return state;
        return {
          ...state,
          paused: false,
          deadline: state.remainingMs !== null ? action.now + state.remainingMs : null,
          lastTick: action.now,
        };

      case "ADD_REST":
        if (state.phase !== "rest") return state;
        return {
          ...state,
          deadline: state.deadline !== null ? state.deadline + action.seconds * 1000 : null,
          remainingMs: (state.remainingMs ?? 0) + action.seconds * 1000,
          totalMs: (state.totalMs ?? 0) + action.seconds * 1000,
        };

      case "HIDDEN":
        if (state.phase === "complete") return initialSession(workout);
        return reduce(state, { type: "PAUSE", now: action.now });

      case "FINISHED":
        return { ...state, phase: "complete", paused: false, deadline: null, lastTick: null };

      default:
        return state;
    }
  };
}

export function completedCount(state: SessionState): number {
  return state.completed.filter(Boolean).length;
}
