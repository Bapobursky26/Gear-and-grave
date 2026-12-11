import type { RegionId } from './campaignRegions';

export type EnemyRarity = 0 | 1 | 2 | 3; // 0=Common (white), 1=Uncommon (green), 2=Magic (blue), 3=Rare (yellow)

export type ElementType = 'phys' | 'fire' | 'cold' | 'light' | 'void' | 'chaos';

export type EnemyRole = 'swarm' | 'standard' | 'bruiser' | 'tank' | 'caster' | 'assassin';

export type EnemyBehavior =
  | 'walker'
  | 'flyer'
  | 'shooter'
  | 'leaper'
  | 'charger'
  | 'pyro'
  | 'sentinel'
  | 'stalker'
  | 'weaver'
  | 'necromancer'
  | 'golem'
  | 'stormcaller'
  | 'frostmatron'
  | 'swarm'
  | 'shieldtank'
  | 'cryolancer'
  | 'arcchanneler'
  | 'valkyrie';

export type EnemySpriteKey =
  | 'walker'
  | 'flyer'
  | 'shooter'
  | 'leaper'
  | 'brute'
  | 'wisp'
  | 'pyro'
  | 'sentinel'
  | 'stalker'
  | 'weaver'
  | 'necro'
  | 'golem'
  | 'storm'
  | 'frost'
  | 'mite'
  | 'imp'
  | 'shardling'
  | 'bastion'
  | 'colossus'
  | 'cryolancer'
  | 'arcmage'
  | 'valkyrie'
  | 'reaper'
  | 'plaguehulk'
  | 'flux_harbinger';

export interface EnemyTypeDef {
  id: string;
  name: string;
  role: EnemyRole;
  behavior: EnemyBehavior;
  sprite: EnemySpriteKey;
  elem: ElementType;
  elemRatio: number; // 0 = pure phys, 0.5 = 50% elem / 50% phys, 1 = pure elem
  hp: number;
  dmg: number;
  w: number;
  h: number;
  color: string;
  projColor?: string;
  packSize?: number; // weak swarm enemies can spawn in packs
  armorBonus?: number; // tanky enemies mitigate incoming damage
  kbResist?: number; // tanky knockback resistance
  spdMult?: number; // optional movement speed multiplier
}

export interface EnemyAffixDef {
  id: string;
  label: string;
  desc: string;
}

export interface SecretBossDef {
  id: string;
  name: string;
  title: string;
  region: RegionId;
  reqLvl: number;
  depth: number;
  bonusPts: number;
  elem: ElementType;
  hp: number;
  dmg: number;
  w: number;
  h: number;
  spr: EnemySpriteKey;
  color: string;
  moves: string[];
  mapX: number;
  mapY: number;
  lore: string;
}

export const ELEM_META: Record<ElementType, { name: string; color: string; short: string }> = {
  phys: { name: 'Physical', color: '#eef0f7', short: 'PHYS' },
  fire: { name: 'Fire', color: '#ff7a3d', short: 'FIRE' },
  cold: { name: 'Cold', color: '#7fe0ff', short: 'COLD' },
  light: { name: 'Lightning', color: '#ffe066', short: 'LGHT' },
  void: { name: 'Void', color: '#c98aff', short: 'VOID' },
  chaos: { name: 'Chaos', color: '#e056fd', short: 'CHAOS' }
};

export function ascendancySpikeTier(areaLvl: number): 0 | 1 | 2 | 3 | 4 {
  if (areaLvl >= 85) return 4;
  if (areaLvl >= 75) return 3;
  if (areaLvl >= 50) return 2;
  if (areaLvl >= 25) return 1;
  return 0;
}

export function ascendancySpikeMults(areaLvl: number): {
  tier: 0 | 1 | 2 | 3 | 4;
  hp: number;
  dmg: number;
  spd: number;
  label: string;
} {
  const tier = ascendancySpikeTier(areaLvl);
  if (tier === 4) return { tier, hp: 4.5, dmg: 3.2, spd: 1.34, label: 'Ascendancy IV Surge (Lv 85+)' };
  if (tier === 3) return { tier, hp: 3.3, dmg: 2.5, spd: 1.27, label: 'Ascendancy III Surge (Lv 75+)' };
  if (tier === 2) return { tier, hp: 2.35, dmg: 1.9, spd: 1.2, label: 'Ascendancy II Surge (Lv 50+)' };
  if (tier === 1) return { tier, hp: 1.65, dmg: 1.45, spd: 1.13, label: 'Ascendancy I Surge (Lv 25+)' };
  return { tier: 0, hp: 1, dmg: 1, spd: 1, label: '' };
}

export function campaignResPenalty(areaLvl: number, maxDeepLvl: number): number {
  const prog = Math.max(areaLvl, Math.floor(maxDeepLvl * 0.75));
  if (prog >= 75) return 60;
  if (prog >= 50) return 45;
  if (prog >= 25) return 25;
  if (prog >= 12) return 10;
  return 0;
}

// Chaos resistance starts slightly lower (~10% penalty steps) and is much rarer on gear (mid-tier select armors, max ~20%)
export function campaignChaosPenalty(areaLvl: number, maxDeepLvl: number): number {
  const prog = Math.max(areaLvl, Math.floor(maxDeepLvl * 0.75));
  if (prog >= 75) return 30;
  if (prog >= 50) return 20;
  if (prog >= 25) return 10;
  return 10;
}

export const ENEMY_RARITY_META: Record<
  EnemyRarity,
  { name: string; color: string; affixCount: number; hpMult: number; dmgMult: number; scale: number }
> = {
  0: { name: 'Common', color: '#d4d8e8', affixCount: 0, hpMult: 1, dmgMult: 1, scale: 1 },
  1: { name: 'Uncommon', color: '#54d17a', affixCount: 1, hpMult: 1.75, dmgMult: 1.32, scale: 1.06 },
  2: { name: 'Magic', color: '#7fa8ff', affixCount: 2, hpMult: 2.9, dmgMult: 1.62, scale: 1.14 },
  3: { name: 'Rare', color: '#ffe066', affixCount: 3, hpMult: 5.5, dmgMult: 2.05, scale: 1.26 }
};

export const ENEMY_AFFIXES: Record<string, EnemyAffixDef> = {
  swift: { id: 'swift', label: 'Swift', desc: '+40% speed & attack cadence' },
  armored: { id: 'armored', label: 'Armored', desc: 'Reduces incoming physical hits' },
  warded: { id: 'warded', label: 'Warded', desc: '75% elemental resistance' },
  regen: { id: 'regen', label: 'Regenerating', desc: 'Regenerates life out of hitstun' },
  blazing: { id: 'blazing', label: 'Blazing', desc: 'Launches extra Fire bolts' },
  frostbound: { id: 'frostbound', label: 'Frostbound', desc: 'Hurls chilling Cold shards' },
  stormforged: { id: 'stormforged', label: 'Stormforged', desc: 'Discharges crackling Lightning arcs' },
  voidtouched: { id: 'voidtouched', label: 'Voidtouched', desc: 'Fires corrupting Void orbs' },
  chaotic: { id: 'chaotic', label: 'Chaotic', desc: 'Unleashes piercing Chaos bolts that ignore armor' },
  multishot: { id: 'multishot', label: 'Multishot', desc: 'Fires extra spread projectiles' },
  volatile: { id: 'volatile', label: 'Volatile', desc: 'Explodes in an elemental blast on death' },
  vampiric: { id: 'vampiric', label: 'Vampiric', desc: 'Leeches life on hit' },
  teleporter: { id: 'teleporter', label: 'Flickering', desc: 'Blinks closer when distant' },
  frenzied: { id: 'frenzied', label: 'Frenzied', desc: 'Gains rapid aggression below 50% life' },
  thorned: { id: 'thorned', label: 'Thorned', desc: 'Releases retaliatory spikes when struck' }
};

export const ENEMY_TYPES: Record<string, EnemyTypeDef> = {
  // === WEAK / SWARM ENEMIES (fast, low HP, spawn in packs) ===
  bog_mite: {
    id: 'bog_mite',
    name: 'Bog Mite',
    role: 'swarm',
    behavior: 'swarm',
    sprite: 'mite',
    elem: 'void',
    elemRatio: 0.4,
    hp: 16,
    dmg: 9,
    w: 10,
    h: 9,
    color: '#7bd65e',
    packSize: 3
  },
  ember_imp: {
    id: 'ember_imp',
    name: 'Ember Imp',
    role: 'swarm',
    behavior: 'swarm',
    sprite: 'imp',
    elem: 'fire',
    elemRatio: 0.85,
    hp: 20,
    dmg: 12,
    w: 11,
    h: 12,
    color: '#ff6f3d',
    projColor: '#ff7a3d',
    packSize: 3
  },
  frost_shardling: {
    id: 'frost_shardling',
    name: 'Frost Shardling',
    role: 'swarm',
    behavior: 'swarm',
    sprite: 'shardling',
    elem: 'cold',
    elemRatio: 0.9,
    hp: 19,
    dmg: 11,
    w: 11,
    h: 11,
    color: '#7fe0ff',
    projColor: '#bdefff',
    packSize: 3
  },
  spark_wasp: {
    id: 'spark_wasp',
    name: 'Spark Wasp',
    role: 'swarm',
    behavior: 'flyer',
    sprite: 'wisp',
    elem: 'light',
    elemRatio: 0.9,
    hp: 18,
    dmg: 12,
    w: 11,
    h: 10,
    color: '#ffe066',
    projColor: '#ffe066',
    packSize: 2
  },
  void_mote: {
    id: 'void_mote',
    name: 'Void Mote',
    role: 'swarm',
    behavior: 'flyer',
    sprite: 'wisp',
    elem: 'void',
    elemRatio: 1.0,
    hp: 22,
    dmg: 14,
    w: 11,
    h: 10,
    color: '#c98aff',
    projColor: '#c98aff',
    packSize: 2
  },

  // === TANKY / JUGGERNAUT ENEMIES (huge HP, armored shields, heavy slams) ===
  iron_bastion: {
    id: 'iron_bastion',
    name: 'Iron Bastion',
    role: 'tank',
    behavior: 'shieldtank',
    sprite: 'bastion',
    elem: 'phys',
    elemRatio: 0,
    hp: 112,
    dmg: 24,
    w: 18,
    h: 21,
    color: '#95a2c4',
    armorBonus: 0.35,
    kbResist: 0.85
  },
  moss_colossus: {
    id: 'moss_colossus',
    name: 'Moss Colossus',
    role: 'tank',
    behavior: 'golem',
    sprite: 'colossus',
    elem: 'void',
    elemRatio: 0.45,
    hp: 120,
    dmg: 25,
    w: 20,
    h: 22,
    color: '#4e9c5e',
    projColor: '#8ee05a',
    armorBonus: 0.3,
    kbResist: 0.9
  },
  glacier_warden: {
    id: 'glacier_warden',
    name: 'Glacier Warden',
    role: 'tank',
    behavior: 'shieldtank',
    sprite: 'bastion',
    elem: 'cold',
    elemRatio: 0.75,
    hp: 126,
    dmg: 26,
    w: 19,
    h: 22,
    color: '#6ec4eb',
    projColor: '#bdefff',
    armorBonus: 0.35,
    kbResist: 0.9
  },
  obsidian_juggernaut: {
    id: 'obsidian_juggernaut',
    name: 'Obsidian Juggernaut',
    role: 'tank',
    behavior: 'golem',
    sprite: 'golem',
    elem: 'fire',
    elemRatio: 0.7,
    hp: 138,
    dmg: 29,
    w: 20,
    h: 22,
    color: '#c94c38',
    projColor: '#ff7a3d',
    armorBonus: 0.38,
    kbResist: 0.95
  },
  plague_hulk: {
    id: 'plague_hulk',
    name: 'Plague Hulk',
    role: 'tank',
    behavior: 'golem',
    sprite: 'plaguehulk',
    elem: 'chaos',
    elemRatio: 0.7,
    hp: 118,
    dmg: 25,
    w: 19,
    h: 21,
    color: '#9d4edd',
    projColor: '#e056fd',
    armorBonus: 0.25,
    kbResist: 0.85
  },

  // === ELEMENTAL CASTERS, ASSASSINS & FLYERS ===
  cryo_lancer: {
    id: 'cryo_lancer',
    name: 'Cryo Lancer',
    role: 'caster',
    behavior: 'cryolancer',
    sprite: 'cryolancer',
    elem: 'cold',
    elemRatio: 1.0,
    hp: 42,
    dmg: 20,
    w: 13,
    h: 17,
    color: '#7fe0ff',
    projColor: '#bdefff'
  },
  arc_channeler: {
    id: 'arc_channeler',
    name: 'Arc Channeler',
    role: 'caster',
    behavior: 'arcchanneler',
    sprite: 'arcmage',
    elem: 'light',
    elemRatio: 1.0,
    hp: 46,
    dmg: 22,
    w: 13,
    h: 17,
    color: '#ffe066',
    projColor: '#ffe066'
  },
  ash_reaper: {
    id: 'ash_reaper',
    name: 'Ash Reaper',
    role: 'assassin',
    behavior: 'stalker',
    sprite: 'reaper',
    elem: 'fire',
    elemRatio: 0.75,
    hp: 52,
    dmg: 25,
    w: 14,
    h: 18,
    color: '#ff5d47',
    projColor: '#ff7a3d'
  },
  tempest_valkyrie: {
    id: 'tempest_valkyrie',
    name: 'Tempest Valkyrie',
    role: 'assassin',
    behavior: 'valkyrie',
    sprite: 'valkyrie',
    elem: 'light',
    elemRatio: 0.85,
    hp: 56,
    dmg: 24,
    w: 16,
    h: 16,
    color: '#ffe066',
    projColor: '#7fe0ff'
  },
  chaos_acolyte: {
    id: 'chaos_acolyte',
    name: 'Chaos Weaver',
    role: 'caster',
    behavior: 'weaver',
    sprite: 'weaver',
    elem: 'chaos',
    elemRatio: 1.0,
    hp: 50,
    dmg: 22,
    w: 14,
    h: 17,
    color: '#d45cff',
    projColor: '#e056fd'
  },
  blight_stalker: {
    id: 'blight_stalker',
    name: 'Blight Stalker',
    role: 'assassin',
    behavior: 'stalker',
    sprite: 'stalker',
    elem: 'chaos',
    elemRatio: 0.85,
    hp: 54,
    dmg: 25,
    w: 14,
    h: 18,
    color: '#b832e6',
    projColor: '#e056fd'
  },
  entropy_herald: {
    id: 'entropy_herald',
    name: 'Entropy Herald',
    role: 'bruiser',
    behavior: 'necromancer',
    sprite: 'necro',
    elem: 'chaos',
    elemRatio: 0.9,
    hp: 82,
    dmg: 26,
    w: 16,
    h: 20,
    color: '#c445ff',
    projColor: '#f368e0',
    armorBonus: 0.2
  },

  // === CLASSIC & CORE REGION ENEMIES (now elementally typed) ===
  thorn_stalker: {
    id: 'thorn_stalker',
    name: 'Thorn Stalker',
    role: 'assassin',
    behavior: 'leaper',
    sprite: 'leaper',
    elem: 'phys',
    elemRatio: 0,
    hp: 42,
    dmg: 16,
    w: 13,
    h: 15,
    color: '#6ec46b'
  },
  spore_wisp: {
    id: 'spore_wisp',
    name: 'Spore Wisp',
    role: 'caster',
    behavior: 'flyer',
    sprite: 'wisp',
    elem: 'void',
    elemRatio: 0.8,
    hp: 30,
    dmg: 14,
    w: 12,
    h: 12,
    color: '#95f279',
    projColor: '#95f279'
  },
  canopy_archer: {
    id: 'canopy_archer',
    name: 'Canopy Ranger',
    role: 'standard',
    behavior: 'shooter',
    sprite: 'shooter',
    elem: 'phys',
    elemRatio: 0.25,
    hp: 36,
    dmg: 16,
    w: 13,
    h: 17,
    color: '#73b868',
    projColor: '#d9ff8f'
  },
  briar_brute: {
    id: 'briar_brute',
    name: 'Briar Brute',
    role: 'bruiser',
    behavior: 'charger',
    sprite: 'brute',
    elem: 'phys',
    elemRatio: 0,
    hp: 72,
    dmg: 22,
    w: 17,
    h: 19,
    color: '#a36b43',
    armorBonus: 0.15
  },
  briar_weaver: {
    id: 'briar_weaver',
    name: 'Briar Weaver',
    role: 'caster',
    behavior: 'weaver',
    sprite: 'weaver',
    elem: 'void',
    elemRatio: 0.85,
    hp: 48,
    dmg: 19,
    w: 14,
    h: 16,
    color: '#54d17a',
    projColor: '#8ee05a'
  },
  shade_stalker: {
    id: 'shade_stalker',
    name: 'Shade Stalker',
    role: 'assassin',
    behavior: 'stalker',
    sprite: 'stalker',
    elem: 'void',
    elemRatio: 0.75,
    hp: 48,
    dmg: 23,
    w: 14,
    h: 17,
    color: '#9b6ee8',
    projColor: '#d9a8ff'
  },
  crypt_shambler: {
    id: 'crypt_shambler',
    name: 'Crypt Shambler',
    role: 'standard',
    behavior: 'walker',
    sprite: 'walker',
    elem: 'phys',
    elemRatio: 0,
    hp: 48,
    dmg: 17,
    w: 13,
    h: 15,
    color: '#8e96b5'
  },
  bone_acolyte: {
    id: 'bone_acolyte',
    name: 'Bone Acolyte',
    role: 'caster',
    behavior: 'shooter',
    sprite: 'shooter',
    elem: 'void',
    elemRatio: 0.9,
    hp: 38,
    dmg: 16,
    w: 13,
    h: 17,
    color: '#b8a8d8',
    projColor: '#d9a8ff'
  },
  vault_gargoyle: {
    id: 'vault_gargoyle',
    name: 'Vault Gargoyle',
    role: 'standard',
    behavior: 'flyer',
    sprite: 'flyer',
    elem: 'phys',
    elemRatio: 0.25,
    hp: 40,
    dmg: 17,
    w: 15,
    h: 13,
    color: '#7f87a6'
  },
  ember_pyro: {
    id: 'ember_pyro',
    name: 'Obsidian Pyromancer',
    role: 'caster',
    behavior: 'pyro',
    sprite: 'pyro',
    elem: 'fire',
    elemRatio: 1.0,
    hp: 46,
    dmg: 21,
    w: 14,
    h: 17,
    color: '#e0644c',
    projColor: '#ff7a3d'
  },
  sanctum_sentinel: {
    id: 'sanctum_sentinel',
    name: 'Sanctum Sentinel',
    role: 'bruiser',
    behavior: 'sentinel',
    sprite: 'sentinel',
    elem: 'light',
    elemRatio: 0.85,
    hp: 66,
    dmg: 22,
    w: 15,
    h: 18,
    color: '#6ec4eb',
    projColor: '#7fe0ff',
    armorBonus: 0.18
  },
  dread_necromancer: {
    id: 'dread_necromancer',
    name: 'Dread Necromancer',
    role: 'caster',
    behavior: 'necromancer',
    sprite: 'necro',
    elem: 'void',
    elemRatio: 1.0,
    hp: 58,
    dmg: 20,
    w: 14,
    h: 18,
    color: '#a36be8',
    projColor: '#c98aff'
  },
  basalt_golem: {
    id: 'basalt_golem',
    name: 'Basalt Golem',
    role: 'tank',
    behavior: 'golem',
    sprite: 'golem',
    elem: 'fire',
    elemRatio: 0.55,
    hp: 105,
    dmg: 27,
    w: 19,
    h: 21,
    color: '#8f5d52',
    projColor: '#ff9a47',
    armorBonus: 0.3,
    kbResist: 0.9
  },
  void_stormcaller: {
    id: 'void_stormcaller',
    name: 'Void Stormcaller',
    role: 'caster',
    behavior: 'stormcaller',
    sprite: 'storm',
    elem: 'light',
    elemRatio: 1.0,
    hp: 52,
    dmg: 23,
    w: 14,
    h: 18,
    color: '#7fa8ff',
    projColor: '#ffe066'
  },
  rime_matron: {
    id: 'rime_matron',
    name: 'Rime Matron',
    role: 'caster',
    behavior: 'frostmatron',
    sprite: 'frost',
    elem: 'cold',
    elemRatio: 1.0,
    hp: 56,
    dmg: 22,
    w: 15,
    h: 17,
    color: '#7fe0ff',
    projColor: '#bdefff'
  },
  // === 12 NEW EXPANSION ENEMIES ACROSS ALL 7 REGIONS ===
  salt_hound: {
    id: 'salt_hound',
    name: 'Brine-Cured Hound',
    role: 'standard',
    behavior: 'charger',
    sprite: 'stalker',
    elem: 'phys',
    elemRatio: 0.15,
    hp: 32,
    dmg: 14,
    w: 15,
    h: 12,
    color: '#d8e2dc',
    projColor: '#9bf2ea',
    spdMult: 1.24
  },
  orchard_stinger: {
    id: 'orchard_stinger',
    name: 'Orchard Spore-Drifter',
    role: 'swarm',
    behavior: 'flyer',
    sprite: 'wisp',
    elem: 'chaos',
    elemRatio: 0.75,
    hp: 28,
    dmg: 13,
    w: 13,
    h: 13,
    color: '#a3e635',
    projColor: '#8ee05a',
    spdMult: 1.1
  },
  glass_assassin: {
    id: 'glass_assassin',
    name: 'Shard-Dancer Cutthroat',
    role: 'assassin',
    behavior: 'stalker',
    sprite: 'stalker',
    elem: 'light',
    elemRatio: 0.6,
    hp: 46,
    dmg: 21,
    w: 13,
    h: 17,
    color: '#7fe0ff',
    projColor: '#bdefff',
    spdMult: 1.32
  },
  prism_crossbowman: {
    id: 'prism_crossbowman',
    name: 'Prism Arbalest',
    role: 'standard',
    behavior: 'shooter',
    sprite: 'shooter',
    elem: 'light',
    elemRatio: 0.7,
    hp: 44,
    dmg: 19,
    w: 14,
    h: 17,
    color: '#93c5fd',
    projColor: '#ffe066',
    spdMult: 1.05
  },
  ink_leech: {
    id: 'ink_leech',
    name: 'Archive Ink-Leech',
    role: 'swarm',
    behavior: 'flyer',
    sprite: 'shardling',
    elem: 'void',
    elemRatio: 0.9,
    hp: 42,
    dmg: 18,
    w: 13,
    h: 13,
    color: '#818cf8',
    projColor: '#c084fc',
    spdMult: 1.18
  },
  cistern_colossus: {
    id: 'cistern_colossus',
    name: 'Floodgate Colossus',
    role: 'tank',
    behavior: 'golem',
    sprite: 'colossus',
    elem: 'cold',
    elemRatio: 0.55,
    hp: 96,
    dmg: 24,
    w: 20,
    h: 22,
    color: '#38bdf8',
    projColor: '#7fe0ff',
    armorBonus: 0.28,
    kbResist: 0.85
  },
  wax_sentinel: {
    id: 'wax_sentinel',
    name: 'Tallow Wax-Sentinel',
    role: 'bruiser',
    behavior: 'walker',
    sprite: 'bastion',
    elem: 'fire',
    elemRatio: 0.7,
    hp: 82,
    dmg: 22,
    w: 17,
    h: 20,
    color: '#f59e0b',
    projColor: '#ff7a3d',
    armorBonus: 0.22,
    kbResist: 0.65
  },
  bramble_scorpion: {
    id: 'bramble_scorpion',
    name: 'Bramble Venomback',
    role: 'standard',
    behavior: 'charger',
    sprite: 'brute',
    elem: 'chaos',
    elemRatio: 0.8,
    hp: 62,
    dmg: 21,
    w: 16,
    h: 14,
    color: '#4ade80',
    projColor: '#a3e635',
    spdMult: 1.18
  },
  rust_stalker: {
    id: 'rust_stalker',
    name: 'Valve-Blade Stalker',
    role: 'assassin',
    behavior: 'stalker',
    sprite: 'reaper',
    elem: 'fire',
    elemRatio: 0.5,
    hp: 68,
    dmg: 25,
    w: 15,
    h: 18,
    color: '#fb923c',
    projColor: '#ff5233',
    spdMult: 1.26
  },
  cinder_arbalest: {
    id: 'cinder_arbalest',
    name: 'Cinder Repeater',
    role: 'standard',
    behavior: 'shooter',
    sprite: 'pyro',
    elem: 'fire',
    elemRatio: 0.85,
    hp: 64,
    dmg: 24,
    w: 14,
    h: 18,
    color: '#ff6b4a',
    projColor: '#ffe066',
    spdMult: 1.08
  },
  hush_phantom: {
    id: 'hush_phantom',
    name: 'Hush-Bell Phantom',
    role: 'caster',
    behavior: 'stormcaller',
    sprite: 'necro',
    elem: 'chaos',
    elemRatio: 1.0,
    hp: 74,
    dmg: 26,
    w: 15,
    h: 19,
    color: '#e056fd',
    projColor: '#f472b6',
    spdMult: 1.12
  },
  abyss_duelist: {
    id: 'abyss_duelist',
    name: 'Abyssal Scimitar Duelist',
    role: 'assassin',
    behavior: 'charger',
    sprite: 'valkyrie',
    elem: 'void',
    elemRatio: 0.75,
    hp: 84,
    dmg: 29,
    w: 15,
    h: 19,
    color: '#c084fc',
    projColor: '#e056fd',
    spdMult: 1.3
  },
  flux_harbinger: {
    id: 'flux_harbinger',
    name: 'Flux Weaver Harbinger',
    role: 'caster',
    behavior: 'stormcaller',
    sprite: 'flux_harbinger',
    elem: 'void',
    elemRatio: 1.0,
    hp: 165,
    dmg: 30,
    w: 20,
    h: 26,
    color: '#e879f9',
    projColor: '#38bdf8',
    armorBonus: 0.14,
    kbResist: 0.7,
    spdMult: 1.15
  }
};

export const REGION_ENEMIES: Record<RegionId, string[]> = {
  whisperwood: [
    'bog_mite',
    'salt_hound',
    'orchard_stinger',
    'thorn_stalker',
    'spore_wisp',
    'canopy_archer',
    'briar_weaver',
    'moss_colossus',
    'spark_wasp'
  ],
  moss_crypt: [
    'bog_mite',
    'crypt_shambler',
    'glass_assassin',
    'prism_crossbowman',
    'bone_acolyte',
    'vault_gargoyle',
    'iron_bastion',
    'dread_necromancer',
    'cryo_lancer'
  ],
  sunken_aqueduct: [
    'frost_shardling',
    'ink_leech',
    'cistern_colossus',
    'vault_gargoyle',
    'rime_matron',
    'cryo_lancer',
    'glacier_warden',
    'plague_hulk',
    'arc_channeler'
  ],
  thornmire: [
    'bog_mite',
    'wax_sentinel',
    'bramble_scorpion',
    'spark_wasp',
    'thorn_stalker',
    'briar_brute',
    'briar_weaver',
    'moss_colossus',
    'shade_stalker',
    'plague_hulk',
    'chaos_acolyte'
  ],
  obsidian_vault: [
    'ember_imp',
    'rust_stalker',
    'cinder_arbalest',
    'basalt_golem',
    'obsidian_juggernaut',
    'ember_pyro',
    'ash_reaper',
    'dread_necromancer',
    'iron_bastion',
    'blight_stalker'
  ],
  elder_sanctum: [
    'void_mote',
    'hush_phantom',
    'abyss_duelist',
    'frost_shardling',
    'sanctum_sentinel',
    'void_stormcaller',
    'arc_channeler',
    'rime_matron',
    'glacier_warden',
    'tempest_valkyrie',
    'chaos_acolyte',
    'entropy_herald'
  ],
  ashen_citadel: [
    'ember_imp',
    'void_mote',
    'cinder_arbalest',
    'hush_phantom',
    'abyss_duelist',
    'obsidian_juggernaut',
    'ash_reaper',
    'tempest_valkyrie',
    'void_stormcaller',
    'arc_channeler',
    'sanctum_sentinel',
    'ember_pyro',
    'blight_stalker',
    'entropy_herald'
  ]
};

// 13 Secret Bosses spread across all 7 regions, awarding 25 total Bonus Skill Points!
export const SECRET_BOSSES: SecretBossDef[] = [
  {
    id: 'sb_stag_king',
    name: 'HOLLOW STAG-KING',
    title: 'Canopy Sovereign',
    region: 'whisperwood',
    reqLvl: 6,
    depth: 2,
    bonusPts: 1,
    elem: 'void',
    hp: 640,
    dmg: 24,
    w: 28,
    h: 36,
    spr: 'colossus',
    color: '#7be078',
    moves: ['charge', 'pillars', 'spray'],
    mapX: 250,
    mapY: 115,
    lore: 'Crowned in rotting antlers atop the northern canopy boughs.'
  },
  {
    id: 'sb_root_mother',
    name: 'ROOT-MOTHER SYLL',
    title: 'Heart of the Bramble',
    region: 'whisperwood',
    reqLvl: 14,
    depth: 4,
    bonusPts: 2,
    elem: 'void',
    hp: 820,
    dmg: 28,
    w: 32,
    h: 38,
    spr: 'weaver',
    color: '#54d17a',
    moves: ['pillars', 'brood', 'ring'],
    mapX: 720,
    mapY: 235,
    lore: 'Awakens beneath the ancient hollow whenever deep roots are disturbed.'
  },
  {
    id: 'sb_ossuary_king',
    name: 'OSSUARY SOVEREIGN',
    title: 'Lord of Silent Marrow',
    region: 'moss_crypt',
    reqLvl: 16,
    depth: 4,
    bonusPts: 2,
    elem: 'phys',
    hp: 860,
    dmg: 29,
    w: 30,
    h: 40,
    spr: 'bastion',
    color: '#cfd6eb',
    moves: ['charge', 'slam', 'volley'],
    mapX: 300,
    mapY: 230,
    lore: 'An unyielding relic knight sealed inside the lower ossuary chamber.'
  },
  {
    id: 'sb_bell_keeper',
    name: 'WEEPING BELL-KEEPER',
    title: 'Herald of the Toll',
    region: 'moss_crypt',
    reqLvl: 26,
    depth: 6,
    bonusPts: 2,
    elem: 'light',
    hp: 980,
    dmg: 32,
    w: 26,
    h: 40,
    spr: 'arcmage',
    color: '#ffe066',
    moves: ['pillars', 'ring', 'blink'],
    mapX: 740,
    mapY: 120,
    lore: 'Every chime calls down arc lightning across the crypt gallery.'
  },
  {
    id: 'sb_tide_siren',
    name: 'TIDE-SIREN VEXIS',
    title: 'Mistress of the Sluice',
    region: 'sunken_aqueduct',
    reqLvl: 24,
    depth: 6,
    bonusPts: 2,
    elem: 'cold',
    hp: 940,
    dmg: 30,
    w: 30,
    h: 32,
    spr: 'frost',
    color: '#7fe0ff',
    moves: ['dive', 'ring', 'spray'],
    mapX: 310,
    mapY: 110,
    lore: 'Freezes the flooded aqueduct basins with razor-sharp glacial spirals.'
  },
  {
    id: 'sb_sluice_leviathan',
    name: 'SLUICE LEVIATHAN',
    title: 'Rime-Shelled Dreadnought',
    region: 'sunken_aqueduct',
    reqLvl: 36,
    depth: 8,
    bonusPts: 2,
    elem: 'cold',
    hp: 1120,
    dmg: 34,
    w: 34,
    h: 38,
    spr: 'bastion',
    color: '#63e2c6',
    moves: ['slam', 'volley', 'charge'],
    mapX: 730,
    mapY: 235,
    lore: 'A frost-encrusted juggernaut guarding the drowned lockgates.'
  },
  {
    id: 'sb_bramble_matriarch',
    name: 'BRAMBLE MATRIARCH',
    title: 'Blighted Hive-Queen',
    region: 'thornmire',
    reqLvl: 34,
    depth: 8,
    bonusPts: 2,
    elem: 'void',
    hp: 1050,
    dmg: 33,
    w: 36,
    h: 28,
    spr: 'flyer',
    color: '#a8f288',
    moves: ['dive', 'brood', 'spray'],
    mapX: 290,
    mapY: 225,
    lore: 'Swarms the amber canopy with venomous broods and thorn volleys.'
  },
  {
    id: 'sb_amber_apex',
    name: 'AMBER-FANG APEX',
    title: 'Stalker of the Ravine',
    region: 'thornmire',
    reqLvl: 46,
    depth: 10,
    bonusPts: 2,
    elem: 'fire',
    hp: 1180,
    dmg: 36,
    w: 30,
    h: 36,
    spr: 'reaper',
    color: '#ffb84d',
    moves: ['blink', 'charge', 'spray'],
    mapX: 735,
    mapY: 120,
    lore: 'Blazes through the ravines faster than the eye can follow.'
  },
  {
    id: 'sb_cinder_colossus',
    name: 'CINDER-FORGE COLOSSUS',
    title: 'Heart of the Crucible',
    region: 'obsidian_vault',
    reqLvl: 54,
    depth: 12,
    bonusPts: 2,
    elem: 'fire',
    hp: 1320,
    dmg: 38,
    w: 34,
    h: 42,
    spr: 'golem',
    color: '#ff7a3d',
    moves: ['slam', 'pillars', 'volley'],
    mapX: 295,
    mapY: 120,
    lore: 'Molten basalt plates shatter the floor with searing shockwaves.'
  },
  {
    id: 'sb_ash_lord',
    name: 'ASH-LORD KAEL',
    title: 'Burned Sovereign',
    region: 'obsidian_vault',
    reqLvl: 66,
    depth: 14,
    bonusPts: 2,
    elem: 'fire',
    hp: 1420,
    dmg: 40,
    w: 28,
    h: 40,
    spr: 'reaper',
    color: '#ff5d6c',
    moves: ['blink', 'ring', 'pillars'],
    mapX: 735,
    mapY: 235,
    lore: 'An ascended flame-blade consumed by his own cursed decree.'
  },
  {
    id: 'sb_star_archon',
    name: 'STAR-EATER ARCHON',
    title: 'Tempest Arbiter',
    region: 'elder_sanctum',
    reqLvl: 78,
    depth: 17,
    bonusPts: 2,
    elem: 'light',
    hp: 1580,
    dmg: 42,
    w: 32,
    h: 36,
    spr: 'valkyrie',
    color: '#ffe066',
    moves: ['dive', 'pillars', 'ring'],
    mapX: 300,
    mapY: 115,
    lore: 'Descends from the starlit dome trailing lethal arcs of lightning.'
  },
  {
    id: 'sb_rime_empress',
    name: 'RIME-CROWN EMPRESS',
    title: 'Zero-Kelvin Regent',
    region: 'elder_sanctum',
    reqLvl: 84,
    depth: 18,
    bonusPts: 2,
    elem: 'cold',
    hp: 1680,
    dmg: 44,
    w: 30,
    h: 40,
    spr: 'frost',
    color: '#bdefff',
    moves: ['blink', 'ring', 'spray'],
    mapX: 730,
    mapY: 235,
    lore: 'Commands blizzards capable of freezing even veteran ascendants.'
  },
  {
    id: 'sb_uncrowned',
    name: 'THE UNCROWNED SOVEREIGN',
    title: 'Apex of the Ashen Spire',
    region: 'ashen_citadel',
    reqLvl: 92,
    depth: 20,
    bonusPts: 4,
    elem: 'void',
    hp: 2150,
    dmg: 50,
    w: 36,
    h: 44,
    spr: 'necro',
    color: '#d9a8ff',
    moves: ['blink', 'slam', 'pillars', 'ring', 'volley'],
    mapX: 520,
    mapY: 145,
    lore: 'The final hidden tyrant of the Spire. Slaying him grants +4 Bonus Skill Points.'
  }
];

export const SECRET_BOSS_BY_ID: Record<string, SecretBossDef> = {};
SECRET_BOSSES.forEach((sb) => {
  SECRET_BOSS_BY_ID[sb.id] = sb;
});

export const RARE_EPITHETS = [
  'Blighted',
  'Dread',
  'Ironbound',
  'Ashborn',
  'Wretched',
  'Grimfang',
  'Hollow',
  'Stormtouched',
  'Gilded',
  'Ruinous',
  'Soulflayed',
  'Frostbitten',
  'Cursed'
];
