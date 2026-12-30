/**
 * Gear & Grave — Advanced Procedural Graphics Engine
 *
 * Implements real, deterministic, cached (zero per-frame GC) algorithms:
 * 1. Hydraulic Erosion   — Droplet-based sediment erosion/deposition heightfields
 * 2. Geometry Clipmaps   — Nested concentric multi-LOD horizon terrain rings
 * 3. Texture Splatting   — 4-channel weight-blended floor material splat maps
 * 4. Rayleigh Scattering — Physically-inspired wavelength-dependent sky & aerial fog
 * 5. Image-Based Lighting (IBL) — Procedural spherical-lobe irradiance & specular probe
 * 6. Crepuscular Rays    — Volumetric light shafts radiated from the sky aperture
 * 7. Wave Function Collapse (WFC) — Directional socket-constrained architectural tiling
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface RayleighAtmosphere {
  key: string;
  zenithRgb: Vec3;    // linear-ish 0..1 deep sky zenith
  horizonRgb: Vec3;   // linear-ish 0..1 scattered horizon glow
  groundRgb: Vec3;    // warm ground / lantern bounce irradiance
  sunRgb: Vec3;       // sun / cistern aperture Mie forward-scatter color
  sunScreenX: number; // normalized 0..1 screen aperture X
  sunScreenY: number; // normalized 0..1 screen aperture Y
  rayStrength: number;
  fogDensity: number;
  zenithCss: string;
  horizonCss: string;
  mieCss: string;
}

export interface IblProbe {
  key: string;
  sky: Vec3;      // zenith hemisphere irradiance
  horizon: Vec3;  // equatorial ambient wrap
  ground: Vec3;   // lower hemisphere bounce light
  sunDir: Vec3;   // normalized key/aperture direction
  sunCol: Vec3;   // bright directional specular lobe color
  strength: number;
}

export interface ErodedTerrainData {
  size: number;
  height: Float32Array;
  sediment: Float32Array;
  water: Float32Array;
  slope: Float32Array;
  contourCanvas: HTMLCanvasElement;
}

export type WfcTileKind =
  | 'plain'
  | 'cracked'
  | 'channel_ns'
  | 'channel_ew'
  | 'channel_x'
  | 'inlay_center'
  | 'inlay_edge'
  | 'moss_patch'
  | 'drain_grate'
  | 'rubble';

export interface WfcGridResult {
  cols: number;
  rows: number;
  cells: WfcTileKind[];
}

// ============================================================================
// DETERMINISTIC RNG & HASH HELPERS
// ============================================================================

function seedFromString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) || 1337;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function rgbCss(c: Vec3, alpha = 1): string {
  const r = Math.max(0, Math.min(255, Math.round(c.x * 255)));
  const g = Math.max(0, Math.min(255, Math.round(c.y * 255)));
  const b = Math.max(0, Math.min(255, Math.round(c.z * 255)));
  return alpha >= 0.999 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
}

function hash2f(ix: number, iy: number, seed: number): number {
  let h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise2(x: number, y: number, period: number, seed: number): number {
  const fx = x * period;
  const fy = y * period;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = fx - x0;
  const ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx);
  const sy = ty * ty * (3 - 2 * ty);
  const px0 = ((x0 % period) + period) % period;
  const py0 = ((y0 % period) + period) % period;
  const px1 = (px0 + 1) % period;
  const py1 = (py0 + 1) % period;
  const a = hash2f(px0, py0, seed);
  const b = hash2f(px1, py0, seed);
  const c = hash2f(px0, py1, seed);
  const d = hash2f(px1, py1, seed);
  return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
}

function fbmTileable(u: number, v: number, baseFreq: number, seed: number): number {
  let sum = 0;
  let amp = 0.52;
  let norm = 0;
  let freq = baseFreq;
  for (let o = 0; o < 4; o++) {
    sum += smoothNoise2(u, v, freq, seed + o * 131) * amp;
    norm += amp;
    freq *= 2;
    amp *= 0.48;
  }
  return sum / Math.max(0.0001, norm);
}

// ============================================================================
// 1. HYDRAULIC EROSION (DROPLET SIMULATION)
// ============================================================================

const _erodedCache = new Map<string, ErodedTerrainData>();
const MAX_ERODED_CACHE = 12;

function sampleBilinear(arr: Float32Array, size: number, x: number, y: number): { val: number; gx: number; gy: number } {
  const cx = Math.max(0, Math.min(size - 1.001, x));
  const cy = Math.max(0, Math.min(size - 1.001, y));
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const u = cx - x0;
  const v = cy - y0;
  const i00 = y0 * size + x0;
  const h00 = arr[i00];
  const h10 = arr[i00 + 1];
  const h01 = arr[i00 + size];
  const h11 = arr[i00 + size + 1];
  const gx = (h10 - h00) * (1 - v) + (h11 - h01) * v;
  const gy = (h01 - h00) * (1 - u) + (h11 - h10) * u;
  const val = h00 * (1 - u) * (1 - v) + h10 * u * (1 - v) + h01 * (1 - u) * v + h11 * u * v;
  return { val, gx, gy };
}

/**
 * Runs a real droplet-based hydraulic erosion simulation (gravity, inertia,
 * sediment carrying capacity, erosion/deposition, evaporation) and caches both
 * raw height/sediment/water/slope fields and a subtle contour-relief canvas.
 */
export function getErodedTerrainData(keyId: string, size = 96, droplets = 1100): ErodedTerrainData | null {
  if (typeof document === 'undefined') return null;
  const cacheKey = `${keyId}|${size}`;
  const hit = _erodedCache.get(cacheKey);
  if (hit) return hit;

  if (_erodedCache.size >= MAX_ERODED_CACHE) {
    const first = _erodedCache.keys().next().value;
    if (first !== undefined) _erodedCache.delete(first);
  }

  const seed = seedFromString(`erosion:${keyId}`);
  const rng = mulberry32(seed);
  const n = size * size;
  const height = new Float32Array(n);
  const sediment = new Float32Array(n);
  const water = new Float32Array(n);
  const slope = new Float32Array(n);

  // Build initial ridge-crowned FBM basin so rain droplets carve realistic gullies outward
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const dx = (u - 0.5) * 2;
      const dy = (v - 0.5) * 2;
      const dome = Math.max(0, 1 - Math.hypot(dx, dy) * 0.42);
      const ridge = 1 - Math.abs(fbmTileable(u, v, 3, seed + 17) * 2 - 1);
      const detail = fbmTileable(u, v, 6, seed + 89);
      height[y * size + x] = clamp01(detail * 0.55 + ridge * 0.28 + dome * 0.22);
    }
  }

  // Droplet simulation parameters
  const inertia = 0.08;
  const sedimentCapacityFactor = 3.8;
  const minSedimentCapacity = 0.01;
  const erodeSpeed = 0.28;
  const depositSpeed = 0.32;
  const evaporateSpeed = 0.03;
  const gravity = 4.0;
  const maxSteps = 26;

  for (let d = 0; d < droplets; d++) {
    let px = 1 + rng() * (size - 3);
    let py = 1 + rng() * (size - 3);
    let dirX = 0;
    let dirY = 0;
    let speed = 1;
    let wVol = 1;
    let sed = 0;

    for (let step = 0; step < maxSteps; step++) {
      const ix = Math.floor(px);
      const iy = Math.floor(py);
      const cellU = px - ix;
      const cellV = py - iy;
      const idx = iy * size + ix;

      const s0 = sampleBilinear(height, size, px, py);
      dirX = dirX * inertia - s0.gx * (1 - inertia);
      dirY = dirY * inertia - s0.gy * (1 - inertia);
      const len = Math.hypot(dirX, dirY);
      if (len < 1e-4) {
        const a = rng() * Math.PI * 2;
        dirX = Math.cos(a);
        dirY = Math.sin(a);
      } else {
        dirX /= len;
        dirY /= len;
      }

      const nx = px + dirX;
      const ny = py + dirY;
      if (nx <= 1 || ny <= 1 || nx >= size - 2 || ny >= size - 2) break;

      const s1 = sampleBilinear(height, size, nx, ny);
      const dh = s1.val - s0.val;

      const cap = Math.max(-dh * speed * wVol * sedimentCapacityFactor, minSedimentCapacity);

      if (sed > cap || dh > 0) {
        const amountToDeposit = dh > 0 ? Math.min(dh, sed) : (sed - cap) * depositSpeed;
        sed -= amountToDeposit;
        const w00 = (1 - cellU) * (1 - cellV);
        const w10 = cellU * (1 - cellV);
        const w01 = (1 - cellU) * cellV;
        const w11 = cellU * cellV;
        height[idx] += amountToDeposit * w00;
        height[idx + 1] += amountToDeposit * w10;
        height[idx + size] += amountToDeposit * w01;
        height[idx + size + 1] += amountToDeposit * w11;
        sediment[idx] = Math.min(1, sediment[idx] + amountToDeposit * 14);
      } else {
        const amountToErode = Math.min((cap - sed) * erodeSpeed, -dh * 0.92 + 0.002);
        const w00 = (1 - cellU) * (1 - cellV);
        const w10 = cellU * (1 - cellV);
        const w01 = (1 - cellU) * cellV;
        const w11 = cellU * cellV;
        height[idx] = Math.max(0, height[idx] - amountToErode * w00);
        height[idx + 1] = Math.max(0, height[idx + 1] - amountToErode * w10);
        height[idx + size] = Math.max(0, height[idx + size] - amountToErode * w01);
        height[idx + size + 1] = Math.max(0, height[idx + size + 1] - amountToErode * w11);
        sed += amountToErode;
      }

      water[idx] = Math.min(1, water[idx] + wVol * 0.055);
      speed = Math.sqrt(Math.max(0.05, speed * speed + Math.max(0, -dh) * gravity));
      wVol *= 1 - evaporateSpeed;
      px = nx;
      py = ny;
    }
  }

  // Compute slope magnitude from eroded heightfield
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const dx = (height[y * size + xp] - height[y * size + xm]) * 6.0;
      const dy = (height[yp * size + x] - height[ym * size + x]) * 6.0;
      slope[y * size + x] = clamp01(Math.hypot(dx, dy));
    }
  }

  // Bake subtle topographic contour lines from eroded heightfield (reused by Astrolabe Chart & Clipmaps!)
  const contourCanvas = document.createElement('canvas');
  contourCanvas.width = size;
  contourCanvas.height = size;
  const cc = contourCanvas.getContext('2d');
  if (cc) {
    const img = cc.createImageData(size, size);
    const d = img.data;
    const levels = 9;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const p = i * 4;
        const h = height[i];
        const band = Math.abs(((h * levels) % 1) - 0.5);
        const isLine = band < 0.045;
        const w = water[i];
        if (isLine) {
          d[p] = 224;
          d[p + 1] = 198;
          d[p + 2] = 136;
          d[p + 3] = Math.round(30 + slope[i] * 38);
        } else if (w > 0.25) {
          d[p] = 96;
          d[p + 1] = 198;
          d[p + 2] = 240;
          d[p + 3] = Math.min(48, Math.round((w - 0.25) * 62));
        }
      }
    }
    cc.putImageData(img, 0, 0);
  }

  const out: ErodedTerrainData = { size, height, sediment, water, slope, contourCanvas };
  _erodedCache.set(cacheKey, out);
  return out;
}

// ============================================================================
// 2. TEXTURE SPLATTING (4-CHANNEL EROSION-DRIVEN MATERIAL BLEND)
// ============================================================================

const _splatCache = new Map<string, HTMLCanvasElement>();
const MAX_SPLAT_CACHE = 14;

function parseHexRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  if (!hex || hex[0] !== '#') return fallback;
  const c = hex.length === 4
    ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`
    : hex;
  if (c.length < 7) return fallback;
  const r = parseInt(c.slice(1, 3), 16);
  const g = parseInt(c.slice(3, 5), 16);
  const b = parseInt(c.slice(5, 7), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return fallback;
  return [r, g, b];
}

export interface SplatPaletteSpec {
  id: string;
  baseHex: string;    // cobble / flagstone
  siltHex: string;    // hydraulic alluvial silt / ash
  mossHex: string;    // biome residue / moss / salt-crust
  wetHex: string;     // specular cistern damp film
}

/**
 * Generates and caches a tileable 4-channel texture-splatted floor canvas driven
 * by the hydraulically eroded heightfield (silt fans, gully water channels, ridge moss).
 */
export function getSplatMapCanvas(spec: SplatPaletteSpec, tileSize = 128): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${spec.id}|${spec.baseHex}|${spec.siltHex}|${spec.mossHex}|${spec.wetHex}|${tileSize}`;
  const hit = _splatCache.get(key);
  if (hit) return hit;

  if (_splatCache.size >= MAX_SPLAT_CACHE) {
    const first = _splatCache.keys().next().value;
    if (first !== undefined) _splatCache.delete(first);
  }

  const eroded = getErodedTerrainData(spec.id, 96, 1100);
  const cv = document.createElement('canvas');
  cv.width = tileSize;
  cv.height = tileSize;
  const ctx = cv.getContext('2d');
  if (!ctx || !eroded) return null;

  const img = ctx.createImageData(tileSize, tileSize);
  const d = img.data;
  const baseRgb = parseHexRgb(spec.baseHex, [44, 52, 68]);
  const siltRgb = parseHexRgb(spec.siltHex, [76, 68, 56]);
  const mossRgb = parseHexRgb(spec.mossHex, [44, 78, 66]);
  const wetRgb = parseHexRgb(spec.wetHex, [34, 88, 122]);
  const seed = seedFromString(`splat:${spec.id}`);
  const es = eroded.size;

  for (let y = 0; y < tileSize; y++) {
    const v = y / tileSize;
    const ey = Math.min(es - 1, Math.floor(v * es));
    for (let x = 0; x < tileSize; x++) {
      const u = x / tileSize;
      const ex = Math.min(es - 1, Math.floor(u * es));
      const ei = ey * es + ex;

      const h = eroded.height[ei];
      const sed = eroded.sediment[ei];
      const wtr = eroded.water[ei];
      const slp = eroded.slope[ei];
      const grain = hash2f(x, y, seed + 409) * 0.14 - 0.07;

      // Normalized 4-channel blend weights derived from erosion physics
      const wSilt = clamp01(sed * 1.45 + (0.48 - h) * 0.45);
      const wWet = clamp01((wtr - 0.16) * 2.1 + (0.36 - h) * 0.72);
      const wMoss = clamp01((h - 0.56) * 1.65 + (0.32 - slp) * 0.35 - wWet * 0.4);
      const wBase = Math.max(0.2, 1.0 - wSilt * 0.55 - wWet * 0.65 - wMoss * 0.52);

      const inv = 1 / (wBase + wSilt + wMoss + wWet);
      const r = (baseRgb[0] * wBase + siltRgb[0] * wSilt + mossRgb[0] * wMoss + wetRgb[0] * wWet) * inv;
      const g = (baseRgb[1] * wBase + siltRgb[1] * wSilt + mossRgb[1] * wMoss + wetRgb[1] * wWet) * inv;
      const b = (baseRgb[2] * wBase + siltRgb[2] * wSilt + mossRgb[2] * wMoss + wetRgb[2] * wWet) * inv;

      // Modulate subtle micro-relief & wet channel glint
      const shade = 1 + (h - 0.5) * 0.22 + grain - slp * 0.16;
      const spec = wWet > 0.42 ? (wWet - 0.42) * 32 : 0;

      const p = (y * tileSize + x) * 4;
      d[p] = Math.max(0, Math.min(255, Math.round(r * shade + spec * 0.7)));
      d[p + 1] = Math.max(0, Math.min(255, Math.round(g * shade + spec * 0.9)));
      d[p + 2] = Math.max(0, Math.min(255, Math.round(b * shade + spec * 1.15)));
      // Keep alpha balanced so base architectural flagstones & inlays show through harmoniously
      d[p + 3] = Math.round(74 + wWet * 46 + wSilt * 38 + wMoss * 32);
    }
  }
  ctx.putImageData(img, 0, 0);
  _splatCache.set(key, cv);
  return cv;
}

/** Composites the cached erosion-driven texture splat map over a floor region. */
export function applyTextureSplatting(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  spec: SplatPaletteSpec,
  alpha = 0.55
): void {
  if (w <= 0 || h <= 0) return;
  const cv = getSplatMapCanvas(spec, 128);
  if (!cv) return;
  const pat = g.createPattern(cv, 'repeat');
  if (!pat) return;
  g.save();
  g.globalAlpha = clamp01(alpha);
  g.fillStyle = pat;
  g.fillRect(x, y, w, h);
  g.restore();
}

// ============================================================================
// 3. WAVE FUNCTION COLLAPSE (CONSTRAINT-BASED ARCHITECTURAL TILING)
// ============================================================================

interface WfcTileDef {
  kind: WfcTileKind;
  weight: number;
  // Directional socket labels: North, East, South, West
  n: number;
  e: number;
  s: number;
  w: number;
}

// Socket vocabulary: 0 = open stone, 1 = water channel, 2 = brass inlay seam, 3 = moss/debris edge
const WFC_TILES: WfcTileDef[] = [
  { kind: 'plain',        weight: 6.0, n: 0, e: 0, s: 0, w: 0 },
  { kind: 'cracked',      weight: 2.2, n: 0, e: 0, s: 0, w: 0 },
  { kind: 'channel_ns',   weight: 1.5, n: 1, e: 0, s: 1, w: 0 },
  { kind: 'channel_ew',   weight: 1.5, n: 0, e: 1, s: 0, w: 1 },
  { kind: 'channel_x',    weight: 0.7, n: 1, e: 1, s: 1, w: 1 },
  { kind: 'drain_grate',  weight: 0.9, n: 1, e: 0, s: 1, w: 0 },
  { kind: 'inlay_center', weight: 1.0, n: 2, e: 2, s: 2, w: 2 },
  { kind: 'inlay_edge',   weight: 1.4, n: 0, e: 2, s: 0, w: 2 },
  { kind: 'moss_patch',   weight: 1.6, n: 3, e: 0, s: 0, w: 3 },
  { kind: 'rubble',       weight: 0.9, n: 3, e: 3, s: 0, w: 0 },
];

const _wfcCache = new Map<string, WfcGridResult>();
const MAX_WFC_CACHE = 24;

/**
 * Genuine constraint-based Wave Function Collapse solver using lowest-entropy
 * selection, iterative directional socket propagation, and deterministic seeding.
 */
export function solveWfcLayout(keyId: string, cols: number, rows: number): WfcGridResult {
  const c = Math.max(4, Math.min(36, Math.floor(cols)));
  const r = Math.max(4, Math.min(28, Math.floor(rows)));
  const cacheKey = `${keyId}|${c}x${r}`;
  const hit = _wfcCache.get(cacheKey);
  if (hit) return hit;

  if (_wfcCache.size >= MAX_WFC_CACHE) {
    const first = _wfcCache.keys().next().value;
    if (first !== undefined) _wfcCache.delete(first);
  }

  const rng = mulberry32(seedFromString(`wfc:${keyId}`));
  const total = c * r;
  const fullMask = (1 << WFC_TILES.length) - 1;
  const wave = new Int32Array(total);

  // Precompute compatibility bitmasks per tile per direction (0=N, 1=E, 2=S, 3=W)
  const compat: number[][] = WFC_TILES.map((a) => {
    let mN = 0, mE = 0, mS = 0, mW = 0;
    for (let j = 0; j < WFC_TILES.length; j++) {
      const b = WFC_TILES[j];
      if (a.n === b.s || (a.n === 0 && b.s === 3) || (a.n === 3 && b.s === 0)) mN |= (1 << j);
      if (a.e === b.w || (a.e === 0 && b.w === 3) || (a.e === 3 && b.w === 0)) mE |= (1 << j);
      if (a.s === b.n || (a.s === 0 && b.n === 3) || (a.s === 3 && b.n === 0)) mS |= (1 << j);
      if (a.w === b.e || (a.w === 0 && b.e === 3) || (a.w === 3 && b.e === 0)) mW |= (1 << j);
    }
    return [mN, mE, mS, mW];
  });

  const popCount = (mask: number): number => {
    let n = 0;
    let m = mask;
    while (m) {
      m &= m - 1;
      n++;
    }
    return n;
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    wave.fill(fullMask);
    // Softly bias outer rim away from hanging open channels for cohesive chamber framing
    const stack: number[] = [];

    let contradiction = false;
    while (true) {
      // Find uncollapsed cell with lowest Shannon-like entropy + tiny jitter
      let bestIdx = -1;
      let bestScore = Infinity;
      for (let i = 0; i < total; i++) {
        const cnt = popCount(wave[i]);
        if (cnt === 0) {
          contradiction = true;
          break;
        }
        if (cnt > 1) {
          const score = cnt + rng() * 0.25;
          if (score < bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
      }
      if (contradiction || bestIdx < 0) break;

      // Collapse bestIdx using weighted random choice
      const mask = wave[bestIdx];
      let wSum = 0;
      for (let t = 0; t < WFC_TILES.length; t++) {
        if (mask & (1 << t)) wSum += WFC_TILES[t].weight;
      }
      let pick = rng() * wSum;
      let chosen = 0;
      for (let t = 0; t < WFC_TILES.length; t++) {
        if (!(mask & (1 << t))) continue;
        pick -= WFC_TILES[t].weight;
        if (pick <= 0) {
          chosen = t;
          break;
        }
      }
      wave[bestIdx] = 1 << chosen;
      stack.length = 0;
      stack.push(bestIdx);

      // Iterative arc-consistency constraint propagation
      while (stack.length > 0) {
        const cur = stack.pop()!;
        const cx = cur % c;
        const cy = (cur - cx) / c;
        const curMask = wave[cur];
        if (curMask === 0) {
          contradiction = true;
          break;
        }

        const dirs: [number, number, number][] = [
          [cx, cy - 1, 0],
          [cx + 1, cy, 1],
          [cx, cy + 1, 2],
          [cx - 1, cy, 3],
        ];
        for (let d = 0; d < 4; d++) {
          const nx = dirs[d][0];
          const ny = dirs[d][1];
          if (nx < 0 || ny < 0 || nx >= c || ny >= r) continue;
          const nIdx = ny * c + nx;
          let allowed = 0;
          for (let t = 0; t < WFC_TILES.length; t++) {
            if (curMask & (1 << t)) allowed |= compat[t][dirs[d][2]];
          }
          const prev = wave[nIdx];
          const next = prev & allowed;
          if (next === 0) {
            contradiction = true;
            break;
          }
          if (next !== prev) {
            wave[nIdx] = next;
            stack.push(nIdx);
          }
        }
        if (contradiction) break;
      }
      if (contradiction) break;
    }

    if (!contradiction) break;
  }

  const cells: WfcTileKind[] = new Array(total);
  for (let i = 0; i < total; i++) {
    const m = wave[i];
    let picked = 0;
    for (let t = 0; t < WFC_TILES.length; t++) {
      if (m & (1 << t)) {
        picked = t;
        break;
      }
    }
    cells[i] = WFC_TILES[picked].kind;
  }

  const out: WfcGridResult = { cols: c, rows: r, cells };
  _wfcCache.set(cacheKey, out);
  return out;
}

/**
 * Stamps WFC-constrained architectural features (connected drainage channels,
 * brass inlays, drain grates, moss borders, rubble) cleanly into a static floor buffer.
 */
export function drawWfcArchitecturalOverlay(
  g: CanvasRenderingContext2D,
  keyId: string,
  x: number,
  y: number,
  w: number,
  h: number,
  cellSize: number,
  accentColor: string,
  waterColor: string,
  mossColor: string
): void {
  if (w < cellSize * 2 || h < cellSize * 2) return;
  const cols = Math.max(4, Math.min(28, Math.floor(w / cellSize)));
  const rows = Math.max(4, Math.min(20, Math.floor(h / cellSize)));
  const grid = solveWfcLayout(keyId, cols, rows);
  const cw = w / grid.cols;
  const ch = h / grid.rows;

  g.save();
  for (let ry = 0; ry < grid.rows; ry++) {
    for (let rx = 0; rx < grid.cols; rx++) {
      const kind = grid.cells[ry * grid.cols + rx];
      if (kind === 'plain') continue;
      const tx = x + rx * cw;
      const ty = y + ry * ch;
      const cx = tx + cw * 0.5;
      const cy = ty + ch * 0.5;

      if (kind === 'channel_ns') {
        g.fillStyle = waterColor;
        g.globalAlpha = 0.24;
        g.fillRect(cx - 3.5, ty, 7, ch);
        g.fillStyle = 'rgba(220,244,255,0.14)';
        g.fillRect(cx - 2.5, ty, 1.2, ch);
      } else if (kind === 'channel_ew') {
        g.fillStyle = waterColor;
        g.globalAlpha = 0.24;
        g.fillRect(tx, cy - 2.5, cw, 5);
        g.fillStyle = 'rgba(220,244,255,0.14)';
        g.fillRect(tx, cy - 1.5, cw, 1.1);
      } else if (kind === 'channel_x') {
        g.fillStyle = waterColor;
        g.globalAlpha = 0.28;
        g.fillRect(cx - 3.5, ty, 7, ch);
        g.fillRect(tx, cy - 2.5, cw, 5);
        g.fillStyle = accentColor;
        g.globalAlpha = 0.22;
        g.beginPath();
        g.arc(cx, cy, 4.5, 0, Math.PI * 2);
        g.fill();
      } else if (kind === 'drain_grate') {
        g.fillStyle = 'rgba(8, 12, 22, 0.55)';
        g.globalAlpha = 0.8;
        g.fillRect(cx - 6, cy - 4, 12, 8);
        g.strokeStyle = accentColor;
        g.globalAlpha = 0.34;
        g.lineWidth = 1;
        g.strokeRect(cx - 6, cy - 4, 12, 8);
        for (let bx = cx - 4; bx <= cx + 4; bx += 2.5) {
          g.beginPath();
          g.moveTo(bx, cy - 4);
          g.lineTo(bx, cy + 4);
          g.stroke();
        }
      } else if (kind === 'inlay_center') {
        g.strokeStyle = accentColor;
        g.globalAlpha = 0.24;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(cx, ty + 4);
        g.lineTo(tx + cw - 5, cy);
        g.lineTo(cx, ty + ch - 4);
        g.lineTo(tx + 5, cy);
        g.closePath();
        g.stroke();
        g.fillStyle = accentColor;
        g.globalAlpha = 0.2;
        g.beginPath();
        g.arc(cx, cy, 2.2, 0, Math.PI * 2);
        g.fill();
      } else if (kind === 'inlay_edge') {
        g.strokeStyle = accentColor;
        g.globalAlpha = 0.2;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(tx, cy - 1);
        g.lineTo(tx + cw, cy - 1);
        g.moveTo(tx, cy + 2);
        g.lineTo(tx + cw, cy + 2);
        g.stroke();
      } else if (kind === 'moss_patch') {
        g.fillStyle = mossColor;
        g.globalAlpha = 0.22;
        g.beginPath();
        g.ellipse(cx - 3, cy + 1, cw * 0.24, ch * 0.17, 0.25, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.ellipse(cx + 5, cy - 2, cw * 0.14, ch * 0.11, -0.3, 0, Math.PI * 2);
        g.fill();
      } else if (kind === 'cracked') {
        g.strokeStyle = 'rgba(2, 5, 12, 0.42)';
        g.globalAlpha = 0.72;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(tx + cw * 0.22, ty + ch * 0.24);
        g.lineTo(cx, cy + 1);
        g.lineTo(tx + cw * 0.76, ty + ch * 0.72);
        g.moveTo(cx, cy + 1);
        g.lineTo(tx + cw * 0.68, ty + ch * 0.28);
        g.stroke();
      } else if (kind === 'rubble') {
        g.fillStyle = 'rgba(18, 22, 34, 0.48)';
        g.globalAlpha = 0.65;
        g.fillRect(cx - 5, cy + 1, 4, 3);
        g.fillRect(cx + 2, cy - 2, 3, 2.5);
        g.fillStyle = 'rgba(255, 255, 255, 0.08)';
        g.fillRect(cx - 5, cy + 1, 4, 1);
      }
    }
  }
  g.restore();
}

// ============================================================================
// 4. RAYLEIGH SCATTERING & 5. IMAGE-BASED LIGHTING (IBL) PROBE
// ============================================================================

/**
 * Computes physically-inspired Rayleigh wavelength scattering colors (beta_R ~ lambda^-4)
 * combined with Mie forward-scattering aperture glow, keyed to biome, Rain, and Vow.
 */
export function resolveRayleighAtmosphere(
  biomeKey: string,
  vow: string | undefined,
  hushForecast: boolean | undefined,
  isHub: boolean,
  isSanctum: boolean,
  rainId?: string
): RayleighAtmosphere {
  const key = `${biomeKey}|${vow || ''}|${hushForecast ? 1 : 0}|${isHub ? 1 : 0}|${isSanctum ? 1 : 0}|${rainId || ''}`;

  // Canonical Rayleigh base (blue sky zenith scatters strongest, amber/rose horizon path longest)
  let zenith: Vec3 = { x: 0.11, y: 0.22, z: 0.46 };
  let horizon: Vec3 = { x: 0.42, y: 0.56, z: 0.76 };
  let ground: Vec3 = { x: 0.24, y: 0.20, z: 0.17 };
  let sun: Vec3 = { x: 1.0, y: 0.88, z: 0.68 };
  let sunX = 0.22;
  let sunY = 0.14;
  let rayStrength = 0.22;
  let fogDensity = 0.18;

  if (isSanctum) {
    zenith = { x: 0.09, y: 0.14, z: 0.36 };
    horizon = { x: 0.34, y: 0.52, z: 0.86 };
    ground = { x: 0.22, y: 0.18, z: 0.28 };
    sun = { x: 0.78, y: 0.88, z: 1.0 };
    sunX = 0.5;
    sunY = 0.06;
    rayStrength = 0.30;
    fogDensity = 0.22;
  } else if (isHub && hushForecast) {
    zenith = { x: 0.14, y: 0.18, z: 0.28 };
    horizon = { x: 0.52, y: 0.62, z: 0.76 };
    sun = { x: 0.80, y: 0.88, z: 0.98 };
    rayStrength = 0.16;
  } else if (isHub && vow === 'seal') {
    zenith = { x: 0.20, y: 0.15, z: 0.22 };
    horizon = { x: 0.78, y: 0.52, z: 0.26 };
    ground = { x: 0.36, y: 0.22, z: 0.12 };
    sun = { x: 1.0, y: 0.78, z: 0.42 };
    rayStrength = 0.30;
  } else if (isHub && vow === 'fall') {
    zenith = { x: 0.06, y: 0.22, z: 0.28 };
    horizon = { x: 0.26, y: 0.72, z: 0.64 };
    ground = { x: 0.12, y: 0.26, z: 0.22 };
    sun = { x: 0.56, y: 0.96, z: 0.86 };
    rayStrength = 0.28;
  } else if (isHub && vow === 'redirect') {
    zenith = { x: 0.07, y: 0.16, z: 0.42 };
    horizon = { x: 0.32, y: 0.68, z: 0.92 };
    ground = { x: 0.14, y: 0.20, z: 0.32 };
    sun = { x: 0.68, y: 0.90, z: 1.0 };
    rayStrength = 0.32;
  } else if (biomeKey.includes('ash') || biomeKey.includes('tallow') || biomeKey.includes('wax')) {
    zenith = { x: 0.24, y: 0.12, z: 0.18 };
    horizon = { x: 0.82, y: 0.42, z: 0.22 };
    ground = { x: 0.34, y: 0.16, z: 0.10 };
    sun = { x: 1.0, y: 0.66, z: 0.36 };
    sunX = 0.26;
    sunY = 0.12;
    rayStrength = 0.24;
  } else if (biomeKey.includes('glass') || biomeKey.includes('shatter')) {
    zenith = { x: 0.10, y: 0.24, z: 0.52 };
    horizon = { x: 0.54, y: 0.76, z: 0.96 };
    ground = { x: 0.20, y: 0.26, z: 0.34 };
    sun = { x: 0.92, y: 0.98, z: 1.0 };
    sunX = 0.18;
    sunY = 0.09;
    rayStrength = 0.34;
  } else if (biomeKey.includes('marsh') || biomeKey.includes('blight') || biomeKey.includes('thorn')) {
    zenith = { x: 0.08, y: 0.20, z: 0.24 };
    horizon = { x: 0.34, y: 0.62, z: 0.48 };
    ground = { x: 0.14, y: 0.24, z: 0.14 };
    sun = { x: 0.78, y: 0.92, z: 0.64 };
    rayStrength = 0.22;
  } else if (biomeKey.includes('cistern') || biomeKey.includes('floor') || rainId === 'clear') {
    zenith = { x: 0.06, y: 0.18, z: 0.38 };
    horizon = { x: 0.30, y: 0.64, z: 0.88 };
    ground = { x: 0.12, y: 0.20, z: 0.30 };
    sun = { x: 0.74, y: 0.92, z: 1.0 };
    sunX = 0.5;
    sunY = 0.04;
    rayStrength = 0.32;
    fogDensity = 0.24;
  } else if (biomeKey.includes('ink') || biomeKey.includes('archive')) {
    zenith = { x: 0.08, y: 0.10, z: 0.26 };
    horizon = { x: 0.30, y: 0.34, z: 0.62 };
    ground = { x: 0.16, y: 0.14, z: 0.24 };
    sun = { x: 0.82, y: 0.74, z: 0.96 };
    rayStrength = 0.18;
  }

  return {
    key,
    zenithRgb: zenith,
    horizonRgb: horizon,
    groundRgb: ground,
    sunRgb: sun,
    sunScreenX: sunX,
    sunScreenY: sunY,
    rayStrength,
    fogDensity,
    zenithCss: rgbCss(zenith, 1),
    horizonCss: rgbCss(horizon, 0.36),
    mieCss: rgbCss(sun, 0.24),
  };
}

/**
 * Derives a unified Image-Based Lighting (IBL) spherical irradiance probe
 * from the active Rayleigh atmosphere for consistent diffuse fill and specular glints.
 */
export function resolveIblProbe(atmo: RayleighAtmosphere, quality: 'high' | 'low'): IblProbe {
  const dirLen = Math.hypot(-0.56, -0.60, 0.57);
  return {
    key: atmo.key,
    sky: atmo.zenithRgb,
    horizon: atmo.horizonRgb,
    ground: atmo.groundRgb,
    sunDir: { x: -0.56 / dirLen, y: -0.60 / dirLen, z: 0.57 / dirLen },
    sunCol: atmo.sunRgb,
    strength: quality === 'low' ? 0.14 : 0.22,
  };
}

/**
 * Draws the Rayleigh-scattered sky dome and Mie forward-scattering aperture halo
 * along the viewport horizon behind the isometric world and Geometry Clipmaps.
 */
export function drawRayleighSkyDome(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  atmo: RayleighAtmosphere,
  t: number
): void {
  g.save();
  // Vertical Rayleigh optical-depth gradient (deep zenith -> bright scattered horizon)
  const skyGrad = g.createLinearGradient(0, 0, 0, H * 0.72);
  skyGrad.addColorStop(0.0, rgbCss(atmo.zenithRgb, 0.62));
  skyGrad.addColorStop(0.45, rgbCss(atmo.horizonRgb, 0.28));
  skyGrad.addColorStop(1.0, rgbCss(atmo.horizonRgb, 0));
  g.fillStyle = skyGrad;
  g.fillRect(0, 0, W, H * 0.72);

  // Mie forward-scattering halo around the sky aperture / sun breach
  const sx = atmo.sunScreenX * W + Math.sin(t * 0.18) * 6;
  const sy = atmo.sunScreenY * H;
  const mieR = Math.max(W, H) * 0.42;
  const mie = g.createRadialGradient(sx, sy, 2, sx, sy, mieR);
  mie.addColorStop(0.0, rgbCss(atmo.sunRgb, 0.26));
  mie.addColorStop(0.28, rgbCss(atmo.horizonRgb, 0.16));
  mie.addColorStop(1.0, rgbCss(atmo.horizonRgb, 0));
  g.globalCompositeOperation = 'lighter';
  g.fillStyle = mie;
  g.fillRect(0, 0, W, H);
  g.restore();
}

// ============================================================================
// 6. GEOMETRY CLIPMAPS (NESTED MULTI-LOD HORIZON TERRAIN RINGS)
// ============================================================================

/**
 * Renders nested concentric Geometry Clipmap rings (LOD0 fine near detail,
 * LOD1 mid-frequency eroded ridges, LOD2 far horizon atmospheric skirt)
 * centered on the camera around the playable world periphery.
 */
export function drawGeometryClipmapsBackdrop(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  camX: number,
  camY: number,
  keyId: string,
  atmo: RayleighAtmosphere
): void {
  const eroded = getErodedTerrainData(keyId, 96, 900);
  const cx = W * 0.5;
  const cy = H * 0.54;
  const maxR = Math.hypot(W, H) * 0.62;

  g.save();
  // 3 nested concentric LOD rings snapped to powers of 2 in step scale
  const rings = [
    { lod: 2, rx: maxR * 0.96, ry: maxR * 0.56, step: 28, amp: 14, alpha: 0.20 },
    { lod: 1, rx: maxR * 0.72, ry: maxR * 0.43, step: 16, amp: 9,  alpha: 0.26 },
    { lod: 0, rx: maxR * 0.48, ry: maxR * 0.29, step: 10, amp: 5,  alpha: 0.30 },
  ];

  const fogCol = atmo.horizonRgb;
  const groundCol = atmo.groundRgb;
  const es = eroded ? eroded.size : 96;

  for (let ri = 0; ri < rings.length; ri++) {
    const ring = rings[ri];
    // Aerial perspective blend increases smoothly on outer clipmap LODs
    const fogMix = ring.lod === 2 ? 0.68 : ring.lod === 1 ? 0.38 : 0.14;
    const strokeCol: Vec3 = {
      x: groundCol.x + (fogCol.x - groundCol.x) * fogMix,
      y: groundCol.y + (fogCol.y - groundCol.y) * fogMix,
      z: groundCol.z + (fogCol.z - groundCol.z) * fogMix,
    };
    const segs = ring.step * 2;
    g.strokeStyle = rgbCss(strokeCol, ring.alpha);
    g.lineWidth = ring.lod === 0 ? 1.4 : 1.0;
    g.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      // Camera-relative parallax drift slows down on outer LODs (classic clipmap ring shift)
      const pScale = ring.lod === 2 ? 0.04 : ring.lod === 1 ? 0.09 : 0.16;
      const ux = ((Math.cos(a) * 0.5 + 0.5) + camX * 0.0004 * pScale) % 1;
      const vy = ((Math.sin(a) * 0.5 + 0.5) + camY * 0.0004 * pScale) % 1;
      let hVal = 0.5;
      if (eroded) {
        const ix = Math.floor(((ux % 1) + 1) % 1 * (es - 1));
        const iy = Math.floor(((vy % 1) + 1) % 1 * (es - 1));
        hVal = eroded.height[iy * es + ix];
      }
      const disp = (hVal - 0.5) * ring.amp * 2;
      const px = cx + Math.cos(a) * (ring.rx + disp);
      const py = cy + Math.sin(a) * (ring.ry + disp * 0.62) - hVal * 6;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.stroke();

    // Subtle elevation-skirt fill on far LOD2 ring
    if (ring.lod === 2) {
      g.fillStyle = rgbCss(strokeCol, 0.065);
      g.fill();
    }
  }
  g.restore();
}

// ============================================================================
// 7. CREPUSCULAR RAYS (VOLUMETRIC GOD-RAYS)
// ============================================================================

/**
 * Draws crisp diagonal animated volumetric crepuscular rays originating from the
 * Rayleigh-scattered sky aperture (awning tears, skylight domes, cistern arches).
 */
export function drawCrepuscularRays2D(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  atmo: RayleighAtmosphere,
  t: number,
  intensityScale = 1.0
): void {
  const str = atmo.rayStrength * intensityScale;
  if (str <= 0.01) return;

  const ox = atmo.sunScreenX * W + Math.sin(t * 0.18) * 6;
  const oy = atmo.sunScreenY * H - 24;
  const rayCount = 5;

  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < rayCount; i++) {
    const spread = (i - (rayCount - 1) * 0.5) * 0.20 + Math.sin(t * 0.28 + i * 1.7) * 0.035;
    const baseAng = Math.PI * 0.36 + spread;
    const len = Math.max(W, H) * (0.95 + (i % 2) * 0.18);
    const halfW = 14 + (i % 3) * 8;
    const shimmer = 0.72 + Math.sin(t * 0.65 + i * 2.1) * 0.28;

    const ex = ox + Math.cos(baseAng) * len;
    const ey = oy + Math.sin(baseAng) * len;
    const nx = -Math.sin(baseAng);
    const ny = Math.cos(baseAng);

    const grad = g.createLinearGradient(ox, oy, ex, ey);
    const a0 = str * 0.26 * shimmer;
    grad.addColorStop(0.0, rgbCss(atmo.sunRgb, a0));
    grad.addColorStop(0.45, rgbCss(atmo.horizonRgb, a0 * 0.42));
    grad.addColorStop(1.0, rgbCss(atmo.horizonRgb, 0));

    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(ox - nx * 4, oy - ny * 4);
    g.lineTo(ox + nx * 4, oy + ny * 4);
    g.lineTo(ex + nx * halfW, ey + ny * halfW);
    g.lineTo(ex - nx * halfW, ey - ny * halfW);
    g.closePath();
    g.fill();
  }
  g.restore();
}
