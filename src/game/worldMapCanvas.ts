/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  REGIONS,
  REGION_ORDER,
  TRIAL_CONFIGS,
  type ActZoneNode,
  type RegionId
} from './campaignRegions';

export interface WorldMapCoopPin {
  name: string;
  regionId: RegionId | null;
  color: string;
}

export interface WorldMapCanvasOptions {
  mode: 'atlas' | 'zone';
  regionId?: RegionId;
  curRegion?: RegionId;
  selectedRegion?: RegionId;
  selectedZoneId?: string;
  activeZoneId?: string;
  inRun?: boolean;
  sandboxActive?: boolean;
  heroLvl?: number;
  clearedTrials?: number;
  visitedRegions?: Set<string>;
  revealedRegions?: Set<string>;
  unlockedRegions?: Set<string>;
  nextFrontierRegions?: Set<string>;
  clearedActs?: Record<string, boolean>;
  discoveredZones?: Record<string, boolean>;
  clearedZones?: Record<string, boolean>;
  activeQuestRegion?: RegionId | null;
  activeQuestLabel?: string;
  coopPins?: WorldMapCoopPin[];
  elemColors?: Record<string, { name: string; color: string }>;
  onSelectHarbor?: () => void;
  onSelectRegion?: (rid: RegionId) => void;
  onSelectZone?: (zoneId: string) => void;
  onSelectTrial?: (tier: number) => void;
}

export interface WorldMapController {
  dispose: () => void;
  resetView: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
}

interface HitBox {
  id: string;
  kind: 'harbor' | 'region' | 'zone' | 'trial';
  x: number;
  y: number;
  r: number;
  w?: number;
  h?: number;
  title: string;
  subtitle: string;
  accent: string;
  tier?: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
}

const ATLAS_W = 960;
const ATLAS_H = 364;
const ZONE_W = 780;
const ZONE_H = 380;

function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  len = 14,
  col = '#f2c14e'
) {
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  // TL
  ctx.moveTo(x, y + len);
  ctx.lineTo(x, y);
  ctx.lineTo(x + len, y);
  // TR
  ctx.moveTo(x + w - len, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + len);
  // BL
  ctx.moveTo(x, y + h - len);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x + len, y + h);
  // BR
  ctx.moveTo(x + w - len, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - len);
  ctx.stroke();
}

function drawCompassRose(ctx: CanvasRenderingContext2D, cx: number, cy: number, accent = '#ffe066') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(10, 14, 26, 0.86)';
  ctx.strokeStyle = '#5c709e';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(140, 168, 220, 0.35)';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.stroke();

  // North star spire
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(0, -17);
  ctx.lineTo(4, -3);
  ctx.lineTo(-4, -3);
  ctx.closePath();
  ctx.fill();

  // S/E/W arms
  ctx.fillStyle = '#7385b0';
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.lineTo(3.5, 3);
  ctx.lineTo(-3.5, 3);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(3, 3);
  ctx.lineTo(3, -3);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-3, 3);
  ctx.lineTo(-3, -3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -24);
  ctx.restore();
}

function drawRegionEmblem(ctx: CanvasRenderingContext2D, rid: RegionId, cx: number, cy: number, accent: string) {
  ctx.save();
  ctx.translate(cx, cy);
  if (rid === 'whisperwood') {
    ctx.fillStyle = '#b9cfe3';
    ctx.fillRect(-11, 8, 22, 3);
    ctx.fillStyle = '#7c8ea6';
    ctx.fillRect(-8, -1, 3, 9);
    ctx.fillRect(5, 1, 3, 7);
    ctx.fillStyle = '#e8f3fc';
    ctx.beginPath();
    ctx.arc(-6.5, -5, 6, 0, Math.PI * 2);
    ctx.arc(6.5, -3, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (rid === 'moss_crypt') {
    ctx.fillStyle = '#4cb5db';
    ctx.beginPath();
    ctx.moveTo(-9, 10);
    ctx.lineTo(-5, -9);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9beeff';
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.lineTo(6, -13);
    ctx.lineTo(11, 11);
    ctx.closePath();
    ctx.fill();
  } else if (rid === 'sunken_aqueduct') {
    ctx.fillStyle = '#3c4f87';
    ctx.beginPath();
    ctx.arc(0, 1, 10, Math.PI, 0);
    ctx.lineTo(11, 10);
    ctx.lineTo(-11, 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9cb4ff';
    ctx.fillRect(-2, -11, 4, 4);
    ctx.fillStyle = '#0d1221';
    ctx.fillRect(-7, 2, 4, 8);
    ctx.fillRect(3, 2, 4, 8);
  } else if (rid === 'thornmire') {
    ctx.fillStyle = '#d4ae81';
    ctx.fillRect(-9, -3, 6, 13);
    ctx.fillRect(2, -7, 8, 17);
    ctx.fillStyle = '#ff7a3d';
    ctx.beginPath();
    ctx.ellipse(-6, -7, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(6, -11, 3.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(-7, -8, 2, 3);
    ctx.fillRect(5, -12, 2, 3.5);
  } else if (rid === 'obsidian_vault') {
    ctx.strokeStyle = '#ff9a47';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -1, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d97a47';
    ctx.fillRect(-12, 5, 24, 5);
    ctx.fillStyle = '#090b14';
    ctx.beginPath();
    ctx.arc(0, -1, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (rid === 'elder_sanctum') {
    ctx.fillStyle = '#b4bfd4';
    ctx.fillRect(-10, -9, 6, 19);
    ctx.fillStyle = '#8b96ad';
    ctx.fillRect(4, -11, 6, 21);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-8, -4, 2, 5);
    ctx.fillRect(6, -6, 2, 5);
  } else {
    ctx.fillStyle = '#2e5070';
    ctx.fillRect(-12, -9, 24, 19);
    ctx.fillStyle = accent;
    ctx.fillRect(-12, -9, 24, 3);
    ctx.fillStyle = '#7fe0ff';
    ctx.fillRect(-6, -4, 12, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -3, 3, 13);
  }
  ctx.restore();
}

function drawZoneNodeEmblem(ctx: CanvasRenderingContext2D, kind: ActZoneNode['kind'], cx: number, cy: number, col: string) {
  ctx.save();
  ctx.translate(cx, cy);
  if (kind === 'boss') {
    // Crowned Skull / Boss Crest
    ctx.fillStyle = '#ff5d6c';
    ctx.beginPath();
    ctx.moveTo(-11, 4);
    ctx.lineTo(-10, -8);
    ctx.lineTo(-4, -2);
    ctx.lineTo(0, -11);
    ctx.lineTo(4, -2);
    ctx.lineTo(10, -8);
    ctx.lineTo(11, 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(-9, 5, 18, 4);
  } else if (kind === 'vanguard') {
    // Shield + Spear
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(9, -5);
    ctx.lineTo(7, 6);
    ctx.lineTo(0, 11);
    ctx.lineTo(-7, 6);
    ctx.lineTo(-9, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0c1020';
    ctx.fillRect(-2, -5, 4, 11);
  } else if (kind === 'gauntlet') {
    // Crossed blades
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(8, -8);
    ctx.moveTo(-8, -8);
    ctx.lineTo(8, 8);
    ctx.stroke();
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(-2, -2, 4, 4);
  } else if (kind === 'reliquary') {
    ctx.fillStyle = '#704422';
    ctx.fillRect(-9, -5, 18, 12);
    ctx.fillStyle = col;
    ctx.fillRect(-9, -2, 18, 2.5);
    ctx.fillStyle = '#ffe066';
    ctx.fillRect(-2, -3, 4, 5);
  } else if (kind === 'cursed_altar') {
    ctx.fillStyle = '#4c4270';
    ctx.fillRect(-8, 3, 16, 5);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(5, -2);
    ctx.lineTo(0, 3);
    ctx.lineTo(-5, -2);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'trial') {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(6, 7);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff5cc';
    ctx.fillRect(-1, -5, 2, 9);
  } else {
    // Arch / Waypoint
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -1, 7, Math.PI, 0);
    ctx.lineTo(7, 8);
    ctx.lineTo(-7, 8);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 1, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function mountWorldMapCanvas(container: HTMLElement, opts: WorldMapCanvasOptions): WorldMapController {
  container.innerHTML = '';

  const logicalW = opts.mode === 'zone' ? ZONE_W : ATLAS_W;
  const logicalH = opts.mode === 'zone' ? ZONE_H : ATLAS_H;

  const canvas = document.createElement('canvas');
  canvas.className = 'world-map-canvas';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'none';
  container.appendChild(canvas);

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const getViewSize = () => {
    const r = container.getBoundingClientRect();
    const vw = Math.max(240, Math.round(r.width || logicalW));
    const vh = Math.max(220, Math.round(r.height || Math.min(420, Math.round((vw * logicalH) / logicalW))));
    return { vw, vh };
  };

  let { vw: viewW, vh: viewH } = getViewSize();
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);

  const ctx = canvas.getContext('2d');
  const staticCanvas = document.createElement('canvas');
  staticCanvas.width = Math.round(logicalW * dpr);
  staticCanvas.height = Math.round(logicalH * dpr);
  const sctx = staticCanvas.getContext('2d');

  const computeDefaultScale = (vw: number, vh: number) => {
    const contain = Math.min(vw / logicalW, vh / logicalH);
    const cover = Math.max(vw / logicalW, vh / logicalH);
    // On narrow portrait/mobile frames, gently zoom in so regions & nodes stay legible instead of a tiny strip
    if (vw < 620) return Math.min(cover * 0.96, Math.max(contain * 1.55, cover * 0.78));
    return contain;
  };

  let minScale = Math.min(viewW / logicalW, viewH / logicalH) * 0.9;
  let scale = computeDefaultScale(viewW, viewH);
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragPanX = 0;
  let dragPanY = 0;
  let dragDist = 0;
  let hoveredBox: HitBox | null = null;
  let hoverScreenX = 0;
  let hoverScreenY = 0;
  let rafId = 0;
  let disposed = false;

  // Multi-touch pinch state
  const activePointers = new Map<number, { x: number; y: number }>();
  let prevPinchDist: number | null = null;

  const hitBoxes: HitBox[] = [];
  const motes: Mote[] = [];
  for (let i = 0; i < 40; i++) {
    motes.push({
      x: Math.random() * logicalW,
      y: Math.random() * logicalH,
      vx: -8 - Math.random() * 14,
      vy: 28 + Math.random() * 34,
      len: 6 + Math.random() * 9,
      alpha: 0.08 + Math.random() * 0.18
    });
  }

  const clampCamera = () => {
    minScale = Math.max(0.28, Math.min(viewW / logicalW, viewH / logicalH) * 0.88);
    scale = Math.max(minScale, Math.min(2.8, scale));
    const drawnW = logicalW * scale;
    const drawnH = logicalH * scale;
    const maxPanX = Math.max(40, (drawnW - viewW) * 0.5 + 80);
    const maxPanY = Math.max(30, (drawnH - viewH) * 0.5 + 60);
    panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
    panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
  };

  const syncViewportSize = () => {
    const next = getViewSize();
    if (next.vw !== viewW || next.vh !== viewH) {
      viewW = next.vw;
      viewH = next.vh;
      canvas.width = Math.round(viewW * dpr);
      canvas.height = Math.round(viewH * dpr);
      clampCamera();
    }
  };
  const onResize = () => syncViewportSize();
  window.addEventListener('resize', onResize);
  clampCamera();

  const buildStaticBackdrop = () => {
    if (!sctx) return;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, logicalW, logicalH);

    if (opts.mode === 'zone' && opts.regionId && REGIONS[opts.regionId]) {
      const zReg = REGIONS[opts.regionId];
      const grad = sctx.createLinearGradient(0, 0, 0, logicalH);
      grad.addColorStop(0, zReg.palette.skyTop);
      grad.addColorStop(1, zReg.palette.floorFill);
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, logicalW, logicalH);

      // Topographic contour ridges
      sctx.strokeStyle = zReg.palette.accent;
      sctx.globalAlpha = 0.09;
      sctx.lineWidth = 1.2;
      for (let i = 0; i < 7; i++) {
        const yOff = 44 + i * 48;
        sctx.beginPath();
        sctx.moveTo(14, yOff);
        for (let x = 30; x <= logicalW - 14; x += 48) {
          const wy = yOff + Math.sin(x * 0.015 + i * 1.1 + zReg.baseDepth) * 14;
          sctx.lineTo(x, wy);
        }
        sctx.stroke();
      }
      // Subtle nautical/cartography grid
      sctx.globalAlpha = 0.07;
      for (let gx = 48; gx < logicalW; gx += 48) {
        sctx.beginPath();
        sctx.moveTo(gx, 12);
        sctx.lineTo(gx, logicalH - 12);
        sctx.stroke();
      }
      for (let gy = 48; gy < logicalH; gy += 48) {
        sctx.beginPath();
        sctx.moveTo(12, gy);
        sctx.lineTo(logicalW - 12, gy);
        sctx.stroke();
      }
      sctx.globalAlpha = 1;

      // Double frame
      sctx.strokeStyle = '#070910';
      sctx.lineWidth = 4;
      sctx.strokeRect(8, 8, logicalW - 16, logicalH - 16);
      sctx.strokeStyle = zReg.palette.accent;
      sctx.globalAlpha = 0.45;
      sctx.lineWidth = 1.5;
      sctx.strokeRect(12, 12, logicalW - 24, logicalH - 24);
      sctx.globalAlpha = 1;
      drawCornerBrackets(sctx, 8, 8, logicalW - 16, logicalH - 16, 14, '#f2c14e');
      drawCompassRose(sctx, logicalW - 46, 48, zReg.palette.accent);
      return;
    }

    // ===== WORLD ATLAS STATIC BACKDROP =====
    const seaGrad = sctx.createRadialGradient(logicalW * 0.48, logicalH * 0.42, 40, logicalW * 0.5, logicalH * 0.45, 580);
    seaGrad.addColorStop(0, '#13203b');
    seaGrad.addColorStop(0.65, '#0d1529');
    seaGrad.addColorStop(1, '#080c18');
    sctx.fillStyle = seaGrad;
    sctx.fillRect(0, 0, logicalW, logicalH);

    // Latitude / longitude chart lines
    sctx.strokeStyle = 'rgba(84, 114, 173, 0.14)';
    sctx.lineWidth = 1;
    for (let gx = 48; gx < logicalW - 12; gx += 48) {
      sctx.beginPath();
      sctx.moveTo(gx, 10);
      sctx.lineTo(gx, 294);
      sctx.stroke();
    }
    for (let gy = 36; gy < 294; gy += 36) {
      sctx.beginPath();
      sctx.moveTo(10, gy);
      sctx.lineTo(logicalW - 10, gy);
      sctx.stroke();
    }

    // Organic continent silhouette + shoal shelf
    const drawContinentShape = (pad: number) => {
      sctx.beginPath();
      sctx.moveTo(46 - pad, 165);
      sctx.bezierCurveTo(60 - pad, 95 - pad, 145, 68 - pad, 240, 74 - pad);
      sctx.bezierCurveTo(335, 48 - pad, 445, 42 - pad, 560, 50 - pad);
      sctx.bezierCurveTo(685, 56 - pad, 825 + pad, 62 - pad, 892 + pad, 138);
      sctx.bezierCurveTo(916 + pad, 196, 892 + pad, 266 + pad, 818, 276 + pad);
      sctx.bezierCurveTo(705, 294 + pad, 555, 286 + pad, 410, 274 + pad);
      sctx.bezierCurveTo(270, 284 + pad, 132, 264 + pad, 64 - pad, 224 + pad);
      sctx.closePath();
    };

    // Outer shallow water shelf
    drawContinentShape(14);
    sctx.fillStyle = 'rgba(34, 64, 108, 0.42)';
    sctx.fill();
    sctx.strokeStyle = 'rgba(110, 174, 232, 0.18)';
    sctx.lineWidth = 1.5;
    sctx.stroke();

    // Inner coastline shadow + terrain fill
    drawContinentShape(2);
    sctx.fillStyle = '#090d18';
    sctx.fill();

    drawContinentShape(0);
    const landGrad = sctx.createLinearGradient(80, 50, 880, 280);
    landGrad.addColorStop(0, '#222b42');
    landGrad.addColorStop(0.45, '#1d2438');
    landGrad.addColorStop(1, '#1a273d');
    sctx.fillStyle = landGrad;
    sctx.fill();
    sctx.strokeStyle = '#475b88';
    sctx.lineWidth = 2;
    sctx.stroke();

    // Topographic elevation rings inside landmass
    sctx.save();
    drawContinentShape(-4);
    sctx.clip();
    sctx.strokeStyle = 'rgba(148, 176, 230, 0.11)';
    sctx.lineWidth = 1;
    for (let ring = 0; ring < 5; ring++) {
      sctx.beginPath();
      sctx.ellipse(260 + ring * 135, 165 + (ring % 2 === 0 ? -18 : 14), 120 - ring * 8, 58, 0.15, 0, Math.PI * 2);
      sctx.stroke();
    }

    // Subtle biome terrain washes beneath revealed regions
    REGION_ORDER.forEach((rid) => {
      if (opts.revealedRegions && !opts.revealedRegions.has(rid)) return;
      const r = REGIONS[rid];
      const rg = sctx.createRadialGradient(r.mapX, r.mapY, 4, r.mapX, r.mapY, 64);
      rg.addColorStop(0, r.palette.accent + '28');
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = rg;
      sctx.beginPath();
      sctx.arc(r.mapX, r.mapY, 64, 0, Math.PI * 2);
      sctx.fill();
    });

    // Shaded mountain peaks
    const mtnPeaks = [
      [196, 110],
      [220, 104],
      [344, 84],
      [372, 78],
      [518, 72],
      [548, 80],
      [712, 90],
      [740, 84],
      [280, 224],
      [448, 228],
      [634, 220],
      [772, 218]
    ];
    mtnPeaks.forEach(([mx, my]) => {
      sctx.fillStyle = '#2d3b5c';
      sctx.beginPath();
      sctx.moveTo(mx - 14, my + 8);
      sctx.lineTo(mx, my - 8);
      sctx.lineTo(mx + 14, my + 8);
      sctx.closePath();
      sctx.fill();
      sctx.fillStyle = '#6077a8';
      sctx.beginPath();
      sctx.moveTo(mx - 5, my - 1);
      sctx.lineTo(mx, my - 8);
      sctx.lineTo(mx + 5, my - 1);
      sctx.closePath();
      sctx.fill();
    });

    // Cistern Runoff River flowing across the continent to Dry Harbor
    sctx.strokeStyle = 'rgba(72, 160, 218, 0.36)';
    sctx.lineWidth = 4;
    sctx.beginPath();
    sctx.moveTo(855, 240);
    sctx.bezierCurveTo(680, 210, 460, 150, 92, 180);
    sctx.stroke();
    sctx.strokeStyle = 'rgba(155, 226, 255, 0.45)';
    sctx.lineWidth = 1.5;
    sctx.stroke();
    sctx.restore();

    // Ornate Atlas border + Bottom Ascendancy Rite bar backdrop
    sctx.fillStyle = '#090d19';
    sctx.fillRect(0, 300, logicalW, logicalH - 300);
    sctx.strokeStyle = '#36466d';
    sctx.lineWidth = 1.5;
    sctx.beginPath();
    sctx.moveTo(10, 300);
    sctx.lineTo(logicalW - 10, 300);
    sctx.stroke();

    sctx.strokeStyle = '#070910';
    sctx.lineWidth = 4;
    sctx.strokeRect(6, 6, logicalW - 12, 294);
    sctx.strokeStyle = '#4e608e';
    sctx.lineWidth = 1.5;
    sctx.strokeRect(10, 10, logicalW - 20, 286);
    drawCornerBrackets(sctx, 6, 6, logicalW - 12, 294, 14, '#f2c14e');
    drawCompassRose(sctx, logicalW - 44, 260, '#ffe066');
  };

  buildStaticBackdrop();

  const renderZoneDynamic = (nowSec: number) => {
    if (!ctx || !opts.regionId || !REGIONS[opts.regionId]) return;
    const zReg = REGIONS[opts.regionId];
    const nodes = zReg.zoneNodes || [];
    const discMap = opts.discoveredZones || {};
    const clrMap = opts.clearedZones || {};

    hitBoxes.length = 0;

    const isNodeRevealed = (n: ActZoneNode, idx: number): boolean => {
      if (opts.sandboxActive) return true;
      if (idx === 0) return true;
      if (discMap[n.id] || clrMap[n.id]) return true;
      if (opts.unlockedRegions?.has(zReg.id)) {
        // Reveal nodes adjacent to any cleared or discovered node so players see next branching paths!
        return nodes.some((prev) => (clrMap[prev.id] || discMap[prev.id]) && prev.edges.includes(n.id));
      }
      return false;
    };

    // Draw edges between revealed nodes
    nodes.forEach((a, aIdx) => {
      if (!isNodeRevealed(a, aIdx)) return;
      (a.edges || []).forEach((bId) => {
        const bIdx = nodes.findIndex((x) => x.id === bId);
        const b = nodes[bIdx];
        if (!b || !isNodeRevealed(b, bIdx)) return;
        const traversed = !!clrMap[a.id];
        const mx = (a.mapX + b.mapX) * 0.5;
        const my = (a.mapY + b.mapY) * 0.5 - 16;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.mapX, a.mapY);
        ctx.quadraticCurveTo(mx, my, b.mapX, b.mapY);
        ctx.strokeStyle = traversed ? '#f2c14e' : zReg.palette.accent;
        ctx.globalAlpha = traversed ? 0.72 : 0.42;
        ctx.lineWidth = traversed ? 3 : 2;
        if (!traversed) {
          ctx.setLineDash([7, 6]);
          ctx.lineDashOffset = -nowSec * 18;
        }
        ctx.stroke();
        ctx.restore();
      });
    });

    // Draw zone nodes
    nodes.forEach((node, idx) => {
      const rev = isNodeRevealed(node, idx);
      if (!rev) {
        // Shrouded node
        ctx.save();
        ctx.fillStyle = 'rgba(13, 18, 34, 0.85)';
        ctx.strokeStyle = '#334066';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(node.mapX, node.mapY, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#5c6b94';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('?', node.mapX, node.mapY + 4);
        ctx.restore();
        return;
      }

      const isSel = opts.selectedZoneId === node.id;
      const isCur = opts.inRun && opts.curRegion === zReg.id && opts.activeZoneId === node.id;
      const isCleared = !!clrMap[node.id];
      const isHovered = hoveredBox?.id === node.id;

      const kindCol =
        node.kind === 'boss'
          ? '#ff5d6c'
          : node.kind === 'vanguard'
            ? '#fb923c'
            : node.kind === 'trial'
              ? '#ff9a47'
              : node.kind === 'cursed_altar'
                ? '#d9a8ff'
                : node.kind === 'reliquary'
                  ? '#7fe0ff'
                  : node.kind === 'gauntlet'
                    ? '#ffe066'
                    : '#54d17a';

      hitBoxes.push({
        id: node.id,
        kind: 'zone',
        x: node.mapX,
        y: node.mapY,
        r: 25,
        title: `${node.name} (Stage ${node.stageIdx}/6)`,
        subtitle: node.desc,
        accent: kindCol
      });

      if (isSel || isCur || isHovered) {
        ctx.save();
        ctx.strokeStyle = isSel ? '#f2c14e' : isCur ? '#54d17a' : '#e2e8f0';
        ctx.lineWidth = isSel ? 2.5 : 1.8;
        const pulse = isCur ? Math.sin(nowSec * 4.5) * 3 : 0;
        ctx.beginPath();
        ctx.arc(node.mapX, node.mapY, 27 + pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Medallion
      ctx.fillStyle = '#090b14';
      ctx.beginPath();
      ctx.arc(node.mapX, node.mapY, 21, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isCleared ? '#172822' : '#141a2d';
      ctx.strokeStyle = isCleared ? '#54d17a' : kindCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(node.mapX, node.mapY, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawZoneNodeEmblem(ctx, node.kind, node.mapX, node.mapY, kindCol);

      if (isCleared) {
        ctx.fillStyle = '#54d17a';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('✓', node.mapX + 14, node.mapY - 12);
      }
      if (isCur) {
        ctx.fillStyle = '#090b14';
        ctx.fillRect(node.mapX - 15, node.mapY - 36, 30, 14);
        ctx.strokeStyle = '#54d17a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(node.mapX - 15, node.mapY - 36, 30, 14);
        ctx.fillStyle = '#54d17a';
        ctx.font = 'bold 8.5px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('YOU', node.mapX, node.mapY - 26);
      }

      // Label plate
      const lbl = `${node.stageIdx}. ${node.name}`;
      ctx.font = 'bold 10px monospace';
      const tw = Math.max(88, Math.min(164, ctx.measureText(lbl).width + 14));
      ctx.fillStyle = 'rgba(10, 14, 24, 0.9)';
      ctx.strokeStyle = isSel ? '#f2c14e' : '#3a4970';
      ctx.lineWidth = 1;
      ctx.fillRect(node.mapX - tw * 0.5, node.mapY + 23, tw, 16);
      ctx.strokeRect(node.mapX - tw * 0.5, node.mapY + 23, tw, 16);
      ctx.fillStyle = '#eef2fa';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, node.mapX, node.mapY + 34);
    });
  };

  const renderAtlasDynamic = (nowSec: number) => {
    if (!ctx) return;
    hitBoxes.length = 0;

    // Animated Bézier routes
    const drawSplineRoute = (x1: number, y1: number, x2: number, y2: number, col: string, solid: boolean) => {
      const mx = (x1 + x2) * 0.5;
      const my = (y1 + y2) * 0.5 - 16;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(mx, my, x2, y2);
      ctx.strokeStyle = col;
      ctx.lineWidth = solid ? 2.8 : 2;
      ctx.globalAlpha = solid ? 0.78 : 0.45;
      if (!solid) {
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -nowSec * 16;
      }
      ctx.stroke();
      ctx.restore();
    };

    const firstReg = REGIONS[REGION_ORDER[0]];
    if (firstReg) {
      drawSplineRoute(88, 180, firstReg.mapX, firstReg.mapY, '#f2c14e', true);
    }

    REGION_ORDER.forEach((rid) => {
      if (opts.revealedRegions && !opts.revealedRegions.has(rid)) return;
      const a = REGIONS[rid];
      a.nextRoutes.forEach((nid) => {
        if (nid === rid) return;
        if (opts.revealedRegions && !opts.revealedRegions.has(nid)) return;
        const b = REGIONS[nid];
        if (!b || a.mapX > b.mapX) return;
        const bothVisited = !!opts.visitedRegions?.has(rid) && !!opts.visitedRegions?.has(nid);
        drawSplineRoute(a.mapX, a.mapY, b.mapX, b.mapY, bothVisited ? '#ffe066' : '#7b93c9', bothVisited);
      });
    });

    // Dry Harbor beacon
    const harborHover = hoveredBox?.id === 'dry_harbor';
    hitBoxes.push({
      id: 'dry_harbor',
      kind: 'harbor',
      x: 64,
      y: 180,
      r: 30,
      title: 'Dry Harbor Sanctuary',
      subtitle: opts.inRun ? 'Click to return safely to Dry Harbor' : 'Safe Sanctuary Town & Crafters',
      accent: '#f2c14e'
    });
    ctx.save();
    ctx.fillStyle = '#090b14';
    ctx.fillRect(36, 158, 56, 40);
    ctx.fillStyle = '#1b2236';
    ctx.strokeStyle = harborHover ? '#ffffff' : '#f2c14e';
    ctx.lineWidth = harborHover ? 2.5 : 1.8;
    ctx.fillRect(38, 160, 52, 36);
    ctx.strokeRect(38, 160, 52, 36);
    // Harbor awning & lighthouse glow
    ctx.fillStyle = '#704c2e';
    ctx.fillRect(43, 184, 42, 6);
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(46, 170, 20, 4);
    ctx.fillStyle = '#cfd6eb';
    ctx.fillRect(68, 166, 9, 18);
    ctx.fillStyle = '#ffe066';
    ctx.globalAlpha = 0.65 + Math.sin(nowSec * 3.5) * 0.25;
    ctx.beginPath();
    ctx.arc(72.5, 168, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0b0f1b';
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 1;
    ctx.fillRect(26, 201, 76, 15);
    ctx.strokeRect(26, 201, 76, 15);
    ctx.fillStyle = '#ffe066';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DRY HARBOR', 64, 212);
    ctx.restore();

    // Region nodes
    REGION_ORDER.forEach((rid) => {
      const reg = REGIONS[rid];
      const revealed = !opts.revealedRegions || opts.revealedRegions.has(rid);
      if (!revealed) {
        ctx.save();
        ctx.fillStyle = 'rgba(13, 19, 34, 0.88)';
        ctx.strokeStyle = '#2d395c';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(reg.mapX - 38, reg.mapY - 22, 76, 44, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#6f7ea6';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('???', reg.mapX, reg.mapY + 1);
        ctx.fillStyle = '#4f5c80';
        ctx.font = '8px monospace';
        ctx.fillText('UNCHARTED', reg.mapX, reg.mapY + 15);
        ctx.restore();
        return;
      }

      const visited = !!opts.visitedRegions?.has(rid);
      const isNext = !!opts.nextFrontierRegions?.has(rid);
      const isCur = rid === opts.curRegion;
      const isSel = rid === opts.selectedRegion;
      const isQuestTarget = opts.activeQuestRegion === rid;
      const isHovered = hoveredBox?.id === rid;
      const elemCol = opts.elemColors?.[reg.elemThreat]?.color || reg.palette.accent;
      const elemName = opts.elemColors?.[reg.elemThreat]?.name || reg.elemThreat;

      hitBoxes.push({
        id: rid,
        kind: 'region',
        x: reg.mapX,
        y: reg.mapY,
        r: 28,
        title: `${reg.name} (${reg.act})`,
        subtitle: `Lv ${reg.minLvl}+ · Boss: ${reg.bossName} · ${elemName}`,
        accent: reg.palette.accent
      });

      // Active Story Quest pulsing halo
      if (isQuestTarget) {
        const pulse = (nowSec * 1.4) % 1;
        ctx.save();
        ctx.strokeStyle = '#38bdf8';
        ctx.globalAlpha = (1 - pulse) * 0.78;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(reg.mapX, reg.mapY, 26 + pulse * 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (isSel || isCur || isHovered) {
        const hCol = isSel ? '#f2c14e' : isCur ? '#54d17a' : '#e2e8f0';
        ctx.save();
        ctx.strokeStyle = hCol;
        ctx.lineWidth = isSel ? 2.5 : 1.8;
        ctx.strokeRect(reg.mapX - 27, reg.mapY - 27, 54, 54);
        ctx.restore();
      }

      // Square beveled medallion
      ctx.fillStyle = '#090b14';
      ctx.fillRect(reg.mapX - 23, reg.mapY - 23, 46, 46);
      ctx.fillStyle = visited ? reg.palette.floorFill : '#141928';
      ctx.strokeStyle = isNext ? '#ffe066' : reg.palette.accent;
      ctx.lineWidth = 2;
      ctx.fillRect(reg.mapX - 21, reg.mapY - 21, 42, 42);
      ctx.strokeRect(reg.mapX - 21, reg.mapY - 21, 42, 42);

      drawRegionEmblem(ctx, rid, reg.mapX, reg.mapY, reg.palette.accent);

      // Nameplate
      ctx.font = 'bold 10px monospace';
      const tw = Math.max(96, ctx.measureText(reg.name).width + 16);
      ctx.fillStyle = 'rgba(10, 14, 26, 0.92)';
      ctx.strokeStyle = isNext ? '#f2c14e' : '#3a4668';
      ctx.lineWidth = 1;
      ctx.fillRect(reg.mapX - tw * 0.5, reg.mapY + 25, tw, 15);
      ctx.strokeRect(reg.mapX - tw * 0.5, reg.mapY + 25, tw, 15);
      ctx.fillStyle = isNext ? '#ffe599' : '#eef2fa';
      ctx.textAlign = 'center';
      ctx.fillText(reg.name, reg.mapX, reg.mapY + 36);

      ctx.fillStyle = elemCol;
      ctx.font = '9px monospace';
      ctx.fillText(isNext ? `NEXT ACT · Lv ${reg.minLvl}+` : `Lv ${reg.minLvl}+ · ${elemName}`, reg.mapX, reg.mapY + 50);

      if (opts.clearedActs?.[rid]) {
        ctx.fillStyle = '#54d17a';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('CLEARED ✓', reg.mapX, reg.mapY - 29);
      } else if (isQuestTarget) {
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('◆ CHRONICLE', reg.mapX, reg.mapY - 29);
      } else {
        ctx.fillStyle = isNext ? '#ff9a47' : '#54d17a';
        ctx.font = 'bold 9px monospace';
        ctx.fillText(isNext ? 'LOCKED' : 'UNLOCKED', reg.mapX, reg.mapY - 29);
      }

      if (opts.inRun && isCur) {
        ctx.fillStyle = '#090b14';
        ctx.fillRect(reg.mapX + 15, reg.mapY - 35, 28, 13);
        ctx.strokeStyle = '#54d17a';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(reg.mapX + 15, reg.mapY - 35, 28, 13);
        ctx.fillStyle = '#54d17a';
        ctx.font = 'bold 8px monospace';
        ctx.fillText('YOU', reg.mapX + 29, reg.mapY - 25.5);
      }
    });

    // Co-op Party Pins
    if (opts.coopPins && opts.coopPins.length) {
      opts.coopPins.forEach((pin, idx) => {
        const reg = pin.regionId && REGIONS[pin.regionId] ? REGIONS[pin.regionId] : null;
        const px = reg ? reg.mapX - 24 + idx * 14 : 64 + idx * 14;
        const py = reg ? reg.mapY - 30 : 152;
        ctx.fillStyle = '#090b14';
        ctx.fillRect(px - 6, py - 6, 12, 12);
        ctx.fillStyle = pin.color || '#38bdf8';
        ctx.fillRect(px - 4, py - 4, 8, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px - 2, py - 2, 3, 3);
      });
    }

    // Bottom 4 Ascendancy Rites strip
    TRIAL_CONFIGS.forEach((tr, ti) => {
      const tx = 140 + ti * 225;
      const ty = 332;
      const cleared = (opts.clearedTrials || 0) >= tr.tier;
      const ready = ((opts.heroLvl || 1) >= tr.reqLvl || !!opts.sandboxActive) && (opts.clearedTrials || 0) === tr.tier - 1;
      const trialId = `trial_${tr.tier}`;
      const isHovered = hoveredBox?.id === trialId;

      hitBoxes.push({
        id: trialId,
        kind: 'trial',
        x: tx,
        y: ty,
        r: 0,
        w: 196,
        h: 40,
        tier: tr.tier,
        title: tr.name,
        subtitle: cleared ? 'Ascendancy Rite Cleared' : ready ? 'Click to enter Rite Rift' : `Requires Hero Lv ${tr.reqLvl}`,
        accent: cleared ? '#54d17a' : ready ? '#ff9a47' : '#6f7ea6'
      });

      const borderCol = isHovered ? '#ffe066' : cleared ? '#54d17a' : ready ? '#ff9a47' : '#3d4766';
      const fillCol = cleared ? '#162820' : ready ? '#321e14' : '#141826';
      ctx.fillStyle = fillCol;
      ctx.strokeStyle = borderCol;
      ctx.lineWidth = isHovered ? 2.4 : 1.8;
      ctx.fillRect(tx - 96, ty - 18, 192, 36);
      ctx.strokeRect(tx - 96, ty - 18, 192, 36);

      ctx.fillStyle = cleared ? '#54d17a' : ready ? '#ff9a47' : '#98a1bd';
      ctx.font = 'bold 10.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`Rite ${tr.tier} · Lv ${tr.reqLvl}+ ${cleared ? '✓' : ready ? 'READY' : 'LOCKED'}`, tx, ty - 2);
      ctx.fillStyle = '#c2c8db';
      ctx.font = '9.5px monospace';
      ctx.fillText(tr.name, tx, ty + 11);
    });
  };

  let lastTs = performance.now();
  const drawFrame = (now: number) => {
    if (disposed || !ctx) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    const nowSec = now * 0.001;

    syncViewportSize();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#060a13';
    ctx.fillRect(0, 0, viewW, viewH);

    ctx.save();
    ctx.translate(viewW * 0.5 + panX, viewH * 0.5 + panY);
    ctx.scale(scale, scale);
    ctx.translate(-logicalW * 0.5, -logicalH * 0.5);

    ctx.drawImage(staticCanvas, 0, 0, logicalW, logicalH);

    // Subtle weather motes (fixed pool, 0 allocations)
    const moteCol =
      opts.mode === 'zone' && opts.regionId && REGIONS[opts.regionId]
        ? REGIONS[opts.regionId].palette.particle
        : '#a5c4f5';
    ctx.strokeStyle = moteCol;
    ctx.lineWidth = 1;
    for (let i = 0; i < motes.length; i++) {
      const m = motes[i];
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y > logicalH + 10) {
        m.y = -10;
        m.x = Math.random() * (logicalW + 60);
      }
      if (m.x < -20) m.x = logicalW + 10;
      ctx.globalAlpha = m.alpha;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x + m.vx * 0.09, m.y + m.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (opts.mode === 'zone') renderZoneDynamic(nowSec);
    else renderAtlasDynamic(nowSec);

    ctx.restore();

    // Floating hover tooltip (screen-space, clamped cleanly inside viewport)
    if (hoveredBox) {
      ctx.font = 'bold 11px monospace';
      const w1 = ctx.measureText(hoveredBox.title).width;
      ctx.font = '10px monospace';
      const w2 = ctx.measureText(hoveredBox.subtitle).width;
      const boxW = Math.min(viewW - 16, Math.min(310, Math.max(w1, w2) + 20));
      const boxH = 40;
      const bx = Math.max(8, Math.min(viewW - boxW - 8, hoverScreenX + 14));
      const by = Math.max(8, Math.min(viewH - boxH - 8, hoverScreenY - 46));
      ctx.fillStyle = 'rgba(8, 11, 20, 0.94)';
      ctx.strokeStyle = hoveredBox.accent;
      ctx.lineWidth = 1.5;
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeRect(bx, by, boxW, boxH);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(hoveredBox.title, bx + 9, by + 16, boxW - 18);
      ctx.fillStyle = '#b6c2de';
      ctx.font = '10px monospace';
      ctx.fillText(hoveredBox.subtitle, bx + 9, by + 31, boxW - 18);
    }

    rafId = requestAnimationFrame(drawFrame);
  };

  const toLogicalCoords = (clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const lx = (sx - viewW * 0.5 - panX) / scale + logicalW * 0.5;
    const ly = (sy - viewH * 0.5 - panY) / scale + logicalH * 0.5;
    return { sx, sy, lx, ly };
  };

  const hitTest = (lx: number, ly: number): HitBox | null => {
    for (let i = hitBoxes.length - 1; i >= 0; i--) {
      const b = hitBoxes[i];
      if (b.w && b.h) {
        if (Math.abs(lx - b.x) <= b.w * 0.5 && Math.abs(ly - b.y) <= b.h * 0.5) return b;
      } else if (Math.hypot(lx - b.x, ly - b.y) <= b.r * (viewW < 620 ? 1.25 : 1)) {
        return b;
      }
    }
    return null;
  };

  const onPointerDown = (ev: PointerEvent) => {
    activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (activePointers.size === 1) {
      dragging = true;
      dragDist = 0;
      dragStartX = ev.clientX;
      dragStartY = ev.clientY;
      dragPanX = panX;
      dragPanY = panY;
      canvas.style.cursor = 'grabbing';
    } else if (activePointers.size === 2) {
      dragging = false;
      const pts = Array.from(activePointers.values());
      prevPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
    try {
      canvas.setPointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
  };

  const onPointerMove = (ev: PointerEvent) => {
    if (activePointers.has(ev.pointerId)) {
      activePointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    }
    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (prevPinchDist && prevPinchDist > 8) {
        scale = scale * (dist / prevPinchDist);
        clampCamera();
      }
      prevPinchDist = dist;
      hoveredBox = null;
      return;
    }
    const { sx, sy, lx, ly } = toLogicalCoords(ev.clientX, ev.clientY);
    hoverScreenX = sx;
    hoverScreenY = sy;
    if (dragging) {
      const dx = ev.clientX - dragStartX;
      const dy = ev.clientY - dragStartY;
      dragDist = Math.hypot(dx, dy);
      panX = dragPanX + dx;
      panY = dragPanY + dy;
      clampCamera();
      return;
    }
    if (ev.pointerType !== 'touch') {
      hoveredBox = hitTest(lx, ly);
      canvas.style.cursor = hoveredBox ? 'pointer' : 'grab';
    }
  };

  const onPointerUp = (ev: PointerEvent) => {
    activePointers.delete(ev.pointerId);
    if (activePointers.size < 2) prevPinchDist = null;
    if (!dragging && activePointers.size === 0) return;
    if (activePointers.size === 0) {
      dragging = false;
      const { lx, ly } = toLogicalCoords(ev.clientX, ev.clientY);
      const tapped = hitTest(lx, ly);
      hoveredBox = ev.pointerType === 'touch' ? null : tapped;
      canvas.style.cursor = tapped ? 'pointer' : 'grab';
      if (dragDist < 8 && tapped) {
        if (tapped.kind === 'harbor' && opts.onSelectHarbor) opts.onSelectHarbor();
        else if (tapped.kind === 'region' && opts.onSelectRegion) opts.onSelectRegion(tapped.id as RegionId);
        else if (tapped.kind === 'zone' && opts.onSelectZone) opts.onSelectZone(tapped.id);
        else if (tapped.kind === 'trial' && tapped.tier && opts.onSelectTrial) opts.onSelectTrial(tapped.tier);
      }
    }
  };

  const onWheel = (ev: WheelEvent) => {
    ev.preventDefault();
    const factor = ev.deltaY < 0 ? 1.12 : 0.9;
    scale = scale * factor;
    clampCamera();
  };

  const onPointerLeave = () => {
    if (activePointers.size === 0) {
      dragging = false;
      hoveredBox = null;
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  rafId = requestAnimationFrame(drawFrame);

  return {
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('wheel', onWheel);
    },
    resetView: () => {
      scale = computeDefaultScale(viewW, viewH);
      panX = 0;
      panY = 0;
      clampCamera();
    },
    zoomIn: () => {
      scale *= 1.18;
      clampCamera();
    },
    zoomOut: () => {
      scale *= 0.85;
      clampCamera();
    }
  };
}
