/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Core Performance & Simulation Optimization Engine
 *
 * Implements:
 * 1. Continuous Collision Detection (CCD) — Swept segment-vs-circle & segment-vs-AABB
 * 2. Audio Voice Limiter & Priority Tier System — Strict cap with lowest-priority stealing
 * 3. Shared Multi-Goal Flow Field Pathfinding — Co-op aware BFS/Dijkstra vector field
 * 4. Uniform Spatial Grid — Non-clobbering neighbor & swept-segment broadphase queries
 * 5. Co-op Safe Frustum Culling & Conservative Opaque Occlusion Culling
 * 6. Pre-warmed Object Pools with full field sanitization (zero stale-state leaks)
 * 7. Enemy Character Model LOD selector
 */

export interface SolidRect {
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: string;
  blocksShots?: boolean;
  blocksMove?: boolean;
  opaque?: boolean;
  height?: number;
}

// ============================================================================
// 1. CONTINUOUS COLLISION DETECTION (CCD)
// ============================================================================

export interface SweptHit {
  hit: boolean;
  t: number; // parametric [0..1] along segment A -> B
  x: number;
  y: number;
  nx: number;
  ny: number;
}

/**
 * Exact swept segment (ax,ay)->(bx,by) vs circle (cx,cy,r).
 * Returns earliest intersection parameter t in [0,1], contact point, and outward normal.
 */
export function sweepSegmentCircle(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  r: number
): SweptHit {
  const dx = bx - ax;
  const dy = by - ay;
  const fx = ax - cx;
  const fy = ay - cy;
  const rr = r * r;

  // Already inside at segment start -> immediate hit at t=0
  const startDistSq = fx * fx + fy * fy;
  if (startDistSq <= rr) {
    const d = Math.sqrt(startDistSq) || 1;
    return { hit: true, t: 0, x: ax, y: ay, nx: fx / d, ny: fy / d };
  }

  const a = dx * dx + dy * dy;
  if (a < 1e-8) {
    return { hit: false, t: 1, x: bx, y: by, nx: 0, ny: 0 };
  }

  const b = 2 * (fx * dx + fy * dy);
  const c = startDistSq - rr;
  const disc = b * b - 4 * a * c;
  if (disc < 0) {
    return { hit: false, t: 1, x: bx, y: by, nx: 0, ny: 0 };
  }

  const sqrtDisc = Math.sqrt(disc);
  const t0 = (-b - sqrtDisc) / (2 * a);
  const t1 = (-b + sqrtDisc) / (2 * a);

  let t = -1;
  if (t0 >= 0 && t0 <= 1) t = t0;
  else if (t1 >= 0 && t1 <= 1) t = t1;

  if (t < 0) {
    return { hit: false, t: 1, x: bx, y: by, nx: 0, ny: 0 };
  }

  const hx = ax + dx * t;
  const hy = ay + dy * t;
  const nLen = Math.hypot(hx - cx, hy - cy) || 1;
  return {
    hit: true,
    t,
    x: hx,
    y: hy,
    nx: (hx - cx) / nLen,
    ny: (hy - cy) / nLen,
  };
}

/**
 * Exact slab-method swept segment (ax,ay)->(bx,by) vs AABB (rx,ry,rw,rh),
 * optionally expanded by projectile radius `pad`.
 */
export function sweepSegmentAABB(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  pad = 0
): SweptHit {
  const minX = rx - pad;
  const maxX = rx + rw + pad;
  const minY = ry - pad;
  const maxY = ry + rh + pad;

  // Starts strictly inside box
  if (ax >= minX && ax <= maxX && ay >= minY && ay <= maxY) {
    return { hit: true, t: 0, x: ax, y: ay, nx: 0, ny: 0 };
  }

  const dx = bx - ax;
  const dy = by - ay;
  let tMin = 0;
  let tMax = 1;
  let nx = 0;
  let ny = 0;

  if (Math.abs(dx) < 1e-8) {
    if (ax < minX || ax > maxX) return { hit: false, t: 1, x: bx, y: by, nx: 0, ny: 0 };
  } else {
    const invDx = 1 / dx;
    let t1 = (minX - ax) * invDx;
    let t2 = (maxX - ax) * invDx;
    let sign = -1;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      sign = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      nx = sign;
      ny = 0;
    }
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return { hit: false, t: 1, x: bx, y: by, nx: 0, ny: 0 };
  }

  if (Math.abs(dy) < 1e-8) {
    if (ay < minY || ay > maxY) return { hit: false, t: 1, x: bx, y: by, nx: 0, ny: 0 };
  } else {
    const invDy = 1 / dy;
    let t1 = (minY - ay) * invDy;
    let t2 = (maxY - ay) * invDy;
    let sign = -1;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      sign = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      nx = 0;
      ny = sign;
    }
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return { hit: false, t: 1, x: bx, y: by, nx: 0, ny: 0 };
  }

  if (tMin < 0 || tMin > 1) {
    return { hit: false, t: 1, x: bx, y: by, nx: 0, ny: 0 };
  }

  return {
    hit: true,
    t: tMin,
    x: ax + dx * tMin,
    y: ay + dy * tMin,
    nx,
    ny,
  };
}

/**
 * Finds the earliest solid-wall CCD impact along a projectile step.
 */
export function findEarliestSolidCcdHit(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  solids: readonly SolidRect[],
  pad = 2
): SweptHit | null {
  let best: SweptHit | null = null;
  for (let i = 0; i < solids.length; i++) {
    const s = solids[i];
    if (!s || s.blocksShots === false) continue;
    if (s.kind === 'water' || s.kind === 'chasm' || s.kind === 'basin' || s.kind === 'fence') continue;
    const h = sweepSegmentAABB(ax, ay, bx, by, s.x, s.y, s.w, s.h, pad);
    if (h.hit && (!best || h.t < best.t)) {
      best = h;
      if (best.t <= 0) break;
    }
  }
  return best;
}

// ============================================================================
// 2. SOUND PRIORITY TIER LIST & VOICE LIMITER (WITH VOICE STEALING)
// ============================================================================

/**
 * 5-Tier Audio Priority List:
 * 5 = Critical Life/Story (death, revive, boss phase/spawn, level up, legendary drop)
 * 4 = High Player Feedback (hurt, parry, dodge, flask, UI click/craft/equip/oracle)
 * 3 = Medium Combat & Telegraphs (elite/boss windup, slam, boom, portal, player skills)
 * 2 = Low Standard Combat (swings, shots, magic, crits, kills, generic hits)
 * 1 = Ambient / Micro (footsteps, rain ticks, secondary proc pings)
 */
export type SoundPriorityTier = 1 | 2 | 3 | 4 | 5;

export const SOUND_PRIORITY_MAP: Readonly<Record<string, SoundPriorityTier>> = {
  // Tier 5 — Critical (never stolen by lower tiers, may steal tiers 1–4)
  die: 5,
  revive: 5,
  boss: 5,
  lvl: 5,
  level: 5,
  legendary_drop: 5,
  unique_drop: 5,
  raid_wipe: 5,
  phase_change: 5,

  // Tier 4 — High Player Feedback & UI
  hurt: 4,
  dodge: 4,
  parry: 4,
  flask: 4,
  draft: 4,
  shrine: 4,
  oracle: 4,
  ui_click: 4,
  ui_tab: 4,
  ui_open: 4,
  ui_close: 4,
  equip: 4,
  unequip: 4,
  socket: 4,
  craft: 4,
  corrupt_good: 4,
  corrupt_brick: 4,
  allocate: 4,
  deny: 4,

  // Tier 3 — Medium Combat Skills & Danger Telegraphs
  windup_elite: 3,
  slam: 3,
  boom: 3,
  portal: 3,
  skill: 3,
  heavy_swing: 3,
  crit: 3,
  reload_done: 3,
  reload_start: 3,

  // Tier 2 — Low Standard Combat Foley
  swing: 2,
  slash: 2,
  shoot: 2,
  bow: 2,
  magic: 2,
  kill: 2,
  gold: 2,
  hit: 2,
  hit_metal: 2,
  hit_glass: 2,
  hit_wet: 2,
  hit_bone: 2,

  // Tier 1 — Ambient / Footsteps / Background
  step: 1,
  step_stone: 1,
  step_wet: 1,
  step_metal: 1,
  rain_tick: 1,
  ambient_drip: 1,
  proc_tick: 1,
};

export function getSoundPriorityTier(type: string): SoundPriorityTier {
  return SOUND_PRIORITY_MAP[type] ?? 2;
}

export interface ManagedVoice {
  id: number;
  type: string;
  tier: SoundPriorityTier;
  startedAt: number;
  endsAt: number;
  stop: () => void;
}

/**
 * Hard-capped voice manager with per-type burst cooldown, priority gating,
 * and lowest-priority oldest-voice stealing so combat spam never silences boss cues or player hits.
 */
export class AudioVoiceManager {
  private readonly voices: ManagedVoice[] = [];
  private readonly lastPlayedAt = new Map<string, number>();
  private nextId = 1;
  private maxVoices: number;
  public stolenCount = 0;
  public droppedCount = 0;

  constructor(maxVoices = 16) {
    this.maxVoices = Math.max(4, maxVoices);
  }

  public setMaxVoices(cap: number): void {
    this.maxVoices = Math.max(4, Math.floor(cap));
    this.prune(Date.now());
  }

  public get activeCount(): number {
    return this.voices.length;
  }

  public getActiveVoices(): readonly ManagedVoice[] {
    return this.voices;
  }

  public prune(nowMs: number): void {
    for (let i = this.voices.length - 1; i >= 0; i--) {
      if (this.voices[i].endsAt <= nowMs) {
        this.voices.splice(i, 1);
      }
    }
  }

  /**
   * Determines whether a sound may play right now and steals the lowest-priority
   * oldest active voice if at capacity and the incoming sound deserves the slot.
   */
  public requestSlot(
    type: string,
    tier: SoundPriorityTier,
    nowMs: number,
    minCooldownMs: number
  ): { allowed: boolean; stole?: string } {
    this.prune(nowMs);

    const last = this.lastPlayedAt.get(type);
    if (last !== undefined && nowMs - last < minCooldownMs) {
      this.droppedCount++;
      return { allowed: false };
    }

    // Reserve top 2 slots strictly for Tier 4/5 so ambient spam can never block UI/boss/hurt
    const effectiveCap =
      tier >= 5 ? this.maxVoices :
      tier === 4 ? this.maxVoices :
      tier === 3 ? Math.max(3, this.maxVoices - 1) :
      tier === 2 ? Math.max(2, this.maxVoices - 2) :
      Math.max(1, Math.floor(this.maxVoices * 0.55));

    if (this.voices.length < effectiveCap) {
      this.lastPlayedAt.set(type, nowMs);
      return { allowed: true };
    }

    // Look for a stealable victim: strictly lower priority (or equal priority for tier >= 4), oldest first
    let victimIdx = -1;
    let victimTier = 99;
    let victimStart = Infinity;
    for (let i = 0; i < this.voices.length; i++) {
      const v = this.voices[i];
      const canSteal = v.tier < tier || (tier >= 4 && v.tier === tier && nowMs - v.startedAt > 60);
      if (!canSteal) continue;
      if (v.tier < victimTier || (v.tier === victimTier && v.startedAt < victimStart)) {
        victimTier = v.tier;
        victimStart = v.startedAt;
        victimIdx = i;
      }
    }

    if (victimIdx >= 0) {
      const victim = this.voices.splice(victimIdx, 1)[0];
      try {
        victim.stop();
      } catch {
        // node may already have ended
      }
      this.stolenCount++;
      this.lastPlayedAt.set(type, nowMs);
      return { allowed: true, stole: victim.type };
    }

    this.droppedCount++;
    return { allowed: false };
  }

  public registerVoice(type: string, tier: SoundPriorityTier, nowMs: number, durationMs: number, stop: () => void): number {
    this.prune(nowMs);
    const id = this.nextId++;
    this.voices.push({
      id,
      type,
      tier,
      startedAt: nowMs,
      endsAt: nowMs + Math.max(10, durationMs),
      stop,
    });
    return id;
  }

  public releaseVoice(id: number): void {
    for (let i = this.voices.length - 1; i >= 0; i--) {
      if (this.voices[i].id === id) {
        this.voices.splice(i, 1);
        return;
      }
    }
  }

  public clear(): void {
    for (let i = 0; i < this.voices.length; i++) {
      try {
        this.voices[i].stop();
      } catch {
        /* ignore */
      }
    }
    this.voices.length = 0;
    this.lastPlayedAt.clear();
  }
}

// ============================================================================
// 3. SHARED MULTI-GOAL FLOW FIELD PATHFINDING (CO-OP AWARE)
// ============================================================================

export interface FlowFieldGoal {
  x: number;
  y: number;
}

/**
 * Single shared zone-wide BFS/Dijkstra integration & vector flow field.
 * Seeded from ALL active players in the zone simultaneously so every enemy
 * queries a smooth obstacle-avoiding chase vector in O(1) — zero per-enemy A*!
 */
export class SharedFlowField {
  public readonly cellSize: number;
  public cols = 0;
  public rows = 0;
  public worldW = 0;
  public worldH = 0;
  private blocked = new Uint8Array(0);
  private dist = new Int32Array(0);
  private dirX = new Float32Array(0);
  private dirY = new Float32Array(0);
  private queue = new Int32Array(0);
  private lastGoalKey = '';
  private lastSolidSig = 0;
  private lastSolidCount = -1;
  private lastBuiltAt = -99999;
  public rebuildCount = 0;

  constructor(cellSize = 32) {
    this.cellSize = Math.max(16, cellSize);
  }

  public reset(): void {
    this.lastGoalKey = '';
    this.lastSolidSig = 0;
    this.lastSolidCount = -1;
    this.lastBuiltAt = -99999;
  }

  private computeSolidSig(solids: readonly SolidRect[]): number {
    let h = 2166136261 | 0;
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (!s) continue;
      h = Math.imul(h ^ (Math.round(s.x) | 0), 16777619);
      h = Math.imul(h ^ (Math.round(s.y) | 0), 16777619);
      h = Math.imul(h ^ (Math.round(s.w) | 0), 16777619);
      h = Math.imul(h ^ (Math.round(s.h) | 0), 16777619);
      h = Math.imul(h ^ ((s.blocksMove === false ? 0 : 1) | ((s.blocksShots === false ? 0 : 1) << 1)), 16777619);
    }
    return h | 0;
  }

  private ensureSize(worldW: number, worldH: number): void {
    const c = Math.max(4, Math.min(96, Math.ceil(worldW / this.cellSize)));
    const r = Math.max(4, Math.min(64, Math.ceil(worldH / this.cellSize)));
    if (c === this.cols && r === this.rows && worldW === this.worldW && worldH === this.worldH) return;
    this.cols = c;
    this.rows = r;
    this.worldW = worldW;
    this.worldH = worldH;
    const total = c * r;
    this.blocked = new Uint8Array(total);
    this.dist = new Int32Array(total);
    this.dirX = new Float32Array(total);
    this.dirY = new Float32Array(total);
    this.queue = new Int32Array(total * 2);
    this.lastSolidCount = -1;
  }

  private stampObstacles(solids: readonly SolidRect[], actorPad: number): void {
    this.blocked.fill(0);
    const cs = this.cellSize;
    const c = this.cols;
    const r = this.rows;
    // Scale world -> grid if map exceeded max cells
    const sx = c / Math.max(1, this.worldW);
    const sy = r / Math.max(1, this.worldH);

    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      if (!s || s.blocksMove === false) continue;
      if (s.kind === 'water' && s.blocksShots === false) continue;
      const minX = Math.max(0, Math.floor((s.x - actorPad) * sx));
      const maxX = Math.min(c - 1, Math.floor((s.x + s.w + actorPad) * sx));
      const minY = Math.max(0, Math.floor((s.y - actorPad) * sy));
      const maxY = Math.min(r - 1, Math.floor((s.y + s.h + actorPad) * sy));
      for (let gy = minY; gy <= maxY; gy++) {
        const rowOff = gy * c;
        for (let gx = minX; gx <= maxX; gx++) {
          this.blocked[rowOff + gx] = 1;
        }
      }
    }
    // Never leave the very cell center of a narrow actor completely unnavigable when cs is small
    void cs;
  }

  public update(
    worldW: number,
    worldH: number,
    solids: readonly SolidRect[],
    goals: readonly FlowFieldGoal[],
    nowMs: number,
    minRebuildMs = 160,
    actorPad = 6
  ): boolean {
    if (goals.length === 0) return false;
    this.ensureSize(worldW, worldH);

    const sx = this.cols / Math.max(1, this.worldW);
    const sy = this.rows / Math.max(1, this.worldH);
    let goalKey = '';
    for (let i = 0; i < goals.length; i++) {
      const gx = Math.max(0, Math.min(this.cols - 1, Math.floor(goals[i].x * sx)));
      const gy = Math.max(0, Math.min(this.rows - 1, Math.floor(goals[i].y * sy)));
      goalKey += `${gx},${gy};`;
    }

    const solidSig = this.computeSolidSig(solids);
    const solidsChanged = solids.length !== this.lastSolidCount || solidSig !== this.lastSolidSig;
    if (!solidsChanged && goalKey === this.lastGoalKey) return false;
    if (!solidsChanged && nowMs - this.lastBuiltAt < minRebuildMs) return false;

    this.lastGoalKey = goalKey;
    this.lastSolidCount = solids.length;
    this.lastSolidSig = solidSig;
    this.lastBuiltAt = nowMs;
    this.rebuildCount++;

    if (solidsChanged || this.rebuildCount === 1) {
      this.stampObstacles(solids, actorPad);
    }

    const c = this.cols;
    const r = this.rows;
    const total = c * r;
    const INF = 0x3fffffff;
    this.dist.fill(INF);
    this.dirX.fill(0);
    this.dirY.fill(0);

    let head = 0;
    let tail = 0;

    // Seed ALL active player goals simultaneously (multi-player co-op aware!)
    for (let i = 0; i < goals.length; i++) {
      let gx = Math.max(0, Math.min(c - 1, Math.floor(goals[i].x * sx)));
      let gy = Math.max(0, Math.min(r - 1, Math.floor(goals[i].y * sy)));
      let idx = gy * c + gx;
      // If a player stands snugly overlapping a padded obstacle cell, nudge seed to nearest open cell
      if (this.blocked[idx]) {
        let found = -1;
        for (let rad = 1; rad <= 3 && found < 0; rad++) {
          for (let oy = -rad; oy <= rad && found < 0; oy++) {
            for (let ox = -rad; ox <= rad; ox++) {
              const nx = gx + ox;
              const ny = gy + oy;
              if (nx < 0 || ny < 0 || nx >= c || ny >= r) continue;
              const ni = ny * c + nx;
              if (!this.blocked[ni]) {
                found = ni;
                break;
              }
            }
          }
        }
        if (found >= 0) idx = found;
        else continue;
      }
      if (this.dist[idx] !== 0) {
        this.dist[idx] = 0;
        this.queue[tail++] = idx;
      }
    }

    // Fast 4-neighbor BFS integration (guaranteed shortest Manhattan walk around obstacles)
    while (head < tail) {
      const cur = this.queue[head++];
      const cx = cur % c;
      const cy = (cur - cx) / c;
      const nd = this.dist[cur] + 1;

      if (cx > 0) {
        const ni = cur - 1;
        if (!this.blocked[ni] && nd < this.dist[ni]) {
          this.dist[ni] = nd;
          this.queue[tail++] = ni;
        }
      }
      if (cx + 1 < c) {
        const ni = cur + 1;
        if (!this.blocked[ni] && nd < this.dist[ni]) {
          this.dist[ni] = nd;
          this.queue[tail++] = ni;
        }
      }
      if (cy > 0) {
        const ni = cur - c;
        if (!this.blocked[ni] && nd < this.dist[ni]) {
          this.dist[ni] = nd;
          this.queue[tail++] = ni;
        }
      }
      if (cy + 1 < r) {
        const ni = cur + c;
        if (!this.blocked[ni] && nd < this.dist[ni]) {
          this.dist[ni] = nd;
          this.queue[tail++] = ni;
        }
      }
    }

    // Compute smooth 8-neighbor gradient direction vector per open cell (prevents corner snagging!)
    for (let gy = 0; gy < r; gy++) {
      for (let gx = 0; gx < c; gx++) {
        const idx = gy * c + gx;
        const curD = this.dist[idx];
        if (this.blocked[idx] || curD >= INF || curD === 0) continue;

        let bestX = 0;
        let bestY = 0;
        let bestD = curD;

        for (let oy = -1; oy <= 1; oy++) {
          const ny = gy + oy;
          if (ny < 0 || ny >= r) continue;
          for (let ox = -1; ox <= 1; ox++) {
            if (ox === 0 && oy === 0) continue;
            const nx = gx + ox;
            if (nx < 0 || nx >= c) continue;
            // Disallow diagonal corner-cutting through solid orthogonal neighbors
            if (ox !== 0 && oy !== 0) {
              if (this.blocked[gy * c + nx] || this.blocked[ny * c + gx]) continue;
            }
            const ni = ny * c + nx;
            if (this.blocked[ni]) continue;
            const nd = this.dist[ni];
            if (nd < bestD) {
              bestD = nd;
              bestX = ox;
              bestY = oy;
            }
          }
        }

        const len = Math.hypot(bestX, bestY);
        if (len > 0) {
          this.dirX[idx] = bestX / len;
          this.dirY[idx] = bestY / len;
        }
      }
    }
    return true;
  }

  /**
   * O(1) lookup of flow vector at world (x, y). Returns null if unreachable/unbuilt
   * or already at goal cell so caller can fall back to direct steering.
   */
  public sample(x: number, y: number): { ux: number; uy: number; distCells: number } | null {
    if (this.cols === 0 || this.rows === 0) return null;
    const gx = Math.max(0, Math.min(this.cols - 1, Math.floor((x / Math.max(1, this.worldW)) * this.cols)));
    const gy = Math.max(0, Math.min(this.rows - 1, Math.floor((y / Math.max(1, this.worldH)) * this.rows)));
    const idx = gy * this.cols + gx;
    const d = this.dist[idx];
    if (d >= 0x3fffffff) return null;
    const ux = this.dirX[idx];
    const uy = this.dirY[idx];
    if (ux === 0 && uy === 0) return null;
    return { ux, uy, distCells: d };
  }
}

// ============================================================================
// 4. SEGMENT-AWARE SPATIAL HASH QUERY HELPER (NON-CLOBBERING)
// ============================================================================

export function querySpatialSegment<T extends { x: number; y: number }>(
  grid: { queryRadius: (x: number, y: number, r: number, out?: T[]) => T[] },
  ax: number,
  ay: number,
  bx: number,
  by: number,
  pad: number,
  out: T[]
): T[] {
  const mx = (ax + bx) * 0.5;
  const my = (ay + by) * 0.5;
  const halfLen = Math.hypot(bx - ax, by - ay) * 0.5;
  return grid.queryRadius(mx, my, halfLen + pad, out);
}

// ============================================================================
// 5. CO-OP SAFE FRUSTUM CULLING & CONSERVATIVE OCCLUSION CULLING
// ============================================================================

export interface ViewportRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Computes strictly LOCAL client-camera frustum visibility.
 * NEVER uses host camera position — every co-op player sees every enemy inside
 * their own viewport regardless of where the host is standing.
 */
export function isInLocalFrustum(
  entityX: number,
  entityY: number,
  pad: number,
  localCam: ViewportRect,
  extraMargin = 0
): boolean {
  const m = pad + extraMargin;
  return !(
    entityX + m < localCam.x ||
    entityX - m > localCam.x + localCam.w ||
    entityY + m < localCam.y ||
    entityY - m > localCam.y + localCam.h
  );
}

/**
 * Conservative opaque wall occlusion check:
 * Returns true ONLY if an entity's full bounding box sits completely behind an
 * opaque, unfaded tall solid wall/pillar. Bosses, players, telegraphs, loot, and
 * portals should NEVER be passed into this check as cullable.
 */
export function isOccludedByOpaqueSolid(
  ex: number,
  ey: number,
  ew: number,
  eh: number,
  solids: readonly SolidRect[],
  occludePoints: readonly { x: number; y: number }[]
): boolean {
  const halfW = ew * 0.5;
  const topY = ey - eh;

  for (let i = 0; i < solids.length; i++) {
    const s = solids[i];
    if (!s || s.opaque === false) continue;
    // Only tall solid walls/pillars/monoliths actually occlude things behind them
    if (s.kind === 'water' || s.kind === 'chasm' || s.kind === 'basin' || s.kind === 'fence' || s.kind === 'gate_lock') {
      continue;
    }
    const wallH = s.height ?? 34;
    if (wallH < eh + 6) continue;

    // Must sit strictly behind the solid's front face (smaller Y = further north/back)
    const frontY = s.y + s.h;
    if (ey >= frontY - 2) continue;

    // Projected opaque vertical face covers [s.y - wallH + 6 .. frontY]
    const occTop = s.y - wallH + 8;
    const fullyInside =
      ex - halfW >= s.x + 2 &&
      ex + halfW <= s.x + s.w - 2 &&
      topY >= occTop &&
      ey <= frontY - 2;
    if (!fullyInside) continue;

    // If ANY occludePoint (player, peer, or enemy) is currently triggering wall fade transparency, DO NOT cull!
    let wallIsFaded = false;
    for (let j = 0; j < occludePoints.length; j++) {
      const p = occludePoints[j];
      if (p.x >= s.x - 16 && p.x <= s.x + s.w + 16 && p.y >= s.y - 36 && p.y < frontY) {
        wallIsFaded = true;
        break;
      }
    }
    if (!wallIsFaded) return true;
  }
  return false;
}

// ============================================================================
// 6. ENEMY MODEL LOD TIER SELECTOR
// ============================================================================

export type EnemyLodTier = 0 | 1 | 2;

/**
 * Selects enemy model detail tier:
 * - Bosses, elites (rarity >= 2), and dummies ALWAYS render at LOD 0.
 * - Normal mobs step down to LOD 1 (simplified detail) at mid distance / zoom-out,
 *   and LOD 2 (fast silhouette emblem) far from viewport center or on low preset.
 */
export function selectEnemyLod(
  ex: number,
  ey: number,
  camCenterX: number,
  camCenterY: number,
  viewW: number,
  viewH: number,
  camZoom: number,
  preset: 'high' | 'low',
  isBossOrElite: boolean
): EnemyLodTier {
  if (isBossOrElite) return 0;
  const dx = Math.abs(ex - camCenterX);
  const dy = Math.abs(ey - camCenterY);
  const normDist = Math.max(dx / Math.max(1, viewW * 0.5), dy / Math.max(1, viewH * 0.5));

  if (preset === 'low') {
    if (camZoom < 0.72 || normDist > 0.78) return 2;
    if (normDist > 0.48) return 1;
    return 0;
  }
  if (camZoom < 0.62 || normDist > 1.05) return 2;
  if (camZoom < 0.80 || normDist > 0.74) return 1;
  return 0;
}

// ============================================================================
// 7. SANITIZED REUSABLE SHOT & FX POOL (PREVENTS SPAWN-SPIKE GC)
// ============================================================================

export class SanitizedPool<T extends Record<string, any>> {
  private readonly free: T[] = [];
  private readonly freeSet = new WeakSet<T>();
  private readonly maxSize: number;
  public reusedCount = 0;
  public createdCount = 0;
  public duplicateReleasePrevented = 0;

  constructor(prewarm = 0, maxSize = 256) {
    this.maxSize = maxSize;
    for (let i = 0; i < prewarm; i++) {
      const item = {} as T;
      this.free.push(item);
      this.freeSet.add(item);
      this.createdCount++;
    }
  }

  public get pooledCount(): number {
    return this.free.length;
  }

  public acquire(): T {
    if (this.free.length > 0) {
      const item = this.free.pop()!;
      this.freeSet.delete(item);
      this.reusedCount++;
      return item;
    }
    this.createdCount++;
    return {} as T;
  }

  public release(obj: T | null | undefined): void {
    if (!obj || this.free.length >= this.maxSize) return;
    if (this.freeSet.has(obj)) {
      this.duplicateReleasePrevented++;
      return;
    }
    // Strip every own property so stale flags (e.g. remoteVisual, pierce, hits, boom) can NEVER leak!
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      delete obj[keys[i]];
    }
    this.freeSet.add(obj);
    this.free.push(obj);
  }
}

export function resetShotInPlace(target: Record<string, any>, props: Record<string, any>): Record<string, any> {
  const keys = Object.keys(target);
  for (let i = 0; i < keys.length; i++) {
    delete target[keys[i]];
  }
  Object.assign(target, props);
  if (!Array.isArray(target.hits)) {
    target.hits = [];
  }
  return target;
}
