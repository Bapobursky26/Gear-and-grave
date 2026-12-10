/**
 * Gear & Grave — The Cistern Reliquary Dedicated Raid Stage Layouts,
 * Adaptive Raid Attenuation, Bespoke Cistern Visuals & 3.2s Wipe Beat UI.
 *
 * Strictly isolated from normal campaign / Astrolabe / Pinnacle rooms:
 * - Zero calls to `startRun` or `sunken_aqueduct` tiles/props.
 * - Zero impact on normal non-raid damage calculation.
 */

import { CISTERN_SYMBOLS, type CisternSymbolId } from './raidAndTriumphs';

export interface CisternPlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  tier?: 'low' | 'mid' | 'high';
  safeFromFlood?: boolean;
  label?: string;
}

export interface CisternSolidDef {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'riser' | 'pillar' | 'wall';
}

export interface CisternSpanDef {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CisternStagePalette {
  bgTop: string;
  bgMid: string;
  bgBot: string;
  stoneDark: string;
  stoneMid: string;
  stoneLight: string;
  bronze: string;
  bronzeBright: string;
  glyphGlow: string;
  fogColor: string;
  fogAlpha: number;
  waterTint: string;
  waterCrest: string;
}

export interface CisternStageLayout {
  stage: 1 | 2 | 3 | 4 | 5 | 6;
  code: string;
  name: string;
  shortName: string;
  subtitle: string;
  kind: 'puzzle' | 'boss' | 'gauntlet' | 'final_boss';
  ww: number;
  wh: number;
  floorY: number;
  hasFloorChasm: boolean;
  chasmMinX?: number;
  chasmMaxX?: number;
  killPlaneY: number;
  spawnX: number;
  spawnY: number;
  pullLineX?: number;
  bossSpawnX?: number;
  bossSpawnY?: number;
  leashMinX: number;
  leashMaxX: number;
  gateX: number;
  gateY: number;
  pedestalX?: number;
  conduitPlateX?: number;
  conduitPlateY?: number;
  brazierSpots?: { x: number; y: number }[];
  statueSpots?: { x: number; y: number }[];
  pillarSpots?: { x: number; y: number }[];
  depositorySpots?: { x: number; y: number }[];
  spanPlats?: CisternSpanDef[];
  huskSpots?: { x: number; y: number }[];
  platforms: CisternPlatformDef[];
  solids: CisternSolidDef[];
  softEnrageSec?: number;
  hardEnrageSec?: number;
  cameraZoom?: number;
  palette: CisternStagePalette;
  wipeFlavor: string;
  coachingTip: string;
}

export const CISTERN_STAGE_LAYOUTS: Record<1 | 2 | 3 | 4 | 5 | 6, CisternStageLayout> = {
  1: {
    stage: 1,
    code: 'I',
    name: 'Stage I — The Drowned Gate',
    shortName: 'The Drowned Gate',
    subtitle: 'Rising Floodwater · Sluice Brazier Sequence',
    kind: 'puzzle',
    ww: 1100,
    wh: 430,
    floorY: 386,
    hasFloorChasm: false,
    killPlaneY: 465,
    spawnX: 95,
    spawnY: 386,
    leashMinX: 36,
    leashMaxX: 1064,
    gateX: 1026,
    gateY: 386,
    brazierSpots: [
      { x: 255, y: 298 },
      { x: 550, y: 224 },
      { x: 845, y: 274 }
    ],
    platforms: [
      // Stepping ledges
      { x: 90, y: 336, w: 120, h: 10, tier: 'low' },
      { x: 375, y: 276, w: 110, h: 10, tier: 'mid' },
      { x: 645, y: 268, w: 110, h: 10, tier: 'mid' },
      // 3 elevated Sluice Brazier platforms at distinct heights (left / mid-high / right)
      { x: 185, y: 298, w: 140, h: 10, tier: 'low', safeFromFlood: true, label: 'LEFT SLUICE' },
      { x: 475, y: 224, w: 150, h: 10, tier: 'high', safeFromFlood: true, label: 'CROWN SLUICE' },
      { x: 775, y: 274, w: 140, h: 10, tier: 'mid', safeFromFlood: true, label: 'RIGHT SLUICE' },
      // High upper relief catwalk
      { x: 280, y: 186, w: 140, h: 10, tier: 'high', safeFromFlood: true },
      { x: 675, y: 190, w: 140, h: 10, tier: 'high', safeFromFlood: true }
    ],
    solids: [
      { x: 0, y: 0, w: 28, h: 430, kind: 'wall' },
      { x: 1072, y: 0, w: 28, h: 430, kind: 'wall' }
    ],
    palette: {
      bgTop: '#040e14',
      bgMid: '#091f2a',
      bgBot: '#0f2f3d',
      stoneDark: '#0b1c24',
      stoneMid: '#132e3b',
      stoneLight: '#21495b',
      bronze: '#8a6936',
      bronzeBright: '#d4a84f',
      glyphGlow: '#38bdf8',
      fogColor: '#0e3645',
      fogAlpha: 0.28,
      waterTint: 'rgba(12, 92, 118, 0.56)',
      waterCrest: '#7dd3fc'
    },
    wipeFlavor: 'The cistern swallows haste without rhythm.',
    coachingTip: 'Watch the pulsing brazier — light them in the exact flashed order before the floodwater reaches your boots.'
  },

  2: {
    stage: 2,
    code: 'II',
    name: 'Stage II — Thalassar, The Gate Warden',
    shortName: 'Thalassar, The Gate Warden',
    subtitle: 'Grand Floodgate Chamber · Symbol Relics & Depositories',
    kind: 'boss',
    ww: 1920,
    wh: 440,
    floorY: 392,
    hasFloorChasm: false,
    killPlaneY: 475,
    spawnX: 110,
    spawnY: 392,
    pullLineX: 340,
    bossSpawnX: 1420,
    bossSpawnY: 392,
    leashMinX: 54,
    leashMaxX: 1866,
    gateX: 1848,
    gateY: 392,
    conduitPlateX: 960,
    conduitPlateY: 392,
    pillarSpots: [
      { x: 360, y: 296 },
      { x: 960, y: 244 },
      { x: 1560, y: 296 }
    ],
    depositorySpots: [
      { x: 540, y: 392 },
      { x: 960, y: 392 },
      { x: 1380, y: 392 }
    ],
    platforms: [
      // Three spacious elevated dais decks + connecting low/mid stepping ledges across the 1920px chamber
      { x: 250, y: 296, w: 220, h: 10, tier: 'mid' },
      { x: 840, y: 244, w: 240, h: 10, tier: 'high' },
      { x: 1450, y: 296, w: 220, h: 10, tier: 'mid' },
      { x: 115, y: 344, w: 120, h: 10, tier: 'low' },
      { x: 540, y: 332, w: 140, h: 10, tier: 'low' },
      { x: 675, y: 282, w: 130, h: 10, tier: 'mid' },
      { x: 1115, y: 282, w: 130, h: 10, tier: 'mid' },
      { x: 1240, y: 332, w: 140, h: 10, tier: 'low' },
      { x: 1685, y: 344, w: 120, h: 10, tier: 'low' }
    ],
    solids: [
      { x: 0, y: 0, w: 28, h: 440, kind: 'wall' },
      { x: 1892, y: 0, w: 28, h: 440, kind: 'wall' }
    ],
    softEnrageSec: 220,
    hardEnrageSec: 320,
    cameraZoom: 0.9,
    palette: {
      bgTop: '#050c12',
      bgMid: '#0b202b',
      bgBot: '#102b38',
      stoneDark: '#0c1b23',
      stoneMid: '#152d39',
      stoneLight: '#244859',
      bronze: '#8f6b32',
      bronzeBright: '#e0b354',
      glyphGlow: '#38bdf8',
      fogColor: '#0c2d3c',
      fogAlpha: 0.24,
      waterTint: 'rgba(10, 74, 98, 0.5)',
      waterCrest: '#67e8f9'
    },
    wipeFlavor: 'Iron yields only to unbroken order.',
    coachingTip: 'Slay symbol-bearing Echoes in any order, grab their dropped Symbol Relics [E] within 10s, and dunk them [E] into Depositories in the exact revealed sequence!'
  },

  3: {
    stage: 3,
    code: 'III',
    name: 'Stage III — The Whispering Gallery',
    shortName: 'The Whispering Gallery',
    subtitle: 'Memory Corridor · Recall Stage II’s Echo Order',
    kind: 'puzzle',
    ww: 1400,
    wh: 320,
    floorY: 278,
    hasFloorChasm: false,
    killPlaneY: 360,
    spawnX: 90,
    spawnY: 278,
    leashMinX: 40,
    leashMaxX: 1360,
    gateX: 1326,
    gateY: 278,
    statueSpots: [
      { x: 300, y: 278 },
      { x: 565, y: 278 },
      { x: 830, y: 278 },
      { x: 1095, y: 278 }
    ],
    platforms: [
      { x: 410, y: 222, w: 96, h: 10, tier: 'low' },
      { x: 678, y: 222, w: 96, h: 10, tier: 'low' },
      { x: 945, y: 222, w: 96, h: 10, tier: 'low' }
    ],
    solids: [
      { x: 0, y: 0, w: 28, h: 320, kind: 'wall' },
      { x: 1372, y: 0, w: 28, h: 320, kind: 'wall' }
    ],
    palette: {
      bgTop: '#03090e',
      bgMid: '#07141c',
      bgBot: '#0c202b',
      stoneDark: '#09151c',
      stoneMid: '#102430',
      stoneLight: '#1c3b4c',
      bronze: '#7c6238',
      bronzeBright: '#cca455',
      glyphGlow: '#a78bfa',
      fogColor: '#05151e',
      fogAlpha: 0.44,
      waterTint: 'rgba(15, 36, 56, 0.48)',
      waterCrest: '#a78bfa'
    },
    wipeFlavor: 'Three false whispers wake the glass dead.',
    coachingTip: 'Approach each statue to hear its whispered symbol, then activate the 3 matching Stage II’s Echo sequence — skip the decoy!'
  },

  4: {
    stage: 4,
    code: 'IV',
    name: 'Stage IV — Vespera & Nyx, The Twin Refractions',
    shortName: 'Vespera & Nyx',
    subtitle: 'Mirror Basin · Still Water Hold vs Riptide Instability',
    kind: 'boss',
    ww: 1300,
    wh: 370,
    floorY: 326,
    hasFloorChasm: false,
    killPlaneY: 415,
    spawnX: 110,
    spawnY: 326,
    pullLineX: 335,
    bossSpawnX: 935,
    bossSpawnY: 326,
    leashMinX: 54,
    leashMaxX: 1246,
    gateX: 1228,
    gateY: 326,
    platforms: [
      { x: 145, y: 264, w: 140, h: 10, tier: 'mid' },
      { x: 580, y: 248, w: 140, h: 10, tier: 'mid' },
      { x: 1015, y: 264, w: 140, h: 10, tier: 'mid' }
    ],
    solids: [
      { x: 0, y: 0, w: 28, h: 370, kind: 'wall' },
      { x: 1272, y: 0, w: 28, h: 370, kind: 'wall' }
    ],
    softEnrageSec: 210,
    hardEnrageSec: 300,
    cameraZoom: 0.92,
    palette: {
      bgTop: '#060a14',
      bgMid: '#0c1b29',
      bgBot: '#132a3c',
      stoneDark: '#0b1824',
      stoneMid: '#142a3d',
      stoneLight: '#274d68',
      bronze: '#856b44',
      bronzeBright: '#deb668',
      glyphGlow: '#c084fc',
      fogColor: '#131d33',
      fogAlpha: 0.3,
      waterTint: 'rgba(26, 56, 86, 0.5)',
      waterCrest: '#e879f9'
    },
    wipeFlavor: 'Unstilled water breaks the mirror inward.',
    coachingTip: 'One ally holds the glowing Still Water ring to keep the Mirror Shield down while the other burns the exposed twin. Minions cannot hold Still Water!'
  },

  5: {
    stage: 5,
    code: 'V',
    name: 'Stage V — The Collapsing Span',
    shortName: 'The Collapsing Span',
    subtitle: 'Broken Aqueduct · Crumbling Spans & Mirror Husks',
    kind: 'gauntlet',
    ww: 1800,
    wh: 390,
    floorY: 356,
    hasFloorChasm: true,
    chasmMinX: 155,
    chasmMaxX: 1645,
    killPlaneY: 344,
    spawnX: 74,
    spawnY: 308,
    leashMinX: 36,
    leashMaxX: 1764,
    gateX: 1730,
    gateY: 302,
    spanPlats: [
      { x: 176, y: 304, w: 120, h: 12 },
      { x: 332, y: 284, w: 118, h: 12 },
      { x: 486, y: 302, w: 122, h: 12 },
      { x: 644, y: 274, w: 118, h: 12 },
      { x: 798, y: 294, w: 124, h: 12 },
      { x: 958, y: 266, w: 118, h: 12 },
      { x: 1112, y: 288, w: 122, h: 12 },
      { x: 1270, y: 264, w: 118, h: 12 },
      { x: 1424, y: 286, w: 120, h: 12 },
      { x: 1560, y: 300, w: 80, h: 12 }
    ],
    huskSpots: [
      { x: 390, y: 282 },
      { x: 702, y: 272 },
      { x: 1016, y: 264 },
      { x: 1328, y: 262 },
      { x: 1482, y: 284 }
    ],
    platforms: [
      // Safe entry abutment & far Sanctum landing (spanPlats merged dynamically)
      { x: 0, y: 308, w: 156, h: 12, tier: 'low', safeFromFlood: true },
      { x: 1646, y: 302, w: 154, h: 12, tier: 'low', safeFromFlood: true }
    ],
    solids: [
      { x: 0, y: 0, w: 24, h: 390, kind: 'wall' },
      { x: 1776, y: 0, w: 24, h: 390, kind: 'wall' }
    ],
    palette: {
      bgTop: '#02060a',
      bgMid: '#051018',
      bgBot: '#02070c',
      stoneDark: '#0a161e',
      stoneMid: '#142936',
      stoneLight: '#244557',
      bronze: '#7d6134',
      bronzeBright: '#cfa652',
      glyphGlow: '#38bdf8',
      fogColor: '#02080e',
      fogAlpha: 0.52,
      waterTint: 'rgba(2, 6, 12, 0.92)',
      waterCrest: '#38bdf8'
    },
    wipeFlavor: 'Stone remembers every step that lingered too long.',
    coachingTip: 'Keep moving — bridge stones crumble ~2.5s after you step on them. Look away from Mirror Husks so they do not lunge!'
  },

  6: {
    stage: 6,
    code: 'VI',
    name: 'Stage VI — The Heart of the Cistern',
    shortName: 'The Heart of the Cistern',
    subtitle: '3-Phase Apex Sanctuary · Pillars · Flood · 3 Cores · Relic Seal',
    kind: 'final_boss',
    ww: 1500,
    wh: 430,
    floorY: 384,
    hasFloorChasm: false,
    killPlaneY: 465,
    spawnX: 118,
    spawnY: 384,
    pullLineX: 350,
    bossSpawnX: 1060,
    bossSpawnY: 384,
    leashMinX: 64,
    leashMaxX: 1436,
    gateX: 1420,
    gateY: 384,
    pedestalX: 750,
    pillarSpots: [
      { x: 250, y: 302 },
      { x: 750, y: 244 },
      { x: 1250, y: 302 }
    ],
    platforms: [
      // Safe raised sanctuary terraces (all safely above P2 surge floodwater!)
      { x: 165, y: 302, w: 170, h: 10, tier: 'mid', safeFromFlood: true },
      { x: 430, y: 274, w: 140, h: 10, tier: 'mid', safeFromFlood: true },
      { x: 660, y: 244, w: 180, h: 10, tier: 'high', safeFromFlood: true },
      { x: 930, y: 274, w: 140, h: 10, tier: 'mid', safeFromFlood: true },
      { x: 1165, y: 302, w: 170, h: 10, tier: 'mid', safeFromFlood: true }
    ],
    solids: [
      { x: 0, y: 0, w: 28, h: 430, kind: 'wall' },
      { x: 1472, y: 0, w: 28, h: 430, kind: 'wall' }
    ],
    softEnrageSec: 210,
    hardEnrageSec: 300,
    cameraZoom: 0.88,
    palette: {
      bgTop: '#040912',
      bgMid: '#0a1c28',
      bgBot: '#102a38',
      stoneDark: '#0a1721',
      stoneMid: '#132b3a',
      stoneLight: '#234a61',
      bronze: '#967034',
      bronzeBright: '#f0c45c',
      glyphGlow: '#fbbf24',
      fogColor: '#0b2533',
      fogAlpha: 0.26,
      waterTint: 'rgba(12, 84, 114, 0.54)',
      waterCrest: '#fbbf24'
    },
    wipeFlavor: 'The Heart endures until every shard is silenced together.',
    coachingTip: 'P1: Break Echo Pillars in order. P2: Hold Still Water from raised stones. P3: Kill all 3 Cores within 8s and carry the Relic to the central Sealing Pedestal!'
  }
};

export function getCisternStageLayout(stage: number): CisternStageLayout {
  const k = Math.max(1, Math.min(6, Math.round(stage))) as 1 | 2 | 3 | 4 | 5 | 6;
  return CISTERN_STAGE_LAYOUTS[k];
}

/**
 * Guaranteed navmesh snapper for Core Relic drops & respawn points.
 * Ensures the Core Relic NEVER spawns in void, underwater, inside walls, or out-of-bounds.
 */
export function snapToCisternWalkableFloor(
  stageNum: number,
  rawX: number,
  rawY: number,
  floodWaterY?: number
): { x: number; y: number } {
  const layout = getCisternStageLayout(stageNum);
  const clampedX = Math.max(layout.leashMinX + 24, Math.min(layout.leashMaxX - 24, Number.isFinite(rawX) ? rawX : layout.ww * 0.5));

  // Build candidate walkable surfaces (all safe platforms + main floor if not submerged/chasm)
  const candidates: { x: number; y: number; dist: number }[] = [];
  const waterLimit = typeof floodWaterY === 'number' ? floodWaterY - 14 : Infinity;

  if (!layout.hasFloorChasm && layout.floorY < waterLimit) {
    candidates.push({
      x: clampedX,
      y: layout.floorY,
      dist: Math.abs(rawY - layout.floorY)
    });
  }

  for (const p of layout.platforms) {
    if (p.y >= waterLimit) continue;
    const px = Math.max(p.x + 18, Math.min(p.x + p.w - 18, clampedX));
    const d = Math.hypot(px - clampedX, p.y - rawY);
    candidates.push({ x: px, y: p.y, dist: d });
  }

  if (candidates.length === 0) {
    // Fallback to sealing pedestal or safe stage center platform
    const fallbackPlat = layout.platforms[Math.floor(layout.platforms.length / 2)];
    if (fallbackPlat) {
      return { x: Math.round(fallbackPlat.x + fallbackPlat.w * 0.5), y: fallbackPlat.y };
    }
    return { x: Math.round(layout.pedestalX || layout.ww * 0.5), y: layout.floorY };
  }

  candidates.sort((a, b) => a.dist - b.dist);
  return { x: Math.round(candidates[0].x), y: Math.round(candidates[0].y) };
}

/* ============================================================================
   ADAPTIVE RAID-ONLY DAMAGE ATTENUATION ENGINE
   ============================================================================ */

export const RAID_BOSS_TARGET_DPS: Record<string, number> = {
  reliquary_warden: 180_000,
  reliquary_twins: 220_000,
  reliquary_heart: 300_000
};

export const RAID_BOSS_HP_MULTS: Record<string, { hpMult: number; dmgMult: number }> = {
  reliquary_warden: { hpMult: 3.8, dmgMult: 1.55 },
  reliquary_twins: { hpMult: 4.4, dmgMult: 1.65 },
  reliquary_heart: { hpMult: 5.8, dmgMult: 1.75 }
};

export interface RaidAttenuationResult {
  finalDmg: number;
  scale: number;
  recentDps: number;
  targetDps: number;
  clampedBySafetyValve: boolean;
}

interface DamageSample {
  t: number;
  rawDmg: number;
}

/**
 * Local per-client Adaptive Raid Attenuation tracker.
 * - Rolling 2.5s damage window so endgame outlier builds stay rewarded (never inverted!)
 *   while bosses survive long enough for every mechanic & phase transition to shine.
 * - Per-hit & per-frame safety valve prevents 1-shot burst skips.
 * - NEVER called outside The Cistern Reliquary raid.
 */
export class RaidAttenuationTracker {
  private readonly windowSec = 2.5;
  private samples: DamageSample[] = [];
  private lastScale = 1.0;
  private lastRecentDps = 0;
  private lastTargetDps = 180_000;
  private frameStamp = -1;
  private frameBossDmg = new Map<string, number>();

  public reset(): void {
    this.samples = [];
    this.lastScale = 1.0;
    this.lastRecentDps = 0;
    this.frameStamp = -1;
    this.frameBossDmg.clear();
  }

  public getLastDebug(): { scale: number; recentDps: number; targetDps: number } {
    return {
      scale: this.lastScale,
      recentDps: this.lastRecentDps,
      targetDps: this.lastTargetDps
    };
  }

  public apply(opts: {
    nowSec: number;
    rawDmg: number;
    bossId: string;
    bossEntityId: string;
    bossMaxHp: number;
    partySize: number;
    isMinion?: boolean;
    isFinisherWindow?: boolean;
    isBossTarget?: boolean;
  }): RaidAttenuationResult {
    const {
      nowSec,
      rawDmg,
      bossId,
      bossEntityId,
      bossMaxHp,
      partySize,
      isMinion = false,
      isFinisherWindow = false,
      isBossTarget = true
    } = opts;

    if (!Number.isFinite(rawDmg) || rawDmg <= 0) {
      return { finalDmg: 0, scale: this.lastScale, recentDps: this.lastRecentDps, targetDps: this.lastTargetDps, clampedBySafetyValve: false };
    }

    // Prune rolling 2.5s window
    const cutoff = nowSec - this.windowSec;
    while (this.samples.length > 0 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }

    // Include incoming raw hit in rolling DPS calculation so sudden 1-hit spikes don't slip through unattenuated
    this.samples.push({ t: nowSec, rawDmg });
    let sum = 0;
    for (let i = 0; i < this.samples.length; i++) sum += this.samples[i].rawDmg;
    const recentDps = sum / this.windowSec;

    const soloTarget = RAID_BOSS_TARGET_DPS[bossId] || 220_000;
    const effParty = Math.max(1, Math.min(4, Math.round(partySize || 1)));
    const targetDps = soloTarget * (1 + (effParty - 1) * 0.72);

    const floor = isMinion ? 0.28 : 0.18;
    let scale = 1.0;
    if (recentDps > targetDps) {
      const over = recentDps / targetDps;
      scale = Math.max(floor, 1 / Math.pow(over, 0.65));
    }

    let finalDmg = rawDmg * scale;
    let clampedBySafetyValve = false;

    // Per-hit & single-frame multi-hit safety valve on raid bosses
    if (isBossTarget && bossMaxHp > 0) {
      const isHeart = bossId === 'reliquary_heart';
      const maxHitPct = isFinisherWindow ? 0.06 : isHeart ? 0.035 : 0.045;
      const cap = Math.max(1, bossMaxHp * maxHitPct);

      // Quantize frame bucket (~16ms) so 15 simultaneous projectiles on 1 frame share the safety valve
      const bucket = Math.floor(nowSec * 60);
      if (bucket !== this.frameStamp) {
        this.frameStamp = bucket;
        this.frameBossDmg.clear();
      }
      const alreadyThisFrame = this.frameBossDmg.get(bossEntityId) || 0;
      const room = Math.max(0, cap - alreadyThisFrame);
      if (finalDmg > room) {
        finalDmg = room;
        clampedBySafetyValve = true;
      }
      this.frameBossDmg.set(bossEntityId, alreadyThisFrame + finalDmg);
    }

    this.lastScale = scale;
    this.lastRecentDps = recentDps;
    this.lastTargetDps = targetDps;

    return {
      finalDmg: Math.max(0, finalDmg),
      scale,
      recentDps,
      targetDps,
      clampedBySafetyValve
    };
  }
}

/* ============================================================================
   3.2-SECOND ENCOUNTER WIPE BEAT & POST-RAID RECAP STATE TYPES
   ============================================================================ */

export interface CisternWipeStatRow {
  label: string;
  value: string;
  accent?: string;
}

export interface CisternWipeBeatState {
  stage: number;
  stageName: string;
  reason: string;
  wipesThisRun: number;
  t: number; // elapsed 0 -> 3.2s
  duration: number; // 3.2s
  skipUnlockedAt: number; // 1.2s
  flavor: string;
  coachingTip: string;
  isDisconnectHalt?: boolean;
  stats: CisternWipeStatRow[];
  reloadExecuted: boolean;
}

export interface CisternRecapState {
  elapsedSec: number;
  wipes: number;
  trueDeaths: number;
  flawless: boolean;
  practice: boolean;
  t: number;
  duration: number;
  skipUnlockedAt: number;
  newTriumphNames: string[];
  lootSummary: string[];
  onDismiss: () => void;
}

/* ============================================================================
   COLORBLIND-SAFE SHAPE + COLOR CISTERN SYMBOL RENDERER
   ============================================================================ */

export function drawCisternSymbolGlyph(
  g: CanvasRenderingContext2D,
  symId: CisternSymbolId,
  cx: number,
  cy: number,
  size: number,
  pulse = 0,
  dim = false
): void {
  const sym = CISTERN_SYMBOLS[symId] || CISTERN_SYMBOLS.crescent;
  const r = size * 0.5;
  g.save();
  g.translate(Math.round(cx), Math.round(cy));
  if (dim) g.globalAlpha = 0.42;

  // Soft radial halo behind active glyph
  if (pulse > 0.05 && !dim) {
    g.fillStyle = sym.glow + '38';
    g.beginPath();
    g.arc(0, 0, r * (1.28 + pulse * 0.25), 0, Math.PI * 2);
    g.fill();
  }

  g.lineWidth = Math.max(1.5, size * 0.12);
  g.strokeStyle = '#07131a';
  g.fillStyle = sym.color;

  if (symId === 'crescent') {
    // Distinct Crescent Moon Arc
    g.beginPath();
    g.arc(0, 0, r * 0.86, 0.35 * Math.PI, 1.65 * Math.PI, false);
    g.arc(r * 0.34, 0, r * 0.66, 1.52 * Math.PI, 0.48 * Math.PI, true);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (symId === 'chalice') {
    // Distinct Goblet / Chalice Silhouette
    g.beginPath();
    g.moveTo(-r * 0.72, -r * 0.76);
    g.lineTo(r * 0.72, -r * 0.76);
    g.lineTo(r * 0.48, -r * 0.02);
    g.lineTo(r * 0.14, r * 0.18);
    g.lineTo(r * 0.14, r * 0.62);
    g.lineTo(r * 0.56, r * 0.62);
    g.lineTo(r * 0.56, r * 0.82);
    g.lineTo(-r * 0.56, r * 0.82);
    g.lineTo(-r * 0.56, r * 0.62);
    g.lineTo(-r * 0.14, r * 0.62);
    g.lineTo(-r * 0.14, r * 0.18);
    g.lineTo(-r * 0.48, -r * 0.02);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (symId === 'eye') {
    // Distinct Almond Diamond + Vertical Pupil
    g.beginPath();
    g.moveTo(-r * 0.92, 0);
    g.quadraticCurveTo(0, -r * 0.82, r * 0.92, 0);
    g.quadraticCurveTo(0, r * 0.82, -r * 0.92, 0);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#07131a';
    g.beginPath();
    g.ellipse(0, 0, r * 0.22, r * 0.44, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.fillRect(-1, -Math.round(r * 0.22), 2, 2);
  } else if (symId === 'bell') {
    // Distinct Bell Dome + Flared Rim + Clapper
    g.beginPath();
    g.moveTo(0, -r * 0.82);
    g.quadraticCurveTo(r * 0.58, -r * 0.68, r * 0.62, r * 0.24);
    g.lineTo(r * 0.86, r * 0.52);
    g.lineTo(-r * 0.86, r * 0.52);
    g.lineTo(-r * 0.62, r * 0.24);
    g.quadraticCurveTo(-r * 0.58, -r * 0.68, 0, -r * 0.82);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.arc(0, r * 0.7, r * 0.2, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  } else {
    // Distinct 3-Point Royal Crown
    g.beginPath();
    g.moveTo(-r * 0.8, r * 0.62);
    g.lineTo(-r * 0.88, -r * 0.44);
    g.lineTo(-r * 0.34, r * 0.04);
    g.lineTo(0, -r * 0.78);
    g.lineTo(r * 0.34, r * 0.04);
    g.lineTo(r * 0.88, -r * 0.44);
    g.lineTo(r * 0.8, r * 0.62);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
}

/* ============================================================================
   BESPOKE CISTERN RELIQUARY ARCHITECTURE & VISUALS RENDERER
   (Zero recycled campaign aqueduct tiles, zero campaign rain!)
   ============================================================================ */

export function drawCisternStageBackdrop(
  g: CanvasRenderingContext2D,
  layout: CisternStageLayout,
  cam: number,
  camY: number,
  W: number,
  H: number,
  t: number
): void {
  const pal = layout.palette;

  // Deep Cistern Vault Sky/Cavern Gradient
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, pal.bgTop);
  grad.addColorStop(0.58, pal.bgMid);
  grad.addColorStop(1, pal.bgBot);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // Far parallax cathedral cistern arches & aqueduct masonry ribs
  const archSpan = 136;
  const parallaxX = Math.floor(cam * 0.24);
  const startIdx = Math.floor(parallaxX / archSpan) - 1;
  const endIdx = startIdx + Math.ceil(W / archSpan) + 3;

  for (let i = startIdx; i <= endIdx; i++) {
    const ax = i * archSpan - parallaxX;
    // Deep recessed stone pillar
    g.fillStyle = pal.stoneDark;
    g.fillRect(Math.round(ax), 0, 22, H);
    g.fillStyle = pal.stoneMid;
    g.fillRect(Math.round(ax + 3), 0, 14, H);
    // Bronze ring trim on far pillar
    g.fillStyle = pal.bronze + '88';
    g.fillRect(Math.round(ax + 1), 46 - Math.round(camY * 0.15), 20, 3);
    g.fillRect(Math.round(ax + 1), 134 - Math.round(camY * 0.15), 20, 3);

    // Overhead gothic cistern arch rib
    g.strokeStyle = pal.stoneLight + '66';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(ax + archSpan * 0.5 + 11, 84 - camY * 0.18, archSpan * 0.48, Math.PI, 0, false);
    g.stroke();

    // Faint glowing carved wall rune medallion inside every second bay
    if (((i % 2) + 2) % 2 === 0) {
      const rx = ax + archSpan * 0.5 + 11;
      const ry = 88 - camY * 0.18;
      const pulse = 0.28 + 0.16 * Math.sin(t * 1.8 + i * 1.3);
      g.strokeStyle = pal.glyphGlow;
      g.globalAlpha = pulse;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(rx, ry, 14, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(rx, ry - 9);
      g.lineTo(rx + 8, ry);
      g.lineTo(rx, ry + 9);
      g.lineTo(rx - 8, ry);
      g.closePath();
      g.stroke();
      g.globalAlpha = 1;
    }
  }

  // Stage-specific far background signature silhouette
  if (layout.stage === 6) {
    // Colossal crystalline Reliquary Heart spire pulsing behind the sanctuary
    const hx = W * 0.5 - (cam - layout.ww * 0.35) * 0.14;
    const hy = H * 0.42;
    const glowR = 64 + Math.sin(t * 2.4) * 8;
    const rg = g.createRadialGradient(hx, hy, 6, hx, hy, glowR);
    rg.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
    rg.addColorStop(0.5, 'rgba(56, 189, 248, 0.12)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(hx, hy, glowR, 0, Math.PI * 2);
    g.fill();
  } else if (layout.stage === 3) {
    // Low heavy gallery vault beams & dim spotlight shafts
    g.fillStyle = 'rgba(2, 8, 14, 0.55)';
    g.fillRect(0, 0, W, 28);
  } else if (layout.stage === 5) {
    // Deep void depth below crumbling span
    const voidG = g.createLinearGradient(0, H * 0.52, 0, H);
    voidG.addColorStop(0, 'rgba(0,0,0,0)');
    voidG.addColorStop(1, 'rgba(0,0,0,0.92)');
    g.fillStyle = voidG;
    g.fillRect(0, Math.floor(H * 0.52), W, Math.ceil(H * 0.48));
  }

  // Subtle slow-drifting cistern moisture / glyph motes (NO rain!)
  g.fillStyle = pal.glyphGlow;
  for (let m = 0; m < 18; m++) {
    const mx = (((m * 89 + t * (4 + (m % 3) * 2) - cam * 0.35) % (W + 20)) + W + 20) % (W + 20) - 10;
    const my = (((m * 57 - t * (5 + (m % 4)) + Math.sin(t + m) * 8) % H) + H) % H;
    g.globalAlpha = 0.18 + (m % 3) * 0.08;
    g.fillRect(Math.round(mx), Math.round(my), 2, 2);
  }
  g.globalAlpha = 1;

  // Atmospheric cistern fog band
  const fogG = g.createLinearGradient(0, H * 0.45, 0, H);
  fogG.addColorStop(0, 'rgba(0,0,0,0)');
  fogG.addColorStop(1, pal.fogColor);
  g.globalAlpha = pal.fogAlpha;
  g.fillStyle = fogG;
  g.fillRect(0, Math.floor(H * 0.45), W, Math.ceil(H * 0.55));
  g.globalAlpha = 1;
}

/** Draw world-space Cistern masonry floors, walls, platforms & bespoke stage architecture */
export function drawCisternStageArchitecture(
  g: CanvasRenderingContext2D,
  layout: CisternStageLayout,
  plats: any[],
  solids: any[],
  cr: any,
  t: number
): void {
  const pal = layout.palette;
  const ww = layout.ww;
  const wh = layout.wh;
  const fy = layout.floorY;

  // Overhead carved stone cornice & bronze ceiling trim
  g.fillStyle = pal.stoneDark;
  g.fillRect(0, 0, ww, 12);
  g.fillStyle = pal.bronze;
  g.fillRect(0, 11, ww, 2);

  // Stage-specific world-space architectural props BEHIND entities
  if (layout.stage === 1) {
    // Giant Iron Sluice Gates framing left & right of The Drowned Gate
    const gates = [48, ww - 108];
    for (const gx of gates) {
      g.fillStyle = '#07141b';
      g.fillRect(gx, 40, 60, fy - 40);
      g.strokeStyle = pal.bronze;
      g.lineWidth = 3;
      g.strokeRect(gx + 1, 41, 58, fy - 42);
      for (let gy = 62; gy < fy - 10; gy += 24) {
        g.fillStyle = pal.stoneLight;
        g.fillRect(gx + 6, gy, 48, 5);
        g.fillStyle = pal.bronzeBright + '66';
        g.fillRect(gx + 10, gy + 1, 4, 3);
        g.fillRect(gx + 46, gy + 1, 4, 3);
      }
      // Dripping water ribbons from sluice slats
      g.fillStyle = 'rgba(125, 211, 252, 0.25)';
      for (let d = 0; d < 4; d++) {
        const dx = gx + 12 + d * 12;
        const dy = 70 + ((t * 55 + d * 43) % Math.max(40, fy - 90));
        g.fillRect(dx, Math.round(dy), 2, 16);
      }
    }
  } else if (layout.stage === 2) {
    // Massive Iron Floodgate Doors behind Thalassar's arena
    const doorX = ww * 0.5 - 120;
    g.fillStyle = '#08151d';
    g.fillRect(doorX, 64, 240, fy - 64);
    g.strokeStyle = pal.bronze;
    g.lineWidth = 4;
    g.strokeRect(doorX, 64, 240, fy - 64);
    g.beginPath();
    g.moveTo(ww * 0.5, 64);
    g.lineTo(ww * 0.5, fy);
    g.stroke();
    // Giant iron floodgate wheel
    g.strokeStyle = pal.bronzeBright + '88';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(ww * 0.5, 168, 36, 0, Math.PI * 2);
    g.stroke();
    for (let s = 0; s < 6; s++) {
      const a = (s * Math.PI) / 3 + t * 0.12;
      g.beginPath();
      g.moveTo(ww * 0.5, 168);
      g.lineTo(ww * 0.5 + Math.cos(a) * 36, 168 + Math.sin(a) * 36);
      g.stroke();
    }
  } else if (layout.stage === 3) {
    // Low gallery ceiling & carved recessed alcove arches behind the 4 statues
    g.fillStyle = '#040d13';
    g.fillRect(0, 0, ww, 32);
    g.fillStyle = pal.bronze;
    g.fillRect(0, 32, ww, 2);
    for (const sp of layout.statueSpots || []) {
      // Soft spotlight cone from ceiling over each statue
      const cone = g.createLinearGradient(sp.x, 34, sp.x, fy);
      cone.addColorStop(0, 'rgba(167, 139, 250, 0.16)');
      cone.addColorStop(1, 'rgba(56, 189, 248, 0.02)');
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(sp.x - 16, 34);
      g.lineTo(sp.x + 16, 34);
      g.lineTo(sp.x + 56, fy);
      g.lineTo(sp.x - 56, fy);
      g.closePath();
      g.fill();
    }
  } else if (layout.stage === 4) {
    // Giant cracked silver mirror monoliths framing the Twin Refractions basin
    const mirrors = [240, ww * 0.5, ww - 240];
    for (const mx of mirrors) {
      g.fillStyle = 'rgba(148, 197, 232, 0.08)';
      g.fillRect(mx - 34, 72, 68, fy - 72);
      g.strokeStyle = 'rgba(192, 132, 252, 0.35)';
      g.lineWidth = 2;
      g.strokeRect(mx - 34, 72, 68, fy - 72);
      // Diagonal mirror reflection glint
      g.strokeStyle = 'rgba(255,255,255,0.12)';
      g.beginPath();
      g.moveTo(mx - 24, 110);
      g.lineTo(mx + 22, 84);
      g.moveTo(mx - 20, 180);
      g.lineTo(mx + 26, 152);
      g.stroke();
    }
  } else if (layout.stage === 6) {
    // Crystalline Heart Sanctuary Pillars & Golden Arch Rings
    const cx = ww * 0.5;
    g.strokeStyle = 'rgba(240, 196, 92, 0.28)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(cx, fy - 120, 155, Math.PI, 0, false);
    g.stroke();
    g.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx, fy - 120, 195, Math.PI, 0, false);
    g.stroke();
  }

  // Solid boundary walls
  for (const s of solids) {
    g.fillStyle = pal.stoneDark;
    g.fillRect(Math.round(s.x), Math.round(s.y), Math.round(s.w), Math.round(s.h));
    g.fillStyle = pal.stoneMid;
    g.fillRect(Math.round(s.x + 3), Math.round(s.y), Math.max(2, Math.round(s.w - 6)), Math.round(s.h));
    g.fillStyle = pal.bronze;
    const edgeX = s.x === 0 ? s.x + s.w - 3 : s.x;
    g.fillRect(Math.round(edgeX), Math.round(s.y), 3, Math.round(s.h));
  }

  // Main Ground Floor (Bespoke wet Cistern stone masonry OR pure black Void Chasm on Stage 5!)
  if (layout.hasFloorChasm) {
    // Left & right aqueduct abutments flanking the black void chasm
    const leftW = layout.chasmMinX || 155;
    const rightX = layout.chasmMaxX || ww - 155;
    drawCisternMasonryBlock(g, 0, 308, leftW, wh - 308 + 60, pal);
    drawCisternMasonryBlock(g, rightX, 302, ww - rightX, wh - 302 + 60, pal);

    // Abyssal black void pit between abutments
    g.fillStyle = '#010306';
    g.fillRect(leftW, 332, rightX - leftW, wh - 332 + 60);
    // Faint drifting void mist along bottom edge
    const vg = g.createLinearGradient(0, 326, 0, 385);
    vg.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.96)');
    g.fillStyle = vg;
    g.fillRect(leftW, 326, rightX - leftW, 60);
  } else {
    drawCisternMasonryBlock(g, 0, fy, ww, wh - fy + 64, pal);
    // Wet mirror-sheen highlight strip along floor top (stronger in Stage 4 Mirror Basin!)
    const sheenAlpha = layout.stage === 4 ? 0.36 : 0.18;
    g.fillStyle = layout.stage === 4 ? `rgba(192, 132, 252, ${sheenAlpha})` : `rgba(125, 211, 252, ${sheenAlpha})`;
    g.fillRect(28, fy, ww - 56, 3);
    if (layout.stage === 4) {
      // Shimmering mirror-floor reflection streaks
      g.fillStyle = 'rgba(224, 242, 254, 0.14)';
      for (let mx = 48; mx < ww - 60; mx += 72) {
        const wOff = Math.sin(t * 2 + mx * 0.03) * 8;
        g.fillRect(Math.round(mx + wOff), fy + 6, 34, 2);
      }
    }
  }

  // Bespoke Bronze-Trimmed Cistern Platforms & Supports
  for (const p of plats) {
    const px = Math.round(p.x);
    const py = Math.round(p.y);
    const pw = Math.round(p.w);
    const ph = Math.max(8, Math.round(p.h || 10));

    // Check if this platform is a Stage 5 crumbling bridge span
    const spanInfo =
      layout.stage === 5 && Array.isArray(cr?.spanPlats)
        ? cr.spanPlats.find((sp: any) => Math.abs(sp.x - p.x) < 2 && Math.abs(sp.y - p.y) < 2)
        : null;

    if (!layout.hasFloorChasm && py < fy - 6) {
      // Carved stone support pillars reaching cleanly to floor
      const supH = fy - (py + ph);
      if (supH > 4) {
        const pillars = pw >= 130 ? [px + 14, px + pw - 20] : [px + Math.round(pw * 0.5) - 3];
        for (const sx of pillars) {
          g.fillStyle = pal.stoneDark;
          g.fillRect(sx, py + ph, 6, supH);
          g.fillStyle = pal.stoneMid;
          g.fillRect(sx + 1, py + ph, 3, supH);
          g.fillStyle = pal.bronze + '77';
          g.fillRect(sx - 1, py + ph, 8, 3);
        }
      }
    }

    // Platform stone slab + cracked bronze framing
    const shakeX = spanInfo && spanInfo.state === 'cracking' ? Math.round(Math.sin(t * 42) * 2) : 0;
    g.fillStyle = spanInfo && spanInfo.state === 'cracking' ? '#451a1f' : pal.stoneMid;
    g.fillRect(px + shakeX, py, pw, ph);
    g.fillStyle = spanInfo && spanInfo.state === 'cracking' ? '#f87171' : pal.stoneLight;
    g.fillRect(px + shakeX, py, pw, 3);
    g.strokeStyle = spanInfo && spanInfo.state === 'cracking' ? '#fca5a5' : pal.bronze;
    g.lineWidth = 1;
    g.strokeRect(px + shakeX + 0.5, py + 0.5, pw - 1, ph - 1);

    // Carved rune accent dots along slab
    g.fillStyle = spanInfo && spanInfo.state === 'cracking' ? '#fef08a' : pal.glyphGlow + 'aa';
    for (let rx = px + 14; rx < px + pw - 12; rx += 26) {
      g.fillRect(rx + shakeX, py + 4, 4, 2);
    }
  }
}

function drawCisternMasonryBlock(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: CisternStagePalette
): void {
  g.fillStyle = pal.stoneDark;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));

  // Cut stone course masonry lines
  const rowH = 14;
  const colW = 36;
  g.fillStyle = pal.stoneMid;
  for (let ry = 0; ry < Math.min(h, 84); ry += rowH) {
    const offset = ((ry / rowH) % 2) * (colW / 2);
    for (let rx = -colW; rx < w + colW; rx += colW) {
      const bx = Math.max(x, x + rx + offset);
      const bw = Math.min(x + w, x + rx + offset + colW - 2) - bx;
      if (bw > 2) {
        g.fillRect(Math.round(bx), Math.round(y + ry + 2), Math.round(bw), rowH - 2);
      }
    }
  }
  // Top bronze-inlaid coping lip
  g.fillStyle = pal.stoneLight;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), 4);
  g.fillStyle = pal.bronze;
  g.fillRect(Math.round(x), Math.round(y + 4), Math.round(w), 2);
}

/* ============================================================================
   3.2-SECOND ENCOUNTER WIPE BEAT & COACHING STATS CARD RENDERER
   ============================================================================ */

export function drawCisternWipeBeatOverlay(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  wipe: CisternWipeBeatState,
  maxLives: number
): void {
  const t = wipe.t;
  const dur = wipe.duration || 3.2;

  g.save();
  // Phase 1: 0.00 -> 0.35s Impact flash + dark freeze tint
  if (t < 0.35) {
    const p = t / 0.35;
    const flash = Math.max(0, 1 - p * 2.2);
    g.fillStyle = `rgba(186, 230, 253, ${flash * 0.55})`;
    g.fillRect(0, 0, W, H);
    g.fillStyle = `rgba(4, 16, 24, ${p * 0.52})`;
    g.fillRect(0, 0, W, H);
    g.restore();
    return;
  }

  // Phase 2: 0.35 -> 0.70s Collapse vignette + water ripple
  if (t < 0.7) {
    const p = (t - 0.35) / 0.35;
    g.fillStyle = `rgba(3, 14, 20, ${0.52 + p * 0.34})`;
    g.fillRect(0, 0, W, H);

    // Expanding drowned-teal water ripple rings
    const r1 = 22 + p * 185;
    const r2 = 8 + p * 125;
    g.strokeStyle = `rgba(56, 189, 248, ${(1 - p) * 0.65})`;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(W / 2, H / 2, r1, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = `rgba(212, 168, 79, ${(1 - p) * 0.5})`;
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(W / 2, H / 2, r2, 0, Math.PI * 2);
    g.stroke();
    g.restore();
    return;
  }

  // Phase 3 (0.70 -> 2.90s): Dark-Teal & Drowned-Gold Stats / Coaching Card
  // Phase 4 (2.90 -> 3.20s): Smooth Fade Out
  const fadeAlpha =
    t < 0.88
      ? (t - 0.7) / 0.18
      : t > dur - 0.3
        ? Math.max(0, (dur - t) / 0.3)
        : 1;

  g.fillStyle = `rgba(3, 12, 18, ${0.84 * fadeAlpha})`;
  g.fillRect(0, 0, W, H);

  g.globalAlpha = fadeAlpha;
  const cw = 376;
  const ch = 186;
  const cx = Math.round((W - cw) / 2);
  const cy = Math.round((H - ch) / 2);

  // Dark-teal obsidian panel
  g.fillStyle = '#071821';
  g.fillRect(cx, cy, cw, ch);
  // Subtle top sheen
  g.fillStyle = '#0d2a38';
  g.fillRect(cx + 2, cy + 2, cw - 4, 34);
  // Drowned-gold double border
  g.strokeStyle = '#d4a84f';
  g.lineWidth = 2;
  g.strokeRect(cx + 1, cy + 1, cw - 2, ch - 2);
  g.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  g.lineWidth = 1;
  g.strokeRect(cx + 4.5, cy + 4.5, cw - 9, ch - 9);

  // Header
  g.font = 'bold 9px monospace';
  g.textAlign = 'left';
  g.fillStyle = '#7dd3fc';
  g.fillText(wipe.stageName.toUpperCase(), cx + 12, cy + 15);

  // Corner Wipes Counter
  g.textAlign = 'right';
  g.fillStyle = '#d4a84f';
  g.fillText(`WIPES THIS RUN: ${wipe.wipesThisRun}`, cx + cw - 12, cy + 15);

  // Big Wipe Title
  g.textAlign = 'center';
  g.font = 'bold 12px monospace';
  g.fillStyle = wipe.isDisconnectHalt ? '#fbbf24' : '#f87171';
  g.fillText(
    wipe.isDisconnectHalt ? 'ENCOUNTER SAFELY HALTED · 0 LIVES LOST' : 'ENCOUNTER WIPE · 0 LIVES LOST',
    W / 2,
    cy + 30
  );

  // Specific Wipe Reason
  g.font = 'bold 9px monospace';
  g.fillStyle = '#fef3c7';
  const reasonLine = wipe.reason.length > 64 ? wipe.reason.slice(0, 62) + '…' : wipe.reason;
  g.fillText(reasonLine, W / 2, cy + 48);

  // Divider
  g.fillStyle = 'rgba(212, 168, 79, 0.35)';
  g.fillRect(cx + 16, cy + 54, cw - 32, 1);

  // Stage-specific 4–5 Metrics Grid
  const rows = wipe.stats.slice(0, 5);
  const countUp = Math.min(1, Math.max(0, (t - 0.72) / 0.55));
  rows.forEach((row, idx) => {
    const col = idx % 2;
    const rIdx = Math.floor(idx / 2);
    const rx = cx + 16 + col * 176;
    const ry = cy + 68 + rIdx * 17;
    g.textAlign = 'left';
    g.font = '8px monospace';
    g.fillStyle = '#94a3b8';
    g.fillText(row.label, rx, ry);
    g.textAlign = 'right';
    g.font = 'bold 9px monospace';
    g.fillStyle = row.accent || '#e2e8f0';
    const valStr = countUp < 1 ? row.value : row.value;
    g.fillText(valStr, rx + 166, ry);
  });

  // Full Life Icons Row (proving 0 lives lost!)
  const lifeY = cy + 124;
  g.fillStyle = 'rgba(13, 42, 56, 0.85)';
  g.fillRect(cx + 16, lifeY - 9, cw - 32, 16);
  g.textAlign = 'center';
  g.font = 'bold 8px monospace';
  const hearts = maxLives >= 99 ? '∞ SOFTCORE' : '♥ '.repeat(Math.max(1, Math.min(6, maxLives))).trim();
  g.fillStyle = '#54d17a';
  g.fillText(`LIVES INTACT: ${hearts}  ·  CHECKPOINT RESTORED`, W / 2, lifeY + 2);

  // Flavor Sting + Repeat-Wipe Coaching Tip
  g.font = 'italic 8px monospace';
  g.fillStyle = '#cbd5e1';
  g.fillText(`“${wipe.flavor}”`, W / 2, cy + 146);

  if (wipe.wipesThisRun >= 2 || wipe.isDisconnectHalt) {
    g.font = 'bold 8px monospace';
    g.fillStyle = '#38bdf8';
    const tip = wipe.coachingTip.length > 68 ? wipe.coachingTip.slice(0, 66) + '…' : wipe.coachingTip;
    g.fillText(`TIP: ${tip}`, W / 2, cy + 160);
  }

  // Reload progress bar + Skip prompt after 1.2s
  const prog = Math.min(1, t / dur);
  g.fillStyle = '#0f2936';
  g.fillRect(cx + 16, cy + ch - 18, cw - 32, 5);
  g.fillStyle = '#d4a84f';
  g.fillRect(cx + 16, cy + ch - 18, Math.round((cw - 32) * prog), 5);

  g.font = '8px monospace';
  g.fillStyle = t >= wipe.skipUnlockedAt ? '#fde68a' : '#64748b';
  g.fillText(
    t >= wipe.skipUnlockedAt ? 'Press [Jump / Use / Space] to retry now' : 'Resetting Cistern Chamber...',
    W / 2,
    cy + ch - 5
  );

  g.restore();
}

/* ============================================================================
   CELEBRATORY 5-SECOND POST-RAID RECAP OVERLAY (SKIPPABLE AFTER 1.2s)
   ============================================================================ */

export function drawCisternRecapOverlay(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  recap: CisternRecapState
): void {
  const fade = Math.min(1, recap.t / 0.45);
  g.save();
  g.fillStyle = `rgba(3, 14, 22, ${0.84 * fade})`;
  g.fillRect(0, 0, W, H);
  g.globalAlpha = fade;

  const cw = 392;
  const ch = 198;
  const cx = Math.round((W - cw) / 2);
  const cy = Math.round((H - ch) / 2);

  g.fillStyle = '#071a24';
  g.fillRect(cx, cy, cw, ch);
  g.fillStyle = '#123344';
  g.fillRect(cx + 2, cy + 2, cw - 4, 38);
  g.strokeStyle = '#fbbf24';
  g.lineWidth = 2;
  g.strokeRect(cx + 1, cy + 1, cw - 2, ch - 2);

  const mins = Math.floor(recap.elapsedSec / 60);
  const secs = String(recap.elapsedSec % 60).padStart(2, '0');

  g.textAlign = 'center';
  g.font = 'bold 12px monospace';
  g.fillStyle = '#fbbf24';
  g.fillText(
    recap.practice
      ? 'PRACTICE CLEAR · THE CISTERN RELIQUARY'
      : recap.flawless
        ? '✦ FLAWLESS RAID CLEAR · VAULT OF ECHOES ✦'
        : 'THE CISTERN RELIQUARY CLEARED!',
    W / 2,
    cy + 20
  );

  g.font = 'bold 9px monospace';
  g.fillStyle = '#7dd3fc';
  g.fillText(
    `TIME ${mins}:${secs}   ·   WIPES ${recap.wipes}   ·   DEATHS ${recap.trueDeaths}${recap.practice ? '   ·   PRACTICE (0 LOOT)' : ''}`,
    W / 2,
    cy + 34
  );

  // Loot & Triumphs Summary
  let yCur = cy + 56;
  g.textAlign = 'left';
  g.font = 'bold 8px monospace';
  g.fillStyle = '#fde68a';
  g.fillText(recap.practice ? 'PRACTICE SUMMARY:' : 'VAULT OF ECHOES REWARDS SAVED:', cx + 16, yCur);
  yCur += 13;

  g.font = '8px monospace';
  g.fillStyle = '#e2e8f0';
  recap.lootSummary.slice(0, 4).forEach((line) => {
    g.fillText(`• ${line.slice(0, 62)}`, cx + 18, yCur);
    yCur += 12;
  });

  if (recap.newTriumphNames.length > 0) {
    yCur += 4;
    g.font = 'bold 8px monospace';
    g.fillStyle = '#fbbf24';
    g.fillText(`✦ TRIUMPHS UNLOCKED (${recap.newTriumphNames.length}):`, cx + 16, yCur);
    yCur += 12;
    g.font = '8px monospace';
    g.fillStyle = '#fde68a';
    g.fillText(recap.newTriumphNames.join(' · ').slice(0, 64), cx + 18, yCur);
  }

  g.textAlign = 'center';
  g.font = 'bold 8px monospace';
  g.fillStyle = recap.t >= recap.skipUnlockedAt ? '#67e8f9' : '#64748b';
  g.fillText(
    recap.t >= recap.skipUnlockedAt ? 'Press [Jump / Use / Space] to open Vault Recap' : 'Saving Triumphs & Vault Loot...',
    W / 2,
    cy + ch - 10
  );

  g.restore();
}
