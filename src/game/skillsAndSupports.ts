export type SkillTag =
  | 'melee'
  | 'bow'
  | 'spell'
  | 'projectile'
  | 'aoe'
  | 'phys'
  | 'fire'
  | 'cold'
  | 'light'
  | 'chaos'
  | 'elem'
  | 'dot'
  | 'chain'
  | 'crit'
  | 'move'
  | 'buff'
  | 'strike'
  | 'trap'
  | 'blood'
  | 'stun'
  | 'minion'
  | 'aura'
  | 'gunblade'
  | 'spellblade';

export type WeaponReqId =
  | 'melee'
  | 'blade'
  | 'onehand_blade'
  | 'twohand_melee'
  | 'bow'
  | 'dagger'
  | 'scimitar'
  | 'crossbow'
  | 'dagger_or_scimitar'
  | 'bow_or_crossbow'
  | 'gunblade'
  | 'spellblade'
  | 'magic'
  | 'staff'
  | 'sceptre'
  | 'magic_or_sceptre'
  | 'shield'
  | 'melee_or_shield'
  | 'blade_or_bow'
  | 'bow_or_shortsword'
  | 'magic_or_blade';

export interface SkillDef {
  id: string;
  name: string;
  tier: 1 | 2 | 3 | 4;
  req: number;
  cost: number;
  manaCost?: number;
  cd: number;
  kind: string;
  weaponReq: WeaponReqId;
  tags: SkillTag[];
  color: string;
  desc: string;
  synergyNote: string;
}

export interface SupportGemDef {
  id: string;
  name: string;
  code: string;
  tier: 1 | 2 | 3;
  req: number;
  cost: number;
  color: string;
  tags: (SkillTag | 'any')[];
  cdMult: number;
  desc: string;
  isLineage?: boolean;
  lineageTitle?: string;
  // Base values at Rank 1; each extra rank scales beneficial effects by +12%
  mods: {
    dmgMult?: number; // multiplicative hit dmg delta e.g. 0.45 = +45%, -0.18 = -18%
    extraProj?: number;
    aoePct?: number; // +/- % AoE radius
    chain?: number;
    pierce?: number;
    addedElem?: 'fire' | 'cold' | 'light' | 'chaos';
    addedDmgPct?: number; // extra hit mult of added element
    burnChance?: number;
    chillForce?: boolean;
    shockChance?: number;
    witherForce?: boolean;
    leechPct?: number; // % of skill dmg healed
    cullThreshold?: number; // executes non-boss below threshold (e.g. 0.15)
    physOnly?: boolean; // Brutality: blocks elemental/chaos ailments
    critChanceBonus?: number; // flat % bonus skill crit
    critDmgBonus?: number; // extra crit dmg %
    repeatMelee?: boolean; // Multistrike repeat
    spellEcho?: boolean; // Delayed arcane echo
    applyBrittle?: boolean; // Inflicts Brittle (+30% crit taken, shatterable)
    applySunder?: boolean; // Inflicts Sundered Armor Break (+28% dmg taken)
    applyMark?: boolean; // Marks target (+22% dmg taken, consumable by finishers)
    finisherConsume?: number; // Consumes Brittle/Marked/Sundered for +X% MORE burst + shockwave
    forkProj?: boolean; // Projectiles fork into 2 angled shots on hit
    returnProj?: boolean; // Projectiles boomerang back after max range
    detonateAilments?: number; // Detonates active Burn/Poison/Chill for burst dmg mult
    aftershock?: boolean; // Melee/AoE leaves delayed ground tremor
    cascade?: boolean; // Spells cast 2 follow-up advancing blasts
    momentumBuff?: boolean; // Movement/Buff skills empower next skill by +30% & trim Parry CD
    pinpoint?: boolean; // Tightens spread & +35% single-target damage
    manaCostMult?: number; // Multiplier on supported skill mana cost (e.g. 0.72 = -28%, 1.45 = +45%)
    manaLeechPct?: number; // % of skill damage leeched as Mana
    manaOnHit?: number; // Flat Mana restored per enemy hit
    archmagePct?: number; // % of Max Mana added as bonus skill power
    bonusSkillLvl?: number; // +N levels to supported active skill gem
  };
}

export const WEAPON_REQ_LABELS: Record<WeaponReqId, string> = {
  melee: 'Melee Weapon (Sword / Dagger / Scimitar / Hammer)',
  blade: 'Blade (Sword / Dagger / Scimitar)',
  onehand_blade: '1H Blade (Shortsword / Sword / Dagger / Scimitar)',
  twohand_melee: '2H Melee (Longsword / Greatsword / Warhammer)',
  bow: 'Bow or Crossbow',
  dagger: 'Dagger (Dagger / Stiletto / Kris / Kukri)',
  scimitar: 'Scimitar / Cutlass',
  crossbow: 'Crossbow (Hand / Heavy / Repeater)',
  dagger_or_scimitar: 'Dagger or Scimitar',
  bow_or_crossbow: 'Bow or Crossbow',
  gunblade: 'Gunblade (Pistolblade / Rifleblade / Shotgunblade)',
  spellblade: 'Spellblade (Wandblade / Tomeblade / Staffblade / Catalyst Maul)',
  magic: 'Wand, Staff, or Sceptre',
  staff: 'Staff (2H)',
  sceptre: 'Sceptre (Summoner)',
  magic_or_sceptre: 'Sceptre, Wand, or Staff',
  shield: 'Shield (Off-Hand)',
  melee_or_shield: 'Melee Weapon or Shield',
  blade_or_bow: 'Blade, Bow, or Crossbow',
  bow_or_shortsword: 'Bow, Crossbow, Dagger, or Shortsword',
  magic_or_blade: 'Wand, Staff, Sceptre, Spellblade, or Blade'
};

const DAGGER_BASES = new Set(['dagger', 'stiletto', 'kris', 'kukri']);
const SCIMITAR_BASES = new Set(['scimitar', 'cutlass']);
const CROSSBOW_BASES = new Set(['hand_crossbow', 'heavy_crossbow', 'repeater_crossbow']);
const GUNBLADE_BASES = new Set(['pistolblade', 'rifleblade', 'shotgunblade']);
const SPELLBLADE_BASES = new Set(['wandblade', 'tomeblade', 'staffblade', 'catalyst_maul']);
const MELEE_BASES = new Set(['shortsword', 'sword', 'longsword', 'greatsword', 'katana', 'hammer', 'dagger', 'stiletto', 'kris', 'kukri', 'scimitar', 'cutlass', 'pistolblade', 'rifleblade', 'shotgunblade', 'wandblade', 'tomeblade', 'staffblade', 'catalyst_maul']);
const BLADE_BASES = new Set(['shortsword', 'sword', 'longsword', 'greatsword', 'katana', 'dagger', 'stiletto', 'kris', 'kukri', 'scimitar', 'cutlass', 'pistolblade', 'rifleblade', 'shotgunblade', 'wandblade', 'tomeblade', 'staffblade']);
const ONEHAND_BLADES = new Set(['shortsword', 'sword', 'katana', 'dagger', 'stiletto', 'kris', 'kukri', 'scimitar', 'cutlass', 'pistolblade', 'wandblade']);
const TWOHAND_MELEE = new Set(['longsword', 'greatsword', 'hammer', 'rifleblade', 'shotgunblade', 'tomeblade', 'staffblade', 'catalyst_maul']);
const BOW_BASES = new Set(['shortbow', 'bow', 'heavybow', 'hand_crossbow', 'heavy_crossbow', 'repeater_crossbow']);
const SCEPTRE_BASES = new Set(['sceptre_bone', 'sceptre_prism', 'sceptre_storm', 'sceptre_tallow', 'sceptre_hollow']);
const MAGIC_BASES = new Set(['wand', 'staff', 'sceptre_bone', 'sceptre_prism', 'sceptre_storm', 'sceptre_tallow', 'sceptre_hollow', 'wandblade', 'tomeblade', 'staffblade', 'catalyst_maul']);

export function checkSkillWeapon(
  weaponReq: WeaponReqId,
  mainBase?: string | null,
  offBase?: string | null
): { ok: boolean; reason: string } {
  const m = mainBase || '';
  const o = offBase || '';
  let ok = false;
  switch (weaponReq) {
    case 'melee':
      ok = MELEE_BASES.has(m);
      break;
    case 'blade':
      ok = BLADE_BASES.has(m);
      break;
    case 'onehand_blade':
      ok = ONEHAND_BLADES.has(m);
      break;
    case 'twohand_melee':
      ok = TWOHAND_MELEE.has(m);
      break;
    case 'bow':
      ok = BOW_BASES.has(m);
      break;
    case 'dagger':
      ok = DAGGER_BASES.has(m);
      break;
    case 'scimitar':
      ok = SCIMITAR_BASES.has(m);
      break;
    case 'crossbow':
      ok = CROSSBOW_BASES.has(m);
      break;
    case 'dagger_or_scimitar':
      ok = DAGGER_BASES.has(m) || SCIMITAR_BASES.has(m);
      break;
    case 'bow_or_crossbow':
      ok = BOW_BASES.has(m) || CROSSBOW_BASES.has(m);
      break;
    case 'gunblade':
      ok = GUNBLADE_BASES.has(m);
      break;
    case 'spellblade':
      ok = SPELLBLADE_BASES.has(m);
      break;
    case 'magic':
      ok = MAGIC_BASES.has(m);
      break;
    case 'staff':
      ok = m === 'staff';
      break;
    case 'sceptre':
      ok = SCEPTRE_BASES.has(m);
      break;
    case 'magic_or_sceptre':
      ok = MAGIC_BASES.has(m) || SCEPTRE_BASES.has(m);
      break;
    case 'shield':
      ok = o === 'shield';
      break;
    case 'melee_or_shield':
      ok = MELEE_BASES.has(m) || o === 'shield';
      break;
    case 'blade_or_bow':
      ok = BLADE_BASES.has(m) || BOW_BASES.has(m);
      break;
    case 'bow_or_shortsword':
      ok = BOW_BASES.has(m) || m === 'shortsword' || DAGGER_BASES.has(m);
      break;
    case 'magic_or_blade':
      ok = MAGIC_BASES.has(m) || BLADE_BASES.has(m);
      break;
  }
  return {
    ok,
    reason: ok ? WEAPON_REQ_LABELS[weaponReq] : `Requires ${WEAPON_REQ_LABELS[weaponReq]}`
  };
}

export const SKILL_TIER_COLORS: Record<1 | 2 | 3 | 4, string> = {
  1: '#eef0f7',
  2: '#7fa8ff',
  3: '#d9a8ff',
  4: '#f2c14e'
};

export const SKILLS_DATA: Record<string, SkillDef> = {
  // === TIER 1 — RELIABLE CORE WORKHORSES (Lv 1–8) ===
  cleave: {
    id: 'cleave',
    name: 'Whirlwind Cleave',
    tier: 1,
    req: 1,
    cost: 3,
    cd: 4.2,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'aoe', 'phys', 'strike'],
    color: '#f2c14e',
    desc: 'Spin and slash all nearby foes 3 times for 85% weapon damage each.',
    synergyNote: 'Fast, dependable melee AoE. Scales strongly with Multistrike, Expanded Area, or Brutality.'
  },
  volley: {
    id: 'volley',
    name: 'Shadow Volley',
    tier: 1,
    req: 1,
    cost: 3,
    cd: 4.2,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'phys'],
    color: '#a8f288',
    desc: 'Fire a fan of 5 piercing bolts dealing 75% weapon damage each.',
    synergyNote: 'Snappy bow fan with low cooldown. Pairs cleanly with Multiple Projectiles, Chain, or Added Cold.'
  },
  nova: {
    id: 'nova',
    name: 'Arcane Nova',
    tier: 1,
    req: 1,
    cost: 3,
    cd: 4.8,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'cold', 'elem'],
    color: '#7fe0ff',
    desc: 'Release a frost-arcane ring dealing 160% elemental damage and Chilling/Freezing foes.',
    synergyNote: 'Instant defensive freeze ring. Sets up Hex Detonation and scales with Spell Echo or Concentrated Effect.'
  },
  shield_bash: {
    id: 'shield_bash',
    name: 'Aegis Slam',
    tier: 1,
    req: 4,
    cost: 4,
    cd: 4.8,
    kind: 'melee',
    weaponReq: 'shield',
    tags: ['melee', 'aoe', 'phys', 'stun'],
    color: '#8fb4ff',
    desc: 'Charge and slam your shield for 100% dmg + modest Armor bonus (max +22%), stunning non-bosses for 1.3s.',
    synergyNote: 'Reliable shield opener with stun utility and modest Armor scaling.'
  },
  warcry: {
    id: 'warcry',
    name: 'War Cry',
    tier: 1,
    req: 5,
    cost: 5,
    cd: 10.5,
    kind: 'buff',
    weaponReq: 'melee_or_shield',
    tags: ['melee', 'aoe', 'buff'],
    color: '#ff9a47',
    desc: 'Roar for +35% damage and +20 armor for 6s, knocking back close foes.',
    synergyNote: 'Reliable melee buff with knockback breathing room. Benefits from Swift Alacrity.'
  },
  frost_lance: {
    id: 'frost_lance',
    name: 'Glacial Lance',
    tier: 1,
    req: 6,
    cost: 5,
    cd: 3.4,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'projectile', 'cold', 'elem'],
    color: '#bdefff',
    desc: 'Hurl a fast piercing ice spear (145% dmg) that shatters Chilled/Frozen foes in a frost burst.',
    synergyNote: 'Low-cooldown sniper spell. Shatters crowd-controlled targets; great with Multiple Projectiles or Chain.'
  },
  puncture: {
    id: 'puncture',
    name: 'Rend Arrow',
    tier: 1,
    req: 7,
    cost: 5,
    cd: 3.6,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'phys', 'dot'],
    color: '#ff7a6b',
    desc: 'Launch a barbed arrow (155% dmg) inflicting deep bleed/poison; deals +55% from afar.',
    synergyNote: 'Single-target kiting specialist with short cooldown. Huge with Piercing, Brutality, or Culling Strike.'
  },
  dash: {
    id: 'dash',
    name: 'Phantom Dash',
    tier: 1,
    req: 8,
    cost: 6,
    cd: 3.8,
    kind: 'move',
    weaponReq: 'blade_or_bow',
    tags: ['melee', 'move', 'crit', 'aoe'],
    color: '#d9a8ff',
    desc: 'Wall-safe teleport forward (0.55s invuln), leaving glowing afterimages and detonating BOTH departure & arrival shockwaves for 235% guaranteed crit!',
    synergyNote: 'Snappy mobility + dual-detonation crit burst. Links well with Critical Strikes or Added Chaos.'
  },

  // === TIER 2 — TACTICAL SPECIALISTS & AILMENT ENABLERS (Lv 12–24) ===
  trap: {
    id: 'trap',
    name: 'Venom Trap',
    tier: 2,
    req: 12,
    cost: 12,
    cd: 7.5,
    kind: 'venom',
    weaponReq: 'bow_or_shortsword',
    tags: ['trap', 'aoe', 'chaos', 'dot'],
    color: '#8ee05a',
    desc: 'Drop a toxic cloud that rapidly Poisons, Withers, and slows enemies inside for 5s.',
    synergyNote: 'Area denial & ailment stacker. Primes targets for Hex Detonation and Elemental Convergence.'
  },
  meteor: {
    id: 'meteor',
    name: 'Meteor Strike',
    tier: 2,
    req: 16,
    cost: 15,
    cd: 8.8,
    kind: 'fire',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'fire', 'elem'],
    color: '#ff7a3d',
    desc: 'Call a fiery meteor onto your aimed target for 275% damage + heavy Burn.',
    synergyNote: 'Slower cooldown nuke. Devastating with Concentrated Effect, Spell Echo, or Added Fire.'
  },
  earthshatter: {
    id: 'earthshatter',
    name: 'Earthshatter',
    tier: 2,
    req: 18,
    cost: 16,
    cd: 6.8,
    kind: 'melee',
    weaponReq: 'twohand_melee',
    tags: ['melee', 'aoe', 'phys', 'fire'],
    color: '#ff9a47',
    desc: 'Slam the ground to erupt 3 cascading tectonic spikes (130% dmg each) along your aim line.',
    synergyNote: 'Forward linear control for 2H weapons. Multi-hit spikes shred bosses with Expanded Area or Multistrike.'
  },
  siphon: {
    id: 'siphon',
    name: 'Siphon Pulse',
    tier: 2,
    req: 20,
    cost: 16,
    cd: 8.2,
    kind: 'blood',
    weaponReq: 'magic_or_blade',
    tags: ['spell', 'aoe', 'chaos', 'blood'],
    color: '#ff5d7a',
    desc: 'Drain nearby foes with a Chaos-blood nova for 170% damage, healing 25% of damage dealt.',
    synergyNote: 'Hybrid sustain nova. Scales with Chaos/Added supports and keeps Glass/Blood Tithe builds alive.'
  },
  ricochet: {
    id: 'ricochet',
    name: 'Storm Ricochet',
    tier: 2,
    req: 22,
    cost: 18,
    cd: 5.4,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'light', 'chain'],
    color: '#ffe066',
    desc: 'Fire a crackling arrow (125% dmg) that bounces between up to 4 foes, gaining +18% dmg per bounce.',
    synergyNote: 'Outperforms Shadow Volley in clustered rooms, weaker vs lone bosses unless linked with Chain/Added Light.'
  },
  blight_orb: {
    id: 'blight_orb',
    name: 'Chaos Orb',
    tier: 2,
    req: 24,
    cost: 19,
    cd: 6.0,
    kind: 'chaos',
    weaponReq: 'magic',
    tags: ['spell', 'projectile', 'chaos', 'dot', 'aoe'],
    color: '#e056fd',
    desc: 'Launch a slow pulsing Chaos sphere that repeatedly hits foes and inflicts Wither (+18% dmg taken).',
    synergyNote: 'Premier debuff & Chaos DoT setup. Amplifies all follow-up hits and scales with Multiple Projectiles.'
  },

  // === TIER 3 — HIGH-SYNERGY BUILD DEFINERS (Lv 25–40) ===
  tempest: {
    id: 'tempest',
    name: 'Tempest Call',
    tier: 3,
    req: 25,
    cost: 22,
    cd: 9.2,
    kind: 'storm',
    weaponReq: 'magic',
    tags: ['spell', 'chain', 'light', 'elem'],
    color: '#d9a8ff',
    desc: 'Strike up to 5 enemies with chained lightning for 205% elemental damage and Shock.',
    synergyNote: 'Auto-targeting lightning clear. Shines against Chilled foes (Superconduct) and with Spell Echo.'
  },
  blade_flurry: {
    id: 'blade_flurry',
    name: 'Crimson Flurry',
    tier: 3,
    req: 32,
    cost: 25,
    cd: 5.2,
    kind: 'melee',
    weaponReq: 'onehand_blade',
    tags: ['melee', 'strike', 'phys', 'crit'],
    color: '#ff5d6c',
    desc: 'Unleash 5 rapid aimed thrusts (88% dmg each). Every critical hit refunds 0.55s of cooldown.',
    synergyNote: 'Fast high-DPS 1H combo finisher that rewards critical strike stacking!'
  },
  rain_of_arrows: {
    id: 'rain_of_arrows',
    name: 'Arrow Tempest',
    tier: 3,
    req: 36,
    cost: 27,
    cd: 8.0,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'aoe', 'projectile', 'elem'],
    color: '#7fe0ff',
    desc: 'Rain 9 arrows onto your aimed target zone (62% dmg each), bypassing ground obstacles.',
    synergyNote: 'Massive hit count in one area — explosive synergy with Added Fire/Cold/Chaos and Concentrated Effect.'
  },
  hexblast: {
    id: 'hexblast',
    name: 'Hex Detonation',
    tier: 3,
    req: 40,
    cost: 30,
    cd: 6.4,
    kind: 'chaos',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'chaos', 'elem'],
    color: '#e056fd',
    desc: 'Detonate active ailments (Burn/Chill/Poison/Wither/Shock) in a Chaos blast: 115% base +55% MORE dmg per ailment!',
    synergyNote: 'Modest on its own — monstrous payoff when paired with Venom Trap, Arcane Nova, Chaos Orb, or Elemental Supports.'
  },

  // === TIER 4 — APEX MASTERIES (Lv 52–64) ===
  cataclysm: {
    id: 'cataclysm',
    name: 'Sundering Cataclysm',
    tier: 4,
    req: 52,
    cost: 36,
    cd: 8.0,
    kind: 'melee',
    weaponReq: 'twohand_melee',
    tags: ['melee', 'aoe', 'fire', 'phys'],
    color: '#ff6b3d',
    desc: 'Vault forward and smash the earth for 440% dmg (scaled cleanly by Strength up to +140%), igniting twin molten shockwaves.',
    synergyNote: 'True Tier-4 2H titan smash — devastating single-hit burst paired with Fire & Strength scaling.'
  },
  astral_barrage: {
    id: 'astral_barrage',
    name: 'Astral Barrage',
    tier: 4,
    req: 58,
    cost: 40,
    cd: 9.0,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'chaos', 'crit'],
    color: '#f368e0',
    desc: 'Fire 6 converging star-forged arrows (88% dmg, +75% crit dmg). Crits trigger a 70% Chaos pulse.',
    synergyNote: 'Slower cadence than Shadow Volley, engineered for endgame Crit + Chaos bow specialists.'
  },
  void_singularity: {
    id: 'void_singularity',
    name: 'Entropy Singularity',
    tier: 4,
    req: 64,
    cost: 45,
    cd: 12.0,
    kind: 'chaos',
    weaponReq: 'staff',
    tags: ['spell', 'aoe', 'chaos', 'elem'],
    color: '#c98aff',
    desc: 'Conjure a gravity well at aim point that pulls foes inward and erupts in 3 escalating Chaos pulses.',
    synergyNote: 'Staff-only apex spell. Grouping enemies unlocks absurd combos with Spell Echo, Expanded Area, and Hex Detonation.'
  },
  // === EXPANDED SKILLS ACROSS TIERS ===
  cyclone_slash: {
    id: 'cyclone_slash',
    name: 'Gale Cyclone',
    tier: 2,
    req: 15,
    cost: 14,
    cd: 5.5,
    kind: 'melee',
    weaponReq: 'blade',
    tags: ['melee', 'aoe', 'phys', 'move', 'strike'],
    color: '#7fe0ff',
    desc: 'Surge forward in a slicing vortex hitting enemies 4 times for 72% damage along your path.',
    synergyNote: 'Blends mobility and multi-hit melee cleaving. Shreds packs with Multistrike, Life Gain on Hit, or Ruthless.'
  },
  searing_lance: {
    id: 'searing_lance',
    name: 'Cinder Javelin',
    tier: 2,
    req: 19,
    cost: 16,
    cd: 4.6,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'fire', 'elem'],
    color: '#ff7a3d',
    desc: 'Fire a blazing piercing arrow (175% Fire dmg) that ignites and leaves a burning blast behind.',
    synergyNote: 'High-impact elemental bow shot. Combos explosively with Immolate, Multiple Projectiles, and Fork.'
  },
  frost_comet: {
    id: 'frost_comet',
    name: 'Glacial Comet',
    tier: 3,
    req: 34,
    cost: 26,
    cd: 8.4,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'cold', 'elem'],
    color: '#bdefff',
    desc: 'Drop a colossal prism comet onto your aim point for 310% Cold damage, freezing non-bosses solid.',
    synergyNote: 'Massive burst spell with Hypothermia, Spell Echo, and Concentrated Effect.'
  },
  venom_barrage: {
    id: 'venom_barrage',
    name: 'Viper Hail',
    tier: 3,
    req: 30,
    cost: 24,
    cd: 5.8,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'chaos', 'dot'],
    color: '#8ee05a',
    desc: 'Loose 7 venom-drenched arrows (64% dmg each) applying stacked Poison and Wither.',
    synergyNote: 'Best-in-slot poison ramp skill. Insane with Deadly Ailments, Void Manipulation, and Fork.'
  },
  aegis_bastion: {
    id: 'aegis_bastion',
    name: 'Iron Bastion Pulse',
    tier: 3,
    req: 28,
    cost: 24,
    cd: 9.0,
    kind: 'melee',
    weaponReq: 'shield',
    tags: ['melee', 'aoe', 'phys', 'buff', 'stun'],
    color: '#60a5fa',
    desc: 'Unleash a shockwave (105% + modest Armor bonus, max +22%) and fortify yourself with +35% DR for 4s.',
    synergyNote: 'Defensive fortify shockwave for shield juggernauts.'
  },
  solar_beam: {
    id: 'solar_beam',
    name: 'Prism Ray',
    tier: 4,
    req: 54,
    cost: 38,
    cd: 8.6,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'projectile', 'fire', 'light', 'elem'],
    color: '#ffe066',
    desc: 'Fire a piercing beam of concentrated Glass-Rain light dealing 3 rapid hits of 135% Elemental damage.',
    synergyNote: 'Line-clearing beam that procs Burn & Shock simultaneously. Loves Elemental Focus, Empower, and Arcane Surge.'
  },
  reaper_scythe: {
    id: 'reaper_scythe',
    name: 'Crimson Harvest',
    tier: 4,
    req: 56,
    cost: 40,
    cd: 9.4,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'aoe', 'blood', 'chaos', 'crit'],
    color: '#ff4d79',
    desc: 'Sweep a massive blood-chaos crescent (245% dmg, +60% crit dmg) executing foes below 18% HP and healing 18% Life.',
    synergyNote: 'Endgame melee finisher that scales with Crit, Chaos, and Leech supports.'
  },
  // === 12 NEW EXPANSION SKILLS ACROSS ALL WEAPON TYPES ===
  frost_shot: {
    id: 'frost_shot',
    name: 'Rime Shot',
    tier: 1,
    req: 5,
    cost: 4,
    cd: 3.8,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'cold', 'elem', 'aoe'],
    color: '#7fe0ff',
    desc: 'Fire a chilled arrow (135% dmg) that bursts into a frost cone behind its target, Chilling foes.',
    synergyNote: 'Early cold bow workhorse. Combos cleanly with Hypothermia, Pierce, and Multiple Projectiles.'
  },
  chain_frost: {
    id: 'chain_frost',
    name: 'Shatter Shards',
    tier: 1,
    req: 7,
    cost: 5,
    cd: 3.6,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'projectile', 'cold', 'chain', 'elem'],
    color: '#bdefff',
    desc: 'Fire 3 crystalline frost shards (85% dmg each) that bounce between Chilled targets.',
    synergyNote: 'Fast clear spell with natural bounces; scales with Chaining Arc and Spell Echo.'
  },
  molten_slam: {
    id: 'molten_slam',
    name: 'Molten Strike',
    tier: 2,
    req: 14,
    cost: 14,
    cd: 5.2,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'projectile', 'fire', 'aoe', 'elem'],
    color: '#ff7a3d',
    desc: 'Smash forward for 145% melee Fire dmg and erupt 5 magma orbs (65% each) raining around you.',
    synergyNote: 'Hybrid Melee + Projectile + AoE skill! Benefits from BOTH Multistrike and Multiple Projectiles!'
  },
  blade_vortex: {
    id: 'blade_vortex',
    name: 'Whirling Blades',
    tier: 2,
    req: 17,
    cost: 15,
    cd: 6.2,
    kind: 'melee',
    weaponReq: 'blade',
    tags: ['melee', 'aoe', 'phys', 'crit', 'strike'],
    color: '#eef0f7',
    desc: 'Conjure a razor storm around you hitting nearby enemies 6 times for 58% dmg with +25% crit chance.',
    synergyNote: 'High hit-frequency blade blender. Insane with Culling Strike, Life Gain on Hit, and Brutality.'
  },
  piercing_snipe: {
    id: 'piercing_snipe',
    name: 'Railbolt Snipe',
    tier: 2,
    req: 21,
    cost: 17,
    cd: 5.0,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'phys', 'crit'],
    color: '#ffe066',
    desc: 'Loose an ultra-fast piercing rail arrow (240% dmg, +45% crit dmg) through every enemy in line.',
    synergyNote: 'Pure single-line sniper bolt. Devastating on bosses with Lethal Precision and Vicious Projectiles.'
  },
  arc_nova: {
    id: 'arc_nova',
    name: 'Ball Lightning',
    tier: 2,
    req: 23,
    cost: 18,
    cd: 5.6,
    kind: 'storm',
    weaponReq: 'magic',
    tags: ['spell', 'projectile', 'light', 'aoe', 'elem'],
    color: '#ffe066',
    desc: 'Launch a slow drifting lightning sphere that zaps nearby foes 5 times (62% each) and Shocks.',
    synergyNote: 'Multi-hit lightning projectile. Scales wildly with Expanded Area, Multiple Projectiles, and Overcharge.'
  },
  titan_leap: {
    id: 'titan_leap',
    name: 'Titan Leap Slam',
    tier: 3,
    req: 29,
    cost: 24,
    cd: 4.6,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'move', 'aoe', 'phys', 'stun'],
    color: '#ff9a47',
    desc: 'Wall-safe heroic vault (0.42s invuln) crashing down in a Solar Pillar for 290% dmg, Sundering armor, stunning non-bosses & unleashing seismic shockwaves!',
    synergyNote: 'Gap-closer + colossal AoE slam. Links cleanly with Ruthless, Momentum, and Expanded Area.'
  },
  splitting_steel: {
    id: 'splitting_steel',
    name: 'Shattersteel Volley',
    tier: 3,
    req: 33,
    cost: 26,
    cd: 5.8,
    kind: 'bow',
    weaponReq: 'blade_or_bow',
    tags: ['bow', 'projectile', 'phys', 'aoe'],
    color: '#cfd6eb',
    desc: 'Hurl a heavy steel lance (165% dmg) that shatters on impact into 6 razor splinters (65% each).',
    synergyNote: 'Works with Swords OR Bows! Combos with Fork, Brutality, and Awakened Multishot.'
  },
  plague_surge: {
    id: 'plague_surge',
    name: 'Blight Cascade',
    tier: 3,
    req: 37,
    cost: 28,
    cd: 7.2,
    kind: 'chaos',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'chaos', 'dot'],
    color: '#a3e635',
    desc: 'Unleash 4 cascading waves of venomous Chaos (105% each), stacking Poison and Wither across the room.',
    synergyNote: 'Premier endgame DoT wave clear. Primes whole rooms for Hex Detonation.'
  },
  judgment_cleave: {
    id: 'judgment_cleave',
    name: 'Sovereign Verdict',
    tier: 4,
    req: 55,
    cost: 40,
    cd: 7.0,
    kind: 'melee',
    weaponReq: 'twohand_melee',
    tags: ['melee', 'aoe', 'fire', 'light', 'crit'],
    color: '#ffe066',
    desc: 'Call down a titanic radiant greatsword arc for 480% dmg + twin lightning-fire fissures.',
    synergyNote: '2H apex nuke. Scales with Elemental Focus, Multistrike, and Empower.'
  },
  eclipse_volley: {
    id: 'eclipse_volley',
    name: 'Eclipse Arrowstorm',
    tier: 4,
    req: 60,
    cost: 42,
    cd: 9.2,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'cold', 'chaos', 'crit'],
    color: '#c98aff',
    desc: 'Fire 8 eclipse arrows (92% dmg each) that pierce, Chill, Wither, and detonate on crit.',
    synergyNote: 'Ultimate endgame bow barrage. Combines Cold & Chaos scaling with Awakened Multishot.'
  },
  supernova: {
    id: 'supernova',
    name: 'Cistern Supernova',
    tier: 4,
    req: 66,
    cost: 46,
    cd: 7.8,
    kind: 'magic',
    weaponReq: 'staff',
    tags: ['spell', 'aoe', 'fire', 'cold', 'light', 'elem'],
    color: '#ff9a47',
    desc: 'Detonate a tri-elemental star (520% dmg) applying Burn, Freeze-Chill, and Shock across a massive radius.',
    synergyNote: 'Staff apex catastrophe. Guaranteed triple-ailment setup for Hex Detonation and Elemental Focus.'
  },
  // === 8 SUMMONER ACTIVE SKILLS (SCEPTRE / ESSENCE SYNERGY) ===
  summon_swarm: {
    id: 'summon_swarm',
    name: 'Soul Swarm',
    tier: 1,
    req: 1,
    cost: 3,
    cd: 4.5,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'spell', 'projectile', 'chaos'],
    color: '#c98aff',
    desc: 'Unleash 4 spectral skulls that home in on foes (88% dmg each) and rally your minions to attack.',
    synergyNote: 'Core Sceptre opener. Links with Multiple Projectiles, Minion Fury, and Added Chaos.'
  },
  convocation: {
    id: 'convocation',
    name: 'Convocation Pulse',
    tier: 1,
    req: 4,
    cost: 4,
    cd: 6.2,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'aoe', 'buff', 'elem'],
    color: '#7fe0ff',
    desc: 'Recall all active minions to your side, empowering them with +30% Haste & +20% Crit for 4s, restoring 25% Energy Shield, and blasting foes for 155% dmg.',
    synergyNote: 'Instant minion reposition, frenzy burst, and Energy Shield top-off.'
  },
  bone_offering: {
    id: 'bone_offering',
    name: 'Bone Offering',
    tier: 2,
    req: 14,
    cost: 14,
    cd: 8.5,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'buff', 'aoe', 'phys'],
    color: '#e8eef5',
    desc: 'Empower yourself and all minions for 6s: +40% Minion Attack Speed, +35% Minion Damage & +15% Evade.',
    synergyNote: 'Massive burst steroid for minion armies. Links cleanly with Swift Alacrity & Minion Frenzy.'
  },
  minion_detonate: {
    id: 'minion_detonate',
    name: 'Soul Detonation',
    tier: 2,
    req: 20,
    cost: 16,
    cd: 6.6,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'aoe', 'fire', 'chaos'],
    color: '#ff7a3d',
    desc: 'Each active minion releases a 145% Fire-Chaos nova around itself without dying, Igniting & Withering foes.',
    synergyNote: 'Scales linearly with your total minion count! Monstrous with Expanded Area and Immolation Core.'
  },
  spirit_chains: {
    id: 'spirit_chains',
    name: 'Tether of Torment',
    tier: 2,
    req: 24,
    cost: 18,
    cd: 6.0,
    kind: 'minion',
    weaponReq: 'magic_or_sceptre',
    tags: ['minion', 'spell', 'chain', 'chaos', 'dot'],
    color: '#e056fd',
    desc: 'Lash up to 5 enemies with soul chains (165% Chaos dmg), Withering them so minions deal +35% extra damage.',
    synergyNote: 'Amplifies all minion hits against bosses. Great with Chaining Arc and Deadly Ailments.'
  },
  spectral_legion: {
    id: 'spectral_legion',
    name: 'Spectral Legion',
    tier: 3,
    req: 34,
    cost: 26,
    cd: 10.2,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'aoe', 'cold', 'chaos'],
    color: '#7fe0ff',
    desc: 'Call 6 temporary phantom lancers to charge across the arena dealing 125% Cold-Chaos dmg each.',
    synergyNote: 'Room-wide summon cavalry charge. Scales with Minion Damage, Expanded Area, and Spell Echo.'
  },
  abyssal_choir: {
    id: 'abyssal_choir',
    name: 'Choir of the Cistern',
    tier: 3,
    req: 42,
    cost: 30,
    cd: 8.8,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'spell', 'aoe', 'light', 'elem'],
    color: '#ffe066',
    desc: 'Every active minion fires a converging lightning beam at your target (115% per minion) and Shocks.',
    synergyNote: 'Focused boss-melter for large Essence minion armies.'
  },
  sovereign_apotheosis: {
    id: 'sovereign_apotheosis',
    name: 'Hollow Apotheosis',
    tier: 4,
    req: 58,
    cost: 42,
    cd: 12.5,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'aoe', 'chaos', 'buff', 'crit'],
    color: '#e056fd',
    desc: 'Overcharge all minions into Abyssal forms for 7s (+75% Dmg, +45% Crit) and detonate a 320% Chaos Nova.',
    synergyNote: 'Ultimate Summoner capstone. Pairs with Awakened Empower and Precision Edge.'
  },
  // === 16 NEW UNIQUE ACTIVE SKILL GEMS ACROSS ALL CLASSES ===
  // --- MELEE (4) ---
  seismic_slam: {
    id: 'seismic_slam',
    name: 'Seismic Slam',
    tier: 2,
    req: 14,
    cost: 15,
    cd: 5.4,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'aoe', 'phys', 'strike'],
    color: '#ff9a47',
    desc: 'Slam the ground sending 3 jagged seismic fissures forward (155% Phys each) that erupt into aftershocks.',
    synergyNote: 'Massive ground clear. Scales with Expanded Area, Impaling Spikes, and Multistrike.'
  },
  crimson_bladestorm: {
    id: 'crimson_bladestorm',
    name: 'Crimson Bladestorm',
    tier: 2,
    req: 20,
    cost: 19,
    cd: 6.2,
    kind: 'melee',
    weaponReq: 'blade',
    tags: ['melee', 'aoe', 'phys', 'dot', 'crit'],
    color: '#ff4d6d',
    desc: 'Unleash a whirling vortex of crimson blades that surges forward, shredding foes 4 times (95% each) and inflicting heavy Bleed/Poison.',
    synergyNote: 'Incredible Cast-on-Crit & Cast-on-Ailment engine for sword duelists.'
  },
  sunder_wave: {
    id: 'sunder_wave',
    name: 'Tectonic Sunder',
    tier: 3,
    req: 34,
    cost: 28,
    cd: 7.4,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'aoe', 'phys', 'fire', 'chain'],
    color: '#ff7a3d',
    desc: 'Crack the floor with a fiery fissure (215% dmg); every hit enemy triggers a secondary shockwave blast.',
    synergyNote: 'Chain-detonates dense monster packs. Synergizes with Elemental Focus and Expanded Area.'
  },
  riposte_aegis: {
    id: 'riposte_aegis',
    name: 'Vanguard Counterstrike',
    tier: 3,
    req: 44,
    cost: 32,
    cd: 7.8,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'aoe', 'phys', 'buff'],
    color: '#ffe066',
    desc: 'Brace briefly (+35% DR for 2.5s), then unleash a golden shockwave (125% + modest Armor bonus, max +25%) that staggers surrounding foes.',
    synergyNote: 'Defensive counterstrike shockwave with heavy DR utility and restrained Armor scaling.'
  },
  // --- RANGER (4) ---
  shrapnel_barrage: {
    id: 'shrapnel_barrage',
    name: 'Shrapnel Barrage',
    tier: 1,
    req: 6,
    cost: 7,
    cd: 4.4,
    kind: 'ranged',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'phys', 'crit'],
    color: '#f2c14e',
    desc: 'Blast a tight shotgun cone of 7 razor arrows (78% each) that shred close-to-mid targets.',
    synergyNote: 'Rapid multi-hit crit generator. Amazing with Barrage Volley and Piercing.'
  },
  venom_snare: {
    id: 'venom_snare',
    name: 'Venom Snare',
    tier: 2,
    req: 18,
    cost: 18,
    cd: 5.8,
    kind: 'ranged',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'aoe', 'chaos', 'dot'],
    color: '#54d17a',
    desc: 'Fire a toxic canister that bursts into 6 venom needles (110% Chaos each), stacking heavy Poison and Chilling foes.',
    synergyNote: 'Prime Cast-on-Ailment enabler. Pairs with Blighted Decay and Multiple Projectiles.'
  },
  phantom_volley: {
    id: 'phantom_volley',
    name: 'Mirage Archer Volley',
    tier: 3,
    req: 32,
    cost: 27,
    cd: 5.8,
    kind: 'ranged',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'cold', 'crit', 'move'],
    color: '#7fe0ff',
    desc: 'Vault backward safely (0.45s invuln) while a luminous Mirage fires THREE rapid waves of 6 piercing frost arrows (135% each)!',
    synergyNote: 'Kiting masterpiece. Combines mobility, Chill, and huge multi-hit crit output.'
  },
  starfall_rain: {
    id: 'starfall_rain',
    name: 'Celestial Arrowstorm',
    tier: 4,
    req: 56,
    cost: 42,
    cd: 10.5,
    kind: 'ranged',
    weaponReq: 'bow',
    tags: ['bow', 'aoe', 'projectile', 'fire', 'light', 'elem'],
    color: '#ffe066',
    desc: 'Rain 10 blazing star-arrows from above across the arena (165% Fire-Lightning each) that Shock and Burn on impact.',
    synergyNote: 'Tier-4 Ranger screen-clear capstone. Incredible inside Cast on Crit / Cast on Evade!'
  },
  // --- MAGE (4) ---
  frostblink_nova: {
    id: 'frostblink_nova',
    name: 'Frostblink Step',
    tier: 1,
    req: 8,
    cost: 8,
    cd: 3.2,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'cold', 'elem', 'move'],
    color: '#bdefff',
    desc: 'Wall-safe teleport forward (0.45s invuln), detonating a massive 195% Glacial Nova at BOTH departure and arrival points that Chills, Freezes & applies Brittle!',
    synergyNote: 'Zippy mage teleport + instant double-nova Chill & Brittle burst.'
  },
  stormbrand: {
    id: 'stormbrand',
    name: 'Stormbrand Conduit',
    tier: 2,
    req: 22,
    cost: 20,
    cd: 6.4,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'chain', 'light', 'elem', 'crit'],
    color: '#ffe066',
    desc: 'Plant a volatile lightning brand that pulses 4 rapid chain-zaps (105% Lightning each) into up to 4 nearby foes and Shocks.',
    synergyNote: 'Relentless sustained shocks & crits. Huge synergy with Tempest Arc and Spell Echo.'
  },
  prismatic_beam: {
    id: 'prismatic_beam',
    name: 'Prismatic Ray',
    tier: 3,
    req: 36,
    cost: 29,
    cd: 7.0,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'projectile', 'fire', 'cold', 'light', 'elem'],
    color: '#d9a8ff',
    desc: 'Channel a piercing tri-elemental beam across the room (245% Fire/Cold/Light) that Burns, Chills, and Shocks every enemy hit.',
    synergyNote: 'Applies all three elemental ailments at once—unmatched for Cast on Ailment builds!'
  },
  arcane_comet: {
    id: 'arcane_comet',
    name: 'Arcane Comet',
    tier: 4,
    req: 54,
    cost: 42,
    cd: 7.2,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'fire', 'cold', 'elem', 'crit'],
    color: '#7fe0ff',
    desc: 'Call down a colossal astral comet at your target that obliterates a massive radius for 510% Cosmic Fire-Cold damage.',
    synergyNote: 'Signature Tier-4 Mage nuke. Devastating when triggered via Cast on Crit or Awakened Unleash!'
  },
  // --- SUMMONER (4) ---
  convocation_surge: {
    id: 'convocation_surge',
    name: 'Convocation Surge',
    tier: 1,
    req: 6,
    cost: 7,
    cd: 5.0,
    kind: 'minion',
    weaponReq: 'magic_or_sceptre',
    tags: ['minion', 'buff', 'aoe'],
    color: '#9bf2ea',
    desc: 'Instantly recall all active minions to your side, granting +40% Minion Haste & +28% Minion Damage for 5s, and unleashing shockwaves around them.',
    synergyNote: 'Essential tactical reposition + damage/haste surge for your Essence minion army.'
  },
  carrion_swarm: {
    id: 'carrion_swarm',
    name: 'Carrion Spirit Swarm',
    tier: 2,
    req: 18,
    cost: 18,
    cd: 5.8,
    kind: 'minion',
    weaponReq: 'magic_or_sceptre',
    tags: ['minion', 'projectile', 'chaos', 'dot'],
    color: '#c98aff',
    desc: 'Unleash 7 homing spectral bats (92% Chaos each, scaling with Minion Dmg) that Wither enemies and leech 6% life back.',
    synergyNote: 'Autonomous seeking projectiles that fuel Cast on Ailment and sustain your Summoner.'
  },
  soul_offering: {
    id: 'soul_offering',
    name: 'Sovereign Offering',
    tier: 3,
    req: 30,
    cost: 26,
    cd: 8.2,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'buff', 'aoe', 'chaos', 'crit'],
    color: '#e056fd',
    desc: 'Erect a dark conduit granting all minions +45% Damage & +35% Crit for 6s while detonating a 195% Chaos ring.',
    synergyNote: 'Core boss-phase damage multiplier for Essence retinues.'
  },
  necrotic_pillar: {
    id: 'necrotic_pillar',
    name: 'Cataclysmic Ossuary',
    tier: 4,
    req: 52,
    cost: 40,
    cd: 11.0,
    kind: 'minion',
    weaponReq: 'sceptre',
    tags: ['minion', 'spell', 'aoe', 'chaos', 'cold'],
    color: '#9bf2ea',
    desc: 'Summon 4 towering bone-void obelisks that fire converging barrages (150% each, scaling with Minion Dmg) across the arena.',
    synergyNote: 'Endgame Summoner artillery. Pairs with Awakened Sovereign Command and Spell Echo.'
  },
  // === 14 NEW THIEF (DAGGER / SCIMITAR / CROSSBOW) & EXPANSION SKILLS ===
  shadow_stab: {
    id: 'shadow_stab',
    name: 'Shadow Lunge',
    tier: 1,
    req: 1,
    cost: 6,
    cd: 3.0,
    kind: 'melee',
    weaponReq: 'dagger_or_scimitar',
    tags: ['melee', 'move', 'strike', 'crit', 'phys'],
    color: '#34d399',
    desc: 'Teleport directly behind the nearest foe (0.45s invuln) with a lethal twin cross-slash (285% dmg, +60% Crit Chance, Marks target) and evasion burst!',
    synergyNote: 'Signature Thief ambush teleport. Pairs with Ambush, Crit, and Multistrike.'
  },
  fan_of_knives: {
    id: 'fan_of_knives',
    name: 'Fan of Knives',
    tier: 1,
    req: 1,
    cost: 6,
    cd: 4.0,
    kind: 'bow',
    weaponReq: 'dagger_or_scimitar',
    tags: ['projectile', 'aoe', 'phys', 'crit', 'chaos'],
    color: '#a3e635',
    desc: 'Hurl a 7-knife crescent volley (105% dmg each) that pierces & Poisons targets.',
    synergyNote: 'Scales with Multiple Projectiles, Pierce, and Venom supports.'
  },
  scimitar_whirl: {
    id: 'scimitar_whirl',
    name: 'Corsair Crescent',
    tier: 1,
    req: 4,
    cost: 8,
    cd: 4.2,
    kind: 'melee',
    weaponReq: 'scimitar',
    tags: ['melee', 'aoe', 'phys', 'move', 'crit'],
    color: '#fbbf24',
    desc: 'Spin in a graceful twin-arc scimitar sweep (215% dmg) that launches a cutting wind-wave forward.',
    synergyNote: 'Fluid Corsair bread-and-butter clear skill.'
  },
  boltcaster_burst: {
    id: 'boltcaster_burst',
    name: 'Repeater Burst',
    tier: 1,
    req: 1,
    cost: 6,
    cd: 3.6,
    kind: 'bow',
    weaponReq: 'crossbow',
    tags: ['bow', 'projectile', 'phys', 'crit'],
    color: '#f59e0b',
    desc: 'Unload 5 rapid armor-piercing crossbow quarrels in a tight high-velocity burst (92% dmg each, 2 Pierce).',
    synergyNote: 'Excels with Piercing, Rapid Bolt, and Critical Strikes.'
  },
  smoke_bomb: {
    id: 'smoke_bomb',
    name: 'Nightshade Smoke Bomb',
    tier: 2,
    req: 10,
    cost: 16,
    cd: 6.5,
    kind: 'melee',
    weaponReq: 'blade_or_bow',
    tags: ['aoe', 'chaos', 'dot', 'buff', 'dodge' as any].filter((x) => x !== 'dodge') as SkillTag[],
    color: '#6366f1',
    desc: 'Detonate a choking shadow cloud (175% Chaos dmg, Poisons & Withers) and grant +40% Increased Evasion for 4s (1 stack).',
    synergyNote: 'Defensive & offensive Thief utility tool.'
  },
  crimson_garrote: {
    id: 'crimson_garrote',
    name: 'Viper Garrote',
    tier: 2,
    req: 14,
    cost: 18,
    cd: 5.2,
    kind: 'melee',
    weaponReq: 'dagger',
    tags: ['melee', 'strike', 'chaos', 'dot', 'blood', 'crit'],
    color: '#fb7185',
    desc: 'Twin precision dagger slashes (250% total dmg) applying deep Bleed & 4 Poison stacks.',
    synergyNote: 'Devastating boss shredder for Dagger Nightblades.'
  },
  explosive_quarrel: {
    id: 'explosive_quarrel',
    name: 'Shrapnel Quarrel',
    tier: 2,
    req: 16,
    cost: 19,
    cd: 5.0,
    kind: 'bow',
    weaponReq: 'crossbow',
    tags: ['bow', 'projectile', 'aoe', 'fire', 'elem'],
    color: '#ff7a3d',
    desc: 'Fire a heavy alchemical bolt (170% dmg) that detonates into a blazing shrapnel cone (220% Fire AoE).',
    synergyNote: 'Pairs with Combustion, AoE, and Multiple Projectiles.'
  },
  corsair_riposte: {
    id: 'corsair_riposte',
    name: 'Tempest Riposte',
    tier: 2,
    req: 18,
    cost: 20,
    cd: 5.5,
    kind: 'melee',
    weaponReq: 'scimitar',
    tags: ['melee', 'strike', 'light', 'elem', 'crit', 'chain'],
    color: '#38bdf8',
    desc: 'Dash-parry through enemies, unleashing 3 arcing storm-steel slashes (145% Lightning dmg each) that chain.',
    synergyNote: 'High-tempo Corsair duelist counter-strike.'
  },
  phantom_blades: {
    id: 'phantom_blades',
    name: 'Phantom Dance',
    tier: 3,
    req: 28,
    cost: 28,
    cd: 7.4,
    kind: 'melee',
    weaponReq: 'dagger_or_scimitar',
    tags: ['melee', 'aoe', 'projectile', 'crit', 'chaos'],
    color: '#10b981',
    desc: 'Summon a swirling ring of 10 spectral daggers that orbit and launch outward into foes (135% dmg each, high Crit).',
    synergyNote: 'Signature Tier 3 Nightblade burst.'
  },
  siege_railbolt: {
    id: 'siege_railbolt',
    name: 'Cistern Rail-Bolt',
    tier: 3,
    req: 32,
    cost: 30,
    cd: 7.0,
    kind: 'bow',
    weaponReq: 'crossbow',
    tags: ['bow', 'projectile', 'light', 'elem', 'crit'],
    color: '#fde047',
    desc: 'Overcharge your crossbow to fire a piercing hypersonic lightning lance (360% dmg, pierces all foes, Shocks).',
    synergyNote: 'Massive single-line Arbalest boss cannon.'
  },
  shadow_clone_barrage: {
    id: 'shadow_clone_barrage',
    name: 'Mirage Execution',
    tier: 4,
    req: 46,
    cost: 42,
    cd: 9.5,
    kind: 'melee',
    weaponReq: 'dagger_or_scimitar',
    tags: ['melee', 'aoe', 'crit', 'chaos', 'move'],
    color: '#2dd4bf',
    desc: 'Three shadow decoys converge on your target zone for 4 consecutive critical strikes (145% dmg each, executes low HP).',
    synergyNote: 'Apex Thief finisher.'
  },
  ballista_barrage: {
    id: 'ballista_barrage',
    name: 'Skybreaker Volley',
    tier: 4,
    req: 48,
    cost: 42,
    cd: 9.2,
    kind: 'bow',
    weaponReq: 'crossbow',
    tags: ['bow', 'projectile', 'aoe', 'phys', 'fire', 'crit'],
    color: '#ff9a47',
    desc: 'Unleash 9 explosive siege bolts in a sweeping barrage (130% dmg each, piercing & igniting the whole lane).',
    synergyNote: 'Endgame Arbalest screen-clearer.'
  },
  sunder_quake: {
    id: 'sunder_quake',
    name: 'Tectonic Sunder',
    tier: 2,
    req: 16,
    cost: 19,
    cd: 5.4,
    kind: 'melee',
    weaponReq: 'twohand_melee',
    tags: ['melee', 'aoe', 'phys', 'stun'],
    color: '#f97316',
    desc: 'Crack the ground forward with 4 cascading stone fissures (160% Phys dmg each, brief Stun).',
    synergyNote: 'Heavy Warrior ground-wave crusher.'
  },
  prismatic_nova: {
    id: 'prismatic_nova',
    name: 'Prism Nova',
    tier: 3,
    req: 30,
    cost: 29,
    cd: 7.2,
    kind: 'spell',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'fire', 'cold', 'light', 'elem'],
    color: '#f472b6',
    desc: 'Detonate 3 concentric rings of Fire, Frost, and Lightning (135% dmg each) applying Burn, Chill, and Shock.',
    synergyNote: 'Triggers Elemental Convergence instantly.'
  },
  // === LAYERED SKILL COMBO SETUPS & FINISHERS ===
  sunder_uppercut: {
    id: 'sunder_uppercut',
    name: 'Sundering Uppercut',
    tier: 1,
    req: 4,
    cost: 4,
    cd: 3.6,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'phys', 'strike', 'stun'],
    color: '#fb923c',
    desc: 'Rising heavy strike (135% Phys) that inflicts SUNDERED ARMOR BREAK for 6s (+28% dmg taken & primes Finishers).',
    synergyNote: 'Combo Primer: follow with Shatterbrand Strike or Earthshatter to detonate Armor Break!'
  },
  shatterbrand_strike: {
    id: 'shatterbrand_strike',
    name: 'Shatterbrand Strike',
    tier: 2,
    req: 14,
    cost: 16,
    cd: 5.2,
    kind: 'melee',
    weaponReq: 'melee',
    tags: ['melee', 'aoe', 'phys', 'cold', 'strike'],
    color: '#38bdf8',
    desc: 'Heavy Finisher (175% dmg). Consumes BRITTLE, MARKED, or SUNDERED for +95% MORE damage and a shattering shockwave!',
    synergyNote: 'Combo Payoff: pair with Sundering Uppercut, Glacial Primer, or Perfect Parry!'
  },
  marked_shot: {
    id: 'marked_shot',
    name: 'Hunter’s Mark Shot',
    tier: 1,
    req: 4,
    cost: 4,
    cd: 3.4,
    kind: 'bow',
    weaponReq: 'bow_or_crossbow',
    tags: ['bow', 'projectile', 'phys', 'crit'],
    color: '#ffe066',
    desc: 'Swift precision shot (120% dmg) that MARKS all pierced foes for 7s (+22% dmg taken & guarantees Finisher crits).',
    synergyNote: 'Combo Primer: sets up Rupture Bolt, Piercing Snipe, or Executioner’s Finale!'
  },
  rupture_bolt: {
    id: 'rupture_bolt',
    name: 'Rupture Finisher',
    tier: 2,
    req: 16,
    cost: 17,
    cd: 5.4,
    kind: 'bow',
    weaponReq: 'bow_or_crossbow',
    tags: ['bow', 'projectile', 'aoe', 'phys', 'crit'],
    color: '#ff5d6c',
    desc: 'High-caliber bolt (165% dmg). Consumes MARKED, BRITTLE, or SUNDERED for guaranteed Crit +85% MORE damage and shrapnel nova!',
    synergyNote: 'Combo Payoff: weave after Hunter’s Mark Shot or Frost Shot for huge burst!'
  },
  glacial_primer: {
    id: 'glacial_primer',
    name: 'Glacial Primer',
    tier: 1,
    req: 5,
    cost: 5,
    cd: 3.8,
    kind: 'spell',
    weaponReq: 'magic',
    tags: ['spell', 'projectile', 'cold', 'elem'],
    color: '#7fe0ff',
    desc: 'Hurl 3 frost needles (85% Cold each) that inflict BRITTLE (+30% crit taken) and PRIMED CONDUCTIVITY for 6s.',
    synergyNote: 'Combo Primer: sets up Aether Detonate, Shatterbrand Strike, or Prism Nova!'
  },
  aether_detonate: {
    id: 'aether_detonate',
    name: 'Aether Detonate',
    tier: 2,
    req: 18,
    cost: 18,
    cd: 5.6,
    kind: 'spell',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'light', 'fire', 'elem'],
    color: '#c084fc',
    desc: 'Arcane Finisher (155% Elem). Detonates BRITTLE, PRIMED, Burn & Chill on all foes in range for +90% MORE chain blasts!',
    synergyNote: 'Combo Payoff: rewards weaving Glacial Primer or elemental ailments before detonating!'
  },
  crippling_feint: {
    id: 'crippling_feint',
    name: 'Crippling Feint',
    tier: 1,
    req: 6,
    cost: 5,
    cd: 3.2,
    kind: 'melee',
    weaponReq: 'dagger_or_scimitar',
    tags: ['melee', 'move', 'phys', 'crit'],
    color: '#f472b6',
    desc: 'Wall-safe blink-slash through enemies (225% dmg, 0.42s invuln), inflicting MARKED, BRITTLE, SUNDERED & 3 Poisons while empowering your next skill!',
    synergyNote: 'Combo Primer teleport: opens Nightblade & Duelist targets for Executioner’s Finale!'
  },
  executioners_finale: {
    id: 'executioners_finale',
    name: 'Executioner’s Finale',
    tier: 3,
    req: 28,
    cost: 26,
    cd: 5.0,
    kind: 'melee',
    weaponReq: 'blade',
    tags: ['melee', 'strike', 'crit', 'blood', 'phys'],
    color: '#ff4d79',
    desc: 'Lethal cross-slash (285% dmg). Consumes MARKED, BRITTLE, or SUNDERED for +110% MORE damage, Bleed burst & 18% Cull!',
    synergyNote: 'Combo Payoff: pairs with Crippling Feint, Sundering Uppercut, or Perfect Parry!'
  },
  blight_command: {
    id: 'blight_command',
    name: 'Blight Command',
    tier: 2,
    req: 14,
    cost: 16,
    cd: 4.8,
    kind: 'spell',
    weaponReq: 'magic_or_sceptre',
    tags: ['spell', 'minion', 'aoe', 'chaos', 'dot'],
    color: '#84cc16',
    desc: 'Mark & Sunder enemies in an area (115% Chaos), commanding all Summons to focus them for +55% bonus damage!',
    synergyNote: 'Summoner Combo Primer: follow with Soul Rend or Minion Detonate!'
  },
  soul_rend_finale: {
    id: 'soul_rend_finale',
    name: 'Soul Rend Cascade',
    tier: 3,
    req: 30,
    cost: 28,
    cd: 6.6,
    kind: 'spell',
    weaponReq: 'magic_or_sceptre',
    tags: ['spell', 'minion', 'projectile', 'chaos', 'elem'],
    color: '#e056fd',
    desc: 'Launch 3 piercing soul scythes (165% Chaos). Consumes MARKED or BRITTLE to empower minions (+25% Crit) and trigger Chaos novas!',
    synergyNote: 'Summoner/Caster Combo Payoff: huge synergy with Blight Command and Glacial Primer!'
  },
  // === 4 SIGNATURE GUNBLADE SKILLS ===
  trigger_slash: {
    id: 'trigger_slash',
    name: 'Trigger Slash',
    tier: 1,
    req: 1,
    cost: 4,
    cd: 2.6,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'melee', 'aoe', 'phys', 'fire', 'crit'],
    color: '#f59e0b',
    desc: 'Sweeping bayonet arc (195% dmg) that loads +2 Chamber immediately. If already Chambered, unleashes a point-blank Trigger Detonation (340% dmg)!',
    synergyNote: 'Gunblade Bread & Butter: rapidly charges your cylinder or detonates a primed chamber!'
  },
  recoil_vault: {
    id: 'recoil_vault',
    name: 'Recoil Vault',
    tier: 1,
    req: 6,
    cost: 6,
    cd: 3.4,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'move', 'projectile', 'aoe', 'fire'],
    color: '#ff7a3d',
    desc: 'Fire a concussive downward blast (210% Fire AoE, 0.4s invuln) that propels you across the arena, scatters shrapnel, and loads +2 Chamber!',
    synergyNote: 'Gunblade Mobility: evades boss slams while priming your Gun Form mid-air!'
  },
  salvo_overdrive: {
    id: 'salvo_overdrive',
    name: 'Salvo Overdrive',
    tier: 2,
    req: 16,
    cost: 16,
    cd: 5.2,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'projectile', 'melee', 'aoe', 'phys', 'crit'],
    color: '#fbbf24',
    desc: 'Whirl your gunblade in a 6-round bullet-blade cyclone (115% dmg × 6 hits), shredding enemy armor and locking Gun Form immediately!',
    synergyNote: 'Gunblade AoE Burst: scales with both Melee and Projectile modifiers!'
  },
  caliber_execution: {
    id: 'caliber_execution',
    name: 'Caliber Execution',
    tier: 3,
    req: 28,
    cost: 28,
    cd: 6.2,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'projectile', 'strike', 'aoe', 'fire', 'crit'],
    color: '#ef4444',
    desc: 'Channel every chamber into a devastating high-caliber Rail-Cannon blast (420% dmg, piercing all foes, +120% MORE if Chambered + 18% Cull)!',
    synergyNote: 'Gunblade Finisher: build full Chamber then pull the trigger for massive boss chunking!'
  },
  bayonet_flurry: {
    id: 'bayonet_flurry',
    name: 'Bayonet Blitz',
    tier: 1,
    req: 4,
    cost: 5,
    cd: 3.4,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'melee', 'strike', 'phys', 'crit'],
    color: '#93c5fd',
    desc: 'Dash forward with 4 rapid precision bayonet thrusts (115% dmg × 4). Every critical thrust loads +0.8 Chamber!',
    synergyNote: 'Fast melee Gunblade opener that builds full Chamber in a single combo!'
  },
  ricochet_burst: {
    id: 'ricochet_burst',
    name: 'Shrapnel Ricochet',
    tier: 2,
    req: 12,
    cost: 12,
    cd: 4.4,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'projectile', 'light', 'chain', 'crit'],
    color: '#fde047',
    desc: 'Fire 3 electrified slugs (140% dmg each) that chain across up to 4 foes, Shock targets, and charge +2 Chamber!',
    synergyNote: 'Ranged Gunblade pack-clear skill scaling with Chain, Projectile, and Lightning!'
  },
  powder_mortar: {
    id: 'powder_mortar',
    name: 'Aether Siege Mortar',
    tier: 3,
    req: 36,
    cost: 30,
    cd: 6.8,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'aoe', 'fire', 'projectile', 'elem'],
    color: '#ff7a3d',
    desc: 'Lob an explosive aether-powder shell that blasts a wide radius for 310% Fire AoE, leaves burning shrapnel, and locks Full Chamber!',
    synergyNote: 'Massive AoE bombardment + instant Gun Form reload for Shotgunblade & Rifleblade builds.'
  },
  aether_gunblade_barrage: {
    id: 'aether_gunblade_barrage',
    name: 'Sovereign Gunbreaker Finale',
    tier: 4,
    req: 54,
    cost: 40,
    cd: 8.4,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'melee', 'projectile', 'aoe', 'fire', 'light', 'crit'],
    color: '#f59e0b',
    desc: 'Surge forward in a twin cross-slash (220% × 2), lock Gun Form, and unleash a 9-round storm of piercing explosive tracers (145% × 9)!',
    synergyNote: 'Tier-4 Apex Gunblade mastery uniting melee lunge slashes with full-screen Gun Form firepower!'
  },
  // === EXPANSION ACTIVE SKILLS ACROSS EVERY WEAPON ARCHETYPE ===
  tempest_flurry: {
    id: 'tempest_flurry',
    name: 'Tempest Flurry',
    tier: 2,
    req: 14,
    cost: 12,
    manaCost: 22,
    cd: 3.8,
    kind: 'melee',
    weaponReq: 'onehand_blade',
    tags: ['melee', 'strike', 'phys', 'light', 'crit'],
    color: '#7fe0ff',
    desc: 'Unleash 5 blinding 1H blade thrusts forward (92% × 5) with +25% Skill Crit Chance and a shockwave finisher!',
    synergyNote: 'Rapid multi-hit 1H sword skill that shreds bosses and procs Mana-on-Hit rapidly.'
  },
  sovereign_riposte_slash: {
    id: 'sovereign_riposte_slash',
    name: 'Sovereign Cross-Cut',
    tier: 4,
    req: 50,
    cost: 38,
    manaCost: 42,
    cd: 6.4,
    kind: 'melee',
    weaponReq: 'onehand_blade',
    tags: ['melee', 'strike', 'aoe', 'phys', 'blood', 'crit', 'move'],
    color: '#ff4d79',
    desc: 'Dash through enemies in a gleaming crimson X-slash (340% × 2) inflicting Sunder, Bleed & 20% Cull execution!',
    synergyNote: 'Apex 1H blade dash-executioner scaling with Crit, Physical, and AoE.'
  },
  worldbreaker_quake: {
    id: 'worldbreaker_quake',
    name: 'Worldbreaker Quake',
    tier: 2,
    req: 18,
    cost: 14,
    manaCost: 26,
    cd: 4.8,
    kind: 'melee',
    weaponReq: 'twohand_melee',
    tags: ['melee', 'aoe', 'phys', 'stun', 'strike'],
    color: '#fb923c',
    desc: 'Crash your 2H weapon down (265% AoE) sending 3 advancing earth fissures forward (135% each) that Sunder & Stun!',
    synergyNote: 'Heavy 2H lane-clearing slam that shines with +8 2H skill levels and Seismic Aftershock.'
  },
  cataclysm_cleave: {
    id: 'cataclysm_cleave',
    name: 'Cataclysm Guillotine',
    tier: 4,
    req: 52,
    cost: 40,
    manaCost: 48,
    cd: 7.4,
    kind: 'melee',
    weaponReq: 'twohand_melee',
    tags: ['melee', 'aoe', 'phys', 'fire', 'crit', 'strike'],
    color: '#ff5924',
    desc: 'Colossal 2H execution arc (480% Phys+Fire AoE) with 22% Cull, massive ignite & a delayed seismic shockwave!',
    synergyNote: 'Tier-4 2H boss-melter built to scale exponentially with +Skill Levels.'
  },
  phantom_lotus: {
    id: 'phantom_lotus',
    name: 'Phantom Lotus',
    tier: 2,
    req: 16,
    cost: 13,
    manaCost: 22,
    cd: 4.2,
    kind: 'melee',
    weaponReq: 'dagger',
    tags: ['melee', 'projectile', 'chaos', 'dot', 'crit', 'move'],
    color: '#34d399',
    desc: 'Blink toward your aim and fan out 7 poisoned lotus kunai (88% × 7) that Mark and stack Venom!',
    synergyNote: 'High-hit-count Dagger ambush opener that pairs with Poison, Pierce, and Return.'
  },
  nightfall_eviscerate: {
    id: 'nightfall_eviscerate',
    name: 'Nightfall Eviscerate',
    tier: 4,
    req: 52,
    cost: 38,
    manaCost: 40,
    cd: 6.2,
    kind: 'melee',
    weaponReq: 'dagger',
    tags: ['melee', 'strike', 'chaos', 'dot', 'crit', 'move'],
    color: '#10b981',
    desc: 'Shadowstep blitz slicing 4 times (175% × 4), detonating Poison & Mark stacks in a void-emerald nova!',
    synergyNote: 'Apex Dagger finisher that converts stacked ailments into sudden critical bursts.'
  },
  sandstorm_dervish: {
    id: 'sandstorm_dervish',
    name: 'Sandstorm Dervish',
    tier: 2,
    req: 16,
    cost: 13,
    manaCost: 24,
    cd: 4.6,
    kind: 'melee',
    weaponReq: 'scimitar',
    tags: ['melee', 'aoe', 'phys', 'blood', 'move'],
    color: '#fbbf24',
    desc: 'Spin in a slicing desert gale (105% × 5 AoE), pulling nearby enemies inward and inflicting deep Bleed!',
    synergyNote: 'Vortex Scimitar whirl that clusters packs for melee leech & crit chains.'
  },
  mirage_scimitar_dance: {
    id: 'mirage_scimitar_dance',
    name: 'Mirage Crescent Waltz',
    tier: 3,
    req: 36,
    cost: 28,
    manaCost: 34,
    cd: 5.6,
    kind: 'melee',
    weaponReq: 'scimitar',
    tags: ['melee', 'projectile', 'phys', 'elem', 'crit'],
    color: '#fde047',
    desc: 'Hurl 2 golden crescent wind-blades (210% × 2) that boomerang back through foes, Sundering armor and surging Haste!',
    synergyNote: 'Mid-range Scimitar signature blending melee power with boomerang projectiles.'
  },
  starfall_barrage: {
    id: 'starfall_barrage',
    name: 'Starfall Barrage',
    tier: 2,
    req: 16,
    cost: 13,
    manaCost: 24,
    cd: 4.4,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'aoe', 'light', 'elem'],
    color: '#38bdf8',
    desc: 'Loose 6 arcing starlight arrows (102% × 6) that rain down across target zone and Shock struck foes!',
    synergyNote: 'Screen-clearing Bow volley that scales explosively with Extra Projectiles & AoE.'
  },
  horizon_piercer: {
    id: 'horizon_piercer',
    name: 'Horizon Piercer',
    tier: 4,
    req: 50,
    cost: 38,
    manaCost: 44,
    cd: 6.8,
    kind: 'bow',
    weaponReq: 'bow',
    tags: ['bow', 'projectile', 'fire', 'light', 'crit'],
    color: '#ffe066',
    desc: 'Release a hyper-condensed celestial rail-arrow (490% full-pierce crit beam) scorching every foe in its path!',
    synergyNote: 'Tier-4 Bow sniper beam engineered for massive single-target Overcrit & +8 2H skill levels.'
  },
  siege_ballista_bolt: {
    id: 'siege_ballista_bolt',
    name: 'Siege Harpoon Bolt',
    tier: 2,
    req: 16,
    cost: 13,
    manaCost: 24,
    cd: 4.5,
    kind: 'bow',
    weaponReq: 'crossbow',
    tags: ['bow', 'projectile', 'aoe', 'phys', 'stun'],
    color: '#f97316',
    desc: 'Fire a heavy iron harpoon bolt (245% Phys) that pierces, Sunders armor, and detonates into shrapnel (125% AoE)!',
    synergyNote: 'Hard-hitting Crossbow opener that primes Sunder for Combo Finisher bursts.'
  },
  thunder_repeater_storm: {
    id: 'thunder_repeater_storm',
    name: 'Voltaic Repeater Storm',
    tier: 4,
    req: 50,
    cost: 38,
    manaCost: 46,
    cd: 7.0,
    kind: 'bow',
    weaponReq: 'crossbow',
    tags: ['bow', 'projectile', 'light', 'chain', 'crit'],
    color: '#67e8f9',
    desc: 'Overclock your crossbow to unleash 10 rapid voltaic bolts (118% × 10) that Chain & Shock without draining ammo!',
    synergyNote: 'Apex Crossbow bullet-hose that pairs cleanly with Mana Leech & Chain supports.'
  },
  aether_discharge_slug: {
    id: 'aether_discharge_slug',
    name: 'Overpressure Buckshot',
    tier: 2,
    req: 18,
    cost: 14,
    manaCost: 24,
    cd: 4.4,
    kind: 'gunblade',
    weaponReq: 'gunblade',
    tags: ['gunblade', 'projectile', 'aoe', 'fire', 'light', 'move'],
    color: '#ff9a47',
    desc: 'Blast a point-blank twin-barrel buckshot cone (215% Fire+Light), vaulting back slightly and charging +3 Chamber!',
    synergyNote: 'Tactical Gunblade disengage & Chamber builder for high-tempo Gun Form loops.'
  },
  glacial_comet: {
    id: 'glacial_comet',
    name: 'Glacial Comet',
    tier: 2,
    req: 16,
    cost: 14,
    manaCost: 28,
    cd: 4.6,
    kind: 'magic',
    weaponReq: 'magic',
    tags: ['spell', 'aoe', 'cold', 'elem', 'projectile'],
    color: '#7fe0ff',
    desc: 'Call down a towering Cistern ice meteor (285% Cold AoE) inflicting Chill + Brittle and bursting into 6 ice shards!',
    synergyNote: 'Versatile Wand/Staff/Sceptre cold nuker that sets up Brittle crits and shatters.'
  },
  astral_singularity: {
    id: 'astral_singularity',
    name: 'Astral Singularity',
    tier: 4,
    req: 52,
    cost: 42,
    manaCost: 54,
    cd: 7.8,
    kind: 'magic',
    weaponReq: 'staff',
    tags: ['spell', 'aoe', 'chaos', 'elem', 'crit'],
    color: '#c084fc',
    desc: 'Tear open a cosmic vortex pulsing 3 times (185% × 3) to pull enemies inward before collapsing in a 420% supernova!',
    synergyNote: 'Tier-4 2H Staff spectacle designed to skyrocket with Archmage Mana & +8 Staff skill levels.'
  },
  choir_of_ash: {
    id: 'choir_of_ash',
    name: 'Choir of Ash',
    tier: 2,
    req: 16,
    cost: 14,
    manaCost: 26,
    cd: 5.0,
    kind: 'magic',
    weaponReq: 'sceptre',
    tags: ['spell', 'minion', 'aoe', 'chaos', 'elem', 'buff'],
    color: '#a78bfa',
    desc: 'Toll an abyssal bell (195% Void AoE) that Marks all foes, frenzies active Minions, and launches 4 homing spirit lances!',
    synergyNote: 'Signature Sceptre command skill uniting direct spellcraft with Minion focus-fire.'
  },
  aegis_cataclysm: {
    id: 'aegis_cataclysm',
    name: 'Aegis Shockwave',
    tier: 2,
    req: 14,
    cost: 12,
    manaCost: 22,
    cd: 5.2,
    kind: 'melee',
    weaponReq: 'shield',
    tags: ['melee', 'aoe', 'phys', 'stun', 'buff'],
    color: '#93c5fd',
    desc: 'Slam your shield into the earth (235% Armor-scaled AoE), stunning enemies, granting Aegis Ward & hurling 5 shards!',
    synergyNote: 'Defensive-offensive Shield slam that turns high Armor into stunning AoE bursts.'
  },
  // ============================================================================
  // 30 BESPOKE SPELLBLADE ACTIVE SKILLS (TIERS 1–4)
  // ============================================================================
  // --- TIER 1 (8 Core Spellblade Workhorses, Lv 1–8) ---
  aether_cleave: {
    id: 'aether_cleave',
    name: 'Aether Cleave',
    tier: 1,
    req: 1,
    cost: 0,
    manaCost: 12,
    cd: 2.6,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'elem', 'projectile'],
    color: '#7fe0ff',
    desc: 'Carve an arcane crescent (185% Melee+Elem) releasing a piercing Aether Wave (125%) & building +2 Spellweave.',
    synergyNote: 'Signature Spellblade opener that builds Spellweave quickly while clearing packs at mid-range.'
  },
  spark_lunge: {
    id: 'spark_lunge',
    name: 'Spark Lunge',
    tier: 1,
    req: 2,
    cost: 4,
    manaCost: 14,
    cd: 3.4,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'move', 'light', 'elem', 'chain'],
    color: '#fde047',
    desc: 'Dash forward with a crackling blade thrust (195% Light) that Shocks foes & arcs lightning to 2 nearby targets (+2 Spellweave).',
    synergyNote: 'High-tempo Spellblade gap-closer with built-in Shock and Chain Lightning.'
  },
  frost_riposte: {
    id: 'frost_riposte',
    name: 'Frost Riposte',
    tier: 1,
    req: 3,
    cost: 5,
    manaCost: 15,
    cd: 3.8,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'cold', 'elem', 'projectile', 'buff'],
    color: '#67e8f9',
    desc: 'Sweep a crystalline guard-arc (160% Cold) granting 0.35s ward & firing a fan of 5 Chilling Ice Daggers (+1 Spellweave).',
    synergyNote: 'Defensive-counter cryo fan that sets up Chill & Brittle shatter combos.'
  },
  cinder_edge: {
    id: 'cinder_edge',
    name: 'Cinder Edge',
    tier: 1,
    req: 4,
    cost: 6,
    manaCost: 14,
    cd: 3.2,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'fire', 'elem', 'dot', 'aoe'],
    color: '#ff7a3d',
    desc: 'Ignite your blade to carve twin molten X-arcs (145% × 2 Fire) inflicting deep Burn & scorching the ground (+2 Spellweave).',
    synergyNote: 'Rapid double-hit Fire cleave that fuels Burn detonations and Spellweave buildup.'
  },
  rune_thrust: {
    id: 'rune_thrust',
    name: 'Rune Thrust',
    tier: 1,
    req: 5,
    cost: 6,
    manaCost: 15,
    cd: 3.5,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'strike', 'elem', 'crit', 'aoe'],
    color: '#a78bfa',
    desc: 'Impale foes with an extended runed lance (205% Elem) planting an Arcane Seal that detonates after 0.6s (140% AoE).',
    synergyNote: 'Precision piercing strike with delayed sigil burst—deadly on elites and bosses.'
  },
  blink_slash: {
    id: 'blink_slash',
    name: 'Blink Slash',
    tier: 1,
    req: 6,
    cost: 7,
    manaCost: 16,
    cd: 4.0,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'move', 'chaos', 'crit'],
    color: '#c084fc',
    desc: 'Phase-blink through enemies with brief i-frames, slicing every foe along your teleport seam (215% Void+Crit, +2 Spellweave).',
    synergyNote: 'Untouchable phase-blink attack that repositions safely while slicing entire packs.'
  },
  prism_ward: {
    id: 'prism_ward',
    name: 'Prism Ward',
    tier: 1,
    req: 7,
    cost: 8,
    manaCost: 18,
    cd: 6.5,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'spell', 'buff', 'elem', 'aoe'],
    color: '#38bdf8',
    desc: 'Weave a 4.5s Aether Barrier (+22% Damage Reduction, restores 18% ES) & unleash a 165% Prismatic Pulse (+2 Spellweave).',
    synergyNote: 'Core Spellblade survivability ward that restores Energy Shield mid-brawl.'
  },
  void_cut: {
    id: 'void_cut',
    name: 'Void Cut',
    tier: 1,
    req: 8,
    cost: 8,
    manaCost: 16,
    cd: 3.6,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'chaos', 'aoe', 'dot'],
    color: '#d946ef',
    desc: 'Tear a gravitational cross-slash (210% Void) that pulls nearby foes inward, Withers armor & builds +2 Spellweave.',
    synergyNote: 'Grouping Void slash that clusters packs tightly for follow-up AoE finishers.'
  },
  // --- TIER 2 (8 Mid-Campaign Powerhouses, Lv 10–22) ---
  spellstrike_nova: {
    id: 'spellstrike_nova',
    name: 'Spellstrike Nova',
    tier: 2,
    req: 10,
    cost: 10,
    manaCost: 22,
    cd: 4.4,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'elem', 'crit'],
    color: '#818cf8',
    desc: 'Plunge your weapon into the earth to discharge all Spellweave in a colossal Arcane Nova (240% + 45% per stack)!',
    synergyNote: 'Classic Spellweave spender—build to 5 stacks then shatter everything around you.'
  },
  arc_whirl: {
    id: 'arc_whirl',
    name: 'Arcane Whirl',
    tier: 2,
    req: 12,
    cost: 12,
    manaCost: 24,
    cd: 4.6,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'light', 'chain', 'projectile'],
    color: '#facc15',
    desc: 'Spin in a 360° storm-blade cyclone (200% Light) launching 6 arcing Lightning Bolts that chain across nearby foes.',
    synergyNote: 'Screen-clearing spin-to-zap blender that scales explosively with Chain & AoE supports.'
  },
  glacier_fang: {
    id: 'glacier_fang',
    name: 'Glacier Fang',
    tier: 2,
    req: 14,
    cost: 12,
    manaCost: 24,
    cd: 4.5,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'cold', 'elem', 'aoe', 'projectile'],
    color: '#7fe0ff',
    desc: 'Cleave downward to erupt 3 advancing Glacial Spike Fissures (235% Cold) that Chill & inflict Brittle (+30% crit taken).',
    synergyNote: 'Mid-range frost fissure cone that locks down charging packs with Brittle.'
  },
  pyre_spiral: {
    id: 'pyre_spiral',
    name: 'Pyre Spiral',
    tier: 2,
    req: 15,
    cost: 13,
    manaCost: 25,
    cd: 4.8,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'fire', 'elem', 'aoe', 'dot'],
    color: '#fb923c',
    desc: 'Sweep an expanding helix of molten steel (225% Fire) that ignites all foes & detonates already-Burning targets (+140% Fire)!',
    synergyNote: 'Devastating Burn finisher that pairs seamlessly with Cinder Edge or Pyrebrand Runes.'
  },
  tome_barrage: {
    id: 'tome_barrage',
    name: 'Tome Barrage',
    tier: 2,
    req: 16,
    cost: 14,
    manaCost: 24,
    cd: 4.8,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'spell', 'projectile', 'elem', 'chain', 'crit'],
    color: '#93c5fd',
    desc: 'Conjure 6 floating spectral blades & glowing script-bolts (105% × 6 Elem) that home in on targets & charge +2 Spellweave.',
    synergyNote: 'Homing spell-sword volley that excels with Multiple Projectiles, Pierce, and Tomeblades.'
  },
  siphon_edge: {
    id: 'siphon_edge',
    name: 'Siphon Edge',
    tier: 2,
    req: 18,
    cost: 14,
    manaCost: 20,
    cd: 5.0,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'blood', 'chaos', 'aoe'],
    color: '#f43f5e',
    desc: 'Carve a vampiric crimson-violet arc (230% Void-Blood) restoring 10% Max Life, 12% Max ES & 18% Mana per swing!',
    synergyNote: 'Tri-resource sustain cleave that keeps aggressive frontline Spellblades topped off.'
  },
  gravity_slam: {
    id: 'gravity_slam',
    name: 'Gravity Slam',
    tier: 2,
    req: 20,
    cost: 16,
    manaCost: 26,
    cd: 5.2,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'chaos', 'stun', 'move'],
    color: '#a855f7',
    desc: 'Leap forward & crush the ground (265% Phys+Void AoE), pulling enemies into a Gravity Well, Stunning & Sundering armor.',
    synergyNote: 'Signature Catalyst Maul & Staffblade crowd-control slam with built-in Sunder.'
  },
  tempest_step: {
    id: 'tempest_step',
    name: 'Tempest Step',
    tier: 2,
    req: 22,
    cost: 16,
    manaCost: 26,
    cd: 5.4,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'move', 'light', 'crit', 'strike'],
    color: '#38bdf8',
    desc: 'Flash between up to 4 nearby foes in rapid lightning omnislashes (150% × 4 Light, +30% Crit) with i-frames during leaps.',
    synergyNote: 'Flashy multi-target omnislash that melts bosses when isolated or clears spread packs.'
  },
  // --- TIER 3 (8 Endgame Build-Definers, Lv 26–44) ---
  astral_cross: {
    id: 'astral_cross',
    name: 'Astral Cross',
    tier: 3,
    req: 26,
    cost: 22,
    manaCost: 34,
    cd: 5.8,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'elem', 'crit', 'projectile'],
    color: '#60a5fa',
    desc: 'Etch a giant X-shaped starlight fissure (195% × 2) across the battlefield that explodes in a 240% Prismatic Cross-Beam!',
    synergyNote: 'Long-reach line-cleave beam that shreds corridors and bosses alike.'
  },
  blade_vortex_ring: {
    id: 'blade_vortex_ring',
    name: 'Spectral Blade Ring',
    tier: 3,
    req: 28,
    cost: 24,
    manaCost: 36,
    cd: 7.0,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'elem', 'buff', 'crit'],
    color: '#c4b5fd',
    desc: 'Summon 6 orbiting Arcane Swords pulsing 6 times over 4.5s (105% Elem AoE per pulse) while charging Spellweave on every hit!',
    synergyNote: 'Autobomber-style blade orbit that shreds nearby packs while you dash and slash.'
  },
  cataclysm_brand: {
    id: 'cataclysm_brand',
    name: 'Cataclysm Brand',
    tier: 3,
    req: 31,
    cost: 26,
    manaCost: 36,
    cd: 6.2,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'spell', 'aoe', 'fire', 'chaos', 'dot', 'trap'],
    color: '#ff5233',
    desc: 'Stamp a massive Runic Seal that pulses 3 times (130% Fire/Void) before detonating in a 320% Cataclysmic Pillar!',
    synergyNote: 'Area-denial runic brand that turns boss arenas into elemental death traps.'
  },
  thunder_judgment: {
    id: 'thunder_judgment',
    name: 'Thunder Judgment',
    tier: 3,
    req: 34,
    cost: 28,
    manaCost: 38,
    cd: 6.0,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'spell', 'aoe', 'light', 'elem', 'chain', 'stun'],
    color: '#fef08a',
    desc: 'Call down 5 colossal lightning-forged greatswords in an advancing line (175% × 5 Light AoE), Shocking & Stunning foes!',
    synergyNote: 'Advancing celestial sword-barrage that blankets entire lanes in Shock.'
  },
  shatter_mirror: {
    id: 'shatter_mirror',
    name: 'Shatter Mirror',
    tier: 3,
    req: 36,
    cost: 28,
    manaCost: 36,
    cd: 6.0,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'cold', 'elem', 'crit', 'aoe'],
    color: '#bae6fd',
    desc: 'Project a crystalline mirror-clone ahead that repeats a sweeping Frost-Prism cleave (240% × 2 Cold + guaranteed Brittle)!',
    synergyNote: 'Twin-origin overlapping cleave that doubles single-target hit power on bosses.'
  },
  chaos_rend: {
    id: 'chaos_rend',
    name: 'Chaos Rend',
    tier: 3,
    req: 39,
    cost: 30,
    manaCost: 38,
    cd: 5.6,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'chaos', 'dot', 'aoe', 'projectile'],
    color: '#e056fd',
    desc: 'Unleash 3 sweeping entropy arcs (155% × 3 Chaos) tearing a corrosive Void-Rift forward that Withers & Poisons all foes.',
    synergyNote: 'Relentless Chaos/Void wave shredder that bypasses enemy elemental resistances.'
  },
  mana_overdrive: {
    id: 'mana_overdrive',
    name: 'Aether Overdrive',
    tier: 3,
    req: 41,
    cost: 32,
    manaCost: 30,
    cd: 9.5,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'spell', 'buff', 'elem', 'aoe'],
    color: '#38bdf8',
    desc: 'Overcharge your weapon for 6s (+32% Attack Speed, +45% Elemental Dmg, +100% Spellweave Gain) & release a 220% Surge!',
    synergyNote: 'Signature Spellblade steroid that supercharges both melee tempo and spell procs.'
  },
  prism_spear: {
    id: 'prism_spear',
    name: 'Prismatic Lance',
    tier: 3,
    req: 44,
    cost: 34,
    manaCost: 36,
    cd: 5.5,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'spell', 'projectile', 'elem', 'crit', 'chain'],
    color: '#f0abfc',
    desc: 'Hurl a hyper-charged spectral glaive (310% Elem, infinite pierce, +35% Crit) splitting into 4 homing shards on impact!',
    synergyNote: 'Long-range sniper lance that shreds lined-up elites and spawns elemental shrapnel.'
  },
  // --- TIER 4 (6 Pinnacle Spellblade Ultimates, Lv 48–64) ---
  starfall_execution: {
    id: 'starfall_execution',
    name: 'Starfall Execution',
    tier: 4,
    req: 48,
    cost: 40,
    manaCost: 48,
    cd: 7.4,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'elem', 'crit', 'strike'],
    color: '#fde047',
    desc: 'Execute 4 blazing star-slashes (155% × 4) culminating in a colossal Meteoric Greatsword drop (390% Tri-Elem Crit AoE)!',
    synergyNote: 'Pinnacle Spellblade combo finisher combining rapid multi-hits with a massive meteor slam.'
  },
  eternal_conduit: {
    id: 'eternal_conduit',
    name: 'Eternal Conduit',
    tier: 4,
    req: 51,
    cost: 42,
    manaCost: 44,
    cd: 10.5,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'buff', 'elem', 'crit'],
    color: '#7fe0ff',
    desc: 'Manifest Twin Floating Rune-Greatswords for 8s that echo every swing for +120% Elemental Arcs & instantly fill Spellweave!',
    synergyNote: 'Transforms your basic attacks into screen-filling elemental wave barrages.'
  },
  rift_eclipse: {
    id: 'rift_eclipse',
    name: 'Rift Eclipse',
    tier: 4,
    req: 54,
    cost: 44,
    manaCost: 52,
    cd: 8.2,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'spell', 'aoe', 'fire', 'cold', 'chaos', 'crit'],
    color: '#c084fc',
    desc: 'Open a Solar-Void Eclipse Ring that pulses 2 freezing waves (180% × 2) before imploding for 440% guaranteed-Crit devastation!',
    synergyNote: 'Screen-anchoring eclipse nuke that freezes packs in place before obliterating them.'
  },
  supernova_breaker: {
    id: 'supernova_breaker',
    name: 'Supernova Breaker',
    tier: 4,
    req: 57,
    cost: 46,
    manaCost: 54,
    cd: 8.0,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'fire', 'elem', 'stun'],
    color: '#ff7a3d',
    desc: 'Overload your Arcane Catalyst into a titanic shockwave slam (380% Fire+Phys) erupting 6 radiating Magma Spires (165% each)!',
    synergyNote: 'Apex Catalyst Maul & heavy Spellblade earthshaker with devastating AoE overlap.'
  },
  cistern_spellstorm: {
    id: 'cistern_spellstorm',
    name: 'Prismatic Spellstorm',
    tier: 4,
    req: 60,
    cost: 48,
    manaCost: 56,
    cd: 8.5,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'spell', 'aoe', 'fire', 'cold', 'light', 'chaos', 'elem'],
    color: '#38bdf8',
    desc: 'Consume all Spellweave to rain 14 elemental Rune-Swords (Fire, Frost, Lightning & Void, 135% × 14) across the battlefield!',
    synergyNote: 'Applies every elemental ailment simultaneously—triggers massive convergence explosions.'
  },
  sovereign_verdict: {
    id: 'sovereign_verdict',
    name: 'Sovereign Verdict',
    tier: 4,
    req: 64,
    cost: 52,
    manaCost: 58,
    cd: 9.0,
    kind: 'spellblade',
    weaponReq: 'spellblade',
    tags: ['spellblade', 'melee', 'spell', 'aoe', 'elem', 'crit', 'strike'],
    color: '#f2c14e',
    desc: 'Cleave the horizon with a triple-layered Tri-Elemental Horizon Beam (520% Elem, +45% Crit), stripping res & restoring 25% ES/Mana!',
    synergyNote: 'Ultimate Spellblade signature beam—annihilates entire rooms and bosses in one stroke.'
  }
};

export const SUPPORT_GEMS: Record<string, SupportGemDef> = {
  sup_gmp: {
    id: 'sup_gmp',
    name: 'Multiple Projectiles',
    code: 'MP',
    tier: 1,
    req: 1,
    cost: 5,
    color: '#54d17a',
    tags: ['projectile'],
    cdMult: 1.14,
    desc: '+2 extra projectiles in a fan, -16% hit damage. (+14% CD)',
    mods: { extraProj: 2, dmgMult: -0.16 }
  },
  sup_inc_aoe: {
    id: 'sup_inc_aoe',
    name: 'Expanded Area',
    code: 'AOE',
    tier: 1,
    req: 1,
    cost: 5,
    color: '#7fa8ff',
    tags: ['aoe'],
    cdMult: 1.1,
    desc: '+38% area radius & reach, +10% hit damage. (+10% CD)',
    mods: { aoePct: 38, dmgMult: 0.1 }
  },
  sup_swift: {
    id: 'sup_swift',
    name: 'Swift Alacrity',
    code: 'CD',
    tier: 1,
    req: 1,
    cost: 5,
    color: '#7fe0ff',
    tags: ['any'],
    cdMult: 0.76,
    desc: '-24% skill cooldown, -8% hit damage.',
    mods: { dmgMult: -0.08 }
  },
  sup_added_fire: {
    id: 'sup_added_fire',
    name: 'Added Fire',
    code: 'FIR',
    tier: 1,
    req: 4,
    cost: 6,
    color: '#ff7a3d',
    tags: ['any'],
    cdMult: 1.1,
    desc: '+24% extra Fire damage & 55% chance to Burn. (+10% CD)',
    mods: { addedElem: 'fire', addedDmgPct: 0.24, burnChance: 0.55 }
  },
  sup_added_cold: {
    id: 'sup_added_cold',
    name: 'Added Cold',
    code: 'CLD',
    tier: 1,
    req: 4,
    cost: 6,
    color: '#7fe0ff',
    tags: ['any'],
    cdMult: 1.1,
    desc: '+20% extra Cold damage & Chills foes toward Freeze. (+10% CD)',
    mods: { addedElem: 'cold', addedDmgPct: 0.2, chillForce: true }
  },
  sup_conc: {
    id: 'sup_conc',
    name: 'Concentrated Effect',
    code: 'CON',
    tier: 1,
    req: 6,
    cost: 7,
    color: '#ff9a47',
    tags: ['aoe'],
    cdMult: 1.14,
    desc: '-28% area radius, +32% MORE hit damage. (+14% CD)',
    mods: { aoePct: -28, dmgMult: 0.32 }
  },
  sup_added_light: {
    id: 'sup_added_light',
    name: 'Added Lightning',
    code: 'LGT',
    tier: 1,
    req: 6,
    cost: 7,
    color: '#ffe066',
    tags: ['any'],
    cdMult: 1.1,
    desc: '+23% extra Lightning damage & 35% chance to Shock (+20% dmg taken). (+10% CD)',
    mods: { addedElem: 'light', addedDmgPct: 0.23, shockChance: 0.35 }
  },
  sup_leech: {
    id: 'sup_leech',
    name: 'Siphoning Leech',
    code: 'LCH',
    tier: 1,
    req: 8,
    cost: 8,
    color: '#ff5d7a',
    tags: ['any'],
    cdMult: 1.14,
    desc: 'Heals 10% of skill damage dealt (capped at 20% max HP per cast). (+14% CD)',
    mods: { leechPct: 0.1 }
  },
  sup_pierce: {
    id: 'sup_pierce',
    name: 'Piercing Volley',
    code: 'PRC',
    tier: 2,
    req: 12,
    cost: 10,
    color: '#a8f288',
    tags: ['projectile'],
    cdMult: 1.08,
    desc: '+3 projectile pierce & +18% projectile damage. (+8% CD)',
    mods: { pierce: 3, dmgMult: 0.18 }
  },
  sup_cull: {
    id: 'sup_cull',
    name: 'Culling Strike',
    code: 'CUL',
    tier: 2,
    req: 14,
    cost: 11,
    color: '#ff5d6c',
    tags: ['any'],
    cdMult: 1.08,
    desc: 'Executes non-bosses below 15% HP (bosses below 8%) & +14% dmg. (+8% CD)',
    mods: { cullThreshold: 0.15, dmgMult: 0.14 }
  },
  sup_chain: {
    id: 'sup_chain',
    name: 'Chaining Arc',
    code: 'CHN',
    tier: 2,
    req: 16,
    cost: 12,
    color: '#ffe066',
    tags: ['projectile', 'chain'],
    cdMult: 1.16,
    desc: 'Projectiles & arcs chain +2 additional times, -10% hit damage. (+16% CD)',
    mods: { chain: 2, dmgMult: -0.1 }
  },
  sup_brutality: {
    id: 'sup_brutality',
    name: 'Brutality',
    code: 'BRT',
    tier: 2,
    req: 18,
    cost: 13,
    color: '#cfd6eb',
    tags: ['melee', 'bow', 'phys'],
    cdMult: 1.14,
    desc: '+46% MORE Physical damage; supported skill cannot apply elemental/chaos ailments. (+14% CD)',
    mods: { dmgMult: 0.46, physOnly: true }
  },
  sup_crit_dmg: {
    id: 'sup_crit_dmg',
    name: 'Lethal Precision',
    code: 'CRT',
    tier: 2,
    req: 20,
    cost: 14,
    color: '#f2c14e',
    tags: ['any'],
    cdMult: 1.14,
    desc: '+22% flat skill Crit Chance & +55% Crit Damage Multiplier. (+14% CD)',
    mods: { critChanceBonus: 22, critDmgBonus: 55 }
  },
  sup_added_chaos: {
    id: 'sup_added_chaos',
    name: 'Added Chaos',
    code: 'CHS',
    tier: 2,
    req: 24,
    cost: 15,
    color: '#e056fd',
    tags: ['any'],
    cdMult: 1.16,
    desc: '+26% extra Chaos damage & inflicts Wither (+18% dmg taken for 4s). (+16% CD)',
    mods: { addedElem: 'chaos', addedDmgPct: 0.26, witherForce: true }
  },
  sup_multistrike: {
    id: 'sup_multistrike',
    name: 'Multistrike',
    code: 'MST',
    tier: 3,
    req: 30,
    cost: 20,
    color: '#ff9a47',
    tags: ['melee'],
    cdMult: 1.22,
    desc: 'Repeats melee skill a second time shortly after at 62% power. (+22% CD)',
    mods: { repeatMelee: true }
  },
  sup_spell_echo: {
    id: 'sup_spell_echo',
    name: 'Spell Echo',
    code: 'ECH',
    tier: 3,
    req: 32,
    cost: 20,
    color: '#c98aff',
    tags: ['spell'],
    cdMult: 1.24,
    desc: 'Triggers a delayed arcane echo of the spell at 62% power after 0.35s. (+24% CD)',
    mods: { spellEcho: true }
  },
  // === 14 NEW SUPPORT GEMS ===
  sup_fork: {
    id: 'sup_fork',
    name: 'Forking Barrage',
    code: 'FRK',
    tier: 2,
    req: 14,
    cost: 11,
    color: '#54d17a',
    tags: ['projectile'],
    cdMult: 1.12,
    desc: '+1 extra projectile, +1 Chain & +1 Pierce, -6% hit damage. (+12% CD)',
    mods: { extraProj: 1, chain: 1, pierce: 1, dmgMult: -0.06 }
  },
  sup_empower: {
    id: 'sup_empower',
    name: 'Awakened Empower',
    code: 'EMP',
    tier: 3,
    req: 42,
    cost: 24,
    color: '#f2c14e',
    tags: ['any'],
    cdMult: 1.16,
    desc: '+34% MORE total skill damage & +12% AoE across any active skill. (+16% CD)',
    mods: { dmgMult: 0.34, aoePct: 12 }
  },
  sup_elemental_focus: {
    id: 'sup_elemental_focus',
    name: 'Elemental Focus',
    code: 'ELF',
    tier: 2,
    req: 18,
    cost: 13,
    color: '#7fe0ff',
    tags: ['elem', 'fire', 'cold', 'light', 'spell'],
    cdMult: 1.1,
    desc: '+42% MORE Elemental hit damage & +18% Crit Damage. (+10% CD)',
    mods: { dmgMult: 0.42, critDmgBonus: 18 }
  },
  sup_deadly_ailments: {
    id: 'sup_deadly_ailments',
    name: 'Deadly Ailments',
    code: 'AIL',
    tier: 2,
    req: 20,
    cost: 13,
    color: '#8ee05a',
    tags: ['dot', 'chaos', 'fire', 'bow', 'spell'],
    cdMult: 1.1,
    desc: '+32% extra Chaos damage, 70% Burn chance & inflicts Wither. (+10% CD)',
    mods: { addedElem: 'chaos', addedDmgPct: 0.32, burnChance: 0.7, witherForce: true }
  },
  sup_hypothermia: {
    id: 'sup_hypothermia',
    name: 'Hypothermia',
    code: 'HYP',
    tier: 2,
    req: 16,
    cost: 12,
    color: '#bdefff',
    tags: ['any'],
    cdMult: 1.1,
    desc: '+28% MORE damage, +15% Added Cold & guaranteed Chill toward Freeze. (+10% CD)',
    mods: { dmgMult: 0.28, addedElem: 'cold', addedDmgPct: 0.15, chillForce: true }
  },
  sup_immolate: {
    id: 'sup_immolate',
    name: 'Immolation Core',
    code: 'IMM',
    tier: 2,
    req: 22,
    cost: 14,
    color: '#ff7a3d',
    tags: ['any'],
    cdMult: 1.12,
    desc: '+36% Added Fire damage, 85% Burn chance & +18% AoE. (+12% CD)',
    mods: { addedElem: 'fire', addedDmgPct: 0.36, burnChance: 0.85, aoePct: 18 }
  },
  sup_void_manip: {
    id: 'sup_void_manip',
    name: 'Void Manipulation',
    code: 'VOD',
    tier: 3,
    req: 34,
    cost: 19,
    color: '#e056fd',
    tags: ['chaos', 'spell', 'bow', 'melee'],
    cdMult: 1.14,
    desc: '+36% MORE Chaos/hit damage & +24% Added Chaos + Wither. (+14% CD)',
    mods: { dmgMult: 0.36, addedElem: 'chaos', addedDmgPct: 0.24, witherForce: true }
  },
  sup_ruthless: {
    id: 'sup_ruthless',
    name: 'Ruthless Blows',
    code: 'RTH',
    tier: 2,
    req: 16,
    cost: 12,
    color: '#ff5d6c',
    tags: ['melee', 'strike'],
    cdMult: 1.14,
    desc: '+42% MORE Melee hit damage & +30% Crit Damage. (+14% CD)',
    mods: { dmgMult: 0.42, critDmgBonus: 30 }
  },
  sup_rapid_assault: {
    id: 'sup_rapid_assault',
    name: 'Rapid Assault',
    code: 'RPD',
    tier: 2,
    req: 24,
    cost: 15,
    color: '#60a5fa',
    tags: ['any'],
    cdMult: 0.72,
    desc: '-28% skill cooldown & +12% MORE damage. High-cadence upgrade.',
    mods: { dmgMult: 0.12 }
  },
  sup_bloodlust: {
    id: 'sup_bloodlust',
    name: 'Crimson Bloodlust',
    code: 'BLD',
    tier: 3,
    req: 36,
    cost: 19,
    color: '#ff4d79',
    tags: ['melee', 'blood', 'phys'],
    cdMult: 1.14,
    desc: '+38% MORE damage, 14% Skill Life Leech & +16% Crit Chance. (+14% CD)',
    mods: { dmgMult: 0.38, leechPct: 0.14, critChanceBonus: 16 }
  },
  sup_arcane_surge: {
    id: 'sup_arcane_surge',
    name: 'Arcane Surge',
    code: 'SRG',
    tier: 2,
    req: 15,
    cost: 12,
    color: '#7fa8ff',
    tags: ['spell'],
    cdMult: 0.84,
    desc: '-16% spell cooldown, +24% MORE spell damage & +18% AoE.',
    mods: { dmgMult: 0.24, aoePct: 18 }
  },
  sup_point_blank: {
    id: 'sup_point_blank',
    name: 'Vicious Projectiles',
    code: 'VPJ',
    tier: 2,
    req: 20,
    cost: 14,
    color: '#a8f288',
    tags: ['bow', 'projectile'],
    cdMult: 1.12,
    desc: '+44% MORE projectile damage & +2 Pierce. (+12% CD)',
    mods: { dmgMult: 0.44, pierce: 2 }
  },
  sup_life_on_hit: {
    id: 'sup_life_on_hit',
    name: 'Vital Siphon',
    code: 'VIT',
    tier: 2,
    req: 12,
    cost: 10,
    color: '#54d17a',
    tags: ['any'],
    cdMult: 1.06,
    desc: 'Heals 16% of skill damage dealt & +14% MORE damage. (+6% CD)',
    mods: { leechPct: 0.16, dmgMult: 0.14 }
  },
  sup_executioner: {
    id: 'sup_executioner',
    name: 'Apex Execution',
    code: 'EXE',
    tier: 3,
    req: 40,
    cost: 22,
    color: '#ffe066',
    tags: ['any'],
    cdMult: 1.12,
    desc: 'Executes non-bosses below 20% HP (bosses 10%), +26% MORE dmg & +40% Crit Dmg. (+12% CD)',
    mods: { cullThreshold: 0.2, dmgMult: 0.26, critDmgBonus: 40 }
  },
  // === 16 NEW EXPANSION SUPPORT GEMS ===
  sup_combustion: {
    id: 'sup_combustion',
    name: 'Combustion',
    code: 'CMB',
    tier: 2,
    req: 14,
    cost: 11,
    color: '#ff6b3d',
    tags: ['fire', 'elem', 'spell', 'bow', 'melee'],
    cdMult: 1.08,
    desc: '+28% MORE Fire/hit damage, +18% Added Fire & 90% Burn chance. (+8% CD)',
    mods: { dmgMult: 0.28, addedElem: 'fire', addedDmgPct: 0.18, burnChance: 0.9 }
  },
  sup_overcharge: {
    id: 'sup_overcharge',
    name: 'Overcharge',
    code: 'OVC',
    tier: 2,
    req: 16,
    cost: 12,
    color: '#ffe066',
    tags: ['light', 'elem', 'chain', 'spell'],
    cdMult: 1.1,
    desc: '+30% Added Lightning, 75% Shock chance & +1 Chain. (+10% CD)',
    mods: { addedElem: 'light', addedDmgPct: 0.3, shockChance: 0.75, chain: 1 }
  },
  sup_lifetap: {
    id: 'sup_lifetap',
    name: 'Lifetap Surge',
    code: 'LTP',
    tier: 1,
    req: 10,
    cost: 9,
    color: '#ff5d7a',
    tags: ['any'],
    cdMult: 0.9,
    desc: '-10% skill cooldown, +20% MORE dmg & heals 6% of skill dmg dealt.',
    mods: { dmgMult: 0.2, leechPct: 0.06 }
  },
  sup_momentum: {
    id: 'sup_momentum',
    name: 'Momentum Drive',
    code: 'MOM',
    tier: 2,
    req: 15,
    cost: 11,
    color: '#7be0c3',
    tags: ['melee', 'bow', 'move'],
    cdMult: 0.82,
    desc: '-18% cooldown, +22% MORE damage & +14% Crit Chance.',
    mods: { dmgMult: 0.22, critChanceBonus: 14 }
  },
  sup_ancestral_call: {
    id: 'sup_ancestral_call',
    name: 'Ancestral Reach',
    code: 'ANC',
    tier: 2,
    req: 18,
    cost: 13,
    color: '#f2c14e',
    tags: ['melee', 'strike'],
    cdMult: 1.12,
    desc: '+50% Melee AoE/Reach & +26% MORE strike damage. (+12% CD)',
    mods: { aoePct: 50, dmgMult: 0.26 }
  },
  sup_chaos_pen: {
    id: 'sup_chaos_pen',
    name: 'Abyssal Penetration',
    code: 'CHP',
    tier: 3,
    req: 34,
    cost: 19,
    color: '#e056fd',
    tags: ['chaos', 'dot', 'spell', 'bow'],
    cdMult: 1.12,
    desc: '+44% MORE Chaos/hit damage, +22% Added Chaos & inflicts Wither. (+12% CD)',
    mods: { dmgMult: 0.44, addedElem: 'chaos', addedDmgPct: 0.22, witherForce: true }
  },
  sup_elem_pen: {
    id: 'sup_elem_pen',
    name: 'Prismatic Penetration',
    code: 'PEN',
    tier: 3,
    req: 36,
    cost: 20,
    color: '#7fe0ff',
    tags: ['elem', 'fire', 'cold', 'light', 'spell'],
    cdMult: 1.14,
    desc: '+48% MORE Elemental hit damage & +25% Crit Damage. (+14% CD)',
    mods: { dmgMult: 0.48, critDmgBonus: 25 }
  },
  sup_precision_edge: {
    id: 'sup_precision_edge',
    name: 'Heartseeker Crit',
    code: 'HRT',
    tier: 3,
    req: 32,
    cost: 18,
    color: '#ffe066',
    tags: ['any'],
    cdMult: 1.12,
    desc: '+34% flat skill Crit Chance & +85% Crit Damage Multiplier. (+12% CD)',
    mods: { critChanceBonus: 34, critDmgBonus: 85 }
  },
  sup_vampiric_frenzy: {
    id: 'sup_vampiric_frenzy',
    name: 'Sanguine Overdrive',
    code: 'SNG',
    tier: 3,
    req: 38,
    cost: 21,
    color: '#d6336c',
    tags: ['any'],
    cdMult: 0.88,
    desc: '-12% cooldown, +28% MORE damage & heals 20% of damage dealt.',
    mods: { dmgMult: 0.28, leechPct: 0.2 }
  },
  sup_shatter_burst: {
    id: 'sup_shatter_burst',
    name: 'Glacial Shatter',
    code: 'SHT',
    tier: 3,
    req: 30,
    cost: 18,
    color: '#bdefff',
    tags: ['cold', 'aoe', 'spell', 'bow'],
    cdMult: 1.12,
    desc: '+36% MORE damage, +26% Added Cold, +26% AoE & guaranteed Chill. (+12% CD)',
    mods: { dmgMult: 0.36, addedElem: 'cold', addedDmgPct: 0.26, aoePct: 26, chillForce: true }
  },
  sup_toxic_bloom: {
    id: 'sup_toxic_bloom',
    name: 'Toxic Proliferation',
    code: 'TOX',
    tier: 2,
    req: 22,
    cost: 14,
    color: '#a3e635',
    tags: ['any'],
    cdMult: 1.1,
    desc: '+30% AoE, +28% Added Chaos & guaranteed Wither. (+10% CD)',
    mods: { aoePct: 30, addedElem: 'chaos', addedDmgPct: 0.28, witherForce: true }
  },
  sup_overload_surge: {
    id: 'sup_overload_surge',
    name: 'Tempest Conduit',
    code: 'TMP',
    tier: 3,
    req: 35,
    cost: 19,
    color: '#d9a8ff',
    tags: ['any'],
    cdMult: 1.14,
    desc: '+35% Added Lightning, +3 Chains & 65% Shock chance. (+14% CD)',
    mods: { addedElem: 'light', addedDmgPct: 0.35, chain: 3, shockChance: 0.65 }
  },
  sup_awakened_gmp: {
    id: 'sup_awakened_gmp',
    name: 'Awakened Multishot',
    code: 'AMP',
    tier: 3,
    req: 48,
    cost: 26,
    color: '#54d17a',
    tags: ['projectile'],
    cdMult: 1.18,
    desc: '+4 extra projectiles in a wide barrage, -18% hit damage per projectile. (+18% CD)',
    mods: { extraProj: 4, dmgMult: -0.18 }
  },
  sup_awakened_aoe: {
    id: 'sup_awakened_aoe',
    name: 'Awakened Cascade',
    code: 'AAO',
    tier: 3,
    req: 46,
    cost: 25,
    color: '#60a5fa',
    tags: ['aoe'],
    cdMult: 1.12,
    desc: '+62% Area Radius & +30% MORE damage. (+12% CD)',
    mods: { aoePct: 62, dmgMult: 0.3 }
  },
  sup_awakened_echo: {
    id: 'sup_awakened_echo',
    name: 'Awakened Spell Echo',
    code: 'AEC',
    tier: 3,
    req: 52,
    cost: 28,
    color: '#c98aff',
    tags: ['spell'],
    cdMult: 1.18,
    desc: 'Echoes spell at full synergy power & +24% MORE spell damage. (+18% CD)',
    mods: { spellEcho: true, dmgMult: 0.24 }
  },
  sup_awakened_multistrike: {
    id: 'sup_awakened_multistrike',
    name: 'Awakened Multistrike',
    code: 'AMS',
    tier: 3,
    req: 52,
    cost: 28,
    color: '#ff9a47',
    tags: ['melee'],
    cdMult: 1.18,
    desc: 'Repeats melee strike & grants +26% MORE melee damage +15% Crit. (+18% CD)',
    mods: { repeatMelee: true, dmgMult: 0.26, critChanceBonus: 15 }
  },
  // === 6 SUMMONER / MINION SUPPORT GEMS ===
  sup_minion_fury: {
    id: 'sup_minion_fury',
    name: 'Minion Fury',
    code: 'MNF',
    tier: 1,
    req: 4,
    cost: 6,
    color: '#c98aff',
    tags: ['minion'],
    cdMult: 1.1,
    desc: '+42% MORE Minion Skill Damage & +18% AoE. (+10% CD)',
    mods: { dmgMult: 0.42, aoePct: 18 }
  },
  sup_feeding_frenzy: {
    id: 'sup_feeding_frenzy',
    name: 'Feeding Frenzy',
    code: 'FRZ',
    tier: 1,
    req: 8,
    cost: 8,
    color: '#54d17a',
    tags: ['minion'],
    cdMult: 0.84,
    desc: '-16% cooldown, +24% MORE Minion Skill damage & +12% Crit Chance.',
    mods: { dmgMult: 0.24, critChanceBonus: 12 }
  },
  sup_spectral_leech: {
    id: 'sup_spectral_leech',
    name: 'Soul Siphon Support',
    code: 'SSL',
    tier: 2,
    req: 16,
    cost: 12,
    color: '#7fe0ff',
    tags: ['minion', 'spell'],
    cdMult: 1.1,
    desc: 'Heals 14% of skill damage dealt & adds +22% Chaos damage + Wither. (+10% CD)',
    mods: { leechPct: 0.14, addedElem: 'chaos', addedDmgPct: 0.22, witherForce: true }
  },
  sup_deathmark: {
    id: 'sup_deathmark',
    name: 'Predator Mark',
    code: 'PRD',
    tier: 2,
    req: 22,
    cost: 14,
    color: '#ff5d6c',
    tags: ['minion'],
    cdMult: 1.12,
    desc: '+48% MORE Minion Skill damage & executes foes below 18% HP. (+12% CD)',
    mods: { dmgMult: 0.48, cullThreshold: 0.18 }
  },
  sup_elemental_army: {
    id: 'sup_elemental_army',
    name: 'Prismatic Legion',
    code: 'PLG',
    tier: 2,
    req: 26,
    cost: 15,
    color: '#ffe066',
    tags: ['minion'],
    cdMult: 1.12,
    desc: '+34% Added Lightning & Cold, guaranteed Chill & 55% Shock chance. (+12% CD)',
    mods: { addedElem: 'light', addedDmgPct: 0.34, chillForce: true, shockChance: 0.55 }
  },
  sup_awakened_minion: {
    id: 'sup_awakened_minion',
    name: 'Awakened Sovereign Command',
    code: 'ASC',
    tier: 3,
    req: 48,
    cost: 26,
    color: '#e056fd',
    tags: ['minion'],
    cdMult: 1.14,
    desc: '+62% MORE Minion Skill damage, +30% AoE & +45% Crit Damage. (+14% CD)',
    mods: { dmgMult: 0.62, aoePct: 30, critDmgBonus: 45 }
  },
  // === 10 NEW ACTIVE SKILL SUPPORT GEMS ===
  sup_barrage_volley: {
    id: 'sup_barrage_volley',
    name: 'Barrage Volley',
    code: 'BRG',
    tier: 2,
    req: 16,
    cost: 12,
    color: '#f2c14e',
    tags: ['projectile'],
    cdMult: 1.16,
    desc: '+3 extra projectiles & +1 Pierce, -12% hit damage. (+16% CD)',
    mods: { extraProj: 3, pierce: 1, dmgMult: -0.12 }
  },
  sup_impale: {
    id: 'sup_impale',
    name: 'Impaling Spikes',
    code: 'IMP',
    tier: 2,
    req: 18,
    cost: 13,
    color: '#ff9a47',
    tags: ['melee', 'bow', 'phys'],
    cdMult: 1.1,
    desc: '+38% MORE Physical/Hit damage & +28% Crit Damage. (+10% CD)',
    mods: { dmgMult: 0.38, critDmgBonus: 28 }
  },
  sup_arcane_flux: {
    id: 'sup_arcane_flux',
    name: 'Arcane Flux',
    code: 'FLX',
    tier: 1,
    req: 8,
    cost: 8,
    color: '#7fe0ff',
    tags: ['spell', 'elem'],
    cdMult: 0.86,
    desc: '+24% MORE Spell/Elem damage & -14% Cooldown!',
    mods: { dmgMult: 0.24 }
  },
  sup_elem_focus: {
    id: 'sup_elem_focus',
    name: 'Elemental Focus',
    code: 'ELF',
    tier: 2,
    req: 24,
    cost: 15,
    color: '#ff7a3d',
    tags: ['elem', 'spell', 'fire', 'cold', 'light'],
    cdMult: 1.12,
    desc: '+50% MORE Elemental damage & +20% Added Fire. (+12% CD)',
    mods: { dmgMult: 0.5, addedElem: 'fire', addedDmgPct: 0.2 }
  },
  sup_frostbite_chill: {
    id: 'sup_frostbite_chill',
    name: 'Frostbite Chill',
    code: 'FRB',
    tier: 2,
    req: 20,
    cost: 14,
    color: '#bdefff',
    tags: ['any'],
    cdMult: 1.1,
    desc: '+36% MORE damage, +28% Added Cold & guaranteed Chill/Freeze buildup. (+10% CD)',
    mods: { dmgMult: 0.36, addedElem: 'cold', addedDmgPct: 0.28, chillForce: true }
  },
  sup_tempest_arc: {
    id: 'sup_tempest_arc',
    name: 'Tempest Arc',
    code: 'TMP',
    tier: 2,
    req: 22,
    cost: 14,
    color: '#ffe066',
    tags: ['any'],
    cdMult: 1.12,
    desc: '+34% Added Lightning, 75% Shock chance & +2 Chains. (+12% CD)',
    mods: { addedElem: 'light', addedDmgPct: 0.34, shockChance: 0.75, chain: 2 }
  },
  sup_unleash: {
    id: 'sup_unleash',
    name: 'Awakened Unleash',
    code: 'UNL',
    tier: 3,
    req: 46,
    cost: 25,
    color: '#c98aff',
    tags: ['spell', 'aoe'],
    cdMult: 1.22,
    desc: 'Echoes spells automatically with +32% MORE damage & +26% AoE! (+22% CD)',
    mods: { spellEcho: true, dmgMult: 0.32, aoePct: 26 }
  },
  sup_blood_siphon: {
    id: 'sup_blood_siphon',
    name: 'Blood Siphon',
    code: 'BSP',
    tier: 1,
    req: 10,
    cost: 9,
    color: '#ff5d6c',
    tags: ['any'],
    cdMult: 1.06,
    desc: 'Heals 12% of skill damage dealt & grants +24% MORE skill damage. (+6% CD)',
    mods: { leechPct: 0.12, dmgMult: 0.24 }
  },
  sup_decay: {
    id: 'sup_decay',
    name: 'Blighted Decay',
    code: 'DCY',
    tier: 2,
    req: 26,
    cost: 15,
    color: '#54d17a',
    tags: ['any'],
    cdMult: 1.1,
    desc: '+42% Added Chaos, guarantees Wither & +28% MORE damage. (+10% CD)',
    mods: { addedElem: 'chaos', addedDmgPct: 0.42, witherForce: true, dmgMult: 0.28 }
  },
  sup_awakened_crit: {
    id: 'sup_awakened_crit',
    name: 'Awakened Critical Strikes',
    code: 'ACR',
    tier: 3,
    req: 44,
    cost: 24,
    color: '#ffe066',
    tags: ['any'],
    cdMult: 1.12,
    desc: '+45% Crit Chance, +65% Crit Damage & +24% MORE damage. (+12% CD)',
    mods: { critChanceBonus: 45, critDmgBonus: 65, dmgMult: 0.24 }
  },
  // === 10 NEW EXPANSION SUPPORT GEMS ===
  sup_ambush: {
    id: 'sup_ambush',
    name: 'Ambush Precision',
    code: 'AMB',
    tier: 1,
    req: 4,
    cost: 8,
    color: '#34d399',
    tags: ['melee', 'bow', 'strike', 'crit'],
    cdMult: 1.04,
    desc: '+34% Crit Chance & +42% Crit Damage on supported skills. (+4% CD)',
    mods: { critChanceBonus: 34, critDmgBonus: 42 }
  },
  sup_venom_edge: {
    id: 'sup_venom_edge',
    name: 'Nightshade Coating',
    code: 'VEN',
    tier: 1,
    req: 6,
    cost: 9,
    color: '#84cc16',
    tags: ['melee', 'bow', 'projectile', 'chaos'],
    cdMult: 1.05,
    desc: '+28% Added Chaos damage, guarantees Wither & +14% MORE damage. (+5% CD)',
    mods: { addedElem: 'chaos', addedDmgPct: 0.28, witherForce: true, dmgMult: 0.14 }
  },
  sup_rapid_bolt: {
    id: 'sup_rapid_bolt',
    name: 'Clockwork Reload',
    code: 'RLD',
    tier: 1,
    req: 8,
    cost: 9,
    color: '#fbbf24',
    tags: ['bow', 'projectile'],
    cdMult: 0.8,
    desc: '-20% skill cooldown & +1 Projectile Pierce.',
    mods: { pierce: 1, dmgMult: 0.08 }
  },
  sup_sunder_force: {
    id: 'sup_sunder_force',
    name: 'Armor Sunder',
    code: 'SND',
    tier: 2,
    req: 16,
    cost: 12,
    color: '#f97316',
    tags: ['melee', 'phys', 'strike', 'bow'],
    cdMult: 1.08,
    desc: '+34% MORE Physical damage & executes foes below 12% HP. (+8% CD)',
    mods: { dmgMult: 0.34, cullThreshold: 0.12 }
  },
  sup_shadow_echo: {
    id: 'sup_shadow_echo',
    name: 'Shadow Echo',
    code: 'SHD',
    tier: 2,
    req: 22,
    cost: 14,
    color: '#10b981',
    tags: ['melee', 'strike'],
    cdMult: 1.15,
    desc: 'Repeats melee strike with +18% MORE damage & +25% Crit Damage. (+15% CD)',
    mods: { repeatMelee: true, dmgMult: 0.18, critDmgBonus: 25 }
  },
  sup_frostbite_edge: {
    id: 'sup_frostbite_edge',
    name: 'Rime Shatter',
    code: 'RIM',
    tier: 2,
    req: 18,
    cost: 13,
    color: '#7fe0ff',
    tags: ['any'],
    cdMult: 1.08,
    desc: '+30% Added Cold damage, guarantees Chill & +20% AoE. (+8% CD)',
    mods: { addedElem: 'cold', addedDmgPct: 0.3, chillForce: true, aoePct: 20 }
  },
  sup_chain_quarrel: {
    id: 'sup_chain_quarrel',
    name: 'Ricochet Quarrel',
    code: 'RIC',
    tier: 2,
    req: 24,
    cost: 15,
    color: '#fde047',
    tags: ['bow', 'projectile', 'chain'],
    cdMult: 1.1,
    desc: '+2 Chains, +1 Pierce & +12% MORE damage. (+10% CD)',
    mods: { chain: 2, pierce: 1, dmgMult: 0.12 }
  },
  sup_vampiric_strikes: {
    id: 'sup_vampiric_strikes',
    name: 'Crimson Harvest',
    code: 'VMP',
    tier: 2,
    req: 20,
    cost: 13,
    color: '#f43f5e',
    tags: ['melee', 'bow', 'blood'],
    cdMult: 1.05,
    desc: 'Leeches 10% of skill damage as Life & +20% MORE damage. (+5% CD)',
    mods: { leechPct: 0.1, dmgMult: 0.2 }
  },
  sup_storm_volley: {
    id: 'sup_storm_volley',
    name: 'Storm Volley',
    code: 'STV',
    tier: 3,
    req: 38,
    cost: 22,
    color: '#38bdf8',
    tags: ['projectile', 'bow', 'spell'],
    cdMult: 1.16,
    desc: '+2 Extra Projectiles, +28% Added Lightning & 70% Shock chance. (+16% CD)',
    mods: { extraProj: 2, addedElem: 'light', addedDmgPct: 0.28, shockChance: 0.7 }
  },
  sup_overpower: {
    id: 'sup_overpower',
    name: 'Awakened Overpower',
    code: 'OVP',
    tier: 3,
    req: 46,
    cost: 25,
    color: '#fb923c',
    tags: ['any'],
    cdMult: 1.18,
    desc: '+42% MORE Skill Damage, +22% AoE & +30% Crit Damage. (+18% CD)',
    mods: { dmgMult: 0.42, aoePct: 22, critDmgBonus: 30 }
  },
  // === NEW BUILD-CRAFTING & COMBO SUPPORT GEMS (ALL SKILL TYPES) ===
  sup_brittle: {
    id: 'sup_brittle',
    name: 'Brittle Primer',
    code: 'BRT',
    tier: 1,
    req: 4,
    cost: 4,
    color: '#7fe0ff',
    tags: ['melee', 'bow', 'spell', 'projectile', 'aoe', 'cold', 'strike'],
    cdMult: 1.04,
    desc: 'Linked skill inflicts BRITTLE for 6s (+30% crit taken & shatterable by Finishers) and +14% MORE damage. (+4% CD)',
    mods: { applyBrittle: true, dmgMult: 0.14 }
  },
  sup_sunder: {
    id: 'sup_sunder',
    name: 'Armor Shatter',
    code: 'SND',
    tier: 1,
    req: 4,
    cost: 4,
    color: '#fb923c',
    tags: ['melee', 'bow', 'phys', 'strike', 'aoe', 'stun'],
    cdMult: 1.04,
    desc: 'Linked skill inflicts SUNDERED ARMOR BREAK for 6s (+28% dmg taken & primes Finishers) +15% MORE dmg. (+4% CD)',
    mods: { applySunder: true, dmgMult: 0.15 }
  },
  sup_mark_hunter: {
    id: 'sup_mark_hunter',
    name: 'Bane of the Marked',
    code: 'MRK',
    tier: 1,
    req: 6,
    cost: 5,
    color: '#ffe066',
    tags: ['melee', 'bow', 'projectile', 'spell', 'crit', 'minion'],
    cdMult: 1.04,
    desc: 'Linked skill MARKS foes for 7s (+22% dmg taken) and grants +28% Crit Damage. (+4% CD)',
    mods: { applyMark: true, critDmgBonus: 28 }
  },
  sup_finisher: {
    id: 'sup_finisher',
    name: 'Combo Finisher',
    code: 'FIN',
    tier: 2,
    req: 14,
    cost: 11,
    color: '#ff4d79',
    tags: ['melee', 'bow', 'spell', 'strike', 'aoe', 'projectile'],
    cdMult: 1.08,
    desc: 'Consumes BRITTLE, MARKED, or SUNDERED on hit for +65% MORE burst damage & a shattering shockwave! (+8% CD)',
    mods: { finisherConsume: 0.65, dmgMult: 0.12 }
  },
  sup_fork_volley: {
    id: 'sup_fork_volley',
    name: 'Forking Volley',
    code: 'FRK',
    tier: 2,
    req: 14,
    cost: 11,
    color: '#54d17a',
    tags: ['projectile', 'bow', 'spell'],
    cdMult: 1.06,
    desc: 'Projectiles FORK into 2 angled shards on first hit (+10% MORE damage). (+6% CD)',
    mods: { forkProj: true, dmgMult: 0.1 }
  },
  sup_return: {
    id: 'sup_return',
    name: 'Returning Projectiles',
    code: 'RET',
    tier: 3,
    req: 28,
    cost: 18,
    color: '#38bdf8',
    tags: ['projectile', 'bow', 'spell'],
    cdMult: 1.12,
    desc: 'Projectiles boomerang back toward you at max range, hitting enemies a second time! (+12% CD)',
    mods: { returnProj: true, pierce: 1 }
  },
  sup_detonate: {
    id: 'sup_detonate',
    name: 'Ailment Detonation',
    code: 'DET',
    tier: 2,
    req: 18,
    cost: 12,
    color: '#f97316',
    tags: ['aoe', 'spell', 'dot', 'fire', 'cold', 'chaos', 'elem'],
    cdMult: 1.1,
    desc: 'Detonates active Burn, Poison, and Chill on hit for an instant +45% elemental burst blast! (+10% CD)',
    mods: { detonateAilments: 0.45, dmgMult: 0.14 }
  },
  sup_aftershock: {
    id: 'sup_aftershock',
    name: 'Seismic Aftershock',
    code: 'AFT',
    tier: 2,
    req: 16,
    cost: 12,
    color: '#d97706',
    tags: ['melee', 'aoe', 'strike', 'stun'],
    cdMult: 1.1,
    desc: 'Melee & AoE impacts leave a delayed tectonic aftershock (60% dmg) and +20% AoE. (+10% CD)',
    mods: { aftershock: true, aoePct: 20, dmgMult: 0.12 }
  },
  sup_cascade: {
    id: 'sup_cascade',
    name: 'Arcane Cascade',
    code: 'CSC',
    tier: 3,
    req: 26,
    cost: 18,
    color: '#c084fc',
    tags: ['spell', 'aoe', 'elem'],
    cdMult: 1.14,
    desc: 'Spells erupt in an advancing 2-step secondary cascade along your aim line (+16% MORE dmg). (+14% CD)',
    mods: { cascade: true, dmgMult: 0.16, aoePct: 14 }
  },
  sup_minion_combo: {
    id: 'sup_minion_combo',
    name: 'Pack Tactics',
    code: 'PCK',
    tier: 2,
    req: 14,
    cost: 11,
    color: '#a78bfa',
    tags: ['minion', 'aura', 'buff'],
    cdMult: 1.05,
    desc: 'Linked Summoner/Buff skills MARK foes, inflict BRITTLE, and grant +30% MORE damage. (+5% CD)',
    mods: { applyMark: true, applyBrittle: true, dmgMult: 0.3 }
  },
  sup_momentum_surge: {
    id: 'sup_momentum_surge',
    name: 'Momentum Surge',
    code: 'MOM',
    tier: 1,
    req: 8,
    cost: 6,
    color: '#67e8f9',
    tags: ['move', 'buff', 'melee', 'bow'],
    cdMult: 0.92,
    desc: '-8% Skill Cooldown; casting empowers your next Active Skill by +32% MORE damage and shaves 1.0s off Parry CD!',
    mods: { momentumBuff: true, dmgMult: 0.1 }
  },
  sup_pinpoint: {
    id: 'sup_pinpoint',
    name: 'Pinpoint Focus',
    code: 'PIN',
    tier: 2,
    req: 18,
    cost: 12,
    color: '#fde047',
    tags: ['projectile', 'bow', 'spell', 'crit'],
    cdMult: 1.06,
    desc: '+38% MORE single-target damage, +15% flat Skill Crit Chance & tightened projectile spread. (+6% CD)',
    mods: { pinpoint: true, dmgMult: 0.38, critChanceBonus: 15 }
  },
  // === 8 RARE PoE2-STYLE LINEAGE SUPPORT GEMS (BOSS / ENDGAME DROPS) ===
  sup_lin_prism_refraction: {
    id: 'sup_lin_prism_refraction',
    name: "Prism-Weaver's Refraction",
    code: 'L-PR',
    tier: 3,
    req: 46,
    cost: 48,
    color: '#f472b6',
    tags: ['any'],
    cdMult: 1.05,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +55% MORE damage, +2 Extra Projectiles, +2 Chains & adds +36% Prismatic Elemental burst (Burns, Chills & Shocks).',
    mods: { dmgMult: 0.55, extraProj: 2, chain: 2, addedElem: 'light', addedDmgPct: 0.36, burnChance: 0.65, chillForce: true, shockChance: 0.65 }
  },
  sup_lin_storm_cataclysm: {
    id: 'sup_lin_storm_cataclysm',
    name: "Stormcaller's Cataclysm",
    code: 'L-ST',
    tier: 3,
    req: 48,
    cost: 50,
    color: '#38bdf8',
    tags: ['spell', 'aoe', 'elem', 'light', 'chain'],
    cdMult: 1.08,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +48% MORE damage, +48% AoE, +3 Chains, 100% Shock & triggers delayed Spell Echo + Cascade!',
    mods: { dmgMult: 0.48, aoePct: 48, chain: 3, shockChance: 1.0, spellEcho: true, cascade: true }
  },
  sup_lin_executioner_verdict: {
    id: 'sup_lin_executioner_verdict',
    name: "Executioner's Verdict",
    code: 'L-EX',
    tier: 3,
    req: 50,
    cost: 52,
    color: '#ff5d6c',
    tags: ['any'],
    cdMult: 1.06,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +62% MORE damage, 22% Cull threshold, inflicts Sunder + Mark & triggers +55% Finisher detonation!',
    mods: { dmgMult: 0.62, cullThreshold: 0.22, applySunder: true, applyMark: true, finisherConsume: 0.55 }
  },
  sup_lin_chrono_echo: {
    id: 'sup_lin_chrono_echo',
    name: "Chronomancer's Echo",
    code: 'L-CH',
    tier: 3,
    req: 48,
    cost: 50,
    color: '#fde047',
    tags: ['any'],
    cdMult: 0.76,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: -24% Skill Cooldown, triggers Spell Echo & Melee Multistrike Repeat + Momentum Surge empowerment!',
    mods: { dmgMult: 0.22, spellEcho: true, repeatMelee: true, momentumBuff: true }
  },
  sup_lin_blood_tithe: {
    id: 'sup_lin_blood_tithe',
    name: "Blood-King's Tithe",
    code: 'L-BK',
    tier: 3,
    req: 52,
    cost: 54,
    color: '#fb7185',
    tags: ['melee', 'bow', 'strike', 'phys', 'dot'],
    cdMult: 1.04,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +54% MORE damage, +8% Skill Life Leech, +55% Crit Damage & leaves a violent Aftershock tremor!',
    mods: { dmgMult: 0.54, leechPct: 8, critDmgBonus: 55, aftershock: true }
  },
  sup_lin_astral_barrage: {
    id: 'sup_lin_astral_barrage',
    name: 'Astral Barrage',
    code: 'L-AB',
    tier: 3,
    req: 50,
    cost: 52,
    color: '#a78bfa',
    tags: ['projectile', 'bow', 'spell'],
    cdMult: 1.05,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +3 Extra Projectiles, Fork + Boomerang Return, +2 Pierce & +26% MORE projectile damage!',
    mods: { dmgMult: 0.26, extraProj: 3, forkProj: true, returnProj: true, pierce: 2 }
  },
  sup_lin_ruin_sunder: {
    id: 'sup_lin_ruin_sunder',
    name: "Ruin-Breaker's Sundering",
    code: 'L-RB',
    tier: 3,
    req: 54,
    cost: 56,
    color: '#ff9a47',
    tags: ['melee', 'aoe', 'strike', 'minion'],
    cdMult: 1.06,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +66% MORE damage, +42% AoE, inflicts Sunder + Brittle & erupts in a secondary Aftershock!',
    mods: { dmgMult: 0.66, aoePct: 42, applySunder: true, applyBrittle: true, aftershock: true }
  },
  sup_lin_overcrit_sovereign: {
    id: 'sup_lin_overcrit_sovereign',
    name: 'Overcrit Sovereign',
    code: 'L-OC',
    tier: 3,
    req: 56,
    cost: 58,
    color: '#f59e0b',
    tags: ['any'],
    cdMult: 1.05,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +34% flat Skill Crit Chance, +95% Skill Crit Damage & +40% MORE hit damage!',
    mods: { dmgMult: 0.40, critChanceBonus: 34, critDmgBonus: 95 }
  },
  // === 12 NEW EXPANSION LINEAGE SUPPORT GEMS (MANA, SKILL LEVELS & ALL ARCHETYPES) ===
  sup_lin_archmage_conduit: {
    id: 'sup_lin_archmage_conduit',
    name: "Archmage's Conduit",
    code: 'L-AM',
    tier: 3,
    req: 46,
    cost: 52,
    color: '#3b82f6',
    tags: ['any'],
    cdMult: 1.04,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +45% MORE damage, adds +14% of Max Mana as bonus skill damage & +1 Skill Level! (+45% Mana Cost)',
    mods: { dmgMult: 0.45, archmagePct: 14, bonusSkillLvl: 1, manaCostMult: 1.45 }
  },
  sup_lin_siphon_well: {
    id: 'sup_lin_siphon_well',
    name: "Siphoner's Wellspring",
    code: 'L-SW',
    tier: 3,
    req: 42,
    cost: 46,
    color: '#60a5fa',
    tags: ['any'],
    cdMult: 0.96,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: -28% Skill Mana Cost, +3.5% Mana Leech, +6 Mana on Hit & +32% MORE damage!',
    mods: { dmgMult: 0.32, manaCostMult: 0.72, manaLeechPct: 3.5, manaOnHit: 6 }
  },
  sup_lin_gem_sovereign: {
    id: 'sup_lin_gem_sovereign',
    name: "Sovereign's Empower",
    code: 'L-EM',
    tier: 3,
    req: 54,
    cost: 60,
    color: '#fde047',
    tags: ['any'],
    cdMult: 1.04,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: Grants +2 to Supported Active Skill Level (exponential scaling!), +28% MORE damage & +20% AoE! (+25% Mana Cost)',
    mods: { bonusSkillLvl: 2, dmgMult: 0.28, aoePct: 20, manaCostMult: 1.25 }
  },
  sup_lin_frost_monarch: {
    id: 'sup_lin_frost_monarch',
    name: "Rime-Monarch's Crown",
    code: 'L-RM',
    tier: 3,
    req: 48,
    cost: 52,
    color: '#7fe0ff',
    tags: ['any'],
    cdMult: 1.05,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +50% MORE dmg, +42% Added Cold, guarantees Chill + Brittle & detonates chilled foes (+55%)!',
    mods: { dmgMult: 0.50, addedElem: 'cold', addedDmgPct: 0.42, chillForce: true, applyBrittle: true, detonateAilments: 0.55 }
  },
  sup_lin_cinder_seraph: {
    id: 'sup_lin_cinder_seraph',
    name: "Cinder-Seraph's Pyre",
    code: 'L-CS',
    tier: 3,
    req: 48,
    cost: 52,
    color: '#ff7a3d',
    tags: ['any'],
    cdMult: 1.06,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +52% MORE dmg, +44% Added Fire, 100% Burn, +38% AoE & erupts in a blistering Aftershock!',
    mods: { dmgMult: 0.52, addedElem: 'fire', addedDmgPct: 0.44, burnChance: 1.0, aoePct: 38, aftershock: true }
  },
  sup_lin_plague_alchemist: {
    id: 'sup_lin_plague_alchemist',
    name: "Plague-King's Alembic",
    code: 'L-PK',
    tier: 3,
    req: 48,
    cost: 52,
    color: '#84cc16',
    tags: ['any'],
    cdMult: 1.04,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +48% MORE dmg, +45% Added Chaos, guarantees Wither, +2 Chains & detonates Poison/Ailments (+60%)!',
    mods: { dmgMult: 0.48, addedElem: 'chaos', addedDmgPct: 0.45, witherForce: true, chain: 2, detonateAilments: 0.60 }
  },
  sup_lin_deadeye_mirage: {
    id: 'sup_lin_deadeye_mirage',
    name: "Deadeye's Horizon",
    code: 'L-DH',
    tier: 3,
    req: 50,
    cost: 54,
    color: '#34d399',
    tags: ['projectile', 'bow', 'gunblade', 'spell'],
    cdMult: 1.04,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +46% MORE dmg, Pinpoint precision, +3 Pierce, +2 Extra Projectiles & +30% flat Skill Crit Chance!',
    mods: { dmgMult: 0.46, pinpoint: true, pierce: 3, extraProj: 2, critChanceBonus: 30 }
  },
  sup_lin_gunbreaker_ordnance: {
    id: 'sup_lin_gunbreaker_ordnance',
    name: "Ordnance-Marshal's Core",
    code: 'L-OM',
    tier: 3,
    req: 50,
    cost: 54,
    color: '#f59e0b',
    tags: ['gunblade', 'projectile', 'aoe', 'bow'],
    cdMult: 1.04,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +56% MORE dmg, +2 Extra Projectiles, +32% AoE, +1 Skill Level & +2% Mana Leech!',
    mods: { dmgMult: 0.56, extraProj: 2, aoePct: 32, bonusSkillLvl: 1, manaLeechPct: 2 }
  },
  sup_lin_shepherd_choir: {
    id: 'sup_lin_shepherd_choir',
    name: "Shepherd's Grand Choir",
    code: 'L-SC',
    tier: 3,
    req: 48,
    cost: 52,
    color: '#c084fc',
    tags: ['minion', 'aura', 'spell', 'buff'],
    cdMult: 0.94,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +58% MORE Skill & Minion dmg, Marks + Sunders foes, +1 Skill Level & -20% Skill Mana Cost!',
    mods: { dmgMult: 0.58, applyMark: true, applySunder: true, bonusSkillLvl: 1, manaCostMult: 0.80 }
  },
  sup_lin_blade_tempest: {
    id: 'sup_lin_blade_tempest',
    name: "Blademaster's Flurry",
    code: 'L-BF',
    tier: 3,
    req: 50,
    cost: 54,
    color: '#fb7185',
    tags: ['melee', 'strike', 'phys', 'gunblade'],
    cdMult: 0.82,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: -18% Cooldown, +42% MORE dmg, Melee Multistrike Repeat, Aftershock & +4 Mana on Hit!',
    mods: { dmgMult: 0.42, repeatMelee: true, aftershock: true, manaOnHit: 4 }
  },
  sup_lin_void_cascade: {
    id: 'sup_lin_void_cascade',
    name: "Abyss-Weaver's Cascade",
    code: 'L-AW',
    tier: 3,
    req: 52,
    cost: 56,
    color: '#a855f7',
    tags: ['spell', 'aoe', 'elem', 'chaos'],
    cdMult: 1.06,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: +50% MORE dmg, triggers Arcane Cascade + Spell Echo, +35% Added Chaos & +1 Skill Level!',
    mods: { dmgMult: 0.50, cascade: true, spellEcho: true, addedElem: 'chaos', addedDmgPct: 0.35, bonusSkillLvl: 1 }
  },
  sup_lin_manaforged_tempest: {
    id: 'sup_lin_manaforged_tempest',
    name: 'Manaforged Catalyst',
    code: 'L-MC',
    tier: 3,
    req: 44,
    cost: 48,
    color: '#38bdf8',
    tags: ['any'],
    cdMult: 0.82,
    isLineage: true,
    lineageTitle: 'LINEAGE SUPPORT',
    desc: '✦ LINEAGE: -35% Skill Mana Cost, -18% Skill Cooldown, +35% MORE dmg, +2.5% Mana Leech & Momentum Surge!',
    mods: { manaCostMult: 0.65, dmgMult: 0.35, manaLeechPct: 2.5, momentumBuff: true }
  }
};

export const SKILL_IDS = Object.keys(SKILLS_DATA);
export const SUPPORT_IDS = Object.keys(SUPPORT_GEMS);

export function skillPurchaseShardCost(baseCost: number, currentRank: number, tier: number): number {
  const rk = Math.max(0, Math.floor(currentRank || 0));
  if (rk === 0) return baseCost;
  // Smoothly scale rank-up costs (T1 upgrades stay gentler than T2-T4)
  const step = tier <= 1 ? 0.32 : 0.42;
  return Math.max(baseCost + rk, Math.round(baseCost * (1 + rk * step)));
}

export function supportPurchaseShardCost(sg: SupportGemDef, currentRank: number): number {
  const rk = Math.max(0, Math.floor(currentRank || 0));
  const tierBase = sg.tier === 1 ? sg.cost : sg.tier === 2 ? Math.round(sg.cost * 1.45) : Math.round(sg.cost * 1.55);
  if (rk === 0) return tierBase;
  return Math.round(tierBase * (1 + rk * (sg.tier === 1 ? 0.28 : 0.35)));
}

export const MAX_SUPPORT_SOCKETS = 6;
export const MAX_CORRUPTED_SUPPORT_SOCKETS = 7;
export const MAX_SKILL_QUALITY = 10;
export const MAX_OVERCAP_SKILL_QUALITY = 12;
export const MAX_SKILL_BASE_LEVEL = 20;

export function skillQualityBonuses(quality: number): {
  quality: number;
  dmgPct: number;
  aoePct: number;
  critPct: number;
  cdRedPct: number;
  cdMult: number;
} {
  const q = Math.max(0, Math.min(MAX_OVERCAP_SKILL_QUALITY, Math.floor(quality || 0)));
  return {
    quality: q,
    dmgPct: Math.round(q * 2.5 * 10) / 10,
    aoePct: Math.round(q * 1.5 * 10) / 10,
    critPct: Math.round(q * 0.5 * 10) / 10,
    cdRedPct: q,
    cdMult: Math.max(0.75, Math.round((1 - q * 0.01) * 1000) / 1000)
  };
}

export function unlockedSupportSocketsForLevel(
  lvl: number,
  isSandbox = false,
  bonusSockets = 0,
  corruptBonusSockets = 0
): number {
  const base = isSandbox ? 4 : lvl >= 35 ? 3 : lvl >= 15 ? 2 : 1;
  const normalCap = Math.min(MAX_SUPPORT_SOCKETS, base + Math.max(0, Math.floor(bonusSockets || 0)));
  const extra = Math.max(0, Math.min(1, Math.floor(corruptBonusSockets || 0)));
  return Math.min(MAX_CORRUPTED_SUPPORT_SOCKETS, normalCap + extra);
}

export function basicAttackTags(weaponBase?: string | null): SkillTag[] {
  const b = String(weaponBase || '').toLowerCase();
  if (b === 'wandblade' || b === 'tomeblade' || b === 'staffblade' || b === 'catalyst_maul') {
    return ['melee', 'spell', 'aoe', 'projectile', 'elem', 'strike', 'crit'];
  }
  if (b === 'pistolblade' || b === 'rifleblade' || b === 'shotgunblade') {
    return ['melee', 'aoe', 'projectile', 'elem', 'gunblade', 'strike', 'crit'];
  }
  if (b.includes('bow')) return ['bow', 'projectile', 'phys', 'crit'];
  if (b.startsWith('sceptre_')) return ['spell', 'projectile', 'minion', 'elem'];
  if (b === 'wand' || b === 'staff') return ['spell', 'projectile', 'elem', 'crit'];
  return ['melee', 'aoe', 'strike', 'phys', 'crit'];
}

export function isSupportCompatible(skillId: string, supportId: string, customTags?: SkillTag[]): boolean {
  const sup = SUPPORT_GEMS[supportId];
  if (!sup) return false;
  if (sup.tags.includes('any')) return true;
  const tags = customTags || SKILLS_DATA[skillId]?.tags;
  if (!tags || !tags.length) return false;
  return sup.tags.some((t) => t !== 'any' && tags.includes(t));
}

export interface AggregatedSupportMods {
  dmgMult: number;
  rawDmgMult: number;
  cdMult: number;
  aoePct: number;
  extraProj: number;
  chain: number;
  pierce: number;
  addedFire: number;
  addedCold: number;
  addedLight: number;
  addedChaos: number;
  burnChance: number;
  chillForce: boolean;
  shockChance: number;
  witherForce: boolean;
  leechPct: number;
  cullThreshold: number;
  physOnly: boolean;
  critChanceBonus: number;
  critDmgBonus: number;
  repeatMelee: boolean;
  spellEcho: boolean;
  applyBrittle: boolean;
  applySunder: boolean;
  applyMark: boolean;
  finisherConsume: number;
  forkProj: boolean;
  returnProj: boolean;
  detonateAilments: number;
  aftershock: boolean;
  cascade: boolean;
  momentumBuff: boolean;
  pinpoint: boolean;
  manaCostMult: number;
  manaLeechPct: number;
  manaOnHit: number;
  archmagePct: number;
  bonusSkillLvl: number;
  colors: string[];
  names: string[];
}

/** Base Mana Cost for active skills — Minion skills are FREE (0 MP)! */
export function skillBaseManaCost(sk: SkillDef | null | undefined): number {
  if (!sk) return 18;
  if (Array.isArray(sk.tags) && sk.tags.includes('minion')) return 0;
  if (typeof sk.manaCost === 'number' && sk.manaCost > 0) return sk.manaCost;
  const tierBase = sk.tier === 1 ? 18 : sk.tier === 2 ? 28 : sk.tier === 3 ? 40 : 54;
  const cdAdd = Math.round(Math.min(18, (sk.cd || 4) * 1.6));
  return Math.max(12, tierBase + cdAdd);
}

/**
 * Exponential Skill Gem Level Damage Multiplier (starts gently, accelerates into endgame!).
 * Lv 1 = 1.00x, Lv 5 = 1.20x, Lv 10 = 1.52x, Lv 15 = 2.05x, Lv 20 = 3.13x, Lv 24 = 5.01x, Lv 28 = 8.92x, Lv 30 = 12.33x.
 */
export function skillLevelDamageMult(effectiveLvl: number): number {
  const clamped = Math.max(1, Math.min(40, Math.floor(effectiveLvl || 1)));
  const x = clamped - 1;
  if (x <= 0) return 1;
  return Math.round((1 + 0.04 * x + 0.032 * (Math.pow(1.22, x) - 1)) * 1000) / 1000;
}

export function softCapSupportMoreMult(rawMult: number): number {
  if (!Number.isFinite(rawMult) || rawMult <= 0) return 1;
  if (rawMult <= 4.5) return rawMult;
  const excess = rawMult - 4.5;
  // Gentle diminishing returns above 4.5x with no hard ceiling
  return Math.round((4.5 + excess * 0.55) * 1000) / 1000;
}

export function aggregateSupports(
  skillId: string,
  linkedIds: (string | null | undefined)[],
  ownedRanks: Record<string, number>,
  customTags?: SkillTag[]
): AggregatedSupportMods {
  const out: AggregatedSupportMods = {
    dmgMult: 1,
    rawDmgMult: 1,
    cdMult: 1,
    aoePct: 0,
    extraProj: 0,
    chain: 0,
    pierce: 0,
    addedFire: 0,
    addedCold: 0,
    addedLight: 0,
    addedChaos: 0,
    burnChance: 0,
    chillForce: false,
    shockChance: 0,
    witherForce: false,
    leechPct: 0,
    cullThreshold: 0,
    physOnly: false,
    critChanceBonus: 0,
    critDmgBonus: 0,
    repeatMelee: false,
    spellEcho: false,
    applyBrittle: false,
    applySunder: false,
    applyMark: false,
    finisherConsume: 0,
    forkProj: false,
    returnProj: false,
    detonateAilments: 0,
    aftershock: false,
    cascade: false,
    momentumBuff: false,
    pinpoint: false,
    manaCostMult: 1,
    manaLeechPct: 0,
    manaOnHit: 0,
    archmagePct: 0,
    bonusSkillLvl: 0,
    colors: [],
    names: []
  };

  const seen = new Set<string>();
  (linkedIds || []).forEach((supId) => {
    if (!supId || seen.has(supId) || !isSupportCompatible(skillId, supId, customTags)) return;
    const def = SUPPORT_GEMS[supId];
    if (!def) return;
    seen.add(supId);
    const rk = Math.max(1, Math.min(5, ownedRanks[supId] || 1));
    const rkScale = 1 + (rk - 1) * 0.12;
    out.cdMult *= def.cdMult;
    out.colors.push(def.color);
    out.names.push(`${def.name} R${rk}`);

    const m = def.mods;
    if (m.dmgMult !== undefined) {
      const scaled = m.dmgMult > 0 ? m.dmgMult * rkScale : m.dmgMult * Math.max(0.55, 1 - (rk - 1) * 0.08);
      out.dmgMult *= Math.max(0.35, 1 + scaled);
    }
    if (m.extraProj) out.extraProj += m.extraProj + (rk >= 5 ? 1 : 0);
    if (m.aoePct) out.aoePct += m.aoePct > 0 ? Math.round(m.aoePct * rkScale) : m.aoePct;
    if (m.chain) out.chain += m.chain + (rk >= 4 ? 1 : 0);
    if (m.pierce) out.pierce += m.pierce + Math.floor((rk - 1) / 2);
    if (m.addedElem && m.addedDmgPct) {
      const val = m.addedDmgPct * rkScale;
      if (m.addedElem === 'fire') out.addedFire += val;
      if (m.addedElem === 'cold') out.addedCold += val;
      if (m.addedElem === 'light') out.addedLight += val;
      if (m.addedElem === 'chaos') out.addedChaos += val;
    }
    if (m.burnChance) out.burnChance = Math.min(1, out.burnChance + m.burnChance * rkScale);
    if (m.chillForce) out.chillForce = true;
    if (m.shockChance) out.shockChance = Math.min(1, out.shockChance + m.shockChance * rkScale);
    if (m.witherForce) out.witherForce = true;
    if (m.leechPct) out.leechPct += m.leechPct * rkScale;
    if (m.cullThreshold) out.cullThreshold = Math.max(out.cullThreshold, m.cullThreshold + (rk - 1) * 0.015);
    if (m.physOnly) out.physOnly = true;
    if (m.critChanceBonus) out.critChanceBonus += Math.round(m.critChanceBonus * rkScale);
    if (m.critDmgBonus) out.critDmgBonus += Math.round(m.critDmgBonus * rkScale);
    if (m.repeatMelee) out.repeatMelee = true;
    if (m.spellEcho) out.spellEcho = true;
    if (m.applyBrittle) out.applyBrittle = true;
    if (m.applySunder) out.applySunder = true;
    if (m.applyMark) out.applyMark = true;
    if (m.finisherConsume) out.finisherConsume += m.finisherConsume * rkScale;
    if (m.forkProj) out.forkProj = true;
    if (m.returnProj) out.returnProj = true;
    if (m.detonateAilments) out.detonateAilments += m.detonateAilments * rkScale;
    if (m.aftershock) out.aftershock = true;
    if (m.cascade) out.cascade = true;
    if (m.momentumBuff) out.momentumBuff = true;
    if (m.pinpoint) out.pinpoint = true;
    if (m.manaCostMult !== undefined) out.manaCostMult *= m.manaCostMult;
    else out.manaCostMult *= def.isLineage ? 1.12 : 1.08;
    if (m.manaLeechPct) out.manaLeechPct += m.manaLeechPct * rkScale;
    if (m.manaOnHit) out.manaOnHit += Math.round(m.manaOnHit * rkScale);
    if (m.archmagePct) out.archmagePct += Math.round(m.archmagePct * rkScale);
    if (m.bonusSkillLvl) out.bonusSkillLvl += m.bonusSkillLvl;
  });

  out.rawDmgMult = Math.round(out.dmgMult * 1000) / 1000;
  out.dmgMult = softCapSupportMoreMult(out.rawDmgMult);
  if (out.manaCostMult > 1.85) {
    out.manaCostMult = Math.min(2.35, 1.85 + (out.manaCostMult - 1.85) * 0.45);
  }
  out.manaCostMult = Math.round(out.manaCostMult * 1000) / 1000;

  if (out.physOnly) {
    out.addedFire = 0;
    out.addedCold = 0;
    out.addedLight = 0;
    out.addedChaos = 0;
    out.burnChance = 0;
    out.chillForce = false;
    out.shockChance = 0;
    out.witherForce = false;
  }

  return out;
}
