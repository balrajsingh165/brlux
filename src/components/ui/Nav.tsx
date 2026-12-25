"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { photos, site } from "@/content/site";
import { app, useApp } from "@/lib/store";

const links = [
  { href: "#rooms", label: "Rooms", photo: photos.floor },
  { href: "#pieces", label: "Pieces", photo: photos.rosso },
  { href: "#materials", label: "Materials", photo: photos.sculpted },
  { href: "#visit", label: "Visit", photo: photos.storefront },
];

const EASE = [0.76, 0, 0.24, 1] as const;

export function Nav() {
  const introDone = useApp((s) => s.introDone);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(0);

  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 200);
      setSolid(y > 40);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!app.get().introDone) return;
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={introDone ? { y: hidden && !open ? -100 : 0, opacity: 1 } : {}}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: introDone && !solid ? 1.4 : 0 }}
        className="fixed inset-x-0 top-0 z-[115]"
      >
        <div className={`pointer-events-none absolute inset-0 -bottom-10 bg-gradient-to-b from-espresso/80 to-transparent transition-opacity duration-700 ${solid && !open ? "opacity-100" : "opacity-0"}`} />
        <nav className="relative flex items-center justify-between px-5 py-5 md:px-[4vw] md:py-6" aria-label="Main">
          <a href="#top" onClick={() => setOpen(false)} className="flex items-baseline gap-3" aria-label={`${site.name}, back to top`}>
            <span className="display text-[1.65rem] leading-none">BR Luxe</span>
            <span className="hidden text-xs text-stone lg:inline">Furniture</span>
          </a>
          <ul className="hidden items-center gap-9 text-sm md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="group relative py-2 text-linen/80 transition-colors hover:text-linen">
                  {l.label}
                  <span className="absolute inset-x-0 bottom-0 h-px origin-right scale-x-0 bg-brass transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <span className="hidden md:block">
              <a href="#visit" className="btn btn-ghost min-h-10 px-5 text-sm">
                Plan a visit
              </a>
            </span>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative grid size-11 place-items-center rounded-full border border-linen/25 transition-colors hover:border-brass"
            >
              <span className={`absolute h-px w-4 bg-current transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span className={`absolute h-px w-4 bg-current transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            className="fixed inset-0 z-[112] grid bg-mahogany-deep md:grid-cols-[1fr_0.8fr]"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <div className="flex flex-col justify-end px-5 pb-12 pt-28 md:px-[4vw] md:pb-16">
              <ul>
                {links.map((l, i) => (
                  <li key={l.href} className="overflow-hidden">
                    <motion.a
                      href={l.href}
                      onClick={() => setOpen(false)}
                      onPointerEnter={() => setHover(i)}
                      onFocus={() => setHover(i)}
                      className="group flex items-baseline gap-5 py-1"
                      initial={{ y: "110%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.35 + i * 0.07 }}
                    >
                      <span className="text-sm text-stone">0{i + 1}</span>
                      <span className={`display text-[15vw] leading-[1] transition-[color,font-style] duration-500 md:text-[7vw] ${hover === i ? "italic text-brass-soft" : ""}`}>{l.label}</span>
                    </motion.a>
                  </li>
                ))}
              </ul>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mt-12 text-sm text-linen/55">
                {site.tagline}
              </motion.p>
            </div>
            <div className="relative hidden overflow-hidden md:block">
              <AnimatePresence initial={false}>
                <motion.div
                  key={hover}
                  className="absolute inset-0"
                  initial={{ clipPath: "inset(100% 0 0 0)" }}
                  animate={{ clipPath: "inset(0% 0 0 0)" }}
                  exit={{ opacity: 0, transition: { duration: 0.6, delay: 0.3 } }}
                  transition={{ duration: 0.9, ease: EASE }}
                >
                  <motion.div className="absolute inset-0" initial={{ scale: 1.25 }} animate={{ scale: 1.02 }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}>
                    <Image src={links[hover].photo.src} alt="" fill sizes="45vw" className="object-cover" />
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
