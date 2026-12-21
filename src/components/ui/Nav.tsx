"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { app } from "@/lib/store";

const links = [
  { href: "#collections", label: "Collections" },
  { href: "#gallery", label: "Showroom" },
  { href: "#atelier", label: "Atelier" },
  { href: "#visit", label: "Visit" },
];

export function Nav() {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  // hide while scrolling down, show on the way back up
  useEffect(() => {
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setHidden(y > last && y > 160);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!app.get().introDone) return; // the preloader owns scrolling until it exits
    if (open) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-700 ease-[var(--ease-out)] ${
        hidden && !open ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <nav className="flex items-center justify-between px-6 py-5 mix-blend-difference md:px-12" aria-label="Main">
        <a href="#top" className="display text-2xl tracking-[0.06em] text-linen" data-cursor="hover" aria-label={`${site.name}, back to top`}>
          BR LUXE
        </a>
        <ul className="hidden items-center gap-10 text-sm text-linen md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="group relative py-2" data-cursor="hover">
                {l.label}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>
        <button
          className="relative h-11 w-11 text-linen md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((o) => !o)}
        >
          <span className={`absolute left-2.5 right-2.5 top-[18px] h-px bg-current transition-transform duration-500 ${open ? "translate-y-[3px] rotate-45" : ""}`} />
          <span className={`absolute left-2.5 right-2.5 top-[24px] h-px bg-current transition-transform duration-500 ${open ? "-translate-y-[3px] -rotate-45" : ""}`} />
        </button>
      </nav>

      <div
        id="mobile-menu"
        className={`fixed inset-0 -z-10 flex flex-col justify-end bg-mahogany-deep px-6 pb-16 transition-[clip-path] duration-700 ease-[var(--ease-in-out)] md:hidden ${
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]"
        }`}
      >
        <ul className="flex flex-col gap-2">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className="display block py-1 text-5xl text-linen">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
