---
name: r3f-realism
description: How this repo builds the photoreal 3D showroom hero with React Three Fiber — Poly Haven GLB furniture, HDRI and sun lighting, soft and baked shadows, N8AO post, scroll camera and the growing-window clip — plus wiring and performance rules. Use when adding or changing any 3D or WebGL in src/components/three.
---

# Realistic WebGL with R3F in this repo

Stack: `three`, `@react-three/fiber` 9, `@react-three/drei` 10, `gsap` (ScrollTrigger), `lenis`.
Next.js 16 App Router with `cacheComponents` on.

Realism comes from **real assets and real light**: CC0 Poly Haven furniture models (scanned-quality PBR),
a real interior HDRI, daylight through a window with soft shadows, baked contact shadows and ambient occlusion.

## The hero (`src/components/three/hero/ShowroomScene.tsx`)

- Hero.tsx clips the canvas to an arched window (CSS `clip-path: inset(... round ...)`). Over the first
  32% of the hero scroll the window grows to full screen and pushes the tagline aside (the reference
  site's "image between two words" move). The camera keeps moving through the room until the end.
- Room: 9 × 8.5 m, 3.2 m ceiling. Herringbone floor, warm plaster, a walnut slat wall behind the sofa,
  a framed showroom photo on the left wall, and a window in the right wall built from wall boxes so the
  sun throws its shape.
- Models: `public/3d/models/*.glb` (meshopt + WebP, 1k textures, about 2.6 MB in total). All are in metres,
  origin on the floor. Placement is in `Furniture()`; `face(x, z)` turns a chair toward the table.
- Light: `<Environment files="/3d/hdri/hotel_room_1k.hdr">` at 0.42, a shadow-casting sun, a warm pendant
  point light and two spots (`Spot` adds its target to the scene, or it won't aim).
- Shadows: PCF soft sun shadows + drei `SoftShadows` (desktop) + `AccumulativeShadows` baked once for
  contact shadows under the furniture.
- Post: N8AO → Bloom (threshold 1, so only the window and bulb glow) → ACES → Vignette → light Noise.
  The renderer's own tone mapping is off; the composer does it.
- Camera: two CatmullRom curves (`camPos`, `camLook`) sampled by eased scroll progress, a short dolly-in
  during the intro and mouse parallax. The FOV widens on portrait screens to hold the horizontal view.
- `Ready` runs `gl.compileAsync` and then sets `app.ready`, which the preloader waits for.

## Adding a model

1. Download a Poly Haven glTF (1k) into `assets/3d-source/models/<id>/` (git-ignored).
2. `npx gltf-transform optimize <in>.gltf public/3d/models/<id>.glb --compress meshopt --texture-compress webp --texture-size 1024`
3. Add `<Piece id="<id>" ... />` and its `useGLTF.preload` line.

## Wiring rules

1. Canvases live in `src/components/three/**`, have a **default export**, and are loaded with
   `dynamic(() => import(...), { ssr: false })` from a `"use client"` section.
2. `frameloop={active ? "always" : "never"}`, with `active` from `useInView` (`src/lib/hooks.ts`).
3. Per-frame values go through mutable objects in `src/lib/store.ts` (`heroState`, `pointer`), never React state.
4. Damp everything with `THREE.MathUtils.damp(current, target, lambda, dt)`.
5. Lenis is `window.__lenis`. The preloader stops it until `introDone`.

## Textures

- Room surfaces use Poly Haven texture sets converted to WebP in `public/3d/textures/<id>_{color,normal,rough}.webp` (`useSurface`).
- Any new photo a shader uses must also be listed in `photos` in `site.ts`, so that `preloadSite()` decodes it.

## Performance

- DPR `[1, 1.6]` (`[1, 1.25]` when `useLowPower()`), `antialias: false` (N8AO + grain hide aliasing). Low power drops SoftShadows and halves AO.
- One full-screen shader per viewport. DOM sections handle their own effects with CSS and GSAP.
- Decorative canvases get `aria-hidden`. Put the meaning in real text next to the canvas.
