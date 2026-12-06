export type SynergyTag =
  | 'crit'
  | 'elemental'
  | 'momentum'
  | 'dodge'
  | 'kill'
  | 'flask'
  | 'defense'
  | 'cursed';

export interface DraftBoonDef {
  id: string;
  name: string;
  corrupted?: boolean;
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
    maxRank: 5,
    tags: ['crit', 'elemental'],
    color: '#7fe0ff',
    summary: (r) =>
      `On Crit: unleash Chain Lightning hitting up to ${1 + r} foes for ${35 * r}% weapon damage. +${6 * r}% Crit Chance.`,
    statPerRank: { crit: 6, resLight: 4 }
  },
  {
    id: 'boon_pyre_kill',
    name: 'Combustion Cascade',
    maxRank: 5,
    tags: ['kill', 'elemental'],
    color: '#ff7a3d',
    summary: (r) =>
      `On Kill: foe explodes in Fire for ${18 * r}% of its Max HP & ignites nearby foes. +${8 * r}% Fire & Elem Dmg.`,
    statPerRank: { elem: 8, burnPct: 12, resFire: 4 }
  },
  {
    id: 'boon_momentum',
    name: 'Kinetic Snowball',
    maxRank: 5,
    tags: ['momentum'],
    color: '#54d17a',
    summary: (r) =>
      `Moving, jumping, & wall-kicking builds Momentum (max ${6 + r * 2}). Each stack grants +${4 + r}% Damage & +2% Move Speed.`,
    statPerRank: { move: 5 }
  },
  {
    id: 'boon_frost_step',
    name: 'Glacial Slipstream',
    maxRank: 5,
    tags: ['dodge', 'elemental'],
    color: '#bdefff',
    summary: (r) =>
      `On Dodge: trigger a Frost Nova (${75 * r}% dmg, Chills/Freezes) & gain +${15 * r}% Attack Speed for 3s.`,
    statPerRank: { dodgeCd: 6, resCold: 5 }
  },
  {
    id: 'boon_prismatic',
    name: 'Prismatic Ward',
    maxRank: 5,
    tags: ['elemental', 'defense'],
    color: '#ffe066',
    summary: (r) =>
      `+${8 * r}% All Elemental Res & +${12 * r}% Elemental Dmg. Every 4th attack triggers a Tri-Elemental Nova (${50 * r}% dmg).`,
    statPerRank: { resFire: 8, resCold: 8, resLight: 8, resVoid: 8, elem: 12 }
  },
  {
    id: 'boon_sanguine_crit',
    name: 'Sanguine Precision',
    maxRank: 5,
    tags: ['crit', 'defense'],
    color: '#ff5d7a',
    summary: (r) =>
      `On Crit: heal ${1.5 * r}% Max HP & gain Frenzy. +${14 * r}% Crit Damage & +${1 * r}% Life Leech.`,
    statPerRank: { critDmg: 14, leech: 1 }
  },
  {
    id: 'boon_alch_surge',
    name: 'Alchemical Overclock',
    maxRank: 5,
    tags: ['flask', 'elemental'],
    color: '#d9a8ff',
    summary: (r) =>
      `Drinking a Flask reduces Skill Cooldowns by ${25 * r}% and launches ${2 + r} Homing Arcane Bolts (${70 * r}% dmg).`,
    statPerRank: { flaskFillPct: 12, cdr: 5 }
  },
  {
    id: 'boon_wallrunner',
    name: 'Skybreaker Vault',
    maxRank: 5,
    tags: ['momentum', 'crit'],
    color: '#a8f288',
    summary: (r) =>
      `Wall-Jumping grants +${25 * r}% Air Damage & +${18 * r}% Crit Chance for 4s, blasting nearby foes on takeoff.`,
    statPerRank: { airPct: 12, move: 4 }
  },
  {
    id: 'boon_venom_bloom',
    name: 'Plague Catalyst',
    maxRank: 5,
    tags: ['kill', 'elemental'],
    color: '#8ee05a',
    summary: (r) =>
      `Hits gain +${15 * r}% Poison chance. Poisoned foes burst into a toxic cloud on death dealing ${45 * r}%/s.`,
    statPerRank: { poisonChance: 15, poisonPct: 16, resVoid: 5 }
  },
  {
    id: 'boon_bastion_pulse',
    name: 'Aegis Retribution',
    maxRank: 5,
    tags: ['defense'],
    color: '#7fa8ff',
    summary: (r) =>
      `+${12 * r} Armor, +${5 * r}% All Res, & +${6 * r}% Max Life. Taking a hit releases a Lightning Shockwave (${90 * r}% dmg).`,
    statPerRank: { armor: 12, maxLifePct: 6, resFire: 5, resCold: 5, resLight: 5, resVoid: 5 }
  },
  {
    id: 'boon_multistrike',
    name: 'Echoing Volley',
    maxRank: 5,
    tags: ['crit', 'momentum'],
    color: '#f2c14e',
    summary: (r) =>
      `+${8 * r}% Double-Hit chance & +${8 * r}% Attack Speed. Ranged/Magic attacks gain +${Math.ceil(r / 2)} extra projectile(s).`,
    statPerRank: { doubleHitChance: 8, haste: 8, projPct: 8 }
  },
  {
    id: 'boon_spellblade',
    name: 'Runeblade Resonance',
    maxRank: 5,
    tags: ['elemental', 'flask'],
    color: '#c98aff',
    summary: (r) =>
      `Casting a Skill empowers your next 3 hits with +${30 * r}% Echo Blast damage & +${10 * r}% Skill Dmg.`,
    statPerRank: { skillDmgPct: 10, cdr: 6, aoePct: 10 }
  },
  {
    id: 'boon_elemental_conv',
    name: 'Elemental Convergence',
    maxRank: 5,
    tags: ['elemental'],
    color: '#ff9a47',
    summary: (r) =>
      `Foes affected by any status (Burn/Chill/Poison) take +${14 * r}% More Damage per status. +${10 * r}% Rune Proc Chance.`,
    statPerRank: { proc: 10, elem: 10 }
  },
  {
    id: 'boon_kill_tempo',
    name: 'Reaper Momentum',
    maxRank: 5,
    tags: ['kill', 'momentum'],
    color: '#ff6b6b',
    summary: (r) =>
      `On Kill: gain +${12 * r}% Attack Speed & +${6 * r}% Move Speed for 4.5s (stacks up to 5x).`,
    statPerRank: { dmgPct: 7, onKill: 3 }
  },
  {
    id: 'boon_tempest_dodge',
    name: 'Thunderstep',
    maxRank: 5,
    tags: ['dodge', 'crit'],
    color: '#7fe0ff',
    summary: (r) =>
      `Dodging calls down ${1 + r} Lightning Strikes (${85 * r}% dmg) on nearby foes & grants guaranteed Crit on next hit.`,
    statPerRank: { evadeChance: 4, resLight: 6 }
  },
  // CORRUPTED / CURSED RISK-REWARD DECREES
  {
    id: 'curse_glass_pact',
    name: 'Cursed Pact of Glass',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'crit'],
    color: '#ff4d79',
    summary: (r) =>
      `+${70 * r}% Global Damage, +${25 * r}% Attack Speed, & +${30 * r}% Crit Damage.`,
    penalty: 'CURSE: -30% Max Life & -15% All Elemental Resistances per rank.',
    statPerRank: { dmgPct: 70, haste: 25, critDmg: 30, maxLifePct: -30, resFire: -15, resCold: -15, resLight: -15, resVoid: -15 }
  },
  {
    id: 'curse_blood_tithe',
    name: 'Blood Tithe Decree',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'flask'],
    color: '#d6336c',
    summary: (r) =>
      `+${45 * r}% Skill Cooldown Recovery, +${65 * r}% Skill Damage, & +${4 * r}% Life Leech.`,
    penalty: 'CURSE: Using an Active Skill drains 10% Current HP; Flask healing -35% per rank.',
    statPerRank: { cdr: 45, skillDmgPct: 65, leech: 4, flaskPct: -35 }
  },
  {
    id: 'curse_kinetic_hex',
    name: 'Hex of Perpetual Motion',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'momentum'],
    color: '#b96bff',
    summary: (r) =>
      `+${35 * r}% Move Speed & +${75 * r}% More Damage while moving or airborne.`,
    penalty: 'CURSE: Take +45% more damage while standing still.',
    statPerRank: { move: 35, airPct: 35 }
  },
  {
    id: 'curse_entropy_crown',
    name: 'Crown of Entropy',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'elemental'],
    color: '#ff6b4a',
    summary: (r) =>
      `Every hit unleashes a random Elemental Burst (${65 * r}% dmg), +${r} Extra Projectile(s), & +${45 * r}% Elem Damage.`,
    penalty: 'CURSE: -22% All Elemental Resistances per rank.',
    statPerRank: { elem: 45, resFire: -22, resCold: -22, resLight: -22, resVoid: -22 }
  },
  {
    id: 'curse_dread_vault',
    name: 'Abyssal Acrobats',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'dodge', 'momentum'],
    color: '#9c6bff',
    summary: (r) =>
      `Wall-Jumping & Dodging detonate Void Blasts (${190 * r}% dmg) & +${60 * r}% Air Damage.`,
    penalty: 'CURSE: Grounded attacks deal -25% damage & -20% Armor.',
    statPerRank: { airPct: 60, dodgeCd: 20, armorPct: -20 }
  },
  {
    id: 'curse_blood_berserk',
    name: 'Shackles of Slaughter',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'kill'],
    color: '#e03131',
    summary: (r) =>
      `+${95 * r}% More Damage & +${30 * r}% Attack Speed while below 55% Life. +${40 * r}% Crit Chance.`,
    penalty: 'CURSE: Passive life regen disabled & Flask fill gained -30%.',
    statPerRank: { crit: 40, flaskFillPct: -30 }
  },
  // === 12 NEW EXPANSION DRAFTS (SUMMONER, ES, EVASION, ESSENCE, SOUL) ===
  {
    id: 'boon_aegis_shroud',
    name: 'Astral Barrier',
    maxRank: 5,
    tags: ['defense', 'elemental'],
    color: '#60a5fa',
    summary: (r) => `+${45 * r} Flat Energy Shield, +${12 * r}% Max Energy Shield & +${18 * r}% ES Recharge Rate.`,
    statPerRank: { maxES: 45, esPct: 12, esRechargePct: 18 }
  },
  {
    id: 'boon_phantom_reflex',
    name: 'Gale Reflexes',
    maxRank: 5,
    tags: ['dodge', 'defense'],
    color: '#54d17a',
    summary: (r) => `+${95 * r} Evasion Rating, +${14 * r}% Increased Evasion & +${5 * r}% Move Speed.`,
    statPerRank: { evasion: 95, evasionPct: 14, move: 5 }
  },
  {
    id: 'boon_minion_legion',
    name: 'Shepherd’s Command',
    maxRank: 5,
    tags: ['elemental', 'kill'],
    color: '#c98aff',
    summary: (r) => `+${22 * r}% Minion Damage, +${12 * r}% Minion Speed & +${15 * r} Max Essence.`,
    statPerRank: { minionDmgPct: 22, minionSpdPct: 12, essenceFlat: 15 }
  },
  {
    id: 'boon_aura_resonance',
    name: 'Cistern Resonance',
    maxRank: 5,
    tags: ['defense', 'elemental'],
    color: '#ffe066',
    summary: (r) => `+${18 * r}% Aura Effect, +${12 * r} Max Essence & +${6 * r}% All Elemental Res.`,
    statPerRank: { auraEffPct: 18, essenceFlat: 12, resAll: 6 }
  },
  {
    id: 'boon_soul_harmony',
    name: 'Spectral Conduit',
    maxRank: 5,
    tags: ['dodge', 'momentum'],
    color: '#7fe0ff',
    summary: (r) => `+${15 * r}% Spectral Form Duration, +${10 * r}% Skill CDR & +${12 * r}% Active Skill Damage.`,
    statPerRank: { soulDurPct: 15, cdr: 10, skillDmgPct: 12 }
  },
  {
    id: 'boon_chaos_ward',
    name: 'Hush Tempered',
    maxRank: 5,
    tags: ['defense'],
    color: '#e056fd',
    summary: (r) => `+${6 * r}% Chaos Resistance, +${4 * r}% Damage Reduction & +${10 * r}% Max Life.`,
    statPerRank: { resChaos: 6, dmgReduce: 4, maxLifePct: 10 }
  },
  {
    id: 'boon_crit_cascade',
    name: 'Prism Execution',
    maxRank: 5,
    tags: ['crit', 'kill'],
    color: '#f2c14e',
    summary: (r) => `+${0.25 * r}% Base Weapon Crit, +${24 * r}% Crit Damage & +${8 * r}% Attack Speed.`,
    statPerRank: { flatBaseCrit: 0.25, critDmg: 24, haste: 8 }
  },
  {
    id: 'boon_iron_thorns',
    name: 'Spiked Bulwark',
    maxRank: 5,
    tags: ['defense'],
    color: '#9aa8cc',
    summary: (r) => `+${25 * r} Armor, +${14 * r}% Armor & +${70 * r}% Thorns Reflection Damage.`,
    statPerRank: { armor: 25, armorPct: 14, thornsPct: 70 }
  },
  {
    id: 'curse_hollow_horde',
    name: 'Cursed Pact of the Swarm',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'elemental'],
    color: '#c98aff',
    summary: (r) => `+${r} Max Minion(s), +${65 * r}% Minion Damage & +${40 * r} Max Essence.`,
    penalty: 'CURSE: -22% Max Life & -20% Direct Player Armor per rank.',
    statPerRank: { maxMinions: 1, minionDmgPct: 65, essenceFlat: 40, maxLifePct: -22, armorPct: -20 }
  },
  {
    id: 'curse_aether_skin',
    name: 'Cursed Aether Skin',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'defense'],
    color: '#38bdf8',
    summary: (r) => `+${180 * r} Flat Energy Shield, +${45 * r}% Max ES & +${35 * r}% Active Skill Damage.`,
    penalty: 'CURSE: -30% Max Life & -10% Chaos Resistance per rank.',
    statPerRank: { maxES: 180, esPct: 45, skillDmgPct: 35, maxLifePct: -30, resChaos: -10 }
  },
  {
    id: 'curse_gale_blade',
    name: 'Cursed Windstep Pact',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'dodge'],
    color: '#54d17a',
    summary: (r) => `+${320 * r} Evasion Rating, +${25 * r}% Attack Speed & +${20 * r}% Move Speed.`,
    penalty: 'CURSE: -40% Armor & -15% Max Life per rank.',
    statPerRank: { evasion: 320, haste: 25, move: 20, armorPct: -40, maxLifePct: -15 }
  },
  {
    id: 'curse_overdrive_soul',
    name: 'Cursed Chrono-Soul',
    corrupted: true,
    maxRank: 2,
    tags: ['cursed', 'momentum'],
    color: '#ffe066',
    summary: (r) => `+${35 * r}% Skill CDR, +${20 * r}% Double-Hit Chance & +${30 * r}% Spectral Duration.`,
    penalty: 'CURSE: -15% All Elemental Resistances & -20% Flask Healing per rank.',
    statPerRank: { cdr: 35, doubleHitChance: 20, soulDurPct: 30, resAll: -15, flaskPct: -20 }
  }
];

export const DRAFT_BY_ID: Record<string, DraftBoonDef> = {};
DRAFT_BOONS.forEach((b) => {
  DRAFT_BY_ID[b.id] = b;
});

export function rollDraftChoices(owned: Record<string, number>, count = 3): DraftBoonDef[] {
  const ownedTags = new Set<SynergyTag>();
  Object.keys(owned || {}).forEach((id) => {
    if (owned[id] > 0 && DRAFT_BY_ID[id]) {
      DRAFT_BY_ID[id].tags.forEach((t) => ownedTags.add(t));
    }
  });

  const normals = DRAFT_BOONS.filter((b) => !b.corrupted && (owned[b.id] || 0) < b.maxRank);
  const cursed = DRAFT_BOONS.filter((b) => b.corrupted && (owned[b.id] || 0) < b.maxRank);

  const pickWeighted = (pool: DraftBoonDef[], skip: Set<string>): DraftBoonDef | null => {
    const avail = pool.filter((b) => !skip.has(b.id));
    if (!avail.length) return null;
    let total = 0;
    const weights = avail.map((b) => {
      let w = 10;
      if ((owned[b.id] || 0) > 0) w += 8; // favor stacking ranks for snowball
      if (b.tags.some((t) => ownedTags.has(t))) w += 6; // favor synergy pairings
      total += w;
      return w;
    });
    let r = Math.random() * total;
    for (let i = 0; i < avail.length; i++) {
      r -= weights[i];
      if (r <= 0) return avail[i];
    }
    return avail[avail.length - 1];
  };

  const out: DraftBoonDef[] = [];
  const used = new Set<string>();
  const wantCurse = cursed.length > 0 && (count >= 4 || Math.random() < 0.65);
  const normalSlots = wantCurse ? count - 1 : count;

  for (let i = 0; i < normalSlots; i++) {
    const p = pickWeighted(normals, used);
    if (p) {
      out.push(p);
      used.add(p.id);
    }
  }
  if (wantCurse) {
    const c = pickWeighted(cursed, used);
    if (c) {
      out.push(c);
      used.add(c.id);
    }
  }
  while (out.length < count) {
    const fallback = pickWeighted(DRAFT_BOONS.filter((b) => (owned[b.id] || 0) < b.maxRank), used);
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
