---
name: web-performance
description: Performance budget and loading strategy for this heavy 3D site — preloader contract, lazy-mounted canvases, texture caching, DPR caps, shader precompile, image weight and how to measure. Use before adding any canvas, large asset, dependency or anything that runs per frame.
---

# Performance on BR Luxe

The site is deliberately heavy, so every addition must pay its way. The owner has already complained once about slow loading.

## The loading contract

1. The **preloader** (`Preloader.tsx`) waits for `heroReady` (the hero scene is built and `gl.compileAsync` is done) **and** `preloadSite()` (`src/lib/preload.ts`). The latter decodes every image, waits for fonts, imports the other scene modules and pre-generates procedural textures. It times out after 15 s (`MAX_MS`).
2. Anything the first scroll reveals must be warmed in `preloadSite()`. A new image means adding it to the list there, and a new texture generator means calling it there between `yieldToMain()` steps.
3. Canvases below the hero mount through `useMountWhenNear(ref)`, only after `introDone`, in idle time, and render only while in view (`frameloop`).

## Budgets

| Thing | Budget |
|---|---|
| Hero draw calls | ≤ 250 (`gl.info.render.calls`) |
| Hero triangles | ≤ 600k |
| DPR | `[1, 1.5]` desktop, `[1, 1.25]` when `useLowPower()` |
| Shadow map | one 1024² directional light, `autoUpdate = false` after the first frame |
| Real-time lights | ≤ 4 point/spot lights in the hero (each costs every lit material) |
| Postprocessing | Bloom + Vignette + ToneMapping, `multisampling={0}` |
| Photos | WebP, ≤ 1280 px long edge, ≤ 250 KB each |
| New JS dependency | justify it; check `pnpm build` output size before and after |

## Per-frame code

- Never `setState` in `useFrame`. Mutate refs, or read the `scroll` object.
- Never allocate in `useFrame` (`new Vector3()`). Hoist temporaries to module scope.
- Use `THREE.MathUtils.damp` with `dt` so the motion is frame-rate independent.

## Textures

- Procedural textures are generated once and memoised in `textures.ts` (`memo` cache). Seeded, so they're stable across reloads.
- Set `anisotropy` to 4–8 on floor and wood textures only.
- Use `colorSpace = SRGBColorSpace` for colour maps only, never for bump, roughness or normal maps.

## Measure, don't guess

- `pnpm build`, then `pnpm start`, gives production numbers. Dev mode is 2–5× slower.
- Chrome DevTools Performance tab: look for long tasks during the preloader exit and for shader compiles (`compileShader`) on the first scroll.
- For a quick FPS readout add drei `<Stats />` temporarily, and never commit it.
- Test once with CPU 4× slowdown and "Fast 4G" throttling.
