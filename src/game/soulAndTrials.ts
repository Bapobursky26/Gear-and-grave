/* eslint-disable @typescript-eslint/no-explicit-any */
import type { RegionId } from './campaignRegions';

/* ============================================================================
   1. RARE ASCENDANCY TRIAL ENTRY KEYS (SPECIFIC TO EACH OF THE 4 TRIALS)
   ============================================================================ */

export type TrialKeyId = 'trial_key_1' | 'trial_key_2' | 'trial_key_3' | 'trial_key_4';

export interface TrialKeyDef {
  id: TrialKeyId;
  tier: 1 | 2 | 3 | 4;
  name: string;
  short: string;
  color: string;
  minAreaLvl: number;
  trialTitle: string;
  gimmickSummary: string;
  desc: string;
}

export const TRIAL_KEYS: Record<TrialKeyId, TrialKeyDef> = {
  trial_key_1: {
    id: 'trial_key_1',
    tier: 1,
    name: 'Silver Mirror Shard',
    short: 'Trial I Key',
    color: '#7fe0ff',
    minAreaLvl: 20,
    trialTitle: 'Trial I · Mirror of the Self',
    gimmickSummary: 'Fight a spectral copy of your own character (exact skills, gear stats & move speed) that splits into Ascendancy path fragments!',
    desc: 'Rare drop from Lv 20+ enemies & elites. Opens Ascendancy Trial I (Mirror Shadow). Clearing Trial I unlocks your Soul / Spectral Form & Spirit Broker Maren!'
  },
  trial_key_2: {
    id: 'trial_key_2',
    tier: 2,
    name: 'Ashen Crucible Seal',
    short: 'Trial II Key',
    color: '#ff9a47',
    minAreaLvl: 44,
    trialTitle: 'Trial II · Build-Your-Boss Draft',
    gimmickSummary: 'Single arena with 4 escalating waves. Before each wave, choose 1 of 3 temporary Burdens (Lava Floor, Boss Gains Highest Res, No Flasks, etc.).',
    desc: 'Rare drop from Lv 44+ enemies & elites. Opens Ascendancy Trial II (Build-Your-Boss Burden Arena). All Burdens vanish on completion or failure.'
  },
  trial_key_3: {
    id: 'trial_key_3',
    tier: 3,
    name: 'Chronos Hourglass Relic',
    short: 'Trial III Key',
    color: '#ffe066',
    minAreaLvl: 68,
    trialTitle: 'Trial III · The Shrinking Sandstorm',
    gimmickSummary: 'Time-themed chambers lead to the Chronos Sanctum, where a massive sandstorm shrinks the arena while accelerating Attack Speed & Cooldowns for BOTH you and the Boss!',
    desc: 'Rare drop from Lv 68+ enemies & elites. Opens Ascendancy Trial III (Chrono Gauntlet & Sandstorm DPS Race).'
  },
  trial_key_4: {
    id: 'trial_key_4',
    tier: 4,
    name: 'Sovereign Cistern Crest',
    short: 'Trial IV Key',
    color: '#e056fd',
    minAreaLvl: 80,
    trialTitle: 'Trial IV · Pantheon Boss Rush',
    gimmickSummary: 'Back-to-back Boss Rush of the campaign’s prior Rain Bosses culminating in the Final Ascendancy Sovereign!',
    desc: 'Rare drop from Lv 80+ enemies & elites. Opens Ascendancy Trial IV (Boss Rush to the Final Sovereign).'
  }
};

export const TRIAL_KEY_FOR_TIER: Record<1 | 2 | 3 | 4, TrialKeyId> = {
  1: 'trial_key_1',
  2: 'trial_key_2',
  3: 'trial_key_3',
  4: 'trial_key_4'
};

/* ============================================================================
   2. TRIAL II "BUILD-YOUR-BOSS" BURDENS (TEMPORARY FOR TRIAL ONLY)
   ============================================================================ */

export interface TrialBurdenDef {
  id: string;
  name: string;
  color: string;
  desc: string;
  lavaFloor?: boolean;
  bossCopiesHighestRes?: boolean;
  disablePotions?: boolean;
  bossExtraProj?: number;
  bossHastePct?: number;
  bossDmgPct?: number;
  bossHpPct?: number;
  volatileAdds?: boolean;
  playerCdrPenalty?: number;
  gravityHeavy?: boolean;
}

export const TRIAL2_BURDENS: TrialBurdenDef[] = [
  {
    id: 'b_lava_floor',
    name: 'Burden of Molten Floor',
    color: '#ff6b3d',
    desc: 'The arena floor turns to scorching Lava! Stay on elevated platforms or burn rapidly.',
    lavaFloor: true
  },
  {
    id: 'b_mirror_res',
    name: 'Burden of Refracted Ward',
    color: '#7fe0ff',
    desc: 'The Boss absorbs your highest Elemental Resistance (up to 75% mitigation vs your strikes) & +15% HP.',
    bossCopiesHighestRes: true,
    bossHpPct: 15
  },
  {
    id: 'b_no_flask',
    name: 'Burden of the Dry Cistern',
    color: '#ff5d6c',
    desc: 'Healing Potions & Flasks are DISABLED for the rest of this Trial!',
    disablePotions: true
  },
  {
    id: 'b_barrage',
    name: 'Burden of Shattered Barrage',
    color: '#ffe066',
    desc: 'The Boss & wave foes fire +2 extra projectiles per volley.',
    bossExtraProj: 2
  },
  {
    id: 'b_frenzy',
    name: 'Burden of Relentless Haste',
    color: '#ff9a47',
    desc: 'Boss & wave enemies gain +32% Move & Attack Speed.',
    bossHastePct: 32
  },
  {
    id: 'b_titan',
    name: 'Burden of Iron Colossi',
    color: '#cfd6eb',
    desc: 'Enemies gain +40% Max Life and +20% Damage.',
    bossHpPct: 40,
    bossDmgPct: 20
  },
  {
    id: 'b_volatile',
    name: 'Burden of Volatile Echoes',
    color: '#e056fd',
    desc: 'Slain wave enemies erupt into fiery blasts and summon shadow sparks.',
    volatileAdds: true
  },
  {
    id: 'b_sloth',
    name: 'Burden of Heavy Time',
    color: '#a389f4',
    desc: 'Your Skill Cooldowns recover 30% slower during the trial.',
    playerCdrPenalty: 30
  },
  {
    id: 'b_gravity',
    name: 'Burden of Crushing Gravity',
    color: '#9aa8cc',
    desc: 'Heavy Cistern pressure: +25% Boss Damage & heavier downward gravity.',
    bossDmgPct: 25,
    gravityHeavy: true
  }
];

export const TRIAL2_BURDEN_BY_ID: Record<string, TrialBurdenDef> = TRIAL2_BURDENS.reduce((acc, b) => {
  acc[b.id] = b;
  return acc;
}, {} as Record<string, TrialBurdenDef>);

export function rollTrialBurdens(existing: string[], count = 3): TrialBurdenDef[] {
  const pool = TRIAL2_BURDENS.filter((b) => !existing.includes(b.id));
  const out: TrialBurdenDef[] = [];
  const copy = [...pool];
  while (out.length < count && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}

/* ============================================================================
   3. SOUL / SPECTRAL FORM & SPIRIT BROKER RELICS
   Unlocked after clearing First Ascendancy Trial!
   ============================================================================ */

export type SoulRelicSlot = 'censer' | 'cistern' | 'seal' | 'bell';

export interface SoulRelicSlotDef {
  id: SoulRelicSlot;
  name: string;
  itemNoun: string;
  color: string;
  uniqueAffixPool: [string, string, number, number][];
  desc: string;
}

export interface SoulRelicItem {
  id: string;
  slot: SoulRelicSlot;
  name: string;
  rar: 0 | 1 | 2 | 3 | 4; // Normal, Uncommon, Magic, Rare, Unique
  ilvl: number;
  mods: [string, number, string][];
  uniqueText?: string;
}

export const SOUL_RELIC_SLOTS: SoulRelicSlotDef[] = [
  {
    id: 'censer',
    name: 'Spectral Censer',
    itemNoun: 'Censer',
    color: '#7fe0ff',
    desc: 'Extends Spectral Form duration & boosts Phase Veil buffs.',
    uniqueAffixPool: [
      ['soulDurPct', '% Spectral Duration', 12, 35],
      ['soulBuffPct', '% Spectral Buff Power', 10, 30],
      ['soulSpeedPct', '% Spectral Glide Speed', 8, 24],
      ['soulEnergyRegen', '% Soul Energy Regen', 12, 32],
      ['esPct', '% Mortal Max Energy Shield', 6, 16]
    ]
  },
  {
    id: 'cistern',
    name: 'Soul Cistern',
    itemNoun: 'Cistern',
    color: '#60a5fa',
    desc: 'Fortifies Spectral HP, reduces death-lockout penalty & amplifies Essence.',
    uniqueAffixPool: [
      ['soulHpPct', '% Spectral Max Life', 18, 50],
      ['soulLockoutRed', '% Reduced Lockout on Spectral Death', 10, 30],
      ['essenceFlat', ' Max Essence', 8, 22],
      ['soulWardArmor', ' Spectral Ward Mitigation', 10, 28],
      ['maxLifePct', '% Mortal Max Life', 5, 14]
    ]
  },
  {
    id: 'seal',
    name: 'Paper Soul Seal',
    itemNoun: 'Paper Soul Seal',
    color: '#ffe066',
    desc: 'Empowers Spectral Utility Skills (Phase Veil, Chrono Pulse, Soul Tether) & Puzzle Reach.',
    uniqueAffixPool: [
      ['soulCdrPct', '% Spectral Ability CDR', 10, 30],
      ['soulAuraBuffDmg', '% Mortal Dmg Buff After Swapping Back', 12, 34],
      ['soulPuzzleRadius', '% Spirit Interact & Banish Range', 18, 45],
      ['cdr', '% Mortal Skill CDR', 4, 12],
      ['resChaos', '% Mortal Chaos Resistance', 4, 10]
    ]
  },
  {
    id: 'bell',
    name: 'Spirit Bell',
    itemNoun: 'Spirit Bell',
    color: '#c98aff',
    desc: 'Weakens Spiritbound foes, lengthens Spectral Buffs & boosts Minion / Aura resonance.',
    uniqueAffixPool: [
      ['soulBanishPower', '% Spirit Barrier Disruption Power', 20, 55],
      ['soulTetherDur', '% Longer Soul Tether Buffs', 14, 38],
      ['auraEffPct', '% Mortal Aura Effect', 8, 20],
      ['minionDmgPct', '% Minion Damage', 10, 28],
      ['rarityLuck', '% Item Rarity Luck', 8, 22]
    ]
  }
];

export const SOUL_RELIC_SLOT_BY_ID: Record<SoulRelicSlot, SoulRelicSlotDef> = SOUL_RELIC_SLOTS.reduce((acc, s) => {
  acc[s.id] = s;
  return acc;
}, {} as Record<SoulRelicSlot, SoulRelicSlotDef>);

const SOUL_PREFIXES = ['Hollow', 'Wraith-Woven', 'Quiet', 'Gilded', 'Ectoplasmic', 'Astral', 'Cistern-Bound', 'Phantom'];
const SOUL_UNIQUE_RELICS: { slot: SoulRelicSlot; name: string; mods: [string, number, string][]; uniqueText: string }[] = [
  {
    slot: 'censer',
    name: 'Maren’s Endless Thurible',
    mods: [
      ['soulDurPct', 45, '% Spectral Duration'],
      ['soulBuffPct', 35, '% Spectral Buff Power'],
      ['soulSpeedPct', 25, '% Spectral Glide Speed']
    ],
    uniqueText: 'Unique Censer · Swapping back to your mortal body grants 5s of +35% Haste & Invulnerable Phase Veil.'
  },
  {
    slot: 'cistern',
    name: 'Vessel of the Unbroken Echo',
    mods: [
      ['soulHpPct', 65, '% Spectral Max Life'],
      ['soulLockoutRed', 40, '% Reduced Lockout on Spectral Death'],
      ['essenceFlat', 28, ' Max Essence']
    ],
    uniqueText: 'Unique Cistern · Spectral Death penalty is halved and restores 25% of your Mortal Energy Shield.'
  },
  {
    slot: 'seal',
    name: 'Wright’s First Paper Talisman',
    mods: [
      ['soulCdrPct', 35, '% Spectral Ability CDR'],
      ['soulAuraBuffDmg', 42, '% Mortal Dmg Buff After Swapping Back'],
      ['soulPuzzleRadius', 55, '% Spirit Interact & Banish Range']
    ],
    uniqueText: 'Unique Soul Seal · Spirit Levers & Barriers can be triggered from afar; Soul Tether lasts twice as long.'
  },
  {
    slot: 'bell',
    name: 'Toll of the Mute Choir',
    mods: [
      ['soulBanishPower', 75, '% Spirit Barrier Disruption Power'],
      ['auraEffPct', 24, '% Mortal Aura Effect'],
      ['minionDmgPct', 32, '% Minion Damage']
    ],
    uniqueText: 'Unique Spirit Bell · Ringing Chrono Pulse in Spectral Form shatters ALL Spiritbound enemy shields instantly.'
  }
];

function ri(a: number, b: number) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

export function makeSoulRelic(ilvl = 30, forceSlot?: SoulRelicSlot, forceRar?: 0 | 1 | 2 | 3 | 4): SoulRelicItem {
  const slot: SoulRelicSlot =
    forceSlot && SOUL_RELIC_SLOT_BY_ID[forceSlot]
      ? forceSlot
      : SOUL_RELIC_SLOTS[ri(0, SOUL_RELIC_SLOTS.length - 1)].id;
  let rar: 0 | 1 | 2 | 3 | 4 = forceRar !== undefined ? forceRar : 0;
  if (forceRar === undefined) {
    const r = Math.random();
    if (r < 0.02) rar = 4;
    else if (r < 0.32) rar = 3;
    else if (r < 0.68) rar = 2;
    else if (r < 0.9) rar = 1;
    else rar = 0;
  }
  if (rar === 4) {
    const u = SOUL_UNIQUE_RELICS.find((x) => x.slot === slot) || SOUL_UNIQUE_RELICS[0];
    return {
      id: 'sr_' + Math.random().toString(36).slice(2, 10),
      slot: u.slot,
      name: u.name,
      rar: 4,
      ilvl,
      mods: u.mods.map((m) => [m[0], m[1], m[2]]),
      uniqueText: u.uniqueText
    };
  }
  const def = SOUL_RELIC_SLOT_BY_ID[slot];
  const modCnt = rar === 0 ? 1 : rar === 1 ? 2 : rar === 2 ? 3 : 4;
  const used = new Set<string>();
  const mods: [string, number, string][] = [];
  const tierScale = 1 + Math.min(0.65, Math.max(0, ilvl - 25) * 0.008);
  for (let i = 0; i < modCnt; i++) {
    const avail = def.uniqueAffixPool.filter((m) => !used.has(m[0]));
    if (!avail.length) break;
    const m = avail[ri(0, avail.length - 1)];
    used.add(m[0]);
    const val = Math.max(1, Math.round(ri(m[2], m[3]) * tierScale));
    mods.push([m[0], val, m[1]]);
  }
  const pre = SOUL_PREFIXES[ri(0, SOUL_PREFIXES.length - 1)];
  return {
    id: 'sr_' + Math.random().toString(36).slice(2, 10),
    slot,
    name: `${pre} ${def.itemNoun}`,
    rar,
    ilvl,
    mods
  };
}

export function aggregateSoulRelics(equipped: Partial<Record<SoulRelicSlot, SoulRelicItem | null>> | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!equipped) return out;
  SOUL_RELIC_SLOTS.forEach((sl) => {
    const it = equipped[sl.id];
    if (!it) return;
    (it.mods || []).forEach((m) => {
      out[m[0]] = (out[m[0]] || 0) + m[1];
    });
  });
  return out;
}

export function soulRelicSVG(slot: SoulRelicSlot, rar = 2, px = 24): string {
  const col = rar === 4 ? '#ff9a47' : rar === 3 ? '#ffe066' : rar === 2 ? '#7fa8ff' : rar === 1 ? '#a8f288' : '#cfd6eb';
  const body =
    slot === 'censer'
      ? `<path d="M12 3V7M8 9H16L14.5 18H9.5Z" fill="#182032" stroke="${col}" stroke-width="1.6"/><circle cx="12" cy="13" r="2.2" fill="#7fe0ff"/>`
      : slot === 'cistern'
        ? `<rect x="6" y="6" width="12" height="13" rx="2.5" fill="#182032" stroke="${col}" stroke-width="1.6"/><path d="M7.5 13.5Q12 11 16.5 13.5V17.5H7.5Z" fill="#60a5fa"/>`
        : slot === 'seal'
          ? `<rect x="7" y="4" width="10" height="16" fill="#2a241b" stroke="${col}" stroke-width="1.6"/><path d="M9.5 8H14.5M12 8V16M9.5 12H14.5" stroke="#ffe066" stroke-width="1.3"/>`
          : `<path d="M12 4C8.5 4 7 8 7 14L5.5 16.5H18.5L17 14C17 8 15.5 4 12 4Z" fill="#221b33" stroke="${col}" stroke-width="1.6"/><circle cx="12" cy="18.2" r="1.6" fill="#c98aff"/>`;
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" style="display:block;pointer-events:none">${body}</svg>`;
}

/* ============================================================================
   4. CAMPAIGN NPC RESCUES (NPCS START LOCKED OUT OF TOWN, FREED IN CAMPAIGN!)
   ============================================================================ */

export type HubNpcId =
  | 'blacksmith'
  | 'scribe'
  | 'shop'
  | 'apothecary'
  | 'vessa'
  | 'cartographer'
  | 'cale'
  | 'classmaster'
  | 'spirit_broker';

export interface CampaignNpcDef {
  id: HubNpcId;
  name: string;
  title: string;
  color: string;
  accent: string;
  unlockRegion?: RegionId; // Region where player finds & frees them
  requiresAscendancy1?: boolean; // Spirit Broker Maren also materializes after Trial 1!
  puzzleRequired?: boolean; // Requires hitting lever / spectral rune to break seal
  hubX: number;
  greeting: string;
  rescueLine: string;
  desc: string;
}

export const CAMPAIGN_NPCS: Record<HubNpcId, CampaignNpcDef> = {
  blacksmith: {
    id: 'blacksmith',
    name: 'Ironjaw Torvald',
    title: 'Master Forge-Smith & Outfitter',
    color: '#ff9a47',
    accent: '#cfd6eb',
    unlockRegion: 'whisperwood',
    hubX: 118,
    greeting: 'Salt rusted my bellows, Gleaner—now my anvil sings again in Dry Harbor!',
    rescueLine: 'You shattered the Brine Cage! Ironjaw Torvald has returned to Dry Harbor.',
    desc: 'Sells weapons (including Thief daggers, scimitars & crossbows), armor, Evasion/ES/Hybrid gear, Catalyst Tempering, and crafting orbs.'
  },
  scribe: {
    id: 'scribe',
    name: 'Lyra of the Prism',
    title: 'Skill Merchant & Support Archivist',
    color: '#7fe0ff',
    accent: '#c98aff',
    unlockRegion: 'whisperwood',
    hubX: 190,
    greeting: 'Every active Skill in Dry Harbor is learned here—study well before diving back into the Rain.',
    rescueLine: 'You unsealed the Prism Cell! Scribe Lyra has opened the Skill & Support Archive in Dry Harbor!',
    desc: 'EXCLUSIVE source for learning & upgrading Active Skills! Also sells Support Gems, Runes, and Linker Prisms.'
  },
  shop: {
    id: 'shop',
    name: 'Quartermaster Pell',
    title: 'Harbor Provisioner & General Market',
    color: '#f59e0b',
    accent: '#fef3c7',
    unlockRegion: 'whisperwood',
    hubX: 232,
    greeting: 'Coin spends dry under this awning, Gleaner! Bring me salvage from the Rain.',
    rescueLine: 'You broke the Salt-Lock! Quartermaster Pell has reopened the Dry Harbor Market!',
    desc: 'Buys salvage for gold, rotates fresh Harbor stock, and tracks Quartermaster contracts.'
  },
  apothecary: {
    id: 'apothecary',
    name: 'Apothecary Vex',
    title: 'Cistern Alchemist & Flask Brewer',
    color: '#54d17a',
    accent: '#ffe066',
    unlockRegion: 'moss_crypt',
    puzzleRequired: false,
    hubX: 262,
    greeting: 'Pure filtrate, zero glass-dust! Sip wisely before your next dive.',
    rescueLine: 'You freed Apothecary Vex from the Prism Vault! He has opened his Distillery in Dry Harbor.',
    desc: 'Brews all 10 specialized Flasks, sells Essences & Resistance Elixirs, and refills potions.'
  },
  vessa: {
    id: 'vessa',
    name: 'Sister Vessa',
    title: 'Dry Harbor Shelter Keeper',
    color: '#7ad1a4',
    accent: '#ffe066',
    unlockRegion: 'moss_crypt',
    hubX: 222,
    greeting: 'The storm-lantern stays lit for every Gleaner who makes it back under the canvas.',
    rescueLine: 'You guided Sister Vessa out of the Glass Shards! She now tends the Shelter in Dry Harbor.',
    desc: 'Restores full Health & Flasks, tends Dry Harbor shelter lore, and remembers fallen Gleaners.'
  },
  cartographer: {
    id: 'cartographer',
    name: 'Orin Star-Chart',
    title: 'Astrolabe Cartographer & Raid Marshal',
    color: '#60a5fa',
    accent: '#ffe066',
    unlockRegion: 'sunken_aqueduct',
    hubX: 332,
    greeting: 'Every crack in the sky-cistern leaves a star-line. Bring me Astrolabes!',
    rescueLine: 'You freed Orin from the Flooded Archive! Cartographer Orin now charts Astrolabes, Raids & Crest Hunts in Dry Harbor.',
    desc: 'Crafts Astrolabe Maps, tracks Raids & Crest Hunts, and exchanges Pinnacle Overflow Keys.'
  },
  cale: {
    id: 'cale',
    name: 'Cale Auron',
    title: 'Rival Gleaner & Field Scout',
    color: '#ff9a47',
    accent: '#ffe066',
    unlockRegion: 'sunken_aqueduct',
    hubX: 242,
    greeting: 'Took you long enough to cut that lock, Gleaner. Try to keep up with my boss tally.',
    rescueLine: 'You sprung Cale Auron from the Ink-Sluice! He has returned to Dry Harbor with field briefings.',
    desc: 'Provides Act boss briefings, field intel, and direct World Atlas charting.'
  },
  classmaster: {
    id: 'classmaster',
    name: 'Warden Kaelen',
    title: 'Class Arbiter & Trial Quartermaster',
    color: '#f2c14e',
    accent: '#ff5d6c',
    unlockRegion: 'thornmire',
    puzzleRequired: true,
    hubX: 400,
    greeting: 'Steel, dagger, bow, spell, or sceptre—name your discipline and prove it in the Rites.',
    rescueLine: 'You unbolted the Tallow Cell! Warden Kaelen now stands ready in Dry Harbor.',
    desc: 'Allows Class Re-specialization (gold fee), Ascendancy Trial briefing, and Trial Key exchange.'
  },
  spirit_broker: {
    id: 'spirit_broker',
    name: 'Maren, Spirit Broker',
    title: 'Keeper of Censers, Cisterns & Soul Seals',
    color: '#c98aff',
    accent: '#7fe0ff',
    unlockRegion: 'obsidian_vault',
    requiresAscendancy1: true,
    hubX: 462,
    greeting: 'Ah—your soul has stepped loose of its marrow. Let us attire your ghost properly.',
    rescueLine: 'Maren the Spirit Broker has materialized in Dry Harbor!',
    desc: 'Joins Dry Harbor upon conquering Trial I or being rescued in Act V. Modifies your Spectral Form with Censers, Soul Cisterns, Paper Seals & Spirit Bells.'
  }
};

export const CAMPAIGN_NPC_ORDER: HubNpcId[] = [
  'blacksmith',
  'scribe',
  'shop',
  'apothecary',
  'vessa',
  'cartographer',
  'cale',
  'classmaster',
  'spirit_broker'
];
