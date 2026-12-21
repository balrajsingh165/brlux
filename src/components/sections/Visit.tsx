"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Visit() {
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // the photo rises and un-tilts as it scrolls in
      gsap.fromTo(
        card.current,
        { rotateX: 18, y: 120, scale: 0.92 },
        { rotateX: 0, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } },
      );
      gsap.fromTo("[data-visit-img]", { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );

  // pointer tilt on the photo
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !card.current) return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card.current, { rotateY: x * 10, rotateX: -y * 8, duration: 0.8, ease: "power3.out" });
  };
  const onLeave = () => card.current && gsap.to(card.current, { rotateY: 0, rotateX: 0, duration: 1, ease: "power3.out" });

  const phoneHref = site.phone ? `tel:${site.phone.replace(/[^\d+]/g, "")}` : "";
  const waHref = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent("Hello BR Luxe, I'd like to visit the showroom.")}` : "";

  return (
    <section ref={root} id="visit" className="relative bg-linen px-6 py-28 text-ink md:px-12 md:py-40">
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div style={{ perspective: "1400px" }} onPointerMove={onMove} onPointerLeave={onLeave}>
          <div ref={card} className="relative aspect-[3/4] overflow-hidden rounded-sm shadow-[0_60px_120px_-40px_rgba(60,25,15,0.6)] will-change-transform">
            <div data-visit-img className="absolute -inset-y-[10%] inset-x-0">
              <Image
                src="/images/storefront.webp"
                alt="The BR Luxe Furniture storefront: a mahogany facade with a triangle-patterned screen, a glass showroom and granite steps"
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div>
          <p className="eyebrow !text-cognac">Visit the showroom</p>
          <h2 className="display mt-4 text-[clamp(2.8rem,6.5vw,6rem)]">Come and sit on it.</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink/75">
            Photos only go so far with furniture. Walk the floor, feel the leather and lie down on a mattress before you decide.
          </p>

          <dl className="mt-10 grid gap-6 border-t border-ink/15 pt-8 text-sm sm:grid-cols-2">
            {site.address && (
              <div>
                <dt className="text-ink/55">Address</dt>
                <dd className="mt-1 text-base">{site.address}</dd>
              </div>
            )}
            {site.hours && (
              <div>
                <dt className="text-ink/55">Hours</dt>
                <dd className="mt-1 text-base">{site.hours}</dd>
              </div>
            )}
            {site.phone && (
              <div>
                <dt className="text-ink/55">Phone</dt>
                <dd className="mt-1 text-base">
                  <a href={phoneHref} className="underline-offset-4 hover:underline">
                    {site.phone}
                  </a>
                </dd>
              </div>
            )}
            <div>
              <dt className="text-ink/55">Finding us</dt>
              <dd className="mt-1 text-base">Look for the lit mahogany facade and the granite steps.</dd>
            </div>
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            <a href={site.mapsUrl} target="_blank" rel="noreferrer" className="btn btn-ink">
              Get directions
            </a>
            {waHref && (
              <a href={waHref} target="_blank" rel="noreferrer" className="btn btn-ghost !border-ink/30 !text-ink hover:!text-linen [&::before]:!bg-ink">
                Message on WhatsApp
              </a>
            )}
            {phoneHref && (
              <a href={phoneHref} className="btn btn-ghost !border-ink/30 !text-ink hover:!text-linen [&::before]:!bg-ink">
                Call the showroom
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
