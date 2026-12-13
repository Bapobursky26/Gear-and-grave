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

export interface IsoDrawable {
  sortY: number;
  draw: (g: CanvasRenderingContext2D) => void;
}

/** Draws a grounded elliptical shadow beneath any entity or prop. */
export function drawIsoShadow(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  z = 0,
  alpha = 0.48
): void {
  const scale = Math.max(0.45, 1 - z * 0.008);
  const rX = Math.max(3, rx * scale);
  const rY = Math.max(2, rX * ISO_ELLIPSE_Y);
  g.save();
  g.fillStyle = `rgba(4, 8, 16, ${(alpha * scale).toFixed(3)})`;
  g.beginPath();
  g.ellipse(Math.round(x + 2), Math.round(y + 1), rX, rY, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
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
  }
): void {
  // Deep void backdrop outside arena bounds
  g.fillStyle = pal.voidBg;
  g.fillRect(camX - 48, camY - 48, viewW + 96, viewH + 96);

  // MULTI-ROOM PROCEDURAL ZONE RENDERING (PoE / Diablo interconnected rooms + outdoor sky strips!)
  const rooms = zoneOpts?.rooms;
  const corridors = zoneOpts?.corridors;
  if (Array.isArray(rooms) && rooms.length > 0) {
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
    } else if (theme.borderKind === 'trees' || theme.borderKind === 'bog_mist') {
      g.fillStyle = theme.borderKind === 'trees' ? '#0b1711' : '#0b1409';
      g.fillRect(camX - 32, camY - 32, viewW + 64, viewH + 64);
    }
    g.restore();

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
      g.fillStyle = pal.wallSide;
      g.fillRect(rx, ry + rh, rw, 10);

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

      // Role floor border highlight (Treasure gold trim, Elite crimson trim, Exit cyan plaza trim)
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
      g.strokeStyle = roleCol;
      g.globalAlpha = role === 'combat' || role === 'entrance' ? 0.18 : 0.34;
      g.lineWidth = 2;
      g.strokeRect(rx + 2, ry + 2, rw - 4, rh - 4);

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
    } else if (d.kind === 'carpet' || d.kind === 'rug') {
      g.globalAlpha = d.alpha ?? 0.42;
      g.fillStyle = d.color || pal.floorTrim;
      g.fillRect(d.x, d.y, d.w, d.h);
      g.globalAlpha = 0.55;
      g.strokeStyle = pal.accent;
      g.lineWidth = 1;
      g.strokeRect(d.x + 3.5, d.y + 3.5, d.w - 7, d.h - 7);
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
  if (!Array.isArray(rooms) || rooms.length === 0) {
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

/**
 * Renders an extruded 3/4 isometric wall, pillar, market stall, fence, or water basin.
 * Automatically fades to alpha = 0.36 when a focus point (player/ally/telegraph) is behind it!
 */
export function drawIsoSolid(
  g: CanvasRenderingContext2D,
  s: IsoSolid,
  pal: IsoBiomePalette,
  t: number,
  occludePoints: WorldPos[]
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
  // Ground cast shadow to bottom-right (top-left key light)
  g.fillStyle = pal.shadowTint;
  g.beginPath();
  g.moveTo(s.x + 4, s.y + s.h);
  g.lineTo(s.x + s.w + Math.min(18, wh * 0.45), s.y + s.h + Math.min(10, wh * 0.25));
  g.lineTo(s.x + s.w + Math.min(18, wh * 0.45), s.y + Math.min(10, wh * 0.25));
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
  const frontCol = s.material === 'metal' ? '#3b4959' : pal.wallFront;
  const topCol = s.material === 'metal' ? '#66788e' : pal.wallTop;
  const hiCol = s.material === 'metal' ? '#b0c6de' : pal.wallHighlight;

  // Front vertical masonry face
  g.fillStyle = frontCol;
  g.fillRect(s.x, frontTop, s.w, wh);
  // Subtle masonry brick courses on front face
  g.fillStyle = 'rgba(0,0,0,0.28)';
  for (let by = frontTop + 8; by < s.y + s.h - 2; by += 8) {
    g.fillRect(s.x + 1, by, s.w - 2, 1);
  }
  for (let bx = s.x + 16; bx < s.x + s.w - 4; bx += 18) {
    g.fillRect(bx, frontTop + 1, 1, wh - 2);
  }
  // Deep ambient occlusion strip where wall meets floor
  g.fillStyle = 'rgba(2, 5, 12, 0.54)';
  g.fillRect(s.x, s.y + s.h - 5, s.w, 5);
  // Crisp outer silhouette rim
  g.strokeStyle = 'rgba(6, 10, 18, 0.72)';
  g.lineWidth = 1;
  g.strokeRect(s.x + 0.5, frontTop + 0.5, s.w - 1, wh - 1);

  // Top horizontal cap plane
  g.fillStyle = topCol;
  g.fillRect(s.x, topY, s.w, s.h);
  // Strong top-left key light capstone bevel edge
  g.fillStyle = hiCol;
  g.fillRect(s.x, topY, s.w, 2.5);
  g.fillRect(s.x, topY, 2.5, s.h);
  // Bottom-right rim darkening
  g.fillStyle = pal.wallSide;
  g.fillRect(s.x, topY + s.h - 2, s.w, 2);
  g.fillRect(s.x + s.w - 2, topY, 2, s.h);

  // Pillar capital accent rune/trim
  if (s.kind === 'pillar') {
    g.strokeStyle = pal.accent;
    g.globalAlpha = faded ? 0.25 : 0.42;
    g.lineWidth = 1;
    g.strokeRect(s.x + 4.5, topY + 4.5, Math.max(2, s.w - 9), Math.max(2, s.h - 9));
  }

  g.restore();
}

/** Renders 3/4 top-down environmental props (fountains, anvils, braziers, lanterns, crates, boats, echo bells, crystals). */
export function drawIsoProp(g: CanvasRenderingContext2D, p: IsoProp, pal: IsoBiomePalette, t: number): void {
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
    // Warm flickering flame + floor light pool
    const fl = Math.sin(t * 9 + x) * 1.4;
    const grd = g.createRadialGradient(x, y - 14, 1, x, y - 10, 26);
    grd.addColorStop(0, col + '66');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(x, y - 6, 26, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y - 15 + fl * 0.4, 3.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fff9db';
    g.beginPath();
    g.arc(x, y - 15.5, 1.8, 0, Math.PI * 2);
    g.fill();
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
  style: 'plate' | 'scale' | 'saintplate' | 'silk' | 'leather' | 'shadowcoat';
  helmKind: 'greathelm' | 'sallet' | 'hood' | 'circlet' | 'crown' | 'mask';
  setCrest?: string;
} {
  const b = String(item?.base || '').toLowerCase();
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
  let style: 'plate' | 'scale' | 'saintplate' | 'silk' | 'leather' | 'shadowcoat' = 'leather';
  let helmKind: 'greathelm' | 'sallet' | 'hood' | 'circlet' | 'crown' | 'mask' = 'greathelm';

  if (b.includes('hy_ar_es') || b.includes('saint') || b.includes('crown')) {
    main = '#dbe4f0';
    trim = rar >= 3 ? rarTrim : '#fbbf24';
    accent = '#fde047';
    style = 'saintplate';
    helmKind = 'crown';
  } else if (b.includes('hy_ev_es') || b.includes('shadow') || b.includes('mirage') || b.includes('mask')) {
    main = '#173647';
    trim = rar >= 3 ? rarTrim : '#5eead4';
    accent = '#99f6e4';
    style = 'shadowcoat';
    helmKind = 'mask';
  } else if (b.includes('hy_ar_ev') || b.includes('scale') || b.includes('sallet') || b.includes('brigandine')) {
    main = '#7f2d2d';
    trim = rar >= 3 ? rarTrim : '#e2e8f0';
    accent = '#f87171';
    style = 'scale';
    helmKind = 'sallet';
  } else if (b.startsWith('es_') || b.includes('vestment') || b.includes('circlet')) {
    main = '#4c2d85';
    trim = rar >= 3 ? rarTrim : '#c084fc';
    accent = '#e9d5ff';
    style = 'silk';
    helmKind = 'circlet';
  } else if (b.startsWith('ev_') || b.includes('garb') || b.includes('hood')) {
    main = '#285235';
    trim = rar >= 3 ? rarTrim : '#a3e635';
    accent = '#d9f99d';
    style = 'leather';
    helmKind = 'hood';
  } else if (b) {
    // Pure armor/helm base: vary metal finish subtly by rarity tier (iron -> steel -> cobalt -> gilded -> mythic)
    main = rar >= 5 ? '#312e81' : rar === 4 ? '#475569' : rar === 3 ? '#5b6b82' : rar === 2 ? '#52657a' : '#64748b';
    trim = rarTrim;
    accent = rar >= 3 ? '#fde047' : '#cbd5e1';
    style = 'plate';
    helmKind = 'greathelm';
  }

  if (setTint) {
    main = setTint.main;
    trim = setTint.trim;
    accent = setTint.crest;
  }

  return { main, trim, accent, style, helmKind, setCrest: setTint?.crest || (rar >= 4 ? rarTrim : undefined) };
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

  // Mandatory elliptical ground shadow
  drawIsoShadow(g, x, y, 10.5, z, spectral ? 0.24 : 0.56);

  g.save();
  if (spectral) g.globalAlpha = 0.74;
  if (p.inv > 0.06 && !rolling) {
    // Readable post-hit / parry invuln ward ring instead of harsh disappearance flicker
    g.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(x, y + 1, 12.5, 7.6, 0, 0, Math.PI * 2);
    g.stroke();
    if (Math.floor(t * 18) % 2 === 0) g.globalAlpha *= 0.82;
  }

  // Subtle party ring on floor for co-op clarity
  if (opts?.isRemote || opts?.partyColor) {
    g.strokeStyle = opts?.partyColor || '#7fe0ff';
    g.lineWidth = 1.2;
    g.globalAlpha = 0.58;
    g.beginPath();
    g.ellipse(x, y + 1, 11.5, 6.8, 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = spectral ? 0.74 : 1;
  }

  // Unmistakable Dodge I-Frame Cue: luminous cyan invulnerability ring + twin directional ghost afterimages
  if (rolling) {
    const mvSpd = Math.hypot(p.vx || 0, p.vy || 0);
    const rx = mvSpd > 10 ? (p.vx || 0) / mvSpd : ax;
    const ry = mvSpd > 10 ? (p.vy || 0) / mvSpd : ay;
    // Far ghost afterimage
    g.fillStyle = spectral ? 'rgba(155,242,234,0.22)' : 'rgba(125,211,252,0.22)';
    g.beginPath();
    g.ellipse(x - rx * 16, drawY - 9 - ry * 10, 7.5, 9, 0, 0, Math.PI * 2);
    g.fill();
    // Near ghost afterimage
    g.fillStyle = spectral ? 'rgba(155,242,234,0.38)' : 'rgba(186,230,253,0.42)';
    g.beginPath();
    g.ellipse(x - rx * 8, drawY - 9 - ry * 5, 8.5, 10, 0, 0, Math.PI * 2);
    g.fill();
    // Crisp glowing i-frame floor ring
    g.strokeStyle = '#e0f2fe';
    g.lineWidth = 2.0;
    g.beginPath();
    g.ellipse(x, y + 1, 13.5, 8.2, 0, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(x, y + 1, 15.8, 9.6, 0, 0, Math.PI * 2);
    g.stroke();
  }

  const gear = opts?.gear || {};
  const eqArmor = gear.armor || null;
  const eqHelm = gear.helm || null;
  const eqGloves = gear.gloves || null;
  const eqGreaves = gear.greaves || null;
  const eqBoots = gear.boots || null;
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
              : '#4a3d5e');
  const chestPal = eqArmor
    ? resolveArmorPalette(eqArmor, classFallback)
    : { main: classFallback, trim: '#64748b', accent: '#94a3b8', style: 'leather' as const, helmKind: 'hood' as const };
  const helmPal = eqHelm ? resolveArmorPalette(eqHelm, '#94a3b8') : null;
  const glovePal = eqGloves ? resolveArmorPalette(eqGloves, chestPal.trim) : null;
  const greavePal = eqGreaves ? resolveArmorPalette(eqGreaves, '#334155') : null;
  const bootPal = eqBoots ? resolveArmorPalette(eqBoots, '#1f2937') : null;

  const cloakCol =
    opts?.cloakColor ||
    (spectral
      ? '#5eead4'
      : chestPal.setCrest
        ? chestPal.setCrest
        : eqArmor?.rar >= 3
          ? chestPal.trim
          : cls === 'melee'
            ? '#991b1b'
            : cls === 'ranger'
              ? '#1e3f26'
              : cls === 'mage'
                ? '#6d28d9'
                : cls === 'summoner'
                  ? '#581c87'
                  : cls === 'thief'
                    ? '#1f2937'
                    : '#92400e');
  const skinCol = spectral ? '#b5fff8' : opts?.skinColor || '#e8c4a0';
  const hairCol = spectral ? '#7fe0ff' : opts?.hairColor || '#473022';
  const wepBase = String(opts?.weaponBase || eqMain?.base || '').toLowerCase();
  const isBow = wepBase.includes('bow') || wepBase.includes('crossbow');
  const wepRar = Number(eqMain?.rar || 0);
  const wepCol = opts?.isYamato
    ? '#7dd3fc'
    : opts?.weaponColor ||
      (wepRar >= 5 ? '#ff5cd6' : wepRar === 4 ? '#fbbf24' : wepRar === 3 ? '#fde047' : wepRar === 2 ? '#93c5fd' : '#e2e8f0');

  // 3-POSE ATTACK TIMING (Windup -> Active Strike / Release -> Recovery)
  const swingDur = Math.max(0.11, Number(p.comboSwingDur || 0.22));
  const swingProg = swinging ? Math.max(0, Math.min(1, 1 - (p.swing || 0) / swingDur)) : 0;
  const bowDrawT = Number(p.bowDrawT || 0);
  const bowDrawMax = Math.max(0.14, Number(p.bowDrawMax || 0.22));
  const bowProg = bowDrawT > 0 ? Math.max(0, Math.min(1, 1 - bowDrawT / bowDrawMax)) : isBow && swinging ? swingProg : 0;
  const bowActive = isBow && (bowDrawT > 0 || swinging);

  // Subtle torso lunge tied to the 3 attack poses!
  let lungeDist = 0;
  if (swinging && !isBow) {
    if (swingProg < 0.26) lungeDist = -2.2 * (swingProg / 0.26); // Windup cock-back
    else if (swingProg < 0.65) lungeDist = 5.0 * Math.sin(((swingProg - 0.26) / 0.39) * Math.PI * 0.85); // Forward strike step
    else lungeDist = 2.4 * (1 - (swingProg - 0.65) / 0.35); // Recovery settle
  } else if (bowActive) {
    if (bowProg < 0.5) lungeDist = -1.8 * (bowProg / 0.5); // Brace draw
    else if (bowProg < 0.78) lungeDist = -3.0 * (1 - (bowProg - 0.5) / 0.28); // Recoil snap
  }
  const bx = x + ax * lungeDist;
  const by = drawY + ay * lungeDist * 0.62;
  const bob = Math.abs(stride) * 1.5;

  const drawWeapon = () => {
    const dirSign = (p.comboCurStep || 0) % 2 === 0 ? 1 : -1;

    if (isBow) {
      // 3-POSE BOW ANIMATION: (1) Flexed Draw + Pulled String & Nocked Arrow -> (2) Release Snap -> (3) Recover
      const isCrossbow = wepBase.includes('crossbow');
      const bowHandX = bx + ax * 8.5;
      const bowHandY = by - 9.5 - bob + ay * 5.2;
      const drawAmount = bowActive
        ? bowProg < 0.52
          ? bowProg / 0.52 // Pose 1: smooth deep draw
          : bowProg < 0.72
            ? Math.max(0, 1 - (bowProg - 0.52) / 0.14) // Pose 2: crisp release snap!
            : 0
        : 0;
      const snapFlash = bowActive && bowProg >= 0.52 && bowProg < 0.74;
      const bowRadius = isCrossbow ? 6.5 : 8.5 + drawAmount * 1.4;
      const arcSpan = isCrossbow ? 0.95 : 1.05 + drawAmount * 0.24;

      // Front bow grip gauntlet
      g.fillStyle = '#0c101a';
      g.beginPath();
      g.arc(bowHandX, bowHandY, 2.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = spectral ? '#9bf2ea' : glovePal ? glovePal.main : skinCol;
      g.beginPath();
      g.arc(bowHandX, bowHandY, 1.9, 0, Math.PI * 2);
      g.fill();

      // Bow limb tips (for taut string attachment)
      const tip1X = bowHandX + Math.cos(aim - arcSpan) * bowRadius;
      const tip1Y = bowHandY + Math.sin(aim - arcSpan) * bowRadius * 0.82;
      const tip2X = bowHandX + Math.cos(aim + arcSpan) * bowRadius;
      const tip2Y = bowHandY + Math.sin(aim + arcSpan) * bowRadius * 0.82;
      const pullBack = drawAmount * 7.5;
      const nockX = bowHandX - ax * (2.5 + pullBack);
      const nockY = bowHandY - ay * (2.0 + pullBack * 0.78);

      // String (drawn back in V on Pose 1, vibrating gold flash on Pose 2!)
      g.strokeStyle = snapFlash ? '#ffe066' : '#e2e8f0';
      g.lineWidth = snapFlash ? 1.8 : 1.1;
      g.beginPath();
      g.moveTo(tip1X, tip1Y);
      g.lineTo(nockX, nockY);
      g.lineTo(tip2X, tip2Y);
      g.stroke();

      // Curved bow limbs (outer dark stroke + rarity/wood inner)
      g.strokeStyle = '#090d16';
      g.lineWidth = 3.4;
      g.beginPath();
      g.arc(bowHandX, bowHandY, bowRadius, aim - arcSpan, aim + arcSpan);
      g.stroke();
      g.strokeStyle = wepCol;
      g.lineWidth = 1.9;
      g.beginPath();
      g.arc(bowHandX, bowHandY, bowRadius, aim - arcSpan, aim + arcSpan);
      g.stroke();

      // Nocked glowing arrow visible during Pose 1 draw!
      if (drawAmount > 0.15) {
        const arrTipX = bowHandX + ax * (9 - pullBack * 0.25);
        const arrTipY = bowHandY + ay * (7 - pullBack * 0.18);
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
      // Crisp snap spark ring on release!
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

    // 3-POSE MELEE ANIMATION: (1) Windup Cock-Back -> (2) Fast Aim-Anchored Cleave Arc -> (3) Follow-Through Recovery
    let swingAngleOff = dirSign * 0.24; // Ready idle offset
    let showTrail = false;
    if (swinging) {
      if (swingProg < 0.26) {
        // Pose 1: Windup cock-back
        const u = swingProg / 0.26;
        swingAngleOff = dirSign * (0.24 - 1.52 * u);
      } else if (swingProg < 0.66) {
        // Pose 2: Whip strike through aim center!
        const u = (swingProg - 0.26) / 0.4;
        const ease = 1 - Math.pow(1 - u, 2.2);
        swingAngleOff = dirSign * (-1.28 + 2.46 * ease);
        showTrail = true;
      } else {
        // Pose 3: Recovery settle
        const u = (swingProg - 0.66) / 0.34;
        swingAngleOff = dirSign * (1.18 - 0.94 * u);
      }
    }

    const wa = aim + swingAngleOff;
    const handReach = swinging && swingProg >= 0.26 && swingProg < 0.68 ? 9.5 : 7.5;
    const hx = bx + Math.cos(wa) * handReach;
    const hy = by - 9.5 - bob + Math.sin(wa) * (handReach * 0.68);

    // Equipped gauntlet/glove gripping weapon hand
    g.fillStyle = '#0c101a';
    g.beginPath();
    g.arc(hx, hy, 2.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = spectral ? '#9bf2ea' : glovePal ? glovePal.main : skinCol;
    g.beginPath();
    g.arc(hx, hy, 2.0, 0, Math.PI * 2);
    g.fill();

    const isHeavy = wepBase.includes('great') || wepBase.includes('hammer') || wepBase.includes('axe') || wepBase.includes('halberd');
    const isStaff = wepBase.includes('staff') || wepBase.includes('wand') || wepBase.includes('sceptre');
    const isDagger = wepBase.includes('dagger') || wepBase.includes('claw');
    const len = opts?.isYamato ? 19 : isHeavy ? 18 : isStaff ? 15 : isDagger ? 10.5 : 14;
    const tx = hx + Math.cos(wa) * len;
    const ty = hy + Math.sin(wa) * len * 0.78;

    // Aim-anchored blade smear trail during Pose 2 active swing!
    if (showTrail) {
      g.save();
      g.strokeStyle = opts?.isYamato ? '#7dd3fc' : wepCol;
      g.globalAlpha = 0.48;
      g.lineWidth = isHeavy ? 6.5 : 4.5;
      const startA = aim - dirSign * 1.15;
      g.beginPath();
      g.ellipse(
        bx,
        by - 9.5 - bob,
        handReach + len * 0.78,
        (handReach + len * 0.78) * 0.74,
        0,
        Math.min(startA, wa),
        Math.max(startA, wa)
      );
      g.stroke();
      g.restore();
    }

    g.strokeStyle = '#090d16';
    g.lineWidth = isHeavy ? 5.2 : 4;
    g.beginPath();
    g.moveTo(hx, hy);
    g.lineTo(tx, ty);
    g.stroke();
    g.strokeStyle = wepCol;
    g.lineWidth = opts?.isYamato ? 2.5 : isHeavy ? 3.2 : 2.1;
    g.beginPath();
    g.moveTo(hx, hy);
    g.lineTo(tx, ty);
    g.stroke();

    // Windup glint on tip during Pose 1 so attack cadence feels crisp!
    if (swinging && swingProg < 0.28) {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(tx, ty, 2.4, 0, Math.PI * 2);
      g.fill();
    }

    // Bespoke tip accents: Staff glowing crystal, Hammer/Axe head, Yamato blue edge glint
    if (isStaff) {
      g.fillStyle = '#c084fc';
      g.beginPath();
      g.arc(tx, ty, 3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(tx - 1, ty - 1, 2, 2);
    } else if (wepBase.includes('hammer') || wepBase.includes('axe')) {
      const px = -Math.sin(wa) * 4.8;
      const py = Math.cos(wa) * 3.6;
      g.strokeStyle = wepCol;
      g.lineWidth = 3.6;
      g.beginPath();
      g.moveTo(tx - px, ty - py);
      g.lineTo(tx + px, ty + py);
      g.stroke();
    } else if (opts?.isYamato) {
      g.strokeStyle = '#e0f2fe';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(hx + Math.cos(wa) * 4, hy + Math.sin(wa) * 3);
      g.lineTo(tx, ty);
      g.stroke();
    }
  };

  const drawOffhand = () => {
    if (!eqOff) return;
    const ob = String(eqOff.base || '').toLowerCase();
    const oPal = resolveArmorPalette(eqOff, '#94a3b8');
    const ox = bx - ax * 2 - ay * 6.5;
    const oy = by - 9.5 - bob + ax * 4.5;
    if (ob.includes('shield') || ob.includes('buckler')) {
      const isBuckler = ob.includes('buckler');
      g.fillStyle = '#0c101a';
      g.beginPath();
      g.ellipse(ox, oy, isBuckler ? 4.8 : 5.8, isBuckler ? 4.8 : 7.0, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = oPal.main;
      g.beginPath();
      g.ellipse(ox, oy, isBuckler ? 3.8 : 4.6, isBuckler ? 3.8 : 5.8, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = oPal.trim;
      g.lineWidth = 1.2;
      g.stroke();
      g.fillStyle = '#fef08a';
      g.fillRect(ox - 1, oy - 1, 2, 2);
    } else if (ob.includes('focus') || ob.startsWith('ball_')) {
      const fl = Math.sin(t * 6) * 1.4;
      g.fillStyle = ob.startsWith('ball_') ? '#38bdf8' : '#a855f7';
      g.beginPath();
      g.arc(ox, oy - 2 + fl, 3.4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(ox - 1, oy - 3 + fl, 1.5, 1.5);
    }
  };

  if (facingNorth) {
    drawWeapon();
    drawOffhand();
  }

  // Signature Build / Set / Unique Visual Presence (readable from across the room!)
  if (!spectral) {
    const activeSetId = String(eqArmor?.setId || eqHelm?.setId || eqMain?.setId || '').toLowerCase();
    const isUniqueMain = Boolean(eqMain && (eqMain.rar >= 4 || eqMain.uniqueId));
    if (opts?.isYamato) {
      // Iconic Yamato drifting sapphire iaido sparks
      for (let yi = 0; yi < 3; yi++) {
        const ya = t * 3.4 + yi * ((Math.PI * 2) / 3);
        const yx = bx + Math.cos(ya) * 12;
        const yy = by - 9 + Math.sin(ya) * 6;
        g.fillStyle = yi === 0 ? '#e0f2fe' : '#38bdf8';
        g.fillRect(yx - 1, yy - 1, 2.2, 2.2);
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
        g.arc(bx + Math.cos(va) * 11, by - 11 + Math.sin(va) * 5, 1.8, 0, Math.PI * 2);
        g.fill();
      }
    } else if (activeSetId.includes('warden') || activeSetId.includes('oath') || activeSetId.includes('saint')) {
      g.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(bx, by - 23 - bob, 6.2, 2.2, 0, 0, Math.PI * 2);
      g.stroke();
    } else if (isUniqueMain) {
      // Subtle rarity prestige floor shimmer for Chase Uniques
      g.strokeStyle = eqMain.rar >= 5 ? 'rgba(255, 92, 214, 0.5)' : 'rgba(251, 191, 36, 0.44)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.ellipse(bx, y + 1, 12.2, 7.2, 0, t * 1.8, t * 1.8 + Math.PI * 1.1);
      g.stroke();
    }
  }

  // Back cloak + Shadowsilk split coat-tails + Quiver DRAWN *BEHIND* LEGS & TORSO when facing front/south (!facingNorth)
  // so the cape never clips in front of the player's legs!
  if (!facingNorth) {
    const capeSway = Math.sin(t * 5.2 + stride) * 1.4 - ax * 2.2;
    if (eqArmor && chestPal.style === 'shadowcoat' && !spectral) {
      // Twin split coat-tails trailing cleanly behind legs
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 7.2, by - 12 - bob);
      g.lineTo(bx - 1.4, by - 12 - bob);
      g.lineTo(bx - 3.2 + capeSway, by - 1.5);
      g.lineTo(bx - 9.0 + capeSway, by - 2.5);
      g.closePath();
      g.moveTo(bx + 1.4, by - 12 - bob);
      g.lineTo(bx + 7.2, by - 12 - bob);
      g.lineTo(bx + 9.0 + capeSway, by - 2.5);
      g.lineTo(bx + 3.2 + capeSway, by - 1.5);
      g.closePath();
      g.fill();
      g.fillStyle = chestPal.main;
      g.beginPath();
      g.moveTo(bx - 6.3, by - 11.5 - bob);
      g.lineTo(bx - 2.0, by - 11.5 - bob);
      g.lineTo(bx - 3.6 + capeSway, by - 2.2);
      g.lineTo(bx - 8.1 + capeSway, by - 3.0);
      g.closePath();
      g.moveTo(bx + 2.0, by - 11.5 - bob);
      g.lineTo(bx + 6.3, by - 11.5 - bob);
      g.lineTo(bx + 8.1 + capeSway, by - 3.0);
      g.lineTo(bx + 3.6 + capeSway, by - 2.2);
      g.closePath();
      g.fill();
    } else {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(bx - 7.4, by - 14.5 - bob);
      g.lineTo(bx + 7.4, by - 14.5 - bob);
      g.lineTo(bx + 8.4 + capeSway, by - 3.2);
      g.lineTo(bx - 8.4 + capeSway, by - 3.2);
      g.closePath();
      g.fill();
      g.fillStyle = cloakCol;
      g.beginPath();
      g.moveTo(bx - 6.3, by - 13.8 - bob);
      g.lineTo(bx + 6.3, by - 13.8 - bob);
      g.lineTo(bx + 7.3 + capeSway, by - 4.0);
      g.lineTo(bx - 7.3 + capeSway, by - 4.0);
      g.closePath();
      g.fill();
    }
    if (eqOff && String(eqOff.base || '').toLowerCase() === 'quiver') {
      g.fillStyle = '#0c101a';
      g.fillRect(bx + 2.4, by - 17.6 - bob, 4.7, 9);
      g.fillStyle = '#78350f';
      g.fillRect(bx + 3, by - 17 - bob, 3.5, 8);
      g.fillStyle = '#fef08a';
      g.fillRect(bx + 3, by - 19 - bob, 1.5, 2.5);
      g.fillRect(bx + 5, by - 18.5 - bob, 1.5, 2.5);
    }
  }

  // Animated stepping Boots & Greaves (drawn cleanly IN FRONT of back cape when facing south!)
  const lFootY = by - 4 + stride * 2.3;
  const rFootY = by - 4 - stride * 2.3;
  // Dark outline for boots/legs so legs read sharply against the cape behind them
  g.fillStyle = '#090d16';
  g.fillRect(bx - 6.0, lFootY - (eqGreaves ? 3.8 : 0.8), 5.8, eqGreaves ? 8.2 : 5.2);
  g.fillRect(bx + 0.2, rFootY - (eqGreaves ? 3.8 : 0.8), 5.8, eqGreaves ? 8.2 : 5.2);
  if (eqGreaves) {
    g.fillStyle = spectral ? '#5eead4' : greavePal!.main;
    g.fillRect(bx - 5.1, lFootY - 3, 4.2, 3.8);
    g.fillRect(bx + 0.9, rFootY - 3, 4.2, 3.8);
    g.fillStyle = greavePal!.trim;
    g.fillRect(bx - 5.1, lFootY - 3, 4.2, 1);
    g.fillRect(bx + 0.9, rFootY - 3, 4.2, 1);
  }
  g.fillStyle = spectral ? '#2dd4bf' : bootPal ? bootPal.main : '#181c26';
  g.fillRect(bx - 5.2, lFootY, 4.4, 3.8);
  g.fillRect(bx + 0.8, rFootY, 4.4, 3.8);
  if (bootPal && (eqBoots?.rar || 0) >= 2) {
    g.fillStyle = bootPal.trim;
    g.fillRect(bx - 5, lFootY, 4, 1);
    g.fillRect(bx + 1, rFootY, 4, 1);
  }

  // 6 DISTINCT CHEST ARMOR SILHOUETTES (Plate / Scale Hauberk / Runic Saintplate / Silk Robes / Leather Jerkin / Shadowsilk Coat)
  const isWideRobe = eqArmor && chestPal.style === 'silk';
  const torsoRx = isWideRobe ? 8.6 : eqArmor && (chestPal.style === 'plate' || chestPal.style === 'saintplate') ? 8.4 : eqArmor ? 7.4 : 6.8;
  g.fillStyle = '#0c101a';
  g.beginPath();
  if (isWideRobe) {
    // Flared bell-shaped arcane vestment silhouette!
    g.moveTo(bx - 6, by - 16 - bob);
    g.lineTo(bx + 6, by - 16 - bob);
    g.lineTo(bx + 9.2, by - 2.5);
    g.lineTo(bx - 9.2, by - 2.5);
    g.closePath();
  } else {
    g.ellipse(bx, by - 10.5 - bob, torsoRx, 6.8, 0, 0, Math.PI * 2);
  }
  g.fill();

  g.fillStyle = spectral ? '#2dd4bf' : chestPal.main;
  g.beginPath();
  if (isWideRobe) {
    g.moveTo(bx - 5, by - 15 - bob);
    g.lineTo(bx + 5, by - 15 - bob);
    g.lineTo(bx + 7.8, by - 3.5);
    g.lineTo(bx - 7.8, by - 3.5);
    g.closePath();
  } else {
    g.ellipse(bx, by - 10.5 - bob, torsoRx - 1.2, 5.6, 0, 0, Math.PI * 2);
  }
  g.fill();

  if (eqArmor && !spectral) {
    if (chestPal.style === 'plate') {
      // 1. HEAVY PLATE: Broad riveted pauldrons, V-breastplate trim & waist belt
      g.fillStyle = '#0c101a';
      g.beginPath();
      g.ellipse(bx - 6.6, by - 12.5 - bob, 3.8, 3.0, -0.25, 0, Math.PI * 2);
      g.ellipse(bx + 6.6, by - 12.5 - bob, 3.8, 3.0, 0.25, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = chestPal.main;
      g.beginPath();
      g.ellipse(bx - 6.6, by - 12.5 - bob, 2.8, 2.1, -0.25, 0, Math.PI * 2);
      g.ellipse(bx + 6.6, by - 12.5 - bob, 2.8, 2.1, 0.25, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = chestPal.trim;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(bx - 4.5, by - 13.5 - bob);
      g.lineTo(bx, by - 7.8 - bob);
      g.lineTo(bx + 4.5, by - 13.5 - bob);
      g.stroke();
      g.fillStyle = '#1e293b';
      g.fillRect(bx - 6, by - 6.8 - bob, 12, 2.2);
      g.fillStyle = chestPal.trim;
      g.fillRect(bx - 1.5, by - 7 - bob, 3, 2.6);
    } else if (chestPal.style === 'scale') {
      // 2. SCALE HAUBERK: Overlapping lamellar diamond rows + asymmetric single spiked pauldron!
      g.fillStyle = '#0c101a';
      g.beginPath();
      g.ellipse(bx - 6.5, by - 13 - bob, 4.0, 3.0, -0.35, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = chestPal.trim;
      g.beginPath();
      g.ellipse(bx - 6.5, by - 13 - bob, 2.9, 2.0, -0.35, 0, Math.PI * 2);
      g.fill();
      // Lamellar scale rows across chest
      g.strokeStyle = chestPal.trim;
      g.lineWidth = 1;
      for (let sy = -13; sy <= -8; sy += 2.5) {
        g.beginPath();
        g.moveTo(bx - 4.5, by + sy - bob);
        g.lineTo(bx - 2, by + sy + 1.4 - bob);
        g.lineTo(bx, by + sy - bob);
        g.lineTo(bx + 2, by + sy + 1.4 - bob);
        g.lineTo(bx + 4.5, by + sy - bob);
        g.stroke();
      }
    } else if (chestPal.style === 'saintplate') {
      // 3. RUNIC SAINTPLATE: Winged ivory/gold cathedral mantle + glowing rune tabard!
      g.fillStyle = chestPal.trim;
      g.beginPath();
      g.moveTo(bx - 9, by - 15 - bob);
      g.lineTo(bx - 3, by - 13.5 - bob);
      g.lineTo(bx - 6, by - 10.5 - bob);
      g.closePath();
      g.moveTo(bx + 9, by - 15 - bob);
      g.lineTo(bx + 3, by - 13.5 - bob);
      g.lineTo(bx + 6, by - 10.5 - bob);
      g.closePath();
      g.fill();
      // Glowing vertical sacred tabard strip
      g.fillStyle = '#1e293b';
      g.fillRect(bx - 2.4, by - 14 - bob, 4.8, 9.5);
      g.fillStyle = chestPal.accent;
      g.fillRect(bx - 1, by - 13 - bob, 2, 7);
      g.fillRect(bx - 2.4, by - 11 - bob, 4.8, 1.6);
    } else if (chestPal.style === 'silk') {
      // 4. CISTERN SILK ROBES: Layered arcane stole, ornate gold collar & glowing hem
      g.fillStyle = chestPal.trim;
      g.fillRect(bx - 1.8, by - 15 - bob, 3.6, 11.5);
      g.strokeStyle = chestPal.accent;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(bx, by - 13 - bob, 5.4, 0.2, Math.PI - 0.2);
      g.stroke();
      g.fillStyle = chestPal.trim;
      g.fillRect(bx - 7.4, by - 5.2, 14.8, 1.5);
    } else if (chestPal.style === 'shadowcoat') {
      // 5. SHADOWSILK COAT: High upturned collar + glowing twin arcane lapel seams!
      g.fillStyle = '#0c1622';
      g.beginPath();
      g.moveTo(bx - 6.5, by - 16.5 - bob);
      g.lineTo(bx - 3, by - 12 - bob);
      g.lineTo(bx + 3, by - 12 - bob);
      g.lineTo(bx + 6.5, by - 16.5 - bob);
      g.lineTo(bx + 4.5, by - 10 - bob);
      g.lineTo(bx - 4.5, by - 10 - bob);
      g.closePath();
      g.fill();
      g.strokeStyle = chestPal.trim;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(bx - 4.5, by - 15 - bob);
      g.lineTo(bx - 2, by - 6 - bob);
      g.moveTo(bx + 4.5, by - 15 - bob);
      g.lineTo(bx + 2, by - 6 - bob);
      g.stroke();
    } else {
      // 6. STALKER LEATHER JERKIN: Asymmetric scarf wrap + diagonal throwing-knife bandolier!
      g.fillStyle = '#1f2937';
      g.fillRect(bx - 6, by - 14.5 - bob, 12, 3);
      g.strokeStyle = chestPal.trim;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(bx - 5.2, by - 14 - bob);
      g.lineTo(bx + 4.8, by - 7.2 - bob);
      g.stroke();
      g.fillStyle = '#e2e8f0';
      g.fillRect(bx - 1.5, by - 11.5 - bob, 2.2, 2.2);
    }
  }
  // Top-left directional specular highlight
  g.fillStyle = 'rgba(255,255,255,0.26)';
  g.beginPath();
  g.ellipse(bx - 2.6, by - 12.5 - bob, 3.0, 2.0, -0.3, 0, Math.PI * 2);
  g.fill();

  if (facingNorth) {
    const northSway = Math.sin(t * 5.2 + stride) * 1.2;
    g.fillStyle = '#090d16';
    g.beginPath();
    g.moveTo(bx - 7.3, by - 14.2 - bob);
    g.lineTo(bx + 7.3, by - 14.2 - bob);
    g.lineTo(bx + 6.6 + northSway, by - 2.6 - bob * 0.4);
    g.lineTo(bx - 6.6 + northSway, by - 2.6 - bob * 0.4);
    g.closePath();
    g.fill();
    g.fillStyle = cloakCol;
    g.beginPath();
    g.moveTo(bx - 6.2, by - 13.5 - bob);
    g.lineTo(bx + 6.2, by - 13.5 - bob);
    g.lineTo(bx + 5.5 + northSway, by - 3.4 - bob * 0.4);
    g.lineTo(bx - 5.5 + northSway, by - 3.4 - bob * 0.4);
    g.closePath();
    g.fill();
    // Cloak trim hem
    g.fillStyle = chestPal.trim;
    g.fillRect(bx - 5.2 + northSway, by - 4.6 - bob * 0.4, 10.4, 1.3);
  }

  // 3/4 Top-Down Head & 6 DISTINCT HELMET SILHOUETTES (Greathelm / Sallet / Hood / Circlet / Crown / Mirage Mask)
  const headY = by - 17.5 - bob;
  g.fillStyle = '#0c101a';
  g.beginPath();
  g.arc(bx, headY, 5.7, 0, Math.PI * 2);
  g.fill();

  const showHairBase = !eqHelm || helmPal?.helmKind === 'circlet' || helmPal?.helmKind === 'mask';
  g.fillStyle = spectral ? '#9bf2ea' : showHairBase ? hairCol : helmPal!.main;
  g.beginPath();
  g.arc(bx, headY, 4.7, 0, Math.PI * 2);
  g.fill();

  if (eqHelm && helmPal && !spectral) {
    const hk = helmPal.helmKind;
    if (hk === 'greathelm') {
      // 1. IRON GREATHELM: Square bucket crown + tall sweeping plume crest!
      g.fillStyle = helmPal.main;
      g.fillRect(bx - 4.8, headY - 4.6, 9.6, 7.6);
      g.fillStyle = helmPal.trim;
      g.beginPath();
      g.moveTo(bx - 1.4, headY - 4.5);
      g.lineTo(bx - 2.2 - ax * 3.5, headY - 9.2);
      g.lineTo(bx + 2.2 - ax * 2.5, headY - 8.4);
      g.lineTo(bx + 1.4, headY - 4.5);
      g.closePath();
      g.fill();
      g.fillRect(bx - 4.8, headY - 0.8, 9.6, 1.3);
    } else if (hk === 'sallet') {
      // 2. BRIGANDINE SALLET: Aerodynamic swept tail guard + pointed visor brow!
      g.fillStyle = helmPal.main;
      g.beginPath();
      g.ellipse(bx - ax * 1.4, headY - 1.2, 6.2, 4.4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = helmPal.trim;
      g.beginPath();
      g.moveTo(bx - 5, headY - 0.5);
      g.lineTo(bx + ax * 4.5, headY + 2.4);
      g.lineTo(bx + 5, headY - 0.5);
      g.closePath();
      g.fill();
    } else if (hk === 'hood') {
      // 3. WINDRUNNER COWL: Pointed hooded assassin silhouette + trailing scarf tail!
      g.fillStyle = '#0c101a';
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
    } else if (hk === 'circlet') {
      // 4. ASTRAL SILK CIRCLET: Open hair with winged arcane band + floating star gem!
      g.strokeStyle = helmPal.trim;
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(bx, headY - 0.5, 4.9, Math.PI * 1.05, Math.PI * 1.95);
      g.stroke();
      // Twin tiny filigree wing tips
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
    } else if (hk === 'crown') {
      // 5. TEMPLAR CROWN: Radiant 5-spike cathedral halo crown!
      g.fillStyle = helmPal.trim;
      g.fillRect(bx - 5, headY - 4.8, 10, 2.4);
      g.fillRect(bx - 4.8, headY - 7.2, 1.8, 2.8);
      g.fillRect(bx - 2.2, headY - 8.2, 1.6, 3.6);
      g.fillRect(bx - 0.7, headY - 9.4, 1.6, 4.8);
      g.fillRect(bx + 0.8, headY - 8.2, 1.6, 3.6);
      g.fillRect(bx + 3.0, headY - 7.2, 1.8, 2.8);
    } else {
      // 6. MIRAGE MASK: Pale porcelain half-mask + glowing teal eye slits + trailing silk wisps!
      g.fillStyle = '#e2e8f0';
      g.beginPath();
      g.ellipse(bx + ax * 0.8, headY + 0.6, 4.6, 3.2, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = helmPal.trim;
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(bx - ax * 3.5, headY - 1);
      g.lineTo(bx - ax * 8.5, headY + 2 + Math.sin(t * 7) * 1.4);
      g.stroke();
    }
  }
  // Crown specular highlight (top-left key light)
  g.fillStyle = 'rgba(255,255,255,0.40)';
  g.beginPath();
  g.arc(bx - 1.6, headY - 1.8, 1.7, 0, Math.PI * 2);
  g.fill();

  if (!facingNorth) {
    const isFullHelm = Boolean(
      eqHelm && helmPal && (helmPal.helmKind === 'greathelm' || helmPal.helmKind === 'sallet' || helmPal.helmKind === 'crown')
    );
    const isMask = Boolean(eqHelm && helmPal && helmPal.helmKind === 'mask');
    if (isFullHelm && !spectral) {
      g.fillStyle = '#090d16';
      g.fillRect(bx - 3 + ax * 1.4, headY + 0.5, 6, 2.2);
      g.fillStyle = helmPal!.accent || '#fde047';
      g.fillRect(bx - 1.8 + ax * 1.7, headY + 1.0, 1.3, 1.1);
      g.fillRect(bx + 0.7 + ax * 1.7, headY + 1.0, 1.3, 1.1);
    } else if (isMask && !spectral) {
      g.fillStyle = '#2dd4bf';
      g.fillRect(bx - 2.0 + ax * 1.6, headY + 0.6, 1.5, 1.3);
      g.fillRect(bx + 0.7 + ax * 1.6, headY + 0.6, 1.5, 1.3);
    } else {
      g.fillStyle = skinCol;
      g.fillRect(bx - 2.6 + ax * 1.4, headY + 0.5, 5.2, 2.8);
      g.fillStyle = spectral ? '#ffffff' : '#0f172a';
      g.fillRect(bx - 1.8 + ax * 1.8, headY + 1.2, 1.3, 1.3);
      g.fillRect(bx + 0.7 + ax * 1.8, headY + 1.2, 1.3, 1.3);
    }
  }

  if (!facingNorth) {
    drawOffhand();
    drawWeapon();
  }

  // Subtle directional ground aim chevron
  if (!opts?.isRemote) {
    const cx = x + ax * 14;
    const cy = y + ay * 10;
    g.fillStyle = opts?.isYamato ? '#38bdf8' : 'rgba(255,224,102,0.78)';
    g.beginPath();
    g.arc(cx, cy, 2.1, 0, Math.PI * 2);
    g.fill();
  }

  g.restore();
}

/**
 * 3/4 Top-Down NPC Renderer for Dry Harbor & Astrolabe Sanctum.
 */
export function drawIsoNpc(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  role: string,
  t: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const bob = Math.sin(t * 2.4 + rx * 0.1) * 0.8;
  drawIsoShadow(g, rx, ry, 9, 0, 0.45);
  g.save();
  // Pedestal ring
  g.strokeStyle = color;
  g.globalAlpha = 0.28;
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(rx, ry + 1, 12, 7.5, 0, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;
  // Robe / Apron torso
  g.fillStyle = '#0d111a';
  g.beginPath();
  g.ellipse(rx, ry - 9 + bob, 7, 7.5, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(rx, ry - 9 + bob, 5.8, 6.2, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.22)';
  g.beginPath();
  g.ellipse(rx - 2, ry - 11 + bob, 2.5, 2, 0, 0, Math.PI * 2);
  g.fill();
  // Head
  g.fillStyle = '#0d111a';
  g.beginPath();
  g.arc(rx, ry - 17 + bob, 5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = role === 'spirit_broker' ? '#9bf2ea' : '#e5c19c';
  g.beginPath();
  g.arc(rx, ry - 17 + bob, 4, 0, Math.PI * 2);
  g.fill();
  // Distinct hood/hat crown
  g.fillStyle = color;
  g.beginPath();
  g.arc(rx, ry - 18.5 + bob, 4.1, Math.PI, Math.PI * 2);
  g.fill();
  g.restore();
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
  const tierScale = (e.rarity || 0) >= 3 ? 1.18 : (e.rarity || 0) === 2 ? 1.09 : 1.0;
  const rad = Math.max(9, Number(e.r || (e.w ? e.w * 0.5 : 10))) * tierScale;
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
  const hitFlash = false; // Disabled full-body white strobe flash for visual comfort; recoil + subtle rim pulse handle hit read
  const moving = Math.hypot(e.vx || 0, e.vy || 0) > 12;
  const stride = moving && !isFlyer ? Math.sin(t * 11 + (e.seed || 0)) * 2.4 : 0;
  const flyLift = isFlyer ? 11 + Math.sin(t * 6.5 + (e.seed || x)) * 2.5 : 0;
  const dy = Math.round(y - z - flyLift);

  drawIsoShadow(g, Math.round(e.x), y + 1, rad * (isFlyer ? 0.92 : 1.14), z + (isFlyer ? 10 : 0), isFlyer ? 0.42 : 0.56);

  g.save();
  // Filled 3/4 floor danger telegraph before hit
  if (winding) {
    const tRad = rad + 11 + Math.sin(t * 24) * 1.8;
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
    g.fillStyle = '#3b281c';
    g.fillRect(x - 3, y - 22, 6, 22);
    g.fillRect(x - 10, y - 16, 20, 4);
    g.fillStyle = '#c89e5a';
    g.beginPath();
    g.ellipse(x, y - 13, 7, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e6c380';
    g.beginPath();
    g.arc(x, y - 23, 5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#b91c1c';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(x, y - 13, 3.5, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    return;
  }

  // Distinct footprint ring for elites/rares
  if ((e.rarity || 0) >= 1) {
    const rCol = e.rarity >= 3 ? '#ffe066' : e.rarity === 2 ? '#7fa8ff' : '#54d17a';
    g.strokeStyle = rCol;
    g.globalAlpha = 0.58;
    g.lineWidth = e.rarity >= 3 ? 2 : 1.25;
    g.beginPath();
    g.ellipse(x, y + 1, rad + 3, (rad + 3) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  }

  const bodyCol = hitFlash ? '#ffffff' : col;
  const trimSteel = hitFlash ? '#ffffff' : '#cbd5e1';
  const darkIron = hitFlash ? '#e2e8f0' : '#1e293b';

  // BESPOKE 3/4 ISOMETRIC RENDERERS FOR ALL 25 CAMPAIGN ENEMY `spr` IDs!
  if (spr === 'wisp') {
    // 1. WISP — Glowing crystalline spectral core with orbiting rune sparks & wisps
    const pulse = Math.sin(t * 8 + x) * 1.8;
    g.fillStyle = 'rgba(127, 224, 255, 0.22)';
    g.beginPath();
    g.arc(x, dy - 8, 12 + pulse, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#090d1a';
    g.beginPath();
    g.moveTo(x, dy - 20);
    g.lineTo(x + 8, dy - 8);
    g.lineTo(x, dy + 2);
    g.lineTo(x - 8, dy - 8);
    g.closePath();
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.moveTo(x, dy - 18);
    g.lineTo(x + 6.5, dy - 8);
    g.lineTo(x, dy);
    g.lineTo(x - 6.5, dy - 8);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(x, dy - 9, 2.8, 0, Math.PI * 2);
    g.fill();
    for (let oi = 0; oi < 2; oi++) {
      const oa = t * 4.5 + oi * Math.PI;
      g.fillStyle = winding ? '#ffe066' : '#e0f2fe';
      g.beginPath();
      g.arc(x + Math.cos(oa) * 11, dy - 8 + Math.sin(oa) * 6, 2.2, 0, Math.PI * 2);
      g.fill();
    }
  } else if (spr === 'storm') {
    // 2. STORM — Floating brass-banded tempest elemental with crackling lightning arcs
    g.fillStyle = '#090f1f';
    g.beginPath();
    g.ellipse(x, dy - 10, 10, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 10, 8.4, 6.6, 0, 0, Math.PI * 2);
    g.fill();
    // Swirling thundercloud tail
    g.fillStyle = '#334155';
    g.beginPath();
    g.moveTo(x - 7, dy - 6);
    g.lineTo(x + 7, dy - 6);
    g.lineTo(x + Math.sin(t * 12) * 4, dy + 5);
    g.closePath();
    g.fill();
    // Brass lightning conductor ring + crackling bolt
    g.strokeStyle = '#fbbf24';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(x, dy - 10, 11.5, 4.5, Math.sin(t * 3) * 0.25, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = winding ? '#ffffff' : '#fde047';
    g.lineWidth = winding ? 2.2 : 1.4;
    g.beginPath();
    g.moveTo(x - 6, dy - 18);
    g.lineTo(x - 1, dy - 12);
    g.lineTo(x + 4, dy - 15);
    g.lineTo(x + 8, dy - 6);
    g.stroke();
  } else if (spr === 'valkyrie') {
    // 3. VALKYRIE — Radiant winged spear-maiden with twin feathered gold/white wings & battle-lance
    const flap = winding ? -7 : Math.sin(t * 10 + x) * 4;
    g.fillStyle = '#fef3c7';
    g.beginPath();
    g.moveTo(x - 4, dy - 14);
    g.lineTo(x - 18, dy - 24 + flap);
    g.lineTo(x - 14, dy - 8 + flap * 0.4);
    g.closePath();
    g.moveTo(x + 4, dy - 14);
    g.lineTo(x + 18, dy - 24 + flap);
    g.lineTo(x + 14, dy - 8 + flap * 0.4);
    g.closePath();
    g.fill();
    // Armored corslet + winged helm
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x, dy - 11, 7.5, 8.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 11, 6.2, 7.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fde047';
    g.beginPath();
    g.arc(x, dy - 20, 4.6, 0, Math.PI * 2);
    g.fill();
    // Long gilded valkyrie lance (couched forward on windup!)
    g.strokeStyle = winding ? '#ffffff' : '#fde047';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x - fDir * 6, dy - 10);
    g.lineTo(x + fDir * (winding ? 22 : 16), winding ? dy - 12 : dy - 22);
    g.stroke();
  } else if (spr === 'flux_harbinger') {
    // 4. FLUX HARBINGER — Hovering rift-crowned void monolith entity with rotating magenta prism halo
    g.strokeStyle = '#e879f9';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x, dy - 14, 14, t * 2.2, t * 2.2 + Math.PI * 1.4);
    g.stroke();
    g.fillStyle = '#0c061c';
    g.beginPath();
    g.moveTo(x, dy - 30);
    g.lineTo(x + 11, dy - 14);
    g.lineTo(x + 6, dy);
    g.lineTo(x - 6, dy);
    g.lineTo(x - 11, dy - 14);
    g.closePath();
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.moveTo(x, dy - 27);
    g.lineTo(x + 8.5, dy - 14);
    g.lineTo(x, dy - 2);
    g.lineTo(x - 8.5, dy - 14);
    g.closePath();
    g.fill();
    g.fillStyle = winding ? '#ffffff' : '#f0abfc';
    g.beginPath();
    g.arc(x, dy - 15, winding ? 5.2 : 3.4, 0, Math.PI * 2);
    g.fill();
  } else if (spr === 'flyer' || isFlyer) {
    // 5. FLYER — Wide serrated bat/gargoyle with bone wing-spurs
    const flap = winding ? -8 : Math.sin(t * 15 + (e.seed || x)) * 5.5;
    const span = rad + 9;
    g.fillStyle = '#090d16';
    g.beginPath();
    g.moveTo(x, dy - 4);
    g.lineTo(x - span, dy - 14 + flap);
    g.lineTo(x - span * 0.65, dy - 4 + flap * 0.4);
    g.lineTo(x - 4, dy - 11);
    g.lineTo(x + 4, dy - 11);
    g.lineTo(x + span * 0.65, dy - 4 + flap * 0.4);
    g.lineTo(x + span, dy - 14 + flap);
    g.closePath();
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.moveTo(x - 3, dy - 10);
    g.lineTo(x - span + 2, dy - 12 + flap);
    g.lineTo(x - span * 0.55, dy - 6 + flap * 0.4);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(x + 3, dy - 10);
    g.lineTo(x + span - 2, dy - 12 + flap);
    g.lineTo(x + span * 0.55, dy - 6 + flap * 0.4);
    g.closePath();
    g.fill();
    g.strokeStyle = trimSteel;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x - 3, dy - 11);
    g.lineTo(x - span, dy - 14 + flap);
    g.moveTo(x + 3, dy - 11);
    g.lineTo(x + span, dy - 14 + flap);
    g.stroke();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 9, 5.8, 5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = winding ? '#ff5d6c' : '#ffe066';
    g.fillRect(x - 3, dy - 10, 2, 2);
    g.fillRect(x + 1, dy - 10, 2, 2);
  } else if (spr === 'mite') {
    // 6. MITE — Tiny skittering 6-legged beetle-chitin bug with glowing acid abdomen
    g.strokeStyle = '#090d16';
    g.lineWidth = 1.8;
    for (let li = -1; li <= 1; li++) {
      const lift = Math.sin(t * 20 + li * 2) * 1.5;
      g.beginPath();
      g.moveTo(x + li * 3, dy - 4);
      g.lineTo(x + li * 3 - 6, dy - 1 + lift);
      g.moveTo(x + li * 3, dy - 4);
      g.lineTo(x + li * 3 + 6, dy - 1 - lift);
      g.stroke();
    }
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x, dy - 5, 7.5, 5.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 5, 6.2, 4.0, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#bef264';
    g.beginPath();
    g.arc(x - fDir * 2.5, dy - 5.5, 2.5, 0, Math.PI * 2);
    g.fill();
  } else if (spr === 'imp') {
    // 7. IMP — Hunched horned ember gremlin with forked tail & sizzling fireball in palm
    g.fillStyle = darkIron;
    g.fillRect(x - 4, dy - 4 + stride * 0.4, 3, 4);
    g.fillRect(x + 1, dy - 4 - stride * 0.4, 3, 4);
    // Spiked demon tail
    g.strokeStyle = bodyCol;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x - fDir * 4, dy - 7);
    g.quadraticCurveTo(x - fDir * 12, dy - 10, x - fDir * 10, dy - 16);
    g.stroke();
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x, dy - 9, 7, 6.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 9, 5.8, 5, 0, 0, Math.PI * 2);
    g.fill();
    // Large swept devil horns
    g.fillStyle = '#fef3c7';
    g.beginPath();
    g.moveTo(x - 3, dy - 15);
    g.lineTo(x - 8, dy - 22);
    g.lineTo(x - 1, dy - 16);
    g.moveTo(x + 3, dy - 15);
    g.lineTo(x + 8, dy - 22);
    g.lineTo(x + 1, dy - 16);
    g.fill();
    g.fillStyle = '#fde047';
    g.fillRect(x + fDir * 1 - 2, dy - 14, 1.8, 1.8);
    g.fillRect(x + fDir * 1 + 1, dy - 14, 1.8, 1.8);
    // Fireball held in claw
    g.fillStyle = winding ? '#ffffff' : '#fb923c';
    g.beginPath();
    g.arc(x + fDir * 8, dy - 11, winding ? 4.2 : 2.8, 0, Math.PI * 2);
    g.fill();
  } else if (spr === 'shardling') {
    // 8. SHARDLING — Articulated faceted prism-crystal construct with quartz legs, dorsal crest & glowing core eyes
    g.fillStyle = '#09111c';
    g.fillRect(x - 7, dy - 4 + stride * 0.4, 4, 4.5);
    g.fillRect(x + 3, dy - 4 - stride * 0.4, 4, 4.5);
    g.beginPath();
    g.moveTo(x - 10, dy - 3);
    g.lineTo(x - 6, dy - 18);
    g.lineTo(x, dy - 23);
    g.lineTo(x + 6, dy - 17);
    g.lineTo(x + 10, dy - 3);
    g.closePath();
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.moveTo(x - 8, dy - 4);
    g.lineTo(x - 4.5, dy - 16);
    g.lineTo(x, dy - 20.5);
    g.lineTo(x + 5, dy - 15);
    g.lineTo(x + 8, dy - 4);
    g.closePath();
    g.fill();
    g.fillStyle = '#e0f2fe';
    g.beginPath();
    g.moveTo(x, dy - 19.5);
    g.lineTo(x - 3.5, dy - 11);
    g.lineTo(x + 1.2, dy - 7);
    g.closePath();
    g.fill();
    g.fillStyle = winding ? '#ffe066' : '#38bdf8';
    g.fillRect(x + fDir * 2 - 2.5, dy - 12, 2, 2.2);
    g.fillRect(x + fDir * 2 + 1.2, dy - 12, 2, 2.2);
  } else if (spr === 'leaper') {
    // 9. LEAPER — Stalking feral hound/mantis predator with crouched haunches, wolfish head, fangs & twin sickle claws
    const crouch = winding ? 3 : 0;
    // Articulated hind & fore legs
    g.fillStyle = '#090d16';
    g.fillRect(x - 7.5, dy - 6 + stride * 0.5, 4.5, 6);
    g.fillRect(x + 3, dy - 6 - stride * 0.5, 4.5, 6);
    g.fillStyle = darkIron;
    g.fillRect(x - 6.5, dy - 5 + stride * 0.5, 3, 5);
    g.fillRect(x + 3.8, dy - 5 - stride * 0.5, 3, 5);
    // Lean muscular back with dorsal spines
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x, dy - 10 + crouch, rad * 0.96, rad * 0.66, fDir * 0.16, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 10 + crouch, rad * 0.82, rad * 0.52, fDir * 0.16, 0, Math.PI * 2);
    g.fill();
    // Distinct angular predator head + ears + glowing eyes
    const hx = x + fDir * 7.5;
    const hy = dy - 14 + crouch;
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(hx, hy, 5.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.arc(hx, hy, 4.0, 0, Math.PI * 2);
    g.fill();
    // Swept ears
    g.fillStyle = darkIron;
    g.beginPath();
    g.moveTo(hx - fDir * 2, hy - 3);
    g.lineTo(hx - fDir * 6, hy - 8);
    g.lineTo(hx, hy - 4);
    g.fill();
    g.fillStyle = winding ? '#ff5d6c' : '#fde047';
    g.fillRect(hx + fDir * 1.2 - 1, hy - 1.5, 2.2, 2);
    // Twin curved sickle claws
    g.strokeStyle = winding ? '#ffffff' : trimSteel;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(x + fDir * 6, dy - 8 + crouch);
    g.lineTo(x + fDir * 15, dy - (winding ? 16 : 5));
    g.moveTo(x + fDir * 4, dy - 6 + crouch);
    g.lineTo(x + fDir * 12, dy - (winding ? 12 : 2));
    g.stroke();
  } else if (spr === 'stalker' || spr === 'weaver') {
    // 10 & 11. STALKER / WEAVER — Multi-legged chitin hunter (Weaver adds bulbous silk/venom abdomen & 4 glowing eyes!)
    const isWeaver = spr === 'weaver';
    const crouch = winding ? -2.5 : 0;
    g.strokeStyle = '#090d16';
    g.lineWidth = isWeaver ? 2.2 : 2.6;
    for (let li = -1; li <= 1; li++) {
      const lx = li * 4.5;
      const legLift = moving ? Math.sin(t * 14 + li * 2) * 2 : 0;
      g.beginPath();
      g.moveTo(x + lx, dy - 7);
      g.lineTo(x + lx - 6, dy - 12);
      g.lineTo(x + lx - 10, dy - 1 + legLift);
      g.moveTo(x + lx, dy - 7);
      g.lineTo(x + lx + 6, dy - 12);
      g.lineTo(x + lx + 10, dy - 1 - legLift);
      g.stroke();
    }
    if (isWeaver) {
      // Bulbous glowing weaver abdomen
      g.fillStyle = '#090d16';
      g.beginPath();
      g.ellipse(x - fDir * 6, dy - 10 + crouch, 7.5, 6.2, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = bodyCol;
      g.beginPath();
      g.ellipse(x - fDir * 6, dy - 10 + crouch, 6.2, 5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#a3e635';
      g.fillRect(x - fDir * 7 - 1.5, dy - 12 + crouch, 3, 4);
    }
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x + (isWeaver ? fDir * 3 : -fDir), dy - 8 + crouch, rad * (isWeaver ? 0.72 : 1.02), rad * 0.62, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x + (isWeaver ? fDir * 3 : -fDir), dy - 8 + crouch, rad * (isWeaver ? 0.6 : 0.88), rad * 0.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = trimSteel;
    for (let si = -1; si <= 1; si++) g.fillRect(x + si * 4 - 1.5, dy - 12 + crouch, 3, 2.5);
    const hx = x + fDir * (rad * 0.72);
    g.fillStyle = winding ? '#ff5d6c' : isWeaver ? '#a3e635' : '#ffe066';
    g.fillRect(hx - 1, dy - 10 + crouch, 2.2, 2.2);
    if (isWeaver) g.fillRect(hx + fDir * 2, dy - 11 + crouch, 1.8, 1.8);
  } else if (spr === 'golem' || spr === 'colossus' || spr === 'plaguehulk') {
    // 12, 13, 14. GOLEM / COLOSSUS / PLAGUEHULK — Massive hulking titans with proper heads, glowing eyes/visors, heavy shoulders & pounding fists!
    const wR = Math.max(13, rad * 1.08);
    g.fillStyle = '#090d16';
    g.fillRect(x - 9, dy - 8 + stride * 0.4, 7.5, 8);
    g.fillRect(x + 1.5, dy - 8 - stride * 0.4, 7.5, 8);
    g.fillStyle = darkIron;
    g.fillRect(x - 8, dy - 7 + stride * 0.4, 5.5, 6.5);
    g.fillRect(x + 2.5, dy - 7 - stride * 0.4, 5.5, 6.5);
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x, dy - 16, wR + 3.5, wR * 0.92, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 16, wR + 1.5, wR * 0.8, 0, 0, Math.PI * 2);
    g.fill();
    // Distinct articulated titan head & glowing eyes/visor
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(x, dy - 27, 7.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = spr === 'colossus' ? '#b45309' : spr === 'plaguehulk' ? '#4d7c0f' : '#475569';
    g.beginPath();
    g.arc(x, dy - 27, 5.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = winding ? '#ffffff' : spr === 'colossus' ? '#fb923c' : spr === 'plaguehulk' ? '#bef264' : '#7fe0ff';
    g.fillRect(x + fDir - 3.2, dy - 28, 2.4, 2.2);
    g.fillRect(x + fDir + 0.8, dy - 28, 2.4, 2.2);
    if (spr === 'plaguehulk') {
      // Glowing toxic acid pustules across hunched shoulders
      g.fillStyle = '#bef264';
      g.beginPath();
      g.arc(x - 7, dy - 20, 4.2, 0, Math.PI * 2);
      g.arc(x + 6, dy - 17, 3.6, 0, Math.PI * 2);
      g.arc(x - 1, dy - 23, 2.8, 0, Math.PI * 2);
      g.fill();
    } else if (spr === 'colossus') {
      // Riveted bronze furnace plates + glowing molten chest grate
      g.fillStyle = '#b45309';
      g.fillRect(x - wR, dy - 22, wR * 2, 6);
      g.fillStyle = winding ? '#ffffff' : '#fb923c';
      g.fillRect(x - 5, dy - 18, 10, 6);
    } else {
      // Cracked boulder shoulders + glowing blue golem runes
      g.strokeStyle = winding ? '#ffffff' : '#7fe0ff';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(x - 5, dy - 21);
      g.lineTo(x + 1, dy - 15);
      g.lineTo(x - 3, dy - 9);
      g.stroke();
    }
    // Raised massive fists on windup!
    const fy = winding ? dy - 33 : dy - 10;
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(x - wR - 1, fy, 5.8, 0, Math.PI * 2);
    g.arc(x + wR + 1, fy, 5.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = spr === 'colossus' ? '#f59e0b' : trimSteel;
    g.beginPath();
    g.arc(x - wR - 1, fy, 4.4, 0, Math.PI * 2);
    g.arc(x + wR + 1, fy, 4.4, 0, Math.PI * 2);
    g.fill();
  } else if (spr === 'brute' || spr === 'bastion' || spr === 'sentinel') {
    // 15, 16, 17. BRUTE / BASTION / SENTINEL — Heavy armored warriors (Bastion = giant tower shield; Sentinel = polearm halberd; Brute = horned cleaver)
    const wR = Math.max(11.5, rad);
    g.fillStyle = '#090d16';
    g.fillRect(x - 6.8, dy - 6.5 + stride * 0.4, 6, 6.5);
    g.fillRect(x + 0.8, dy - 6.5 - stride * 0.4, 6, 6.5);
    g.fillStyle = darkIron;
    g.fillRect(x - 6, dy - 6 + stride * 0.4, 4.5, 5.5);
    g.fillRect(x + 1.5, dy - 6 - stride * 0.4, 4.5, 5.5);
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x, dy - 14, wR + 2.5, wR * 0.9, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 14, wR + 0.5, wR * 0.76, 0, 0, Math.PI * 2);
    g.fill();
    // Outlined shoulder pauldrons & helm
    g.fillStyle = '#090d16';
    g.fillRect(x - wR - 2, dy - 21, 8.5, 9.5);
    g.fillRect(x + wR - 6.5, dy - 21, 8.5, 9.5);
    g.fillStyle = '#64748b';
    g.fillRect(x - wR - 1, dy - 20, 6.5, 7.5);
    g.fillRect(x + wR - 5.5, dy - 20, 6.5, 7.5);
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(x, dy - 23, 6.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#94a3b8';
    g.beginPath();
    g.arc(x, dy - 23, 5.4, 0, Math.PI * 2);
    g.fill();
    if (spr === 'brute') {
      g.fillStyle = '#e2e8f0';
      g.beginPath();
      g.moveTo(x - 5, dy - 25);
      g.lineTo(x - 10, dy - 31);
      g.lineTo(x - 2, dy - 27);
      g.moveTo(x + 5, dy - 25);
      g.lineTo(x + 10, dy - 31);
      g.lineTo(x + 2, dy - 27);
      g.fill();
    } else if (spr === 'sentinel') {
      g.fillStyle = '#fbbf24';
      g.fillRect(x - 1.5, dy - 31, 3, 6);
    }
    g.fillStyle = winding ? '#ffe066' : '#ff5d6c';
    g.fillRect(x + fDir - 2, dy - 23, 5, 2);
    // Shield (oversized bulwark on Bastion)
    const shX = x - fDir * (wR - 1);
    const shH = spr === 'bastion' ? 18 : 12;
    g.fillStyle = '#334155';
    g.fillRect(shX - 5, dy - shH - 2, 10, shH);
    g.strokeStyle = spr === 'bastion' ? '#ffe066' : trimSteel;
    g.lineWidth = 1.4;
    g.strokeRect(shX - 5, dy - shH - 2, 10, shH);
    // Weapon
    const wx0 = x + fDir * (wR - 1);
    const wx1 = winding ? x + fDir * (wR + 3) : x + fDir * (wR + 10);
    const wy1 = winding ? dy - 35 : spr === 'sentinel' ? dy - 28 : dy - 5;
    g.strokeStyle = '#78350f';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(wx0, dy - 14);
    g.lineTo(wx1, wy1);
    g.stroke();
    g.fillStyle = winding ? '#ffe066' : trimSteel;
    g.beginPath();
    g.arc(wx1, wy1, winding ? 5 : 4, 0, Math.PI * 2);
    g.fill();
  } else if (spr === 'reaper') {
    // 18. REAPER — Tall tattered death-hooded wraith brandishing a massive crescent war-scythe!
    g.fillStyle = '#090914';
    g.beginPath();
    g.moveTo(x, dy - 30);
    g.lineTo(x + 11, dy - 1);
    g.lineTo(x + 4, dy - 4);
    g.lineTo(x, dy);
    g.lineTo(x - 4, dy - 4);
    g.lineTo(x - 11, dy - 1);
    g.closePath();
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.moveTo(x, dy - 28);
    g.lineTo(x + 9, dy - 3);
    g.lineTo(x - 9, dy - 3);
    g.closePath();
    g.fill();
    g.fillStyle = winding ? '#ffffff' : '#f43f5e';
    g.fillRect(x + fDir - 2, dy - 22, 2, 2);
    g.fillRect(x + fDir + 1, dy - 22, 2, 2);
    // Giant curved reaper scythe!
    const sx = x + fDir * 10;
    const sy = winding ? dy - 35 : dy - 24;
    g.strokeStyle = '#475569';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(sx - fDir * 3, dy - 2);
    g.lineTo(sx, sy);
    g.stroke();
    g.strokeStyle = winding ? '#ffe066' : '#e2e8f0';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(sx - fDir * 4, sy + 4, 10, fDir > 0 ? -Math.PI * 0.85 : -Math.PI * 0.15, fDir > 0 ? -0.15 : -Math.PI * 0.85, fDir < 0);
    g.stroke();
  } else if (spr === 'cryolancer') {
    // 19. CRYOLANCER — Frosted glacial knight with jagged ice shoulder-crest & long crystal frost-pike
    g.fillStyle = '#1e3a5f';
    g.fillRect(x - 5, dy - 5 + stride * 0.4, 4, 5);
    g.fillRect(x + 1, dy - 5 - stride * 0.4, 4, 5);
    g.fillStyle = '#09111c';
    g.beginPath();
    g.ellipse(x, dy - 12, 9.5, 8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 12, 8, 6.8, 0, 0, Math.PI * 2);
    g.fill();
    // Ice crystal crown spikes
    g.fillStyle = '#bae6fd';
    g.beginPath();
    g.moveTo(x - 5, dy - 19);
    g.lineTo(x, dy - 28);
    g.lineTo(x + 5, dy - 19);
    g.closePath();
    g.fill();
    // Long crystal frost lance
    g.strokeStyle = winding ? '#ffffff' : '#7fe0ff';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(x - fDir * 5, dy - 11);
    g.lineTo(x + fDir * (winding ? 21 : 16), dy - 13);
    g.stroke();
  } else if (spr === 'pyro' || spr === 'necro' || spr === 'frost' || spr === 'arcmage') {
    // 20, 21, 22, 23. PYRO / NECRO / FROST / ARCMAGE — Distinct arcane caster robes, hats/crowns, and elemental staves!
    const wR = Math.max(10, rad);
    g.fillStyle = '#090c18';
    g.beginPath();
    g.moveTo(x, dy - 28);
    g.lineTo(x + wR + 2, dy - 1);
    g.lineTo(x - wR - 2, dy - 1);
    g.closePath();
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.moveTo(x, dy - 26);
    g.lineTo(x + wR, dy - 2);
    g.lineTo(x - wR, dy - 2);
    g.closePath();
    g.fill();
    const trimC =
      spr === 'pyro' ? '#fb923c' : spr === 'necro' ? '#84cc16' : spr === 'frost' ? '#7fe0ff' : '#e879f9';
    g.fillStyle = hitFlash ? '#ffffff' : trimC;
    g.beginPath();
    g.moveTo(x - wR * 0.72, dy - 17);
    g.lineTo(x + wR * 0.72, dy - 17);
    g.lineTo(x + wR * 0.42, dy - 12);
    g.lineTo(x - wR * 0.42, dy - 12);
    g.closePath();
    g.fill();
    // Distinct headgear per caster type!
    if (spr === 'necro') {
      // Pale bone skull mask
      g.fillStyle = '#e2e8f0';
      g.beginPath();
      g.arc(x, dy - 22, 4.4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#090d16';
      g.fillRect(x - 2.5, dy - 22.5, 1.8, 1.8);
      g.fillRect(x + 0.8, dy - 22.5, 1.8, 1.8);
    } else if (spr === 'pyro') {
      // Blazing flame crest crown
      g.fillStyle = '#fde047';
      g.beginPath();
      g.moveTo(x - 4, dy - 24);
      g.lineTo(x, dy - 33);
      g.lineTo(x + 4, dy - 24);
      g.closePath();
      g.fill();
    } else if (spr === 'arcmage') {
      // Tall pointed wizard brimmed hat
      g.fillStyle = '#312e81';
      g.fillRect(x - 8, dy - 24, 16, 2.5);
      g.beginPath();
      g.moveTo(x - 5, dy - 24);
      g.lineTo(x + 2, dy - 34);
      g.lineTo(x + 5, dy - 24);
      g.closePath();
      g.fill();
    } else {
      // Frost crystal tiara
      g.fillStyle = '#bae6fd';
      g.fillRect(x - 4, dy - 25, 8, 2);
    }
    const sx = x + fDir * (wR + 2);
    const staffTop = winding ? dy - 34 : dy - 23;
    g.strokeStyle = '#92400e';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(sx, dy - 2);
    g.lineTo(sx, staffTop);
    g.stroke();
    g.fillStyle = winding ? '#ffffff' : trimC;
    g.beginPath();
    g.arc(sx, staffTop - 2, winding ? 5.2 : 3.4, 0, Math.PI * 2);
    g.fill();
  } else if (spr === 'shooter' || spr.includes('archer') || spr.includes('ranger') || e.type === 'shooter') {
    // 24. SHOOTER — Hooded marksman with dark-outlined ranger cloak, back quiver, glowing eyes & drawn recurve bow
    g.fillStyle = '#090d16';
    g.fillRect(x - 4.8, dy - 5.5 + stride * 0.4, 4.5, 5.5);
    g.fillRect(x + 0.4, dy - 5.5 - stride * 0.4, 4.5, 5.5);
    g.fillStyle = darkIron;
    g.fillRect(x - 4, dy - 5 + stride * 0.4, 3.2, 4.5);
    g.fillRect(x + 1, dy - 5 - stride * 0.4, 3.2, 4.5);
    g.fillStyle = '#090d16';
    g.fillRect(x - fDir * 7 - 2.6, dy - 22.8, 5.2, 12.2);
    g.fillStyle = '#78350f';
    g.fillRect(x - fDir * 7 - 1.8, dy - 22, 3.6, 10.6);
    g.fillStyle = '#fde047';
    g.fillRect(x - fDir * 7 - 1.8, dy - 24, 3.6, 2.2);
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x, dy - 11, rad * 0.88, rad * 0.78, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 11, rad * 0.74, rad * 0.64, 0, 0, Math.PI * 2);
    g.fill();
    // Outlined pointed hood + shadowed face + sharp eyes
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(x, dy - 19, 5.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hitFlash ? '#ffffff' : '#334155';
    g.beginPath();
    g.arc(x, dy - 19, 4.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = winding ? '#ffe066' : '#7fe0ff';
    g.fillRect(x + fDir * 1.4 - 1.5, dy - 19.5, 1.8, 1.6);
    g.fillRect(x + fDir * 1.4 + 1.0, dy - 19.5, 1.8, 1.6);
    const bx = x + fDir * 8.5;
    g.strokeStyle = '#090d16';
    g.lineWidth = 3.4;
    g.beginPath();
    g.arc(bx, dy - 13, 8, fDir > 0 ? -1.2 : Math.PI - 1.2, fDir > 0 ? 1.2 : Math.PI + 1.2);
    g.stroke();
    g.strokeStyle = '#d97706';
    g.lineWidth = 1.9;
    g.beginPath();
    g.arc(bx, dy - 13, 8, fDir > 0 ? -1.2 : Math.PI - 1.2, fDir > 0 ? 1.2 : Math.PI + 1.2);
    g.stroke();
    g.strokeStyle = winding ? '#ffe066' : '#e2e8f0';
    g.lineWidth = winding ? 1.8 : 1.1;
    g.beginPath();
    g.moveTo(x + fDir * (winding ? 2 : 6), dy - 13);
    g.lineTo(bx + fDir * (winding ? 10 : 5), dy - 13);
    g.stroke();
  } else {
    // 25. WALKER — Grounded crypt raider / shambler with dark-outlined armor, belted tunic, rimmed buckler & cleaver sword
    g.fillStyle = '#090d16';
    g.fillRect(x - 5.2, dy - 5.6 + stride * 0.4, 4.6, 5.6);
    g.fillRect(x + 0.6, dy - 5.6 - stride * 0.4, 4.6, 5.6);
    g.fillStyle = darkIron;
    g.fillRect(x - 4.4, dy - 5 + stride * 0.4, 3.2, 4.6);
    g.fillRect(x + 1.2, dy - 5 - stride * 0.4, 3.2, 4.6);
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(x, dy - 11.5, rad * 0.94, rad * 0.8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bodyCol;
    g.beginPath();
    g.ellipse(x, dy - 11.5, rad * 0.8, rad * 0.66, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#78350f';
    g.fillRect(x - rad * 0.65, dy - 9.2, rad * 1.3, 2.8);
    g.fillStyle = '#fbbf24';
    g.fillRect(x - 1.5, dy - 9.4, 3, 3.2);
    // Outlined iron cap / skull head with glowing eyes
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(x, dy - 19.5, 5.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = trimSteel;
    g.beginPath();
    g.arc(x, dy - 19.5, 4.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = winding ? '#ffe066' : '#ff5d6c';
    g.fillRect(x + fDir * 1.2 - 2, dy - 20.2, 1.8, 1.6);
    g.fillRect(x + fDir * 1.2 + 0.6, dy - 20.2, 1.8, 1.6);
    // Outlined round iron buckler
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(x - fDir * 7.5, dy - 11.5, 5.0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#64748b';
    g.beginPath();
    g.arc(x - fDir * 7.5, dy - 11.5, 3.8, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#cbd5e1';
    g.fillRect(x - fDir * 7.5 - 1, dy - 12.5, 2, 2);
    // Outlined notched blade
    g.strokeStyle = '#090d16';
    g.lineWidth = 4.0;
    g.beginPath();
    g.moveTo(x + fDir * 6, dy - 12);
    g.lineTo(x + fDir * (winding ? 11 : 15), winding ? dy - 26 : dy - 7);
    g.stroke();
    g.strokeStyle = winding ? '#ffe066' : trimSteel;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(x + fDir * 6, dy - 12);
    g.lineTo(x + fDir * (winding ? 11 : 15), winding ? dy - 26 : dy - 7);
    g.stroke();
  }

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
  const mw = hasRooms ? 110 : 86;
  const mh = hasRooms ? 70 : 54;
  const mx = screenW - mw - 8;
  const my = 46;
  const sx = mw / Math.max(1, ww);
  const sy = mh / Math.max(1, wh);

  g.save();
  // Framed themed inset chrome matching Harbor Brass / Cistern Glass / Ashen Iron / Thornmire / Relic Gold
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
  // Inner recessed map well bevel
  g.strokeStyle = 'rgba(0, 0, 0, 0.55)';
  g.strokeRect(mx + 2.5, my + 2.5, mw - 5, mh - 5);
  // Subtle theme corner accent rivets/ticks
  g.fillStyle = accent;
  g.globalAlpha = 0.72;
  g.fillRect(mx + 2, my + 2, 2, 2);
  g.fillRect(mx + mw - 4, my + 2, 2, 2);
  g.fillRect(mx + 2, my + mh - 4, 2, 2);
  g.fillRect(mx + mw - 4, my + mh - 4, 2, 2);
  g.globalAlpha = 1;

  if (hasRooms && zoneOpts?.rooms) {
    const rooms = zoneOpts.rooms;
    const corridors = zoneOpts.corridors || [];
    // Draw corridors connected to any discovered room
    for (let i = 0; i < corridors.length; i++) {
      const c = corridors[i];
      const rA = rooms.find((r) => r.id === c.fromRoomId);
      const rB = rooms.find((r) => r.id === c.toRoomId);
      if (!rA?.discovered && !rB?.discovered) continue;
      g.fillStyle = 'rgba(148, 163, 184, 0.42)';
      g.fillRect(mx + c.x * sx, my + c.y * sy, Math.max(2, c.w * sx), Math.max(2, c.h * sy));
    }
    // Draw discovered rooms with subtle role color coding
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      if (!r.discovered) continue;
      const inRoom =
        player &&
        player.x >= r.x &&
        player.x <= r.x + r.w &&
        player.y >= r.y &&
        player.y <= r.y + r.h;
      g.fillStyle =
        r.role === 'exit'
          ? 'rgba(56, 189, 248, 0.28)'
          : r.role === 'treasure'
            ? 'rgba(250, 204, 21, 0.25)'
            : r.role === 'elite'
              ? 'rgba(248, 113, 113, 0.25)'
              : r.outdoor
                ? 'rgba(52, 211, 153, 0.18)'
                : 'rgba(100, 116, 139, 0.30)';
      g.fillRect(mx + r.x * sx, my + r.y * sy, Math.max(4, r.w * sx), Math.max(4, r.h * sy));
      g.strokeStyle = inRoom ? '#ffffff' : 'rgba(203, 213, 225, 0.55)';
      g.lineWidth = inRoom ? 1.2 : 0.7;
      g.strokeRect(mx + r.x * sx, my + r.y * sy, Math.max(4, r.w * sx), Math.max(4, r.h * sy));
    }
  } else {
    // Solids / Pillars / Water
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      g.fillStyle = s.kind === 'water' || s.kind === 'chasm' || s.kind === 'basin' ? '#1d4f6e' : '#475569';
      g.fillRect(mx + s.x * sx, my + s.y * sy, Math.max(1.5, s.w * sx), Math.max(1.5, s.h * sy));
    }
  }

  // Exits
  for (let i = 0; i < exits.length; i++) {
    const ex = exits[i];
    g.fillStyle = ex.color || '#7fe0ff';
    g.fillRect(mx + ex.x * sx - 2, my + ex.y * sy - 2, 4.5, 4.5);
  }
  // Unopened chests
  for (let i = 0; i < chests.length; i++) {
    const ch = chests[i];
    if (ch.opened) continue;
    g.fillStyle = '#ffe066';
    g.fillRect(mx + ch.x * sx - 1.5, my + ch.y * sy - 1.5, 3, 3);
  }
  // Living enemies & bosses
  for (let i = 0; i < foes.length; i++) {
    const f = foes[i];
    if (f.dead) continue;
    g.fillStyle = f.type === 'boss' ? '#ff4d6d' : f.rarity >= 2 ? '#fbbf24' : '#f87171';
    const sz = f.type === 'boss' ? 4 : 2;
    g.fillRect(mx + f.x * sx - sz / 2, my + f.y * sy - sz / 2, sz, sz);
  }
  // Co-op Allies
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    g.fillStyle = '#38bdf8';
    g.fillRect(mx + a.x * sx - 2, my + a.y * sy - 2, 4, 4);
  }
  // Local Player
  if (player) {
    g.fillStyle = '#54d17a';
    g.fillRect(mx + player.x * sx - 2, my + player.y * sy - 2, 4.5, 4.5);
  }
  g.restore();
}
