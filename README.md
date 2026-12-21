# BR Luxe Furniture

The showroom website: a 3D model of the storefront that lights up at dusk, a curved WebGL photo gallery, a live sofa configurator, and floating material samples.

## Run

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build && pnpm start
```

## Update business details

Edit `src/content/site.ts`: phone, WhatsApp number, address, hours and Instagram. An empty field hides its button.

## Structure

| Path | What |
|---|---|
| `src/components/sections/` | Page sections (Hero, Statement, Collections, Gallery, Atelier, Materials, Visit, Footer) |
| `src/components/three/storefront/` | Procedural 3D storefront, lights-on sequence, scroll camera |
| `src/components/three/gallery/` | Curved shader gallery ribbon |
| `src/components/three/atelier/` | Sofa configurator |
| `src/components/three/materials/` | Marble, brass, walnut and bouclé samples |
| `src/components/three/textures.ts` | Seeded procedural textures |
| `public/images/` | Optimised WebP photos (originals in `assets/source-photos/`) |
| `.claude/skills/` | Claude Code skills for brand, 3D, design and testing |
