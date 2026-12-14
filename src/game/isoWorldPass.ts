/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Unified 3/4 Isometric World Render Pass
 *
 * Replaces all legacy side-view parallax/PLATS/Hub/Sanctum/Boss/Raid rendering
 * with one strict Y-sorted 3/4 isometric pipeline across Dry Harbor, Astrolabe
 * Sanctum, all 11 campaign biomes, Bosses, Pinnacles, Astrolabes, Abyssal Spire,
 * Reliquary Ladder, The Cistern Reliquary Raid (Stages I–VI), Side Rooms, and Co-op.
 */

import {
  ISO_ELLIPSE_Y,
  getIsoBiomePalette,
  getCisternStageIsoPalette,
  getCisternStageAnchors,
  type IsoSolid,
  type IsoDecal,
  type IsoProp,
  type IsoDryHarborLayout,
  type IsoEndgameHubLayout,
  type WorldPos
} from './isoWorld';
import {
  drawIsoShadow,
  drawIsoArenaFloor,
  drawIsoSolid,
  drawIsoProp,
  drawIsoPlayer,
  drawIsoNpc,
  drawIsoEnemy,
  drawIsoTelegraphCircle,
  drawIsoRisingFlood,
  type IsoDrawable
} from './isoRenderer';
import { ENEMY_RARITY_META, type EnemyRarity } from './enemyDefs';
import { ENEMY_MODIFIERS } from './draftSystem';
import { PINNACLE_BOSSES } from './endgameSystem';
import { getTitleById } from './raidAndTriumphs';
import { MAX_LEVEL } from './skillWeb';
import { MINION_BLUEPRINTS, type MinionArchetypeId } from './summonerAndDefenses';
import { drawMinion } from './pixelArt';
import { drawPinnacleBossArt } from './pixelBossSprites';
import { drawDetailedEnemyArt } from './pixelEnemySprites';
import { drawBossArenaObjects, drawBossConstruct } from './bossEncounters';
import {
  drawCisternOracle,
  drawCisternMonumentArchitecture,
  drawCisternMonumentBoss,
  drawCisternMonumentEnemy
} from './cisternMonumentRenderer';

export interface IsoWorldPassContext {
  g: CanvasRenderingContext2D;
  W: number;
  H: number;
  WW: number;
  WH: number;
  S: any;
  P: any;
  hero: any;
  meta: any;
  ST: any;
  SOLIDS: IsoSolid[];
  ISO_DECALS: IsoDecal[];
  ISO_PROPS: IsoProp[];
  HUB_ISO: IsoDryHarborLayout;
  ENDGAME_HUB_ISO: IsoEndgameHubLayout;
  foes: any[];
  minions: any[];
  drops: any[];
  hazards: any[];
  poisonClouds: any[];
  bossArenaObjs: any[];
  deathAnims: any[];
  lvlPulses: any[];
  mpClient: any;
  rainDef: any;
  shakeT: number;
  shakeMag: number;
  lastFrameDt: number;
  recallActive: boolean;
  recallChannelT: number;
  RECALL_DURATION: number;
  menuHidden: boolean;
  RAR: any[];
  label: (action: string) => string;
  box: (x: number, y: number, w: number, h: number, col: string) => void;
  text: (s: string, x: number, y: number, col?: string, align?: CanvasTextAlign) => void;
  has: (e: any, st: string) => boolean;
  hasU: (id: string) => boolean;
  rnd: (a: number, b: number) => number;
  clamp: (v: number, lo: number, hi: number) => number;
  currentZoneId: () => string;
  getCisternStageLayout: (stage: number, segmentId?: string) => any;
  drawActiveAuraVfx: (x: number, y: number, auras: string[], t: number) => void;
  drawCisternAndReliquaryWorld: (g: CanvasRenderingContext2D) => void;
  drawCisternSymbolGlyph?: (g: CanvasRenderingContext2D, sym: any, x: number, y: number, sz: number, glow: number, dim: boolean) => void;
  isNpcQuestReady?: (npcId: string) => boolean;
  isQuestSystemUnlocked?: (sys: string) => boolean;
}

export interface IsoWorldPassResult {
  cam: number;
  camY: number;
  camZoom: number;
  big: any;
}

// Smooth exponential camera damping state (snaps cleanly on zone/mode/arena size changes)
let smoothCamX = 0;
let smoothCamY = 0;
let smoothZoom = 1;
let lastCamKey = '';
let camVistaGraceT = 0;

function drawIsoPortalGate(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  col: string,
  t: number,
  labelStr: string,
  subStr?: string,
  locked = false,
  textFn?: (s: string, x: number, y: number, col?: string, align?: CanvasTextAlign) => void
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  drawIsoShadow(g, rx, ry + 2, radius + 3, 0, 0.45);
  g.save();
  // Ground pedestal ring
  g.fillStyle = '#192132';
  g.beginPath();
  g.ellipse(rx, ry, radius + 4, (radius + 4) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = locked ? '#64748b' : col;
  g.lineWidth = 1.6;
  g.stroke();

  // Vertical isometric stone arch + swirling vortex
  const archW = Math.round(radius * 1.45);
  const archH = Math.round(radius * 1.65);
  g.fillStyle = '#334155';
  g.fillRect(rx - archW / 2 - 4, ry - archH, 5, archH);
  g.fillRect(rx + archW / 2 - 1, ry - archH, 5, archH);
  g.fillStyle = '#475569';
  g.fillRect(rx - archW / 2 - 5, ry - archH - 4, archW + 10, 6);

  if (!locked) {
    const pulse = 0.65 + Math.sin(t * 4.5 + rx * 0.05) * 0.25;
    const vg = g.createRadialGradient(rx, ry - archH * 0.48, 2, rx, ry - archH * 0.48, archH * 0.56);
    vg.addColorStop(0, '#ffffff');
    vg.addColorStop(0.32, col);
    vg.addColorStop(1, 'rgba(8, 12, 24, 0.08)');
    g.globalAlpha = pulse;
    g.fillStyle = vg;
    g.beginPath();
    g.ellipse(rx, ry - archH * 0.48, archW * 0.46, archH * 0.46, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 0.85;
    g.strokeStyle = col;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(rx, ry - archH * 0.48, archW * 0.34, t * 2.4, t * 2.4 + Math.PI * 1.45);
    g.stroke();
  } else {
    g.fillStyle = 'rgba(15,23,42,0.75)';
    g.fillRect(rx - archW / 2 + 1, ry - archH + 2, archW - 2, archH - 2);
  }
  g.restore();

  if (textFn) {
    textFn(labelStr, rx, ry - archH - 10, locked ? '#94a3b8' : col, 'center');
    if (subStr) {
      textFn(subStr, rx, ry + Math.round(radius * ISO_ELLIPSE_Y) + 11, '#dbe4ff', 'center');
    }
  }
}

function drawIsoChest(
  g: CanvasRenderingContext2D,
  c: any,
  t: number,
  near: boolean,
  useKey: string,
  textFn: (s: string, x: number, y: number, col?: string, align?: CanvasTextAlign) => void
): void {
  const rx = Math.round(c.x);
  const ry = Math.round(c.y);
  drawIsoShadow(g, rx, ry + 1, 15, 0, 0.5);
  const isSoul = Boolean(c.soulCache);
  const isRare = Boolean(c.rare);
  const open = Boolean(c.opened);
  const woodFront = open ? '#334155' : isSoul ? '#0f5c56' : isRare ? '#6b3410' : '#5c2d0c';
  const woodDark = open ? '#1e293b' : isSoul ? '#093d39' : isRare ? '#452008' : '#3d1d06';
  const bandCol = open ? '#64748b' : isSoul ? '#5eead4' : isRare ? '#fbbf24' : '#b45309';
  const trimCol = open ? '#94a3b8' : isSoul ? '#9bf2ea' : isRare ? '#fde047' : '#fbbf24';

  g.save();
  // Ground aura ring when unopened
  if (!open) {
    g.globalAlpha = 0.3 + Math.sin(t * 4.5 + rx) * 0.14;
    g.strokeStyle = trimCol;
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(rx, ry + 1, 17, 17 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  }

  // Isometric base plinth & right bevel side
  g.fillStyle = woodDark;
  g.beginPath();
  g.moveTo(rx - 13, ry - 9);
  g.lineTo(rx + 13, ry - 9);
  g.lineTo(rx + 15, ry - 1);
  g.lineTo(rx + 10, ry + 3);
  g.lineTo(rx - 10, ry + 3);
  g.lineTo(rx - 15, ry - 1);
  g.closePath();
  g.fill();

  // Walnut / Teal / Slate wooden front face with plank grooves
  g.fillStyle = woodFront;
  g.fillRect(rx - 12, ry - 10, 24, 11);
  g.fillStyle = 'rgba(0,0,0,0.24)';
  g.fillRect(rx - 12, ry - 5, 24, 1);
  g.fillRect(rx + 7, ry - 10, 5, 11);

  // Twin vertical metal strap bands
  g.fillStyle = bandCol;
  g.fillRect(rx - 9, ry - 10, 3, 12);
  g.fillRect(rx + 6, ry - 10, 3, 12);

  if (open) {
    // Interior treasure glow & open hinged lid tilted back
    g.fillStyle = isSoul ? 'rgba(94,234,212,0.35)' : 'rgba(253,224,71,0.3)';
    g.fillRect(rx - 10, ry - 12, 20, 4);
    g.fillStyle = woodDark;
    g.beginPath();
    g.moveTo(rx - 13, ry - 12);
    g.lineTo(rx + 13, ry - 12);
    g.lineTo(rx + 10, ry - 20);
    g.lineTo(rx - 10, ry - 20);
    g.closePath();
    g.fill();
    g.strokeStyle = bandCol;
    g.lineWidth = 1.2;
    g.stroke();
  } else {
    // Vaulted arched 3/4 lid with brass/silver clasp & keyhole
    g.fillStyle = woodFront;
    g.beginPath();
    g.moveTo(rx - 14, ry - 10);
    g.quadraticCurveTo(rx, ry - 20, rx + 14, ry - 10);
    g.closePath();
    g.fill();
    g.fillStyle = woodDark;
    g.beginPath();
    g.moveTo(rx + 6, ry - 14);
    g.quadraticCurveTo(rx + 12, ry - 13, rx + 14, ry - 10);
    g.lineTo(rx + 6, ry - 10);
    g.closePath();
    g.fill();

    // Arched strap ribs
    g.strokeStyle = bandCol;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(rx - 8, ry - 10);
    g.quadraticCurveTo(rx - 7, ry - 16, rx - 5, ry - 14);
    g.moveTo(rx + 8, ry - 10);
    g.quadraticCurveTo(rx + 7, ry - 16, rx + 5, ry - 14);
    g.stroke();

    // Lid rim & front keyhole clasp
    g.fillStyle = trimCol;
    g.fillRect(rx - 14, ry - 11, 28, 2);
    g.fillStyle = trimCol;
    g.fillRect(rx - 3, ry - 10, 6, 6);
    g.fillStyle = '#0f172a';
    g.fillRect(rx - 1, ry - 8, 2, 3);
  }
  g.restore();

  if (!open && near) {
    textFn(`${isSoul ? 'SOUL CACHE' : isRare ? 'RARE CHEST' : 'CHEST'} [${useKey}]`, rx, ry - 24, trimCol, 'center');
  }
}

function drawIsoShrine(
  g: CanvasRenderingContext2D,
  sec: any,
  t: number,
  near: boolean,
  useKey: string,
  textFn: (s: string, x: number, y: number, col?: string, align?: CanvasTextAlign) => void
): void {
  const rx = Math.round(sec.x);
  const ry = Math.round(sec.y);
  const bob = Math.sin(t * 3.4 + rx * 0.1) * 2.5;
  const pulse = 0.55 + 0.45 * Math.sin(t * 4.5 + ry * 0.05);
  drawIsoShadow(g, rx, ry + 2, 18, 0, 0.52);

  g.save();
  // Carved ground rune ellipse beneath octagonal basalt dais
  g.strokeStyle = `rgba(217, 70, 239, ${(0.35 + 0.35 * pulse).toFixed(2)})`;
  g.lineWidth = 1.6;
  g.beginPath();
  g.ellipse(rx, ry + 2, 22, 22 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.stroke();

  // Stepped octagonal basalt dais
  g.fillStyle = '#1e1b4b';
  g.beginPath();
  g.ellipse(rx, ry, 16, 16 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#312e81';
  g.beginPath();
  g.ellipse(rx, ry - 4, 13, 13 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#8b5cf6';
  g.lineWidth = 1.2;
  g.stroke();

  // Central carved obsidian plinth + gold bands
  g.fillStyle = '#17153b';
  g.fillRect(rx - 7, ry - 18, 14, 14);
  g.fillStyle = '#312e81';
  g.fillRect(rx - 6, ry - 18, 5, 14);
  g.fillStyle = '#d4a84f';
  g.fillRect(rx - 8, ry - 19, 16, 2);

  // Twin arched obsidian/gold horns flanking levitating crystal
  g.strokeStyle = '#6366f1';
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(rx - 7, ry - 16);
  g.quadraticCurveTo(rx - 15, ry - 28, rx - 9, ry - 38);
  g.moveTo(rx + 7, ry - 16);
  g.quadraticCurveTo(rx + 15, ry - 28, rx + 9, ry - 38);
  g.stroke();
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(rx - 9, ry - 38);
  g.lineTo(rx - 11, ry - 41);
  g.moveTo(rx + 9, ry - 38);
  g.lineTo(rx + 11, ry - 41);
  g.stroke();

  // Radial crystal bloom
  const cy = ry - 31 + bob;
  const glow = g.createRadialGradient(rx, cy, 2, rx, cy, 22);
  glow.addColorStop(0, 'rgba(240, 171, 252, 0.72)');
  glow.addColorStop(0.55, 'rgba(168, 85, 247, 0.28)');
  glow.addColorStop(1, 'rgba(168, 85, 247, 0)');
  g.fillStyle = glow;
  g.beginPath();
  g.arc(rx, cy, 22, 0, Math.PI * 2);
  g.fill();

  // Faceted levitating diamond crystal
  g.fillStyle = '#e879f9';
  g.beginPath();
  g.moveTo(rx, cy - 10);
  g.lineTo(rx + 7, cy);
  g.lineTo(rx, cy + 10);
  g.lineTo(rx - 7, cy);
  g.closePath();
  g.fill();
  g.fillStyle = '#fdf4ff';
  g.beginPath();
  g.moveTo(rx, cy - 9);
  g.lineTo(rx + 3, cy - 1);
  g.lineTo(rx, cy + 6);
  g.lineTo(rx - 2, cy - 1);
  g.closePath();
  g.fill();

  // Orbiting arcane motes
  for (let m = 0; m < 2; m++) {
    const a = t * 2.6 + m * Math.PI;
    const mx = rx + Math.cos(a) * 13;
    const my = cy + Math.sin(a) * 5;
    g.fillStyle = '#fde047';
    g.beginPath();
    g.arc(mx, my, 1.8, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();

  if (near) textFn(`SHRINE [${useKey}]`, rx, ry - 48, '#e879f9', 'center');
}

function drawIsoDrop(
  g: CanvasRenderingContext2D,
  d: any,
  t: number,
  near: boolean,
  midNear: boolean,
  useKey: string,
  RAR: any[],
  textFn: (s: string, x: number, y: number, col?: string, align?: CanvasTextAlign) => void
): void {
  const rx = Math.round(d.x);
  const ry = Math.round(d.y);
  const bob = Math.sin(t * 4.8 + rx * 0.17 + ry * 0.09) * 1.6;
  const rarIdx = d.item ? Math.min(RAR.length - 1, Math.max(0, d.item.rar || 0)) : 0;
  const isExotic = Boolean(d.item && (d.item.rar === 5 || d.item.exotic || d.item.base === 'yamato'));
  const isSet = Boolean(d.kind === 'set' || d.item?.setId);
  const col =
    d.kind === 'gold'
      ? '#ffe066'
      : d.kind === 'orb' || d.kind === 'vow'
        ? '#7fe0ff'
        : d.kind === 'gem'
          ? '#c084fc'
          : d.kind === 'brand' || d.kind === 'flux'
            ? '#f472b6'
            : d.kind === 'key' || d.kind === 'astrolabe'
              ? '#d4a84f'
              : d.kind === 'jewel'
                ? '#38bdf8'
                : isSet
                  ? '#4ade80'
                  : isExotic
                    ? '#ff5cd6'
                    : RAR[rarIdx]?.c || '#e2e8f0';

  drawIsoShadow(g, rx, ry, isExotic ? 9 : 7, 1.5 + bob * 0.5, 0.44);
  g.save();

  // Vertical loot beam & ground halo for Rare / Unique / Exotic / Gems / Keys / Sets / Brands (never clutter Magic rar < 3)
  const showBeam =
    isExotic ||
    isSet ||
    (d.item && d.item.rar >= 3) ||
    d.kind === 'gem' ||
    d.kind === 'brand' ||
    d.kind === 'key' ||
    d.kind === 'jewel' ||
    d.kind === 'astrolabe';
  if (showBeam) {
    const beamH = isExotic ? 72 : isSet || d.item?.rar >= 4 ? 54 : d.item?.rar >= 3 ? 42 : 30;
    const beamW = isExotic ? 12 : d.item?.rar >= 3 ? 7 : 5;
    const bg = g.createLinearGradient(rx, ry, rx, ry - beamH);
    bg.addColorStop(0, col);
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = isExotic ? 0.58 + Math.sin(t * 8) * 0.16 : 0.34;
    g.fillStyle = bg;
    g.fillRect(rx - beamW / 2, ry - beamH, beamW, beamH);
    g.globalAlpha = 0.78;
    g.strokeStyle = isExotic ? '#ffd166' : col;
    g.lineWidth = isExotic ? 1.5 : 1.15;
    g.beginPath();
    const rRing = isExotic ? 13 : 9;
    g.ellipse(rx, ry, rRing, rRing * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();
  }

  // Bespoke 3/4 isometric drop silhouette by kind / equipment slot
  const cy = Math.round(ry - 6 - bob);
  g.globalAlpha = 1;
  g.lineWidth = 1.25;
  g.strokeStyle = '#090b12';

  const slot = String(d.item?.slot || '').toLowerCase();
  const base = String(d.item?.base || d.item?.name || '').toLowerCase();

  if (d.kind === 'gold') {
    // Stacked gleaming gold coins on the stone floor
    const coins = [
      { ox: -3, oy: 2 },
      { ox: 3, oy: 2.5 },
      { ox: 0, oy: 0 },
      { ox: 0.5, oy: -2.5 }
    ];
    coins.forEach((c) => {
      g.fillStyle = '#d97706';
      g.beginPath();
      g.ellipse(rx + c.ox, cy + c.oy + 1.5, 4.2, 2.4, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#fde047';
      g.beginPath();
      g.ellipse(rx + c.ox, cy + c.oy, 4.2, 2.3, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    });
    g.fillStyle = '#ffffff';
    g.fillRect(rx - 1, cy - 3.5, 2, 1.5);
  } else if (d.kind === 'orb' || d.kind === 'vow' || d.kind === 'flux') {
    // Faceted alchemical crafting orb in brass collar
    g.fillStyle = '#b48a46';
    g.beginPath();
    g.ellipse(rx, cy + 4, 5.5, 2.5, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    const og = g.createRadialGradient(rx - 2, cy - 2, 1, rx, cy, 6.2);
    og.addColorStop(0, '#ffffff');
    og.addColorStop(0.35, col);
    og.addColorStop(1, '#1e293b');
    g.fillStyle = og;
    g.beginPath();
    g.arc(rx, cy, 5.8, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.strokeStyle = '#fef3c7';
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(rx, cy, 6.2, 2.2, -0.35, 0, Math.PI * 2);
    g.stroke();
  } else if (d.kind === 'gem' || d.kind === 'jewel') {
    // Cut hexagonal arcane jewel / skill gem with crisp facet shine
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(rx, cy - 6.5);
    g.lineTo(rx + 5.5, cy - 2);
    g.lineTo(rx + 4, cy + 4.5);
    g.lineTo(rx, cy + 6.5);
    g.lineTo(rx - 4, cy + 4.5);
    g.lineTo(rx - 5.5, cy - 2);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.65)';
    g.beginPath();
    g.moveTo(rx, cy - 5.5);
    g.lineTo(rx + 3.2, cy - 1.5);
    g.lineTo(rx, cy + 1);
    g.lineTo(rx - 3.2, cy - 1.5);
    g.closePath();
    g.fill();
  } else if (d.kind === 'key') {
    // Gilded relic vault key angled in 3/4 space
    g.save();
    g.translate(rx, cy);
    g.rotate(-0.55);
    g.fillStyle = '#fbbf24';
    g.beginPath();
    g.arc(-4.5, 0, 3.6, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#0f172a';
    g.beginPath();
    g.arc(-4.5, 0, 1.4, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fde047';
    g.fillRect(-1, -1.4, 9, 2.8);
    g.strokeRect(-1, -1.4, 9, 2.8);
    g.fillRect(4.5, 1.4, 1.8, 3);
    g.fillRect(7, 1.4, 1.8, 2.2);
    g.restore();
  } else if (d.kind === 'brand') {
    // Wax-sealed sigil scroll / sanctum brand
    g.fillStyle = '#fef3c7';
    g.beginPath();
    g.roundRect(rx - 5.5, cy - 5, 11, 10, 2);
    g.fill();
    g.stroke();
    g.fillStyle = col;
    g.beginPath();
    g.arc(rx, cy, 3, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(rx - 1, cy - 1, 2, 2);
  } else if (d.kind === 'astrolabe') {
    // Spinning brass astrolabe armillary rings
    g.strokeStyle = '#fbbf24';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(rx, cy, 6.2, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.ellipse(rx, cy, 6.2, 2.6, t * 1.4, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#7fe0ff';
    g.beginPath();
    g.arc(rx, cy, 2.2, 0, Math.PI * 2);
    g.fill();
  } else if (slot === 'main' || slot === 'weapon') {
    // Weapon drops: bow, staff/sceptre, axe/mace, or sword/katana
    if (base.includes('bow')) {
      g.strokeStyle = '#92400e';
      g.lineWidth = 2.6;
      g.beginPath();
      g.arc(rx - 2, cy, 7.5, -Math.PI * 0.42, Math.PI * 0.42);
      g.stroke();
      g.strokeStyle = col;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(rx - 2, cy, 7.5, -Math.PI * 0.4, Math.PI * 0.4);
      g.stroke();
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(rx + 0.2, cy - 7);
      g.lineTo(rx + 0.2, cy + 7);
      g.stroke();
    } else if (base.includes('staff') || base.includes('wand') || base.includes('sceptre')) {
      g.strokeStyle = '#090b12';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(rx - 6, cy + 6);
      g.lineTo(rx + 5, cy - 5);
      g.stroke();
      g.strokeStyle = '#a16207';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(rx - 6, cy + 6);
      g.lineTo(rx + 5, cy - 5);
      g.stroke();
      g.fillStyle = col;
      g.beginPath();
      g.arc(rx + 5.5, cy - 5.5, 3.6, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = '#ffffff';
      g.fillRect(rx + 4.5, cy - 6.8, 1.8, 1.8);
    } else if (base.includes('axe') || base.includes('hammer') || base.includes('mace')) {
      g.strokeStyle = '#090b12';
      g.lineWidth = 3.8;
      g.beginPath();
      g.moveTo(rx - 6, cy + 6);
      g.lineTo(rx + 4, cy - 4);
      g.stroke();
      g.strokeStyle = '#92400e';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(rx - 6, cy + 6);
      g.lineTo(rx + 4, cy - 4);
      g.stroke();
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(rx + 1, cy - 6.5);
      g.lineTo(rx + 7.5, cy - 2);
      g.lineTo(rx + 4.5, cy + 3);
      g.lineTo(rx, cy - 1);
      g.closePath();
      g.fill();
      g.stroke();
    } else {
      // Sword / Greatsword / Yamato Katana / Dagger
      const bladeCol = isExotic && base.includes('yamato') ? '#bae6fd' : col;
      g.save();
      g.translate(rx, cy);
      g.rotate(-0.72);
      // Blade
      g.fillStyle = bladeCol;
      g.beginPath();
      g.moveTo(-2, -1.6);
      g.lineTo(9.5, -1.4);
      g.lineTo(12, 0);
      g.lineTo(9.5, 1.6);
      g.lineTo(-2, 1.6);
      g.closePath();
      g.fill();
      g.stroke();
      // Fuller glint
      g.fillStyle = '#ffffff';
      g.fillRect(0, -0.7, 8, 1);
      // Crossguard & hilt
      g.fillStyle = isExotic ? '#ffd166' : '#cbd5e1';
      g.fillRect(-3.4, -3.6, 2.2, 7.2);
      g.strokeRect(-3.4, -3.6, 2.2, 7.2);
      g.fillStyle = '#52525b';
      g.fillRect(-7.5, -1.2, 4.2, 2.4);
      g.strokeRect(-7.5, -1.2, 4.2, 2.4);
      g.restore();
    }
  } else if (slot === 'off') {
    // Heater shield / arcane focus
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(rx - 5.5, cy - 5.5);
    g.lineTo(rx + 5.5, cy - 5.5);
    g.lineTo(rx + 5, cy + 1);
    g.lineTo(rx, cy + 6.5);
    g.lineTo(rx - 5, cy + 1);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#fef3c7';
    g.beginPath();
    g.arc(rx, cy - 1, 2, 0, Math.PI * 2);
    g.fill();
  } else if (slot === 'helm') {
    // Plumed knight helmet
    g.fillStyle = col;
    g.beginPath();
    g.arc(rx, cy - 1, 5.5, Math.PI, 0);
    g.lineTo(rx + 5.5, cy + 4.5);
    g.lineTo(rx - 5.5, cy + 4.5);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#0f172a';
    g.fillRect(rx - 3.5, cy, 7, 1.8);
    g.fillStyle = '#ffffff';
    g.fillRect(rx - 2, cy - 4.5, 3, 1.5);
  } else if (slot === 'body' || slot === 'chest' || slot === 'armor') {
    // Cuirass breastplate with pauldrons
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(rx - 6.5, cy - 4.5);
    g.lineTo(rx - 2.5, cy - 5.5);
    g.lineTo(rx + 2.5, cy - 5.5);
    g.lineTo(rx + 6.5, cy - 4.5);
    g.lineTo(rx + 5, cy + 5);
    g.lineTo(rx, cy + 6.5);
    g.lineTo(rx - 5, cy + 5);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.4)';
    g.fillRect(rx - 3, cy - 3.5, 2.5, 6);
  } else if (slot === 'boots' || slot === 'feet') {
    // Pair of cuffed greave boots
    g.fillStyle = col;
    g.fillRect(rx - 6, cy - 4, 4.5, 8.5);
    g.strokeRect(rx - 6, cy - 4, 4.5, 8.5);
    g.fillRect(rx + 1, cy - 3, 4.5, 8.5);
    g.strokeRect(rx + 1, cy - 3, 4.5, 8.5);
    g.fillRect(rx - 6, cy + 2, 6.5, 3);
    g.fillRect(rx + 1, cy + 3, 6.5, 3);
  } else if (slot === 'gloves' || slot === 'hands') {
    // Gauntlet pair
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(rx - 6, cy - 3.5, 5, 7, 1.5);
    g.roundRect(rx + 1, cy - 2.5, 5, 7, 1.5);
    g.fill();
    g.stroke();
  } else if (slot === 'cape' || slot === 'back') {
    // Draped cloak with clasp
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(rx - 4, cy - 5);
    g.lineTo(rx + 4, cy - 5);
    g.lineTo(rx + 6.5, cy + 5.5);
    g.lineTo(rx, cy + 4);
    g.lineTo(rx - 6.5, cy + 5.5);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#fde047';
    g.beginPath();
    g.arc(rx, cy - 4, 2, 0, Math.PI * 2);
    g.fill();
  } else if (slot === 'ring') {
    // Gold/rarity signet ring with inset stone
    g.strokeStyle = '#fde047';
    g.lineWidth = 2.4;
    g.beginPath();
    g.ellipse(rx, cy + 1, 5, 3.6, 0, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = col;
    g.beginPath();
    g.arc(rx, cy - 3, 2.8, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#090b12';
    g.lineWidth = 1;
    g.stroke();
  } else if (slot === 'amulet' || slot === 'neck') {
    // Chained pendant amulet
    g.strokeStyle = '#fde047';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(rx, cy - 2, 4.2, Math.PI, 0);
    g.stroke();
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(rx, cy - 1);
    g.lineTo(rx + 4, cy + 2.5);
    g.lineTo(rx, cy + 6.5);
    g.lineTo(rx - 4, cy + 2.5);
    g.closePath();
    g.fill();
    g.strokeStyle = '#090b12';
    g.lineWidth = 1.1;
    g.stroke();
  } else if (slot === 'belt') {
    // War-belt with metal buckle
    g.fillStyle = col;
    g.beginPath();
    g.roundRect(rx - 6.5, cy - 2.5, 13, 5.5, 1.5);
    g.fill();
    g.stroke();
    g.fillStyle = '#fde047';
    g.fillRect(rx - 2, cy - 2.5, 4, 5.5);
    g.strokeRect(rx - 2, cy - 2.5, 4, 5.5);
  } else if (slot === 'flask') {
    // Alchemy flask bottle
    g.fillStyle = '#cbd5e1';
    g.fillRect(rx - 2, cy - 6.5, 4, 3);
    g.strokeRect(rx - 2, cy - 6.5, 4, 3);
    g.fillStyle = col;
    g.beginPath();
    g.arc(rx, cy + 1, 5, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(rx - 2.5, cy - 1, 1.6, 2.5);
  } else {
    // Fallback satchel / relic crystal
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(rx, cy - 5.5);
    g.lineTo(rx + 5.5, cy);
    g.lineTo(rx, cy + 4.8);
    g.lineTo(rx - 5.5, cy);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(rx - 1, cy - 3.2, 2, 2);
  }
  g.restore();

  const ilvlTag = d.item?.ilvl && (d.item.rar >= 2 || isExotic || isSet) ? ` iLv${d.item.ilvl}` : '';
  if (near) {
    const nm =
      d.kind === 'gold'
        ? `${d.amt || 1}g`
        : d.label || d.item?.name || (d.kind || 'LOOT').toUpperCase();
    textFn(`${nm}${ilvlTag} [${useKey}]`, rx, ry - 19, col, 'center');
  } else if (midNear && (isExotic || isSet || (d.item && d.item.rar >= 3))) {
    const nm = d.label || d.item?.name || 'RELIC';
    textFn(`${isExotic ? '★ ' : ''}${nm}${ilvlTag}`, rx, ry - 18, col, 'center');
  }
}

export function renderIsoWorldPass(ctx: IsoWorldPassContext): IsoWorldPassResult {
  const {
    g,
    W,
    H,
    WW,
    WH,
    S,
    P,
    hero,
    meta,
    ST,
    SOLIDS,
    ISO_DECALS,
    ISO_PROPS,
    HUB_ISO,
    ENDGAME_HUB_ISO,
    foes,
    minions,
    drops,
    hazards,
    poisonClouds,
    bossArenaObjs,
    deathAnims,
    lvlPulses,
    mpClient,
    rainDef,
    shakeT,
    shakeMag,
    lastFrameDt,
    recallActive,
    recallChannelT,
    RECALL_DURATION,
    menuHidden,
    RAR,
    label,
    box,
    text,
    has,
    hasU,
    rnd,
    clamp,
    currentZoneId,
    getCisternStageLayout,
    drawActiveAuraVfx,
    drawCisternAndReliquaryWorld,
    drawCisternSymbolGlyph,
    isNpcQuestReady,
    isQuestSystemUnlocked
  } = ctx;

  // 1. Determine locked 3/4 biome palette (each Cistern wing has its own distinct architectural palette!)
  const biomeKey =
    S.mode === 'hub'
      ? 'dry_harbor'
      : S.mode === 'endgame_hub'
        ? 'astrolabe_sanctum'
        : S.cisternRaid || S.reliquaryArena
          ? 'cistern_raid'
          : S.region || 'dry_harbor';
  const isoPal =
    S.mode === 'run' && S.cisternRaid
      ? getCisternStageIsoPalette(S.cisternRaid.stage)
      : getIsoBiomePalette(biomeKey);

  // Fill outer canvas with biome void background
  g.fillStyle = isoPal.voidBg;
  g.fillRect(0, 0, W, H);

  // 2. Compute true 2D isometric camera (X & Y centered on focus target)
  const shakeOx = shakeT > 0 ? Math.round(rnd(-shakeMag, shakeMag)) : 0;
  const shakeOy = shakeT > 0 ? Math.round(rnd(-shakeMag, shakeMag)) : 0;
  let focusX = P ? P.x : WW * 0.5;
  let focusY = P ? P.y : WH * 0.5;

  // Observer Camera inside The Cistern Reliquary when downed
  if (S.cisternRaid && P && P.downed && mpClient.inRoom) {
    const zId = currentZoneId();
    const livingAlly = Object.values(mpClient.remotePlayers).find(
      (rp: any) => rp.zoneId === zId && !rp.downed && rp.hp > 0
    ) as any;
    if (livingAlly) {
      focusX = livingAlly.x;
      focusY = livingAlly.y;
    }
  }

  // Pinnacle boss cinematic pan
  if (S.cinematic && S.cinematic.t > 0 && P) {
    const pbFoe = foes.find((f) => f.pinnacleBossId);
    if (pbFoe) {
      const prog = clamp((S.cinematic.max - S.cinematic.t) / S.cinematic.max, 0, 1);
      const pan = prog < 0.25 ? prog / 0.25 : prog > 0.82 ? (1 - prog) / 0.18 : 1;
      focusX = P.x + (pbFoe.x - P.x) * pan;
      focusY = P.y + (pbFoe.y - P.y) * pan;
    }
  }

  const isCisternWorld = Boolean(S.mode === 'run' && S.cisternRaid);
  const cisternLayout = isCisternWorld ? getCisternStageLayout(S.cisternRaid.stage, S.cisternRaid.segmentId) : null;
  let targetZoom = isCisternWorld && cisternLayout?.cameraZoom ? Math.max(0.68, cisternLayout.cameraZoom) : 1;

  // Subtle combat zoom-in during active non-vista run encounters so combat reads larger & punchier
  const hasLiveCombatFoes =
    S.mode === 'run' &&
    foes.some((f) => !f.dead && f.type !== 'dummy' && (!f.raidWaitingPull || S.cisternRaid?.pullState === 'active'));
  if (hasLiveCombatFoes && !S.cisternRaid?.vista && !S.cisternRaid?.entryCutscene && !S.cinematic) {
    targetZoom = Math.min(1.06, targetZoom * 1.05);
  }

  const dtCam = clamp(lastFrameDt || 0.016, 0.001, 0.05);
  if (camVistaGraceT > 0) camVistaGraceT = Math.max(0, camVistaGraceT - dtCam);

  // Scripted Cistern Opening Descent Cutscene -> Vista Camera Composition -> Boss Seal Stare
  const ec = isCisternWorld ? S.cisternRaid?.entryCutscene : null;
  const activeVista = isCisternWorld ? S.cisternRaid?.vista : null;
  const isBossStare = Boolean(isCisternWorld && S.cisternRaid?.pullState === 'countdown' && P);
  if (ec && P) {
    const p = clamp(ec.t / Math.max(0.1, ec.maxT || 1.95), 0, 1);
    const ease = p * p * (3 - 2 * p);
    focusX = P.x + 84 * ease;
    focusY = P.y - 16 * ease;
    targetZoom = clamp(0.92 - 0.10 * ease, 0.68, 1.0);
    camVistaGraceT = 1.4;
  } else if (activeVista && P) {
    const p = clamp(activeVista.t / Math.max(0.1, activeVista.maxT), 0, 1);
    const easeInOut = (u: number) => u * u * (3 - 2 * u);
    const weight = p < 0.22 ? easeInOut(p / 0.22) : p > 0.78 ? easeInOut((1 - p) / 0.22) : 1;
    focusX = P.x + (activeVista.targetX - P.x) * weight;
    focusY = P.y + (activeVista.targetY - P.y) * weight;
    targetZoom = clamp(targetZoom + (activeVista.zoomDelta || -0.14) * weight, 0.56, 1.0);
    camVistaGraceT = 1.4;
  } else if (isBossStare && P) {
    const stareBoss = foes.find((f) => (f.type === 'boss' || !!f.reliquaryBossId) && !f.dead);
    if (stareBoss) {
      const sp = clamp(1 - (S.cisternRaid.pullCountdown || 0) / 2.1, 0, 1);
      const ease = sp * sp * (3 - 2 * sp);
      const w = sp < 0.28 ? ease / 0.28 : sp > 0.86 ? (1 - sp) / 0.14 : 1;
      focusX = P.x + (stareBoss.x - P.x) * 0.58 * clamp(w, 0, 1);
      focusY = P.y + (stareBoss.y - P.y) * 0.42 * clamp(w, 0, 1);
      targetZoom = clamp(targetZoom * (1 + 0.08 * clamp(w, 0, 1)), 0.68, 0.94);
      camVistaGraceT = 1.1;
    }
  }

  const camKey = `${S.mode}|${S.room || 0}|${S.cisternRaid?.stage || 0}|${S.cisternRaid?.segmentId || ''}|${WW}x${WH}`;
  const isCinematicCam = Boolean(ec || activeVista || isBossStare || camVistaGraceT > 0);
  const zoomAlpha = 1 - Math.exp(-(isCinematicCam ? 4.8 : 7.5) * dtCam);
  const posAlpha = 1 - Math.exp(-(isCinematicCam ? 4.6 : 12.5) * dtCam);
  if (camKey !== lastCamKey || !Number.isFinite(smoothCamX) || !Number.isFinite(smoothCamY)) {
    lastCamKey = camKey;
    smoothZoom = targetZoom;
    const initViewW = W / smoothZoom;
    const initViewH = H / smoothZoom;
    smoothCamX = WW <= initViewW ? (WW - initViewW) * 0.5 : clamp(focusX - initViewW * 0.5, 0, Math.max(0, WW - initViewW));
    smoothCamY = WH <= initViewH ? (WH - initViewH) * 0.5 : clamp(focusY - initViewH * 0.52, 0, Math.max(0, WH - initViewH));
  } else {
    smoothZoom += (targetZoom - smoothZoom) * zoomAlpha;
    const curViewW = W / smoothZoom;
    const curViewH = H / smoothZoom;
    const desiredCamX = WW <= curViewW ? (WW - curViewW) * 0.5 : clamp(focusX - curViewW * 0.5, 0, Math.max(0, WW - curViewW));
    const desiredCamY = WH <= curViewH ? (WH - curViewH) * 0.5 : clamp(focusY - curViewH * 0.52, 0, Math.max(0, WH - curViewH));
    if (!isCinematicCam && Math.hypot(desiredCamX - smoothCamX, desiredCamY - smoothCamY) > 260) {
      smoothCamX = desiredCamX;
      smoothCamY = desiredCamY;
    } else {
      smoothCamX += (desiredCamX - smoothCamX) * posAlpha;
      smoothCamY += (desiredCamY - smoothCamY) * posAlpha;
    }
  }

  const camZoom = smoothZoom;
  const viewW = W / camZoom;
  const viewH = H / camZoom;
  const cam = smoothCamX + shakeOx;
  const camY = smoothCamY + shakeOy;

  // Apply world transform (caller has already called g.save() and opened try {)
  if (Math.abs(camZoom - 1) > 0.001) g.scale(camZoom, camZoom);
  g.translate(-cam, -camY);

  // 3. Textured 3/4 Isometric Arena Floor & Decals (supports multi-room procedural zones + outdoor skies!)
  drawIsoArenaFloor(
    g,
    WW,
    WH,
    isoPal,
    ISO_DECALS,
    S.t || 0,
    cam,
    camY,
    viewW,
    viewH,
    S.mode === 'run' && Array.isArray(S.zoneRooms) && S.zoneRooms.length > 0
      ? { rooms: S.zoneRooms, corridors: S.zoneCorridors, actThemeId: S.actThemeId || S.region }
      : undefined
  );

  // 3b. Monumental Per-Stage Cistern Architecture, Depth Parallax & Spatial Landmarks (All 6 Wings!)
  if (S.mode === 'run' && S.cisternRaid) {
    drawCisternMonumentArchitecture(g, S.cisternRaid, S.t || 0, WW, WH, cam, camY);
  }

  // 4. Floor-plane Mechanics, Ground Telegraphs, Pools, Floods & Aura Rings
  // Spirit Wall glowing alcove floor tint
  if (S.mode === 'run' && Array.isArray(S.spiritWalls) && S.spiritWalls.length) {
    S.spiritWalls.forEach((sw: any) => {
      if (sw.interior) {
        g.save();
        g.fillStyle = 'rgba(20, 184, 166, 0.14)';
        g.fillRect(sw.interior.x, sw.interior.y, sw.interior.w, sw.interior.h);
        g.strokeStyle = 'rgba(155, 242, 234, 0.35)';
        g.lineWidth = 1;
        g.strokeRect(sw.interior.x + 1, sw.interior.y + 1, sw.interior.w - 2, sw.interior.h - 2);
        g.restore();
      }
    });
  }

  // Poison / Blight ground clouds (squashed 3/4 ellipses)
  poisonClouds.forEach((pc) => {
    const r = pc.r || 28;
    g.save();
    g.fillStyle = pc.col || 'rgba(110, 224, 90, 0.24)';
    g.globalAlpha = clamp((pc.t || 1) * 0.45, 0.12, 0.48);
    g.beginPath();
    g.ellipse(pc.x, pc.y, r, r * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#8ee05a';
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  });

  // Ground telegraph hazards (true 3/4 ellipses)
  hazards.forEach((hz) => {
    const r = hz.r || Math.max(16, (hz.w || 34) * 0.5);
    const prog = hz.maxT ? clamp(1 - (hz.t || 0) / Math.max(0.05, hz.maxT), 0, 1) : 0.65;
    drawIsoTelegraphCircle(g, hz.x, hz.y, r, hz.col || '#ff5d6c', prog, hz.label);
  });

  // Regional & Trial Environmental Floor Hazards (S.env rendered natively on the 3/4 isometric floor plane!)
  if (S.mode === 'run' && Array.isArray(S.env) && S.env.length) {
    const tEnv = S.t || 0;
    S.env.forEach((ev: any) => {
      g.save();
      const cx = ev.x + (ev.w || 40) * 0.5;
      const cy = ev.y + (ev.h || 24) * 0.5;
      if (ev.kind === 'lava_pool') {
        const rx = Math.max(22, (ev.w || 120) * 0.5);
        const ry = Math.max(14, (ev.h || 70) * 0.5);
        g.fillStyle = 'rgba(234, 88, 12, 0.52)';
        g.beginPath();
        g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#fb923c';
        g.lineWidth = 2;
        g.stroke();
        g.fillStyle = `rgba(253, 224, 71, ${(0.35 + Math.sin(tEnv * 5 + cx) * 0.16).toFixed(2)})`;
        g.beginPath();
        g.ellipse(cx, cy, rx * 0.62, ry * 0.58, 0, 0, Math.PI * 2);
        g.fill();
      } else if (ev.kind === 'frost_patch') {
        const rx = Math.max(20, (ev.w || 90) * 0.5);
        const ry = Math.max(12, (ev.h || 54) * 0.5);
        g.fillStyle = 'rgba(125, 211, 252, 0.28)';
        g.beginPath();
        g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#bae6fd';
        g.lineWidth = 1.4;
        g.stroke();
      } else if (ev.kind === 'poison_bush') {
        const rx = Math.max(14, (ev.w || 36) * 0.5);
        const ry = Math.max(10, (ev.h || 24) * 0.5);
        g.fillStyle = 'rgba(74, 222, 128, 0.30)';
        g.beginPath();
        g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#86efac';
        g.lineWidth = 1.4;
        g.stroke();
      } else if (ev.kind === 'magma_geyser') {
        const rx = Math.max(16, (ev.w || 36) * 0.55);
        const erupting = (ev.activeT || 0) > 0;
        const warn = !erupting && (ev.cd || 9) < 0.65;
        g.fillStyle = erupting ? 'rgba(255, 122, 61, 0.48)' : warn ? 'rgba(251, 191, 36, 0.28)' : 'rgba(51, 65, 85, 0.55)';
        g.beginPath();
        g.ellipse(cx, cy, rx, rx * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = erupting ? '#ffe066' : warn ? '#fb923c' : '#64748b';
        g.lineWidth = erupting ? 2.2 : 1.4;
        g.stroke();
        if (erupting) {
          const colG = g.createLinearGradient(cx, cy - 68, cx, cy);
          colG.addColorStop(0, 'rgba(255, 224, 102, 0)');
          colG.addColorStop(0.6, 'rgba(255, 122, 61, 0.72)');
          colG.addColorStop(1, 'rgba(255, 237, 160, 0.92)');
          g.fillStyle = colG;
          g.fillRect(cx - rx * 0.65, cy - 68, rx * 1.3, 68);
        }
      } else if (ev.kind === 'shock_pylon') {
        const warn = (ev.cd || 9) < 0.55;
        const pCol = ev.elem === 'chaos' ? '#e056fd' : '#ffe066';
        if (warn || (ev.activeT || 0) > 0) {
          g.fillStyle = ev.elem === 'chaos' ? 'rgba(224, 86, 253, 0.16)' : 'rgba(255, 224, 102, 0.16)';
          g.beginPath();
          g.ellipse(cx, cy, 66, 66 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
          g.fill();
          g.strokeStyle = pCol;
          g.lineWidth = 1.6;
          g.stroke();
        }
        g.fillStyle = '#334155';
        g.fillRect(cx - 5, cy - 22, 10, 22);
        g.fillStyle = pCol;
        g.beginPath();
        g.arc(cx, cy - 24, 4.5, 0, Math.PI * 2);
        g.fill();
      } else if (ev.kind === 'updraft_vent') {
        const rx = Math.max(18, (ev.w || 40) * 0.5);
        g.fillStyle = 'rgba(156, 232, 255, 0.24)';
        g.beginPath();
        g.ellipse(cx, cy, rx, rx * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#9ce8ff';
        g.setLineDash([4, 4]);
        g.lineWidth = 1.5;
        g.stroke();
        g.setLineDash([]);
      } else if (ev.kind === 'falling_shard') {
        if ((ev.activeT || 0) !== 0) {
          const prog = ev.activeT > 0 ? clamp(1 - ev.activeT / 0.46, 0, 1) : 1;
          drawIsoTelegraphCircle(g, cx, cy, 24, ev.elem === 'cold' ? '#7fe0ff' : '#ff7a3d', prog);
          if (ev.activeT < 0 && ev.dropZ !== undefined) {
            g.fillStyle = ev.elem === 'cold' ? '#bae6fd' : '#fdba74';
            g.beginPath();
            g.moveTo(cx, cy - ev.dropZ - 14);
            g.lineTo(cx + 6, cy - ev.dropZ);
            g.lineTo(cx, cy - ev.dropZ + 5);
            g.lineTo(cx - 6, cy - ev.dropZ);
            g.closePath();
            g.fill();
          }
        }
      }
      g.restore();
    });
  }

  // Rising Flood Perimeter (Drowning Cistern Astrolabe / Cistern Stage 1 & 2 tide surge)
  const floodInset = Math.max(Number(S.floodInset || 0), Number(S.cisternRaid?.floodInset || 0));
  if (floodInset > 0.005) {
    drawIsoRisingFlood(g, WW, WH, floodInset, S.t || 0);
  }

  // Host-Authoritative Cistern Stage I Co-op Safe-Zone Circle (COLORBLIND-SAFE double-ring + 4 cardinal diamond chevrons!)
  const sz = S.mode === 'run' && S.cisternRaid?.stage === 1 ? S.cisternRaid.safeZone : null;
  if (sz && (sz.active || sz.warning || sz.r > 10)) {
    const tSz = S.t || 0;
    const rx = Math.max(24, Number(sz.r) || 68);
    const ry = rx * ISO_ELLIPSE_Y;
    const isSurging = Boolean(sz.active);
    const isWarn = Boolean(sz.warning);
    const pulse = 0.55 + 0.45 * Math.sin(tSz * (isSurging ? 7 : isWarn ? 10 : 3));
    const col = isSurging ? '#34d399' : isWarn ? '#fbbf24' : '#38bdf8';
    g.save();
    // Soft sanctuary interior fill
    g.fillStyle = isSurging
      ? `rgba(16, 185, 129, ${(0.18 + pulse * 0.1).toFixed(3)})`
      : isWarn
        ? `rgba(251, 191, 36, ${(0.14 + pulse * 0.1).toFixed(3)})`
        : 'rgba(56, 189, 248, 0.08)';
    g.beginPath();
    g.ellipse(sz.x, sz.y, rx, ry, 0, 0, Math.PI * 2);
    g.fill();
    // Outer ring (solid when active, dashed when warning)
    g.strokeStyle = col;
    g.lineWidth = isSurging ? 2.6 : isWarn ? 2.2 : 1.5;
    if (!isSurging) g.setLineDash([7, 5]);
    g.beginPath();
    g.ellipse(sz.x, sz.y, rx, ry, 0, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    // Second inner sanctuary ring (colorblind-safe double-ring pattern distinct from single-ring danger!)
    g.strokeStyle = '#ffffff';
    g.globalAlpha = 0.62 + pulse * 0.28;
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(sz.x, sz.y, rx * 0.84, ry * 0.84, 0, 0, Math.PI * 2);
    g.stroke();
    // 4 Cardinal inward diamond chevrons so Friendly Safe Zone reads unmistakably even in grayscale!
    g.fillStyle = col;
    g.globalAlpha = 0.88;
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ];
    dirs.forEach(([dx, dy]) => {
      const px = sz.x + dx * (rx - 4);
      const py = sz.y + dy * (ry - 3);
      g.beginPath();
      g.moveTo(px, py - 4);
      g.lineTo(px + 4, py);
      g.lineTo(px, py + 4);
      g.lineTo(px - 4, py);
      g.closePath();
      g.fill();
    });
    g.restore();
    if (isSurging || isWarn) {
      const szLbl = isSurging ? 'SAFE ZONE · SURGE ACTIVE' : 'MOVE TO SAFE ZONE!';
      text(szLbl, sz.x, sz.y - ry - 8, col, 'center');
    }
  }

  // Cistern Raid & Reliquary floor-level mechanics (Still Water, Riptides, Pull Line, Stage 5 Hold Plate, etc.)
  if (S.mode === 'run' && (S.cisternRaid || S.reliquaryArena)) {
    try {
      drawCisternAndReliquaryWorld(g);
    } catch {
      /* guarded */
    }
  }

  // Boss arena ground objects (Pinnacle sigils, conduits, runes)
  if (bossArenaObjs.length) {
    try {
      drawBossArenaObjects(g, bossArenaObjs, S.t || 0, WW, WH);
    } catch {
      /* guarded */
    }
  }

  // Trial 3 Closing Sandstorm Perimeter
  if (S.mode === 'run' && S.trial === 3 && !S.done) {
    const sl = S.sandstormL || 0;
    const sr = S.sandstormR !== undefined ? S.sandstormR : WW;
    g.save();
    g.fillStyle = 'rgba(217, 155, 62, 0.42)';
    if (sl > 0) g.fillRect(0, 0, sl, WH);
    if (sr < WW) g.fillRect(sr, 0, WW - sr, WH);
    g.fillStyle = '#ffe066';
    if (sl > 0) g.fillRect(sl - 2, 0, 3, WH);
    if (sr < WW) g.fillRect(sr - 1, 0, 3, WH);
    g.restore();
  }

  // Local active aura floor visuals
  if (P && !P.downed && hero?.activeAuras?.length) {
    drawActiveAuraVfx(P.x, P.y, hero.activeAuras, S.t || 0);
  }

  // 5. Collect Occlusion Points (player, allies, bosses fade walls/pillars behind them)
  const occludePoints: WorldPos[] = [];
  if (P) occludePoints.push({ x: P.x, y: P.y });
  const curZone = currentZoneId();
  if (mpClient.inRoom) {
    Object.values(mpClient.remotePlayers).forEach((rp: any) => {
      if (rp.zoneId === curZone) occludePoints.push({ x: rp.x, y: rp.y });
    });
  }
  foes.forEach((f) => {
    if (f.type === 'boss' || f.pinnacleBossId || f.reliquaryBossId) {
      occludePoints.push({ x: f.x, y: f.y });
    }
  });

  // 6. Build Strict Y-Sorted Drawables Queue
  const drawables: IsoDrawable[] = [];
  const tNow = S.t || 0;
  const useKey = label('use');
  let big: any = null;

  // 6a. SOLIDS (recessed water/chasm/basin sort beneath everything; tall walls/pillars Y-sort at base y + h)
  for (let i = 0; i < SOLIDS.length; i++) {
    const s = SOLIDS[i];
    if (s.x + s.w < cam - 60 || s.x > cam + viewW + 60 || s.y + s.h < camY - 80 || s.y > camY + viewH + 80) continue;
    const isRecessed = s.kind === 'water' || s.kind === 'chasm' || s.kind === 'basin';
    drawables.push({
      sortY: isRecessed ? -500 + s.y : s.y + s.h,
      draw: (ctx2d) => drawIsoSolid(ctx2d, s, isoPal, tNow, occludePoints)
    });
  }

  // 6b. Environmental 3/4 Props
  for (let i = 0; i < ISO_PROPS.length; i++) {
    const pr = ISO_PROPS[i];
    if (pr.x < cam - 70 || pr.x > cam + viewW + 70 || pr.y < camY - 90 || pr.y > camY + viewH + 70) continue;
    drawables.push({
      sortY: pr.y,
      draw: (ctx2d) => drawIsoProp(ctx2d, pr, isoPal, tNow)
    });
  }

  // 6c. DRY HARBOR HUB — Isometric Town Square, NPCs, Crafting Stalls, Dummies & Portals
  if (S.mode === 'hub' && HUB_ISO?.nodes) {
    // District floor labels
    (HUB_ISO.districts || []).forEach((dist) => {
      drawables.push({
        sortY: -200,
        draw: () => text(`— ${dist.name} —`, dist.x, dist.y, dist.col, 'center')
      });
    });

    const rescued = meta?.rescued || {};
    const n = HUB_ISO.nodes;
    const npcList: {
      key: string;
      name: string;
      role: string;
      color: string;
      questNpcId?: string;
      visible?: boolean;
    }[] = [
      { key: 'shop', name: 'ORIN MERCHANT', role: 'merchant', color: '#f59e0b', questNpcId: 'orin' },
      { key: 'blacksmith', name: 'TORVALD IRONJAW', role: 'blacksmith', color: '#fb923c', questNpcId: 'ironjaw' },
      { key: 'scribe', name: 'SCRIBE LYRA', role: 'scribe', color: '#c084fc', questNpcId: 'lyra' },
      { key: 'apothecary', name: 'APOTHECARY', role: 'alchemist', color: '#4ade80', visible: Boolean(rescued.apothecary) },
      { key: 'cartographer', name: 'CARTOGRAPHER', role: 'scribe', color: '#38bdf8', visible: Boolean(rescued.cartographer) },
      { key: 'classmaster', name: 'CLASS MASTER', role: 'warden', color: '#ffe066', visible: Boolean(rescued.classmaster) },
      { key: 'vessa', name: 'VESSA · SPECS', role: 'scribe', color: '#a78bfa' },
      { key: 'spirit_broker', name: 'SPIRIT BROKER', role: 'mystic', color: '#9bf2ea' },
      { key: 'vow', name: 'VOW SHRINE', role: 'mystic', color: '#f472b6' },
      { key: 'cale', name: 'CALE · QUESTS', role: 'warden', color: '#ffe066', questNpcId: 'cale' }
    ];

    npcList.forEach((npc) => {
      if (npc.visible === false) return;
      const pos = n[npc.key];
      if (!pos) return;
      const ready = npc.questNpcId && isNpcQuestReady ? isNpcQuestReady(npc.questNpcId) : false;
      const dP = P ? Math.hypot(P.x - pos.x, P.y - pos.y) : 999;
      const near = dP < 50;
      const showName = ready || dP < 142;
      drawables.push({
        sortY: pos.y,
        draw: (ctx2d) => {
          drawIsoNpc(ctx2d, pos.x, pos.y, npc.color, npc.role, tNow);
          if (showName) text(npc.name, pos.x, pos.y - 30, npc.color, 'center');
          if (ready) {
            const bob = Math.sin(tNow * 6) * 2;
            text('! QUEST READY', pos.x, pos.y - 40 + bob, '#ffe066', 'center');
          } else if (near) {
            text(`[${useKey}] TALK`, pos.x, pos.y + 13, '#ffffff', 'center');
          }
        }
      });
    });

    // Interactive Harbor Fixtures (quiet stall/fixture silhouettes when far; crisp label on approach!)
    const fixtures: { key: string; label: string; color: string }[] = [
      { key: 'stash', label: 'SHARED STASH', color: '#ffe066' },
      { key: 'spite', label: 'SPITE ALTAR', color: '#ff5d6c' },
      { key: 'mirror', label: 'VANITY MIRROR', color: '#7fe0ff' },
      { key: 'forecast', label: 'FORECAST BOARD', color: '#a7f3d0' },
      { key: 'party', label: 'CO-OP CAMPFIRE', color: '#38bdf8' },
      { key: 'leave', label: 'HERO SELECT', color: '#cbd5e1' },
      { key: 'pipe', label: 'SPITE PIPE', color: '#94a3b8' },
      { key: 'sandbox', label: 'SANDBOX TERMINAL', color: '#f472b6' }
    ];

    fixtures.forEach((fx) => {
      const pos = n[fx.key];
      if (!pos) return;
      const dP = P ? Math.hypot(P.x - pos.x, P.y - pos.y) : 999;
      const near = dP < 48;
      const showName = dP < 130;
      drawables.push({
        sortY: pos.y,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, pos.x, pos.y, 11, 0, 0.45);
          ctx2d.save();
          ctx2d.fillStyle = '#253147';
          ctx2d.fillRect(Math.round(pos.x - 10), Math.round(pos.y - 14), 20, 14);
          ctx2d.fillStyle = fx.color;
          ctx2d.fillRect(Math.round(pos.x - 8), Math.round(pos.y - 16), 16, 4);
          if (near) {
            ctx2d.strokeStyle = fx.color;
            ctx2d.lineWidth = 1.4;
            ctx2d.beginPath();
            ctx2d.ellipse(pos.x, pos.y, 18, 18 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
            ctx2d.stroke();
          }
          ctx2d.restore();
          if (showName) text(fx.label, pos.x, pos.y - 22, fx.color, 'center');
          if (near) text(`[${useKey}]`, pos.x, pos.y + 12, '#ffffff', 'center');
        }
      });
    });

    // Main Dungeon Descent Portal & Astrolabe Sanctum Portal
    if (n.portal) {
      const near = P && Math.hypot(P.x - n.portal.x, P.y - n.portal.y) < 56;
      drawables.push({
        sortY: n.portal.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            n.portal.x,
            n.portal.y,
            22,
            '#38bdf8',
            tNow,
            'DEPTHS PORTAL',
            near ? `[${useKey}] ENTER RUN` : undefined,
            false,
            text
          )
      });
    }
    if (n.endgame) {
      const near = P && Math.hypot(P.x - n.endgame.x, P.y - n.endgame.y) < 56;
      drawables.push({
        sortY: n.endgame.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            n.endgame.x,
            n.endgame.y,
            22,
            '#c084fc',
            tNow,
            'ASTROLABE SANCTUM',
            near ? `[${useKey}] TRAVEL` : undefined,
            false,
            text
          )
      });
    }
  }

  // 6d. ASTROLABE SANCTUM — Endgame Hub Map Device, 5 Pinnacle Doors, Spire, Reliquary & Cistern
  if (S.mode === 'endgame_hub' && ENDGAME_HUB_ISO?.nodes) {
    const en = ENDGAME_HUB_ISO.nodes;

    // Central Spinning Astrolabe Map Device
    if (en.mapDevice) {
      const mp = en.mapDevice;
      const near = P && Math.hypot(P.x - mp.x, P.y - mp.y) < 62;
      drawables.push({
        sortY: mp.y,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, mp.x, mp.y, 34, 0, 0.5);
          ctx2d.save();
          ctx2d.strokeStyle = '#c084fc';
          ctx2d.lineWidth = 2;
          ctx2d.beginPath();
          ctx2d.ellipse(mp.x, mp.y, 32, 32 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
          ctx2d.stroke();
          // Rotating brass astrolabe armillary rings
          ctx2d.strokeStyle = '#ffe066';
          ctx2d.lineWidth = 1.6;
          ctx2d.beginPath();
          ctx2d.ellipse(mp.x, mp.y - 16, 18, 12, tNow * 0.9, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.strokeStyle = '#7fe0ff';
          ctx2d.beginPath();
          ctx2d.ellipse(mp.x, mp.y - 16, 12, 18, -tNow * 1.2, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.fillStyle = '#f5d0fe';
          ctx2d.beginPath();
          ctx2d.arc(mp.x, mp.y - 16, 4.5, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.restore();
          text('ASTROLABE MAP DEVICE', mp.x, mp.y - 42, '#ffe066', 'center');
          if (near) text(`[${useKey}] CHART ASTROLABE`, mp.x, mp.y + 24, '#ffffff', 'center');
        }
      });
    }

    // Active Shared Astrolabe Portal (when a map is open!)
    if (en.activePortal && S.sanctumActivePortal) {
      const ap = en.activePortal;
      const near = P && Math.hypot(P.x - ap.x, P.y - ap.y) < 56;
      drawables.push({
        sortY: ap.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            ap.x,
            ap.y,
            20,
            '#7fe0ff',
            tNow,
            S.sanctumActivePortal.label || 'ACTIVE ASTROLABE',
            near ? `[${useKey}] ENTER MAP` : undefined,
            false,
            text
          )
      });
    }

    // Return Portal to Dry Harbor
    if (en.returnPortal) {
      const rp = en.returnPortal;
      const near = P && Math.hypot(P.x - rp.x, P.y - rp.y) < 52;
      drawables.push({
        sortY: rp.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            rp.x,
            rp.y,
            18,
            '#38bdf8',
            tNow,
            'DRY HARBOR',
            near ? `[${useKey}] RETURN` : undefined,
            false,
            text
          )
      });
    }

    // Abyssal Spire Gate & Reliquary / Cistern Raid Gate
    if (en.spireGate) {
      const sg = en.spireGate;
      const near = P && Math.hypot(P.x - sg.x, P.y - sg.y) < 56;
      drawables.push({
        sortY: sg.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            sg.x,
            sg.y,
            20,
            '#f472b6',
            tNow,
            'ABYSSAL SPIRE',
            near ? `[${useKey}] ASCEND` : undefined,
            false,
            text
          )
      });
    }

    if (en.reliquaryGate) {
      const rg = en.reliquaryGate;
      const near = P && Math.hypot(P.x - rg.x, P.y - rg.y) < 58;
      const raidReady = isNpcQuestReady ? isNpcQuestReady('reliquary') : false;
      drawables.push({
        sortY: rg.y,
        draw: (ctx2d) => {
          drawIsoPortalGate(
            ctx2d,
            rg.x,
            rg.y,
            22,
            '#38bdf8',
            tNow,
            'RELIQUARY & CISTERN RAID',
            near ? `[${useKey}] ENTER` : undefined,
            false,
            text
          );
          if (raidReady) text('! QUEST READY', rg.x, rg.y - 54, '#ffe066', 'center');
        }
      });
    }

    // Broker Vaelis, Shared Stash, Triumphs Lectern
    if (en.merchant) {
      const mpos = en.merchant;
      const unlocked = isQuestSystemUnlocked ? isQuestSystemUnlocked('vaelis') : true;
      const near = P && Math.hypot(P.x - mpos.x, P.y - mpos.y) < 48;
      drawables.push({
        sortY: mpos.y,
        draw: (ctx2d) => {
          drawIsoNpc(ctx2d, mpos.x, mpos.y, unlocked ? '#fbbf24' : '#64748b', 'merchant', tNow);
          text(unlocked ? 'BROKER VAELIS' : 'VAELIS (LOCKED)', mpos.x, mpos.y - 30, unlocked ? '#fbbf24' : '#94a3b8', 'center');
          if (near) text(`[${useKey}]`, mpos.x, mpos.y + 13, '#ffffff', 'center');
        }
      });
    }

    if (en.stash) {
      const sp = en.stash;
      const near = P && Math.hypot(P.x - sp.x, P.y - sp.y) < 48;
      drawables.push({
        sortY: sp.y,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, sp.x, sp.y, 11, 0, 0.45);
          box(sp.x - 10, sp.y - 14, 20, 14, '#3b2f1e');
          box(sp.x - 9, sp.y - 16, 18, 4, '#ffe066');
          text('SHARED STASH', sp.x, sp.y - 22, '#ffe066', 'center');
          if (near) text(`[${useKey}]`, sp.x, sp.y + 12, '#ffffff', 'center');
        }
      });
    }

    if (en.triumphsLectern) {
      const tp = en.triumphsLectern;
      const near = P && Math.hypot(P.x - tp.x, P.y - tp.y) < 48;
      drawables.push({
        sortY: tp.y,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, tp.x, tp.y, 10, 0, 0.45);
          box(tp.x - 7, tp.y - 16, 14, 16, '#312e81');
          box(tp.x - 9, tp.y - 19, 18, 4, '#ffe066');
          text('TRIUMPHS RECORD', tp.x, tp.y - 26, '#ffe066', 'center');
          if (near) text(`[${useKey}]`, tp.x, tp.y + 12, '#ffffff', 'center');
        }
      });
    }

    if (en.solo) {
      drawables.push({
        sortY: en.solo.y + 32,
        draw: () => {
          text('SANCTUM TRAINING YARD', Math.round(((en.solo.x + (en.group?.x || en.solo.x)) / 2)), en.solo.y + 30, '#f59e0b', 'center');
        }
      });
    }

    // 5 Pinnacle Boss Thrones along northern gallery
    const pinnaclesUnlocked = isQuestSystemUnlocked ? isQuestSystemUnlocked('pinnacles') : true;
    (ENDGAME_HUB_ISO.pinnaclePositions || []).forEach((pp, idx) => {
      const pb = PINNACLE_BOSSES[idx];
      if (!pb) return;
      const near = P && Math.hypot(P.x - pp.x, P.y - pp.y) < 52;
      drawables.push({
        sortY: pp.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            pp.x,
            pp.y,
            18,
            pb.color || '#ff6b6b',
            tNow,
            pb.name.toUpperCase(),
            near ? (pinnaclesUnlocked ? `[${useKey}] CHALLENGE` : 'QUEST LOCKED') : undefined,
            !pinnaclesUnlocked,
            text
          )
      });
    });
  }

  // 6e. RUN INTERACTABLES (Chests, Secrets, Exits, Boss Exit, Trial Altar, Side Doors, Rescue NPC, Spirit Walls/Puzzles)
  if (S.mode === 'run') {
    // Chests
    (S.chests || []).forEach((c: any) => {
      const near = P && Math.hypot(P.x - c.x, P.y - c.y) < 44;
      drawables.push({
        sortY: c.y,
        draw: (ctx2d) => drawIsoChest(ctx2d, c, tNow, near, useKey, text)
      });
    });

    // Secrets / Boon shrines
    (S.secrets || []).forEach((sec: any) => {
      if (sec.opened) return;
      const near = P && Math.hypot(P.x - sec.x, P.y - sec.y) < 46;
      drawables.push({
        sortY: sec.y,
        draw: (ctx2d) => drawIsoShrine(ctx2d, sec, tNow, near, useKey, text)
      });
    });

    // Cistern Stage I — West Entry Threshold Stone Iris + Courtyard Darkness Veil + Center Sluice Resonator + Floating Sluice Oracles
    if (S.cisternRaid && S.cisternRaid.stage === 1 && Array.isArray(S.cisternRaid.braziers)) {
      const cr = S.cisternRaid;
      const showHints = Boolean(cr.practice && cr.practiceHints);
      const activeFlashOrder = typeof cr.brazierFlashActiveOrder === 'number' ? cr.brazierFlashActiveOrder : -1;
      const anyHostile = cr.braziers.some((b: any) => (b.wrongFlashT || 0) > 0);
      const anchors1 = getCisternStageAnchors(1);
      const targetB = activeFlashOrder >= 0 ? cr.braziers.find((x: any) => x.orderIdx === activeFlashOrder) : null;

      // Courtyard atmospheric dim when an Oracle wakes or screams so the Oracle commands the room
      if (activeFlashOrder >= 0 || anyHostile) {
        drawables.push({
          sortY: 12,
          draw: (ctx2d) => {
            ctx2d.save();
            ctx2d.fillStyle = anyHostile ? 'rgba(28, 4, 14, 0.42)' : 'rgba(2, 7, 16, 0.36)';
            ctx2d.fillRect(0, 0, WW, WH);
            ctx2d.restore();
          }
        });
      }

      // West Entry Stone Iris Archway (opens dynamically during the Opening Descent Cutscene!)
      const irisOpen = cr.entryCutscene ? clamp((cr.entryCutscene.t - 0.12) / 0.65, 0, 1) : 1;
      drawables.push({
        sortY: 482,
        draw: (ctx2d) => {
          const ix = 76;
          const iy = 480;
          ctx2d.save();
          // Cold doorway light spilling eastward as the stone iris parts
          if (irisOpen > 0.05) {
            const beam = ctx2d.createLinearGradient(ix, iy, ix + 190 * irisOpen, iy);
            beam.addColorStop(0, `rgba(127, 224, 255, ${(0.34 * irisOpen).toFixed(3)})`);
            beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx2d.fillStyle = beam;
            ctx2d.beginPath();
            ctx2d.moveTo(ix, iy - 34);
            ctx2d.lineTo(ix + 190 * irisOpen, iy - 56);
            ctx2d.lineTo(ix + 190 * irisOpen, iy + 56);
            ctx2d.lineTo(ix, iy + 20);
            ctx2d.closePath();
            ctx2d.fill();
          }
          // Stone piers & carved bronze arch lintel
          ctx2d.fillStyle = '#0c1c26';
          ctx2d.fillRect(ix - 20, iy - 58, 11, 58);
          ctx2d.fillRect(ix + 9, iy - 58, 11, 58);
          ctx2d.fillStyle = '#1d394a';
          ctx2d.fillRect(ix - 24, iy - 66, 48, 12);
          ctx2d.strokeStyle = '#c9934c';
          ctx2d.lineWidth = 1.6;
          ctx2d.strokeRect(ix - 24, iy - 66, 48, 12);
          // Sliding dual stone-and-bronze iris leaves
          const leafSlide = Math.round(irisOpen * 12);
          const leafW = Math.max(0, 12 - leafSlide);
          if (leafW > 0) {
            ctx2d.fillStyle = '#182b36';
            ctx2d.fillRect(ix - 10, iy - 54, leafW, 54);
            ctx2d.fillRect(ix + 10 - leafW, iy - 54, leafW, 54);
            ctx2d.strokeStyle = '#9a7b4f';
            ctx2d.strokeRect(ix - 10, iy - 54, leafW, 54);
            ctx2d.strokeRect(ix + 10 - leafW, iy - 54, leafW, 54);
          }
          ctx2d.restore();
        }
      });

      drawables.push({
        sortY: anchors1.center.y,
        draw: (ctx2d) => {
          const rx = Math.round(anchors1.center.x);
          const ry = Math.round(anchors1.center.y);
          ctx2d.save();
          if (targetB) {
            const p = 0.55 + 0.45 * Math.sin(tNow * 11);
            ctx2d.strokeStyle = `rgba(127, 224, 255, ${(0.58 + p * 0.35).toFixed(2)})`;
            ctx2d.lineWidth = 3.2;
            ctx2d.setLineDash([9, 5]);
            ctx2d.lineDashOffset = -tNow * 42;
            ctx2d.beginPath();
            ctx2d.moveTo(rx, ry - 26);
            ctx2d.lineTo(targetB.x, targetB.y - 44);
            ctx2d.stroke();
            ctx2d.setLineDash([]);
          }
          ctx2d.restore();
          drawCisternOracle(ctx2d, {
            x: rx,
            y: ry,
            t: tNow,
            state: targetB ? 'singing' : 'dormant',
            scale: 0.72,
            hoverHeight: 24,
            darkensRoom: false
          });
        }
      });
      cr.braziers.forEach((b: any) => {
        const isFlashing = !b.lit && activeFlashOrder >= 0 && b.orderIdx === activeFlashOrder;
        const isHintNext = showHints && !b.lit && b.orderIdx === cr.brazierNextIdx;
        const isHostile = (b.wrongFlashT || 0) > 0;
        const near = P && !P.downed && Math.hypot(P.x - b.x, P.y - b.y) < 68;
        drawables.push({
          sortY: b.y,
          draw: (ctx2d) => {
            const bx = Math.round(b.x);
            const by = Math.round(b.y);
            const oState = b.lit
              ? 'sealed'
              : isHostile
                ? 'hostile'
                : isFlashing
                  ? 'singing'
                  : isHintNext
                    ? 'hint'
                    : 'dormant';
            drawCisternOracle(ctx2d, {
              x: bx,
              y: by,
              t: tNow,
              state: oState,
              symbol: b.sym,
              showSymbol: Boolean(b.lit || isFlashing || isHintNext || near),
              scale: 1.08,
              hoverHeight: 48,
              darkensRoom: isFlashing || isHostile,
              drawGlyphFn: drawCisternSymbolGlyph
            });
            if (showHints) {
              text(
                b.lit ? 'ATTUNED ✓' : isHintNext ? `[${useKey}] ATTUNE ORACLE` : 'ORACLE',
                bx,
                by - 94,
                b.lit ? '#54d17a' : isHintNext ? '#fde047' : '#94a3b8',
                'center'
              );
            } else if (!b.lit && near) {
              text(`[${useKey}]`, bx, by - 88, '#e0f2fe', 'center');
            }
          }
        });
      });
    }

    // Cistern Stage II Boss Hall — West Sluice Seal Iris slamming shut when Thalassar engages!
    if (S.cisternRaid && S.cisternRaid.stage === 2 && cisternLayout?.isBossSegment) {
      const cr2 = S.cisternRaid;
      const sealFrac =
        cr2.pullState === 'waiting'
          ? 0
          : cr2.pullState === 'countdown'
            ? clamp(1 - (cr2.pullCountdown || 0) / 2.1, 0, 1)
            : 1;
      drawables.push({
        sortY: 612,
        draw: (ctx2d) => {
          const sx = 306;
          const sy = 610;
          ctx2d.save();
          ctx2d.fillStyle = '#0e1d27';
          ctx2d.fillRect(sx - 20, sy - 58, 10, 58);
          ctx2d.fillRect(sx + 10, sy - 58, 10, 58);
          ctx2d.fillStyle = '#1b3544';
          ctx2d.fillRect(sx - 24, sy - 66, 48, 12);
          ctx2d.strokeStyle = sealFrac > 0.1 ? '#f59e0b' : '#64748b';
          ctx2d.lineWidth = 1.6;
          ctx2d.strokeRect(sx - 24, sy - 66, 48, 12);
          const leafW = Math.round(sealFrac * 12);
          if (leafW > 0) {
            ctx2d.fillStyle = '#1a2c38';
            ctx2d.fillRect(sx - 10, sy - 54, leafW, 54);
            ctx2d.fillRect(sx + 10 - leafW, sy - 54, leafW, 54);
            ctx2d.strokeStyle = '#d4a150';
            ctx2d.strokeRect(sx - 10, sy - 54, leafW, 54);
            ctx2d.strokeRect(sx + 10 - leafW, sy - 54, leafW, 54);
          }
          ctx2d.restore();
        }
      });
    }

    // Cistern Stage III — Y-Sorted Whispering Gallery: Echo Memory Stele, 6 Statues (Genuine vs Fractured Decoy pools) & Hidden 6th Symbol
    if (S.cisternRaid && S.cisternRaid.stage === 3) {
      const cr = S.cisternRaid;
      const anchors3 = getCisternStageAnchors(3);
      const showHints = Boolean(cr.practice && cr.practiceHints);
      const stelePos = cr.stelePos || anchors3.stele;
      if (stelePos) {
        const nearStele = P && !P.downed && Math.hypot(P.x - stelePos.x, P.y - stelePos.y) < 76;
        drawables.push({
          sortY: stelePos.y,
          draw: (ctx2d) => {
            const sx = Math.round(stelePos.x);
            const sy = Math.round(stelePos.y);
            const glowing = (cr.steleFlashedT || 0) > 0;
            drawIsoShadow(ctx2d, sx, sy + 2, 22, 0, 0.56);
            ctx2d.save();
            // Stepped basalt plinth
            ctx2d.fillStyle = '#0f172a';
            ctx2d.beginPath();
            ctx2d.ellipse(sx, sy + 1, 22, 22 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
            ctx2d.fill();
            ctx2d.fillStyle = '#8a6936';
            ctx2d.fillRect(sx - 20, sy - 8, 40, 8);
            // Tall inscribed obelisk shaft
            ctx2d.fillStyle = '#131d2b';
            ctx2d.fillRect(sx - 16, sy - 66, 32, 58);
            ctx2d.fillStyle = '#1e293b';
            ctx2d.fillRect(sx - 14, sy - 64, 10, 54);
            ctx2d.strokeStyle = glowing ? '#f0abfc' : '#a78bfa';
            ctx2d.lineWidth = glowing ? 2.2 : 1.6;
            ctx2d.strokeRect(sx - 16, sy - 66, 32, 58);
            ctx2d.restore();
            if ((glowing || showHints) && drawCisternSymbolGlyph && Array.isArray(cr.savedEchoSeq) && cr.savedEchoSeq.length === 3) {
              cr.savedEchoSeq.forEach((sid: any, idx: number) => {
                drawCisternSymbolGlyph(ctx2d, sid, sx - 26 + idx * 26, sy - 86, glowing ? 20 : 14, glowing ? 0.92 : 0.35, false);
              });
            }
            if (showHints) {
              text(`[${useKey}] ECHO MEMORY STELE (STAGE II ORDER)`, sx, sy - 104, glowing ? '#fde047' : '#c4b5fd', 'center');
            } else if (nearStele) {
              text(`[${useKey}]`, sx, sy - 82, '#c4b5fd', 'center');
            }
          }
        });
      }

      if (Array.isArray(cr.statues)) {
        const hostileEyes = (cr.galleryEyesHostileT || 0) > 0;
        cr.statues.forEach((stItem: any) => {
          const nearSt = P && !P.downed && Math.hypot(P.x - stItem.x, P.y - stItem.y) < 70;
          drawables.push({
            sortY: stItem.y,
            draw: (ctx2d) => {
              const sx = Math.round(stItem.x);
              const sy = Math.round(stItem.y);
              const silenced = Boolean(stItem.silencedByWarden);
              const genuine = stItem.isGenuine !== false;
              const activated = Boolean(stItem.activated);
              const whisperOn = (stItem.whisperT || 0) > 0;
              ctx2d.save();

              // Diegetic reflection pool: calm silver-cyan mirror for genuine Choir Oracles vs fractured purple ripples for lying mirrors
              if (!silenced) {
                if (genuine) {
                  ctx2d.fillStyle = activated ? 'rgba(84, 209, 122, 0.24)' : 'rgba(103, 232, 249, 0.28)';
                  ctx2d.beginPath();
                  ctx2d.ellipse(sx, sy + 6, 32, 32 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
                  ctx2d.fill();
                  ctx2d.strokeStyle = activated ? '#54d17a' : '#67e8f9';
                  ctx2d.lineWidth = 1.5;
                  ctx2d.beginPath();
                  ctx2d.ellipse(sx, sy + 6, 28, 28 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
                  ctx2d.stroke();
                } else {
                  const jx = Math.sin(tNow * 8.5 + sx * 0.13) * 3.4;
                  ctx2d.fillStyle = 'rgba(192, 132, 252, 0.24)';
                  ctx2d.beginPath();
                  ctx2d.ellipse(sx + jx, sy + 6, 30, 30 * ISO_ELLIPSE_Y, 0, 0.2, Math.PI * 0.85);
                  ctx2d.ellipse(sx - jx, sy + 6, 30, 30 * ISO_ELLIPSE_Y, 0, Math.PI * 1.2, Math.PI * 1.85);
                  ctx2d.fill();
                  ctx2d.strokeStyle = 'rgba(216, 180, 254, 0.72)';
                  ctx2d.lineWidth = 1.3;
                  ctx2d.setLineDash([5, 5]);
                  ctx2d.beginPath();
                  ctx2d.ellipse(sx, sy + 6, 30, 30 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
                  ctx2d.stroke();
                  ctx2d.setLineDash([]);
                }
              }
              ctx2d.restore();

              if (silenced) {
                drawIsoShadow(ctx2d, sx, sy + 2, 18, 0, 0.46);
                ctx2d.fillStyle = '#18181b';
                ctx2d.fillRect(sx - 14, sy - 20, 28, 20);
                return;
              }

              const oState = activated
                ? 'sealed'
                : hostileEyes
                  ? 'hostile'
                  : whisperOn
                    ? genuine
                      ? 'singing'
                      : 'lying'
                    : genuine
                      ? 'dormant'
                      : 'lying';

              drawCisternOracle(ctx2d, {
                x: sx,
                y: sy,
                t: tNow,
                state: oState,
                symbol: stItem.sym,
                showSymbol: Boolean(activated || whisperOn),
                scale: 1.0,
                hoverHeight: 48,
                darkensRoom: Boolean(whisperOn && genuine) || hostileEyes,
                drawGlyphFn: drawCisternSymbolGlyph
              });

              if (showHints) {
                if (activated) text(`${String(stItem.sym).toUpperCase()} · SEALED`, sx, sy - 98, '#54d17a', 'center');
                else if (whisperOn) text(`[${useKey}] Attune Voice`, sx, sy - 98, '#fde047', 'center');
                else text('? Approach to Hear Oracle', sx, sy - 86, '#94a3b8', 'center');
              } else if (!activated && whisperOn && nearSt) {
                text(`[${useKey}]`, sx, sy - 88, '#fde047', 'center');
              }
            }
          });
        });
      }

      if (P?.spectral || cr.continuity?.sixthSymbolFound) {
        const secPos = cr.secretSymbolPos || anchors3.secretSymbol;
        if (secPos) {
          const found6 = Boolean(cr.continuity?.sixthSymbolFound);
          const near6 = P && !P.downed && Math.hypot(P.x - secPos.x, P.y - secPos.y) < 72;
          drawables.push({
            sortY: secPos.y,
            draw: (ctx2d) => {
              const sx6 = Math.round(secPos.x);
              const sy6 = Math.round(secPos.y);
              const pulse6 = 0.55 + 0.45 * Math.sin(tNow * 6.4);
              drawIsoShadow(ctx2d, sx6, sy6 + 2, 22, 0, 0.5);
              ctx2d.save();
              ctx2d.fillStyle = found6 ? 'rgba(255, 92, 214, 0.16)' : `rgba(255, 92, 214, ${(0.24 + 0.18 * pulse6).toFixed(3)})`;
              ctx2d.beginPath();
              ctx2d.ellipse(sx6, sy6, 26, 26 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
              ctx2d.fill();
              ctx2d.fillStyle = '#3b0764';
              ctx2d.fillRect(sx6 - 10, sy6 - 24, 20, 24);
              ctx2d.restore();
              if (drawCisternSymbolGlyph) {
                drawCisternSymbolGlyph(ctx2d, 'fracture', sx6, sy6 - 46, 28, pulse6, false);
              }
              if (!found6 && P?.spectral && near6) {
                text(`[${useKey}]`, sx6, sy6 - 80, '#ff5cd6', 'center');
              }
            }
          });
        }
      }
    }

    // Room Exits & Boss Exit (Cistern East Sluice Gates use a monolithic 3D stone sluice archway with iron portcullis!)
    (S.exits || []).forEach((ex: any) => {
      const isCisternGate = Boolean(ex.kind === 'cistern_gate' || (S.cisternRaid && ex.edge === 'right'));
      const locked = isCisternGate ? Boolean(ex.locked || !S.cisternRaid?.stageClear) : Boolean(ex.locked);
      const near = P && Math.hypot(P.x - ex.x, P.y - ex.y) < 58;
      const exCol = ex.color || (ex.kind === 'boss' ? '#ff6b6b' : '#38bdf8');
      drawables.push({
        sortY: ex.y,
        draw: (ctx2d) => {
          if (isCisternGate) {
            const gx = Math.round(ex.x);
            const gy = Math.round(ex.y);
            drawIsoShadow(ctx2d, gx, gy + 2, 26, 0, 0.55);
            ctx2d.save();
            // Monolithic stone sluice piers & grand carved lintel arch
            ctx2d.fillStyle = '#0e202b';
            ctx2d.fillRect(gx - 24, gy - 58, 10, 58);
            ctx2d.fillRect(gx + 14, gy - 58, 10, 58);
            ctx2d.fillStyle = '#264454';
            ctx2d.fillRect(gx - 23, gy - 56, 4, 54);
            ctx2d.fillRect(gx + 15, gy - 56, 4, 54);
            // Crown arch & bronze sluice keystone
            ctx2d.fillStyle = '#1b3544';
            ctx2d.fillRect(gx - 28, gy - 66, 56, 12);
            ctx2d.fillStyle = locked ? '#64748b' : '#38bdf8';
            ctx2d.fillRect(gx - 5, gy - 64, 10, 8);
            if (locked) {
              // Lowered heavy iron portcullis bars blocking passage
              ctx2d.fillStyle = 'rgba(7, 16, 24, 0.84)';
              ctx2d.fillRect(gx - 14, gy - 54, 28, 54);
              ctx2d.strokeStyle = '#64748b';
              ctx2d.lineWidth = 2.4;
              for (let bx = gx - 10; bx <= gx + 10; bx += 5) {
                ctx2d.beginPath();
                ctx2d.moveTo(bx, gy - 54);
                ctx2d.lineTo(bx, gy);
                ctx2d.stroke();
              }
              ctx2d.beginPath();
              ctx2d.moveTo(gx - 14, gy - 36);
              ctx2d.lineTo(gx + 14, gy - 36);
              ctx2d.moveTo(gx - 14, gy - 18);
              ctx2d.lineTo(gx + 14, gy - 18);
              ctx2d.stroke();
            } else {
              // Raised portcullis & glowing open cyan aqueduct passage!
              const pulse = 0.68 + Math.sin(tNow * 5) * 0.22;
              const pg = ctx2d.createLinearGradient(gx, gy - 54, gx, gy);
              pg.addColorStop(0, '#e0f2fe');
              pg.addColorStop(0.5, '#38bdf8');
              pg.addColorStop(1, 'rgba(14, 116, 144, 0.35)');
              ctx2d.globalAlpha = pulse;
              ctx2d.fillStyle = pg;
              ctx2d.fillRect(gx - 14, gy - 54, 28, 54);
              ctx2d.globalAlpha = 1;
              // Raised teeth peeking under lintel
              ctx2d.strokeStyle = '#94a3b8';
              ctx2d.lineWidth = 2;
              for (let bx = gx - 10; bx <= gx + 10; bx += 5) {
                ctx2d.beginPath();
                ctx2d.moveTo(bx, gy - 54);
                ctx2d.lineTo(bx, gy - 46);
                ctx2d.stroke();
              }
            }
            ctx2d.restore();
            text(locked ? 'EAST SLUICE GATE [SEALED]' : 'EAST SLUICE GATE', gx, gy - 72, locked ? '#94a3b8' : '#7fe0ff', 'center');
            if (near) {
              const lockHint = S.cisternRaid?.stage === 1 ? 'LIGHT ALL 3 BRAZIERS' : 'CLEAR STAGE OBJECTIVE';
              text(locked ? lockHint : `[${useKey}] ADVANCE STAGE`, gx, gy + 14, locked ? '#fbbf24' : '#ffffff', 'center');
            }
            return;
          }
          const purposeLabel =
            ex.label ||
            (ex.kind === 'boss' ? 'BOSS GATE' : ex.kind === 'side' || ex.kind === 'secret' ? 'SIDE WING' : 'CONTINUE');
          const lockText = ex.lockReason || (ex.kind === 'boss' ? 'CLEAR OBJECTIVE' : 'CLEAR FOES');
          drawIsoPortalGate(
            ctx2d,
            ex.x,
            ex.y,
            20,
            exCol,
            tNow,
            locked ? `${purposeLabel} [LOCKED]` : purposeLabel,
            near ? (locked ? lockText : `[${useKey}] ENTER`) : undefined,
            locked,
            text
          );
        }
      });
    });

    if (S.bossExit) {
      const bx = S.bossExit;
      const near = P && Math.hypot(P.x - bx.x, P.y - bx.y) < 58;
      drawables.push({
        sortY: bx.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            bx.x,
            bx.y,
            22,
            '#ffe066',
            tNow,
            bx.label || 'ASCENSION EXIT',
            near ? `[${useKey}] DEPART` : undefined,
            false,
            text
          )
      });
    }

    // Trial Altar
    if (S.trialAltar) {
      const alt = S.trialAltar;
      const near = P && Math.hypot(P.x - alt.x, P.y - alt.y) < 52;
      drawables.push({
        sortY: alt.y,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, alt.x, alt.y, 16, 0, 0.5);
          box(alt.x - 12, alt.y - 18, 24, 18, '#334155');
          box(alt.x - 10, alt.y - 22, 20, 4, alt.used ? '#64748b' : '#ffe066');
          text(alt.label || 'ASCENDANCY ALTAR', alt.x, alt.y - 30, '#ffe066', 'center');
          if (near && !alt.used) text(`[${useKey}] CLAIM RITE`, alt.x, alt.y + 14, '#ffffff', 'center');
        }
      });
    }

    // Side Room Door & Return Door & Fixtures
    if (!S.inSideRoom && S.sideDoor) {
      const sd = S.sideDoor;
      const near = P && Math.hypot(P.x - sd.x, P.y - sd.y) < 52;
      drawables.push({
        sortY: sd.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            sd.x,
            sd.y,
            18,
            sd.color || '#c084fc',
            tNow,
            sd.label || 'SECRET VAULT',
            near ? `[${useKey}] ENTER` : undefined,
            false,
            text
          )
      });
    }
    if (S.inSideRoom && S.sideReturnDoor) {
      const sr = S.sideReturnDoor;
      const near = P && Math.hypot(P.x - sr.x, P.y - sr.y) < 52;
      drawables.push({
        sortY: sr.y,
        draw: (ctx2d) =>
          drawIsoPortalGate(
            ctx2d,
            sr.x,
            sr.y,
            18,
            '#7fe0ff',
            tNow,
            'RETURN TO ROOM',
            near ? `[${useKey}] EXIT` : undefined,
            false,
            text
          )
      });
    }
    if (S.inSideRoom && Array.isArray(S.sideFixtures)) {
      S.sideFixtures.forEach((fix: any) => {
        const near = P && Math.hypot(P.x - fix.x, P.y - fix.y) < 48;
        drawables.push({
          sortY: fix.y,
          draw: (ctx2d) => {
            drawIsoShadow(ctx2d, fix.x, fix.y, 12, 0, 0.45);
            box(fix.x - 9, fix.y - 18, 18, 18, fix.used ? '#334155' : '#4c1d95');
            box(fix.x - 10, fix.y - 21, 20, 4, fix.used ? '#64748b' : fix.color || '#ffe066');
            text(fix.label || 'LECTERN', fix.x, fix.y - 28, fix.used ? '#94a3b8' : fix.color || '#ffe066', 'center');
            if (near && !fix.used) text(`[${useKey}]`, fix.x, fix.y + 13, '#ffffff', 'center');
          }
        });
      });
    }

    // Captive Artisan Rescue NPC
    if (S.rescueNpc && !S.rescueNpc.rescued) {
      const rn = S.rescueNpc;
      const near = P && Math.hypot(P.x - rn.x, P.y - rn.y) < 52;
      drawables.push({
        sortY: rn.y,
        draw: (ctx2d) => {
          drawIsoNpc(ctx2d, rn.x, rn.y, '#ffe066', rn.id || 'merchant', tNow);
          text(`CAPTIVE ${String(rn.name || 'ARTISAN').toUpperCase()}`, rn.x, rn.y - 30, '#ffe066', 'center');
          if (near) text(`[${useKey}] RESCUE`, rn.x, rn.y + 13, '#ffffff', 'center');
        }
      });
    }

    // Spirit Barrier Walls & Soul Puzzles
    (S.spiritWalls || []).forEach((sw: any) => {
      const wall = sw.wall || sw;
      const wx = wall.x ?? sw.x;
      const wy = wall.y ?? sw.y;
      const ww = wall.w ?? sw.w ?? 16;
      const wh = wall.h ?? sw.h ?? 72;
      drawables.push({
        sortY: wy + wh,
        draw: (ctx2d) => {
          ctx2d.save();
          ctx2d.globalAlpha = P?.spectral ? 0.24 : 0.78;
          ctx2d.fillStyle = '#0d9488';
          ctx2d.fillRect(Math.round(wx), Math.round(wy - 22), Math.round(ww), Math.round(wh + 22));
          ctx2d.strokeStyle = '#9bf2ea';
          ctx2d.lineWidth = 1.6;
          ctx2d.strokeRect(Math.round(wx), Math.round(wy - 22), Math.round(ww), Math.round(wh + 22));
          ctx2d.restore();
          if (P && Math.hypot(P.x - (wx + ww * 0.5), P.y - (wy + wh * 0.5)) < 82) {
            text(P.spectral ? 'PHASE THROUGH' : 'SPIRIT WALL [R]', wx + ww * 0.5, wy - 28, '#9bf2ea', 'center');
          }
        }
      });
    });

    (S.spiritPuzzles || []).forEach((sp: any) => {
      const near = P && Math.hypot(P.x - sp.x, P.y - sp.y) < 48;
      drawables.push({
        sortY: sp.y,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, sp.x, sp.y, 12, 0, 0.4);
          ctx2d.save();
          ctx2d.strokeStyle = sp.solved ? '#4ade80' : '#9bf2ea';
          ctx2d.lineWidth = 2;
          ctx2d.beginPath();
          ctx2d.ellipse(sp.x, sp.y, 14, 14 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.fillStyle = sp.solved ? '#4ade80' : '#9bf2ea';
          ctx2d.beginPath();
          ctx2d.arc(sp.x, sp.y - 16 + Math.sin(tNow * 5) * 2, 5, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.restore();
          if (near && !sp.solved) {
            text(P?.spectral ? `ATTUNE [${useKey}]` : 'SOUL FORM [R]', sp.x, sp.y - 28, '#9bf2ea', 'center');
          }
        }
      });
    });
  }

  // 6f. Ground Loot Drops (Y-sorted with Exotic pillars & iLvl visibility)
  drops.forEach((d) => {
    const dist = P ? Math.hypot(P.x - d.x, P.y - d.y) : 999;
    const near = dist < 44;
    const midNear = dist < 135;
    drawables.push({
      sortY: d.y,
      draw: (ctx2d) => drawIsoDrop(ctx2d, d, tNow, near, midNear, useKey, RAR, text)
    });
  });

  // 6g. Local Minions & Turrets / Clones (Y-sorted — zero duplicate draw!)
  minions.forEach((m) => {
    const bp = MINION_BLUEPRINTS[m.archId as MinionArchetypeId];
    drawables.push({
      sortY: m.y,
      draw: (ctx2d) => {
        drawIsoShadow(ctx2d, m.x, m.y, 8, 0, 0.42);
        drawMinion(ctx2d, { ...m, id: m.archId, color: bp?.color, glow: bp?.glow }, tNow + (m.seed || 0));
      }
    });
  });

  if (P) {
    if (Array.isArray(P.stormPylons)) {
      P.stormPylons.forEach((pl: any) => {
        drawables.push({
          sortY: pl.y,
          draw: (ctx2d) => {
            drawIsoShadow(ctx2d, pl.x, pl.y, 7, 0, 0.42);
            box(pl.x - 3, pl.y - 22, 6, 22, '#334155');
            box(pl.x - 4, pl.y - 26, 8, 5, '#ffe066');
          }
        });
      });
    }
    if (P.ballistaTurret) {
      const bt = P.ballistaTurret;
      drawables.push({
        sortY: bt.y,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, bt.x, bt.y, 10, 0, 0.45);
          box(bt.x - 7, bt.y - 12, 14, 12, '#78350f');
          box(bt.x - 9, bt.y - 15, 18, 4, '#f59e0b');
        }
      });
    }
    if (P.reaperCompanion) {
      const rp = P.reaperCompanion;
      drawables.push({
        sortY: rp.y,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, rp.x, rp.y, 9, 0, 0.45);
          box(rp.x - 6, rp.y - 18, 12, 16, '#581c87');
          box(rp.x - 4, rp.y - 22, 8, 6, '#e2e8f0');
          box(rp.x + (rp.face || 1) * 5, rp.y - 19, 3, 14, '#c084fc');
        }
      });
    }
    if (Array.isArray(P.shadowClones)) {
      P.shadowClones.forEach((sc: any) => {
        drawables.push({
          sortY: sc.y,
          draw: (ctx2d) => {
            drawIsoShadow(ctx2d, sc.x, sc.y, 8, 0, 0.3);
            ctx2d.save();
            ctx2d.globalAlpha = 0.68;
            box(sc.x - 5, sc.y - 18, 10, 18, sc.kind === 'wraith' ? '#9bf2ea' : '#a855f7');
            ctx2d.restore();
          }
        });
      });
    }
  }

  // 6h. Enemies, Raid-Exclusive Cistern Foes, Bosses & Training Dummies (strictly Y-sorted!)
  foes.forEach((e) => {
    if (e.type === 'boss') big = e;
    drawables.push({
      sortY: e.y,
      draw: (ctx2d) => {
        if (e.born > 0) {
          drawIsoTelegraphCircle(ctx2d, e.x, e.y, 12, '#ff6b6b', 1 - clamp(e.born / 0.5, 0, 1));
          return;
        }
        if (e.isBossConstruct) {
          drawIsoShadow(ctx2d, e.x, e.y, 12, 0, 0.42);
          drawBossConstruct(ctx2d, e, tNow);
          return;
        }
        if (e.isRefractionCrystal) {
          return; // Rendered as bespoke faceted Refraction Basin Crystal in drawCisternAndReliquaryWorld
        }

        const rar: EnemyRarity = (e.rarity || 0) as EnemyRarity;
        const rCol = ENEMY_RARITY_META[rar]?.color || '#d4d8e8';
        const hasCursed = (e.mods || []).some((m: string) => ENEMY_MODIFIERS[m]?.corrupted);

        // Rare/Cursed elliptical floor aura ring
        if (rar > 0 && e.type !== 'boss' && e.type !== 'dummy') {
          ctx2d.save();
          ctx2d.strokeStyle = hasCursed ? '#ff4d79' : rCol;
          ctx2d.lineWidth = rar === 3 || hasCursed ? 2 : 1.2;
          ctx2d.globalAlpha = 0.65;
          const rx = Math.max(12, (e.w || 18) * 0.72);
          ctx2d.beginPath();
          ctx2d.ellipse(e.x, e.y, rx, rx * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.restore();
        }

        const isCisternFoe = Boolean(
          e.cisternKind ||
            e.isEchoPillar ||
            e.isAbyssalCore ||
            String(e.spr || e.sprite || '').startsWith('cistern_')
        );

        // Render Bosses & Cistern Raid Entities:
        // - Cistern Raid Bosses -> Monumental Cathedral-Machine renderer (Thalassar, Vespera & Nyx, Heart)
        // - Pinnacle Bosses -> Classic Calamity-grade multi-layer pixel sprites (Vaelor, Nyxara, Malakor, Vexarion, Aurelius)
        // - Campaign / Act / Secret / Trial Bosses -> Classic Detailed Boss Pixel Art + Crown
        if (e.type === 'boss') {
          const rawBossId = String(e.reliquaryBossId || e.pinnacleBossId || e.bossId || e.id || '');
          if (e.reliquaryBossId || rawBossId.startsWith('reliquary_')) {
            // Subtle harmonic mirror-tether ribbon linking Vespera & Nyx when both Twins stand
            if (e.reliquaryBossId === 'reliquary_twins' && e.twinRole === 'vespera') {
              const nyxMate = foes.find((f) => !f.dead && f.twinRole === 'nyx');
              if (nyxMate) {
                ctx2d.save();
                const lg = ctx2d.createLinearGradient(e.x, e.y - 44, nyxMate.x, nyxMate.y - 44);
                lg.addColorStop(0, 'rgba(127, 224, 255, 0.45)');
                lg.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
                lg.addColorStop(1, 'rgba(232, 121, 249, 0.45)');
                ctx2d.strokeStyle = lg;
                ctx2d.lineWidth = 2.2;
                ctx2d.setLineDash([8, 6]);
                ctx2d.lineDashOffset = -tNow * 32;
                ctx2d.beginPath();
                ctx2d.moveTo(e.x, e.y - 44);
                ctx2d.lineTo(nyxMate.x, nyxMate.y - 44);
                ctx2d.stroke();
                ctx2d.setLineDash([]);
                ctx2d.restore();
              }
            }
            drawCisternMonumentBoss(ctx2d, e, tNow, S.cisternRaid || S.reliquaryArena);
          } else if (e.pinnacleBossId || rawBossId.startsWith('pinnacle_')) {
            drawPinnacleBossArt(ctx2d, e, tNow);
          } else {
            drawDetailedEnemyArt(ctx2d, e, tNow);
          }

          // Phase invulnerability aura
          if (e.phaseInvuln > 0) {
            ctx2d.save();
            ctx2d.strokeStyle = '#ffe066';
            ctx2d.lineWidth = 2;
            ctx2d.beginPath();
            ctx2d.ellipse(e.x, e.y, Math.max(24, e.w * 0.85), Math.max(15, e.w * 0.85 * ISO_ELLIPSE_Y), 0, 0, Math.PI * 2);
            ctx2d.stroke();
            ctx2d.restore();
          }

          // Cistern Boss Entry Stare Aura
          if (S.cisternRaid && S.cisternRaid.pullState === 'countdown' && e.reliquaryBossId) {
            const sp = clamp(1 - (S.cisternRaid.pullCountdown || 0) / 2.0, 0, 1);
            const glareCol =
              e.reliquaryBossId === 'reliquary_twins'
                ? '#e879f9'
                : e.reliquaryBossId === 'reliquary_heart'
                  ? '#38bdf8'
                  : '#fbbf24';
            ctx2d.save();
            ctx2d.strokeStyle = glareCol;
            ctx2d.globalAlpha = 0.78 * (1 - sp * 0.4);
            ctx2d.lineWidth = 2.2;
            const rr = Math.max(28, e.w * 0.7) + sp * 46;
            ctx2d.beginPath();
            ctx2d.ellipse(e.x, e.y, rr, rr * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
            ctx2d.stroke();
            ctx2d.restore();
          }

          // Boss wind-up isometric floor telegraph
          if (e.wind > 0) {
            const tCol = e.actColor || e.projColor || '#ffe066';
            const rad = e.act === 'swipe' ? (e.w || 34) * 0.65 + 34 : Math.max(e.w || 30, e.h || 34) * 0.78 + 14;
            drawIsoTelegraphCircle(ctx2d, e.x, e.y, rad, tCol, 0.75, e.actLabel ? `! ${e.actLabel}` : undefined);
          }
        } else if (isCisternFoe) {
          drawCisternMonumentEnemy(ctx2d, e, tNow, S.cisternRaid || S.reliquaryArena, drawCisternSymbolGlyph);
          if (e.wind > 0) {
            const isElite = rar >= 2 || hasCursed;
            const tRad = isElite ? Math.max(26, (e.w || 20) * 1.28) : Math.max(18, (e.w || 18) * 0.92);
            drawIsoTelegraphCircle(
              ctx2d,
              e.x,
              e.y,
              tRad,
              hasCursed ? '#ff4d79' : isElite ? '#ff8c42' : '#7fe0ff',
              0.78,
              isElite ? '! ELITE' : undefined
            );
            if (!isElite) text('!', e.x, e.y - (e.h || 20) - 14, '#7fe0ff', 'center');
          }
        } else {
          drawIsoEnemy(ctx2d, e, tNow);
          if (e.wind > 0) {
            const isElite = rar >= 2 || hasCursed;
            const tRad = isElite ? Math.max(25, (e.w || 20) * 1.25) : Math.max(16, (e.w || 18) * 0.88);
            const tCol = hasCursed ? '#ff4d79' : isElite ? '#ff8c42' : '#ffe066';
            drawIsoTelegraphCircle(ctx2d, e.x, e.y, tRad, tCol, isElite ? 0.82 : 0.7, isElite ? '! ELITE' : undefined);
            if (!isElite) text('!', e.x, e.y - (e.h || 20) - 14, '#ffe066', 'center');
          }
        }

        // Calm, strobe-free hit feedback (subtle warm/brine rim outline throttled to >=0.20s so rapid procs never strobe!)
        if (e.hitAt && tNow - e.hitAt < 0.08 && (!e.lastHitRimAt || tNow - e.lastHitRimAt < 0.085 || tNow - e.lastHitRimAt >= 0.20)) {
          if (!e.lastHitRimAt || tNow - e.lastHitRimAt >= 0.20) e.lastHitRimAt = tNow;
          const rimFade = clamp(1 - (tNow - e.lastHitRimAt) / 0.09, 0, 1);
          if (rimFade > 0.05) {
            ctx2d.save();
            ctx2d.strokeStyle = isCisternFoe ? 'rgba(125, 211, 252, 0.52)' : 'rgba(255, 196, 128, 0.52)';
            ctx2d.globalAlpha = rimFade;
            ctx2d.lineWidth = 1.6;
            ctx2d.beginPath();
            ctx2d.ellipse(e.x, e.y - (e.h || 20) * 0.48, (e.w || 18) * 0.54, (e.h || 20) * 0.50, 0, 0, Math.PI * 2);
            ctx2d.stroke();
            ctx2d.restore();
          }
        }

        // Status & combo primer pips
        const eh = e.h || 22;
        if (has(e, 'burn')) box(e.x - 6, e.y - eh - 6, 3, 3, '#ff7a3d');
        if (has(e, 'poison')) box(e.x - 1, e.y - eh - 6, 3, 3, '#8ee05a');
        if (has(e, 'chill')) box(e.x + 4, e.y - eh - 6, 3, 3, '#7fe0ff');
        if ((e.brittleT || 0) > 0) box(e.x - 10, e.y - eh - 6, 3, 3, '#e0fbff');
        if ((e.sunderT || 0) > 0) box(e.x + 8, e.y - eh - 6, 3, 3, '#ff9a47');
        if ((e.markedT || 0) > 0) box(e.x - 1, e.y - eh - 17, 3, 3, '#ffe066');
        if ((e.primedT || 0) > 0) box(e.x + 3, e.y - eh - 17, 3, 3, '#c084fc');
        if ((e.deadeyeMarkT || 0) > 0) box(e.x - 5, e.y - eh - 17, 3, 3, '#38bdf8');
        if ((e.deathMarkT || 0) > 0) box(e.x + 7, e.y - eh - 17, 3, 3, '#e056fd');

        // Health bar, affix pips & Spirit Shield
        if (e.type !== 'dummy' && e.type !== 'boss') {
          const pips: string[] = [];
          (e.affixes || []).forEach((a: string) =>
            pips.push(
              a === 'blazing' || a === 'volatile'
                ? '#ff7a3d'
                : a === 'frostbound'
                  ? '#7fe0ff'
                  : a === 'stormforged' || a === 'swift'
                    ? '#ffe066'
                    : '#c98aff'
            )
          );
          (e.mods || []).forEach((m: string) => pips.push(ENEMY_MODIFIERS[m]?.corrupted ? '#ff4d79' : '#c98aff'));
          if (pips.length > 0) {
            const totalW = pips.length * 4 - 1;
            const sx = e.x - totalW / 2;
            pips.slice(0, 6).forEach((pc, pi) => box(sx + pi * 4, e.y - eh - 15, 3, 3, pc));
          }
          // Clamp & hide non-boss nameplates whenever an active telegraph or wind-up is overlapping nearby
          const telegraphNear =
            e.wind > 0 ||
            hazards.some((hz) => Math.hypot(hz.x - e.x, hz.y - e.y) < (hz.r || 36) + 28) ||
            foes.some((other) => other !== e && !other.dead && other.wind > 0 && Math.hypot(other.x - e.x, other.y - e.y) < 56);
          if (!telegraphNear && (rar === 3 || hasCursed) && P && Math.hypot(P.x - e.x, P.y - e.y) < 165) {
            const labelY = Math.max(camY + 18, e.y - eh - 19);
            text(e.name, e.x, labelY, hasCursed ? '#ff7096' : rCol, 'center');
          }
          if (e.spiritShield) {
            ctx2d.save();
            ctx2d.strokeStyle = '#9bf2ea';
            ctx2d.lineWidth = 1.6;
            ctx2d.setLineDash([4, 3]);
            ctx2d.beginPath();
            ctx2d.ellipse(e.x, e.y, Math.max(16, (e.w || 18) * 0.9), Math.max(10, (e.w || 18) * 0.9 * ISO_ELLIPSE_Y), 0, 0, Math.PI * 2);
            ctx2d.stroke();
            ctx2d.setLineDash([]);
            ctx2d.restore();
          }
          if (e.hp < e.max || rar > 0 || hasCursed) {
            box(e.x - 10, e.y - eh - 10, 20, 2.5, '#10121c');
            box(e.x - 10, e.y - eh - 10, Math.max(0, (20 * e.hp) / Math.max(1, e.max)), 2.5, hasCursed ? '#ff4d79' : rar > 0 ? rCol : '#ff6b6b');
          }
        }

        // Smart Training Dummy Live DPS Banner
        if (e.type === 'dummy') {
          const dpsVal = Math.round(e.dps || 0);
          text(e.name || 'TRAINING DUMMY', e.x, e.y - eh - 28, '#ffe066', 'center');
          if (dpsVal > 0) {
            text(`${dpsVal.toLocaleString()} DPS`, e.x, e.y - eh - 18, '#7fe0ff', 'center');
          }
        }

        // Sceptre Command Target Mark
        if (S.minionMark === e && (S.minionMarkT || 0) > 0 && !e.dead) {
          const my = e.y - eh - 24 + Math.sin(tNow * 8) * 1.8;
          ctx2d.save();
          ctx2d.strokeStyle = '#e056fd';
          ctx2d.lineWidth = 1.6;
          ctx2d.beginPath();
          ctx2d.arc(e.x, my, 5.5, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.restore();
        }
      }
    });
  });

  // 6i. Remote Co-op Players & Synced Minions (Y-sorted 3/4 Heroes!)
  if (mpClient.inRoom) {
    Object.values(mpClient.remotePlayers).forEach((rp: any) => {
      if (rp.zoneId !== curZone) return;
      const pCol = rp.partyColor || '#38bdf8';
      if (Array.isArray(rp.minions) && rp.minions.length) {
        rp.minions.forEach((rm: any) => {
          const bp = MINION_BLUEPRINTS[rm.archId as MinionArchetypeId];
          const mPos = mpClient.sampleRemoteMinion(rp.playerId, rm, lastFrameDt);
          drawables.push({
            sortY: mPos.y,
            draw: (ctx2d) => {
              drawIsoShadow(ctx2d, mPos.x, mPos.y, 8, 0, 0.38);
              drawMinion(ctx2d, { ...rm, x: mPos.x, y: mPos.y, id: rm.archId, color: bp?.color, glow: bp?.glow, ownerColor: pCol }, tNow + (rm.seed || 0));
            }
          });
        });
      }
      const sm = mpClient.sampleRemotePlayer(rp.playerId, lastFrameDt);
      let rx = sm ? sm.x : rp.x;
      let ry = sm ? sm.y : rp.y;
      let rz = sm?.z ?? rp.z ?? 0;
      let rFace = sm ? sm.face : rp.face;
      let rAim = sm ? sm.aimAngle : rFace > 0 ? 0 : Math.PI;
      let rWalkT = sm ? sm.walkT : 0;
      const ec = S.cisternRaid?.entryCutscene;
      if (ec && Array.isArray(ec.formation)) {
        const slot = ec.formation.find((f: any) => f.playerId === rp.playerId);
        if (slot) {
          const fFrac = clamp((ec.t - (0.35 + (slot.delay || 0))) / Math.max(0.25, (ec.maxT || 1.95) - (0.35 + (slot.delay || 0))), 0, 1);
          const fEase = fFrac * fFrac * (3 - 2 * fFrac);
          rx = slot.startX + (slot.endX - slot.startX) * fEase;
          ry = slot.y;
          rz = 0;
          rFace = 1;
          rAim = 0;
          rWalkT = fFrac > 0.02 && fFrac < 0.98 ? ec.t * 11 : 0;
        }
      }
      const rProxy = {
        x: rx,
        y: ry,
        z: rz,
        vx: 0,
        vy: 0,
        face: rFace,
        walkT: rWalkT,
        spectral: rp.spectral,
        downed: !!rp.downed,
        roll: sm ? sm.roll : 0,
        swing: sm ? sm.swing : 0,
        swingAngle: rAim,
        aimAngle: rAim
      };
      drawables.push({
        sortY: ry,
        draw: (ctx2d) => {
          if (!rp.downed && Array.isArray(rp.activeAuras) && rp.activeAuras.length) {
            drawActiveAuraVfx(rx, ry, rp.activeAuras, tNow);
          }
          drawIsoPlayer(ctx2d, rProxy, rp.cls || 'warrior', tNow, {
            isRemote: true,
            partyColor: pCol,
            weaponBase: rp.gearVisuals?.main?.base || rp.gearVisuals?.weaponBase,
            isYamato: (rp.gearVisuals?.main?.base || rp.gearVisuals?.weaponBase) === 'yamato',
            gear: rp.gearVisuals,
            race: rp.race || 'human',
            cloakColor: rp.appearance?.cloakColor,
            skinColor: rp.appearance?.skin || rp.appearance?.skinColor,
            hairColor: rp.appearance?.hairColor,
            eyeColor: rp.appearance?.eyeColor,
            trimColor: rp.appearance?.trimColor,
            hairStyle: rp.appearance?.hairStyle,
            detail: rp.appearance?.detail,
            backStyle: rp.appearance?.backStyle,
            auraStyle: rp.appearance?.auraStyle,
            hideHelm: Boolean(rp.appearance?.hideHelm)
          });
          const hpRatio = clamp((rp.hp || 0) / Math.max(1, rp.maxHp || 100), 0, 1);
          box(rx - 14, ry - 32 - rz, 28, 3, '#101421');
          box(rx - 13, ry - 31 - rz, Math.round(26 * hpRatio), 1.5, rp.downed ? '#ff5d6c' : pCol);
          const isLeader = mpClient.leaderId === rp.playerId;
          const lvTag = rp.lvl >= MAX_LEVEL && (rp.prestige || 0) > 0 ? `Lv100(${rp.prestige})` : `Lv${rp.lvl}`;
          const rpTelegraphNear = hazards.some((hz) => Math.hypot(hz.x - rx, hz.y - ry) < (hz.r || 36) + 22);
          if (!rpTelegraphNear || rp.downed) {
            text(`${isLeader ? '★ ' : ''}${rp.name} (${lvTag})`, rx, Math.max(camY + 16, ry - 37 - rz), pCol, 'center');
            const rpTitle = getTitleById(rp.equippedTitle);
            if (rpTitle && !rp.downed) {
              text(`✦ ${rpTitle.label}`, rx, Math.max(camY + 26, ry - 46 - rz), rpTitle.color || '#ffe066', 'center');
            }
          }
          if (rp.downed && P) {
            const near = Math.hypot(P.x - rx, P.y - ry) < 58;
            text(near ? `REVIVE ${rp.name.toUpperCase()} [${useKey}]` : 'DOWNED — REVIVE!', rx, ry - 48, '#ff5d6c', 'center');
          }
        }
      });
    });
  }

  // 6j. Detached Mortal Body Anchor (Soul Form)
  if (P && P.spectral && P.bodyActive && Number.isFinite(P.bodyX) && Number.isFinite(P.bodyY)) {
    const bx = P.bodyX;
    const by = P.bodyY;
    drawables.push({
      sortY: by,
      draw: (ctx2d) => {
        ctx2d.save();
        const midX = (bx + P.x) * 0.5;
        const midY = (by + P.y) * 0.5 - 16 - Math.sin(tNow * 4) * 4;
        ctx2d.strokeStyle = 'rgba(155, 242, 234, 0.42)';
        ctx2d.lineWidth = 2.6;
        ctx2d.beginPath();
        ctx2d.moveTo(bx, by - 10);
        ctx2d.quadraticCurveTo(midX, midY, P.x, P.y - 10 - (P.z || 0));
        ctx2d.stroke();
        ctx2d.strokeStyle = 'rgba(155, 242, 234, 0.58)';
        ctx2d.lineWidth = 1.4;
        ctx2d.beginPath();
        ctx2d.ellipse(bx, by, 13, 13 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
        ctx2d.stroke();
        ctx2d.restore();
        drawIsoPlayer(
          ctx2d,
          { x: bx, y: by, z: 0, vx: 0, vy: 0, face: P.bodyFace || 1, walkT: 0, spectral: false, roll: 0, swing: 0, aimAngle: (P.bodyFace || 1) > 0 ? 0.25 : Math.PI - 0.25 },
          hero?.cls || 'warrior',
          tNow,
          {
            weaponBase: ST?.weapon,
            isYamato: hasU('yamato'),
            gear: hero?.gear,
            race: hero?.race || 'human',
            cloakColor: hero?.appearance?.cloakColor,
            skinColor: hero?.appearance?.skin || hero?.appearance?.skinColor,
            hairColor: hero?.appearance?.hairColor,
            eyeColor: hero?.appearance?.eyeColor,
            trimColor: hero?.appearance?.trimColor,
            hairStyle: hero?.appearance?.hairStyle,
            detail: hero?.appearance?.detail,
            backStyle: hero?.appearance?.backStyle,
            auraStyle: hero?.appearance?.auraStyle,
            hideHelm: Boolean(hero?.appearance?.hideHelm)
          }
        );
        if (Math.hypot(P.x - bx, P.y - by) > 36) {
          text('BODY [R]', bx, by - 32, '#9bf2ea', 'center');
        }
      }
    });
  }

  // 6k. Local Player (3/4 Isometric Hero + Recall Arcane Pillar)
  if (P) {
    drawables.push({
      sortY: P.y,
      draw: (ctx2d) => {
        if (recallActive && menuHidden) {
          const prog = clamp(recallChannelT / RECALL_DURATION, 0, 1);
          const pulse = 0.6 + 0.4 * Math.sin(tNow * 12);
          ctx2d.save();
          const beamW = 14 + prog * 18;
          const beamGrad = ctx2d.createLinearGradient(P.x, P.y, P.x, P.y - 78);
          beamGrad.addColorStop(0, `rgba(127, 224, 255, ${(0.22 + prog * 0.35).toFixed(2)})`);
          beamGrad.addColorStop(0.65, `rgba(255, 224, 102, ${(0.14 + prog * 0.24).toFixed(2)})`);
          beamGrad.addColorStop(1, 'rgba(127, 224, 255, 0)');
          ctx2d.fillStyle = beamGrad;
          ctx2d.fillRect(P.x - beamW / 2, P.y - 78, beamW, 78);
          ctx2d.strokeStyle = prog > 0.78 ? '#ffe066' : '#7fe0ff';
          ctx2d.lineWidth = 1.5;
          ctx2d.globalAlpha = 0.72 + 0.25 * pulse;
          ctx2d.beginPath();
          ctx2d.ellipse(P.x, P.y, 16 + prog * 8, (16 + prog * 8) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.restore();
        }
        drawIsoPlayer(ctx2d, P, hero?.cls || 'warrior', tNow, {
          weaponBase: ST?.weapon,
          isYamato: hasU('yamato'),
          gear: hero?.gear,
          race: hero?.race || 'human',
          cloakColor: hero?.appearance?.cloakColor,
          skinColor: hero?.appearance?.skin || hero?.appearance?.skinColor,
          hairColor: hero?.appearance?.hairColor,
          eyeColor: hero?.appearance?.eyeColor,
          trimColor: hero?.appearance?.trimColor,
          hairStyle: hero?.appearance?.hairStyle,
          detail: hero?.appearance?.detail,
          backStyle: hero?.appearance?.backStyle,
          auraStyle: hero?.appearance?.auraStyle,
          hideHelm: Boolean(hero?.appearance?.hideHelm)
        });
      }
    });
  }

  // 7. Strict Isometric Painter's Algorithm Depth Sort
  drawables.sort((a, b) => a.sortY - b.sortY);
  for (let i = 0; i < drawables.length; i++) {
    drawables[i].draw(g);
  }

  // 8. Post-Sort World Burst FX (Distinct Per-Enemy Death Dissolves, Level-Up Pillars, Co-op Revive Beacons, Isometric Rain)
  deathAnims.forEach((da) => {
    const prog = 1 - clamp(da.t / Math.max(0.01, da.maxT), 0, 1);
    const style = da.style || 'ash_crumble';
    g.save();
    g.globalAlpha = (1 - prog) * 0.88;
    const rad = (da.boss ? 28 : 12) + prog * (da.boss ? 44 : 20);
    if (style === 'glass_crack') {
      // Looking-Glass Husk: faceted silver/crimson mirror shards exploding radially
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = Math.max(1, (1 - prog) * 2.4);
      g.beginPath();
      g.ellipse(da.x, da.y, rad, rad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3 + 0.35;
        const dist = prog * 24;
        const sx = da.x + Math.cos(ang) * dist;
        const sy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y - prog * 6;
        g.fillStyle = k % 2 === 0 ? '#f8fafc' : '#fb7185';
        g.beginPath();
        g.moveTo(sx, sy - 5);
        g.lineTo(sx + 3.5, sy);
        g.lineTo(sx, sy + 4);
        g.lineTo(sx - 3.5, sy);
        g.closePath();
        g.fill();
      }
    } else if (style === 'brine_pop') {
      // Brine Cantor / Riptide Larva: turquoise seafoam burst + rising splash beads
      g.fillStyle = 'rgba(56, 189, 248, 0.24)';
      g.beginPath();
      g.ellipse(da.x, da.y, rad * 1.1, rad * 1.1 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 2 * (1 - prog);
      g.stroke();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3 + prog * 0.9;
        const dist = prog * 20;
        g.fillStyle = k % 2 === 0 ? '#2dd4bf' : '#e0f2fe';
        g.beginPath();
        g.arc(da.x + Math.cos(ang) * dist, da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y - Math.sin(prog * Math.PI) * 10, 2.6 * (1 - prog * 0.5), 0, Math.PI * 2);
        g.fill();
      }
    } else if (style === 'salt_shatter') {
      // Salt-Veined Sentinel: heavy crystalline salt/limestone blocks fracturing outward
      g.strokeStyle = '#e0f2fe';
      g.lineWidth = 2.4 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y, rad, rad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 5; k++) {
        const ang = (k * Math.PI * 2) / 5;
        const dist = prog * 22;
        box(da.x + Math.cos(ang) * dist - 3, da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y - 2, 5, 5, k % 2 === 0 ? '#cbd5e1' : '#7fe0ff');
      }
    } else if (style === 'bronze_sink') {
      // Anchor Dredger: dark water whirlpool + brass rivets scattering
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 2.6 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y, rad * 1.25, rad * 1.25 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 5; k++) {
        const ang = (k * Math.PI * 2) / 5 + prog * 1.8;
        const dist = prog * 26;
        box(da.x + Math.cos(ang) * dist - 2, da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y - 2, 4, 4, k % 2 === 0 ? '#b48a46' : '#38bdf8');
      }
    } else if (style === 'bell_ring') {
      // Echo Bell-Drone: double concentric acoustic shockwaves
      g.strokeStyle = '#c084fc';
      g.lineWidth = 2.2 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y - 8, rad * 1.15, rad * 1.15 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 1.4 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y - 8, rad * 0.68, rad * 0.68 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    } else {
      // Ash/ember crumble (Campaign units & bosses)
      g.strokeStyle = da.accent;
      g.lineWidth = Math.max(1, (1 - prog) * (da.boss ? 4 : 2.2));
      g.beginPath();
      g.ellipse(da.x, da.y, rad, rad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2 + prog * 1.4;
        const dDist = prog * (da.boss ? 28 : 14);
        box(da.x + Math.cos(ang) * dDist - 2, da.y + Math.sin(ang) * dDist * ISO_ELLIPSE_Y - 2, 4, 4, k % 2 === 0 ? da.col : da.accent);
      }
    }
    g.restore();
  });

  // Co-op Downed Ally Clamped Edge Revive Beacon (shows clear directional floor/edge marker whenever a teammate is downed!)
  if (mpClient.inRoom && P) {
    Object.values(mpClient.remotePlayers).forEach((rp: any) => {
      if (rp.zoneId !== curZone || !rp.downed) return;
      const rx = rp.x;
      const ry = rp.y;
      const pulse = 0.55 + 0.45 * Math.sin(tNow * 8);
      // Pulsing ground rescue halo around downed ally
      g.save();
      g.strokeStyle = '#ff5d6c';
      g.lineWidth = 2.2;
      g.globalAlpha = 0.6 + pulse * 0.35;
      const rRing = 18 + pulse * 6;
      g.beginPath();
      g.ellipse(rx, ry + 1, rRing, rRing * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();

      // If downed ally is near/outside current viewport, draw a clamped directional revive chevron!
      const margin = 34;
      const offScreen = rx < cam + margin || rx > cam + viewW - margin || ry < camY + margin || ry > camY + viewH - margin;
      if (offScreen) {
        const bx = clamp(rx, cam + margin, cam + viewW - margin);
        const by = clamp(ry, camY + margin, camY + viewH - margin);
        const ang = Math.atan2(ry - by, rx - bx);
        g.save();
        g.translate(bx, by);
        g.rotate(ang);
        g.fillStyle = '#ff5d6c';
        g.beginPath();
        g.moveTo(10, 0);
        g.lineTo(-6, -6);
        g.lineTo(-3, 0);
        g.lineTo(-6, 6);
        g.closePath();
        g.fill();
        g.restore();
        text(`REVIVE ${String(rp.name || 'ALLY').toUpperCase()}`, bx, by - 12, '#ff8fa3', 'center');
      }
    });
  }

  // Off-screen Active / Aggro / Elite / Boss Enemy Directional Edge Chevrons (keeps isometric camera fair!)
  if (P && S.mode === 'run') {
    const margin = 26;
    const offscreenTargets: { e: any; dist: number; prio: number }[] = [];
    for (let i = 0; i < foes.length; i++) {
      const e = foes[i];
      if (!e || e.dead || e.born > 0 || e.type === 'dummy' || e.isRefractionCrystal) continue;
      const offScreen =
        e.x < cam + 14 || e.x > cam + viewW - 14 || e.y < camY + 14 || e.y > camY + viewH - 14;
      if (!offScreen) continue;
      const dist = Math.hypot(e.x - P.x, e.y - P.y);
      const isBoss = e.type === 'boss';
      const isElite = (e.rarity || 0) >= 2;
      if (!isBoss && !isElite && dist > 330) continue;
      if (isElite && !isBoss && dist > 520) continue;
      offscreenTargets.push({ e, dist, prio: isBoss ? 0 : isElite ? 1 : 2 });
    }
    offscreenTargets.sort((a, b) => a.prio - b.prio || a.dist - b.dist);
    const maxIndicators = Math.min(5, offscreenTargets.length);
    for (let i = 0; i < maxIndicators; i++) {
      const { e, prio } = offscreenTargets[i];
      const bx = clamp(e.x, cam + margin, cam + viewW - margin);
      const by = clamp(e.y, camY + margin, camY + viewH - margin);
      const ang = Math.atan2(e.y - by, e.x - bx);
      const cCol = prio === 0 ? '#ffe066' : prio === 1 ? '#ff8c42' : '#ff5d6c';
      g.save();
      g.translate(bx, by);
      g.rotate(ang);
      g.fillStyle = '#090b12';
      g.beginPath();
      g.moveTo(10, 0);
      g.lineTo(-6, -6);
      g.lineTo(-3, 0);
      g.lineTo(-6, 6);
      g.closePath();
      g.fill();
      g.fillStyle = cCol;
      g.beginPath();
      g.moveTo(8.5, 0);
      g.lineTo(-4.5, -4.5);
      g.lineTo(-2, 0);
      g.lineTo(-4.5, 4.5);
      g.closePath();
      g.fill();
      g.restore();
      if (prio === 0) {
        text('BOSS', bx, by - 11, '#ffe066', 'center');
      } else if (prio === 1) {
        text('!', bx, by - 10, '#ff8c42', 'center');
      }
    }
  }

  lvlPulses.forEach((lp) => {
    const prog = 1 - clamp(lp.t / Math.max(0.01, lp.maxT), 0, 1);
    g.save();
    g.globalAlpha = (1 - prog) * 0.45;
    const pw = 14 + prog * 36;
    g.fillStyle = lp.col;
    g.fillRect(lp.x - pw / 2, lp.y - 140, pw, 140);
    g.globalAlpha = (1 - prog) * 0.9;
    g.strokeStyle = lp.col;
    g.lineWidth = 3 * (1 - prog);
    const rr = 14 + prog * 88;
    g.beginPath();
    g.ellipse(lp.x, lp.y, rr, rr * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  });

  if (rainDef && S.mode === 'run') {
    g.save();
    g.strokeStyle = rainDef.color || 'rgba(180,220,255,0.22)';
    g.globalAlpha = 0.24;
    g.lineWidth = 1;
    const count = Math.min(36, rainDef.count || 24);
    for (let i = 0; i < count; i++) {
      const rx = cam + (((i * 97 + tNow * 190) % (viewW + 80)) - 40);
      const ry = camY + (((i * 61 + tNow * 310) % (viewH + 60)) - 30);
      g.beginPath();
      g.moveTo(rx, ry);
      g.lineTo(rx - 3, ry + 9);
      g.stroke();
    }
    g.restore();
  }

  return { cam, camY, camZoom, big };
}
