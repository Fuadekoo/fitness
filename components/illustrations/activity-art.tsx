import { ACTIVITY_ICONS } from "@/components/app/icons";
import type { ActivityId, PoseId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ExerciseFigure } from "./exercise-figure";

export const ACTIVITY_POSE: Record<ActivityId, PoseId> = {
  gym: "press",
  running: "run",
  walking: "run",
  cycling: "cycle",
  swimming: "swim",
  football: "highknee",
  basketball: "jump",
  volleyball: "jack",
  tennis: "shuffle",
  boxing: "punch",
  yoga: "yoga",
  pilates: "bridge",
  hiit: "jump",
  calisthenics: "pushup",
  hiking: "lunge",
  dancing: "dance",
  home: "squat",
};

/**
 * Illustrated artwork for an activity: always dark, so it reads as imagery in
 * both themes. Animates only when `animate` is set.
 */
export function ActivityArt({
  id,
  name,
  animate = false,
  className,
  size = "md",
}: {
  id: ActivityId;
  name: string;
  animate?: boolean;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const Icon = ACTIVITY_ICONS[id];
  return (
    <div
      className={cn(
        "relative isolate overflow-hidden bg-[#141414] text-white",
        size === "sm" && "aspect-square",
        size === "md" && "aspect-[4/3]",
        size === "lg" && "aspect-[16/10]",
        className,
      )}
    >
      <div className="bg-grid absolute inset-0 opacity-[0.35] [--foreground:white]" aria-hidden />
      <div
        className="absolute -right-[12%] -bottom-[30%] aspect-square w-[78%] rounded-full bg-lime/90"
        aria-hidden
      />
      <div
        className="absolute top-[10%] -left-[8%] aspect-square w-[30%] rounded-full border-[6px] border-lime/40"
        aria-hidden
      />
      <ExerciseFigure
        pose={ACTIVITY_POSE[id]}
        paused={!animate}
        label={name}
        className="absolute inset-x-0 bottom-[4%] mx-auto h-[86%] text-white drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
      />
      <span className="absolute top-3 left-3 grid size-9 place-items-center rounded-full bg-black/60 backdrop-blur">
        <Icon className="size-[18px] text-lime" aria-hidden />
      </span>
    </div>
  );
}
