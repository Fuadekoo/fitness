"use client";

import { useMemo } from "react";
import { computeStats } from "@/lib/progress";
import { STORAGE_KEYS } from "@/lib/storage";
import { useLocalStorage } from "./use-local-storage";

/** Everything most screens need, derived from LocalStorage in one place. */
export function useFitnessData() {
  const [user, setUser, ready] = useLocalStorage(STORAGE_KEYS.user);
  const [prefs, setPrefs] = useLocalStorage(STORAGE_KEYS.preferences);
  const [history, setHistory] = useLocalStorage(STORAGE_KEYS.history);
  const [progress, setProgress] = useLocalStorage(STORAGE_KEYS.progress);
  const stats = useMemo(() => computeStats(history, prefs), [history, prefs]);
  return { ready, user, setUser, prefs, setPrefs, history, setHistory, progress, setProgress, stats };
}
