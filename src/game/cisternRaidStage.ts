/**
 * Gear & Grave — The Cistern Reliquary Dedicated Multi-Segment Raid Stage Layouts,
 * Hardened Adaptive Raid Attenuation, Bespoke Cistern Architecture & 3.2s Wipe Beat UI.
 *
 * Pit-of-Heresy-scale multi-screen zones (4,000–8,000px per combat segment, 15,600px crossing,
 * 30,000px+ full expedition stretch), linked segment transitions, evolving boss arenas,
 * randomized secret side chambers, and zoomed-out wide vistas (0.74–0.80).
 */

import { CISTERN_SYMBOLS, type CisternSymbolId } from './raidAndTriumphs';

export type CisternPlatformArch = 'terrace' | 'step' | 'bridge' | 'catwalk' | 'remnant' | 'lift';

export interface CisternPlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  tier?: 'low' | 'mid' | 'high';
  /** Architectural structure type — replaces generic floating platform strips */
  arch?: CisternPlatformArch;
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

export interface CisternBasinDef {
  x: number;
  w: number;
  depth?: number;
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
  basins?: CisternBasinDef[];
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
   DETERMINISTIC CRYPT MASONRY & AQUEDUCT BUILDERS
   ============================================================================ */

function buildWalls(ww: number, wh: number): CisternSolidDef[] {
  return [
    { x: 0, y: 0, w: 32, h: wh, kind: 'wall' },
    { x: ww - 32, y: 0, w: 32, h: wh, kind: 'wall' }
  ];
}

function buildSpanSegment(
  id: string,
  name: string,
  subtitle: string,
  difficulty: 1 | 2 | 3,
  nextSegmentId?: string
): CisternSegmentDef {
  const ww = 3200;
  const wh = 500;
  const floorY = 448;
  const spanPlats: CisternSpanDef[] = [];
  const platforms: CisternPlatformDef[] = [
    // Entry stone aqueduct abutment (solid masonry into the abyss)
    { x: 0, y: 368, w: 240, h: 16, tier: 'low', arch: 'terrace', safeFromFlood: true, label: 'SAFE LANDING' },
    // Mid-span viaduct pier seal terrace (solid stone pier into abyss)
    { x: 1420, y: 344, w: 320, h: 16, tier: 'mid', arch: 'terrace', safeFromFlood: true, label: 'MID-SPAN SEAL' },
    // Far sanctum stone abutment
    { x: 2880, y: 356, w: 320, h: 16, tier: 'low', arch: 'terrace', safeFromFlood: true, label: nextSegmentId ? 'CHECKPOINT LANDING' : 'SANCTUM LANDING' }
  ];
  const huskSpots: { x: number; y: number }[] = [];
  const geysers: CisternGeyserDef[] = [];

  const crumbleSec = difficulty === 1 ? 1.55 : difficulty === 2 ? 1.4 : 1.28;

  // First half: x = 285 -> 1360
  let cx = 285;
  let idx = 0;
  while (cx < 1330) {
    const waveY = 358 - Math.round(Math.sin(idx * 0.95 + difficulty) * 44) - (idx % 3 === 1 ? 24 : 0);
    if (idx % 3 === 2) {
      // Oscillating bronze counterweight lift cage
      platforms.push({
        x: cx,
        y: waveY,
        w: 112,
        h: 14,
        tier: 'mid',
        arch: 'lift',
        safeFromFlood: true,
        moveAxis: difficulty >= 2 && idx % 6 === 5 ? 'x' : 'y',
        moveAmp: difficulty === 1 ? 38 : 52,
        moveSpeed: 1.6 + difficulty * 0.28,
        movePhase: idx * 1.1
      });
    } else {
      const w = difficulty === 3 ? 104 : 114;
      spanPlats.push({ x: cx, y: waveY, w, h: 14, crumbleSec });
      if (idx % 3 === 1) {
        huskSpots.push({ x: cx + Math.round(w * 0.5), y: waveY - 2 });
      }
    }
    if (idx % 2 === 0) {
      geysers.push({ x: cx + 130, y: floorY - 6, h: 195 + difficulty * 18, period: 3.0 - difficulty * 0.22, phase: idx * 0.7 });
    }
    cx += 170 + (idx % 2) * 16;
    idx++;
  }

  // Upper ruined aqueduct arch route above mid-span on Span 2
  let sideVault: CisternSideVaultDef | undefined;
  if (difficulty === 2) {
    platforms.push({ x: 1240, y: 246, w: 150, h: 14, tier: 'high', arch: 'remnant', safeFromFlood: true });
    platforms.push({ x: 1440, y: 186, w: 280, h: 14, tier: 'high', arch: 'bridge', safeFromFlood: true, label: 'HIDDEN SPAN VAULT' });
    platforms.push({ x: 1760, y: 246, w: 150, h: 14, tier: 'high', arch: 'remnant', safeFromFlood: true });
    sideVault = {
      doorX: 2940,
      doorY: 356,
      keyX: 1580,
      keyY: 186,
      kind: 'relic_shrine',
      label: 'Span Seal Key'
    };
  }

  // Second half: x = 1800 -> 2820
  cx = 1800;
  while (cx < 2760) {
    const waveY = 352 - Math.round(Math.cos(idx * 0.9 + difficulty) * 48) - (idx % 3 === 0 ? 20 : 0);
    if (idx % 3 === 1) {
      platforms.push({
        x: cx,
        y: waveY,
        w: 108,
        h: 14,
        tier: 'high',
        arch: 'lift',
        safeFromFlood: true,
        moveAxis: idx % 2 === 0 ? 'x' : 'y',
        moveAmp: 44 + difficulty * 8,
        moveSpeed: 1.72 + difficulty * 0.32,
        movePhase: idx * 0.9
      });
    } else {
      const w = difficulty === 3 ? 98 : 110;
      spanPlats.push({ x: cx, y: waveY, w, h: 14, crumbleSec });
      if (idx % 2 === 0) {
        huskSpots.push({ x: cx + Math.round(w * 0.5), y: waveY - 2 });
      }
    }
    if (idx % 2 === 1) {
      geysers.push({ x: cx + 126, y: floorY - 6, h: 210 + difficulty * 18, period: 2.8 - difficulty * 0.2, phase: idx * 0.55 });
    }
    cx += 172 + (idx % 2) * 14;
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
    chasmMinX: 236,
    chasmMaxX: 2880,
    killPlaneY: 432,
    spawnX: 105,
    spawnY: 368,
    leashMinX: 44,
    leashMaxX: ww - 44,
    gateX: 3040,
    gateY: 356,
    portalLabel: nextSegmentId ? 'NEXT AQUEDUCT SPAN [E]' : 'ENTER HEART SANCTUARY [E]',
    holdPlateX: 1580,
    holdPlateY: 344,
    spanPlats,
    huskSpots,
    geysers,
    sideVault,
    platforms,
    solids: buildWalls(ww, wh),
    cameraZoom: 0.78
  };
}

/* ============================================================================
   STAGE DEFINITIONS — COMPACT CRYPT MASONRY & BUILT STONE ARCHITECTURE
   ============================================================================ */

const STAGE_1_MAIN: CisternSegmentDef = {
  id: 'seg_gate',
  name: 'Stage I — The Drowned Gate',
  subtitle: 'Flooded Cathedral Terraces · Sluice Braziers & High Crown Vault',
  ww: 3400,
  wh: 540,
  floorY: 486,
  hasFloorChasm: false,
  killPlaneY: 580,
  spawnX: 110,
  spawnY: 486,
  leashMinX: 44,
  leashMaxX: 3356,
  gateX: 3260,
  gateY: 486,
  brazierSpots: [
    { x: 740, y: 360 },
    { x: 1700, y: 242 },
    { x: 2660, y: 346 }
  ],
  basins: [
    { x: 960, w: 320, depth: 18 },
    { x: 2120, w: 320, depth: 18 }
  ],
  sideVault: {
    doorX: 3160,
    doorY: 486,
    keyX: 1700,
    keyY: 136,
    kind: 'valve_lock',
    label: 'High Crown Sluice Key'
  },
  platforms: [
    // West stepped cathedral bastion rising from floor to West Sluice Dais
    { x: 240, y: 428, w: 260, h: 14, tier: 'low', arch: 'step' },
    { x: 480, y: 360, w: 460, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true, label: 'WEST SLUICE DAIS' },
    // Vaulted stone aqueduct bridge spanning the West Brine Basin
    { x: 960, y: 382, w: 320, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    // Central grand ziggurat rising to Crown Sluice Balcony (solid masonry down to floor)
    { x: 1290, y: 316, w: 240, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    { x: 1490, y: 242, w: 420, h: 14, tier: 'high', arch: 'terrace', safeFromFlood: true, label: 'CROWN SLUICE BALCONY' },
    { x: 1870, y: 316, w: 240, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    // Vaulted stone aqueduct bridge spanning the East Brine Basin
    { x: 2120, y: 382, w: 320, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    // East stepped cathedral bastion rising to East Sluice Dais
    { x: 2440, y: 346, w: 460, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true, label: 'EAST SLUICE DAIS' },
    { x: 2880, y: 416, w: 240, h: 14, tier: 'low', arch: 'step' },
    // High choir-loft access catwalks + vaulted Crown Key Bridge
    { x: 1240, y: 192, w: 240, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    { x: 1540, y: 136, w: 320, h: 14, tier: 'high', arch: 'bridge', safeFromFlood: true, label: 'SECRET SLUICE VAULT' },
    { x: 1920, y: 192, w: 240, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true }
  ],
  solids: buildWalls(3400, 540),
  cameraZoom: 0.72
};

const STAGE_2_APPROACH: CisternSegmentDef = {
  id: 'seg_approach',
  name: 'Stage II-A — Floodgate Approach Hall',
  subtitle: 'Sluice Vanguard · Claim the Floodgate Key to Unseal Thalassar’s Arena',
  nextSegmentId: 'seg_arena',
  ww: 2400,
  wh: 500,
  floorY: 446,
  hasFloorChasm: false,
  killPlaneY: 540,
  spawnX: 110,
  spawnY: 446,
  leashMinX: 44,
  leashMaxX: 2356,
  gateX: 2260,
  gateY: 446,
  portalLabel: 'ENTER FLOODGATE ARENA [E]',
  basins: [
    { x: 640, w: 300, depth: 16 },
    { x: 1460, w: 300, depth: 16 }
  ],
  sideVault: {
    doorX: 2170,
    doorY: 446,
    keyX: 1200,
    keyY: 224,
    kind: 'key_puzzle',
    label: 'Floodgate Seal Key'
  },
  platforms: [
    { x: 260, y: 378, w: 320, h: 14, tier: 'low', arch: 'terrace' },
    { x: 640, y: 342, w: 300, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 960, y: 294, w: 220, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    { x: 1040, y: 224, w: 320, h: 14, tier: 'high', arch: 'terrace', safeFromFlood: true, label: 'APPROACH KEY SHRINE' },
    { x: 1220, y: 294, w: 220, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    { x: 1460, y: 342, w: 300, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 1800, y: 378, w: 300, h: 14, tier: 'low', arch: 'terrace' }
  ],
  solids: buildWalls(2400, 500),
  cameraZoom: 0.78
};

const STAGE_2_ARENA: CisternSegmentDef = {
  id: 'seg_arena',
  name: 'Stage II — Thalassar, The Gate Warden',
  subtitle: 'Grand Floodgate Chamber · Evolving Sluice Lanes & Echo Depositories',
  isBossSegment: true,
  ww: 3400,
  wh: 540,
  floorY: 486,
  hasFloorChasm: false,
  killPlaneY: 580,
  spawnX: 140,
  spawnY: 486,
  pullLineX: 520,
  bossSpawnX: 2560,
  bossSpawnY: 486,
  leashMinX: 54,
  leashMaxX: 3346,
  gateX: 3260,
  gateY: 486,
  conduitPlateX: 1700,
  conduitPlateY: 486,
  pillarSpots: [
    { x: 720, y: 348 },
    { x: 1700, y: 268 },
    { x: 2680, y: 348 }
  ],
  depositorySpots: [
    { x: 1080, y: 486 },
    { x: 1700, y: 486 },
    { x: 2320, y: 486 }
  ],
  basins: [
    { x: 920, w: 360, depth: 16 },
    { x: 2120, w: 360, depth: 16 }
  ],
  platforms: [
    // West stepped floodgate bastion (solid stone masonry)
    { x: 240, y: 416, w: 280, h: 14, tier: 'low', arch: 'step', safeFromFlood: true },
    { x: 520, y: 348, w: 400, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true, label: 'WEST ECHO DAIS' },
    // West vaulted inner sluice bridge
    { x: 980, y: 336, w: 360, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    // Central Crown Floodgate Catwalk (collapses on Phase 3 <= 38% HP!)
    { x: 1440, y: 268, w: 520, h: 14, tier: 'high', arch: 'catwalk', safeFromFlood: true, label: 'CROWN FLOODGATE CATWALK', collapseAtPhase: 3 },
    // Permanent high iron service catwalks flanking center collapse
    { x: 1120, y: 212, w: 260, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    { x: 2020, y: 212, w: 260, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    // East vaulted inner sluice bridge
    { x: 2060, y: 336, w: 360, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    // East stepped floodgate bastion
    { x: 2480, y: 348, w: 400, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true, label: 'EAST ECHO DAIS' },
    { x: 2880, y: 416, w: 280, h: 14, tier: 'low', arch: 'step', safeFromFlood: true }
  ],
  solids: buildWalls(3400, 540),
  cameraZoom: 0.76
};

const STAGE_3_MAIN: CisternSegmentDef = {
  id: 'seg_gallery',
  name: 'Stage III — The Whispering Gallery',
  subtitle: 'Statue Nave · Echo Memory Stele · 6 Statues',
  ww: 4200,
  wh: 480,
  floorY: 426,
  hasFloorChasm: false,
  killPlaneY: 520,
  spawnX: 110,
  spawnY: 426,
  steleX: 260,
  leashMinX: 44,
  leashMaxX: 4156,
  gateX: 4060,
  gateY: 426,
  statueSpots: [
    { x: 720, y: 426 },
    { x: 1300, y: 426 },
    { x: 1880, y: 426 },
    { x: 2460, y: 426 },
    { x: 3040, y: 426 },
    { x: 3620, y: 426 }
  ],
  basins: [
    { x: 920, w: 260, depth: 16 },
    { x: 2080, w: 260, depth: 16 },
    { x: 3240, w: 260, depth: 16 }
  ],
  sideVault: {
    doorX: 3960,
    doorY: 426,
    keyX: 2160,
    keyY: 202,
    kind: 'relic_shrine',
    label: 'Gallery Resonance Key'
  },
  geysers: [
    { x: 1050, y: 420, h: 168, period: 3.3, phase: 0.2 },
    { x: 1620, y: 420, h: 168, period: 3.1, phase: 1.4 },
    { x: 2210, y: 420, h: 168, period: 3.2, phase: 2.3 },
    { x: 2780, y: 420, h: 168, period: 3.0, phase: 0.8 },
    { x: 3370, y: 420, h: 168, period: 2.9, phase: 1.9 }
  ],
  platforms: [
    { x: 420, y: 348, w: 320, h: 14, tier: 'low', arch: 'terrace' },
    { x: 900, y: 342, w: 300, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 1440, y: 312, w: 320, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    { x: 1760, y: 248, w: 240, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    { x: 2000, y: 202, w: 320, h: 14, tier: 'high', arch: 'bridge', safeFromFlood: true, label: 'HIDDEN GALLERY VAULT' },
    { x: 2320, y: 248, w: 240, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    { x: 2620, y: 312, w: 320, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    { x: 3200, y: 342, w: 300, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 3560, y: 348, w: 320, h: 14, tier: 'low', arch: 'terrace' }
  ],
  solids: buildWalls(4200, 480),
  cameraZoom: 0.78
};

const STAGE_4_CAUSEWAY: CisternSegmentDef = {
  id: 'seg_causeway',
  name: 'Stage IV-A — Mirror Entry Causeway',
  subtitle: 'Reflective Basalt Causeway · Looking-Glass Husks & Basin Key Vault',
  nextSegmentId: 'seg_arena',
  ww: 2200,
  wh: 480,
  floorY: 426,
  hasFloorChasm: false,
  killPlaneY: 520,
  spawnX: 110,
  spawnY: 426,
  leashMinX: 44,
  leashMaxX: 2156,
  gateX: 2060,
  gateY: 426,
  portalLabel: 'ENTER MIRROR BASIN [E]',
  basins: [
    { x: 540, w: 300, depth: 16 },
    { x: 1360, w: 300, depth: 16 }
  ],
  sideVault: {
    doorX: 1970,
    doorY: 426,
    keyX: 1100,
    keyY: 208,
    kind: 'valve_lock',
    label: 'Basin Mirror Key'
  },
  platforms: [
    { x: 240, y: 356, w: 260, h: 14, tier: 'low', arch: 'terrace' },
    { x: 540, y: 332, w: 300, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 860, y: 274, w: 220, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    { x: 940, y: 208, w: 320, h: 14, tier: 'high', arch: 'terrace', safeFromFlood: true, label: 'CAUSEWAY KEY ALCOVE' },
    { x: 1120, y: 274, w: 220, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    { x: 1360, y: 332, w: 300, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 1700, y: 356, w: 260, h: 14, tier: 'low', arch: 'terrace' }
  ],
  solids: buildWalls(2200, 480),
  cameraZoom: 0.78
};

const STAGE_4_ARENA: CisternSegmentDef = {
  id: 'seg_arena',
  name: 'Stage IV — Vespera & Nyx, The Twin Refractions',
  subtitle: 'The Mirror Basin',
  isBossSegment: true,
  ww: 4400,
  wh: 540,
  floorY: 486,
  hasFloorChasm: false,
  killPlaneY: 580,
  spawnX: 140,
  spawnY: 486,
  pullLineX: 540,
  bossSpawnX: 2180,
  bossSpawnY: 486,
  leashMinX: 54,
  leashMaxX: 2940,
  gateX: 2880,
  gateY: 486,
  wingPortalX: 1500,
  wingPortalY: 362,
  basins: [
    { x: 640, w: 460, depth: 18 },
    { x: 1860, w: 460, depth: 18 }
  ],
  geysers: [
    // Enclosed Side Reflection Wing geysers (x > 3120)
    { x: 3540, y: 480, h: 170, period: 3.0, phase: 0.4 },
    { x: 3920, y: 480, h: 170, period: 2.8, phase: 1.7 }
  ],
  platforms: [
    // West Basin Stepped Sanctuary
    { x: 220, y: 416, w: 280, h: 14, tier: 'low', arch: 'step', safeFromFlood: true },
    { x: 480, y: 360, w: 380, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true },
    // West Mirror Arch toward Center Iris
    { x: 920, y: 342, w: 340, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    // Center Stone Iris Dais (monumental solid octagonal masonry plinth)
    { x: 1280, y: 362, w: 440, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true },
    // East Mirror Arch toward East Refraction Terrace
    { x: 1760, y: 342, w: 340, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    // East Refraction Terrace
    { x: 2140, y: 360, w: 420, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true },
    { x: 2560, y: 416, w: 260, h: 14, tier: 'low', arch: 'step', safeFromFlood: true },
    // High State-C mirror iron-and-glass catwalks (gameplay-critical flood refuge & high Refraction Basin)
    { x: 740, y: 258, w: 380, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    { x: 1260, y: 258, w: 480, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    { x: 1880, y: 258, w: 380, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    // Enclosed Side Reflection Wing (x = 3120..4400) — compact stepped obsidian masonry
    { x: 3340, y: 406, w: 260, h: 14, tier: 'low', arch: 'step', safeFromFlood: true },
    { x: 3620, y: 348, w: 320, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true },
    { x: 3960, y: 406, w: 260, h: 14, tier: 'low', arch: 'step', safeFromFlood: true }
  ],
  solids: [
    ...buildWalls(4400, 540),
    // Full-height carved cistern wall separating Main Basin (0..3000) from Side Reflection Wing (3120..4400)
    { x: 3000, y: 0, w: 120, h: 540, kind: 'wall' }
  ],
  cameraZoom: 0.76
};

const STAGE_4_WING: CisternSegmentDef = {
  id: 'seg_wing',
  name: 'Stage IV-B — Side Reflection Wing',
  subtitle: 'The Second Glass',
  isSideWing: true,
  returnSegmentId: 'seg_arena',
  ww: 2400,
  wh: 480,
  floorY: 426,
  hasFloorChasm: false,
  killPlaneY: 520,
  spawnX: 120,
  spawnY: 426,
  leashMinX: 44,
  leashMaxX: 2356,
  conduitX: 1960,
  conduitY: 312,
  gateX: 2220,
  gateY: 426,
  portalLabel: '[E]',
  basins: [
    { x: 640, w: 300, depth: 16 },
    { x: 1420, w: 300, depth: 16 }
  ],
  geysers: [
    { x: 780, y: 420, h: 175, period: 2.9, phase: 0.3 },
    { x: 1560, y: 420, h: 175, period: 2.7, phase: 1.5 }
  ],
  platforms: [
    { x: 320, y: 356, w: 320, h: 14, tier: 'low', arch: 'terrace', safeFromFlood: true },
    { x: 660, y: 332, w: 280, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 980, y: 308, w: 380, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true },
    { x: 1440, y: 332, w: 280, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    { x: 1760, y: 312, w: 420, h: 14, tier: 'high', arch: 'terrace', safeFromFlood: true }
  ],
  solids: buildWalls(2400, 480),
  cameraZoom: 0.78
};

const STAGE_5_HEART_APPROACH: CisternSegmentDef = {
  id: 'seg_span1',
  name: 'Stage V — The Heart Approach',
  subtitle: 'The Long Nave · Distant Heart Light',
  ww: 2400,
  wh: 780,
  floorY: 390,
  hasFloorChasm: false,
  killPlaneY: 820,
  spawnX: 140,
  spawnY: 390,
  leashMinX: 44,
  leashMaxX: 2356,
  gateX: 2290,
  gateY: 390,
  portalLabel: 'ENTER THE HEART CATHEDRAL [E]',
  basins: [],
  geysers: [],
  platforms: [
    { x: 50, y: 260, w: 260, h: 14, tier: 'low', arch: 'terrace', safeFromFlood: true },
    { x: 350, y: 278, w: 1660, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    { x: 2050, y: 260, w: 300, h: 14, tier: 'high', arch: 'terrace', safeFromFlood: true }
  ],
  solids: buildWalls(2400, 780),
  cameraZoom: 0.68
};

const STAGE_5_SPAN_1 = buildSpanSegment(
  'seg_span1',
  'Stage V-A — First Aqueduct Span',
  'Abyss Crossing · Crumbling Stones · Counterweight Lifts & Mid-Span Seal',
  1,
  'seg_span2'
);

const STAGE_5_SPAN_2 = buildSpanSegment(
  'seg_span2',
  'Stage V-B — Central Viaduct Span',
  'High Abyss · Looking-Glass Husks · Brine Geysers & Upper Secret Vault Key',
  2,
  'seg_span3'
);

const STAGE_5_SPAN_3 = buildSpanSegment(
  'seg_span3',
  'Stage V-C — Sanctum Keystone Span',
  'Final Crossing · Rapid Crumble · Moving Lifts & Heart Gate',
  3
);

const STAGE_6_OUTER: CisternSegmentDef = {
  id: 'seg_outer',
  name: 'Stage VI-A — Outer Reliquary Ring',
  subtitle: 'Break the Golden Seal Shrine to Enter the Core Pit Sanctuary',
  nextSegmentId: 'seg_arena',
  ww: 2200,
  wh: 500,
  floorY: 446,
  hasFloorChasm: false,
  killPlaneY: 540,
  spawnX: 110,
  spawnY: 446,
  leashMinX: 44,
  leashMaxX: 2156,
  gateX: 2060,
  gateY: 446,
  portalLabel: 'ENTER CORE PIT SANCTUARY [E]',
  basins: [
    { x: 540, w: 300, depth: 16 },
    { x: 1360, w: 300, depth: 16 }
  ],
  sideVault: {
    doorX: 1970,
    doorY: 446,
    keyX: 1100,
    keyY: 214,
    kind: 'key_puzzle',
    label: 'Heart Sanctuary Seal Key'
  },
  platforms: [
    { x: 240, y: 368, w: 280, h: 14, tier: 'low', arch: 'terrace' },
    { x: 540, y: 340, w: 300, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 860, y: 284, w: 220, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    { x: 940, y: 214, w: 320, h: 14, tier: 'high', arch: 'terrace', safeFromFlood: true, label: 'OUTER SEAL SHRINE' },
    { x: 1120, y: 284, w: 220, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    { x: 1360, y: 340, w: 300, h: 14, tier: 'low', arch: 'bridge', safeFromFlood: true },
    { x: 1700, y: 368, w: 260, h: 14, tier: 'low', arch: 'terrace' }
  ],
  solids: buildWalls(2200, 500),
  cameraZoom: 0.78
};

const STAGE_6_ARENA: CisternSegmentDef = {
  id: 'seg_arena',
  name: 'Stage VI — The Heart of the Cistern',
  subtitle: 'Core Pit Sanctuary · Stepped Sanctuary Plinths · Apex Dais & Relic Run',
  isBossSegment: true,
  ww: 3400,
  wh: 580,
  floorY: 524,
  hasFloorChasm: false,
  killPlaneY: 620,
  spawnX: 140,
  spawnY: 524,
  pullLineX: 520,
  bossSpawnX: 1700,
  bossSpawnY: 524,
  leashMinX: 54,
  leashMaxX: 3346,
  gateX: 3260,
  gateY: 524,
  pedestalX: 3020,
  pillarSpots: [
    { x: 640, y: 378 },
    { x: 1700, y: 268 },
    { x: 2760, y: 378 }
  ],
  basins: [
    { x: 860, w: 340, depth: 20 },
    { x: 2200, w: 340, depth: 20 }
  ],
  platforms: [
    // West stepped core-pit plinths (safe during P2 flood surges)
    { x: 220, y: 448, w: 240, h: 14, tier: 'low', arch: 'step', safeFromFlood: true },
    { x: 460, y: 378, w: 360, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true, label: 'WEST ECHO ISLAND' },
    // West vaulted sanctuary span & inner dais
    { x: 860, y: 338, w: 340, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    { x: 1220, y: 332, w: 260, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    // Central Apex Heart Dais (monumental tiered altar masonry)
    { x: 1460, y: 268, w: 480, h: 14, tier: 'high', arch: 'terrace', safeFromFlood: true, label: 'APEX HEART DAIS' },
    // East inner dais & vaulted span
    { x: 1920, y: 332, w: 260, h: 14, tier: 'mid', arch: 'step', safeFromFlood: true },
    { x: 2200, y: 338, w: 340, h: 14, tier: 'mid', arch: 'bridge', safeFromFlood: true },
    // East stepped core-pit plinths & Sealing Pedestal Terrace
    { x: 2580, y: 378, w: 360, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true, label: 'EAST ECHO ISLAND' },
    { x: 2920, y: 422, w: 360, h: 14, tier: 'mid', arch: 'terrace', safeFromFlood: true, label: 'SEALING PEDESTAL TERRACE' },
    // High iron relic catwalks (gameplay-critical Phase 3 orbiting core chases)
    { x: 760, y: 212, w: 320, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    { x: 1380, y: 192, w: 640, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true },
    { x: 2320, y: 212, w: 320, h: 12, tier: 'high', arch: 'catwalk', safeFromFlood: true }
  ],
  solids: buildWalls(3400, 580),
  cameraZoom: 0.76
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
    ...STAGE_2_ARENA,
    stage: 2,
    code: 'II',
    shortName: 'Thalassar, The Gate Warden',
    kind: 'boss',
    segments: [STAGE_2_ARENA, STAGE_2_APPROACH],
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
    ...STAGE_5_HEART_APPROACH,
    stage: 5,
    code: 'V',
    shortName: 'The Heart Approach',
    kind: 'gauntlet',
    segments: [STAGE_5_HEART_APPROACH],
    palette: {
      bgTop: '#02060a',
      bgMid: '#051018',
      bgBot: '#02070c',
      stoneDark: '#0a161e',
      stoneMid: '#142936',
      stoneLight: '#244557',
      bronze: '#7d6134',
      bronzeBright: '#cfa652',
      glyphGlow: '#fde68a',
      fogColor: '#02080e',
      fogAlpha: 0.36,
      waterTint: 'rgba(2, 6, 12, 0.92)',
      waterCrest: '#fde68a'
    },
    wipeFlavor: 'Silence carries farther than iron.',
    coachingTip: 'Walk the long nave toward the distant Heart light.'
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
  postDmg: number;
}

/**
 * Local per-client Adaptive Raid Boss Attenuation tracker.
 * - Under target DPS => scale = 1.00 (100% full damage, no per-hit crush).
 * - Over target DPS => gentle monotonic soft ceiling: max(0.40, 1 / (over ^ 0.35)).
 * - Rolling 1.5s window over post-scale damage so dropping DPS recovers to 1.00 rapidly.
 * - Anti-one-shot safety valve stays generous (~9-10% boss max HP) under 1.25x target,
 *   tightening to ~5.5-6% only when clearly exceeding 1.25x target DPS.
 * - Non-boss adds (isBossTarget = false) ALWAYS take 100% unattenuated damage.
 */
export class RaidAttenuationTracker {
  private readonly windowSec = 1.5;
  private samples: DamageSample[] = [];
  private lastScale = 1.0;
  private lastRecentDps = 0;
  private lastTargetDps = 265_000;
  private frameStamp = -1;
  private frameBossDmg = new Map<string, number>();

  public reset(): void {
    this.samples = [];
    this.lastScale = 1.0;
    this.lastRecentDps = 0;
    this.frameStamp = -1;
    this.frameBossDmg.clear();
  }

  public getLastDebug(nowSec?: number): { scale: number; recentDps: number; targetDps: number } {
    if (typeof nowSec === 'number' && this.samples.length > 0) {
      const cutoff = nowSec - this.windowSec;
      while (this.samples.length > 0 && this.samples[0].t < cutoff) {
        this.samples.shift();
      }
      if (this.samples.length === 0) {
        this.lastRecentDps = 0;
        this.lastScale = 1.0;
      } else {
        let sum = 0;
        for (let i = 0; i < this.samples.length; i++) sum += this.samples[i].postDmg;
        this.lastRecentDps = sum / this.windowSec;
        if (this.lastRecentDps <= this.lastTargetDps) {
          this.lastScale = 1.0;
        }
      }
    }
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

    // Non-boss trash/adds/tethers/pillars NEVER receive raid boss attenuation
    if (!isBossTarget) {
      return {
        finalDmg: rawDmg,
        scale: 1.0,
        recentDps: this.lastRecentDps,
        targetDps: this.lastTargetDps,
        clampedBySafetyValve: false
      };
    }

    const cutoff = nowSec - this.windowSec;
    while (this.samples.length > 0 && this.samples[0].t < cutoff) {
      this.samples.shift();
    }

    let sum = 0;
    for (let i = 0; i < this.samples.length; i++) sum += this.samples[i].postDmg;
    const recentDps = sum / this.windowSec;

    const soloTarget = RAID_BOSS_TARGET_DPS[bossId] || 265_000;
    const effParty = Math.max(1, Math.min(4, Math.round(partySize || 1)));
    const targetDps = soloTarget * (1 + (effParty - 1) * 0.7);

    // Power sets the primary band; RaidAttenuationTracker acts ONLY as a mild outlier compression
    // for extreme infinite proc chains (never double-nerfing normal high-Power builds).
    const floor = isMinion ? 0.58 : 0.55;
    let scale = 1.0;
    if (recentDps > targetDps * 1.15) {
      const over = recentDps / (targetDps * 1.15);
      scale = Math.max(floor, 1 / Math.pow(over, 0.26));
    }

    let finalDmg = rawDmg * scale;
    let clampedBySafetyValve = false;

    if (bossMaxHp > 0) {
      const isHeart = bossId === 'reliquary_heart';
      const clearlyOverTarget = recentDps > targetDps * 1.25;
      const maxHitPct = clearlyOverTarget
        ? isFinisherWindow
          ? 0.08
          : isHeart
            ? 0.055
            : 0.06
        : isFinisherWindow
          ? 0.12
          : isHeart
            ? 0.09
            : 0.10;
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

    // Record post-scale damage so dropping DPS lets recentDps & scale recover smoothly to 1.00
    this.samples.push({ t: nowSec, postDmg: Math.max(0, finalDmg) });
    const updatedDps = (sum + Math.max(0, finalDmg)) / this.windowSec;

    this.lastScale = scale;
    this.lastRecentDps = updatedDps;
    this.lastTargetDps = targetDps;

    return {
      finalDmg: Math.max(0, finalDmg),
      scale,
      recentDps: updatedDps,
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
   BESPOKE CISTERN RELIQUARY CRYPT & MACHINE ARCHITECTURE RENDERER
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

  // 1. Deep abyssal crypt gradient (darker upper vault for dramatic chiaroscuro)
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#02060a');
  grad.addColorStop(0.28, pal.bgTop);
  grad.addColorStop(0.68, pal.bgMid);
  grad.addColorStop(1, pal.bgBot);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // 2. Far-parallax monumental receding cathedral columns & ribbed stone vaults (0.18x)
  const archSpan = 176;
  const parallaxX = Math.floor(cam * 0.18);
  const startIdx = Math.floor(parallaxX / archSpan) - 1;
  const endIdx = startIdx + Math.ceil(W / archSpan) + 3;

  for (let i = startIdx; i <= endIdx; i++) {
    const ax = Math.round(i * archSpan - parallaxX);
    // Monumental fluted column body
    g.fillStyle = pal.stoneDark;
    g.fillRect(ax, 0, 30, H);
    g.fillStyle = pal.stoneMid;
    g.fillRect(ax + 4, 0, 18, H);
    // Fluted vertical relief shadows
    g.fillStyle = 'rgba(0, 0, 0, 0.36)';
    g.fillRect(ax + 8, 0, 3, H);
    g.fillRect(ax + 16, 0, 3, H);
    // Oxidized bronze capital & tie-bands
    g.fillStyle = pal.bronze + '88';
    g.fillRect(ax - 2, 52 - Math.round(camY * 0.12), 34, 4);
    g.fillRect(ax + 1, 146 - Math.round(camY * 0.12), 28, 3);
    g.fillRect(ax + 1, 248 - Math.round(camY * 0.12), 28, 3);

    // Pointed gothic crypt vault arch between columns
    const midX = ax + archSpan * 0.5 + 15;
    const archY = 92 - camY * 0.14;
    g.strokeStyle = pal.stoneLight + '55';
    g.lineWidth = 7;
    g.beginPath();
    g.arc(midX, archY, archSpan * 0.48, Math.PI, 0, false);
    g.stroke();
    g.strokeStyle = pal.bronze + '33';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(midX, archY, archSpan * 0.44, Math.PI, 0, false);
    g.stroke();

    // Recessed carved stone rose / Cistern glyph relief in alternating bays
    if (((i % 2) + 2) % 2 === 0) {
      const rx = midX;
      const ry = 98 - camY * 0.14;
      const pulse = 0.22 + 0.14 * Math.sin(t * 1.6 + i * 1.3);
      g.strokeStyle = pal.stoneLight + '40';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(rx, ry, 20, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = pal.glyphGlow;
      g.globalAlpha = pulse;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(rx, ry, 13, 0, Math.PI * 2);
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

    // Stage-specific monumental far-parallax silhouettes
    if (layout.stage === 1 && ((i % 2) + 2) % 2 === 1) {
      // Colossal drowned cathedral urn-bearer statue silhouette weeping into the basin
      const sx = Math.round(midX);
      const sy = Math.round(H * 0.34 - camY * 0.1);
      g.fillStyle = 'rgba(3, 11, 18, 0.65)';
      g.beginPath();
      g.arc(sx, sy - 26, 14, 0, Math.PI * 2);
      g.fill();
      g.fillRect(sx - 22, sy - 14, 44, H - sy + 24);
      g.fillStyle = pal.bronze + '44';
      g.fillRect(sx - 12, sy + 2, 24, 12);
      g.fillStyle = 'rgba(125, 211, 252, 0.14)';
      g.fillRect(sx - 2, sy + 14, 4, H - sy);
    } else if (layout.stage === 2 && ((i % 2) + 2) % 2 === 1) {
      // Giant vertical bronze sluice-pressure cylinders & valve wheels
      const px = Math.round(midX);
      g.fillStyle = 'rgba(10, 22, 30, 0.72)';
      g.fillRect(px - 14, 0, 28, H);
      g.fillStyle = pal.bronze + '44';
      g.fillRect(px - 18, 120 - Math.round(camY * 0.12), 36, 7);
      g.fillRect(px - 18, 220 - Math.round(camY * 0.12), 36, 7);
    } else if (layout.stage === 3) {
      // Carved whispering stone relief faces recessed into the nave wall
      const fx = Math.round(midX);
      const fy2 = Math.round(138 - camY * 0.12);
      g.fillStyle = 'rgba(7, 15, 23, 0.72)';
      g.beginPath();
      g.ellipse(fx, fy2, 17, 28, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = pal.stoneLight + '38';
      g.lineWidth = 1.5;
      g.stroke();
      g.fillStyle = 'rgba(167, 139, 250, 0.22)';
      g.fillRect(fx - 7, fy2 - 6, 4, 2);
      g.fillRect(fx + 3, fy2 - 6, 4, 2);
      g.fillRect(fx - 4, fy2 + 8, 8, 3);
    } else if (layout.stage === 4 && ((i % 2) + 2) % 2 === 1) {
      // Towering fractured silver-glass cathedral lancet windows
      const mx = Math.round(midX);
      g.fillStyle = 'rgba(192, 132, 252, 0.06)';
      g.fillRect(mx - 18, 48 - Math.round(camY * 0.12), 36, H - 60);
      g.strokeStyle = 'rgba(226, 232, 240, 0.14)';
      g.lineWidth = 1.5;
      g.strokeRect(mx - 18, 48 - Math.round(camY * 0.12), 36, H - 60);
    } else if (layout.stage === 5) {
      // Distant receding aqueduct piers descending into black abyss + swaying iron gibbet cages
      const cx2 = Math.round(midX);
      const sway = Math.sin(t * 1.1 + i * 1.7) * 5;
      const chainLen = 64 + (((i * 29) % 46) + 46) % 46;
      g.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(cx2, 0);
      g.lineTo(cx2 + sway, chainLen);
      g.stroke();
      g.strokeStyle = 'rgba(100, 116, 139, 0.4)';
      g.strokeRect(Math.round(cx2 + sway - 10), chainLen, 20, 28);
      g.beginPath();
      g.moveTo(cx2 + sway - 4, chainLen);
      g.lineTo(cx2 + sway - 4, chainLen + 28);
      g.moveTo(cx2 + sway + 4, chainLen);
      g.lineTo(cx2 + sway + 4, chainLen + 28);
      g.stroke();
    }
  }

  // 3. Mid-parallax industrial crypt layer (0.34x): overhead bronze flood-pipes & hanging iron chains
  const pipeY = 38 - Math.round(camY * 0.2);
  g.fillStyle = 'rgba(12, 24, 32, 0.72)';
  g.fillRect(0, pipeY, W, 11);
  g.fillStyle = pal.bronze + '55';
  g.fillRect(0, pipeY + 1, W, 2);
  const chainSpan = 132;
  const midPar = Math.floor(cam * 0.34);
  const cStart = Math.floor(midPar / chainSpan) - 1;
  const cEnd = cStart + Math.ceil(W / chainSpan) + 2;
  for (let i = cStart; i <= cEnd; i++) {
    const cx = Math.round(i * chainSpan - midPar);
    // Pipe flange collar
    g.fillStyle = pal.bronze + '77';
    g.fillRect(cx - 4, pipeY - 2, 8, 15);
    // Swaying heavy iron chain hanging into the crypt gloom
    const len = 54 + (((i * 43) % 72) + 72) % 72;
    const sway = Math.sin(t * 0.85 + i * 1.4) * 3.5;
    g.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    g.lineWidth = 2;
    g.setLineDash([5, 3]);
    g.beginPath();
    g.moveTo(cx, pipeY + 11);
    g.lineTo(cx + sway, pipeY + 11 + len);
    g.stroke();
    g.setLineDash([]);
    // Heavy iron hook / anchor ring at chain tip
    if (((i % 3) + 3) % 3 === 0) {
      g.strokeStyle = pal.bronze + '66';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(cx + sway, pipeY + 16 + len, 5, 0, Math.PI * 2);
      g.stroke();
    }
  }

  // 4. Stage 6 Heart cathedral ribbed dome & golden abyssal halo
  if (layout.stage === 6) {
    const hx = W * 0.5 - (cam - layout.ww * 0.35) * 0.08;
    const hy = H * 0.4;
    const glowR = 104 + Math.sin(t * 2.4) * 14;
    const rg = g.createRadialGradient(hx, hy, 8, hx, hy, glowR);
    rg.addColorStop(0, 'rgba(251, 191, 36, 0.34)');
    rg.addColorStop(0.5, 'rgba(56, 189, 248, 0.16)');
    rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(hx, hy, glowR, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(226, 232, 240, 0.14)';
    g.lineWidth = 6;
    for (let rib = 0; rib < 4; rib++) {
      g.beginPath();
      g.arc(hx, H * 0.88, 138 + rib * 50, Math.PI * 1.05, Math.PI * 1.95, false);
      g.stroke();
    }
  } else if (layout.stage === 5) {
    const voidG = g.createLinearGradient(0, H * 0.5, 0, H);
    voidG.addColorStop(0, 'rgba(0,0,0,0)');
    voidG.addColorStop(1, 'rgba(0,0,0,0.97)');
    g.fillStyle = voidG;
    g.fillRect(0, Math.floor(H * 0.5), W, Math.ceil(H * 0.5));
  }

  // 5. Chiaroscuro ceiling gloom — monumental columns fade into unreachable darkness overhead
  const ceilGloom = g.createLinearGradient(0, 0, 0, H * 0.42);
  ceilGloom.addColorStop(0, 'rgba(1, 4, 8, 0.88)');
  ceilGloom.addColorStop(0.55, 'rgba(2, 7, 12, 0.42)');
  ceilGloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
  g.fillStyle = ceilGloom;
  g.fillRect(0, 0, W, Math.ceil(H * 0.42));

  // 6. Drifting salt / brine echo motes
  g.fillStyle = pal.glyphGlow;
  for (let m = 0; m < 24; m++) {
    const mx = (((m * 89 + t * (4 + (m % 3) * 2) - cam * 0.3) % (W + 20)) + W + 20) % (W + 20) - 10;
    const my = (((m * 57 - t * (5 + (m % 4)) + Math.sin(t + m) * 8) % H) + H) % H;
    g.globalAlpha = 0.15 + (m % 3) * 0.08;
    g.fillRect(Math.round(mx), Math.round(my), 2, 2);
  }
  g.globalAlpha = 1;

  // 7. Ground-hugging brine mist
  const fogG = g.createLinearGradient(0, H * 0.52, 0, H);
  fogG.addColorStop(0, 'rgba(0,0,0,0)');
  fogG.addColorStop(1, pal.fogColor);
  g.globalAlpha = pal.fogAlpha;
  g.fillStyle = fogG;
  g.fillRect(0, Math.floor(H * 0.52), W, Math.ceil(H * 0.48));
  g.globalAlpha = 1;
}

/** Draw world-space Cistern built stone masonry, vaulted bridges, midground crypt props, brine basins & lighting */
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

  // 1. Heavy carved overhead stone cornice, bronze lintel & jagged iron sluice teeth
  g.fillStyle = '#040a0f';
  g.fillRect(0, 0, ww, 16);
  g.fillStyle = pal.stoneDark;
  g.fillRect(0, 14, ww, 6);
  g.fillStyle = pal.bronze;
  g.fillRect(0, 19, ww, 2);
  // Repeating sluice-gate iron teeth & hanging drainage pipes along ceiling
  for (let tx = 180; tx < ww - 180; tx += 360) {
    g.fillStyle = pal.stoneDark;
    g.beginPath();
    g.moveTo(tx - 16, 21);
    g.lineTo(tx + 16, 21);
    g.lineTo(tx + 10, 34);
    g.lineTo(tx - 10, 34);
    g.closePath();
    g.fill();
    g.fillStyle = pal.bronze + '88';
    g.fillRect(tx - 12, 21, 24, 2);
    // Occasional hanging bronze flood-pipe or iron chain behind the path
    if (((tx / 360) | 0) % 2 === 0) {
      g.fillStyle = '#09161f';
      g.fillRect(tx - 6, 34, 12, 48);
      g.fillStyle = pal.bronze + '99';
      g.fillRect(tx - 8, 78, 16, 5);
      // Dripping brine bead from pipe mouth
      const dropY = 84 + ((t * 58 + tx) % Math.max(60, fy - 110));
      g.fillStyle = 'rgba(125, 211, 252, 0.32)';
      g.fillRect(tx - 1, Math.round(dropY), 2, 10);
    } else {
      const sway = Math.sin(t * 1.1 + tx * 0.01) * 4;
      g.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      g.lineWidth = 2.2;
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(tx, 34);
      g.lineTo(tx + sway, 128);
      g.stroke();
      g.setLineDash([]);
      // Hanging iron cage silhouette in gloom
      g.strokeStyle = 'rgba(100, 116, 139, 0.35)';
      g.lineWidth = 1.4;
      g.strokeRect(Math.round(tx + sway - 11), 128, 22, 30);
      g.beginPath();
      g.moveTo(tx + sway - 4, 128);
      g.lineTo(tx + sway - 4, 158);
      g.moveTo(tx + sway + 4, 128);
      g.lineTo(tx + sway + 4, 158);
      g.stroke();
    }
  }

  // 2. Midground carved stone wall plinths & relief alcoves anchoring the chamber depth
  if (!layout.hasFloorChasm) {
    for (let px = 380; px < ww - 320; px += 760) {
      // Recessed gothic wall buttress with plinth base
      g.fillStyle = 'rgba(6, 14, 20, 0.56)';
      g.fillRect(px - 26, 22, 52, fy - 22);
      g.fillStyle = pal.stoneDark;
      g.fillRect(px - 32, fy - 34, 64, 34);
      g.fillStyle = pal.stoneMid;
      g.fillRect(px - 28, fy - 30, 56, 4);
      g.fillStyle = pal.bronze + '66';
      g.fillRect(px - 30, fy - 35, 60, 2);
      // Carved stone relief glyph tablet set into buttress
      g.strokeStyle = pal.stoneLight + '44';
      g.lineWidth = 1.5;
      g.strokeRect(px - 16, fy - 118, 32, 68);
      g.strokeStyle = pal.glyphGlow + '33';
      g.beginPath();
      g.moveTo(px, fy - 104);
      g.lineTo(px + 9, fy - 84);
      g.lineTo(px, fy - 64);
      g.lineTo(px - 9, fy - 84);
      g.closePath();
      g.stroke();
    }
  }

  // 3. Stage-specific monumental world-space props BEHIND entities
  if (layout.stage === 1) {
    for (let gx = 420; gx < ww - 200; gx += 1160) {
      g.fillStyle = '#061118';
      g.fillRect(gx, 48, 78, fy - 48);
      g.strokeStyle = pal.bronze;
      g.lineWidth = 3;
      g.strokeRect(gx + 1, 49, 76, fy - 50);
      // Sluice gate iron portcullis bars
      for (let gy = 72; gy < fy - 12; gy += 28) {
        g.fillStyle = pal.stoneLight;
        g.fillRect(gx + 8, gy, 62, 5);
      }
      g.fillStyle = 'rgba(125, 211, 252, 0.28)';
      for (let d = 0; d < 4; d++) {
        const dx = gx + 16 + d * 15;
        const dy = 74 + ((t * 64 + d * 47) % Math.max(40, fy - 96));
        g.fillRect(dx, Math.round(dy), 2, 22);
      }
    }
  } else if (layout.stage === 2 && layout.isBossSegment) {
    // Giant Iron Floodgate God-Mask + Heavy Anchor Chains + Outer Side Sluice Channels
    const doorX = ww * 0.5 - 175;
    g.fillStyle = '#071219';
    g.fillRect(doorX, 46, 350, fy - 46);
    g.strokeStyle = pal.bronze;
    g.lineWidth = 4;
    g.strokeRect(doorX, 46, 350, fy - 46);
    // Colossal Iron Floodgate God-Mask embossed on the sluice door
    const gmx = ww * 0.5;
    const gmy = 166;
    g.fillStyle = '#11222d';
    g.beginPath();
    g.moveTo(gmx - 74, gmy - 56);
    g.lineTo(gmx + 74, gmy - 56);
    g.lineTo(gmx + 56, gmy + 60);
    g.lineTo(gmx, gmy + 82);
    g.lineTo(gmx - 56, gmy + 60);
    g.closePath();
    g.fill();
    g.strokeStyle = pal.bronzeBright + 'bb';
    g.lineWidth = 2.5;
    g.stroke();
    // Glowing slotted god-mask eyes
    const eyeGlow = arenaPhase >= 2 ? '#fbbf24' : '#38bdf8';
    g.fillStyle = eyeGlow;
    g.fillRect(gmx - 40, gmy - 14, 26, 6);
    g.fillRect(gmx + 14, gmy - 14, 26, 6);
    // Rotating bronze lock-wheel crown
    g.strokeStyle = pal.bronzeBright + '99';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(gmx, gmy + 26, 28, 0, Math.PI * 2);
    g.stroke();
    for (let s = 0; s < 6; s++) {
      const a = (s * Math.PI) / 3 + t * (arenaPhase >= 2 ? 0.68 : 0.14);
      g.beginPath();
      g.moveTo(gmx, gmy + 26);
      g.lineTo(gmx + Math.cos(a) * 28, gmy + 26 + Math.sin(a) * 28);
      g.stroke();
    }
    // Heavy vertical anchor chains flanking the floodgate
    for (const cxChain of [doorX - 40, doorX + 390]) {
      g.strokeStyle = pal.bronze + 'aa';
      g.lineWidth = 5;
      g.setLineDash([8, 5]);
      g.beginPath();
      g.moveTo(cxChain, 20);
      g.lineTo(cxChain, fy);
      g.stroke();
      g.setLineDash([]);
    }
    // Carved stone deposit alcoves set directly into the masonry behind depositories
    for (const dep of cr?.depositories || []) {
      g.fillStyle = '#08141c';
      g.fillRect(Math.round(dep.x - 26), Math.round(dep.y - 72), 52, 72);
      g.strokeStyle = pal.bronze;
      g.lineWidth = 2;
      g.strokeRect(Math.round(dep.x - 26), Math.round(dep.y - 72), 52, 72);
      // Warm focused glow inside alcove
      const dg = g.createRadialGradient(dep.x, dep.y - 34, 4, dep.x, dep.y - 34, 52);
      dg.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
      dg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = dg;
      g.fillRect(Math.round(dep.x - 54), Math.round(dep.y - 86), 108, 86);
    }
    // Phase 2+ open side sluice waterfalls on outer thirds
    if (arenaPhase >= 2) {
      const sluices = [40, ww - 1640];
      for (const sx of sluices) {
        g.fillStyle = 'rgba(14, 116, 144, 0.3)';
        g.fillRect(sx, fy - 86, 1600, 86);
        g.fillStyle = 'rgba(125, 211, 252, 0.58)';
        g.fillRect(sx, fy - 86, 1600, 4);
      }
    }
  } else if (layout.stage === 3) {
    g.fillStyle = '#030a0f';
    g.fillRect(0, 0, ww, 30);
    g.fillStyle = pal.bronze;
    g.fillRect(0, 30, ww, 2);
    // Focused cold gallery light shafts strictly illuminating the 6 Whispering Statues
    for (const sp of layout.statueSpots || []) {
      const cone = g.createLinearGradient(sp.x, 32, sp.x, fy);
      cone.addColorStop(0, 'rgba(167, 139, 250, 0.28)');
      cone.addColorStop(1, 'rgba(56, 189, 248, 0.04)');
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(sp.x - 22, 32);
      g.lineTo(sp.x + 22, 32);
      g.lineTo(sp.x + 82, fy);
      g.lineTo(sp.x - 82, fy);
      g.closePath();
      g.fill();
    }
  } else if (layout.stage === 4) {
    for (let mx = 480; mx < ww - 300; mx += 920) {
      // Monumental arched silver mirror monoliths framed in obsidian stone
      g.fillStyle = '#071019';
      g.fillRect(mx - 50, 56, 100, fy - 56);
      g.fillStyle = 'rgba(186, 230, 253, 0.13)';
      g.fillRect(mx - 42, 64, 84, fy - 64);
      g.strokeStyle = 'rgba(192, 132, 252, 0.48)';
      g.lineWidth = 2.5;
      g.strokeRect(mx - 42, 64, 84, fy - 64);
      // Diagonal mirror specular reflections
      g.strokeStyle = 'rgba(255,255,255,0.22)';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(mx - 30, 126);
      g.lineTo(mx + 28, 84);
      g.moveTo(mx - 26, 224);
      g.lineTo(mx + 32, 182);
      g.stroke();
    }
    if (layout.isBossSegment) {
      g.fillStyle = 'rgba(56, 189, 248, 0.08)';
      g.fillRect(40, fy - 120, 1960, 120);
      g.fillStyle = 'rgba(232, 121, 249, 0.08)';
      g.fillRect(4400, fy - 120, 2160, 120);
      if (arenaPhase >= 3) {
        g.fillStyle = 'rgba(59, 7, 100, 0.54)';
        g.fillRect(32, fy - 78, ww - 64, 78);
        g.fillStyle = '#e879f9';
        g.fillRect(32, fy - 78, ww - 64, 4);
      }
    }
  } else if (layout.stage === 6 && layout.isBossSegment) {
    const cx = ww * 0.5;
    const hPhase = cr?.heartPhase || 1;
    const closingAmt = cr?.coreRelic?.carried ? 0.55 + Math.sin(t * 2.2) * 0.08 : hPhase >= 3 ? 0.28 : 0;
    for (let rib = 0; rib < 7; rib++) {
      const rRad = 180 + rib * 58 - closingAmt * 42;
      g.strokeStyle = rib % 2 === 0 ? 'rgba(226, 232, 240, 0.26)' : 'rgba(240, 196, 92, 0.28)';
      g.lineWidth = rib % 2 === 0 ? 5.5 : 3;
      g.beginPath();
      g.arc(cx, fy - 150, Math.max(90, rRad), Math.PI * (0.98 + closingAmt * 0.14), Math.PI * (2.02 - closingAmt * 0.14), false);
      g.stroke();
    }
    for (let px = 600; px < ww - 400; px += 960) {
      g.fillStyle = 'rgba(226, 232, 240, 0.09)';
      g.fillRect(px - 20, 22, 40, fy - 22);
      g.fillStyle = 'rgba(251, 191, 36, 0.18)';
      g.fillRect(px - 22, fy - 44, 44, 44);
    }
  }

  // 4. Focused chiaroscuro warm pools around braziers & glyph pools around gate/conduits
  if (layout.brazierSpots?.length) {
    for (const bs of layout.brazierSpots) {
      const flicker = 0.86 + Math.sin(t * 7 + bs.x) * 0.14;
      const bg = g.createRadialGradient(bs.x, bs.y - 26, 8, bs.x, bs.y - 26, 155 * flicker);
      bg.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
      bg.addColorStop(0.5, 'rgba(234, 88, 12, 0.08)');
      bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = bg;
      g.beginPath();
      g.arc(bs.x, bs.y - 26, 155 * flicker, 0, Math.PI * 2);
      g.fill();
    }
  }

  // 5. Solid boundary walls
  for (const s of solids) {
    g.fillStyle = pal.stoneDark;
    g.fillRect(Math.round(s.x), Math.round(s.y), Math.round(s.w), Math.round(s.h));
    g.fillStyle = pal.stoneMid;
    g.fillRect(Math.round(s.x + 3), Math.round(s.y), Math.max(2, Math.round(s.w - 6)), Math.round(s.h));
    g.fillStyle = pal.bronze;
    const edgeX = s.x === 0 ? s.x + s.w - 3 : s.x;
    g.fillRect(Math.round(edgeX), Math.round(s.y), 3, Math.round(s.h));
  }

  // 6. Built Stone Terraces, Vaulted Bridges, Minimal Catwalks, Broken Remnants, Lifts & Crumbling Keystones
  // Draw taller/solid terraces & steps back-to-front (higher y last) so stepped ziggurats overlap cleanly!
  const sortedPlats = [...plats].sort((a, b) => {
    const aSolid = (a.arch === 'terrace' || a.arch === 'step') ? 0 : a.arch === 'bridge' ? 1 : 2;
    const bSolid = (b.arch === 'terrace' || b.arch === 'step') ? 0 : b.arch === 'bridge' ? 1 : 2;
    if (aSolid !== bSolid) return aSolid - bSolid;
    return (a.y || 0) - (b.y || 0);
  });

  for (const p of sortedPlats) {
    if (p.collapsed) continue;
    const px = Math.round(p.x);
    const py = Math.round(p.y);
    const pw = Math.round(p.w);
    const ph = Math.max(10, Math.round(p.h || 14));
    const arch: CisternPlatformArch | undefined = p.arch || (p.moveAxis ? 'lift' : undefined);

    const spanInfo =
      layout.stage === 5 && Array.isArray(cr?.spanPlats)
        ? cr.spanPlats.find((sp: any) => Math.abs(sp.x - p.x) < 2 && Math.abs(sp.y - p.y) < 2)
        : null;

    const isTwinsStateCSafe: boolean = Boolean(
      layout.stage === 4 &&
      layout.isBossSegment &&
      cr?.twinsArenaState === 'C' &&
      p.safeFromFlood &&
      px < 6560
    );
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

    if (spanInfo) {
      // Stage 5 fractured aqueduct keystone slab
      const cracking = spanInfo.state === 'cracking';
      const shakeX = cracking ? Math.round(Math.sin(t * 48) * 2.5) : 0;
      drawCisternKeystoneSpan(g, px + shakeX, py, pw, ph, pal, cracking);
    } else if (arch === 'lift' || p.moveAxis) {
      // Oscillating bronze counterweight hoist platform
      drawCisternCounterweightLift(g, px, py, pw, ph, pal, t);
    } else if (arch === 'terrace' || arch === 'step') {
      // Built solid ashlar masonry terrace/step grounded all the way into floorY (or chasm abyss)
      const bottomY = layout.hasFloorChasm ? wh + 60 : fy + 2;
      drawCisternTerraceMasonry(g, px, py, pw, Math.max(ph, bottomY - py), pal, arch === 'terrace', isTwinsStateCSafe, safePulse, t);
    } else if (arch === 'bridge') {
      // Vaulted stone aqueduct bridge with heavy carved piers
      const bottomY = layout.hasFloorChasm ? wh + 40 : fy + 2;
      drawCisternVaultedBridge(g, px, py, pw, bottomY - py, pal, isTwinsStateCSafe, safePulse);
    } else if (arch === 'remnant') {
      // Broken carved stone remnant ledge with jagged masonry underside
      drawCisternBrokenRemnant(g, px, py, pw, ph, pal);
    } else {
      // Gameplay-critical riveted iron/bronze service catwalk
      drawCisternIronCatwalk(g, px, py, pw, ph, pal, Boolean(p.collapseAtPhase), isTwinsStateCSafe, safePulse);
    }

    // Practice-hints-only platform labels (strictly hidden in live raid play!)
    if (p.label && cr?.practice && cr?.practiceHints) {
      g.save();
      g.font = 'bold 8px monospace';
      g.textAlign = 'center';
      g.fillStyle = 'rgba(226, 232, 240, 0.58)';
      g.fillText(p.label, px + pw * 0.5, py - 6);
      g.restore();
    }
  }

  // 7. Main Ground Floor, Sunken Brine Basins, Reflective Water Plane or Stage 5 Abyss Chasm
  if (layout.hasFloorChasm) {
    const leftW = layout.chasmMinX || 256;
    const rightX = layout.chasmMaxX || ww - 320;
    drawCisternMasonryBlock(g, 0, 368, leftW, wh - 368 + 70, pal);
    drawCisternMasonryBlock(g, rightX, 356, ww - rightX, wh - 356 + 70, pal);

    g.fillStyle = '#010306';
    g.fillRect(leftW, 396, rightX - leftW, wh - 396 + 70);
    const vg = g.createLinearGradient(0, 390, 0, 464);
    vg.addColorStop(0, 'rgba(56, 189, 248, 0.1)');
    vg.addColorStop(1, 'rgba(0, 0, 0, 0.98)');
    g.fillStyle = vg;
    g.fillRect(leftW, 390, rightX - leftW, 74);
  } else {
    drawCisternMasonryBlock(g, 0, fy, ww, wh - fy + 80, pal);

    // Recessed Sunken Brine Basins carved directly into the stone floor
    if (layout.basins?.length) {
      for (const b of layout.basins) {
        const bx = Math.round(b.x);
        const bw = Math.round(b.w);
        const bd = Math.round(b.depth || 16);
        // Dark recessed basin trough
        g.fillStyle = '#020b12';
        g.fillRect(bx, fy, bw, bd + 6);
        // Bronze curb lips at basin edges
        g.fillStyle = pal.bronzeBright;
        g.fillRect(bx - 4, fy - 2, 6, 8);
        g.fillRect(bx + bw - 2, fy - 2, 6, 8);
        // Deep reflective brine water surface inside basin
        const wg = g.createLinearGradient(bx, fy + 2, bx, fy + bd + 4);
        wg.addColorStop(0, pal.waterTint);
        wg.addColorStop(1, 'rgba(2, 12, 20, 0.92)');
        g.fillStyle = wg;
        g.fillRect(bx + 2, fy + 2, bw - 4, bd + 2);
        // Shimmering basin crest line
        g.fillStyle = pal.waterCrest + '88';
        g.fillRect(bx + 2, fy + 2, bw - 4, 2);
        g.fillStyle = 'rgba(224, 242, 254, 0.34)';
        for (let rx = bx + 16 + Math.round((t * 18) % 52); rx < bx + bw - 24; rx += 52) {
          g.fillRect(rx, fy + 4, 18, 1);
        }
      }
    }

    // Dark reflective shallow water plane across the continuous crypt floor
    const isMirrorStage = layout.stage === 4;
    const sheenAlpha = isMirrorStage ? 0.44 : layout.stage === 1 || layout.stage === 3 ? 0.3 : 0.2;
    g.fillStyle = isMirrorStage ? `rgba(192, 132, 252, ${sheenAlpha})` : `rgba(125, 211, 252, ${sheenAlpha})`;
    g.fillRect(32, fy, ww - 64, isMirrorStage ? 5 : 4);
    g.fillStyle = isMirrorStage ? 'rgba(224, 242, 254, 0.32)' : 'rgba(186, 230, 253, 0.18)';
    for (let rx = 64 + Math.round((t * 22) % 90); rx < ww - 90; rx += 90) {
      g.fillRect(rx, fy + 1, 26, 1);
    }
  }

  // 8. Brine Geysers (periodic hazardous vertical steam jets mounted in bronze floor grates)
  if (layout.geysers?.length) {
    for (const gz of layout.geysers) {
      const cyc = ((t + gz.phase) % gz.period) / gz.period;
      g.fillStyle = pal.stoneDark;
      g.fillRect(Math.round(gz.x - 14), Math.round(gz.y - 5), 28, 8);
      g.fillStyle = pal.bronze;
      g.fillRect(Math.round(gz.x - 11), Math.round(gz.y - 7), 22, 4);
      if (cyc > 0.62 && cyc < 0.78) {
        g.fillStyle = 'rgba(251, 191, 36, 0.62)';
        g.fillRect(Math.round(gz.x - 12), Math.round(gz.y - 18), 24, 12);
      } else if (cyc >= 0.78) {
        const jetGrad = g.createLinearGradient(gz.x, gz.y, gz.x, gz.y - gz.h);
        jetGrad.addColorStop(0, 'rgba(125, 211, 252, 0.88)');
        jetGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.56)');
        jetGrad.addColorStop(1, 'rgba(224, 242, 254, 0.14)');
        g.fillStyle = jetGrad;
        g.fillRect(Math.round(gz.x - 14), Math.round(gz.y - gz.h), 28, gz.h);
      }
    }
  }

  // 9. Stage 4 Masonry Divider Wall between Main Mirror Basin (0..6560) and Side Reflection Wing (6680..8500)
  if (layout.stage === 4 && layout.isBossSegment && ww > 7000) {
    drawCisternMasonryBlock(g, 6560, 0, 120, wh + 40, pal);
    g.fillStyle = 'rgba(192, 132, 252, 0.14)';
    g.fillRect(6680, 0, ww - 6680, fy);
  }
}

/** Solid carved ashlar stone terrace / stepped dais extending cleanly down to the chamber floor */
function drawCisternTerraceMasonry(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: CisternStagePalette,
  isPrimaryTerrace: boolean,
  isSafeGlow: boolean,
  safePulse: number,
  t: number
): void {
  // Base dark masonry body grounded into floor
  g.fillStyle = pal.stoneDark;
  g.fillRect(x, y, w, h);

  // Carved ashlar stone courses down the entire height (capped to visible masonry depth)
  const rowH = 16;
  const colW = 42;
  const maxDrawH = Math.min(h, 280);
  g.fillStyle = pal.stoneMid;
  for (let ry = 8; ry < maxDrawH; ry += rowH) {
    const offset = (((ry / rowH) | 0) % 2) * (colW / 2);
    for (let rx = -colW; rx < w + colW; rx += colW) {
      const bx = Math.max(x + 2, x + rx + offset);
      const bw = Math.min(x + w - 2, x + rx + offset + colW - 2) - bx;
      if (bw > 3) {
        g.fillRect(Math.round(bx), Math.round(y + ry), Math.round(bw), rowH - 2);
      }
    }
  }

  // Recessed dark arched drainage culverts carved into wide primary terraces
  if (isPrimaryTerrace && w >= 260 && h >= 68) {
    const culvertCount = w >= 460 ? 2 : 1;
    const archR = Math.min(26, Math.floor((h - 32) * 0.42));
    for (let c = 0; c < culvertCount; c++) {
      const cx = Math.round(x + (w / (culvertCount + 1)) * (c + 1));
      const archBaseY = y + h;
      const archTopY = Math.max(y + 24, archBaseY - archR * 1.9);
      g.fillStyle = '#030a0f';
      g.beginPath();
      g.arc(cx, archTopY + archR, archR, Math.PI, 0, false);
      g.lineTo(cx + archR, archBaseY);
      g.lineTo(cx - archR, archBaseY);
      g.closePath();
      g.fill();
      g.strokeStyle = pal.bronze + '88';
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, archTopY + archR, archR, Math.PI, 0, false);
      g.stroke();
      // Vertical iron sluice grate bars inside culvert
      g.fillStyle = pal.stoneLight + '66';
      for (let gx = cx - archR + 7; gx < cx + archR - 4; gx += 9) {
        g.fillRect(Math.round(gx), Math.round(archTopY + 4), 2, Math.round(archBaseY - archTopY - 4));
      }
      // Subtle water drip sheen inside culvert
      const dy = archTopY + 8 + ((t * 36 + cx) % Math.max(20, archBaseY - archTopY - 12));
      g.fillStyle = 'rgba(125, 211, 252, 0.25)';
      g.fillRect(cx - 1, Math.round(dy), 2, 8);
    }
  }

  // Vertical side bevel & bronze corner quoins
  g.fillStyle = 'rgba(0, 0, 0, 0.42)';
  g.fillRect(x, y + 6, 3, h - 6);
  g.fillRect(x + w - 3, y + 6, 3, h - 6);
  g.fillStyle = pal.bronze + '77';
  for (let qy = y + 14; qy < y + maxDrawH - 12; qy += 32) {
    g.fillRect(x, qy, 5, 4);
    g.fillRect(x + w - 5, qy, 5, 4);
  }

  // Damp waterline dark-moss stain along bottom 22px where terrace meets water floor
  if (h > 28) {
    const wg = g.createLinearGradient(0, y + h - 24, 0, y + h);
    wg.addColorStop(0, 'rgba(3, 18, 24, 0)');
    wg.addColorStop(1, 'rgba(3, 24, 30, 0.78)');
    g.fillStyle = wg;
    g.fillRect(x, y + h - 24, w, 24);
  }

  // Heavy overhanging carved stone coping & bronze trim on top walking surface
  g.fillStyle = isSafeGlow
    ? `rgba(165, 243, 252, ${(0.72 + 0.24 * safePulse).toFixed(3)})`
    : pal.stoneLight;
  g.fillRect(x - 3, y, w + 6, 5);
  g.fillStyle = isSafeGlow ? '#67e8f9' : pal.bronzeBright;
  g.fillRect(x - 2, y + 5, w + 4, 2);
  g.fillStyle = 'rgba(0, 0, 0, 0.45)';
  g.fillRect(x, y + 7, w, 3);
  // Subtle recessed glyph studs along terrace lip
  g.fillStyle = isSafeGlow ? '#a5f3fc' : pal.glyphGlow + '88';
  for (let rx = x + 20; rx < x + w - 18; rx += 42) {
    g.fillRect(rx, y + 2, 5, 2);
  }
}

/** Vaulted stone aqueduct bridge with heavy carved masonry piers grounded to the floor */
function drawCisternVaultedBridge(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  dropH: number,
  pal: CisternStagePalette,
  isSafeGlow: boolean,
  safePulse: number
): void {
  const pierW = Math.min(28, Math.max(18, Math.round(w * 0.08)));
  const deckH = 18;
  const h = Math.max(deckH + 24, dropH);

  // Heavy left and right stone piers down to floorY
  for (const px of [x + 4, x + w - pierW - 4]) {
    g.fillStyle = pal.stoneDark;
    g.fillRect(px, y + deckH - 2, pierW, h - deckH + 2);
    g.fillStyle = pal.stoneMid;
    g.fillRect(px + 3, y + deckH, pierW - 6, h - deckH);
    g.fillStyle = pal.bronze + '88';
    g.fillRect(px - 2, y + deckH + 6, pierW + 4, 3);
    g.fillRect(px - 2, y + h - 10, pierW + 4, 4);
  }

  // Vaulted stone arch spandrels under the bridge deck
  const innerL = x + 4 + pierW;
  const innerR = x + w - 4 - pierW;
  const innerW = Math.max(20, innerR - innerL);
  const archDrop = Math.min(44, Math.max(18, Math.round(h * 0.34)));

  g.fillStyle = pal.stoneDark;
  g.beginPath();
  g.moveTo(innerL, y + deckH - 2);
  g.lineTo(innerR, y + deckH - 2);
  g.lineTo(innerR, y + deckH + archDrop);
  g.quadraticCurveTo((innerL + innerR) * 0.5, y + deckH - 6, innerL, y + deckH + archDrop);
  g.closePath();
  g.fill();

  // Bronze & light-stone arch voussoir rim
  g.strokeStyle = pal.bronze + 'aa';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(innerL, y + deckH + archDrop);
  g.quadraticCurveTo((innerL + innerR) * 0.5, y + deckH - 6, innerR, y + deckH + archDrop);
  g.stroke();

  // Solid bridge deck masonry
  g.fillStyle = pal.stoneMid;
  g.fillRect(x, y, w, deckH);
  // Individual carved voussoir block joints across deck
  g.fillStyle = pal.stoneDark;
  for (let bx = x + 28; bx < x + w - 16; bx += 32) {
    g.fillRect(bx, y + 4, 2, deckH - 4);
  }
  // Top walking coping
  g.fillStyle = isSafeGlow
    ? `rgba(165, 243, 252, ${(0.72 + 0.24 * safePulse).toFixed(3)})`
    : pal.stoneLight;
  g.fillRect(x - 2, y, w + 4, 4);
  g.fillStyle = isSafeGlow ? '#67e8f9' : pal.bronzeBright;
  g.fillRect(x, y + 4, w, 2);
  g.fillStyle = pal.stoneDark;
  g.fillRect(x, y + deckH - 2, w, 2);
}

/** Riveted industrial iron-and-bronze catwalk with diagonal cross-truss (minimal overhead traversal only) */
function drawCisternIronCatwalk(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: CisternStagePalette,
  collapses: boolean,
  isSafeGlow: boolean,
  safePulse: number
): void {
  const trussH = Math.max(12, h);
  // Dark iron truss cavity
  g.fillStyle = 'rgba(6, 14, 20, 0.88)';
  g.fillRect(x, y + 3, w, trussH - 3);
  // Diagonal steel X-truss bracing
  g.strokeStyle = collapses ? 'rgba(251, 191, 36, 0.55)' : pal.bronze + '88';
  g.lineWidth = 1.4;
  g.beginPath();
  const step = 22;
  for (let tx = x + 2; tx < x + w - 6; tx += step) {
    const nx = Math.min(x + w - 2, tx + step);
    g.moveTo(tx, y + 4);
    g.lineTo(nx, y + trussH - 1);
    g.moveTo(nx, y + 4);
    g.lineTo(tx, y + trussH - 1);
  }
  g.stroke();
  // End wall/truss corbel brackets
  g.fillStyle = pal.bronze;
  g.fillRect(x, y + trussH, 8, 8);
  g.fillRect(x + w - 8, y + trussH, 8, 8);
  // Riveted iron grating top rail
  g.fillStyle = isSafeGlow
    ? `rgba(165, 243, 252, ${(0.76 + 0.22 * safePulse).toFixed(3)})`
    : collapses
      ? '#d97706'
      : pal.stoneLight;
  g.fillRect(x, y, w, 3);
  g.fillStyle = isSafeGlow ? '#67e8f9' : pal.bronzeBright;
  g.fillRect(x, y + trussH - 2, w, 2);
  // Grating rivets
  g.fillStyle = collapses ? '#fef08a' : pal.glyphGlow + '99';
  for (let rx = x + 12; rx < x + w - 10; rx += 24) {
    g.fillRect(rx, y + 1, 3, 2);
  }
}

/** Fractured carved stone remnant ledge with jagged masonry underside */
function drawCisternBrokenRemnant(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: CisternStagePalette
): void {
  g.fillStyle = pal.stoneDark;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  g.lineTo(x + w - 4, y + h + 6);
  g.lineTo(x + Math.round(w * 0.72), y + h + 18);
  g.lineTo(x + Math.round(w * 0.5), y + h + 8);
  g.lineTo(x + Math.round(w * 0.28), y + h + 22);
  g.lineTo(x + 6, y + h + 5);
  g.closePath();
  g.fill();
  g.fillStyle = pal.stoneMid;
  g.fillRect(x + 2, y + 3, w - 4, h - 2);
  g.fillStyle = pal.stoneLight;
  g.fillRect(x, y, w, 4);
  g.fillStyle = pal.bronze;
  g.fillRect(x + 4, y + 4, w - 8, 2);
}

/** Stage 5 oscillating counterweight hoist cradle suspended by twin ceiling chains & pulleys */
function drawCisternCounterweightLift(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: CisternStagePalette,
  t: number
): void {
  // Twin heavy bronze counterweight chains rising into overhead gloom
  g.strokeStyle = pal.bronzeBright + '88';
  g.lineWidth = 2.4;
  g.setLineDash([5, 3]);
  g.beginPath();
  g.moveTo(x + 11, 16);
  g.lineTo(x + 11, y);
  g.moveTo(x + w - 11, 16);
  g.lineTo(x + w - 11, y);
  g.stroke();
  g.setLineDash([]);

  // Overhead pulley sheaves attached to lift corners
  for (const sx of [x + 11, x + w - 11]) {
    g.fillStyle = pal.stoneDark;
    g.beginPath();
    g.arc(sx, y - 4, 6, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = pal.bronzeBright;
    g.lineWidth = 1.6;
    g.stroke();
  }

  // Cast-iron lift cradle with diagonal underside carriage
  g.fillStyle = '#132a38';
  g.fillRect(x, y, w, h);
  g.fillStyle = '#fbbf24';
  g.fillRect(x, y, w, 3);
  g.strokeStyle = pal.bronzeBright;
  g.lineWidth = 1.4;
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  // Glowing amber counterweight studs
  const pulse = 0.65 + 0.35 * Math.sin(t * 4.5 + x * 0.02);
  g.fillStyle = `rgba(251, 191, 36, ${pulse.toFixed(2)})`;
  for (let rx = x + 16; rx < x + w - 14; rx += 26) {
    g.fillRect(rx, y + 6, 5, 3);
  }
}

/** Stage 5 fractured aqueduct keystone block with glowing fault lines when cracking */
function drawCisternKeystoneSpan(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  pal: CisternStagePalette,
  cracking: boolean
): void {
  // Tapered keystone silhouette with weathered under-corbel
  g.fillStyle = cracking ? '#3b151a' : pal.stoneDark;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + w, y);
  g.lineTo(x + w - 8, y + h + 8);
  g.lineTo(x + 8, y + h + 8);
  g.closePath();
  g.fill();

  g.fillStyle = cracking ? '#5c1d24' : pal.stoneMid;
  g.fillRect(x + 3, y + 3, w - 6, h - 1);
  g.fillStyle = cracking ? '#f87171' : pal.stoneLight;
  g.fillRect(x, y, w, 3);
  g.strokeStyle = cracking ? '#fca5a5' : pal.bronze;
  g.lineWidth = 1.2;
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);

  if (cracking) {
    // Glowing crimson-amber fracture fissures splitting across the collapsing stone
    g.strokeStyle = '#fef08a';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x + w * 0.28, y + 1);
    g.lineTo(x + w * 0.36, y + h * 0.65);
    g.lineTo(x + w * 0.31, y + h + 6);
    g.moveTo(x + w * 0.68, y + 1);
    g.lineTo(x + w * 0.61, y + h * 0.7);
    g.lineTo(x + w * 0.66, y + h + 6);
    g.stroke();
  } else {
    g.fillStyle = pal.glyphGlow + '99';
    for (let rx = x + 16; rx < x + w - 14; rx += 28) {
      g.fillRect(rx, y + 5, 4, 2);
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
