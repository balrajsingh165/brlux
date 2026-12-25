---
name: procedural-furniture
description: Building furniture and decor procedurally from primitives in this repo (SofaModel, BedModel, CoffeeTableModel, rugs, lamps, plants, frames) — proportions, material recipes, real-world dimensions and instancing. Reference only: no procedural furniture ships today (the redesign uses real photos). Use if a future 3D scene needs modelled pieces.
---

# Procedural furniture

> **Status:** the redesign removed `furniture/models.tsx` and the 3D showroom; the site now uses real photographs. If you rebuild modelled pieces, restore the file from git history (before commit 27d8258) and follow the recipes below.

There are no GLTF downloads. Every piece was built from `RoundedBox`, cylinders, lathe and extrude geometry in `src/components/three/furniture/models.tsx`, with materials from the same file (`upholstery`, `woodMaterial`, `brassMaterial`, `marbleMaterial`).

## Scale: 1 unit = 1 metre

Use real dimensions, or pieces look like toys next to the building:

| Piece | W × D × H (m) | Notes |
|---|---|---|
| 3-seat sofa | 2.2 × 0.95 × 0.8 | seat height 0.44, seat depth 0.55–0.6, arm 0.15–0.25 thick |
| Armchair | 0.85 × 0.85 × 0.8 | |
| Coffee table | 1.2 × 0.6 × 0.4 | ≈ ⅔ sofa length, 0.45 from the sofa |
| King bed | 1.95 × 2.1 × 1.2 (headboard) | mattress top ≈ 0.55 |
| Nightstand | 0.5 × 0.45 × 0.55 | |
| Dining table | 1.8 × 0.9 × 0.75 | chairs 0.45 seat height |
| Floor lamp | ⌀0.35 shade, 1.6 tall | |
| Rug | 2.4 × 1.7 × 0.01 | at least the front legs of every piece on it |
| Potted plant | ⌀0.4 pot, 1.2–1.6 tall | |

## What makes them read as real

- **Rounded everything.** `RoundedBox` radius 0.03–0.08 on cushions and 0.01 on wood. Hard edges read as CG.
- **Cushions are separate meshes**, slightly inset and slightly taller than the frame, with a small random tilt (±1°) from a seeded random.
- **Contrast of materials.** Fabric (sheen and bump), wood (grain texture, roughness 0.55), metal (metalness 1, roughness 0.25–0.35) and stone (marble texture, roughness 0.15, clearcoat).
- **Contact.** Every piece needs a shadow under it: static shadow map or a `ContactShadows`/blob decal. Floating furniture is the first tell.
- **Legs.** Thin brass or wood legs lift a piece off the floor. 0.08–0.15 m of visible floor under a sofa looks premium.

## Decor kit

- **Rug:** a thin box with a canvas texture (border, field, light noise), roughness 1 and a slight sheen. Generate it in `textures.ts` (memoised, seeded).
- **Floor lamp:** a brass stem (cylinder) and a fabric shade (open cylinder, `side: DoubleSide`, emissive warm interior at `toneMapped: false`, low intensity) plus an optional cheap light cone (`glsl-shaders`).
- **Plant:** a terracotta or stone pot (lathe) and leaves as instanced, flattened, bent planes in two greens. Seeded rotation and scale. Use `InstancedMesh` for more than 20 leaves.
- **Framed art:** a thin frame (four boxes, or an extruded rectangle with a hole) around a plane textured with a site photo from `/public/images`, matte (roughness 0.9), plus a picture light above it.

## Performance

- Share geometries and materials across instances (`useMemo` at module level, or pass them in).
- Repeated small items (leaves, books, chairs around a table) use `InstancedMesh` or drei `<Instances>`.
- Interior decor `castShadow` only if it is large. Small items get `receiveShadow` at most.
- Keep the hero under ~250 draw calls. Check with `gl.info.render.calls` in dev.
