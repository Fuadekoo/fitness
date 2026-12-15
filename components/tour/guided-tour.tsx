"use client";

import { ArrowLeft, ArrowRight, Compass, Map as MapIcon, PartyPopper, Play, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { LogoMark } from "@/components/app/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useFitnessData } from "@/hooks/use-fitness-data";
import { useI18n } from "@/hooks/use-i18n";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { markOverlay, otherOverlayOpen } from "@/lib/overlays";
import { todaysRecommendation } from "@/lib/recommend";
import { playSound } from "@/lib/sound";
import { STORAGE_KEYS, writeKey } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { TOUR_STEPS } from "./tour-steps";

const PAD = 8;
const GAP = 14;
const EDGE = 12;
/** Space taken by the sticky top bar, so highlighted items never hide under it. */
const TOP_BAR = 88;
/** Give up waiting for a target after this long and show the step without a highlight. */
const FIND_TIMEOUT_MS = 3500;

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** Starts (or restarts) the tour from the first step. */
export function startTour() {
  writeKey(STORAGE_KEYS.tour, { status: "active", step: 0 });
}

function findTarget(name: string): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`);
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

const cardWidth = () => Math.min(380, window.innerWidth - EDGE * 2);

/** Room to put the card beside the highlight (wide screens). */
function sideFits(box: Box) {
  const need = cardWidth() + PAD + GAP + EDGE;
  return window.innerWidth - (box.left + box.width) >= need || box.left >= need;
}

function scrollToTarget(el: HTMLElement, cardHeight: number) {
  // The top bar and phone tab bar are pinned, so scrolling would not move them.
  if (el.closest(".fixed, header.sticky")) return;
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const room = sideFits(r) ? vh - TOP_BAR - EDGE : vh - TOP_BAR - cardHeight - GAP * 2 - PAD;
  const offset = r.height <= room ? TOP_BAR + (room - r.height) / 2 : TOP_BAR;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: Math.max(0, window.scrollY + r.top - offset), behavior: reduce ? "auto" : "smooth" });
}

function sameBox(a: Box | null, b: Box) {
  return (
    !!a &&
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

/**
 * Where the highlight and the step card go. The card never covers the
 * highlight: it sits below, above or beside it; for sections taller than the
 * screen, the highlight is trimmed to the part above the card.
 */
function layout(box: Box | null, cardH: number) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const width = cardWidth();
  if (!box) return { spot: null, card: { top: (vh - cardH) / 2, left: (vw - width) / 2, width } };
  const centered = Math.min(Math.max(EDGE, box.left + box.width / 2 - width / 2), vw - width - EDGE);
  const below = box.top + box.height + PAD + GAP;
  if (below + cardH <= vh - EDGE) return { spot: box, card: { top: below, left: centered, width } };
  const above = box.top - PAD - GAP - cardH;
  if (above >= EDGE) return { spot: box, card: { top: above, left: centered, width } };
  if (sideFits(box)) {
    const top = Math.min(Math.max(TOP_BAR - PAD, box.top), vh - cardH - EDGE);
    const right = box.left + box.width + PAD + GAP;
    const left = vw - right >= width + EDGE ? right : box.left - PAD - GAP - width;
    return { spot: box, card: { top, left, width } };
  }
  // Tall section on a narrow screen: highlight what fits above the card, card underneath.
  const top = Math.max(box.top, TOP_BAR - PAD);
  const bottom = Math.min(box.top + box.height, vh - cardH - EDGE - GAP - PAD);
  if (bottom - top >= 56) {
    return {
      spot: { ...box, top, height: bottom - top },
      card: { top: bottom + PAD + GAP, left: (vw - width) / 2, width },
    };
  }
  return { spot: box, card: { top: vh - cardH - EDGE, left: (vw - width) / 2, width } };
}

/** Keep the highlight ring on screen, e.g. for the tab bar pinned to the bottom edge. */
function clampToScreen(box: Box): Box {
  const inset = PAD + 2;
  const top = Math.max(box.top, inset);
  const bottom = Math.min(box.top + box.height, window.innerHeight - inset);
  const left = Math.max(box.left, inset);
  const right = Math.min(box.left + box.width, window.innerWidth - inset);
  return { top, left, height: Math.max(0, bottom - top), width: Math.max(0, right - left) };
}

function TourOffer({ name, onStart, onSkip }: { name: string; onStart: () => void; onSkip: () => void }) {
  const { t } = useI18n();
  const [titleBefore, titleAfter = ""] = t("tour.offer.title").split("{name}");
  // A real choice is required: a stray tap outside or Escape must not count as "skip".
  return (
    <Dialog open disablePointerDismissal onOpenChange={() => {}}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden rounded-[2rem] p-0 sm:max-w-md">
        <div className="dark relative overflow-hidden bg-[#0b0b0b] px-6 pt-8 pb-7 text-center text-white">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-lime opacity-25 blur-3xl"
            aria-hidden
          />
          <div className="relative flex flex-col items-center">
            <LogoMark className="size-16 shadow-[0_16px_36px_-12px_var(--lime)]" />
            <p className="mt-5 text-[0.65rem] font-semibold tracking-[0.3em] text-lime uppercase">{t("common.appName")}</p>
            <DialogTitle className="mt-1 font-display text-4xl leading-[0.95] font-extrabold uppercase italic">
              {titleBefore}
              <span className="text-lime">{name}</span>
              {titleAfter}
            </DialogTitle>
            <DialogDescription className="mt-3 max-w-xs text-sm text-white/70">
              {t("tour.offer.description")}
            </DialogDescription>
          </div>
        </div>
        <div className="flex flex-col gap-3 p-6">
          <ul className="mb-1 grid grid-cols-3 gap-2 text-center text-xs text-muted-foreground">
            <li className="rounded-2xl bg-muted/60 px-2 py-3">
              <Play className="mx-auto mb-1.5 size-4 text-lime-ink" aria-hidden />
              {t("tour.offer.workouts")}
            </li>
            <li className="rounded-2xl bg-muted/60 px-2 py-3">
              <Compass className="mx-auto mb-1.5 size-4 text-lime-ink" aria-hidden />
              {t("tour.offer.sports")}
            </li>
            <li className="rounded-2xl bg-muted/60 px-2 py-3">
              <MapIcon className="mx-auto mb-1.5 size-4 text-lime-ink" aria-hidden />
              {t("tour.offer.progress")}
            </li>
          </ul>
          <Button size="xl" className="w-full" onClick={onStart} autoFocus>
            {t("tour.offer.start")} <ArrowRight />
          </Button>
          <Button variant="ghost" size="pill" className="w-full" onClick={onSkip}>
            {t("tour.offer.skip")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TourFinish({ name, onClose }: { name: string; onClose: () => void }) {
  const { prefs, history } = useFitnessData();
  const { t, c } = useI18n();
  const rec = useMemo(() => todaysRecommendation(prefs, history), [prefs, history]);
  const [titleBefore, titleAfter = ""] = t("tour.finish.title").split("{name}");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className="gap-0 overflow-hidden rounded-[2rem] p-0 sm:max-w-md">
        <div className="flex flex-col items-center px-6 pt-8 text-center">
          <span className="grid size-16 place-items-center rounded-3xl bg-primary text-primary-foreground shadow-[0_16px_36px_-14px_var(--lime)]">
            <PartyPopper className="size-8" aria-hidden />
          </span>
          <DialogTitle className="mt-5 font-display text-4xl leading-[0.95] font-extrabold uppercase italic">
            {titleBefore}
            <span className="text-lime-ink">{name}</span>
            {titleAfter}
          </DialogTitle>
          <DialogDescription className="mt-3 max-w-xs text-sm">
            {t("tour.finish.body", { workout: c.workout(rec.workout).title })}
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-2 p-6">
          <Link
            href={`/workout/session/${rec.workout.id}`}
            onClick={() => {
              playSound("click");
              onClose();
            }}
            className={cn(buttonVariants({ size: "xl" }), "w-full")}
          >
            <Play className="fill-current" /> {t("tour.finish.startToday")}
          </Link>
          <Button variant="ghost" size="pill" className="w-full" onClick={onClose}>
            {t("tour.finish.later")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function TourStepper({
  index,
  onNext,
  onBack,
  onSkip,
}: {
  index: number;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
}) {
  const pathname = usePathname();
  const { t } = useI18n();
  const step = TOUR_STEPS[index];
  const onPage = pathname === step.route;
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const [measure, setMeasure] = useState<{ index: number; box: Box | null; settled: boolean } | null>(null);
  const [cardSize, setCardSize] = useState({ width: 380, height: 240 });
  const [, forceLayout] = useState(0);

  // Find the target, scroll it into view, then follow it every frame (scrolling, resizing, layout shifts).
  useEffect(() => {
    if (!onPage) return;
    let raf = 0;
    let scrolled = false;
    let settled = false;
    let still = 0;
    let last: Box | null = null;
    const started = performance.now();
    const loop = () => {
      const el = findTarget(step.target);
      if (el) {
        if (!scrolled) {
          scrolled = true;
          scrollToTarget(el, cardRef.current?.offsetHeight ?? 260);
        }
        const r = el.getBoundingClientRect();
        const box = { top: r.top, left: r.left, width: r.width, height: r.height };
        // Wait for scrolling to stop before showing the step, then follow the target exactly.
        still = sameBox(last, box) ? still + 1 : 0;
        last = box;
        if (still >= 6) settled = true;
        if (settled) {
          setMeasure((prev) =>
            prev && prev.index === index && prev.settled && sameBox(prev.box, box) ? prev : { index, box, settled },
          );
        }
      } else if (!settled && performance.now() - started > FIND_TIMEOUT_MS) {
        settled = true;
        setMeasure({ index, box: null, settled });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [index, onPage, step.target]);

  const current = measure && measure.index === index && onPage ? measure : null;
  const box = current?.box ?? null;
  const visible = current !== null;

  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCardSize({ width: el.offsetWidth, height: el.offsetHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onResize = () => forceLayout((n) => n + 1);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (visible) nextRef.current?.focus({ preventScroll: true });
  }, [visible, index]);

  // Keyboard: arrows move, Escape ends. Tab stays inside the card.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onSkip();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onNext();
      } else if (e.key === "ArrowLeft" && index > 0) {
        e.preventDefault();
        onBack();
      } else if (e.key === "Tab" && cardRef.current) {
        const items = cardRef.current.querySelectorAll<HTMLElement>("button:not([disabled])");
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        } else if (!cardRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, onNext, onBack, onSkip]);

  const placed = visible ? layout(box, cardSize.height) : null;
  const spot = placed?.spot ? clampToScreen(placed.spot) : null;
  const place = placed?.card ?? null;
  const last = index === TOUR_STEPS.length - 1;
  const Icon = step.icon;

  return (
    <div className="fixed inset-0 z-[70]" data-tour-root>
      {/* Click shield: the page underneath can't be used mid-tour. */}
      <div className={cn("absolute inset-0 transition-colors duration-300", !spot && "bg-black/70")} aria-hidden />

      {spot && (
        <div
          key={index}
          aria-hidden
          className="animate-in fade-in-0 pointer-events-none absolute rounded-[1.6rem] ring-2 ring-lime duration-300"
          style={{
            top: spot.top - PAD,
            left: spot.left - PAD,
            width: spot.width + PAD * 2,
            height: spot.height + PAD * 2,
            boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.7), 0 0 32px 4px color-mix(in oklch, var(--lime) 45%, transparent)",
          }}
        />
      )}

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className={cn(
          "absolute rounded-3xl border bg-popover p-5 text-popover-foreground shadow-2xl shadow-black/40 transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
          visible && place ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0",
        )}
        style={place ? { top: place.top, left: place.left, width: place.width } : { top: 0, left: 0, width: cardWidth() }}
      >
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground">
            <Icon className="size-5" aria-hidden />
          </span>
          <p className="text-xs font-semibold tracking-widest text-lime-ink uppercase">
            {t("tour.stepper.stepOf", { current: index + 1, total: TOUR_STEPS.length })}
          </p>
          <button
            type="button"
            onClick={onSkip}
            className="ml-auto flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {t("tour.stepper.skipTour")} <X className="size-3.5" aria-hidden />
          </button>
        </div>

        <h2 id="tour-title" className="mt-4 font-display text-[1.7rem] leading-none font-extrabold uppercase italic">
          {t(step.titleKey)}
        </h2>
        <p id="tour-body" className="mt-2 text-sm text-muted-foreground">
          {t(step.bodyKey)}
        </p>

        <div className="mt-4 flex gap-1" aria-hidden>
          {TOUR_STEPS.map((s, i) => (
            <span
              key={s.target}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors",
                i <= index ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>

        <div className="mt-5 flex items-center justify-between gap-2">
          <Button variant="ghost" size="pill" onClick={onBack} disabled={index === 0}>
            <ArrowLeft /> {t("common.back")}
          </Button>
          <Button ref={nextRef} size="pill" onClick={onNext}>
            {last ? t("common.finish") : t("common.next")} {!last && <ArrowRight />}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * First-run guidance. After onboarding, asks whether the member wants a tour;
 * if so, walks through every part of the app, page by page, highlighting each
 * feature. Progress is saved, so a refresh resumes on the same step.
 */
export function GuidedTour() {
  const router = useRouter();
  const pathname = usePathname();
  const [tour, setTour, ready] = useLocalStorage(STORAGE_KEYS.tour);
  const [user] = useLocalStorage(STORAGE_KEYS.user);
  const { t } = useI18n();
  const [offer, setOffer] = useState(false);
  const [finished, setFinished] = useState(false);

  const active = ready && tour.status === "active" && !!user;
  const index = Math.min(tour.step, TOUR_STEPS.length - 1);
  const step = TOUR_STEPS[index];

  // Offer the tour once, on the first visit to Home after onboarding.
  useEffect(() => {
    if (!ready || tour.status !== "new" || !user || pathname !== "/dashboard") return;
    let id = 0;
    const tryOffer = () => {
      if (otherOverlayOpen("tour")) id = window.setTimeout(tryOffer, 1500);
      else setOffer(true);
    };
    id = window.setTimeout(tryOffer, 900);
    return () => window.clearTimeout(id);
  }, [ready, tour.status, user, pathname]);

  useEffect(() => {
    const open = offer || active || finished;
    markOverlay("tour", open);
    return () => markOverlay("tour", false);
  }, [offer, active, finished]);

  // Take the member to the page the current step is on.
  useEffect(() => {
    if (active && pathname !== step.route) router.push(step.route);
  }, [active, pathname, step.route, router]);

  // Make the rest of the page unreachable by keyboard and screen readers while the tour runs.
  useEffect(() => {
    if (!active) return;
    const others = Array.from(document.body.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && !el.hasAttribute("data-tour-portal"),
    );
    others.forEach((el) => el.setAttribute("inert", ""));
    return () => others.forEach((el) => el.removeAttribute("inert"));
  }, [active]);

  function start() {
    setOffer(false);
    playSound("welcome");
    setTour({ status: "active", step: 0 });
  }

  function skip(fromOffer: boolean) {
    setOffer(false);
    setTour({ status: "skipped", step: 0 });
    toast(fromOffer ? t("tour.toast.skippedOffer") : t("tour.toast.closed"), {
      description: t("tour.toast.replay"),
    });
  }

  function next() {
    if (index >= TOUR_STEPS.length - 1) {
      setTour({ status: "done", step: 0 });
      playSound("success");
      router.push("/dashboard");
      setFinished(true);
      return;
    }
    playSound("step");
    setTour({ status: "active", step: index + 1 });
  }

  function back() {
    if (index === 0) return;
    playSound("click");
    setTour({ status: "active", step: index - 1 });
  }

  const name = user?.name ?? "";

  return (
    <>
      {offer && tour.status === "new" && <TourOffer name={name} onStart={start} onSkip={() => skip(true)} />}
      {finished && <TourFinish name={name} onClose={() => setFinished(false)} />}
      {active &&
        createPortal(
          <div data-tour-portal>
            <TourStepper index={index} onNext={next} onBack={back} onSkip={() => skip(false)} />
          </div>,
          document.body,
        )}
    </>
  );
}
