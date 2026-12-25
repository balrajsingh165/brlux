"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { pieces, site, type Piece } from "@/content/site";
import { app, askConcierge, useApp } from "@/lib/store";

/** Editorial index of the pieces. Hovering a row floats its photo beside the cursor. */
export function Pieces() {
  const reduce = useReducedMotion();
  const listRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 22, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 180, damping: 22, mass: 0.6 });
  const vx = useMotionValue(0);
  const rotate = useSpring(useTransform(vx, [-60, 60], [-9, 9], { clamp: true }), { stiffness: 140, damping: 18 });

  const onMove = (e: React.PointerEvent) => {
    const box = listRef.current?.getBoundingClientRect();
    if (!box) return;
    vx.set(e.clientX - box.left - x.get());
    x.set(e.clientX - box.left);
    y.set(e.clientY - box.top);
  };

  return (
    <section id="pieces" className="relative px-5 py-[18vh] md:px-[4vw]" aria-labelledby="pieces-title">
      <div className="mb-14 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 id="pieces-title" className="display text-[14vw] leading-[0.9] md:text-[7vw]">
          The pieces
        </h2>
        <p className="max-w-sm leading-relaxed text-linen/60">
          A selection from the floor. Open any piece for a closer look, or ask the concierge about it. Studio renders are marked.
        </p>
      </div>

      <div ref={listRef} className="relative" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        {/* header row */}
        <div className="hidden grid-cols-[4rem_1fr_12rem_16rem_3rem] border-b border-linen/15 pb-3 text-xs text-stone md:grid">
          <span>No.</span>
          <span>Piece</span>
          <span>Category</span>
          <span>Materials</span>
          <span />
        </div>
        <ul>
          {pieces.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                onPointerEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onClick={() => app.set({ piece: p.id })}
                data-cursor-label="View"
                className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-x-4 border-b border-linen/15 py-6 text-left transition-colors duration-500 hover:border-linen/40 md:grid-cols-[4rem_1fr_12rem_16rem_3rem] md:py-8"
              >
                <span className="text-sm text-stone">{String(i + 1).padStart(2, "0")}</span>
                <span className="display text-3xl transition-transform duration-700 ease-[var(--ease-out)] group-hover:translate-x-3 md:text-5xl">
                  {p.name}
                  {p.photo.render && <span className="ml-3 align-middle font-sans text-[10px] tracking-wide text-stone">Render</span>}
                </span>
                <span className="hidden text-sm text-linen/60 md:block">{p.category}</span>
                <span className="hidden text-sm text-linen/60 md:block">{p.materials}</span>
                <ArrowUpRight className="justify-self-end text-linen/40 transition-all duration-500 group-hover:rotate-45 group-hover:text-brass" size={22} />
              </button>
            </li>
          ))}
        </ul>

        {/* floating preview (desktop pointers only) */}
        {!reduce && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-10 hidden h-[300px] w-[240px] [@media(pointer:fine)]:block"
            style={{ x: sx, y: sy, rotate, translateX: "-50%", translateY: "-50%" }}
          >
            <AnimatePresence>
              {hover != null && (
                <motion.div
                  key={pieces[hover].id}
                  className="absolute inset-0 overflow-hidden rounded-sm shadow-[0_30px_60px_-20px_rgba(0,0,0,0.8)]"
                  initial={{ clipPath: "inset(100% 0 0 0)", scale: 0.9 }}
                  animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
                  exit={{ clipPath: "inset(0 0 100% 0)", transition: { duration: 0.35 } }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.div className="absolute inset-0" initial={{ scale: 1.3 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}>
                    <Image src={pieces[hover].photo.src} alt="" fill sizes="240px" className="object-cover" />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      <PieceDetail />
    </section>
  );
}

/** Full-screen detail view for the open piece. */
function PieceDetail() {
  const id = useApp((s) => s.piece);
  const piece = pieces.find((p) => p.id === id) ?? null;

  useEffect(() => {
    if (!piece) return;
    window.__lenis?.stop();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && app.set({ piece: null });
    window.addEventListener("keydown", onKey);
    return () => {
      window.__lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [piece]);

  return <AnimatePresence>{piece && <DetailView key={piece.id} piece={piece} />}</AnimatePresence>;
}

function DetailView({ piece }: { piece: Piece }) {
  const close = () => app.set({ piece: null });
  const idx = pieces.indexOf(piece);
  const next = pieces[(idx + 1) % pieces.length];
  const whatsapp = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hello BR Luxe, I'd like to know more about the ${piece.name}.`)}` : null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={piece.name}
      className="fixed inset-0 z-[110] flex flex-col bg-espresso md:flex-row"
      initial={{ clipPath: "inset(100% 0 0 0)" }}
      animate={{ clipPath: "inset(0% 0 0 0)" }}
      exit={{ clipPath: "inset(0 0 100% 0)" }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      data-lenis-prevent
    >
      <div className="relative h-[52svh] overflow-hidden md:h-full md:w-[62%]">
        <motion.div className="absolute inset-0" initial={{ scale: 1.25 }} animate={{ scale: 1.04 }} transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}>
          <Image src={piece.photo.src} alt={piece.name} fill priority sizes="62vw" className="object-cover" />
        </motion.div>
        {piece.photo.render && <span className="absolute bottom-4 left-4 rounded-full bg-espresso/70 px-3 py-1 text-xs text-linen/80 backdrop-blur">Studio render</span>}
      </div>
      <motion.div
        className="flex flex-1 flex-col overflow-y-auto px-6 py-8 md:px-12 md:py-14"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm text-stone">
            {String(idx + 1).padStart(2, "0")} / {String(pieces.length).padStart(2, "0")} · {piece.category}
          </span>
          <button onClick={close} aria-label="Close" className="grid size-11 place-items-center rounded-full border border-linen/20 transition-colors hover:border-brass hover:text-brass">
            <X size={18} />
          </button>
        </div>
        <h3 className="display mt-10 text-5xl leading-[0.95] md:text-6xl">{piece.name}</h3>
        <p className="mt-6 max-w-md leading-relaxed text-linen/75">{piece.note}</p>
        <dl className="mt-10 border-t border-linen/15 text-sm">
          <div className="flex justify-between gap-6 border-b border-linen/15 py-4">
            <dt className="text-stone">Materials</dt>
            <dd className="text-right">{piece.materials}</dd>
          </div>
          <div className="flex justify-between gap-6 border-b border-linen/15 py-4">
            <dt className="text-stone">Where to see it</dt>
            <dd className="text-right">On the showroom floor</dd>
          </div>
          <div className="flex justify-between gap-6 border-b border-linen/15 py-4">
            <dt className="text-stone">Price and finishes</dt>
            <dd className="text-right">Ask the team</dd>
          </div>
        </dl>
        <div className="mt-10 flex flex-wrap gap-3">
          <button
            onClick={() => {
              close();
              askConcierge(`Tell me about the ${piece.name}. What should I know about its materials and care?`);
            }}
            className="btn btn-brass"
          >
            Ask the concierge
          </button>
          {whatsapp ? (
            <a href={whatsapp} target="_blank" rel="noreferrer" className="btn btn-ghost">
              Ask on WhatsApp
            </a>
          ) : (
            <a href="#visit" onClick={close} className="btn btn-ghost">
              Plan a visit
            </a>
          )}
        </div>
        <button onClick={() => app.set({ piece: next.id })} className="group mt-auto flex items-center justify-between border-t border-linen/15 pt-6 text-left">
          <span>
            <span className="block text-xs text-stone">Next piece</span>
            <span className="display text-2xl transition-colors group-hover:text-brass-soft">{next.name}</span>
          </span>
          <ArrowUpRight className="transition-transform duration-500 group-hover:rotate-45" />
        </button>
      </motion.div>
    </motion.div>
  );
}
