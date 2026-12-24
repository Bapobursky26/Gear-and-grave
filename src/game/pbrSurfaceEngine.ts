/**
 * Gear & Grave — Procedural PBR Surface, Shadow & Planar Reflection Engine
 *
 * Generates and caches deterministic offscreen procedural maps (zero per-frame GC):
 * 1. Tileable FBM Value Noise (organic stone/wood/cloth/dust breakup)
 * 2. Sobel Finite-Difference Normal-Lit Relief Map (key-lit from top-left)
 * 3. Material-Aware Roughness Specular Map (matte mortar vs glossy wet/metal/marble)
 * 4. Crevice Ambient Occlusion (AO) Overlay Map (deepened cavities & seams)
 * 5. Soft Directional Penumbra Shadow Sprites (3-stage blurred radial falloff)
 * 6. Planar Rippled Water Reflection helper (clipped inverted silhouettes + lantern glints)
 */

export interface PlanarReflectionAnchor {
  x: number;
  y: number;
  r: number;
  h: number;
  color: string;
  alpha?: number;
  glow?: boolean;
}

export interface PbrFloorMapSet {
  noisePattern: CanvasPattern | null;
  normalPattern: CanvasPattern | null;
  roughnessPattern: CanvasPattern | null;
  aoPattern: CanvasPattern | null;
  noiseCanvas: HTMLCanvasElement;
  normalCanvas: HTMLCanvasElement;
  roughnessCanvas: HTMLCanvasElement;
  aoCanvas: HTMLCanvasElement;
}

export type PbrSurfaceStyle =
  | 'stone'
  | 'wet_stone'
  | 'marble'
  | 'iron_grate'
  | 'dirt'
  | 'prism'
  | 'cistern';

const _floorMapCache = new Map<string, PbrFloorMapSet>();
const MAX_FLOOR_MAP_CACHE = 18;

const _softShadowSprites = new Map<string, HTMLCanvasElement>();

function hash2i(x: number, y: number, period: number, seed: number): number {
  const px = ((x % period) + period) % period;
  const py = ((y % period) + period) % period;
  let h = (px * 374761393 + py * 668265263 + seed * 1442695041) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/** Tileable 2D value noise over [0, size) returning [0, 1]. */
function tileableValueNoise(x: number, y: number, cells: number, seed: number): number {
  const fx = x * cells;
  const fy = y * cells;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const tx = smoothstep(fx - x0);
  const ty = smoothstep(fy - y0);

  const a = hash2i(x0, y0, cells, seed);
  const b = hash2i(x0 + 1, y0, cells, seed);
  const c = hash2i(x0, y0 + 1, cells, seed);
  const d = hash2i(x0 + 1, y0 + 1, cells, seed);

  const ab = a + (b - a) * tx;
  const cd = c + (d - c) * tx;
  return ab + (cd - ab) * ty;
}

/** Tileable multi-octave FBM noise returning [0, 1]. */
export function sampleTileableFbm(u: number, v: number, baseCells = 8, seed = 1337): number {
  let sum = 0;
  let amp = 0.52;
  let norm = 0;
  let freq = baseCells;
  for (let o = 0; o < 4; o++) {
    sum += tileableValueNoise(u, v, freq, seed + o * 97) * amp;
    norm += amp;
    freq *= 2;
    amp *= 0.5;
  }
  return sum / Math.max(0.0001, norm);
}

function seedFromKey(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 9973 + 17;
}

function makeCanvas(size: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  return cv;
}

/**
 * Resolves a cached set of tileable PBR surface overlays (noise, normal relief, roughness, AO)
 * tailored to each biome / floor material style.
 */
export function getPbrFloorMaps(
  ctx: CanvasRenderingContext2D,
  style: PbrSurfaceStyle,
  palId: string,
  tileSize = 96
): PbrFloorMapSet | null {
  if (typeof document === 'undefined') return null;
  const key = `${style}|${palId}|${tileSize}`;
  const hit = _floorMapCache.get(key);
  if (hit) return hit;

  if (_floorMapCache.size >= MAX_FLOOR_MAP_CACHE) {
    const firstKey = _floorMapCache.keys().next().value;
    if (firstKey !== undefined) _floorMapCache.delete(firstKey);
  }

  const size = tileSize;
  const seed = seedFromKey(`${style}:${palId}`);
  const height = new Float32Array(size * size);
  const rough = new Float32Array(size * size);

  const isWet = style === 'wet_stone' || style === 'cistern';
  const isMetal = style === 'iron_grate';
  const isMarble = style === 'marble';
  const isPrism = style === 'prism';
  const isDirt = style === 'dirt';

  // 1. Build deterministic procedural heightfield & roughness map
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = y * size + x;
      const fbmCoarse = sampleTileableFbm(u, v, 4, seed);
      const fbmFine = sampleTileableFbm(u, v, 12, seed + 311);
      const grain = hash2i(x, y, size, seed + 701);

      let h = fbmCoarse * 0.56 + fbmFine * 0.34 + grain * 0.1;

      // Architectural micro-veins / facets per surface style
      if (isMarble) {
        const vein = Math.abs(Math.sin((u * 2 + v * 1 + fbmCoarse * 1.45) * Math.PI * 2));
        h = 0.58 + fbmFine * 0.16 - (1 - Math.min(1, vein * 3.5)) * 0.22;
      } else if (isPrism) {
        const facet = Math.abs(((u * 6 + fbmCoarse * 0.2) % 1) - 0.5) + Math.abs(((v * 6 + fbmFine * 0.12) % 1) - 0.5);
        h = 0.42 + facet * 0.45 + grain * 0.08;
      } else if (isMetal) {
        const rivet = ((x % 16 === 3 || x % 16 === 12) && (y % 16 === 3 || y % 16 === 12)) ? 0.25 : 0;
        const brush = Math.sin((y * 0.8 + fbmFine * 2.5) * Math.PI) * 0.06;
        h = 0.48 + fbmCoarse * 0.22 + brush + rivet + grain * 0.06;
      } else if (isDirt) {
        const pebble = fbmFine > 0.72 ? (fbmFine - 0.72) * 1.3 : 0;
        h = fbmCoarse * 0.48 + fbmFine * 0.32 + pebble + grain * 0.14;
      }

      height[idx] = Math.max(0, Math.min(1, h));

      // Roughness estimation: higher value = rougher (matte), lower = glossier (specular)
      let rVal = 0.78;
      if (isMarble) {
        rVal = 0.24 + (1 - h) * 0.26 + fbmFine * 0.12;
      } else if (isPrism) {
        rVal = 0.14 + fbmCoarse * 0.24;
      } else if (isMetal) {
        rVal = 0.28 + (1 - fbmCoarse) * 0.36; // brushed sheen + matte rust patches
      } else if (isWet) {
        const dampMask = Math.max(0, Math.min(1, (0.52 - fbmCoarse) * 3.2));
        rVal = 0.78 - dampMask * 0.62 + grain * 0.06;
      } else if (isDirt) {
        rVal = 0.86 + (1 - h) * 0.12;
      } else {
        rVal = 0.66 + (1 - h) * 0.24 + fbmFine * 0.08;
      }
      rough[idx] = Math.max(0.08, Math.min(0.98, rVal));
    }
  }

  // Light vector aligned with Gear & Grave unified top-left orthographic key light
  const lx = -0.56;
  const ly = -0.60;
  const lz = 0.57;
  const hx = lx * 0.5;
  const hy = ly * 0.5;
  const hz = (lz + 1) * 0.5;
  const hLen = Math.hypot(hx, hy, hz) || 1;
  const nhx = hx / hLen;
  const nhy = hy / hLen;
  const nhz = hz / hLen;

  const noiseCanvas = makeCanvas(size);
  const normalCanvas = makeCanvas(size);
  const roughnessCanvas = makeCanvas(size);
  const aoCanvas = makeCanvas(size);

  const nCtx = noiseCanvas.getContext('2d');
  const normCtx = normalCanvas.getContext('2d');
  const rCtx = roughnessCanvas.getContext('2d');
  const aoCtx = aoCanvas.getContext('2d');

  if (nCtx && normCtx && rCtx && aoCtx) {
    const noiseImg = nCtx.createImageData(size, size);
    const normImg = normCtx.createImageData(size, size);
    const roughImg = rCtx.createImageData(size, size);
    const aoImg = aoCtx.createImageData(size, size);

    const normalStrength = isDirt ? 3.2 : isMetal ? 2.8 : isMarble ? 1.5 : 2.35;

    for (let y = 0; y < size; y++) {
      const ym = (y - 1 + size) % size;
      const yp = (y + 1) % size;
      for (let x = 0; x < size; x++) {
        const xm = (x - 1 + size) % size;
        const xp = (x + 1) % size;
        const i = y * size + x;
        const p = i * 4;

        // --- Procedural Noise Grain (centered around 128 for soft-light / subtle alpha overlay) ---
        const hc = height[i];
        const grainVal = Math.round(92 + hc * 72);
        noiseImg.data[p] = grainVal;
        noiseImg.data[p + 1] = grainVal;
        noiseImg.data[p + 2] = Math.min(255, grainVal + (isWet || isPrism ? 6 : 2));
        noiseImg.data[p + 3] = 255;

        // --- Sobel Finite-Difference Normal Map -> Key-Light Relief Shading ---
        const hTL = height[ym * size + xm];
        const hT = height[ym * size + x];
        const hTR = height[ym * size + xp];
        const hL = height[y * size + xm];
        const hR = height[y * size + xp];
        const hBL = height[yp * size + xm];
        const hB = height[yp * size + x];
        const hBR = height[yp * size + xp];

        const dX = ((hTR + 2 * hR + hBR) - (hTL + 2 * hL + hBL)) * normalStrength;
        const dY = ((hBL + 2 * hB + hBR) - (hTL + 2 * hT + hTR)) * normalStrength;
        let nx = -dX;
        let ny = -dY;
        let nz = 1.0;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

        const ndotl = Math.max(0, Math.min(1, nx * lx + ny * ly + nz * lz));
        const relief = (ndotl - 0.57) * 2.1; // centered relief contrast
        if (relief >= 0) {
          normImg.data[p] = 255;
          normImg.data[p + 1] = isPrism ? 248 : 244;
          normImg.data[p + 2] = isWet || isPrism ? 255 : 228;
          normImg.data[p + 3] = Math.min(72, Math.round(relief * 48));
        } else {
          normImg.data[p] = 6;
          normImg.data[p + 1] = 10;
          normImg.data[p + 2] = 20;
          normImg.data[p + 3] = Math.min(82, Math.round(-relief * 58));
        }

        // --- Roughness-Driven Micro-Specular Sheen ---
        const rv = rough[i];
        const smoothness = 1 - rv;
        const shininess = 4 + smoothness * smoothness * 36;
        const ndoth = Math.max(0, nx * nhx + ny * nhy + nz * nhz);
        const spec = Math.pow(ndoth, shininess) * smoothness * (isWet || isPrism || isMetal ? 1.0 : 0.45);
        roughImg.data[p] = isMetal ? 245 : isPrism ? 205 : 228;
        roughImg.data[p + 1] = isMetal ? 236 : isPrism ? 244 : 238;
        roughImg.data[p + 2] = 255;
        roughImg.data[p + 3] = Math.min(108, Math.round(spec * 112));

        // --- Cavity Ambient Occlusion (AO) ---
        const avgNbr = (hTL + hT + hTR + hL + hR + hBL + hB + hBR) * 0.125;
        const cavity = Math.max(0, avgNbr - hc) * 3.8 + Math.max(0, 0.46 - hc) * 0.65;
        const aoAlpha = Math.max(0, Math.min(92, Math.round(cavity * 88 * (isMarble ? 0.55 : 1.0))));
        aoImg.data[p] = 2;
        aoImg.data[p + 1] = 5;
        aoImg.data[p + 2] = 14;
        aoImg.data[p + 3] = aoAlpha;
      }
    }

    nCtx.putImageData(noiseImg, 0, 0);
    normCtx.putImageData(normImg, 0, 0);
    rCtx.putImageData(roughImg, 0, 0);
    aoCtx.putImageData(aoImg, 0, 0);
  }

  const set: PbrFloorMapSet = {
    noisePattern: ctx.createPattern(noiseCanvas, 'repeat'),
    normalPattern: ctx.createPattern(normalCanvas, 'repeat'),
    roughnessPattern: ctx.createPattern(roughnessCanvas, 'repeat'),
    aoPattern: ctx.createPattern(aoCanvas, 'repeat'),
    noiseCanvas,
    normalCanvas,
    roughnessCanvas,
    aoCanvas,
  };
  _floorMapCache.set(key, set);
  return set;
}

/** Applies baked procedural noise + normal relief + roughness specular + crevice AO onto a floor rect. */
export function applyPbrFloorOverlays(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  style: PbrSurfaceStyle,
  palId: string,
  intensity = 1.0
): void {
  if (w <= 0 || h <= 0) return;
  const maps = getPbrFloorMaps(g, style, palId);
  if (!maps) return;

  g.save();
  // 1. Procedural surface noise (organic breakup across flat tiles)
  if (maps.noisePattern) {
    g.globalCompositeOperation = 'soft-light';
    g.globalAlpha = Math.min(0.42, 0.24 * intensity);
    g.fillStyle = maps.noisePattern;
    g.fillRect(x, y, w, h);
  }
  // 2. Sobel normal-map directional relief
  if (maps.normalPattern) {
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = Math.min(0.75, 0.56 * intensity);
    g.fillStyle = maps.normalPattern;
    g.fillRect(x, y, w, h);
  }
  // 3. Crevice ambient occlusion darkening
  if (maps.aoPattern) {
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = Math.min(0.8, 0.62 * intensity);
    g.fillStyle = maps.aoPattern;
    g.fillRect(x, y, w, h);
  }
  // 4. Roughness-modulated micro-specular glints
  if (maps.roughnessPattern) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(0.55, 0.34 * intensity);
    g.fillStyle = maps.roughnessPattern;
    g.fillRect(x, y, w, h);
  }
  g.restore();
}

/**
 * Returns a cached radial soft-penumbra shadow sprite for smooth directional contact shadows
 * with zero per-frame gradient allocation.
 */
export function getSoftShadowSprite(tint: 'dark' | 'contact' | 'warm' = 'dark'): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const hit = _softShadowSprites.get(tint);
  if (hit) return hit;

  const size = 64;
  const cv = makeCanvas(size);
  const ctx = cv.getContext('2d');
  if (!ctx) return null;

  const cx = size / 2;
  const cy = size / 2;
  const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, cx);
  if (tint === 'contact') {
    grd.addColorStop(0.0, 'rgba(2, 4, 10, 0.92)');
    grd.addColorStop(0.45, 'rgba(3, 6, 14, 0.62)');
    grd.addColorStop(0.78, 'rgba(4, 8, 18, 0.18)');
    grd.addColorStop(1.0, 'rgba(4, 8, 18, 0.0)');
  } else if (tint === 'warm') {
    grd.addColorStop(0.0, 'rgba(18, 10, 12, 0.72)');
    grd.addColorStop(0.55, 'rgba(12, 8, 14, 0.34)');
    grd.addColorStop(1.0, 'rgba(6, 6, 12, 0.0)');
  } else {
    grd.addColorStop(0.0, 'rgba(3, 7, 16, 0.78)');
    grd.addColorStop(0.5, 'rgba(4, 8, 18, 0.48)');
    grd.addColorStop(0.82, 'rgba(4, 8, 18, 0.14)');
    grd.addColorStop(1.0, 'rgba(4, 8, 18, 0.0)');
  }
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, size, size);

  _softShadowSprites.set(tint, cv);
  return cv;
}

/**
 * Renders an animated, horizontally rippled planar reflection inside an elliptical puddle/water pool.
 * Reflects ambient sky sheen, Fresnel edge brighten, and any nearby entity/lantern anchors.
 */
export function drawPlanarPuddleReflection(
  g: CanvasRenderingContext2D,
  mx: number,
  my: number,
  w: number,
  h: number,
  t: number,
  seed: number,
  waterColor: string,
  skyTint: string,
  anchors?: PlanarReflectionAnchor[]
): void {
  const rx = w * 0.5;
  const ry = h * 0.5;
  if (rx <= 1 || ry <= 1) return;

  g.save();
  // Clip to puddle ellipse
  g.beginPath();
  g.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
  g.clip();

  // Base deep water bed tint + top-to-bottom sky mirror gradient
  const bed = g.createLinearGradient(mx, my - ry, mx, my + ry);
  bed.addColorStop(0, skyTint);
  bed.addColorStop(0.55, waterColor);
  bed.addColorStop(1, 'rgba(4, 10, 20, 0.62)');
  g.globalAlpha = 0.62;
  g.fillStyle = bed;
  g.fillRect(mx - rx, my - ry, w, h);

  // Rippled planar reflections of nearby entities / lanterns / glowing spells
  if (anchors && anchors.length > 0) {
    const reachX = rx + 26;
    const reachY = ry + 64;
    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      if (Math.abs(a.x - mx) > reachX || a.y > my + ry + 18 || a.y < my - reachY) continue;
      // Inverted reflection position mirrored vertically across the puddle waterline
      const distY = Math.max(0, my - a.y);
      const refY = my + distY * 0.32 + 2;
      const refW = Math.max(4, a.r * (a.glow ? 1.55 : 0.95));
      const refH = Math.max(6, a.h * 0.42);
      const baseAlpha = (a.alpha ?? 0.34) * Math.max(0.2, 1 - distY / reachY);

      const strips = a.glow ? 5 : 4;
      const stripH = refH / strips;
      g.fillStyle = a.color;
      for (let s = 0; s < strips; s++) {
        const wave = Math.sin(t * 3.4 + seed + s * 1.45 + a.x * 0.08) * (1.2 + s * 0.55);
        const taper = 1 - s / (strips + 1.2);
        g.globalAlpha = baseAlpha * taper * (a.glow ? 0.58 : 0.44);
        g.beginPath();
        g.ellipse(
          a.x + wave,
          refY + s * stripH,
          refW * (0.72 + s * 0.12),
          Math.max(1.2, stripH * 0.8),
          0,
          0,
          Math.PI * 2
        );
        g.fill();
      }
    }
  }

  // Animated diagonal sky/Fresnel ripple streaks across water surface
  g.globalCompositeOperation = 'lighter';
  const streakCount = Math.min(4, Math.max(2, Math.floor(w / 14)));
  for (let i = 0; i < streakCount; i++) {
    const sy = my - ry * 0.65 + (i / Math.max(1, streakCount - 1)) * (ry * 1.25);
    const waveX = Math.sin(t * 2.1 + seed * 1.3 + i * 1.9) * (rx * 0.22);
    const sw = Math.max(4, rx * (0.45 - i * 0.05));
    g.fillStyle = skyTint;
    g.globalAlpha = 0.12 + 0.05 * Math.sin(t * 3.1 + seed + i);
    g.fillRect(mx - sw * 0.5 + waveX, sy, sw, 1.3);
  }

  // Subtle concentric raindrop ripple ring
  const ripPhase = (t * 0.68 + seed * 0.37) % 1;
  if (ripPhase < 0.88) {
    g.strokeStyle = 'rgba(220, 244, 255, 0.32)';
    g.globalAlpha = (1 - ripPhase / 0.88) * 0.26;
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(
      mx + Math.sin(seed * 7.1) * rx * 0.24,
      my + Math.cos(seed * 5.3) * ry * 0.2,
      Math.max(1.5, rx * 0.55 * ripPhase),
      Math.max(1.0, ry * 0.55 * ripPhase),
      0,
      0,
      Math.PI * 2
    );
    g.stroke();
  }

  // Specular Fresnel glancing meniscus rim
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(218, 242, 255, 0.42)';
  g.globalAlpha = 0.28 + Math.sin(t * 2.4 + seed) * 0.08;
  g.lineWidth = 1.25;
  g.beginPath();
  g.ellipse(mx, my, rx - 0.6, ry - 0.6, 0, 0, Math.PI * 2);
  g.stroke();

  g.restore();
}

export function clearPbrSurfaceCaches(): void {
  _floorMapCache.clear();
  _softShadowSprites.clear();
}
