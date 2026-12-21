"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { collections } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/** Category names drift sideways; scrolling speeds them up and leans them in the scroll direction. */
function VelocityMarquee() {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0;
    let boost = 0;
    let dir = 1;
    const skewTo = gsap.quickTo(el, "skewX", { duration: 0.6, ease: "power3.out" });
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        dir = self.direction;
        boost = Math.min(Math.abs(v) / 120, 14);
        skewTo(gsap.utils.clamp(-10, 10, v / -260));
      },
    });
    const tick = (_t: number, dt: number) => {
      boost *= 0.94;
      if (Math.abs(boost) < 0.05) skewTo(0);
      x -= (0.04 + boost * 0.02) * dt * dir;
      const half = el.scrollWidth / 2;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      gsap.set(el, { x });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  }, []);

  const names = collections.map((c) => c.name);
  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center" aria-hidden={key === "b"}>
      {names.map((n) => (
        <span key={n} className="flex items-center">
          <span className="display px-6 text-[clamp(3.5rem,9vw,8.5rem)] italic text-transparent [-webkit-text-stroke:1px_rgba(42,28,23,0.45)]">{n}</span>
          <span className="h-3 w-3 rotate-45 bg-cognac/60" />
        </span>
      ))}
    </div>
  );

  return (
    <div className="-mx-6 overflow-hidden py-6 md:-mx-12" aria-hidden="true">
      <div ref={track} className="flex w-max will-change-transform">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}

/**
 * An index of categories. Hovering a row wipes it in mahogany and floats its photo beside
 * the pointer, tilted in 3D by how fast the pointer is moving.
 */
export function Collections() {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const withImages = collections.filter((c) => c.image);

  useGSAP(
    () => {
      const split = SplitText.create("[data-col-title]", { type: "chars,words" });
      gsap.set("[data-col-title]", { perspective: 700 });
      gsap.from(split.chars, {
        rotateX: -95,
        yPercent: 60,
        opacity: 0,
        transformOrigin: "50% 100% -20px",
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.035,
        scrollTrigger: { trigger: "[data-col-title]", start: "top 85%" },
      });
      gsap.from("[data-col-intro]", { y: 24, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: "[data-col-title]", start: "top 80%" } });

      // rows: the rule draws, then the name rises out of its mask
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: "top 92%" } });
        tl.from(row.querySelector("[data-rule]"), { scaleX: 0, duration: 1.2, ease: "expo.out" })
          .from(row.querySelector("[data-name]"), { yPercent: 110, duration: 1, ease: "expo.out" }, 0.1)
          .from(row.querySelector("[data-note]"), { opacity: 0, x: 20, duration: 0.8, ease: "power3.out" }, 0.3);
      });
      return () => split.revert();
    },
    { scope: root },
  );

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
      xTo(e.clientX + 40);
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
    <section ref={root} id="collections" className="relative overflow-hidden bg-linen px-6 pt-28 pb-32 text-ink md:px-12 md:pt-40 md:pb-44">
      <div className="mb-6 grid gap-6 md:grid-cols-[1fr_minmax(0,22rem)] md:items-end">
        <h2 data-col-title className="display text-[clamp(3rem,8vw,7.5rem)]">
          The collections
        </h2>
        <p data-col-intro className="text-ink/70">
          Everything below is on the showroom floor today. Hover a category to see a piece from it.
        </p>
      </div>

      <VelocityMarquee />

      <ul className="mt-10" onPointerLeave={() => setActive(null)}>
        {collections.map((c, i) => (
          <li key={c.name} data-row className="relative">
            <span data-rule className="absolute inset-x-0 top-0 h-px origin-left bg-ink/20" />
            <a
              href="#visit"
              className="group relative flex items-center justify-between gap-6 overflow-hidden py-5 md:py-7"
              data-cursor-label={c.image ? "VIEW" : undefined}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            >
              {/* mahogany wipe */}
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-mahogany transition-transform duration-[650ms] ease-[var(--ease-out)] group-hover:scale-y-100 group-focus-visible:scale-y-100" />
              <span className="relative block transition-[transform,color] duration-700 ease-[var(--ease-out)] group-hover:translate-x-6 group-hover:text-linen group-focus-visible:text-linen md:group-hover:translate-x-10">
                <span className="block overflow-hidden">
                  <span data-name className="display block text-[clamp(2.1rem,5vw,4.6rem)]">
                    {c.name}
                  </span>
                </span>
              </span>
              <span className="relative hidden pr-4 text-right text-sm text-ink/60 transition-[color,transform] duration-700 ease-[var(--ease-out)] group-hover:-translate-x-4 group-hover:text-linen/80 md:block">
                <span data-note className="block">
                  {c.note}
                </span>
              </span>
            </a>
            {/* touch screens: show the photo inline instead of the floating preview */}
            {c.image && (
              <div className="relative mb-6 aspect-[16/10] overflow-hidden rounded-sm md:hidden">
                <Image src={c.image} alt={`${c.name} at BR Luxe`} fill sizes="100vw" className="object-cover" />
              </div>
            )}
          </li>
        ))}
        <li aria-hidden="true" className="h-px bg-ink/20" />
      </ul>

      {/* floating preview (desktop) */}
      <div ref={preview} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-40 hidden md:block" style={{ perspective: "900px" }}>
        <div
          className="relative -mt-[130px] h-[260px] w-[360px] overflow-hidden rounded-sm shadow-[0_40px_80px_-20px_rgba(40,20,10,0.55)] transition-[opacity,transform] duration-500 ease-[var(--ease-out)]"
          style={{ opacity: activeImage ? 1 : 0, transform: activeImage ? "scale(1)" : "scale(0.85)" }}
        >
          {withImages.map((c) => {
            const on = activeImage === c.image;
            return (
              <div
                key={c.name}
                className="absolute inset-0 transition-[clip-path] duration-700 ease-[var(--ease-out)]"
                style={{ clipPath: on ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)", zIndex: on ? 2 : 1 }}
              >
                <Image
                  src={c.image!}
                  alt=""
                  fill
                  sizes="360px"
                  className="object-cover transition-transform duration-1000 ease-[var(--ease-out)]"
                  style={{ transform: on ? "scale(1)" : "scale(1.2)" }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
