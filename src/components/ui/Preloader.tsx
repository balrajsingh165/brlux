"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { app, useApp } from "@/lib/store";
import { preloadSite } from "@/lib/preload";

const MIN_MS = 1400;
const MAX_MS = 15000; // never trap people behind the loader if a request hangs or WebGL is unavailable

/**
 * A ring of "BR LUXE" text turns until the whole site is ready: the storefront scene
 * (with shaders compiled), every photo, fonts, the 3D sections' code and textures.
 * Then the panels open like doors and the facade's lights come on.
 */
export function Preloader() {
  const ring = useRef<SVGSVGElement>(null);
  const sceneReady = useApp((s) => s.heroReady);
  const [assetsReady, setAssetsReady] = useState(false);
  const [gone, setGone] = useState(false);
  const started = useRef(0);

  useEffect(() => {
    started.current = performance.now();
    window.__lenis?.stop();
    const spin = gsap.to(ring.current, { rotation: 360, duration: 9, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
    let alive = true;
    preloadSite()
      .catch(() => undefined)
      .then(() => alive && setAssetsReady(true));
    const bail = setTimeout(() => {
      app.set({ heroReady: true });
      setAssetsReady(true);
    }, MAX_MS);
    return () => {
      alive = false;
      spin.kill();
      clearTimeout(bail);
    };
  }, []);

  useEffect(() => {
    if (!sceneReady || !assetsReady) return;
    const wait = Math.max(0, MIN_MS - (performance.now() - started.current)) / 1000;
    const tl = gsap.timeline({ delay: wait });
    tl.to(ring.current, { rotation: "+=220", scale: 1.12, duration: 0.7, ease: "power3.in" })
      .to("[data-pre='mark']", { autoAlpha: 0, scale: 1.08, duration: 0.45, ease: "power2.in" }, "-=0.3")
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
  }, [sceneReady, assetsReady]);

  if (gone) return null;

  // "BR LUXE ◆ " four times fills the circle evenly
  const ringText = Array(4).fill("BR LUXE  ◆  ").join("");

  return (
    <div className="fixed inset-0 z-[100]" role="status" aria-label="Loading the showroom">
      <div data-pre="left" className="absolute inset-y-0 left-0 w-1/2 bg-mahogany-deep" />
      <div data-pre="right" className="absolute inset-y-0 right-0 w-1/2 bg-mahogany-deep" />
      <div data-pre="mark" className="absolute inset-0 flex flex-col items-center justify-center gap-8">
        <div className="relative h-60 w-60 md:h-72 md:w-72">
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
          <div className="absolute inset-[22%] flex items-center justify-center rounded-full border border-brass/50">
            <span className="display text-4xl tracking-[0.06em] text-brass md:text-5xl">BR</span>
          </div>
        </div>
        <p className="text-sm text-linen/55">Preparing the showroom</p>
      </div>
    </div>
  );
}
