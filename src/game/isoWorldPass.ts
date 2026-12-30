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
  drawIsoVowShrine,
  drawIsoCaptiveNpc,
  drawIsoEnemy,
  drawIsoTelegraphCircle,
  drawIsoRisingFlood,
  type IsoDrawable
} from './isoRenderer';
import type { PlanarReflectionAnchor } from './pbrSurfaceEngine';
const _reflectionAnchors: PlanarReflectionAnchor[] = [];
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
  drawCisternMonumentEnemy,
  drawCachedGlow,
  drawCisternForegroundAtmosphere
} from './cisternMonumentRenderer';
import { activeRenderPerf } from './perfBudgets';
import {
  snapCameraToRenderGrid,
  getTerrainElevationAt,
  computeIsoLod,
  resetIsoLights,
  pushIsoLight,
  applyIsoDynamicLightingAndGI,
  type IsoElevationZone,
  type IsoStairZone
} from './isoProjectionAndLighting';
import {
  resolveRayleighAtmosphere,
  drawRayleighSkyDome,
  drawGeometryClipmapsBackdrop,
  drawCrepuscularRays2D
} from './advancedGraphicsEngine';
import {
  isOccludedByOpaqueSolid,
  selectEnemyLod
} from './engineOptimizations';

// Reusable per-frame scratch containers (zero per-frame array allocations)
const _occludePoints: WorldPos[] = [];
const _drawables: IsoDrawable[] = [];
const _visHazards: any[] = [];
const _windingFoes: any[] = [];
const _visDrops: { d: any; near: boolean; midNear: boolean; wantsLabel: boolean; prio: number }[] = [];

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
  renderScale?: number;
  elevations?: IsoElevationZone[] | null;
  stairs?: IsoStairZone[] | null;
  drawCisternSymbolGlyph?: (g: CanvasRenderingContext2D, sym: any, x: number, y: number, sz: number, glow: number, dim: boolean) => void;
  isNpcQuestReady?: (npcId: string) => boolean;
  isQuestSystemUnlocked?: (sys: string) => boolean;
  userCameraZoom?: number;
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
  const archW = Math.round(radius * 1.48);
  const archH = Math.round(radius * 1.72);
  drawIsoShadow(g, rx, ry + 2, radius + 5, 2.5, 0.56);
  g.save();

  // Floor bounce light pool when unlocked
  if (!locked && activeRenderPerf.tryUseGlowLight()) {
    const fl = g.createRadialGradient(rx, ry, 2, rx, ry, radius * 1.85);
    fl.addColorStop(0, col);
    fl.addColorStop(0.55, 'rgba(15, 23, 42, 0.14)');
    fl.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.24 + Math.sin(t * 3.4 + rx * 0.04) * 0.06;
    g.fillStyle = fl;
    g.beginPath();
    g.ellipse(rx, ry, radius * 1.85, radius * 1.85 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }

  // Stepped carved stone & brass pedestal dais
  const baseG = g.createLinearGradient(rx - radius, ry - 4, rx + radius, ry + 8);
  baseG.addColorStop(0, '#475569');
  baseG.addColorStop(0.45, '#1e293b');
  baseG.addColorStop(1, '#090d16');
  g.fillStyle = baseG;
  g.beginPath();
  g.ellipse(rx, ry + 1, radius + 5.5, (radius + 5.5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#090d16';
  g.lineWidth = 1.4;
  g.stroke();

  const innerG = g.createLinearGradient(rx - radius, ry - 5, rx + radius, ry + 4);
  innerG.addColorStop(0, '#334155');
  innerG.addColorStop(1, '#0b1220');
  g.fillStyle = innerG;
  g.beginPath();
  g.ellipse(rx, ry - 0.5, radius + 1.5, (radius + 1.5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = locked ? '#475569' : col;
  g.lineWidth = 1.2;
  g.stroke();

  // Vortex core behind stone arch pillars
  if (!locked) {
    const pulse = 0.72 + Math.sin(t * 4.2 + rx * 0.05) * 0.22;
    const vx = rx;
    const vy = ry - archH * 0.48;
    if (activeRenderPerf.tryUseGlowLight()) {
      const vg = g.createRadialGradient(vx, vy, 1.5, vx, vy, archH * 0.58);
      vg.addColorStop(0, '#ffffff');
      vg.addColorStop(0.28, col);
      vg.addColorStop(0.75, 'rgba(12, 18, 34, 0.55)');
      vg.addColorStop(1, 'rgba(8, 12, 24, 0.12)');
      g.globalAlpha = pulse;
      g.fillStyle = vg;
    } else {
      g.globalAlpha = pulse * 0.68;
      g.fillStyle = col;
    }
    g.beginPath();
    g.ellipse(vx, vy, archW * 0.46, archH * 0.48, 0, 0, Math.PI * 2);
    g.fill();

    // Multi-ring swirling depth vortex + Fresnel shimmer arcs
    g.globalAlpha = 0.88;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.05;
    g.beginPath();
    g.ellipse(vx, vy, archW * 0.22, archH * 0.23, t * 2.2, 0, Math.PI * 1.45);
    g.stroke();
    g.strokeStyle = col;
    g.lineWidth = 1.3;
    g.beginPath();
    g.ellipse(vx, vy, archW * 0.36, archH * 0.37, -t * 1.65, 0, Math.PI * 1.55);
    g.stroke();
    g.globalAlpha = 1;
  } else {
    g.fillStyle = 'rgba(10, 15, 28, 0.88)';
    g.beginPath();
    g.ellipse(rx, ry - archH * 0.48, archW * 0.46, archH * 0.46, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#334155';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(rx - 5, ry - archH * 0.6); g.lineTo(rx + 5, ry - archH * 0.36);
    g.moveTo(rx + 5, ry - archH * 0.6); g.lineTo(rx - 5, ry - archH * 0.36);
    g.stroke();
  }

  // Faceted normal-lit stone archway pillars + brass rune channels + carved lintel
  const leftP = rx - archW / 2 - 4.5;
  const rightP = rx + archW / 2 - 1.5;
  [leftP, rightP].forEach((px, sideIdx) => {
    const pG = g.createLinearGradient(px, ry - archH, px + 6, ry - archH);
    if (sideIdx === 0) {
      pG.addColorStop(0, '#94a3b8');
      pG.addColorStop(0.55, '#475569');
      pG.addColorStop(1, '#1e293b');
    } else {
      pG.addColorStop(0, '#64748b');
      pG.addColorStop(0.55, '#334155');
      pG.addColorStop(1, '#0f172a');
    }
    g.fillStyle = '#090d16';
    g.fillRect(px - 1, ry - archH - 1, 8, archH + 2);
    g.fillStyle = pG;
    g.fillRect(px, ry - archH, 6, archH);
    // Inlaid brass capital & base plinth collars
    g.fillStyle = '#c89b4b';
    g.fillRect(px - 1, ry - 4, 8, 2.5);
    g.fillRect(px - 1, ry - archH + 2, 8, 2.5);
    // Incised glowing rune conduit
    g.fillStyle = locked ? '#334155' : col;
    g.globalAlpha = locked ? 0.45 : 0.72 + Math.sin(t * 4 + sideIdx) * 0.2;
    g.fillRect(px + 2.3, ry - archH + 7, 1.4, archH - 14);
    g.globalAlpha = 1;
  });

  // Carved arch crown lintel with keystone gem
  const lintelY = ry - archH - 5.5;
  const lG = g.createLinearGradient(leftP - 2, lintelY, leftP - 2, lintelY + 7);
  lG.addColorStop(0, '#94a3b8');
  lG.addColorStop(0.45, '#475569');
  lG.addColorStop(1, '#1e293b');
  g.fillStyle = '#090d16';
  g.fillRect(leftP - 3, lintelY - 1, archW + 14, 9);
  g.fillStyle = lG;
  g.fillRect(leftP - 2, lintelY, archW + 12, 7);
  // Brass trim rail
  g.fillStyle = '#d4a84f';
  g.fillRect(leftP - 1, lintelY + 5, archW + 10, 1.5);
  // Keystone diamond jewel
  g.fillStyle = '#090d16';
  g.beginPath();
  g.moveTo(rx, lintelY - 2.5);
  g.lineTo(rx + 4.5, lintelY + 2.5);
  g.lineTo(rx, lintelY + 7.5);
  g.lineTo(rx - 4.5, lintelY + 2.5);
  g.closePath();
  g.fill();
  g.fillStyle = locked ? '#64748b' : col;
  g.beginPath();
  g.moveTo(rx, lintelY - 1.2);
  g.lineTo(rx + 3.0, lintelY + 2.5);
  g.lineTo(rx, lintelY + 6.2);
  g.lineTo(rx - 3.0, lintelY + 2.5);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.fillRect(rx - 0.8, lintelY + 0.5, 1.4, 1.6);

  // NW Fresnel specular lip along crown
  g.fillStyle = 'rgba(255,255,255,0.32)';
  g.fillRect(leftP - 1, lintelY, (archW + 10) * 0.55, 1.0);
  g.restore();

  if (textFn) {
    textFn(labelStr, rx, ry - archH - 12, locked ? '#94a3b8' : col, 'center');
    if (subStr) {
      textFn(subStr, rx, ry + Math.round(radius * ISO_ELLIPSE_Y) + 12, '#dbe4ff', 'center');
    }
  }
}

/**
 * Renders bespoke, multi-material 3/4 isometric architectural models for every
 * Dry Harbor & Astrolabe Sanctum fixture (zero flat placeholder rectangles!).
 */
function drawIsoHarborFixture(
  g: CanvasRenderingContext2D,
  key: string,
  x: number,
  y: number,
  color: string,
  tNow: number,
  hushHub: boolean
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  g.save();

  if (key === 'pipe') {
    // Bespoke Wright Cistern Rainwater Aqueduct Pipe + Brass Flanges + Pressure Dial + Rippled Catch-Basin
    // Ground stone catch-basin with reflective rainwater
    const bG = g.createLinearGradient(rx - 14, ry - 2, rx + 14, ry + 6);
    bG.addColorStop(0, '#64748b');
    bG.addColorStop(0.5, '#334155');
    bG.addColorStop(1, '#0f172a');
    g.fillStyle = '#080c14';
    g.beginPath();
    g.ellipse(rx, ry + 1, 14.5, 14.5 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = bG;
    g.beginPath();
    g.ellipse(rx, ry - 0.5, 13, 13 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    // Rippled reflective water inside basin
    const wG = g.createRadialGradient(rx - 2, ry - 1.5, 1, rx, ry - 0.4, 9.8);
    wG.addColorStop(0, hushHub ? '#64748b' : '#bae6fd');
    wG.addColorStop(0.45, hushHub ? '#1e293b' : '#0284c7');
    wG.addColorStop(1, '#082032');
    g.fillStyle = wG;
    g.beginPath();
    g.ellipse(rx, ry - 0.4, 9.8, 9.8 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.fill();
    // Concentric water ripple inside catch-basin
    const dripRp = (tNow * 1.15) % 1;
    g.strokeStyle = hushHub ? 'rgba(148,163,184,0.22)' : `rgba(224,242,254,${((1 - dripRp) * 0.72).toFixed(2)})`;
    g.lineWidth = 0.9;
    g.beginPath();
    g.ellipse(rx, ry - 0.4, 1.5 + dripRp * 7.5, (1.5 + dripRp * 7.5) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();

    // Vertical cast-iron & verdigris cylindrical pipe column (3-stop normal-lit metallic shading!)
    const pG = g.createLinearGradient(rx - 7.5, ry - 40, rx + 7.5, ry - 40);
    pG.addColorStop(0, '#7c93aa');
    pG.addColorStop(0.28, '#415568');
    pG.addColorStop(0.68, '#233040');
    pG.addColorStop(1, '#0d1520');
    g.fillStyle = '#070b12';
    g.fillRect(rx - 8.5, ry - 41, 17, 40);
    g.fillStyle = pG;
    g.fillRect(rx - 7.2, ry - 40, 14.4, 38.5);
    // Vertical specular highlight streak (metallic roughness sheen)
    g.fillStyle = 'rgba(226, 240, 255, 0.26)';
    g.fillRect(rx - 4.4, ry - 39, 1.8, 36.5);
    // Subtle verdigris patina drip streaks near seams
    g.fillStyle = 'rgba(94, 234, 212, 0.22)';
    g.fillRect(rx + 1.8, ry - 26, 1.4, 9);
    g.fillRect(rx - 2.6, ry - 14, 1.2, 7);

    // Flared crown cap + curved elbow listening horn
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(rx, ry - 40, 9.8, 4.2, 0, 0, Math.PI * 2);
    g.fill();
    const capG = g.createLinearGradient(rx - 9, ry - 42, rx + 9, ry - 38);
    capG.addColorStop(0, '#fde68a');
    capG.addColorStop(0.42, '#b48a46');
    capG.addColorStop(1, '#4c3515');
    g.fillStyle = capG;
    g.beginPath();
    g.ellipse(rx, ry - 40, 8.6, 3.6, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#0c1824';
    g.beginPath();
    g.ellipse(rx, ry - 40, 5.2, 2.0, 0, 0, Math.PI * 2);
    g.fill();

    // Three riveted Wright brass collar flanges
    [ry - 32, ry - 19, ry - 7].forEach((fy) => {
      const fG = g.createLinearGradient(rx - 10, fy, rx + 10, fy);
      fG.addColorStop(0, '#fef08a');
      fG.addColorStop(0.35, '#c89b4b');
      fG.addColorStop(0.75, '#7a5824');
      fG.addColorStop(1, '#3b280e');
      g.fillStyle = '#080c14';
      g.fillRect(rx - 10.2, fy - 1, 20.4, 5.4);
      g.fillStyle = fG;
      g.fillRect(rx - 9.2, fy, 18.4, 3.6);
      // Corner rivets with catchlight
      [-7.2, -2.5, 2.5, 7.2].forEach((rvx) => {
        g.fillStyle = '#fef3c7';
        g.fillRect(rx + rvx - 0.6, fy + 0.8, 1.2, 1.4);
      });
    });

    // Brass pressure gauge dial mounted on mid-pipe + side listening spout
    g.fillStyle = '#090d16';
    g.fillRect(rx + 6.5, ry - 27.5, 6.2, 4.5);
    g.fillStyle = '#b48a46';
    g.fillRect(rx + 7, ry - 27, 5, 3.2);
    g.fillStyle = '#090d16';
    g.beginPath();
    g.arc(rx - 0.4, ry - 25.5, 4.6, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#d4a84f';
    g.beginPath();
    g.arc(rx - 0.4, ry - 25.5, 3.7, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hushHub ? '#1e293b' : '#e0f2fe';
    g.beginPath();
    g.arc(rx - 0.4, ry - 25.5, 2.5, 0, Math.PI * 2);
    g.fill();
    // Animated pressure needle
    const nAng = hushHub ? Math.PI * 0.8 : -0.6 + Math.sin(tNow * 3.1) * 0.55;
    g.strokeStyle = '#ef4444';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(rx - 0.4, ry - 25.5);
    g.lineTo(rx - 0.4 + Math.cos(nAng) * 2.1, ry - 25.5 + Math.sin(nAng) * 2.1);
    g.stroke();

    // Falling water droplet from spout into basin (when not Hush)
    if (!hushHub) {
      const dropY = ry - 22 + ((tNow * 1.15) % 1) * 21;
      g.fillStyle = '#7fe0ff';
      g.beginPath();
      g.ellipse(rx + 10.5, dropY, 1.1, 2.1, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillRect(rx + 10.1, dropY - 1.0, 0.7, 0.9);
    }

    // Acoustic Keeper whisper rings echoing outward
    const rp = (tNow * 0.85) % 1;
    g.strokeStyle = hushHub ? 'rgba(157,180,217,0.22)' : `rgba(127,224,255,${((1 - rp) * 0.58).toFixed(2)})`;
    g.lineWidth = 1.25;
    g.beginPath();
    g.ellipse(rx, ry - 22, 9 + rp * 20, (9 + rp * 20) * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
    g.stroke();
  } else if (key === 'stash') {
    // Iron-Banded Walnut Vault Chest on Carved Stone Plinth
    const plG = g.createLinearGradient(rx - 14, ry - 2, rx + 14, ry + 5);
    plG.addColorStop(0, '#475569');
    plG.addColorStop(1, '#0f172a');
    g.fillStyle = plG;
    g.beginPath();
    g.ellipse(rx, ry + 1, 14.5, 6.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#090d16';
    g.fillRect(rx - 12.5, ry - 15.5, 25, 16);
    const wG = g.createLinearGradient(rx - 11, ry - 14, rx + 11, ry - 1);
    wG.addColorStop(0, '#8a5226');
    wG.addColorStop(0.5, '#5c3114');
    wG.addColorStop(1, '#2b1608');
    g.fillStyle = wG;
    g.fillRect(rx - 11, ry - 10, 22, 9.5);
    // Vaulted arched lid
    const lidG = g.createLinearGradient(rx - 11, ry - 19, rx + 11, ry - 10);
    lidG.addColorStop(0, '#a86934');
    lidG.addColorStop(0.55, '#6e3d19');
    lidG.addColorStop(1, '#331a09');
    g.fillStyle = lidG;
    g.beginPath();
    g.moveTo(rx - 12, ry - 10);
    g.quadraticCurveTo(rx, ry - 21, rx + 12, ry - 10);
    g.closePath();
    g.fill();
    g.strokeStyle = '#090d16';
    g.lineWidth = 1.2;
    g.stroke();
    // Brass binding straps & glowing golden seam
    g.fillStyle = '#d4a84f';
    g.fillRect(rx - 8.5, ry - 15, 2.6, 14.5);
    g.fillRect(rx + 5.9, ry - 15, 2.6, 14.5);
    g.fillStyle = '#fde047';
    g.fillRect(rx - 11.5, ry - 11, 23, 1.8);
    // Ornate lock clasp with amber glow
    g.fillStyle = '#090d16';
    g.fillRect(rx - 3.2, ry - 11.5, 6.4, 6.2);
    g.fillStyle = '#ffe066';
    g.fillRect(rx - 2.2, ry - 10.5, 4.4, 4.2);
    g.fillStyle = '#090d16';
    g.fillRect(rx - 0.7, ry - 9, 1.4, 2);
    g.fillStyle = 'rgba(255,255,255,0.42)';
    g.fillRect(rx - 9.5, ry - 14.5, 6, 1);
  } else if (key === 'spite') {
    // Obsidian Blood-Altar with Crimson Iron Spikes & Flickering Sacrificial Basin
    const dG = g.createLinearGradient(rx - 14, ry - 4, rx + 14, ry + 6);
    dG.addColorStop(0, '#3f1d2e');
    dG.addColorStop(0.5, '#1b0f18');
    dG.addColorStop(1, '#09060b');
    g.fillStyle = '#070408';
    g.beginPath();
    g.ellipse(rx, ry + 1, 14.5, 6.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = dG;
    g.beginPath();
    g.ellipse(rx, ry - 0.8, 12.6, 5.2, 0, 0, Math.PI * 2);
    g.fill();
    // Side iron spikes
    [-1, 1].forEach((s) => {
      g.fillStyle = '#090d16';
      g.beginPath();
      g.moveTo(rx + s * 8, ry - 2);
      g.lineTo(rx + s * 13.5, ry - 17);
      g.lineTo(rx + s * 5.2, ry - 9);
      g.closePath();
      g.fill();
      g.fillStyle = s < 0 ? '#64748b' : '#334155';
      g.beginPath();
      g.moveTo(rx + s * 8.2, ry - 3);
      g.lineTo(rx + s * 12.2, ry - 15);
      g.lineTo(rx + s * 6, ry - 8.5);
      g.closePath();
      g.fill();
    });
    // Tapered obsidian pedestal
    const obG = g.createLinearGradient(rx - 7, ry - 18, rx + 7, ry - 2);
    obG.addColorStop(0, '#523446');
    obG.addColorStop(0.45, '#251520');
    obG.addColorStop(1, '#0d070c');
    g.fillStyle = obG;
    g.fillRect(rx - 7.5, ry - 16, 15, 14);
    g.strokeStyle = '#ff5d6c';
    g.lineWidth = 0.9;
    g.strokeRect(rx - 4, ry - 12, 8, 6);
    // Glowing crimson sacrificial ember bowl + floating flame
    const fl = Math.sin(tNow * 7.5) * 1.6;
    g.fillStyle = '#ff5d6c';
    g.beginPath();
    g.ellipse(rx, ry - 16.5, 8.2, 3.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ff3b5c';
    g.beginPath();
    g.moveTo(rx - 4.5, ry - 16.5);
    g.lineTo(rx, ry - 27 + fl);
    g.lineTo(rx + 4.5, ry - 16.5);
    g.closePath();
    g.fill();
    g.fillStyle = '#ffe4e6';
    g.beginPath();
    g.moveTo(rx - 1.8, ry - 16.5);
    g.lineTo(rx, ry - 22.5 + fl * 0.6);
    g.lineTo(rx + 1.8, ry - 16.5);
    g.closePath();
    g.fill();
  } else if (key === 'mirror') {
    // Ornate Gilded Standing Cheval Mirror with Reflective Sky-Glass & Diagonal Specular Glint
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(rx, ry + 1, 13, 5.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#4c1d3d';
    g.beginPath();
    g.ellipse(rx, ry, 11.2, 4.4, 0, 0, Math.PI * 2);
    g.fill();
    // Curved gilded brass easel legs
    g.strokeStyle = '#b48a46';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(rx - 9.5, ry - 2); g.lineTo(rx - 8, ry - 22);
    g.moveTo(rx + 9.5, ry - 2); g.lineTo(rx + 8, ry - 22);
    g.stroke();
    // Sculpted oval mirror frame
    const frG = g.createLinearGradient(rx - 8.5, ry - 30, rx + 8.5, ry - 6);
    frG.addColorStop(0, '#fef08a');
    frG.addColorStop(0.5, '#c89b4b');
    frG.addColorStop(1, '#5a3e16');
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(rx, ry - 17, 9.2, 13.5, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = frG;
    g.beginPath();
    g.ellipse(rx, ry - 17, 8.0, 12.2, 0, 0, Math.PI * 2);
    g.fill();
    // Reflective glass face with animated Fresnel sheen
    const glG = g.createLinearGradient(rx - 5, ry - 27, rx + 5, ry - 7);
    glG.addColorStop(0, '#e0f2fe');
    glG.addColorStop(0.45, '#38bdf8');
    glG.addColorStop(0.85, '#0c4a6e');
    glG.addColorStop(1, '#1e3a5f');
    g.fillStyle = glG;
    g.beginPath();
    g.ellipse(rx, ry - 17, 5.9, 9.8, 0, 0, Math.PI * 2);
    g.fill();
    // Animated diagonal glint streak
    const sh = Math.sin(tNow * 1.9) * 2.5;
    g.fillStyle = 'rgba(255,255,255,0.52)';
    g.beginPath();
    g.moveTo(rx - 4, ry - 21 + sh);
    g.lineTo(rx - 1, ry - 24 + sh);
    g.lineTo(rx + 4, ry - 14 + sh);
    g.lineTo(rx + 1.5, ry - 12 + sh);
    g.closePath();
    g.fill();
    // Crown gem finial
    g.fillStyle = '#7fe0ff';
    g.beginPath();
    g.arc(rx, ry - 30.2, 2.0, 0, Math.PI * 2);
    g.fill();
  } else if (key === 'forecast') {
    // Roofed Timber Forecast Chalkboard & Pinned Quest Board Easel
    g.fillStyle = '#090d16';
    g.fillRect(rx - 14.5, ry - 28.5, 29, 21);
    // Support posts
    g.fillStyle = '#4a2e18';
    g.fillRect(rx - 11.5, ry - 9, 3, 10);
    g.fillRect(rx + 8.5, ry - 9, 3, 10);
    // Dark slate chalkboard surface
    const slG = g.createLinearGradient(rx - 12, ry - 26, rx + 12, ry - 9);
    slG.addColorStop(0, '#27384c');
    slG.addColorStop(1, '#111a26');
    g.fillStyle = slG;
    g.fillRect(rx - 12.5, ry - 26.5, 25, 17);
    // Timber frame molding
    g.strokeStyle = '#9c6639';
    g.lineWidth = 1.6;
    g.strokeRect(rx - 12.5, ry - 26.5, 25, 17);
    // Chalk rain-lines + pinned parchment quest slips with red wax seals
    g.strokeStyle = 'rgba(167, 243, 208, 0.72)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(rx - 9.5, ry - 22.5); g.lineTo(rx - 1.5, ry - 22.5);
    g.moveTo(rx - 9.5, ry - 18.8); g.lineTo(rx - 3.0, ry - 18.8);
    g.moveTo(rx - 9.5, ry - 15.2); g.lineTo(rx - 4.5, ry - 15.2);
    g.stroke();
    // Pinned quests on right side
    g.fillStyle = '#f2e6c9';
    g.fillRect(rx + 1.5, ry - 24, 7.5, 6.2);
    g.fillRect(rx + 2.5, ry - 16.5, 6.8, 5.8);
    g.fillStyle = '#ef4444';
    g.fillRect(rx + 4.4, ry - 23.6, 1.8, 1.8);
    g.fillStyle = '#38bdf8';
    g.fillRect(rx + 5.2, ry - 16.1, 1.8, 1.8);
    // Pitched copper-trimmed rain eave roof
    g.fillStyle = '#090d16';
    g.beginPath();
    g.moveTo(rx - 16.5, ry - 26.5);
    g.lineTo(rx, ry - 34);
    g.lineTo(rx + 16.5, ry - 26.5);
    g.closePath();
    g.fill();
    const rfG = g.createLinearGradient(rx - 15, ry - 33, rx + 15, ry - 26);
    rfG.addColorStop(0, '#7c5330');
    rfG.addColorStop(0.5, '#4c321d');
    rfG.addColorStop(1, '#26180d');
    g.fillStyle = rfG;
    g.beginPath();
    g.moveTo(rx - 15, ry - 27);
    g.lineTo(rx, ry - 32.8);
    g.lineTo(rx + 15, ry - 27);
    g.closePath();
    g.fill();
    // Warm hanging brass lantern on corner
    g.fillStyle = '#fde047';
    g.beginPath();
    g.arc(rx - 13.8, ry - 23.5, 2.0, 0, Math.PI * 2);
    g.fill();
  } else if (key === 'party') {
    // Co-op Campfire: Faceted Stone Ring, Crossed Logs, Glowing Coals, Multi-Layer Flame & Tripod Kettle
    const stCol = ['#64748b', '#475569', '#334155', '#526073', '#3b4a5e', '#4f5d70', '#2b3648', '#5c6b80'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sx = rx + Math.cos(a) * 10.5;
      const sy = ry + Math.sin(a) * 4.8;
      g.fillStyle = '#090d16';
      g.beginPath();
      g.arc(sx, sy, 3.6, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = stCol[i];
      g.beginPath();
      g.arc(sx - 0.3, sy - 0.4, 2.7, 0, Math.PI * 2);
      g.fill();
    }
    // Glowing ember bed + crossed charred timber logs
    g.fillStyle = '#9a3412';
    g.beginPath();
    g.ellipse(rx, ry - 0.5, 7.2, 3.4, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#3b2416';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(rx - 6.5, ry + 1.5); g.lineTo(rx + 6.5, ry - 2.5);
    g.moveTo(rx + 6.5, ry + 1.5); g.lineTo(rx - 6.5, ry - 2.5);
    g.stroke();
    // Brass tripod legs & suspended kettle
    g.strokeStyle = '#475569';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(rx - 10, ry + 1); g.lineTo(rx, ry - 22);
    g.moveTo(rx + 10, ry + 1); g.lineTo(rx, ry - 22);
    g.stroke();
    g.fillStyle = '#1e293b';
    g.beginPath();
    g.arc(rx, ry - 12, 3.4, 0, Math.PI * 2);
    g.fill();
    // Animated multi-tone flame tongues
    const fl = Math.sin(tNow * 9.2) * 2.1;
    g.fillStyle = '#f97316';
    g.beginPath();
    g.moveTo(rx - 5.2, ry - 1);
    g.lineTo(rx - 1, ry - 13 + fl);
    g.lineTo(rx + 5.2, ry - 1);
    g.closePath();
    g.fill();
    g.fillStyle = '#fde047';
    g.beginPath();
    g.moveTo(rx - 2.8, ry - 1);
    g.lineTo(rx + 0.5, ry - 9.5 + fl * 0.7);
    g.lineTo(rx + 2.8, ry - 1);
    g.closePath();
    g.fill();
    // Rising cozy embers
    const ep = (tNow * 1.4) % 1;
    g.fillStyle = '#fef08a';
    g.globalAlpha = 1 - ep;
    g.fillRect(rx + Math.sin(tNow * 5) * 4, ry - 10 - ep * 16, 1.4, 1.4);
    g.globalAlpha = 1;
  } else if (key === 'leave') {
    // Carved Harbor Waystone Signpost with Directional Planks, Rope Coil & Warm Lantern
    g.fillStyle = '#090d16';
    g.beginPath();
    g.ellipse(rx, ry + 1, 9.5, 4.2, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#475569';
    g.beginPath();
    g.ellipse(rx, ry - 0.3, 7.6, 3.2, 0, 0, Math.PI * 2);
    g.fill();
    const postG = g.createLinearGradient(rx - 3, ry - 26, rx + 3, ry - 26);
    postG.addColorStop(0, '#9c6b3d');
    postG.addColorStop(1, '#3b2412');
    g.fillStyle = '#090d16';
    g.fillRect(rx - 3.2, ry - 29, 6.4, 29);
    g.fillStyle = postG;
    g.fillRect(rx - 2.2, ry - 28, 4.4, 27);
    // Directional arrow signpost boards
    g.fillStyle = '#090d16';
    g.beginPath();
    g.moveTo(rx - 2, ry - 24); g.lineTo(rx + 12, ry - 24); g.lineTo(rx + 15.5, ry - 21); g.lineTo(rx + 12, ry - 18); g.lineTo(rx - 2, ry - 18);
    g.closePath();
    g.fill();
    g.fillStyle = '#cbd5e1';
    g.beginPath();
    g.moveTo(rx - 1, ry - 23); g.lineTo(rx + 11.4, ry - 23); g.lineTo(rx + 14.2, ry - 21); g.lineTo(rx + 11.4, ry - 19); g.lineTo(rx - 1, ry - 19);
    g.closePath();
    g.fill();
    // Hanging brass lantern on left arm
    g.strokeStyle = '#64748b';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(rx - 2, ry - 25); g.lineTo(rx - 9, ry - 25); g.lineTo(rx - 9, ry - 21);
    g.stroke();
    g.fillStyle = '#fde68a';
    g.beginPath();
    g.arc(rx - 9, ry - 19.5, 2.3, 0, Math.PI * 2);
    g.fill();
    // Coiled mooring rope at base
    g.strokeStyle = '#c4a47c';
    g.lineWidth = 1.3;
    g.beginPath();
    g.ellipse(rx + 5, ry + 0.5, 3.6, 1.8, 0, 0, Math.PI * 2);
    g.stroke();
  } else if (key === 'sandbox') {
    // Wright Arcane Console Terminal with Holographic Matrix Display & Floating Prism
    const bG = g.createLinearGradient(rx - 12, ry - 16, rx + 12, ry);
    bG.addColorStop(0, '#64748b');
    bG.addColorStop(0.45, '#252f44');
    bG.addColorStop(1, '#0c111e');
    g.fillStyle = '#090d16';
    g.fillRect(rx - 11.5, ry - 18.5, 23, 19);
    g.fillStyle = bG;
    g.fillRect(rx - 10, ry - 17, 20, 16.5);
    g.fillStyle = '#d4a84f';
    g.fillRect(rx - 10.5, ry - 17.5, 21, 2);
    // Glowing holographic angled screen
    const scrG = g.createLinearGradient(rx - 8, ry - 14, rx + 8, ry - 5);
    scrG.addColorStop(0, '#f472b6');
    scrG.addColorStop(0.55, '#a855f7');
    scrG.addColorStop(1, '#38bdf8');
    g.fillStyle = scrG;
    g.fillRect(rx - 7.5, ry - 13.5, 15, 8);
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.fillRect(rx - 6, ry - 12, 8, 1);
    g.fillRect(rx - 6, ry - 9.8, 11, 1);
    // Floating rotating hologram diamond
    const hb = Math.sin(tNow * 3.8) * 1.6;
    g.fillStyle = '#f5d0fe';
    g.beginPath();
    g.moveTo(rx, ry - 30 + hb);
    g.lineTo(rx + 4.5, ry - 25 + hb);
    g.lineTo(rx, ry - 20 + hb);
    g.lineTo(rx - 4.5, ry - 25 + hb);
    g.closePath();
    g.fill();
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 1.0;
    g.stroke();
  } else {
    // Graceful carved brass-and-stone fallback pedestal for any future fixture
    const fG = g.createLinearGradient(rx - 10, ry - 16, rx + 10, ry);
    fG.addColorStop(0, '#475569');
    fG.addColorStop(1, '#111827');
    g.fillStyle = fG;
    g.fillRect(rx - 10, ry - 14, 20, 14);
    g.fillStyle = color;
    g.fillRect(rx - 8.5, ry - 16.5, 17, 3.2);
    g.fillStyle = 'rgba(255,255,255,0.3)';
    g.fillRect(rx - 8, ry - 16.5, 8, 1);
  }

  g.restore();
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

  // Radial crystal bloom (budgeted glow light with flat halo fallback)
  const cy = ry - 31 + bob;
  if (activeRenderPerf.tryUseGlowLight()) {
    const glow = g.createRadialGradient(rx, cy, 2, rx, cy, 22);
    glow.addColorStop(0, 'rgba(240, 171, 252, 0.72)');
    glow.addColorStop(0.55, 'rgba(168, 85, 247, 0.28)');
    glow.addColorStop(1, 'rgba(168, 85, 247, 0)');
    g.fillStyle = glow;
  } else {
    g.fillStyle = 'rgba(168, 85, 247, 0.24)';
  }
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
  textFn: (s: string, x: number, y: number, col?: string, align?: CanvasTextAlign) => void,
  allowLabel = true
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
    const spawnAge = typeof d.spawnAt === 'number' ? Math.max(0, t - d.spawnAt) : 99;
    const isFresh = spawnAge < 0.85;
    const flareFrac = isFresh ? Math.pow(1 - spawnAge / 0.85, 1.4) : 0;
    const beamH = (isExotic ? 92 : isSet || d.item?.rar >= 4 ? 70 : d.item?.rar >= 3 ? 52 : 38) + flareFrac * 34;
    const beamW = (isExotic ? 13 : isSet || d.item?.rar >= 4 ? 9 : d.item?.rar >= 3 ? 7 : 5) + flareFrac * 6;
    if (isExotic || activeRenderPerf.tryUseGlowLight()) {
      const bg = g.createLinearGradient(rx, ry, rx, ry - beamH);
      bg.addColorStop(0, col);
      bg.addColorStop(0.65, col);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = (isExotic ? 0.62 + Math.sin(t * 8) * 0.16 : isSet || d.item?.rar >= 4 ? 0.44 : 0.34) + flareFrac * 0.35;
      g.fillStyle = bg;
      g.fillRect(rx - beamW / 2, ry - beamH, beamW, beamH);
      // Inner hot-white core needle for crisp figure-ground pop
      g.globalAlpha = (isExotic ? 0.55 : d.item?.rar >= 4 || isSet ? 0.38 : 0.22) + flareFrac * 0.4;
      g.fillStyle = '#ffffff';
      g.fillRect(rx - 1, ry - beamH * 0.78, 2, beamH * 0.78);
    } else {
      // Fake translucent light beam when real glow budget is saturated
      g.globalAlpha = 0.24 + flareFrac * 0.24;
      g.fillStyle = col;
      g.fillRect(rx - beamW / 2, ry - beamH * 0.82, beamW, beamH * 0.82);
      g.globalAlpha = 0.12;
      g.fillRect(rx - beamW * 0.35, ry - beamH, beamW * 0.7, beamH * 0.25);
    }
    // Rising beam shimmer motes for Rare/Unique/Set/Exotic
    if (isExotic || isSet || (d.item && d.item.rar >= 4)) {
      g.fillStyle = '#ffffff';
      for (let mi = 0; mi < (isExotic ? 3 : 2); mi++) {
        const mp = ((t * 1.15 + mi * 0.41 + rx * 0.03) % 1);
        g.globalAlpha = (1 - mp) * 0.7;
        g.fillRect(rx + Math.sin(t * 4 + mi * 2) * 2.5 - 1, ry - mp * beamH * 0.85, 2, 2.5);
      }
    }
    // Initial drop flare ring
    if (isFresh) {
      const fRad = 8 + (1 - flareFrac) * (isExotic ? 34 : 24);
      g.globalAlpha = flareFrac * 0.85;
      g.strokeStyle = isExotic ? '#ffd166' : '#ffffff';
      g.lineWidth = isExotic ? 2.2 : 1.6;
      g.beginPath();
      g.ellipse(rx, ry, fRad, fRad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 0.82;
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
    if (activeRenderPerf.tryUseGlowLight()) {
      const og = g.createRadialGradient(rx - 2, cy - 2, 1, rx, cy, 6.2);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.35, col);
      og.addColorStop(1, '#1e293b');
      g.fillStyle = og;
    } else {
      g.fillStyle = col;
    }
    g.beginPath();
    g.arc(rx, cy, 5.8, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.fillRect(rx - 2.2, cy - 2.6, 1.8, 1.8);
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

  if (!allowLabel) return;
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

  const elevZones: IsoElevationZone[] | undefined =
    S.mode === 'hub'
      ? HUB_ISO?.elevations
      : S.mode === 'endgame_hub'
        ? ENDGAME_HUB_ISO?.elevations
        : ctx.elevations || S.zoneElevations || undefined;
  const stairZones: IsoStairZone[] | undefined =
    S.mode === 'hub'
      ? HUB_ISO?.stairs
      : S.mode === 'endgame_hub'
        ? ENDGAME_HUB_ISO?.stairs
        : ctx.stairs || S.zoneStairs || undefined;
  const hasElev = Boolean((elevZones && elevZones.length) || (stairZones && stairZones.length));
  const elevAt = (x: number, y: number): number =>
    hasElev ? getTerrainElevationAt(x, y, elevZones, stairZones) : 0;
  const perfPreset = activeRenderPerf.preset;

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

  // Fill outer canvas with biome void background (shifts with active Vow inside Dry Harbor!)
  let voidBgColor = isoPal.voidBg;
  if (S.mode === 'hub' && meta?.vow) {
    if (meta.vow === 'seal') voidBgColor = '#241f1c';
    else if (meta.vow === 'fall') voidBgColor = '#162528';
    else if (meta.vow === 'redirect') voidBgColor = '#141c2e';
  }
  g.fillStyle = voidBgColor;
  g.fillRect(0, 0, W, H);

  // Rayleigh Scattering sky dome & Mie aperture glow + nested Geometry Clipmaps horizon rings
  const rayleighAtmo = resolveRayleighAtmosphere(
    biomeKey,
    meta?.vow,
    meta?.hushForecast,
    S.mode === 'hub',
    S.mode === 'endgame_hub',
    rainDef?.id
  );
  drawRayleighSkyDome(g, W, H, rayleighAtmo, S.t || 0);
  drawGeometryClipmapsBackdrop(
    g,
    W,
    H,
    P ? P.x : WW * 0.5,
    P ? P.y : WH * 0.5,
    isoPal.id,
    rayleighAtmo
  );

  // Subtle Vow horizon wash along upper sky inside Dry Harbor
  if (S.mode === 'hub' && (meta?.vow || meta?.hushForecast)) {
    const skyGrad = g.createLinearGradient(0, 0, 0, H * 0.45);
    if (meta?.hushForecast) {
      skyGrad.addColorStop(0, 'rgba(157,180,217,0.16)');
      skyGrad.addColorStop(1, 'rgba(157,180,217,0)');
    } else if (meta?.vow === 'seal') {
      skyGrad.addColorStop(0, 'rgba(242,193,78,0.18)');
      skyGrad.addColorStop(1, 'rgba(56,46,38,0)');
    } else if (meta?.vow === 'fall') {
      skyGrad.addColorStop(0, 'rgba(99,226,198,0.18)');
      skyGrad.addColorStop(1, 'rgba(36,60,60,0)');
    } else if (meta?.vow === 'redirect') {
      skyGrad.addColorStop(0, 'rgba(127,224,255,0.2)');
      skyGrad.addColorStop(1, 'rgba(33,49,82,0)');
    }
    g.fillStyle = skyGrad;
    g.fillRect(0, 0, W, H * 0.45);
  }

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
  const userZoomMult = clamp(typeof ctx.userCameraZoom === 'number' && Number.isFinite(ctx.userCameraZoom) ? ctx.userCameraZoom : 1, 0.62, 1.15);
  let targetZoom = (isCisternWorld && cisternLayout?.cameraZoom ? Math.max(0.68, cisternLayout.cameraZoom) : 1) * userZoomMult;

  // Subtle combat zoom-in during active non-vista run encounters so combat reads larger & punchier
  const hasLiveCombatFoes =
    S.mode === 'run' &&
    foes.some((f) => !f.dead && f.type !== 'dummy' && (!f.raidWaitingPull || S.cisternRaid?.pullState === 'active'));
  if (hasLiveCombatFoes && !S.cisternRaid?.vista && !S.cisternRaid?.entryCutscene && !S.cinematic) {
    targetZoom = Math.min(1.06 * userZoomMult, targetZoom * 1.05);
  }

  const dtCam = clamp(lastFrameDt || 0.016, 0.001, 0.05);
  if (camVistaGraceT > 0) camVistaGraceT = Math.max(0, camVistaGraceT - dtCam);

  // Scripted Cistern Opening Descent Cutscene -> Vista Camera Composition -> Boss Seal Stare
  const ec = isCisternWorld ? S.cisternRaid?.entryCutscene : null;
  const activeVista = isCisternWorld ? S.cisternRaid?.vista : null;
  const isBossStare = Boolean(isCisternWorld && S.cisternRaid?.pullState === 'countdown' && P);
  const isWardenPlaybackCam = Boolean(
    isCisternWorld &&
      S.cisternRaid?.stage === 2 &&
      S.cisternRaid?.pullState === 'active' &&
      S.cisternRaid?.wardenRitual?.phase === 'playback' &&
      P
  );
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
    const stareBosses = foes.filter((f) => (f.type === 'boss' || !!f.reliquaryBossId) && !f.dead);
    if (stareBosses.length > 0) {
      let sumX = 0;
      let sumY = 0;
      for (const b of stareBosses) {
        sumX += b.x;
        sumY += b.y;
      }
      const bossAimX = sumX / stareBosses.length;
      const bossAimY = sumY / stareBosses.length - 28;
      const pullMax = S.cisternRaid.pullCountdownMax || 3.0;
      const sp = clamp(1 - (S.cisternRaid.pullCountdown || 0) / pullMax, 0, 1);
      const easeInOut = (u: number) => {
        const c = clamp(u, 0, 1);
        return c * c * (3 - 2 * c);
      };
      const panWeight = sp < 0.28 ? easeInOut(sp / 0.28) : sp > 0.82 ? easeInOut((1 - sp) / 0.18) : 1;
      focusX = P.x + (bossAimX - P.x) * 0.90 * panWeight;
      focusY = P.y + (bossAimY - P.y) * 0.86 * panWeight;

      const bossKind = stareBosses[0].reliquaryBossId;
      const apexT = bossKind === 'reliquary_twins' ? 0.62 : bossKind === 'reliquary_heart' ? 0.68 : 0.75;
      const impactRecoil = sp > apexT && sp < apexT + 0.18 ? Math.sin(((sp - apexT) / 0.18) * Math.PI) * 0.06 : 0;
      targetZoom = clamp(targetZoom + 0.16 * panWeight - impactRecoil, 0.66, 0.96);
      camVistaGraceT = 1.1;
    }
  } else if (isWardenPlaybackCam && P) {
    const wr = S.cisternRaid.wardenRitual;
    const activeIdx = typeof wr?.playbackActiveIdx === 'number' ? wr.playbackActiveIdx : -1;
    const singingDep = activeIdx >= 0 ? (S.cisternRaid.depositories || [])[activeIdx] : null;
    const daisX = 880;
    const daisY = 610;
    const aimX = singingDep ? daisX * 0.65 + singingDep.x * 0.35 : daisX;
    const aimY = singingDep ? daisY * 0.65 + singingDep.y * 0.35 : daisY;
    focusX = P.x * 0.28 + aimX * 0.72;
    focusY = P.y * 0.28 + aimY * 0.72;
    targetZoom = clamp(0.58 * userZoomMult, 0.45, 0.9);
    camVistaGraceT = 0.45;
  }
  targetZoom = clamp(targetZoom, 0.46, 1.25);

  const camKey = `${S.mode}|${S.room || 0}|${S.cisternRaid?.stage || 0}|${S.cisternRaid?.segmentId || ''}|${WW}x${WH}`;
  const isCinematicCam = Boolean(ec || activeVista || isBossStare || isWardenPlaybackCam || camVistaGraceT > 0);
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
  const totalRenderScale = (ctx.renderScale || 2) * camZoom;
  const snappedCam = snapCameraToRenderGrid(smoothCamX + shakeOx, smoothCamY + shakeOy, totalRenderScale);
  const cam = snappedCam.camX;
  const camY = snappedCam.camY;

  // Apply world transform (caller has already called g.save() and opened try {)
  if (Math.abs(camZoom - 1) > 0.001) g.scale(camZoom, camZoom);
  g.translate(-cam, -camY);

  // Collect nearby planar reflection anchors (player, co-op allies, lanterns/braziers, bosses/elites)
  _reflectionAnchors.length = 0;
  if (P) {
    _reflectionAnchors.push({
      x: P.x,
      y: P.y,
      r: 8,
      h: 28,
      color: '#cbd5e1',
      alpha: 0.42
    });
  }
  if (mpClient && mpClient.remotePlayers) {
    const remotes = mpClient.remotePlayers;
    for (const rk in remotes) {
      const rp: any = remotes[rk];
      if (!rp || rp.dead) continue;
      if (rp.x < cam - 40 || rp.x > cam + viewW + 40 || rp.y < camY - 60 || rp.y > camY + viewH + 60) continue;
      _reflectionAnchors.push({
        x: rp.x,
        y: rp.y,
        r: 8,
        h: 26,
        color: '#93c5fd',
        alpha: 0.34
      });
    }
  }
  let lightCount = 0;
  for (let i = 0; i < ISO_PROPS.length && lightCount < 8; i++) {
    const pr = ISO_PROPS[i];
    if (!pr) continue;
    const isLight =
      pr.kind === 'brazier' ||
      pr.kind === 'lantern' ||
      pr.kind === 'crystal';
    if (!isLight) continue;
    if (pr.x < cam - 40 || pr.x > cam + viewW + 40 || pr.y < camY - 60 || pr.y > camY + viewH + 60) continue;
    _reflectionAnchors.push({
      x: pr.x,
      y: pr.y,
      r: pr.kind === 'brazier' ? 10 : 7,
      h: 26,
      color: pr.color || (pr.kind === 'crystal' ? '#7fe0ff' : '#ffb85c'),
      alpha: 0.48,
      glow: true
    });
    lightCount++;
  }
  let foeRefCount = 0;
  for (let i = 0; i < foes.length && foeRefCount < 6; i++) {
    const e = foes[i];
    if (!e || e.dead || e.born > 0) continue;
    if (e.x < cam - 30 || e.x > cam + viewW + 30 || e.y < camY - 50 || e.y > camY + viewH + 50) continue;
    const isBossOrElite = e.type === 'boss' || (e.rarity || 0) >= 2;
    if (!isBossOrElite && Math.hypot(e.x - (P ? P.x : cam + viewW * 0.5), e.y - (P ? P.y : camY + viewH * 0.5)) > 160) continue;
    _reflectionAnchors.push({
      x: e.x,
      y: e.y,
      r: e.type === 'boss' ? 14 : 9,
      h: e.type === 'boss' ? 40 : 26,
      color: e.type === 'boss' ? '#f59e0b' : '#f87171',
      alpha: e.type === 'boss' ? 0.36 : 0.24,
      glow: e.type === 'boss'
    });
    foeRefCount++;
  }

  // 3. Textured 3/4 Isometric Arena Floor & Decals (2:1 dimetric vertex-lit slabs, elevations, stairs, outdoor skies, planar reflections)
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
    {
      rooms: S.mode === 'run' && Array.isArray(S.zoneRooms) && S.zoneRooms.length > 0 ? S.zoneRooms : undefined,
      corridors: S.mode === 'run' && Array.isArray(S.zoneRooms) && S.zoneRooms.length > 0 ? S.zoneCorridors : undefined,
      actThemeId: S.mode === 'run' ? S.actThemeId || S.region : undefined,
      elevations: elevZones,
      stairs: stairZones,
      reflectionAnchors: _reflectionAnchors
    }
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

  const cullM = activeRenderPerf.budget.cullMarginPx;
  const viewL = cam - cullM;
  const viewR = cam + viewW + cullM;
  const viewT = camY - cullM - 40;
  const viewB = camY + viewH + cullM + 40;

  // Poison / Blight ground clouds (squashed 3/4 ellipses, frustum-culled)
  for (let i = 0; i < poisonClouds.length; i++) {
    const pc = poisonClouds[i];
    const r = pc.r || 28;
    if (pc.x + r < viewL || pc.x - r > viewR || pc.y + r < viewT || pc.y - r > viewB) continue;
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
  }

  // Ground telegraph hazards (true 3/4 ellipses, frustum-culled + cached for enemy nameplate checks)
  _visHazards.length = 0;
  for (let i = 0; i < hazards.length; i++) {
    const hz = hazards[i];
    const r = hz.r || Math.max(16, (hz.w || 34) * 0.5);
    if (hz.x + r < viewL || hz.x - r > viewR || hz.y + r < viewT || hz.y - r > viewB) continue;
    _visHazards.push(hz);
    const prog = hz.maxT ? clamp(1 - (hz.t || 0) / Math.max(0.05, hz.maxT), 0, 1) : 0.65;
    drawIsoTelegraphCircle(g, hz.x, hz.y, r, hz.col || '#ff5d6c', prog, hz.label);
  }

  // Regional & Trial Environmental Floor Hazards (S.env rendered natively on the 3/4 isometric floor plane!)
  if (S.mode === 'run' && Array.isArray(S.env) && S.env.length) {
    const tEnv = S.t || 0;
    for (let i = 0; i < S.env.length; i++) {
      const ev = S.env[i];
      const ew = ev.w || 40;
      const eh = ev.h || 24;
      if (ev.x + ew < viewL || ev.x > viewR || ev.y + eh < viewT || ev.y > viewB) continue;
      g.save();
      const cx = ev.x + ew * 0.5;
      const cy = ev.y + eh * 0.5;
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
    }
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
  _occludePoints.length = 0;
  const occludePoints = _occludePoints;
  if (P) occludePoints.push({ x: P.x, y: P.y });
  const curZone = currentZoneId();
  if (mpClient.inRoom) {
    const remotes = mpClient.remotePlayers;
    for (const pid in remotes) {
      const rp: any = remotes[pid];
      if (rp && rp.zoneId === curZone) occludePoints.push({ x: rp.x, y: rp.y });
    }
  }
  for (let i = 0; i < foes.length; i++) {
    const f = foes[i];
    if (f.type === 'boss' || f.pinnacleBossId || f.reliquaryBossId) {
      occludePoints.push({ x: f.x, y: f.y });
    }
  }

  // 6. Build Strict Y-Sorted Drawables Queue (reused scratch array) & Dynamic Light Pool
  resetIsoLights();
  _drawables.length = 0;
  const drawables = _drawables;
  const tNow = S.t || 0;
  const useKey = label('use');
  const camCx = cam + viewW * 0.5;
  const camCy = camY + viewH * 0.5;
  let big: any = null;

  if (P) {
    const pElev = elevAt(P.x, P.y);
    const clsGlow =
      P.spectral
        ? '#9bf2ea'
        : hero?.cls === 'mage'
          ? '#7fe0ff'
          : hero?.cls === 'rogue'
            ? '#c084fc'
            : hero?.cls === 'warden'
              ? '#38bdf8'
              : '#ffd166';
    pushIsoLight(P.x, P.y - 12 - pElev, P.spectral ? 115 : 96, clsGlow, P.downed ? 0.14 : 0.24);
  }

  // 6a. SOLIDS (recessed water/chasm/basin sort beneath everything; tall walls/pillars Y-sort at base y + h)
  for (let i = 0; i < SOLIDS.length; i++) {
    const s = SOLIDS[i];
    if (s.x + s.w < cam - 60 || s.x > cam + viewW + 60 || s.y + s.h < camY - 80 || s.y > camY + viewH + 80) continue;
    const isRecessed = s.kind === 'water' || s.kind === 'chasm' || s.kind === 'basin';
    const scx = s.x + s.w * 0.5;
    const scy = s.y + s.h * 0.5;
    const lod = computeIsoLod(camZoom, scx, scy, camCx, camCy, viewW, viewH, perfPreset);
    const sElev = !isRecessed && s.kind !== 'gate_lock' && s.w < 180 && s.h < 180 ? elevAt(scx, scy) : 0;
    drawables.push({
      sortY: isRecessed ? -500 + s.y : s.y + s.h,
      elevY: sElev,
      draw: (ctx2d) => drawIsoSolid(ctx2d, s, isoPal, tNow, occludePoints, lod)
    });
  }

  // 6b. Environmental 3/4 Props (frustum culled + conservative opaque wall occlusion culling)
  for (let i = 0; i < ISO_PROPS.length; i++) {
    const pr = ISO_PROPS[i];
    if (pr.x < cam - 70 || pr.x > cam + viewW + 70 || pr.y < camY - 90 || pr.y > camY + viewH + 70) continue;
    const isLightProp = pr.kind === 'brazier' || pr.kind === 'lantern' || pr.kind === 'crystal' || pr.kind === 'fountain';
    if (!isLightProp && isOccludedByOpaqueSolid(pr.x, pr.y, 18, 22, SOLIDS as any, occludePoints)) {
      continue;
    }
    const pElev = elevAt(pr.x, pr.y);
    const lod = computeIsoLod(camZoom, pr.x, pr.y, camCx, camCy, viewW, viewH, perfPreset);
    if (isLightProp) {
      const lCol =
        pr.color ||
        (pr.kind === 'crystal' ? '#c084fc' : pr.kind === 'fountain' ? '#38bdf8' : '#fb923c');
      pushIsoLight(pr.x, pr.y - 12 - pElev, pr.kind === 'fountain' ? 92 : 74, lCol, pr.kind === 'fountain' ? 0.2 : 0.26);
    }
    drawables.push({
      sortY: pr.y,
      elevY: pElev,
      draw: (ctx2d) => drawIsoProp(ctx2d, pr, isoPal, tNow, lod)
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
    const isSandbox = Boolean(meta?.sandbox);
    const isNpcVisible = (id: string) => isSandbox || Boolean(rescued[id]);
    const n = HUB_ISO.nodes;
    const npcList: {
      key: string;
      name: string;
      role: string;
      color: string;
      questNpcId?: string;
      visible: boolean;
      lightColor?: string;
      lightRadius?: number;
    }[] = [
      { key: 'shop', name: 'QUARTERMASTER PELL', role: 'shop', color: '#f59e0b', questNpcId: 'orin', visible: isNpcVisible('shop'), lightColor: '#f59e0b', lightRadius: 56 },
      { key: 'blacksmith', name: 'TORVALD IRONJAW', role: 'blacksmith', color: '#fb923c', questNpcId: 'ironjaw', visible: isNpcVisible('blacksmith'), lightColor: '#ff7a3d', lightRadius: 72 },
      { key: 'scribe', name: 'SCRIBE LYRA', role: 'scribe', color: '#7fe0ff', questNpcId: 'lyra', visible: isNpcVisible('scribe'), lightColor: '#7fe0ff', lightRadius: 64 },
      { key: 'apothecary', name: 'APOTHECARY VEX', role: 'apothecary', color: '#4ade80', visible: isNpcVisible('apothecary'), lightColor: '#4ade80', lightRadius: 62 },
      { key: 'cartographer', name: 'ORIN STAR-CHART', role: 'cartographer', color: '#60a5fa', visible: isNpcVisible('cartographer'), lightColor: '#38bdf8', lightRadius: 64 },
      { key: 'classmaster', name: 'WARDEN KAELEN', role: 'classmaster', color: '#f2c14e', visible: isNpcVisible('classmaster'), lightColor: '#f2c14e', lightRadius: 58 },
      { key: 'vessa', name: 'SISTER VESSA', role: 'vessa', color: '#7ad1a4', visible: isNpcVisible('vessa'), lightColor: '#ffe066', lightRadius: 70 },
      { key: 'spirit_broker', name: 'MAREN · SPIRIT BROKER', role: 'spirit_broker', color: '#9bf2ea', visible: isNpcVisible('spirit_broker'), lightColor: '#9bf2ea', lightRadius: 68 },
      { key: 'cale', name: 'CALE AURON', role: 'cale', color: '#ff9a47', questNpcId: 'cale', visible: isNpcVisible('cale'), lightColor: '#ff9a47', lightRadius: 52 }
    ];

    npcList.forEach((npc) => {
      if (!npc.visible) return;
      const pos = n[npc.key];
      if (!pos || pos.x < viewL || pos.x > viewR || pos.y < viewT || pos.y > viewB) return;
      const ready = npc.questNpcId && isNpcQuestReady ? isNpcQuestReady(npc.questNpcId) : false;
      const dP = P ? Math.hypot(P.x - pos.x, P.y - pos.y) : 999;
      const near = dP < 52;
      const showName = ready || dP < 148;
      const nElev = elevAt(pos.x, pos.y);
      if (npc.lightColor && npc.lightRadius) {
        pushIsoLight(pos.x, pos.y - 16 - nElev, npc.lightRadius, npc.lightColor, 0.2);
      }
      drawables.push({
        sortY: pos.y,
        elevY: nElev,
        draw: (ctx2d) => {
          drawIsoNpc(ctx2d, pos.x, pos.y, npc.color, npc.role, tNow);
          if (showName) text(npc.name, pos.x, pos.y - 36, npc.color, 'center');
          if (ready) {
            const bob = Math.sin(tNow * 6) * 2;
            text('! QUEST READY', pos.x, pos.y - 46 + bob, '#ffe066', 'center');
          } else if (near) {
            text(`[${useKey}] TALK`, pos.x, pos.y + 13, '#ffffff', 'center');
          }
        }
      });
    });

    // Cistern Vow Shrine Monument (Architectural Stele — tinted by active Vow)
    const activeVowId: string | null = meta?.vow || null;
    const vowColor = activeVowId === 'seal' ? '#f2c14e' : activeVowId === 'fall' ? '#63e2c6' : activeVowId === 'redirect' ? '#7fe0ff' : '#f472b6';
    if (n.vow && n.vow.x >= viewL && n.vow.x <= viewR && n.vow.y >= viewT && n.vow.y <= viewB) {
      const vp = n.vow;
      const vowUnlocked = Boolean(meta?.overflowUnlocked || isSandbox);
      const dP = P ? Math.hypot(P.x - vp.x, P.y - vp.y) : 999;
      const near = dP < 52;
      const vElev = elevAt(vp.x, vp.y);
      if (vowUnlocked) {
        pushIsoLight(vp.x, vp.y - 20 - vElev, 86, vowColor, 0.28);
      }
      drawables.push({
        sortY: vp.y,
        elevY: vElev,
        draw: (ctx2d) => {
          drawIsoVowShrine(ctx2d, vp.x, vp.y, tNow, vowUnlocked, vowColor);
          if (dP < 138) {
            const vl = activeVowId === 'seal' ? 'VOW · SEAL' : activeVowId === 'fall' ? 'VOW · LET IT FALL' : activeVowId === 'redirect' ? 'VOW · RETURN' : 'VOW SHRINE';
            text(vl, vp.x, vp.y - 42, vowUnlocked ? vowColor : '#94a3b8', 'center');
          }
          if (near) text(`[${useKey}] INSPECT`, vp.x, vp.y + 13, '#ffffff', 'center');
        }
      });
    }

    // Story Bible: Act-Driven & Vow Harbor Environmental Props
    const storyActNum = Number(meta?.storyAct || 1);
    const hasHearth = Boolean(meta?.hasHearth || storyActNum >= 4);
    const hushHub = Boolean(meta?.hushForecast);
    // Warm Dry Harbor Hearth (Act IV+ or "The Cooling" quest reward)
    if (hasHearth && n.vessa) {
      const hx = n.vessa.x + 38, hy = n.vessa.y + 8;
      if (hx >= viewL && hx <= viewR && hy >= viewT && hy <= viewB) {
        pushIsoLight(hx, hy - 12, 88, '#ff9a47', 0.28 + Math.sin(tNow * 5) * 0.04);
        drawables.push({
          sortY: hy,
          draw: (ctx2d) => {
            drawIsoShadow(ctx2d, hx, hy, 14, 1.5, 0.52);
            const stG = ctx2d.createLinearGradient(hx - 12, hy - 13, hx + 12, hy);
            stG.addColorStop(0, '#6b534a');
            stG.addColorStop(0.5, '#3b2d28');
            stG.addColorStop(1, '#18110f');
            ctx2d.fillStyle = '#090706';
            ctx2d.fillRect(Math.round(hx - 12), Math.round(hy - 13), 24, 13);
            ctx2d.fillStyle = stG;
            ctx2d.fillRect(Math.round(hx - 11), Math.round(hy - 12), 22, 11);
            // Iron hearth grate bars + glowing ember bed
            ctx2d.fillStyle = '#9a3412';
            ctx2d.fillRect(Math.round(hx - 8), Math.round(hy - 10), 16, 4);
            ctx2d.fillStyle = '#1e293b';
            [-5, -1, 3, 7].forEach((bx) => ctx2d.fillRect(Math.round(hx + bx - 1), Math.round(hy - 12), 1.5, 6));
            // Beveled mantle lip
            ctx2d.fillStyle = '#8b7266';
            ctx2d.fillRect(Math.round(hx - 12.5), Math.round(hy - 13.5), 25, 2.5);
            const fl = Math.sin(tNow * 9.1) * 2.2;
            ctx2d.fillStyle = '#ff7a3d';
            ctx2d.beginPath();
            ctx2d.moveTo(hx - 6, hy - 12);
            ctx2d.lineTo(hx - 1, hy - 25 + fl);
            ctx2d.lineTo(hx + 6, hy - 12);
            ctx2d.closePath();
            ctx2d.fill();
            ctx2d.fillStyle = '#ffe066';
            ctx2d.beginPath();
            ctx2d.moveTo(hx - 3, hy - 12);
            ctx2d.lineTo(hx, hy - 19 + fl * 0.65);
            ctx2d.lineTo(hx + 3, hy - 12);
            ctx2d.closePath();
            ctx2d.fill();
            // Rising spark mote
            const sp = (tNow * 1.3) % 1;
            ctx2d.fillStyle = '#fef08a';
            ctx2d.globalAlpha = 1 - sp;
            ctx2d.fillRect(hx + Math.sin(tNow * 6) * 4, hy - 18 - sp * 14, 1.4, 1.4);
            ctx2d.globalAlpha = 1;
          }
        });
      }
    }
    // Act II+ Torvald Glass-Edged Prism Stand
    if (storyActNum >= 2 && n.blacksmith) {
      const gx = n.blacksmith.x + 34, gy = n.blacksmith.y - 4;
      if (gx >= viewL && gx <= viewR && gy >= viewT && gy <= viewB) {
        pushIsoLight(gx, gy - 14, 58, '#7fe0ff', 0.24);
        drawables.push({
          sortY: gy,
          draw: (ctx2d) => {
            drawIsoShadow(ctx2d, gx, gy, 10, 1.2, 0.46);
            // Brass cradle pedestal
            const pdG = ctx2d.createLinearGradient(gx - 7, gy - 11, gx + 7, gy);
            pdG.addColorStop(0, '#c89b4b');
            pdG.addColorStop(0.5, '#6b4f26');
            pdG.addColorStop(1, '#261a0b');
            ctx2d.fillStyle = '#090d16';
            ctx2d.fillRect(Math.round(gx - 6.5), Math.round(gy - 11), 13, 11);
            ctx2d.fillStyle = pdG;
            ctx2d.fillRect(Math.round(gx - 5.5), Math.round(gy - 10), 11, 9.5);
            // Floating multi-faceted glass prism with rainbow Fresnel edge
            const bob = Math.sin(tNow * 2.5) * 1.8;
            ctx2d.save();
            ctx2d.fillStyle = 'rgba(127, 224, 255, 0.85)';
            ctx2d.beginPath();
            ctx2d.moveTo(gx, gy - 28 + bob);
            ctx2d.lineTo(gx + 6.5, gy - 16 + bob);
            ctx2d.lineTo(gx, gy - 11 + bob);
            ctx2d.lineTo(gx - 6.5, gy - 16 + bob);
            ctx2d.closePath();
            ctx2d.fill();
            ctx2d.fillStyle = 'rgba(255, 255, 255, 0.65)';
            ctx2d.beginPath();
            ctx2d.moveTo(gx, gy - 28 + bob);
            ctx2d.lineTo(gx - 6.5, gy - 16 + bob);
            ctx2d.lineTo(gx, gy - 16 + bob);
            ctx2d.closePath();
            ctx2d.fill();
            ctx2d.strokeStyle = '#e0f2fe';
            ctx2d.lineWidth = 0.9;
            ctx2d.stroke();
            ctx2d.restore();
          }
        });
      }
    }
    // Act III+ Pell Open Wright Ledger Stack beside her stall
    if (storyActNum >= 3 && n.shop) {
      const lx = n.shop.x - 32, ly = n.shop.y + 8;
      if (lx >= viewL && lx <= viewR && ly >= viewT && ly <= viewB) {
        drawables.push({
          sortY: ly,
          draw: (ctx2d) => {
            drawIsoShadow(ctx2d, lx, ly, 11, 1, 0.44);
            const wdG = ctx2d.createLinearGradient(lx - 9, ly - 10, lx + 9, ly);
            wdG.addColorStop(0, '#7c5330');
            wdG.addColorStop(1, '#2b180b');
            ctx2d.fillStyle = '#090d16';
            ctx2d.fillRect(Math.round(lx - 9.5), Math.round(ly - 10), 19, 10);
            ctx2d.fillStyle = wdG;
            ctx2d.fillRect(Math.round(lx - 8.5), Math.round(ly - 9), 17, 8.5);
            // Open illuminated ledger folio + ink quill
            ctx2d.fillStyle = '#f2e6c9';
            ctx2d.beginPath();
            ctx2d.moveTo(lx - 7.5, ly - 11.5);
            ctx2d.lineTo(lx, ly - 10);
            ctx2d.lineTo(lx + 7.5, ly - 11.5);
            ctx2d.lineTo(lx + 6.5, ly - 7.5);
            ctx2d.lineTo(lx, ly - 6.5);
            ctx2d.lineTo(lx - 6.5, ly - 7.5);
            ctx2d.closePath();
            ctx2d.fill();
            ctx2d.fillStyle = '#a389f4';
            ctx2d.fillRect(Math.round(lx - 5.2), Math.round(ly - 10), 3.6, 1.2);
            ctx2d.fillRect(Math.round(lx + 1.8), Math.round(ly - 10), 3.6, 1.2);
            ctx2d.strokeStyle = '#ffffff';
            ctx2d.lineWidth = 0.9;
            ctx2d.beginPath();
            ctx2d.moveTo(lx + 5, ly - 10);
            ctx2d.lineTo(lx + 9, ly - 17);
            ctx2d.stroke();
          }
        });
      }
    }
    // Vow visual motif markers around plaza floor (Seal bolted plates / Fall blooms / Return prism sigil)
    if (activeVowId && n.forecast) {
      const mx = n.forecast.x, my = n.forecast.y + 34;
      if (mx >= viewL && mx <= viewR && my >= viewT && my <= viewB) {
        drawables.push({
          sortY: my - 40,
          draw: (ctx2d) => {
            ctx2d.save();
            ctx2d.globalAlpha = 0.88;
            if (activeVowId === 'seal') {
              const pG = ctx2d.createLinearGradient(mx - 17, my - 5, mx + 17, my + 5);
              pG.addColorStop(0, '#c89b4b');
              pG.addColorStop(0.5, '#6b4f26');
              pG.addColorStop(1, '#36260f');
              ctx2d.fillStyle = '#090d16';
              ctx2d.fillRect(Math.round(mx - 18), Math.round(my - 5), 36, 10);
              ctx2d.fillStyle = pG;
              ctx2d.fillRect(Math.round(mx - 16.5), Math.round(my - 4), 33, 8);
              [-13, -4, 4, 13].forEach((rx0) => {
                ctx2d.fillStyle = '#fef08a';
                ctx2d.fillRect(Math.round(mx + rx0 - 1.2), Math.round(my - 1.2), 2.4, 2.4);
              });
            } else if (activeVowId === 'fall') {
              ctx2d.fillStyle = '#0f3b35';
              ctx2d.beginPath();
              ctx2d.ellipse(mx, my, 19, 9.5, 0, 0, Math.PI * 2);
              ctx2d.fill();
              ctx2d.fillStyle = '#1f5e54';
              ctx2d.beginPath();
              ctx2d.ellipse(mx - 1, my - 1, 15, 7, 0, 0, Math.PI * 2);
              ctx2d.fill();
              for (let i = -2; i <= 2; i++) {
                const bx0 = mx + i * 6.5;
                const by0 = my + Math.sin(i * 1.9 + tNow * 2) * 2.4;
                ctx2d.fillStyle = '#63e2c6';
                ctx2d.beginPath();
                ctx2d.arc(bx0, by0, 2.4, 0, Math.PI * 2);
                ctx2d.fill();
                ctx2d.fillStyle = '#ffffff';
                ctx2d.fillRect(bx0 - 0.6, by0 - 0.6, 1.2, 1.2);
              }
            } else {
              ctx2d.strokeStyle = 'rgba(127, 224, 255, 0.36)';
              ctx2d.lineWidth = 3.2;
              ctx2d.beginPath();
              ctx2d.moveTo(mx - 15, my - 5);
              ctx2d.lineTo(mx + 15, my - 5);
              ctx2d.lineTo(mx, my + 11);
              ctx2d.closePath();
              ctx2d.stroke();
              ctx2d.strokeStyle = '#7fe0ff';
              ctx2d.lineWidth = 1.3;
              ctx2d.stroke();
              ctx2d.fillStyle = '#e0f2fe';
              ctx2d.beginPath();
              ctx2d.arc(mx, my + 1, 2.2, 0, Math.PI * 2);
              ctx2d.fill();
            }
            ctx2d.restore();
          }
        });
      }
    }

    // Interactive Harbor Fixtures (every fixture has its own bespoke PBR 3/4 model!)
    const fixtures: { key: string; label: string; color: string }[] = [
      { key: 'stash', label: 'SHARED STASH', color: '#ffe066' },
      { key: 'spite', label: 'SPITE ALTAR', color: '#ff5d6c' },
      { key: 'mirror', label: 'VANITY MIRROR', color: '#7fe0ff' },
      { key: 'forecast', label: 'FORECAST & QUESTS', color: '#a7f3d0' },
      { key: 'party', label: 'CO-OP CAMPFIRE', color: '#38bdf8' },
      { key: 'leave', label: 'HERO SELECT', color: '#cbd5e1' },
      { key: 'pipe', label: hushHub ? 'RAIN PIPE (SILENT)' : 'RAIN PIPE', color: '#9be0ff' },
      { key: 'sandbox', label: 'SANDBOX TERMINAL', color: '#f472b6' }
    ];

    fixtures.forEach((fx) => {
      const pos = n[fx.key];
      if (!pos || pos.x < viewL || pos.x > viewR || pos.y < viewT || pos.y > viewB) return;
      const dP = P ? Math.hypot(P.x - pos.x, P.y - pos.y) : 999;
      const near = dP < 48;
      const showName = dP < 130;
      const fxElev = elevAt(pos.x, pos.y);
      if (fx.key === 'party' || fx.key === 'spite' || fx.key === 'mirror' || fx.key === 'pipe' || fx.key === 'sandbox') {
        pushIsoLight(pos.x, pos.y - 10 - fxElev, fx.key === 'pipe' ? 62 : 70, fx.key === 'party' ? '#ff9a47' : fx.color, fx.key === 'pipe' ? 0.2 : 0.25);
      }
      drawables.push({
        sortY: pos.y,
        elevY: fxElev,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, pos.x, pos.y + 1, fx.key === 'pipe' ? 15 : 13, 1.8, 0.52);
          drawIsoHarborFixture(ctx2d, fx.key, pos.x, pos.y, fx.color, tNow, hushHub);
          if (near) {
            ctx2d.save();
            ctx2d.strokeStyle = fx.color;
            ctx2d.lineWidth = 1.4;
            ctx2d.beginPath();
            ctx2d.ellipse(pos.x, pos.y + 1, 18.5, 18.5 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
            ctx2d.stroke();
            ctx2d.restore();
          }
          if (showName) text(fx.label, pos.x, pos.y - (fx.key === 'pipe' ? 48 : fx.key === 'forecast' ? 38 : fx.key === 'mirror' ? 35 : fx.key === 'leave' ? 33 : fx.key === 'sandbox' ? 35 : 27), fx.color, 'center');
          if (near) text(`[${useKey}]`, pos.x, pos.y + 13, '#ffffff', 'center');
        }
      });
    });

    // Main Dungeon Descent Portal & Astrolabe Sanctum Portal
    if (n.portal) {
      const near = P && Math.hypot(P.x - n.portal.x, P.y - n.portal.y) < 56;
      const pElev = elevAt(n.portal.x, n.portal.y);
      pushIsoLight(n.portal.x, n.portal.y - 14 - pElev, 95, '#38bdf8', 0.3);
      drawables.push({
        sortY: n.portal.y,
        elevY: pElev,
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
      const eElev = elevAt(n.endgame.x, n.endgame.y);
      pushIsoLight(n.endgame.x, n.endgame.y - 14 - eElev, 95, '#c084fc', 0.3);
      drawables.push({
        sortY: n.endgame.y,
        elevY: eElev,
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

    // Central Spinning Astrolabe Map Device (Stepped marble/brass dais + triple shaded armillary rings + Fresnel core!)
    if (en.mapDevice) {
      const mp = en.mapDevice;
      const near = P && Math.hypot(P.x - mp.x, P.y - mp.y) < 62;
      const mpElev = elevAt(mp.x, mp.y);
      pushIsoLight(mp.x, mp.y - 18 - mpElev, 144, '#c084fc', 0.38);
      drawables.push({
        sortY: mp.y,
        elevY: mpElev,
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, mp.x, mp.y + 1, 36, 2.5, 0.56);
          ctx2d.save();
          // Stepped octagonal marble & brass base dais
          const dG = ctx2d.createLinearGradient(mp.x - 34, mp.y - 10, mp.x + 34, mp.y + 12);
          dG.addColorStop(0, '#475569');
          dG.addColorStop(0.5, '#1e293b');
          dG.addColorStop(1, '#0b1120');
          ctx2d.fillStyle = dG;
          ctx2d.beginPath();
          ctx2d.ellipse(mp.x, mp.y, 34, 34 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.strokeStyle = '#c89b4b';
          ctx2d.lineWidth = 1.6;
          ctx2d.stroke();
          // Inner astral dial inlay
          const dialG = ctx2d.createRadialGradient(mp.x, mp.y - 1, 2, mp.x, mp.y, 26);
          dialG.addColorStop(0, '#312e81');
          dialG.addColorStop(0.6, '#1e1b4b');
          dialG.addColorStop(1, '#090d16');
          ctx2d.fillStyle = dialG;
          ctx2d.beginPath();
          ctx2d.ellipse(mp.x, mp.y - 1, 26, 26 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.strokeStyle = '#c084fc';
          ctx2d.lineWidth = 1.1;
          ctx2d.stroke();
          // Volumetric vertical light pillar
          if (activeRenderPerf.tryUseGlowLight()) {
            const bm = ctx2d.createLinearGradient(mp.x, mp.y - 18, mp.x, mp.y - 52);
            bm.addColorStop(0, 'rgba(192,132,252,0.42)');
            bm.addColorStop(1, 'rgba(192,132,252,0)');
            ctx2d.fillStyle = bm;
            ctx2d.fillRect(mp.x - 10, mp.y - 52, 20, 34);
          }
          // Triple counter-rotating shaded brass/silver/cyan armillary rings
          const cx0 = mp.x, cy0 = mp.y - 18;
          ctx2d.strokeStyle = '#fde68a';
          ctx2d.lineWidth = 1.9;
          ctx2d.beginPath();
          ctx2d.ellipse(cx0, cy0, 20, 12.5, tNow * 0.85, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.strokeStyle = '#7fe0ff';
          ctx2d.lineWidth = 1.5;
          ctx2d.beginPath();
          ctx2d.ellipse(cx0, cy0, 13, 19.5, -tNow * 1.18, 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.strokeStyle = '#c084fc';
          ctx2d.lineWidth = 1.2;
          ctx2d.beginPath();
          ctx2d.ellipse(cx0, cy0, 15, 7, tNow * 1.6, 0, Math.PI * 2);
          ctx2d.stroke();
          // Shaded luminous star-orb core
          const orbG = ctx2d.createRadialGradient(cx0 - 1.5, cy0 - 1.5, 0.8, cx0, cy0, 6.2);
          orbG.addColorStop(0, '#ffffff');
          orbG.addColorStop(0.45, '#f0abfc');
          orbG.addColorStop(1, '#581c87');
          ctx2d.fillStyle = orbG;
          ctx2d.beginPath();
          ctx2d.arc(cx0, cy0, 5.8, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.restore();
          text('ASTROLABE MAP DEVICE', mp.x, mp.y - 46, '#ffe066', 'center');
          if (near) text(`[${useKey}] CHART ASTROLABE`, mp.x, mp.y + 24, '#ffffff', 'center');
        }
      });
    }

    // Active Shared Astrolabe Portal (when a map is open!)
    if (en.activePortal && S.sanctumActivePortal) {
      const ap = en.activePortal;
      const near = P && Math.hypot(P.x - ap.x, P.y - ap.y) < 56;
      const apElev = elevAt(ap.x, ap.y);
      pushIsoLight(ap.x, ap.y - 14 - apElev, 95, '#7fe0ff', 0.3);
      drawables.push({
        sortY: ap.y,
        elevY: apElev,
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
      const rpElev = elevAt(rp.x, rp.y);
      pushIsoLight(rp.x, rp.y - 14 - rpElev, 80, '#38bdf8', 0.24);
      drawables.push({
        sortY: rp.y,
        elevY: rpElev,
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
      const sgElev = elevAt(sg.x, sg.y);
      pushIsoLight(sg.x, sg.y - 14 - sgElev, 88, '#f472b6', 0.26);
      drawables.push({
        sortY: sg.y,
        elevY: sgElev,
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
      const rgElev = elevAt(rg.x, rg.y);
      pushIsoLight(rg.x, rg.y - 14 - rgElev, 96, '#38bdf8', 0.3);
      drawables.push({
        sortY: rg.y,
        elevY: rgElev,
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

    // Broker Vaelis (hidden until unlocked via quest or Sandbox)
    if (en.merchant) {
      const mpos = en.merchant;
      const unlocked = Boolean(meta?.sandbox) || (isQuestSystemUnlocked ? isQuestSystemUnlocked('npc_vaelis') : false);
      if (unlocked) {
        const near = P && Math.hypot(P.x - mpos.x, P.y - mpos.y) < 52;
        const mElev = elevAt(mpos.x, mpos.y);
        pushIsoLight(mpos.x, mpos.y - 16 - mElev, 72, '#fbbf24', 0.24);
        drawables.push({
          sortY: mpos.y,
          elevY: mElev,
          draw: (ctx2d) => {
            drawIsoNpc(ctx2d, mpos.x, mpos.y, '#fbbf24', 'vaelis', tNow);
            text('BROKER VAELIS', mpos.x, mpos.y - 36, '#fbbf24', 'center');
            if (near) text(`[${useKey}] TALK`, mpos.x, mpos.y + 13, '#ffffff', 'center');
          }
        });
      }
    }

    if (en.stash) {
      const sp = en.stash;
      const near = P && Math.hypot(P.x - sp.x, P.y - sp.y) < 48;
      drawables.push({
        sortY: sp.y,
        elevY: elevAt(sp.x, sp.y),
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, sp.x, sp.y + 1, 13, 1.5, 0.5);
          drawIsoHarborFixture(ctx2d, 'stash', sp.x, sp.y, '#ffe066', tNow, false);
          text('SHARED STASH', sp.x, sp.y - 26, '#ffe066', 'center');
          if (near) text(`[${useKey}]`, sp.x, sp.y + 12, '#ffffff', 'center');
        }
      });
    }

    if (en.triumphsLectern) {
      const tp = en.triumphsLectern;
      const near = P && Math.hypot(P.x - tp.x, P.y - tp.y) < 48;
      drawables.push({
        sortY: tp.y,
        elevY: elevAt(tp.x, tp.y),
        draw: (ctx2d) => {
          drawIsoShadow(ctx2d, tp.x, tp.y + 1, 12, 1.5, 0.5);
          ctx2d.save();
          // Fluted marble & brass pedestal with crimson velvet runner and open gilded chronicle
          const pdG = ctx2d.createLinearGradient(tp.x - 8, tp.y - 18, tp.x + 8, tp.y);
          pdG.addColorStop(0, '#6366f1');
          pdG.addColorStop(0.45, '#312e81');
          pdG.addColorStop(1, '#1e1b4b');
          ctx2d.fillStyle = '#090d16';
          ctx2d.fillRect(Math.round(tp.x - 8.5), Math.round(tp.y - 18), 17, 18);
          ctx2d.fillStyle = pdG;
          ctx2d.fillRect(Math.round(tp.x - 7), Math.round(tp.y - 17), 14, 16);
          // Velvet crimson strip + brass trims
          ctx2d.fillStyle = '#991b1b';
          ctx2d.fillRect(Math.round(tp.x - 3), Math.round(tp.y - 16), 6, 13);
          ctx2d.fillStyle = '#fde68a';
          ctx2d.fillRect(Math.round(tp.x - 10), Math.round(tp.y - 20.5), 20, 3.2);
          // Open golden chronicle book pages
          ctx2d.fillStyle = '#f8fafc';
          ctx2d.beginPath();
          ctx2d.moveTo(tp.x - 8, tp.y - 22.5);
          ctx2d.lineTo(tp.x, tp.y - 20.5);
          ctx2d.lineTo(tp.x + 8, tp.y - 22.5);
          ctx2d.lineTo(tp.x + 7, tp.y - 18.5);
          ctx2d.lineTo(tp.x - 7, tp.y - 18.5);
          ctx2d.closePath();
          ctx2d.fill();
          ctx2d.fillStyle = '#fde047';
          ctx2d.fillRect(Math.round(tp.x - 0.8), Math.round(tp.y - 27 + Math.sin(tNow * 3) * 1.2), 1.6, 3.2);
          ctx2d.restore();
          text('TRIUMPHS RECORD', tp.x, tp.y - 31, '#ffe066', 'center');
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
    const pinnaclesUnlocked = isQuestSystemUnlocked ? isQuestSystemUnlocked('pinnacle_gates') : true;
    (ENDGAME_HUB_ISO.pinnaclePositions || []).forEach((pp, idx) => {
      const pb = PINNACLE_BOSSES[idx];
      if (!pb) return;
      const near = P && Math.hypot(P.x - pp.x, P.y - pp.y) < 52;
      const ppElev = elevAt(pp.x, pp.y);
      if (pinnaclesUnlocked) {
        pushIsoLight(pp.x, pp.y - 12 - ppElev, 68, pb.color || '#ff6b6b', 0.22);
      }
      drawables.push({
        sortY: pp.y,
        elevY: ppElev,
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
    // Chests (frustum-culled)
    const chestsArr = S.chests || [];
    for (let i = 0; i < chestsArr.length; i++) {
      const c = chestsArr[i];
      if (c.x < viewL || c.x > viewR || c.y < viewT || c.y > viewB) continue;
      const near = P && Math.hypot(P.x - c.x, P.y - c.y) < 44;
      drawables.push({
        sortY: c.y,
        elevY: elevAt(c.x, c.y),
        draw: (ctx2d) => drawIsoChest(ctx2d, c, tNow, near, useKey, text)
      });
    }

    // Secrets / Boon shrines (frustum-culled)
    const secretsArr = S.secrets || [];
    for (let i = 0; i < secretsArr.length; i++) {
      const sec = secretsArr[i];
      if (sec.opened || sec.x < viewL || sec.x > viewR || sec.y < viewT || sec.y > viewB) continue;
      const near = P && Math.hypot(P.x - sec.x, P.y - sec.y) < 46;
      const secElev = elevAt(sec.x, sec.y);
      pushIsoLight(sec.x, sec.y - 12 - secElev, 66, '#7fe0ff', 0.22);
      drawables.push({
        sortY: sec.y,
        elevY: secElev,
        draw: (ctx2d) => drawIsoShrine(ctx2d, sec, tNow, near, useKey, text)
      });
    }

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
          // Cold Deep-Stone doorway light spilling eastward as the cryo-iris parts
          if (irisOpen > 0.05) {
            const beam = ctx2d.createLinearGradient(ix, iy, ix + 220 * irisOpen, iy);
            beam.addColorStop(0, `rgba(127, 224, 255, ${(0.38 * irisOpen).toFixed(3)})`);
            beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx2d.fillStyle = beam;
            ctx2d.beginPath();
            ctx2d.moveTo(ix, iy - 38);
            ctx2d.lineTo(ix + 220 * irisOpen, iy - 64);
            ctx2d.lineTo(ix + 220 * irisOpen, iy + 64);
            ctx2d.lineTo(ix, iy + 24);
            ctx2d.closePath();
            ctx2d.fill();
          }
          // Brutalist DSC/Vow angled obsidian buttresses + gilded airlock lintel
          ctx2d.fillStyle = '#09151e';
          ctx2d.fillRect(ix - 22, iy - 64, 12, 64);
          ctx2d.fillRect(ix + 10, iy - 64, 12, 64);
          ctx2d.fillStyle = '#183344';
          ctx2d.beginPath();
          ctx2d.moveTo(ix - 30, iy - 60);
          ctx2d.lineTo(ix - 18, iy - 76);
          ctx2d.lineTo(ix + 18, iy - 76);
          ctx2d.lineTo(ix + 30, iy - 60);
          ctx2d.closePath();
          ctx2d.fill();
          ctx2d.strokeStyle = '#d4a84f';
          ctx2d.lineWidth = 1.6;
          ctx2d.stroke();
          // Signal-amber & cold-cyan airlock beacons
          ctx2d.fillStyle = irisOpen > 0.6 ? '#7fe0ff' : '#f59e0b';
          ctx2d.fillRect(ix - 4, iy - 72, 8, 5);
          // Sliding dual cryo-bulkhead iris leaves
          const leafSlide = Math.round(irisOpen * 12);
          const leafW = Math.max(0, 12 - leafSlide);
          if (leafW > 0) {
            ctx2d.fillStyle = '#142632';
            ctx2d.fillRect(ix - 10, iy - 58, leafW, 58);
            ctx2d.fillRect(ix + 10 - leafW, iy - 58, leafW, 58);
            ctx2d.strokeStyle = '#c9934c';
            ctx2d.strokeRect(ix - 10, iy - 58, leafW, 58);
            ctx2d.strokeRect(ix + 10 - leafW, iy - 58, leafW, 58);
          }
          ctx2d.restore();
        }
      });

      const resElev = elevAt(anchors1.center.x, anchors1.center.y);
      pushIsoLight(anchors1.center.x, anchors1.center.y - 24 - resElev, targetB ? 120 : 75, targetB ? '#7fe0ff' : '#38bdf8', targetB ? 0.34 : 0.16);
      drawables.push({
        sortY: anchors1.center.y,
        elevY: resElev,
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
        const bElev = elevAt(b.x, b.y);
        pushIsoLight(
          b.x,
          b.y - 38 - bElev,
          b.lit || isFlashing || isHostile ? 135 : 75,
          isHostile ? '#ff4d79' : b.lit || isFlashing ? '#7fe0ff' : '#38bdf8',
          b.lit || isFlashing || isHostile ? 0.34 : 0.16
        );
        drawables.push({
          sortY: b.y,
          elevY: bElev,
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
            ? clamp(1 - (cr2.pullCountdown || 0) / (cr2.pullCountdownMax || 3.0), 0, 1)
            : 1;
      drawables.push({
        sortY: 612,
        draw: (ctx2d) => {
          const sx = 306;
          const sy = 610;
          ctx2d.save();
          ctx2d.fillStyle = '#0a1822';
          ctx2d.fillRect(sx - 22, sy - 64, 11, 64);
          ctx2d.fillRect(sx + 11, sy - 64, 11, 64);
          ctx2d.fillStyle = '#1b3544';
          ctx2d.beginPath();
          ctx2d.moveTo(sx - 28, sy - 60);
          ctx2d.lineTo(sx - 16, sy - 74);
          ctx2d.lineTo(sx + 16, sy - 74);
          ctx2d.lineTo(sx + 28, sy - 60);
          ctx2d.closePath();
          ctx2d.fill();
          ctx2d.strokeStyle = sealFrac > 0.1 ? '#fb923c' : '#94a3b8';
          ctx2d.lineWidth = 1.8;
          ctx2d.stroke();
          ctx2d.fillStyle = sealFrac > 0.1 ? '#fb923c' : '#38bdf8';
          ctx2d.fillRect(sx - 4, sy - 70, 8, 5);
          const leafW = Math.round(sealFrac * 12);
          if (leafW > 0) {
            ctx2d.fillStyle = '#182a36';
            ctx2d.fillRect(sx - 11, sy - 58, leafW, 58);
            ctx2d.fillRect(sx + 11 - leafW, sy - 58, leafW, 58);
            ctx2d.strokeStyle = '#d4a150';
            ctx2d.strokeRect(sx - 11, sy - 58, leafW, 58);
            ctx2d.strokeRect(sx + 11 - leafW, sy - 58, leafW, 58);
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
            const levCap = Math.sin(tNow * 2.8) * 3;
            drawIsoShadow(ctx2d, sx, sy + 2, 24, 0, 0.58);
            ctx2d.save();
            // Stepped obsidian & bronze Witness plinth
            ctx2d.fillStyle = '#0b0a18';
            ctx2d.beginPath();
            ctx2d.ellipse(sx, sy + 1, 24, 24 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
            ctx2d.fill();
            ctx2d.fillStyle = '#b48a46';
            ctx2d.fillRect(sx - 20, sy - 8, 40, 8);
            // Tapered Vow Obsidian Pyramid-Obelisk shaft
            ctx2d.fillStyle = '#110c24';
            ctx2d.beginPath();
            ctx2d.moveTo(sx - 17, sy - 8);
            ctx2d.lineTo(sx - 11, sy - 66);
            ctx2d.lineTo(sx + 11, sy - 66);
            ctx2d.lineTo(sx + 17, sy - 8);
            ctx2d.closePath();
            ctx2d.fill();
            ctx2d.strokeStyle = glowing ? '#f0abfc' : '#d4a84f';
            ctx2d.lineWidth = glowing ? 2.2 : 1.6;
            ctx2d.stroke();
            // Hovering fractured obsidian capstone prism
            ctx2d.fillStyle = '#1b1138';
            ctx2d.beginPath();
            ctx2d.moveTo(sx, sy - 88 + levCap);
            ctx2d.lineTo(sx + 11, sy - 70 + levCap);
            ctx2d.lineTo(sx, sy - 65 + levCap);
            ctx2d.lineTo(sx - 11, sy - 70 + levCap);
            ctx2d.closePath();
            ctx2d.fill();
            ctx2d.strokeStyle = glowing ? '#fef08a' : '#c084fc';
            ctx2d.stroke();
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
        elevY: elevAt(ex.x, ex.y),
        draw: (ctx2d) => {
          if (isCisternGate) {
            const gx = Math.round(ex.x);
            const gy = Math.round(ex.y);
            drawIsoShadow(ctx2d, gx, gy + 2, 30, 0, 0.58);
            ctx2d.save();
            // Monumental Vow/DSC Obsidian-and-Bronze Cathedral Airlock Bulkhead!
            ctx2d.fillStyle = '#0b1924';
            ctx2d.fillRect(gx - 26, gy - 64, 12, 64);
            ctx2d.fillRect(gx + 14, gy - 64, 12, 64);
            ctx2d.fillStyle = '#254354';
            ctx2d.fillRect(gx - 24, gy - 62, 4, 60);
            ctx2d.fillRect(gx + 16, gy - 62, 4, 60);
            // Angled Witness Pyramid-Crowned Lintel Arch
            ctx2d.fillStyle = '#142a38';
            ctx2d.beginPath();
            ctx2d.moveTo(gx - 34, gy - 58);
            ctx2d.lineTo(gx - 20, gy - 76);
            ctx2d.lineTo(gx + 20, gy - 76);
            ctx2d.lineTo(gx + 34, gy - 58);
            ctx2d.closePath();
            ctx2d.fill();
            ctx2d.strokeStyle = locked ? '#64748b' : '#d4a84f';
            ctx2d.lineWidth = 1.8;
            ctx2d.stroke();
            // Diamond Resonance Lock Seal
            ctx2d.fillStyle = locked ? '#64748b' : '#7fe0ff';
            ctx2d.beginPath();
            ctx2d.moveTo(gx, gy - 73);
            ctx2d.lineTo(gx + 6, gy - 66);
            ctx2d.lineTo(gx, gy - 59);
            ctx2d.lineTo(gx - 6, gy - 66);
            ctx2d.closePath();
            ctx2d.fill();
            if (locked) {
              // Lowered armored bulkhead portcullis bars blocking passage
              ctx2d.fillStyle = 'rgba(6, 12, 20, 0.88)';
              ctx2d.fillRect(gx - 14, gy - 58, 28, 58);
              ctx2d.strokeStyle = '#64748b';
              ctx2d.lineWidth = 2.4;
              for (let bx = gx - 10; bx <= gx + 10; bx += 5) {
                ctx2d.beginPath();
                ctx2d.moveTo(bx, gy - 58);
                ctx2d.lineTo(bx, gy);
                ctx2d.stroke();
              }
              ctx2d.beginPath();
              ctx2d.moveTo(gx - 14, gy - 38);
              ctx2d.lineTo(gx + 14, gy - 38);
              ctx2d.moveTo(gx - 14, gy - 19);
              ctx2d.lineTo(gx + 14, gy - 19);
              ctx2d.stroke();
            } else {
              // Raised bulkhead & blazing Upended volumetric passage!
              const pulse = 0.7 + Math.sin(tNow * 5) * 0.22;
              const pg = ctx2d.createLinearGradient(gx, gy - 58, gx, gy);
              pg.addColorStop(0, '#fef08a');
              pg.addColorStop(0.45, '#7fe0ff');
              pg.addColorStop(1, 'rgba(14, 116, 144, 0.35)');
              ctx2d.globalAlpha = pulse;
              ctx2d.fillStyle = pg;
              ctx2d.fillRect(gx - 14, gy - 58, 28, 58);
              ctx2d.globalAlpha = 1;
              // Raised teeth peeking under lintel
              ctx2d.strokeStyle = '#cbd5e1';
              ctx2d.lineWidth = 2;
              for (let bx = gx - 10; bx <= gx + 10; bx += 5) {
                ctx2d.beginPath();
                ctx2d.moveTo(bx, gy - 58);
                ctx2d.lineTo(bx, gy - 49);
                ctx2d.stroke();
              }
            }
            ctx2d.restore();
            text(locked ? 'EAST SLUICE GATE [SEALED]' : 'EAST SLUICE GATE', gx, gy - 82, locked ? '#94a3b8' : '#7fe0ff', 'center');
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
      const bxElev = elevAt(bx.x, bx.y);
      pushIsoLight(bx.x, bx.y - 16 - bxElev, 95, '#ffe066', 0.3);
      drawables.push({
        sortY: bx.y,
        elevY: bxElev,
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
        elevY: elevAt(alt.x, alt.y),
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
        elevY: elevAt(sd.x, sd.y),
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
        elevY: elevAt(sr.x, sr.y),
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
          elevY: elevAt(fix.x, fix.y),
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

    // Captive Artisan Rescue NPC (Rendered inside 3/4 Brine-Forged Iron Cage!)
    if (S.rescueNpc && !S.rescueNpc.rescued) {
      const rn = S.rescueNpc;
      const npcDef = rn.npc || rn;
      const npcId = npcDef.id || 'blacksmith';
      const npcName = npcDef.name || 'Artisan';
      const npcCol = npcDef.color || '#ffe066';
      const near = P && Math.hypot(P.x - rn.x, P.y - rn.y) < 54;
      const rnElev = elevAt(rn.x, rn.y);
      pushIsoLight(rn.x, rn.y - 16 - rnElev, 86, rn.needsSpirit ? '#9bf2ea' : npcCol, 0.28);
      drawables.push({
        sortY: rn.y,
        elevY: rnElev,
        draw: (ctx2d) => {
          drawIsoCaptiveNpc(ctx2d, rn.x, rn.y, npcId, npcCol, tNow, Boolean(rn.needsSpirit));
          const bob = Math.sin(tNow * 4.5) * 1.5;
          text(`CAPTIVE ${String(npcName).toUpperCase()}`, rn.x, rn.y - 46 + bob, rn.needsSpirit ? '#9bf2ea' : npcCol, 'center');
          if (near) {
            const prompt = rn.needsSpirit && !P?.spectral ? '[R] SPIRIT FORM TO BREAK CHAINS' : `[${useKey}] RESCUE`;
            text(prompt, rn.x, rn.y + 16, '#ffffff', 'center');
          }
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
            const soulKey = useKey === 'Use' ? 'Soul' : useKey === 'E' ? 'R' : 'LB';
            text(P.spectral ? 'PHASE THROUGH' : `SPIRIT WALL [${soulKey}]`, wx + ww * 0.5, wy - 28, '#9bf2ea', 'center');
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
            const soulKey = useKey === 'Use' ? 'Soul' : useKey === 'E' ? 'R' : 'LB';
            text(P?.spectral ? `ATTUNE [${useKey}]` : `SOUL FORM [${soulKey}]`, sp.x, sp.y - 28, '#9bf2ea', 'center');
          }
        }
      });
    });
  }

  // 6f. Ground Loot Drops (frustum-culled, prioritized label cap + "+N items nearby" aggregation)
  _visDrops.length = 0;
  const maxLootLabels = activeRenderPerf.budget.maxGroundLootLabels;
  let labeledCandidates = 0;
  for (let i = 0; i < drops.length; i++) {
    const d = drops[i];
    if (d.x < viewL || d.x > viewR || d.y < viewT || d.y > viewB) continue;
    const dx = P ? P.x - d.x : 999;
    const dy = P ? P.y - d.y : 999;
    const distSq = dx * dx + dy * dy;
    const near = distSq < 44 * 44;
    const midNear = distSq < 135 * 135;
    const isExotic = Boolean(d.item && (d.item.rar === 5 || d.item.exotic || d.item.base === 'yamato'));
    const isSet = Boolean(d.kind === 'set' || d.item?.setId);
    const highRar = isExotic || isSet || (d.item && d.item.rar >= 3);
    const wantsLabel = near || (midNear && highRar);
    if (wantsLabel) labeledCandidates++;
    const prio =
      (near ? 2000 : 0) +
      (isExotic ? 1200 : isSet ? 1000 : d.item?.rar >= 4 ? 850 : d.item?.rar >= 3 ? 600 : 0) +
      (d.kind === 'gem' || d.kind === 'key' || d.kind === 'astrolabe' || d.kind === 'brand' ? 400 : 0) -
      distSq * 0.002;
    _visDrops.push({ d, near, midNear, wantsLabel, prio });
  }
  if (labeledCandidates > maxLootLabels) {
    _visDrops.sort((a, b) => b.prio - a.prio);
  }
  let labelsUsed = 0;
  let hiddenLabeledCount = 0;
  let hiddenSumX = 0;
  let hiddenSumY = 0;
  for (let i = 0; i < _visDrops.length; i++) {
    const entry = _visDrops[i];
    let allowLabel = false;
    if (entry.wantsLabel) {
      if (labelsUsed < maxLootLabels) {
        allowLabel = true;
        labelsUsed++;
      } else {
        hiddenLabeledCount++;
        hiddenSumX += entry.d.x;
        hiddenSumY += entry.d.y;
      }
    }
    const dropRef = entry.d;
    const isNear = entry.near;
    const isMidNear = entry.midNear;
    drawables.push({
      sortY: dropRef.y,
      elevY: elevAt(dropRef.x, dropRef.y),
      draw: (ctx2d) => drawIsoDrop(ctx2d, dropRef, tNow, isNear, isMidNear, useKey, RAR, text, allowLabel)
    });
  }
  if (hiddenLabeledCount > 0) {
    const aggX = Math.round(hiddenSumX / hiddenLabeledCount);
    const aggY = Math.round(hiddenSumY / hiddenLabeledCount);
    const aggLabel = `+${hiddenLabeledCount} more item${hiddenLabeledCount > 1 ? 's' : ''} nearby`;
    drawables.push({
      sortY: aggY + 120,
      draw: () => {
        text(aggLabel, aggX, aggY - 28, '#cbd5e1', 'center');
      }
    });
  }

  // 6g. Local Minions & Turrets / Clones (frustum-culled, Y-sorted — zero duplicate draw!)
  for (let i = 0; i < minions.length; i++) {
    const m = minions[i];
    if (m.x < viewL || m.x > viewR || m.y < viewT || m.y > viewB) continue;
    const bp = MINION_BLUEPRINTS[m.archId as MinionArchetypeId];
    drawables.push({
      sortY: m.y,
      elevY: elevAt(m.x, m.y),
      draw: (ctx2d) => {
        drawIsoShadow(ctx2d, m.x, m.y, 8, 0, 0.42);
        drawMinion(ctx2d, { ...m, id: m.archId, color: bp?.color, glow: bp?.glow }, tNow + (m.seed || 0));
      }
    });
  }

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

  // 6h. Enemies, Raid-Exclusive Cistern Foes, Bosses & Training Dummies (frustum-culled & strictly Y-sorted!)
  _windingFoes.length = 0;
  for (let i = 0; i < foes.length; i++) {
    const f = foes[i];
    if (f.type === 'boss') big = f;
    if (!f.dead && f.wind > 0 && f.x >= viewL && f.x <= viewR && f.y >= viewT && f.y <= viewB) {
      _windingFoes.push(f);
    }
  }
  for (let i = 0; i < foes.length; i++) {
    const e = foes[i];
    const pad = e.type === 'boss' ? 120 : 28;
    if (e.x + pad < viewL || e.x - pad > viewR || e.y + pad < viewT || e.y - pad > viewB) continue;
    const eElev = elevAt(e.x, e.y);
    if (!e.dead && e.born <= 0) {
      if (e.type === 'boss') {
        const isP2 = (e.phase || 1) >= 2;
        pushIsoLight(
          e.x,
          e.y - 44 - eElev,
          175,
          e.reliquaryBossId ? (isP2 ? '#fb923c' : '#7fe0ff') : e.projColor || e.color || '#fb923c',
          0.34
        );
      } else if ((e.rarity || 0) >= 2) {
        pushIsoLight(e.x, e.y - 18 - eElev, 68, e.projColor || e.color || '#ff8c42', 0.22);
      }
    }
    drawables.push({
      sortY: e.y,
      elevY: eElev,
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
        const enemyLod = selectEnemyLod(
          e.x,
          e.y,
          camCx,
          camCy,
          viewW,
          viewH,
          camZoom,
          perfPreset,
          e.type === 'boss' || e.type === 'dummy' || rar >= 2 || hasCursed || Boolean(e.wind > 0)
        );

        // LOD 2: Distant normal trash mob -> fast grounded silhouette capsule + crisp shadow (zero heavy sprite work)
        if (enemyLod === 2) {
          const ew = Math.max(10, (e.w || 16) * 0.65);
          const eh = Math.max(12, (e.h || 20) * 0.72);
          ctx2d.save();
          ctx2d.fillStyle = 'rgba(2, 5, 12, 0.42)';
          ctx2d.beginPath();
          ctx2d.ellipse(e.x, e.y, ew * 0.62, ew * 0.28, 0, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.fillStyle = rar > 0 ? rCol : e.color || '#64748b';
          ctx2d.beginPath();
          ctx2d.ellipse(e.x, e.y - eh * 0.5, ew * 0.48, eh * 0.48, 0, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.strokeStyle = 'rgba(8, 10, 18, 0.85)';
          ctx2d.lineWidth = 1;
          ctx2d.stroke();
          ctx2d.restore();
          return;
        }

        // Rare/Cursed elliptical floor aura ring (skip on LOD 1 distant normal mobs)
        if (rar > 0 && e.type !== 'boss' && e.type !== 'dummy' && (enemyLod === 0 || rar >= 2 || hasCursed)) {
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
            const sp = clamp(1 - (S.cisternRaid.pullCountdown || 0) / (S.cisternRaid.pullCountdownMax || 3.0), 0, 1);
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

        // Health bar, affix pips & Spirit Shield (zero per-frame array allocations or O(N^2) scans)
        if (e.type !== 'dummy' && e.type !== 'boss') {
          const affLen = e.affixes ? e.affixes.length : 0;
          const modLen = e.mods ? e.mods.length : 0;
          const totalPips = Math.min(6, affLen + modLen);
          if (totalPips > 0) {
            const totalW = totalPips * 4 - 1;
            const sx = e.x - totalW * 0.5;
            let pi = 0;
            if (e.affixes) {
              for (let ai = 0; ai < affLen && pi < 6; ai++) {
                const a = e.affixes[ai];
                const pc =
                  a === 'blazing' || a === 'volatile'
                    ? '#ff7a3d'
                    : a === 'frostbound'
                      ? '#7fe0ff'
                      : a === 'stormforged' || a === 'swift'
                        ? '#ffe066'
                        : '#c98aff';
                box(sx + pi * 4, e.y - eh - 15, 3, 3, pc);
                pi++;
              }
            }
            if (e.mods) {
              for (let mi = 0; mi < modLen && pi < 6; mi++) {
                const pc = ENEMY_MODIFIERS[e.mods[mi]]?.corrupted ? '#ff4d79' : '#c98aff';
                box(sx + pi * 4, e.y - eh - 15, 3, 3, pc);
                pi++;
              }
            }
          }
          // Clamp & hide non-boss nameplates whenever an active telegraph or wind-up is overlapping nearby
          if ((rar === 3 || hasCursed) && P) {
            const pdx = P.x - e.x;
            const pdy = P.y - e.y;
            if (pdx * pdx + pdy * pdy < 165 * 165) {
              let telegraphNear = e.wind > 0;
              if (!telegraphNear) {
                for (let hi = 0; hi < _visHazards.length; hi++) {
                  const hz = _visHazards[hi];
                  const hr = (hz.r || 36) + 28;
                  const hdx = hz.x - e.x;
                  const hdy = hz.y - e.y;
                  if (hdx * hdx + hdy * hdy < hr * hr) {
                    telegraphNear = true;
                    break;
                  }
                }
              }
              if (!telegraphNear) {
                for (let wi = 0; wi < _windingFoes.length; wi++) {
                  const other = _windingFoes[wi];
                  if (other === e) continue;
                  const wdx = other.x - e.x;
                  const wdy = other.y - e.y;
                  if (wdx * wdx + wdy * wdy < 56 * 56) {
                    telegraphNear = true;
                    break;
                  }
                }
              }
              if (!telegraphNear) {
                const labelY = Math.max(camY + 18, e.y - eh - 19);
                text(e.name, e.x, labelY, hasCursed ? '#ff7096' : rCol, 'center');
              }
            }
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
  }

  // 6i. Remote Co-op Players & Synced Minions (frustum-culled Y-sorted 3/4 Heroes!)
  if (mpClient.inRoom) {
    Object.values(mpClient.remotePlayers).forEach((rp: any) => {
      if (rp.zoneId !== curZone) return;
      const pCol = rp.partyColor || '#38bdf8';
      if (Array.isArray(rp.minions) && rp.minions.length) {
        for (let mi = 0; mi < rp.minions.length; mi++) {
          const rm = rp.minions[mi];
          const mPos = mpClient.sampleRemoteMinion(rp.playerId, rm, lastFrameDt);
          if (mPos.x < viewL || mPos.x > viewR || mPos.y < viewT || mPos.y > viewB) continue;
          const bp = MINION_BLUEPRINTS[rm.archId as MinionArchetypeId];
          drawables.push({
            sortY: mPos.y,
            draw: (ctx2d) => {
              drawIsoShadow(ctx2d, mPos.x, mPos.y, 8, 0, 0.38);
              drawMinion(ctx2d, { ...rm, x: mPos.x, y: mPos.y, id: rm.archId, color: bp?.color, glow: bp?.glow, ownerColor: pCol }, tNow + (rm.seed || 0));
            }
          });
        }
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
      if (rx < viewL - 40 || rx > viewR + 40 || ry < viewT - 40 || ry > viewB + 40) return;
      const rElev = elevAt(rx, ry);
      pushIsoLight(rx, ry - 12 - rElev, 78, pCol, 0.18);
      drawables.push({
        sortY: ry,
        elevY: rElev,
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
          const soulKey = useKey === 'Use' ? 'Soul' : useKey === 'E' ? 'R' : 'LB';
          text(`BODY [${soulKey}]`, bx, by - 32, '#9bf2ea', 'center');
        }
      }
    });
  }

  // 6k. Local Player (3/4 Isometric Hero + Recall Arcane Pillar + Stair Foot IK)
  if (P) {
    const pElev = elevAt(P.x, P.y);
    let pSlopeDy = 0;
    if (hasElev) {
      const fDir = (P.face || 1) >= 0 ? 1 : -1;
      pSlopeDy = clamp(elevAt(P.x - fDir * 8, P.y) - elevAt(P.x + fDir * 8, P.y), -10, 10);
    }
    drawables.push({
      sortY: P.y,
      elevY: pElev,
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
        const prevSlope = P.slopeDy;
        P.slopeDy = pSlopeDy;
        try {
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
        } finally {
          P.slopeDy = prevSlope;
        }
      }
    });
  }

  // 7. Strict Isometric Painter's Algorithm Depth Sort & Elevation Lifting
  drawables.sort((a, b) => a.sortY - b.sortY);
  for (let i = 0; i < drawables.length; i++) {
    const dr = drawables[i];
    const ey = dr.elevY || 0;
    if (ey > 0.2) {
      g.save();
      g.translate(0, -ey);
      dr.draw(g);
      g.restore();
    } else {
      dr.draw(g);
    }
  }
  // Release scratch references immediately so closures cannot retain dead entities
  _drawables.length = 0;
  _occludePoints.length = 0;
  _visHazards.length = 0;
  _windingFoes.length = 0;
  _visDrops.length = 0;

  // 8. Post-Sort World Burst FX (frustum-culled Material-Identity Death Bursts for Raid & Whole-Game Families)
  const arcBounceHeight = (p: number, amp: number): number => {
    if (p < 0.65) return Math.sin((p / 0.65) * Math.PI) * amp;
    return Math.sin(((p - 0.65) / 0.35) * Math.PI) * amp * 0.32;
  };
  for (let di = 0; di < deathAnims.length; di++) {
    const da = deathAnims[di];
    if (da.x < viewL - 40 || da.x > viewR + 40 || da.y < viewT - 40 || da.y > viewB + 40) continue;
    const prog = 1 - clamp(da.t / Math.max(0.01, da.maxT), 0, 1);
    const style = da.style || 'ash_crumble';
    const scale = da.boss ? 2.1 : 1.0;
    const spreadEasing = 1 - Math.pow(1 - prog, 1.8);
    g.save();
    g.globalAlpha = Math.pow(1 - prog, 0.8) * 0.96;
    const rad = (13 + prog * 26) * scale;

    if (style === 'glass_crack') {
      // Looking-Glass Husk & Mirror Twins: exploding faceted silver/magenta tumbling mirror shards + bounce shadow
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(1, (1 - prog) * 2.8);
      g.beginPath();
      g.ellipse(da.x, da.y, rad, rad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      const cnt = da.boss ? 12 : 8;
      for (let k = 0; k < cnt; k++) {
        const ang = (k * Math.PI * 2) / cnt + 0.25;
        const dist = spreadEasing * 34 * scale;
        const sx = da.x + Math.cos(ang) * dist;
        const gy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y;
        const lift = arcBounceHeight(prog, (15 + (k % 3) * 4) * scale);
        drawIsoShadow(g, sx, gy, 2.8 * scale, 0.4, 0.28 * (1 - prog));
        g.save();
        g.translate(sx, gy - lift);
        g.rotate(k * 1.1 + prog * 7.5);
        g.fillStyle = k % 2 === 0 ? '#f8fafc' : '#f0abfc';
        g.strokeStyle = '#38bdf8';
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(0, -6 * scale);
        g.lineTo(3.8 * scale, 0);
        g.lineTo(0, 5 * scale);
        g.lineTo(-3.2 * scale, 0);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
    } else if (style === 'brine_pop') {
      // Brine Cantor / Riptide Larva: pressurized turquoise brine plume + foam droplets arching upward with bounce
      g.fillStyle = 'rgba(56, 189, 248, 0.28)';
      g.beginPath();
      g.ellipse(da.x, da.y, rad * 1.15, rad * 1.15 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#bae6fd';
      g.lineWidth = 2.4 * (1 - prog);
      g.stroke();
      for (let k = 0; k < 9; k++) {
        const ang = (k * Math.PI * 2) / 9 + prog * 0.65;
        const dist = spreadEasing * 27 * scale;
        const gx = da.x + Math.cos(ang) * dist;
        const gy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y;
        const lift = arcBounceHeight(prog, (13 + (k % 3) * 5) * scale);
        g.fillStyle = k % 2 === 0 ? '#2dd4bf' : '#e0f2fe';
        g.beginPath();
        g.arc(gx, gy - lift, (3.2 - prog * 1.5) * scale, 0, Math.PI * 2);
        g.fill();
      }
    } else if (style === 'salt_shatter') {
      // Salt-Veined Sentinel: heavy crystalline white-cyan salt prisms & mineral dust burst
      g.fillStyle = `rgba(224, 242, 254, ${(0.24 * (1 - prog)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(da.x, da.y, rad * 1.05, rad * 1.05 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#e0f2fe';
      g.lineWidth = 2.6 * (1 - prog);
      g.stroke();
      for (let k = 0; k < 7; k++) {
        const ang = (k * Math.PI * 2) / 7;
        const dist = spreadEasing * 28 * scale;
        const sx = da.x + Math.cos(ang) * dist;
        const gy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y;
        const sy = gy - arcBounceHeight(prog, (12 + (k % 2) * 4) * scale);
        drawIsoShadow(g, sx, gy, 2.5 * scale, 0.3, 0.26 * (1 - prog));
        g.fillStyle = k % 2 === 0 ? '#f8fafc' : '#67e8f9';
        g.strokeStyle = '#1e3a5f';
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(sx, sy - 4.5);
        g.lineTo(sx + 4, sy - 1);
        g.lineTo(sx + 2.5, sy + 4);
        g.lineTo(sx - 3.5, sy + 3);
        g.closePath();
        g.fill();
        g.stroke();
      }
    } else if (style === 'bronze_sink') {
      // Anchor Dredger / Thalassar: pressurized steam column + dark brine vortex + bouncing bronze plates
      g.strokeStyle = '#fbbf24';
      g.lineWidth = 3.0 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y, rad * 1.25, rad * 1.25 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = `rgba(186, 230, 253, ${(0.26 * (1 - prog)).toFixed(3)})`;
      g.beginPath();
      g.arc(da.x, da.y - prog * 22 * scale, (10 + prog * 14) * scale, 0, Math.PI * 2);
      g.fill();
      for (let k = 0; k < 7; k++) {
        const ang = (k * Math.PI * 2) / 7 + prog * 1.8;
        const dist = spreadEasing * 31 * scale;
        const sx = da.x + Math.cos(ang) * dist;
        const gy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y;
        const sy = gy - arcBounceHeight(prog, 14 * scale);
        drawIsoShadow(g, sx, gy, 2.8 * scale, 0.3, 0.3 * (1 - prog));
        box(sx - 2.5, sy - 2, 5.5, 4.2, k % 2 === 0 ? '#d4a359' : '#fb923c');
      }
    } else if (style === 'bell_ring') {
      // Echo Bell-Drone / Heart: triple harmonic golden-violet shockwaves + gilded shards
      [1.2, 0.78, 0.44].forEach((mult, idx) => {
        g.strokeStyle = idx === 0 ? '#fde047' : idx === 1 ? '#c084fc' : '#7fe0ff';
        g.lineWidth = (2.6 - idx * 0.5) * (1 - prog);
        g.beginPath();
        g.ellipse(da.x, da.y - 8, rad * mult, rad * mult * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
        g.stroke();
      });
    } else if (style === 'bone_shatter') {
      // Undead / Necro / Reaper / Raider: spinning ivory bone splinters bouncing across floor
      g.strokeStyle = '#e2e8f0';
      g.lineWidth = 1.8 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y, rad * 0.9, rad * 0.9 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3 + 0.4;
        const dist = spreadEasing * 26 * scale;
        const bx = da.x + Math.cos(ang) * dist;
        const gy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y;
        const by = gy - arcBounceHeight(prog, (13 + (k % 2) * 3) * scale);
        drawIsoShadow(g, bx, gy, 2.5 * scale, 0.3, 0.25 * (1 - prog));
        g.save();
        g.translate(bx, by);
        g.rotate(k + prog * 9);
        g.fillStyle = '#f1f5f9';
        g.fillRect(-4.5, -1.4, 9, 2.8);
        g.restore();
      }
    } else if (style === 'ember_burst') {
      // Pyro / Imp / Colossus: blazing slag ring + rising incandescent cinders
      g.fillStyle = `rgba(251, 146, 60, ${(0.30 * (1 - prog)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(da.x, da.y, rad, rad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#fde047';
      g.lineWidth = 2.4 * (1 - prog);
      g.stroke();
      for (let k = 0; k < 8; k++) {
        const ang = (k * Math.PI) / 4 + prog;
        const dist = spreadEasing * 24 * scale;
        g.fillStyle = k % 2 === 0 ? '#fef08a' : '#f97316';
        g.beginPath();
        g.arc(da.x + Math.cos(ang) * dist, da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y - prog * 24, 2.8 * (1 - prog * 0.45), 0, Math.PI * 2);
        g.fill();
      }
    } else if (style === 'ichor_splatter') {
      // Mite / Weaver / Plaguehulk: corrosive lime-emerald ichor droplets & toxic cloud
      g.fillStyle = `rgba(132, 204, 22, ${(0.28 * (1 - prog)).toFixed(3)})`;
      g.beginPath();
      g.ellipse(da.x, da.y, rad * 1.1, rad * 1.1 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.fill();
      for (let k = 0; k < 7; k++) {
        const ang = (k * Math.PI * 2) / 7;
        const dist = spreadEasing * 23 * scale;
        const gy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y;
        const lift = arcBounceHeight(prog, 9 * scale);
        g.fillStyle = k % 2 === 0 ? '#bef264' : '#4d7c0f';
        g.beginPath();
        g.arc(da.x + Math.cos(ang) * dist, gy - lift, 3.1 * (1 - prog * 0.4), 0, Math.PI * 2);
        g.fill();
      }
    } else if (style === 'crystal_shatter') {
      // Shardling / Cryolancer / Frost: exploding glacial cyan ice-crystal spikes
      g.strokeStyle = '#bae6fd';
      g.lineWidth = 2.2 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y, rad, rad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 7; k++) {
        const ang = (k * Math.PI * 2) / 7;
        const dist = spreadEasing * 27 * scale;
        const cx2 = da.x + Math.cos(ang) * dist;
        const gy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y;
        const cy2 = gy - arcBounceHeight(prog, 13 * scale);
        drawIsoShadow(g, cx2, gy, 2.4 * scale, 0.3, 0.25 * (1 - prog));
        g.fillStyle = k % 2 === 0 ? '#e0f2fe' : '#38bdf8';
        g.beginPath();
        g.moveTo(cx2, cy2 - 5);
        g.lineTo(cx2 + 3, cy2 + 2);
        g.lineTo(cx2 - 3, cy2 + 2);
        g.closePath();
        g.fill();
      }
    } else if (style === 'void_rift') {
      // Wisp / Storm / Arcmage / Flux Harbinger: imploding-then-snapping magenta-violet arcane rings
      g.strokeStyle = '#e879f9';
      g.lineWidth = 2.6 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y - 8, rad * 1.1, rad * 1.1 * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 1.6 * (1 - prog);
      g.beginPath();
      g.arc(da.x, da.y - 8, (1 - prog) * 18 * scale + 2, 0, Math.PI * 2);
      g.stroke();
    } else if (style === 'steel_shrapnel') {
      // Brute / Bastion / Sentinel / Golem: heavy iron armor plates & sparks clattering outward
      g.strokeStyle = '#94a3b8';
      g.lineWidth = 2.4 * (1 - prog);
      g.beginPath();
      g.ellipse(da.x, da.y, rad, rad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3 + prog * 1.1;
        const dist = spreadEasing * 26 * scale;
        const sx = da.x + Math.cos(ang) * dist;
        const gy = da.y + Math.sin(ang) * dist * ISO_ELLIPSE_Y;
        const sy = gy - arcBounceHeight(prog, 11 * scale);
        drawIsoShadow(g, sx, gy, 2.8 * scale, 0.3, 0.28 * (1 - prog));
        box(sx - 3, sy - 2.2, 6, 4.6, k % 2 === 0 ? '#cbd5e1' : '#f59e0b');
      }
    } else {
      // Ash/ember crumble fallback
      g.strokeStyle = da.accent;
      g.lineWidth = Math.max(1, (1 - prog) * (da.boss ? 4 : 2.2));
      g.beginPath();
      g.ellipse(da.x, da.y, rad, rad * ISO_ELLIPSE_Y, 0, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 5; k++) {
        const ang = (k * Math.PI * 2) / 5 + prog * 1.2;
        const dDist = spreadEasing * (da.boss ? 30 : 18);
        const sx = da.x + Math.cos(ang) * dDist;
        const gy = da.y + Math.sin(ang) * dDist * ISO_ELLIPSE_Y;
        const sy = gy - arcBounceHeight(prog, 8 * scale);
        box(sx - 2, sy - 2, 4, 4, k % 2 === 0 ? da.col : da.accent);
      }
    }
    g.restore();
  }

  // 7b. Unified Dynamic Lighting & Global Illumination Bounce Pass (all zones, zero alloc)
  applyIsoDynamicLightingAndGI(
    g,
    cam,
    camY,
    viewW,
    viewH,
    isoPal,
    tNow,
    activeRenderPerf.budget.maxGlowLights,
    perfPreset === 'high'
  );

  // Post-Entity Cistern Reliquary Focal Boss/Oracle Blooms & Chiaroscuro Vignette
  if (S.mode === 'run' && S.cisternRaid) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const drawBloom = (lx: number, ly: number, rad: number, innerCol: string, alpha: number) => {
      if (lx + rad < cam || lx - rad > cam + viewW || ly + rad < camY || ly - rad > camY + viewH) return;
      if (activeRenderPerf.tryUseGlowLight()) {
        drawCachedGlow(g, lx, ly, rad, innerCol, 'rgba(0,0,0,0)', alpha);
      } else {
        g.globalAlpha = alpha * 0.42;
        g.fillStyle = innerCol;
        g.beginPath();
        g.arc(lx, ly, rad * 0.62, 0, Math.PI * 2);
        g.fill();
      }
    };
    if (big && !big.dead) {
      const isP2 = (big.phase || 1) >= 2;
      drawBloom(big.x, big.y - 52, 200, isP2 ? 'rgba(251, 146, 60, 0.34)' : 'rgba(127, 224, 255, 0.28)', 0.34);
    }

    // Subtle museum-grade chiaroscuro framing vignette in Cistern
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    const vg = g.createRadialGradient(
      cam + viewW * 0.5,
      camY + viewH * 0.48,
      Math.min(viewW, viewH) * 0.32,
      cam + viewW * 0.5,
      camY + viewH * 0.5,
      Math.max(viewW, viewH) * 0.72
    );
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(0.7, 'rgba(3, 8, 16, 0.10)');
    vg.addColorStop(1, 'rgba(2, 6, 12, 0.36)');
    g.fillStyle = vg;
    g.fillRect(cam - 24, camY - 24, viewW + 48, viewH + 48);
    g.restore();
  }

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

  if (S.mode === 'run' && S.cisternRaid) {
    drawCisternForegroundAtmosphere(g, S.cisternRaid, tNow, cam, camY, viewW, viewH);
  }

  // Volumetric Crepuscular Rays (god-rays) aligned to active camera viewport
  g.save();
  g.translate(cam, camY);
  drawCrepuscularRays2D(
    g,
    viewW,
    viewH,
    rayleighAtmo,
    tNow,
    S.mode === 'hub' ? 0.85 : S.mode === 'endgame_hub' ? 0.98 : perfPreset === 'low' ? 0.45 : 0.7
  );
  g.restore();

  return { cam, camY, camZoom, big };
}
