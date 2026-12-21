"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scroll, useApp } from "@/lib/store";
import { useInView, useLowPower, usePrefersReducedMotion } from "@/lib/hooks";
import { site } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const StorefrontScene = dynamic(() => import("@/components/three/storefront/StorefrontScene"), {
  ssr: false,
  loading: () => null,
});

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, "0px");
  const low = useLowPower();
  const reduced = usePrefersReducedMotion();
  const introDone = useApp((s) => s.introDone);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          scroll.hero = self.progress;
        },
      });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true },
      });
      tl.to("[data-hero='intro']", { autoAlpha: 0, y: -60, duration: 0.14 }, 0.06)
        .fromTo("[data-hero='ch1']", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.28)
        .to("[data-hero='ch1']", { autoAlpha: 0, y: -40, duration: 0.08 }, 0.48)
        .fromTo("[data-hero='ch2']", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.08 }, 0.66)
        .to("[data-hero='ch2']", { autoAlpha: 0, duration: 0.06 }, 0.86)
        .to("[data-hero='fade']", { autoAlpha: 1, duration: 0.1 }, 0.9)
        .to("[data-hero='hint']", { autoAlpha: 0, duration: 0.04 }, 0.02);
    },
    { scope: root },
  );

  // Headline entrance once the preloader leaves.
  useGSAP(
    () => {
      if (!introDone) return;
      gsap.fromTo(
        "[data-hero='line']",
        { yPercent: 110 },
        { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: 1.2 },
      );
      gsap.fromTo("[data-hero='sub']", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, ease: "power3.out", delay: 1.8, stagger: 0.1 });
    },
    { scope: root, dependencies: [introDone] },
  );

  return (
    <section ref={root} id="top" className="relative h-[480vh]" aria-label="BR Luxe Furniture showroom">
      <div ref={stage} className="sticky top-0 h-svh w-full overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <StorefrontScene active={inView} low={low} reduced={reduced} />
        </div>

        {/* legibility scrims */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-espresso/50 to-transparent" />

        {/* intro */}
        <div data-hero="intro" className="absolute inset-x-0 bottom-0 px-6 pb-14 md:px-12 md:pb-16">
          <h1 className="display max-w-[14ch] text-[clamp(3.1rem,8.6vw,8.5rem)] font-medium text-linen">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero="line" className="block translate-y-[110%]">
                Imported elegance,
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-hero="line" className="block translate-y-[110%] italic text-brass-soft">
                timeless comfort.
              </span>
            </span>
          </h1>
          <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p data-hero="sub" className="invisible max-w-md text-base leading-relaxed text-linen/80 md:text-lg">
              Sofas, beds and dining sets from abroad, set out on one showroom floor so you can sit on them before you choose.
            </p>
            <div data-hero="sub" className="invisible flex flex-wrap gap-3">
              <a href="#collections" className="btn btn-brass" data-cursor="hover">
                See the collections
              </a>
              <a href="#visit" className="btn btn-ghost" data-cursor="hover">
                Plan a visit
              </a>
            </div>
          </div>
        </div>

        {/* chapter 1: the facade */}
        <div data-hero="ch1" className="invisible absolute left-6 top-1/2 max-w-sm -translate-y-1/2 md:left-12">
          <p className="eyebrow">The flagship</p>
          <h2 className="display mt-3 text-[clamp(2.2rem,4.4vw,4rem)]">Lit every evening.</h2>
          <p className="mt-4 text-linen/75">
            Look for the mahogany facade with the triangle screen. When the sign is on, the floor is open.
          </p>
        </div>

        {/* chapter 2: through the glass */}
        <div data-hero="ch2" className="invisible absolute bottom-16 right-6 max-w-sm text-right md:right-12">
          <p className="eyebrow">Step inside</p>
          <h2 className="display mt-3 text-[clamp(2.2rem,4.4vw,4rem)]">Two floors of rooms.</h2>
          <p className="mt-4 text-linen/75">Living, bedroom and dining, arranged the way they would sit in your home.</p>
        </div>

        <div data-hero="hint" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-linen/60 md:flex">
          <span>Scroll to walk up</span>
          <span className="block h-10 w-px origin-top animate-pulse bg-linen/50" />
        </div>

        <div data-hero="fade" className="pointer-events-none invisible absolute inset-0 bg-espresso" />
      </div>
      <p className="sr-only">{site.description}</p>
    </section>
  );
}
