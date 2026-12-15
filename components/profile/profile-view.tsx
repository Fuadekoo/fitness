"use client";

import { ChevronRight, Pencil, Settings } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { PageHeader } from "@/components/app/app-shell";
import { ACTIVITY_ICONS, GOAL_ICONS } from "@/components/app/icons";
import { SectionSkeleton } from "@/components/app/loader";
import { UserAvatar } from "@/components/app/user-avatar";
import { toast } from "sonner";
import {
  AvailabilityPicker,
  availabilityValid,
  GoalPicker,
  LevelPicker,
  SportPicker,
} from "@/components/onboarding/pickers";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useCloseOnHide } from "@/hooks/use-close-on-hide";
import { Input } from "@/components/ui/input";
import { useFitnessData } from "@/hooks/use-fitness-data";
import { activityName } from "@/lib/data/activities";
import { goalLabel, LEVEL_INFO, WEEKDAY_LABELS } from "@/lib/data/catalog";
import { playSound } from "@/lib/sound";
import type { Preferences } from "@/lib/types";
import { cleanName, NAME_MAX, validateName } from "@/lib/validation";
import { DataSettings, SoundSettings, ThemeSettings } from "./settings-sections";

type Section = "name" | "goals" | "sports" | "level" | "availability";

const DESCRIPTIONS: Record<Section, string> = {
  name: "This is how Landmark greets you.",
  goals: "Pick as many as you like.",
  sports: "Your favorites shape your recommendations.",
  level: "We use this to match workout difficulty.",
  availability: "We plan your week around these days.",
};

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

/** Form shown inside the shadcn Dialog; remounted (fresh draft) each time the dialog opens. */
function EditForm({
  section,
  onClose,
}: {
  section: Section;
  onClose: () => void;
}) {
  const { user, setUser, prefs, setPrefs } = useFitnessData();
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
    toast.success("Profile updated");
    onClose();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      noValidate
      className="flex min-h-0 flex-1 flex-col"
    >
      <DialogHeader className="p-6 pb-4">
        <DialogTitle className="font-display text-3xl leading-none font-extrabold uppercase italic">{TITLES[section]}</DialogTitle>
        <DialogDescription>{DESCRIPTIONS[section]}</DialogDescription>
      </DialogHeader>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
        {section === "name" && (
          <div>
            <Label htmlFor={nameId}>Your name</Label>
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
      </div>
      <DialogFooter className="m-0 flex-row rounded-b-3xl p-4 sm:p-5">
        <DialogClose render={<Button type="button" variant="outline" size="xl" className="flex-1" />}>Cancel</DialogClose>
        <Button type="submit" size="xl" className="flex-1" disabled={section !== "name" && !valid}>
          Save
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ProfileView() {
  const { ready, user, prefs, stats } = useFitnessData();
  const [section, setSection] = useState<Section>("name");
  const [open, setOpen] = useState(false);
  const [openCount, setOpenCount] = useState(0);
  useCloseOnHide(() => setOpen(false));
  const setEditing = (s: Section) => {
    setSection(s);
    setOpenCount((n) => n + 1);
    setOpen(true);
  };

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
        <UserAvatar name={user.name} className="size-20" textClassName="text-5xl font-extrabold italic" />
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
        <Button variant="outline" size="pill" onClick={() => setEditing("name")} aria-label="Edit name">
          <Pencil /> <span className="hidden sm:inline">Edit</span>
        </Button>
      </section>

      <section data-tour="profile-prefs" aria-label="Training preferences" className="divide-y rounded-[2rem] border bg-card">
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-3xl p-0 sm:max-w-xl">
          <EditForm key={openCount} section={section} onClose={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
