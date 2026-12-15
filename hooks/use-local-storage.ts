"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  readDefault,
  readKey,
  subscribe,
  updateKey,
  writeKey,
  type StorageKey,
  type StorageSchema,
} from "@/lib/storage";

const noopSubscribe = () => () => {};
const getTrue = () => true;
const getFalse = () => false;

/**
 * True after hydration on the client, false on the server and during hydration.
 * Lets components render the same markup as the server first, then switch to
 * LocalStorage-backed content without a hydration mismatch.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(noopSubscribe, getTrue, getFalse);
}

/**
 * Typed, SSR-safe LocalStorage state.
 * `ready` is false on the server and during hydration; render a loading state until then.
 */
export function useLocalStorage<K extends StorageKey>(key: K) {
  const ready = useHydrated();
  const value = useSyncExternalStore(
    subscribe,
    () => readKey(key),
    () => readDefault(key),
  );

  const set = useCallback(
    (next: StorageSchema[K] | ((prev: StorageSchema[K]) => StorageSchema[K])) => {
      if (typeof next === "function") {
        updateKey(key, next as (prev: StorageSchema[K]) => StorageSchema[K]);
      } else {
        writeKey(key, next);
      }
    },
    [key],
  );

  return [value, set, ready] as const;
}
