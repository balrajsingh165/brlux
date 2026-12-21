/**
 * "DEMO" in slanted rows over the whole page. Toggle with `site.demoWatermark`.
 * The tile is upright; the whole layer is rotated so words are never clipped at tile edges.
 * Mid-grey at low opacity reads on both the dark and the linen sections.
 */
const tile = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="180">` +
    `<g font-family="Georgia, serif" font-size="30" font-weight="700" letter-spacing="6" fill="rgb(140,140,140)">` +
    // each word stays well inside the tile so none is clipped at an edge
    `<text x="24" y="60">DEMO</text>` +
    `<text x="204" y="150">DEMO</text>` +
    `</g></svg>`,
);

export function Watermark() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120] select-none overflow-hidden">
      <div
        className="absolute left-1/2 top-1/2 h-[260vmax] w-[260vmax] -translate-x-1/2 -translate-y-1/2 -rotate-[28deg] opacity-[0.13]"
        style={{ backgroundImage: `url("data:image/svg+xml,${tile}")`, backgroundRepeat: "repeat" }}
      />
    </div>
  );
}
