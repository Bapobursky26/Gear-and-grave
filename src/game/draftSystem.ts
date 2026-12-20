export type SynergyTag =
  | 'crit'
  | 'elemental'
  | 'momentum'
  | 'dodge'
  | 'kill'
  | 'flask'
  | 'defense'
  | 'mana'
  | 'cursed';

export interface DraftBoonDef {
  id: string;
  name: string;
  corrupted?: boolean;
  minLvl?: number;
  maxRank: number;
  tags: SynergyTag[];
  color: string;
  summary: (rank: number) => string;
  penalty?: string;
  statPerRank?: Record<string, number>;
}

export interface EnemyModifierDef {
  id: string;
  name: string;
  corrupted?: boolean;
  color: string;
  desc: string;
  hpMult?: number;
  dmgMult?: number;
  spdMult?: number;
  elem?: 'fire' | 'cold' | 'light' | 'void' | 'chaos';
}

export const DRAFT_BOONS: DraftBoonDef[] = [
  {
    id: 'boon_arc_crit',
    name: 'Storm Conduit',
    minLvl: 6,
    maxRank: 5,
    tags: ['crit', 'elemental'],
    color: '#7fe0ff',
    summary: (r) =>
      `On Crit: unleash Chain Lightning hitting up to ${1 + Math.ceil(r / 2)} foes for ${22 * r}% weapon damage. +${5 * r}% Crit Chance.`,
    statPerRank: { crit: 5, resLight: 4 }
  },
  {
    id: 'boon_pyre_kill',
    name: 'Combustion Cascade',
    minLvl: 5,
    maxRank: 5,
    tags: ['kill', 'elemental'],
    color: '#ff7a3d',
    summary: (r) =>
      `On Kill: foe explodes in Fire for ${10 * r}% of its Max HP & ignites nearby foes. +${6 * r}% Fire & Elem Dmg.`,
    statPerRank: { elem: 6, burnPct: 10, resFire: 4 }
  },
  {
    id: 'boon_momentum',
    name: 'Kinetic Snowball',
    minLvl: 1,
    maxRank: 5,
    tags: ['momentum', 'dodge'],
    color: '#54d17a',
    summary: (r) =>
      `Sprinting, dodging, & vault-leaping builds Momentum (max ${5 + r}). While moving, gain +${12 + 5 * r}% Skill Damage & +${8 + 2 * r}% Move Speed.`,
    statPerRank: { move: 5, dodgeCd: 5 }
  },
  {
    id: 'boon_frost_step',
    name: 'Glacial Slipstream',
    minLvl: 4,
    maxRank: 5,
    tags: ['dodge', 'elemental'],
    color: '#bdefff',
    summary: (r) =>
      `On Dodge (7s CD): trigger a Frost Nova (${45 * r}% dmg, Chills) & refresh +${9 * r}% Attack Speed for 3s (1 stack max).`,
    statPerRank: { dodgeCd: 5, resCold: 5 }
  },
  {
    id: 'boon_prismatic',
    name: 'Prismatic Ward',
    minLvl: 8,
    maxRank: 5,
    tags: ['elemental', 'defense'],
    color: '#ffe066',
    summary: (r) =>
      `+${5 * r}% All Elemental Res & +${8 * r}% Elemental Dmg. Every 4th attack triggers a Tri-Elemental Nova (${34 * r}% dmg).`,
    statPerRank: { resFire: 5, resCold: 5, resLight: 5, resVoid: 5, elem: 8 }
  },
  {
    id: 'boon_sanguine_crit',
    name: 'Sanguine Precision',
    minLvl: 12,
    maxRank: 5,
    tags: ['crit', 'defense'],
    color: '#ff5d7a',
    summary: (r) =>
      `On Crit: heal ${1.0 * r}% Max HP & refresh Frenzy (1 stack max). +${10 * r}% Crit Damage & +${0.8 * r}% Life Leech.`,
    statPerRank: { critDmg: 10, leech: 0.8 }
  },
  {
    id: 'boon_alch_surge',
    name: 'Alchemical Overclock',
    minLvl: 6,
    maxRank: 5,
    tags: ['flask', 'elemental'],
    color: '#d9a8ff',
    summary: (r) =>
      `Drinking a Flask reduces Skill Cooldowns by ${12 * r}% and launches ${1 + Math.ceil(r / 2)} Homing Arcane Bolts (${45 * r}% dmg).`,
    statPerRank: { flaskFillPct: 10, cdr: 4 }
  },
  {
    id: 'boon_wallrunner',
    name: 'Skybreaker Vault',
    minLvl: 4,
    maxRank: 5,
    tags: ['momentum', 'dodge', 'crit'],
    color: '#a8f288',
    summary: (r) =>
      `Jumping or Dodging triggers a Vault Surge: +${18 * r}% Skill & Aerial Damage, +${14 * r}% Crit Chance for 4.5s & blasts nearby foes on takeoff!`,
    statPerRank: { dodgeCd: 8, move: 5, crit: 6 }
  },
  {
    id: 'boon_venom_bloom',
    name: 'Plague Catalyst',
    minLvl: 5,
    maxRank: 5,
    tags: ['kill', 'elemental'],
    color: '#8ee05a',
    summary: (r) =>
      `Hits gain +${10 * r}% Poison chance. Poisoned foes burst into a toxic cloud on death dealing ${30 * r}%/s.`,
    statPerRank: { poisonChance: 10, poisonPct: 12, resVoid: 4 }
  },
  {
    id: 'boon_bastion_pulse',
    name: 'Aegis Retribution',
    minLvl: 4,
    maxRank: 5,
    tags: ['defense'],
    color: '#7fa8ff',
    summary: (r) =>
      `+${10 * r} Armor, +${4 * r}% All Res, & +${5 * r}% Max Life. Taking a hit releases a Lightning Shockwave (${55 * r}% dmg).`,
    statPerRank: { armor: 10, maxLifePct: 5, resFire: 4, resCold: 4, resLight: 4, resVoid: 4 }
  },
  {
    id: 'boon_multistrike',
    name: 'Echoing Volley',
    minLvl: 22,
    maxRank: 4,
    tags: ['crit', 'momentum'],
    color: '#f2c14e',
    summary: (r) =>
      `+${5 * r}% Double-Hit chance & +${6 * r}% Attack Speed. Ranged/Magic attacks gain +${Math.ceil(r / 2)} extra projectile(s).`,
    statPerRank: { doubleHitChance: 5, haste: 6, projPct: 6 }
  },
  {
    id: 'boon_spellblade',
    name: 'Runeblade Resonance',
    minLvl: 10,
    maxRank: 5,
    tags: ['elemental', 'flask'],
    color: '#c98aff',
    summary: (r) =>
      `Casting a Skill empowers your next 2 hits with +${18 * r}% Echo Blast damage (does not stack). +${8 * r}% Skill Dmg.`,
    statPerRank: { skillDmgPct: 8, cdr: 5, aoePct: 7 }
  },
  {
    id: 'boon_elemental_conv',
    name: 'Elemental Convergence',
    minLvl: 16,
    maxRank: 5,
    tags: ['elemental'],
    color: '#ff9a47',
    summary: (r) =>
      `Foes affected by Burn/Chill/Poison take +${8 * r}% More Damage per status. +${8 * r}% Rune Proc Chance.`,
    statPerRank: { proc: 8, elem: 8 }
  },
  {
    id: 'boon_kill_tempo',
    name: 'Reaper Momentum',
    minLvl: 10,
    maxRank: 5,
    tags: ['kill', 'momentum'],
    color: '#ff6b6b',
    summary: (r) =>
      `On Kill: refresh +${8 * r}% Attack Speed & +${5 * r}% Move Speed for 4s (1 stack max). +${6 * r}% Phys & Elem Dmg.`,
    statPerRank: { physDmgPct: 6, elem: 6, onKill: 4 }
  },
  {
    id: 'boon_tempest_dodge',
    name: 'Thunderstep',
    minLvl: 18,
    maxRank: 4,
    tags: ['dodge', 'crit'],
    color: '#7fe0ff',
    summary: (r) =>
      `Dodging (8s CD) calls down ${1 + Math.floor(r / 2)} Lightning Strike(s) (${50 * r}% dmg) & refreshes +${25 * r}% Crit Chance for 2.5s (1 stack max).`,
    statPerRank: { evasionPct: 8, resLight: 5 }
  },
  // CORRUPTED / CURSED RISK-REWARD DECREES (strictly level-walled!)
  {
    id: 'curse_glass_pact',
    name: 'Cursed Pact of Glass',
    corrupted: true,
    minLvl: 28,
    maxRank: 2,
    tags: ['cursed', 'crit'],
    color: '#ff4d79',
    summary: (r) =>
      `+${38 * r}% Physical & Elemental Damage, +${14 * r}% Attack Speed, & +${22 * r}% Crit Damage.`,
    penalty: 'CURSE: -28% Max Life & -14% All Elemental Resistances per rank.',
    statPerRank: { physDmgPct: 38, elem: 38, haste: 14, critDmg: 22, maxLifePct: -28, resFire: -14, resCold: -14, resLight: -14, resVoid: -14 }
  },
  {
    id: 'curse_blood_tithe',
    name: 'Blood Tithe Decree',
    corrupted: true,
    minLvl: 24,
    maxRank: 2,
    tags: ['cursed', 'flask'],
    color: '#d6336c',
    summary: (r) =>
      `+${26 * r}% Skill Cooldown Recovery, +${36 * r}% Skill Damage, & +${2.5 * r}% Life Leech.`,
    penalty: 'CURSE: Using an Active Skill drains 10% Current HP; Flask healing -35% per rank.',
    statPerRank: { cdr: 26, skillDmgPct: 36, leech: 2.5, flaskPct: -35 }
  },
  {
    id: 'curse_kinetic_hex',
    name: 'Hex of Perpetual Motion',
    corrupted: true,
    minLvl: 22,
    maxRank: 2,
    tags: ['cursed', 'momentum'],
    color: '#b96bff',
    summary: (r) =>
      `+${20 * r}% Move Speed & +${38 * r}% More Damage while moving or airborne.`,
    penalty: 'CURSE: Take +45% more damage while standing still.',
    statPerRank: { move: 20, airPct: 24 }
  },
  {
    id: 'curse_entropy_crown',
    name: 'Crown of Entropy',
    corrupted: true,
    minLvl: 32,
    maxRank: 2,
    tags: ['cursed', 'elemental'],
    color: '#ff6b4a',
    summary: (r) =>
      `Every hit unleashes a random Elemental Burst (${40 * r}% dmg), +${r} Extra Projectile(s), & +${28 * r}% Elem Damage.`,
    penalty: 'CURSE: -20% All Elemental Resistances per rank.',
    statPerRank: { elem: 28, resFire: -20, resCold: -20, resLight: -20, resVoid: -20 }
  },
  {
    id: 'curse_dread_vault',
    name: 'Abyssal Acrobats',
    corrupted: true,
    minLvl: 22,
    maxRank: 2,
    tags: ['cursed', 'dodge', 'momentum', 'mana'],
    color: '#9c6bff',
    summary: (r) =>
      `Jumping & Dodging (5s CD) detonate Void Blasts (${135 * r}% dmg), restore +${18 * r} Mana & grant +${32 * r}% Skill Damage for 3.5s!`,
    penalty: 'CURSE: Attacks while standing still deal -18% damage & -18% Armor per rank.',
    statPerRank: { dodgeCd: 18, move: 10, armorPct: -18 }
  },
  {
    id: 'curse_blood_berserk',
    name: 'Shackles of Slaughter',
    corrupted: true,
    minLvl: 34,
    maxRank: 2,
    tags: ['cursed', 'kill'],
    color: '#e03131',
    summary: (r) =>
      `+${45 * r}% Physical & Elemental Damage & +${18 * r}% Attack Speed while below 55% Life. +${22 * r}% Crit Chance.`,
    penalty: 'CURSE: Passive life regen disabled & Flask fill gained -30%.',
    statPerRank: { crit: 22, flaskFillPct: -30 }
  },
  // === SUMMONER, ES, EVASION, ESSENCE, SOUL DRAFTS ===
  {
    id: 'boon_aegis_shroud',
    name: 'Astral Barrier',
    minLvl: 4,
    maxRank: 5,
    tags: ['defense', 'elemental'],
    color: '#60a5fa',
    summary: (r) => `+${35 * r} Flat Energy Shield, +${10 * r}% Max Energy Shield & +${14 * r}% ES Recharge Rate.`,
    statPerRank: { maxES: 35, esPct: 10, esRechargePct: 14 }
  },
  {
    id: 'boon_phantom_reflex',
    name: 'Gale Reflexes',
    minLvl: 1,
    maxRank: 5,
    tags: ['dodge', 'defense'],
    color: '#54d17a',
    summary: (r) => `+${85 * r} Flat Evasion Rating, +${12 * r}% Increased Evasion & +${4 * r}% Move Speed.`,
    statPerRank: { evasion: 85, evasionPct: 12, move: 4 }
  },
  {
    id: 'boon_minion_legion',
    name: 'Shepherd’s Command',
    minLvl: 4,
    maxRank: 5,
    tags: ['elemental', 'kill'],
    color: '#c98aff',
    summary: (r) => `+${16 * r}% Minion Damage, +${9 * r}% Minion Speed & +${12 * r} Max Essence.`,
    statPerRank: { minionDmgPct: 16, minionSpdPct: 9, essenceFlat: 12 }
  },
  {
    id: 'boon_aura_resonance',
    name: 'Cistern Resonance',
    minLvl: 8,
    maxRank: 5,
    tags: ['defense', 'elemental'],
    color: '#ffe066',
    summary: (r) => `+${14 * r}% Aura Effect, +${10 * r} Max Essence & +${5 * r}% All Elemental Res.`,
    statPerRank: { auraEffPct: 14, essenceFlat: 10, resAll: 5 }
  },
  {
    id: 'boon_soul_harmony',
    name: 'Spectral Conduit',
    minLvl: 14,
    maxRank: 5,
    tags: ['dodge', 'momentum'],
    color: '#7fe0ff',
    summary: (r) => `+${12 * r}% Spectral Form Duration, +${7 * r}% Skill CDR & +${9 * r}% Active Skill Damage.`,
    statPerRank: { soulDurPct: 12, cdr: 7, skillDmgPct: 9 }
  },
  {
    id: 'boon_chaos_ward',
    name: 'Hush Tempered',
    minLvl: 12,
    maxRank: 5,
    tags: ['defense'],
    color: '#e056fd',
    summary: (r) => `+${5 * r}% Chaos Resistance, +${3 * r}% Damage Reduction & +${8 * r}% Max Life.`,
    statPerRank: { resChaos: 5, dmgReduce: 3, maxLifePct: 8 }
  },
  {
    id: 'boon_crit_cascade',
    name: 'Prism Execution',
    minLvl: 20,
    maxRank: 4,
    tags: ['crit', 'kill'],
    color: '#f2c14e',
    summary: (r) => `+${0.2 * r}% Base Weapon Crit, +${16 * r}% Crit Damage & +${6 * r}% Attack Speed.`,
    statPerRank: { flatBaseCrit: 0.2, critDmg: 16, haste: 6 }
  },
  {
    id: 'boon_iron_thorns',
    name: 'Spiked Bulwark',
    minLvl: 1,
    maxRank: 5,
    tags: ['defense'],
    color: '#9aa8cc',
    summary: (r) => `+${22 * r} Armor, +${12 * r}% Armor & +${55 * r}% Thorns Reflection Damage.`,
    statPerRank: { armor: 22, armorPct: 12, thornsPct: 55 }
  },
  {
    id: 'curse_hollow_horde',
    name: 'Cursed Pact of the Swarm',
    corrupted: true,
    minLvl: 30,
    maxRank: 2,
    tags: ['cursed', 'elemental'],
    color: '#c98aff',
    summary: (r) => `+${r} Max Minion(s), +${40 * r}% Minion Damage & +${30 * r} Max Essence.`,
    penalty: 'CURSE: -22% Max Life & -20% Direct Player Armor per rank.',
    statPerRank: { maxMinions: 1, minionDmgPct: 40, essenceFlat: 30, maxLifePct: -22, armorPct: -20 }
  },
  {
    id: 'curse_aether_skin',
    name: 'Cursed Aether Skin',
    corrupted: true,
    minLvl: 28,
    maxRank: 2,
    tags: ['cursed', 'defense'],
    color: '#38bdf8',
    summary: (r) => `+${130 * r} Flat Energy Shield, +${30 * r}% Max ES & +${24 * r}% Active Skill Damage.`,
    penalty: 'CURSE: -28% Max Life & -10% Chaos Resistance per rank.',
    statPerRank: { maxES: 130, esPct: 30, skillDmgPct: 24, maxLifePct: -28, resChaos: -10 }
  },
  {
    id: 'curse_gale_blade',
    name: 'Cursed Windstep Pact',
    corrupted: true,
    minLvl: 26,
    maxRank: 2,
    tags: ['cursed', 'dodge'],
    color: '#54d17a',
    summary: (r) => `+${240 * r} Flat Evasion Rating, +${16 * r}% Attack Speed & +${14 * r}% Move Speed.`,
    penalty: 'CURSE: -38% Armor & -15% Max Life per rank.',
    statPerRank: { evasion: 240, haste: 16, move: 14, armorPct: -38, maxLifePct: -15 }
  },
  {
    id: 'curse_overdrive_soul',
    name: 'Cursed Chrono-Soul',
    corrupted: true,
    minLvl: 36,
    maxRank: 2,
    tags: ['cursed', 'momentum'],
    color: '#ffe066',
    summary: (r) => `+${24 * r}% Skill CDR, +${12 * r}% Double-Hit Chance & +${22 * r}% Spectral Duration.`,
    penalty: 'CURSE: -15% All Elemental Resistances & -20% Flask Healing per rank.',
    statPerRank: { cdr: 24, doubleHitChance: 12, soulDurPct: 22, resAll: -15, flaskPct: -20 }
  },
  // === 20 NEW BALANCED EXPANSION DRAFTS (THIEF, BLEED, MARK, ARCHERY, STEEL, UTILITY, HIGH-TIER) ===
  {
    id: 'boon_cutthroat_edge',
    name: 'Cutthroat Edge',
    minLvl: 1,
    maxRank: 5,
    tags: ['crit', 'dodge'],
    color: '#34d399',
    summary: (r) => `+${9 * r}% Dagger, Scimitar & Melee Damage, +${8 * r}% Crit Chance & +${45 * r} Flat Evasion.`,
    statPerRank: { meleePct: 9, crit: 8, evasion: 45 }
  },
  {
    id: 'boon_crossbow_drill',
    name: 'Quarrel Mastery',
    minLvl: 1,
    maxRank: 5,
    tags: ['crit', 'momentum'],
    color: '#fbbf24',
    summary: (r) => `+${10 * r}% Bow & Crossbow Damage, +${14 * r}% Reload Speed, +${6 * r}% Attack Speed & +${Math.ceil(r / 2)} Arrow/Bolt Pierce.`,
    statPerRank: { projPct: 10, reloadSpeed: 14, haste: 6, bonusPierce: 1 }
  },
  {
    id: 'boon_clockwork_winch',
    name: 'Clockwork Winch',
    minLvl: 3,
    maxRank: 5,
    tags: ['momentum', 'dodge'],
    color: '#f59e0b',
    summary: (r) => `+${22 * r}% Crossbow Reload Speed, +${7 * r}% Attack Speed & +${8 * r}% Crit Damage. Reloading triggers a speed pulse.`,
    statPerRank: { reloadSpeed: 22, haste: 7, critDmg: 8 }
  },
  {
    id: 'boon_gilded_pockets',
    name: 'Cutpurse Fortune',
    minLvl: 1,
    maxRank: 5,
    tags: ['kill'],
    color: '#f2c14e',
    summary: (r) => `+${18 * r}% Gold Find, +${10 * r}% Magic Find & +${4 * r}% Move Speed.`,
    statPerRank: { goldPct: 18, rarityPct: 10, move: 4 }
  },
  {
    id: 'boon_iron_sinew',
    name: 'Tempered Sinew',
    minLvl: 1,
    maxRank: 5,
    tags: ['defense'],
    color: '#94a3b8',
    summary: (r) => `+${28 * r} Maximum Life, +${14 * r} Armor & +${0.8 * r}% Life Regen/sec.`,
    statPerRank: { life: 28, armor: 14, regenPct: 0.8 }
  },
  {
    id: 'boon_swift_flasks',
    name: 'Alchemist’s Belt',
    minLvl: 1,
    maxRank: 5,
    tags: ['flask', 'defense'],
    color: '#f472b6',
    summary: (r) => `+${14 * r}% Flask Healing, +${16 * r}% Flask Charge Gain & -${5 * r}% Flask Charge Cost.`,
    statPerRank: { flaskPct: 14, flaskFillPct: 16, flaskCostPct: 5 }
  },
  {
    id: 'boon_shadow_footwork',
    name: 'Smuggler’s Footwork',
    minLvl: 3,
    maxRank: 5,
    tags: ['dodge', 'momentum'],
    color: '#2dd4bf',
    summary: (r) => `+${65 * r} Flat Evasion, +${10 * r}% Increased Evasion & +${10 * r}% Dodge Cooldown Recovery.`,
    statPerRank: { evasion: 65, evasionPct: 10, dodgeCd: 10 }
  },
  {
    id: 'boon_serrated_steel',
    name: 'Serrated Steel',
    minLvl: 5,
    maxRank: 5,
    tags: ['crit', 'kill'],
    color: '#fb7185',
    summary: (r) => `+${12 * r}% Physical & Poison Damage, +${10 * r}% Poison Chance & +${10 * r}% Crit Damage.`,
    statPerRank: { physDmgPct: 12, poisonPct: 12, poisonChance: 10, critDmg: 10 }
  },
  {
    id: 'boon_arcane_focus',
    name: 'Lensmaker’s Focus',
    minLvl: 6,
    maxRank: 5,
    tags: ['elemental'],
    color: '#818cf8',
    summary: (r) => `+${9 * r}% Elemental Damage, +${10 * r}% AoE Radius & +${28 * r} Flat Energy Shield.`,
    statPerRank: { elem: 9, aoePct: 10, maxES: 28 }
  },
  {
    id: 'boon_scholar_discipline',
    name: 'Archivist’s Discipline',
    minLvl: 6,
    maxRank: 5,
    tags: ['elemental', 'defense'],
    color: '#38bdf8',
    summary: (r) => `+${8 * r}% Experience Gain, +${7 * r}% Skill Cooldown Recovery & +${8 * r} Max Essence.`,
    statPerRank: { xpPct: 8, cdr: 7, essenceFlat: 8 }
  },
  {
    id: 'boon_corsair_grace',
    name: 'Corsair’s Riposte',
    minLvl: 8,
    maxRank: 5,
    tags: ['dodge', 'crit'],
    color: '#f59e0b',
    summary: (r) => `+${12 * r}% Increased Evasion, +${7 * r}% Attack Speed & +${12 * r}% Crit Damage.`,
    statPerRank: { evasionPct: 12, haste: 7, critDmg: 12 }
  },
  {
    id: 'boon_ember_whetstone',
    name: 'Ember Whetstone',
    minLvl: 10,
    maxRank: 5,
    tags: ['elemental', 'kill'],
    color: '#fb923c',
    summary: (r) => `+${16 * r}% Burn Damage, +${8 * r}% Fire Resistance & +${8 * r}% Active Skill Damage.`,
    statPerRank: { burnPct: 16, resFire: 8, skillDmgPct: 8 }
  },
  {
    id: 'boon_glacier_guard',
    name: 'Glacier Ward',
    minLvl: 10,
    maxRank: 5,
    tags: ['defense', 'elemental'],
    color: '#7dd3fc',
    summary: (r) => `+${8 * r}% Cold Resistance, +${12 * r}% Max Energy Shield & -${6 * r}% ES Recharge Delay.`,
    statPerRank: { resCold: 8, esPct: 12, esRechargeDelayPct: 6 }
  },
  {
    id: 'boon_venom_vials',
    name: 'Nightshade Vials',
    minLvl: 12,
    maxRank: 5,
    tags: ['flask', 'crit'],
    color: '#a3e635',
    summary: (r) => `+${16 * r}% Poison Damage, +${10 * r}% Flask Healing & +${8 * r}% Crit Chance.`,
    statPerRank: { poisonPct: 16, flaskPct: 10, crit: 8 }
  },
  {
    id: 'boon_soul_shepherd',
    name: 'Pack Alpha',
    minLvl: 15,
    maxRank: 4,
    tags: ['elemental', 'defense'],
    color: '#d8b4fe',
    summary: (r) => `+${18 * r}% Minion Damage, +${12 * r}% Minion Attack Speed & +${10 * r}% Aura Effect.`,
    statPerRank: { minionDmgPct: 18, minionSpdPct: 12, auraEffPct: 10 }
  },
  {
    id: 'boon_ambush_tactics',
    name: 'Ambush Instinct',
    minLvl: 15,
    maxRank: 4,
    tags: ['crit', 'dodge'],
    color: '#10b981',
    summary: (r) => `+${14 * r}% Crit Chance, +${15 * r}% Crit Damage & +${80 * r} Flat Evasion Rating.`,
    statPerRank: { crit: 14, critDmg: 15, evasion: 80 }
  },
  {
    id: 'boon_iron_bastion',
    name: 'Citadel Plating',
    minLvl: 18,
    maxRank: 4,
    tags: ['defense'],
    color: '#cbd5e1',
    summary: (r) => `+${36 * r} Armor, +${14 * r}% Armor & +${3 * r}% Flat Damage Reduction.`,
    statPerRank: { armor: 36, armorPct: 14, dmgReduce: 3 }
  },
  {
    id: 'boon_overclock_trigger',
    name: 'Resonant Dynamo',
    minLvl: 22,
    maxRank: 4,
    tags: ['elemental', 'momentum'],
    color: '#38bdf8',
    summary: (r) => `+${16 * r}% Cast-On Trigger Energy Gain, +${14 * r}% Trigger Damage & +${6 * r}% Skill CDR.`,
    statPerRank: { triggerEnergyPct: 16, triggerDmgPct: 14, cdr: 6 }
  },
  {
    id: 'boon_executioner_mark',
    name: 'Headsman’s Mark',
    minLvl: 26,
    maxRank: 4,
    tags: ['crit', 'kill'],
    color: '#f43f5e',
    summary: (r) => `+${12 * r}% Physical & Crit Damage, +${0.18 * r}% Base Weapon Crit & +${15 * r}% Boss/Elite Execution Finish.`,
    statPerRank: { physDmgPct: 12, flatBaseCrit: 0.18, critDmg: 16 }
  },
  {
    id: 'boon_apex_equilibrium',
    name: 'Sovereign Equilibrium',
    minLvl: 34,
    maxRank: 3,
    tags: ['defense', 'elemental'],
    color: '#fde047',
    summary: (r) => `+${6 * r}% All Elemental Res, +${5 * r}% Chaos Res, +${10 * r}% Armor, Evasion & Energy Shield.`,
    statPerRank: { resAll: 6, resChaos: 5, armorPct: 10, evasionPct: 10, esPct: 10 }
  },
  {
    id: 'boon_purging_ward',
    name: 'Purifying Ward',
    minLvl: 6,
    maxRank: 3,
    tags: ['defense', 'flask'],
    color: '#34d399',
    summary: (r) => `-${12 * r}% Enemy DoT Damage Taken & -${15 * r}% Enemy DoT/Ailment Duration.`,
    statPerRank: { dotTakenReducePct: 12, ailmentDurReducePct: 15 }
  },
  {
    id: 'curse_assassin_vow',
    name: 'Cursed Nightblade Vow',
    corrupted: true,
    minLvl: 38,
    maxRank: 2,
    tags: ['cursed', 'crit', 'dodge'],
    color: '#10b981',
    summary: (r) => `+${0.5 * r}% Base Weapon Crit, +${32 * r}% Crit Damage & +${28 * r}% Increased Evasion.`,
    penalty: 'CURSE: -35% Armor & -18% Max Life per rank.',
    statPerRank: { flatBaseCrit: 0.5, critDmg: 32, evasionPct: 28, armorPct: -35, maxLifePct: -18 }
  },
  {
    id: 'boon_gb_chamber',
    name: 'Cylinder Overdrive',
    minLvl: 3,
    maxRank: 5,
    tags: ['momentum', 'crit'],
    color: '#f59e0b',
    summary: (r) => `+${22 * r}% Chamber Gain Speed & +${8 * r}% Attack Speed. Reaching Full Chamber emits a fiery blast (${85 * r}% dmg).`,
    statPerRank: { chamberGainPct: 22, haste: 8, crit: 6 }
  },
  {
    id: 'boon_gb_bayonet',
    name: 'Bayonet Ballistics',
    minLvl: 6,
    maxRank: 5,
    tags: ['crit', 'elemental'],
    color: '#fb923c',
    summary: (r) => `+${12 * r}% Melee & Projectile Damage, +${8 * r}% Armor & Elem Pen. Gun-Form blasts empower your next Blade combo hit by +${35 * r}%.`,
    statPerRank: { meleeDmgPct: 12, projPct: 12, armorPen: 8, elemPen: 8 }
  },
  {
    id: 'boon_gb_ricochet',
    name: 'Hollow-Point Shrapnel',
    minLvl: 10,
    maxRank: 4,
    tags: ['crit', 'kill'],
    color: '#fde047',
    summary: (r) => `+${r} Pierce, +${16 * r}% Crit Damage & +${10 * r}% AoE Radius. Crits spray hot shrapnel blasts.`,
    statPerRank: { bonusPierce: 1, critDmg: 16, aoePct: 10 }
  },
  {
    id: 'curse_gb_overheat',
    name: 'Cursed Chamber Overheat',
    corrupted: true,
    minLvl: 26,
    maxRank: 2,
    tags: ['cursed', 'crit'],
    color: '#ef4444',
    summary: (r) => `+${45 * r}% Chamber Gain Speed, +${42 * r}% Skill & Total Damage & +${28 * r}% Crit Damage.`,
    penalty: 'CURSE: -14% All Resistances & -15% Max Life per rank.',
    statPerRank: { chamberGainPct: 45, skillDmgPct: 42, dmgPct: 24, critDmg: 28, resAll: -14, maxLifePct: -15 }
  },
  // === 22 NEW EXPANSION DRAFTS (MANA, SKILL LEVELS, CAST-ON & ALL WEAPON ARCHETYPES) ===
  {
    id: 'boon_mana_wellspring',
    name: 'Sapphire Wellspring',
    minLvl: 1,
    maxRank: 5,
    tags: ['mana', 'elemental'],
    color: '#3b82f6',
    summary: (r) => `+${30 * r} Max Mana, +${12 * r}% Max Mana & +${3.5 * r} Mana Regen/sec.`,
    statPerRank: { maxMana: 30, maxManaPct: 12, manaRegen: 3.5 }
  },
  {
    id: 'boon_mana_siphon',
    name: 'Siphoning Strikes',
    minLvl: 1,
    maxRank: 5,
    tags: ['mana', 'kill'],
    color: '#60a5fa',
    summary: (r) => `+${0.9 * r}% Mana Leech on all attacks & skills, +${3 * r} Mana on Hit & +${8 * r} Mana on Kill.`,
    statPerRank: { manaLeech: 0.9, manaOnHit: 3, manaOnKill: 8 }
  },
  {
    id: 'boon_arcane_thrift',
    name: 'Arcane Economy',
    minLvl: 2,
    maxRank: 5,
    tags: ['mana', 'momentum'],
    color: '#38bdf8',
    summary: (r) => `-${10 * r}% Skill & Cast-On Mana Cost, +${15 * r}% Mana Regen Rate & +${5 * r}% Skill CDR.`,
    statPerRank: { manaCostPct: 10, manaRegenPct: 15, cdr: 5 }
  },
  {
    id: 'boon_archmage_spark',
    name: 'Archmage Surge',
    minLvl: 12,
    maxRank: 4,
    tags: ['mana', 'elemental'],
    color: '#818cf8',
    summary: (r) => `Adds +${5 * r}% of your Max Mana as bonus Active Skill power & +${25 * r} Max Mana.`,
    statPerRank: { archmageManaPct: 5, maxMana: 25, skillDmgPct: 10 }
  },
  {
    id: 'boon_mind_barrier',
    name: 'Aether Ward of Mind',
    minLvl: 10,
    maxRank: 4,
    tags: ['mana', 'defense'],
    color: '#67e8f9',
    summary: (r) => `${8 * r}% of hit damage taken from Mana before Life, +${24 * r} Max Mana & +${12 * r}% Mana Regen.`,
    statPerRank: { mindOverMatterPct: 8, maxMana: 24, manaRegenPct: 12 }
  },
  {
    id: 'boon_mana_catalyst',
    name: 'Cast-On Capacitor',
    minLvl: 14,
    maxRank: 4,
    tags: ['mana', 'crit', 'elemental'],
    color: '#a855f7',
    summary: (r) => `-${12 * r}% Cast-On Trigger Mana Cost, +${14 * r}% Trigger Energy Gain & +${2 * r} Mana on Hit.`,
    statPerRank: { castOnManaCostPct: 12, triggerEnergyPct: 14, manaOnHit: 2 }
  },
  {
    id: 'boon_gem_ascension',
    name: 'Gemcutter’s Insight',
    minLvl: 20,
    maxRank: 3,
    tags: ['mana', 'elemental', 'crit'],
    color: '#fde047',
    summary: (r) => `+${r} to ALL Active Skill Gem Levels (exponential scaling!) & +${10 * r}% Active Skill Damage.`,
    statPerRank: { bonusAllSkillLvl: 1, skillDmgPct: 10 }
  },
  {
    id: 'boon_flask_alembic',
    name: 'Twin-Vial Alchemist',
    minLvl: 3,
    maxRank: 5,
    tags: ['flask', 'mana'],
    color: '#22d3ee',
    summary: (r) => `Drinking ANY Flask also restores +${10 * r}% Max Mana & grants +${12 * r}% Flask Charge Gain.`,
    statPerRank: { flaskFillPct: 12, flaskPct: 10, manaRegen: 1.5 }
  },
  {
    id: 'boon_twohand_colossus',
    name: 'Colossus Swing',
    minLvl: 4,
    maxRank: 5,
    tags: ['crit', 'defense'],
    color: '#fb923c',
    summary: (r) => `+${16 * r}% Two-Handed Melee Damage, +${10 * r}% AoE Radius, +${6 * r}% 2H Attack Speed & +${2 * r} Mana on Hit.`,
    statPerRank: { twoHandDmgPct: 16, aoePct: 10, twoHandSpdPct: 6, manaOnHit: 2 }
  },
  {
    id: 'boon_duelist_tempo',
    name: 'Blade-Dancer’s Cadence',
    minLvl: 4,
    maxRank: 5,
    tags: ['momentum', 'crit'],
    color: '#f472b6',
    summary: (r) => `+${14 * r}% 1H Sword/Dagger/Scimitar Damage, +${8 * r}% Attack Speed & +${0.6 * r}% Mana Leech.`,
    statPerRank: { oneHandSwordDmg: 14, meleeDmgPct: 8, haste: 8, manaLeech: 0.6 }
  },
  {
    id: 'boon_crossbow_barrage',
    name: 'Clockwork Magazine',
    minLvl: 4,
    maxRank: 5,
    tags: ['momentum', 'crit'],
    color: '#f59e0b',
    summary: (r) => `+${18 * r}% Crossbow Reload Speed, +${14 * r}% Projectile Damage & +${1 * r} Bolt/Arrow Pierce.`,
    statPerRank: { reloadSpeed: 18, projPct: 14, bonusPierce: 1 }
  },
  {
    id: 'boon_bow_horizon',
    name: 'Farshot Horizon',
    minLvl: 5,
    maxRank: 5,
    tags: ['crit', 'elemental'],
    color: '#34d399',
    summary: (r) => `+${15 * r}% Bow Damage, +${12 * r}% Distant Damage, +${8 * r}% Bow Attack Speed & +${10 * r}% Bow Crit.`,
    statPerRank: { bowDmgPct: 15, farPct: 12, bowSpdPct: 8, bowCrit: 10 }
  },
  {
    id: 'boon_staff_archon',
    name: 'Grand-Staff Conflux',
    minLvl: 6,
    maxRank: 5,
    tags: ['mana', 'elemental'],
    color: '#c084fc',
    summary: (r) => `+${16 * r}% Magic Weapon & Spell Damage, +${12 * r}% AoE Radius, +${24 * r} Max Mana & +${2.5 * r} Mana Regen/s.`,
    statPerRank: { magicWepDmgPct: 16, elem: 10, aoePct: 12, maxMana: 24, manaRegen: 2.5 }
  },
  {
    id: 'boon_shield_retribution',
    name: 'Retribution Bulwark',
    minLvl: 4,
    maxRank: 5,
    tags: ['defense', 'crit'],
    color: '#93c5fd',
    summary: (r) => `+${20 * r}% Shield Armor, +${18 * r}% Parry Counter Damage, +${3 * r}% Shield Damage Reduction & +${4 * r} Mana on Hit.`,
    statPerRank: { shieldArmorPct: 20, parryDmgPct: 18, shieldDmgReduce: 3, manaOnHit: 4 }
  },
  {
    id: 'boon_ailment_mastery',
    name: 'Virulent Amplification',
    minLvl: 8,
    maxRank: 5,
    tags: ['elemental', 'kill'],
    color: '#84cc16',
    summary: (r) => `+${20 * r}% Ailment Effect (Burn, Poison, Shock, Chill), +${18 * r}% DoT Damage & +${8 * r}% Poison Chance.`,
    statPerRank: { ailmentEffectPct: 20, dotPct: 18, burnPct: 14, poisonPct: 14, poisonChance: 8 }
  },
  {
    id: 'boon_vault_shockwave',
    name: 'Shockstep Vault',
    minLvl: 6,
    maxRank: 4,
    tags: ['dodge', 'momentum', 'mana'],
    color: '#7fe0ff',
    summary: (r) => `Every Dodge or Jump restores +${6 * r} Mana, grants +${10 * r}% Dodge Recovery & +${6 * r}% Move Speed.`,
    statPerRank: { dodgeCd: 10, move: 6, manaRegen: 1.5 }
  },
  {
    id: 'boon_sceptre_dominion',
    name: 'Bell-Toll Dominion',
    minLvl: 8,
    maxRank: 5,
    tags: ['mana', 'elemental'],
    color: '#a78bfa',
    summary: (r) => `+${20 * r}% Minion Damage vs Marked, +${12 * r}% Aura Effect, +${15 * r} Max Essence & -${8 * r}% Skill Mana Cost.`,
    statPerRank: { minionMarkedDmgPct: 20, auraEffPct: 12, essenceFlat: 15, manaCostPct: 8 }
  },
  {
    id: 'boon_gunblade_salvo',
    name: 'Aether-Shell Loader',
    minLvl: 8,
    maxRank: 4,
    tags: ['mana', 'momentum', 'crit'],
    color: '#fbbf24',
    summary: (r) => `+${20 * r}% Chamber Gain Speed, +${14 * r}% Gunblade & Skill Damage & +${3 * r} Mana on Hit.`,
    statPerRank: { chamberGainPct: 20, skillDmgPct: 14, manaOnHit: 3 }
  },
  {
    id: 'boon_arcane_momentum',
    name: 'Spell-Tempo Flow',
    minLvl: 10,
    maxRank: 4,
    tags: ['mana', 'momentum'],
    color: '#60a5fa',
    summary: (r) => `+${10 * r}% Skill & Cast Speed, +${8 * r}% Skill CDR & +${15 * r}% Mana Regen Rate.`,
    statPerRank: { haste: 10, cdr: 8, manaRegenPct: 15 }
  },
  {
    id: 'boon_spellweave_conduit',
    name: 'Aether-Edge Conduit',
    minLvl: 6,
    maxRank: 4,
    tags: ['elemental', 'mana', 'crit'],
    color: '#818cf8',
    summary: (r) => `+${22 * r}% Spellweave Gain, +${14 * r}% Melee & Elemental Damage, +${24 * r} Flat ES & +${3 * r} Mana on Hit.`,
    statPerRank: { spellweaveGainPct: 22, meleeDmgPct: 14, elem: 14, maxES: 24, manaOnHit: 3 }
  },
  {
    id: 'boon_runeblade_tempo',
    name: 'Prismatic Blade-Weave',
    minLvl: 12,
    maxRank: 4,
    tags: ['elemental', 'momentum', 'crit'],
    color: '#c084fc',
    summary: (r) => `+${16 * r}% Spellblade & Skill Damage, +${12 * r}% AoE Radius, +${10 * r}% Elem Pen & +${10 * r}% Crit Damage.`,
    statPerRank: { skillDmgPct: 16, aoePct: 12, elemPen: 10, critDmg: 10 }
  },
  {
    id: 'curse_mana_burn_pact',
    name: 'Cursed Archmage Pact',
    corrupted: true,
    minLvl: 24,
    maxRank: 2,
    tags: ['cursed', 'mana', 'elemental'],
    color: '#3b82f6',
    summary: (r) => `+${16 * r}% of Max Mana added as Skill Power, +${120 * r} Max Mana & +${r} to All Skill Levels!`,
    penalty: 'CURSE: +35% Skill Mana Cost & -18% Max Life per rank.',
    statPerRank: { archmageManaPct: 16, maxMana: 120, bonusAllSkillLvl: 1, manaCostPct: -35, maxLifePct: -18 }
  },
  {
    id: 'curse_blood_mana_vow',
    name: 'Cursed Crimson Font',
    corrupted: true,
    minLvl: 26,
    maxRank: 2,
    tags: ['cursed', 'mana', 'defense'],
    color: '#f43f5e',
    summary: (r) => `-${30 * r}% Skill Mana Cost, +${4 * r}% Mana Leech, +${4 * r}% Life Leech & +${35 * r}% Skill Damage!`,
    penalty: 'CURSE: -30% Passive Mana Regen & -20% Armor per rank.',
    statPerRank: { manaCostPct: 30, manaLeech: 4, leech: 4, skillDmgPct: 35, manaRegenPct: -30, armorPct: -20 }
  },
  {
    id: 'curse_forbidden_tome',
    name: 'Cursed Forbidden Grimoire',
    corrupted: true,
    minLvl: 34,
    maxRank: 2,
    tags: ['cursed', 'mana', 'crit'],
    color: '#e879f9',
    summary: (r) => `+${2 * r} to ALL Active Skill Levels (huge exponential power!) & +${25 * r}% Cast-On Trigger Damage!`,
    penalty: 'CURSE: +40% Skill Mana Cost & -14% All Resistances per rank.',
    statPerRank: { bonusAllSkillLvl: 2, triggerDmgPct: 25, manaCostPct: -40, resAll: -14 }
  }
];

export const DRAFT_BY_ID: Record<string, DraftBoonDef> = {};
DRAFT_BOONS.forEach((b) => {
  DRAFT_BY_ID[b.id] = b;
});

export const DRAFT_SKIP_BANISH_COUNT = 3;

export function draftSkipWeightMult(skips: number): number {
  const n = Math.max(0, Math.floor(skips || 0));
  if (n <= 0) return 1;
  if (n === 1) return 0.45;
  if (n === 2) return 0.15;
  return 0;
}

export function rollDraftChoices(
  owned: Record<string, number>,
  count = 3,
  heroLvl = 1,
  draftSkips?: Record<string, number>
): DraftBoonDef[] {
  const lvl = Math.max(1, heroLvl || 1);
  const skipsMap = draftSkips || {};
  const ownedTags = new Set<SynergyTag>();
  Object.keys(owned || {}).forEach((id) => {
    if (owned[id] > 0 && DRAFT_BY_ID[id]) {
      DRAFT_BY_ID[id].tags.forEach((t) => ownedTags.add(t));
    }
  });

  const unlocked = (b: DraftBoonDef) => (!b.minLvl || lvl >= b.minLvl) && (owned[b.id] || 0) < b.maxRank;
  const normals = DRAFT_BOONS.filter((b) => !b.corrupted && unlocked(b));
  const cursed = DRAFT_BOONS.filter((b) => b.corrupted && unlocked(b));

  const pickWeighted = (pool: DraftBoonDef[], skip: Set<string>, allowBanished = false): DraftBoonDef | null => {
    const avail = pool.filter((b) => !skip.has(b.id));
    if (!avail.length) return null;
    let total = 0;
    const weights = avail.map((b) => {
      const skipMult = draftSkipWeightMult(skipsMap[b.id] || 0);
      if (skipMult <= 0 && !allowBanished) return 0;
      let w = 10;
      if ((owned[b.id] || 0) > 0) w += 6; // modest bias toward building ranks
      if (b.tags.some((t) => ownedTags.has(t))) w += 5; // favor synergy pairings
      const finalW = skipMult <= 0 ? 0.5 : w * skipMult;
      total += finalW;
      return finalW;
    });
    if (total <= 0) return null;
    let r = Math.random() * total;
    for (let i = 0; i < avail.length; i++) {
      if (weights[i] <= 0) continue;
      r -= weights[i];
      if (r <= 0) return avail[i];
    }
    for (let i = avail.length - 1; i >= 0; i--) {
      if (weights[i] > 0) return avail[i];
    }
    return avail[avail.length - 1];
  };

  const out: DraftBoonDef[] = [];
  const used = new Set<string>();
  const wantCurse = cursed.length > 0 && (count >= 4 || Math.random() < 0.45);
  const normalSlots = wantCurse ? count - 1 : count;

  for (let i = 0; i < normalSlots; i++) {
    const p = pickWeighted(normals, used, false);
    if (p) {
      out.push(p);
      used.add(p.id);
    }
  }
  if (wantCurse) {
    const c = pickWeighted(cursed, used, false);
    if (c) {
      out.push(c);
      used.add(c.id);
    }
  }
  while (out.length < count) {
    const nonBanished = pickWeighted(DRAFT_BOONS.filter((b) => (owned[b.id] || 0) < b.maxRank), used, false);
    if (nonBanished) {
      out.push(nonBanished);
      used.add(nonBanished.id);
      continue;
    }
    // Only fall back to banished boons if the entire remaining pool is exhausted
    const fallback = pickWeighted(DRAFT_BOONS.filter((b) => (owned[b.id] || 0) < b.maxRank), used, true);
    if (!fallback) break;
    out.push(fallback);
    used.add(fallback.id);
  }
  return out;
}

export const ENEMY_MODIFIERS: Record<string, EnemyModifierDef> = {
  em_pyre_nova: {
    id: 'em_pyre_nova',
    name: 'Cinderburst',
    color: '#ff7a3d',
    desc: 'Infused with Fire; detonates in a Fire Nova on death',
    dmgMult: 1.15,
    elem: 'fire'
  },
  em_frost_aura: {
    id: 'em_frost_aura',
    name: 'Rimeheart',
    color: '#7fe0ff',
    desc: 'Chilling Cold attacks & +20% HP',
    hpMult: 1.2,
    elem: 'cold'
  },
  em_storm_call: {
    id: 'em_storm_call',
    name: 'Stormtouched',
    color: '#ffe066',
    desc: 'Calls Lightning strikes & +18% Speed',
    spdMult: 1.18,
    dmgMult: 1.14,
    elem: 'light'
  },
  em_void_leech: {
    id: 'em_void_leech',
    name: 'Void Siphon',
    color: '#c98aff',
    desc: 'Deals Void damage & drains life on hit',
    dmgMult: 1.16,
    elem: 'void'
  },
  em_chaos_blight: {
    id: 'em_chaos_blight',
    name: 'Chaos Blighted',
    color: '#e056fd',
    desc: 'Inflicts pure Chaos damage & surges +15% Speed',
    dmgMult: 1.18,
    spdMult: 1.15,
    elem: 'chaos'
  },
  em_ironclad: {
    id: 'em_ironclad',
    name: 'Juggernaut Shell',
    color: '#9aa6c8',
    desc: '+45% Max HP & heavy armor plating',
    hpMult: 1.45,
    spdMult: 0.92
  },
  em_haste_pack: {
    id: 'em_haste_pack',
    name: 'Warband Tempo',
    color: '#54d17a',
    desc: '+28% Speed & faster attack recovery',
    spdMult: 1.28
  },
  // Corrupted / Cursed Enemy Modifiers
  em_curse_glass: {
    id: 'em_curse_glass',
    name: 'Cursed Glassfang',
    corrupted: true,
    color: '#ff4d79',
    desc: 'CURSED: +65% Damage & +28% Speed, -25% HP',
    hpMult: 0.75,
    dmgMult: 1.65,
    spdMult: 1.28
  },
  em_curse_berserk: {
    id: 'em_curse_berserk',
    name: 'Cursed Bloodrage',
    corrupted: true,
    color: '#e03131',
    desc: 'CURSED: Below 60% HP surges +75% Speed & double strikes',
    hpMult: 1.15,
    dmgMult: 1.3
  },
  em_curse_entropy: {
    id: 'em_curse_entropy',
    name: 'Cursed Entropy',
    corrupted: true,
    color: '#d9a8ff',
    desc: 'CURSED: Fires multi-elemental barrages (Fire/Cold/Light/Void)',
    dmgMult: 1.28,
    hpMult: 1.2
  },
  em_curse_volatile: {
    id: 'em_curse_volatile',
    name: 'Cursed Detonator',
    corrupted: true,
    color: '#ff9a47',
    desc: 'CURSED: Drops elemental blast hazards when struck & on death',
    dmgMult: 1.32,
    elem: 'fire'
  },
  em_curse_retaliate: {
    id: 'em_curse_retaliate',
    name: 'Cursed Thornstorm',
    corrupted: true,
    color: '#f2c14e',
    desc: 'CURSED: Fires Lightning retaliation volleys when damaged',
    hpMult: 1.25,
    dmgMult: 1.2,
    elem: 'light'
  }
};

export const ENEMY_MOD_KEYS = Object.keys(ENEMY_MODIFIERS);

export function rollEnemyModifiers(areaLvl: number, rarity: number, spikeTier: number): string[] {
  const mods: string[] = [];
  // Scale number of enemy draft modifiers with area level + ascendancy spike tier
  let count = 0;
  if (areaLvl >= 8 && rarity >= 2) count += 1;
  if (areaLvl >= 18 && rarity >= 1) count += 1;
  if (spikeTier >= 1) count += rarity >= 1 ? 1 : Math.random() < 0.45 ? 1 : 0;
  if (spikeTier >= 2) count += 1;
  if (spikeTier >= 3) count += 1;
  if (spikeTier >= 4) count += 1;
  count = Math.min(4, count);
  if (count <= 0) return mods;

  const allowCursed = areaLvl >= 18 || spikeTier >= 1 || rarity >= 3;
  const pool = ENEMY_MOD_KEYS.filter((k) => allowCursed || !ENEMY_MODIFIERS[k].corrupted);
  let tries = 0;
  while (mods.length < count && tries < 20) {
    tries++;
    const pickId = pool[Math.floor(Math.random() * pool.length)];
    if (mods.indexOf(pickId) < 0) mods.push(pickId);
  }
  return mods;
}
