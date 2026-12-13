/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Procedural Multi-Room Isometric Zone Generator (PoE / Diablo Style)
 *
 * Replaces single cramped boxes with interconnected multi-room Zones on one continuous
 * 3/4 isometric floor plane:
 *   1. Graph first: selects a layout template ('line', 'line_branches', 'loop', 'hub_spokes')
 *      and assigns room roles ('entrance', 'combat', 'landmark', 'treasure', 'elite', 'exit').
 *   2. Geometry second: places generously scaled rooms (enough space to dodge-circle 4–6 foes)
 *      connected by short walkable corridors/bridges on N/E/S/W sockets.
 *   3. Act Identity & Outdoor Mix: every Act gets unique floor material, border treatment
 *      (trees/canals/iron fences/magma/chasm), 3–5 signature props, ambient light tint, and
 *      30–55% outdoor rooms (with open horizon/sky rims) where the Act permits.
 *   4. Spirit Wall Safety: Spirit Alcoves ONLY spawn in dedicated interior side pockets,
 *      strictly far away from entrances, corridors, and exits — never trapping the player's body.
 */

import type { IsoArenaLayout, IsoDecal, IsoProp, IsoSolid, WorldPos } from './isoWorld';
import { nudgeClearOfIsoSolids } from './isoWorld';

export type ZoneGraphTemplate = 'line' | 'line_branches' | 'loop' | 'hub_spokes';
export type ZoneRoomRole = 'entrance' | 'combat' | 'landmark' | 'treasure' | 'elite' | 'exit';
export type CardinalDir = 'N' | 'E' | 'S' | 'W';

export interface IsoZoneRoom {
  id: number;
  gx: number;
  gy: number;
  x: number;
  y: number;
  w: number;
  h: number;
  role: ZoneRoomRole;
  outdoor: boolean;
  name: string;
  landmarkKind?: string;
  connections: CardinalDir[];
  discovered: boolean;
  spawned?: boolean;
  cleared?: boolean;
  enemySpots: WorldPos[];
  chestSpots: WorldPos[];
}

export interface IsoZoneCorridor {
  x: number;
  y: number;
  w: number;
  h: number;
  dir: 'horizontal' | 'vertical';
  outdoor: boolean;
  isBridge?: boolean;
  fromRoomId: number;
  toRoomId: number;
}

export interface ActVisualTheme {
  id: string;
  outdoorChance: number; // 0 for pure underground vaults, 0.35–0.65 for outdoor-heavy acts
  borderKind: 'trees' | 'prism_fence' | 'canal_quay' | 'bog_mist' | 'magma_chasm' | 'void_railing' | 'spillway_cliff';
  skyTop: string;
  skyHorizon: string;
  lightTint: string;
  floorStyle: 'flagstone' | 'dirt_path' | 'prism_tile' | 'canal_slate' | 'bog_boardwalk' | 'iron_grate' | 'marble_quiet' | 'spillway_wet';
  landmarkNames: string[];
  combatRoomNames: string[];
  outdoorProps: IsoProp['kind'][];
  indoorProps: IsoProp['kind'][];
  propAccent: string;
}

export const ACT_VISUAL_THEMES: Record<string, ActVisualTheme> = {
  whisperwood: {
    id: 'whisperwood',
    outdoorChance: 0.62,
    borderKind: 'trees',
    skyTop: '#162624',
    skyHorizon: '#355c50',
    lightTint: 'rgba(180, 255, 200, 0.06)',
    floorStyle: 'dirt_path',
    landmarkNames: ['Fallen-Bough Bridge', 'Petrified Idol Clearing', 'Salt-Orchard Sanctuary'],
    combatRoomNames: ['Chalk-Root Glade', 'Cured Orchard Path', 'Salt-Rimmed Clearing', 'Ruined Chapel Yard', 'Hollow Bough Way'],
    outdoorProps: ['tree', 'fallen_log', 'standing_stone', 'lantern', 'idol'],
    indoorProps: ['column_broken', 'brazier', 'barrel', 'statue', 'banner'],
    propAccent: '#86efac'
  },
  moss_crypt: {
    id: 'moss_crypt',
    outdoorChance: 0.25,
    borderKind: 'prism_fence',
    skyTop: '#0d1b2e',
    skyHorizon: '#234a6e',
    lightTint: 'rgba(125, 220, 255, 0.065)',
    floorStyle: 'prism_tile',
    landmarkNames: ['Bone & Prism Colonnade', 'Shattered Burial Pit', 'Lensmaker’s Sun-Court'],
    combatRoomNames: ['Splinter Gallery', 'Refracted Tomb', 'Prism Causeway', 'Glass Ossuary', 'Mirror Nave'],
    outdoorProps: ['crystal', 'standing_stone', 'lantern', 'column_broken'],
    indoorProps: ['sarcophagus', 'crystal', 'brazier', 'statue', 'banner'],
    propAccent: '#7fe0ff'
  },
  sunken_aqueduct: {
    id: 'sunken_aqueduct',
    outdoorChance: 0.52,
    borderKind: 'canal_quay',
    skyTop: '#0b1829',
    skyHorizon: '#204a66',
    lightTint: 'rgba(96, 205, 255, 0.065)',
    floorStyle: 'canal_slate',
    landmarkNames: ['Open-Water Sluice Court', 'Drowned Ledger Quay', 'Grand Aqueduct Basin'],
    combatRoomNames: ['Flooded Scriptorium', 'Canal Walkway', 'Sluice Hall', 'Tide-Arch Gallery', 'Wright Wharf'],
    outdoorProps: ['fountain', 'bollard', 'pipe_valve', 'lantern', 'boat'],
    indoorProps: ['pipe_valve', 'echo_bell', 'brazier', 'barrel', 'column_broken'],
    propAccent: '#56ccf2'
  },
  thornmire: {
    id: 'thornmire',
    outdoorChance: 0.56,
    borderKind: 'bog_mist',
    skyTop: '#21150e',
    skyHorizon: '#4f311b',
    lightTint: 'rgba(255, 196, 105, 0.075)',
    floorStyle: 'bog_boardwalk',
    landmarkNames: ['Standing Stones in Mist', 'Candle-Spire Overlook', 'Melting Tallow Island'],
    combatRoomNames: ['Amber Bog Causeway', 'Wick-Hut Crossing', 'Tallow Marsh', 'Waxen Hollow', 'Candle Fen'],
    outdoorProps: ['standing_stone', 'tree', 'brazier', 'idol', 'lantern'],
    indoorProps: ['brazier', 'barrel', 'crate', 'banner', 'statue'],
    propAccent: '#fbbf24'
  },
  obsidian_vault: {
    id: 'obsidian_vault',
    outdoorChance: 0.15,
    borderKind: 'magma_chasm',
    skyTop: '#1f0d0c',
    skyHorizon: '#592014',
    lightTint: 'rgba(255, 128, 72, 0.075)',
    floorStyle: 'iron_grate',
    landmarkNames: ['Magma Window Vista', 'Sky-Gear Crucible', 'Tap-Keeper’s Great Forge'],
    combatRoomNames: ['Rusted Conduit Bay', 'Slag Foundry', 'Pressure Manifold', 'Iron Catwalk', 'Valve Vault'],
    outdoorProps: ['pipe_valve', 'anvil', 'brazier', 'column_broken'],
    indoorProps: ['anvil', 'pipe_valve', 'brazier', 'crate', 'banner'],
    propAccent: '#ff7a3d'
  },
  elder_sanctum: {
    id: 'elder_sanctum',
    outdoorChance: 0.35,
    borderKind: 'void_railing',
    skyTop: '#0d1020',
    skyHorizon: '#2a3354',
    lightTint: 'rgba(186, 198, 255, 0.06)',
    floorStyle: 'marble_quiet',
    landmarkNames: ['Soundless Belfry Terrace', 'Hollow Choir Cloister', 'Hush Starlight Court'],
    combatRoomNames: ['Whisperless Nave', 'Silent Colonnade', 'Muted Gallery', 'Choir Vestibule', 'Belfry Span'],
    outdoorProps: ['statue', 'standing_stone', 'crystal', 'lantern'],
    indoorProps: ['echo_bell', 'statue', 'column_broken', 'banner', 'brazier'],
    propAccent: '#c4b5fd'
  },
  ashen_citadel: {
    id: 'ashen_citadel',
    outdoorChance: 0.48,
    borderKind: 'spillway_cliff',
    skyTop: '#0d1c2b',
    skyHorizon: '#2a587a',
    lightTint: 'rgba(170, 232, 255, 0.075)',
    floorStyle: 'spillway_wet',
    landmarkNames: ['Open Spillway Overlook', 'Dissolving Horizon Causeway', 'Cistern Foundation Dais'],
    combatRoomNames: ['Clear-Rain Plaza', 'Spillway Gallery', 'Flooded Lock', 'Sky-Basin Terrace', 'Wright Bastion'],
    outdoorProps: ['fountain', 'pipe_valve', 'crystal', 'statue', 'lantern'],
    indoorProps: ['pipe_valve', 'brazier', 'statue', 'column_broken', 'banner'],
    propAccent: '#7fe0ff'
  },
  cistern_reliquary: {
    id: 'cistern_reliquary',
    outdoorChance: 0.35,
    borderKind: 'canal_quay',
    skyTop: '#071422',
    skyHorizon: '#163c54',
    lightTint: 'rgba(56, 189, 248, 0.08)',
    floorStyle: 'spillway_wet',
    landmarkNames: ['Central Sluice Courtyard', 'Whispering Nave', 'Heart Cathedral Dome'],
    combatRoomNames: ['Spillway Wing', 'Basin Wing', 'Choir Alcove', 'Reflection Wing', 'Counterweight Tower'],
    outdoorProps: ['fountain', 'pipe_valve', 'echo_bell', 'lantern', 'bollard'],
    indoorProps: ['echo_bell', 'pipe_valve', 'brazier', 'crystal', 'statue'],
    propAccent: '#38bdf8'
  }
};

export function getActVisualTheme(regionId?: string | null): ActVisualTheme {
  if (!regionId) return ACT_VISUAL_THEMES.whisperwood;
  return ACT_VISUAL_THEMES[regionId] || ACT_VISUAL_THEMES.whisperwood;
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

const OPPOSITE: Record<CardinalDir, CardinalDir> = { N: 'S', S: 'N', E: 'W', W: 'E' };
const DIR_DELTA: Record<CardinalDir, [number, number]> = {
  N: [0, -1],
  S: [0, 1],
  E: [1, 0],
  W: [-1, 0]
};

interface GraphNode {
  id: number;
  gx: number;
  gy: number;
  role: ZoneRoomRole;
  neighbors: Map<CardinalDir, number>;
  distFromStart: number;
}

function buildZoneGraph(
  rng: () => number,
  targetRooms: number,
  template: ZoneGraphTemplate
): GraphNode[] {
  const nodes: GraphNode[] = [];
  const byCoord = new Map<string, GraphNode>();
  const key = (gx: number, gy: number) => `${gx},${gy}`;

  const addNode = (gx: number, gy: number, role: ZoneRoomRole = 'combat'): GraphNode => {
    const k = key(gx, gy);
    const ex = byCoord.get(k);
    if (ex) return ex;
    const n: GraphNode = { id: nodes.length, gx, gy, role, neighbors: new Map(), distFromStart: 0 };
    nodes.push(n);
    byCoord.set(k, n);
    return n;
  };

  const connect = (a: GraphNode, b: GraphNode) => {
    const dx = b.gx - a.gx;
    const dy = b.gy - a.gy;
    let dir: CardinalDir | null = null;
    if (dx === 1 && dy === 0) dir = 'E';
    else if (dx === -1 && dy === 0) dir = 'W';
    else if (dx === 0 && dy === 1) dir = 'S';
    else if (dx === 0 && dy === -1) dir = 'N';
    if (!dir) return;
    a.neighbors.set(dir, b.id);
    b.neighbors.set(OPPOSITE[dir], a.id);
  };

  const start = addNode(0, 0, 'entrance');

  if (template === 'loop') {
    // 2x2 or 3x2 scenic loop + 1-2 side spurs so exploration loops back naturally
    const loopW = targetRooms >= 8 ? 3 : 2;
    const loopH = 2;
    const gridNodes: GraphNode[][] = [];
    for (let y = 0; y < loopH; y++) {
      gridNodes[y] = [];
      for (let x = 0; x < loopW; x++) {
        gridNodes[y][x] = addNode(x, y, x === 0 && y === 0 ? 'entrance' : 'combat');
      }
    }
    // Perimeter ring links
    for (let x = 0; x < loopW - 1; x++) {
      connect(gridNodes[0][x], gridNodes[0][x + 1]);
      connect(gridNodes[loopH - 1][x], gridNodes[loopH - 1][x + 1]);
    }
    connect(gridNodes[0][0], gridNodes[1][0]);
    connect(gridNodes[0][loopW - 1], gridNodes[1][loopW - 1]);
    // Extend exit & optional branch from far right
    const exitTail = addNode(loopW, rng() < 0.5 ? 0 : 1, 'exit');
    connect(gridNodes[exitTail.gy][loopW - 1], exitTail);
    if (nodes.length < targetRooms) {
      const spurBase = gridNodes[0][Math.min(1, loopW - 1)];
      const spur = addNode(spurBase.gx, -1, 'elite');
      connect(spurBase, spur);
    }
    if (nodes.length < targetRooms) {
      const spur2Base = gridNodes[1][Math.min(1, loopW - 1)];
      const spur2 = addNode(spur2Base.gx, 2, 'treasure');
      connect(spur2Base, spur2);
    }
  } else if (template === 'hub_spokes') {
    // Entrance -> Central Grand Landmark Hub -> 3–4 spokes (N, E, S, plus extended main exit)
    const hub = addNode(1, 0, 'landmark');
    connect(start, hub);
    const north = addNode(1, -1, 'elite');
    connect(hub, north);
    const south = addNode(1, 1, 'treasure');
    connect(hub, south);
    const east1 = addNode(2, 0, 'combat');
    connect(hub, east1);
    const east2 = addNode(3, 0, 'exit');
    connect(east1, east2);
    if (nodes.length < targetRooms) {
      const ne = addNode(2, -1, 'combat');
      connect(north, ne);
      connect(east1, ne);
    }
    if (nodes.length < targetRooms) {
      const se = addNode(2, 1, 'combat');
      connect(south, se);
    }
  } else if (template === 'line') {
    // Winding scenic spine with gentle turns + 1 side treasure pocket
    let cur = start;
    const mainLen = Math.max(4, targetRooms - 1);
    const dirChoices: CardinalDir[] = ['E', 'E', 'S', 'N'];
    for (let i = 1; i < mainLen; i++) {
      let placed: GraphNode | null = null;
      const tries = [...dirChoices].sort(() => rng() - 0.5);
      for (let ti = 0; ti < tries.length; ti++) {
        const d = tries[ti];
        const [dx, dy] = DIR_DELTA[d];
        const nx = cur.gx + dx;
        const ny = cur.gy + dy;
        if (nx < 0 || ny < -2 || ny > 2) continue;
        if (!byCoord.has(key(nx, ny))) {
          placed = addNode(nx, ny, 'combat');
          connect(cur, placed);
          cur = placed;
          break;
        }
      }
      if (!placed) {
        const nx = cur.gx + 1;
        placed = addNode(nx, cur.gy, 'combat');
        connect(cur, placed);
        cur = placed;
      }
    }
    // Add 1 side pocket off mid-spine
    const mid = nodes[Math.max(1, Math.floor(nodes.length * 0.45))];
    for (const d of ['N', 'S'] as CardinalDir[]) {
      const [dx, dy] = DIR_DELTA[d];
      if (!byCoord.has(key(mid.gx + dx, mid.gy + dy))) {
        const pocket = addNode(mid.gx + dx, mid.gy + dy, 'treasure');
        connect(mid, pocket);
        break;
      }
    }
  } else {
    // 'line_branches' (Classic PoE / Diablo spine + 2–3 distinct side wings!)
    let cur = start;
    const spineLen = Math.max(4, Math.min(6, targetRooms - 2));
    for (let i = 1; i < spineLen; i++) {
      const stepDirs: CardinalDir[] = i === 1 ? ['E'] : rng() < 0.68 ? ['E', 'S', 'N'] : ['S', 'N', 'E'];
      let nextN: GraphNode | null = null;
      for (const d of stepDirs) {
        const [dx, dy] = DIR_DELTA[d];
        const nx = cur.gx + dx;
        const ny = cur.gy + dy;
        if (nx < 0 || ny < -2 || ny > 2) continue;
        if (!byCoord.has(key(nx, ny))) {
          nextN = addNode(nx, ny, 'combat');
          connect(cur, nextN);
          cur = nextN;
          break;
        }
      }
      if (!nextN) {
        nextN = addNode(cur.gx + 1, cur.gy, 'combat');
        connect(cur, nextN);
        cur = nextN;
      }
    }
    // Attach side branches off intermediate spine nodes
    const branchCandidates = nodes.slice(1, Math.max(2, nodes.length - 1));
    let safety = 0;
    while (nodes.length < targetRooms && safety < 24) {
      safety++;
      const host = branchCandidates[Math.floor(rng() * branchCandidates.length)] || nodes[1];
      const dirs: CardinalDir[] = (['N', 'S', 'E', 'W'] as CardinalDir[]).sort(() => rng() - 0.5);
      for (const d of dirs) {
        const [dx, dy] = DIR_DELTA[d];
        const nx = host.gx + dx;
        const ny = host.gy + dy;
        if (nx < 0 || ny < -2 || ny > 2) continue;
        if (!byCoord.has(key(nx, ny))) {
          const br = addNode(nx, ny, nodes.length % 2 === 0 ? 'elite' : 'treasure');
          connect(host, br);
          if (nodes.length < targetRooms && rng() < 0.35) {
            branchCandidates.push(br);
          }
          break;
        }
      }
    }
  }

  // BFS distance from start to assign deterministic Entrance -> Landmark -> Exit & Side roles
  const q: GraphNode[] = [start];
  const seen = new Set<number>([start.id]);
  start.distFromStart = 0;
  while (q.length) {
    const u = q.shift()!;
    u.neighbors.forEach((vid) => {
      if (!seen.has(vid)) {
        seen.add(vid);
        const v = nodes[vid];
        v.distFromStart = u.distFromStart + 1;
        q.push(v);
      }
    });
  }

  // Furthest node from entrance becomes the main Exit room
  let farthest = nodes[nodes.length - 1];
  for (let i = 1; i < nodes.length; i++) {
    if (nodes[i].distFromStart > farthest.distFromStart || (nodes[i].distFromStart === farthest.distFromStart && nodes[i].gx > farthest.gx)) {
      farthest = nodes[i];
    }
  }
  farthest.role = 'exit';

  // Ensure exactly 1 scenic Landmark room near the middle of the zone
  if (!nodes.some((n) => n.role === 'landmark')) {
    const midCandidates = nodes
      .filter((n) => n.id !== start.id && n.id !== farthest.id)
      .sort((a, b) => Math.abs(a.distFromStart - Math.ceil(farthest.distFromStart * 0.55)) - Math.abs(b.distFromStart - Math.ceil(farthest.distFromStart * 0.55)));
    if (midCandidates.length) midCandidates[0].role = 'landmark';
  }

  // Assign at least 1 Elite wing and 1 Treasure pocket on dead-end leaves if available
  const leaves = nodes.filter((n) => n.id !== start.id && n.id !== farthest.id && n.role !== 'landmark' && n.neighbors.size === 1);
  if (leaves.length >= 1 && !nodes.some((n) => n.role === 'elite')) {
    leaves[0].role = 'elite';
  }
  if (leaves.length >= 2 && !nodes.some((n) => n.role === 'treasure')) {
    leaves[1].role = 'treasure';
  } else if (!nodes.some((n) => n.role === 'treasure')) {
    const alt = nodes.find((n) => n.id !== start.id && n.id !== farthest.id && n.role === 'combat');
    if (alt) alt.role = 'treasure';
  }

  return nodes;
}

/**
 * Generates a full interconnected multi-room isometric Zone for a campaign / astrolabe depth!
 */
export function buildIsoProceduralZone(
  seedStr: string,
  regionId: string,
  opts?: {
    depth?: number;
    roomIndex?: number;
    isFinalStage?: boolean;
    withSpiritAlcove?: boolean;
    tight?: boolean;
  }
): IsoArenaLayout {
  const rng = hashSeed(seedStr);
  const theme = getActVisualTheme(regionId);
  const depth = Math.max(1, opts?.depth || 1);

  const templates: ZoneGraphTemplate[] = ['line_branches', 'loop', 'hub_spokes', 'line'];
  const template = templates[Math.floor(rng() * templates.length)];
  const targetRooms = opts?.tight ? 5 + Math.floor(rng() * 2) : Math.min(10, 6 + Math.floor(depth / 5) + Math.floor(rng() * 3));

  const graph = buildZoneGraph(rng, targetRooms, template);

  // Normalize grid coordinates so min gx=0, min gy=0
  let minGx = Infinity;
  let maxGx = -Infinity;
  let minGy = Infinity;
  let maxGy = -Infinity;
  graph.forEach((n) => {
    if (n.gx < minGx) minGx = n.gx;
    if (n.gx > maxGx) maxGx = n.gx;
    if (n.gy < minGy) minGy = n.gy;
    if (n.gy > maxGy) maxGy = n.gy;
  });
  graph.forEach((n) => {
    n.gx -= minGx;
    n.gy -= minGy;
  });
  const gridCols = maxGx - minGx + 1;
  const gridRows = maxGy - minGy + 1;

  // Generous cell stride so every combat room fits a full dodge-circle + 4–6 enemies with breathing room!
  const CELL_W = 680;
  const CELL_H = 500;
  const MARGIN_X = 120;
  const MARGIN_Y = 120;
  const CORR_W = 124; // wide comfortable corridor opening so player never snags on doorways
  const CORR_H = 104;
  const WALL_T = 26;

  const ww = gridCols * CELL_W + MARGIN_X * 2;
  const wh = gridRows * CELL_H + MARGIN_Y * 2;

  // Decide outdoor vs indoor per room (guarantee at least 1 outdoor room if act allows outdoor!)
  const outdoorFlags = graph.map((n) => {
    if (theme.outdoorChance <= 0.05) return false;
    if (n.role === 'landmark' && theme.outdoorChance >= 0.3) return true;
    return rng() < theme.outdoorChance;
  });
  if (theme.outdoorChance >= 0.25 && !outdoorFlags.some(Boolean)) {
    const pickIdx = graph.findIndex((n) => n.role === 'landmark' || n.role === 'combat');
    outdoorFlags[pickIdx >= 0 ? pickIdx : 0] = true;
  }

  // Instantiate physical room rectangles centered inside their grid cells
  const rooms: IsoZoneRoom[] = graph.map((n, idx) => {
    const isLandmark = n.role === 'landmark';
    const isEntrance = n.role === 'entrance';
    const isExit = n.role === 'exit';
    const isTreasure = n.role === 'treasure';
    const rw = isLandmark
      ? 610
      : isEntrance || isTreasure
        ? 490 + Math.floor(rng() * 40)
        : isExit
          ? 540
          : 540 + Math.floor(rng() * 60);
    const rh = isLandmark
      ? 430
      : isEntrance || isTreasure
        ? 360 + Math.floor(rng() * 30)
        : isExit
          ? 390
          : 380 + Math.floor(rng() * 46);
    const cellCx = MARGIN_X + n.gx * CELL_W + CELL_W * 0.5;
    const cellCy = MARGIN_Y + n.gy * CELL_H + CELL_H * 0.5;
    const rx = Math.round(cellCx - rw * 0.5);
    const ry = Math.round(cellCy - rh * 0.5);
    const rName = isEntrance
      ? 'Zone Entryway'
      : isExit
        ? opts?.isFinalStage
          ? 'Boss Sanctum Approach'
          : 'Zone Waygate Court'
        : isLandmark
          ? theme.landmarkNames[Math.floor(rng() * theme.landmarkNames.length)]
          : n.role === 'elite'
            ? 'Vanguard Alcove'
            : isTreasure
              ? 'Hidden Reliquary Pocket'
              : theme.combatRoomNames[(idx + Math.floor(rng() * theme.combatRoomNames.length)) % theme.combatRoomNames.length];
    return {
      id: n.id,
      gx: n.gx,
      gy: n.gy,
      x: rx,
      y: ry,
      w: rw,
      h: rh,
      role: n.role,
      outdoor: outdoorFlags[idx],
      name: rName,
      landmarkKind: isLandmark ? theme.borderKind : undefined,
      connections: Array.from(n.neighbors.keys()),
      discovered: n.role === 'entrance',
      spawned: n.role === 'entrance',
      cleared: n.role === 'entrance',
      enemySpots: [],
      chestSpots: []
    };
  });

  // Helper: isElite check above needed definition cleanly
  function isEliteRole(role: ZoneRoomRole): boolean {
    return role === 'elite';
  }
  rooms.forEach((rm) => {
    if (isEliteRole(rm.role)) rm.name = 'Elite Vanguard Wing';
  });

  const solids: IsoSolid[] = [];
  const decals: IsoDecal[] = [];
  const props: IsoProp[] = [];
  const corridors: IsoZoneCorridor[] = [];

  // 1. Build connecting corridors between adjacent graph nodes (only once per undirected edge)
  const seenEdges = new Set<string>();
  graph.forEach((n) => {
    const rA = rooms[n.id];
    n.neighbors.forEach((nbId, dir) => {
      const eKey = n.id < nbId ? `${n.id}-${nbId}` : `${nbId}-${n.id}`;
      if (seenEdges.has(eKey)) return;
      seenEdges.add(eKey);
      const rB = rooms[nbId];
      const bothOutdoor = rA.outdoor && rB.outdoor;
      const isBridge =
        theme.borderKind === 'canal_quay' ||
        theme.borderKind === 'magma_chasm' ||
        theme.borderKind === 'bog_mist' ||
        theme.borderKind === 'spillway_cliff';

      if (dir === 'E' || dir === 'W') {
        const leftR = rA.x < rB.x ? rA : rB;
        const rightR = rA.x < rB.x ? rB : rA;
        const cx1 = leftR.x + leftR.w - 4;
        const cx2 = rightR.x + 4;
        const cy = Math.round((leftR.y + leftR.h * 0.5 + rightR.y + rightR.h * 0.5) * 0.5 - CORR_H * 0.5);
        const cw = Math.max(24, cx2 - cx1);
        corridors.push({
          x: cx1,
          y: cy,
          w: cw,
          h: CORR_H,
          dir: 'horizontal',
          outdoor: bothOutdoor,
          isBridge,
          fromRoomId: leftR.id,
          toRoomId: rightR.id
        });
        if (isBridge) {
          decals.push({ x: cx1, y: cy + 4, w: cw, h: CORR_H - 8, kind: 'planks' });
        } else {
          decals.push({ x: cx1, y: cy + 16, w: cw, h: CORR_H - 32, kind: 'carpet', alpha: 0.28 });
        }
        // Corridor North & South guard rails / walls (never block the opening!)
        const cKind: IsoSolid['kind'] = bothOutdoor && isBridge ? 'fence' : bothOutdoor && theme.borderKind === 'trees' ? 'fence' : 'wall';
        const cMat: IsoSolid['material'] = cKind === 'fence' ? 'wood' : 'stone';
        const cH = cKind === 'fence' ? 14 : 26;
        solids.push(
          { x: cx1, y: cy - WALL_T, w: cw, h: WALL_T, wallH: cH, kind: cKind, material: cMat, occludes: false, blocksShots: cKind === 'wall' },
          { x: cx1, y: cy + CORR_H, w: cw, h: WALL_T, wallH: Math.min(14, cH), kind: cKind, material: cMat, occludes: false, blocksShots: false }
        );
        // Framing doorway lanterns/braziers
        props.push(
          { x: cx1 + 8, y: cy + 6, kind: 'lantern', color: theme.propAccent },
          { x: cx2 - 8, y: cy + 6, kind: 'lantern', color: theme.propAccent }
        );
      } else {
        const topR = rA.y < rB.y ? rA : rB;
        const botR = rA.y < rB.y ? rB : rA;
        const cy1 = topR.y + topR.h - 4;
        const cy2 = botR.y + 4;
        const cx = Math.round((topR.x + topR.w * 0.5 + botR.x + botR.w * 0.5) * 0.5 - CORR_W * 0.5);
        const ch = Math.max(24, cy2 - cy1);
        corridors.push({
          x: cx,
          y: cy1,
          w: CORR_W,
          h: ch,
          dir: 'vertical',
          outdoor: bothOutdoor,
          isBridge,
          fromRoomId: topR.id,
          toRoomId: botR.id
        });
        if (isBridge) {
          decals.push({ x: cx + 4, y: cy1, w: CORR_W - 8, h: ch, kind: 'planks' });
        } else {
          decals.push({ x: cx + 22, y: cy1, w: CORR_W - 44, h: ch, kind: 'carpet', alpha: 0.28 });
        }
        const cKind: IsoSolid['kind'] = bothOutdoor && isBridge ? 'fence' : bothOutdoor && theme.borderKind === 'trees' ? 'fence' : 'wall';
        const cMat: IsoSolid['material'] = cKind === 'fence' ? 'wood' : 'stone';
        const cH = cKind === 'fence' ? 14 : 24;
        solids.push(
          { x: cx - WALL_T, y: cy1, w: WALL_T, h: ch, wallH: cH, kind: cKind, material: cMat, occludes: false, blocksShots: cKind === 'wall' },
          { x: cx + CORR_W, y: cy1, w: WALL_T, h: ch, wallH: cH, kind: cKind, material: cMat, occludes: false, blocksShots: cKind === 'wall' }
        );
        props.push(
          { x: cx + 10, y: cy1 + 10, kind: 'lantern', color: theme.propAccent },
          { x: cx + CORR_W - 10, y: cy2 - 10, kind: 'lantern', color: theme.propAccent }
        );
      }
    });
  });

  // 2. Build perimeter walls/borders around each room WITH clean carved doorways matching corridors
  const corridorIntervalsForRoom = (rm: IsoZoneRoom, edge: CardinalDir): [number, number][] => {
    const out: [number, number][] = [];
    corridors.forEach((c) => {
      if (c.fromRoomId !== rm.id && c.toRoomId !== rm.id) return;
      if ((edge === 'E' || edge === 'W') && c.dir === 'horizontal') {
        const touchesEdge = edge === 'E' ? Math.abs(c.x - (rm.x + rm.w - 4)) < 16 : Math.abs(c.x + c.w - (rm.x + 4)) < 16;
        if (touchesEdge) out.push([c.y - 2, c.y + c.h + 2]);
      } else if ((edge === 'N' || edge === 'S') && c.dir === 'vertical') {
        const touchesEdge = edge === 'S' ? Math.abs(c.y - (rm.y + rm.h - 4)) < 16 : Math.abs(c.y + c.h - (rm.y + 4)) < 16;
        if (touchesEdge) out.push([c.x - 2, c.x + c.w + 2]);
      }
    });
    return out.sort((a, b) => a[0] - b[0]);
  };

  const subtractIntervals = (start: number, end: number, holes: [number, number][]): [number, number][] => {
    let segs: [number, number][] = [[start, end]];
    holes.forEach(([hs, he]) => {
      const next: [number, number][] = [];
      segs.forEach(([s, e]) => {
        if (he <= s || hs >= e) {
          next.push([s, e]);
        } else {
          if (hs > s + 6) next.push([s, hs]);
          if (he < e - 6) next.push([he, e]);
        }
      });
      segs = next;
    });
    return segs;
  };

  let spiritAlcove: IsoArenaLayout['spiritAlcove'] = undefined;
  let spiritAlcovePlaced = false;

  rooms.forEach((rm, rIdx) => {
    const wallKind: IsoSolid['kind'] = rm.outdoor
      ? theme.borderKind === 'canal_quay' || theme.borderKind === 'spillway_cliff' || theme.borderKind === 'bog_mist'
        ? 'water'
        : theme.borderKind === 'magma_chasm'
          ? 'chasm'
          : 'fence'
      : 'wall';
    const wallMat: IsoSolid['material'] =
      wallKind === 'water'
        ? 'water'
        : wallKind === 'chasm'
          ? 'void'
          : wallKind === 'fence'
            ? 'wood'
            : theme.id === 'obsidian_vault'
              ? 'metal'
              : 'stone';
    const wallHTop = rm.outdoor ? (wallKind === 'fence' ? 14 : 6) : 30;
    const wallHBot = rm.outdoor ? (wallKind === 'fence' ? 10 : 6) : 14;
    const wallHSide = rm.outdoor ? (wallKind === 'fence' ? 12 : 6) : 24;
    const blocksShots = !rm.outdoor && wallKind === 'wall';

    // North wall segments
    subtractIntervals(rm.x - WALL_T, rm.x + rm.w + WALL_T, corridorIntervalsForRoom(rm, 'N')).forEach(([s, e]) => {
      solids.push({ x: s, y: rm.y - WALL_T, w: e - s, h: WALL_T, wallH: wallHTop, kind: wallKind, material: wallMat, occludes: false, blocksShots });
    });
    // South wall segments
    subtractIntervals(rm.x - WALL_T, rm.x + rm.w + WALL_T, corridorIntervalsForRoom(rm, 'S')).forEach(([s, e]) => {
      solids.push({ x: s, y: rm.y + rm.h, w: e - s, h: WALL_T, wallH: wallHBot, kind: wallKind, material: wallMat, occludes: false, blocksShots: false });
    });
    // West wall segments
    subtractIntervals(rm.y, rm.y + rm.h, corridorIntervalsForRoom(rm, 'W')).forEach(([s, e]) => {
      solids.push({ x: rm.x - WALL_T, y: s, w: WALL_T, h: e - s, wallH: wallHSide, kind: wallKind, material: wallMat, occludes: false, blocksShots });
    });
    // East wall segments
    subtractIntervals(rm.y, rm.y + rm.h, corridorIntervalsForRoom(rm, 'E')).forEach(([s, e]) => {
      solids.push({ x: rm.x + rm.w, y: s, w: WALL_T, h: e - s, wallH: wallHSide, kind: wallKind, material: wallMat, occludes: false, blocksShots });
    });

    const cx = Math.round(rm.x + rm.w * 0.5);
    const cy = Math.round(rm.y + rm.h * 0.5);

    // 3. Rim decorations & signature Act interior dressing (keep center open for dodge circles!)
    const rimProps = rm.outdoor ? theme.outdoorProps : theme.indoorProps;
    // Scatter rim trees/pillars/lanterns along outer corners well clear of doorways & center
    const cornerOffsets = [
      [rm.x + 42, rm.y + 38],
      [rm.x + rm.w - 42, rm.y + 38],
      [rm.x + 42, rm.y + rm.h - 38],
      [rm.x + rm.w - 42, rm.y + rm.h - 38]
    ];
    cornerOffsets.forEach(([px, py], ci) => {
      const pKind = rimProps[(rIdx + ci) % rimProps.length];
      props.push({ x: px, y: py, kind: pKind, color: theme.propAccent });
    });

    // Extra outdoor rim trees/standing stones outside border for strong biome silhouette!
    if (rm.outdoor && (theme.borderKind === 'trees' || theme.borderKind === 'bog_mist')) {
      for (let tx = rm.x + 56; tx < rm.x + rm.w - 56; tx += 110) {
        if (!rm.connections.includes('N') || Math.abs(tx - cx) > CORR_W * 0.85) {
          props.push({ x: tx + (rng() - 0.5) * 18, y: rm.y - 18, kind: theme.borderKind === 'trees' ? 'tree' : 'standing_stone', color: theme.propAccent });
        }
      }
    }

    // Room-role signature architectural features
    if (rm.role === 'landmark') {
      // Grand central scenic floor mosaic + 4 wide framing pillars/braziers (huge open fighting ring!)
      decals.push({ x: cx - 118, y: cy - 78, w: 236, h: 156, kind: 'mosaic', color: theme.propAccent });
      const lx = [cx - 175, cx + 175];
      const ly = [cy - 108, cy + 108];
      lx.forEach((px) =>
        ly.forEach((py) => {
          solids.push({ x: px - 15, y: py - 14, w: 30, h: 28, wallH: 32, kind: 'pillar', material: wallMat === 'metal' ? 'metal' : 'stone', occludes: true, blocksShots: true });
          props.push({ x: px, y: py - 18, kind: 'brazier', color: theme.propAccent });
        })
      );
      if (theme.borderKind === 'canal_quay' || theme.borderKind === 'spillway_cliff') {
        props.push({ x: cx, y: cy - 12, kind: 'fountain', color: theme.propAccent });
      } else if (theme.borderKind === 'trees') {
        props.push({ x: cx, y: cy - 8, kind: 'idol', color: theme.propAccent });
      } else if (theme.borderKind === 'magma_chasm') {
        props.push({ x: cx, y: cy - 8, kind: 'anvil', color: '#ff7a3d' });
      } else if (theme.borderKind === 'prism_fence') {
        props.push({ x: cx, y: cy - 8, kind: 'crystal', color: '#7fe0ff' });
      } else if (theme.borderKind === 'bog_mist') {
        props.push({ x: cx, y: cy - 10, kind: 'standing_stone', color: '#fbbf24' });
      } else {
        props.push({ x: cx, y: cy - 10, kind: 'statue', color: theme.propAccent });
      }
    } else if (rm.role === 'combat') {
      // Spacious middle with optional 2 symmetrical cover pillars pushed well out from center (full dodge circle clear!)
      if (rIdx % 2 === 0) {
        const offX = Math.round(rm.w * 0.27);
        const offY = Math.round(rm.h * 0.24);
        solids.push(
          { x: cx - offX - 14, y: cy - offY - 12, w: 28, h: 24, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true },
          { x: cx + offX - 14, y: cy + offY - 12, w: 28, h: 24, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true }
        );
      } else {
        decals.push({ x: cx - 84, y: cy - 54, w: 168, h: 108, kind: 'sigil', color: theme.propAccent });
      }
    } else if (rm.role === 'elite') {
      decals.push({ x: cx - 96, y: cy - 64, w: 192, h: 128, kind: 'sigil', color: '#fbbf24' });
      props.push(
        { x: cx - 105, y: cy - 62, kind: 'brazier', color: '#fbbf24' },
        { x: cx + 105, y: cy - 62, kind: 'brazier', color: '#fbbf24' }
      );
    } else if (rm.role === 'treasure') {
      decals.push({ x: cx - 72, y: cy - 48, w: 144, h: 96, kind: 'mosaic', color: '#ffe066' });
      // Safe Spirit Wall Alcove ONLY inside a Treasure/Combat room on a wall with NO North corridor!
      if (opts?.withSpiritAlcove && !spiritAlcovePlaced && !rm.connections.includes('N')) {
        const ax = Math.round(cx - 46);
        const ay = rm.y + 4;
        const aw = 92;
        const ah = 70;
        solids.push(
          { x: ax - 14, y: ay, w: 14, h: ah + 14, wallH: 28, kind: 'wall', material: 'stone', occludes: true, blocksShots: true },
          { x: ax + aw, y: ay, w: 14, h: ah + 14, wallH: 28, kind: 'wall', material: 'stone', occludes: true, blocksShots: true }
        );
        decals.push({ x: ax, y: ay, w: aw, h: ah, kind: 'sigil', color: '#9bf2ea' });
        spiritAlcove = {
          wall: { x: ax, y: ay + ah, w: aw, h: 14 },
          cache: { x: ax + aw / 2, y: ay + 34 },
          interior: { x: ax, y: ay, w: aw, h: ah }
        };
        spiritAlcovePlaced = true;
      }
    } else if (rm.role === 'exit') {
      decals.push({ x: cx - 88, y: cy - 58, w: 176, h: 116, kind: 'mosaic', color: '#7fe0ff' });
    }

    // Add biome floor detail decals (cracks, moss, puddles)
    for (let d = 0; d < 5; d++) {
      const dx = rm.x + 48 + Math.floor(rng() * Math.max(40, rm.w - 116));
      const dy = rm.y + 48 + Math.floor(rng() * Math.max(40, rm.h - 110));
      const kind = d % 3 === 0 ? 'puddle' : d % 3 === 1 ? 'crack' : 'moss';
      decals.push({ x: dx, y: dy, w: 24 + Math.floor(rng() * 28), h: 14 + Math.floor(rng() * 16), kind, seed: rIdx * 31 + d * 13 });
    }

    // Room enemy spawn spots (never in Entrance; fewer in Landmark; dense pack in Combat & Elite)
    if (rm.role !== 'entrance') {
      const spotCount = rm.role === 'landmark' ? 3 : rm.role === 'treasure' ? 2 : rm.role === 'elite' ? 5 : 5;
      for (let si = 0; si < spotCount; si++) {
        const ang = (si / spotCount) * Math.PI * 2 + rng() * 0.6;
        const radX = (0.14 + rng() * 0.2) * rm.w;
        const radY = (0.14 + rng() * 0.2) * rm.h;
        let sx = cx + Math.cos(ang) * radX;
        let sy = cy + Math.sin(ang) * radY;
        // Keep away from spirit alcove interior if present in this room
        if (spiritAlcove && sx >= spiritAlcove.interior.x - 24 && sx <= spiritAlcove.interior.x + spiritAlcove.interior.w + 24 && sy <= spiritAlcove.interior.y + spiritAlcove.interior.h + 36) {
          sy = cy + 68;
        }
        const clean = nudgeClearOfIsoSolids(sx, sy, 16, solids, ww, wh, 36);
        rm.enemySpots.push(clean);
      }
    }

    // Chest spots in treasure, elite, and landmark rooms
    if (rm.role === 'treasure' || rm.role === 'elite' || rm.role === 'landmark') {
      const chestY = spiritAlcove && rm.role === 'treasure' ? cy + 56 : cy;
      rm.chestSpots.push(nudgeClearOfIsoSolids(cx, chestY, 18, solids, ww, wh, 36));
    }
  });

  // Fallback Spirit Alcove placement if requested and treasure room had a North corridor
  if (opts?.withSpiritAlcove && !spiritAlcovePlaced) {
    const safeRoom = rooms.find((rm) => rm.role !== 'entrance' && rm.role !== 'exit' && !rm.connections.includes('N'));
    if (safeRoom) {
      const cx = Math.round(safeRoom.x + safeRoom.w * 0.5);
      const ax = Math.round(cx - 46);
      const ay = safeRoom.y + 4;
      const aw = 92;
      const ah = 70;
      solids.push(
        { x: ax - 14, y: ay, w: 14, h: ah + 14, wallH: 28, kind: 'wall', material: 'stone', occludes: true, blocksShots: true },
        { x: ax + aw, y: ay, w: 14, h: ah + 14, wallH: 28, kind: 'wall', material: 'stone', occludes: true, blocksShots: true }
      );
      decals.push({ x: ax, y: ay, w: aw, h: ah, kind: 'sigil', color: '#9bf2ea' });
      spiritAlcove = {
        wall: { x: ax, y: ay + ah, w: aw, h: 14 },
        cache: { x: ax + aw / 2, y: ay + 34 },
        interior: { x: ax, y: ay, w: aw, h: ah }
      };
    }
  }

  // Entrance spawn strictly centered inside the Entrance room (guaranteed miles clear of any Spirit Wall!)
  const startRoom = rooms[0];
  const spawn = nudgeClearOfIsoSolids(startRoom.x + startRoom.w * 0.5, startRoom.y + startRoom.h * 0.5, 16, solids, ww, wh, 48);

  // Exits placed on far graph edges (Main Continue Exit in Exit Room + optional Side Elite/Branch Exit!)
  const exitRoom = rooms.find((r) => r.role === 'exit') || rooms[rooms.length - 1];
  const exits: IsoArenaLayout['exits'] = [];
  const exEdge: 'left' | 'right' | 'top' | 'bottom' = !exitRoom.connections.includes('E')
    ? 'right'
    : !exitRoom.connections.includes('S')
      ? 'bottom'
      : !exitRoom.connections.includes('N')
        ? 'top'
        : 'left';
  const mainExX = exEdge === 'right' ? exitRoom.x + exitRoom.w - 46 : exEdge === 'left' ? exitRoom.x + 46 : Math.round(exitRoom.x + exitRoom.w * 0.5);
  const mainExY = exEdge === 'bottom' ? exitRoom.y + exitRoom.h - 46 : exEdge === 'top' ? exitRoom.y + 58 : Math.round(exitRoom.y + exitRoom.h * 0.5);
  exits.push({ x: mainExX, y: mainExY, edge: exEdge, kind: 'main' });

  // Secondary branch exit on the Elite or Landmark wing if far from entrance
  const sideExitRoom = rooms.find((r) => r.id !== exitRoom.id && r.id !== startRoom.id && (r.role === 'elite' || r.role === 'treasure'));
  if (sideExitRoom) {
    const sEdge: 'left' | 'right' | 'top' | 'bottom' = !sideExitRoom.connections.includes('N')
      ? 'top'
      : !sideExitRoom.connections.includes('S')
        ? 'bottom'
        : 'right';
    const sx = sEdge === 'right' ? sideExitRoom.x + sideExitRoom.w - 48 : Math.round(sideExitRoom.x + sideExitRoom.w * 0.5);
    const sy = sEdge === 'top' ? sideExitRoom.y + 62 : sEdge === 'bottom' ? sideExitRoom.y + sideExitRoom.h - 48 : Math.round(sideExitRoom.y + sideExitRoom.h * 0.5);
    // Keep away from spirit alcove
    const nearSpirit = spiritAlcove && Math.hypot(sx - spiritAlcove.cache.x, sy - spiritAlcove.cache.y) < 110;
    if (!nearSpirit) {
      exits.push({ x: sx, y: sy, edge: sEdge, kind: sideExitRoom.role === 'elite' ? 'high' : 'low' });
    }
  }

  // Aggregate enemy spots & chest spots across all rooms
  const enemySpots: WorldPos[] = [];
  const chestSpots: WorldPos[] = [];
  rooms.forEach((rm) => {
    rm.enemySpots.forEach((pt) => enemySpots.push(pt));
    rm.chestSpots.forEach((pt) => chestSpots.push(pt));
  });

  const landmarkRoom = rooms.find((r) => r.role === 'landmark');
  const zoneTitle = landmarkRoom ? `${landmarkRoom.name} · ${rooms.length} Chambers` : `${rooms.length}-Chamber Zone`;

  return {
    template: 'zone_graph',
    name: zoneTitle,
    ww,
    wh,
    spawn,
    solids,
    decals,
    props,
    exits,
    chestSpots,
    enemySpots,
    spiritAlcove,
    rooms,
    corridors,
    actThemeId: theme.id
  };
}
