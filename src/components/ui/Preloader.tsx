"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { app, useApp } from "@/lib/store";

const MIN_MS = 1100;
const MAX_MS = 9000; // never trap people behind the loader if WebGL is slow or unavailable

/**
 * A ring of "BR LUXE" text turns while the storefront scene loads,
 * then the panels open like two doors. Its exit starts the facade's lights-on sequence.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<SVGSVGElement>(null);
  const ready = useApp((s) => s.heroReady);
  const [gone, setGone] = useState(false);
  const started = useRef(0);

  useEffect(() => {
    started.current = performance.now();
    window.__lenis?.stop();
    const spin = gsap.to(ring.current, { rotation: 360, duration: 9, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
    const bail = setTimeout(() => app.set({ heroReady: true }), MAX_MS);
    return () => {
      spin.kill();
      clearTimeout(bail);
    };
  }, []);

  useEffect(() => {
    if (!ready || !root.current) return;
    const wait = Math.max(0, MIN_MS - (performance.now() - started.current)) / 1000;
    const tl = gsap.timeline({ delay: wait });
    // a quick final spin before the doors open
    tl.to(ring.current, { rotation: "+=200", scale: 0.9, duration: 0.7, ease: "power3.in" })
      .to("[data-pre='mark']", { autoAlpha: 0, scale: 1.08, duration: 0.45, ease: "power2.in" }, "-=0.25")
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

  // "BR LUXE ◆ " four times fills the circle evenly
  const ringText = Array(4).fill("BR LUXE  ◆  ").join("");

  return (
    <div ref={root} className="fixed inset-0 z-[100]" role="status" aria-label="Loading the showroom">
      <div data-pre="left" className="absolute inset-y-0 left-0 w-1/2 bg-mahogany-deep" />
      <div data-pre="right" className="absolute inset-y-0 right-0 w-1/2 bg-mahogany-deep" />
      <div data-pre="mark" className="absolute inset-0 flex items-center justify-center">
        <div className="relative h-56 w-56 md:h-64 md:w-64">
          <svg ref={ring} viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <path id="pre-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
            </defs>
            <text className="display" fill="var(--linen)" fontSize="15.5" letterSpacing="3.2">
              <textPath href="#pre-circle" textLength="488" lengthAdjust="spacing">
                {ringText}
              </textPath>
            </text>
          </svg>
          {/* still centre: brass hairline ring and monogram */}
          <div className="absolute inset-[22%] flex items-center justify-center rounded-full border border-brass/50">
            <span className="display text-4xl tracking-[0.06em] text-brass md:text-5xl">BR</span>
          </div>
        </div>
      </div>
    </div>
  );
}
