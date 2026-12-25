"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { heroState, useApp } from "@/lib/store";
import { useInView } from "@/lib/hooks";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HeroScene = dynamic(() => import("@/components/three/hero/HeroScene"), { ssr: false });

/** Split a line into masked words so each can rise into place. */
function Words({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <span data-word className="inline-block will-change-transform">
            {w}
            {"\u00a0"}
          </span>
        </span>
      ))}
    </span>
  );
}

/**
 * The storefront opens as a tall window between the tagline. Scrolling widens it to the whole
 * screen, carries you up to the glass and through it onto the showroom floor.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const active = useInView(root, "0px");
  const introDone = useApp((s) => s.introDone);

  // scroll → shader + text choreography
  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          heroState.p = self.progress;
          heroState.vel = gsap.utils.clamp(-1, 1, self.getVelocity() / 4000);
        },
        onLeave: () => (heroState.vel = 0),
      });

      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true } });
      tl.to("[data-h='left']", { xPercent: -40, autoAlpha: 0, ease: "none", duration: 0.26 }, 0)
        .to("[data-h='right']", { xPercent: 40, autoAlpha: 0, ease: "none", duration: 0.26 }, 0)
        .to("[data-h='foot']", { y: 40, autoAlpha: 0, ease: "none", duration: 0.12 }, 0)
        .fromTo("[data-h='ch1']", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: "none", duration: 0.08 }, 0.3)
        .to("[data-h='ch1']", { autoAlpha: 0, y: -30, ease: "none", duration: 0.08 }, 0.48)
        .fromTo("[data-h='ch2']", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, ease: "none", duration: 0.1 }, 0.68)
        .to("[data-h='ch2']", { autoAlpha: 0, ease: "none", duration: 0.06 }, 0.95);

      return () => st.kill();
    },
    { scope: root },
  );

  // entrance after the preloader
  useGSAP(
    () => {
      if (!introDone) return;
      gsap.fromTo(
        "[data-h='left'] [data-word], [data-h='right'] [data-word]",
        { yPercent: 110 },
        { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.06, delay: 0.55 },
      );
      gsap.fromTo("[data-h='foot'] > *", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "power3.out", stagger: 0.08, delay: 1.2 });
    },
    { scope: root, dependencies: [introDone] },
  );

  return (
    <section ref={root} id="top" className="relative h-[460vh]" aria-label="BR Luxe Furniture storefront">
      <h1 className="sr-only">
        {site.name}: {site.tagline}
      </h1>
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* tagline sits behind the window */}
        <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-between px-5 pb-[11svh] pt-[12svh] md:flex-row md:items-center md:px-[4vw] md:pb-0 md:pt-0">
          <p data-h="left" className="display text-center text-[11vw] leading-[0.9] md:w-[30vw] md:text-left md:text-[6.4vw]">
            <Words text="Imported elegance," />
          </p>
          <p data-h="right" className="display text-center text-[11vw] italic leading-[0.9] text-brass-soft md:w-[30vw] md:text-right md:text-[6.4vw]">
            <Words text="timeless comfort." />
          </p>
        </div>

        <div className="absolute inset-0 z-10">{<HeroScene active={active} />}</div>

        {/* chapter lines over the moving picture */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6">
          <p data-h="ch1" className="invisible display text-center text-[11vw] leading-none text-linen drop-shadow-[0_4px_40px_rgba(0,0,0,0.45)] md:text-[7vw]">
            Through the glass
          </p>
        </div>
        <div data-h="ch2" className="invisible absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent px-5 pb-12 pt-40 md:px-[4vw] md:pb-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 className="display max-w-[12ch] text-[12vw] leading-[0.92] md:text-[6vw]">Rooms you can sit in.</h2>
            <div className="max-w-sm">
              <p className="text-base leading-relaxed text-linen/80">
                Sofas, beds and dining laid out as real rooms across two floors. Touch the leather and sit on every piece before you choose.
              </p>
              <a href="#rooms" className="pointer-events-auto btn btn-brass mt-6">
                Walk the rooms
              </a>
            </div>
          </div>
        </div>

        {/* footer row of the first screen */}
        <div data-h="foot" className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-5 pb-6 text-sm text-linen/60 md:px-[4vw] md:pb-8">
          <p className="max-w-[26ch] invisible">Sofas, beds, mattresses and dining sets in one showroom.</p>
          <p className="invisible hidden items-center gap-3 md:flex">
            <span className="relative block h-10 w-px overflow-hidden bg-linen/15">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_var(--ease-in-out)_infinite] bg-brass" />
            </span>
            Scroll to step inside
          </p>
        </div>
      </div>
    </section>
  );
}
