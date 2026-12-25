# BR Luxe Furniture

The showroom website, a dark editorial design built from the showroom's own photos. The hero opens on a small arched window between the tagline; scrolling grows it to full screen and moves the camera through a photoreal real-time 3D showroom (CC0 Poly Haven models, HDRI lighting, soft shadows). Below it: a manifesto with inline photos, horizontal-scroll rooms, a pieces index with a detail view, magnified material close-ups, a visit section and a furniture-only chat concierge.

## Run

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build && pnpm start
```

The concierge needs `ANTHROPIC_API_KEY` in `.env.local`. Without it, the chat falls back to canned answers.

## Update business details

Edit `src/content/site.ts`: phone, WhatsApp number, address, hours and Instagram. An empty field hides its button. Pieces, rooms and materials are listed in the same file.

## Structure

| Path | What |
|---|---|
| `src/components/sections/` | Hero, Manifesto, Rooms, Marquee, Pieces, Materials, Visit, Footer |
| `src/components/three/hero/ShowroomScene.tsx` | The 3D showroom: room, furniture, lights, shadows, post effects, scroll camera |
| `public/3d/` | Compressed GLB models, WebP textures and the HDRI (CC0, polyhaven.com) |
| `src/components/ui/` | Nav and menu, preloader, concierge chat, cursor, watermark |
| `src/content/` | Site data (`site.ts`) and the concierge knowledge base (`knowledge.ts`) |
| `src/app/api/chat/` | Streaming Claude route for the concierge |
| `public/images/` | Optimised WebP photos (originals in `assets/source-photos/`) |
| `.claude/skills/` | Claude Code skills for brand, 3D, motion, design and testing |
