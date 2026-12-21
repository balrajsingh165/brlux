"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { gallery } from "@/content/site";
import { scroll } from "@/lib/store";
import { useInView, useMountWhenNear } from "@/lib/hooks";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const GalleryScene = dynamic(() => import("@/components/three/gallery/GalleryScene"), { ssr: false });

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage);
  const mount = useMountWhenNear(root);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          scroll.gallery = self.progress;
          scroll.galleryVelocity = self.getVelocity();
        },
        onLeave: () => (scroll.galleryVelocity = 0),
        onLeaveBack: () => (scroll.galleryVelocity = 0),
      });
    },
    { scope: root },
  );

  // Swap the caption with a short slide when the centred photo changes.
  useGSAP(
    () => {
      gsap.fromTo("[data-caption] > *", { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.7, ease: "expo.out", stagger: 0.05 });
    },
    { scope: root, dependencies: [active] },
  );

  const item = gallery[active];

  return (
    <section ref={root} id="gallery" className="relative h-[340vh] bg-espresso">
      <div ref={stage} className="sticky top-0 flex h-svh flex-col justify-between overflow-hidden px-6 py-24 md:px-12">
        <div className="absolute inset-0" aria-hidden="true">
          {mount && <GalleryScene active={inView} onActive={setActive} />}
        </div>

        <div className="relative flex items-start justify-between gap-6">
          <h2 className="display max-w-[12ch] text-[clamp(2.4rem,5vw,4.6rem)]">The showroom, room by room</h2>
          <p className="hidden text-sm tabular-nums text-stone md:block">
            {active + 1} of {gallery.length}
          </p>
        </div>

        <div className="relative flex items-end justify-between gap-6">
          <div data-caption className="overflow-hidden" aria-live="polite">
            <p className="display text-3xl text-linen md:text-4xl">{item.title}</p>
            <p className="mt-2 text-linen/70">{item.caption}</p>
          </div>
          <p className="hidden max-w-[22ch] text-right text-sm text-stone md:block">Every piece here can be seen, and sat on, at the showroom.</p>
        </div>

        {/* accessible list of the same photos for screen readers */}
        <ul className="sr-only">
          {gallery.map((g) => (
            <li key={g.src}>
              {g.title}: {g.caption}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
