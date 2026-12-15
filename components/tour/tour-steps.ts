import {
  ChartColumn,
  CalendarDays,
  Compass,
  Download,
  Dumbbell,
  Gauge,
  Navigation,
  Palette,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  type LucideIcon,
} from "lucide-react";
import type { MessageKey } from "@/lib/i18n/translate";

export interface TourStep {
  /** Page the step lives on; the tour navigates there first. */
  route: string;
  /** Matches a `data-tour` attribute. The first visible match is highlighted. */
  target: string;
  titleKey: MessageKey;
  bodyKey: MessageKey;
  icon: LucideIcon;
}

/** One pass through the whole app, in the order a new member would use it. */
export const TOUR_STEPS: TourStep[] = [
  {
    route: "/dashboard",
    target: "today",
    icon: Play,
    titleKey: "tour.steps.today.title",
    bodyKey: "tour.steps.today.body",
  },
  {
    route: "/dashboard",
    target: "stats",
    icon: Gauge,
    titleKey: "tour.steps.stats.title",
    bodyKey: "tour.steps.stats.body",
  },
  {
    route: "/dashboard",
    target: "main-nav",
    icon: Navigation,
    titleKey: "tour.steps.mainNav.title",
    bodyKey: "tour.steps.mainNav.body",
  },
  {
    route: "/dashboard",
    target: "quick-controls",
    icon: SlidersHorizontal,
    titleKey: "tour.steps.quickControls.title",
    bodyKey: "tour.steps.quickControls.body",
  },
  {
    route: "/explore",
    target: "explore-search",
    icon: Compass,
    titleKey: "tour.steps.explore.title",
    bodyKey: "tour.steps.explore.body",
  },
  {
    route: "/workouts",
    target: "workout-filters",
    icon: Dumbbell,
    titleKey: "tour.steps.workouts.title",
    bodyKey: "tour.steps.workouts.body",
  },
  {
    route: "/progress",
    target: "progress-chart",
    icon: ChartColumn,
    titleKey: "tour.steps.progressChart.title",
    bodyKey: "tour.steps.progressChart.body",
  },
  {
    route: "/progress",
    target: "progress-calendar",
    icon: CalendarDays,
    titleKey: "tour.steps.progressCalendar.title",
    bodyKey: "tour.steps.progressCalendar.body",
  },
  {
    route: "/profile",
    target: "profile-prefs",
    icon: Target,
    titleKey: "tour.steps.profile.title",
    bodyKey: "tour.steps.profile.body",
  },
  {
    route: "/settings",
    target: "settings-prefs",
    icon: Palette,
    titleKey: "tour.steps.settings.title",
    bodyKey: "tour.steps.settings.body",
  },
  {
    route: "/settings",
    target: "settings-install",
    icon: Download,
    titleKey: "tour.steps.install.title",
    bodyKey: "tour.steps.install.body",
  },
  {
    route: "/settings",
    target: "settings-data",
    icon: ShieldCheck,
    titleKey: "tour.steps.data.title",
    bodyKey: "tour.steps.data.body",
  },
];
