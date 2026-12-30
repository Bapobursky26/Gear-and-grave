import type { AstrolabeItem } from './astrolabeAndPrestige';
import {
  getErodedTerrainData,
  resolveRayleighAtmosphere,
  drawWfcArchitecturalOverlay
} from './advancedGraphicsEngine';

/**
 * Procedural Celestial Astrolabe Star-Chart
 * - Pure deterministic core (safe to import on both client and Node roomServer!)
 * - Records every Astrolabe used/cleared into a growing 7-constellation star map
 * - Grants small fractional stacking buffs to loot, gold, XP, shards, mobs, and boss drops
 * - Renders onto a bespoke procedural celestial-vellum & engraved-brass Canvas
 */

export const ASTROLABE_CHART_MAX_NODES = 220;
export const ASTROLABE_CHART_MAX_EDGES = 520;

export type ChartRegionId =
  | 'whisperwood'
  | 'moss_crypt'
  | 'sunken_aqueduct'
  | 'thornmire'
  | 'obsidian_vault'
  | 'elder_sanctum'
  | 'ashen_citadel';

export interface ChartRegionMeta {
  id: ChartRegionId;
  rain: string;
  label: string;
  roman: string;
  sectorIdx: number;
  baseAngle: number; // radians
  color: string;
  nebulaRgb: string;
  accent: string;
}

export const CHART_REGIONS: ChartRegionMeta[] = [
  { id: 'whisperwood', rain: 'Salt', label: 'Cured Orchard', roman: 'I', sectorIdx: 0, baseAngle: -Math.PI / 2, color: '#e2e8f0', nebulaRgb: '214,226,245', accent: '#94a3b8' },
  { id: 'moss_crypt', rain: 'Glass', label: 'Shatterfields', roman: 'II', sectorIdx: 1, baseAngle: -Math.PI / 2 + (Math.PI * 2) / 7, color: '#67e8f9', nebulaRgb: '103,232,249', accent: '#22d3ee' },
  { id: 'sunken_aqueduct', rain: 'Ink', label: 'Black Archive', roman: 'III', sectorIdx: 2, baseAngle: -Math.PI / 2 + (Math.PI * 4) / 7, color: '#818cf8', nebulaRgb: '129,140,248', accent: '#6366f1' },
  { id: 'thornmire', rain: 'Wax', label: 'Tallow Deep', roman: 'IV', sectorIdx: 3, baseAngle: -Math.PI / 2 + (Math.PI * 6) / 7, color: '#fbbf24', nebulaRgb: '251,191,36', accent: '#d97706' },
  { id: 'obsidian_vault', rain: 'Rust', label: 'Iron Orchard', roman: 'V', sectorIdx: 4, baseAngle: -Math.PI / 2 + (Math.PI * 8) / 7, color: '#fb923c', nebulaRgb: '251,146,60', accent: '#ea580c' },
  { id: 'elder_sanctum', rain: 'Hush', label: 'The Quiet', roman: 'VI', sectorIdx: 5, baseAngle: -Math.PI / 2 + (Math.PI * 10) / 7, color: '#c084fc', nebulaRgb: '192,132,252', accent: '#9333ea' },
  { id: 'ashen_citadel', rain: 'Clear', label: 'The Floor', roman: 'VII', sectorIdx: 6, baseAngle: -Math.PI / 2 + (Math.PI * 12) / 7, color: '#2dd4bf', nebulaRgb: '45,212,191', accent: '#0d9488' }
];

export const CHART_REGION_BY_ID: Record<string, ChartRegionMeta> = Object.fromEntries(
  CHART_REGIONS.map((r) => [r.id, r])
);

export interface AstrolabeChartNode {
  id: string; // matches AstrolabeItem.id (idempotent key)
  name: string;
  region: ChartRegionId;
  tier: number; // 1..10
  rar: 0 | 2 | 3 | 4;
  quality: number; // 0..20
  corrupted: boolean;
  uniqueId?: string;
  affixCount: number;
  x: number; // world coords centered on (0,0)
  y: number;
  completed: boolean;
  runs: number;
  seed: number;
  ts: number; // timestamp ms
}

export interface AstrolabeChartEdge {
  from: string;
  to: string;
  kind: 'trail' | 'constellation' | 'bridge';
  region?: ChartRegionId;
}

export interface AstrolabeChartState {
  version: number;
  rev: number; // monotonic revision for safe host->guest sync
  seed: number;
  nodes: AstrolabeChartNode[];
  edges: AstrolabeChartEdge[];
  lastUsedId: string | null;
  focusedRegion: ChartRegionId | null;
  updatedAt: number;
}

export interface AstrolabeChartBuffs {
  totalNodes: number;
  completedNodes: number;
  uniqueNodes: number;
  constellationsActive: number; // regions with >= 3 nodes
  regionCounts: Record<ChartRegionId, number>;
  regionMilestones: Record<ChartRegionId, number>; // 0, 1 (3+), 2 (6+), 3 (12+), 4 (20+)
  // Fractional stacking buffs (percentage points, e.g. 4.25 means +4.25%)
  quantPct: number;
  rarityPct: number;
  goldPct: number;
  xpPct: number;
  shardPct: number;
  craftPct: number;
  packSizePct: number;
  rareEnemyPct: number;
  enemyHpPct: number;
  enemyDmgPct: number;
  enemySpdPct: number;
  bossDropChancePct: number;
  astrolabeDropPct: number;
  uniqueChancePct: number;
  playerDmgPct: number;
}

function hashStr(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

const FORBIDDEN_CHART_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function cleanStr(v: unknown, maxLen: number, fallback = ''): string {
  if (typeof v !== 'string') return fallback;
  return (
    v
      .replace(/[\r\n\t<>]/g, ' ')
      .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
      .trim()
      .slice(0, maxLen) || fallback
  );
}

function escHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (ch) => {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

function validRegion(v: unknown): ChartRegionId {
  if (typeof v === 'string' && !FORBIDDEN_CHART_KEYS.has(v) && Object.prototype.hasOwnProperty.call(CHART_REGION_BY_ID, v)) {
    return v as ChartRegionId;
  }
  return 'whisperwood';
}

export function createEmptyAstrolabeChart(seed?: number): AstrolabeChartState {
  const s = Math.max(1, Math.floor(seed || Date.now() % 1_000_000_000));
  return {
    version: 1,
    rev: 1,
    seed: s,
    nodes: [],
    edges: [],
    lastUsedId: null,
    focusedRegion: null,
    updatedAt: Date.now()
  };
}

export function ensureAstrolabeChart(raw: any): AstrolabeChartState {
  const clean = sanitizeAstrolabeChart(raw);
  if (clean) return clean;
  return createEmptyAstrolabeChart();
}

/**
 * Shared client + server sanitizer. Guarantees bounded arrays, valid coords,
 * valid regions/rarities/tiers, and zero malformed edges.
 */
export function sanitizeAstrolabeChart(raw: any): AstrolabeChartState | null {
  if (!raw || typeof raw !== 'object') return null;
  const rawNodes = Array.isArray(raw.nodes) ? raw.nodes : [];
  const maxNodeScan = Math.min(rawNodes.length, ASTROLABE_CHART_MAX_NODES * 2);
  const seenIds = new Set<string>();
  const nodes: AstrolabeChartNode[] = [];
  for (let i = 0; i < maxNodeScan && nodes.length < ASTROLABE_CHART_MAX_NODES; i++) {
    const n = rawNodes[i];
    if (!n || typeof n !== 'object') continue;
    const id = cleanStr(n.id, 64);
    if (!id || FORBIDDEN_CHART_KEYS.has(id) || seenIds.has(id)) continue;
    seenIds.add(id);
    const rRaw = Math.floor(clampNum(n.rar, 0, 4, 0));
    const rar: 0 | 2 | 3 | 4 = rRaw === 4 ? 4 : rRaw === 3 ? 3 : rRaw === 2 ? 2 : 0;
    const node: AstrolabeChartNode = {
      id,
      name: cleanStr(n.name, 64, 'Charted Astrolabe'),
      region: validRegion(n.region),
      tier: Math.floor(clampNum(n.tier, 1, 10, 1)),
      rar,
      quality: Math.floor(clampNum(n.quality, 0, 20, 0)),
      corrupted: Boolean(n.corrupted),
      affixCount: Math.floor(clampNum(n.affixCount, 0, 10, 0)),
      x: Math.round(clampNum(n.x, -950, 950, 0) * 10) / 10,
      y: Math.round(clampNum(n.y, -950, 950, 0) * 10) / 10,
      completed: Boolean(n.completed),
      runs: Math.floor(clampNum(n.runs, 1, 9999, 1)),
      seed: Math.floor(clampNum(n.seed, 1, 2_147_483_647, hashStr(id))),
      ts: Math.floor(clampNum(n.ts, 0, 9_999_999_999_999, Date.now()))
    };
    if (typeof n.uniqueId === 'string' && n.uniqueId.trim()) {
      node.uniqueId = cleanStr(n.uniqueId, 48);
    }
    nodes.push(node);
  }
  const nodeIdSet = new Set(nodes.map((n) => n.id));
  const rawEdges = Array.isArray(raw.edges) ? raw.edges : [];
  const maxEdgeScan = Math.min(rawEdges.length, ASTROLABE_CHART_MAX_EDGES * 2);
  const edgeKeys = new Set<string>();
  const edges: AstrolabeChartEdge[] = [];
  for (let i = 0; i < maxEdgeScan && edges.length < ASTROLABE_CHART_MAX_EDGES; i++) {
    const e = rawEdges[i];
    if (!e || typeof e !== 'object') continue;
    const from = cleanStr(e.from, 64);
    const to = cleanStr(e.to, 64);
    if (!from || !to || from === to || !nodeIdSet.has(from) || !nodeIdSet.has(to)) continue;
    const kind: 'trail' | 'constellation' | 'bridge' =
      e.kind === 'constellation' ? 'constellation' : e.kind === 'bridge' ? 'bridge' : 'trail';
    const ek = `${kind}:${from < to ? from : to}:${from < to ? to : from}`;
    if (edgeKeys.has(ek)) continue;
    edgeKeys.add(ek);
    const edge: AstrolabeChartEdge = { from, to, kind };
    if (typeof e.region === 'string' && Object.prototype.hasOwnProperty.call(CHART_REGION_BY_ID, e.region)) {
      edge.region = e.region as ChartRegionId;
    }
    edges.push(edge);
  }
  const lastUsedId = typeof raw.lastUsedId === 'string' && nodeIdSet.has(raw.lastUsedId) ? raw.lastUsedId : null;
  const focusedRegion =
    typeof raw.focusedRegion === 'string' && Object.prototype.hasOwnProperty.call(CHART_REGION_BY_ID, raw.focusedRegion)
      ? (raw.focusedRegion as ChartRegionId)
      : null;
  return {
    version: 1,
    rev: Math.max(1, Math.floor(clampNum(raw.rev, 1, 1_000_000_000, 1))),
    seed: Math.max(1, Math.floor(clampNum(raw.seed, 1, 2_147_483_647, 1))),
    nodes,
    edges,
    lastUsedId,
    focusedRegion,
    updatedAt: Math.floor(clampNum(raw.updatedAt, 0, 9_999_999_999_999, Date.now()))
  };
}

function addEdgeUnique(chart: AstrolabeChartState, from: string, to: string, kind: 'trail' | 'constellation' | 'bridge', region?: ChartRegionId) {
  if (!from || !to || from === to) return;
  const a = from < to ? from : to;
  const b = from < to ? to : from;
  if (chart.edges.some((e) => e.kind === kind && ((e.from === a && e.to === b) || (e.from === b && e.to === a)))) return;
  if (chart.edges.length >= ASTROLABE_CHART_MAX_EDGES) return;
  const edge: AstrolabeChartEdge = { from: a, to: b, kind };
  if (region) edge.region = region;
  chart.edges.push(edge);
}

/** Deterministic non-overlapping coordinate inside the region's celestial sector & tier ring */
function placeProceduralNode(chart: AstrolabeChartState, id: string, region: ChartRegionId, tier: number, rar: number, seed: number): { x: number; y: number } {
  const meta = CHART_REGION_BY_ID[region] || CHART_REGIONS[0];
  const rng = mulberry32(seed ^ hashStr(id));
  const sectorWidth = (Math.PI * 2) / 7;
  // Inner origin ring is r=70; T1 sits near r=110, T10 sits near r=515
  const tierRingR = 104 + (Math.max(1, Math.min(10, tier)) - 1) * 44;
  const existing = chart.nodes;
  let bestX = Math.cos(meta.baseAngle) * tierRingR;
  let bestY = Math.sin(meta.baseAngle) * tierRingR;
  let bestClearance = -1;

  for (let attempt = 0; attempt < 28; attempt++) {
    const spreadFrac = 0.72 + Math.min(0.2, attempt * 0.01);
    const angleJitter = (rng() - 0.5) * sectorWidth * spreadFrac;
    const radialJitter = (rng() - 0.5) * (rar === 4 ? 34 : 38) + (attempt >= 12 ? (rng() - 0.5) * 48 : 0);
    const r = Math.max(82, Math.min(548, tierRingR + radialJitter));
    const a = meta.baseAngle + angleJitter;
    const x = Math.round(Math.cos(a) * r * 10) / 10;
    const y = Math.round(Math.sin(a) * r * 10) / 10;
    let minD = 9999;
    for (let i = 0; i < existing.length; i++) {
      const dx = x - existing[i].x;
      const dy = y - existing[i].y;
      const d = Math.hypot(dx, dy);
      if (d < minD) minD = d;
    }
    if (minD >= 30) {
      return { x, y };
    }
    if (minD > bestClearance) {
      bestClearance = minD;
      bestX = x;
      bestY = y;
    }
  }
  return { x: bestX, y: bestY };
}

/**
 * Idempotently record an Astrolabe being used on the procedural chart.
 * Automatically links sequential trail edges, nearby same-region constellation threads,
 * and cross-sector harmonic bridges when nodes sit close near sector borders.
 */
export function recordAstrolabeUse(
  rawChart: AstrolabeChartState | undefined | null,
  ast: AstrolabeItem,
  opts?: { completed?: boolean }
): { chart: AstrolabeChartState; node: AstrolabeChartNode; added: boolean } {
  const chart = ensureAstrolabeChart(rawChart);
  const id = cleanStr(ast.id, 64) || `ast_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const region = validRegion(ast.region);
  const existing = chart.nodes.find((n) => n.id === id);
  if (existing) {
    existing.runs = Math.min(9999, (existing.runs || 1) + 1);
    if (opts?.completed) existing.completed = true;
    existing.ts = Date.now();
    if (chart.lastUsedId && chart.lastUsedId !== existing.id) {
      addEdgeUnique(chart, chart.lastUsedId, existing.id, 'trail');
    }
    chart.lastUsedId = existing.id;
    chart.rev += 1;
    chart.updatedAt = Date.now();
    return { chart, node: existing, added: false };
  }

  // Cap total nodes gracefully: evict oldest non-unique, non-completed T1 node if full
  if (chart.nodes.length >= ASTROLABE_CHART_MAX_NODES) {
    const evictIdx = chart.nodes.findIndex((n) => n.rar !== 4 && !n.completed);
    const rmIdx = evictIdx >= 0 ? evictIdx : 0;
    const [removed] = chart.nodes.splice(rmIdx, 1);
    if (removed) {
      chart.edges = chart.edges.filter((e) => e.from !== removed.id && e.to !== removed.id);
    }
  }

  const tier = Math.max(1, Math.min(10, Math.floor(ast.tier || 1)));
  const seed = hashStr(`${chart.seed}:${id}:${region}:${tier}`);
  const pos = placeProceduralNode(chart, id, region, tier, ast.rar || 0, seed);
  const node: AstrolabeChartNode = {
    id,
    name: cleanStr(ast.name, 64, 'Charted Astrolabe'),
    region,
    tier,
    rar: ast.rar === 4 ? 4 : ast.rar === 3 ? 3 : ast.rar === 2 ? 2 : 0,
    quality: Math.max(0, Math.min(20, Math.floor(ast.quality || 0))),
    corrupted: Boolean(ast.corrupted),
    uniqueId: ast.uniqueId ? cleanStr(ast.uniqueId, 48) : undefined,
    affixCount: Array.isArray(ast.affixes) ? Math.min(10, ast.affixes.length) : 0,
    x: pos.x,
    y: pos.y,
    completed: Boolean(opts?.completed),
    runs: 1,
    seed,
    ts: Date.now()
  };

  chart.nodes.push(node);

  // Trail edge from previous used Astrolabe
  if (chart.lastUsedId && chart.lastUsedId !== node.id) {
    addEdgeUnique(chart, chart.lastUsedId, node.id, 'trail');
  }

  // Constellation edges to up to 2 nearest same-region nodes
  const sameReg = chart.nodes
    .filter((n) => n.id !== node.id && n.region === region)
    .map((n) => ({ n, d: Math.hypot(n.x - node.x, n.y - node.y) }))
    .sort((a, b) => a.d - b.d);
  sameReg.slice(0, 2).forEach((entry) => {
    if (entry.d <= 250) addEdgeUnique(chart, node.id, entry.n.id, 'constellation', region);
  });

  // Harmonic bridge edge to nearest other-region node of same or adjacent tier (max 1)
  const crossReg = chart.nodes
    .filter((n) => n.id !== node.id && n.region !== region && Math.abs(n.tier - tier) <= 1)
    .map((n) => ({ n, d: Math.hypot(n.x - node.x, n.y - node.y) }))
    .sort((a, b) => a.d - b.d)[0];
  if (crossReg && crossReg.d <= 195) {
    addEdgeUnique(chart, node.id, crossReg.n.id, 'bridge');
  }

  chart.lastUsedId = node.id;
  chart.rev += 1;
  chart.updatedAt = Date.now();
  return { chart, node, added: true };
}

/** Marks an already charted Astrolabe node as Boss-Cleared (or inserts it cleared if absent). */
export function markAstrolabeCleared(
  rawChart: AstrolabeChartState | undefined | null,
  ast: AstrolabeItem
): { chart: AstrolabeChartState; node: AstrolabeChartNode; newlyCleared: boolean } {
  const chart = ensureAstrolabeChart(rawChart);
  const existing = chart.nodes.find((n) => n.id === ast.id);
  if (existing) {
    const newlyCleared = !existing.completed;
    existing.completed = true;
    existing.ts = Date.now();
    if (newlyCleared) {
      chart.rev += 1;
      chart.updatedAt = Date.now();
    }
    return { chart, node: existing, newlyCleared };
  }
  const res = recordAstrolabeUse(chart, ast, { completed: true });
  return { chart: res.chart, node: res.node, newlyCleared: true };
}

/** Computes the small cumulative fractional buffs granted by one individual node (for tooltips) */
export function computeSingleNodeContribution(n: AstrolabeChartNode): {
  quantPct: number;
  rarityPct: number;
  goldPct: number;
  xpPct: number;
  shardPct: number;
  mobScalePct: number;
  bossDropPct: number;
} {
  const tierF = 0.8 + n.tier * 0.08; // T1: 0.88x, T10: 1.60x
  const rarF = n.rar === 4 ? 1.85 : n.rar === 3 ? 1.25 : n.rar === 2 ? 1.05 : 0.8;
  const clearF = n.completed ? 1.45 : 1.0;
  const corrF = n.corrupted ? 1.2 : 1.0;
  const qualF = 1 + (n.quality || 0) * 0.015;
  const mult = tierF * rarF * clearF * corrF * qualF;
  return {
    quantPct: Math.round(0.18 * mult * 100) / 100,
    rarityPct: Math.round(0.28 * mult * 100) / 100,
    goldPct: Math.round(0.24 * mult * 100) / 100,
    xpPct: Math.round(0.26 * mult * 100) / 100,
    shardPct: Math.round(0.16 * mult * 100) / 100,
    mobScalePct: Math.round(0.12 * tierF * clearF * 100) / 100,
    bossDropPct: Math.round(0.08 * mult * 100) / 100
  };
}

/**
 * Aggregates small fractional buffs across every charted node and constellation cluster.
 * Keeps growth rewarding from node #1 yet gently capped for long-term balance.
 */
export function computeAstrolabeChartBuffs(rawChart: AstrolabeChartState | null | undefined): AstrolabeChartBuffs {
  const regionCounts: Record<ChartRegionId, number> = {
    whisperwood: 0,
    moss_crypt: 0,
    sunken_aqueduct: 0,
    thornmire: 0,
    obsidian_vault: 0,
    elder_sanctum: 0,
    ashen_citadel: 0
  };
  const regionMilestones: Record<ChartRegionId, number> = {
    whisperwood: 0,
    moss_crypt: 0,
    sunken_aqueduct: 0,
    thornmire: 0,
    obsidian_vault: 0,
    elder_sanctum: 0,
    ashen_citadel: 0
  };
  const nodes = rawChart && Array.isArray(rawChart.nodes) ? rawChart.nodes : [];
  let completedNodes = 0;
  let uniqueNodes = 0;
  let quantPct = 0;
  let rarityPct = 0;
  let goldPct = 0;
  let xpPct = 0;
  let shardPct = 0;
  let craftPct = 0;
  let packSizePct = 0;
  let rareEnemyPct = 0;
  let enemyHpPct = 0;
  let enemyDmgPct = 0;
  let enemySpdPct = 0;
  let bossDropChancePct = 0;
  let astrolabeDropPct = 0;
  let uniqueChancePct = 0;
  let playerDmgPct = 0;

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (CHART_REGION_BY_ID[n.region]) regionCounts[n.region] += 1;
    if (n.completed) completedNodes += 1;
    if (n.rar === 4) uniqueNodes += 1;
    const c = computeSingleNodeContribution(n);
    quantPct += c.quantPct;
    rarityPct += c.rarityPct;
    goldPct += c.goldPct;
    xpPct += c.xpPct;
    shardPct += c.shardPct;
    craftPct += c.shardPct * 0.85;
    packSizePct += 0.14 * (0.85 + n.tier * 0.05) * (n.completed ? 1.25 : 1);
    rareEnemyPct += 0.16 * (0.85 + n.tier * 0.06) * (n.corrupted ? 1.25 : 1);
    enemyHpPct += c.mobScalePct * 1.1;
    enemyDmgPct += c.mobScalePct * 0.55;
    enemySpdPct += c.mobScalePct * 0.22;
    bossDropChancePct += c.bossDropPct;
    astrolabeDropPct += 0.12 * (n.completed ? 1.4 : 0.8);
    uniqueChancePct += n.rar === 4 ? 0.35 : 0.06 * (n.completed ? 1.3 : 1);
    playerDmgPct += 0.1 * (n.completed ? 1.3 : 0.7) * (n.rar === 4 ? 1.6 : 1);
  }

  // Constellation cluster synergies (3 / 6 / 12 / 20 nodes in a region)
  let constellationsActive = 0;
  CHART_REGIONS.forEach((meta) => {
    const cnt = regionCounts[meta.id] || 0;
    const ms = cnt >= 20 ? 4 : cnt >= 12 ? 3 : cnt >= 6 ? 2 : cnt >= 3 ? 1 : 0;
    regionMilestones[meta.id] = ms;
    if (ms > 0) {
      constellationsActive += 1;
      const focusBoost = rawChart?.focusedRegion === meta.id ? 1.5 : 1.0;
      quantPct += ms * 0.75 * focusBoost;
      rarityPct += ms * 1.15 * focusBoost;
      goldPct += ms * 0.9 * focusBoost;
      xpPct += ms * 0.95 * focusBoost;
      shardPct += ms * 0.65 * focusBoost;
      packSizePct += ms * 0.55 * focusBoost;
      rareEnemyPct += ms * 0.7 * focusBoost;
      bossDropChancePct += ms * 0.45 * focusBoost;
      astrolabeDropPct += ms * 0.6 * focusBoost;
      uniqueChancePct += ms * 0.35 * focusBoost;
      playerDmgPct += ms * 0.45 * focusBoost;
    }
  });

  // Gentle balanced caps so endless charting feels amazing without breaking economy
  const r2 = (v: number, cap: number) => Math.round(Math.min(cap, Math.max(0, v)) * 100) / 100;
  return {
    totalNodes: nodes.length,
    completedNodes,
    uniqueNodes,
    constellationsActive,
    regionCounts,
    regionMilestones,
    quantPct: r2(quantPct, 85),
    rarityPct: r2(rarityPct, 125),
    goldPct: r2(goldPct, 110),
    xpPct: r2(xpPct, 110),
    shardPct: r2(shardPct, 75),
    craftPct: r2(craftPct, 65),
    packSizePct: r2(packSizePct, 48),
    rareEnemyPct: r2(rareEnemyPct, 65),
    enemyHpPct: r2(enemyHpPct, 55),
    enemyDmgPct: r2(enemyDmgPct, 28),
    enemySpdPct: r2(enemySpdPct, 12),
    bossDropChancePct: r2(bossDropChancePct, 50),
    astrolabeDropPct: r2(astrolabeDropPct, 42),
    uniqueChancePct: r2(uniqueChancePct, 32),
    playerDmgPct: r2(playerDmgPct, 45)
  };
}

// =====================================================================
// BESPOKE PROCEDURAL CELESTIAL-VELLUM & BRASS CANVAS RENDERER
// =====================================================================

export interface AstrolabeChartMountOptions {
  chart: AstrolabeChartState;
  selectedNodeId?: string | null;
  hostLabel?: string | null;
  onSelectNode?: (node: AstrolabeChartNode | null) => void;
  width?: number;
  height?: number;
}

export interface AstrolabeChartHandle {
  update: (opts: Partial<AstrolabeChartMountOptions>) => void;
  center: () => void;
  zoomBy: (factor: number) => void;
  destroy: () => void;
}

function buildGrainTileCanvas(seed: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return c;
  const img = g.createImageData(256, 256);
  const d = img.data;
  const rng = mulberry32(seed ^ 0x9e3779b9);
  for (let i = 0; i < d.length; i += 4) {
    const v = rng();
    const shade = v > 0.5 ? 255 : 18;
    d[i] = shade;
    d[i + 1] = shade === 255 ? 240 : 24;
    d[i + 2] = shade === 255 ? 210 : 48;
    d[i + 3] = Math.floor((Math.abs(v - 0.5) * 2) * 14);
  }
  g.putImageData(img, 0, 0);
  // Subtle engraved vellum fibers & hairline cross-ticks
  g.strokeStyle = 'rgba(218,186,120,0.045)';
  g.lineWidth = 0.7;
  for (let i = 0; i < 24; i++) {
    const x1 = rng() * 256;
    const y1 = rng() * 256;
    const ang = rng() * Math.PI * 2;
    const len = 10 + rng() * 34;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
    g.stroke();
  }
  return c;
}

function drawPolygon(g: CanvasRenderingContext2D, x: number, y: number, r: number, sides: number, rot = 0) {
  g.beginPath();
  for (let i = 0; i < sides; i++) {
    const a = rot + (i * Math.PI * 2) / sides;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
}

export function mountAstrolabeChartCanvas(
  container: HTMLElement,
  initialOpts: AstrolabeChartMountOptions
): AstrolabeChartHandle {
  const opts: AstrolabeChartMountOptions = { ...initialOpts };
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = `${initialOpts.height || 340}px`;
  canvas.style.display = 'block';
  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'none';
  canvas.style.borderRadius = '10px';
  container.innerHTML = '';
  container.appendChild(canvas);

  const tooltip = document.createElement('div');
  tooltip.style.cssText =
    'position:fixed;z-index:9999;pointer-events:none;display:none;max-width:250px;padding:8px 10px;' +
    'background:linear-gradient(160deg,rgba(15,20,38,0.97),rgba(9,13,26,0.98));' +
    'border:1px solid rgba(212,175,105,0.58);border-radius:8px;color:#e5e7eb;' +
    'font-size:11px;line-height:1.38;box-shadow:0 10px 28px rgba(0,0,0,0.65);backdrop-filter:blur(4px);';
  document.body.appendChild(tooltip);

  let panX = 0;
  let panY = 0;
  let zoom = 0.72;
  let hoveredId: string | null = null;
  let selectedId: string | null = initialOpts.selectedNodeId || null;
  let dragging = false;
  let movedDist = 0;
  let lastPtrX = 0;
  let lastPtrY = 0;
  let animTime = 0;
  let lastTs = performance.now();
  let rafId = 0;
  let destroyed = false;

  // Multi-touch pinch state
  const activeTouches = new Map<number, { x: number; y: number }>();
  let prevPinchDist: number | null = null;

  // Offscreen bespoke parchment/starfield textures
  const grainTile = buildGrainTileCanvas(opts.chart.seed || 777);
  const bgStars: { x: number; y: number; r: number; a: number; tw: number; col: string }[] = [];
  const starRng = mulberry32((opts.chart.seed || 777) ^ 0x517cc1b7);
  for (let i = 0; i < 160; i++) {
    const rad = 60 + starRng() * 640;
    const ang = starRng() * Math.PI * 2;
    bgStars.push({
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad,
      r: 0.6 + starRng() * 1.4,
      a: 0.16 + starRng() * 0.45,
      tw: starRng() * Math.PI * 2,
      col: starRng() > 0.72 ? '#fde68a' : starRng() > 0.4 ? '#bfdbfe' : '#e2e8f0'
    });
  }

  function resizeCanvas() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 600));
    const h = Math.max(220, Math.round(rect.height || (opts.height || 340)));
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
      canvas.width = w * dpr;
      canvas.height = h * dpr;
    }
    return { w, h, dpr };
  }

  function screenToWorld(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left - rect.width / 2;
    const sy = clientY - rect.top - rect.height / 2;
    return {
      wx: (sx - panX) / zoom,
      wy: (sy - panY) / zoom
    };
  }

  function findNodeAt(wx: number, wy: number): AstrolabeChartNode | null {
    const nodes = opts.chart.nodes || [];
    const hitR = Math.max(16, 20 / Math.max(0.45, zoom));
    let best: AstrolabeChartNode | null = null;
    let bestD = hitR;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const d = Math.hypot(wx - n.x, wy - n.y);
      if (d <= bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }

  function renderTooltip(node: AstrolabeChartNode | null, clientX: number, clientY: number) {
    if (!node) {
      tooltip.style.display = 'none';
      return;
    }
    const meta = CHART_REGION_BY_ID[node.region] || CHART_REGIONS[0];
    const contrib = computeSingleNodeContribution(node);
    const rarCol = ['#cbd5e1', '#54d17a', '#7fa8ff', '#ffe066', '#ff9a47'][node.rar] || '#cbd5e1';
    tooltip.innerHTML =
      `<div style="font-weight:700;color:${rarCol};margin-bottom:2px">${escHtml(node.name)}${node.corrupted ? ' <span style="color:#f87171">[C]</span>' : ''}</div>` +
      `<div style="color:${meta.color};font-size:10px;margin-bottom:4px">Act ${escHtml(meta.roman)} · ${escHtml(meta.rain)} (${escHtml(meta.label)}) · <b>T${node.tier}</b>${node.quality > 0 ? ` · +${node.quality}%Q` : ''} · ${node.completed ? '<span style="color:#4ade80">★ Boss Cleared</span>' : '<span style="color:#94a3b8">Charted</span>'}</div>` +
      `<div style="color:#a7f3d0;font-variant-numeric:tabular-nums">+${contrib.quantPct}% Qty · +${contrib.rarityPct}% Rar · +${contrib.goldPct}% Gold · +${contrib.xpPct}% XP</div>` +
      `<div style="color:#93c5fd;font-variant-numeric:tabular-nums">+${contrib.shardPct}% Shards · +${contrib.bossDropPct}% Boss Odds · Foes +${contrib.mobScalePct}%</div>` +
      (node.runs > 1 ? `<div style="color:#fbbf24;font-size:10px;margin-top:2px">Traversed ${node.runs}×</div>` : '');
    tooltip.style.display = 'block';
    const maxW = Math.min(250, Math.max(180, window.innerWidth - 16));
    tooltip.style.maxWidth = `${maxW}px`;
    const tx = Math.min(Math.max(8, window.innerWidth - maxW - 8), Math.max(8, clientX + 14));
    const ty = Math.min(Math.max(8, window.innerHeight - 130), Math.max(8, clientY + 14));
    tooltip.style.left = `${tx}px`;
    tooltip.style.top = `${ty}px`;
  }

  function draw() {
    if (destroyed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    animTime += dt;

    const { w, h, dpr } = resizeCanvas();
    const g = canvas.getContext('2d');
    if (!g) return;
    g.save();
    g.scale(dpr, dpr);

    // 1. Bespoke celestial vellum background gradient
    const bg = g.createRadialGradient(w * 0.5, h * 0.48, 12, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    bg.addColorStop(0, '#18213e');
    bg.addColorStop(0.55, '#0f162c');
    bg.addColorStop(1, '#080c1a');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle tiled vellum grain overlay (zero external images)
    const pat = g.createPattern(grainTile, 'repeat');
    if (pat) {
      g.fillStyle = pat;
      g.fillRect(0, 0, w, h);
    }

    // Rayleigh atmospheric twilight wash over celestial chart
    const chartAtmo = resolveRayleighAtmosphere('astrolabe_sanctum', undefined, undefined, false, true);
    const rGrad = g.createRadialGradient(w * 0.5, h * 0.14, 10, w * 0.5, h * 0.48, Math.max(w, h) * 0.78);
    rGrad.addColorStop(0, chartAtmo.mieCss);
    rGrad.addColorStop(0.55, chartAtmo.horizonCss.replace('0.360', '0.12'));
    rGrad.addColorStop(1, 'rgba(8, 12, 26, 0)');
    g.fillStyle = rGrad;
    g.fillRect(0, 0, w, h);

    // Hydraulic erosion topographic contour parchment + WFC astrolabe lattice inlay
    const chartEroded = getErodedTerrainData(`astrolabe_chart_${opts.chart.seed || 7}`, 96, 900);
    if (chartEroded) {
      g.save();
      g.globalAlpha = 0.42;
      g.drawImage(chartEroded.contourCanvas, 0, 0, w, h);
      g.restore();
    }
    drawWfcArchitecturalOverlay(
      g,
      `astrolabe_wfc_${opts.chart.seed || 7}`,
      0,
      0,
      w,
      h,
      72,
      'rgba(242,193,78,0.45)',
      'rgba(103,232,249,0.22)',
      'rgba(148,163,184,0.12)'
    );

    // Transform to pan/zoom world space
    g.save();
    g.translate(w / 2 + panX, h / 2 + panY);
    g.scale(zoom, zoom);

    const chart = opts.chart;
    const nodes = chart.nodes || [];
    const nodeMap = new Map<string, AstrolabeChartNode>();
    nodes.forEach((n) => nodeMap.set(n.id, n));

    // 2. Region nebula washes (brighter where more nodes exist or region is focused)
    const regCounts: Record<string, number> = {};
    nodes.forEach((n) => {
      regCounts[n.region] = (regCounts[n.region] || 0) + 1;
    });
    CHART_REGIONS.forEach((meta) => {
      const cnt = regCounts[meta.id] || 0;
      const isFocused = chart.focusedRegion === meta.id;
      const alpha = Math.min(0.24, (cnt > 0 ? 0.04 + cnt * 0.014 : 0.018) + (isFocused ? 0.08 : 0));
      const nx = Math.cos(meta.baseAngle) * 280;
      const ny = Math.sin(meta.baseAngle) * 280;
      const neb = g.createRadialGradient(nx, ny, 20, nx, ny, 255);
      neb.addColorStop(0, `rgba(${meta.nebulaRgb},${alpha})`);
      neb.addColorStop(0.65, `rgba(${meta.nebulaRgb},${alpha * 0.35})`);
      neb.addColorStop(1, `rgba(${meta.nebulaRgb},0)`);
      g.fillStyle = neb;
      g.beginPath();
      g.arc(nx, ny, 255, 0, Math.PI * 2);
      g.fill();
    });

    // 3. Background twinkling starfield
    bgStars.forEach((st) => {
      const tw = 0.72 + Math.sin(animTime * 1.4 + st.tw) * 0.28;
      g.globalAlpha = st.a * tw;
      g.fillStyle = st.col;
      g.beginPath();
      g.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      g.fill();
    });
    g.globalAlpha = 1;

    // 4. Engraved Brass Astrolabe Orrery Rings (T1..T10)
    const outerR = 548;
    for (let t = 1; t <= 10; t++) {
      const r = 104 + (t - 1) * 44;
      g.beginPath();
      g.arc(0, 0, r, 0, Math.PI * 2);
      g.strokeStyle = t === 10 ? 'rgba(245,198,96,0.34)' : t === 5 ? 'rgba(186,214,255,0.22)' : 'rgba(212,175,105,0.12)';
      g.lineWidth = t === 10 || t === 5 ? 1.4 : 0.85;
      if (t % 2 === 0 && t < 10) g.setLineDash([5, 7]);
      else g.setLineDash([]);
      g.stroke();
    }
    g.setLineDash([]);

    // Outer brass degree bezel + 72 graduation ticks
    g.beginPath();
    g.arc(0, 0, outerR, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(218,180,104,0.42)';
    g.lineWidth = 2.2;
    g.stroke();
    g.beginPath();
    g.arc(0, 0, outerR + 12, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(218,180,104,0.22)';
    g.lineWidth = 1.1;
    g.stroke();
    for (let i = 0; i < 72; i++) {
      const a = (i * Math.PI * 2) / 72;
      const major = i % 6 === 0;
      const r0 = major ? outerR - 9 : outerR - 4;
      const r1 = outerR + (major ? 10 : 5);
      g.beginPath();
      g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      g.strokeStyle = major ? 'rgba(240,204,126,0.52)' : 'rgba(212,175,105,0.22)';
      g.lineWidth = major ? 1.5 : 0.9;
      g.stroke();
    }

    // Subtle slowly rotating armillary arc
    g.save();
    g.rotate(animTime * 0.035);
    g.strokeStyle = 'rgba(242,202,115,0.12)';
    g.lineWidth = 1.3;
    g.setLineDash([18, 22]);
    g.beginPath();
    g.ellipse(0, 0, 320, 145, 0.35, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    g.restore();

    // 7 Rain Constellation Spokes & Engraved Sector Labels
    const sectorStep = (Math.PI * 2) / 7;
    CHART_REGIONS.forEach((meta) => {
      const divAngle = meta.baseAngle - sectorStep / 2;
      g.beginPath();
      g.moveTo(Math.cos(divAngle) * 62, Math.sin(divAngle) * 62);
      g.lineTo(Math.cos(divAngle) * outerR, Math.sin(divAngle) * outerR);
      g.strokeStyle = 'rgba(212,175,105,0.13)';
      g.lineWidth = 1;
      g.stroke();

      const lx = Math.cos(meta.baseAngle) * (outerR + 34);
      const ly = Math.sin(meta.baseAngle) * (outerR + 34);
      const cnt = regCounts[meta.id] || 0;
      const focused = chart.focusedRegion === meta.id;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = `700 ${focused ? 13 : 11.5}px Georgia, "Times New Roman", serif`;
      g.fillStyle = focused ? '#fde68a' : meta.color;
      g.fillText(`${meta.roman} · ${meta.rain.toUpperCase()}${cnt > 0 ? ` (${cnt})` : ''}`, lx, ly);
      g.font = '500 9.5px system-ui, sans-serif';
      g.fillStyle = 'rgba(203,213,225,0.58)';
      g.fillText(meta.label, lx, ly + 14);
    });

    // Tier labels on the north spoke
    g.textAlign = 'left';
    g.font = '600 9px system-ui, sans-serif';
    for (let t = 1; t <= 10; t++) {
      if (t === 1 || t === 5 || t === 8 || t === 10) {
        const r = 104 + (t - 1) * 44;
        g.fillStyle = t === 10 ? 'rgba(251,191,36,0.75)' : 'rgba(203,213,225,0.45)';
        g.fillText(`T${t}`, 8, -r + 11);
      }
    }

    // 5. Edges: harmonic bridges, constellation threads, sequential trail
    (chart.edges || []).forEach((edge) => {
      const a = nodeMap.get(edge.from);
      const b = nodeMap.get(edge.to);
      if (!a || !b) return;
      g.beginPath();
      g.moveTo(a.x, a.y);
      if (edge.kind === 'constellation') {
        const meta = edge.region ? CHART_REGION_BY_ID[edge.region] : null;
        g.lineTo(b.x, b.y);
        g.strokeStyle = meta ? `rgba(${meta.nebulaRgb},0.56)` : 'rgba(240,206,120,0.48)';
        g.lineWidth = chart.focusedRegion && chart.focusedRegion === edge.region ? 2.4 : 1.5;
        g.setLineDash([]);
      } else if (edge.kind === 'bridge') {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        g.quadraticCurveTo(mx * 0.92, my * 0.92, b.x, b.y);
        g.strokeStyle = 'rgba(244,214,142,0.22)';
        g.lineWidth = 1.05;
        g.setLineDash([4, 5]);
      } else {
        g.lineTo(b.x, b.y);
        g.strokeStyle = 'rgba(254,240,138,0.22)';
        g.lineWidth = 1.1;
        g.setLineDash([6, 8]);
      }
      g.stroke();
    });
    g.setLineDash([]);

    // 6. Central Brass Compass Rose ("THE CISTERN ORIGIN")
    g.save();
    g.beginPath();
    g.arc(0, 0, 48, 0, Math.PI * 2);
    const originGlow = g.createRadialGradient(0, 0, 4, 0, 0, 48);
    originGlow.addColorStop(0, 'rgba(251,191,36,0.38)');
    originGlow.addColorStop(0.55, 'rgba(130,104,52,0.18)');
    originGlow.addColorStop(1, 'rgba(15,23,42,0)');
    g.fillStyle = originGlow;
    g.fill();
    g.beginPath();
    g.arc(0, 0, 34, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(240,204,126,0.65)';
    g.lineWidth = 1.6;
    g.stroke();
    // 8-point compass star
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + animTime * 0.02;
      const tip = i % 2 === 0 ? 30 : 18;
      g.beginPath();
      g.moveTo(Math.cos(a) * tip, Math.sin(a) * tip);
      g.lineTo(Math.cos(a + 0.25) * 6, Math.sin(a + 0.25) * 6);
      g.lineTo(Math.cos(a - 0.25) * 6, Math.sin(a - 0.25) * 6);
      g.closePath();
      g.fillStyle = i % 2 === 0 ? 'rgba(251,218,128,0.85)' : 'rgba(180,152,96,0.5)';
      g.fill();
    }
    g.fillStyle = '#0f172a';
    g.beginPath();
    g.arc(0, 0, 6, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#fde68a';
    g.lineWidth = 1.4;
    g.stroke();
    g.font = '700 8px Georgia, serif';
    g.textAlign = 'center';
    g.fillStyle = 'rgba(253,230,138,0.82)';
    g.fillText('ORIGIN', 0, 48);
    g.restore();

    // 7. Render every procedural Astrolabe node glyph
    nodes.forEach((n) => {
      const meta = CHART_REGION_BY_ID[n.region] || CHART_REGIONS[0];
      const isHovered = hoveredId === n.id;
      const isSelected = selectedId === n.id;
      const isLatest = chart.lastUsedId === n.id;
      const isDimmed = chart.focusedRegion !== null && chart.focusedRegion !== n.region && !isSelected && !isHovered;
      const rarCol = ['#e2e8f0', '#54d17a', '#7fa8ff', '#ffe066', '#ff9a47'][n.rar] || '#e2e8f0';
      const baseR = n.rar === 4 ? 12.5 : n.rar === 3 ? 9.5 : n.rar === 2 ? 8 : 6.8;
      const r = baseR + (isHovered ? 2.4 : isSelected ? 1.8 : 0);

      g.save();
      g.globalAlpha = isDimmed ? 0.32 : 1;

      // Aura glow for cleared, rare, unique, or latest nodes
      if (n.completed || n.rar >= 3 || isSelected || isLatest) {
        const pulse = isLatest || isSelected ? 1 + Math.sin(animTime * 4) * 0.14 : 1;
        const glowR = r * (n.rar === 4 ? 2.5 : 2.1) * pulse;
        const gl = g.createRadialGradient(n.x, n.y, 1, n.x, n.y, glowR);
        gl.addColorStop(0, n.rar === 4 ? 'rgba(255,154,71,0.55)' : n.completed ? `rgba(${meta.nebulaRgb},0.46)` : 'rgba(253,224,71,0.32)');
        gl.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gl;
        g.beginPath();
        g.arc(n.x, n.y, glowR, 0, Math.PI * 2);
        g.fill();
      }

      // Unique armillary sunburst ring
      if (n.rar === 4) {
        g.save();
        g.translate(n.x, n.y);
        g.rotate(animTime * 0.45 + n.seed % 6);
        g.strokeStyle = 'rgba(255,180,90,0.85)';
        g.lineWidth = 1.2;
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          g.beginPath();
          g.moveTo(Math.cos(a) * (r + 1.5), Math.sin(a) * (r + 1.5));
          g.lineTo(Math.cos(a) * (r + 6.5), Math.sin(a) * (r + 6.5));
          g.stroke();
        }
        g.restore();
      }

      // Cleared golden halo bezel
      if (n.completed) {
        g.beginPath();
        g.arc(n.x, n.y, r + 4.2, 0, Math.PI * 2);
        g.strokeStyle = n.corrupted ? '#f87171' : '#fde047';
        g.lineWidth = 1.3;
        g.stroke();
      }

      // Distinct shape per rarity
      g.fillStyle = '#0d1324';
      g.strokeStyle = rarCol;
      g.lineWidth = isSelected ? 2.6 : 1.8;
      if (n.rar === 4) {
        drawPolygon(g, n.x, n.y, r, 8, Math.PI / 8);
      } else if (n.rar === 3) {
        drawPolygon(g, n.x, n.y, r, 6, Math.PI / 6);
      } else if (n.rar === 2) {
        drawPolygon(g, n.x, n.y, r, 4, 0);
      } else {
        g.beginPath();
        g.arc(n.x, n.y, r, 0, Math.PI * 2);
      }
      g.fill();
      g.stroke();

      // Inner jewel core tinted by Rain region
      g.fillStyle = n.completed ? meta.color : `rgba(${meta.nebulaRgb},0.78)`;
      g.beginPath();
      g.arc(n.x, n.y, Math.max(2.6, r * 0.44), 0, Math.PI * 2);
      g.fill();

      // Selected / Latest brass reticle
      if (isSelected || isHovered) {
        g.strokeStyle = isSelected ? '#fef08a' : 'rgba(255,255,255,0.72)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(n.x, n.y, r + 8.5, 0, Math.PI * 2);
        g.setLineDash([4, 4]);
        g.stroke();
        g.setLineDash([]);
      }

      // Compact tier badge underneath when zoomed nicely or notable node
      if (zoom >= 0.65 || n.rar === 4 || isSelected || isHovered) {
        g.font = '700 8.5px system-ui, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.fillStyle = isSelected ? '#fef08a' : '#cbd5e1';
        g.fillText(`T${n.tier}`, n.x, n.y + r + 5.5);
      }

      g.restore();
    });

    g.restore();

    // 8. Corner Brass Frame & Vignette
    g.strokeStyle = 'rgba(218,180,104,0.36)';
    g.lineWidth = 1.5;
    g.strokeRect(4, 4, w - 8, h - 8);
    // Corner rivets
    [
      [10, 10],
      [w - 10, 10],
      [10, h - 10],
      [w - 10, h - 10]
    ].forEach(([cx, cy]) => {
      g.fillStyle = 'rgba(240,204,126,0.55)';
      g.beginPath();
      g.arc(cx, cy, 2.2, 0, Math.PI * 2);
      g.fill();
    });

    // Empty-chart watermark invitation
    if (!nodes.length) {
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.font = '600 13px Georgia, serif';
      g.fillStyle = 'rgba(253,230,138,0.72)';
      g.fillText('Your Celestial Star-Chart Awaits', w / 2, h / 2 - 12);
      g.font = '400 11px system-ui, sans-serif';
      g.fillStyle = 'rgba(203,213,225,0.68)';
      g.fillText('Use or open any Astrolabe to chart its star and begin stacking buffs.', w / 2, h / 2 + 10);
    }

    // Subtle host sync watermark inside top-left frame
    if (opts.hostLabel) {
      g.font = '700 10px system-ui, sans-serif';
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillStyle = 'rgba(125,211,252,0.88)';
      g.fillText(`✦ ${opts.hostLabel}`, 16, 12);
    }

    g.restore();
    rafId = requestAnimationFrame(draw);
  }

  // Mouse & Pointer handlers
  const onPointerDown = (ev: PointerEvent) => {
    activeTouches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (activeTouches.size === 1) {
      dragging = true;
      movedDist = 0;
      lastPtrX = ev.clientX;
      lastPtrY = ev.clientY;
      canvas.style.cursor = 'grabbing';
    } else if (activeTouches.size === 2) {
      const pts = Array.from(activeTouches.values());
      prevPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    }
    try {
      canvas.setPointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
  };
  const onPointerMove = (ev: PointerEvent) => {
    if (activeTouches.has(ev.pointerId)) {
      activeTouches.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    }
    if (activeTouches.size === 2) {
      const pts = Array.from(activeTouches.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (prevPinchDist && prevPinchDist > 10) {
        zoom = Math.max(0.32, Math.min(2.4, zoom * (dist / prevPinchDist)));
      }
      prevPinchDist = dist;
      return;
    }
    if (dragging) {
      const dx = ev.clientX - lastPtrX;
      const dy = ev.clientY - lastPtrY;
      panX = Math.max(-720, Math.min(720, panX + dx));
      panY = Math.max(-720, Math.min(720, panY + dy));
      movedDist += Math.hypot(dx, dy);
      lastPtrX = ev.clientX;
      lastPtrY = ev.clientY;
      tooltip.style.display = 'none';
      return;
    }
    if (ev.pointerType !== 'touch') {
      const { wx, wy } = screenToWorld(ev.clientX, ev.clientY);
      const hit = findNodeAt(wx, wy);
      hoveredId = hit ? hit.id : null;
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      renderTooltip(hit, ev.clientX, ev.clientY);
    }
  };
  const onPointerUp = (ev: PointerEvent) => {
    activeTouches.delete(ev.pointerId);
    if (activeTouches.size < 2) prevPinchDist = null;
    if (dragging && activeTouches.size === 0) {
      dragging = false;
      canvas.style.cursor = hoveredId ? 'pointer' : 'grab';
      if (movedDist < 7) {
        const { wx, wy } = screenToWorld(ev.clientX, ev.clientY);
        const hit = findNodeAt(wx, wy);
        selectedId = hit ? hit.id : null;
        opts.onSelectNode?.(hit);
      }
    }
  };
  const onPointerLeave = () => {
    hoveredId = null;
    tooltip.style.display = 'none';
  };
  const onWheel = (ev: WheelEvent) => {
    ev.preventDefault();
    const factor = ev.deltaY < 0 ? 1.12 : 0.89;
    zoom = Math.max(0.32, Math.min(2.4, zoom * factor));
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('wheel', onWheel, { passive: false });

  rafId = requestAnimationFrame(draw);

  return {
    update(next) {
      if (next.chart) opts.chart = next.chart;
      if (next.hostLabel !== undefined) opts.hostLabel = next.hostLabel;
      if (next.selectedNodeId !== undefined) selectedId = next.selectedNodeId;
      if (next.onSelectNode) opts.onSelectNode = next.onSelectNode;
    },
    center() {
      panX = 0;
      panY = 0;
      zoom = 0.72;
    },
    zoomBy(factor: number) {
      zoom = Math.max(0.32, Math.min(2.4, zoom * factor));
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('wheel', onWheel);
      if (tooltip.parentNode) tooltip.parentNode.removeChild(tooltip);
    }
  };
}
