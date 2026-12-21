"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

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
