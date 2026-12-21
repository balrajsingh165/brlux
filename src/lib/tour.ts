"use client";

import { BROWSE_FROM } from "@/components/three/storefront/browse";

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Glide the page through the hero so the camera flies up the facade, through the glass,
 * and stops among the showroom pieces. Scrolling during the glide takes over from it.
 */
export function flyIntoShowroom(duration = 7.5) {
  const lenis = window.__lenis;
  const hero = document.getElementById("top");
  if (!lenis || !hero) return;
  lenis.start();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const target = hero.offsetTop + (BROWSE_FROM + 0.035) * (hero.offsetHeight - window.innerHeight);
  lenis.scrollTo(target, { duration: reduced ? 0 : duration, easing: easeInOutCubic, immediate: reduced });
}
