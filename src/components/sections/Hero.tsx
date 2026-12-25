"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { site } from "@/content/site";
import { heroState, useApp } from "@/lib/store";
import { useInView, useLowPower } from "@/lib/hooks";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ShowroomScene = dynamic(() => import("@/components/three/hero/ShowroomScene"), { ssr: false });

/** Split a line into masked words so each can rise into place. */
function Words({ text }: { text: string }) {
  return text.split(" ").map((w, i) => (
    <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <span data-word className="inline-block will-change-transform">
        {w}
        {"\u00a0"}
      </span>
    </span>
  ));
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const OPEN_END = 0.32; // share of the hero scroll spent opening the window

/**
 * A small arched window sits between the tagline. Scrolling grows it to the whole screen and pushes
 * the two lines out of the way; inside, the camera keeps moving through a furnished 3D room.
 */
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const left = useRef<HTMLParagraphElement>(null);
  const right = useRef<HTMLParagraphElement>(null);
  const intro = useRef({ k: 0 });
  const active = useInView(root, "0px");
  const lowPower = useLowPower();
  const introDone = useApp((s) => s.introDone);

  /** Lay out the window and the tagline for scroll progress p. */
  const apply = useCallback((p: number) => {
    const el = stage.current;
    if (!el || !win.current || !frame.current || !left.current || !right.current) return;
    const vw = el.clientWidth;
    const vh = el.clientHeight;
    const portrait = vw < vh;
    const w0 = portrait ? vw * 0.58 : Math.max(240, vw * 0.2);
    const h0 = portrait ? Math.min(vh * 0.4, w0 * 1.45) : Math.min(vh * 0.5, w0 * 1.4);
    const e = easeInOut(Math.min(1, p / OPEN_END));
    const k = intro.current.k;

    const w = w0 + (vw - w0) * e;
    const h = h0 + (vh - h0) * e;
    const x = (vw - w) / 2;
    const y = (vh - h) / 2;
    const r = (w0 / 2) * (1 - e);
    // the intro raises the window from its sill
    const top = y + h * (1 - k);
    win.current.style.clipPath = `inset(${top}px ${x}px ${y}px ${x}px round ${r}px ${r}px 2px 2px)`;

    frame.current.style.cssText = `top:${y - 10}px;left:${x - 10}px;width:${w + 20}px;height:${h + 20}px;border-radius:${r + 10}px ${r + 10}px 4px 4px;opacity:${(1 - e) * k}`;

    // the lines are pushed by the growing window
    const push0 = portrait ? (vh - h0) / 2 : (vw - w0) / 2;
    const push = portrait ? y : x;
    const d = push0 - push;
    left.current.style.transform = portrait ? `translate3d(0,${-d}px,0)` : `translate3d(${-d}px,0,0)`;
    right.current.style.transform = portrait ? `translate3d(0,${d}px,0)` : `translate3d(${d}px,0,0)`;
  }, []);

  useEffect(() => {
    apply(heroState.p);
    const onResize = () => apply(heroState.p);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [apply]);

  // scroll → window, camera and chapter lines
  useGSAP(
    () => {
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          heroState.p = self.progress;
          heroState.vel = gsap.utils.clamp(-1, 1, self.getVelocity() / 4000);
          apply(self.progress);
        },
        onLeave: () => (heroState.vel = 0),
      });

      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true } });
      tl.to("[data-h='foot']", { y: 30, autoAlpha: 0, ease: "none", duration: 0.1 }, 0)
        .fromTo("[data-h='ch1']", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, ease: "none", duration: 0.08 }, 0.4)
        .to("[data-h='ch1']", { autoAlpha: 0, y: -30, ease: "none", duration: 0.08 }, 0.56)
        .fromTo("[data-h='ch2']", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, ease: "none", duration: 0.1 }, 0.7)
        .to("[data-h='ch2']", { autoAlpha: 0, ease: "none", duration: 0.06 }, 0.95)
        .to({}, { duration: 0.01 }, 1);

      return () => st.kill();
    },
    { scope: root },
  );

  // entrance after the preloader
  useGSAP(
    () => {
      if (!introDone) return;
      gsap.to(intro.current, { k: 1, duration: 1.6, ease: "expo.inOut", delay: 0.15, onUpdate: () => apply(heroState.p) });
      gsap.fromTo("[data-h='left'] [data-word], [data-h='right'] [data-word]", { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: "expo.out", stagger: 0.06, delay: 0.7 });
      gsap.fromTo("[data-h='foot'] > *", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "power3.out", stagger: 0.08, delay: 1.4 });
    },
    { scope: root, dependencies: [introDone] },
  );

  return (
    <section ref={root} id="top" className="relative h-[420vh]" aria-label="Inside the BR Luxe showroom">
      <h1 className="sr-only">
        {site.name}: {site.tagline}
      </h1>
      <div ref={stage} className="sticky top-0 h-svh w-full overflow-hidden">
        {/* the tagline either side of the window */}
        <div className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-between py-[8svh] md:flex-row md:justify-center md:gap-[23vw] md:py-0">
          <p ref={left} data-h="left" className="display text-center text-[12vw] leading-[0.92] will-change-transform md:w-[34vw] md:text-right md:text-[5.6vw]">
            <Words text="Imported elegance," />
          </p>
          <p ref={right} data-h="right" className="display text-center text-[12vw] italic leading-[0.92] text-brass-soft will-change-transform md:w-[34vw] md:text-left md:text-[5.6vw]">
            <Words text="timeless comfort." />
          </p>
        </div>

        {/* brass hairline around the window before it opens */}
        <div ref={frame} className="pointer-events-none absolute z-10 border border-brass/45" style={{ opacity: 0 }} />

        {/* the room, clipped to the window */}
        <div ref={win} className="absolute inset-0 z-10" style={{ clipPath: "inset(50% 50% 50% 50%)" }}>
          <ShowroomScene active={active} lowPower={lowPower} />
        </div>

        {/* chapter lines over the room */}
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-6">
          <p data-h="ch1" className="invisible display text-center text-[11vw] leading-none text-linen drop-shadow-[0_4px_40px_rgba(0,0,0,0.5)] md:text-[6.4vw]">
            Set the way it lives.
          </p>
        </div>
        <div data-h="ch2" className="invisible absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent px-5 pb-12 pt-40 md:px-[4vw] md:pb-16">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <h2 className="display max-w-[12ch] text-[12vw] leading-[0.92] md:text-[6vw]">Rooms you can sit in.</h2>
            <div className="max-w-sm">
              <p className="text-base leading-relaxed text-linen/80">
                Sofas, beds and dining laid out as real rooms across two floors. Touch the leather and sit on every piece before you choose.
              </p>
              <a href="#rooms" className="pointer-events-auto btn btn-brass mt-6">
                Walk the rooms
              </a>
            </div>
          </div>
        </div>

        {/* footer row of the first screen */}
        <div data-h="foot" className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between px-5 pb-6 text-sm text-linen/60 md:px-[4vw] md:pb-8">
          <p className="invisible hidden max-w-[30ch] md:block">Illustrative 3D room. Every piece on our floor is real.</p>
          <p className="invisible hidden items-center gap-3 md:flex">
            <span className="relative block h-10 w-px overflow-hidden bg-linen/15">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_var(--ease-in-out)_infinite] bg-brass" />
            </span>
            Scroll to step inside
          </p>
        </div>
      </div>
    </section>
  );
}
