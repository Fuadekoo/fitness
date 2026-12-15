"use client";

import { Clock, Play, Search, SearchX, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { PageHeader } from "@/components/app/app-shell";
import { ActivityArt } from "@/components/illustrations/activity-art";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { LevelBadge } from "@/components/workout/workout-card";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { starterWorkout } from "@/lib/activity-helpers";
import { ACTIVITIES, CATEGORY_LABELS } from "@/lib/data/activities";
import { STORAGE_KEYS } from "@/lib/storage";
import type { Activity, ActivityCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

type Filter = "all" | "for-you" | ActivityCategory;

function ActivityCard({ activity: source, startHref }: { activity: Activity; startHref: string | null }) {
  const { t, c } = useI18n();
  const activity = c.activity(source);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border bg-card">
      <ActivityArt id={activity.id} name={activity.name} />
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-display text-2xl leading-tight font-bold uppercase italic">
            {/* the whole card opens the detail page */}
            <Link href={`/explore/${activity.id}`} className="outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline">
              {activity.name}
            </Link>
          </h2>
          <LevelBadge level={activity.difficulty} className="mt-1 shrink-0" />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{activity.description}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t("explore.benefits")}>
          {activity.benefits.slice(0, 2).map((b) => (
            <li key={b} className="rounded-full bg-muted px-2.5 py-1 text-[11px]">
              {b}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden />
            {t("explore.durationRange", { from: activity.durationMin[0], to: activity.durationMin[1] })}
          </span>
          {startHref && (
            <Link href={startHref} className={cn(buttonVariants({ size: "pill" }), "relative z-10 h-9")}>
              <Play className="size-3.5 fill-current" /> {t("explore.startActivity")}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

export function ExploreView() {
  const { t, tn, c } = useI18n();
  const [prefs, , ready] = useLocalStorage(STORAGE_KEYS.preferences);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const deferredQuery = useDeferredValue(query);

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: t("explore.all") },
    ...(prefs.sports.length ? [{ id: "for-you" as const, label: t("explore.forYou") }] : []),
    ...(Object.keys(CATEGORY_LABELS) as ActivityCategory[]).map((cat) => ({ id: cat, label: c.category(cat) })),
  ];

  const results = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return ACTIVITIES.filter((a) => {
      if (filter === "for-you" && !prefs.sports.includes(a.id)) return false;
      if (filter !== "all" && filter !== "for-you" && a.category !== filter) return false;
      if (!q) return true;
      // match the localized text as well as the English original
      const l = c.activity(a);
      return [
        a.name,
        a.tagline,
        a.description,
        ...a.benefits,
        CATEGORY_LABELS[a.category],
        l.name,
        l.tagline,
        l.description,
        ...l.benefits,
        c.category(a.category),
      ].some((s) => s.toLowerCase().includes(q));
    });
  }, [deferredQuery, filter, prefs.sports, c]);

  return (
    <div>
      <PageHeader
        eyebrow={t("explore.eyebrow")}
        title={t("explore.title")}
        subtitle={t("explore.subtitle", { count: ACTIVITIES.length })}
      />

      <div data-tour="explore-search" className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-20 -mx-4 lg:top-[calc(72px+env(safe-area-inset-top))] bg-background/90 px-4 pt-2 pb-3 backdrop-blur-xl sm:mx-0 sm:px-0">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("explore.searchPlaceholder")}
            aria-label={t("explore.searchLabel")}
            className="h-12 rounded-full pr-11 pl-12 text-base md:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-muted"
              aria-label={t("explore.clearSearch")}
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <ToggleGroup
          aria-label={t("explore.filterLabel")}
          value={[filter]}
          onValueChange={(v) => setFilter((v[0] as Filter | undefined) ?? "all")}
          variant="chip"
          size="chip"
          className="no-scrollbar mt-3 w-full overflow-x-auto"
        >
          {filters.map((f) => (
            <ToggleGroupItem key={f.id} value={f.id} variant="chip" size="chip">
              {f.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <p className="sr-only" aria-live="polite">
        {tn("explore.found", results.length)}
      </p>

      {results.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed p-10 text-center">
          <SearchX className="size-8 text-muted-foreground" aria-hidden />
          <p className="mt-3 font-semibold">{t("explore.emptyTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("explore.emptyHint")}</p>
          <button
            type="button"
            className={cn(buttonVariants({ variant: "outline", size: "pill" }), "mt-4")}
            onClick={() => {
              setQuery("");
              setFilter("all");
            }}
          >
            {t("explore.clearFilters")}
          </button>
        </div>
      ) : (
        <div className="mt-2 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((a) => {
            const w = ready ? starterWorkout(a.id, prefs.level) : undefined;
            return <ActivityCard key={a.id} activity={a} startHref={w ? `/workout/session/${w.id}` : null} />;
          })}
        </div>
      )}
    </div>
  );
}
