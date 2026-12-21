import { app } from "@/lib/store";

/**
 * 0..1 brightness for a light that switches on `delay` seconds after the intro starts.
 * `flicker` mimics a fluorescent tube catching for the first half-second.
 */
export function lightLevel(delay: number, dur = 0.9, flicker = false) {
  const start = app.get().introStartedAt;
  if (start == null) return 0;
  const t = (performance.now() - start) / 1000 - delay;
  if (t <= 0) return 0;
  let v = Math.min(1, t / dur);
  v = 1 - Math.pow(1 - v, 3);
  if (flicker && t < 0.55) {
    const f = Math.sin(t * 93) + Math.sin(t * 41 + 1.3);
    v *= f > 0.4 ? 1 : 0.12;
  }
  return v;
}

/** Facade timeline: cornice → canopy → screen → logo → fascia → interior. */
export const LIGHT_CUES = {
  cornice: 0.15,
  canopy: 0.55,
  jali: 0.9,
  logo: 1.35,
  fascia: 1.75,
  interior: 2.0,
  street: 0,
} as const;
