"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { photos, type Photo } from "@/content/site";

type Token = string | { photo: Photo; alt: string };

/** The statement, with small photographs set into the line like words. */
const LINE: Token[] = [
  "Furniture",
  "is",
  "bought",
  "with",
  "the",
  "hands.",
  { photo: photos.woven, alt: "Woven leather sofa side" },
  "So",
  "we",
  "set",
  "every",
  "sofa,",
  "bed",
  { photo: photos.rosso, alt: "Rosso marble bed" },
  "and",
  "table",
  "out",
  "as",
  "a",
  "room",
  "you",
  "can",
  "walk",
  "into,",
  "sit",
  "on",
  { photo: photos.sculpted, alt: "Sculpted walnut armrest" },
  "and",
  "compare",
  "in",
  "the",
  "light.",
];

export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-m='w']",
        { opacity: 0.14 },
        { opacity: 1, ease: "none", stagger: 0.05, scrollTrigger: { trigger: "[data-m='text']", start: "top 78%", end: "bottom 45%", scrub: true } },
      );
      gsap.fromTo(
        "[data-m='pic']",
        { width: 0, opacity: 0 },
        { width: "1.9em", opacity: 1, ease: "power2.out", stagger: 0.2, scrollTrigger: { trigger: "[data-m='text']", start: "top 70%", end: "center 50%", scrub: true } },
      );
      gsap.fromTo("[data-m='rule']", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 30%", scrub: true } });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-5 py-[22vh] md:px-[4vw]" aria-labelledby="manifesto-title">
      <div className="mb-14 flex items-center gap-6">
        <p id="manifesto-title" className="eyebrow shrink-0">
          The showroom
        </p>
        <span data-m="rule" className="block h-px flex-1 origin-left bg-linen/15" />
      </div>
      <p data-m="text" className="display max-w-[22ch] text-[9vw] leading-[1.02] md:max-w-[19ch] md:text-[5.6vw]">
        {LINE.map((t, i) =>
          typeof t === "string" ? (
            <span key={i} data-m="w" className="inline">
              {t}{" "}
            </span>
          ) : (
            <span key={i} data-m="pic" className="relative mx-[0.12em] inline-block h-[0.78em] w-[1.9em] -translate-y-[0.04em] overflow-hidden rounded-full align-baseline">
              <Image src={t.photo.src} alt={t.alt} fill sizes="200px" className="object-cover" />
            </span>
          ),
        )}
      </p>
      <div className="mt-20 grid gap-10 text-linen/65 md:ml-[38vw] md:grid-cols-2 md:gap-14">
        <p className="leading-relaxed">
          BR Luxe Furniture is a multi-floor showroom of imported sofas, beds, mattresses, dining sets, centre tables and office chairs, behind a mahogany facade you will recognise from the street.
        </p>
        <p className="leading-relaxed">
          Leather, bouclé, marble, brass and walnut are easier to judge in person than in a photo. Come in, take your time, and ask the team anything.
        </p>
      </div>
    </section>
  );
}
