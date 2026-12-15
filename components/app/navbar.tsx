"use client";

import {
  ChartColumn,
  ChevronDown,
  Compass,
  Download,
  Dumbbell,
  House,
  LogOut,
  Map as MapIcon,
  Moon,
  Play,
  Settings,
  Sun,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toggle } from "@/components/ui/toggle";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useFitnessData } from "@/hooks/use-fitness-data";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { LEVEL_INFO } from "@/lib/data/catalog";
import { todaysRecommendation } from "@/lib/recommend";
import { playSound } from "@/lib/sound";
import { STORAGE_KEYS } from "@/lib/storage";
import { resolveDark } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { startTour } from "@/components/tour/guided-tour";
import { BRAND, Logo } from "./logo";
import { UserAvatar } from "./user-avatar";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/progress", label: "Progress", icon: ChartColumn },
  { href: "/profile", label: "Profile", icon: UserRound },
] as const;

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function IconTip({ label, children }: { label: string; children: React.ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function SoundToggle() {
  const [sound, setSound] = useLocalStorage(STORAGE_KEYS.sound);
  return (
    <IconTip label={sound.enabled ? "Sound on" : "Sound off"}>
      <Toggle
        pressed={sound.enabled}
        onPressedChange={(enabled) => {
          setSound((s) => ({ ...s, enabled }));
          if (enabled) window.setTimeout(() => playSound("click"), 0);
        }}
        aria-label="Sound effects"
        className="size-10 rounded-full aria-pressed:bg-transparent aria-pressed:hover:bg-muted"
      >
        {sound.enabled ? <Volume2 className="size-[18px]" /> : <VolumeX className="size-[18px] text-muted-foreground" />}
      </Toggle>
    </IconTip>
  );
}

function ThemeToggle() {
  const [theme, setTheme, ready] = useLocalStorage(STORAGE_KEYS.theme);
  // "system" resolves to the OS setting; the button flips to the opposite of what you see
  const dark = ready ? resolveDark(theme) : true;
  return (
    <IconTip label={dark ? "Switch to light" : "Switch to dark"}>
      <button
        type="button"
        onClick={() => {
          setTheme(dark ? "light" : "dark");
          playSound("click");
        }}
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), "size-10 rounded-full")}
      >
        {dark ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
      </button>
    </IconTip>
  );
}

function AccountMenu() {
  const router = useRouter();
  const { user, prefs } = useFitnessData();
  if (!user) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className="flex items-center gap-1.5 rounded-full p-0.5 pr-1 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted"
      >
        <UserAvatar name={user.name} className="size-9" textClassName="text-lg" />
        <ChevronDown className="hidden size-4 text-muted-foreground sm:block" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60 rounded-2xl p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-3 px-2 py-2">
            <UserAvatar name={user.name} className="size-10" textClassName="text-xl" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-foreground">{user.name}</span>
              <span className="block text-xs font-normal text-muted-foreground">
                {prefs.level ? `${LEVEL_INFO[prefs.level].label} member` : BRAND.name}
              </span>
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem className="rounded-lg px-2 py-2" onClick={() => router.push("/profile")}>
            <UserRound /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-lg px-2 py-2" onClick={() => router.push("/progress")}>
            <ChartColumn /> My progress
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-lg px-2 py-2" onClick={() => router.push("/settings")}>
            <Settings /> Settings
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-lg px-2 py-2" onClick={() => startTour()}>
            <MapIcon /> App tour
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-lg px-2 py-2" onClick={() => router.push("/settings#install")}>
            <Download /> Install the app
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="rounded-lg px-2 py-2" onClick={() => router.push("/")}>
          <LogOut /> Back to welcome
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function TodayButton() {
  const { ready, prefs, history } = useFitnessData();
  const rec = useMemo(() => (ready ? todaysRecommendation(prefs, history) : null), [ready, prefs, history]);
  if (!rec) return null;
  return (
    <Link
      href={`/workout/session/${rec.workout.id}`}
      onClick={() => playSound("click")}
      className={cn(buttonVariants({ size: "pill" }), "hidden h-10 xl:inline-flex")}
    >
      <Play className="size-3.5 fill-current" /> Today&apos;s workout
    </Link>
  );
}

/** Sticky, branded top bar for the app. Desktop shows the main links; phones use the bottom tab bar. */
export function Navbar({ pathname }: { pathname: string }) {
  return (
    <header className="pt-safe sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/65">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link
          href="/dashboard"
          aria-label={`${BRAND.name}: home`}
          className="shrink-0 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo />
        </Link>

        <nav aria-label="Main" className="mx-auto hidden lg:block">
          <ul data-tour="main-nav" className="flex items-center gap-1 rounded-full border bg-card/60 p-1">
            {NAV_ITEMS.filter((i) => i.href !== "/profile").map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
                      active
                        ? "bg-primary text-primary-foreground shadow-[0_6px_20px_-8px_var(--lime)]"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div data-tour="quick-controls" className="ml-auto flex items-center gap-1 lg:ml-0">
          <TodayButton />
          <SoundToggle />
          <ThemeToggle />
          <span className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden />
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}

/** Thumb-friendly tab bar for phones and tablets. */
export function BottomNav({ pathname }: { pathname: string }) {
  return (
    <nav aria-label="Main" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t bg-background/85 backdrop-blur-xl lg:hidden">
      <ul data-tour="main-nav" className="mx-auto grid max-w-lg grid-cols-5">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid h-7 w-12 place-items-center rounded-full transition-colors",
                    active && "bg-primary text-primary-foreground",
                  )}
                >
                  <Icon className="size-[19px]" aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
