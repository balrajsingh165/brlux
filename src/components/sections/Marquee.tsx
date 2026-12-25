"use client";

import { useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { categories } from "@/content/site";

function wrap(min: number, max: number, v: number) {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
}

/** The signboard's categories, running past. Scrolling speeds it up and can reverse it. */
export function Marquee() {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const dir = useRef(1);
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    base.set(base.get() - dir.current * 2.2 * (delta / 1000) * (1 + Math.abs(f)));
  });

  const row = [...categories, ...categories];
  return (
    <section aria-label="What the showroom sells" className="overflow-hidden border-y border-linen/10 py-10 md:py-14">
      <motion.div className="flex w-max whitespace-nowrap" style={{ x }}>
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {row.map((c, i) => (
              <span key={i} className="flex items-center">
                <span className={`display px-8 text-[11vw] leading-none md:text-[7vw] ${i % 2 ? "text-transparent [-webkit-text-stroke:1px_var(--linen-dim)]" : "text-linen"}`}>{c}</span>
                <span className="size-3 rotate-45 bg-brass md:size-4" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </section>
  );
}
