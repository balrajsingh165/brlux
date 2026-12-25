---
name: r3f-realism
description: How this repo uses React Three Fiber for photo-real effects — the full-screen hero image shader (arch mask, camera push through the storefront glass, dissolve to the interior), scroll wiring, texture handling and performance rules. Use when adding or changing any 3D or WebGL in src/components/three.
---

# Realistic WebGL with R3F in this repo

Stack: `three`, `@react-three/fiber` 9, `@react-three/drei` 10, `gsap` (ScrollTrigger), `lenis`.
Next.js 16 App Router with `cacheComponents` on.

Realism here comes from **real photographs treated like film**, not from modelled geometry. The old
procedural storefront and furniture models were removed in the redesign. Prefer photo-based effects;
build geometry only when a photo can't do the job.

## The hero (`src/components/three/hero/HeroScene.tsx`)

- An orthographic canvas with one full-screen plane and a fragment shader. Two textures:
  `storefront.webp` (uTex0) and `showroom-floor.webp` (uTex1), with their pixel sizes in `uImg0/uImg1`.
- `uP` is hero scroll progress (0..1). `Hero.tsx`'s ScrollTrigger writes `heroState.p` and
  `heroState.vel` (`src/lib/store.ts`), and `useFrame` damps them into uniforms.
- Timeline inside the shader: the arch expands (0–0.34), the camera zooms to the glass focus
  (0.585, 0.63) (0.2–0.6), the noise dissolve and exposure flash (0.5–0.62), then the interior settles (0.5–1).
- The picture is cover-fitted to the **arch box**, not the screen, so the whole building fits the arch.
- Film treatment: slight barrel lens, chromatic aberration scaled by scroll velocity, warm grade
  (mix 0.35), mild S-curve, vignette, grain 0.03 and mouse parallax. Keep these subtle: the source photos
  are 1280 px at most, and heavy effects expose that.
- `uIntro` runs for 1.9 s from `app.introStartedAt` (set when the preloader exits).
- Once both textures load, it calls `app.set({ ready: true })`. The preloader waits for that.

## Wiring rules

1. Canvases live in `src/components/three/**`, have a **default export**, and are loaded with
   `dynamic(() => import(...), { ssr: false })` from a `"use client"` section.
2. `frameloop={active ? "always" : "never"}`, with `active` from `useInView` (`src/lib/hooks.ts`).
3. Per-frame values go through mutable objects in `src/lib/store.ts` (`heroState`, `pointer`), never React state.
4. Damp everything with `THREE.MathUtils.damp(current, target, lambda, dt)`.
5. Lenis is `window.__lenis`. The preloader stops it until `introDone`.

## Textures

- Load with drei `useTexture`. Set `colorSpace = SRGBColorSpace`, `minFilter = LinearFilter`, and no mipmaps for
  full-screen photos.
- Any new photo a shader uses must also be listed in `photos` in `site.ts`, so that `preloadSite()` decodes it.

## Performance

- DPR `[1, 1.75]`, `antialias: false` (a full-screen quad doesn't need it).
- One full-screen shader per viewport. DOM sections handle their own effects with CSS and GSAP.
- Decorative canvases get `aria-hidden`. Put the meaning in real text next to the canvas.
