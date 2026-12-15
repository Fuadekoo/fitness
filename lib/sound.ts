/**
 * Small synthesized UI sounds via the Web Audio API. No audio files.
 *
 * - The AudioContext is created only after the user has interacted with the
 *   page (pointerdown / keydown), which respects browser autoplay rules.
 * - Every sound checks the saved sound preference before playing.
 */
import { readKey, STORAGE_KEYS } from "./storage";

export type SoundName =
  | "welcome"
  | "click"
  | "step"
  | "countdown"
  | "go"
  | "rest"
  | "restEnd"
  | "success"
  | "achievement";

type AudioCtor = typeof AudioContext;

let ctx: AudioContext | null = null;
let userHasInteracted = false;

function getCtor(): AudioCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { AudioContext?: AudioCtor; webkitAudioContext?: AudioCtor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/** Call once on the client. Marks the first user gesture and unlocks audio. */
export function installAudioUnlock(): () => void {
  if (typeof window === "undefined") return () => {};
  const unlock = () => {
    userHasInteracted = true;
    const c = ensureContext();
    if (c && c.state === "suspended") void c.resume();
  };
  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock);
  return () => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
  };
}

function ensureContext(): AudioContext | null {
  if (!userHasInteracted) return null;
  if (ctx) return ctx;
  const Ctor = getCtor();
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    ctx = null;
  }
  return ctx;
}

interface Tone {
  freq: number;
  /** start offset in seconds */
  at: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
  /** glide to this frequency */
  to?: number;
}

const SOUNDS: Record<SoundName, Tone[]> = {
  click: [{ freq: 880, at: 0, dur: 0.04, type: "triangle", gain: 0.25 }],
  step: [
    { freq: 660, at: 0, dur: 0.08, type: "sine", gain: 0.35 },
    { freq: 990, at: 0.07, dur: 0.12, type: "sine", gain: 0.3 },
  ],
  welcome: [
    { freq: 523.25, at: 0, dur: 0.18, type: "sine", gain: 0.3 },
    { freq: 659.25, at: 0.12, dur: 0.18, type: "sine", gain: 0.3 },
    { freq: 783.99, at: 0.24, dur: 0.3, type: "sine", gain: 0.3 },
  ],
  countdown: [{ freq: 740, at: 0, dur: 0.12, type: "sine", gain: 0.4 }],
  go: [{ freq: 1180, at: 0, dur: 0.28, type: "sine", gain: 0.45 }],
  rest: [
    { freq: 784, at: 0, dur: 0.14, type: "sine", gain: 0.3 },
    { freq: 523.25, at: 0.12, dur: 0.22, type: "sine", gain: 0.3 },
  ],
  restEnd: [
    { freq: 880, at: 0, dur: 0.1, type: "sine", gain: 0.35 },
    { freq: 880, at: 0.16, dur: 0.1, type: "sine", gain: 0.35 },
  ],
  success: [
    { freq: 523.25, at: 0, dur: 0.16, type: "triangle", gain: 0.35 },
    { freq: 659.25, at: 0.13, dur: 0.16, type: "triangle", gain: 0.35 },
    { freq: 783.99, at: 0.26, dur: 0.16, type: "triangle", gain: 0.35 },
    { freq: 1046.5, at: 0.39, dur: 0.45, type: "triangle", gain: 0.35 },
  ],
  achievement: [
    { freq: 987.77, at: 0, dur: 0.1, type: "sine", gain: 0.3 },
    { freq: 1318.51, at: 0.09, dur: 0.1, type: "sine", gain: 0.3 },
    { freq: 1975.53, at: 0.18, dur: 0.35, type: "sine", gain: 0.22 },
  ],
};

export function playSound(name: SoundName): void {
  const settings = readKey(STORAGE_KEYS.sound);
  if (!settings.enabled || settings.volume <= 0) return;
  const c = ensureContext();
  if (!c) return;
  if (c.state === "suspended") void c.resume();

  const master = c.createGain();
  master.gain.value = settings.volume * 0.5; // keep it subtle
  master.connect(c.destination);
  const now = c.currentTime + 0.01;

  for (const tone of SOUNDS[name]) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = tone.type ?? "sine";
    osc.frequency.setValueAtTime(tone.freq, now + tone.at);
    if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, now + tone.at + tone.dur);
    const peak = tone.gain ?? 0.3;
    // quick attack, smooth exponential release: no clicks
    g.gain.setValueAtTime(0.0001, now + tone.at);
    g.gain.exponentialRampToValueAtTime(peak, now + tone.at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + tone.at + tone.dur);
    osc.connect(g);
    g.connect(master);
    osc.start(now + tone.at);
    osc.stop(now + tone.at + tone.dur + 0.05);
  }
}

/** Short haptic tap where supported (Android). Silently ignored elsewhere. */
export function vibrate(pattern: number | number[]): void {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* ignore */
    }
  }
}
