"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * A brass ring that trails the pointer and opens up over links.
 * Only on fine pointers; touch devices keep their native behaviour.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = ring.current!,
      d = dot.current!;
    r.style.opacity = d.style.opacity = "1";

    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3.out" });
    const dx = gsap.quickTo(d, "x", { duration: 0.08 });
    const dy = gsap.quickTo(d, "y", { duration: 0.08 });

    const move = (e: PointerEvent) => {
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
    };
    const over = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest("a, button, [data-cursor]");
      const label = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor-label]")?.dataset.cursorLabel;
      gsap.to(r, { scale: t ? (label ? 2.6 : 1.8) : 1, duration: 0.4, ease: "power3.out" });
      r.dataset.label = label ?? "";
      gsap.to(d, { scale: t ? 0 : 1, duration: 0.3 });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[90] -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full border border-brass/70 opacity-0 mix-blend-difference after:text-[6px] after:tracking-wide after:text-linen after:content-[attr(data-label)]"
      />
      <div ref={dot} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-brass opacity-0" />
    </>
  );
}
