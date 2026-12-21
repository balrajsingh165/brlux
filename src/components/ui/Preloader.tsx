"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { app, useApp } from "@/lib/store";

const MIN_MS = 1800;
const MAX_MS = 9000; // never trap people behind the loader if WebGL is slow or unavailable

/**
 * Counts up while the storefront scene loads, then opens like two doors.
 * Its exit starts the facade's lights-on sequence.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const ready = useApp((s) => s.heroReady);
  const [gone, setGone] = useState(false);
  const started = useRef(0);
  const progress = useRef({ v: 0 });

  // creep toward 88% while waiting
  useEffect(() => {
    started.current = performance.now();
    window.__lenis?.stop();
    const tw = gsap.to(progress.current, {
      v: 88,
      duration: 3.5,
      ease: "power2.out",
      onUpdate: () => paint(progress.current.v),
    });
    const bail = setTimeout(() => app.set({ heroReady: true }), MAX_MS);
    return () => {
      tw.kill();
      clearTimeout(bail);
    };
  }, []);

  function paint(v: number) {
    if (num.current) num.current.textContent = String(Math.round(v)).padStart(3, "0");
    if (bar.current) bar.current.style.transform = `scaleX(${v / 100})`;
  }

  useEffect(() => {
    if (!ready || !root.current) return;
    const wait = Math.max(0, MIN_MS - (performance.now() - started.current)) / 1000;
    const tl = gsap.timeline({ delay: wait });
    tl.to(progress.current, { v: 100, duration: 0.6, ease: "power2.inOut", onUpdate: () => paint(progress.current.v) })
      .to("[data-pre='mark']", { autoAlpha: 0, y: -20, duration: 0.5, ease: "power2.in" }, "+=0.1")
      .add(() => {
        app.set({ introDone: true, introStartedAt: performance.now() });
        window.__lenis?.start();
      })
      .to("[data-pre='left']", { xPercent: -100, duration: 1.3, ease: "expo.inOut" }, "<")
      .to("[data-pre='right']", { xPercent: 100, duration: 1.3, ease: "expo.inOut" }, "<")
      .add(() => setGone(true));
    return () => {
      tl.kill();
    };
  }, [ready]);

  if (gone) return null;

  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="status" aria-label="Loading the showroom">
      <div data-pre="left" className="absolute inset-y-0 left-0 w-1/2 bg-mahogany-deep" />
      <div data-pre="right" className="absolute inset-y-0 right-0 w-1/2 bg-mahogany-deep" />
      <div data-pre="mark" className="absolute inset-0 flex flex-col items-center justify-center gap-8">
        <div className="text-center">
          <p className="display text-6xl tracking-[0.08em] text-linen md:text-7xl">BR LUXE</p>
          <p className="mt-3 text-sm tracking-[0.3em] text-brass">FURNITURE</p>
        </div>
        <div className="flex w-56 flex-col items-center gap-3">
          <span className="relative block h-px w-full overflow-hidden bg-linen/15">
            <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-brass" />
          </span>
          <span ref={num} className="text-xs tabular-nums text-linen/60">
            000
          </span>
        </div>
      </div>
    </div>
  );
}
