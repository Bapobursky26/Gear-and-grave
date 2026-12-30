/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — 3/4 Isometric Top-Down Art Pipeline & Y-Sorted World Renderer
 *
 * Enforces measurable art rules:
 * 1. Unified top-left key lighting + mandatory elliptical ground shadows under all entities/props.
 * 2. True 3/4 top-down proportions (visible top crown/shoulders + front body + material contrast).
 * 3. Locked per-biome palettes with textured flagstones, trim, cracks, wet puddles, and mosaics.
 * 4. Automatic wall/pillar occlusion fade when player or combat telegraphs pass behind tall geometry.
 * 5. Dedicated 3/4 raid-only Cistern enemies & multi-phase boss sculptures (zero side-view skews).
 */

import {
  ISO_ELLIPSE_Y,
  type IsoBiomePalette,
  type IsoDecal,
  type IsoProp,
  type IsoSolid,
  type WorldPos
} from './isoWorld';
import { normalizeCisternEnemyKind } from './raidAndTriumphs';
import { ACT_VISUAL_THEMES, type IsoZoneCorridor, type IsoZoneRoom } from './isoZoneGen';
import {
  RACES,
  type RaceId,
  type HairStyleId,
  type FaceDetailId,
  type BackStyleId,
  type AuraStyleId
} from './racesAndAppearance';

import { activeRenderPerf } from './perfBudgets';
import {
  ORTHO_SHADOW_DX,
  ORTHO_SHADOW_DY,
  drawDimetricDiamondTile,
  drawElevationZonesStatic,
  computeBipedFootIK,
  solveTwoBoneIK2D,
  type IsoElevationZone,
  type IsoStairZone
} from './isoProjectionAndLighting';
import {
  applyPbrFloorOverlays,
  drawPlanarPuddleReflection,
  getSoftShadowSprite,
  type PbrSurfaceStyle,
  type PlanarReflectionAnchor
} from './pbrSurfaceEngine';
import {
  applyTextureSplatting,
  drawWfcArchitecturalOverlay
} from './advancedGraphicsEngine';

import {
  drawIsoNpcDetailed,
  drawIsoVowShrine,
  drawIsoCaptiveNpc
} from './isoNpcRenderer';
export { drawIsoVowShrine, drawIsoCaptiveNpc };

export interface IsoDrawable {
  sortY: number;
  elevY?: number;
  draw: (g: CanvasRenderingContext2D) => void;
}

const _tintHexCache = new Map<string, string>();
function tintHex(hex: string, delta: number): string {
  if (!hex || hex[0] !== '#') return hex || '#94a3b8';
  const key = `${hex}:${delta}`;
  const hit = _tintHexCache.get(key);
  if (hit) return hit;
  let r = 148;
  let gr = 163;
  let b = 184;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    gr = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length >= 7) {
    r = parseInt(hex.slice(1, 3), 16);
    gr = parseInt(hex.slice(3, 5), 16);
    b = parseInt(hex.slice(5, 7), 16);
  }
  if (!Number.isFinite(r) || !Number.isFinite(gr) || !Number.isFinite(b)) return hex;
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const out = `#${clamp(r + delta).toString(16).padStart(2, '0')}${clamp(gr + delta).toString(16).padStart(2, '0')}${clamp(b + delta).toString(16).padStart(2, '0')}`;
  if (_tintHexCache.size >= 2048) _tintHexCache.clear();
  _tintHexCache.set(key, out);
  return out;
}

// Reusable single-buffer offscreen static floor cache (zero memory growth across zone switches)
interface FloorCacheState {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
  key: string;
  originX: number;
  originY: number;
  w: number;
  h: number;
  isMultiRoom: boolean;
}
const _floorCache: FloorCacheState = {
  canvas: null,
  ctx: null,
  key: '',
  originX: 0,
  originY: 0,
  w: 0,
  h: 0,
  isMultiRoom: false
};

// Reusable offscreen minimap cache refreshed at 5-8 Hz instead of 60 Hz
interface MinimapCacheState {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null;
  w: number;
  h: number;
  lastRenderMs: number;
  lastKey: string;
}
const _minimapCache: MinimapCacheState = {
  canvas: null,
  ctx: null,
  w: 0,
  h: 0,
  lastRenderMs: 0,
  lastKey: ''
};
const _minimapRoomById = new Map<number, IsoZoneRoom>();
const _minimapDiscoveredRooms: IsoZoneRoom[] = [];

/** Clears offscreen floor & minimap caches on zone transitions so heap stays flat over long sessions. */
export function clearIsoRendererCaches(): void {
  _floorCache.key = '';
  _minimapCache.lastKey = '';
  _minimapCache.lastRenderMs = 0;
  _minimapRoomById.clear();
  _minimapDiscoveredRooms.length = 0;
}

function ensureOffscreenCanvas(
  holder: { canvas: HTMLCanvasElement | null; ctx: CanvasRenderingContext2D | null },
  w: number,
  h: number
): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  const iw = Math.max(1, Math.ceil(w));
  const ih = Math.max(1, Math.ceil(h));
  if (!holder.canvas) {
    holder.canvas = document.createElement('canvas');
    holder.canvas.width = iw;
    holder.canvas.height = ih;
    holder.ctx = holder.canvas.getContext('2d');
  } else if (holder.canvas.width !== iw || holder.canvas.height !== ih) {
    holder.canvas.width = iw;
    holder.canvas.height = ih;
    holder.ctx = holder.canvas.getContext('2d');
  }
  return holder.ctx;
}

/** Draws a 3-stage soft directional shadow: wide soft penumbra + directional cast shadow + tight Contact AO core. */
export function drawIsoShadow(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  z = 0,
  alpha = 0.48
): void {
  const scale = Math.max(0.42, 1 - z * 0.008);
  const rX = Math.max(3, rx * scale);
  const rY = Math.max(2, rX * ISO_ELLIPSE_Y);
  const prevAlpha = g.globalAlpha;

  const softCast = getSoftShadowSprite('dark');
  const softContact = getSoftShadowSprite('contact');

  if (activeRenderPerf.budget.shadowMode === 'full' && softCast && softContact) {
    // Unified top-left key light -> bottom-right soft directional penumbra
    const castOffX = 3.2 + Math.min(14, z * ORTHO_SHADOW_DX * 1.25);
    const castOffY = 1.9 + Math.min(9, z * ORTHO_SHADOW_DY * 1.25);

    // Stage 1: Wide diffused sky penumbra halo (eliminates razor-hard ellipse cutoffs)
    const penW = rX * 2.95;
    const penH = rY * 2.65;
    g.globalAlpha = prevAlpha * alpha * 0.42 * scale;
    g.drawImage(softCast, x + castOffX * 1.15 - penW * 0.5, y + castOffY * 1.15 - penH * 0.5, penW, penH);

    // Stage 2: Elongated orthographic directional cast shadow body
    const dirW = rX * 2.25;
    const dirH = rY * 1.95;
    g.globalAlpha = prevAlpha * alpha * 0.62 * scale;
    g.drawImage(softCast, x + castOffX * 0.72 - dirW * 0.5, y + castOffY * 0.72 - dirH * 0.5, dirW, dirH);

    // Stage 3: Tight grounded Ambient Occlusion contact core directly beneath feet/bases
    if (z < 18) {
      const aoFade = 1 - z / 18;
      const aoW = rX * 1.48;
      const aoH = rY * 1.32;
      g.globalAlpha = prevAlpha * Math.min(0.8, alpha * 1.15) * aoFade;
      g.drawImage(softContact, x - aoW * 0.5, y + 0.5 - aoH * 0.5, aoW, aoH);
    }
  } else if (softCast) {
    const sw = rX * 2.4;
    const sh = rY * 2.2;
    g.globalAlpha = prevAlpha * alpha * 0.85 * scale;
    g.drawImage(softCast, x + 2.5 - sw * 0.5, y + 1.5 - sh * 0.5, sw, sh);
  } else {
    g.globalAlpha = prevAlpha * alpha * scale;
    g.fillStyle = '#040810';
    g.beginPath();
    g.ellipse((x + 2.5) | 0, (y + 1.5) | 0, rX, rY, 0, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = prevAlpha;
}

/**
 * Renders a richly textured 3/4 isometric floor with staggered flagstones, diamond trim inlay,
 * biome mortar lines, puddles, timber decks, rugs, cracks, and mosaics (never a flat blank plane!).
 */
export function drawIsoArenaFloor(
  g: CanvasRenderingContext2D,
  ww: number,
  wh: number,
  pal: IsoBiomePalette,
  decals: IsoDecal[],
  t: number,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  zoneOpts?: {
    rooms?: IsoZoneRoom[];
    corridors?: IsoZoneCorridor[];
    actThemeId?: string;
    elevations?: IsoElevationZone[];
    stairs?: IsoStairZone[];
    reflectionAnchors?: PlanarReflectionAnchor[];
  }
): void {
  // Deep void backdrop outside arena bounds
  g.fillStyle = pal.voidBg;
  g.fillRect(camX - 48, camY - 48, viewW + 96, viewH + 96);

  // MULTI-ROOM PROCEDURAL ZONE RENDERING (PoE / Diablo interconnected rooms + outdoor sky strips!)
  const rooms = zoneOpts?.rooms;
  const corridors = zoneOpts?.corridors;
  const elevations = zoneOpts?.elevations;
  const stairs = zoneOpts?.stairs;
  const hasRooms = Array.isArray(rooms) && rooms.length > 0;

  // Compute static floor cache key & reuse baked offscreen buffer to avoid ~1,800 tile draws per frame!
  const firstDecal = decals.length > 0 ? decals[0] : null;
  const lastDecal = decals.length > 0 ? decals[decals.length - 1] : null;
  const firstRoom = hasRooms ? rooms![0] : null;
  const staticFloorKey = `${pal.id}|${zoneOpts?.actThemeId || ''}|${ww}x${wh}|d${decals.length}:${firstDecal ? `${firstDecal.x},${firstDecal.y}` : ''}:${lastDecal ? `${lastDecal.x},${lastDecal.y}` : ''}|r${hasRooms ? rooms!.length : 0}:${firstRoom ? `${firstRoom.x},${firstRoom.y}` : ''}|c${corridors ? corridors.length : 0}|e${elevations ? elevations.length : 0}s${stairs ? stairs.length : 0}|${activeRenderPerf.preset}`;

  // Fast path: Single-chamber arenas (Hub, Sanctum, Boss, Cistern, Side Room) baked once per zone!
  if (!hasRooms && ww <= 2200 && wh <= 1500) {
    const canCache = typeof document !== 'undefined';
    if (canCache) {
      let cacheHit = _floorCache.key === staticFloorKey && _floorCache.canvas && !_floorCache.isMultiRoom;
      if (!cacheHit) {
        const bgCtx = ensureOffscreenCanvas(_floorCache, ww, wh);
        if (bgCtx) {
          _floorCache.key = staticFloorKey;
          _floorCache.originX = 0;
          _floorCache.originY = 0;
          _floorCache.w = ww;
          _floorCache.h = wh;
          _floorCache.isMultiRoom = false;
          bgCtx.clearRect(0, 0, ww, wh);
          bakeSingleChamberStaticFloor(bgCtx, ww, wh, pal, decals, elevations, stairs);
          cacheHit = true;
        }
      }
      if (cacheHit && _floorCache.canvas) {
        const sx = Math.max(0, Math.floor(camX - 8));
        const sy = Math.max(0, Math.floor(camY - 8));
        const sw = Math.min(ww - sx, Math.ceil(viewW + 16));
        const sh = Math.min(wh - sy, Math.ceil(viewH + 16));
        if (sw > 0 && sh > 0) {
          g.drawImage(_floorCache.canvas, sx, sy, sw, sh, sx, sy, sw, sh);
        }
        drawAnimatedDecalsOnly(g, pal, decals, t, camX, camY, viewW, viewH, zoneOpts?.reflectionAnchors);
        return;
      }
    }
  }

  if (hasRooms) {
    const theme = ACT_VISUAL_THEMES[zoneOpts?.actThemeId || pal.id] || ACT_VISUAL_THEMES.whisperwood;

    // 1. Subtle outer-void biome atmosphere (canopy shadows / water shimmer / magma glow / prism stars)
    g.save();
    if (theme.borderKind === 'magma_chasm') {
      const mg = g.createRadialGradient(camX + viewW * 0.5, camY + viewH * 0.5, 40, camX + viewW * 0.5, camY + viewH * 0.5, viewW * 0.7);
      mg.addColorStop(0, 'rgba(234, 88, 12, 0.14)');
      mg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = mg;
      g.fillRect(camX - 32, camY - 32, viewW + 64, viewH + 64);
    } else if (theme.borderKind === 'canal_quay' || theme.borderKind === 'spillway_cliff') {
      if (theme.id === 'cistern_reliquary') {
        // Deep Abyssal Drowned Cathedral-Machine Reservoir: DSC submerged mega-ribs + Vow inverted pyramid monoliths
        const abG = g.createLinearGradient(0, camY - 32, 0, camY + viewH + 32);
        abG.addColorStop(0, '#01050b');
        abG.addColorStop(0.48, pal.waterDeep || '#061928');
        abG.addColorStop(1, '#020811');
        g.fillStyle = abG;
        g.fillRect(camX - 32, camY - 32, viewW + 64, viewH + 64);

        // Submerged brutalist pyramid monoliths & distant rotating turbine silhouettes in the deep void
        const pStep = 240;
        const startPX = Math.floor((camX - 120) / pStep) * pStep;
        const startPY = Math.floor((camY - 90) / 220) * 220;
        for (let py = startPY; py < camY + viewH + 220; py += 220) {
          for (let px = startPX; px < camX + viewW + 240; px += pStep) {
            const hIdx = Math.abs((px * 17 + py * 31) | 0) % 3;
            if (hIdx === 0) {
              // Inverted obsidian pyramid wedge fading into the depths
              g.fillStyle = 'rgba(8, 22, 36, 0.56)';
              g.beginPath();
              g.moveTo(px - 44, py - 88);
              g.lineTo(px + 44, py - 88);
              g.lineTo(px, py + 34);
              g.closePath();
              g.fill();
              g.strokeStyle = 'rgba(212, 168, 79, 0.14)';
              g.lineWidth = 1.2;
              g.stroke();
            } else if (hIdx === 1) {
              // Sunken DSC cryo-turbine ring ghost
              g.strokeStyle = 'rgba(56, 189, 248, 0.12)';
              g.lineWidth = 3;
              g.beginPath();
              g.arc(px, py - 30, 52, 0, Math.PI * 2);
              g.stroke();
              g.lineWidth = 1.2;
              for (let s = 0; s < 6; s++) {
                const sa = t * 0.14 + (s * Math.PI) / 3;
                g.beginPath();
                g.moveTo(px + Math.cos(sa) * 14, py - 30 + Math.sin(sa) * 14);
                g.lineTo(px + Math.cos(sa) * 50, py - 30 + Math.sin(sa) * 50);
                g.stroke();
              }
            }
          }
        }

        // Distant receding drowned aqueduct arches & buttresses
        const colStep = 148;
        const startColX = Math.floor((camX - 80) / colStep) * colStep;
        const baseRowY = Math.floor((camY - 60) / 180) * 180;
        g.fillStyle = '#071c2b';
        g.globalAlpha = 0.44;
        for (let ay = baseRowY; ay < camY + viewH + 180; ay += 180) {
          for (let ax = startColX; ax < camX + viewW + 150; ax += colStep) {
            g.fillRect(ax - 10, ay - 96, 20, 128);
            g.beginPath();
            g.arc(ax + colStep * 0.5, ay - 88, colStep * 0.42, Math.PI, 0);
            g.lineWidth = 7;
            g.strokeStyle = '#092336';
            g.stroke();
          }
        }
        // Subtle water-caustic shimmer lines across the deep reservoir
        g.strokeStyle = pal.accentGlow;
        g.globalAlpha = 0.13;
        g.lineWidth = 1.2;
        const startY = Math.floor((camY - 24) / 38) * 38;
        for (let wy = startY; wy < camY + viewH + 38; wy += 38) {
          const off = Math.sin(t * 1.25 + wy * 0.045) * 16;
          for (let wx = Math.floor((camX - 60) / 120) * 120; wx < camX + viewW + 120; wx += 120) {
            g.beginPath();
            g.moveTo(wx + off, wy);
            g.quadraticCurveTo(wx + 32 + off, wy - 3 * Math.sin(t + wx * 0.02), wx + 64 + off, wy);
            g.stroke();
          }
        }
      } else {
        g.fillStyle = pal.waterDeep;
        g.globalAlpha = 0.55;
        g.fillRect(camX - 32, camY - 32, viewW + 64, viewH + 64);
        g.strokeStyle = pal.accentGlow;
        g.globalAlpha = 0.14;
        g.lineWidth = 1;
        const startY = Math.floor((camY - 20) / 34) * 34;
        for (let wy = startY; wy < camY + viewH + 34; wy += 34) {
          const off = Math.sin(t * 1.4 + wy * 0.05) * 12;
          g.beginPath();
          g.moveTo(camX - 20 + off, wy);
          g.lineTo(camX + viewW + 20 + off, wy);
          g.stroke();
        }
      }
    } else if (theme.borderKind === 'trees' || theme.borderKind === 'bog_mist') {
      g.fillStyle = theme.borderKind === 'trees' ? '#0b1711' : '#0b1409';
      g.fillRect(camX - 32, camY - 32, viewW + 64, viewH + 64);
    }
    g.restore();

    // Sliding-window offscreen cache for multi-room floor slabs + static decals (95%+ frames = 1 drawImage!)
    const padX = 160;
    const padY = 128;
    const reqW = Math.ceil(viewW + padX * 2);
    const reqH = Math.ceil(viewH + padY * 2);
    const canMultiCache = typeof document !== 'undefined' && reqW <= 1800 && reqH <= 1200;
    if (canMultiCache) {
      const margin = 12;
      const inBounds =
        _floorCache.key === staticFloorKey &&
        _floorCache.isMultiRoom &&
        _floorCache.canvas &&
        camX >= _floorCache.originX + margin &&
        camY >= _floorCache.originY + margin &&
        camX + viewW <= _floorCache.originX + _floorCache.w - margin &&
        camY + viewH <= _floorCache.originY + _floorCache.h - margin;
      if (!inBounds) {
        const bgCtx = ensureOffscreenCanvas(_floorCache, reqW, reqH);
        if (bgCtx) {
          const origX = Math.floor(camX - padX);
          const origY = Math.floor(camY - padY);
          _floorCache.key = staticFloorKey;
          _floorCache.originX = origX;
          _floorCache.originY = origY;
          _floorCache.w = reqW;
          _floorCache.h = reqH;
          _floorCache.isMultiRoom = true;
          bgCtx.clearRect(0, 0, reqW, reqH);
          bgCtx.save();
          bgCtx.translate(-origX, -origY);
          drawMultiRoomStaticSlabsAndDecals(
            bgCtx,
            pal,
            theme,
            rooms!,
            corridors,
            decals,
            origX,
            origY,
            reqW,
            reqH,
            elevations,
            stairs
          );
          bgCtx.restore();
        }
      }
      if (_floorCache.canvas && _floorCache.key === staticFloorKey && _floorCache.isMultiRoom) {
        g.drawImage(_floorCache.canvas, _floorCache.originX, _floorCache.originY);
        drawAnimatedDecalsOnly(g, pal, decals, t, camX, camY, viewW, viewH, zoneOpts?.reflectionAnchors);
        return;
      }
    }

    // Helper: draw one styled room or corridor slab clipped cleanly to its floor bounds
    const drawStyledFloorSlab = (
      rx: number,
      ry: number,
      rw: number,
      rh: number,
      outdoor: boolean,
      isBridge = false,
      role?: string
    ) => {
      if (rx + rw < camX - 64 || rx > camX + viewW + 64 || ry + rh < camY - 84 || ry > camY + viewH + 64) return;
      g.save();

      // Open-air Sky / Horizon Rim Strip along north edge of Outdoor Rooms!
      if (outdoor && !isBridge) {
        const skyH = 44;
        const sg = g.createLinearGradient(rx, ry - skyH, rx, ry + 10);
        sg.addColorStop(0, theme.skyTop);
        sg.addColorStop(0.72, theme.skyHorizon);
        sg.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = sg;
        g.fillRect(rx - 14, ry - skyH, rw + 28, skyH + 12);

        // Distant silhouette skyline/canopy ridge along horizon
        g.fillStyle = pal.voidBg;
        g.globalAlpha = 0.52;
        for (let sx = rx - 8; sx < rx + rw + 8; sx += 26) {
          const h = 8 + (((sx * 37) >>> 0) % 14);
          if (theme.borderKind === 'trees') {
            g.beginPath();
            g.arc(sx + 10, ry - 4, 10 + (h % 6), Math.PI, Math.PI * 2);
            g.fill();
          } else {
            g.fillRect(sx, ry - h, 20, h);
          }
        }
        // Subtle sunlit/moonlit diagonal atmospheric shafts in outdoor clearings
        g.globalAlpha = 0.14;
        g.fillStyle = theme.skyHorizon;
        const drift = Math.sin(t * 0.45 + rx * 0.01) * 14;
        g.beginPath();
        g.moveTo(rx + rw * 0.18 + drift, ry - skyH);
        g.lineTo(rx + rw * 0.34 + drift, ry - skyH);
        g.lineTo(rx + rw * 0.56 + drift, ry + rh * 0.55);
        g.lineTo(rx + rw * 0.38 + drift, ry + rh * 0.55);
        g.closePath();
        g.fill();
        g.globalAlpha = 1;
      }

      // Drop-lip thickness below slab so rooms float above water/chasm/void with 3D depth
      if (theme.id === 'cistern_reliquary') {
        const lipH = 18;
        g.fillStyle = '#08151f';
        g.fillRect(rx, ry + rh, rw, lipH);
        // Carved submerged stone undercroft pilaster ribs
        g.fillStyle = '#122938';
        for (let px = rx + 10; px < rx + rw - 10; px += 28) {
          g.fillRect(px, ry + rh, 6, lipH);
        }
        // Subtle waterline turquoise foam rim at bottom of stone piers
        g.fillStyle = 'rgba(127, 224, 255, 0.24)';
        g.fillRect(rx, ry + rh + lipH - 2, rw, 2);
        g.fillStyle = '#b88844';
        g.fillRect(rx, ry + rh, rw, 1.5);
      } else {
        g.fillStyle = pal.wallSide;
        g.fillRect(rx, ry + rh, rw, 10);
      }

      // Clip tiled pattern inside slab
      g.beginPath();
      g.rect(rx, ry, rw, rh);
      g.clip();

      if (isBridge) {
        g.fillStyle = '#473322';
        g.fillRect(rx, ry, rw, rh);
        g.fillStyle = '#60452e';
        const horiz = rw >= rh;
        if (horiz) {
          for (let px = rx + 2; px < rx + rw; px += 10) {
            g.fillRect(px, ry + 2, 8, rh - 4);
          }
        } else {
          for (let py = ry + 2; py < ry + rh; py += 10) {
            g.fillRect(rx + 2, py, rw - 4, 8);
          }
        }
        g.strokeStyle = '#8b6848';
        g.lineWidth = 2;
        g.strokeRect(rx + 1, ry + 1, rw - 2, rh - 2);
        g.restore();
        return;
      }

      // Base mortar / earth fill
      const fs = theme.floorStyle;
      g.fillStyle =
        fs === 'dirt_path' && outdoor
          ? '#1e2c1d'
          : fs === 'bog_boardwalk'
            ? '#172214'
            : fs === 'iron_grate'
              ? '#1b1617'
              : pal.mortar;
      g.fillRect(rx, ry, rw, rh);

      const tileW = fs === 'iron_grate' ? 28 : fs === 'marble_quiet' ? 42 : 34;
      const tileH = fs === 'iron_grate' ? 22 : fs === 'marble_quiet' ? 30 : 24;
      const c0 = Math.max(Math.floor(rx / tileW) - 1, Math.floor((camX - tileW) / tileW));
      const c1 = Math.min(Math.ceil((rx + rw) / tileW) + 1, Math.ceil((camX + viewW + tileW) / tileW));
      const r0 = Math.max(Math.floor(ry / tileH) - 1, Math.floor((camY - tileH) / tileH));
      const r1 = Math.min(Math.ceil((ry + rh) / tileH) + 1, Math.ceil((camY + viewH + tileH) / tileH));

      for (let r = r0; r <= r1; r++) {
        const stagger = fs === 'iron_grate' || fs === 'marble_quiet' ? 0 : (r & 1) * (tileW >> 1);
        const ty = r * tileH;
        for (let c = c0; c <= c1; c++) {
          const tx = c * tileW + stagger;
          if (tx + tileW < rx || tx > rx + rw || ty + tileH < ry || ty > ry + rh) continue;
          const hash = ((c * 73856093) ^ (r * 19349663)) >>> 0;

          if (fs === 'dirt_path' && outdoor) {
            // Natural earthy orchard turf with cobbled path stones in the middle
            const cxDist = Math.abs(tx + tileW * 0.5 - (rx + rw * 0.5)) / Math.max(1, rw * 0.5);
            const cyDist = Math.abs(ty + tileH * 0.5 - (ry + rh * 0.5)) / Math.max(1, rh * 0.5);
            const onPath = Math.min(cxDist, cyDist) < 0.34;
            g.fillStyle = onPath ? ((hash & 1) ? '#2e382c' : '#263024') : (hash & 3) === 0 ? '#18281c' : '#1d2f21';
            g.fillRect(tx, ty, tileW, tileH);
            if (!onPath && hash % 5 === 0) {
              g.fillStyle = '#2d4d32';
              g.fillRect(tx + 6, ty + 8, 3, 5);
              g.fillRect(tx + 10, ty + 10, 2, 4);
            } else if (onPath && hash % 3 === 0) {
              g.fillStyle = 'rgba(255,255,255,0.06)';
              g.fillRect(tx + 3, ty + 3, tileW - 8, tileH - 8);
            }
          } else if (fs === 'iron_grate') {
            g.fillStyle = (hash & 1) ? pal.floorA : pal.floorB;
            g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
            if (hash % 4 === 0) {
              g.fillStyle = 'rgba(251, 146, 60, 0.16)';
              g.fillRect(tx + 5, ty + 5, tileW - 10, tileH - 10);
              g.fillStyle = '#2b2022';
              for (let gx = tx + 7; gx < tx + tileW - 5; gx += 5) {
                g.fillRect(gx, ty + 5, 2, tileH - 10);
              }
            }
            // Corner rivets
            g.fillStyle = 'rgba(255,255,255,0.12)';
            g.fillRect(tx + 2, ty + 2, 2, 2);
            g.fillRect(tx + tileW - 4, ty + 2, 2, 2);
          } else if (fs === 'prism_tile') {
            g.fillStyle = (hash & 3) === 0 ? pal.floorB : pal.floorA;
            g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
            if (hash % 5 === 0) {
              g.strokeStyle = 'rgba(127, 224, 255, 0.14)';
              g.lineWidth = 1;
              g.beginPath();
              g.moveTo(tx + tileW * 0.5, ty + 3);
              g.lineTo(tx + tileW - 4, ty + tileH * 0.5);
              g.lineTo(tx + tileW * 0.5, ty + tileH - 3);
              g.lineTo(tx + 4, ty + tileH * 0.5);
              g.closePath();
              g.stroke();
            }
          } else if (fs === 'marble_quiet') {
            g.fillStyle = (hash & 1) ? '#2f2e3d' : '#262533';
            g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
            g.strokeStyle = 'rgba(226, 217, 243, 0.08)';
            g.lineWidth = 1;
            g.strokeRect(tx + 3.5, ty + 3.5, tileW - 7, tileH - 7);
          } else if (theme.id === 'cistern_reliquary') {
            // Drowned Cathedral Flagstones: wet obsidian-jade slate, bronze mortar hairline, specular bevel, & drainage grates
            g.fillStyle = hash % 5 === 0 ? '#0c1d28' : (hash & 1) ? '#132a3a' : '#102330';
            g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
            // Subtle wet top-left bevel sheen
            g.fillStyle = 'rgba(155, 242, 234, 0.065)';
            g.fillRect(tx + 1, ty + 1, tileW - 2, 2);
            g.fillRect(tx + 1, ty + 1, 2, tileH - 2);
            // Recessed oxidized brass drainage grate or carved rune slab
            if (hash % 13 === 0) {
              g.strokeStyle = 'rgba(184, 136, 68, 0.26)';
              g.lineWidth = 1;
              g.strokeRect(tx + 5.5, ty + 4.5, tileW - 11, tileH - 9);
              g.fillStyle = '#07121a';
              for (let gx = tx + 8; gx < tx + tileW - 7; gx += 5) {
                g.fillRect(gx, ty + 6, 2, tileH - 12);
              }
            } else if (hash % 9 === 0) {
              g.fillStyle = 'rgba(45, 212, 191, 0.075)';
              g.beginPath();
              g.ellipse(tx + tileW * 0.5, ty + tileH * 0.5, 11, 5.5, 0, 0, Math.PI * 2);
              g.fill();
            }
          } else {
            g.fillStyle = (hash & 3) === 0 ? pal.floorB : pal.floorA;
            g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
            g.fillStyle = 'rgba(255,255,255,0.045)';
            g.fillRect(tx + 1, ty + 1, tileW - 2, 2);
            if (hash % 11 === 0) {
              g.fillStyle = pal.puddle;
              g.globalAlpha = 0.25;
              g.beginPath();
              g.ellipse(tx + tileW * 0.5, ty + tileH * 0.5, 11, 5.5, 0, 0, Math.PI * 2);
              g.fill();
              g.globalAlpha = 1;
            }
          }
        }
      }

      // Role floor border highlight (Cathedral bronze filigree coffered border in Cistern Reliquary)
      const roleCol =
        role === 'treasure'
          ? '#ffe066'
          : role === 'elite'
            ? '#ff5d6c'
            : role === 'exit'
              ? '#7fe0ff'
              : role === 'landmark'
                ? theme.propAccent
                : pal.wallHighlight;
      if (theme.id === 'cistern_reliquary') {
        g.strokeStyle = '#c9934c';
        g.globalAlpha = role === 'landmark' || role === 'exit' ? 0.45 : 0.26;
        g.lineWidth = 2;
        g.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);
        g.strokeStyle = roleCol;
        g.globalAlpha = role === 'landmark' || role === 'exit' ? 0.34 : 0.18;
        g.lineWidth = 1;
        g.strokeRect(rx + 7.5, ry + 7.5, Math.max(4, rw - 15), Math.max(4, rh - 15));
        if (role === 'landmark' || role === 'exit' || role === 'treasure') {
          g.fillStyle = '#d4a359';
          g.globalAlpha = 0.45;
          [
            [rx + 7, ry + 7],
            [rx + rw - 11, ry + 7],
            [rx + 7, ry + rh - 11],
            [rx + rw - 11, ry + rh - 11]
          ].forEach(([cxp, cyp]) => g.fillRect(cxp, cyp, 4, 4));
        }
      } else {
        g.strokeStyle = roleCol;
        g.globalAlpha = role === 'combat' || role === 'entrance' ? 0.18 : 0.34;
        g.lineWidth = 2;
        g.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);
      }

      // Subtle Act ambient light tint
      g.globalAlpha = 1;
      g.fillStyle = theme.lightTint;
      g.fillRect(rx, ry, rw, rh);
      g.restore();
    };

    // Draw corridors first, then rooms on top for seamless floor seams
    if (Array.isArray(corridors)) {
      for (let i = 0; i < corridors.length; i++) {
        const cor = corridors[i];
        drawStyledFloorSlab(cor.x, cor.y, cor.w, cor.h, cor.outdoor, Boolean(cor.isBridge));
      }
    }
    for (let i = 0; i < rooms.length; i++) {
      const rm = rooms[i];
      drawStyledFloorSlab(rm.x, rm.y, rm.w, rm.h, rm.outdoor, false, rm.role);
    }
  } else {
    // SINGLE-CHAMBER ARENA FLOOR (Hub, Astrolabe Sanctum, Boss Hall, Cistern Raid, Side Room)
    const tileW = 36;
    const tileH = 26;
    const startCol = Math.max(0, Math.floor((camX - tileW) / tileW));
    const endCol = Math.min(Math.ceil(ww / tileW), Math.ceil((camX + viewW + tileW) / tileW));
    const startRow = Math.max(0, Math.floor((camY - tileH) / tileH));
    const endRow = Math.min(Math.ceil(wh / tileH), Math.ceil((camY + viewH + tileH) / tileH));

    g.fillStyle = pal.mortar;
    g.fillRect(0, 0, ww, wh);

    for (let r = startRow; r < endRow; r++) {
      const stagger = (r & 1) * (tileW >> 1);
      const ty = r * tileH;
      for (let c = startCol - 1; c <= endCol; c++) {
        const tx = c * tileW + stagger;
        if (tx + tileW < 0 || tx > ww || ty + tileH < 0 || ty > wh) continue;
        const hash = ((c * 73856093) ^ (r * 19349663)) >>> 0;
        const isEdge = r <= 1 || r >= Math.floor(wh / tileH) - 2 || c <= 0 || c >= Math.floor(ww / tileW) - 1;
        g.fillStyle = isEdge ? pal.floorTrim : (hash & 3) === 0 ? pal.floorB : pal.floorA;
        g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);

        // Soft top-left key light stone bevel (stronger on perimeter curb edge tiles)
        g.fillStyle = isEdge ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.045)';
        g.fillRect(tx + 1, ty + 1, tileW - 2, isEdge ? 3 : 2);
        g.fillRect(tx + 1, ty + 1, isEdge ? 3 : 2, tileH - 2);
        g.fillStyle = isEdge ? 'rgba(0,0,0,0.28)' : 'rgba(0,0,0,0.14)';
        g.fillRect(tx + 1, ty + tileH - 2, tileW - 2, isEdge ? 2 : 1);
        g.fillRect(tx + tileW - 2, ty + 1, 1, tileH - 2);

        // Subtle isometric diamond inlay on every 7th interior flagstone
        if (!isEdge && (hash % 7 === 0)) {
          const mx = tx + tileW * 0.5;
          const my = ty + tileH * 0.5;
          g.strokeStyle = 'rgba(255,255,255,0.05)';
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(mx, my - 6);
          g.lineTo(mx + 10, my);
          g.lineTo(mx, my + 6);
          g.lineTo(mx - 10, my);
          g.closePath();
          g.stroke();
        }
        // Weathered hairline stone fractures
        if (!isEdge && (hash % 9 === 0)) {
          g.strokeStyle = pal.crack;
          g.lineWidth = 1;
          g.beginPath();
          g.moveTo(tx + 5, ty + 5);
          g.lineTo(tx + 14, ty + 12);
          g.lineTo(tx + 23, ty + 10);
          if ((hash & 1) === 0) {
            g.moveTo(tx + 14, ty + 12);
            g.lineTo(tx + 18, ty + 19);
          }
          g.stroke();
        }
        // Subtle glossy wet reflective patch (catches top-left light)
        if (!isEdge && (hash % 17 === 0)) {
          const wx = tx + tileW * 0.52;
          const wy = ty + tileH * 0.54;
          g.fillStyle = pal.puddle;
          g.globalAlpha = 0.24;
          g.beginPath();
          g.ellipse(wx, wy, 13, 6.5, 0, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = 'rgba(255,255,255,0.14)';
          g.beginPath();
          g.ellipse(wx - 4, wy - 2, 5, 1.8, -0.18, 0, Math.PI * 2);
          g.fill();
          g.globalAlpha = 1;
        }
      }
    }
  }

  // Render floor decals (timber piers, rugs, central mosaics, puddles, cracks, moss, sigils)
  for (let i = 0; i < decals.length; i++) {
    const d = decals[i];
    if (d.x + d.w < camX - 40 || d.x > camX + viewW + 40 || d.y + d.h < camY - 40 || d.y > camY + viewH + 40) continue;
    g.save();
    if (d.kind === 'planks') {
      // Weathered harbor boardwalk timber planks with brass nails
      g.fillStyle = '#4a3525';
      g.fillRect(d.x, d.y, d.w, d.h);
      g.fillStyle = '#5c4330';
      for (let py = d.y + 2; py < d.y + d.h - 2; py += 8) {
        g.fillRect(d.x + 1, py, d.w - 2, 6);
        g.fillStyle = 'rgba(0,0,0,0.28)';
        g.fillRect(d.x, py + 6, d.w, 1);
        g.fillStyle = '#5c4330';
      }
      g.fillStyle = 'rgba(0,0,0,0.3)';
      for (let px = d.x + 24; px < d.x + d.w; px += 28) {
        g.fillRect(px, d.y, 1, d.h);
      }
      g.strokeStyle = '#7c5d41';
      g.lineWidth = 1;
      g.strokeRect(d.x + 0.5, d.y + 0.5, d.w - 1, d.h - 1);
    } else if (d.kind === 'mosaic') {
      const mx = d.x + d.w / 2;
      const my = d.y + d.h / 2;
      const col = d.color || pal.accent;
      if (pal.id === 'cistern_reliquary') {
        const mg = g.createRadialGradient(mx, my, 4, mx, my, d.w * 0.52);
        mg.addColorStop(0, 'rgba(18, 54, 76, 0.72)');
        mg.addColorStop(0.75, 'rgba(11, 30, 44, 0.52)');
        mg.addColorStop(1, 'rgba(6, 16, 26, 0.1)');
        g.fillStyle = mg;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.5, d.h * 0.5, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#c9934c';
        g.globalAlpha = 0.48;
        g.lineWidth = 2.2;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.47, d.h * 0.47, 0, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = col;
        g.globalAlpha = 0.34;
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.32, d.h * 0.32, 0, 0, Math.PI * 2);
        g.stroke();
        // 8-ray nautical astrolabe rose
        for (let ri = 0; ri < 8; ri++) {
          const a = (ri * Math.PI) / 4;
          const len = ri % 2 === 0 ? 0.45 : 0.31;
          g.beginPath();
          g.moveTo(mx, my);
          g.lineTo(mx + Math.cos(a) * d.w * len, my + Math.sin(a) * d.h * len);
          g.stroke();
        }
        g.fillStyle = '#7fe0ff';
        g.globalAlpha = 0.36;
        g.beginPath();
        g.ellipse(mx, my, 8, 5, 0, 0, Math.PI * 2);
        g.fill();
      } else {
        g.fillStyle = pal.floorTrim;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.5, d.h * 0.5, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = col;
        g.globalAlpha = 0.42;
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.46, d.h * 0.46, 0, 0, Math.PI * 2);
        g.stroke();
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.3, d.h * 0.3, 0, 0, Math.PI * 2);
        g.stroke();
        // Compass diamond rays
        g.beginPath();
        g.moveTo(mx - d.w * 0.44, my);
        g.lineTo(mx + d.w * 0.44, my);
        g.moveTo(mx, my - d.h * 0.44);
        g.lineTo(mx, my + d.h * 0.44);
        g.stroke();
      }
    } else if (d.kind === 'carpet' || d.kind === 'rug') {
      g.globalAlpha = d.alpha ?? 0.44;
      g.fillStyle = pal.id === 'cistern_reliquary' ? '#0e2d3f' : d.color || pal.floorTrim;
      g.fillRect(d.x, d.y, d.w, d.h);
      g.globalAlpha = pal.id === 'cistern_reliquary' ? 0.62 : 0.55;
      g.strokeStyle = pal.id === 'cistern_reliquary' ? '#c9934c' : pal.accent;
      g.lineWidth = 1.2;
      g.strokeRect(d.x + 3.5, d.y + 3.5, d.w - 7, d.h - 7);
      if (pal.id === 'cistern_reliquary' && d.w > 24 && d.h > 24) {
        g.strokeStyle = 'rgba(127, 224, 255, 0.25)';
        g.lineWidth = 1;
        g.strokeRect(d.x + 7.5, d.y + 7.5, d.w - 15, d.h - 15);
      }
    } else if (d.kind === 'sigil') {
      const mx = d.x + d.w / 2;
      const my = d.y + d.h / 2;
      const col = d.color || pal.accent;
      g.strokeStyle = col;
      g.globalAlpha = 0.28 + Math.sin(t * 2.2) * 0.08;
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(mx, my, d.w * 0.48, d.h * 0.48, 0, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(mx, my - d.h * 0.44);
      g.lineTo(mx + d.w * 0.44, my);
      g.lineTo(mx, my + d.h * 0.44);
      g.lineTo(mx - d.w * 0.44, my);
      g.closePath();
      g.stroke();
    } else if (d.kind === 'puddle') {
      const mx = d.x + d.w / 2;
      const my = d.y + d.h / 2;
      g.fillStyle = pal.puddle;
      g.globalAlpha = 0.55;
      g.beginPath();
      g.ellipse(mx, my, d.w * 0.5, d.h * 0.5, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = pal.accentGlow;
      g.globalAlpha = 0.22 + Math.sin(t * 2.6 + (d.seed || 0)) * 0.1;
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(mx - 2, my - 1, d.w * 0.34, d.h * 0.28, 0, 0, Math.PI * 2);
      g.stroke();
    } else if (d.kind === 'moss') {
      g.fillStyle = pal.id === 'whisperwood' || pal.id === 'blight_marsh' ? '#365e32' : pal.floorTrim;
      g.globalAlpha = 0.38;
      g.beginPath();
      g.ellipse(d.x + d.w / 2, d.y + d.h / 2, d.w * 0.45, d.h * 0.4, 0, 0, Math.PI * 2);
      g.fill();
    } else if (d.kind === 'crack') {
      g.strokeStyle = pal.crack;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(d.x, d.y + d.h * 0.5);
      g.lineTo(d.x + d.w * 0.38, d.y + d.h * 0.2);
      g.lineTo(d.x + d.w * 0.72, d.y + d.h * 0.75);
      g.lineTo(d.x + d.w, d.y + d.h * 0.4);
      g.stroke();
    }
    g.restore();
  }

  // Crisp arena perimeter curb border + subtle top-left atmospheric skylight gradient (for single-chamber arenas)
  if (!hasRooms) {
    g.save();
    g.strokeStyle = pal.wallHighlight;
    g.globalAlpha = 0.22;
    g.lineWidth = 2;
    g.strokeRect(27, 41, Math.max(4, ww - 54), Math.max(4, wh - 66));

    const skyGlow = g.createRadialGradient(ww * 0.25, wh * 0.25, 24, ww * 0.5, wh * 0.5, Math.max(ww, wh) * 0.68);
    skyGlow.addColorStop(0, 'rgba(255, 250, 235, 0.055)');
    skyGlow.addColorStop(0.6, 'rgba(0, 0, 0, 0)');
    skyGlow.addColorStop(1, 'rgba(2, 6, 14, 0.24)');
    g.globalAlpha = 1;
    g.fillStyle = skyGlow;
    g.fillRect(0, 0, ww, wh);
    g.restore();
  }
}

/** Renders only animated floor decals (sigil pulse, rippled planar puddle reflections) on top of the cached static floor. */
function drawAnimatedDecalsOnly(
  g: CanvasRenderingContext2D,
  pal: IsoBiomePalette,
  decals: IsoDecal[],
  t: number,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  reflectionAnchors?: PlanarReflectionAnchor[]
): void {
  const skyMirror = pal.accentGlow || 'rgba(180, 224, 255, 0.34)';
  for (let i = 0; i < decals.length; i++) {
    const d = decals[i];
    if (d.kind !== 'sigil' && d.kind !== 'puddle') continue;
    if (d.x + d.w < camX - 40 || d.x > camX + viewW + 40 || d.y + d.h < camY - 40 || d.y > camY + viewH + 40) continue;
    if (d.kind === 'sigil') {
      g.save();
      const mx = d.x + d.w / 2;
      const my = d.y + d.h / 2;
      const col = d.color || pal.accent;
      g.strokeStyle = col;
      g.globalAlpha = 0.28 + Math.sin(t * 2.2) * 0.08;
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(mx, my, d.w * 0.48, d.h * 0.48, 0, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(mx, my - d.h * 0.44);
      g.lineTo(mx + d.w * 0.44, my);
      g.lineTo(mx, my + d.h * 0.44);
      g.lineTo(mx - d.w * 0.44, my);
      g.closePath();
      g.stroke();
      g.restore();
    } else if (d.kind === 'puddle') {
      const mx = d.x + d.w / 2;
      const my = d.y + d.h / 2;
      drawPlanarPuddleReflection(
        g,
        mx,
        my,
        d.w,
        d.h,
        t,
        d.seed || i * 1.73,
        pal.puddle || 'rgba(18, 52, 74, 0.55)',
        skyMirror,
        reflectionAnchors
      );
    }
  }
}

/** Renders all static (non-animated) floor decals into an offscreen floor cache buffer. */
function drawStaticDecalsIntoBuffer(
  g: CanvasRenderingContext2D,
  pal: IsoBiomePalette,
  decals: IsoDecal[],
  camX: number,
  camY: number,
  viewW: number,
  viewH: number
): void {
  for (let i = 0; i < decals.length; i++) {
    const d = decals[i];
    if (d.kind === 'sigil' || d.kind === 'puddle') continue;
    if (d.x + d.w < camX - 40 || d.x > camX + viewW + 40 || d.y + d.h < camY - 40 || d.y > camY + viewH + 40) continue;
    g.save();
    if (d.kind === 'planks') {
      g.fillStyle = '#4a3525';
      g.fillRect(d.x, d.y, d.w, d.h);
      g.fillStyle = '#5c4330';
      for (let py = d.y + 2; py < d.y + d.h - 2; py += 8) {
        g.fillRect(d.x + 1, py, d.w - 2, 6);
        g.fillStyle = 'rgba(0,0,0,0.28)';
        g.fillRect(d.x, py + 6, d.w, 1);
        g.fillStyle = '#5c4330';
      }
      g.fillStyle = 'rgba(0,0,0,0.3)';
      for (let px = d.x + 24; px < d.x + d.w; px += 28) {
        g.fillRect(px, d.y, 1, d.h);
      }
      g.strokeStyle = '#7c5d41';
      g.lineWidth = 1;
      g.strokeRect(d.x + 0.5, d.y + 0.5, d.w - 1, d.h - 1);
    } else if (d.kind === 'mosaic') {
      const mx = d.x + d.w / 2;
      const my = d.y + d.h / 2;
      const col = d.color || pal.accent;
      if (pal.id === 'cistern_reliquary') {
        const mg = g.createRadialGradient(mx, my, 4, mx, my, d.w * 0.52);
        mg.addColorStop(0, 'rgba(18, 54, 76, 0.72)');
        mg.addColorStop(0.75, 'rgba(11, 30, 44, 0.52)');
        mg.addColorStop(1, 'rgba(6, 16, 26, 0.1)');
        g.fillStyle = mg;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.5, d.h * 0.5, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#c9934c';
        g.globalAlpha = 0.48;
        g.lineWidth = 2.2;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.47, d.h * 0.47, 0, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = col;
        g.globalAlpha = 0.34;
        g.lineWidth = 1.2;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.32, d.h * 0.32, 0, 0, Math.PI * 2);
        g.stroke();
        for (let ri = 0; ri < 8; ri++) {
          const a = (ri * Math.PI) / 4;
          const len = ri % 2 === 0 ? 0.45 : 0.31;
          g.beginPath();
          g.moveTo(mx, my);
          g.lineTo(mx + Math.cos(a) * d.w * len, my + Math.sin(a) * d.h * len);
          g.stroke();
        }
        g.fillStyle = '#7fe0ff';
        g.globalAlpha = 0.36;
        g.beginPath();
        g.ellipse(mx, my, 8, 5, 0, 0, Math.PI * 2);
        g.fill();
      } else {
        g.fillStyle = pal.floorTrim;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.5, d.h * 0.5, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = col;
        g.globalAlpha = 0.42;
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.46, d.h * 0.46, 0, 0, Math.PI * 2);
        g.stroke();
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(mx, my, d.w * 0.3, d.h * 0.3, 0, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.moveTo(mx - d.w * 0.44, my);
        g.lineTo(mx + d.w * 0.44, my);
        g.moveTo(mx, my - d.h * 0.44);
        g.lineTo(mx, my + d.h * 0.44);
        g.stroke();
      }
    } else if (d.kind === 'carpet' || d.kind === 'rug') {
      g.globalAlpha = d.alpha ?? 0.44;
      g.fillStyle = pal.id === 'cistern_reliquary' ? '#0e2d3f' : d.color || pal.floorTrim;
      g.fillRect(d.x, d.y, d.w, d.h);
      g.globalAlpha = pal.id === 'cistern_reliquary' ? 0.62 : 0.55;
      g.strokeStyle = pal.id === 'cistern_reliquary' ? '#c9934c' : pal.accent;
      g.lineWidth = 1.2;
      g.strokeRect(d.x + 3.5, d.y + 3.5, d.w - 7, d.h - 7);
      if (pal.id === 'cistern_reliquary' && d.w > 24 && d.h > 24) {
        g.strokeStyle = 'rgba(127, 224, 255, 0.25)';
        g.lineWidth = 1;
        g.strokeRect(d.x + 7.5, d.y + 7.5, d.w - 15, d.h - 15);
      }
    } else if (d.kind === 'moss') {
      g.fillStyle = pal.id === 'whisperwood' || pal.id === 'blight_marsh' ? '#365e32' : pal.floorTrim;
      g.globalAlpha = 0.38;
      g.beginPath();
      g.ellipse(d.x + d.w / 2, d.y + d.h / 2, d.w * 0.45, d.h * 0.4, 0, 0, Math.PI * 2);
      g.fill();
    } else if (d.kind === 'crack') {
      g.strokeStyle = pal.crack;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(d.x, d.y + d.h * 0.5);
      g.lineTo(d.x + d.w * 0.38, d.y + d.h * 0.2);
      g.lineTo(d.x + d.w * 0.72, d.y + d.h * 0.75);
      g.lineTo(d.x + d.w, d.y + d.h * 0.4);
      g.stroke();
    }
    g.restore();
  }
}

/** Bakes a full single-chamber arena floor (2:1 dimetric vertex-lit flagstones, static decals, elevations/stairs, crevice AO). */
function bakeSingleChamberStaticFloor(
  g: CanvasRenderingContext2D,
  ww: number,
  wh: number,
  pal: IsoBiomePalette,
  decals: IsoDecal[],
  elevations?: IsoElevationZone[],
  stairs?: IsoStairZone[]
): void {
  const halfW = 24;
  const halfH = 12; // Strict 2:1 dimetric step ratio
  const stepX = halfW * 2;
  const stepY = halfH * 2;
  const cols = Math.ceil(ww / stepX) + 2;
  const rows = Math.ceil(wh / halfH) + 3;

  g.fillStyle = pal.mortar;
  g.fillRect(0, 0, ww, wh);

  for (let r = -1; r <= rows; r++) {
    const offsetX = (r & 1) * halfW;
    const cy = r * halfH;
    for (let c = -1; c <= cols; c++) {
      const cx = c * stepX + offsetX;
      if (cx + halfW < 0 || cx - halfW > ww || cy + halfH < 0 || cy - halfH > wh) continue;
      const hash = ((c * 73856093) ^ (r * 19349663)) >>> 0;
      const isEdge = cx <= 48 || cx >= ww - 48 || cy <= 54 || cy >= wh - 42;
      const fillCol = isEdge ? pal.floorTrim : (hash & 3) === 0 ? pal.floorB : pal.floorA;
      // Smooth vertex attenuation weighting across top-left -> bottom-right diagonal + subtle stone noise
      const cornerBias = ((ww - cx) / Math.max(1, ww) + (wh - cy) / Math.max(1, wh)) * 0.14 - 0.12;
      const vN = cornerBias + (((hash >>> 2) & 7) - 3) * 0.02;
      const vE = cornerBias - 0.06 + (((hash >>> 5) & 7) - 3) * 0.02;
      const vS = cornerBias - 0.14;
      const vW = cornerBias + 0.08;
      const inlayCol = !isEdge && hash % 7 === 0 ? 'rgba(255,255,255,0.048)' : undefined;

      drawDimetricDiamondTile(g, cx, cy, halfW, halfH, [vN, vE, vS, vW], fillCol, pal.mortar, inlayCol);

      if (!isEdge && hash % 11 === 0) {
        g.strokeStyle = pal.crack;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(cx - 8, cy - 2);
        g.lineTo(cx, cy + 2);
        g.lineTo(cx + 7, cy - 1);
        g.stroke();
      }
      if (!isEdge && hash % 19 === 0) {
        g.fillStyle = pal.puddle;
        g.globalAlpha = 0.22;
        g.beginPath();
        g.ellipse(cx + 2, cy + 1, 11, 5.5, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.12)';
        g.beginPath();
        g.ellipse(cx - 2, cy - 1, 4.5, 1.6, -0.2, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
      }
    }
  }

  drawStaticDecalsIntoBuffer(g, pal, decals, 0, 0, ww, wh);
  drawElevationZonesStatic(g, elevations, stairs, pal);

  // Erosion-driven 4-channel texture splatting (base stone, alluvial silt, residue/moss, wet cistern film)
  const mossTint =
    pal.id === 'whisperwood' || pal.id === 'blight_marsh'
      ? '#2d5a42'
      : pal.id === 'shatterfields' || pal.id === 'glass_spire'
        ? '#3f6f8e'
        : pal.id === 'dry_harbor'
          ? '#4a5c46'
          : pal.floorTrim;
  applyTextureSplatting(
    g,
    24,
    38,
    Math.max(0, ww - 48),
    Math.max(0, wh - 62),
    {
      id: pal.id,
      baseHex: pal.floorA,
      siltHex: pal.floorB,
      mossHex: mossTint,
      wetHex: pal.puddle || pal.waterShallow
    },
    activeRenderPerf.preset === 'low' ? 0.34 : 0.48
  );

  // Wave Function Collapse (WFC) directional socket-constrained drainage channels, brass inlays & ruins
  drawWfcArchitecturalOverlay(
    g,
    `arena_${pal.id}`,
    36,
    46,
    Math.max(0, ww - 72),
    Math.max(0, wh - 76),
    56,
    pal.accent,
    pal.waterShallow || pal.puddle,
    mossTint
  );

  // Baked procedural PBR floor overlays (FBM noise, Sobel normal relief, roughness specular, crevice AO)
  const singlePbrStyle: PbrSurfaceStyle =
    pal.id === 'cistern_reliquary'
      ? 'cistern'
      : pal.id === 'whisperwood' || pal.id === 'blight_marsh'
        ? 'wet_stone'
        : pal.id === 'shatterfields' || pal.id === 'glass_spire'
          ? 'prism'
          : 'stone';
  applyPbrFloorOverlays(g, 0, 0, ww, wh, singlePbrStyle, pal.id, activeRenderPerf.preset === 'low' ? 0.72 : 1.0);

  // Perimeter wall crevice Ambient Occlusion framing around chamber borders
  g.save();
  const topAo = g.createLinearGradient(0, 36, 0, 56);
  topAo.addColorStop(0, 'rgba(2, 6, 14, 0.44)');
  topAo.addColorStop(1, 'rgba(2, 6, 14, 0)');
  g.fillStyle = topAo;
  g.fillRect(24, 36, Math.max(0, ww - 48), 20);

  g.strokeStyle = pal.wallHighlight;
  g.globalAlpha = 0.22;
  g.lineWidth = 2;
  g.strokeRect(27, 41, Math.max(4, ww - 54), Math.max(4, wh - 66));

  const skyGlow = g.createRadialGradient(ww * 0.25, wh * 0.25, 24, ww * 0.5, wh * 0.5, Math.max(ww, wh) * 0.68);
  skyGlow.addColorStop(0, 'rgba(255, 250, 235, 0.05)');
  skyGlow.addColorStop(0.6, 'rgba(0, 0, 0, 0)');
  skyGlow.addColorStop(1, 'rgba(2, 6, 14, 0.22)');
  g.globalAlpha = 1;
  g.fillStyle = skyGlow;
  g.fillRect(0, 0, ww, wh);
  g.restore();
}

/** Bakes a sliding-window patch of multi-room procedural slabs, 2:1 dimetric inlays, elevations & static decals into an offscreen buffer. */
function drawMultiRoomStaticSlabsAndDecals(
  g: CanvasRenderingContext2D,
  pal: IsoBiomePalette,
  theme: any,
  rooms: IsoZoneRoom[],
  corridors: IsoZoneCorridor[] | undefined,
  decals: IsoDecal[],
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  elevations?: IsoElevationZone[],
  stairs?: IsoStairZone[]
): void {
  const drawSlab = (
    rx: number,
    ry: number,
    rw: number,
    rh: number,
    outdoor: boolean,
    isBridge = false,
    role?: string
  ) => {
    if (rx + rw < camX - 64 || rx > camX + viewW + 64 || ry + rh < camY - 84 || ry > camY + viewH + 64) return;
    g.save();
    if (outdoor && !isBridge) {
      const skyH = 44;
      const sg = g.createLinearGradient(rx, ry - skyH, rx, ry + 10);
      sg.addColorStop(0, theme.skyTop);
      sg.addColorStop(0.72, theme.skyHorizon);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sg;
      g.fillRect(rx - 14, ry - skyH, rw + 28, skyH + 12);

      g.fillStyle = pal.voidBg;
      g.globalAlpha = 0.52;
      for (let sx = rx - 8; sx < rx + rw + 8; sx += 26) {
        const h = 8 + (((sx * 37) >>> 0) % 14);
        if (theme.borderKind === 'trees') {
          g.beginPath();
          g.arc(sx + 10, ry - 4, 10 + (h % 6), Math.PI, Math.PI * 2);
          g.fill();
        } else {
          g.fillRect(sx, ry - h, 20, h);
        }
      }
      g.globalAlpha = 0.14;
      g.fillStyle = theme.skyHorizon;
      g.beginPath();
      g.moveTo(rx + rw * 0.18, ry - skyH);
      g.lineTo(rx + rw * 0.34, ry - skyH);
      g.lineTo(rx + rw * 0.56, ry + rh * 0.55);
      g.lineTo(rx + rw * 0.38, ry + rh * 0.55);
      g.closePath();
      g.fill();
      g.globalAlpha = 1;
    }

    if (theme.id === 'cistern_reliquary') {
      const lipH = 18;
      g.fillStyle = '#08151f';
      g.fillRect(rx, ry + rh, rw, lipH);
      g.fillStyle = '#122938';
      for (let px = rx + 10; px < rx + rw - 10; px += 28) g.fillRect(px, ry + rh, 6, lipH);
      g.fillStyle = 'rgba(127, 224, 255, 0.24)';
      g.fillRect(rx, ry + rh + lipH - 2, rw, 2);
      g.fillStyle = '#b88844';
      g.fillRect(rx, ry + rh, rw, 1.5);
    } else {
      g.fillStyle = pal.wallSide;
      g.fillRect(rx, ry + rh, rw, 10);
    }

    g.beginPath();
    g.rect(rx, ry, rw, rh);
    g.clip();

    if (isBridge) {
      g.fillStyle = '#473322';
      g.fillRect(rx, ry, rw, rh);
      g.fillStyle = '#60452e';
      if (rw >= rh) {
        for (let px = rx + 2; px < rx + rw; px += 10) g.fillRect(px, ry + 2, 8, rh - 4);
      } else {
        for (let py = ry + 2; py < ry + rh; py += 10) g.fillRect(rx + 2, py, rw - 4, 8);
      }
      g.strokeStyle = '#8b6848';
      g.lineWidth = 2;
      g.strokeRect(rx + 1, ry + 1, rw - 2, rh - 2);
      g.restore();
      return;
    }

    const fs = theme.floorStyle;
    g.fillStyle =
      fs === 'dirt_path' && outdoor
        ? '#1e2c1d'
        : fs === 'bog_boardwalk'
          ? '#172214'
          : fs === 'iron_grate'
            ? '#1b1617'
            : pal.mortar;
    g.fillRect(rx, ry, rw, rh);

    const tileW = fs === 'iron_grate' ? 28 : fs === 'marble_quiet' ? 42 : 34;
    const tileH = fs === 'iron_grate' ? 22 : fs === 'marble_quiet' ? 30 : 24;
    const c0 = Math.max(Math.floor(rx / tileW) - 1, Math.floor((camX - tileW) / tileW));
    const c1 = Math.min(Math.ceil((rx + rw) / tileW) + 1, Math.ceil((camX + viewW + tileW) / tileW));
    const r0 = Math.max(Math.floor(ry / tileH) - 1, Math.floor((camY - tileH) / tileH));
    const r1 = Math.min(Math.ceil((ry + rh) / tileH) + 1, Math.ceil((camY + viewH + tileH) / tileH));

    for (let r = r0; r <= r1; r++) {
      const stagger = fs === 'iron_grate' || fs === 'marble_quiet' ? 0 : (r & 1) * (tileW >> 1);
      const ty = r * tileH;
      for (let c = c0; c <= c1; c++) {
        const tx = c * tileW + stagger;
        if (tx + tileW < rx || tx > rx + rw || ty + tileH < ry || ty > ry + rh) continue;
        const hash = ((c * 73856093) ^ (r * 19349663)) >>> 0;
        if (fs === 'dirt_path' && outdoor) {
          const cxDist = Math.abs(tx + tileW * 0.5 - (rx + rw * 0.5)) / Math.max(1, rw * 0.5);
          const cyDist = Math.abs(ty + tileH * 0.5 - (ry + rh * 0.5)) / Math.max(1, rh * 0.5);
          const onPath = Math.min(cxDist, cyDist) < 0.34;
          g.fillStyle = onPath ? ((hash & 1) ? '#2e382c' : '#263024') : (hash & 3) === 0 ? '#18281c' : '#1d2f21';
          g.fillRect(tx, ty, tileW, tileH);
          if (!onPath && hash % 5 === 0) {
            g.fillStyle = '#2d4d32';
            g.fillRect(tx + 6, ty + 8, 3, 5);
            g.fillRect(tx + 10, ty + 10, 2, 4);
          } else if (onPath && hash % 3 === 0) {
            g.fillStyle = 'rgba(255,255,255,0.06)';
            g.fillRect(tx + 3, ty + 3, tileW - 8, tileH - 8);
          }
        } else if (fs === 'iron_grate') {
          g.fillStyle = (hash & 1) ? pal.floorA : pal.floorB;
          g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          if (hash % 4 === 0) {
            g.fillStyle = 'rgba(251, 146, 60, 0.16)';
            g.fillRect(tx + 5, ty + 5, tileW - 10, tileH - 10);
            g.fillStyle = '#2b2022';
            for (let gx = tx + 7; gx < tx + tileW - 5; gx += 5) g.fillRect(gx, ty + 5, 2, tileH - 10);
          }
          g.fillStyle = 'rgba(255,255,255,0.12)';
          g.fillRect(tx + 2, ty + 2, 2, 2);
          g.fillRect(tx + tileW - 4, ty + 2, 2, 2);
        } else if (fs === 'prism_tile') {
          g.fillStyle = (hash & 3) === 0 ? pal.floorB : pal.floorA;
          g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          if (hash % 5 === 0) {
            g.strokeStyle = 'rgba(127, 224, 255, 0.14)';
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(tx + tileW * 0.5, ty + 3);
            g.lineTo(tx + tileW - 4, ty + tileH * 0.5);
            g.lineTo(tx + tileW * 0.5, ty + tileH - 3);
            g.lineTo(tx + 4, ty + tileH * 0.5);
            g.closePath();
            g.stroke();
          }
        } else if (fs === 'marble_quiet') {
          g.fillStyle = (hash & 1) ? '#2f2e3d' : '#262533';
          g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          g.strokeStyle = 'rgba(226, 217, 243, 0.08)';
          g.lineWidth = 1;
          g.strokeRect(tx + 3.5, ty + 3.5, tileW - 7, tileH - 7);
        } else if (theme.id === 'cistern_reliquary') {
          g.fillStyle = hash % 5 === 0 ? pal.mortar : (hash & 1) ? pal.floorA : pal.floorB;
          g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          // Crisp top-left stone bevel specular rim
          g.fillStyle = 'rgba(205, 240, 255, 0.08)';
          g.fillRect(tx + 1, ty + 1, tileW - 2, 2);
          g.fillRect(tx + 1, ty + 1, 2, tileH - 2);
          if (hash % 13 === 0) {
            // Recessed DSC drainage grating with brass bezel
            g.strokeStyle = 'rgba(212, 168, 79, 0.34)';
            g.lineWidth = 1;
            g.strokeRect(tx + 5.5, ty + 4.5, tileW - 11, tileH - 9);
            g.fillStyle = '#050e15';
            for (let gx = tx + 8; gx < tx + tileW - 7; gx += 5) g.fillRect(gx, ty + 6, 2, tileH - 12);
          } else if (hash % 11 === 0) {
            // Vow of the Disciple carved diamond-chevron relief inlaid in bronze
            g.strokeStyle = 'rgba(212, 168, 79, 0.24)';
            g.lineWidth = 1.1;
            g.beginPath();
            g.moveTo(tx + tileW * 0.5, ty + 4);
            g.lineTo(tx + tileW - 5, ty + tileH * 0.5);
            g.lineTo(tx + tileW * 0.5, ty + tileH - 4);
            g.lineTo(tx + 5, ty + tileH * 0.5);
            g.closePath();
            g.stroke();
          } else if (hash % 9 === 0) {
            g.fillStyle = pal.puddle || 'rgba(45, 212, 191, 0.085)';
            g.globalAlpha = 0.28;
            g.beginPath();
            g.ellipse(tx + tileW * 0.5, ty + tileH * 0.5, 11, 5.5, 0, 0, Math.PI * 2);
            g.fill();
            g.globalAlpha = 1;
          }
        } else {
          g.fillStyle = (hash & 3) === 0 ? pal.floorB : pal.floorA;
          g.fillRect(tx + 1, ty + 1, tileW - 2, tileH - 2);
          g.fillStyle = 'rgba(255,255,255,0.045)';
          g.fillRect(tx + 1, ty + 1, tileW - 2, 2);
          if (hash % 11 === 0) {
            g.fillStyle = pal.puddle;
            g.globalAlpha = 0.25;
            g.beginPath();
            g.ellipse(tx + tileW * 0.5, ty + tileH * 0.5, 11, 5.5, 0, 0, Math.PI * 2);
            g.fill();
            g.globalAlpha = 1;
          }
        }
      }
    }

    const roleCol =
      role === 'treasure'
        ? '#ffe066'
        : role === 'elite'
          ? '#ff5d6c'
          : role === 'exit'
            ? '#7fe0ff'
            : role === 'landmark'
              ? theme.propAccent
              : pal.wallHighlight;
    if (theme.id === 'cistern_reliquary') {
      g.strokeStyle = '#c9934c';
      g.globalAlpha = role === 'landmark' || role === 'exit' ? 0.45 : 0.26;
      g.lineWidth = 2;
      g.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);
      g.strokeStyle = roleCol;
      g.globalAlpha = role === 'landmark' || role === 'exit' ? 0.34 : 0.18;
      g.lineWidth = 1;
      g.strokeRect(rx + 7.5, ry + 7.5, Math.max(4, rw - 15), Math.max(4, rh - 15));
    } else {
      g.strokeStyle = roleCol;
      g.globalAlpha = role === 'combat' || role === 'entrance' ? 0.18 : 0.34;
      g.lineWidth = 2;
      g.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);
    }

    // Erosion-driven texture splatting per room slab
    applyTextureSplatting(
      g,
      rx,
      ry,
      rw,
      rh,
      {
        id: `${theme.id || pal.id}_${fs || 'slab'}`,
        baseHex: pal.floorA,
        siltHex: pal.floorB,
        mossHex: roleCol || pal.floorTrim,
        wetHex: pal.puddle || pal.waterShallow
      },
      activeRenderPerf.preset === 'low' ? 0.28 : 0.42
    );

    // WFC architectural inlay & drainage channels inside larger chambers
    if (rw >= 140 && rh >= 120) {
      drawWfcArchitecturalOverlay(
        g,
        `room_${theme.id || pal.id}_${Math.round(rx / 16)}_${Math.round(ry / 16)}`,
        rx + 12,
        ry + 12,
        rw - 24,
        rh - 24,
        52,
        pal.accent,
        pal.waterShallow || pal.puddle,
        pal.floorTrim
      );
    }

    // Baked procedural PBR material overlays per room/corridor slab
    const slabPbrStyle: PbrSurfaceStyle =
      theme.id === 'cistern_reliquary'
        ? 'cistern'
        : fs === 'iron_grate'
          ? 'iron_grate'
          : fs === 'marble_quiet'
            ? 'marble'
            : fs === 'prism_tile'
              ? 'prism'
              : fs === 'dirt_path' || fs === 'bog_boardwalk'
                ? 'dirt'
                : 'wet_stone';
    applyPbrFloorOverlays(g, rx, ry, rw, rh, slabPbrStyle, theme.id || pal.id, activeRenderPerf.preset === 'low' ? 0.72 : 1.0);

    g.globalAlpha = 1;
    g.fillStyle = theme.lightTint;
    g.fillRect(rx, ry, rw, rh);
    g.restore();
  };

  if (Array.isArray(corridors)) {
    for (let i = 0; i < corridors.length; i++) {
      const cor = corridors[i];
      drawSlab(cor.x, cor.y, cor.w, cor.h, cor.outdoor, Boolean(cor.isBridge));
    }
  }
  for (let i = 0; i < rooms.length; i++) {
    const rm = rooms[i];
    drawSlab(rm.x, rm.y, rm.w, rm.h, rm.outdoor, false, rm.role);
  }
  drawStaticDecalsIntoBuffer(g, pal, decals, camX, camY, viewW, viewH);
  if ((elevations && elevations.length) || (stairs && stairs.length)) {
    drawElevationZonesStatic(g, elevations, stairs, pal);
  }
}

/**
 * Renders an extruded 3/4 isometric wall, pillar, market stall, fence, or water basin.
 * Automatically fades to alpha = 0.36 when a focus point (player/ally/telegraph) is behind it!
 */
export function drawIsoSolid(
  g: CanvasRenderingContext2D,
  s: IsoSolid,
  pal: IsoBiomePalette,
  t: number,
  occludePoints: WorldPos[],
  lod: 0 | 1 | 2 = 0
): void {
  g.save();

  // Physical locked-door barrier (synced 1:1 with locked exits / sealed boss halls)
  if (s.kind === 'gate_lock') {
    const pulse = 0.55 + 0.35 * Math.sin(t * 4.5);
    g.fillStyle = 'rgba(18, 22, 32, 0.72)';
    g.fillRect(s.x, s.y, s.w, s.h);
    g.strokeStyle = '#94a3b8';
    g.lineWidth = 2;
    if (s.h >= s.w) {
      for (let by = s.y + 4; by <= s.y + s.h - 4; by += 10) {
        g.beginPath();
        g.moveTo(s.x + 1, by);
        g.lineTo(s.x + s.w - 1, by);
        g.stroke();
      }
    } else {
      for (let bx = s.x + 4; bx <= s.x + s.w - 4; bx += 10) {
        g.beginPath();
        g.moveTo(bx, s.y + 1);
        g.lineTo(bx, s.y + s.h - 1);
        g.stroke();
      }
    }
    g.strokeStyle = `rgba(248, 113, 113, ${(0.45 + pulse * 0.35).toFixed(2)})`;
    g.lineWidth = 1.5;
    g.strokeRect(s.x + 0.5, s.y + 0.5, Math.max(1, s.w - 1), Math.max(1, s.h - 1));
    g.restore();
    return;
  }

  // Water / Chasm / Brine Basin (recessed below floor plane — never occludes)
  if (s.kind === 'water' || s.kind === 'chasm' || s.kind === 'basin') {
    g.fillStyle = pal.wallSide;
    g.fillRect(s.x, s.y, s.w, s.h);
    g.fillStyle = s.kind === 'chasm' ? pal.voidBg : pal.waterDeep;
    g.fillRect(s.x + 2, s.y + 4, Math.max(2, s.w - 4), Math.max(2, s.h - 6));
    // Animated water surface shimmer & shallow edge
    g.fillStyle = pal.waterShallow;
    g.globalAlpha = 0.55;
    g.fillRect(s.x + 3, s.y + 5, Math.max(2, s.w - 6), Math.min(8, Math.max(2, s.h - 8)));
    g.strokeStyle = pal.accentGlow;
    g.globalAlpha = 0.34;
    g.lineWidth = 1;
    for (let wx = s.x + 10; wx < s.x + s.w - 14; wx += 34) {
      const waveY = s.y + 10 + ((wx * 13) % Math.max(8, s.h - 16)) + Math.sin(t * 2.4 + wx * 0.08) * 1.5;
      g.beginPath();
      g.moveTo(wx, waveY);
      g.lineTo(wx + 16, waveY);
      g.stroke();
    }
    // Recessed lip highlight along south rim
    g.globalAlpha = 0.7;
    g.fillStyle = pal.wallHighlight;
    g.fillRect(s.x, s.y + s.h - 2, s.w, 2);
    g.restore();
    return;
  }

  // Occlusion check: fade tall pillars/stalls/walls when an active entity is directly behind them
  let faded = false;
  if (s.occludes && s.wallH >= 20) {
    for (let i = 0; i < occludePoints.length; i++) {
      const p = occludePoints[i];
      if (p.x >= s.x - 14 && p.x <= s.x + s.w + 14 && p.y < s.y + s.h && p.y >= s.y - s.wallH - 8) {
        faded = true;
        break;
      }
    }
  }

  const wh = s.wallH || 24;
  // Scale-invariant Orthographic parallel cast shadow (top-left key light)
  const shOffX = Math.max(4, Math.min(22, wh * ORTHO_SHADOW_DX * 1.35));
  const shOffY = Math.max(3, Math.min(13, wh * ORTHO_SHADOW_DY * 1.35));
  g.fillStyle = pal.shadowTint;
  g.beginPath();
  g.moveTo(s.x + 3, s.y + s.h);
  g.lineTo(s.x + s.w + shOffX, s.y + s.h + shOffY);
  g.lineTo(s.x + s.w + shOffX, s.y + shOffY);
  g.lineTo(s.x + s.w, s.y);
  g.lineTo(s.x + s.w, s.y + s.h);
  g.closePath();
  g.fill();

  if (faded) {
    // Draw crisp floor collision outline even while faded
    g.strokeStyle = pal.accent;
    g.globalAlpha = 0.45;
    g.setLineDash([3, 3]);
    g.strokeRect(s.x + 0.5, s.y + 0.5, s.w - 1, s.h - 1);
    g.setLineDash([]);
    g.globalAlpha = 0.34;
  }

  const topY = s.y - wh;
  const frontTop = s.y + s.h - wh;

  if (s.kind === 'stall') {
    // Distinct Dry Harbor market stall silhouettes per merchant so Orin / Vessa / Cale / Ironjaw read by eye!
    const lbl = String(s.label || '').toUpperCase();
    const canopyMain =
      lbl === 'ORIN'
        ? '#14532d'
        : lbl === 'VESSA'
          ? '#4c1d95'
          : lbl === 'SCRIBE'
            ? '#1e3a8a'
            : lbl === 'ALCHEMIST'
              ? '#115e59'
              : lbl === 'CALE'
                ? '#78350f'
                : lbl === 'DOCKS'
                  ? '#334155'
                  : '#7f1d1d';
    const canopyStripe =
      lbl === 'ORIN'
        ? '#facc15'
        : lbl === 'VESSA'
          ? '#d8b4fe'
          : lbl === 'SCRIBE'
            ? '#93c5fd'
            : lbl === 'ALCHEMIST'
              ? '#5eead4'
              : lbl === 'CALE'
                ? '#fbbf24'
                : lbl === 'DOCKS'
                  ? '#94a3b8'
                  : '#fb923c';
    // Timber posts + counter front
    g.fillStyle = '#2d1d13';
    g.fillRect(s.x + 2, frontTop, s.w - 4, wh);
    g.fillStyle = '#5c3f29';
    g.fillRect(s.x + 4, s.y + s.h - 10, s.w - 8, 8);
    g.fillStyle = 'rgba(0,0,0,0.42)';
    g.fillRect(s.x, s.y + s.h - 3, s.w, 3);
    // Striped canvas awning top
    g.fillStyle = canopyMain;
    g.fillRect(s.x - 2, topY, s.w + 4, s.h + 5);
    g.fillStyle = canopyStripe;
    g.globalAlpha *= 0.85;
    for (let sx = s.x + 4; sx < s.x + s.w - 4; sx += 14) {
      g.fillRect(sx, topY, 6, s.h + 5);
    }
    g.globalAlpha = faded ? 0.34 : 1;
    // Scalloped front valance + key light highlight
    g.fillStyle = canopyMain;
    g.fillRect(s.x - 2, topY + s.h + 2, s.w + 4, 4);
    g.fillStyle = 'rgba(255,244,214,0.28)';
    g.fillRect(s.x - 2, topY, s.w + 4, 3);
    g.strokeStyle = '#140c08';
    g.lineWidth = 1.6;
    g.strokeRect(s.x - 1.5, topY + 0.5, s.w + 3, s.h + 4);
    if (s.label) {
      g.fillStyle = '#0b101b';
      g.fillRect(s.x + s.w / 2 - 22, topY + s.h * 0.34, 44, 10);
      g.fillStyle = '#fef3c7';
      g.font = 'bold 7px monospace';
      g.textAlign = 'center';
      g.fillText(s.label, s.x + s.w / 2, topY + s.h * 0.34 + 7.5);
    }
    g.restore();
    return;
  }

  if (s.kind === 'fence') {
    g.fillStyle = '#5c422c';
    g.fillRect(s.x + 2, frontTop, s.w - 4, wh);
    g.fillStyle = '#7c5a3d';
    g.fillRect(s.x, topY, s.w, s.h);
    g.strokeStyle = '#24180f';
    g.lineWidth = 1;
    g.strokeRect(s.x + 0.5, topY + 0.5, s.w - 1, s.h - 1);
    g.restore();
    return;
  }

  // Extruded Ashlar Stone / Metal / Brine Wall or Pillar (strong wall-vs-floor separation!)
  const isCisternStone = pal.id === 'cistern_reliquary' || s.material === 'brine';
  const frontCol = s.material === 'metal' ? '#364556' : pal.wallFront;
  const topCol = s.material === 'metal' ? '#62768c' : pal.wallTop;
  const hiCol = s.material === 'metal' ? '#b8cee3' : pal.wallHighlight;

  // Front vertical masonry face
  if (isCisternStone) {
    const wg = g.createLinearGradient(s.x, frontTop, s.x, s.y + s.h);
    wg.addColorStop(0, s.material === 'metal' ? '#4a5d73' : '#254254');
    wg.addColorStop(0.65, frontCol);
    wg.addColorStop(1, '#0c1c26');
    g.fillStyle = wg;
  } else {
    g.fillStyle = frontCol;
  }
  g.fillRect(s.x, frontTop, s.w, wh);
  // Subtle masonry brick courses on front face (skipped cleanly at zoomed-out LOD >= 1)
  if (lod === 0) {
    g.fillStyle = 'rgba(0,0,0,0.28)';
    for (let by = frontTop + 8; by < s.y + s.h - 2; by += 8) {
      g.fillRect(s.x + 1, by, s.w - 2, 1);
    }
    for (let bx = s.x + 16; bx < s.x + s.w - 4; bx += 18) {
      g.fillRect(bx, frontTop + 1, 1, wh - 2);
    }
  }
  if (isCisternStone) {
    // Gothic pointed arch relief niches along cathedral walls + verdigris waterline patina + bronze cornice trim
    if (lod === 0 && s.w >= 48 && wh >= 20) {
      g.strokeStyle = 'rgba(201, 147, 76, 0.35)';
      g.lineWidth = 1;
      for (let nx = s.x + 16; nx < s.x + s.w - 16; nx += 32) {
        g.beginPath();
        g.arc(nx, frontTop + 10, 6, Math.PI, 0);
        g.lineTo(nx + 6, s.y + s.h - 6);
        g.lineTo(nx - 6, s.y + s.h - 6);
        g.closePath();
        g.stroke();
      }
    }
    // Verdigris water-line patina at floor contact
    g.fillStyle = 'rgba(45, 212, 191, 0.22)';
    g.fillRect(s.x, s.y + s.h - 7, s.w, 4);
    // Oxidized bronze cornice strip beneath cap
    g.fillStyle = 'rgba(201, 147, 76, 0.65)';
    g.fillRect(s.x - 1, frontTop, s.w + 2, 2);
  }
  // Deep ambient occlusion strip where wall meets floor
  g.fillStyle = 'rgba(2, 5, 12, 0.56)';
  g.fillRect(s.x - 1, s.y + s.h - 5, s.w + 2, 6);
  // Crisp outer silhouette rim (reinforced on distant LOD for figure-ground separation)
  g.strokeStyle = 'rgba(6, 10, 18, 0.78)';
  g.lineWidth = lod >= 2 ? 1.5 : 1;
  g.strokeRect(s.x + 0.5, frontTop + 0.5, s.w - 1, wh - 1);

  // Overhanging 2.5D top horizontal cap plane with 1px cornice lip
  g.fillStyle = topCol;
  g.fillRect(s.x - 0.5, topY, s.w + 1, s.h + 1);
  // Strong top-left key light capstone bevel edge
  g.fillStyle = hiCol;
  g.fillRect(s.x - 0.5, topY, s.w + 1, 2.5);
  g.fillRect(s.x - 0.5, topY, 2.5, s.h + 1);
  // Bottom-right rim darkening
  g.fillStyle = pal.wallSide;
  g.fillRect(s.x - 0.5, topY + s.h - 1.5, s.w + 1, 2.5);
  g.fillRect(s.x + s.w - 1.5, topY, 2, s.h + 1);

  // Pillar capital accent rune/trim
  if (s.kind === 'pillar') {
    if (isCisternStone) {
      // Fluted vertical pilaster ribs + gilded bronze capital collar + pulsing rune band
      if (lod === 0) {
        g.fillStyle = 'rgba(255, 255, 255, 0.08)';
        g.fillRect(s.x + 4, frontTop + 4, 3, wh - 9);
        g.fillRect(s.x + Math.max(8, s.w * 0.45), frontTop + 4, 3, wh - 9);
      }
      g.fillStyle = '#c9934c';
      g.fillRect(s.x - 1, frontTop - 1, s.w + 2, 3);
      g.fillStyle = 'rgba(127, 224, 255, 0.55)';
      g.fillRect(s.x + 4, frontTop + Math.round(wh * 0.44), Math.max(4, s.w - 8), 2);
    }
    if (lod < 2) {
      g.strokeStyle = isCisternStone ? '#d4a359' : pal.accent;
      g.globalAlpha = faded ? 0.25 : 0.52;
      g.lineWidth = 1.2;
      g.strokeRect(s.x + 4.5, topY + 4.5, Math.max(2, s.w - 9), Math.max(2, s.h - 9));
    }
  }

  g.restore();
}

/** Renders 3/4 top-down environmental props (fountains, anvils, braziers, lanterns, crates, boats, echo bells, crystals). */
export function drawIsoProp(g: CanvasRenderingContext2D, p: IsoProp, pal: IsoBiomePalette, t: number, lod: 0 | 1 | 2 = 0): void {
  const x = Math.round(p.x);
  const y = Math.round(p.y);
  const col = p.color || pal.accent;
  g.save();
  if (p.kind === 'brazier' || p.kind === 'lantern') {
    drawIsoShadow(g, x, y, 8, 0, 0.42);
    // Iron pedestal
    g.fillStyle = '#2c3342';
    g.fillRect(x - 4, y - 10, 8, 10);
    g.fillStyle = '#505b73';
    g.fillRect(x - 6, y - 13, 12, 4);
    // Warm flickering flame + floor light pool (coarse disc on LOD 2 to save gradient fills)
    const fl = Math.sin(t * 9 + x) * 1.4;
    if (lod < 2 && activeRenderPerf.budget.shadowMode === 'full') {
      const grd = g.createRadialGradient(x, y - 14, 1, x, y - 10, 26);
      grd.addColorStop(0, col + '66');
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grd;
      g.beginPath();
      g.ellipse(x, y - 6, 26, 17, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y - 15 + fl * 0.4, 3.8, 0, Math.PI * 2);
    g.fill();
    if (lod < 2) {
      g.fillStyle = '#fff9db';
      g.beginPath();
      g.arc(x, y - 15.5, 1.8, 0, Math.PI * 2);
      g.fill();
    }
  } else if (p.kind === 'fountain') {
    // Central Dry Harbor stone fountain with shimmering turquoise water
    g.fillStyle = pal.wallFront;
    g.beginPath();
    g.ellipse(x, y, 24, 15, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = pal.wallTop;
    g.beginPath();
    g.ellipse(x, y - 4, 24, 14, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#185470';
    g.beginPath();
    g.ellipse(x, y - 4, 19, 10.5, 0, 0, Math.PI * 2);
    g.fill();
    // Animated water jet & concentric ripple
    const rip = (t * 14) % 15;
    g.strokeStyle = '#9be8ff';
    g.globalAlpha = Math.max(0.1, 1 - rip / 15) * 0.7;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(x, y - 4, 4 + rip, (4 + rip) * 0.56, 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
    g.fillStyle = '#7fe0ff';
    g.fillRect(x - 2, y - 14, 4, 10);
  } else if (p.kind === 'anvil') {
    drawIsoShadow(g, x, y, 9, 0, 0.5);
    g.fillStyle = '#252a36';
    g.fillRect(x - 6, y - 8, 12, 8);
    g.fillStyle = '#5c667a';
    g.fillRect(x - 9, y - 12, 18, 5);
    g.fillStyle = '#ff9a47';
    g.globalAlpha = 0.55 + Math.sin(t * 5) * 0.25;
    g.fillRect(x - 3, y - 11, 6, 2);
  } else if (p.kind === 'barrel' || p.kind === 'crate' || p.kind === 'bollard') {
    drawIsoShadow(g, x, y, 7, 0, 0.45);
    g.fillStyle = p.kind === 'bollard' ? '#3f4859' : '#5e4028';
    g.fillRect(x - 5, y - 10, 10, 10);
    g.fillStyle = p.kind === 'bollard' ? '#707e99' : '#855c3c';
    g.fillRect(x - 5, y - 12, 10, 5);
    g.strokeStyle = '#1b140d';
    g.lineWidth = 1;
    g.strokeRect(x - 5.5, y - 12.5, 11, 13);
  } else if (p.kind === 'boat') {
    const bob = Math.sin(t * 2.1 + x * 0.05) * 1.6;
    g.fillStyle = '#472f1e';
    g.beginPath();
    g.ellipse(x, y + bob, 26, 9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#6b4930';
    g.beginPath();
    g.ellipse(x, y - 2 + bob, 22, 6.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#8f6443';
    g.fillRect(x - 10, y - 4 + bob, 20, 3);
  } else if (p.kind === 'echo_bell' || p.kind === 'crystal' || p.kind === 'pipe_valve') {
    drawIsoShadow(g, x, y, 9, 0, 0.5);
    const bob = p.kind === 'crystal' ? Math.sin(t * 3 + x) * 2.2 : 0;
    g.fillStyle = '#24343d';
    g.fillRect(x - 6, y - 6, 12, 6);
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x, y - 22 + bob);
    g.lineTo(x + 7, y - 11 + bob);
    g.lineTo(x, y - 5 + bob);
    g.lineTo(x - 7, y - 11 + bob);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffffff';
    g.globalAlpha = 0.5;
    g.beginPath();
    g.moveTo(x, y - 21 + bob);
    g.lineTo(x - 2, y - 11 + bob);
    g.lineTo(x - 6, y - 11 + bob);
    g.closePath();
    g.fill();
  } else if (p.kind === 'tree') {
    // 3/4 Twisted Whisperwood / Thornmire Tree (gnarled trunk + layered sunlit foliage crown)
    const sc = p.scale || 1;
    const sway = Math.sin(t * 1.8 + x * 0.06) * 1.4;
    drawIsoShadow(g, x, y + 2, 16 * sc, 0, 0.48);
    g.fillStyle = '#36261a';
    g.fillRect(x - 4 * sc, y - 16 * sc, 8 * sc, 16 * sc);
    g.fillStyle = '#4f3827';
    g.fillRect(x - 3 * sc, y - 15 * sc, 3 * sc, 14 * sc);
    // Layered canopy blobs
    const leafDark = pal.id === 'thornmire' ? '#1e3a1e' : '#1b4332';
    const leafMid = pal.id === 'thornmire' ? '#365e26' : '#2d6a4f';
    const leafHi = pal.id === 'thornmire' ? '#84cc16' : '#74c69d';
    g.fillStyle = '#09140e';
    g.beginPath();
    g.ellipse(x + sway, y - 24 * sc, 16 * sc, 12 * sc, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = leafDark;
    g.beginPath();
    g.ellipse(x + sway, y - 24 * sc, 14 * sc, 10.5 * sc, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = leafMid;
    g.beginPath();
    g.ellipse(x - 4 * sc + sway, y - 27 * sc, 9.5 * sc, 7 * sc, 0, 0, Math.PI * 2);
    g.ellipse(x + 5 * sc + sway, y - 24 * sc, 8 * sc, 6 * sc, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = leafHi;
    g.globalAlpha = 0.6;
    g.beginPath();
    g.ellipse(x - 6 * sc + sway, y - 30 * sc, 5 * sc, 3.2 * sc, -0.2, 0, Math.PI * 2);
    g.fill();
  } else if (p.kind === 'fallen_log') {
    drawIsoShadow(g, x, y + 1, 18, 0, 0.44);
    g.fillStyle = '#2d1e14';
    g.fillRect(x - 16, y - 7, 32, 8);
    g.fillStyle = '#523824';
    g.fillRect(x - 15, y - 8, 30, 5);
    g.fillStyle = '#8b6343';
    g.beginPath();
    g.ellipse(x + 15, y - 4, 3.5, 4.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#4d7c0f';
    g.fillRect(x - 8, y - 8, 9, 2.5);
  } else if (p.kind === 'standing_stone') {
    drawIsoShadow(g, x, y + 1, 11, 0, 0.5);
    g.fillStyle = '#18222d';
    g.beginPath();
    g.moveTo(x - 7, y);
    g.lineTo(x - 5, y - 26);
    g.lineTo(x + 1, y - 30);
    g.lineTo(x + 7, y - 23);
    g.lineTo(x + 8, y);
    g.closePath();
    g.fill();
    g.fillStyle = pal.wallTop;
    g.beginPath();
    g.moveTo(x - 5, y - 1);
    g.lineTo(x - 4, y - 25);
    g.lineTo(x + 1, y - 28);
    g.lineTo(x + 5, y - 22);
    g.lineTo(x + 6, y - 1);
    g.closePath();
    g.fill();
    // Glowing carved rune down the stone face
    g.strokeStyle = col;
    g.globalAlpha = 0.65 + Math.sin(t * 3 + x) * 0.25;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x, y - 22);
    g.lineTo(x, y - 8);
    g.moveTo(x - 3, y - 17);
    g.lineTo(x + 3, y - 14);
    g.stroke();
  } else if (p.kind === 'idol' || p.kind === 'statue') {
    const sc = p.scale || 1;
    drawIsoShadow(g, x, y + 2, 13 * sc, 0, 0.52);
    // Stepped stone plinth
    g.fillStyle = pal.wallFront;
    g.fillRect(x - 10 * sc, y - 8 * sc, 20 * sc, 8 * sc);
    g.fillStyle = pal.wallTop;
    g.fillRect(x - 9 * sc, y - 10 * sc, 18 * sc, 3 * sc);
    // Carved robed figure / ancient idol torso & head
    g.fillStyle = pal.wallHighlight;
    g.fillRect(x - 6 * sc, y - 26 * sc, 12 * sc, 17 * sc);
    g.beginPath();
    g.arc(x, y - 30 * sc, 5.5 * sc, 0, Math.PI * 2);
    g.fill();
    // Accent glowing sigil / halo
    g.fillStyle = col;
    g.globalAlpha = 0.72 + Math.sin(t * 3.5 + x) * 0.2;
    g.beginPath();
    g.arc(x, y - 22 * sc, 2.8 * sc, 0, Math.PI * 2);
    g.fill();
  } else if (p.kind === 'sarcophagus') {
    drawIsoShadow(g, x, y + 2, 18, 0, 0.52);
    g.fillStyle = pal.wallFront;
    g.fillRect(x - 15, y - 11, 30, 11);
    g.fillStyle = pal.wallTop;
    g.fillRect(x - 16, y - 15, 32, 6);
    g.strokeStyle = col;
    g.globalAlpha = 0.55;
    g.lineWidth = 1.2;
    g.strokeRect(x - 12, y - 13.5, 24, 3);
  } else if (p.kind === 'banner') {
    drawIsoShadow(g, x, y + 1, 7, 0, 0.42);
    g.fillStyle = '#475569';
    g.fillRect(x - 1.5, y - 28, 3, 28);
    g.fillRect(x - 8, y - 26, 16, 2.5);
    const wave = Math.sin(t * 4.5 + x * 0.1) * 1.5;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(x - 6, y - 24);
    g.lineTo(x + 6, y - 24);
    g.lineTo(x + 6 + wave, y - 9);
    g.lineTo(x + wave, y - 5);
    g.lineTo(x - 6 + wave, y - 9);
    g.closePath();
    g.fill();
  } else if (p.kind === 'column_broken') {
    drawIsoShadow(g, x, y + 1, 11, 0, 0.5);
    g.fillStyle = pal.wallFront;
    g.fillRect(x - 8, y - 18, 16, 18);
    g.fillStyle = pal.wallTop;
    g.beginPath();
    g.moveTo(x - 8, y - 18);
    g.lineTo(x - 2, y - 23);
    g.lineTo(x + 4, y - 16);
    g.lineTo(x + 8, y - 20);
    g.lineTo(x + 8, y - 14);
    g.lineTo(x - 8, y - 14);
    g.closePath();
    g.fill();
    g.fillStyle = pal.wallHighlight;
    g.fillRect(x - 7, y - 17, 3, 15);
  }
  g.restore();
}

/**
 * 8-Directional 3/4 Top-Down Player Character Renderer (NO recycled side-view sprites!).
 * Visibly renders helmet/hair crown, armored pauldrons, cloak (N/NE/NW) vs tabard (S/SE/SW),
 * animated stepping boots, class silhouette, equipped weapon oriented in 360°, dodge afterimage,
 * and elliptical ground shadow scaled by hop z.
 */
function resolveArmorPalette(
  item: any,
  fallback: string
): {
  main: string;
  trim: string;
  accent: string;
  style: 'plate' | 'scale' | 'saintplate' | 'silk' | 'leather' | 'shadowcoat' | 'lensplate' | 'glass_plate';
  helmKind: 'greathelm' | 'sallet' | 'hood' | 'circlet' | 'crown' | 'mask' | 'saltmask' | 'prism_crown' | 'crimson_crown';
  pieceKind: 'plate' | 'brigandine' | 'templar' | 'silk' | 'leather' | 'mirage';
  setCrest?: string;
} {
  const b = String(item?.base || '').toLowerCase();
  const u = String(item?.u || item?.uniqueId || '').toLowerCase();
  const setId = String(item?.setId || '').toLowerCase();
  const rar = Number(item?.rar || 0);
  const rarTrim =
    rar >= 5 ? '#ff5cd6' : rar === 4 ? '#f59e0b' : rar === 3 ? '#ffe066' : rar === 2 ? '#60a5fa' : rar === 1 ? '#54d17a' : '#94a3b8';
  // Optional set-item color identity overrides so two warriors wearing different sets/bases read unmistakably!
  const setTint =
    setId.includes('cistern') || setId.includes('tide')
      ? { main: '#164e63', trim: '#7fe0ff', crest: '#38bdf8' }
      : setId.includes('ash') || setId.includes('ember') || setId.includes('pyre')
        ? { main: '#7f1d1d', trim: '#fb923c', crest: '#fde047' }
        : setId.includes('void') || setId.includes('astral')
          ? { main: '#3b0764', trim: '#e879f9', crest: '#c084fc' }
          : setId.includes('warden') || setId.includes('oath') || setId.includes('saint')
            ? { main: '#cbd5e1', trim: '#fbbf24', crest: '#fef08a' }
            : setId.includes('whisper') || setId.includes('thorn')
              ? { main: '#14532d', trim: '#a3e635', crest: '#86efac' }
              : null;

  let main = fallback;
  let trim = rarTrim;
  let accent = '#cbd5e1';
  let style: 'plate' | 'scale' | 'saintplate' | 'silk' | 'leather' | 'shadowcoat' | 'lensplate' | 'glass_plate' = 'leather';
  let helmKind: 'greathelm' | 'sallet' | 'hood' | 'circlet' | 'crown' | 'mask' | 'saltmask' | 'prism_crown' | 'crimson_crown' = 'greathelm';
  let pieceKind: 'plate' | 'brigandine' | 'templar' | 'silk' | 'leather' | 'mirage' = 'leather';

  if (u === 'lensplate') {
    return { main: '#244675', trim: '#7fe0ff', accent: '#d9a8ff', style: 'lensplate', helmKind: 'crown', pieceKind: 'templar', setCrest: '#7fe0ff' };
  }
  if (u === 'glass') {
    return { main: '#8c1d32', trim: '#ff9aa8', accent: '#ffe066', style: 'glass_plate', helmKind: 'crown', pieceKind: 'plate', setCrest: '#ff9aa8' };
  }
  if (u === 'saltmask') {
    return { main: '#e2ebf5', trim: '#7fe0ff', accent: '#38bdf8', style: 'silk', helmKind: 'saltmask', pieceKind: 'mirage', setCrest: '#7fe0ff' };
  }
  if (u === 'prism_chorus_crown') {
    return { main: '#f2c14e', trim: '#7fe0ff', accent: '#f0abfc', style: 'saintplate', helmKind: 'prism_crown', pieceKind: 'templar', setCrest: '#f0abfc' };
  }
  if (u === 'last') {
    return { main: '#a82237', trim: '#ffe066', accent: '#ff9aa8', style: 'plate', helmKind: 'crimson_crown', pieceKind: 'plate', setCrest: '#ff5d6c' };
  }
  if (u === 'cinder') {
    return { main: '#7d2820', trim: '#ff9a47', accent: '#ffe066', style: 'plate', helmKind: 'greathelm', pieceKind: 'plate', setCrest: '#ff7a3d' };
  }
  if (u === 'sky') {
    return { main: '#5cb5e0', trim: '#eef4ff', accent: '#7fe0ff', style: 'saintplate', helmKind: 'crown', pieceKind: 'templar', setCrest: '#7fe0ff' };
  }
  if (u === 'inkgrips') {
    return { main: '#1e1938', trim: '#c98aff', accent: '#7fe0ff', style: 'shadowcoat', helmKind: 'mask', pieceKind: 'mirage', setCrest: '#c98aff' };
  }
  if (u === 'tallowboots') {
    return { main: '#c99b53', trim: '#ff7a3d', accent: '#ffe066', style: 'leather', helmKind: 'hood', pieceKind: 'leather', setCrest: '#ffe066' };
  }
  if (u === 'rustgreaves') {
    return { main: '#7a442d', trim: '#f2c14e', accent: '#ff9a47', style: 'scale', helmKind: 'sallet', pieceKind: 'brigandine', setCrest: '#ff9a47' };
  }

  if (b.includes('hy_ar_es') || b.includes('greaves_ar_es') || b.includes('saint') || b.includes('crown')) {
    main = '#cfdbe8';
    trim = rar >= 3 ? rarTrim : '#fbbf24';
    accent = '#7fe0ff';
    style = 'saintplate';
    helmKind = 'crown';
    pieceKind = 'templar';
  } else if (b.includes('hy_ev_es') || b.includes('greaves_ev_es') || b.includes('shadow') || b.includes('mirage') || b.includes('mask')) {
    main = '#1b2744';
    trim = rar >= 3 ? rarTrim : '#c084fc';
    accent = '#5eead4';
    style = 'shadowcoat';
    helmKind = 'mask';
    pieceKind = 'mirage';
  } else if (b.includes('hy_ar_ev') || b.includes('greaves_hybrid') || b.includes('scale') || b.includes('sallet') || b.includes('brigandine')) {
    main = '#6e4e3a';
    trim = rar >= 3 ? rarTrim : '#54d17a';
    accent = '#f2c14e';
    style = 'scale';
    helmKind = 'sallet';
    pieceKind = 'brigandine';
  } else if (b.startsWith('es_') || b.includes('greaves_es') || b.includes('vestment') || b.includes('circlet')) {
    main = '#3b2878';
    trim = rar >= 3 ? rarTrim : '#c084fc';
    accent = '#7fe0ff';
    style = 'silk';
    helmKind = 'circlet';
    pieceKind = 'silk';
  } else if (b.startsWith('ev_') || b.includes('greaves_ev') || b.includes('garb') || b.includes('hood')) {
    main = '#285238';
    trim = rar >= 3 ? rarTrim : '#54d17a';
    accent = '#d9f99d';
    style = 'leather';
    helmKind = 'hood';
    pieceKind = 'leather';
  } else if (b) {
    // Pure armor/helm base: vary metal finish by rarity tier (iron -> steel -> cobalt -> gilded -> mythic)
    main = rar >= 5 ? '#312e81' : rar === 4 ? '#4b5c74' : rar === 3 ? '#5b6f8a' : rar === 2 ? '#586c84' : '#66758f';
    trim = rarTrim;
    accent = rar >= 3 ? '#fde047' : '#cbd5e1';
    style = 'plate';
    helmKind = 'greathelm';
    pieceKind = 'plate';
  }

  if (setTint) {
    main = setTint.main;
    trim = setTint.trim;
    accent = setTint.crest;
  }

  return { main, trim, accent, style, helmKind, pieceKind, setCrest: setTint?.crest || (rar >= 4 ? rarTrim : undefined) };
}

export function drawIsoPlayer(
  g: CanvasRenderingContext2D,
  p: any,
  cls: string,
  t: number,
  opts?: {
    isRemote?: boolean;
    weaponBase?: string;
    weaponColor?: string;
    armorColor?: string;
    helmColor?: string;
    cloakColor?: string;
    skinColor?: string;
    hairColor?: string;
    eyeColor?: string;
    trimColor?: string;
    race?: RaceId | string;
    hairStyle?: HairStyleId | string;
    detail?: FaceDetailId | string;
    backStyle?: BackStyleId | string;
    auraStyle?: AuraStyleId | string;
    hideHelm?: boolean;
    isYamato?: boolean;
    partyColor?: string;
    gear?: Record<string, any>;
  }
): void {
  const x = Math.round(p.x);
  const z = Math.max(0, Number(p.z || 0));
  const y = Math.round(p.y);
  const drawY = Math.round(y - z);
  const aim = Number.isFinite(p.aimAngle) ? p.aimAngle : p.face < 0 ? Math.PI : 0;
  const ax = Math.cos(aim);
  const ay = Math.sin(aim);
  const facingNorth = ay < -0.22;
  const spectral = Boolean(p.spectral);
  const rolling = (p.roll || 0) > 0;
  const swinging = (p.swing || 0) > 0;
  const speed = Math.hypot(p.vx || 0, p.vy || 0);
  const stride = speed > 10 && z <= 0.5 ? Math.sin((p.walkT || t * 11) * 1.2) : 0;

  // Stature affects torso & limb proportions WITHOUT warping the circular head/helm/halos!
  const raceDef = RACES[(opts?.race as RaceId) || 'human'] || RACES.human;
  const st = raceDef.traits.stature || 'normal';
  const stW = st === 'stout' ? 1.15 : st === 'lithe' ? 0.90 : st === 'tall' ? 1.04 : 1.0;
  const stH = st === 'stout' ? 0.91 : st === 'lithe' ? 1.02 : st === 'tall' ? 1.13 : 1.0;
  const shadowRx = 10.5 * stW;

  // Mandatory elliptical ground shadow
  drawIsoShadow(g, x, y, shadowRx, z, spectral ? 0.24 : 0.56);

  g.save();
  if (spectral) g.globalAlpha = 0.74;
  if (p.inv > 0.06 && !rolling) {
    g.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(x, y + 1, 12.5 * stW, 7.6, 0, 0, Math.PI * 2);
    g.stroke();
    if (Math.floor(t * 18) % 2 === 0) g.globalAlpha *= 0.82;
  }

  // Subtle party ring on floor for co-op clarity
  if (opts?.isRemote || opts?.partyColor) {
    g.strokeStyle = opts?.partyColor || '#7fe0ff';
    g.lineWidth = 1.2;
    g.globalAlpha = 0.58;
    g.beginPath();
    g.ellipse(x, y + 1, 11.5 * stW, 6.8, 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = spectral ? 0.74 : 1;
  }

  // Dodge I-Frame Cue
  if (rolling) {
    const mvSpd = Math.hypot(p.vx || 0, p.vy || 0);
    const rx = mvSpd > 10 ? (p.vx || 0) / mvSpd : ax;
    const ry = mvSpd > 10 ? (p.vy || 0) / mvSpd : ay;
    g.fillStyle = spectral ? 'rgba(155,242,234,0.22)' : 'rgba(125,211,252,0.22)';
    g.beginPath();
    g.ellipse(x - rx * 16, drawY - 9 * stH - ry * 10, 7.5 * stW, 9 * stH, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = spectral ? 'rgba(155,242,234,0.38)' : 'rgba(186,230,253,0.42)';
    g.beginPath();
    g.ellipse(x - rx * 8, drawY - 9 * stH - ry * 5, 8.5 * stW, 10 * stH, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#e0f2fe';
    g.lineWidth = 2.0;
    g.beginPath();
    g.ellipse(x, y + 1, 13.5 * stW, 8.2, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(x, y + 1, 15.8 * stW, 9.6, 0, 0, Math.PI * 2);
    g.stroke();
  }

  const gear = opts?.gear || {};
  const eqArmor = gear.armor || null;
  const eqHelm = opts?.hideHelm ? null : gear.helm || null;
  const eqGloves = gear.gloves || null;
  const eqGreaves = gear.greaves || null;
  const eqBoots = gear.boots || null;
  const eqBelt = gear.belt || null;
  const eqOff = gear.off || null;
  const eqMain = gear.main || null;

  const classFallback =
    opts?.armorColor ||
    (cls === 'melee'
      ? '#4b5563'
      : cls === 'ranger'
        ? '#355c3e'
        : cls === 'mage'
          ? '#433075'
          : cls === 'summoner'
            ? '#372847'
            : cls === 'thief'
              ? '#2a303d'
              : cls === 'spellblade'
                ? '#312e81'
                : '#4a3d5e');
  const chestPal = eqArmor
    ? resolveArmorPalette(eqArmor, classFallback)
    : { main: classFallback, trim: opts?.trimColor || '#64748b', accent: '#94a3b8', style: 'leather' as const, helmKind: 'hood' as const, pieceKind: 'leather' as const };
  const helmPal = eqHelm ? resolveArmorPalette(eqHelm, '#94a3b8') : null;
  const glovePal = eqGloves ? resolveArmorPalette(eqGloves, chestPal.trim) : null;
  const greavePal = eqGreaves ? resolveArmorPalette(eqGreaves, '#334155') : null;
  const bootPal = eqBoots ? resolveArmorPalette(eqBoots, '#1f2937') : null;

  const cloakCol =
    spectral
      ? '#5eead4'
      : opts?.cloakColor ||
        (chestPal.setCrest
          ? chestPal.setCrest
          : eqArmor?.rar >= 3
            ? chestPal.trim
            : raceDef.defaultCloak || '#3b8c86');
  const trimCol = spectral ? '#9bf2ea' : opts?.trimColor || chestPal.trim || raceDef.color || '#f2c14e';
  const skinCol = spectral ? '#b5fff8' : opts?.skinColor || raceDef.defaultSkin || '#e8c4a0';
  const hairCol = spectral ? '#7fe0ff' : opts?.hairColor || raceDef.defaultHair || '#473022';
  const eyeCol = spectral ? '#ffffff' : opts?.eyeColor || raceDef.defaultEye || '#1b2030';
  const hairStyle = String(opts?.hairStyle || 'spiky') as HairStyleId;
  const faceDetail = String(opts?.detail || raceDef.defaultDetail || 'none') as FaceDetailId;
  const backStyle = String(opts?.backStyle || 'cloak') as BackStyleId;
  const auraStyle = String(opts?.auraStyle || 'none') as AuraStyleId;

  const wepBase = String(opts?.weaponBase || eqMain?.base || '').toLowerCase();
  const isBow = wepBase.includes('bow') || wepBase.includes('crossbow');
  const wepRar = Number(eqMain?.rar || 0);
  const wepCol = opts?.isYamato
    ? '#7dd3fc'
    : opts?.weaponColor ||
      (wepRar >= 5 ? '#ff5cd6' : wepRar === 4 ? '#fbbf24' : wepRar === 3 ? '#fde047' : wepRar === 2 ? '#93c5fd' : '#e2e8f0');

  // 3-POSE ATTACK TIMING
  const swingDur = Math.max(0.11, Number(p.comboSwingDur || 0.22));
  const swingProg = swinging ? Math.max(0, Math.min(1, 1 - (p.swing || 0) / swingDur)) : 0;
  const bowDrawT = Number(p.bowDrawT || 0);
  const bowDrawMax = Math.max(0.14, Number(p.bowDrawMax || 0.22));
  const bowProg = bowDrawT > 0 ? Math.max(0, Math.min(1, 1 - bowDrawT / bowDrawMax)) : isBow && swinging ? swingProg : 0;
  const bowActive = isBow && (bowDrawT > 0 || swinging);

  let lungeDist = 0;
  if (swinging && !isBow) {
    if (swingProg < 0.26) lungeDist = -2.2 * (swingProg / 0.26);
    else if (swingProg < 0.65) lungeDist = 5.0 * Math.sin(((swingProg - 0.26) / 0.39) * Math.PI * 0.85);
    else lungeDist = 2.4 * (1 - (swingProg - 0.65) / 0.35);
  } else if (bowActive) {
    if (bowProg < 0.5) lungeDist = -1.8 * (bowProg / 0.5);
    else if (bowProg < 0.78) lungeDist = -3.0 * (1 - (bowProg - 0.5) / 0.28);
  }
  const bx = x + ax * lungeDist;
  const by = drawY + ay * lungeDist * 0.62;
  const breathe = speed <= 10 && z <= 0.5 && !swinging ? Math.sin(t * 2.9) * 0.55 : 0;
  const bob = Math.abs(stride) * 1.4 - breathe;

  // Derived vertical & horizontal body anchors (keep head crisp & circular!)
  const torsoCy = by - 10.2 * stH - bob;
  const shoulderY = torsoCy - 4.0 * stH;
  const waistY = torsoCy + 3.4 * stH;
  const headY = torsoCy - 7.3 * stH - breathe * 0.35;
  const handYBase = torsoCy + 0.6;

  const drawWeapon = () => {
    const dirSign = (p.comboCurStep || 0) % 2 === 0 ? 1 : -1;

    if (isBow) {
      const isCrossbow = wepBase.includes('crossbow');
      const bowHandX = bx + ax * (8.5 * stW);
      const bowHandY = handYBase + ay * 5.2;
      const drawAmount = bowActive
        ? bowProg < 0.52
          ? bowProg / 0.52
          : bowProg < 0.72
            ? Math.max(0, 1 - (bowProg - 0.52) / 0.14)
            : 0
        : 0;
      const snapFlash = bowActive && bowProg >= 0.52 && bowProg < 0.74;
      const bowRadius = isCrossbow ? 6.6 : 8.8 + drawAmount * 1.4;
      const arcSpan = isCrossbow ? 0.95 : 1.06 + drawAmount * 0.24;

      // Gauntlet
      g.fillStyle = '#090d16';
      g.beginPath();
      g.arc(bowHandX, bowHandY, 2.7, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = spectral ? '#9bf2ea' : glovePal ? glovePal.main : skinCol;
      g.beginPath();
      g.arc(bowHandX, bowHandY, 1.9, 0, Math.PI * 2);
      g.fill();

      const tip1X = bowHandX + Math.cos(aim - arcSpan) * bowRadius;
      const tip1Y = bowHandY + Math.sin(aim - arcSpan) * bowRadius * 0.82;
      const tip2X = bowHandX + Math.cos(aim + arcSpan) * bowRadius;
      const tip2Y = bowHandY + Math.sin(aim + arcSpan) * bowRadius * 0.82;
      const pullBack = drawAmount * 7.5;
      const nockX = bowHandX - ax * (2.5 + pullBack);
      const nockY = bowHandY - ay * (2.0 + pullBack * 0.78);

      // Taut string
      g.strokeStyle = snapFlash ? '#ffe066' : '#e2e8f0';
      g.lineWidth = snapFlash ? 1.8 : 1.1;
      g.beginPath();
      g.moveTo(tip1X, tip1Y);
      g.lineTo(nockX, nockY);
      g.lineTo(tip2X, tip2Y);
      g.stroke();

      // Bow stave with dark outline, core tint & horn-tipped limb caps
      g.strokeStyle = '#090d16';
      g.lineWidth = 3.8;
      g.beginPath();
      g.arc(bowHandX, bowHandY, bowRadius, aim - arcSpan, aim + arcSpan);
      g.stroke();
      g.strokeStyle = tintHex(wepCol, -24);
      g.lineWidth = 2.4;
      g.stroke();
      g.strokeStyle = tintHex(wepCol, 24);
      g.lineWidth = 1.2;
      g.stroke();

      g.fillStyle = '#fef3c7';
      g.beginPath();
      g.arc(tip1X, tip1Y, 1.2, 0, Math.PI * 2);
      g.arc(tip2X, tip2Y, 1.2, 0, Math.PI * 2);
      g.fill();

      if (drawAmount > 0.15) {
        const arrTipX = bowHandX + ax * (9.5 - pullBack * 0.25);
        const arrTipY = bowHandY + ay * (7.2 - pullBack * 0.18);
        g.strokeStyle = '#fde047';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(nockX, nockY);
        g.lineTo(arrTipX, arrTipY);
        g.stroke();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(arrTipX, arrTipY, 2.0, 0, Math.PI * 2);
        g.fill();
      }
      if (snapFlash) {
        g.strokeStyle = '#7fe0ff';
        g.globalAlpha = 0.78;
        g.lineWidth = 1.3;
        g.beginPath();
        g.arc(bowHandX + ax * 6, bowHandY + ay * 4.5, 4.5, aim - 0.9, aim + 0.9);
        g.stroke();
        g.globalAlpha = spectral ? 0.74 : 1;
      }
      return;
    }

    let swingAngleOff = dirSign * 0.24;
    let showTrail = false;
    if (swinging) {
      if (swingProg < 0.26) {
        const u = swingProg / 0.26;
        swingAngleOff = dirSign * (0.24 - 1.52 * u);
      } else if (swingProg < 0.66) {
        const u = (swingProg - 0.26) / 0.4;
        const ease = 1 - Math.pow(1 - u, 2.2);
        swingAngleOff = dirSign * (-1.28 + 2.46 * ease);
        showTrail = true;
      } else {
        const u = (swingProg - 0.66) / 0.34;
        swingAngleOff = dirSign * (1.18 - 0.94 * u);
      }
    }

    const wa = aim + swingAngleOff;
    const handReach = (swinging && swingProg >= 0.26 && swingProg < 0.68 ? 9.5 : 7.6) * stW;
    const hx = bx + Math.cos(wa) * handReach;
    const hy = handYBase + Math.sin(wa) * (handReach * 0.68);

    const isSpellbladeWep = wepBase === 'wandblade' || wepBase === 'tomeblade' || wepBase === 'staffblade' || wepBase === 'catalyst_maul';
    const isHeavy = wepBase.includes('great') || wepBase.includes('hammer') || wepBase.includes('axe') || wepBase.includes('halberd') || wepBase === 'staffblade' || wepBase === 'catalyst_maul';
    const isStaff = !isSpellbladeWep && (wepBase.includes('staff') || wepBase.includes('wand') || wepBase.includes('sceptre'));
    const isDagger = wepBase.includes('dagger') || wepBase.includes('claw');
    const len = opts?.isYamato
      ? 19.5
      : wepBase === 'staffblade'
        ? 21.0
        : wepBase === 'catalyst_maul'
          ? 18.5
          : wepBase === 'tomeblade'
            ? 17.2
            : wepBase === 'wandblade'
              ? 14.8
              : isHeavy
                ? 18.5
                : isStaff
                  ? 15.5
                  : isDagger
                    ? 10.5
                    : 14.5;
    const tx = hx + Math.cos(wa) * len;
    const ty = hy + Math.sin(wa) * len * 0.78;
    const perpX = -Math.sin(wa);
    const perpY = Math.cos(wa) * 0.78;

    if (showTrail) {
      g.save();
      g.strokeStyle = opts?.isYamato ? '#7dd3fc' : isSpellbladeWep ? '#818cf8' : wepCol;
      g.globalAlpha = 0.52;
      g.lineWidth = isHeavy ? 6.5 : 4.5;
      const startA = aim - dirSign * 1.15;
      g.beginPath();
      g.ellipse(
        bx,
        handYBase,
        handReach + len * 0.78,
        (handReach + len * 0.78) * 0.74,
        0,
        Math.min(startA, wa),
        Math.max(startA, wa)
      );
      g.stroke();
      g.restore();
    }

    // Weapon shaft / blade with dark outline + two-tone edge bevel
    g.strokeStyle = '#090d16';
    g.lineWidth = isHeavy ? 5.6 : isStaff ? 4.2 : 4.4;
    g.beginPath();
    g.moveTo(hx - Math.cos(wa) * 2.2, hy - Math.sin(wa) * 1.7);
    g.lineTo(tx, ty);
    g.stroke();

    if (wepBase === 'wandblade') {
      // Wandblade (Shortsword + Wand): crystal-cored blade + glowing wand tip spark
      g.strokeStyle = tintHex(wepCol, -12);
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(hx, hy);
      g.lineTo(tx, ty);
      g.stroke();
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(hx + Math.cos(wa) * 2.4, hy + Math.sin(wa) * 1.9);
      g.lineTo(tx, ty);
      g.stroke();
      // Winged wand-guard
      const gx = hx + Math.cos(wa) * 2.5;
      const gy = hy + Math.sin(wa) * 1.9;
      g.strokeStyle = trimCol;
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(gx - perpX * 3.1, gy - perpY * 3.1);
      g.lineTo(gx + perpX * 3.1, gy + perpY * 3.1);
      g.stroke();
      // Wand crystal tip glow
      g.fillStyle = '#7fe0ff';
      g.beginPath();
      g.arc(tx, ty, 2.2 + Math.sin(t * 9) * 0.35, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(tx, ty, 1.0, 0, Math.PI * 2);
      g.fill();
    } else if (wepBase === 'tomeblade') {
      // Tomeblade (Longsword + Tome): broad runed longsword + orbiting glowing open tome beside hilt
      g.strokeStyle = tintHex(wepCol, -14);
      g.lineWidth = 3.1;
      g.beginPath();
      g.moveTo(hx, hy);
      g.lineTo(tx, ty);
      g.stroke();
      g.strokeStyle = '#c4b5fd';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(hx + Math.cos(wa) * 3, hy + Math.sin(wa) * 2.3);
      g.lineTo(tx, ty);
      g.stroke();
      // Crossguard
      const gx = hx + Math.cos(wa) * 2.6;
      const gy = hy + Math.sin(wa) * 2.0;
      g.strokeStyle = trimCol;
      g.lineWidth = 2.0;
      g.beginPath();
      g.moveTo(gx - perpX * 3.4, gy - perpY * 3.4);
      g.lineTo(gx + perpX * 3.4, gy + perpY * 3.4);
      g.stroke();
      // Orbiting floating open grimoire hovering beside hilt
      const bookX = gx + perpX * 5.2;
      const bookY = gy + perpY * 5.2 + Math.sin(t * 5.5) * 1.3;
      g.fillStyle = '#090d16';
      g.fillRect(bookX - 3.6, bookY - 2.6, 7.2, 5.2);
      g.fillStyle = '#4c1d95';
      g.fillRect(bookX - 2.9, bookY - 2.0, 5.8, 4.0);
      g.fillStyle = '#f8fafc';
      g.fillRect(bookX - 2.3, bookY - 1.5, 2.0, 3.0);
      g.fillRect(bookX + 0.3, bookY - 1.5, 2.0, 3.0);
      g.fillStyle = '#7fe0ff';
      g.fillRect(bookX - 0.4, bookY - 1.5, 0.8, 3.0);
    } else if (wepBase === 'staffblade') {
      // Staffblade (Greatsword + Staff): long staff-haft, glowing astrolabe orb cradle & colossal crystal greatsword
      const orbX = hx + Math.cos(wa) * 5.6;
      const orbY = hy + Math.sin(wa) * 4.4;
      g.strokeStyle = '#78350f';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(hx - Math.cos(wa) * 2.4, hy - Math.sin(wa) * 1.9);
      g.lineTo(orbX, orbY);
      g.stroke();
      // Massive crystalline blade past the astrolabe cradle
      g.strokeStyle = tintHex(wepCol, -10);
      g.lineWidth = 4.0;
      g.beginPath();
      g.moveTo(orbX, orbY);
      g.lineTo(tx, ty);
      g.stroke();
      g.strokeStyle = '#e0f2fe';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(orbX, orbY);
      g.lineTo(tx, ty);
      g.stroke();
      // Astrolabe brass ring & levitating orb
      g.strokeStyle = trimCol;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(orbX, orbY, 3.8, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#38bdf8';
      g.beginPath();
      g.arc(orbX, orbY, 2.3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(orbX - 0.6, orbY - 0.6, 0.9, 0, Math.PI * 2);
      g.fill();
    } else if (wepBase === 'catalyst_maul') {
      // Catalyst Maul (Greathammer + Arcane Catalyst): split heavy maul cheeks caging a pulsing catalyst reactor
      g.strokeStyle = '#78350f';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(hx - Math.cos(wa) * 2.2, hy - Math.sin(wa) * 1.7);
      g.lineTo(tx, ty);
      g.stroke();
      const headSpan = 6.2;
      // Split cheeks with dark outline
      for (const side of [-1, 1]) {
        const cx1 = tx + perpX * (side * 3.0);
        const cy1 = ty + perpY * (side * 3.0);
        const cx2 = tx + perpX * (side * headSpan);
        const cy2 = ty + perpY * (side * headSpan);
        g.strokeStyle = '#090d16';
        g.lineWidth = 5.4;
        g.beginPath();
        g.moveTo(cx1, cy1);
        g.lineTo(cx2, cy2);
        g.stroke();
        g.strokeStyle = wepCol;
        g.lineWidth = 3.4;
        g.stroke();
      }
      // Pulsing arcane catalyst core caged in the center of the maul head
      const coreR = 2.9 + Math.sin(t * 10) * 0.4;
      g.fillStyle = '#a855f7';
      g.beginPath();
      g.arc(tx, ty, coreR, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#e0f2fe';
      g.beginPath();
      g.arc(tx, ty, coreR * 0.55, 0, Math.PI * 2);
      g.fill();
    } else if (isStaff) {
      g.strokeStyle = '#78350f';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(hx - Math.cos(wa) * 2.0, hy - Math.sin(wa) * 1.5);
      g.lineTo(tx, ty);
      g.stroke();
      // Rune cradle + glowing gem
      g.strokeStyle = trimCol;
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(tx, ty, 3.6, wa - 1.6, wa + 1.6);
      g.stroke();
      g.fillStyle = wepRar >= 3 ? wepCol : '#c084fc';
      g.beginPath();
      g.arc(tx, ty, 2.7, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(tx - 0.7, ty - 0.7, 1.0, 0, Math.PI * 2);
      g.fill();
    } else if (wepBase.includes('hammer') || wepBase.includes('axe')) {
      g.strokeStyle = '#78350f';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(hx - Math.cos(wa) * 2.0, hy - Math.sin(wa) * 1.5);
      g.lineTo(tx, ty);
      g.stroke();
      const headSpan = wepBase.includes('great') ? 5.8 : 4.8;
      g.strokeStyle = '#090d16';
      g.lineWidth = 5.0;
      g.beginPath();
      g.moveTo(tx - perpX * headSpan, ty - perpY * headSpan);
      g.lineTo(tx + perpX * headSpan, ty + perpY * headSpan);
      g.stroke();
      g.strokeStyle = wepCol;
      g.lineWidth = 3.2;
      g.stroke();
      g.strokeStyle = tintHex(wepCol, 36);
      g.lineWidth = 1.1;
      g.stroke();
    } else {
      // Sword / greatsword / yamato / dagger with crossguard + pommel + bevel
      g.strokeStyle = tintHex(wepCol, -18);
      g.lineWidth = opts?.isYamato ? 2.6 : isHeavy ? 3.4 : 2.3;
      g.beginPath();
      g.moveTo(hx, hy);
      g.lineTo(tx, ty);
      g.stroke();
      g.strokeStyle = opts?.isYamato ? '#e0f2fe' : tintHex(wepCol, 38);
      g.lineWidth = 1.0;
      g.beginPath();
      g.moveTo(hx + Math.cos(wa) * 2.5, hy + Math.sin(wa) * 1.9);
      g.lineTo(tx, ty);
      g.stroke();

      // Crossguard
      const gx = hx + Math.cos(wa) * 2.4;
      const gy = hy + Math.sin(wa) * 1.8;
      const gSpan = isHeavy ? 3.6 : 2.8;
      g.strokeStyle = '#090d16';
      g.lineWidth = 2.8;
      g.beginPath();
      g.moveTo(gx - perpX * gSpan, gy - perpY * gSpan);
      g.lineTo(gx + perpX * gSpan, gy + perpY * gSpan);
      g.stroke();
      g.strokeStyle = trimCol;
      g.lineWidth = 1.5;
      g.stroke();
    }

    // Weapon gripping gauntlet / bracer / silk wrap
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(hx, hy, glovePal?.pieceKind === 'plate' || glovePal?.pieceKind === 'templar' ? 3.2 : 2.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = spectral ? '#9bf2ea' : glovePal ? glovePal.main : skinCol;
    g.beginPath();
    g.arc(hx, hy, glovePal?.pieceKind === 'plate' || glovePal?.pieceKind === 'templar' ? 2.3 : 2.0, 0, Math.PI * 2);
    g.fill();
    if (glovePal && !spectral) {
      g.fillStyle = tintHex(glovePal.main, 26);
      g.fillRect(hx - 1.0, hy - 1.2, 1.5, 1.1);
      g.fillStyle = glovePal.trim;
      if (glovePal.pieceKind === 'templar' || glovePal.pieceKind === 'mirage') {
        g.fillRect(hx - 1.7, hy + 0.9, 3.4, 1.1);
      } else if (glovePal.pieceKind === 'silk') {
        g.fillRect(hx - 0.6, hy - 0.8, 1.2, 1.2);
      } else if (glovePal.pieceKind === 'brigandine') {
        g.fillRect(hx - 1.4, hy - 0.2, 2.8, 0.9);
      }
    }

    if (swinging && swingProg < 0.28) {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(tx, ty, 2.4, 0, Math.PI * 2);
      g.fill();
    }
  };

  const drawOffhand = () => {
    if (!eqOff) return;
    const ob = String(eqOff.base || '').toLowerCase();
    const oPal = resolveArmorPalette(eqOff, '#94a3b8');
    const ox = bx - ax * 2.2 - ay * (6.8 * stW);
    const oy = handYBase + ax * 4.4;
    if (ob.includes('shield') || ob.includes('buckler')) {
      const isBuckler = ob.includes('buckler');
      const rx = isBuckler ? 4.8 : 5.8;
      const ry = isBuckler ? 4.8 : 7.0;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = tintHex(oPal.main, -16);
      g.beginPath();
      g.ellipse(ox, oy, rx - 1.1, ry - 1.1, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = tintHex(oPal.main, 16);
      g.beginPath();
      g.ellipse(ox - 0.7, oy - 0.8, rx - 2.2, ry - 2.4, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = oPal.trim;
      g.lineWidth = 1.3;
      g.beginPath();
      g.ellipse(ox, oy, rx - 1.2, ry - 1.2, 0, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#fef08a';
      g.beginPath();
      g.arc(ox, oy, 1.4, 0, Math.PI * 2);
      g.fill();
    } else if (ob === 'spell_sigil') {
      const fl = Math.sin(t * 5.2) * 1.6;
      const sy = oy - 1.5 + fl;
      // Floating faceted arcane sigil diamond
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(ox, sy - 5.4);
      g.lineTo(ox + 4.4, sy);
      g.lineTo(ox, sy + 5.4);
      g.lineTo(ox - 4.4, sy);
      g.closePath();
      g.fill();
      g.fillStyle = eqOff?.u === 'sb_aether_sigil' ? '#38bdf8' : '#312e81';
      g.beginPath();
      g.moveTo(ox, sy - 4.2);
      g.lineTo(ox + 3.3, sy);
      g.lineTo(ox, sy + 4.2);
      g.lineTo(ox - 3.3, sy);
      g.closePath();
      g.fill();
      g.strokeStyle = eqOff?.u === 'sb_aether_sigil' ? '#e0f2fe' : '#f2c14e';
      g.lineWidth = 1.1;
      g.stroke();
      g.fillStyle = '#7fe0ff';
      g.beginPath();
      g.arc(ox, sy, 1.5, 0, Math.PI * 2);
      g.fill();
    } else if (ob.includes('focus') || ob.startsWith('ball_')) {
      const fl = Math.sin(t * 6) * 1.4;
      const orbCol = ob.startsWith('ball_') ? '#38bdf8' : '#a855f7';
      g.fillStyle = '#090d16';
      g.beginPath();
      g.arc(ox, oy - 2 + fl, 3.9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = orbCol;
      g.beginPath();
      g.arc(ox, oy - 2 + fl, 3.0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(ox - 0.9, oy - 3 + fl, 1.1, 0, Math.PI * 2);
      g.fill();
    }
  };

  // Ambient Appearance Aura (6 customizable styles!)
  if (!spectral && auraStyle !== 'none') {
    if (auraStyle === 'embers') {
      g.strokeStyle = 'rgba(255, 122, 61, 0.48)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(bx, y + 1, 13.5 * stW, 8, 0, 0, Math.PI * 2);
      g.stroke();
      for (let ai = 0; ai < 4; ai++) {
        const ph = (t * 1.45 + ai * 0.25) % 1;
        g.fillStyle = ph < 0.5 ? '#ffe066' : '#ff7a3d';
        g.globalAlpha = (1 - ph) * 0.88;
        g.fillRect(bx + Math.sin(t * 4.5 + ai * 1.8) * 10 - 1, by - 2 - ph * 22, 2.2, 2.2);
      }
      g.globalAlpha = 1;
    } else if (auraStyle === 'frost') {
      g.strokeStyle = 'rgba(127, 224, 255, 0.52)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(bx, y + 1, 14 * stW, 8.4, 0, 0, Math.PI * 2);
      g.stroke();
      for (let ai = 0; ai < 3; ai++) {
        const aa = t * 2.4 + ai * ((Math.PI * 2) / 3);
        const rx2 = bx + Math.cos(aa) * 12;
        const ry2 = by - 11 * stH + Math.sin(aa) * 5.5;
        g.fillStyle = '#e0f2fe';
        g.fillRect(rx2 - 1.3, ry2 - 1.3, 2.6, 2.6);
      }
    } else if (auraStyle === 'arcane') {
      g.strokeStyle = 'rgba(192, 132, 252, 0.56)';
      g.lineWidth = 1.3;
      g.beginPath();
      g.ellipse(bx, y + 1, 14.5 * stW, 8.6, 0, t * 2, t * 2 + Math.PI * 1.35);
      g.stroke();
      for (let ai = 0; ai < 3; ai++) {
        const aa = -t * 2.9 + ai * ((Math.PI * 2) / 3);
        g.fillStyle = ai % 2 === 0 ? '#d9a8ff' : '#7fe0ff';
        g.beginPath();
        g.arc(bx + Math.cos(aa) * 11.5, by - 12 * stH + Math.sin(aa) * 5, 1.8, 0, Math.PI * 2);
        g.fill();
      }
    } else if (auraStyle === 'shadow') {
      g.fillStyle = 'rgba(76, 29, 149, 0.30)';
      g.beginPath();
      g.ellipse(bx, y + 1, (14.5 + Math.sin(t * 4) * 1.4) * stW, 8.5, 0, 0, Math.PI * 2);
      g.fill();
      for (let ai = 0; ai < 3; ai++) {
        const aa = t * 2.1 + ai * 2.1;
        g.fillStyle = '#a855f7';
        g.globalAlpha = 0.65;
        g.beginPath();
        g.arc(bx + Math.cos(aa) * 10, by - 8 * stH - Math.abs(Math.sin(t * 3 + ai)) * 9, 2.2, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    } else if (auraStyle === 'golden') {
      g.strokeStyle = 'rgba(253, 224, 71, 0.62)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(bx, y + 1, 14 * stW, 8.2, 0, 0, Math.PI * 2);
      g.stroke();
      for (let ai = 0; ai < 4; ai++) {
        const ph = (t * 1.15 + ai * 0.25) % 1;
        g.fillStyle = ph < 0.5 ? '#ffffff' : '#fde047';
        g.globalAlpha = (1 - ph) * 0.85;
        g.fillRect(bx + Math.cos(t * 3.2 + ai * 1.6) * 9.5 - 1, by - 3 - ph * 22, 2, 2);
      }
      g.globalAlpha = 1;
    }
  }

  if (facingNorth) {
    drawWeapon();
    drawOffhand();
  }

  // Signature Set / Unique Presence
  if (!spectral) {
    const activeSetId = String(eqArmor?.setId || eqHelm?.setId || eqMain?.setId || '').toLowerCase();
    const isUniqueMain = Boolean(eqMain && (eqMain.rar >= 4 || eqMain.uniqueId));
    if (opts?.isYamato) {
      for (let yi = 0; yi < 3; yi++) {
        const ya = t * 3.4 + yi * ((Math.PI * 2) / 3);
        g.fillStyle = yi === 0 ? '#e0f2fe' : '#38bdf8';
        g.fillRect(bx + Math.cos(ya) * 12 - 1, by - 9 * stH + Math.sin(ya) * 6 - 1, 2.2, 2.2);
      }
    } else if (activeSetId.includes('cistern') || activeSetId.includes('tide')) {
      g.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(bx, y + 1, 13 + Math.sin(t * 4) * 1.2, 7.6, 0, t * 2, t * 2 + Math.PI * 1.4);
      g.stroke();
    } else if (activeSetId.includes('ash') || activeSetId.includes('ember') || activeSetId.includes('pyre')) {
      for (let ei = 0; ei < 3; ei++) {
        const ph = (t * 1.8 + ei * 0.33) % 1;
        g.fillStyle = ph < 0.5 ? '#fde047' : '#fb923c';
        g.globalAlpha = (1 - ph) * 0.85;
        g.fillRect(bx + Math.sin(t * 5 + ei * 2) * 8 - 1, by - 4 - ph * 18, 2, 2);
      }
      g.globalAlpha = 1;
    } else if (activeSetId.includes('void') || activeSetId.includes('astral')) {
      for (let vi = 0; vi < 2; vi++) {
        const va = -t * 2.8 + vi * Math.PI;
        g.fillStyle = '#e879f9';
        g.beginPath();
        g.arc(bx + Math.cos(va) * 11, by - 11 * stH + Math.sin(va) * 5, 1.8, 0, Math.PI * 2);
        g.fill();
      }
    } else if (activeSetId.includes('warden') || activeSetId.includes('oath') || activeSetId.includes('saint')) {
      g.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(bx, headY - 10.5, 6.2, 2.2, 0, 0, Math.PI * 2);
      g.stroke();
    } else if (isUniqueMain) {
      g.strokeStyle = eqMain.rar >= 5 ? 'rgba(255, 92, 214, 0.5)' : 'rgba(251, 191, 36, 0.44)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(bx, y + 1, 12.2 * stW, 7.2, 0, t * 1.8, t * 1.8 + Math.PI * 1.1);
      g.stroke();
    }
  }

  // Helper: Draw all 7 Back Styles with multi-tone cloth folds / feather layering / relic packs
  const drawIsoBackStyle = (isBackFacing: boolean) => {
    const capeSway = Math.sin(t * 5.2 + stride) * 1.4 - (isBackFacing ? 0 : ax * 2.2);
    const bs = spectral ? 'cloak' : backStyle;
    const shX = 6.6 * stW;
    const wingY = shoulderY + 1.5;

    if (bs === 'wings_feathered') {
      const flap = Math.sin(t * 5.2) * 2.2;
      for (const sgn of [-1, 1]) {
        // Outer dark silhouette
        g.fillStyle = '#090d16';
        g.beginPath();
        g.moveTo(bx + sgn * 3 * stW, wingY - 1);
        g.lineTo(bx + sgn * (15.6 * stW), wingY - 10.5 + flap);
        g.lineTo(bx + sgn * (17.0 * stW), wingY - 2.5 + flap * 0.7);
        g.lineTo(bx + sgn * (12.4 * stW), wingY + 5.5 + flap * 0.4);
        g.lineTo(bx + sgn * 3 * stW, wingY + 4.5);
        g.closePath();
        g.fill();
        // Shadowed primary feathers
        g.fillStyle = tintHex(cloakCol, -22);
        g.beginPath();
        g.moveTo(bx + sgn * 3.4 * stW, wingY - 0.5);
        g.lineTo(bx + sgn * (14.4 * stW), wingY - 9.2 + flap);
        g.lineTo(bx + sgn * (15.4 * stW), wingY - 2.2 + flap * 0.7);
        g.lineTo(bx + sgn * (11.5 * stW), wingY + 4.5 + flap * 0.4);
        g.lineTo(bx + sgn * 3.4 * stW, wingY + 3.8);
        g.closePath();
        g.fill();
        // Lit upper covert feathers
        g.fillStyle = tintHex(cloakCol, 22);
        g.beginPath();
        g.moveTo(bx + sgn * 3.6 * stW, wingY - 0.4);
        g.lineTo(bx + sgn * (13.4 * stW), wingY - 8.4 + flap);
        g.lineTo(bx + sgn * (10.5 * stW), wingY - 2.2 + flap * 0.6);
        g.lineTo(bx + sgn * 4.5 * stW, wingY + 1.5);
        g.closePath();
        g.fill();
        // Gold/trim leading edge quill
        g.strokeStyle = trimCol;
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(bx + sgn * 4.5 * stW, wingY - 0.2);
        g.lineTo(bx + sgn * (14.0 * stW), wingY - 8.8 + flap);
        g.stroke();
      }
      return;
    }

    if (bs === 'wings_shadow') {
      const flap = Math.sin(t * 5.8) * 2.4;
      for (const sgn of [-1, 1]) {
        g.fillStyle = '#070912';
        g.beginPath();
        g.moveTo(bx + sgn * 3 * stW, wingY);
        g.lineTo(bx + sgn * (16.2 * stW), wingY - 11.2 + flap);
        g.lineTo(bx + sgn * (13.2 * stW), wingY - 1.5 + flap * 0.5);
        g.lineTo(bx + sgn * (15.6 * stW), wingY + 2.8 + flap * 0.3);
        g.lineTo(bx + sgn * (8.2 * stW), wingY + 6.5);
        g.closePath();
        g.fill();
        g.fillStyle = tintHex(cloakCol, -18);
        g.beginPath();
        g.moveTo(bx + sgn * 3.5 * stW, wingY + 0.5);
        g.lineTo(bx + sgn * (14.6 * stW), wingY - 9.4 + flap);
        g.lineTo(bx + sgn * (11.8 * stW), wingY - 1.5 + flap * 0.5);
        g.lineTo(bx + sgn * (14.0 * stW), wingY + 2.2 + flap * 0.3);
        g.lineTo(bx + sgn * (8.0 * stW), wingY + 5.2);
        g.closePath();
        g.fill();
        // Wing spine + violet tip
        g.strokeStyle = tintHex(cloakCol, 32);
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(bx + sgn * 3.6 * stW, wingY + 0.4);
        g.lineTo(bx + sgn * (14.5 * stW), wingY - 9.5 + flap);
        g.stroke();
        g.fillStyle = '#e056fd';
        g.fillRect(bx + sgn * (14.6 * stW) - 1, wingY - 10.2 + flap, 2.1, 2.1);
      }
      return;
    }

    if (bs === 'scarf') {
      const tailX = isBackFacing ? -ax * 2.5 + capeSway : -ax * 4.5 + capeSway;
      g.strokeStyle = '#090d16';
      g.lineWidth = 4.6;
      g.beginPath();
      g.moveTo(bx, shoulderY);
      g.quadraticCurveTo(bx + tailX * 0.6, torsoCy + 1, bx + tailX - 5.2 * stW, by - 3.5);
      g.stroke();
      g.strokeStyle = cloakCol;
      g.lineWidth = 2.8;
      g.stroke();
      g.strokeStyle = tintHex(cloakCol, 24);
      g.lineWidth = 1.1;
      g.stroke();
      g.fillStyle = trimCol;
      g.fillRect(bx + tailX - 6.2 * stW, by - 4.4, 2.6, 1.9);
      return;
    }

    if (bs === 'pack') {
      if (isBackFacing) {
        g.fillStyle = '#090d16';
        g.fillRect(bx - 6.0 * stW, shoulderY - 1, 12.0 * stW, 11.2);
        g.fillStyle = '#6b4728';
        g.fillRect(bx - 5.0 * stW, shoulderY, 10.0 * stW, 9.2);
        // Bedroll top
        g.fillStyle = '#8b5e34';
        g.fillRect(bx - 5.2 * stW, shoulderY - 2.2, 10.4 * stW, 2.8);
        // Leather flap + brass buckle
        g.fillStyle = trimCol;
        g.fillRect(bx - 5.0 * stW, shoulderY + 1.0, 10.0 * stW, 1.8);
        g.fillStyle = '#fde047';
        g.fillRect(bx - 1.2, shoulderY + 1.4, 2.4, 2.0);
        // Glowing side vial
        g.fillStyle = '#38bdf8';
        g.fillRect(bx + 3.0 * stW, shoulderY + 4.4, 2.2, 3.4);
      } else {
        g.fillStyle = '#090d16';
        g.fillRect(bx - 8.6 * stW, shoulderY - 0.5, 3.8, 8.8);
        g.fillStyle = '#6b4728';
        g.fillRect(bx - 7.8 * stW, shoulderY + 0.4, 2.4, 7.0);
        g.fillStyle = trimCol;
        g.fillRect(bx - 7.8 * stW, shoulderY + 0.4, 2.4, 2.0);
      }
      return;
    }

    if (bs === 'none') return;

    if (bs === 'tattered') {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - shX - 0.8, shoulderY);
      g.lineTo(bx + shX + 0.8, shoulderY);
      g.lineTo(bx + (shX + 2.0) + capeSway, by - 2.6);
      g.lineTo(bx + 4.2 + capeSway, by - 5.4);
      g.lineTo(bx + capeSway, by - 2.0);
      g.lineTo(bx - 4.2 + capeSway, by - 5.6);
      g.lineTo(bx - (shX + 2.0) + capeSway, by - 2.8);
      g.closePath();
      g.fill();
      g.fillStyle = tintHex(cloakCol, -18);
      g.beginPath();
      g.moveTo(bx - shX + 0.3, shoulderY + 0.6);
      g.lineTo(bx + shX - 0.3, shoulderY + 0.6);
      g.lineTo(bx + (shX + 1.0) + capeSway, by - 3.6);
      g.lineTo(bx + 4.0 + capeSway, by - 6.2);
      g.lineTo(bx + capeSway, by - 3.0);
      g.lineTo(bx - 4.0 + capeSway, by - 6.4);
      g.lineTo(bx - (shX + 1.0) + capeSway, by - 3.8);
      g.closePath();
      g.fill();
      g.fillStyle = tintHex(cloakCol, 14);
      g.beginPath();
      g.moveTo(bx - 2.4, shoulderY + 0.8);
      g.lineTo(bx + 2.4, shoulderY + 0.8);
      g.lineTo(bx + 1.2 + capeSway, by - 3.6);
      g.lineTo(bx - 2.0 + capeSway, by - 4.0);
      g.closePath();
      g.fill();
      return;
    }

    // Default 'cloak' (+ Shadowsilk split coat-tails)
    if (eqArmor && chestPal.style === 'shadowcoat' && !spectral) {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - shX - 0.5, torsoCy - 1.5);
      g.lineTo(bx - 1.4, torsoCy - 1.5);
      g.lineTo(bx - 3.2 + capeSway, by - 1.5);
      g.lineTo(bx - (shX + 2.2) + capeSway, by - 2.5);
      g.closePath();
      g.moveTo(bx + 1.4, torsoCy - 1.5);
      g.lineTo(bx + shX + 0.5, torsoCy - 1.5);
      g.lineTo(bx + (shX + 2.2) + capeSway, by - 2.5);
      g.lineTo(bx + 3.2 + capeSway, by - 1.5);
      g.closePath();
      g.fill();
      g.fillStyle = chestPal.main;
      g.beginPath();
      g.moveTo(bx - shX + 0.3, torsoCy - 1.0);
      g.lineTo(bx - 2.0, torsoCy - 1.0);
      g.lineTo(bx - 3.6 + capeSway, by - 2.2);
      g.lineTo(bx - (shX + 1.3) + capeSway, by - 3.0);
      g.closePath();
      g.moveTo(bx + 2.0, torsoCy - 1.0);
      g.lineTo(bx + shX - 0.3, torsoCy - 1.0);
      g.lineTo(bx + (shX + 1.3) + capeSway, by - 3.0);
      g.lineTo(bx + 3.6 + capeSway, by - 2.2);
      g.closePath();
      g.fill();
    } else {
      const botHalf = (isBackFacing ? 6.8 : 8.5) * stW;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - shX - 0.8, shoulderY);
      g.lineTo(bx + shX + 0.8, shoulderY);
      g.lineTo(bx + botHalf + capeSway, by - 3.1);
      g.lineTo(bx - botHalf + capeSway, by - 3.1);
      g.closePath();
      g.fill();
      g.fillStyle = tintHex(cloakCol, -18);
      g.beginPath();
      g.moveTo(bx - shX + 0.3, shoulderY + 0.6);
      g.lineTo(bx + shX - 0.3, shoulderY + 0.6);
      g.lineTo(bx + (botHalf - 1.1) + capeSway, by - 3.9);
      g.lineTo(bx - (botHalf - 1.1) + capeSway, by - 3.9);
      g.closePath();
      g.fill();
      // Vertical cape pleat highlight
      g.fillStyle = tintHex(cloakCol, 16);
      g.beginPath();
      g.moveTo(bx - 3.2, shoulderY + 0.8);
      g.lineTo(bx + 1.8, shoulderY + 0.8);
      g.lineTo(bx + 2.4 + capeSway, by - 4.2);
      g.lineTo(bx - 3.6 + capeSway, by - 4.2);
      g.closePath();
      g.fill();
      if (isBackFacing) {
        g.fillStyle = trimCol;
        g.fillRect(bx - (botHalf - 1.8) + capeSway, by - 5.1, (botHalf - 1.8) * 2, 1.4);
      }
    }
  };

  // Back layer DRAWN BEHIND legs & torso when facing south/front so capes never cut off legs!
  if (!facingNorth) {
    drawIsoBackStyle(false);
    if (eqOff && String(eqOff.base || '').toLowerCase() === 'quiver') {
      g.fillStyle = '#090d16';
      g.fillRect(bx + 2.4 * stW, shoulderY - 3.2, 4.7, 9);
      g.fillStyle = '#78350f';
      g.fillRect(bx + 3.0 * stW, shoulderY - 2.6, 3.5, 8);
      g.fillStyle = '#fef08a';
      g.fillRect(bx + 3.0 * stW, shoulderY - 4.6, 1.5, 2.5);
      g.fillRect(bx + 5.0 * stW, shoulderY - 4.1, 1.5, 2.5);
    }
  }

  // Analytical 2-Bone IK stepping Legs, Greaves & Grounded Boots (adapts smoothly to stairs & slopes)
  const ikMoving = speed > 10 && z <= 0.5;
  const ikWalkPhase = (p.walkT || t * 11) * 1.2;
  const ikFaceDir: -1 | 1 = ax >= 0 ? 1 : -1;
  const slopeDy = Number(p.slopeDy || 0);
  const footSpread = 4.9 * stW;
  const hipY = torsoCy + 4.4;
  const lIk = computeBipedFootIK(bx - footSpread * 0.68, hipY, ikWalkPhase, ikMoving, -1, ikFaceDir, 3.2, 2.7, 3.9, 3.9, by - 1.6, slopeDy);
  const rIk = computeBipedFootIK(bx + footSpread * 0.68, hipY, ikWalkPhase, ikMoving, 1, ikFaceDir, 3.2, 2.7, 3.9, 3.9, by - 1.6, slopeDy);

  const legCol = spectral ? '#5eead4' : eqGreaves ? tintHex(greavePal!.main, -8) : '#334155';
  const bCol = spectral ? '#2dd4bf' : bootPal ? bootPal.main : '#232836';
  const legsArr = [lIk, rIk];
  for (let li = 0; li < legsArr.length; li++) {
    const leg = legsArr[li];
    // Dark ink articulated limb silhouette (hip -> knee -> ankle)
    g.strokeStyle = '#090d16';
    g.lineWidth = 4.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(leg.hipX, leg.hipY);
    g.lineTo(leg.kneeX, leg.kneeY);
    g.lineTo(leg.footX, leg.footY - 0.8);
    g.stroke();

    // Inner thigh & greave fill
    g.strokeStyle = legCol;
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(leg.hipX, leg.hipY);
    g.lineTo(leg.kneeX, leg.kneeY);
    g.lineTo(leg.footX, leg.footY - 0.8);
    g.stroke();

    if (eqGreaves && greavePal && !spectral) {
      if (greavePal.pieceKind === 'mirage') {
        // Glowing crescent knee-guards
        g.fillStyle = greavePal.trim;
        g.fillRect(leg.kneeX - 1.8, leg.kneeY - 1.4, 3.6, 1.8);
        g.fillStyle = greavePal.accent;
        g.fillRect(leg.kneeX - 0.9, leg.kneeY - 0.8, 1.8, 1.0);
      } else if (greavePal.pieceKind === 'templar') {
        g.fillStyle = '#090d16';
        g.fillRect(leg.kneeX - 2.1, leg.kneeY - 1.6, 4.2, 2.8);
        g.fillStyle = greavePal.trim;
        g.fillRect(leg.kneeX - 1.6, leg.kneeY - 1.2, 3.2, 2.0);
        g.fillStyle = greavePal.accent;
        g.fillRect(leg.kneeX - 0.6, leg.kneeY - 0.7, 1.2, 1.1);
      } else if (greavePal.pieceKind === 'silk') {
        g.fillStyle = greavePal.accent;
        g.fillRect(leg.kneeX - 1.0, leg.kneeY - 0.9, 2.0, 1.2);
        g.fillStyle = '#f2c14e';
        g.fillRect(leg.footX - 1.8, leg.footY - 2.6, 3.6, 0.9);
      } else if (greavePal.pieceKind === 'brigandine') {
        g.fillStyle = '#cfd9f2';
        g.fillRect(leg.kneeX - 1.7, leg.kneeY - 1.2, 3.4, 1.5);
        g.fillStyle = '#f2c14e';
        g.fillRect(leg.kneeX - 0.5, leg.kneeY - 0.9, 1.0, 0.9);
      } else {
        g.fillStyle = greavePal.trim;
        g.fillRect(leg.kneeX - 1.6, leg.kneeY - 1.3, 3.2, 1.6);
      }
    }

    // Planted boot / sabaton / strider wing / arcane slipper at IK foot endpoint
    const bKind = bootPal?.pieceKind || 'plate';
    const bWing = !spectral && eqBoots && (String(eqBoots.base || '').includes('strider') || eqBoots.u === 'cinder' || eqBoots.u === 'tallowboots' || bKind === 'templar');
    if (bWing) {
      g.fillStyle = eqBoots.u === 'cinder' ? '#ff7a3d' : bootPal?.trim || '#a8f288';
      const wDir = li === 0 ? -1 : 1;
      g.beginPath();
      g.moveTo(leg.footX + wDir * 1.4, leg.footY - 1.4);
      g.lineTo(leg.footX + wDir * 4.2, leg.footY - 3.6);
      g.lineTo(leg.footX + wDir * 3.4, leg.footY - 0.8);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#090d16';
    g.fillRect(leg.footX - 2.8, leg.footY - 2.1, 5.6, 4.0);
    g.fillStyle = tintHex(bCol, -12);
    g.fillRect(leg.footX - 2.1, leg.footY - 1.5, 4.2, 2.8);
    g.fillStyle = tintHex(bCol, 28);
    g.fillRect(leg.footX - 1.7, leg.footY - 1.2, 2.5, 1.2);
    if (bootPal && !spectral) {
      if (bKind === 'mirage' || eqBoots?.u === 'cinder') {
        g.fillStyle = eqBoots?.u === 'cinder' ? '#ffe066' : bootPal.accent;
        g.fillRect(leg.footX - 2.1, leg.footY + 0.6, 4.2, 0.9);
      } else if (bKind === 'silk' || bKind === 'templar' || (eqBoots?.rar || 0) >= 2) {
        g.fillStyle = bootPal.trim;
        g.fillRect(leg.footX - 2.1, leg.footY - 1.6, 4.2, 0.9);
      }
    }
  }

  // 6 DISTINCT MULTI-TONE CHEST ARMOR SILHOUETTES
  const isWideRobe = eqArmor && chestPal.style === 'silk';
  const torsoRx = (isWideRobe ? 8.6 : eqArmor && (chestPal.style === 'plate' || chestPal.style === 'saintplate') ? 8.4 : eqArmor ? 7.4 : 6.9) * stW;
  const torsoRy = 6.6 * stH;
  g.fillStyle = '#090d16';
  g.beginPath();
  if (isWideRobe) {
    g.moveTo(bx - 6.0 * stW, shoulderY - 1.2);
    g.lineTo(bx + 6.0 * stW, shoulderY - 1.2);
    g.lineTo(bx + 9.2 * stW, by - 2.5);
    g.lineTo(bx - 9.2 * stW, by - 2.5);
    g.closePath();
  } else {
    g.ellipse(bx, torsoCy, torsoRx, torsoRy, 0, 0, Math.PI * 2);
  }
  g.fill();

  const armorMain = spectral ? '#2dd4bf' : chestPal.main;
  g.fillStyle = tintHex(armorMain, -18);
  g.beginPath();
  if (isWideRobe) {
    g.moveTo(bx - 5.0 * stW, shoulderY - 0.3);
    g.lineTo(bx + 5.0 * stW, shoulderY - 0.3);
    g.lineTo(bx + 7.8 * stW, by - 3.5);
    g.lineTo(bx - 7.8 * stW, by - 3.5);
    g.closePath();
  } else {
    g.ellipse(bx, torsoCy, torsoRx - 1.2, torsoRy - 1.1, 0, 0, Math.PI * 2);
  }
  g.fill();

  // Top-left midtone chest plate/tunic highlight
  g.fillStyle = tintHex(armorMain, 16);
  g.beginPath();
  if (isWideRobe) {
    g.moveTo(bx - 4.6 * stW, shoulderY + 0.2);
    g.lineTo(bx + 2.5 * stW, shoulderY + 0.2);
    g.lineTo(bx + 3.5 * stW, by - 5.0);
    g.lineTo(bx - 6.6 * stW, by - 4.5);
    g.closePath();
  } else {
    g.ellipse(bx - 1.0, torsoCy - 0.8, torsoRx - 2.4, torsoRy - 2.2, 0, 0, Math.PI * 2);
  }
  g.fill();

  if (eqArmor && !spectral) {
    if (chestPal.style === 'plate') {
      const pX = 7.0 * stW;
      // Layered steel pauldrons + trim rim + gorget collar
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(bx - pX, shoulderY + 1.6, 4.3, 3.3, -0.26, 0, Math.PI * 2);
      g.ellipse(bx + pX, shoulderY + 1.6, 4.3, 3.3, 0.26, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = tintHex(chestPal.main, 16);
      g.beginPath();
      g.ellipse(bx - pX, shoulderY + 1.5, 3.2, 2.3, -0.26, 0, Math.PI * 2);
      g.ellipse(bx + pX, shoulderY + 1.5, 3.2, 2.3, 0.26, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = chestPal.trim;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(bx - pX, shoulderY + 1.8, 3.1, Math.PI * 0.15, Math.PI * 0.85);
      g.stroke();
      g.beginPath();
      g.arc(bx + pX, shoulderY + 1.8, 3.1, Math.PI * 0.15, Math.PI * 0.85);
      g.stroke();
      // Gorget + chevron cuirass ridge
      g.fillStyle = '#1e293b';
      g.fillRect(bx - 3.6 * stW, shoulderY - 0.8, 7.2 * stW, 1.8);
      g.strokeStyle = chestPal.trim;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(bx - 4.6 * stW, shoulderY + 0.9);
      g.lineTo(bx, waistY - 0.4);
      g.lineTo(bx + 4.6 * stW, shoulderY + 0.9);
      g.stroke();
      g.fillStyle = chestPal.accent;
      g.fillRect(bx - 1.1, torsoCy - 1.6, 2.2, 2.2);
      // Hip tassets
      g.fillStyle = tintHex(chestPal.main, -12);
      g.fillRect(bx - 5.2 * stW, waistY + 1.4, 3.2 * stW, 2.8);
      g.fillRect(bx + 2.0 * stW, waistY + 1.4, 3.2 * stW, 2.8);
    } else if (chestPal.style === 'lensplate') {
      // Mirrored Cistern prism-glass cuirass with glowing refraction lens core
      const pX = 6.8 * stW;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(bx - pX, shoulderY + 1.5, 4.0, 3.0, -0.25, 0, Math.PI * 2);
      g.ellipse(bx + pX, shoulderY + 1.5, 4.0, 3.0, 0.25, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#38bdf8';
      g.beginPath();
      g.ellipse(bx - pX, shoulderY + 1.5, 2.8, 2.0, -0.25, 0, Math.PI * 2);
      g.ellipse(bx + pX, shoulderY + 1.5, 2.8, 2.0, 0.25, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#090d16';
      g.beginPath();
      g.arc(bx, torsoCy - 0.2, 3.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#7fe0ff';
      g.beginPath();
      g.arc(bx, torsoCy - 0.2, 2.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(bx - 0.8, torsoCy - 0.9, 1.0, 0, Math.PI * 2);
      g.fill();
    } else if (chestPal.style === 'glass_plate') {
      // Fractured crimson glass-heart plate with glowing golden cracks
      g.strokeStyle = '#ffe066';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(bx - 4.2 * stW, shoulderY + 1.0);
      g.lineTo(bx, torsoCy - 0.4);
      g.lineTo(bx + 4.4 * stW, shoulderY + 1.2);
      g.moveTo(bx, torsoCy - 0.4);
      g.lineTo(bx - 2.0 * stW, waistY + 1.2);
      g.moveTo(bx, torsoCy - 0.4);
      g.lineTo(bx + 2.4 * stW, waistY + 1.0);
      g.stroke();
      g.fillStyle = '#ffffff';
      g.fillRect(bx - 1.0, torsoCy - 1.4, 2.0, 2.0);
    } else if (chestPal.style === 'scale') {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(bx - 6.6 * stW, shoulderY + 1.3, 4.3, 3.1, -0.35, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#8f9db8';
      g.beginPath();
      g.ellipse(bx - 6.6 * stW, shoulderY + 1.3, 3.1, 2.1, -0.35, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = chestPal.trim;
      g.lineWidth = 1;
      for (let sy = -2.2; sy <= 2.6; sy += 2.3) {
        g.beginPath();
        g.moveTo(bx - 4.5 * stW, torsoCy + sy);
        g.lineTo(bx - 2.0 * stW, torsoCy + sy + 1.4);
        g.lineTo(bx, torsoCy + sy);
        g.lineTo(bx + 2.0 * stW, torsoCy + sy + 1.4);
        g.lineTo(bx + 4.5 * stW, torsoCy + sy);
        g.stroke();
      }
      g.fillStyle = '#f2c14e';
      g.fillRect(bx - 3.0 * stW, torsoCy - 0.6, 1.2, 1.2);
      g.fillRect(bx + 1.8 * stW, torsoCy - 0.6, 1.2, 1.2);
    } else if (chestPal.style === 'saintplate') {
      // Winged gilded Templar pauldrons + heraldic cross tabard + radiant core gem
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 10.2 * stW, shoulderY - 1.2);
      g.lineTo(bx - 2.8 * stW, shoulderY + 0.8);
      g.lineTo(bx - 6.4 * stW, shoulderY + 4.4);
      g.closePath();
      g.moveTo(bx + 10.2 * stW, shoulderY - 1.2);
      g.lineTo(bx + 2.8 * stW, shoulderY + 0.8);
      g.lineTo(bx + 6.4 * stW, shoulderY + 4.4);
      g.closePath();
      g.fill();
      g.fillStyle = chestPal.trim;
      g.beginPath();
      g.moveTo(bx - 9.4 * stW, shoulderY - 0.7);
      g.lineTo(bx - 3.0 * stW, shoulderY + 1.0);
      g.lineTo(bx - 6.0 * stW, shoulderY + 3.8);
      g.closePath();
      g.moveTo(bx + 9.4 * stW, shoulderY - 0.7);
      g.lineTo(bx + 3.0 * stW, shoulderY + 1.0);
      g.lineTo(bx + 6.0 * stW, shoulderY + 3.8);
      g.closePath();
      g.fill();
      g.fillStyle = '#1e293b';
      g.fillRect(bx - 2.5, shoulderY + 0.5, 5.0, 9.6 * stH);
      g.fillStyle = chestPal.trim;
      g.fillRect(bx - 0.9, shoulderY + 1.2, 1.8, 7.6 * stH);
      g.fillRect(bx - 2.5, shoulderY + 3.4, 5.0, 1.6);
      g.fillStyle = chestPal.accent;
      g.fillRect(bx - 0.8, shoulderY + 3.4, 1.6, 1.6);
    } else if (chestPal.style === 'silk') {
      g.fillStyle = chestPal.trim;
      g.fillRect(bx - 1.9, shoulderY - 0.2, 3.8, 11.4 * stH);
      g.strokeStyle = chestPal.accent;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(bx, shoulderY + 1.5, 5.6 * stW, 0.2, Math.PI - 0.2);
      g.stroke();
      g.fillStyle = '#f2c14e';
      g.fillRect(bx - 7.6 * stW, by - 5.2, 15.2 * stW, 1.4);
      g.fillStyle = chestPal.accent;
      g.fillRect(bx - 1.2, torsoCy - 1.2, 2.4, 2.4);
    } else if (chestPal.style === 'shadowcoat') {
      g.fillStyle = '#0c1622';
      g.beginPath();
      g.moveTo(bx - 7.2 * stW, shoulderY - 2.0);
      g.lineTo(bx - 3.0 * stW, torsoCy - 1.6);
      g.lineTo(bx + 3.0 * stW, torsoCy - 1.6);
      g.lineTo(bx + 7.2 * stW, shoulderY - 2.0);
      g.lineTo(bx + 4.8 * stW, waistY + 0.2);
      g.lineTo(bx - 4.8 * stW, waistY + 0.2);
      g.closePath();
      g.fill();
      g.strokeStyle = chestPal.trim;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(bx - 4.8 * stW, shoulderY - 0.2);
      g.lineTo(bx + 2.0 * stW, waistY + 1.2);
      g.moveTo(bx + 4.8 * stW, shoulderY - 0.2);
      g.lineTo(bx - 2.0 * stW, waistY + 1.2);
      g.stroke();
      g.fillStyle = chestPal.accent;
      g.fillRect(bx - 0.9, torsoCy - 0.2, 1.8, 1.8);
    } else {
      // Leather ranger jerkin + shoulder pad + cross bandolier + chest pouch
      g.fillStyle = '#5e3e28';
      g.beginPath();
      g.ellipse(bx - 6.0 * stW, shoulderY + 1.4, 3.2, 2.3, -0.3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#1f2937';
      g.fillRect(bx - 5.8 * stW, shoulderY + 0.5, 11.6 * stW, 2.5);
      g.strokeStyle = '#c48a54';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(bx - 5.2 * stW, shoulderY + 0.8);
      g.lineTo(bx + 4.8 * stW, waistY + 0.4);
      g.stroke();
      g.fillStyle = chestPal.trim;
      g.fillRect(bx - 1.5, torsoCy - 0.9, 2.6, 2.4);
      g.fillStyle = '#7d4f2f';
      g.fillRect(bx + 2.2 * stW, waistY - 1.8, 2.5, 2.8);
    }
  } else if (!spectral) {
    // Base tunic sash & trim buckle + collar
    g.fillStyle = tintHex(armorMain, -28);
    g.fillRect(bx - 5.2 * stW, waistY, 10.4 * stW, 2.2);
    g.fillStyle = trimCol;
    g.fillRect(bx - 1.5, waistY - 0.2, 3.0, 2.5);
    g.fillStyle = cloakCol;
    g.fillRect(bx - 3.2 * stW, shoulderY - 0.5, 6.4 * stW, 1.8);
  }

  // Distinct Equipped Belt & Ornate Buckle
  if (eqBelt && !spectral) {
    const bb = String(eqBelt.base || '').toLowerCase();
    const beltStrap = bb.includes('stalker') ? '#294a38' : bb.includes('arcanist') ? '#3b2b70' : bb.includes('cutthroat') ? '#1f2030' : bb.includes('gunbreaker') ? '#523420' : bb.includes('shepherd') ? '#2c2440' : '#473022';
    const beltGem = bb.includes('stalker') ? '#54d17a' : bb.includes('arcanist') ? '#7fe0ff' : bb.includes('cutthroat') ? '#f472b6' : bb.includes('gunbreaker') ? '#ffe066' : bb.includes('vanguard') ? '#ff5d6c' : '#f2c14e';
    g.fillStyle = '#090d16';
    g.fillRect(bx - 6.0 * stW, waistY - 0.4, 12.0 * stW, 2.6);
    g.fillStyle = beltStrap;
    g.fillRect(bx - 5.4 * stW, waistY, 10.8 * stW, 1.8);
    g.fillStyle = '#f2c14e';
    g.fillRect(bx - 1.7, waistY - 0.4, 3.4, 2.6);
    g.fillStyle = beltGem;
    g.fillRect(bx - 0.8, waistY + 0.1, 1.6, 1.6);
  }

  // Top-left directional specular highlight + subtle back rim light
  g.fillStyle = 'rgba(255,255,255,0.26)';
  g.beginPath();
  g.ellipse(bx - 2.4 * stW, shoulderY + 1.8, 2.9, 1.8, -0.3, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(226,232,240,0.20)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.arc(bx, torsoCy, Math.max(4, torsoRx - 1.0), Math.PI * 1.15, Math.PI * 1.85);
  g.stroke();

  // Back style drawn over back of torso when facing North
  if (facingNorth) {
    drawIsoBackStyle(true);
  }

  // =========================================================================
  // 3/4 TOP-DOWN HEAD, EARS, HAIR (20), HELMETS (6), RACE TRAITS (15) & DETAILS (18)
  // Full cross-compatibility matrix so zero races/hairs/details clash or clip!
  // =========================================================================
  const hType = raceDef.traits.horns || 'none';
  const showHair = !eqHelm || helmPal?.helmKind === 'circlet' || helmPal?.helmKind === 'mask';
  const helmKind = eqHelm && helmPal ? helmPal.helmKind : null;
  const isFullHelm = helmKind === 'greathelm' || helmKind === 'sallet' || helmKind === 'crown' || helmKind === 'prism_crown' || helmKind === 'crimson_crown' || helmKind === 'saltmask';
  const isCowlHair = showHair && (hairStyle === 'hood' || hairStyle === 'cultist');
  const isRoninHair = showHair && hairStyle === 'ronin';
  const hasCowlOrHelm = isFullHelm || helmKind === 'hood' || isCowlHair || isRoninHair;
  const hasMushroomCap = !spectral && hType === 'cap';
  const hasCatEars = !spectral && hType === 'ears_cat';
  const hasFins = !spectral && hType === 'fins';

  // 1. Pointed Racial Ears (skip on duskstalker/tideborn who already have cat ears / fins!)
  if (raceDef.traits.ears === 'pointed' && !hasCatEars && !hasFins && !(isFullHelm && helmKind !== 'crown')) {
    const earY = hasMushroomCap || isRoninHair || isCowlHair || helmKind === 'hood' ? headY + 1.0 : headY;
    g.fillStyle = '#090d16';
    g.beginPath();
    g.moveTo(bx - 4.4, earY - 0.8);
    g.lineTo(bx - 9.0, earY - 3.2);
    g.lineTo(bx - 4.4, earY + 2.0);
    g.moveTo(bx + 4.4, earY - 0.8);
    g.lineTo(bx + 9.0, earY - 3.2);
    g.lineTo(bx + 4.4, earY + 2.0);
    g.fill();
    g.fillStyle = skinCol;
    g.beginPath();
    g.moveTo(bx - 4.4, earY - 0.2);
    g.lineTo(bx - 7.8, earY - 2.3);
    g.lineTo(bx - 4.4, earY + 1.4);
    g.moveTo(bx + 4.4, earY - 0.2);
    g.lineTo(bx + 7.8, earY - 2.3);
    g.lineTo(bx + 4.4, earY + 1.4);
    g.fill();
  }

  // 2. Flowing Back Hair behind head (drawn from all angles, richer when facingNorth!)
  if (showHair && !spectral) {
    if (hairStyle === 'long' || hairStyle === 'wildmane' || hairStyle === 'crowned' || hairStyle === 'valkyrie') {
      const hRx = hairStyle === 'wildmane' ? 6.6 : 6.0;
      const hRy = hairStyle === 'wildmane' ? 5.6 : 5.2;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(bx - ax * 1.2, headY + 2.6, hRx, hRy, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = tintHex(hairCol, -20);
      g.beginPath();
      g.ellipse(bx - ax * 1.2, headY + 2.4, hRx - 1.0, hRy - 0.9, 0, 0, Math.PI * 2);
      g.fill();
    } else if (hairStyle === 'ponytail' || hairStyle === 'braided') {
      const sway = Math.sin(t * 5.2 + stride) * 1.1;
      const tailX = bx - ax * (facingNorth ? 0.8 : 3.4) + sway;
      g.fillStyle = '#090d16';
      g.fillRect(tailX - 2.2, headY + 1, 4.4, 8.2);
      g.fillStyle = tintHex(hairCol, -12);
      g.fillRect(tailX - 1.4, headY + 1.5, 2.8, 7.2);
      if (hairStyle === 'braided') {
        g.fillStyle = tintHex(hairCol, 22);
        g.fillRect(tailX - 0.8, headY + 3.2, 1.6, 1.4);
        g.fillRect(tailX - 0.8, headY + 5.8, 1.6, 1.4);
      }
      g.fillStyle = trimCol;
      g.fillRect(tailX - 1.8, headY + 1.6, 3.6, 1.4);
    } else if (hairStyle === 'twintails') {
      g.fillStyle = '#090d16';
      g.fillRect(bx - 7.6, headY + 0.2, 3.2, 7.6);
      g.fillRect(bx + 4.4, headY + 0.2, 3.2, 7.6);
      g.fillStyle = hairCol;
      g.fillRect(bx - 6.9, headY + 0.7, 2.0, 6.4);
      g.fillRect(bx + 4.9, headY + 0.7, 2.0, 6.4);
      g.fillStyle = trimCol;
      g.fillRect(bx - 7.1, headY + 0.6, 2.4, 1.3);
      g.fillRect(bx + 4.7, headY + 0.6, 2.4, 1.3);
    } else if (hairStyle === 'dreads') {
      g.fillStyle = '#090d16';
      for (let di = -2; di <= 2; di++) {
        g.fillRect(bx + di * 2.4 - 1.2 - ax * 0.8, headY + 0.6, 2.2, 7.2);
      }
      g.fillStyle = tintHex(hairCol, -12);
      for (let di = -2; di <= 2; di++) {
        g.fillRect(bx + di * 2.4 - 0.8 - ax * 0.8, headY + 1.1, 1.4, 6.2);
      }
    }
  }

  // 3. Sculpted Cranium Base (skin-colored sphere so front faces ALWAYS have crisp jaw, cheeks & forehead!)
  g.fillStyle = '#090d16';
  g.beginPath();
  g.arc(bx, headY, 5.8, 0, Math.PI * 2);
  g.fill();

  const craniumBase = isFullHelm && !spectral ? helmPal!.main : spectral ? '#9bf2ea' : skinCol;
  g.fillStyle = tintHex(craniumBase, -16);
  g.beginPath();
  g.arc(bx, headY, 4.8, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = craniumBase;
  g.beginPath();
  g.arc(bx - 0.5, headY - 0.5, 4.2, 0, Math.PI * 2);
  g.fill();

  // 4. Sculpted Face, Eyes & Face Details (drawn over skin sphere before front bangs / helmet brow)
  const faceOff = ax * 1.2;
  const fx = bx + faceOff;
  if (!facingNorth) {
    if (isFullHelm && helmKind !== 'crown' && !spectral) {
      // Enclosed helmet visor slit + glowing eyes
      g.fillStyle = '#090d16';
      g.fillRect(bx - 3.2 + faceOff, headY + 0.2, 6.4, 2.2);
      g.fillStyle = helmPal!.accent || '#fde047';
      g.fillRect(bx - 1.9 + ax * 1.5, headY + 0.7, 1.4, 1.2);
      g.fillRect(bx + 0.6 + ax * 1.5, headY + 0.7, 1.4, 1.2);
    } else if (helmKind === 'mask' && !spectral) {
      g.fillStyle = '#1e293b';
      g.beginPath();
      g.ellipse(fx, headY + 0.8, 4.2, 2.8, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#2dd4bf';
      g.fillRect(fx - 2.1, headY + 0.2, 1.5, 1.3);
      g.fillRect(fx + 0.7, headY + 0.2, 1.5, 1.3);
    } else {
      // Subtle cheek blush/shade & brow ridge
      if (!spectral) {
        g.fillStyle = tintHex(skinCol, -24);
        g.fillRect(fx - 2.6, headY - 0.4, 5.2, 0.9);
      }

      // Expressive eyes with iris + catchlight
      const lEyeX = fx - 2.0;
      const rEyeX = fx + 0.8;
      const eyeY = headY + 0.5;
      g.fillStyle = '#090d16';
      g.fillRect(lEyeX - 0.2, eyeY - 0.2, 1.7, 1.9);
      g.fillRect(rEyeX - 0.2, eyeY - 0.2, 1.7, 1.9);
      g.fillStyle = eyeCol;
      g.fillRect(lEyeX, eyeY, 1.3, 1.5);
      g.fillRect(rEyeX, eyeY, 1.3, 1.5);
      g.fillStyle = raceDef.traits.eyeGlow && !spectral ? 'rgba(255,255,255,0.85)' : 'rgba(255,255,255,0.60)';
      g.fillRect(lEyeX + 0.2, eyeY + 0.1, 0.7, 0.7);
      g.fillRect(rEyeX + 0.2, eyeY + 0.1, 0.7, 0.7);

      if (!spectral) {
        // Layer 1: Facial hair / scars / markings directly on skin
        if (faceDetail === 'beard') {
          g.fillStyle = '#090d16';
          g.beginPath();
          g.ellipse(fx, headY + 3.2, 3.6, 2.3, 0, 0, Math.PI);
          g.fill();
          g.fillStyle = tintHex(hairCol, -14);
          g.beginPath();
          g.ellipse(fx, headY + 3.0, 3.1, 1.9, 0, 0, Math.PI);
          g.fill();
          g.fillStyle = tintHex(hairCol, 14);
          g.fillRect(fx - 2.0, headY + 2.4, 1.6, 1.2);
          g.fillRect(fx + 0.5, headY + 2.4, 1.6, 1.2);
        } else if (faceDetail === 'scar') {
          g.strokeStyle = '#b91c1c';
          g.lineWidth = 1.1;
          g.beginPath();
          g.moveTo(fx + 0.6, headY - 0.8);
          g.lineTo(fx + 2.1, headY + 2.5);
          g.stroke();
        } else if (faceDetail === 'warpaint' || faceDetail === 'astral_tats') {
          g.fillStyle = faceDetail === 'astral_tats' ? '#7fe0ff' : trimCol;
          g.fillRect(fx - 2.6, headY + 2.0, 1.6, 1.0);
          g.fillRect(fx + 1.0, headY + 2.0, 1.6, 1.0);
        } else if (faceDetail === 'runes') {
          g.fillStyle = '#7fe0ff';
          g.fillRect(fx - 2.3, headY + 1.9, 1.2, 1.2);
          g.fillStyle = '#c084fc';
          g.fillRect(fx + 1.1, headY + 1.9, 1.2, 1.2);
        }

        // Layer 2: Mouth / lower-face prosthetics (compatible even if combined conceptually)
        if (faceDetail === 'fangs') {
          g.fillStyle = '#090d16';
          g.fillRect(fx - 1.8, headY + 2.4, 3.6, 1.2);
          g.fillStyle = '#ffffff';
          g.fillRect(fx - 1.4, headY + 2.4, 0.9, 1.3);
          g.fillRect(fx + 0.5, headY + 2.4, 0.9, 1.3);
        } else if (faceDetail === 'mask' || faceDetail === 'oni_mask') {
          g.fillStyle = '#090d16';
          g.fillRect(fx - 3.2, headY + 1.8, 6.4, 2.5);
          g.fillStyle = faceDetail === 'oni_mask' ? '#b8293b' : '#25213d';
          g.fillRect(fx - 2.8, headY + 2.0, 5.6, 2.1);
          if (faceDetail === 'oni_mask') {
            g.fillStyle = '#ffffff';
            g.fillRect(fx - 1.7, headY + 2.3, 1.0, 1.3);
            g.fillRect(fx + 0.7, headY + 2.3, 1.0, 1.3);
          }
        } else if (faceDetail === 'plague_beak') {
          g.fillStyle = '#090d16';
          g.beginPath();
          g.moveTo(fx - 1.8, headY + 1.3);
          g.lineTo(fx + ax * 5.0, headY + 3.8);
          g.lineTo(fx + 1.8, headY + 3.4);
          g.closePath();
          g.fill();
          g.fillStyle = '#e5dccb';
          g.beginPath();
          g.moveTo(fx - 1.3, headY + 1.5);
          g.lineTo(fx + ax * 4.2, headY + 3.4);
          g.lineTo(fx + 1.3, headY + 3.0);
          g.closePath();
          g.fill();
        }

        // Layer 3: Eye accessories
        if (faceDetail === 'eyepatch') {
          g.strokeStyle = '#090d16';
          g.lineWidth = 1.0;
          g.beginPath();
          g.moveTo(fx - 3.2, headY + 0.2);
          g.lineTo(fx + 3.2, headY + 1.8);
          g.stroke();
          g.fillStyle = '#090d16';
          g.fillRect(fx + 0.4, eyeY - 0.1, 1.9, 1.8);
        } else if (faceDetail === 'monocle') {
          g.strokeStyle = '#ffe066';
          g.lineWidth = 1.0;
          g.beginPath();
          g.arc(rEyeX + 0.6, eyeY + 0.7, 1.4, 0, Math.PI * 2);
          g.stroke();
        } else if (faceDetail === 'goggles') {
          const gogY = headY - 1.9;
          g.fillStyle = '#090d16';
          g.fillRect(fx - 3.7, gogY - 0.3, 7.4, 2.4);
          g.fillStyle = '#6e4c2e';
          g.fillRect(fx - 3.3, gogY, 6.6, 1.8);
          g.fillStyle = '#7fe0ff';
          g.fillRect(fx - 2.3, gogY + 0.2, 1.8, 1.4);
          g.fillStyle = '#ffe066';
          g.fillRect(fx + 0.5, gogY + 0.2, 1.8, 1.4);
        } else if (faceDetail === 'visor') {
          g.fillStyle = '#090d16';
          g.fillRect(fx - 3.1, eyeY - 0.3, 6.2, 1.9);
          g.fillStyle = '#7fe0ff';
          g.fillRect(fx - 2.8, eyeY - 0.1, 5.6, 1.4);
          g.fillStyle = '#ffffff';
          g.fillRect(fx - 0.9, eyeY, 1.8, 0.8);
        } else if (faceDetail === 'eye_flame') {
          g.strokeStyle = '#ff7a3d';
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(rEyeX + 0.6, eyeY + 0.4);
          g.lineTo(rEyeX + 3.0, eyeY - 3.6);
          g.stroke();
          g.fillStyle = '#ffe066';
          g.fillRect(rEyeX, eyeY, 1.4, 1.4);
        }
      }
    }
  }

  // 5. Hair Crown & Bangs (all 20 styles with multi-tone shading & cap/helmet compatibility!)
  if (showHair && !spectral) {
    const hairDk = tintHex(hairCol, -24);
    const hairHi = tintHex(hairCol, 28);
    // Shaved keeps smooth cranium; all other non-hood hair renders scalp cap + bangs over top of head
    if (hairStyle !== 'shaved' && hairStyle !== 'mohawk' && hairStyle !== 'hood' && hairStyle !== 'cultist' && hairStyle !== 'ronin') {
      g.fillStyle = hairDk;
      g.beginPath();
      g.arc(bx, headY - 0.4, 4.9, facingNorth ? 0 : Math.PI * 0.92, facingNorth ? Math.PI * 2 : Math.PI * 2.08);
      g.fill();
      g.fillStyle = hairCol;
      g.beginPath();
      g.arc(bx - 0.4, headY - 0.8, 4.4, facingNorth ? 0 : Math.PI * 0.98, facingNorth ? Math.PI * 2 : Math.PI * 2.02);
      g.fill();
      if (!facingNorth) {
        // Soft sculpted bangs across forehead
        g.fillStyle = hairHi;
        g.beginPath();
        g.moveTo(bx - 4.0, headY - 1.2);
        g.lineTo(bx - 1.6, headY - 0.1);
        g.lineTo(bx + 0.4, headY - 1.8);
        g.lineTo(bx + 2.2, headY - 0.1);
        g.lineTo(bx + 4.0, headY - 1.2);
        g.lineTo(bx + 2.8, headY - 3.8);
        g.lineTo(bx - 2.8, headY - 3.8);
        g.closePath();
        g.fill();
      }
    }

    // Tuck upper silhouette spikes shorter when wearing Blightling mushroom cap so hair frames below cap brim!
    const topDrop = hasMushroomCap ? 2.4 : 0;

    if (hairStyle === 'spiky' || hairStyle === 'flamelocks') {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 5.2, headY - 1.5);
      g.lineTo(bx - 6.8, headY - 6.0 + topDrop);
      g.lineTo(bx - 2.2, headY - 4.4 + topDrop * 0.6);
      g.lineTo(bx, headY - 8.6 + topDrop);
      g.lineTo(bx + 2.4, headY - 4.4 + topDrop * 0.6);
      g.lineTo(bx + 6.8, headY - 6.0 + topDrop);
      g.lineTo(bx + 5.2, headY - 1.5);
      g.closePath();
      g.fill();
      g.fillStyle = hairCol;
      g.beginPath();
      g.moveTo(bx - 4.5, headY - 1.6);
      g.lineTo(bx - 6.0, headY - 5.2 + topDrop);
      g.lineTo(bx - 2.0, headY - 3.9 + topDrop * 0.6);
      g.lineTo(bx, headY - 7.6 + topDrop);
      g.lineTo(bx + 2.1, headY - 3.9 + topDrop * 0.6);
      g.lineTo(bx + 6.0, headY - 5.2 + topDrop);
      g.lineTo(bx + 4.5, headY - 1.6);
      g.closePath();
      g.fill();
      if (hairStyle === 'flamelocks') {
        g.fillStyle = '#ff7a3d';
        g.fillRect(bx - 1.3, headY - 8.8 + topDrop, 2.6, 2.2);
        g.fillStyle = '#ffe066';
        g.fillRect(bx - 6.0, headY - 6.0 + topDrop, 1.6, 1.6);
        g.fillRect(bx + 4.5, headY - 6.0 + topDrop, 1.6, 1.6);
      }
    } else if (hairStyle === 'mohawk') {
      const mTop = headY - 8.6 + topDrop;
      g.fillStyle = '#090d16';
      g.fillRect(bx - 2.0, mTop, 4.0, 8.2 - topDrop);
      g.fillStyle = hairCol;
      g.fillRect(bx - 1.3, mTop + 0.6, 2.6, 7.2 - topDrop);
      g.fillStyle = hairHi;
      g.fillRect(bx - 0.9, mTop + 1.0, 1.2, 4.0);
    } else if (hairStyle === 'crest' || hairStyle === 'swept') {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 5.2, headY - 1);
      g.lineTo(bx - 7.4, headY - 6.4 + topDrop);
      g.lineTo(bx + 1.6, headY - 6.8 + topDrop);
      g.lineTo(bx + 5.6, headY - 2.2);
      g.closePath();
      g.fill();
      g.fillStyle = hairCol;
      g.beginPath();
      g.moveTo(bx - 4.4, headY - 1.2);
      g.lineTo(bx - 6.3, headY - 5.5 + topDrop);
      g.lineTo(bx + 1.4, headY - 5.9 + topDrop);
      g.lineTo(bx + 4.8, headY - 2.0);
      g.closePath();
      g.fill();
    } else if (hairStyle === 'bob') {
      g.fillStyle = hairCol;
      g.fillRect(bx - 5.2, headY - 2.6, 1.5, 4.6);
      g.fillRect(bx + 3.7, headY - 2.6, 1.5, 4.6);
    } else if (hairStyle === 'hood' || hairStyle === 'cultist') {
      if (hasMushroomCap) {
        // Blightling cross-compat: drape cowl cleanly around shoulders/back instead of piercing mushroom cap!
        g.fillStyle = '#090d16';
        g.beginPath();
        g.ellipse(bx, headY + 3.4, 6.4, 3.2, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = cloakCol;
        g.beginPath();
        g.ellipse(bx, headY + 3.4, 5.4, 2.4, 0, 0, Math.PI * 2);
        g.fill();
      } else {
        g.fillStyle = '#090d16';
        g.beginPath();
        g.moveTo(bx - ax * 1.4, headY - (hairStyle === 'cultist' ? 8.8 : 7.4));
        g.lineTo(bx + 6.0, headY + 1.4);
        g.lineTo(bx - 6.0, headY + 1.4);
        g.closePath();
        g.fill();
        g.fillStyle = tintHex(cloakCol, -12);
        g.beginPath();
        g.moveTo(bx - ax * 1.4, headY - (hairStyle === 'cultist' ? 7.6 : 6.4));
        g.lineTo(bx + 4.9, headY + 0.9);
        g.lineTo(bx - 4.9, headY + 0.9);
        g.closePath();
        g.fill();
        g.strokeStyle = trimCol;
        g.lineWidth = 1.0;
        g.beginPath();
        g.moveTo(bx - 4.6, headY + 0.8);
        g.lineTo(bx, headY - 4.8);
        g.lineTo(bx + 4.6, headY + 0.8);
        g.stroke();
        if (hairStyle === 'cultist') {
          g.fillStyle = '#7fe0ff';
          g.fillRect(bx - 1, headY - 4.6, 2, 2);
        }
      }
    } else if (hairStyle === 'bandana_wrap') {
      g.fillStyle = '#090d16';
      g.fillRect(bx - 5.2, headY - 3.8, 10.4, 2.6);
      g.fillStyle = trimCol;
      g.fillRect(bx - 4.8, headY - 3.4, 9.6, 1.9);
      g.strokeStyle = trimCol;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(bx - 4.6, headY - 2.4);
      g.lineTo(bx - 8.4, headY + 1.4);
      g.stroke();
    } else if (hairStyle === 'samurai') {
      const knotY = headY - 5.8 + topDrop;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.arc(bx - ax * 1.1, knotY, 2.7, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = hairCol;
      g.beginPath();
      g.arc(bx - ax * 1.1, knotY, 1.9, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = trimCol;
      g.fillRect(bx - 1.5 - ax * 1.1, knotY + 1.4, 3.0, 1.2);
    } else if (hairStyle === 'crowned') {
      const crY = headY - 5.4 + topDrop * 0.8;
      g.fillStyle = '#090d16';
      g.fillRect(bx - 4.6, crY - 0.3, 9.2, 2.4);
      g.fillStyle = '#f2c14e';
      g.fillRect(bx - 4.2, crY, 8.4, 1.9);
      g.fillRect(bx - 4.0, crY - 1.8, 1.5, 2.0);
      g.fillRect(bx - 0.8, crY - 2.6, 1.6, 2.8);
      g.fillRect(bx + 2.5, crY - 1.8, 1.5, 2.0);
      g.fillStyle = '#7fe0ff';
      g.fillRect(bx - 0.6, crY + 0.2, 1.2, 1.2);
    } else if (hairStyle === 'valkyrie') {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 4.6, headY - 1.4);
      g.lineTo(bx - 9.4, headY - 7.8);
      g.lineTo(bx - 3.2, headY - 4.0);
      g.moveTo(bx + 4.6, headY - 1.4);
      g.lineTo(bx + 9.4, headY - 7.8);
      g.lineTo(bx + 3.2, headY - 4.0);
      g.fill();
      g.fillStyle = '#eef4ff';
      g.beginPath();
      g.moveTo(bx - 4.5, headY - 1.5);
      g.lineTo(bx - 8.6, headY - 7.1);
      g.lineTo(bx - 3.2, headY - 3.9);
      g.moveTo(bx + 4.5, headY - 1.5);
      g.lineTo(bx + 8.6, headY - 7.1);
      g.lineTo(bx + 3.2, headY - 3.9);
      g.fill();
    } else if (hairStyle === 'ronin') {
      const hatTop = hasMushroomCap ? headY - 10.6 : headY - 8.8;
      const hatRim = hasMushroomCap ? headY - 3.0 : headY - 1.2;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx, hatTop);
      g.lineTo(bx + 10.8, hatRim);
      g.lineTo(bx - 10.8, hatRim);
      g.closePath();
      g.fill();
      g.fillStyle = '#b89254';
      g.beginPath();
      g.moveTo(bx, hatTop + 1.2);
      g.lineTo(bx + 9.4, hatRim - 0.6);
      g.lineTo(bx - 9.4, hatRim - 0.6);
      g.closePath();
      g.fill();
      g.fillStyle = '#d4af6e';
      g.beginPath();
      g.moveTo(bx, hatTop + 1.2);
      g.lineTo(bx - 1.2, hatRim - 0.6);
      g.lineTo(bx - 9.4, hatRim - 0.6);
      g.closePath();
      g.fill();
      g.fillStyle = trimCol;
      g.fillRect(bx - 5.5, hatRim - 1.8, 11, 1.2);
    }
  }

  // 6. Equipped Helmet Silhouette (unless hidden via hideHelm)
  if (eqHelm && helmPal && !spectral) {
    const hk = helmPal.helmKind;
    if (hk === 'greathelm') {
      g.fillStyle = '#090d16';
      g.fillRect(bx - 5.4, headY - 5.2, 10.8, 8.6);
      g.fillStyle = tintHex(helmPal.main, -14);
      g.fillRect(bx - 4.6, headY - 4.5, 9.2, 7.2);
      g.fillStyle = tintHex(helmPal.main, 22);
      g.fillRect(bx - 4.4, headY - 4.2, 4.0, 6.4);
      g.fillStyle = helmPal.trim;
      g.beginPath();
      g.moveTo(bx - 1.4, headY - 4.5);
      g.lineTo(bx - 2.2 - ax * 3.5, headY - 9.2);
      g.lineTo(bx + 2.2 - ax * 2.5, headY - 8.4);
      g.lineTo(bx + 1.4, headY - 4.5);
      g.closePath();
      g.fill();
      g.fillRect(bx - 4.6, headY - 0.8, 9.2, 1.3);
      if (!facingNorth) {
        g.fillStyle = '#090d16';
        g.fillRect(bx - 3.0 + faceOff, headY + 0.2, 6.0, 2.0);
        g.fillStyle = helmPal.accent || '#fde047';
        g.fillRect(bx - 1.8 + ax * 1.5, headY + 0.6, 1.3, 1.1);
        g.fillRect(bx + 0.7 + ax * 1.5, headY + 0.6, 1.3, 1.1);
      }
    } else if (hk === 'sallet') {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(bx - ax * 1.4, headY - 1.2, 6.8, 5.0, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = helmPal.main;
      g.beginPath();
      g.ellipse(bx - ax * 1.4, headY - 1.2, 6.0, 4.2, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = helmPal.trim;
      g.beginPath();
      g.moveTo(bx - 5, headY - 0.5);
      g.lineTo(bx + ax * 4.5, headY + 2.4);
      g.lineTo(bx + 5, headY - 0.5);
      g.closePath();
      g.fill();
    } else if (hk === 'hood') {
      if (!hasMushroomCap) {
        g.fillStyle = '#090d16';
        g.beginPath();
        g.moveTo(bx - ax * 2, headY - 7.8);
        g.lineTo(bx + 6.2, headY + 1.5);
        g.lineTo(bx - 6.2, headY + 1.5);
        g.closePath();
        g.fill();
        g.fillStyle = helmPal.main;
        g.beginPath();
        g.moveTo(bx - ax * 2, headY - 6.6);
        g.lineTo(bx + 5.2, headY + 1);
        g.lineTo(bx - 5.2, headY + 1);
        g.closePath();
        g.fill();
        g.strokeStyle = helmPal.trim;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(bx - 4.4, headY + 1);
        g.lineTo(bx, headY - 4.8);
        g.lineTo(bx + 4.4, headY + 1);
        g.stroke();
      }
    } else if (hk === 'circlet') {
      g.strokeStyle = helmPal.trim;
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(bx, headY - 0.5, 4.9, Math.PI * 1.05, Math.PI * 1.95);
      g.stroke();
      g.fillStyle = helmPal.trim;
      g.beginPath();
      g.moveTo(bx - 4.8, headY - 1);
      g.lineTo(bx - 7.5, headY - 5);
      g.lineTo(bx - 3.6, headY - 3.5);
      g.moveTo(bx + 4.8, headY - 1);
      g.lineTo(bx + 7.5, headY - 5);
      g.lineTo(bx + 3.6, headY - 3.5);
      g.fill();
      g.fillStyle = '#7fe0ff';
      g.beginPath();
      g.arc(bx, headY - 5.8 + Math.sin(t * 5) * 0.8, 2.0, 0, Math.PI * 2);
      g.fill();
    } else if (hk === 'crown' || hk === 'prism_crown' || hk === 'crimson_crown') {
      const crY = hasMushroomCap ? headY - 8.4 : headY - 4.8;
      const topH = hk === 'prism_crown' ? 6.2 : 4.8;
      g.fillStyle = '#090d16';
      g.fillRect(bx - 5.4, crY - 0.5, 10.8, 3.2);
      g.fillStyle = hk === 'crimson_crown' ? '#f2c14e' : helmPal.trim;
      g.fillRect(bx - 5.0, crY, 10.0, 2.3);
      g.fillRect(bx - 4.8, crY - 2.6, 1.7, 2.8);
      g.fillRect(bx - 2.2, crY - 3.6, 1.6, 3.8);
      g.fillRect(bx - 0.8, crY - topH, 1.6, topH + 0.2);
      g.fillRect(bx + 0.8, crY - 3.6, 1.6, 3.8);
      g.fillRect(bx + 3.1, crY - 2.6, 1.7, 2.8);
      if (hk === 'prism_crown') {
        g.fillStyle = '#7fe0ff';
        g.fillRect(bx - 0.7, crY - topH - 0.6, 1.4, 2.2);
        g.fillStyle = '#f0abfc';
        g.fillRect(bx - 4.6, crY - 3.0, 1.2, 1.2);
        g.fillRect(bx + 3.4, crY - 3.0, 1.2, 1.2);
      } else if (hk === 'crimson_crown') {
        g.fillStyle = '#ff5d6c';
        g.fillRect(bx - 0.8, crY + 0.4, 1.6, 1.4);
      }
    } else if (hk === 'saltmask') {
      // Cracked alabaster porcelain mask with weeping sapphire channels
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(bx + faceOff * 0.6, headY + 0.2, 5.2, 5.4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#e8eef6';
      g.beginPath();
      g.ellipse(bx + faceOff * 0.6, headY + 0.2, 4.4, 4.6, 0, 0, Math.PI * 2);
      g.fill();
      if (!facingNorth) {
        g.fillStyle = '#090d16';
        g.fillRect(bx - 2.2 + faceOff * 0.8, headY - 0.6, 1.6, 1.4);
        g.fillRect(bx + 0.7 + faceOff * 0.8, headY - 0.6, 1.6, 1.4);
        g.fillStyle = '#38bdf8';
        g.fillRect(bx - 1.9 + faceOff * 0.8, headY + 0.7, 1.0, 2.8);
        g.fillRect(bx + 1.0 + faceOff * 0.8, headY + 0.7, 1.0, 2.3);
      }
    } else if (hk === 'mask') {
      g.strokeStyle = helmPal.trim;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(bx - ax * 3.5, headY - 1);
      g.lineTo(bx - ax * 8.5, headY + 2 + Math.sin(t * 7) * 1.4);
      g.stroke();
    }
  }

  // 7. Racial Horns, Cat Ears, Fins, Mushroom Cap, Prism Crystals & Halos (always cleanly layered!)
  const tallCrownActive =
    isRoninHair ||
    isCowlHair ||
    isFullHelm ||
    hasMushroomCap ||
    (showHair && (hairStyle === 'flamelocks' || hairStyle === 'mohawk' || hairStyle === 'crowned' || hairStyle === 'spiky')) ||
    hType === 'prism';
  const haloY = tallCrownActive ? headY - 11.4 : headY - 8.6;

  if (!spectral) {
    // Port horns cleanly out from temples when wearing hats/hoods/helms
    const hornBaseX = hasCowlOrHelm ? 4.4 : 3.5;
    const hornBaseY = hasCowlOrHelm ? headY - 2.0 : headY - 3.0;
    const hornTipX = hasCowlOrHelm ? 8.6 : 7.4;
    const hornTipY = hasCowlOrHelm ? headY - 8.2 : headY - 8.6;

    if (hType === 'curved' || hType === 'solar') {
      const hCol = hType === 'solar' ? '#ff6b3d' : '#3b2028';
      const tipCol = hType === 'solar' ? '#ffe066' : '#ff7a3d';
      g.strokeStyle = '#090d16';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(bx - hornBaseX, hornBaseY);
      g.quadraticCurveTo(bx - hornTipX * 0.9, hornBaseY - 1.5, bx - hornTipX, hornTipY);
      g.moveTo(bx + hornBaseX, hornBaseY);
      g.quadraticCurveTo(bx + hornTipX * 0.9, hornBaseY - 1.5, bx + hornTipX, hornTipY);
      g.stroke();
      g.strokeStyle = hCol;
      g.lineWidth = 2.0;
      g.stroke();
      g.fillStyle = tipCol;
      g.fillRect(bx - hornTipX - 0.9, hornTipY - 1.0, 2.0, 2.0);
      g.fillRect(bx + hornTipX - 1.1, hornTipY - 1.0, 2.0, 2.0);
    } else if (hType === 'frost') {
      g.strokeStyle = '#090d16';
      g.lineWidth = 3.2;
      g.beginPath();
      g.moveTo(bx - hornBaseX, hornBaseY);
      g.lineTo(bx - hornTipX, hornTipY - 0.6);
      g.moveTo(bx + hornBaseX, hornBaseY);
      g.lineTo(bx + hornTipX, hornTipY - 0.6);
      g.stroke();
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 2.0;
      g.stroke();
      g.fillStyle = '#ffffff';
      g.fillRect(bx - hornTipX - 0.8, hornTipY - 1.5, 1.8, 1.8);
      g.fillRect(bx + hornTipX - 1.0, hornTipY - 1.5, 1.8, 1.8);
    } else if (hType === 'prism') {
      const pOffY = isRoninHair || isFullHelm ? -2.2 : 0;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 4.4, headY - 3.6 + pOffY);
      g.lineTo(bx - 2.6, headY - 9.8 + pOffY);
      g.lineTo(bx - 0.8, headY - 4.0 + pOffY);
      g.lineTo(bx + 0.6, headY - 11.8 + pOffY);
      g.lineTo(bx + 2.2, headY - 4.2 + pOffY);
      g.lineTo(bx + 4.6, headY - 9.4 + pOffY);
      g.lineTo(bx + 5.8, headY - 3.6 + pOffY);
      g.closePath();
      g.fill();
      g.fillStyle = '#67e8f9';
      g.beginPath();
      g.moveTo(bx - 3.8, headY - 4 + pOffY);
      g.lineTo(bx - 2.5, headY - 9.0 + pOffY);
      g.lineTo(bx - 1.1, headY - 4 + pOffY);
      g.moveTo(bx - 0.8, headY - 4.5 + pOffY);
      g.lineTo(bx + 0.6, headY - 10.8 + pOffY);
      g.lineTo(bx + 2.0, headY - 4.5 + pOffY);
      g.moveTo(bx + 2.2, headY - 4 + pOffY);
      g.lineTo(bx + 4.5, headY - 8.6 + pOffY);
      g.lineTo(bx + 5.3, headY - 4 + pOffY);
      g.fill();
    } else if (hType === 'hollow') {
      g.strokeStyle = '#090d16';
      g.lineWidth = 3.0;
      g.beginPath();
      g.moveTo(bx - hornBaseX, hornBaseY);
      g.lineTo(bx - hornTipX - 0.4, hornTipY - 0.4);
      g.moveTo(bx + hornBaseX, hornBaseY);
      g.lineTo(bx + hornTipX + 0.4, hornTipY - 0.4);
      g.stroke();
      g.strokeStyle = '#c084fc';
      g.lineWidth = 1.8;
      g.stroke();
      g.fillStyle = '#e9d5ff';
      g.beginPath();
      g.arc(bx, (tallCrownActive ? headY - 10.8 : headY - 9.4) + Math.sin(t * 4) * 0.5, 1.9, 0, Math.PI * 2);
      g.fill();
    } else if (hType === 'ears_cat') {
      const ceY = hasCowlOrHelm ? headY - 1.4 : headY - 2.0;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 5.0, ceY);
      g.lineTo(bx - 6.6, ceY - 6.6);
      g.lineTo(bx - 1.4, ceY - 2.2);
      g.moveTo(bx + 5.0, ceY);
      g.lineTo(bx + 6.6, ceY - 6.6);
      g.lineTo(bx + 1.4, ceY - 2.2);
      g.fill();
      g.fillStyle = hairCol;
      g.beginPath();
      g.moveTo(bx - 4.7, ceY - 0.2);
      g.lineTo(bx - 6.1, ceY - 5.7);
      g.lineTo(bx - 1.8, ceY - 2.2);
      g.moveTo(bx + 4.7, ceY - 0.2);
      g.lineTo(bx + 6.1, ceY - 5.7);
      g.lineTo(bx + 1.8, ceY - 2.2);
      g.fill();
      g.fillStyle = '#f472b6';
      g.fillRect(bx - 5.3, ceY - 3.8, 1.4, 1.4);
      g.fillRect(bx + 3.9, ceY - 3.8, 1.4, 1.4);
    } else if (hType === 'fins') {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 4.8, headY - 1.2);
      g.lineTo(bx - 9.6, headY - 4.2);
      g.lineTo(bx - 7.6, headY + 2.4);
      g.moveTo(bx + 4.8, headY - 1.2);
      g.lineTo(bx + 9.6, headY - 4.2);
      g.lineTo(bx + 7.6, headY + 2.4);
      g.fill();
      g.fillStyle = '#38bdf8';
      g.beginPath();
      g.moveTo(bx - 4.8, headY - 1.0);
      g.lineTo(bx - 8.8, headY - 3.6);
      g.lineTo(bx - 7.1, headY + 1.8);
      g.moveTo(bx + 4.8, headY - 1.0);
      g.lineTo(bx + 8.8, headY - 3.6);
      g.lineTo(bx + 7.1, headY + 1.8);
      if (!isRoninHair && !isFullHelm) {
        g.moveTo(bx - 1.0, headY - 4.5);
        g.lineTo(bx, headY - 9.2);
        g.lineTo(bx + 2.0, headY - 4.5);
      }
      g.fill();
    } else if (hType === 'cap') {
      const capY = headY - 4.5;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(bx, capY, 8.4, 4.7, 0, Math.PI, Math.PI * 2);
      g.fill();
      g.fillStyle = '#65a30d';
      g.beginPath();
      g.ellipse(bx, capY, 7.3, 3.8, 0, Math.PI, Math.PI * 2);
      g.fill();
      g.fillStyle = '#a3e635';
      g.beginPath();
      g.ellipse(bx - 1.2, capY - 0.8, 5.2, 2.5, 0, Math.PI, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ecfccb';
      g.fillRect(bx - 3.6, capY - 2.6, 1.7, 1.6);
      g.fillRect(bx + 1.8, capY - 2.3, 1.6, 1.5);
      g.fillRect(bx - 0.6, capY - 3.5, 1.4, 1.2);
    }

    // Halos (handle racial halo + Aether Halo face detail cleanly without collision!)
    const hasRaceHalo = hType === 'halo';
    const hasDetailHalo = faceDetail === 'halo';
    if (hasRaceHalo && hasDetailHalo) {
      g.strokeStyle = raceDef.traits.auraColor || '#fde047';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(bx, haloY, 6.6, 2.2, 0, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#e0f2fe';
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(bx, haloY - 1.0, 4.2, 1.4, 0, 0, Math.PI * 2);
      g.stroke();
    } else if (hasRaceHalo) {
      g.strokeStyle = raceDef.traits.auraColor || '#fde047';
      g.lineWidth = 1.5;
      g.beginPath();
      g.ellipse(bx, haloY, 5.8, 2.0, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // 8. Top-head Face Details (Circlet / Aether Halo / Mini Horns) visible from ALL angles!
  if (!spectral) {
    if (faceDetail === 'circlet') {
      g.strokeStyle = '#f2c14e';
      g.lineWidth = 1.4;
      g.beginPath();
      g.arc(bx, headY - 0.5, 5.0, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
      g.fillStyle = '#7fe0ff';
      g.fillRect(bx - 0.8, headY - 5.5, 1.6, 1.6);
    } else if (faceDetail === 'halo' && hType !== 'halo') {
      g.strokeStyle = '#ffe866';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(bx, haloY, 5.5, 1.9, 0, 0, Math.PI * 2);
      g.stroke();
    } else if (faceDetail === 'horns_mini') {
      if (hType === 'curved' || hType === 'frost' || hType === 'solar' || hType === 'hollow') {
        // Race already has temple horns -> render gilded brow horn-bands & mini inner hornlets!
        g.strokeStyle = '#f2c14e';
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(bx - 1.8, headY - 4.0);
        g.lineTo(bx - 3.0, headY - 6.8);
        g.moveTo(bx + 1.8, headY - 4.0);
        g.lineTo(bx + 3.0, headY - 6.8);
        g.stroke();
      } else {
        g.strokeStyle = '#090d16';
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(bx - 2.6, headY - 3.6);
        g.lineTo(bx - 5.0, headY - 8.0);
        g.moveTo(bx + 2.6, headY - 3.6);
        g.lineTo(bx + 5.0, headY - 8.0);
        g.stroke();
        g.strokeStyle = '#f2c14e';
        g.lineWidth = 1.5;
        g.stroke();
      }
    }
  }

  // Crown specular highlight (top-left key light) + subtle warm SSS bounce & Fresnel rim on hero/gear!
  const fresnelCol = spectral
    ? '#9bf2ea'
    : opts?.isYamato
      ? '#7dd3fc'
      : wepRar >= 5
        ? '#ff5cd6'
        : wepRar >= 4
          ? '#fbbf24'
          : wepRar >= 3
            ? '#fde047'
            : chestPal.setCrest || trimCol;

  // Emissive ambient aura halo when wielding rare+/exotic gear or Spellblade/Spectral state
  if (!rolling && (spectral || wepRar >= 3 || opts?.isYamato || (eqArmor?.rar || 0) >= 3)) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = spectral ? 0.24 : wepRar >= 5 || opts?.isYamato ? 0.18 : 0.11;
    const auraG = g.createRadialGradient(bx, torsoCy, 2, bx, torsoCy, 17 * stW);
    auraG.addColorStop(0, fresnelCol);
    auraG.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = auraG;
    g.beginPath();
    g.arc(bx, torsoCy, 17 * stW, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // Cool glancing Fresnel rim light along shadow-side head/shoulder silhouette
  g.save();
  g.strokeStyle = fresnelCol;
  g.globalAlpha = spectral ? 0.56 : 0.36;
  g.lineWidth = 1.15;
  g.beginPath();
  g.arc(bx, headY, 5.2, -0.35, Math.PI * 0.42);
  g.stroke();
  g.beginPath();
  g.arc(bx, torsoCy + 0.5, 7.6 * stW, -0.25, Math.PI * 0.32);
  g.stroke();

  // Warm SSS (subsurface scattering) skin edge sheen + crisp key-light crown glint
  if (!spectral) {
    g.fillStyle = 'rgba(255, 168, 128, 0.16)';
    g.beginPath();
    g.arc(bx - 1.2, headY + 1.0, 3.0, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.42)';
  g.beginPath();
  g.arc(bx - 1.7, headY - 2.0, 1.65, 0, Math.PI * 2);
  g.fill();
  g.restore();

  if (!facingNorth) {
    drawOffhand();
    drawWeapon();
  }

  // Subtle directional ground aim chevron
  if (!opts?.isRemote) {
    const cx = x + ax * 14;
    const cy = y + ay * 10;
    g.fillStyle = opts?.isYamato ? '#38bdf8' : 'rgba(255,224,102,0.82)';
    g.beginPath();
    g.arc(cx, cy, 2.2, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

/**
 * 3/4 Top-Down Bespoke NPC Renderer for Dry Harbor & Astrolabe Sanctum.
 */
export function drawIsoNpc(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  role: string,
  t: number
): void {
  drawIsoNpcDetailed(g, x, y, color, role, t);
}

/**
 * 3/4 Top-Down Normal Enemy Renderer (Enemy Art Contract: grounded contact shadow,
 * unmistakable flat-black silhouette, 3 materials, idle vs windup pose, size tiers).
 */
export function drawIsoEnemy(g: CanvasRenderingContext2D, e: any, t: number): void {
  const fDir = e.face >= 0 ? 1 : -1;
  const hitRecoil = e.hitAt && t - e.hitAt < 0.09 ? (1 - (t - e.hitAt) / 0.09) * (e.rarity >= 2 ? 1.2 : 3.4) : 0;
  const x = Math.round(e.x - fDir * hitRecoil);
  const y = Math.round(e.y);
  const z = Math.max(0, Number(e.z || 0));
  const rarity = Number(e.rarity || 0);
  const tierScale = rarity >= 3 ? 1.28 : rarity === 2 ? 1.14 : 1.0;
  const rad = Math.max(9.5, Number(e.r || (e.w ? e.w * 0.5 : 10))) * tierScale;
  const spr = String(e.spr || e.sprite || e.defId || e.type || 'walker').toLowerCase();
  const isFlyer =
    spr === 'flyer' ||
    spr === 'wisp' ||
    spr === 'storm' ||
    spr === 'valkyrie' ||
    spr === 'flux_harbinger' ||
    spr.includes('fly') ||
    spr.includes('bat') ||
    e.type === 'flyer';
  const col = e.color || '#d9534f';
  const winding = (e.wind || 0) > 0 || (e.castT || 0) > 0;
  const moving = Math.hypot(e.vx || 0, e.vy || 0) > 12;
  const seed = Number(e.seed || (x * 0.13 + y * 0.07));
  const breath = Math.sin(t * 3.8 + seed) * 1.1;
  const stride = moving && !isFlyer ? Math.sin(t * 11 + seed) * 2.8 : 0;
  const flyLift = isFlyer ? 12 + Math.sin(t * 5.8 + seed) * 3.0 : 0;
  const dy = Math.round(y - z - flyLift);

  drawIsoShadow(
    g,
    Math.round(e.x),
    y + 1.5,
    rad * (isFlyer ? 0.96 : 1.22),
    z + (isFlyer ? 11 : 0),
    isFlyer ? 0.44 : 0.62
  );

  g.save();
  // Clean 3/4 floor danger telegraph on windup
  if (winding) {
    const tRad = rad + 11.5 + Math.sin(t * 24) * 1.8;
    const tCol = e.projColor || '#ff5d6c';
    g.fillStyle = 'rgba(255, 93, 108, 0.22)';
    g.beginPath();
    g.ellipse(x, y + 1, tRad, tRad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = tCol;
    g.lineWidth = 1.9;
    g.globalAlpha = 0.92;
    g.stroke();
    const aimA = fDir > 0 ? 0 : Math.PI;
    g.fillStyle = 'rgba(255, 224, 102, 0.24)';
    g.beginPath();
    g.moveTo(x, y + 1);
    g.ellipse(x, y + 1, tRad + 8, (tRad + 8) * ISO_ELLIPSE_Y, 0, aimA - 0.55, aimA + 0.55);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
  }

  if (e.type === 'dummy') {
    const wobble = e.hitAt && t - e.hitAt < 0.24 ? Math.sin((t - e.hitAt) * 48) * (1 - (t - e.hitAt) / 0.24) * 0.22 * fDir : 0;
    g.fillStyle = '#090d16';
    g.fillRect(x - 8, y - 3, 16, 4.5);
    g.fillStyle = '#5c3a21';
    g.fillRect(x - 7, y - 2, 14, 2.8);
    g.fillStyle = '#855836';
    g.fillRect(x - 6, y - 2, 7, 1.4);

    g.save();
    g.translate(x, y - 2);
    g.rotate(wobble);
    g.fillStyle = '#090d16';
    g.fillRect(-3.6, -24, 7.2, 24);
    g.fillRect(-12, -16.5, 24, 4.6);
    g.fillStyle = '#784b2a';
    g.fillRect(-2.6, -23, 5.2, 22);
    g.fillRect(-11, -15.6, 22, 2.8);
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(0, -13, 8.2, 9.0, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#a87e43';
    g.beginPath();
    g.ellipse(0, -13, 7.0, 7.8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#dbb16b';
    g.beginPath();
    g.ellipse(-1.2, -14, 5.0, 5.8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#5c3a21';
    g.fillRect(-6.5, -17.2, 13, 1.4);
    g.fillRect(-5.6, -9.0, 11.2, 1.4);
    g.fillStyle = '#fef3c7';
    g.beginPath();
    g.arc(0, -13, 4.2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#dc2626';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(0, -13, 3.0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#dc2626';
    g.beginPath();
    g.arc(0, -13, 1.3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(0, -24, 5.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#dbb16b';
    g.beginPath();
    g.arc(0, -24, 4.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#475569';
    g.beginPath();
    g.ellipse(-0.4, -26, 5.2, 3.4, -0.18, Math.PI, Math.PI * 2);
    g.fill();
    g.fillStyle = '#94a3b8';
    g.fillRect(-4.6, -26.2, 8.8, 1.4);
    g.strokeStyle = '#090d16';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(8.5, -15);
    g.lineTo(13.5, -7);
    g.stroke();
    g.strokeStyle = '#cbd5e1';
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();

    g.restore();
    return;
  }

  // Ground footprint ring for magic/rare elites
  if (rarity >= 2) {
    const rCol = rarity >= 3 ? '#facc15' : '#60a5fa';
    g.strokeStyle = rCol;
    g.globalAlpha = rarity >= 3 ? 0.72 : 0.54;
    g.lineWidth = rarity >= 3 ? 2.1 : 1.35;
    g.beginPath();
    g.ellipse(x, y + 1.5, rad + 3.5, (rad + 3.5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();
    if (rarity >= 3) {
      g.globalAlpha = 0.28;
      g.lineWidth = 1.0;
      g.beginPath();
      g.ellipse(x, y + 1.5, rad + 6.5, (rad + 6.5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  // Material & shading helpers (directional top-left key light + crisp ink contour)
  const ink = '#070a12';
  const bodyCol = col;
  const bodyDeep = tintHex(bodyCol, -44);
  const bodyDk = tintHex(bodyCol, -22);
  const bodyHi = tintHex(bodyCol, 28);
  const bodyRim = tintHex(bodyCol, 52);
  const steelHi = '#e2e8f0';
  const steelMid = '#94a3b8';
  const steelDk = '#334155';
  const darkIron = '#1e293b';
  const goldHi = '#fef08a';
  const goldMid = '#d97706';
  const boneHi = '#f5f0e1';
  const boneDk = '#a89f8c';
  const S = tierScale;

  const linGrad = (x0: number, y0: number, x1: number, y1: number, c0: string, c1: string, c2?: string) => {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, c0);
    if (c2) {
      gr.addColorStop(0.55, c1);
      gr.addColorStop(1, c2);
    } else {
      gr.addColorStop(1, c1);
    }
    return gr;
  };

  const radGlow = (cx: number, cy: number, rOut: number, cIn: string, cOut: string) => {
    const gr = g.createRadialGradient(cx, cy, 0.5, cx, cy, Math.max(1, rOut));
    gr.addColorStop(0, cIn);
    gr.addColorStop(1, cOut);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(cx, cy, rOut, 0, Math.PI * 2);
    g.fill();
  };

  const fillStroke = (fill: string | CanvasGradient, lw = 1.9, strokeCol = ink) => {
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = strokeCol;
    g.lineWidth = lw;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.stroke();
  };

  // Scale around enemy ground anchor so magic/rare tiers cleanly scale proportions without drift
  g.save();
  g.translate(x, dy);
  g.scale(S, S);

  // Local origin (0, 0) = feet/base at dy; negative Y = upward
  const b = breath;
  const st = stride;

  // =========================================================================
  // 1. WISP — Floating gothic iron lantern-spirit with trailing plasma ribbons
  // =========================================================================
  if (spr === 'wisp') {
    const pulse = Math.sin(t * 8 + seed) * 1.6;
    radGlow(0, -11, winding ? 19 : 14 + pulse, winding ? 'rgba(255,240,140,0.52)' : 'rgba(125,211,252,0.34)', 'rgba(125,211,252,0)');
    // Flowing translucent spectral tail ribbons
    for (let ri = -1; ri <= 1; ri++) {
      const sway = Math.sin(t * 7 + ri * 1.8 + seed) * 3.2;
      g.strokeStyle = ri === 0 ? bodyRim : bodyCol;
      g.globalAlpha = ri === 0 ? 0.85 : 0.55;
      g.lineWidth = ri === 0 ? 3.0 : 1.9;
      g.beginPath();
      g.moveTo(ri * 3.2, -5);
      g.quadraticCurveTo(ri * 5 + sway, 1, ri * 2 - sway * 0.7, 7);
      g.stroke();
    }
    g.globalAlpha = 1;
    // Wrought-iron lantern cage + finial crown
    g.beginPath();
    g.moveTo(0, -25);
    g.lineTo(3.2, -19.5);
    g.lineTo(8.5, -11.5);
    g.lineTo(5.2, -2.5);
    g.lineTo(0, 0.5);
    g.lineTo(-5.2, -2.5);
    g.lineTo(-8.5, -11.5);
    g.lineTo(-3.2, -19.5);
    g.closePath();
    fillStroke(linGrad(-7, -21, 7, -2, bodyRim, bodyCol, bodyDeep), 2.1);
    // Faceted inner bright soul prism
    g.beginPath();
    g.moveTo(0, -18.5);
    g.lineTo(4.6, -11.5);
    g.lineTo(0, -4.5);
    g.lineTo(-4.6, -11.5);
    g.closePath();
    g.fillStyle = winding ? '#ffffff' : '#e0f2fe';
    g.fill();
    // Dark iron gothic ribs framing the glowing core
    g.strokeStyle = darkIron;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(0, -23.5);
    g.lineTo(0, 0);
    g.moveTo(-7.8, -11.5);
    g.lineTo(7.8, -11.5);
    g.stroke();
    // 3 orbiting runic crystal shards (flare outward on windup)
    const oRad = winding ? 14.5 : 11.2;
    for (let oi = 0; oi < 3; oi++) {
      const oa = t * (winding ? 7.5 : 4.2) + oi * ((Math.PI * 2) / 3);
      const ox = Math.cos(oa) * oRad;
      const oy = -11.5 + Math.sin(oa) * (oRad * 0.48);
      g.beginPath();
      g.moveTo(ox, oy - 3.6);
      g.lineTo(ox + 2.2, oy);
      g.lineTo(ox, oy + 3.6);
      g.lineTo(ox - 2.2, oy);
      g.closePath();
      fillStroke(winding ? '#fef08a' : '#bae6fd', 1.2);
    }

  // =========================================================================
  // 2. STORM — Towering crackling tempest-elemental with thunderhead shoulders
  // =========================================================================
  } else if (spr === 'storm') {
    const twist = Math.sin(t * 10 + seed) * 3.4;
    radGlow(0, -14, winding ? 20 : 14, 'rgba(250,204,21,0.28)', 'rgba(56,189,248,0)');
    // Tapered swirling funnel torso
    g.beginPath();
    g.moveTo(-10, -14);
    g.quadraticCurveTo(-8 + twist * 0.4, -5, twist * 0.6, 5);
    g.quadraticCurveTo(8 + twist * 0.4, -5, 10, -14);
    g.closePath();
    fillStroke(linGrad(-9, -15, 9, 4, '#64748b', bodyDk, '#0f172a'), 2.0);
    // Horizontal cyclone wind-rings
    g.strokeStyle = winding ? '#fef08a' : '#7dd3fc';
    g.lineWidth = 1.4;
    for (let wi = 0; wi < 3; wi++) {
      const wy = -9 + wi * 4.5;
      const wr = 8.5 - wi * 2.1;
      g.beginPath();
      g.ellipse(twist * (wi * 0.16), wy, wr, wr * 0.34, 0, 0, Math.PI * 2);
      g.stroke();
    }
    // Sculpted billowing cumulonimbus storm-cloud shoulders
    g.beginPath();
    g.moveTo(-13, -15);
    g.quadraticCurveTo(-17, -23, -8, -25);
    g.quadraticCurveTo(0, -30, 8, -25);
    g.quadraticCurveTo(17, -23, 13, -15);
    g.quadraticCurveTo(0, -11, -13, -15);
    g.closePath();
    fillStroke(linGrad(-12, -28, 12, -13, bodyRim, bodyCol, '#1e293b'), 2.1);
    // Forged brass lightning-rod crown prongs
    g.beginPath();
    g.moveTo(-6, -24);
    g.lineTo(-9, -32);
    g.lineTo(-3, -26);
    g.lineTo(0, -35);
    g.lineTo(3, -26);
    g.lineTo(9, -32);
    g.lineTo(6, -24);
    g.closePath();
    fillStroke(linGrad(-6, -34, 6, -24, goldHi, goldMid, '#78350f'), 1.5);
    // Blazing eyes in dark storm visage
    g.fillStyle = '#090d1a';
    g.beginPath();
    g.ellipse(fDir * 1.2, -19.5, 5.2, 3.0, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = winding ? '#ffffff' : '#fde047';
    g.fillRect(fDir * 1.2 - 3.2, -20.5, 2.3, 1.9);
    g.fillRect(fDir * 1.2 + 0.9, -20.5, 2.3, 1.9);
    // Live jagged lightning arcs crackling across shoulders
    g.strokeStyle = winding ? '#ffffff' : '#fde047';
    g.lineWidth = winding ? 2.2 : 1.5;
    g.beginPath();
    g.moveTo(-12, -21);
    g.lineTo(-5, -26 + Math.sin(t * 28) * 2);
    g.lineTo(2, -17);
    g.lineTo(12, -22 + Math.cos(t * 24) * 2);
    g.stroke();

  // =========================================================================
  // 3. VALKYRIE — Winged gilded war-seraph with layered pinions & diving spear
  // =========================================================================
  } else if (spr === 'valkyrie') {
    const flap = winding ? -7.5 : Math.sin(t * 8.5 + seed) * 4.2;
    // Dual two-tier feathered steel pinions
    for (const side of [-1, 1]) {
      // Upper primary wing
      g.beginPath();
      g.moveTo(side * 4, -17);
      g.lineTo(side * 22, -31 + flap);
      g.lineTo(side * 20, -21 + flap * 0.7);
      g.lineTo(side * 16, -15 + flap * 0.45);
      g.lineTo(side * 11, -10 + flap * 0.2);
      g.lineTo(side * 4, -12);
      g.closePath();
      fillStroke(linGrad(side * 4, -29, side * 21, -12, '#fffbeb', '#fde68a', '#b45309'), 1.8);
      // Individual feather barbs
      g.strokeStyle = '#92400e';
      g.lineWidth = 1.0;
      g.beginPath();
      g.moveTo(side * 7, -15);
      g.lineTo(side * 19, -25 + flap * 0.85);
      g.moveTo(side * 7, -13);
      g.lineTo(side * 16, -18 + flap * 0.55);
      g.stroke();
    }
    // Flowing crimson/colored war-cloak behind legs
    g.beginPath();
    g.moveTo(-6, -16);
    g.lineTo(6, -16);
    g.lineTo(9 + Math.sin(t * 7) * 1.5, 2);
    g.lineTo(0, -1.5);
    g.lineTo(-9 + Math.sin(t * 7) * 1.5, 2);
    g.closePath();
    fillStroke(linGrad(-8, -16, 8, 2, bodyHi, bodyCol, bodyDeep), 1.8);
    // Armored greaves hovering in air
    g.beginPath();
    g.rect(-4.6, -7.5, 3.6, 8.5);
    g.rect(1.0, -7.5, 3.6, 8.5);
    fillStroke(linGrad(-4, -7, 4, 1, steelHi, steelMid, steelDk), 1.6);
    // Sculpted gilded cuirass + plated waist tassets
    g.beginPath();
    g.moveTo(-7.5, -19.5);
    g.lineTo(7.5, -19.5);
    g.lineTo(5.6, -8.5);
    g.lineTo(0, -5.5);
    g.lineTo(-5.6, -8.5);
    g.closePath();
    fillStroke(linGrad(-7, -19, 7, -6, '#fef9c3', '#e2e8f0', '#64748b'), 1.9);
    // Gold breastplate V-trim & belt
    g.strokeStyle = goldMid;
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(-5.5, -17.5);
    g.lineTo(0, -11.5);
    g.lineTo(5.5, -17.5);
    g.stroke();
    // Winged Valkyrie Greathelm
    g.beginPath();
    g.arc(0, -24.5, 5.4, 0, Math.PI * 2);
    fillStroke(linGrad(-4, -29, 4, -20, goldHi, goldMid, '#78350f'), 1.8);
    // Helm side wings
    g.beginPath();
    g.moveTo(-4.8, -25);
    g.lineTo(-10.5, -31.5);
    g.lineTo(-4.2, -28.5);
    g.closePath();
    g.moveTo(4.8, -25);
    g.lineTo(10.5, -31.5);
    g.lineTo(4.2, -28.5);
    g.closePath();
    fillStroke('#fef3c7', 1.4);
    // Glowing cyan eye-slit visor
    g.fillStyle = ink;
    g.fillRect(fDir * 0.8 - 2.6, -25.2, 5.2, 2.0);
    g.fillStyle = winding ? '#ffffff' : '#7fe0ff';
    g.fillRect(fDir * 0.8 - 1.8, -24.9, 3.6, 1.3);
    // Long gilded Valkyrie lance (angles forward into lethal lunge on windup)
    const lx0 = -fDir * 7;
    const ly0 = winding ? -21 : -11;
    const lx1 = fDir * (winding ? 24 : 17);
    const ly1 = winding ? -11 : -27;
    g.strokeStyle = ink;
    g.lineWidth = 4.4;
    g.beginPath();
    g.moveTo(lx0, ly0);
    g.lineTo(lx1, ly1);
    g.stroke();
    g.strokeStyle = goldHi;
    g.lineWidth = 2.0;
    g.stroke();
    // Sculpted spearhead diamond
    const spAng = Math.atan2(ly1 - ly0, lx1 - lx0);
    g.save();
    g.translate(lx1, ly1);
    g.rotate(spAng);
    g.beginPath();
    g.moveTo(7.5, 0);
    g.lineTo(-2.5, -3.2);
    g.lineTo(0, 0);
    g.lineTo(-2.5, 3.2);
    g.closePath();
    fillStroke(winding ? '#ffffff' : '#7fe0ff', 1.4);
    g.restore();

  // =========================================================================
  // 4. FLUX HARBINGER — Tall levitating void-archon with obsidian monoliths
  // =========================================================================
  } else if (spr === 'flux_harbinger') {
    radGlow(0, -17, winding ? 21 : 14, 'rgba(232,121,249,0.34)', 'rgba(88,28,135,0)');
    // Counter-rotating fractured astral halo ring
    g.strokeStyle = winding ? '#ffffff' : '#e879f9';
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(0, -20, 14.5, t * 2.4, t * 2.4 + Math.PI * 1.25);
    g.stroke();
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, -20, 11.5, -t * 3.1, -t * 3.1 + Math.PI * 1.15);
    g.stroke();
    // Shredded levitating obsidian monolith cloak-plates
    g.beginPath();
    g.moveTo(0, -34);
    g.lineTo(12, -20);
    g.lineTo(8.5, -3);
    g.lineTo(3.5, 3);
    g.lineTo(0, -4);
    g.lineTo(-3.5, 3);
    g.lineTo(-8.5, -3);
    g.lineTo(-12, -20);
    g.closePath();
    fillStroke(linGrad(-11, -33, 11, 2, '#3b0764', '#1e1b4b', '#090414'), 2.1);
    // Floating geometric shoulder wings
    for (const side of [-1, 1]) {
      const hover = Math.sin(t * 5 + side) * 1.8;
      g.beginPath();
      g.moveTo(side * 9, -22 + hover);
      g.lineTo(side * 16.5, -28 + hover);
      g.lineTo(side * 13.5, -13 + hover);
      g.lineTo(side * 8.5, -15 + hover);
      g.closePath();
      fillStroke(linGrad(side * 8, -28, side * 16, -13, bodyRim, bodyDk, '#0f0620'), 1.6);
    }
    // Angular horned geometric void crown
    g.beginPath();
    g.moveTo(-6, -27);
    g.lineTo(-9, -37);
    g.lineTo(-2, -31);
    g.lineTo(0, -39);
    g.lineTo(2, -31);
    g.lineTo(9, -37);
    g.lineTo(6, -27);
    g.closePath();
    fillStroke(linGrad(-6, -38, 6, -27, '#f0abfc', '#7e22ce', '#1e1b4b'), 1.6);
    // Blazing rift core in hollowed chest cavity
    g.beginPath();
    g.moveTo(0, -25);
    g.lineTo(4.5, -17.5);
    g.lineTo(0, -10);
    g.lineTo(-4.5, -17.5);
    g.closePath();
    fillStroke(winding ? '#ffffff' : '#f0abfc', 1.4, '#581c87');

  // =========================================================================
  // 5. FLYER — Gargoyle / Abyssal bat-fiend with ribbed scalloped wings & horns
  // =========================================================================
  } else if (spr === 'flyer' || isFlyer) {
    const flap = winding ? -9.5 : Math.sin(t * 14 + seed) * 6.2;
    const span = Math.max(18, rad + 9);
    // Scalloped ribbed bat-wings
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(side * 3, -14);
      g.lineTo(side * span, -21 + flap);
      g.quadraticCurveTo(side * span * 0.82, -12 + flap * 0.5, side * span * 0.65, -7 + flap * 0.35);
      g.quadraticCurveTo(side * span * 0.45, -11 + flap * 0.25, side * 3.5, -7);
      g.closePath();
      fillStroke(linGrad(side * 3, -20, side * span, -7, bodyCol, bodyDeep, '#130b18'), 1.9);
      // Bone wing-finger ribs
      g.strokeStyle = boneDk;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(side * 3, -14);
      g.lineTo(side * span, -21 + flap);
      g.moveTo(side * span * 0.52, -17.5 + flap * 0.5);
      g.lineTo(side * span * 0.65, -7.5 + flap * 0.35);
      g.stroke();
    }
    // Curled barbed fiend tail
    g.strokeStyle = ink;
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(0, -6);
    g.quadraticCurveTo(-fDir * 7, 1, -fDir * 10, -4);
    g.stroke();
    g.strokeStyle = bodyDk;
    g.lineWidth = 1.5;
    g.stroke();
    // Muscular gargoyle torso
    g.beginPath();
    g.moveTo(-6, -15);
    g.lineTo(6, -15);
    g.lineTo(4.2, -5.5);
    g.lineTo(0, -3);
    g.lineTo(-4.2, -5.5);
    g.closePath();
    fillStroke(linGrad(-6, -15, 6, -3, bodyHi, bodyCol, bodyDeep), 1.9);
    // Horned gargoyle head + snarling fangs
    g.beginPath();
    g.arc(0, -18.5, 5.2, 0, Math.PI * 2);
    fillStroke(linGrad(-4, -22, 4, -15, bodyHi, bodyCol, bodyDeep), 1.8);
    g.beginPath();
    g.moveTo(-3.8, -21.5);
    g.lineTo(-8.5, -28);
    g.lineTo(-1.2, -22.8);
    g.closePath();
    g.moveTo(3.8, -21.5);
    g.lineTo(8.5, -28);
    g.lineTo(1.2, -22.8);
    g.closePath();
    fillStroke(boneHi, 1.4);
    // Glowing eyes
    g.fillStyle = winding ? '#ffffff' : '#fde047';
    g.fillRect(fDir * 0.8 - 2.8, -19.5, 2.0, 1.9);
    g.fillRect(fDir * 0.8 + 0.8, -19.5, 2.0, 1.9);
    // Outstretched talons
    g.strokeStyle = winding ? '#fde047' : boneHi;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-3.5, -4);
    g.lineTo(-5.5, winding ? 2.5 : 0.5);
    g.moveTo(3.5, -4);
    g.lineTo(5.5, winding ? 2.5 : 0.5);
    g.stroke();

  // =========================================================================
  // 6. MITE — Low bristling bog-arachnid with 6 2-bone IK hooked legs & venom sac
  // =========================================================================
  } else if (spr === 'mite') {
    const crouch = winding ? -2.2 : 0;
    // 6 articulated 2-bone IK chitin legs planted cleanly to ground
    for (let li = -1; li <= 1; li++) {
      const lift = moving ? Math.max(0, Math.sin(t * 20 + li * 2.1 + seed)) * 2.4 : 0;
      for (const side of [-1, 1] as const) {
        const rx = side * 3.5;
        const ry = -5.5 + crouch;
        const tx = side * (11.5 - Math.abs(li) * 1.2);
        const ty = -0.5 + li * 2.2 - (side > 0 ? lift : moving ? Math.max(0, -Math.sin(t * 20 + li * 2.1 + seed)) * 2.4 : 0);
        const ik = solveTwoBoneIK2D(rx, ry, tx, ty, 5.4, 5.8, side === 1 ? -1 : 1);
        g.strokeStyle = ink;
        g.lineWidth = 3.2;
        g.beginPath();
        g.moveTo(rx, ry);
        g.lineTo(ik.jointX, ik.jointY);
        g.lineTo(ik.endX, ik.endY);
        g.stroke();
        g.strokeStyle = bodyDk;
        g.lineWidth = 1.4;
        g.stroke();
      }
    }
    // Pulsing toxic rear venom sac
    const vPulse = 1 + Math.sin(t * 9 + seed) * 0.1;
    g.beginPath();
    g.ellipse(-fDir * 5.2, -7.2 + crouch, 5.2 * vPulse, 4.2 * vPulse, 0, 0, Math.PI * 2);
    fillStroke(linGrad(-fDir * 8, -11, -fDir * 2, -4, '#d9f99d', '#84cc16', '#365314'), 1.8);
    // Segmented glossy carapace shell
    g.beginPath();
    g.ellipse(fDir * 1.2, -6.5 + crouch, 7.6, 5.0, 0, 0, Math.PI * 2);
    fillStroke(linGrad(-6, -11, 7, -2, bodyRim, bodyCol, bodyDeep), 2.0);
    // Dorsal chitin plates
    g.strokeStyle = ink;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(fDir * 1 - 2.5, -10.8 + crouch);
    g.lineTo(fDir * 1 - 2.5, -2.5 + crouch);
    g.moveTo(fDir * 1 + 1.5, -10.8 + crouch);
    g.lineTo(fDir * 1 + 1.5, -2.5 + crouch);
    g.stroke();
    // Snapping curved mandibles (open wide on windup)
    const jawSpread = winding ? 3.8 : 1.6;
    g.strokeStyle = ink;
    g.lineWidth = 3.0;
    g.beginPath();
    g.moveTo(fDir * 7.5, -6.8 + crouch);
    g.lineTo(fDir * 12.5, -6.8 - jawSpread + crouch);
    g.moveTo(fDir * 7.5, -5.2 + crouch);
    g.lineTo(fDir * 12.5, -5.2 + jawSpread + crouch);
    g.stroke();
    g.strokeStyle = boneHi;
    g.lineWidth = 1.3;
    g.stroke();
    // Triple glowing arachnid eyes
    g.fillStyle = winding ? '#ffffff' : '#fde047';
    g.fillRect(fDir * 5.8 - 1, -8.2 + crouch, 1.8, 1.8);
    g.fillRect(fDir * 7.6 - 1, -7.2 + crouch, 1.5, 1.5);

  // =========================================================================
  // 7. IMP — Hunched cackling ember-demon with ram horns, whip-tail & fireball
  // =========================================================================
  } else if (spr === 'imp') {
    // Barbed demon whip-tail curving behind
    const tailSway = Math.sin(t * 7 + seed) * 2.5;
    g.strokeStyle = ink;
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(-fDir * 4.5, -8);
    g.bezierCurveTo(-fDir * 13, -7, -fDir * 15, -18 + tailSway, -fDir * 9.5, -20 + tailSway);
    g.stroke();
    g.strokeStyle = bodyCol;
    g.lineWidth = 1.8;
    g.stroke();
    // Arrowhead tail barb
    g.beginPath();
    g.moveTo(-fDir * 9.5, -20 + tailSway);
    g.lineTo(-fDir * 6.5, -22.5 + tailSway);
    g.lineTo(-fDir * 7.5, -17.5 + tailSway);
    g.closePath();
    fillStroke('#fb923c', 1.2);
    // Digitigrade 2-bone IK clawed legs
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 3.4, -7.0, t * 13 + seed, moving, side, fDir, 2.8, 2.3, 3.6, 3.6, 0.5);
      g.strokeStyle = ink;
      g.lineWidth = 4.4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = bodyCol;
      g.lineWidth = 2.4;
      g.stroke();
    }
    // Hunched muscular demon torso + ragged loincloth
    g.beginPath();
    g.moveTo(-7.5, -14.5 + b * 0.4);
    g.lineTo(7.5, -14.5 + b * 0.4);
    g.lineTo(5.5, -6.5);
    g.lineTo(-5.5, -6.5);
    g.closePath();
    fillStroke(linGrad(-7, -15, 7, -6, bodyHi, bodyCol, bodyDeep), 1.9);
    // Tattered leather sash
    g.beginPath();
    g.moveTo(-5.5, -8.2);
    g.lineTo(5.5, -8.2);
    g.lineTo(3.5, -2.5);
    g.lineTo(-2.5, -4);
    g.closePath();
    fillStroke('#451a03', 1.3);
    // Grim horned imp skull-head
    g.beginPath();
    g.arc(fDir * 1.2, -18.5 + b * 0.5, 5.4, 0, Math.PI * 2);
    fillStroke(linGrad(-4, -23, 5, -14, bodyHi, bodyCol, bodyDeep), 1.9);
    // Swept ribbed ram horns
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(fDir * 1.2 + side * 3.2, -21.5 + b * 0.5);
      g.quadraticCurveTo(fDir * 1.2 + side * 11, -24 + b * 0.5, fDir * 1.2 + side * 8.5, -29.5 + b * 0.5);
      g.quadraticCurveTo(fDir * 1.2 + side * 6.5, -24.5 + b * 0.5, fDir * 1.2 + side * 1.2, -22.8 + b * 0.5);
      g.closePath();
      fillStroke(linGrad(0, -29, 0, -21, boneHi, boneDk), 1.5);
    }
    // Fiery eyes + grin
    g.fillStyle = '#fde047';
    g.fillRect(fDir * 2.2 - 2.6, -19.5 + b * 0.5, 2.0, 1.8);
    g.fillRect(fDir * 2.2 + 0.8, -19.5 + b * 0.5, 2.0, 1.8);
    // Clawed hand hoisting live roaring fireball (lifted high overhead on windup!)
    const fx = winding ? fDir * 3 : fDir * 9.5;
    const fy = winding ? -29.5 : -13.5 + b;
    g.strokeStyle = ink;
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(fDir * 5.5, -13);
    g.lineTo(fx, fy);
    g.stroke();
    g.strokeStyle = bodyCol;
    g.lineWidth = 1.8;
    g.stroke();
    radGlow(fx, fy, winding ? 11 : 7, 'rgba(255,237,130,0.85)', 'rgba(234,88,12,0)');
    g.beginPath();
    g.arc(fx, fy, winding ? 5.2 : 3.4, 0, Math.PI * 2);
    fillStroke(winding ? '#ffffff' : '#fb923c', 1.4, '#9a3412');

  // =========================================================================
  // 8. SHARDLING — Asymmetric multi-faceted crystalline prism monolith crawler
  // =========================================================================
  } else if (spr === 'shardling') {
    const lean = winding ? fDir * 3.5 : 0;
    // Stone-shard tripod legs
    g.beginPath();
    g.moveTo(-8, -5);
    g.lineTo(-10.5, 0.5 + st * 0.35);
    g.lineTo(-4.5, -2.5);
    g.closePath();
    g.moveTo(8, -5);
    g.lineTo(10.5, 0.5 - st * 0.35);
    g.lineTo(4.5, -2.5);
    g.closePath();
    fillStroke(steelDk, 1.7);
    // Cluster of 5 jagged crystal monolith spires
    const spires = [
      { bx: -8, tx: -12 + lean * 0.5, ty: -15, w: 3.8, c0: bodyHi, c1: bodyDeep },
      { bx: 8, tx: 12.5 + lean * 0.5, ty: -14, w: 3.6, c0: bodyHi, c1: bodyDeep },
      { bx: -4, tx: -5.5 + lean * 0.8, ty: -23, w: 4.5, c0: '#e0f2fe', c1: bodyCol },
      { bx: 4.5, tx: 6.5 + lean * 0.8, ty: -21, w: 4.2, c0: bodyRim, c1: bodyDk },
      { bx: 0, tx: lean, ty: -28.5, w: 5.5, c0: '#ffffff', c1: bodyCol },
    ];
    for (const sp of spires) {
      g.beginPath();
      g.moveTo(sp.bx - sp.w, -3.5);
      g.lineTo(sp.tx, sp.ty);
      g.lineTo(sp.bx + sp.w, -3.5);
      g.closePath();
      fillStroke(linGrad(sp.tx - 3, sp.ty, sp.bx + 4, -3, sp.c0, sp.c1, bodyDeep), 1.8);
      // Specular internal refraction facet
      g.fillStyle = 'rgba(255,255,255,0.42)';
      g.beginPath();
      g.moveTo(sp.tx, sp.ty + 1.5);
      g.lineTo(sp.bx - sp.w * 0.55, -5.5);
      g.lineTo(sp.bx + sp.w * 0.1, -6.5);
      g.closePath();
      g.fill();
    }
    // Glowing inner crystal eyes
    g.fillStyle = winding ? '#fef08a' : '#38bdf8';
    g.fillRect(fDir * 2.2 - 3.2, -13.5, 2.2, 2.4);
    g.fillRect(fDir * 2.2 + 0.8, -13.5, 2.2, 2.4);

  // =========================================================================
  // 9. LEAPER — Predatory crouched beast-hound with dorsal spikes & razor claws
  // =========================================================================
  } else if (spr === 'leaper') {
    const crouch = winding ? 3.5 : 0;
    // Sweeping barbed predator tail
    g.strokeStyle = ink;
    g.lineWidth = 3.8;
    g.beginPath();
    g.moveTo(-fDir * 9, -10 + crouch);
    g.quadraticCurveTo(-fDir * 16, -15 + crouch, -fDir * 14, -21 + Math.sin(t * 9 + seed) * 2);
    g.stroke();
    g.strokeStyle = bodyDk;
    g.lineWidth = 2.0;
    g.stroke();
    // Muscular coiled haunches & forelegs
    g.beginPath();
    g.ellipse(-fDir * 6.5, -6 + crouch * 0.5 + st * 0.3, 4.8, 5.5, -fDir * 0.25, 0, Math.PI * 2);
    fillStroke(linGrad(-10, -11, -3, 0, bodyCol, bodyDeep), 1.8);
    g.beginPath();
    g.rect(fDir * 3.5 - 2, -6.5 - st * 0.3, 4.0, 6.8);
    fillStroke(bodyDk, 1.7);
    // Sleek arched predatory spine & chest
    g.beginPath();
    g.moveTo(-fDir * 11, -9 + crouch);
    g.quadraticCurveTo(0, -19 + crouch, fDir * 10, -13.5 + crouch);
    g.quadraticCurveTo(fDir * 6, -5 + crouch, -fDir * 9, -5.5 + crouch);
    g.closePath();
    fillStroke(linGrad(-9, -18, 9, -5, bodyRim, bodyCol, bodyDeep), 2.0);
    // Bone dorsal ridge spines
    g.fillStyle = boneHi;
    g.strokeStyle = ink;
    g.lineWidth = 1.2;
    for (let si = -1; si <= 1; si++) {
      g.beginPath();
      g.moveTo(si * 4 - 1.8, -14.5 + crouch);
      g.lineTo(si * 4 - fDir * 2.5, -20.5 + crouch);
      g.lineTo(si * 4 + 1.8, -14.0 + crouch);
      g.closePath();
      g.fill();
      g.stroke();
    }
    // Snarling fanged wolf/panther snout + swept ears
    const hx = fDir * 10.5;
    const hy = -14.5 + crouch;
    g.beginPath();
    g.moveTo(hx - fDir * 4.5, hy - 4.5);
    g.lineTo(hx + fDir * 6.5, hy - 1.5);
    g.lineTo(hx + fDir * 5.0, hy + 3.2);
    g.lineTo(hx - fDir * 4.5, hy + 3.0);
    g.closePath();
    fillStroke(linGrad(hx - 4, hy - 5, hx + 5, hy + 3, bodyHi, bodyCol, bodyDeep), 1.8);
    // Swept pointed ears
    g.beginPath();
    g.moveTo(hx - fDir * 1, hy - 4);
    g.lineTo(hx - fDir * 7, hy - 10.5);
    g.lineTo(hx - fDir * 3.8, hy - 2.5);
    g.closePath();
    fillStroke(bodyDeep, 1.4);
    // White fangs + glowing eye
    g.fillStyle = '#ffffff';
    g.fillRect(hx + fDir * 2.5, hy + 1.0, 1.8, 2.2);
    g.fillStyle = winding ? '#ff5d6c' : '#fde047';
    g.fillRect(hx + fDir * 0.5 - 1, hy - 2.4, 2.5, 2.0);
    // Sweeping razor foreclaws (drawn back/raised on windup)
    g.strokeStyle = ink;
    g.lineWidth = 3.8;
    g.beginPath();
    g.moveTo(fDir * 6.5, -9 + crouch);
    g.lineTo(fDir * (winding ? 18 : 14), winding ? -19 : -4);
    g.moveTo(fDir * 5, -6.5 + crouch);
    g.lineTo(fDir * (winding ? 16 : 12), winding ? -14 : -1.5);
    g.stroke();
    g.strokeStyle = winding ? '#ffffff' : steelHi;
    g.lineWidth = 1.9;
    g.stroke();

  // =========================================================================
  // 10. STALKER — Elongated 6-legged carapace hunter with 2-bone IK limbs & scythe arms
  // =========================================================================
  } else if (spr === 'stalker') {
    const crouch = winding ? -2.5 : 0;
    // 6 tall arched 2-bone IK insectoid legs
    for (let li = -1; li <= 1; li++) {
      const lx = li * 4.5;
      const ph = t * 14 + li * 2 + seed;
      for (const side of [-1, 1] as const) {
        const lift = moving ? Math.max(0, Math.sin(ph) * side) * 2.6 : 0;
        const tx = lx + side * 12;
        const ty = -0.5 - lift;
        const ik = solveTwoBoneIK2D(lx, -8 + crouch, tx, ty, 7.6, 8.2, side === 1 ? -1 : 1);
        g.strokeStyle = ink;
        g.lineWidth = 3.4;
        g.beginPath();
        g.moveTo(lx, -8 + crouch);
        g.lineTo(ik.jointX, ik.jointY);
        g.lineTo(ik.endX, ik.endY);
        g.stroke();
        g.strokeStyle = bodyDk;
        g.lineWidth = 1.5;
        g.stroke();
      }
    }
    // Segmented arched mantis carapace
    g.beginPath();
    g.ellipse(-fDir * 2, -9.5 + crouch, 10.5, 5.8, -fDir * 0.14, 0, Math.PI * 2);
    fillStroke(linGrad(-10, -15, 10, -4, bodyRim, bodyCol, bodyDeep), 2.0);
    // Armor rib plates
    g.strokeStyle = ink;
    g.lineWidth = 1.3;
    for (let pi = -1; pi <= 1; pi++) {
      g.beginPath();
      g.moveTo(pi * 4.2 - 1, -14.5 + crouch);
      g.lineTo(pi * 4.2 + 1, -4.5 + crouch);
      g.stroke();
    }
    // Angular triangular mantis head
    const hx = fDir * 9.5;
    const hy = -13 + crouch;
    g.beginPath();
    g.moveTo(hx - fDir * 3, hy - 4.5);
    g.lineTo(hx + fDir * 4.5, hy - 2.0);
    g.lineTo(hx + fDir * 1.5, hy + 4.0);
    g.lineTo(hx - fDir * 4, hy + 1.5);
    g.closePath();
    fillStroke(linGrad(hx - 3, hy - 4, hx + 4, hy + 4, bodyHi, bodyCol, bodyDeep), 1.8);
    // Hunter eye cluster
    g.fillStyle = winding ? '#ff5d6c' : '#fde047';
    g.fillRect(hx + fDir * 1.0 - 1, hy - 2.0, 2.3, 2.0);
    g.fillRect(hx - fDir * 1.2, hy - 0.2, 1.6, 1.6);
    // Sweeping curved mantis-scythe forelimbs (reared high on windup!)
    const sTipX = fDir * (winding ? 16.5 : 17.5);
    const sTipY = winding ? -27.5 : -6.5;
    g.beginPath();
    g.moveTo(fDir * 6.5, -10.5 + crouch);
    g.quadraticCurveTo(fDir * 15, winding ? -22 : -16, sTipX, sTipY);
    g.quadraticCurveTo(fDir * 11, winding ? -19 : -12, fDir * 5.5, -8.0 + crouch);
    g.closePath();
    fillStroke(linGrad(fDir * 6, -24, sTipX, sTipY, winding ? '#fef08a' : steelHi, steelMid, steelDk), 1.8);

  // =========================================================================
  // 11. WEAVER — Bloated venom-abdomen brood-spider with 8 2-bone IK legs
  // =========================================================================
  } else if (spr === 'weaver') {
    const crouch = winding ? -2.2 : 0;
    // 8 tall jointed 2-bone IK spider legs
    for (let li = 0; li < 4; li++) {
      const lx = -5.5 + li * 3.6;
      const ph = t * 15 + li * 1.6 + seed;
      for (const side of [-1, 1] as const) {
        const lift = moving ? Math.max(0, Math.sin(ph) * side) * 2.4 : 0;
        const tx = lx + side * 14;
        const ty = -0.5 - lift;
        const ik = solveTwoBoneIK2D(lx, -8 + crouch, tx, ty, 8.8, 9.2, side === 1 ? -1 : 1);
        g.strokeStyle = ink;
        g.lineWidth = 3.0;
        g.beginPath();
        g.moveTo(lx, -8 + crouch);
        g.lineTo(ik.jointX, ik.jointY);
        g.lineTo(ik.endX, ik.endY);
        g.stroke();
        g.strokeStyle = '#3f3f46';
        g.lineWidth = 1.3;
        g.stroke();
      }
    }
    // Massive bloated striped venom abdomen in rear
    const ax = -fDir * 6.8;
    const ay = -12.5 + crouch + b * 0.4;
    g.beginPath();
    g.ellipse(ax, ay, 8.8, 7.6, -fDir * 0.22, 0, Math.PI * 2);
    fillStroke(linGrad(ax - 7, ay - 7, ax + 7, ay + 7, bodyHi, bodyDk, '#090d16'), 2.1);
    // Glowing hourglass venom markings
    g.fillStyle = winding ? '#fef08a' : '#a3e635';
    g.beginPath();
    g.moveTo(ax, ay - 4.2);
    g.lineTo(ax + 3.0, ay - 1.2);
    g.lineTo(ax, ay + 4.0);
    g.lineTo(ax - 3.0, ay - 1.2);
    g.closePath();
    g.fill();
    // Cephalothorax + 4 glowing spider eyes + dripping venom fangs
    g.beginPath();
    g.ellipse(fDir * 4.5, -8.5 + crouch, 6.2, 4.8, 0, 0, Math.PI * 2);
    fillStroke(linGrad(0, -13, 9, -4, bodyCol, bodyDeep), 1.9);
    g.fillStyle = '#a3e635';
    g.fillRect(fDir * 7.2 - 1, -10.5 + crouch, 2.0, 2.0);
    g.fillRect(fDir * 9.0 - 1, -9.2 + crouch, 1.7, 1.7);
    g.fillRect(fDir * 5.2 - 1, -9.8 + crouch, 1.5, 1.5);
    // Venom fangs
    g.strokeStyle = '#bef264';
    g.lineWidth = 1.9;
    g.beginPath();
    g.moveTo(fDir * 9.2, -7.2 + crouch);
    g.lineTo(fDir * 11.2, -3.0 + crouch);
    g.moveTo(fDir * 7.6, -6.6 + crouch);
    g.lineTo(fDir * 9.2, -2.5 + crouch);
    g.stroke();

  // =========================================================================
  // 12. GOLEM — Monolithic carved rune-basalt construct with boulder pauldrons
  // =========================================================================
  } else if (spr === 'golem') {
    const wR = Math.max(13, rad * 0.95);
    // Heavy chiseled basalt 2-bone IK pillar legs
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 5.8, -9.5, t * 8.5 + seed, moving, side, fDir, 2.6, 1.9, 4.9, 4.9, 0.5);
      g.strokeStyle = ink;
      g.lineWidth = 7.4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = '#475569';
      g.lineWidth = 4.6;
      g.stroke();
    }
    // Tapered angular rune-monolith torso
    g.beginPath();
    g.moveTo(-wR - 2, -26 + b * 0.5);
    g.lineTo(wR + 2, -26 + b * 0.5);
    g.lineTo(wR * 0.72, -8);
    g.lineTo(-wR * 0.72, -8);
    g.closePath();
    fillStroke(linGrad(-wR, -27, wR, -8, bodyHi, bodyCol, '#1e293b'), 2.2);
    // Jagged asymmetric boulder pauldrons
    g.beginPath();
    g.moveTo(-wR - 6, -24 + b * 0.5);
    g.lineTo(-wR + 1, -33 + b * 0.5);
    g.lineTo(-wR + 7, -25 + b * 0.5);
    g.lineTo(-wR - 1, -17 + b * 0.5);
    g.closePath();
    fillStroke(linGrad(-wR - 5, -33, -wR + 5, -18, '#94a3b8', bodyCol, '#1e293b'), 2.0);
    g.beginPath();
    g.moveTo(wR + 6, -23 + b * 0.5);
    g.lineTo(wR - 1, -31.5 + b * 0.5);
    g.lineTo(wR - 6.5, -24 + b * 0.5);
    g.lineTo(wR + 1, -17 + b * 0.5);
    g.closePath();
    fillStroke(linGrad(wR - 5, -31, wR + 5, -18, '#94a3b8', bodyDk, '#0f172a'), 2.0);
    // Carved glowing arcane rune fissures across chest
    g.strokeStyle = winding ? '#ffffff' : '#38bdf8';
    g.lineWidth = winding ? 2.4 : 1.7;
    g.beginPath();
    g.moveTo(-6, -23 + b * 0.5);
    g.lineTo(0, -17 + b * 0.5);
    g.lineTo(-4, -11);
    g.moveTo(5, -22 + b * 0.5);
    g.lineTo(0, -17 + b * 0.5);
    g.lineTo(4, -12);
    g.stroke();
    // Floating carved rune-headstone
    g.beginPath();
    g.moveTo(-5.5, -27 + b * 0.5);
    g.lineTo(-4.0, -35.5 + b * 0.5);
    g.lineTo(4.0, -35.5 + b * 0.5);
    g.lineTo(5.5, -27 + b * 0.5);
    g.closePath();
    fillStroke(linGrad(-5, -35, 5, -27, '#cbd5e1', '#475569', '#1e293b'), 1.9);
    g.fillStyle = winding ? '#ffffff' : '#7fe0ff';
    g.fillRect(fDir * 0.8 - 3.2, -32 + b * 0.5, 6.4, 2.2);
    // Colossal cracked stone fists (hoisted high overhead for slam on windup!)
    const fy = winding ? -38 : -8.5 + b * 0.4;
    const fxOff = winding ? wR + 1 : wR + 4.5;
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(side * (fxOff - 4.5), fy - 5);
      g.lineTo(side * (fxOff + 4.5), fy - 4);
      g.lineTo(side * (fxOff + 5.5), fy + 4.5);
      g.lineTo(side * (fxOff - 4.0), fy + 5.5);
      g.closePath();
      fillStroke(linGrad(side * fxOff - 4, fy - 5, side * fxOff + 5, fy + 5, '#cbd5e1', '#64748b', '#1e293b'), 2.0);
    }

  // =========================================================================
  // 13. COLOSSUS — Riveted bronze-and-obsidian furnace giant with smokestacks
  // =========================================================================
  } else if (spr === 'colossus') {
    const wR = Math.max(14, rad * 0.98);
    // Twin back iron furnace smokestacks venting embers
    for (const side of [-1, 1]) {
      g.beginPath();
      g.rect(side * 8.5 - 3, -38 + b * 0.5, 6, 13);
      fillStroke(linGrad(side * 8 - 3, -38, side * 8 + 3, -25, '#78716c', '#292524'), 1.8);
      // Glowing ember puffs
      const puffY = -40 - ((t * 14 + (side > 0 ? 5 : 0)) % 8);
      radGlow(side * 8.5, puffY, 4.5, 'rgba(251,146,60,0.65)', 'rgba(251,146,60,0)');
    }
    // Armored 2-bone IK piston greaves
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 6.2, -10.5, t * 8 + seed, moving, side, fDir, 2.6, 1.9, 5.4, 5.4, 0.5);
      g.strokeStyle = ink;
      g.lineWidth = 8.0;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = '#78350f';
      g.lineWidth = 5.0;
      g.stroke();
    }
    // Broad riveted bronze boiler chassis
    g.beginPath();
    g.moveTo(-wR - 3, -26.5 + b * 0.5);
    g.lineTo(wR + 3, -26.5 + b * 0.5);
    g.lineTo(wR * 0.85, -9);
    g.lineTo(-wR * 0.85, -9);
    g.closePath();
    fillStroke(linGrad(-wR, -27, wR, -9, '#f59e0b', '#92400e', '#292524'), 2.2);
    // Recessed blazing furnace belly grate
    g.fillStyle = winding ? '#ffffff' : '#fb923c';
    g.fillRect(-7, -21 + b * 0.5, 14, 9.5);
    g.strokeStyle = ink;
    g.lineWidth = 1.8;
    g.strokeRect(-7, -21 + b * 0.5, 14, 9.5);
    for (let gi = -4; gi <= 4; gi += 4) {
      g.beginPath();
      g.moveTo(gi, -21 + b * 0.5);
      g.lineTo(gi, -11.5 + b * 0.5);
      g.stroke();
    }
    // Domed iron diving/furnace helm with horizontal visor slit
    g.beginPath();
    g.arc(0, -29.5 + b * 0.5, 7.2, Math.PI, Math.PI * 2);
    g.lineTo(7.2, -25.5 + b * 0.5);
    g.lineTo(-7.2, -25.5 + b * 0.5);
    g.closePath();
    fillStroke(linGrad(-7, -36, 7, -25, '#fde68a', '#b45309', '#451a03'), 2.0);
    g.fillStyle = winding ? '#ffffff' : '#fde047';
    g.fillRect(-4.5, -30.5 + b * 0.5, 9.0, 2.2);
    // Heated molten hammer-fists
    const fy = winding ? -36 : -10;
    for (const side of [-1, 1]) {
      const fx = side * (wR + 4.5);
      g.beginPath();
      g.rect(fx - 5.2, fy - 5.2, 10.4, 10.4);
      fillStroke(linGrad(fx - 5, fy - 5, fx + 5, fy + 5, winding ? '#fef08a' : '#f97316', '#9a3412', '#1c1917'), 2.0);
    }

  // =========================================================================
  // 14. PLAGUEHULK — Asymmetric hunched bloated fungal-abomination
  // =========================================================================
  } else if (spr === 'plaguehulk') {
    const wR = Math.max(13, rad * 0.96);
    // Stumpy asymmetrical legs
    g.beginPath();
    g.rect(-9.5, -8 + st * 0.35, 7.0, 8.5);
    g.rect(2.5, -8 - st * 0.35, 6.2, 8.5);
    fillStroke('#365314', 1.9);
    // Hunched lopsided bloated torso
    g.beginPath();
    g.moveTo(-wR - 2, -13);
    g.quadraticCurveTo(-wR - 4, -31 + b, -2, -31 + b);
    g.quadraticCurveTo(wR + 4, -27 + b, wR, -12);
    g.quadraticCurveTo(0, -5, -wR - 2, -13);
    g.closePath();
    fillStroke(linGrad(-wR, -31, wR, -7, bodyHi, bodyCol, '#1a2e05'), 2.2);
    // Exposed pale rib-bones through torn hide
    g.strokeStyle = boneHi;
    g.lineWidth = 1.8;
    for (let ri = 0; ri < 3; ri++) {
      g.beginPath();
      g.moveTo(-5, -19 + ri * 3.2);
      g.quadraticCurveTo(0, -17.5 + ri * 3.2, 4.5, -19.5 + ri * 3.2);
      g.stroke();
    }
    // Glowing translucent toxic spore-pustules along hunched back
    const pPulse = 1 + Math.sin(t * 6 + seed) * 0.14;
    const pustules = [
      { px: -7.5, py: -25 + b, r: 4.8 * pPulse },
      { px: -1.5, py: -29 + b, r: 3.8 * pPulse },
      { px: 6.5, py: -23 + b, r: 4.2 * pPulse },
    ];
    for (const p of pustules) {
      g.beginPath();
      g.arc(p.px, p.py, p.r, 0, Math.PI * 2);
      fillStroke(linGrad(p.px - p.r, p.py - p.r, p.px + p.r, p.py + p.r, '#ecfccb', '#a3e635', '#4d7c0f'), 1.5);
    }
    // Low-set sunken head with glowing acid eyes
    g.beginPath();
    g.arc(fDir * 4.5, -22.5 + b * 0.5, 5.2, 0, Math.PI * 2);
    fillStroke(linGrad(0, -27, 9, -18, '#65a30d', '#365314'), 1.8);
    g.fillStyle = winding ? '#ffffff' : '#d9f99d';
    g.fillRect(fDir * 5.2 - 2.2, -23.5 + b * 0.5, 2.0, 2.0);
    g.fillRect(fDir * 5.2 + 0.8, -23.5 + b * 0.5, 2.0, 2.0);
    // Asymmetric oversized mutated club-arm (raised high on windup!)
    const cx = fDir * (wR + 3.5);
    const cy = winding ? -34 : -7.5;
    g.beginPath();
    g.ellipse(cx, cy, 6.8, 8.2, fDir * 0.25, 0, Math.PI * 2);
    fillStroke(linGrad(cx - 6, cy - 7, cx + 6, cy + 7, '#a3e635', bodyCol, '#1a2e05'), 2.1);

  // =========================================================================
  // 15. BRUTE — Wide hunched horned berserker with fur mantle & twin-bearded axe
  // =========================================================================
  } else if (spr === 'brute') {
    const wR = Math.max(12, rad * 0.94);
    // Heavy 2-bone IK fur-trimmed boots
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 5.0, -8.0, t * 10 + seed, moving, side, fDir, 2.8, 2.1, 4.2, 4.2, 0.5);
      g.strokeStyle = ink;
      g.lineWidth = 6.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = '#5c2d0c';
      g.lineWidth = 3.8;
      g.stroke();
    }
    // Broad scarred torso + leather X-harness
    g.beginPath();
    g.moveTo(-wR - 1, -23 + b * 0.4);
    g.lineTo(wR + 1, -23 + b * 0.4);
    g.lineTo(wR * 0.72, -7);
    g.lineTo(-wR * 0.72, -7);
    g.closePath();
    fillStroke(linGrad(-wR, -23, wR, -7, bodyHi, bodyCol, bodyDeep), 2.1);
    // Crossed leather chest straps + iron buckle
    g.strokeStyle = '#451a03';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(-wR * 0.7, -21);
    g.lineTo(wR * 0.65, -8.5);
    g.moveTo(wR * 0.7, -21);
    g.lineTo(-wR * 0.65, -8.5);
    g.stroke();
    // Shaggy wolf-fur shoulder mantle + spiked pauldrons
    g.beginPath();
    g.moveTo(-wR - 5, -18 + b * 0.4);
    g.lineTo(-wR - 2, -26 + b * 0.4);
    g.lineTo(0, -23 + b * 0.4);
    g.lineTo(wR + 2, -26 + b * 0.4);
    g.lineTo(wR + 5, -18 + b * 0.4);
    g.lineTo(wR - 2, -16 + b * 0.4);
    g.lineTo(-wR + 2, -16 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(-wR, -26, wR, -16, '#78716c', '#44403c', '#1c1917'), 1.9);
    // Horned iron berserker helm
    g.beginPath();
    g.arc(0, -26.5 + b * 0.4, 6.0, 0, Math.PI * 2);
    fillStroke(linGrad(-5, -32, 5, -21, steelHi, steelMid, steelDk), 1.9);
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(side * 4.5, -28 + b * 0.4);
      g.quadraticCurveTo(side * 12, -29 + b * 0.4, side * 11, -36 + b * 0.4);
      g.quadraticCurveTo(side * 8.5, -31 + b * 0.4, side * 3, -30.5 + b * 0.4);
      g.closePath();
      fillStroke(boneHi, 1.5);
    }
    g.fillStyle = ink;
    g.fillRect(fDir * 1.0 - 3.2, -27.2 + b * 0.4, 6.4, 2.4);
    g.fillStyle = winding ? '#fef08a' : '#ff5d6c';
    g.fillRect(fDir * 1.0 - 2.2, -26.8 + b * 0.4, 1.8, 1.6);
    g.fillRect(fDir * 1.0 + 0.6, -26.8 + b * 0.4, 1.8, 1.6);
    // Colossal twin-bearded greataxe (hoisted overhead on windup!)
    const axBaseX = fDir * (wR * 0.65);
    const axBaseY = -13;
    const axTopX = winding ? fDir * 4 : fDir * (wR + 11);
    const axTopY = winding ? -39 : -22;
    g.strokeStyle = ink;
    g.lineWidth = 4.2;
    g.beginPath();
    g.moveTo(axBaseX, axBaseY);
    g.lineTo(axTopX, axTopY);
    g.stroke();
    g.strokeStyle = '#78350f';
    g.lineWidth = 2.1;
    g.stroke();
    // Double-crescent steel axe head
    const aAng = Math.atan2(axTopY - axBaseY, axTopX - axBaseX);
    g.save();
    g.translate(axTopX, axTopY);
    g.rotate(aAng);
    g.beginPath();
    g.moveTo(-4, -9.5);
    g.quadraticCurveTo(4, -5, -4, 9.5);
    g.lineTo(-8, 6);
    g.quadraticCurveTo(-2, 0, -8, -6);
    g.closePath();
    fillStroke(linGrad(-8, -9, 3, 9, winding ? '#fef08a' : steelHi, steelMid, steelDk), 1.8);
    g.restore();

  // =========================================================================
  // 16. BASTION — Impenetrable fortress-knight with towering cathedral greatshield
  // =========================================================================
  } else if (spr === 'bastion') {
    const wR = Math.max(12, rad * 0.94);
    // Heavy armored 2-bone IK sabatons & tassets
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 4.8, -8.0, t * 9.5 + seed, moving, side, fDir, 2.6, 1.9, 4.2, 4.2, 0.5);
      g.strokeStyle = ink;
      g.lineWidth = 6.0;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = steelDk;
      g.lineWidth = 3.6;
      g.stroke();
    }
    // Thick Gothic fortress cuirass
    g.beginPath();
    g.moveTo(-wR, -23.5 + b * 0.35);
    g.lineTo(wR, -23.5 + b * 0.35);
    g.lineTo(wR * 0.82, -7.5);
    g.lineTo(-wR * 0.82, -7.5);
    g.closePath();
    fillStroke(linGrad(-wR, -24, wR, -7, steelHi, bodyCol, steelDk), 2.1);
    // Heavy flat-top bucket greathelm with gilded cross-slit
    g.beginPath();
    g.rect(-6.2, -33.5 + b * 0.35, 12.4, 11.5);
    fillStroke(linGrad(-6, -33, 6, -22, steelHi, steelMid, steelDk), 2.0);
    g.strokeStyle = goldMid;
    g.lineWidth = 2.0;
    g.beginPath();
    g.moveTo(fDir * 1.2, -32.5 + b * 0.35);
    g.lineTo(fDir * 1.2, -23 + b * 0.35);
    g.moveTo(-4.5, -28.5 + b * 0.35);
    g.lineTo(4.5, -28.5 + b * 0.35);
    g.stroke();
    g.fillStyle = winding ? '#fef08a' : '#ff5d6c';
    g.fillRect(fDir * 1.2 - 3.2, -29.2 + b * 0.35, 6.4, 1.5);
    // Spiked flanged morningstar raised on weapon flank
    const mx = -fDir * (wR + 3);
    const my = winding ? -35 : -24;
    g.strokeStyle = ink;
    g.lineWidth = 3.8;
    g.beginPath();
    g.moveTo(-fDir * (wR - 2), -14);
    g.lineTo(mx, my);
    g.stroke();
    g.strokeStyle = '#78350f';
    g.lineWidth = 1.9;
    g.stroke();
    g.beginPath();
    g.arc(mx, my, 4.8, 0, Math.PI * 2);
    fillStroke(winding ? '#fef08a' : steelHi, 1.7);
    // TOWERING ARCHED CATHEDRAL GREATSHIELD dominating front flank
    const shX = fDir * (wR * 0.55);
    const shY = winding ? -27 : -25;
    g.beginPath();
    g.moveTo(shX - 7.5, shY + 3);
    g.quadraticCurveTo(shX, shY - 4.5, shX + 7.5, shY + 3);
    g.lineTo(shX + 6.8, shY + 21);
    g.lineTo(shX, shY + 26.5);
    g.lineTo(shX - 6.8, shY + 21);
    g.closePath();
    fillStroke(linGrad(shX - 7, shY, shX + 7, shY + 26, '#475569', '#1e293b', '#0f172a'), 2.2);
    // Gilded cathedral cross emblem + gold trim on shield
    g.strokeStyle = winding ? '#fef08a' : goldMid;
    g.lineWidth = 1.8;
    g.stroke();
    g.beginPath();
    g.moveTo(shX, shY + 3);
    g.lineTo(shX, shY + 22);
    g.moveTo(shX - 4.5, shY + 10);
    g.lineTo(shX + 4.5, shY + 10);
    g.stroke();

  // =========================================================================
  // 17. SENTINEL — Tall regal halberdier-paladin with sweeping plume & poleaxe
  // =========================================================================
  } else if (spr === 'sentinel') {
    const wR = Math.max(10.5, rad * 0.88);
    // Flowing royal war-cape
    g.beginPath();
    g.moveTo(-wR * 0.8, -22);
    g.lineTo(wR * 0.8, -22);
    g.lineTo(wR + 3 - fDir * 3, -1);
    g.lineTo(-wR - 3 - fDir * 3, -1);
    g.closePath();
    fillStroke(linGrad(-wR, -22, wR, -1, bodyHi, bodyCol, bodyDeep), 1.8);
    // Fluted 2-bone IK greaves
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 4.2, -9.2, t * 11 + seed, moving, side, fDir, 3.0, 2.2, 4.4, 4.4, 0);
      g.strokeStyle = ink;
      g.lineWidth = 5.4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = steelMid;
      g.lineWidth = 3.0;
      g.stroke();
    }
    // Sculpted Gothic fluted cuirass + layered pauldrons
    g.beginPath();
    g.moveTo(-wR, -23 + b * 0.4);
    g.lineTo(wR, -23 + b * 0.4);
    g.lineTo(wR * 0.68, -8);
    g.lineTo(-wR * 0.68, -8);
    g.closePath();
    fillStroke(linGrad(-wR, -23, wR, -8, steelHi, steelMid, steelDk), 2.0);
    // Gold sash & shoulder trim
    g.fillStyle = goldMid;
    g.fillRect(-wR * 0.72, -10.5, wR * 1.44, 2.4);
    // Regal armet helm with sweeping crimson/gold crest plume
    g.beginPath();
    g.moveTo(-2, -32 + b * 0.4);
    g.quadraticCurveTo(-fDir * 10, -40 + b * 0.4, -fDir * 14, -27 + Math.sin(t * 7) * 1.5);
    g.quadraticCurveTo(-fDir * 7, -30 + b * 0.4, -1, -28 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(-12, -38, 0, -27, '#f87171', '#b91c1c', '#450a0a'), 1.5);
    g.beginPath();
    g.arc(0, -27.5 + b * 0.4, 5.6, 0, Math.PI * 2);
    fillStroke(linGrad(-5, -33, 5, -22, steelHi, steelMid, steelDk), 1.9);
    g.fillStyle = ink;
    g.fillRect(fDir * 1.0 - 2.6, -28.2 + b * 0.4, 5.4, 2.0);
    g.fillStyle = winding ? '#fef08a' : '#7fe0ff';
    g.fillRect(fDir * 1.0 - 1.8, -27.9 + b * 0.4, 3.8, 1.3);
    // Towering Gothic Poleaxe Halberd (couches forward on windup!)
    const hx0 = fDir * (wR - 1);
    const hy0 = winding ? -16 : -2;
    const hx1 = fDir * (winding ? wR + 18 : wR + 6);
    const hy1 = winding ? -19 : -38;
    g.strokeStyle = ink;
    g.lineWidth = 4.0;
    g.beginPath();
    g.moveTo(hx0, hy0);
    g.lineTo(hx1, hy1);
    g.stroke();
    g.strokeStyle = '#78350f';
    g.lineWidth = 2.0;
    g.stroke();
    // Halberd axe blade + top spear spike
    const hAng = Math.atan2(hy1 - hy0, hx1 - hx0);
    g.save();
    g.translate(hx1, hy1);
    g.rotate(hAng);
    g.beginPath();
    g.moveTo(8, 0);
    g.lineTo(-1, -2.5);
    g.lineTo(-5, -8.5);
    g.quadraticCurveTo(2, -4, -3, 0);
    g.lineTo(-5, 4.5);
    g.lineTo(-1, 2.5);
    g.closePath();
    fillStroke(linGrad(-5, -8, 8, 4, winding ? '#fef08a' : steelHi, steelMid, steelDk), 1.5);
    g.restore();

  // =========================================================================
  // 18. REAPER — Tall hooded wraith-executioner with colossal crescent scythe
  // =========================================================================
  } else if (spr === 'reaper') {
    const hover = Math.sin(t * 4.5 + seed) * 2.2;
    // Shredded multi-tail floating necrotic shroud
    g.beginPath();
    g.moveTo(0, -35 + hover);
    g.lineTo(11, -22 + hover);
    g.lineTo(13, -1 + hover * 0.4);
    g.lineTo(7, -6 + hover * 0.5);
    g.lineTo(3, 1 + hover * 0.4);
    g.lineTo(-1, -5 + hover * 0.5);
    g.lineTo(-6, 0.5 + hover * 0.4);
    g.lineTo(-12.5, -2 + hover * 0.4);
    g.lineTo(-11, -22 + hover);
    g.closePath();
    fillStroke(linGrad(-11, -35, 11, 0, bodyDk, '#1e1b2e', '#07060d'), 2.1);
    // Pale skeletal ribcage glint beneath torn chest cloth
    g.strokeStyle = boneHi;
    g.lineWidth = 1.5;
    for (let ri = 0; ri < 3; ri++) {
      g.beginPath();
      g.moveTo(-4.2, -18.5 + ri * 3.2 + hover);
      g.lineTo(4.2, -18.5 + ri * 3.2 + hover);
      g.stroke();
    }
    // Deep void hood + twin burning crimson wraith eyes
    g.beginPath();
    g.moveTo(0, -35.5 + hover);
    g.lineTo(6.8, -25.5 + hover);
    g.lineTo(0, -21 + hover);
    g.lineTo(-6.8, -25.5 + hover);
    g.closePath();
    fillStroke('#05050a', 1.8);
    g.fillStyle = winding ? '#ffffff' : '#f43f5e';
    g.fillRect(fDir * 1.2 - 2.6, -27.5 + hover, 2.0, 2.0);
    g.fillRect(fDir * 1.2 + 0.8, -27.5 + hover, 2.0, 2.0);
    // Colossal curved crescent war-scythe (sweeps high/wide on windup!)
    const sx0 = -fDir * 4;
    const sy0 = -5 + hover * 0.5;
    const sx1 = fDir * (winding ? 13 : 11);
    const sy1 = winding ? -39 + hover : -28 + hover;
    g.strokeStyle = ink;
    g.lineWidth = 4.0;
    g.beginPath();
    g.moveTo(sx0, sy0);
    g.lineTo(sx1, sy1);
    g.stroke();
    g.strokeStyle = '#52525b';
    g.lineWidth = 1.9;
    g.stroke();
    // Sweeping razor crescent blade
    g.beginPath();
    g.moveTo(sx1, sy1);
    g.quadraticCurveTo(sx1 - fDir * 12, sy1 - 7, sx1 - fDir * 20, sy1 + 8);
    g.quadraticCurveTo(sx1 - fDir * 10, sy1 - 1, sx1 - fDir * 2, sy1 + 3.5);
    g.closePath();
    fillStroke(linGrad(sx1 - fDir * 18, sy1 - 6, sx1, sy1 + 6, winding ? '#fef08a' : '#f8fafc', '#94a3b8', '#334155'), 1.8);

  // =========================================================================
  // 19. CRYOLANCER — Sleek glacial-armored knight with frost fins & ice-lance
  // =========================================================================
  } else if (spr === 'cryolancer') {
    // Frost-plated 2-bone IK greaves
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 3.8, -7.5, t * 11 + seed, moving, side, fDir, 2.8, 2.1, 3.8, 3.8, 0.5);
      g.strokeStyle = ink;
      g.lineWidth = 4.8;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = '#1e3a5f';
      g.lineWidth = 2.8;
      g.stroke();
    }
    // Fur-edged winter surcoat + glacial plate cuirass
    g.beginPath();
    g.moveTo(-9.5, -20.5 + b * 0.4);
    g.lineTo(9.5, -20.5 + b * 0.4);
    g.lineTo(7.5, -5.5);
    g.lineTo(0, -3.5);
    g.lineTo(-7.5, -5.5);
    g.closePath();
    fillStroke(linGrad(-9, -20, 9, -4, '#bae6fd', bodyCol, '#0c4a6e'), 2.0);
    // Swept jagged frost-crystal shoulder fins
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(side * 6, -19 + b * 0.4);
      g.lineTo(side * 14.5, -25.5 + b * 0.4);
      g.lineTo(side * 10.5, -14.5 + b * 0.4);
      g.closePath();
      fillStroke(linGrad(side * 6, -25, side * 14, -15, '#e0f2fe', '#38bdf8', '#0369a1'), 1.6);
    }
    // 3-spired translucent ice-crown helm
    g.beginPath();
    g.moveTo(-6, -21 + b * 0.4);
    g.lineTo(-7, -29 + b * 0.4);
    g.lineTo(-3, -25 + b * 0.4);
    g.lineTo(0, -33.5 + b * 0.4);
    g.lineTo(3, -25 + b * 0.4);
    g.lineTo(7, -29 + b * 0.4);
    g.lineTo(6, -21 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(-6, -33, 6, -21, '#f0f9ff', '#7dd3fc', '#0284c7'), 1.8);
    g.fillStyle = winding ? '#ffffff' : '#38bdf8';
    g.fillRect(fDir * 0.8 - 2.4, -23.5 + b * 0.4, 1.8, 1.5);
    g.fillRect(fDir * 0.8 + 0.6, -23.5 + b * 0.4, 1.8, 1.5);
    // Long faceted crystalline glacier-lance leveled forward
    const lx0 = -fDir * 7;
    const lx1 = fDir * (winding ? 26 : 19);
    const ly = -13.5 + b * 0.3;
    g.beginPath();
    g.moveTo(lx0, ly - 1.5);
    g.lineTo(lx1, ly);
    g.lineTo(lx0, ly + 2.8);
    g.closePath();
    fillStroke(linGrad(lx0, ly - 3, lx1, ly + 3, '#0284c7', '#7dd3fc', winding ? '#ffffff' : '#e0f2fe'), 1.8);

  // =========================================================================
  // 20. PYRO — Cinder-cultist with horned brazier crown & burning fire-staff
  // =========================================================================
  } else if (spr === 'pyro') {
    const wR = Math.max(10.5, rad * 0.9);
    // Layered scorched ash-robe with ember hem
    g.beginPath();
    g.moveTo(-7, -22 + b * 0.4);
    g.lineTo(7, -22 + b * 0.4);
    g.lineTo(wR + 2, -1);
    g.lineTo(0, 1.5);
    g.lineTo(-wR - 2, -1);
    g.closePath();
    fillStroke(linGrad(-wR, -22, wR, 1, bodyHi, bodyCol, '#431407'), 2.0);
    // Glowing ember trim hem & volcanic mantle
    g.strokeStyle = '#fb923c';
    g.lineWidth = 2.0;
    g.beginPath();
    g.moveTo(-wR, -3);
    g.lineTo(0, -0.5);
    g.lineTo(wR, -3);
    g.stroke();
    // Scorched bronze shoulder mantle
    g.beginPath();
    g.moveTo(-10.5, -18 + b * 0.4);
    g.lineTo(10.5, -18 + b * 0.4);
    g.lineTo(6.5, -11.5 + b * 0.4);
    g.lineTo(-6.5, -11.5 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(-10, -18, 10, -12, '#ea580c', '#7c2d12'), 1.7);
    // Iron brazier-crown head with LIVE roaring flame plume
    g.beginPath();
    g.arc(0, -24 + b * 0.4, 5.2, 0, Math.PI * 2);
    fillStroke('#451a03', 1.8);
    // Iron brazier horns
    g.beginPath();
    g.moveTo(-5.5, -26 + b * 0.4);
    g.lineTo(-7.5, -31.5 + b * 0.4);
    g.lineTo(-2.5, -28 + b * 0.4);
    g.lineTo(2.5, -28 + b * 0.4);
    g.lineTo(7.5, -31.5 + b * 0.4);
    g.lineTo(5.5, -26 + b * 0.4);
    g.closePath();
    fillStroke(darkIron, 1.5);
    // Animated flame tongues
    const flH = (winding ? 13 : 9) + Math.sin(t * 16 + seed) * 2.2;
    g.beginPath();
    g.moveTo(-4.2, -27.5 + b * 0.4);
    g.quadraticCurveTo(0, -28 - flH, 4.2, -27.5 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(0, -28 - flH, 0, -27, '#fef08a', '#f97316'), 1.3, '#9a3412');
    g.fillStyle = '#fde047';
    g.fillRect(fDir * 0.8 - 2.2, -24.8 + b * 0.4, 1.7, 1.6);
    g.fillRect(fDir * 0.8 + 0.6, -24.8 + b * 0.4, 1.7, 1.6);
    // Wrought-iron censer fire-staff
    const sx = fDir * (wR + 2.5);
    const sy = winding ? -36 : -26;
    g.strokeStyle = ink;
    g.lineWidth = 3.8;
    g.beginPath();
    g.moveTo(sx, -1);
    g.lineTo(sx, sy);
    g.stroke();
    g.strokeStyle = '#78350f';
    g.lineWidth = 1.9;
    g.stroke();
    radGlow(sx, sy - 2, winding ? 11 : 7, 'rgba(254,240,138,0.85)', 'rgba(234,88,12,0)');
    g.beginPath();
    g.arc(sx, sy - 2, winding ? 4.8 : 3.2, 0, Math.PI * 2);
    fillStroke(winding ? '#ffffff' : '#fb923c', 1.4);

  // =========================================================================
  // 21. NECRO — Tall dread-lich with jagged bone-collar mantle & skull staff
  // =========================================================================
  } else if (spr === 'necro') {
    const wR = Math.max(10.5, rad * 0.9);
    // Tattered grave-shroud robe
    g.beginPath();
    g.moveTo(-6.5, -22 + b * 0.4);
    g.lineTo(6.5, -22 + b * 0.4);
    g.lineTo(wR + 2.5, -1);
    g.lineTo(4, -3.5);
    g.lineTo(0, 1);
    g.lineTo(-4, -3.5);
    g.lineTo(-wR - 2.5, -1);
    g.closePath();
    fillStroke(linGrad(-wR, -22, wR, 0, bodyCol, bodyDeep, '#0b0e13'), 2.0);
    // Jagged rib-bone collar rising behind skull
    g.beginPath();
    g.moveTo(-11, -18 + b * 0.4);
    g.lineTo(-12.5, -28 + b * 0.4);
    g.lineTo(-7, -23 + b * 0.4);
    g.lineTo(0, -29.5 + b * 0.4);
    g.lineTo(7, -23 + b * 0.4);
    g.lineTo(12.5, -28 + b * 0.4);
    g.lineTo(11, -18 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(0, -29, 0, -18, boneHi, boneDk), 1.6);
    // Grim pale lich skull
    g.beginPath();
    g.arc(0, -24 + b * 0.4, 5.2, 0, Math.PI * 2);
    fillStroke(linGrad(-4, -28, 4, -20, boneHi, boneDk), 1.8);
    g.fillStyle = ink;
    g.fillRect(-2.8, -24.8 + b * 0.4, 2.0, 2.0);
    g.fillRect(0.8, -24.8 + b * 0.4, 2.0, 2.0);
    g.fillStyle = winding ? '#ffffff' : '#84cc16';
    g.fillRect(-2.3, -24.4 + b * 0.4, 1.1, 1.1);
    g.fillRect(1.3, -24.4 + b * 0.4, 1.1, 1.1);
    // Orbiting green soul-wisp
    const wa = t * 3.8 + seed;
    radGlow(Math.cos(wa) * 12, -16 + Math.sin(wa) * 5, 4.5, 'rgba(163,230,53,0.85)', 'rgba(163,230,53,0)');
    // Crooked bone staff topped with glowing horned skull
    const sx = fDir * (wR + 3);
    const sy = winding ? -36 : -26;
    g.strokeStyle = ink;
    g.lineWidth = 3.8;
    g.beginPath();
    g.moveTo(sx, -1);
    g.lineTo(sx - fDir * 1.5, sy + 7);
    g.lineTo(sx, sy);
    g.stroke();
    g.strokeStyle = boneDk;
    g.lineWidth = 1.9;
    g.stroke();
    g.beginPath();
    g.arc(sx, sy - 2, winding ? 4.8 : 3.6, 0, Math.PI * 2);
    fillStroke(winding ? '#bef264' : boneHi, 1.5);

  // =========================================================================
  // 22. FROST — Regal rime-matron with floating icicle tiara & glacier-rod
  // =========================================================================
  } else if (spr === 'frost') {
    const wR = Math.max(10.5, rad * 0.9);
    // Sweeping layered frost-hem winter gown
    g.beginPath();
    g.moveTo(-6, -21.5 + b * 0.4);
    g.lineTo(6, -21.5 + b * 0.4);
    g.lineTo(wR + 3, -1);
    g.lineTo(-wR - 3, -1);
    g.closePath();
    fillStroke(linGrad(-wR, -22, wR, 0, '#7dd3fc', bodyCol, '#0c4a6e'), 2.0);
    // High fur-trimmed white winter collar
    g.beginPath();
    g.moveTo(-10.5, -19 + b * 0.4);
    g.quadraticCurveTo(0, -27 + b * 0.4, 10.5, -19 + b * 0.4);
    g.lineTo(7, -14 + b * 0.4);
    g.lineTo(-7, -14 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(0, -25, 0, -14, '#f8fafc', '#cbd5e1'), 1.7);
    // Shadowed regal visage + floating 5-point icicle tiara
    g.beginPath();
    g.arc(0, -24 + b * 0.4, 4.8, 0, Math.PI * 2);
    fillStroke('#1e293b', 1.7);
    g.fillStyle = winding ? '#ffffff' : '#7fe0ff';
    g.fillRect(fDir * 0.8 - 2.2, -24.5 + b * 0.4, 1.6, 1.5);
    g.fillRect(fDir * 0.8 + 0.6, -24.5 + b * 0.4, 1.6, 1.5);
    // Floating ice tiara spikes
    g.beginPath();
    g.moveTo(-6.5, -28 + b * 0.4);
    g.lineTo(-5.5, -34 + b * 0.4);
    g.lineTo(-2.5, -29.5 + b * 0.4);
    g.lineTo(0, -37 + b * 0.4);
    g.lineTo(2.5, -29.5 + b * 0.4);
    g.lineTo(5.5, -34 + b * 0.4);
    g.lineTo(6.5, -28 + b * 0.4);
    g.closePath();
    fillStroke('#e0f2fe', 1.4, '#0284c7');
    // Faceted glacier prism scepter
    const sx = fDir * (wR + 3);
    const sy = winding ? -36 : -26;
    g.strokeStyle = ink;
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(sx, -1);
    g.lineTo(sx, sy);
    g.stroke();
    g.strokeStyle = '#7dd3fc';
    g.lineWidth = 1.8;
    g.stroke();
    g.beginPath();
    g.moveTo(sx, sy - 7);
    g.lineTo(sx + 4.2, sy - 1);
    g.lineTo(sx, sy + 3);
    g.lineTo(sx - 4.2, sy - 1);
    g.closePath();
    fillStroke(winding ? '#ffffff' : '#bae6fd', 1.4);

  // =========================================================================
  // 23. ARCMAGE — Wide-brimmed astral-hatted spellweaver with astrolabe staff
  // =========================================================================
  } else if (spr === 'arcmage') {
    const wR = Math.max(10.5, rad * 0.9);
    // Orbiting arcane sigil halo behind shoulders
    g.strokeStyle = winding ? '#fef08a' : '#e879f9';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, -21, 12.5, t * 2.5, t * 2.5 + Math.PI * 1.4);
    g.stroke();
    // Starry deep-indigo mage mantle & golden stole
    g.beginPath();
    g.moveTo(-7, -21 + b * 0.4);
    g.lineTo(7, -21 + b * 0.4);
    g.lineTo(wR + 2.5, -1);
    g.lineTo(-wR - 2.5, -1);
    g.closePath();
    fillStroke(linGrad(-wR, -21, wR, 0, bodyHi, bodyCol, '#1e1b4b'), 2.0);
    g.fillStyle = goldMid;
    g.fillRect(-2.6, -19 + b * 0.4, 5.2, 16.5);
    // Shadowed mage face
    g.beginPath();
    g.arc(0, -23.5 + b * 0.4, 4.6, 0, Math.PI * 2);
    fillStroke('#0f0a1e', 1.7);
    g.fillStyle = winding ? '#ffffff' : '#f0abfc';
    g.fillRect(fDir * 0.8 - 2.0, -24.0 + b * 0.4, 1.6, 1.5);
    g.fillRect(fDir * 0.8 + 0.6, -24.0 + b * 0.4, 1.6, 1.5);
    // Iconic wide-brimmed crooked wizard hat
    g.beginPath();
    g.ellipse(0, -27.2 + b * 0.4, 11.2, 3.2, -fDir * 0.08, 0, Math.PI * 2);
    fillStroke(linGrad(-11, -29, 11, -25, '#4338ca', '#1e1b4b'), 1.8);
    g.beginPath();
    g.moveTo(-6.2, -27.5 + b * 0.4);
    g.quadraticCurveTo(-2, -37 + b * 0.4, fDir * 6.5, -39.5 + b * 0.4);
    g.quadraticCurveTo(5, -32 + b * 0.4, 6.2, -27.5 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(-6, -39, 6, -27, '#6366f1', '#312e81', '#1e1b4b'), 1.8);
    // Hat band
    g.fillStyle = '#e879f9';
    g.fillRect(-5.2, -28.6 + b * 0.4, 10.4, 1.8);
    // Tall astrolabe prism staff
    const sx = fDir * (wR + 3);
    const sy = winding ? -36 : -26;
    g.strokeStyle = ink;
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(sx, -1);
    g.lineTo(sx, sy);
    g.stroke();
    g.strokeStyle = goldMid;
    g.lineWidth = 1.8;
    g.stroke();
    g.strokeStyle = goldHi;
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(sx, sy - 3, winding ? 6.0 : 4.5, 0, Math.PI * 2);
    g.stroke();
    radGlow(sx, sy - 3, winding ? 10 : 6, 'rgba(240,171,252,0.9)', 'rgba(192,38,211,0)');

  // =========================================================================
  // 24. SHOOTER — Agile hooded bone-ranger with quiver, cape & taut recurve bow
  // =========================================================================
  } else if (spr === 'shooter' || spr.includes('archer') || spr.includes('ranger') || e.type === 'shooter') {
    // Striding 2-bone IK leather boots
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 3.4, -7.2, t * 12 + seed, moving, side, fDir, 2.8, 2.2, 3.6, 3.6, 0);
      g.strokeStyle = ink;
      g.lineWidth = 4.6;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = '#6b3b18';
      g.lineWidth = 2.6;
      g.stroke();
    }
    // Fletched arrow quiver strapped across back
    g.beginPath();
    g.rect(-fDir * 8.5 - 2.2, -23.5, 4.6, 12.5);
    fillStroke('#78350f', 1.7);
    g.fillStyle = '#fef08a';
    g.fillRect(-fDir * 8.5 - 2.4, -26, 2.0, 2.8);
    g.fillRect(-fDir * 8.5 + 0.2, -25.5, 2.0, 2.8);
    // Wind-swept asymmetric scout cloak
    g.beginPath();
    g.moveTo(-fDir * 2, -20);
    g.lineTo(-fDir * 12, -11);
    g.lineTo(-fDir * 10, -2 + Math.sin(t * 7) * 1.2);
    g.lineTo(fDir * 2, -6);
    g.closePath();
    fillStroke(linGrad(-10, -20, 4, -2, bodyHi, bodyDeep), 1.8);
    // Fitted leather brigandine torso
    g.beginPath();
    g.moveTo(-7.2, -19 + b * 0.4);
    g.lineTo(7.2, -19 + b * 0.4);
    g.lineTo(5.6, -6.5);
    g.lineTo(-5.6, -6.5);
    g.closePath();
    fillStroke(linGrad(-7, -19, 7, -6, bodyHi, bodyCol, bodyDeep), 1.9);
    // Peaked ranger hood + scarf mask + sharp eyes
    g.beginPath();
    g.moveTo(-6, -19.5 + b * 0.4);
    g.lineTo(-fDir * 4, -28.5 + b * 0.4);
    g.lineTo(fDir * 6.5, -24 + b * 0.4);
    g.lineTo(5.8, -19 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(-6, -28, 6, -19, bodyHi, bodyCol, bodyDeep), 1.8);
    g.fillStyle = '#090d16';
    g.fillRect(fDir * 1.2 - 2.5, -23.5 + b * 0.4, 5.2, 2.8);
    g.fillStyle = winding ? '#fef08a' : '#7fe0ff';
    g.fillRect(fDir * 1.6 - 1.6, -22.8 + b * 0.4, 1.7, 1.5);
    g.fillRect(fDir * 1.6 + 0.8, -22.8 + b * 0.4, 1.7, 1.5);
    // Sculpted recurve warbow bent taut + nocked glowing arrow
    const bx = fDir * 9.5;
    const by = -14.5 + b * 0.3;
    g.strokeStyle = ink;
    g.lineWidth = 4.0;
    g.beginPath();
    g.arc(bx - fDir * 2.5, by, 10.5, fDir > 0 ? -1.15 : Math.PI - 1.15, fDir > 0 ? 1.15 : Math.PI + 1.15);
    g.stroke();
    g.strokeStyle = '#d97706';
    g.lineWidth = 2.0;
    g.stroke();
    // Bowstring pulled back on windup
    const pullX = fDir * (winding ? 1.5 : 5.5);
    g.strokeStyle = '#e2e8f0';
    g.lineWidth = 1.0;
    g.beginPath();
    g.moveTo(bx + fDir * 2.0, by - 9.5);
    g.lineTo(pullX, by);
    g.lineTo(bx + fDir * 2.0, by + 9.5);
    g.stroke();
    // Arrow shaft & glowing broadhead
    g.strokeStyle = winding ? '#fef08a' : '#e2e8f0';
    g.lineWidth = winding ? 2.1 : 1.3;
    g.beginPath();
    g.moveTo(pullX, by);
    g.lineTo(bx + fDir * (winding ? 12.5 : 7.5), by);
    g.stroke();

  // =========================================================================
  // 25. WALKER — Grounded dark-fantasy crypt raider / skeletal grave-knight
  // =========================================================================
  } else {
    // Articulated 2-bone IK iron-shod boots
    for (const side of [-1, 1] as const) {
      const leg = computeBipedFootIK(side * 3.8, -7.2, t * 11 + seed, moving, side, fDir, 3.0, 2.3, 3.6, 3.6, 0);
      g.strokeStyle = ink;
      g.lineWidth = 4.8;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(leg.hipX, leg.hipY);
      g.lineTo(leg.kneeX, leg.kneeY);
      g.lineTo(leg.footX, leg.footY);
      g.stroke();
      g.strokeStyle = steelMid;
      g.lineWidth = 2.6;
      g.stroke();
    }
    // Torn grave-cloak hanging behind
    g.beginPath();
    g.moveTo(-7, -18.5);
    g.lineTo(7, -18.5);
    g.lineTo(9 - fDir * 2, -2);
    g.lineTo(3, -5);
    g.lineTo(-2, -1);
    g.lineTo(-9 - fDir * 2, -3);
    g.closePath();
    fillStroke(bodyDeep, 1.7);
    // Chainmail & notched breastplate torso + leather belt
    g.beginPath();
    g.moveTo(-8.2, -19.5 + b * 0.4);
    g.lineTo(8.2, -19.5 + b * 0.4);
    g.lineTo(6.6, -6.5);
    g.lineTo(-6.6, -6.5);
    g.closePath();
    fillStroke(linGrad(-8, -19, 8, -6, bodyHi, bodyCol, bodyDeep), 2.0);
    g.fillStyle = '#451a03';
    g.fillRect(-6.8, -9.8, 13.6, 2.6);
    g.fillStyle = goldMid;
    g.fillRect(-1.8, -10.1, 3.6, 3.2);
    // Jagged battered iron kettle-helm + shadowed skull brow
    g.beginPath();
    g.arc(0, -23.5 + b * 0.4, 5.4, 0, Math.PI * 2);
    fillStroke(linGrad(-4, -28, 4, -19, boneHi, boneDk), 1.8);
    // Iron kettle-cap rim
    g.beginPath();
    g.moveTo(-7.2, -24.5 + b * 0.4);
    g.quadraticCurveTo(0, -32.5 + b * 0.4, 7.2, -24.5 + b * 0.4);
    g.closePath();
    fillStroke(linGrad(-7, -31, 7, -24, steelHi, steelMid, steelDk), 1.8);
    g.fillStyle = ink;
    g.fillRect(fDir * 1.0 - 2.6, -24.0 + b * 0.4, 5.4, 2.2);
    g.fillStyle = winding ? '#fef08a' : '#ff5d6c';
    g.fillRect(fDir * 1.2 - 1.9, -23.6 + b * 0.4, 1.7, 1.5);
    g.fillRect(fDir * 1.2 + 0.6, -23.6 + b * 0.4, 1.7, 1.5);
    // Riveted iron heater shield on off-hand
    const shX = -fDir * 8.2;
    g.beginPath();
    g.moveTo(shX - 4.5, -18.5);
    g.lineTo(shX + 4.5, -18.5);
    g.lineTo(shX + 4.0, -10.5);
    g.lineTo(shX, -6.5);
    g.lineTo(shX - 4.0, -10.5);
    g.closePath();
    fillStroke(linGrad(shX - 4, -18, shX + 4, -7, steelMid, steelDk, '#0f172a'), 1.8);
    g.fillStyle = steelHi;
    g.beginPath();
    g.arc(shX, -13.5, 1.7, 0, Math.PI * 2);
    g.fill();
    // Broad notched crossguarded warblade (hoisted high overhead on windup!)
    const wx0 = fDir * 6.8;
    const wy0 = -13.5;
    const wx1 = fDir * (winding ? 10.5 : 17.5);
    const wy1 = winding ? -32 : -8;
    const wAng = Math.atan2(wy1 - wy0, wx1 - wx0);
    g.save();
    g.translate(wx0, wy0);
    g.rotate(wAng);
    const bLen = Math.hypot(wx1 - wx0, wy1 - wy0);
    // Crossguard
    g.fillStyle = goldMid;
    g.strokeStyle = ink;
    g.lineWidth = 1.4;
    g.fillRect(-1.5, -4.5, 3.0, 9.0);
    g.strokeRect(-1.5, -4.5, 3.0, 9.0);
    // Broad tapered sword blade
    g.beginPath();
    g.moveTo(1.5, -2.4);
    g.lineTo(bLen - 3, -1.8);
    g.lineTo(bLen + 2.5, 0);
    g.lineTo(bLen - 3, 1.8);
    g.lineTo(1.5, 2.4);
    g.closePath();
    fillStroke(linGrad(0, -2.5, bLen, 2.5, winding ? '#fef08a' : steelHi, steelMid, steelDk), 1.6);
    g.restore();
  }

  // Subtle forged gold elite-tier crown glint on Rare (rarity >= 3) enemies
  if (rarity >= 3) {
    const crownY = spr === 'colossus' || spr === 'golem' || spr === 'flux_harbinger' ? -43 : -39;
    g.fillStyle = goldHi;
    g.strokeStyle = ink;
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-4.5, crownY + 3);
    g.lineTo(-5.5, crownY - 1.5);
    g.lineTo(-2.0, crownY + 0.5);
    g.lineTo(0, crownY - 3.5);
    g.lineTo(2.0, crownY + 0.5);
    g.lineTo(5.5, crownY - 1.5);
    g.lineTo(4.5, crownY + 3);
    g.closePath();
    g.fill();
    g.stroke();
  }

  g.restore();
  g.restore();
}

/**
 * 3/4 Top-Down RAID-EXCLUSIVE Cistern Enemy Renderer (6 bespoke high-contrast silhouettes).
 * Strict Enemy Art Contract: grounded contact shadow, 3 distinct materials, idle vs windup pose,
 * NEVER falls through to campaign sprites!
 */
export function drawIsoCisternEnemy(g: CanvasRenderingContext2D, e: any, t: number): void {
  const fDir = e.face >= 0 ? 1 : -1;
  const hitRecoil = e.hitAt && t - e.hitAt < 0.08 ? (1 - (t - e.hitAt) / 0.08) * 1.6 : 0;
  const x = Math.round(e.x - fDir * hitRecoil);
  const y = Math.round(e.y);
  const cKind = normalizeCisternEnemyKind(e.cisternKind || e.spr || 'brine_cantor');
  const rad = Math.max(
    cKind === 'anchor_dredger' ? 16 : cKind === 'salt_veined_sentinel' ? 14 : 11,
    Number(e.r || 12)
  );
  const hitFlash = false; // Strobe-free hit reaction handled by recoil + subtle rim outline
  const winding = (e.wind || 0) > 0 || (e.castT || 0) > 0 || (e.cisternCastT || 0) > 0;
  const moving = Math.hypot(e.vx || 0, e.vy || 0) > 10;
  const stride = moving ? Math.sin(t * 9 + (e.seed || 0)) * 2.2 : 0;
  const isHover = cKind === 'echo_bell_drone';

  // Heavy grounded elliptical contact shadow scaled strictly to enemy footprint tier
  drawIsoShadow(g, Math.round(e.x), y + 1, rad * (cKind === 'anchor_dredger' ? 1.32 : cKind === 'riptide_larva' ? 1.25 : 1.15), isHover ? 12 : 0, isHover ? 0.42 : 0.62);

  g.save();
  // Dedicated filled 3/4 danger telegraph on the floor before hit!
  if (winding) {
    const tr = cKind === 'anchor_dredger' ? 62 : cKind === 'salt_veined_sentinel' ? 48 : rad + 14;
    const tx = cKind === 'brine_cantor' && e.cisternLaneX !== undefined ? e.cisternLaneX : x;
    const ty = cKind === 'brine_cantor' && e.cisternLaneY !== undefined ? e.cisternLaneY : y + 1;
    const tCol = cKind === 'anchor_dredger' ? '#fbbf24' : cKind === 'looking_glass_husk' ? '#f43f5e' : '#38bdf8';
    g.fillStyle = cKind === 'anchor_dredger' ? 'rgba(251, 191, 36, 0.22)' : 'rgba(56, 189, 248, 0.24)';
    g.beginPath();
    g.ellipse(tx, ty, tr, tr * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = tCol;
    g.lineWidth = 2;
    g.stroke();
  }

  // Raid Constructs (Echo Pillar / Refraction Crystal / Abyssal Core)
  if (e.isEchoPillar || e.isRefractionCrystal || e.isAbyssalCore) {
    const col = e.isRefractionCrystal ? '#7fe0ff' : e.isAbyssalCore ? '#e879f9' : '#38bdf8';
    g.fillStyle = '#0c1c24';
    g.fillRect(x - 11, y - 24, 22, 24);
    g.fillStyle = '#243e4c';
    g.fillRect(x - 9, y - 22, 18, 20);
    g.fillStyle = hitFlash ? '#ffffff' : col;
    g.beginPath();
    g.moveTo(x, y - 36 + Math.sin(t * 4) * 2);
    g.lineTo(x + 10, y - 16);
    g.lineTo(x, y - 5);
    g.lineTo(x - 10, y - 16);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.moveTo(x, y - 33 + Math.sin(t * 4) * 2);
    g.lineTo(x + 4, y - 18);
    g.lineTo(x, y - 12);
    g.closePath();
    g.fill();
    g.restore();
    return;
  }

  if (cKind === 'anchor_dredger') {
    // 1. ANCHOR DREDGER — Wide bolted bronze diving-suit colossus, glowing cyan visor dome, chained twin-fluke anchor!
    const slamWind = winding && e.cisternAct === 'anchor_slam';
    // Heavy lead diving boots planted on stone
    g.fillStyle = '#1e293b';
    g.fillRect(x - 11, y - 6 + stride * 0.5, 8, 7);
    g.fillRect(x + 3, y - 6 - stride * 0.5, 8, 7);
    g.fillStyle = '#92400e';
    g.fillRect(x - 11, y - 3 + stride * 0.5, 8, 3);
    g.fillRect(x + 3, y - 3 - stride * 0.5, 8, 3);

    // Massive dark iron/canvas diving torso + wide riveted bronze shoulders (Materials 1 & 2)
    g.fillStyle = '#071016';
    g.beginPath();
    g.ellipse(x, y - 16, 18, 14.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hitFlash ? '#ffffff' : '#28414e';
    g.beginPath();
    g.ellipse(x, y - 16, 16, 12.5, 0, 0, Math.PI * 2);
    g.fill();
    // Bolted bronze shoulder pauldrons + chest plate
    g.fillStyle = hitFlash ? '#ffffff' : '#9c6e2f';
    g.beginPath();
    g.ellipse(x - 12, y - 20, 7.5, 6, -0.2, 0, Math.PI * 2);
    g.ellipse(x + 12, y - 20, 7.5, 6, 0.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#c89b52';
    g.fillRect(x - 9, y - 23, 18, 5);
    // Wet specular rim highlight (Material 3)
    g.fillStyle = 'rgba(186, 230, 253, 0.55)';
    g.fillRect(x - 15, y - 24, 6, 2);
    g.fillRect(x - 6, y - 22, 10, 1.5);

    // Bolted brass diving dome + glowing cyan porthole grille
    g.fillStyle = '#071016';
    g.beginPath();
    g.arc(x, y - 29, 8.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hitFlash ? '#ffffff' : '#b8873d';
    g.beginPath();
    g.arc(x, y - 29, 7.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e5be75';
    g.beginPath();
    g.arc(x - 2, y - 32, 3, 0, Math.PI * 2);
    g.fill();
    // Glowing cyan diving porthole + crossbars
    const vx = x + fDir * 2.5;
    g.fillStyle = winding ? '#ffe066' : '#38bdf8';
    g.beginPath();
    g.arc(vx, y - 29, 3.6, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#5c3f14';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(vx - 3.5, y - 29);
    g.lineTo(vx + 3.5, y - 29);
    g.moveTo(vx, y - 32.5);
    g.lineTo(vx, y - 25.5);
    g.stroke();

    // Heavy iron chain + oversized twin-fluke ship anchor (dragged low idle vs HOISTED HIGH OVERHEAD on slam!)
    const ax = slamWind ? x + fDir * 6 : x + fDir * 21;
    const ay = slamWind ? y - 46 : y - 5;
    g.strokeStyle = '#64748b';
    g.lineWidth = 2.4;
    g.setLineDash([3, 2]);
    g.beginPath();
    g.moveTo(x + fDir * 12, y - 18);
    g.lineTo(ax, ay);
    g.stroke();
    g.setLineDash([]);
    // Anchor shank + cross-stock + curved twin flukes
    g.strokeStyle = slamWind ? '#ffe066' : '#cbd5e1';
    g.lineWidth = 3.2;
    g.beginPath();
    g.moveTo(ax, ay - 9);
    g.lineTo(ax, ay + 6);
    g.moveTo(ax - 6, ay - 6);
    g.lineTo(ax + 6, ay - 6);
    g.stroke();
    g.beginPath();
    g.arc(ax, ay + 1, 8, 0.2, Math.PI - 0.2);
    g.stroke();
    // Chain pull active line
    if ((e.cisternChainT || 0) > 0 && e.cisternHookX !== undefined) {
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 2.4;
      g.setLineDash([5, 3]);
      g.beginPath();
      g.moveTo(x + fDir * 12, y - 18);
      g.lineTo(e.cisternHookX, e.cisternHookY || y);
      g.stroke();
      g.setLineDash([]);
    }
  } else if (cKind === 'looking_glass_husk') {
    // 2. LOOKING-GLASS HUSK — Tall faceted silver-mirror figure: STATUE-STILL when watched vs JAGGED SHARD LUNGE when unwatched!
    const frozen = Boolean(e.gazeFrozen);
    const lunging = (e.cisternLungeT || 0) > 0 || (!frozen && (e.lungeCharge || 0) > 0.55);
    const lean = frozen ? 0 : lunging ? fDir * 6 : fDir * 2;
    // Tattered obsidian lower shroud (Material 1)
    g.fillStyle = '#090914';
    g.beginPath();
    g.moveTo(x - 7, y - 14);
    g.lineTo(x + 7, y - 14);
    g.lineTo(x + 10, y - 1);
    g.lineTo(x + 3, y - 4);
    g.lineTo(x, y);
    g.lineTo(x - 4, y - 4);
    g.lineTo(x - 10, y - 1);
    g.closePath();
    g.fill();
    // Ornate notched dark-iron mirror frame (Material 2)
    const mx = x + lean;
    const my = y - 22;
    g.fillStyle = '#1e293b';
    g.beginPath();
    g.ellipse(mx, my, 10.5, 14.5, frozen ? 0 : fDir * 0.14, 0, Math.PI * 2);
    g.fill();
    // Reflective faceted silver glass interior (Material 3)
    g.fillStyle = hitFlash ? '#ffffff' : frozen ? '#e2e8f0' : lunging ? '#fda4af' : '#94a3b8';
    g.beginPath();
    g.ellipse(mx, my, 8, 12, frozen ? 0 : fDir * 0.14, 0, Math.PI * 2);
    g.fill();
    // Diagonal bright mirror specular sheen
    g.fillStyle = '#ffffff';
    g.globalAlpha = frozen ? 0.85 : 0.45;
    g.beginPath();
    g.moveTo(mx - 5, my - 7);
    g.lineTo(mx + 2, my - 10);
    g.lineTo(mx - 3, my + 2);
    g.lineTo(mx - 6, my - 2);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    // Ornate iron crown spikes on mirror rim
    g.fillStyle = '#475569';
    g.beginPath();
    g.moveTo(mx, my - 17);
    g.lineTo(mx + 3, my - 13);
    g.lineTo(mx - 3, my - 13);
    g.closePath();
    g.fill();

    if (frozen) {
      // Statue-still pose: folded silver arms + serene pale halo
      g.strokeStyle = '#ffffff';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(mx, my, 11.5, 15.5, 0, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#475569';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(mx - 5, my - 2);
      g.lineTo(mx + 5, my - 2);
      g.stroke();
    } else {
      // Jagged crimson crack web + extended razor glass shard claws!
      g.strokeStyle = '#e11d48';
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(mx - 4, my - 8);
      g.lineTo(mx + 1, my - 1);
      g.lineTo(mx - 5, my + 6);
      g.moveTo(mx + 1, my - 1);
      g.lineTo(mx + 6, my + 4);
      g.stroke();
      // Razor mirror claws reaching forward
      g.strokeStyle = lunging ? '#ffe4e6' : '#f43f5e';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(mx + fDir * 6, my + 1);
      g.lineTo(mx + fDir * 17, my - 5);
      g.moveTo(mx + fDir * 5, my + 5);
      g.lineTo(mx + fDir * 16, my + 3);
      g.stroke();
    }
  } else if (cKind === 'brine_cantor') {
    // 3. BRINE CANTOR — Wide flaring waterlogged liturgical cowl & mantle, crooked bronze bell-staff + seafoam censer!
    // Wide flared waterlogged robes (Material 1 — unmistakable pyramidal liturgical silhouette)
    g.fillStyle = '#06151c';
    g.beginPath();
    g.moveTo(x, y - 32);
    g.lineTo(x + 14, y - 1);
    g.lineTo(x - 14, y - 1);
    g.closePath();
    g.fill();
    g.fillStyle = hitFlash ? '#ffffff' : '#134e5e';
    g.beginPath();
    g.moveTo(x, y - 30);
    g.lineTo(x + 12, y - 2);
    g.lineTo(x - 12, y - 2);
    g.closePath();
    g.fill();
    // Wide flared shoulder mantle + barnacle bronze trim (Material 2)
    g.fillStyle = hitFlash ? '#ffffff' : '#1f6f82';
    g.beginPath();
    g.moveTo(x - 13, y - 16);
    g.lineTo(x + 13, y - 16);
    g.lineTo(x + 9, y - 24);
    g.lineTo(x - 9, y - 24);
    g.closePath();
    g.fill();
    g.strokeStyle = '#c89b52';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x - 12, y - 16);
    g.lineTo(x + 12, y - 16);
    g.stroke();
    // Tall split deep-sea liturgical mitre + glowing seafoam slit (Material 3)
    g.fillStyle = '#0e3745';
    g.beginPath();
    g.moveTo(x - 5, y - 25);
    g.lineTo(x - 3, y - 36);
    g.lineTo(x, y - 30);
    g.lineTo(x + 3, y - 36);
    g.lineTo(x + 5, y - 25);
    g.closePath();
    g.fill();
    g.fillStyle = winding ? '#ffffff' : '#7fe0ff';
    g.fillRect(x - 2, y - 27, 4, 4);

    // Crooked bronze bell-staff + glowing swinging brine censer (hoisted high during cast!)
    const sx = x + fDir * 13;
    const staffTop = winding ? y - 40 : y - 28;
    g.strokeStyle = '#b48a46';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(sx, y - 2);
    g.lineTo(sx, staffTop);
    g.lineTo(sx + fDir * 5, staffTop - 3);
    g.stroke();
    // Swinging seafoam censer hanging from crook
    const swing = Math.sin(t * (winding ? 12 : 4.5)) * 2.5;
    const cx = sx + fDir * 5 + swing;
    const cy = staffTop + 5;
    g.fillStyle = winding ? '#e0f2fe' : '#38bdf8';
    g.beginPath();
    g.arc(cx, cy, winding ? 5.2 : 3.8, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#7fe0ff';
    g.lineWidth = 1.2;
    g.stroke();
  } else if (cKind === 'echo_bell_drone') {
    // 4. ECHO BELL-DRONE — Etched leaded-glass liturgical bell, riveted brass crown, swinging bronze clapper
    const hover = 13 + Math.sin(t * 4.6 + (e.seed || x)) * 2.8;
    const by = y - hover;
    const tilt = Math.sin(t * 5.2 + (e.seed || 0)) * 2;
    // Concentric acoustic resonance rings when chiming or tethering
    if ((e.cisternChimeT || 0) > 0 || e.tetherTarget) {
      g.strokeStyle = 'rgba(192, 132, 252, 0.55)';
      g.lineWidth = 1.3;
      const rPulse = 12 + ((t * 28) % 10);
      g.beginPath();
      g.ellipse(x, by + 3, rPulse, rPulse * 0.52, 0, 0, Math.PI * 2);
      g.stroke();
    }
    // Riveted brass crown yoke (Material 1)
    g.strokeStyle = '#d4a84f';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(x, by - 14, 4, Math.PI, Math.PI * 2);
    g.stroke();
    // Etched stained-glass bell silhouette (Material 2)
    g.fillStyle = '#091824';
    g.beginPath();
    g.arc(x, by - 7, 9.5, Math.PI, Math.PI * 2);
    g.lineTo(x + 12.5, by + 4);
    g.lineTo(x - 12.5, by + 4);
    g.closePath();
    g.fill();
    g.fillStyle = hitFlash ? '#ffffff' : '#0284c7';
    g.beginPath();
    g.arc(x, by - 7, 8, Math.PI, Math.PI * 2);
    g.lineTo(x + 10.5, by + 3);
    g.lineTo(x - 10.5, by + 3);
    g.closePath();
    g.fill();
    // Leaded-glass vertical ribs & specular cyan highlight (Material 3)
    g.strokeStyle = '#e0f2fe';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(x - 4, by - 12);
    g.lineTo(x - 6, by + 3);
    g.moveTo(x + 4, by - 12);
    g.lineTo(x + 6, by + 3);
    g.moveTo(x - 9, by - 2);
    g.lineTo(x + 9, by - 2);
    g.stroke();
    // Swinging bronze clapper
    g.fillStyle = '#fde047';
    g.beginPath();
    g.arc(x + tilt, by + 6, 3, 0, Math.PI * 2);
    g.fill();
  } else if (cKind === 'salt_veined_sentinel') {
    // 5. SALT-VEINED SENTINEL — Broad chiseled hexagonal limestone colossus, glowing salt-crystal fault lines, stone greatslab
    const awake = e.awakened !== false;
    // Heavy plinth feet
    g.fillStyle = '#1e2f38';
    g.fillRect(x - 10, y - 6 + stride * 0.4, 7, 6);
    g.fillRect(x + 3, y - 6 - stride * 0.4, 7, 6);
    // Broad stepped monolithic stone torso (Material 1)
    g.fillStyle = '#0a1419';
    g.beginPath();
    g.moveTo(x - 14, y - 28);
    g.lineTo(x + 14, y - 28);
    g.lineTo(x + 16, y - 14);
    g.lineTo(x + 11, y - 4);
    g.lineTo(x - 11, y - 4);
    g.lineTo(x - 16, y - 14);
    g.closePath();
    g.fill();
    g.fillStyle = hitFlash ? '#ffffff' : awake ? '#4a6572' : '#334650';
    g.beginPath();
    g.moveTo(x - 12, y - 26);
    g.lineTo(x + 12, y - 26);
    g.lineTo(x + 14, y - 14);
    g.lineTo(x + 9, y - 5);
    g.lineTo(x - 9, y - 5);
    g.lineTo(x - 14, y - 14);
    g.closePath();
    g.fill();
    // Pale carved limestone crown/shoulders (Material 2)
    g.fillStyle = '#cbd5e1';
    g.fillRect(x - 13, y - 30, 26, 4);
    g.fillRect(x - 6, y - 35, 12, 6);
    // Glowing cyan salt-crystal fault fissures (Material 3)
    g.strokeStyle = awake ? (winding ? '#ffffff' : '#7fe0ff') : '#64748b';
    g.lineWidth = awake ? 1.9 : 1.2;
    g.beginPath();
    g.moveTo(x - 5, y - 25);
    g.lineTo(x + 2, y - 16);
    g.lineTo(x - 4, y - 7);
    g.moveTo(x + 2, y - 16);
    g.lineTo(x + 8, y - 12);
    g.stroke();
    // Carved stone greatslab weapon (hoisted high during cleave windup!)
    const gx = x + fDir * 15;
    const gy = winding ? y - 42 : y - 18;
    g.fillStyle = winding ? '#e0f2fe' : '#64748b';
    g.fillRect(gx - 4, gy, 8, 19);
    g.strokeStyle = '#7fe0ff';
    g.lineWidth = 1.2;
    g.strokeRect(gx - 4, gy, 8, 19);
  } else {
    // 6. RIPTIDE LARVA — Low-profile 5-segment S-coiled bioluminescent brine wyrm hugging the floor + flaring pincers!
    for (let si = 4; si >= 0; si--) {
      const slither = Math.sin(t * (winding ? 16 : 8.5) - si * 1.05 + (e.seed || 0)) * (si === 0 ? 1.2 : 3.2);
      const sx = x - fDir * si * 5.2 + fDir * 6;
      const sy = y - 4.5 + slither;
      const segRx = Math.max(3.4, 7.2 - si * 0.85);
      const segRy = Math.max(2.6, 5.2 - si * 0.6);
      // Dark brine carapace outline (Material 1)
      g.fillStyle = '#061a1c';
      g.beginPath();
      g.ellipse(sx, sy, segRx + 1.4, segRy + 1.2, 0, 0, Math.PI * 2);
      g.fill();
      // Bioluminescent body segment (Material 2)
      g.fillStyle = hitFlash ? '#ffffff' : si === 0 ? '#2dd4bf' : si % 2 === 1 ? '#0f766e' : '#14b8a6';
      g.beginPath();
      g.ellipse(sx, sy, segRx, segRy, 0, 0, Math.PI * 2);
      g.fill();
      // Translucent pale-cyan dorsal fin & wet sheen (Material 3)
      g.fillStyle = '#ccfbf1';
      g.beginPath();
      g.ellipse(sx - 1, sy - segRy * 0.55, segRx * 0.45, 1.4, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Head eyes + flaring serrated pincer mandibles!
    const hx = x + fDir * 10;
    const hy = y - 5;
    const flare = winding ? 6 : 2.5;
    g.strokeStyle = winding ? '#ffe066' : '#ccfbf1';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(hx, hy - 2);
    g.lineTo(hx + fDir * 7, hy - 2 - flare);
    g.moveTo(hx, hy + 2);
    g.lineTo(hx + fDir * 7, hy + 2 + flare);
    g.stroke();
    g.fillStyle = winding ? '#ff5d6c' : '#fde047';
    g.fillRect(hx - fDir * 2, hy - 2.5, 2, 2);
    g.fillRect(hx - fDir * 2, hy + 0.5, 2, 2);
  }
  g.restore();
}

/**
 * 3/4 Top-Down Boss Sculpture Renderer (large grounded footprint, matching shadow, phase silhouettes!).
 */
export function drawIsoBoss(g: CanvasRenderingContext2D, b: any, t: number): void {
  const x = Math.round(b.x);
  const y = Math.round(b.y);
  const z = Math.max(0, Number(b.z || 0));
  const dy = Math.round(y - z);
  const rad = Math.max(20, Number(b.r || (b.w ? b.w * 0.65 : 22)));
  const ph = Math.max(1, Number(b.phase || 1));
  const col = b.color || b.bossDef?.color || '#ff5d6c';
  const hitFlash = false; // Strobe-free boss hit reaction
  const rId = String(b.reliquaryBossId || b.pinnacleBossId || b.kind || '');

  // Oversized ground shadow + boss presence ring
  drawIsoShadow(g, x, y, rad * 1.25, z, 0.62);
  g.save();
  g.strokeStyle = col;
  g.globalAlpha = 0.38 + Math.sin(t * 3.5) * 0.12;
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(x, y + 2, rad * 1.32, rad * 1.32 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;

  if (rId.includes('heart')) {
    // THE HEART OF THE CISTERN — 3 distinct 3/4 phase forms!
    const pulse = Math.sin(t * (2.5 + ph * 1.4)) * 3;
    if (ph === 1) {
      // P1: Chained Cathedral Reliquary Cage
      g.fillStyle = '#1e2f38';
      g.beginPath();
      g.ellipse(x, dy - 18, rad + 4, rad * 0.95, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 2.5;
      g.stroke();
      g.fillStyle = hitFlash ? '#ffffff' : '#38bdf8';
      g.beginPath();
      g.arc(x, dy - 20, 10 + pulse * 0.5, 0, Math.PI * 2);
      g.fill();
    } else if (ph === 2) {
      // P2: Ruptured Weeping Abyssal Mass
      g.fillStyle = hitFlash ? '#ffffff' : '#3b1c5a';
      g.beginPath();
      g.ellipse(x, dy - 18, rad + 6 + pulse * 0.4, rad, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#c084fc';
      g.lineWidth = 2.2;
      for (let ti = 0; ti < 6; ti++) {
        const a = (ti / 6) * Math.PI * 2 + t * 0.6;
        g.beginPath();
        g.moveTo(x, dy - 18);
        g.lineTo(x + Math.cos(a) * (rad + 14), dy - 14 + Math.sin(a) * (rad * 0.72));
        g.stroke();
      }
      g.fillStyle = '#e879f9';
      g.beginPath();
      g.arc(x, dy - 20, 11 + pulse * 0.6, 0, Math.PI * 2);
      g.fill();
    } else {
      // P3: Blazing Singularity + 3 orbiting architectural shards
      g.fillStyle = '#090714';
      g.beginPath();
      g.arc(x, dy - 22, 17 + pulse * 0.5, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#f472b6';
      g.lineWidth = 3;
      g.stroke();
      for (let si = 0; si < 3; si++) {
        const a = t * 1.8 + (si * Math.PI * 2) / 3;
        const sx = x + Math.cos(a) * (rad + 12);
        const sy = dy - 18 + Math.sin(a) * (rad * 0.7);
        g.fillStyle = si === 0 ? '#38bdf8' : si === 1 ? '#e879f9' : '#ffe066';
        g.fillRect(sx - 4, sy - 7, 8, 14);
      }
    }
    g.restore();
    return;
  }

  if (rId.includes('thalassar') || rId.includes('warden')) {
    // THALASSAR — Armored Hydro-Dynamo Colossus (bulkhead armor blows off across phases!)
    g.fillStyle = '#0b141a';
    g.beginPath();
    g.ellipse(x, dy - 18, rad + 3, rad * 0.9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hitFlash ? '#ffffff' : ph >= 2 ? '#1e4e63' : '#324854';
    g.beginPath();
    g.ellipse(x, dy - 18, rad + 1, rad * 0.78, 0, 0, Math.PI * 2);
    g.fill();
    // Glowing exposed hydro-dynamo core intensifies in P2/P3
    g.fillStyle = ph >= 2 ? '#7fe0ff' : '#38bdf8';
    g.beginPath();
    g.arc(x, dy - 18, ph >= 2 ? 9 : 5.5, 0, Math.PI * 2);
    g.fill();
    // Massive pauldrons & helm crown
    g.fillStyle = '#7c8f9c';
    g.fillRect(x - rad - 2, dy - 28, 9, 12);
    g.fillRect(x + rad - 7, dy - 28, 9, 12);
    g.fillStyle = '#cbd5e1';
    g.beginPath();
    g.arc(x, dy - 31, 8, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return;
  }

  // Twin Refractions: Vespera (Silver-Cyan Crescent Mirror) & Nyx (Violet-Magenta Obsidian Eclipse)
  if (b.twinRole === 'vespera' || b.twinRole === 'nyx' || rId.includes('twins')) {
    const isNyx = b.twinRole === 'nyx';
    const auraCol = isNyx ? '#e879f9' : '#a5f3fc';
    const coreCol = isNyx ? '#a855f7' : '#38bdf8';
    const metalCol = isNyx ? '#2e1065' : '#cbd5e1';
    const bob = Math.sin(t * 3.4 + (isNyx ? 2.1 : 0)) * 3.2;
    const cy = dy - 18 + bob;

    // Halo / Eclipse behind shoulders
    g.strokeStyle = auraCol;
    g.lineWidth = 2.2;
    g.beginPath();
    g.arc(x, cy - 8, rad * 0.92, isNyx ? 0.2 : Math.PI * 0.85, isNyx ? Math.PI * 2 - 0.2 : Math.PI * 2.15);
    g.stroke();

    // Flowing robe + armored corset
    g.fillStyle = '#090714';
    g.beginPath();
    g.moveTo(x, cy - 18);
    g.lineTo(x + rad * 0.95, dy - 2);
    g.lineTo(x - rad * 0.95, dy - 2);
    g.closePath();
    g.fill();
    g.fillStyle = isNyx ? '#4c1d95' : '#164e63';
    g.beginPath();
    g.moveTo(x, cy - 16);
    g.lineTo(x + rad * 0.78, dy - 4);
    g.lineTo(x - rad * 0.78, dy - 4);
    g.closePath();
    g.fill();

    // Mirror Shield Shimmer if active
    if (b.raidMirrorShield) {
      g.strokeStyle = auraCol;
      g.globalAlpha = 0.55;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x, cy, rad + 6, rad * 0.95, 0, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 1;
    }

    // Distinct Twin Weapons: Vespera's Crescent Mirror Blade vs Nyx's Twin Orbiting Eclipse Orbs
    if (!isNyx) {
      g.fillStyle = '#e0f2fe';
      g.strokeStyle = '#38bdf8';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x + rad * 0.55, cy - 22);
      g.quadraticCurveTo(x + rad * 1.45, cy - 6, x + rad * 0.7, cy + 12);
      g.quadraticCurveTo(x + rad * 0.98, cy - 6, x + rad * 0.55, cy - 22);
      g.fill();
      g.stroke();
    } else {
      for (let oi = 0; oi < 2; oi++) {
        const oa = t * 2.6 + oi * Math.PI;
        const ox = x + Math.cos(oa) * (rad + 7);
        const oy = cy - 4 + Math.sin(oa) * 8;
        g.fillStyle = '#f0abfc';
        g.beginPath();
        g.arc(ox, oy, 4.5, 0, Math.PI * 2);
        g.fill();
      }
    }

    // Crowned Head (Vespera lunar circlet vs Nyx twin eclipse horns)
    g.fillStyle = metalCol;
    g.beginPath();
    g.arc(x, cy - 16, 7.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = isNyx ? '#c084fc' : '#e0f2fe';
    if (isNyx) {
      g.beginPath();
      g.moveTo(x - 6, cy - 20);
      g.lineTo(x - 10, cy - 31);
      g.lineTo(x - 2, cy - 22);
      g.moveTo(x + 6, cy - 20);
      g.lineTo(x + 10, cy - 31);
      g.lineTo(x + 2, cy - 22);
      g.fill();
    } else {
      g.beginPath();
      g.arc(x, cy - 25, 5, Math.PI * 0.9, Math.PI * 2.1);
      g.stroke();
    }
    g.fillStyle = coreCol;
    g.fillRect(x - 3.5, cy - 17, 2.5, 2.5);
    g.fillRect(x + 1, cy - 17, 2.5, 2.5);
    g.restore();
    return;
  }

  // Pinnacle Boss Sculptures
  if (rId === 'pinnacle_vaelor') {
    // VAELOR, THE WAXEN FURNACE — Molten brass censer colossus + tallow drips + blazing crown
    const flick = Math.sin(t * 9) * 2.5;
    g.fillStyle = '#291509';
    g.beginPath();
    g.ellipse(x, dy - 16, rad + 4, rad * 0.92, 0, 0, Math.PI * 2);
    g.fill();
    // Brass furnace ribs & glowing ember grate
    g.fillStyle = '#92400e';
    g.beginPath();
    g.ellipse(x, dy - 17, rad + 1, rad * 0.82, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ff6b1a';
    g.fillRect(x - 8, dy - 22, 16, 10);
    g.fillStyle = '#fef08a';
    g.fillRect(x - 5, dy - 20, 10, 5);
    // Heavy brass shoulder censer stacks
    g.fillStyle = '#d4a84f';
    g.fillRect(x - rad - 3, dy - 30, 8, 14);
    g.fillRect(x + rad - 5, dy - 30, 8, 14);
    // Blazing wax crown flame
    g.fillStyle = '#ff9a47';
    g.beginPath();
    g.moveTo(x - 8, dy - 28);
    g.lineTo(x, dy - 44 - flick);
    g.lineTo(x + 8, dy - 28);
    g.closePath();
    g.fill();
    g.fillStyle = '#fef08a';
    g.beginPath();
    g.arc(x, dy - 31, 6, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return;
  }

  if (rId === 'pinnacle_nyxara') {
    // NYXARA, ECLIPSE MATRIARCH — Obsidian raven wings + floating blood-moon sigil
    const flap = Math.sin(t * 5.2) * 5;
    g.fillStyle = '#090714';
    g.strokeStyle = '#c084fc';
    g.lineWidth = 1.8;
    // Left & Right sweeping feathered wings
    g.beginPath();
    g.moveTo(x - 6, dy - 20);
    g.lineTo(x - rad * 1.65, dy - 32 + flap);
    g.lineTo(x - rad * 1.2, dy - 8);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(x + 6, dy - 20);
    g.lineTo(x + rad * 1.65, dy - 32 + flap);
    g.lineTo(x + rad * 1.2, dy - 8);
    g.closePath();
    g.fill();
    g.stroke();
    // Slender eclipse gown & hooded horned crown
    g.fillStyle = '#4c1d95';
    g.beginPath();
    g.ellipse(x, dy - 16, rad * 0.72, rad * 0.85, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#0f172a';
    g.beginPath();
    g.arc(x, dy - 28, 7.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f472b6';
    g.fillRect(x - 4, dy - 29, 2.5, 2.5);
    g.fillRect(x + 1.5, dy - 29, 2.5, 2.5);
    g.restore();
    return;
  }

  if (rId === 'pinnacle_malakor') {
    // MALAKOR, ABYSSAL SINGULARITY — Floating black-hole sphere with 3 tilting violet grav-rings
    const cy = dy - 22 + Math.sin(t * 2.8) * 3;
    for (let ri = 0; ri < 3; ri++) {
      g.strokeStyle = ri === 0 ? '#e056fd' : ri === 1 ? '#38bdf8' : '#a855f7';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(x, cy, rad + 6 - ri * 3, (rad + 6 - ri * 3) * 0.42, t * (ri % 2 === 0 ? 1.1 : -1.3) + ri, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = '#05030a';
    g.beginPath();
    g.arc(x, cy, rad * 0.62, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#f0abfc';
    g.lineWidth = 2.2;
    g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(x, cy, 4.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return;
  }

  if (rId === 'pinnacle_aurelius') {
    // AURELIUS, SOLAR SERAPH — Golden plated seraph + 4 radiant sun-blade wings + halo prism
    const cy = dy - 20 + Math.sin(t * 3.5) * 2.5;
    g.fillStyle = '#fef08a';
    g.strokeStyle = '#f59e0b';
    g.lineWidth = 1.6;
    for (let s = -1; s <= 1; s += 2) {
      g.beginPath();
      g.moveTo(x + s * 6, cy - 4);
      g.lineTo(x + s * (rad * 1.55), cy - 18);
      g.lineTo(x + s * (rad * 1.15), cy + 4);
      g.closePath();
      g.fill();
      g.stroke();
    }
    g.fillStyle = '#b45309';
    g.beginPath();
    g.ellipse(x, cy, rad * 0.85, rad * 0.78, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fbbf24';
    g.beginPath();
    g.ellipse(x, cy - 2, rad * 0.65, rad * 0.58, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#fef9c3';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, cy - 19, 12, 4.5, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#fffbeb';
    g.beginPath();
    g.arc(x, cy - 12, 7, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return;
  }

  if (rId === 'pinnacle_vexarion') {
    // VEXARION, VOID HYDRA-CROWN MONARCH — Crystalline amethyst armor + 3 orbiting void prisms
    const cy = dy - 18;
    g.fillStyle = '#1e1b4b';
    g.beginPath();
    g.ellipse(x, cy, rad + 4, rad * 0.9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#6366f1';
    g.beginPath();
    g.moveTo(x, cy - rad);
    g.lineTo(x + rad, cy);
    g.lineTo(x, cy + rad * 0.75);
    g.lineTo(x - rad, cy);
    g.closePath();
    g.fill();
    g.strokeStyle = '#c4b5fd';
    g.lineWidth = 2;
    g.stroke();
    for (let pi = 0; pi < 3; pi++) {
      const a = t * 1.9 + (pi * Math.PI * 2) / 3;
      const px = x + Math.cos(a) * (rad + 11);
      const py = cy - 4 + Math.sin(a) * (rad * 0.58);
      g.fillStyle = '#ff5cd6';
      g.beginPath();
      g.moveTo(px, py - 7);
      g.lineTo(px + 5, py);
      g.lineTo(px, py + 7);
      g.lineTo(px - 5, py);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#e0e7ff';
    g.beginPath();
    g.arc(x, cy - 14, 7, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return;
  }

  if (rId === 'reliquary_bellringer' || rId === 'reliquary_choir') {
    const isChoir = rId === 'reliquary_choir';
    const cy = dy - 18;
    g.fillStyle = isChoir ? '#312e81' : '#451a03';
    g.beginPath();
    g.moveTo(x - rad * 0.9, cy + 12);
    g.quadraticCurveTo(x - rad * 0.7, cy - 22, x, cy - 26);
    g.quadraticCurveTo(x + rad * 0.7, cy - 22, x + rad * 0.9, cy + 12);
    g.closePath();
    g.fill();
    g.strokeStyle = isChoir ? '#a78bfa' : '#f59e0b';
    g.lineWidth = 2.2;
    g.stroke();
    g.fillStyle = isChoir ? '#e0e7ff' : '#fde047';
    g.beginPath();
    g.arc(x, cy - 4, 6.5, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return;
  }

  // General 3/4 Multi-Part Boss Sculpture (Campaign & Trial Archetypes differentiated by spr/kind)
  const spr = String(b.spr || b.bossDef?.spr || b.kind || '').toLowerCase();
  const auraR = rad + 6 + Math.sin(t * 5) * 2;
  if (ph >= 2) {
    g.strokeStyle = '#ffe066';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x, dy - 20, auraR, 0, Math.PI * 2);
    g.stroke();
  }
  // Archetype wings / heavy pauldrons / mage spires
  if (spr.includes('fly') || spr.includes('valk') || spr.includes('matron')) {
    const flap = Math.sin(t * 6) * 4;
    g.fillStyle = '#1e293b';
    g.strokeStyle = col;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x - 6, dy - 20);
    g.lineTo(x - rad * 1.45, dy - 28 + flap);
    g.lineTo(x - rad * 0.9, dy - 10);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(x + 6, dy - 20);
    g.lineTo(x + rad * 1.45, dy - 28 + flap);
    g.lineTo(x + rad * 0.9, dy - 10);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (spr.includes('brute') || spr.includes('bastion') || spr.includes('gate') || spr.includes('warden')) {
    g.fillStyle = '#334155';
    g.fillRect(x - rad - 3, dy - 27, 8, 12);
    g.fillRect(x + rad - 5, dy - 27, 8, 12);
  } else if (spr.includes('arc') || spr.includes('elder') || spr.includes('necro')) {
    g.strokeStyle = col;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, dy - 22, rad + 5, 6, Math.sin(t * 2) * 0.35, 0, Math.PI * 2);
    g.stroke();
  }

  // Base cloak & torso
  g.fillStyle = '#090c14';
  g.beginPath();
  g.ellipse(x, dy - 16, rad + 2, rad * 0.88, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = hitFlash ? '#ffffff' : col;
  g.beginPath();
  g.ellipse(x, dy - 16, rad, rad * 0.76, 0, 0, Math.PI * 2);
  g.fill();
  // Top-left sculptural highlight
  g.fillStyle = 'rgba(255,255,255,0.28)';
  g.beginPath();
  g.ellipse(x - rad * 0.3, dy - 21, rad * 0.42, rad * 0.28, -0.35, 0, Math.PI * 2);
  g.fill();
  // Crowned head & glowing eyes
  g.fillStyle = '#0f172a';
  g.beginPath();
  g.arc(x, dy - 28, 8.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#f8fafc';
  g.beginPath();
  g.arc(x, dy - 28, 7, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = ph >= 2 ? '#ffe066' : col;
  g.fillRect(x - 4, dy - 29, 2.5, 2.5);
  g.fillRect(x + 1.5, dy - 29, 2.5, 2.5);

  g.restore();
}

/**
 * Renders a crystal-clear ground-plane circular telegraph with animated fill-progress ring.
 */
export function drawIsoTelegraphCircle(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  progress = 0.5,
  label?: string
): void {
  const rx = Math.max(8, radius);
  const ry = rx * ISO_ELLIPSE_Y;
  const p = Math.max(0.05, Math.min(1, progress));
  g.save();
  g.fillStyle = color;
  g.globalAlpha = 0.14;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();

  // Inner growing fill shows exact impact timing
  g.globalAlpha = 0.28;
  g.beginPath();
  g.ellipse(x, y, rx * p, ry * p, 0, 0, Math.PI * 2);
  g.fill();

  g.strokeStyle = color;
  g.globalAlpha = 0.88;
  g.lineWidth = 1.8;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.stroke();

  if (label) {
    g.globalAlpha = 0.92;
    g.fillStyle = '#ffffff';
    g.font = 'bold 7px monospace';
    g.textAlign = 'center';
    g.fillText(label, x, y + 2);
  }
  g.restore();
}

/**
 * Renders a 3/4 isometric Rising Flood hazard as a shrinking walkable safe floor polygon / perimeter tide.
 */
export function drawIsoRisingFlood(
  g: CanvasRenderingContext2D,
  ww: number,
  wh: number,
  insetRatio: number,
  t: number
): void {
  const r = Math.max(0, Math.min(0.42, insetRatio));
  if (r <= 0.005) return;
  const ix = Math.round(ww * r);
  const iy = Math.round(wh * r);
  const safeW = Math.max(80, ww - ix * 2);
  const safeH = Math.max(70, wh - iy * 2);

  g.save();
  g.fillStyle = 'rgba(14, 116, 168, 0.44)';
  // Fill 4 encroaching perimeter water bands outside the shrinking safe floor rect
  g.fillRect(0, 0, ww, iy);
  g.fillRect(0, iy + safeH, ww, wh - (iy + safeH));
  g.fillRect(0, iy, ix, safeH);
  g.fillRect(ix + safeW, iy, ww - (ix + safeW), safeH);

  // Shimmering brine crest around the safe zone perimeter
  g.strokeStyle = '#7fe0ff';
  g.lineWidth = 2;
  g.globalAlpha = 0.72 + Math.sin(t * 5) * 0.18;
  g.strokeRect(ix + 1, iy + 1, safeW - 2, safeH - 2);
  g.restore();
}

/**
 * Clean corner 2D Arena Minimap (screen-space) showing walls, exits, player, allies, enemies, and chests.
 */
export function drawIsoMinimap(
  g: CanvasRenderingContext2D,
  screenW: number,
  ww: number,
  wh: number,
  solids: IsoSolid[],
  player: WorldPos | null,
  allies: WorldPos[],
  foes: any[],
  exits: any[],
  chests: any[],
  zoneOpts?: {
    rooms?: IsoZoneRoom[];
    corridors?: IsoZoneCorridor[];
  },
  hudChrome?: {
    panelFill?: string;
    panelEdgeHi?: string;
    panelEdgeLo?: string;
    barAccent?: string;
    motif?: string;
  }
): void {
  const hasRooms = Boolean(zoneOpts?.rooms && zoneOpts.rooms.length > 0);
  const mw = hasRooms ? 136 : 86;
  const mh = hasRooms ? 88 : 54;
  const mx = screenW - mw - 8;
  const my = 46;

  // Throttle minimap rasterization to 5–8 Hz via offscreen canvas (single drawImage per frame at 60 Hz!)
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const minIntervalMs = 1000 / Math.max(4, activeRenderPerf.budget.minimapHz || 8);
  const cacheKey = `${mw}x${mh}|${ww}x${wh}|r${hasRooms ? zoneOpts!.rooms!.length : 0}|${hudChrome?.panelFill || ''}|${hudChrome?.panelEdgeHi || ''}`;
  const offCtx = ensureOffscreenCanvas(_minimapCache, mw + 2, mh + 2);
  if (offCtx && _minimapCache.canvas) {
    const needRedraw =
      _minimapCache.lastKey !== cacheKey ||
      nowMs - _minimapCache.lastRenderMs >= minIntervalMs;
    if (needRedraw) {
      _minimapCache.lastKey = cacheKey;
      _minimapCache.lastRenderMs = nowMs;
      offCtx.clearRect(0, 0, mw + 2, mh + 2);
      renderIsoMinimapDirect(offCtx, 1, 1, mw, mh, ww, wh, solids, player, allies, foes, exits, chests, zoneOpts, hudChrome);
    }
    g.drawImage(_minimapCache.canvas, mx - 1, my - 1);
    return;
  }

  renderIsoMinimapDirect(g, mx, my, mw, mh, ww, wh, solids, player, allies, foes, exits, chests, zoneOpts, hudChrome);
}

function renderIsoMinimapDirect(
  g: CanvasRenderingContext2D,
  mx: number,
  my: number,
  mw: number,
  mh: number,
  ww: number,
  wh: number,
  solids: IsoSolid[],
  player: WorldPos | null,
  allies: WorldPos[],
  foes: any[],
  exits: any[],
  chests: any[],
  zoneOpts?: {
    rooms?: IsoZoneRoom[];
    corridors?: IsoZoneCorridor[];
  },
  hudChrome?: {
    panelFill?: string;
    panelEdgeHi?: string;
    panelEdgeLo?: string;
    barAccent?: string;
    motif?: string;
  }
): void {
  const hasRooms = Boolean(zoneOpts?.rooms && zoneOpts.rooms.length > 0);
  let viewX0 = 0;
  let viewY0 = 0;
  let viewW = Math.max(1, ww);
  let viewH = Math.max(1, wh);
  if (hasRooms && zoneOpts?.rooms && zoneOpts.rooms.length > 10 && player) {
    viewW = Math.min(Math.max(1, ww), 2400);
    viewH = Math.min(Math.max(1, wh), 1560);
    viewX0 = Math.max(0, Math.min(ww - viewW, player.x - viewW * 0.5));
    viewY0 = Math.max(0, Math.min(wh - viewH, player.y - viewH * 0.5));
  }
  const sx = (mw - 6) / Math.max(1, viewW);
  const sy = (mh - 6) / Math.max(1, viewH);
  const mapX = (wx: number) => mx + 3 + (wx - viewX0) * sx;
  const mapY = (wy: number) => my + 3 + (wy - viewY0) * sy;

  g.save();
  const cut = 3;
  const fillCol = hudChrome?.panelFill || 'rgba(11, 18, 30, 0.80)';
  const edgeHi = hudChrome?.panelEdgeHi || '#c89b4b';
  const edgeLo = hudChrome?.panelEdgeLo || '#060a12';
  const accent = hudChrome?.barAccent || '#f2c14e';
  g.beginPath();
  g.moveTo(mx + cut, my);
  g.lineTo(mx + mw - cut, my);
  g.lineTo(mx + mw, my + cut);
  g.lineTo(mx + mw, my + mh - cut);
  g.lineTo(mx + mw - cut, my + mh);
  g.lineTo(mx + cut, my + mh);
  g.lineTo(mx, my + mh - cut);
  g.lineTo(mx, my + cut);
  g.closePath();
  g.fillStyle = fillCol;
  g.fill();
  g.strokeStyle = edgeLo;
  g.lineWidth = 2;
  g.stroke();
  g.strokeStyle = edgeHi;
  g.globalAlpha = 0.82;
  g.lineWidth = 1;
  g.stroke();
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  g.strokeRect(mx + 2.5, my + 2.5, mw - 5, mh - 5);
  g.fillStyle = accent;
  g.globalAlpha = 0.72;
  g.fillRect(mx + 2, my + 2, 2, 2);
  g.fillRect(mx + mw - 4, my + 2, 2, 2);
  g.fillRect(mx + 2, my + mh - 4, 2, 2);
  g.fillRect(mx + mw - 4, my + mh - 4, 2, 2);
  g.globalAlpha = 1;

  g.beginPath();
  g.rect(mx + 3, my + 3, mw - 6, mh - 6);
  g.clip();

  _minimapDiscoveredRooms.length = 0;
  if (hasRooms && zoneOpts?.rooms) {
    const rooms = zoneOpts.rooms;
    const corridors = zoneOpts.corridors || [];
    _minimapRoomById.clear();
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      _minimapRoomById.set(r.id, r);
      if (r.discovered) _minimapDiscoveredRooms.push(r);
    }
    g.fillStyle = 'rgba(148, 163, 184, 0.44)';
    for (let i = 0; i < corridors.length; i++) {
      const c = corridors[i];
      const rA = _minimapRoomById.get(c.fromRoomId);
      const rB = _minimapRoomById.get(c.toRoomId);
      if (!rA?.discovered && !rB?.discovered) continue;
      g.fillRect(mapX(c.x), mapY(c.y), Math.max(2, c.w * sx), Math.max(2, c.h * sy));
    }
    for (let i = 0; i < _minimapDiscoveredRooms.length; i++) {
      const r = _minimapDiscoveredRooms[i];
      const inRoom =
        player &&
        player.x >= r.x &&
        player.x <= r.x + r.w &&
        player.y >= r.y &&
        player.y <= r.y + r.h;
      g.fillStyle =
        r.role === 'exit'
          ? 'rgba(56, 189, 248, 0.30)'
          : r.role === 'treasure'
            ? 'rgba(250, 204, 21, 0.25)'
            : r.role === 'elite'
              ? 'rgba(248, 113, 113, 0.25)'
              : r.outdoor
                ? 'rgba(52, 211, 153, 0.18)'
                : 'rgba(100, 116, 139, 0.30)';
      g.fillRect(mapX(r.x), mapY(r.y), Math.max(4, r.w * sx), Math.max(4, r.h * sy));
      g.strokeStyle = inRoom ? '#ffffff' : 'rgba(203, 213, 225, 0.55)';
      g.lineWidth = inRoom ? 1.2 : 0.7;
      g.strokeRect(mapX(r.x), mapY(r.y), Math.max(4, r.w * sx), Math.max(4, r.h * sy));
    }
  } else {
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      g.fillStyle = s.kind === 'water' || s.kind === 'chasm' || s.kind === 'basin' ? '#1d4f6e' : '#475569';
      g.fillRect(mapX(s.x), mapY(s.y), Math.max(1.5, s.w * sx), Math.max(1.5, s.h * sy));
    }
  }

  for (let i = 0; i < exits.length; i++) {
    const ex = exits[i];
    if (hasRooms && zoneOpts?.rooms && zoneOpts.rooms.length > 1 && !ex.discovered) continue;
    g.fillStyle = ex.color || '#7fe0ff';
    g.fillRect(mapX(ex.x) - 2, mapY(ex.y) - 2, 4.5, 4.5);
  }
  for (let i = 0; i < chests.length; i++) {
    const ch = chests[i];
    if (ch.opened) continue;
    if (hasRooms && zoneOpts?.rooms && zoneOpts.rooms.length > 1 && !ch.discovered) continue;
    g.fillStyle = '#ffe066';
    g.fillRect(mapX(ch.x) - 1.5, mapY(ch.y) - 1.5, 3, 3);
  }
  const discLen = _minimapDiscoveredRooms.length;
  for (let i = 0; i < foes.length; i++) {
    const f = foes[i];
    if (f.dead) continue;
    if (hasRooms && zoneOpts?.rooms && zoneOpts.rooms.length > 1) {
      let visible = false;
      if (player) {
        const dxp = f.x - player.x;
        const dyp = f.y - player.y;
        if (dxp * dxp + dyp * dyp <= 280 * 280) visible = true;
      }
      if (!visible) {
        for (let rIdx = 0; rIdx < discLen; rIdx++) {
          const r = _minimapDiscoveredRooms[rIdx];
          if (f.x >= r.x - 16 && f.x <= r.x + r.w + 16 && f.y >= r.y - 16 && f.y <= r.y + r.h + 16) {
            visible = true;
            break;
          }
        }
      }
      if (!visible) continue;
    }
    g.fillStyle = f.type === 'boss' ? '#ff4d6d' : f.rarity >= 2 ? '#fbbf24' : '#f87171';
    const sz = f.type === 'boss' ? 4 : 2;
    g.fillRect(mapX(f.x) - sz / 2, mapY(f.y) - sz / 2, sz, sz);
  }
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    g.fillStyle = '#38bdf8';
    g.fillRect(mapX(a.x) - 2, mapY(a.y) - 2, 4, 4);
  }
  if (player) {
    g.fillStyle = '#54d17a';
    g.fillRect(mapX(player.x) - 2, mapY(player.y) - 2, 4.5, 4.5);
  }
  g.restore();
}
