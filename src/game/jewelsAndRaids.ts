/* eslint-disable @typescript-eslint/no-explicit-any */
import type { SkillWebData } from './skillWeb';
import type { RegionId } from './campaignRegions';

/* ============================================================================
   1. SKILL TREE JEWELS (NORMAL, MAGIC, RARE & 10 UNIQUE RADIUS JEWELS)
   ============================================================================ */

export type JewelRadiusKind = 'small' | 'medium' | 'large';

export const JEWEL_RADIUS_PX: Record<JewelRadiusKind, number> = {
  small: 185,
  medium: 285,
  large: 390
};

export type UniqueJewelEffectId =
  | 'abyssal_transform'
  | 'intuitive_unbinding'
  | 'militant_sanctum'
  | 'sovereign_double'
  | 'seven_rains_prism'
  | 'phantom_stride'
  | 'essence_font'
  | 'blood_oath'
  | 'iron_bastion'
  | 'storm_prism';

export interface UniqueJewelDef {
  id: UniqueJewelEffectId;
  name: string;
  radius: JewelRadiusKind;
  color: string;
  desc: string;
  directMods: [string, number, string][];
}

export interface SkillJewelItem {
  id: string;
  name: string;
  rar: 0 | 1 | 2 | 3 | 4; // 0 Normal, 1 Uncommon, 2 Magic, 3 Rare, 4 Unique
  ilvl: number;
  color: string;
  mods: [string, number, string][];
  uniqueEffect?: UniqueJewelEffectId;
  radius?: JewelRadiusKind;
  uniqueDesc?: string;
}

export const UNIQUE_JEWELS: Record<UniqueJewelEffectId, UniqueJewelDef> = {
  intuitive_unbinding: {
    id: 'intuitive_unbinding',
    name: 'Astral Unbinding',
    radius: 'large',
    color: '#7fe0ff',
    desc: 'Nodes AND Keystones inside Large Radius can be allocated WITHOUT connecting nodes leading up to them!',
    directMods: [
      ['allStat', 8, ' All Attributes'],
      ['skillDmgPct', 16, '% Active Skill Damage']
    ]
  },
  abyssal_transform: {
    id: 'abyssal_transform',
    name: 'Heart of the Abyssal Cistern',
    radius: 'medium',
    color: '#e056fd',
    desc: 'Transforms allocated nodes in Medium Radius into Abyssal nodes: each grants +12% Chaos/Elem Dmg & +2.5% Chaos Res!',
    directMods: [
      ['resChaos', 8, '% Chaos Resistance'],
      ['elem', 20, '% Elemental Damage']
    ]
  },
  sovereign_double: {
    id: 'sovereign_double',
    name: 'Thread of the Sovereign',
    radius: 'small',
    color: '#ffe066',
    desc: 'Every allocated non-Keystone node inside Small Radius has its stat effects DOUBLED (+100%)!',
    directMods: [['dmgPct', 15, '% Total Damage']]
  },
  militant_sanctum: {
    id: 'militant_sanctum',
    name: 'Militant Sanctum',
    radius: 'medium',
    color: '#60a5fa',
    desc: 'Every allocated node in Medium Radius grants +14 Flat Energy Shield & +7% Minion Damage!',
    directMods: [
      ['maxES', 45, ' Flat Energy Shield'],
      ['minionDmgPct', 20, '% Minion Damage']
    ]
  },
  seven_rains_prism: {
    id: 'seven_rains_prism',
    name: 'Prism of the Seven Rains',
    radius: 'large',
    color: '#ff9a47',
    desc: 'Every allocated node in Large Radius grants +2% All Elemental Resistance & +4% Elemental Damage!',
    directMods: [
      ['resAll', 8, '% All Elemental Res'],
      ['elem', 15, '% Elemental Damage']
    ]
  },
  phantom_stride: {
    id: 'phantom_stride',
    name: 'Windrunner’s Emerald',
    radius: 'medium',
    color: '#54d17a',
    desc: 'Every allocated node in Medium Radius grants +55 Evasion Rating & +1.5% Move Speed!',
    directMods: [
      ['evasion', 160, ' Evasion Rating'],
      ['haste', 10, '% Attack Speed']
    ]
  },
  essence_font: {
    id: 'essence_font',
    name: 'Wellspring of Hollow Essence',
    radius: 'medium',
    color: '#c98aff',
    desc: 'Every allocated node in Medium Radius grants +4 Max Essence & +3% Aura & Minion Effect!',
    directMods: [
      ['essenceFlat', 20, ' Max Essence'],
      ['maxMinions', 1, ' Max Minion']
    ]
  },
  blood_oath: {
    id: 'blood_oath',
    name: 'Crimson Blood Oath',
    radius: 'small',
    color: '#ff5d6c',
    desc: 'Every allocated node in Small Radius grants +24 Flat Max Life & +0.5% Life Leech!',
    directMods: [
      ['maxLifePct', 12, '% Max Life'],
      ['physDmgPct', 22, '% Physical Damage']
    ]
  },
  iron_bastion: {
    id: 'iron_bastion',
    name: 'Bulwark Diamond',
    radius: 'medium',
    color: '#9aa8cc',
    desc: 'Every allocated node in Medium Radius grants +18 Armor & +1% Damage Reduction (up to +12% DR)!',
    directMods: [
      ['armor', 55, ' Armor'],
      ['armorPct', 20, '% Increased Armor']
    ]
  },
  storm_prism: {
    id: 'storm_prism',
    name: 'Voltaic Eye',
    radius: 'large',
    color: '#f2c14e',
    desc: 'Every allocated node in Large Radius grants +5% Increased Crit Chance & +6% Crit Damage!',
    directMods: [
      ['flatBaseCrit', 0.45, '% Base Weapon Crit'],
      ['critDmg', 28, '% Crit Damage']
    ]
  }
};

export const UNIQUE_JEWEL_IDS: UniqueJewelEffectId[] = Object.keys(UNIQUE_JEWELS) as UniqueJewelEffectId[];

const JEWEL_MOD_POOL: [string, string, number, number][] = [
  ['maxLifePct', '% Max Life', 4, 10],
  ['maxES', ' Flat Energy Shield', 22, 65],
  ['esPct', '% Max Energy Shield', 5, 13],
  ['evasion', ' Evasion Rating', 45, 135],
  ['evasionPct', '% Increased Evasion', 6, 15],
  ['armor', ' Flat Armor', 14, 38],
  ['dmgPct', '% Total Damage', 5, 13],
  ['physDmgPct', '% Physical Damage', 6, 16],
  ['elem', '% Elemental Damage', 6, 16],
  ['skillDmgPct', '% Active Skill Damage', 6, 16],
  ['minionDmgPct', '% Minion Damage', 8, 22],
  ['minionLifePct', '% Minion Max Life', 8, 20],
  ['essenceFlat', ' Max Essence', 5, 14],
  ['auraEffPct', '% Aura Effect', 4, 10],
  ['crit', '% Increased Crit Chance', 10, 26],
  ['critDmg', '% Crit Damage', 10, 26],
  ['haste', '% Attack Speed', 3, 9],
  ['cdr', '% Skill CDR', 3, 9],
  ['resAll', '% All Elemental Res', 4, 10],
  ['resChaos', '% Chaos Resistance', 3, 9],
  ['move', '% Move Speed', 3, 8],
  ['leech', '% Life Leech', 0.6, 2]
];

const JEWEL_BASE_NAMES = ['Crimson Jewel', 'Viridian Jewel', 'Cobalt Jewel', 'Prismatic Jewel', 'Hollow Eye Jewel'];
const JEWEL_COLORS = ['#ff5d6c', '#54d17a', '#60a5fa', '#ffe066', '#c98aff'];

function ri(a: number, b: number) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

export function makeSkillJewel(ilvl = 35, forceRar?: 0 | 1 | 2 | 3 | 4, forceUnique?: UniqueJewelEffectId): SkillJewelItem {
  let rar: 0 | 1 | 2 | 3 | 4 = forceRar !== undefined ? forceRar : 2;
  if (forceUnique) rar = 4;
  else if (forceRar === undefined) {
    const r = Math.random();
    if (r < 0.03) rar = 4;
    else if (r < 0.48) rar = 3;
    else if (r < 0.84) rar = 2;
    else if (r < 0.95) rar = 1;
    else rar = 0;
  }

  if (rar === 4) {
    const uid = forceUnique || UNIQUE_JEWEL_IDS[ri(0, UNIQUE_JEWEL_IDS.length - 1)];
    const def = UNIQUE_JEWELS[uid];
    return {
      id: 'jw_' + Math.random().toString(36).slice(2, 10),
      name: def.name,
      rar: 4,
      ilvl,
      color: def.color,
      mods: def.directMods.map((m) => [m[0], m[1], m[2]]),
      uniqueEffect: def.id,
      radius: def.radius,
      uniqueDesc: def.desc
    };
  }

  const idx = ri(0, JEWEL_BASE_NAMES.length - 1);
  const modCnt = rar === 0 ? 1 : rar === 1 ? 2 : rar === 2 ? 3 : 4;
  const used = new Set<string>();
  const mods: [string, number, string][] = [];
  const scale = 1 + Math.min(0.55, Math.max(0, ilvl - 20) * 0.006);
  for (let i = 0; i < modCnt; i++) {
    const avail = JEWEL_MOD_POOL.filter((m) => !used.has(m[0]));
    if (!avail.length) break;
    const m = avail[ri(0, avail.length - 1)];
    used.add(m[0]);
    const val = m[0] === 'leech' ? Number((0.6 + Math.random() * 1.4).toFixed(1)) : Math.max(1, Math.round(ri(m[2], m[3]) * scale));
    mods.push([m[0], val, m[1]]);
  }
  const prefixes = ['Radiant', 'Gilded', 'Abyssal', 'Wicked', 'Sovereign', 'Stormlit', 'Cured', 'Shattered'];
  return {
    id: 'jw_' + Math.random().toString(36).slice(2, 10),
    name: rar >= 2 ? `${prefixes[ri(0, prefixes.length - 1)]} ${JEWEL_BASE_NAMES[idx]}` : JEWEL_BASE_NAMES[idx],
    rar,
    ilvl,
    color: JEWEL_COLORS[idx],
    mods
  };
}

export function jewelSVG(col: string, isUnique = false, px = 22): string {
  const ring = isUnique
    ? `<circle cx="12" cy="12" r="10.2" fill="none" stroke="#ffe066" stroke-width="1.2" stroke-dasharray="2.4 1.6"/>`
    : '';
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" style="display:block;pointer-events:none">${ring}<polygon points="12,2.5 20.5,9.5 17,21 7,21 3.5,9.5" fill="${col}" stroke="${isUnique ? '#ffffff' : '#cfd6eb'}" stroke-width="1.4"/><polygon points="12,5.5 16.5,10 14.5,17.5 9.5,17.5 7.5,10" fill="#ffffff" opacity="0.34"/></svg>`;
}

export interface EvaluatedJewelsResult {
  effects: Record<string, number>;
  unlinkedUnlockNodeIds: Set<string>;
  transformedAbyssalIds: Set<string>;
  doubledNodeIds: Set<string>;
  radiusSummaries: Record<string, { affectedCount: number; desc: string }>;
}

export function evaluateSocketedJewels(
  tree: Record<string, number> | undefined,
  socketedJewels: Record<string, SkillJewelItem | null> | undefined,
  web: SkillWebData
): EvaluatedJewelsResult {
  const effects: Record<string, number> = {};
  const unlinkedUnlockNodeIds = new Set<string>();
  const transformedAbyssalIds = new Set<string>();
  const doubledNodeIds = new Set<string>();
  const radiusSummaries: Record<string, { affectedCount: number; desc: string }> = {};

  if (!tree || !socketedJewels) {
    return { effects, unlinkedUnlockNodeIds, transformedAbyssalIds, doubledNodeIds, radiusSummaries };
  }

  const addEff = (k: string, v: number) => {
    effects[k] = (effects[k] || 0) + v;
  };

  Object.keys(socketedJewels).forEach((sockId) => {
    const jw = socketedJewels[sockId];
    if (!jw || !tree[sockId]) return; // Socket node itself must be allocated!
    const sockNode = web.byId[sockId];
    if (!sockNode) return;

    // Direct jewel mods
    (jw.mods || []).forEach((m) => addEff(m[0], m[1]));

    // Unique radius mechanics
    if (jw.uniqueEffect && jw.radius) {
      const rPx = JEWEL_RADIUS_PX[jw.radius] || 260;
      const inRadius = web.nodes.filter((n) => {
        if (n.id === sockId || n.kind === 'start' || n.kind === 'jewel') return false;
        const d = Math.hypot(n.x - sockNode.x, n.y - sockNode.y);
        return d <= rPx;
      });
      const allocInRadius = inRadius.filter((n) => !!tree[n.id]);

      if (jw.uniqueEffect === 'intuitive_unbinding') {
        inRadius.forEach((n) => unlinkedUnlockNodeIds.add(n.id));
        radiusSummaries[sockId] = {
          affectedCount: inRadius.length,
          desc: `${inRadius.length} nodes & keystones allocatable without pathing`
        };
      } else if (jw.uniqueEffect === 'abyssal_transform') {
        allocInRadius.forEach((n) => {
          transformedAbyssalIds.add(n.id);
          addEff('elem', 12);
          addEff('resChaos', 2.5);
        });
        radiusSummaries[sockId] = {
          affectedCount: allocInRadius.length,
          desc: `${allocInRadius.length} nodes transformed to Abyssal (+${allocInRadius.length * 12}% Elem/Chaos, +${Math.round(allocInRadius.length * 2.5)}% Chaos Res)`
        };
      } else if (jw.uniqueEffect === 'sovereign_double') {
        let cnt = 0;
        allocInRadius.forEach((n) => {
          if (n.kind === 'keystone') return;
          cnt++;
          doubledNodeIds.add(n.id);
          Object.keys(n.effects || {}).forEach((k) => {
            const val = (n.effects as Record<string, number>)[k];
            if (typeof val === 'number') addEff(k, val);
          });
        });
        radiusSummaries[sockId] = {
          affectedCount: cnt,
          desc: `${cnt} allocated nodes in radius DOUBLED (+100%)`
        };
      } else if (jw.uniqueEffect === 'militant_sanctum') {
        addEff('maxES', allocInRadius.length * 14);
        addEff('minionDmgPct', allocInRadius.length * 7);
        radiusSummaries[sockId] = {
          affectedCount: allocInRadius.length,
          desc: `+${allocInRadius.length * 14} ES & +${allocInRadius.length * 7}% Minion Dmg`
        };
      } else if (jw.uniqueEffect === 'seven_rains_prism') {
        addEff('resAll', allocInRadius.length * 2);
        addEff('elem', allocInRadius.length * 4);
        radiusSummaries[sockId] = {
          affectedCount: allocInRadius.length,
          desc: `+${allocInRadius.length * 2}% All Res & +${allocInRadius.length * 4}% Elem Dmg`
        };
      } else if (jw.uniqueEffect === 'phantom_stride') {
        addEff('evasion', allocInRadius.length * 55);
        addEff('move', Math.round(allocInRadius.length * 1.5));
        radiusSummaries[sockId] = {
          affectedCount: allocInRadius.length,
          desc: `+${allocInRadius.length * 55} Evasion & +${Math.round(allocInRadius.length * 1.5)}% Move Speed`
        };
      } else if (jw.uniqueEffect === 'essence_font') {
        addEff('essenceFlat', allocInRadius.length * 4);
        addEff('auraEffPct', allocInRadius.length * 3);
        addEff('minionDmgPct', allocInRadius.length * 3);
        radiusSummaries[sockId] = {
          affectedCount: allocInRadius.length,
          desc: `+${allocInRadius.length * 4} Essence & +${allocInRadius.length * 3}% Aura/Minion`
        };
      } else if (jw.uniqueEffect === 'blood_oath') {
        addEff('maxLife', allocInRadius.length * 24);
        addEff('leech', Number((allocInRadius.length * 0.5).toFixed(1)));
        radiusSummaries[sockId] = {
          affectedCount: allocInRadius.length,
          desc: `+${allocInRadius.length * 24} Max Life & +${(allocInRadius.length * 0.5).toFixed(1)}% Leech`
        };
      } else if (jw.uniqueEffect === 'iron_bastion') {
        addEff('armor', allocInRadius.length * 18);
        addEff('dmgReduce', Math.min(12, allocInRadius.length));
        radiusSummaries[sockId] = {
          affectedCount: allocInRadius.length,
          desc: `+${allocInRadius.length * 18} Armor & +${Math.min(12, allocInRadius.length)}% DR`
        };
      } else if (jw.uniqueEffect === 'storm_prism') {
        addEff('crit', allocInRadius.length * 5);
        addEff('critDmg', allocInRadius.length * 6);
        radiusSummaries[sockId] = {
          affectedCount: allocInRadius.length,
          desc: `+${allocInRadius.length * 5}% Crit & +${allocInRadius.length * 6}% Crit Dmg`
        };
      }
    }
  });

  return { effects, unlinkedUnlockNodeIds, transformedAbyssalIds, doubledNodeIds, radiusSummaries };
}

/* ============================================================================
   2. PRESTIGE FLAT STAT ALLOCATOR (INFINITE SCALING, RAID-CAPPED PRESTIGE CAP!)
   ============================================================================ */

export interface PrestigeStatDef {
  id: string;
  name: string;
  statKey: string;
  perRank: number;
  unit: string;
  color: string;
  desc: string;
}

export const PRESTIGE_FLAT_STATS: PrestigeStatDef[] = [
  { id: 'ps_phys', name: 'Physical Might', statKey: 'flatPhys', perRank: 12, unit: ' Flat Phys Dmg', color: '#ff6b6b', desc: 'Adds flat base Physical Damage scaling infinitely with Prestige.' },
  { id: 'ps_elem', name: 'Arcane Surge', statKey: 'flatElem', perRank: 12, unit: ' Flat Elem Dmg', color: '#7fe0ff', desc: 'Adds flat base Elemental & Chaos Damage.' },
  { id: 'ps_life', name: 'Vitality Core', statKey: 'maxLife', perRank: 45, unit: ' Flat Max Life', color: '#54d17a', desc: 'Adds flat Maximum Life before percentage multipliers.' },
  { id: 'ps_armor', name: 'Iron Bastion', statKey: 'armor', perRank: 22, unit: ' Flat Armor', color: '#cfd6eb', desc: 'Adds flat Armor for physical damage mitigation.' },
  { id: 'ps_evasion', name: 'Gale Reflex', statKey: 'evasion', perRank: 65, unit: ' Flat Evasion', color: '#a8f288', desc: 'Adds flat Evasion Rating to dodge high-accuracy endgame foes.' },
  { id: 'ps_es', name: 'Astral Shield', statKey: 'maxES', perRank: 42, unit: ' Flat Energy Shield', color: '#60a5fa', desc: 'Adds flat Energy Shield capacity.' },
  { id: 'ps_minion', name: 'Hollow Command', statKey: 'minionDmgPct', perRank: 8, unit: '% Minion Damage', color: '#c98aff', desc: 'Scales Minion damage infinitely with Prestige.' },
  { id: 'ps_essence', name: 'Cistern Reservoir', statKey: 'essenceFlat', perRank: 6, unit: ' Flat Essence', color: '#e056fd', desc: 'Expands Max Essence for more passive minions or Auras.' },
  { id: 'ps_crit', name: 'Apex Precision', statKey: 'critDmg', perRank: 7, unit: '% Crit Damage', color: '#ffe066', desc: 'Pushes critical strike multiplier ever higher.' },
  { id: 'ps_allstat', name: 'Sovereign Paragon', statKey: 'allStat', perRank: 5, unit: ' All Attributes', color: '#f2c14e', desc: 'Adds flat Str, Dex & Int simultaneously.' }
];

export function aggregatePrestigeFlatAlloc(alloc: Record<string, number> | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!alloc) return out;
  PRESTIGE_FLAT_STATS.forEach((st) => {
    const rk = Math.max(0, Math.floor(alloc[st.id] || 0));
    if (rk > 0) out[st.statKey] = (out[st.statKey] || 0) + st.perRank * rk;
  });
  return out;
}

export function spentPrestigeFlatPoints(alloc: Record<string, number> | undefined): number {
  if (!alloc) return 0;
  return PRESTIGE_FLAT_STATS.reduce((s, st) => s + Math.max(0, Math.floor(alloc[st.id] || 0)), 0);
}

/* ============================================================================
   3. POST-100 TIERED RAIDS (5 BOSSES EVERY 100 PRESTIGE LEVELS) & RAID CHEST
   ============================================================================ */

export interface RaidBossDef {
  id: string;
  tier: number; // 1 = 0..100, 2 = 100..200, 3 = 200..300, etc.
  wingIndex: number; // 0..4 (5 bosses per tier)
  name: string;
  title: string;
  reqPrestige: number;
  region: RegionId;
  spr: string;
  elem: 'phys' | 'fire' | 'cold' | 'light' | 'void' | 'chaos';
  color: string;
  hpMult: number;
  dmgMult: number;
  firstClearPrestigePts: number;
  firstClearBonus: { key: string; val: number; label: string };
}

export interface RaidRelicItem {
  id: string;
  bossId: string;
  tier: number;
  name: string;
  color: string;
  statKey: string;
  statVal: number;
  statLabel: string;
}

const RAID_WING_TEMPLATES: {
  namePrefix: string;
  title: string;
  region: RegionId;
  spr: string;
  elem: 'phys' | 'fire' | 'cold' | 'light' | 'void' | 'chaos';
  color: string;
  bonusKey: string;
  bonusBase: number;
  bonusLabel: string;
}[] = [
  {
    namePrefix: 'Brine-Colossus',
    title: 'Wing I · Salt Spillway',
    region: 'whisperwood',
    spr: 'colossus',
    elem: 'phys',
    color: '#e8eef5',
    bonusKey: 'maxLife',
    bonusBase: 60,
    bonusLabel: 'Flat Max Life'
  },
  {
    namePrefix: 'Prism-Seraph',
    title: 'Wing II · Shattered Spire',
    region: 'moss_crypt',
    spr: 'valkyrie',
    elem: 'light',
    color: '#7fe0ff',
    bonusKey: 'evasion',
    bonusBase: 90,
    bonusLabel: 'Flat Evasion'
  },
  {
    namePrefix: 'Ink-Leviathan',
    title: 'Wing III · Drowned Ledger',
    region: 'sunken_aqueduct',
    spr: 'arcmage',
    elem: 'cold',
    color: '#a389f4',
    bonusKey: 'maxES',
    bonusBase: 65,
    bonusLabel: 'Flat Energy Shield'
  },
  {
    namePrefix: 'Crucible-Archon',
    title: 'Wing IV · Molten Valve',
    region: 'obsidian_vault',
    spr: 'bastion',
    elem: 'fire',
    color: '#ff7a3d',
    bonusKey: 'flatPhys',
    bonusBase: 18,
    bonusLabel: 'Flat Physical Damage'
  },
  {
    namePrefix: 'Cistern-Sovereign',
    title: 'Wing V · Heart of the Overflow (Gatekeeper)',
    region: 'ashen_citadel',
    spr: 'reaper',
    elem: 'chaos',
    color: '#e056fd',
    bonusKey: 'flatElem',
    bonusBase: 22,
    bonusLabel: 'Flat Elemental Damage'
  }
];

const TIER_TITLES = [
  'Tier I · First Overflow',
  'Tier II · Sunken Vaults',
  'Tier III · Astral Breach',
  'Tier IV · Infinite Cistern',
  'Tier V · Eternal Spillway'
];

export function raidTierName(tier: number): string {
  return TIER_TITLES[tier - 1] || `Tier ${tier} · Deep Overflow (${(tier - 1) * 100}–${tier * 100})`;
}

/** Returns the 5 escalating Raid Bosses for any Raid Tier (1, 2, 3, ...) */
export function getRaidBossesForTier(tierRaw: number): RaidBossDef[] {
  const tier = Math.max(1, Math.floor(tierRaw || 1));
  const baseP = (tier - 1) * 100;
  return RAID_WING_TEMPLATES.map((tpl, idx) => {
    const reqPrestige = baseP + idx * 20;
    const scale = Math.pow(1.42, tier - 1) * (1 + idx * 0.24);
    return {
      id: `raid_t${tier}_w${idx + 1}`,
      tier,
      wingIndex: idx,
      name: `${tpl.namePrefix} ${tier > 1 ? `Mk.${tier}` : 'Prime'}`,
      title: `${tpl.title} · Tier ${tier}`,
      reqPrestige,
      region: tpl.region,
      spr: tpl.spr,
      elem: tpl.elem,
      color: tpl.color,
      hpMult: Number(scale.toFixed(2)),
      dmgMult: Number((1 + (tier - 1) * 0.28 + idx * 0.12).toFixed(2)),
      firstClearPrestigePts: 2 + (idx === 4 ? 3 : 0),
      firstClearBonus: {
        key: tpl.bonusKey,
        val: Math.round(tpl.bonusBase * (1 + (tier - 1) * 0.35)),
        label: tpl.bonusLabel
      }
    };
  });
}

/**
 * Prestige level cap enforced by Raids:
 * - Before clearing all 5 Tier 1 Raid bosses, Prestige cap is 100.
 * - Clearing all 5 bosses of Tier N unlocks Prestige cap (N+1) * 100 and opens Raid Tier N+1!
 */
export function highestUnlockedRaidTier(clearedRaidBosses: Record<string, boolean> | undefined): number {
  if (!clearedRaidBosses) return 1;
  let tier = 1;
  while (tier < 50) {
    const bosses = getRaidBossesForTier(tier);
    if (bosses.every((b) => !!clearedRaidBosses[b.id])) tier++;
    else break;
  }
  return tier;
}

export function prestigeCapFromRaids(clearedRaidBosses: Record<string, boolean> | undefined): number {
  const unlockedTier = highestUnlockedRaidTier(clearedRaidBosses);
  return unlockedTier * 100;
}

export function rollRaidRelic(boss: RaidBossDef): RaidRelicItem {
  const val = Math.round(boss.firstClearBonus.val * (0.85 + Math.random() * 0.45));
  return {
    id: 'rr_' + Math.random().toString(36).slice(2, 10),
    bossId: boss.id,
    tier: boss.tier,
    name: `${boss.name} Crest`,
    color: boss.color,
    statKey: boss.firstClearBonus.key,
    statVal: val,
    statLabel: boss.firstClearBonus.label
  };
}

export const RAID_CHEST_SLOTS = 10;

export function aggregateRaidProgress(
  clearedRaidBosses: Record<string, boolean> | undefined,
  slottedRelics: (RaidRelicItem | null)[] | undefined
): Record<string, number> {
  const out: Record<string, number> = {};
  const add = (k: string, v: number) => {
    out[k] = (out[k] || 0) + v;
  };
  if (clearedRaidBosses) {
    Object.keys(clearedRaidBosses).forEach((id) => {
      if (!clearedRaidBosses[id]) return;
      const m = /^raid_t(\d+)_w(\d+)$/.exec(id);
      if (!m) return;
      const t = parseInt(m[1], 10);
      const w = parseInt(m[2], 10) - 1;
      const boss = getRaidBossesForTier(t)[w];
      if (boss) add(boss.firstClearBonus.key, boss.firstClearBonus.val);
    });
  }
  if (Array.isArray(slottedRelics)) {
    slottedRelics.forEach((r) => {
      if (r && r.statKey) add(r.statKey, r.statVal || 0);
    });
  }
  return out;
}
