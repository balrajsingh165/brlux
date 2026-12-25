@AGENTS.md

# BR Luxe Furniture site

Marketing site for a furniture showroom: Next.js 16 (App Router, Turbopack), Tailwind v4, React Three Fiber, GSAP and Lenis.

- Before visual or copy work, read the `brlux-brand` skill. Before any 3D work, read `r3f-realism`.
- `frontend-design` and `premium-frontend-design` are the general design references, and `webapp-testing` covers Playwright checks.
- Motion work: `gsap-motion`. Custom GLSL: `glsl-shaders`. New furniture or decor meshes: `procedural-furniture`. Anything heavy or per-frame: `web-performance`.
- Chatbot changes: `furniture-concierge` (and `claude-api` before touching SDK calls). Metadata/schema: `local-seo-schema`.
- `algorithmic-art`, `canvas-design` and `theme-factory` (Anthropic, Apache-2.0) are for generative patterns, posters and themed collateral.
- Business details (phone, WhatsApp, address, hours) live only in `src/content/site.ts`. Never invent them.
- Run `pnpm lint`, `npx tsc --noEmit` and `pnpm build` before committing.
- Commits: single-line messages, no co-author trailer, pushed periodically.
