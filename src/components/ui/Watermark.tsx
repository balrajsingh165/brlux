/**
 * "DEMO" in slanted rows over the whole page. Toggle with `site.demoWatermark`.
 * The tile is upright; the whole layer is rotated so words are never clipped at tile edges.
 * Mid-grey at low opacity reads on both the dark and the linen sections.
 */
const tile = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="160">` +
    `<g font-family="Georgia, serif" font-size="34" font-weight="700" letter-spacing="6" fill="rgb(140,140,140)">` +
    `<text x="10" y="56">DEMO</text>` +
    `<text x="140" y="136">DEMO</text>` +
    `</g></svg>`,
);

export function Watermark() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120] select-none overflow-hidden">
      <div
        className="absolute left-1/2 top-1/2 h-[260vmax] w-[260vmax] -translate-x-1/2 -translate-y-1/2 -rotate-[28deg] opacity-[0.22]"
        style={{ backgroundImage: `url("data:image/svg+xml,${tile}")`, backgroundRepeat: "repeat" }}
      />
    </div>
  );
}
