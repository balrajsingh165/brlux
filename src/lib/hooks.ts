"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { app } from "./store";

function useMedia(query: string, serverValue = false) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export function usePrefersReducedMotion() {
  return useMedia("(prefers-reduced-motion: reduce)");
}

/** Phones, small tablets and weak CPUs get lighter 3D (no reflections, bloom or shadows, lower DPR). */
export function useLowPower() {
  const coarse = useMedia("(pointer: coarse)");
  const small = useMedia("(max-width: 819px)");
  const weak = useSyncExternalStore(
    () => () => {},
    () => (navigator.hardwareConcurrency ?? 8) <= 4,
    () => false,
  );
  return coarse || small || weak;
}

/**
 * Becomes true once the element gets within `rootMargin` of the screen, and stays true.
 * Sections use it to delay creating a WebGL canvas (and downloading its textures)
 * until someone is about to see it, and never before the intro has finished.
 */
export function useMountWhenNear(ref: RefObject<Element | null>, rootMargin = "150% 0px") {
  const [near, setNear] = useState(false);
  const introDone = useSyncExternalStore(app.subscribe, () => app.get().introDone, () => false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near || !introDone) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        // let the browser finish the current frame (scrolling) before the heavy setup
        const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 1));
        idle(() => setNear(true));
        io.disconnect();
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin, near, introDone]);
  return near;
}

/**
 * Returns true while the element is on (or near) the screen.
 * Canvases use it to stop rendering when scrolled away.
 */
export function useInView(ref: RefObject<Element | null>, rootMargin = "200px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
