"use client";

import { ArrowRight, CalendarCheck, ChartColumn, Smartphone, Timer, WifiOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { InstallCard } from "@/components/app/install-card";
import { LanguageMenu } from "@/components/app/language-switcher";
import { Logo } from "@/components/app/logo";
import { isLocalUrl, QrCode, useAppUrl } from "@/components/app/qr-code";
import { ActivityArt } from "@/components/illustrations/activity-art";
import { buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/hooks/use-i18n";
import { useInstallState } from "@/hooks/use-install";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { playSound } from "@/lib/sound";
import { STORAGE_KEYS } from "@/lib/storage";
import { cn } from "@/lib/utils";

const FEATURES = [
  { key: "plan", icon: CalendarCheck },
  { key: "coach", icon: Timer },
  { key: "progress", icon: ChartColumn },
  { key: "offline", icon: WifiOff },
] as const;

const SECTIONS = [
  { href: "#features", label: "welcome.nav.features" },
  { href: "#install", label: "welcome.nav.install" },
] as const;

function WelcomeNav({ returning, inProgress }: { returning: boolean; inProgress: boolean }) {
  const { t } = useI18n();
  return (
    <header className="pt-safe sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          aria-label={t("welcome.nav.home", { name: t("common.appName") })}
          className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo />
        </Link>
        <nav aria-label={t("welcome.nav.sections")} className="hidden items-center gap-1 rounded-full border bg-card/60 p-1 md:flex">
          {SECTIONS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t(item.label)}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          <LanguageMenu />
          {returning ? (
            <Link href="/dashboard" onClick={() => playSound("click")} className={buttonVariants({ size: "pill" })}>
              {t("welcome.nav.openApp")} <ArrowRight />
            </Link>
          ) : (
            <Link href="/onboarding" onClick={() => playSound("welcome")} className={buttonVariants({ size: "pill" })}>
              {inProgress ? t("welcome.nav.continueSetup") : t("welcome.nav.getStarted")} <ArrowRight />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function HeroVisual() {
  const { t, c } = useI18n();
  return (
    <div className="relative mx-auto w-full max-w-sm lg:max-w-none">
      <div className="overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl shadow-black/40">
        <ActivityArt id="running" name={c.activityName("running")} animate size="md" className="aspect-[4/5]" />
      </div>
      <div className="absolute -bottom-5 -left-4 w-40 overflow-hidden rounded-3xl border border-white/10 shadow-xl sm:-left-8">
        <ActivityArt id="yoga" name={c.activityName("yoga")} animate size="sm" />
      </div>
      <div className="absolute top-6 -right-3 rounded-2xl bg-lime px-4 py-3 text-black shadow-xl sm:-right-6">
        <p className="font-display text-xl leading-none font-extrabold uppercase italic">{t("welcome.hero.sportsCount")}</p>
        <p className="text-xs font-medium">{t("welcome.hero.sportsCaption")}</p>
      </div>
    </div>
  );
}

function ShareQr() {
  const { t } = useI18n();
  const url = useAppUrl();
  if (!url) return null;
  return (
    <div className="hidden items-center gap-5 rounded-3xl border bg-card p-5 lg:flex">
      <QrCode value={url} className="size-32 shrink-0" />
      <div>
        <p className="flex items-center gap-2 font-semibold">
          <Smartphone className="size-4 text-lime-ink" aria-hidden /> {t("welcome.qr.title")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{t("welcome.qr.body")}</p>
        {isLocalUrl(url) && (
          <p className="mt-2 text-xs text-muted-foreground">
            {t("welcome.qr.localBefore")}
            <code>{url}</code>
            {t("welcome.qr.localMiddle")}
            <code>NEXT_PUBLIC_APP_URL</code>
            {t("welcome.qr.localAfter")}
          </p>
        )}
      </div>
    </div>
  );
}

export function WelcomeScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const [user, , ready] = useLocalStorage(STORAGE_KEYS.user);
  const [onboarding] = useLocalStorage(STORAGE_KEYS.onboarding);
  const { standalone } = useInstallState();
  const returning = ready && onboarding.completed && user !== null;

  // Launched from the home screen by someone already set up: go straight in.
  useEffect(() => {
    if (returning && standalone) router.replace("/dashboard");
  }, [returning, standalone, router]);

  const inProgress = ready && !onboarding.completed && (onboarding.step > 0 || user !== null);

  return (
    <div className="relative min-h-dvh overflow-x-clip">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" aria-hidden />
      <WelcomeNav returning={returning} inProgress={inProgress} />
      <div className="relative mx-auto flex max-w-6xl flex-col px-5 pb-16 sm:px-8">

        <section className="grid items-center gap-12 pt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pt-14">
          <div className="animate-rise">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-lime" aria-hidden /> {t("welcome.hero.badge", { name: t("common.appName") })}
            </p>
            <h1 className="font-display text-[3.4rem] leading-[0.88] font-extrabold uppercase italic sm:text-7xl lg:text-8xl">
              {returning ? (
                <>
                  {t("welcome.hero.welcomeBack")}
                  <br />
                  <span className="text-lime-ink">{user?.name}</span>
                </>
              ) : (
                <>
                  {t("welcome.hero.titleLine1")}
                  <br />
                  <span className="text-lime-ink">{t("welcome.hero.titleLine2")}</span>
                </>
              )}
            </h1>
            <p className="mt-6 max-w-md text-base text-muted-foreground sm:text-lg">{t("welcome.hero.body")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              {returning ? (
                <Link
                  href="/dashboard"
                  onClick={() => playSound("click")}
                  className={cn(buttonVariants({ size: "xl" }), "w-full sm:w-auto")}
                >
                  {t("welcome.hero.continuePlan")} <ArrowRight />
                </Link>
              ) : (
                <Link
                  href="/onboarding"
                  onClick={() => playSound("welcome")}
                  className={cn(buttonVariants({ size: "xl" }), "w-full sm:w-auto")}
                >
                  {inProgress ? t("welcome.nav.continueSetup") : t("welcome.hero.getStarted")} <ArrowRight />
                </Link>
              )}
              <a href="#install" className={cn(buttonVariants({ variant: "outline", size: "xl" }), "w-full sm:w-auto")}>
                {t("welcome.hero.howToInstall")}
              </a>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">{t("welcome.hero.fine")}</p>
          </div>
          <HeroVisual />
        </section>

        <section id="features" className="mt-24 scroll-mt-24 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label={t("welcome.features.label")}>
          {FEATURES.map(({ key, icon: Icon }) => (
            <div key={key} className="rounded-3xl border bg-card p-5">
              <span className="grid size-10 place-items-center rounded-2xl bg-primary text-primary-foreground">
                <Icon className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 font-semibold">{t(`welcome.features.${key}.title`)}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t(`welcome.features.${key}.text`)}</p>
            </div>
          ))}
        </section>

        <section id="install" className="mt-16 scroll-mt-24 grid gap-4 lg:grid-cols-2" aria-label={t("welcome.install.label")}>
          <div>
            <h2 className="font-display text-3xl font-extrabold uppercase italic sm:text-4xl">{t("welcome.install.title")}</h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">{t("welcome.install.body")}</p>
            <div className="mt-6">
              <ShareQr />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <InstallCard />
            {!returning && (
              <Link
                href="/onboarding"
                onClick={() => playSound("click")}
                className={cn(buttonVariants({ variant: "ghost", size: "pill" }), "self-start")}
              >
                {t("welcome.install.continueBrowser")} <ArrowRight />
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
