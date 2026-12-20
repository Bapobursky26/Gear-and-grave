/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Isometric Projection Math, 2.5D Elevation/Stairs,
 * Dynamic Lighting & Global Illumination, LODs, Pixel-Snapping, and 2-Bone IK.
 *
 * Designed for zero per-frame garbage collection in hot draw loops while
 * enforcing strict 2:1 dimetric geometry (~26.565 deg), orthographic invariants,
 * vertex-attenuated tiles, ambient occlusion, and grounded foot IK.
 */

import type { IsoBiomePalette } from './isoWorld';
import type { GraphicsPreset } from './perfBudgets';

// ============================================================================
// 1. DIMETRIC (2:1) & ORTHOGRAPHIC PROJECTION CONSTANTS
// ============================================================================

/** True 2:1 pixel-stepped dimetric slope: atan(0.5) ≈ 26.565° */
export const DIMETRIC_SLOPE = 0.5;
export const DIMETRIC_ANGLE_RAD = Math.atan(DIMETRIC_SLOPE);
export const DIMETRIC_COS = Math.cos(DIMETRIC_ANGLE_RAD); // ~0.894427
export const DIMETRIC_SIN = Math.sin(DIMETRIC_ANGLE_RAD); // ~0.447214

/** Orthographic / parallel top-left key light cast shadow vector (scale-invariant) */
export const ORTHO_SHADOW_DX = 0.36;
export const ORTHO_SHADOW_DY = 0.22;

/** Convert Cartesian floor coordinates to crisp 2:1 dimetric screen diamond grid. */
export function worldToDimetric(x: number, y: number): { u: number; v: number } {
  return {
    u: x - y,
    v: (x + y) * DIMETRIC_SLOPE
  };
}

/** Inverse 2:1 dimetric transform back into planar world space. */
export function dimetricToWorld(u: number, v: number): { x: number; y: number } {
  const sum = v / DIMETRIC_SLOPE;
  return {
    x: (u + sum) * 0.5,
    y: (sum - u) * 0.5
  };
}

/**
 * Pixel-snaps camera coordinates to the physical device texel grid so
 * 2:1 dimetric tile seams and 1px ink outlines stay razor-sharp without swim.
 */
export function snapCameraToRenderGrid(
  camX: number,
  camY: number,
  totalScale: number
): { camX: number; camY: number } {
  const s = Math.max(1, totalScale || 1);
  return {
    camX: Math.round(camX * s) / s,
    camY: Math.round(camY * s) / s
  };
}

/**
 * Draws a crisp 2:1 dimetric diamond tile with 4-corner vertex-attenuated shading
 * (top-left lit, bottom-right cooled) and 2:1 bevel edges. Runs in static floor bakes.
 */
export function drawDimetricDiamondTile(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  cornerLuma: [number, number, number, number], // [North, East, South, West] in -0.25..+0.25
  fillCol: string,
  mortarCol: string,
  accentStroke?: string
): void {
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const hw = Math.round(halfW);
  const hh = Math.round(halfH);

  // Outer stepped 2:1 dimetric diamond
  g.fillStyle = fillCol;
  g.beginPath();
  g.moveTo(ix, iy - hh);
  g.lineTo(ix + hw, iy);
  g.lineTo(ix, iy + hh);
  g.lineTo(ix - hw, iy);
  g.closePath();
  g.fill();

  // Vertex attenuation diagonal gradient across NW (lit) -> SE (shaded)
  const nwBoost = Math.max(-0.22, Math.min(0.24, (cornerLuma[0] + cornerLuma[3]) * 0.5));
  const seShade = Math.max(-0.22, Math.min(0.26, -(cornerLuma[1] + cornerLuma[2]) * 0.5));
  if (nwBoost > 0.01 || seShade > 0.01) {
    const vg = g.createLinearGradient(ix - hw * 0.7, iy - hh * 0.7, ix + hw * 0.7, iy + hh * 0.7);
    vg.addColorStop(0, `rgba(235, 248, 255, ${Math.max(0, nwBoost * 0.45).toFixed(3)})`);
    vg.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, `rgba(2, 6, 16, ${Math.max(0, seShade * 0.65).toFixed(3)})`);
    g.fillStyle = vg;
    g.fill();
  }

  // Crisp top-left highlight bevel (2:1 slope NW & NE upper facets)
  g.strokeStyle = 'rgba(255, 255, 255, 0.055)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(ix - hw + 1, iy);
  g.lineTo(ix, iy - hh + 1);
  g.lineTo(ix + hw - 1, iy);
  g.stroke();

  // Clean 1px mortar seam around diamond perimeter
  g.strokeStyle = mortarCol;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(ix, iy - hh);
  g.lineTo(ix + hw, iy);
  g.lineTo(ix, iy + hh);
  g.lineTo(ix - hw, iy);
  g.closePath();
  g.stroke();

  if (accentStroke) {
    g.strokeStyle = accentStroke;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(ix, iy - Math.round(hh * 0.52));
    g.lineTo(ix + Math.round(hw * 0.52), iy);
    g.lineTo(ix, iy + Math.round(hh * 0.52));
    g.lineTo(ix - Math.round(hw * 0.52), iy);
    g.closePath();
    g.stroke();
  }
}

// ============================================================================
// 2. Z-OFFSET / ELEVATION ZONES & STAIRCASES
// ============================================================================

export interface IsoElevationZone {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Visual vertical Z offset in pixels (>= 0). Planar collision stays unchanged! */
  elev: number;
  material?: 'stone' | 'marble' | 'wood' | 'brine';
  rimColor?: string;
}

export interface IsoStairZone {
  x: number;
  y: number;
  w: number;
  h: number;
  fromElev: number;
  toElev: number;
  /** Direction climbing UP toward toElev ('N' = climbing north / up-screen, etc.) */
  dir: 'N' | 'S' | 'E' | 'W';
  treads?: number;
}

/**
 * Evaluates visual terrain Z-offset at world floor coordinate (x, y).
 * Stairs smoothly ramp elevation; plateaus lift solidly; flat ground returns 0.
 */
export function getTerrainElevationAt(
  x: number,
  y: number,
  elevations?: IsoElevationZone[] | null,
  stairs?: IsoStairZone[] | null
): number {
  if (Array.isArray(stairs)) {
    for (let i = 0; i < stairs.length; i++) {
      const st = stairs[i];
      if (x >= st.x && x <= st.x + st.w && y >= st.y && y <= st.y + st.h) {
        let t = 0;
        if (st.dir === 'N') {
          t = 1 - (y - st.y) / Math.max(1, st.h);
        } else if (st.dir === 'S') {
          t = (y - st.y) / Math.max(1, st.h);
        } else if (st.dir === 'E') {
          t = (x - st.x) / Math.max(1, st.w);
        } else {
          t = 1 - (x - st.x) / Math.max(1, st.w);
        }
        const clamped = Math.max(0, Math.min(1, t));
        return st.fromElev + (st.toElev - st.fromElev) * clamped;
      }
    }
  }
  if (Array.isArray(elevations)) {
    let best = 0;
    for (let i = 0; i < elevations.length; i++) {
      const z = elevations[i];
      if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h && z.elev > best) {
        best = z.elev;
      }
    }
    return best;
  }
  return 0;
}

/**
 * Bakes elevated stone daises (masonry cliff risers + ambient occlusion + beveled caps)
 * and staircase treads cleanly into static floor buffers (~0ms per frame!).
 */
export function drawElevationZonesStatic(
  g: CanvasRenderingContext2D,
  elevations: IsoElevationZone[] | undefined,
  stairs: IsoStairZone[] | undefined,
  pal: IsoBiomePalette
): void {
  if (Array.isArray(elevations)) {
    // Draw lower elevations first so stacked terraces layer cleanly
    const sorted = elevations.length > 1 ? elevations.slice().sort((a, b) => a.elev - b.elev) : elevations;
    for (let i = 0; i < sorted.length; i++) {
      const ez = sorted[i];
      if (ez.elev <= 0.5) continue;
      const eH = Math.round(ez.elev);
      const rx = Math.round(ez.x);
      const ry = Math.round(ez.y);
      const rw = Math.round(ez.w);
      const rh = Math.round(ez.h);

      g.save();
      // Ground crevice Ambient Occlusion skirt below south & east edges
      const aoGrad = g.createLinearGradient(rx, ry + rh, rx, ry + rh + 12);
      aoGrad.addColorStop(0, 'rgba(2, 5, 12, 0.58)');
      aoGrad.addColorStop(1, 'rgba(2, 5, 12, 0)');
      g.fillStyle = aoGrad;
      g.fillRect(rx - 4, ry + rh, rw + 10, 12);

      // East orthographic drop shadow
      g.fillStyle = 'rgba(2, 5, 12, 0.34)';
      g.fillRect(rx + rw, ry - eH + 3, Math.min(10, Math.round(eH * 0.6)), rh + eH - 3);

      // Vertical south masonry riser cliff face (from top plateau edge down to floor contact)
      const faceY = ry + rh - eH;
      const cliffGrad = g.createLinearGradient(rx, faceY, rx, ry + rh);
      cliffGrad.addColorStop(0, pal.wallFront);
      cliffGrad.addColorStop(1, pal.wallSide);
      g.fillStyle = cliffGrad;
      g.fillRect(rx, faceY, rw, eH);

      // Ashlar stone joint seams on cliff face
      g.fillStyle = 'rgba(0, 0, 0, 0.28)';
      for (let bx = rx + 22; bx < rx + rw - 6; bx += 26) {
        g.fillRect(bx, faceY + 1, 1, eH - 2);
      }
      if (eH >= 10) {
        g.fillRect(rx + 1, faceY + Math.floor(eH * 0.5), rw - 2, 1);
      }

      // Elevated plateau top surface lifted by eH px
      const topY = ry - eH;
      g.fillStyle = ez.material === 'wood' ? '#523824' : pal.floorTrim;
      g.fillRect(rx, topY, rw, rh);

      // Subtle interior 2:1 dimetric inlay on lifted dais
      g.save();
      g.beginPath();
      g.rect(rx, topY, rw, rh);
      g.clip();
      const dHalfW = 24;
      const dHalfH = 12;
      for (let dy = topY + dHalfH; dy < topY + rh + dHalfH; dy += dHalfH * 2) {
        for (let dx = rx + dHalfW; dx < rx + rw + dHalfW; dx += dHalfW * 2) {
          const checker = ((Math.round(dx / dHalfW) + Math.round(dy / dHalfH)) & 1) === 0;
          g.fillStyle = checker ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.09)';
          g.beginPath();
          g.moveTo(dx, dy - dHalfH);
          g.lineTo(dx + dHalfW, dy);
          g.lineTo(dx, dy + dHalfH);
          g.lineTo(dx - dHalfW, dy);
          g.closePath();
          g.fill();
        }
      }
      g.restore();

      // Top-left crisp limestone/brass key light bevel + south cornice rim
      g.fillStyle = ez.rimColor || pal.wallHighlight;
      g.globalAlpha = 0.65;
      g.fillRect(rx, topY, rw, 2);
      g.fillRect(rx, topY, 2, rh);
      g.globalAlpha = 0.45;
      g.fillStyle = pal.accent;
      g.fillRect(rx + 2, topY + rh - 2, rw - 4, 2);
      g.globalAlpha = 0.72;
      g.strokeStyle = 'rgba(5, 8, 16, 0.75)';
      g.lineWidth = 1;
      g.strokeRect(rx + 0.5, topY + 0.5, rw - 1, rh + eH - 1);
      g.restore();
    }
  }

  if (Array.isArray(stairs)) {
    for (let i = 0; i < stairs.length; i++) {
      const st = stairs[i];
      const steps = Math.max(3, Math.min(8, st.treads || 5));
      const rx = Math.round(st.x);
      const ry = Math.round(st.y);
      const rw = Math.round(st.w);
      const rh = Math.round(st.h);

      g.save();
      // Base staircase shadow/bedding
      g.fillStyle = pal.wallSide;
      g.fillRect(rx - 1, ry - 1, rw + 2, rh + 2);

      for (let s = 0; s < steps; s++) {
        const frac0 = s / steps;
        const frac1 = (s + 1) / steps;
        const midFrac = (frac0 + frac1) * 0.5;
        const stepElev = st.fromElev + (st.toElev - st.fromElev) * midFrac;
        const zOff = Math.round(stepElev);

        let tx = rx;
        let ty = ry;
        let tw = rw;
        let th = rh;
        if (st.dir === 'N') {
          ty = Math.round(ry + (1 - frac1) * rh) - zOff;
          th = Math.max(3, Math.ceil(rh / steps));
        } else if (st.dir === 'S') {
          ty = Math.round(ry + frac0 * rh) - zOff;
          th = Math.max(3, Math.ceil(rh / steps));
        } else if (st.dir === 'E') {
          tx = Math.round(rx + frac0 * rw);
          tw = Math.max(3, Math.ceil(rw / steps));
          ty = ry - zOff;
        } else {
          tx = Math.round(rx + (1 - frac1) * rw);
          tw = Math.max(3, Math.ceil(rw / steps));
          ty = ry - zOff;
        }

        // Step vertical front riser
        g.fillStyle = pal.wallFront;
        g.fillRect(tx, ty + th - 1, tw, Math.max(2, Math.round(Math.abs(st.toElev - st.fromElev) / steps) + 1));
        // Step stone tread
        g.fillStyle = s % 2 === 0 ? pal.floorTrim : pal.wallTop;
        g.fillRect(tx, ty, tw, th);
        // Step front nosing highlight
        g.fillStyle = pal.wallHighlight;
        g.globalAlpha = 0.55;
        if (st.dir === 'N' || st.dir === 'S') {
          g.fillRect(tx, ty, tw, 1.5);
        } else {
          g.fillRect(tx, ty, 1.5, th);
        }
        g.globalAlpha = 0.65;
        g.strokeStyle = 'rgba(4, 8, 16, 0.72)';
        g.lineWidth = 1;
        g.strokeRect(tx + 0.5, ty + 0.5, Math.max(1, tw - 1), Math.max(1, th - 1));
        g.globalAlpha = 1;
      }

      // Flanking low stone stringers on staircases so elevation transition reads crisply
      g.fillStyle = pal.wallTop;
      if (st.dir === 'N' || st.dir === 'S') {
        g.fillRect(rx - 3, ry - Math.round(Math.max(st.fromElev, st.toElev)), 3, rh + Math.round(Math.max(st.fromElev, st.toElev)));
        g.fillRect(rx + rw, ry - Math.round(Math.max(st.fromElev, st.toElev)), 3, rh + Math.round(Math.max(st.fromElev, st.toElev)));
      } else {
        g.fillRect(rx, ry - Math.round(Math.max(st.fromElev, st.toElev)) - 3, rw, 3);
        g.fillRect(rx, ry + rh, rw, 3);
      }
      g.restore();
    }
  }
}

// ============================================================================
// 3. DYNAMIC LIGHTING, GLOBAL ILLUMINATION & LIGHT SPRITE POOL
// ============================================================================

export interface IsoPointLight {
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity: number;
}

const MAX_LIGHT_POOL = 28;
const _lightPool: IsoPointLight[] = Array.from({ length: MAX_LIGHT_POOL }, () => ({
  x: 0,
  y: 0,
  radius: 64,
  color: '#ffe066',
  intensity: 0.4
}));
let _lightCount = 0;

export function resetIsoLights(): void {
  _lightCount = 0;
}

export function pushIsoLight(
  x: number,
  y: number,
  radius: number,
  color: string,
  intensity = 0.45
): void {
  if (_lightCount >= MAX_LIGHT_POOL) return;
  const slot = _lightPool[_lightCount++];
  slot.x = x;
  slot.y = y;
  slot.radius = radius;
  slot.color = color || '#ffe066';
  slot.intensity = intensity;
}

export function getIsoLightCount(): number {
  return _lightCount;
}

export function getIsoLightPool(): readonly IsoPointLight[] {
  return _lightPool;
}

const LIGHT_SPRITE_CACHE = new Map<string, HTMLCanvasElement>();

function getOrCreateLightSprite(color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = color || '#ffe066';
  const hit = LIGHT_SPRITE_CACHE.get(key);
  if (hit) return hit;

  if (LIGHT_SPRITE_CACHE.size >= 48) {
    const firstKey = LIGHT_SPRITE_CACHE.keys().next().value;
    if (firstKey !== undefined) LIGHT_SPRITE_CACHE.delete(firstKey);
  }

  const size = 96;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const cctx = cv.getContext('2d');
  if (!cctx) return null;

  const half = size * 0.5;
  const grad = cctx.createRadialGradient(half, half, 2, half, half, half);
  grad.addColorStop(0, key);
  grad.addColorStop(0.28, key + 'cc');
  grad.addColorStop(0.62, key + '40');
  grad.addColorStop(1, 'rgba(0,0,0,0)');

  cctx.fillStyle = grad;
  cctx.fillRect(0, 0, size, size);
  LIGHT_SPRITE_CACHE.set(key, cv);
  return cv;
}

/** Normalize any short or 6-digit hex to #rrggbb so suffix alpha ('cc'/'40') always works cleanly. */
function normalizeHexColor(col: string): string {
  if (!col || !col.startsWith('#')) return '#ffe066';
  if (col.length === 4) {
    return `#${col[1]}${col[1]}${col[2]}${col[2]}${col[3]}${col[3]}`;
  }
  if (col.length >= 7) return col.slice(0, 7);
  return '#ffe066';
}

/**
 * Unified zero-alloc dynamic lighting & biome Global Illumination (GI) bounce pass.
 * Respects activeRenderPerf light budget so combat telegraphs never get blown out.
 */
export function applyIsoDynamicLightingAndGI(
  g: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  pal: IsoBiomePalette,
  t: number,
  maxAllowedLights: number,
  isHighPreset: boolean
): void {
  g.save();

  // 1. Directional Global Illumination (top-left cool sky fill + bottom-right warm bounce tint)
  if (isHighPreset) {
    const giGrad = g.createLinearGradient(camX, camY, camX + viewW, camY + viewH);
    giGrad.addColorStop(0, 'rgba(210, 232, 255, 0.04)');
    giGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    giGrad.addColorStop(1, 'rgba(8, 12, 24, 0.14)');
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = giGrad;
    g.fillRect(camX - 8, camY - 8, viewW + 16, viewH + 16);
  }

  // 2. Additive Point Lights from cached radial sprites (0 gradient allocs per frame)
  const budgetCap = Math.max(2, Math.min(_lightCount, maxAllowedLights));
  g.globalCompositeOperation = 'lighter';
  const pulseBase = 0.94 + Math.sin(t * 4.2) * 0.06;

  for (let i = 0; i < budgetCap; i++) {
    const lt = _lightPool[i];
    const r = lt.radius;
    if (lt.x + r < camX || lt.x - r > camX + viewW || lt.y + r < camY || lt.y - r > camY + viewH) {
      continue;
    }
    const hex = normalizeHexColor(lt.color);
    const sprite = getOrCreateLightSprite(hex);
    const ry = r * 0.72; // 3/4 isometric perspective squash on light pools
    g.globalAlpha = Math.max(0.06, Math.min(0.42, lt.intensity * pulseBase));
    if (sprite) {
      g.drawImage(sprite, lt.x - r, lt.y - ry, r * 2, ry * 2);
    } else {
      g.fillStyle = hex;
      g.beginPath();
      g.ellipse(lt.x, lt.y, r * 0.55, ry * 0.55, 0, 0, Math.PI * 2);
      g.fill();
    }
  }

  // Subtle biome ambient perimeter bounce if not cistern (cistern already draws deep chiaroscuro pass)
  if (isHighPreset && pal.id !== 'cistern_reliquary' && !pal.id.startsWith('cistern_stage')) {
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 0.12;
    g.strokeStyle = pal.accentGlow;
    g.lineWidth = 1;
  }

  g.restore();
}

// ============================================================================
// 4. LEVEL OF DETAIL (LOD) CLASSIFICATION
// ============================================================================

/**
 * Computes zoom + screen-distance LOD tier (`0` crisp, `1` medium, `2` coarse)
 * so zoomed-out vistas and distant props stay fast and visually uncluttered.
 */
export function computeIsoLod(
  camZoom: number,
  x: number,
  y: number,
  camCenterX: number,
  camCenterY: number,
  viewW: number,
  viewH: number,
  preset: GraphicsPreset
): 0 | 1 | 2 {
  if (preset === 'low') {
    const dx = Math.abs(x - camCenterX);
    const dy = Math.abs(y - camCenterY);
    if (camZoom < 0.72 || dx > viewW * 0.36 || dy > viewH * 0.36) return 2;
    return 1;
  }
  if (camZoom < 0.64) return 2;
  if (camZoom < 0.80) return 1;
  const dx = Math.abs(x - camCenterX);
  const dy = Math.abs(y - camCenterY);
  if (dx > viewW * 0.44 || dy > viewH * 0.44) return 1;
  return 0;
}

// ============================================================================
// 5. ANALYTICAL 2-BONE INVERSE KINEMATICS (IK) & FOOT PLANTING
// ============================================================================

export interface TwoBoneIKResult {
  jointX: number;
  jointY: number;
  endX: number;
  endY: number;
}

/**
 * Analytical 2D Law-of-Cosines 2-bone Inverse Kinematics solver.
 * Guarantees smooth knee/elbow articulation without hyper-extension or NaN snaps.
 */
export function solveTwoBoneIK2D(
  rootX: number,
  rootY: number,
  targetX: number,
  targetY: number,
  len1: number,
  len2: number,
  bendDir: 1 | -1
): TwoBoneIKResult {
  const dx = targetX - rootX;
  const dy = targetY - rootY;
  const rawDist = Math.hypot(dx, dy);
  const minDist = Math.max(0.15, Math.abs(len1 - len2) + 0.08);
  const maxDist = Math.max(minDist + 0.1, len1 + len2 - 0.08);
  const d = Math.max(minDist, Math.min(maxDist, rawDist));

  const dirX = rawDist > 0.0001 ? dx / rawDist : 0;
  const dirY = rawDist > 0.0001 ? dy / rawDist : 1;

  const endX = rootX + dirX * d;
  const endY = rootY + dirY * d;

  const cosA = Math.max(
    -1,
    Math.min(1, (len1 * len1 + d * d - len2 * len2) / (2 * len1 * d))
  );
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA)) * bendDir;

  // Rotate (dirX, dirY) by angle A to find knee/elbow joint
  const jx = rootX + (dirX * cosA - dirY * sinA) * len1;
  const jy = rootY + (dirX * sinA + dirY * cosA) * len1;

  return { jointX: jx, jointY: jy, endX, endY };
}

export interface BipedFootIKResult {
  hipX: number;
  hipY: number;
  kneeX: number;
  kneeY: number;
  footX: number;
  footY: number;
  lift: number;
}

/**
 * Computes grounded stance vs parabolic swing foot targets + 2-bone IK knee joint
 * for 3/4 isometric bipeds & bosses, adapting naturally to stair/elevation slopes.
 */
export function computeBipedFootIK(
  hipX: number,
  hipY: number,
  walkT: number,
  isMoving: boolean,
  side: -1 | 1,
  faceDir: -1 | 1,
  strideSpanX = 3.2,
  strideLiftY = 2.6,
  len1 = 3.6,
  len2 = 3.6,
  baseGroundY = hipY + 5.6,
  groundSlopeDy = 0
): BipedFootIKResult {
  const phase = walkT + (side === -1 ? 0 : Math.PI);
  const s = Math.sin(phase);
  const c = Math.cos(phase);

  // Forward-swing arc when s > 0, grounded stance lock when s <= 0
  const swing = isMoving ? Math.max(0, s) : 0;
  const strideOffset = isMoving ? c * strideSpanX * faceDir : 0;
  const slopeAdjust = groundSlopeDy * (strideOffset * 0.14);
  const lift = swing * strideLiftY;

  const targetX = hipX + strideOffset * 0.55;
  const targetY = baseGroundY + (isMoving ? Math.sin(phase) * 1.15 : 0) - lift + slopeAdjust;

  // Knee bends slightly forward toward facing side for natural 3/4 human/knight silhouette
  const bendDir: 1 | -1 = faceDir >= 0 ? -1 : 1;
  const ik = solveTwoBoneIK2D(hipX, hipY, targetX, targetY, len1, len2, bendDir);

  return {
    hipX,
    hipY,
    kneeX: ik.jointX,
    kneeY: ik.jointY,
    footX: ik.endX,
    footY: ik.endY,
    lift
  };
}
