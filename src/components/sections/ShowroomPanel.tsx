"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { showroomPieces, site } from "@/content/site";
import { app, useApp } from "@/lib/store";

/** The card that describes whichever showroom piece is hovered, plus a picker for keyboard and touch. */
export function ShowroomPanel() {
  const root = useRef<HTMLDivElement>(null);
  const pieceId = useApp((s) => s.piece);
  const piece = showroomPieces.find((p) => p.id === pieceId) ?? null;

  useGSAP(
    () => {
      if (!piece) return;
      gsap.fromTo("[data-card-img]", { clipPath: "inset(100% 0 0 0)", scale: 1.15 }, { clipPath: "inset(0% 0 0 0)", scale: 1, duration: 0.9, ease: "expo.out" });
      gsap.fromTo("[data-card-text] > *", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, ease: "power3.out", stagger: 0.06, delay: 0.1 });
    },
    { scope: root, dependencies: [pieceId] },
  );

  const ask = piece
    ? site.whatsapp
      ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hello BR Luxe, I'd like to know more about the ${piece.name}.`)}`
      : "#visit"
    : "#visit";

  return (
    <div ref={root} data-hero="browse" className="invisible absolute inset-x-0 bottom-0 flex flex-col gap-4 px-4 pb-6 md:px-12 md:pb-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        {/* card */}
        <div className="w-full max-w-md overflow-hidden rounded-sm bg-espresso/80 backdrop-blur-md ring-1 ring-linen/10">
          {piece ? (
            <div className="flex gap-4 p-3 md:p-4">
              <div data-card-img className="relative aspect-[4/3] w-32 shrink-0 overflow-hidden rounded-sm md:w-40">
                <Image src={piece.image} alt={piece.name} fill sizes="160px" className="object-cover" />
              </div>
              <div data-card-text className="flex min-w-0 flex-col">
                <p className="text-xs text-brass">{piece.note}</p>
                <p className="display mt-1 text-2xl leading-tight md:text-[1.7rem]">{piece.name}</p>
                <p className="mt-2 hidden text-sm leading-snug text-linen/70 md:block">{piece.details}</p>
                <a href={ask} target={site.whatsapp ? "_blank" : undefined} rel="noreferrer" className="mt-auto pt-3 text-sm text-brass-soft underline-offset-4 hover:underline">
                  Ask about this piece
                </a>
              </div>
            </div>
          ) : (
            <p className="p-4 text-sm text-linen/80">Point at a brass dot, or pick a piece below, to see what it is.</p>
          )}
        </div>

        <p className="hidden max-w-[18ch] text-right text-sm text-linen/60 md:block">Keep scrolling to walk along the floor.</p>
      </div>

      {/* picker */}
      <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Pieces on the showroom floor">
        {showroomPieces.map((p) => (
          <button
            key={p.id}
            onClick={() => app.set({ piece: p.id })}
            onPointerEnter={() => app.set({ piece: p.id })}
            aria-pressed={pieceId === p.id}
            className={`min-h-10 shrink-0 rounded-full border px-4 text-sm backdrop-blur-sm transition-colors duration-300 ${
              pieceId === p.id ? "border-brass bg-brass text-espresso" : "border-linen/25 bg-espresso/40 text-linen/80 hover:border-linen/60 hover:text-linen"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>
    </div>
  );
}
