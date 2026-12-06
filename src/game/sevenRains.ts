import type { RegionId } from './campaignRegions';
import type { ElementType } from './enemyDefs';

/* ============================================================================
   THE SEVEN RAINS — WORLD LORE, RAIN MATERIALS, FORECAST, AWNING & VOWS
   ============================================================================ */

export type RainId = 'salt' | 'glass' | 'ink' | 'wax' | 'rust' | 'hush' | 'clear';
export type VowId = 'seal' | 'fall' | 'redirect';

export interface RainDef {
  id: RainId;
  actNum: number;
  regionId: RegionId;
  name: string;
  landName: string;
  bossName: string;
  bossKey: 'elder' | 'gate' | 'matron' | 'warden';
  materialPrefix: string;
  materialKey: string;
  materialLabel: string;
  materialVal: [number, number];
  color: string;
  accent: string;
  elem: ElementType;
  gatewayKind: 'salt_arch' | 'prism_mirror' | 'archive_ladder' | 'tallow_arch' | 'rust_ladder' | 'hush_door' | 'cistern_weir';
  gatewayLabel: string;
  mysteryLine: string;
  forecastDownside: string;
  forecastReward: string;
  enemyHpPct: number;
  enemyDmgPct: number;
  enemySpdPct: number;
  packSizePct: number;
  trapMult: number;
  extraMods: number;
  rarityBonus: number;
  craftBonus: number;
  setBonus: number;
  keyBonus: number;
  specialTag: string;
}

export const RAIN_ORDER: RainId[] = ['salt', 'glass', 'ink', 'wax', 'rust', 'hush', 'clear'];

export const RAINS: Record<RainId, RainDef> = {
  salt: {
    id: 'salt',
    actNum: 1,
    regionId: 'whisperwood',
    name: 'Salt Rain',
    landName: 'The Cured Orchard',
    bossName: 'The Curer',
    bossKey: 'elder',
    materialPrefix: 'Salt-Forged',
    materialKey: 'armorPct',
    materialLabel: '% Increased Armor (Salt-Forged)',
    materialVal: [10, 22],
    color: '#e8eef5',
    accent: '#9bd8c8',
    elem: 'phys',
    gatewayKind: 'salt_arch',
    gatewayLabel: 'Petrified Trellis Gate',
    mysteryLine: 'Act I: White trees and preserved beasts. To Dry Harbor, the first Rains still look like simple disasters.',
    forecastDownside: 'Salt-Crusted foes gain +50% Life, +20% Armor & stagger resistance',
    forecastReward: '+40% Salt-Forged Drops · +35% Item Rarity · +1.5% Key Odds',
    enemyHpPct: 50,
    enemyDmgPct: 16,
    enemySpdPct: 0,
    packSizePct: 15,
    trapMult: 0.15,
    extraMods: 0,
    rarityBonus: 35,
    craftBonus: 30,
    setBonus: 20,
    keyBonus: 1.5,
    specialTag: 'salt_crust'
  },
  glass: {
    id: 'glass',
    actNum: 2,
    regionId: 'moss_crypt',
    name: 'Glass Rain',
    landName: 'The Shatterfields',
    bossName: 'The Lensmaker',
    bossKey: 'gate',
    materialPrefix: 'Glass-Edged',
    materialKey: 'critDmg',
    materialLabel: '% Crit Damage (Glass-Edged)',
    materialVal: [16, 36],
    color: '#bdefff',
    accent: '#7fe0ff',
    elem: 'light',
    gatewayKind: 'prism_mirror',
    gatewayLabel: 'Fractured Prism Doorway',
    mysteryLine: 'Act II: A city of frozen shards where light cuts like wire. Disaster still seems random—until you notice the facets.',
    forecastDownside: 'Refracted foes strike +22% faster with +28% Crit/Light Damage',
    forecastReward: '+45% Glass-Edged Drops · +40% Item Rarity · +2% Key Odds',
    enemyHpPct: 25,
    enemyDmgPct: 28,
    enemySpdPct: 22,
    packSizePct: 10,
    trapMult: 0.25,
    extraMods: 0,
    rarityBonus: 40,
    craftBonus: 35,
    setBonus: 25,
    keyBonus: 2.0,
    specialTag: 'glass_shard'
  },
  ink: {
    id: 'ink',
    actNum: 3,
    regionId: 'sunken_aqueduct',
    name: 'Ink Rain',
    landName: 'The Black Archive',
    bossName: 'The Scrivener',
    bossKey: 'matron',
    materialPrefix: 'Ink-Bound',
    materialKey: 'skillDmgPct',
    materialLabel: '% Active Skill Damage (Ink-Bound)',
    materialVal: [10, 24],
    color: '#a389f4',
    accent: '#63e2c6',
    elem: 'cold',
    gatewayKind: 'archive_ladder',
    gatewayLabel: 'Drowned Archive Ladder',
    mysteryLine: 'Act III: The drowned ledgers reveal the truth—the sky is not sky. It is a Cistern, built by architects called the Wrights.',
    forecastDownside: 'Living script swells pack size +40% & adds +1 Cursed Affix to elites',
    forecastReward: '+50% Ink-Bound Drops · +45% Craft Orbs · +2% Key Odds',
    enemyHpPct: 35,
    enemyDmgPct: 20,
    enemySpdPct: 8,
    packSizePct: 40,
    trapMult: 0.2,
    extraMods: 1,
    rarityBonus: 45,
    craftBonus: 45,
    setBonus: 25,
    keyBonus: 2.0,
    specialTag: 'ink_script'
  },
  wax: {
    id: 'wax',
    actNum: 4,
    regionId: 'thornmire',
    name: 'Wax Rain',
    landName: 'The Tallow Deep',
    bossName: 'The Wick-King',
    bossKey: 'elder',
    materialPrefix: 'Wax-Sealed',
    materialKey: 'burnPct',
    materialLabel: '% Burn & Fire Damage (Wax-Sealed)',
    materialVal: [14, 30],
    color: '#ffb84d',
    accent: '#ff7a3d',
    elem: 'fire',
    gatewayKind: 'tallow_arch',
    gatewayLabel: 'Melted Tallow Archway',
    mysteryLine: 'Act IV: Melted candle-cities burning slow. The tallow seals prove the cracks were not accidents—they were opened from above.',
    forecastDownside: 'Slow-burning tallow ignites foes (+35% Fire Dmg & volatile eruptions)',
    forecastReward: '+50% Wax-Sealed Drops · +50% Set Piece Odds · +2% Key Odds',
    enemyHpPct: 35,
    enemyDmgPct: 35,
    enemySpdPct: 0,
    packSizePct: 15,
    trapMult: 0.45,
    extraMods: 0,
    rarityBonus: 45,
    craftBonus: 40,
    setBonus: 50,
    keyBonus: 2.0,
    specialTag: 'wax_burn'
  },
  rust: {
    id: 'rust',
    actNum: 5,
    regionId: 'obsidian_vault',
    name: 'Rust Rain',
    landName: 'The Iron Orchard',
    bossName: 'The Tap-Keeper',
    bossKey: 'warden',
    materialPrefix: 'Rust-Tempered',
    materialKey: 'dmgReduce',
    materialLabel: '% Damage Reduction (Rust-Tempered)',
    materialVal: [3, 7],
    color: '#d97852',
    accent: '#ff6b6b',
    elem: 'fire',
    gatewayKind: 'rust_ladder',
    gatewayLabel: 'Cistern Maintenance Ladder',
    mysteryLine: 'Act V: Corroded valves and brass conduits. The Wardens you slew were the Wrights’ own keepers, flushed through the leaks and gone feral.',
    forecastDownside: 'Corrosive ironwork doubles room traps & grants foes +45% Life',
    forecastReward: '+55% Rust-Tempered Drops · +55% Gold & Craft · +2.5% Key Odds',
    enemyHpPct: 45,
    enemyDmgPct: 26,
    enemySpdPct: 10,
    packSizePct: 20,
    trapMult: 0.9,
    extraMods: 0,
    rarityBonus: 50,
    craftBonus: 55,
    setBonus: 35,
    keyBonus: 2.5,
    specialTag: 'rust_trap'
  },
  hush: {
    id: 'hush',
    actNum: 6,
    regionId: 'elder_sanctum',
    name: 'Hush Rain',
    landName: 'The Quiet',
    bossName: 'The Mute Choir',
    bossKey: 'warden',
    materialPrefix: 'Hush-Forged',
    materialKey: 'resChaos',
    materialLabel: '% Chaos Resistance (Hush-Forged)',
    materialVal: [6, 14],
    color: '#9db4d9',
    accent: '#7fe0ff',
    elem: 'void',
    gatewayKind: 'hush_door',
    gatewayLabel: 'Soundless Velvet Threshold',
    mysteryLine: 'Act VI: No footstep, no blade-ring, no HUD chime. In the total silence of the Quiet, the Keeper finally speaks directly to you.',
    forecastDownside: 'Audio & combat chimes go silent · Elites gain +1 Cursed Mod & +30% Void/Chaos',
    forecastReward: '+65% Hush-Forged Drops · +60% Item Rarity · +3% Key Odds',
    enemyHpPct: 45,
    enemyDmgPct: 30,
    enemySpdPct: 14,
    packSizePct: 15,
    trapMult: 0.3,
    extraMods: 1,
    rarityBonus: 60,
    craftBonus: 50,
    setBonus: 50,
    keyBonus: 3.0,
    specialTag: 'hush_silence'
  },
  clear: {
    id: 'clear',
    actNum: 7,
    regionId: 'ashen_citadel',
    name: 'Clear Rain',
    landName: 'The Floor',
    bossName: 'The Keeper',
    bossKey: 'gate',
    materialPrefix: 'Clear-Washed',
    materialKey: 'resAll',
    materialLabel: '% All Elemental Res (Clear-Washed)',
    materialVal: [6, 13],
    color: '#e6f7ff',
    accent: '#ffe066',
    elem: 'chaos',
    gatewayKind: 'cistern_weir',
    gatewayLabel: 'Cistern Spillway Weir',
    mysteryLine: 'Act VII: Pure water that dissolves Residue—and humans made partly of it. The Keeper is the last Wright, rinsing the world clean so its makers can come home.',
    forecastDownside: 'Dissolving downpour cuts Healing -28% & empowers foes (+60% Life, +35% Dmg)',
    forecastReward: '+75% Clear-Washed Drops · +70% Set Odds · +3.5% Key Odds',
    enemyHpPct: 60,
    enemyDmgPct: 35,
    enemySpdPct: 12,
    packSizePct: 20,
    trapMult: 0.4,
    extraMods: 1,
    rarityBonus: 75,
    craftBonus: 60,
    setBonus: 70,
    keyBonus: 3.5,
    specialTag: 'clear_dissolve'
  }
};

export const RAIN_BY_REGION: Record<RegionId, RainDef> = {
  whisperwood: RAINS.salt,
  moss_crypt: RAINS.glass,
  sunken_aqueduct: RAINS.ink,
  thornmire: RAINS.wax,
  obsidian_vault: RAINS.rust,
  elder_sanctum: RAINS.hush,
  ashen_citadel: RAINS.clear
};

export interface VowDef {
  id: VowId;
  name: string;
  shortName: string;
  tagline: string;
  desc: string;
  endingScene: string;
  color: string;
  canopyTint: string;
  harborSkyTop: string;
  harborSkyBot: string;
  patronName: string;
  patronQuote: string;
  questHint: string;
  chaseUniqueName: string;
  chaseUniqueBase: string;
  chaseUniqueId: string;
  chaseUniqueText: string;
}

export const VOWS: Record<VowId, VowDef> = {
  seal: {
    id: 'seal',
    name: 'Vow of the Seal',
    shortName: 'Seal',
    tagline: 'Close the cracks one by one.',
    desc: 'You swear to mend the shattered Cistern with lead, tar, and stubborn craft. The Rains will end—even if their relics vanish with them.',
    endingScene:
      'When the Keeper fell, the Floor cracked wide and all seven Rains began pouring at once. Above Dry Harbor, you haul brass clamps and wax-tar into the rafters. The Overflow will not stop overnight—so you will seal it crack by crack.',
    color: '#f2c14e',
    canopyTint: '#c99738',
    harborSkyTop: '#241f1c',
    harborSkyBot: '#382e26',
    patronName: 'Cale Auron',
    patronQuote: '“Good. Stop listening to prayers and hand me a rivet hammer. Every crack has an edge—we cap them all.”',
    questHint: 'Forecast Bounty: Seal 2+ stacked Rains in any region to draw Wardens of the Overflow.',
    chaseUniqueName: 'Harborwright’s Rivet-Maul',
    chaseUniqueBase: 'hammer',
    chaseUniqueId: 'world',
    chaseUniqueText: 'Vow of the Seal Chase Relic · Tremendous impact that freezes & crushes leaking Residue.'
  },
  fall: {
    id: 'fall',
    name: 'Vow of the Fall',
    shortName: 'Let It Fall',
    tagline: 'See what the Rain makes.',
    desc: 'You refuse to dam the sky. The old world is already gone; what grows out of the Overflow may be strange, luminous, and alive.',
    endingScene:
      'When the Keeper fell, the Floor broke open and all seven Rains spilled together across the horizon. You step out from under Dry Harbor’s tattered awning and tilt your face upward. Let the Cistern empty—you mean to witness what blooms next.',
    color: '#63e2c6',
    canopyTint: '#3e9e8c',
    harborSkyTop: '#162528',
    harborSkyBot: '#243c3c',
    patronName: 'Sister Vessa',
    patronQuote: '“Do not fear the weather, Gleaner. The sky is weeping its oldest memories—walk gently and gather what takes root.”',
    questHint: 'Forecast Bounty: Layer contrasting Rains (Salt + Wax, Ink + Hush) to harvest hybrid Residue relics.',
    chaseUniqueName: 'Mercy-Bloom Greatbow',
    chaseUniqueBase: 'heavybow',
    chaseUniqueId: 'sky',
    chaseUniqueText: 'Vow of the Fall Chase Relic · Grants an extra wind-step and empowers airborne shots.'
  },
  redirect: {
    id: 'redirect',
    name: 'Vow of the Return',
    shortName: 'Redirect',
    tagline: 'Send the water back onto the Keeper’s world.',
    desc: 'The Wrights built the Cistern above your heads and opened the valves on purpose. You will invert the sluices and flood their clean home instead.',
    endingScene:
      'When the Keeper fell, the Floor split and the Overflow drowned the sky in seven colors. Beside Pell’s chalkboards, you invert the Wrights’ own prism schematics. If the makers want a clean world, let them drown in their own Residue first.',
    color: '#7fe0ff',
    canopyTint: '#4d7ec4',
    harborSkyTop: '#141c2e',
    harborSkyBot: '#213152',
    patronName: 'Pell, Quartermaster',
    patronQuote: '“Now that’s my kind of ledger. Every drop they dumped on us goes right back up the return pipe—with interest.”',
    questHint: 'Forecast Bounty: Hunt Keeper’s Echoes in the Overflow with 3 stacked Rains to invert the Cistern.',
    chaseUniqueName: 'Inverted Sluice-Staff',
    chaseUniqueBase: 'staff',
    chaseUniqueId: 'storm',
    chaseUniqueText: 'Vow of the Return Chase Relic · Channels Wright siphon conduits into cascading arc discharges.'
  }
};

export const VOW_ORDER: VowId[] = ['seal', 'fall', 'redirect'];

export interface AwningTierDef {
  tier: 1 | 2 | 3;
  name: string;
  maxForecastRains: number;
  goldCost: number;
  shardCost: number;
  desc: string;
}

export const AWNING_TIERS: AwningTierDef[] = [
  {
    tier: 1,
    name: 'Tier I · Patchwork Sailcloth',
    maxForecastRains: 1,
    goldCost: 0,
    shardCost: 0,
    desc: 'Keeps single Rains off Dry Harbor. Allows layering 1 Rain on Pell’s Forecast chalkboard.'
  },
  {
    tier: 2,
    name: 'Tier II · Wax-Treated Double Canopy',
    maxForecastRains: 2,
    goldCost: 850,
    shardCost: 18,
    desc: 'Reinforced Harbor awning. Unlocks layering 2 simultaneous Rains on the Forecast (+15% Material & Set drop odds).'
  },
  {
    tier: 3,
    name: 'Tier III · Wright-Brass Storm Vault',
    maxForecastRains: 3,
    goldCost: 2400,
    shardCost: 45,
    desc: 'Full Overflow shelter. Unlocks layering all 3 simultaneous Rains on the Forecast (+30% Material, Set & Key odds).'
  }
];

export const KEEPER_PIPE_WHISPERS: string[] = [
  '“...drip... drip... do you hear the cistern above your canvas, small gleaner?”',
  '“...salt preserves what must be weighed. glass shows what must be cut...”',
  '“...the Wrights built this reservoir long before your harbor stitched its first sail...”',
  '“...every crack was measured. every flood was scheduled...”',
  '“...the wardens below were mine once, before the leaks drove them hollow...”',
  '“...in the Quiet, you will finally hear me without the rain in the way...”',
  '“...I am not cruel. Clear Rain simply rinses the floor before the makers return...”',
  '“...the Floor broke. all seven Rains fall at once now. keep your Vow, Gleaner...”'
];

export function describeForecastCombo(rains: RainId[]): string {
  if (!rains.length) return 'Clear Skies · Standard Residue Expedition';
  if (rains.length === 1) {
    const r = RAINS[rains[0]];
    return `${r.name} Forecast · ${r.materialPrefix} chase gear active`;
  }
  const has = (id: RainId) => rains.includes(id);
  const synergies: string[] = [];
  if (has('salt') && has('wax')) synergies.push('Salt + Wax: Cured enemies ignite & shatter into burning crusts');
  if (has('glass') && has('ink')) synergies.push('Glass + Ink: Living prism scripts split volleys');
  if (has('rust') && has('clear')) synergies.push('Rust + Clear: Corrosive deluge amps traps & loot');
  if (has('hush')) synergies.push('Hush Active: Audio & chimes fall silent for maximum Hush-Forged odds');
  const names = rains.map((id) => RAINS[id].name).join(' + ');
  return synergies.length ? `${names} — ${synergies[0]}` : `${names} — Stacked Overflow Forecast`;
}

export function rainForActDepth(depth: number): RainDef {
  if (depth >= 19) return RAINS.clear;
  if (depth >= 16) return RAINS.hush;
  if (depth >= 11) return RAINS.rust;
  if (depth >= 7) return RAINS.wax;
  if (depth >= 5) return RAINS.ink;
  if (depth >= 3) return RAINS.glass;
  return RAINS.salt;
}

export function storyActFromProgress(deep: number, overflowUnlocked: boolean): number {
  if (overflowUnlocked) return 8;
  if (deep >= 19) return 7;
  if (deep >= 16) return 6;
  if (deep >= 11) return 5;
  if (deep >= 7) return 4;
  if (deep >= 5) return 3;
  if (deep >= 3) return 2;
  return 1;
}
