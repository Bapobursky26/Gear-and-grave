/* eslint-disable @typescript-eslint/no-explicit-any */
import type { RegionId } from './campaignRegions';

/* ============================================================================
   1. ESSENCE RESOURCE, CAMPAIGN ESSENCE BOSSES & NON-SUMMONER AURAS
   ============================================================================ */

export interface EssenceBossDef {
  id: string;
  name: string;
  title: string;
  region: RegionId;
  minDepth: number;
  areaLvl: number;
  rewardEssence: number; // +25 permanent Essence each (4 bosses = 100 base Essence)
  color: string;
  spr: string;
  elem: 'phys' | 'fire' | 'cold' | 'light' | 'void' | 'chaos';
  lore: string;
}

export const ESSENCE_BOSSES: EssenceBossDef[] = [
  {
    id: 'ess_boss_1',
    name: 'OSSIARCH OF THE SALT ROOT',
    title: 'Essence Warden I · +25 Base Essence',
    region: 'whisperwood',
    minDepth: 2,
    areaLvl: 8,
    rewardEssence: 25,
    color: '#7fe0ff',
    spr: 'necro',
    elem: 'cold',
    lore: 'An orchard spirit bound in brine crystals; defeating it opens your first 25 Essence conduit.'
  },
  {
    id: 'ess_boss_2',
    name: 'PRISMATIC CHOIRMASTER',
    title: 'Essence Warden II · +25 Base Essence',
    region: 'sunken_aqueduct',
    minDepth: 6,
    areaLvl: 20,
    rewardEssence: 25,
    color: '#a389f4',
    spr: 'arcmage',
    elem: 'light',
    lore: 'Chants living ink into hollow vessels beneath the Black Archive.'
  },
  {
    id: 'ess_boss_3',
    name: 'TALLOW MARIONETTE',
    title: 'Essence Warden III · +25 Base Essence',
    region: 'thornmire',
    minDepth: 9,
    areaLvl: 38,
    rewardEssence: 25,
    color: '#ffb84d',
    spr: 'weaver',
    elem: 'fire',
    lore: 'A waxen puppeteer animating dozens of wick-souls across the Tallow Deep.'
  },
  {
    id: 'ess_boss_4',
    name: 'THE SILENT SHEPHERD',
    title: 'Essence Warden IV · +25 Base Essence (100 Base Cap)',
    region: 'elder_sanctum',
    minDepth: 17,
    areaLvl: 76,
    rewardEssence: 25,
    color: '#e056fd',
    spr: 'reaper',
    elem: 'chaos',
    lore: 'Herds forgotten echoes in The Quiet. Claiming its core unlocks the full 100 base Essence capacity.'
  }
];

export interface EssenceAuraDef {
  id: string;
  name: string;
  cost: number; // Essence reserved while active
  unlockShards: number;
  unlockGold: number;
  reqLvl: number;
  color: string;
  icon: string;
  vfxStyle: string;
  recommendedFor: string;
  desc: string;
  effects: Record<string, number>;
}

export const ESSENCE_AURAS: EssenceAuraDef[] = [
  {
    id: 'aura_haste',
    name: 'Haste Aura',
    cost: 35,
    unlockShards: 8,
    unlockGold: 180,
    reqLvl: 6,
    color: '#54d17a',
    icon: '⚡',
    vfxStyle: 'wind_streaks',
    recommendedFor: 'Ranger / Swift',
    desc: 'Reserves 35 Essence: +18% Attack Speed, +16% Move Speed, +12% Skill Cooldown Recovery. (Shares in Co-op)',
    effects: { haste: 18, move: 16, cdr: 12 }
  },
  {
    id: 'aura_thorns',
    name: 'Thorn Skin Aura',
    cost: 35,
    unlockShards: 8,
    unlockGold: 180,
    reqLvl: 6,
    color: '#ff9a47',
    icon: '✴',
    vfxStyle: 'bramble_spurs',
    recommendedFor: 'Warrior / Tank',
    desc: 'Reserves 35 Essence: Reflects 260% of damage taken back to attackers, +45 Armor & +6% DR. (Shares in Co-op)',
    effects: { thornsPct: 260, armor: 45, dmgReduce: 6 }
  },
  {
    id: 'aura_clarity',
    name: 'Arcane Clarity Aura',
    cost: 46,
    unlockShards: 10,
    unlockGold: 240,
    reqLvl: 10,
    color: '#7fe0ff',
    icon: '✦',
    vfxStyle: 'arcane_glyphs',
    recommendedFor: 'Mage / Caster',
    desc: 'Reserves 46 Essence: +24% Elemental Damage, +20% Active Skill Damage & +14% Skill CDR. (Shares in Co-op)',
    effects: { elem: 24, skillDmgPct: 20, cdr: 14 }
  },
  {
    id: 'aura_grace',
    name: 'Phantom Grace Aura',
    cost: 35,
    unlockShards: 8,
    unlockGold: 200,
    reqLvl: 8,
    color: '#a8f288',
    icon: '◈',
    vfxStyle: 'mist_veil',
    recommendedFor: 'Ranger / Evasion',
    desc: 'Reserves 35 Essence: +220 Flat Evasion Rating, +24% Increased Evasion & +15% Dodge Recovery. (Shares in Co-op)',
    effects: { evasion: 220, evasionPct: 24, dodgeCd: 15 }
  },
  {
    id: 'aura_discipline',
    name: 'Discipline Ward Aura',
    cost: 40,
    unlockShards: 10,
    unlockGold: 240,
    reqLvl: 10,
    color: '#60a5fa',
    icon: '❖',
    vfxStyle: 'hex_shield',
    recommendedFor: 'Mage / Summoner',
    desc: 'Reserves 40 Essence: +120 Flat Energy Shield, +22% Max Energy Shield & +35% ES Recharge Rate. (Shares in Co-op)',
    effects: { maxES: 120, esPct: 22, esRechargePct: 35 }
  },
  {
    id: 'aura_purity',
    name: 'Purity of the Rains',
    cost: 45,
    unlockShards: 12,
    unlockGold: 290,
    reqLvl: 14,
    color: '#ffe066',
    icon: '❂',
    vfxStyle: 'prism_halo',
    recommendedFor: 'All Classes',
    desc: 'Reserves 45 Essence: +22% All Elemental Resistances & +10% Chaos Resistance. (Shares in Co-op)',
    effects: { resAll: 22, resChaos: 10 }
  },
  {
    id: 'aura_precision',
    name: 'Deadeye Precision Aura',
    cost: 38,
    unlockShards: 7,
    unlockGold: 160,
    reqLvl: 4,
    color: '#f2c14e',
    icon: '◎',
    vfxStyle: 'sight_reticle',
    recommendedFor: 'Crit Builds',
    desc: 'Reserves 38 Essence: +0.5% Base Weapon Crit, +34% Increased Crit Chance & +24% Crit Damage. (Shares in Co-op)',
    effects: { flatBaseCrit: 0.5, crit: 34, critDmg: 24 }
  },
  {
    id: 'aura_vitality',
    name: 'Sanguine Vitality Aura',
    cost: 30,
    unlockShards: 7,
    unlockGold: 160,
    reqLvl: 4,
    color: '#ff5d7a',
    icon: '♥',
    vfxStyle: 'crimson_pulse',
    recommendedFor: 'Sustain',
    desc: 'Reserves 30 Essence: +14% Max Life, +2.5% Max Life Regen/sec & +2% Life Leech. (Shares in Co-op)',
    effects: { maxLifePct: 14, regenPct: 2.5, leech: 2 }
  },
  {
    id: 'aura_command',
    name: 'Sovereign Command Aura',
    cost: 50,
    unlockShards: 12,
    unlockGold: 290,
    reqLvl: 14,
    color: '#c98aff',
    icon: '♛',
    vfxStyle: 'royal_crown',
    recommendedFor: 'Summoner',
    desc: 'Reserves 50 Essence: +38% Minion Damage, +24% Minion Attack Speed & +16% Minion Crit Chance. (Shares in Co-op)',
    effects: { minionDmgPct: 38, minionSpdPct: 24, minionCrit: 16 }
  },
  // === 6 NEW BALANCED OFFENSIVE & TACTICAL AURAS ===
  {
    id: 'aura_wrath',
    name: 'Stormwrath Aura',
    cost: 46,
    unlockShards: 10,
    unlockGold: 240,
    reqLvl: 12,
    color: '#38bdf8',
    icon: '☈',
    vfxStyle: 'storm_arcs',
    recommendedFor: 'Offensive · Lightning',
    desc: 'Reserves 46 Essence: +16% Elemental Damage, +9% Attack Speed & +20% Chain Lightning Damage. (Shares in Co-op)',
    effects: { elem: 16, haste: 9, chainPct: 20 }
  },
  {
    id: 'aura_hatred',
    name: 'Rimebite Aura',
    cost: 46,
    unlockShards: 10,
    unlockGold: 240,
    reqLvl: 12,
    color: '#67e8f9',
    icon: '❄',
    vfxStyle: 'frost_flakes',
    recommendedFor: 'Offensive · Cold/Brittle',
    desc: 'Reserves 46 Essence: +14% Elemental Damage, +16% Damage vs Chilled/Frozen & +12% Chill Potency. (Shares in Co-op)',
    effects: { elem: 14, dmgVsChilled: 16, chillBonus: 12 }
  },
  {
    id: 'aura_anger',
    name: 'Cinderfury Aura',
    cost: 46,
    unlockShards: 10,
    unlockGold: 240,
    reqLvl: 12,
    color: '#ff6b3d',
    icon: '🜂',
    vfxStyle: 'ember_ring',
    recommendedFor: 'Offensive · Fire/Burn',
    desc: 'Reserves 46 Essence: +16% Elemental Damage, +22% Burn Damage & +12% Crit Damage. (Shares in Co-op)',
    effects: { elem: 16, burnPct: 22, critDmg: 12 }
  },
  {
    id: 'aura_zealotry',
    name: 'Aether Zealotry',
    cost: 52,
    unlockShards: 12,
    unlockGold: 290,
    reqLvl: 16,
    color: '#e056fd',
    icon: '✧',
    vfxStyle: 'void_stars',
    recommendedFor: 'Offensive · Spell Crit',
    desc: 'Reserves 52 Essence: +28% Increased Crit Chance, +16% Active Skill Damage & +10% Skill AoE. (Shares in Co-op)',
    effects: { crit: 28, skillDmgPct: 16, aoePct: 10 }
  },
  {
    id: 'aura_pride',
    name: 'Dreadbreaker Aura',
    cost: 52,
    unlockShards: 12,
    unlockGold: 290,
    reqLvl: 16,
    color: '#ef4444',
    icon: '⚔',
    vfxStyle: 'crimson_blades',
    recommendedFor: 'Offensive · Phys/Finisher',
    desc: 'Reserves 52 Essence: +16% Physical Damage, +14% Melee Damage & +16% Combo Finisher Damage. (Shares in Co-op)',
    effects: { physDmgPct: 16, meleeDmgPct: 14, finisherDmgPct: 16 }
  },
  {
    id: 'aura_bastion',
    name: 'Bulwark Aegis Aura',
    cost: 35,
    unlockShards: 8,
    unlockGold: 200,
    reqLvl: 8,
    color: '#cbd5e1',
    icon: '⛨',
    vfxStyle: 'iron_bastion',
    recommendedFor: 'Parry / Guard Tank',
    desc: 'Reserves 35 Essence: +55 Armor, +7% Damage Reduction & +30% Parry Counter Damage. (Shares in Co-op)',
    effects: { armor: 55, dmgReduce: 7, parryDmgPct: 30 }
  }
];

export const ESSENCE_AURA_BY_ID: Record<string, EssenceAuraDef> = ESSENCE_AURAS.reduce((acc, a) => {
  acc[a.id] = a;
  return acc;
}, {} as Record<string, EssenceAuraDef>);

/* ============================================================================
   1B. "CAST ON" ESSENCE META GEMS (100 ESSENCE EACH, 0->100% TRIGGER METER)
   ============================================================================ */

export type CastOnGemId = 'cast_on_crit' | 'cast_on_evade' | 'cast_on_ailment';

export interface CastOnGemDef {
  id: CastOnGemId;
  name: string;
  shortName: string;
  cost: number; // 100 Essence each
  unlockShards: number;
  unlockGold: number;
  reqLvl: number;
  color: string;
  icon: string;
  triggerLabel: string;
  meterPerProc: number;
  meterSecondary?: number;
  internalCd: number; // small safety floor (seconds) to prevent runaway lag loops
  desc: string;
}

export const CAST_ON_GEMS: CastOnGemDef[] = [
  {
    id: 'cast_on_crit',
    name: 'Cast on Crit',
    shortName: 'CoC',
    cost: 100,
    unlockShards: 16,
    unlockGold: 380,
    reqLvl: 18,
    color: '#ffe066',
    icon: '✦',
    triggerLabel: 'Critical Strikes (incl. Summons)',
    meterPerProc: 28,
    meterSecondary: 14,
    internalCd: 0.35,
    desc: 'Reserves 100 Essence: Critical Hits from you or your summons charge Energy (+28%, +22% summon crits). At 100%, auto-casts the slotted Skill Gem!'
  },
  {
    id: 'cast_on_evade',
    name: 'Cast on Evade',
    shortName: 'CoE',
    cost: 100,
    unlockShards: 13,
    unlockGold: 300,
    reqLvl: 12,
    color: '#54d17a',
    icon: '◈',
    triggerLabel: 'Evades & Dodges',
    meterPerProc: 42,
    meterSecondary: 28,
    internalCd: 0.35,
    desc: 'Reserves 100 Essence: Evading enemy attacks (+42%) or Dodge-Rolling (+28%, 6s CD) charges Energy. At 100%, automatically casts the slotted Skill Gem!'
  },
  {
    id: 'cast_on_ailment',
    name: 'Cast on Ailment',
    shortName: 'CoA',
    cost: 100,
    unlockShards: 14,
    unlockGold: 340,
    reqLvl: 16,
    color: '#e056fd',
    icon: '☣',
    triggerLabel: 'Ailments & DoTs (incl. Summons)',
    meterPerProc: 18,
    meterSecondary: 7,
    internalCd: 0.4,
    desc: 'Reserves 100 Essence: Inflicting Burn, Poison, Chill, Shock, or Wither (including from summons, +16–18%) and DoT ticks (+7%) charge Energy!'
  }
];

export const CAST_ON_BY_ID: Record<CastOnGemId, CastOnGemDef> = CAST_ON_GEMS.reduce((acc, g) => {
  acc[g.id] = g;
  return acc;
}, {} as Record<CastOnGemId, CastOnGemDef>);

/* ============================================================================
   1C. ESSENCE SUPPORT GEMS (FOR AURAS, PASSIVE MINIONS & CAST-ON META GEMS)
   ============================================================================ */

export type EssenceSupportTarget = 'aura' | 'minion' | 'cast_on' | 'any';

export interface EssenceSupportDef {
  id: string;
  name: string;
  code: string;
  color: string;
  cost: number; // gold cost at trainer / broker
  req: number;
  targets: EssenceSupportTarget[];
  desc: string;
  isLineage?: boolean;
  lineageTitle?: string;
  mods: {
    resCostMult?: number; // e.g. 0.84 = -16% Essence reservation cost
    energyGainPct?: number; // +% Cast-On trigger meter charge rate
    triggerDmgPct?: number; // +% Cast-On triggered skill damage
    doubleTriggerChance?: number; // 0..1 chance for Cast-On to fire twice
    triggerAoePct?: number; // +% Cast-On AoE
    triggerExtraProj?: number; // +extra projectiles on Cast-On
    auraEffPct?: number; // +% Aura effect on linked aura
    auraMovePct?: number; // +Move speed while linked aura active
    auraCdrPct?: number; // +CDR while linked aura active
    auraDmgPct?: number; // +% Total Damage while linked aura active
    auraCritDmg?: number; // +% Crit Damage while linked aura active
    auraAllRes?: number; // +% All Elemental Res while linked aura active
    auraArmorPct?: number; // +% Armor while linked aura active
    auraLifePct?: number; // +% Max Life while linked aura active
    auraHastePct?: number; // +% Attack Speed while linked aura active
    auraMinionDmgPct?: number; // +% Minion Damage while linked aura active
    auraMinionSpdPct?: number; // +% Minion Speed while linked aura active
    auraSkillDmgPct?: number; // +% Active Skill Damage while linked aura active
    minionDmgPct?: number; // +% Minion damage on linked minion
    minionSpdPct?: number; // +% Minion speed on linked minion
    minionMarkedDmgPct?: number; // +% Minion damage vs Marked foes
    minionCrit?: number; // +% Minion crit chance
    esPct?: number; // +% Max ES per linked gem
    esDelayPct?: number; // -% ES Recharge delay
  };
}

export const ESSENCE_SUPPORTS: Record<string, EssenceSupportDef> = {
  ess_sup_efficiency: {
    id: 'ess_sup_efficiency',
    name: 'Enlighten Binding',
    code: 'ENL',
    color: '#7fe0ff',
    cost: 16,
    req: 12,
    targets: ['any'],
    desc: 'Reduces Essence reservation cost of the linked Aura, Minion, or Cast-On gem by 16% (up to -28% at Rank 5).',
    mods: { resCostMult: 0.84 }
  },
  ess_sup_energy: {
    id: 'ess_sup_energy',
    name: 'Kinetic Conduit',
    code: 'KIN',
    color: '#ffe066',
    cost: 18,
    req: 16,
    targets: ['cast_on'],
    desc: '+28% faster Trigger Energy meter charge on the linked Cast-On gem.',
    mods: { energyGainPct: 28 }
  },
  ess_sup_echo: {
    id: 'ess_sup_echo',
    name: 'Resonant Trigger',
    code: 'RES',
    color: '#e056fd',
    cost: 22,
    req: 28,
    targets: ['cast_on'],
    desc: '+16% MORE triggered skill damage (soft-capped at +45%) & 18% chance (max 35%) for linked Cast-On gem to cast twice.',
    mods: { triggerDmgPct: 16, doubleTriggerChance: 0.18 }
  },
  ess_sup_overcharge: {
    id: 'ess_sup_overcharge',
    name: 'Overclocked Meta',
    code: 'OVC',
    color: '#ff9a47',
    cost: 20,
    req: 24,
    targets: ['cast_on'],
    desc: 'Triggered skill gains +24% Area of Effect, +1 Extra Projectile & +12% Trigger Energy Gain.',
    mods: { triggerAoePct: 24, triggerExtraProj: 1, energyGainPct: 12 }
  },
  ess_sup_generosity: {
    id: 'ess_sup_generosity',
    name: 'Amplified Resonance',
    code: 'AMP',
    color: '#f2c14e',
    cost: 16,
    req: 14,
    targets: ['aura'],
    desc: '+34% increased Aura Effect on the linked Essence Aura.',
    mods: { auraEffPct: 34 }
  },
  ess_sup_swift_aura: {
    id: 'ess_sup_swift_aura',
    name: 'Quicksilver Resonance',
    code: 'QSR',
    color: '#54d17a',
    cost: 18,
    req: 20,
    targets: ['aura'],
    desc: 'Linked Aura additionally grants +10% Move Speed and +12% Skill Cooldown Recovery.',
    mods: { auraMovePct: 10, auraCdrPct: 12 }
  },
  ess_sup_bulwark_choir: {
    id: 'ess_sup_bulwark_choir',
    name: 'Bulwark Choir',
    code: 'BLW',
    color: '#93c5fd',
    cost: 18,
    req: 18,
    targets: ['aura'],
    desc: 'Linked Aura additionally grants +22% Armor and +12% All Elemental Resistances.',
    mods: { auraArmorPct: 22, auraAllRes: 12 }
  },
  ess_sup_blood_hymn: {
    id: 'ess_sup_blood_hymn',
    name: 'Crimson Hymn',
    code: 'CRM',
    color: '#fb7185',
    cost: 20,
    req: 22,
    targets: ['aura'],
    desc: 'Linked Aura additionally grants +14% Max Life and +16% Total Damage.',
    mods: { auraLifePct: 14, auraDmgPct: 16 }
  },
  ess_sup_keen_cadence: {
    id: 'ess_sup_keen_cadence',
    name: 'Keen Cadence',
    code: 'KNC',
    color: '#fbbf24',
    cost: 20,
    req: 26,
    targets: ['aura'],
    desc: 'Linked Aura additionally grants +14% Attack Speed and +28% Crit Damage.',
    mods: { auraHastePct: 14, auraCritDmg: 28 }
  },
  ess_sup_arcane_chorus: {
    id: 'ess_sup_arcane_chorus',
    name: 'Arcane Chorus',
    code: 'ARC',
    color: '#c084fc',
    cost: 22,
    req: 28,
    targets: ['aura'],
    desc: 'Linked Aura additionally grants +32% Active Skill Damage and +20% Aura Effect.',
    mods: { auraSkillDmgPct: 32, auraEffPct: 20 }
  },
  ess_sup_frenzy: {
    id: 'ess_sup_frenzy',
    name: 'Bloodlust Tether',
    code: 'BLD',
    color: '#ff5d6c',
    cost: 16,
    req: 10,
    targets: ['minion'],
    desc: 'Linked Minions gain +26% Attack Speed and +24% Minion Damage.',
    mods: { minionSpdPct: 26, minionDmgPct: 24 }
  },
  ess_sup_elemental_army: {
    id: 'ess_sup_elemental_army',
    name: 'Prismatic Tether',
    code: 'PRT',
    color: '#60a5fa',
    cost: 18,
    req: 18,
    targets: ['minion'],
    desc: 'Linked Minions gain +40% Minion Damage and +26% Minion Damage vs Marked foes.',
    mods: { minionDmgPct: 40, minionMarkedDmgPct: 26 }
  },
  ess_sup_brutal_swarm: {
    id: 'ess_sup_brutal_swarm',
    name: 'Executioner Tether',
    code: 'EXE',
    color: '#c98aff',
    cost: 22,
    req: 30,
    targets: ['minion'],
    desc: 'Linked Minions gain +32% Crit Chance and +30% Minion Damage.',
    mods: { minionCrit: 32, minionDmgPct: 30 }
  },
  ess_sup_warding_tether: {
    id: 'ess_sup_warding_tether',
    name: 'Aegis Conduit',
    code: 'AEG',
    color: '#9bf2ea',
    cost: 20,
    req: 22,
    targets: ['any'],
    desc: 'Grants +12% Max Energy Shield & -10% ES Recharge Delay while the linked Essence Gem is active.',
    mods: { esPct: 12, esDelayPct: 10 }
  },
  // === RARE PoE2-STYLE LINEAGE ESSENCE & AURA SUPPORTS ===
  ess_lin_first_bell: {
    id: 'ess_lin_first_bell',
    name: 'Choir of the First Bell',
    code: 'LIN-B',
    color: '#fde047',
    cost: 65,
    req: 48,
    targets: ['aura'],
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: -22% Aura Essence Reservation, +52% Aura Effect & +18% Skill Cooldown Recovery.',
    mods: { resCostMult: 0.78, auraEffPct: 52, auraCdrPct: 18 }
  },
  ess_lin_sunken_crown: {
    id: 'ess_lin_sunken_crown',
    name: 'Aegis of the Sunken Crown',
    code: 'LIN-C',
    color: '#38bdf8',
    cost: 68,
    req: 52,
    targets: ['aura'],
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: Linked Aura grants +24% Max Life, +34% Armor, +24% Max Energy Shield & +18% All Elemental Res.',
    mods: { auraLifePct: 24, auraArmorPct: 34, esPct: 24, auraAllRes: 18 }
  },
  ess_lin_sovereign_overdrive: {
    id: 'ess_lin_sovereign_overdrive',
    name: "Sovereign's Overdrive",
    code: 'LIN-O',
    color: '#f472b6',
    cost: 72,
    req: 56,
    targets: ['aura'],
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: Linked Aura grants +38% Total Damage, +22% Attack Speed, +58% Crit Damage & +28% Aura Effect.',
    mods: { auraDmgPct: 38, auraHastePct: 22, auraCritDmg: 58, auraEffPct: 28 }
  },
  ess_lin_hollow_banner: {
    id: 'ess_lin_hollow_banner',
    name: 'Hollow Legion Banner',
    code: 'LIN-H',
    color: '#c084fc',
    cost: 70,
    req: 54,
    targets: ['aura', 'minion'],
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: Grants +68% Minion Damage, +34% Minion Attack Speed, +24% Minion Crit & +36% Aura Effect.',
    mods: { auraMinionDmgPct: 68, auraMinionSpdPct: 34, minionDmgPct: 68, minionSpdPct: 34, minionCrit: 24, auraEffPct: 36 }
  }
};

export const ESSENCE_SUPPORT_IDS = Object.keys(ESSENCE_SUPPORTS);

export function isEssenceSupportCompatible(targetKind: 'aura' | 'minion' | 'cast_on', supId: string): boolean {
  const def = ESSENCE_SUPPORTS[supId];
  if (!def) return false;
  return def.targets.includes('any') || def.targets.includes(targetKind);
}

/* ============================================================================
   2. SUMMONER PASSIVE MINIONS (RESERVED BY ESSENCE, ALWAYS ACTIVE)
   ============================================================================ */

export type MinionArchetypeId =
  | 'skel_vanguard'
  | 'glass_wraith'
  | 'ink_sentinel'
  | 'tallow_golem'
  | 'storm_sprite'
  | 'abyss_reaper';

export interface MinionBlueprint {
  id: MinionArchetypeId;
  name: string;
  essenceCost: number;
  unlockShards: number;
  unlockGold: number;
  reqLvl: number;
  maxBase: number; // default max copies without bonus maxMinions
  role: 'melee' | 'ranged' | 'tank' | 'flyer';
  elem: 'phys' | 'fire' | 'cold' | 'light' | 'chaos';
  hpRatio: number; // % of hero max life
  dmgRatio: number; // % of hero base damage
  speed: number;
  range: number;
  atkCd: number;
  color: string;
  glow: string;
  desc: string;
}

export const MINION_BLUEPRINTS: Record<MinionArchetypeId, MinionBlueprint> = {
  skel_vanguard: {
    id: 'skel_vanguard',
    name: 'Saltbone Vanguard',
    essenceCost: 22,
    unlockShards: 4,
    unlockGold: 90,
    reqLvl: 1,
    maxBase: 3,
    role: 'melee',
    elem: 'phys',
    hpRatio: 0.72,
    dmgRatio: 0.58,
    speed: 135,
    range: 28,
    atkCd: 0.78,
    color: '#e8eef5',
    glow: '#9ad3ff',
    desc: 'Fast melee skeleton warrior that leaps between platforms and slashes nearby foes.'
  },
  glass_wraith: {
    id: 'glass_wraith',
    name: 'Prism Wraith',
    essenceCost: 28,
    unlockShards: 7,
    unlockGold: 165,
    reqLvl: 6,
    maxBase: 3,
    role: 'flyer',
    elem: 'cold',
    hpRatio: 0.55,
    dmgRatio: 0.68,
    speed: 155,
    range: 175,
    atkCd: 0.92,
    color: '#7fe0ff',
    glow: '#bdefff',
    desc: 'Hovering spectral archer firing piercing Cold bolts that Chill foes.'
  },
  ink_sentinel: {
    id: 'ink_sentinel',
    name: 'Inkbound Construct',
    essenceCost: 34,
    unlockShards: 10,
    unlockGold: 230,
    reqLvl: 12,
    maxBase: 2,
    role: 'ranged',
    elem: 'chaos',
    hpRatio: 0.85,
    dmgRatio: 0.82,
    speed: 120,
    range: 165,
    atkCd: 1.05,
    color: '#c98aff',
    glow: '#e056fd',
    desc: 'Conjured Wright script-mage hurling Chaos orbs that inflict Wither.'
  },
  tallow_golem: {
    id: 'tallow_golem',
    name: 'Tallow Iron Golem',
    essenceCost: 48,
    unlockShards: 13,
    unlockGold: 320,
    reqLvl: 18,
    maxBase: 1,
    role: 'tank',
    elem: 'fire',
    hpRatio: 1.85,
    dmgRatio: 1.15,
    speed: 98,
    range: 36,
    atkCd: 1.25,
    color: '#ff9a47',
    glow: '#ff6b3d',
    desc: 'Colossal molten sentinel that taunts enemies and slams the floor in fiery shockwaves.'
  },
  storm_sprite: {
    id: 'storm_sprite',
    name: 'Cistern Storm Sprite',
    essenceCost: 26,
    unlockShards: 6,
    unlockGold: 140,
    reqLvl: 4,
    maxBase: 3,
    role: 'flyer',
    elem: 'light',
    hpRatio: 0.5,
    dmgRatio: 0.62,
    speed: 175,
    range: 155,
    atkCd: 0.72,
    color: '#ffe066',
    glow: '#fff3a1',
    desc: 'Darting voltaic spirit unleashing rapid Chain Lightning bolts.'
  },
  abyss_reaper: {
    id: 'abyss_reaper',
    name: 'Hollow Sovereign Reaper',
    essenceCost: 55,
    unlockShards: 16,
    unlockGold: 420,
    reqLvl: 26,
    maxBase: 1,
    role: 'melee',
    elem: 'chaos',
    hpRatio: 1.5,
    dmgRatio: 1.48,
    speed: 158,
    range: 42,
    atkCd: 0.85,
    color: '#e056fd',
    glow: '#ff4d79',
    desc: 'Apex spectral executioner cleaving wide Chaos crescents with high crit rate.'
  }
};

export const MINION_ORDER: MinionArchetypeId[] = [
  'skel_vanguard',
  'glass_wraith',
  'storm_sprite',
  'ink_sentinel',
  'tallow_golem',
  'abyss_reaper'
];

export const SCEPTRE_INNATE_MINIONS: Record<string, { minion: MinionArchetypeId; bonusCount: number; label: string }> = {
  sceptre_bone: { minion: 'skel_vanguard', bonusCount: 1, label: 'Innate: +1 Free Saltbone Vanguard' },
  sceptre_prism: { minion: 'glass_wraith', bonusCount: 1, label: 'Innate: +1 Free Prism Wraith' },
  sceptre_tallow: { minion: 'tallow_golem', bonusCount: 1, label: 'Innate: +1 Free Tallow Golem' },
  sceptre_storm: { minion: 'storm_sprite', bonusCount: 2, label: 'Innate: +2 Free Storm Sprites' },
  sceptre_hollow: { minion: 'abyss_reaper', bonusCount: 1, label: 'Innate: +1 Free Hollow Reaper' }
};

/* ============================================================================
   3. EVASION RATING vs ENEMY ACCURACY + ENERGY SHIELD FORMULAS
   ============================================================================ */

/** Enemies scale hidden Precision (Accuracy) with level and prestige: Level 1 = 100 Precision */
export function calcEnemyAccuracy(areaLvl: number, prestigeLvl = 0): number {
  const lvl = Math.max(1, areaLvl || 1);
  const base = 100 + (lvl - 1) * 34 + Math.pow(lvl - 1, 1.42) * 3.5;
  const pBonus = prestigeLvl > 0 ? prestigeLvl * 38 : 0;
  return Math.round(base + pBonus);
}

/**
 * Evasion Rating vs Enemy Precision formula:
 * - Flat additive Evasion is multiplied by global % Evasion (e.g. 100 + 100% = 200 Evasion).
 * - Against a Lv.1 enemy (100 Precision), 200 Evasion gives 200 / (200 + 100 * 2) = 50% Evade Chance.
 * - Capped at 80% evade chance from rating.
 */
export function calcEvasionChanceFromRating(evasionRating: number, enemyAccuracy: number): number {
  const ev = Math.max(0, evasionRating || 0);
  if (ev <= 0) return 0;
  const acc = Math.max(50, enemyAccuracy || 100);
  const raw = ev / (ev + acc * 2);
  return Math.min(0.8, Math.max(0, raw));
}

/**
 * Armor Rating vs Enemy Level & Physical Hit Magnitude (strictly Physical damage only — never Elemental/Chaos):
 * - Flat additive Armor is multiplied by global % Armor (local armor mods apply locally per armor piece first).
 * - Scales cleanly against enemy level and hit size, capped at 82% Physical Damage Reduction.
 */
export function calcArmorPhysDR(armorRating: number, enemyLvl: number, incomingPhysHit = 0, prestigeLvl = 0): number {
  const ar = Math.max(0, armorRating || 0);
  if (ar <= 0) return 0;
  const lvl = Math.max(1, enemyLvl || 1);
  const enemyPhysPen =
    100 + (lvl - 1) * 20 + Math.pow(lvl - 1, 1.2) * 1.6 + Math.max(0, incomingPhysHit) * 1.8 + (prestigeLvl > 0 ? prestigeLvl * 20 : 0);
  const raw = ar / (ar + enemyPhysPen * 1.45);
  // Hard mitigation floor based on Armor investment so Armor always meaningfully reduces physical hits at depth
  const floor = Math.min(0.28, ar / (ar + 850));
  return Math.min(0.82, Math.max(floor, raw));
}

export function isBeltBase(base: string | undefined | null): boolean {
  return base === 'belt' || (typeof base === 'string' && base.startsWith('belt_'));
}

export function isBucklerBase(base: string | undefined | null): boolean {
  return base === 'buckler' || (typeof base === 'string' && base.startsWith('buckler_'));
}

export function isShieldBase(base: string | undefined | null): boolean {
  return base === 'shield' || (typeof base === 'string' && base.startsWith('shield_'));
}

export const ES_RECHARGE_DELAY = 3.6; // 3.6s out of combat after being hit before ES starts recharging (reducible via Skill Web)
export const ES_BASE_RECHARGE_RATE = 0.28; // 28% of max ES per second once recharge begins

/* ============================================================================
   4. EXTRA WEAPON BASES (SCEPTRES & ORBS/BALLS) + EVASION / ES / HYBRID ARMORS
   ============================================================================ */

export const EXTRA_ITEM_BASES: Record<string, any> = {
  // === MULTIPLE SCEPTRES (MAIN-HAND: COMMAND BOLTS MARK TARGETS + BUILT-IN MINIONS) ===
  sceptre_bone: {
    slot: 'main',
    twoH: false,
    name: 'Bone Sceptre',
    req: 1,
    dmg: 10,
    cd: 0.36,
    spd: 420,
    rng: 195,
    kind: 'magic',
    wClass: 'sceptre',
    crit: 6,
    sock: 2,
    innateMinion: 'skel_vanguard',
    implicit: { minionDmgPct: 10 }
  },
  sceptre_prism: {
    slot: 'main',
    twoH: false,
    name: 'Prism Sceptre',
    req: 12,
    dmg: 11,
    cd: 0.34,
    spd: 430,
    rng: 205,
    kind: 'magic',
    wClass: 'sceptre',
    crit: 7,
    sock: 2,
    innateMinion: 'glass_wraith',
    implicit: { minionDmgPct: 16, minionSpdPct: 6 }
  },
  sceptre_storm: {
    slot: 'main',
    twoH: false,
    name: 'Voltaic Sceptre',
    req: 24,
    dmg: 12,
    cd: 0.32,
    spd: 440,
    rng: 210,
    kind: 'magic',
    wClass: 'sceptre',
    crit: 7.5,
    sock: 2,
    innateMinion: 'storm_sprite',
    implicit: { minionSpdPct: 10, essenceFlat: 10 }
  },
  sceptre_tallow: {
    slot: 'main',
    twoH: false,
    name: 'Tallow Censer-Sceptre',
    req: 38,
    dmg: 13,
    cd: 0.37,
    spd: 410,
    rng: 200,
    kind: 'magic',
    wClass: 'sceptre',
    crit: 7,
    sock: 3,
    innateMinion: 'tallow_golem',
    implicit: { minionSpdPct: 16, minionDmgPct: 20 }
  },
  sceptre_hollow: {
    slot: 'main',
    twoH: false,
    name: 'Hollow Sovereign Sceptre',
    req: 58,
    dmg: 14,
    cd: 0.34,
    spd: 440,
    rng: 215,
    kind: 'magic',
    wClass: 'sceptre',
    crit: 8,
    sock: 3,
    innateMinion: 'abyss_reaper',
    implicit: { minionDmgPct: 26, maxMinions: 1, essenceFlat: 18 }
  },

  // === MULTIPLE BALLS / ESSENCE ORBS (OFF-HAND, +100 ESSENCE BASE + BALANCED ES) ===
  ball_glass: {
    slot: 'off',
    name: 'Glass Essence Orb',
    req: 1,
    es: 6,
    essenceFlat: 100,
    wClass: 'ball',
    sock: 1,
    implicit: { essenceFlat: 100, minionDmgPct: 8 }
  },
  ball_ink: {
    slot: 'off',
    name: 'Inkwell Spirit Sphere',
    req: 16,
    es: 10,
    essenceFlat: 100,
    wClass: 'ball',
    sock: 2,
    implicit: { essenceFlat: 100, minionSpdPct: 10, auraEffPct: 8 }
  },
  ball_tallow: {
    slot: 'off',
    name: 'Amber Cistern Orb',
    req: 32,
    es: 14,
    essenceFlat: 100,
    wClass: 'ball',
    sock: 2,
    implicit: { essenceFlat: 100, minionCrit: 14, esPct: 12 }
  },
  ball_abyss: {
    slot: 'off',
    name: 'Abyssal Soul Globe',
    req: 52,
    es: 18,
    essenceFlat: 100,
    wClass: 'ball',
    sock: 2,
    implicit: { essenceFlat: 100, minionDmgPct: 20, maxMinions: 1 }
  },

  // === BUCKLERS (OFF-HAND: REQUIRED FOR ACTIVE PARRY & REFLECTIVE RIPOSTE!) ===
  buckler: {
    slot: 'off',
    name: 'Iron Buckler',
    req: 1,
    def: 3,
    evasion: 18,
    es: 0,
    wClass: 'buckler',
    defenseClass: 'ar_ev',
    sock: 2,
    w: 2,
    h: 2,
    implicit: { parryDmgPct: 18 }
  },
  buckler_spiked: {
    slot: 'off',
    name: 'Spiked Duelist Targe',
    req: 16,
    def: 5,
    evasion: 28,
    es: 0,
    wClass: 'buckler',
    defenseClass: 'ar_ev',
    sock: 2,
    w: 2,
    h: 2,
    implicit: { parryDmgPct: 30, crit: 4 }
  },
  buckler_runed: {
    slot: 'off',
    name: 'Runed Glass-Buckler',
    req: 34,
    def: 4,
    evasion: 26,
    es: 14,
    wClass: 'buckler',
    defenseClass: 'ev_es',
    sock: 2,
    w: 2,
    h: 2,
    implicit: { parryDmgPct: 38, parryCdrPct: 14 }
  },
  buckler_gilded: {
    slot: 'off',
    name: 'Gilded Rondache',
    req: 54,
    def: 7,
    evasion: 42,
    es: 10,
    wClass: 'buckler',
    defenseClass: 'ar_ev',
    sock: 3,
    w: 2,
    h: 2,
    implicit: { parryDmgPct: 50, parryCdrPct: 22 }
  },

  // === PURE EVASION ARMOR (CLOAKS, HOODS & LEATHER JERKINS — BALANCED AGAINST CORE ARMOR) ===
  ev_hood: { slot: 'helm', name: 'Windrunner Cowl', req: 1, def: 0, evasion: 24, es: 0, defenseClass: 'ev', sock: 2 },
  ev_garb: { slot: 'chest', name: 'Stalker Cloak & Jerkin', req: 1, def: 0, evasion: 52, es: 0, defenseClass: 'ev', sock: 3 },
  ev_wraps: { slot: 'gloves', name: 'Gale Leather Bracers', req: 1, def: 0, evasion: 18, es: 0, defenseClass: 'ev', sock: 2 },
  ev_striders: { slot: 'boots', name: 'Whisper Striders', req: 1, def: 0, evasion: 20, es: 0, defenseClass: 'ev', sock: 2 },

  // === PURE ENERGY SHIELD ARMOR (FLOWING SILK ROBES, COWLS & SLIPPERS — NOT PLATED ARMOR) ===
  es_circlet: { slot: 'helm', name: 'Astral Silk Circlet', req: 1, def: 0, evasion: 0, es: 10, defenseClass: 'es', sock: 2 },
  es_vestment: { slot: 'chest', name: 'Cistern Silk Robes', req: 1, def: 0, evasion: 0, es: 22, defenseClass: 'es', sock: 3 },
  es_silk: { slot: 'gloves', name: 'Spiritweave Velvet Gloves', req: 1, def: 0, evasion: 0, es: 8, defenseClass: 'es', sock: 2 },
  es_slippers: { slot: 'boots', name: 'Aether Satin Slippers', req: 1, def: 0, evasion: 0, es: 8, defenseClass: 'es', sock: 2 },

  // === HYBRID: ARMOR + EVASION (~60% OF EACH PURE BASE) ===
  hy_ar_ev_helm: { slot: 'helm', name: 'Brigandine Sallet', req: 8, def: 1, evasion: 15, es: 0, defenseClass: 'ar_ev', sock: 2 },
  hy_ar_ev_chest: { slot: 'chest', name: 'Scale Hauberk', req: 8, def: 2, evasion: 32, es: 0, defenseClass: 'ar_ev', sock: 3 },
  hy_ar_ev_gloves: { slot: 'gloves', name: 'Vanguard Vambraces', req: 8, def: 1, evasion: 11, es: 0, defenseClass: 'ar_ev', sock: 2 },
  hy_ar_ev_boots: { slot: 'boots', name: 'Outrider Greaves', req: 8, def: 1, evasion: 12, es: 0, defenseClass: 'ar_ev', sock: 2 },

  // === HYBRID: ARMOR + ENERGY SHIELD (~60% OF EACH PURE BASE) ===
  hy_ar_es_helm: { slot: 'helm', name: 'Templar Crown', req: 10, def: 1, evasion: 0, es: 6, defenseClass: 'ar_es', sock: 2 },
  hy_ar_es_chest: { slot: 'chest', name: 'Runic Saintplate', req: 10, def: 2, evasion: 0, es: 13, defenseClass: 'ar_es', sock: 3 },
  hy_ar_es_gloves: { slot: 'gloves', name: 'Inquisitor Gauntlets', req: 10, def: 1, evasion: 0, es: 5, defenseClass: 'ar_es', sock: 2 },
  hy_ar_es_boots: { slot: 'boots', name: 'Sanctum Sabatons', req: 10, def: 1, evasion: 0, es: 5, defenseClass: 'ar_es', sock: 2 },

  // === HYBRID: EVASION + ENERGY SHIELD (~60% OF EACH PURE BASE) ===
  hy_ev_es_helm: { slot: 'helm', name: 'Mirage Mask', req: 10, def: 0, evasion: 15, es: 6, defenseClass: 'ev_es', sock: 2 },
  hy_ev_es_chest: { slot: 'chest', name: 'Shadowsilk Coat', req: 10, def: 0, evasion: 32, es: 13, defenseClass: 'ev_es', sock: 3 },
  hy_ev_es_gloves: { slot: 'gloves', name: 'Phantom Mitts', req: 10, def: 0, evasion: 11, es: 5, defenseClass: 'ev_es', sock: 2 },
  hy_ev_es_boots: { slot: 'boots', name: 'Veilstep Boots', req: 10, def: 0, evasion: 12, es: 5, defenseClass: 'ev_es', sock: 2 },

  // === DEDICATED GREAVES VARIANTS (ALL 6 DEFENSE ARCHETYPES COMPLETE) ===
  greaves_ev: { slot: 'greaves', name: 'Shadow-Mesh Greaves', req: 10, def: 0, evasion: 26, es: 0, defenseClass: 'ev', sock: 2 },
  greaves_es: { slot: 'greaves', name: 'Astral Silk Cuisses', req: 10, def: 0, evasion: 0, es: 12, defenseClass: 'es', sock: 2 },
  greaves_hybrid: { slot: 'greaves', name: 'Vanguard Brigandine Greaves', req: 12, def: 2, evasion: 16, es: 0, defenseClass: 'ar_ev', sock: 2 },
  greaves_ar_es: { slot: 'greaves', name: 'Templar Gilded Greaves', req: 12, def: 2, evasion: 0, es: 8, defenseClass: 'ar_es', sock: 2 },
  greaves_ev_es: { slot: 'greaves', name: 'Mirage Weave Greaves', req: 12, def: 0, evasion: 16, es: 8, defenseClass: 'ev_es', sock: 2 },

  // === THIEF WEAPONS: DAGGERS, SCIMITARS & CROSSBOWS (+ VARIANTS) ===
  dagger: {
    slot: 'main',
    kind: 'melee',
    name: 'Rustiron Dagger',
    req: 1,
    dmg: 9,
    spd: 1.48,
    crit: 9.5,
    reach: 26,
    wClass: 'dagger',
    two: false,
    twoHand: false,
    sock: 2,
    w: 1,
    h: 2,
    implicit: { crit: 12, evasion: 25 }
  },
  stiletto: {
    slot: 'main',
    kind: 'melee',
    name: 'Piercing Stiletto',
    req: 12,
    dmg: 16,
    spd: 1.56,
    crit: 10.5,
    reach: 28,
    wClass: 'dagger',
    two: false,
    twoHand: false,
    sock: 2,
    w: 1,
    h: 2,
    implicit: { critDmg: 22, haste: 6 }
  },
  kris: {
    slot: 'main',
    kind: 'melee',
    name: 'Venomwave Kris',
    req: 24,
    dmg: 25,
    spd: 1.46,
    crit: 10.0,
    reach: 29,
    wClass: 'dagger',
    two: false,
    twoHand: false,
    sock: 3,
    w: 1,
    h: 2,
    implicit: { poisonChance: 18, poisonPct: 16 }
  },
  kukri: {
    slot: 'main',
    kind: 'melee',
    name: 'Reaper Kukri',
    req: 40,
    dmg: 38,
    spd: 1.42,
    crit: 11.2,
    reach: 31,
    wClass: 'dagger',
    two: false,
    twoHand: false,
    sock: 3,
    w: 1,
    h: 2,
    implicit: { flatBaseCrit: 0.4, critDmg: 28 }
  },
  scimitar: {
    slot: 'main',
    kind: 'melee',
    name: 'Crescent Scimitar',
    req: 1,
    dmg: 14,
    spd: 1.28,
    crit: 8.5,
    reach: 38,
    wClass: 'scimitar',
    two: false,
    twoHand: false,
    sock: 2,
    w: 1,
    h: 3,
    implicit: { evasionPct: 12, crit: 14 }
  },
  cutlass: {
    slot: 'main',
    kind: 'melee',
    name: 'Corsair Cutlass',
    req: 18,
    dmg: 27,
    spd: 1.24,
    crit: 9.2,
    reach: 41,
    wClass: 'scimitar',
    two: false,
    twoHand: false,
    sock: 3,
    w: 1,
    h: 3,
    implicit: { haste: 8, critDmg: 20, evasion: 45 }
  },
  hand_crossbow: {
    slot: 'main',
    kind: 'bow',
    name: 'Hand Crossbow',
    req: 1,
    dmg: 22,
    spd: 1.36,
    crit: 9.2,
    ranged: true,
    wClass: 'crossbow',
    two: false,
    twoHand: false,
    magSize: 6,
    reloadSec: 1.15,
    pierce: 1,
    sock: 2,
    w: 2,
    h: 2,
    implicit: { bonusPierce: 1, crit: 12, reloadSpeed: 10 }
  },
  heavy_crossbow: {
    slot: 'main',
    kind: 'bow',
    name: 'Siege Arbalest',
    req: 20,
    dmg: 74,
    spd: 0.92,
    crit: 11.0,
    ranged: true,
    wClass: 'crossbow',
    two: true,
    twoHand: true,
    magSize: 2,
    reloadSec: 1.55,
    pierce: 3,
    sock: 4,
    w: 2,
    h: 3,
    implicit: { bonusPierce: 2, critDmg: 35 }
  },
  repeater_crossbow: {
    slot: 'main',
    kind: 'bow',
    name: 'Clockwork Repeater',
    req: 34,
    dmg: 44,
    spd: 1.48,
    crit: 9.4,
    ranged: true,
    wClass: 'crossbow',
    two: true,
    twoHand: true,
    magSize: 10,
    reloadSec: 1.45,
    pierce: 1,
    sock: 4,
    w: 2,
    h: 3,
    implicit: { haste: 14, projPct: 14, reloadSpeed: 12 }
  },
  // === 5 CLASS-SPECIFIC BELT VARIANTS (GLOBAL STATS + FLASK SLOTS) ===
  belt_vanguard: {
    slot: 'belt',
    name: 'Ironclad Warbelt',
    beltClass: 'melee',
    mult: 0.72,
    weight: 3,
    sock: 0,
    w: 2,
    h: 1
  },
  belt_stalker: {
    slot: 'belt',
    name: 'Gale-Leather Bandolier',
    beltClass: 'ranger',
    mult: 0.72,
    weight: 3,
    sock: 0,
    w: 2,
    h: 1
  },
  belt_arcanist: {
    slot: 'belt',
    name: 'Astral Silk Sash',
    beltClass: 'mage',
    mult: 0.72,
    weight: 3,
    sock: 0,
    w: 2,
    h: 1
  },
  belt_shepherd: {
    slot: 'belt',
    name: 'Ossuary Soul-Cincture',
    beltClass: 'summoner',
    mult: 0.72,
    weight: 3,
    sock: 0,
    w: 2,
    h: 1
  },
  belt_cutthroat: {
    slot: 'belt',
    name: 'Shadow-Blade Utility Belt',
    beltClass: 'thief',
    mult: 0.72,
    weight: 3,
    sock: 0,
    w: 2,
    h: 1
  },
  belt_gunbreaker: {
    slot: 'belt',
    name: 'Powderwright Trigger-Belt',
    beltClass: 'gunblade',
    mult: 0.72,
    weight: 3,
    sock: 0,
    w: 2,
    h: 1
  },
  // === GUNBLADE WEAPONS (BLADE -> CHAMBER -> AUTO GUN-FORM BLAST) & AMMUNITION OFFHANDS ===
  pistolblade: {
    slot: 'main',
    kind: 'gunblade',
    name: 'Pistolblade',
    req: 1,
    dmg: 18,
    cd: 0.30,
    reach: 34,
    spd: 500,
    crit: 8.5,
    wClass: 'gunblade',
    gbType: 'pistol',
    chamberMax: 3,
    mult: 0.96,
    weight: 6,
    sock: 3,
    w: 1,
    h: 3,
    implicit: { crit: 12, chamberGainPct: 12 }
  },
  rifleblade: {
    slot: 'main',
    kind: 'gunblade',
    name: 'Rifleblade',
    req: 10,
    dmg: 38,
    cd: 0.48,
    reach: 46,
    spd: 640,
    pierce: 4,
    crit: 9.0,
    wClass: 'gunblade',
    gbType: 'rifle',
    chamberMax: 5,
    two: true,
    twoHand: true,
    mult: 1.46,
    weight: 5,
    sock: 4,
    w: 2,
    h: 4,
    implicit: { bonusPierce: 2, critDmg: 28, projPct: 16 }
  },
  shotgunblade: {
    slot: 'main',
    kind: 'gunblade',
    name: 'Shotgunblade',
    req: 16,
    dmg: 50,
    cd: 0.62,
    reach: 44,
    spd: 450,
    crit: 7.5,
    wClass: 'gunblade',
    gbType: 'shotgun',
    chamberMax: 7,
    two: true,
    twoHand: true,
    mult: 1.62,
    weight: 5,
    sock: 4,
    w: 2,
    h: 4,
    implicit: { aoePct: 18, meleeDmgPct: 16, critDmg: 22 }
  },
  ammo_pouch: {
    slot: 'off',
    kind: 'off',
    name: 'Brass Shell Bandolier',
    req: 1,
    wClass: 'ammo',
    mult: 0.72,
    weight: 6,
    sock: 2,
    w: 1,
    h: 2,
    implicit: { chamberGainPct: 16, crit: 10, projPct: 12 }
  },
  ammo_incendiary: {
    slot: 'off',
    kind: 'off',
    name: 'Brimstone Cartridge Belt',
    req: 14,
    wClass: 'ammo',
    mult: 0.76,
    weight: 5,
    sock: 2,
    w: 1,
    h: 2,
    implicit: { elem: 18, aoePct: 14, elemPen: 10 }
  },
  ammo_void: {
    slot: 'off',
    kind: 'off',
    name: 'Aether-Core Magazine',
    req: 28,
    wClass: 'ammo',
    mult: 0.80,
    weight: 5,
    sock: 2,
    w: 1,
    h: 2,
    implicit: { chamberGainPct: 24, bonusPierce: 1, doubleHitChance: 8 }
  },
  // === SPELLBLADE BELT, 4 FUSED ARCANE-STEEL WEAPONS & SPELL-SIGIL OFFHAND ===
  belt_spellblade: {
    slot: 'belt',
    name: 'Runeforged Spell-Sash',
    beltClass: 'spellblade',
    mult: 0.74,
    weight: 4,
    sock: 0,
    w: 2,
    h: 1,
    implicit: { elem: 10, maxES: 14, spellweaveGainPct: 12 }
  },
  wandblade: {
    slot: 'main',
    kind: 'spellblade',
    name: 'Spellfang Wandblade',
    req: 1,
    dmg: 20,
    cd: 0.29,
    reach: 34,
    spd: 520,
    crit: 8.0,
    wClass: 'spellblade',
    sbType: 'wandblade',
    weaveMax: 5,
    mult: 0.96,
    weight: 6,
    sock: 3,
    w: 1,
    h: 3,
    implicit: { elem: 14, haste: 8, spellweaveGainPct: 14 }
  },
  tomeblade: {
    slot: 'main',
    kind: 'spellblade',
    name: 'Codex Grimoire-Blade',
    req: 8,
    dmg: 38,
    cd: 0.46,
    reach: 46,
    spd: 480,
    crit: 7.5,
    wClass: 'spellblade',
    sbType: 'tomeblade',
    weaveMax: 5,
    two: true,
    twoHand: true,
    mult: 1.42,
    weight: 5,
    sock: 4,
    w: 2,
    h: 4,
    implicit: { elem: 22, skillDmgPct: 16, maxMana: 35 }
  },
  staffblade: {
    slot: 'main',
    kind: 'spellblade',
    name: 'Astrolabe Glaive-Brand',
    req: 16,
    dmg: 52,
    cd: 0.62,
    reach: 56,
    spd: 540,
    crit: 8.5,
    wClass: 'spellblade',
    sbType: 'staffblade',
    weaveMax: 5,
    two: true,
    twoHand: true,
    mult: 1.58,
    weight: 5,
    sock: 4,
    w: 2,
    h: 4,
    implicit: { elem: 26, aoePct: 18, critDmg: 24 }
  },
  catalyst_maul: {
    slot: 'main',
    kind: 'spellblade',
    name: 'Aether-Core Catalyst Maul',
    req: 22,
    dmg: 62,
    cd: 0.74,
    reach: 52,
    spd: 440,
    crit: 7.0,
    wClass: 'spellblade',
    sbType: 'catalyst_maul',
    weaveMax: 5,
    two: true,
    twoHand: true,
    mult: 1.66,
    weight: 5,
    sock: 4,
    w: 2,
    h: 4,
    implicit: { elem: 28, aoePct: 24, armorPen: 12, elemPen: 12 }
  },
  spell_sigil: {
    slot: 'off',
    kind: 'off',
    name: 'Arcane Conduit Sigil',
    req: 1,
    def: 4,
    es: 16,
    wClass: 'spell_sigil',
    defenseClass: 'ar_es',
    mult: 0.75,
    weight: 6,
    sock: 2,
    w: 1,
    h: 2,
    implicit: { spellweaveGainPct: 18, elem: 14, maxMana: 24 }
  }
};

/* ============================================================================
   5. EXPANDED UNIQUES ACROSS ALL TYPES (BALANCED SCEPTRES, BALLS, EV/ES/HYBRID)
   ============================================================================ */

export const EXTRA_UNIQUES: any[] = [
  // Unique Ring rolling +15 Essence
  {
    base: 'ring',
    req: 14,
    name: 'Signet of the Hollow Well',
    u: 'essence_ring',
    text: '+15 Max Essence (pushable higher with Corruption!), +16% Minion Damage & +8% All Elem Res.',
    mods: [
      ['essenceFlat', 15, 15],
      ['minionDmgPct', 12, 20],
      ['resAll', 6, 10]
    ]
  },
  // Unique Essence Amulet (rolls up to +30 Essence!)
  {
    base: 'amulet',
    req: 28,
    name: 'Pendulum of the Seven Cisterns',
    u: 'cistern_pendulum',
    text: '+22–30 Max Essence, +1 Max Minion, +18% Aura Effect & +14% Energy Shield.',
    mods: [
      ['essenceFlat', 22, 30],
      ['maxMinions', 1, 1],
      ['auraEffPct', 14, 22],
      ['esPct', 10, 16]
    ]
  },
  // Unique Sceptres
  {
    base: 'sceptre_bone',
    req: 12,
    dmg: [28, 42],
    name: 'Ossuary Shepherd',
    u: 'ossuary_shepherd',
    text: '+2 Max Minions, +55% Minion Damage, +22% Minion Speed & Sceptre-Marked targets take +32% extra Minion Damage.',
    mods: [
      ['maxMinions', 2, 2],
      ['minionDmgPct', 45, 65],
      ['minionMarkedDmgPct', 24, 36],
      ['minionSpdPct', 18, 26]
    ]
  },
  {
    base: 'sceptre_prism',
    req: 34,
    dmg: [62, 88],
    name: 'Shatterglass Choir-Rod',
    u: 'choir_rod',
    text: 'Minions gain +45% Crit Chance, Chill & Shatter foes with Prismatic arcs! +32 Max Essence & +30% ES Recharge.',
    mods: [
      ['minionDmgPct', 55, 80],
      ['minionCrit', 36, 52],
      ['essenceFlat', 24, 36]
    ]
  },
  {
    base: 'sceptre_tallow',
    req: 54,
    dmg: [98, 136],
    name: 'Wick-Sovereign Crozier',
    u: 'wick_crozier',
    text: 'Minion hits ignite foes & unleash Molten Cinder Eruptions on every 3rd strike or crit! +42% Minion Speed & +36% Aura Effect.',
    mods: [
      ['minionDmgPct', 78, 112],
      ['minionSpdPct', 34, 48],
      ['auraEffPct', 28, 42]
    ]
  },
  // Unique Essence Balls / Orbs
  {
    base: 'ball_glass',
    req: 18,
    es: [48, 68],
    name: 'Orb of Endless Echoes',
    u: 'orb_echoes',
    text: '+100 Base Essence & +80–110% Increased Essence! +2 Max Minions & +30% Minion Speed.',
    mods: [
      ['essencePct', 80, 110],
      ['maxMinions', 2, 2],
      ['minionSpdPct', 24, 34]
    ]
  },
  {
    base: 'ball_abyss',
    req: 48,
    es: [95, 130],
    name: 'Heart of the Quiet Cistern',
    u: 'quiet_heart',
    text: '+100 Base Essence, +70–95% Increased Essence, -18% ES Recharge Delay & +12% Chaos Res.',
    mods: [
      ['essencePct', 70, 95],
      ['esRechargeDelayPct', 14, 22],
      ['resChaos', 10, 14]
    ]
  },
  // Unique Evasion Armor
  {
    base: 'ev_garb',
    req: 26,
    evasion: [210, 275],
    name: 'Zephyrskin Mantle',
    u: 'zephyrskin',
    text: 'High Evasion mantle! Evading an attack grants +18% Attack & Move Speed for 3s.',
    mods: [
      ['evasionPct', 32, 52],
      ['move', 12, 18],
      ['haste', 8, 14]
    ]
  },
  {
    base: 'ev_striders',
    req: 38,
    evasion: [130, 175],
    name: 'Mirage Windtreads',
    u: 'mirage_treads',
    text: '+24% Move Speed, +24% Dodge Recovery & high Evasion Rating.',
    mods: [
      ['evasion', 110, 165],
      ['move', 20, 28],
      ['dodgeCd', 18, 28]
    ]
  },
  // Unique Energy Shield Armor
  {
    base: 'es_vestment',
    req: 32,
    es: [135, 185],
    name: 'Shroud of the Seventh Sky',
    u: 'seventh_shroud',
    text: 'High Energy Shield vestment! -20% ES Recharge Delay & +14% Chaos Resistance.',
    mods: [
      ['esPct', 34, 52],
      ['maxES', 65, 105],
      ['esRechargeDelayPct', 15, 22],
      ['resChaos', 10, 15]
    ]
  },
  {
    base: 'es_circlet',
    req: 44,
    es: [95, 135],
    name: 'Crown of the Archivist',
    u: 'archivist_crown',
    text: '+22% Active Skill Damage, +26% Minion Damage & +85–125 Flat Energy Shield.',
    mods: [
      ['maxES', 85, 125],
      ['skillDmgPct', 18, 28],
      ['minionDmgPct', 22, 34]
    ]
  },
  // Unique Hybrid Armors
  {
    base: 'hy_ar_ev_chest',
    req: 36,
    def: [24, 34],
    evasion: [165, 220],
    name: 'Ironwind Brigandine',
    u: 'ironwind_brig',
    text: 'Hybrid Armor & Evasion! +14% Attack Speed, +14% All Res & balanced defense.',
    mods: [
      ['armorPct', 28, 44],
      ['evasionPct', 28, 44],
      ['resAll', 11, 16]
    ]
  },
  {
    base: 'hy_ar_es_chest',
    req: 42,
    def: [26, 38],
    es: [95, 135],
    name: 'Aegis of the Last Wright',
    u: 'wright_aegis',
    text: 'Hybrid Armor & Energy Shield! Solid ES recharge recovery & +16% Max Life.',
    mods: [
      ['armorPct', 30, 48],
      ['esPct', 30, 48],
      ['esRechargePct', 16, 26],
      ['maxLifePct', 12, 20]
    ]
  },
  {
    base: 'hy_ev_es_helm',
    req: 30,
    evasion: [95, 135],
    es: [60, 88],
    name: 'Visage of the Hollow Veil',
    u: 'hollow_visage',
    text: 'Hybrid Evasion & Energy Shield! +22% Spectral Form Duration & +32% Crit Damage.',
    mods: [
      ['evasion', 80, 125],
      ['maxES', 48, 78],
      ['critDmg', 26, 40]
    ]
  },
  // More Unique Weapons & Accessories
  {
    base: 'greatsword',
    req: 46,
    dmg: [168, 225],
    name: 'Saltbreaker Claymore',
    u: 'saltbreaker',
    text: 'Brutal salt-crusted greatsword that Sunders enemy armor & unleashes seismic crystal shockwaves on every crit!',
    mods: [
      ['wPct', 78, 112],
      ['wCritDmg', 65, 95],
      ['wFlat', 32, 50]
    ]
  },
  {
    base: 'heavybow',
    req: 48,
    dmg: [142, 196],
    name: 'Rainpiercer Greatbow',
    u: 'rainpiercer',
    text: 'Fires +3 extra piercing storm-arrows that deal +65% Far-Shot Damage & fork on impact!',
    mods: [
      ['wPct', 72, 105],
      ['wHaste', 22, 32],
      ['wCrit', 38, 58]
    ]
  },
  {
    base: 'staff',
    req: 50,
    dmg: [152, 208],
    name: 'Spillway Archstaff',
    u: 'spillway_staff',
    text: '+42% Skill Cooldown Recovery, +48% AoE, +55% Active Skill Damage & +115–165 Flat Energy Shield.',
    mods: [
      ['wElemPct', 72, 105],
      ['wElemFlat', 48, 72],
      ['maxES', 115, 165]
    ]
  },
  {
    base: 'hy_ev_es_boots',
    req: 40,
    evasion: [105, 145],
    es: [56, 84],
    name: 'Soulstep Slippers',
    u: 'soulstep',
    text: '+20% Move Speed, -20% Spectral Lockout Cooldown & +10% Evade Chance.',
    mods: [
      ['move', 18, 25],
      ['evasion', 85, 130],
      ['maxES', 45, 72]
    ]
  },
  {
    base: 'hy_ar_es_gloves',
    req: 34,
    def: [14, 22],
    es: [52, 78],
    name: 'Grasp of the Cistern',
    u: 'cistern_grasp',
    text: '+16% Attack Speed, +28% Minion Damage & -14% Energy Shield Recharge Delay.',
    mods: [
      ['haste', 14, 20],
      ['minionDmgPct', 24, 36],
      ['esRechargeDelayPct', 10, 16],
      ['maxES', 42, 68]
    ]
  },
  // === 18 NEW CLASS-SPANNING UNIQUES (ROBES, CLOAKS, HEAVY PLATE, CAST-ON META & WEAPONS) ===
  {
    base: 'es_vestment',
    req: 54,
    es: [185, 240],
    name: "Archmage's Starweave Robes",
    u: 'starweave_robes',
    text: 'Flowing star-silk robes! +35% Active Skill Damage, +24% Trigger Energy Gain & -22% ES Recharge Delay.',
    mods: [
      ['esPct', 42, 62],
      ['skillDmgPct', 28, 40],
      ['triggerEnergyPct', 20, 30],
      ['esRechargeDelayPct', 16, 24]
    ]
  },
  {
    base: 'es_circlet',
    req: 28,
    es: [72, 105],
    name: 'Cowl of the Lucid Conduit',
    u: 'lucid_cowl',
    text: 'Silk scholar cowl! +22% Cast-On Trigger Energy Gain, +22% Elemental Damage & +15 Max Essence.',
    mods: [
      ['maxES', 55, 85],
      ['triggerEnergyPct', 18, 28],
      ['elem', 18, 28],
      ['essenceFlat', 12, 18]
    ]
  },
  {
    base: 'es_silk',
    req: 40,
    es: [64, 92],
    name: 'Velvet Gloves of the Catalyst',
    u: 'catalyst_velvet',
    text: 'Embroidered silk wraps! +32% Cast-On Trigger Damage, +18% Crit Chance & +25% ES Recharge Rate.',
    mods: [
      ['maxES', 50, 78],
      ['triggerDmgPct', 24, 38],
      ['crit', 16, 26],
      ['esRechargePct', 20, 32]
    ]
  },
  {
    base: 'es_slippers',
    req: 46,
    es: [68, 96],
    name: 'Astral Loom Slippers',
    u: 'astral_slippers',
    text: 'Weightless satin slippers! +22% Move Speed, +16% Skill CDR & -18% ES Recharge Delay.',
    mods: [
      ['maxES', 52, 82],
      ['move', 18, 26],
      ['cdr', 12, 20],
      ['esRechargeDelayPct', 14, 22]
    ]
  },
  {
    base: 'ev_garb',
    req: 50,
    evasion: [275, 360],
    name: "Nightstalker's Shadowcloak",
    u: 'nightstalker_cloak',
    text: 'Hooded leather jerkin & shadowcloak! +35% Cast-On-Evade Energy Gain, +22% Move Speed & +36% Crit Damage.',
    mods: [
      ['evasionPct', 40, 62],
      ['triggerEnergyPct', 26, 40],
      ['move', 16, 24],
      ['critDmg', 28, 44]
    ]
  },
  {
    base: 'ev_hood',
    req: 34,
    evasion: [135, 185],
    name: 'Cowl of the Mirage Blade',
    u: 'mirage_cowl',
    text: 'Ranger hood! +24% Crit Chance, +14% Attack Speed & +10% Flat Evade Chance.',
    mods: [
      ['evasion', 110, 160],
      ['crit', 20, 30],
      ['haste', 12, 18],
      ['evadeChance', 8, 12]
    ]
  },
  {
    base: 'ev_wraps',
    req: 42,
    evasion: [120, 165],
    name: 'Galeweaver Buckled Bracers',
    u: 'galeweaver_bracers',
    text: 'Leather archery bracers! +20% Attack Speed, +26% Poison & Bleed Damage & +18% Dodge Recovery.',
    mods: [
      ['evasion', 95, 145],
      ['haste', 16, 24],
      ['poisonPct', 22, 34],
      ['dodgeCd', 14, 22]
    ]
  },
  {
    base: 'armor',
    req: 52,
    def: [65, 92],
    name: "Juggernaut's Citadel Plate",
    u: 'citadel_plate',
    text: 'Colossal forged plate cuirass! +55% Armor, +24% Max Life, +12% Damage Reduction & +18% All Res.',
    mods: [
      ['armorPct', 45, 68],
      ['maxLifePct', 18, 28],
      ['dmgReduce', 9, 14],
      ['resAll', 14, 20]
    ]
  },
  {
    base: 'helm',
    req: 46,
    def: [38, 56],
    name: 'Ironclad Bastion Greathelm',
    u: 'bastion_greathelm',
    text: 'Slitted steel greathelm! +40% Armor, +28% Melee Damage & +12% Chaos Resistance.',
    mods: [
      ['armor', 45, 72],
      ['meleeDmgPct', 22, 34],
      ['resChaos', 10, 14]
    ]
  },
  {
    base: 'gloves',
    req: 40,
    def: [28, 42],
    name: "Warlord's Crusher Gauntlets",
    u: 'crusher_gauntlets',
    text: 'Spiked iron gauntlets! +24% Attack Speed, +36% Crit Damage & +28% Area of Effect.',
    mods: [
      ['armor', 30, 48],
      ['haste', 18, 26],
      ['critDmg', 28, 44],
      ['aoePct', 22, 32]
    ]
  },
  {
    base: 'sword',
    req: 38,
    dmg: [86, 122],
    name: 'Triggerheart Sabre',
    u: 'triggerheart_sabre',
    text: 'Built for Cast on Crit! +1.4% Base Crit, +32% Trigger Energy Gain & +35% Cast-On Damage.',
    mods: [
      ['wCritFlat', 1.2, 1.8],
      ['wCrit', 32, 48],
      ['triggerEnergyPct', 26, 38],
      ['triggerDmgPct', 28, 42]
    ]
  },
  {
    base: 'hammer',
    req: 54,
    dmg: [148, 198],
    name: 'Tectonic Worldbreaker',
    u: 'tectonic_worldbreaker',
    text: 'Earthshattering warhammer! +42% Area of Effect, +65% Weapon Damage & crits unleash seismic waves.',
    mods: [
      ['wPct', 56, 82],
      ['aoePct', 34, 48],
      ['wCritDmg', 42, 65]
    ]
  },
  {
    base: 'bow',
    req: 36,
    dmg: [78, 114],
    name: 'Tempest Mirage Recurve',
    u: 'tempest_recurve',
    text: 'Built for Cast on Evade! +28% Attack Speed, +12% Evade Chance & +34% Trigger Energy Gain.',
    mods: [
      ['wHaste', 22, 32],
      ['evadeChance', 9, 14],
      ['triggerEnergyPct', 26, 40],
      ['wCrit', 24, 38]
    ]
  },
  {
    base: 'shortbow',
    req: 24,
    dmg: [48, 72],
    name: 'Venomneedle Shortbow',
    u: 'venomneedle_bow',
    text: 'Toxic skirmisher bow! +45% Poison Chance, +50% Poison Damage & +28% Cast-On-Ailment Energy Gain.',
    mods: [
      ['poisonChance', 38, 54],
      ['poisonPct', 40, 62],
      ['triggerEnergyPct', 22, 32],
      ['wHaste', 16, 24]
    ]
  },
  {
    base: 'staff',
    req: 44,
    dmg: [106, 148],
    name: 'Ailment Loom Archstaff',
    u: 'ailment_loom_staff',
    text: 'Built for Cast on Ailment! +42% Burn & Poison Damage, +38% Trigger Energy Gain & +32% Cast-On Damage.',
    mods: [
      ['wElemPct', 44, 68],
      ['burnPct', 34, 52],
      ['triggerEnergyPct', 30, 44],
      ['triggerDmgPct', 26, 40]
    ]
  },
  {
    base: 'wand',
    req: 32,
    dmg: [62, 92],
    name: 'Sparkbrand Catalyst',
    u: 'sparkbrand_wand',
    text: 'Lightning conduit wand! +26% Skill CDR, +38% Elemental Damage & +28% Crit Chance.',
    mods: [
      ['wElemPct', 36, 54],
      ['cdr', 20, 30],
      ['wCrit', 24, 36]
    ]
  },
  {
    base: 'sceptre_hollow',
    req: 46,
    dmg: [62, 88],
    name: 'Grim Ossuary Sovereign',
    u: 'grim_ossuary',
    text: '+2 Max Minions, +52% Minion Damage, +32 Max Essence & -14% Essence Reservation Cost.',
    mods: [
      ['maxMinions', 2, 2],
      ['minionDmgPct', 44, 62],
      ['essenceFlat', 26, 36],
      ['essenceResEffPct', 12, 18]
    ]
  },
  {
    base: 'amulet',
    req: 36,
    name: 'Prism-Core Catalyst',
    u: 'prism_catalyst',
    text: 'Meta-gem masterpiece! -18% Essence Reservation Cost, +36% Trigger Energy Gain & +22 Max Essence.',
    mods: [
      ['essenceResEffPct', 14, 22],
      ['triggerEnergyPct', 28, 42],
      ['essenceFlat', 18, 26],
      ['resAll', 10, 15]
    ]
  },
  {
    base: 'ring',
    req: 30,
    name: 'Band of Perpetual Sparks',
    u: 'perpetual_sparks_ring',
    text: '+24% Trigger Energy Gain, +24% Cast-On Damage, +16 Max Essence & +14% Attack/Cast Speed.',
    mods: [
      ['triggerEnergyPct', 20, 30],
      ['triggerDmgPct', 18, 30],
      ['essenceFlat', 14, 20],
      ['haste', 10, 16]
    ]
  },
  // === 16 NEW THIEF & EXPANSION UNIQUES ===
  {
    base: 'dagger',
    req: 6,
    dmg: [16, 23],
    name: 'Alleycat Fang',
    u: 'alleycat_fang',
    text: 'Lightning-fast cutthroat dagger! +24% Attack Speed, +32% Crit Chance & +85 Flat Evasion.',
    mods: [
      ['wHaste', 18, 26],
      ['wCrit', 24, 38],
      ['evasion', 65, 105]
    ]
  },
  {
    base: 'stiletto',
    req: 18,
    dmg: [32, 46],
    name: 'Whisperneedle Stiletto',
    u: 'whisperneedle',
    text: 'Assassin stiletto! +0.8% Base Weapon Crit, +55% Crit Damage & hits pierce enemy armor.',
    mods: [
      ['flatBaseCrit', 0.6, 1.0],
      ['wCritDmg', 42, 66],
      ['wPct', 32, 52]
    ]
  },
  {
    base: 'kris',
    req: 30,
    dmg: [52, 74],
    name: 'Nightshade Kris',
    u: 'nightshade_kris',
    text: 'Serpentine venom blade! +55% Poison Chance, +65% Poison Damage & +18% Attack Speed.',
    mods: [
      ['poisonChance', 45, 65],
      ['poisonPct', 50, 75],
      ['wHaste', 14, 22]
    ]
  },
  {
    base: 'kukri',
    req: 48,
    dmg: [94, 134],
    name: 'Grave-Carver Kukri',
    u: 'gravecarver_kukri',
    text: 'Executioner kukri! +1.2% Base Weapon Crit, +75% Crit Damage & +4% Life Leech.',
    mods: [
      ['flatBaseCrit', 0.9, 1.3],
      ['wCritDmg', 58, 86],
      ['leech', 3, 5]
    ]
  },
  {
    base: 'scimitar',
    req: 10,
    dmg: [24, 34],
    name: 'Saltwind Crescent',
    u: 'saltwind_scimitar',
    text: 'Curved harbor blade! +16% Move Speed, +32% Increased Evasion & +22% Crit Chance.',
    mods: [
      ['wPct', 24, 40],
      ['evasionPct', 24, 38],
      ['move', 12, 18]
    ]
  },
  {
    base: 'cutlass',
    req: 28,
    dmg: [58, 82],
    name: 'Blackwake Cutlass',
    u: 'blackwake_cutlass',
    text: 'Corsair captain sabre! +35% Gold Find, +22% Double-Hit Chance & +45% Crit Damage.',
    mods: [
      ['wPct', 40, 62],
      ['doubleHitChance', 14, 22],
      ['goldPct', 25, 40],
      ['wCritDmg', 34, 52]
    ]
  },
  {
    base: 'cutlass',
    req: 54,
    dmg: [152, 210],
    name: 'Tidebreaker Sabre',
    u: 'tidebreaker_sabre',
    text: 'Mythic curved blade! Every swing unleashes a sweeping Tidal Crescent wave + +95% Elemental & Melee Damage!',
    mods: [
      ['wPct', 80, 115],
      ['wElemPct', 65, 95],
      ['wHaste', 24, 34]
    ]
  },
  {
    base: 'hand_crossbow',
    req: 8,
    dmg: [48, 68],
    name: 'Smuggler’s Sidearm',
    u: 'smuggler_xbow',
    text: 'High-impact repeating pistol-bow (8-bolt mag)! +45% Reload Speed, +28% Attack Speed & +3 Bolt Pierce.',
    mods: [
      ['reloadSpeed', 34, 52],
      ['wHaste', 22, 32],
      ['bonusPierce', 2, 3],
      ['move', 14, 20]
    ]
  },
  {
    base: 'heavy_crossbow',
    req: 26,
    dmg: [195, 270],
    name: 'Bastion Piercer Arbalest',
    u: 'bastion_arbalest',
    text: 'Colossal siege bolts pierce ALL targets & Sunder armor! Massive bolt damage, +110% Crit Damage & +35% Reload Speed.',
    mods: [
      ['wPct', 85, 120],
      ['wCritDmg', 85, 125],
      ['reloadSpeed', 28, 42],
      ['bonusPierce', 4, 5]
    ]
  },
  {
    base: 'repeater_crossbow',
    req: 42,
    dmg: [158, 218],
    name: 'Clockwork Barrage',
    u: 'clockwork_barrage',
    text: 'Fires twin storm-charged bolts that arc lightning (14-bolt drum)! +45% Reload Speed, +38% Attack Speed & +45% Projectile Damage.',
    mods: [
      ['reloadSpeed', 36, 54],
      ['wHaste', 32, 46],
      ['projPct', 34, 52],
      ['wCrit', 30, 46]
    ]
  },
  {
    base: 'heavy_crossbow',
    req: 60,
    dmg: [375, 495],
    name: 'Sky-Cleaver Ballista',
    u: 'skycleaver_ballista',
    text: 'Fires explosive rail-quarrels (3-bolt rack) that detonate in massive plasma craters! +135% Weapon Damage & +42% Reload Speed.',
    mods: [
      ['wPct', 105, 150],
      ['flatBaseCrit', 1.2, 1.8],
      ['reloadSpeed', 32, 48],
      ['aoePct', 40, 58]
    ]
  },
  {
    base: 'ev_hood',
    req: 22,
    evasion: [135, 190],
    name: 'Guildmaster’s Shadowcowl',
    u: 'guild_shadowcowl',
    text: '+38% Increased Evasion, +34% Crit Damage & +20% Dodge Cooldown Recovery.',
    mods: [
      ['evasionPct', 30, 46],
      ['critDmg', 26, 42],
      ['dodgeCd', 16, 24]
    ]
  },
  {
    base: 'ev_wraps',
    req: 34,
    evasion: [125, 175],
    name: 'Quickfinger Gauntlets',
    u: 'quickfinger_gloves',
    text: '+22% Attack Speed, +28% Reload Speed, +24% Skill CDR & +16% Double-Hit Chance.',
    mods: [
      ['haste', 16, 24],
      ['reloadSpeed', 20, 32],
      ['cdr', 16, 24],
      ['doubleHitChance', 10, 16]
    ]
  },
  {
    base: 'belt_cutthroat',
    req: 32,
    flasks: 5,
    name: 'Smuggler’s Bandolier',
    u: 'smuggler_bandolier',
    text: 'Always 5 flask slots! +35% Increased Evasion, +26% Reload Speed, +30% Flask Fill & +20% Gold Find.',
    mods: [
      ['evasionPct', 26, 42],
      ['reloadSpeed', 18, 30],
      ['flaskFillPct', 24, 36],
      ['goldPct', 16, 26]
    ]
  },
  {
    base: 'amulet',
    req: 44,
    name: 'Coin of the Dead Captain',
    u: 'dead_captain_coin',
    text: '+35% Crit Chance, +45% Crit Damage, +180 Flat Evasion & +30% Magic Find.',
    mods: [
      ['crit', 28, 42],
      ['critDmg', 34, 54],
      ['evasion', 140, 210],
      ['rarityPct', 24, 36]
    ]
  },
  {
    base: 'ring',
    req: 38,
    name: 'Signet of the Silent Step',
    u: 'silent_step_ring',
    text: '+16% Move Speed, +28% Increased Evasion, +12% Chaos Res & +15% Skill Damage.',
    mods: [
      ['move', 12, 18],
      ['evasionPct', 22, 34],
      ['resChaos', 10, 15],
      ['skillDmgPct', 12, 18]
    ]
  },
  // === 4 UNIQUE BUCKLERS (PARRY-SPECIALIZED OFF-HANDS) ===
  {
    base: 'buckler',
    req: 12,
    def: 10,
    evasion: 48,
    name: 'Mirror-Edge Targe',
    u: 'mirror_targe',
    text: 'Buckler Parry reflects projectiles at 260% damage and unleashes a chilling Frost Nova! +55% Parry Damage, +22% Evasion & +10% All Res.',
    mods: [
      ['parryDmgPct', 44, 65],
      ['evasionPct', 18, 28],
      ['resAll', 8, 12]
    ]
  },
  {
    base: 'buckler_spiked',
    req: 26,
    def: 16,
    evasion: 68,
    name: 'Warden’s Riposte',
    u: 'wardens_riposte',
    text: 'Perfect Parry restores 14% Life/ES (subject to recovery cap) and deals a guaranteed critical counter-cleave! +70% Parry Damage, +24% Armor & +14% Crit Chance.',
    mods: [
      ['parryDmgPct', 56, 84],
      ['armorPct', 18, 30],
      ['crit', 10, 16]
    ]
  },
  {
    base: 'buckler_runed',
    req: 40,
    def: 12,
    evasion: 82,
    es: 36,
    name: 'Quicksilver Parrier',
    u: 'quicksilver_parrier',
    text: 'Extends Perfect Parry window by +0.12s and +30% Parry Cooldown Recovery! +45% Evasion, +14% Move Speed & +18% Attack Speed.',
    mods: [
      ['parryCdrPct', 24, 36],
      ['evasionPct', 34, 54],
      ['move', 10, 16],
      ['haste', 14, 22]
    ]
  },
  {
    base: 'buckler_gilded',
    req: 56,
    def: 22,
    evasion: 110,
    es: 44,
    name: 'Sun-Glass Rondache',
    u: 'sunglass_rondache',
    text: 'Perfect Parry detonates a blinding Solar Blast (220% weapon dmg) that Marks & Sunders nearby foes! +85% Parry Damage, +30% ES & +16% All Res.',
    mods: [
      ['parryDmgPct', 68, 98],
      ['esPct', 24, 38],
      ['resAll', 12, 18],
      ['dmgPct', 14, 22]
    ]
  },
  // === 4 GUNBLADE & AMMUNITION UNIQUES ===
  {
    base: 'pistolblade',
    req: 18,
    dmg: [145, 205],
    name: 'Duelist’s Silver Trigger',
    u: 'u_pistolblade_duelist',
    text: 'Requires only 2 Chamber to load! Gun-form magnum shots ricochet 3 times and grant +30% Attack Speed for 3s. +95% Weapon Damage & +38% Crit Damage.',
    mods: [
      ['wPct', 78, 112],
      ['haste', 16, 24],
      ['critDmg', 32, 48],
      ['chamberGainPct', 25, 40]
    ]
  },
  {
    base: 'rifleblade',
    req: 34,
    dmg: [290, 395],
    name: 'Starbreaker Rail-Glaive',
    u: 'u_rifleblade_rail',
    text: 'Gun-form unleashes a screen-spanning Prismatic Rail Beam that pierces all foes, strips 35% enemy resistances, and leaves burning ion trails! +120% Weapon Damage.',
    mods: [
      ['wPct', 98, 138],
      ['elem', 42, 64],
      ['crit', 28, 42],
      ['bonusPierce', 3, 5]
    ]
  },
  {
    base: 'shotgunblade',
    req: 42,
    dmg: [390, 520],
    oneHandedOverride: true,
    name: 'Breachbreaker Sawed-Off',
    u: 'u_shotgunblade_1h',
    text: 'UNIQUE: ONE-HANDED SHOTGUNBLADE with ZERO damage sacrificed! Pair with Ammunition or a Shield while blasting 10-pellet Dragonsbreath scatter-cones!',
    mods: [
      ['wPct', 110, 152],
      ['aoePct', 28, 44],
      ['critDmg', 42, 62],
      ['chamberGainPct', 20, 34]
    ]
  },
  {
    base: 'ammo_void',
    req: 36,
    name: 'Infinity Bandolier',
    u: 'u_ammo_infinity',
    text: '+45% Chamber Gain! Gunblade blasts have a 35% chance to INSTANTLY RE-CHAMBER and fire 3 bonus elemental tracer shells! +28% Projectile Damage & +18% Attack Speed.',
    mods: [
      ['chamberGainPct', 36, 54],
      ['projPct', 22, 34],
      ['haste', 14, 22],
      ['doubleHitChance', 10, 16]
    ]
  },
  {
    base: 'pistolblade',
    req: 32,
    dmg: [215, 290],
    name: 'Valkyrie Twin-Trigger',
    u: 'u_gunblade_salvo',
    text: 'Gun-Form fires dual incendiary magnum rounds that explode in Ember Novas! +115% Weapon Damage, +40% Chamber Gain Speed, +24% Attack Speed & +22% Double-Hit Chance.',
    mods: [
      ['wPct', 92, 130],
      ['chamberGainPct', 32, 48],
      ['wHaste', 20, 30],
      ['doubleHitChance', 16, 24]
    ]
  },
  {
    base: 'rifleblade',
    req: 50,
    dmg: [365, 485],
    name: 'Stormbreaker Arc-Lance',
    u: 'u_gunblade_stormbreaker',
    text: 'Gun-Form Rail-Beams unleash Chain Lightning across 4 nearby foes and strip enemy resistances! +140% Weapon Damage, +55% Crit Damage & +4 Pierce.',
    mods: [
      ['wPct', 118, 160],
      ['wElemPct', 55, 85],
      ['wCritDmg', 45, 70],
      ['bonusPierce', 3, 5]
    ]
  },
  {
    base: 'shotgunblade',
    req: 58,
    dmg: [450, 595],
    oneHandedOverride: true,
    name: 'Hellfire Furnace-Cannon',
    u: 'u_gunblade_hellfire',
    text: 'ONE-HANDED SHOTGUNBLADE! Blasts 10 incandescent slag pellets that detonate in molten craters + deep Burn! +155% Weapon Damage, +45% AoE & +50% Chamber Gain.',
    mods: [
      ['wPct', 130, 178],
      ['aoePct', 34, 52],
      ['chamberGainPct', 40, 60],
      ['wCritDmg', 52, 78]
    ]
  },
  {
    base: 'ammo_incendiary',
    req: 24,
    name: 'Volcanic Drum Magazine',
    u: 'u_ammo_shrapnel_drum',
    text: 'Gun-Form & Chamber blasts detonate in fiery shrapnel craters (85% Fire AoE) and ignite targets! +35% Chamber Gain Speed, +32% Fire/Elem Damage & +18% Attack Speed.',
    mods: [
      ['chamberGainPct', 28, 42],
      ['elem', 24, 38],
      ['burnPct', 30, 48],
      ['haste', 14, 22]
    ]
  },
  // === 5 CISTERN RAID-EXCLUSIVE CHASE UNIQUES (DROP ONLY FROM CISTERN RAID BOSSES & VAULT) ===
  {
    base: 'shotgunblade',
    req: 68,
    dmg: [520, 690],
    oneHandedOverride: true,
    raidExclusive: true,
    name: 'Thalassar’s Leviathan Cannon',
    u: 'floodgate_breacher_gunblade',
    text: 'CISTERN RAID CHASE UNIQUE · ONE-HANDED SHOTGUNBLADE with full 2H devastation! Fires a 12-pellet Abyssal Tidal Buckshot Wave (+50% More Boss Damage, shatters armor)!',
    mods: [
      ['wPct', 140, 190],
      ['flatBaseCrit', 1.5, 2.2],
      ['critDmg', 65, 95],
      ['chamberGainPct', 35, 55],
      ['aoePct', 32, 48]
    ]
  },
  {
    base: 'greatsword',
    req: 68,
    dmg: [540, 720],
    raidExclusive: true,
    name: 'Leviathan’s Undertow',
    u: 'abyssal_sovereign_blade',
    text: 'CISTERN RAID CHASE UNIQUE · Every swing sends twin Abyssal Tidal Waves roaring across the screen! +45% More Damage vs Bosses, +25% Weapon Brand Power & +160% Weapon Damage.',
    mods: [
      ['wPct', 135, 185],
      ['critDmg', 60, 90],
      ['haste', 20, 30],
      ['aoePct', 35, 55],
      ['brandPowerPct', 20, 30]
    ]
  },
  {
    base: 'helm',
    req: 68,
    def: 75,
    es: 165,
    raidExclusive: true,
    name: 'Crown of the Drowned Choir',
    u: 'prism_chorus_crown',
    text: 'CISTERN RAID CHASE UNIQUE · +2 to ALL Skill & Aura Levels! Calls down a radiant Choir Halo beam every 3s stripping 25% enemy resistances. +38% Aura Effect & +22% All Res.',
    mods: [
      ['auraEffPct', 30, 46],
      ['skillDmgPct', 38, 56],
      ['resAll', 18, 26],
      ['esPct', 30, 45],
      ['cdr', 18, 26]
    ]
  },
  {
    base: 'shield',
    req: 68,
    def: 95,
    evasion: 210,
    es: 170,
    raidExclusive: true,
    name: 'Mirror of Vespera & Nyx',
    u: 'refraction_aegis',
    text: 'CISTERN RAID CHASE UNIQUE · Summons a shimmering Mirror Afterimage that echoes your attacks at 45% power and reflects hits as prismatic lances! +22% Double-Hit & +40% Evasion/ES.',
    mods: [
      ['doubleHitChance', 18, 26],
      ['evasionPct', 34, 48],
      ['esPct', 34, 48],
      ['parryDmgPct', 75, 110],
      ['resAll', 14, 20]
    ]
  },
  {
    base: 'amulet',
    req: 68,
    raidExclusive: true,
    name: 'Pulsing Heart of the Cistern',
    u: 'heart_of_the_cistern_amulet',
    text: 'CISTERN RAID CHASE UNIQUE · Pulses a Golden Cistern Heartbeat Nova every 4s (380% dmg, heals 10% Life/ES)! +20% All Stats, +32% All Damage, +16% Speed & +22% Max Life/ES.',
    mods: [
      ['allStatPct', 16, 24],
      ['dmgPct', 26, 38],
      ['haste', 14, 20],
      ['maxLifePct', 18, 26],
      ['esPct', 18, 26]
    ]
  },
  // === 14 BESPOKE SPELLBLADE UNIQUES (WANDBLADES, TOMEBLADES, STAFFBLADES, CATALYST MAULS & RELICS) ===
  {
    base: 'wandblade',
    req: 14,
    dmg: [98, 138],
    name: 'Whisper-Spark Wandblade',
    u: 'sb_whisper_spark',
    text: 'SHORTSWORD + WAND: Every 2nd slash launches twin homing Arc-Bolts that Shock & chain across 3 foes! +32% Spellweave Gain, +18% Attack Speed & +38% Lightning/Elem Damage.',
    mods: [
      ['wLightFlat', 28, 44],
      ['wElemPct', 42, 66],
      ['wHaste', 14, 22],
      ['spellweaveGainPct', 24, 38]
    ]
  },
  {
    base: 'wandblade',
    req: 34,
    dmg: [188, 255],
    name: 'Ember-Quill Wandblade',
    u: 'sb_ember_stiletto',
    text: 'SHORTSWORD + WAND: Spellweave discharges launch a ring of 6 blazing Ember Knives that deeply Burn & detonate Ignited foes! +2 to Spell & Melee Skills, +52% Burn Damage.',
    mods: [
      ['wFireFlat', 44, 68],
      ['wFirePct', 48, 76],
      ['burnPct', 40, 62],
      ['wCritDmg', 42, 66]
    ]
  },
  {
    base: 'wandblade',
    req: 56,
    dmg: [295, 395],
    name: 'Chronofang Aether-Dirk',
    u: 'sb_chronofang',
    text: 'SHORTSWORD + WAND: Crits shave 0.25s off all Active Skill Cooldowns & release a piercing Void-Time Razor! +30% Double-Hit Chance, +24% Skill CDR & +115% Crit Damage.',
    mods: [
      ['wVoidFlat', 58, 86],
      ['wElemPct', 64, 96],
      ['doubleHitChance', 22, 32],
      ['cdr', 18, 26]
    ]
  },
  {
    base: 'tomeblade',
    req: 22,
    dmg: [165, 228],
    name: 'Grimoire of the Severed Oath',
    u: 'sb_grimoire_oath',
    text: 'LONGSWORD + TOME: Every swing flings 2 piercing Ink-Script Blades that Mark foes (+22% damage taken) & restore 8 Mana! +2 to Melee & Spell Skills, +65 Max Mana.',
    mods: [
      ['wElemFlat', 36, 56],
      ['wElemPct', 54, 82],
      ['maxMana', 55, 85],
      ['skillDmgPct', 26, 42]
    ]
  },
  {
    base: 'tomeblade',
    req: 42,
    dmg: [280, 378],
    name: 'Winter-Lexicon Tomeblade',
    u: 'sb_frost_codex',
    text: 'LONGSWORD + TOME: Chilled foes struck by your slashes shatter into Glacial Novas (145% Cold AoE) & replenish 6% Energy Shield! +140 Flat ES & +55% Damage vs Chilled.',
    mods: [
      ['wColdFlat', 56, 86],
      ['wColdPct', 58, 88],
      ['maxES', 110, 165],
      ['dmgVsChilled', 42, 64]
    ]
  },
  {
    base: 'tomeblade',
    req: 62,
    dmg: [410, 548],
    name: 'Grand Archivist’s Folio-Brand',
    u: 'sb_archivist_folio',
    text: 'LONGSWORD + TOME: +3 to Spell & Melee Skill Levels, +24% Archmage Mana-to-Damage, and every swing casts 3 homing Prismatic Arcane Missiles! +180 Max Mana & +30% CDR.',
    mods: [
      ['wElemFlat', 68, 102],
      ['wElemPct', 78, 118],
      ['maxMana', 140, 210],
      ['cdr', 22, 32]
    ]
  },
  {
    base: 'staffblade',
    req: 28,
    dmg: [220, 302],
    name: 'Solstice Prism-Staffblade',
    u: 'sb_solstice_glaive',
    text: 'GREATSWORD + STAFF: Full Spellweave alternates between a scorching Solar Horizon Beam and a Freezing Glacial Tidal Wave! +40% AoE Radius & +55% Elemental Damage.',
    mods: [
      ['wElemFlat', 44, 68],
      ['wElemPct', 60, 92],
      ['aoePct', 30, 46],
      ['wCritDmg', 54, 82]
    ]
  },
  {
    base: 'staffblade',
    req: 48,
    dmg: [355, 478],
    name: 'Tempest Astrolabe-Brand',
    u: 'sb_tempest_astrolabe',
    text: 'GREATSWORD + STAFF: Every cleave forks Chain Lightning across 4 foes & generates DOUBLE Spellweave! +95% Chain Damage, +30% Attack Speed & +18% Elem Pen.',
    mods: [
      ['wLightFlat', 64, 96],
      ['wLightPct', 68, 102],
      ['chainPct', 75, 115],
      ['spellweaveGainPct', 40, 60]
    ]
  },
  {
    base: 'staffblade',
    req: 66,
    dmg: [485, 650],
    name: 'Horizon-Cleaver Staffblade',
    u: 'sb_celestial_horizon',
    text: 'GREATSWORD + STAFF: +4 to Spell & Melee Skill Levels! Crits rain Celestial Star-Lances (185% Tri-Elemental AoE) from the sky & unlock +20% Double-Hit + +120% Crit Damage!',
    mods: [
      ['wElemFlat', 78, 118],
      ['wElemPct', 92, 138],
      ['wCritDmg', 85, 128],
      ['doubleHitChance', 16, 24]
    ]
  },
  {
    base: 'catalyst_maul',
    req: 32,
    dmg: [265, 360],
    name: 'Singularity Catalyst-Maul',
    u: 'sb_singularity_maul',
    text: 'GREATHAMMER + CATALYST: Heavy slams & Spellweave surges tear open a Gravity Singularity that pulls foes inward, Sunders armor, and implodes for 210% Void AoE!',
    mods: [
      ['wVoidFlat', 52, 80],
      ['wPct', 88, 132],
      ['aoePct', 34, 52],
      ['elemPen', 14, 22]
    ]
  },
  {
    base: 'catalyst_maul',
    req: 52,
    dmg: [415, 558],
    name: 'Furnace-Core Catalyst-Maul',
    u: 'sb_volcanic_reactor',
    text: 'GREATHAMMER + CATALYST: Overcharged slams erupt 3 radiating Molten Magma Fissures (165% Fire AoE) & ignite Burning foes in chain explosions! +65% Burn Damage & +45% AoE.',
    mods: [
      ['wFireFlat', 72, 108],
      ['wFirePct', 76, 114],
      ['burnPct', 52, 78],
      ['aoePct', 36, 54]
    ]
  },
  {
    base: 'catalyst_maul',
    req: 68,
    dmg: [515, 695],
    oneHandedOverride: true,
    name: 'Monolith of the First Wright',
    u: 'sb_cistern_monolith',
    text: 'UNIQUE ONE-HANDED CATALYST MAUL (Zero damage lost!): Pair a full-power Arcane Greathammer with a Sigil or Grimoire! Slams unleash Prismatic Wright Shockwaves (+45% Boss Dmg)!',
    mods: [
      ['wElemFlat', 84, 126],
      ['wPct', 120, 175],
      ['wCritDmg', 72, 110],
      ['spellweaveGainPct', 35, 55]
    ]
  },
  {
    base: 'spell_sigil',
    req: 38,
    def: [34, 52],
    es: [95, 140],
    name: 'Aegis of the Living Spell',
    u: 'sb_aether_sigil',
    text: 'SPELLBLADE SIGIL: +45% Spellweave Gain! Spellweave discharges restore 10% Max ES & 10% Max Mana, and fire 3 seeking Prism Bolts! +2 to Melee & Spell Skill Levels.',
    mods: [
      ['spellweaveGainPct', 36, 54],
      ['elem', 34, 52],
      ['esPct', 28, 42],
      ['maxMana', 75, 115]
    ]
  },
  {
    base: 'hy_ar_es_chest',
    req: 46,
    def: [42, 62],
    es: [130, 185],
    name: 'Mantle of the Twin Crucible',
    u: 'sb_runemantle',
    text: 'SPELLBLADE SAINTPLATE: +40% Active Skill Damage, +38% Armor & Energy Shield, +22% All Elem Res, +25% Spellweave Gain & +18% Elemental Penetration!',
    mods: [
      ['armorPct', 32, 48],
      ['esPct', 32, 48],
      ['skillDmgPct', 32, 48],
      ['resAll', 18, 26]
    ]
  }
];

/* ============================================================================
   CONNECTED 6-ARCHETYPE BASE ARMOR SETS (HELM + CHEST + GLOVES + GREAVES + BOOTS)
   ============================================================================ */
export interface BaseArmorSetTier {
  pieces: number;
  label: string;
  stats: Record<string, number>;
}

export interface BaseArmorSetDef {
  id: string;
  name: string;
  defenseClass: 'ar' | 'ev' | 'es' | 'ar_ev' | 'ar_es' | 'ev_es';
  color: string;
  bases: string[];
  tiers: BaseArmorSetTier[];
}

export const BASE_ARMOR_SETS: BaseArmorSetDef[] = [
  {
    id: 'iron_vanguard',
    name: 'Iron Vanguard Plate',
    defenseClass: 'ar',
    color: '#94a3b8',
    bases: ['helm', 'armor', 'gloves', 'greaves', 'boots'],
    tiers: [
      { pieces: 2, label: '+20% Armor · +8% Max Life', stats: { armorPct: 20, maxLifePct: 8 } },
      { pieces: 4, label: '+12% All Res · +16% Melee/All Damage · +120% Thorns', stats: { resAll: 12, dmgPct: 16, thornsPct: 120 } },
      { pieces: 5, label: 'Vanguard Bastion: +8% Damage Reduction · +16% Max Life · +24% Skill Damage', stats: { dmgReduce: 8, maxLifePct: 16, skillDmgPct: 24 } }
    ]
  },
  {
    id: 'windrunner_stalker',
    name: 'Windrunner Stalker',
    defenseClass: 'ev',
    color: '#54d17a',
    bases: ['ev_hood', 'ev_garb', 'ev_wraps', 'greaves_ev', 'ev_striders'],
    tiers: [
      { pieces: 2, label: '+24% Evasion · +10% Move Speed', stats: { evasionPct: 24, move: 10 } },
      { pieces: 4, label: '+14% Attack Speed · +22% Crit Chance · +30% Crit Damage', stats: { haste: 14, crit: 22, critDmg: 30 } },
      { pieces: 5, label: 'Gale Momentum: +12% Double-Hit · +22% Damage · +18% Dodge CDR', stats: { doubleHitChance: 12, dmgPct: 22, dodgeCd: 18 } }
    ]
  },
  {
    id: 'astral_silk',
    name: 'Astral Silk Regalia',
    defenseClass: 'es',
    color: '#7fe0ff',
    bases: ['es_circlet', 'es_vestment', 'es_silk', 'greaves_es', 'es_slippers'],
    tiers: [
      { pieces: 2, label: '+24% Energy Shield · +10% Cooldown Recovery', stats: { esPct: 24, cdr: 10 } },
      { pieces: 4, label: '+24% Elemental Damage · +20% AoE', stats: { elem: 24, aoePct: 20 } },
      { pieces: 5, label: 'Astral Confluence: +15% Elem Pen · +28% Skill Damage · +14% Speed', stats: { elemPen: 15, skillDmgPct: 28, haste: 14 } }
    ]
  },
  {
    id: 'brigandine_duelist',
    name: 'Brigandine Duelist',
    defenseClass: 'ar_ev',
    color: '#f59e0b',
    bases: ['hy_ar_ev_helm', 'hy_ar_ev_chest', 'hy_ar_ev_gloves', 'greaves_hybrid', 'hy_ar_ev_boots'],
    tiers: [
      { pieces: 2, label: '+16% Armor & Evasion · +10% Attack Speed', stats: { armorPct: 16, evasionPct: 16, haste: 10 } },
      { pieces: 4, label: '+20% Damage · +35% Crit Damage · +10% All Res', stats: { dmgPct: 20, critDmg: 35, resAll: 10 } },
      { pieces: 5, label: 'Duelist Riposte: +10% Double-Hit · +24% Bleed & Poison · +6% Damage Reduction', stats: { doubleHitChance: 10, bleedPct: 24, poisonPct: 24, dmgReduce: 6 } }
    ]
  },
  {
    id: 'templar_ward',
    name: 'Templar Sanctified Ward',
    defenseClass: 'ar_es',
    color: '#fbbf24',
    bases: ['hy_ar_es_helm', 'hy_ar_es_chest', 'hy_ar_es_gloves', 'greaves_ar_es', 'hy_ar_es_boots'],
    tiers: [
      { pieces: 2, label: '+18% Armor & Energy Shield · +2.0% Life Regen', stats: { armorPct: 18, esPct: 18, regenPct: 2 } },
      { pieces: 4, label: '+14% All Res · +25% Minion & Aura Effect · +12% CDR', stats: { resAll: 14, minionDmgPct: 25, auraEffPct: 18, cdr: 12 } },
      { pieces: 5, label: 'Sanctified Bulwark: +8% Damage Reduction · +24% Elemental & Skill Damage', stats: { dmgReduce: 8, elem: 24, skillDmgPct: 24 } }
    ]
  },
  {
    id: 'mirage_weave',
    name: 'Mirage Shadowsilk',
    defenseClass: 'ev_es',
    color: '#c084fc',
    bases: ['hy_ev_es_helm', 'hy_ev_es_chest', 'hy_ev_es_gloves', 'greaves_ev_es', 'hy_ev_es_boots'],
    tiers: [
      { pieces: 2, label: '+18% Evasion & Energy Shield · +15% Crit Chance', stats: { evasionPct: 18, esPct: 18, crit: 15 } },
      { pieces: 4, label: '+40% Crit Damage · +20% Elemental & Poison · +10% Move Speed', stats: { critDmg: 40, elem: 20, poisonPct: 20, move: 10 } },
      { pieces: 5, label: 'Phantom Veil: +16% Dodge CDR · +14% Elem Pen · +28% Skill Damage', stats: { dodgeCd: 16, elemPen: 14, skillDmgPct: 28 } }
    ]
  }
];

const _BASE_TO_SET_MAP: Record<string, BaseArmorSetDef> = {};
BASE_ARMOR_SETS.forEach((setDef) => {
  setDef.bases.forEach((b) => {
    _BASE_TO_SET_MAP[b] = setDef;
  });
});

export function getBaseArmorSetForItem(baseId: string): BaseArmorSetDef | null {
  return _BASE_TO_SET_MAP[baseId] || null;
}

export function computeBaseArmorSetBonuses(gear: Record<string, any> | null | undefined): {
  counts: Record<string, number>;
  activeSets: { def: BaseArmorSetDef; count: number; activeTiers: BaseArmorSetTier[] }[];
  totals: Record<string, number>;
} {
  const counts: Record<string, number> = {};
  const armorSlots = ['helm', 'armor', 'gloves', 'greaves', 'boots'];
  if (gear) {
    armorSlots.forEach((sl) => {
      const it = gear[sl];
      if (!it || !it.base) return;
      const setDef = _BASE_TO_SET_MAP[it.base];
      if (setDef) {
        counts[setDef.id] = (counts[setDef.id] || 0) + 1;
      }
    });
  }
  const totals: Record<string, number> = {};
  const activeSets: { def: BaseArmorSetDef; count: number; activeTiers: BaseArmorSetTier[] }[] = [];
  BASE_ARMOR_SETS.forEach((def) => {
    const count = counts[def.id] || 0;
    if (count > 0) {
      const activeTiers = def.tiers.filter((t) => count >= t.pieces);
      activeTiers.forEach((tier) => {
        Object.keys(tier.stats).forEach((k) => {
          totals[k] = (totals[k] || 0) + tier.stats[k];
        });
      });
      activeSets.push({ def, count, activeTiers });
    }
  });
  return { counts, activeSets, totals };
}

