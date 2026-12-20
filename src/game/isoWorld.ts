/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — 3/4 Isometric Planar Spatial Engine, Locked Biome Palettes,
 * Circle-vs-Solid Floor Physics, Obstacle Steering & Bounded 2D Arena Generators.
 *
 * Replaces 1D side-view curFloor/PLATS traversal with a unified 2D ground plane (x, y)
 * plus optional tactical hop height (z >= 0) across Hub, Sanctum, Biomes, Bosses,
 * Pinnacles, Astrolabes, Spire, Reliquary, Cistern Raid, and Live Co-op.
 */

import type { IsoElevationZone, IsoStairZone } from './isoProjectionAndLighting';

export interface WorldPos {
  x: number;
  y: number;
}

export interface IsoSolid {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Visual extrusion height in pixels (used for 3/4 wall depth & occlusion fade). */
  wallH: number;
  kind: 'wall' | 'pillar' | 'water' | 'chasm' | 'stall' | 'fence' | 'basin' | 'crate' | 'arch' | 'gate_lock';
  material?: 'stone' | 'wood' | 'metal' | 'water' | 'void' | 'brine' | 'ice';
  /** Tall walls/pillars automatically fade to translucent when an entity/telegraph is behind them. */
  occludes?: boolean;
  /** Low obstacles (water, chasms, low fences) block movement but allow projectiles over them. */
  blocksShots?: boolean;
  label?: string;
  /** Optional dynamic lock identifier for solid locked doors synced with zone exit state. */
  gateLockId?: string;
}

export interface IsoDecal {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'rug' | 'crack' | 'puddle' | 'moss' | 'mosaic' | 'planks' | 'grate' | 'sigil' | 'carpet';
  color?: string;
  alpha?: number;
  seed?: number;
}

export interface IsoProp {
  x: number;
  y: number;
  kind:
    | 'lantern'
    | 'brazier'
    | 'barrel'
    | 'crate'
    | 'bollard'
    | 'tree'
    | 'statue'
    | 'fountain'
    | 'anvil'
    | 'banner'
    | 'boat'
    | 'echo_bell'
    | 'crystal'
    | 'column_broken'
    | 'pipe_valve'
    | 'fallen_log'
    | 'standing_stone'
    | 'idol'
    | 'sarcophagus';
  color?: string;
  scale?: number;
  label?: string;
}

export interface IsoBiomePalette {
  id: string;
  voidBg: string;
  floorA: string;
  floorB: string;
  floorTrim: string;
  mortar: string;
  crack: string;
  puddle: string;
  wallTop: string;
  wallFront: string;
  wallSide: string;
  wallHighlight: string;
  accent: string;
  accentGlow: string;
  waterDeep: string;
  waterShallow: string;
  shadowTint: string;
}

export interface IsoHubNode {
  id: string;
  x: number;
  y: number;
  label: string;
  color: string;
  district?: string;
}

export interface IsoDryHarborLayout {
  ww: number;
  wh: number;
  spawn: WorldPos;
  solids: IsoSolid[];
  decals: IsoDecal[];
  props: IsoProp[];
  elevations?: IsoElevationZone[];
  stairs?: IsoStairZone[];
  nodes: Record<string, WorldPos>;
  waypoints: { id: string; label: string; x: number; y: number; col: string }[];
  districts: { name: string; x: number; y: number; col: string }[];
}

export interface IsoEndgameHubLayout {
  ww: number;
  wh: number;
  spawn: WorldPos;
  solids: IsoSolid[];
  decals: IsoDecal[];
  props: IsoProp[];
  elevations?: IsoElevationZone[];
  stairs?: IsoStairZone[];
  nodes: Record<string, WorldPos>;
  pinnaclePositions: WorldPos[];
}

export interface IsoArenaLayout {
  template:
    | 'pillared_courtyard'
    | 'cruciform_vault'
    | 'sunken_amphitheater'
    | 'twin_bridge_chasm'
    | 'cathedral_nave'
    | 'boss_hall'
    | 'cistern_chamber'
    | 'zone_graph';
  name: string;
  ww: number;
  wh: number;
  spawn: WorldPos;
  solids: IsoSolid[];
  decals: IsoDecal[];
  props: IsoProp[];
  elevations?: IsoElevationZone[];
  stairs?: IsoStairZone[];
  exits: { x: number; y: number; edge: 'left' | 'right' | 'top' | 'bottom'; kind: 'main' | 'high' | 'low' }[];
  chestSpots: WorldPos[];
  enemySpots: WorldPos[];
  rooms?: any[];
  corridors?: any[];
  actThemeId?: string;
  spiritAlcove?: {
    wall: { x: number; y: number; w: number; h: number };
    cache: WorldPos;
    interior: { x: number; y: number; w: number; h: number };
  };
}

/** Vertical squash ratio for 3/4 top-down ellipses, floor circles, and shadows. */
export const ISO_ELLIPSE_Y = 0.62;

/** Locked biome hex palettes — Rule 3.4 (every biome + Hub + Sanctum + Cistern Raid has its own palette). */
export const ISO_BIOME_PALETTES: Record<string, IsoBiomePalette> = {
  dry_harbor: {
    id: 'dry_harbor',
    voidBg: '#080e17',
    floorA: '#1d2636',
    floorB: '#18202e',
    floorTrim: '#34435c',
    mortar: '#0f1520',
    crack: '#0d121c',
    puddle: '#17445e',
    wallTop: '#5e6d88',
    wallFront: '#384358',
    wallSide: '#1c2330',
    wallHighlight: '#9eb1cf',
    accent: '#f2c14e',
    accentGlow: '#ffe599',
    waterDeep: '#0a2133',
    waterShallow: '#184763',
    shadowTint: 'rgba(4, 7, 14, 0.58)'
  },
  astrolabe_sanctum: {
    id: 'astrolabe_sanctum',
    voidBg: '#070610',
    floorA: '#161428',
    floorB: '#121022',
    floorTrim: '#383061',
    mortar: '#0a0814',
    crack: '#262048',
    puddle: '#2c1e58',
    wallTop: '#5d4f94',
    wallFront: '#342a5c',
    wallSide: '#17122e',
    wallHighlight: '#a997f5',
    accent: '#c084fc',
    accentGlow: '#e9d5ff',
    waterDeep: '#0e0922',
    waterShallow: '#24184c',
    shadowTint: 'rgba(3, 2, 10, 0.62)'
  },
  cistern_reliquary: {
    id: 'cistern_reliquary',
    voidBg: '#040b10',
    floorA: '#142228',
    floorB: '#101c22',
    floorTrim: '#2d4b57',
    mortar: '#091116',
    crack: '#0c171d',
    puddle: '#104657',
    wallTop: '#537682',
    wallFront: '#2e4650',
    wallSide: '#152228',
    wallHighlight: '#9bd2de',
    accent: '#38bdf8',
    accentGlow: '#bae6fd',
    waterDeep: '#061d28',
    waterShallow: '#124557',
    shadowTint: 'rgba(2, 7, 11, 0.66)'
  },
  cistern_stage_1: {
    // Stage I — Outer Sluice & Cryo-Brine Approach: DSC sub-zero slate + glacial cyan & signal-amber
    id: 'cistern_stage_1',
    voidBg: '#020810',
    floorA: '#132634',
    floorB: '#0f1f2b',
    floorTrim: '#2d576e',
    mortar: '#061018',
    crack: '#0a1822',
    puddle: '#124e6b',
    wallTop: '#5e889c',
    wallFront: '#2b4757',
    wallSide: '#12222c',
    wallHighlight: '#b8e8ff',
    accent: '#f59e0b',
    accentGlow: '#fde68a',
    waterDeep: '#041826',
    waterShallow: '#114d68',
    shadowTint: 'rgba(2, 7, 14, 0.66)'
  },
  cistern_stage_2: {
    // Stage II — Floodgate Conduit & Warden Hall: Heavy oxidized iron-bronze foundry + caustic brine + furnace orange
    id: 'cistern_stage_2',
    voidBg: '#050608',
    floorA: '#1d1a18',
    floorB: '#151312',
    floorTrim: '#63482d',
    mortar: '#0a0908',
    crack: '#14100d',
    puddle: '#124a4a',
    wallTop: '#85623e',
    wallFront: '#473220',
    wallSide: '#21160d',
    wallHighlight: '#dfa96d',
    accent: '#2dd4bf',
    accentGlow: '#99f6e4',
    waterDeep: '#061d20',
    waterShallow: '#144d4f',
    shadowTint: 'rgba(4, 4, 6, 0.74)'
  },
  cistern_stage_3: {
    // Stage III — Whispering Gallery: Vow brutalist sepulchral obsidian-indigo + silver-amethyst reliefs
    id: 'cistern_stage_3',
    voidBg: '#05040c',
    floorA: '#1d1b2c',
    floorB: '#161422',
    floorTrim: '#524975',
    mortar: '#090814',
    crack: '#151226',
    puddle: '#292054',
    wallTop: '#7f78a6',
    wallFront: '#433d5e',
    wallSide: '#1e1b30',
    wallHighlight: '#dcd4ff',
    accent: '#c084fc',
    accentGlow: '#f3e8ff',
    waterDeep: '#0c081e',
    waterShallow: '#271e52',
    shadowTint: 'rgba(4, 3, 12, 0.72)'
  },
  cistern_stage_4: {
    // Stage IV — Mirror Causeway & Twin Sanctum: Ultra-dark obsidian mirror-glass + dual glacial/magenta chiaroscuro
    id: 'cistern_stage_4',
    voidBg: '#030308',
    floorA: '#0e1120',
    floorB: '#090b16',
    floorTrim: '#3d5185',
    mortar: '#05060e',
    crack: '#1d274a',
    puddle: '#1b2b57',
    wallTop: '#5b71a6',
    wallFront: '#283457',
    wallSide: '#101526',
    wallHighlight: '#b8d0ff',
    accent: '#e879f9',
    accentGlow: '#fae8ff',
    waterDeep: '#060a1c',
    waterShallow: '#192a5c',
    shadowTint: 'rgba(2, 2, 8, 0.78)'
  },
  cistern_stage_5: {
    // Stage V — The Heart Approach: Sub-zero orbital-indigo abyss + weathered gilded limestone viaduct
    id: 'cistern_stage_5',
    voidBg: '#020612',
    floorA: '#1d282c',
    floorB: '#162024',
    floorTrim: '#5c6652',
    mortar: '#091014',
    crack: '#131d21',
    puddle: '#143c4d',
    wallTop: '#708f88',
    wallFront: '#38524c',
    wallSide: '#182826',
    wallHighlight: '#c9efe6',
    accent: '#7fe0ff',
    accentGlow: '#fde68a',
    waterDeep: '#020816',
    waterShallow: '#0b203d',
    shadowTint: 'rgba(2, 5, 14, 0.76)'
  },
  cistern_stage_6: {
    // Stage VI — The Heart Cathedral: Brutalist Vow obsidian-basalt + burning imperial pyramid gold
    id: 'cistern_stage_6',
    voidBg: '#070408',
    floorA: '#1d1519',
    floorB: '#150f13',
    floorTrim: '#87632d',
    mortar: '#0b070a',
    crack: '#2e1d12',
    puddle: '#3b2412',
    wallTop: '#ad843b',
    wallFront: '#59401a',
    wallSide: '#291c0b',
    wallHighlight: '#ffe89e',
    accent: '#ffd166',
    accentGlow: '#fff7d6',
    waterDeep: '#160b07',
    waterShallow: '#42280e',
    shadowTint: 'rgba(5, 2, 4, 0.76)'
  },
  whisperwood: {
    id: 'whisperwood',
    voidBg: '#080e0c',
    floorA: '#1a261f',
    floorB: '#15201a',
    floorTrim: '#314738',
    mortar: '#0d1510',
    crack: '#0f1812',
    puddle: '#153832',
    wallTop: '#526e58',
    wallFront: '#314436',
    wallSide: '#18231b',
    wallHighlight: '#93bd9a',
    accent: '#7ee081',
    accentGlow: '#c1f7c3',
    waterDeep: '#0c221e',
    waterShallow: '#1a4037',
    shadowTint: 'rgba(4, 9, 6, 0.58)'
  },
  sunken_aqueduct: {
    id: 'sunken_aqueduct',
    voidBg: '#060d14',
    floorA: '#172430',
    floorB: '#131e28',
    floorTrim: '#324a5e',
    mortar: '#0b1219',
    crack: '#0d161f',
    puddle: '#15445c',
    wallTop: '#587891',
    wallFront: '#32485c',
    wallSide: '#17232e',
    wallHighlight: '#7fa3bd',
    accent: '#56ccf2',
    accentGlow: '#b8ecff',
    waterDeep: '#0b2538',
    waterShallow: '#184966',
    shadowTint: 'rgba(5, 11, 18, 0.54)'
  },
  ashfall_ridge: {
    id: 'ashfall_ridge',
    voidBg: '#150d0c',
    floorA: '#302421',
    floorB: '#281e1b',
    floorTrim: '#523b34',
    mortar: '#1a1210',
    crack: '#6b2714',
    puddle: '#8f2d14',
    wallTop: '#5c4239',
    wallFront: '#3a2721',
    wallSide: '#271915',
    wallHighlight: '#966b5b',
    accent: '#ff7a3d',
    accentGlow: '#ffd08a',
    waterDeep: '#4a1409',
    waterShallow: '#9e3311',
    shadowTint: 'rgba(14, 6, 4, 0.56)'
  },
  iron_citadel: {
    id: 'iron_citadel',
    voidBg: '#101218',
    floorA: '#2c303a',
    floorB: '#242832',
    floorTrim: '#4c5363',
    mortar: '#15181f',
    crack: '#181b24',
    puddle: '#3b2e26',
    wallTop: '#586073',
    wallFront: '#343a47',
    wallSide: '#232730',
    wallHighlight: '#8e99b3',
    accent: '#f59e0b',
    accentGlow: '#fde68a',
    waterDeep: '#1c1816',
    waterShallow: '#3d2c20',
    shadowTint: 'rgba(8, 9, 14, 0.56)'
  },
  glass_desert: {
    id: 'glass_desert',
    voidBg: '#1a140d',
    floorA: '#4a3c29',
    floorB: '#3f3322',
    floorTrim: '#735d3e',
    mortar: '#261e13',
    crack: '#2e2416',
    puddle: '#3f6e78',
    wallTop: '#826b48',
    wallFront: '#54432b',
    wallSide: '#3a2e1d',
    wallHighlight: '#bfa375',
    accent: '#ffe066',
    accentGlow: '#fff4b8',
    waterDeep: '#1d3c47',
    waterShallow: '#326370',
    shadowTint: 'rgba(18, 12, 6, 0.48)'
  },
  obsidian_vault: {
    id: 'obsidian_vault',
    voidBg: '#0b0a12',
    floorA: '#211d2e',
    floorB: '#1a1726',
    floorTrim: '#3d3457',
    mortar: '#0d0b14',
    crack: '#522c7a',
    puddle: '#3c1f5e',
    wallTop: '#4a3d66',
    wallFront: '#28203a',
    wallSide: '#1a1426',
    wallHighlight: '#8a73b8',
    accent: '#c084fc',
    accentGlow: '#f3e8ff',
    waterDeep: '#1a0c2e',
    waterShallow: '#381b5e',
    shadowTint: 'rgba(5, 4, 12, 0.6)'
  },
  frozen_spire: {
    id: 'frozen_spire',
    voidBg: '#0b1420',
    floorA: '#2a3c4f',
    floorB: '#233344',
    floorTrim: '#4c6d8a',
    mortar: '#14202c',
    crack: '#6ec4e8',
    puddle: '#296b8a',
    wallTop: '#5e83a3',
    wallFront: '#355069',
    wallSide: '#23384c',
    wallHighlight: '#a5d4f5',
    accent: '#7fe0ff',
    accentGlow: '#dff7ff',
    waterDeep: '#103147',
    waterShallow: '#215d80',
    shadowTint: 'rgba(6, 14, 24, 0.5)'
  },
  blight_marsh: {
    id: 'blight_marsh',
    voidBg: '#0c130b',
    floorA: '#263020',
    floorB: '#1f281a',
    floorTrim: '#425436',
    mortar: '#131910',
    crack: '#2e451e',
    puddle: '#3c6b26',
    wallTop: '#4a5c3c',
    wallFront: '#2c3823',
    wallSide: '#1e2617',
    wallHighlight: '#84a36a',
    accent: '#a3e635',
    accentGlow: '#ecfccb',
    waterDeep: '#192e11',
    waterShallow: '#345c20',
    shadowTint: 'rgba(6, 12, 4, 0.56)'
  },
  crimson_cathedral: {
    id: 'crimson_cathedral',
    voidBg: '#16090e',
    floorA: '#331d24',
    floorB: '#29161c',
    floorTrim: '#5e3240',
    mortar: '#1a0c10',
    crack: '#781d2f',
    puddle: '#6b1323',
    wallTop: '#663442',
    wallFront: '#3d1d27',
    wallSide: '#291219',
    wallHighlight: '#a85b70',
    accent: '#ff4d6d',
    accentGlow: '#ffb3c1',
    waterDeep: '#330812',
    waterShallow: '#661426',
    shadowTint: 'rgba(16, 4, 8, 0.58)'
  },
  void_rift: {
    id: 'void_rift',
    voidBg: '#080614',
    floorA: '#1d1633',
    floorB: '#161029',
    floorTrim: '#3e2d6e',
    mortar: '#0b0817',
    crack: '#7c3aed',
    puddle: '#4c1d95',
    wallTop: '#4d3785',
    wallFront: '#291c4d',
    wallSide: '#191033',
    wallHighlight: '#a78bfa',
    accent: '#e879f9',
    accentGlow: '#fae8ff',
    waterDeep: '#14082e',
    waterShallow: '#31146b',
    shadowTint: 'rgba(4, 2, 14, 0.62)'
  },
  elder_sanctum: {
    id: 'elder_sanctum',
    voidBg: '#0c0d14',
    floorA: '#2a2a36',
    floorB: '#22222d',
    floorTrim: '#524e66',
    mortar: '#13131a',
    crack: '#6e6385',
    puddle: '#3c3859',
    wallTop: '#5e5a75',
    wallFront: '#363345',
    wallSide: '#24222f',
    wallHighlight: '#a8a2c4',
    accent: '#e2d9f3',
    accentGlow: '#ffffff',
    waterDeep: '#181626',
    waterShallow: '#312d4a',
    shadowTint: 'rgba(6, 6, 12, 0.56)'
  },
  moss_crypt: {
    id: 'moss_crypt',
    voidBg: '#070e18',
    floorA: '#182534',
    floorB: '#121d2a',
    floorTrim: '#34516c',
    mortar: '#0a121c',
    crack: '#214c6b',
    puddle: '#164b66',
    wallTop: '#567a99',
    wallFront: '#2e475e',
    wallSide: '#162533',
    wallHighlight: '#9ad8ff',
    accent: '#7fe0ff',
    accentGlow: '#d7f4ff',
    waterDeep: '#091f30',
    waterShallow: '#194a69',
    shadowTint: 'rgba(4, 10, 18, 0.58)'
  },
  thornmire: {
    id: 'thornmire',
    voidBg: '#090f0a',
    floorA: '#1e2b1d',
    floorB: '#172216',
    floorTrim: '#3a5233',
    mortar: '#0d140c',
    crack: '#2c4720',
    puddle: '#396b27',
    wallTop: '#4c6642',
    wallFront: '#2b3d25',
    wallSide: '#172414',
    wallHighlight: '#90ba77',
    accent: '#a3e635',
    accentGlow: '#e8ffc0',
    waterDeep: '#12240d',
    waterShallow: '#2c541d',
    shadowTint: 'rgba(5, 11, 4, 0.6)'
  },
  ashen_citadel: {
    id: 'ashen_citadel',
    voidBg: '#110a0d',
    floorA: '#291c1e',
    floorB: '#211618',
    floorTrim: '#523438',
    mortar: '#140c0e',
    crack: '#8c2d1f',
    puddle: '#692219',
    wallTop: '#6b4244',
    wallFront: '#3d2224',
    wallSide: '#241315',
    wallHighlight: '#d18a7b',
    accent: '#fb923c',
    accentGlow: '#fed7aa',
    waterDeep: '#3b0e08',
    waterShallow: '#7c2415',
    shadowTint: 'rgba(14, 5, 6, 0.62)'
  }
};

export function getIsoBiomePalette(key?: string | null): IsoBiomePalette {
  if (!key) return ISO_BIOME_PALETTES.whisperwood;
  if (key === 'cistern_raid') return ISO_BIOME_PALETTES.cistern_reliquary;
  return ISO_BIOME_PALETTES[key] || ISO_BIOME_PALETTES.whisperwood;
}

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

function hashSeed(str: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Circle vs AABB push-out on the 2D ground plane.
 * Smoothly slides around corners and never teleports entities vertically.
 */
function pushCircleOutOfRect(
  cx: number,
  cy: number,
  r: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): { x: number; y: number; hit: boolean; nx: number; ny: number } {
  const closestX = clamp(cx, rx, rx + rw);
  const closestY = clamp(cy, ry, ry + rh);
  const dx = cx - closestX;
  const dy = cy - closestY;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) {
    return { x: cx, y: cy, hit: false, nx: 0, ny: 0 };
  }
  if (d2 > 0.0001) {
    const d = Math.sqrt(d2);
    const nx = dx / d;
    const ny = dy / d;
    const pen = r - d;
    return { x: cx + nx * pen, y: cy + ny * pen, hit: true, nx, ny };
  }
  // Center is inside rect — push along minimum penetration axis
  const penL = cx - rx + r;
  const penR = rx + rw - cx + r;
  const penU = cy - ry + r;
  const penD = ry + rh - cy + r;
  const m = Math.min(penL, penR, penU, penD);
  if (m === penL) return { x: rx - r, y: cy, hit: true, nx: -1, ny: 0 };
  if (m === penR) return { x: rx + rw + r, y: cy, hit: true, nx: 1, ny: 0 };
  if (m === penU) return { x: cx, y: ry - r, hit: true, nx: 0, ny: -1 };
  return { x: cx, y: ry + rh + r, hit: true, nx: 0, ny: 1 };
}

/**
 * True 2D planar physics step (x, y ground plane + optional z hop height).
 * Replaces 1D side-view gravity/curFloor/PLATS physics completely.
 */
export function resolveIsoPhysics(
  o: any,
  dt: number,
  solids: IsoSolid[],
  ww: number,
  wh: number,
  opts?: {
    pad?: number;
    spiritWalls?: any[];
    isPlayer?: boolean;
    spectral?: boolean;
    onSpiritWallBlock?: (sw: any) => void;
    zoneRooms?: Array<{ id?: number; x: number; y: number; w: number; h: number }> | null;
    zoneCorridors?: Array<{ x: number; y: number; w: number; h: number }> | null;
  }
): { landed: boolean; hitWall: boolean; wallNx: number; wallNy: number } {
  const pad = opts?.pad ?? 22;
  const r = Math.max(7, Number(o.r || (o.w ? o.w * 0.48 : 9)));
  o.r = r;

  // Optional tactical hop height (z >= 0) — purely vertical off the ground plane, never affects y floor pos!
  let landed = false;
  if (o.z === undefined) o.z = 0;
  if (o.vz === undefined) o.vz = 0;
  if (o.z > 0 || o.vz > 0) {
    o.vz -= 640 * dt;
    o.z += o.vz * dt;
    if (o.z <= 0) {
      o.z = 0;
      o.vz = 0;
      landed = true;
    }
  }
  o.onGround = o.z <= 0.2;

  const canHoverWater = Boolean(o.type === 'fly' || o.type === 'bat' || opts?.spectral);
  const hasNavRects = Array.isArray(opts?.zoneRooms) && opts!.zoneRooms!.length > 0;
  const navRooms = hasNavRects ? opts!.zoneRooms! : null;
  const navCorridors = hasNavRects && Array.isArray(opts?.zoneCorridors) ? opts!.zoneCorridors! : null;

  const isInsideNavUnion = (px: number, py: number, inset: number): boolean => {
    if (!navRooms) return true;
    for (let i = 0; i < navRooms.length; i++) {
      const rc = navRooms[i];
      const m = inset > 0 ? Math.min(inset, Math.max(1, Math.min(rc.w, rc.h) * 0.15)) : 0;
      if (px >= rc.x + m && px <= rc.x + rc.w - m && py >= rc.y + m && py <= rc.y + rc.h - m) {
        return true;
      }
    }
    if (navCorridors) {
      for (let i = 0; i < navCorridors.length; i++) {
        const rc = navCorridors[i];
        const m = inset > 0 ? Math.min(inset, Math.max(1, Math.min(rc.w, rc.h) * 0.14)) : 0;
        if (px >= rc.x + m && px <= rc.x + rc.w - m && py >= rc.y + m && py <= rc.y + rc.h - m) {
          return true;
        }
      }
    }
    return false;
  };

  const clampInsideNavUnion = (px: number, py: number, inset: number): { x: number; y: number; clamped: boolean } => {
    // Check union membership with 0 inset so room/corridor doorway thresholds never create an invisible wall!
    if (!navRooms || isInsideNavUnion(px, py, 0)) {
      return { x: px, y: py, clamped: false };
    }
    let bestX = px;
    let bestY = py;
    let bestD2 = Infinity;
    const tryRect = (rc: { x: number; y: number; w: number; h: number }, frac: number) => {
      const m = Math.min(inset + 1, Math.max(1, Math.min(rc.w, rc.h) * frac));
      const cx = Math.max(rc.x + m, Math.min(rc.x + rc.w - m, px));
      const cy = Math.max(rc.y + m, Math.min(rc.y + rc.h - m, py));
      const dx = cx - px;
      const dy = cy - py;
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestX = cx;
        bestY = cy;
      }
    };
    for (let i = 0; i < navRooms.length; i++) tryRect(navRooms[i], 0.25);
    if (navCorridors) {
      for (let i = 0; i < navCorridors.length; i++) tryRect(navCorridors[i], 0.2);
    }
    return { x: bestX, y: bestY, clamped: true };
  };

  // Sub-step high-speed movement so dashes/lunges can never tunnel through perimeter walls into the void
  const totalStep = Math.hypot((o.vx || 0) * dt, (o.vy || 0) * dt);
  const subSteps = totalStep > r * 1.25 ? Math.min(4, Math.ceil(totalStep / (r * 1.15))) : 1;
  const subDt = dt / subSteps;

  let hitWall = false;
  let wallNx = 0;
  let wallNy = 0;
  const navInset = 2;

  for (let s = 0; s < subSteps; s++) {
    o.x += (o.vx || 0) * subDt;
    o.y += (o.vy || 0) * subDt;

    // Multi-iteration circle-vs-solid collision on floor plane
    for (let iter = 0; iter < 3; iter++) {
      let any = false;
      for (let i = 0; i < solids.length; i++) {
        const b = solids[i];
        if (canHoverWater && (b.kind === 'water' || b.kind === 'chasm' || b.kind === 'basin')) continue;
        const res = pushCircleOutOfRect(o.x, o.y, r, b.x, b.y, b.w, b.h);
        if (res.hit) {
          o.x = res.x;
          o.y = res.y;
          // Slide velocity tangentially along the wall normal
          const vn = (o.vx || 0) * res.nx + (o.vy || 0) * res.ny;
          if (vn < 0) {
            o.vx = (o.vx || 0) - vn * res.nx;
            o.vy = (o.vy || 0) - vn * res.ny;
          }
          hitWall = true;
          wallNx = res.nx;
          wallNy = res.ny;
          any = true;
        }
      }
      // Spirit Barrier Walls block mortal player until Soul Form or unlocked
      if (opts?.isPlayer && !opts?.spectral && Array.isArray(opts.spiritWalls)) {
        for (let wi = 0; wi < opts.spiritWalls.length; wi++) {
          const sw = opts.spiritWalls[wi];
          if (sw.unlocked) continue;
          const res = pushCircleOutOfRect(o.x, o.y, r, sw.x, sw.y, sw.w, sw.h);
          if (res.hit) {
            o.x = res.x;
            o.y = res.y;
            const vn = (o.vx || 0) * res.nx + (o.vy || 0) * res.ny;
            if (vn < 0) {
              o.vx = (o.vx || 0) - vn * res.nx;
              o.vy = (o.vy || 0) - vn * res.ny;
            }
            hitWall = true;
            wallNx = res.nx;
            wallNy = res.ny;
            any = true;
            if (opts.onSpiritWallBlock) opts.onSpiritWallBlock(sw);
          }
        }
      }
      if (!any) break;
    }

    // Strict procedural floor containment: never allow walking/clipping outside rooms ∪ corridors
    if (hasNavRects) {
      const nc = clampInsideNavUnion(o.x, o.y, navInset);
      if (nc.clamped) {
        const dx = nc.x - o.x;
        const dy = nc.y - o.y;
        const d = Math.hypot(dx, dy);
        o.x = nc.x;
        o.y = nc.y;
        if (d > 0.001) {
          const nx = dx / d;
          const ny = dy / d;
          const vn = (o.vx || 0) * nx + (o.vy || 0) * ny;
          if (vn < 0) {
            o.vx = (o.vx || 0) - vn * nx;
            o.vy = (o.vy || 0) - vn * ny;
          }
          wallNx = nx;
          wallNy = ny;
        }
        hitWall = true;
      }
    }
  }

  // Bounded floor perimeter clamp
  const minX = pad;
  const maxX = Math.max(pad + 20, ww - pad);
  const minY = pad + 12;
  const maxY = Math.max(pad + 32, wh - pad);
  if (o.x < minX) {
    o.x = minX;
    if (o.vx < 0) o.vx = 0;
    hitWall = true;
    wallNx = 1;
    wallNy = 0;
  } else if (o.x > maxX) {
    o.x = maxX;
    if (o.vx > 0) o.vx = 0;
    hitWall = true;
    wallNx = -1;
    wallNy = 0;
  }
  if (o.y < minY) {
    o.y = minY;
    if (o.vy < 0) o.vy = 0;
    hitWall = true;
    wallNx = 0;
    wallNy = 1;
  } else if (o.y > maxY) {
    o.y = maxY;
    if (o.vy > 0) o.vy = 0;
    hitWall = true;
    wallNx = 0;
    wallNy = -1;
  }

  if (hitWall) {
    o.wallNx = wallNx;
    o.wallNy = wallNy;
    o.wallTouchT = 0.22;
    o.wallDir = Math.abs(wallNx) > 0.35 ? (wallNx > 0 ? -1 : 1) : 0;
    o.wallSlide = !o.onGround && (o.z || 0) > 2;
  } else {
    o.wallTouchT = Math.max(0, (o.wallTouchT || 0) - dt);
    if (o.wallTouchT <= 0) {
      o.wallDir = 0;
      o.wallSlide = false;
    }
  }
  o.standPlat = null;
  return { landed, hitWall, wallNx, wallNy };
}

/** Pushes any spawn point cleanly outside all floor solids and inside bounds. */
export function nudgeClearOfIsoSolids(
  x: number,
  y: number,
  r: number,
  solids: IsoSolid[],
  ww: number,
  wh: number,
  pad = 28
): WorldPos {
  let px = clamp(x, pad, Math.max(pad + 10, ww - pad));
  let py = clamp(y, pad + 10, Math.max(pad + 20, wh - pad));
  for (let iter = 0; iter < 6; iter++) {
    let moved = false;
    for (let i = 0; i < solids.length; i++) {
      const b = solids[i];
      const res = pushCircleOutOfRect(px, py, r + 4, b.x, b.y, b.w, b.h);
      if (res.hit) {
        px = clamp(res.x, pad, Math.max(pad + 10, ww - pad));
        py = clamp(res.y, pad + 10, Math.max(pad + 20, wh - pad));
        moved = true;
      }
    }
    if (!moved) break;
  }
  return { x: px, y: py };
}

/** Planar line-of-sight check between two floor coordinates against shot-blocking solids. */
export function hasIsoLineOfSight(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  solids: IsoSolid[]
): boolean {
  if (!solids.length) return true;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 4) return true;
  const steps = Math.min(24, Math.max(4, Math.ceil(dist / 22)));
  for (let s = 1; s < steps; s++) {
    const t = s / steps;
    const px = x1 + dx * t;
    const py = y1 + dy * t;
    for (let i = 0; i < solids.length; i++) {
      const b = solids[i];
      if (b.blocksShots === false || b.kind === 'water' || b.kind === 'chasm' || b.kind === 'basin' || b.kind === 'fence') {
        continue;
      }
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Obstacle-avoiding planar steering for enemies and minions.
 * Tests direct vector plus +/-40 deg and +/-80 deg feelers so AI walks smoothly around pillars!
 */
export function steerIsoDirection(
  x: number,
  y: number,
  tx: number,
  ty: number,
  r: number,
  solids: IsoSolid[],
  lookAhead = 28
): { ux: number; uy: number } {
  const dx = tx - x;
  const dy = ty - y;
  const d = Math.hypot(dx, dy);
  if (d < 0.001) return { ux: 0, uy: 0 };
  const baseAng = Math.atan2(dy, dx);
  const blockedAt = (px: number, py: number) => {
    for (let i = 0; i < solids.length; i++) {
      const b = solids[i];
      if (px + r > b.x && px - r < b.x + b.w && py + r > b.y && py - r < b.y + b.h) {
        return true;
      }
    }
    return false;
  };
  const probes = [0, 0.55, -0.55, 1.1, -1.1, 1.55, -1.55];
  for (let i = 0; i < probes.length; i++) {
    const a = baseAng + probes[i];
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    if (!blockedAt(x + ux * lookAhead, y + uy * lookAhead)) {
      return { ux, uy };
    }
  }
  return { ux: dx / d, uy: dy / d };
}

/**
 * DRY HARBOR HUB — True 3/4 Isometric Town Square & Harbor Docks (960 x 560).
 * Four clean walkable districts arranged around a central lantern plaza and southern sea quay:
 * - West Harbor & Stash
 * - North Artisan Forge Row
 * - East Cistern & Lore Plaza
 * - Northeast Training Yard & Expedition / Endgame Gates
 */
export function buildDryHarborIso(): IsoDryHarborLayout {
  const ww = 960;
  const wh = 560;
  const nodes: Record<string, WorldPos> = {
    // Central Plaza Spawn
    spawn: { x: 470, y: 315 },
    party: { x: 470, y: 262 },
    // West Harbor & Stash Quarter
    leave: { x: 74, y: 455 },
    stash: { x: 118, y: 205 },
    spite: { x: 118, y: 315 },
    vessa: { x: 222, y: 210 },
    shop: { x: 232, y: 340 },
    // North Artisan & Craft Row
    blacksmith: { x: 356, y: 122 },
    scribe: { x: 468, y: 118 },
    apothecary: { x: 578, y: 122 },
    mirror: { x: 334, y: 245 },
    // East Cistern & Lore Plaza
    forecast: { x: 604, y: 250 },
    pipe: { x: 678, y: 355 },
    cartographer: { x: 710, y: 215 },
    classmaster: { x: 574, y: 382 },
    spirit_broker: { x: 468, y: 418 },
    vow: { x: 354, y: 392 },
    cale: { x: 242, y: 448 },
    // East Courtyard: Training Yard & Gates
    sandbox: { x: 738, y: 112 },
    solo: { x: 792, y: 416 },
    group: { x: 866, y: 416 },
    portal: { x: 858, y: 256 },
    endgame: { x: 858, y: 146 }
  };

  const solids: IsoSolid[] = [
    // North harbor seawall / town facade with openings
    { x: 0, y: 0, w: 960, h: 48, wallH: 34, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    // West & East perimeter seawalls
    { x: 0, y: 48, w: 28, h: 446, wallH: 26, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: 932, y: 48, w: 28, h: 446, wallH: 26, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    // Southern Harbor Sea Water (below wooden boardwalk pier y >= 496)
    { x: 0, y: 496, w: 960, h: 64, wallH: 4, kind: 'water', material: 'water', occludes: false, blocksShots: false },
    // Central Plaza Stone Fountain (low architectural landmark)
    { x: 446, y: 274, w: 48, h: 30, wallH: 18, kind: 'basin', material: 'stone', occludes: false, blocksShots: false },
    // Craft Cluster — North Artisan Row Stalls + solid serving counters (prevents walking through stalls!)
    { x: 320, y: 54, w: 72, h: 42, wallH: 26, kind: 'stall', material: 'wood', occludes: true, blocksShots: true, label: 'FORGE' },
    { x: 432, y: 54, w: 72, h: 42, wallH: 26, kind: 'stall', material: 'wood', occludes: true, blocksShots: true, label: 'SCRIBE' },
    { x: 544, y: 54, w: 72, h: 42, wallH: 26, kind: 'stall', material: 'wood', occludes: true, blocksShots: true, label: 'ALCHEMIST' },
    // Merchant & Social Cluster — Distinct Stall Silhouettes with solid counters for Vessa, Orin & Cale
    { x: 190, y: 152, w: 64, h: 36, wallH: 24, kind: 'stall', material: 'wood', occludes: true, blocksShots: true, label: 'VESSA' },
    { x: 196, y: 286, w: 68, h: 34, wallH: 24, kind: 'stall', material: 'wood', occludes: true, blocksShots: true, label: 'ORIN' },
    { x: 210, y: 394, w: 62, h: 32, wallH: 22, kind: 'stall', material: 'wood', occludes: true, blocksShots: true, label: 'CALE' },
    // West Harbor Warehouse / Crate Stack + Stash Vault Pedestal
    { x: 48, y: 112, w: 66, h: 42, wallH: 26, kind: 'stall', material: 'wood', occludes: true, blocksShots: true, label: 'DOCKS' },
    { x: 108, y: 184, w: 22, h: 14, wallH: 14, kind: 'crate', material: 'wood', occludes: false, blocksShots: false },
    { x: 108, y: 296, w: 22, h: 14, wallH: 14, kind: 'pillar', material: 'stone', occludes: false, blocksShots: false },
    // Decorative Plaza Columns framing the Main Avenue to the East Gate
    { x: 282, y: 186, w: 22, h: 20, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: 644, y: 186, w: 22, h: 20, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: 282, y: 344, w: 22, h: 20, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: 644, y: 344, w: 22, h: 20, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    // Training Yard Fence Divider
    { x: 754, y: 312, w: 14, h: 52, wallH: 14, kind: 'fence', material: 'wood', occludes: false, blocksShots: false }
  ];

  const decals: IsoDecal[] = [
    // Southern timber pier boardwalk
    { x: 28, y: 454, w: 904, h: 42, kind: 'planks' },
    // Grand Central Plaza Mosaic (Social & Hub Compass)
    { x: 386, y: 226, w: 168, h: 126, kind: 'mosaic', color: '#f2c14e' },
    // Clear Spatial Path Boulevard from Central Plaza -> East Depths Gate & Astrolabe/Cistern Gate!
    { x: 540, y: 244, w: 300, h: 36, kind: 'carpet', color: '#2b5876', alpha: 0.68 },
    { x: 760, y: 146, w: 48, h: 118, kind: 'carpet', color: '#5b3c88', alpha: 0.56 },
    { x: 118, y: 274, w: 268, h: 34, kind: 'carpet', color: '#3b4a66', alpha: 0.45 },
    // Craft Cluster Stone Apron (North)
    { x: 306, y: 90, w: 330, h: 66, kind: 'rug', color: '#6b3e26', alpha: 0.44 },
    // Merchant & Social Cluster Apron (West)
    { x: 178, y: 184, w: 102, h: 256, kind: 'rug', color: '#2b4d3e', alpha: 0.34 },
    // Raid / Gate Plaza Sigil (East)
    { x: 794, y: 116, w: 118, h: 176, kind: 'sigil', color: '#7fe0ff' },
    // Training Yard Ring
    { x: 766, y: 374, w: 142, h: 72, kind: 'sigil', color: '#f59e0b' },
    // Harbor Rain Puddles
    { x: 186, y: 408, w: 46, h: 22, kind: 'puddle' },
    { x: 620, y: 432, w: 54, h: 24, kind: 'puddle' },
    { x: 520, y: 174, w: 38, h: 18, kind: 'puddle' }
  ];

  const props: IsoProp[] = [
    { x: 470, y: 288, kind: 'fountain', color: '#7fe0ff' },
    { x: 356, y: 98, kind: 'anvil', color: '#ff9a47' },
    { x: 176, y: 320, kind: 'barrel' },
    { x: 186, y: 332, kind: 'crate' },
    { x: 162, y: 464, kind: 'bollard' },
    { x: 320, y: 464, kind: 'bollard' },
    { x: 520, y: 464, kind: 'bollard' },
    { x: 700, y: 464, kind: 'bollard' },
    { x: 110, y: 522, kind: 'boat' },
    { x: 620, y: 526, kind: 'boat' },
    // Warm lanterns guiding eyes along Plaza -> Craft Row -> East Gate Boulevard
    { x: 270, y: 166, kind: 'lantern', color: '#ffd166' },
    { x: 672, y: 166, kind: 'lantern', color: '#ffd166' },
    { x: 270, y: 374, kind: 'lantern', color: '#ffd166' },
    { x: 672, y: 374, kind: 'lantern', color: '#ffd166' },
    { x: 610, y: 238, kind: 'lantern', color: '#7fe0ff' },
    { x: 736, y: 238, kind: 'lantern', color: '#7fe0ff' },
    { x: 816, y: 210, kind: 'brazier', color: '#7fe0ff' },
    { x: 816, y: 112, kind: 'brazier', color: '#c084fc' },
    { x: 68, y: 256, kind: 'barrel' },
    { x: 78, y: 268, kind: 'crate' },
    { x: 684, y: 344, kind: 'pipe_valve', color: '#38bdf8' }
  ];

  const waypoints = [
    { id: 'stash', label: 'STASH', x: nodes.stash.x + 24, y: nodes.stash.y + 18, col: '#f2c14e' },
    { id: 'artisans', label: 'FORGE', x: nodes.blacksmith.x, y: nodes.blacksmith.y + 28, col: '#f59e0b' },
    { id: 'plaza', label: 'PLAZA', x: nodes.spawn.x, y: nodes.spawn.y + 14, col: '#9be0ff' },
    { id: 'gate', label: 'GATE', x: nodes.portal.x - 36, y: nodes.portal.y, col: '#7fe0ff' },
    { id: 'sanctum', label: 'ENDGAME', x: nodes.endgame.x - 36, y: nodes.endgame.y + 14, col: '#c084fc' }
  ];

  const districts = [
    { name: 'MARKET & SOCIAL', x: 168, y: 78, col: '#4ade80' },
    { name: 'CRAFT ROW', x: 468, y: 78, col: '#f59e0b' },
    { name: 'CISTERN PLAZA →', x: 646, y: 236, col: '#7fe0ff' },
    { name: 'GATES & YARD', x: 838, y: 78, col: '#c084fc' }
  ];

  const elevations: IsoElevationZone[] = [
    { id: 'plaza_dais', x: 382, y: 222, w: 176, h: 132, elev: 8, material: 'stone', rimColor: '#f2c14e' },
    { id: 'craft_terrace', x: 304, y: 88, w: 332, h: 68, elev: 6, material: 'stone' }
  ];
  const stairs: IsoStairZone[] = [
    { x: 356, y: 270, w: 26, h: 42, fromElev: 0, toElev: 8, dir: 'E', treads: 4 },
    { x: 558, y: 270, w: 26, h: 42, fromElev: 0, toElev: 8, dir: 'W', treads: 4 },
    { x: 448, y: 354, w: 46, h: 24, fromElev: 0, toElev: 8, dir: 'N', treads: 4 },
    { x: 446, y: 156, w: 48, h: 24, fromElev: 0, toElev: 6, dir: 'N', treads: 4 }
  ];

  return { ww, wh, spawn: nodes.spawn, solids, decals, props, elevations, stairs, nodes, waypoints, districts };
}

/**
 * ASTROLABE SANCTUM (Endgame Hub) — True 3/4 Isometric Celestial Observatory (860 x 520).
 */
export function buildEndgameHubIso(): IsoEndgameHubLayout {
  const ww = 860;
  const wh = 520;
  const pinnaclePositions: WorldPos[] = [
    { x: 205, y: 126 },
    { x: 318, y: 102 },
    { x: 430, y: 92 },
    { x: 542, y: 102 },
    { x: 655, y: 126 }
  ];
  const nodes: Record<string, WorldPos> = {
    spawn: { x: 430, y: 316 },
    mapDevice: { x: 430, y: 264 },
    activePortal: { x: 540, y: 264 },
    returnPortal: { x: 104, y: 392 },
    stash: { x: 146, y: 246 },
    merchant: { x: 256, y: 224 },
    spireGate: { x: 312, y: 406 },
    reliquaryGate: { x: 734, y: 244 },
    triumphsLectern: { x: 702, y: 382 },
    solo: { x: 472, y: 418 },
    group: { x: 582, y: 418 }
  };

  const solids: IsoSolid[] = [
    { x: 0, y: 0, w: 860, h: 44, wallH: 34, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: 0, y: 476, w: 860, h: 44, wallH: 14, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: 0, y: 44, w: 28, h: 432, wallH: 26, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: 832, y: 44, w: 28, h: 432, wallH: 26, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    // Observatory Pillars framing the central Astrolabe Device
    { x: 332, y: 196, w: 24, h: 22, wallH: 34, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: 504, y: 196, w: 24, h: 22, wallH: 34, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: 332, y: 332, w: 24, h: 22, wallH: 34, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: 504, y: 332, w: 24, h: 22, wallH: 34, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true }
  ];

  const decals: IsoDecal[] = [
    { x: 330, y: 194, w: 200, h: 162, kind: 'mosaic', color: '#c084fc' },
    { x: 168, y: 84, w: 524, h: 68, kind: 'rug', color: '#4c1d95', alpha: 0.28 },
    { x: 676, y: 206, w: 118, h: 78, kind: 'sigil', color: '#38bdf8' },
    { x: 438, y: 380, w: 194, h: 72, kind: 'sigil', color: '#f59e0b' }
  ];

  const props: IsoProp[] = [
    { x: 344, y: 186, kind: 'brazier', color: '#c084fc' },
    { x: 516, y: 186, kind: 'brazier', color: '#c084fc' },
    { x: 344, y: 364, kind: 'brazier', color: '#ffd166' },
    { x: 516, y: 364, kind: 'brazier', color: '#ffd166' },
    { x: 696, y: 196, kind: 'crystal', color: '#38bdf8' },
    { x: 766, y: 296, kind: 'crystal', color: '#38bdf8' }
  ];

  const elevations: IsoElevationZone[] = [
    { id: 'sanctum_dais', x: 326, y: 192, w: 208, h: 166, elev: 10, material: 'marble', rimColor: '#c084fc' }
  ];
  const stairs: IsoStairZone[] = [
    { x: 298, y: 256, w: 28, h: 46, fromElev: 0, toElev: 10, dir: 'E', treads: 5 },
    { x: 534, y: 256, w: 28, h: 46, fromElev: 0, toElev: 10, dir: 'W', treads: 5 },
    { x: 404, y: 164, w: 52, h: 28, fromElev: 0, toElev: 10, dir: 'S', treads: 5 },
    { x: 404, y: 358, w: 52, h: 28, fromElev: 0, toElev: 10, dir: 'N', treads: 5 }
  ];

  return { ww, wh, spawn: nodes.spawn, solids, decals, props, elevations, stairs, nodes, pinnaclePositions };
}

/**
 * Generates a bounded 2D isometric biome combat arena (NO horizontal strips, NO PLATS!).
 * Deterministic by seedStr so Host and Co-op Guests build the exact same pillars, walls, and alcoves.
 */
export function buildIsoBiomeArena(
  seedStr: string,
  fromEdge: 'left' | 'right' | 'top' | 'bottom' = 'left',
  opts?: { withSpiritAlcove?: boolean; isSideRoom?: boolean; risingWater?: boolean }
): IsoArenaLayout {
  const rng = hashSeed(seedStr);
  const templates: IsoArenaLayout['template'][] = [
    'pillared_courtyard',
    'cruciform_vault',
    'sunken_amphitheater',
    'twin_bridge_chasm',
    'cathedral_nave'
  ];
  const template = opts?.isSideRoom
    ? 'sunken_amphitheater'
    : templates[Math.floor(rng() * templates.length)];

  const ww = opts?.isSideRoom ? 640 : 780 + Math.floor(rng() * 3) * 40;
  const wh = opts?.isSideRoom ? 440 : 480 + Math.floor(rng() * 2) * 32;

  const solids: IsoSolid[] = [
    // Perimeter stone enclosure
    { x: 0, y: 0, w: ww, h: 36, wallH: 30, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: 0, y: wh - 24, w: ww, h: 24, wallH: 12, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: 0, y: 36, w: 24, h: wh - 60, wallH: 24, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: ww - 24, y: 36, w: 24, h: wh - 60, wallH: 24, kind: 'wall', material: 'stone', occludes: false, blocksShots: true }
  ];

  const decals: IsoDecal[] = [];
  const props: IsoProp[] = [];
  const cx = Math.round(ww / 2);
  const cy = Math.round(wh / 2);
  let name = 'Shattered Courtyard';

  if (template === 'pillared_courtyard') {
    name = 'Pillared Courtyard';
    const px = [Math.round(ww * 0.3), Math.round(ww * 0.7)];
    const py = [Math.round(wh * 0.32), Math.round(wh * 0.68)];
    px.forEach((x) =>
      py.forEach((y) => {
        solids.push({ x: x - 18, y: y - 16, w: 36, h: 32, wallH: 34, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true });
        props.push({ x, y: y - 18, kind: 'brazier' });
      })
    );
    decals.push({ x: cx - 78, y: cy - 52, w: 156, h: 104, kind: 'mosaic' });
  } else if (template === 'cruciform_vault') {
    name = 'Cruciform Vault';
    const bw = Math.round(ww * 0.16);
    const bh = Math.round(wh * 0.18);
    solids.push(
      { x: 24, y: 36, w: bw, h: bh, wallH: 32, kind: 'wall', material: 'stone', occludes: true, blocksShots: true },
      { x: ww - 24 - bw, y: 36, w: bw, h: bh, wallH: 32, kind: 'wall', material: 'stone', occludes: true, blocksShots: true },
      { x: 24, y: wh - 24 - bh, w: bw, h: bh, wallH: 20, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
      { x: ww - 24 - bw, y: wh - 24 - bh, w: bw, h: bh, wallH: 20, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
      { x: cx - 22, y: cy - 18, w: 44, h: 36, wallH: 28, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true }
    );
    decals.push(
      { x: cx - 34, y: 50, w: 68, h: wh - 88, kind: 'carpet', alpha: 0.35 },
      { x: 46, y: cy - 30, w: ww - 92, h: 60, kind: 'carpet', alpha: 0.35 }
    );
    props.push(
      { x: cx - 64, y: cy - 48, kind: 'brazier' },
      { x: cx + 64, y: cy - 48, kind: 'brazier' },
      { x: cx - 64, y: cy + 48, kind: 'brazier' },
      { x: cx + 64, y: cy + 48, kind: 'brazier' }
    );
  } else if (template === 'sunken_amphitheater') {
    name = 'Sunken Amphitheater';
    decals.push({ x: cx - 120, y: cy - 82, w: 240, h: 164, kind: 'sigil' });
    const ringPts = [
      [cx - 140, cy - 84],
      [cx + 140, cy - 84],
      [cx - 140, cy + 84],
      [cx + 140, cy + 84]
    ];
    ringPts.forEach(([x, y]) => {
      solids.push({ x: x - 15, y: y - 14, w: 30, h: 28, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true });
      props.push({ x, y: y + 18, kind: 'lantern' });
    });
  } else if (template === 'twin_bridge_chasm') {
    name = 'Twin-Bridge Crossing';
    // Vertical chasm/water channel in the center crossed by two wide walkable masonry bridges!
    const chX = cx - 32;
    const chW = 64;
    solids.push(
      { x: chX, y: 36, w: chW, h: Math.round(wh * 0.22), wallH: 6, kind: 'water', material: 'water', occludes: false, blocksShots: false },
      { x: chX, y: Math.round(wh * 0.42), w: chW, h: Math.round(wh * 0.16), wallH: 6, kind: 'water', material: 'water', occludes: false, blocksShots: false },
      { x: chX, y: Math.round(wh * 0.74), w: chW, h: Math.max(24, wh - 24 - Math.round(wh * 0.74)), wallH: 6, kind: 'water', material: 'water', occludes: false, blocksShots: false }
    );
    // Bridge masonry decks visually highlighted
    decals.push(
      { x: chX - 10, y: Math.round(wh * 0.22) + 34, w: chW + 20, h: Math.round(wh * 0.2) - 32, kind: 'planks' },
      { x: chX - 10, y: Math.round(wh * 0.58), w: chW + 20, h: Math.round(wh * 0.16), kind: 'planks' }
    );
    props.push(
      { x: chX - 16, y: Math.round(wh * 0.31), kind: 'brazier' },
      { x: chX + chW + 16, y: Math.round(wh * 0.31), kind: 'brazier' },
      { x: chX - 16, y: Math.round(wh * 0.65), kind: 'brazier' },
      { x: chX + chW + 16, y: Math.round(wh * 0.65), kind: 'brazier' }
    );
  } else {
    name = 'Vaulted Nave';
    const cols = [Math.round(ww * 0.26), Math.round(ww * 0.5), Math.round(ww * 0.74)];
    cols.forEach((x) => {
      solids.push(
        { x: x - 14, y: Math.round(wh * 0.26) - 12, w: 28, h: 24, wallH: 34, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
        { x: x - 14, y: Math.round(wh * 0.74) - 12, w: 28, h: 24, wallH: 34, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true }
      );
      props.push({ x, y: Math.round(wh * 0.26) + 18, kind: 'lantern' });
    });
    decals.push({ x: 64, y: cy - 38, w: ww - 128, h: 76, kind: 'carpet', alpha: 0.42 });
  }

  // Add biome floor cracks, moss, and puddles for rich visual texture density (Rule 3.5)
  for (let d = 0; d < 10; d++) {
    const dx = 56 + Math.floor(rng() * (ww - 130));
    const dy = 64 + Math.floor(rng() * (wh - 120));
    const kind = d % 3 === 0 ? 'puddle' : d % 3 === 1 ? 'crack' : 'moss';
    decals.push({ x: dx, y: dy, w: 26 + Math.floor(rng() * 30), h: 14 + Math.floor(rng() * 18), kind, seed: d * 13 + 7 });
  }

  // Spawn position based on entry edge (computed BEFORE spirit alcove so alcove can never trap spawn!)
  let spawn: WorldPos = { x: 86, y: cy };
  if (fromEdge === 'right') spawn = { x: ww - 86, y: cy };
  else if (fromEdge === 'top') spawn = { x: cx, y: 92 };
  else if (fromEdge === 'bottom') spawn = { x: cx, y: wh - 76 };

  // Carved 3-Sided Stone Spirit Wall Alcove (ZERO bypass — sealed masonry back/side walls + Spirit Barrier across doorway!)
  // STRICT SAFETY: never place on top-center when entering from 'top', and always keep >= 145px clear of spawn!
  let spiritAlcove: IsoArenaLayout['spiritAlcove'] = undefined;
  if (opts?.withSpiritAlcove && !opts?.isSideRoom && fromEdge !== 'top') {
    const ax = Math.round(ww * 0.5 - 48);
    const ay = 40;
    const aw = 96;
    const ah = 74;
    if (Math.hypot(spawn.x - (ax + aw * 0.5), spawn.y - (ay + ah * 0.5)) > 145) {
      // Left, right, and north walls completely seal the alcove; south doorway holds the Spirit Barrier!
      solids.push(
        { x: ax - 14, y: ay, w: 14, h: ah + 14, wallH: 30, kind: 'wall', material: 'stone', occludes: true, blocksShots: true },
        { x: ax + aw, y: ay, w: 14, h: ah + 14, wallH: 30, kind: 'wall', material: 'stone', occludes: true, blocksShots: true }
      );
      decals.push({ x: ax, y: ay, w: aw, h: ah, kind: 'sigil', color: '#9bf2ea' });
      spiritAlcove = {
        wall: { x: ax, y: ay + ah, w: aw, h: 14 },
        cache: { x: ax + aw / 2, y: ay + 34 },
        interior: { x: ax, y: ay, w: aw, h: ah }
      };
    }
  }

  spawn = nudgeClearOfIsoSolids(spawn.x, spawn.y, 14, solids, ww, wh, 52);

  // Cardinal Exits (opposite edge + 1–2 flanking wing doors!)
  const exits: IsoArenaLayout['exits'] = [];
  if (fromEdge === 'left') {
    exits.push(
      { x: ww - 44, y: cy, edge: 'right', kind: 'main' },
      { x: cx + 96, y: 56, edge: 'top', kind: 'high' },
      { x: cx + 96, y: wh - 44, edge: 'bottom', kind: 'low' }
    );
  } else if (fromEdge === 'right') {
    exits.push(
      { x: 44, y: cy, edge: 'left', kind: 'main' },
      { x: cx - 96, y: 56, edge: 'top', kind: 'high' },
      { x: cx - 96, y: wh - 44, edge: 'bottom', kind: 'low' }
    );
  } else if (fromEdge === 'top') {
    exits.push(
      { x: cx, y: wh - 44, edge: 'bottom', kind: 'main' },
      { x: ww - 44, y: cy, edge: 'right', kind: 'high' },
      { x: 44, y: cy, edge: 'left', kind: 'low' }
    );
  } else {
    exits.push(
      { x: cx, y: 56, edge: 'top', kind: 'main' },
      { x: ww - 44, y: cy, edge: 'right', kind: 'high' },
      { x: 44, y: cy, edge: 'left', kind: 'low' }
    );
  }
  // Avoid overlapping spirit alcove on top edge
  if (spiritAlcove) {
    for (let i = 0; i < exits.length; i++) {
      if (exits[i].edge === 'top' && Math.abs(exits[i].x - cx) < 92) {
        exits[i].x = cx + 148;
      }
    }
  }

  // Curated enemy spawn clusters and chest spots clear of solids and player spawn
  const enemySpots: WorldPos[] = [];
  for (let i = 0; i < 12; i++) {
    const rx = 90 + rng() * (ww - 180);
    const ry = 84 + rng() * (wh - 156);
    const pt = nudgeClearOfIsoSolids(rx, ry, 16, solids, ww, wh, 54);
    if (Math.hypot(pt.x - spawn.x, pt.y - spawn.y) > 130) {
      enemySpots.push(pt);
    }
  }
  const chestSpots: WorldPos[] = [
    nudgeClearOfIsoSolids(ww * 0.72, wh * 0.24, 16, solids, ww, wh, 54),
    nudgeClearOfIsoSolids(ww * 0.68, wh * 0.78, 16, solids, ww, wh, 54)
  ];

  const elevations: IsoElevationZone[] = [];
  const stairs: IsoStairZone[] = [];
  if (template === 'pillared_courtyard' || template === 'sunken_amphitheater' || template === 'cathedral_nave') {
    const dw = Math.round(ww * 0.28);
    const dh = Math.round(wh * 0.30);
    const dx = Math.round(cx - dw * 0.5);
    const dy = Math.round(cy - dh * 0.5);
    elevations.push({ id: 'arena_dais', x: dx, y: dy, w: dw, h: dh, elev: 7, material: 'stone' });
    stairs.push(
      { x: dx - 22, y: cy - 22, w: 22, h: 44, fromElev: 0, toElev: 7, dir: 'E', treads: 4 },
      { x: dx + dw, y: cy - 22, w: 22, h: 44, fromElev: 0, toElev: 7, dir: 'W', treads: 4 }
    );
  }

  return { template, name, ww, wh, spawn, solids, decals, props, elevations, stairs, exits, chestSpots, enemySpots, spiritAlcove };
}

/**
 * Grand 2D Boss Arena (Campaign Bosses, Pinnacle Wardens, Reliquary Ladder, Endless Bosses).
 */
export function buildIsoBossArena(seedStr = 'boss'): IsoArenaLayout {
  const rng = hashSeed(seedStr);
  const ww = 780;
  const wh = 500;
  const cx = ww / 2;
  const cy = wh / 2;
  const solids: IsoSolid[] = [
    { x: 0, y: 0, w: ww, h: 38, wallH: 32, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: 0, y: wh - 24, w: ww, h: 24, wallH: 12, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: 0, y: 38, w: 24, h: wh - 62, wallH: 24, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    { x: ww - 24, y: 38, w: 24, h: wh - 62, wallH: 24, kind: 'wall', material: 'stone', occludes: false, blocksShots: true },
    // 4 low-profile cover pillars (occlusion-faded when player or boss behind them)
    { x: cx - 185, y: cy - 115, w: 30, h: 26, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: cx + 155, y: cy - 115, w: 30, h: 26, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: cx - 185, y: cy + 88, w: 30, h: 26, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
    { x: cx + 155, y: cy + 88, w: 30, h: 26, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true }
  ];
  const decals: IsoDecal[] = [
    { x: cx - 128, y: cy - 88, w: 256, h: 176, kind: 'mosaic' },
    { x: 64, y: cy - 32, w: ww - 128, h: 64, kind: 'carpet', alpha: 0.35 }
  ];
  for (let i = 0; i < 8; i++) {
    decals.push({
      x: 68 + Math.floor(rng() * (ww - 140)),
      y: 66 + Math.floor(rng() * (wh - 130)),
      w: 24 + Math.floor(rng() * 26),
      h: 12 + Math.floor(rng() * 16),
      kind: i % 2 === 0 ? 'crack' : 'puddle',
      seed: i * 19
    });
  }
  const props: IsoProp[] = [
    { x: cx - 170, y: cy - 122, kind: 'brazier' },
    { x: cx + 170, y: cy - 122, kind: 'brazier' },
    { x: cx - 170, y: cy + 124, kind: 'brazier' },
    { x: cx + 170, y: cy + 124, kind: 'brazier' }
  ];
  const elevations: IsoElevationZone[] = [
    { id: 'boss_dais', x: cx - 128, y: cy - 88, w: 256, h: 176, elev: 8, material: 'marble', rimColor: '#f59e0b' }
  ];
  const stairs: IsoStairZone[] = [
    { x: cx - 154, y: cy - 26, w: 26, h: 52, fromElev: 0, toElev: 8, dir: 'E', treads: 4 },
    { x: cx + 128, y: cy - 26, w: 26, h: 52, fromElev: 0, toElev: 8, dir: 'W', treads: 4 }
  ];
  return {
    template: 'boss_hall',
    name: 'Sanctum Arena',
    ww,
    wh,
    spawn: { x: 112, y: cy },
    solids,
    decals,
    props,
    elevations,
    stairs,
    exits: [{ x: ww - 46, y: cy, edge: 'right', kind: 'main' }],
    chestSpots: [{ x: cx, y: cy + 72 }],
    enemySpots: [{ x: ww - 160, y: cy }]
  };
}

export function getCisternStageIsoPalette(stage: number): IsoBiomePalette {
  const s = Math.max(1, Math.min(6, Math.round(stage || 1)));
  return ISO_BIOME_PALETTES[`cistern_stage_${s}`] || ISO_BIOME_PALETTES.cistern_reliquary;
}

/**
 * Clamps any world coordinate strictly inside walkable zone geometry (rooms + corridors)
 * and resolves overlap with solid walls/pillars/gate locks. Prevents out-of-bounds spawns
 * in the void between rooms or behind sealed doors.
 */
export function clampToWalkableZoneNav(
  x: number,
  y: number,
  radius: number,
  rooms: Array<{ id?: number; x: number; y: number; w: number; h: number }> | null | undefined,
  corridors: Array<{ x: number; y: number; w: number; h: number }> | null | undefined,
  solids: IsoSolid[] | null | undefined,
  ww: number,
  wh: number,
  preferredRoomId?: number | null
): WorldPos {
  const r = Math.max(12, radius || 16);
  const pad = r + 10;
  const rects: Array<{ id?: number; x: number; y: number; w: number; h: number }> = [];
  if (Array.isArray(rooms) && rooms.length > 0) {
    rooms.forEach((rm) => rects.push(rm));
  }
  if (Array.isArray(corridors) && corridors.length > 0) {
    corridors.forEach((c) => rects.push(c));
  }

  let rx = Number.isFinite(x) ? x : ww * 0.5;
  let ry = Number.isFinite(y) ? y : wh * 0.5;

  const isInsideAny = (px: number, py: number, margin: number) =>
    rects.some(
      (rc) =>
        px >= rc.x + margin &&
        px <= rc.x + rc.w - margin &&
        py >= rc.y + margin &&
        py <= rc.y + rc.h - margin
    );

  if (rects.length > 0) {
    const prefRect =
      preferredRoomId != null && Array.isArray(rooms)
        ? rooms.find((rm) => rm.id === preferredRoomId)
        : undefined;
    if (prefRect) {
      const m = Math.min(pad, Math.max(8, Math.min(prefRect.w, prefRect.h) * 0.35));
      rx = Math.max(prefRect.x + m, Math.min(prefRect.x + prefRect.w - m, rx));
      ry = Math.max(prefRect.y + m, Math.min(prefRect.y + prefRect.h - m, ry));
    } else if (!isInsideAny(rx, ry, 0)) {
      let bestX = rx;
      let bestY = ry;
      let bestD2 = Infinity;
      rects.forEach((rc) => {
        const m = Math.min(pad, Math.max(4, Math.min(rc.w, rc.h) * 0.25));
        const cx = Math.max(rc.x + m, Math.min(rc.x + rc.w - m, rx));
        const cy = Math.max(rc.y + m, Math.min(rc.y + rc.h - m, ry));
        const d2 = (cx - rx) * (cx - rx) + (cy - ry) * (cy - ry);
        if (d2 < bestD2) {
          bestD2 = d2;
          bestX = cx;
          bestY = cy;
        }
      });
      rx = bestX;
      ry = bestY;
    }
  } else {
    rx = Math.max(48, Math.min(ww - 48, rx));
    ry = Math.max(58, Math.min(wh - 44, ry));
  }

  // Push out of any blocking solid (pillars, interior walls, locked doors)
  const solidList = Array.isArray(solids) ? solids : [];
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (let i = 0; i < solidList.length; i++) {
      const s = solidList[i];
      const cx = Math.max(s.x, Math.min(rx, s.x + s.w));
      const cy = Math.max(s.y, Math.min(ry, s.y + s.h));
      const dx = rx - cx;
      const dy = ry - cy;
      const d2 = dx * dx + dy * dy;
      const minD = r + 3;
      if (d2 < minD * minD) {
        if (d2 > 0.0001) {
          const d = Math.sqrt(d2);
          rx += (dx / d) * (minD - d + 1);
          ry += (dy / d) * (minD - d + 1);
        } else {
          // Center is inside solid: eject toward nearest edge
          const dl = Math.abs(rx - s.x);
          const dr = Math.abs(s.x + s.w - rx);
          const dt = Math.abs(ry - s.y);
          const db = Math.abs(s.y + s.h - ry);
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) rx = s.x - minD - 1;
          else if (m === dr) rx = s.x + s.w + minD + 1;
          else if (m === dt) ry = s.y - minD - 1;
          else ry = s.y + s.h + minD + 1;
        }
        moved = true;
      }
    }
    if (!moved) break;
  }

  // Re-verify inside walkable rect after solid ejection
  if (rects.length > 0 && !isInsideAny(rx, ry, 8)) {
    const fallbackRect =
      (preferredRoomId != null && Array.isArray(rooms)
        ? rooms.find((rm) => rm.id === preferredRoomId)
        : null) || rects[0];
    if (fallbackRect) {
      rx = Math.max(fallbackRect.x + 24, Math.min(fallbackRect.x + fallbackRect.w - 24, rx));
      ry = Math.max(fallbackRect.y + 24, Math.min(fallbackRect.y + fallbackRect.h - 24, ry));
    }
  }
  return { x: Math.round(rx), y: Math.round(ry) };
}

export interface CisternStageAnchors {
  spawn: WorldPos;
  westGate: WorldPos;
  eastGate: WorldPos;
  resonantDoor: WorldPos;
  center: WorldPos;
  braziers: WorldPos[];
  depositories: WorldPos[];
  pillarSpots?: WorldPos[];
  keeperWings?: WorldPos[];
  geyserSpots?: { x: number; y: number; period: number; phase: number }[];
  stele: WorldPos;
  statues: WorldPos[];
  secretSymbol: WorldPos;
  enemySpawns: WorldPos[];
  bossSpawn: WorldPos;
  twinSpawns: [WorldPos, WorldPos];
  poolPositions: [WorldPos, WorldPos];
}

export function getCisternStageAnchors(stage: number): CisternStageAnchors {
  if (stage === 1) {
    return {
      spawn: { x: 155, y: 480 },
      westGate: { x: 96, y: 480 },
      eastGate: { x: 1165, y: 480 },
      resonantDoor: { x: 1085, y: 480 },
      center: { x: 600, y: 480 },
      braziers: [
        { x: 512, y: 422 }, // West Courtyard Oracle
        { x: 600, y: 368 }, // Apex Courtyard Oracle beneath the Sluice Face
        { x: 688, y: 422 }  // East Courtyard Oracle
      ],
      depositories: [
        { x: 520, y: 150 },
        { x: 680, y: 810 }
      ],
      stele: { x: 200, y: 480 },
      statues: [
        { x: 460, y: 420 },
        { x: 600, y: 420 },
        { x: 740, y: 420 }
      ],
      secretSymbol: { x: 600, y: 134 },
      enemySpawns: [
        { x: 985, y: 448 },
        { x: 985, y: 512 }
      ],
      bossSpawn: { x: 690, y: 480 },
      twinSpawns: [
        { x: 520, y: 460 },
        { x: 720, y: 460 }
      ],
      poolPositions: [
        { x: 480, y: 480 },
        { x: 720, y: 480 }
      ]
    };
  }
  if (stage === 2) {
    return {
      spawn: { x: 136, y: 610 },
      westGate: { x: 84, y: 610 },
      eastGate: { x: 1658, y: 610 },
      resonantDoor: { x: 1585, y: 610 },
      center: { x: 880, y: 610 },
      braziers: [
        { x: 645, y: 462 },
        { x: 880, y: 418 },
        { x: 1115, y: 462 },
        { x: 1115, y: 758 },
        { x: 880, y: 802 },
        { x: 645, y: 758 }
      ],
      // 6 Rim Oracles placed cleanly on the Floodgate Dais orbit ring (outside 135px boss tether, readable in playback view)
      depositories: [
        { x: 645, y: 462 },  // NW Rim Oracle
        { x: 880, y: 418 },  // N  Crown Rim Oracle
        { x: 1115, y: 462 }, // NE Rim Oracle
        { x: 1115, y: 758 }, // SE Rim Oracle
        { x: 880, y: 802 },  // S  Sump Rim Oracle
        { x: 645, y: 758 }   // SW Rim Oracle
      ],
      keeperWings: [
        { x: 520, y: 430 },
        { x: 1240, y: 430 },
        { x: 880, y: 825 }
      ],
      pillarSpots: [
        { x: 645, y: 462 },
        { x: 1115, y: 462 },
        { x: 880, y: 802 }
      ],
      stele: { x: 205, y: 610 },
      statues: [
        { x: 640, y: 430 },
        { x: 880, y: 430 },
        { x: 1120, y: 430 }
      ],
      secretSymbol: { x: 1220, y: 350 },
      enemySpawns: [
        { x: 470, y: 455 },
        { x: 1290, y: 455 },
        { x: 470, y: 765 },
        { x: 1290, y: 765 }
      ],
      bossSpawn: { x: 880, y: 610 },
      twinSpawns: [
        { x: 740, y: 610 },
        { x: 1020, y: 610 }
      ],
      poolPositions: [
        { x: 640, y: 610 },
        { x: 1120, y: 610 }
      ]
    };
  }
  if (stage === 3) {
    return {
      spawn: { x: 145, y: 480 },
      westGate: { x: 90, y: 480 },
      eastGate: { x: 1345, y: 480 },
      resonantDoor: { x: 1265, y: 480 },
      center: { x: 680, y: 480 },
      braziers: [
        { x: 580, y: 140 },
        { x: 680, y: 480 },
        { x: 680, y: 832 }
      ],
      depositories: [
        { x: 580, y: 140 },
        { x: 680, y: 832 }
      ],
      stele: { x: 205, y: 480 }, // Memory Stele Vestibule
      statues: [
        { x: 495, y: 392 },
        { x: 680, y: 392 },
        { x: 865, y: 392 },
        { x: 495, y: 568 },
        { x: 680, y: 568 },
        { x: 865, y: 568 }
      ],
      secretSymbol: { x: 970, y: 140 }, // Hidden Soul Crypt (NE Wing)
      enemySpawns: [
        { x: 545, y: 480 },
        { x: 815, y: 480 },
        { x: 580, y: 145 },
        { x: 680, y: 825 },
        { x: 970, y: 145 },
        { x: 1190, y: 480 }
      ],
      bossSpawn: { x: 760, y: 480 },
      twinSpawns: [
        { x: 540, y: 480 },
        { x: 780, y: 480 }
      ],
      poolPositions: [
        { x: 520, y: 480 },
        { x: 780, y: 480 }
      ]
    };
  }
  if (stage === 4) {
    return {
      spawn: { x: 145, y: 430 },
      westGate: { x: 90, y: 430 },
      eastGate: { x: 1275, y: 430 },
      resonantDoor: { x: 1190, y: 430 },
      center: { x: 690, y: 440 },
      braziers: [
        { x: 670, y: 130 },
        { x: 690, y: 440 },
        { x: 670, y: 742 }
      ],
      depositories: [
        { x: 670, y: 130 },
        { x: 670, y: 742 }
      ],
      stele: { x: 210, y: 430 },
      statues: [
        { x: 520, y: 420 },
        { x: 690, y: 420 },
        { x: 860, y: 420 }
      ],
      secretSymbol: { x: 670, y: 130 },
      enemySpawns: [
        { x: 540, y: 360 },
        { x: 840, y: 360 },
        { x: 670, y: 135 },
        { x: 670, y: 740 }
      ],
      bossSpawn: { x: 690, y: 440 },
      twinSpawns: [
        { x: 600, y: 395 },
        { x: 800, y: 485 }
      ],
      poolPositions: [
        { x: 515, y: 385 },
        { x: 845, y: 495 }
      ]
    };
  }
  if (stage === 5) {
    return {
      spawn: { x: 140, y: 390 },
      westGate: { x: 84, y: 390 },
      eastGate: { x: 2290, y: 390 },
      resonantDoor: { x: 2220, y: 390 },
      center: { x: 1200, y: 390 },
      braziers: [
        { x: 1200, y: 390 },
        { x: 1200, y: 390 },
        { x: 1200, y: 390 }
      ],
      depositories: [
        { x: 1200, y: 390 },
        { x: 1200, y: 390 }
      ],
      geyserSpots: [],
      stele: { x: 220, y: 390 },
      statues: [
        { x: 960, y: 390 },
        { x: 1200, y: 390 },
        { x: 1440, y: 390 }
      ],
      secretSymbol: { x: 1200, y: 390 },
      enemySpawns: [],
      bossSpawn: { x: 2150, y: 390 },
      twinSpawns: [
        { x: 1050, y: 390 },
        { x: 1350, y: 390 }
      ],
      poolPositions: [
        { x: 960, y: 390 },
        { x: 1440, y: 390 }
      ]
    };
  }
  // Stage 6 — The Heart of the Cistern
  return {
    spawn: { x: 145, y: 470 },
    westGate: { x: 90, y: 470 },
    eastGate: { x: 1270, y: 470 },
    resonantDoor: { x: 1190, y: 470 },
    center: { x: 690, y: 470 },
    braziers: [
      { x: 690, y: 116 },
      { x: 690, y: 470 },
      { x: 690, y: 824 }
    ],
    depositories: [
      { x: 545, y: 345 },
      { x: 835, y: 345 },
      { x: 690, y: 615 }
    ],
    pillarSpots: [
      { x: 520, y: 470 },
      { x: 690, y: 335 },
      { x: 860, y: 470 }
    ],
    stele: { x: 200, y: 470 },
    statues: [
      { x: 520, y: 470 },
      { x: 690, y: 470 },
      { x: 860, y: 470 }
    ],
    secretSymbol: { x: 690, y: 116 },
    enemySpawns: [
      { x: 510, y: 340 },
      { x: 870, y: 340 },
      { x: 510, y: 600 },
      { x: 870, y: 600 },
      { x: 690, y: 120 },
      { x: 690, y: 820 }
    ],
    bossSpawn: { x: 690, y: 470 },
    twinSpawns: [
      { x: 560, y: 470 },
      { x: 820, y: 470 }
    ],
    poolPositions: [
      { x: 520, y: 470 },
      { x: 860, y: 470 }
    ]
  };
}

interface CisternWingDef {
  id: number;
  name: string;
  role: 'entrance' | 'combat' | 'landmark' | 'treasure' | 'elite' | 'exit';
  outdoor: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CisternLinkDef {
  from: number;
  to: number;
  dir: 'horizontal' | 'vertical';
  isBridge?: boolean;
}

/**
 * THE CISTERN RELIQUARY — Deterministic, Hand-Authored Interconnected Multi-Wing Cathedral Layouts!
 * Every Stage (I–VI) has a fixed set architectural blueprint with named wings, connecting bridges/corridors,
 * carved doorway openings, and clear sightlines (never randomly generated).
 */
export function buildIsoCisternArena(stage: number, _segmentId?: string): IsoArenaLayout {
  const anchors = getCisternStageAnchors(stage);
  let ww = 1280;
  let wh = 960;
  let stageName = `Cistern Stage ${stage}`;
  let wingDefs: CisternWingDef[] = [];
  let linkDefs: CisternLinkDef[] = [];

  if (stage === 1) {
    ww = 1280;
    wh = 960;
    stageName = 'Cistern I · Outer Sluice & Oracle Courtyard';
    wingDefs = [
      { id: 0, name: 'West Entry Vestibule', role: 'entrance', outdoor: false, x: 50, y: 350, w: 240, h: 260 },
      { id: 1, name: 'Central Sluice Courtyard', role: 'landmark', outdoor: true, x: 340, y: 288, w: 520, h: 388 },
      { id: 2, name: 'South Basin Wing', role: 'combat', outdoor: false, x: 430, y: 736, w: 340, h: 180 },
      { id: 3, name: 'East Floodgate Apron', role: 'exit', outdoor: false, x: 920, y: 340, w: 310, h: 280 }
    ];
    linkDefs = [
      { from: 0, to: 1, dir: 'horizontal', isBridge: false },
      { from: 1, to: 2, dir: 'vertical', isBridge: true },
      { from: 1, to: 3, dir: 'horizontal', isBridge: false }
    ];
  } else if (stage === 2) {
    ww = 1760;
    wh = 1220;
    stageName = "Cistern II · Thalassar's Floodgate Hall";
    wingDefs = [
      { id: 0, name: 'West Sluice Intake', role: 'entrance', outdoor: false, x: 44, y: 480, w: 230, h: 260 },
      { id: 1, name: "Thalassar's Floodgate Hall", role: 'landmark', outdoor: false, x: 340, y: 210, w: 1080, h: 800 },
      { id: 2, name: 'East Reservoir Lock', role: 'exit', outdoor: false, x: 1480, y: 485, w: 236, h: 250 }
    ];
    linkDefs = [
      { from: 0, to: 1, dir: 'horizontal', isBridge: false },
      { from: 1, to: 2, dir: 'horizontal', isBridge: false }
    ];
  } else if (stage === 3) {
    ww = 1480;
    wh = 980;
    stageName = 'Cistern III · Whispering Gallery & Choir Wings';
    wingDefs = [
      { id: 0, name: 'Memory Stele Vestibule', role: 'entrance', outdoor: false, x: 46, y: 350, w: 224, h: 260 },
      { id: 1, name: 'Whispering Nave', role: 'landmark', outdoor: false, x: 340, y: 264, w: 680, h: 432 },
      { id: 2, name: 'North Choir Alcove', role: 'combat', outdoor: true, x: 420, y: 48, w: 320, h: 184 },
      { id: 3, name: 'Hidden Soul Crypt', role: 'treasure', outdoor: false, x: 820, y: 48, w: 300, h: 184 },
      { id: 4, name: 'South Resonance Cloister', role: 'elite', outdoor: false, x: 490, y: 740, w: 380, h: 184 },
      { id: 5, name: 'East Gallery Gatehouse', role: 'exit', outdoor: false, x: 1100, y: 350, w: 330, h: 260 }
    ];
    linkDefs = [
      { from: 0, to: 1, dir: 'horizontal', isBridge: false },
      { from: 2, to: 1, dir: 'vertical', isBridge: true },
      { from: 2, to: 3, dir: 'horizontal', isBridge: false },
      { from: 1, to: 4, dir: 'vertical', isBridge: false },
      { from: 1, to: 5, dir: 'horizontal', isBridge: false }
    ];
  } else if (stage === 4) {
    ww = 1380;
    wh = 860;
    stageName = 'Cistern IV · Mirror Causeway & Twin Sanctum';
    wingDefs = [
      { id: 0, name: 'Still Water Causeway', role: 'entrance', outdoor: true, x: 46, y: 300, w: 264, h: 260 },
      { id: 1, name: 'Silver Reflection Wing', role: 'combat', outdoor: true, x: 450, y: 48, w: 460, h: 160 },
      { id: 2, name: 'Twin Mirror Sanctum', role: 'landmark', outdoor: false, x: 380, y: 264, w: 620, h: 352 },
      { id: 3, name: 'Obsidian Tide Wing', role: 'combat', outdoor: false, x: 450, y: 672, w: 460, h: 146 },
      { id: 4, name: 'East Prism Threshold', role: 'exit', outdoor: false, x: 1070, y: 310, w: 264, h: 240 }
    ];
    linkDefs = [
      { from: 0, to: 2, dir: 'horizontal', isBridge: true },
      { from: 1, to: 2, dir: 'vertical', isBridge: true },
      { from: 2, to: 3, dir: 'vertical', isBridge: false },
      { from: 2, to: 4, dir: 'horizontal', isBridge: false }
    ];
  } else if (stage === 5) {
    ww = 2400;
    wh = 780;
    stageName = 'Cistern V · The Heart Approach';
    wingDefs = [
      { id: 0, name: 'West Viaduct Threshold', role: 'entrance', outdoor: true, x: 50, y: 260, w: 260, h: 260 },
      { id: 1, name: 'The Long Aqueduct Nave', role: 'landmark', outdoor: true, x: 350, y: 278, w: 1660, h: 224 },
      { id: 2, name: 'Heart Threshold Dais', role: 'exit', outdoor: true, x: 2050, y: 260, w: 300, h: 260 }
    ];
    linkDefs = [
      { from: 0, to: 1, dir: 'horizontal', isBridge: true },
      { from: 1, to: 2, dir: 'horizontal', isBridge: true }
    ];
  } else {
    ww = 1380;
    wh = 940;
    stageName = 'Cistern VI · The Heart Cathedral & Echo Wings';
    wingDefs = [
      { id: 0, name: 'Reliquary Threshold', role: 'entrance', outdoor: false, x: 46, y: 340, w: 244, h: 260 },
      { id: 1, name: 'Heart Cathedral Dome', role: 'landmark', outdoor: false, x: 360, y: 240, w: 660, h: 460 },
      { id: 2, name: 'North Echo Nave', role: 'combat', outdoor: false, x: 510, y: 46, w: 360, h: 140 },
      { id: 3, name: 'South Tide Reliquary', role: 'combat', outdoor: false, x: 510, y: 754, w: 360, h: 140 },
      { id: 4, name: 'Vault of the Sunken Crown', role: 'exit', outdoor: true, x: 1090, y: 340, w: 244, h: 260 }
    ];
    linkDefs = [
      { from: 0, to: 1, dir: 'horizontal', isBridge: false },
      { from: 2, to: 1, dir: 'vertical', isBridge: false },
      { from: 1, to: 3, dir: 'vertical', isBridge: false },
      { from: 1, to: 4, dir: 'horizontal', isBridge: true }
    ];
  }

  const rooms = wingDefs.map((wd) => ({
    id: wd.id,
    gx: Math.round(wd.x / 300),
    gy: Math.round(wd.y / 300),
    x: wd.x,
    y: wd.y,
    w: wd.w,
    h: wd.h,
    role: wd.role,
    outdoor: wd.outdoor,
    name: wd.name,
    landmarkKind: wd.role === 'landmark' ? 'canal_quay' : undefined,
    connections: [] as ('N' | 'E' | 'S' | 'W')[],
    discovered: wd.role === 'entrance' || wd.role === 'landmark',
    spawned: true,
    cleared: false,
    enemySpots: [] as WorldPos[],
    chestSpots: [] as WorldPos[]
  }));

  const corridors: any[] = [];
  const solids: IsoSolid[] = [];
  const decals: IsoDecal[] = [];
  const props: IsoProp[] = [];
  const WALL_T = 22;
  const CORR_SPAN = 116;
  const CORR_PEN = WALL_T + 14;

  // Build connecting corridors / aqueduct bridges
  linkDefs.forEach((lk) => {
    const rA = rooms[lk.from];
    const rB = rooms[lk.to];
    if (!rA || !rB) return;
    if (lk.dir === 'horizontal') {
      const leftR = rA.x < rB.x ? rA : rB;
      const rightR = rA.x < rB.x ? rB : rA;
      leftR.connections.push('E');
      rightR.connections.push('W');
      const cx1 = leftR.x + leftR.w - CORR_PEN;
      const cx2 = rightR.x + CORR_PEN;
      const wallX1 = leftR.x + leftR.w;
      const wallX2 = rightR.x;
      const wallSpan = Math.max(0, wallX2 - wallX1);
      const overlapTop = Math.max(leftR.y + 24, rightR.y + 24);
      const overlapBot = Math.min(leftR.y + leftR.h - 24, rightR.y + rightR.h - 24);
      const midY = (overlapTop + overlapBot) * 0.5;
      const cy = Math.round(midY - CORR_SPAN * 0.5);
      const cw = Math.max(24, cx2 - cx1);
      corridors.push({
        x: cx1,
        y: cy,
        w: cw,
        h: CORR_SPAN,
        dir: 'horizontal',
        outdoor: leftR.outdoor && rightR.outdoor,
        isBridge: Boolean(lk.isBridge),
        fromRoomId: leftR.id,
        toRoomId: rightR.id
      });
      decals.push({
        x: cx1,
        y: cy + 12,
        w: cw,
        h: CORR_SPAN - 24,
        kind: lk.isBridge ? 'planks' : 'carpet',
        color: '#1b4757',
        alpha: 0.48
      });
      if (wallSpan > 0) {
        solids.push(
          { x: wallX1, y: cy - WALL_T, w: wallSpan, h: WALL_T, wallH: lk.isBridge ? 14 : 26, kind: lk.isBridge ? 'fence' : 'wall', material: 'brine', occludes: false, blocksShots: !lk.isBridge },
          { x: wallX1, y: cy + CORR_SPAN, w: wallSpan, h: WALL_T, wallH: 14, kind: lk.isBridge ? 'fence' : 'wall', material: 'brine', occludes: false, blocksShots: false }
        );
      }
      props.push(
        { x: wallX1 - 2, y: cy + 6, kind: 'lantern', color: '#7fe0ff' },
        { x: wallX2 + 2, y: cy + 6, kind: 'lantern', color: '#7fe0ff' }
      );
    } else {
      const topR = rA.y < rB.y ? rA : rB;
      const botR = rA.y < rB.y ? rB : rA;
      topR.connections.push('S');
      botR.connections.push('N');
      const cy1 = topR.y + topR.h - CORR_PEN;
      const cy2 = botR.y + CORR_PEN;
      const wallY1 = topR.y + topR.h;
      const wallY2 = botR.y;
      const wallSpan = Math.max(0, wallY2 - wallY1);
      const overlapLeft = Math.max(topR.x + 24, botR.x + 24);
      const overlapRight = Math.min(topR.x + topR.w - 24, botR.x + botR.w - 24);
      const midX = (overlapLeft + overlapRight) * 0.5;
      const cx = Math.round(midX - CORR_SPAN * 0.5);
      const ch = Math.max(24, cy2 - cy1);
      corridors.push({
        x: cx,
        y: cy1,
        w: CORR_SPAN,
        h: ch,
        dir: 'vertical',
        outdoor: topR.outdoor && botR.outdoor,
        isBridge: Boolean(lk.isBridge),
        fromRoomId: topR.id,
        toRoomId: botR.id
      });
      decals.push({
        x: cx + 14,
        y: cy1,
        w: CORR_SPAN - 28,
        h: ch,
        kind: lk.isBridge ? 'planks' : 'carpet',
        color: '#1b4757',
        alpha: 0.48
      });
      if (wallSpan > 0) {
        solids.push(
          { x: cx - WALL_T, y: wallY1, w: WALL_T, h: wallSpan, wallH: lk.isBridge ? 14 : 24, kind: lk.isBridge ? 'fence' : 'wall', material: 'brine', occludes: false, blocksShots: !lk.isBridge },
          { x: cx + CORR_SPAN, y: wallY1, w: WALL_T, h: wallSpan, wallH: lk.isBridge ? 14 : 24, kind: lk.isBridge ? 'fence' : 'wall', material: 'brine', occludes: false, blocksShots: !lk.isBridge }
        );
      }
      props.push(
        { x: cx + 8, y: wallY1 - 2, kind: 'lantern', color: '#7fe0ff' },
        { x: cx + CORR_SPAN - 8, y: wallY2 + 2, kind: 'lantern', color: '#7fe0ff' }
      );
    }
  });

  // Carve perimeter walls around each wing leaving wide, sliver-free doorway openings for corridors
  const subtractHoles = (start: number, end: number, holes: [number, number][]): [number, number][] => {
    let segs: [number, number][] = [[start, end]];
    holes.sort((a, b) => a[0] - b[0]).forEach(([hs, he]) => {
      const next: [number, number][] = [];
      segs.forEach(([s, e]) => {
        if (he <= s || hs >= e) {
          next.push([s, e]);
        } else {
          if (hs > s + 24) next.push([s, hs]);
          if (he < e - 24) next.push([he, e]);
        }
      });
      segs = next;
    });
    return segs;
  };

  rooms.forEach((rm) => {
    const holesN: [number, number][] = [];
    const holesS: [number, number][] = [];
    const holesW: [number, number][] = [];
    const holesE: [number, number][] = [];
    corridors.forEach((c) => {
      if (c.dir === 'horizontal') {
        if (c.x <= rm.x + rm.w + WALL_T && c.x + c.w >= rm.x + rm.w - WALL_T) holesE.push([c.y - 12, c.y + c.h + 12]);
        if (c.x <= rm.x + WALL_T && c.x + c.w >= rm.x - WALL_T) holesW.push([c.y - 12, c.y + c.h + 12]);
      } else {
        if (c.y <= rm.y + rm.h + WALL_T && c.y + c.h >= rm.y + rm.h - WALL_T) holesS.push([c.x - 12, c.x + c.w + 12]);
        if (c.y <= rm.y + WALL_T && c.y + c.h >= rm.y - WALL_T) holesN.push([c.x - 12, c.x + c.w + 12]);
      }
    });

    const wKind: IsoSolid['kind'] = rm.outdoor ? 'water' : 'wall';
    const wMat: IsoSolid['material'] = rm.outdoor ? 'water' : 'brine';
    const topH = rm.outdoor ? 8 : 30;
    const botH = rm.outdoor ? 8 : 14;
    const sideH = rm.outdoor ? 8 : 24;

    subtractHoles(rm.x - WALL_T, rm.x + rm.w + WALL_T, holesN).forEach(([s, e]) =>
      solids.push({ x: s, y: rm.y - WALL_T, w: e - s, h: WALL_T, wallH: topH, kind: wKind, material: wMat, occludes: false, blocksShots: !rm.outdoor })
    );
    subtractHoles(rm.x - WALL_T, rm.x + rm.w + WALL_T, holesS).forEach(([s, e]) =>
      solids.push({ x: s, y: rm.y + rm.h, w: e - s, h: WALL_T, wallH: botH, kind: wKind, material: wMat, occludes: false, blocksShots: false })
    );
    subtractHoles(rm.y, rm.y + rm.h, holesW).forEach(([s, e]) =>
      solids.push({ x: rm.x - WALL_T, y: s, w: WALL_T, h: e - s, wallH: sideH, kind: wKind, material: wMat, occludes: false, blocksShots: !rm.outdoor })
    );
    subtractHoles(rm.y, rm.y + rm.h, holesE).forEach(([s, e]) =>
      solids.push({ x: rm.x + rm.w, y: s, w: WALL_T, h: e - s, wallH: sideH, kind: wKind, material: wMat, occludes: false, blocksShots: !rm.outdoor })
    );

    // Wing floor decals & subtle moisture
    decals.push({
      x: rm.x + 28,
      y: rm.y + 24,
      w: Math.max(40, rm.w - 56),
      h: Math.max(30, rm.h - 48),
      kind: rm.role === 'landmark' ? 'mosaic' : 'rug',
      color: rm.role === 'landmark' ? '#38bdf8' : '#1b4757',
      alpha: rm.role === 'landmark' ? 0.48 : 0.38
    });
    if (rm.role === 'entrance' || rm.role === 'exit' || rm.role === 'combat' || rm.role === 'elite') {
      decals.push({
        x: rm.x + rm.w * 0.5 - 42,
        y: rm.y + rm.h * 0.5 - 26,
        w: 84,
        h: 52,
        kind: 'sigil',
        color: rm.role === 'elite' ? '#c084fc' : rm.role === 'exit' ? '#fde047' : '#7fe0ff'
      });
      props.push(
        { x: rm.x + 26, y: rm.y + 24, kind: 'brazier', color: rm.role === 'exit' ? '#fde68a' : '#7fe0ff' },
        { x: rm.x + rm.w - 26, y: rm.y + 24, kind: 'brazier', color: rm.role === 'exit' ? '#fde68a' : '#7fe0ff' }
      );
    }
    decals.push({
      x: rm.x + 42,
      y: rm.y + rm.h - 54,
      w: 44,
      h: 20,
      kind: 'puddle',
      seed: rm.id * 17 + stage * 5
    });
    decals.push({
      x: rm.x + rm.w - 92,
      y: rm.y + 34,
      w: 36,
      h: 16,
      kind: 'puddle',
      seed: rm.id * 31 + stage * 9
    });
  });

  // Bespoke interior architectural landmarks per stage (strictly clear of doorways/spawns)
  const mainRoom = rooms.find((r) => r.role === 'landmark') || rooms[1] || rooms[0];
  const mcx = mainRoom.x + mainRoom.w * 0.5;
  const mcy = mainRoom.y + mainRoom.h * 0.5;

  if (stage === 1) {
    // 4 symmetrical courtyard pillars + echo bells + east gate valves
    solids.push(
      { x: mcx - 142, y: mcy - 104, w: 26, h: 24, wallH: 34, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true },
      { x: mcx + 116, y: mcy - 104, w: 26, h: 24, wallH: 34, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true },
      { x: mcx - 142, y: mcy + 80, w: 26, h: 24, wallH: 34, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true },
      { x: mcx + 116, y: mcy + 80, w: 26, h: 24, wallH: 34, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true }
    );
    props.push(
      { x: mcx - 129, y: mcy - 114, kind: 'echo_bell', color: '#38bdf8' },
      { x: mcx + 129, y: mcy - 114, kind: 'echo_bell', color: '#38bdf8' },
      { x: anchors.eastGate.x - 42, y: anchors.eastGate.y - 68, kind: 'pipe_valve', color: '#38bdf8' },
      { x: anchors.eastGate.x - 42, y: anchors.eastGate.y + 68, kind: 'pipe_valve', color: '#38bdf8' }
    );
  } else if (stage === 2) {
    // 4 heavy corner buttress piers far from central boss dais and 6 Rim Oracles
    [mcx - 430, mcx + 400].forEach((px) =>
      [mcy - 300, mcy + 274].forEach((py) => {
        solids.push({ x: px, y: py, w: 30, h: 26, wallH: 46, kind: 'pillar', material: 'metal', occludes: true, blocksShots: true });
        props.push({ x: px + 15, y: py - 10, kind: 'pipe_valve', color: '#38bdf8' });
      })
    );
  } else if (stage === 3) {
    [mcx - 210, mcx, mcx + 210].forEach((px) => {
      solids.push(
        { x: px - 14, y: mcy - 166, w: 28, h: 24, wallH: 34, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true },
        { x: px - 14, y: mcy + 142, w: 28, h: 24, wallH: 34, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true }
      );
      props.push({ x: px, y: mcy - 176, kind: 'echo_bell', color: '#9bf2ea' });
    });
    props.push({ x: anchors.secretSymbol.x, y: anchors.secretSymbol.y - 34, kind: 'crystal', color: '#c084fc' });
  } else if (stage === 4) {
    [mcx - 205, mcx + 177].forEach((px) =>
      [mcy - 106, mcy + 82].forEach((py) => {
        solids.push({ x: px, y: py, w: 28, h: 24, wallH: 32, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true });
      })
    );
    props.push(
      { x: anchors.poolPositions[0].x, y: mcy - 118, kind: 'crystal', color: '#7fe0ff' },
      { x: anchors.poolPositions[1].x, y: mcy - 118, kind: 'crystal', color: '#e879f9' }
    );
  } else if (stage === 5) {
    // Sweeping processional colonnade piers flanking the long nave toward the glowing Heart light
    [520, 790, 1060, 1330, 1600, 1870].forEach((px) => {
      solids.push(
        { x: px - 14, y: mcy - 102, w: 28, h: 24, wallH: 42, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true },
        { x: px - 14, y: mcy + 78, w: 28, h: 24, wallH: 42, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true }
      );
      props.push(
        { x: px, y: mcy - 110, kind: 'brazier', color: '#fde68a' },
        { x: px, y: mcy + 108, kind: 'brazier', color: '#fde68a' }
      );
    });
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const px = Math.round(mcx + Math.cos(a) * 235);
      const py = Math.round(mcy + Math.sin(a) * 145);
      solids.push({ x: px - 15, y: py - 14, w: 30, h: 28, wallH: 36, kind: 'pillar', material: 'brine', occludes: true, blocksShots: true });
      props.push({ x: px, y: py - 16, kind: 'crystal', color: i % 2 === 0 ? '#38bdf8' : '#c084fc' });
    }
  }

  // Final guaranteed doorway-clearance pass: ZERO walls or pillars may ever clip into any corridor or threshold mouth!
  const clearSolids = solids.filter((b) => {
    for (let ci = 0; ci < corridors.length; ci++) {
      const c = corridors[ci];
      const padX = c.dir === 'horizontal' ? 14 : -4;
      const padY = c.dir === 'vertical' ? 14 : -4;
      const cx0 = c.x - padX;
      const cy0 = c.y - padY;
      const cx1 = c.x + c.w + padX;
      const cy1 = c.y + c.h + padY;
      const overlaps = b.x < cx1 && b.x + b.w > cx0 && b.y < cy1 && b.y + b.h > cy0;
      if (overlaps) {
        // Strip pillars near doorways or any wall sliver protruding inside a corridor mouth
        if (b.kind === 'pillar') return false;
        const innerOverlaps = b.x < c.x + c.w - 2 && b.x + b.w > c.x + 2 && b.y < c.y + c.h - 2 && b.y + b.h > c.y + 2;
        if (innerOverlaps) return false;
      }
    }
    return true;
  });

  const elevations: IsoElevationZone[] = [];
  const stairs: IsoStairZone[] = [];
  if (stage === 2) {
    elevations.push({ id: 'floodgate_dais', x: mcx - 210, y: mcy - 140, w: 420, h: 280, elev: 9, material: 'brine', rimColor: '#fbbf24' });
    stairs.push(
      { x: mcx - 242, y: mcy - 34, w: 32, h: 68, fromElev: 0, toElev: 9, dir: 'E', treads: 5 },
      { x: mcx + 210, y: mcy - 34, w: 32, h: 68, fromElev: 0, toElev: 9, dir: 'W', treads: 5 }
    );
  } else if (stage === 6) {
    elevations.push({ id: 'heart_dais', x: mcx - 170, y: mcy - 130, w: 340, h: 260, elev: 9, material: 'brine', rimColor: '#7fe0ff' });
    stairs.push(
      { x: mcx - 198, y: mcy - 30, w: 28, h: 60, fromElev: 0, toElev: 9, dir: 'E', treads: 5 },
      { x: mcx + 170, y: mcy - 30, w: 28, h: 60, fromElev: 0, toElev: 9, dir: 'W', treads: 5 }
    );
  } else if (stage !== 5 && mainRoom.w >= 340 && mainRoom.h >= 240) {
    const dw = Math.round(mainRoom.w * 0.42);
    const dh = Math.round(mainRoom.h * 0.44);
    const dx = Math.round(mcx - dw * 0.5);
    const dy = Math.round(mcy - dh * 0.5);
    elevations.push({ id: `cistern_${stage}_dais`, x: dx, y: dy, w: dw, h: dh, elev: 7, material: 'brine', rimColor: '#38bdf8' });
    stairs.push(
      { x: dx - 24, y: mcy - 24, w: 24, h: 48, fromElev: 0, toElev: 7, dir: 'E', treads: 4 },
      { x: dx + dw, y: mcy - 24, w: 24, h: 48, fromElev: 0, toElev: 7, dir: 'W', treads: 4 }
    );
  }

  return {
    template: 'zone_graph',
    name: stageName,
    ww,
    wh,
    spawn: anchors.spawn,
    solids: clearSolids,
    decals,
    props,
    elevations,
    stairs,
    rooms,
    corridors,
    actThemeId: 'cistern_reliquary',
    exits: [{ x: anchors.eastGate.x, y: anchors.eastGate.y, edge: 'right', kind: 'main' }],
    chestSpots: stage === 5 ? [] : [{ x: mcx, y: mcy + 88 }],
    enemySpots: anchors.enemySpawns
  };
}
