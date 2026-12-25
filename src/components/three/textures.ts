import * as THREE from "three";

/**
 * Textures are generated once per page and shared between canvases.
 * (Generating them is the slow part; the GPU upload is cheap.)
 */
const cache = new Map<string, unknown>();
function memo<T>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
}

/* Small deterministic helpers so textures look identical on every load. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function valueNoise(seed: number) {
  const r = rng(seed);
  const p = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i).sort(() => r() - 0.5);
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const v = new Float32Array(256).map(() => r());
  const fade = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number) => {
    const xi = Math.floor(x) & 255,
      yi = Math.floor(y) & 255;
    const xf = x - Math.floor(x),
      yf = y - Math.floor(y);
    const a = v[p[p[xi] + yi]],
      b = v[p[p[xi + 1] + yi]],
      c = v[p[p[xi] + yi + 1]],
      d = v[p[p[xi + 1] + yi + 1]];
    const u = fade(xf),
      w = fade(yf);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
}

function fbm(n: (x: number, y: number) => number, x: number, y: number, oct = 5) {
  let amp = 0.5,
    f = 1,
    sum = 0;
  for (let i = 0; i < oct; i++) {
    sum += amp * n(x * f, y * f);
    f *= 2;
    amp *= 0.5;
  }
  return sum;
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function tex(c: HTMLCanvasElement, srgb = true, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  t.needsUpdate = true;
  return t;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * The perforated triangle screen on the upper facade.
 * Triangle size follows a slow diagonal wave, thins out toward the logo panel,
 * and returns `map` (cream cut-outs on mahogany) plus `emissive` (the cut-outs only)
 * so the screen can glow from behind after dusk.
 */
export function makeJaliTextures(aspect: number, logoRect: { x0: number; x1: number; y0: number; y1: number }) {
  return memo(`jali${aspect}`, () => buildJali(aspect, logoRect));
}

function buildJali(aspect: number, logoRect: { x0: number; x1: number; y0: number; y1: number }) {
  const W = 1280;
  const H = Math.round(W / aspect);
  const [mc, m] = canvas(W, H);
  const [ec, e] = canvas(W, H);
  m.fillStyle = "#4a2520";
  m.fillRect(0, 0, W, H);
  e.fillStyle = "#000";
  e.fillRect(0, 0, W, H);

  const s = 21; // triangle side in px
  const h = (s * Math.sqrt(3)) / 2;
  const n = valueNoise(7);
  m.fillStyle = "#efe7da";
  e.fillStyle = "#fff";

  for (let row = 0; row * h < H + h; row++) {
    for (let col = 0; col * (s / 2) < W + s; col++) {
      const up = (row + col) % 2 === 0;
      const cx = col * (s / 2);
      const cy = row * h + (up ? h * 0.62 : h * 0.38);
      const u = cx / W,
        v = cy / H;

      // distance outside the logo rectangle (0 inside)
      const dx = Math.max(logoRect.x0 - u, 0, u - logoRect.x1);
      const dy = Math.max(logoRect.y0 - v, 0, v - logoRect.y1);
      const outside = Math.hypot(dx * aspect, dy);
      const nearLogo = smooth(0.0, 0.14, outside);

      const wave = 0.5 + 0.5 * Math.sin((u * aspect * 2.2 + v * 3.1) * Math.PI);
      const grain = fbm(n, u * 9, v * 9, 3);
      const d = (0.35 + 0.65 * wave) * nearLogo * (0.55 + 0.9 * grain);
      if (d < 0.22) continue;
      const k = Math.min(0.86, d * 0.95);

      const path = new Path2D();
      const r = (s / 2) * k;
      const hh = h * k;
      if (up) {
        path.moveTo(cx, cy - hh * 0.62);
        path.lineTo(cx + r, cy + hh * 0.38);
        path.lineTo(cx - r, cy + hh * 0.38);
      } else {
        path.moveTo(cx, cy + hh * 0.62);
        path.lineTo(cx + r, cy - hh * 0.38);
        path.lineTo(cx - r, cy - hh * 0.38);
      }
      path.closePath();
      m.fill(path);
      e.fill(path);
    }
  }
  return { map: tex(mc), emissive: tex(ec) };
}

/** Pink clay pavers in a running bond, as in front of the showroom. */
export function makePavingTextures() {
  return memo("paving", buildPaving);
}

function buildPaving() {
  const W = 512;
  const [c, g] = canvas(W, W);
  const [rc, rg] = canvas(W, W);
  const r = rng(3);
  g.fillStyle = "#6d5450";
  g.fillRect(0, 0, W, W);
  rg.fillStyle = "#fff";
  rg.fillRect(0, 0, W, W);
  const bw = 64,
    bh = 32,
    gap = 2;
  for (let y = 0; y < W; y += bh) {
    const off = (y / bh) % 2 ? bw / 2 : 0;
    for (let x = -bw; x < W + bw; x += bw) {
      const l = 0.85 + r() * 0.3;
      const base = [176 * l, 132 * l, 122 * l].map((v) => Math.min(255, v | 0));
      g.fillStyle = `rgb(${base.join(",")})`;
      g.fillRect(x + off + gap / 2, y + gap / 2, bw - gap, bh - gap);
      const rough = 150 + r() * 70;
      rg.fillStyle = `rgb(${rough},${rough},${rough})`;
      rg.fillRect(x + off + gap / 2, y + gap / 2, bw - gap, bh - gap);
    }
  }
  // dust & wear
  for (let i = 0; i < 3000; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? "40,30,28" : "230,210,200"},${r() * 0.08})`;
    g.fillRect(r() * W, r() * W, 1 + r() * 2, 1 + r() * 2);
  }
  return { map: tex(c, true, [10, 10]), roughness: tex(rc, false, [10, 10]) };
}

/** Speckled grey granite for the stair treads. */
export function makeGraniteTexture() {
  return memo("granite", buildGranite);
}

function buildGranite() {
  const W = 256;
  const [c, g] = canvas(W, W);
  const r = rng(11);
  g.fillStyle = "#8d8f93";
  g.fillRect(0, 0, W, W);
  for (let i = 0; i < 7000; i++) {
    const t = r();
    g.fillStyle = t > 0.7 ? "#2b2c30" : t > 0.35 ? "#c9cacd" : "#5f6166";
    const s = 1 + r() * 1.5;
    g.fillRect(r() * W, r() * W, s, s);
  }
  return tex(c, true, [3, 1]);
}

/** Rosso marble: oxblood stone with soft white veins. */
export function makeMarbleTexture(seed = 5, base = "#5a1d19", vein = "rgba(240,225,215,") {
  return memo(`marble${seed}${base}`, () => buildMarble(seed, base, vein));
}

function buildMarble(seed: number, base: string, vein: string) {
  const W = 512;
  const [c, g] = canvas(W, W);
  const img = g.createImageData(W, W);
  const n = valueNoise(seed);
  const b = new THREE.Color(base);
  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const u = x / W,
        v = y / W;
      const t = fbm(n, u * 4, v * 4, 4);
      const veinV = Math.abs(Math.sin((u * 3 + v * 5 + t * 6) * Math.PI));
      const veinMask = Math.pow(1 - veinV, 14) * 0.9 + Math.pow(1 - veinV, 60) * 0.6;
      const cloud = 0.75 + 0.5 * fbm(n, u * 12 + 9, v * 12, 2);
      const i = (y * W + x) * 4;
      img.data[i] = Math.min(255, b.r * 255 * cloud + veinMask * 200);
      img.data[i + 1] = Math.min(255, b.g * 255 * cloud + veinMask * 185);
      img.data[i + 2] = Math.min(255, b.b * 255 * cloud + veinMask * 175);
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // fine crystalline speckle
  const r = rng(seed + 1);
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `${vein}${r() * 0.25})`;
    g.fillRect(r() * W, r() * W, 1, 1);
  }
  return tex(c);
}

/** Straight-grain walnut. */
export function makeWoodTexture(seed = 9) {
  return memo(`wood${seed}`, () => buildWood(seed));
}

function buildWood(seed: number) {
  const W = 512;
  const [c, g] = canvas(W, W);
  const img = g.createImageData(W, W);
  const n = valueNoise(seed);
  for (let y = 0; y < W; y++) {
    for (let x = 0; x < W; x++) {
      const u = x / W,
        v = y / W;
      const warp = fbm(n, u * 2, v * 8, 3) * 3;
      const ring = 0.5 + 0.5 * Math.sin((v * 40 + warp * 4) * Math.PI);
      const fine = fbm(n, u * 60, v * 3, 2);
      const l = 0.55 + ring * 0.3 + fine * 0.25;
      const i = (y * W + x) * 4;
      img.data[i] = 255 * l;
      img.data[i + 1] = 235 * l;
      img.data[i + 2] = 220 * l;
      img.data[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // Grey-ish luminance map: multiplied with a material colour so one texture serves every wood tone.
  return tex(c);
}

/** Height map for upholstery. `kind` changes the weave. */
export function makeFabricBump(kind: "leather" | "boucle" | "velvet") {
  return memo(`bump${kind}`, () => buildBump(kind));
}

function buildBump(kind: "leather" | "boucle" | "velvet") {
  const W = 256;
  const [c, g] = canvas(W, W);
  const r = rng(kind === "boucle" ? 21 : kind === "velvet" ? 22 : 23);
  g.fillStyle = "#808080";
  g.fillRect(0, 0, W, W);
  if (kind === "boucle") {
    // dense little loops
    for (let i = 0; i < 2600; i++) {
      const x = r() * W,
        y = r() * W,
        rad = 1 + r() * 2.5;
      g.strokeStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.35)`;
      g.lineWidth = 1.5 + r();
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.stroke();
    }
  } else if (kind === "leather") {
    const n = valueNoise(4);
    const img = g.getImageData(0, 0, W, W);
    for (let y = 0; y < W; y++)
      for (let x = 0; x < W; x++) {
        const cell = fbm(n, x / 4.5, y / 4.5, 3);
        const v = 128 + (Math.pow(cell, 2.2) - 0.25) * 160;
        const i = (y * W + x) * 4;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      }
    g.putImageData(img, 0, 0);
  } else {
    for (let i = 0; i < 8000; i++) {
      const v = 100 + r() * 60;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(r() * W, r() * W, 1, 2);
    }
  }
  return tex(c, false, kind === "boucle" ? [3, 3] : [4, 4]);
}

/** Soft radial glow sprite (used for downlight halos). */
export function makeGlowTexture() {
  return memo("glow", buildGlow);
}

function buildGlow() {
  const [c, g] = canvas(128, 128);
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,240,215,1)");
  grd.addColorStop(0.25, "rgba(255,210,160,0.45)");
  grd.addColorStop(1, "rgba(255,190,130,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return tex(c);
}

/** Hand-knotted style rug: border bands, a medallion field and wool noise. */
export function makeRugTexture(seed = 3, field = "#b9a68c", border = "#5b3a2c", accent = "#c29a5b") {
  return memo(`rug-${seed}-${field}`, () => buildRug(seed, field, border, accent));
}

function buildRug(seed: number, field: string, border: string, accent: string) {
  const W = 512,
    H = 384;
  const [c, g] = canvas(W, H);
  const r = rng(seed);
  g.fillStyle = border;
  g.fillRect(0, 0, W, H);
  // nested bands
  const bands: [number, string][] = [
    [18, accent],
    [26, border],
    [44, field],
  ];
  for (const [inset, col] of bands) {
    g.fillStyle = col;
    g.fillRect(inset, inset, W - inset * 2, H - inset * 2);
  }
  // small repeating diamonds in the border
  g.fillStyle = accent;
  for (let x = 30; x < W - 20; x += 16) {
    for (const y of [8, H - 12]) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 4, y + 4);
      g.lineTo(x, y + 8);
      g.lineTo(x - 4, y + 4);
      g.fill();
    }
  }
  // central medallion + corner arcs, drawn faintly
  g.strokeStyle = "rgba(60,35,25,0.35)";
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(W / 2, H / 2, 90, 64, 0, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.ellipse(W / 2, H / 2, 48, 32, 0, 0, Math.PI * 2);
  g.stroke();
  for (const [cx, cy] of [
    [44, 44],
    [W - 44, 44],
    [44, H - 44],
    [W - 44, H - 44],
  ])
  {
    g.beginPath();
    g.arc(cx, cy, 60, 0, Math.PI * 2);
    g.stroke();
  }
  // wool: per-pixel noise and an abrash (colour drift) along the length
  const n = valueNoise(seed + 11);
  const img = g.getImageData(0, 0, W, H);
  const d = img.data;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const k = 0.88 + fbm(n, x / 90, y / 40, 3) * 0.18 + (r() - 0.5) * 0.08;
      d[i] *= k;
      d[i + 1] *= k;
      d[i + 2] *= k;
    }
  g.putImageData(img, 0, 0);
  const t = tex(c);
  t.anisotropy = 4;
  return t;
}
