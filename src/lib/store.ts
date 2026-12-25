"use client";

import { useSyncExternalStore } from "react";

/**
 * `pointer` is written on every pointermove and read inside animation frames, so it is a plain
 * mutable object. `app` holds the rare events React must see.
 */
export const pointer = { x: 0, y: 0 }; // normalised -1..1

type AppState = {
  ready: boolean; // the hero textures are on the GPU
  introDone: boolean; // the preloader has left the screen
  introStartedAt: number | null;
  piece: string | null; // piece open in the detail view
};

let state: AppState = { ready: false, introDone: false, introStartedAt: null, piece: null };
const serverState: AppState = { ...state };
const listeners = new Set<() => void>();

export const app = {
  get: () => state,
  set(patch: Partial<AppState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useApp<T>(select: (s: AppState) => T): T {
  return useSyncExternalStore(
    app.subscribe,
    () => select(state),
    () => select(serverState),
  );
}

/** Open the concierge chat with a question already sent. */
export function askConcierge(question: string) {
  window.dispatchEvent(new CustomEvent("concierge:ask", { detail: question }));
}

/** Hero scroll state, written by ScrollTrigger and read by the hero shader every frame. */
export const heroState = { p: 0, vel: 0 };
