/**
 * Gear & Grave — The Cistern Reliquary Dedicated Multi-Segment Raid Stage Layouts,
 * Hardened Adaptive Raid Attenuation, Bespoke Cistern Architecture & 3.2s Wipe Beat UI.
 *
 * Pit-of-Heresy-scale multi-screen zones (4,000–8,000px per combat segment, 15,600px crossing,
 * 30,000px+ full expedition stretch), linked segment transitions, evolving boss arenas,
 * randomized secret side chambers, and zoomed-out wide vistas (0.74–0.80).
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
  /** Optional dynamic arena behavior */
  collapseAtPhase?: number;
  /** Optional oscillating counterweight lift (Stage 5 hard platforming) */
  moveAxis?: 'x' | 'y';
  moveAmp?: number;
  moveSpeed?: number;
  movePhase?: number;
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
  crumbleSec?: number;
}

export interface CisternGeyserDef {
  x: number;
  y: number;
  h: number;
  period: number;
  phase: number;
}

export type DynamicVaultKind = 'guardian_trial' | 'rune_relay' | 'cipher_chimes' | 'sunken_sigil';

export interface CisternSideVaultDef {
  doorX: number;
  doorY: number;
  keyX: number;
  keyY: number;
  kind: 'key_puzzle' | 'relic_shrine' | 'valve_lock';
  label: string;
}

export interface DynamicVaultNodeDef {
  id: string;
  x: number;
  y: number;
  orderIdx: number;
  sym?: CisternSymbolId;
}

export interface DynamicVaultChallengeDef {
  kind: DynamicVaultKind;
  title: string;
  subtitle: string;
  timeLimitSec: number;
  nodes: DynamicVaultNodeDef[];
}

export interface CisternSegmentDef {
  id: string;
  name: string;
  subtitle: string;
  isBossSegment?: boolean;
  isSideWing?: boolean;
  nextSegmentId?: string;
  returnSegmentId?: string;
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
  portalLabel?: string;
  wingPortalX?: number;
  wingPortalY?: number;
  conduitX?: number;
  conduitY?: number;
  steleX?: number;
  pedestalX?: number;
  conduitPlateX?: number;
  conduitPlateY?: number;
  holdPlateX?: number;
  holdPlateY?: number;
  brazierSpots?: { x: number; y: number }[];
  statueSpots?: { x: number; y: number }[];
  pillarSpots?: { x: number; y: number }[];
  depositorySpots?: { x: number; y: number }[];
  spanPlats?: CisternSpanDef[];
  huskSpots?: { x: number; y: number }[];
  geysers?: CisternGeyserDef[];
  sideVault?: CisternSideVaultDef;
  platforms: CisternPlatformDef[];
  solids: CisternSolidDef[];
  cameraZoom?: number;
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

export interface CisternStageLayout extends CisternSegmentDef {
  stage: 1 | 2 | 3 | 4 | 5 | 6;
  code: string;
  shortName: string;
  kind: 'puzzle' | 'boss' | 'gauntlet' | 'final_boss';
  /** Ordered linked segments for this stage (default segment is index 0) */
  segments: CisternSegmentDef[];
  softEnrageSec?: number;
  hardEnrageSec?: number;
  palette: CisternStagePalette;
  wipeFlavor: string;
  coachingTip: string;
}

/* ============================================================================
   DETERMINISTIC MULTI-SCREEN PLATFORM BUILDERS
   ============================================================================ */

function buildWalls(ww: number, wh: number): CisternSolidDef[] {
  return [
    { x: 0, y: 0, w: 32, h: wh, kind: 'wall' },
    { x: ww - 32, y: 0, w: 32, h: wh, kind: 'wall' }
  ];
}

function buildApproachPlatforms(ww: number, floorY: number, tiers = 2): CisternPlatformDef[] {
  const plats: CisternPlatformDef[] = [];
  for (let x = 260; x < ww - 420; x += 460) {
    plats.push({ x, y: floorY - 76, w: 180, h: 12, tier: 'low' });
    plats.push({ x: x + 210, y: floorY - 148, w: 200, h: 12, tier: 'mid', safeFromFlood: true });
    if (tiers >= 2 && (Math.floor(x / 460) % 2 === 0)) {
      plats.push({ x: x + 80, y: floorY - 224, w: 240, h: 12, tier: 'high', safeFromFlood: true });
    }
  }
  return plats;
}

function buildSpanSegment(
  id: string,
  name: string,
  subtitle: string,
  difficulty: 1 | 2 | 3,
  nextSegmentId?: string
): CisternSegmentDef {
  const ww = 5200;
  const wh = 500;
  const floorY = 448;
  const spanPlats: CisternSpanDef[] = [];
  const platforms: CisternPlatformDef[] = [
    // Entry abutment
    { x: 0, y: 368, w: 260, h: 14, tier: 'low', safeFromFlood: true, label: 'SAFE LANDING' },
    // Mid-span hold landing (ambush / checkpoint terrace)
    { x: 2420, y: 344, w: 360, h: 14, tier: 'mid', safeFromFlood: true, label: 'MID-SPAN HOLD' },
    // Far safe landing abutment
    { x: 4880, y: 356, w: 320, h: 14, tier: 'low', safeFromFlood: true, label: nextSegmentId ? 'CHECKPOINT LANDING' : 'SANCTUM LANDING' }
  ];
  const huskSpots: { x: number; y: number }[] = [];
  const geysers: CisternGeyserDef[] = [];

  const crumbleSec = difficulty === 1 ? 1.55 : difficulty === 2 ? 1.4 : 1.28;

  // First half: x = 310 -> 2360
  let cx = 310;
  let idx = 0;
  while (cx < 2310) {
    const waveY = 358 - Math.round(Math.sin(idx * 0.9 + difficulty) * 46) - (idx % 3 === 1 ? 26 : 0);
    if (idx % 4 === 2) {
      // Oscillating counterweight lift platform (hard vertical/horizontal timing!)
      platforms.push({
        x: cx,
        y: waveY,
        w: 112,
        h: 12,
        tier: 'mid',
        safeFromFlood: true,
        moveAxis: difficulty >= 2 && idx % 8 === 6 ? 'x' : 'y',
        moveAmp: difficulty === 1 ? 38 : 54,
        moveSpeed: 1.55 + difficulty * 0.3,
        movePhase: idx * 1.1
      });
    } else {
      const w = difficulty === 3 ? 104 : 114;
      spanPlats.push({ x: cx, y: waveY, w, h: 12, crumbleSec });
      if (idx % 3 === 1) {
        huskSpots.push({ x: cx + Math.round(w * 0.5), y: waveY - 2 });
      }
    }
    if (idx % 3 === 0) {
      geysers.push({ x: cx + 132, y: floorY - 6, h: 195 + difficulty * 18, period: 3.1 - difficulty * 0.25, phase: idx * 0.7 });
    }
    cx += 172 + (idx % 2) * 18;
    idx++;
  }

  // Upper secret key route above mid-span on Span 2
  let sideVault: CisternSideVaultDef | undefined;
  if (difficulty === 2) {
    platforms.push({ x: 2220, y: 244, w: 150, h: 12, tier: 'high', safeFromFlood: true });
    platforms.push({ x: 2450, y: 184, w: 260, h: 12, tier: 'high', safeFromFlood: true, label: 'HIDDEN SPAN VAULT' });
    platforms.push({ x: 2780, y: 244, w: 150, h: 12, tier: 'high', safeFromFlood: true });
    sideVault = {
      doorX: 4930,
      doorY: 356,
      keyX: 2580,
      keyY: 184,
      kind: 'relic_shrine',
      label: 'Span Seal Key'
    };
  }

  // Second half: x = 2850 -> 4820
  cx = 2850;
  while (cx < 4760) {
    const waveY = 352 - Math.round(Math.cos(idx * 0.85 + difficulty) * 52) - (idx % 3 === 0 ? 22 : 0);
    if (idx % 3 === 1) {
      platforms.push({
        x: cx,
        y: waveY,
        w: 108,
        h: 12,
        tier: 'high',
        safeFromFlood: true,
        moveAxis: idx % 2 === 0 ? 'x' : 'y',
        moveAmp: 46 + difficulty * 8,
        moveSpeed: 1.7 + difficulty * 0.35,
        movePhase: idx * 0.9
      });
    } else {
      const w = difficulty === 3 ? 98 : 110;
      spanPlats.push({ x: cx, y: waveY, w, h: 12, crumbleSec });
      if (idx % 2 === 0) {
        huskSpots.push({ x: cx + Math.round(w * 0.5), y: waveY - 2 });
      }
    }
    if (idx % 2 === 1) {
      geysers.push({ x: cx + 128, y: floorY - 6, h: 210 + difficulty * 18, period: 2.8 - difficulty * 0.22, phase: idx * 0.55 });
    }
    cx += 176 + (idx % 2) * 16;
    idx++;
  }

  return {
    id,
    name,
    subtitle,
    nextSegmentId,
    ww,
    wh,
    floorY,
    hasFloorChasm: true,
    chasmMinX: 256,
    chasmMaxX: 4880,
    killPlaneY: 432,
    spawnX: 110,
    spawnY: 368,
    leashMinX: 44,
    leashMaxX: ww - 44,
    gateX: 5040,
    gateY: 356,
    portalLabel: nextSegmentId ? 'NEXT AQUEDUCT SPAN [E]' : 'ENTER HEART SANCTUARY [E]',
    holdPlateX: 2600,
    holdPlateY: 344,
    spanPlats,
    huskSpots,
    geysers,
    sideVault,
    platforms,
    solids: buildWalls(ww, wh),
    cameraZoom: 0.76
  };
}

/* ============================================================================
   STAGE DEFINITIONS — PIT-OF-HERESY SCALE LINKED MULTI-SCREEN ZONES
   ============================================================================ */

const STAGE_1_MAIN: CisternSegmentDef = {
  id: 'seg_gate',
  name: 'Stage I — The Drowned Gate',
  subtitle: '2-Tier Flooded Cathedral · Sluice Braziers & Hidden Key Vault',
  ww: 5600,
  wh: 560,
  floorY: 504,
  hasFloorChasm: false,
  killPlaneY: 600,
  spawnX: 130,
  spawnY: 504,
  leashMinX: 44,
  leashMaxX: 5556,
  gateX: 5440,
  gateY: 504,
  brazierSpots: [
    { x: 1180, y: 374 },
    { x: 2800, y: 244 },
    { x: 4420, y: 346 }
  ],
  sideVault: {
    doorX: 5340,
    doorY: 504,
    keyX: 2800,
    keyY: 134,
    kind: 'valve_lock',
    label: 'High Crown Sluice Key'
  },
  platforms: [
    // Tier 1: Lower stepping aqueduct ledges across 5600px
    { x: 240, y: 438, w: 200, h: 12, tier: 'low' },
    { x: 560, y: 404, w: 220, h: 12, tier: 'low' },
    { x: 960, y: 374, w: 420, h: 12, tier: 'mid', safeFromFlood: true, label: 'WEST SLUICE DAIS' },
    { x: 1520, y: 396, w: 240, h: 12, tier: 'low' },
    { x: 1900, y: 342, w: 260, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 2260, y: 294, w: 240, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 2560, y: 244, w: 480, h: 12, tier: 'high', safeFromFlood: true, label: 'CROWN SLUICE BALCONY' },
    { x: 3120, y: 294, w: 240, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 3480, y: 344, w: 260, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 3860, y: 396, w: 240, h: 12, tier: 'low' },
    { x: 4210, y: 346, w: 420, h: 12, tier: 'mid', safeFromFlood: true, label: 'EAST SLUICE DAIS' },
    { x: 4760, y: 404, w: 220, h: 12, tier: 'low' },
    { x: 5080, y: 438, w: 200, h: 12, tier: 'low' },
    // Tier 2: High cathedral relief catwalks + Secret Side Vault high balcony
    { x: 1080, y: 262, w: 300, h: 12, tier: 'high', safeFromFlood: true },
    { x: 1560, y: 226, w: 320, h: 12, tier: 'high', safeFromFlood: true },
    { x: 2040, y: 192, w: 320, h: 12, tier: 'high', safeFromFlood: true },
    { x: 2640, y: 134, w: 320, h: 12, tier: 'high', safeFromFlood: true, label: 'SECRET SLUICE VAULT' },
    { x: 3240, y: 192, w: 320, h: 12, tier: 'high', safeFromFlood: true },
    { x: 3720, y: 226, w: 320, h: 12, tier: 'high', safeFromFlood: true },
    { x: 4220, y: 262, w: 300, h: 12, tier: 'high', safeFromFlood: true }
  ],
  solids: buildWalls(5600, 560),
  cameraZoom: 0.78
};

const STAGE_2_APPROACH: CisternSegmentDef = {
  id: 'seg_approach',
  name: 'Stage II-A — Floodgate Approach Hall',
  subtitle: 'Sluice Vanguard · Claim the Floodgate Key to Unseal Thalassar’s Arena',
  nextSegmentId: 'seg_arena',
  ww: 4200,
  wh: 500,
  floorY: 446,
  hasFloorChasm: false,
  killPlaneY: 540,
  spawnX: 120,
  spawnY: 446,
  leashMinX: 44,
  leashMaxX: 4156,
  gateX: 4040,
  gateY: 446,
  portalLabel: 'ENTER FLOODGATE ARENA [E]',
  sideVault: {
    doorX: 3940,
    doorY: 446,
    keyX: 2140,
    keyY: 222,
    kind: 'key_puzzle',
    label: 'Floodgate Seal Key'
  },
  platforms: [
    ...buildApproachPlatforms(4200, 446, 2),
    { x: 1960, y: 222, w: 360, h: 12, tier: 'high', safeFromFlood: true, label: 'APPROACH KEY SHRINE' }
  ],
  solids: buildWalls(4200, 500),
  cameraZoom: 0.78
};

const STAGE_2_ARENA: CisternSegmentDef = {
  id: 'seg_arena',
  name: 'Stage II — Thalassar, The Gate Warden',
  subtitle: '6,400px Grand Floodgate Chamber · Evolving Sluice Lanes & Echo Depositories',
  isBossSegment: true,
  ww: 6400,
  wh: 540,
  floorY: 486,
  hasFloorChasm: false,
  killPlaneY: 580,
  spawnX: 180,
  spawnY: 486,
  pullLineX: 780,
  bossSpawnX: 4850,
  bossSpawnY: 486,
  leashMinX: 54,
  leashMaxX: 6346,
  gateX: 6220,
  gateY: 486,
  conduitPlateX: 3200,
  conduitPlateY: 486,
  pillarSpots: [
    { x: 1180, y: 344 },
    { x: 3200, y: 266 },
    { x: 5220, y: 344 }
  ],
  depositorySpots: [
    { x: 1920, y: 486 },
    { x: 3200, y: 486 },
    { x: 4480, y: 486 }
  ],
  platforms: [
    // West elevated bastion (safe when Phase 2 side sluices flood)
    { x: 260, y: 416, w: 220, h: 12, tier: 'low' },
    { x: 640, y: 374, w: 260, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 1000, y: 344, w: 380, h: 12, tier: 'mid', safeFromFlood: true, label: 'WEST ECHO DAIS' },
    { x: 1480, y: 388, w: 260, h: 12, tier: 'low', safeFromFlood: true },
    { x: 1840, y: 332, w: 280, h: 12, tier: 'mid', safeFromFlood: true },
    // Central high deck (collapses on Phase 3 <= 38% HP!)
    { x: 2240, y: 294, w: 320, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 2960, y: 266, w: 480, h: 12, tier: 'high', safeFromFlood: true, label: 'CROWN FLOODGATE CATWALK', collapseAtPhase: 3 },
    { x: 3840, y: 294, w: 320, h: 12, tier: 'mid', safeFromFlood: true },
    // Permanent high side spans so players always have escape routes when center collapses
    { x: 2560, y: 212, w: 300, h: 12, tier: 'high', safeFromFlood: true },
    { x: 3540, y: 212, w: 300, h: 12, tier: 'high', safeFromFlood: true },
    // East elevated bastion
    { x: 4280, y: 332, w: 280, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 4660, y: 388, w: 260, h: 12, tier: 'low', safeFromFlood: true },
    { x: 5020, y: 344, w: 380, h: 12, tier: 'mid', safeFromFlood: true, label: 'EAST ECHO DAIS' },
    { x: 5500, y: 374, w: 260, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 5900, y: 416, w: 220, h: 12, tier: 'low' }
  ],
  solids: buildWalls(6400, 540),
  cameraZoom: 0.76
};

const STAGE_3_MAIN: CisternSegmentDef = {
  id: 'seg_gallery',
  name: 'Stage III — The Whispering Gallery',
  subtitle: '8,000px Statue Nave · Echo Memory Stele · 6 Statues (3 True + 3 Decoys)',
  ww: 8000,
  wh: 480,
  floorY: 426,
  hasFloorChasm: false,
  killPlaneY: 520,
  spawnX: 110,
  spawnY: 426,
  steleX: 300,
  leashMinX: 44,
  leashMaxX: 7956,
  gateX: 7820,
  gateY: 426,
  statueSpots: [
    { x: 1320, y: 426 },
    { x: 2420, y: 426 },
    { x: 3520, y: 426 },
    { x: 4620, y: 426 },
    { x: 5720, y: 426 },
    { x: 6820, y: 426 }
  ],
  sideVault: {
    doorX: 7700,
    doorY: 426,
    keyX: 4070,
    keyY: 196,
    kind: 'relic_shrine',
    label: 'Gallery Resonance Key'
  },
  geysers: [
    { x: 1860, y: 420, h: 170, period: 3.4, phase: 0.2 },
    { x: 2960, y: 420, h: 170, period: 3.1, phase: 1.4 },
    { x: 4060, y: 420, h: 170, period: 3.2, phase: 2.3 },
    { x: 5160, y: 420, h: 170, period: 3.0, phase: 0.8 },
    { x: 6260, y: 420, h: 170, period: 2.9, phase: 1.9 }
  ],
  platforms: [
    ...buildApproachPlatforms(7600, 426, 2),
    { x: 3890, y: 196, w: 360, h: 12, tier: 'high', safeFromFlood: true, label: 'HIDDEN GALLERY VAULT' }
  ],
  solids: buildWalls(8000, 480),
  cameraZoom: 0.78
};

const STAGE_4_CAUSEWAY: CisternSegmentDef = {
  id: 'seg_causeway',
  name: 'Stage IV-A — Mirror Entry Causeway',
  subtitle: 'Still Water Training Basin · Mirror Husks & Basin Key Vault',
  nextSegmentId: 'seg_arena',
  ww: 4200,
  wh: 480,
  floorY: 426,
  hasFloorChasm: false,
  killPlaneY: 520,
  spawnX: 120,
  spawnY: 426,
  leashMinX: 44,
  leashMaxX: 4156,
  gateX: 4040,
  gateY: 426,
  portalLabel: 'ENTER MIRROR BASIN [E]',
  sideVault: {
    doorX: 3940,
    doorY: 426,
    keyX: 2240,
    keyY: 202,
    kind: 'valve_lock',
    label: 'Basin Mirror Key'
  },
  platforms: [
    ...buildApproachPlatforms(4200, 426, 2),
    { x: 2060, y: 202, w: 360, h: 12, tier: 'high', safeFromFlood: true, label: 'CAUSEWAY KEY ALCOVE' }
  ],
  solids: buildWalls(4200, 480),
  cameraZoom: 0.78
};

const STAGE_4_ARENA: CisternSegmentDef = {
  id: 'seg_arena',
  name: 'Stage IV — Vespera & Nyx, The Twin Refractions',
  subtitle: 'The Mirror Basin',
  isBossSegment: true,
  ww: 8500,
  wh: 560,
  floorY: 504,
  hasFloorChasm: false,
  killPlaneY: 600,
  spawnX: 180,
  spawnY: 504,
  pullLineX: 1350,
  bossSpawnX: 5420,
  bossSpawnY: 504,
  leashMinX: 54,
  leashMaxX: 6480,
  gateX: 6420,
  gateY: 504,
  wingPortalX: 3300,
  wingPortalY: 368,
  geysers: [
    // Side Reflection Wing geysers (x > 6680)
    { x: 7220, y: 498, h: 175, period: 3.0, phase: 0.4 },
    { x: 7600, y: 498, h: 175, period: 2.8, phase: 1.7 }
  ],
  platforms: [
    // Main Mirror Basin (x = 0..6560) — elevated decks & catwalks (safe when State C floor floods)
    { x: 240, y: 422, w: 280, h: 12, tier: 'low', safeFromFlood: true },
    { x: 600, y: 368, w: 540, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 840, y: 312, w: 240, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 1320, y: 396, w: 300, h: 12, tier: 'low', safeFromFlood: true },
    { x: 1760, y: 344, w: 340, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 2240, y: 304, w: 340, h: 12, tier: 'high', safeFromFlood: true },
    { x: 2720, y: 356, w: 320, h: 12, tier: 'mid', safeFromFlood: true },
    // Center Stone Iris Dais
    { x: 3100, y: 368, w: 400, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 3620, y: 356, w: 320, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 4060, y: 304, w: 340, h: 12, tier: 'high', safeFromFlood: true },
    { x: 4540, y: 344, w: 340, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 5020, y: 396, w: 300, h: 12, tier: 'low', safeFromFlood: true },
    // East Refraction Terrace
    { x: 5400, y: 368, w: 560, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 6080, y: 422, w: 280, h: 12, tier: 'low', safeFromFlood: true },
    // High State-C mirror catwalks
    { x: 1020, y: 254, w: 500, h: 12, tier: 'high', safeFromFlood: true },
    { x: 2940, y: 238, w: 720, h: 12, tier: 'high', safeFromFlood: true },
    { x: 5100, y: 254, w: 420, h: 12, tier: 'high', safeFromFlood: true },
    // Enclosed Side Reflection Wing (x = 6680..8500) — opened via Stone Iris in State B
    { x: 6960, y: 416, w: 240, h: 12, tier: 'low', safeFromFlood: true },
    { x: 7320, y: 356, w: 260, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 7680, y: 416, w: 240, h: 12, tier: 'low', safeFromFlood: true }
  ],
  solids: [
    ...buildWalls(8500, 560),
    // Full-height carved cistern wall separating Main Basin (0..6560) from Side Reflection Wing (6680..8500)
    { x: 6560, y: 0, w: 120, h: 560, kind: 'wall' }
  ],
  cameraZoom: 0.74
};

const STAGE_4_WING: CisternSegmentDef = {
  id: 'seg_wing',
  name: 'Stage IV-B — Side Reflection Wing',
  subtitle: 'The Second Glass',
  isSideWing: true,
  returnSegmentId: 'seg_arena',
  ww: 4000,
  wh: 480,
  floorY: 426,
  hasFloorChasm: false,
  killPlaneY: 520,
  spawnX: 140,
  spawnY: 426,
  leashMinX: 44,
  leashMaxX: 3956,
  conduitX: 3420,
  conduitY: 312,
  gateX: 3780,
  gateY: 426,
  portalLabel: '[E]',
  geysers: [
    { x: 1120, y: 420, h: 180, period: 2.9, phase: 0.3 },
    { x: 2040, y: 420, h: 180, period: 2.7, phase: 1.5 },
    { x: 2860, y: 420, h: 180, period: 2.5, phase: 0.9 }
  ],
  platforms: [
    ...buildApproachPlatforms(3600, 426, 2),
    { x: 3200, y: 312, w: 440, h: 12, tier: 'high', safeFromFlood: true }
  ],
  solids: buildWalls(4000, 480),
  cameraZoom: 0.78
};

const STAGE_5_SPAN_1 = buildSpanSegment(
  'seg_span1',
  'Stage V-A — First Aqueduct Span',
  '5,200px Abyss Crossing · Crumbling Stones (1.55s) · Counterweight Lifts & Mid-Span Ambush',
  1,
  'seg_span2'
);

const STAGE_5_SPAN_2 = buildSpanSegment(
  'seg_span2',
  'Stage V-B — Central Viaduct Span',
  '5,200px High Abyss · Gaze Husks · Brine Geysers & Upper Secret Vault Key',
  2,
  'seg_span3'
);

const STAGE_5_SPAN_3 = buildSpanSegment(
  'seg_span3',
  'Stage V-C — Sanctum Keystone Span',
  '5,200px Final Crossing · Rapid Crumble (1.28s) · Moving Lifts & Heart Gate',
  3
);

const STAGE_6_OUTER: CisternSegmentDef = {
  id: 'seg_outer',
  name: 'Stage VI-A — Outer Reliquary Ring',
  subtitle: 'Break the Golden Seal Shrine to Enter the Core Pit Sanctuary',
  nextSegmentId: 'seg_arena',
  ww: 4000,
  wh: 500,
  floorY: 446,
  hasFloorChasm: false,
  killPlaneY: 540,
  spawnX: 120,
  spawnY: 446,
  leashMinX: 44,
  leashMaxX: 3956,
  gateX: 3840,
  gateY: 446,
  portalLabel: 'ENTER CORE PIT SANCTUARY [E]',
  sideVault: {
    doorX: 3740,
    doorY: 446,
    keyX: 2040,
    keyY: 214,
    kind: 'key_puzzle',
    label: 'Heart Sanctuary Seal Key'
  },
  platforms: [
    ...buildApproachPlatforms(4000, 446, 2),
    { x: 1860, y: 214, w: 360, h: 12, tier: 'high', safeFromFlood: true, label: 'OUTER SEAL SHRINE' }
  ],
  solids: buildWalls(4000, 500),
  cameraZoom: 0.78
};

const STAGE_6_ARENA: CisternSegmentDef = {
  id: 'seg_arena',
  name: 'Stage VI — The Heart of the Cistern',
  subtitle: '6,200px Core Pit Sanctuary · Outer Echoes · Surge Islands · 2,600px Core Orbit & Relic Run',
  isBossSegment: true,
  ww: 6200,
  wh: 600,
  floorY: 544,
  hasFloorChasm: false,
  killPlaneY: 640,
  spawnX: 180,
  spawnY: 544,
  pullLineX: 820,
  bossSpawnX: 3100,
  bossSpawnY: 544,
  leashMinX: 54,
  leashMaxX: 6146,
  gateX: 6040,
  gateY: 544,
  pedestalX: 5600,
  pillarSpots: [
    { x: 1120, y: 386 },
    { x: 3100, y: 274 },
    { x: 5080, y: 386 }
  ],
  platforms: [
    // P2 Flood-Safe Sanctuary Islands spanning 6200px
    { x: 260, y: 458, w: 260, h: 12, tier: 'low', safeFromFlood: true },
    { x: 640, y: 408, w: 280, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 940, y: 386, w: 380, h: 12, tier: 'mid', safeFromFlood: true, label: 'WEST ECHO ISLAND' },
    { x: 1460, y: 344, w: 340, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 1940, y: 308, w: 360, h: 12, tier: 'high', safeFromFlood: true, label: 'INNER SANCTUARY WEST' },
    { x: 2440, y: 356, w: 300, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 2860, y: 274, w: 480, h: 12, tier: 'high', safeFromFlood: true, label: 'APEX HEART DAIS' },
    { x: 3460, y: 356, w: 300, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 3900, y: 308, w: 360, h: 12, tier: 'high', safeFromFlood: true, label: 'INNER SANCTUARY EAST' },
    { x: 4400, y: 344, w: 340, h: 12, tier: 'mid', safeFromFlood: true },
    { x: 4880, y: 386, w: 380, h: 12, tier: 'mid', safeFromFlood: true, label: 'EAST ECHO ISLAND' },
    { x: 5380, y: 422, w: 460, h: 12, tier: 'mid', safeFromFlood: true, label: 'SEALING PEDESTAL TERRACE' },
    // High catwalk bridges for fast cross-arena traversal
    { x: 1380, y: 224, w: 380, h: 12, tier: 'high', safeFromFlood: true },
    { x: 2260, y: 198, w: 460, h: 12, tier: 'high', safeFromFlood: true },
    { x: 3480, y: 198, w: 460, h: 12, tier: 'high', safeFromFlood: true },
    { x: 4440, y: 224, w: 380, h: 12, tier: 'high', safeFromFlood: true }
  ],
  solids: buildWalls(6200, 600),
  cameraZoom: 0.74
};

export const CISTERN_STAGE_LAYOUTS: Record<1 | 2 | 3 | 4 | 5 | 6, CisternStageLayout> = {
  1: {
    ...STAGE_1_MAIN,
    stage: 1,
    code: 'I',
    shortName: 'The Drowned Gate',
    kind: 'puzzle',
    segments: [STAGE_1_MAIN],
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
      fogAlpha: 0.26,
      waterTint: 'rgba(12, 92, 118, 0.56)',
      waterCrest: '#7dd3fc'
    },
    wipeFlavor: 'The cistern swallows haste without rhythm.',
    coachingTip: 'Watch the pulsing braziers across the 5,600px cathedral, grab the High Crown Sluice Key, and light the braziers in order before the floodwater crests.'
  },

  2: {
    ...STAGE_2_APPROACH,
    stage: 2,
    code: 'II',
    shortName: 'Thalassar, The Gate Warden',
    kind: 'boss',
    segments: [STAGE_2_APPROACH, STAGE_2_ARENA],
    softEnrageSec: 340,
    hardEnrageSec: 480,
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
      fogAlpha: 0.22,
      waterTint: 'rgba(10, 74, 98, 0.54)',
      waterCrest: '#67e8f9'
    },
    wipeFlavor: 'Iron yields only to unbroken order.',
    coachingTip: 'Clear the Approach Hall & grab the Floodgate Key, then in the 6,400px Chamber slay Echoes, carry dropped Symbol Relics [E], and dunk them in exact sequence!'
  },

  3: {
    ...STAGE_3_MAIN,
    stage: 3,
    code: 'III',
    shortName: 'The Whispering Gallery',
    kind: 'puzzle',
    segments: [STAGE_3_MAIN],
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
      fogAlpha: 0.36,
      waterTint: 'rgba(15, 36, 56, 0.48)',
      waterCrest: '#a78bfa'
    },
    wipeFlavor: 'Three false whispers wake the glass dead.',
    coachingTip: 'Inspect the glowing Echo Memory Stele at the entrance to review Stage II’s sequence, grab the upper Gallery Key, and activate ONLY the 3 true statues across the 8,000px nave.'
  },

  4: {
    ...STAGE_4_CAUSEWAY,
    stage: 4,
    code: 'IV',
    shortName: 'Vespera & Nyx',
    kind: 'boss',
    segments: [STAGE_4_CAUSEWAY, STAGE_4_ARENA, STAGE_4_WING],
    softEnrageSec: 420,
    hardEnrageSec: 600,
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
      fogAlpha: 0.26,
      waterTint: 'rgba(26, 56, 86, 0.56)',
      waterCrest: '#e879f9'
    },
    wipeFlavor: 'Unstilled water breaks the mirror inward.',
    coachingTip: 'Hold active Still Water (25% holder damage) while a partner breaks the Twins East and kills Refraction Tethers: State A West Basin, State B through the Stone Iris into the Side Wing, State C on the West High Catwalk.'
  },

  5: {
    ...STAGE_5_SPAN_1,
    stage: 5,
    code: 'V',
    shortName: 'The Collapsing Span',
    kind: 'gauntlet',
    segments: [STAGE_5_SPAN_1, STAGE_5_SPAN_2, STAGE_5_SPAN_3],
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
      fogAlpha: 0.44,
      waterTint: 'rgba(2, 6, 12, 0.92)',
      waterCrest: '#38bdf8'
    },
    wipeFlavor: 'Stone remembers every step that lingered too long.',
    coachingTip: 'Three linked 5,200px aqueduct spans! Stones crumble in ~1.4s — time the moving lifts & brine geysers, hold the mid-span plate, and look away from Mirror Husks!'
  },

  6: {
    ...STAGE_6_OUTER,
    stage: 6,
    code: 'VI',
    shortName: 'The Heart of the Cistern',
    kind: 'final_boss',
    segments: [STAGE_6_OUTER, STAGE_6_ARENA],
    softEnrageSec: 480,
    hardEnrageSec: 660,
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
      fogAlpha: 0.24,
      waterTint: 'rgba(12, 84, 114, 0.58)',
      waterCrest: '#fbbf24'
    },
    wipeFlavor: 'The Heart endures until every shard is silenced together.',
    coachingTip: 'P1: 2 cycles of Outer Echo Pillars. P2: Hold Still Water across flooded islands. P3: Shatter all 3 wide-orbiting Cores within 10s & carry the Relic to the far East Sealing Pedestal!'
  }
};

export function getCisternStageLayout(stage: number, segmentId?: string): CisternStageLayout {
  const k = Math.max(1, Math.min(6, Math.round(stage))) as 1 | 2 | 3 | 4 | 5 | 6;
  const base = CISTERN_STAGE_LAYOUTS[k];
  if (!segmentId || !base.segments?.length) {
    return base;
  }
  const seg = base.segments.find((s) => s.id === segmentId) || base.segments[0];
  return {
    ...base,
    ...seg,
    stage: base.stage,
    code: base.code,
    shortName: base.shortName,
    kind: base.kind,
    segments: base.segments,
    softEnrageSec: base.softEnrageSec,
    hardEnrageSec: base.hardEnrageSec,
    palette: base.palette,
    wipeFlavor: base.wipeFlavor,
    coachingTip: base.coachingTip
  };
}

/**
 * Guaranteed navmesh snapper for Core Relic & Symbol Relic drops.
 * Ensures relics NEVER spawn in void, underwater, inside walls, or out-of-bounds.
 */
export function snapToCisternWalkableFloor(
  stageNum: number,
  rawX: number,
  rawY: number,
  floodWaterY?: number,
  segmentId?: string
): { x: number; y: number } {
  const layout = getCisternStageLayout(stageNum, segmentId);
  const clampedX = Math.max(layout.leashMinX + 24, Math.min(layout.leashMaxX - 24, Number.isFinite(rawX) ? rawX : layout.ww * 0.5));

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
    const fallbackPlat = layout.platforms[Math.floor(layout.platforms.length / 2)];
    if (fallbackPlat) {
      return { x: Math.round(fallbackPlat.x + fallbackPlat.w * 0.5), y: fallbackPlat.y };
    }
    return { x: Math.round(layout.pedestalX || layout.ww * 0.5), y: layout.floorY };
  }

  candidates.sort((a, b) => a.dist - b.dist);
  return { x: Math.round(candidates[0].x), y: Math.round(candidates[0].y) };
}

/**
 * Deterministically builds a dynamic Secret Vault encounter for a Cistern segment.
 * Every raid seed produces varied vault mechanics (Guardian Trial, Timed Rune Relay,
 * Echo Bell Cipher, or Pressurized Flood Sigil) synced identically across Co-op peers.
 */
export function getDynamicVaultChallenge(
  stage: number,
  segmentId: string,
  seed: number,
  layout: CisternStageLayout
): DynamicVaultChallengeDef | null {
  const sv = layout.sideVault;
  if (!sv) return null;

  let h = (seed ^ (stage * 2654435761)) >>> 0;
  for (let i = 0; i < segmentId.length; i++) {
    h = (Math.imul(h ^ segmentId.charCodeAt(i), 16777619) >>> 0);
  }
  const nextRand = () => {
    h = (Math.imul(h + 0x6d2b79f5, 0x45d9f3b) ^ (h >>> 15)) >>> 0;
    return (h % 10000) / 10000;
  };

  const kinds: DynamicVaultKind[] = ['guardian_trial', 'rune_relay', 'cipher_chimes', 'sunken_sigil'];
  const kind = kinds[(stage + Math.floor(nextRand() * 4)) % kinds.length];

  // Pick 3 spread-out walkable spots (from elevated platforms or near key/door)
  const platPool = (layout.platforms || []).filter(
    (p) => !p.moveAxis && p.w >= 140 && p.x > 340 && p.x + p.w < layout.ww - 240
  );
  const pickSpot = (idx: number, fallbackX: number, fallbackY: number): { x: number; y: number } => {
    if (platPool.length >= 3) {
      const band = Math.floor((platPool.length / 3) * idx);
      const offset = Math.floor(nextRand() * Math.max(1, Math.floor(platPool.length / 3)));
      const p = platPool[Math.min(platPool.length - 1, band + offset)];
      return { x: Math.round(p.x + p.w * 0.5), y: Math.round(p.y) };
    }
    return { x: Math.round(fallbackX), y: Math.round(fallbackY) };
  };

  const syms: CisternSymbolId[] = ['crescent', 'chalice', 'eye', 'bell', 'crown'];
  const pickedSyms: CisternSymbolId[] = [];
  for (let i = 0; i < 3; i++) {
    const rem = syms.filter((s) => !pickedSyms.includes(s));
    pickedSyms.push(rem[Math.floor(nextRand() * rem.length)] || syms[i]);
  }

  if (kind === 'guardian_trial') {
    return {
      kind,
      title: 'GILDED VAULT GUARDIAN',
      subtitle: 'Break the Vault Seal [E] to awaken & slay the Gilded Cistern Sentinel!',
      timeLimitSec: 0,
      nodes: [{ id: 'seal_0', x: sv.keyX, y: sv.keyY, orderIdx: 0 }]
    };
  }
  if (kind === 'rune_relay') {
    const s0 = { x: sv.keyX, y: sv.keyY };
    const s1 = pickSpot(0, Math.max(520, sv.keyX - 680), layout.floorY - 110);
    const s2 = pickSpot(2, Math.min(layout.ww - 360, sv.doorX - 540), layout.floorY - 120);
    return {
      kind,
      title: 'TIMED SLUICE RELAY',
      subtitle: 'Ignite all 3 Golden Relay Pylons within 18s to unseal the Treasury!',
      timeLimitSec: 18,
      nodes: [
        { id: 'relay_0', x: s0.x, y: s0.y, orderIdx: 0 },
        { id: 'relay_1', x: s1.x, y: s1.y, orderIdx: 1 },
        { id: 'relay_2', x: s2.x, y: s2.y, orderIdx: 2 }
      ]
    };
  }
  if (kind === 'cipher_chimes') {
    const baseDoorX = Math.max(640, sv.doorX - 420);
    const c0 = pickSpot(0, baseDoorX - 380, sv.doorY);
    const c1 = { x: sv.keyX, y: sv.keyY };
    const c2 = pickSpot(2, baseDoorX + 180, sv.doorY);
    return {
      kind,
      title: 'HARMONIC BELL CIPHER',
      subtitle: 'Strike the 3 Golden Vault Chimes in Resonant Order [E] to crack the lock!',
      timeLimitSec: 0,
      nodes: [
        { id: 'chime_0', x: c0.x, y: c0.y, orderIdx: 0, sym: pickedSyms[0] },
        { id: 'chime_1', x: c1.x, y: c1.y, orderIdx: 1, sym: pickedSyms[1] },
        { id: 'chime_2', x: c2.x, y: c2.y, orderIdx: 2, sym: pickedSyms[2] }
      ]
    };
  }
  return {
    kind: 'sunken_sigil',
    title: 'PRESSURIZED SIGIL RUN',
    subtitle: 'Seize the Overcharged Sigil [E] & sprint to the Vault Door within 14s!',
    timeLimitSec: 14,
    nodes: [{ id: 'sigil_0', x: sv.keyX, y: sv.keyY, orderIdx: 0 }]
  };
}

/* ============================================================================
   BALANCED ADAPTIVE RAID-ONLY DAMAGE ATTENUATION ENGINE
   ============================================================================ */

export const RAID_BOSS_TARGET_DPS: Record<string, number> = {
  reliquary_warden: 265_000,
  reliquary_twins: 315_000,
  reliquary_heart: 420_000
};

/** Monumental Raid Boss HP pools tuned to feel challenging without brickwalling endgame builds */
export const RAID_BOSS_HP_MULTS: Record<string, { hpMult: number; dmgMult: number }> = {
  reliquary_warden: { hpMult: 7.2, dmgMult: 1.65 },
  reliquary_twins: { hpMult: 9.0, dmgMult: 1.75 },
  reliquary_heart: { hpMult: 11.5, dmgMult: 1.9 }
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
 * Local per-client Hardened Adaptive Raid Attenuation tracker.
 * - Rolling 2.5s damage window so endgame builds stay rewarded (monotonic)
 *   while Raid Bosses always survive long enough for every forced-travel phase & mechanic.
 * - Tighter per-frame safety valve (2.0%–2.6% max HP/frame) eliminates 1-frame nuke skips.
 * - NEVER called outside The Cistern Reliquary raid.
 */
export class RaidAttenuationTracker {
  private readonly windowSec = 2.5;
  private samples: DamageSample[] = [];
  private lastScale = 1.0;
  private lastRecentDps = 0;
  private lastTargetDps = 155_000;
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

    const cutoff = nowSec - this.windowSec;
    while (this.samples.length > 0 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }

    this.samples.push({ t: nowSec, rawDmg });
    let sum = 0;
    for (let i = 0; i < this.samples.length; i++) sum += this.samples[i].rawDmg;
    const recentDps = sum / this.windowSec;

    const soloTarget = RAID_BOSS_TARGET_DPS[bossId] || 185_000;
    const effParty = Math.max(1, Math.min(4, Math.round(partySize || 1)));
    const targetDps = soloTarget * (1 + (effParty - 1) * 0.7);

    // Balanced raid-only attenuation curve (0.48 exponent, 0.32 / 0.38 floors — gentle compression while preserving encounter pacing)
    const floor = isMinion ? 0.38 : 0.32;
    let scale = 1.0;
    if (recentDps > targetDps) {
      const over = recentDps / targetDps;
      scale = Math.max(floor, 1 / Math.pow(over, 0.48));
    }

    let finalDmg = rawDmg * scale;
    let clampedBySafetyValve = false;

    if (isBossTarget && bossMaxHp > 0) {
      const isHeart = bossId === 'reliquary_heart';
      const maxHitPct = isFinisherWindow ? 0.05 : isHeart ? 0.032 : 0.04;
      const cap = Math.max(1, bossMaxHp * maxHitPct);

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
  t: number;
  duration: number;
  skipUnlockedAt: number;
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

  if (pulse > 0.05 && !dim) {
    g.fillStyle = sym.glow + '38';
    g.beginPath();
    g.arc(0, 0, r * (1.28 + pulse * 0.25), 0, Math.PI * 2);
    g.fill();
  }

  g.lineWidth = Math.max(1.5, size * 0.12);
  g.strokeStyle = '#07131a';
  g.fillStyle = sym.color;

  if (symId === 'fracture') {
    // 6th Secret Symbol — Severed Mirror (twin offset diamond halves split by a golden dimensional rift)
    g.fillStyle = '#ff5cd6';
    g.beginPath();
    g.moveTo(-r * 0.14, -r * 0.9);
    g.lineTo(-r * 0.88, -r * 0.04);
    g.lineTo(-r * 0.14, r * 0.84);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#ffd166';
    g.beginPath();
    g.moveTo(r * 0.16, -r * 0.84);
    g.lineTo(r * 0.9, r * 0.04);
    g.lineTo(r * 0.16, r * 0.9);
    g.closePath();
    g.fill();
    g.stroke();
    g.strokeStyle = '#ffffff';
    g.lineWidth = Math.max(1.2, size * 0.08);
    g.beginPath();
    g.moveTo(r * 0.24, -r * 0.92);
    g.lineTo(-r * 0.24, r * 0.92);
    g.stroke();
  } else if (symId === 'crescent') {
    if (pulse > 0.15 && !dim) {
      // Diegetic current ripple beneath Crescent
      g.strokeStyle = 'rgba(110, 231, 255, 0.5)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-r * 1.1, r * 1.05);
      g.quadraticCurveTo(0, r * (0.8 + pulse * 0.25), r * 1.1, r * 1.05);
      g.stroke();
      g.strokeStyle = '#07131a';
      g.lineWidth = Math.max(1.5, size * 0.12);
    }
    g.beginPath();
    g.arc(0, 0, r * 0.86, 0.35 * Math.PI, 1.65 * Math.PI, false);
    g.arc(r * 0.34, 0, r * 0.66, 1.52 * Math.PI, 0.48 * Math.PI, true);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (symId === 'chalice') {
    if (pulse > 0.15 && !dim) {
      // Diegetic still-water pool ellipse beneath Chalice
      g.fillStyle = 'rgba(167, 139, 250, 0.32)';
      g.beginPath();
      g.ellipse(0, r * 1.08, r * 0.95, r * 0.26, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = sym.color;
    }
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
    if (pulse > 0.15 && !dim) {
      // Diegetic resonant acoustic ring around Toll Bell
      g.strokeStyle = 'rgba(248, 113, 113, 0.45)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(0, 0, r * (1.05 + pulse * 0.4), 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = '#07131a';
      g.lineWidth = Math.max(1.5, size * 0.12);
    }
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

  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, pal.bgTop);
  grad.addColorStop(0.58, pal.bgMid);
  grad.addColorStop(1, pal.bgBot);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // Far parallax cathedral cistern arches (monumental scale)
  const archSpan = 160;
  const parallaxX = Math.floor(cam * 0.2);
  const startIdx = Math.floor(parallaxX / archSpan) - 1;
  const endIdx = startIdx + Math.ceil(W / archSpan) + 3;

  for (let i = startIdx; i <= endIdx; i++) {
    const ax = i * archSpan - parallaxX;
    g.fillStyle = pal.stoneDark;
    g.fillRect(Math.round(ax), 0, 24, H);
    g.fillStyle = pal.stoneMid;
    g.fillRect(Math.round(ax + 3), 0, 16, H);
    g.fillStyle = pal.bronze + '88';
    g.fillRect(Math.round(ax + 1), 46 - Math.round(camY * 0.14), 22, 3);
    g.fillRect(Math.round(ax + 1), 138 - Math.round(camY * 0.14), 22, 3);

    g.strokeStyle = pal.stoneLight + '66';
    g.lineWidth = 6;
    g.beginPath();
    g.arc(ax + archSpan * 0.5 + 12, 86 - camY * 0.16, archSpan * 0.48, Math.PI, 0, false);
    g.stroke();

    if (((i % 2) + 2) % 2 === 0) {
      const rx = ax + archSpan * 0.5 + 12;
      const ry = 88 - camY * 0.16;
      const pulse = 0.28 + 0.16 * Math.sin(t * 1.8 + i * 1.3);
      g.strokeStyle = pal.glyphGlow;
      g.globalAlpha = pulse;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(rx, ry, 15, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.moveTo(rx, ry - 10);
      g.lineTo(rx + 9, ry);
      g.lineTo(rx, ry + 10);
      g.lineTo(rx - 9, ry);
      g.closePath();
      g.stroke();
      g.globalAlpha = 1;
    }

    // Pass B: Stage-specific monumental far-parallax silhouettes
    if (layout.stage === 1 && ((i % 2) + 2) % 2 === 1) {
      // Colossal drowned cathedral statue silhouette holding a pouring urn
      const sx = Math.round(ax + archSpan * 0.5 + 10);
      const sy = Math.round(H * 0.34 - camY * 0.12);
      g.fillStyle = 'rgba(4, 14, 22, 0.52)';
      g.beginPath();
      g.arc(sx, sy - 26, 13, 0, Math.PI * 2); // bowed hood
      g.fill();
      g.fillRect(sx - 20, sy - 14, 40, H - sy + 20); // draped torso/robe
      g.fillStyle = 'rgba(125, 211, 252, 0.14)';
      g.fillRect(sx - 2, sy + 12, 4, H - sy); // falling tear-stream from urn
    } else if (layout.stage === 3) {
      // Soaring endless nave with carved whispering stone faces between arches
      const fx = Math.round(ax + archSpan * 0.5 + 12);
      const fy2 = Math.round(132 - camY * 0.14);
      g.fillStyle = 'rgba(9, 18, 28, 0.62)';
      g.beginPath();
      g.ellipse(fx, fy2, 16, 26, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(167, 139, 250, 0.18)';
      g.fillRect(fx - 7, fy2 - 6, 4, 2);
      g.fillRect(fx + 3, fy2 - 6, 4, 2);
      g.fillRect(fx - 4, fy2 + 8, 8, 3); // open whispering mouth
    } else if (layout.stage === 5) {
      // Swaying hanging iron cages suspended from distant broken aqueduct arches over the void
      const cx2 = Math.round(ax + archSpan * 0.5 + 12);
      const sway = Math.sin(t * 1.15 + i * 1.7) * 5;
      const chainLen = 68 + (((i * 29) % 44) + 44) % 44;
      g.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(cx2, 0);
      g.lineTo(cx2 + sway, chainLen);
      g.stroke();
      g.strokeStyle = 'rgba(100, 116, 139, 0.34)';
      g.strokeRect(Math.round(cx2 + sway - 9), chainLen, 18, 26);
      g.beginPath();
      g.moveTo(cx2 + sway - 3, chainLen);
      g.lineTo(cx2 + sway - 3, chainLen + 26);
      g.moveTo(cx2 + sway + 3, chainLen);
      g.lineTo(cx2 + sway + 3, chainLen + 26);
      g.stroke();
    }
  }

  if (layout.stage === 6) {
    const hx = W * 0.5 - (cam - layout.ww * 0.35) * 0.08;
    const hy = H * 0.4;
    const glowR = 92 + Math.sin(t * 2.4) * 12;
    const rg = g.createRadialGradient(hx, hy, 8, hx, hy, glowR);
    rg.addColorStop(0, 'rgba(251, 191, 36, 0.3)');
    rg.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(hx, hy, glowR, 0, Math.PI * 2);
    g.fill();
    // Vast ribbed bone-and-salt cathedral dome overhead in parallax
    g.strokeStyle = 'rgba(226, 232, 240, 0.12)';
    g.lineWidth = 5;
    for (let rib = 0; rib < 4; rib++) {
      g.beginPath();
      g.arc(hx, H * 0.88, 135 + rib * 48, Math.PI * 1.06, Math.PI * 1.94, false);
      g.stroke();
    }
  } else if (layout.stage === 3) {
    g.fillStyle = 'rgba(2, 8, 14, 0.58)';
    g.fillRect(0, 0, W, 28);
  } else if (layout.stage === 5) {
    const voidG = g.createLinearGradient(0, H * 0.52, 0, H);
    voidG.addColorStop(0, 'rgba(0,0,0,0)');
    voidG.addColorStop(1, 'rgba(0,0,0,0.96)');
    g.fillStyle = voidG;
    g.fillRect(0, Math.floor(H * 0.52), W, Math.ceil(H * 0.48));
  }

  g.fillStyle = pal.glyphGlow;
  for (let m = 0; m < 22; m++) {
    const mx = (((m * 89 + t * (4 + (m % 3) * 2) - cam * 0.3) % (W + 20)) + W + 20) % (W + 20) - 10;
    const my = (((m * 57 - t * (5 + (m % 4)) + Math.sin(t + m) * 8) % H) + H) % H;
    g.globalAlpha = 0.16 + (m % 3) * 0.08;
    g.fillRect(Math.round(mx), Math.round(my), 2, 2);
  }
  g.globalAlpha = 1;

  const fogG = g.createLinearGradient(0, H * 0.48, 0, H);
  fogG.addColorStop(0, 'rgba(0,0,0,0)');
  fogG.addColorStop(1, pal.fogColor);
  g.globalAlpha = pal.fogAlpha;
  g.fillStyle = fogG;
  g.fillRect(0, Math.floor(H * 0.48), W, Math.ceil(H * 0.52));
  g.globalAlpha = 1;
}

/** Draw world-space Cistern masonry floors, walls, platforms, moving lifts, geysers & dynamic arena states */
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
  const arenaPhase = cr?.arenaPhase || 1;

  // Overhead carved stone cornice & bronze ceiling trim
  g.fillStyle = pal.stoneDark;
  g.fillRect(0, 0, ww, 14);
  g.fillStyle = pal.bronze;
  g.fillRect(0, 13, ww, 2);

  // Stage-specific world-space architectural props BEHIND entities
  if (layout.stage === 1) {
    for (let gx = 420; gx < ww - 200; gx += 1160) {
      g.fillStyle = '#07141b';
      g.fillRect(gx, 48, 72, fy - 48);
      g.strokeStyle = pal.bronze;
      g.lineWidth = 3;
      g.strokeRect(gx + 1, 49, 70, fy - 50);
      for (let gy = 72; gy < fy - 12; gy += 28) {
        g.fillStyle = pal.stoneLight;
        g.fillRect(gx + 8, gy, 56, 5);
      }
      g.fillStyle = 'rgba(125, 211, 252, 0.25)';
      for (let d = 0; d < 4; d++) {
        const dx = gx + 14 + d * 14;
        const dy = 74 + ((t * 62 + d * 47) % Math.max(40, fy - 96));
        g.fillRect(dx, Math.round(dy), 2, 20);
      }
    }
  } else if (layout.stage === 2 && layout.isBossSegment) {
    // Giant Iron Floodgate God-Mask + Heavy Anchor Chains + Outer Side Sluice Channels
    const doorX = ww * 0.5 - 165;
    g.fillStyle = '#08151d';
    g.fillRect(doorX, 52, 330, fy - 52);
    g.strokeStyle = pal.bronze;
    g.lineWidth = 4;
    g.strokeRect(doorX, 52, 330, fy - 52);
    // Colossal Iron Floodgate God-Mask embossed on the sluice door
    const gmx = ww * 0.5;
    const gmy = 166;
    g.fillStyle = '#132530';
    g.beginPath();
    g.moveTo(gmx - 68, gmy - 54);
    g.lineTo(gmx + 68, gmy - 54);
    g.lineTo(gmx + 52, gmy + 58);
    g.lineTo(gmx, gmy + 78);
    g.lineTo(gmx - 52, gmy + 58);
    g.closePath();
    g.fill();
    g.strokeStyle = pal.bronzeBright + 'aa';
    g.lineWidth = 2.5;
    g.stroke();
    // Glowing slotted god-mask eyes
    const eyeGlow = arenaPhase >= 2 ? '#fbbf24' : '#38bdf8';
    g.fillStyle = eyeGlow;
    g.fillRect(gmx - 38, gmy - 14, 24, 6);
    g.fillRect(gmx + 14, gmy - 14, 24, 6);
    // Rotating bronze lock-wheel crown
    g.strokeStyle = pal.bronzeBright + '88';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(gmx, gmy + 26, 26, 0, Math.PI * 2);
    g.stroke();
    for (let s = 0; s < 6; s++) {
      const a = (s * Math.PI) / 3 + t * (arenaPhase >= 2 ? 0.65 : 0.14);
      g.beginPath();
      g.moveTo(gmx, gmy + 26);
      g.lineTo(gmx + Math.cos(a) * 26, gmy + 26 + Math.sin(a) * 26);
      g.stroke();
    }
    // Heavy vertical anchor chains flanking the floodgate
    for (const cxChain of [doorX - 38, doorX + 368]) {
      g.strokeStyle = pal.bronze + '99';
      g.lineWidth = 4;
      g.setLineDash([7, 5]);
      g.beginPath();
      g.moveTo(cxChain, 14);
      g.lineTo(cxChain, fy);
      g.stroke();
      g.setLineDash([]);
    }
    // Carved stone deposit alcoves set directly into the masonry behind depositories
    for (const dep of cr?.depositories || []) {
      g.fillStyle = '#09161e';
      g.fillRect(Math.round(dep.x - 24), Math.round(dep.y - 68), 48, 68);
      g.strokeStyle = pal.bronze;
      g.lineWidth = 2;
      g.strokeRect(Math.round(dep.x - 24), Math.round(dep.y - 68), 48, 68);
    }
    // Phase 2+ open side sluice waterfalls on outer thirds!
    if (arenaPhase >= 2) {
      const sluices = [40, ww - 1640];
      for (const sx of sluices) {
        g.fillStyle = 'rgba(14, 116, 144, 0.28)';
        g.fillRect(sx, fy - 86, 1600, 86);
        g.fillStyle = 'rgba(125, 211, 252, 0.55)';
        g.fillRect(sx, fy - 86, 1600, 4);
      }
    }
  } else if (layout.stage === 3) {
    g.fillStyle = '#040d13';
    g.fillRect(0, 0, ww, 30);
    g.fillStyle = pal.bronze;
    g.fillRect(0, 30, ww, 2);
    for (const sp of layout.statueSpots || []) {
      const cone = g.createLinearGradient(sp.x, 32, sp.x, fy);
      cone.addColorStop(0, 'rgba(167, 139, 250, 0.24)');
      cone.addColorStop(1, 'rgba(56, 189, 248, 0.04)');
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(sp.x - 22, 32);
      g.lineTo(sp.x + 22, 32);
      g.lineTo(sp.x + 76, fy);
      g.lineTo(sp.x - 76, fy);
      g.closePath();
      g.fill();
    }
  } else if (layout.stage === 4) {
    for (let mx = 480; mx < ww - 300; mx += 920) {
      // Monumental arched silver mirror monoliths
      g.fillStyle = 'rgba(148, 197, 232, 0.11)';
      g.fillRect(mx - 44, 62, 88, fy - 62);
      g.strokeStyle = 'rgba(192, 132, 252, 0.42)';
      g.lineWidth = 2.5;
      g.strokeRect(mx - 44, 62, 88, fy - 62);
      g.strokeStyle = 'rgba(255,255,255,0.16)';
      g.beginPath();
      g.moveTo(mx - 30, 120);
      g.lineTo(mx + 28, 84);
      g.moveTo(mx - 26, 210);
      g.lineTo(mx + 32, 174);
      g.stroke();
    }
    // Stage 4 Mirror Basin: Zone Divider Markers & Sunken Mirror Floor Basins
    if (layout.isBossSegment) {
      g.fillStyle = 'rgba(56, 189, 248, 0.08)';
      g.fillRect(40, fy - 120, 1960, 120);
      g.fillStyle = 'rgba(232, 121, 249, 0.08)';
      g.fillRect(4400, fy - 120, 2160, 120);
      // Cycle C sunken mirror floor flood!
      if (arenaPhase >= 3) {
        g.fillStyle = 'rgba(59, 7, 100, 0.52)';
        g.fillRect(32, fy - 78, ww - 64, 78);
        g.fillStyle = '#e879f9';
        g.fillRect(32, fy - 78, ww - 64, 4);
      }
    }
  } else if (layout.stage === 6 && layout.isBossSegment) {
    const cx = ww * 0.5;
    const hPhase = cr?.heartPhase || 1;
    const closingAmt = cr?.coreRelic?.carried ? 0.55 + Math.sin(t * 2.2) * 0.08 : hPhase >= 3 ? 0.28 : 0;
    // Vast ribbed bone-and-salt cathedral dome enclosing the Heart!
    for (let rib = 0; rib < 7; rib++) {
      const rRad = 180 + rib * 58 - closingAmt * 42;
      g.strokeStyle = rib % 2 === 0 ? 'rgba(226, 232, 240, 0.24)' : 'rgba(240, 196, 92, 0.26)';
      g.lineWidth = rib % 2 === 0 ? 5 : 3;
      g.beginPath();
      g.arc(cx, fy - 150, Math.max(90, rRad), Math.PI * (0.98 + closingAmt * 0.14), Math.PI * (2.02 - closingAmt * 0.14), false);
      g.stroke();
    }
    // Salt-encrusted cathedral buttress pillars flanking the central Heart
    for (let px = 600; px < ww - 400; px += 960) {
      g.fillStyle = 'rgba(226, 232, 240, 0.09)';
      g.fillRect(px - 18, 22, 36, fy - 22);
      g.fillStyle = 'rgba(251, 191, 36, 0.16)';
      g.fillRect(px - 20, fy - 42, 40, 42);
    }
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

  // Main Ground Floor or Stage 5 Void Chasm
  if (layout.hasFloorChasm) {
    const leftW = layout.chasmMinX || 256;
    const rightX = layout.chasmMaxX || ww - 320;
    drawCisternMasonryBlock(g, 0, 368, leftW, wh - 368 + 70, pal);
    drawCisternMasonryBlock(g, rightX, 356, ww - rightX, wh - 356 + 70, pal);

    g.fillStyle = '#010306';
    g.fillRect(leftW, 396, rightX - leftW, wh - 396 + 70);
    const vg = g.createLinearGradient(0, 390, 0, 460);
    vg.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.96)');
    g.fillStyle = vg;
    g.fillRect(leftW, 390, rightX - leftW, 70);
  } else {
    drawCisternMasonryBlock(g, 0, fy, ww, wh - fy + 80, pal);
    // Shallow reflective floor water plane (Stages 1, 3, 4, 6) with subtle animated mirror shimmer!
    const isMirrorStage = layout.stage === 4;
    const sheenAlpha = isMirrorStage ? 0.42 : layout.stage === 1 || layout.stage === 3 ? 0.28 : 0.18;
    g.fillStyle = isMirrorStage ? `rgba(192, 132, 252, ${sheenAlpha})` : `rgba(125, 211, 252, ${sheenAlpha})`;
    g.fillRect(32, fy, ww - 64, isMirrorStage ? 5 : 4);
    g.fillStyle = isMirrorStage ? 'rgba(224, 242, 254, 0.28)' : 'rgba(186, 230, 253, 0.16)';
    for (let rx = 64 + Math.round((t * 22) % 90); rx < ww - 90; rx += 90) {
      g.fillRect(rx, fy + 1, 26, 1);
    }
  }

  // Brine Geysers (periodic hazardous vertical steam jets!)
  if (layout.geysers?.length) {
    for (const gz of layout.geysers) {
      const cyc = ((t + gz.phase) % gz.period) / gz.period;
      // Vent nozzle
      g.fillStyle = pal.bronze;
      g.fillRect(Math.round(gz.x - 10), Math.round(gz.y - 6), 20, 8);
      if (cyc > 0.62 && cyc < 0.78) {
        // Telegraph warning bubbles
        g.fillStyle = 'rgba(251, 191, 36, 0.55)';
        g.fillRect(Math.round(gz.x - 12), Math.round(gz.y - 16), 24, 10);
      } else if (cyc >= 0.78) {
        // Erupting pressurized brine pillar
        const jetGrad = g.createLinearGradient(gz.x, gz.y, gz.x, gz.y - gz.h);
        jetGrad.addColorStop(0, 'rgba(125, 211, 252, 0.85)');
        jetGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.55)');
        jetGrad.addColorStop(1, 'rgba(224, 242, 254, 0.15)');
        g.fillStyle = jetGrad;
        g.fillRect(Math.round(gz.x - 14), Math.round(gz.y - gz.h), 28, gz.h);
      }
    }
  }

  // Bespoke Bronze-Trimmed Cistern Platforms, Crumbling Stones & Oscillating Counterweight Lifts
  for (const p of plats) {
    if (p.collapsed) continue;
    const px = Math.round(p.x);
    const py = Math.round(p.y);
    const pw = Math.round(p.w);
    const ph = Math.max(8, Math.round(p.h || 12));

    const spanInfo =
      layout.stage === 5 && Array.isArray(cr?.spanPlats)
        ? cr.spanPlats.find((sp: any) => Math.abs(sp.x - p.x) < 2 && Math.abs(sp.y - p.y) < 2)
        : null;

    if (p.moveAxis) {
      // Counterweight bronze chain suspended from ceiling
      g.strokeStyle = pal.bronzeBright + '77';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(px + 10, 14);
      g.lineTo(px + 10, py);
      g.moveTo(px + pw - 10, 14);
      g.lineTo(px + pw - 10, py);
      g.stroke();
    } else if (!layout.hasFloorChasm && py < fy - 6 && !p.collapseAtPhase) {
      const supH = fy - (py + ph);
      if (supH > 4) {
        const pillars = pw >= 150 ? [px + 16, px + pw - 22] : [px + Math.round(pw * 0.5) - 3];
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

    const shakeX = spanInfo && spanInfo.state === 'cracking' ? Math.round(Math.sin(t * 48) * 2.5) : 0;
    const isTwinsStateCSafe =
      layout.stage === 4 &&
      layout.isBossSegment &&
      cr?.twinsArenaState === 'C' &&
      Boolean(p.safeFromFlood) &&
      px < 6560;
    const safePulse = isTwinsStateCSafe ? 0.52 + 0.32 * Math.sin(t * 3.1 + px * 0.008) : 0;

    if (isTwinsStateCSafe) {
      g.save();
      const sg = g.createLinearGradient(0, py - 14, 0, py + 4);
      sg.addColorStop(0, 'rgba(103, 232, 249, 0)');
      sg.addColorStop(1, `rgba(103, 232, 249, ${(0.24 * safePulse).toFixed(3)})`);
      g.fillStyle = sg;
      g.fillRect(px - 4, py - 14, pw + 8, 16);
      g.restore();
    }

    g.fillStyle = spanInfo && spanInfo.state === 'cracking' ? '#451a1f' : p.moveAxis ? '#1d3748' : pal.stoneMid;
    g.fillRect(px + shakeX, py, pw, ph);
    g.fillStyle =
      spanInfo && spanInfo.state === 'cracking'
        ? '#f87171'
        : isTwinsStateCSafe
          ? `rgba(165, 243, 252, ${(0.72 + 0.25 * safePulse).toFixed(3)})`
          : p.moveAxis
            ? '#fbbf24'
            : pal.stoneLight;
    g.fillRect(px + shakeX, py, pw, 3);
    g.strokeStyle =
      spanInfo && spanInfo.state === 'cracking'
        ? '#fca5a5'
        : isTwinsStateCSafe
          ? '#67e8f9'
          : pal.bronze;
    g.lineWidth = 1;
    g.strokeRect(px + shakeX + 0.5, py + 0.5, pw - 1, ph - 1);

    g.fillStyle = spanInfo && spanInfo.state === 'cracking' ? '#fef08a' : isTwinsStateCSafe ? '#a5f3fc' : pal.glyphGlow + 'aa';
    for (let rx = px + 14; rx < px + pw - 12; rx += 28) {
      g.fillRect(rx + shakeX, py + 4, 4, 2);
    }

    // Practice-hints-only platform labels (strictly hidden in live raid play!)
    if (p.label && cr?.practice && cr?.practiceHints) {
      g.save();
      g.font = 'bold 8px monospace';
      g.textAlign = 'center';
      g.fillStyle = 'rgba(226, 232, 240, 0.58)';
      g.fillText(p.label, px + pw * 0.5, py - 5);
      g.restore();
    }
  }

  // Stage 4 Masonry Divider Wall between Main Mirror Basin (0..6560) and Side Reflection Wing (6680..8500)
  if (layout.stage === 4 && layout.isBossSegment && ww > 7000) {
    drawCisternMasonryBlock(g, 6560, 0, 120, wh + 40, pal);
    g.fillStyle = 'rgba(192, 132, 252, 0.14)';
    g.fillRect(6680, 0, ww - 6680, fy);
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

  const rowH = 14;
  const colW = 38;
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
  maxLives: number,
  showPracticeHints = false
): void {
  const t = wipe.t;
  const dur = wipe.duration || 3.2;

  g.save();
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

  if (t < 0.7) {
    const p = (t - 0.35) / 0.35;
    g.fillStyle = `rgba(3, 14, 20, ${0.52 + p * 0.34})`;
    g.fillRect(0, 0, W, H);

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

  g.fillStyle = '#071821';
  g.fillRect(cx, cy, cw, ch);
  g.fillStyle = '#0d2a38';
  g.fillRect(cx + 2, cy + 2, cw - 4, 34);
  g.strokeStyle = '#d4a84f';
  g.lineWidth = 2;
  g.strokeRect(cx + 1, cy + 1, cw - 2, ch - 2);
  g.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  g.lineWidth = 1;
  g.strokeRect(cx + 4.5, cy + 4.5, cw - 9, ch - 9);

  g.font = 'bold 9px monospace';
  g.textAlign = 'left';
  g.fillStyle = '#7dd3fc';
  g.fillText(wipe.stageName.toUpperCase(), cx + 12, cy + 15);

  g.textAlign = 'right';
  g.fillStyle = '#d4a84f';
  g.fillText(`WIPES THIS RUN: ${wipe.wipesThisRun}`, cx + cw - 12, cy + 15);

  g.textAlign = 'center';
  g.font = 'bold 12px monospace';
  g.fillStyle = wipe.isDisconnectHalt ? '#fbbf24' : '#f87171';
  g.fillText(
    wipe.isDisconnectHalt ? 'ENCOUNTER SAFELY HALTED · 0 LIVES LOST' : 'ENCOUNTER WIPE · 0 LIVES LOST',
    W / 2,
    cy + 30
  );

  g.font = 'bold 9px monospace';
  g.fillStyle = '#fef3c7';
  const reasonLine = wipe.reason.length > 64 ? wipe.reason.slice(0, 62) + '…' : wipe.reason;
  g.fillText(reasonLine, W / 2, cy + 48);

  g.fillStyle = 'rgba(212, 168, 79, 0.35)';
  g.fillRect(cx + 16, cy + 54, cw - 32, 1);

  const rows = wipe.stats.slice(0, 5);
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
    g.fillText(row.value, rx + 166, ry);
  });

  const lifeY = cy + 124;
  g.fillStyle = 'rgba(13, 42, 56, 0.85)';
  g.fillRect(cx + 16, lifeY - 9, cw - 32, 16);
  g.textAlign = 'center';
  g.font = 'bold 8px monospace';
  const hearts = maxLives >= 99 ? '∞ SOFTCORE' : '♥ '.repeat(Math.max(1, Math.min(6, maxLives))).trim();
  g.fillStyle = '#54d17a';
  g.fillText(`LIVES INTACT: ${hearts}  ·  CHECKPOINT RESTORED`, W / 2, lifeY + 2);

  g.font = 'italic 8px monospace';
  g.fillStyle = '#cbd5e1';
  g.fillText(`“${wipe.flavor}”`, W / 2, cy + 146);

  if (showPracticeHints && wipe.coachingTip && !wipe.isDisconnectHalt) {
    g.font = 'bold 8px monospace';
    g.fillStyle = '#38bdf8';
    const tip = wipe.coachingTip.length > 68 ? wipe.coachingTip.slice(0, 66) + '…' : wipe.coachingTip;
    g.fillText(`PRACTICE HINT: ${tip}`, W / 2, cy + 160);
  }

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
