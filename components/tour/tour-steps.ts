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

export interface TourStep {
  /** Page the step lives on; the tour navigates there first. */
  route: string;
  /** Matches a `data-tour` attribute. The first visible match is highlighted. */
  target: string;
  title: string;
  body: string;
  icon: LucideIcon;
}

/** One pass through the whole app, in the order a new member would use it. */
export const TOUR_STEPS: TourStep[] = [
  {
    route: "/dashboard",
    target: "today",
    icon: Play,
    title: "Today's workout",
    body: "Each day your plan picks a session for you. Tap Start workout and the coach guides every exercise with timers, rep counts, rest and sound cues.",
  },
  {
    route: "/dashboard",
    target: "stats",
    icon: Gauge,
    title: "Your numbers",
    body: "Completed workouts, active minutes and your streak update automatically each time you finish a session.",
  },
  {
    route: "/dashboard",
    target: "main-nav",
    icon: Navigation,
    title: "Getting around",
    body: "Move between Home, Explore, Workouts and Progress from here. It's always within reach.",
  },
  {
    route: "/dashboard",
    target: "quick-controls",
    icon: SlidersHorizontal,
    title: "Quick controls",
    body: "Turn sound cues on or off, switch between light and dark, and open your account menu for profile, settings and this tour.",
  },
  {
    route: "/explore",
    target: "explore-search",
    icon: Compass,
    title: "Explore 17 sports",
    body: "Search or filter by category. Open any sport to see its benefits, the equipment you need and workouts that train it.",
  },
  {
    route: "/workouts",
    target: "workout-filters",
    icon: Dumbbell,
    title: "The workout library",
    body: "Filter guided sessions by level, length or your own activities. Open one to preview every exercise before you start.",
  },
  {
    route: "/progress",
    target: "progress-chart",
    icon: ChartColumn,
    title: "Track your activity",
    body: "Your active minutes by week, by the last 8 weeks or by month. Everything here comes from workouts you complete.",
  },
  {
    route: "/progress",
    target: "progress-calendar",
    icon: CalendarDays,
    title: "Calendar & streaks",
    body: "Every training day gets marked. Keep the chain going to grow your streak and unlock achievements.",
  },
  {
    route: "/profile",
    target: "profile-prefs",
    icon: Target,
    title: "Your training plan",
    body: "Change your goals, sports, level and schedule any time. Your daily recommendations adapt straight away.",
  },
  {
    route: "/settings",
    target: "settings-prefs",
    icon: Palette,
    title: "Make it yours",
    body: "Set the sound volume and choose a dark, light or system theme.",
  },
  {
    route: "/settings",
    target: "settings-install",
    icon: Download,
    title: "Install Landmark",
    body: "Add the app to your home screen for one-tap, full-screen training that keeps working offline.",
  },
  {
    route: "/settings",
    target: "settings-data",
    icon: ShieldCheck,
    title: "Your data stays here",
    body: "Everything is saved on this device only. Export a backup whenever you like, or reset to start fresh.",
  },
];
