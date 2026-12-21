"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LEAD = "We bring the pieces in, so you don't have to go looking.";
const BODY =
  "Every sofa, bed and table on our floor was picked for how it sits, how it wears, and how it looks under a warm lamp at nine in the evening.";

/** The lead line rises in word by word; the body brightens as it scrolls through. */
export function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-lead] [data-word] > span",
        { yPercent: 105, rotate: 4 },
        {
          yPercent: 0,
          rotate: 0,
          ease: "power3.out",
          duration: 1.1,
          stagger: 0.045,
          scrollTrigger: { trigger: "[data-lead]", start: "top 82%" },
        },
      );
      gsap.fromTo(
        "[data-body] [data-word]",
        { opacity: 0.15, filter: "blur(4px)" },
        {
          opacity: 1,
          filter: "blur(0px)",
          stagger: 0.04,
          ease: "none",
          scrollTrigger: { trigger: "[data-body]", start: "top 85%", end: "bottom 55%", scrub: true },
        },
      );
      gsap.fromTo("[data-rule]", { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 75%" } });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-espresso px-6 py-28 md:px-12 md:py-40">
      <div className="grid gap-10 md:grid-cols-[minmax(0,14rem)_1fr] md:gap-16">
        <div>
          <p className="eyebrow">Why BR Luxe</p>
          <span data-rule className="mt-5 block h-px w-full origin-left bg-brass/50" />
        </div>
        <div className="max-w-4xl">
          <p data-lead className="display text-[clamp(2rem,4.2vw,4rem)] leading-[1.08] text-linen">
            {LEAD.split(" ").map((w, i) => (
              <span key={i} data-word className="inline-block overflow-hidden pb-[0.08em] pr-[0.24em] align-top">
                <span className="inline-block">{w}</span>
              </span>
            ))}
          </p>
          <p data-body className="mt-8 max-w-[38ch] text-[clamp(1.15rem,1.7vw,1.6rem)] leading-relaxed text-linen/85">
            {BODY.split(" ").map((w, i) => (
              <span key={i} data-word className="inline-block pr-[0.28em]">
                {w}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
