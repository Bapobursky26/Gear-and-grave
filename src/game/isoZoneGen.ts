/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Procedural Multi-Room Isometric Zone Generator (PoE / Diablo Style)
 *
 * Replaces rigid grid boxes with 15–30 organically placed non-grid interconnected
 * chambers on one continuous 3/4 isometric floor plane:
 *   1. Organic 2D Graph & Freeform Placement: picks a structural mood ('winding_wilds',
 *      'sprawling_branches', 'looping_catacombs', 'multi_hub') and places 15–30 varied
 *      chambers at continuous 2D angles and non-uniform offsets (zero square grid alignment!).
 *   2. L-Corridors & Straight Spans: connects rooms via straight walkways when aligned
 *      or 2-segment L-shaped corridors/bridges with mathematically carved wall openings.
 *   3. Act Identity & Outdoor Mix: every Act gets unique floor material, border treatment
 *      (trees/canals/iron fences/magma/chasm), 3–5 signature props, ambient light tint, and
 *      30–60% outdoor rooms (with open horizon/sky rims) where the Act permits.
 *   4. Spirit Wall Safety: Spirit Alcoves ONLY spawn in dedicated interior side pockets,
 *      strictly far away from entrances, corridors, and exits — never trapping the player's body.
 */

import type { IsoArenaLayout, IsoDecal, IsoProp, IsoSolid, WorldPos } from './isoWorld';
import { nudgeClearOfIsoSolids } from './isoWorld';

export type ZoneGraphTemplate = 'winding_wilds' | 'sprawling_branches' | 'looping_catacombs' | 'multi_hub';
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

interface PlacedNode {
  id: number;
  cx: number;
  cy: number;
  w: number;
  h: number;
  heading: number;
  role: ZoneRoomRole;
  neighbors: number[];
  distFromStart: number;
}

function rectsOverlapWithPad(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  pad: number
): boolean {
  return Math.abs(ax - bx) < (aw + bw) * 0.5 + pad && Math.abs(ay - by) < (ah + bh) * 0.5 + pad;
}

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  const minX = Math.min(x1, x2);
  const maxX = Math.max(x1, x2);
  const minY = Math.min(y1, y2);
  const maxY = Math.max(y1, y2);
  return maxX > rx && minX < rx + rw && maxY > ry && minY < ry + rh;
}

function randomChamberDims(rng: () => number, isEntrance: boolean): { w: number; h: number } {
  if (isEntrance) {
    return {
      w: 440 + Math.floor(rng() * 70),
      h: 320 + Math.floor(rng() * 55)
    };
  }
  const shapeRoll = rng();
  if (shapeRoll < 0.24) {
    // Wide rectangular gallery / causeway hall
    return {
      w: 540 + Math.floor(rng() * 140),
      h: 270 + Math.floor(rng() * 65)
    };
  }
  if (shapeRoll < 0.48) {
    // Tall deep chamber / nave
    return {
      w: 350 + Math.floor(rng() * 85),
      h: 430 + Math.floor(rng() * 105)
    };
  }
  if (shapeRoll < 0.68) {
    // Compact side pocket / annex
    return {
      w: 340 + Math.floor(rng() * 90),
      h: 270 + Math.floor(rng() * 75)
    };
  }
  // Grand asymmetrical battle arena
  return {
    w: 470 + Math.floor(rng() * 150),
    h: 340 + Math.floor(rng() * 110)
  };
}

function buildOrganicZoneGraph(
  rng: () => number,
  targetRooms: number,
  template: ZoneGraphTemplate
): { nodes: PlacedNode[]; edges: [number, number][] } {
  const nodes: PlacedNode[] = [];
  const edges: [number, number][] = [];
  const edgeSet = new Set<string>();

  const addEdge = (a: PlacedNode, b: PlacedNode) => {
    if (a.id === b.id) return;
    const k = a.id < b.id ? `${a.id}-${b.id}` : `${b.id}-${a.id}`;
    if (edgeSet.has(k)) return;
    edgeSet.add(k);
    a.neighbors.push(b.id);
    b.neighbors.push(a.id);
    edges.push([a.id, b.id]);
  };

  const entDim = randomChamberDims(rng, true);
  const baseHeading = rng() * Math.PI * 2;
  const start: PlacedNode = {
    id: 0,
    cx: 0,
    cy: 0,
    w: entDim.w,
    h: entDim.h,
    heading: baseHeading,
    role: 'entrance',
    neighbors: [],
    distFromStart: 0
  };
  nodes.push(start);

  const MIN_ROOM_PAD = 112;
  const spineGoal =
    template === 'winding_wilds'
      ? Math.max(7, Math.floor(targetRooms * 0.62))
      : template === 'multi_hub'
        ? Math.max(5, Math.floor(targetRooms * 0.36))
        : Math.max(6, Math.floor(targetRooms * 0.48));

  const tryPlaceChild = (parent: PlacedNode, angleBias: number, spread: number, dims: { w: number; h: number }): PlacedNode | null => {
    for (let attempt = 0; attempt < 56; attempt++) {
      const ang =
        attempt < 24
          ? angleBias + (rng() - 0.5) * spread
          : rng() * Math.PI * 2;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      // Directional half-extents projected smoothly so adjacent rooms keep natural organic spacing
      const projA = Math.abs(cos) * (parent.w * 0.5) + Math.abs(sin) * (parent.h * 0.5);
      const projB = Math.abs(cos) * (dims.w * 0.5) + Math.abs(sin) * (dims.h * 0.5);
      const corridorGap = 148 + rng() * 190 + (attempt > 28 ? (attempt - 28) * 14 : 0);
      const dist = projA + projB + corridorGap;
      const candX = Math.round(parent.cx + cos * dist);
      const candY = Math.round(parent.cy + sin * dist);

      let blocked = false;
      for (let j = 0; j < nodes.length; j++) {
        const o = nodes[j];
        if (rectsOverlapWithPad(candX, candY, dims.w, dims.h, o.cx, o.cy, o.w, o.h, MIN_ROOM_PAD)) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        const node: PlacedNode = {
          id: nodes.length,
          cx: candX,
          cy: candY,
          w: dims.w,
          h: dims.h,
          heading: ang,
          role: 'combat',
          neighbors: [],
          distFromStart: 0
        };
        nodes.push(node);
        addEdge(parent, node);
        return node;
      }
    }
    return null;
  };

  // Phase 1: Organic meandering main spine (continuous headings — never locked to compass grid!)
  let spineTip = start;
  for (let i = 1; i < spineGoal && nodes.length < targetRooms; i++) {
    const dims = randomChamberDims(rng, false);
    const turn = (rng() - 0.5) * 1.45;
    const placed = tryPlaceChild(spineTip, spineTip.heading + turn, 0.9, dims);
    if (placed) {
      spineTip = placed;
    } else {
      // Fall back to an earlier node if coiled tightly
      const alt = nodes[Math.max(0, nodes.length - 2 - Math.floor(rng() * Math.min(3, nodes.length)))];
      const fb = tryPlaceChild(alt, alt.heading + (rng() - 0.5) * 2.2, Math.PI, dims);
      if (fb) spineTip = fb;
    }
  }

  // Phase 2: Organic branching wings, side spurs, and clustered sub-paths up to targetRooms
  let guard = 0;
  while (nodes.length < targetRooms && guard < 180) {
    guard++;
    // Prefer low-degree interior nodes for branches, occasionally extending leaf wings
    const pool = nodes.filter((n) => n.neighbors.length < 4);
    const candidates = pool.length > 0 ? pool : nodes;
    let parent: PlacedNode;
    if (template === 'multi_hub' && rng() < 0.55) {
      const hubs = candidates.filter((n) => n.id > 0 && n.neighbors.length >= 2);
      parent = hubs.length ? hubs[Math.floor(rng() * hubs.length)] : candidates[Math.floor(rng() * candidates.length)];
    } else if (rng() < 0.65) {
      const sidePool = candidates.filter((n) => n.neighbors.length <= 2);
      parent = sidePool.length ? sidePool[Math.floor(rng() * sidePool.length)] : candidates[Math.floor(rng() * candidates.length)];
    } else {
      parent = candidates[Math.floor(rng() * candidates.length)];
    }
    const dims = randomChamberDims(rng, false);
    const sideAngle = parent.heading + (rng() < 0.5 ? 1 : -1) * (0.95 + rng() * 1.15);
    tryPlaceChild(parent, sideAngle, 1.35, dims);
  }

  // Phase 3: Add 2–5 organic loop shortcuts between nearby non-adjacent rooms (no pass-through collisions)
  const loopGoal = template === 'looping_catacombs' ? 5 : 3;
  let loopsAdded = 0;
  for (let aIdx = 1; aIdx < nodes.length && loopsAdded < loopGoal; aIdx++) {
    const a = nodes[aIdx];
    if (a.neighbors.length >= 3) continue;
    let bestB: PlacedNode | null = null;
    let bestDist = 920;
    for (let bIdx = aIdx + 2; bIdx < nodes.length; bIdx++) {
      const b = nodes[bIdx];
      if (b.neighbors.length >= 3 || a.neighbors.includes(b.id)) continue;
      const d = Math.hypot(a.cx - b.cx, a.cy - b.cy);
      if (d < bestDist && d > 360) {
        // Ensure a 2-leg L-corridor elbow roughly clears third-party rooms
        const elbowX = b.cx;
        const elbowY = a.cy;
        const hitsOther = nodes.some((o) => {
          if (o.id === a.id || o.id === b.id) return false;
          return (
            segmentIntersectsRect(a.cx, a.cy, elbowX, elbowY, o.cx - o.w * 0.5 - 32, o.cy - o.h * 0.5 - 32, o.w + 64, o.h + 64) ||
            segmentIntersectsRect(elbowX, elbowY, b.cx, b.cy, o.cx - o.w * 0.5 - 32, o.cy - o.h * 0.5 - 32, o.w + 64, o.h + 64)
          );
        });
        if (!hitsOther) {
          bestDist = d;
          bestB = b;
        }
      }
    }
    if (bestB) {
      addEdge(a, bestB);
      loopsAdded++;
    }
  }

  // BFS from entrance to compute topological depth across the organic graph
  const q: PlacedNode[] = [start];
  const seen = new Set<number>([start.id]);
  start.distFromStart = 0;
  while (q.length > 0) {
    const u = q.shift()!;
    for (let ni = 0; ni < u.neighbors.length; ni++) {
      const vid = u.neighbors[ni];
      if (!seen.has(vid)) {
        seen.add(vid);
        const v = nodes[vid];
        v.distFromStart = u.distFromStart + 1;
        q.push(v);
      }
    }
  }

  // Farthest room (both topologically & Euclidean tie-break) becomes the hidden Exit chamber
  let exitNode = nodes[nodes.length - 1];
  for (let i = 1; i < nodes.length; i++) {
    const n = nodes[i];
    const bestEuc = Math.hypot(exitNode.cx, exitNode.cy);
    const nEuc = Math.hypot(n.cx, n.cy);
    if (n.distFromStart > exitNode.distFromStart || (n.distFromStart === exitNode.distFromStart && nEuc > bestEuc)) {
      exitNode = n;
    }
  }
  exitNode.role = 'exit';

  // Resize exit chamber so its portal arena breathes comfortably
  exitNode.w = Math.max(exitNode.w, 500);
  exitNode.h = Math.max(exitNode.h, 360);

  // Assign 1–2 Landmark vistas in mid-depth chambers
  const midTarget = Math.max(2, Math.round(exitNode.distFromStart * 0.52));
  const landmarkCandidates = nodes
    .filter((n) => n.id !== start.id && n.id !== exitNode.id)
    .sort((a, b) => Math.abs(a.distFromStart - midTarget) - Math.abs(b.distFromStart - midTarget));
  if (landmarkCandidates.length > 0) {
    landmarkCandidates[0].role = 'landmark';
    landmarkCandidates[0].w = Math.max(landmarkCandidates[0].w, 580);
    landmarkCandidates[0].h = Math.max(landmarkCandidates[0].h, 400);
  }
  if (nodes.length >= 20 && landmarkCandidates.length > 3) {
    const secondLm = landmarkCandidates.find((n) => n.role === 'combat' && Math.abs(n.distFromStart - landmarkCandidates[0].distFromStart) >= 3);
    if (secondLm) {
      secondLm.role = 'landmark';
      secondLm.w = Math.max(secondLm.w, 560);
      secondLm.h = Math.max(secondLm.h, 390);
    }
  }

  // Assign 2–3 Elite & 2–3 Treasure chambers prioritizing dead-end branches & deep spurs
  const leaves = nodes
    .filter((n) => n.id !== start.id && n.id !== exitNode.id && n.role === 'combat' && n.neighbors.length === 1)
    .sort((a, b) => b.distFromStart - a.distFromStart);
  const nonSpecial = nodes
    .filter((n) => n.id !== start.id && n.id !== exitNode.id && n.role === 'combat')
    .sort((a, b) => b.distFromStart - a.distFromStart);

  const eliteQuota = nodes.length >= 22 ? 3 : 2;
  const treasureQuota = nodes.length >= 22 ? 3 : 2;
  let elitesAssigned = 0;
  let treasuresAssigned = 0;

  for (let i = 0; i < leaves.length; i++) {
    if (elitesAssigned < eliteQuota && i % 2 === 0) {
      leaves[i].role = 'elite';
      elitesAssigned++;
    } else if (treasuresAssigned < treasureQuota) {
      leaves[i].role = 'treasure';
      treasuresAssigned++;
    }
  }
  for (let i = 0; i < nonSpecial.length && (elitesAssigned < eliteQuota || treasuresAssigned < treasureQuota); i++) {
    if (nonSpecial[i].role !== 'combat') continue;
    if (elitesAssigned < eliteQuota) {
      nonSpecial[i].role = 'elite';
      elitesAssigned++;
    } else if (treasuresAssigned < treasureQuota) {
      nonSpecial[i].role = 'treasure';
      treasuresAssigned++;
    }
  }

  return { nodes, edges };
}

/**
 * Generates a full interconnected non-grid multi-room isometric Zone (15–30 rooms) for a campaign / astrolabe depth!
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

  const templates: ZoneGraphTemplate[] = ['winding_wilds', 'sprawling_branches', 'looping_catacombs', 'multi_hub'];
  const template = templates[Math.floor(rng() * templates.length)];
  // Enforce 15–30 interconnected non-grid chambers before players locate the undiscovered exit door!
  const targetRooms = opts?.tight
    ? 15 + Math.floor(rng() * 4) // 15–18
    : Math.max(15, Math.min(30, 16 + Math.min(4, Math.floor(depth / 4)) + Math.floor(rng() * 11))); // 16–30

  const { nodes, edges } = buildOrganicZoneGraph(rng, targetRooms, template);

  // Normalize bounding box into positive world space with clean outer margin
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  nodes.forEach((n) => {
    const x0 = n.cx - n.w * 0.5;
    const y0 = n.cy - n.h * 0.5;
    const x1 = n.cx + n.w * 0.5;
    const y1 = n.cy + n.h * 0.5;
    if (x0 < minX) minX = x0;
    if (y0 < minY) minY = y0;
    if (x1 > maxX) maxX = x1;
    if (y1 > maxY) maxY = y1;
  });

  const MARGIN = 150;
  const shiftX = MARGIN - minX;
  const shiftY = MARGIN - minY;
  const ww = Math.round(maxX - minX + MARGIN * 2);
  const wh = Math.round(maxY - minY + MARGIN * 2);

  const CORR_W = 116; // wide comfortable corridor opening so player never snags on doorways or L-bends
  const CORR_H = 100;
  const WALL_T = 26;

  // Decide outdoor vs indoor per room (guarantee at least 1 outdoor room if act allows outdoor!)
  const outdoorFlags = nodes.map((n) => {
    if (theme.outdoorChance <= 0.05) return false;
    if (n.role === 'landmark' && theme.outdoorChance >= 0.3) return true;
    return rng() < theme.outdoorChance;
  });
  if (theme.outdoorChance >= 0.25 && !outdoorFlags.some(Boolean)) {
    const pickIdx = nodes.findIndex((n) => n.role === 'landmark' || n.role === 'combat');
    outdoorFlags[pickIdx >= 0 ? pickIdx : 0] = true;
  }

  // Instantiate physical room rectangles at their continuous organic coordinates
  const rooms: IsoZoneRoom[] = nodes.map((n, idx) => {
    const isEntrance = n.role === 'entrance';
    const isExit = n.role === 'exit';
    const isLandmark = n.role === 'landmark';
    const isTreasure = n.role === 'treasure';
    const isElite = n.role === 'elite';
    const rx = Math.round(n.cx + shiftX - n.w * 0.5);
    const ry = Math.round(n.cy + shiftY - n.h * 0.5);
    const rName = isEntrance
      ? 'Zone Entryway'
      : isExit
        ? opts?.isFinalStage
          ? 'Boss Sanctum Approach'
          : 'Zone Waygate Court'
        : isLandmark
          ? theme.landmarkNames[Math.floor(rng() * theme.landmarkNames.length)]
          : isElite
            ? 'Elite Vanguard Wing'
            : isTreasure
              ? 'Hidden Reliquary Pocket'
              : theme.combatRoomNames[(idx + Math.floor(rng() * theme.combatRoomNames.length)) % theme.combatRoomNames.length];

    return {
      id: n.id,
      gx: Math.round((rx - MARGIN) / 480),
      gy: Math.round((ry - MARGIN) / 380),
      x: rx,
      y: ry,
      w: Math.round(n.w),
      h: Math.round(n.h),
      role: n.role,
      outdoor: outdoorFlags[idx],
      name: rName,
      landmarkKind: isLandmark ? theme.borderKind : undefined,
      connections: [],
      discovered: n.role === 'entrance',
      spawned: n.role === 'entrance',
      cleared: n.role === 'entrance',
      enemySpots: [],
      chestSpots: []
    };
  });

  const solids: IsoSolid[] = [];
  const decals: IsoDecal[] = [];
  const props: IsoProp[] = [];
  const corridors: IsoZoneCorridor[] = [];

  const isBridgeTheme =
    theme.borderKind === 'canal_quay' ||
    theme.borderKind === 'magma_chasm' ||
    theme.borderKind === 'bog_mist' ||
    theme.borderKind === 'spillway_cliff';

  const recordConnection = (rm: IsoZoneRoom, d: CardinalDir) => {
    if (!rm.connections.includes(d)) rm.connections.push(d);
  };

  // 1. Connect each undirected edge via a straight span (when aligned) or a clean 2-segment L-corridor
  edges.forEach(([idA, idB], edgeIdx) => {
    const rA = rooms[idA];
    const rB = rooms[idB];
    const bothOutdoor = rA.outdoor && rB.outdoor;
    const overlapX0 = Math.max(rA.x + 28, rB.x + 28);
    const overlapX1 = Math.min(rA.x + rA.w - 28, rB.x + rB.w - 28);
    const overlapY0 = Math.max(rA.y + 28, rB.y + 28);
    const overlapY1 = Math.min(rA.y + rA.h - 28, rB.y + rB.h - 28);

    const aCx = rA.x + rA.w * 0.5;
    const aCy = rA.y + rA.h * 0.5;
    const bCx = rB.x + rB.w * 0.5;
    const bCy = rB.y + rB.h * 0.5;

    const dx = bCx - aCx;
    const dy = bCy - aCy;

    const CORR_PEN = WALL_T + 14;
    // Straight Horizontal Corridor if strong Y-overlap and separated horizontally
    if (overlapY1 - overlapY0 >= CORR_H + 8 && Math.abs(dx) >= (rA.w + rB.w) * 0.45) {
      const leftR = aCx < bCx ? rA : rB;
      const rightR = aCx < bCx ? rB : rA;
      recordConnection(leftR, 'E');
      recordConnection(rightR, 'W');
      const cx1 = leftR.x + leftR.w - CORR_PEN;
      const cx2 = rightR.x + CORR_PEN;
      const midY = (overlapY0 + overlapY1) * 0.5;
      const cy = Math.round(midY - CORR_H * 0.5);
      const cw = Math.max(24, cx2 - cx1);
      corridors.push({
        x: cx1,
        y: cy,
        w: cw,
        h: CORR_H,
        dir: 'horizontal',
        outdoor: bothOutdoor,
        isBridge: isBridgeTheme,
        fromRoomId: leftR.id,
        toRoomId: rightR.id
      });
      return;
    }

    // Straight Vertical Corridor if strong X-overlap and separated vertically
    if (overlapX1 - overlapX0 >= CORR_W + 8 && Math.abs(dy) >= (rA.h + rB.h) * 0.45) {
      const topR = aCy < bCy ? rA : rB;
      const botR = aCy < bCy ? rB : rA;
      recordConnection(topR, 'S');
      recordConnection(botR, 'N');
      const cy1 = topR.y + topR.h - CORR_PEN;
      const cy2 = botR.y + CORR_PEN;
      const midX = (overlapX0 + overlapX1) * 0.5;
      const cx = Math.round(midX - CORR_W * 0.5);
      const ch = Math.max(24, cy2 - cy1);
      corridors.push({
        x: cx,
        y: cy1,
        w: CORR_W,
        h: ch,
        dir: 'vertical',
        outdoor: bothOutdoor,
        isBridge: isBridgeTheme,
        fromRoomId: topR.id,
        toRoomId: botR.id
      });
      return;
    }

    // 2-Segment L-Corridor! Choose H-first or V-first based on edge parity / relative offset
    const horizFirst = Math.abs(dx) >= Math.abs(dy) ? edgeIdx % 3 !== 2 : edgeIdx % 3 === 0;
    if (horizFirst) {
      // Horizontal from rA (E or W edge) to x=bCx, then Vertical to rB (N or S edge)
      const goingRight = bCx >= aCx;
      const goingDown = bCy >= aCy;
      const hY = Math.round(Math.max(rA.y + 24, Math.min(rA.y + rA.h - CORR_H - 24, aCy - CORR_H * 0.5)));
      const vX = Math.round(Math.max(rB.x + 24, Math.min(rB.x + rB.w - CORR_W - 24, bCx - CORR_W * 0.5)));
      const hStartX = goingRight ? rA.x + rA.w - CORR_PEN : vX;
      const hEndX = goingRight ? vX + CORR_W : rA.x + CORR_PEN;
      const vStartY = goingDown ? hY : rB.y + rB.h - CORR_PEN;
      const vEndY = goingDown ? rB.y + CORR_PEN : hY + CORR_H;

      recordConnection(rA, goingRight ? 'E' : 'W');
      recordConnection(rB, goingDown ? 'N' : 'S');

      corridors.push({
        x: Math.min(hStartX, hEndX),
        y: hY,
        w: Math.max(CORR_W, Math.abs(hEndX - hStartX)),
        h: CORR_H,
        dir: 'horizontal',
        outdoor: bothOutdoor,
        isBridge: isBridgeTheme,
        fromRoomId: rA.id,
        toRoomId: rB.id
      });
      corridors.push({
        x: vX,
        y: Math.min(vStartY, vEndY),
        w: CORR_W,
        h: Math.max(CORR_H, Math.abs(vEndY - vStartY)),
        dir: 'vertical',
        outdoor: bothOutdoor,
        isBridge: isBridgeTheme,
        fromRoomId: rA.id,
        toRoomId: rB.id
      });
    } else {
      // Vertical from rA (N or S edge) to y=bCy, then Horizontal to rB (E or W edge)
      const goingRight = bCx >= aCx;
      const goingDown = bCy >= aCy;
      const vX = Math.round(Math.max(rA.x + 24, Math.min(rA.x + rA.w - CORR_W - 24, aCx - CORR_W * 0.5)));
      const hY = Math.round(Math.max(rB.y + 24, Math.min(rB.y + rB.h - CORR_H - 24, bCy - CORR_H * 0.5)));
      const vStartY = goingDown ? rA.y + rA.h - CORR_PEN : hY;
      const vEndY = goingDown ? hY + CORR_H : rA.y + CORR_PEN;
      const hStartX = goingRight ? vX : rB.x + rB.w - CORR_PEN;
      const hEndX = goingRight ? rB.x + CORR_PEN : vX + CORR_W;

      recordConnection(rA, goingDown ? 'S' : 'N');
      recordConnection(rB, goingRight ? 'W' : 'E');

      corridors.push({
        x: vX,
        y: Math.min(vStartY, vEndY),
        w: CORR_W,
        h: Math.max(CORR_H, Math.abs(vEndY - vStartY)),
        dir: 'vertical',
        outdoor: bothOutdoor,
        isBridge: isBridgeTheme,
        fromRoomId: rA.id,
        toRoomId: rB.id
      });
      corridors.push({
        x: Math.min(hStartX, hEndX),
        y: hY,
        w: Math.max(CORR_W, Math.abs(hEndX - hStartX)),
        h: CORR_H,
        dir: 'horizontal',
        outdoor: bothOutdoor,
        isBridge: isBridgeTheme,
        fromRoomId: rA.id,
        toRoomId: rB.id
      });
    }
  });

  // Helper to subtract intervals cleanly from any wall strip
  const subtractIntervals = (start: number, end: number, holes: [number, number][]): [number, number][] => {
    let segs: [number, number][] = [[start, end]];
    holes
      .slice()
      .sort((a, b) => a[0] - b[0])
      .forEach(([hs, he]) => {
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

  // Collect all walkable floor rectangles (rooms + corridors) so NO corridor guard-rail ever blocks an L-corner or doorway!
  const overlapsRectX = (rx: number, ry: number, rw: number, rh: number, y0: number, y1: number): [number, number] | null => {
    if (ry + rh < y0 || ry > y1) return null;
    return [rx - 12, rx + rw + 12];
  };
  const overlapsRectY = (rx: number, ry: number, rw: number, rh: number, x0: number, x1: number): [number, number] | null => {
    if (rx + rw < x0 || rx > x1) return null;
    return [ry - 12, ry + rh + 12];
  };

  // Emit corridor decals & corner-safe guard rails/walls
  corridors.forEach((c, ci) => {
    const cKind: IsoSolid['kind'] = c.outdoor && isBridgeTheme ? 'fence' : c.outdoor && theme.borderKind === 'trees' ? 'fence' : 'wall';
    const cMat: IsoSolid['material'] = cKind === 'fence' ? 'wood' : 'stone';
    const cH = cKind === 'fence' ? 14 : 24;

    if (c.dir === 'horizontal') {
      if (c.isBridge) decals.push({ x: c.x + 2, y: c.y + 4, w: Math.max(8, c.w - 4), h: c.h - 8, kind: 'planks' });
      else decals.push({ x: c.x + 2, y: c.y + 16, w: Math.max(8, c.w - 4), h: c.h - 32, kind: 'carpet', alpha: 0.28 });

      const topHoles: [number, number][] = [];
      const botHoles: [number, number][] = [];
      rooms.forEach((rm) => {
        const th = overlapsRectX(rm.x, rm.y, rm.w, rm.h, c.y - WALL_T, c.y + 2);
        if (th) topHoles.push(th);
        const bh = overlapsRectX(rm.x, rm.y, rm.w, rm.h, c.y + c.h - 2, c.y + c.h + WALL_T);
        if (bh) botHoles.push(bh);
      });
      corridors.forEach((oc, oci) => {
        if (oci === ci) return;
        const th = overlapsRectX(oc.x, oc.y, oc.w, oc.h, c.y - WALL_T, c.y + 2);
        if (th) topHoles.push(th);
        const bh = overlapsRectX(oc.x, oc.y, oc.w, oc.h, c.y + c.h - 2, c.y + c.h + WALL_T);
        if (bh) botHoles.push(bh);
      });

      subtractIntervals(c.x, c.x + c.w, topHoles).forEach(([s, e]) => {
        solids.push({ x: s, y: c.y - WALL_T, w: e - s, h: WALL_T, wallH: cH, kind: cKind, material: cMat, occludes: false, blocksShots: cKind === 'wall' });
      });
      subtractIntervals(c.x, c.x + c.w, botHoles).forEach(([s, e]) => {
        solids.push({ x: s, y: c.y + c.h, w: e - s, h: WALL_T, wallH: Math.min(14, cH), kind: cKind, material: cMat, occludes: false, blocksShots: false });
      });
    } else {
      if (c.isBridge) decals.push({ x: c.x + 4, y: c.y + 2, w: c.w - 8, h: Math.max(8, c.h - 4), kind: 'planks' });
      else decals.push({ x: c.x + 20, y: c.y + 2, w: c.w - 40, h: Math.max(8, c.h - 4), kind: 'carpet', alpha: 0.28 });

      const leftHoles: [number, number][] = [];
      const rightHoles: [number, number][] = [];
      rooms.forEach((rm) => {
        const lh = overlapsRectY(rm.x, rm.y, rm.w, rm.h, c.x - WALL_T, c.x + 2);
        if (lh) leftHoles.push(lh);
        const rh = overlapsRectY(rm.x, rm.y, rm.w, rm.h, c.x + c.w - 2, c.x + c.w + WALL_T);
        if (rh) rightHoles.push(rh);
      });
      corridors.forEach((oc, oci) => {
        if (oci === ci) return;
        const lh = overlapsRectY(oc.x, oc.y, oc.w, oc.h, c.x - WALL_T, c.x + 2);
        if (lh) leftHoles.push(lh);
        const rh = overlapsRectY(oc.x, oc.y, oc.w, oc.h, c.x + c.w - 2, c.x + c.w + WALL_T);
        if (rh) rightHoles.push(rh);
      });

      subtractIntervals(c.y, c.y + c.h, leftHoles).forEach(([s, e]) => {
        solids.push({ x: c.x - WALL_T, y: s, w: WALL_T, h: e - s, wallH: cH, kind: cKind, material: cMat, occludes: false, blocksShots: cKind === 'wall' });
      });
      subtractIntervals(c.y, c.y + c.h, rightHoles).forEach(([s, e]) => {
        solids.push({ x: c.x + c.w, y: s, w: WALL_T, h: e - s, wallH: cH, kind: cKind, material: cMat, occludes: false, blocksShots: cKind === 'wall' });
      });
    }
  });

  // 2. Build perimeter walls/borders around every room WITH exact carved openings matching ANY attached corridor
  const corridorIntervalsForRoom = (rm: IsoZoneRoom, edge: CardinalDir): [number, number][] => {
    const out: [number, number][] = [];
    corridors.forEach((c) => {
      if (edge === 'N') {
        const h = overlapsRectX(c.x, c.y, c.w, c.h, rm.y - WALL_T, rm.y + 6);
        if (h) out.push(h);
      } else if (edge === 'S') {
        const h = overlapsRectX(c.x, c.y, c.w, c.h, rm.y + rm.h - 6, rm.y + rm.h + WALL_T);
        if (h) out.push(h);
      } else if (edge === 'W') {
        const h = overlapsRectY(c.x, c.y, c.w, c.h, rm.x - WALL_T, rm.x + 6);
        if (h) out.push(h);
      } else {
        const h = overlapsRectY(c.x, c.y, c.w, c.h, rm.x + rm.w - 6, rm.x + rm.w + WALL_T);
        if (h) out.push(h);
      }
    });
    return out.sort((a, b) => a[0] - b[0]);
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

    const northOpenings = corridorIntervalsForRoom(rm, 'N');

    subtractIntervals(rm.x - WALL_T, rm.x + rm.w + WALL_T, northOpenings).forEach(([s, e]) => {
      solids.push({ x: s, y: rm.y - WALL_T, w: e - s, h: WALL_T, wallH: wallHTop, kind: wallKind, material: wallMat, occludes: false, blocksShots });
    });
    subtractIntervals(rm.x - WALL_T, rm.x + rm.w + WALL_T, corridorIntervalsForRoom(rm, 'S')).forEach(([s, e]) => {
      solids.push({ x: s, y: rm.y + rm.h, w: e - s, h: WALL_T, wallH: wallHBot, kind: wallKind, material: wallMat, occludes: false, blocksShots: false });
    });
    subtractIntervals(rm.y, rm.y + rm.h, corridorIntervalsForRoom(rm, 'W')).forEach(([s, e]) => {
      solids.push({ x: rm.x - WALL_T, y: s, w: WALL_T, h: e - s, wallH: wallHSide, kind: wallKind, material: wallMat, occludes: false, blocksShots });
    });
    subtractIntervals(rm.y, rm.y + rm.h, corridorIntervalsForRoom(rm, 'E')).forEach(([s, e]) => {
      solids.push({ x: rm.x + rm.w, y: s, w: WALL_T, h: e - s, wallH: wallHSide, kind: wallKind, material: wallMat, occludes: false, blocksShots });
    });

    const cx = Math.round(rm.x + rm.w * 0.5);
    const cy = Math.round(rm.y + rm.h * 0.5);

    const pointNearCorridor = (px: number, py: number, pad = 28): boolean =>
      corridors.some((c) => px >= c.x - pad && px <= c.x + c.w + pad && py >= c.y - pad && py <= c.y + c.h + pad);

    // 3. Rim decorations & signature Act interior dressing (never blocking doorways!)
    const rimProps = rm.outdoor ? theme.outdoorProps : theme.indoorProps;
    const cornerOffsets = [
      [rm.x + 36, rm.y + 34],
      [rm.x + rm.w - 36, rm.y + 34],
      [rm.x + 36, rm.y + rm.h - 34],
      [rm.x + rm.w - 36, rm.y + rm.h - 34]
    ];
    cornerOffsets.forEach(([px, py], ci) => {
      if (!pointNearCorridor(px, py, 24)) {
        const pKind = rimProps[(rIdx + ci) % rimProps.length];
        props.push({ x: px, y: py, kind: pKind, color: theme.propAccent });
      }
    });

    // Extra outdoor rim trees/standing stones outside North horizon border clear of any N corridor opening
    if (rm.outdoor && (theme.borderKind === 'trees' || theme.borderKind === 'bog_mist')) {
      for (let tx = rm.x + 56; tx < rm.x + rm.w - 56; tx += 110) {
        const blockedByDoor = northOpenings.some(([hs, he]) => tx >= hs - 22 && tx <= he + 22);
        if (!blockedByDoor) {
          props.push({ x: tx + (rng() - 0.5) * 18, y: rm.y - 18, kind: theme.borderKind === 'trees' ? 'tree' : 'standing_stone', color: theme.propAccent });
        }
      }
    }

    // Room-role signature architectural features
    if (rm.role === 'landmark') {
      decals.push({ x: cx - 118, y: cy - 78, w: 236, h: 156, kind: 'mosaic', color: theme.propAccent });
      const lx = [cx - 165, cx + 165];
      const ly = [cy - 98, cy + 98];
      lx.forEach((px) =>
        ly.forEach((py) => {
          if (!pointNearCorridor(px, py, 72)) {
            solids.push({ x: px - 15, y: py - 14, w: 30, h: 28, wallH: 32, kind: 'pillar', material: wallMat === 'metal' ? 'metal' : 'stone', occludes: true, blocksShots: true });
            props.push({ x: px, y: py - 18, kind: 'brazier', color: theme.propAccent });
          }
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
      if (rIdx % 2 === 0 && rm.w >= 410 && rm.h >= 300) {
        const offX = Math.round(rm.w * 0.25);
        const offY = Math.round(rm.h * 0.22);
        [
          [cx - offX, cy - offY],
          [cx + offX, cy + offY]
        ].forEach(([px, py]) => {
          if (!pointNearCorridor(px, py, 72)) {
            solids.push({ x: px - 14, y: py - 12, w: 28, h: 24, wallH: 30, kind: 'pillar', material: 'stone', occludes: true, blocksShots: true });
          }
        });
      } else {
        decals.push({ x: cx - 78, y: cy - 50, w: 156, h: 100, kind: 'sigil', color: theme.propAccent });
      }
    } else if (rm.role === 'elite') {
      decals.push({ x: cx - 96, y: cy - 64, w: 192, h: 128, kind: 'sigil', color: '#fbbf24' });
      props.push(
        { x: cx - 95, y: cy - 58, kind: 'brazier', color: '#fbbf24' },
        { x: cx + 95, y: cy - 58, kind: 'brazier', color: '#fbbf24' }
      );
    } else if (rm.role === 'treasure') {
      decals.push({ x: cx - 72, y: cy - 48, w: 144, h: 96, kind: 'mosaic', color: '#ffe066' });
      // Safe Spirit Wall Alcove ONLY on a North wall with zero corridors!
      if (opts?.withSpiritAlcove && !spiritAlcovePlaced && northOpenings.length === 0) {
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

    // Biome floor detail decals (cracks, moss, puddles)
    for (let d = 0; d < 4; d++) {
      const dx = rm.x + 42 + Math.floor(rng() * Math.max(40, rm.w - 104));
      const dy = rm.y + 42 + Math.floor(rng() * Math.max(40, rm.h - 100));
      const kind = d % 3 === 0 ? 'puddle' : d % 3 === 1 ? 'crack' : 'moss';
      decals.push({ x: dx, y: dy, w: 24 + Math.floor(rng() * 26), h: 14 + Math.floor(rng() * 14), kind, seed: rIdx * 31 + d * 13 });
    }

    // Room enemy spawn spots (never in Entrance; scaled per chamber role across 15–30 rooms!)
    if (rm.role !== 'entrance') {
      const spotCount = rm.role === 'landmark' ? 3 : rm.role === 'treasure' ? 2 : rm.role === 'elite' ? 5 : 4;
      for (let si = 0; si < spotCount; si++) {
        const ang = (si / spotCount) * Math.PI * 2 + rng() * 0.6;
        const radX = (0.14 + rng() * 0.2) * rm.w;
        const radY = (0.14 + rng() * 0.2) * rm.h;
        const sx = cx + Math.cos(ang) * radX;
        let sy = cy + Math.sin(ang) * radY;
        if (spiritAlcove && sx >= spiritAlcove.interior.x - 24 && sx <= spiritAlcove.interior.x + spiritAlcove.interior.w + 24 && sy <= spiritAlcove.interior.y + spiritAlcove.interior.h + 36) {
          sy = cy + 68;
        }
        rm.enemySpots.push(nudgeClearOfIsoSolids(sx, sy, 16, solids, ww, wh, 36));
      }
    }

    // Chest spots in treasure, elite, and landmark rooms
    if (rm.role === 'treasure' || rm.role === 'elite' || rm.role === 'landmark') {
      const chestY = spiritAlcove && rm.role === 'treasure' ? cy + 56 : cy;
      rm.chestSpots.push(nudgeClearOfIsoSolids(cx, chestY, 18, solids, ww, wh, 36));
    }
  });

  // Fallback Spirit Alcove placement if requested and treasure rooms all had North corridors
  if (opts?.withSpiritAlcove && !spiritAlcovePlaced) {
    const safeRoom = rooms.find((rm) => rm.role !== 'entrance' && rm.role !== 'exit' && corridorIntervalsForRoom(rm, 'N').length === 0);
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

  // Entrance spawn strictly centered inside Entrance chamber
  const startRoom = rooms[0];
  const spawn = nudgeClearOfIsoSolids(startRoom.x + startRoom.w * 0.5, startRoom.y + startRoom.h * 0.5, 16, solids, ww, wh, 48);

  // Place Exits cleanly inside the hidden distant Exit room (on an edge without corridors!)
  const exitRoom = rooms.find((r) => r.role === 'exit') || rooms[rooms.length - 1];
  const exits: IsoArenaLayout['exits'] = [];
  const exEdge: 'left' | 'right' | 'top' | 'bottom' =
    corridorIntervalsForRoom(exitRoom, 'E').length === 0
      ? 'right'
      : corridorIntervalsForRoom(exitRoom, 'S').length === 0
        ? 'bottom'
        : corridorIntervalsForRoom(exitRoom, 'N').length === 0
          ? 'top'
          : 'left';
  const mainExX = exEdge === 'right' ? exitRoom.x + exitRoom.w - 48 : exEdge === 'left' ? exitRoom.x + 48 : Math.round(exitRoom.x + exitRoom.w * 0.5);
  const mainExY = exEdge === 'bottom' ? exitRoom.y + exitRoom.h - 48 : exEdge === 'top' ? exitRoom.y + 60 : Math.round(exitRoom.y + exitRoom.h * 0.5);
  exits.push({ x: mainExX, y: mainExY, edge: exEdge, kind: 'main' });

  // Secondary branch exit on a distant Elite or Treasure wing
  const sideExitRoom = rooms.find((r) => r.id !== exitRoom.id && r.id !== startRoom.id && (r.role === 'elite' || r.role === 'treasure'));
  if (sideExitRoom) {
    const sEdge: 'left' | 'right' | 'top' | 'bottom' =
      corridorIntervalsForRoom(sideExitRoom, 'N').length === 0
        ? 'top'
        : corridorIntervalsForRoom(sideExitRoom, 'S').length === 0
          ? 'bottom'
          : corridorIntervalsForRoom(sideExitRoom, 'E').length === 0
            ? 'right'
            : 'left';
    const sx = sEdge === 'right' ? sideExitRoom.x + sideExitRoom.w - 48 : sEdge === 'left' ? sideExitRoom.x + 48 : Math.round(sideExitRoom.x + sideExitRoom.w * 0.5);
    const sy = sEdge === 'top' ? sideExitRoom.y + 62 : sEdge === 'bottom' ? sideExitRoom.y + sideExitRoom.h - 48 : Math.round(sideExitRoom.y + sideExitRoom.h * 0.5);
    const nearSpirit = spiritAlcove && Math.hypot(sx - spiritAlcove.cache.x, sy - spiritAlcove.cache.y) < 110;
    if (!nearSpirit) {
      exits.push({ x: sx, y: sy, edge: sEdge, kind: sideExitRoom.role === 'elite' ? 'high' : 'low' });
    }
  }

  const enemySpots: WorldPos[] = [];
  const chestSpots: WorldPos[] = [];
  rooms.forEach((rm) => {
    rm.enemySpots.forEach((pt) => enemySpots.push(pt));
    rm.chestSpots.forEach((pt) => chestSpots.push(pt));
  });

  const landmarkRoom = rooms.find((r) => r.role === 'landmark');
  const zoneTitle = landmarkRoom ? `${landmarkRoom.name} · ${rooms.length} Chambers` : `${rooms.length}-Chamber Zone`;

  // Final guaranteed doorway-clearance pass: ZERO walls or pillars may intrude into any corridor interior or doorway mouth!
  const clearSolids = solids.filter((b) => {
    for (let ci = 0; ci < corridors.length; ci++) {
      const c = corridors[ci];
      if (b.kind === 'pillar') {
        if (b.x < c.x + c.w + 20 && b.x + b.w > c.x - 20 && b.y < c.y + c.h + 20 && b.y + b.h > c.y - 20) {
          return false;
        }
      } else {
        const innerOverlaps = b.x < c.x + c.w - 2 && b.x + b.w > c.x + 2 && b.y < c.y + c.h - 2 && b.y + b.h > c.y + 2;
        if (innerOverlaps) return false;
      }
    }
    return true;
  });

  const elevations: Array<{ id?: string; x: number; y: number; w: number; h: number; elev: number; material?: 'stone' | 'marble' | 'wood' | 'brine' }> = [];
  const stairs: Array<{ x: number; y: number; w: number; h: number; fromElev: number; toElev: number; dir: 'N' | 'S' | 'E' | 'W'; treads?: number }> = [];
  rooms.forEach((rm) => {
    if ((rm.role === 'landmark' || rm.role === 'exit') && rm.w >= 260 && rm.h >= 210) {
      const dw = Math.round(rm.w * 0.42);
      const dh = Math.round(rm.h * 0.42);
      const dx = Math.round(rm.x + (rm.w - dw) * 0.5);
      const dy = Math.round(rm.y + (rm.h - dh) * 0.5);
      const elev = rm.role === 'landmark' ? 8 : 6;
      elevations.push({ id: `rm_${rm.id}_dais`, x: dx, y: dy, w: dw, h: dh, elev, material: 'stone' });
      stairs.push(
        { x: dx - 22, y: Math.round(rm.y + rm.h * 0.5 - 20), w: 22, h: 40, fromElev: 0, toElev: elev, dir: 'E', treads: 4 },
        { x: dx + dw, y: Math.round(rm.y + rm.h * 0.5 - 20), w: 22, h: 40, fromElev: 0, toElev: elev, dir: 'W', treads: 4 }
      );
    }
  });

  return {
    template: 'zone_graph',
    name: zoneTitle,
    ww,
    wh,
    spawn,
    solids: clearSolids,
    decals,
    props,
    elevations,
    stairs,
    exits,
    chestSpots,
    enemySpots,
    spiritAlcove,
    rooms,
    corridors,
    actThemeId: theme.id
  };
}
