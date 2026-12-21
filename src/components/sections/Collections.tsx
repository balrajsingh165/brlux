"use client";

import Image from "next/image";
import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { collections, type Collection } from "@/content/site";

/* Springs tuned to feel like a heavy print being handled, not a UI tween. */
const TILT_SPRING = { stiffness: 140, damping: 18, mass: 0.9 };
const SETTLE_SPRING = { stiffness: 90, damping: 24, mass: 1.2 };

const withPhoto = collections.filter((c) => c.image);
const withoutPhoto = collections.filter((c) => !c.image);

/**
 * A photo card that leans toward the pointer with spring inertia, with a light sheen
 * that slides across the surface and the photo drifting a little inside its frame.
 */
function TiltCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rx = useSpring(useTransform(py, [0, 1], [5, -5]), TILT_SPRING);
  const ry = useSpring(useTransform(px, [0, 1], [-7, 7]), TILT_SPRING);
  const gx = useSpring(useTransform(px, [0, 1], [0, 100]), TILT_SPRING);
  const gy = useSpring(useTransform(py, [0, 1], [0, 100]), TILT_SPRING);
  const glareOpacity = useSpring(0, SETTLE_SPRING);
  const glare = useMotionTemplate`radial-gradient(60% 70% at ${gx}% ${gy}%, rgba(255,244,226,0.28), rgba(255,244,226,0) 70%)`;

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
    glareOpacity.set(1);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
    glareOpacity.set(0);
  };

  return (
    <div className="h-full [perspective:1600px]" onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className={`relative h-full ${className}`}>
        {children}
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 mix-blend-soft-light" style={{ background: glare, opacity: glareOpacity }} />
      </motion.div>
    </div>
  );
}

/**
 * One card in the stack. While later cards slide over it, it sinks back:
 * smaller, a touch darker and tipped away, the way a print settles into a pile.
 */
function DeckCard({ c, i, total, progress }: { c: Collection; i: number; total: number; progress: MotionValue<number> }) {
  const reduced = useReducedMotion();
  const card = useRef<HTMLDivElement>(null);

  // this card's own entrance: the photo starts zoomed and settles as the card arrives
  const { scrollYProgress: enter } = useScroll({ target: card, offset: ["start end", "start start"] });
  const imgScale = useSpring(useTransform(enter, [0, 1], [1.25, 1]), SETTLE_SPRING);

  // how far the stack has moved past this card
  const start = i / total;
  const sink = useTransform(progress, [start, 1], [0, 1], { clamp: true });
  const scale = useSpring(useTransform(sink, [0, 1], [1, 1 - (total - i) * 0.045]), SETTLE_SPRING);
  const tip = useSpring(useTransform(sink, [0, 1], [0, 6]), SETTLE_SPRING);
  const shade = useTransform(sink, [0, 1], [0, 0.55]);

  return (
    <div ref={card} className="sticky top-0 flex h-svh items-center justify-center px-4 md:px-12" style={{ paddingTop: `calc(9vh + ${i * 14}px)` }}>
      <motion.div
        style={reduced ? undefined : { scale, rotateX: tip, transformOrigin: "50% 0%" }}
        className="relative h-[74svh] w-full max-w-6xl [perspective:1600px]"
      >
        <TiltCard className="overflow-hidden rounded-[3px] bg-mahogany-deep shadow-[0_50px_100px_-30px_rgba(40,18,10,0.65)]">
          <a href="#gallery" className="absolute inset-0 z-30" aria-label={`${c.name}: ${c.note}`} data-cursor-label="VIEW" />
          <motion.div className="absolute inset-0" style={reduced ? undefined : { scale: imgScale }}>
            <Image src={c.image!} alt={`${c.name} at BR Luxe`} fill sizes="(min-width: 1280px) 1152px, 100vw" className="object-cover" priority={i === 0} />
          </motion.div>
          {/* text scrim + copy */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-3 p-6 md:flex-row md:items-end md:justify-between md:p-10" style={{ transform: "translateZ(40px)" }}>
            <div>
              <h3 className="display text-[clamp(2.6rem,6.5vw,6rem)] text-linen">{c.name}</h3>
              <p className="mt-2 max-w-sm text-linen/80">{c.note}</p>
            </div>
            <span className="text-sm text-linen/70">On the floor now</span>
          </div>
          {/* settles into the pile: darken */}
          <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 bg-espresso" style={{ opacity: reduced ? 0 : shade }} />
        </TiltCard>
      </motion.div>
    </div>
  );
}

export function Collections() {
  const deck = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: deck, offset: ["start start", "end end"] });

  return (
    <section id="collections" className="relative bg-linen text-ink">
      <div className="px-6 pt-28 md:px-12 md:pt-40">
        <div className="grid gap-6 md:grid-cols-[1fr_minmax(0,22rem)] md:items-end">
          <motion.h2
            className="display text-[clamp(3rem,8vw,7.5rem)]"
            initial={{ opacity: 0, y: 60, filter: "blur(8px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ type: "spring", stiffness: 60, damping: 20, mass: 1.1 }}
          >
            The collections
          </motion.h2>
          <motion.p
            className="text-ink/70"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ type: "spring", stiffness: 60, damping: 20, delay: 0.15 }}
          >
            Everything here is on the showroom floor today. Scroll through the stack, or point at a photo to look closer.
          </motion.p>
        </div>
      </div>

      {/* the deck: one sticky card per category */}
      <div ref={deck} className="relative" style={{ height: `${withPhoto.length * 100}svh` }}>
        {withPhoto.map((c, i) => (
          <DeckCard key={c.name} c={c} i={i} total={withPhoto.length} progress={scrollYProgress} />
        ))}
      </div>

      {/* categories without photos yet */}
      {withoutPhoto.length > 0 && (
        <div className="px-4 pb-28 pt-10 md:px-12 md:pb-40">
          <motion.div
            className="mx-auto grid max-w-6xl gap-px overflow-hidden rounded-[3px] bg-ink/15 md:grid-cols-[1.2fr_repeat(2,1fr)]"
            initial={{ opacity: 0, y: 80, rotateX: 8 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ type: "spring", stiffness: 55, damping: 18, mass: 1.2 }}
            style={{ transformPerspective: 1400 }}
          >
            <div className="bg-mahogany p-8 text-linen md:p-10">
              <p className="display text-3xl md:text-4xl">Also on the floor</p>
              <p className="mt-3 text-linen/70">Best judged in person, so we keep them for your visit.</p>
            </div>
            {withoutPhoto.map((c) => (
              <a key={c.name} href="#visit" className="group bg-linen p-8 transition-colors duration-500 hover:bg-[#e4dbcd] md:p-10">
                <p className="display text-3xl transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-2 md:text-4xl">{c.name}</p>
                <p className="mt-3 text-sm text-ink/65">{c.note}</p>
              </a>
            ))}
          </motion.div>
        </div>
      )}
    </section>
  );
}
