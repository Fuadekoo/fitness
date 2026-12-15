"use client";

import { ChevronRight, Pencil, Settings } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { PageHeader } from "@/components/app/app-shell";
import { ACTIVITY_ICONS, GOAL_ICONS } from "@/components/app/icons";
import { SectionSkeleton } from "@/components/app/loader";
import { useToast } from "@/components/app/toast";
import {
  AvailabilityPicker,
  availabilityValid,
  GoalPicker,
  LevelPicker,
  SportPicker,
} from "@/components/onboarding/pickers";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { useFitnessData } from "@/hooks/use-fitness-data";
import { activityName } from "@/lib/data/activities";
import { goalLabel, LEVEL_INFO, WEEKDAY_LABELS } from "@/lib/data/catalog";
import { playSound } from "@/lib/sound";
import type { Preferences } from "@/lib/types";
import { cleanName, NAME_MAX, validateName } from "@/lib/validation";
import { DataSettings, SoundSettings, ThemeSettings } from "./settings-sections";

type Section = "name" | "goals" | "sports" | "level" | "availability";

const TITLES: Record<Section, string> = {
  name: "Edit name",
  goals: "Fitness goals",
  sports: "Sports & activities",
  level: "Fitness level",
  availability: "Weekly availability",
};

function Row({ label, onEdit, children }: { label: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4 p-5">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{label}</p>
        <div className="mt-2">{children}</div>
      </div>
      <Button variant="ghost" size="icon-lg" className="rounded-full" onClick={onEdit} aria-label={`Edit ${label.toLowerCase()}`}>
        <Pencil />
      </Button>
    </div>
  );
}

function EditDialog({
  section,
  onClose,
}: {
  section: Section;
  onClose: () => void;
}) {
  const { user, setUser, prefs, setPrefs } = useFitnessData();
  const toast = useToast();
  const [draft, setDraft] = useState<Preferences>(prefs);
  const [name, setName] = useState(user?.name ?? "");
  const [touched, setTouched] = useState(false);
  const nameId = useId();
  const nameError = validateName(name);

  const valid =
    section === "name"
      ? !nameError
      : section === "goals"
        ? draft.goals.length > 0
        : section === "sports"
          ? draft.sports.length > 0
          : section === "level"
            ? draft.level !== null
            : availabilityValid(draft);

  const save = () => {
    setTouched(true);
    if (!valid) return;
    if (section === "name" && user) setUser({ ...user, name: cleanName(name) });
    else setPrefs(draft);
    playSound("step");
    toast("Profile updated");
    onClose();
  };

  return (
    <Dialog open onClose={onClose} title={TITLES[section]} className="max-h-[90dvh] max-w-xl overflow-y-auto">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        noValidate
      >
        {section === "name" && (
          <div>
            <label htmlFor={nameId} className="text-sm font-medium">
              Your name
            </label>
            <Input
              id={nameId}
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={NAME_MAX + 5}
              aria-invalid={touched && !!nameError}
              className="mt-2 h-12 rounded-2xl px-4 text-base"
              autoFocus
            />
            {touched && nameError && <p className="mt-2 text-sm text-destructive">{nameError}</p>}
          </div>
        )}
        {section === "goals" && <GoalPicker value={draft.goals} onChange={(goals) => setDraft((d) => ({ ...d, goals }))} />}
        {section === "sports" && <SportPicker value={draft.sports} onChange={(sports) => setDraft((d) => ({ ...d, sports }))} />}
        {section === "level" && <LevelPicker value={draft.level} onChange={(level) => setDraft((d) => ({ ...d, level }))} />}
        {section === "availability" && (
          <AvailabilityPicker value={draft} onChange={(v) => setDraft((d) => ({ ...d, ...v }))} />
        )}
        <div className="sticky bottom-0 -mx-6 mt-6 flex gap-2 border-t bg-popover px-6 pt-4 pb-1">
          <Button type="button" variant="outline" size="xl" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="xl" className="flex-1" disabled={section !== "name" && !valid}>
            Save
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export function ProfileView() {
  const { ready, user, prefs, stats } = useFitnessData();
  const [editing, setEditing] = useState<Section | null>(null);

  if (!ready || !user) {
    return (
      <div className="flex flex-col gap-4 pt-10">
        <SectionSkeleton className="h-24" />
        <SectionSkeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 pb-6">
      <PageHeader
        eyebrow="Profile"
        title="You"
        action={
          <Link
            href="/settings"
            className="grid size-11 place-items-center rounded-full border hover:bg-muted lg:hidden"
            aria-label="Settings"
          >
            <Settings className="size-5" />
          </Link>
        }
      />

      <section className="flex items-center gap-5 rounded-[2rem] border bg-card p-5 sm:p-6">
        <span className="grid size-20 shrink-0 place-items-center rounded-full bg-lime font-display text-5xl font-extrabold text-black uppercase italic">
          {user.name.charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-4xl leading-none font-extrabold uppercase italic">{user.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {prefs.level ? LEVEL_INFO[prefs.level].label : "No level set"} · {stats.totalWorkouts}{" "}
            {stats.totalWorkouts === 1 ? "workout" : "workouts"} · {stats.totalMinutes} min
          </p>
          {new Date(user.createdAt).getTime() > 0 && (
            <p className="text-xs text-muted-foreground">
              Member since {new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })}
            </p>
          )}
        </div>
        <Button variant="outline" size="pill" onClick={() => setEditing("name")}>
          <Pencil /> <span className="hidden sm:inline">Edit</span>
        </Button>
      </section>

      <section aria-label="Training preferences" className="divide-y rounded-[2rem] border bg-card">
        <Row label="Fitness goals" onEdit={() => setEditing("goals")}>
          <ul className="flex flex-wrap gap-2">
            {prefs.goals.map((g) => {
              const Icon = GOAL_ICONS[g];
              return (
                <li key={g} className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-sm">
                  <Icon className="size-4 text-lime-ink" aria-hidden /> {goalLabel(g)}
                </li>
              );
            })}
          </ul>
        </Row>
        <Row label="Sports preferences" onEdit={() => setEditing("sports")}>
          <ul className="flex flex-wrap gap-2">
            {prefs.sports.map((s) => {
              const Icon = ACTIVITY_ICONS[s];
              return (
                <li key={s}>
                  <Link
                    href={`/explore/${s}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-sm hover:bg-accent"
                  >
                    <Icon className="size-4 text-lime-ink" aria-hidden /> {activityName(s)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </Row>
        <Row label="Fitness level" onEdit={() => setEditing("level")}>
          <p className="font-display text-2xl font-bold uppercase italic">{prefs.level ? LEVEL_INFO[prefs.level].label : "—"}</p>
          {prefs.level && <p className="text-sm text-muted-foreground">{LEVEL_INFO[prefs.level].description}</p>}
        </Row>
        <Row label="Weekly availability" onEdit={() => setEditing("availability")}>
          <p className="font-semibold">
            {prefs.daysPerWeek} {prefs.daysPerWeek === 1 ? "day" : "days"} a week · {prefs.minutesPerSession} min per session
          </p>
          <p className="text-sm text-muted-foreground">
            {prefs.preferredDays.length ? prefs.preferredDays.map((d) => WEEKDAY_LABELS[d].long).join(", ") : "No days chosen"}
          </p>
        </Row>
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <SoundSettings />
        <ThemeSettings />
      </div>
      <DataSettings />

      <Link href="/settings" className="flex items-center justify-between rounded-3xl border bg-card p-5 hover:bg-muted">
        <span className="flex items-center gap-3 font-semibold">
          <Settings className="size-5 text-lime-ink" aria-hidden /> All settings: install app, share, about
        </span>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </Link>

      {editing && <EditDialog key={editing} section={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
