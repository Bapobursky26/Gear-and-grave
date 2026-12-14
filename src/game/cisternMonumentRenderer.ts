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

  // Stepped carved basalt & oxidized brass altar basin
  g.fillStyle = '#0c1c26';
  g.beginPath();
  g.ellipse(ox, oy, 19 * sc, 19 * sc * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = isSinging ? '#7fe0ff' : isSealed ? '#54d17a' : '#7a5d36';
  g.lineWidth = 1.4 * sc;
  g.stroke();

  g.fillStyle = '#183242';
  g.fillRect(ox - 12 * sc, oy - 13 * sc, 24 * sc, 13 * sc);
  g.fillStyle = '#2d5368';
  g.fillRect(ox - 11 * sc, oy - 13 * sc, 6 * sc, 13 * sc);

  // Brass chalice lip holding liquid light
  g.fillStyle = isSinging || isSealed ? '#d9a44b' : '#5e4c34';
  g.beginPath();
  g.moveTo(ox - 16 * sc, oy - 18 * sc);
  g.lineTo(ox + 16 * sc, oy - 18 * sc);
  g.lineTo(ox + 11 * sc, oy - 11 * sc);
  g.lineTo(ox - 11 * sc, oy - 11 * sc);
  g.closePath();
  g.fill();

  g.fillStyle = isSinging ? '#bae6fd' : isSealed ? '#86efac' : isHostile ? '#fda4af' : '#132a38';
  g.beginPath();
  g.ellipse(ox, oy - 18 * sc, 13.5 * sc, 4.5 * sc, 0, 0, Math.PI * 2);
  g.fill();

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

  // Outer engraved brass astrolabe ring (tilted ellipse)
  g.save();
  g.translate(cx, cy);
  g.rotate(t * spinSpeed * 0.55);
  g.strokeStyle = isSinging ? '#fde68a' : isHostile ? '#fda4af' : isSealed ? '#86efac' : '#9a7b4f';
  g.lineWidth = 2.0 * sc;
  if (isLying) g.setLineDash([7, 4]);
  g.beginPath();
  g.ellipse(0, 0, rMain * 1.24, rMain * 0.58, 0.35, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);

  // Second counter-rotating silver-glass harmonic ring
  g.rotate(-t * spinSpeed * 1.15);
  g.strokeStyle = coreCol;
  g.lineWidth = 1.6 * sc;
  g.beginPath();
  g.ellipse(0, 0, rMain * 0.98, rMain * 0.48, -0.85, 0, Math.PI * 2);
  g.stroke();

  // Four orbiting geometric brass-glass diamond shards
  const shardCount = isSinging || isHostile ? 4 : 3;
  for (let i = 0; i < shardCount; i++) {
    const ang = t * spinSpeed * 1.1 + (i * Math.PI * 2) / shardCount;
    const sx = Math.cos(ang) * rMain * 1.2;
    const sy = Math.sin(ang) * rMain * 0.58;
    g.fillStyle = i % 2 === 0 ? accentCol : coreCol;
    g.beginPath();
    g.moveTo(sx, sy - 4.4 * sc);
    g.lineTo(sx + 2.9 * sc, sy);
    g.lineTo(sx, sy + 4.4 * sc);
    g.lineTo(sx - 2.9 * sc, sy);
    g.closePath();
    g.fill();
  }
  g.restore();

  // Central Faceted Octahedral Oracle Crystal
  const crW = (isSinging ? 12.2 : 9.2) * sc;
  const crH = (isSinging ? 18.5 : 14.5) * sc;
  g.fillStyle = isSinging ? '#e0f2fe' : isSealed ? '#bbf7d0' : isHostile ? '#fecdd3' : '#1b3544';
  g.beginPath();
  g.moveTo(cx, cy - crH);
  g.lineTo(cx + crW, cy);
  g.lineTo(cx, cy + crH);
  g.lineTo(cx - crW, cy);
  g.closePath();
  g.fill();
  g.strokeStyle = isSinging ? '#ffffff' : coreCol;
  g.lineWidth = 1.5 * sc;
  g.stroke();

  // Specular left-facet highlight + dark right-facet contrast (3-material read!)
  g.fillStyle = 'rgba(255,255,255,0.48)';
  g.beginPath();
  g.moveTo(cx, cy - crH);
  g.lineTo(cx - crW * 0.72, cy);
  g.lineTo(cx, cy + crH * 0.35);
  g.closePath();
  g.fill();

  g.fillStyle = 'rgba(6,14,24,0.38)';
  g.beginPath();
  g.moveTo(cx, cy - crH);
  g.lineTo(cx + crW * 0.78, cy);
  g.lineTo(cx, cy + crH);
  g.closePath();
  g.fill();

  // Hot luminous heart dot (subtle sleeping ember when dormant so it feels alive!)
  const dormantPulse = 0.45 + 0.35 * Math.sin(t * 2.1 + ox * 0.05);
  g.fillStyle = isSinging || isSealed ? '#ffffff' : coreCol;
  g.globalAlpha = state === 'dormant' ? dormantPulse : 1;
  g.beginPath();
  g.arc(cx, cy, (isSinging ? 4.4 : 2.9) * sc, 0, Math.PI * 2);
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
  // Subtle depth parallax offset anchored to camera position
  const pxOff = (camX - ww * 0.25) * 0.08;
  const pyOff = (camY - wh * 0.25) * 0.05;

  g.save();

  // Global subterranean monument columns receding into the outer abyss (gives Vow/Pit vertical depth!)
  const abyssColXs = [140, 320, 520, 740, 960, 1180];
  abyssColXs.forEach((bx, idx) => {
    const colX = bx - pxOff * 0.6;
    const colTint =
      stg === 6
        ? 'rgba(255, 209, 102, 0.08)'
        : stg === 4
          ? idx < 3
            ? 'rgba(127, 224, 255, 0.09)'
            : 'rgba(232, 121, 249, 0.09)'
          : stg === 3
            ? 'rgba(192, 132, 252, 0.08)'
            : 'rgba(56, 189, 248, 0.08)';
    // Towering dark-slate background piers fading into abyss above & below
    const cg = g.createLinearGradient(colX, 0, colX, 210);
    cg.addColorStop(0, 'rgba(4, 10, 18, 0.85)');
    cg.addColorStop(0.55, colTint);
    cg.addColorStop(1, 'rgba(4, 10, 18, 0)');
    g.fillStyle = cg;
    g.fillRect(colX - 18, -40 - pyOff * 0.3, 36, 230);
    g.strokeStyle = colTint;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(colX - 18, -40);
    g.lineTo(colX - 18, 170);
    g.moveTo(colX + 18, -40);
    g.lineTo(colX + 18, 170);
    g.stroke();
  });

  if (stg === 1) {
    // =========================================================================
    // STAGE I — THE DROWNED GATE: COLOSSAL SLUICE FACE, RIB GATE & WATER DROPS
    // =========================================================================
    // Towering cathedral-scale basalt & iron sluice dam face filling the open northern horizon
    const damX = 240;
    const damW = 720;
    const damTop = -230;
    const damBot = 286;
    const damG = g.createLinearGradient(0, damTop, 0, damBot);
    damG.addColorStop(0, '#010408');
    damG.addColorStop(0.35, '#071520');
    damG.addColorStop(0.76, '#122b3b');
    damG.addColorStop(1, '#081822');
    g.fillStyle = damG;
    g.fillRect(damX, damTop, damW, damBot - damTop);

    // Towering recessed upper nave arch & cold vault light shaft dropping onto the central turbine
    g.fillStyle = 'rgba(2, 7, 13, 0.78)';
    g.fillRect(365, -180, 470, 456);
    const naveRay = g.createLinearGradient(600, -180, 600, 286);
    naveRay.addColorStop(0, 'rgba(125, 211, 252, 0.14)');
    naveRay.addColorStop(0.55, 'rgba(56, 189, 248, 0.07)');
    naveRay.addColorStop(1, 'rgba(56, 189, 248, 0)');
    g.fillStyle = naveRay;
    g.beginPath();
    g.moveTo(465, -180);
    g.lineTo(735, -180);
    g.lineTo(800, 286);
    g.lineTo(400, 286);
    g.closePath();
    g.fill();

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
    g.strokeStyle = isPhase2 ? 'rgba(251, 146, 60, 0.45)' : 'rgba(212, 168, 79, 0.36)';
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
  } else if (stg === 3) {
    // =========================================================================
    // STAGE III — THE WHISPERING GALLERY: INFINITE MIRROR COLONNADE & LYING REFLECTIONS
    // =========================================================================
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

    // Center aisle reflective obsidian runner showing inverted ghost pillars
    const aisleG = g.createLinearGradient(350, cy, 1010, cy);
    aisleG.addColorStop(0, 'rgba(15, 23, 42, 0.12)');
    aisleG.addColorStop(0.5, 'rgba(103, 232, 249, 0.16)');
    aisleG.addColorStop(1, 'rgba(15, 23, 42, 0.12)');
    g.fillStyle = aisleG;
    g.fillRect(350, cy - 36, 660, 72);
    g.strokeStyle = 'rgba(167, 139, 250, 0.36)';
    g.lineWidth = 1.4;
    g.strokeRect(350, cy - 36, 660, 72);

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
    // Deep still obsidian mirror lake across the entire Sanctum floor reflecting an inverted sky
    const lakeG = g.createLinearGradient(380, 264, 1000, 616);
    lakeG.addColorStop(0, 'rgba(12, 34, 52, 0.56)');
    lakeG.addColorStop(0.5, 'rgba(9, 13, 28, 0.72)');
    lakeG.addColorStop(1, 'rgba(42, 14, 52, 0.56)');
    g.fillStyle = lakeG;
    g.fillRect(380, 264, 620, 352);

    // Inverted phantom cathedral spire reflections shimmering beneath the still water (the reflection lies!)
    g.save();
    g.globalAlpha = 0.18 + 0.06 * Math.sin(t * 2.1);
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
  } else if (stg === 5) {
    // =========================================================================
    // STAGE V — THE HEART APPROACH: LONG CATHEDRAL NAVE & DISTANT HEART GLOW
    // =========================================================================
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

    // Soft drifting abyssal mist beneath the long nave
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

    // THE DISTANT HEART OF THE CISTERN — radiant horizon light streaming down the entire nave!
    const heartPulse = 0.5 + 0.5 * Math.sin(t * 1.9);
    const hx = ww - 72;
    const hy = cy;

    // Long golden-violet light beams projecting westward down the nave floor
    const rayG = g.createLinearGradient(hx, hy, 420, hy);
    rayG.addColorStop(0, `rgba(254, 240, 138, ${(0.28 + heartPulse * 0.10).toFixed(3)})`);
    rayG.addColorStop(0.45, 'rgba(245, 158, 11, 0.10)');
    rayG.addColorStop(1, 'rgba(192, 132, 252, 0)');
    g.fillStyle = rayG;
    g.beginPath();
    g.moveTo(hx, hy - 54);
    g.lineTo(420, hy - 140);
    g.lineTo(420, hy + 140);
    g.lineTo(hx, hy + 54);
    g.closePath();
    g.fill();

    const farG = g.createRadialGradient(hx, hy, 10, hx, hy, 440);
    farG.addColorStop(0, `rgba(255, 244, 186, ${(0.68 + heartPulse * 0.22).toFixed(3)})`);
    farG.addColorStop(0.24, `rgba(251, 191, 36, ${(0.34 + heartPulse * 0.14).toFixed(3)})`);
    farG.addColorStop(0.58, 'rgba(192, 132, 252, 0.12)');
    farG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = farG;
    g.beginPath();
    g.arc(hx, hy, 440, 0, Math.PI * 2);
    g.fill();

    // Towering celestial astrolabe silhouette rings slowly rotating around the distant Heart
    g.save();
    g.translate(hx, hy);
    g.strokeStyle = 'rgba(254, 240, 138, 0.45)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(0, 0, 88 + heartPulse * 10, 146 + heartPulse * 14, t * 0.12, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(216, 180, 254, 0.40)';
    g.beginPath();
    g.ellipse(0, 0, 118 - heartPulse * 8, 68 + heartPulse * 8, -t * 0.09, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = 'rgba(255, 251, 235, 0.85)';
    g.lineWidth = 2.8;
    g.beginPath();
    g.arc(0, 0, 28 + heartPulse * 5, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  } else {
    // =========================================================================
    // STAGE VI — THE HEART CATHEDRAL: 3-PHASE PHYSICAL CHAMBER TRANSFORMATION!
    // =========================================================================
    const hPhase = cr.heartPhase || 1;
    const isCalmClear = Boolean(cr.stageClear || (cr.heartSilenceT || 0) > 0);
    const pulse = isCalmClear ? 0.3 : 0.55 + 0.45 * Math.sin(t * (hPhase === 3 ? 5.2 : 3.0));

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

    // Still-water concentric calm ripples when the Heart falls silent on clear
    if (isCalmClear) {
      for (let r = 0; r < 3; r++) {
        const rp = (t * 0.35 + r * 0.33) % 1;
        g.strokeStyle = `rgba(224, 242, 254, ${((1 - rp) * 0.38).toFixed(3)})`;
        g.lineWidth = 1.6;
        g.beginPath();
        g.ellipse(cx, cy, 40 + rp * 230, (40 + rp * 230) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
  }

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
  const f = (e.vx || 0) < -2 ? -1 : 1;
  const wind = (e.wind || 0) > 0;
  const bid = String(e.reliquaryBossId || e.bossId || '');
  const hpPct = e.max > 0 ? e.hp / e.max : 1;

  g.save();

  if (bid === 'reliquary_warden') {
    // =========================================================================
    // THALASSAR, THE GATE WARDEN — 2-3x MONUMENTAL TEMPLAR FLOODGATE COLOSSUS
    // WITH TWIN HYDRO-TURBINES, YOKE CHAINS, AND VISIBLE PHASE 2 ARMOR BREAK
    // =========================================================================
    const isP2 =
      (e.phase || 1) >= 2 ||
      hpPct <= 0.6 ||
      raidState?.wardenRitual?.wardenState === 'breached' ||
      raidState?.wardenRitual?.wardenState === 'collapse' ||
      raidState?.wardenState === 'breached' ||
      raidState?.wardenState === 'collapse';
    const heave = Math.sin(t * (isP2 ? 3.2 : 1.7)) * (isP2 ? 3.8 : 2.6);
    const windRaise = wind ? -18 : 0;
    const hunch = isP2 ? 8 : 0;
    const chainBreaks = raidState?.wardenRitual?.chainBreaks ?? raidState?.wardenChainBreaks ?? 0;
    const windCol = isP2 ? '#fb923c' : '#fde047';

    // Massive grounded shadow & pressurized floor aura
    drawIsoShadow(g, x, y + 6, 74, z, 0.68);
    if (e.raidImmune) {
      g.strokeStyle = 'rgba(56, 189, 248, 0.42)';
      g.lineWidth = 3.2;
      g.setLineDash([10, 6]);
      g.lineDashOffset = -t * 36;
      g.beginPath();
      g.ellipse(x, y + 2, 76, 76 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }

    // 1. Massive Floodgate Iron Yoke + 4 Anchored Chains & Twin Spinning Shoulder Hydro-Turbines
    g.save();
    for (let ci = -1; ci <= 1; ci++) {
      const broken = isP2 || (ci === -1 && chainBreaks >= 1) || (ci === 1 && chainBreaks >= 2) || (ci === 0 && chainBreaks >= 3);
      const ax = x + ci * 68;
      const ay = dy - 108 + heave + hunch;
      const gx = x + ci * 102;
      const gy = y + 12;
      g.strokeStyle = broken ? '#fb923c' : '#7c5d3b';
      g.lineWidth = 4.6;
      g.beginPath();
      g.moveTo(ax, ay);
      if (broken) {
        const whip = Math.sin(t * 7.5 + ci * 1.4) * 14;
        g.quadraticCurveTo(ax + ci * 20, ay + 36, ax + ci * 28 + whip, ay + 74);
      } else {
        g.quadraticCurveTo(ax + ci * 18, (ay + gy) * 0.5 + 12, gx, gy);
      }
      g.stroke();
    }

    // Towering Rear Iron Sluice-Gate Yoke Arch
    g.fillStyle = '#18252f';
    g.fillRect(x - 78, dy - 116 + heave + hunch, 156, 20);
    g.strokeStyle = isP2 ? '#fb923c' : '#c9934c';
    g.lineWidth = 2.6;
    g.strokeRect(x - 78, dy - 116 + heave + hunch, 156, 20);
    for (let sx = -68; sx <= 68; sx += 22) {
      g.fillStyle = isP2 && Math.abs(sx) > 30 ? '#fb923c' : '#d4a359';
      g.fillRect(x + sx - 4, dy - 126 + heave + hunch, 8, 12);
    }

    // Twin Spinning Shoulder Hydro-Turbines fused to Yoke (glow hot orange when fractured in P2!)
    [-64, 64].forEach((txOff, tIdx) => {
      const tx = x + txOff;
      const ty = dy - 98 + heave + hunch;
      const tRot = t * (isP2 ? 5.8 : 2.6) * (tIdx === 0 ? 1 : -1);
      g.fillStyle = '#12202a';
      g.beginPath();
      g.arc(tx, ty, 22, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = isP2 ? '#fb923c' : '#5e8299';
      g.lineWidth = 3.2;
      g.stroke();
      g.strokeStyle = isP2 ? '#fde047' : '#7fe0ff';
      g.lineWidth = 2.4;
      for (let bi = 0; bi < 6; bi++) {
        const ba = tRot + (bi * Math.PI) / 3;
        g.beginPath();
        g.moveTo(tx + Math.cos(ba) * 5, ty + Math.sin(ba) * 5);
        g.lineTo(tx + Math.cos(ba) * 19, ty + Math.sin(ba) * 19);
        g.stroke();
      }
    });
    g.restore();

    // 2. Heavy Riveted Piston Greaves & Wide Splayed Stance (wider stance in Phase 2!)
    const legSpread = isP2 ? 32 : 24;
    g.fillStyle = '#13202a';
    g.fillRect(x - legSpread - 12, dy - 38, 24, 38);
    g.fillRect(x + legSpread - 12, dy - 38, 24, 38);
    g.fillStyle = '#7c5d3b';
    g.fillRect(x - legSpread - 15, dy - 10, 30, 10);
    g.fillRect(x + legSpread - 15, dy - 10, 30, 10);
    g.strokeStyle = '#d4a359';
    g.lineWidth = 1.6;
    g.strokeRect(x - legSpread - 12, dy - 38, 24, 38);
    g.strokeRect(x + legSpread - 12, dy - 38, 24, 38);

    // 3. Monolithic Hydro-Furnace Torso (2-3x bulk; Phase 2 shears outer chest plating to expose molten furnace!)
    g.fillStyle = isP2 ? '#23191c' : '#182934';
    g.beginPath();
    g.moveTo(x - 54, dy - 106 + heave + hunch);
    g.lineTo(x + 54, dy - 106 + heave + hunch);
    g.lineTo(x + 42, dy - 32 + heave * 0.5);
    g.lineTo(x - 42, dy - 32 + heave * 0.5);
    g.closePath();
    g.fill();
    g.strokeStyle = isP2 ? '#fb923c' : '#071018';
    g.lineWidth = 3;
    g.stroke();

    // Pauldrons: Phase 1 intact massive iron plates; Phase 2 left pauldron shattered off, right cracked & glowing!
    if (!isP2) {
      g.fillStyle = '#335163';
      g.beginPath();
      g.ellipse(x - 48, dy - 94 + heave, 24, 18, -0.25, 0, Math.PI * 2);
      g.ellipse(x + 48, dy - 94 + heave, 24, 18, 0.25, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#c9934c';
      g.lineWidth = 2.4;
      g.stroke();
    } else {
      // Right fractured pauldron only; left shoulder shows jagged sheared ribs + escaping steam
      g.fillStyle = '#47312e';
      g.beginPath();
      g.ellipse(x + 48, dy - 90 + heave + hunch, 21, 15, 0.35, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#fb923c';
      g.lineWidth = 2.4;
      g.stroke();
      g.strokeStyle = '#fb923c';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x - 50, dy - 102 + heave + hunch);
      g.lineTo(x - 30, dy - 84 + heave + hunch);
      g.lineTo(x - 46, dy - 72 + heave + hunch);
      g.stroke();
    }

    // Exposed Hydro-Furnace Chest Core (blazing molten orange-gold in Phase 2, pressurized cyan behind grate in Phase 1)
    const corePulse = 0.68 + 0.32 * Math.sin(t * (wind ? 15 : isP2 ? 7.5 : 4.2));
    const coreY = dy - 70 + heave + hunch;
    const tg = g.createRadialGradient(x, coreY, 4, x, coreY, isP2 ? 40 : 34);
    tg.addColorStop(0, '#ffffff');
    tg.addColorStop(0.35, wind ? windCol : isP2 ? '#fb923c' : '#38bdf8');
    tg.addColorStop(0.75, isP2 ? 'rgba(239, 68, 68, 0.45)' : 'rgba(56, 189, 248, 0.25)');
    tg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = tg;
    g.beginPath();
    g.arc(x, coreY, isP2 ? 40 : 34, 0, Math.PI * 2);
    g.fill();

    if (!isP2) {
      g.strokeStyle = '#09141d';
      g.lineWidth = 3.2;
      for (let bx = -18; bx <= 18; bx += 9) {
        g.beginPath();
        g.moveTo(x + bx, coreY - 18);
        g.lineTo(x + bx, coreY + 18);
        g.stroke();
      }
    } else {
      // Torn chest ribs revealing jagged blazing core
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(x - 20, coreY - 14);
      g.lineTo(x - 6, coreY - 4);
      g.moveTo(x + 20, coreY - 14);
      g.lineTo(x + 6, coreY - 4);
      g.moveTo(x - 16, coreY + 14);
      g.lineTo(x - 4, coreY + 5);
      g.moveTo(x + 16, coreY + 14);
      g.lineTo(x + 4, coreY + 5);
      g.stroke();
    }

    // 4. Towering Diving-Bell Cathedral Helm
    const helmY = dy - 116 + heave + hunch;
    g.fillStyle = isP2 ? '#312325' : '#243a47';
    g.beginPath();
    g.arc(x, helmY, 24, Math.PI, 0);
    g.lineTo(x + 24, helmY + 16);
    g.lineTo(x - 24, helmY + 16);
    g.closePath();
    g.fill();
    g.strokeStyle = isP2 ? '#fb923c' : '#d4a359';
    g.lineWidth = 2.6;
    g.stroke();
    // Visor Slit
    g.fillStyle = wind ? '#ffffff' : isP2 ? '#fb923c' : `rgba(125, 211, 252, ${corePulse.toFixed(2)})`;
    g.fillRect(x - 15, helmY - 2, 30, 7);

    // 5. Monumental Weapon:
    // Phase 1 = Twin-fluked Iron Anchor-Halberd
    // Phase 2 = Overheated Broken Chain-Flail / Gatebreaker Cleaver crackling with furnace energy!
    g.save();
    g.translate(x + f * 50, dy - 74 + heave + hunch + windRaise);
    g.rotate(f * (wind ? -0.92 : isP2 ? 0.34 : 0.24));
    g.strokeStyle = isP2 ? '#fb923c' : '#8b6a44';
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(0, 52);
    g.lineTo(0, -78);
    g.stroke();

    if (!isP2) {
      g.fillStyle = wind ? windCol : '#537387';
      g.beginPath();
      g.moveTo(0, -76);
      g.lineTo(f * 42, -52);
      g.lineTo(f * 28, -16);
      g.lineTo(0, -34);
      g.lineTo(-f * 26, -44);
      g.closePath();
      g.fill();
      g.strokeStyle = '#090e16';
      g.lineWidth = 2.4;
      g.stroke();
    } else {
      // Glowing molten chain-flail head + serrated Gatebreaker head
      const flailSwing = Math.sin(t * 7.2) * 12;
      g.strokeStyle = '#fde047';
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(0, -72);
      g.quadraticCurveTo(f * 18, -54, f * 26 + flailSwing, -26);
      g.stroke();
      g.fillStyle = wind ? '#ffffff' : '#fb923c';
      g.beginPath();
      g.arc(f * 26 + flailSwing, -22, 16, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.6;
      g.stroke();
    }
    g.restore();
  } else if (bid === 'reliquary_twins') {
    // =========================================================================
    // VESPERA & NYX — DISTINCT SILVER-GLASS SERAPH vs OBSIDIAN-ECLIPSE SOVEREIGN
    // =========================================================================
    const isNyx = e.twinRole === 'nyx' || String(e.name || '').toLowerCase().includes('nyx');
    const hover = Math.sin(t * 3.1 + (isNyx ? Math.PI : 0)) * 5.5;
    const wingBeat = Math.sin(t * 4.4 + (isNyx ? 1.8 : 0)) * 7;
    const primary = isNyx ? '#e879f9' : '#7fe0ff';
    const secondary = isNyx ? '#c084fc' : '#e0f2fe';
    const robeDark = isNyx ? '#1c0b29' : '#0f283b';
    const robeMid = isNyx ? '#3b1254' : '#1d4d6b';
    drawIsoShadow(g, x, y + 2, 32, z + 10, 0.52);

    // Ambient Twin Reflection Aura
    const ag = g.createRadialGradient(x, dy - 48 + hover, 4, x, dy - 48 + hover, 56);
    ag.addColorStop(0, isNyx ? 'rgba(232, 121, 249, 0.36)' : 'rgba(127, 224, 255, 0.36)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ag;
    g.beginPath();
    g.arc(x, dy - 48 + hover, 56, 0, Math.PI * 2);
    g.fill();

    // Sweeping Articulated Mirror-Shard / Eclipse Wings
    for (const side of [-1, 1]) {
      g.fillStyle = isNyx ? 'rgba(44, 12, 66, 0.92)' : 'rgba(186, 230, 253, 0.72)';
      g.strokeStyle = primary;
      g.lineWidth = 1.6;
      // Upper sweeping crystal-glass pinion
      g.beginPath();
      g.moveTo(x + side * 10, dy - 56 + hover);
      g.lineTo(x + side * 52, dy - 78 + hover + wingBeat);
      g.lineTo(x + side * 42, dy - 48 + hover + wingBeat * 0.5);
      g.lineTo(x + side * 12, dy - 40 + hover);
      g.closePath();
      g.fill();
      g.stroke();
      // Lower floating mirror-feather shard
      g.beginPath();
      g.moveTo(x + side * 12, dy - 42 + hover);
      g.lineTo(x + side * 40, dy - 36 + hover - wingBeat * 0.4);
      g.lineTo(x + side * 26, dy - 18 + hover);
      g.closePath();
      g.fill();
      g.stroke();
    }

    // Tall Sculpted Cathedral Mantle & Faceted Mirror Torso
    g.fillStyle = robeDark;
    g.beginPath();
    g.moveTo(x - 16, dy - 58 + hover);
    g.lineTo(x + 16, dy - 58 + hover);
    g.lineTo(x + 22, dy - 6 + hover * 0.5);
    g.lineTo(x, dy - 16 + hover * 0.6);
    g.lineTo(x - 22, dy - 6 + hover * 0.5);
    g.closePath();
    g.fill();
    g.strokeStyle = primary;
    g.lineWidth = 1.6;
    g.stroke();

    // Inner bright chest breastplate & glowing core diamond
    g.fillStyle = robeMid;
    g.beginPath();
    g.moveTo(x, dy - 62 + hover);
    g.lineTo(x + 11, dy - 44 + hover);
    g.lineTo(x, dy - 26 + hover);
    g.lineTo(x - 11, dy - 44 + hover);
    g.closePath();
    g.fill();
    g.fillStyle = wind ? '#fde047' : secondary;
    g.beginPath();
    g.arc(x, dy - 45 + hover, 4.5, 0, Math.PI * 2);
    g.fill();

    // Bespoke Head & Crown: Vespera = Stained-Glass Sunburst Halo | Nyx = Inverted Obsidian Lunar Horns
    g.fillStyle = isNyx ? '#12081c' : '#e0f2fe';
    g.beginPath();
    g.ellipse(x, dy - 71 + hover, 9, 11, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = primary;
    g.lineWidth = 1.5;
    g.stroke();

    if (isNyx) {
      // Inverted obsidian crescent horns + single blazing eclipse eye
      g.strokeStyle = '#f0abfc';
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(x, dy - 84 + hover, 15, 0.25 * Math.PI, 0.75 * Math.PI);
      g.stroke();
      g.fillStyle = '#fde047';
      g.beginPath();
      g.arc(x, dy - 71 + hover, 3.2, 0, Math.PI * 2);
      g.fill();
    } else {
      // Stained-glass silver halo ring with 5 radiant spires
      g.strokeStyle = '#bae6fd';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, dy - 75 + hover, 17, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#38bdf8';
      g.fillRect(x - 6, dy - 73 + hover, 12, 2.5);
    }

    // Orbiting Mirror Blade / Light Lance
    const orbAng = t * (wind ? 7.5 : 2.6) * (isNyx ? -1 : 1);
    const wx = x + Math.cos(orbAng) * 34;
    const wy = dy - 44 + hover + Math.sin(orbAng) * 14;
    g.fillStyle = wind ? '#fde047' : secondary;
    g.beginPath();
    g.moveTo(wx, wy - 12);
    g.lineTo(wx + 5, wy);
    g.lineTo(wx, wy + 12);
    g.lineTo(wx - 5, wy);
    g.closePath();
    g.fill();

    // Active Mirror Shield faceted prism shell when shielded!
    if (e.raidMirrorShield) {
      g.strokeStyle = primary;
      g.lineWidth = 2.6;
      g.globalAlpha = 0.72 + 0.2 * Math.sin(t * 8);
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = t * 0.8 + (i * Math.PI) / 3;
        const px = x + Math.cos(a) * 38;
        const py = dy - 46 + hover + Math.sin(a) * 44;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.stroke();
      g.globalAlpha = 1;
    }
  } else if (bid === 'reliquary_heart') {
    // =========================================================================
    // THE HEART OF THE CISTERN — MONUMENTAL 3-FORM TRANSFORMING CATHEDRAL SINGULARITY
    // =========================================================================
    const hPhase = raidState?.heartPhase || (hpPct <= 0.3 ? 3 : hpPct <= 0.52 ? 2 : 1);
    const hover = Math.sin(t * (hPhase === 3 ? 4.2 : 2.4)) * 6;
    const heartBeat = Math.pow(Math.max(0, Math.sin(t * (hPhase === 3 ? 5.2 : 3.2))), 4);
    const cy = dy - 56 + hover;
    drawIsoShadow(g, x, y + 4, 48, z + 14, 0.56);

    // Cathedral aura radiance
    const auraCol = hPhase === 3 ? 'rgba(254, 240, 138, 0.45)' : hPhase === 2 ? 'rgba(56, 189, 248, 0.42)' : 'rgba(245, 158, 11, 0.36)';
    const ag = g.createRadialGradient(x, cy, 8, x, cy, 78 + heartBeat * 14);
    ag.addColorStop(0, auraCol);
    ag.addColorStop(0.55, hPhase === 3 ? 'rgba(192, 132, 252, 0.22)' : 'rgba(14, 116, 144, 0.14)');
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = ag;
    g.beginPath();
    g.arc(x, cy, 78 + heartBeat * 14, 0, Math.PI * 2);
    g.fill();

    // Form-specific outer architectural silhouettes
    if (hPhase === 1) {
      // FORM I: Chained Gilded Reliquary Astrolabe
      g.save();
      g.translate(x, cy);
      // 3 Counter-rotating engraved cathedral astrolabe rings
      g.rotate(t * 0.48);
      g.strokeStyle = '#d9a44b';
      g.lineWidth = 4.2;
      g.beginPath();
      g.ellipse(0, 0, 52, 26, 0.3, 0, Math.PI * 2);
      g.stroke();
      g.rotate(-t * 0.92);
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 2.8;
      g.beginPath();
      g.ellipse(0, 0, 44, 22, -0.7, 0, Math.PI * 2);
      g.stroke();
      g.rotate(t * 1.25);
      g.strokeStyle = '#fef08a';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(0, 0, 34, 0, Math.PI * 2);
      g.stroke();
      g.restore();

      // Heavy gilded bronze cage ribs framing the beating heart
      g.fillStyle = '#221c14';
      g.strokeStyle = '#f59e0b';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(x, cy - 38);
      g.lineTo(x + 28, cy - 8);
      g.lineTo(x + 18, cy + 32);
      g.lineTo(x, cy + 44);
      g.lineTo(x - 18, cy + 32);
      g.lineTo(x - 28, cy - 8);
      g.closePath();
      g.fill();
      g.stroke();
    } else if (hPhase === 2) {
      // FORM II: Drowned Abyssal Leviathan-Seraph (sweeping bioluminescent fins & weeping brine)
      for (const side of [-1, 1]) {
        const finWave = Math.sin(t * 4.2 + side) * 9;
        g.fillStyle = 'rgba(14, 116, 144, 0.65)';
        g.strokeStyle = '#7fe0ff';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x + side * 14, cy - 20);
        g.quadraticCurveTo(x + side * 66, cy - 46 + finWave, x + side * 58, cy + 12 + finWave);
        g.quadraticCurveTo(x + side * 34, cy + 28, x + side * 12, cy + 16);
        g.closePath();
        g.fill();
        g.stroke();
      }
      // Fractured translucent glass-ribbed core housing
      g.fillStyle = '#0c2738';
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 2.4;
      g.beginPath();
      g.ellipse(x, cy, 28, 36, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    } else {
      // FORM III: Trisected Blazing Cathedral Singularity!
      g.save();
      g.translate(x, cy);
      for (let i = 0; i < 3; i++) {
        const a = t * 0.9 + (i * Math.PI * 2) / 3;
        g.save();
        g.rotate(a);
        g.fillStyle = 'rgba(254, 240, 138, 0.85)';
        g.strokeStyle = '#e879f9';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(0, -58 - heartBeat * 8);
        g.lineTo(14, -22);
        g.lineTo(0, -14);
        g.lineTo(-14, -22);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
      g.strokeStyle = '#fef08a';
      g.lineWidth = 2.8;
      g.beginPath();
      g.arc(0, 0, 44 + heartBeat * 5, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }

    // Pulsing Radiant Core Heart
    const coreR = 16 + heartBeat * 5;
    const cg = g.createRadialGradient(x, cy, 2, x, cy, coreR + 8);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.5, hPhase === 2 ? '#7fe0ff' : '#fde047');
    cg.addColorStop(1, hPhase === 3 ? '#e879f9' : '#f59e0b');
    g.fillStyle = cg;
    g.beginPath();
    g.arc(x, cy, coreR, 0, Math.PI * 2);
    g.fill();

    // Immunity / Veil ring
    if (e.raidImmune || e.etherealVeil) {
      g.strokeStyle = e.etherealVeil ? '#c084fc' : '#38bdf8';
      g.lineWidth = 3;
      g.setLineDash([8, 6]);
      g.beginPath();
      g.arc(x, cy, 56, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([]);
    }
  } else {
    // Standalone Reliquary Bellringer / Choir Cathedral Bosses
    const isChoir = bid.includes('choir');
    const col = isChoir ? '#e879f9' : '#fb923c';
    const hover = Math.sin(t * 2.8) * 4;
    drawIsoShadow(g, x, y + 3, 38, z, 0.56);
    g.fillStyle = isChoir ? '#241030' : '#261812';
    g.strokeStyle = col;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x, dy - 78 + hover);
    g.lineTo(x + 30, dy - 42 + hover);
    g.lineTo(x + 24, dy - 6 + hover);
    g.lineTo(x - 24, dy - 6 + hover);
    g.lineTo(x - 30, dy - 42 + hover);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = wind ? '#fef08a' : col;
    g.beginPath();
    g.arc(x, dy - 46 + hover, 12, 0, Math.PI * 2);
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
  const f = (e.vx || 0) < -2 ? -1 : 1;
  const wind = (e.wind || 0) > 0;
  const kind = String(e.cisternKind || '');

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
  const stride = Math.sin(t * 7 + (e.seed || x * 0.1)) * 3;

  if (kind === 'anchor_dredger') {
    // MASSIVE IRON DREDGER HULK WITH DIVING HELM, RUSTED CHAINS & HUGE ANCHOR HOOK
    drawIsoShadow(g, x, y + 2, 22, z, 0.56);
    // Heavy iron boots
    g.fillStyle = '#13202a';
    g.fillRect(x - 11, dy - 12 + stride * 0.4, 8, 12);
    g.fillRect(x + 3, dy - 12 - stride * 0.4, 8, 12);
    // Hunched riveted boiler-hull back + bronze ballast tank
    g.fillStyle = '#1f3542';
    g.beginPath();
    g.ellipse(x, dy - 26, 17, 16, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#070f17';
    g.lineWidth = 1.8;
    g.stroke();
    g.fillStyle = '#8a6439';
    g.fillRect(x - f * 14, dy - 38, 10, 14);
    // Brass diving-bell helm with glowing brine slit
    g.fillStyle = '#a87d47';
    g.beginPath();
    g.arc(x + f * 3, dy - 42, 10, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#070f17';
    g.lineWidth = 1.6;
    g.stroke();
    g.fillStyle = wind ? '#fde047' : '#38bdf8';
    g.fillRect(x + f * 3 - 5, dy - 44, 10, 3.5);
    // Colossal swinging anchor hook weapon
    g.save();
    g.translate(x + f * 15, dy - 28 + (wind ? -8 : 0));
    g.rotate(f * (wind ? -0.9 : 0.35));
    g.strokeStyle = '#94a3b8';
    g.lineWidth = 3.5;
    g.beginPath();
    g.moveTo(0, -16);
    g.lineTo(0, 16);
    g.stroke();
    g.strokeStyle = wind ? '#fde047' : '#cbd5e1';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 14, 10, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
    g.restore();
  } else if (kind === 'looking_glass_husk') {
    // TALL FACETED MIRROR-GLASS SENTINEL WRAITH WITH FLOATING SHARD MANTLE & GLASS BLADE
    const frozen = Boolean(e.gazeFrozen);
    const hover = Math.sin(t * 3.6 + x * 0.05) * 3.5;
    drawIsoShadow(g, x, y + 2, 17, z + 6, 0.48);
    // Tattered obsidian-mirror cloak tapering below
    g.fillStyle = frozen ? '#1e293b' : '#27123b';
    g.strokeStyle = frozen ? '#94a3b8' : '#e879f9';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x - 12, dy - 38 + hover);
    g.lineTo(x + 12, dy - 38 + hover);
    g.lineTo(x + 15, dy - 6 + hover * 0.5);
    g.lineTo(x, dy - 14 + hover * 0.5);
    g.lineTo(x - 15, dy - 6 + hover * 0.5);
    g.closePath();
    g.fill();
    g.stroke();
    // Faceted vertical mirror-shard head (splits when lunging!)
    const split = wind ? 3.5 : 0;
    g.fillStyle = frozen ? '#cbd5e1' : '#f0abfc';
    g.beginPath();
    g.moveTo(x - split, dy - 56 + hover);
    g.lineTo(x + 9 + split, dy - 42 + hover);
    g.lineTo(x, dy - 28 + hover);
    g.lineTo(x - 9 - split, dy - 42 + hover);
    g.closePath();
    g.fill();
    g.fillStyle = wind ? '#fde047' : frozen ? '#38bdf8' : '#ffffff';
    g.beginPath();
    g.arc(x, dy - 43 + hover, 3.2, 0, Math.PI * 2);
    g.fill();
    // Floating glass scimitar
    g.strokeStyle = wind ? '#fde047' : '#e0f2fe';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(x + f * 15, dy - 34 + hover);
    g.lineTo(x + f * 24, dy - 50 + hover + (wind ? -6 : 0));
    g.stroke();
  } else if (kind === 'brine_cantor') {
    // TALL HOODED CHOIR PRIEST WITH SWINGING BRONZE CENSER & RESONANT HALO
    const hover = Math.sin(t * 2.8 + x * 0.04) * 2.5;
    drawIsoShadow(g, x, y + 2, 16, z, 0.5);
    // Layered damp teal-navy cathedral vestments
    g.fillStyle = '#102836';
    g.beginPath();
    g.moveTo(x - 13, dy - 3);
    g.lineTo(x - 9, dy - 38 + hover);
    g.lineTo(x + 9, dy - 38 + hover);
    g.lineTo(x + 13, dy - 3);
    g.closePath();
    g.fill();
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 1.4;
    g.stroke();
    // Gilded choir stole + mitre hood
    g.fillStyle = '#c9934c';
    g.fillRect(x - 3, dy - 36 + hover, 6, 26);
    g.fillStyle = '#1b3e52';
    g.beginPath();
    g.moveTo(x, dy - 55 + hover);
    g.lineTo(x + 9, dy - 38 + hover);
    g.lineTo(x - 9, dy - 38 + hover);
    g.closePath();
    g.fill();
    // Choir halo behind mitre
    g.strokeStyle = wind ? '#fde047' : '#7fe0ff';
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(x, dy - 46 + hover, 11, 0, Math.PI * 2);
    g.stroke();
    // Swinging bronze incense censer on chain
    const cenX = x + f * 16 + Math.sin(t * 5) * 4;
    const cenY = dy - 22 + hover + (wind ? -9 : 0);
    g.strokeStyle = '#d4a359';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x + f * 9, dy - 34 + hover);
    g.lineTo(cenX, cenY);
    g.stroke();
    g.fillStyle = wind ? '#fde047' : '#38bdf8';
    g.beginPath();
    g.arc(cenX, cenY, 4.5, 0, Math.PI * 2);
    g.fill();
  } else if (kind === 'echo_bell_drone') {
    // LEVITATING CATHEDRAL BRONZE BELL CONSTRUCT WITH ORBITING TUNING FORKS & GLOWING CLAPPER
    const hover = Math.sin(t * 4.5 + x * 0.08) * 5;
    drawIsoShadow(g, x, y + 2, 16, z + 14, 0.44);
    const cy = dy - 34 + hover;
    // Resonant ring wave when winding up
    if (wind) {
      g.strokeStyle = '#fde047';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, cy, 20 + Math.sin(t * 16) * 4, 0, Math.PI * 2);
      g.stroke();
    }
    // Flared cathedral bronze bell dome
    g.fillStyle = '#7a592f';
    g.beginPath();
    g.moveTo(x - 14, cy + 12);
    g.quadraticCurveTo(x - 12, cy - 16, x, cy - 18);
    g.quadraticCurveTo(x + 12, cy - 16, x + 14, cy + 12);
    g.closePath();
    g.fill();
    g.strokeStyle = '#f5d07a';
    g.lineWidth = 1.8;
    g.stroke();
    // Glowing cyan-gold sonic clapper beneath bell
    g.fillStyle = wind ? '#fef08a' : '#7fe0ff';
    g.beginPath();
    g.arc(x + Math.sin(t * 8) * 3, cy + 14, 4.8, 0, Math.PI * 2);
    g.fill();
    // Orbiting tuning-fork pylons
    for (const side of [-1, 1]) {
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x + side * 19, cy - 10);
      g.lineTo(x + side * 19, cy + 8);
      g.stroke();
    }
  } else if (kind === 'salt_veined_sentinel') {
    // TOWERING SALT-CRUSTED BASALT KNIGHT WITH GREAT SHIELD & HALBERD SPEAR
    drawIsoShadow(g, x, y + 2, 20, z, 0.56);
    // Greaves & tall armored torso
    g.fillStyle = '#1d2d38';
    g.fillRect(x - 10, dy - 14 + stride * 0.3, 7, 14);
    g.fillRect(x + 3, dy - 14 - stride * 0.3, 7, 14);
    g.fillStyle = '#2b4252';
    g.fillRect(x - 13, dy - 42, 26, 29);
    // White crystalline salt veins across armor plates
    g.strokeStyle = '#e2e8f0';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x - 10, dy - 38);
    g.lineTo(x - 2, dy - 26);
    g.lineTo(x + 8, dy - 32);
    g.stroke();
    // Tall crested sentinel helm
    g.fillStyle = '#3d5a6d';
    g.fillRect(x - 8, dy - 54, 16, 13);
    g.fillStyle = wind ? '#fde047' : '#67e8f9';
    g.fillRect(x - 5, dy - 49, 10, 3);
    // Great cathedral tower shield on front side
    g.fillStyle = '#182b38';
    g.strokeStyle = '#c9934c';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + f * 12, dy - 42);
    g.lineTo(x + f * 22, dy - 38);
    g.lineTo(x + f * 20, dy - 10);
    g.lineTo(x + f * 12, dy - 6);
    g.closePath();
    g.fill();
    g.stroke();
  } else {
    // RIPTIDE LARVA — BIOLUMINESCENT ABYSSAL BRINE CRAWLER WITH SEGMENTED CARAPACE & GLOWING MANDIBLES
    drawIsoShadow(g, x, y + 1, 14, z, 0.48);
    for (let seg = 2; seg >= 0; seg--) {
      const sx = x - f * seg * 7;
      const sy = dy - 8 - Math.abs(Math.sin(t * 9 - seg)) * 3;
      g.fillStyle = seg === 0 ? '#0e7490' : '#164e63';
      g.beginPath();
      g.ellipse(sx, sy, 9 - seg * 1.4, 7 - seg * 1.1, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 1.2;
      g.stroke();
    }
    g.fillStyle = wind ? '#fde047' : '#a5f3fc';
    g.beginPath();
    g.arc(x + f * 6, dy - 10, 3, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}
