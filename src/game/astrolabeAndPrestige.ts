/* eslint-disable @typescript-eslint/no-explicit-any */
import type { RegionId } from './campaignRegions';
import { getPixelFlaskSVG, getPixelAstrolabeSVG } from './pixelItemIcons';

/* ============================================================================
   1. PINNACLE MULTI-TIER SCALING (TIER 1 -> TIER 10+)
   Tier 1 is approachable; every kill unlocks Tier + 1. Higher tiers increase
   HP, damage, DR, unique drop odds, unique stat roll quality, and prismatic odds.
   ============================================================================ */

export interface PinnacleTierStats {
  tier: number;
  hpMult: number;
  dmgMult: number;
  innateDR: number;
  maxSingleHitPct: number;
  dpsSoftCapPct: number;
  uniqueChance: number; // scales from ~1.5% at T1 up to 5% at T10+
  uniqueRollMult: number; // scales from 0.68x at T1 up to 1.35x at T10+
  prismaticChance: number;
  setDrops: number;
  setDropChance: number;
  shardDrops: number;
  keyRefundChance: number;
  label: string;
}

export function pinnacleTierScaling(tierRaw: number): PinnacleTierStats {
  const tier = Math.max(1, Math.min(25, Math.floor(tierRaw || 1)));
  const t0 = tier - 1;
  // T1: ~0.28x of old insane base (so ~13k-17k base * scale), ramps smoothly through T10 (~2.2x) and beyond
  const hpMult = Number((0.28 * Math.pow(1.26, t0)).toFixed(3));
  const dmgMult = Number((0.72 * Math.pow(1.11, t0)).toFixed(3));
  const innateDR = Math.min(0.38, Number((0.12 + t0 * 0.022).toFixed(3)));
  const maxSingleHitPct = Math.max(0.09, Number((0.18 - t0 * 0.008).toFixed(4)));
  const dpsSoftCapPct = Math.max(0.12, Number((0.24 - t0 * 0.01).toFixed(4)));
  // Unique chance: starts low at T1 (1.4%), reaches 5.0% at T10 (strictly <= 5% base, slightly higher past T10)
  const uniqueChance = Math.min(0.065, Number((0.014 + Math.min(9, t0) * 0.004 + Math.max(0, t0 - 9) * 0.001).toFixed(4)));
  // Unique stat roll multiplier: lower stats at T1 (0.68x), standard 1.0x at T5, huge 1.35x at T10+
  const uniqueRollMult = Number(Math.min(1.65, 0.68 + t0 * 0.075).toFixed(3));
  const prismaticChance = Math.min(0.45, Number((0.06 + t0 * 0.022).toFixed(3)));
  // Set pieces are ~6x rarer: 16% at T1, climbing slowly to 46% at T10 (max 1 piece per kill; no longer guaranteed 1-3 drops)
  const setDropChance = Math.min(0.55, Number((0.16 + Math.min(9, t0) * 0.033 + Math.max(0, t0 - 9) * 0.008).toFixed(3)));
  const setDrops = 1;
  const shardDrops = tier >= 7 ? 3 : tier >= 3 ? 2 : 1;
  const keyRefundChance = Math.min(0.2, t0 * 0.015);
  return {
    tier,
    hpMult,
    dmgMult,
    innateDR,
    maxSingleHitPct,
    dpsSoftCapPct,
    uniqueChance,
    uniqueRollMult,
    prismaticChance,
    setDrops,
    setDropChance,
    shardDrops,
    keyRefundChance,
    label: tier === 1 ? 'Tier 1 · Awakening' : tier < 5 ? `Tier ${tier} · Ascending` : tier < 10 ? `Tier ${tier} · Sovereign` : `Tier ${tier} · Apex`
  };
}

/* ============================================================================
   2. PRESTIGE SYSTEM & FLAT-STAT PRESTIGE WEB (Lv 100 (N) IN BLUE)
   Slowly levels past 100; grants 1 Prestige Point per level into a dedicated
   flat-stat web so players keep scaling with high-level Astrolabe maps.
   ============================================================================ */

export interface PrestigeNode {
  id: string;
  name: string;
  x: number;
  y: number;
  color: string;
  maxRank: number;
  statKey: string;
  perRank: number;
  statLabel: string;
  desc: string;
  isCore?: boolean;
  isOuter?: boolean;
}

export interface PrestigeWebData {
  nodes: PrestigeNode[];
  byId: Record<string, PrestigeNode>;
  edges: [string, string][];
  adj: Record<string, string[]>;
}

export function prestigeXpNeed(prestigeLvl: number): number {
  const p = Math.max(0, Math.floor(prestigeLvl || 0));
  // Smooth, steady scaling so players feel steady purple-level progression past 100
  return Math.round(38000 * Math.pow(1.04, Math.min(90, p)) + p * 5500);
}

export function formatHeroLevel(lvl: number, prestige = 0): string {
  const safeLvl = Math.max(1, Math.floor(lvl || 1));
  const safeP = Math.max(0, Math.floor(prestige || 0));
  if (safeLvl >= 100 && safeP > 0) return `100(${safeP})`;
  return String(safeLvl);
}

export function formatHeroLevelHTML(lvl: number | { lvl?: number; prestige?: number }, prestige = 0): string {
  const safeLvl =
    typeof lvl === 'object' && lvl !== null
      ? Math.max(1, Math.floor(lvl.lvl || 1))
      : Math.max(1, Math.floor(lvl || 1));
  const safeP =
    typeof lvl === 'object' && lvl !== null
      ? Math.max(0, Math.floor(lvl.prestige || 0))
      : Math.max(0, Math.floor(prestige || 0));
  if (safeLvl >= 100 && safeP > 0) {
    return `100<span class="prestige-num">(${safeP})</span>`;
  }
  return String(safeLvl);
}

export function formatIlvl(ilvl: number): string {
  const n = Math.max(1, Math.floor(ilvl || 1));
  if (n > 100) return `100(${n - 100})`;
  return String(n);
}

export function formatIlvlHTML(ilvl: number): string {
  const n = Math.max(1, Math.floor(ilvl || 1));
  if (n > 100) return `100<span class="prestige-num">(${n - 100})</span>`;
  return String(n);
}

/**
 * Prestige Item Level milestone tier: 1 step every 50 prestige iLvls (M1 at 100(50), M2 at 100(100), M3 at 100(150)...).
 */
export function prestigeIlvlMilestoneTier(ilvl: number): number {
  const p = Math.max(0, Math.floor((ilvl || 1) - 100));
  return Math.floor(p / 50);
}

/**
 * Gentle Prestige Item Level scaling multiplier for iLvl > 100:
 * - Tiny per-level polish (+0.15% per prestige iLvl, so 100(50) -> 100(80) is only ~+3.7% relative — never bricks gear!).
 * - Meaningful Milestone Tier boost (+14% per 50 prestige iLvls) so big upgrades happen every 50 prestige levels.
 */
export function prestigeIlvlBonusMult(ilvl: number): number {
  const p = Math.max(0, Math.floor((ilvl || 1) - 100));
  if (p <= 0) return 1;
  const milestones = Math.floor(p / 50);
  return 1 + p * 0.0015 + milestones * 0.14;
}

function buildPrestigeWeb(): PrestigeWebData {
  const nodes: PrestigeNode[] = [];
  const byId: Record<string, PrestigeNode> = {};
  const edges: [string, string][] = [];
  const adj: Record<string, string[]> = {};

  const add = (n: PrestigeNode) => {
    n.x = Math.round(n.x);
    n.y = Math.round(n.y);
    nodes.push(n);
    byId[n.id] = n;
    adj[n.id] = [];
  };
  const link = (a: string, b: string) => {
    if (!byId[a] || !byId[b] || a === b) return;
    if (adj[a].includes(b)) return;
    edges.push([a, b]);
    adj[a].push(b);
    adj[b].push(a);
  };
  const polar = (deg: number, r: number) => {
    const rad = (deg * Math.PI) / 180;
    return { x: Math.cos(rad) * r, y: Math.sin(rad) * r };
  };

  add({
    id: 'p_core',
    name: 'Ascended Core',
    x: 0,
    y: 0,
    color: '#60a5fa',
    maxRank: 1,
    statKey: 'allStat',
    perRank: 10,
    statLabel: 'All Attributes',
    desc: 'Origin of Prestige. Unlocks all 6 flat-stat rays.',
    isCore: true
  });

  const rays: {
    key: string;
    deg: number;
    color: string;
    tiers: {
      id: string;
      name: string;
      r: number;
      maxRank: number;
      statKey: string;
      perRank: number;
      statLabel: string;
      isOuter?: boolean;
    }[];
  }[] = [
    {
      key: 'might',
      deg: 180,
      color: '#ff6b6b',
      tiers: [
        { id: 'p_flat_phys_1', name: 'Tempered Edge', r: 105, maxRank: 10, statKey: 'flatPhys', perRank: 8, statLabel: 'Flat Physical Damage' },
        { id: 'p_flat_str_1', name: 'Titan Sinew', r: 210, maxRank: 15, statKey: 'str', perRank: 6, statLabel: 'Flat Strength' },
        { id: 'p_flat_phys_2', name: 'Sovereign Cleaver', r: 325, maxRank: 25, statKey: 'flatPhys', perRank: 16, statLabel: 'Flat Physical Damage' },
        { id: 'p_flat_phys_inf', name: 'Endless Might', r: 445, maxRank: 999, statKey: 'flatPhys', perRank: 24, statLabel: 'Flat Physical Damage', isOuter: true }
      ]
    },
    {
      key: 'vitality',
      deg: 120,
      color: '#54d17a',
      tiers: [
        { id: 'p_flat_life_1', name: 'Deep Pulse', r: 105, maxRank: 10, statKey: 'maxLife', perRank: 28, statLabel: 'Flat Max Life' },
        { id: 'p_flat_regen_1', name: 'Undying Vein', r: 210, maxRank: 15, statKey: 'regen', perRank: 3, statLabel: 'Flat Life Regen/s' },
        { id: 'p_flat_life_2', name: 'Colossus Heartblood', r: 325, maxRank: 25, statKey: 'maxLife', perRank: 55, statLabel: 'Flat Max Life' },
        { id: 'p_flat_life_inf', name: 'Endless Vitality', r: 445, maxRank: 999, statKey: 'maxLife', perRank: 80, statLabel: 'Flat Max Life', isOuter: true }
      ]
    },
    {
      key: 'bastion',
      deg: 60,
      color: '#cfd6eb',
      tiers: [
        { id: 'p_flat_armor_1', name: 'Riveted Shell', r: 105, maxRank: 10, statKey: 'armor', perRank: 14, statLabel: 'Flat Armor' },
        { id: 'p_flat_onkill_1', name: 'Siphon Plate', r: 210, maxRank: 15, statKey: 'onKill', perRank: 6, statLabel: 'Flat Life on Kill' },
        { id: 'p_flat_armor_2', name: 'Citadel Plating', r: 325, maxRank: 25, statKey: 'armor', perRank: 28, statLabel: 'Flat Armor' },
        { id: 'p_flat_armor_inf', name: 'Endless Bastion', r: 445, maxRank: 999, statKey: 'armor', perRank: 42, statLabel: 'Flat Armor', isOuter: true }
      ]
    },
    {
      key: 'precision',
      deg: 0,
      color: '#ffe066',
      tiers: [
        { id: 'p_flat_dex_1', name: 'Hawk Reflex', r: 105, maxRank: 10, statKey: 'dex', perRank: 6, statLabel: 'Flat Dexterity' },
        { id: 'p_flat_crit_1', name: 'True Sight', r: 210, maxRank: 10, statKey: 'flatBaseCrit', perRank: 0.25, statLabel: '% Flat Base Crit' },
        { id: 'p_flat_cdmg_1', name: 'Lethal Focus', r: 325, maxRank: 25, statKey: 'critDmg', perRank: 8, statLabel: '% Crit Damage' },
        { id: 'p_flat_dex_inf', name: 'Endless Precision', r: 445, maxRank: 999, statKey: 'dex', perRank: 12, statLabel: 'Flat Dexterity', isOuter: true }
      ]
    },
    {
      key: 'arcana',
      deg: 300,
      color: '#7fe0ff',
      tiers: [
        { id: 'p_flat_elem_1', name: 'Prism Spark', r: 105, maxRank: 10, statKey: 'flatElem', perRank: 8, statLabel: 'Flat Elemental Damage' },
        { id: 'p_flat_int_1', name: 'Starlit Mind', r: 210, maxRank: 15, statKey: 'int', perRank: 6, statLabel: 'Flat Intelligence' },
        { id: 'p_flat_elem_2', name: 'Cistern Conduit', r: 325, maxRank: 25, statKey: 'flatElem', perRank: 16, statLabel: 'Flat Elemental Damage' },
        { id: 'p_flat_elem_inf', name: 'Endless Arcana', r: 445, maxRank: 999, statKey: 'flatElem', perRank: 24, statLabel: 'Flat Elemental Damage', isOuter: true }
      ]
    },
    {
      key: 'paragon',
      deg: 240,
      color: '#c084fc',
      tiers: [
        { id: 'p_flat_all_1', name: 'Triune Discipline', r: 105, maxRank: 10, statKey: 'allStat', perRank: 4, statLabel: 'Flat All Attributes' },
        { id: 'p_flat_res_1', name: 'Weatherproof Skin', r: 210, maxRank: 10, statKey: 'resAll', perRank: 2, statLabel: '% All Elemental Res' },
        { id: 'p_flat_chaos_1', name: 'Hush Tempered', r: 325, maxRank: 12, statKey: 'resChaos', perRank: 1.5, statLabel: '% Chaos Resistance' },
        { id: 'p_flat_all_inf', name: 'Endless Paragon', r: 445, maxRank: 999, statKey: 'allStat', perRank: 8, statLabel: 'Flat All Attributes', isOuter: true }
      ]
    }
  ];

  rays.forEach((ray) => {
    let prev = 'p_core';
    ray.tiers.forEach((t) => {
      const pt = polar(ray.deg, t.r);
      add({
        id: t.id,
        name: t.name,
        x: pt.x,
        y: pt.y,
        color: ray.color,
        maxRank: t.maxRank,
        statKey: t.statKey,
        perRank: t.perRank,
        statLabel: t.statLabel,
        desc: `+${t.perRank} ${t.statLabel} per rank${t.maxRank >= 999 ? ' (Infinite Scaling)' : ` (Max ${t.maxRank})`}`,
        isOuter: t.isOuter
      });
      link(prev, t.id);
      prev = t.id;
    });
  });

  // Ring bridges between adjacent rays at ring 1 and ring 2
  const ringBridgeDefs: { id: string; a: string; b: string; deg: number; r: number; name: string; statKey: string; perRank: number; statLabel: string; color: string; maxRank: number }[] = [
    { id: 'p_br_1', a: 'p_flat_phys_1', b: 'p_flat_life_1', deg: 150, r: 160, name: 'Iron Blood', statKey: 'maxLife', perRank: 22, statLabel: 'Flat Max Life', color: '#ff9a47', maxRank: 15 },
    { id: 'p_br_2', a: 'p_flat_life_1', b: 'p_flat_armor_1', deg: 90, r: 160, name: 'Stone Guard', statKey: 'armor', perRank: 16, statLabel: 'Flat Armor', color: '#86efac', maxRank: 15 },
    { id: 'p_br_3', a: 'p_flat_armor_1', b: 'p_flat_dex_1', deg: 30, r: 160, name: 'Swift Bulwark', statKey: 'flatPhys', perRank: 9, statLabel: 'Flat Physical Damage', color: '#fde047', maxRank: 15 },
    { id: 'p_br_4', a: 'p_flat_dex_1', b: 'p_flat_elem_1', deg: 330, r: 160, name: 'Storm Edge', statKey: 'flatElem', perRank: 9, statLabel: 'Flat Elemental Damage', color: '#38bdf8', maxRank: 15 },
    { id: 'p_br_5', a: 'p_flat_elem_1', b: 'p_flat_all_1', deg: 270, r: 160, name: 'Astral Core', statKey: 'allStat', perRank: 5, statLabel: 'Flat All Attributes', color: '#a78bfa', maxRank: 15 },
    { id: 'p_br_6', a: 'p_flat_all_1', b: 'p_flat_phys_1', deg: 210, r: 160, name: 'Warlord Vow', statKey: 'flatPhys', perRank: 10, statLabel: 'Flat Physical Damage', color: '#f472b6', maxRank: 15 }
  ];
  ringBridgeDefs.forEach((b) => {
    const pt = polar(b.deg, b.r);
    add({
      id: b.id,
      name: b.name,
      x: pt.x,
      y: pt.y,
      color: b.color,
      maxRank: b.maxRank,
      statKey: b.statKey,
      perRank: b.perRank,
      statLabel: b.statLabel,
      desc: `+${b.perRank} ${b.statLabel} per rank (Max ${b.maxRank})`
    });
    link(b.a, b.id);
    link(b.b, b.id);
  });

  return { nodes, byId, edges, adj };
}

export const PRESTIGE_WEB: PrestigeWebData = buildPrestigeWeb();

export function spentPrestigePts(web: Record<string, number> | undefined): number {
  if (!web) return 0;
  return Object.keys(web).reduce((sum, k) => (k === 'p_core' ? sum : sum + (web[k] || 0)), 0);
}

export function canAllocatePrestigeNode(web: Record<string, number>, nodeId: string): boolean {
  const n = PRESTIGE_WEB.byId[nodeId];
  if (!n || n.isCore) return false;
  const cur = web[nodeId] || 0;
  if (cur >= n.maxRank) return false;
  if (cur > 0) return true;
  const nbs = PRESTIGE_WEB.adj[nodeId] || [];
  return nbs.some((nb) => nb === 'p_core' || (web[nb] || 0) > 0);
}

export function canRefundPrestigeNode(web: Record<string, number>, nodeId: string): boolean {
  if (nodeId === 'p_core' || !(web[nodeId] > 0)) return false;
  if ((web[nodeId] || 0) > 1) return true;
  const next = { ...web, [nodeId]: 0 };
  const owned = Object.keys(next).filter((k) => k !== 'p_core' && next[k] > 0 && PRESTIGE_WEB.byId[k]);
  if (!owned.length) return true;
  const seen = new Set<string>(['p_core']);
  const q = ['p_core'];
  while (q.length) {
    const cur = q.shift()!;
    (PRESTIGE_WEB.adj[cur] || []).forEach((nb) => {
      if (!seen.has(nb) && next[nb] > 0) {
        seen.add(nb);
        q.push(nb);
      }
    });
  }
  return owned.every((k) => seen.has(k));
}

export function aggregatePrestigeStats(web: Record<string, number> | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!web) return out;
  Object.keys(web).forEach((id) => {
    const rk = web[id] || 0;
    if (rk <= 0) return;
    const n = PRESTIGE_WEB.byId[id];
    if (!n) return;
    out[n.statKey] = (out[n.statKey] || 0) + n.perRank * rk;
  });
  return out;
}

/* ============================================================================
   3. ASTROLABE MAPS (POST-CAMPAIGN DROPS, 28 AFFIXES, 5 UNIQUE MAPS,
      RISING FLOOD MECHANIC, LEVEL 80 / 100(N) SCALING, MAP REWARD STATS)
   ============================================================================ */

export interface AstrolabeAffixDef {
  id: string;
  kind: 'pre' | 'suf';
  name: string;
  color: string;
  desc: string;
  // Difficulty effects
  enemyHpPct?: number;
  enemyDmgPct?: number;
  enemySpdPct?: number;
  packSizePct?: number;
  rareChancePct?: number;
  ignoreElemRes?: number; // Enemies ignore X% of player's elemental resistance
  ignoreChaosRes?: number;
  extraProj?: number;
  enemyCritBonus?: number;
  healPenaltyPct?: number;
  trapMult?: number;
  extraEnemyMods?: number;
  twinBoss?: boolean;
  volatileCorpses?: boolean;
  enemyLeech?: boolean;
  playerCdrPenalty?: number;
  // Reward stats (automatically stack as affixes are added!)
  xpPct: number;
  goldPct: number;
  rarityPct: number;
  quantPct: number;
}

export const ASTROLABE_AFFIXES: AstrolabeAffixDef[] = [
  // 14 Prefixes (balanced around classic maps so T1 is modest and T10 is rich without crazy spam)
  { id: 'ast_swarming', kind: 'pre', name: 'Swarming', color: '#ff9a47', desc: '+35% larger enemy packs', packSizePct: 35, xpPct: 14, goldPct: 12, rarityPct: 10, quantPct: 14 },
  { id: 'ast_titanic', kind: 'pre', name: 'Titanic', color: '#ff5d6c', desc: 'Enemies have +45% Max Life', enemyHpPct: 45, xpPct: 12, goldPct: 11, rarityPct: 14, quantPct: 10 },
  { id: 'ast_savage', kind: 'pre', name: 'Savage', color: '#ff5d6c', desc: 'Enemies deal +26% increased Damage', enemyDmgPct: 26, xpPct: 12, goldPct: 14, rarityPct: 16, quantPct: 12 },
  { id: 'ast_frenzied', kind: 'pre', name: 'Frenzied', color: '#ffe066', desc: 'Enemies move & attack +22% faster', enemySpdPct: 22, xpPct: 12, goldPct: 12, rarityPct: 14, quantPct: 12 },
  { id: 'ast_gilded_horde', kind: 'pre', name: 'Sovereign', color: '#ffe066', desc: '+100% more Rare (Yellow) enemies', rareChancePct: 100, enemyHpPct: 16, xpPct: 15, goldPct: 20, rarityPct: 24, quantPct: 14 },
  { id: 'ast_twin_wardens', kind: 'pre', name: 'Twinned', color: '#c084fc', desc: 'Room spawns Twin Bosses!', twinBoss: true, xpPct: 18, goldPct: 22, rarityPct: 28, quantPct: 20 },
  { id: 'ast_searing_pen', kind: 'pre', name: 'Searing', color: '#ff7a3d', desc: 'Enemies ignore 18% of your Elemental Resistance', ignoreElemRes: 18, xpPct: 14, goldPct: 14, rarityPct: 18, quantPct: 14 },
  { id: 'ast_abyssal_pen', kind: 'pre', name: 'Abyssal', color: '#e056fd', desc: 'Enemies ignore 12% Chaos Resistance & +18% Damage', ignoreChaosRes: 12, enemyDmgPct: 18, xpPct: 16, goldPct: 16, rarityPct: 22, quantPct: 16 },
  { id: 'ast_armored_legion', kind: 'pre', name: 'Ironclad', color: '#9aa8cc', desc: 'Enemies have +35% Life & Armored Guard', enemyHpPct: 35, extraEnemyMods: 1, xpPct: 14, goldPct: 14, rarityPct: 18, quantPct: 12 },
  { id: 'ast_barrage', kind: 'pre', name: 'Splitting', color: '#7fe0ff', desc: 'Enemy projectiles fire +2 extra shots', extraProj: 2, xpPct: 12, goldPct: 12, rarityPct: 16, quantPct: 14 },
  { id: 'ast_lethal', kind: 'pre', name: 'Deadly', color: '#ff4d79', desc: 'Enemies have +30% Crit Chance & +18% Damage', enemyCritBonus: 30, enemyDmgPct: 18, xpPct: 14, goldPct: 14, rarityPct: 18, quantPct: 14 },
  { id: 'ast_volatile', kind: 'pre', name: 'Volatile', color: '#ff7a3d', desc: 'Slain enemies erupt in fiery blasts', volatileCorpses: true, xpPct: 12, goldPct: 15, rarityPct: 16, quantPct: 14 },
  { id: 'ast_cursed_conclave', kind: 'pre', name: 'Cursed', color: '#ff4d79', desc: 'Elites & Bosses gain +2 Cursed Modifiers', extraEnemyMods: 2, xpPct: 18, goldPct: 18, rarityPct: 26, quantPct: 18 },
  { id: 'ast_unrelenting', kind: 'pre', name: 'Unrelenting', color: '#f2c14e', desc: '+25% Pack Size, +25% Enemy Life & +15% Speed', packSizePct: 25, enemyHpPct: 25, enemySpdPct: 15, xpPct: 18, goldPct: 16, rarityPct: 18, quantPct: 18 },
  // 14 Suffixes
  { id: 'ast_drought', kind: 'suf', name: 'of Drought', color: '#ff6b81', desc: '-35% Flask Healing & Life Regeneration', healPenaltyPct: 35, xpPct: 15, goldPct: 16, rarityPct: 22, quantPct: 16 },
  { id: 'ast_traps', kind: 'suf', name: 'of Snares', color: '#ffe066', desc: '+100% Environmental Hazards & Traps', trapMult: 1.0, xpPct: 12, goldPct: 20, rarityPct: 18, quantPct: 15 },
  { id: 'ast_leech', kind: 'suf', name: 'of Bloodlust', color: '#ff5d7a', desc: 'Enemies leech Life when hitting you & +15% Damage', enemyLeech: true, enemyDmgPct: 15, xpPct: 12, goldPct: 12, rarityPct: 16, quantPct: 14 },
  { id: 'ast_exposure', kind: 'suf', name: 'of Exposure', color: '#7fe0ff', desc: 'Enemies ignore 24% Elemental Resistance', ignoreElemRes: 24, xpPct: 16, goldPct: 16, rarityPct: 22, quantPct: 16 },
  { id: 'ast_haste_storm', kind: 'suf', name: 'of Gales', color: '#54d17a', desc: 'Enemies move +26% faster & +18% Packs', enemySpdPct: 26, packSizePct: 18, xpPct: 15, goldPct: 14, rarityPct: 16, quantPct: 16 },
  { id: 'ast_sloth', kind: 'suf', name: 'of Temporal Drag', color: '#7fa8ff', desc: 'Your Skill Cooldowns recover 20% slower', playerCdrPenalty: 20, xpPct: 14, goldPct: 15, rarityPct: 20, quantPct: 15 },
  { id: 'ast_rares_2', kind: 'suf', name: 'of the Tyrants', color: '#ffe066', desc: '+140% Rare Enemies & +1 Enemy Modifier', rareChancePct: 140, extraEnemyMods: 1, xpPct: 20, goldPct: 24, rarityPct: 30, quantPct: 18 },
  { id: 'ast_brutal_2', kind: 'suf', name: 'of Slaughter', color: '#ff5d6c', desc: 'Enemies deal +38% Damage & +25% Life', enemyDmgPct: 38, enemyHpPct: 25, xpPct: 18, goldPct: 18, rarityPct: 24, quantPct: 18 },
  { id: 'ast_chaos_2', kind: 'suf', name: 'of Entropy', color: '#e056fd', desc: 'Enemies ignore 16% Chaos Res & +15% Elem Pen', ignoreChaosRes: 16, ignoreElemRes: 15, xpPct: 18, goldPct: 18, rarityPct: 26, quantPct: 20 },
  { id: 'ast_horde_2', kind: 'suf', name: 'of the Endless Swarm', color: '#ff9a47', desc: '+50% Pack Size & Volatile Corpses', packSizePct: 50, volatileCorpses: true, xpPct: 20, goldPct: 18, rarityPct: 20, quantPct: 22 },
  { id: 'ast_glory', kind: 'suf', name: 'of Gilded Fortune', color: '#f2c14e', desc: '+25% Enemy Life · Boosted Gold & Rarity payout', enemyHpPct: 25, xpPct: 12, goldPct: 40, rarityPct: 30, quantPct: 14 },
  { id: 'ast_scholar', kind: 'suf', name: 'of Enlightenment', color: '#60a5fa', desc: '+28% Enemy Speed · Boosted Prestige XP payout', enemySpdPct: 28, xpPct: 42, goldPct: 12, rarityPct: 14, quantPct: 12 },
  { id: 'ast_bounty', kind: 'suf', name: 'of Overflowing Spoils', color: '#54d17a', desc: '+32% Enemy Damage · Boosted Loot Quantity', enemyDmgPct: 32, xpPct: 14, goldPct: 18, rarityPct: 20, quantPct: 32 },
  { id: 'ast_cataclysm', kind: 'suf', name: 'of the Cistern Break', color: '#e056fd', desc: '+35% Life, +25% Dmg, +100% Traps, +1 Mod', enemyHpPct: 35, enemyDmgPct: 25, trapMult: 1.0, extraEnemyMods: 1, xpPct: 24, goldPct: 24, rarityPct: 32, quantPct: 24 }
];

export const ASTROLABE_AFFIX_BY_ID: Record<string, AstrolabeAffixDef> = ASTROLABE_AFFIXES.reduce((acc, a) => {
  acc[a.id] = a;
  return acc;
}, {} as Record<string, AstrolabeAffixDef>);

export type UniqueAstrolabeMechanic = 'rising_water' | 'gilded_vault' | 'shattered_choir' | 'ash_gauntlet' | 'chrono_spire';

export interface UniqueAstrolabeDef {
  id: string;
  name: string;
  region: RegionId;
  mechanic: UniqueAstrolabeMechanic;
  color: string;
  tagline: string;
  desc: string;
  xpPct: number;
  goldPct: number;
  rarityPct: number;
  quantPct: number;
  enemyHpPct: number;
  enemyDmgPct: number;
  rareChancePct: number;
}

export const UNIQUE_ASTROLABES: UniqueAstrolabeDef[] = [
  {
    id: 'u_ast_flood',
    name: 'The Drowning Cistern',
    region: 'sunken_aqueduct',
    mechanic: 'rising_water',
    color: '#38bdf8',
    tagline: 'Unique Astrolabe · Rising Flood',
    desc: 'Clear Rain water steadily rises from the floor! Battle upward across elevated ledges and reach the exit portal before the chamber floods completely. High ledges hold bonus Reliquaries.',
    xpPct: 85,
    goldPct: 95,
    rarityPct: 95,
    quantPct: 70,
    enemyHpPct: 35,
    enemyDmgPct: 25,
    rareChancePct: 100
  },
  {
    id: 'u_ast_vault',
    name: 'Vault of the Gilded Dead',
    region: 'moss_crypt',
    mechanic: 'gilded_vault',
    color: '#ffe066',
    tagline: 'Unique Astrolabe · Sovereign Treasure',
    desc: 'Every chamber teems with Yellow Rare guardians protecting gilded caches. Boosted Gold, Set Piece, and Unique drop rates.',
    xpPct: 70,
    goldPct: 165,
    rarityPct: 115,
    quantPct: 65,
    enemyHpPct: 50,
    enemyDmgPct: 30,
    rareChancePct: 220
  },
  {
    id: 'u_ast_choir',
    name: 'Mirror of the Shattered Choir',
    region: 'elder_sanctum',
    mechanic: 'shattered_choir',
    color: '#e056fd',
    tagline: 'Unique Astrolabe · Twin Echoes',
    desc: 'Swallowed by Hush silence. Twin Bosses await at the summit with boosted Pinnacle Shard, Set Piece, and Rare Currency drops.',
    xpPct: 80,
    goldPct: 85,
    rarityPct: 110,
    quantPct: 75,
    enemyHpPct: 60,
    enemyDmgPct: 35,
    rareChancePct: 120
  },
  {
    id: 'u_ast_ash',
    name: 'The Gauntlet of Ash',
    region: 'ashen_citadel',
    mechanic: 'ash_gauntlet',
    color: '#ff7a3d',
    tagline: 'Unique Astrolabe · Crucible Forge',
    desc: 'Double magma geysers and frenzied legions. Boosts High-Tier Augment Orbs, Annulment, Fracturing Seals, and Overflow Key drops.',
    xpPct: 85,
    goldPct: 95,
    rarityPct: 95,
    quantPct: 85,
    enemyHpPct: 45,
    enemyDmgPct: 40,
    rareChancePct: 110
  },
  {
    id: 'u_ast_chrono',
    name: 'Astral Chronosphere',
    region: 'whisperwood',
    mechanic: 'chrono_spire',
    color: '#60a5fa',
    tagline: 'Unique Astrolabe · Prestige Crucible',
    desc: 'Time flows twice as fast for both you and your foes (+35% Skill CDR, +25% Speed). Engineered for crisp blue-number Prestige leveling!',
    xpPct: 175,
    goldPct: 70,
    rarityPct: 75,
    quantPct: 60,
    enemyHpPct: 40,
    enemyDmgPct: 25,
    rareChancePct: 85
  }
];

export const UNIQUE_ASTROLABE_BY_ID: Record<string, UniqueAstrolabeDef> = UNIQUE_ASTROLABES.reduce((acc, u) => {
  acc[u.id] = u;
  return acc;
}, {} as Record<string, UniqueAstrolabeDef>);

export const MAX_MAP_TIER = 10;

export interface MapTierScaleInfo {
  tier: number;
  label: string;
  color: string;
  hpMult: number;
  dmgMult: number;
  spdMult: number;
  trapMult: number;
  extraEnemyMods: number;
  lootQuantMult: number; // < 1 on T1-T3 (nerfed starter maps), ~1.0 at T5, 1.32 peak at T10
  lootRarityMult: number; // Scales affix & base map rarity cleanly up to classic-map cap at T10
  baseRarityPct: number;
  baseQuantPct: number;
  baseXpPct: number;
  baseGoldPct: number;
  bossDropCount: number; // Controlled boss drop count (2 on T1 -> 4 on T10, no loot explosion!)
}

export function mapTierScaling(rawTier: number | undefined): MapTierScaleInfo {
  const t = Math.max(1, Math.min(MAX_MAP_TIER, Math.floor(rawTier || 1)));
  // Smooth 1..10 curve: T1 is welcoming starter loot; T5 is strong mid-endgame; T10 is hardest & peak classic-map rewards
  const hpTable = [1.0, 1.18, 1.38, 1.6, 1.85, 2.15, 2.48, 2.85, 3.25, 3.7];
  const dmgTable = [1.0, 1.09, 1.18, 1.28, 1.39, 1.5, 1.62, 1.75, 1.88, 2.02];
  const spdTable = [1.0, 1.02, 1.04, 1.06, 1.08, 1.11, 1.14, 1.17, 1.2, 1.24];
  const trapTable = [1.0, 1.08, 1.16, 1.25, 1.35, 1.46, 1.58, 1.72, 1.86, 2.0];
  // Loot multiplier: T1 starts rewarding (0.85x) instead of punished, scaling up to 1.50x qty / 1.68x rarity at T10
  const quantMultTable = [0.85, 0.93, 1.0, 1.07, 1.14, 1.21, 1.28, 1.35, 1.42, 1.5];
  const rarityMultTable = [0.88, 0.96, 1.05, 1.14, 1.22, 1.31, 1.4, 1.49, 1.58, 1.68];
  const baseRarTable = [0, 10, 20, 32, 44, 58, 72, 86, 100, 118];
  const baseQtyTable = [0, 6, 12, 18, 26, 34, 42, 52, 62, 74];
  const baseXpTable = [10, 18, 26, 36, 48, 60, 74, 90, 108, 130];
  const baseGoldTable = [5, 14, 24, 34, 46, 58, 72, 86, 102, 120];
  const bossDrops = [2, 2, 3, 3, 3, 3, 4, 4, 4, 5];
  const colors = ['#9aa8cc', '#b8c4e0', '#7ad1a4', '#54d17a', '#7fe0ff', '#60a5fa', '#c084fc', '#ffe066', '#ff9a47', '#ff5d6c'];
  const i = t - 1;
  return {
    tier: t,
    label: `T${t}`,
    color: colors[i],
    hpMult: hpTable[i],
    dmgMult: dmgTable[i],
    spdMult: spdTable[i],
    trapMult: trapTable[i],
    extraEnemyMods: t >= 9 ? 2 : t >= 5 ? 1 : 0,
    lootQuantMult: quantMultTable[i],
    lootRarityMult: rarityMultTable[i],
    baseRarityPct: baseRarTable[i],
    baseQuantPct: baseQtyTable[i],
    baseXpPct: baseXpTable[i],
    baseGoldPct: baseGoldTable[i],
    bossDropCount: bossDrops[i]
  };
}

export interface AstrolabeItem {
  id: string;
  name: string;
  region: RegionId;
  tier: number; // 1..10 Map Tier (climb by defeating map bosses!)
  areaLvl: number; // 80..100
  prestigeLvl: number; // 0 for Lv 80-100, >0 for Lv 100 (N)
  rar: 0 | 2 | 3 | 4; // 0 Normal, 2 Magic (1-2 mods), 3 Rare (3-6 mods), 4 Unique
  affixes: string[];
  uniqueId?: string;
  lockedAffix?: string;
  quality?: number; // 0..20% (Cartographer's Chisel)
  corrupted?: boolean;
}

export interface ComputedAstrolabeStats {
  tier: number;
  xpPct: number;
  goldPct: number;
  rarityPct: number;
  quantPct: number;
  lootQuantMult: number;
  lootRarityMult: number;
  bossDropCount: number;
  enemyHpMult: number;
  enemyDmgMult: number;
  enemySpdMult: number;
  packSizeMult: number;
  rareChanceMult: number;
  ignoreElemRes: number;
  ignoreChaosRes: number;
  extraProj: number;
  enemyCritBonus: number;
  healMult: number;
  trapMult: number;
  extraEnemyMods: number;
  twinBoss: boolean;
  volatileCorpses: boolean;
  enemyLeech: boolean;
  playerCdrPenalty: number;
  mechanic: UniqueAstrolabeMechanic | null;
}

const ASTROLABE_REGIONS: RegionId[] = [
  'whisperwood',
  'moss_crypt',
  'sunken_aqueduct',
  'thornmire',
  'obsidian_vault',
  'elder_sanctum',
  'ashen_citadel'
];

const ASTROLABE_NAMES: Record<RegionId, string> = {
  whisperwood: 'Orchard Astrolabe',
  moss_crypt: 'Prism Astrolabe',
  sunken_aqueduct: 'Archive Astrolabe',
  thornmire: 'Tallow Astrolabe',
  obsidian_vault: 'Ironworks Astrolabe',
  elder_sanctum: 'Quiet Astrolabe',
  ashen_citadel: 'Spillway Astrolabe'
};

function rInt(a: number, b: number) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

export function astrolabeTier(a: AstrolabeItem | null | undefined): number {
  return Math.max(1, Math.min(MAX_MAP_TIER, Math.floor((a && a.tier) || 1)));
}

export function astrolabeDisplayLevel(a: AstrolabeItem): string {
  const t = astrolabeTier(a);
  const lv = a.areaLvl >= 100 && a.prestigeLvl > 0 ? `Lv 100(${a.prestigeLvl})` : `Lv ${a.areaLvl}`;
  return `T${t} · ${lv}`;
}

export function astrolabeDisplayLevelHTML(a: AstrolabeItem): string {
  const t = astrolabeTier(a);
  const ts = mapTierScaling(t);
  const lv =
    a.areaLvl >= 100 && a.prestigeLvl > 0
      ? `Lv 100<span class="prestige-num">(${a.prestigeLvl})</span>`
      : `Lv ${a.areaLvl}`;
  return `<b style="color:${ts.color}">Tier ${t}</b> · ${lv}`;
}

export function computeAstrolabeStats(a: AstrolabeItem | null | undefined): ComputedAstrolabeStats {
  const out: ComputedAstrolabeStats = {
    tier: 1,
    xpPct: 0,
    goldPct: 0,
    rarityPct: 0,
    quantPct: 0,
    lootQuantMult: 1,
    lootRarityMult: 1,
    bossDropCount: 2,
    enemyHpMult: 1,
    enemyDmgMult: 1,
    enemySpdMult: 1,
    packSizeMult: 1,
    rareChanceMult: 1,
    ignoreElemRes: 0,
    ignoreChaosRes: 0,
    extraProj: 0,
    enemyCritBonus: 0,
    healMult: 1,
    trapMult: 1,
    extraEnemyMods: 0,
    twinBoss: false,
    volatileCorpses: false,
    enemyLeech: false,
    playerCdrPenalty: 0,
    mechanic: null
  };
  if (!a) return out;
  const ts = mapTierScaling(a.tier);
  out.tier = ts.tier;
  out.lootQuantMult = ts.lootQuantMult;
  out.lootRarityMult = ts.lootRarityMult;
  out.bossDropCount = ts.bossDropCount;

  let hpPct = 0,
    dmgPct = 0,
    spdPct = 0,
    packPct = 0,
    rarePct = 0,
    healPen = 0;

  let rawXp = 0,
    rawGold = 0,
    rawRar = 0,
    rawQty = 0;

  if (a.uniqueId && UNIQUE_ASTROLABE_BY_ID[a.uniqueId]) {
    const u = UNIQUE_ASTROLABE_BY_ID[a.uniqueId];
    out.mechanic = u.mechanic;
    rawXp += u.xpPct;
    rawGold += u.goldPct;
    rawRar += u.rarityPct;
    rawQty += u.quantPct;
    hpPct += u.enemyHpPct;
    dmgPct += u.enemyDmgPct;
    rarePct += u.rareChancePct;
    if (u.mechanic === 'shattered_choir') out.twinBoss = true;
    if (u.mechanic === 'ash_gauntlet') out.trapMult += 1.0;
    if (u.mechanic === 'chrono_spire') spdPct += 25;
  }

  (a.affixes || []).forEach((aid) => {
    const def = ASTROLABE_AFFIX_BY_ID[aid];
    if (!def) return;
    rawXp += def.xpPct;
    rawGold += def.goldPct;
    rawRar += def.rarityPct;
    rawQty += def.quantPct;
    if (def.enemyHpPct) hpPct += def.enemyHpPct;
    if (def.enemyDmgPct) dmgPct += def.enemyDmgPct;
    if (def.enemySpdPct) spdPct += def.enemySpdPct;
    if (def.packSizePct) packPct += def.packSizePct;
    if (def.rareChancePct) rarePct += def.rareChancePct;
    if (def.ignoreElemRes) out.ignoreElemRes += def.ignoreElemRes;
    if (def.ignoreChaosRes) out.ignoreChaosRes += def.ignoreChaosRes;
    if (def.extraProj) out.extraProj += def.extraProj;
    if (def.enemyCritBonus) out.enemyCritBonus += def.enemyCritBonus;
    if (def.healPenaltyPct) healPen += def.healPenaltyPct;
    if (def.trapMult) out.trapMult += def.trapMult;
    if (def.extraEnemyMods) out.extraEnemyMods += def.extraEnemyMods;
    if (def.twinBoss) out.twinBoss = true;
    if (def.volatileCorpses) out.volatileCorpses = true;
    if (def.enemyLeech) out.enemyLeech = true;
    if (def.playerCdrPenalty) out.playerCdrPenalty += def.playerCdrPenalty;
  });

  // Gentle bonus for stacking 4+ affixes + Astrolabe Quality (Chisels)
  const modCnt = (a.affixes || []).length;
  const affixBonusMult = modCnt >= 4 ? 1 + (modCnt - 3) * 0.08 : 1;
  const qual = Math.max(0, Math.min(20, Math.floor(a.quality || 0)));

  // Apply Map Tier scaling: T1 nerfs base & affix payouts, T5 equals classic maps, T10 hits best balanced cap!
  out.xpPct = Math.round(ts.baseXpPct + rawXp * affixBonusMult * (0.72 + ts.tier * 0.05) + qual * 0.8);
  out.goldPct = Math.round(ts.baseGoldPct + rawGold * affixBonusMult * ts.lootQuantMult + qual * 0.8);
  out.rarityPct = Math.round(ts.baseRarityPct + rawRar * affixBonusMult * ts.lootRarityMult + qual * 1.2);
  out.quantPct = Math.round(ts.baseQuantPct + rawQty * affixBonusMult * ts.lootQuantMult + qual * 1.0);

  // Prestige level inherent scaling: subtle challenge + reward bump per prestige tier
  if (a.prestigeLvl > 0) {
    const p = a.prestigeLvl;
    hpPct += p * 8;
    dmgPct += p * 4;
    out.xpPct += Math.min(180, p * 2.5);
    out.rarityPct += Math.min(45, Math.round(p * 1.0));
    out.quantPct += Math.min(30, Math.round(p * 0.6));
  }

  // Cap Rarity & Quantity so loot stays at classic-map richness (never super-crazy!)
  const tierRarCap = 40 + ts.tier * 14 + qual; // Quality lifts cap slightly
  const tierQtyCap = 15 + ts.tier * 10 + qual;
  out.rarityPct = Math.max(-35, Math.min(tierRarCap, Math.round(out.rarityPct)));
  out.quantPct = Math.max(-35, Math.min(tierQtyCap, Math.round(out.quantPct)));
  out.xpPct = Math.max(0, Math.round(out.xpPct));
  out.goldPct = Math.max(-20, Math.round(out.goldPct));

  out.enemyHpMult = (1 + hpPct / 100) * ts.hpMult;
  out.enemyDmgMult = (1 + dmgPct / 100) * ts.dmgMult;
  out.enemySpdMult = (1 + spdPct / 100) * ts.spdMult;
  out.packSizeMult = 1 + (packPct + Math.floor(qual * 0.5)) / 100;
  out.rareChanceMult = (1 + rarePct / 100) * (0.75 + ts.tier * 0.055);
  out.trapMult = out.trapMult * ts.trapMult;
  out.extraEnemyMods += ts.extraEnemyMods;
  out.healMult = Math.max(0.3, 1 - healPen / 100);
  return out;
}

export function makeAstrolabe(
  heroLvl: number,
  heroPrestige = 0,
  opts?: {
    forceUnique?: string;
    forceRarity?: 0 | 2 | 3 | 4;
    region?: RegionId;
    prestigeOverride?: number;
    tier?: number;
  }
): AstrolabeItem {
  const tier = Math.max(1, Math.min(MAX_MAP_TIER, Math.floor(opts?.tier || 1)));
  const baseLvl = Math.max(80, Math.min(100, heroLvl + rInt(-1, 2)));
  const pLvl =
    opts?.prestigeOverride !== undefined
      ? Math.max(0, opts.prestigeOverride)
      : baseLvl >= 100
        ? Math.max(0, heroPrestige + rInt(0, 2))
        : 0;

  let rar: 0 | 2 | 3 | 4 = opts?.forceRarity !== undefined ? opts.forceRarity : 0;
  if (opts?.forceUnique) rar = 4;
  else if (opts?.forceRarity === undefined) {
    const roll = Math.random();
    const uqOdds = tier >= 7 ? 0.024 : tier >= 4 ? 0.015 : 0.008;
    const rareOdds = 0.24 + tier * 0.018;
    if (roll < uqOdds) rar = 4;
    else if (roll < rareOdds) rar = 3;
    else if (roll < 0.7) rar = 2;
    else rar = 0;
  }

  if (rar === 4) {
    const uDef =
      (opts?.forceUnique && UNIQUE_ASTROLABE_BY_ID[opts.forceUnique]) ||
      UNIQUE_ASTROLABES[rInt(0, UNIQUE_ASTROLABES.length - 1)];
    return {
      id: 'ast_' + Math.random().toString(36).slice(2, 10),
      name: uDef.name,
      region: uDef.region,
      tier,
      areaLvl: Math.max(85, baseLvl),
      prestigeLvl: pLvl,
      rar: 4,
      affixes: [],
      uniqueId: uDef.id
    };
  }

  const region = opts?.region || ASTROLABE_REGIONS[rInt(0, ASTROLABE_REGIONS.length - 1)];
  const baseName = ASTROLABE_NAMES[region];
  const targetMods = rar === 0 ? 0 : rar === 2 ? rInt(1, 2) : rInt(3, 5);
  const affixes: string[] = [];
  const used = new Set<string>();
  const pres = ASTROLABE_AFFIXES.filter((a) => a.kind === 'pre');
  const sufs = ASTROLABE_AFFIXES.filter((a) => a.kind === 'suf');
  let preCnt = 0,
    sufCnt = 0;
  for (let i = 0; i < targetMods; i++) {
    const wantPre = preCnt <= sufCnt;
    const pool = (wantPre ? pres : sufs).filter((a) => !used.has(a.id));
    if (!pool.length) break;
    const chosen = pool[rInt(0, pool.length - 1)];
    used.add(chosen.id);
    affixes.push(chosen.id);
    if (chosen.kind === 'pre') preCnt++;
    else sufCnt++;
  }
  const firstPre = affixes.map((id) => ASTROLABE_AFFIX_BY_ID[id]).find((d) => d?.kind === 'pre');
  const firstSuf = affixes.map((id) => ASTROLABE_AFFIX_BY_ID[id]).find((d) => d?.kind === 'suf');
  const name =
    rar === 0
      ? baseName
      : rar === 2
        ? `${firstPre ? firstPre.name + ' ' : ''}${baseName}${firstSuf ? ' ' + firstSuf.name : ''}`
        : `${firstPre ? firstPre.name : 'Charted'} ${baseName}`;

  return {
    id: 'ast_' + Math.random().toString(36).slice(2, 10),
    name,
    region,
    tier,
    areaLvl: baseLvl,
    prestigeLvl: pLvl,
    rar,
    affixes
  };
}

export function astrolabeSVG(a: AstrolabeItem, px = 26): string {
  const t = astrolabeTier(a);
  const ts = mapTierScaling(t);
  const col =
    a.rar === 4
      ? UNIQUE_ASTROLABE_BY_ID[a.uniqueId || '']?.color || '#ff9a47'
      : a.rar === 3
        ? '#ffe066'
        : a.rar === 2
          ? '#7fa8ff'
          : '#cfd6eb';
  return getPixelAstrolabeSVG(col, t, ts.color, a.rar === 4, px);
}

/* ============================================================================
   4. DIVERSE FLASKS (10 DISTINCT FLASK TYPES + PREFIXES & SUFFIXES)
   ============================================================================ */

export type FlaskKind =
  | 'life'
  | 'mana'
  | 'quicksilver'
  | 'granite'
  | 'diamond'
  | 'bismuth'
  | 'onslaught'
  | 'sulphur'
  | 'amethyst'
  | 'siphoning'
  | 'aether';

export interface FlaskTypeDef {
  id: FlaskKind;
  name: string;
  color: string;
  liquid: string;
  minLvl: number;
  dur: number; // buff duration in seconds (0 for pure instant life)
  healBase: number; // % of standard life flask heal (1 = full life flask, 0 = utility)
  manaBase?: number; // % of Max Mana restored instantly + rapid recovery (1 = 55% Max Mana)
  maxFill: number;
  cost: number;
  desc: string;
  buffs: Record<string, number>;
  cleanses?: boolean;
  cdRefreshPct?: number;
}

export const FLASK_TYPES: Record<FlaskKind, FlaskTypeDef> = {
  life: {
    id: 'life',
    name: 'Crimson Life Flask',
    color: '#ff5d6c',
    liquid: '#d9384a',
    minLvl: 1,
    dur: 0,
    healBase: 1.0,
    maxFill: 100,
    cost: 25,
    desc: 'Instantly restores a large burst of Life.',
    buffs: {}
  },
  mana: {
    id: 'mana',
    name: 'Sapphire Mana Flask',
    color: '#3b82f6',
    liquid: '#2563eb',
    minLvl: 1,
    dur: 4.5,
    healBase: 0,
    manaBase: 1.0,
    maxFill: 100,
    cost: 25,
    desc: 'Restores 55% Max Mana & grants +35% Mana Regen and -15% Skill Mana Cost for 4.5s.',
    buffs: { manaRegenPct: 35, manaCostPct: 15 }
  },
  quicksilver: {
    id: 'quicksilver',
    name: 'Quicksilver Flask',
    color: '#7fe0ff',
    liquid: '#4cc9f0',
    minLvl: 1,
    dur: 5.5,
    healBase: 0.15,
    maxFill: 100,
    cost: 30,
    desc: 'Grants +38% Move Speed & +16% Evade Chance for 5.5s.',
    buffs: { move: 38, evadeChance: 16 }
  },
  granite: {
    id: 'granite',
    name: 'Ironbark Granite Flask',
    color: '#cfd6eb',
    liquid: '#8c97b8',
    minLvl: 4,
    dur: 5.5,
    healBase: 0.2,
    maxFill: 100,
    cost: 30,
    desc: 'Grants +90 Armor & +12% Damage Reduction for 5.5s.',
    buffs: { armor: 90, dmgReduce: 12 }
  },
  diamond: {
    id: 'diamond',
    name: 'Diamond Precision Flask',
    color: '#ffe066',
    liquid: '#f2c14e',
    minLvl: 8,
    dur: 4.5,
    healBase: 0,
    maxFill: 100,
    cost: 35,
    desc: 'Grants +115% Increased Crit Chance & +35% Crit Damage for 4.5s.',
    buffs: { crit: 115, critDmg: 35 }
  },
  bismuth: {
    id: 'bismuth',
    name: 'Prismatic Bismuth Flask',
    color: '#a8f288',
    liquid: '#54d17a',
    minLvl: 10,
    dur: 6.0,
    healBase: 0.15,
    maxFill: 100,
    cost: 30,
    desc: 'Grants +28% All Elemental Resistances, +8% Chaos Res & -20% Enemy DoT Damage Taken for 6s.',
    buffs: { resAll: 28, resChaos: 8, dotTakenReducePct: 20 }
  },
  onslaught: {
    id: 'onslaught',
    name: 'Stormbrew Onslaught Flask',
    color: '#ff9a47',
    liquid: '#e07a34',
    minLvl: 12,
    dur: 5.0,
    healBase: 0,
    maxFill: 100,
    cost: 35,
    desc: 'Grants +28% Attack Speed & +22% Skill Cooldown Recovery for 5s.',
    buffs: { haste: 28, cdr: 22 }
  },
  sulphur: {
    id: 'sulphur',
    name: 'Sulphur Fury Flask',
    color: '#ff7a3d',
    liquid: '#d95d24',
    minLvl: 16,
    dur: 5.0,
    healBase: 0.12,
    maxFill: 100,
    cost: 35,
    desc: 'Grants +38% Physical & Elemental Damage & +20% AoE Radius for 5s.',
    buffs: { physDmgPct: 38, elem: 38, aoePct: 20 }
  },
  amethyst: {
    id: 'amethyst',
    name: 'Amethyst Antivenom Flask',
    color: '#e056fd',
    liquid: '#a855f7',
    minLvl: 22,
    dur: 6.0,
    healBase: 0.25,
    maxFill: 100,
    cost: 30,
    desc: 'Cleanses Ailments, grants +22% Chaos Res, -25% Enemy DoT Damage Taken, -30% Ailment Duration & +30% Poison/Elem Damage for 6s.',
    buffs: { resChaos: 22, poisonPct: 30, elem: 20, dotTakenReducePct: 25, ailmentDurReducePct: 30 },
    cleanses: true
  },
  siphoning: {
    id: 'siphoning',
    name: 'Sanguine Leech Flask',
    color: '#ff4d79',
    liquid: '#be123c',
    minLvl: 20,
    dur: 5.5,
    healBase: 0.45,
    manaBase: 0.3,
    maxFill: 100,
    cost: 35,
    desc: 'Heals Life, restores Mana & grants +5% Life Leech, +2% Mana Leech & +20% Skill Damage for 5.5s.',
    buffs: { leech: 5, manaLeech: 2, physDmgPct: 20, skillDmgPct: 20 }
  },
  aether: {
    id: 'aether',
    name: 'Overflow Aether Flask',
    color: '#60a5fa',
    liquid: '#3b82f6',
    minLvl: 28,
    dur: 5.0,
    healBase: 0.2,
    manaBase: 0.65,
    maxFill: 100,
    cost: 40,
    desc: 'Restores 35% Max Mana, shaves 35% off Skill Cooldowns & grants +32% Active Skill Damage for 5s.',
    buffs: { skillDmgPct: 32, elem: 22, manaCostPct: 18 },
    cdRefreshPct: 0.35
  }
};

export const FLASK_KIND_LIST: FlaskKind[] = Object.keys(FLASK_TYPES) as FlaskKind[];

export function flaskTypeSVG(kind: FlaskKind, px = 22): string {
  return getPixelFlaskSVG(kind || 'life', px);
}

/* ============================================================================
   5. TIERED CRAFTING CURRENCIES
   - Lesser / Greater / Exalted / Mythic Augment Orbs (strictly tier-gated!)
   - Orb of Annulment (remove an unlocked affix)
   - Fracturing Seal (permanently lock a chosen affix on an item)
   - Gleaner's Linker Prism (add +1 support gem socket to a skill slot, up to 6!)
   ============================================================================ */

export type CraftCurrencyId =
  | 'awake'      // Grey (Common) -> Green (Uncommon) ONLY
  | 'regal'      // Green (Uncommon) -> Blue (Magic) ONLY
  | 'sovereign'  // Blue (Magic) -> Yellow (Rare) ONLY
  | 'aug'        // Lesser Augment: Green (Uncommon) items ONLY (T1-T2)
  | 'augGreater' // Greater Augment: Blue (Magic) items ONLY (T2-T4)
  | 'augExalted' // Exalted Augment: Yellow (Rare) items ONLY (T4-T6)
  | 'augMythic'  // Cistern Apex Augment: Yellow (Rare) items ONLY (T6-T10)
  | 'reforge'
  | 'annul'
  | 'lock'
  | 'linker'
  | 'corrupt';

export interface CraftCurrencyDef {
  id: CraftCurrencyId;
  name: string;
  short: string;
  color: string;
  minTier?: number;
  maxTier?: number;
  rarityNote: string;
  desc: string;
}

export const CRAFT_CURRENCIES: Record<CraftCurrencyId, CraftCurrencyDef> = {
  awake: {
    id: 'awake',
    name: 'Sprout Transmute Orb',
    short: 'Grey→Green',
    color: '#54d17a',
    rarityNote: 'Common',
    desc: 'Upgrades a Grey (Common) item to Green (Uncommon) with 1 fresh affix.'
  },
  regal: {
    id: 'regal',
    name: 'Sapphire Ascension Orb',
    short: 'Green→Blue',
    color: '#60a5fa',
    rarityNote: 'Uncommon',
    desc: 'Upgrades a Green (Uncommon) item to Blue (Magic) and adds +1 new affix.'
  },
  sovereign: {
    id: 'sovereign',
    name: 'Gilded Sovereign Orb',
    short: 'Blue→Yellow',
    color: '#ffe066',
    rarityNote: 'Rare',
    desc: 'Upgrades a Blue (Magic) item to Yellow (Rare) and adds +1 high-tier affix.'
  },
  aug: {
    id: 'aug',
    name: 'Verdant Augment Orb',
    short: 'Green Aug',
    color: '#a8f288',
    minTier: 1,
    maxTier: 2,
    rarityNote: 'Common',
    desc: 'GREEN ITEMS ONLY: Adds a Tier 1–2 affix to an Uncommon (Green) item (up to 2 affixes).'
  },
  augGreater: {
    id: 'augGreater',
    name: 'Cobalt Augment Orb',
    short: 'Blue Aug',
    color: '#7fa8ff',
    minTier: 2,
    maxTier: 4,
    rarityNote: 'Uncommon',
    desc: 'BLUE ITEMS ONLY: Adds a Tier 2–4 affix to a Magic (Blue) item (up to 4 affixes).'
  },
  augExalted: {
    id: 'augExalted',
    name: 'Exalted Augment Orb',
    short: 'Yellow Aug',
    color: '#f2c14e',
    minTier: 4,
    maxTier: 6,
    rarityNote: 'Rare',
    desc: 'YELLOW ITEMS ONLY: Adds a high-tier (T4–T6) affix to a Rare (Yellow) item (up to 6 affixes).'
  },
  augMythic: {
    id: 'augMythic',
    name: 'Cistern Apex Augment',
    short: 'Apex Aug',
    color: '#ff9a47',
    minTier: 6,
    maxTier: 10,
    rarityNote: 'Ultra Rare',
    desc: 'YELLOW ITEMS ONLY: Adds a guaranteed top-tier (T6–T10) affix to a Rare (Yellow) item!'
  },
  reforge: {
    id: 'reforge',
    name: 'Reforge Stone',
    short: 'Reforge',
    color: '#d9a8ff',
    rarityNote: 'Uncommon',
    desc: 'Rerolls all UNLOCKED affixes on a Green, Blue, or Yellow item/Astrolabe. Locked affixes stay!'
  },
  annul: {
    id: 'annul',
    name: 'Orb of Annulment',
    short: 'Annul',
    color: '#ff5d6c',
    rarityNote: 'Rare',
    desc: 'Removes a chosen UNLOCKED affix from an item without touching other affixes.'
  },
  lock: {
    id: 'lock',
    name: 'Fracturing Seal',
    short: 'Lock Affix',
    color: '#f2c14e',
    rarityNote: 'Very Rare',
    desc: 'Permanently LOCKS a chosen affix on an item so Reforging & Annulment can never alter it.'
  },
  linker: {
    id: 'linker',
    name: "Gleaner's Linker Prism",
    short: '+1 Support',
    color: '#38bdf8',
    rarityNote: 'Rare',
    desc: 'Permanently expands a Skill Slot by +1 Support Gem socket (up to 6 linked supports!).'
  },
  corrupt: {
    id: 'corrupt',
    name: 'Orb of Corruption',
    short: 'Corrupt',
    color: '#ff3b5c',
    rarityNote: 'Rare',
    desc: 'Unpredictably mutates an item (including Uniques): can add Corrupted Implicits, add a rune socket (up to 5), remove a rune socket (returning socketed rune), or OVERCAP any weapon affix past its cap — or brick it. Permanently locks the item!'
  }
};

export interface CorruptImplicitDef {
  id: string;
  label: string;
  effects: Record<string, number>;
}

export const CORRUPT_IMPLICITS: CorruptImplicitDef[] = [
  { id: 'ci_dmg', label: '+24% Corrupted Physical & Elemental Damage', effects: { physDmgPct: 24, elem: 24 } },
  { id: 'ci_crit', label: '+1.2% Base Weapon Crit & +35% Crit Damage', effects: { flatBaseCrit: 1.2, critDmg: 35 } },
  { id: 'ci_res_all', label: '+15% All Elemental Resistances', effects: { resAll: 15 } },
  { id: 'ci_res_chaos', label: '+16% Chaos Resistance & +6% Damage Reduction', effects: { resChaos: 16, dmgReduce: 6 } },
  { id: 'ci_life', label: '+22% Maximum Life & +2% Life Regen/s', effects: { maxLifePct: 22, regenPct: 2 } },
  { id: 'ci_haste', label: '+16% Attack Speed & +10% Move Speed', effects: { haste: 16, move: 10 } },
  { id: 'ci_skill', label: '+28% Active Skill Damage & +14% Cooldown Recovery', effects: { skillDmgPct: 28, cdr: 14 } },
  { id: 'ci_double', label: '+14% Double-Hit Chance & +25% Crit Damage', effects: { doubleHitChance: 14, critDmg: 25 } },
  { id: 'ci_elem', label: '+32% Elemental Damage & +18% AoE Radius', effects: { elem: 32, aoePct: 18 } },
  { id: 'ci_leech', label: '+3.5% Life Leech & +25 Life on Kill', effects: { leech: 3.5, onKill: 25 } },
  { id: 'ci_pierce', label: '+2 Arrow Pierce & +28% Projectile Damage', effects: { bonusPierce: 2, projPct: 28 } },
  { id: 'ci_armor', label: '+45 Armor & +30% Increased Armor', effects: { armor: 45, armorPct: 30 } },
  { id: 'ci_dot', label: '+45% Poison & Burn Damage', effects: { poisonPct: 45, burnPct: 45 } },
  { id: 'ci_flask', label: '+45% Flask Healing & +45% Flask Fill Gained', effects: { flaskPct: 45, flaskFillPct: 45 } },
  { id: 'ci_mana_siphon', label: '+22% Max Mana, +2.5% Mana Leech & -12% Skill Mana Cost', effects: { maxManaPct: 22, manaLeech: 2.5, manaCostPct: 12 } },
  { id: 'ci_skill_lvl', label: '+1 to All Active Skill Gem Levels', effects: { bonusAllSkillLvl: 1 } }
];

/* ============================================================================
   5B. CRAFTING OMENS (CONSUMABLE VOWS THAT BEND FORGE ORB OUTCOMES)
   Activate a Vow in the Forge/Bag panel before using a matching Orb — consumed
   automatically to steer RNG into thrilling, deterministic crafting puzzles!
   ============================================================================ */

export type CraftingOmenId =
  | 'vow_left_exalt'
  | 'vow_right_exalt'
  | 'vow_twin_exalt'
  | 'vow_left_ascend'
  | 'vow_right_ascend'
  | 'vow_left_sever'
  | 'vow_right_sever'
  | 'vow_left_scour'
  | 'vow_right_scour'
  | 'vow_pruning'
  | 'vow_ward_corrupt';

export interface CraftingOmenDef {
  id: CraftingOmenId;
  name: string;
  short: string;
  color: string;
  pairsWith: CraftCurrencyId[];
  pairsLabel: string;
  rarityWeight: number;
  shopCost: number;
  desc: string;
}

export const CRAFTING_OMENS: Record<CraftingOmenId, CraftingOmenDef> = {
  vow_left_exalt: {
    id: 'vow_left_exalt',
    name: 'Vow of the Left Hand',
    short: 'Pre Aug',
    color: '#ffe066',
    pairsWith: ['aug', 'augGreater', 'augExalted', 'augMythic'],
    pairsLabel: 'Augment Orbs',
    rarityWeight: 14,
    shopCost: 260,
    desc: 'Next Augment Orb is guaranteed to roll a PREFIX, protecting your finished suffixes.'
  },
  vow_right_exalt: {
    id: 'vow_right_exalt',
    name: 'Vow of the Right Hand',
    short: 'Suf Aug',
    color: '#7fe0ff',
    pairsWith: ['aug', 'augGreater', 'augExalted', 'augMythic'],
    pairsLabel: 'Augment Orbs',
    rarityWeight: 14,
    shopCost: 260,
    desc: 'Next Augment Orb is guaranteed to roll a SUFFIX, protecting your finished prefixes.'
  },
  vow_twin_exalt: {
    id: 'vow_twin_exalt',
    name: 'Vow of Twin Echoes',
    short: '2x Aug',
    color: '#ff9a47',
    pairsWith: ['aug', 'augGreater', 'augExalted', 'augMythic'],
    pairsLabel: 'Augment Orbs',
    rarityWeight: 10,
    shopCost: 420,
    desc: 'Next Augment Orb slams TWO modifiers instead of one (up to item cap).'
  },
  vow_left_ascend: {
    id: 'vow_left_ascend',
    name: 'Vow of the Iron Prefix',
    short: 'Pre Asc',
    color: '#a8f288',
    pairsWith: ['awake', 'regal', 'sovereign'],
    pairsLabel: 'Transmute / Ascension / Sovereign',
    rarityWeight: 14,
    shopCost: 220,
    desc: 'Next rarity upgrade orb pushes new rolls toward maxing out PREFIXES.'
  },
  vow_right_ascend: {
    id: 'vow_right_ascend',
    name: 'Vow of the Iron Suffix',
    short: 'Suf Asc',
    color: '#54d17a',
    pairsWith: ['awake', 'regal', 'sovereign'],
    pairsLabel: 'Transmute / Ascension / Sovereign',
    rarityWeight: 14,
    shopCost: 220,
    desc: 'Next rarity upgrade orb pushes new rolls toward maxing out SUFFIXES.'
  },
  vow_left_sever: {
    id: 'vow_left_sever',
    name: 'Vow of Left Severance',
    short: 'Pre Annul',
    color: '#ff6b81',
    pairsWith: ['annul'],
    pairsLabel: 'Orb of Annulment',
    rarityWeight: 12,
    shopCost: 310,
    desc: 'Next Orb of Annulment removes ONLY an unlocked PREFIX, keeping all suffixes safe.'
  },
  vow_right_sever: {
    id: 'vow_right_sever',
    name: 'Vow of Right Severance',
    short: 'Suf Annul',
    color: '#f472b6',
    pairsWith: ['annul'],
    pairsLabel: 'Orb of Annulment',
    rarityWeight: 12,
    shopCost: 310,
    desc: 'Next Orb of Annulment removes ONLY an unlocked SUFFIX, keeping all prefixes safe.'
  },
  vow_left_scour: {
    id: 'vow_left_scour',
    name: 'Vow of Left Scouring',
    short: 'Pre Reforge',
    color: '#c084fc',
    pairsWith: ['reforge'],
    pairsLabel: 'Reforge Stone',
    rarityWeight: 11,
    shopCost: 340,
    desc: 'Next Reforge Stone rerolls ONLY unlocked PREFIXES — all suffixes remain untouched!'
  },
  vow_right_scour: {
    id: 'vow_right_scour',
    name: 'Vow of Right Scouring',
    short: 'Suf Reforge',
    color: '#a78bfa',
    pairsWith: ['reforge'],
    pairsLabel: 'Reforge Stone',
    rarityWeight: 11,
    shopCost: 340,
    desc: 'Next Reforge Stone rerolls ONLY unlocked SUFFIXES — all prefixes remain untouched!'
  },
  vow_pruning: {
    id: 'vow_pruning',
    name: 'Vow of the Pruning Knife',
    short: 'Low-iLvl',
    color: '#38bdf8',
    pairsWith: ['reforge', 'annul'],
    pairsLabel: 'Reforge Stone / Annulment',
    rarityWeight: 10,
    shopCost: 480,
    desc: 'Targets ONLY the lowest modifier item-level (mod iLvl) unlocked affix for removal or reroll — protecting high-iLvl rolls!'
  },
  vow_ward_corrupt: {
    id: 'vow_ward_corrupt',
    name: 'Vow of the Twice-Cursed',
    short: 'Safe Vaal',
    color: '#ff3b5c',
    pairsWith: ['corrupt'],
    pairsLabel: 'Orb of Corruption',
    rarityWeight: 9,
    shopCost: 560,
    desc: 'Next Orb of Corruption CANNOT brick the item and doubles the chance of a Corrupted Implicit or Socket Mutation!'
  }
};

export const CRAFTING_OMEN_IDS: CraftingOmenId[] = Object.keys(CRAFTING_OMENS) as CraftingOmenId[];

export function rollRandomOmenId(areaLvl = 100): CraftingOmenId {
  const pool = CRAFTING_OMEN_IDS.filter((id) => {
    if (areaLvl < 15 && (id === 'vow_ward_corrupt' || id === 'vow_pruning' || id === 'vow_twin_exalt')) return false;
    return true;
  });
  const totalW = pool.reduce((sum, id) => sum + (CRAFTING_OMENS[id]?.rarityWeight || 10), 0);
  let r = Math.random() * totalW;
  for (let i = 0; i < pool.length; i++) {
    r -= CRAFTING_OMENS[pool[i]]?.rarityWeight || 10;
    if (r <= 0) return pool[i];
  }
  return pool[0] || 'vow_left_exalt';
}

export function omenSVG(id: CraftingOmenId, px = 22): string {
  const def = CRAFTING_OMENS[id];
  const col = def ? def.color : '#ffe066';
  const isLeft = id.includes('left');
  const isRight = id.includes('right');
  const isTwin = id === 'vow_twin_exalt';
  const isPrune = id === 'vow_pruning';
  const isCorrupt = id === 'vow_ward_corrupt';
  const inner = isTwin
    ? `<circle cx="9" cy="12" r="3" fill="${col}"/><circle cx="15" cy="12" r="3" fill="#fff" opacity="0.9"/>`
    : isPrune
      ? `<path d="M6 17L17 6M13 6H17V10" stroke="${col}" stroke-width="2.2" fill="none"/><circle cx="8" cy="15" r="2" fill="#fff"/>`
      : isCorrupt
        ? `<polygon points="12,5 18,12 12,19 6,12" fill="${col}" stroke="#fff" stroke-width="1.2"/><circle cx="12" cy="12" r="2.2" fill="#10121c"/>`
        : isLeft
          ? `<polygon points="7,12 15,6 15,18" fill="${col}"/><rect x="16" y="7" width="2" height="10" fill="#fff" opacity="0.65"/>`
          : isRight
            ? `<polygon points="17,12 9,6 9,18" fill="${col}"/><rect x="6" y="7" width="2" height="10" fill="#fff" opacity="0.65"/>`
            : `<circle cx="12" cy="12" r="4.5" fill="${col}"/>`;
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" style="display:block;pointer-events:none"><rect x="2" y="2" width="20" height="20" rx="3" fill="#131726" stroke="${col}" stroke-width="1.6"/>${inner}</svg>`;
}

/* ============================================================================
   6. IN-HOUSE CONFIGURABLE LOOT FILTER
   Filter by item type, minimum rarity, specific affixes, uniques, upgrades!
   ============================================================================ */

export type LootCategoryKey = 'weapon' | 'armor' | 'offhand' | 'jewelry' | 'flask';

export interface LootFilterConfig {
  enabled: boolean;
  preset: 'all' | 'leveling' | 'endgame' | 'uber' | 'custom';
  minRarity: 0 | 1 | 2 | 3 | 4; // 0 Normal, 1 Uncommon, 2 Magic, 3 Rare, 4 Unique
  alwaysShowUniques: boolean;
  alwaysShowUpgrades: boolean;
  categories: Record<LootCategoryKey, boolean>;
  highlightAffixes: string[]; // If non-empty & requireAffixMatch is true, only shows items with these affixes (unless unique/upgrade)
  requireAffixMatch: boolean;
  autoLootMatches: boolean; // If true, matching gear goes straight to bag when space exists; if false, drops cleanly on ground
}

export const FILTER_AFFIX_OPTIONS: { key: string; label: string }[] = [
  { key: 'life', label: 'Max Life' },
  { key: 'wPct', label: 'Weapon % Phys' },
  { key: 'wFlat', label: 'Weapon Flat Phys' },
  { key: 'wElemPct', label: 'Weapon % Elem' },
  { key: 'wCrit', label: 'Crit Chance' },
  { key: 'wCritDmg', label: 'Crit Damage' },
  { key: 'wHaste', label: 'Attack Speed' },
  { key: 'haste', label: 'Global Speed' },
  { key: 'move', label: 'Move Speed' },
  { key: 'cdr', label: 'Skill CDR' },
  { key: 'leech', label: 'Life Leech' },
  { key: 'resAll', label: 'All Elem Res' },
  { key: 'resChaos', label: 'Chaos Res' },
  { key: 'resFire', label: 'Fire Res' },
  { key: 'resCold', label: 'Cold Res' },
  { key: 'resLight', label: 'Lightning Res' },
  { key: 'dmgReduce', label: 'Damage Reduction' },
  { key: 'allStat', label: 'All Attributes' }
];

export const LOOT_FILTER_PRESETS: Record<'all' | 'leveling' | 'endgame' | 'uber', LootFilterConfig> = {
  all: {
    enabled: false,
    preset: 'all',
    minRarity: 0,
    alwaysShowUniques: true,
    alwaysShowUpgrades: true,
    categories: { weapon: true, armor: true, offhand: true, jewelry: true, flask: true },
    highlightAffixes: [],
    requireAffixMatch: false,
    autoLootMatches: true
  },
  leveling: {
    enabled: true,
    preset: 'leveling',
    minRarity: 1,
    alwaysShowUniques: true,
    alwaysShowUpgrades: true,
    categories: { weapon: true, armor: true, offhand: true, jewelry: true, flask: true },
    highlightAffixes: ['life', 'resAll', 'move', 'wPct'],
    requireAffixMatch: false,
    autoLootMatches: true
  },
  endgame: {
    enabled: true,
    preset: 'endgame',
    minRarity: 2,
    alwaysShowUniques: true,
    alwaysShowUpgrades: true,
    categories: { weapon: true, armor: true, offhand: true, jewelry: true, flask: true },
    highlightAffixes: ['resChaos', 'resAll', 'wCritFlat', 'wCritDmg', 'cdr', 'dmgReduce'],
    requireAffixMatch: false,
    autoLootMatches: true
  },
  uber: {
    enabled: true,
    preset: 'uber',
    minRarity: 3,
    alwaysShowUniques: true,
    alwaysShowUpgrades: true,
    categories: { weapon: true, armor: true, offhand: true, jewelry: true, flask: false },
    highlightAffixes: ['resChaos', 'resAll', 'wCritFlat', 'dmgReduce', 'cdr'],
    requireAffixMatch: false,
    autoLootMatches: true
  }
};

export const DEFAULT_LOOT_FILTER: LootFilterConfig = { ...LOOT_FILTER_PRESETS.leveling };

export function craftAstrolabe(
  ast: AstrolabeItem,
  kind: 'awake' | 'aug' | 'reforge' | 'annul' | 'chisel' | 'corrupt' | 'ascend',
  targetAffixId?: string
): { ok: boolean; msg: string } {
  if (!ast) return { ok: false, msg: 'No Astrolabe selected.' };
  if (ast.corrupted) return { ok: false, msg: 'Corrupted Astrolabes are permanently sealed.' };
  if (ast.rar === 4 || ast.uniqueId) return { ok: false, msg: 'Unique Astrolabes cannot be modified.' };
  ast.affixes = ast.affixes || [];
  const allPres = ASTROLABE_AFFIXES.filter((a) => a.kind === 'pre');
  const allSufs = ASTROLABE_AFFIXES.filter((a) => a.kind === 'suf');
  const rebuildName = () => {
    const baseName = ASTROLABE_NAMES[ast.region] || 'Residue Astrolabe';
    const firstPre = ast.affixes.map((id) => ASTROLABE_AFFIX_BY_ID[id]).find((d) => d?.kind === 'pre');
    const firstSuf = ast.affixes.map((id) => ASTROLABE_AFFIX_BY_ID[id]).find((d) => d?.kind === 'suf');
    ast.name =
      ast.rar === 0
        ? baseName
        : ast.rar === 2
          ? `${firstPre ? firstPre.name + ' ' : ''}${baseName}${firstSuf ? ' ' + firstSuf.name : ''}`
          : `${firstPre ? firstPre.name : 'Charted'} ${baseName}`;
  };
  const addRandomAffix = (): boolean => {
    const curPres = ast.affixes.filter((id) => ASTROLABE_AFFIX_BY_ID[id]?.kind === 'pre').length;
    const curSufs = ast.affixes.filter((id) => ASTROLABE_AFFIX_BY_ID[id]?.kind === 'suf').length;
    const pool = (curPres <= curSufs ? allPres : allSufs).filter((a) => !ast.affixes.includes(a.id));
    const fallback = ASTROLABE_AFFIXES.filter((a) => !ast.affixes.includes(a.id));
    const pickPool = pool.length ? pool : fallback;
    if (!pickPool.length) return false;
    ast.affixes.push(pickPool[rInt(0, pickPool.length - 1)].id);
    return true;
  };
  if (kind === 'chisel') {
    const curQ = Math.max(0, Math.min(20, Math.floor(ast.quality || 0)));
    if (curQ >= 20) return { ok: false, msg: 'Astrolabe is already at +20% Quality.' };
    ast.quality = Math.min(20, curQ + 5);
    return { ok: true, msg: `Chiseled ${ast.name} to +${ast.quality}% Quality!` };
  }
  if (kind === 'ascend') {
    const curT = astrolabeTier(ast);
    if (curT >= MAX_MAP_TIER) return { ok: false, msg: `Astrolabe is already at max Tier ${MAX_MAP_TIER}.` };
    ast.tier = curT + 1;
    ast.areaLvl = Math.min(100, Math.max(ast.areaLvl || 80, 78 + ast.tier * 2));
    return { ok: true, msg: `Ascended ${ast.name} to Tier ${ast.tier}!` };
  }
  if (kind === 'corrupt') {
    ast.corrupted = true;
    const roll = Math.random();
    if (roll < 0.25) {
      // Overcharged 7-8 mod + Tier +1!
      ast.rar = 3;
      ast.tier = Math.min(MAX_MAP_TIER, ast.tier + 1);
      ast.areaLvl = Math.min(100, ast.areaLvl + 2);
      const target = rInt(7, 8);
      while (ast.affixes.length < target && addRandomAffix()) {
        /* fill */
      }
      rebuildName();
      return { ok: true, msg: `VAAL CORRUPTION! ${ast.name} surged to Tier ${ast.tier} with ${ast.affixes.length} mods!` };
    }
    if (roll < 0.5) {
      // Mutate into a Unique Astrolabe
      const uDef = UNIQUE_ASTROLABES[rInt(0, UNIQUE_ASTROLABES.length - 1)];
      ast.rar = 4;
      ast.uniqueId = uDef.id;
      ast.name = uDef.name;
      ast.region = uDef.region;
      ast.affixes = [];
      return { ok: true, msg: `VAAL CORRUPTION! Transfigured into Unique ${uDef.name}!` };
    }
    if (roll < 0.75) {
      // High-mod Chaos reroll
      ast.rar = 3;
      ast.affixes = [];
      const target = rInt(5, 6);
      for (let i = 0; i < target; i++) addRandomAffix();
      rebuildName();
      return { ok: true, msg: `VAAL CORRUPTION! Reforged into ${ast.affixes.length}-mod Rare!` };
    }
    return { ok: true, msg: `VAAL CORRUPTION! ${ast.name} sealed (no mod change).` };
  }
  if (kind === 'awake') {
    if (ast.rar !== 0) return { ok: false, msg: 'Only Normal Astrolabes can be awakened.' };
    ast.rar = 2;
    addRandomAffix();
    if (Math.random() < 0.55) addRandomAffix();
    rebuildName();
    return { ok: true, msg: `Awakened ${ast.name}!` };
  }
  if (kind === 'aug') {
    if (ast.rar === 0) return { ok: false, msg: 'Awaken this Astrolabe first.' };
    if (ast.affixes.length >= 6) return { ok: false, msg: 'Astrolabe already has 6 affixes (max).' };
    if (!addRandomAffix()) return { ok: false, msg: 'No available affixes left.' };
    if (ast.affixes.length >= 3) ast.rar = 3;
    rebuildName();
    return { ok: true, msg: `Augmented ${ast.name} (${ast.affixes.length} mods)!` };
  }
  if (kind === 'reforge') {
    if (ast.rar === 0) return { ok: false, msg: 'Awaken this Astrolabe first.' };
    const target = ast.rar === 3 ? rInt(3, 6) : rInt(1, 2);
    ast.affixes = [];
    for (let i = 0; i < target; i++) addRandomAffix();
    rebuildName();
    return { ok: true, msg: `Reforged ${ast.name} (${ast.affixes.length} mods)!` };
  }
  if (kind === 'annul') {
    if (!ast.affixes.length) return { ok: false, msg: 'No affixes to annul.' };
    const idx = targetAffixId ? ast.affixes.indexOf(targetAffixId) : rInt(0, ast.affixes.length - 1);
    if (idx < 0) return { ok: false, msg: 'Affix not found.' };
    const [rem] = ast.affixes.splice(idx, 1);
    if (ast.affixes.length === 0) ast.rar = 0;
    else if (ast.affixes.length <= 2 && ast.rar === 3) ast.rar = 2;
    rebuildName();
    return { ok: true, msg: `Annulled ${ASTROLABE_AFFIX_BY_ID[rem]?.name || rem}.` };
  }
  return { ok: false, msg: 'Unknown craft action.' };
}

export function itemCategoryForBase(base: string, slot?: string): LootCategoryKey {
  if (base === 'flask' || slot === 'flask') return 'flask';
  if (slot === 'main' || ['sword', 'shortsword', 'greatsword', 'axe', 'greataxe', 'mace', 'dagger', 'bow', 'longbow', 'staff', 'wand'].includes(base))
    return 'weapon';
  if (slot === 'off' || ['shield', 'quiver', 'focus'].includes(base)) return 'offhand';
  if (slot === 'ring' || slot === 'amulet' || slot === 'belt' || ['ring', 'amulet', 'belt'].includes(base)) return 'jewelry';
  return 'armor';
}

export function scoreItemPower(it: any): number {
  if (!it) return 0;
  let score = (it.ilvl || 1) * 1.4 + (it.rar || 0) * 24;
  if (it.dmg) score += it.dmg * 2.2;
  if (it.def) score += it.def * 3.0;
  if (it.armor) score += it.armor * 2.2;
  if (it.heal) score += it.heal * 0.6;
  if (it.rar >= 5) score += 260;
  else if (it.rar === 4) score += 120;
  const mods: any[] = Array.isArray(it.mods) ? it.mods : [...(it.pre || []), ...(it.suf || [])];
  mods.forEach((m) => {
    const k = m[0];
    const v = Number(m[1]) || 0;
    const t = m[3] === 'U' ? 5 : Number(m[3]) || 1;
    score += t * 8 + Math.min(45, v * (k === 'leech' || k === 'wCritFlat' ? 18 : k === 'resChaos' ? 4 : 0.7));
  });
  return Math.round(score);
}

function slotKeyForItem(it: any): string {
  if (it.slot) return it.slot;
  const b = it.base;
  if (b === 'flask') return 'flask';
  if (b === 'ring') return 'ring';
  if (['helm', 'armor', 'gloves', 'boots', 'belt', 'amulet'].includes(b)) return b;
  if (['shield', 'quiver', 'focus'].includes(b)) return 'off';
  return 'main';
}

export function isItemUpgradeForHero(it: any, hero: any): boolean {
  if (!it || !hero || !hero.gear) return false;
  const sl = slotKeyForItem(it);
  if (sl === 'flask') {
    const fl = hero.flasks || [];
    if (fl.filter(Boolean).length < 3) return true;
    const minScore = Math.min(...fl.filter(Boolean).map((f: any) => scoreItemPower(f)));
    return scoreItemPower(it) > minScore * 1.08;
  }
  if (sl === 'ring') {
    let minS = Infinity;
    for (let i = 1; i <= 10; i++) {
      const r = hero.gear['ring' + i];
      if (!r) return true;
      minS = Math.min(minS, scoreItemPower(r));
    }
    return scoreItemPower(it) > minS * 1.06;
  }
  const cur = hero.gear[sl];
  if (!cur) return true;
  return scoreItemPower(it) > scoreItemPower(cur) * 1.06;
}

export function evaluateLootFilter(
  it: any,
  cfg: LootFilterConfig | undefined,
  hero: any
): { show: boolean; highlight: boolean; reason: string } {
  if (!cfg || !cfg.enabled) return { show: true, highlight: it.rar >= 4, reason: 'Filter Off' };
  if (it.rar >= 5) return { show: true, highlight: true, reason: 'Exotic' };
  if (cfg.alwaysShowUniques && it.rar >= 4) return { show: true, highlight: true, reason: 'Unique' };
  const isUpg = cfg.alwaysShowUpgrades && isItemUpgradeForHero(it, hero);
  if (isUpg) return { show: true, highlight: true, reason: 'Upgrade' };
  const cat = itemCategoryForBase(it.base, slotKeyForItem(it));
  if (cfg.categories && cfg.categories[cat] === false) return { show: false, highlight: false, reason: 'Category hidden' };
  if ((it.rar || 0) < (cfg.minRarity || 0)) return { show: false, highlight: false, reason: 'Below rarity' };
  const rawMods: any[] = Array.isArray(it.mods) ? it.mods : [...(it.pre || []), ...(it.suf || [])];
  const modKeys = rawMods.map((m: any) => m[0]);
  const hasAffix =
    Array.isArray(cfg.highlightAffixes) &&
    cfg.highlightAffixes.length > 0 &&
    modKeys.some((k) => cfg.highlightAffixes.includes(k));
  if (cfg.requireAffixMatch && cfg.highlightAffixes.length > 0 && !hasAffix) {
    return { show: false, highlight: false, reason: 'No target affix' };
  }
  return { show: true, highlight: hasAffix || it.rar >= 3, reason: hasAffix ? 'Matched Affix' : 'Passed' };
}
