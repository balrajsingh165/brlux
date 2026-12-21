---
name: r3f-realism
description: How this repo builds realistic, performant React Three Fiber scenes (storefront, gallery ribbon, sofa configurator, material samples) — lighting, PBR, procedural textures, scroll wiring and performance rules. Use when adding or changing any 3D in src/components/three.
---

# Realistic 3D with R3F in this repo

Stack: `three`, `@react-three/fiber` 9, `@react-three/drei` 10, `@react-three/postprocessing` 3,
`gsap` (ScrollTrigger, free plugins), `lenis`. Next.js 16 App Router with `cacheComponents` on.

## Wiring rules

1. Every Canvas lives in `src/components/three/**`, has a **default export**, and is loaded from a
   section with `dynamic(() => import(...), { ssr: false })` inside a `"use client"` file.
2. Pass `frameloop={active ? "always" : "never"}`, with `active` from `useInView(ref)` (`src/lib/hooks.ts`).
   Off-screen canvases must not render.
3. Scroll-driven values go through the mutable `scroll` object in `src/lib/store.ts`. A section's
   ScrollTrigger writes it and `useFrame` reads it. Never put per-frame values in React state.
4. Damp everything: `THREE.MathUtils.damp(current, target, lambda, dt)`. Never jump the camera.
5. Lenis drives scroll and is started or stopped via `window.__lenis`. The preloader owns it until `introDone`.

## What makes it look real

- **Light from the environment, not just lamps.** Use `<Environment frames={1}>` with `<Lightformer>`s.
  This makes local, procedural reflections with no HDR downloads, and glass, leather and brass need them.
- **MeshPhysicalMaterial** for anything people touch. Leather gets `clearcoat` around 0.3 plus a leather
  `bumpMap`. Bouclé and velvet get `sheen: 1` and a bump map. Brass is `metalness: 1, roughness` around 0.3.
- **Emissive and bloom.** Lit signage uses `toneMapped: false` with `emissiveIntensity` above 1, so that
  only it crosses the Bloom `luminanceThreshold` (0.95).
- **Procedural textures** come from `src/components/three/textures.ts` (jali screen, pavers, granite, marble,
  wood, fabric bumps). They are seeded so they are deterministic, and generated on a canvas once inside `useMemo`.
- **Grounding:** `ContactShadows` for product shots, and `MeshReflectorMaterial` for the wet-looking street.
- **Tone mapping:** add `<ToneMapping mode={ACES_FILMIC}>` last in the EffectComposer.
- **Scale is metres.** The building is about 10 m wide and 17 m tall, and the sofa about 2.3 m long.

## The storefront lights-on sequence

`storefront/lights.ts` → `lightLevel(cue, dur, flicker)` returns 0..1 based on time since
`app.introStartedAt`. Add new lights to `LIGHT_CUES` rather than inventing new timers.

## Performance budget

- `useLowPower()` is true for coarse pointers, widths under 820px and 4 or fewer cores. In that case,
  drop the EffectComposer, shadows and reflector, and lower the DPR to at most 1.25.
- Keep the scene to about 10 dynamic lights, and set `castShadow` on 1 or 2 of them at most.
- Keep the number of canvases on the page at 4 or fewer. Reuse materials, and create geometry once.
- Decorative canvases get `aria-hidden`. Meaningful ones (the sofa) get `role="img"` and an `aria-label`
  that reflects the current state.
