"use client";

import { useSyncExternalStore } from "react";

/**
 * Two kinds of shared state:
 *  - `scroll`: written every frame by ScrollTrigger, read inside useFrame.
 *    It is a plain mutable object so writing it never re-renders React.
 *  - `app`: rare UI events (scene ready, intro finished) that React must see.
 */
export const scroll = {
  hero: 0, // 0..1 progress through the hero pin
  gallery: 0, // 0..1 progress through the gallery pin
  galleryVelocity: 0,
  pointer: { x: 0, y: 0 }, // normalised -1..1, damped by consumers
};

type AppState = {
  heroReady: boolean; // the storefront scene has finished loading
  introDone: boolean; // the preloader has left the screen
  introStartedAt: number | null; // performance.now() when lights start turning on
  piece: string | null; // showroom piece under the pointer (id from showroomPieces)
};

let state: AppState = { heroReady: false, introDone: false, introStartedAt: null, piece: null };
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
