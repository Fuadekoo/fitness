"use client";

import { ArrowLeft, Check, Clock, Gauge, Lightbulb, Play, Tag } from "lucide-react";
import Link from "next/link";
import { ActivityArt } from "@/components/illustrations/activity-art";
import { buttonVariants } from "@/components/ui/button";
import { WorkoutCard } from "@/components/workout/workout-card";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { starterWorkout } from "@/lib/activity-helpers";
import { getActivity } from "@/lib/data/activities";
import { STORAGE_KEYS } from "@/lib/storage";
import { workoutsForActivity } from "@/lib/data/workouts";
import type { ActivityId } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ActivityDetail({ id }: { id: ActivityId }) {
  const { t, c } = useI18n();
  const activity = c.activity(getActivity(id)!);
  const [prefs, , ready] = useLocalStorage(STORAGE_KEYS.preferences);
  const starterSource = starterWorkout(id, ready ? prefs.level : null);
  const starter = starterSource && c.workout(starterSource);
  const workouts = workoutsForActivity(id);

  return (
    <div className="pb-6">
      <div className="pt-6 lg:pt-10">
        <Link href="/explore" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> {t("explore.title")}
        </Link>
      </div>

      <div className="mt-4 overflow-hidden rounded-[2rem] border">
        <ActivityArt id={id} name={activity.name} animate size="lg" className="sm:aspect-[21/9]" />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-xs font-semibold tracking-widest text-lime-ink uppercase">{c.category(activity.category)}</p>
          <h1 className="mt-1 font-display text-5xl leading-[0.9] font-extrabold uppercase italic sm:text-6xl">
            {activity.name}
          </h1>
          <p className="mt-2 text-lg">{activity.tagline}</p>
          <p className="mt-3 text-muted-foreground">{activity.description}</p>

          <dl className="mt-6 grid grid-cols-3 gap-3">
            {[
              { icon: Gauge, label: t("explore.difficulty"), value: c.level(activity.difficulty).label },
              { icon: Clock, label: t("explore.duration"), value: t("explore.durationRange", { from: activity.durationMin[0], to: activity.durationMin[1] }) },
              { icon: Tag, label: t("explore.category"), value: c.category(activity.category) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl border bg-card p-3">
                <dt className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <Icon className="size-3.5" aria-hidden /> {label}
                </dt>
                <dd className="mt-1 text-sm font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          {starter && (
            <Link href={`/workout/session/${starter.id}`} className={cn(buttonVariants({ size: "xl" }), "mt-6 w-full sm:w-auto")}>
              <Play className="fill-current" /> {t("explore.startActivityNamed", { title: starter.title })}
            </Link>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <section className="rounded-3xl border bg-card p-5" aria-labelledby="benefits">
            <h2 id="benefits" className="font-semibold">
              {t("explore.benefits")}
            </h2>
            <ul className="mt-3 flex flex-col gap-2.5">
              {activity.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" strokeWidth={3} aria-hidden />
                  </span>
                  {b}
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-3xl border bg-card p-5" aria-labelledby="tips">
            <h2 id="tips" className="flex items-center gap-2 font-semibold">
              <Lightbulb className="size-4 text-lime-ink" aria-hidden /> {t("explore.coachTips")}
            </h2>
            <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted-foreground">
              {activity.tips.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="mt-10" aria-labelledby="sessions">
        <h2 id="sessions" className="mb-3 font-display text-2xl font-bold uppercase italic">
          {t("explore.sessions", { name: activity.name })}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workouts.map((w) => (
            <WorkoutCard key={w.id} workout={w} />
          ))}
        </div>
      </section>
    </div>
  );
}

