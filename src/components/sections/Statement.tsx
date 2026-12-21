"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TEXT =
  "We bring the pieces in, so you don't have to go looking. Every sofa, bed and table on our floor was picked for how it sits, how it wears, and how it looks under a warm lamp at nine in the evening.";

/** Words brighten one by one as the paragraph scrolls through the viewport. */
export function Statement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-word]",
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: "none",
          scrollTrigger: { trigger: "[data-statement]", start: "top 80%", end: "bottom 45%", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-espresso px-6 py-[22vh] md:px-12">
      <p className="eyebrow mb-10">Why BR Luxe</p>
      <p data-statement className="display max-w-[22ch] text-[clamp(2rem,5.2vw,5rem)] leading-[1.05] text-linen">
        {TEXT.split(" ").map((w, i) => (
          <span key={i} data-word className="inline-block pr-[0.25em]">
            {w}
          </span>
        ))}
      </p>
    </section>
  );
}
