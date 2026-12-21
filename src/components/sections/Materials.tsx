"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { materials } from "@/content/site";
import { useInView, useMountWhenNear } from "@/lib/hooks";

const MaterialsScene = dynamic(() => import("@/components/three/materials/MaterialsScene"), { ssr: false });

export function Materials() {
  const root = useRef<HTMLElement>(null);
  const slots = useRef<(HTMLElement | null)[]>([]);
  const inView = useInView(root);
  const mount = useMountWhenNear(root);

  return (
    <section ref={root} className="relative bg-espresso px-6 py-28 md:px-12 md:py-40">
      <div className="pointer-events-none absolute inset-0 z-10" aria-hidden="true">
        {mount && <MaterialsScene slots={slots} active={inView} eventSource={root} />}
      </div>

      <div className="relative mb-16 grid gap-6 md:grid-cols-2 md:items-end">
        <h2 className="display text-[clamp(2.6rem,6vw,5.4rem)]">What the pieces are made of</h2>
        <p className="max-w-md text-linen/70 md:justify-self-end">
          The same four materials come up again and again on our floor. Here they are on their own, so you know what to look for.
        </p>
      </div>

      <ul className="relative grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-4">
        {materials.map((m, i) => (
          <li key={m.name} className="flex flex-col">
            <div
              ref={(el) => {
                slots.current[i] = el;
              }}
              className="aspect-square w-full rounded-full"
              style={{ background: "radial-gradient(closest-side, rgba(194,154,91,0.12), transparent)" }}
            />
            <p className="display mt-6 text-2xl md:text-3xl">{m.name}</p>
            <p className="mt-2 max-w-[28ch] text-sm leading-relaxed text-linen/65">{m.note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
