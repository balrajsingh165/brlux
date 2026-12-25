"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { rooms } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

/** A pinned, horizontal walk through the rooms. Each photo drifts inside its frame as it passes. */
export function Rooms() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const skew = gsap.quickTo(el, "skewX", { duration: 0.5, ease: "power3.out" });
        const move = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            pin: true,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => skew(gsap.utils.clamp(-1.8, 1.8, self.getVelocity() / -1500)),
            onLeave: () => skew(0),
            onLeaveBack: () => skew(0),
          },
        });
        gsap.utils.toArray<HTMLElement>("[data-r='img']").forEach((img) => {
          gsap.fromTo(
            img,
            { xPercent: -9 },
            { xPercent: 9, ease: "none", scrollTrigger: { trigger: img.parentElement, containerAnimation: move, start: "left right", end: "right left", scrub: true } },
          );
        });
        gsap.utils.toArray<HTMLElement>("[data-r='cap']").forEach((cap) => {
          gsap.fromTo(
            cap.children,
            { y: 30, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: cap, containerAnimation: move, start: "left 85%" } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="rooms" className="relative overflow-hidden bg-mahogany-deep" aria-labelledby="rooms-title">
      <div ref={track} className="flex flex-col gap-16 px-5 py-24 will-change-transform md:h-svh md:w-max md:flex-row md:items-center md:gap-[6vw] md:px-[4vw] md:py-0">
        <div className="shrink-0 md:w-[30vw]">
          <p className="eyebrow">Two floors, styled as rooms</p>
          <h2 id="rooms-title" className="display mt-6 text-[14vw] leading-[0.9] md:text-[6.6vw]">
            Walk the
            <br />
            <span className="italic text-brass-soft">rooms.</span>
          </h2>
          <p className="mt-8 max-w-sm leading-relaxed text-linen/65">Real photographs from the showroom floor. Each room is set the way it would live at home, down to the cushions.</p>
        </div>

        {rooms.map((r, i) => {
          const tall = i % 2 === 1;
          return (
            <article key={r.id} className={`relative shrink-0 ${tall ? "md:w-[34vw]" : "md:w-[52vw]"}`}>
              <div className={`relative overflow-hidden rounded-sm bg-espresso ${tall ? "aspect-[4/5] md:h-[72svh] md:aspect-auto" : "aspect-[4/3] md:h-[62svh] md:aspect-auto"}`}>
                <div data-r="img" className="absolute inset-y-0 -left-[10%] w-[120%]">
                  <Image src={r.photo.src} alt={r.title} fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover" />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
              </div>
              <div data-r="cap" className="mt-5 flex items-baseline gap-5">
                <span className="display text-3xl text-brass">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="display text-3xl md:text-4xl">{r.title}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-linen/60">{r.line}</p>
                </div>
              </div>
            </article>
          );
        })}

        <div className="shrink-0 md:w-[24vw]">
          <p className="display text-4xl leading-tight md:text-5xl">Every piece is here to be sat on.</p>
          <a href="#visit" className="btn btn-ghost mt-8">
            Plan a visit
          </a>
        </div>
      </div>
    </section>
  );
}
