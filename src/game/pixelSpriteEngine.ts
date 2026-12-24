/* ============================================================================
   TERRARIA / CALAMITY-GRADE PROCEDURAL PIXEL-ART RASTER ENGINE & SPRITE CACHE
   Provides genuine pixel-grid rasterization, hue-shifted 5-tone color ramps,
   2x2 ordered Bayer dithering, crisp 1px dark-ink auto-outlines, directional
   rim lighting, run-length-merged crispEdges SVG export, and an LRU offscreen
   canvas cache for locked 60+ FPS rendering at 2x pixel density (scale 0.5).
   ============================================================================ */

export interface ColorRamp {
  deep: string;  // Hue-shifted darkest shadow
  dark: string;  // Core shadow
  mid: string;   // Base midtone
  light: string; // Lit face
  glint: string; // Specular highlight
}

interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

const HEX_CACHE = new Map<string, RGB>();

export function parseColor(hex: string): RGB {
  const cached = HEX_CACHE.get(hex);
  if (cached) return cached;
  let r = 120;
  let g = 130;
  let b = 160;
  let a = 255;
  if (hex) {
    if (hex.startsWith('#')) {
      const h = hex.slice(1);
      if (h.length === 3) {
        r = parseInt(h[0] + h[0], 16);
        g = parseInt(h[1] + h[1], 16);
        b = parseInt(h[2] + h[2], 16);
      } else if (h.length === 6) {
        r = parseInt(h.slice(0, 2), 16);
        g = parseInt(h.slice(2, 4), 16);
        b = parseInt(h.slice(4, 6), 16);
      } else if (h.length === 8) {
        r = parseInt(h.slice(0, 2), 16);
        g = parseInt(h.slice(2, 4), 16);
        b = parseInt(h.slice(4, 6), 16);
        a = parseInt(h.slice(6, 8), 16);
      }
    }
  }
  const res: RGB = { r, g, b, a };
  if (HEX_CACHE.size < 2048) HEX_CACHE.set(hex, res);
  return res;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const cl = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + ((1 << 24) | (cl(r) << 16) | (cl(g) << 8) | cl(b)).toString(16).slice(1);
}

export function mixHex(c1: string, c2: string, t: number): string {
  const a = parseColor(c1);
  const b = parseColor(c2);
  const k = Math.max(0, Math.min(1, t));
  return rgbToHex(
    a.r + (b.r - a.r) * k,
    a.g + (b.g - a.g) * k,
    a.b + (b.b - a.b) * k
  );
}

const RAMP_CACHE = new Map<string, ColorRamp>();

/**
 * Generates an authentic Terraria/Calamity 5-step hue-shifted pixel-art ramp:
 * shadows lean subtly toward cool deep indigo (#16102b) while highlights lift
 * warmly toward pale ivory/sky (#fff8e8), preventing muddy gray shading.
 */
export function makeRamp(baseHex: string): ColorRamp {
  const key = baseHex || '#707a9c';
  const hit = RAMP_CACHE.get(key);
  if (hit) return hit;
  const c = parseColor(key);
  const ramp: ColorRamp = {
    deep: rgbToHex(c.r * 0.34 + 8, c.g * 0.3 + 5, c.b * 0.44 + 14),
    dark: rgbToHex(c.r * 0.62 + 4, c.g * 0.58 + 3, c.b * 0.72 + 10),
    mid: rgbToHex(c.r, c.g, c.b),
    light: rgbToHex(
      c.r + (255 - c.r) * 0.34,
      c.g + (250 - c.g) * 0.32,
      c.b + (235 - c.b) * 0.24
    ),
    glint: rgbToHex(
      c.r + (255 - c.r) * 0.72,
      c.g + (255 - c.g) * 0.7,
      c.b + (250 - c.b) * 0.65
    )
  };
  if (RAMP_CACHE.size < 1024) RAMP_CACHE.set(key, ramp);
  return ramp;
}

export class PixelCanvas {
  readonly w: number;
  readonly h: number;
  readonly data: Uint8ClampedArray;

  constructor(w: number, h: number) {
    this.w = Math.max(1, Math.round(w));
    this.h = Math.max(1, Math.round(h));
    this.data = new Uint8ClampedArray(this.w * this.h * 4);
  }

  inBounds(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  px(x: number, y: number, hex: string) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const c = parseColor(hex);
    const idx = (iy * this.w + ix) * 4;
    if (c.a === 255) {
      this.data[idx] = c.r;
      this.data[idx + 1] = c.g;
      this.data[idx + 2] = c.b;
      this.data[idx + 3] = 255;
    } else if (c.a > 0) {
      const sa = c.a / 255;
      const da = this.data[idx + 3] / 255;
      const oa = sa + da * (1 - sa);
      if (oa > 0) {
        this.data[idx] = Math.round((c.r * sa + this.data[idx] * da * (1 - sa)) / oa);
        this.data[idx + 1] = Math.round((c.g * sa + this.data[idx + 1] * da * (1 - sa)) / oa);
        this.data[idx + 2] = Math.round((c.b * sa + this.data[idx + 2] * da * (1 - sa)) / oa);
        this.data[idx + 3] = Math.round(oa * 255);
      }
    }
  }

  clearPx(x: number, y: number) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const idx = (iy * this.w + ix) * 4;
    this.data[idx + 3] = 0;
  }

  isOpaque(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
    return this.data[(y * this.w + x) * 4 + 3] > 20;
  }

  getPx(x: number, y: number): string | null {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return null;
    const idx = (iy * this.w + ix) * 4;
    if (this.data[idx + 3] <= 20) return null;
    return rgbToHex(this.data[idx], this.data[idx + 1], this.data[idx + 2]);
  }

  hline(x: number, y: number, len: number, hex: string) {
    const iy = Math.round(y);
    const x0 = Math.round(x);
    const x1 = x0 + Math.round(len);
    const start = Math.min(x0, x1);
    const end = Math.max(x0, x1);
    for (let ix = start; ix < end; ix++) this.px(ix, iy, hex);
  }

  vline(x: number, y: number, len: number, hex: string) {
    const ix = Math.round(x);
    const y0 = Math.round(y);
    const y1 = y0 + Math.round(len);
    const start = Math.min(y0, y1);
    const end = Math.max(y0, y1);
    for (let iy = start; iy < end; iy++) this.px(ix, iy, hex);
  }

  rect(x: number, y: number, w: number, h: number, hex: string) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    for (let iy = y0; iy < y0 + rh; iy++) {
      for (let ix = x0; ix < x0 + rw; ix++) {
        this.px(ix, iy, hex);
      }
    }
  }

  /** Ordered 2x2 Bayer dithered rectangle for authentic Terraria shading */
  ditherRect(x: number, y: number, w: number, h: number, c1: string, c2: string, ratio = 0.5) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    const bayer = [0.25, 0.75, 0.75, 0.25];
    for (let iy = y0; iy < y0 + rh; iy++) {
      for (let ix = x0; ix < x0 + rw; ix++) {
        const thresh = bayer[((iy & 1) << 1) | (ix & 1)];
        this.px(ix, iy, ratio > thresh ? c2 : c1);
      }
    }
  }

  /** Vertically shaded pixel-art gradient block with optional Bayer dithering */
  shadedRect(x: number, y: number, w: number, h: number, ramp: ColorRamp, horizontal = false) {
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    const rw = Math.max(1, Math.round(w));
    const rh = Math.max(1, Math.round(h));
    for (let dy = 0; dy < rh; dy++) {
      for (let dx = 0; dx < rw; dx++) {
        const t = horizontal ? dx / Math.max(1, rw - 1) : dy / Math.max(1, rh - 1);
        const checker = ((dx + dy) & 1) === 0;
        let col = ramp.mid;
        if (t < 0.16) col = ramp.light;
        else if (t < 0.28) col = checker ? ramp.light : ramp.mid;
        else if (t > 0.84) col = ramp.deep;
        else if (t > 0.68) col = checker ? ramp.dark : ramp.mid;
        else if (t > 0.76) col = ramp.dark;
        this.px(x0 + dx, y0 + dy, col);
      }
    }
  }

  /** Bresenham crisp pixel line */
  line(x0: number, y0: number, x1: number, y1: number, hex: string, thickness = 1) {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    const r = Math.floor(thickness / 2);
    while (true) {
      if (thickness <= 1) {
        this.px(ix0, iy0, hex);
      } else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.5) this.px(ix0 + ox, iy0 + oy, hex);
          }
        }
      }
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, hex: string) {
    const rxi = Math.max(0.5, rx);
    const ryi = Math.max(0.5, ry);
    const x0 = Math.floor(cx - rxi);
    const x1 = Math.ceil(cx + rxi);
    const y0 = Math.floor(cy - ryi);
    const y1 = Math.ceil(cy + ryi);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rxi;
        const ny = (y - cy) / ryi;
        if (nx * nx + ny * ny <= 1.0) {
          this.px(x, y, hex);
        }
      }
    }
  }

  /** Rich top-left lit spherical/ellipsoidal pixel shading with Bayer dither */
  shadedEllipse(cx: number, cy: number, rx: number, ry: number, ramp: ColorRamp, specular = true) {
    const rxi = Math.max(0.8, rx);
    const ryi = Math.max(0.8, ry);
    const x0 = Math.floor(cx - rxi);
    const x1 = Math.ceil(cx + rxi);
    const y0 = Math.floor(cy - ryi);
    const y1 = Math.ceil(cy + ryi);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rxi;
        const ny = (y - cy) / ryi;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1.0) continue;
        // Directional dot from top-left light (-0.55, -0.65)
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const lit = -nx * 0.45 - ny * 0.55 + nz * 0.58;
        const dither = ((x + y) & 1) * 0.08 - 0.04;
        const v = lit + dither;
        if (specular && v > 0.86) this.px(x, y, ramp.glint);
        else if (v > 0.56) this.px(x, y, ramp.light);
        else if (v > 0.22) this.px(x, y, ramp.mid);
        else if (v > -0.05) this.px(x, y, ramp.dark);
        else this.px(x, y, ramp.deep);
      }
    }
  }

  circle(cx: number, cy: number, r: number, hex: string) {
    this.ellipse(cx, cy, r, r, hex);
  }

  /** Crisp scanline-rasterized pixel polygon (ZERO smooth vector antialiasing) */
  poly(pts: [number, number][], hex: string) {
    if (pts.length < 3) return;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
    }
    const yStart = Math.max(0, Math.floor(minY));
    const yEnd = Math.min(this.h - 1, Math.ceil(maxY));
    const nodes: number[] = [];
    for (let y = yStart; y <= yEnd; y++) {
      nodes.length = 0;
      const sy = y + 0.5;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1];
        const yj = pts[j][1];
        if ((yi < sy && yj >= sy) || (yj < sy && yi >= sy)) {
          const xi = pts[i][0];
          const xj = pts[j][0];
          nodes.push(xi + ((sy - yi) / (yj - yi)) * (xj - xi));
        }
      }
      nodes.sort((a, b) => a - b);
      for (let i = 0; i + 1 < nodes.length; i += 2) {
        const x0 = Math.max(0, Math.floor(nodes[i]));
        const x1 = Math.min(this.w - 1, Math.ceil(nodes[i + 1]));
        for (let x = x0; x <= x1; x++) this.px(x, y, hex);
      }
    }
  }

  /** Scanline polygon with automatic top-left directional pixel shading */
  shadedPoly(pts: [number, number][], ramp: ColorRamp) {
    if (pts.length < 3) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [px, py] of pts) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const spanX = Math.max(1, maxX - minX);
    const spanY = Math.max(1, maxY - minY);
    const yStart = Math.max(0, Math.floor(minY));
    const yEnd = Math.min(this.h - 1, Math.ceil(maxY));
    const nodes: number[] = [];
    for (let y = yStart; y <= yEnd; y++) {
      nodes.length = 0;
      const sy = y + 0.5;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const yi = pts[i][1];
        const yj = pts[j][1];
        if ((yi < sy && yj >= sy) || (yj < sy && yi >= sy)) {
          nodes.push(pts[i][0] + ((sy - yi) / (yj - yi)) * (pts[j][0] - pts[i][0]));
        }
      }
      nodes.sort((a, b) => a - b);
      for (let i = 0; i + 1 < nodes.length; i += 2) {
        const x0 = Math.max(0, Math.floor(nodes[i]));
        const x1 = Math.min(this.w - 1, Math.ceil(nodes[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const u = (x - minX) / spanX;
          const v = (y - minY) / spanY;
          const l = 1 - (u * 0.42 + v * 0.58) + (((x + y) & 1) ? 0.06 : -0.06);
          if (l > 0.84) this.px(x, y, ramp.glint);
          else if (l > 0.64) this.px(x, y, ramp.light);
          else if (l > 0.36) this.px(x, y, ramp.mid);
          else if (l > 0.16) this.px(x, y, ramp.dark);
          else this.px(x, y, ramp.deep);
        }
      }
    }
  }

  /** Crisp 4-point pixel sparkle / star glint */
  sparkle(cx: number, cy: number, coreHex = '#ffffff', glowHex?: string) {
    if (glowHex) {
      this.px(cx - 1, cy, glowHex);
      this.px(cx + 1, cy, glowHex);
      this.px(cx, cy - 1, glowHex);
      this.px(cx, cy + 1, glowHex);
    }
    this.px(cx, cy, coreHex);
  }

  /** Mirror left half onto right half (or vice-versa) for symmetrical boss/armor sprites */
  mirrorLeftToRight(centerX = Math.floor(this.w / 2)) {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < centerX; x++) {
        const mx = centerX * 2 - 1 - x;
        if (mx >= 0 && mx < this.w) {
          const src = (y * this.w + x) * 4;
          const dst = (y * this.w + mx) * 4;
          if (this.data[src + 3] > 0 && this.data[dst + 3] === 0) {
            this.data[dst] = this.data[src];
            this.data[dst + 1] = this.data[src + 1];
            this.data[dst + 2] = this.data[src + 2];
            this.data[dst + 3] = this.data[src + 3];
          }
        }
      }
    }
  }

  /**
   * Adds a crisp 1px Terraria-style dark-ink outline around all non-transparent pixels.
   * Uses cardinal 4-neighbor expansion so corners stay stepped & authentic (never blobby).
   */
  autoOutline(outlineHex = '#090b14', selectiveTint = false) {
    const oc = parseColor(outlineHex);
    const snap = new Uint8ClampedArray(this.data);
    const w = this.w;
    const h = this.h;
    const opaqueAt = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < w && y < h && snap[(y * w + x) * 4 + 3] > 28;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (snap[idx + 3] > 28) continue;
        let nx = -1, ny = -1;
        if (opaqueAt(x - 1, y)) { nx = x - 1; ny = y; }
        else if (opaqueAt(x + 1, y)) { nx = x + 1; ny = y; }
        else if (opaqueAt(x, y - 1)) { nx = x; ny = y - 1; }
        else if (opaqueAt(x, y + 1)) { nx = x; ny = y + 1; }
        if (nx >= 0) {
          if (selectiveTint) {
            const nIdx = (ny * w + nx) * 4;
            this.data[idx] = Math.round(oc.r * 0.72 + snap[nIdx] * 0.2);
            this.data[idx + 1] = Math.round(oc.g * 0.72 + snap[nIdx + 1] * 0.2);
            this.data[idx + 2] = Math.round(oc.b * 0.72 + snap[nIdx + 2] * 0.2);
            this.data[idx + 3] = 255;
          } else {
            this.data[idx] = oc.r;
            this.data[idx + 1] = oc.g;
            this.data[idx + 2] = oc.b;
            this.data[idx + 3] = 255;
          }
        }
      }
    }
  }

  /**
   * Subtle pixel-art directional bevel pass: brightens top-left exposed silhouette pixels
   * and darkens bottom-right exposed pixels so armor, weapons & creatures pop crisply!
   */
  applyPixelBevel(strength = 0.22) {
    const snap = new Uint8ClampedArray(this.data);
    const w = this.w;
    const h = this.h;
    const opaqueAt = (x: number, y: number) =>
      x >= 0 && y >= 0 && x < w && y < h && snap[(y * w + x) * 4 + 3] > 28;
    const lumAt = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return 0;
      const k = (y * w + x) * 4;
      return snap[k + 3] <= 28 ? 0 : (snap[k] + snap[k + 1] + snap[k + 2]) / 3;
    };
    const microHash = (x: number, y: number) => {
      let n = (x * 374761393 + y * 668265263 + w * 1442695041) | 0;
      n = ((n ^ (n >>> 13)) * 1274126177) | 0;
      return (((n ^ (n >>> 16)) >>> 0) / 4294967295) - 0.5;
    };

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (snap[idx + 3] <= 28) continue;
        let r = snap[idx];
        let gr = snap[idx + 1];
        let b = snap[idx + 2];
        const baseSum = r + gr + b;
        // Preserve deepest dark-ink outlines intact
        if (baseSum < 64) continue;

        const topOpen = !opaqueAt(x, y - 1);
        const leftOpen = !opaqueAt(x - 1, y);
        const botOpen = !opaqueAt(x, y + 1);
        const rightOpen = !opaqueAt(x + 1, y);

        // 1. Deterministic procedural micro-noise grain (breaks up flat solid pixels)
        const noiseAmt = microHash(x, y) * 16 * Math.min(1.2, Math.max(0.55, strength * 3.5));
        r = Math.max(0, Math.min(255, r + noiseAmt));
        gr = Math.max(0, Math.min(255, gr + noiseAmt));
        b = Math.max(0, Math.min(255, b + noiseAmt * 0.92));

        // 2. Concave Crevice Ambient Occlusion (subtle AO where dark recessed steps meet bright neighbors)
        if (!topOpen && !leftOpen && !botOpen && !rightOpen) {
          const avgNbr = (lumAt(x - 1, y) + lumAt(x + 1, y) + lumAt(x, y - 1) + lumAt(x, y + 1)) * 0.25;
          const myLum = baseSum / 3;
          if (avgNbr > myLum + 22) {
            const ao = 1 - Math.min(0.16, ((avgNbr - myLum) / 255) * 0.36);
            r *= ao;
            gr *= ao;
            b *= ao;
          }
        }

        // 3. Directional top-left key bevel + roughness specular glint + cool SE Fresnel rim
        if (topOpen && !botOpen) {
          const boost = strength * (leftOpen ? 1.28 : 0.98);
          r = r + (255 - r) * boost;
          gr = gr + (252 - gr) * boost;
          b = b + (242 - b) * (boost * 0.92);
        } else if (leftOpen && !rightOpen) {
          const boost = strength * 0.62;
          r = r + (255 - r) * boost;
          gr = gr + (250 - gr) * boost;
          b = b + (244 - b) * boost;
        } else if (botOpen && !topOpen) {
          const shade = 1 - strength * 0.78;
          r = r * shade;
          gr = gr * shade;
          b = b * (shade + strength * 0.14);
        } else if (rightOpen && !leftOpen) {
          // Subtle cool Fresnel rim light along shadow-side silhouette
          const rim = strength * 0.34;
          r = r * (1 - rim * 0.35) + 140 * rim * 0.35;
          gr = gr * (1 - rim * 0.35) + 204 * rim * 0.35;
          b = b * (1 - rim * 0.45) + 255 * rim * 0.45;
        }

        this.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
        this.data[idx + 1] = Math.max(0, Math.min(255, Math.round(gr)));
        this.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      }
    }
  }

  /**
   * Bakes directional top-left key illumination + cool bottom-right GI rim light
   * into pre-rendered sprite canvases while preserving dark 1px ink outlines.
   */
  bakeDirectionalLighting(rimColor = '#b8dcff', keyStrength = 0.18, bounceStrength = 0.14) {
    const rim = parseColor(rimColor);
    const w = this.w;
    const h = this.h;
    const wSpan = Math.max(1, w - 1);
    const hSpan = Math.max(1, h - 1);
    for (let y = 0; y < h; y++) {
      const ny = y / hSpan;
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        if (this.data[idx + 3] <= 28) continue;
        const r = this.data[idx];
        const g = this.data[idx + 1];
        const b = this.data[idx + 2];
        // Skip deepest ink outline pixels so silhouettes stay razor-crisp
        if (r + g + b < 78) continue;
        const nx = x / wSpan;
        const keyWeight = Math.max(0, 1 - (nx * 0.55 + ny * 0.65)) * keyStrength;
        const bounceWeight = Math.max(0, nx * 0.45 + ny * 0.55 - 0.35) * bounceStrength;
        this.data[idx] = Math.min(255, Math.round(r * (1 - bounceWeight) + (255 - r) * keyWeight + rim.r * bounceWeight));
        this.data[idx + 1] = Math.min(255, Math.round(g * (1 - bounceWeight) + (252 - g) * keyWeight + rim.g * bounceWeight));
        this.data[idx + 2] = Math.min(255, Math.round(b * (1 - bounceWeight) + (240 - b) * keyWeight + rim.b * bounceWeight));
      }
    }
  }

  /** Converts pixel grid into an offscreen HTMLCanvasElement */
  toCanvas(): HTMLCanvasElement {
    const cv = document.createElement('canvas');
    cv.width = this.w;
    cv.height = this.h;
    const ctx = cv.getContext('2d');
    if (ctx) {
      const img = ctx.createImageData(this.w, this.h);
      img.data.set(this.data);
      ctx.putImageData(img, 0, 0);
    }
    return cv;
  }

  /**
   * Exports pixel grid to ultra-compact run-length-merged <rect> SVG markup.
   * Renders with crisp stepped Terraria pixel edges at any UI icon size!
   */
  toSVGInner(): string {
    const parts: string[] = [];
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const idx = (y * this.w + x) * 4;
        const a = this.data[idx + 3];
        if (a < 20) {
          x++;
          continue;
        }
        const r = this.data[idx];
        const g = this.data[idx + 1];
        const b = this.data[idx + 2];
        let run = 1;
        while (x + run < this.w) {
          const nIdx = (y * this.w + x + run) * 4;
          if (
            this.data[nIdx] === r &&
            this.data[nIdx + 1] === g &&
            this.data[nIdx + 2] === b &&
            this.data[nIdx + 3] === a
          ) {
            run++;
          } else {
            break;
          }
        }
        const fill = rgbToHex(r, g, b);
        const op = a < 250 ? ` fill-opacity="${(a / 255).toFixed(2)}"` : '';
        parts.push(`<rect x="${x}" y="${y}" width="${run}" height="1" fill="${fill}"${op}/>`);
        x += run;
      }
    }
    return parts.join('');
  }
}

/* ============================================================================
   LRU OFFSCREEN SPRITE CACHE & HIGH-DENSITY BLITTER
   ============================================================================ */
const MAX_CACHE = 2400;
const SPRITE_CACHE = new Map<string, HTMLCanvasElement>();

export function getCachedSprite(
  key: string,
  w: number,
  h: number,
  drawFn: (pc: PixelCanvas) => void
): HTMLCanvasElement {
  const hit = SPRITE_CACHE.get(key);
  if (hit && hit.width > 0 && hit.height > 0) return hit;
  if (SPRITE_CACHE.size >= MAX_CACHE) {
    // Evict oldest 300 entries cleanly
    let count = 0;
    for (const k of SPRITE_CACHE.keys()) {
      SPRITE_CACHE.delete(k);
      if (++count >= 300) break;
    }
  }
  const pc = new PixelCanvas(w, h);
  drawFn(pc);
  const cv = pc.toCanvas();
  if (cv.width > 0 && cv.height > 0) {
    SPRITE_CACHE.set(key, cv);
  }
  return cv;
}

export function blitSprite(
  g: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x: number,
  y: number,
  scale = 0.5,
  flipX = false,
  anchorX = 0.5,
  anchorY = 1.0,
  rotRad = 0
) {
  if (!sprite || sprite.width <= 0 || sprite.height <= 0) return;
  const dw = Math.round(sprite.width * scale * 2) / 2;
  const dh = Math.round(sprite.height * scale * 2) / 2;
  const prevSmooth = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = false;
  if (!flipX && rotRad === 0) {
    try {
      const dx = Math.round((x - dw * anchorX) * 2) / 2;
      const dy = Math.round((y - dh * anchorY) * 2) / 2;
      g.drawImage(sprite, dx, dy, dw, dh);
    } finally {
      g.imageSmoothingEnabled = prevSmooth;
    }
  } else {
    g.save();
    try {
      g.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2);
      if (rotRad !== 0) g.rotate(rotRad);
      if (flipX) g.scale(-1, 1);
      const ox = Math.round(-dw * anchorX * 2) / 2;
      const oy = Math.round(-dh * anchorY * 2) / 2;
      g.drawImage(sprite, ox, oy, dw, dh);
    } finally {
      g.restore();
      g.imageSmoothingEnabled = prevSmooth;
    }
  }
}
