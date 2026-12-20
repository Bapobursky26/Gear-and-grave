import type { ElementType, EnemySpriteKey } from './enemyDefs';
import type { RegionId } from './campaignRegions';

/* ============================================================================
   1. SET PIECES (8 POST-CAMPAIGN SLOTS + MIX-AND-MATCH 2 / 4 / 6 / 8 BONUSES)
   ============================================================================ */

export type SetSlotId =
  | 'wrist1'
  | 'wrist2'
  | 'ear1'
  | 'ear2'
  | 'lantern'
  | 'watch'
  | 'brooch'
  | 'talisman';

export type SetId =
  | 'ashen_sovereign'
  | 'chronoweaver'
  | 'abyssal_bulwark'
  | 'eclipse_stalker'
  | 'entropy_conduit'
  | 'cinder_wraith'
  | 'astral_cartographer'
  | 'sanguine_lord'
  | 'iron_leviathan';

export interface SetSlotDef {
  id: SetSlotId;
  label: string;
  short: string;
  implicitKey: string;
  implicitLabel: string;
  implicitRange: [number, number];
  svg: string;
}

export interface SetBonusTier {
  pieces: 2 | 4 | 6 | 8;
  label: string;
  effects: Record<string, number>;
}

export interface ItemSetDef {
  id: SetId;
  name: string;
  shortName: string;
  color: string;
  theme: string;
  bonuses: SetBonusTier[];
}

export interface SetPieceItem {
  id: string;
  setId: SetId;
  slot: SetSlotId;
  name: string;
  ilvl: number;
  implicit: [string, number, string];
  mods: [string, number, string][];
}

export const SET_SLOTS: SetSlotDef[] = [
  {
    id: 'wrist1',
    label: 'Left Wrist',
    short: 'Wrist L',
    implicitKey: 'haste',
    implicitLabel: '% Attack Speed',
    implicitRange: [4, 9],
    svg: '<ellipse cx="12" cy="12" rx="7" ry="4.5" fill="none" stroke="CURRENT" stroke-width="2.6"/><circle cx="12" cy="7.5" r="1.8" fill="#eef0f7"/>'
  },
  {
    id: 'wrist2',
    label: 'Right Wrist',
    short: 'Wrist R',
    implicitKey: 'physDmgPct',
    implicitLabel: '% Physical Damage',
    implicitRange: [6, 14],
    svg: '<ellipse cx="12" cy="12" rx="7" ry="4.5" fill="none" stroke="CURRENT" stroke-width="2.6"/><rect x="10.2" y="6.2" width="3.6" height="2.6" fill="#f2c14e"/>'
  },
  {
    id: 'ear1',
    label: 'Left Ear',
    short: 'Ear L',
    implicitKey: 'crit',
    implicitLabel: '% Increased Crit Chance',
    implicitRange: [8, 18],
    svg: '<path d="M12 4C15 4 16 7 14 9L12 11" fill="none" stroke="#f2c14e" stroke-width="1.6"/><polygon points="12,10 15.5,15 12,20 8.5,15" fill="CURRENT" stroke="#eef0f7" stroke-width="1"/>'
  },
  {
    id: 'ear2',
    label: 'Right Ear',
    short: 'Ear R',
    implicitKey: 'elem',
    implicitLabel: '% Elemental Damage',
    implicitRange: [6, 14],
    svg: '<path d="M12 4C9 4 8 7 10 9L12 11" fill="none" stroke="#f2c14e" stroke-width="1.6"/><circle cx="12" cy="15.5" r="4" fill="CURRENT" stroke="#eef0f7" stroke-width="1"/>'
  },
  {
    id: 'lantern',
    label: 'Lantern',
    short: 'Lantern',
    implicitKey: 'aoePct',
    implicitLabel: '% Skill AoE Radius',
    implicitRange: [6, 14],
    svg: '<path d="M9 5H15M10 5L8 9V17L10 19H14L16 17V9L14 5" fill="none" stroke="#cfd6eb" stroke-width="1.5"/><rect x="9.5" y="10" width="5" height="6.5" fill="CURRENT" opacity="0.9"/><circle cx="12" cy="13" r="1.5" fill="#fff"/>'
  },
  {
    id: 'watch',
    label: 'Watch',
    short: 'Watch',
    implicitKey: 'cdr',
    implicitLabel: '% Skill Cooldown Recovery',
    implicitRange: [4, 10],
    svg: '<circle cx="12" cy="13" r="6.5" fill="#1b2030" stroke="CURRENT" stroke-width="2"/><path d="M10 4H14M12 4V6.5M12 13V9.5M12 13L15 14.5" stroke="#f2c14e" stroke-width="1.6" stroke-linecap="round"/>'
  },
  {
    id: 'brooch',
    label: 'Brooch',
    short: 'Brooch',
    implicitKey: 'maxLifePct',
    implicitLabel: '% Max Life',
    implicitRange: [5, 12],
    svg: '<polygon points="12,4 19,12 12,20 5,12" fill="#22283a" stroke="#f2c14e" stroke-width="1.6"/><polygon points="12,7.5 15.5,12 12,16.5 8.5,12" fill="CURRENT"/>'
  },
  {
    id: 'talisman',
    label: 'Talisman',
    short: 'Talisman',
    implicitKey: 'skillDmgPct',
    implicitLabel: '% Active Skill Damage',
    implicitRange: [6, 15],
    svg: '<circle cx="12" cy="12" r="7" fill="none" stroke="CURRENT" stroke-width="1.8"/><polygon points="12,5.5 16.5,15.5 7.5,15.5" fill="none" stroke="#f2c14e" stroke-width="1.4"/><circle cx="12" cy="12.5" r="2" fill="CURRENT"/>'
  }
];

export const SET_SLOT_BY_ID: Record<SetSlotId, SetSlotDef> = SET_SLOTS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<SetSlotId, SetSlotDef>
);

export const ITEM_SETS: Record<SetId, ItemSetDef> = {
  ashen_sovereign: {
    id: 'ashen_sovereign',
    name: 'Ashen Sovereign',
    shortName: 'Ashen',
    color: '#ff7a3d',
    theme: 'Solar Crit & Burn Detonation',
    bonuses: [
      {
        pieces: 2,
        label: '+20% Elemental Damage · +12% Fire Res',
        effects: { elem: 20, resFire: 12 }
      },
      {
        pieces: 4,
        label: '+35% Crit Damage · +25% Burn Damage · Crits ignite nearby foes',
        effects: { critDmg: 35, burnPct: 25, burnCritBoom: 1 }
      },
      {
        pieces: 6,
        label: '+16% Attack Speed · +15% Skill CDR · +25% Active Skill Damage',
        effects: { haste: 16, cdr: 15, skillDmgPct: 25 }
      },
      {
        pieces: 8,
        label: '+45% Elemental & Fire Burn Damage · +35% Active Skill Damage · +20 Life on Kill',
        effects: { elem: 45, burnPct: 45, skillDmgPct: 35, onKill: 20 }
      }
    ]
  },
  chronoweaver: {
    id: 'chronoweaver',
    name: "Chronoweaver's Regalia",
    shortName: 'Chrono',
    color: '#7fe0ff',
    theme: 'Temporal Haste, Cooldowns & Double Strikes',
    bonuses: [
      {
        pieces: 2,
        label: '+10% Move Speed · +12% Skill Cooldown Recovery',
        effects: { move: 10, cdr: 12 }
      },
      {
        pieces: 4,
        label: '+18% Attack Speed · +25% Dodge Recovery',
        effects: { haste: 18, dodgeCd: 25 }
      },
      {
        pieces: 6,
        label: '+30% Active Skill Damage · Casting Skills grants +20% Haste & heals 8% Life',
        effects: { skillDmgPct: 30, skillHasteBuff: 1, skillHealPct: 8 }
      },
      {
        pieces: 8,
        label: '+25% Double-Hit Chance · +18% Evade Chance · +20% Skill CDR',
        effects: { doubleHitChance: 25, evadeChance: 18, cdr: 20 }
      }
    ]
  },
  abyssal_bulwark: {
    id: 'abyssal_bulwark',
    name: 'Abyssal Bulwark',
    shortName: 'Bulwark',
    color: '#54d17a',
    theme: 'Unbreakable Ward, Chaos Mitigation & Retaliation',
    bonuses: [
      {
        pieces: 2,
        label: '+18% Max Life · +30 Armor',
        effects: { maxLifePct: 18, armor: 30 }
      },
      {
        pieces: 4,
        label: '+8% Damage Reduction · +12% Chaos Resistance',
        effects: { dmgReduce: 8, resChaos: 12 }
      },
      {
        pieces: 6,
        label: '+2.5% Max Life Regen/sec · +150% Thorns Retaliation Blast · Freeze Immune',
        effects: { regenPct: 2.5, thornsPct: 150, freezeImmune: 1 }
      },
      {
        pieces: 8,
        label: '+30% Max Life · +15% All Elem Res · +10% Chaos Res · Diminished +1% Base Dmg per 140 Armor (max +40%)',
        effects: { maxLifePct: 30, resAll: 15, resChaos: 10, dmgPer12Armor: 1 }
      }
    ]
  },
  eclipse_stalker: {
    id: 'eclipse_stalker',
    name: 'Eclipse Stalker',
    shortName: 'Eclipse',
    color: '#ffe066',
    theme: 'Precision Volleys, Venom & Critical Mastery',
    bonuses: [
      {
        pieces: 2,
        label: '+20% Projectile Damage · +30% Increased Crit Chance',
        effects: { projPct: 20, crit: 30 }
      },
      {
        pieces: 4,
        label: '+1 Projectile Pierce · +30% Poison Damage · +12% Move Speed',
        effects: { bonusPierce: 1, poisonPct: 30, move: 12 }
      },
      {
        pieces: 6,
        label: '+45% Crit Damage · +25% Damage vs Poisoned & Chilled Foes',
        effects: { critDmg: 45, dmgVsPoisoned: 25, dmgVsChilled: 25 }
      },
      {
        pieces: 8,
        label: '+35% Projectile & Poison Damage · +20% Attack Speed · +3% Life Leech · Poison Spreads',
        effects: { projPct: 35, poisonPct: 35, haste: 20, leech: 3, spreadPoison: 1, poisonChance: 25 }
      }
    ]
  },
  entropy_conduit: {
    id: 'entropy_conduit',
    name: 'Entropy Conduit',
    shortName: 'Entropy',
    color: '#e056fd',
    theme: 'Arcane & Chaos Overload, Wide AoE & Chain Storms',
    bonuses: [
      {
        pieces: 2,
        label: '+22% Elemental Damage · +16% Skill AoE Radius',
        effects: { elem: 22, aoePct: 16 }
      },
      {
        pieces: 4,
        label: '+20% Rune Proc Chance · +12% Chaos Resistance · +15% Void Res',
        effects: { proc: 20, resChaos: 12, resVoid: 15 }
      },
      {
        pieces: 6,
        label: '+35% Active Skill Damage · 30% Chance on Hit to trigger Chain Lightning',
        effects: { skillDmgPct: 35, overloadProc: 30 }
      },
      {
        pieces: 8,
        label: '+50% Elemental Damage · +35% Crit Damage · +22% Skill CDR · DoTs Leech',
        effects: { elem: 50, critDmg: 35, cdr: 22, dotLeech: 1 }
      }
    ]
  },
  cinder_wraith: {
    id: 'cinder_wraith',
    name: 'Cinder Wraith Vestments',
    shortName: 'Wraith',
    color: '#ff9a47',
    theme: 'Dodge Blasts, Speed & Burning Phantoms',
    bonuses: [
      { pieces: 2, label: '+14% Move Speed · +25% Dodge Recovery', effects: { move: 14, dodgeCd: 25 } },
      { pieces: 4, label: 'Dodging (8s CD) triggers a 120% Shadow-Fire Blast · +30% Airborne Damage', effects: { dodgeBlast: 1, airPct: 30 } },
      { pieces: 6, label: 'Dodging (8s CD) grants guaranteed Crits & +30% Haste · +35% Burn Damage', effects: { shadowDance: 1, burnPct: 35 } },
      { pieces: 8, label: '+45% Crit Damage · +20% Evade Chance · +35% Airborne & Skill Damage', effects: { critDmg: 45, evadeChance: 20, airPct: 35, skillDmgPct: 35 } }
    ]
  },
  astral_cartographer: {
    id: 'astral_cartographer',
    name: "Cartographer's Astrolabe",
    shortName: 'Astral',
    color: '#60a5fa',
    theme: 'XP/Loot Fortune, Rune Storms & Skill Mastery',
    bonuses: [
      { pieces: 2, label: '+35% Bonus XP · +45% Gold Find · +15% Skill CDR', effects: { xpPct: 35, goldPct: 45, cdr: 15 } },
      { pieces: 4, label: '+25% Rune Proc Chance · +12% Elem Dmg per Socketed Rune', effects: { proc: 25, elemPerRune: 12 } },
      { pieces: 6, label: '+45% Active Skill Damage · +24% Skill AoE · +18% All Elem Res', effects: { skillDmgPct: 45, aoePct: 24, resAll: 18 } },
      { pieces: 8, label: '+50% Bonus XP · +40% Elemental & Skill Damage · +35% Crit Chance · +15% Chaos Res', effects: { xpPct: 50, elem: 40, skillDmgPct: 40, crit: 35, resChaos: 15 } }
    ]
  },
  sanguine_lord: {
    id: 'sanguine_lord',
    name: 'Sanguine Overlord',
    shortName: 'Sanguine',
    color: '#ff4d79',
    theme: 'Blood Leech, Max Life Scaling & Execution',
    bonuses: [
      { pieces: 2, label: '+22% Max Life · +3% Life Leech', effects: { maxLifePct: 22, leech: 3 } },
      { pieces: 4, label: '+35% Low-Life Execution Damage · DoTs Leech Life', effects: { wExec: 35, dotLeech: 1 } },
      { pieces: 6, label: '+1% Elemental Damage per 18 Max Life · +25 Life on Kill', effects: { elemPer18Life: 1, onKill: 25 } },
      { pieces: 8, label: '+35% Max Life · +55% Crit Damage · +4% Life Leech · +20% Haste', effects: { maxLifePct: 35, critDmg: 55, leech: 4, haste: 20 } }
    ]
  },
  iron_leviathan: {
    id: 'iron_leviathan',
    name: 'Iron Leviathan Plate',
    shortName: 'Leviathan',
    color: '#9aa8cc',
    theme: 'Colossal Armor, Two-Handed Might & Unstoppable Force',
    bonuses: [
      { pieces: 2, label: '+55 Armor · +22% Increased Armor', effects: { armor: 55, armorPct: 22 } },
      { pieces: 4, label: '+30% Two-Handed Damage · +18% Melee Damage · +8% DR', effects: { twoHandDmgPct: 30, meleeDmgPct: 18, dmgReduce: 8 } },
      { pieces: 6, label: '+35% Physical Damage · +16% Attack Speed · Freeze Immune', effects: { physDmgPct: 35, haste: 16, freezeImmune: 1 } },
      { pieces: 8, label: 'Diminished +1% Base Dmg per 140 Armor (max +40%) · +12% DR · +15% Chaos Res · +45% Crit Dmg', effects: { dmgPer12Armor: 1, dmgReduce: 12, resChaos: 15, critDmg: 45 } }
    ]
  }
};

export const SET_IDS: SetId[] = [
  'ashen_sovereign',
  'chronoweaver',
  'abyssal_bulwark',
  'eclipse_stalker',
  'entropy_conduit',
  'cinder_wraith',
  'astral_cartographer',
  'sanguine_lord',
  'iron_leviathan'
];

const SET_PIECE_MOD_POOL: [string, string, number, number][] = [
  ['crit', '% Increased Crit Chance', 8, 22],
  ['critDmg', '% Crit Damage', 8, 22],
  ['haste', '% Attack Speed', 3, 9],
  ['maxLifePct', '% Max Life', 4, 11],
  ['armorPct', '% Increased Armor', 6, 16],
  ['elem', '% Elemental Damage', 6, 15],
  ['physDmgPct', '% Physical Damage', 6, 15],
  ['skillDmgPct', '% Active Skill Damage', 6, 16],
  ['cdr', '% Skill Cooldown Recovery', 3, 9],
  ['move', '% Move Speed', 3, 8],
  ['aoePct', '% Skill AoE Radius', 5, 14],
  ['resAll', '% All Elemental Res', 4, 10],
  ['resChaos', '% Chaos Resistance', 4, 11],
  ['dmgReduce', '% Damage Reduction', 2, 5],
  ['leech', '% Life Leech', 1, 3],
  ['rarityLuck', '% Item Rarity Luck', 8, 20],
  ['goldPct', '% Gold Find', 10, 25],
  ['allStat', ' All Attributes', 2, 5]
];

const SET_SLOT_TITLES: Record<SetSlotId, string[]> = {
  wrist1: ['Left Vambrace', 'Left Manacle', 'Left Bracer'],
  wrist2: ['Right Vambrace', 'Right Shackles', 'Right Cuffs'],
  ear1: ['Left Stud', 'Left Drop', 'Left Loop'],
  ear2: ['Right Pendant', 'Right Crest', 'Right Sigil'],
  lantern: ['Lantern', 'Censer', 'Beacon'],
  watch: ['Chronometer', 'Pocket Watch', 'Sundial'],
  brooch: ['Brooch', 'Clasp', 'Medallion'],
  talisman: ['Talisman', 'Fetish', 'Relic']
};

function randInt(a: number, b: number) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

export function makeSetPiece(setId?: SetId, slot?: SetSlotId, ilvl = 100): SetPieceItem {
  const sid: SetId = setId && ITEM_SETS[setId] ? setId : SET_IDS[randInt(0, SET_IDS.length - 1)];
  const sl: SetSlotId = slot && SET_SLOT_BY_ID[slot] ? slot : SET_SLOTS[randInt(0, SET_SLOTS.length - 1)].id;
  const setDef = ITEM_SETS[sid];
  const slotDef = SET_SLOT_BY_ID[sl];
  const impVal = randInt(slotDef.implicitRange[0], slotDef.implicitRange[1]);

  const used = new Set<string>([slotDef.implicitKey]);
  const modCount = randInt(3, 4);
  const mods: [string, number, string][] = [];
  for (let i = 0; i < modCount; i++) {
    const avail = SET_PIECE_MOD_POOL.filter((m) => !used.has(m[0]));
    if (!avail.length) break;
    const m = avail[randInt(0, avail.length - 1)];
    used.add(m[0]);
    mods.push([m[0], randInt(m[2], m[3]), m[1]]);
  }
  const noun = SET_SLOT_TITLES[sl][randInt(0, SET_SLOT_TITLES[sl].length - 1)];
  return {
    id: 'sp_' + Math.random().toString(36).slice(2, 10),
    setId: sid,
    slot: sl,
    name: `${setDef.shortName} ${noun}`,
    ilvl,
    implicit: [slotDef.implicitKey, impVal, slotDef.implicitLabel],
    mods
  };
}

export function setPieceSVG(slot: SetSlotId, setId: SetId, px = 28): string {
  const sdef = SET_SLOT_BY_ID[slot];
  const col = ITEM_SETS[setId]?.color || '#f2c14e';
  const body = (sdef ? sdef.svg : '').replace(/CURRENT/g, col);
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" style="display:block;pointer-events:none">${body}</svg>`;
}

export interface EvaluatedSetBonuses {
  counts: Record<SetId, number>;
  activeTiers: { setId: SetId; setName: string; color: string; pieces: 2 | 4 | 6 | 8; label: string }[];
  totalEffects: Record<string, number>;
}

export function evaluateSetBonuses(setGear: Partial<Record<SetSlotId, SetPieceItem | null>> | undefined): EvaluatedSetBonuses {
  const counts: Record<SetId, number> = {
    ashen_sovereign: 0,
    chronoweaver: 0,
    abyssal_bulwark: 0,
    eclipse_stalker: 0,
    entropy_conduit: 0,
    cinder_wraith: 0,
    astral_cartographer: 0,
    sanguine_lord: 0,
    iron_leviathan: 0
  };
  const totalEffects: Record<string, number> = {};
  const activeTiers: EvaluatedSetBonuses['activeTiers'] = [];

  if (!setGear) return { counts, activeTiers, totalEffects };

  const addEff = (k: string, v: number) => {
    totalEffects[k] = (totalEffects[k] || 0) + v;
  };

  SET_SLOTS.forEach((sl) => {
    const it = setGear[sl.id];
    if (!it || !ITEM_SETS[it.setId]) return;
    counts[it.setId]++;
    if (it.implicit) addEff(it.implicit[0], it.implicit[1]);
    (it.mods || []).forEach((m) => addEff(m[0], m[1]));
  });

  SET_IDS.forEach((sid) => {
    const cnt = counts[sid];
    if (cnt < 2) return;
    const def = ITEM_SETS[sid];
    def.bonuses.forEach((b) => {
      if (cnt >= b.pieces) {
        activeTiers.push({
          setId: sid,
          setName: def.name,
          color: def.color,
          pieces: b.pieces,
          label: b.label
        });
        Object.keys(b.effects).forEach((k) => addEff(k, b.effects[k]));
      }
    });
  });

  return { counts, activeTiers, totalEffects };
}

/* ============================================================================
   2. 6-COLOR PINNACLE SHARDS & PRISMATIC CHARGED SHARDS
   Base Shards: 1–15% range | Prismatic Charged Shards: 15–30% range (much rarer)
   ============================================================================ */

export type ShardColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple';

export interface ShardStatOption {
  key: string;
  label: string;
}

export interface ShardColorDef {
  id: ShardColor;
  name: string;
  title: string;
  color: string;
  glow: string;
  stats: ShardStatOption[];
}

export interface ColorShardItem {
  id: string;
  color: ShardColor;
  prismatic: boolean;
  statKey: string;
  statLabel: string;
  val: number;
  name: string;
}

export const SHARD_COLOR_ORDER: ShardColor[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple'];

export const SHARD_COLORS: Record<ShardColor, ShardColorDef> = {
  red: {
    id: 'red',
    name: 'Red Shard',
    title: 'Crimson Fury',
    color: '#ff5d6c',
    glow: 'rgba(255,93,108,0.4)',
    stats: [
      { key: 'physDmgPct', label: '% Physical Damage' },
      { key: 'meleeDmgPct', label: '% Melee Damage' },
      { key: 'maxLifePct', label: '% Max Life' },
      { key: 'critDmg', label: '% Crit Damage' }
    ]
  },
  orange: {
    id: 'orange',
    name: 'Orange Shard',
    title: 'Solar Forge',
    color: '#ff9a47',
    glow: 'rgba(255,154,71,0.4)',
    stats: [
      { key: 'burnPct', label: '% Burn Damage' },
      { key: 'resFire', label: '% Fire Resistance' },
      { key: 'armorPct', label: '% Increased Armor' },
      { key: 'flaskPct', label: '% Flask Healing' },
      { key: 'dotTakenReducePct', label: '% Enemy DoT Mitigation' }
    ]
  },
  yellow: {
    id: 'yellow',
    name: 'Yellow Shard',
    title: 'Voltaic Spark',
    color: '#ffe066',
    glow: 'rgba(255,224,102,0.4)',
    stats: [
      { key: 'haste', label: '% Attack Speed' },
      { key: 'chainPct', label: '% Chain Lightning Damage' },
      { key: 'resLight', label: '% Lightning Resistance' },
      { key: 'crit', label: '% Increased Crit Chance' }
    ]
  },
  green: {
    id: 'green',
    name: 'Green Shard',
    title: 'Verdant Gale',
    color: '#54d17a',
    glow: 'rgba(84,209,122,0.4)',
    stats: [
      { key: 'move', label: '% Move Speed' },
      { key: 'projPct', label: '% Projectile Damage' },
      { key: 'poisonPct', label: '% Poison Damage' },
      { key: 'evadeChance', label: '% Evade Chance' }
    ]
  },
  blue: {
    id: 'blue',
    name: 'Blue Shard',
    title: 'Glacial Aether',
    color: '#60a5fa',
    glow: 'rgba(96,165,250,0.4)',
    stats: [
      { key: 'elem', label: '% Elemental Damage' },
      { key: 'cdr', label: '% Skill Cooldown Recovery' },
      { key: 'resCold', label: '% Cold Resistance' },
      { key: 'aoePct', label: '% Skill AoE Radius' }
    ]
  },
  purple: {
    id: 'purple',
    name: 'Purple Shard',
    title: 'Void Entropy',
    color: '#c084fc',
    glow: 'rgba(192,132,252,0.4)',
    stats: [
      { key: 'resChaos', label: '% Chaos Resistance' },
      { key: 'skillDmgPct', label: '% Active Skill Damage' },
      { key: 'resVoid', label: '% Void Resistance' },
      { key: 'critDmg', label: '% Crit Damage' },
      { key: 'ailmentDurReducePct', label: '% Enemy Ailment Duration Reduction' }
    ]
  }
};

export function rollColorShard(color?: ShardColor, prismatic = false): ColorShardItem {
  const col: ShardColor =
    color && SHARD_COLORS[color] ? color : SHARD_COLOR_ORDER[randInt(0, SHARD_COLOR_ORDER.length - 1)];
  const def = SHARD_COLORS[col];
  const st = def.stats[randInt(0, def.stats.length - 1)];
  const val = prismatic ? randInt(15, 30) : randInt(1, 15);
  return {
    id: 'sh_' + Math.random().toString(36).slice(2, 10),
    color: col,
    prismatic,
    statKey: st.key,
    statLabel: st.label,
    val,
    name: prismatic ? `Prismatic Charged ${def.name}` : def.name
  };
}

export function shardSVG(color: ShardColor, prismatic: boolean, px = 22): string {
  const def = SHARD_COLORS[color] || SHARD_COLORS.red;
  const stroke = prismatic ? '#ffffff' : '#cfd6eb';
  const ring = prismatic
    ? `<polygon points="12,1 20,12 12,23 4,12" fill="none" stroke="#ffe066" stroke-width="1.2" stroke-dasharray="2 1.5"/>`
    : '';
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" style="display:block;pointer-events:none">${ring}<polygon points="12,3 18,12 12,21 6,12" fill="${def.color}" stroke="${stroke}" stroke-width="${prismatic ? '1.8' : '1.2'}"/><polygon points="12,6 15,12 12,18 9,12" fill="#ffffff" opacity="${prismatic ? '0.55' : '0.28'}"/></svg>`;
}

export function aggregateEquippedShards(eqShards: (ColorShardItem | null)[] | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!Array.isArray(eqShards)) return out;
  eqShards.forEach((sh) => {
    if (!sh || !sh.statKey) return;
    out[sh.statKey] = (out[sh.statKey] || 0) + (sh.val || 0);
  });
  return out;
}

/* ============================================================================
   3. PINNACLE BOSSES & PINNACLE-EXCLUSIVE UNIQUE WEAPONS (<= 5% DROP CHANCE)
   ============================================================================ */

export interface PinnacleUniqueDef {
  base: string;
  req: number;
  dmg: [number, number];
  name: string;
  u: string;
  pinnacleBossId: string;
  pinnacleOnly: true;
  text: string;
  mods: [string, number, number][];
}

export interface PinnacleBossDef {
  id: string;
  name: string;
  title: string;
  region: RegionId;
  areaLvl: number;
  depth: number;
  elem: ElementType;
  elemRatio: number;
  hp: number;
  dmg: number;
  w: number;
  h: number;
  spr: EnemySpriteKey;
  color: string;
  moves: string[];
  uniqueDropChance: number; // Strictly <= 0.05 (5% or less)
  prismaticShardChance: number; // Significantly lower than base shards
  favoredColors: ShardColor[];
  favoredSets: SetId[];
  exclusiveUnique: PinnacleUniqueDef;
  lore: string;
}

export const PINNACLE_BOSSES: PinnacleBossDef[] = [
  {
    id: 'pinnacle_vaelor',
    name: 'VAELOR, WARDEN OF WAX & RUST',
    title: 'Warden of the Overflow · Valve Furnace',
    region: 'obsidian_vault',
    areaLvl: 100,
    depth: 22,
    elem: 'fire',
    elemRatio: 0.9,
    hp: 48000,
    dmg: 86,
    w: 44,
    h: 64,
    spr: 'colossus',
    color: '#ff6b3d',
    moves: ['solar_cleave', 'cinder_rain', 'anvil_drop', 'furnace_sweep', 'molten_wall', 'crucible_nova'],
    uniqueDropChance: 0.045,
    prismaticShardChance: 0.12,
    favoredColors: ['red', 'orange'],
    favoredSets: ['ashen_sovereign', 'abyssal_bulwark'],
    exclusiveUnique: {
      base: 'greatsword',
      req: 100,
      dmg: [340, 430],
      name: 'Sunreaver, Edge of Extinction',
      u: 'sunreaver',
      pinnacleBossId: 'pinnacle_vaelor',
      pinnacleOnly: true,
      text: 'Pinnacle Exclusive · Swings call down Solar Pillars & scorching flame waves that always Burn. Burning foes detonate on death for 240% Solar damage. +165% Crit Damage & +45% Fire AoE.',
      mods: [
        ['wPct', 120, 165],
        ['wElemFlat', 75, 115],
        ['wCritDmg', 95, 145]
      ]
    },
    lore: 'A feral Wright tap-warden fused with melted Wax and Rust Rain, endlessly stoking the cracked sky-valves.'
  },
  {
    id: 'pinnacle_nyxara',
    name: 'NYXARA, WARDEN OF GLASS & INK',
    title: 'Warden of the Overflow · Fractured Archive',
    region: 'sunken_aqueduct',
    areaLvl: 102,
    depth: 24,
    elem: 'cold',
    elemRatio: 0.92,
    hp: 45000,
    dmg: 90,
    w: 38,
    h: 58,
    spr: 'valkyrie',
    color: '#7fe0ff',
    moves: ['rift_barrage', 'frost_prism', 'starless_dash', 'ink_geyser', 'mirror_waltz', 'glass_curtain'],
    uniqueDropChance: 0.04,
    prismaticShardChance: 0.12,
    favoredColors: ['green', 'blue'],
    favoredSets: ['eclipse_stalker', 'chronoweaver'],
    exclusiveUnique: {
      base: 'heavybow',
      req: 100,
      dmg: [295, 380],
      name: 'Eclipsefeather, Bow of the Rift',
      u: 'eclipsefeather',
      pinnacleBossId: 'pinnacle_nyxara',
      pinnacleOnly: true,
      text: 'Pinnacle Exclusive · Fires 7 piercing prism-frost arrows that Chill & fork Void-Lightning across 3 foes. +90% Far-Shot Damage, +42% Attack Speed & +30% Crit Chance.',
      mods: [
        ['wPct', 110, 155],
        ['wHaste', 32, 46],
        ['wCrit', 55, 85]
      ]
    },
    lore: 'Born where Glass Rain shattered the Black Archive; she threads freezing light through living Wright script.'
  },
  {
    id: 'pinnacle_malakor',
    name: 'MALAKOR, ECHO OF THE HUSH',
    title: 'Keeper’s Echo · The Soundless Choir',
    region: 'elder_sanctum',
    areaLvl: 104,
    depth: 26,
    elem: 'chaos',
    elemRatio: 0.95,
    hp: 54000,
    dmg: 95,
    w: 40,
    h: 60,
    spr: 'reaper',
    color: '#e056fd',
    moves: ['entropy_beams', 'singularity_pull', 'blight_eruption', 'hush_curtain', 'void_cross_beam', 'reality_rend'],
    uniqueDropChance: 0.035,
    prismaticShardChance: 0.14,
    favoredColors: ['purple', 'blue'],
    favoredSets: ['entropy_conduit', 'abyssal_bulwark'],
    exclusiveUnique: {
      base: 'staff',
      req: 100,
      dmg: [315, 405],
      name: 'Catalyst of Unmaking',
      u: 'unmaking',
      pinnacleBossId: 'pinnacle_malakor',
      pinnacleOnly: true,
      text: 'Pinnacle Exclusive · Spells gain +65% AoE, +80% Active Skill Damage, detonate Abyssal Chaos Runes on every hit, and Leech 6% Life from all spell damage.',
      mods: [
        ['wElemFlat', 90, 135],
        ['wElemPct', 95, 140],
        ['wCrit', 55, 85]
      ]
    },
    lore: 'An echo of the Keeper condensed in the Quiet, unraveling Residue and sound alike into raw Chaos.'
  },
  {
    id: 'pinnacle_aurelius',
    name: 'AURELIUS, PRIME ECHO OF THE KEEPER',
    title: 'Final Tier · Echo of the Last Wright',
    region: 'ashen_citadel',
    areaLvl: 105,
    depth: 28,
    elem: 'light',
    elemRatio: 0.9,
    hp: 62000,
    dmg: 100,
    w: 40,
    h: 60,
    spr: 'arcmage',
    color: '#ffe066',
    moves: ['chrono_slash', 'clockwork_ring', 'time_fracture', 'pendulum_sweep', 'echo_barrage', 'cistern_laser_grid'],
    uniqueDropChance: 0.035,
    prismaticShardChance: 0.15,
    favoredColors: ['yellow', 'red'],
    favoredSets: ['chronoweaver', 'ashen_sovereign'],
    exclusiveUnique: {
      base: 'sword',
      req: 100,
      dmg: [275, 355],
      name: 'Tempus Fang, Blade of Borrowed Time',
      u: 'tempusfang',
      pinnacleBossId: 'pinnacle_aurelius',
      pinnacleOnly: true,
      text: 'Pinnacle Exclusive · 65% Double-Hit Chance, unleashes golden Chrono-Blade waves & Time-Fracture rings on every swing. +42% Skill CDR & +28% Move Speed.',
      mods: [
        ['wPct', 105, 150],
        ['wHaste', 34, 48],
        ['wCritDmg', 80, 120]
      ]
    },
    lore: 'The Wrights’ final failsafe suspended beneath the broken Cistern Floor, executing the cleansing schedule forever.'
  },
  {
    id: 'pinnacle_vexarion',
    name: 'VEXARION, SHEPHERD OF THE HOLLOW',
    title: 'Warden of the Overflow · Soul Cistern',
    region: 'thornmire',
    areaLvl: 103,
    depth: 25,
    elem: 'chaos',
    elemRatio: 0.92,
    hp: 52000,
    dmg: 92,
    w: 40,
    h: 62,
    spr: 'necro',
    color: '#c98aff',
    moves: ['soul_urn_summon', 'shepherd_reap', 'wraith_choir', 'cistern_toll', 'soul_wall', 'grave_tether'],
    uniqueDropChance: 0.04,
    prismaticShardChance: 0.14,
    favoredColors: ['purple', 'blue'],
    favoredSets: ['entropy_conduit', 'chronoweaver'],
    exclusiveUnique: {
      base: 'sceptre_hollow',
      req: 100,
      dmg: [265, 345],
      name: 'Hollowbell, Sceptre of the Cistern',
      u: 'hollowbell',
      pinnacleBossId: 'pinnacle_vexarion',
      pinnacleOnly: true,
      text: 'Pinnacle Exclusive Sceptre · +4 Max Minions, +165% Minion Damage, +40% Minion Speed, +60 Max Essence & Minions unleash Abyssal Choir shockwaves on crit!',
      mods: [
        ['minionDmgPct', 120, 175],
        ['maxMinions', 3, 4],
        ['essenceFlat', 45, 65]
      ]
    },
    lore: 'The Wright who tried to bottle the souls of Dry Harbor inside a gilded cistern—now he shepherds an endless choir of hollow echoes.'
  }
];

export const PINNACLE_BOSS_BY_ID: Record<string, PinnacleBossDef> = PINNACLE_BOSSES.reduce(
  (acc, b) => {
    acc[b.id] = b;
    return acc;
  },
  {} as Record<string, PinnacleBossDef>
);

export const PINNACLE_UNIQUES: PinnacleUniqueDef[] = PINNACLE_BOSSES.map((b) => b.exclusiveUnique);

/* ============================================================================
   4. QUICK CLASS TESTER BUILD RECIPES (WARRIOR, RANGER, MAGE)
   Each tester spends real connected Skill Web nodes, Ascendancy points,
   class-appropriate weapon-compatible Skill Gems, and compatible Support Gems.
   ============================================================================ */

export interface ClassTesterBuild {
  cls: 'melee' | 'ranger' | 'mage' | 'summoner' | 'thief' | 'gunblade' | 'spellblade';
  title: string;
  archetype: string;
  ascId: string;
  ascNodes: string[];
  mainBase: (lvl: number) => string;
  offBase: (lvl: number) => string | null;
  targetWebNodes: string[];
  skills: {
    id: string;
    fallbackId: string;
    supports: string[];
  }[];
  runes: string[];
  starterSet: SetId;
  starterShards: ShardColor[];
}

export const CLASS_TESTER_BUILDS: Record<'melee' | 'ranger' | 'mage' | 'summoner' | 'thief' | 'gunblade' | 'spellblade', ClassTesterBuild> = {
  melee: {
    cls: 'melee',
    title: 'Warrior · Crimson Berserker',
    archetype: 'Melee Cleave / Slam Crit Bruiser',
    ascId: 'berserker',
    ascNodes: ['asc_ber_1', 'asc_ber_2', 'asc_ber_3', 'asc_ber_4'],
    mainBase: (lvl) => (lvl >= 55 ? 'greatsword' : lvl >= 25 ? 'longsword' : 'sword'),
    offBase: (lvl) => (lvl >= 55 ? null : 'shield'),
    targetWebNodes: [
      'cl_life_m',
      'cl_plate_m',
      'cl_crush_m',
      'cl_warlord_m',
      'cl_2h_m',
      'cl_leech_m',
      'cl_gladiator_m',
      'cl_heavy_impact_m',
      'cl_blood_iron_m',
      'cl_bastion_armor_m',
      'cl_thorns_m',
      'cl_fire_m',
      'ks_titans_grip',
      'ks_crimson_reaper',
      'ks_warlord_banner',
      'cl_blade_dancer_m',
      'cl_sanctified_ward_m'
    ],
    skills: [
      { id: 'cataclysm', fallbackId: 'cleave', supports: ['sup_inc_aoe', 'sup_brutality', 'sup_multistrike'] },
      { id: 'earthshatter', fallbackId: 'slam', supports: ['sup_conc', 'sup_crit_dmg', 'sup_leech'] },
      { id: 'warcry', fallbackId: 'warcry', supports: ['sup_swift', 'sup_inc_aoe', 'sup_cull'] }
    ],
    runes: ['blood', 'fire', 'storm'],
    starterSet: 'ashen_sovereign',
    starterShards: ['red', 'orange', 'yellow']
  },
  ranger: {
    cls: 'ranger',
    title: 'Ranger · Deadeye Volley',
    archetype: 'Piercing Crit Bow & Poison Barrage',
    ascId: 'deadeye',
    ascNodes: ['asc_dea_1', 'asc_dea_2', 'asc_dea_3', 'asc_dea_4'],
    mainBase: (lvl) => (lvl >= 55 ? 'heavybow' : lvl >= 22 ? 'bow' : 'shortbow'),
    offBase: () => 'quiver',
    targetWebNodes: [
      'cl_bow_m',
      'cl_quiver_m',
      'cl_crit_m',
      'cl_wind_m',
      'cl_tempo_m',
      'cl_boots_m',
      'cl_rapid_volley_m',
      'cl_evasion_wind_m',
      'cl_venom_m',
      'cl_shadow_edge_m',
      'cl_rings_m',
      'ks_wind_dancer',
      'ks_deadeye_focus',
      'ks_double_echo',
      'cl_alch_trickster_m',
      'cl_life_m'
    ],
    skills: [
      { id: 'astral_barrage', fallbackId: 'volley', supports: ['sup_gmp', 'sup_pierce', 'sup_crit_dmg'] },
      { id: 'rain_of_arrows', fallbackId: 'ricochet', supports: ['sup_inc_aoe', 'sup_added_cold', 'sup_cull'] },
      { id: 'puncture', fallbackId: 'shadowstep', supports: ['sup_chain', 'sup_added_chaos', 'sup_swift'] }
    ],
    runes: ['venom', 'frost', 'storm'],
    starterSet: 'eclipse_stalker',
    starterShards: ['green', 'yellow', 'purple']
  },
  mage: {
    cls: 'mage',
    title: 'Mage · Storm & Entropy Weaver',
    archetype: 'Elemental / Chaos Spell Echo Caster',
    ascId: 'elementalist',
    ascNodes: ['asc_ele_1', 'asc_ele_2', 'asc_ele_3', 'asc_ele_4'],
    mainBase: (lvl) => (lvl >= 45 ? 'staff' : 'wand'),
    offBase: (lvl) => (lvl >= 45 ? null : 'focus'),
    targetWebNodes: [
      'cl_wandstaff_m',
      'cl_storm_m',
      'cl_frost_m',
      'cl_grimoire_m',
      'cl_runes_m',
      'cl_arcane_tempo_m',
      'cl_elem_mastery_m',
      'cl_fire_m',
      'cl_sanctified_ward_m',
      'cl_crit_m',
      'ks_archmage_echo',
      'ks_storm_caller',
      'ks_arcane_battery',
      'cl_gold_fortune_m',
      'cl_life_m'
    ],
    skills: [
      { id: 'void_singularity', fallbackId: 'nova', supports: ['sup_spell_echo', 'sup_inc_aoe', 'sup_added_chaos'] },
      { id: 'hexblast', fallbackId: 'bolt', supports: ['sup_chain', 'sup_added_light', 'sup_crit_dmg'] },
      { id: 'blight_orb', fallbackId: 'frost_lance', supports: ['sup_gmp', 'sup_pierce', 'sup_swift'] }
    ],
    runes: ['fire', 'storm', 'frost'],
    starterSet: 'entropy_conduit',
    starterShards: ['blue', 'purple', 'orange']
  },
  summoner: {
    cls: 'summoner',
    title: 'Summoner · Hollow Shepherd',
    archetype: 'Essence Minion Army & Energy Shield Sovereign',
    ascId: 'necrolord',
    ascNodes: ['asc_nec_1', 'asc_nec_2', 'asc_nec_3', 'asc_nec_4'],
    mainBase: (lvl) => (lvl >= 58 ? 'sceptre_hollow' : lvl >= 38 ? 'sceptre_tallow' : lvl >= 16 ? 'sceptre_prism' : 'sceptre_bone'),
    offBase: (lvl) => (lvl >= 52 ? 'ball_abyss' : lvl >= 32 ? 'ball_tallow' : lvl >= 16 ? 'ball_ink' : 'ball_glass'),
    targetWebNodes: [
      'cl_minion_core_m',
      'cl_essence_well_m',
      'cl_es_ward_m',
      'cl_minion_haste_m',
      'cl_aura_sovereign_m',
      'cl_es_recharge_m',
      'cl_minion_titan_m',
      'cl_spirit_pact_m',
      'ks_hollow_shepherd',
      'ks_aether_aegis',
      'cl_sanctified_ward_m',
      'cl_life_m'
    ],
    skills: [
      { id: 'sovereign_apotheosis', fallbackId: 'summon_swarm', supports: ['sup_minion_fury', 'sup_feeding_frenzy', 'sup_deathmark'] },
      { id: 'minion_detonate', fallbackId: 'convocation', supports: ['sup_inc_aoe', 'sup_elemental_army', 'sup_spectral_leech'] },
      { id: 'spectral_legion', fallbackId: 'bone_offering', supports: ['sup_swift', 'sup_awakened_minion', 'sup_empower'] }
    ],
    runes: ['storm', 'frost', 'blood'],
    starterSet: 'entropy_conduit',
    starterShards: ['purple', 'blue', 'yellow']
  },
  thief: {
    cls: 'thief',
    title: 'Thief · Nightblade / Arbalest',
    archetype: 'Dual-Wield Crit Assassin & Crossbow Specialist',
    ascId: 'nightblade',
    ascNodes: ['asc_nig_1', 'asc_nig_2', 'asc_nig_3', 'asc_nig_4'],
    mainBase: (lvl) => (lvl >= 42 ? 'kukri' : lvl >= 24 ? 'kris' : lvl >= 12 ? 'stiletto' : 'scimitar'),
    offBase: (lvl) => (lvl >= 24 ? 'cutlass' : 'dagger'),
    targetWebNodes: [
      'exp_dagger_1_m',
      'exp_scimitar_1_m',
      'exp_xbow_1_m',
      'exp_evasion_1_m',
      'exp_poison_1_m',
      'cl_crit_m',
      'cl_wind_m',
      'cl_tempo_m',
      'cl_evasion_wind_m',
      'cl_shadow_edge_m',
      'cl_venom_m',
      'ks_wind_dancer',
      'ks_double_echo',
      'cl_life_m'
    ],
    skills: [
      { id: 'shadow_clone_barrage', fallbackId: 'shadow_stab', supports: ['sup_crit_dmg', 'sup_multistrike', 'sup_cull'] },
      { id: 'phantom_blades', fallbackId: 'fan_of_knives', supports: ['sup_gmp', 'sup_pierce', 'sup_added_chaos'] },
      { id: 'smoke_bomb', fallbackId: 'scimitar_whirl', supports: ['sup_inc_aoe', 'sup_swift', 'sup_leech'] }
    ],
    runes: ['venom', 'phantom', 'void_eye'],
    starterSet: 'eclipse_stalker',
    starterShards: ['green', 'purple', 'yellow']
  },
  gunblade: {
    cls: 'gunblade',
    title: 'Gunblade · Powderwright Breacher',
    archetype: 'Blade-to-Gun Chamber Striker & Explosive Salvo',
    ascId: 'powderwright',
    ascNodes: ['asc_pow_1', 'asc_pow_2', 'asc_pow_3', 'asc_pow_4'],
    mainBase: (lvl) => (lvl >= 55 ? 'shotgunblade' : lvl >= 25 ? 'rifleblade' : 'pistolblade'),
    offBase: (lvl) => (lvl >= 25 ? null : 'ammo_incendiary'),
    targetWebNodes: [
      'cl_gb_chamber_m',
      'cl_gb_caliber_m',
      'cl_gb_buckshot_m',
      'ks_gunblade_overclock',
      'cl_crit_m',
      'cl_tempo_m',
      'cl_gladiator_m',
      'cl_leech_m',
      'cl_life_m'
    ],
    skills: [
      { id: 'caliber_execution', fallbackId: 'trigger_slash', supports: ['sup_crit_dmg', 'sup_inc_aoe', 'sup_cull'] },
      { id: 'salvo_overdrive', fallbackId: 'trigger_slash', supports: ['sup_gmp', 'sup_pierce', 'sup_multistrike'] },
      { id: 'recoil_vault', fallbackId: 'recoil_vault', supports: ['sup_swift', 'sup_inc_aoe', 'sup_leech'] }
    ],
    runes: ['fire', 'storm', 'blood'],
    starterSet: 'ashen_sovereign',
    starterShards: ['red', 'orange', 'yellow']
  },
  spellblade: {
    cls: 'spellblade',
    title: 'Spellblade · Aether Archon',
    archetype: 'Fused Spell-Steel Weaver & Orbiting Astral Arsenal',
    ascId: 'aether_archon',
    ascNodes: ['asc_sba_1', 'asc_sba_2', 'asc_sba_3', 'asc_sba_4'],
    mainBase: (lvl) => (lvl >= 60 ? 'staffblade' : lvl >= 32 ? 'tomeblade' : 'wandblade'),
    offBase: (lvl) => (lvl >= 32 ? null : 'spell_sigil'),
    targetWebNodes: [
      'cl_sb_origin_weave_m',
      'cl_sb_swift_weave_m',
      'cl_sb_heavy_arcana_m',
      'cl_sb_runeforge_aegis_m',
      'cl_sb_prism_strike_m',
      'cl_sb_chrono_tempo_m',
      'cl_sb_aether_siphon_m',
      'ks_spellweave_singularity',
      'ks_arcane_blade_unity'
    ],
    skills: [
      { id: 'starfall_execution', fallbackId: 'aether_cleave', supports: ['sup_crit_dmg', 'sup_inc_aoe', 'sup_cull'] },
      { id: 'astral_cross', fallbackId: 'spellstrike_nova', supports: ['sup_added_light', 'sup_swift', 'sup_multistrike'] },
      { id: 'mana_overdrive', fallbackId: 'prism_ward', supports: ['sup_swift', 'sup_inc_aoe', 'sup_leech'] }
    ],
    runes: ['storm', 'frost', 'fire'],
    starterSet: 'entropy_conduit',
    starterShards: ['blue', 'purple', 'yellow']
  }
};
