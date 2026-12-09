/**
 * Gear & Grave — Legendary Gems & Resonance System (v2.0.0)
 *
 * 36 Legendary Gems across 1-Star (12), 2-Star (12), and 5-Star (12, rolling 2/5★ to 5/5★).
 * Follows the Diablo Immortal Rank 1–10 progression model:
 * - Feed unwanted gems for Gem Power (1★ = 1 GP, 2★ = 4 GP, 5★ = 32 GP + invested GP)
 * - Rank 1 → 10 requires Gem Power + Duplicate Copies at upper tiers
 * - Feeding a higher-star duplicate of a 5★ gem upgrades its star quality (e.g. 2/5★ → 4/5★)
 * - Total Resonance across 6 gear slots scales Base Gear Stats (Weapon Damage, Armor, Evasion, ES, Life)
 * - Every single gem provides both rank-scaled stats and/or an active combat proc effect.
 */

export type GemTier = 1 | 2 | 5;
export type GemSlotId = 'weapon' | 'helm' | 'armor' | 'gloves' | 'boots' | 'offhand';

export const GEM_SLOT_IDS: GemSlotId[] = ['weapon', 'helm', 'armor', 'gloves', 'boots', 'offhand'];
export const GEM_SLOT_LABELS: Record<GemSlotId, string> = {
  weapon: 'Weapon',
  helm: 'Helm',
  armor: 'Chest',
  gloves: 'Gloves',
  boots: 'Boots',
  offhand: 'Off-Hand'
};

export interface LegendaryGemInstance {
  uid: string;
  gemId: string;
  rank: number; // 1..10
  stars: number; // 1 for 1★, 2 for 2★, 2..5 for 5★
  investedGp?: number; // extra GP invested toward rank-ups (refunded on salvage/feed)
}

export interface LegendaryGemEffectMap {
  // Flat & percentage passive bonuses (computed at current rank)
  dmgPct?: number;
  crit?: number;
  critDmg?: number;
  haste?: number;
  move?: number;
  lifePct?: number;
  armorPct?: number;
  evasionPct?: number;
  esPct?: number;
  allRes?: number;
  cdr?: number;
  elemPct?: number;
  dotPct?: number;
  bossDmgPct?: number;
  minionDmgPct?: number;
  minionLifePct?: number;
  parryDmgPct?: number;
  dmgReduce?: number;
  rarityPct?: number;
  goldPct?: number;
  // Active proc triggers (value = effective potency scalar at current rank)
  procChainLightning?: number; // % weapon dmg chain zap on hit (4s CD)
  procBleedBurst?: number; // % weapon dmg crimson bleed & rupture on hit
  procFrostNova?: number; // % weapon dmg chilling nova when hit or parrying (6s CD)
  procVoidSiphon?: number; // % weapon dmg chaos wave + shielded drain (5s CD)
  procPhoenixBarrier?: number; // % max life barrier + burn pulse on lethal/low HP (30s CD)
  procBerserkRage?: number; // +% dmg when below 60% HP or after 5 hits
  procExecuteShock?: number; // +% dmg vs enemies below 35% HP
  procMeteorCall?: number; // % weapon dmg meteor strike on skill cast (6s CD)
  procShadowClone?: number; // % weapon dmg shadow strike echo on crit (4s CD)
  procAegisPulse?: number; // % max ES restored + knockback on Guard/Parry/Evade (4s CD)
  procVenomBile?: number; // % weapon dmg stacking poison bile clouds on hit
  procArcaneSurge?: number; // +% skill dmg & -CD pulse every 3rd skill cast
  procBloodSoaked?: number; // +% dmg & +% move speed scaling with current HP %
  procBottledHope?: number; // +% dmg & +% haste for 6s when casting a skill or aura (10s CD)
  procStarfireShard?: number; // % weapon dmg falling starfire explosion on hit (7s CD)
  procGloomCask?: number; // unleashes piercing gloom blades on attacks for 5s (9s CD)
  procSpitefulBlood?: number; // immune to crits + +% dmg when dropping below 50% HP (14s CD)
  procMawDeep?: number; // pulls & crushes enemies with abyssal jaws on hit (8s CD)
  procRoilingConseq?: number; // +% crit chance & burn ignition for 5s on hit (9s CD)
  procWulfheort?: number; // adds frostbite howl marks to allies/minions & triggers chill bursts (7s CD)
  procGoldenFirmament?: number; // unleashes wind-blades + evasion surge on hit (7s CD)
  procEchoingShade?: number; // summons a spectral mirror decoy on hit (12s CD)
  procHowlersCall?: number; // unleashes charging spirit wolf on attack (6s CD)
  procChipStoned?: number; // stuns/brittle applies petrifying curse that explodes after 2.5s
}

export interface LegendaryGemDef {
  id: string;
  name: string;
  tier: GemTier;
  color: string;
  accent: string;
  shape: 'diamond' | 'hex' | 'oct' | 'teardrop' | 'crown' | 'eye';
  tagline: string;
  descAtRank: (rank: number) => string;
  effectsAtRank: (rank: number) => LegendaryGemEffectMap;
}

export interface GemUpgradeCost {
  gp: number;
  copies: number;
}

// Authentic Diablo Immortal Rank 1..10 Resonance tables
const RES_1STAR = [15, 30, 45, 60, 75, 90, 105, 120, 135, 150];
const RES_2STAR = [30, 60, 90, 120, 150, 180, 210, 240, 270, 300];
const RES_5STAR: Record<number, number[]> = {
  2: [30, 110, 190, 280, 370, 460, 550, 640, 730, 820],
  3: [60, 140, 230, 320, 410, 500, 590, 680, 770, 860],
  4: [90, 180, 270, 360, 450, 540, 630, 720, 810, 900],
  5: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]
};

// Upgrade costs from rank r -> r+1 (index 0 = R1->R2, index 8 = R9->R10)
const UPGRADE_1STAR: GemUpgradeCost[] = [
  { gp: 1, copies: 0 },
  { gp: 5, copies: 0 },
  { gp: 10, copies: 0 },
  { gp: 15, copies: 0 },
  { gp: 20, copies: 1 },
  { gp: 25, copies: 1 },
  { gp: 30, copies: 1 },
  { gp: 40, copies: 1 },
  { gp: 50, copies: 1 }
];

const UPGRADE_2STAR: GemUpgradeCost[] = [
  { gp: 5, copies: 0 },
  { gp: 15, copies: 0 },
  { gp: 25, copies: 1 },
  { gp: 20, copies: 2 },
  { gp: 40, copies: 3 },
  { gp: 60, copies: 4 },
  { gp: 80, copies: 5 },
  { gp: 110, copies: 6 },
  { gp: 140, copies: 8 }
];

const UPGRADE_5STAR: GemUpgradeCost[] = [
  { gp: 32, copies: 0 },
  { gp: 50, copies: 1 },
  { gp: 75, copies: 1 },
  { gp: 100, copies: 2 },
  { gp: 150, copies: 3 },
  { gp: 225, copies: 4 },
  { gp: 300, copies: 5 },
  { gp: 400, copies: 6 },
  { gp: 500, copies: 8 }
];

export function gemBasePower(tier: GemTier): number {
  return tier === 5 ? 32 : tier === 2 ? 4 : 1;
}

export function gemSalvagePower(inst: LegendaryGemInstance): number {
  const def = LEGENDARY_GEMS_BY_ID[inst.gemId];
  const base = gemBasePower(def ? def.tier : 1);
  return base + Math.max(0, Math.floor(inst.investedGp || 0));
}

export function gemUpgradeCost(tier: GemTier, currentRank: number): GemUpgradeCost | null {
  if (currentRank < 1 || currentRank >= 10) return null;
  const idx = currentRank - 1;
  if (tier === 5) return UPGRADE_5STAR[idx];
  if (tier === 2) return UPGRADE_2STAR[idx];
  return UPGRADE_1STAR[idx];
}

export function gemResonance(inst: LegendaryGemInstance): number {
  const def = LEGENDARY_GEMS_BY_ID[inst.gemId];
  if (!def) return 0;
  const rIdx = Math.max(0, Math.min(9, Math.floor(inst.rank || 1) - 1));
  if (def.tier === 1) return RES_1STAR[rIdx];
  if (def.tier === 2) return RES_2STAR[rIdx];
  const st = Math.max(2, Math.min(5, Math.floor(inst.stars || 2)));
  return (RES_5STAR[st] || RES_5STAR[2])[rIdx];
}

/**
 * Resonance Base Gear Multiplier:
 * +5% base gear attributes per 100 Resonance up to 2,500 Resonance (+125%),
 * then gentle diminishing returns (+2.75% per 100 above 2,500) to keep endgame fair.
 */
export function resonanceGearBonusPct(totalResonance: number): number {
  const r = Math.max(0, totalResonance);
  const eff = r <= 2500 ? r : 2500 + (r - 2500) * 0.55;
  return Math.round(eff * 0.05 * 10) / 10;
}

export function resonanceTierLabel(totalResonance: number): { tier: number; title: string; color: string } {
  if (totalResonance >= 4500) return { tier: 5, title: 'Sovereign Radiance', color: '#ff9a47' };
  if (totalResonance >= 3000) return { tier: 4, title: 'Astral Crown', color: '#e056fd' };
  if (totalResonance >= 1800) return { tier: 3, title: 'Gilded Wings', color: '#ffe066' };
  if (totalResonance >= 800) return { tier: 2, title: 'Kindled Halo', color: '#7fe0ff' };
  if (totalResonance >= 250) return { tier: 1, title: 'Faint Resonance', color: '#86efac' };
  return { tier: 0, title: 'Unawakened', color: '#98a1bd' };
}

// Helper for clean rank scaling (Rank 1..10)
const rLerp = (r: number, r1: number, r10: number) => Math.round((r1 + ((Math.max(1, Math.min(10, r)) - 1) / 9) * (r10 - r1)) * 10) / 10;

// =========================================================================
// 36 LEGENDARY GEMS (12 × 1★, 12 × 2★, 12 × 5★)
// =========================================================================

export const LEGENDARY_GEMS: LegendaryGemDef[] = [
  // -------------------- 12 × 1-STAR GEMS --------------------
  {
    id: 'gem_berserker_eye',
    name: 'Berserker’s Eye',
    tier: 1,
    color: '#ff5d6c',
    accent: '#ffe066',
    shape: 'eye',
    tagline: 'Fury & Crit',
    descAtRank: (r) => `+${rLerp(r, 6, 18)}% All Damage and +${rLerp(r, 1.5, 5)}% Crit Chance; +${rLerp(r, 6, 14)}% bonus damage while below 60% Life.`,
    effectsAtRank: (r) => ({ dmgPct: rLerp(r, 6, 18), crit: rLerp(r, 1.5, 5), procBerserkRage: rLerp(r, 6, 14) })
  },
  {
    id: 'gem_chained_death',
    name: 'Chained Death',
    tier: 1,
    color: '#a78bfa',
    accent: '#e9d5ff',
    shape: 'diamond',
    tagline: 'Elemental Reach',
    descAtRank: (r) => `+${rLerp(r, 7, 22)}% Elemental & Chaos Damage and +${rLerp(r, 4, 12)}% Crit Damage.`,
    effectsAtRank: (r) => ({ elemPct: rLerp(r, 7, 22), critDmg: rLerp(r, 4, 12) })
  },
  {
    id: 'gem_everlasting_torment',
    name: 'Everlasting Torment',
    tier: 1,
    color: '#f97316',
    accent: '#fde047',
    shape: 'teardrop',
    tagline: 'Agony DoT',
    descAtRank: (r) => `+${rLerp(r, 8, 26)}% DoT Damage; critical hits inflict Torment Bleed (${rLerp(r, 25, 75)}% weapon dmg).`,
    effectsAtRank: (r) => ({ dotPct: rLerp(r, 8, 26), procBleedBurst: rLerp(r, 25, 75) })
  },
  {
    id: 'gem_caarsen_invig',
    name: 'Invigoration Shard',
    tier: 1,
    color: '#38bdf8',
    accent: '#e0f2fe',
    shape: 'diamond',
    tagline: 'Attack Speed',
    descAtRank: (r) => `+${rLerp(r, 5, 16)}% Attack & Cast Speed and +${rLerp(r, 3, 10)}% All Damage.`,
    effectsAtRank: (r) => ({ haste: rLerp(r, 5, 16), dmgPct: rLerp(r, 3, 10) })
  },
  {
    id: 'gem_freedom_devotion',
    name: 'Freedom & Devotion',
    tier: 1,
    color: '#54d17a',
    accent: '#bbf7d0',
    shape: 'hex',
    tagline: 'Summoner Pact',
    descAtRank: (r) => `+${rLerp(r, 10, 32)}% Minion Damage and +${rLerp(r, 10, 30)}% Minion Max Life.`,
    effectsAtRank: (r) => ({ minionDmgPct: rLerp(r, 10, 32), minionLifePct: rLerp(r, 10, 30) })
  },
  {
    id: 'gem_defiant_soul',
    name: 'Defiant Soul',
    tier: 1,
    color: '#60a5fa',
    accent: '#dbeafe',
    shape: 'oct',
    tagline: 'Guard & Parry',
    descAtRank: (r) => `+${rLerp(r, 10, 30)}% Armor and +${rLerp(r, 15, 50)}% Parry Riposte Damage; Guard/Parry triggers an Aegis ES pulse.`,
    effectsAtRank: (r) => ({ armorPct: rLerp(r, 10, 30), parryDmgPct: rLerp(r, 15, 50), procAegisPulse: rLerp(r, 6, 18) })
  },
  {
    id: 'gem_seled_weakening',
    name: 'Seled’s Weakening',
    tier: 1,
    color: '#facc15',
    accent: '#fef9c3',
    shape: 'hex',
    tagline: 'Elite Hunter',
    descAtRank: (r) => `+${rLerp(r, 9, 28)}% Damage vs Elites & Bosses and +${rLerp(r, 4, 12)}% Item Rarity.`,
    effectsAtRank: (r) => ({ bossDmgPct: rLerp(r, 9, 28), rarityPct: rLerp(r, 4, 12) })
  },
  {
    id: 'gem_trickshot_gem',
    name: 'Trickshot Prism',
    tier: 1,
    color: '#2dd4bf',
    accent: '#ccfbf1',
    shape: 'diamond',
    tagline: 'Cooldown Flow',
    descAtRank: (r) => `+${rLerp(r, 5, 16)}% Cooldown Recovery and +${rLerp(r, 4, 12)}% Move Speed.`,
    effectsAtRank: (r) => ({ cdr: rLerp(r, 5, 16), move: rLerp(r, 4, 12) })
  },
  {
    id: 'gem_respite_stone',
    name: 'Respite Stone',
    tier: 1,
    color: '#86efac',
    accent: '#dcfce7',
    shape: 'oct',
    tagline: 'Vital Bulwark',
    descAtRank: (r) => `+${rLerp(r, 5, 16)}% Max Life and +${rLerp(r, 3, 10)}% All Elemental & Chaos Resistances.`,
    effectsAtRank: (r) => ({ lifePct: rLerp(r, 5, 16), allRes: rLerp(r, 3, 10) })
  },
  {
    id: 'gem_nightmare_wreath',
    name: 'Nightmare Wreath',
    tier: 1,
    color: '#c084fc',
    accent: '#f5d0fe',
    shape: 'teardrop',
    tagline: 'Evasion & Chill',
    descAtRank: (r) => `+${rLerp(r, 10, 30)}% Evasion Rating; taking a hit or parrying unleashes a Frost Nova (${rLerp(r, 55, 155)}% weapon dmg).`,
    effectsAtRank: (r) => ({ evasionPct: rLerp(r, 10, 30), procFrostNova: rLerp(r, 55, 155) })
  },
  {
    id: 'gem_heartstone',
    name: 'Heartstone Ward',
    tier: 1,
    color: '#7fe0ff',
    accent: '#ffffff',
    shape: 'oct',
    tagline: 'Energy Shield',
    descAtRank: (r) => `+${rLerp(r, 10, 32)}% Energy Shield and +${rLerp(r, 2, 7)}% Flat Damage Reduction.`,
    effectsAtRank: (r) => ({ esPct: rLerp(r, 10, 32), dmgReduce: rLerp(r, 2, 7) })
  },
  {
    id: 'gem_zod_gilded',
    name: 'Gilded Seeker',
    tier: 1,
    color: '#f2c14e',
    accent: '#fff7cc',
    shape: 'diamond',
    tagline: 'Fortune & Speed',
    descAtRank: (r) => `+${rLerp(r, 12, 36)}% Gold Find, +${rLerp(r, 10, 30)}% Item Rarity, and +${rLerp(r, 4, 10)}% Move Speed.`,
    effectsAtRank: (r) => ({ goldPct: rLerp(r, 12, 36), rarityPct: rLerp(r, 10, 30), move: rLerp(r, 4, 10) })
  },

  // -------------------- 12 × 2-STAR GEMS --------------------
  {
    id: 'gem_power_command',
    name: 'Power & Command',
    tier: 2,
    color: '#fb923c',
    accent: '#fef08a',
    shape: 'hex',
    tagline: 'Alternating Surge',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% All Damage and +${rLerp(r, 6, 18)}% Cooldown Recovery; every 3rd skill surges for +${rLerp(r, 12, 32)}% bonus damage.`,
    effectsAtRank: (r) => ({ dmgPct: rLerp(r, 10, 28), cdr: rLerp(r, 6, 18), procArcaneSurge: rLerp(r, 12, 32) })
  },
  {
    id: 'gem_fervent_fang',
    name: 'Fervent Fang',
    tier: 2,
    color: '#ef4444',
    accent: '#fca5a5',
    shape: 'teardrop',
    tagline: 'Boss Executioner',
    descAtRank: (r) => `+${rLerp(r, 12, 34)}% Boss & Elite Damage; deals +${rLerp(r, 10, 28)}% Execute damage vs targets below 35% Life.`,
    effectsAtRank: (r) => ({ bossDmgPct: rLerp(r, 12, 34), procExecuteShock: rLerp(r, 10, 28) })
  },
  {
    id: 'gem_lightning_core',
    name: 'Lightning Core',
    tier: 2,
    color: '#38bdf8',
    accent: '#fef08a',
    shape: 'diamond',
    tagline: 'Chain Arc',
    descAtRank: (r) => `+${rLerp(r, 8, 22)}% Elemental Damage; attacks unleash Chain Lightning (${rLerp(r, 90, 240)}% weapon dmg, 4s CD).`,
    effectsAtRank: (r) => ({ elemPct: rLerp(r, 8, 22), procChainLightning: rLerp(r, 90, 240) })
  },
  {
    id: 'gem_bloody_reach',
    name: 'Bloody Reach',
    tier: 2,
    color: '#f43f5e',
    accent: '#fecdd3',
    shape: 'teardrop',
    tagline: 'Precision & Crit',
    descAtRank: (r) => `+${rLerp(r, 8, 24)}% All Damage, +${rLerp(r, 3, 9)}% Crit Chance, and +${rLerp(r, 10, 28)}% Crit Damage.`,
    effectsAtRank: (r) => ({ dmgPct: rLerp(r, 8, 24), crit: rLerp(r, 3, 9), critDmg: rLerp(r, 10, 28) })
  },
  {
    id: 'gem_followers_burden',
    name: 'Follower’s Burden',
    tier: 2,
    color: '#8b5cf6',
    accent: '#ddd6fe',
    shape: 'hex',
    tagline: 'Legion Banner',
    descAtRank: (r) => `+${rLerp(r, 16, 46)}% Minion Damage, +${rLerp(r, 14, 38)}% Minion Life, and +${rLerp(r, 5, 14)}% All Damage.`,
    effectsAtRank: (r) => ({ minionDmgPct: rLerp(r, 16, 46), minionLifePct: rLerp(r, 14, 38), dmgPct: rLerp(r, 5, 14) })
  },
  {
    id: 'gem_battleguard',
    name: 'Battleguard Bulwark',
    tier: 2,
    color: '#60a5fa',
    accent: '#bfdbfe',
    shape: 'oct',
    tagline: 'Iron Bastion',
    descAtRank: (r) => `+${rLerp(r, 14, 38)}% Armor, +${rLerp(r, 6, 18)}% Max Life, and +${rLerp(r, 4, 11)}% Damage Reduction.`,
    effectsAtRank: (r) => ({ armorPct: rLerp(r, 14, 38), lifePct: rLerp(r, 6, 18), dmgReduce: rLerp(r, 4, 11) })
  },
  {
    id: 'gem_mothers_lament',
    name: 'Mother’s Lament',
    tier: 2,
    color: '#ec4899',
    accent: '#fbcfe8',
    shape: 'eye',
    tagline: 'Crimson Crit Spike',
    descAtRank: (r) => `+${rLerp(r, 5, 14)}% Crit Chance and +${rLerp(r, 12, 34)}% Crit Damage; crits cleave with a Shadow Echo (${rLerp(r, 70, 190)}% weapon dmg).`,
    effectsAtRank: (r) => ({ crit: rLerp(r, 5, 14), critDmg: rLerp(r, 12, 34), procShadowClone: rLerp(r, 70, 190) })
  },
  {
    id: 'gem_pain_clasp',
    name: 'Pain Clasp',
    tier: 2,
    color: '#22c55e',
    accent: '#bbf7d0',
    shape: 'hex',
    tagline: 'Ailment Amplifier',
    descAtRank: (r) => `+${rLerp(r, 14, 40)}% DoT Damage and +${rLerp(r, 6, 16)}% Move Speed; hits spread Venom Bile (${rLerp(r, 45, 130)}% weapon dmg).`,
    effectsAtRank: (r) => ({ dotPct: rLerp(r, 14, 40), move: rLerp(r, 6, 16), procVenomBile: rLerp(r, 45, 130) })
  },
  {
    id: 'gem_viper_bite',
    name: 'Viper’s Bite',
    tier: 2,
    color: '#4ade80',
    accent: '#fef08a',
    shape: 'teardrop',
    tagline: 'Venom Fang',
    descAtRank: (r) => `+${rLerp(r, 8, 22)}% Attack Speed and +${rLerp(r, 10, 28)}% DoT Damage; hits poison enemies for ${rLerp(r, 55, 155)}% weapon dmg.`,
    effectsAtRank: (r) => ({ haste: rLerp(r, 8, 22), dotPct: rLerp(r, 10, 28), procVenomBile: rLerp(r, 55, 155) })
  },
  {
    id: 'gem_igmar_frost',
    name: 'Igmar’s Frostcore',
    tier: 2,
    color: '#67e8f9',
    accent: '#ffffff',
    shape: 'oct',
    tagline: 'Glacial Ward',
    descAtRank: (r) => `+${rLerp(r, 14, 38)}% Energy Shield and +${rLerp(r, 6, 16)}% All Resist; triggers Frost Nova (${rLerp(r, 95, 240)}% weapon dmg) when hit/parrying.`,
    effectsAtRank: (r) => ({ esPct: rLerp(r, 14, 38), allRes: rLerp(r, 6, 16), procFrostNova: rLerp(r, 95, 240) })
  },
  {
    id: 'gem_abiding_curse',
    name: 'Abiding Curse',
    tier: 2,
    color: '#a855f7',
    accent: '#f0abfc',
    shape: 'eye',
    tagline: 'Void Siphon',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% Elemental & Chaos Damage; attacks unleash a Void Siphon wave (${rLerp(r, 85, 220)}% weapon dmg, 5s CD).`,
    effectsAtRank: (r) => ({ elemPct: rLerp(r, 10, 28), procVoidSiphon: rLerp(r, 85, 220) })
  },
  {
    id: 'gem_kir_sling',
    name: 'Kir’s Riposte',
    tier: 2,
    color: '#facc15',
    accent: '#ffffff',
    shape: 'hex',
    tagline: 'Counter-Blinding Flash',
    descAtRank: (r) => `+${rLerp(r, 14, 38)}% Evasion and +${rLerp(r, 25, 75)}% Parry Riposte Damage; Guard/Parry/Evade restores ${rLerp(r, 8, 22)}% ES.`,
    effectsAtRank: (r) => ({ evasionPct: rLerp(r, 14, 38), parryDmgPct: rLerp(r, 25, 75), procAegisPulse: rLerp(r, 8, 22) })
  },

  // -------------------- 12 × 5-STAR GEMS (roll 2/5★ to 5/5★) --------------------
  {
    id: 'gem_blood_soaked_jade',
    name: 'Blood-Soaked Jade',
    tier: 5,
    color: '#10b981',
    accent: '#fef08a',
    shape: 'crown',
    tagline: 'Sovereign Might & Speed',
    descAtRank: (r) => `+${rLerp(r, 12, 32)}% All Damage, +${rLerp(r, 8, 18)}% Move Speed, and +${rLerp(r, 4, 12)}% Damage Reduction while healthy.`,
    effectsAtRank: (r) => ({ dmgPct: rLerp(r, 12, 32), move: rLerp(r, 8, 18), dmgReduce: rLerp(r, 4, 12), procBloodSoaked: rLerp(r, 8, 22) })
  },
  {
    id: 'gem_seeping_bile',
    name: 'Seeping Bile',
    tier: 5,
    color: '#4ade80',
    accent: '#a3e635',
    shape: 'crown',
    tagline: 'Spreading Plague',
    descAtRank: (r) => `+${rLerp(r, 18, 48)}% DoT Damage and +${rLerp(r, 8, 24)}% Elemental/Chaos Damage; hits infect foes with Spreading Bile (${rLerp(r, 110, 290)}% weapon dmg).`,
    effectsAtRank: (r) => ({ dotPct: rLerp(r, 18, 48), elemPct: rLerp(r, 8, 24), procVenomBile: rLerp(r, 110, 290) })
  },
  {
    id: 'gem_bottled_hope',
    name: 'Bottled Hope',
    tier: 5,
    color: '#fbbf24',
    accent: '#ffffff',
    shape: 'crown',
    tagline: 'Radiant Acceleration',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% Cooldown Recovery and +${rLerp(r, 8, 24)}% Haste; casting a skill grants +${rLerp(r, 12, 30)}% Damage & Speed for 6s.`,
    effectsAtRank: (r) => ({ cdr: rLerp(r, 10, 28), haste: rLerp(r, 8, 24), procBottledHope: rLerp(r, 12, 30) })
  },
  {
    id: 'gem_starfire_shard',
    name: 'Starfire Shard',
    tier: 5,
    color: '#f97316',
    accent: '#fef08a',
    shape: 'crown',
    tagline: 'Celestial Meteor',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% All Damage and +${rLerp(r, 10, 28)}% Elemental Damage; calls down a blazing Starfire Meteor (${rLerp(r, 160, 420)}% weapon dmg, 7s CD).`,
    effectsAtRank: (r) => ({ dmgPct: rLerp(r, 10, 28), elemPct: rLerp(r, 10, 28), procStarfireShard: rLerp(r, 160, 420) })
  },
  {
    id: 'gem_phoenix_ashes',
    name: 'Phoenix Ashes',
    tier: 5,
    color: '#fb7185',
    accent: '#fde047',
    shape: 'crown',
    tagline: 'Undying Ward',
    descAtRank: (r) => `+${rLerp(r, 12, 34)}% Max Life and +${rLerp(r, 8, 20)}% All Resist; dropping low triggers a ${rLerp(r, 20, 48)}% Max Life Phoenix Shield & Flame Nova (30s CD).`,
    effectsAtRank: (r) => ({ lifePct: rLerp(r, 12, 34), allRes: rLerp(r, 8, 20), procPhoenixBarrier: rLerp(r, 20, 48) })
  },
  {
    id: 'gem_gloom_cask',
    name: 'Gloom Cask',
    tier: 5,
    color: '#a855f7',
    accent: '#e9d5ff',
    shape: 'crown',
    tagline: 'Dusk Blades',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% Attack Speed and +${rLerp(r, 12, 34)}% Crit Damage; unleashes piercing Gloom Blades (${rLerp(r, 120, 320)}% weapon dmg).`,
    effectsAtRank: (r) => ({ haste: rLerp(r, 10, 28), critDmg: rLerp(r, 12, 34), procGloomCask: rLerp(r, 120, 320) })
  },
  {
    id: 'gem_spiteful_blood',
    name: 'Spiteful Blood',
    tier: 5,
    color: '#dc2626',
    accent: '#fca5a5',
    shape: 'crown',
    tagline: 'Vengeance Ward',
    descAtRank: (r) => `+${rLerp(r, 12, 32)}% Max Life and +${rLerp(r, 16, 42)}% Armor; below 50% Life gains +${rLerp(r, 16, 40)}% Damage & Crit Immunity for 5s.`,
    effectsAtRank: (r) => ({ lifePct: rLerp(r, 12, 32), armorPct: rLerp(r, 16, 42), procSpitefulBlood: rLerp(r, 16, 40) })
  },
  {
    id: 'gem_maw_deep',
    name: 'Maw of the Deep',
    tier: 5,
    color: '#06b6d4',
    accent: '#a5f3fc',
    shape: 'crown',
    tagline: 'Abyssal Crush',
    descAtRank: (r) => `+${rLerp(r, 12, 34)}% Boss Damage and +${rLerp(r, 8, 22)}% All Damage; summons Abyssal Jaws that Sunder & crush foes (${rLerp(r, 150, 390)}% weapon dmg, 8s CD).`,
    effectsAtRank: (r) => ({ bossDmgPct: rLerp(r, 12, 34), dmgPct: rLerp(r, 8, 22), procMawDeep: rLerp(r, 150, 390) })
  },
  {
    id: 'gem_roiling_consequence',
    name: 'Roiling Consequence',
    tier: 5,
    color: '#ff6b4a',
    accent: '#ffe066',
    shape: 'crown',
    tagline: 'Incandescent Crit',
    descAtRank: (r) => `+${rLerp(r, 6, 16)}% Crit Chance and +${rLerp(r, 16, 44)}% Crit Damage; hits ignite Roiling Fury (+${rLerp(r, 12, 30)}% Crit & Burn burst).`,
    effectsAtRank: (r) => ({ crit: rLerp(r, 6, 16), critDmg: rLerp(r, 16, 44), procRoilingConseq: rLerp(r, 12, 30) })
  },
  {
    id: 'gem_wulfheort',
    name: 'Wulfheort Frostfang',
    tier: 5,
    color: '#38bdf8',
    accent: '#f0f9ff',
    shape: 'crown',
    tagline: 'Pack Frostbite',
    descAtRank: (r) => `+${rLerp(r, 20, 56)}% Minion Damage, +${rLerp(r, 16, 44)}% Energy Shield; marks enemies with Frostbite Howls (${rLerp(r, 130, 340)}% weapon dmg, 7s CD).`,
    effectsAtRank: (r) => ({ minionDmgPct: rLerp(r, 20, 56), esPct: rLerp(r, 16, 44), procWulfheort: rLerp(r, 130, 340) })
  },
  {
    id: 'gem_golden_firmament',
    name: 'Golden Firmament',
    tier: 5,
    color: '#eab308',
    accent: '#fef9c3',
    shape: 'crown',
    tagline: 'Gale of Evasion',
    descAtRank: (r) => `+${rLerp(r, 18, 48)}% Evasion Rating and +${rLerp(r, 10, 26)}% All Damage; attacks launch slicing Wind-Blades (${rLerp(r, 140, 360)}% weapon dmg, 7s CD).`,
    effectsAtRank: (r) => ({ evasionPct: rLerp(r, 18, 48), dmgPct: rLerp(r, 10, 26), procGoldenFirmament: rLerp(r, 140, 360) })
  },
  {
    id: 'gem_echoing_shade',
    name: 'Echoing Shade',
    tier: 5,
    color: '#c084fc',
    accent: '#ffffff',
    shape: 'crown',
    tagline: 'Spectral Mirror',
    descAtRank: (r) => `+${rLerp(r, 14, 38)}% Minion Damage, +${rLerp(r, 10, 28)}% All Damage, and +${rLerp(r, 20, 60)}% Parry Riposte Damage; crits unleash a Spectral Mirror cleave (${rLerp(r, 140, 360)}% weapon dmg).`,
    effectsAtRank: (r) => ({ minionDmgPct: rLerp(r, 14, 38), dmgPct: rLerp(r, 10, 28), parryDmgPct: rLerp(r, 20, 60), procEchoingShade: rLerp(r, 140, 360) })
  }
];

export const LEGENDARY_GEMS_BY_ID: Record<string, LegendaryGemDef> = LEGENDARY_GEMS.reduce((acc, g) => {
  acc[g.id] = g;
  return acc;
}, {} as Record<string, LegendaryGemDef>);

export const GEMS_BY_TIER: Record<GemTier, LegendaryGemDef[]> = {
  1: LEGENDARY_GEMS.filter((g) => g.tier === 1),
  2: LEGENDARY_GEMS.filter((g) => g.tier === 2),
  5: LEGENDARY_GEMS.filter((g) => g.tier === 5)
};

export function rollLegendaryGemDrop(depth: number, isBoss = false, isPinnacle = false, luckPct = 0): LegendaryGemInstance {
  const luckBonus = Math.min(0.25, Math.max(0, luckPct) / 1000);
  const roll = Math.random();
  let tier: GemTier = 1;
  const fiveChance = (isPinnacle ? 0.28 : isBoss ? 0.08 + Math.min(0.12, depth * 0.002) : 0.03) + luckBonus * 0.35;
  const twoChance = (isPinnacle ? 0.48 : isBoss ? 0.34 : 0.22) + luckBonus * 0.5;
  if (roll < fiveChance) tier = 5;
  else if (roll < fiveChance + twoChance) tier = 2;
  else tier = 1;

  const pool = GEMS_BY_TIER[tier];
  const def = pool[Math.floor(Math.random() * pool.length)];
  let stars: number = tier;
  if (tier === 5) {
    const sr = Math.random();
    if (sr < 0.025 + luckBonus * 0.04) stars = 5;
    else if (sr < 0.11 + luckBonus * 0.08) stars = 4;
    else if (sr < 0.34 + luckBonus * 0.12) stars = 3;
    else stars = 2;
  }
  return {
    uid: `lg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    gemId: def.id,
    rank: 1,
    stars,
    investedGp: 0
  };
}

export function createLegendaryGem(gemId: string, rank = 1, stars?: number): LegendaryGemInstance {
  const def = LEGENDARY_GEMS_BY_ID[gemId] || LEGENDARY_GEMS[0];
  const clampedRank = Math.max(1, Math.min(10, Math.floor(rank)));
  const finalStars = def.tier === 5 ? Math.max(2, Math.min(5, Math.floor(stars || 3))) : def.tier;
  return {
    uid: `lg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    gemId: def.id,
    rank: clampedRank,
    stars: finalStars,
    investedGp: 0
  };
}

export function formatGemStars(inst: LegendaryGemInstance): string {
  const def = LEGENDARY_GEMS_BY_ID[inst.gemId];
  if (!def) return '★';
  if (def.tier === 1) return '★';
  if (def.tier === 2) return '★★';
  const filled = Math.max(2, Math.min(5, inst.stars || 2));
  return '★'.repeat(filled) + '☆'.repeat(5 - filled);
}

export interface AggregatedGemStats {
  totalResonance: number;
  gearBonusPct: number;
  effects: Required<LegendaryGemEffectMap>;
  activeCount: number;
}

const ZERO_GEM_EFFECTS: Required<LegendaryGemEffectMap> = {
  dmgPct: 0,
  crit: 0,
  critDmg: 0,
  haste: 0,
  move: 0,
  lifePct: 0,
  armorPct: 0,
  evasionPct: 0,
  esPct: 0,
  allRes: 0,
  cdr: 0,
  elemPct: 0,
  dotPct: 0,
  bossDmgPct: 0,
  minionDmgPct: 0,
  minionLifePct: 0,
  parryDmgPct: 0,
  dmgReduce: 0,
  rarityPct: 0,
  goldPct: 0,
  procChainLightning: 0,
  procBleedBurst: 0,
  procFrostNova: 0,
  procVoidSiphon: 0,
  procPhoenixBarrier: 0,
  procBerserkRage: 0,
  procExecuteShock: 0,
  procMeteorCall: 0,
  procShadowClone: 0,
  procAegisPulse: 0,
  procVenomBile: 0,
  procArcaneSurge: 0,
  procBloodSoaked: 0,
  procBottledHope: 0,
  procStarfireShard: 0,
  procGloomCask: 0,
  procSpitefulBlood: 0,
  procMawDeep: 0,
  procRoilingConseq: 0,
  procWulfheort: 0,
  procGoldenFirmament: 0,
  procEchoingShade: 0,
  procHowlersCall: 0,
  procChipStoned: 0
};

export function computeEquippedGemStats(slotted: Partial<Record<GemSlotId, LegendaryGemInstance | null>> | undefined): AggregatedGemStats {
  const eff: Required<LegendaryGemEffectMap> = { ...ZERO_GEM_EFFECTS };
  if (!slotted) return { totalResonance: 0, gearBonusPct: 0, effects: eff, activeCount: 0 };
  let totalRes = 0;
  let count = 0;
  const seenIds = new Set<string>();
  for (const slot of GEM_SLOT_IDS) {
    const inst = slotted[slot];
    if (!inst || !inst.gemId) continue;
    const def = LEGENDARY_GEMS_BY_ID[inst.gemId];
    if (!def || seenIds.has(def.id)) continue;
    seenIds.add(def.id);
    count++;
    totalRes += gemResonance(inst);
    const fx = def.effectsAtRank(inst.rank || 1);
    (Object.keys(fx) as (keyof LegendaryGemEffectMap)[]).forEach((k) => {
      const v = fx[k];
      if (typeof v === 'number' && v > 0) eff[k] += v;
    });
  }
  return {
    totalResonance: totalRes,
    gearBonusPct: resonanceGearBonusPct(totalRes),
    effects: eff,
    activeCount: count
  };
}

export function legendaryGemSVG(gemId: string, size = 28): string {
  const def = LEGENDARY_GEMS_BY_ID[gemId] || LEGENDARY_GEMS[0];
  const c = def.color;
  const a = def.accent;
  const tierBorder = def.tier === 5 ? '#ffe066' : def.tier === 2 ? '#7fe0ff' : '#cfd6eb';
  let shape = '';
  if (def.shape === 'crown') {
    shape =
      `<polygon points="16,2 26,9 29,20 16,30 3,20 6,9" fill="${c}" stroke="#090b14" stroke-width="2"/>` +
      `<polygon points="16,5 23,11 24,19 16,26 8,19 9,11" fill="${a}" fill-opacity="0.35"/>` +
      `<polygon points="16,8 21,14 16,23 11,14" fill="${a}" fill-opacity="0.72"/>`;
  } else if (def.shape === 'eye') {
    shape =
      `<polygon points="16,4 28,16 16,28 4,16" fill="${c}" stroke="#090b14" stroke-width="2"/>` +
      `<ellipse cx="16" cy="16" rx="7" ry="4" fill="#090b14"/>` +
      `<circle cx="16" cy="16" r="2.6" fill="${a}"/>`;
  } else if (def.shape === 'hex') {
    shape =
      `<polygon points="16,3 27,9 27,23 16,29 5,23 5,9" fill="${c}" stroke="#090b14" stroke-width="2"/>` +
      `<polygon points="16,7 22,11 22,21 16,25 10,21 10,11" fill="${a}" fill-opacity="0.45"/>`;
  } else if (def.shape === 'teardrop') {
    shape =
      `<path d="M16 3 L26 17 A10 10 0 1 1 6 17 Z" fill="${c}" stroke="#090b14" stroke-width="2"/>` +
      `<circle cx="14" cy="17" r="3.5" fill="${a}" fill-opacity="0.7"/>`;
  } else if (def.shape === 'oct') {
    shape =
      `<polygon points="11,3 21,3 29,11 29,21 21,29 11,29 3,21 3,11" fill="${c}" stroke="#090b14" stroke-width="2"/>` +
      `<rect x="10" y="10" width="12" height="12" fill="${a}" fill-opacity="0.42"/>`;
  } else {
    shape =
      `<polygon points="16,2 28,16 16,30 4,16" fill="${c}" stroke="#090b14" stroke-width="2"/>` +
      `<polygon points="16,7 22,16 16,25 10,16" fill="${a}" fill-opacity="0.52"/>`;
  }
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">` +
    `<rect x="1" y="1" width="30" height="30" fill="#0e1322" stroke="${tierBorder}" stroke-width="1.5"/>` +
    shape +
    `<rect x="13" y="7" width="3" height="2" fill="#ffffff" fill-opacity="0.8"/>` +
    `</svg>`
  );
}
