"use client";

import { photos } from "@/content/site";

/** Every photo on the page, downloaded and decoded, plus the fonts, while the loader is up. */
export async function preloadSite(onProgress?: (p: number) => void) {
  const srcs = Object.values(photos).map((p) => p.src);
  let done = 0;
  const tick = () => onProgress?.(++done / (srcs.length + 1));
  await Promise.all([
    document.fonts.ready.then(tick),
    ...srcs.map((src) => {
      const img = new Image();
      img.src = src;
      return img
        .decode()
        .catch(() => undefined)
        .then(tick);
    }),
  ]);
}
