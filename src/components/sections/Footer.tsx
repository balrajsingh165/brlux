"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { site } from "@/content/site";

const LETTERS = "BR Luxe".split("");

/** The wordmark rises letter by letter as the page ends. */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });

  return (
    <footer ref={ref} className="relative overflow-hidden bg-mahogany-deep px-5 pt-24 md:px-[4vw]">
      <div className="grid gap-12 border-b border-linen/10 pb-16 text-sm md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="display max-w-[16ch] text-4xl leading-tight md:text-5xl">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <p className="mb-4 text-stone">Explore</p>
          <ul className="space-y-2 text-linen/75">
            {[
              ["#rooms", "Rooms"],
              ["#pieces", "Pieces"],
              ["#materials", "Materials"],
              ["#visit", "Visit"],
            ].map(([h, l]) => (
              <li key={h}>
                <a href={h} className="transition-colors hover:text-brass-soft">
                  {l}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="mb-4 text-stone">Showroom</p>
          <ul className="space-y-2 text-linen/75">
            {site.address && <li>{site.address}</li>}
            {site.hours && <li>{site.hours}</li>}
            {site.phone && <li>{site.phone}</li>}
            {site.instagram && (
              <li>
                <a href={site.instagram} target="_blank" rel="noreferrer" className="hover:text-brass-soft">
                  Instagram
                </a>
              </li>
            )}
            <li>
              <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="hover:text-brass-soft">
                Find us on Google Maps
              </a>
            </li>
          </ul>
        </div>
      </div>

      <p className="display flex justify-center pt-6 text-[25vw] leading-[0.78] tracking-[-0.04em]" aria-label={site.name}>
        {LETTERS.map((ch, i) => (
          <Letter key={i} ch={ch} i={i} progress={scrollYProgress} />
        ))}
      </p>
      <div className="flex flex-col gap-2 py-6 text-xs text-stone md:flex-row md:justify-between">
        <span>© {site.name}</span>
        <span>Photographs from the showroom floor; renders are marked.</span>
      </div>
    </footer>
  );
}

function Letter({ ch, i, progress }: { ch: string; i: number; progress: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const start = 0.35 + i * 0.05;
  const y = useTransform(progress, [start, start + 0.35], ["100%", "0%"]);
  return (
    <span className="inline-block overflow-hidden" aria-hidden="true">
      <motion.span className={`inline-block ${ch === " " ? "w-[0.25em]" : ""} ${i >= 3 ? "italic text-brass-soft" : ""}`} style={{ y }}>
        {ch === " " ? "\u00a0" : ch}
      </motion.span>
    </span>
  );
}
