"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { getExerciseVideo, type ExerciseVideo } from "@/lib/data/exercise-videos";
import { deviceCanPlayVideo } from "@/lib/media";
import { STORAGE_KEYS } from "@/lib/storage";
import { cn } from "@/lib/utils";

const noopSubscribe = () => () => {};
/** A clip that hasn't started playing after this long counts as failed; the animation takes over. */
const STALL_MS = 4000;

/** Videos that failed this session, so we don't retry them on every exercise change. */
const failed = new Set<string>();

/** Whether this device should play coach videos given the chosen demo mode. */
export function useVideoDemosEnabled(): boolean {
  const [mode, , ready] = useLocalStorage(STORAGE_KEYS.demoMode);
  const capable = useSyncExternalStore(noopSubscribe, deviceCanPlayVideo, () => false);
  if (!ready) return false;
  return mode === "video" || (mode === "auto" && capable);
}

/**
 * The coach video to show for an exercise, or null when the animation should
 * be used (no clip, demos set to animation, slow device, or the clip failed).
 */
export function useDemoVideo(exerciseId: string) {
  const enabled = useVideoDemosEnabled();
  const [, rerender] = useState(0);
  const video = getExerciseVideo(exerciseId);
  const show = enabled && video && !failed.has(video.src) ? video : null;
  const markFailed = () => {
    if (!video) return;
    failed.add(video.src);
    rerender((n) => n + 1);
  };
  return { video: show, markFailed };
}

/** Muted, looping, inline coach clip that follows the workout's paused state. */
export function DemoVideo({
  video,
  label,
  paused = false,
  onFail,
  className,
}: {
  video: ExerciseVideo;
  label: string;
  paused?: boolean;
  onFail: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // The workout timer re-renders often; keep the latest callback without restarting the stall timer.
  const failRef = useRef(onFail);
  useEffect(() => {
    failRef.current = onFail;
  }, [onFail]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (paused) {
      el.pause();
      return;
    }
    el.play().catch(() => {
      /* autoplay can be refused (e.g. low-power mode); the poster stays visible */
    });
  }, [paused, video.src]);

  useEffect(() => {
    if (playing || paused) return;
    const id = window.setTimeout(() => failRef.current(), STALL_MS);
    return () => window.clearTimeout(id);
  }, [playing, paused, video.src]);

  return (
    <video
      ref={ref}
      key={video.src}
      src={video.src}
      poster={video.poster}
      aria-label={label}
      muted
      loop
      playsInline
      autoPlay
      preload="auto"
      disablePictureInPicture
      onPlaying={() => setPlaying(true)}
      onError={() => failRef.current()}
      className={cn("bg-black object-cover", className)}
    />
  );
}
