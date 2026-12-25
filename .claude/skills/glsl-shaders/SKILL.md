---
name: glsl-shaders
description: Writing custom GLSL for this repo — the hero image shader (SDF arch mask, cover-fit UVs, noise dissolve, lens and film effects), shaderMaterial setup, onBeforeCompile patches and performance budgets. Use when a look can't be reached with stock three.js materials.
---

# Custom shaders in BR Luxe

Reach for a shader only when a stock material, a texture or a post effect can't do the job. Each shader is a maintenance cost.

## Three ways in (cheapest first)

1. **`onBeforeCompile` patch** on a `MeshStandardMaterial`/`MeshPhysicalMaterial` keeps PBR lighting and shadows and adds one effect (e.g. a fresnel rim on velvet). Set `material.customProgramCacheKey = () => "name"` so three doesn't recompile.
2. **`shaderMaterial` from drei** for unlit effects: light cones, glows, the gallery ribbon. Register it with `extend({ ConeMaterial })` and give it typed uniforms.
3. **Raw `ShaderMaterial`** only when you need full control of attributes (instanced particles).

## Recipes used here

**Volumetric light cone (fake, cheap).** Open-ended `coneGeometry`, additive blending, `depthWrite: false`, `side: DoubleSide`. The fragment fades along the axis (`vUv.y`) and towards the silhouette using a fresnel term:

```glsl
float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewDir))), 1.5);
float fall = smoothstep(0.0, 1.0, vUv.y);        // 1 at the lamp, 0 at the floor
gl_FragColor = vec4(uColor, (1.0 - rim) * fall * uIntensity);
```

**Dust motes.** `Points` with a per-point random seed attribute, drifted in the vertex shader (`sin(uTime * speed + seed)`). Size is attenuated by depth. Additive and only visible inside light cones, so multiply by a cone mask or keep them inside the beam volume.

**Former hero image shader** (removed; in git history at commit 27d8258, `three/hero/HeroScene.tsx`) took the uniforms `uTex0/uTex1`, `uImg0/uImg1` (texture pixel sizes), `uRes`, `uP` (scroll progress), `uIntro`, `uTime`, `uVel`, `uMouse` and `uDpr`. Its pieces are worth reusing:
- *Arch SDF:* a box with a circular top. `smoothstep` over about 1.5 px gives an anti-aliased edge.
- *Cover fit:* compare the box aspect with the image aspect and scale UVs around a focus point, so a zoom stays centred on the glass.
- *Dissolve:* value noise plus a gradient threshold, `smoothstep(t - 0.08, t + 0.08, n)`, with a short exposure flash at the seam.
- *Film:* barrel distortion, RGB split scaled by `uVel`, warm grade, vignette and hash grain driven by `uTime`.
Keep new uniforms in the `uName` style.

## Rules

- Colours from the brand: brass `#c29a5b`, warm lamp light around `#ffcf8a`. Pass them as `THREE.Color` uniforms, not literals in GLSL.
- `toneMapped: false` only for things meant to bloom (signage, bulbs). Light cones stay tone-mapped and dim (alpha ≤ 0.12), or the scene turns hazy.
- Update time uniforms in `useFrame` through a ref, never with React state.
- No `discard` in large transparent surfaces, because it breaks early-z on mobile GPUs.
- Budget: ≤ 2 custom transparent layers overlapping any pixel, ≤ 2,000 particles in the hero. Check `gl.info.render.calls` stays under ~250 in the hero.
- The preloader waits for `app.ready`, which the hero sets once its textures are loaded. Anything that must not hitch on first view belongs in the scene before that point.
