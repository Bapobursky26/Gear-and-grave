/* eslint-disable @typescript-eslint/no-explicit-any */

export interface SpiteNode {
  id: string;
  name: string;
  kind: 'core' | 'minor' | 'major' | 'apex';
  branch: 'core' | 'offense' | 'bastion' | 'avarice' | 'legacy';
  cost: number;
  x: number;
  y: number;
  desc: string;
  effects: Record<string, number>;
}

export interface SpiteWebData {
  nodes: SpiteNode[];
  byId: Record<string, SpiteNode>;
  edges: [string, string][];
  adj: Record<string, string[]>;
}

function buildSpiteWeb(): SpiteWebData {
  const nodes: SpiteNode[] = [];
  const byId: Record<string, SpiteNode> = {};
  const edges: [string, string][] = [];
  const adj: Record<string, string[]> = {};

  function add(n: SpiteNode) {
    n.x = Math.round(n.x);
    n.y = Math.round(n.y);
    nodes.push(n);
    byId[n.id] = n;
    adj[n.id] = [];
  }
  function link(a: string, b: string) {
    if (!byId[a] || !byId[b] || a === b) return;
    if (adj[a].indexOf(b) >= 0) return;
    edges.push([a, b]);
    adj[a].push(b);
    adj[b].push(a);
  }
  function polar(deg: number, r: number) {
    const rad = (deg * Math.PI) / 180;
    return { x: Math.cos(rad) * r, y: Math.sin(rad) * r };
  }

  add({
    id: 'spite_core',
    name: 'Altar of Spite',
    kind: 'core',
    branch: 'core',
    cost: 0,
    x: 0,
    y: 0,
    desc: 'Eternal Grave Pact · Unlocks permanent upgrades shared across every character slot. +5 Max Life, +5% Spite Harvest.',
    effects: { maxLife: 5, spiteGainPct: 5 }
  });

  const defs: {
    id: string;
    name: string;
    kind: 'minor' | 'major' | 'apex';
    branch: 'offense' | 'bastion' | 'avarice' | 'legacy';
    cost: number;
    deg: number;
    r: number;
    desc: string;
    effects: Record<string, number>;
    links: string[];
  }[] = [
    // ================= OFFENSE BRANCH (Left / 180 deg) =================
    {
      id: 'sp_off_1',
      name: 'Bitter Edge',
      kind: 'minor',
      branch: 'offense',
      cost: 15,
      deg: 180,
      r: 110,
      desc: '+6% Physical & Elemental Damage',
      effects: { physDmgPct: 6, elem: 6 },
      links: ['spite_core']
    },
    {
      id: 'sp_off_2a',
      name: 'Whetstone Malice',
      kind: 'minor',
      branch: 'offense',
      cost: 30,
      deg: 152,
      r: 205,
      desc: '+10% Increased Crit Chance (scales off Weapon Base Crit)',
      effects: { crit: 10 },
      links: ['sp_off_1']
    },
    {
      id: 'sp_off_2b',
      name: 'Relentless Tempo',
      kind: 'minor',
      branch: 'offense',
      cost: 30,
      deg: 208,
      r: 205,
      desc: '+4% Attack Speed',
      effects: { haste: 4 },
      links: ['sp_off_1']
    },
    {
      id: 'sp_off_3',
      name: 'Executioner Prowess',
      kind: 'major',
      branch: 'offense',
      cost: 65,
      deg: 180,
      r: 295,
      desc: '+10% Physical & Elemental Damage, +20% Crit Damage',
      effects: { physDmgPct: 10, elem: 10, critDmg: 20 },
      links: ['sp_off_2a', 'sp_off_2b']
    },
    {
      id: 'sp_off_apex',
      name: 'APEX: Wrath Beyond Death',
      kind: 'apex',
      branch: 'offense',
      cost: 140,
      deg: 180,
      r: 405,
      desc: '+15% Physical & Skill Damage, +20% Increased Crit Chance, +0.4% Base Weapon Crit Chance',
      effects: { physDmgPct: 15, skillDmgPct: 15, crit: 20, flatBaseCrit: 0.4 },
      links: ['sp_off_3']
    },
    // Outer Offense Expansion
    {
      id: 'sp_off_4a',
      name: 'Razor Steel',
      kind: 'minor',
      branch: 'offense',
      cost: 75,
      deg: 162,
      r: 495,
      desc: '+12% Physical Damage, +8% Low-Life Execution',
      effects: { physDmgPct: 12, wExec: 8 },
      links: ['sp_off_apex', 'sp_off_2a']
    },
    {
      id: 'sp_off_4b',
      name: 'Furious Strikes',
      kind: 'minor',
      branch: 'offense',
      cost: 75,
      deg: 198,
      r: 495,
      desc: '+5% Attack Speed, +8% Elemental Damage',
      effects: { haste: 5, elem: 8 },
      links: ['sp_off_apex', 'sp_off_2b']
    },
    {
      id: 'sp_off_5a',
      name: 'Heartpiercer Focus',
      kind: 'minor',
      branch: 'offense',
      cost: 95,
      deg: 168,
      r: 590,
      desc: '+18% Increased Crit Chance, +18% Crit Damage',
      effects: { crit: 18, critDmg: 18 },
      links: ['sp_off_4a']
    },
    {
      id: 'sp_off_5b',
      name: 'Cataclysmic Pulse',
      kind: 'minor',
      branch: 'offense',
      cost: 95,
      deg: 192,
      r: 590,
      desc: '+15% Skill Damage, +12% AoE Radius',
      effects: { skillDmgPct: 15, aoePct: 12 },
      links: ['sp_off_4b']
    },
    {
      id: 'sp_off_rim',
      name: 'APEX: Slaughter Incarnate',
      kind: 'apex',
      branch: 'offense',
      cost: 220,
      deg: 180,
      r: 680,
      desc: '+24% Physical & Elemental Damage, +8% Attack Speed, +30% Crit Damage, +0.5% Base Crit',
      effects: { physDmgPct: 24, elem: 24, haste: 8, critDmg: 30, flatBaseCrit: 0.5 },
      links: ['sp_off_5a', 'sp_off_5b']
    },

    // ================= BASTION BRANCH (Top / 270 deg) =================
    {
      id: 'sp_bas_1',
      name: 'Grave Vessel',
      kind: 'minor',
      branch: 'bastion',
      cost: 15,
      deg: 270,
      r: 110,
      desc: '+18 Max Life',
      effects: { maxLife: 18 },
      links: ['spite_core']
    },
    {
      id: 'sp_bas_2a',
      name: 'Undying Marrow',
      kind: 'minor',
      branch: 'bastion',
      cost: 30,
      deg: 242,
      r: 205,
      desc: '+1.5 Life Regen/sec, +10 Max Life',
      effects: { regen: 1.5, maxLife: 10 },
      links: ['sp_bas_1']
    },
    {
      id: 'sp_bas_2b',
      name: 'Crypt Iron',
      kind: 'minor',
      branch: 'bastion',
      cost: 30,
      deg: 298,
      r: 205,
      desc: '+8 Base Armor, +2% Damage Reduction',
      effects: { armor: 8, dmgReduce: 2 },
      links: ['sp_bas_1']
    },
    {
      id: 'sp_bas_3',
      name: 'Alchemical Preservation',
      kind: 'major',
      branch: 'bastion',
      cost: 65,
      deg: 270,
      r: 295,
      desc: '+22% Flask Healing, +25% Flask Fill Gained, +6% Max Life',
      effects: { flaskPct: 22, flaskFillPct: 25, maxLifePct: 6 },
      links: ['sp_bas_2a', 'sp_bas_2b']
    },
    {
      id: 'sp_bas_apex',
      name: 'APEX: Defiant Ossuary',
      kind: 'apex',
      branch: 'bastion',
      cost: 140,
      deg: 270,
      r: 405,
      desc: '+12% Max Life, +15 Armor, +4% Damage Reduction',
      effects: { maxLifePct: 12, armor: 15, dmgReduce: 4 },
      links: ['sp_bas_3']
    },
    // Outer Bastion Expansion
    {
      id: 'sp_bas_4a',
      name: 'Crimson Pulse',
      kind: 'minor',
      branch: 'bastion',
      cost: 75,
      deg: 252,
      r: 495,
      desc: '+1% Max Life Regen/s, +24 Max Life',
      effects: { regenPct: 1, maxLife: 24 },
      links: ['sp_bas_apex', 'sp_bas_2a']
    },
    {
      id: 'sp_bas_4b',
      name: 'Runed Bulwark',
      kind: 'minor',
      branch: 'bastion',
      cost: 75,
      deg: 288,
      r: 495,
      desc: '+15% Armor, +45% Thorns Blast on hit',
      effects: { armorPct: 15, thornsPct: 45 },
      links: ['sp_bas_apex', 'sp_bas_2b']
    },
    {
      id: 'sp_bas_5a',
      name: 'Aegis Heart',
      kind: 'minor',
      branch: 'bastion',
      cost: 95,
      deg: 258,
      r: 590,
      desc: '+10% Max Life, +3% Damage Reduction',
      effects: { maxLifePct: 10, dmgReduce: 3 },
      links: ['sp_bas_4a']
    },
    {
      id: 'sp_bas_5b',
      name: 'Elixir Vault',
      kind: 'minor',
      branch: 'bastion',
      cost: 95,
      deg: 282,
      r: 590,
      desc: '+30% Flask Healing, +30% Flask Fill Gained',
      effects: { flaskPct: 30, flaskFillPct: 30 },
      links: ['sp_bas_4b']
    },
    {
      id: 'sp_bas_rim',
      name: 'APEX: Unbroken Citadel',
      kind: 'apex',
      branch: 'bastion',
      cost: 220,
      deg: 270,
      r: 680,
      desc: '+18% Max Life, +30 Armor, +6% Damage Reduction, +1.5% Life Regen/s',
      effects: { maxLifePct: 18, armor: 30, dmgReduce: 6, regenPct: 1.5 },
      links: ['sp_bas_5a', 'sp_bas_5b']
    },

    // ================= AVARICE / LOOT BRANCH (Right / 0 deg) =================
    {
      id: 'sp_ava_1',
      name: 'Scavenger Instinct',
      kind: 'minor',
      branch: 'avarice',
      cost: 15,
      deg: 0,
      r: 110,
      desc: '+20% Gold Find, +10% Item Rarity Luck',
      effects: { goldPct: 20, rarityLuck: 10 },
      links: ['spite_core']
    },
    {
      id: 'sp_ava_2a',
      name: 'Gilded Reliquary',
      kind: 'minor',
      branch: 'avarice',
      cost: 35,
      deg: 332,
      r: 205,
      desc: '+20% Item Rarity Luck',
      effects: { rarityLuck: 20 },
      links: ['sp_ava_1']
    },
    {
      id: 'sp_ava_2b',
      name: 'Shard Whisperer',
      kind: 'minor',
      branch: 'avarice',
      cost: 35,
      deg: 28,
      r: 205,
      desc: '+20% Soul Shard & Stone Drop Odds',
      effects: { shardLuck: 20 },
      links: ['sp_ava_1']
    },
    {
      id: 'sp_ava_3',
      name: 'Grim Harvest',
      kind: 'major',
      branch: 'avarice',
      cost: 70,
      deg: 0,
      r: 295,
      desc: '+25% Spite Harvested on Death, +15% Bonus XP',
      effects: { spiteGainPct: 25, xpPct: 15 },
      links: ['sp_ava_2a', 'sp_ava_2b']
    },
    {
      id: 'sp_ava_apex',
      name: 'APEX: Crown of Greed & Spite',
      kind: 'apex',
      branch: 'avarice',
      cost: 150,
      deg: 0,
      r: 405,
      desc: '+35% Item Rarity Luck, +30% Gold Find, +35% Spite Harvested',
      effects: { rarityLuck: 35, goldPct: 30, spiteGainPct: 35 },
      links: ['sp_ava_3']
    },
    // Outer Avarice Expansion
    {
      id: 'sp_ava_4a',
      name: 'Golden Hoard',
      kind: 'minor',
      branch: 'avarice',
      cost: 80,
      deg: 342,
      r: 495,
      desc: '+35% Gold Find, +15% Bonus XP',
      effects: { goldPct: 35, xpPct: 15 },
      links: ['sp_ava_apex', 'sp_ava_2a']
    },
    {
      id: 'sp_ava_4b',
      name: 'Mythic Divination',
      kind: 'minor',
      branch: 'avarice',
      cost: 80,
      deg: 18,
      r: 495,
      desc: '+28% Item Rarity Luck, +25% Shard & Stone Odds',
      effects: { rarityLuck: 28, shardLuck: 25 },
      links: ['sp_ava_apex', 'sp_ava_2b']
    },
    {
      id: 'sp_ava_5a',
      name: 'Soul Harvester',
      kind: 'minor',
      branch: 'avarice',
      cost: 100,
      deg: 348,
      r: 590,
      desc: '+40% Spite Harvested, +6 Life on Kill',
      effects: { spiteGainPct: 40, onKill: 6 },
      links: ['sp_ava_4a']
    },
    {
      id: 'sp_ava_5b',
      name: 'Runic Treasure',
      kind: 'minor',
      branch: 'avarice',
      cost: 100,
      deg: 12,
      r: 590,
      desc: '+8% Rune Proc Chance, +30% Shard & Stone Odds',
      effects: { proc: 8, shardLuck: 30 },
      links: ['sp_ava_4b']
    },
    {
      id: 'sp_ava_rim',
      name: 'APEX: Vault of Endless Spoils',
      kind: 'apex',
      branch: 'avarice',
      cost: 230,
      deg: 0,
      r: 680,
      desc: '+50% Rarity Luck, +50% Gold Find, +50% Spite Harvested, +20% XP',
      effects: { rarityLuck: 50, goldPct: 50, spiteGainPct: 50, xpPct: 20 },
      links: ['sp_ava_5a', 'sp_ava_5b']
    },

    // ================= LEGACY / UTILITY BRANCH (Bottom / 90 deg) =================
    {
      id: 'sp_leg_1',
      name: 'Fleet Phantom',
      kind: 'minor',
      branch: 'legacy',
      cost: 15,
      deg: 90,
      r: 110,
      desc: '+4% Move Speed, +10% Dodge Recovery',
      effects: { move: 4, dodgeCd: 10 },
      links: ['spite_core']
    },
    {
      id: 'sp_leg_2a',
      name: 'Heirloom Purse',
      kind: 'minor',
      branch: 'legacy',
      cost: 30,
      deg: 62,
      r: 205,
      desc: 'New characters start with +50 Gold & +1 Awakening Stone',
      effects: { startGold: 50, startAwake: 1 },
      links: ['sp_leg_1']
    },
    {
      id: 'sp_leg_2b',
      name: 'Keen Apprenticeship',
      kind: 'minor',
      branch: 'legacy',
      cost: 30,
      deg: 118,
      r: 205,
      desc: '+12% Bonus XP, +8% Skill Cooldown Recovery',
      effects: { xpPct: 12, cdr: 8 },
      links: ['sp_leg_1']
    },
    {
      id: 'sp_leg_3',
      name: 'Blessed Forge',
      kind: 'major',
      branch: 'legacy',
      cost: 70,
      deg: 90,
      r: 295,
      desc: 'New characters start with Uncommon gear & +1 Augment Orb',
      effects: { startUncommon: 1, startAug: 1 },
      links: ['sp_leg_2a', 'sp_leg_2b']
    },
    {
      id: 'sp_leg_apex',
      name: 'APEX: Undying Resolve',
      kind: 'apex',
      branch: 'legacy',
      cost: 160,
      deg: 90,
      r: 405,
      desc: 'New characters start with +1 Bonus Life (4 Max Lives) & +6% Move Speed',
      effects: { startBonusLife: 1, move: 6 },
      links: ['sp_leg_3']
    },
    // Outer Legacy Expansion
    {
      id: 'sp_leg_4a',
      name: 'Ancestral Arsenal',
      kind: 'minor',
      branch: 'legacy',
      cost: 80,
      deg: 72,
      r: 495,
      desc: 'New characters start with +120 Gold, +2 Awakening Stones & +1 Reforge Stone',
      effects: { startGold: 120, startAwake: 2, startReforge: 1 },
      links: ['sp_leg_apex', 'sp_leg_2a']
    },
    {
      id: 'sp_leg_4b',
      name: 'Windborne Reflex',
      kind: 'minor',
      branch: 'legacy',
      cost: 80,
      deg: 108,
      r: 495,
      desc: '+6% Move Speed, +15% Dodge Recovery, +6% Evade Chance',
      effects: { move: 6, dodgeCd: 15, evadeChance: 6 },
      links: ['sp_leg_apex', 'sp_leg_2b']
    },
    {
      id: 'sp_leg_5a',
      name: 'Masterwork Lineage',
      kind: 'minor',
      branch: 'legacy',
      cost: 100,
      deg: 78,
      r: 590,
      desc: '+4 to All Attributes, +12% Skill Cooldown Recovery',
      effects: { allStat: 4, cdr: 12 },
      links: ['sp_leg_4a']
    },
    {
      id: 'sp_leg_5b',
      name: 'Prodigal Scholarship',
      kind: 'minor',
      branch: 'legacy',
      cost: 100,
      deg: 102,
      r: 590,
      desc: '+20% Bonus XP, +15% Elemental & Projectile Damage',
      effects: { xpPct: 20, elem: 15, projPct: 15 },
      links: ['sp_leg_4b']
    },
    {
      id: 'sp_leg_rim',
      name: 'APEX: Eternal Bloodline',
      kind: 'apex',
      branch: 'legacy',
      cost: 240,
      deg: 90,
      r: 680,
      desc: '+1 Extra Starting Life (up to 5!), +8 All Attributes, +10% Move Speed, +15% CDR',
      effects: { startBonusLife: 1, allStat: 8, move: 10, cdr: 15 },
      links: ['sp_leg_5a', 'sp_leg_5b']
    },

    // ================= INNER CROSS-BRANCH BRIDGES =================
    {
      id: 'sp_br_nw',
      name: 'Bloodthirst Cross',
      kind: 'minor',
      branch: 'offense',
      cost: 45,
      deg: 225,
      r: 245,
      desc: '+0.8% Life Leech, +12 Max Life',
      effects: { leech: 0.8, maxLife: 12 },
      links: ['sp_off_2b', 'sp_bas_2a']
    },
    {
      id: 'sp_br_ne',
      name: 'Warded Greed',
      kind: 'minor',
      branch: 'bastion',
      cost: 45,
      deg: 315,
      r: 245,
      desc: '+10% Elemental Damage, +12% Gold Find',
      effects: { elem: 10, goldPct: 12 },
      links: ['sp_bas_2b', 'sp_ava_2a']
    },
    {
      id: 'sp_br_se',
      name: 'Swift Raider',
      kind: 'minor',
      branch: 'avarice',
      cost: 45,
      deg: 45,
      r: 245,
      desc: '+4% Move Speed, +15% Item Rarity Luck',
      effects: { move: 4, rarityLuck: 15 },
      links: ['sp_ava_2b', 'sp_leg_2a']
    },
    {
      id: 'sp_br_sw',
      name: 'Duelist Legacy',
      kind: 'minor',
      branch: 'legacy',
      cost: 45,
      deg: 135,
      r: 245,
      desc: '+12% Crit Damage, +8% Skill Cooldown Recovery',
      effects: { critDmg: 12, cdr: 8 },
      links: ['sp_leg_2b', 'sp_off_2a']
    },

    // ================= DIAGONAL SUB-SECTORS & OUTER BRIDGES =================
    // NW Diagonal: Blood & Leech Sector (225 deg)
    {
      id: 'sp_nw_1',
      name: 'Sanguine Fang',
      kind: 'minor',
      branch: 'offense',
      cost: 60,
      deg: 225,
      r: 365,
      desc: '+1.2% Life Leech, +10% Physical & Elemental Damage',
      effects: { leech: 1.2, physDmgPct: 10, elem: 10 },
      links: ['sp_br_nw', 'sp_off_4b', 'sp_bas_4a']
    },
    {
      id: 'sp_nw_2',
      name: 'Rending Burn',
      kind: 'minor',
      branch: 'offense',
      cost: 85,
      deg: 215,
      r: 475,
      desc: '+22% Burn & Poison Damage',
      effects: { burnPct: 22, poisonPct: 22 },
      links: ['sp_nw_1']
    },
    {
      id: 'sp_nw_3',
      name: 'Vampiric Vigor',
      kind: 'minor',
      branch: 'bastion',
      cost: 85,
      deg: 235,
      r: 475,
      desc: '+10 Life on Kill, +18 Max Life',
      effects: { onKill: 10, maxLife: 18 },
      links: ['sp_nw_1']
    },
    {
      id: 'sp_nw_apex',
      name: 'APEX: Crimson Covenant',
      kind: 'apex',
      branch: 'offense',
      cost: 175,
      deg: 225,
      r: 585,
      desc: '+2.5% Life Leech, +16% Physical & Elemental Damage, +10% Max Life',
      effects: { leech: 2.5, physDmgPct: 16, elem: 16, maxLifePct: 10 },
      links: ['sp_nw_2', 'sp_nw_3']
    },

    // NE Diagonal: Arcane & Fortune Sector (315 deg)
    {
      id: 'sp_ne_1',
      name: 'Aetheric Sight',
      kind: 'minor',
      branch: 'bastion',
      cost: 60,
      deg: 315,
      r: 365,
      desc: '+15% Chain Lightning Damage, +15% Rarity Luck',
      effects: { chainPct: 15, rarityLuck: 15 },
      links: ['sp_br_ne', 'sp_bas_4b', 'sp_ava_4a']
    },
    {
      id: 'sp_ne_2',
      name: 'Chillweaver Sigil',
      kind: 'minor',
      branch: 'bastion',
      cost: 85,
      deg: 305,
      r: 475,
      desc: '+12% Chill Chance, +18% Damage vs Chilled/Frozen',
      effects: { chillBonus: 12, dmgVsChilled: 18 },
      links: ['sp_ne_1']
    },
    {
      id: 'sp_ne_3',
      name: 'Gilded Ward',
      kind: 'minor',
      branch: 'avarice',
      cost: 85,
      deg: 325,
      r: 475,
      desc: '+12 Armor, +25% Gold Find',
      effects: { armor: 12, goldPct: 25 },
      links: ['sp_ne_1']
    },
    {
      id: 'sp_ne_apex',
      name: 'APEX: Astral Treasury',
      kind: 'apex',
      branch: 'avarice',
      cost: 175,
      deg: 315,
      r: 585,
      desc: '+22% Elemental Damage, +12% Rune Proc, +30% Rarity Luck, +25% Spite',
      effects: { elem: 22, proc: 12, rarityLuck: 30, spiteGainPct: 25 },
      links: ['sp_ne_2', 'sp_ne_3']
    },

    // SE Diagonal: Wayfarer & Venom Sector (45 deg)
    {
      id: 'sp_se_1',
      name: 'Briar Footing',
      kind: 'minor',
      branch: 'avarice',
      cost: 60,
      deg: 45,
      r: 365,
      desc: '+12% Projectile Damage, +4% Move Speed',
      effects: { projPct: 12, move: 4 },
      links: ['sp_br_se', 'sp_ava_4b', 'sp_leg_4a']
    },
    {
      id: 'sp_se_2',
      name: 'Venomous Spoils',
      kind: 'minor',
      branch: 'avarice',
      cost: 85,
      deg: 35,
      r: 475,
      desc: '+10% Poison Chance, +20% Poison Damage',
      effects: { poisonChance: 10, poisonPct: 20 },
      links: ['sp_se_1']
    },
    {
      id: 'sp_se_3',
      name: 'Ghost Stride',
      kind: 'minor',
      branch: 'legacy',
      cost: 85,
      deg: 55,
      r: 475,
      desc: '+6% Evade Chance, +12% Airborne Damage',
      effects: { evadeChance: 6, airPct: 12 },
      links: ['sp_se_1']
    },
    {
      id: 'sp_se_apex',
      name: 'APEX: Phantom Raider',
      kind: 'apex',
      branch: 'legacy',
      cost: 175,
      deg: 45,
      r: 585,
      desc: '+10% Move Speed, +8% Evade, +24% Projectile Damage, +30% Shard Luck',
      effects: { move: 10, evadeChance: 8, projPct: 24, shardLuck: 30 },
      links: ['sp_se_2', 'sp_se_3']
    },

    // SW Diagonal: Precision & Mastery Sector (135 deg)
    {
      id: 'sp_sw_1',
      name: 'Focused Form',
      kind: 'minor',
      branch: 'legacy',
      cost: 60,
      deg: 135,
      r: 365,
      desc: '+12% Far-Shot Damage, +10% Skill CDR',
      effects: { farPct: 12, cdr: 10 },
      links: ['sp_br_sw', 'sp_leg_4b', 'sp_off_4a']
    },
    {
      id: 'sp_sw_2',
      name: 'Duelist Cadence',
      kind: 'minor',
      branch: 'legacy',
      cost: 85,
      deg: 125,
      r: 475,
      desc: '+5% Attack Speed, +15% Crit Damage',
      effects: { haste: 5, critDmg: 15 },
      links: ['sp_sw_1']
    },
    {
      id: 'sp_sw_3',
      name: 'Overpowering Blow',
      kind: 'minor',
      branch: 'offense',
      cost: 85,
      deg: 145,
      r: 475,
      desc: '+14% Melee & Two-Handed Damage',
      effects: { meleeDmgPct: 14, twoHandDmgPct: 14 },
      links: ['sp_sw_1']
    },
    {
      id: 'sp_sw_apex',
      name: 'APEX: Sovereign Technique',
      kind: 'apex',
      branch: 'offense',
      cost: 175,
      deg: 135,
      r: 585,
      desc: '+24% Active Skill Damage, +24% Projectile & Melee Damage, +25% Increased Crit Chance',
      effects: { skillDmgPct: 24, projPct: 24, meleeDmgPct: 24, crit: 25 },
      links: ['sp_sw_2', 'sp_sw_3']
    }
  ];

  defs.forEach((d) => {
    const pt = polar(d.deg, d.r);
    const mult = d.kind === 'apex' ? 5.5 : d.kind === 'major' ? 4.5 : 3.5;
    const scaledCost = d.cost <= 0 ? 0 : Math.max(45, Math.round((d.cost * mult) / 5) * 5);
    add({
      id: d.id,
      name: d.name,
      kind: d.kind,
      branch: d.branch,
      cost: scaledCost,
      x: pt.x,
      y: pt.y,
      desc: d.desc,
      effects: d.effects
    });
  });

  defs.forEach((d) => {
    d.links.forEach((l) => link(d.id, l));
  });

  // Outer perimeter interconnections for web traversal
  link('sp_off_5a', 'sp_nw_2');
  link('sp_bas_5a', 'sp_nw_3');
  link('sp_bas_5b', 'sp_ne_2');
  link('sp_ava_5a', 'sp_ne_3');
  link('sp_ava_5b', 'sp_se_2');
  link('sp_leg_5a', 'sp_se_3');
  link('sp_leg_5b', 'sp_sw_2');
  link('sp_off_5b', 'sp_sw_3');

  return { nodes, byId, edges, adj };
}

export const SPITE_WEB: SpiteWebData = buildSpiteWeb();

export function canUnlockSpiteNode(spiteTree: Record<string, number>, nodeId: string): boolean {
  if (spiteTree[nodeId]) return false;
  if (nodeId === 'spite_core') return true;
  const nbs = SPITE_WEB.adj[nodeId] || [];
  return nbs.some((nb) => !!spiteTree[nb]);
}

export function aggregateSpiteEffects(spiteTree: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  const addEff = (eff: Record<string, number>) => {
    Object.keys(eff).forEach((k) => {
      out[k] = (out[k] || 0) + eff[k];
    });
  };
  if (SPITE_WEB.byId.spite_core) addEff(SPITE_WEB.byId.spite_core.effects);
  Object.keys(spiteTree || {}).forEach((id) => {
    if (id !== 'spite_core' && spiteTree[id] > 0 && SPITE_WEB.byId[id]) {
      addEff(SPITE_WEB.byId[id].effects);
    }
  });
  return out;
}
