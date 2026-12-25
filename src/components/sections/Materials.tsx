"use client";

import { useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { materials, type Material } from "@/content/site";

/** Close-ups magnified from the real photographs. Moving the pointer pans the loupe. */
function Swatch({ m, i }: { m: Material; i: number }) {
  const box = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const zoom = useMotionValue(m.zoom);
  const spx = useSpring(px, { stiffness: 120, damping: 20 });
  const spy = useSpring(py, { stiffness: 120, damping: 20 });
  const sz = useSpring(zoom, { stiffness: 90, damping: 18 });
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(255,236,205,0.16), transparent 60%)`;

  const aspect = m.photo.w / m.photo.h;
  // image laid out in container units so the focus point sits at the centre
  const width = useMotionTemplate`calc(${sz} * 100cqw)`;
  const left = useMotionTemplate`calc(50cqw - ${m.focus[0]} * ${sz} * 100cqw + ${spx} * 1cqw)`;
  const top = useMotionTemplate`calc(50cqh - ${m.focus[1]} * ${sz} * ${100 / aspect}cqw + ${spy} * 1cqh)`;

  const onMove = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    px.set((0.5 - nx) * 18);
    py.set((0.5 - ny) * 18);
    glareX.set(nx * 100);
    glareY.set(ny * 100);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 1, delay: (i % 3) * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={i % 3 === 1 ? "md:mt-24" : ""}
    >
      <div
        ref={box}
        onPointerMove={onMove}
        onPointerEnter={() => zoom.set(m.zoom * 1.25)}
        onPointerLeave={() => {
          zoom.set(m.zoom);
          px.set(0);
          py.set(0);
        }}
        className="relative aspect-[4/5] overflow-hidden rounded-sm bg-mahogany-deep [container-type:size]"
        data-cursor-label="Look closer"
      >
        <motion.img src={m.photo.src} alt={`${m.name}, close up`} draggable={false} className="absolute max-w-none select-none" style={{ width, left, top, height: "auto" }} />
        <motion.div className="pointer-events-none absolute inset-0 mix-blend-screen" style={{ background: glare }} />
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_80px_rgba(0,0,0,0.45)]" />
      </div>
      <div className="mt-5 flex items-baseline justify-between gap-4">
        <h3 className="display text-3xl">{m.name}</h3>
        <span className="text-xs text-stone">{m.where}</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-linen/60">{m.care}</p>
    </motion.article>
  );
}

export function Materials() {
  return (
    <section id="materials" className="relative bg-mahogany-deep px-5 py-[18vh] md:px-[4vw]" aria-labelledby="materials-title">
      <div className="mb-16 grid gap-8 md:grid-cols-2 md:items-end">
        <h2 id="materials-title" className="display text-[14vw] leading-[0.9] md:text-[7vw]">
          Close enough
          <br />
          <span className="italic text-brass-soft">to touch.</span>
        </h2>
        <p className="max-w-md leading-relaxed text-linen/60 md:justify-self-end">
          Six materials you will find across the floor, magnified from our own photographs. The care notes are general guidance; the team will advise on each piece.
        </p>
      </div>
      <div className="grid gap-x-6 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {materials.map((m, i) => (
          <Swatch key={m.name} m={m} i={i} />
        ))}
      </div>
    </section>
  );
}
