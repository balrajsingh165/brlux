"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { collections } from "@/content/site";

/**
 * An index of categories. Hovering a row floats its photo beside the pointer,
 * tilted in 3D by how fast the pointer is moving.
 */
export function Collections() {
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const withImages = collections.filter((c) => c.image);

  useEffect(() => {
    const el = preview.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
    const rTo = gsap.quickTo(el, "rotationY", { duration: 0.8, ease: "power3.out" });
    const sTo = gsap.quickTo(el, "rotationX", { duration: 0.8, ease: "power3.out" });
    let lx = 0,
      ly = 0;
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      rTo(gsap.utils.clamp(-28, 28, (e.clientX - lx) * 0.9));
      sTo(gsap.utils.clamp(-18, 18, -(e.clientY - ly) * 0.6));
      lx = e.clientX;
      ly = e.clientY;
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const activeImage = active != null ? collections[active].image : undefined;

  return (
    <section id="collections" className="relative bg-linen px-6 py-28 text-ink md:px-12 md:py-40">
      <div className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <h2 className="display text-[clamp(2.8rem,7vw,6.5rem)]">The collections</h2>
        <p className="max-w-sm text-ink/70">
          Everything below is on the showroom floor today. Hover a category to see a piece from it.
        </p>
      </div>

      <ul className="border-t border-ink/15" onPointerLeave={() => setActive(null)}>
        {collections.map((c, i) => (
          <li key={c.name} className="border-b border-ink/15">
            <a
              href="#visit"
              className="group flex items-baseline justify-between gap-6 py-6 md:py-8"
              data-cursor-label={c.image ? "VIEW" : undefined}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span className="display text-[clamp(2rem,5vw,4.4rem)] transition-[transform,color] duration-700 ease-[var(--ease-out)] group-hover:translate-x-4 group-hover:text-mahogany">
                {c.name}
              </span>
              <span className="hidden text-right text-sm text-ink/60 transition-colors group-hover:text-ink md:block">{c.note}</span>
            </a>
            {/* touch screens: show the photo inline instead of the floating preview */}
            {c.image && (
              <div className="relative mb-6 aspect-[16/10] overflow-hidden rounded-sm md:hidden">
                <Image src={c.image} alt={`${c.name} at BR Luxe`} fill sizes="100vw" className="object-cover" />
              </div>
            )}
          </li>
        ))}
      </ul>

      {/* floating preview (desktop) */}
      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block"
        style={{ perspective: "900px" }}
      >
        <div
          className="relative -ml-[170px] -mt-[120px] h-[240px] w-[340px] overflow-hidden rounded-sm shadow-[0_40px_80px_-20px_rgba(40,20,10,0.55)] transition-[opacity,transform] duration-500 ease-[var(--ease-out)]"
          style={{ opacity: activeImage ? 1 : 0, transform: activeImage ? "scale(1)" : "scale(0.85)" }}
        >
          {withImages.map((c) => (
            <Image
              key={c.name}
              src={c.image!}
              alt=""
              fill
              sizes="340px"
              className="object-cover transition-[opacity,transform] duration-700 ease-[var(--ease-out)]"
              style={{ opacity: activeImage === c.image ? 1 : 0, transform: activeImage === c.image ? "scale(1)" : "scale(1.15)" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
