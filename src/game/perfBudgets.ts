/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Whole-Game Performance Budgets, Graphics Presets & Spatial Broadphase
 *
 * Applies uniformly across Dry Harbor Hub, Astrolabe Sanctum, Act/Depth Maps,
 * Bosses/Pinnacles, The Cistern Reliquary Raid, and Co-op.
 * Preserves all art features while budgeting, pooling, caching, and culling cleanly.
 */

export type GraphicsPreset = 'high' | 'low';

export const GRAPHICS_PRESET_OPTIONS: readonly GraphicsPreset[] = ['high', 'low'] as const;

export interface PerfBudget {
  preset: GraphicsPreset;
  /** Hard particle cap in world FX pool */
  maxParticles: number;
  /** Max particle FX spawned per single frame */
  maxParticlesPerFrame: number;
  /** Burst particle count multiplier (1.0 High, 0.55 Low) */
  particleScale: number;
  /** Max total FX nodes (rings, beams, particles, slashes) */
  maxFx: number;
  /** Max FX spawned per single frame */
  maxFxPerFrame: number;
  /** Max heavy FX (lightning, beams, prism bursts) per frame */
  maxHeavyFxPerFrame: number;
  /** Max simultaneous floating damage numbers */
  maxDamageNumbers: number;
  /** Max simultaneous melee slash ribbons */
  maxSlashes: number;
  /** Max active projectiles */
  maxShots: number;
  /** Max world-space ground loot labels rendered at once (excess aggregated into a summary pill) */
  maxGroundLootLabels: number;
  /** Soft cap on enemies running full per-frame AI + steering (far/unaggroed tick simplified LOD) */
  maxFullAiEnemies: number;
  /** Max concurrent Web Audio SFX voices */
  maxSfxVoices: number;
  /** Max SFX triggers per single frame */
  maxSfxPerFrame: number;
  /** Max real radial/shadow glow layers per frame (rest fall back to cheap flat alpha halo) */
  maxGlowLights: number;
  /** Off-screen viewport culling margin in world pixels */
  cullMarginPx: number;
  /** Minimap offscreen refresh frequency (Hz) */
  minimapHz: number;
  /** Shadow style: 'full' (standard elliptical grounded shadow) or 'simple' (fast flat ellipse, zero save/restore) */
  shadowMode: 'full' | 'simple';
  /** Projectile / slash trail quality: 'full' (gradient comet trails) or 'reduced' (fast solid trails) */
  trailQuality: 'full' | 'reduced';
  /** Render scale cap multiplier for Low/Mobile preset */
  maxRenderScale: number;
  /** Whether WebGL FXAA post-process is allowed on this preset */
  allowFxaa: boolean;
}

/** Detect mobile / coarse-pointer / narrow devices for smart Low default */
export function detectDefaultGraphicsPreset(): GraphicsPreset {
  if (typeof window === 'undefined') return 'high';
  try {
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const narrow = window.innerWidth <= 820 || window.innerHeight <= 520;
    const lowCores = typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
    if (coarse || narrow || lowCores) return 'low';
  } catch {
    /* ignore */
  }
  return 'high';
}

const HIGH_BUDGET_0: PerfBudget = {
  preset: 'high',
  maxParticles: 300,
  maxParticlesPerFrame: 26,
  particleScale: 1.0,
  maxFx: 300,
  maxFxPerFrame: 26,
  maxHeavyFxPerFrame: 12,
  maxDamageNumbers: 32,
  maxSlashes: 16,
  maxShots: 140,
  maxGroundLootLabels: 12,
  maxFullAiEnemies: 28,
  maxSfxVoices: 18,
  maxSfxPerFrame: 4,
  maxGlowLights: 26,
  cullMarginPx: 140,
  minimapHz: 8,
  shadowMode: 'full',
  trailQuality: 'full',
  maxRenderScale: 2.0,
  allowFxaa: true
};

const HIGH_BUDGET_1: PerfBudget = {
  ...HIGH_BUDGET_0,
  maxParticles: 200,
  maxParticlesPerFrame: 16,
  particleScale: 0.78,
  maxFx: 200,
  maxFxPerFrame: 16,
  maxHeavyFxPerFrame: 7,
  maxDamageNumbers: 22,
  maxShots: 115,
  maxGroundLootLabels: 9,
  maxFullAiEnemies: 22,
  maxSfxVoices: 14,
  maxSfxPerFrame: 3,
  maxGlowLights: 14,
  trailQuality: 'reduced'
};

const HIGH_BUDGET_2: PerfBudget = {
  ...HIGH_BUDGET_0,
  maxParticles: 110,
  maxParticlesPerFrame: 10,
  particleScale: 0.55,
  maxFx: 110,
  maxFxPerFrame: 10,
  maxHeavyFxPerFrame: 4,
  maxDamageNumbers: 14,
  maxShots: 88,
  maxGroundLootLabels: 6,
  maxFullAiEnemies: 16,
  maxSfxVoices: 10,
  maxSfxPerFrame: 2,
  maxGlowLights: 3,
  shadowMode: 'simple',
  trailQuality: 'reduced'
};

const LOW_BUDGET_0: PerfBudget = {
  preset: 'low',
  maxParticles: 100,
  maxParticlesPerFrame: 12,
  particleScale: 0.55,
  maxFx: 100,
  maxFxPerFrame: 12,
  maxHeavyFxPerFrame: 5,
  maxDamageNumbers: 14,
  maxSlashes: 10,
  maxShots: 92,
  maxGroundLootLabels: 6,
  maxFullAiEnemies: 16,
  maxSfxVoices: 10,
  maxSfxPerFrame: 2,
  maxGlowLights: 3,
  cullMarginPx: 76,
  minimapHz: 5,
  shadowMode: 'simple',
  trailQuality: 'reduced',
  maxRenderScale: 1.0,
  allowFxaa: false
};

const LOW_BUDGET_1: PerfBudget = {
  ...LOW_BUDGET_0,
  maxParticles: 72,
  maxParticlesPerFrame: 8,
  particleScale: 0.42,
  maxFx: 72,
  maxFxPerFrame: 8,
  maxHeavyFxPerFrame: 3,
  maxDamageNumbers: 10,
  maxShots: 72,
  maxFullAiEnemies: 12,
  maxSfxVoices: 8,
  maxGlowLights: 2
};

const LOW_BUDGET_2: PerfBudget = {
  ...LOW_BUDGET_0,
  maxParticles: 48,
  maxParticlesPerFrame: 5,
  particleScale: 0.3,
  maxFx: 48,
  maxFxPerFrame: 5,
  maxHeavyFxPerFrame: 2,
  maxDamageNumbers: 8,
  maxShots: 56,
  maxFullAiEnemies: 10,
  maxSfxVoices: 6,
  maxSfxPerFrame: 1,
  maxGlowLights: 1
};

export function getPerfBudget(preset: GraphicsPreset, fpsThrottleLevel: 0 | 1 | 2 = 0): PerfBudget {
  if (preset === 'low') {
    return fpsThrottleLevel === 2 ? LOW_BUDGET_2 : fpsThrottleLevel === 1 ? LOW_BUDGET_1 : LOW_BUDGET_0;
  }
  return fpsThrottleLevel === 2 ? HIGH_BUDGET_2 : fpsThrottleLevel === 1 ? HIGH_BUDGET_1 : HIGH_BUDGET_0;
}

/**
 * Global active render performance state read by isoRenderer / isoWorldPass / cisternMonumentRenderer
 * without threading extra flags through every low-level draw helper.
 */
export const activeRenderPerf = {
  preset: 'high' as GraphicsPreset,
  budget: HIGH_BUDGET_0 as PerfBudget,
  glowLightsUsed: 0,
  beginFrame(budget: PerfBudget): void {
    this.preset = budget.preset;
    this.budget = budget;
    this.glowLightsUsed = 0;
  },
  /** Returns true if a real radial/glow layer is within this frame's global glow budget */
  tryUseGlowLight(): boolean {
    if (this.glowLightsUsed < this.budget.maxGlowLights) {
      this.glowLightsUsed++;
      return true;
    }
    return false;
  }
};

/**
 * SFX Priority tiers:
 * 3 = UI / critical player feedback (level up, parry, death, boss phase, Oracle chime)
 * 2 = Player combat & Boss / Elite telegraphs
 * 1 = Trash hits / footsteps / ambient secondary procs
 */
export type SfxPriority = 1 | 2 | 3;

export function getSfxPriority(type: string): SfxPriority {
  switch (type) {
    case 'ui_click':
    case 'ui_tab':
    case 'ui_open':
    case 'ui_close':
    case 'equip':
    case 'unequip':
    case 'socket':
    case 'craft':
    case 'corrupt_good':
    case 'corrupt_brick':
    case 'allocate':
    case 'deny':
    case 'gold':
    case 'lvl':
    case 'level':
    case 'boss':
    case 'shrine':
    case 'draft':
    case 'flask':
    case 'hurt':
    case 'die':
    case 'revive':
    case 'oracle':
      return 3;
    case 'dodge':
    case 'skill':
    case 'crit':
    case 'heavy_swing':
    case 'swing':
    case 'shoot':
    case 'bow':
    case 'magic':
    case 'reload_start':
    case 'reload_done':
    case 'windup_elite':
    case 'slam':
    case 'boom':
    case 'portal':
      return 2;
    default:
      return 1;
  }
}

/**
 * Zero-allocation reusable 2D Spatial Hash Grid for O(1) combat broadphase
 * (projectile x enemy, blast AoE, clouds, findNearestFoe).
 * Reuses pre-allocated bucket arrays across frames so GC stays flat.
 */
export class SpatialHashGrid<T extends { x: number; y: number }> {
  private readonly cellSize: number;
  private readonly invCellSize: number;
  private readonly buckets = new Map<number, T[]>();
  private readonly activeKeys: number[] = [];
  private readonly queryScratch: T[] = [];

  constructor(cellSize = 96) {
    this.cellSize = cellSize;
    this.invCellSize = 1 / cellSize;
  }

  private key(cx: number, cy: number): number {
    // Pack signed 16-bit grid coords into one integer key (supports +/- 32,767 cells = +/- 3,000,000 px)
    return ((cx + 32768) << 16) | ((cy + 32768) & 0xffff);
  }

  public clear(): void {
    for (let i = 0; i < this.activeKeys.length; i++) {
      const b = this.buckets.get(this.activeKeys[i]);
      if (b) b.length = 0;
    }
    this.activeKeys.length = 0;
  }

  public insert(item: T): void {
    const cx = Math.floor(item.x * this.invCellSize);
    const cy = Math.floor(item.y * this.invCellSize);
    const k = this.key(cx, cy);
    let bucket = this.buckets.get(k);
    if (!bucket) {
      bucket = [];
      this.buckets.set(k, bucket);
    }
    if (bucket.length === 0) {
      this.activeKeys.push(k);
    }
    bucket.push(item);
  }

  public rebuild(items: readonly T[], filter?: (item: T) => boolean): void {
    this.clear();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (!it || (filter && !filter(it))) continue;
      this.insert(it);
    }
  }

  /**
   * Returns a shared scratch array of candidates inside the AABB [x-r, x+r] x [y-r, y+r].
   * Caller MUST iterate synchronously before the next query call (or pass a dedicated out array).
   */
  public queryRadius(x: number, y: number, r: number, out?: T[]): T[] {
    const res = out || this.queryScratch;
    res.length = 0;
    const minCx = Math.floor((x - r) * this.invCellSize);
    const maxCx = Math.floor((x + r) * this.invCellSize);
    const minCy = Math.floor((y - r) * this.invCellSize);
    const maxCy = Math.floor((y + r) * this.invCellSize);
    for (let cy = minCy; cy <= maxCy; cy++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = this.buckets.get(this.key(cx, cy));
        if (!bucket || bucket.length === 0) continue;
        for (let i = 0; i < bucket.length; i++) {
          res.push(bucket[i]);
        }
      }
    }
    return res;
  }

  /** Hard reset (used on zone unload/destroy to free bucket memory if a giant map expanded the map) */
  public purge(): void {
    this.buckets.clear();
    this.activeKeys.length = 0;
    this.queryScratch.length = 0;
  }
}

/**
 * Simple object pool with bounded reuse to avoid per-frame GC spikes on particles,
 * floating combat texts, projectiles, and slashes.
 */
export class ObjectPool<T extends Record<string, any>> {
  private readonly free: T[] = [];
  private readonly factory: () => T;
  private readonly resetFn?: (obj: T) => void;
  private readonly maxPoolSize: number;

  constructor(factory?: () => T, resetFn?: (obj: T) => void, maxPoolSize = 360) {
    this.factory = factory || (() => ({}) as T);
    this.resetFn = resetFn;
    this.maxPoolSize = maxPoolSize;
  }

  public acquire(): T {
    if (this.free.length > 0) {
      return this.free.pop()!;
    }
    return this.factory();
  }

  public release(obj: T): void {
    if (!obj || this.free.length >= this.maxPoolSize) return;
    if (this.resetFn) {
      this.resetFn(obj);
    } else {
      for (const k in obj) {
        delete obj[k];
      }
    }
    this.free.push(obj);
  }

  public releaseAll(arr: T[]): void {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i]) this.release(arr[i]);
    }
    arr.length = 0;
  }

  public clear(): void {
    this.free.length = 0;
  }
}
