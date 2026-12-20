/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * THE CISTERN RELIQUARY — MONUMENTAL ARCHITECTURE, LIVING ORACLES & CATHEDRAL-MACHINE ART
 *
 * High-craft visual centerpiece for Gear & Grave v3.8.0:
 *  1. Living Destiny-2-style Oracles (volumetric shafts, orbiting astrolabe rings, ambient
 *     room-darkening halos, harmonic shatter / dissonant fracture states, sacred language cores)
 *  2. Monumental per-stage "stop and stare" cathedral-machine architecture & depth parallax
 *     across all 6 Cistern stages (including phase-transforming arenas & distant Heart sightline)
 *  3. Towering, articulated Cistern Raid Bosses (Thalassar fused to floodgate chains, distinct
 *     Vespera & Nyx mirror-seraph / obsidian-eclipse twins, 3-form transforming Heart of the Cistern)
 *  4. Overhauled 6 Cistern Raid Enemies + Echo Oracles + Heart Life Oracles with bold silhouettes,
 *     multi-material contrast, grounded contact shadows, and readable attack telegraphs
 */

import { drawIsoShadow } from './isoRenderer';
import { ISO_ELLIPSE_Y, getCisternStageAnchors } from './isoWorld';
import { activeRenderPerf } from './perfBudgets';

const _glowSpriteCache = new Map<string, HTMLCanvasElement>();
const MAX_GLOW_SPRITES = 36;

export function clearCisternRenderCaches() {
  _glowSpriteCache.clear();
}

function getOrCreateGlowSprite(innerCol: string, outerCol: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${innerCol}|${outerCol}`;
  const hit = _glowSpriteCache.get(key);
  if (hit) return hit;
  if (_glowSpriteCache.size >= MAX_GLOW_SPRITES) {
    const firstKey = _glowSpriteCache.keys().next().value;
    if (firstKey !== undefined) _glowSpriteCache.delete(firstKey);
  }
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const cg = c.getContext('2d');
  if (!cg) return null;
  const grad = cg.createRadialGradient(48, 48, 2, 48, 48, 48);
  grad.addColorStop(0, innerCol);
  grad.addColorStop(0.38, outerCol);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  cg.fillStyle = grad;
  cg.fillRect(0, 0, 96, 96);
  _glowSpriteCache.set(key, c);
  return c;
}

/**
 * Stamps a cached multi-stop radial glow sprite at zero per-frame gradient cost.
 * Falls back to a fast arc fill in headless or capped low-budget contexts.
 */
export function drawCachedGlow(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rad: number,
  innerCol: string,
  outerCol = 'rgba(0,0,0,0)',
  alpha = 1
) {
  if (rad <= 1 || alpha <= 0.01) return;
  const sprite = getOrCreateGlowSprite(innerCol, outerCol);
  g.save();
  g.globalAlpha = Math.max(0, Math.min(1, alpha));
  if (sprite) {
    g.drawImage(sprite, x - rad, y - rad, rad * 2, rad * 2);
  } else {
    g.fillStyle = innerCol;
    g.beginPath();
    g.arc(x, y, rad * 0.65, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

export type OracleVisualState = 'dormant' | 'singing' | 'sealed' | 'lying' | 'hostile' | 'hint';

export interface CisternOracleOptions {
  x: number;
  y: number;
  t: number;
  state: OracleVisualState;
  symbol?: string;
  showSymbol?: boolean;
  scale?: number;
  color?: string;
  secondaryColor?: string;
  hoverHeight?: number;
  progress?: number; // 0..1 optional charge/break ring
  darkensRoom?: boolean;
  drawGlyphFn?: (
    g: CanvasRenderingContext2D,
    sym: any,
    cx: number,
    cy: number,
    size: number,
    pulse: number,
    dim: boolean
  ) => void;
}

/**
 * Renders a floating, humming Destiny-style Ritual Oracle hovering above a carved drowned-stone basin.
 * When `state === 'singing'` (or `hostile`), casts an atmospheric room-darkening halo and vertical
 * volumetric light shaft so the Oracle commands the player's gaze without UI tutorial clutter.
 */
export function drawCisternOracle(g: CanvasRenderingContext2D, opts: CisternOracleOptions) {
  const {
    x,
    y,
    t,
    state,
    symbol,
    showSymbol = false,
    scale = 1,
    hoverHeight = 46,
    progress,
    darkensRoom = true,
    drawGlyphFn
  } = opts;

  const ox = Math.round(x);
  const oy = Math.round(y);
  const sc = Math.max(0.65, scale);
  const isSinging = state === 'singing';
  const isSealed = state === 'sealed';
  const isHostile = state === 'hostile';
  const isLying = state === 'lying';
  const isHint = state === 'hint';

  const coreCol =
    opts.color ||
    (isHostile
      ? '#fb7185'
      : isSealed
        ? '#54d17a'
        : isSinging
          ? '#7fe0ff'
          : isLying
            ? '#c084fc'
            : isHint
              ? '#fde047'
              : '#64748b');

  const accentCol =
    opts.secondaryColor ||
    (isHostile
      ? '#fde047'
      : isSealed
        ? '#fef08a'
        : isSinging
          ? '#fef08a'
          : isLying
            ? '#f0abfc'
            : '#cbd5e1');

  const bob = Math.sin(t * (isSinging ? 5.2 : isHostile ? 9.5 : 2.3) + ox * 0.03) * (isSinging ? 4.2 : 2.4) * sc;
  const jitterX = isHostile ? Math.sin(t * 42 + oy) * 2.5 : isLying ? Math.sin(t * 9.5 + ox) * 1.4 : 0;
  const cy = oy - hoverHeight * sc + bob;

  g.save();

  // 1. Ambient Room Darkening Halo when an Oracle wakes/sings or screams (makes the Oracle own the room!)
  if (darkensRoom && (isSinging || isHostile)) {
    const darkR = (isSinging ? 210 : 185) * sc;
    const vg = g.createRadialGradient(ox, cy, 24 * sc, ox, cy, darkR);
    vg.addColorStop(0, 'rgba(3, 8, 16, 0)');
    vg.addColorStop(0.42, isHostile ? 'rgba(28, 6, 18, 0.32)' : 'rgba(4, 11, 22, 0.34)');
    vg.addColorStop(0.78, 'rgba(3, 8, 16, 0.16)');
    vg.addColorStop(1, 'rgba(3, 8, 16, 0)');
    g.fillStyle = vg;
    g.beginPath();
    g.arc(ox, cy, darkR, 0, Math.PI * 2);
    g.fill();
  }

  // 2. Grounded Basin Shadow & Carved Stepped Stone-and-Bronze Plinth
  drawIsoShadow(g, ox, oy + 2, 22 * sc, 0, 0.58);

  // Subtle floor reflection ring around the carved basin
  const floorAlpha = isSinging ? 0.5 : isSealed ? 0.34 : isHostile ? 0.55 : isLying ? 0.28 : 0.16;
  const fg = g.createRadialGradient(ox, oy, 2, ox, oy, 42 * sc);
  fg.addColorStop(0, coreCol);
  fg.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = floorAlpha;
  g.fillStyle = fg;
  g.beginPath();
  g.ellipse(ox, oy, 42 * sc, 42 * sc * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;

  // Stepped carved basalt & oxidized brass altar basin with fluted pilasters & liquid-light meniscus
  const basePlinthG = g.createLinearGradient(ox - 19 * sc, oy - 6 * sc, ox + 19 * sc, oy + 6 * sc);
  basePlinthG.addColorStop(0, '#162f3f');
  basePlinthG.addColorStop(0.45, '#0c1c26');
  basePlinthG.addColorStop(1, '#061018');
  g.fillStyle = basePlinthG;
  g.beginPath();
  g.ellipse(ox, oy, 19.5 * sc, 19.5 * sc * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = isSinging ? '#7fe0ff' : isSealed ? '#54d17a' : '#9c7844';
  g.lineWidth = 1.5 * sc;
  g.stroke();

  const pedG = g.createLinearGradient(ox - 12 * sc, oy, ox + 12 * sc, oy);
  pedG.addColorStop(0, '#335d73');
  pedG.addColorStop(0.38, '#1a3849');
  pedG.addColorStop(1, '#0b1c26');
  g.fillStyle = pedG;
  g.fillRect(ox - 12 * sc, oy - 13 * sc, 24 * sc, 13 * sc);
  // Fluted vertical pilaster ribs on plinth
  g.strokeStyle = 'rgba(212, 168, 79, 0.34)';
  g.lineWidth = 0.9 * sc;
  for (let fx = -8; fx <= 8; fx += 4) {
    g.beginPath();
    g.moveTo(ox + fx * sc, oy - 12.5 * sc);
    g.lineTo(ox + fx * sc, oy - 0.5 * sc);
    g.stroke();
  }

  // Multi-stop engraved bronze chalice holding liquid light
  const chaliceG = g.createLinearGradient(ox - 16 * sc, oy - 18 * sc, ox + 16 * sc, oy - 11 * sc);
  chaliceG.addColorStop(0, isSinging || isSealed ? '#f6d27a' : '#8a6c44');
  chaliceG.addColorStop(0.45, isSinging || isSealed ? '#c99038' : '#5e4c34');
  chaliceG.addColorStop(1, isSinging || isSealed ? '#6b4719' : '#32281c');
  g.fillStyle = chaliceG;
  g.beginPath();
  g.moveTo(ox - 16.5 * sc, oy - 18 * sc);
  g.lineTo(ox + 16.5 * sc, oy - 18 * sc);
  g.lineTo(ox + 11 * sc, oy - 11 * sc);
  g.lineTo(ox - 11 * sc, oy - 11 * sc);
  g.closePath();
  g.fill();
  g.strokeStyle = isSinging ? '#fef08a' : '#7a5d36';
  g.lineWidth = 1 * sc;
  g.stroke();

  const poolG = g.createRadialGradient(ox - 3 * sc, oy - 18.5 * sc, 1, ox, oy - 18 * sc, 14 * sc);
  poolG.addColorStop(0, '#ffffff');
  poolG.addColorStop(0.42, isSinging ? '#7fe0ff' : isSealed ? '#86efac' : isHostile ? '#fda4af' : '#1b3b4e');
  poolG.addColorStop(1, isSinging ? '#0284c7' : isSealed ? '#15803d' : isHostile ? '#9f1239' : '#0b1c26');
  g.fillStyle = poolG;
  g.beginPath();
  g.ellipse(ox, oy - 18 * sc, 13.8 * sc, 4.6 * sc, 0, 0, Math.PI * 2);
  g.fill();
  // Specular meniscus lip highlight
  g.strokeStyle = isSinging ? 'rgba(224, 242, 254, 0.85)' : 'rgba(212, 168, 79, 0.45)';
  g.lineWidth = 1.1 * sc;
  g.beginPath();
  g.ellipse(ox, oy - 18 * sc, 14.5 * sc, 4.8 * sc, 0, Math.PI * 1.05, Math.PI * 1.95);
  g.stroke();

  // 3. Vertical Volumetric Light Shaft rising into the cathedral vault
  if (isSinging || isSealed || isHostile || isHint) {
    const shaftH = (isSinging ? 195 : isHostile ? 165 : 120) * sc;
    const shaftW = (isSinging ? 26 : isHostile ? 22 : 16) * sc;
    const sg = g.createLinearGradient(ox, oy - 18 * sc, ox, oy - 18 * sc - shaftH);
    sg.addColorStop(0, coreCol);
    sg.addColorStop(0.35, accentCol);
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = isSinging ? 0.34 : isHostile ? 0.32 : 0.16;
    g.fillStyle = sg;
    g.beginPath();
    g.moveTo(ox - shaftW * 0.55, oy - 18 * sc);
    g.lineTo(ox - shaftW * 1.15, oy - 18 * sc - shaftH);
    g.lineTo(ox + shaftW * 1.15, oy - 18 * sc - shaftH);
    g.lineTo(ox + shaftW * 0.55, oy - 18 * sc);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  }

  // 4. Expanding Harmonic Soundwave Rings when Singing / Screaming
  if (isSinging || isHostile) {
    for (let wi = 0; wi < 2; wi++) {
      const waveP = (t * (isHostile ? 2.4 : 1.45) + wi * 0.5) % 1;
      const wr = (18 + waveP * 58) * sc;
      g.strokeStyle = wi === 0 ? coreCol : accentCol;
      g.globalAlpha = (1 - waveP) * 0.65;
      g.lineWidth = (isHostile ? 2.5 : 1.8) * (1 - waveP * 0.4);
      g.beginPath();
      g.arc(ox + jitterX, cy, wr, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  // 5. Floating Oracle Reliquary Body (Unfolding Bronze Petals, Wing Flares, Astrolabe Rings + Faceted Core)
  const rMain = (isSinging ? 22.5 : isHostile ? 20.5 : 17.5) * sc;
  const spinSpeed = isSinging ? 2.35 : isHostile ? 4.6 : isSealed ? 0.78 : 0.42;
  const cx = ox + jitterX;

  // Radiant core bloom
  const bloomR = (isSinging ? 54 : isHostile ? 46 : isSealed ? 36 : 22) * sc;
  const bg = g.createRadialGradient(cx, cy, 2, cx, cy, bloomR);
  bg.addColorStop(0, isSinging || isSealed ? '#ffffff' : coreCol);
  bg.addColorStop(0.32, coreCol);
  bg.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = isSinging ? 0.9 : isHostile ? 0.82 : isSealed ? 0.65 : isLying ? 0.42 : 0.24;
  g.fillStyle = bg;
  g.beginPath();
  g.arc(cx, cy, bloomR, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;

  // Articulated Sacred Glass-Wing Flares when an Oracle wakes/sings or screams
  if (isSinging || isHostile || isSealed) {
    const wingSpread = (isSinging ? 30 : isHostile ? 26 : 20) * sc;
    const wingH = (isSinging ? 16 : 12) * sc;
    const flutter = Math.sin(t * (isHostile ? 16 : 5.5)) * 2.2 * sc;
    for (const side of [-1, 1]) {
      g.fillStyle = isHostile ? 'rgba(251, 113, 133, 0.34)' : isSealed ? 'rgba(84, 209, 122, 0.24)' : 'rgba(127, 224, 255, 0.32)';
      g.strokeStyle = isHostile ? '#fda4af' : isSealed ? '#86efac' : '#e0f2fe';
      g.lineWidth = 1.3 * sc;
      g.beginPath();
      g.moveTo(cx + side * 8 * sc, cy - 2 * sc);
      g.lineTo(cx + side * wingSpread, cy - wingH + flutter);
      g.lineTo(cx + side * (wingSpread * 0.72), cy + 5 * sc + flutter * 0.5);
      g.closePath();
      g.fill();
      g.stroke();
    }
  }

  // Coiled / Unfolded Bronze Petal Housing (tightly shuttered when dormant; flared open when singing/sealed!)
  const petalSpread = isSinging ? 15.5 * sc : isHostile ? 14 * sc : isSealed ? 13 * sc : 7.5 * sc;
  const petalTilt = isSinging ? 0.52 : isHostile ? 0.62 : isSealed ? 0.42 : 0.14;
  for (const side of [-1, 1]) {
    g.save();
    g.translate(cx + side * petalSpread, cy + 2 * sc);
    g.rotate(side * petalTilt);
    g.fillStyle = isSinging ? '#b9893d' : isHostile ? '#7f1d1d' : isSealed ? '#2c6e49' : '#334857';
    g.strokeStyle = isSinging ? '#fde68a' : isHostile ? '#fda4af' : '#7a5d36';
    g.lineWidth = 1.3 * sc;
    g.beginPath();
    g.moveTo(0, -13 * sc);
    g.lineTo(side * 5.2 * sc, 0);
    g.lineTo(0, 12 * sc);
    g.lineTo(-side * 3.2 * sc, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }

  // Outer engraved brass astrolabe gimbal rings with degree calibration notches
  g.save();
  g.translate(cx, cy);
  g.rotate(t * spinSpeed * 0.55);
  g.strokeStyle = isSinging ? '#fde68a' : isHostile ? '#fda4af' : isSealed ? '#86efac' : '#9a7b4f';
  g.lineWidth = 2.1 * sc;
  if (isLying) g.setLineDash([7, 4]);
  g.beginPath();
  g.ellipse(0, 0, rMain * 1.24, rMain * 0.58, 0.35, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);

  // Nested fine bronze degree ring & gimbal rivets
  g.strokeStyle = isSinging ? 'rgba(254, 240, 138, 0.45)' : 'rgba(154, 123, 79, 0.38)';
  g.lineWidth = 0.9 * sc;
  g.beginPath();
  g.ellipse(0, 0, rMain * 1.36, rMain * 0.64, 0.35, 0, Math.PI * 2);
  g.stroke();

  // Second counter-rotating silver-glass harmonic ring
  g.rotate(-t * spinSpeed * 1.15);
  g.strokeStyle = coreCol;
  g.lineWidth = 1.7 * sc;
  g.beginPath();
  g.ellipse(0, 0, rMain * 0.98, rMain * 0.48, -0.85, 0, Math.PI * 2);
  g.stroke();

  // Orbiting faceted brass-glass diamond shards with bright inner bevels
  const shardCount = isSinging || isHostile ? 4 : 3;
  for (let i = 0; i < shardCount; i++) {
    const ang = t * spinSpeed * 1.1 + (i * Math.PI * 2) / shardCount;
    const sx = Math.cos(ang) * rMain * 1.2;
    const sy = Math.sin(ang) * rMain * 0.58;
    g.fillStyle = i % 2 === 0 ? accentCol : coreCol;
    g.beginPath();
    g.moveTo(sx, sy - 4.8 * sc);
    g.lineTo(sx + 3.1 * sc, sy);
    g.lineTo(sx, sy + 4.8 * sc);
    g.lineTo(sx - 3.1 * sc, sy);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.65)';
    g.beginPath();
    g.arc(sx - 0.6 * sc, sy - 1.2 * sc, 1.0 * sc, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  // Central Faceted Octahedral Oracle Crystal with prismatic multi-stop refraction
  const crW = (isSinging ? 12.6 : 9.4) * sc;
  const crH = (isSinging ? 19.2 : 14.8) * sc;
  const crG = g.createLinearGradient(cx - crW, cy - crH, cx + crW, cy + crH);
  if (isSinging) {
    crG.addColorStop(0, '#ffffff');
    crG.addColorStop(0.45, '#bae6fd');
    crG.addColorStop(1, '#0284c7');
  } else if (isSealed) {
    crG.addColorStop(0, '#f0fdf4');
    crG.addColorStop(0.5, '#86efac');
    crG.addColorStop(1, '#15803d');
  } else if (isHostile) {
    crG.addColorStop(0, '#fff1f2');
    crG.addColorStop(0.45, '#fda4af');
    crG.addColorStop(1, '#9f1239');
  } else {
    crG.addColorStop(0, '#335c73');
    crG.addColorStop(0.55, '#1b3544');
    crG.addColorStop(1, '#0b1922');
  }
  g.fillStyle = crG;
  g.beginPath();
  g.moveTo(cx, cy - crH);
  g.lineTo(cx + crW, cy);
  g.lineTo(cx, cy + crH);
  g.lineTo(cx - crW, cy);
  g.closePath();
  g.fill();
  g.strokeStyle = isSinging ? '#ffffff' : coreCol;
  g.lineWidth = 1.6 * sc;
  g.stroke();

  // Internal jewel crown girdle line & upper specular facet
  g.fillStyle = 'rgba(255,255,255,0.58)';
  g.beginPath();
  g.moveTo(cx, cy - crH);
  g.lineTo(cx - crW * 0.72, cy);
  g.lineTo(cx, cy + crH * 0.25);
  g.closePath();
  g.fill();

  g.fillStyle = 'rgba(6,14,24,0.42)';
  g.beginPath();
  g.moveTo(cx, cy - crH);
  g.lineTo(cx + crW * 0.82, cy);
  g.lineTo(cx, cy + crH);
  g.closePath();
  g.fill();

  g.strokeStyle = 'rgba(255,255,255,0.42)';
  g.lineWidth = 0.9 * sc;
  g.beginPath();
  g.moveTo(cx - crW * 0.88, cy);
  g.lineTo(cx, cy + crH * 0.22);
  g.lineTo(cx + crW * 0.88, cy);
  g.stroke();

  // Hot luminous heart dot (subtle sleeping ember when dormant so it feels alive!)
  const dormantPulse = 0.45 + 0.35 * Math.sin(t * 2.1 + ox * 0.05);
  g.fillStyle = isSinging || isSealed ? '#ffffff' : coreCol;
  g.globalAlpha = state === 'dormant' ? dormantPulse : 1;
  g.beginPath();
  g.arc(cx, cy, (isSinging ? 4.6 : 3.0) * sc, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;

  // Optional radial channel / break progress arc around the Oracle
  if (typeof progress === 'number' && progress > 0.01) {
    g.strokeStyle = '#fde047';
    g.lineWidth = 3.2 * sc;
    g.beginPath();
    g.arc(cx, cy, rMain * 1.42, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, progress));
    g.stroke();
  }

  // 6. Sacred Language Glyph suspended cleanly inside/above the Oracle halo (only when singing/sealed/revealed)
  if (symbol && showSymbol && drawGlyphFn) {
    const pulse = isSinging ? 1.0 : isSealed ? 0.55 : isHint ? 0.7 : 0.35;
    const glyphSize = (isSinging ? 24 : 18) * sc;
    drawGlyphFn(g, symbol, cx, cy - crH - 15 * sc, glyphSize, pulse, state === 'dormant');
  }

  g.restore();
}

/* ============================================================================
   MONUMENTAL PER-STAGE CISTERN ARCHITECTURE & DEPTH PARALLAX (STAGES I–VI)
   ============================================================================ */

/**
 * Atmospheric cathedral lighting layer: diagonal volumetric god-rays, floating bioluminescent
 * brine spores / golden ash motes, and subtle floor water caustic rings.
 */
function drawCathedralAtmosphere(
  g: CanvasRenderingContext2D,
  stg: number,
  t: number,
  cx: number,
  cy: number,
  ww: number,
  isCalmClear: boolean
) {
  const isLow = activeRenderPerf.preset === 'low';
  g.save();
  // 1. Diagonal Volumetric Cathedral God-Rays spilling from unseen upper lancet windows
  const rayCount = isLow ? (stg === 5 ? 3 : 2) : stg === 5 ? 7 : 5;
  const raySpan = stg === 5 ? ww * 0.88 : 740;
  const rayStart = stg === 5 ? 210 : cx - 350;
  const rayColor = isCalmClear
    ? 'rgba(255, 241, 184, 0.16)'
    : stg === 6
      ? 'rgba(253, 224, 130, 0.12)'
      : stg === 5
        ? 'rgba(254, 240, 138, 0.10)'
        : stg === 4
          ? 'rgba(216, 180, 254, 0.10)'
          : stg === 3
            ? 'rgba(192, 132, 252, 0.095)'
            : 'rgba(125, 211, 252, 0.105)';

  for (let i = 0; i < rayCount; i++) {
    const frac = rayCount > 1 ? i / (rayCount - 1) : 0.5;
    const rx = rayStart + frac * raySpan + Math.sin(t * 0.25 + i * 1.3) * 16;
    const rw = isCalmClear ? 68 : 48 + (i % 2) * 20;
    const rg = g.createLinearGradient(rx - 40, cy - 340, rx + 80, cy + 160);
    rg.addColorStop(0, rayColor);
    rg.addColorStop(0.55, rayColor);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.moveTo(rx - rw * 0.6, cy - 340);
    g.lineTo(rx + rw * 0.6, cy - 340);
    g.lineTo(rx + rw * 1.5 + 72, cy + 170);
    g.lineTo(rx - rw * 0.25 + 72, cy + 170);
    g.closePath();
    g.fill();
  }

  // 2. Undulating Floor-Level Water-Caustic Shimmer Lattices
  const causticCols =
    stg === 3 || stg === 4
      ? 'rgba(216, 180, 254, 0.095)'
      : isCalmClear || stg === 6
        ? 'rgba(254, 240, 138, 0.10)'
        : 'rgba(125, 211, 252, 0.09)';
  g.strokeStyle = causticCols;
  g.lineWidth = 1.3;
  const causticCount = isLow ? 3 : stg === 5 ? 11 : 7;
  const causticSpan = stg === 5 ? ww - 240 : 680;
  const causticStart = stg === 5 ? 150 : cx - 340;
  for (let c = 0; c < causticCount; c++) {
    const baseX = causticStart + (c / Math.max(1, causticCount - 1)) * causticSpan + Math.sin(t * 0.45 + c * 1.9) * 28;
    const baseY = cy - 90 + (c % 3) * 84 + Math.cos(t * 0.38 + c) * 16;
    const wave = Math.sin(t * 1.4 + c * 1.3) * 14;
    g.beginPath();
    g.moveTo(baseX - 42, baseY);
    g.quadraticCurveTo(baseX, baseY - 14 + wave, baseX + 42, baseY);
    g.quadraticCurveTo(baseX, baseY + 14 - wave * 0.6, baseX - 42, baseY);
    g.stroke();
  }

  // 3. Drifting Bioluminescent Spores / Vow Resonance Shards / Golden Ash Motes
  const moteCount = isLow ? 10 : stg === 5 ? 42 : 28;
  const moteSpanX = stg === 5 ? ww - 160 : 820;
  const moteStartX = stg === 5 ? 100 : cx - 410;
  for (let m = 0; m < moteCount; m++) {
    const seed = m * 73.137;
    const mx = moteStartX + ((seed * 19.7 + Math.sin(t * 0.55 + m) * 28) % moteSpanX);
    const rise = (t * (10 + (m % 5) * 4.5) + seed * 3.1) % 380;
    const my = cy + 170 - rise;
    const alpha = Math.sin((rise / 380) * Math.PI) * (isCalmClear ? 0.82 : 0.62);
    const r = 1.2 + (m % 3) * 0.7;
    const col =
      isCalmClear || stg === 5 || stg === 6
        ? m % 3 === 0
          ? `rgba(255, 250, 220, ${alpha.toFixed(3)})`
          : `rgba(253, 224, 71, ${alpha.toFixed(3)})`
        : stg === 3 || stg === 4
          ? m % 2 === 0
            ? `rgba(216, 180, 254, ${alpha.toFixed(3)})`
            : `rgba(186, 230, 253, ${alpha.toFixed(3)})`
          : `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
    g.fillStyle = col;
    if (!isLow) {
      g.beginPath();
      g.arc(mx, my, r * 2.4, 0, Math.PI * 2);
      g.globalAlpha = 0.24;
      g.fill();
    }
    g.globalAlpha = 1;
    if (m % 5 === 0 && !isLow) {
      // Tiny Vow-style golden/cyan floating diamond speck
      g.beginPath();
      g.moveTo(mx, my - r * 2.2);
      g.lineTo(mx + r * 1.4, my);
      g.lineTo(mx, my + r * 2.2);
      g.lineTo(mx - r * 1.4, my);
      g.closePath();
      g.fill();
    } else {
      g.beginPath();
      g.arc(mx, my, r, 0, Math.PI * 2);
      g.fill();
    }
  }

  // 4. Deep Stone Crypt Cryo-Wind Shear Streaks on Stages I & V
  if ((stg === 1 || stg === 5) && !isLow) {
    const streakSpan = stg === 5 ? ww : 920;
    const streakStart = stg === 5 ? 60 : cx - 460;
    g.strokeStyle = stg === 5 ? 'rgba(254, 240, 138, 0.16)' : 'rgba(186, 230, 253, 0.18)';
    g.lineWidth = 1.2;
    for (let s = 0; s < 10; s++) {
      const sx = streakStart + ((t * (170 + s * 22) + s * 149) % streakSpan);
      const sy = cy - 220 + (s % 5) * 92 + Math.sin(t * 1.4 + s) * 8;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + 48 + (s % 3) * 18, sy + 5);
      g.stroke();
    }
  }
  g.restore();
}

/**
 * Near-camera 1.22x parallax foreground cathedral silhouettes, hanging chains,
 * and drifting Deep Stone cryo-frost wisps framing the viewport corners.
 */
export function drawCisternForegroundAtmosphere(
  g: CanvasRenderingContext2D,
  cr: any,
  t: number,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number
) {
  if (activeRenderPerf.preset === 'low' || !cr) return;
  const stg = cr.stage || 1;
  const isCalm = stg === 6 && Boolean(cr.stageClear || (cr.heartSilenceT || 0) > 0);
  g.save();

  // Subtle 1.2x parallax overhead gothic vault arch ribs + swinging chains along screen top edge
  const fgShift = (camX * 0.22) % 340;
  const archStroke =
    stg === 6
      ? 'rgba(212, 168, 79, 0.14)'
      : stg === 3 || stg === 4
        ? 'rgba(192, 132, 252, 0.12)'
        : 'rgba(125, 211, 252, 0.11)';
  g.fillStyle = 'rgba(2, 6, 12, 0.42)';
  g.strokeStyle = archStroke;
  g.lineWidth = 1.4;
  for (let i = -1; i <= Math.ceil(viewW / 340) + 1; i++) {
    const px = camX + i * 340 - fgShift;
    const py = camY - 6;
    g.beginPath();
    g.moveTo(px - 22, py);
    g.lineTo(px + 22, py);
    g.lineTo(px + 10, py + 44);
    g.lineTo(px - 10, py + 44);
    g.closePath();
    g.fill();
    g.stroke();

    // Foreground suspended Vow/DSC chain tip dipping briefly into upper frame
    if (i % 2 === 0 && !isCalm) {
      const sway = Math.sin(t * 0.8 + i) * 5;
      g.strokeStyle = stg === 6 ? 'rgba(212, 168, 79, 0.20)' : 'rgba(100, 116, 139, 0.22)';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(px + sway, py + 40);
      g.lineTo(px + sway * 1.4, py + 78);
      g.stroke();
    }
  }

  // Sweeping horizontal Deep Stone blizzard / gilded ash ribbons along top & bottom edges
  const wispCol =
    isCalm || stg === 6
      ? 'rgba(254, 240, 138, 0.07)'
      : stg === 3 || stg === 4
        ? 'rgba(216, 180, 254, 0.065)'
        : 'rgba(186, 230, 253, 0.075)';
  g.fillStyle = wispCol;
  for (let w = 0; w < 4; w++) {
    const speed = (stg === 1 || stg === 5 ? 95 : 42) + w * 14;
    const wx = camX + (((t * speed + w * 230) % (viewW + 280)) - 140);
    const wy = camY + (w % 2 === 0 ? 28 + w * 14 : viewH - 28 - w * 12);
    g.beginPath();
    g.ellipse(wx, wy, 120, 16, 0, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

/**
 * Draws deep receding cathedral columns, giant sluice faces, anchor chains into
 * ceiling darkness, infinite mirror colonnades, opposing twin glass thrones,
 * distant pulsing Heart on the aqueduct horizon, and phase-shifting Heart floor geometry.
 */
export function drawCisternMonumentArchitecture(
  g: CanvasRenderingContext2D,
  cr: any,
  t: number,
  ww: number,
  wh: number,
  camX: number,
  camY: number
) {
  const stg = cr?.stage || 1;
  const anc = getCisternStageAnchors(stg);
  const cx = anc.center.x;
  const cy = anc.center.y;
  const isLow = activeRenderPerf.preset === 'low';
  // Subtle depth parallax offset anchored to camera position
  const pxOff = (camX - ww * 0.25) * 0.08;
  const pyOff = (camY - wh * 0.25) * 0.05;

  g.save();

  // Global subterranean monument columns + Vow/DSC Suspended Pyramid Monoliths receding into outer abyss
  const abyssColXs = [140, 320, 520, 740, 960, 1180];
  abyssColXs.forEach((bx, idx) => {
    const colX = bx - pxOff * 0.6;
    const colTint =
      stg === 6
        ? 'rgba(255, 209, 102, 0.10)'
        : stg === 4
          ? idx < 3
            ? 'rgba(127, 224, 255, 0.11)'
            : 'rgba(232, 121, 249, 0.11)'
          : stg === 3
            ? 'rgba(192, 132, 252, 0.10)'
            : 'rgba(56, 189, 248, 0.10)';
    // Towering dark-slate background piers fading into abyss above & below
    const cg = g.createLinearGradient(colX, 0, colX, 220);
    cg.addColorStop(0, 'rgba(4, 10, 18, 0.88)');
    cg.addColorStop(0.55, colTint);
    cg.addColorStop(1, 'rgba(4, 10, 18, 0)');
    g.fillStyle = cg;
    g.fillRect(colX - 18, -50 - pyOff * 0.3, 36, 250);
    g.strokeStyle = colTint;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(colX - 18, -50);
    g.lineTo(colX - 18, 175);
    g.moveTo(colX + 18, -50);
    g.lineTo(colX + 18, 175);
    g.stroke();

    // Hovering Witness/Vow fractured obsidian monolith shards flanking outer columns with golden resonance threads
    if (!isLow && idx % 2 === 1) {
      const mY = 48 + Math.sin(t * 0.9 + idx * 1.7) * 8 - pyOff * 0.4;
      const mX = colX + (idx % 3 === 1 ? -46 : 46);
      g.fillStyle = stg === 3 || stg === 4 ? '#150826' : '#08121c';
      g.strokeStyle = stg === 6 ? 'rgba(253, 224, 130, 0.55)' : stg >= 3 && stg <= 4 ? 'rgba(216, 180, 254, 0.48)' : 'rgba(125, 211, 252, 0.42)';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(mX, mY - 34);
      g.lineTo(mX + 14, mY - 8);
      g.lineTo(mX + 6, mY + 26);
      g.lineTo(mX - 12, mY + 14);
      g.closePath();
      g.fill();
      g.stroke();
      // Fine golden Witness resonance tether line
      g.strokeStyle = stg === 6 ? 'rgba(254, 240, 138, 0.24)' : 'rgba(212, 168, 79, 0.20)';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(mX, mY - 34);
      g.lineTo(mX, -60);
      g.stroke();
    }
  });

  if (stg === 1) {
    // =========================================================================
    // STAGE I — THE DROWNED GATE: COLOSSAL SLUICE FACE, RIB GATE & WATER DROPS
    // =========================================================================
    // Distinct Stage I cold storm-blue & wet slate courtyard glaze + glistening rain-rippled specular puddles
    const stg1FloorG = g.createLinearGradient(0, 280, 0, 740);
    stg1FloorG.addColorStop(0, 'rgba(6, 22, 34, 0.36)');
    stg1FloorG.addColorStop(0.5, 'rgba(14, 48, 68, 0.24)');
    stg1FloorG.addColorStop(1, 'rgba(3, 12, 22, 0.42)');
    g.fillStyle = stg1FloorG;
    g.fillRect(140, 280, 960, 440);
    // Concentric rainwater ripples across courtyard flagstones
    for (let rpI = 0; rpI < 7; rpI++) {
      const rx = 280 + ((rpI * 137) % 680);
      const ry = 350 + ((rpI * 89) % 240);
      const rProg = (t * 0.72 + rpI * 0.19) % 1;
      g.strokeStyle = `rgba(186, 230, 253, ${((1 - rProg) * 0.28).toFixed(3)})`;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(rx, ry, 6 + rProg * 28, (6 + rProg * 28) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    }

    // Towering cathedral-scale basalt & iron sluice dam face filling the open northern horizon
    const damX = 240;
    const damW = 720;
    const damTop = -230;
    const damBot = 286;

    // Giant Counter-Rotating Deep Stone Cryo-Intake Turbines recessed behind the outer sluice shoulders
    if (!isLow) {
      [182, 1018].forEach((tx, ti) => {
        const ty = 138;
        g.save();
        g.translate(tx - pxOff * 0.45, ty);
        g.fillStyle = 'rgba(4, 12, 22, 0.92)';
        g.beginPath();
        g.arc(0, 0, 88, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = 'rgba(56, 189, 248, 0.32)';
        g.lineWidth = 5;
        g.stroke();
        const fRot = t * (ti === 0 ? 0.32 : -0.32);
        g.strokeStyle = 'rgba(125, 211, 252, 0.24)';
        g.lineWidth = 6;
        for (let b = 0; b < 8; b++) {
          const a = fRot + (b * Math.PI) / 4;
          g.beginPath();
          g.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
          g.lineTo(Math.cos(a) * 82, Math.sin(a) * 82);
          g.stroke();
        }
        g.restore();
      });
    }

    const damG = g.createLinearGradient(0, damTop, 0, damBot);
    damG.addColorStop(0, '#010408');
    damG.addColorStop(0.35, '#071520');
    damG.addColorStop(0.76, '#122b3b');
    damG.addColorStop(1, '#081822');
    g.fillStyle = damG;
    g.fillRect(damX, damTop, damW, damBot - damTop);

    // Sweeping Deep Stone signal-amber searchlight beams scanning the outer sluice mist
    if (!isLow) {
      [295, 905].forEach((lx, li) => {
        const sweep = Math.sin(t * 0.55 + li * Math.PI) * 76;
        const beamG = g.createLinearGradient(lx, 42, lx + sweep, 330);
        beamG.addColorStop(0, 'rgba(125, 211, 252, 0.22)');
        beamG.addColorStop(1, 'rgba(56, 189, 248, 0)');
        g.fillStyle = beamG;
        g.beginPath();
        g.moveTo(lx - 8, 42);
        g.lineTo(lx + 8, 42);
        g.lineTo(lx + sweep + 62, 330);
        g.lineTo(lx + sweep - 62, 330);
        g.closePath();
        g.fill();
      });
    }

    // Towering recessed upper nave arch & cold vault light shaft dropping onto the central turbine
    g.fillStyle = 'rgba(2, 7, 13, 0.78)';
    g.fillRect(365, -180, 470, 456);
    const naveRay = g.createLinearGradient(600, -180, 600, 286);
    naveRay.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
    naveRay.addColorStop(0.45, 'rgba(56, 189, 248, 0.10)');
    naveRay.addColorStop(1, 'rgba(56, 189, 248, 0)');
    g.fillStyle = naveRay;
    g.beginPath();
    g.moveTo(455, -180);
    g.lineTo(745, -180);
    g.lineTo(830, 286);
    g.lineTo(370, 286);
    g.closePath();
    g.fill();

    // SUNKEN ROSE OCULUS / BRONZE ASTROLABE STAINED WINDOW crowning the Drowned Gate!
    g.save();
    g.translate(600, -24);
    const oculusG = g.createRadialGradient(0, 0, 8, 0, 0, 108);
    oculusG.addColorStop(0, 'rgba(240, 249, 255, 0.62)');
    oculusG.addColorStop(0.42, 'rgba(125, 211, 252, 0.28)');
    oculusG.addColorStop(0.75, 'rgba(212, 168, 79, 0.14)');
    oculusG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = oculusG;
    g.beginPath();
    g.arc(0, 0, 108, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(212, 168, 79, 0.68)';
    g.lineWidth = 4.2;
    g.beginPath();
    g.arc(0, 0, 84, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 56, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, 24, 0, Math.PI * 2);
    g.stroke();
    // 12 stained-glass gothic spokes + outer petal trefoils
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6 + t * 0.025;
      g.strokeStyle = k % 3 === 0 ? 'rgba(253, 224, 130, 0.62)' : 'rgba(148, 214, 245, 0.36)';
      g.lineWidth = k % 3 === 0 ? 2.4 : 1.3;
      g.beginPath();
      g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      g.lineTo(Math.cos(a) * 84, Math.sin(a) * 84);
      g.stroke();
      g.fillStyle = k % 2 === 0 ? 'rgba(125, 211, 252, 0.24)' : 'rgba(253, 224, 130, 0.18)';
      g.beginPath();
      g.arc(Math.cos(a) * 69, Math.sin(a) * 69, 9, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // Heavy stepped masonry archways & carved bronze frieze across the dam shoulder
    g.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    g.lineWidth = 2.6;
    g.strokeRect(damX, damTop, damW, damBot - damTop);
    for (let sx = damX + 36; sx <= damX + damW - 36; sx += 92) {
      g.fillStyle = 'rgba(4, 11, 18, 0.64)';
      g.fillRect(sx - 18, -80, 36, 130);
      g.strokeStyle = 'rgba(125, 211, 252, 0.14)';
      g.lineWidth = 1.2;
      g.strokeRect(sx - 18, -80, 36, 130);
    }

    // Sweeping vertical Gothic stone & iron Rib Gate buttresses (7 stepped cathedral piers)
    [275, 365, 480, 600, 720, 835, 925].forEach((rx, rIdx) => {
      const isCenter = rIdx === 3;
      const rw = isCenter ? 36 : rIdx % 2 === 0 ? 28 : 22;
      const ribG = g.createLinearGradient(rx - rw * 0.5, damTop, rx + rw * 0.5, damBot);
      ribG.addColorStop(0, '#050e16');
      ribG.addColorStop(0.5, isCenter ? '#224559' : '#193647');
      ribG.addColorStop(1, '#0b1e29');
      g.fillStyle = ribG;
      g.fillRect(rx - rw * 0.5, damTop, rw, damBot - damTop + 10);
      // Beveled left specular edge on each cathedral pier for bold 3D read
      g.fillStyle = isCenter ? 'rgba(212, 168, 79, 0.28)' : 'rgba(125, 211, 252, 0.16)';
      g.fillRect(rx - rw * 0.5, damTop + 30, 4, damBot - damTop - 24);
      g.strokeStyle = isCenter ? 'rgba(212, 168, 79, 0.55)' : 'rgba(125, 211, 252, 0.22)';
      g.lineWidth = 1.6;
      g.strokeRect(rx - rw * 0.5, damTop, rw, damBot - damTop + 10);
    });

    // Colossal iron mooring chains hanging from the high ceiling vault into the sluice shoulders
    [395, 805].forEach((cxChain, ci) => {
      const sway = Math.sin(t * 0.9 + ci * 1.4) * 3.5;
      g.strokeStyle = '#6f5536';
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(cxChain + sway, damTop);
      g.lineTo(cxChain, 184);
      g.stroke();
      g.strokeStyle = '#c49650';
      g.lineWidth = 1.4;
      for (let ly = damTop + 18; ly < 180; ly += 18) {
        const frac = (ly - damTop) / 414;
        g.strokeRect(cxChain + sway * (1 - frac) - 4, ly - 5, 8, 10);
      }
    });

    // Horizontal bronze & iron sluice cross-lintels binding the ribs
    [42, 118, 206, 266].forEach((ly, lIdx) => {
      g.fillStyle = lIdx === 2 ? '#213a4a' : '#0f222e';
      g.fillRect(damX - 12, ly, damW + 24, lIdx === 3 ? 22 : 16);
      g.strokeStyle = lIdx === 2 ? 'rgba(212, 168, 79, 0.52)' : 'rgba(56, 189, 248, 0.24)';
      g.lineWidth = 1.6;
      g.strokeRect(damX - 12, ly, damW + 24, lIdx === 3 ? 22 : 16);
    });

    // Giant slowly grinding bronze sluice-wheel gears embedded across the Sluice Face
    [418, 600, 782].forEach((gx, idx) => {
      const rGear = idx === 1 ? 62 : 40;
      const gy = idx === 1 ? 148 : 160;
      const rot = t * (idx === 1 ? -0.14 : 0.22) * (cr.brazierFirstLit ? 2.0 : 1);
      g.save();
      g.translate(gx, gy);
      g.fillStyle = 'rgba(4, 11, 18, 0.78)';
      g.beginPath();
      g.arc(0, 0, rGear - 4, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = idx === 1 ? '#d4a150' : '#648599';
      g.lineWidth = idx === 1 ? 6.5 : 4;
      g.beginPath();
      g.arc(0, 0, rGear, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 12; k++) {
        const a = rot + (k * Math.PI) / 6;
        g.beginPath();
        g.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
        g.lineTo(Math.cos(a) * (rGear + 11), Math.sin(a) * (rGear + 11));
        g.stroke();
      }
      if (idx === 1) {
        const eyeG = g.createRadialGradient(0, 0, 2, 0, 0, 40);
        eyeG.addColorStop(0, 'rgba(224, 242, 254, 0.85)');
        eyeG.addColorStop(0.45, 'rgba(56, 189, 248, 0.35)');
        eyeG.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = eyeG;
        g.beginPath();
        g.arc(0, 0, 40, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    });

    // Twin colossal thundering Water Drops pouring from arched bronze sluice mouths into the courtyard!
    [492, 708].forEach((wx, idx) => {
      // Dark arched sluice mouth
      g.fillStyle = '#030a10';
      g.fillRect(wx - 40, 144, 80, 58);
      g.strokeStyle = '#9bb8c9';
      g.lineWidth = 2.6;
      g.strokeRect(wx - 40, 144, 80, 58);

      // Luminous aerated water curtain dropping down onto the courtyard rim
      const wf = g.createLinearGradient(wx, 164, wx, 326);
      wf.addColorStop(0, 'rgba(224, 242, 254, 0.78)');
      wf.addColorStop(0.52, 'rgba(56, 189, 248, 0.46)');
      wf.addColorStop(1, 'rgba(14, 116, 144, 0.04)');
      g.fillStyle = wf;
      g.fillRect(wx - 34, 164, 68, 160);

      // Fast vertical falling water ribbons
      g.strokeStyle = 'rgba(240, 249, 255, 0.78)';
      g.lineWidth = 2;
      for (let k = 0; k < 11; k++) {
        const fy = 166 + ((t * 165 + k * 20 + idx * 17) % 138);
        const fxOff = -27 + (k % 9) * 6.8;
        g.beginPath();
        g.moveTo(wx + fxOff, fy);
        g.lineTo(wx + fxOff, Math.min(316, fy + 28));
        g.stroke();
      }

      // Churning mist & whitewater impact plume right at the courtyard rim
      const foamR = 46 + Math.sin(t * 5.6 + idx * 1.4) * 6;
      const fm = g.createRadialGradient(wx, 304, 4, wx, 304, foamR);
      fm.addColorStop(0, 'rgba(240, 249, 255, 0.68)');
      fm.addColorStop(0.55, 'rgba(125, 211, 252, 0.28)');
      fm.addColorStop(1, 'rgba(56, 189, 248, 0)');
      g.fillStyle = fm;
      g.beginPath();
      g.ellipse(wx, 304, foamR, foamR * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();

      // Recessed carved feeder trench carrying water straight from the falls into the central basin
      g.strokeStyle = 'rgba(56, 189, 248, 0.36)';
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(wx, 308);
      g.lineTo(cx, cy - 36);
      g.stroke();
    });

    // Monumental Central Sunken Sluice Basin + concentric bronze drain rings
    g.fillStyle = 'rgba(3, 12, 20, 0.88)';
    g.beginPath();
    g.ellipse(cx, cy, 114, 114 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#38bdf8';
    g.globalAlpha = 0.52;
    g.lineWidth = 2.6;
    g.stroke();
    g.strokeStyle = 'rgba(212, 168, 79, 0.38)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(cx, cy, 126, 126 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#475569';
    g.lineWidth = 2;
    for (let gx = cx - 88; gx <= cx + 88; gx += 16) {
      g.beginPath();
      g.moveTo(gx, cy - 48);
      g.lineTo(gx, cy + 48);
      g.stroke();
    }
    g.globalAlpha = 1;

    // Weeping iron aqueduct gargoyle-spouts pouring slender silver ribbons on outer flanks
    [322, 878].forEach((gx, gi) => {
      g.fillStyle = '#1b3444';
      g.fillRect(gx - 8, 222, 16, 14);
      g.strokeStyle = 'rgba(212, 168, 79, 0.45)';
      g.lineWidth = 1.4;
      g.strokeRect(gx - 8, 222, 16, 14);
      const wg = g.createLinearGradient(gx, 236, gx, 316);
      wg.addColorStop(0, 'rgba(224, 242, 254, 0.65)');
      wg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      g.fillStyle = wg;
      g.fillRect(gx - 4, 236, 8, 80);
      const rp = (t * 0.9 + gi * 0.5) % 1;
      g.strokeStyle = `rgba(186, 230, 253, ${((1 - rp) * 0.45).toFixed(3)})`;
      g.lineWidth = 1.3;
      g.beginPath();
      g.ellipse(gx, 314, 8 + rp * 24, (8 + rp * 24) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    });

    // Sacred lit Oracle pools on the wet stone floor
    (cr.braziers || []).forEach((b: any) => {
      if (!b.lit) return;
      const bg = g.createRadialGradient(b.x, b.y, 4, b.x, b.y, 92);
      bg.addColorStop(0, 'rgba(134, 239, 172, 0.34)');
      bg.addColorStop(0.55, 'rgba(56, 189, 248, 0.16)');
      bg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      g.fillStyle = bg;
      g.beginPath();
      g.ellipse(b.x, b.y, 92, 92 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();
    });
  } else if (stg === 2) {
    // =========================================================================
    // STAGE II — THALASSAR'S FLOODGATE HALL: MONUMENTAL TEMPLAR DAIS & 6 RIM CONDUITS
    // =========================================================================
    const chainBreaks = cr.wardenRitual?.chainBreaks ?? cr.wardenChainBreaks ?? 0;
    const isActive = cr.pullState === 'active';
    const wState = cr.wardenRitual?.wardenState || cr.wardenState || 'sealed';
    const isPhase2 = wState === 'breached' || wState === 'collapse';
    const rot = t * (isActive ? (isPhase2 ? 1.45 : 0.95) + chainBreaks * 0.35 : 0.22);

    // Distinct Stage II Oxidized-Bronze & Hydro-Furnace Iron Deck Wash across the massive 1080x800 Boss Hall!
    const deckG = g.createRadialGradient(cx, cy, 40, cx, cy, 560);
    if (isPhase2) {
      deckG.addColorStop(0, 'rgba(124, 45, 18, 0.42)');
      deckG.addColorStop(0.55, 'rgba(36, 18, 16, 0.36)');
      deckG.addColorStop(1, 'rgba(8, 10, 14, 0.56)');
    } else {
      deckG.addColorStop(0, 'rgba(66, 46, 24, 0.34)');
      deckG.addColorStop(0.55, 'rgba(20, 28, 34, 0.32)');
      deckG.addColorStop(1, 'rgba(6, 12, 18, 0.50)');
    }
    g.fillStyle = deckG;
    g.fillRect(340, 208, 1080, 800);

    // Concentric bolted bronze hydraulic orbit track rings framing the Templar boss room!
    g.save();
    g.translate(cx, cy);
    g.scale(1, ISO_ELLIPSE_Y);
    [255, 345, 435].forEach((orbR, oi) => {
      g.strokeStyle = isPhase2
        ? oi === 1
          ? 'rgba(251, 146, 60, 0.34)'
          : 'rgba(180, 83, 9, 0.22)'
        : oi === 1
          ? 'rgba(212, 168, 79, 0.30)'
          : 'rgba(100, 116, 139, 0.18)';
      g.lineWidth = oi === 1 ? 3 : 1.5;
      g.beginPath();
      g.arc(0, 0, orbR, 0, Math.PI * 2);
      g.stroke();
    });
    g.restore();

    // Towering North Sluice Dam Wall & Twin Spillway Arches rising behind the 1080x800 Boss Hall!
    const dam2G = g.createLinearGradient(0, 32, 0, 210);
    dam2G.addColorStop(0, '#03080e');
    dam2G.addColorStop(0.6, '#0b1b26');
    dam2G.addColorStop(1, '#142c3b');
    g.fillStyle = dam2G;
    g.fillRect(460, 32, 840, 178);
    g.strokeStyle = isPhase2 ? 'rgba(251, 146, 60, 0.48)' : 'rgba(212, 168, 79, 0.38)';
    g.lineWidth = 2.4;
    g.strokeRect(460, 32, 840, 178);

    // Three colossal recessed floodgate arches & twin pouring spillway cascades
    [600, 880, 1160].forEach((ix, idx) => {
      g.fillStyle = '#050d14';
      g.fillRect(ix - 34, 86, 68, 120);
      g.strokeStyle = idx === 1 ? (isPhase2 ? '#fb923c' : '#d4a359') : '#4a6b7d';
      g.lineWidth = 2.4;
      g.strokeRect(ix - 34, 86, 68, 120);
      if (idx !== 1) {
        // Pouring waterfall columns feeding the North sluice grates
        const wfG = g.createLinearGradient(0, 92, 0, 210);
        wfG.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
        wfG.addColorStop(1, 'rgba(186, 230, 253, 0.72)');
        g.fillStyle = wfG;
        g.fillRect(ix - 22, 92, 44, 118);
        g.strokeStyle = 'rgba(224, 242, 254, 0.68)';
        g.lineWidth = 1.6;
        for (let k = 0; k < 5; k++) {
          const sx = ix - 16 + k * 8;
          const sy = 96 + ((t * 150 + k * 24 + idx * 17) % 92);
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(sx, Math.min(208, sy + 20));
          g.stroke();
        }
      }
    });

    // Giant overhead North Crown Gear silhouette above the center arch
    g.save();
    g.translate(880, 72);
    g.strokeStyle = isPhase2 ? 'rgba(251, 146, 60, 0.54)' : 'rgba(212, 168, 79, 0.42)';
    g.lineWidth = 5;
    g.beginPath();
    g.arc(0, 0, 48, 0, Math.PI * 2);
    g.stroke();
    for (let i = 0; i < 10; i++) {
      const a = -rot * 0.5 + (i * Math.PI) / 5;
      g.beginPath();
      g.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
      g.lineTo(Math.cos(a) * 56, Math.sin(a) * 56);
      g.stroke();
    }
    g.restore();

    // Twin Colossal Swinging Cathedral Anchor-Pendulums in the high background vault
    [575, 1185].forEach((pxAnchor, pIdx) => {
      const swing = Math.sin(t * (isPhase2 ? 1.45 : 0.72) + pIdx * Math.PI) * 0.24;
      g.save();
      g.translate(pxAnchor, -20);
      g.rotate(swing);
      g.strokeStyle = isPhase2 ? 'rgba(251, 146, 60, 0.42)' : 'rgba(148, 163, 184, 0.28)';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, 148);
      g.stroke();
      g.fillStyle = isPhase2 ? 'rgba(62, 24, 16, 0.85)' : 'rgba(15, 29, 40, 0.85)';
      g.strokeStyle = isPhase2 ? 'rgba(251, 146, 60, 0.65)' : 'rgba(212, 168, 79, 0.45)';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(0, 134);
      g.lineTo(20, 158);
      g.lineTo(0, 174);
      g.lineTo(-20, 158);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    });

    // Pressurized Cathedral Steam Plumes venting from the twin spillway arches
    [600, 1160].forEach((sx, si) => {
      for (let p = 0; p < 3; p++) {
        const prog = (t * (isPhase2 ? 1.3 : 0.7) + p * 0.33 + si * 0.5) % 1;
        const py = 204 - prog * 78;
        const pr = 16 + prog * 34;
        const sg = g.createRadialGradient(sx, py, 2, sx, py, pr);
        sg.addColorStop(0, isPhase2 ? `rgba(253, 186, 116, ${((1 - prog) * 0.26).toFixed(3)})` : `rgba(224, 242, 254, ${((1 - prog) * 0.22).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = sg;
        g.beginPath();
        g.arc(sx + Math.sin(t * 2 + p) * 8, py, pr, 0, Math.PI * 2);
        g.fill();
      }
    });

    // Towering iron anchor chains rising from the wide hall corners straight up into ceiling darkness!
    const chainAnchors = [
      { x: cx - 340, y: cy - 210, broken: chainBreaks >= 1 },
      { x: cx + 340, y: cy - 210, broken: chainBreaks >= 2 },
      { x: cx, y: cy - 270, broken: chainBreaks >= 3 }
    ];
    chainAnchors.forEach((ca, idx) => {
      const sway = ca.broken ? Math.sin(t * 3.8 + idx) * 28 : Math.sin(t * 1.1 + idx) * 4;
      const topY = ca.y - 290;
      g.strokeStyle = ca.broken ? '#f87171' : '#8a6b48';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(ca.x + sway, topY);
      g.lineTo(ca.x, ca.broken ? ca.y - 45 : ca.y);
      g.stroke();
      g.strokeStyle = ca.broken ? '#fca5a5' : '#d4a36a';
      g.lineWidth = 1.8;
      const endY = ca.broken ? ca.y - 45 : ca.y;
      for (let ly = topY + 14; ly < endY; ly += 18) {
        const frac = (ly - topY) / Math.max(1, endY - topY);
        const lx = ca.x + sway * (1 - frac);
        g.strokeRect(lx - 4.5, ly - 5.5, 9, 11);
      }
      if (ca.broken) {
        g.fillStyle = 'rgba(248, 113, 113, 0.24)';
        g.beginPath();
        g.ellipse(ca.x, ca.y, 38, 38 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
        g.fill();
      }
    });

    // PHASE 2 FLOOR BREACH: Outer West & East Sluice Trenches flood into roaring rushing torrents!
    if (isPhase2) {
      const hy0 = 216;
      const hy1 = 1004;
      [352, 1346].forEach((chX, sIdx) => {
        const chW = 62;
        const cg = g.createLinearGradient(chX, hy0, chX + chW, hy0);
        cg.addColorStop(0, 'rgba(6, 48, 72, 0.88)');
        cg.addColorStop(0.5, 'rgba(14, 116, 144, 0.74)');
        cg.addColorStop(1, 'rgba(6, 48, 72, 0.88)');
        g.fillStyle = cg;
        g.fillRect(chX, hy0, chW, hy1 - hy0);
        g.strokeStyle = 'rgba(125, 211, 252, 0.78)';
        g.lineWidth = 2.4;
        g.strokeRect(chX, hy0, chW, hy1 - hy0);
        g.strokeStyle = 'rgba(224, 242, 254, 0.80)';
        g.lineWidth = 2.2;
        for (let k = 0; k < 16; k++) {
          const sy = hy0 + ((t * 210 + k * 48 + sIdx * 23) % (hy1 - hy0 - 26));
          const sx = chX + 12 + ((k * 13) % (chW - 24));
          g.beginPath();
          g.moveTo(sx, sy);
          g.lineTo(sx, sy + 22);
          g.stroke();
        }
      });
    }

    // Radial pressurized brine conduits connecting the central Floodgate Dais to all 6 Rim Oracles
    (anc.depositories || []).forEach((dp) => {
      g.strokeStyle = '#3f3024';
      g.lineWidth = 10;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(dp.x, dp.y);
      g.stroke();
      g.strokeStyle = isPhase2 ? 'rgba(251, 146, 60, 0.54)' : 'rgba(103, 232, 249, 0.48)';
      g.lineWidth = 3;
      g.setLineDash([12, 8]);
      g.lineDashOffset = -t * 48;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(dp.x, dp.y);
      g.stroke();
      g.setLineDash([]);
    });

    // Monumental Central Stepped Bronze-and-Slate Boss Dais (wide orbit track surrounds it!)
    g.save();
    g.translate(cx, cy);
    g.scale(1, ISO_ELLIPSE_Y);
    g.fillStyle = isPhase2 ? 'rgba(22, 10, 8, 0.92)' : 'rgba(9, 14, 19, 0.90)';
    g.beginPath();
    g.arc(0, 0, 178, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = isPhase2 ? '#fb923c' : '#9c6e3b';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(0, 0, 166, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = isPhase2 ? '#fde047' : '#e5a958';
    g.lineWidth = 4.5;
    for (let i = 0; i < 8; i++) {
      const a = rot + (i * Math.PI) / 4;
      g.beginPath();
      g.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
      g.lineTo(Math.cos(a) * 164, Math.sin(a) * 164);
      g.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const a = rot + (i * Math.PI) / 8;
      g.beginPath();
      g.moveTo(Math.cos(a) * 164, Math.sin(a) * 164);
      g.lineTo(Math.cos(a) * 182, Math.sin(a) * 182);
      g.stroke();
    }
    const tGlow = g.createRadialGradient(0, 0, 6, 0, 0, isPhase2 ? 96 : 64);
    tGlow.addColorStop(0, isPhase2 ? 'rgba(251, 146, 60, 0.72)' : isActive ? 'rgba(103, 232, 249, 0.56)' : 'rgba(45, 212, 191, 0.30)');
    tGlow.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = tGlow;
    g.beginPath();
    g.arc(0, 0, isPhase2 ? 96 : 64, 0, Math.PI * 2);
    g.fill();
    g.restore();

    // PHASE 2+ FLOOR FRACTURE LINES radiating across the arena!
    if (isPhase2 || (isActive && chainBreaks > 0)) {
      g.save();
      for (let i = 0; i < 8; i++) {
        const a = i * (Math.PI / 4) + 0.18;
        g.strokeStyle = isPhase2
          ? i % 2 === 0
            ? 'rgba(251, 146, 60, 0.68)'
            : 'rgba(56, 189, 248, 0.54)'
          : 'rgba(56, 189, 248, 0.42)';
        g.lineWidth = isPhase2 ? 3.2 : 2.2;
        g.beginPath();
        g.moveTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120 * ISO_ELLIPSE_Y);
        g.lineTo(cx + Math.cos(a + 0.10) * 285, cy + Math.sin(a + 0.10) * 285 * ISO_ELLIPSE_Y);
        g.lineTo(cx + Math.cos(a - 0.06) * 430, cy + Math.sin(a - 0.06) * 430 * ISO_ELLIPSE_Y);
        g.stroke();
      }
      g.restore();
    }

    // ENVIRONMENTAL FORESHADOWING (Stage II Approach & Pull Threshold): Anchor-gouged drag trenches, snapped links & crushed husks
    g.save();
    for (let gi = 0; gi < 3; gi++) {
      const gy = cy - 42 + gi * 44;
      g.strokeStyle = 'rgba(4, 10, 16, 0.72)';
      g.lineWidth = 5.5;
      g.beginPath();
      g.moveTo(356, gy);
      g.quadraticCurveTo(445, gy + (gi - 1) * 14, 540, gy + (gi - 1) * 8);
      g.stroke();
      g.strokeStyle = isPhase2 ? 'rgba(251, 146, 60, 0.24)' : 'rgba(103, 232, 249, 0.18)';
      g.lineWidth = 1.6;
      g.stroke();
    }
    // Crushed rusted automaton husk & severed bronze chain links beside the pull threshold
    [
      { hx: 418, hy: cy - 72, ang: -0.32 },
      { hx: 454, hy: cy + 78, ang: 0.45 }
    ].forEach((wreck) => {
      g.save();
      g.translate(wreck.hx, wreck.hy);
      g.rotate(wreck.ang);
      g.fillStyle = '#0c1821';
      g.strokeStyle = 'rgba(148, 163, 184, 0.42)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.strokeStyle = '#9c6e3b';
      g.lineWidth = 2.2;
      g.setLineDash([5, 3]);
      g.beginPath();
      g.moveTo(-22, 6);
      g.lineTo(18, -4);
      g.stroke();
      g.setLineDash([]);
      g.restore();
    });
    g.restore();
  } else if (stg === 3) {
    // =========================================================================
    // STAGE III — THE WHISPERING GALLERY: INFINITE MIRROR COLONNADE & LYING REFLECTIONS
    // =========================================================================
    // Distinct Stage III Deep Amethyst-Indigo & Liquid-Mercury Mirror Marble Floor Wash (completely distinct from Stage I!)
    const galG = g.createLinearGradient(320, 240, 1040, 720);
    galG.addColorStop(0, 'rgba(38, 14, 68, 0.56)');
    galG.addColorStop(0.5, 'rgba(20, 10, 44, 0.62)');
    galG.addColorStop(1, 'rgba(54, 16, 82, 0.52)');
    g.fillStyle = galG;
    g.fillRect(300, 236, 760, 484);

    // Towering Gothic Pointed Mirror-Glass Archway Wall along the North Colonnade!
    const archWallG = g.createLinearGradient(0, 76, 0, 268);
    archWallG.addColorStop(0, '#090414');
    archWallG.addColorStop(0.65, '#1e0e38');
    archWallG.addColorStop(1, '#120824');
    g.fillStyle = archWallG;
    g.fillRect(330, 76, 700, 192);
    for (let rx = 385; rx <= 975; rx += 98) {
      // Pointed Gothic silver-amethyst mirror lancet
      const lancG = g.createLinearGradient(rx, 92, rx, 260);
      lancG.addColorStop(0, 'rgba(232, 121, 249, 0.42)');
      lancG.addColorStop(0.45, 'rgba(192, 132, 252, 0.18)');
      lancG.addColorStop(1, 'rgba(15, 23, 42, 0.65)');
      g.fillStyle = lancG;
      g.beginPath();
      g.moveTo(rx - 26, 260);
      g.lineTo(rx - 26, 152);
      g.quadraticCurveTo(rx - 22, 104, rx, 92);
      g.quadraticCurveTo(rx + 22, 104, rx + 26, 152);
      g.lineTo(rx + 26, 260);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(216, 180, 254, 0.56)';
      g.lineWidth = 2;
      g.stroke();
      // Diagonal liquid-mercury glint across each mirror pane
      const glintY = 128 + ((t * 24 + rx * 0.15) % 110);
      g.strokeStyle = 'rgba(245, 208, 254, 0.35)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(rx - 18, glintY + 12);
      g.lineTo(rx + 18, glintY - 12);
      g.stroke();

      // Suspended Vow obsidian pyramid shard levitating before alternate mirror bays
      if (!isLow && (rx - 385) % 196 === 0) {
        const lev = Math.sin(t * 1.4 + rx * 0.02) * 5;
        g.fillStyle = '#0c0518';
        g.strokeStyle = 'rgba(253, 224, 130, 0.58)';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(rx, 54 + lev);
        g.lineTo(rx + 16, 98 + lev);
        g.lineTo(rx, 120 + lev);
        g.lineTo(rx - 16, 98 + lev);
        g.closePath();
        g.fill();
        g.stroke();
      }
    }

    // Repeating cathedral mirror-rib bays stretching into darkness on N & S walls
    for (let rx = 370; rx <= 980; rx += 86) {
      g.fillStyle = 'rgba(7, 5, 18, 0.44)';
      g.fillRect(rx - 12, 266, 24, 426);
      // Tall silver-violet mirror panels reflecting a false endless corridor!
      const mg = g.createLinearGradient(rx, 266, rx, 314);
      mg.addColorStop(0, 'rgba(192, 132, 252, 0.34)');
      mg.addColorStop(0.5, 'rgba(127, 224, 255, 0.16)');
      mg.addColorStop(1, 'rgba(15, 23, 42, 0)');
      g.fillStyle = mg;
      g.fillRect(rx - 9, 266, 18, 52);

      // Subtle mirror-shimmer vertical shafts across the nave floor
      g.strokeStyle = 'rgba(192, 132, 252, 0.28)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(rx, 270);
      g.lineTo(rx, 692);
      g.stroke();
    }

    // Center aisle reflective obsidian runner showing inverted ghost pillars + Witness golden mandala inlay
    const aisleG = g.createLinearGradient(350, cy, 1010, cy);
    aisleG.addColorStop(0, 'rgba(15, 23, 42, 0.12)');
    aisleG.addColorStop(0.5, 'rgba(103, 232, 249, 0.16)');
    aisleG.addColorStop(1, 'rgba(15, 23, 42, 0.12)');
    g.fillStyle = aisleG;
    g.fillRect(350, cy - 36, 660, 72);
    g.strokeStyle = 'rgba(167, 139, 250, 0.36)';
    g.lineWidth = 1.4;
    g.strokeRect(350, cy - 36, 660, 72);

    // Witness-style concentric gilded geometric mandala at gallery center
    g.save();
    g.translate(cx, cy);
    g.scale(1, ISO_ELLIPSE_Y);
    g.strokeStyle = 'rgba(212, 168, 79, 0.34)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(0, 0, 128, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(0, -144);
    g.lineTo(144, 0);
    g.lineTo(0, 144);
    g.lineTo(-144, 0);
    g.closePath();
    g.stroke();
    g.restore();

    // Hanging Crystal Cathedral Censers / Chandeliers casting amethyst-silver pools down the aisle
    [455, 680, 905].forEach((chX, ci) => {
      const sway = Math.sin(t * 1.15 + ci * 1.6) * 5;
      const poolR = 68 + Math.sin(t * 2.2 + ci) * 6;
      const pg = g.createRadialGradient(chX + sway * 0.4, cy, 4, chX + sway * 0.4, cy, poolR);
      pg.addColorStop(0, 'rgba(232, 121, 249, 0.16)');
      pg.addColorStop(0.55, 'rgba(127, 224, 255, 0.08)');
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = pg;
      g.beginPath();
      g.ellipse(chX + sway * 0.4, cy, poolR, poolR * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();

      // Subtle mirrored ghost-arch silhouette beneath the obsidian center runner
      g.strokeStyle = 'rgba(216, 180, 254, 0.22)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(chX, cy, 26, 26 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    });

    // Taut amethyst-gold Witness resonance threads stitching between gallery bays
    if (!isLow) {
      g.strokeStyle = 'rgba(216, 180, 254, 0.22)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(385, 118);
      g.lineTo(680, 84);
      g.lineTo(975, 118);
      g.stroke();
    }

    // Drifting cathedral incense mist ribbons
    for (let m = 0; m < 6; m++) {
      const mx = 380 + ((t * 18 + m * 115) % 620);
      const my = cy - 110 + (m % 3) * 110 + Math.sin(t * 0.9 + m) * 12;
      const mg2 = g.createRadialGradient(mx, my, 4, mx, my, 68);
      mg2.addColorStop(0, 'rgba(216, 180, 254, 0.11)');
      mg2.addColorStop(1, 'rgba(216, 180, 254, 0)');
      g.fillStyle = mg2;
      g.beginPath();
      g.ellipse(mx, my, 68, 28, 0, 0, Math.PI * 2);
      g.fill();
    }
  } else if (stg === 4) {
    // =========================================================================
    // STAGE IV — TWIN MIRROR SANCTUM: DUAL OPPOSING THRONES OVER FALSE-REFLECTION WATER
    // =========================================================================
    // Dramatic Split-Palette Sanctuary Floor: West Glacial Frost-Silver Crystal vs East Velvety Obsidian-Magenta Eclipse!
    const westG = g.createLinearGradient(340, 250, cx, 630);
    westG.addColorStop(0, 'rgba(18, 64, 96, 0.68)');
    westG.addColorStop(0.6, 'rgba(56, 189, 248, 0.28)');
    westG.addColorStop(1, 'rgba(8, 24, 42, 0.72)');
    g.fillStyle = westG;
    g.fillRect(340, 250, cx - 340, 380);

    const eastG = g.createLinearGradient(cx, 250, 1040, 630);
    eastG.addColorStop(0, 'rgba(28, 8, 42, 0.72)');
    eastG.addColorStop(0.4, 'rgba(192, 38, 211, 0.26)');
    eastG.addColorStop(1, 'rgba(68, 12, 82, 0.68)');
    g.fillStyle = eastG;
    g.fillRect(cx, 250, 1040 - cx, 380);

    // Towering North Mirror-Cathedral Backdrop (Left Glacial Stained Glass vs Right Eclipse Obsidian Vault)
    const nWallL = g.createLinearGradient(360, 88, cx, 254);
    nWallL.addColorStop(0, '#071b2b');
    nWallL.addColorStop(1, '#123d59');
    g.fillStyle = nWallL;
    g.fillRect(360, 88, cx - 360, 166);
    const nWallR = g.createLinearGradient(cx, 88, 1020, 254);
    nWallR.addColorStop(0, '#2a0d3d');
    nWallR.addColorStop(1, '#0e0517');
    g.fillStyle = nWallR;
    g.fillRect(cx, 88, 1020 - cx, 166);
    // Flanking Vespera cryo-spires (left) & Nyx tilted obsidian Pyramid monoliths (right)
    if (!isLow) {
      [420, 520].forEach((sx, si) => {
        g.fillStyle = 'rgba(127, 224, 255, 0.18)';
        g.strokeStyle = 'rgba(186, 230, 253, 0.56)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(sx, 28 + si * 18);
        g.lineTo(sx + 18, 214);
        g.lineTo(sx - 18, 214);
        g.closePath();
        g.fill();
        g.stroke();
      });
      [860, 960].forEach((px, pi) => {
        g.fillStyle = 'rgba(18, 6, 30, 0.94)';
        g.strokeStyle = 'rgba(232, 121, 249, 0.58)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(px - 18, 34 + pi * 14);
        g.lineTo(px + 22, 62 + pi * 14);
        g.lineTo(px + 12, 216);
        g.lineTo(px - 22, 198);
        g.closePath();
        g.fill();
        g.stroke();
      });
    }
    g.strokeStyle = 'rgba(248, 250, 252, 0.72)';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(cx, 72);
    g.lineTo(cx, 256);
    g.stroke();

    // Deep still obsidian mirror lake across the entire Sanctum floor reflecting an inverted sky
    const lakeG = g.createLinearGradient(380, 264, 1000, 616);
    lakeG.addColorStop(0, 'rgba(14, 52, 78, 0.42)');
    lakeG.addColorStop(0.5, 'rgba(9, 13, 28, 0.64)');
    lakeG.addColorStop(1, 'rgba(58, 14, 72, 0.44)');
    g.fillStyle = lakeG;
    g.fillRect(380, 264, 620, 352);

    // Inverted phantom cathedral spire & stained-glass eclipse dome shimmering beneath the mirror water!
    g.save();
    g.globalAlpha = 0.22 + 0.06 * Math.sin(t * 2.1);
    for (let s = -2; s <= 2; s++) {
      const sx = cx + s * 105;
      g.fillStyle = s < 0 ? '#7fe0ff' : s > 0 ? '#e879f9' : '#f8fafc';
      g.beginPath();
      g.moveTo(sx, cy + 125);
      g.lineTo(sx - 18, cy - 115);
      g.lineTo(sx + 18, cy - 115);
      g.closePath();
      g.fill();
    }
    // Split Inverted Rose Dome under the mirror lake: left frost-silver sunburst, right obsidian-violet eclipse
    g.translate(cx, cy);
    g.scale(1, ISO_ELLIPSE_Y);
    g.strokeStyle = 'rgba(127, 224, 255, 0.45)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(0, 0, 172, Math.PI * 0.5, Math.PI * 1.5);
    g.stroke();
    g.strokeStyle = 'rgba(232, 121, 249, 0.48)';
    g.beginPath();
    g.arc(0, 0, 172, -Math.PI * 0.5, Math.PI * 0.5);
    g.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6 + t * 0.06;
      const leftHalf = Math.cos(a) < 0;
      g.strokeStyle = leftHalf ? 'rgba(127, 224, 255, 0.30)' : 'rgba(232, 121, 249, 0.30)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(Math.cos(a) * 66, Math.sin(a) * 66);
      g.lineTo(Math.cos(a) * 172, Math.sin(a) * 172);
      g.stroke();
    }
    g.restore();

    // Dual Opposing Monumental Thrones on West (Vespera: Silver-Frost Glass) & East (Nyx: Obsidian Eclipse)
    const drawThrone = (tx: number, ty: number, dir: number, col: string, dark: string) => {
      g.save();
      // Throne dais steps
      g.fillStyle = dark;
      g.beginPath();
      g.ellipse(tx, ty, 44, 44 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.stroke();
      // Towering shard-spired throne back
      g.fillStyle = '#090e1a';
      g.beginPath();
      g.moveTo(tx - dir * 24, ty - 74);
      g.lineTo(tx - dir * 8, ty - 96);
      g.lineTo(tx + dir * 10, ty - 66);
      g.lineTo(tx + dir * 14, ty - 8);
      g.lineTo(tx - dir * 24, ty - 4);
      g.closePath();
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = 1.8;
      g.stroke();
      // Radiant throne halo
      const tg = g.createRadialGradient(tx, ty - 42, 4, tx, ty - 42, 58);
      tg.addColorStop(0, col);
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = 0.25;
      g.fillStyle = tg;
      g.beginPath();
      g.arc(tx, ty - 42, 58, 0, Math.PI * 2);
      g.fill();
      g.restore();
    };
    drawThrone(425, cy, 1, '#7fe0ff', 'rgba(14, 44, 66, 0.8)');
    drawThrone(955, cy, -1, '#e879f9', 'rgba(46, 14, 58, 0.8)');

    // Razor-sharp glass horizon seam splitting the Sanctum + Rotating Octagonal Stone Iris
    g.strokeStyle = 'rgba(248, 250, 252, 0.72)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(cx, 266);
    g.lineTo(cx, 614);
    g.stroke();

    g.save();
    g.translate(cx, cy);
    g.scale(1, ISO_ELLIPSE_Y);
    g.rotate(t * 0.34);
    g.strokeStyle = '#e879f9';
    g.lineWidth = 3;
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * 104;
      const py = Math.sin(a) * 104;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.stroke();
    g.rotate(-t * 0.62);
    g.strokeStyle = '#7fe0ff';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(0, 0, 62, 0, Math.PI * 2);
    g.stroke();
    g.restore();

    // ENVIRONMENTAL FORESHADOWING (Stage IV Pull Threshold): Razor-sliced glass gouges, shimmering shards & sundered sentinel husks
    g.save();
    for (let si = 0; si < 4; si++) {
      const sx = 398 + si * 28;
      const sy = cy - 64 + (si % 2) * 124;
      g.strokeStyle = si % 2 === 0 ? 'rgba(127, 224, 255, 0.48)' : 'rgba(232, 121, 249, 0.46)';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(sx - 18, sy - 6);
      g.lineTo(sx + 24, sy + 10);
      g.stroke();
      g.fillStyle = si % 2 === 0 ? 'rgba(224, 242, 254, 0.65)' : 'rgba(245, 208, 254, 0.65)';
      g.beginPath();
      g.moveTo(sx, sy - 5);
      g.lineTo(sx + 6, sy + 2);
      g.lineTo(sx - 3, sy + 6);
      g.closePath();
      g.fill();
    }
    [
      { hx: 410, hy: cy - 88 },
      { hx: 418, hy: cy + 90 }
    ].forEach((st, idx) => {
      g.fillStyle = '#0e1624';
      g.strokeStyle = idx === 0 ? 'rgba(127, 224, 255, 0.45)' : 'rgba(232, 121, 249, 0.45)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(st.hx - 10, st.hy);
      g.lineTo(st.hx - 4, st.hy - 22);
      g.lineTo(st.hx + 8, st.hy - 18);
      g.lineTo(st.hx + 12, st.hy);
      g.closePath();
      g.fill();
      g.stroke();
    });
    g.restore();
  } else if (stg === 5) {
    // =========================================================================
    // STAGE V — THE HEART APPROACH: LONG CATHEDRAL NAVE & DISTANT HEART GLOW
    // =========================================================================
    // Distinct Stage V Warm Candlelit Amber-Sandstone Viaduct suspended over a Midnight-Indigo Abyssal Chasm!
    const chasmG = g.createLinearGradient(0, 0, 0, wh);
    chasmG.addColorStop(0, 'rgba(3, 5, 16, 0.88)');
    chasmG.addColorStop(0.32, 'rgba(14, 12, 28, 0.35)');
    chasmG.addColorStop(0.68, 'rgba(14, 12, 28, 0.35)');
    chasmG.addColorStop(1, 'rgba(2, 4, 12, 0.92)');
    g.fillStyle = chasmG;
    g.fillRect(0, 0, ww, wh);

    // Warm golden sandstone nave deck glaze + gilded liturgical pilgrimage runner down the 2400px aisle
    const naveDeckG = g.createLinearGradient(160, cy, ww - 100, cy);
    naveDeckG.addColorStop(0, 'rgba(54, 34, 14, 0.38)');
    naveDeckG.addColorStop(0.6, 'rgba(120, 74, 20, 0.32)');
    naveDeckG.addColorStop(1, 'rgba(251, 191, 36, 0.42)');
    g.fillStyle = naveDeckG;
    g.fillRect(160, 276, ww - 260, 234);
    g.strokeStyle = 'rgba(253, 224, 130, 0.42)';
    g.lineWidth = 2;
    g.strokeRect(180, cy - 28, ww - 300, 56);
    g.fillStyle = 'rgba(180, 110, 28, 0.22)';
    g.fillRect(180, cy - 22, ww - 300, 44);

    // Repeating colossal viaduct piers plunging into abyssal darkness along the 2400px nave
    for (let px = 280; px <= 2120; px += 184) {
      const pierG = g.createLinearGradient(px, 502, px, 770);
      pierG.addColorStop(0, '#162936');
      pierG.addColorStop(0.55, '#09141d');
      pierG.addColorStop(1, 'rgba(2, 6, 12, 0)');
      g.fillStyle = pierG;
      g.fillRect(px - 20, 502, 40, 260);
      g.strokeStyle = 'rgba(253, 230, 138, 0.16)';
      g.lineWidth = 1.5;
      g.strokeRect(px - 20, 502, 40, 190);

      // Towering upper cathedral ribs receding down the nave sightline
      const archG = g.createLinearGradient(px, 30, px, 278);
      archG.addColorStop(0, 'rgba(2, 6, 12, 0)');
      archG.addColorStop(0.6, '#0d1d29');
      archG.addColorStop(1, '#183142');
      g.fillStyle = archG;
      g.fillRect(px - 16, 40, 32, 238);
      g.strokeStyle = 'rgba(253, 230, 138, 0.14)';
      g.strokeRect(px - 16, 60, 32, 218);
    }

    // KNEELING DROWNED-IRON MONOLITH STATUES LINING THE 2,400PX LONG NAVE
    // Their cathedral lanterns kindle warm gold one by one as the player walks toward the Heart!
    const naveProgX = typeof cr?.navePlayerX === 'number' ? cr.navePlayerX : camX + 240;
    for (let sx = 372; sx <= 1932; sx += 260) {
      const lit = naveProgX >= sx - 130;
      const kindleGlow = lit ? 0.85 + 0.15 * Math.sin(t * 3.4 + sx * 0.02) : 0.12;
      for (const side of [-1, 1]) {
        const sy = side < 0 ? 268 : 512;
        g.save();
        // Cloaked kneeling iron monolith silhouette
        g.fillStyle = lit ? '#1a2e3d' : '#0b1620';
        g.strokeStyle = lit ? 'rgba(253, 224, 130, 0.55)' : 'rgba(100, 116, 139, 0.25)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(sx - 18, sy);
        g.lineTo(sx - 12, sy - 46);
        g.lineTo(sx, sy - 62);
        g.lineTo(sx + 14, sy - 42);
        g.lineTo(sx + 20, sy);
        g.closePath();
        g.fill();
        g.stroke();

        // Outstretched iron censer-lantern held over the nave rim
        const lx = sx + 14;
        const ly = sy - 34 + (side < 0 ? 8 : -8);
        if (lit) {
          const lg = g.createRadialGradient(lx, ly, 2, lx, ly, 68);
          lg.addColorStop(0, `rgba(255, 248, 200, ${(0.55 * kindleGlow).toFixed(3)})`);
          lg.addColorStop(0.4, `rgba(245, 158, 11, ${(0.24 * kindleGlow).toFixed(3)})`);
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = lg;
          g.beginPath();
          g.arc(lx, ly, 68, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = lit ? '#fef08a' : '#334155';
        g.beginPath();
        g.arc(lx, ly, lit ? 4.5 : 3, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }

    // Soft drifting abyssal mist & rising rivers of golden ash beneath the long nave
    g.strokeStyle = 'rgba(186, 230, 253, 0.14)';
    g.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const wy = i < 6 ? 76 + i * 32 : 535 + (i - 6) * 38;
      const wx = ((t * (64 + i * 8) + i * 210) % (ww + 260)) - 130;
      g.beginPath();
      g.moveTo(wx, wy);
      g.lineTo(wx + 150, wy);
      g.stroke();
    }

    // THE DISTANT HEART OF THE CISTERN & SUSPENDED UPENDED PYRAMID MEGA-STRUCTURE
    const heartPulse = 0.5 + 0.5 * Math.sin(t * 1.9);
    const approachFrac = Math.max(0, Math.min(1, (naveProgX - 240) / Math.max(1, ww - 420)));
    const hx = ww - 72;
    const hy = cy;

    // Twin monumental Vow Pyramid-Monolith Slabs hovering over the Eastern Abyss flanking the Heart
    if (!isLow) {
      [-1, 1].forEach((side) => {
        const py = hy + side * 158 + Math.sin(t * 0.7 + side) * 6;
        g.fillStyle = '#090714';
        g.strokeStyle = `rgba(253, 224, 130, ${(0.36 + approachFrac * 0.34).toFixed(3)})`;
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(hx - 120, py);
        g.lineTo(hx + 34, py - side * 56);
        g.lineTo(hx + 58, py + side * 26);
        g.closePath();
        g.fill();
        g.stroke();
        // Luminous golden Witness tether linking monolith into the Upended Core
        g.strokeStyle = `rgba(254, 240, 138, ${(0.24 + heartPulse * 0.22).toFixed(3)})`;
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(hx - 62, py);
        g.lineTo(hx, hy);
        g.stroke();
      });
    }

    // Long golden-violet light beams projecting westward down the nave floor (swells as you approach!)
    const rayG = g.createLinearGradient(hx, hy, 280, hy);
    rayG.addColorStop(0, `rgba(254, 240, 138, ${(0.34 + heartPulse * 0.10 + approachFrac * 0.20).toFixed(3)})`);
    rayG.addColorStop(0.45, `rgba(245, 158, 11, ${(0.12 + approachFrac * 0.12).toFixed(3)})`);
    rayG.addColorStop(1, 'rgba(192, 132, 252, 0)');
    g.fillStyle = rayG;
    g.beginPath();
    g.moveTo(hx, hy - 68);
    g.lineTo(280, hy - 166);
    g.lineTo(280, hy + 166);
    g.lineTo(hx, hy + 68);
    g.closePath();
    g.fill();

    const farG = g.createRadialGradient(hx, hy, 10, hx, hy, 510);
    farG.addColorStop(0, `rgba(255, 248, 200, ${(0.76 + heartPulse * 0.22).toFixed(3)})`);
    farG.addColorStop(0.24, `rgba(251, 191, 36, ${(0.38 + heartPulse * 0.14 + approachFrac * 0.14).toFixed(3)})`);
    farG.addColorStop(0.58, 'rgba(192, 132, 252, 0.16)');
    farG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = farG;
    g.beginPath();
    g.arc(hx, hy, 510, 0, Math.PI * 2);
    g.fill();

    // Towering celestial Upended astrolabe silhouette rings slowly rotating around the distant Heart
    g.save();
    g.translate(hx, hy);
    g.strokeStyle = 'rgba(254, 240, 138, 0.56)';
    g.lineWidth = 2.8;
    g.beginPath();
    g.ellipse(0, 0, 96 + heartPulse * 10, 162 + heartPulse * 14, t * 0.12, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(216, 180, 254, 0.48)';
    g.lineWidth = 2.2;
    g.beginPath();
    g.ellipse(0, 0, 132 - heartPulse * 8, 74 + heartPulse * 8, -t * 0.09, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(253, 224, 130, 0.34)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(0, 0, 186 + heartPulse * 6, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(255, 251, 235, 0.92)';
    g.lineWidth = 3.2;
    g.beginPath();
    g.arc(0, 0, 32 + heartPulse * 5, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  } else {
    // =========================================================================
    // STAGE VI — THE HEART CATHEDRAL: 3-PHASE PHYSICAL CHAMBER TRANSFORMATION!
    // =========================================================================
    const hPhase = cr.heartPhase || 1;
    const isCalmClear = Boolean(cr.stageClear || (cr.heartSilenceT || 0) > 0);
    const pulse = isCalmClear ? 0.3 : 0.55 + 0.45 * Math.sin(t * (hPhase === 3 ? 5.2 : 3.0));

    // Distinct Stage VI Gilded-Obsidian & Sunburst Cathedral Dome Floor transforming across P1 -> P2 -> P3 -> Clear!
    const domeBaseG = g.createRadialGradient(cx, cy, 30, cx, cy, 460);
    if (isCalmClear) {
      domeBaseG.addColorStop(0, 'rgba(224, 242, 254, 0.32)');
      domeBaseG.addColorStop(0.5, 'rgba(254, 240, 138, 0.16)');
      domeBaseG.addColorStop(1, 'rgba(12, 28, 42, 0.52)');
    } else if (hPhase === 3) {
      domeBaseG.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
      domeBaseG.addColorStop(0.45, 'rgba(147, 51, 234, 0.34)');
      domeBaseG.addColorStop(1, 'rgba(18, 6, 30, 0.70)');
    } else if (hPhase === 2) {
      domeBaseG.addColorStop(0, 'rgba(14, 116, 144, 0.42)');
      domeBaseG.addColorStop(0.5, 'rgba(15, 36, 68, 0.48)');
      domeBaseG.addColorStop(1, 'rgba(4, 12, 26, 0.66)');
    } else {
      domeBaseG.addColorStop(0, 'rgba(180, 122, 28, 0.34)');
      domeBaseG.addColorStop(0.5, 'rgba(44, 28, 12, 0.44)');
      domeBaseG.addColorStop(1, 'rgba(10, 8, 6, 0.68)');
    }
    g.fillStyle = domeBaseG;
    g.fillRect(cx - 440, cy - 280, 880, 560);

    // Towering Gilded Cathedral Apse Arches + Brutalist Vow Pyramid Buttresses framing the Dome
    for (let ai = -3; ai <= 3; ai++) {
      const ax = cx + ai * 96;
      const archH = 158 - Math.abs(ai) * 14;
      g.strokeStyle = isCalmClear
        ? 'rgba(254, 240, 138, 0.52)'
        : hPhase === 2
          ? 'rgba(103, 232, 249, 0.44)'
          : hPhase === 3
            ? 'rgba(232, 121, 249, 0.52)'
            : 'rgba(217, 164, 75, 0.46)';
      g.lineWidth = ai === 0 ? 3 : 1.8;
      g.beginPath();
      g.moveTo(ax - 34, 240);
      g.quadraticCurveTo(ax, 240 - archH, ax + 34, 240);
      g.stroke();
      if (!isLow && Math.abs(ai) >= 2) {
        const lev = hPhase >= 3 ? Math.sin(t * 1.8 + ai) * 10 : 0;
        g.fillStyle = '#090710';
        g.strokeStyle = hPhase === 2 ? 'rgba(56, 189, 248, 0.48)' : hPhase >= 3 ? 'rgba(254, 240, 138, 0.58)' : 'rgba(212, 168, 79, 0.42)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(ax, 92 + lev);
        g.lineTo(ax + 18, 152 + lev);
        g.lineTo(ax, 184 + lev);
        g.lineTo(ax - 18, 152 + lev);
        g.closePath();
        g.fill();
        g.stroke();
      }
    }

    // Cathedral dome radiance shifts across phases (Gold-Amber P1 -> Abyssal Cyan-Violet P2 -> Blazing White-Gold Singularity P3 -> Still D-Major Calm on Clear)
    const hg = g.createRadialGradient(cx, cy, 16, cx, cy, 310);
    if (isCalmClear) {
      hg.addColorStop(0, 'rgba(224, 242, 254, 0.28)');
      hg.addColorStop(0.55, 'rgba(255, 224, 138, 0.12)');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (hPhase === 3) {
      hg.addColorStop(0, `rgba(255, 245, 200, ${(0.34 + pulse * 0.16).toFixed(3)})`);
      hg.addColorStop(0.45, 'rgba(192, 132, 252, 0.20)');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
    } else if (hPhase === 2) {
      hg.addColorStop(0, `rgba(56, 189, 248, ${(0.30 + pulse * 0.12).toFixed(3)})`);
      hg.addColorStop(0.55, 'rgba(124, 58, 237, 0.14)');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      hg.addColorStop(0, `rgba(255, 209, 102, ${(0.24 + pulse * 0.12).toFixed(3)})`);
      hg.addColorStop(0.55, 'rgba(192, 132, 252, 0.09)');
      hg.addColorStop(1, 'rgba(0,0,0,0)');
    }
    g.fillStyle = hg;
    g.beginPath();
    g.ellipse(cx, cy, 310, 310 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();

    // Concentric gilded cathedral astrolabe inlays
    g.save();
    g.translate(cx, cy);
    g.scale(1, ISO_ELLIPSE_Y);
    [76, 152, 228].forEach((rad, i) => {
      g.strokeStyle =
        hPhase === 3
          ? i === 1
            ? '#fef08a'
            : 'rgba(232, 121, 249, 0.56)'
          : hPhase === 2
            ? i === 1
              ? '#7fe0ff'
              : 'rgba(56, 189, 248, 0.42)'
            : i === 1
              ? '#ffd166'
              : 'rgba(255, 224, 138, 0.42)';
      g.lineWidth = i === 1 ? 3.2 : 1.6;
      g.beginPath();
      g.arc(0, 0, rad, 0, Math.PI * 2);
      g.stroke();
    });

    if (hPhase === 1 && !isCalmClear) {
      // Phase 1: 6 Heavy cathedral chains binding the outer piers inward to the Heart
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 6;
        g.strokeStyle = 'rgba(180, 138, 70, 0.52)';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(Math.cos(a) * 62, Math.sin(a) * 62);
        g.lineTo(Math.cos(a) * 235, Math.sin(a) * 235);
        g.stroke();
      }
    } else if (hPhase === 2 && !isCalmClear) {
      // Phase 2: Floor cracks split open with abyssal cyan-gold brine light!
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + 0.15;
        g.strokeStyle = 'rgba(103, 232, 249, 0.58)';
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
        g.lineTo(Math.cos(a + 0.14) * 142, Math.sin(a + 0.14) * 142);
        g.lineTo(Math.cos(a - 0.1) * 242, Math.sin(a - 0.1) * 242);
        g.stroke();
      }
    } else if (hPhase >= 3 && !isCalmClear) {
      // Phase 3: CHAMBER TRISECTS into 3 glowing harmonic wells tied to the 3 Heart Oracles (= 3 lives!)
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3 - Math.PI / 2 + t * 0.12;
        const wx = Math.cos(a) * 185;
        const wy = Math.sin(a) * 185;
        g.strokeStyle = '#fde047';
        g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(wx, wy);
        g.stroke();
        g.fillStyle = 'rgba(254, 240, 138, 0.22)';
        g.beginPath();
        g.arc(wx, wy, 48, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#e879f9';
        g.lineWidth = 2.2;
        g.stroke();
      }
    }
    g.restore();

    // Still-water concentric calm ripples + WARM SURFACE SUNBEAMS piercing the broken dome for the first time in centuries!
    if (isCalmClear) {
      // Three tall cathedral sun-shafts breaking down from the surface sky onto the resting water
      [-110, 0, 110].forEach((offX, si) => {
        const sunG = g.createLinearGradient(cx + offX - 24, cy - 320, cx + offX + 18, cy + 75);
        sunG.addColorStop(0, 'rgba(255, 249, 219, 0.34)');
        sunG.addColorStop(0.55, 'rgba(253, 224, 130, 0.15)');
        sunG.addColorStop(1, 'rgba(253, 224, 130, 0)');
        g.fillStyle = sunG;
        g.beginPath();
        g.moveTo(cx + offX - (si === 1 ? 42 : 24), cy - 330);
        g.lineTo(cx + offX + (si === 1 ? 42 : 24), cy - 330);
        g.lineTo(cx + offX + (si === 1 ? 92 : 56), cy + 82);
        g.lineTo(cx + offX - (si === 1 ? 72 : 42), cy + 82);
        g.closePath();
        g.fill();
      });

      for (let r = 0; r < 4; r++) {
        const rp = (t * 0.32 + r * 0.25) % 1;
        g.strokeStyle = `rgba(254, 249, 195, ${((1 - rp) * 0.42).toFixed(3)})`;
        g.lineWidth = 1.6;
        g.beginPath();
        g.ellipse(cx, cy, 36 + rp * 250, (36 + rp * 250) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
        g.stroke();
      }
    } else {
      // ENVIRONMENTAL FORESHADOWING (Stage VI Approach & Pull Threshold): Seismic ring scars, sheared bronze rivets & bowed husks
      g.save();
      for (let ci = 0; ci < 3; ci++) {
        const crX = cx - 220 + ci * 28;
        g.strokeStyle = hPhase === 2 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(253, 224, 130, 0.28)';
        g.lineWidth = 1.8;
        g.beginPath();
        g.arc(crX, cy, 38 + ci * 18, -0.7, 0.7);
        g.stroke();
      }
      [-74, 74].forEach((offY) => {
        const hx = cx - 210;
        const hy = cy + offY;
        g.fillStyle = '#0d090f';
        g.strokeStyle = 'rgba(212, 168, 79, 0.48)';
        g.lineWidth = 1.4;
        g.beginPath();
        g.ellipse(hx, hy, 12, 7, 0.2, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      });
      g.restore();
    }
  }

  // Atmospheric volumetric god-rays & drifting cathedral spores/ash across every Cistern chamber
  const isCalmAftermath = stg === 6 && Boolean(cr?.stageClear || (cr?.heartSilenceT || 0) > 0);
  drawCathedralAtmosphere(g, stg, t, cx, cy, ww, isCalmAftermath);

  g.restore();
}

/* ============================================================================
   MONUMENTAL CISTERN RAID BOSSES (THALASSAR, VESPERA & NYX, HEART OF THE CISTERN)
   ============================================================================ */

export function drawCisternMonumentBoss(
  g: CanvasRenderingContext2D,
  e: any,
  t: number,
  raidState?: any
) {
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  const z = e.z || 0;
  const dy = y - z;
  const f = (e.face ?? ((e.vx || 0) < -2 ? -1 : 1)) < 0 ? -1 : 1;
  const wind = (e.wind || 0) > 0;
  const windFrac = wind ? Math.min(1, Math.max(0.25, Number(e.wind || 0.5))) : 0;
  const bid = String(e.reliquaryBossId || e.bossId || '');
  const hpPct = e.max > 0 ? e.hp / e.max : 1;
  const isPulling = Boolean(raidState && raidState.pullState === 'countdown');
  const pullMax = raidState?.pullCountdownMax || 3.0;
  const pullP = isPulling ? Math.max(0, Math.min(1, 1 - (raidState.pullCountdown || 0) / pullMax)) : 1;
  const easeOut3 = (u: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);

  g.save();

  if (bid === 'reliquary_warden') {
    // =========================================================================
    // THALASSAR, THE GATE WARDEN — MONUMENTAL ASYMMETRICAL FLOODGATE COLOSSUS
    // 5x player scale contrast, asymmetrical turbine/exhaust silhouette,
    // multi-jointed limbs with delayed chain/banner lag, weak-point furnace
    // telegraph glints, dramatic P2 armor break, and in-world Power Flex!
    // =========================================================================
    const isP2 =
      (e.phase || 1) >= 2 ||
      hpPct <= 0.6 ||
      raidState?.wardenRitual?.wardenState === 'breached' ||
      raidState?.wardenRitual?.wardenState === 'collapse' ||
      raidState?.wardenState === 'breached' ||
      raidState?.wardenState === 'collapse';

    // Live pull action choreography:
    // 0..0.34 rise from sluice -> 0.34..0.56 snap iron chain -> 0.56..0.75 hoist anchor -> 0.75..0.96 floor smash
    const pullRise = isPulling ? (1 - easeOut3(pullP / 0.34)) * 66 : 0;
    const pullChainP = isPulling && pullP > 0.30 && pullP < 0.60 ? Math.sin(((pullP - 0.30) / 0.30) * Math.PI) : 0;
    const pullHoist = isPulling && pullP >= 0.52 && pullP < 0.75 ? easeOut3((pullP - 0.52) / 0.23) : 0;
    const pullSlam = isPulling && pullP >= 0.75 ? easeOut3((pullP - 0.75) / 0.12) : 0;
    const pullShake = isPulling && pullP >= 0.75 && pullP < 0.92 ? Math.sin(t * 68) * 3.8 : 0;

    const stride = Math.hypot(e.vx || 0, e.vy || 0) > 10 ? Math.sin(t * 5.2) * 6.5 : 0;
    const heave = Math.sin(t * (isP2 ? 3.4 : 1.8)) * (isP2 ? 4.2 : 3.0) + pullRise;
    const lagHeave = Math.sin((t - 0.18) * (isP2 ? 3.4 : 1.8)) * (isP2 ? 4.2 : 3.0) + pullRise * 0.85;
    const hunch = (isP2 ? 10 : 0) + (wind ? -5 * windFrac : 0) + pullSlam * 11 - pullHoist * 6;
    const chainBreaks = raidState?.wardenRitual?.chainBreaks ?? raidState?.wardenChainBreaks ?? 0;
    const windCol = isP2 ? '#fb923c' : '#fde047';
    const ox = x + pullShake;

    // 1. Heavy grounded contact shadow scaled inversely with rise height + pressurized floor wake
    drawIsoShadow(g, ox, y + 8, 96, z + pullRise * 0.45, 0.78);
    if (isPulling && pullP < 0.46) {
      const wakeR = 54 + pullP * 135;
      g.fillStyle = 'rgba(56, 189, 248, 0.26)';
      g.beginPath();
      g.ellipse(ox, y + 5, wakeR, wakeR * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#bae6fd';
      g.lineWidth = 2.8;
      g.stroke();
      // Shedding sluice water droplets cascading off shoulders
      for (let wi = 0; wi < 8; wi++) {
        const dp = (pullP * 2.4 + wi * 0.14) % 1;
        const wx = ox + (wi - 3.5) * 22;
        const wy = dy - 125 + dp * 125;
        g.strokeStyle = `rgba(186, 230, 253, ${((1 - dp) * 0.65).toFixed(2)})`;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(wx, wy);
        g.lineTo(wx, wy + 12);
        g.stroke();
      }
    }
    if (isPulling && pullP >= 0.75 && pullP <= 0.98) {
      const sProg = (pullP - 0.75) / 0.23;
      const slamX = ox + f * 72;
      const slamY = y + 7;
      g.strokeStyle = `rgba(254, 240, 138, ${((1 - sProg) * 0.95).toFixed(3)})`;
      g.lineWidth = 6 * (1 - sProg * 0.55);
      g.beginPath();
      g.ellipse(slamX, slamY, 22 + sProg * 146, (22 + sProg * 146) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = `rgba(125, 211, 252, ${((1 - sProg) * 0.75).toFixed(3)})`;
      g.lineWidth = 3 * (1 - sProg * 0.5);
      g.beginPath();
      g.ellipse(slamX, slamY, 14 + sProg * 102, (14 + sProg * 102) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      // Jagged stone floor cracks radiating from anchor impact point
      g.strokeStyle = `rgba(251, 191, 36, ${((1 - sProg) * 0.85).toFixed(3)})`;
      g.lineWidth = 2.4;
      for (let cr = 0; cr < 6; cr++) {
        const ca = (cr * Math.PI) / 3 + 0.25;
        const cl = 28 + sProg * 64;
        g.beginPath();
        g.moveTo(slamX, slamY);
        g.lineTo(slamX + Math.cos(ca) * cl * 0.55, slamY + Math.sin(ca) * cl * 0.55 * ISO_ELLIPSE_Y);
        g.lineTo(slamX + Math.cos(ca + 0.14) * cl, slamY + Math.sin(ca + 0.14) * cl * ISO_ELLIPSE_Y);
        g.stroke();
      }
    }

    const bossAuraPulse = 0.5 + 0.5 * Math.sin(t * (isP2 ? 5.6 : 2.8));
    const bossFloorG = g.createRadialGradient(ox, y + 4, 16, ox, y + 4, isP2 ? 148 : 118);
    if (isP2) {
      bossFloorG.addColorStop(0, `rgba(251, 146, 60, ${(0.40 + bossAuraPulse * 0.16).toFixed(3)})`);
      bossFloorG.addColorStop(0.55, 'rgba(220, 38, 38, 0.22)');
      bossFloorG.addColorStop(1, 'rgba(0,0,0,0)');
    } else {
      bossFloorG.addColorStop(0, `rgba(56, 189, 248, ${(0.30 + bossAuraPulse * 0.14).toFixed(3)})`);
      bossFloorG.addColorStop(0.55, 'rgba(212, 168, 79, 0.15)');
      bossFloorG.addColorStop(1, 'rgba(0,0,0,0)');
    }
    g.fillStyle = bossFloorG;
    g.beginPath();
    g.ellipse(ox, y + 4, isP2 ? 148 : 118, (isP2 ? 148 : 118) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();

    if (e.raidImmune) {
      g.strokeStyle = 'rgba(56, 189, 248, 0.62)';
      g.lineWidth = 3.4;
      g.setLineDash([10, 6]);
      g.lineDashOffset = -t * 36;
      g.beginPath();
      g.ellipse(ox, y + 4, 96, 96 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }

    // Apply 1.16x Monumental Body Scale centered on feet (ox, dy)
    g.save();
    g.translate(ox, dy);
    g.scale(1.16, 1.16);
    const localHeave = heave;
    const localLag = lagHeave;
    const yokeY = -120 + localHeave + hunch;

    // 2. Asymmetrical Floodgate Silhouette: Left Massive Hydro-Turbine + Right Towering Exhaust Stacks
    for (let ci = -1; ci <= 1; ci++) {
      const broken = isP2 || (ci === -1 && chainBreaks >= 1) || (ci === 1 && chainBreaks >= 2) || (ci === 0 && chainBreaks >= 3);
      const ax = ci * 74;
      const ay = yokeY + 12;
      const gx = ci * 106;
      const gy = 8;
      g.strokeStyle = '#070e14';
      g.lineWidth = 7.0;
      g.beginPath();
      g.moveTo(ax, ay);
      if (broken) {
        const whip = Math.sin(t * 7.8 + ci * 1.6) * 16;
        g.quadraticCurveTo(ax + ci * 22, ay + 40, ax + ci * 30 + whip, ay + 82);
      } else {
        g.quadraticCurveTo(ax + ci * 18, (ay + gy) * 0.5 + 16, gx, gy);
      }
      g.stroke();
      g.strokeStyle = broken ? '#fb923c' : '#967042';
      g.lineWidth = 3.8;
      g.setLineDash([6, 4]);
      g.stroke();
      g.setLineDash([]);
    }

    // Asymmetrical Slanted Cathedral Floodgate Yoke (higher on right crane side!)
    const yokeG = g.createLinearGradient(-88, yokeY - 22, 88, yokeY + 24);
    yokeG.addColorStop(0, '#3a576b');
    yokeG.addColorStop(0.5, isP2 ? '#3d201c' : '#192a36');
    yokeG.addColorStop(1, '#0a1218');
    g.fillStyle = yokeG;
    g.strokeStyle = '#060c11';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(-88, yokeY + 16);
    g.lineTo(-82, yokeY - 4);
    g.quadraticCurveTo(8, yokeY - 30, 86, yokeY - 14);
    g.lineTo(92, yokeY + 12);
    g.lineTo(54, yokeY + 18);
    g.quadraticCurveTo(0, yokeY + 6, -54, yokeY + 18);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = isP2 ? '#fb923c' : '#d4a359';
    g.lineWidth = 2.0;
    g.stroke();

    // Right Shoulder: Towering Asymmetric Twin Steam-Exhaust Chimneys (gives distinct right-high silhouette)
    for (let st = 0; st < 2; st++) {
      const sx = 46 + st * 22;
      const sh = st === 0 ? 44 : 32;
      const sy = yokeY - 10 - st * 4;
      g.fillStyle = '#060c11';
      g.fillRect(sx - 8, sy - sh, 16, sh);
      g.fillStyle = isP2 ? '#592e28' : '#264457';
      g.fillRect(sx - 6, sy - sh + 2, 12, sh - 2);
      g.fillStyle = wind ? '#fef08a' : isP2 ? '#fb923c' : '#d4a359';
      g.fillRect(sx - 7.5, sy - sh, 15, 4);
      // Billowing pressurized steam plumes with lag
      for (let sp = 0; sp < 3; sp++) {
        const prog = (t * (isP2 || wind ? 2.2 : 1.15) + sp * 0.33 + st * 0.28) % 1;
        g.fillStyle = isP2
          ? `rgba(253, 186, 116, ${((1 - prog) * 0.42).toFixed(3)})`
          : `rgba(186, 230, 253, ${((1 - prog) * 0.36).toFixed(3)})`;
        g.beginPath();
        g.arc(sx + 4 + prog * 22, sy - sh - 6 - prog * 34, 5 + prog * 13, 0, Math.PI * 2);
        g.fill();
      }
    }

    // Left Shoulder: Colossal Single Offset Hydro-Turbine Wheel
    {
      const tx = -74;
      const ty = yokeY + 12;
      const tRot = t * (isP2 ? 6.8 : wind ? 5.6 : 2.8);
      g.fillStyle = '#060c11';
      g.beginPath();
      g.arc(tx, ty, 30, 0, Math.PI * 2);
      g.fill();
      const turbG = g.createRadialGradient(tx - 7, ty - 7, 3, tx, ty, 27);
      turbG.addColorStop(0, '#446f8a');
      turbG.addColorStop(0.65, '#12212c');
      turbG.addColorStop(1, '#070e14');
      g.fillStyle = turbG;
      g.beginPath();
      g.arc(tx, ty, 27, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = isP2 ? '#fb923c' : '#d4a359';
      g.lineWidth = 3.2;
      g.stroke();
      g.strokeStyle = wind ? '#fef08a' : isP2 ? '#fde047' : '#7fe0ff';
      g.lineWidth = 3.0;
      for (let bi = 0; bi < 6; bi++) {
        const ba = tRot + (bi * Math.PI) / 3;
        g.beginPath();
        g.moveTo(tx + Math.cos(ba) * 6, ty + Math.sin(ba) * 6);
        g.quadraticCurveTo(tx + Math.cos(ba + 0.35) * 16, ty + Math.sin(ba + 0.35) * 16, tx + Math.cos(ba + 0.15) * 23, ty + Math.sin(ba + 0.15) * 23);
        g.stroke();
      }
      g.fillStyle = '#e5b869';
      g.beginPath();
      g.arc(tx, ty, 6.2, 0, Math.PI * 2);
      g.fill();
    }

    // Swaying Dripping Cathedral Banner behind left shoulder (delayed secondary motion!)
    {
      const sway = Math.sin((t - 0.25) * (isP2 ? 4.8 : 2.2)) * 9;
      const bx = -58;
      const by = yokeY + 24;
      const banG = g.createLinearGradient(bx, by, bx + sway, by + 68);
      banG.addColorStop(0, isP2 ? '#591c18' : '#183847');
      banG.addColorStop(1, isP2 ? '#210a09' : '#091720');
      g.fillStyle = banG;
      g.strokeStyle = isP2 ? '#fb923c' : '#b88946';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(bx - 10, by);
      g.lineTo(bx + 10, by);
      g.quadraticCurveTo(bx + 12 + sway * 0.5, by + 34, bx + 7 + sway, by + 68);
      g.lineTo(bx + sway * 0.85, by + 56);
      g.lineTo(bx - 8 + sway, by + 69);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // 3. Multi-Jointed Armored Piston Legs (Thigh -> Articulated Knee -> Greave -> Sabaton)
    const legSpread = isP2 ? 36 : 27;
    for (const side of [-1, 1]) {
      const lx = side * legSpread;
      const footLift = side < 0 ? Math.max(0, stride) : Math.max(0, -stride);
      const kneeX = lx + side * 4;
      const kneeY = -24 + localLag * 0.4 - footLift * 0.5;
      const footY = -footLift;

      // Upper armored thigh segment
      g.strokeStyle = '#060c11';
      g.lineWidth = 26;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(lx - side * 4, -48 + localHeave * 0.5);
      g.lineTo(kneeX, kneeY);
      g.stroke();
      g.strokeStyle = isP2 ? '#4d322c' : '#315469';
      g.lineWidth = 18;
      g.stroke();

      // Lower greave + hydraulic piston rod
      g.strokeStyle = '#060c11';
      g.lineWidth = 28;
      g.beginPath();
      g.moveTo(kneeX, kneeY);
      g.lineTo(lx, footY - 8);
      g.stroke();
      g.strokeStyle = isP2 ? '#2b1b1d' : '#1b313f';
      g.lineWidth = 20;
      g.stroke();
      g.lineCap = 'butt';

      g.strokeStyle = isP2 ? '#fb923c' : '#d4a359';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(kneeX + side * 12, kneeY - 12);
      g.lineTo(lx + side * 13, footY - 10);
      g.stroke();

      // Angled riveted knee shield plate
      g.fillStyle = isP2 ? '#613c32' : '#4a748f';
      g.strokeStyle = '#d4a359';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(kneeX - 14, kneeY - 7);
      g.lineTo(kneeX, kneeY - 14);
      g.lineTo(kneeX + 14, kneeY - 7);
      g.lineTo(kneeX + 11, kneeY + 6);
      g.lineTo(kneeX, kneeY + 10);
      g.lineTo(kneeX - 11, kneeY + 6);
      g.closePath();
      g.fill();
      g.stroke();

      // Heavy bronze flanged sabaton boot
      g.fillStyle = '#8b6538';
      g.beginPath();
      g.moveTo(lx - 18, footY - 10);
      g.lineTo(lx + 18, footY - 10);
      g.lineTo(lx + 21, footY + 2);
      g.lineTo(lx - 21, footY + 2);
      g.closePath();
      g.fill();
      g.fillStyle = '#e5b869';
      g.fillRect(lx - 16, footY - 10, 32, 2.5);
    }

    // Center dripping cathedral loin-tabard (delayed motion)
    const tabSway = Math.sin((t - 0.16) * 3.1) * 5;
    g.fillStyle = isP2 ? '#3d1614' : '#122936';
    g.strokeStyle = isP2 ? '#fb923c' : '#c9934c';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-16, -42 + localLag * 0.5);
    g.lineTo(16, -42 + localLag * 0.5);
    g.lineTo(13 + tabSway, -10);
    g.lineTo(tabSway, -17);
    g.lineTo(-13 + tabSway, -10);
    g.closePath();
    g.fill();
    g.stroke();

    // 4. Sculpted Multi-Facet Hydro-Furnace Cuirass + Hip Pressure Drum
    const torsoTop = -112 + localHeave + hunch;
    const torsoBot = -36 + localHeave * 0.5;
    const torsoG = g.createLinearGradient(-58, torsoTop, 58, torsoBot);
    if (isP2) {
      torsoG.addColorStop(0, '#592e28');
      torsoG.addColorStop(0.45, '#2b1b1d');
      torsoG.addColorStop(1, '#120a0c');
    } else {
      torsoG.addColorStop(0, '#3e6a82');
      torsoG.addColorStop(0.45, '#1b313f');
      torsoG.addColorStop(1, '#0a141b');
    }
    g.fillStyle = '#060c11';
    g.beginPath();
    g.moveTo(-62, torsoTop + 6);
    g.lineTo(-42, torsoTop - 6);
    g.lineTo(42, torsoTop - 6);
    g.lineTo(62, torsoTop + 6);
    g.lineTo(45, torsoBot + 3);
    g.lineTo(0, torsoBot + 10);
    g.lineTo(-45, torsoBot + 3);
    g.closePath();
    g.fill();

    g.fillStyle = torsoG;
    g.beginPath();
    g.moveTo(-58, torsoTop + 7);
    g.lineTo(-40, torsoTop - 3);
    g.lineTo(40, torsoTop - 3);
    g.lineTo(58, torsoTop + 7);
    g.lineTo(42, torsoBot);
    g.lineTo(0, torsoBot + 7);
    g.lineTo(-42, torsoBot);
    g.closePath();
    g.fill();
    g.strokeStyle = isP2 ? '#fb923c' : '#d4a359';
    g.lineWidth = 2.4;
    g.stroke();

    // Left-hip brass pressure-gauge drum (asymmetrical detail)
    g.fillStyle = '#8b6538';
    g.strokeStyle = '#060c11';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(-43, torsoBot - 6, 11, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = wind ? '#fef08a' : isP2 ? '#fb923c' : '#7fe0ff';
    g.beginPath();
    g.arc(-43, torsoBot - 6, 4.5, 0, Math.PI * 2);
    g.fill();

    // Exposed Hydro-Furnace Chest Weak-Point Core (flares bright on windups & P2!)
    const corePulse = 0.68 + 0.32 * Math.sin(t * (wind ? 18 : isP2 ? 8.2 : 4.2));
    const coreY = -74 + localHeave + hunch;
    const coreR = (isP2 ? 50 : 38) + windFrac * 18;
    const tg = g.createRadialGradient(0, coreY, 4, 0, coreY, coreR);
    tg.addColorStop(0, '#ffffff');
    tg.addColorStop(0.32, wind ? windCol : isP2 ? '#fb923c' : '#38bdf8');
    tg.addColorStop(0.72, isP2 ? 'rgba(239, 68, 68, 0.62)' : 'rgba(56, 189, 248, 0.36)');
    tg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = tg;
    g.beginPath();
    g.arc(0, coreY, coreR, 0, Math.PI * 2);
    g.fill();

    if (!isP2) {
      g.strokeStyle = wind ? '#fef08a' : '#c9934c';
      g.lineWidth = 3.0;
      g.beginPath();
      g.arc(0, coreY, 21, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#071018';
      g.lineWidth = 3.2;
      for (let bx = -14; bx <= 14; bx += 7) {
        g.beginPath();
        g.moveTo(bx, coreY - 19);
        g.lineTo(bx, coreY + 19);
        g.stroke();
      }
    } else {
      g.strokeStyle = '#fef08a';
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(-24, coreY - 16);
      g.lineTo(-7, coreY - 5);
      g.moveTo(24, coreY - 16);
      g.lineTo(7, coreY - 5);
      g.moveTo(-22, coreY + 15);
      g.lineTo(-5, coreY + 5);
      g.moveTo(22, coreY + 15);
      g.lineTo(5, coreY + 5);
      g.stroke();
    }

    // 5. Segmented Off-Hand Arm (Shoulder -> Elbow -> Gauntlet) Gripping & Yanking Sluice Chain!
    const offSide = -f;
    const offShX = offSide * 54;
    const offShY = torsoTop + 16;
    const offElbowX = offSide * 66;
    const offElbowY = -66 + localHeave + hunch - pullChainP * 14;
    const offHandX = offSide * (wind ? 76 : 66);
    const offHandY = -42 + localHeave + hunch - pullChainP * 30 + (wind ? -18 * windFrac : 0);
    g.strokeStyle = '#060c11';
    g.lineWidth = 19;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(offShX, offShY);
    g.lineTo(offElbowX, offElbowY);
    g.lineTo(offHandX, offHandY);
    g.stroke();
    g.strokeStyle = isP2 ? '#472a26' : '#2a495c';
    g.lineWidth = 12.5;
    g.stroke();
    g.lineCap = 'butt';

    g.fillStyle = '#060c11';
    g.beginPath();
    g.arc(offHandX, offHandY, 12.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#8b6538';
    g.beginPath();
    g.arc(offHandX, offHandY, 9.5, 0, Math.PI * 2);
    g.fill();
    // Dangling severed sluice chain whipping from gauntlet
    g.strokeStyle = pullChainP > 0.3 ? '#fde047' : isP2 ? '#fb923c' : '#cbd5e1';
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(offHandX, offHandY + 6);
    g.quadraticCurveTo(offHandX + offSide * 10 + Math.sin(t * 5) * 7, offHandY + 28, offHandX + Math.sin(t * 5) * 12, offHandY + 46);
    g.stroke();
    if (pullChainP > 0.35) {
      for (let sp = 0; sp < 6; sp++) {
        const sa = sp * 1.05 + t * 16;
        const sd = 10 + ((t * 70 + sp * 9) % 24);
        g.fillStyle = sp % 2 === 0 ? '#fef08a' : '#fb923c';
        g.fillRect(offHandX + Math.cos(sa) * sd, offHandY + 8 + Math.sin(sa) * sd, 3.2, 3.2);
      }
    }

    // 6. Asymmetrical Pauldrons: Left Heavy Floodgate Prow-Shield (sheared in P2) vs Right Crane-Pauldron
    if (!isP2) {
      // Left: Towering angled prow-shield pauldron
      const px = -56;
      const py = torsoTop + 10;
      g.fillStyle = '#060c11';
      g.beginPath();
      g.moveTo(px - 24, py + 16);
      g.lineTo(px - 18, py - 24);
      g.lineTo(px + 20, py - 14);
      g.lineTo(px + 22, py + 16);
      g.closePath();
      g.fill();
      g.fillStyle = '#385f78';
      g.strokeStyle = '#d4a359';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(px - 21, py + 14);
      g.lineTo(px - 15, py - 21);
      g.lineTo(px + 18, py - 12);
      g.lineTo(px + 19, py + 14);
      g.closePath();
      g.fill();
      g.stroke();
      // Right: Rounded spiked hydraulic crane dome
      const rx = 54;
      const ry = torsoTop + 14;
      g.fillStyle = '#2d4b5e';
      g.strokeStyle = '#d4a359';
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(rx, ry, 25, 18, 0.34, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else {
      const rx = 54;
      const ry = torsoTop + 14;
      g.fillStyle = '#472a26';
      g.beginPath();
      g.ellipse(rx, ry, 24, 17, 0.34, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#fb923c';
      g.lineWidth = 2.6;
      g.stroke();
      const shGlow = g.createRadialGradient(-48, torsoTop + 14, 2, -48, torsoTop + 14, 28);
      shGlow.addColorStop(0, '#fef08a');
      shGlow.addColorStop(0.5, 'rgba(251, 146, 60, 0.76)');
      shGlow.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = shGlow;
      g.beginPath();
      g.arc(-48, torsoTop + 14, 28, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#fde047';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(-58, torsoTop + 2);
      g.lineTo(-32, torsoTop + 18);
      g.lineTo(-52, torsoTop + 30);
      g.stroke();
    }

    // 7. Towering Diving-Bell Cathedral Helm + Blazing Weak-Point Visor Flare
    const helmY = torsoTop - 10;
    const helmG = g.createRadialGradient(-8, helmY - 10, 3, 0, helmY, 30);
    helmG.addColorStop(0, isP2 ? '#6b423b' : '#5886a1');
    helmG.addColorStop(0.58, isP2 ? '#332022' : '#233b4a');
    helmG.addColorStop(1, '#0b1319');
    g.fillStyle = '#060c11';
    g.beginPath();
    g.arc(0, helmY, 27, Math.PI, 0);
    g.lineTo(28, helmY + 18);
    g.lineTo(-28, helmY + 18);
    g.closePath();
    g.fill();
    g.fillStyle = helmG;
    g.beginPath();
    g.arc(0, helmY, 24.5, Math.PI, 0);
    g.lineTo(25, helmY + 16);
    g.lineTo(-25, helmY + 16);
    g.closePath();
    g.fill();
    g.strokeStyle = isP2 ? '#fb923c' : '#e5b869';
    g.lineWidth = 2.6;
    g.stroke();
    g.fillStyle = isP2 ? '#fb923c' : '#d4a359';
    g.beginPath();
    g.moveTo(-7, helmY - 23);
    g.lineTo(0, helmY - 40);
    g.lineTo(7, helmY - 23);
    g.closePath();
    g.fill();
    g.fillStyle = wind ? '#ffffff' : isP2 ? '#fde047' : `rgba(125, 211, 252, ${corePulse.toFixed(2)})`;
    g.fillRect(-16, helmY - 2, 32, 7.5);
    if (wind || isP2 || pullHoist > 0.2) {
      const vfW = 46 + windFrac * 36;
      const vfG = g.createLinearGradient(-vfW, helmY + 2, vfW, helmY + 2);
      vfG.addColorStop(0, 'rgba(254, 240, 138, 0)');
      vfG.addColorStop(0.5, isP2 ? 'rgba(251, 146, 60, 0.90)' : 'rgba(254, 240, 138, 0.92)');
      vfG.addColorStop(1, 'rgba(254, 240, 138, 0)');
      g.fillStyle = vfG;
      g.fillRect(-vfW, helmY - 1, vfW * 2, 5);
    }
    g.fillStyle = isP2 ? '#f59e0b' : '#c9934c';
    g.fillRect(-2.5, helmY - 25, 5, 41);

    // 8. Articulated Weapon Arm (Shoulder -> Elbow -> Hand) + Anchor-Halberd / Chain-Flail
    const wShX = f * 54;
    const wShY = torsoTop + 16;
    const weaponLift = wind ? -28 * windFrac : pullHoist * -52 + pullSlam * 36;
    const wElbowX = f * (66 - pullHoist * 8 + pullSlam * 8);
    const wElbowY = -74 + localHeave + hunch + weaponLift * 0.55;
    const wHandX = f * (58 + (wind ? -8 : pullSlam * 16));
    const wHandY = -56 + localHeave + hunch + weaponLift;
    g.strokeStyle = '#060c11';
    g.lineWidth = 19;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(wShX, wShY);
    g.lineTo(wElbowX, wElbowY);
    g.lineTo(wHandX, wHandY);
    g.stroke();
    g.strokeStyle = isP2 ? '#592e28' : '#315469';
    g.lineWidth = 12.5;
    g.stroke();
    g.lineCap = 'butt';

    g.save();
    g.translate(wHandX, wHandY);
    const wepRot = isPulling
      ? f * (-0.30 - pullHoist * 1.05 + pullSlam * 1.65)
      : f * (wind ? -1.16 * windFrac : isP2 ? 0.36 : 0.22);
    g.rotate(wepRot);
    g.strokeStyle = '#060c11';
    g.lineWidth = 10.5;
    g.beginPath();
    g.moveTo(0, 58);
    g.lineTo(0, -90);
    g.stroke();
    g.strokeStyle = isP2 ? '#fb923c' : '#8b6a44';
    g.lineWidth = 6.2;
    g.stroke();
    g.fillStyle = '#c9934c';
    g.beginPath();
    g.arc(0, 0, 10, 0, Math.PI * 2);
    g.fill();

    if (!isP2) {
      const bladeG = g.createLinearGradient(-32, -92, f * 52, -16);
      bladeG.addColorStop(0, wind ? '#ffffff' : '#bae6fd');
      bladeG.addColorStop(0.45, wind ? windCol : '#587d94');
      bladeG.addColorStop(1, '#1a2c38');
      g.fillStyle = bladeG;
      g.beginPath();
      g.moveTo(0, -96);
      g.lineTo(f * 15, -78);
      g.quadraticCurveTo(f * 54, -66, f * 48, -22);
      g.lineTo(f * 28, -36);
      g.lineTo(f * 14, -18);
      g.lineTo(0, -38);
      g.lineTo(-f * 34, -54);
      g.lineTo(-f * 15, -66);
      g.closePath();
      g.fill();
      g.strokeStyle = '#060c11';
      g.lineWidth = 2.8;
      g.stroke();
      g.strokeStyle = wind ? '#fef08a' : 'rgba(240, 249, 255, 0.82)';
      g.lineWidth = wind ? 2.8 : 1.8;
      g.beginPath();
      g.moveTo(f * 15, -76);
      g.quadraticCurveTo(f * 49, -64, f * 45, -26);
      g.stroke();
      if (wind) {
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(f * 44, -46, 5 + windFrac * 4, 0, Math.PI * 2);
        g.fill();
      }
      g.strokeStyle = '#d4a359';
      g.lineWidth = 3.2;
      g.beginPath();
      g.arc(0, -99, 8, 0, Math.PI * 2);
      g.stroke();
    } else {
      const flailSwing = Math.sin(t * 7.8) * 16;
      g.strokeStyle = '#fde047';
      g.lineWidth = 4.2;
      g.setLineDash([6, 3]);
      g.beginPath();
      g.moveTo(0, -82);
      g.quadraticCurveTo(f * 22, -62, f * 32 + flailSwing, -26);
      g.stroke();
      g.setLineDash([]);
      const fx = f * 32 + flailSwing;
      const fy = -22;
      const flailG = g.createRadialGradient(fx - 4, fy - 4, 2, fx, fy, 22);
      flailG.addColorStop(0, '#ffffff');
      flailG.addColorStop(0.4, wind ? '#fef08a' : '#fb923c');
      flailG.addColorStop(1, '#7c2d12');
      g.fillStyle = flailG;
      g.beginPath();
      g.arc(fx, fy, 19, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.6;
      g.stroke();
      for (let sp = 0; sp < 6; sp++) {
        const sa = t * 2.5 + (sp * Math.PI) / 3;
        g.fillStyle = '#fde047';
        g.beginPath();
        g.moveTo(fx + Math.cos(sa - 0.18) * 17, fy + Math.sin(sa - 0.18) * 17);
        g.lineTo(fx + Math.cos(sa) * 28, fy + Math.sin(sa) * 28);
        g.lineTo(fx + Math.cos(sa + 0.18) * 17, fy + Math.sin(sa + 0.18) * 17);
        g.closePath();
        g.fill();
      }
    }
    g.restore();
    g.restore();
  } else if (bid === 'reliquary_twins') {
    // =========================================================================
    // VESPERA & NYX — ASYMMETRICAL SILVER-GLASS SERAPH vs ECLIPSE SOVEREIGN
    // 4.5x scale contrast, asymmetrical soaring wings & broken/intact horns,
    // articulated shoulder/elbow/weapon joints, delayed ribbon physics, weak-point
    // harmonic core glints, and in-world Mirror-Shatter & Blade-Clash Power Flex!
    // =========================================================================
    const isNyx = e.twinRole === 'nyx' || String(e.name || '').toLowerCase().includes('nyx');
    const isFractured = hpPct <= 0.6 || raidState?.twinsArenaState === 'B' || raidState?.twinsArenaState === 'C';
    const pullOffY = isPulling
      ? isNyx
        ? (1 - easeOut3(Math.max(0, (pullP - 0.32) / 0.34))) * 74
        : -(1 - easeOut3(Math.min(1, pullP / 0.38))) * 54
      : 0;
    const pullSlash = isPulling && pullP > 0.24 && pullP < 0.56 ? Math.sin(((pullP - 0.24) / 0.32) * Math.PI) : 0;
    const pullClash = isPulling && pullP > 0.54 && pullP < 0.88 ? Math.sin(((pullP - 0.54) / 0.34) * Math.PI) : 0;

    const hover = Math.sin(t * 3.2 + (isNyx ? Math.PI : 0)) * 6.0 + pullOffY;
    const lagHover = Math.sin((t - 0.22) * 3.2 + (isNyx ? Math.PI : 0)) * 6.0 + pullOffY * 0.75;
    const wingBeat = Math.sin(t * (wind ? 9.0 : 4.2) + (isNyx ? 1.8 : 0)) * (wind ? 13 : 8) - (pullSlash + pullClash) * 16;
    const primary = isNyx ? '#e879f9' : '#7fe0ff';
    const secondary = isNyx ? '#f5d0fe' : '#e0f2fe';
    const robeDark = isNyx ? '#1a0826' : '#0c2336';
    const robeMid = isNyx ? '#441363' : '#1e5273';

    drawIsoShadow(g, x, y + 4, 52, z + 10 + Math.max(0, -hover) * 0.35, 0.65);

    // Mirror-ripple pool + live Power Flex mirror shatter & prism shockwaves on the arena floor
    for (let ri = 0; ri < 2; ri++) {
      const rp = (t * 0.78 + ri * 0.5 + (isNyx ? 0.25 : 0)) % 1;
      g.strokeStyle = isNyx
        ? `rgba(232, 121, 249, ${((1 - rp) * 0.62).toFixed(3)})`
        : `rgba(127, 224, 255, ${((1 - rp) * 0.62).toFixed(3)})`;
      g.lineWidth = 2.2;
      g.beginPath();
      g.ellipse(x, y + 4, 34 + rp * 66, (34 + rp * 66) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    }

    if (isPulling && pullP >= 0.28) {
      const shP = Math.min(1, (pullP - 0.28) / 0.52);
      // Expanding glass-crack web across the water beneath each twin
      g.strokeStyle = isNyx
        ? `rgba(245, 208, 254, ${((1 - shP) * 0.85).toFixed(3)})`
        : `rgba(224, 242, 254, ${((1 - shP) * 0.88).toFixed(3)})`;
      g.lineWidth = 2.2;
      for (let cr = 0; cr < 7; cr++) {
        const ca = (cr * Math.PI * 2) / 7 + (isNyx ? 0.4 : 0.1);
        const cl = 24 + shP * 92;
        g.beginPath();
        g.moveTo(x, y + 4);
        g.lineTo(x + Math.cos(ca) * cl, y + 4 + Math.sin(ca) * cl * ISO_ELLIPSE_Y);
        g.stroke();
      }
      // Flying 3D tumbling mirror shards bursting outward on Power Flex clash
      for (let sh = 0; sh < 10; sh++) {
        const ang = (sh / 10) * Math.PI * 2 + (isNyx ? 0.5 : 0);
        const dist = 16 + shP * 96 * (0.65 + (sh % 3) * 0.22);
        const sx = x + Math.cos(ang) * dist;
        const sy = dy - 42 + Math.sin(ang) * dist * 0.55 - Math.sin(shP * Math.PI) * 28;
        const sz = 5 + (sh % 3) * 2.5;
        g.save();
        g.translate(sx, sy);
        g.rotate(sh * 1.4 + shP * 7);
        g.globalAlpha = Math.max(0, 1 - shP * 0.9);
        g.fillStyle = isNyx ? '#f5d0fe' : '#e0f2fe';
        g.beginPath();
        g.moveTo(0, -sz);
        g.lineTo(sz * 0.6, 0);
        g.lineTo(0, sz * 0.8);
        g.lineTo(-sz * 0.55, 0);
        g.closePath();
        g.fill();
        g.restore();
      }
    }

    // Backlight volumetric cathedral aura
    const ag = g.createRadialGradient(x, dy - 64 + hover, 8, x, dy - 64 + hover, 96);
    ag.addColorStop(0, isNyx ? 'rgba(232, 121, 249, 0.52)' : 'rgba(127, 224, 255, 0.52)');
    ag.addColorStop(0.55, isNyx ? 'rgba(126, 34, 206, 0.24)' : 'rgba(56, 189, 248, 0.24)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ag;
    g.beginPath();
    g.arc(x, dy - 64 + hover, 96, 0, Math.PI * 2);
    g.fill();

    // Scale Twins to 1.28x around (x, dy) for unmistakable 4.5x player raid presence
    g.save();
    g.translate(x, dy);
    g.scale(1.28, 1.28);

    // 1. Asymmetrical Cathedral Wings:
    //    Vespera = Giant Left Rose-Glass Pinion + Compact Jagged Right Prism Fin
    //    Nyx     = Compact Jagged Left Eclipse Blade + Giant Sweeping Right Shadow Wing
    const wingSpread = (isFractured ? 15 : 0) + pullClash * 16;
    const dominantSide = isNyx ? 1 : -1;
    for (const side of [-1, 1]) {
      const isDom = side === dominantSide;
      const span = (isDom ? 76 : 46) + wingSpread * (isDom ? 1 : 0.5);
      const tipY = (isDom ? -108 : -78) + hover + wingBeat * (isDom ? 1.05 : 0.65);
      const wingG = g.createLinearGradient(side * 10, -60 + hover, side * span, tipY);
      if (isNyx) {
        wingG.addColorStop(0, 'rgba(68, 16, 102, 0.96)');
        wingG.addColorStop(0.6, 'rgba(26, 6, 42, 0.94)');
        wingG.addColorStop(1, 'rgba(232, 121, 249, 0.62)');
      } else {
        wingG.addColorStop(0, 'rgba(240, 249, 255, 0.94)');
        wingG.addColorStop(0.55, 'rgba(125, 211, 252, 0.76)');
        wingG.addColorStop(1, 'rgba(14, 116, 144, 0.56)');
      }
      g.fillStyle = wingG;
      g.strokeStyle = '#070a14';
      g.lineWidth = 3.0;
      g.beginPath();
      g.moveTo(side * 10, -58 + hover);
      g.lineTo(side * span, tipY);
      g.lineTo(side * (span * 0.78), tipY + 28);
      g.lineTo(side * (span * 0.88), tipY + 46);
      g.lineTo(side * 14, -40 + hover);
      g.closePath();
      g.fill();
      g.stroke();
      g.strokeStyle = primary;
      g.lineWidth = 1.6;
      g.stroke();

      // Stained-glass leaded mullions inside dominant wing
      if (isDom) {
        g.strokeStyle = isNyx ? 'rgba(245, 208, 254, 0.55)' : 'rgba(255, 255, 255, 0.78)';
        g.lineWidth = 1.1;
        g.beginPath();
        g.moveTo(side * 12, -52 + hover);
        g.lineTo(side * span * 0.85, tipY + 18);
        g.moveTo(side * span * 0.48, tipY + 20);
        g.lineTo(side * span * 0.42, -46 + hover);
        g.stroke();
      }

      // Lower secondary asymmetrical pinion
      g.fillStyle = wingG;
      g.strokeStyle = primary;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(side * 12, -42 + hover);
      g.lineTo(side * (isDom ? 54 : 34) + side * wingSpread * 0.4, -36 + hover - wingBeat * 0.35);
      g.lineTo(side * (isDom ? 40 : 24), -14 + hover);
      g.lineTo(side * 14, -24 + hover);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // 2. Trailing Liturgical Silk Ribbons (delayed secondary phase!)
    for (const side of [-1, 1]) {
      const wave = Math.sin((t - 0.20) * 4.0 + side * 1.4 + (isNyx ? 1 : 0)) * (side === dominantSide ? 12 : 7);
      g.strokeStyle = isNyx ? 'rgba(232, 121, 249, 0.75)' : 'rgba(186, 230, 253, 0.80)';
      g.lineWidth = side === dominantSide ? 3.2 : 2.2;
      g.beginPath();
      g.moveTo(side * 14, -28 + lagHover);
      g.quadraticCurveTo(side * 28 + wave, -8 + lagHover * 0.5, side * (side === dominantSide ? 24 : 15) + wave * 1.4, side === dominantSide ? 12 : 4);
      g.stroke();
    }

    // 3. Sculpted Layered Cathedral Vestment Skirt (asymmetrical hem!)
    const mantleG = g.createLinearGradient(-24, -62 + hover, 24, -4);
    mantleG.addColorStop(0, robeMid);
    mantleG.addColorStop(0.5, robeDark);
    mantleG.addColorStop(1, '#04060d');
    g.fillStyle = '#060811';
    g.beginPath();
    g.moveTo(-19, -60 + hover);
    g.lineTo(19, -60 + hover);
    g.lineTo(isNyx ? 32 : 24, -2 + lagHover * 0.4);
    g.lineTo(10, -14 + hover * 0.6);
    g.lineTo(0, -4 + hover * 0.6);
    g.lineTo(-10, -14 + hover * 0.6);
    g.lineTo(isNyx ? -24 : -32, -2 + lagHover * 0.4);
    g.closePath();
    g.fill();

    g.fillStyle = mantleG;
    g.beginPath();
    g.moveTo(-16, -59 + hover);
    g.lineTo(16, -59 + hover);
    g.lineTo(isNyx ? 29 : 21, -4 + lagHover * 0.4);
    g.lineTo(9, -15 + hover * 0.6);
    g.lineTo(0, -6 + hover * 0.6);
    g.lineTo(-9, -15 + hover * 0.6);
    g.lineTo(isNyx ? -21 : -29, -4 + lagHover * 0.4);
    g.closePath();
    g.fill();
    g.strokeStyle = primary;
    g.lineWidth = 1.6;
    g.stroke();

    // 4. Sculpted Corset Breastplate & Telegraphed Weak-Point Harmonic Prism Core
    const plateG = g.createLinearGradient(-13, -64 + hover, 13, -26 + hover);
    plateG.addColorStop(0, secondary);
    plateG.addColorStop(0.45, robeMid);
    plateG.addColorStop(1, robeDark);
    g.fillStyle = plateG;
    g.beginPath();
    g.moveTo(0, -66 + hover);
    g.lineTo(14, -48 + hover);
    g.lineTo(9, -26 + hover);
    g.lineTo(0, -20 + hover);
    g.lineTo(-9, -26 + hover);
    g.lineTo(-14, -48 + hover);
    g.closePath();
    g.fill();
    g.strokeStyle = '#060811';
    g.lineWidth = 1.5;
    g.stroke();
    // Phase 2 glowing fracture seams across breastplate
    if (isFractured) {
      g.strokeStyle = '#fde047';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-10, -54 + hover);
      g.lineTo(0, -44 + hover);
      g.lineTo(11, -34 + hover);
      g.stroke();
    }
    // Weak-point core flares cleanly during windup!
    if (wind || pullClash > 0.2) {
      const cg = g.createRadialGradient(0, -46 + hover, 1, 0, -46 + hover, 18 + windFrac * 12);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.45, '#fde047');
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = cg;
      g.beginPath();
      g.arc(0, -46 + hover, 18 + windFrac * 12, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = wind ? '#fef08a' : '#ffffff';
    g.beginPath();
    g.arc(0, -46 + hover, 5.2 + windFrac * 2.4, 0, Math.PI * 2);
    g.fill();

    // 5. Segmented Shoulder -> Elbow -> Hand Arm gripping Signature Weapon
    const armAim = f * (wind ? -0.92 * windFrac : (pullSlash + pullClash) * 1.18);
    g.save();
    g.translate(f * 15, -52 + hover);
    g.rotate(armAim);
    const elbX = f * 9;
    const elbY = wind ? -8 : 6;
    const handX = f * 18;
    const handY = wind ? -16 : 4;
    g.strokeStyle = '#060811';
    g.lineWidth = 7.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(elbX, elbY);
    g.lineTo(handX, handY);
    g.stroke();
    g.strokeStyle = secondary;
    g.lineWidth = 4.2;
    g.stroke();
    g.lineCap = 'butt';

    if (!isNyx) {
      // VESPERA: Towering Faceted Crystal Refraction Lance!
      g.strokeStyle = '#071420';
      g.lineWidth = 5.4;
      g.beginPath();
      g.moveTo(handX - f * 12, handY + 30);
      g.lineTo(handX + f * 14, handY - 64);
      g.stroke();
      g.strokeStyle = wind ? '#fde047' : '#bae6fd';
      g.lineWidth = 2.8;
      g.stroke();
      g.fillStyle = wind ? '#fef08a' : '#ffffff';
      g.beginPath();
      g.moveTo(handX + f * 16, handY - 78);
      g.lineTo(handX + f * 22, handY - 50);
      g.lineTo(handX + f * 11, handY - 40);
      g.lineTo(handX + f * 4, handY - 52);
      g.closePath();
      g.fill();
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 1.5;
      g.stroke();
      if (wind) {
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(handX + f * 16, handY - 72, 4 + windFrac * 4, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      // NYX: Inverted Obsidian Crescent Mirror-Scythe!
      g.strokeStyle = '#07040d';
      g.lineWidth = 5.4;
      g.beginPath();
      g.moveTo(handX - f * 10, handY + 30);
      g.lineTo(handX + f * 12, handY - 58);
      g.stroke();
      g.strokeStyle = '#c084fc';
      g.lineWidth = 2.6;
      g.stroke();
      g.fillStyle = wind ? '#fde047' : '#2e0b42';
      g.strokeStyle = wind ? '#ffffff' : '#f0abfc';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(handX + f * 12, handY - 58);
      g.quadraticCurveTo(handX + f * 42, handY - 52, handX + f * 46, handY - 22);
      g.quadraticCurveTo(handX + f * 28, handY - 38, handX + f * 7, handY - 44);
      g.closePath();
      g.fill();
      g.stroke();
      if (wind) {
        g.fillStyle = '#fef08a';
        g.beginPath();
        g.arc(handX + f * 42, handY - 26, 4 + windFrac * 4, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();

    // 6. Sculpted Head + Asymmetrical Broken/Intact Crown Silhouette
    g.fillStyle = '#060811';
    g.beginPath();
    g.ellipse(0, -74 + hover, 11.5, 13.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = isNyx ? '#12061c' : '#e0f2fe';
    g.beginPath();
    g.ellipse(0, -74 + hover, 9.5, 11.5, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = primary;
    g.lineWidth = 1.6;
    g.stroke();

    if (isNyx) {
      // Asymmetrical Eclipse Horns: shorter snapped left horn, sweeping soaring right lunar horn!
      const splitGap = isFractured ? 5 : 0;
      g.strokeStyle = '#f0abfc';
      g.lineWidth = 3.2;
      g.beginPath();
      g.arc(-splitGap, -88 + hover, 14, 0.34 * Math.PI, 0.52 * Math.PI);
      g.stroke();
      g.beginPath();
      g.arc(splitGap, -90 + hover, 21, 0.44 * Math.PI, 0.80 * Math.PI);
      g.stroke();
      g.strokeStyle = isFractured ? '#fde047' : 'rgba(232, 121, 249, 0.55)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(0, -75 + hover, 18 + splitGap * 0.5, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = wind ? '#ffffff' : '#fde047';
      g.beginPath();
      g.arc(0, -74 + hover, 4.0 + windFrac * 1.8, 0, Math.PI * 2);
      g.fill();
    } else {
      // Tilted Asymmetrical Rose-Window Halo with tall offset cathedral needle spire!
      const splitGap = isFractured ? 4 : 0;
      g.strokeStyle = '#bae6fd';
      g.lineWidth = 2.4;
      g.beginPath();
      g.arc(0, -77 + hover, 19 + splitGap, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.7;
      for (let sp = -3; sp <= 3; sp++) {
        const a = -Math.PI / 2 - 0.16 + sp * 0.34;
        const rIn = 19 + splitGap;
        const rOut = rIn + (sp === -1 ? 16 : sp === 0 ? 11 : 7);
        g.beginPath();
        g.moveTo(Math.cos(a) * rIn, -77 + hover + Math.sin(a) * rIn);
        g.lineTo(Math.cos(a) * rOut, -77 + hover + Math.sin(a) * rOut);
        g.stroke();
      }
      g.fillStyle = wind ? '#fde047' : '#38bdf8';
      g.fillRect(-6.5, -76 + hover, 13, 3.2);
    }

    // Orbiting Mirror Blade Shard(s)
    const bladeCount = isFractured ? 2 : 1;
    for (let bi = 0; bi < bladeCount; bi++) {
      const orbAng = t * (wind ? 8.2 : 2.8) * (isNyx ? -1 : 1) + bi * Math.PI;
      const wx = Math.cos(orbAng) * 38;
      const wy = -46 + hover + Math.sin(orbAng) * 16;
      g.fillStyle = wind ? '#fde047' : secondary;
      g.beginPath();
      g.moveTo(wx, wy - 14);
      g.lineTo(wx + 5.5, wy);
      g.lineTo(wx, wy + 14);
      g.lineTo(wx - 5.5, wy);
      g.closePath();
      g.fill();
    }

    if (e.raidMirrorShield) {
      g.strokeStyle = primary;
      g.lineWidth = 2.8;
      g.globalAlpha = 0.76 + 0.2 * Math.sin(t * 8);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = t * 0.8 + (i * Math.PI) / 3;
        const px = Math.cos(a) * 42;
        const py = -48 + hover + Math.sin(a) * 48;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
      g.globalAlpha = 1;
    }

    g.restore();
  } else if (bid === 'reliquary_heart') {
    // =========================================================================
    // THE HEART OF THE CISTERN — 3-FORM TRANSFORMING CATHEDRAL SINGULARITY
    // 5x scale contrast, asymmetrical counterweight plumb & spire silhouette,
    // 6 hinged bronze reliquary shell petals, 6 floor-bolted iron chains,
    // weak-point core telegraph flares, & live chain-snap + lub-DUB Power Flex!
    // =========================================================================
    const hPhase = raidState?.heartPhase || (hpPct <= 0.3 ? 3 : hpPct <= 0.52 ? 2 : 1);
    const pullChainTaut = isPulling ? easeOut3(Math.min(1, pullP / 0.36)) : 1;
    const pullBloom = isPulling ? easeOut3(Math.max(0, (pullP - 0.36) / 0.36)) : 1;
    const pulse1 = isPulling && pullP > 0.55 ? Math.min(1, (pullP - 0.55) / 0.24) : 0;
    const pulse2 = isPulling && pullP > 0.68 ? Math.min(1, (pullP - 0.68) / 0.26) : 0;

    const hover = Math.sin(t * (hPhase === 3 ? 4.4 : 2.5)) * 7.0 + (isPulling ? (1 - pullChainTaut) * 18 : 0);
    const lagHover = Math.sin((t - 0.22) * (hPhase === 3 ? 4.4 : 2.5)) * 7.0;
    const heartBeat = Math.pow(Math.max(0, Math.sin(t * (hPhase === 3 ? 5.6 : 3.2))), 4) + (pulse2 > 0 && pulse2 < 0.5 ? 0.85 : 0);
    const cy = -72 + hover;

    drawIsoShadow(g, x, y + 6, 78, z + 16 - hover * 0.35, 0.72);

    // 1. Six Ground-Anchored Cathedral Chains bolting the Heart into the dome floor (pull taut & SNAP on pull!)
    if (hPhase === 1 || isPulling) {
      const worldCy = dy - 72 + hover;
      for (let ci = 0; ci < 6; ci++) {
        const a = (ci * Math.PI) / 3 + Math.PI / 6;
        const fx = x + Math.cos(a) * 124;
        const fy = y + 5 + Math.sin(a) * 124 * ISO_ELLIPSE_Y;
        const snapWhip = isPulling && pullP > 0.36 ? Math.min(1, (pullP - 0.36) / 0.28) : 0;
        const hx = x + Math.cos(a) * (38 + (1 - pullChainTaut) * 16 + snapWhip * 36);
        const hy = worldCy + Math.sin(a) * (32 + snapWhip * 24);
        if (!isPulling || pullP < 0.66) {
          g.save();
          if (snapWhip > 0) g.globalAlpha = Math.max(0, 1 - snapWhip);
          g.strokeStyle = '#070a10';
          g.lineWidth = 6.6;
          g.beginPath();
          g.moveTo(fx, fy);
          g.quadraticCurveTo((fx + hx) * 0.5, (fy + hy) * 0.5 + (1 - pullChainTaut) * 26, hx, hy);
          g.stroke();
          g.strokeStyle = isPulling && pullP > 0.24 ? '#fef08a' : '#b88840';
          g.lineWidth = 3.6;
          g.setLineDash([7, 4]);
          g.stroke();
          g.setLineDash([]);
          g.restore();
        }
      }
    }

    // Concentric Heartbeat Floor Shock-Rings + Double LUB-DUB Pull Shockwaves!
    for (let hr = 0; hr < 2; hr++) {
      const hProg = (t * (hPhase === 3 ? 1.2 : 0.74) + hr * 0.5) % 1;
      g.strokeStyle =
        hPhase === 3
          ? `rgba(254, 240, 138, ${((1 - hProg) * 0.68).toFixed(3)})`
          : hPhase === 2
            ? `rgba(103, 232, 249, ${((1 - hProg) * 0.60).toFixed(3)})`
            : `rgba(251, 191, 36, ${((1 - hProg) * 0.56).toFixed(3)})`;
      g.lineWidth = hPhase === 3 ? 3.2 : 2.4;
      g.beginPath();
      g.ellipse(x, y + 6, 48 + hProg * 118, (48 + hProg * 118) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    }

    [pulse1, pulse2].forEach((pr, idx) => {
      if (pr <= 0.01 || pr >= 1) return;
      const r = 42 + pr * (idx === 1 ? 210 : 158);
      g.strokeStyle = idx === 1 ? `rgba(254, 240, 138, ${((1 - pr) * 0.96).toFixed(3)})` : `rgba(127, 224, 255, ${((1 - pr) * 0.88).toFixed(3)})`;
      g.lineWidth = (idx === 1 ? 6.5 : 4.2) * (1 - pr * 0.6);
      g.beginPath();
      g.ellipse(x, y + 6, r, r * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    });

    const auraCol = hPhase === 3 ? 'rgba(254, 240, 138, 0.60)' : hPhase === 2 ? 'rgba(56, 189, 248, 0.54)' : 'rgba(245, 158, 11, 0.50)';
    const ag = g.createRadialGradient(x, dy + cy, 10, x, dy + cy, 128 + heartBeat * 24);
    ag.addColorStop(0, auraCol);
    ag.addColorStop(0.55, hPhase === 3 ? 'rgba(232, 121, 249, 0.32)' : 'rgba(14, 116, 144, 0.22)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ag;
    g.beginPath();
    g.arc(x, dy + cy, 128 + heartBeat * 24, 0, Math.PI * 2);
    g.fill();

    // Scale Heart Assembly 1.22x around (x, dy) for towering 5x monument presence
    g.save();
    g.translate(x, dy);
    g.scale(1.22, 1.22);

    // Asymmetrical Trailing Bronze Plumb-Chain & Offset Bell-Spire Finial (breaks silhouette symmetry!)
    {
      const plumbSway = Math.sin(t * 2.4 - 0.3) * 8;
      g.strokeStyle = '#070a10';
      g.lineWidth = 5.4;
      g.beginPath();
      g.moveTo(-36, cy + 16);
      g.quadraticCurveTo(-48 + plumbSway * 0.5, cy + 44, -44 + plumbSway, cy + 68 + lagHover * 0.2);
      g.stroke();
      g.strokeStyle = '#d4a359';
      g.lineWidth = 2.6;
      g.stroke();
      g.fillStyle = '#8b6538';
      g.beginPath();
      g.moveTo(-44 + plumbSway, cy + 66);
      g.lineTo(-37 + plumbSway, cy + 78);
      g.lineTo(-44 + plumbSway, cy + 92);
      g.lineTo(-51 + plumbSway, cy + 78);
      g.closePath();
      g.fill();
      // Offset canted upper bell-spire crown needle
      g.fillStyle = hPhase === 2 ? '#38bdf8' : '#e5b869';
      g.strokeStyle = '#070a10';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(14, cy - 82);
      g.lineTo(22, cy - 42);
      g.lineTo(4, cy - 44);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // 2. Three Counter-Rotating Engraved Astrolabe Rings (unfolding outward on pull!)
    const ringScale = 0.45 + pullBloom * 0.55;
    g.save();
    g.translate(0, cy);
    g.scale(ringScale, ringScale);
    g.rotate(t * (wind ? 1.45 : 0.52));
    g.strokeStyle = hPhase === 2 ? '#38bdf8' : '#e5b869';
    g.lineWidth = 5.0;
    g.beginPath();
    g.ellipse(0, 0, 64, 31, 0.28, 0, Math.PI * 2);
    g.stroke();
    for (let st = 0; st < 4; st++) {
      const sa = (st * Math.PI) / 2;
      g.fillStyle = '#fef08a';
      g.beginPath();
      g.arc(Math.cos(sa) * 64, Math.sin(sa) * 31, 3.8, 0, Math.PI * 2);
      g.fill();
    }
    g.rotate(-t * (wind ? 2.5 : 1.05));
    g.strokeStyle = hPhase === 3 ? '#e879f9' : '#7fe0ff';
    g.lineWidth = 3.2;
    g.beginPath();
    g.ellipse(0, 0, 54, 25, -0.68, 0, Math.PI * 2);
    g.stroke();
    g.rotate(t * 1.4);
    g.strokeStyle = '#fef08a';
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(0, 0, 41, 0, Math.PI * 2);
    g.stroke();
    g.restore();

    // 3. Form-Specific Monumental Architecture (6 Hinged Petals P1 -> Asymmetrical Abyssal Seraph P2 -> 6-Winged Singularity P3!)
    const petalOpen = (wind ? 18 * windFrac : 0) + heartBeat * 9 + (pullBloom - 1) * -20;
    if (hPhase === 1) {
      for (let pi = 0; pi < 6; pi++) {
        const pa = (pi * Math.PI) / 3 + Math.PI / 6;
        const pDist = 20 + petalOpen * 0.72 + (pi === 0 ? 5 : 0);
        g.save();
        g.translate(Math.cos(pa) * pDist, cy + Math.sin(pa) * pDist);
        g.rotate(pa + Math.PI / 2);
        const petG = g.createLinearGradient(-15, -26, 15, 18);
        petG.addColorStop(0, '#5e4729');
        petG.addColorStop(0.5, '#2b2013');
        petG.addColorStop(1, '#120d08');
        g.fillStyle = petG;
        g.strokeStyle = wind ? '#fef08a' : '#f5b841';
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(0, -28);
        g.lineTo(16, -4);
        g.lineTo(10, 18);
        g.lineTo(-10, 18);
        g.lineTo(-16, -4);
        g.closePath();
        g.fill();
        g.stroke();
        g.strokeStyle = '#fef08a';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(0, -22);
        g.lineTo(0, 12);
        g.stroke();
        g.restore();
      }
    } else if (hPhase === 2) {
      // FORM II: Drowned Abyssal Leviathan-Seraph — Asymmetrical sweeping left fin vs jagged shattered right rib-fin!
      for (const side of [-1, 1]) {
        const finWave = Math.sin(t * 4.5 + side) * 12;
        const spanX = side < 0 ? 86 : 64;
        const spanTop = side < 0 ? -64 : -46;
        const finG = g.createLinearGradient(side * 14, cy, side * spanX, cy - 22);
        finG.addColorStop(0, 'rgba(14, 116, 144, 0.90)');
        finG.addColorStop(0.6, 'rgba(56, 189, 248, 0.58)');
        finG.addColorStop(1, 'rgba(224, 242, 254, 0.26)');
        g.fillStyle = finG;
        g.strokeStyle = '#7fe0ff';
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(side * 14, cy - 26);
        g.quadraticCurveTo(side * spanX, cy + spanTop + finWave, side * (spanX - 8), cy + 14 + finWave);
        g.quadraticCurveTo(side * 42, cy + 36, side * 12, cy + 20);
        g.closePath();
        g.fill();
        g.stroke();
        g.strokeStyle = 'rgba(224, 242, 254, 0.68)';
        g.lineWidth = 1.2;
        for (let r = 0; r < 3; r++) {
          g.beginPath();
          g.moveTo(side * 16, cy - 12 + r * 10);
          g.quadraticCurveTo(side * (spanX * 0.56), cy - 24 + r * 14 + finWave * 0.6, side * (spanX * 0.78), cy - 14 + r * 16 + finWave);
          g.stroke();
        }
      }
      const glassG = g.createRadialGradient(-8, cy - 10, 4, 0, cy, 42);
      glassG.addColorStop(0, '#226b8f');
      glassG.addColorStop(1, '#061926');
      g.fillStyle = glassG;
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 2.6;
      g.beginPath();
      g.ellipse(0, cy, 32, 42, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else {
      // FORM III: Unfolded 6-Winged Cathedral Singularity + 3 Orbiting Harmonic Crown-Obelisks!
      g.save();
      g.translate(0, cy);
      for (let wi = 0; wi < 6; wi++) {
        const wa = -t * 0.42 + (wi * Math.PI) / 3;
        g.save();
        g.rotate(wa);
        const wLen = wi % 2 === 0 ? 96 : 74;
        const wingG = g.createLinearGradient(0, -24, 0, -wLen);
        wingG.addColorStop(0, 'rgba(254, 240, 138, 0.74)');
        wingG.addColorStop(0.55, 'rgba(245, 158, 11, 0.44)');
        wingG.addColorStop(1, 'rgba(232, 121, 249, 0.24)');
        g.fillStyle = wingG;
        g.strokeStyle = '#fef08a';
        g.lineWidth = 1.8;
        g.beginPath();
        g.moveTo(0, -24);
        g.quadraticCurveTo(26, -60 - heartBeat * 12, 6, -wLen - heartBeat * 14);
        g.quadraticCurveTo(-12, -56, 0, -24);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      for (let i = 0; i < 3; i++) {
        const a = t * 1.05 + (i * Math.PI * 2) / 3;
        g.save();
        g.rotate(a);
        g.fillStyle = '#fef08a';
        g.strokeStyle = '#e879f9';
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(0, -70 - heartBeat * 10);
        g.lineTo(15, -26);
        g.lineTo(0, -16);
        g.lineTo(-15, -26);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      g.restore();
    }

    // 4. Anatomical Sculpted Brass-and-Light Beating Heart Core + Telegraphed Weak-Point Surge!
    const coreR = 20 + heartBeat * 7 + windFrac * 7;
    const cg = g.createRadialGradient(-3, cy - 4, 2, 0, cy, coreR + 14);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.42, wind ? '#ffffff' : hPhase === 2 ? '#7fe0ff' : '#fde047');
    cg.addColorStop(0.82, hPhase === 3 ? '#e879f9' : '#f59e0b');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = cg;
    g.beginPath();
    g.arc(0, cy, coreR + 12, 0, Math.PI * 2);
    g.fill();

    // Sculpted bronze aortic crown valves over the beating core
    g.strokeStyle = wind ? '#ffffff' : hPhase === 2 ? '#bae6fd' : '#f5d07a';
    g.lineWidth = wind ? 2.8 : 2.2;
    for (let vi = 0; vi < 6; vi++) {
      const va = t * (hPhase === 3 ? -1.3 : 0.5) + (vi * Math.PI) / 3;
      g.beginPath();
      g.moveTo(Math.cos(va) * 14, cy + Math.sin(va) * 14);
      g.lineTo(Math.cos(va + 0.3) * (28 + heartBeat * 4 + windFrac * 8), cy + Math.sin(va + 0.3) * (28 + heartBeat * 4 + windFrac * 8));
      g.stroke();
    }

    if (e.raidImmune || e.etherealVeil) {
      g.strokeStyle = e.etherealVeil ? '#c084fc' : '#38bdf8';
      g.lineWidth = 3.2;
      g.setLineDash([8, 6]);
      g.beginPath();
      g.arc(0, cy, 62, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }

    if (hPhase >= 2 && activeRenderPerf.preset !== 'low') {
      const shardN = hPhase >= 3 ? 6 : 4;
      for (let si = 0; si < shardN; si++) {
        const sa = t * (hPhase >= 3 ? -1.4 : 0.9) + (si * Math.PI * 2) / shardN;
        const sx = Math.cos(sa) * 76;
        const sy = cy + Math.sin(sa) * 33;
        g.fillStyle = '#0c0814';
        g.strokeStyle = hPhase >= 3 ? '#fef08a' : '#7fe0ff';
        g.lineWidth = 1.4;
        g.beginPath();
        g.moveTo(sx, sy - 8);
        g.lineTo(sx + 5, sy);
        g.lineTo(sx, sy + 8);
        g.lineTo(sx - 5, sy);
        g.closePath();
        g.fill();
        g.stroke();
      }
    }
    g.restore();
  } else {
    // Standalone Reliquary Bellringer / Choir Cathedral Bosses
    const isChoir = bid.includes('choir');
    const col = isChoir ? '#e879f9' : '#fb923c';
    const hover = Math.sin(t * 2.8) * 4.5;
    drawIsoShadow(g, x, y + 3, 42, z, 0.58);
    const bG = g.createLinearGradient(x - 30, dy - 84 + hover, x + 30, dy - 6 + hover);
    bG.addColorStop(0, isChoir ? '#4a1b66' : '#4a2614');
    bG.addColorStop(1, '#0e0814');
    g.fillStyle = bG;
    g.strokeStyle = col;
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(x, dy - 86 + hover);
    g.lineTo(x + 34, dy - 44 + hover);
    g.lineTo(x + 26, dy - 6 + hover);
    g.lineTo(x - 26, dy - 6 + hover);
    g.lineTo(x - 34, dy - 44 + hover);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = wind ? '#fef08a' : col;
    g.beginPath();
    g.arc(x, dy - 48 + hover, 13, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

/* ============================================================================
   OVERHAULED CISTERN RAID ENEMIES + ECHO ORACLES + HEART LIFE ORACLES
   ============================================================================ */

export function drawCisternMonumentEnemy(
  g: CanvasRenderingContext2D,
  e: any,
  t: number,
  raidState?: any,
  drawGlyphFn?: (
    g: CanvasRenderingContext2D,
    sym: any,
    cx: number,
    cy: number,
    size: number,
    pulse: number,
    dim: boolean
  ) => void
) {
  const x = Math.round(e.x);
  const y = Math.round(e.y);
  const z = e.z || 0;
  const dy = y - z;
  const f = (e.face ?? ((e.vx || 0) < -2 ? -1 : 1)) < 0 ? -1 : 1;
  const wind = (e.wind || 0) > 0 || (e.cisternCastT || 0) > 0 || (e.cisternLungeT || 0) > 0;
  const kind = String(e.cisternKind || '');
  const rar = Number(e.rarity || 0);
  const isElite = rar >= 2 || Boolean(e.cursed);
  const tierScale = rar >= 3 ? 1.24 : rar === 2 ? 1.14 : 1.0;

  // 1. Echo Pillars -> Towering Singing Echo Oracles!
  if (e.isEchoPillar) {
    const seqLen = Math.max(1, raidState?.pillarSeq?.length || 3);
    const activeOrder =
      typeof raidState?.pillarFlashActiveOrder === 'number'
        ? raidState.pillarFlashActiveOrder
        : (raidState?.pillarFlashT || 0) > 0
          ? Math.min(seqLen - 1, Math.floor((6.2 - (raidState?.pillarFlashT || 0)) / 1.8))
          : -1;
    const isFlashing = (raidState?.pillarFlashT || 0) > 0 && e.pillarOrder === activeOrder;
    const hpRatio = e.max > 0 ? 1 - e.hp / e.max : 0;
    drawCisternOracle(g, {
      x,
      y,
      t,
      state: isFlashing ? 'singing' : 'dormant',
      symbol: e.symbolId,
      showSymbol: true,
      scale: 1.15,
      hoverHeight: 50,
      progress: hpRatio > 0.02 ? hpRatio : undefined,
      color: isFlashing ? '#fde047' : '#7fe0ff',
      drawGlyphFn
    });
    return;
  }

  // 2. Heart Phase 3 Orbiting Abyssal Cores -> Blazing Heart Life Oracles!
  if (e.isAbyssalCore) {
    const hpRatio = e.max > 0 ? 1 - e.hp / e.max : 0;
    drawCisternOracle(g, {
      x,
      y,
      t,
      state: 'singing',
      scale: 1.12,
      hoverHeight: 42,
      progress: hpRatio > 0.02 ? hpRatio : undefined,
      color: '#fde047',
      secondaryColor: '#e879f9',
      darkensRoom: false
    });
    return;
  }

  g.save();
  // Grounded contact shadow scaled by body tier
  const shadowR = (kind === 'anchor_dredger' ? 24 : kind === 'salt_veined_sentinel' ? 21 : kind === 'riptide_larva' ? 16 : 18) * tierScale;
  drawIsoShadow(g, x, y + 2, shadowR, z + (kind === 'echo_bell_drone' ? 14 : kind === 'looking_glass_husk' ? 6 : 0), 0.58);

  // Subtle gilded/cursed elite footprint ring (clean, zero clutter)
  if (isElite) {
    g.strokeStyle = e.cursed ? 'rgba(244, 63, 94, 0.72)' : rar >= 3 ? 'rgba(253, 224, 71, 0.74)' : 'rgba(125, 211, 252, 0.65)';
    g.lineWidth = rar >= 3 ? 2.2 : 1.5;
    g.beginPath();
    g.ellipse(x, y + 2, shadowR + 5, (shadowR + 5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();
  }

  g.translate(x, dy);
  if (tierScale !== 1) g.scale(tierScale, tierScale);

  const moving = Math.hypot(e.vx || 0, e.vy || 0) > 10;
  const stride = moving ? Math.sin(t * 7.8 + (e.seed || x * 0.1)) * 3.8 : 0;
  const breath = Math.sin(t * 3.0 + (e.seed || x * 0.07)) * 1.4;
  const fastAddGrad = activeRenderPerf.preset === 'low' || !activeRenderPerf.tryUseGlowLight();

  if (kind === 'anchor_dredger') {
    // =========================================================================
    // 1. ANCHOR DREDGER — HUNCHED DEEP-SEA BOILER HULK WITH BALLAST TANK,
    //    DIVING-BELL HELM, CHAIN-WRAPPED FIST & COLOSSAL SWINGING FLUKE ANCHOR
    // =========================================================================
    // Venting steam puff from brass ballast chimney
    const sp = (t * 1.4 + (e.seed || 0)) % 1;
    g.fillStyle = `rgba(186, 230, 253, ${((1 - sp) * 0.36).toFixed(3)})`;
    g.beginPath();
    g.arc(-f * 15 - f * sp * 8, -46 - sp * 16, 4 + sp * 7, 0, Math.PI * 2);
    g.fill();

    // Rear riveted brass ballast cylinder tank
    g.fillStyle = '#060c12';
    g.fillRect(-f * 18 - 6, -44 + breath, 14, 22);
    if (fastAddGrad) {
      g.fillStyle = '#9c713c';
    } else {
      const tankG = g.createLinearGradient(-f * 18 - 5, -43, -f * 18 + 6, -24);
      tankG.addColorStop(0, '#e5b869');
      tankG.addColorStop(0.55, '#8b6538');
      tankG.addColorStop(1, '#3d2a12');
      g.fillStyle = tankG;
    }
    g.fillRect(-f * 18 - 4.5, -42.5 + breath, 11, 19);
    g.fillStyle = '#060c12';
    g.fillRect(-f * 18 - 4.5, -35 + breath, 11, 2.2);

    // Wide weighted iron diving-boots & knee guards
    for (const side of [-1, 1]) {
      const lx = side * 9;
      const lift = side < 0 ? Math.max(0, stride) : Math.max(0, -stride);
      g.fillStyle = '#060c12';
      g.beginPath();
      g.moveTo(lx - 6, -15 - lift);
      g.lineTo(lx + 6, -15 - lift);
      g.lineTo(lx + 7.5, 1 - lift);
      g.lineTo(lx - 7.5, 1 - lift);
      g.closePath();
      g.fill();
      g.fillStyle = '#243a47';
      g.fillRect(lx - 4.5, -14 - lift, 9, 10);
      g.fillStyle = '#8b6538';
      g.fillRect(lx - 6, -5 - lift, 12, 4.5);
    }

    // Hunched riveted iron boiler-hull cuirass with bronze collar rim
    g.fillStyle = '#060c12';
    g.beginPath();
    g.ellipse(0, -27 + breath, 20, 17.5, f * 0.14, 0, Math.PI * 2);
    g.fill();
    if (fastAddGrad) {
      g.fillStyle = '#254254';
    } else {
      const hullG = g.createRadialGradient(-5, -33 + breath, 3, 0, -27 + breath, 19);
      hullG.addColorStop(0, '#4d7a94');
      hullG.addColorStop(0.55, '#203847');
      hullG.addColorStop(1, '#0b161e');
      g.fillStyle = hullG;
    }
    g.beginPath();
    g.ellipse(0, -27 + breath, 17.8, 15.5, f * 0.14, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#c9934c';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(0, -27 + breath, 15.5, -Math.PI * 0.75, -Math.PI * 0.25);
    g.stroke();

    // Off-hand chain-wrapped gauntlet gripping iron links
    const offX = -f * 14;
    const offY = -19 + breath + (wind ? -6 : 0);
    g.fillStyle = '#060c12';
    g.beginPath();
    g.arc(offX, offY, 6.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#476578';
    g.beginPath();
    g.arc(offX, offY, 5.2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#d4a359';
    g.lineWidth = 2.0;
    g.beginPath();
    g.moveTo(offX, offY + 4);
    g.quadraticCurveTo(offX - f * 5, offY + 13, offX + Math.sin(t * 5) * 4, offY + 18);
    g.stroke();

    // Riveted Brass Diving-Bell Helm with cross-grill & glowing brine viewport
    const hx = f * 4;
    const hy = -44 + breath;
    g.fillStyle = '#060c12';
    g.beginPath();
    g.arc(hx, hy, 12.2, 0, Math.PI * 2);
    g.fill();
    if (fastAddGrad) {
      g.fillStyle = '#b5884a';
    } else {
      const helmG = g.createRadialGradient(hx - 3, hy - 4, 2, hx, hy, 11);
      helmG.addColorStop(0, '#f5d07a');
      helmG.addColorStop(0.55, '#a87d47');
      helmG.addColorStop(1, '#473116');
      g.fillStyle = helmG;
    }
    g.beginPath();
    g.arc(hx, hy, 10.4, 0, Math.PI * 2);
    g.fill();
    // Porthole faceplate + glowing visor
    g.fillStyle = '#060c12';
    g.beginPath();
    g.arc(hx + f * 2.5, hy, 6.0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = wind ? '#fef08a' : '#38bdf8';
    g.beginPath();
    g.arc(hx + f * 2.5, hy, 4.4, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#473116';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(hx + f * 2.5 - 4.5, hy);
    g.lineTo(hx + f * 2.5 + 4.5, hy);
    g.moveTo(hx + f * 2.5, hy - 4.5);
    g.lineTo(hx + f * 2.5, hy + 4.5);
    g.stroke();

    // Articulated Right Arm + Colossal Curved Fluke Anchor (raised high overhead on windup!)
    g.save();
    g.translate(f * 15, -30 + breath + (wind ? -13 : 0));
    g.rotate(f * (wind ? -1.35 : 0.42));
    // Anchor iron shank & crossbar
    g.strokeStyle = '#060c12';
    g.lineWidth = 6.6;
    g.beginPath();
    g.moveTo(0, -22);
    g.lineTo(0, 22);
    g.moveTo(-8, -14);
    g.lineTo(8, -14);
    g.stroke();
    g.strokeStyle = wind ? '#fde047' : '#94a3b8';
    g.lineWidth = 3.4;
    g.stroke();
    // Sculpted double anchor flukes with razor tips
    g.strokeStyle = '#060c12';
    g.lineWidth = 6.4;
    g.beginPath();
    g.arc(0, 14, 12.5, 0.12 * Math.PI, 0.88 * Math.PI);
    g.stroke();
    g.strokeStyle = wind ? '#ffffff' : '#cbd5e1';
    g.lineWidth = 3.4;
    g.stroke();
    g.restore();
  } else if (kind === 'looking_glass_husk') {
    // =========================================================================
    // 2. LOOKING-GLASS HUSK — ANGULAR MIRROR-GLASS CATHEDRAL WRAITH
    //    Pleated obsidian-plum vestments, floating prism pauldrons, split-face
    //    mirror head that fractures wide on lunge/gaze, & curved glass scimitar
    // =========================================================================
    const frozen = Boolean(e.gazeFrozen);
    const hover = Math.sin(t * 3.8 + x * 0.05) * 4.0;
    const split = wind ? 4.8 : frozen ? 0 : 1.0;

    // Jagged pleated cloak with hanging shard-tails
    g.fillStyle = '#070512';
    g.beginPath();
    g.moveTo(-14, -40 + hover);
    g.lineTo(14, -40 + hover);
    g.lineTo(19, -5 + hover * 0.5);
    g.lineTo(8, -14 + hover * 0.5);
    g.lineTo(0, -3 + hover * 0.5);
    g.lineTo(-8, -14 + hover * 0.5);
    g.lineTo(-19, -5 + hover * 0.5);
    g.closePath();
    g.fill();
    if (fastAddGrad) {
      g.fillStyle = frozen ? '#28364a' : '#351054';
    } else {
      const cloakG = g.createLinearGradient(-15, -40 + hover, 15, -4);
      cloakG.addColorStop(0, frozen ? '#475569' : '#581c87');
      cloakG.addColorStop(0.55, frozen ? '#1e293b' : '#260a3d');
      cloakG.addColorStop(1, '#090412');
      g.fillStyle = cloakG;
    }
    g.beginPath();
    g.moveTo(-12, -39 + hover);
    g.lineTo(12, -39 + hover);
    g.lineTo(16.5, -7 + hover * 0.5);
    g.lineTo(7, -14 + hover * 0.5);
    g.lineTo(0, -5 + hover * 0.5);
    g.lineTo(-7, -14 + hover * 0.5);
    g.lineTo(-16.5, -7 + hover * 0.5);
    g.closePath();
    g.fill();
    g.strokeStyle = frozen ? '#94a3b8' : '#e879f9';
    g.lineWidth = 1.5;
    g.stroke();

    // Floating crystalline prism shoulder-pauldrons
    for (const side of [-1, 1]) {
      const px = side * (16 + split * 0.6);
      const py = -38 + hover + Math.sin(t * 4.5 + side) * 2;
      g.fillStyle = frozen ? '#cbd5e1' : '#f5d0fe';
      g.strokeStyle = '#070512';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(px, py - 9);
      g.lineTo(px + side * 6, py);
      g.lineTo(px, py + 8);
      g.lineTo(px - side * 4, py);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // Split-Face Faceted Mirror-Glass Head (two halves literally separate on windup exposing blinding eye!)
    for (const side of [-1, 1]) {
      const sx = side * split;
      if (fastAddGrad) {
        g.fillStyle = frozen ? '#cbd5e1' : '#e879f9';
      } else {
        const shardG = g.createLinearGradient(sx - 9, -62 + hover, sx + 9, -28 + hover);
        shardG.addColorStop(0, '#ffffff');
        shardG.addColorStop(0.45, frozen ? '#cbd5e1' : '#f0abfc');
        shardG.addColorStop(1, frozen ? '#475569' : '#7e22ce');
        g.fillStyle = shardG;
      }
      g.strokeStyle = '#070512';
      g.lineWidth = 2.0;
      g.beginPath();
      g.moveTo(sx, -62 + hover);
      g.lineTo(sx + side * 11, -45 + hover);
      g.lineTo(sx, -28 + hover);
      g.lineTo(sx + side * 2, -45 + hover);
      g.closePath();
      g.fill();
      g.stroke();
    }
    // Blazing gaze iris inside the split mirror face
    g.fillStyle = wind ? '#fde047' : frozen ? '#38bdf8' : '#ffffff';
    g.beginPath();
    g.arc(0, -45 + hover, wind ? 4.6 : 3.2, 0, Math.PI * 2);
    g.fill();

    // Floating Razor-Curved Glass Scimitar (swept far back & blazing on windup!)
    g.save();
    g.translate(f * 18, -32 + hover + (wind ? -8 : 0));
    g.rotate(f * (wind ? -1.05 : 0.22));
    g.fillStyle = wind ? '#fef08a' : '#e0f2fe';
    g.strokeStyle = '#070512';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(0, 12);
    g.quadraticCurveTo(f * 10, -8, f * 4, -30);
    g.quadraticCurveTo(-f * 3, -10, -f * 2, 12);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  } else if (kind === 'brine_cantor') {
    // =========================================================================
    // 3. BRINE CANTOR — DROWNED CHOIR HIERARCH WITH TWIN-PEAKED MITER,
    //    WATER-RUNE HALO, FORKED AQUEDUCT TUNING-STAFF & SWINGING CENSER
    // =========================================================================
    const hover = Math.sin(t * 2.9 + x * 0.04) * 2.8;

    // Rotating brine-choir halo ring behind miter (flares gold when casting!)
    g.strokeStyle = wind ? '#fde047' : '#7fe0ff';
    g.lineWidth = wind ? 2.6 : 1.8;
    g.beginPath();
    g.arc(0, -52 + hover, wind ? 16 : 12.5, 0, Math.PI * 2);
    g.stroke();
    if (wind) {
      g.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(0, -52 + hover, 22 + Math.sin(t * 16) * 2, 0, Math.PI * 2);
      g.stroke();
    }

    // Layered wet teal-navy choir vestments + scalloped shoulder capelet
    g.fillStyle = '#061017';
    g.beginPath();
    g.moveTo(-16, -2);
    g.lineTo(-11, -41 + hover);
    g.lineTo(11, -41 + hover);
    g.lineTo(16, -2);
    g.closePath();
    g.fill();
    if (fastAddGrad) {
      g.fillStyle = '#183c50';
    } else {
      const vestG = g.createLinearGradient(-14, -40 + hover, 14, -2);
      vestG.addColorStop(0, '#275d78');
      vestG.addColorStop(0.55, '#133040');
      vestG.addColorStop(1, '#081720');
      g.fillStyle = vestG;
    }
    g.beginPath();
    g.moveTo(-14, -3);
    g.lineTo(-9.5, -40 + hover);
    g.lineTo(9.5, -40 + hover);
    g.lineTo(14, -3);
    g.closePath();
    g.fill();
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 1.4;
    g.stroke();

    // Embroidered gilded choir stole & bronze collar mantle
    g.fillStyle = '#d4a359';
    g.fillRect(-3.2, -39 + hover, 6.4, 30);
    g.fillStyle = '#0e2633';
    g.strokeStyle = '#e5b869';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-13, -38 + hover);
    g.lineTo(13, -38 + hover);
    g.lineTo(9, -28 + hover);
    g.lineTo(0, -24 + hover);
    g.lineTo(-9, -28 + hover);
    g.closePath();
    g.fill();
    g.stroke();

    // Tall Twin-Peaked Cathedral Miter Hood & Glowing Choir Eyes
    g.fillStyle = '#061017';
    g.beginPath();
    g.moveTo(-10, -40 + hover);
    g.lineTo(-6, -62 + hover);
    g.lineTo(0, -52 + hover);
    g.lineTo(6, -62 + hover);
    g.lineTo(10, -40 + hover);
    g.closePath();
    g.fill();
    g.fillStyle = '#245873';
    g.beginPath();
    g.moveTo(-8.2, -41 + hover);
    g.lineTo(-5, -59 + hover);
    g.lineTo(0, -50 + hover);
    g.lineTo(5, -59 + hover);
    g.lineTo(8.2, -41 + hover);
    g.closePath();
    g.fill();
    g.strokeStyle = '#e5b869';
    g.lineWidth = 1.2;
    g.stroke();
    g.fillStyle = wind ? '#fef08a' : '#7fe0ff';
    g.fillRect(-3.8, -45 + hover, 2.6, 2.2);
    g.fillRect(1.2, -45 + hover, 2.6, 2.2);

    // Left Hand: Tall Forked Aqueduct Tuning-Staff (hoisted skyward on cast/windup!)
    const stX = -f * 15;
    const stLift = wind ? -14 : 0;
    g.strokeStyle = '#061017';
    g.lineWidth = 4.6;
    g.beginPath();
    g.moveTo(stX, -2 + stLift * 0.4);
    g.lineTo(stX, -48 + hover + stLift);
    g.stroke();
    g.strokeStyle = '#c9934c';
    g.lineWidth = 2.4;
    g.stroke();
    // Tuning-fork crescent prongs
    g.strokeStyle = wind ? '#fef08a' : '#7fe0ff';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(stX - 5, -59 + hover + stLift);
    g.lineTo(stX - 5, -48 + hover + stLift);
    g.lineTo(stX + 5, -48 + hover + stLift);
    g.lineTo(stX + 5, -59 + hover + stLift);
    g.stroke();

    // Right Hand: Swinging Bronze Incense Censer on Chain
    const cenX = f * 17 + Math.sin(t * 5.2) * 5;
    const cenY = -20 + hover + (wind ? -13 : 0);
    g.strokeStyle = '#d4a359';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(f * 10, -35 + hover);
    g.lineTo(cenX, cenY);
    g.stroke();
    g.fillStyle = '#061017';
    g.beginPath();
    g.arc(cenX, cenY, 6.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = wind ? '#fde047' : '#7fe0ff';
    g.beginPath();
    g.arc(cenX, cenY, 4.4, 0, Math.PI * 2);
    g.fill();
  } else if (kind === 'echo_bell_drone') {
    // =========================================================================
    // 4. ECHO BELL-DRONE — ORNATE LEVITATING BRONZE CATHEDRAL BELL AUTOMATON
    //    Suspension yoke, relief bands, twin hinged tuning-fork wings, & clapper
    // =========================================================================
    const hover = Math.sin(t * 4.6 + x * 0.08) * 5.5;
    const tilt = wind ? Math.sin(t * 24) * 0.28 : Math.sin(t * 2.8) * 0.08;
    const cy = -36 + hover;

    g.save();
    g.translate(0, cy);
    g.rotate(tilt);

    if (wind) {
      for (let sr = 0; sr < 2; sr++) {
        const rr = 19 + sr * 8 + Math.sin(t * 18 + sr) * 3;
        g.strokeStyle = sr === 0 ? '#fde047' : 'rgba(127, 224, 255, 0.72)';
        g.lineWidth = 2.2 - sr * 0.6;
        g.beginPath();
        g.arc(0, 4, rr, 0, Math.PI * 2);
        g.stroke();
      }
    }

    // Twin Hinged Silver Tuning-Fork Wing Pylons
    for (const side of [-1, 1]) {
      const wSpread = wind ? 4 : 0;
      g.strokeStyle = '#060c12';
      g.lineWidth = 4.2;
      g.beginPath();
      g.moveTo(side * 12, -6);
      g.lineTo(side * (21 + wSpread), -10);
      g.lineTo(side * (21 + wSpread), 10);
      g.stroke();
      g.strokeStyle = '#cbd5e1';
      g.lineWidth = 2.0;
      g.stroke();
      g.strokeStyle = wind ? '#fde047' : '#7fe0ff';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(side * (25 + wSpread), -14);
      g.lineTo(side * (25 + wSpread), 8);
      g.stroke();
    }

    // Top iron suspension crown yoke
    g.fillStyle = '#060c12';
    g.fillRect(-10, -25, 20, 7);
    g.fillStyle = '#c9934c';
    g.fillRect(-8.5, -23.5, 17, 4.5);

    // Sculpted Flared Cathedral Bronze Bell Body with engraved sound-bands
    g.fillStyle = '#060c12';
    g.beginPath();
    g.moveTo(-18, 15);
    g.quadraticCurveTo(-15, -18, 0, -21);
    g.quadraticCurveTo(15, -18, 18, 15);
    g.closePath();
    g.fill();
    if (fastAddGrad) {
      g.fillStyle = '#a87838';
    } else {
      const bellG = g.createLinearGradient(-16, -19, 16, 14);
      bellG.addColorStop(0, '#f5d07a');
      bellG.addColorStop(0.45, '#9c6e32');
      bellG.addColorStop(1, '#3b250e');
      g.fillStyle = bellG;
    }
    g.beginPath();
    g.moveTo(-16, 13);
    g.quadraticCurveTo(-13, -16, 0, -19);
    g.quadraticCurveTo(13, -16, 16, 13);
    g.closePath();
    g.fill();
    g.strokeStyle = '#fef08a';
    g.lineWidth = 1.5;
    g.stroke();
    // Relief ring + glowing acoustic eye slit
    g.strokeStyle = '#3b250e';
    g.lineWidth = 2.0;
    g.beginPath();
    g.moveTo(-13, 6);
    g.lineTo(13, 6);
    g.stroke();
    g.fillStyle = wind ? '#ffffff' : '#7fe0ff';
    g.fillRect(-5.5, -4, 11, 3.2);

    // Swinging Glowing Sonic Clapper Orb beneath the bell rim
    const clapX = Math.sin(t * (wind ? 18 : 7.5)) * (wind ? 8 : 4);
    g.strokeStyle = '#cbd5e1';
    g.lineWidth = 2.0;
    g.beginPath();
    g.moveTo(0, 10);
    g.lineTo(clapX, 18);
    g.stroke();
    g.fillStyle = wind ? '#fef08a' : '#7fe0ff';
    g.beginPath();
    g.arc(clapX, 19, 5.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
  } else if (kind === 'salt_veined_sentinel') {
    // =========================================================================
    // 5. SALT-VEINED SENTINEL — TOWERING BASALT CATHEDRAL PALADIN
    //    Salt-crystal crest helm, glowing white-cyan salt veins, Gothic brass-rim
    //    tower shield braced forward, AND sculpted poleaxe halberd thrust!
    // =========================================================================
    // Heavy articulated basalt greaves
    for (const side of [-1, 1]) {
      const lx = side * 8.5;
      const lift = side < 0 ? Math.max(0, stride * 0.7) : Math.max(0, -stride * 0.7);
      g.fillStyle = '#060c12';
      g.fillRect(lx - 5.5, -17 - lift, 11, 17);
      g.fillStyle = '#253c4a';
      g.fillRect(lx - 4, -15.5 - lift, 8, 14);
      g.fillStyle = '#e5b869';
      g.fillRect(lx - 4.5, -9 - lift, 9, 2.4);
    }

    // Rear Poleaxe Halberd (cocked far forward/upward & blazing on windup!)
    g.save();
    g.translate(-f * 13, -30 + breath + (wind ? -10 : 0));
    g.rotate(f * (wind ? 0.65 : -0.26));
    g.strokeStyle = '#060c12';
    g.lineWidth = 5.2;
    g.beginPath();
    g.moveTo(0, 26);
    g.lineTo(0, -34);
    g.stroke();
    g.strokeStyle = '#8b6538';
    g.lineWidth = 2.8;
    g.stroke();
    // Halberd axe-blade & spear tip
    g.fillStyle = wind ? '#fef08a' : '#cbd5e1';
    g.strokeStyle = '#060c12';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(0, -44);
    g.lineTo(f * 4, -32);
    g.lineTo(f * 15, -24);
    g.lineTo(f * 11, -12);
    g.lineTo(0, -18);
    g.lineTo(-f * 7, -25);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();

    // Broad Faceted Basalt Cuirass + Shoulder Pauldrons with glowing salt-crystal veins!
    g.fillStyle = '#060c12';
    g.beginPath();
    g.moveTo(-17, -44 + breath);
    g.lineTo(17, -44 + breath);
    g.lineTo(13, -15 + breath);
    g.lineTo(-13, -15 + breath);
    g.closePath();
    g.fill();
    if (fastAddGrad) {
      g.fillStyle = '#2d4b5c';
    } else {
      const armorG = g.createLinearGradient(-15, -43 + breath, 15, -15 + breath);
      armorG.addColorStop(0, '#4f7a91');
      armorG.addColorStop(0.5, '#27404f');
      armorG.addColorStop(1, '#101d26');
      g.fillStyle = armorG;
    }
    g.beginPath();
    g.moveTo(-15, -42.5 + breath);
    g.lineTo(15, -42.5 + breath);
    g.lineTo(11.5, -16.5 + breath);
    g.lineTo(-11.5, -16.5 + breath);
    g.closePath();
    g.fill();
    // Branching incandescent white-cyan crystalline salt veins across breastplate
    g.strokeStyle = '#e0f2fe';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-11, -39 + breath);
    g.lineTo(-2, -28 + breath);
    g.lineTo(9, -34 + breath);
    g.moveTo(-2, -28 + breath);
    g.lineTo(3, -19 + breath);
    g.stroke();

    // Tall Crested Barbute Helm with Jagged Salt-Crystal Crown
    g.fillStyle = '#060c12';
    g.fillRect(-9.5, -58 + breath, 19, 16);
    g.fillStyle = '#3f6278';
    g.fillRect(-8, -56.5 + breath, 16, 13.5);
    // Jagged crystal salt shards erupting from helm crest
    g.fillStyle = '#e0f2fe';
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 1.0;
    g.beginPath();
    g.moveTo(-6, -56 + breath);
    g.lineTo(-8, -66 + breath);
    g.lineTo(-2, -57 + breath);
    g.lineTo(1, -69 + breath);
    g.lineTo(5, -57 + breath);
    g.lineTo(9, -64 + breath);
    g.lineTo(7, -56 + breath);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = wind ? '#fde047' : '#67e8f9';
    g.fillRect(-5.5, -51 + breath, 11, 3.2);

    // Monumental Gothic Brass-Rimmed Tower Shield braced forward
    const shX = f * (wind ? 17 : 13);
    if (fastAddGrad) {
      g.fillStyle = '#213b4b';
    } else {
      const shieldG = g.createLinearGradient(shX - 6, -45 + breath, shX + 10, -4 + breath);
      shieldG.addColorStop(0, '#3a627a');
      shieldG.addColorStop(0.55, '#1d3442');
      shieldG.addColorStop(1, '#0b1720');
      g.fillStyle = shieldG;
    }
    g.strokeStyle = '#060c12';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(shX - f * 3, -46 + breath);
    g.lineTo(shX + f * 10, -41 + breath);
    g.lineTo(shX + f * 9, -10 + breath);
    g.lineTo(shX + f * 1, -2 + breath);
    g.lineTo(shX - f * 4, -10 + breath);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = '#e5b869';
    g.lineWidth = 1.8;
    g.stroke();
    // Shield cross emblem
    g.strokeStyle = '#bae6fd';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(shX + f * 3, -38 + breath);
    g.lineTo(shX + f * 3, -12 + breath);
    g.moveTo(shX - f * 1, -28 + breath);
    g.lineTo(shX + f * 7, -28 + breath);
    g.stroke();
  } else {
    // =========================================================================
    // 6. RIPTIDE LARVA — SEGMENTED BIOLUMINESCENT ABYSSAL BRINE-CRAWLER
    //    4 overlapping armored plates, barbed skitter legs, dorsal fin-spines,
    //    and articulated glowing snapping mandibles!
    // =========================================================================
    const coil = wind ? -4 : 0;
    for (let seg = 3; seg >= 0; seg--) {
      const sx = -f * seg * 6.5;
      const sy = -9 - Math.abs(Math.sin(t * 10 - seg * 1.1)) * 3.5 + (seg === 0 ? coil : 0);
      const rx = 10.5 - seg * 1.5;
      const ry = 8.2 - seg * 1.2;
      // Skittering chitinous legs beneath each segment
      g.strokeStyle = '#061018';
      g.lineWidth = 2.4;
      const legKick = Math.sin(t * 16 + seg * 2.1) * 2.5;
      g.beginPath();
      g.moveTo(sx, sy + 2);
      g.lineTo(sx - 5, 0 + legKick);
      g.moveTo(sx, sy + 2);
      g.lineTo(sx + 5, 0 - legKick);
      g.stroke();

      // Translucent dorsal bioluminescent fin-spine
      g.fillStyle = wind ? '#fde047' : 'rgba(103, 232, 249, 0.85)';
      g.beginPath();
      g.moveTo(sx - 2, sy - ry + 1);
      g.lineTo(sx - f * 4, sy - ry - 6.5);
      g.lineTo(sx + 3, sy - ry + 2);
      g.closePath();
      g.fill();

      // Overlapping dark slate-teal carapace segment
      g.fillStyle = '#061018';
      g.beginPath();
      g.ellipse(sx, sy, rx + 1.8, ry + 1.6, 0, 0, Math.PI * 2);
      g.fill();
      if (fastAddGrad || seg > 0) {
        g.fillStyle = seg === 0 ? '#1d7a9c' : '#0f4459';
      } else {
        const segG = g.createRadialGradient(sx - 2, sy - 3, 1, sx, sy, rx);
        segG.addColorStop(0, '#38bdf8');
        segG.addColorStop(0.65, '#0c3547');
        segG.addColorStop(1, '#061824');
        g.fillStyle = segG;
      }
      g.beginPath();
      g.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 1.2;
      g.stroke();
    }
    // Articulated glowing pincer mandibles + bioluminescent eye cluster
    const mOpen = wind ? 6.5 : 2.5 + Math.sin(t * 12) * 1.5;
    g.strokeStyle = '#061018';
    g.lineWidth = 3.8;
    g.beginPath();
    g.moveTo(f * 8, -11 + coil);
    g.quadraticCurveTo(f * 16, -13 - mOpen + coil, f * 18, -8 - mOpen * 0.4 + coil);
    g.moveTo(f * 8, -7 + coil);
    g.quadraticCurveTo(f * 16, -5 + mOpen + coil, f * 18, -9 + mOpen * 0.4 + coil);
    g.stroke();
    g.strokeStyle = wind ? '#fef08a' : '#a5f3fc';
    g.lineWidth = 2.0;
    g.stroke();
    g.fillStyle = wind ? '#ffffff' : '#fde047';
    g.beginPath();
    g.arc(f * 6.5, -12 + coil, 2.4, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

/* ============================================================================
   SEAMLESS IN-ENGINE BOSS ENTRANCE CINEMATIC OVERLAY (STAGES II, IV, VI)
   Transparent letterbox frame, atmospheric edge spotlight vignette, chromatic
   impact flash, peripheral kinetic streaks synced to each boss's in-world
   Power Flex apex, and sculpted cathedral serif Boss Crest + Whisper Epigraph.
   Zero opaque cutaways — the live panned isometric boss stays center stage!
   ============================================================================ */

export function drawCisternFirstPersonBossCutscene(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  bossKind: 'warden' | 'twins' | 'heart',
  progress01: number,
  t: number,
  whisperLine?: string,
  canSkip?: boolean
) {
  const p = Math.max(0, Math.min(1, progress01));
  const easeOut = (u: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
  const fadeIn = Math.min(1, p / 0.12);
  const fadeOut = p > 0.88 ? Math.max(0, (1 - p) / 0.12) : 1;
  const masterAlpha = fadeIn * fadeOut;
  if (masterAlpha <= 0.01) return;

  // Impact flash windows synced strictly to the in-world boss Power Flex apexes!
  let flashStrength = 0;
  let apexProg = 0;
  if (bossKind === 'warden') {
    // Thalassar rises -> snaps chain (0.34) -> hoists & SLAMS anchor into floor (0.75)
    if (p >= 0.74 && p <= 0.96) {
      flashStrength = Math.max(0, 1 - (p - 0.74) / 0.14);
      apexProg = (p - 0.74) / 0.22;
    }
  } else if (bossKind === 'twins') {
    // Glass fracture (0.30) + Cross-Blades prism star clash (0.62)
    if (p >= 0.28 && p <= 0.44) {
      flashStrength = Math.max(0, 1 - (p - 0.28) / 0.12) * 0.65;
    } else if (p >= 0.60 && p <= 0.88) {
      flashStrength = Math.max(0, 1 - (p - 0.60) / 0.14);
      apexProg = (p - 0.60) / 0.28;
    }
  } else {
    // Chains snap (0.36) -> double lub-DUB concentric shockwaves (0.56 & 0.68)
    if (p >= 0.55 && p < 0.67) {
      flashStrength = Math.max(0, 1 - (p - 0.55) / 0.10) * 0.6;
    } else if (p >= 0.67 && p <= 0.94) {
      flashStrength = Math.max(0, 1 - (p - 0.67) / 0.14);
      apexProg = (p - 0.67) / 0.27;
    }
  }

  const cx = W * 0.5;
  const cy = H * 0.5;

  g.save();
  g.globalAlpha = masterAlpha;

  // 1. Subtle Atmospheric Edge-Spotlight Vignette (transparent center so real arena shines!)
  const vig = g.createRadialGradient(cx, cy, H * 0.24, cx, cy, W * 0.70);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.65, bossKind === 'twins' ? 'rgba(24, 6, 40, 0.22)' : bossKind === 'heart' ? 'rgba(28, 16, 6, 0.20)' : 'rgba(4, 16, 28, 0.24)');
  vig.addColorStop(1, 'rgba(2, 5, 11, 0.76)');
  g.fillStyle = vig;
  g.fillRect(0, 0, W, H);

  // 2. Peripheral Kinetic Frame Streaks synced to Power Flex Apex (never obscures center boss!)
  if (apexProg > 0.01 && apexProg < 1) {
    if (bossKind === 'warden') {
      // Pressurized steam puffs sweeping out past left/right edges on anchor smash
      for (let si = 0; si < 8; si++) {
        const dir = si % 2 === 0 ? -1 : 1;
        const sx = cx + dir * (W * 0.26 + apexProg * W * 0.34);
        const sy = H * 0.66 - apexProg * H * 0.24 + (si % 3 - 1) * 22;
        const r = 18 + apexProg * 36;
        const sg = g.createRadialGradient(sx, sy, 2, sx, sy, r);
        sg.addColorStop(0, `rgba(224, 242, 254, ${((1 - apexProg) * 0.36).toFixed(3)})`);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = sg;
        g.beginPath();
        g.arc(sx, sy, r, 0, Math.PI * 2);
        g.fill();
      }
    } else if (bossKind === 'twins') {
      // Peripheral tumbling glass glints past lens edge
      for (let sh = 0; sh < 12; sh++) {
        const ang = (sh / 12) * Math.PI * 2;
        const dist = W * 0.22 + apexProg * W * 0.38;
        const sx = cx + Math.cos(ang) * dist;
        const sy = cy + Math.sin(ang) * dist * 0.68;
        const sz = 4 + (sh % 3) * 2.5;
        g.save();
        g.translate(sx, sy);
        g.rotate(sh * 1.3 + apexProg * 6.5);
        g.globalAlpha = masterAlpha * (1 - apexProg) * 0.8;
        g.fillStyle = sh % 2 === 0 ? '#e0f2fe' : '#f5d0fe';
        g.beginPath();
        g.moveTo(0, -sz);
        g.lineTo(sz * 0.6, 0);
        g.lineTo(0, sz * 0.8);
        g.lineTo(-sz * 0.5, 0);
        g.closePath();
        g.fill();
        g.restore();
      }
    } else {
      // Golden ash embers drifting outward at perimeter on Heartbeat shockwave
      for (let ai = 0; ai < 14; ai++) {
        const aa = (ai / 14) * Math.PI * 2 + t * 0.3;
        const dist = W * 0.22 + apexProg * W * 0.38;
        g.fillStyle = ai % 2 === 0
          ? `rgba(254, 240, 138, ${((1 - apexProg) * 0.85).toFixed(3)})`
          : `rgba(245, 158, 11, ${((1 - apexProg) * 0.80).toFixed(3)})`;
        g.beginPath();
        g.arc(cx + Math.cos(aa) * dist, cy + Math.sin(aa) * dist * 0.68, 1.8 + apexProg * 2.2, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // 3. Peak Action Subtle Chromatic Impact Flash
  if (flashStrength > 0.04) {
    g.fillStyle =
      bossKind === 'twins'
        ? `rgba(245, 208, 254, ${(flashStrength * 0.26).toFixed(3)})`
        : bossKind === 'heart'
          ? `rgba(254, 249, 195, ${(flashStrength * 0.30).toFixed(3)})`
          : `rgba(224, 242, 254, ${(flashStrength * 0.26).toFixed(3)})`;
    g.fillRect(0, 0, W, H);
  }

  // 4. Sliding Obsidian Letterbox Bars + Gilded Trim + Sculpted Display Serif Boss Nameplate
  const barSlide = p < 0.16 ? easeOut(p / 0.16) : p > 0.84 ? easeOut((1 - p) / 0.16) : 1;
  const maxBarH = Math.round(H * 0.13);
  const barH = Math.max(1, Math.round(maxBarH * barSlide));
  g.fillStyle = 'rgba(2, 5, 11, 0.96)';
  g.fillRect(0, 0, W, barH);
  g.fillRect(0, H - barH, W, barH);

  const accentCol = bossKind === 'twins' ? '#e879f9' : bossKind === 'heart' ? '#fde047' : '#d4a84f';
  g.fillStyle = accentCol;
  g.globalAlpha = masterAlpha * 0.72 * barSlide;
  g.fillRect(0, barH - 1, W, 1);
  g.fillRect(0, H - barH, W, 1);

  const titleAlpha = easeOut(Math.max(0, (p - 0.14) / 0.22)) * (p > 0.84 ? (1 - p) / 0.16 : 1);
  if (titleAlpha > 0.02) {
    g.globalAlpha = titleAlpha;
    g.textAlign = 'center';
    const mainTitle =
      bossKind === 'warden'
        ? 'T H A L A S S A R ,   T H E   G A T E   W A R D E N'
        : bossKind === 'twins'
          ? 'V E S P E R A   &   N Y X ,   T H E   F R A C T U R E D   C H O I R'
          : 'T H E   H E A R T   O F   T H E   C I S T E R N';
    const subTitle =
      whisperLine ||
      (bossKind === 'warden'
        ? '"The sluice remembers every hand that tried to turn it."'
        : bossKind === 'twins'
          ? '"Look twice. Only one of us is standing in the room."'
          : '"Seven hundred years below high tide, it still keeps time."');

    const midX = Math.round(W * 0.5);
    const divY = Math.round(H - barH + 5);
    g.fillStyle = accentCol;
    g.fillRect(midX - 72, divY, 144, 1);
    g.beginPath();
    g.moveTo(midX, divY - 3);
    g.lineTo(midX + 4, divY + 0.5);
    g.lineTo(midX, divY + 4);
    g.lineTo(midX - 4, divY + 0.5);
    g.closePath();
    g.fill();

    g.font = 'bold 11px Georgia, "Times New Roman", serif';
    g.fillStyle = '#02050b';
    g.fillText(mainTitle, midX + 1, Math.round(H - barH * 0.48) + 1);
    g.fillStyle = '#f8fafc';
    g.fillText(mainTitle, midX, Math.round(H - barH * 0.48));

    g.font = 'italic 8px Georgia, "Times New Roman", serif';
    g.fillStyle = accentCol;
    g.fillText(subTitle, midX, Math.round(H - barH * 0.17));
  }

  if (canSkip && barSlide > 0.4) {
    g.globalAlpha = masterAlpha * 0.68 * barSlide;
    g.font = '6px Georgia, "Times New Roman", serif';
    g.textAlign = 'right';
    g.fillStyle = '#94a3b8';
    g.fillText('[SPACE / DODGE TO SKIP]', W - 10, Math.round(barH * 0.62));
  }

  g.restore();
}
