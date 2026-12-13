/**
 * Gear & Grave — Destiny-Style Item Power, Power-Gated Attenuation,
 * Post-100 Endgame Directive ("Next / Why / Then"), Activity Guide & Gear Guide.
 */

import { prestigeXpNeed } from './astrolabeAndPrestige';

export interface HeroPowerBreakdown {
  power: number;
  gearAvg: number;
  weaponPower: number;
  armorAvg: number;
  prestigeBonus: number;
  gemBonus: number;
  relicBonus: number;
  extraRingBonus: number;
  isTwoHand: boolean;
  equippedRings: number;
  emptySlots: number;
  emptySlotLabels: string[];
  lowestSlot: { slot: string; label: string; power: number } | null;
  lowestEquippedSlot: { slot: string; label: string; power: number } | null;
}

export interface ActivityPowerSpec {
  id: string;
  label: string;
  recommendedPower: number;
  rewardsUpToPower: number;
  rewardsSummary: string;
  unlocksSummary: string;
}

export interface PowerDeltaResult {
  playerPower: number;
  activityPower: number;
  ratio: number;
  damageMult: number;
  takenMult: number;
  dmgPctDelta: number;
  takenPctDelta: number;
  label: string;
  color: string;
  tier: 'over' | 'at' | 'slight_under' | 'under';
}

export interface EndgameDirective {
  badge: string;
  next: string;
  why: string;
  then: string;
  reqPower: number;
  playerPower: number;
  actionId: 'depths' | 'blacksmith' | 'pinnacle' | 'astrolabe' | 'gems' | 'reliquary' | 'cistern' | 'prestige';
  actionLabel: string;
}

export interface ActivityGuideRow {
  activity: string;
  youGet: string;
  pushWhen: string;
  reqPower: string;
  rewardsUpTo: string;
}

export interface PrestigeMeterInfo {
  unlocked: boolean;
  prestige: number;
  badgeText: string;
  xp: number;
  needXp: number;
  pct: number;
  nextMilestone: number;
  nextUnlockText: string;
  unspentPts: number;
}

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Computes a single transparent Item Power score for any equippable gear item.
 * Scales smoothly from Lv 1 (~25) -> Lv 100 (~350-430) -> Prestige/Enhanced Endgame (~450-620+).
 */
export function computeItemPower(it: any): number {
  if (!it || typeof it !== 'object') return 0;
  const rawIlvl = Math.max(1, Number(it.ilvl || it.req || 1));
  const baseLv = Math.min(100, rawIlvl);
  const prestigeIlvl = Math.max(0, rawIlvl - 100);

  // Lv 1 => 25, Lv 50 => 190, Lv 100 => 360; Prestige iLvl adds smooth +1.15/pt (soft-capped gently past +180)
  const levelScore = 25 + ((baseLv - 1) / 99) * 335;
  const prestScore =
    prestigeIlvl <= 120
      ? prestigeIlvl * 1.15
      : 120 * 1.15 + Math.sqrt(prestigeIlvl - 120) * 14;

  const rar = Math.max(1, Number(it.rar || 1));
  const rarBonus =
    rar >= 5 ? 42 : rar === 4 ? 28 : rar === 3 ? 18 : rar === 2 ? 8 : 0;

  const setBonus = it.setId ? 10 : 0;
  const enhLvl = clamp(Math.floor(Number(it.enhance || 0)), 0, 15);
  const enhBonus = enhLvl * 4;
  const brandBonus = it.brand && it.brand.attuned ? 12 : 0;
  const corruptBonus = it.corrupted ? 6 : 0;

  return Math.max(1, Math.round(levelScore + prestScore + rarBonus + setBonus + enhBonus + brandBonus + corruptBonus));
}

const SLOT_LABELS: Record<string, string> = {
  main: 'Weapon',
  off: 'Off-Hand',
  helm: 'Helm',
  armor: 'Chest',
  chest: 'Chest',
  gloves: 'Gloves',
  greaves: 'Greaves',
  boots: 'Boots',
  belt: 'Belt',
  amulet: 'Amulet',
  ring1: 'Ring 1',
  ring2: 'Ring 2'
};

const KNOWN_TWO_HAND_BASES = new Set([
  'longsword',
  'greatsword',
  'greataxe',
  'hammer',
  'warhammer',
  'heavybow',
  'crossbow',
  'staff',
  'yamato',
  'halberd',
  'scythe',
  'spear',
  'claymore'
]);

/**
 * Computes the character's authoritative Destiny-style Power score:
 *   Power = weighted avg of equipped Item Power (Weapon weighted highest; 2H covers off-hand)
 *         + Prestige contribution
 *         + Legendary Gem Resonance, Extra Ring & Relic budget (small, meaningful)
 */
export function computeHeroPower(hero: any, st?: any): HeroPowerBreakdown {
  if (!hero) {
    return {
      power: 0,
      gearAvg: 0,
      weaponPower: 0,
      armorAvg: 0,
      prestigeBonus: 0,
      gemBonus: 0,
      relicBonus: 0,
      extraRingBonus: 0,
      isTwoHand: false,
      equippedRings: 0,
      emptySlots: 11,
      emptySlotLabels: [],
      lowestSlot: null,
      lowestEquippedSlot: null
    };
  }
  const gear = hero.gear || {};
  const mainItem = gear.main || null;
  const isTwoHand =
    typeof st?.isTwoHand === 'boolean'
      ? st.isTwoHand
      : Boolean(
          mainItem &&
            (mainItem.twoHand ||
              mainItem.two ||
              KNOWN_TWO_HAND_BASES.has(String(mainItem.base || '')) ||
              mainItem.u === 'yamato') &&
            mainItem.u !== 'shotgun_onehand'
        );

  // Core non-ring slots: note Chestpiece is stored under `gear.armor` (with `gear.chest` fallback)
  const coreWeights: [string, number][] = isTwoHand
    ? [
        ['main', 3.6],
        ['armor', 1.3],
        ['helm', 1.0],
        ['gloves', 1.0],
        ['greaves', 1.0],
        ['boots', 1.0],
        ['belt', 0.75],
        ['amulet', 0.75]
      ]
    : [
        ['main', 2.5],
        ['off', 1.1],
        ['armor', 1.3],
        ['helm', 1.0],
        ['gloves', 1.0],
        ['greaves', 1.0],
        ['boots', 1.0],
        ['belt', 0.75],
        ['amulet', 0.75]
      ];

  let weightedSum = 0;
  let totalWeight = 0;
  let armorSum = 0;
  let armorCount = 0;
  let emptySlots = 0;
  const emptySlotLabels: string[] = [];
  let lowestSlot: { slot: string; label: string; power: number } | null = null;
  let lowestEquippedSlot: { slot: string; label: string; power: number } | null = null;
  const weaponPower = computeItemPower(mainItem);

  for (let i = 0; i < coreWeights.length; i++) {
    const [slot, w] = coreWeights[i];
    const it = slot === 'armor' ? gear.armor || gear.chest || null : gear[slot] || null;
    const label = SLOT_LABELS[slot] || slot;
    const p = computeItemPower(it);
    if (!it) {
      emptySlots++;
      emptySlotLabels.push(label);
    } else if (!lowestEquippedSlot || p < lowestEquippedSlot.power) {
      lowestEquippedSlot = { slot, label, power: p };
    }
    weightedSum += p * w;
    totalWeight += w;
    if (slot === 'helm' || slot === 'armor' || slot === 'gloves' || slot === 'greaves' || slot === 'boots') {
      armorSum += p;
      armorCount++;
    }
    if (!lowestSlot || p < lowestSlot.power) {
      lowestSlot = { slot, label, power: p };
    }
  }

  // Evaluate ALL 10 ring slots (ring1..ring10) so wearing rings in any slot counts properly!
  const eqRings: { slot: string; power: number }[] = [];
  for (let ri = 1; ri <= 10; ri++) {
    const rk = `ring${ri}`;
    const rIt = gear[rk];
    if (rIt) {
      eqRings.push({ slot: rk, power: computeItemPower(rIt) });
    }
  }
  eqRings.sort((a, b) => b.power - a.power);

  // Two primary ring slots carry core weight; extra rings (R3..R10) contribute a gentle mastery bonus
  for (let coreR = 0; coreR < 2; coreR++) {
    const ringEntry = eqRings[coreR] || null;
    const rPower = ringEntry ? ringEntry.power : 0;
    const rLabel = coreR === 0 ? 'Ring 1' : 'Ring 2';
    const rSlot = ringEntry ? ringEntry.slot : `ring${coreR + 1}`;
    weightedSum += rPower * 0.75;
    totalWeight += 0.75;
    if (!ringEntry) {
      emptySlots++;
      emptySlotLabels.push(rLabel);
    } else if (!lowestEquippedSlot || rPower < lowestEquippedSlot.power) {
      lowestEquippedSlot = { slot: rSlot, label: rLabel, power: rPower };
    }
    if (!lowestSlot || rPower < lowestSlot.power) {
      lowestSlot = { slot: rSlot, label: rLabel, power: rPower };
    }
  }

  const extraRingCount = Math.max(0, eqRings.length - 2);
  const extraRingBonus = Math.min(18, Math.round(extraRingCount * 2.25));

  const gearAvg = totalWeight > 0 ? weightedSum / totalWeight : 0;
  const armorAvg = armorCount > 0 ? armorSum / armorCount : 0;

  const prestige = Math.max(0, Math.floor(Number(hero.prestige || 0)));
  const prestigeBonus = Math.round(prestige <= 40 ? prestige * 2.0 : 80 + Math.sqrt(prestige - 40) * 12);

  const resonance = Math.max(0, Number(st?.gemStats?.totalResonance || 0));
  const gemBonus = Math.min(54, Math.round(resonance * 0.045));

  const rqRelics = Array.isArray(hero.reliquary?.relics) ? hero.reliquary.relics.length : 0;
  const soulRelics = Array.isArray(hero.soulRelics) ? hero.soulRelics.filter(Boolean).length : 0;
  const relicBonus = Math.min(34, rqRelics * 6 + soulRelics * 3);

  const power = Math.max(1, Math.round(gearAvg + prestigeBonus + gemBonus + relicBonus + extraRingBonus));

  return {
    power,
    gearAvg: Math.round(gearAvg),
    weaponPower,
    armorAvg: Math.round(armorAvg),
    prestigeBonus,
    gemBonus,
    relicBonus,
    extraRingBonus,
    isTwoHand,
    equippedRings: eqRings.length,
    emptySlots,
    emptySlotLabels,
    lowestSlot,
    lowestEquippedSlot
  };
}

/** Recommended Activity Power for standard Campaign / Endless Depths (Depth 1..100+). */
export function getDepthActivityPower(depth: number): ActivityPowerSpec {
  const d = Math.max(1, Math.round(depth || 1));
  const rec =
    d <= 20
      ? Math.round(25 + ((d - 1) / 19) * 335)
      : Math.round(360 + (d - 20) * 6.5);
  const rewardsUpTo = rec + (d >= 20 ? 45 : 32);
  return {
    id: `depth_${d}`,
    label: `Depth ${d}`,
    recommendedPower: rec,
    rewardsUpToPower: rewardsUpTo,
    rewardsSummary: d >= 20 ? 'High-iLvl bases, Craft Orbs, Astrolabes, Set pieces' : 'Higher-iLvl gear bases, Gold & Crafting Orbs',
    unlocksSummary: d < 20 ? 'Next Campaign Act & higher iLvl floor' : 'Higher item-level base floor & Pinnacle Key drops'
  };
}

/** Iconic advertised uniques per Pinnacle Boss (so players know WHY to farm each boss). */
export const PINNACLE_ADVERTISED_UNIQUES: Record<string, string[]> = {
  warden_of_echoes: ['Chrono-Glass Halberd', 'Warden’s Riposte'],
  cinder_monarch: ['Pyrebrand Greatsword', 'Crown of Dying Embers'],
  abyssal_sovereign: ['Tidebreaker Anchor', 'Abyssal Sovereign Mantle'],
  clockwork_archon: ['Chrono-Weave Sceptre', 'Glassblade of the Lensmaker'],
  hollow_seraph: ['Seraphic Halo Greaves', 'Eclipse Singularity Core']
};

/** Recommended Activity Power for Pinnacle Bosses (5 bosses, scaling with Tier). */
export function getPinnacleActivityPower(pbId: string, tier = 1): ActivityPowerSpec {
  const order = ['warden_of_echoes', 'cinder_monarch', 'abyssal_sovereign', 'clockwork_archon', 'hollow_seraph'];
  const idx = Math.max(0, order.indexOf(pbId));
  const t = Math.max(1, Math.floor(tier || 1));
  const rec = 385 + idx * 18 + (t - 1) * 28;
  const uniques = PINNACLE_ADVERTISED_UNIQUES[pbId] || ['Pinnacle Boss Uniques'];
  return {
    id: `pinnacle_${pbId}_t${t}`,
    label: `Pinnacle T${t}`,
    recommendedPower: rec,
    rewardsUpToPower: rec + 45,
    rewardsSummary: `${uniques.join(', ')}, Reliquary Seal Keys, Prestige XP`,
    unlocksSummary: `Pinnacle Tier ${t + 1}, Pinnacle Bloodline & Cistern Seal Keys`
  };
}

/** Recommended Activity Power for an Astrolabe Map item or tier. */
export function getAstrolabeActivityPower(ast: { areaLvl?: number; prestigeLvl?: number; mods?: any[]; unique?: boolean } | null, tier = 1): ActivityPowerSpec {
  const areaLvl = Math.max(80, Number(ast?.areaLvl || 80 + tier * 2));
  const pLvl = Math.max(0, Number(ast?.prestigeLvl || 0));
  const modCount = Array.isArray(ast?.mods) ? ast!.mods.length : Math.min(6, tier);
  const rec = Math.round(370 + Math.max(0, areaLvl - 80) * 1.4 + pLvl * 1.6 + modCount * 5 + (ast?.unique ? 18 : 0));
  return {
    id: `astrolabe_t${tier}`,
    label: `Astrolabe T${tier}`,
    recommendedPower: rec,
    rewardsUpToPower: rec + 55,
    rewardsSummary: 'High-iLvl Bases, Crafting Vows, Legendary Gems, Prestige XP',
    unlocksSummary: 'Higher Astrolabe tiers, Shared Co-op Maps & Brand Flux'
  };
}

/** Recommended Activity Power for the Abyssal Spire Endless Tower. */
export function getSpireActivityPower(floor: number): ActivityPowerSpec {
  const f = Math.max(1, Math.floor(floor || 1));
  const rec = 385 + (f - 1) * 11;
  return {
    id: `spire_f${f}`,
    label: `Abyssal Spire F${f}`,
    recommendedPower: rec,
    rewardsUpToPower: rec + 40,
    rewardsSummary: 'Escalating Currency, Legendary Gems, Seal Keys & Prestige XP',
    unlocksSummary: 'Higher Spire floors & Endless Leaderboards'
  };
}

/** Recommended Activity Power for The Reliquary of Echoes 5-Boss Ladder. */
export function getReliquaryActivityPower(bossIdx: number): ActivityPowerSpec {
  const idx = clamp(Math.floor(bossIdx || 0), 0, 4);
  const rec = 430 + idx * 22;
  return {
    id: `reliquary_${idx}`,
    label: `Reliquary Boss ${idx + 1}/5`,
    recommendedPower: rec,
    rewardsUpToPower: rec + 50,
    rewardsSummary: 'Exclusive Reliquary Relic, Legendary Gem, Set Piece, Brand Flux',
    unlocksSummary: idx < 4 ? `Next Reliquary Gate (${idx + 2}/5)` : 'Peak Reliquary Mastery & Titles'
  };
}

/** Recommended Activity Power for The Cistern Reliquary 6-Stage Raid. */
export function getCisternRaidPower(practice = false): ActivityPowerSpec {
  const rec = practice ? 425 : 480;
  return {
    id: practice ? 'cistern_practice' : 'cistern_raid',
    label: practice ? 'Cistern Reliquary (Practice)' : 'The Cistern Reliquary',
    recommendedPower: rec,
    rewardsUpToPower: practice ? 440 : 560,
    rewardsSummary: practice
      ? 'Mechanics Practice (Reduced Loot · 0 Seal Key Cost)'
      : 'Raid Chase Uniques, iLvl 100(P) Raid Sets, 2 Legendary Gems, Weapon Brands & Titles',
    unlocksSummary: 'Vault of Echoes, Raid Triumphs & Secret 6th Symbol Mastery'
  };
}

/**
 * Destiny-style Power ratio & Damage Dealt / Damage Taken multipliers.
 * - Under-level (r < 1): deals meaningfully less damage (down to 0.35x) and takes harder hits (up to 1.85x).
 * - At-level (r == 1): 1.00x dealt, 1.00x taken.
 * - Over-level (r > 1): smooth soft bonus up to +35% dealt / -18% taken, then flattens (never infinite).
 */
export function calcPowerDelta(playerPower: number, activityPower: number): PowerDeltaResult {
  const p = Math.max(1, Math.round(playerPower || 1));
  const a = Math.max(1, Math.round(activityPower || 1));
  const r = p / a;

  let damageMult = 1.0;
  let takenMult = 1.0;

  if (r < 1) {
    // Under-level hurts clearly; 437 vs 480 (~0.91) => ~0.91x (-9% dmg), far under => 0.35x floor
    const t = Math.pow(clamp(r, 0, 1), 1.35);
    damageMult = lerp(0.35, 1.0, t);
    takenMult = 1.0 + 0.85 * Math.pow(1 - clamp(r, 0, 1), 1.15);
  } else {
    // Soft over-level ceiling (+35% dealt max, -18% taken max)
    const over = r - 1;
    damageMult = 1.0 + 0.35 * (1 - 1 / (1 + over * 2.0));
    takenMult = 1.0 - 0.18 * (1 - 1 / (1 + over * 1.8));
  }

  const dmgPctDelta = Math.round((damageMult - 1) * 100);
  const takenPctDelta = Math.round((takenMult - 1) * 100);

  let tier: PowerDeltaResult['tier'] = 'at';
  let color = '#54d17a';
  let label = 'At Power';

  if (dmgPctDelta <= -15) {
    tier = 'under';
    color = '#ff5d6c';
    label = `${dmgPctDelta}% dmg · +${takenPctDelta}% taken`;
  } else if (dmgPctDelta < -2) {
    tier = 'slight_under';
    color = '#fbbf24';
    label = `${dmgPctDelta}% dmg`;
  } else if (dmgPctDelta >= 4) {
    tier = 'over';
    color = '#38bdf8';
    label = `+${dmgPctDelta}% dmg`;
  }

  return {
    playerPower: p,
    activityPower: a,
    ratio: r,
    damageMult,
    takenMult,
    dmgPctDelta,
    takenPctDelta,
    label,
    color,
    tier
  };
}

/** Always-visible post-100 Prestige progress bar & next unlock description. */
export function getPrestigeMeterInfo(hero: any, save: any): PrestigeMeterInfo {
  const lvl = Math.max(1, Math.floor(Number(hero?.lvl || 1)));
  const prestige = Math.max(0, Math.floor(Number(hero?.prestige || 0)));
  const xp = Math.max(0, Math.floor(Number(hero?.prestigeXp || 0)));
  const needXp = Math.max(1, prestigeXpNeed(prestige));
  const pct = lvl >= 100 ? clamp(Math.round((xp / needXp) * 100), 0, 100) : 0;
  const allocated = Object.values(hero?.prestigeStats || {}).reduce((s: number, v: any) => s + Number(v || 0), 0);
  const unspentPts = Math.max(0, prestige - allocated);

  const pinnacleClears = Object.keys(save?.pinnacleCleared || {}).filter((k) => save.pinnacleCleared[k]).length;
  const nextMilestone = prestige < 5 ? 5 : prestige < 10 ? 10 : Math.ceil((prestige + 1) / 5) * 5;
  const ptsNeeded = Math.max(1, nextMilestone - prestige);
  const pinHint =
    pinnacleClears < 5
      ? `Clear ${Math.min(2, 5 - pinnacleClears)} more Pinnacle${5 - pinnacleClears === 1 ? '' : 's'} or Astrolabes`
      : 'Farm Astrolabes, Spire & Cistern Raid';

  const nextUnlockText =
    lvl < 100
      ? `Prestige unlocks at Lv 100 (${100 - lvl} lvls to go)`
      : `P${nextMilestone} in ${ptsNeeded} pt${ptsNeeded === 1 ? '' : 's'} (+${ptsNeeded * 2} Power) — ${pinHint}`;

  return {
    unlocked: lvl >= 100,
    prestige,
    badgeText: lvl >= 100 ? `Lv 100 · P${prestige}` : `Lv ${lvl}`,
    xp,
    needXp,
    pct,
    nextMilestone,
    nextUnlockText,
    unspentPts
  };
}

const PINNACLE_ORDER: { id: string; name: string }[] = [
  { id: 'warden_of_echoes', name: 'Warden of Echoes' },
  { id: 'cinder_monarch', name: 'Cinder Monarch' },
  { id: 'abyssal_sovereign', name: 'Abyssal Sovereign' },
  { id: 'clockwork_archon', name: 'Clockwork Archon' },
  { id: 'hollow_seraph', name: 'Hollow Seraph' }
];

/**
 * Single crisp, fully adaptive "Where Now?" Endgame Directive card (Next / Why / Then).
 * Reads real equipped slots (including `armor` chest, 2H off-hand coverage, and 10 ring slots),
 * resistances, weakest equipped slot, Prestige, Gems, Pinnacle clears, Seal Keys, and Raid clears.
 */
export function computeEndgameDirective(hero: any, save: any, st?: any): EndgameDirective {
  const pw = computeHeroPower(hero, st);
  const lvl = Math.max(1, Math.floor(Number(hero?.lvl || 1)));
  const deep = Math.max(1, Math.floor(Number(hero?.deep || 1)));
  const prestige = Math.max(0, Math.floor(Number(hero?.prestige || 0)));
  const pMeter = getPrestigeMeterInfo(hero, save);
  const pinCleared = save?.pinnacleCleared || {};
  const pinCount = PINNACLE_ORDER.filter((p) => Boolean(pinCleared[p.id])).length;
  const nextUnclearedPin = PINNACLE_ORDER.find((p) => !pinCleared[p.id]) || null;
  const sealKeys = Math.max(0, Number(hero?.reliquary?.sealKeys || 0));
  const rqUnlocked = Boolean(hero?.reliquary?.gateUnlocked);
  const rqRelics = Array.isArray(hero?.reliquary?.relics) ? hero.reliquary.relics.length : 0;
  const raidClears = Math.max(0, Number(save?.triumphStats?.cisternClears || 0));
  const questsCompleted = hero?.quests?.claimed || hero?.quests?.completed || {};
  const gemRes = Math.max(0, Number(st?.gemStats?.totalResonance || 0));

  // Campaign spine (pre-100)
  if (lvl < 100) {
    const targetDepth = Math.min(20, Math.max(deep + 1, Math.ceil(lvl / 5) + 1));
    const depSpec = getDepthActivityPower(targetDepth);
    return {
      badge: 'CAMPAIGN SPINE',
      next: `Push Depth ${targetDepth} & raise Item Power to ${depSpec.recommendedPower}`,
      why: `Higher depths lift your item-level floor (rewards up to Power ${depSpec.rewardsUpToPower}) and unlock Act bosses`,
      then: 'Reach Lv 100 → Unlock Pinnacles, Astrolabes & Prestige',
      reqPower: depSpec.recommendedPower,
      playerPower: pw.power,
      actionId: 'depths',
      actionLabel: 'Open Atlas / Depths'
    };
  }

  // 1. Only flag empty slots when a verified core slot is genuinely empty
  if (pw.emptySlots > 0 && pw.emptySlotLabels.length > 0) {
    const missingList = pw.emptySlotLabels.slice(0, 2).join(' & ');
    const targetP = Math.max(385, pw.power + 35);
    return {
      badge: 'POST-100 · FILL KIT',
      next: `Equip your empty ${missingList} slot${pw.emptySlotLabels.length > 1 ? 's' : ''} (Item Power ${pw.power} → ${targetP})`,
      why: 'Empty gear slots drag your average Item Power down heavily across every endgame activity',
      then: targetP <= 385 ? 'Clear Pinnacle Tier 1 (Req Power 385)' : 'Push Pinnacles & Astrolabes toward Cistern Raid (Req 480)',
      reqPower: targetP,
      playerPower: pw.power,
      actionId: 'blacksmith',
      actionLabel: 'Forge / Equip Gear'
    };
  }

  // 2. Unspent Prestige points sitting idle
  if (pMeter.unspentPts >= 3 && pw.power < 520) {
    return {
      badge: 'POST-100 · SPEND PRESTIGE',
      next: `Allocate your ${pMeter.unspentPts} unspent Prestige points in the Prestige panel`,
      why: 'Unspent Prestige nodes grant immediate combat stats, resistances & damage scaling',
      then: pw.power < 480 ? 'Push Item Power toward 480 for The Cistern Reliquary' : 'Challenge The Cistern Reliquary or higher Pinnacle Tiers',
      reqPower: Math.max(385, pw.power),
      playerPower: pw.power,
      actionId: 'prestige',
      actionLabel: 'Open Prestige'
    };
  }

  // 3. Lagging core power floor (< 385) or a single gear slot severely trailing average
  const weakSlot = pw.lowestEquippedSlot;
  const slotGap = weakSlot ? pw.gearAvg - weakSlot.power : 0;
  if (pw.power < 385) {
    const targetD = Math.max(22, deep + 1);
    const slotNote = weakSlot ? ` — prioritize ${weakSlot.label} (PWR ${weakSlot.power})` : '';
    return {
      badge: 'POST-100 · POWER FLOOR',
      next: `Push Depth ${targetD}${slotNote} (Target Power 385)`,
      why: `Depth ${targetD} drops higher-iLvl bases & crafting orbs to lift your Item Power to Pinnacle Tier 1`,
      then: 'Reforge weak slots at Ironjaw → Clear Pinnacle Bosses (Req Power 385)',
      reqPower: 385,
      playerPower: pw.power,
      actionId: 'depths',
      actionLabel: `Run Depth ${targetD}`
    };
  }

  // 4. Dangerously uncapped elemental resistances (only if actually exposed!)
  if (st && typeof st.resFire === 'number' && pw.power < 470) {
    const resEntries: [string, number][] = [
      ['Fire', Number(st.resFire || 0)],
      ['Cold', Number(st.resCold || 0)],
      ['Lightning', Number(st.resLight || 0)],
      ['Void', Number(st.resVoid || 0)]
    ];
    resEntries.sort((a, b) => a[1] - b[1]);
    if (resEntries[0][1] < 45) {
      return {
        badge: 'POST-100 · CAP RESISTS',
        next: `Raise ${resEntries[0][0]} Resist (currently ${Math.round(resEntries[0][1])}% → aim for 75% cap)`,
        why: 'Uncapped elemental resists cause sudden boss one-shots in Pinnacles, Astrolabes & Cistern',
        then: 'Reforge Rings/Belt or socket Runes → Push Pinnacle Bosses & Astrolabes',
        reqPower: Math.max(385, pw.power),
        playerPower: pw.power,
        actionId: 'blacksmith',
        actionLabel: 'Craft / Reforge'
      };
    }
  }

  // 5. Ironjaw Craft Bridge quest (skip if completed, ready-to-claim, or already raid-ready!)
  const craftBridgeDone = Boolean(
    questsCompleted['spine_blacksmith_reforge'] ||
      hero?.quests?.progress?.['spine_blacksmith_reforge']?.done
  );
  if (!craftBridgeDone && deep >= 20 && pw.power < 465) {
    return {
      badge: 'POST-100 · CRAFT BRIDGE',
      next: 'Bring a Depth 30+ Rare Weapon to Torvald Ironjaw & Reforge once',
      why: 'A crafted high-iLvl Rare weapon often beats a low-iLvl Unique — plus Ironjaw pays orbs & a guaranteed forge roll',
      then: nextUnclearedPin
        ? `Defeat ${nextUnclearedPin.name} (Pinnacle T1 · Req Power 385) → Cistern Raid (Req 480)`
        : 'Push Depth 30+ & Astrolabes toward Cistern Raid (Req Power 480)',
      reqPower: Math.max(390, pw.power),
      playerPower: pw.power,
      actionId: 'blacksmith',
      actionLabel: 'Visit Ironjaw'
    };
  }

  // 6. Specific next uncleared Pinnacle Boss (literal next step right after Craft Bridge!)
  if (nextUnclearedPin && (pinCount < 3 || pw.power < 465)) {
    const pSpec = getPinnacleActivityPower(nextUnclearedPin.id, 1);
    const uqList = (PINNACLE_ADVERTISED_UNIQUES[nextUnclearedPin.id] || []).join(' / ');
    return {
      badge: `POST-100 · PINNACLES (${pinCount}/5)`,
      next: `Defeat ${nextUnclearedPin.name} (Pinnacle T1 · Req ${pSpec.recommendedPower})`,
      why: `Drops ${uqList || 'Pinnacle Uniques'}, Reliquary Seal Keys & Prestige XP toward Power 480`,
      then: pinCount + 1 >= 3 ? 'Reach Power 480 → Enter The Cistern Reliquary (Stage I)' : 'Push Depth 30+ & clear remaining Pinnacle Bosses (Target Power 480)',
      reqPower: pSpec.recommendedPower,
      playerPower: pw.power,
      actionId: 'pinnacle',
      actionLabel: 'Pinnacle Gates'
    };
  }

  // 7. Bridge to Cistern Raid (Req Power 480) — adapt to the player's actual biggest bottleneck!
  if (pw.power < 480) {
    if (weakSlot && slotGap >= 35) {
      return {
        badge: 'POST-100 · UPGRADE WEAK SLOT',
        next: `Upgrade your ${weakSlot.label} (PWR ${weakSlot.power} vs avg ${pw.gearAvg}) toward Power 480`,
        why: `Replacing or enhancing your lagging ${weakSlot.label} is your fastest Item Power jump right now`,
        then: 'Hit Item Power 480 → Challenge The Cistern Reliquary Raid',
        reqPower: 480,
        playerPower: pw.power,
        actionId: 'blacksmith',
        actionLabel: 'Forge / Enhance'
      };
    }
    if (gemRes < 120) {
      return {
        badge: 'POST-100 · GEM RESONANCE',
        next: `Socket & Rank Legendary Gems (Resonance ${gemRes}/120 · Target Power 480)`,
        why: 'Gem Resonance adds up to +54 Item Power and strong damage/defense multipliers',
        then: 'Hold a Seal Key → Challenge The Cistern Reliquary (Req Power 480)',
        reqPower: 480,
        playerPower: pw.power,
        actionId: 'gems',
        actionLabel: 'Resonance Gems'
      };
    }
    return {
      badge: 'POST-100 · ROAD TO 480',
      next: `Farm Astrolabes, Pinnacles & Prestige to raise Power ${pw.power} → 480`,
      why: `Astrolabes drop high-iLvl bases, Prestige XP & Crafting Vows (every Prestige rank adds +2 Power)`,
      then: sealKeys > 0 || rqUnlocked
        ? 'Enter The Cistern Reliquary Raid (Req Power 480)'
        : 'Earn a Reliquary Seal Key from Pinnacles/Spire → Enter Cistern Raid',
      reqPower: 480,
      playerPower: pw.power,
      actionId: 'astrolabe',
      actionLabel: 'Astrolabe Device'
    };
  }

  // 8. Raid-ready (Power >= 480) and haven't cleared Cistern yet
  if (raidClears <= 0) {
    const hasAccess = sealKeys > 0 || rqUnlocked;
    return {
      badge: 'ENDGAME PEAK · RAID READY',
      next: hasAccess
        ? 'Enter The Cistern Reliquary Raid (Req Power 480 — You are Ready!)'
        : 'Farm 1 Reliquary Seal Key from Pinnacles or Abyssal Spire → Enter Cistern (Req 480)',
      why: 'Exclusive Raid Chase Uniques, iLvl 100(P) Raid Sets, Weapon Brands & Peak Titles',
      then: 'Push Prestige Ladder, Reliquary Relics & Flawless Cistern Triumphs',
      reqPower: 480,
      playerPower: pw.power,
      actionId: hasAccess ? 'cistern' : 'pinnacle',
      actionLabel: hasAccess ? 'Open Cistern Raid' : 'Farm Seal Key'
    };
  }

  // 9. Post-Cistern Mastery — adapt to remaining Reliquary Relics / Pinnacles / Prestige
  if (rqRelics < 5) {
    const rqSpec = getReliquaryActivityPower(rqRelics);
    return {
      badge: `ENDGAME MASTERY · RELIQUARY (${rqRelics}/5)`,
      next: `Defeat Reliquary Boss #${rqRelics + 1} for your next permanent Reliquary Relic (Req Power ${rqSpec.recommendedPower})`,
      why: 'Each Reliquary Relic adds +6 permanent Item Power and unique passive effects across every mode',
      then: 'Complete all 5 Reliquary Relics, Pinnacle Tiers & Flawless Cistern Triumphs',
      reqPower: rqSpec.recommendedPower,
      playerPower: pw.power,
      actionId: 'reliquary',
      actionLabel: 'Reliquary Ladder'
    };
  }

  const nextP = Math.max(prestige + 1, Math.ceil((prestige + 1) / 5) * 5);
  return {
    badge: `ENDGAME MASTERY · P${prestige}`,
    next: `Push Prestige P${nextP}, Higher Pinnacle Tiers & Abyssal Spire`,
    why: 'Permanent Prestige Power, Chase Raid Relics, Attuned Weapon Brands & Account Triumphs',
    then: 'Complete Flawless Cistern, 6th Secret Symbol & Higher Abyssal Spire Floors',
    reqPower: Math.max(520, pw.power + 20),
    playerPower: pw.power,
    actionId: 'prestige',
    actionLabel: 'Prestige & Endgame'
  };
}

/** Compact Activity Purpose Matrix shown in the Endgame Guide / Journal. */
export const ACTIVITY_GUIDE_ROWS: (ActivityGuideRow & { minPower: number })[] = [
  {
    activity: 'High Depth Maps',
    youGet: 'Higher-iLvl bases, currency, leftover XP',
    pushWhen: 'Gear is weak or slots lag behind',
    reqPower: '360–540+',
    rewardsUpTo: '+45 above rec',
    minPower: 360
  },
  {
    activity: 'Pinnacle Bosses',
    youGet: 'Targeted Uniques, Seal Keys, Prestige progress',
    pushWhen: 'Item Power meets boss req (385+)',
    reqPower: '385–465+',
    rewardsUpTo: '430–560+',
    minPower: 385
  },
  {
    activity: 'Astrolabe Maps',
    youGet: 'Map mods, rare loot, Vows, high challenge',
    pushWhen: 'Comfortable clearing Pinnacles',
    reqPower: '390–520+',
    rewardsUpTo: '450–580+',
    minPower: 390
  },
  {
    activity: 'Crafting / Forge',
    youGet: 'Fix weak slots, force 1–2 core build rolls',
    pushWhen: 'You have orbs & high-iLvl bases',
    reqPower: 'Any',
    rewardsUpTo: 'Matches base iLvl',
    minPower: 1
  },
  {
    activity: 'Gems & Jewels',
    youGet: 'Multiplicative Resonance & Skill Web power',
    pushWhen: 'Rare gear & resists are solid',
    reqPower: '360+',
    rewardsUpTo: '+54 Power + procs',
    minPower: 360
  },
  {
    activity: 'Cistern Reliquary',
    youGet: 'Exclusive relics, Chase Uniques, Brands, Titles',
    pushWhen: 'Power ~480 + Seal Key (Solo or Duo)',
    reqPower: '480',
    rewardsUpTo: '560+ Peak Chase',
    minPower: 480
  }
];

/** Concise Gear Upgrade Rules of Thumb (static fallback list). */
export const GEAR_UPGRADE_GUIDE_LINES: string[] = [
  '1. Weapon first — biggest Item Power and DPS jump on every build.',
  '2. Fill empty slots with your highest-iLvl drops before anything else.',
  '3. Cap Elemental/Chaos Resists and Life before chasing pure glass DPS.',
  '4. High-iLvl Rare base + Orbs at Ironjaw often beats a low-iLvl Unique.',
  '5. Craft for the 1–2 build stats you need; don’t chase perfect rares early.',
  '6. Push the highest Depth you clear cleanly — higher content raises the iLvl floor.',
  '7. Farm Pinnacle Bosses for advertised build-defining Uniques & Seal Keys.',
  '8. Socket Legendary Gems, Jewels & Sets once your rare kit is solid.',
  '9. Raid Relics & Cistern Chase Uniques are the peak chase, not the starter kit.'
];

export interface AdaptiveGuideItem {
  text: string;
  detail: string;
  status: 'done' | 'now' | 'later';
}

/**
 * Dynamically evaluates each Post-100 upgrade rule against the player's actual character
 * so the Endgame Guide never tells a fully geared player to fill already-filled slots.
 */
export function getAdaptiveGearGuidance(hero: any, save: any, st?: any): AdaptiveGuideItem[] {
  const pw = computeHeroPower(hero, st);
  const pinCount = PINNACLE_ORDER.filter((p) => Boolean(save?.pinnacleCleared?.[p.id])).length;
  const gemRes = Math.max(0, Number(st?.gemStats?.totalResonance || 0));
  const raidClears = Math.max(0, Number(save?.triumphStats?.cisternClears || 0));
  const minEleRes = st
    ? Math.min(
        Number(st.resFire ?? 0),
        Number(st.resCold ?? 0),
        Number(st.resLight ?? 0),
        Number(st.resVoid ?? 0)
      )
    : 0;
  const weakSlot = pw.lowestEquippedSlot;

  return [
    {
      text: '1. Weapon first — biggest Item Power & DPS jump on every build.',
      detail:
        pw.weaponPower >= 430
          ? `Strong (Weapon PWR ${pw.weaponPower})`
          : `Weapon PWR ${pw.weaponPower} — upgrade or enhance at Ironjaw`,
      status: pw.weaponPower >= 430 ? 'done' : 'now'
    },
    {
      text: '2. Keep every core gear slot filled (2H weapons automatically cover Off-Hand).',
      detail:
        pw.emptySlots === 0
          ? `All core slots filled (${pw.isTwoHand ? '2H kit' : '1H + Off-Hand'}, ${pw.equippedRings} ring${pw.equippedRings === 1 ? '' : 's'})`
          : `Missing: ${pw.emptySlotLabels.join(', ')}`,
      status: pw.emptySlots === 0 ? 'done' : 'now'
    },
    {
      text: '3. Cap Elemental Resists (75%) before chasing pure glass DPS.',
      detail:
        minEleRes >= 70
          ? `Resists solid (min ${Math.round(minEleRes)}%)`
          : `Lowest Ele Resist is ${Math.round(minEleRes)}% — aim for 75%`,
      status: minEleRes >= 70 ? 'done' : 'now'
    },
    {
      text: '4. Upgrade your lagging slot — a crafted high-iLvl Rare beats a low-iLvl Unique.',
      detail: weakSlot
        ? `Lowest slot: ${weakSlot.label} (PWR ${weakSlot.power} vs Gear Avg ${pw.gearAvg})`
        : 'Equip gear to compare slots',
      status: weakSlot && pw.gearAvg - weakSlot.power < 22 ? 'done' : 'now'
    },
    {
      text: '5. Farm Pinnacle Bosses for advertised build-defining Uniques & Seal Keys.',
      detail:
        pinCount >= 5
          ? 'All 5 Pinnacle Bosses cleared — push higher Pinnacle Tiers'
          : `${pinCount}/5 Pinnacle Bosses cleared`,
      status: pinCount >= 5 ? 'done' : pw.power >= 385 ? 'now' : 'later'
    },
    {
      text: '6. Multiply power with Legendary Gems, Resonance & Prestige ranks.',
      detail: `Resonance ${gemRes} (+${pw.gemBonus} PWR) · Prestige +${pw.prestigeBonus} PWR`,
      status: gemRes >= 180 && pw.prestigeBonus >= 10 ? 'done' : pw.power >= 380 ? 'now' : 'later'
    },
    {
      text: '7. Challenge The Cistern Reliquary & Reliquary Ladder for peak chase relics.',
      detail:
        raidClears > 0
          ? `Cistern cleared ×${raidClears} · Relics +${pw.relicBonus} PWR`
          : pw.power >= 480
            ? 'Ready now! (Your Power meets 480)'
            : `Target Power 480 (currently ${pw.power})`,
      status: raidClears > 0 ? 'done' : pw.power >= 480 ? 'now' : 'later'
    }
  ];
}

export interface WeeklyFeaturedChase {
  weekKey: string;
  id: string;
  title: string;
  subtitle: string;
  objective: string;
  rewardSummary: string;
  color: string;
  progress: number;
  target: number;
  ready: boolean;
  claimed: boolean;
  actionId: 'cistern' | 'pinnacle' | 'depths' | 'astrolabe';
  rewards: { flux: number; sealKeys: number; gold: number; exalted: number };
}

function currentIsoWeekKey(): string {
  const now = new Date();
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getWeeklyFeaturedChase(hero: any, save: any): WeeklyFeaturedChase {
  const weekKey = currentIsoWeekKey();
  const wkNum = Number(weekKey.split('-W')[1] || 1);
  const rot = wkNum % 3;
  const claimedMap = (hero?.weeklyChaseClaimed || save?.weeklyChaseClaimed || {}) as Record<string, boolean>;
  const claimed = Boolean(claimedMap[weekKey]);
  const tracker = (hero?.weeklyChaseProgress?.[weekKey] || {}) as {
    cisternStages?: number;
    pinnacles?: number;
    depths?: number;
    elites?: number;
  };

  if (rot === 0) {
    const prog = Math.min(2, Number(tracker.cisternStages || 0));
    return {
      weekKey,
      id: 'weekly_cistern_vanguard',
      title: 'CISTERN VANGUARD',
      subtitle: 'Rotating Raid Challenge (Solo or Co-op)',
      objective: 'Clear 2 Cistern Reliquary Stages (Stage I–II+)',
      rewardSummary: '+50 Brand Flux · +1 Seal Key · +1 Exalted Orb · 4,000g',
      color: '#38bdf8',
      progress: prog,
      target: 2,
      ready: prog >= 2 && !claimed,
      claimed,
      actionId: 'cistern',
      rewards: { flux: 50, sealKeys: 1, gold: 4000, exalted: 1 }
    };
  }
  if (rot === 1) {
    const prog = Math.min(2, Number(tracker.pinnacles || 0));
    return {
      weekKey,
      id: 'weekly_pinnacle_bounty',
      title: 'THRONE BREAKER',
      subtitle: 'Rotating Pinnacle Boss Hunt',
      objective: 'Defeat 2 Pinnacle or Reliquary Bosses (Any Tier)',
      rewardSummary: '+45 Brand Flux · +1 Seal Key · +1 Exalted Orb · 3,500g',
      color: '#fbbf24',
      progress: prog,
      target: 2,
      ready: prog >= 2 && !claimed,
      claimed,
      actionId: 'pinnacle',
      rewards: { flux: 45, sealKeys: 1, gold: 3500, exalted: 1 }
    };
  }
  const prog = Math.min(3, Number(tracker.depths || 0));
  return {
    weekKey,
    id: 'weekly_depth_delver',
    title: 'DEPTH CONQUEROR',
    subtitle: 'Rotating Map & Spire Expedition',
    objective: 'Clear 3 Zones, Astrolabes, or Abyssal Spire Floors',
    rewardSummary: '+40 Brand Flux · +1 Seal Key · +1 Exalted Orb · 3,000g',
    color: '#c084fc',
    progress: prog,
    target: 3,
    ready: prog >= 3 && !claimed,
    claimed,
    actionId: 'depths',
    rewards: { flux: 40, sealKeys: 1, gold: 3000, exalted: 1 }
  };
}

