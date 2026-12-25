"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { photos, site } from "@/content/site";
import { askConcierge } from "@/lib/store";

export function Visit() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useSpring(useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]), { stiffness: 80, damping: 24 });
  const clip = useTransform(scrollYProgress, [0.05, 0.4], ["inset(18% 14% 18% 14% round 999px 999px 4px 4px)", "inset(0% 0% 0% 0% round 999px 999px 4px 4px)"]);

  const rows = [
    site.address && { label: "Address", value: site.address },
    site.hours && { label: "Hours", value: site.hours },
    site.phone && { label: "Phone", value: site.phone },
    site.email && { label: "Email", value: site.email },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <section ref={ref} id="visit" className="relative px-5 py-[18vh] md:px-[4vw]" aria-labelledby="visit-title">
      <div className="grid items-center gap-14 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)] md:gap-[6vw]">
        <motion.div style={{ clipPath: clip }} className="relative mx-auto aspect-[3/4] w-full max-w-[520px] overflow-hidden bg-mahogany-deep">
          <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0">
            <Image src={photos.storefront.src} alt="The BR Luxe Furniture storefront: a mahogany facade with a perforated screen and lit signage" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </motion.div>
        </motion.div>

        <div>
          <p className="eyebrow">Visit the showroom</p>
          <h2 id="visit-title" className="display mt-6 text-[13vw] leading-[0.9] md:text-[6vw]">
            Come and sit
            <br />
            <span className="italic text-brass-soft">on everything.</span>
          </h2>
          <p className="mt-8 max-w-md leading-relaxed text-linen/70">
            Look for the mahogany facade with the perforated screen and the lit BR LUXE FURNITURE sign. The showroom is up the granite steps, across two glazed floors.
          </p>

          {rows.length > 0 && (
            <dl className="mt-10 max-w-md border-t border-linen/15 text-sm">
              {rows.map((r) => (
                <div key={r.label} className="flex justify-between gap-6 border-b border-linen/15 py-4">
                  <dt className="text-stone">{r.label}</dt>
                  <dd className="text-right">{r.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-brass">
              <MapPin size={16} /> Get directions
            </a>
            {site.whatsapp && (
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="btn btn-ghost">
                <MessageCircle size={16} /> WhatsApp
              </a>
            )}
            {site.phone && (
              <a href={`tel:${site.phone.replace(/\s/g, "")}`} className="btn btn-ghost">
                <Phone size={16} /> Call
              </a>
            )}
            <button onClick={() => askConcierge("How do I plan a visit to the BR Luxe showroom?")} className="btn btn-ghost">
              Ask the concierge
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
