"use client";

import { collections, gallery, showroomPieces } from "@/content/site";

/** Give the main thread back between heavy steps so the loader keeps animating. */
const yieldToBrowser = () =>
  new Promise<void>((r) => {
    const idle = window.requestIdleCallback ?? ((cb: () => void) => setTimeout(cb, 16));
    idle(() => r(), { timeout: 120 });
  });

/**
 * Everything the page will need later, fetched while the loader is up:
 * photos (downloaded and decoded), fonts, the code for the 3D sections,
 * and the procedural textures (cached in textures.ts, so later canvases start instantly).
 */
export async function preloadSite() {
  const images = Array.from(
    new Set([
      "/images/storefront.webp",
      ...gallery.map((g) => g.src),
      ...collections.flatMap((c) => (c.image ? [c.image] : [])),
      ...showroomPieces.map((p) => p.image),
    ]),
  );

  await Promise.all([
    document.fonts.ready,
    ...images.map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode().catch(() => undefined);
    }),
    import("@/components/three/gallery/GalleryScene"),
    import("@/components/three/atelier/SofaScene"),
    import("@/components/three/materials/MaterialsScene"),
  ]);

  const t = await import("@/components/three/textures");
  const steps = [
    () => t.makeMarbleTexture(),
    () => t.makeWoodTexture(),
    () => t.makeWoodTexture(13),
    () => t.makeFabricBump("leather"),
    () => t.makeFabricBump("boucle"),
    () => t.makeFabricBump("velvet"),
  ];
  for (const step of steps) {
    await yieldToBrowser();
    step();
  }
}
