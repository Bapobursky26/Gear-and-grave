/**
 * Gear & Grave — Legendary Gems & Resonance System (v2.1.0)
 *
 * 36 Original Gear & Grave Legendary Gems across 1-Star (12), 2-Star (12), and 5-Star (12, rolling 2/5★ to 5/5★).
 * - Feed unwanted gems for Gem Power (1★ = 1 GP, 2★ = 4 GP, 5★ = 32 GP + invested GP)
 * - Rank 1 → 10 requires Gem Power + Duplicate Copies at upper tiers
 * - Feeding a higher-star duplicate of a 5★ gem upgrades its star quality (e.g. 2/5★ → 4/5★)
 * - Total Resonance across 6 gear slots scales Base Gear Stats (Weapon Damage, Armor, Evasion, ES, Life)
 * - Bespoke faceted 24x24 pixel-art gem settings with tier-distinct metallic filigree, inner runes & glints.
 */
import { PixelCanvas, makeRamp } from './pixelSpriteEngine';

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
  physDmgPct?: number;
  skillDmgPct?: number;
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
  minionSpdPct?: number;
  minionCrit?: number;
  parryDmgPct?: number;
  dmgReduce?: number;
  dotTakenReducePct?: number;
  ailmentDurReducePct?: number;
  rarityPct?: number;
  goldPct?: number;
  procChainLightning?: number;
  procBleedBurst?: number;
  procFrostNova?: number;
  procVoidSiphon?: number;
  procPhoenixBarrier?: number;
  procBerserkRage?: number;
  procExecuteShock?: number;
  procMeteorCall?: number;
  procShadowClone?: number;
  procAegisPulse?: number;
  procVenomBile?: number;
  procArcaneSurge?: number;
  procBloodSoaked?: number;
  procBottledHope?: number;
  procStarfireShard?: number;
  procGloomCask?: number;
  procSpitefulBlood?: number;
  procMawDeep?: number;
  procRoilingConseq?: number;
  procWulfheort?: number;
  procGoldenFirmament?: number;
  procEchoingShade?: number;
  procHowlersCall?: number;
  procChipStoned?: number;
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

const RES_1STAR = [15, 30, 45, 60, 75, 90, 105, 120, 135, 150];
const RES_2STAR = [30, 60, 90, 120, 150, 180, 210, 240, 270, 300];
const RES_5STAR: Record<number, number[]> = {
  2: [30, 110, 190, 280, 370, 460, 550, 640, 730, 820],
  3: [60, 140, 230, 320, 410, 500, 590, 680, 770, 860],
  4: [90, 180, 270, 360, 450, 540, 630, 720, 810, 900],
  5: [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]
};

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

const rLerp = (r: number, r1: number, r10: number) => Math.round((r1 + ((Math.max(1, Math.min(10, r)) - 1) / 9) * (r10 - r1)) * 10) / 10;

// =========================================================================
// 36 ORIGINAL GEAR & GRAVE LEGENDARY GEMS (12 × 1★, 12 × 2★, 12 × 5★)
// =========================================================================

export const LEGENDARY_GEMS: LegendaryGemDef[] = [
  // -------------------- 12 × 1-STAR GEMS --------------------
  {
    id: 'gem_berserker_eye',
    name: 'Cinderblood Iris',
    tier: 1,
    color: '#ff5d6c',
    accent: '#ffe066',
    shape: 'eye',
    tagline: 'Brink Fury & Crit',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% Crit Damage and +${rLerp(r, 1.5, 5)}% Crit Chance; +${rLerp(r, 6, 14)}% bonus damage while on Low Life (<60% HP).`,
    effectsAtRank: (r) => ({ critDmg: rLerp(r, 10, 28), crit: rLerp(r, 1.5, 5), procBerserkRage: rLerp(r, 6, 14) })
  },
  {
    id: 'gem_chained_death',
    name: 'Shackle of Residue',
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
    name: 'Weeping Rust-Thorn',
    tier: 1,
    color: '#f97316',
    accent: '#fde047',
    shape: 'teardrop',
    tagline: 'Corrosive DoT',
    descAtRank: (r) => `+${rLerp(r, 8, 26)}% DoT Damage; critical hits inflict Rust-Thorn Bleed (${rLerp(r, 25, 75)}% weapon dmg).`,
    effectsAtRank: (r) => ({ dotPct: rLerp(r, 8, 26), procBleedBurst: rLerp(r, 25, 75) })
  },
  {
    id: 'gem_caarsen_invig',
    name: 'Quicksilver Valve',
    tier: 1,
    color: '#38bdf8',
    accent: '#e0f2fe',
    shape: 'diamond',
    tagline: 'Kinetic Tempo',
    descAtRank: (r) => `+${rLerp(r, 5, 16)}% Attack & Cast Speed and +${rLerp(r, 4, 12)}% Physical Damage.`,
    effectsAtRank: (r) => ({ haste: rLerp(r, 5, 16), physDmgPct: rLerp(r, 4, 12) })
  },
  {
    id: 'gem_freedom_devotion',
    name: 'Bell-Ringer’s Pledge',
    tier: 1,
    color: '#54d17a',
    accent: '#bbf7d0',
    shape: 'hex',
    tagline: 'Hollow Pact',
    descAtRank: (r) => `+${rLerp(r, 10, 32)}% Minion Damage and +${rLerp(r, 8, 24)}% Minion Attack Speed.`,
    effectsAtRank: (r) => ({ minionDmgPct: rLerp(r, 10, 32), minionSpdPct: rLerp(r, 8, 24) })
  },
  {
    id: 'gem_defiant_soul',
    name: 'Ironclad Vowstone',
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
    name: 'Gleaner’s Bane-Glass',
    tier: 1,
    color: '#facc15',
    accent: '#fef9c3',
    shape: 'hex',
    tagline: 'Warden Hunter',
    descAtRank: (r) => `+${rLerp(r, 9, 28)}% Damage vs Elites & Bosses and +${rLerp(r, 4, 12)}% Item Rarity.`,
    effectsAtRank: (r) => ({ bossDmgPct: rLerp(r, 9, 28), rarityPct: rLerp(r, 4, 12) })
  },
  {
    id: 'gem_trickshot_gem',
    name: 'Pendulum Quartz',
    tier: 1,
    color: '#2dd4bf',
    accent: '#ccfbf1',
    shape: 'diamond',
    tagline: 'Cadence & Flow',
    descAtRank: (r) => `+${rLerp(r, 5, 16)}% Cooldown Recovery and +${rLerp(r, 4, 12)}% Move Speed.`,
    effectsAtRank: (r) => ({ cdr: rLerp(r, 5, 16), move: rLerp(r, 4, 12) })
  },
  {
    id: 'gem_respite_stone',
    name: 'Hearth-Salt Cabochon',
    tier: 1,
    color: '#86efac',
    accent: '#dcfce7',
    shape: 'oct',
    tagline: 'Dry Harbor Bulwark',
    descAtRank: (r) => `+${rLerp(r, 5, 16)}% Max Life, +${rLerp(r, 3, 10)}% All Resistances & -${rLerp(r, 8, 22)}% Enemy DoT Damage Taken.`,
    effectsAtRank: (r) => ({ lifePct: rLerp(r, 5, 16), allRes: rLerp(r, 3, 10), dotTakenReducePct: rLerp(r, 8, 22) })
  },
  {
    id: 'gem_nightmare_wreath',
    name: 'Rime-Veil Tear',
    tier: 1,
    color: '#c084fc',
    accent: '#f5d0fe',
    shape: 'teardrop',
    tagline: 'Evasion & Frostbite',
    descAtRank: (r) => `+${rLerp(r, 10, 30)}% Evasion Rating; taking a hit or parrying unleashes a Rime Nova (${rLerp(r, 55, 155)}% weapon dmg).`,
    effectsAtRank: (r) => ({ evasionPct: rLerp(r, 10, 30), procFrostNova: rLerp(r, 55, 155) })
  },
  {
    id: 'gem_heartstone',
    name: 'Cistern Ward-Prism',
    tier: 1,
    color: '#7fe0ff',
    accent: '#ffffff',
    shape: 'oct',
    tagline: 'Aether Shell',
    descAtRank: (r) => `+${rLerp(r, 10, 32)}% Energy Shield and +${rLerp(r, 2, 7)}% Flat Damage Reduction.`,
    effectsAtRank: (r) => ({ esPct: rLerp(r, 10, 32), dmgReduce: rLerp(r, 2, 7) })
  },
  {
    id: 'gem_zod_gilded',
    name: 'Harbor Miser’s Coin-Gem',
    tier: 1,
    color: '#f2c14e',
    accent: '#fff7cc',
    shape: 'diamond',
    tagline: 'Salvage & Stride',
    descAtRank: (r) => `+${rLerp(r, 12, 36)}% Gold Find, +${rLerp(r, 10, 30)}% Item Rarity, and +${rLerp(r, 4, 10)}% Move Speed.`,
    effectsAtRank: (r) => ({ goldPct: rLerp(r, 12, 36), rarityPct: rLerp(r, 10, 30), move: rLerp(r, 4, 10) })
  },

  // -------------------- 12 × 2-STAR GEMS --------------------
  {
    id: 'gem_power_command',
    name: 'Tide & Hammer',
    tier: 2,
    color: '#fb923c',
    accent: '#fef08a',
    shape: 'hex',
    tagline: 'Alternating Surge',
    descAtRank: (r) => `+${rLerp(r, 12, 32)}% Active Skill Damage and +${rLerp(r, 6, 18)}% Cooldown Recovery; every 3rd skill surges for +${rLerp(r, 12, 32)}% bonus damage.`,
    effectsAtRank: (r) => ({ skillDmgPct: rLerp(r, 12, 32), cdr: rLerp(r, 6, 18), procArcaneSurge: rLerp(r, 12, 32) })
  },
  {
    id: 'gem_fervent_fang',
    name: 'Guillotine Fang',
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
    name: 'Fulmination Coil',
    tier: 2,
    color: '#38bdf8',
    accent: '#fef08a',
    shape: 'diamond',
    tagline: 'Arcing Discharge',
    descAtRank: (r) => `+${rLerp(r, 8, 22)}% Elemental Damage; attacks unleash Chain Lightning (${rLerp(r, 90, 240)}% weapon dmg, 6.5s CD).`,
    effectsAtRank: (r) => ({ elemPct: rLerp(r, 8, 22), procChainLightning: rLerp(r, 90, 240) })
  },
  {
    id: 'gem_bloody_reach',
    name: 'Scarlet Caliper',
    tier: 2,
    color: '#f43f5e',
    accent: '#fecdd3',
    shape: 'teardrop',
    tagline: 'Lethal Precision',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% Physical Damage, +${rLerp(r, 3, 9)}% Crit Chance, and +${rLerp(r, 10, 28)}% Crit Damage.`,
    effectsAtRank: (r) => ({ physDmgPct: rLerp(r, 10, 28), crit: rLerp(r, 3, 9), critDmg: rLerp(r, 10, 28) })
  },
  {
    id: 'gem_followers_burden',
    name: 'Ossuary Choir-Seal',
    tier: 2,
    color: '#8b5cf6',
    accent: '#ddd6fe',
    shape: 'hex',
    tagline: 'Shepherd’s Banner',
    descAtRank: (r) => `+${rLerp(r, 18, 52)}% Minion Damage, +${rLerp(r, 10, 28)}% Minion Crit Chance, and +${rLerp(r, 6, 18)}% Active Skill Damage.`,
    effectsAtRank: (r) => ({ minionDmgPct: rLerp(r, 18, 52), minionCrit: rLerp(r, 10, 28), skillDmgPct: rLerp(r, 6, 18) })
  },
  {
    id: 'gem_battleguard',
    name: 'Sluice-Gate Bulwark',
    tier: 2,
    color: '#60a5fa',
    accent: '#bfdbfe',
    shape: 'oct',
    tagline: 'Riveted Bastion',
    descAtRank: (r) => `+${rLerp(r, 14, 38)}% Armor, +${rLerp(r, 6, 18)}% Max Life, and +${rLerp(r, 4, 11)}% Damage Reduction.`,
    effectsAtRank: (r) => ({ armorPct: rLerp(r, 14, 38), lifePct: rLerp(r, 6, 18), dmgReduce: rLerp(r, 4, 11) })
  },
  {
    id: 'gem_mothers_lament',
    name: 'Widow’s Salt-Mirror',
    tier: 2,
    color: '#ec4899',
    accent: '#fbcfe8',
    shape: 'eye',
    tagline: 'Refracted Crit',
    descAtRank: (r) => `+${rLerp(r, 5, 14)}% Crit Chance and +${rLerp(r, 12, 34)}% Crit Damage; crits cleave with a Shadow Echo (${rLerp(r, 70, 190)}% weapon dmg).`,
    effectsAtRank: (r) => ({ crit: rLerp(r, 5, 14), critDmg: rLerp(r, 12, 34), procShadowClone: rLerp(r, 70, 190) })
  },
  {
    id: 'gem_pain_clasp',
    name: 'Mire-Siphon Clasp',
    tier: 2,
    color: '#22c55e',
    accent: '#bbf7d0',
    shape: 'hex',
    tagline: 'Ailment Amplifier',
    descAtRank: (r) => `+${rLerp(r, 14, 40)}% DoT Damage and +${rLerp(r, 6, 16)}% Move Speed; hits spread Mire-Bile (${rLerp(r, 45, 130)}% weapon dmg).`,
    effectsAtRank: (r) => ({ dotPct: rLerp(r, 14, 40), move: rLerp(r, 6, 16), procVenomBile: rLerp(r, 45, 130) })
  },
  {
    id: 'gem_viper_bite',
    name: 'Silt-Viper Gland',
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
    name: 'Glacial Conduit',
    tier: 2,
    color: '#67e8f9',
    accent: '#ffffff',
    shape: 'oct',
    tagline: 'Rime Ward',
    descAtRank: (r) => `+${rLerp(r, 14, 38)}% Energy Shield and +${rLerp(r, 6, 16)}% All Resist; triggers Frost Nova (${rLerp(r, 95, 240)}% weapon dmg) when hit/parrying.`,
    effectsAtRank: (r) => ({ esPct: rLerp(r, 14, 38), allRes: rLerp(r, 6, 16), procFrostNova: rLerp(r, 95, 240) })
  },
  {
    id: 'gem_abiding_curse',
    name: 'Sunken Hex-Reliquary',
    tier: 2,
    color: '#a855f7',
    accent: '#f0abfc',
    shape: 'eye',
    tagline: 'Void Siphon',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% Elemental & Chaos Damage; attacks unleash a Void Siphon wave (${rLerp(r, 85, 220)}% weapon dmg, 6.5s CD).`,
    effectsAtRank: (r) => ({ elemPct: rLerp(r, 10, 28), procVoidSiphon: rLerp(r, 85, 220) })
  },
  {
    id: 'gem_kir_sling',
    name: 'Duelist’s Flash-Lens',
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
    name: 'Heart of the Crimson Sluice',
    tier: 5,
    color: '#10b981',
    accent: '#fef08a',
    shape: 'crown',
    tagline: 'Sovereign Might & Stride',
    descAtRank: (r) => `+${rLerp(r, 12, 32)}% Physical & Elemental Damage, +${rLerp(r, 8, 18)}% Move Speed, and +${rLerp(r, 4, 12)}% Damage Reduction scaling with Life.`,
    effectsAtRank: (r) => ({ physDmgPct: rLerp(r, 12, 32), elemPct: rLerp(r, 12, 32), move: rLerp(r, 8, 18), dmgReduce: rLerp(r, 4, 12), procBloodSoaked: rLerp(r, 8, 22) })
  },
  {
    id: 'gem_seeping_bile',
    name: 'Chalice of the Black Runoff',
    tier: 5,
    color: '#4ade80',
    accent: '#a3e635',
    shape: 'crown',
    tagline: 'Contagious Runoff',
    descAtRank: (r) => `+${rLerp(r, 18, 48)}% DoT Damage and +${rLerp(r, 8, 24)}% Elemental/Chaos Damage; hits infect foes with Black Runoff (${rLerp(r, 110, 290)}% weapon dmg).`,
    effectsAtRank: (r) => ({ dotPct: rLerp(r, 18, 48), elemPct: rLerp(r, 8, 24), procVenomBile: rLerp(r, 110, 290) })
  },
  {
    id: 'gem_bottled_hope',
    name: 'Lantern of the Seventh Rain',
    tier: 5,
    color: '#fbbf24',
    accent: '#ffffff',
    shape: 'crown',
    tagline: 'Radiant Acceleration',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% Cooldown Recovery and +${rLerp(r, 8, 24)}% Haste; casting a skill grants +${rLerp(r, 12, 30)}% Active Skill Damage & Speed for 6s.`,
    effectsAtRank: (r) => ({ cdr: rLerp(r, 10, 28), haste: rLerp(r, 8, 24), procBottledHope: rLerp(r, 12, 30) })
  },
  {
    id: 'gem_starfire_shard',
    name: 'Fallen Astrolabe Core',
    tier: 5,
    color: '#f97316',
    accent: '#fef08a',
    shape: 'crown',
    tagline: 'Celestial Impact',
    descAtRank: (r) => `+${rLerp(r, 12, 32)}% Active Skill Damage and +${rLerp(r, 10, 28)}% Elemental Damage; calls down a blazing Astrolabe Meteor (${rLerp(r, 160, 420)}% weapon dmg, 10s CD).`,
    effectsAtRank: (r) => ({ skillDmgPct: rLerp(r, 12, 32), elemPct: rLerp(r, 10, 28), procStarfireShard: rLerp(r, 160, 420) })
  },
  {
    id: 'gem_phoenix_ashes',
    name: 'Ember of the Last Awning',
    tier: 5,
    color: '#fb7185',
    accent: '#fde047',
    shape: 'crown',
    tagline: 'Undying Ward',
    descAtRank: (r) => `+${rLerp(r, 12, 34)}% Max Life, +${rLerp(r, 8, 20)}% All Resist, -${rLerp(r, 10, 26)}% Enemy DoT Damage Taken & -${rLerp(r, 12, 28)}% Enemy DoT/Ailment Duration; dropping low triggers a ${rLerp(r, 20, 48)}% Max Life Ember Shield & Flame Nova (30s CD).`,
    effectsAtRank: (r) => ({ lifePct: rLerp(r, 12, 34), allRes: rLerp(r, 8, 20), dotTakenReducePct: rLerp(r, 10, 26), ailmentDurReducePct: rLerp(r, 12, 28), procPhoenixBarrier: rLerp(r, 20, 48) })
  },
  {
    id: 'gem_gloom_cask',
    name: 'Cask of Whispered Ink',
    tier: 5,
    color: '#a855f7',
    accent: '#e9d5ff',
    shape: 'crown',
    tagline: 'Dusk Blades',
    descAtRank: (r) => `+${rLerp(r, 10, 28)}% Attack Speed and +${rLerp(r, 12, 34)}% Crit Damage; unleashes piercing Ink Blades (${rLerp(r, 120, 320)}% weapon dmg).`,
    effectsAtRank: (r) => ({ haste: rLerp(r, 10, 28), critDmg: rLerp(r, 12, 34), procGloomCask: rLerp(r, 120, 320) })
  },
  {
    id: 'gem_spiteful_blood',
    name: 'Vial of Grave-Spite',
    tier: 5,
    color: '#dc2626',
    accent: '#fca5a5',
    shape: 'crown',
    tagline: 'Vengeance Ward',
    descAtRank: (r) => `+${rLerp(r, 12, 32)}% Max Life and +${rLerp(r, 16, 42)}% Armor; on Low Life gains +${rLerp(r, 16, 40)}% Damage & Crit Immunity for 5s.`,
    effectsAtRank: (r) => ({ lifePct: rLerp(r, 12, 32), armorPct: rLerp(r, 16, 42), procSpitefulBlood: rLerp(r, 16, 40) })
  },
  {
    id: 'gem_maw_deep',
    name: 'Gullet of the Drowned Vault',
    tier: 5,
    color: '#06b6d4',
    accent: '#a5f3fc',
    shape: 'crown',
    tagline: 'Abyssal Crush',
    descAtRank: (r) => `+${rLerp(r, 14, 38)}% Boss Damage and +${rLerp(r, 10, 26)}% Physical Damage; summons Vault Jaws that Sunder & crush foes (${rLerp(r, 150, 390)}% weapon dmg, 11s CD).`,
    effectsAtRank: (r) => ({ bossDmgPct: rLerp(r, 14, 38), physDmgPct: rLerp(r, 10, 26), procMawDeep: rLerp(r, 150, 390) })
  },
  {
    id: 'gem_roiling_consequence',
    name: 'Furnace-Heart Catalyst',
    tier: 5,
    color: '#ff6b4a',
    accent: '#ffe066',
    shape: 'crown',
    tagline: 'Incandescent Crit',
    descAtRank: (r) => `+${rLerp(r, 6, 16)}% Crit Chance and +${rLerp(r, 16, 44)}% Crit Damage; crits ignite a Furnace Nova (${rLerp(r, 12, 30)}% bonus burst).`,
    effectsAtRank: (r) => ({ crit: rLerp(r, 6, 16), critDmg: rLerp(r, 16, 44), procRoilingConseq: rLerp(r, 12, 30) })
  },
  {
    id: 'gem_wulfheort',
    name: 'Howling Tether-Stone',
    tier: 5,
    color: '#38bdf8',
    accent: '#f0f9ff',
    shape: 'crown',
    tagline: 'Pack Frostbite',
    descAtRank: (r) => `+${rLerp(r, 20, 56)}% Minion Damage, +${rLerp(r, 16, 44)}% Energy Shield; marks enemies with Frostbite Howls (${rLerp(r, 130, 340)}% weapon dmg).`,
    effectsAtRank: (r) => ({ minionDmgPct: rLerp(r, 20, 56), esPct: rLerp(r, 16, 44), procWulfheort: rLerp(r, 130, 340) })
  },
  {
    id: 'gem_golden_firmament',
    name: 'Sovereign Gale-Crown',
    tier: 5,
    color: '#eab308',
    accent: '#fef9c3',
    shape: 'crown',
    tagline: 'Gale of Evasion',
    descAtRank: (r) => `+${rLerp(r, 18, 48)}% Evasion Rating and +${rLerp(r, 10, 26)}% Physical Damage; attacks launch slicing Wind-Blades (${rLerp(r, 140, 360)}% weapon dmg, 7s CD).`,
    effectsAtRank: (r) => ({ evasionPct: rLerp(r, 18, 48), physDmgPct: rLerp(r, 10, 26), procGoldenFirmament: rLerp(r, 140, 360) })
  },
  {
    id: 'gem_echoing_shade',
    name: 'Prism of the Twin Refractions',
    tier: 5,
    color: '#c084fc',
    accent: '#ffffff',
    shape: 'crown',
    tagline: 'Refracted Mirror',
    descAtRank: (r) => `+${rLerp(r, 14, 38)}% Minion Damage, +${rLerp(r, 12, 32)}% Active Skill Damage, and +${rLerp(r, 20, 60)}% Parry Riposte Damage; hits unleash a Refracted Mirror bolt (${rLerp(r, 140, 360)}% weapon dmg).`,
    effectsAtRank: (r) => ({ minionDmgPct: rLerp(r, 14, 38), skillDmgPct: rLerp(r, 12, 32), parryDmgPct: rLerp(r, 20, 60), procEchoingShade: rLerp(r, 140, 360) })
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
  physDmgPct: 0,
  skillDmgPct: 0,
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
  minionSpdPct: 0,
  minionCrit: 0,
  parryDmgPct: 0,
  dmgReduce: 0,
  dotTakenReducePct: 0,
  ailmentDurReducePct: 0,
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

const _gemSvgCache: Record<string, string> = {};

function renderPixelGemInner(def: LegendaryGemDef): string {
  const pc = new PixelCanvas(24, 24);
  const gm = makeRamp(def.color);
  const ac = makeRamp(def.accent);
  const metalCol = def.tier === 5 ? '#f2c14e' : def.tier === 2 ? '#7fe0ff' : '#94a3b8';
  const mt = makeRamp(metalCol);

  // Dark reliquary socket backing
  pc.rect(2, 2, 20, 20, '#0c1020');
  // Ornate tier-specific metallic corner prongs / crown setting
  if (def.tier === 5) {
    // Sovereign gold filigree halo & corner spires
    pc.shadedPoly([[12, 1], [15, 4], [9, 4]], mt);
    pc.shadedPoly([[12, 23], [15, 20], [9, 20]], mt);
    pc.shadedPoly([[1, 12], [4, 9], [4, 15]], mt);
    pc.shadedPoly([[23, 12], [20, 9], [20, 15]], mt);
    pc.rect(2, 2, 3, 3, mt.glint);
    pc.rect(19, 2, 3, 3, mt.glint);
    pc.rect(2, 19, 3, 3, mt.mid);
    pc.rect(19, 19, 3, 3, mt.mid);
  } else if (def.tier === 2) {
    // Twin-star silver-cyan bezel claws
    pc.rect(3, 3, 3, 2, mt.light);
    pc.rect(18, 3, 3, 2, mt.light);
    pc.rect(3, 19, 3, 2, mt.mid);
    pc.rect(18, 19, 3, 2, mt.mid);
    pc.vline(2, 9, 6, mt.mid);
    pc.vline(21, 9, 6, mt.mid);
  } else {
    // Riveted iron bezel prongs
    pc.rect(4, 4, 2, 2, mt.light);
    pc.rect(18, 4, 2, 2, mt.light);
    pc.rect(4, 18, 2, 2, mt.dark);
    pc.rect(18, 18, 2, 2, mt.dark);
  }

  // Faceted pixel-art crystal silhouette by shape
  if (def.shape === 'crown') {
    pc.shadedPoly([[12, 3], [19, 7], [20, 15], [12, 21], [4, 15], [5, 7]], gm);
    // Upper pavilion & bright faceted table
    pc.shadedPoly([[12, 5], [17, 9], [16, 15], [12, 18], [8, 15], [7, 9]], ac);
    pc.shadedPoly([[12, 7], [15, 11], [12, 16], [9, 11]], gm);
    // Inner gold filigree vein
    pc.vline(12, 8, 7, ac.glint);
    pc.hline(9, 11, 6, ac.light);
  } else if (def.shape === 'eye') {
    pc.shadedPoly([[12, 3], [21, 12], [12, 21], [3, 12]], gm);
    pc.shadedPoly([[12, 6], [18, 12], [12, 18], [6, 12]], ac);
    // Slit iris rune
    pc.shadedEllipse(12, 12, 4.5, 2.8, makeRamp('#141726'));
    pc.vline(12, 10, 5, ac.glint);
    pc.px(12, 12, '#ffffff');
  } else if (def.shape === 'hex') {
    pc.shadedPoly([[12, 3], [19, 7], [19, 17], [12, 21], [5, 17], [5, 7]], gm);
    pc.shadedPoly([[12, 6], [16, 9], [16, 15], [12, 18], [8, 15], [8, 9]], ac);
    pc.line(8, 9, 16, 15, gm.dark, 1);
    pc.line(16, 9, 8, 15, gm.dark, 1);
    pc.shadedEllipse(12, 12, 2, 2, gm);
  } else if (def.shape === 'teardrop') {
    pc.shadedPoly([[12, 3], [18, 11], [19, 16], [16, 20], [8, 20], [5, 16], [6, 11]], gm);
    pc.shadedPoly([[12, 7], [15, 13], [14, 17], [10, 17], [9, 13]], ac);
    pc.vline(11, 9, 7, '#ffffff');
  } else if (def.shape === 'oct') {
    pc.shadedPoly([[8, 3], [16, 3], [21, 8], [21, 16], [16, 21], [8, 21], [3, 16], [3, 8]], gm);
    pc.shadedRect(7, 7, 10, 10, ac);
    pc.shadedRect(9, 9, 6, 6, gm);
    pc.px(11, 11, '#ffffff');
    pc.px(12, 12, ac.glint);
  } else {
    // Classic multi-faceted diamond cut
    pc.shadedPoly([[12, 2], [20, 12], [12, 22], [4, 12]], gm);
    pc.shadedPoly([[12, 5], [17, 12], [12, 19], [7, 12]], ac);
    pc.line(12, 2, 12, 22, gm.light, 1);
    pc.line(4, 12, 20, 12, gm.dark, 1);
    pc.shadedPoly([[12, 8], [15, 12], [12, 16], [9, 12]], gm);
  }

  // Unique per-gem deterministic rune micro-glints & crisp specular highlight
  let hash = 0;
  for (let i = 0; i < def.id.length; i++) hash = (hash * 31 + def.id.charCodeAt(i)) & 0xffff;
  const rx = 8 + (hash % 3);
  const ry = 6 + ((hash >> 3) % 3);
  pc.sparkle(rx, ry, '#ffffff', ac.glint);
  if (def.tier === 5) {
    pc.px(15, 15, '#ffffff');
    pc.px(12, 3, '#ffffff');
  }

  pc.applyPixelBevel(0.18);
  pc.autoOutline('#090b14');
  return pc.toSVGInner();
}

export function legendaryGemSVG(gemId: string, size = 28): string {
  const def = LEGENDARY_GEMS_BY_ID[gemId] || LEGENDARY_GEMS[0];
  if (!_gemSvgCache[def.id]) {
    _gemSvgCache[def.id] = renderPixelGemInner(def);
  }
  const tierBorder = def.tier === 5 ? '#ffe066' : def.tier === 2 ? '#7fe0ff' : '#94a3b8';
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" shape-rendering="crispEdges" style="display:block;pointer-events:none;image-rendering:pixelated" aria-hidden="true">` +
    `<rect x="0.5" y="0.5" width="23" height="23" fill="#0b0f1d" stroke="${tierBorder}" stroke-width="1"/>` +
    _gemSvgCache[def.id] +
    `</svg>`
  );
}
