"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { finishes, site, woods } from "@/content/site";
import { useInView, useLowPower, useMountWhenNear } from "@/lib/hooks";

const SofaScene = dynamic(() => import("@/components/three/atelier/SofaScene"), { ssr: false });

export function Atelier() {
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage);
  const mount = useMountWhenNear(stage);
  const low = useLowPower();
  const [finish, setFinish] = useState(finishes[1]);
  const [wood, setWood] = useState(woods[0]);

  const message = `Hello BR Luxe, I'd like to see a sofa in ${finish.name.toLowerCase()} with ${wood.name.toLowerCase()} trim.`;
  const askHref = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}` : "#visit";

  return (
    <section id="atelier" className="relative overflow-hidden bg-mahogany-deep px-6 py-28 md:px-12 md:py-36">
      {/* warm pool of light behind the sofa */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 rounded-[50%] opacity-60 blur-3xl"
        style={{ background: "radial-gradient(closest-side, rgba(194,154,91,0.35), transparent)" }}
      />

      <div className="relative grid gap-10 lg:grid-cols-[1fr_minmax(0,22rem)] lg:items-center">
        <div>
          <p className="eyebrow">The atelier</p>
          <h2 className="display mt-4 max-w-[14ch] text-[clamp(2.6rem,6vw,5.4rem)]">Try a finish before you order it</h2>

          <div
            ref={stage}
            className="relative mt-6 aspect-[4/3] w-full md:aspect-[16/9]"
            data-cursor-label={low ? undefined : "DRAG"}
            role="img"
            aria-label={`3D sofa in ${finish.name} with ${wood.name} trim`}
          >
            {mount && <SofaScene finish={finish} wood={wood} active={inView} interactive={!low} />}
          </div>
        </div>

        <div className="relative flex flex-col gap-10">
          <fieldset>
            <legend className="mb-4 text-sm text-stone">Upholstery</legend>
            <div className="flex flex-col gap-1">
              {finishes.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFinish(f)}
                  aria-pressed={finish.id === f.id}
                  className="group flex items-center gap-4 rounded-full py-2 pr-4 text-left transition-colors"
                >
                  <span
                    className={`h-9 w-9 shrink-0 rounded-full ring-1 ring-linen/20 ring-offset-2 ring-offset-mahogany-deep transition-[box-shadow,transform] duration-500 ${
                      finish.id === f.id ? "scale-110 ring-brass" : "group-hover:scale-105"
                    }`}
                    style={{
                      background:
                        f.kind === "boucle"
                          ? `radial-gradient(circle at 30% 30%, #fff8, transparent 60%), repeating-radial-gradient(circle at 50% 50%, ${f.color} 0 2px, #0001 2px 3px)`
                          : f.kind === "velvet"
                            ? `radial-gradient(circle at 30% 25%, #fff4, transparent 55%), ${f.color}`
                            : `radial-gradient(circle at 35% 30%, #fff6, transparent 40%), ${f.color}`,
                    }}
                  />
                  <span className={`transition-colors ${finish.id === f.id ? "text-linen" : "text-linen/60 group-hover:text-linen"}`}>{f.name}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-4 text-sm text-stone">Trim</legend>
            <div className="flex flex-wrap gap-2">
              {woods.map((w) => (
                <button
                  key={w.id}
                  onClick={() => setWood(w)}
                  aria-pressed={wood.id === w.id}
                  className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${
                    wood.id === w.id ? "border-brass text-linen" : "border-linen/20 text-linen/60 hover:text-linen"
                  }`}
                >
                  <span className="h-3 w-3 rounded-full" style={{ background: w.color }} />
                  {w.name}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <p className="text-sm text-linen/70">
              Most of our sofas come in several leathers and fabrics. Ask us which ones are in stock for the piece you like.
            </p>
            <a href={askHref} target={site.whatsapp ? "_blank" : undefined} rel="noreferrer" className="btn btn-brass mt-6">
              Ask about this finish
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
