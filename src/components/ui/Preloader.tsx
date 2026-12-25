"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { photos } from "@/content/site";
import { app, useApp } from "@/lib/store";
import { preloadSite } from "@/lib/preload";

const MIN_MS = 1600;
const MAX_MS = 12000; // never trap anyone behind the loader if a request hangs or WebGL fails

/**
 * The storefront fills a small arched window from the bottom up as the site loads, inside a slowly
 * turning ring of "BR LUXE". When everything is ready the window grows and the curtain lifts.
 */
export function Preloader() {
  const ring = useRef<SVGSVGElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const ready = useApp((s) => s.ready);
  const [loaded, setLoaded] = useState(false);
  const [gone, setGone] = useState(false);
  const started = useRef(0);

  useEffect(() => {
    started.current = performance.now();
    window.__lenis?.stop();
    const spin = gsap.to(ring.current, { rotation: 360, duration: 14, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
    let alive = true;
    preloadSite((p) => {
      gsap.to(fill.current, { clipPath: `inset(${(1 - p) * 100}% 0 0 0)`, duration: 0.8, ease: "power3.out", overwrite: true });
    })
      .catch(() => undefined)
      .then(() => alive && setLoaded(true));
    const bail = setTimeout(() => {
      app.set({ ready: true });
      setLoaded(true);
    }, MAX_MS);
    return () => {
      alive = false;
      spin.kill();
      clearTimeout(bail);
    };
  }, []);

  useEffect(() => {
    if (!ready || !loaded) return;
    const wait = Math.max(0, MIN_MS - (performance.now() - started.current)) / 1000;
    const tl = gsap.timeline({ delay: wait });
    tl.to(fill.current, { clipPath: "inset(0% 0 0 0)", duration: 0.5, ease: "power2.out", overwrite: true })
      .to(ring.current, { autoAlpha: 0, scale: 1.15, duration: 0.7, ease: "power3.in" }, "<0.1")
      .to("[data-pre='label']", { autoAlpha: 0, y: 10, duration: 0.4 }, "<")
      .to("[data-pre='arch']", { scale: 1.6, autoAlpha: 0, duration: 0.9, ease: "power3.in" }, "-=0.3")
      .add(() => {
        app.set({ introDone: true, introStartedAt: performance.now() });
        window.__lenis?.start();
      }, "-=0.2")
      .to("[data-pre='bg']", { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, "-=0.1")
      .add(() => setGone(true));
    return () => {
      tl.kill();
    };
  }, [ready, loaded]);

  if (gone) return null;

  const ringText = Array(4).fill("BR LUXE  ◆  ").join("");

  return (
    <div className="fixed inset-0 z-[200]" role="status" aria-label="Loading BR Luxe Furniture">
      <div data-pre="bg" className="absolute inset-0 bg-espresso" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-10">
        <div className="relative size-64 md:size-80">
          <svg ref={ring} viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden="true">
            <defs>
              <path id="pre-circle" d="M100,100 m-86,0 a86,86 0 1,1 172,0 a86,86 0 1,1 -172,0" />
            </defs>
            <text className="display" fill="var(--linen-dim)" fontSize="13" letterSpacing="3">
              <textPath href="#pre-circle" textLength="536" lengthAdjust="spacing">
                {ringText}
              </textPath>
            </text>
          </svg>
          <div data-pre="arch" className="absolute left-1/2 top-1/2 h-[58%] w-[40%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-t-full rounded-b-[3px] bg-mahogany-deep ring-1 ring-brass/40">
            {/* eslint-disable-next-line @next/next/no-img-element -- must paint before next/image hydrates */}
            <img src={photos.storefront.src} alt="" className="absolute inset-0 size-full object-cover opacity-15 grayscale" />
            <div ref={fill} className="absolute inset-0" style={{ clipPath: "inset(100% 0 0 0)" }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
              <img src={photos.storefront.src} alt="" className="absolute inset-0 size-full object-cover" />
            </div>
          </div>
        </div>
        <p data-pre="label" className="text-sm text-linen/50">
          Opening the showroom
        </p>
      </div>
    </div>
  );
}
