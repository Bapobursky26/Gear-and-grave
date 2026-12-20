/* eslint-disable @typescript-eslint/no-explicit-any */

export type NodeKind = 'start' | 'attr' | 'lesser' | 'major' | 'keystone' | 'jewel';
export type AttrKind = 'str' | 'dex' | 'int' | 'hybrid';

export interface WebNode {
  id: string;
  name: string;
  kind: NodeKind;
  attr?: AttrKind;
  x: number;
  y: number;
  desc: string;
  cls?: 'melee' | 'ranger' | 'mage' | 'summoner' | 'thief' | 'gunblade' | 'spellblade';
  effects: Record<string, number>;
}

export interface AscNode {
  id: string;
  name: string;
  req?: string;
  desc: string;
  effects: Record<string, number>;
}

export interface Ascendancy {
  id: string;
  cls: 'melee' | 'ranger' | 'mage' | 'summoner' | 'thief' | 'gunblade' | 'spellblade';
  name: string;
  tagline: string;
  nodes: AscNode[];
}

export const MAX_LEVEL = 100;
export const MAX_BONUS_PTS = 25;
export const MAX_TOTAL_PTS = 125;

export const ASCENDANCIES: Record<string, Ascendancy> = {
  juggernaut: {
    id: 'juggernaut',
    cls: 'melee',
    name: 'Juggernaut',
    tagline: 'Immovable bastion of iron, thorns, and relentless life.',
    nodes: [
      { id: 'asc_jug_1', name: 'Unstoppable Hull', desc: '+18% Max Life, +25 Armor, +6% Damage Reduction', effects: { maxLifePct: 18, armor: 25, dmgReduce: 6 } },
      { id: 'asc_jug_2', name: 'Spiked Retaliation', req: 'asc_jug_1', desc: 'Being hit unleashes a 140% weapon blast & +15% Armor per Chest/Helm', effects: { thornsPct: 140, helmChestArmorPct: 20 } },
      { id: 'asc_jug_3', name: 'Iron Recovery', req: 'asc_jug_1', desc: 'Regenerate 2.5% Max Life/sec & +30% Flask Healing', effects: { regenPct: 2.5, flaskPct: 30 } },
      { id: 'asc_jug_4', name: 'APEX: Unbreakable Bastion', req: 'asc_jug_2', desc: 'UNIQUE: While grounded, project an Iron Fortress Dome (-25% Damage Taken, Stun/Knockback Immunity) pulsing every 2s for 180% + 120% Thorns AoE & healing 4% Life, plus +1% Base Damage per 140 Armor (cap +40%).', effects: { dmgPer12Armor: 1, freezeImmune: 1, ascJuggFortress: 1 } }
    ]
  },
  berserker: {
    id: 'berserker',
    cls: 'melee',
    name: 'Berserker',
    tagline: 'Frenzied slaughter fueled by bloodlust and raw speed.',
    nodes: [
      { id: 'asc_ber_1', name: 'Carnage', desc: '+20% Melee Damage & +12% Attack Speed', effects: { meleeDmgPct: 20, haste: 12 } },
      { id: 'asc_ber_2', name: 'Blood Frenzy', req: 'asc_ber_1', desc: 'Hits grant stacking +6% Attack Speed (up to +54% for 4s)', effects: { frenzyOnHit: 1 } },
      { id: 'asc_ber_3', name: 'Sanguine Thirst', req: 'asc_ber_1', desc: '+3% Life Leech & +10 Life on Kill', effects: { leech: 3, onKill: 10 } },
      { id: 'asc_ber_4', name: 'APEX: Bloodlust Rampage', req: 'asc_ber_2', desc: 'UNIQUE: Hits & kills build Bloodrage (up to 10 stacks: +5% Total Dmg & +4% Attack Speed each). At 10 stacks, ignite in Crimson Rampage unleashing Blood-Slash Waves (85% AoE) on every swing! +40% Dmg & +45% Crit Dmg.', effects: { dmgPct: 40, critDmg: 45, dmgReduce: -10, ascBerserkFrenzy: 1 } }
    ]
  },
  battlemaster: {
    id: 'battlemaster',
    cls: 'melee',
    name: 'Battlemaster',
    tagline: 'Tactical weapon mastery with swift skills and crushing crits.',
    nodes: [
      { id: 'asc_bat_1', name: 'Weapon Virtuoso', desc: '+15% Physical Damage, +35% Increased Crit Chance, +12% Skill CDR', effects: { physDmgPct: 15, crit: 35, cdr: 12 } },
      { id: 'asc_bat_2', name: 'Commanding Tempo', req: 'asc_bat_1', desc: 'Casting an Active Skill heals 10% Max Life & grants +20% Haste for 3s', effects: { skillHealPct: 10, skillHasteBuff: 1 } },
      { id: 'asc_bat_3', name: 'Dual & Heavy Mastery', req: 'asc_bat_1', desc: '+20% 1H Sword Speed & +25% 2H Weapon Damage', effects: { oneHandSwordSpd: 20, twoHandDmgPct: 25 } },
      { id: 'asc_bat_4', name: 'APEX: Grandmaster Tempo', req: 'asc_bat_2', desc: 'UNIQUE: Every 4th hit or Skill summons a Spectral Weapon Echo repeating the strike for 110% guaranteed Crit! Crits trim -0.35s off Active Skill Cooldowns. +20% Double-Hit & +30% Crit Dmg.', effects: { doubleHitChance: 20, critDmg: 30, ascBattleEcho: 1 } }
    ]
  },
  deadeye: {
    id: 'deadeye',
    cls: 'ranger',
    name: 'Deadeye',
    tagline: 'Piercing volleys, lethal range, and surgical precision.',
    nodes: [
      { id: 'asc_dea_1', name: 'Endless Munitions', desc: '+18% Projectile Damage, +10% Attack Speed, +20% Reload Speed, +1 Pierce', effects: { projPct: 18, haste: 10, reloadSpeed: 20, bonusPierce: 1 } },
      { id: 'asc_dea_2', name: 'Far Shot', req: 'asc_dea_1', desc: 'Projectiles deal up to +45% Damage at long range', effects: { farPct: 45 } },
      { id: 'asc_dea_3', name: 'Rupturing Arrows', req: 'asc_dea_1', desc: '+45% Increased Bow Crit Chance & +40% Crit Damage', effects: { bowCrit: 45, critDmg: 40 } },
      { id: 'asc_dea_4', name: 'APEX: Marked Execution', req: 'asc_dea_2', desc: 'UNIQUE: Hits lock a Sniper Crosshair Mark onto foes—projectiles gently home/ricochet toward Marked prey! Every 3rd shot fires a Precision Rail-Arrow (+160% Crit Dmg, infinite pierce) & guaranteed Crit.', effects: { deadeye3rd: 1, ascDeadeyeLock: 1 } }
    ]
  },
  pathfinder: {
    id: 'pathfinder',
    cls: 'ranger',
    name: 'Pathfinder',
    tagline: 'Master alchemist who spreads toxic plagues and flask power.',
    nodes: [
      { id: 'asc_pat_1', name: 'Nature\'s Boon', desc: '+30% Flask Healing, +40% Flask Fill Gained, +8% Move Speed', effects: { flaskPct: 30, flaskFillPct: 40, move: 8 } },
      { id: 'asc_pat_2', name: 'Master Toxicist', req: 'asc_pat_1', desc: '+45% Poison Damage & Poisoned foes take +25% Hit Damage', effects: { poisonPct: 45, dmgVsPoisoned: 25 } },
      { id: 'asc_pat_3', name: 'Alchemical Overdrive', req: 'asc_pat_1', desc: 'Drinking a Flask grants +35% Total Damage & +15% Speed for 5s', effects: { flaskOverdrive: 1 } },
      { id: 'asc_pat_4', name: 'APEX: Master Apothecary', req: 'asc_pat_2', desc: 'UNIQUE: Flasks regenerate +2 charges/sec even vs bosses! Every 4th attack or Flask drink lobs an Alchemical Blight Flask creating a caustic pool (125% Chaos/s + Sunder) & spreading Poison on death.', effects: { spreadPoison: 1, poisonChance: 20, ascPathfinderAlch: 1 } }
    ]
  },
  shadowstalker: {
    id: 'shadowstalker',
    cls: 'ranger',
    name: 'Shadowstalker',
    tagline: 'Untouchable phantom striking out of every dodge roll.',
    nodes: [
      { id: 'asc_sha_1', name: 'Ghost Step', desc: '+12% Move Speed, +25% Dodge Recovery, 15% Evade Chance', effects: { move: 12, dodgeCd: 25, evadeChance: 15 } },
      { id: 'asc_sha_2', name: 'Shadow Dance', req: 'asc_sha_1', desc: 'Dodging (8s CD) grants guaranteed Crits for 1.4s & +30% Haste for 3s', effects: { shadowDance: 1 } },
      { id: 'asc_sha_3', name: 'Skyborn Assassin', req: 'asc_sha_1', desc: '+35% Airborne Damage & +55% Increased Crit Chance', effects: { airPct: 35, crit: 55 } },
      { id: 'asc_sha_4', name: 'APEX: Living Shadow', req: 'asc_sha_2', desc: 'UNIQUE: Dodging leaves behind a Living Shadow Clone for 5s that mimics your attacks & active skills at 60% power with guaranteed Crits! Also triggers Shadow Blast (120% AoE) & +50% Crit Dmg.', effects: { dodgeBlast: 1, critDmg: 50, ascShadowPhantom: 1 } }
    ]
  },
  elementalist: {
    id: 'elementalist',
    cls: 'mage',
    name: 'Elementalist',
    tagline: 'Overwhelming elemental devastation and explosive ailments.',
    nodes: [
      { id: 'asc_ele_1', name: 'Shaper of Storms & Flame', desc: '+25% Elemental Damage & +15% Rune Proc Chance', effects: { elem: 25, proc: 15 } },
      { id: 'asc_ele_2', name: 'Pyre Detonation', req: 'asc_ele_1', desc: '+40% Burn Damage & Crits on Burning foes explode for 120% Fire', effects: { burnPct: 40, burnCritBoom: 1 } },
      { id: 'asc_ele_3', name: 'Shattering Winter', req: 'asc_ele_1', desc: '+25% Chill Chance & +35% Damage to Chilled/Frozen foes', effects: { chillBonus: 25, dmgVsChilled: 35 } },
      { id: 'asc_ele_4', name: 'APEX: Triune Resonance', req: 'asc_ele_2', desc: 'UNIQUE: Every hit chains Elemental Equilibrium (Burn + Chill + Shock simultaneously); targets with all 3 ailments detonate in a Tri-Elemental Convergence Star (240% Elem AoE, 1.8s CD). +30% AoE & +35% Elem Dmg.', effects: { aoePct: 30, elem: 35, ascElemTriune: 1 } }
    ]
  },
  stormweaver: {
    id: 'stormweaver',
    cls: 'mage',
    name: 'Stormweaver',
    tagline: 'Rapid-fire arcane casting with relentless chain lightning.',
    nodes: [
      { id: 'asc_sto_1', name: 'Tempest Surge', desc: '+15% Attack Speed, +15% Skill CDR, +25% Chain Damage', effects: { haste: 15, cdr: 15, chainPct: 25 } },
      { id: 'asc_sto_2', name: 'Overload Cascade', req: 'asc_sto_1', desc: '35% chance on hit to unleash free Chain Lightning', effects: { overloadProc: 35 } },
      { id: 'asc_sto_3', name: 'Arcane Velocity', req: 'asc_sto_1', desc: '+25% Wand & Staff Damage & +35% Increased Crit Chance', effects: { magicWepDmgPct: 25, crit: 35 } },
      { id: 'asc_sto_4', name: 'APEX: Arcane Storm Pylons', req: 'asc_sto_2', desc: 'UNIQUE: Active Skill casts deploy an Arcane Storm Pylon (max 2 for 7s) that zaps nearby foes every 0.65s with Chain Lightning (105% Elem + Shock)! +45% Skill Dmg & +20% CDR.', effects: { skillDmgPct: 45, cdr: 20, ascStormPylons: 1 } }
    ]
  },
  bloodmage: {
    id: 'bloodmage',
    cls: 'mage',
    name: 'Bloodmage',
    tagline: 'Forbidden crimson sorcery trading life for overwhelming power.',
    nodes: [
      { id: 'asc_blo_1', name: 'Crimson Vessel', desc: '+20% Max Life, +2.5% Life Leech, +12% Elemental Damage', effects: { maxLifePct: 20, leech: 2.5, elem: 12 } },
      { id: 'asc_blo_2', name: 'Vitality Conduit', req: 'asc_blo_1', desc: '+1% Elemental Damage per 18 Max Life', effects: { elemPer18Life: 1 } },
      { id: 'asc_blo_3', name: 'Rune Bloodbinding', req: 'asc_blo_1', desc: '+12% Elemental Damage & +5% Proc per Socketed Rune', effects: { elemPerRune: 12, procPerRune: 5 } },
      { id: 'asc_blo_4', name: 'APEX: Crimson Orb Harvest', req: 'asc_blo_2', desc: 'UNIQUE: Crits & kills condense up to 5 orbiting Sanguine Blood Orbs (+8% Elem/Crit Dmg each); Orbs unleash Blood Lances every 1.4s & shield you with a Crimson Burst when struck! DoTs also Leech Life.', effects: { dotLeech: 1, critDmg: 35, ascBloodOrbs: 1 } }
    ]
  },
  necrolord: {
    id: 'necrolord',
    cls: 'summoner',
    name: 'Hollow Shepherd',
    tagline: 'Command a relentless legion of Essence-bound minions and bone offerings.',
    nodes: [
      { id: 'asc_nec_1', name: 'Bone Legion', desc: '+1 Max Minion, +28% Minion Damage & +25 Max Essence', effects: { maxMinions: 1, minionDmgPct: 28, essenceFlat: 25 } },
      { id: 'asc_nec_2', name: 'Frenzied Horde', req: 'asc_nec_1', desc: '+30% Minion Attack Speed & +18% Minion Crit Chance', effects: { minionSpdPct: 30, minionCrit: 18 } },
      { id: 'asc_nec_3', name: 'Siphoning Tether', req: 'asc_nec_1', desc: '+22% Max Energy Shield, +20% ES Recharge & +25% Minion Crit', effects: { esPct: 22, esRechargePct: 20, minionCrit: 25 } },
      { id: 'asc_nec_4', name: 'APEX: Sovereign Bone Reaper', req: 'asc_nec_2', desc: 'UNIQUE: Raises a Permanent Void Bone-Reaper Sovereign (doesn’t count toward cap) that cleaves packs with Chaos Scythe arcs (220% Minion Dmg) & restores ES on crit! +2 Max Minions, +55% Minion Dmg & +20% Aura Effect.', effects: { maxMinions: 2, minionDmgPct: 55, auraEffPct: 20, ascNecroReaper: 1 } }
    ]
  },
  cistern_binder: {
    id: 'cistern_binder',
    cls: 'summoner',
    name: 'Cistern Binder',
    tagline: 'Radiant Aura architect layering towering Energy Shield over an empowered vanguard.',
    nodes: [
      { id: 'asc_cis_1', name: 'Radiant Conduit', desc: '+30% Aura Effect, +40 Max Essence & +80 Flat Energy Shield', effects: { auraEffPct: 30, essenceFlat: 40, maxES: 80 } },
      { id: 'asc_cis_2', name: 'Aegis Ward', req: 'asc_cis_1', desc: '+35% Max Energy Shield, +40% ES Recharge & +12% All Elem Res', effects: { esPct: 35, esRechargePct: 40, resAll: 12 } },
      { id: 'asc_cis_3', name: 'Gilded Constructs', req: 'asc_cis_1', desc: '+24% Minion Attack Speed, +36% Minion Damage & +10% Chaos Res', effects: { minionSpdPct: 24, minionDmgPct: 36, resChaos: 10 } },
      { id: 'asc_cis_4', name: 'APEX: Radiant Sanctuary', req: 'asc_cis_2', desc: 'UNIQUE: Project a shimmering Cistern Halo that pulses every 2.5s restoring 8% Max ES & scorching nearby foes for 155% Elem Dmg, plus Auras empower minions by +35% MORE! +45% Aura Effect, +1 Minion, +200 ES.', effects: { auraEffPct: 45, maxMinions: 1, maxES: 200, ascCisternHalo: 1 } }
    ]
  },
  wraithcaller: {
    id: 'wraithcaller',
    cls: 'summoner',
    name: 'Wraithcaller',
    tagline: 'Master of the Spectral Veil blending Chaos spells, Evasion, and phantom legions.',
    nodes: [
      { id: 'asc_wra_1', name: 'Veil Walker', desc: '+28% Spectral Form Duration, +220 Evasion & +25% Minion Damage', effects: { soulDurPct: 28, evasion: 220, minionDmgPct: 25 } },
      { id: 'asc_wra_2', name: 'Phantom Volley', req: 'asc_wra_1', desc: '+35% Active Skill Damage, +18% Skill CDR & +15% Chaos Res', effects: { skillDmgPct: 35, cdr: 18, resChaos: 15 } },
      { id: 'asc_wra_3', name: 'Spectral Choir', req: 'asc_wra_1', desc: '+1 Max Minion, +30% Minion Crit & +35% Crit Damage', effects: { maxMinions: 1, minionCrit: 30, critDmg: 35 } },
      { id: 'asc_wra_4', name: 'APEX: Undying Phantom Veil', req: 'asc_wra_2', desc: 'UNIQUE: Shifting into/out of Spectral Form summons 3 Phantom Revenants (6s) & every 2.2s your Veil fires piercing Chaos Soul Lances (145% Minion/Skill Dmg)! +45% Minion & Skill Dmg, -35% Lockout, +25% ES.', effects: { minionDmgPct: 45, skillDmgPct: 45, soulLockoutRed: 35, esPct: 25, ascWraithVeil: 1 } }
    ]
  },
  nightblade: {
    id: 'nightblade',
    cls: 'thief',
    name: 'Nightblade',
    tagline: 'Lethal dagger assassin weaving lethal crits, nightshade venom, and phantom evasion.',
    nodes: [
      { id: 'asc_nig_1', name: 'Lethal Precision', desc: '+0.6% Base Weapon Crit, +30% Crit Damage & +140 Flat Evasion', effects: { flatBaseCrit: 0.6, critDmg: 30, evasion: 140 } },
      { id: 'asc_nig_2', name: 'Venomous Ambush', req: 'asc_nig_1', desc: '+30% Poison Chance, +45% Poison Damage & +20% Damage vs Poisoned foes', effects: { poisonChance: 30, poisonPct: 45, dmgVsPoisoned: 20 } },
      { id: 'asc_nig_3', name: 'Veil Reflexes', req: 'asc_nig_1', desc: '+35% Increased Evasion, +22% Dodge Recovery & +10% Move Speed', effects: { evasionPct: 35, dodgeCd: 22, move: 10 } },
      { id: 'asc_nig_4', name: 'APEX: Nightblade Execution', req: 'asc_nig_2', desc: 'UNIQUE: Crits brand foes with Death-Mark—popping after 2.4s (or on kill) for 35% of all damage accumulated while marked as a Chaos Ambush Burst & trimming Dodge/Skill CDs! +22% Double-Hit, +55% Crit Dmg.', effects: { doubleHitChance: 22, critDmg: 55, skillDmgPct: 20, ascNightbladeMark: 1 } }
    ]
  },
  corsair: {
    id: 'corsair',
    cls: 'thief',
    name: 'Corsair',
    tagline: 'Dashing scimitar duelist turning swagger, evasion, and stolen gold into unstoppable tempo.',
    nodes: [
      { id: 'asc_cor_1', name: 'Harbor Footwork', desc: '+18% Melee Damage, +14% Attack Speed & +180 Flat Evasion', effects: { meleeDmgPct: 18, haste: 14, evasion: 180 } },
      { id: 'asc_cor_2', name: 'Plunderer’s Luck', req: 'asc_cor_1', desc: '+45% Gold Find, +25% Magic Find & +14% Move Speed', effects: { goldPct: 45, rarityPct: 25, move: 14 } },
      { id: 'asc_cor_3', name: 'Riposte Stance', req: 'asc_cor_1', desc: '+38% Increased Evasion, +15% All Elemental Res & +15% Skill CDR', effects: { evasionPct: 38, resAll: 15, cdr: 15 } },
      { id: 'asc_cor_4', name: 'APEX: Phantom Broadside', req: 'asc_cor_2', desc: 'UNIQUE: Every 5th melee swing or Dodge unleashes a Ghost-Ship Cannon Broadside (4 explosive cannonballs, 150% AoE each) & grants Plunder Tempo (+3% Attack Speed & +5% Gold/stack up to 10 stacks)! +32% Dmg, +18% Haste, +3% Leech.', effects: { dmgPct: 32, haste: 18, leech: 3, ascCorsairBroadside: 1 } }
    ]
  },
  arbalest: {
    id: 'arbalest',
    cls: 'thief',
    name: 'Arbalest',
    tagline: 'Master crossbow marksman firing piercing siege bolts and clockwork barrages.',
    nodes: [
      { id: 'asc_arb_1', name: 'Siege Quarrels', desc: '+22% Projectile Damage, +2 Bolt Pierce, +12% Attack Speed & +30% Reload Speed', effects: { projPct: 22, bonusPierce: 2, haste: 12, reloadSpeed: 30 } },
      { id: 'asc_arb_2', name: 'Clockwork Tension', req: 'asc_arb_1', desc: '+45% Crit Chance, +40% Crit Damage, +25% Reload Speed & +15% Skill CDR', effects: { crit: 45, critDmg: 40, reloadSpeed: 25, cdr: 15 } },
      { id: 'asc_arb_3', name: 'Vantage Point', req: 'asc_arb_1', desc: '+40% Far-Shot Damage, +20% Airborne Damage & +160 Flat Evasion', effects: { farPct: 40, airPct: 20, evasion: 160 } },
      { id: 'asc_arb_4', name: 'APEX: Clockwork Ballista', req: 'asc_arb_2', desc: 'UNIQUE: Deploys an autonomous Clockwork Siege Ballista beside you that tracks targets and fires piercing bolts (95% Weapon Dmg) sharing your Projectile & Crit mods! +35% Proj & Skill Dmg, +35% Reload, +0.8% Base Crit.', effects: { projPct: 35, skillDmgPct: 35, reloadSpeed: 35, flatBaseCrit: 0.8, aoePct: 20, ascArbalestTurret: 1 } }
    ]
  },
  powderwright: {
    id: 'powderwright',
    cls: 'gunblade',
    name: 'Powderwright',
    tagline: 'Hyper-charged revolver-bayonet duelist chaining explosive chamber blasts every few slashes.',
    nodes: [
      { id: 'asc_pow_1', name: 'Quick-Draw Cylinder', desc: '+35% Chamber Gain Speed, +14% Attack Speed & +18% Gunblade Damage', effects: { chamberGainPct: 35, haste: 14, dmgPct: 18 } },
      { id: 'asc_pow_2', name: 'Aether Detonation', req: 'asc_pow_1', desc: '+28% Elemental Damage, +24% AoE Radius & +16% Skill CDR', effects: { elem: 28, aoePct: 24, cdr: 16 } },
      { id: 'asc_pow_3', name: 'Hair-Trigger Recoil', req: 'asc_pow_1', desc: '+12% Move Speed, +24% Dodge Recovery & +30% Crit Chance', effects: { move: 12, dodgeCd: 24, crit: 30 } },
      { id: 'asc_pow_4', name: 'APEX: Chain-Fire Cylinder', req: 'asc_pow_2', desc: 'UNIQUE: Reaching Full Chamber triggers Chain-Fire Overdrive (3.5s)—attacks launch homing Powder Tracers (135% Fire-Phys AoE) without consuming your final blast for 2 extra shots! +50% Chamber Gain, +40% Skill Dmg.', effects: { chamberGainPct: 50, skillDmgPct: 40, dmgPct: 22, doubleHitChance: 18, ascPowderChain: 1 } }
    ]
  },
  vanguard_breaker: {
    id: 'vanguard_breaker',
    cls: 'gunblade',
    name: 'Vanguard Breaker',
    tagline: 'Point-blank shotgunblade breacher blending iron resilience with devastating dragonsbreath cones.',
    nodes: [
      { id: 'asc_van_1', name: 'Trench Breacher', desc: '+22% Melee & Projectile Damage, +25 Armor & +14% Max Life', effects: { meleeDmgPct: 22, projPct: 22, armor: 25, maxLifePct: 14 } },
      { id: 'asc_van_2', name: 'Dragonsbreath Choke', req: 'asc_van_1', desc: '+34% AoE Radius, +16% Armor Penetration & +25% Chamber Gain Speed', effects: { aoePct: 34, armorPen: 16, chamberGainPct: 25 } },
      { id: 'asc_van_3', name: 'Brass Bulwark', req: 'asc_van_1', desc: '+3% Life Leech, +10% All Elem Res & +8% Damage Reduction', effects: { leech: 3, resAll: 10, dmgReduce: 8 } },
      { id: 'asc_van_4', name: 'APEX: Trench Siege Bunker', req: 'asc_van_2', desc: 'UNIQUE: Gun-Form blasts raise a Brass Shockwave Barrier (+22% Damage Reduction & +30% AoE/Melee Dmg for 4s) and fire a point-blank Grapeshot Breacher Cone that Sunders armor & heals 5% Life! +38% Dmg, +45% Crit Dmg.', effects: { dmgPct: 38, critDmg: 45, chamberGainPct: 25, ascVanguardSiege: 1 } }
    ]
  },
  rail_sovereign: {
    id: 'rail_sovereign',
    cls: 'gunblade',
    name: 'Rail Sovereign',
    tagline: 'Precision rifleblade marksman discharging piercing rail-beams with lethal overcrit force.',
    nodes: [
      { id: 'asc_rai_1', name: 'Rifled Bayonet', desc: '+0.6% Base Weapon Crit, +25% Projectile Damage & +2 Pierce', effects: { flatBaseCrit: 0.6, projPct: 25, bonusPierce: 2 } },
      { id: 'asc_rai_2', name: 'Capacitor Coil', req: 'asc_rai_1', desc: '+30% Chamber Gain Speed, +45% Crit Damage & +15% Elem Pen', effects: { chamberGainPct: 30, critDmg: 45, elemPen: 15 } },
      { id: 'asc_rai_3', name: 'Ballistic Telemetry', req: 'asc_rai_1', desc: '+35% Far-Shot Damage, +35% Crit Chance & +20% Reload Speed', effects: { farPct: 35, crit: 35, reloadSpeed: 20 } },
      { id: 'asc_rai_4', name: 'APEX: Orbital Rail Calibration', req: 'asc_rai_2', desc: 'UNIQUE: Piercing & Gun-Form hits charge Rail Resonance (1–5); at 5 stacks call down a screen-spanning Hyper-Velocity Orbital Rail Strike (460% guaranteed Overcrit)! Unlocks OVERCRIT, +35% Dmg, +40% Crit Dmg.', effects: { overcritEnabled: 1, dmgPct: 35, critDmg: 40, chamberGainPct: 25, ascRailHyper: 1 } }
    ]
  },
  aether_archon: {
    id: 'aether_archon',
    cls: 'spellblade',
    name: 'Aether Archon',
    tagline: 'Sovereign of conjured blades who manifests an autonomous orbital arsenal of Astral Swords.',
    nodes: [
      { id: 'asc_sba_1', name: 'Runic Armament', desc: '+25% Spellweave Gain Speed, +20% Melee & Elemental Damage, +35 Flat ES', effects: { spellweaveGainPct: 25, meleeDmgPct: 20, elem: 20, maxES: 35 } },
      { id: 'asc_sba_2', name: 'Arcane Resonance', req: 'asc_sba_1', desc: '+18% Skill CDR, +28% Active Skill Damage & +6 Mana on Hit', effects: { cdr: 18, skillDmgPct: 28, manaOnHit: 6 } },
      { id: 'asc_sba_3', name: 'Prismatic Edge', req: 'asc_sba_1', desc: '+18% Elemental Penetration, +35% Crit Chance & +25% AoE Radius', effects: { elemPen: 18, crit: 35, aoePct: 25 } },
      { id: 'asc_sba_4', name: 'APEX: Astral Arsenal', req: 'asc_sba_2', desc: 'UNIQUE (SPELLBLADE ONLY): Full Spellweave manifests up to 6 orbiting Floating Astral Swords that autonomously slash nearby foes (95% Elem each). Casting ANY Active Skill launches ALL orbiting swords in a converging Astral Execution Volley (140% guaranteed Elem Crit each) & refunds 15% Mana & ES! +35% Elem & Melee Dmg.', effects: { elem: 35, meleeDmgPct: 35, spellweaveGainPct: 35, ascSpellbladeArsenal: 1 } }
    ]
  },
  chrono_duelist: {
    id: 'chrono_duelist',
    cls: 'spellblade',
    name: 'Chrono Duelist',
    tagline: 'Hyper-swift temporal fencer splitting space-time to duel alongside a lethal Chrono-Rift Afterimage.',
    nodes: [
      { id: 'asc_sbc_1', name: 'Quicksilver Weave', desc: '+16% Attack Speed, +12% Move Speed, +20% Dodge Recovery & +25% Spellweave Gain', effects: { haste: 16, move: 12, dodgeCd: 20, spellweaveGainPct: 25 } },
      { id: 'asc_sbc_2', name: 'Temporal Precision', req: 'asc_sbc_1', desc: '+0.7% Base Weapon Crit, +45% Crit Damage & +15% Double-Hit Chance', effects: { flatBaseCrit: 0.7, critDmg: 45, doubleHitChance: 15 } },
      { id: 'asc_sbc_3', name: 'Phase Siphon', req: 'asc_sbc_1', desc: '+22% Skill CDR, +2.2% Mana Leech & +18% Evasion Rating', effects: { cdr: 22, manaLeech: 2.2, evasionPct: 18 } },
      { id: 'asc_sbc_4', name: 'APEX: Chrono-Rift Afterimage', req: 'asc_sbc_2', desc: 'UNIQUE (SPELLBLADE ONLY): Active Skills & Full-Spellweave Surges anchor a shimmering Temporal Afterimage for 4s that echoes your swings and fires a synchronized Spell-Blade Tether Beam between you & your Echo (220% guaranteed OVERCRIT)! Echo kills trim -0.4s off all Active Skill Cooldowns. Unlocks OVERCRIT & +40% Crit Dmg.', effects: { overcritEnabled: 1, critDmg: 40, haste: 14, ascSpellbladeChrono: 1 } }
    ]
  },
  catalyst_templar: {
    id: 'catalyst_templar',
    cls: 'spellblade',
    name: 'Catalyst Templar',
    tagline: 'Armored battlemage turning heavy Catalyst Mauls & Staffblades into supercritical gravity reactors.',
    nodes: [
      { id: 'asc_sbt_1', name: 'Crucible Plating', desc: '+30 Armor, +85 Flat ES, +18% Max Life & +25% 2H/Spellblade Damage', effects: { armor: 30, maxES: 85, maxLifePct: 18, twoHandDmgPct: 25, elem: 18 } },
      { id: 'asc_sbt_2', name: 'Supercritical Core', req: 'asc_sbt_1', desc: '+34% AoE Radius, +30% Spellweave Gain & +14% All Elemental Res', effects: { aoePct: 34, spellweaveGainPct: 30, resAll: 14 } },
      { id: 'asc_sbt_3', name: 'Aether Bastion', req: 'asc_sbt_1', desc: '+35% ES Recharge Rate, +8% Damage Reduction & +3% Life Leech', effects: { esRechargePct: 35, dmgReduce: 8, leech: 3 } },
      { id: 'asc_sbt_4', name: 'APEX: Living Catalyst Singularity', req: 'asc_sbt_2', desc: 'UNIQUE (SPELLBLADE ONLY): Every 3rd Spellweave Discharge or Heavy Slam detonates a Supercritical Gravity Singularity pulling foes inward, dealing 320% Tri-Elemental Meltdown AoE + Brittle + Sunder, and restoring 18% Max ES & 12% Max Life! +40% Skill & Elem Dmg, +25% ES.', effects: { skillDmgPct: 40, elem: 40, esPct: 25, ascSpellbladeCatalyst: 1 } }
    ]
  }
};

export interface SkillWebData {
  nodes: WebNode[];
  byId: Record<string, WebNode>;
  edges: [string, string][];
  adj: Record<string, string[]>;
}

function buildWeb(): SkillWebData {
  const nodes: WebNode[] = [];
  const byId: Record<string, WebNode> = {};
  const edges: [string, string][] = [];
  const adj: Record<string, string[]> = {};

  function add(n: WebNode) {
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

  // 1. Class Starting Nodes (Reshaped & evenly balanced around expanded inner ring r=162 for all 7 classes + 3 hybrid crossroads!)
  const pWar = polar(132, 162);
  add({
    id: 'start_melee',
    name: 'Warrior Origin',
    kind: 'start',
    cls: 'melee',
    attr: 'str',
    x: pWar.x,
    y: pWar.y,
    desc: 'Warrior Starting Node · +10 Strength, +15 Max Life',
    effects: { str: 10, maxLife: 15 }
  });

  const pSb = polar(170, 162);
  add({
    id: 'start_spellblade',
    name: 'Spellblade Origin',
    kind: 'start',
    cls: 'spellblade',
    attr: 'hybrid',
    x: pSb.x,
    y: pSb.y,
    desc: 'Spellblade Starting Node · +6 STR, +6 INT, +15% Spellweave Gain, +10% Melee & Elemental Damage, +18 Flat ES',
    effects: { str: 6, int: 6, spellweaveGainPct: 15, meleeDmgPct: 10, elem: 10, maxES: 18 }
  });

  const pRan = polar(20, 162);
  add({
    id: 'start_ranger',
    name: 'Ranger Origin',
    kind: 'start',
    cls: 'ranger',
    attr: 'dex',
    x: pRan.x,
    y: pRan.y,
    desc: 'Ranger Starting Node · +10 Dexterity, +3% Attack Speed',
    effects: { dex: 10, haste: 3 }
  });

  const pMag = polar(270, 162);
  add({
    id: 'start_mage',
    name: 'Mage Origin',
    kind: 'start',
    cls: 'mage',
    attr: 'int',
    x: pMag.x,
    y: pMag.y,
    desc: 'Mage Starting Node · +10 Intelligence, +6% Elemental Damage',
    effects: { int: 10, elem: 6 }
  });

  const pThi = polar(342, 162);
  add({
    id: 'start_thief',
    name: 'Thief Origin',
    kind: 'start',
    cls: 'thief',
    attr: 'dex',
    x: pThi.x,
    y: pThi.y,
    desc: 'Thief Starting Node · +10 Dexterity, +60 Flat Evasion, +10% Crit Chance, +12% Reload Speed',
    effects: { dex: 10, evasion: 60, crit: 10, reloadSpeed: 12 }
  });

  // 3 Center-Ring Hybrid Bridge Nodes connecting the Class Domains cleanly
  const bSW_N = polar(202, 162);
  add({
    id: 'hub_str_int',
    name: 'Templar Crossroad',
    kind: 'attr',
    attr: 'hybrid',
    x: bSW_N.x,
    y: bSW_N.y,
    desc: '+6 Strength, +6 Intelligence, +5 Armor',
    effects: { str: 6, int: 6, armor: 5 }
  });
  const bSE_N = polar(306, 162);
  add({
    id: 'hub_dex_int',
    name: 'Shadow Crossroad',
    kind: 'attr',
    attr: 'hybrid',
    x: bSE_N.x,
    y: bSE_N.y,
    desc: '+6 Dexterity, +6 Intelligence, +8% Increased Crit Chance',
    effects: { dex: 6, int: 6, crit: 8 }
  });
  const bS = polar(92, 162);
  add({
    id: 'hub_str_dex',
    name: 'Gladiator Crossroad',
    kind: 'attr',
    attr: 'hybrid',
    x: bS.x,
    y: bS.y,
    desc: '+6 Strength, +6 Dexterity, +12 Max Life',
    effects: { str: 6, dex: 6, maxLife: 12 }
  });

  const pGb = polar(56, 162);
  add({
    id: 'start_gunblade',
    name: 'Gunblade Origin',
    kind: 'start',
    cls: 'gunblade',
    attr: 'hybrid',
    x: pGb.x,
    y: pGb.y,
    desc: 'Gunblade Starting Node · +6 STR, +6 DEX, +15% Chamber Gain Speed, +10% Gunblade Damage',
    effects: { str: 6, dex: 6, chamberGainPct: 15, dmgPct: 10 }
  });

  const pSum = polar(234, 162);
  add({
    id: 'start_summoner',
    name: 'Summoner Origin',
    kind: 'start',
    cls: 'summoner',
    attr: 'int',
    x: pSum.x,
    y: pSum.y,
    desc: 'Summoner Starting Node · +10 Intelligence, +25 Max Essence, +15% Minion Damage, +25 Flat ES',
    effects: { int: 10, essenceFlat: 25, minionDmgPct: 15, maxES: 25 }
  });

  link('start_melee', 'start_spellblade');
  link('start_spellblade', 'hub_str_int');
  link('hub_str_int', 'start_summoner');
  link('start_summoner', 'start_mage');
  link('start_mage', 'hub_dex_int');
  link('hub_dex_int', 'start_thief');
  link('start_thief', 'start_ranger');
  link('start_ranger', 'start_gunblade');
  link('start_gunblade', 'hub_str_dex');
  link('hub_str_dex', 'start_melee');
  link('start_summoner', 'sp_strint_0');
  link('start_gunblade', 'sp_dex_0');
  link('start_gunblade', 'sp_strdex_0');

  // 2. Six Core Radial Spokes + Dedicated 7th Spellblade Spoke (reshaped angles for balanced 7-class geometry)
  const spokes: {
    key: string;
    deg: number;
    attr: AttrKind;
    hub: string;
    labels: [string, string, string];
  }[] = [
    { key: 'str', deg: 136, attr: 'str', hub: 'start_melee', labels: ['Might', 'Brawn', 'Titan'] },
    { key: 'strint', deg: 210, attr: 'hybrid', hub: 'hub_str_int', labels: ['Resolve', 'Sanctity', 'Bulwark'] },
    { key: 'int', deg: 270, attr: 'int', hub: 'start_mage', labels: ['Arcana', 'Mind', 'Insight'] },
    { key: 'dexint', deg: 330, attr: 'hybrid', hub: 'hub_dex_int', labels: ['Cunning', 'Guile', 'Phantom'] },
    { key: 'dex', deg: 30, attr: 'dex', hub: 'start_ranger', labels: ['Agility', 'Grace', 'Zephyr'] },
    { key: 'strdex', deg: 90, attr: 'hybrid', hub: 'hub_str_dex', labels: ['Valor', 'Verve', 'Arena'] }
  ];

  const radii = [235, 390, 565, 725, 930, 1100, 1270, 1440];
  spokes.forEach((sp) => {
    let prev = sp.hub;
    radii.forEach((r, idx) => {
      const id = `sp_${sp.key}_${idx}`;
      const pt = polar(sp.deg, r);
      let name = '';
      let desc = '';
      const effects: Record<string, number> = {};
      const lbl =
        idx < 3
          ? sp.labels[idx]
          : idx === 3
            ? sp.labels[2] + ' Mastery'
            : idx === 4
              ? sp.labels[2] + ' Zenith'
              : idx === 5
                ? sp.labels[2] + ' Pinnacle'
                : idx === 6
                  ? sp.labels[2] + ' Sovereign'
                  : sp.labels[2] + ' Ascendant';
      if (sp.attr === 'str') {
        name = `${lbl} (STR)`;
        const val = idx >= 6 ? 20 : idx >= 4 ? 16 : idx >= 2 ? 12 : 10;
        effects.str = val;
        desc = `+${val} Strength`;
      } else if (sp.attr === 'dex') {
        name = `${lbl} (DEX)`;
        const val = idx >= 4 ? 16 : idx >= 2 ? 12 : 10;
        effects.dex = val;
        desc = `+${val} Dexterity`;
      } else if (sp.attr === 'int') {
        name = `${lbl} (INT)`;
        const val = idx >= 4 ? 16 : idx >= 2 ? 12 : 10;
        effects.int = val;
        desc = `+${val} Intelligence`;
      } else if (sp.key === 'strint') {
        name = `${lbl} (STR/INT)`;
        const val = idx >= 4 ? 8 : 6;
        effects.str = val;
        effects.int = val;
        desc = `+${val} Strength, +${val} Intelligence`;
      } else if (sp.key === 'dexint') {
        name = `${lbl} (DEX/INT)`;
        const val = idx >= 4 ? 8 : 6;
        effects.dex = val;
        effects.int = val;
        desc = `+${val} Dexterity, +${val} Intelligence`;
      } else {
        name = `${lbl} (STR/DEX)`;
        const val = idx >= 4 ? 8 : 6;
        effects.str = val;
        effects.dex = val;
        desc = `+${val} Strength, +${val} Dexterity`;
      }
      add({ id, name, kind: 'attr', attr: sp.attr, x: pt.x, y: pt.y, desc, effects });
      link(prev, id);
      prev = id;
    });
  });

  // Connect concentric spider-web rings between adjacent spokes with travel nodes
  const ringDefs: { rIdx: number; r: number; label: string }[] = [
    { rIdx: 0, r: 235, label: 'Inner' },
    { rIdx: 1, r: 390, label: 'Mid' },
    { rIdx: 2, r: 565, label: 'Outer' },
    { rIdx: 3, r: 725, label: 'Deep' },
    { rIdx: 4, r: 930, label: 'Grand' },
    { rIdx: 5, r: 1100, label: 'Astral' },
    { rIdx: 6, r: 1270, label: 'Sovereign' },
    { rIdx: 7, r: 1440, label: 'Ascendant' }
  ];
  ringDefs.forEach((rd) => {
    for (let i = 0; i < spokes.length; i++) {
      const a = spokes[i];
      const b = spokes[(i + 1) % spokes.length];
      const degMid = a.deg + (((b.deg - a.deg + 360) % 360) / 2);
      const id = `ring_${rd.rIdx}_${i}`;
      const pt = polar(degMid, rd.r);
      const effects: Record<string, number> = {};
      let desc = '';
      if (i === 0) {
        effects.str = 5;
        effects.int = 5;
        effects.armor = 3;
        desc = '+5 Strength, +5 Intelligence, +3 Armor';
      } else if (i === 1) {
        effects.int = 8;
        effects.elem = 4;
        desc = '+8 Intelligence, +4% Elemental Damage';
      } else if (i === 2) {
        effects.dex = 5;
        effects.int = 5;
        effects.crit = 6;
        desc = '+5 Dexterity, +5 Intelligence, +6% Increased Crit Chance';
      } else if (i === 3) {
        effects.dex = 8;
        effects.haste = 2;
        desc = '+8 Dexterity, +2% Attack Speed';
      } else if (i === 4) {
        effects.str = 5;
        effects.dex = 5;
        effects.maxLife = 8;
        desc = '+5 Strength, +5 Dexterity, +8 Max Life';
      } else {
        effects.str = 8;
        effects.maxLife = 10;
        desc = '+8 Strength, +10 Max Life';
      }
      add({
        id,
        name: `${rd.label} Web Crossing`,
        kind: 'attr',
        attr: 'hybrid',
        x: pt.x,
        y: pt.y,
        desc,
        effects
      });
      link(`sp_${a.key}_${rd.rIdx}`, id);
      link(id, `sp_${b.key}_${rd.rIdx}`);
    }
  });

  // 2b. Dedicated 7th Radial Spoke for Spellblade (deg=172°, spanning Inner → Ascendant & cross-bridged into STR and STR/INT!)
  const sbSpokeLabels = [
    'Runeforge',
    'Spellsteel',
    'Aetherbrand',
    'Aetherbrand Mastery',
    'Aetherbrand Zenith',
    'Aetherbrand Pinnacle',
    'Aetherbrand Sovereign',
    'Aetherbrand Ascendant'
  ];
  let prevSb = 'start_spellblade';
  radii.forEach((r, idx) => {
    const id = `sp_spellblade_${idx}`;
    const pt = polar(172, r);
    const val = idx >= 6 ? 10 : idx >= 4 ? 8 : 6;
    add({
      id,
      name: `${sbSpokeLabels[idx]} (STR/INT)`,
      kind: 'attr',
      attr: 'hybrid',
      x: pt.x,
      y: pt.y,
      desc: `+${val} Strength, +${val} Intelligence, +${idx >= 4 ? 8 : 5}% Spellweave Gain`,
      effects: { str: val, int: val, spellweaveGainPct: idx >= 4 ? 8 : 5 }
    });
    link(prevSb, id);
    link(id, `ring_${idx}_0`);
    if (idx <= 2 || idx === 4 || idx === 6) link(id, `sp_str_${idx}`);
    prevSb = id;
  });

  // Helper to build a Lesser -> Lesser -> Major cluster loop off an anchor node
  interface ClusterDef {
    id: string;
    anchor: string;
    secondAnchor?: string;
    deg: number;
    rBase: number;
    spreadDeg: number;
    attr: AttrKind;
    lesserA: { name: string; desc: string; effects: Record<string, number> };
    lesserB: { name: string; desc: string; effects: Record<string, number> };
    lesserC?: { name: string; desc: string; effects: Record<string, number> };
    major: { name: string; desc: string; effects: Record<string, number> };
  }

  function addCluster(c: ClusterDef) {
    const pA = polar(c.deg - c.spreadDeg, c.rBase);
    const pB = polar(c.deg + c.spreadDeg, c.rBase);
    const pM = polar(c.deg, c.rBase + (c.lesserC ? 92 : 68));

    add({ id: `${c.id}_a`, name: c.lesserA.name, kind: 'lesser', attr: c.attr, x: pA.x, y: pA.y, desc: c.lesserA.desc, effects: c.lesserA.effects });
    add({ id: `${c.id}_b`, name: c.lesserB.name, kind: 'lesser', attr: c.attr, x: pB.x, y: pB.y, desc: c.lesserB.desc, effects: c.lesserB.effects });
    add({ id: `${c.id}_m`, name: c.major.name, kind: 'major', attr: c.attr, x: pM.x, y: pM.y, desc: c.major.desc, effects: c.major.effects });

    link(c.anchor, `${c.id}_a`);
    link(c.anchor, `${c.id}_b`);
    if (c.secondAnchor) {
      link(c.secondAnchor, `${c.id}_a`);
      link(c.secondAnchor, `${c.id}_b`);
    }
    if (c.lesserC) {
      const pC = polar(c.deg, c.rBase + 40);
      add({ id: `${c.id}_c`, name: c.lesserC.name, kind: 'lesser', attr: c.attr, x: pC.x, y: pC.y, desc: c.lesserC.desc, effects: c.lesserC.effects });
      link(`${c.id}_a`, `${c.id}_c`);
      link(`${c.id}_b`, `${c.id}_c`);
      link(`${c.id}_c`, `${c.id}_m`);
    } else {
      link(`${c.id}_a`, `${c.id}_m`);
      link(`${c.id}_b`, `${c.id}_m`);
    }
  }

  // 3. Thematic Clusters across the entire Spider Web
  const clusters: ClusterDef[] = [
    // STR Sector (150°)
    {
      id: 'cl_life',
      anchor: 'sp_str_0',
      deg: 132,
      rBase: 300,
      spreadDeg: 6,
      attr: 'str',
      lesserA: { name: 'Stout Heart', desc: '+15 Max Life, +3% Max Life', effects: { maxLife: 15, maxLifePct: 3 } },
      lesserB: { name: 'Warm Blood', desc: '+15 Max Life, +1.2 Life Regen/s', effects: { maxLife: 15, regen: 1.2 } },
      major: { name: "Juggernaut's Vitality", desc: '+45 Max Life, +12% Max Life, +3 Life Regen/s', effects: { maxLife: 45, maxLifePct: 12, regen: 3 } }
    },
    {
      id: 'cl_plate',
      anchor: 'sp_str_1',
      deg: 168,
      rBase: 450,
      spreadDeg: 6,
      attr: 'str',
      lesserA: { name: 'Steel Rivets', desc: '+8 Armor, +10% Armor from Chestpiece & Helm', effects: { armor: 8, helmChestArmorPct: 10 } },
      lesserB: { name: 'Iron Scales', desc: '+8 Armor, +1% Damage Reduction', effects: { armor: 8, dmgReduce: 1 } },
      lesserC: { name: 'Tempered Core', desc: '+12 Armor, +4% Max Life', effects: { armor: 12, maxLifePct: 4 } },
      major: { name: 'Fortress Plate', desc: '+24 Armor, +30% Armor from Chest & Helm, +4% Damage Reduction', effects: { armor: 24, helmChestArmorPct: 30, dmgReduce: 4 } }
    },
    {
      id: 'cl_2h',
      anchor: 'sp_str_2',
      deg: 140,
      rBase: 635,
      spreadDeg: 5,
      attr: 'str',
      lesserA: { name: 'Heavy Swing', desc: '+8% Two-Handed Weapon Damage', effects: { twoHandDmgPct: 8 } },
      lesserB: { name: 'Momentum Cleave', desc: '+4% Two-Handed Attack Speed, +6% Physical Damage', effects: { twoHandSpdPct: 4, physDmgPct: 6 } },
      major: { name: 'Colossus Mastery', desc: '+22% Two-Handed Damage, +10% Two-Handed Speed, +20% Crit Damage', effects: { twoHandDmgPct: 22, twoHandSpdPct: 10, critDmg: 20 } }
    },
    {
      id: 'cl_crush',
      anchor: 'sp_str_2',
      deg: 162,
      rBase: 635,
      spreadDeg: 5,
      attr: 'str',
      lesserA: { name: 'Merciless Edge', desc: '+8% Melee Damage, +8% Low-Life Execution Damage', effects: { meleeDmgPct: 8, wExec: 8 } },
      lesserB: { name: 'Bone Breaker', desc: '+10% Crit Damage, +6% Melee Damage', effects: { critDmg: 10, meleeDmgPct: 6 } },
      major: { name: 'Skullcrusher', desc: '+18% Melee Damage, +25% Low-Life Exec, +25% Crit Damage', effects: { meleeDmgPct: 18, wExec: 25, critDmg: 25 } }
    },
    {
      id: 'cl_thorns',
      anchor: 'sp_str_1',
      deg: 132,
      rBase: 455,
      spreadDeg: 5,
      attr: 'str',
      lesserA: { name: 'Barbed Guard', desc: '+6 Armor, +25% Thorns Blast on hit', effects: { armor: 6, thornsPct: 25 } },
      lesserB: { name: 'Steadfast Stance', desc: '+2% Damage Reduction, +10 Max Life', effects: { dmgReduce: 2, maxLife: 10 } },
      major: { name: 'Spiked Bulwark', desc: '+16 Armor, +80% Thorns Blast on hit, +5% Damage Reduction', effects: { armor: 16, thornsPct: 80, dmgReduce: 5 } }
    },

    // STR/INT Sector (210°)
    {
      id: 'cl_shield',
      anchor: 'sp_strint_0',
      deg: 192,
      rBase: 300,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Shield Wall', desc: '+10% Shield Armor, +5 Armor', effects: { shieldArmorPct: 10, armor: 5 } },
      lesserB: { name: 'Deflection', desc: '+2% Damage Reduction with a Shield', effects: { shieldDmgReduce: 2 } },
      major: { name: 'Aegis Bearer', desc: '+35% Shield Armor, +6% Damage Reduction & +15 Armor while holding a Shield', effects: { shieldArmorPct: 35, shieldDmgReduce: 6, armor: 15 } }
    },
    {
      id: 'cl_fire',
      anchor: 'sp_strint_1',
      deg: 224,
      rBase: 455,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Kindling Spark', desc: '+8% Elemental Damage, +4% Fire Rune Proc', effects: { elem: 8, proc: 4 } },
      lesserB: { name: 'Smoldering Ash', desc: '+14% Burn Damage', effects: { burnPct: 14 } },
      lesserC: { name: 'Seared Flesh', desc: '+10% Burn Damage, +6% Elemental Damage', effects: { burnPct: 10, elem: 6 } },
      major: { name: 'Cinder Judgement', desc: '+28% Burn Damage, +16% Elemental Damage, +10% Rune Proc', effects: { burnPct: 28, elem: 16, proc: 10 } }
    },
    {
      id: 'cl_warlord',
      anchor: 'sp_strint_1',
      deg: 196,
      rBase: 455,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Battle Cadence', desc: '+5% Skill Cooldown Recovery, +2% Attack Speed', effects: { cdr: 5, haste: 2 } },
      lesserB: { name: 'Arcane Steel', desc: '+6% Global Damage, +6% Elemental Damage', effects: { dmgPct: 6, elem: 6 } },
      major: { name: 'Spellblade Tempo', desc: '+14% Skill CDR, +8% Attack Speed, Casting a Skill heals 5% Max Life', effects: { cdr: 14, haste: 8, skillHealPct: 5 } }
    },
    {
      id: 'cl_flask',
      anchor: 'sp_strint_2',
      deg: 218,
      rBase: 635,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Deep Vials', desc: '+10% Flask Fill Gained, +6% Flask Healing', effects: { flaskFillPct: 10, flaskPct: 6 } },
      lesserB: { name: 'Distilled Draft', desc: '+12% Flask Healing, +10 Max Life', effects: { flaskPct: 12, maxLife: 10 } },
      major: { name: "Alchemist's Belt", desc: '+25% Flask Healing, +25% Flask Fill, +10% Healing per equipped Flask', effects: { flaskPct: 25, flaskFillPct: 25, flaskPerFlask: 10 } }
    },

    // INT Sector (270°)
    {
      id: 'cl_wandstaff',
      anchor: 'sp_int_0',
      deg: 252,
      rBase: 300,
      spreadDeg: 6,
      attr: 'int',
      lesserA: { name: 'Runed Rod', desc: '+8% Wand & Staff Damage', effects: { magicWepDmgPct: 8 } },
      lesserB: { name: 'Expanding Pulse', desc: '+8% Spell Blast Radius, +5% Elemental Damage', effects: { aoePct: 8, elem: 5 } },
      major: { name: 'Archmage Focus', desc: '+22% Wand & Staff Damage, +24% Spell AoE Radius, +12% Elemental Damage', effects: { magicWepDmgPct: 22, aoePct: 24, elem: 12 } }
    },
    {
      id: 'cl_storm',
      anchor: 'sp_int_1',
      deg: 254,
      rBase: 455,
      spreadDeg: 6,
      attr: 'int',
      lesserA: { name: 'Static Charge', desc: '+15% Chain Lightning Damage, +2% Attack Speed', effects: { chainPct: 15, haste: 2 } },
      lesserB: { name: 'Forked Spark', desc: '+8% Elemental Damage, +4% Rune Proc', effects: { elem: 8, proc: 4 } },
      lesserC: { name: 'High Voltage', desc: '+15% Chain Lightning Damage, +12% Increased Crit Chance', effects: { chainPct: 15, crit: 12 } },
      major: { name: 'Tempest Conduit', desc: '+35% Chain Lightning Damage, +12% Attack Speed, 15% Overload Lightning Proc', effects: { chainPct: 35, haste: 12, overloadProc: 15 } }
    },
    {
      id: 'cl_frost',
      anchor: 'sp_int_1',
      deg: 286,
      rBase: 455,
      spreadDeg: 6,
      attr: 'int',
      lesserA: { name: 'Biting Wind', desc: '+8% Chill Chance on hit, +6% Elemental Damage', effects: { chillBonus: 8, elem: 6 } },
      lesserB: { name: 'Shatter Point', desc: '+12% Damage to Chilled/Frozen foes', effects: { dmgVsChilled: 12 } },
      major: { name: 'Permafrost Core', desc: '+18% Chill Chance, +28% Damage to Chilled/Frozen foes, +10% Elemental Damage', effects: { chillBonus: 18, dmgVsChilled: 28, elem: 10 } }
    },
    {
      id: 'cl_runes',
      anchor: 'sp_int_2',
      deg: 258,
      rBase: 635,
      spreadDeg: 5,
      attr: 'int',
      lesserA: { name: 'Etched Sigils', desc: '+6% Rune Proc Chance', effects: { proc: 6 } },
      lesserB: { name: 'Harmonic Socket', desc: '+4% Elemental Damage per Socketed Rune', effects: { elemPerRune: 4 } },
      major: { name: 'Rune Grandmaster', desc: '+14% Rune Proc Chance, +8% Elemental Damage & +3% Proc per Socketed Rune', effects: { proc: 14, elemPerRune: 8, procPerRune: 3 } }
    },
    {
      id: 'cl_grimoire',
      anchor: 'sp_int_2',
      deg: 282,
      rBase: 635,
      spreadDeg: 5,
      attr: 'int',
      lesserA: { name: 'Arcane Ink', desc: '+10% Elemental Damage while holding a Grimoire', effects: { grimoireElemPct: 10 } },
      lesserB: { name: 'Quickened Chant', desc: '+6% Skill Cooldown Recovery', effects: { cdr: 6 } },
      major: { name: 'Forbidden Grimoire', desc: '+28% Elemental Damage & +14% Skill CDR while holding a Grimoire', effects: { grimoireElemPct: 28, grimoireCdr: 14 } }
    },

    // DEX/INT Sector (330°)
    {
      id: 'cl_venom',
      anchor: 'sp_dexint_0',
      deg: 312,
      rBase: 300,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Coated Edge', desc: '+8% Poison Chance on hit, +10% Poison Damage', effects: { poisonChance: 8, poisonPct: 10 } },
      lesserB: { name: 'Vile Brew', desc: '+14% Poison Damage, +4% Rune Proc', effects: { poisonPct: 14, proc: 4 } },
      major: { name: 'Plague Alchemist', desc: '+32% Poison Damage, +16% Poison Chance, +20% Hit Damage vs Poisoned foes', effects: { poisonPct: 32, poisonChance: 16, dmgVsPoisoned: 20 } }
    },
    {
      id: 'cl_wind',
      anchor: 'sp_dexint_1',
      deg: 344,
      rBase: 455,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Fleet Stride', desc: '+2% Move Speed, +6% Dodge Recovery', effects: { move: 2, dodgeCd: 6 } },
      lesserB: { name: 'Vaulting Strike', desc: '+12% Airborne Damage, +2% Move Speed', effects: { airPct: 12, move: 2 } },
      major: { name: 'Windstalker', desc: '+8% Move Speed, +20% Dodge Recovery, +22% Airborne Damage', effects: { move: 8, dodgeCd: 20, airPct: 22 } }
    },
    {
      id: 'cl_crit',
      anchor: 'sp_dexint_1',
      deg: 316,
      rBase: 455,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Keen Eye', desc: '+12% Increased Crit Chance', effects: { crit: 12 } },
      lesserB: { name: 'True Strike', desc: '+12% Crit Damage, +10% Increased Crit Chance', effects: { critDmg: 12, crit: 10 } },
      lesserC: { name: 'Vital Piercer', desc: '+15% Crit Damage, +2% Attack Speed', effects: { critDmg: 15, haste: 2 } },
      major: { name: 'Heartseeker', desc: '+35% Increased Crit Chance, +40% Crit Damage', effects: { crit: 35, critDmg: 40 } }
    },
    {
      id: 'cl_rings',
      anchor: 'sp_dexint_2',
      deg: 336,
      rBase: 635,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Gilded Finger', desc: '+10% Gold Find, +2% Damage per equipped Ring', effects: { goldPct: 10, dmgPerRing: 2 } },
      lesserB: { name: 'Band of Life', desc: '+4 Max Life per equipped Ring, +8% XP Bonus', effects: { lifePerRing: 4, xpPct: 8 } },
      major: { name: 'Sovereign of Rings', desc: '+4% Total Damage & +8 Max Life per equipped Ring (scales up to 10 Rings!)', effects: { dmgPerRing: 4, lifePerRing: 8 } }
    },

    // DEX Sector (30°)
    {
      id: 'cl_bow',
      anchor: 'sp_dex_0',
      deg: 12,
      rBase: 300,
      spreadDeg: 6,
      attr: 'dex',
      lesserA: { name: 'Yew Tension', desc: '+8% Bow Damage', effects: { bowDmgPct: 8 } },
      lesserB: { name: 'Rapid Nock', desc: '+3% Bow Attack Speed, +12% Increased Crit Chance', effects: { bowSpdPct: 3, crit: 12 } },
      major: { name: 'Windforce Archery', desc: '+20% Bow Damage, +12% Bow Attack Speed, +1 Arrow Pierce', effects: { bowDmgPct: 20, bowSpdPct: 12, bonusPierce: 1 } }
    },
    {
      id: 'cl_quiver',
      anchor: 'sp_dex_1',
      deg: 46,
      rBase: 455,
      spreadDeg: 6,
      attr: 'dex',
      lesserA: { name: 'Broadhead Tips', desc: '+8% Projectile Damage, +10% Far-Shot Damage', effects: { projPct: 8, farPct: 10 } },
      lesserB: { name: 'Feathered Fletch', desc: '+8% Bow Attack Speed while wearing a Quiver', effects: { quiverBowSpd: 8 } },
      major: { name: 'Eagle-Eye Quiver', desc: '+18% Projectile Damage, +25% Far-Shot Damage, +18% Bow Speed with Quiver', effects: { projPct: 18, farPct: 25, quiverBowSpd: 18 } }
    },
    {
      id: 'cl_tempo',
      anchor: 'sp_dex_1',
      deg: 14,
      rBase: 455,
      spreadDeg: 6,
      attr: 'dex',
      lesserA: { name: 'Quickstep', desc: '+1% Attack Speed, +1% Move Speed', effects: { haste: 1, move: 1 } },
      lesserB: { name: 'Flurry Rhythm', desc: '+2% Attack Speed, +1% Move Speed', effects: { haste: 2, move: 1 } },
      lesserC: { name: 'Swift Hands', desc: '+3% Attack Speed, +4% Dodge Recovery', effects: { haste: 3, dodgeCd: 4 } },
      major: { name: 'Quicksilver Flow', desc: '+6% Attack Speed, +4% Move Speed, +10% Dodge Recovery', effects: { haste: 6, move: 4, dodgeCd: 10 } }
    },
    {
      id: 'cl_boots',
      anchor: 'sp_dex_2',
      deg: 36,
      rBase: 635,
      spreadDeg: 5,
      attr: 'dex',
      lesserA: { name: 'Light Soles', desc: '+3% Move Speed while wearing Boots', effects: { bootsMovePct: 3 } },
      lesserB: { name: 'Tumbling Grace', desc: '+8% Dodge Recovery, +5% Evade Chance', effects: { dodgeCd: 8, evadeChance: 5 } },
      major: { name: "Strider's Grace", desc: '+10% Move Speed & +18% Dodge Recovery while wearing Boots, +8% Evade', effects: { bootsMovePct: 10, dodgeCd: 18, evadeChance: 8 } }
    },

    // STR/DEX Sector (90°)
    {
      id: 'cl_1hsword',
      anchor: 'sp_strdex_0',
      deg: 72,
      rBase: 300,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Keen Edge', desc: '+7% 1H Sword Damage', effects: { oneHandSwordDmg: 7 } },
      lesserB: { name: 'Whirling Wrist', desc: '+4% 1H Sword Attack Speed, +10% Increased Crit Chance', effects: { oneHandSwordSpd: 4, crit: 10 } },
      major: { name: 'Twin-Fang Duelist', desc: '+18% 1H Sword Damage, +14% 1H Sword Speed, +25% Increased Crit Chance', effects: { oneHandSwordDmg: 18, oneHandSwordSpd: 14, crit: 25 } }
    },
    {
      id: 'cl_leech',
      anchor: 'sp_strdex_1',
      deg: 106,
      rBase: 455,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Blood Taste', desc: '+0.6% Life Leech', effects: { leech: 0.6 } },
      lesserB: { name: 'Siphoning Cut', desc: '+4 Life on Kill, +10 Max Life', effects: { onKill: 4, maxLife: 10 } },
      major: { name: 'Crimson Feast', desc: '+2.2% Life Leech, +12 Life on Kill, +12% Max Life', effects: { leech: 2.2, onKill: 12, maxLifePct: 12 } }
    },
    {
      id: 'cl_gladiator',
      anchor: 'sp_strdex_2',
      deg: 82,
      rBase: 635,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Arena Brutality', desc: '+8% Physical Damage, +12 Max Life', effects: { physDmgPct: 8, maxLife: 12 } },
      lesserB: { name: 'Pit Fighter', desc: '+3% Attack Speed, +6 Armor', effects: { haste: 3, armor: 6 } },
      major: { name: 'Arena Champion', desc: '+20% Physical Damage, +30 Max Life, +14 Armor, +6% Attack Speed', effects: { physDmgPct: 20, maxLife: 30, armor: 14, haste: 6 } }
    },
    // Dedicated Gunblade Sector (54°–74° between Ranger DEX and Gladiator STR/DEX)
    {
      id: 'cl_gb_chamber',
      anchor: 'start_gunblade',
      secondAnchor: 'ring_0_4',
      deg: 60,
      rBase: 278,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Revolver Cylinder', desc: '+14% Chamber Gain Speed, +6% Melee & Projectile Damage', effects: { chamberGainPct: 14, meleeDmgPct: 6, projPct: 6 } },
      lesserB: { name: 'Bayonet Trigger', desc: '+12% Chamber Gain Speed, +4% Attack Speed, +12% Crit Chance', effects: { chamberGainPct: 12, haste: 4, crit: 12 } },
      major: { name: 'Aether-Locked Chamber', desc: '+32% Chamber Gain Speed, +18% Gunblade Damage, +20% Crit Damage', effects: { chamberGainPct: 32, dmgPct: 18, critDmg: 20 } }
    },
    {
      id: 'cl_gb_caliber',
      anchor: 'ring_1_4',
      deg: 60,
      rBase: 455,
      spreadDeg: 6,
      attr: 'hybrid',
      lesserA: { name: 'Heavy Shells', desc: '+10% Projectile Damage, +10% AoE Radius, +8% Armor Pen', effects: { projPct: 10, aoePct: 10, armorPen: 8 } },
      lesserB: { name: 'Rifled Barrel', desc: '+10% Physical Damage, +15% Crit Chance, +12% Chamber Gain', effects: { physDmgPct: 10, crit: 15, chamberGainPct: 12 } },
      lesserC: { name: 'Powder Charge', desc: '+14% Elemental Damage, +14% Chamber Gain Speed', effects: { elem: 14, chamberGainPct: 14 } },
      major: { name: 'High-Caliber Gunbreaker', desc: '+26% Gunblade & Skill Damage, +24% Chamber Gain Speed, +15% Armor Pen, +1 Pierce', effects: { dmgPct: 16, skillDmgPct: 26, chamberGainPct: 24, armorPen: 15, bonusPierce: 1 } }
    },
    {
      id: 'cl_gb_buckshot',
      anchor: 'ring_3_4',
      deg: 60,
      rBase: 790,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Buckshot Choke', desc: '+16% AoE Radius, +12% Melee Damage, +10% Chamber Gain', effects: { aoePct: 16, meleeDmgPct: 12, chamberGainPct: 10 } },
      lesserB: { name: 'Recoil Harness', desc: '+14% Reload Speed, +12% Dodge Recovery, +18 Max Life', effects: { reloadSpeed: 14, dodgeCd: 12, maxLife: 18 } },
      major: { name: 'Dragonsbreath Salvo', desc: '+28% AoE Radius, +30% Crit Damage, +28% Chamber Gain Speed, +10% Double-Hit', effects: { aoePct: 28, critDmg: 30, chamberGainPct: 28, doubleHitChance: 10 } }
    },
    {
      id: 'cl_gb_bayonet',
      anchor: 'start_gunblade',
      secondAnchor: 'hub_str_dex',
      deg: 72,
      rBase: 305,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Bayonet Flourish', desc: '+12% Melee Damage, +5% Attack Speed, +10% Chamber Gain', effects: { meleeDmgPct: 12, haste: 5, chamberGainPct: 10 } },
      lesserB: { name: 'Recoil Stride', desc: '+6% Move Speed, +14% Dodge Recovery, +12% Projectile Damage', effects: { move: 6, dodgeCd: 14, projPct: 12 } },
      major: { name: 'Bayonet Skirmisher', desc: '+24% Melee & Projectile Damage, +14% Attack Speed, +22% Chamber Gain Speed', effects: { meleeDmgPct: 24, projPct: 24, haste: 14, chamberGainPct: 22 } }
    },
    {
      id: 'cl_gb_aether_cartridge',
      anchor: 'ring_4_4',
      deg: 66,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'hybrid',
      lesserA: { name: 'Ionized Powder', desc: '+18% Elemental Damage, +18% Chamber Gain Speed', effects: { elem: 18, chamberGainPct: 18 } },
      lesserB: { name: 'Arcane Primer', desc: '+22% Active Skill Damage, +10% Skill CDR', effects: { skillDmgPct: 22, cdr: 10 } },
      lesserC: { name: 'Shatter Rounds', desc: '+25% Crit Damage, +15% Armor & Elem Penetration', effects: { critDmg: 25, armorPen: 15, elemPen: 15 } },
      major: { name: 'Aether Cartridge Mastery', desc: '+36% Gunblade & Skill Damage, +30% Chamber Gain, +22% Elemental Damage, +18% Armor & Elem Pen', effects: { dmgPct: 20, skillDmgPct: 36, chamberGainPct: 30, elem: 22, armorPen: 18, elemPen: 18 } }
    },

    // Additional Inner-Ring Sector Clusters (rBase = 288)
    {
      id: 'cl_heavy_impact',
      anchor: 'sp_str_0',
      deg: 168,
      rBase: 288,
      spreadDeg: 5,
      attr: 'str',
      lesserA: { name: 'Brutal Heft', desc: '+8% Melee Damage, +5% Two-Handed Damage', effects: { meleeDmgPct: 8, twoHandDmgPct: 5 } },
      lesserB: { name: 'Sweeping Arc', desc: '+8% Melee Reach/AoE, +10 Max Life', effects: { aoePct: 8, maxLife: 10 } },
      major: { name: 'Juggernaut Impact', desc: '+18% Melee Damage, +14% Two-Handed Damage, +18% AoE/Reach', effects: { meleeDmgPct: 18, twoHandDmgPct: 14, aoePct: 18 } }
    },
    {
      id: 'cl_sanctified_ward',
      anchor: 'sp_strint_0',
      deg: 226,
      rBase: 288,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Runic Plate', desc: '+6 Armor, +6% Elemental Damage', effects: { armor: 6, elem: 6 } },
      lesserB: { name: 'Blessed Vigor', desc: '+14 Max Life, +1.5 Life Regen/s', effects: { maxLife: 14, regen: 1.5 } },
      major: { name: 'Templar Bastion', desc: '+16 Armor, +15% Elemental Damage, +30 Max Life, +2% Damage Reduction', effects: { armor: 16, elem: 15, maxLife: 30, dmgReduce: 2 } }
    },
    {
      id: 'cl_arcane_tempo',
      anchor: 'sp_int_0',
      deg: 288,
      rBase: 288,
      spreadDeg: 5,
      attr: 'int',
      lesserA: { name: 'Quick Chant', desc: '+2% Attack Speed, +4% Skill CDR', effects: { haste: 2, cdr: 4 } },
      lesserB: { name: 'Nimble Casting', desc: '+1% Attack Speed, +1% Move Speed, +5% Elemental Damage', effects: { haste: 1, move: 1, elem: 5 } },
      major: { name: 'Spellweaver Cadence', desc: '+6% Attack Speed, +12% Skill CDR, +14% Elemental Damage', effects: { haste: 6, cdr: 12, elem: 14 } }
    },
    {
      id: 'cl_shadow_edge',
      anchor: 'sp_dexint_0',
      deg: 348,
      rBase: 288,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Lethal Tempo', desc: '+2% Attack Speed, +10% Increased Crit Chance', effects: { haste: 2, crit: 10 } },
      lesserB: { name: 'Shadow Footwork', desc: '+2% Move Speed, +10% Crit Damage', effects: { move: 2, critDmg: 10 } },
      major: { name: "Assassin's Rhythm", desc: '+5% Attack Speed, +4% Move Speed, +24% Increased Crit Chance, +25% Crit Damage', effects: { haste: 5, move: 4, crit: 24, critDmg: 25 } }
    },
    {
      id: 'cl_evasion_wind',
      anchor: 'sp_dex_0',
      deg: 48,
      rBase: 288,
      spreadDeg: 5,
      attr: 'dex',
      lesserA: { name: 'Blurred Step', desc: '+4% Evade Chance, +1% Move Speed', effects: { evadeChance: 4, move: 1 } },
      lesserB: { name: 'Featherweight', desc: '+8% Dodge Recovery, +6% Projectile Damage', effects: { dodgeCd: 8, projPct: 6 } },
      major: { name: 'Phantom Reflexes', desc: '+10% Evade Chance, +16% Dodge Recovery, +15% Projectile Damage', effects: { evadeChance: 10, dodgeCd: 16, projPct: 15 } }
    },
    {
      id: 'cl_blood_iron',
      anchor: 'sp_strdex_0',
      deg: 108,
      rBase: 288,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Furious Steel', desc: '+2% Attack Speed, +6% Physical Damage', effects: { haste: 2, physDmgPct: 6 } },
      lesserB: { name: 'Red Thirst', desc: '+0.6% Life Leech, +8 Max Life', effects: { leech: 0.6, maxLife: 8 } },
      major: { name: 'Slayer Frenzy', desc: '+5% Attack Speed, +16% Physical Damage, +1.5% Life Leech', effects: { haste: 5, physDmgPct: 16, leech: 1.5 } }
    },

    // Additional Outer-Ring Bridge Clusters (rBase = 635, anchored on ring_2 crossings)
    {
      id: 'cl_bastion_armor',
      anchor: 'ring_2_0',
      deg: 188,
      rBase: 635,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Ironclad Crown', desc: '+14% Armor from Chestpiece & Helm', effects: { helmChestArmorPct: 14 } },
      lesserB: { name: 'Steadfast Guard', desc: '+10 Armor, +2% Damage Reduction', effects: { armor: 10, dmgReduce: 2 } },
      lesserC: { name: 'Unbroken Spirit', desc: '+18 Max Life, +8 Armor', effects: { maxLife: 18, armor: 8 } },
      major: { name: 'Immortal Bastion', desc: '+35% Armor from Chest & Helm, +22 Armor, +5% Damage Reduction', effects: { helmChestArmorPct: 35, armor: 22, dmgReduce: 5 } }
    },
    {
      id: 'cl_elem_mastery',
      anchor: 'ring_2_1',
      deg: 238,
      rBase: 635,
      spreadDeg: 5,
      attr: 'int',
      lesserA: { name: 'Prismatic Spark', desc: '+10% Elemental Damage, +12% Increased Crit Chance', effects: { elem: 10, crit: 12 } },
      lesserB: { name: 'Deep Resonance', desc: '+15% Crit Damage, +5% Skill CDR', effects: { critDmg: 15, cdr: 5 } },
      major: { name: 'Astral Convergence', desc: '+24% Elemental Damage, +30% Increased Crit Chance, +30% Crit Damage', effects: { elem: 24, crit: 30, critDmg: 30 } }
    },
    {
      id: 'cl_gold_fortune',
      anchor: 'ring_2_2',
      deg: 306,
      rBase: 635,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Fortune Seeker', desc: '+18% Gold Find, +8% Bonus XP', effects: { goldPct: 18, xpPct: 8 } },
      lesserB: { name: 'Guildmaster Eye', desc: '+6% Rune Proc Chance, +12% Gold Find', effects: { proc: 6, goldPct: 12 } },
      major: { name: 'Relic Hunter', desc: '+40% Gold Find, +18% Bonus XP, +12% Rune Proc, +10% Global Damage', effects: { goldPct: 40, xpPct: 18, proc: 12, dmgPct: 10 } }
    },
    {
      id: 'cl_alch_trickster',
      anchor: 'ring_2_3',
      deg: 0,
      rBase: 635,
      spreadDeg: 5,
      attr: 'dex',
      lesserA: { name: 'Quick Draft', desc: '+12% Flask Fill Gained, +2% Move Speed', effects: { flaskFillPct: 12, move: 2 } },
      lesserB: { name: 'Potent Vials', desc: '+12% Flask Healing, +2% Attack Speed', effects: { flaskPct: 12, haste: 2 } },
      major: { name: 'Vial Acrobat', desc: '+25% Flask Healing, +25% Flask Fill, +5% Attack Speed, +4% Move Speed', effects: { flaskPct: 25, flaskFillPct: 25, haste: 5, move: 4 } }
    },
    {
      id: 'cl_rapid_volley',
      anchor: 'ring_2_4',
      deg: 60,
      rBase: 635,
      spreadDeg: 5,
      attr: 'dex',
      lesserA: { name: 'Hair Trigger', desc: '+3% Attack Speed, +8% Projectile Damage', effects: { haste: 3, projPct: 8 } },
      lesserB: { name: 'Longstrider Aim', desc: '+22% Increased Bow Crit Chance, +12% Crit Damage', effects: { bowCrit: 22, critDmg: 12 } },
      lesserC: { name: 'Gale Strings', desc: '+4% Bow Attack Speed, +1% Move Speed', effects: { bowSpdPct: 4, move: 1 } },
      major: { name: 'Storm of Arrows', desc: '+10% Attack Speed, +20% Projectile Damage, +38% Increased Bow Crit, +1 Pierce', effects: { haste: 10, projPct: 20, bowCrit: 38, bonusPierce: 1 } }
    },
    {
      id: 'cl_blade_dancer',
      anchor: 'ring_2_5',
      deg: 112,
      rBase: 635,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Swift Riposte', desc: '+4% 1H Sword Speed, +4% Evade Chance', effects: { oneHandSwordSpd: 4, evadeChance: 4 } },
      lesserB: { name: 'Steel Flourish', desc: '+10% 1H Sword Damage, +2% Move Speed', effects: { oneHandSwordDmg: 10, move: 2 } },
      major: { name: 'Phantom Bladesman', desc: '+22% 1H Sword Damage, +14% 1H Sword Speed, +10% Evade, +5% Move Speed', effects: { oneHandSwordDmg: 22, oneHandSwordSpd: 14, evadeChance: 10, move: 5 } }
    },

    // ================= DEEP & GRAND OUTER-RING CLUSTERS (rBase = 845 & 1015) =================
    // STR & STR/INT Deep Clusters
    {
      id: 'cl_titan_regen',
      anchor: 'sp_str_4',
      deg: 142,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'str',
      lesserA: { name: 'Troll Blood', desc: '+0.8% Max Life Regen/s, +16 Max Life', effects: { regenPct: 0.8, maxLife: 16 } },
      lesserB: { name: 'Unbreakable Sinew', desc: '+6% Max Life, +8 Armor', effects: { maxLifePct: 6, armor: 8 } },
      lesserC: { name: 'Living Fortress', desc: '+1% Max Life Regen/s, +2% Damage Reduction', effects: { regenPct: 1, dmgReduce: 2 } },
      major: { name: 'Behemoth Regeneration', desc: '+2.4% Max Life Regen/s, +16% Max Life, +20 Armor', effects: { regenPct: 2.4, maxLifePct: 16, armor: 20 } }
    },
    {
      id: 'cl_exec_brute',
      anchor: 'ring_3_5',
      deg: 122,
      rBase: 815,
      spreadDeg: 4.5,
      attr: 'str',
      lesserA: { name: 'Cull the Weak', desc: '+12% Low-Life Execution Damage', effects: { wExec: 12 } },
      lesserB: { name: 'Crushing Blow', desc: '+10% Physical Damage, +15% Crit Damage', effects: { physDmgPct: 10, critDmg: 15 } },
      major: { name: 'Apex Executioner', desc: '+30% Low-Life Execution, +22% Physical Damage, +25% Crit Damage', effects: { wExec: 30, physDmgPct: 22, critDmg: 25 } }
    },
    {
      id: 'cl_bastion_thorns',
      anchor: 'sp_str_4',
      deg: 160,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'str',
      lesserA: { name: 'Iron Carapace', desc: '+12% Armor, +2% Damage Reduction', effects: { armorPct: 12, dmgReduce: 2 } },
      lesserB: { name: 'Jagged Plates', desc: '+45% Thorns Blast on hit, +10 Armor', effects: { thornsPct: 45, armor: 10 } },
      major: { name: 'Dreadnought Armor', desc: '+28% Armor, +95% Thorns Blast, +5% Damage Reduction', effects: { armorPct: 28, thornsPct: 95, dmgReduce: 5 } }
    },
    {
      id: 'cl_templar_judgement',
      anchor: 'ring_3_0',
      deg: 180,
      rBase: 815,
      spreadDeg: 4.5,
      attr: 'hybrid',
      lesserA: { name: 'Sacred Flame', desc: '+10% Elemental Damage, +8% Physical Damage', effects: { elem: 10, physDmgPct: 8 } },
      lesserB: { name: 'Righteous Seal', desc: '+12% Skill Damage, +6% Skill CDR', effects: { skillDmgPct: 12, cdr: 6 } },
      lesserC: { name: 'Zealot Tempo', desc: '+4% Attack Speed, +8% Armor', effects: { haste: 4, armorPct: 8 } },
      major: { name: 'Inquisitor Verdict', desc: '+25% Skill Damage, +18% Elemental & Physical Damage, +12% CDR', effects: { skillDmgPct: 25, elem: 18, physDmgPct: 18, cdr: 12 } }
    },
    {
      id: 'cl_aegis_master',
      anchor: 'sp_strint_4',
      deg: 202,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'hybrid',
      lesserA: { name: 'Bulwark Rim', desc: '+20% Shield Armor, +2% Damage Reduction with Shield', effects: { shieldArmorPct: 20, shieldDmgReduce: 2 } },
      lesserB: { name: 'Vial Endurance', desc: '+15% Flask Healing, +15 Max Life', effects: { flaskPct: 15, maxLife: 15 } },
      major: { name: 'Citadel Sentinel', desc: '+50% Shield Armor, +5% Shield DR, +28% Flask Healing', effects: { shieldArmorPct: 50, shieldDmgReduce: 5, flaskPct: 28 } }
    },
    {
      id: 'cl_pyromancer',
      anchor: 'sp_strint_4',
      deg: 222,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'hybrid',
      lesserA: { name: 'Blazing Brand', desc: '+18% Burn Damage, +6% Rune Proc', effects: { burnPct: 18, proc: 6 } },
      lesserB: { name: 'Cinder Nova', desc: '+14% Spell AoE Radius, +10% Elemental Damage', effects: { aoePct: 14, elem: 10 } },
      major: { name: 'Infernal Choir', desc: '+42% Burn Damage, +24% AoE Radius, +22% Elemental Damage', effects: { burnPct: 42, aoePct: 24, elem: 22 } }
    },

    // INT & DEX/INT Deep Clusters
    {
      id: 'cl_conduit_grand',
      anchor: 'ring_3_1',
      deg: 242,
      rBase: 815,
      spreadDeg: 4.5,
      attr: 'int',
      lesserA: { name: 'Arcane Surge', desc: '+12% Skill Damage, +6% Attack Speed', effects: { skillDmgPct: 12, haste: 6 } },
      lesserB: { name: 'Spell Slinger', desc: '+12% Wand & Staff Damage, +8% Skill CDR', effects: { magicWepDmgPct: 12, cdr: 8 } },
      major: { name: 'Grand Conjurer', desc: '+30% Skill Damage, +25% Wand & Staff Damage, +16% Skill CDR', effects: { skillDmgPct: 30, magicWepDmgPct: 25, cdr: 16 } }
    },
    {
      id: 'cl_tempest_sky',
      anchor: 'sp_int_4',
      deg: 262,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'int',
      lesserA: { name: 'Storm Arc', desc: '+22% Chain Lightning Damage', effects: { chainPct: 22 } },
      lesserB: { name: 'Static Overload', desc: '+12% Overload Lightning Proc, +3% Attack Speed', effects: { overloadProc: 12, haste: 3 } },
      lesserC: { name: 'Skybreaker Pulse', desc: '+18% Crit Damage, +10% Elemental Damage', effects: { critDmg: 18, elem: 10 } },
      major: { name: 'Lord of Thunder', desc: '+48% Chain Lightning Damage, +22% Overload Proc, +25% Elemental Damage', effects: { chainPct: 48, overloadProc: 22, elem: 25 } }
    },
    {
      id: 'cl_winter_heart',
      anchor: 'sp_int_4',
      deg: 280,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'int',
      lesserA: { name: 'Glacial Lance', desc: '+12% Chill Chance, +14% Damage vs Chilled/Frozen', effects: { chillBonus: 12, dmgVsChilled: 14 } },
      lesserB: { name: 'Crystalline Ward', desc: '+12% Armor, +18 Max Life', effects: { armorPct: 12, maxLife: 18 } },
      major: { name: 'Absolute Zero', desc: '+25% Chill Chance, +38% Damage vs Chilled/Frozen, +15% AoE', effects: { chillBonus: 25, dmgVsChilled: 38, aoePct: 15 } }
    },
    {
      id: 'cl_runic_nexus',
      anchor: 'ring_3_2',
      deg: 298,
      rBase: 815,
      spreadDeg: 4.5,
      attr: 'hybrid',
      lesserA: { name: 'Socket Harmony', desc: '+6% Elemental Damage per Socketed Rune', effects: { elemPerRune: 6 } },
      lesserB: { name: 'Living Inscription', desc: '+3% Rune Proc Chance per Socketed Rune', effects: { procPerRune: 3 } },
      major: { name: 'Sovereign of Runes', desc: '+12% Elemental Damage & +5% Proc per Rune, +12% Global Proc', effects: { elemPerRune: 12, procPerRune: 5, proc: 12 } }
    },
    {
      id: 'cl_viper_master',
      anchor: 'sp_dexint_4',
      deg: 320,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'hybrid',
      lesserA: { name: 'Venom Glands', desc: '+12% Poison Chance, +18% Poison Damage', effects: { poisonChance: 12, poisonPct: 18 } },
      lesserB: { name: 'Festering Wound', desc: '+15% Hit Damage vs Poisoned foes', effects: { dmgVsPoisoned: 15 } },
      lesserC: { name: 'Blight Catalyst', desc: '+8% Skill CDR, +14% Poison Damage', effects: { cdr: 8, poisonPct: 14 } },
      major: { name: 'Arch-Toxicist', desc: '+45% Poison Damage, +22% Poison Chance, +32% Damage vs Poisoned', effects: { poisonPct: 45, poisonChance: 22, dmgVsPoisoned: 32 } }
    },
    {
      id: 'cl_nightblade',
      anchor: 'sp_dexint_4',
      deg: 340,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'hybrid',
      lesserA: { name: 'Deadly Precision', desc: '+0.2% Base Weapon Crit, +18% Crit Damage', effects: { flatBaseCrit: 0.2, critDmg: 18 } },
      lesserB: { name: 'Mist Veil', desc: '+6% Evade Chance, +10% Dodge Recovery', effects: { evadeChance: 6, dodgeCd: 10 } },
      major: { name: 'Nightmare Assassin', desc: '+0.5% Base Weapon Crit, +40% Increased Crit, +45% Crit Damage, +8% Evade', effects: { flatBaseCrit: 0.5, crit: 40, critDmg: 45, evadeChance: 8 } }
    },

    // DEX & STR/DEX Deep Clusters
    {
      id: 'cl_deadeye_range',
      anchor: 'ring_3_3',
      deg: 0,
      rBase: 815,
      spreadDeg: 4.5,
      attr: 'dex',
      lesserA: { name: 'Wind Tunnel', desc: '+14% Projectile Damage, +14% Far-Shot Damage', effects: { projPct: 14, farPct: 14 } },
      lesserB: { name: 'Bodkin Heads', desc: '+1 Arrow Pierce, +20% Increased Bow Crit', effects: { bonusPierce: 1, bowCrit: 20 } },
      major: { name: 'Horizon Sniper', desc: '+28% Projectile Damage, +32% Far-Shot Damage, +1 Pierce, +35% Bow Crit', effects: { projPct: 28, farPct: 32, bonusPierce: 1, bowCrit: 35 } }
    },
    {
      id: 'cl_sky_acrobat',
      anchor: 'sp_dex_4',
      deg: 20,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'dex',
      lesserA: { name: 'Gale Vault', desc: '+18% Airborne Damage, +3% Move Speed', effects: { airPct: 18, move: 3 } },
      lesserB: { name: 'Mirage Step', desc: '+8% Evade Chance, +14% Dodge Recovery', effects: { evadeChance: 8, dodgeCd: 14 } },
      major: { name: 'Tempest Acrobat', desc: '+36% Airborne Damage, +10% Move Speed, +14% Evade, +24% Dodge Rec', effects: { airPct: 36, move: 10, evadeChance: 14, dodgeCd: 24 } }
    },
    {
      id: 'cl_quicksilver_bow',
      anchor: 'sp_dex_4',
      deg: 40,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'dex',
      lesserA: { name: 'Rapid Release', desc: '+8% Bow Attack Speed, +8% Bow Damage', effects: { bowSpdPct: 8, bowDmgPct: 8 } },
      lesserB: { name: 'Master Fletcher', desc: '+12% Bow Speed with Quiver, +4% Attack Speed', effects: { quiverBowSpd: 12, haste: 4 } },
      lesserC: { name: 'Keen Feathering', desc: '+22% Increased Crit Chance, +15% Crit Damage', effects: { crit: 22, critDmg: 15 } },
      major: { name: 'Galebow Grandmaster', desc: '+22% Bow Damage, +18% Bow Speed, +24% Quiver Speed, +35% Crit Damage', effects: { bowDmgPct: 22, bowSpdPct: 18, quiverBowSpd: 24, critDmg: 35 } }
    },
    {
      id: 'cl_mercenary_rings',
      anchor: 'ring_3_4',
      deg: 60,
      rBase: 815,
      spreadDeg: 4.5,
      attr: 'hybrid',
      lesserA: { name: 'Collector Pact', desc: '+20% Gold Find, +3% Total Damage per Ring', effects: { goldPct: 20, dmgPerRing: 3 } },
      lesserB: { name: 'Band of Fortune', desc: '+15% Item Rarity Luck, +6 Max Life per Ring', effects: { rarityLuck: 15, lifePerRing: 6 } },
      major: { name: 'Lord of Ten Rings', desc: '+6% Total Damage & +10 Max Life per Ring, +25% Rarity Luck', effects: { dmgPerRing: 6, lifePerRing: 10, rarityLuck: 25 } }
    },
    {
      id: 'cl_savage_duelist',
      anchor: 'sp_strdex_4',
      deg: 80,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'hybrid',
      lesserA: { name: 'Whirling Blades', desc: '+10% 1H Sword Speed, +12% 1H Sword Damage', effects: { oneHandSwordSpd: 10, oneHandSwordDmg: 12 } },
      lesserB: { name: 'Vicious Edge', desc: '+0.25% Base Weapon Crit, +20% Crit Damage', effects: { flatBaseCrit: 0.25, critDmg: 20 } },
      major: { name: 'Blade Tempest', desc: '+24% 1H Sword Damage, +20% 1H Sword Speed, 12% Double-Hit Chance', effects: { oneHandSwordDmg: 24, oneHandSwordSpd: 20, doubleHitChance: 12 } }
    },
    {
      id: 'cl_reaver_blood',
      anchor: 'sp_strdex_4',
      deg: 100,
      rBase: 1005,
      spreadDeg: 4,
      attr: 'hybrid',
      lesserA: { name: 'Drink the Red', desc: '+1.4% Life Leech, +10 Life on Kill', effects: { leech: 1.4, onKill: 10 } },
      lesserB: { name: 'Slayer Momentum', desc: '+5% Attack Speed, +12% Melee Damage', effects: { haste: 5, meleeDmgPct: 12 } },
      major: { name: 'Bloodreaver Sovereign', desc: '+3% Life Leech, +20 Life on Kill, +22% Melee Damage, +10% Attack Speed', effects: { leech: 3, onKill: 20, meleeDmgPct: 22, haste: 10 } }
    },
    // ================= 8 NEW ASTRAL OVERFLOW CLUSTERS (rBase = 1150) =================
    {
      id: 'cl_cistern_res',
      anchor: 'ring_5_0',
      deg: 180,
      rBase: 1170,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Salt-Tempered', desc: '+8% All Elemental Res, +20 Max Life', effects: { resAll: 8, maxLife: 20 } },
      lesserB: { name: 'Lead-Lined Ward', desc: '+5% Chaos Resistance, +12 Armor', effects: { resChaos: 5, armor: 12 } },
      lesserC: { name: 'Rain-Hardened', desc: '+6% All Elemental Res, +4% Damage Reduction', effects: { resAll: 6, dmgReduce: 4 } },
      major: { name: 'Cistern Aegis', desc: '+15% All Elemental Res, +10% Chaos Resistance, +6% Damage Reduction', effects: { resAll: 15, resChaos: 10, dmgReduce: 6 } }
    },
    {
      id: 'cl_flask_artisan',
      anchor: 'ring_5_2',
      deg: 300,
      rBase: 1170,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Alchemical Reserve', desc: '+20% Flask Fill Gained, +14% Flask Healing', effects: { flaskFillPct: 20, flaskPct: 14 } },
      lesserB: { name: 'Distilled Potency', desc: '+10% Skill CDR, +12% Total Damage', effects: { cdr: 10, dmgPct: 12 } },
      major: { name: 'Master Brewer', desc: '+45% Flask Healing, +45% Flask Fill, Drinking Flasks grants Overdrive (+35% Dmg & +15% Speed)', effects: { flaskPct: 45, flaskFillPct: 45, flaskOverdrive: 1 } }
    },
    {
      id: 'cl_void_breaker',
      anchor: 'ring_5_1',
      deg: 240,
      rBase: 1170,
      spreadDeg: 3.5,
      attr: 'int',
      lesserA: { name: 'Entropy Spark', desc: '+16% Elemental Damage, +5% Chaos Res', effects: { elem: 16, resChaos: 5 } },
      lesserB: { name: 'Rift Resonance', desc: '+18% Skill Damage, +14% AoE Radius', effects: { skillDmgPct: 18, aoePct: 14 } },
      major: { name: 'Architect of Ruin', desc: '+36% Active Skill Damage, +28% Elemental Damage, +22% AoE Radius, +10% Chaos Res', effects: { skillDmgPct: 36, elem: 28, aoePct: 22, resChaos: 10 } }
    },
    {
      id: 'cl_gale_marksman',
      anchor: 'ring_5_3',
      deg: 0,
      rBase: 1170,
      spreadDeg: 3.5,
      attr: 'dex',
      lesserA: { name: 'Split Wind', desc: '+14% Projectile Damage, +1 Pierce', effects: { projPct: 14, bonusPierce: 1 } },
      lesserB: { name: 'Featherstep', desc: '+6% Move Speed, +8% Evade Chance', effects: { move: 6, evadeChance: 8 } },
      major: { name: 'Tempest Bowmaster', desc: '+28% Projectile Damage, +16% Attack Speed, +10% Move Speed, +1 Pierce', effects: { projPct: 28, haste: 16, move: 10, bonusPierce: 1 } }
    },
    {
      id: 'cl_apex_crit',
      anchor: 'ring_5_4',
      deg: 60,
      rBase: 1170,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Surgical Edge', desc: '+0.35% Base Weapon Crit, +20% Crit Damage', effects: { flatBaseCrit: 0.35, critDmg: 20 } },
      lesserB: { name: 'Heartpiercer', desc: '+28% Increased Crit Chance, +25% Crit Damage', effects: { crit: 28, critDmg: 25 } },
      major: { name: 'Sovereign Precision', desc: '+0.75% Base Weapon Crit, +55% Crit Damage, +35% Increased Crit Chance', effects: { flatBaseCrit: 0.75, critDmg: 55, crit: 35 } }
    },
    {
      id: 'cl_war_titan',
      anchor: 'ring_5_5',
      deg: 120,
      rBase: 1170,
      spreadDeg: 3.5,
      attr: 'str',
      lesserA: { name: 'Worldshaker', desc: '+16% Melee Damage, +14% Two-Handed Damage', effects: { meleeDmgPct: 16, twoHandDmgPct: 14 } },
      lesserB: { name: 'Undying Might', desc: '+10% Max Life, +22 Armor', effects: { maxLifePct: 10, armor: 22 } },
      major: { name: 'Apex Juggernaut', desc: '+32% Melee Damage, +22% Max Life, +40 Armor, +6% Damage Reduction', effects: { meleeDmgPct: 32, maxLifePct: 22, armor: 40, dmgReduce: 6 } }
    },
    {
      id: 'cl_cartographer',
      anchor: 'sp_dexint_5',
      deg: 330,
      rBase: 1225,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Astrolabe Sight', desc: '+18% Bonus XP, +25% Gold Find', effects: { xpPct: 18, goldPct: 25 } },
      lesserB: { name: 'Gleaner Fortune', desc: '+22% Item Rarity Luck, +10% Total Damage', effects: { rarityLuck: 22, dmgPct: 10 } },
      major: { name: 'Grand Cartographer', desc: '+35% Bonus XP, +55% Gold Find, +40% Item Rarity Luck, +18% Total Damage', effects: { xpPct: 35, goldPct: 55, rarityLuck: 40, dmgPct: 18 } }
    },
    {
      id: 'cl_blood_conduit',
      anchor: 'sp_str_5',
      deg: 150,
      rBase: 1225,
      spreadDeg: 3.5,
      attr: 'str',
      lesserA: { name: 'Crimson Surge', desc: '+1.8% Life Leech, +12% Max Life', effects: { leech: 1.8, maxLifePct: 12 } },
      lesserB: { name: 'Execution Vow', desc: '+25% Low-Life Execution, +15% Physical Damage', effects: { wExec: 25, physDmgPct: 15 } },
      major: { name: 'Overlord of Blood', desc: '+3.5% Life Leech, +24% Max Life, +35% Physical Damage, DoTs Leech Life', effects: { leech: 3.5, maxLifePct: 24, physDmgPct: 35, dotLeech: 1 } }
    }
  ];

  clusters.forEach(addCluster);

  // 4. 15 Build-Defining Keystones spread across the mid and outer spider web
  const keystones: {
    id: string;
    name: string;
    deg: number;
    r: number;
    attr: AttrKind;
    anchors: string[];
    desc: string;
    effects: Record<string, number>;
  }[] = [
    {
      id: 'ks_blood_magic',
      name: 'KEYSTONE: Blood Pact',
      deg: 150,
      r: 820,
      attr: 'str',
      anchors: ['sp_str_3'],
      desc: '+40% Max Life, +25% Skill Cooldown Recovery & +4% Life Leech, but Flask Healing is 50% weaker.',
      effects: { maxLifePct: 40, cdr: 25, leech: 4, flaskPct: -50 }
    },
    {
      id: 'ks_titans_grip',
      name: "KEYSTONE: Titan's Might",
      deg: 178,
      r: 790,
      attr: 'str',
      anchors: ['sp_str_3', 'sp_strint_3'],
      desc: 'Two-Handed weapons deal +35% Damage & +25% Melee Reach/AoE, but attack 15% slower.',
      effects: { twoHandDmgPct: 35, aoePct: 25, twoHandReachPct: 25, twoHandSpdPct: -15 }
    },
    {
      id: 'ks_avatar_fire',
      name: 'KEYSTONE: Avatar of Ember',
      deg: 210,
      r: 820,
      attr: 'hybrid',
      anchors: ['sp_strint_3'],
      desc: 'Converts 50% of Physical Damage into Elemental Damage. +35% Burn Damage & +20% Elemental Damage, -15% Armor.',
      effects: { physToElem50: 1, burnPct: 35, elem: 20, armorPct: -15 }
    },
    {
      id: 'ks_alch_mastery',
      name: 'KEYSTONE: Alchemical Surge',
      deg: 240,
      r: 790,
      attr: 'hybrid',
      anchors: ['sp_strint_3', 'sp_int_3'],
      desc: 'Flasks gain +80% Fill & +35% Healing and grant +30% Total Damage for 5s on drink, but -20% Max Life.',
      effects: { flaskFillPct: 80, flaskPct: 35, flaskOverdrive: 1, maxLifePct: -20 }
    },
    {
      id: 'ks_elem_overload',
      name: 'KEYSTONE: Elemental Overload',
      deg: 270,
      r: 820,
      attr: 'int',
      anchors: ['sp_int_3'],
      desc: 'Critical strikes deal no extra Crit Damage, but gain +45% Elemental Damage & +20% Spell AoE Radius.',
      effects: { noCritMult: 1, elem: 45, aoePct: 20 }
    },
    {
      id: 'ks_archmage_echo',
      name: 'KEYSTONE: Arcane Echo',
      deg: 300,
      r: 790,
      attr: 'int',
      anchors: ['sp_int_3', 'sp_dexint_3'],
      desc: 'Active Skills deal +50% Damage & cooldown 20% faster, but -22% Max Life.',
      effects: { skillDmgPct: 50, cdr: 20, maxLifePct: -22 }
    },
    {
      id: 'ks_plague_conduit',
      name: 'KEYSTONE: Toxic Acceleration',
      deg: 330,
      r: 820,
      attr: 'hybrid',
      anchors: ['sp_dexint_3'],
      desc: '+60% Poison & Burn Damage and Poison spreads on kill, but direct Hit Damage is reduced by 20%.',
      effects: { poisonPct: 60, burnPct: 60, spreadPoison: 1, dmgPct: -20 }
    },
    {
      id: 'ks_glass_cannon',
      name: 'KEYSTONE: Glass Cannon',
      deg: 0,
      r: 790,
      attr: 'hybrid',
      anchors: ['sp_dexint_3', 'sp_dex_3'],
      desc: '+55% Total Damage & +18% Attack Speed, but -35% Max Life.',
      effects: { dmgPct: 55, haste: 18, maxLifePct: -35 }
    },
    {
      id: 'ks_acrobatics',
      name: 'KEYSTONE: Acrobatics',
      deg: 30,
      r: 820,
      attr: 'dex',
      anchors: ['sp_dex_3'],
      desc: '25% chance to evade enemy hits & +15% Move Speed, but Armor is halved.',
      effects: { evadeChance: 25, move: 15, halfArmor: 1 }
    },
    {
      id: 'ks_point_blank',
      name: 'KEYSTONE: Point Blank',
      deg: 60,
      r: 790,
      attr: 'dex',
      anchors: ['sp_dex_3', 'sp_strdex_3'],
      desc: 'Projectiles deal up to +45% Damage to close foes, but -25% Damage from afar.',
      effects: { pointBlank: 1 }
    },
    {
      id: 'ks_dual_gambit',
      name: "KEYSTONE: Duelist's Gambit",
      deg: 90,
      r: 820,
      attr: 'hybrid',
      anchors: ['sp_strdex_3'],
      desc: 'While wielding a 1H weapon, gain +25% Attack Speed & +45% Increased Crit Chance; 2H weapons deal 25% less Damage.',
      effects: { duelistGambit: 1 }
    },
    {
      id: 'ks_resolute',
      name: 'KEYSTONE: Resolute Technique',
      deg: 118,
      r: 790,
      attr: 'str',
      anchors: ['sp_strdex_3', 'sp_str_3'],
      desc: 'You can never Crit, but gain +38% Total Damage & +18% Attack Speed.',
      effects: { noCrit: 1, dmgPct: 38, haste: 18 }
    },
    {
      id: 'ks_iron_reflexes',
      name: 'KEYSTONE: Iron Reflexes',
      deg: 120,
      r: 500,
      attr: 'hybrid',
      anchors: ['sp_str_1', 'sp_strdex_1'],
      desc: 'Converts Move Speed bonuses into +6 Armor per 1% Move Speed & +30% Armor, but Dodge Recovery is 35% slower.',
      effects: { ironReflexes: 1, armorPct: 30, dodgeCd: -35 }
    },
    {
      id: 'ks_iron_will',
      name: 'KEYSTONE: Iron Will',
      deg: 240,
      r: 500,
      attr: 'hybrid',
      anchors: ['sp_strint_1', 'sp_int_1', 'ring_1_1'],
      desc: 'Gain +1% Elemental Damage per 8 Strength, +20 Max Life, but -10% Attack Speed.',
      effects: { elemPer8Str: 1, maxLife: 20, haste: -10 }
    },
    {
      id: 'ks_gunblade_duelist',
      name: 'KEYSTONE: Trigger Tempo',
      deg: 62,
      r: 510,
      attr: 'hybrid',
      anchors: ['cl_gb_chamber_m', 'cl_gb_bayonet_m'],
      desc: '+45% Chamber Gain Speed, +24% Gunblade & Skill Damage, +15% Attack Speed, and Chamber hits fire faster, but -12% Armor.',
      effects: { chamberGainPct: 45, dmgPct: 16, skillDmgPct: 24, haste: 15, armorPct: -12 }
    },
    {
      id: 'ks_nimble_flux',
      name: 'KEYSTONE: Alchemical Conversion',
      deg: 0,
      r: 500,
      attr: 'hybrid',
      anchors: ['sp_dexint_1', 'sp_dex_1', 'ring_1_3'],
      desc: 'Gain +3% Elemental & Poison Damage per 1% Move Speed & +6% Move Speed, but -20% Armor.',
      effects: { dmgPerMove3: 1, move: 6, armorPct: -20 }
    },

    // ================= 11 NEW OUTER RIM KEYSTONES =================
    {
      id: 'ks_colossus_heart',
      name: 'KEYSTONE: Colossus Heart',
      deg: 150,
      r: 1185,
      attr: 'str',
      anchors: ['sp_str_5'],
      desc: '+70 Max Life, +32% Max Life, +3% Max Life Regen/s, but -12% Move Speed.',
      effects: { maxLife: 70, maxLifePct: 32, regenPct: 3, move: -12 }
    },
    {
      id: 'ks_unwavering',
      name: 'KEYSTONE: Unwavering Stance',
      deg: 180,
      r: 1165,
      attr: 'str',
      anchors: ['sp_str_5', 'sp_strint_5'],
      desc: 'Immune to Freeze, +35 Armor, +8% Damage Reduction, but Evade Chance becomes 0%.',
      effects: { freezeImmune: 1, armor: 35, dmgReduce: 8, zeroEvade: 1 }
    },
    {
      id: 'ks_mind_over_matter',
      name: 'KEYSTONE: Bastion of Mind',
      deg: 210,
      r: 1185,
      attr: 'hybrid',
      anchors: ['sp_strint_5'],
      desc: '+10% Damage Reduction, +30 Max Life, +1% Elemental Damage per 18 Max Life, but -18% Physical Damage.',
      effects: { dmgReduce: 10, maxLife: 30, elemPer18Life: 1, physDmgPct: -18 }
    },
    {
      id: 'ks_arcane_battery',
      name: 'KEYSTONE: Arcane Reservoir',
      deg: 240,
      r: 1165,
      attr: 'int',
      anchors: ['sp_strint_5', 'sp_int_5'],
      desc: 'Active Skills deal +55% Damage & cooldown 24% faster, +20% Elemental Damage, but -16% Attack Speed.',
      effects: { skillDmgPct: 55, cdr: 24, elem: 20, haste: -16 }
    },
    {
      id: 'ks_storm_caller',
      name: 'KEYSTONE: Tempest Avatar',
      deg: 270,
      r: 1185,
      attr: 'int',
      anchors: ['sp_int_5'],
      desc: '+50% Chain Lightning Damage, 35% Overload Lightning Proc, +15% Attack Speed, but -28% Physical Damage.',
      effects: { chainPct: 50, overloadProc: 35, haste: 15, physDmgPct: -28 }
    },
    {
      id: 'ks_frostbite_aura',
      name: 'KEYSTONE: Eternal Winter',
      deg: 300,
      r: 1165,
      attr: 'int',
      anchors: ['sp_int_5', 'sp_dexint_5'],
      desc: '+35% Chill Chance & +50% Damage to Chilled/Frozen foes, +25% AoE, but -35% Burn Damage.',
      effects: { chillBonus: 35, dmgVsChilled: 50, aoePct: 25, burnPct: -35 }
    },
    {
      id: 'ks_chaos_alchemist',
      name: 'KEYSTONE: Plague & Alchemy',
      deg: 330,
      r: 1185,
      attr: 'hybrid',
      anchors: ['sp_dexint_5'],
      desc: '+25% Poison Chance, +55% Poison Damage, +40% Flask Healing & Fill, but -25% Armor.',
      effects: { poisonChance: 25, poisonPct: 55, flaskPct: 40, flaskFillPct: 40, armorPct: -25 }
    },
    {
      id: 'ks_wind_dancer',
      name: 'KEYSTONE: Gale Phantom',
      deg: 0,
      r: 1165,
      attr: 'dex',
      anchors: ['sp_dexint_5', 'sp_dex_5'],
      desc: '+16% Evade Chance, +30% Dodge Recovery, +12% Move Speed, +25% Airborne Damage, but -18% Max Life.',
      effects: { evadeChance: 16, dodgeCd: 30, move: 12, airPct: 25, maxLifePct: -18 }
    },
    {
      id: 'ks_deadeye_focus',
      name: 'KEYSTONE: Grand Sniper',
      deg: 30,
      r: 1185,
      attr: 'dex',
      anchors: ['sp_dex_5'],
      desc: '+2 Arrow Pierce, +50% Far-Shot Damage, +0.6% Base Weapon Crit, but -14% Attack Speed.',
      effects: { bonusPierce: 2, farPct: 50, flatBaseCrit: 0.6, haste: -14 }
    },
    {
      id: 'ks_double_echo',
      name: 'KEYSTONE: Phantom Blade Echo',
      deg: 60,
      r: 1165,
      attr: 'hybrid',
      anchors: ['sp_dex_5', 'sp_strdex_5'],
      desc: '18% Chance for hits to strike twice, +25% Crit Damage, +10% Attack Speed, but -15% Armor.',
      effects: { doubleHitChance: 18, critDmg: 25, haste: 10, armorPct: -15 }
    },
    {
      id: 'ks_crimson_reaper',
      name: 'KEYSTONE: Crimson Harvester',
      deg: 90,
      r: 1185,
      attr: 'hybrid',
      anchors: ['sp_strdex_5'],
      desc: '+4.5% Life Leech, +20 Life on Kill, Burn & Poison also Leech Life, but -35% Flask Healing.',
      effects: { leech: 4.5, onKill: 20, dotLeech: 1, flaskPct: -35 }
    },
    {
      id: 'ks_warlord_banner',
      name: 'KEYSTONE: Dread Warlord',
      deg: 120,
      r: 1165,
      attr: 'str',
      anchors: ['sp_strdex_5', 'sp_str_5'],
      desc: 'Casting an Active Skill heals 10% Max Life & grants +20% Haste, +30% Melee Damage, but -10% Move Speed.',
      effects: { skillHealPct: 10, skillHasteBuff: 1, meleeDmgPct: 30, move: -10 }
    },
    // ================= 6 NEW ZENITH OVERFLOW KEYSTONES =================
    {
      id: 'ks_cistern_sovereign',
      name: 'KEYSTONE: Cistern Sovereign',
      deg: 180,
      r: 1335,
      attr: 'hybrid',
      anchors: ['cl_cistern_res_m'],
      desc: '+20% All Elemental Res, +15% Chaos Res, +12% Damage Reduction, but -18% Attack Speed.',
      effects: { resAll: 20, resChaos: 15, dmgReduce: 12, haste: -18 }
    },
    {
      id: 'ks_prism_overload',
      name: 'KEYSTONE: Prismatic Overload',
      deg: 240,
      r: 1335,
      attr: 'int',
      anchors: ['cl_void_breaker_m'],
      desc: '+60% Active Skill Damage, +35% Elemental Damage, +30% Rune Proc, but -25% Armor.',
      effects: { skillDmgPct: 60, elem: 35, proc: 30, armorPct: -25 }
    },
    {
      id: 'ks_alch_immortal',
      name: 'KEYSTONE: Eternal Distiller',
      deg: 300,
      r: 1335,
      attr: 'hybrid',
      anchors: ['cl_flask_artisan_m'],
      desc: '+100% Flask Fill Gained, +60% Flask Healing, +20% Skill CDR, but -15% Direct Damage.',
      effects: { flaskFillPct: 100, flaskPct: 60, cdr: 20, dmgPct: -15 }
    },
    {
      id: 'ks_phantom_volley',
      name: 'KEYSTONE: Starfall Volley',
      deg: 0,
      r: 1335,
      attr: 'dex',
      anchors: ['cl_gale_marksman_m'],
      desc: '+45% Projectile Damage, +22% Attack Speed, +2 Pierce, but -22% Max Life.',
      effects: { projPct: 45, haste: 22, bonusPierce: 2, maxLifePct: -22 }
    },
    {
      id: 'ks_apex_assassin',
      name: 'KEYSTONE: Sovereign Executioner',
      deg: 60,
      r: 1335,
      attr: 'hybrid',
      anchors: ['cl_apex_crit_m'],
      desc: '+1.2% Base Weapon Crit, +95% Crit Damage, +20% Double-Hit Chance, but -30% Armor.',
      effects: { flatBaseCrit: 1.2, critDmg: 95, doubleHitChance: 20, armorPct: -30 }
    },
    {
      id: 'ks_titan_unbroken',
      name: 'KEYSTONE: Unbroken Colossus',
      deg: 120,
      r: 1335,
      attr: 'str',
      anchors: ['cl_war_titan_m'],
      desc: '+45% Max Life, +60 Armor, diminished +1% Base Damage per 140 Armor (hard-capped +40%), but -15% Move Speed & Evade becomes 0%.',
      effects: { maxLifePct: 45, armor: 60, dmgPer12Armor: 1, move: -15, zeroEvade: 1 }
    },
    // ================= 6 NEW SOVEREIGN APEX KEYSTONES (+118 NODE EXPANSION) =================
    {
      id: 'ks_corrupted_ascension',
      name: 'KEYSTONE: Corrupted Ascension',
      deg: 150,
      r: 1565,
      attr: 'str',
      anchors: ['sp_str_7'],
      desc: '+45% Global Damage, +30% Crit Damage & +25% Armor, but -12% All Elemental Resistance.',
      effects: { dmgPct: 45, critDmg: 30, armorPct: 25, resAll: -12 }
    },
    {
      id: 'ks_void_singularity',
      name: 'KEYSTONE: Void Singularity',
      deg: 210,
      r: 1565,
      attr: 'hybrid',
      anchors: ['sp_strint_7'],
      desc: '+40% Spell AoE, +35% Elemental Damage & +20% Chaos Res, but -15% Attack Speed.',
      effects: { aoePct: 40, elem: 35, resChaos: 20, haste: -15 }
    },
    {
      id: 'ks_omniscient_arcanist',
      name: 'KEYSTONE: Omniscient Arcanist',
      deg: 270,
      r: 1565,
      attr: 'int',
      anchors: ['sp_int_7'],
      desc: '+65% Active Skill Damage, +28% Skill CDR & +25% Rune Proc, but -25% Max Life.',
      effects: { skillDmgPct: 65, cdr: 28, proc: 25, maxLifePct: -25 }
    },
    {
      id: 'ks_grand_alchemist',
      name: 'KEYSTONE: Grand Alchemist',
      deg: 330,
      r: 1565,
      attr: 'hybrid',
      anchors: ['sp_dexint_7'],
      desc: '+80% Poison & Burn Damage, +65% Flask Healing & Fill, but -20% Armor.',
      effects: { poisonPct: 80, burnPct: 80, flaskPct: 65, flaskFillPct: 65, armorPct: -20 }
    },
    {
      id: 'ks_tempest_barrage',
      name: 'KEYSTONE: Tempest Barrage',
      deg: 30,
      r: 1565,
      attr: 'dex',
      anchors: ['sp_dex_7'],
      desc: '+30% Attack Speed, +2 Arrow Pierce & +45% Projectile Damage, but -10% Damage Reduction.',
      effects: { haste: 30, bonusPierce: 2, projPct: 45, dmgReduce: -10 }
    },
    {
      id: 'ks_immortal_juggernaut',
      name: 'KEYSTONE: Immortal Juggernaut',
      deg: 90,
      r: 1565,
      attr: 'hybrid',
      anchors: ['sp_strdex_7'],
      desc: '+55% Max Life, +12% Damage Reduction & +4% Max Life Regen/s, but -18% Move Speed.',
      effects: { maxLifePct: 55, dmgReduce: 12, regenPct: 4, move: -18 }
    },
    {
      id: 'ks_always_low_life',
      name: 'KEYSTONE: Covenant of the Brink',
      deg: 195,
      r: 1565,
      attr: 'hybrid',
      anchors: ['sp_strint_7'],
      desc: 'You ALWAYS count as being on Low Life for all passives, uniques, curses & gem effects. +20% Max Energy Shield, but -15% Max Life.',
      effects: { alwaysLowLife: 1, esPct: 20, maxLifePct: -15 }
    }
  ];

  // ================= 22 NEW SOVEREIGN & ASCENDANT CLUSTERS (+88 NODES) =================
  const extraOuterClusters: ClusterDef[] = [
    {
      id: 'cl_sov_corrupt',
      anchor: 'sp_str_6',
      deg: 138,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'str',
      lesserA: { name: 'Rift Temper', desc: '+14% Global Damage, +10% Armor', effects: { dmgPct: 14, armorPct: 10 } },
      lesserB: { name: 'Scoured Flesh', desc: '+12% Max Life, +12% Physical Damage', effects: { maxLifePct: 12, physDmgPct: 12 } },
      lesserC: { name: 'Fractured Will', desc: '+10% Melee Damage, +15% Crit Damage', effects: { meleeDmgPct: 10, critDmg: 15 } },
      major: { name: 'Sovereign of Ruin', desc: '+28% Global Damage, +22% Max Life, +25% Crit Damage', effects: { dmgPct: 28, maxLifePct: 22, critDmg: 25 } }
    },
    {
      id: 'cl_sov_2h',
      anchor: 'sp_str_6',
      deg: 162,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'str',
      lesserA: { name: 'Worldcleaver Heft', desc: '+16% 2H Weapon Damage', effects: { twoHandDmgPct: 16 } },
      lesserB: { name: 'Earthshaker Tempo', desc: '+8% 2H Attack Speed, +12% AoE', effects: { twoHandSpdPct: 8, aoePct: 12 } },
      lesserC: { name: 'Shattering Momentum', desc: '+15% Melee Damage, +18% Crit Damage', effects: { meleeDmgPct: 15, critDmg: 18 } },
      major: { name: 'Cataclysmic Titan', desc: '+34% 2H Damage, +16% 2H Speed, +26% AoE', effects: { twoHandDmgPct: 34, twoHandSpdPct: 16, aoePct: 26 } }
    },
    {
      id: 'cl_sov_bastion',
      anchor: 'ring_6_0',
      deg: 180,
      rBase: 1355,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Cistern Plating', desc: '+18% Armor, +5% All Elemental Res', effects: { armorPct: 18, resAll: 5 } },
      lesserB: { name: 'Sanctified Ward', desc: '+4% Damage Reduction, +6% Chaos Res', effects: { dmgReduce: 4, resChaos: 6 } },
      lesserC: { name: 'Unbroken Hull', desc: '+28 Max Life, +1.5% Life Regen/s', effects: { maxLife: 28, regenPct: 1.5 } },
      major: { name: 'Citadel Eternal', desc: '+40% Armor, +12% All Res, +10% Chaos Res, +7% DR', effects: { armorPct: 40, resAll: 12, resChaos: 10, dmgReduce: 7 } }
    },
    {
      id: 'cl_sov_pyre',
      anchor: 'sp_strint_6',
      deg: 198,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Cinder Core', desc: '+22% Burn Damage, +10% Elemental Damage', effects: { burnPct: 22, elem: 10 } },
      lesserB: { name: 'Molten Wake', desc: '+14% AoE Radius, +8% Fire Res', effects: { aoePct: 14, resFire: 8 } },
      lesserC: { name: 'Pyre Zealotry', desc: '+14% Skill Damage, +6% CDR', effects: { skillDmgPct: 14, cdr: 6 } },
      major: { name: 'Wick-King’s Furnace', desc: '+55% Burn Damage, +28% Elemental Damage, +22% AoE', effects: { burnPct: 55, elem: 28, aoePct: 22 } }
    },
    {
      id: 'cl_sov_spellblade',
      anchor: 'sp_strint_6',
      deg: 222,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Runic Edge', desc: '+12% Elemental Damage, +12% Physical Damage', effects: { elem: 12, physDmgPct: 12 } },
      lesserB: { name: 'Battlemage Cadence', desc: '+6% Attack Speed, +8% Skill CDR', effects: { haste: 6, cdr: 8 } },
      lesserC: { name: 'Aegis Counter', desc: '+25% Shield Armor, +12% Skill Damage', effects: { shieldArmorPct: 25, skillDmgPct: 12 } },
      major: { name: 'Sovereign Spellblade', desc: '+28% Elem & Phys Damage, +12% Haste, +16% CDR', effects: { elem: 28, physDmgPct: 28, haste: 12, cdr: 16 } }
    },
    {
      id: 'cl_sov_elem_pen',
      anchor: 'ring_6_1',
      deg: 240,
      rBase: 1355,
      spreadDeg: 3.5,
      attr: 'int',
      lesserA: { name: 'Prism Fracture', desc: '+16% Elemental Damage, +15% Crit Chance', effects: { elem: 16, crit: 15 } },
      lesserB: { name: 'Refracted Beam', desc: '+20% Crit Damage, +12% Skill Damage', effects: { critDmg: 20, skillDmgPct: 12 } },
      lesserC: { name: 'Shattered Guard', desc: '+10% Rune Proc, +14% Elemental Damage', effects: { proc: 10, elem: 14 } },
      major: { name: 'Lensmaker’s Focus', desc: '+38% Elemental Damage, +42% Crit Damage, +18% Proc', effects: { elem: 38, critDmg: 42, proc: 18 } }
    },
    {
      id: 'cl_sov_storm',
      anchor: 'sp_int_6',
      deg: 258,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'int',
      lesserA: { name: 'Arc Conductor', desc: '+26% Chain Lightning Damage', effects: { chainPct: 26 } },
      lesserB: { name: 'Voltaic Surge', desc: '+14% Overload Proc, +6% Attack Speed', effects: { overloadProc: 14, haste: 6 } },
      lesserC: { name: 'Thunderhead', desc: '+12% Skill CDR, +14% Wand & Staff Damage', effects: { cdr: 12, magicWepDmgPct: 14 } },
      major: { name: 'Archon of Lightning', desc: '+60% Chain Damage, +28% Overload Proc, +16% Haste', effects: { chainPct: 60, overloadProc: 28, haste: 16 } }
    },
    {
      id: 'cl_sov_frost',
      anchor: 'sp_int_6',
      deg: 282,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'int',
      lesserA: { name: 'Rime Lattice', desc: '+16% Chill Chance, +18% Dmg vs Chilled', effects: { chillBonus: 16, dmgVsChilled: 18 } },
      lesserB: { name: 'Glacial Shell', desc: '+12% Cold Res, +18% Armor', effects: { resCold: 12, armorPct: 18 } },
      lesserC: { name: 'Hoarfrost Nova', desc: '+18% Spell AoE, +12% Elemental Damage', effects: { aoePct: 18, elem: 12 } },
      major: { name: 'Winter Sovereign', desc: '+32% Chill Chance, +48% Dmg vs Chilled, +24% AoE', effects: { chillBonus: 32, dmgVsChilled: 48, aoePct: 24 } }
    },
    {
      id: 'cl_sov_chaos',
      anchor: 'ring_6_2',
      deg: 300,
      rBase: 1355,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Archive Ink', desc: '+18% Skill Damage, +6% Chaos Res', effects: { skillDmgPct: 18, resChaos: 6 } },
      lesserB: { name: 'Entropy Whisper', desc: '+18% Poison & Burn Damage, +8% CDR', effects: { poisonPct: 18, burnPct: 18, cdr: 8 } },
      lesserC: { name: 'Rune Resonance', desc: '+8% Elemental Dmg & +3% Proc per Rune', effects: { elemPerRune: 8, procPerRune: 3 } },
      major: { name: 'Scrivener of Abyss', desc: '+35% Skill Dmg, +14% Chaos Res, +14% Elem per Rune', effects: { skillDmgPct: 35, resChaos: 14, elemPerRune: 14 } }
    },
    {
      id: 'cl_sov_venom',
      anchor: 'sp_dexint_6',
      deg: 318,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Serpent Gland', desc: '+24% Poison Damage, +12% Poison Chance', effects: { poisonPct: 24, poisonChance: 12 } },
      lesserB: { name: 'Neurotoxin', desc: '+20% Hit Damage vs Poisoned foes', effects: { dmgVsPoisoned: 20 } },
      lesserC: { name: 'Alchemical Flask', desc: '+20% Flask Fill & +18% Flask Healing', effects: { flaskFillPct: 20, flaskPct: 18 } },
      major: { name: 'Plague Monarch', desc: '+58% Poison Dmg, +25% Poison Chance, +36% vs Poisoned', effects: { poisonPct: 58, poisonChance: 25, dmgVsPoisoned: 36 } }
    },
    {
      id: 'cl_sov_crit',
      anchor: 'sp_dexint_6',
      deg: 342,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Razor Precision', desc: '+0.35% Base Weapon Crit, +18% Crit Chance', effects: { flatBaseCrit: 0.35, crit: 18 } },
      lesserB: { name: 'Heartbreaker', desc: '+26% Crit Damage, +5% Move Speed', effects: { critDmg: 26, move: 5 } },
      lesserC: { name: 'Phantom Reflex', desc: '+8% Evade Chance, +14% Dodge Recovery', effects: { evadeChance: 8, dodgeCd: 14 } },
      major: { name: 'Apex Nightblade', desc: '+0.75% Base Crit, +65% Crit Damage, +12% Evade', effects: { flatBaseCrit: 0.75, critDmg: 65, evadeChance: 12 } }
    },
    {
      id: 'cl_sov_fortune',
      anchor: 'ring_6_3',
      deg: 0,
      rBase: 1355,
      spreadDeg: 3.5,
      attr: 'dex',
      lesserA: { name: 'Gleaner’s Eye', desc: '+28% Gold Find, +15% Rarity Luck', effects: { goldPct: 28, rarityLuck: 15 } },
      lesserB: { name: 'Scholar’s Boon', desc: '+18% Bonus XP, +6% Move Speed', effects: { xpPct: 18, move: 6 } },
      lesserC: { name: 'Ten-Ring Band', desc: '+4% Damage & +8 Max Life per Ring', effects: { dmgPerRing: 4, lifePerRing: 8 } },
      major: { name: 'Sovereign Gleaner', desc: '+55% Gold, +35% Rarity, +25% XP, +7% Dmg per Ring', effects: { goldPct: 55, rarityLuck: 35, xpPct: 25, dmgPerRing: 7 } }
    },
    {
      id: 'cl_sov_bow',
      anchor: 'sp_dex_6',
      deg: 18,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'dex',
      lesserA: { name: 'Gale Draw', desc: '+14% Bow Attack Speed, +12% Bow Damage', effects: { bowSpdPct: 14, bowDmgPct: 12 } },
      lesserB: { name: 'Horizon Fletch', desc: '+22% Far-Shot Damage, +1 Pierce', effects: { farPct: 22, bonusPierce: 1 } },
      lesserC: { name: 'Quiver Mastery', desc: '+18% Bow Speed with Quiver, +16% Proj Dmg', effects: { quiverBowSpd: 18, projPct: 16 } },
      major: { name: 'Deadeye Sovereign', desc: '+32% Bow Dmg, +22% Bow Speed, +45% Far-Shot, +2 Pierce', effects: { bowDmgPct: 32, bowSpdPct: 22, farPct: 45, bonusPierce: 2 } }
    },
    {
      id: 'cl_sov_sky',
      anchor: 'sp_dex_6',
      deg: 42,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'dex',
      lesserA: { name: 'Cloudstrider', desc: '+22% Airborne Damage, +5% Move Speed', effects: { airPct: 22, move: 5 } },
      lesserB: { name: 'Featherstep', desc: '+10% Evade Chance, +16% Boots Move Speed', effects: { evadeChance: 10, bootsMovePct: 16 } },
      lesserC: { name: 'Zephyr Tempo', desc: '+8% Attack Speed, +16% Dodge Recovery', effects: { haste: 8, dodgeCd: 16 } },
      major: { name: 'Lord of the Gale', desc: '+48% Airborne Dmg, +14% Move, +16% Evade, +14% Haste', effects: { airPct: 48, move: 14, evadeChance: 16, haste: 14 } }
    },
    {
      id: 'cl_sov_duelist',
      anchor: 'ring_6_4',
      deg: 60,
      rBase: 1355,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Twin Steel', desc: '+14% 1H Sword Damage, +10% 1H Sword Speed', effects: { oneHandSwordDmg: 14, oneHandSwordSpd: 10 } },
      lesserB: { name: 'Echo Strike', desc: '+10% Double-Hit Chance, +18% Crit Chance', effects: { doubleHitChance: 10, crit: 18 } },
      lesserC: { name: 'Parry Flow', desc: '+8% Evade, +12% Physical Damage', effects: { evadeChance: 8, physDmgPct: 12 } },
      major: { name: 'Grandmaster Blades', desc: '+32% 1H Sword Dmg, +22% Speed, +20% Double-Hit', effects: { oneHandSwordDmg: 32, oneHandSwordSpd: 22, doubleHitChance: 20 } }
    },
    {
      id: 'cl_sov_blood',
      anchor: 'sp_strdex_6',
      deg: 78,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Crimson Vein', desc: '+1.8% Life Leech, +16 Life on Kill', effects: { leech: 1.8, onKill: 16 } },
      lesserB: { name: 'Slayer Drive', desc: '+14% Physical Damage, +8% Attack Speed', effects: { physDmgPct: 14, haste: 8 } },
      lesserC: { name: 'Vital Surge', desc: '+14% Max Life, +18% Low-Life Exec', effects: { maxLifePct: 14, wExec: 18 } },
      major: { name: 'Sanguine Sovereign', desc: '+4% Leech, +35 Life on Kill, +26% Phys Dmg, +35% Exec', effects: { leech: 4, onKill: 35, physDmgPct: 26, wExec: 35 } }
    },
    {
      id: 'cl_sov_warlord',
      anchor: 'sp_strdex_6',
      deg: 102,
      rBase: 1335,
      spreadDeg: 3.5,
      attr: 'hybrid',
      lesserA: { name: 'Arena Cry', desc: '+14% Skill Damage, +10% Skill CDR', effects: { skillDmgPct: 14, cdr: 10 } },
      lesserB: { name: 'Iron Sinew', desc: '+16% Max Life, +18 Armor', effects: { maxLifePct: 16, armor: 18 } },
      lesserC: { name: 'Spiked Plate', desc: '+60% Thorns Blast, +4% Damage Reduction', effects: { thornsPct: 60, dmgReduce: 4 } },
      major: { name: 'Dread Sovereign', desc: '+30% Melee & Skill Dmg, +24% Max Life, +120% Thorns', effects: { meleeDmgPct: 30, skillDmgPct: 30, maxLifePct: 24, thornsPct: 120 } }
    },
    {
      id: 'cl_sov_colossus',
      anchor: 'ring_6_5',
      deg: 120,
      rBase: 1355,
      spreadDeg: 3.5,
      attr: 'str',
      lesserA: { name: 'Living Plate', desc: '+25% Armor from Chest & Helm, +16 Armor', effects: { helmChestArmorPct: 25, armor: 16 } },
      lesserB: { name: 'Stone Heart', desc: '+45 Max Life, +1.5% Life Regen/s', effects: { maxLife: 45, regenPct: 1.5 } },
      lesserC: { name: 'Crushing Might', desc: '+16% Physical Damage, +20% Crit Damage', effects: { physDmgPct: 16, critDmg: 20 } },
      major: { name: 'Titan of the Cistern', desc: '+50% Chest/Helm Armor, +90 Max Life, +32% Phys Dmg', effects: { helmChestArmorPct: 50, maxLife: 90, physDmgPct: 32 } }
    },
    // 4 High-Ring Ascendant Bridges (r = 1485)
    {
      id: 'cl_asc_iron',
      anchor: 'ring_7_0',
      deg: 180,
      rBase: 1495,
      spreadDeg: 3.2,
      attr: 'hybrid',
      lesserA: { name: 'Ascendant Ward', desc: '+8% All Res, +18% Armor', effects: { resAll: 8, armorPct: 18 } },
      lesserB: { name: 'Ascendant Vigor', desc: '+18% Max Life, +4% Damage Reduction', effects: { maxLifePct: 18, dmgReduce: 4 } },
      major: { name: 'Pillar of Dry Harbor', desc: '+15% All Res, +10% Chaos Res, +30% Max Life, +8% DR', effects: { resAll: 15, resChaos: 10, maxLifePct: 30, dmgReduce: 8 } }
    },
    {
      id: 'cl_asc_arcana',
      anchor: 'ring_7_1',
      deg: 240,
      rBase: 1495,
      spreadDeg: 3.2,
      attr: 'int',
      lesserA: { name: 'Ascendant Spark', desc: '+22% Elemental Damage, +10% CDR', effects: { elem: 22, cdr: 10 } },
      lesserB: { name: 'Ascendant Echo', desc: '+22% Skill Damage, +18% AoE', effects: { skillDmgPct: 22, aoePct: 18 } },
      major: { name: 'Heart of the Seven Rains', desc: '+45% Elemental & Skill Dmg, +20% CDR, +28% AoE', effects: { elem: 45, skillDmgPct: 45, cdr: 20, aoePct: 28 } }
    },
    {
      id: 'cl_asc_gale',
      anchor: 'ring_7_3',
      deg: 0,
      rBase: 1495,
      spreadDeg: 3.2,
      attr: 'dex',
      lesserA: { name: 'Ascendant Volley', desc: '+22% Projectile Dmg, +10% Haste', effects: { projPct: 22, haste: 10 } },
      lesserB: { name: 'Ascendant Precision', desc: '+0.4% Base Crit, +32% Crit Damage', effects: { flatBaseCrit: 0.4, critDmg: 32 } },
      major: { name: 'Horizon Tempest', desc: '+42% Proj Dmg, +18% Haste, +0.8% Base Crit, +60% Crit Dmg', effects: { projPct: 42, haste: 18, flatBaseCrit: 0.8, critDmg: 60 } }
    },
    {
      id: 'cl_asc_blade',
      anchor: 'ring_7_4',
      deg: 60,
      rBase: 1495,
      spreadDeg: 3.2,
      attr: 'hybrid',
      lesserA: { name: 'Ascendant Edge', desc: '+20% Melee & Physical Damage', effects: { meleeDmgPct: 20, physDmgPct: 20 } },
      lesserB: { name: 'Ascendant Flurry', desc: '+12% Double-Hit Chance, +10% Haste', effects: { doubleHitChance: 12, haste: 10 } },
      major: { name: 'Sovereign Bladeworks', desc: '+38% Melee/Phys Dmg, +24% Double-Hit, +16% Haste', effects: { meleeDmgPct: 38, physDmgPct: 38, doubleHitChance: 24, haste: 16 } }
    }
  ];
  extraOuterClusters.forEach(addCluster);

  // ================= +104 NEW EXPANSION NODES (SUMMONER, ES, EVASION, ESSENCE, SOUL) =================
  const expansionClusters: ClusterDef[] = [
    // Inner-Mid Summoner & Energy Shield / Evasion clusters (accessible early!)
    {
      id: 'cl_minion_core',
      anchor: 'sp_strint_1',
      deg: 210,
      rBase: 310,
      spreadDeg: 6.5,
      attr: 'int',
      lesserA: { name: 'Bound Bones', desc: '+16% Minion Damage, +10% Minion Attack Speed', effects: { minionDmgPct: 16, minionSpdPct: 10 } },
      lesserB: { name: 'Hollow Tether', desc: '+12 Max Essence, +8% Minion Speed', effects: { essenceFlat: 12, minionSpdPct: 8 } },
      lesserC: { name: 'Spirit Stitch', desc: '+25 Flat Energy Shield, +10% Minion Damage', effects: { maxES: 25, minionDmgPct: 10 } },
      major: { name: 'Shepherd of Echoes', desc: '+1 Max Minion, +28% Minion Damage, +18 Max Essence', effects: { maxMinions: 1, minionDmgPct: 28, essenceFlat: 18 } }
    },
    {
      id: 'cl_essence_well',
      anchor: 'hub_dex_int',
      deg: 330,
      rBase: 260,
      spreadDeg: 6.5,
      attr: 'int',
      lesserA: { name: 'Cistern Siphon', desc: '+15 Max Essence, +8% Aura Effect', effects: { essenceFlat: 15, auraEffPct: 8 } },
      lesserB: { name: 'Resonant Choir', desc: '+10% Aura Effect, +8% Skill CDR', effects: { auraEffPct: 10, cdr: 8 } },
      lesserC: { name: 'Soul Conduit', desc: '+15% Essence Capacity, +20 Flat ES', effects: { essencePct: 15, maxES: 20 } },
      major: { name: 'Deep Cistern Well', desc: '+30 Max Essence, +18% Aura Effect, +20% Essence', effects: { essenceFlat: 30, auraEffPct: 18, essencePct: 20 } }
    },
    {
      id: 'cl_es_ward',
      anchor: 'sp_int_2',
      deg: 285,
      rBase: 440,
      spreadDeg: 5.5,
      attr: 'int',
      lesserA: { name: 'Aether Weave', desc: '+35 Flat Energy Shield, +10% Max ES', effects: { maxES: 35, esPct: 10 } },
      lesserB: { name: 'Shimmering Shell', desc: '+14% Max ES, +18% ES Recharge Rate', effects: { esPct: 14, esRechargePct: 18 } },
      lesserC: { name: 'Arcane Bastion', desc: '+40 Flat ES, +5% All Elemental Res', effects: { maxES: 40, resAll: 5 } },
      major: { name: 'Sanctum of Aether', desc: '+85 Flat Energy Shield, +26% Max ES, +30% ES Recharge', effects: { maxES: 85, esPct: 26, esRechargePct: 30 } }
    },
    {
      id: 'cl_evasion_core',
      anchor: 'sp_dex_2',
      deg: 15,
      rBase: 440,
      spreadDeg: 5.5,
      attr: 'dex',
      lesserA: { name: 'Silken Reflex', desc: '+80 Evasion Rating, +12% Evasion', effects: { evasion: 80, evasionPct: 12 } },
      lesserB: { name: 'Wind Feint', desc: '+100 Evasion Rating, +5% Move Speed', effects: { evasion: 100, move: 5 } },
      lesserC: { name: 'Mirage Footwork', desc: '+15% Increased Evasion, +14% Dodge Recovery', effects: { evasionPct: 15, dodgeCd: 14 } },
      major: { name: 'Phantom Evasion', desc: '+220 Evasion Rating, +28% Increased Evasion, +8% Move', effects: { evasion: 220, evasionPct: 28, move: 8 } }
    },
    {
      id: 'cl_minion_haste',
      anchor: 'sp_strint_3',
      deg: 222,
      rBase: 640,
      spreadDeg: 5,
      attr: 'int',
      lesserA: { name: 'Ravenous Swarm', desc: '+12% Minion Speed, +14% Minion Damage', effects: { minionSpdPct: 12, minionDmgPct: 14 } },
      lesserB: { name: 'Keen Claws', desc: '+18% Minion Crit, +15% Minion Damage', effects: { minionCrit: 18, minionDmgPct: 15 } },
      lesserC: { name: 'Relentless Call', desc: '+10% Skill CDR, +14% Minion Speed', effects: { cdr: 10, minionSpdPct: 14 } },
      major: { name: 'Pack Alpha', desc: '+24% Minion Attack Speed, +32% Minion Dmg, +25% Minion Crit', effects: { minionSpdPct: 24, minionDmgPct: 32, minionCrit: 25 } }
    },
    {
      id: 'cl_aura_sovereign',
      anchor: 'sp_strint_3',
      deg: 225,
      rBase: 640,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Banner of Rains', desc: '+10% Aura Effect, +12 Max Essence', effects: { auraEffPct: 10, essenceFlat: 12 } },
      lesserB: { name: 'Templar Ward', desc: '+18 Armor, +35 Flat Energy Shield', effects: { armor: 18, maxES: 35 } },
      lesserC: { name: 'Harmonious Vessel', desc: '+12% Aura Effect, +6% All Elemental Res', effects: { auraEffPct: 12, resAll: 6 } },
      major: { name: 'Sovereign Aura-Bearer', desc: '+26% Aura Effect, +25 Max Essence, +10% All Res', effects: { auraEffPct: 26, essenceFlat: 25, resAll: 10 } }
    },
    {
      id: 'cl_hy_ar_ev',
      anchor: 'sp_strdex_3',
      deg: 75,
      rBase: 640,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Brigandine Fit', desc: '+18% Armor, +18% Evasion Rating', effects: { armorPct: 18, evasionPct: 18 } },
      lesserB: { name: 'Agile Bulwark', desc: '+24 Armor, +95 Evasion Rating', effects: { armor: 24, evasion: 95 } },
      lesserC: { name: 'Skirmisher Grit', desc: '+10% Max Life, +5% Move Speed', effects: { maxLifePct: 10, move: 5 } },
      major: { name: 'Ironwind Master', desc: '+34% Armor & Evasion, +180 Evasion, +35 Armor', effects: { armorPct: 34, evasionPct: 34, evasion: 180, armor: 35 } }
    },
    {
      id: 'cl_hy_ev_es',
      anchor: 'sp_dexint_3',
      deg: 345,
      rBase: 640,
      spreadDeg: 5,
      attr: 'hybrid',
      lesserA: { name: 'Shadowsilk Stitch', desc: '+16% Evasion, +16% Energy Shield', effects: { evasionPct: 16, esPct: 16 } },
      lesserB: { name: 'Veil Reflex', desc: '+95 Evasion, +45 Flat Energy Shield', effects: { evasion: 95, maxES: 45 } },
      lesserC: { name: 'Trickster Flow', desc: '+18% ES Recharge, +14% Dodge Recovery', effects: { esRechargePct: 18, dodgeCd: 14 } },
      major: { name: 'Mirage Trickster', desc: '+32% Evasion & ES, +160 Evasion, +80 Flat ES', effects: { evasionPct: 32, esPct: 32, evasion: 160, maxES: 80 } }
    },
    {
      id: 'cl_es_recharge',
      anchor: 'sp_int_4',
      deg: 285,
      rBase: 860,
      spreadDeg: 4.5,
      attr: 'int',
      lesserA: { name: 'Rapid Restoration', desc: '+25% ES Recharge Rate, +40 Flat ES', effects: { esRechargePct: 25, maxES: 40 } },
      lesserB: { name: 'Prismatic Shroud', desc: '+15% Max ES, +6% Chaos Resistance', effects: { esPct: 15, resChaos: 6 } },
      lesserC: { name: 'Mind Barrier', desc: '+18% Elemental Damage, +45 Flat ES', effects: { elem: 18, maxES: 45 } },
      major: { name: 'Unbroken Aether', desc: '+45% ES Recharge, +28% Max ES, +110 Flat ES', effects: { esRechargePct: 45, esPct: 28, maxES: 110 } }
    },
    {
      id: 'cl_minion_titan',
      anchor: 'sp_strint_4',
      deg: 198,
      rBase: 860,
      spreadDeg: 4.5,
      attr: 'hybrid',
      lesserA: { name: 'Iron Golems', desc: '+14% Minion Crit Chance, +18% Minion Damage', effects: { minionCrit: 14, minionDmgPct: 18 } },
      lesserB: { name: 'Armored Horde', desc: '+28 Armor, +12% Minion Attack Speed', effects: { armor: 28, minionSpdPct: 12 } },
      lesserC: { name: 'Golem Core', desc: '+15 Max Essence, +16% Minion Damage', effects: { essenceFlat: 15, minionDmgPct: 16 } },
      major: { name: 'Titan Shepherd', desc: '+1 Max Minion, +22% Minion Attack Speed, +40% Minion Dmg', effects: { maxMinions: 1, minionSpdPct: 22, minionDmgPct: 40 } }
    },
    {
      id: 'cl_spirit_pact',
      anchor: 'sp_dexint_4',
      deg: 315,
      rBase: 860,
      spreadDeg: 4.5,
      attr: 'hybrid',
      lesserA: { name: 'Spectral Tether', desc: '+15% Spectral Form Duration, +10% Soul Buff', effects: { soulDurPct: 15, soulBuffPct: 10 } },
      lesserB: { name: 'Ghost Step', desc: '+12% Spectral Glide Speed, -12% Spectral Lockout', effects: { soulSpeedPct: 12, soulLockoutRed: 12 } },
      lesserC: { name: 'Quiet Resonance', desc: '+8% Chaos Res, +16% Skill Damage', effects: { resChaos: 8, skillDmgPct: 16 } },
      major: { name: 'Medium of the Veil', desc: '+35% Spectral Duration, -25% Lockout, +28% Skill Dmg', effects: { soulDurPct: 35, soulLockoutRed: 25, skillDmgPct: 28 } }
    },
    {
      id: 'cl_evasion_apex',
      anchor: 'sp_dex_4',
      deg: 45,
      rBase: 860,
      spreadDeg: 4.5,
      attr: 'dex',
      lesserA: { name: 'Blur Stride', desc: '+140 Evasion Rating, +14% Increased Evasion', effects: { evasion: 140, evasionPct: 14 } },
      lesserB: { name: 'Gale Reflex', desc: '+10% Attack Speed, +120 Evasion Rating', effects: { haste: 10, evasion: 120 } },
      lesserC: { name: 'Untouchable', desc: '+8% Evade Chance, +6% Move Speed', effects: { evadeChance: 8, move: 6 } },
      major: { name: 'Lord of Mirage', desc: '+320 Evasion Rating, +32% Evasion, +10% Evade', effects: { evasion: 320, evasionPct: 32, evadeChance: 10 } }
    },
    {
      id: 'cl_hy_ar_es',
      anchor: 'sp_str_4',
      deg: 165,
      rBase: 860,
      spreadDeg: 4.5,
      attr: 'str',
      lesserA: { name: 'Saintplate Forge', desc: '+20% Armor, +20% Energy Shield', effects: { armorPct: 20, esPct: 20 } },
      lesserB: { name: 'Sanctified Plate', desc: '+28 Armor, +55 Flat Energy Shield', effects: { armor: 28, maxES: 55 } },
      lesserC: { name: 'Templar Resolve', desc: '+5% Damage Reduction, +6% All Res', effects: { dmgReduce: 5, resAll: 6 } },
      major: { name: 'Aegis Sovereign', desc: '+40% Armor & ES, +55 Armor, +110 Flat ES', effects: { armorPct: 40, esPct: 40, armor: 55, maxES: 110 } }
    },
    // Outer Zenith Ring (r = 1650..1760) — +52 high-tier nodes!
    {
      id: 'cl_zen_summon',
      anchor: 'sp_strint_7',
      deg: 210,
      rBase: 1660,
      spreadDeg: 3.2,
      attr: 'int',
      lesserA: { name: 'Apex Legion', desc: '+24% Minion Damage, +20 Max Essence', effects: { minionDmgPct: 24, essenceFlat: 20 } },
      lesserB: { name: 'Eternal Choir', desc: '+16% Minion Speed, +24% Minion Crit', effects: { minionSpdPct: 16, minionCrit: 24 } },
      lesserC: { name: 'Hollow Crown', desc: '+20% Essence Capacity, +14% Aura Effect', effects: { essencePct: 20, auraEffPct: 14 } },
      major: { name: 'Emperor of the Hollow', desc: '+2 Max Minions, +55% Minion Damage, +40 Max Essence', effects: { maxMinions: 2, minionDmgPct: 55, essenceFlat: 40 } }
    },
    {
      id: 'cl_zen_es',
      anchor: 'sp_int_7',
      deg: 270,
      rBase: 1660,
      spreadDeg: 3.2,
      attr: 'hybrid',
      lesserA: { name: 'Citadel Shroud', desc: '+45 Flat ES, +15% Max Energy Shield', effects: { maxES: 45, esPct: 15 } },
      lesserB: { name: 'Cistern Barrier', desc: '-12% ES Recharge Delay, +20% ES Recharge, +8% Chaos Res', effects: { esRechargeDelayPct: 12, esRechargePct: 20, resChaos: 8 } },
      lesserC: { name: 'Astral Fortitude', desc: '+22% Elemental Dmg, +45 Flat ES', effects: { elem: 22, maxES: 45 } },
      major: { name: 'Zenith Aegis', desc: '+110 Flat ES, +32% Max ES, -14% ES Recharge Delay', effects: { maxES: 110, esPct: 32, esRechargeDelayPct: 14, esRechargePct: 28 } }
    },
    {
      id: 'cl_zen_evasion',
      anchor: 'sp_dex_7',
      deg: 30,
      rBase: 1660,
      spreadDeg: 3.2,
      attr: 'dex',
      lesserA: { name: 'Cyclone Reflex', desc: '+155 Evasion Rating, +15% Evasion', effects: { evasion: 155, evasionPct: 15 } },
      lesserB: { name: 'Zephyr Edge', desc: '+12% Attack Speed, +26% Crit Damage', effects: { haste: 12, critDmg: 26 } },
      lesserC: { name: 'Ghost Gale', desc: '+10% Move Speed, +150 Evasion Rating', effects: { move: 10, evasion: 150 } },
      major: { name: 'Zenith Phantom', desc: '+320 Evasion Rating, +34% Evasion, +14% Haste', effects: { evasion: 320, evasionPct: 34, haste: 14 } }
    },
    {
      id: 'cl_zen_soul',
      anchor: 'sp_dexint_7',
      deg: 330,
      rBase: 1660,
      spreadDeg: 3.2,
      attr: 'hybrid',
      lesserA: { name: 'Soul Anchor', desc: '+22% Spectral Duration, +20% Soul Buff Power', effects: { soulDurPct: 22, soulBuffPct: 20 } },
      lesserB: { name: 'Phantasm Echo', desc: '+24% Skill Damage, +14% Skill CDR', effects: { skillDmgPct: 24, cdr: 14 } },
      lesserC: { name: 'Veil Mastery', desc: '+15% Aura Effect, +20 Max Essence', effects: { auraEffPct: 15, essenceFlat: 20 } },
      major: { name: 'Sovereign of Souls', desc: '+50% Spectral Duration, +35% Aura Effect, +40% Skill Dmg', effects: { soulDurPct: 50, auraEffPct: 35, skillDmgPct: 40 } }
    },
    {
      id: 'cl_zen_warlord',
      anchor: 'sp_str_7',
      deg: 150,
      rBase: 1660,
      spreadDeg: 3.2,
      attr: 'str',
      lesserA: { name: 'Titan Pulse', desc: '+20% Max Life, +35 Armor', effects: { maxLifePct: 20, armor: 35 } },
      lesserB: { name: 'Shatter Blow', desc: '+26% Physical Damage, +24% Crit Damage', effects: { physDmgPct: 26, critDmg: 24 } },
      lesserC: { name: 'Unbroken Might', desc: '+6% Damage Reduction, +10% All Res', effects: { dmgReduce: 6, resAll: 10 } },
      major: { name: 'Zenith Colossus', desc: '+42% Max Life, +85 Armor, +45% Physical Damage', effects: { maxLifePct: 42, armor: 85, physDmgPct: 45 } }
    },
    {
      id: 'cl_zen_slayer',
      anchor: 'sp_strdex_7',
      deg: 90,
      rBase: 1660,
      spreadDeg: 3.2,
      attr: 'hybrid',
      lesserA: { name: 'Blood Razor', desc: '+2.5% Life Leech, +24% Global Damage', effects: { leech: 2.5, dmgPct: 24 } },
      lesserB: { name: 'Tempo Overdrive', desc: '+14% Attack Speed, +14% Double-Hit Chance', effects: { haste: 14, doubleHitChance: 14 } },
      lesserC: { name: 'Lethal Precision', desc: '+0.45% Base Crit, +35% Crit Damage', effects: { flatBaseCrit: 0.45, critDmg: 35 } },
      major: { name: 'Zenith Executioner', desc: '+45% Global Dmg, +26% Double-Hit, +65% Crit Dmg', effects: { dmgPct: 45, doubleHitChance: 26, critDmg: 65 } }
    },
    // 6 additional mid-outer hybrid bridges
    {
      id: 'cl_br_essence_1',
      anchor: 'ring_6_0',
      deg: 170,
      rBase: 1525,
      spreadDeg: 3,
      attr: 'hybrid',
      lesserA: { name: 'Iron Essence', desc: '+18 Max Essence, +30 Armor', effects: { essenceFlat: 18, armor: 30 } },
      lesserB: { name: 'Aura Fortification', desc: '+14% Aura Effect, +4% DR', effects: { auraEffPct: 14, dmgReduce: 4 } },
      major: { name: 'Bastion Conduit', desc: '+32 Max Essence, +24% Aura Effect, +12% Max Life', effects: { essenceFlat: 32, auraEffPct: 24, maxLifePct: 12 } }
    },
    {
      id: 'cl_br_essence_2',
      anchor: 'ring_6_1',
      deg: 250,
      rBase: 1525,
      spreadDeg: 3,
      attr: 'int',
      lesserA: { name: 'Archivist Orb', desc: '+20% Essence Capacity, +40 Flat ES', effects: { essencePct: 20, maxES: 40 } },
      lesserB: { name: 'Minion Arcana', desc: '+24% Minion Damage, +16% Elemental Dmg', effects: { minionDmgPct: 24, elem: 16 } },
      major: { name: 'Cistern Archivist', desc: '+35% Essence, +80 Flat ES, +40% Minion Dmg', effects: { essencePct: 35, maxES: 80, minionDmgPct: 40 } }
    },
    {
      id: 'cl_br_ev_1',
      anchor: 'ring_6_3',
      deg: 10,
      rBase: 1525,
      spreadDeg: 3,
      attr: 'dex',
      lesserA: { name: 'Slipstream Stride', desc: '+140 Evasion, +8% Move Speed', effects: { evasion: 140, move: 8 } },
      lesserB: { name: 'Deadeye Gale', desc: '+22% Projectile Dmg, +16% Evasion', effects: { projPct: 22, evasionPct: 16 } },
      major: { name: 'Gale Sovereign', desc: '+260 Evasion, +28% Evasion, +14% Haste', effects: { evasion: 260, evasionPct: 28, haste: 14 } }
    },
    {
      id: 'cl_br_hyb_1',
      anchor: 'ring_6_4',
      deg: 70,
      rBase: 1525,
      spreadDeg: 3,
      attr: 'hybrid',
      lesserA: { name: 'Duelist Reflex', desc: '+130 Evasion, +25 Armor', effects: { evasion: 130, armor: 25 } },
      lesserB: { name: 'Quick Riposte', desc: '+14% Double-Hit, +16% Phys Dmg', effects: { doubleHitChance: 14, physDmgPct: 16 } },
      major: { name: 'Iron Gale Duelist', desc: '+220 Evasion, +50 Armor, +24% Double-Hit', effects: { evasion: 220, armor: 50, doubleHitChance: 24 } }
    },
    {
      id: 'cl_br_soul_1',
      anchor: 'ring_6_2',
      deg: 290,
      rBase: 1525,
      spreadDeg: 3,
      attr: 'int',
      lesserA: { name: 'Whisper Seal', desc: '+20% Spectral Duration, +40 Flat ES', effects: { soulDurPct: 20, maxES: 40 } },
      lesserB: { name: 'Chaos Tether', desc: '+10% Chaos Res, +22% Minion Dmg', effects: { resChaos: 10, minionDmgPct: 22 } },
      major: { name: 'Quiet Shepherd', desc: '+38% Spectral Dur, +14% Chaos Res, +1 Max Minion', effects: { soulDurPct: 38, resChaos: 14, maxMinions: 1 } }
    },
    {
      id: 'cl_br_titan_1',
      anchor: 'ring_6_5',
      deg: 130,
      rBase: 1525,
      spreadDeg: 3,
      attr: 'str',
      lesserA: { name: 'Thorn Aura Core', desc: '+90% Thorns Blast, +20 Max Essence', effects: { thornsPct: 90, essenceFlat: 20 } },
      lesserB: { name: 'Colossus Ward', desc: '+22% Max Life, +35 Flat ES', effects: { maxLifePct: 22, maxES: 35 } },
      major: { name: 'Immortal Bulwark', desc: '+180% Thorns, +35% Max Life, +12% All Res', effects: { thornsPct: 180, maxLifePct: 35, resAll: 12 } }
    },
    // === SKILL-EXPRESSION EXPANSION CLUSTERS (ES RECHARGE DELAY, PHANTOM SHROUD, SCEPTRE MARKING, TEMPO) ===
    {
      id: 'cl_es_cadence',
      anchor: 'sp_int_3',
      deg: 256,
      rBase: 640,
      spreadDeg: 4.5,
      attr: 'int',
      lesserA: { name: 'Rapid Ward', desc: '-10% ES Recharge Delay, +10% ES Recharge Rate', effects: { esRechargeDelayPct: 10, esRechargePct: 10 } },
      lesserB: { name: 'Calm Conduit', desc: '-12% ES Recharge Delay, +20 Flat ES', effects: { esRechargeDelayPct: 12, maxES: 20 } },
      lesserC: { name: 'Veil Mend', desc: '+15% ES Recharge Rate, +10% Max ES', effects: { esRechargePct: 15, esPct: 10 } },
      major: { name: 'Aether Cadence', desc: '-18% ES Recharge Delay, +24% ES Recharge Rate, +38 Flat ES', effects: { esRechargeDelayPct: 18, esRechargePct: 24, maxES: 38 } }
    },
    {
      id: 'cl_ghost_shroud',
      anchor: 'sp_dexint_3',
      deg: 318,
      rBase: 660,
      spreadDeg: 4.5,
      attr: 'hybrid',
      lesserA: { name: 'Mirage Timing', desc: '+95 Evasion Rating, -10% ES Recharge Delay', effects: { evasion: 95, esRechargeDelayPct: 10 } },
      lesserB: { name: 'Shroud Step', desc: '+12% Evasion, +12% Max ES, +6% Move Speed', effects: { evasionPct: 12, esPct: 12, move: 6 } },
      lesserC: { name: 'Phantom Grace', desc: '+12% Dodge Recovery, +16% ES Recharge Rate', effects: { dodgeCd: 12, esRechargePct: 16 } },
      major: { name: 'Twilight Weaver', desc: '+175 Evasion, +42 Flat ES, -15% ES Recharge Delay, +14% Dodge Rec', effects: { evasion: 175, maxES: 42, esRechargeDelayPct: 15, dodgeCd: 14 } }
    },
    {
      id: 'cl_sceptre_command',
      anchor: 'sp_int_4',
      deg: 284,
      rBase: 860,
      spreadDeg: 4.2,
      attr: 'int',
      lesserA: { name: "Shepherd's Sigil", desc: '+18% Minion Dmg vs Marked, +10% Minion Speed', effects: { minionMarkedDmgPct: 18, minionSpdPct: 10 } },
      lesserB: { name: 'Focused Volley', desc: '+1 Sceptre Mark Pierce, +16% Minion Crit Chance', effects: { sceptreMarkChain: 1, minionCrit: 16 } },
      lesserC: { name: 'Tethered Swarm', desc: '+18% Minion Dmg vs Marked, +14 Max Essence', effects: { minionMarkedDmgPct: 18, essenceFlat: 14 } },
      major: { name: 'Command Sovereign', desc: '+32% Minion Dmg vs Marked, +1 Sceptre Mark Pierce, +1 Max Minion', effects: { minionMarkedDmgPct: 32, sceptreMarkChain: 1, maxMinions: 1 } }
    },
    {
      id: 'cl_tactical_guard',
      anchor: 'sp_strdex_4',
      deg: 76,
      rBase: 860,
      spreadDeg: 4.2,
      attr: 'hybrid',
      lesserA: { name: 'Feint & Weave', desc: '+14% Dodge Recovery, +10% Attack Speed', effects: { dodgeCd: 14, haste: 10 } },
      lesserB: { name: 'Steady Footing', desc: '+18 Armor, +95 Evasion, +4% DR', effects: { armor: 18, evasion: 95, dmgReduce: 4 } },
      lesserC: { name: 'Punish Window', desc: '+18% Crit Damage, +12% Double-Hit Chance', effects: { critDmg: 18, doubleHitChance: 12 } },
      major: { name: 'Master Duelist', desc: '+20% Dodge Recovery, +18% Double-Hit, +10% Evade Chance', effects: { dodgeCd: 20, doubleHitChance: 18, evadeChance: 10 } }
    },
    {
      id: 'cl_es_surge_outer',
      anchor: 'sp_strint_5',
      deg: 224,
      rBase: 1120,
      spreadDeg: 3.8,
      attr: 'hybrid',
      lesserA: { name: 'Ward Recovery', desc: '-12% ES Recharge Delay, +30 Flat ES', effects: { esRechargeDelayPct: 12, maxES: 30 } },
      lesserB: { name: 'Sanctum Focus', desc: '-14% ES Recharge Delay, +18% ES Recharge Rate', effects: { esRechargeDelayPct: 14, esRechargePct: 18 } },
      lesserC: { name: 'Unbroken Barrier', desc: '+16% Max ES, +6% Chaos Res', effects: { esPct: 16, resChaos: 6 } },
      major: { name: 'Eternal Barrier', desc: '-20% ES Recharge Delay, +28% ES Recharge Rate, +60 Flat ES', effects: { esRechargeDelayPct: 20, esRechargePct: 28, maxES: 60 } }
    },
    {
      id: 'cl_mark_execution',
      anchor: 'sp_strint_6',
      deg: 228,
      rBase: 1350,
      spreadDeg: 3.5,
      attr: 'int',
      lesserA: { name: 'Hunt Command', desc: '+22% Minion Dmg vs Marked, +12% Minion Speed', effects: { minionMarkedDmgPct: 22, minionSpdPct: 12 } },
      lesserB: { name: 'Pack Frenzy', desc: '+22% Minion Crit, +15% Aura Effect', effects: { minionCrit: 22, auraEffPct: 15 } },
      lesserC: { name: 'Relentless Pack', desc: '+14% Minion Attack Speed, +20% Minion Dmg vs Marked', effects: { minionSpdPct: 14, minionMarkedDmgPct: 20 } },
      major: { name: 'Apex Commander', desc: '+40% Minion Dmg vs Marked, +26% Minion Crit, +18% Minion Speed', effects: { minionMarkedDmgPct: 40, minionCrit: 26, minionSpdPct: 18 } }
    },
    {
      id: 'cl_apex_tempo',
      anchor: 'sp_dex_5',
      deg: 44,
      rBase: 1120,
      spreadDeg: 3.8,
      attr: 'dex',
      lesserA: { name: 'Clean Dodge', desc: '+18% Dodge Recovery, +120 Evasion', effects: { dodgeCd: 18, evasion: 120 } },
      lesserB: { name: 'Deadly Cadence', desc: '+12% Skill CDR, +16% Skill Damage', effects: { cdr: 12, skillDmgPct: 16 } },
      lesserC: { name: 'Razor Reflex', desc: '+0.35% Base Crit, +16% Evasion', effects: { flatBaseCrit: 0.35, evasionPct: 16 } },
      major: { name: 'Flow State', desc: '+24% Dodge Recovery, +18% Skill CDR, +24% Skill Damage, +165 Evasion', effects: { dodgeCd: 24, cdr: 18, skillDmgPct: 24, evasion: 165 } }
    }
  ];
  expansionClusters.forEach(addCluster);

  // 8 Specialized Keystones (Summoner, ES, ES Recharge Expression, Evasion/Ghost Dance, Sceptre Mark, Soul)
  const extraKeystones: {
    id: string;
    name: string;
    deg: number;
    r: number;
    attr: AttrKind;
    anchors: string[];
    desc: string;
    effects: Record<string, number>;
  }[] = [
    {
      id: 'ks_hollow_shepherd',
      name: 'KEYSTONE: Hollow Legionnaire',
      deg: 270,
      r: 1790,
      attr: 'int',
      anchors: ['cl_zen_summon_m'],
      desc: '+2 Max Minions, +65% Minion Damage & +50 Max Essence, but your direct attacks deal -35% Damage.',
      effects: { maxMinions: 2, minionDmgPct: 65, essenceFlat: 50, dmgPct: -35 }
    },
    {
      id: 'ks_aether_aegis',
      name: 'KEYSTONE: Chaos Inoculation Veil',
      deg: 210,
      r: 1790,
      attr: 'hybrid',
      anchors: ['cl_zen_es_m'],
      desc: '+140 Flat Energy Shield, +38% Max Energy Shield & +30% Chaos Resistance, but -25% Max Life.',
      effects: { maxES: 140, esPct: 38, resChaos: 30, maxLifePct: -25 }
    },
    {
      id: 'ks_gale_evasion',
      name: 'KEYSTONE: Windborne Acrobat',
      deg: 30,
      r: 1790,
      attr: 'dex',
      anchors: ['cl_zen_evasion_m'],
      desc: '+420 Evasion Rating, +40% Increased Evasion & +20% Move Speed, but -45% Armor.',
      effects: { evasion: 420, evasionPct: 40, move: 20, armorPct: -45 }
    },
    {
      id: 'ks_spirit_sovereign',
      name: 'KEYSTONE: Sovereign Medium',
      deg: 330,
      r: 1790,
      attr: 'hybrid',
      anchors: ['cl_zen_soul_m'],
      desc: '+65% Spectral Form Duration, +45% Aura Effect & +30% Skill CDR, but -18% Armor.',
      effects: { soulDurPct: 65, auraEffPct: 45, cdr: 30, armorPct: -18 }
    },
    {
      id: 'ks_wicked_ward',
      name: 'KEYSTONE: Wicked Ward',
      deg: 226,
      r: 1310,
      attr: 'hybrid',
      anchors: ['cl_es_surge_outer_m'],
      desc: 'Once ES Recharge starts, hits do not interrupt ES Recharge for 1.5s & -18% ES Recharge Delay, but -25% ES Recharge Rate.',
      effects: { wickedWard: 1, esRechargeDelayPct: 18, esRechargePct: -25 }
    },
    {
      id: 'ks_phase_conduit',
      name: 'KEYSTONE: Phase Conduit',
      deg: 254,
      r: 830,
      attr: 'int',
      anchors: ['cl_es_cadence_m'],
      desc: '-35% ES Recharge Delay & +25% ES Recharge Rate for nimble skirmishing, but -20% Max Energy Shield.',
      effects: { esRechargeDelayPct: 35, esRechargePct: 25, esPct: -20 }
    },
    {
      id: 'ks_ghost_dance',
      name: 'KEYSTONE: Phantom Shroud',
      deg: 316,
      r: 850,
      attr: 'hybrid',
      anchors: ['cl_ghost_shroud_m'],
      desc: 'Evading a hit restores 4% of your Evasion Rating as Energy Shield, +16% Evasion & +16% Max ES, but -30% Armor.',
      effects: { ghostDance: 1, evasionPct: 16, esPct: 16, armorPct: -30 }
    },
    {
      id: 'ks_sovereign_brand',
      name: "KEYSTONE: Sovereign's Brand",
      deg: 284,
      r: 1540,
      attr: 'int',
      anchors: ['cl_mark_execution_m'],
      desc: 'Sceptre Command Bolts deal -50% personal damage, but Marked foes take +35% more Minion Damage, +20% Minion Crit & +1 Bolt Pierce.',
      effects: { sovereignBrand: 1, minionMarkedDmgPct: 35, minionCrit: 20, sceptreMarkChain: 1 }
    }
  ];

  // === EXPANSION WAVE: CAST-ON TRIGGER MASTERY, ESSENCE EFFICIENCY & ARMOR ARCHETYPE CLUSTERS (+24 NODES, +4 KEYSTONES) ===
  const metaAndArmorClusters: {
    id: string;
    deg: number;
    r: number;
    attr: AttrKind;
    anchor: string;
    small: { name: string; desc: string; effects: Record<string, number> }[];
    major: { name: string; desc: string; effects: Record<string, number> };
  }[] = [
    {
      id: 'cl_trigger_engine',
      deg: 312,
      r: 1120,
      attr: 'hybrid',
      anchor: 'sp_dexint_5',
      small: [
        { name: 'Kinetic Spark', desc: '+14% Cast-On Trigger Energy Gain & +8% Skill Damage', effects: { triggerEnergyPct: 14, skillDmgPct: 8 } },
        { name: 'Reflex Conduit', desc: '+14% Cast-On Trigger Energy Gain & +10% Crit Chance', effects: { triggerEnergyPct: 14, crit: 10 } },
        { name: 'Meta Resonance', desc: '+16% Cast-On Trigger Damage & +6% Skill CDR', effects: { triggerDmgPct: 16, cdr: 6 } }
      ],
      major: {
        name: 'Perpetual Catalyst',
        desc: '+28% Cast-On Trigger Energy Gain, +24% Cast-On Trigger Damage & +10% Skill CDR',
        effects: { triggerEnergyPct: 28, triggerDmgPct: 24, cdr: 10 }
      }
    },
    {
      id: 'cl_essence_efficiency',
      deg: 256,
      r: 1120,
      attr: 'int',
      anchor: 'sp_int_5',
      small: [
        { name: 'Cistern Discipline', desc: '-6% Essence Reservation Cost & +8 Max Essence', effects: { essenceResEffPct: 6, essenceFlat: 8 } },
        { name: 'Aetheric Reservoir', desc: '+12 Max Essence & +8% Aura Effect', effects: { essenceFlat: 12, auraEffPct: 8 } },
        { name: 'Bound Siphon', desc: '-6% Essence Reservation Cost & +10% Minion Damage', effects: { essenceResEffPct: 6, minionDmgPct: 10 } }
      ],
      major: {
        name: 'Cistern Sovereignty',
        desc: '-14% Essence Reservation Cost, +20 Max Essence & +14% Aura Effect',
        effects: { essenceResEffPct: 14, essenceFlat: 20, auraEffPct: 14 }
      }
    },
    {
      id: 'cl_robe_scholar',
      deg: 228,
      r: 1090,
      attr: 'int',
      anchor: 'sp_strint_5',
      small: [
        { name: 'Starweave Hem', desc: '+14% Max Energy Shield & -6% ES Recharge Delay', effects: { esPct: 14, esRechargeDelayPct: 6 } },
        { name: 'Velvet Binding', desc: '+14% Elemental Damage & +18 Flat Energy Shield', effects: { elem: 14, maxES: 18 } },
        { name: 'Silk Alacrity', desc: '+12% Skill Damage & +15% ES Recharge Rate', effects: { skillDmgPct: 12, esRechargePct: 15 } }
      ],
      major: {
        name: 'Archivist Robe Mastery',
        desc: '+28% Max Energy Shield, -14% ES Recharge Delay & +20% Active Skill Damage',
        effects: { esPct: 28, esRechargeDelayPct: 14, skillDmgPct: 20 }
      }
    },
    {
      id: 'cl_cloak_runner',
      deg: 46,
      r: 1110,
      attr: 'dex',
      anchor: 'sp_dex_5',
      small: [
        { name: 'Shadowcloak Weave', desc: '+18% Evasion Rating & +5% Move Speed', effects: { evasionPct: 18, move: 5 } },
        { name: 'Buckled Reflex', desc: '+12% Cast-On Trigger Energy Gain & +14% Evasion Rating', effects: { triggerEnergyPct: 12, evasionPct: 14 } },
        { name: 'Windstep Leather', desc: '+6% Flat Evade Chance & +10% Dodge Recovery', effects: { evadeChance: 6, dodgeCd: 10 } }
      ],
      major: {
        name: 'Cloak & Jerkin Mastery',
        desc: '+34% Evasion Rating, +12% Move Speed & +22% Cast-On Trigger Energy Gain',
        effects: { evasionPct: 34, move: 12, triggerEnergyPct: 22 }
      }
    },
    {
      id: 'cl_plate_bastion',
      deg: 162,
      r: 1110,
      attr: 'str',
      anchor: 'sp_str_5',
      small: [
        { name: 'Riveted Plate', desc: '+20% Armor & +6% Max Life', effects: { armorPct: 20, maxLifePct: 6 } },
        { name: 'Greathelm Resolve', desc: '+35 Flat Armor & +8% All Elemental Resistances', effects: { armor: 35, resAll: 8 } },
        { name: 'Citadel Stance', desc: '+4% Damage Reduction & +12% Melee Damage', effects: { dmgReduce: 4, meleeDmgPct: 12 } }
      ],
      major: {
        name: 'Heavy Plate Mastery',
        desc: '+42% Armor, +12% Max Life & +8% Damage Reduction',
        effects: { armorPct: 42, maxLifePct: 12, dmgReduce: 8 }
      }
    },
    {
      id: 'cl_ailment_catalyst',
      deg: 344,
      r: 1130,
      attr: 'hybrid',
      anchor: 'sp_dexint_5',
      small: [
        { name: 'Lingering Blight', desc: '+18% Poison & Burn Damage & +10% Cast-On Energy Gain', effects: { poisonPct: 18, burnPct: 18, triggerEnergyPct: 10 } },
        { name: 'Toxic Feedback', desc: '+14% Poison Chance & +14% Cast-On Trigger Damage', effects: { poisonChance: 14, triggerDmgPct: 14 } },
        { name: 'Seeping Wither', desc: '+16% Elemental Damage & +12% Cast-On Energy Gain', effects: { elem: 16, triggerEnergyPct: 12 } }
      ],
      major: {
        name: 'Plague Catalyst',
        desc: '+32% Burn & Poison Damage, +24% Cast-On Trigger Energy Gain & +18% Trigger Damage',
        effects: { burnPct: 32, poisonPct: 32, triggerEnergyPct: 24, triggerDmgPct: 18 }
      }
    }
  ];

  metaAndArmorClusters.forEach((cl) => {
    const offsets = [
      { da: -6, dr: -40 },
      { da: 0, dr: -15 },
      { da: 6, dr: -40 }
    ];
    const sIds: string[] = [];
    cl.small.forEach((sm, idx) => {
      const sid = `${cl.id}_s${idx + 1}`;
      sIds.push(sid);
      const pt = polar(cl.deg + offsets[idx].da, cl.r + offsets[idx].dr);
      add({
        id: sid,
        name: sm.name,
        kind: 'lesser',
        attr: cl.attr,
        x: pt.x,
        y: pt.y,
        desc: sm.desc,
        effects: sm.effects
      });
    });
    const mId = `${cl.id}_m`;
    const mPt = polar(cl.deg, cl.r + 36);
    add({
      id: mId,
      name: cl.major.name,
      kind: 'major',
      attr: cl.attr,
      x: mPt.x,
      y: mPt.y,
      desc: cl.major.desc,
      effects: cl.major.effects
    });
    link(cl.anchor, sIds[1]);
    link(sIds[1], sIds[0]);
    link(sIds[1], sIds[2]);
    link(sIds[0], mId);
    link(sIds[2], mId);
  });

  extraKeystones.push(
    {
      id: 'ks_meta_engine',
      name: 'KEYSTONE: Kinetic Catalyst',
      deg: 314,
      r: 1275,
      attr: 'hybrid',
      anchors: ['cl_trigger_engine_m'],
      desc: '+45% Cast-On Trigger Energy Gain & +30% Cast-On Trigger Damage, but -15% Basic Attack Damage.',
      effects: { triggerEnergyPct: 45, triggerDmgPct: 30, dmgPct: -15 }
    },
    {
      id: 'ks_sovereign_cistern',
      name: 'KEYSTONE: Sovereign Cistern',
      deg: 256,
      r: 1275,
      attr: 'int',
      anchors: ['cl_essence_efficiency_m'],
      desc: '-22% Essence Reservation Cost & +28 Max Essence (easily run multiple Cast-On Gems or Auras!), but -12% Max Life.',
      effects: { essenceResEffPct: 22, essenceFlat: 28, maxLifePct: -12 }
    },
    {
      id: 'ks_silk_ascetic',
      name: 'KEYSTONE: Silk Ascetic',
      deg: 226,
      r: 1245,
      attr: 'int',
      anchors: ['cl_robe_scholar_m'],
      desc: '+38% Max Energy Shield, -20% ES Recharge Delay & +22% Spell/Skill Damage, but -40% Armor.',
      effects: { esPct: 38, esRechargeDelayPct: 20, skillDmgPct: 22, armorPct: -40 }
    },
    {
      id: 'ks_iron_colossus',
      name: 'KEYSTONE: Iron Colossus',
      deg: 164,
      r: 1270,
      attr: 'str',
      anchors: ['cl_plate_bastion_m'],
      desc: '+55% Armor, +16% Max Life & +10% Damage Reduction, but -10% Move Speed & -35% Evasion.',
      effects: { armorPct: 55, maxLifePct: 16, dmgReduce: 10, move: -10, evasionPct: -35 }
    }
  );

  extraKeystones.forEach((ks) => {
    const pt = polar(ks.deg, ks.r);
    add({
      id: ks.id,
      name: ks.name,
      kind: 'keystone',
      attr: ks.attr,
      x: pt.x,
      y: pt.y,
      desc: ks.desc,
      effects: ks.effects
    });
    ks.anchors.forEach((a) => link(a, ks.id));
  });

  // ================= 25 SKILL TREE JEWEL SOCKETS =================
  // Evenly placed across Inner (6), Mid (6), Outer (6), Sovereign (6), and Apex Center-North (1) = 25 sockets!
  const jewelSpecs: { id: string; name: string; deg: number; r: number; anchors: string[] }[] = [
    // Inner Ring (6 sockets)
    { id: 'jewel_1', name: 'Jewel Socket · West Inner', deg: 180, r: 345, anchors: ['sp_str_2', 'sp_strint_2'] },
    { id: 'jewel_2', name: 'Jewel Socket · NW Inner', deg: 240, r: 345, anchors: ['sp_strint_2', 'sp_int_2'] },
    { id: 'jewel_3', name: 'Jewel Socket · NE Inner', deg: 300, r: 345, anchors: ['sp_int_2', 'sp_dexint_2'] },
    { id: 'jewel_4', name: 'Jewel Socket · East Inner', deg: 0, r: 345, anchors: ['sp_dexint_2', 'sp_dex_2'] },
    { id: 'jewel_5', name: 'Jewel Socket · SE Inner', deg: 60, r: 345, anchors: ['sp_dex_2', 'sp_strdex_2'] },
    { id: 'jewel_6', name: 'Jewel Socket · SW Inner', deg: 120, r: 345, anchors: ['sp_strdex_2', 'sp_str_2'] },
    // Mid Ring (6 sockets)
    { id: 'jewel_7', name: 'Jewel Socket · Titan Mid', deg: 150, r: 660, anchors: ['sp_str_3'] },
    { id: 'jewel_8', name: 'Jewel Socket · Templar Mid', deg: 210, r: 660, anchors: ['sp_strint_3'] },
    { id: 'jewel_9', name: 'Jewel Socket · Arcanist Mid', deg: 270, r: 660, anchors: ['sp_int_3'] },
    { id: 'jewel_10', name: 'Jewel Socket · Shadow Mid', deg: 330, r: 660, anchors: ['sp_dexint_3'] },
    { id: 'jewel_11', name: 'Jewel Socket · Deadeye Mid', deg: 30, r: 660, anchors: ['sp_dex_3'] },
    { id: 'jewel_12', name: 'Jewel Socket · Duelist Mid', deg: 90, r: 660, anchors: ['sp_strdex_3'] },
    // Outer Ring (6 sockets)
    { id: 'jewel_13', name: 'Jewel Socket · West Outer', deg: 180, r: 1030, anchors: ['sp_str_5', 'sp_strint_5'] },
    { id: 'jewel_14', name: 'Jewel Socket · NW Outer', deg: 240, r: 1030, anchors: ['sp_strint_5', 'sp_int_5'] },
    { id: 'jewel_15', name: 'Jewel Socket · NE Outer', deg: 300, r: 1030, anchors: ['sp_int_5', 'sp_dexint_5'] },
    { id: 'jewel_16', name: 'Jewel Socket · East Outer', deg: 0, r: 1030, anchors: ['sp_dexint_5', 'sp_dex_5'] },
    { id: 'jewel_17', name: 'Jewel Socket · SE Outer', deg: 60, r: 1030, anchors: ['sp_dex_5', 'sp_strdex_5'] },
    { id: 'jewel_18', name: 'Jewel Socket · SW Outer', deg: 120, r: 1030, anchors: ['sp_strdex_5', 'sp_str_5'] },
    // Sovereign Ring (6 sockets — right near Keystones for Astral Unbinding & Radius Jewels!)
    { id: 'jewel_19', name: 'Jewel Socket · Sovereign Might', deg: 150, r: 1410, anchors: ['sp_str_6', 'sp_str_7'] },
    { id: 'jewel_20', name: 'Jewel Socket · Sovereign Void', deg: 210, r: 1410, anchors: ['sp_strint_6', 'sp_strint_7'] },
    { id: 'jewel_21', name: 'Jewel Socket · Sovereign Arcana', deg: 270, r: 1410, anchors: ['sp_int_6', 'sp_int_7'] },
    { id: 'jewel_22', name: 'Jewel Socket · Sovereign Soul', deg: 330, r: 1410, anchors: ['sp_dexint_6', 'sp_dexint_7'] },
    { id: 'jewel_23', name: 'Jewel Socket · Sovereign Gale', deg: 30, r: 1410, anchors: ['sp_dex_6', 'sp_dex_7'] },
    { id: 'jewel_24', name: 'Jewel Socket · Sovereign Blade', deg: 90, r: 1410, anchors: ['sp_strdex_6', 'sp_strdex_7'] },
    // 25th Center-Sanctum Jewel Socket
    { id: 'jewel_25', name: 'Jewel Socket · Heart of the Web', deg: 270, r: 225, anchors: ['start_summoner', 'start_mage'] }
  ];

  jewelSpecs.forEach((js) => {
    const pt = polar(js.deg, js.r);
    add({
      id: js.id,
      name: js.name,
      kind: 'jewel',
      attr: 'hybrid',
      x: pt.x,
      y: pt.y,
      desc: 'Jewel Socket · Allocate to slot any Normal, Magic, Rare, or Unique Radius Jewel here!',
      effects: {}
    });
    js.anchors.forEach((a) => link(a, js.id));
  });

  keystones.forEach((ks) => {
    const pt = polar(ks.deg, ks.r);
    add({
      id: ks.id,
      name: ks.name,
      kind: 'keystone',
      attr: ks.attr,
      x: pt.x,
      y: pt.y,
      desc: ks.desc,
      effects: ks.effects
    });
    ks.anchors.forEach((a) => link(a, ks.id));
  });

  // Connect outer rim spokes around the web perimeter for cross-class travel
  for (let i = 0; i < spokes.length; i++) {
    const a = spokes[i];
    const b = spokes[(i + 1) % spokes.length];
    link(`sp_${a.key}_3`, `sp_${b.key}_3`);
    link(`sp_${a.key}_4`, `sp_${b.key}_4`);
    link(`sp_${a.key}_5`, `sp_${b.key}_5`);
    link(`sp_${a.key}_6`, `sp_${b.key}_6`);
    link(`sp_${a.key}_7`, `sp_${b.key}_7`);
  }

  // Link Thief Origin into the inner Shadow/Dex-Int & Ranger highways
  link('start_thief', 'hub_dex_int');
  link('start_thief', 'sp_dexint_0');
  link('start_thief', 'sp_dexint_1');
  link('start_thief', 'start_ranger');

  // ================= +216 NODE OUTER EXPANSION (30 CONSTELLATIONS + 6 JEWEL SOCKETS + 6 KEYSTONES) =================
  const expClusters: {
    id: string;
    name: string;
    deg: number;
    attr: AttrKind;
    anchor: string;
    lesserName: string;
    lesserDesc: string;
    lesserEff: Record<string, number>;
    majorName: string;
    majorDesc: string;
    majorEff: Record<string, number>;
    attrEff: Record<string, number>;
    attrDesc: string;
  }[] = [
    // 1-5: Thief / Ranger / Crossbow / Evasion (sorted cleanly into their true sectors!)
    {
      id: 'exp_dagger_1', name: 'Stiletto Finesse', deg: 332, attr: 'dex', anchor: 'sp_dexint_6',
      attrEff: { dex: 10, evasion: 30 }, attrDesc: '+10 Dexterity, +30 Flat Evasion',
      lesserName: 'Needle Edge', lesserDesc: '+10% Crit Chance, +8% Attack Speed', lesserEff: { crit: 10, haste: 8 },
      majorName: 'Heartseeker Stiletto', majorDesc: '+0.4% Base Crit, +28% Crit Damage, +12% Melee Damage', majorEff: { flatBaseCrit: 0.4, critDmg: 28, meleeDmgPct: 12 }
    },
    {
      id: 'exp_scimitar_1', name: 'Crescent Blade', deg: 78, attr: 'hybrid', anchor: 'sp_strdex_7',
      attrEff: { dex: 10, str: 4 }, attrDesc: '+10 Dexterity, +4 Strength',
      lesserName: 'Curved Sweep', lesserDesc: '+10% Melee Damage, +8% Increased Evasion', lesserEff: { meleeDmgPct: 10, evasionPct: 8 },
      majorName: 'Corsair Gale-Edge', majorDesc: '+20% Melee & Blade Damage, +12% Attack Speed, +20% Increased Evasion', majorEff: { meleeDmgPct: 20, haste: 12, evasionPct: 20 }
    },
    {
      id: 'exp_xbow_1', name: 'Arbalest Tension', deg: 22, attr: 'dex', anchor: 'sp_dex_6',
      attrEff: { dex: 10, reloadSpeed: 10 }, attrDesc: '+10 Dexterity, +10% Reload Speed',
      lesserName: 'Heavy Quarrel', lesserDesc: '+10% Projectile Damage, +14% Reload Speed, +10% Crit Damage', lesserEff: { projPct: 10, reloadSpeed: 14, critDmg: 10 },
      majorName: 'Siege Boltworks', majorDesc: '+24% Projectile Damage, +30% Reload Speed, +1 Pierce, +25% Crit Damage', majorEff: { projPct: 24, reloadSpeed: 30, bonusPierce: 1, critDmg: 25 }
    },
    {
      id: 'exp_evasion_1', name: 'Phantom Reflex', deg: 48, attr: 'dex', anchor: 'sp_dex_7',
      attrEff: { dex: 8, evasion: 45 }, attrDesc: '+8 Dexterity, +45 Flat Evasion',
      lesserName: 'Mist Stride', lesserDesc: '+12% Increased Evasion, +4% Move Speed', lesserEff: { evasionPct: 12, move: 4 },
      majorName: 'Untouchable Silhouette', majorDesc: '+160 Flat Evasion, +26% Increased Evasion, +15% Dodge Recovery', majorEff: { evasion: 160, evasionPct: 26, dodgeCd: 15 }
    },
    {
      id: 'exp_poison_1', name: 'Nightshade Guild', deg: 60, attr: 'dex', anchor: 'sp_strdex_6',
      attrEff: { dex: 10, poisonPct: 8 }, attrDesc: '+10 Dexterity, +8% Poison Damage',
      lesserName: 'Viper Coat', lesserDesc: '+12% Poison Chance, +14% Poison Damage', lesserEff: { poisonChance: 12, poisonPct: 14 },
      majorName: 'Assassin’s Blight', majorDesc: '+24% Poison Chance, +32% Poison Damage, +16% Damage vs Poisoned', majorEff: { poisonChance: 24, poisonPct: 32, dmgVsPoisoned: 16 }
    },
    // 6-10: Duelist / Hybrid Str-Dex / Crit / Speed / Leech (72..132 deg)
    {
      id: 'exp_duel_1', name: 'Swashbuckler Grit', deg: 72, attr: 'hybrid', anchor: 'sp_strdex_7',
      attrEff: { str: 6, dex: 6 }, attrDesc: '+6 Strength, +6 Dexterity',
      lesserName: 'Parry Footwork', lesserDesc: '+10% Armor, +10% Increased Evasion', lesserEff: { armorPct: 10, evasionPct: 10 },
      majorName: 'Iron-Wind Stance', majorDesc: '+22% Armor, +22% Increased Evasion, +12% Attack Speed', majorEff: { armorPct: 22, evasionPct: 22, haste: 12 }
    },
    {
      id: 'exp_double_1', name: 'Twin Strikes', deg: 84, attr: 'hybrid', anchor: 'sp_strdex_6',
      attrEff: { dex: 8, str: 4 }, attrDesc: '+8 Dexterity, +4 Strength',
      lesserName: 'Follow-Through', lesserDesc: '+6% Attack Speed, +8% Physical Damage', lesserEff: { haste: 6, physDmgPct: 8 },
      majorName: 'Flurry Tempo', majorDesc: '+10% Double-Hit Chance, +12% Attack Speed, +16% Melee Damage', majorEff: { doubleHitChance: 10, haste: 12, meleeDmgPct: 16 }
    },
    {
      id: 'exp_leech_1', name: 'Crimson Cut', deg: 96, attr: 'hybrid', anchor: 'sp_strdex_7',
      attrEff: { str: 8, maxLife: 18 }, attrDesc: '+8 Strength, +18 Max Life',
      lesserName: 'Blood Draw', lesserDesc: '+0.8% Life Leech, +5% Max Life', lesserEff: { leech: 0.8, maxLifePct: 5 },
      majorName: 'Sanguine Harvest', majorDesc: '+2.2% Life Leech, +14% Max Life, +12 Life on Kill', majorEff: { leech: 2.2, maxLifePct: 14, onKill: 12 }
    },
    {
      id: 'exp_plunder_1', name: 'Smuggler’s Cache', deg: 108, attr: 'hybrid', anchor: 'sp_strdex_6',
      attrEff: { dex: 8, goldPct: 10 }, attrDesc: '+8 Dexterity, +10% Gold Find',
      lesserName: 'Keen Eye', lesserDesc: '+12% Gold Find, +8% Magic Find', lesserEff: { goldPct: 12, rarityPct: 8 },
      majorName: 'Gilded Contraband', majorDesc: '+30% Gold Find, +18% Magic Find, +10% Move Speed', majorEff: { goldPct: 30, rarityPct: 18, move: 10 }
    },
    {
      id: 'exp_weapon_1', name: 'Steel Discipline', deg: 120, attr: 'str', anchor: 'sp_str_6',
      attrEff: { str: 10, armor: 12 }, attrDesc: '+10 Strength, +12 Armor',
      lesserName: 'Honed Edge', lesserDesc: '+10% Physical Damage, +10% Crit Damage', lesserEff: { physDmgPct: 10, critDmg: 10 },
      majorName: 'Grandmaster Edge', majorDesc: '+24% Physical Damage, +24% Crit Damage, +10% Attack Speed', majorEff: { physDmgPct: 24, critDmg: 24, haste: 10 }
    },
    // 11-15: Warrior / Armor / Life / 2H / Thorns (132..192 deg)
    {
      id: 'exp_fortress_1', name: 'Bastion Plate', deg: 132, attr: 'str', anchor: 'sp_str_7',
      attrEff: { str: 10, armor: 18 }, attrDesc: '+10 Strength, +18 Armor',
      lesserName: 'Riveted Guard', lesserDesc: '+14% Armor, +5% Max Life', lesserEff: { armorPct: 14, maxLifePct: 5 },
      majorName: 'Citadel Juggernaut', majorDesc: '+45 Armor, +28% Armor, +5% Damage Reduction', majorEff: { armor: 45, armorPct: 28, dmgReduce: 5 }
    },
    {
      id: 'exp_titan_1', name: 'Colossus Might', deg: 144, attr: 'str', anchor: 'sp_str_6',
      attrEff: { str: 12, maxLife: 20 }, attrDesc: '+12 Strength, +20 Max Life',
      lesserName: 'Crushing Heft', lesserDesc: '+12% 2H Weapon Damage, +6% AoE', lesserEff: { twoHandDmgPct: 12, aoePct: 6 },
      majorName: 'Earthbreaker Blow', majorDesc: '+28% 2H Weapon Damage, +18% AoE, +22% Crit Damage', majorEff: { twoHandDmgPct: 28, aoePct: 18, critDmg: 22 }
    },
    {
      id: 'exp_vitality_1', name: 'Undying Heart', deg: 156, attr: 'str', anchor: 'sp_str_7',
      attrEff: { str: 8, maxLife: 26 }, attrDesc: '+8 Strength, +26 Max Life',
      lesserName: 'Stout Blood', lesserDesc: '+6% Max Life, +0.6% Life Regen/s', lesserEff: { maxLifePct: 6, regenPct: 0.6 },
      majorName: 'Immortal Marrow', majorDesc: '+18% Max Life, +2.0% Life Regen/s, +15% Flask Healing', majorEff: { maxLifePct: 18, regenPct: 2.0, flaskPct: 15 }
    },
    {
      id: 'exp_thorns_1', name: 'Iron Brambles', deg: 168, attr: 'str', anchor: 'sp_str_6',
      attrEff: { str: 10, armor: 14 }, attrDesc: '+10 Strength, +14 Armor',
      lesserName: 'Barbed Shell', lesserDesc: '+35% Thorns Damage, +10% Armor', lesserEff: { thornsPct: 35, armorPct: 10 },
      majorName: 'Spire of Retaliation', majorDesc: '+90% Thorns Damage, +24% Armor, +8% All Elem Res', majorEff: { thornsPct: 90, armorPct: 24, resAll: 8 }
    },
    {
      id: 'exp_res_1', name: 'Tempered Resolve', deg: 180, attr: 'hybrid', anchor: 'sp_strint_6',
      attrEff: { str: 6, int: 6 }, attrDesc: '+6 Strength, +6 Intelligence',
      lesserName: 'Warded Steel', lesserDesc: '+6% All Elem Res, +4% Chaos Res', lesserEff: { resAll: 6, resChaos: 4 },
      majorName: 'Aegis of the Cistern', majorDesc: '+14% All Elem Res, +10% Chaos Res, +4% Damage Reduction', majorEff: { resAll: 14, resChaos: 10, dmgReduce: 4 }
    },
    // 16-20: Templar / Hybrid Str-Int / Armor+ES / Fire / Aura (192..252 deg)
    {
      id: 'exp_templar_1', name: 'Saintplate Faith', deg: 192, attr: 'hybrid', anchor: 'sp_strint_7',
      attrEff: { str: 6, int: 6, maxES: 14 }, attrDesc: '+6 Strength, +6 Intelligence, +14 Energy Shield',
      lesserName: 'Sanctified Ward', lesserDesc: '+12% Armor, +12% Max ES', lesserEff: { armorPct: 12, esPct: 12 },
      majorName: 'Radiant Bulwark', majorDesc: '+26% Armor, +26% Max ES, +18% ES Recharge Rate', majorEff: { armorPct: 26, esPct: 26, esRechargePct: 18 }
    },
    {
      id: 'exp_fire_1', name: 'Cinder Forge', deg: 204, attr: 'hybrid', anchor: 'sp_strint_6',
      attrEff: { int: 8, str: 4 }, attrDesc: '+8 Intelligence, +4 Strength',
      lesserName: 'Pyre Spark', lesserDesc: '+12% Elemental Damage, +16% Burn Damage', lesserEff: { elem: 12, burnPct: 16 },
      majorName: 'Volcanic Conduit', majorDesc: '+24% Elemental Damage, +36% Burn Damage, +14% Fire Res', majorEff: { elem: 24, burnPct: 36, resFire: 14 }
    },
    {
      id: 'exp_aura_1', name: 'Choir Banner', deg: 216, attr: 'hybrid', anchor: 'sp_strint_7',
      attrEff: { int: 8, essenceFlat: 8 }, attrDesc: '+8 Intelligence, +8 Max Essence',
      lesserName: 'Resonant Hymn', lesserDesc: '+10% Aura Effect, +8 Max Essence', lesserEff: { auraEffPct: 10, essenceFlat: 8 },
      majorName: 'Cathedral Choir', majorDesc: '+22% Aura Effect, +22 Max Essence, -10% Essence Reservation Cost', majorEff: { auraEffPct: 22, essenceFlat: 22, essenceResEffPct: 10 }
    },
    {
      id: 'exp_minion_1', name: 'Bone Shepherd', deg: 224, attr: 'int', anchor: 'sp_strint_6',
      attrEff: { int: 10, minionDmgPct: 8 }, attrDesc: '+10 Intelligence, +8% Minion Damage',
      lesserName: 'Risen March', lesserDesc: '+14% Minion Damage, +10% Minion Attack Speed', lesserEff: { minionDmgPct: 14, minionSpdPct: 10 },
      majorName: 'Ossuary Commander', majorDesc: '+32% Minion Damage, +18% Minion Speed, +15% Minion Crit', majorEff: { minionDmgPct: 32, minionSpdPct: 18, minionCrit: 15 }
    },
    {
      id: 'exp_es_1', name: 'Silk Veil', deg: 240, attr: 'int', anchor: 'sp_int_7',
      attrEff: { int: 10, maxES: 22 }, attrDesc: '+10 Intelligence, +22 Energy Shield',
      lesserName: 'Aether Weave', lesserDesc: '+12% Max ES, +12% ES Recharge Rate', lesserEff: { esPct: 12, esRechargePct: 12 },
      majorName: 'Seventh Sky Mantle', majorDesc: '+65 Flat ES, +28% Max ES, -12% ES Recharge Delay', majorEff: { maxES: 65, esPct: 28, esRechargeDelayPct: 12 }
    },
    // 21-25: Mage / Cold / Lightning / Cast-On / Skill Power (252..312 deg)
    {
      id: 'exp_cold_1', name: 'Glacier Prism', deg: 252, attr: 'int', anchor: 'sp_int_6',
      attrEff: { int: 10, elem: 6 }, attrDesc: '+10 Intelligence, +6% Elemental Damage',
      lesserName: 'Rime Edge', lesserDesc: '+12% Elemental Damage, +10% Chill Chance', lesserEff: { elem: 12, chillBonus: 10 },
      majorName: 'Winter Sovereign', majorDesc: '+24% Elemental Damage, +24% Dmg vs Chilled, +14% Cold Res', majorEff: { elem: 24, dmgVsChilled: 24, resCold: 14 }
    },
    {
      id: 'exp_light_1', name: 'Fulmination Arc', deg: 264, attr: 'int', anchor: 'sp_int_7',
      attrEff: { int: 10, crit: 6 }, attrDesc: '+10 Intelligence, +6% Crit Chance',
      lesserName: 'Static Pulse', lesserDesc: '+14% Chain Damage, +8% Skill CDR', lesserEff: { chainPct: 14, cdr: 8 },
      majorName: 'Tempest Archon', majorDesc: '+34% Chain Damage, +16% Overload Proc, +14% Light Res', majorEff: { chainPct: 34, overloadProc: 16, resLight: 14 }
    },
    {
      id: 'exp_trigger_1', name: 'Dynamo Circuit', deg: 276, attr: 'int', anchor: 'sp_int_6',
      attrEff: { int: 10, essenceFlat: 10 }, attrDesc: '+10 Intelligence, +10 Max Essence',
      lesserName: 'Arc Capacitor', lesserDesc: '+12% Trigger Energy Gain, +10% Trigger Damage', lesserEff: { triggerEnergyPct: 12, triggerDmgPct: 10 },
      majorName: 'Perpetual Engine', majorDesc: '+26% Trigger Energy Gain, +24% Trigger Damage, +14% Skill CDR', majorEff: { triggerEnergyPct: 26, triggerDmgPct: 24, cdr: 14 }
    },
    {
      id: 'exp_arcane_1', name: 'Archivist Mastery', deg: 288, attr: 'int', anchor: 'sp_dexint_6',
      attrEff: { int: 10, skillDmgPct: 6 }, attrDesc: '+10 Intelligence, +6% Skill Damage',
      lesserName: 'Quickened Casting', lesserDesc: '+12% Active Skill Damage, +8% AoE Radius', lesserEff: { skillDmgPct: 12, aoePct: 8 },
      majorName: 'Grand Grimoire', majorDesc: '+26% Active Skill Damage, +18% AoE Radius, +12% Skill CDR', majorEff: { skillDmgPct: 26, aoePct: 18, cdr: 12 }
    },
    {
      id: 'exp_soul_1', name: 'Spectral Tether', deg: 300, attr: 'hybrid', anchor: 'sp_dexint_7',
      attrEff: { int: 6, dex: 6 }, attrDesc: '+6 Intelligence, +6 Dexterity',
      lesserName: 'Ghost Channel', lesserDesc: '+12% Spectral Duration, +8% Chaos Res', lesserEff: { soulDurPct: 12, resChaos: 8 },
      majorName: 'Wraith Sovereign', majorDesc: '+26% Spectral Duration, -20% Spectral Lockout, +20% Skill Damage', majorEff: { soulDurPct: 26, soulLockoutRed: 20, skillDmgPct: 20 }
    },
    // 26-30: Shadow / Hybrid Dex-Int / Ev+ES / Chaos / Crit / Flasks (312..360 deg)
    {
      id: 'exp_shadow_1', name: 'Mirage Cloak', deg: 312, attr: 'hybrid', anchor: 'sp_dexint_6',
      attrEff: { dex: 6, int: 6, evasion: 30 }, attrDesc: '+6 Dexterity, +6 Intelligence, +30 Flat Evasion',
      lesserName: 'Veilstep', lesserDesc: '+12% Increased Evasion, +12% Max ES', lesserEff: { evasionPct: 12, esPct: 12 },
      majorName: 'Umbral Trickster', majorDesc: '+24% Increased Evasion, +24% Max ES, +14% Dodge Recovery', majorEff: { evasionPct: 24, esPct: 24, dodgeCd: 14 }
    },
    {
      id: 'exp_chaos_1', name: 'Hush Alchemy', deg: 324, attr: 'hybrid', anchor: 'sp_dexint_7',
      attrEff: { int: 8, dex: 4 }, attrDesc: '+8 Intelligence, +4 Dexterity',
      lesserName: 'Void Tincture', lesserDesc: '+10% Rune Proc Chance, +14% Poison Damage', lesserEff: { proc: 10, poisonPct: 14 },
      majorName: 'Entropic Catalyst', majorDesc: '+22% Rune Proc Chance, +28% Poison & Burn Dmg, +10% Chaos Res', majorEff: { proc: 22, poisonPct: 28, burnPct: 28, resChaos: 10 }
    },
    {
      id: 'exp_crit_1', name: 'Prism Assassin', deg: 336, attr: 'hybrid', anchor: 'sp_dexint_6',
      attrEff: { dex: 8, int: 4 }, attrDesc: '+8 Dexterity, +4 Intelligence',
      lesserName: 'Keen Focus', lesserDesc: '+18% Crit Chance, +14% Crit Damage', lesserEff: { crit: 18, critDmg: 14 },
      majorName: 'Shatterpoint Execution', majorDesc: '+0.45% Base Weapon Crit, +34% Crit Damage, +22% Crit Chance', majorEff: { flatBaseCrit: 0.45, critDmg: 34, crit: 22 }
    },
    {
      id: 'exp_flask_1', name: 'Cistern Distiller', deg: 348, attr: 'dex', anchor: 'sp_dex_6',
      attrEff: { dex: 8, maxLife: 16 }, attrDesc: '+8 Dexterity, +16 Max Life',
      lesserName: 'Quick Sip', lesserDesc: '+14% Flask Healing, +16% Flask Charge Gain', lesserEff: { flaskPct: 14, flaskFillPct: 16 },
      majorName: 'Master Apothecary', majorDesc: '+28% Flask Healing, +32% Flask Charge Gain, -12% Flask Charge Cost', majorEff: { flaskPct: 28, flaskFillPct: 32, flaskCostPct: 12 }
    },
    {
      id: 'exp_wind_1', name: 'Skyrunner Gale', deg: 360, attr: 'dex', anchor: 'sp_dex_7',
      attrEff: { dex: 10, move: 4 }, attrDesc: '+10 Dexterity, +4% Move Speed',
      lesserName: 'Tailwind', lesserDesc: '+6% Move Speed, +12% Airborne Damage', lesserEff: { move: 6, airPct: 12 },
      majorName: 'Zephyr Sovereign', majorDesc: '+12% Move Speed, +26% Airborne Damage, +14% Attack Speed', majorEff: { move: 12, airPct: 26, haste: 14 }
    }
  ];

  // Build 30 7-node constellations = 210 nodes, interconnected both to inner spokes AND around the outer rim!
  const expRingIds: string[] = [];
  expClusters.forEach((c) => {
    const pGate = polar(c.deg, 1545);
    const pL1 = polar(c.deg - 3.6, 1660);
    const pL2 = polar(c.deg + 3.6, 1660);
    const pMid = polar(c.deg, 1730);
    const pL3 = polar(c.deg - 3.2, 1805);
    const pL4 = polar(c.deg + 3.2, 1805);
    const pMaj = polar(c.deg, 1895);

    const idGate = `${c.id}_g`;
    const idL1 = `${c.id}_l1`;
    const idL2 = `${c.id}_l2`;
    const idMid = `${c.id}_a`;
    const idL3 = `${c.id}_l3`;
    const idL4 = `${c.id}_l4`;
    const idMaj = `${c.id}_m`;

    add({ id: idGate, name: `${c.name} Approach`, kind: 'attr', attr: c.attr, x: pGate.x, y: pGate.y, desc: c.attrDesc, effects: c.attrEff });
    add({ id: idL1, name: `${c.lesserName} I`, kind: 'lesser', attr: c.attr, x: pL1.x, y: pL1.y, desc: c.lesserDesc, effects: c.lesserEff });
    add({ id: idL2, name: `${c.lesserName} II`, kind: 'lesser', attr: c.attr, x: pL2.x, y: pL2.y, desc: c.lesserDesc, effects: c.lesserEff });
    add({ id: idMid, name: `${c.name} Focus`, kind: 'attr', attr: c.attr, x: pMid.x, y: pMid.y, desc: c.attrDesc, effects: c.attrEff });
    add({ id: idL3, name: `${c.lesserName} III`, kind: 'lesser', attr: c.attr, x: pL3.x, y: pL3.y, desc: c.lesserDesc, effects: c.lesserEff });
    add({ id: idL4, name: `${c.lesserName} IV`, kind: 'lesser', attr: c.attr, x: pL4.x, y: pL4.y, desc: c.lesserDesc, effects: c.lesserEff });
    add({ id: idMaj, name: c.majorName, kind: 'major', attr: c.attr, x: pMaj.x, y: pMaj.y, desc: c.majorDesc, effects: c.majorEff });

    link(c.anchor, idGate);
    link(idGate, idL1);
    link(idGate, idL2);
    link(idL1, idMid);
    link(idL2, idMid);
    link(idL1, idL3);
    link(idL2, idL4);
    link(idMid, idL3);
    link(idMid, idL4);
    link(idL3, idMaj);
    link(idL4, idMaj);
    expRingIds.push(idGate);
  });

  // Connect adjacent outer expansion gates in a full 360-degree Grand Outer Ring!
  for (let i = 0; i < expRingIds.length; i++) {
    link(expRingIds[i], expRingIds[(i + 1) % expRingIds.length]);
  }

  // +6 Outer Expansion Jewel Sockets (total 31 Jewel Sockets!)
  const expJewels = [
    { id: 'jewel_26', name: 'Jewel Socket · Outer Thief', deg: 30, r: 1995, anchors: ['exp_scimitar_1_m', 'exp_xbow_1_m'] },
    { id: 'jewel_27', name: 'Jewel Socket · Outer Corsair', deg: 90, r: 1995, anchors: ['exp_double_1_m', 'exp_leech_1_m'] },
    { id: 'jewel_28', name: 'Jewel Socket · Outer Colossus', deg: 150, r: 1995, anchors: ['exp_titan_1_m', 'exp_vitality_1_m'] },
    { id: 'jewel_29', name: 'Jewel Socket · Outer Cistern', deg: 210, r: 1995, anchors: ['exp_fire_1_m', 'exp_aura_1_m'] },
    { id: 'jewel_30', name: 'Jewel Socket · Outer Tempest', deg: 270, r: 1995, anchors: ['exp_light_1_m', 'exp_trigger_1_m'] },
    { id: 'jewel_31', name: 'Jewel Socket · Outer Shadow', deg: 330, r: 1995, anchors: ['exp_chaos_1_m', 'exp_crit_1_m'] }
  ];
  expJewels.forEach((js) => {
    const pt = polar(js.deg, js.r);
    add({
      id: js.id,
      name: js.name,
      kind: 'jewel',
      attr: 'hybrid',
      x: pt.x,
      y: pt.y,
      desc: 'Outer Rim Jewel Socket · Allocate to slot any Normal, Magic, Rare, or Unique Radius Jewel!',
      effects: {}
    });
    js.anchors.forEach((a) => link(a, js.id));
  });

  // +6 Outer Expansion Sovereign Keystones (210 + 6 + 6 = +222 new interconnected nodes!)
  const expKeystones: { id: string; name: string; deg: number; r: number; attr: AttrKind; anchors: string[]; desc: string; effects: Record<string, number> }[] = [
    {
      id: 'ks_phantom_cutthroat',
      name: 'KEYSTONE: Phantom Cutthroat',
      deg: 6,
      r: 2020,
      attr: 'dex',
      anchors: ['exp_dagger_1_m', 'exp_wind_1_m'],
      desc: '+1.0% Base Weapon Crit, +45% Increased Evasion & +22% Attack Speed, but -35% Armor.',
      effects: { flatBaseCrit: 1.0, evasionPct: 45, haste: 22, armorPct: -35 }
    },
    {
      id: 'ks_siege_arbalest',
      name: 'KEYSTONE: Siege Ballistics',
      deg: 54,
      r: 2020,
      attr: 'dex',
      anchors: ['exp_evasion_1_m', 'exp_poison_1_m'],
      desc: '+38% Projectile Damage, +3 Bolt/Arrow Pierce & +35% Crit Damage, but -12% Move Speed.',
      effects: { projPct: 38, bonusPierce: 3, critDmg: 35, move: -12 }
    },
    {
      id: 'ks_unyielding_tithe',
      name: 'KEYSTONE: Unyielding Bastion',
      deg: 126,
      r: 2020,
      attr: 'str',
      anchors: ['exp_weapon_1_m', 'exp_fortress_1_m'],
      desc: '+28% Max Life, +50% Armor & +8% Damage Reduction, but -25% Crit Damage.',
      effects: { maxLifePct: 28, armorPct: 50, dmgReduce: 8, critDmg: -25 }
    },
    {
      id: 'ks_covenant_of_ash',
      name: 'KEYSTONE: Covenant of Ash',
      deg: 186,
      r: 2020,
      attr: 'hybrid',
      anchors: ['exp_res_1_m', 'exp_templar_1_m'],
      desc: '+45% Burn & Elemental Damage & +15% All Elemental Res, but -25% Physical Damage.',
      effects: { burnPct: 45, elem: 45, resAll: 15, physDmgPct: -25 }
    },
    {
      id: 'ks_eternal_legion',
      name: 'KEYSTONE: Eternal Legion',
      deg: 246,
      r: 2020,
      attr: 'int',
      anchors: ['exp_es_1_m', 'exp_cold_1_m'],
      desc: '+2 Max Minions, +42% Minion Damage & +30 Max Essence, but -20% Direct Player Damage.',
      effects: { maxMinions: 2, minionDmgPct: 42, essenceFlat: 30, dmgPct: -20 }
    },
    {
      id: 'ks_void_harmonist',
      name: 'KEYSTONE: Void Harmonist',
      deg: 306,
      r: 2020,
      attr: 'hybrid',
      anchors: ['exp_soul_1_m', 'exp_shadow_1_m'],
      desc: '+32% Active Skill Damage, +24% Skill CDR & +30% Spectral Duration, but -18% Max Life.',
      effects: { skillDmgPct: 32, cdr: 24, soulDurPct: 30, maxLifePct: -18 }
    }
  ];
  expKeystones.forEach((ks) => {
    const pt = polar(ks.deg, ks.r);
    add({
      id: ks.id,
      name: ks.name,
      kind: 'keystone',
      attr: ks.attr,
      x: pt.x,
      y: pt.y,
      desc: ks.desc,
      effects: ks.effects
    });
    ks.anchors.forEach((a) => link(a, ks.id));
  });

  // =========================================================================
  // SUMMONER SKILL WEB EXPANSION: +100 DEDICATED SUMMONER NODES
  // 16 Inner Summoner Sanctum nodes directly off start_summoner (Lv.1 access)
  // + 72 Grand Necropolis Summoner Wheel nodes (12 x 6-node wheels, r=2140..2430)
  // + 6 Summoner Jewel Sockets (r=2500) + 6 Summoner Keystones (r=2540) = 100 nodes
  // =========================================================================

  // 1. Inner Summoner Sanctum (16 nodes fanning cleanly outward from start_summoner in the Summoner Sector 192°..236°!)
  const innerSumBranches: {
    id: string;
    deg: number;
    attr: AttrKind;
    outerLink: string;
    n1: { name: string; desc: string; effects: Record<string, number> };
    n2: { name: string; desc: string; effects: Record<string, number> };
    maj: { name: string; desc: string; effects: Record<string, number> };
    br: { name: string; desc: string; effects: Record<string, number> };
  }[] = [
    {
      id: 'sum_in_swarm',
      deg: 192,
      attr: 'int',
      outerLink: 'sp_strint_2',
      n1: { name: 'Risen Cadence', desc: '+10% Minion Damage & +5% Minion Attack/Move Speed.', effects: { minionDmgPct: 10, minionSpdPct: 5 } },
      n2: { name: 'Houndmaster Whip', desc: '+12% Minion Damage & +6% Minion Crit Chance.', effects: { minionDmgPct: 12, minionCrit: 6 } },
      maj: { name: 'MAJOR: Shepherd of the First Bell', desc: '+1 Max Minions, +20% Minion Damage & +10% Minion Speed.', effects: { maxMinions: 1, minionDmgPct: 20, minionSpdPct: 10 } },
      br: { name: 'Marked Quarry', desc: '+16% Minion Damage vs Marked Targets & +5% Minion Speed.', effects: { minionMarkedDmgPct: 16, minionSpdPct: 5 } }
    },
    {
      id: 'sum_in_bulwark',
      deg: 205,
      attr: 'hybrid',
      outerLink: 'sp_strint_2',
      n1: { name: 'Calcified Bones', desc: '+12% Minion Crit Chance & +10% Minion Damage.', effects: { minionCrit: 12, minionDmgPct: 10 } },
      n2: { name: 'Ossuary Plating', desc: '+10% Minion Attack Speed & +12% Armor.', effects: { minionSpdPct: 10, armorPct: 12 } },
      maj: { name: 'MAJOR: Grave-Warden Covenant', desc: '+18% Minion Attack Speed, +24% Minion Damage & +12% Max Life.', effects: { minionSpdPct: 18, minionDmgPct: 24, maxLifePct: 12 } },
      br: { name: 'Iron Tether', desc: '+10% Minion Crit Chance & +8% Aura Effect.', effects: { minionCrit: 10, auraEffPct: 8 } }
    },
    {
      id: 'sum_in_cistern',
      deg: 220,
      attr: 'hybrid',
      outerLink: 'sp_strint_3',
      n1: { name: 'Essence Tap', desc: '+6 Max Essence & +4% Essence Reservation Efficiency.', effects: { essenceFlat: 6, essenceResEffPct: 4 } },
      n2: { name: 'Choir Discipline', desc: '+7% Aura Effect & +5% Essence Reservation Efficiency.', effects: { auraEffPct: 7, essenceResEffPct: 5 } },
      maj: { name: 'MAJOR: Cistern Bell-Keeper', desc: '+14 Max Essence, +10% Reservation Efficiency & +12% Aura Effect.', effects: { essenceFlat: 14, essenceResEffPct: 10, auraEffPct: 12 } },
      br: { name: 'Resonant Vessel', desc: '+8% Max Essence & +12% Trigger Energy Gain.', effects: { essencePct: 8, triggerEnergyPct: 12 } }
    },
    {
      id: 'sum_in_veil',
      deg: 234,
      attr: 'int',
      outerLink: 'sp_strint_3',
      n1: { name: 'Spectral Loom', desc: '+10% Minion Damage & +12 Max Energy Shield.', effects: { minionDmgPct: 10, maxES: 12 } },
      n2: { name: 'Meta-Spark Channel', desc: '+12% Trigger Energy Gain & +10% Triggered Skill Damage.', effects: { triggerEnergyPct: 12, triggerDmgPct: 10 } },
      maj: { name: 'MAJOR: Soul-Censer Conduit', desc: '+22% Minion Damage, +18% Trigger Energy Gain & +15% Spectral Duration.', effects: { minionDmgPct: 22, triggerEnergyPct: 18, soulDurPct: 15 } },
      br: { name: 'Wraith Filament', desc: '+12% Energy Shield & +8% Minion Damage.', effects: { esPct: 12, minionDmgPct: 8 } }
    }
  ];

  innerSumBranches.forEach((b) => {
    const p1 = polar(b.deg, 245);
    const p2 = polar(b.deg, 340);
    const pM = polar(b.deg, 440);
    const pB = polar(b.deg, 540);
    const id1 = `${b.id}_1`;
    const id2 = `${b.id}_2`;
    const idM = `${b.id}_m`;
    const idB = `${b.id}_b`;
    add({ id: id1, name: b.n1.name, kind: 'attr', attr: b.attr, x: p1.x, y: p1.y, desc: b.n1.desc, effects: b.n1.effects });
    add({ id: id2, name: b.n2.name, kind: 'lesser', attr: b.attr, x: p2.x, y: p2.y, desc: b.n2.desc, effects: b.n2.effects });
    add({ id: idM, name: b.maj.name, kind: 'major', attr: b.attr, x: pM.x, y: pM.y, desc: b.maj.desc, effects: b.maj.effects });
    add({ id: idB, name: b.br.name, kind: 'attr', attr: b.attr, x: pB.x, y: pB.y, desc: b.br.desc, effects: b.br.effects });
    link('start_summoner', id1);
    link(id1, id2);
    link(id2, idM);
    link(idM, idB);
    link(idB, b.outerLink);
  });
  // Arc-connect the 4 Inner Summoner Sanctum initiation nodes cleanly
  link('sum_in_swarm_1', 'sum_in_bulwark_1');
  link('sum_in_bulwark_1', 'sum_in_cistern_1');
  link('sum_in_cistern_1', 'sum_in_veil_1');

  // 2. Dedicated Grand Necropolis Sanctuary (ALL 12 Summoner Wheels organized cleanly inside the Summoner/Sanctum Sector 182°..238° across 2 spacious arcs!)
  const necropolisWheels: {
    id: string;
    deg: number;
    tier: 0 | 1;
    attr: AttrKind;
    anchors: string[];
    gate: { name: string; desc: string; effects: Record<string, number> };
    wL: { name: string; desc: string; effects: Record<string, number> };
    wR: { name: string; desc: string; effects: Record<string, number> };
    lL: { name: string; desc: string; effects: Record<string, number> };
    lR: { name: string; desc: string; effects: Record<string, number> };
    maj: { name: string; desc: string; effects: Record<string, number> };
  }[] = [
    // Inner Necropolis Arc (6 wheels across 184°..236°, r=2160..2460)
    {
      id: 'sum_w_aegis',
      deg: 184,
      tier: 0,
      attr: 'hybrid',
      anchors: ['exp_res_1_m', 'exp_templar_1_m'],
      gate: { name: 'Phalanx Ward', desc: '+12% Aura Effect & +14% Armor.', effects: { auraEffPct: 12, armorPct: 14 } },
      wL: { name: 'Shared Bastion', desc: '+16% Armor & +10% Minion Attack Speed.', effects: { armorPct: 16, minionSpdPct: 10 } },
      wR: { name: 'Living Shieldwall', desc: '+10% Max Life & +12% Minion Damage.', effects: { maxLifePct: 10, minionDmgPct: 12 } },
      lL: { name: 'Oath of the Guard', desc: '+5% Damage Reduction & +14% Minion Crit Chance.', effects: { dmgReduce: 5, minionCrit: 14 } },
      lR: { name: 'Vanguard Discipline', desc: '+12% Aura Effect & +15% Armor.', effects: { auraEffPct: 12, armorPct: 15 } },
      maj: { name: 'MAJOR: Sovereign Vanguard', desc: '+24% Minion Damage, +20% Aura Effect & +6% Damage Reduction.', effects: { minionDmgPct: 24, auraEffPct: 20, dmgReduce: 6 } }
    },
    {
      id: 'sum_w_choir',
      deg: 194,
      tier: 0,
      attr: 'hybrid',
      anchors: ['exp_templar_1_m', 'exp_fire_1_m'],
      gate: { name: 'Choir Acolyte', desc: '+7% Aura Effect & +4% Reservation Efficiency.', effects: { auraEffPct: 7, essenceResEffPct: 4 } },
      wL: { name: 'Harmonic Chant', desc: '+9% Aura Effect & +6% All Elemental Resistances.', effects: { auraEffPct: 9, resAll: 6 } },
      wR: { name: 'Disciplined Hymn', desc: '+6% Essence Reservation Efficiency & +6 Max Essence.', effects: { essenceResEffPct: 6, essenceFlat: 6 } },
      lL: { name: 'Cathedral Resonance', desc: '+12% Aura Effect & +10% Minion Damage.', effects: { auraEffPct: 12, minionDmgPct: 10 } },
      lR: { name: 'Sovereign Tithe', desc: '+8% Essence Reservation Efficiency & +8% Aura Effect.', effects: { essenceResEffPct: 8, auraEffPct: 8 } },
      maj: { name: 'MAJOR: Arch-Cantor of the Choir', desc: '+20% Aura Effect, +12% Essence Reservation Efficiency & +10% All Res.', effects: { auraEffPct: 20, essenceResEffPct: 12, resAll: 10 } }
    },
    {
      id: 'sum_w_cistern',
      deg: 204,
      tier: 0,
      attr: 'hybrid',
      anchors: ['exp_fire_1_m', 'exp_aura_1_m'],
      gate: { name: 'Cistern Siphon', desc: '+8 Max Essence & +5% Max Essence.', effects: { essenceFlat: 8, essencePct: 5 } },
      wL: { name: 'Deep Reservoir', desc: '+10 Max Essence & +6% Max Essence.', effects: { essenceFlat: 10, essencePct: 6 } },
      wR: { name: 'Sealed Conduit', desc: '+6% Essence Reservation Efficiency & +6% Max Essence.', effects: { essenceResEffPct: 6, essencePct: 6 } },
      lL: { name: 'Flooded Reliquary', desc: '+14 Max Essence & +8% Aura Effect.', effects: { essenceFlat: 14, auraEffPct: 8 } },
      lR: { name: 'Pure Compression', desc: '+9% Essence Reservation Efficiency & +10% Max Essence.', effects: { essenceResEffPct: 9, essencePct: 10 } },
      maj: { name: 'MAJOR: Abyssal Wellspring', desc: '+28 Max Essence, +18% Max Essence & +10% Reservation Efficiency.', effects: { essenceFlat: 28, essencePct: 18, essenceResEffPct: 10 } }
    },
    {
      id: 'sum_w_horde',
      deg: 215,
      tier: 0,
      attr: 'int',
      anchors: ['exp_aura_1_m', 'exp_minion_1_m'],
      gate: { name: 'Ossuary Gate', desc: '+10% Minion Damage & +5% Minion Speed.', effects: { minionDmgPct: 10, minionSpdPct: 5 } },
      wL: { name: 'Risen Ranks', desc: '+14% Minion Damage & +8% Minion Crit Chance.', effects: { minionDmgPct: 14, minionCrit: 8 } },
      wR: { name: 'Clattering Rush', desc: '+8% Minion Attack/Move Speed & +6% Minion Damage.', effects: { minionSpdPct: 8, minionDmgPct: 6 } },
      lL: { name: 'Relentless Pack', desc: '+16% Minion Damage & +6% Minion Crit Chance.', effects: { minionDmgPct: 16, minionCrit: 6 } },
      lR: { name: 'Grave Momentum', desc: '+12% Minion Attack/Move Speed & +10% Minion Damage.', effects: { minionSpdPct: 12, minionDmgPct: 10 } },
      maj: { name: 'MAJOR: Lord of the Endless Host', desc: '+1 Max Minions, +26% Minion Damage & +12% Minion Speed.', effects: { maxMinions: 1, minionDmgPct: 26, minionSpdPct: 12 } }
    },
    {
      id: 'sum_w_caston',
      deg: 226,
      tier: 0,
      attr: 'int',
      anchors: ['exp_minion_1_m', 'exp_es_1_m'],
      gate: { name: 'Meta-Spark Coil', desc: '+14% Cast-On Trigger Energy Gain.', effects: { triggerEnergyPct: 14 } },
      wL: { name: 'Kinetic Dynamo', desc: '+16% Trigger Energy Gain & +8% Triggered Skill Damage.', effects: { triggerEnergyPct: 16, triggerDmgPct: 8 } },
      wR: { name: 'Arcane Relay', desc: '+14% Triggered Skill Damage & +6% Skill CDR.', effects: { triggerDmgPct: 14, cdr: 6 } },
      lL: { name: 'Minion Conduit', desc: '+18% Trigger Energy Gain & +14% Minion Damage.', effects: { triggerEnergyPct: 18, minionDmgPct: 14 } },
      lR: { name: 'Overcharged Loom', desc: '+20% Triggered Skill Damage & +8% Skill CDR.', effects: { triggerDmgPct: 20, cdr: 8 } },
      maj: { name: 'MAJOR: Sovereign Meta-Engine', desc: '+32% Cast-On Trigger Energy Gain, +30% Triggered Skill Damage & +10% CDR.', effects: { triggerEnergyPct: 32, triggerDmgPct: 30, cdr: 10 } }
    },
    {
      id: 'sum_w_veil',
      deg: 236,
      tier: 0,
      attr: 'int',
      anchors: ['exp_es_1_m'],
      gate: { name: 'Silk Ossuary', desc: '+18 Max Energy Shield & +8% Energy Shield.', effects: { maxES: 18, esPct: 8 } },
      wL: { name: 'Astral Weave', desc: '+14% Energy Shield & +10% Minion Damage.', effects: { esPct: 14, minionDmgPct: 10 } },
      wR: { name: 'Siphoned Ward', desc: '+14% ES Recharge Rate & +18 Max Energy Shield.', effects: { esRechargePct: 14, maxES: 18 } },
      lL: { name: 'Phantom Bulwark', desc: '+18% Energy Shield & +12% Minion Attack Speed.', effects: { esPct: 18, minionSpdPct: 12 } },
      lR: { name: 'Quickened Shroud', desc: '+16% Faster ES Recharge Start & +14% ES Recharge Rate.', effects: { esRechargeDelayPct: 16, esRechargePct: 14 } },
      maj: { name: 'MAJOR: Shroud of the Shepherd', desc: '+45 Max Energy Shield, +26% Energy Shield & +22% Minion Damage.', effects: { maxES: 45, esPct: 26, minionDmgPct: 22 } }
    },
    // Outer Necropolis Arc (6 elite summoner wheels across 184°..236°, r=2740..3040)
    {
      id: 'sum_w_titan',
      deg: 184,
      tier: 1,
      attr: 'hybrid',
      anchors: ['sum_w_aegis_m'],
      gate: { name: 'Marrow Fortification', desc: '+14% Minion Damage & +10% Minion Attack Speed.', effects: { minionDmgPct: 14, minionSpdPct: 10 } },
      wL: { name: 'Golem Foundry', desc: '+14% Minion Crit Chance & +14% Minion Damage.', effects: { minionCrit: 14, minionDmgPct: 14 } },
      wR: { name: 'Ironbound Servitors', desc: '+12% Minion Attack Speed & +14% Armor.', effects: { minionSpdPct: 12, armorPct: 14 } },
      lL: { name: 'Crushing Phalanx', desc: '+22% Minion Damage & +12% Minion Crit Chance.', effects: { minionDmgPct: 22, minionCrit: 12 } },
      lR: { name: 'Titan’s Marrow', desc: '+18% Minion Damage vs Marked & +10% Max Life.', effects: { minionMarkedDmgPct: 18, maxLifePct: 10 } },
      maj: { name: 'MAJOR: Colossus Architect', desc: '+22% Minion Attack Speed, +36% Minion Damage & +1 Max Minions.', effects: { minionSpdPct: 22, minionDmgPct: 36, maxMinions: 1 } }
    },
    {
      id: 'sum_w_mark',
      deg: 194,
      tier: 1,
      attr: 'hybrid',
      anchors: ['sum_w_choir_m'],
      gate: { name: 'Bell-Ringer Focus', desc: '+14% Minion Damage vs Marked Targets.', effects: { minionMarkedDmgPct: 14 } },
      wL: { name: 'Toll of Condemnation', desc: '+16% Minion Damage vs Marked & +5% Minion Crit.', effects: { minionMarkedDmgPct: 16, minionCrit: 5 } },
      wR: { name: 'Echoing Sceptre', desc: '+10% Minion Damage & +8% Attack Speed.', effects: { minionDmgPct: 10, haste: 8 } },
      lL: { name: 'Chained Quarry', desc: '+1 Sceptre Mark Chain & +12% Minion Damage vs Marked.', effects: { sceptreMarkChain: 1, minionMarkedDmgPct: 12 } },
      lR: { name: 'Hunted Prey', desc: '+10% Minion Crit Chance & +14% Minion Damage vs Marked.', effects: { minionCrit: 10, minionMarkedDmgPct: 14 } },
      maj: { name: 'MAJOR: Grand Bell-Ringer', desc: '+1 Sceptre Mark Chain, +38% Minion Damage vs Marked & +14% Minion Speed.', effects: { sceptreMarkChain: 1, minionMarkedDmgPct: 38, minionSpdPct: 14 } }
    },
    {
      id: 'sum_w_frenzy',
      deg: 204,
      tier: 1,
      attr: 'hybrid',
      anchors: ['sum_w_cistern_m'],
      gate: { name: 'Spectral Spurs', desc: '+8% Minion Attack/Move Speed & +4% Move Speed.', effects: { minionSpdPct: 8, move: 4 } },
      wL: { name: 'Rabid Cadence', desc: '+10% Minion Attack/Move Speed & +8% Minion Damage.', effects: { minionSpdPct: 10, minionDmgPct: 8 } },
      wR: { name: 'Lashing Spirits', desc: '+8% Minion Crit Chance & +8% Minion Speed.', effects: { minionCrit: 8, minionSpdPct: 8 } },
      lL: { name: 'Phantom Stampede', desc: '+12% Minion Speed & +14% Minion Damage.', effects: { minionSpdPct: 12, minionDmgPct: 14 } },
      lR: { name: 'Feral Packleader', desc: '+10% Haste & +10% Minion Attack/Move Speed.', effects: { haste: 10, minionSpdPct: 10 } },
      maj: { name: 'MAJOR: Herald of the Stampede', desc: '+22% Minion Attack/Move Speed, +20% Minion Damage & +10% Move Speed.', effects: { minionSpdPct: 22, minionDmgPct: 20, move: 10 } }
    },
    {
      id: 'sum_w_crit',
      deg: 215,
      tier: 1,
      attr: 'hybrid',
      anchors: ['sum_w_horde_m'],
      gate: { name: 'Sharpened Scythes', desc: '+8% Minion Crit Chance & +8% Minion Damage.', effects: { minionCrit: 8, minionDmgPct: 8 } },
      wL: { name: 'Precision Servitors', desc: '+10% Minion Crit Chance & +12% Minion Damage.', effects: { minionCrit: 10, minionDmgPct: 12 } },
      wR: { name: 'Gilded Talons', desc: '+16% Crit Damage & +8% Minion Speed.', effects: { critDmg: 16, minionSpdPct: 8 } },
      lL: { name: 'Executioner’s Pack', desc: '+12% Minion Crit Chance & +18% Minion Damage vs Marked.', effects: { minionCrit: 12, minionMarkedDmgPct: 18 } },
      lR: { name: 'Reaper’s Cadence', desc: '+12% Minion Attack/Move Speed & +10% Minion Crit.', effects: { minionSpdPct: 12, minionCrit: 10 } },
      maj: { name: 'MAJOR: Gilded Reaper’s Host', desc: '+1 Max Minions, +20% Minion Crit Chance & +26% Minion Damage.', effects: { maxMinions: 1, minionCrit: 20, minionDmgPct: 26 } }
    },
    {
      id: 'sum_w_blight',
      deg: 226,
      tier: 1,
      attr: 'int',
      anchors: ['sum_w_caston_m'],
      gate: { name: 'Plague Rites', desc: '+10% Minion Damage & +10% Chaos/Poison Damage.', effects: { minionDmgPct: 10, poisonPct: 10 } },
      wL: { name: 'Venomous Claws', desc: '+14% Minion Damage & +14% Poison Damage.', effects: { minionDmgPct: 14, poisonPct: 14 } },
      wR: { name: 'Rot-Touched Host', desc: '+12% Minion Attack Speed & +14% Chaos Damage.', effects: { minionSpdPct: 12, chaosPct: 14 } },
      lL: { name: 'Festering Swarm', desc: '+18% Minion Damage & +8% Minion Speed.', effects: { minionDmgPct: 18, minionSpdPct: 8 } },
      lR: { name: 'Blight Catalyst', desc: '+16% Trigger Energy Gain & +16% Poison/Chaos Damage.', effects: { triggerEnergyPct: 16, poisonPct: 16 } },
      maj: { name: 'MAJOR: Blight-Swarm Sovereign', desc: '+32% Minion Damage, +24% Poison Damage & +16% Trigger Energy Gain.', effects: { minionDmgPct: 32, poisonPct: 24, triggerEnergyPct: 16 } }
    },
    {
      id: 'sum_w_soul',
      deg: 236,
      tier: 1,
      attr: 'int',
      anchors: ['sum_w_veil_m'],
      gate: { name: 'Censer Incense', desc: '+12% Spectral Form Duration & +8% Minion Damage.', effects: { soulDurPct: 12, minionDmgPct: 8 } },
      wL: { name: 'Pale Tether', desc: '+14% Spectral Form Duration & +12% Spectral Buff Power.', effects: { soulDurPct: 14, soulBuffPct: 12 } },
      wR: { name: 'Shortened Veil', desc: '+12% Spectral Lockout Reduction & +10% Spectral Speed.', effects: { soulLockoutRed: 12, soulSpeedPct: 10 } },
      lL: { name: 'Banishing Choir', desc: '+18% Soul Banish Power & +16% Minion Damage.', effects: { soulBanishPower: 18, minionDmgPct: 16 } },
      lR: { name: 'Undying Lantern', desc: '+18% Spectral Form HP & +16% Spectral Duration.', effects: { soulHpPct: 18, soulDurPct: 16 } },
      maj: { name: 'MAJOR: Arch-Medium of the Veil', desc: '+30% Spectral Duration, +22% Spectral Lockout Reduction & +26% Minion Damage.', effects: { soulDurPct: 30, soulLockoutRed: 22, minionDmgPct: 26 } }
    }
  ];

  const innerNecroGates: string[] = [];
  const outerNecroGates: string[] = [];
  necropolisWheels.forEach((w) => {
    const rBase = w.tier === 0 ? 2180 : 2760;
    const sp = w.tier === 0 ? 3.2 : 3.0;
    const pG = polar(w.deg, rBase);
    const pWL = polar(w.deg - sp, rBase + 100);
    const pWR = polar(w.deg + sp, rBase + 100);
    const pLL = polar(w.deg - sp * 0.85, rBase + 205);
    const pLR = polar(w.deg + sp * 0.85, rBase + 205);
    const pM = polar(w.deg, rBase + 305);
    const gId = `${w.id}_g`;
    const wlId = `${w.id}_wl`;
    const wrId = `${w.id}_wr`;
    const llId = `${w.id}_ll`;
    const lrId = `${w.id}_lr`;
    const mId = `${w.id}_m`;
    add({ id: gId, name: w.gate.name, kind: 'attr', attr: w.attr, x: pG.x, y: pG.y, desc: w.gate.desc, effects: w.gate.effects });
    add({ id: wlId, name: w.wL.name, kind: 'attr', attr: w.attr, x: pWL.x, y: pWL.y, desc: w.wL.desc, effects: w.wL.effects });
    add({ id: wrId, name: w.wR.name, kind: 'attr', attr: w.attr, x: pWR.x, y: pWR.y, desc: w.wR.desc, effects: w.wR.effects });
    add({ id: llId, name: w.lL.name, kind: 'lesser', attr: w.attr, x: pLL.x, y: pLL.y, desc: w.lL.desc, effects: w.lL.effects });
    add({ id: lrId, name: w.lR.name, kind: 'lesser', attr: w.attr, x: pLR.x, y: pLR.y, desc: w.lR.desc, effects: w.lR.effects });
    add({ id: mId, name: w.maj.name, kind: 'major', attr: w.attr, x: pM.x, y: pM.y, desc: w.maj.desc, effects: w.maj.effects });

    w.anchors.forEach((a) => link(a, gId));
    link(gId, wlId);
    link(gId, wrId);
    link(wlId, llId);
    link(wrId, lrId);
    link(llId, mId);
    link(lrId, mId);
    if (w.tier === 0) innerNecroGates.push(gId);
    else outerNecroGates.push(gId);
  });

  // Connect adjacent Summoner Sanctuary gates smoothly across both arcs
  for (let i = 0; i < innerNecroGates.length - 1; i++) link(innerNecroGates[i], innerNecroGates[i + 1]);
  for (let i = 0; i < outerNecroGates.length - 1; i++) link(outerNecroGates[i], outerNecroGates[i + 1]);

  // 3. +6 Summoner Necropolis Jewel Sockets inside the Dedicated Summoner Sector
  const sumJewels = [
    { id: 'jewel_sum_1', name: 'Jewel Socket · Ossuary Halo', deg: 210, r: 2560, anchors: ['sum_w_cistern_m', 'sum_w_horde_m'] },
    { id: 'jewel_sum_2', name: 'Jewel Socket · Bell-Ringer Halo', deg: 199, r: 3145, anchors: ['sum_w_mark_m', 'sum_w_frenzy_m'] },
    { id: 'jewel_sum_3', name: 'Jewel Socket · Colossus Halo', deg: 189, r: 2560, anchors: ['sum_w_aegis_m', 'sum_w_choir_m'] },
    { id: 'jewel_sum_4', name: 'Jewel Socket · Cistern Halo', deg: 189, r: 3145, anchors: ['sum_w_titan_m', 'sum_w_mark_m'] },
    { id: 'jewel_sum_5', name: 'Jewel Socket · Loom Halo', deg: 231, r: 2560, anchors: ['sum_w_caston_m', 'sum_w_veil_m'] },
    { id: 'jewel_sum_6', name: 'Jewel Socket · Pale Veil Halo', deg: 231, r: 3145, anchors: ['sum_w_blight_m', 'sum_w_soul_m'] }
  ];
  sumJewels.forEach((js) => {
    const pt = polar(js.deg, js.r);
    add({
      id: js.id,
      name: js.name,
      kind: 'jewel',
      attr: 'int',
      x: pt.x,
      y: pt.y,
      desc: 'Necropolis Summoner Jewel Socket · Allocate to slot any Normal, Magic, Rare, or Unique Radius Jewel!',
      effects: {}
    });
    js.anchors.forEach((a) => link(a, js.id));
  });

  // 4. +6 Summoner Sovereign Keystones crowning the Dedicated Summoner Necropolis Sanctuary
  const sumKeystones: {
    id: string;
    name: string;
    deg: number;
    attr: AttrKind;
    anchors: string[];
    desc: string;
    effects: Record<string, number>;
  }[] = [
    {
      id: 'ks_sum_living_banner',
      name: 'KEYSTONE: Living War-Banner',
      deg: 184,
      attr: 'str',
      anchors: ['sum_w_titan_m'],
      desc: '+35% Aura Effect & +16% Essence Reservation Efficiency, but -20% Direct Active Skill Damage.',
      effects: { auraEffPct: 35, essenceResEffPct: 16, skillDmgPct: -20 }
    },
    {
      id: 'ks_sum_bell_sovereign',
      name: 'KEYSTONE: Sovereign Bell-Ringer',
      deg: 194,
      attr: 'hybrid',
      anchors: ['sum_w_mark_m'],
      desc: '+65% Minion Damage vs Marked Targets, +2 Sceptre Mark Chain & +18% Minion Crit, but -25% Direct Weapon Damage.',
      effects: { minionMarkedDmgPct: 65, sceptreMarkChain: 2, minionCrit: 18, dmgPct: -25 }
    },
    {
      id: 'ks_sum_undying_choir',
      name: 'KEYSTONE: Undying Choir',
      deg: 204,
      attr: 'hybrid',
      anchors: ['sum_w_frenzy_m'],
      desc: '+2 Max Minions, +30% Minion Attack/Move Speed & +22% Minion Crit, but -15% Player Max Life.',
      effects: { maxMinions: 2, minionSpdPct: 30, minionCrit: 22, maxLifePct: -15 }
    },
    {
      id: 'ks_sum_abyssal_cistern',
      name: 'KEYSTONE: Abyssal Cistern',
      deg: 215,
      attr: 'int',
      anchors: ['sum_w_crit_m'],
      desc: '+50 Max Essence, +25% Max Essence & +35% Cast-On Trigger Energy Gain, but -20% Armor.',
      effects: { essenceFlat: 50, essencePct: 25, triggerEnergyPct: 35, armorPct: -20 }
    },
    {
      id: 'ks_sum_reaper_covenant',
      name: 'KEYSTONE: Covenant of the Pale Host',
      deg: 226,
      attr: 'hybrid',
      anchors: ['sum_w_blight_m'],
      desc: '+1 Max Minions, +32% Triggered Skill Damage, +30% Spectral Duration & +20% Minion Crit, but -20% Leech.',
      effects: { maxMinions: 1, triggerDmgPct: 32, soulDurPct: 30, minionCrit: 20, leech: -20 }
    },
    {
      id: 'ks_sum_mirror_host',
      name: 'KEYSTONE: Astral Mirror-Host',
      deg: 236,
      attr: 'int',
      anchors: ['sum_w_soul_m'],
      desc: '+45% Minion Damage, +40% Energy Shield & +25% ES Recharge Rate, but -15% Evasion.',
      effects: { minionDmgPct: 45, esPct: 40, esRechargePct: 25, evasionPct: -15 }
    }
  ];
  sumKeystones.forEach((ks) => {
    const pt = polar(ks.deg, 3240);
    add({
      id: ks.id,
      name: ks.name,
      kind: 'keystone',
      attr: ks.attr,
      x: pt.x,
      y: pt.y,
      desc: ks.desc,
      effects: ks.effects
    });
    ks.anchors.forEach((a) => link(a, ks.id));
  });

  // ============================================================================
  // OUTER FRONTIER BUILD-DIVERSITY CONSTELLATIONS (+84 NODES)
  // Parry & Riposte, Layered Combo Finishers, Ailment Detonation, Ballistics,
  // Spellblade Hybrid, Party Aura Sovereign, Guard Bastion & Shadow Execution
  // ============================================================================
  const frontierWheels: {
    prefix: string;
    deg: number;
    anchor: string;
    attr: AttrKind;
    gateName: string;
    gateFx: Record<string, number>;
    l1: [string, string, Record<string, number>];
    l2: [string, string, Record<string, number>];
    r1: [string, string, Record<string, number>];
    r2: [string, string, Record<string, number>];
    notable: [string, string, Record<string, number>];
  }[] = [
    // RANGER SECTOR (10°..55°)
    {
      prefix: 'fr_ballistics',
      deg: 22,
      anchor: 'exp_xbow_1_m',
      attr: 'dex',
      gateName: 'Ricochet Ballistics',
      gateFx: { projPct: 12, reloadSpeed: 12 },
      l1: ['Forked Quiver', '+12% Projectile Damage & +8% Attack Speed', { projPct: 12, haste: 8 }],
      l2: ['Spring Mechanism', '+18% Crossbow Reload Speed & +6% Move Speed', { reloadSpeed: 18, move: 6 }],
      r1: ['Piercing Bore', '+1 Projectile Pierce & +10% Crit Chance', { bonusPierce: 1, crit: 10 }],
      r2: ['Longshot Sight', '+16% Far-Range Damage & +12% Crit Damage', { farPct: 16, critDmg: 12 }],
      notable: ['Sovereign Ballistician', '+32% Projectile Damage, +1 Pierce, +25% Reload Speed & +28% Crit Damage', { projPct: 32, bonusPierce: 1, reloadSpeed: 25, critDmg: 28 }]
    },
    {
      prefix: 'fr_fortune',
      deg: 46,
      anchor: 'exp_evasion_1_m',
      attr: 'hybrid',
      gateName: 'Relic Cartography',
      gateFx: { rarityLuck: 16, goldPct: 18 },
      l1: ['Gilded Eye', '+22% Item Rarity Luck & +20% Gold Find', { rarityLuck: 22, goldPct: 20 }],
      l2: ['Alchemist’s Satchel', '+20% Flask Healing & +22% Flask Fill Gained', { flaskPct: 20, flaskFillPct: 22 }],
      r1: ['Scholar’s Insight', '+18% Experience Gain & +8 All Attributes', { xpPct: 18, allStat: 8 }],
      r2: ['Omen Seeker', '+16% Item Rarity Luck & +8% Move Speed', { rarityLuck: 16, move: 8 }],
      notable: ['Sovereign Gleaner', '+45% Item Rarity Luck, +40% Gold Find, +25% XP & +14 All Attributes', { rarityLuck: 45, goldPct: 40, xpPct: 25, allStat: 14 }]
    },
    // GLADIATOR / MELEE SECTOR (72°..115°)
    {
      prefix: 'fr_combo',
      deg: 78,
      anchor: 'exp_duel_1_m',
      attr: 'hybrid',
      gateName: 'Combo Cadence',
      gateFx: { finisherDmgPct: 14, skillDmgPct: 10 },
      l1: ['Brittle Fracture', '+14% Finisher Damage & +10% Crit Damage', { finisherDmgPct: 14, critDmg: 10 }],
      l2: ['Sunder Mastery', '+16% Physical & Melee Damage', { physDmgPct: 8, meleeDmgPct: 8 }],
      r1: ['Marked Prey', '+14% Finisher Damage & +12% Crit Chance', { finisherDmgPct: 14, crit: 12 }],
      r2: ['Weaving Flow', '+8% Skill Cooldown Recovery & +6% Haste', { cdr: 8, haste: 6 }],
      notable: ['Shatter Virtuoso', '+42% Combo Finisher Damage, +18% Active Skill Damage & +12% Skill CDR', { finisherDmgPct: 42, skillDmgPct: 18, cdr: 12 }]
    },
    {
      prefix: 'fr_dual',
      deg: 100,
      anchor: 'exp_double_1_m',
      attr: 'hybrid',
      gateName: 'Twin-Blade Flow',
      gateFx: { haste: 8, oneHandSwordSpd: 10 },
      l1: ['Cross-Cut Tempo', '+10% 1H Blade Speed & +10% Crit Chance', { oneHandSwordSpd: 10, crit: 10 }],
      l2: ['Whirling Footwork', '+8% Move Speed & +12% Evasion Rating', { move: 8, evasionPct: 12 }],
      r1: ['Double Edge', '+6% Double-Hit Chance & +10% Melee Damage', { doubleHitChance: 6, meleeDmgPct: 10 }],
      r2: ['Crimson Riposte', '+1.5% Life Leech & +14% Parry Counter Damage', { leech: 1.5, parryDmgPct: 14 }],
      notable: ['Tempest Bladedancer', '+14% Double-Hit Chance, +18% 1H Speed, +16% Attack Speed & +15% Evade', { doubleHitChance: 14, oneHandSwordSpd: 18, haste: 16, evadeChance: 15 }]
    },
    // WARRIOR / MELEE & BASTION SECTOR (120°..172°)
    {
      prefix: 'fr_parry',
      deg: 122,
      anchor: 'exp_weapon_1_m',
      attr: 'str',
      gateName: 'Duelist Guard',
      gateFx: { parryDmgPct: 16, armorPct: 10 },
      l1: ['Steady Stance', '+15% Parry Counter Damage & +6% Armor', { parryDmgPct: 15, armorPct: 6 }],
      l2: ['Counter Tempo', '+12% Parry Cooldown Recovery & +6% Attack Speed', { parryCdrPct: 12, haste: 6 }],
      r1: ['Deflecting Edge', '+18% Parry Counter Damage & +10% Crit Chance', { parryDmgPct: 18, crit: 10 }],
      r2: ['Iron Reflexes', '+10% Evasion Rating & +8% Armor', { evasionPct: 10, armorPct: 8 }],
      notable: ['Master of Riposte', '+45% Parry Counter Damage, +20% Parry CDR & Perfect Parry grants +25% Crit Damage!', { parryDmgPct: 45, parryCdrPct: 20, critDmg: 25 }]
    },
    {
      prefix: 'fr_bastion',
      deg: 144,
      anchor: 'exp_fortress_1_m',
      attr: 'str',
      gateName: 'Bulwark Stance',
      gateFx: { armorPct: 14, maxLifePct: 8 },
      l1: ['Ironclad Wall', '+30 Flat Armor & +12% Armor', { armor: 30, armorPct: 12 }],
      l2: ['Counter Slam', '+20% Parry Counter Damage & +10% AoE', { parryDmgPct: 20, aoePct: 10 }],
      r1: ['Resilient Plate', '+4% Damage Reduction & +8% Max Life', { dmgReduce: 4, maxLifePct: 8 }],
      r2: ['Weathered Shield', '+10% All Elemental Res & +6% Chaos Res', { resAll: 10, resChaos: 6 }],
      notable: ['Unbreakable Vanguard', '+24% Max Life, +35% Armor, +7% Damage Reduction & +30% Parry Counter Damage', { maxLifePct: 24, armorPct: 35, dmgReduce: 7, parryDmgPct: 30 }]
    },
    {
      prefix: 'fr_tectonic',
      deg: 166,
      anchor: 'exp_vitality_1_m',
      attr: 'str',
      gateName: 'Seismic Weight',
      gateFx: { twoHandDmgPct: 14, aoePct: 10 },
      l1: ['Crushing Reach', '+14% 2H Weapon Damage & +12% AoE Radius', { twoHandDmgPct: 14, aoePct: 12 }],
      l2: ['Shatter Ground', '+16% Finisher Damage & +10% Phys Damage', { finisherDmgPct: 16, physDmgPct: 10 }],
      r1: ['Heavy Impact', '+14% Melee Damage & +14% Crit Damage', { meleeDmgPct: 14, critDmg: 14 }],
      r2: ['Titan Blood', '+10% Max Life & +1.5% Life Regen/sec', { maxLifePct: 10, regenPct: 1.5 }],
      notable: ['Cataclysm Breaker', '+34% Two-Handed Damage, +24% Skill AoE & +30% Combo Finisher Damage', { twoHandDmgPct: 34, aoePct: 24, finisherDmgPct: 30 }]
    },
    // SUMMONER / TEMPLAR SECTOR (210° Outer Crown)
    {
      prefix: 'fr_aura',
      deg: 210,
      anchor: 'sum_w_horde_m',
      attr: 'hybrid',
      gateName: 'Harmonized Essence',
      gateFx: { auraEffPct: 12, essenceResEffPct: 6 },
      l1: ['Party Resonance', '+14% Aura Effect & +10 Max Essence', { auraEffPct: 14, essenceFlat: 10 }],
      l2: ['Deep Reservoir', '+8% Essence Reservation Efficiency & +10% Max ES', { essenceResEffPct: 8, esPct: 10 }],
      r1: ['Shared Blessing', '+12% Aura Effect & +8% All Elemental Res', { auraEffPct: 12, resAll: 8 }],
      r2: ['Sovereign Conduit', '+14% Skill CDR & +12% Max Essence', { cdr: 14, essencePct: 12 }],
      notable: ['Grand Aura Sovereign', '+34% Aura Effect, +14% Essence Reservation Efficiency & +25 Max Essence', { auraEffPct: 34, essenceResEffPct: 14, essenceFlat: 25 }]
    },
    // MAGE / ELEMENTAL & ARCANA SECTOR (248°..298°)
    {
      prefix: 'fr_spellblade',
      deg: 250,
      anchor: 'exp_cold_1_m',
      attr: 'hybrid',
      gateName: 'Arcane Steel',
      gateFx: { meleeDmgPct: 10, elem: 12 },
      l1: ['Runic Edge', '+14% Elemental Damage & +10% Melee Damage', { elem: 14, meleeDmgPct: 10 }],
      l2: ['Conductive Strikes', '+12% Active Skill Damage & +12% Crit Chance', { skillDmgPct: 12, crit: 12 }],
      r1: ['Spell-Weave', '+12% Skill CDR & +14% Finisher Damage', { cdr: 12, finisherDmgPct: 14 }],
      r2: ['Aether Ward', '+14% Max Energy Shield & +10% Attack Speed', { esPct: 14, haste: 10 }],
      notable: ['Sovereign Spellblade', '+28% Melee Damage, +32% Elemental Damage, +24% Skill Damage & +15% Haste', { meleeDmgPct: 28, elem: 32, skillDmgPct: 24, haste: 15 }]
    },
    {
      prefix: 'fr_primal',
      deg: 272,
      anchor: 'exp_light_1_m',
      attr: 'int',
      gateName: 'Primal Equilibrium',
      gateFx: { resAll: 8, maxES: 35 },
      l1: ['Stormproof Ward', '+10% All Elem Res & +14% Max ES', { resAll: 10, esPct: 14 }],
      l2: ['Hush Immunity', '+12% Chaos Resistance & +14% ES Recharge', { resChaos: 12, esRechargePct: 14 }],
      r1: ['Living Conduit', '+10% Max Life & +18% Elemental Damage', { maxLifePct: 10, elem: 18 }],
      r2: ['Arcane Resilience', '+5% Damage Reduction & +10% Skill CDR', { dmgReduce: 5, cdr: 10 }],
      notable: ['Triune Convergence', '+18% All Elem Res, +16% Chaos Res, +28% Max ES & +25% Elemental Damage', { resAll: 18, resChaos: 16, esPct: 28, elem: 25 }]
    },
    {
      prefix: 'fr_ailment',
      deg: 294,
      anchor: 'exp_arcane_1_m',
      attr: 'int',
      gateName: 'Volatile Ailments',
      gateFx: { burnPct: 16, poisonPct: 16 },
      l1: ['Pyre Catalyst', '+22% Burn Damage & +12% Elemental Damage', { burnPct: 22, elem: 12 }],
      l2: ['Blight Catalyst', '+22% Poison Damage & +10% Chaos Res', { poisonPct: 22, resChaos: 10 }],
      r1: ['Rime Detonator', '+20% Damage vs Chilled/Frozen & +14% AoE', { dmgVsChilled: 20, aoePct: 14 }],
      r2: ['Siphoning Scourge', '+15% Damage vs Poisoned & +14% Rune Proc', { dmgVsPoisoned: 15, proc: 14 }],
      notable: ['Apocalypse Catalyst', '+45% Burn & Poison Damage, +28% Dmg vs Chilled/Poisoned & DoTs Leech Life!', { burnPct: 45, poisonPct: 45, dmgVsChilled: 28, dmgVsPoisoned: 28, dotLeech: 1 }]
    },
    // THIEF / SHADOW SECTOR (318°..354°)
    {
      prefix: 'fr_shadow',
      deg: 332,
      anchor: 'exp_crit_1_m',
      attr: 'dex',
      gateName: 'Executioner’s Mark',
      gateFx: { crit: 18, critDmg: 16 },
      l1: ['Lethal Opening', '+24% Crit Chance & +14% Finisher Damage', { crit: 24, finisherDmgPct: 14 }],
      l2: ['Mercy Blow', '+22% Low-Life Execution Damage & +10% Haste', { wExec: 22, haste: 10 }],
      r1: ['Phantom Step', '+18% Evasion Rating & +16% Dodge Recovery', { evasionPct: 18, dodgeCd: 16 }],
      r2: ['Surgical Precision', '+0.4% Base Crit & +18% Crit Damage', { flatBaseCrit: 0.4, critDmg: 18 }],
      notable: ['Nightblade Sovereign', '+0.8% Base Crit, +45% Crit Damage, +35% Execution Damage & +24% Finisher Damage', { flatBaseCrit: 0.8, critDmg: 45, wExec: 35, finisherDmgPct: 24 }]
    }
  ];

  const frontierGateIds: string[] = [];
  frontierWheels.forEach((fw) => {
    const gId = `${fw.prefix}_g`;
    const l1Id = `${fw.prefix}_l1`;
    const l2Id = `${fw.prefix}_l2`;
    const r1Id = `${fw.prefix}_r1`;
    const r2Id = `${fw.prefix}_r2`;
    const mId = `${fw.prefix}_m`;
    frontierGateIds.push(gId);

    // Aura wheel sits outside the Outer Necropolis Arc; all other class frontier wheels sit cleanly at r=2300..2680!
    const rStart = fw.prefix === 'fr_aura' ? 3280 : 2280;
    const pG = polar(fw.deg, rStart);
    const pL1 = polar(fw.deg - 4.0, rStart + 125);
    const pL2 = polar(fw.deg - 3.0, rStart + 250);
    const pR1 = polar(fw.deg + 4.0, rStart + 125);
    const pR2 = polar(fw.deg + 3.0, rStart + 250);
    const pM = polar(fw.deg, rStart + 365);

    add({ id: gId, name: fw.gateName, kind: 'lesser', attr: fw.attr, x: pG.x, y: pG.y, desc: `Frontier Gateway · ${fw.gateName}`, effects: fw.gateFx });
    add({ id: l1Id, name: fw.l1[0], kind: 'lesser', attr: fw.attr, x: pL1.x, y: pL1.y, desc: fw.l1[1], effects: fw.l1[2] });
    add({ id: l2Id, name: fw.l2[0], kind: 'lesser', attr: fw.attr, x: pL2.x, y: pL2.y, desc: fw.l2[1], effects: fw.l2[2] });
    add({ id: r1Id, name: fw.r1[0], kind: 'lesser', attr: fw.attr, x: pR1.x, y: pR1.y, desc: fw.r1[1], effects: fw.r1[2] });
    add({ id: r2Id, name: fw.r2[0], kind: 'lesser', attr: fw.attr, x: pR2.x, y: pR2.y, desc: fw.r2[1], effects: fw.r2[2] });
    add({ id: mId, name: fw.notable[0], kind: 'major', attr: fw.attr, x: pM.x, y: pM.y, desc: fw.notable[1], effects: fw.notable[2] });

    link(fw.anchor, gId);
    link(gId, l1Id);
    link(l1Id, l2Id);
    link(l2Id, mId);
    link(gId, r1Id);
    link(r1Id, r2Id);
    link(r2Id, mId);
  });

  for (let i = 0; i < frontierGateIds.length; i++) {
    link(frontierGateIds[i], frontierGateIds[(i + 1) % frontierGateIds.length]);
  }

  // +6 Frontier Jewel Sockets (one cleanly centered in each of the 6 class sectors!)
  const frontierJewels = [
    { id: 'jewel_fr_1', name: 'Jewel Socket · Riposte Frontier', deg: 111, r: 2740, anchors: ['fr_dual_m', 'fr_parry_m'] },
    { id: 'jewel_fr_2', name: 'Jewel Socket · Ballistics Frontier', deg: 34, r: 2740, anchors: ['fr_ballistics_m', 'fr_fortune_m'] },
    { id: 'jewel_fr_3', name: 'Jewel Socket · Bastion Frontier', deg: 155, r: 2740, anchors: ['fr_bastion_m', 'fr_tectonic_m'] },
    { id: 'jewel_fr_4', name: 'Jewel Socket · Spellblade Frontier', deg: 261, r: 2740, anchors: ['fr_spellblade_m', 'fr_primal_m'] },
    { id: 'jewel_fr_5', name: 'Jewel Socket · Apocalypse Frontier', deg: 283, r: 2740, anchors: ['fr_primal_m', 'fr_ailment_m'] },
    { id: 'jewel_fr_6', name: 'Jewel Socket · Sovereign Frontier', deg: 332, r: 2820, anchors: ['fr_shadow_m'] }
  ];
  frontierJewels.forEach((js) => {
    const pt = polar(js.deg, js.r);
    add({
      id: js.id,
      name: js.name,
      kind: 'jewel',
      attr: 'hybrid',
      x: pt.x,
      y: pt.y,
      desc: 'Frontier Jewel Socket · Allocate to slot any Normal, Magic, Rare, or Unique Radius Jewel!',
      effects: {}
    });
    js.anchors.forEach((a) => link(a, js.id));
  });

  // +6 Frontier Build-Defining Keystones (each in its matching class sector!)
  const frontierKeystones: {
    id: string;
    name: string;
    deg: number;
    r: number;
    attr: AttrKind;
    anchors: string[];
    desc: string;
    effects: Record<string, number>;
  }[] = [
    {
      id: 'ks_fr_iron_riposte',
      name: 'KEYSTONE: Duelist’s Reprisal',
      deg: 116,
      r: 2920,
      attr: 'str',
      anchors: ['fr_dual_m', 'fr_parry_m'],
      desc: '+90% Parry Counter Damage, +30% Parry CDR & Perfect Parries deal massive Brittle shockwaves, but -15% Dodge Cooldown Recovery.',
      effects: { parryDmgPct: 90, parryCdrPct: 30, dodgeCd: -15 }
    },
    {
      id: 'ks_fr_grand_combo',
      name: 'KEYSTONE: Grand Orchestration',
      deg: 64,
      r: 2920,
      attr: 'hybrid',
      anchors: ['fr_fortune_m', 'fr_combo_m'],
      desc: '+75% Combo Finisher Damage & +25% Skill Cooldown Recovery, but -12% Basic Attack Damage.',
      effects: { finisherDmgPct: 75, cdr: 25, physDmgPct: -12 }
    },
    {
      id: 'ks_fr_living_anvil',
      name: 'KEYSTONE: Anvil of the Cistern',
      deg: 155,
      r: 2920,
      attr: 'str',
      anchors: ['fr_bastion_m', 'fr_tectonic_m'],
      desc: '+45% Armor, +12% Damage Reduction & +35% Parry Counter Damage, but -15% Move Speed.',
      effects: { armorPct: 45, dmgReduce: 12, parryDmgPct: 35, move: -15 }
    },
    {
      id: 'ks_fr_aura_chorus',
      name: 'KEYSTONE: Chorus of Banners',
      deg: 210,
      r: 3760,
      attr: 'hybrid',
      anchors: ['fr_aura_m'],
      desc: '+45% Aura Effect (including Co-op Party Auras) & +20% Essence Reservation Efficiency, but -15% Max Life.',
      effects: { auraEffPct: 45, essenceResEffPct: 20, maxLifePct: -15 }
    },
    {
      id: 'ks_fr_arcane_blade',
      name: 'KEYSTONE: Blade of the Prism',
      deg: 260,
      r: 2920,
      attr: 'int',
      anchors: ['fr_spellblade_m', 'fr_primal_m'],
      desc: '+50% Elemental Damage, +35% Active Skill Damage & +30% Melee Damage, but -20% Armor.',
      effects: { elem: 50, skillDmgPct: 35, meleeDmgPct: 30, armorPct: -20 }
    },
    {
      id: 'ks_fr_eclipse_mark',
      name: 'KEYSTONE: Eclipse Executioner',
      deg: 312,
      r: 2920,
      attr: 'dex',
      anchors: ['fr_ailment_m', 'fr_shadow_m'],
      desc: '+1.2% Flat Base Crit, +65% Crit Damage & +40% Low-Life Execution Damage, but -18% Flask Healing.',
      effects: { flatBaseCrit: 1.2, critDmg: 65, wExec: 40, flaskPct: -18 }
    }
  ];
  frontierKeystones.forEach((ks) => {
    const pt = polar(ks.deg, ks.r);
    add({
      id: ks.id,
      name: ks.name,
      kind: 'keystone',
      attr: ks.attr,
      x: pt.x,
      y: pt.y,
      desc: ks.desc,
      effects: ks.effects
    });
    ks.anchors.forEach((a) => link(a, ks.id));
  });

  // +5 Mechanic-Interactive Frontier Constellations & Keystones (each cleanly positioned in its true class sector!)
  const modernMechanicBranches: {
    prefix: string;
    deg: number;
    anchor: string;
    attr: AttrKind;
    l1: [string, string, Record<string, number>];
    l2: [string, string, Record<string, number>];
    major: [string, string, Record<string, number>];
    keystone: { id: string; name: string; desc: string; effects: Record<string, number> };
  }[] = [
    {
      prefix: 'cl_purging_ward',
      deg: 274,
      anchor: 'fr_primal_m',
      attr: 'hybrid',
      l1: ['Cauterized Veins', '-8% Enemy DoT Damage Taken & -10% Enemy DoT/Ailment Duration.', { dotTakenReducePct: 8, ailmentDurReducePct: 10 }],
      l2: ['Salt-Scoured Blood', '+8% Chaos Resistance & -10% Enemy DoT Damage Taken.', { resChaos: 8, dotTakenReducePct: 10 }],
      major: ['MAJOR: Cistern Purification', '-16% Enemy DoT Damage Taken, -18% Enemy DoT/Ailment Duration & +12% Max Life.', { dotTakenReducePct: 16, ailmentDurReducePct: 18, maxLifePct: 12 }],
      keystone: {
        id: 'ks_cauterized_vessel',
        name: 'KEYSTONE: Cauterized Vessel',
        desc: '-32% Enemy DoT Damage Taken, -35% Enemy DoT/Ailment Duration & +10% All Elemental Res, but -15% Flask Healing.',
        effects: { dotTakenReducePct: 32, ailmentDurReducePct: 35, resAll: 10, flaskPct: -15 }
      }
    },
    {
      prefix: 'cl_overcrit_prism',
      deg: 332,
      anchor: 'fr_shadow_m',
      attr: 'dex',
      l1: ['Refracted Edge', '+16% Increased Crit Chance & +0.35% Base Weapon Crit.', { crit: 16, flatBaseCrit: 0.35 }],
      l2: ['Apex Shatter', '+20% Crit Damage & +14% Increased Crit Chance.', { critDmg: 20, crit: 14 }],
      major: ['MAJOR: Double-Refraction Lens', '+0.6% Base Weapon Crit, +32% Crit Damage & +24% Crit Chance.', { flatBaseCrit: 0.6, critDmg: 32, crit: 24 }],
      keystone: {
        id: 'ks_prismatic_overcrit',
        name: 'KEYSTONE: Prismatic Overcrit',
        desc: 'Unlocks OVERCRIT (250% Crit Cap, T2 !! & T3 !!! Super-Crits) for any class, +40% Crit Chance & +35% Crit Damage, but -15% Max Life.',
        effects: { overcritEnabled: 1, crit: 40, critDmg: 35, maxLifePct: -15 }
      }
    },
    {
      prefix: 'cl_buckler_riposte',
      deg: 124,
      anchor: 'fr_parry_m',
      attr: 'hybrid',
      l1: ['Slipstep Counter', '+14% Dodge Recovery & +18% Parry Counter Damage.', { dodgeCd: 14, parryDmgPct: 18 }],
      l2: ['Cleanse on Deflect', '+14% Parry CDR & -8% Enemy DoT Damage Taken.', { parryCdrPct: 14, dotTakenReducePct: 8 }],
      major: ['MAJOR: Tempest Buckler-Dance', '+38% Parry Counter Damage, +18% Parry CDR & +16% Dodge Recovery.', { parryDmgPct: 38, parryCdrPct: 18, dodgeCd: 16 }],
      keystone: {
        id: 'ks_riposte_momentum',
        name: 'KEYSTONE: Buckler Flow',
        desc: '+75% Parry Counter Damage, +25% Parry & Dodge CDR, and Perfect Parries & Perfect Dodges shave 1.5s off Enemy DoTs & Ailments, but -15% Armor.',
        effects: { parryDmgPct: 75, parryCdrPct: 25, dodgeCd: 25, parryDotCleanse: 1, dodgeDotCleanse: 1, armorPct: -15 }
      }
    },
    {
      prefix: 'cl_resonance_conduit',
      deg: 248,
      anchor: 'fr_spellblade_m',
      attr: 'int',
      l1: ['Harmonic Socket', '+12% Legendary Gem Resonance Gear Bonus & +10% Active Skill Damage.', { resonancePct: 12, skillDmgPct: 10 }],
      l2: ['Faceted Echo', '+12% Legendary Gem Resonance Gear Bonus & +8% Skill CDR.', { resonancePct: 12, cdr: 8 }],
      major: ['MAJOR: Resonance Amplifier', '+24% Legendary Gem Resonance Gear Bonus, +18% Active Skill Damage & +15% Aura Effect.', { resonancePct: 24, skillDmgPct: 18, auraEffPct: 15 }],
      keystone: {
        id: 'ks_harmonic_vessel',
        name: 'KEYSTONE: Harmonic Vessel',
        desc: '+45% Legendary Gem Resonance Gear Bonus & +25% Active Skill Damage, but -15% Attack Speed.',
        effects: { resonancePct: 45, skillDmgPct: 25, haste: -15 }
      }
    },
    {
      prefix: 'cl_brink_sentinel',
      deg: 144,
      anchor: 'fr_bastion_m',
      attr: 'str',
      l1: ['Unbroken Pulse', '-12% Last Stand Cooldown & -8% Enemy DoT Damage Taken.', { lastStandCdPct: 12, dotTakenReducePct: 8 }],
      l2: ['Warded Threshold', '+16% Energy Shield & +16% Faster ES Recharge Start.', { esPct: 16, esRechargeDelayPct: 16 }],
      major: ['MAJOR: Brink-Bell Sentinel', '-22% Last Stand Cooldown, +22% ES Recharge Rate & -12% Enemy DoT Damage Taken.', { lastStandCdPct: 22, esRechargePct: 22, dotTakenReducePct: 12 }],
      keystone: {
        id: 'ks_indomitable_brink',
        name: 'KEYSTONE: Indomitable Brink',
        desc: '-40% Last Stand Cooldown, -20% Enemy DoT Damage Taken & +28% ES Recharge Rate, but -14% Move Speed.',
        effects: { lastStandCdPct: 40, dotTakenReducePct: 20, esRechargePct: 28, move: -14 }
      }
    },
    {
      prefix: 'cl_gunblade_apex',
      deg: 58,
      anchor: 'cl_gb_buckshot_m',
      attr: 'hybrid',
      l1: ['Overcharged Primer', '+18% Chamber Gain Speed & +16% Crit Damage.', { chamberGainPct: 18, critDmg: 16 }],
      l2: ['Bayonet Ballistics', '+16% Melee Damage, +16% Projectile Damage & +10% Armor Pen.', { meleeDmgPct: 16, projPct: 16, armorPen: 10 }],
      major: ['MAJOR: Sovereign Ordnance', '+32% Chamber Gain Speed, +28% Gunblade & Skill Damage & +25% Crit Damage.', { chamberGainPct: 32, dmgPct: 16, skillDmgPct: 28, critDmg: 25 }],
      keystone: {
        id: 'ks_gunblade_overclock',
        name: 'KEYSTONE: Chambered Overclock',
        desc: '+45% Chamber Gain Speed, +38% Gun Form Blast & Skill Damage, Gun Form fires extra rounds, but -12% Max Life.',
        effects: { chamberGainPct: 45, skillDmgPct: 38, gunbladeOverclock: 1, maxLifePct: -12 }
      }
    }
  ];

  modernMechanicBranches.forEach((br) => {
    const id1 = `${br.prefix}_1`;
    const id2 = `${br.prefix}_2`;
    const idM = `${br.prefix}_m`;
    const p1 = polar(br.deg - 3.6, 2860);
    const p2 = polar(br.deg + 3.6, 2860);
    const pM = polar(br.deg, 2985);
    const pK = polar(br.deg, 3120);
    add({ id: id1, name: br.l1[0], kind: 'lesser', attr: br.attr, x: p1.x, y: p1.y, desc: br.l1[1], effects: br.l1[2] });
    add({ id: id2, name: br.l2[0], kind: 'lesser', attr: br.attr, x: p2.x, y: p2.y, desc: br.l2[1], effects: br.l2[2] });
    add({ id: idM, name: br.major[0], kind: 'major', attr: br.attr, x: pM.x, y: pM.y, desc: br.major[1], effects: br.major[2] });
    add({ id: br.keystone.id, name: br.keystone.name, kind: 'keystone', attr: br.attr, x: pK.x, y: pK.y, desc: br.keystone.desc, effects: br.keystone.effects });
    link(br.anchor, id1);
    link(br.anchor, id2);
    link(id1, idM);
    link(id2, idM);
    link(idM, br.keystone.id);
  });

  // === EARLY-ACCESS INNER MANA WELLS (1-2 HOPS FROM EVERY CLASS START!) ===
  const innerManaWells: {
    prefix: string;
    deg: number;
    anchor: string;
    attr: AttrKind;
    l1: [string, string, Record<string, number>];
    l2: [string, string, Record<string, number>];
    major: [string, string, Record<string, number>];
  }[] = [
    {
      prefix: 'mw_war',
      deg: 162,
      anchor: 'start_melee',
      attr: 'str',
      l1: ['Blood-Iron Reserve', '+28 Max Mana & +0.7% Mana Leech on all attacks & skills.', { maxMana: 28, manaLeech: 0.7 }],
      l2: ['Siphoning Swing', '+3 Mana on Hit & -6% Skill Mana Cost.', { manaOnHit: 3, manaCostPct: 6 }],
      major: ['MAJOR: Iron Wellspring', '+48 Max Mana, +1.4% Mana Leech, +4 Mana on Hit & -10% Skill Mana Cost.', { maxMana: 48, manaLeech: 1.4, manaOnHit: 4, manaCostPct: 10 }]
    },
    {
      prefix: 'mw_ran',
      deg: 18,
      anchor: 'start_ranger',
      attr: 'dex',
      l1: ['Swift Quiver-Well', '+28 Max Mana & +2.5 Mana Regen/sec.', { maxMana: 28, manaRegen: 2.5 }],
      l2: ['Piercing Siphon', '+3 Mana on Hit & +0.7% Mana Leech.', { manaOnHit: 3, manaLeech: 0.7 }],
      major: ['MAJOR: Wind-Drinker Reserve', '+45 Max Mana, +1.3% Mana Leech, +6 Mana on Kill & -10% Skill Mana Cost.', { maxMana: 45, manaLeech: 1.3, manaOnKill: 6, manaCostPct: 10 }]
    },
    {
      prefix: 'mw_mag',
      deg: 258,
      anchor: 'start_mage',
      attr: 'int',
      l1: ['Deep Sapphire Font', '+45 Max Mana & +14% Max Mana.', { maxMana: 45, maxManaPct: 14 }],
      l2: ['Clear Mind', '+4.5 Mana Regen/sec & +18% Mana Regen Rate.', { manaRegen: 4.5, manaRegenPct: 18 }],
      major: ['MAJOR: Sovereign Mana-Well', '+75 Max Mana, +20% Max Mana, +28% Mana Regen Rate & -12% Skill Mana Cost.', { maxMana: 75, maxManaPct: 20, manaRegenPct: 28, manaCostPct: 12 }]
    },
    {
      prefix: 'mw_thi',
      deg: 342,
      anchor: 'start_thief',
      attr: 'dex',
      l1: ['Cutpurse Siphon', '+0.9% Mana Leech & +3 Mana on Hit.', { manaLeech: 0.9, manaOnHit: 3 }],
      l2: ['Thrift of Shadows', '-8% Skill Mana Cost & +10% Dodge Recovery.', { manaCostPct: 8, dodgeCd: 10 }],
      major: ['MAJOR: Night-Thief Chalice', '+1.6% Mana Leech, +5 Mana on Hit, +10 Mana on Kill & -12% Skill Mana Cost.', { manaLeech: 1.6, manaOnHit: 5, manaOnKill: 10, manaCostPct: 12 }]
    },
    {
      prefix: 'mw_gb',
      deg: 72,
      anchor: 'start_gunblade',
      attr: 'hybrid',
      l1: ['Aether Capacitor', '+32 Max Mana & +12% Chamber Gain Speed.', { maxMana: 32, chamberGainPct: 12 }],
      l2: ['Siphoning Primer', '+3 Mana on Hit & -7% Skill Mana Cost.', { manaOnHit: 3, manaCostPct: 7 }],
      major: ['MAJOR: Aether-Core Magazine', '+55 Max Mana, +1.2% Mana Leech, +4 Mana on Hit & +18% Chamber Gain Speed.', { maxMana: 55, manaLeech: 1.2, manaOnHit: 4, chamberGainPct: 18 }]
    },
    {
      prefix: 'mw_sum',
      deg: 226,
      anchor: 'start_summoner',
      attr: 'int',
      l1: ['Choir Wellspring', '+38 Max Mana & +15% Mana Regen Rate.', { maxMana: 38, manaRegenPct: 15 }],
      l2: ['Soul Economy', '-8% Skill Mana Cost & +10 Max Essence.', { manaCostPct: 8, essenceFlat: 10 }],
      major: ['MAJOR: Cistern Conduit', '+65 Max Mana, +24% Mana Regen Rate, +14 Max Essence & -12% Skill Mana Cost.', { maxMana: 65, manaRegenPct: 24, essenceFlat: 14, manaCostPct: 12 }]
    }
  ];

  innerManaWells.forEach((mw) => {
    const id1 = `${mw.prefix}_1`;
    const id2 = `${mw.prefix}_2`;
    const idM = `${mw.prefix}_m`;
    const p1 = polar(mw.deg - 4.5, 255);
    const p2 = polar(mw.deg + 4.5, 255);
    const pM = polar(mw.deg, 345);
    add({ id: id1, name: mw.l1[0], kind: 'lesser', attr: mw.attr, x: p1.x, y: p1.y, desc: mw.l1[1], effects: mw.l1[2] });
    add({ id: id2, name: mw.l2[0], kind: 'lesser', attr: mw.attr, x: p2.x, y: p2.y, desc: mw.l2[1], effects: mw.l2[2] });
    add({ id: idM, name: mw.major[0], kind: 'major', attr: mw.attr, x: pM.x, y: pM.y, desc: mw.major[1], effects: mw.major[2] });
    link(mw.anchor, id1);
    link(mw.anchor, id2);
    link(id1, idM);
    link(id2, idM);
  });

  // === 15 EXPANSION OUTER CONSTELLATIONS & 8 BUILD-DEFINING KEYSTONES (MANA, SKILL LEVELS & ALL SYSTEMS) ===
  const grandExpansionBranches: {
    prefix: string;
    deg: number;
    rBase: number;
    anchor: string;
    attr: AttrKind;
    l1: [string, string, Record<string, number>];
    l2: [string, string, Record<string, number>];
    l3: [string, string, Record<string, number>];
    major: [string, string, Record<string, number>];
    keystone?: { id: string; name: string; desc: string; effects: Record<string, number> };
  }[] = [
    {
      prefix: 'gx_mom',
      deg: 266,
      rBase: 3240,
      anchor: 'fr_primal_m',
      attr: 'int',
      l1: ['Aether Reservoir', '+55 Max Mana & +16% Max Mana.', { maxMana: 55, maxManaPct: 16 }],
      l2: ['Lucid Clarity', '+6 Mana Regen/sec & +20% Mana Regen Rate.', { manaRegen: 6, manaRegenPct: 20 }],
      l3: ['Ward of Lucidity', '-10% Skill Mana Cost & +14% Max ES.', { manaCostPct: 10, esPct: 14 }],
      major: ['MAJOR: Bastion of Mind', '+90 Max Mana, +24% Mana Regen Rate & 10% of Hit Damage taken from Mana before Life.', { maxMana: 90, manaRegenPct: 24, mindOverMatterPct: 10 }],
      keystone: {
        id: 'ks_mind_over_matter',
        name: 'KEYSTONE: Mind Over Matter',
        desc: '30% of hit damage is taken from Mana before Life, +28% Max Mana & +28% Mana Regen Rate, but -10% Max Life.',
        effects: { mindOverMatterPct: 30, maxManaPct: 28, manaRegenPct: 28, maxLifePct: -10 }
      }
    },
    {
      prefix: 'gx_archmage',
      deg: 254,
      rBase: 3240,
      anchor: 'fr_spellblade_m',
      attr: 'int',
      l1: ['Sapphire Overflow', '+65 Max Mana & +18% Max Mana.', { maxMana: 65, maxManaPct: 18 }],
      l2: ['Mana-Forged Runes', '+18% Active Skill Damage & +5% of Max Mana as Skill Power.', { skillDmgPct: 18, archmageManaPct: 5 }],
      l3: ['Tidal Font', '+6 Mana Regen/sec & +15% Elemental Damage.', { manaRegen: 6, elem: 15 }],
      major: ['MAJOR: Arcane Floodgate', '+110 Max Mana, +24% Active Skill Damage & +8% of Max Mana as Skill Power.', { maxMana: 110, skillDmgPct: 24, archmageManaPct: 8 }],
      keystone: {
        id: 'ks_archmage_crucible',
        name: "KEYSTONE: Archmage's Crucible",
        desc: 'Adds +15% of Max Mana as bonus Active Skill damage, +140 Max Mana & +32% Skill Damage, but Skills cost +30% more Mana!',
        effects: { archmageManaPct: 15, maxMana: 140, skillDmgPct: 32, manaCostPct: -30 }
      }
    },
    {
      prefix: 'gx_caston',
      deg: 282,
      rBase: 3240,
      anchor: 'exp_trigger_1_m',
      attr: 'int',
      l1: ['Trigger Capacitor', '-14% Cast-On Trigger Mana Cost & +16% Trigger Energy Gain.', { castOnManaCostPct: 14, triggerEnergyPct: 16 }],
      l2: ['Feedback Conduit', '+4 Mana on Hit & +16% Trigger Damage.', { manaOnHit: 4, triggerDmgPct: 16 }],
      l3: ['Harmonic Loop', '-8% Skill Mana Cost & +18% Mana Regen Rate.', { manaCostPct: 8, manaRegenPct: 18 }],
      major: ['MAJOR: Perpetual Dynamo', '-22% Cast-On Mana Cost, +25% Trigger Energy Gain, +22% Trigger Damage & +5 Mana on Hit.', { castOnManaCostPct: 22, triggerEnergyPct: 25, triggerDmgPct: 22, manaOnHit: 5 }],
      keystone: {
        id: 'ks_trigger_circuit',
        name: 'KEYSTONE: Trigger-Circuit Mastery',
        desc: '-36% Cast-On Trigger Mana Cost, +32% Trigger Energy Gain, +30% Trigger Damage & +25% Mana Regen, but -14% Armor.',
        effects: { castOnManaCostPct: 36, triggerEnergyPct: 32, triggerDmgPct: 30, manaRegenPct: 25, armorPct: -14 }
      }
    },
    {
      prefix: 'gx_gemlore',
      deg: 300,
      rBase: 3240,
      anchor: 'fr_ailment_m',
      attr: 'hybrid',
      l1: ['Faceted Mastery', '+16% Active Skill Damage & +8% Skill CDR.', { skillDmgPct: 16, cdr: 8 }],
      l2: ['Runic Economy', '-12% Skill Mana Cost & +35 Max Mana.', { manaCostPct: 12, maxMana: 35 }],
      l3: ['Amplified Matrix', '+16% AoE Radius & +18% Elemental Damage.', { aoePct: 16, elem: 18 }],
      major: ['MAJOR: Grand Gemcutter', '+30% Active Skill Damage, +12% Skill CDR & -14% Skill Mana Cost.', { skillDmgPct: 30, cdr: 12, manaCostPct: 14 }],
      keystone: {
        id: 'ks_sovereign_gemlore',
        name: 'KEYSTONE: Sovereign Gem-Lore',
        desc: 'Grants +1 to ALL Active Skill Gem Levels (exponential scaling!), +28% Skill Damage & -14% Skill Mana Cost, but -10% Max Life.',
        effects: { bonusAllSkillLvl: 1, skillDmgPct: 28, manaCostPct: 14, maxLifePct: -10 }
      }
    },
    {
      prefix: 'gx_bloodmana',
      deg: 100,
      rBase: 3240,
      anchor: 'exp_leech_1_m',
      attr: 'hybrid',
      l1: ['Siphoning Edge', '+1.4% Mana Leech & +1.0% Life Leech.', { manaLeech: 1.4, leech: 1.0 }],
      l2: ['Crimson Draft', '+5 Mana on Hit & +10 Mana on Kill.', { manaOnHit: 5, manaOnKill: 10 }],
      l3: ['Thirsting Steel', '-10% Skill Mana Cost & +14% Melee/Proj Damage.', { manaCostPct: 10, meleeDmgPct: 14, projPct: 14 }],
      major: ['MAJOR: Endless Siphon', '+2.4% Mana Leech, +1.8% Life Leech, +6 Mana on Hit & -12% Skill Mana Cost.', { manaLeech: 2.4, leech: 1.8, manaOnHit: 6, manaCostPct: 12 }],
      keystone: {
        id: 'ks_sanguine_conduit',
        name: 'KEYSTONE: Sanguine Conduit',
        desc: '+4.0% Mana Leech, +2.5% Life Leech, +8 Mana on Hit & -18% Skill Mana Cost, but -40% Passive Mana Regen.',
        effects: { manaLeech: 4.0, leech: 2.5, manaOnHit: 8, manaCostPct: 18, manaRegenPct: -40 }
      }
    },
    {
      prefix: 'gx_twohand',
      deg: 164,
      rBase: 3240,
      anchor: 'fr_tectonic_m',
      attr: 'str',
      l1: ['Titan Haft', '+20% Two-Handed Melee Damage & +10% 2H Reach.', { twoHandDmgPct: 20, twoHandReachPct: 10 }],
      l2: ['Crushing Momentum', '+12% 2H Attack Speed & +16% AoE Radius.', { twoHandSpdPct: 12, aoePct: 16 }],
      l3: ['Juggernaut Siphon', '+1.2% Mana Leech & +4 Mana on Hit.', { manaLeech: 1.2, manaOnHit: 4 }],
      major: ['MAJOR: Worldbreaker Technique', '+42% Two-Handed Melee Damage, +16% 2H Speed, +26% AoE & +1.5% Mana Leech.', { twoHandDmgPct: 42, twoHandSpdPct: 16, aoePct: 26, manaLeech: 1.5 }]
    },
    {
      prefix: 'gx_onehand',
      deg: 112,
      rBase: 3240,
      anchor: 'fr_dual_m',
      attr: 'hybrid',
      l1: ['Fencing Tempo', '+18% 1H Blade Damage & +10% Attack Speed.', { oneHandSwordDmg: 18, oneHandSwordSpd: 10 }],
      l2: ['Crescent Flourish', '+22% Crit Damage & +16% Melee Damage.', { critDmg: 22, meleeDmgPct: 16 }],
      l3: ['Duelist Thrift', '-10% Skill Mana Cost & +5 Mana on Hit.', { manaCostPct: 10, manaOnHit: 5 }],
      major: ['MAJOR: Tempest Blademaster', '+36% 1H Blade Damage, +18% Attack Speed, +28% Crit Damage & +6 Mana on Hit.', { oneHandSwordDmg: 36, haste: 18, critDmg: 28, manaOnHit: 6 }]
    },
    {
      prefix: 'gx_xbow',
      deg: 14,
      rBase: 3240,
      anchor: 'exp_xbow_1_m',
      attr: 'dex',
      l1: ['Ratchet Winch', '+24% Crossbow Reload Speed & +16% Projectile Damage.', { reloadSpeed: 24, projPct: 16 }],
      l2: ['Heavy Quarrels', '+1 Arrow/Bolt Pierce & +22% Crit Damage.', { bonusPierce: 1, critDmg: 22 }],
      l3: ['Repeater Siphon', '+4 Mana on Hit & -10% Skill Mana Cost.', { manaOnHit: 4, manaCostPct: 10 }],
      major: ['MAJOR: Siege Arbalest', '+38% Crossbow Reload Speed, +30% Projectile Damage, +2 Pierce & +5 Mana on Hit.', { reloadSpeed: 38, projPct: 30, bonusPierce: 2, manaOnHit: 5 }],
      keystone: {
        id: 'ks_clockwork_repeater',
        name: 'KEYSTONE: Clockwork Repeater',
        desc: '+52% Crossbow Reload Speed, +36% Projectile Damage, +2 Pierce & +6 Mana on Hit, but -8% Move Speed.',
        effects: { reloadSpeed: 52, projPct: 36, bonusPierce: 2, manaOnHit: 6, move: -8 }
      }
    },
    {
      prefix: 'gx_bow',
      deg: 40,
      rBase: 3240,
      anchor: 'fr_ballistics_m',
      attr: 'dex',
      l1: ['Longdraw Tension', '+20% Bow Damage & +14% Bow Attack Speed.', { bowDmgPct: 20, bowSpdPct: 14 }],
      l2: ['Horizon Sight', '+24% Distant Damage & +20% Bow Crit Chance.', { farPct: 24, bowCrit: 20 }],
      l3: ['Quiver Siphon', '+1.2% Mana Leech & +10 Mana on Kill.', { manaLeech: 1.2, manaOnKill: 10 }],
      major: ['MAJOR: Horizon Sovereign', '+38% Bow Damage, +34% Distant Damage, +32% Bow Crit & +1.6% Mana Leech.', { bowDmgPct: 38, farPct: 34, bowCrit: 32, manaLeech: 1.6 }]
    },
    {
      prefix: 'gx_dagger',
      deg: 342,
      rBase: 3240,
      anchor: 'fr_shadow_m',
      attr: 'dex',
      l1: ['Venomous Stiletto', '+26% Poison Damage & +16% Poison Chance.', { poisonPct: 26, poisonChance: 16 }],
      l2: ['Silent Execution', '+24% Crit Damage & +20% Ailment Effect.', { critDmg: 24, ailmentEffectPct: 20 }],
      l3: ['Shadow Well', '+12 Mana on Kill & +18% Evasion Rating.', { manaOnKill: 12, evasionPct: 18 }],
      major: ['MAJOR: Nightshade Sovereign', '+48% Poison Damage, +26% Poison Chance, +44% Crit Damage & +16 Mana on Kill.', { poisonPct: 48, poisonChance: 26, critDmg: 44, manaOnKill: 16 }]
    },
    {
      prefix: 'gx_shield',
      deg: 136,
      rBase: 3240,
      anchor: 'fr_bastion_m',
      attr: 'str',
      l1: ['Spiked Rim', '+24% Shield Armor & +24% Parry Counter Damage.', { shieldArmorPct: 24, parryDmgPct: 24 }],
      l2: ['Steadfast Plate', '+5% Shield Damage Reduction & +16% Max Life.', { shieldDmgReduce: 5, maxLifePct: 16 }],
      l3: ['Bulwark Channel', '+5 Mana on Hit & -10% Skill Mana Cost.', { manaOnHit: 5, manaCostPct: 10 }],
      major: ['MAJOR: Aegis Breaker', '+46% Shield Armor, +8% Shield Damage Reduction, +48% Parry Counter Damage & +6 Mana on Hit.', { shieldArmorPct: 46, shieldDmgReduce: 8, parryDmgPct: 48, manaOnHit: 6 }]
    },
    {
      prefix: 'gx_staff',
      deg: 242,
      rBase: 3240,
      anchor: 'exp_cold_1_m',
      attr: 'int',
      l1: ['Prismatic Spire', '+22% Magic Weapon Damage & +10% Elem Pen.', { magicWepDmgPct: 22, elemPen: 10 }],
      l2: ['Elemental Flux', '+24% Ailment Effect & +18% Elemental Damage.', { ailmentEffectPct: 24, elem: 18 }],
      l3: ['Astral Focus', '+55 Max Mana & +20% Mana Regen Rate.', { maxMana: 55, manaRegenPct: 20 }],
      major: ['MAJOR: Grand Archon Staff', '+42% Magic Weapon Damage, +18% Elem Pen, +36% Ailment Effect & +22% Max Mana.', { magicWepDmgPct: 42, elemPen: 18, ailmentEffectPct: 36, maxManaPct: 22 }]
    },
    {
      prefix: 'gx_sceptre',
      deg: 226,
      rBase: 3240,
      anchor: 'exp_minion_1_m',
      attr: 'int',
      l1: ['Bell-Ringer Pact', '+24% Minion Damage vs Marked & +14% Minion Speed.', { minionMarkedDmgPct: 24, minionSpdPct: 14 }],
      l2: ['Choir Economy', '-12% Skill Mana Cost & +18 Max Essence.', { manaCostPct: 12, essenceFlat: 18 }],
      l3: ['Harmonic Standard', '+16% Aura Effect & +18% Minion Damage.', { auraEffPct: 16, minionDmgPct: 18 }],
      major: ['MAJOR: Shepherd of the Cistern', '+45% Minion Dmg vs Marked, +26% Minion Speed, +24% Aura Effect & -16% Skill Mana Cost.', { minionMarkedDmgPct: 45, minionSpdPct: 26, auraEffPct: 24, manaCostPct: 16 }]
    },
    {
      prefix: 'gx_vault',
      deg: 356,
      rBase: 3240,
      anchor: 'exp_wind_1_m',
      attr: 'dex',
      l1: ['Slipstream Stride', '+18% Dodge Recovery & +10% Move Speed.', { dodgeCd: 18, move: 10 }],
      l2: ['Skybreaker Momentum', '+24% Aerial/Vault Damage & +16% Active Skill Damage.', { airPct: 24, skillDmgPct: 16 }],
      l3: ['Wind-Channeled Breath', '+20% Mana Regen Rate & -10% Skill Mana Cost.', { manaRegenPct: 20, manaCostPct: 10 }],
      major: ['MAJOR: Gale Acrobatics', '+28% Dodge Recovery, +14% Move Speed, +36% Aerial Damage & +24% Mana Regen.', { dodgeCd: 28, move: 14, airPct: 36, manaRegenPct: 24 }],
      keystone: {
        id: 'ks_skybreaker_stride',
        name: 'KEYSTONE: Skybreaker Stride',
        desc: '+34% Dodge Recovery, +18% Move Speed, +50% Vault/Aerial Damage, +26% Skill Damage & +24% Mana Regen, but -15% Armor.',
        effects: { dodgeCd: 34, move: 18, airPct: 50, skillDmgPct: 26, manaRegenPct: 24, armorPct: -15 }
      }
    },
    {
      prefix: 'gx_gunblade_mana',
      deg: 50,
      rBase: 3240,
      anchor: 'cl_gb_aether_cartridge_m',
      attr: 'hybrid',
      l1: ['Aether-Shell Primer', '+22% Chamber Gain Speed & +4 Mana on Hit.', { chamberGainPct: 22, manaOnHit: 4 }],
      l2: ['Twin-Form Cadence', '+18% Melee Damage, +18% Projectile Damage & -10% Skill Mana Cost.', { meleeDmgPct: 18, projPct: 18, manaCostPct: 10 }],
      l3: ['Siphoning Cylinder', '+1.5% Mana Leech & +22% Crit Damage.', { manaLeech: 1.5, critDmg: 22 }],
      major: ['MAJOR: Aether-Shell Ordinance', '+34% Chamber Gain, +26% Melee & Proj Damage, +2.0% Mana Leech & +5 Mana on Hit.', { chamberGainPct: 34, meleeDmgPct: 26, projPct: 26, manaLeech: 2.0, manaOnHit: 5 }],
      keystone: {
        id: 'ks_aether_shell_sovereign',
        name: 'KEYSTONE: Aether-Shell Sovereign',
        desc: '+45% Chamber Gain Speed, +30% Melee & Projectile Damage, +2.4% Mana Leech & +6 Mana on Hit, but -8% All Elemental Res.',
        effects: { chamberGainPct: 45, meleeDmgPct: 30, projPct: 30, manaLeech: 2.4, manaOnHit: 6, resAll: -8 }
      }
    }
  ];

  grandExpansionBranches.forEach((br) => {
    const id1 = `${br.prefix}_1`;
    const id2 = `${br.prefix}_2`;
    const id3 = `${br.prefix}_3`;
    const idM = `${br.prefix}_m`;
    const p1 = polar(br.deg - 4.2, br.rBase);
    const p2 = polar(br.deg, br.rBase + 25);
    const p3 = polar(br.deg + 4.2, br.rBase);
    const pM = polar(br.deg, br.rBase + 150);
    add({ id: id1, name: br.l1[0], kind: 'lesser', attr: br.attr, x: p1.x, y: p1.y, desc: br.l1[1], effects: br.l1[2] });
    add({ id: id2, name: br.l2[0], kind: 'lesser', attr: br.attr, x: p2.x, y: p2.y, desc: br.l2[1], effects: br.l2[2] });
    add({ id: id3, name: br.l3[0], kind: 'lesser', attr: br.attr, x: p3.x, y: p3.y, desc: br.l3[1], effects: br.l3[2] });
    add({ id: idM, name: br.major[0], kind: 'major', attr: br.attr, x: pM.x, y: pM.y, desc: br.major[1], effects: br.major[2] });
    link(br.anchor, id1);
    link(br.anchor, id2);
    link(br.anchor, id3);
    link(id1, idM);
    link(id2, idM);
    link(id3, idM);
    if (br.keystone) {
      const pK = polar(br.deg, br.rBase + 295);
      add({
        id: br.keystone.id,
        name: br.keystone.name,
        kind: 'keystone',
        attr: br.attr,
        x: pK.x,
        y: pK.y,
        desc: br.keystone.desc,
        effects: br.keystone.effects
      });
      link(idM, br.keystone.id);
    }
  });

  /* ============================================================================
     DEDICATED SPELLBLADE DOMAIN (Inner Sanctuary, Fused-Weapon Masteries,
     Spellblade Jewel Socket, 3 Exclusive Keystones & Grand Frontier Branch)
     ============================================================================ */
  // Inner Arcane-Steel Sanctuary directly accessible from Spellblade Origin
  addCluster({
    id: 'cl_sb_origin_weave',
    anchor: 'start_spellblade',
    secondAnchor: 'sp_spellblade_0',
    deg: 162,
    rBase: 268,
    spreadDeg: 7.5,
    attr: 'hybrid',
    lesserA: { name: 'Spellweave Conduit', desc: '+16% Spellweave Gain Speed & +10% Elemental Damage', effects: { spellweaveGainPct: 16, elem: 10 } },
    lesserB: { name: 'Runeforged Edge', desc: '+12% Melee Damage & +4 Mana on Hit', effects: { meleeDmgPct: 12, manaOnHit: 4 } },
    major: { name: 'MAJOR: Twin-Crucible Disciple', desc: '+26% Spellweave Gain, +18% Melee & Elemental Damage, +30 Flat ES & +5 Mana on Hit', effects: { spellweaveGainPct: 26, meleeDmgPct: 18, elem: 18, maxES: 30, manaOnHit: 5 } }
  });

  addCluster({
    id: 'cl_sb_swift_weave',
    anchor: 'sp_spellblade_1',
    deg: 164,
    rBase: 465,
    spreadDeg: 6.5,
    attr: 'hybrid',
    lesserA: { name: 'Wandblade Cadence', desc: '+10% Attack Speed & +14% One-Handed & Wandblade Damage', effects: { haste: 10, oneHandSwordDmg: 14, elem: 10 } },
    lesserB: { name: 'Tomeblade Script', desc: '+14% Active Skill Damage & +10% Skill CDR', effects: { skillDmgPct: 14, cdr: 10 } },
    lesserC: { name: 'Arcane Riposte', desc: '+16% Crit Chance & +20% Crit Damage', effects: { crit: 16, critDmg: 20 } },
    major: { name: 'MAJOR: Grand Wand & Tome Virtuoso', desc: '+16% Attack Speed, +26% Melee & Elemental Damage, +18% Skill CDR & +28% Crit Damage', effects: { haste: 16, meleeDmgPct: 26, elem: 26, cdr: 18, critDmg: 28 } }
  });

  addCluster({
    id: 'cl_sb_heavy_arcana',
    anchor: 'sp_spellblade_1',
    deg: 181,
    rBase: 475,
    spreadDeg: 6.5,
    attr: 'hybrid',
    lesserA: { name: 'Staffblade Reach', desc: '+18% Two-Handed & Staffblade Damage & +14% AoE Radius', effects: { twoHandDmgPct: 18, aoePct: 14 } },
    lesserB: { name: 'Catalyst Reactor', desc: '+18% Elemental Damage & +20% Spellweave Gain Speed', effects: { elem: 18, spellweaveGainPct: 20 } },
    lesserC: { name: 'Impact Siphon', desc: '+28 Armor, +45 Flat ES & +1.2% Life Leech', effects: { armor: 28, maxES: 45, leech: 1.2 } },
    major: { name: 'MAJOR: Sovereign Catalyst & Staffblade', desc: '+34% Two-Handed & Elemental Damage, +26% AoE Radius, +28% Spellweave Gain & +14% Elem Pen', effects: { twoHandDmgPct: 34, elem: 34, aoePct: 26, spellweaveGainPct: 28, elemPen: 14 } }
  });

  // Spellblade Jewel Socket
  const pSbJewel = polar(172, 510);
  add({
    id: 'jewel_spellblade',
    name: 'Spellblade Jewel Socket',
    kind: 'jewel',
    attr: 'hybrid',
    x: pSbJewel.x,
    y: pSbJewel.y,
    desc: 'Socket a Jewel here to amplify Spellweave, Runeforged defenses, and hybrid STR/INT nodes.',
    effects: { str: 5, int: 5, spellweaveGainPct: 10 }
  });
  link('sp_spellblade_1', 'jewel_spellblade');
  link('jewel_spellblade', 'sp_spellblade_2');

  addCluster({
    id: 'cl_sb_runeforge_aegis',
    anchor: 'sp_spellblade_2',
    deg: 183,
    rBase: 655,
    spreadDeg: 5.5,
    attr: 'hybrid',
    lesserA: { name: 'Sigil Ward', desc: '+22% Max Energy Shield & +20% ES Recharge Rate', effects: { esPct: 22, esRechargePct: 20 } },
    lesserB: { name: 'Tempered Mail', desc: '+24% Armor & +10% All Elemental Res', effects: { armorPct: 24, resAll: 10 } },
    major: { name: 'MAJOR: Battlemage Citadel', desc: '+34% Max ES, +34% Armor, +28% ES Recharge & +6% Damage Reduction', effects: { esPct: 34, armorPct: 34, esRechargePct: 28, dmgReduce: 6 } }
  });

  addCluster({
    id: 'cl_sb_prism_strike',
    anchor: 'sp_spellblade_3',
    deg: 164,
    rBase: 845,
    spreadDeg: 5.5,
    attr: 'hybrid',
    lesserA: { name: 'Prismatic Fuller', desc: '+12% Elemental Penetration & +18% Elemental Damage', effects: { elemPen: 12, elem: 18 } },
    lesserB: { name: 'Spellstrike Cleave', desc: '+20% Melee Damage & +18% Active Skill Damage', effects: { meleeDmgPct: 20, skillDmgPct: 18 } },
    lesserC: { name: 'Triune Ailments', desc: '+20% Ailment Effect & +16% Burn/Chill/Shock Power', effects: { ailmentEffectPct: 20, burnPct: 16, chillBonus: 16 } },
    major: { name: 'MAJOR: Prismatic Spellstrike', desc: '+20% Elemental Penetration, +32% Elemental & Melee Damage & +28% Active Skill Damage', effects: { elemPen: 20, elem: 32, meleeDmgPct: 32, skillDmgPct: 28 } }
  });

  addCluster({
    id: 'cl_sb_chrono_tempo',
    anchor: 'sp_spellblade_4',
    deg: 179,
    rBase: 1030,
    spreadDeg: 5.0,
    attr: 'hybrid',
    lesserA: { name: 'Hasted Casting', desc: '+14% Skill CDR & +10% Attack Speed', effects: { cdr: 14, haste: 10 } },
    lesserB: { name: 'Critical Confluence', desc: '+35% Crit Chance & +26% Crit Damage', effects: { crit: 35, critDmg: 26 } },
    major: { name: 'MAJOR: Chrono-Weave Tempo', desc: '+22% Skill CDR, +16% Attack Speed, +45% Crit Chance, +36% Crit Damage & +12% Double-Hit', effects: { cdr: 22, haste: 16, crit: 45, critDmg: 36, doubleHitChance: 12 } }
  });

  addCluster({
    id: 'cl_sb_aether_siphon',
    anchor: 'sp_spellblade_5',
    deg: 166,
    rBase: 1210,
    spreadDeg: 5.0,
    attr: 'hybrid',
    lesserA: { name: 'Aether Leech', desc: '+1.8% Mana Leech & +6 Mana on Hit', effects: { manaLeech: 1.8, manaOnHit: 6 } },
    lesserB: { name: 'Overcharged Weave', desc: '+28% Spellweave Gain Speed & -12% Skill Mana Cost', effects: { spellweaveGainPct: 28, manaCostPct: 12 } },
    major: { name: 'MAJOR: Endless Spell-Engine', desc: '+2.5% Mana Leech, +8 Mana on Hit, +36% Spellweave Gain & +25% Active Skill Damage', effects: { manaLeech: 2.5, manaOnHit: 8, spellweaveGainPct: 36, skillDmgPct: 25 } }
  });

  // 3 Exclusive Spellblade Keystones
  const pKsSb1 = polar(172, 920);
  add({
    id: 'ks_spellweave_singularity',
    name: 'KEYSTONE: Spellweave Singularity',
    kind: 'keystone',
    attr: 'hybrid',
    x: pKsSb1.x,
    y: pKsSb1.y,
    desc: '+2 Max Spellweave Stacks, +40% Spellweave Gain, +30% AoE & Full-Spellweave Surges deal +55% MORE Damage, but -15% Base Attack Speed.',
    effects: { spellweaveOvercharge: 1, spellweaveGainPct: 40, aoePct: 30, elem: 28, haste: -15 }
  });
  link('cl_sb_prism_strike_m', 'ks_spellweave_singularity');
  link('sp_spellblade_4', 'ks_spellweave_singularity');

  const pKsSb2 = polar(186, 785);
  add({
    id: 'ks_battlemage_aegis',
    name: 'KEYSTONE: Runeforged Aegis',
    kind: 'keystone',
    attr: 'hybrid',
    x: pKsSb2.x,
    y: pKsSb2.y,
    desc: 'Spellweave Surges restore 12% Max ES & grant +15% Damage Reduction for 3s; +30% Max ES, +24% Armor & +30% ES Recharge, but -12% Max Life.',
    effects: { runeforgedAegis: 1, esPct: 30, armorPct: 24, esRechargePct: 30, maxLifePct: -12 }
  });
  link('cl_sb_runeforge_aegis_m', 'ks_battlemage_aegis');

  const pKsSb3 = polar(171, 1485);
  add({
    id: 'ks_arcane_blade_unity',
    name: 'KEYSTONE: Arcane-Blade Unity',
    kind: 'keystone',
    attr: 'hybrid',
    x: pKsSb3.x,
    y: pKsSb3.y,
    desc: '50% of Elemental Damage increases also apply to Melee Weapon Damage, and 50% of Melee Damage increases also apply to Active Skill & Elemental Damage! +25% Spellweave Gain & +18% Elem Pen, but -8% All Elem Res.',
    effects: { bladeSpellConvergence: 1, spellweaveGainPct: 25, elemPen: 18, resAll: -8 }
  });
  link('cl_sb_aether_siphon_m', 'ks_arcane_blade_unity');
  link('sp_spellblade_7', 'ks_arcane_blade_unity');

  // Expand the entire web generously outward by 1.44x so every class sector and constellation has crisp, uncluttered breathing room
  const EXPAND_SCALE = 1.44;
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].x *= EXPAND_SCALE;
    nodes[i].y *= EXPAND_SCALE;
  }

  // Deterministic overlap-resolution pass: enforces 78px clearance across 120 passes so ZERO nodes touch or overlap anywhere!
  const minNodeDist = 78;
  const minDistSq = minNodeDist * minNodeDist;
  for (let pass = 0; pass < 120; pass++) {
    let movedAny = false;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < minDistSq) {
          const dist = Math.sqrt(dSq);
          const overlap = minNodeDist - dist + 0.6;
          let ux = 1;
          let uy = 0;
          if (dist > 0.001) {
            ux = dx / dist;
            uy = dy / dist;
          } else {
            const ang = ((i * 73 + j * 37) % 360) * (Math.PI / 180);
            ux = Math.cos(ang);
            uy = Math.sin(ang);
          }
          const aPinned = a.kind === 'start';
          const bPinned = b.kind === 'start';
          if (aPinned && !bPinned) {
            b.x += ux * overlap;
            b.y += uy * overlap;
          } else if (bPinned && !aPinned) {
            a.x -= ux * overlap;
            a.y -= uy * overlap;
          } else if (!aPinned && !bPinned) {
            const half = overlap * 0.5;
            a.x -= ux * half;
            a.y -= uy * half;
            b.x += ux * half;
            b.y += uy * half;
          }
          movedAny = true;
        }
      }
    }
    if (!movedAny) break;
  }
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].x = Math.round(nodes[i].x);
    nodes[i].y = Math.round(nodes[i].y);
  }

  return { nodes, byId, edges, adj };
}

export const SKILL_WEB: SkillWebData = buildWeb();

export function startNodeForClass(cls: string): string {
  if (cls === 'ranger') return 'start_ranger';
  if (cls === 'mage') return 'start_mage';
  if (cls === 'summoner') return 'start_summoner';
  if (cls === 'thief') return 'start_thief';
  if (cls === 'gunblade') return 'start_gunblade';
  if (cls === 'spellblade') return 'start_spellblade';
  return 'start_melee';
}

export function canAllocateNode(
  tree: Record<string, number>,
  nodeId: string,
  cls: string,
  extraUnlockIds?: Set<string>
): boolean {
  if (tree[nodeId]) return false;
  const start = startNodeForClass(cls);
  if (nodeId === start) return true;
  if (extraUnlockIds && extraUnlockIds.has(nodeId)) return true;
  const neighbors = SKILL_WEB.adj[nodeId] || [];
  return neighbors.some((nb) => !!tree[nb]);
}

export function canRefundNode(
  tree: Record<string, number>,
  nodeId: string,
  cls: string,
  extraUnlockIds?: Set<string>
): boolean {
  const start = startNodeForClass(cls);
  if (nodeId === start || !tree[nodeId]) return false;
  const allocated = Object.keys(tree).filter((k) => tree[k] > 0 && k !== nodeId && SKILL_WEB.byId[k]);
  if (!allocated.length) return true;
  const seen: Record<string, boolean> = {};
  const queue: string[] = [];
  if (tree[start]) {
    seen[start] = true;
    queue.push(start);
  }
  if (extraUnlockIds) {
    allocated.forEach((k) => {
      if (extraUnlockIds.has(k) && !seen[k]) {
        seen[k] = true;
        queue.push(k);
      }
    });
  }
  while (queue.length) {
    const cur = queue.shift()!;
    const nbs = SKILL_WEB.adj[cur] || [];
    for (let i = 0; i < nbs.length; i++) {
      const nb = nbs[i];
      if (!seen[nb] && nb !== nodeId && tree[nb] > 0) {
        seen[nb] = true;
        queue.push(nb);
      }
    }
  }
  return allocated.every((k) => !!seen[k]);
}

export function shortestPathToNode(tree: Record<string, number>, targetId: string, cls: string): string[] | null {
  if (!SKILL_WEB.byId[targetId] || tree[targetId]) return null;
  const start = startNodeForClass(cls);
  const roots = Object.keys(tree).filter((k) => tree[k] > 0 && SKILL_WEB.byId[k]);
  if (!roots.length) roots.push(start);

  const visited: Record<string, boolean> = {};
  const parent: Record<string, string | null> = {};
  const queue: string[] = [];

  roots.forEach((r) => {
    visited[r] = true;
    parent[r] = null;
    queue.push(r);
  });

  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === targetId) {
      const path: string[] = [];
      let p: string | null = targetId;
      while (p && !tree[p]) {
        path.unshift(p);
        p = parent[p] || null;
      }
      return path;
    }
    const nbs = SKILL_WEB.adj[cur] || [];
    for (let i = 0; i < nbs.length; i++) {
      const nb = nbs[i];
      if (!visited[nb]) {
        visited[nb] = true;
        parent[nb] = cur;
        queue.push(nb);
      }
    }
  }
  return null;
}
