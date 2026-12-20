// ============================================================================
// GEAR & GRAVE — THE RELIQUARY OF ECHOES, CISTERN RELIQUARY RAID & TRIUMPHS
// ============================================================================

export type CisternSymbolId = 'crescent' | 'chalice' | 'eye' | 'bell' | 'crown' | 'fracture';

export interface CisternSymbolDef {
  id: CisternSymbolId;
  name: string;
  glyph: string;
  color: string;
  glow: string;
  behavior: string;
  isSecret?: boolean;
}

export const CISTERN_SYMBOLS: Record<CisternSymbolId, CisternSymbolDef> = {
  crescent: { id: 'crescent', name: 'Tide Crescent', glyph: '☽', color: '#6ee7ff', glow: '#22d3ee', behavior: 'Shifts water currents' },
  chalice:  { id: 'chalice',  name: 'Sunken Chalice', glyph: '☤', color: '#a78bfa', glow: '#7c3aed', behavior: 'Pools still water beneath' },
  eye:      { id: 'eye',      name: 'Watcher Eye',    glyph: '◉', color: '#fbbf24', glow: '#d97706', behavior: 'Orients statues & mechanisms' },
  bell:     { id: 'bell',     name: 'Toll Bell',      glyph: '⍾', color: '#f87171', glow: '#dc2626', behavior: 'Resonates stone structures' },
  crown:    { id: 'crown',    name: 'Drowned Crown',  glyph: '♛', color: '#34d399', glow: '#059669', behavior: 'Harmonizes nearby symbols' },
  fracture: { id: 'fracture', name: 'Severed Mirror', glyph: '❖', color: '#ff5cd6', glow: '#ffd166', behavior: 'Perceived only in Soul Form', isSecret: true },
};

export const CISTERN_SYMBOL_LIST: CisternSymbolId[] = ['crescent', 'chalice', 'eye', 'bell', 'crown'];
export const CISTERN_SECRET_SYMBOL_ID: CisternSymbolId = 'fracture';

export interface ReliquaryRelicDef {
  id: string;
  bossId: string;
  name: string;
  subtitle: string;
  color: string;
  glyph: string;
  desc: string;
  stats: Record<string, number>;
}

export const RELIQUARY_RELICS: Record<string, ReliquaryRelicDef> = {
  relic_floodgate_seal: {
    id: 'relic_floodgate_seal',
    bossId: 'reliquary_warden',
    name: 'Floodgate Signet of Thalassar',
    subtitle: 'Warden Reliquary Relic',
    color: '#38bdf8',
    glyph: '⛨',
    desc: '+8% Max Life, +12% Armor, +6% Cold & Lightning Resist',
    stats: { maxLifePct: 8, armorPct: 12, resCold: 6, resLight: 6 },
  },
  relic_mirror_prism: {
    id: 'relic_mirror_prism',
    bossId: 'reliquary_twins',
    name: 'Refracted Prism of Vespera & Nyx',
    subtitle: 'Twin Reliquary Relic',
    color: '#c084fc',
    glyph: '◈',
    desc: '+5% Crit Chance, +14% Crit Multiplier, +8% Attack & Cast Speed',
    stats: { critChance: 5, critDmg: 14, atkSpd: 8 },
  },
  relic_knell_clapper: {
    id: 'relic_knell_clapper',
    bossId: 'reliquary_bellringer',
    name: 'Tolling Clapper of Malgorith',
    subtitle: 'Bellringer Reliquary Relic',
    color: '#fb923c',
    glyph: '⍾',
    desc: '+14% Physical & Elemental Damage, +10% Area of Effect',
    stats: { physDmgPct: 14, elemDmgPct: 14, aoePct: 10 },
  },
  relic_choir_oculus: {
    id: 'relic_choir_oculus',
    bossId: 'reliquary_choir',
    name: 'Shattered Oculus of the Choir',
    subtitle: 'Choir Reliquary Relic',
    color: '#f472b6',
    glyph: '◉',
    desc: '+16% Energy Shield, +15% Minion Damage, +12% Essence Regen',
    stats: { esPct: 16, minionDmgPct: 15, manaRegenPct: 12 },
  },
  relic_cistern_heartstone: {
    id: 'relic_cistern_heartstone',
    bossId: 'reliquary_heart',
    name: 'Abyssal Heartstone of the Cistern',
    subtitle: 'Apex Reliquary Relic',
    color: '#fbbf24',
    glyph: '✦',
    desc: '+10% All Damage, +6% All Resistances, +10% Max Life, +15% Magic Find',
    stats: { dmgPct: 10, resAll: 6, maxLifePct: 10, magicFind: 15 },
  },
};

export interface ReliquaryBossDef {
  id: string;
  order: number;
  name: string;
  title: string;
  spr: 'reliquary_warden' | 'reliquary_twins' | 'reliquary_bellringer' | 'reliquary_choir' | 'reliquary_heart';
  color: string;
  accent: string;
  arenaTheme: string;
  hpMult: number;
  dmgMult: number;
  sizeW: number;
  sizeH: number;
  relicId: string;
  mechanicSummary: string;
  wipeRule: string;
  lore: string;
}

export const RELIQUARY_BOSSES: ReliquaryBossDef[] = [
  {
    id: 'reliquary_warden',
    order: 1,
    name: 'Thalassar',
    title: 'The Gate Warden',
    spr: 'reliquary_warden',
    color: '#38bdf8',
    accent: '#0ea5e9',
    arenaTheme: 'floodgate',
    hpMult: 1.0,
    dmgMult: 1.0,
    sizeW: 112,
    sizeH: 136,
    relicId: 'relic_floodgate_seal',
    mechanicSummary: 'Shielded atop the Floodgate Dais — answer the Rim Oracle hymn in exact pitch & order (3 chimes, escalating 4 → 5 on later cycles) to break his seal for a 22s Damage Phase.',
    wipeRule: 'Attuning an Oracle out of order snaps an Anchor Chain and heals Thalassar; breaking all 3 Anchor Chains collapses the Floodgate (Encounter Wipe).',
    lore: 'An ancient iron-clad sluice colossus fused to the cistern floodgates by salt, chains, and roaring turbines.',
  },
  {
    id: 'reliquary_twins',
    order: 2,
    name: 'Vespera & Nyx',
    title: 'The Twin Refractions',
    spr: 'reliquary_twins',
    color: '#c084fc',
    accent: '#e879f9',
    arenaTheme: 'mirror_basin',
    hpMult: 1.32,
    dmgMult: 1.15,
    sizeW: 50,
    sizeH: 58,
    relicId: 'relic_mirror_prism',
    mechanicSummary: 'Linked refractions swap an immune Mirror Shield — stand inside the glowing Still Water ring to pierce the shield and avoid dark Riptide zones.',
    wipeRule: 'Lingering in Riptide builds 100% Instability and collapses the reflection (Encounter Wipe).',
    lore: 'Two mirrored specters born when an arch-mage drowned beside her silver looking-glass.',
  },
  {
    id: 'reliquary_bellringer',
    order: 3,
    name: 'Malgorith',
    title: 'The Sunken Bellringer',
    spr: 'reliquary_bellringer',
    color: '#fb923c',
    accent: '#ef4444',
    arenaTheme: 'belfry_well',
    hpMult: 1.65,
    dmgMult: 1.28,
    sizeW: 58,
    sizeH: 68,
    relicId: 'relic_knell_clapper',
    mechanicSummary: 'Strikes a colossal cracked bronze bell that sends shockwave rings and summons Tolling Censors; interrupt his 3-chime Requiem by shattering resonant chimes.',
    wipeRule: 'Allowing the 3rd Requiem Toll to complete shatters all eardrums (Encounter Wipe).',
    lore: 'He tolls the submerged belfry for every diver the Reliquary claimed before dawn.',
  },
  {
    id: 'reliquary_choir',
    order: 4,
    name: 'Ocularis',
    title: 'The Weeping Choir',
    spr: 'reliquary_choir',
    color: '#f472b6',
    accent: '#a855f7',
    arenaTheme: 'choir_vault',
    hpMult: 2.05,
    dmgMult: 1.42,
    sizeW: 60,
    sizeH: 62,
    relicId: 'relic_choir_oculus',
    mechanicSummary: 'A floating cathedral of pale eyes and weeping choir masks that fires sweeping harmonic beams and spawns Echo Constructs that tether and heal it.',
    wipeRule: 'Letting 3 Echo Constructs complete their Harmonic Tether triggers Chorale Collapse (Encounter Wipe).',
    lore: 'A hundred drowned cantors stitched into a single floating reliquary of ivory and glass.',
  },
  {
    id: 'reliquary_heart',
    order: 5,
    name: 'The Heart of the Cistern',
    title: 'Abyssal Leviathan Core',
    spr: 'reliquary_heart',
    color: '#fbbf24',
    accent: '#f43f5e',
    arenaTheme: 'abyssal_heart',
    hpMult: 2.65,
    dmgMult: 1.60,
    sizeW: 68,
    sizeH: 70,
    relicId: 'relic_cistern_heartstone',
    mechanicSummary: '3-phase apex encounter: P1 Echo Pillars, P2 Rising Floodwater + Still Water shield break, P3 splits into 3 Orbiting Abyssal Cores (kill within 8s) + carry Core Relic to Sealing Pedestal.',
    wipeRule: 'Failing to destroy all 3 Orbiting Cores within 8s of the first core falling triggers Abyssal Reformation (Encounter Wipe).',
    lore: 'The beating crystalline engine at the bottom of the Reliquary, drinking echoes from every grave above.',
  },
];

export const RELIQUARY_BOSS_BY_ID: Record<string, ReliquaryBossDef> = Object.fromEntries(
  RELIQUARY_BOSSES.map(b => [b.id, b])
);

export type CisternEnemyKind =
  | 'brine_cantor'
  | 'looking_glass_husk'
  | 'anchor_dredger'
  | 'echo_bell_drone'
  | 'salt_veined_sentinel'
  | 'riptide_larva';

export type CisternEnemyLegacyId =
  | CisternEnemyKind
  | 'drowned_acolyte'
  | 'mirror_husk'
  | 'cistern_dredger'
  | 'echo_construct';

export type CisternEnemyBehavior =
  | 'brine_chant'
  | 'gaze_freeze'
  | 'anchor_dredge'
  | 'bell_tether'
  | 'wall_sentinel'
  | 'basin_larva';

export type CisternDeathFxKind = 'empty_water' | 'shatter_glass' | 'bronze_brine' | 'echo_shatter' | 'salt_burst' | 'brine_pop';

export interface CisternEnemyDef {
  id: CisternEnemyKind;
  name: string;
  hpMult: number;
  dmgMult: number;
  speed: number;
  w: number;
  h: number;
  behavior: CisternEnemyBehavior;
  aerial?: boolean;
  elite?: boolean;
  kbResist?: number;
  elem: 'cold' | 'chaos' | 'phys' | 'light' | 'void';
  color: string;
  telegraphColor: string;
  deathFx: CisternDeathFxKind;
  desc: string;
}

export function normalizeCisternEnemyKind(raw: string): CisternEnemyKind {
  const k = String(raw || '').replace(/^cistern_/, '');
  if (k === 'brine_cantor' || k === 'drowned_acolyte') return 'brine_cantor';
  if (k === 'looking_glass_husk' || k === 'mirror_husk') return 'looking_glass_husk';
  if (k === 'anchor_dredger' || k === 'dredger') return 'anchor_dredger';
  if (k === 'echo_bell_drone' || k === 'echo_construct') return 'echo_bell_drone';
  if (k === 'salt_veined_sentinel' || k === 'salt_sentinel') return 'salt_veined_sentinel';
  if (k === 'riptide_larva' || k === 'larva') return 'riptide_larva';
  return 'brine_cantor';
}

export const CISTERN_ENEMIES: Record<CisternEnemyKind, CisternEnemyDef> = {
  brine_cantor: {
    id: 'brine_cantor',
    name: 'Brine Cantor',
    hpMult: 1.0,
    dmgMult: 0.96,
    speed: 62,
    w: 24,
    h: 38,
    behavior: 'brine_chant',
    elem: 'cold',
    color: '#22d3ee',
    telegraphColor: '#38bdf8',
    deathFx: 'empty_water',
    desc: 'Robed, drowned-masked cantor with a staff of channels; chants until pressurized brine rises in a lane.',
  },
  looking_glass_husk: {
    id: 'looking_glass_husk',
    name: 'Looking-Glass Husk',
    hpMult: 1.15,
    dmgMult: 1.28,
    speed: 104,
    w: 24,
    h: 38,
    behavior: 'gaze_freeze',
    elem: 'chaos',
    color: '#e2e8f0',
    telegraphColor: '#f43f5e',
    deathFx: 'shatter_glass',
    desc: 'Hollow mirrored humanoid with a cracked silver face. Freezes rigidly when aimed at; lunges violently when ignored.',
  },
  anchor_dredger: {
    id: 'anchor_dredger',
    name: 'Anchor Dredger',
    hpMult: 1.85,
    dmgMult: 1.32,
    speed: 48,
    w: 36,
    h: 44,
    behavior: 'anchor_dredge',
    kbResist: 0.72,
    elem: 'phys',
    color: '#b48342',
    telegraphColor: '#fbbf24',
    deathFx: 'bronze_brine',
    desc: 'Heavy oxidized bronze diving suit hauling a chain anchor; slams brine shockwaves and hooks divers toward pits.',
  },
  echo_bell_drone: {
    id: 'echo_bell_drone',
    name: 'Echo Bell-Drone',
    hpMult: 1.12,
    dmgMult: 1.02,
    speed: 82,
    w: 28,
    h: 32,
    behavior: 'bell_tether',
    aerial: true,
    elem: 'light',
    color: '#7dd3fc',
    telegraphColor: '#c084fc',
    deathFx: 'echo_shatter',
    desc: 'Floating etched glass bell-oculus that tethers bosses and elites with harmonic healing until shattered.',
  },
  salt_veined_sentinel: {
    id: 'salt_veined_sentinel',
    name: 'Salt-Veined Sentinel',
    hpMult: 2.35,
    dmgMult: 1.42,
    speed: 56,
    w: 34,
    h: 50,
    behavior: 'wall_sentinel',
    elite: true,
    kbResist: 0.85,
    elem: 'cold',
    color: '#cbd5e1',
    telegraphColor: '#e0f2fe',
    deathFx: 'salt_burst',
    desc: 'Tall carved gate-statue veined with glowing salt crystals that steps off the masonry wall to hold plates and cleave intruders.',
  },
  riptide_larva: {
    id: 'riptide_larva',
    name: 'Riptide Larva',
    hpMult: 0.58,
    dmgMult: 0.78,
    speed: 92,
    w: 26,
    h: 14,
    behavior: 'basin_larva',
    elem: 'cold',
    color: '#0ea5e9',
    telegraphColor: '#2dd4bf',
    deathFx: 'brine_pop',
    desc: 'Low undulating bioluminescent brine worm hugging basin floors, leaving surging brine trails that force constant movement.',
  },
};

export interface CisternStageDef {
  stage: number;
  id: string;
  name: string;
  subtitle: string;
  kind: 'approach' | 'boss' | 'puzzle' | 'interlude' | 'final_boss' | 'loot';
  checkpoint: boolean;
  bossId?: string;
  objective: string;
  wipeHint: string;
}

export const CISTERN_RAID_STAGES: CisternStageDef[] = [
  {
    stage: 1,
    id: 'drowned_gate',
    name: 'Stage I — The Drowned Gate',
    subtitle: 'Approach · Rising Floodwater & Brazier Sequence',
    kind: 'approach',
    checkpoint: true,
    objective: 'Light the 3 Sluice Braziers in the flashed symbol order before the floodwater submerges the chamber.',
    wipeHint: 'Drowning in floodwater or lighting a brazier out of order resets Stage I cleanly (0 lives lost).',
  },
  {
    stage: 2,
    id: 'gate_warden',
    name: 'Stage II — Thalassar, The Gate Warden',
    subtitle: 'Encounter 1 · Add Waves & Echo Pillar Sequence',
    kind: 'boss',
    checkpoint: true,
    bossId: 'reliquary_warden',
    objective: 'Defeat Thalassar. When immune, shatter the 3 Echo Pillars in their flashed order and memorize the symbols for Stage III!',
    wipeHint: 'Wrong Echo Pillar order causes an Encounter Wipe (0 lives lost). True HP death costs 1 Life.',
  },
  {
    stage: 3,
    id: 'whispering_gallery',
    name: 'Stage III — The Whispering Gallery',
    subtitle: 'Puzzle · Echo Memory Statues',
    kind: 'puzzle',
    checkpoint: true,
    objective: 'Approach each statue to hear its whispered symbol, then activate the 3 statues in Stage II’s exact Echo Pillar order.',
    wipeHint: 'Activating the wrong statue curses you and unleashes a Mirror Sentinel.',
  },
  {
    stage: 4,
    id: 'twin_refractions',
    name: 'Stage IV — Vespera & Nyx, The Twin Refractions',
    subtitle: 'Encounter 2 · Still Water Shield Break & Riptide Instability',
    kind: 'boss',
    checkpoint: true,
    bossId: 'reliquary_twins',
    objective: 'Stand inside the glowing Still Water ring to break the shielded twin’s Refraction barrier. Stay out of dark Riptide zones!',
    wipeHint: 'Reaching 100% Riptide Instability causes a Position Wipe (0 lives lost).',
  },
  {
    stage: 5,
    id: 'collapsing_span',
    name: 'Stage V — The Collapsing Span',
    subtitle: 'Interlude · Crumbling Bridge & Gaze-Sensitive Mirror Husks',
    kind: 'interlude',
    checkpoint: true,
    objective: 'Cross the crumbling cistern spans to the Inner Sanctum gate. Don’t stare at Mirror Husks too long or they lunge!',
    wipeHint: 'Falling into the abyss resets you to the start of the span (0 lives lost).',
  },
  {
    stage: 6,
    id: 'heart_of_cistern',
    name: 'Stage VI — The Heart of the Cistern',
    subtitle: 'Final Boss · 3 Phases · Orbiting Cores & Relic Sealing',
    kind: 'final_boss',
    checkpoint: true,
    bossId: 'reliquary_heart',
    objective: 'P1: Break Echo Pillars in order. P2: Survive floodwater & attack from Still Water. P3: Destroy all 3 Orbiting Cores within 8s, then carry the Core Relic to the Sealing Pedestal!',
    wipeHint: 'Failing the 8s Orbiting Core sync triggers Abyssal Reformation (Encounter Wipe, 0 lives lost).',
  },
  {
    stage: 7,
    id: 'reliquary_vault',
    name: 'Vault of Echoes — Loot & Triumph Check',
    subtitle: 'Cistern Reliquary Cleared',
    kind: 'loot',
    checkpoint: false,
    objective: 'Claim your Reliquary Relic, Raid Set roll, Legendary Gem, and Triumphs.',
    wipeHint: '',
  },
];

// ============================================================================
// RELIQUARY SESSION STATE (SEAL KEY GATING)
// ============================================================================
export interface ReliquaryState {
  sealKeys: number;
  gateUnlocked: boolean;
  activeLadderIndex: number; // 0..4
  clearedBossIds: string[];
  relics: string[];
  cisternClears: number;
  flawlessCisternClears: number;
  bestCisternTimeSec: number | null;
  totalAttempts: number;
}

export function createDefaultReliquaryState(): ReliquaryState {
  return {
    sealKeys: 1, // Starter Seal Key once endgame is reached or earned from bosses
    gateUnlocked: false,
    activeLadderIndex: 0,
    clearedBossIds: [],
    relics: [],
    cisternClears: 0,
    flawlessCisternClears: 0,
    bestCisternTimeSec: null,
    totalAttempts: 0,
  };
}

export function ensureReliquaryState(raw: any): ReliquaryState {
  const def = createDefaultReliquaryState();
  if (!raw || typeof raw !== 'object') return def;
  return {
    sealKeys: Math.max(0, Math.floor(Number(raw.sealKeys ?? def.sealKeys) || 0)),
    gateUnlocked: !!raw.gateUnlocked,
    activeLadderIndex: Math.max(0, Math.min(RELIQUARY_BOSSES.length - 1, Math.floor(Number(raw.activeLadderIndex) || 0))),
    clearedBossIds: Array.isArray(raw.clearedBossIds) ? Array.from(new Set(raw.clearedBossIds.map(String))) : [],
    relics: Array.isArray(raw.relics) ? Array.from(new Set(raw.relics.map(String))) : [],
    cisternClears: Math.max(0, Math.floor(Number(raw.cisternClears) || 0)),
    flawlessCisternClears: Math.max(0, Math.floor(Number(raw.flawlessCisternClears) || 0)),
    bestCisternTimeSec: typeof raw.bestCisternTimeSec === 'number' && raw.bestCisternTimeSec > 0 ? raw.bestCisternTimeSec : null,
    totalAttempts: Math.max(0, Math.floor(Number(raw.totalAttempts) || 0)),
  };
}

export function unlockReliquaryWithSealKey(state: ReliquaryState): { ok: boolean; reason?: string } {
  if (state.gateUnlocked) return { ok: true };
  if (state.sealKeys < 1) {
    return { ok: false, reason: 'Requires 1 Reliquary Seal Key (dropped by Pinnacles, Astrolabe Bosses & Spire Wardens).' };
  }
  state.sealKeys -= 1;
  state.gateUnlocked = true;
  state.totalAttempts += 1;
  return { ok: true };
}

export function lockReliquaryOnFailure(state: ReliquaryState): void {
  // Failing on ANY Reliquary boss locks the gate again until another Seal Key is spent
  state.gateUnlocked = false;
}

export function recordReliquaryBossClear(state: ReliquaryState, bossId: string): { newlyCleared: boolean; relicGranted: ReliquaryRelicDef | null } {
  const boss = RELIQUARY_BOSS_BY_ID[bossId];
  if (!boss) return { newlyCleared: false, relicGranted: null };
  const newlyCleared = !state.clearedBossIds.includes(bossId);
  if (newlyCleared) state.clearedBossIds.push(bossId);
  let relicGranted: ReliquaryRelicDef | null = null;
  if (boss.relicId && !state.relics.includes(boss.relicId)) {
    state.relics.push(boss.relicId);
    relicGranted = RELIQUARY_RELICS[boss.relicId] || null;
  }
  if (boss.order >= state.activeLadderIndex + 1 && boss.order < RELIQUARY_BOSSES.length) {
    state.activeLadderIndex = boss.order;
  }
  return { newlyCleared, relicGranted };
}

export function aggregateReliquaryRelics(relicIds: string[] | undefined): Record<string, number> {
  const out: Record<string, number> = {};
  if (!Array.isArray(relicIds)) return out;
  for (const id of relicIds) {
    const def = RELIQUARY_RELICS[id];
    if (!def) continue;
    for (const [k, v] of Object.entries(def.stats)) {
      out[k] = (out[k] || 0) + v;
    }
  }
  return out;
}

// ============================================================================
// TRIUMPHS RECORD BOOK (524 ACCOUNT-WIDE FEATS) & COSMETIC TITLES (25)
// All tracking runs 100% client-side; ONLY newly completed Triumph IDs or newly
// equipped Titles are sent to the multiplayer server to preserve WebSocket bandwidth.
// ============================================================================

export type TriumphCategory =
  | 'cistern'
  | 'reliquary'
  | 'combat'
  | 'slayer'
  | 'bosses'
  | 'crafting'
  | 'collection'
  | 'progression'
  | 'endgame'
  | 'mastery';

export const TRIUMPH_CATEGORY_META: Record<TriumphCategory, { label: string; icon: string; color: string }> = {
  cistern:     { label: 'Cistern Raid',   icon: '◈', color: '#38bdf8' },
  reliquary:   { label: 'Reliquary',      icon: '⛨', color: '#c084fc' },
  combat:      { label: 'Combat',         icon: '⚔', color: '#facc15' },
  slayer:      { label: 'Slayer',         icon: '☠', color: '#f87171' },
  bosses:      { label: 'Bosses',         icon: '♛', color: '#f59e0b' },
  crafting:    { label: 'Crafting',       icon: '⚒', color: '#fb923c' },
  collection:  { label: 'Collection',     icon: '❖', color: '#34d399' },
  progression: { label: 'Progression',    icon: '★', color: '#a78bfa' },
  endgame:     { label: 'Endgame & Co-op',icon: '▲', color: '#818cf8' },
  mastery:     { label: 'Mastery',        icon: '✦', color: '#e2e8f0' },
};

export interface ClientTriumphStats {
  totalKills: number;
  rareKills: number;
  bossKills: number;
  burnKills: number;
  poisonKills: number;
  chillKills: number;
  shockKills: number;
  bleedKills: number;
  bestRunKills: number;
  maxHit: number;
  bestDummyDps: number;
  critsLanded: number;
  overcritsLanded: number;
  parriesTotal: number;
  dodgesTotal: number;
  skillsCast: number;
  minionsSummoned: number;
  pinnacleKillsTotal: number;
  maxPinnacleTier: number;
  pinnacleKillsById: Record<string, number>;
  pinnacleTierById: Record<string, number>;
  secretBossKills: number;
  maxTrialRite: number;
  crestHuntKills: number;
  craftOrbsUsed: number;
  maxItemEnhance: number;
  enhancesTotal: number;
  corruptsUsed: number;
  vowsUsed: number;
  usedVowTwin: number;
  usedVowPruning: number;
  usedVowWard: number;
  linkersUsed: number;
  sealsAndAnnulsUsed: number;
  itemsSalvaged: number;
  goldEarned: number;
  shardsEarned: number;
  uniquesFound: number;
  gemsFound: number;
  maxGemRank: number;
  jewelsFound: number;
  setPiecesFound: number;
  runesSocketed: number;
  maxIlvl: number;
  maxHeroLvl: number;
  maxPrestigeLvl: number;
  maxDepth: number;
  clearedRegions: string[];
  overflowUnlocked: number;
  heroesCreated: number;
  classesAt100: number;
  racesUnlocked: number;
  maxWebPtsSpent: number;
  maxSpireFloor: number;
  astrolabesCleared: number;
  maxAstrolabeTier: number;
  partiesJoined: number;
  alliesRevived: number;
  tradesCompleted: number;
  cisternClears: number;
  cisternFlawless: number;
  cisternBestSec: number;
  reliquaryBossClears: number;
  sealKeysEarned: number;
}

export function createDefaultTriumphStats(): ClientTriumphStats {
  return {
    totalKills: 0,
    rareKills: 0,
    bossKills: 0,
    burnKills: 0,
    poisonKills: 0,
    chillKills: 0,
    shockKills: 0,
    bleedKills: 0,
    bestRunKills: 0,
    maxHit: 0,
    bestDummyDps: 0,
    critsLanded: 0,
    overcritsLanded: 0,
    parriesTotal: 0,
    dodgesTotal: 0,
    skillsCast: 0,
    minionsSummoned: 0,
    pinnacleKillsTotal: 0,
    maxPinnacleTier: 0,
    pinnacleKillsById: {},
    pinnacleTierById: {},
    secretBossKills: 0,
    maxTrialRite: 0,
    crestHuntKills: 0,
    craftOrbsUsed: 0,
    maxItemEnhance: 0,
    enhancesTotal: 0,
    corruptsUsed: 0,
    vowsUsed: 0,
    usedVowTwin: 0,
    usedVowPruning: 0,
    usedVowWard: 0,
    linkersUsed: 0,
    sealsAndAnnulsUsed: 0,
    itemsSalvaged: 0,
    goldEarned: 0,
    shardsEarned: 0,
    uniquesFound: 0,
    gemsFound: 0,
    maxGemRank: 0,
    jewelsFound: 0,
    setPiecesFound: 0,
    runesSocketed: 0,
    maxIlvl: 1,
    maxHeroLvl: 1,
    maxPrestigeLvl: 0,
    maxDepth: 1,
    clearedRegions: [],
    overflowUnlocked: 0,
    heroesCreated: 1,
    classesAt100: 0,
    racesUnlocked: 0,
    maxWebPtsSpent: 0,
    maxSpireFloor: 0,
    astrolabesCleared: 0,
    maxAstrolabeTier: 0,
    partiesJoined: 0,
    alliesRevived: 0,
    tradesCompleted: 0,
    cisternClears: 0,
    cisternFlawless: 0,
    cisternBestSec: 0,
    reliquaryBossClears: 0,
    sealKeysEarned: 0,
  };
}

export function ensureTriumphStats(raw: any): ClientTriumphStats {
  const def = createDefaultTriumphStats();
  if (!raw || typeof raw !== 'object') return def;
  const out: any = { ...def };
  for (const k of Object.keys(def) as (keyof ClientTriumphStats)[]) {
    if (k === 'pinnacleKillsById' || k === 'pinnacleTierById') {
      const src = raw[k];
      out[k] = src && typeof src === 'object' && !Array.isArray(src) ? { ...src } : {};
    } else if (k === 'clearedRegions') {
      out[k] = Array.isArray(raw[k]) ? Array.from(new Set(raw[k].map(String))) : [];
    } else {
      const n = Number(raw[k]);
      out[k] = Number.isFinite(n) && n >= 0 ? n : def[k];
    }
  }
  return out as ClientTriumphStats;
}

export type TriumphStatRule =
  | { kind: 'stat'; key: keyof ClientTriumphStats; target: number; mode?: 'gte' | 'ltePositive' }
  | { kind: 'pinnacleKills'; bossId: string; target: number }
  | { kind: 'pinnacleTier'; bossId: string; target: number }
  | { kind: 'region'; regionId: string }
  | { kind: 'allRegions'; target: number }
  | { kind: 'triumphCount'; target: number }
  | { kind: 'triumphPoints'; target: number };

export interface TriumphDef {
  id: string;
  category: TriumphCategory;
  name: string;
  desc: string;
  points: number;
  icon: string;
  color: string;
  secret?: boolean;
  rule?: TriumphStatRule;
}

const ROMAN_TIERS = [
  'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X',
  'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'
];

function fmtCompact(n: number): string {
  if (n >= 1e15) return `${(n / 1e15).toFixed(n % 1e15 === 0 ? 0 : 1)}Q`;
  if (n >= 1e12) return `${(n / 1e12).toFixed(n % 1e12 === 0 ? 0 : 1)}T`;
  if (n >= 1e9) return `${(n / 1e9).toFixed(n % 1e9 === 0 ? 0 : 1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(n % 1e6 === 0 ? 0 : 1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(n % 1e3 === 0 ? 0 : 1)}K`;
  return String(n);
}

function makeLadderTriumphs(cfg: {
  idPrefix: string;
  category: TriumphCategory;
  titlePrefix: string;
  descFn: (val: number) => string;
  statKey: keyof ClientTriumphStats;
  targets: number[];
  icon: string;
  color: string;
  basePts?: number;
  stepPts?: number;
  mode?: 'gte' | 'ltePositive';
}): TriumphDef[] {
  const basePts = cfg.basePts ?? 10;
  const stepPts = cfg.stepPts ?? 8;
  return cfg.targets.map((target, idx) => ({
    id: `${cfg.idPrefix}_${idx + 1}`,
    category: cfg.category,
    name: `${cfg.titlePrefix} ${ROMAN_TIERS[idx] || idx + 1}`,
    desc: cfg.descFn(target),
    points: basePts + idx * stepPts,
    icon: cfg.icon,
    color: cfg.color,
    rule: { kind: 'stat', key: cfg.statKey, target, mode: cfg.mode || 'gte' },
  }));
}

const CORE_TRIUMPHS: TriumphDef[] = [
  // ORIGINAL CISTERN RELIQUARY RAID (8)
  { id: 'tri_cistern_clear', category: 'cistern', name: 'Diver of the Cistern', desc: 'Complete all 6 stages of The Cistern Reliquary raid.', points: 50, icon: '◈', color: '#38bdf8' },
  { id: 'tri_cistern_flawless', category: 'cistern', name: 'Unbroken Echo', desc: 'Clear The Cistern Reliquary with zero true deaths and zero encounter wipes.', points: 100, icon: '✦', color: '#fbbf24' },
  { id: 'tri_cistern_speed', category: 'cistern', name: 'Before the Tide Rises', desc: 'Complete The Cistern Reliquary in under 10 minutes.', points: 75, icon: '⚡', color: '#22d3ee' },
  { id: 'tri_cistern_no_wipe', category: 'cistern', name: 'Flawless Choreography', desc: 'Clear The Cistern Reliquary without triggering a single Encounter Wipe.', points: 75, icon: '☽', color: '#6ee7ff' },
  { id: 'tri_cistern_gallery_perfect', category: 'cistern', name: 'Eidetic Memory', desc: 'Solve The Whispering Gallery on the first try with zero wrong statues.', points: 40, icon: '◉', color: '#a78bfa' },
  { id: 'tri_cistern_still_water', category: 'cistern', name: 'Calm in the Riptide', desc: 'Defeat Vespera & Nyx while keeping Riptide Instability under 40%.', points: 50, icon: '☤', color: '#c084fc' },
  { id: 'tri_cistern_cores_fast', category: 'cistern', name: 'Tri-Core Execution', desc: 'Shatter all 3 Orbiting Abyssal Cores within 4 seconds of the first falling.', points: 65, icon: '♛', color: '#f43f5e' },
  { id: 'tri_cistern_solo', category: 'cistern', name: 'Lone Reliquary Seal', desc: 'Complete The Cistern Reliquary completely solo.', points: 60, icon: '⛨', color: '#34d399' },

  // ORIGINAL RELIQUARY OF ECHOES 5-BOSS LADDER (5)
  { id: 'tri_req_warden', category: 'reliquary', name: 'Floodgate Breaker', desc: 'Defeat Thalassar, The Gate Warden in the Reliquary of Echoes.', points: 25, icon: '⛨', color: '#38bdf8' },
  { id: 'tri_req_twins', category: 'reliquary', name: 'Mirror Shatterer', desc: 'Defeat Vespera & Nyx, The Twin Refractions.', points: 35, icon: '◈', color: '#c084fc' },
  { id: 'tri_req_bellringer', category: 'reliquary', name: 'Silencer of the Knell', desc: 'Defeat Malgorith, The Sunken Bellringer.', points: 45, icon: '⍾', color: '#fb923c' },
  { id: 'tri_req_choir', category: 'reliquary', name: 'Blind the Choir', desc: 'Defeat Ocularis, The Weeping Choir.', points: 55, icon: '◉', color: '#f472b6' },
  { id: 'tri_req_all_relics', category: 'reliquary', name: 'Curator of the Reliquary', desc: 'Collect all 5 Exclusive Reliquary Relics from the 5-boss ladder.', points: 90, icon: '✦', color: '#fbbf24' },

  // ORIGINAL COMBAT MASTERY (5)
  { id: 'tri_overcrit_t2', category: 'combat', name: 'Beyond Certainty', desc: 'Land an Overcrit (Tier 2 !!) with a Crit-specialist class or ascendancy.', points: 30, icon: '‼', color: '#ff8c1a' },
  { id: 'tri_overcrit_t3', category: 'combat', name: 'Apex Executioner', desc: 'Land an Apex Overcrit (Tier 3 !!!) exceeding 200% Critical Strike Chance.', points: 60, icon: '✦', color: '#ff3b7f' },
  { id: 'tri_buckler_parry', category: 'combat', name: 'Iron Deflection', desc: 'Execute 10 successful Buckler Parries in a single life.', points: 30, icon: '⛨', color: '#93c5fd' },
  { id: 'tri_low_life_brink', category: 'combat', name: 'Oath of the Brink', desc: 'Defeat a Boss while bound by Covenant of the Brink (Always Low Life).', points: 45, icon: '☠', color: '#ef4444' },
  { id: 'tri_dummy_100k', category: 'combat', name: 'Harbor Tactician', desc: 'Sustain 25,000+ DPS on a Dry Harbor Smart Dummy.', points: 35, icon: '⚔', color: '#facc15' },

  // ORIGINAL ENDGAME & PINNACLE (3)
  { id: 'tri_pinnacle_t5', category: 'endgame', name: 'Sovereign Slayer', desc: 'Defeat any Pinnacle Boss at Tier 5 or higher.', points: 50, icon: '♛', color: '#f59e0b' },
  { id: 'tri_spire_25', category: 'endgame', name: 'Spire Climber', desc: 'Reach Floor 25 in the Endless Spire.', points: 50, icon: '▲', color: '#818cf8' },
  { id: 'tri_six_link', category: 'endgame', name: 'Prism Weaver', desc: 'Expand any Skill Slot to 5 Support Sockets using Linker Prisms.', points: 40, icon: '◇', color: '#2dd4bf' },

  // ORIGINAL PROGRESSION & COLLECTION (3)
  { id: 'tri_skill_rank5', category: 'mastery', name: 'Grandmaster of Craft', desc: 'Train any active Skill to Rank 5 or higher.', points: 30, icon: '★', color: '#fcd34d' },
  { id: 'tri_set_4pc', category: 'mastery', name: 'Regalia Complete', desc: 'Activate a 4-piece or higher Armor Set bonus.', points: 40, icon: '❖', color: '#4ade80' },
  { id: 'tri_triumph_12', category: 'mastery', name: 'Chronicler of Graves', desc: 'Unlock at least 12 Triumphs in your Account Record Book.', points: 75, icon: '❖', color: '#e2e8f0', rule: { kind: 'triumphCount', target: 12 } },
];

const PINNACLE_META: Array<{ id: string; short: string; full: string; color: string }> = [
  { id: 'pinnacle_vaelor', short: 'Vaelor', full: 'Vaelor, Warden of Wax & Rust', color: '#fb923c' },
  { id: 'pinnacle_nyxara', short: 'Nyxara', full: 'Nyxara, Warden of Glass & Ink', color: '#c084fc' },
  { id: 'pinnacle_malakor', short: 'Malakor', full: 'Malakor, Sovereign of Ash', color: '#f43f5e' },
  { id: 'pinnacle_aurelius', short: 'Aurelius', full: 'Aurelius, The Gilded Eclipse', color: '#facc15' },
  { id: 'pinnacle_vexarion', short: 'Vexarion', full: 'Vexarion, The Void Sovereign', color: '#818cf8' },
];

const REGION_TRIUMPH_META: Array<{ id: string; name: string; title: string; color: string }> = [
  { id: 'whisperwood', name: 'Whisperwood', title: 'Salt-Rim Walker', color: '#86efac' },
  { id: 'moss_crypt', name: 'Moss Crypt', title: 'Prism Breaker', color: '#6ee7ff' },
  { id: 'sunken_aqueduct', name: 'Sunken Aqueduct', title: 'Ink-Stack Diver', color: '#60a5fa' },
  { id: 'thornmire', name: 'Thornmire', title: 'Tallow Burner', color: '#fbbf24' },
  { id: 'obsidian_vault', name: 'Obsidian Vault', title: 'Vault Breacher', color: '#c084fc' },
  { id: 'elder_sanctum', name: 'Elder Sanctum', title: 'Sanctum Banisher', color: '#f472b6' },
  { id: 'ashen_citadel', name: 'Ashen Citadel', title: 'Cistern Breaker', color: '#f97316' },
];

function buildExpandedTriumphs(): TriumphDef[] {
  const out: TriumphDef[] = [];

  // 1. SLAYER & AILMENTS (70)
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_kills',
      category: 'slayer',
      titlePrefix: 'Grave Harvester',
      descFn: (v) => `Slay ${fmtCompact(v)} total enemies across your account.`,
      statKey: 'totalKills',
      targets: [10, 40, 100, 250, 500, 1000, 2000, 4000, 8000, 15000, 25000, 40000, 60000, 80000, 100000],
      icon: '☠',
      color: '#f87171',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_rare_kills',
      category: 'slayer',
      titlePrefix: 'Elite Hunter',
      descFn: (v) => `Slay ${fmtCompact(v)} Rare monsters.`,
      statKey: 'rareKills',
      targets: [1, 5, 15, 35, 75, 150, 300, 600, 1200, 2500, 5000, 10000],
      icon: '★',
      color: '#fde047',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_boss_kills',
      category: 'slayer',
      titlePrefix: 'Warden Bane',
      descFn: (v) => `Defeat ${fmtCompact(v)} Bosses across all zones and arenas.`,
      statKey: 'bossKills',
      targets: [1, 3, 8, 15, 30, 50, 85, 130, 200, 300, 400, 500],
      icon: '♛',
      color: '#fb923c',
      basePts: 15,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_burn_kills',
      category: 'slayer',
      titlePrefix: 'Ashen Pyromancer',
      descFn: (v) => `Slay ${fmtCompact(v)} Burning enemies.`,
      statKey: 'burnKills',
      targets: [10, 50, 200, 750, 2500],
      icon: '🔥',
      color: '#f97316',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_poison_kills',
      category: 'slayer',
      titlePrefix: 'Plague Apothecary',
      descFn: (v) => `Slay ${fmtCompact(v)} Poisoned enemies.`,
      statKey: 'poisonKills',
      targets: [10, 50, 200, 750, 2500],
      icon: '☣',
      color: '#4ade80',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_chill_kills',
      category: 'slayer',
      titlePrefix: 'Glacial Executioner',
      descFn: (v) => `Slay ${fmtCompact(v)} Chilled or Frozen enemies.`,
      statKey: 'chillKills',
      targets: [10, 50, 200, 750, 2500],
      icon: '❄',
      color: '#38bdf8',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_shock_kills',
      category: 'slayer',
      titlePrefix: 'Stormcaller',
      descFn: (v) => `Slay ${fmtCompact(v)} Shocked enemies.`,
      statKey: 'shockKills',
      targets: [10, 50, 200, 750, 2500],
      icon: '⚡',
      color: '#facc15',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_bleed_kills',
      category: 'slayer',
      titlePrefix: 'Crimson Butcher',
      descFn: (v) => `Slay ${fmtCompact(v)} Bleeding enemies.`,
      statKey: 'bleedKills',
      targets: [10, 50, 200, 750, 2500],
      icon: '🩸',
      color: '#ef4444',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_run_streak',
      category: 'slayer',
      titlePrefix: 'Relentless Rampage',
      descFn: (v) => `Slay ${fmtCompact(v)} enemies in a single expedition run.`,
      statKey: 'bestRunKills',
      targets: [20, 50, 100, 200, 350, 500],
      icon: '⚔',
      color: '#fb7185',
      basePts: 15,
      stepPts: 15,
    })
  );

  // 2. COMBAT RECORDS & MASTERY (75)
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_max_hit',
      category: 'combat',
      titlePrefix: 'Cataclysmic Strike',
      descFn: (v) => `Deal ${fmtCompact(v)}+ damage in a single hit.`,
      statKey: 'maxHit',
      targets: [100, 1e3, 5e3, 2.5e4, 1e5, 5e5, 2.5e6, 1e7, 5e7, 2.5e8, 1e9, 5e9, 2.5e10, 1e11, 2.5e11, 5e11],
      icon: '💥',
      color: '#facc15',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_dummy_dps',
      category: 'combat',
      titlePrefix: 'Harbor Crucible',
      descFn: (v) => `Sustain ${fmtCompact(v)}+ DPS on a Dry Harbor Smart Dummy.`,
      statKey: 'bestDummyDps',
      targets: [2.5e3, 1.5e4, 7.5e4, 3.5e5, 1.5e6, 1e7, 5e7, 2.5e8, 1e9, 1e10, 5e10, 2.5e11, 1e12, 5e12],
      icon: '⚔',
      color: '#fbbf24',
      basePts: 10,
      stepPts: 12,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_crits',
      category: 'combat',
      titlePrefix: 'Precision Duelist',
      descFn: (v) => `Land ${fmtCompact(v)} Critical Strikes.`,
      statKey: 'critsLanded',
      targets: [25, 100, 350, 1000, 3500, 10000, 25000, 60000, 125000, 250000],
      icon: '!',
      color: '#fde047',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_overcrits',
      category: 'combat',
      titlePrefix: 'Overcrit Virtuoso',
      descFn: (v) => `Land ${fmtCompact(v)} Overcrits (Tier 2 !! or Tier 3 !!!).`,
      statKey: 'overcritsLanded',
      targets: [1, 10, 35, 100, 350, 1000, 3500, 10000, 25000, 50000],
      icon: '‼',
      color: '#ff3b7f',
      basePts: 15,
      stepPts: 12,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_parries',
      category: 'combat',
      titlePrefix: 'Steel Bastion',
      descFn: (v) => `Execute ${fmtCompact(v)} lifetime Buckler Parries.`,
      statKey: 'parriesTotal',
      targets: [1, 5, 20, 60, 150, 400, 1000, 2500],
      icon: '⛨',
      color: '#93c5fd',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_dodges',
      category: 'combat',
      titlePrefix: 'Phantom Footwork',
      descFn: (v) => `Perform ${fmtCompact(v)} Dodge Rolls.`,
      statKey: 'dodgesTotal',
      targets: [15, 60, 200, 600, 1500, 3500, 7500, 15000],
      icon: '💨',
      color: '#67e8f9',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_skills_cast',
      category: 'combat',
      titlePrefix: 'Arcane Tempest',
      descFn: (v) => `Cast Active Skills ${fmtCompact(v)} times.`,
      statKey: 'skillsCast',
      targets: [25, 200, 1000, 5000, 25000],
      icon: '✦',
      color: '#c084fc',
      basePts: 10,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_minions',
      category: 'combat',
      titlePrefix: 'Commander of Bone & Ash',
      descFn: (v) => `Summon ${fmtCompact(v)} Minions or Constructs.`,
      statKey: 'minionsSummoned',
      targets: [5, 35, 150, 750],
      icon: '☠',
      color: '#a78bfa',
      basePts: 15,
      stepPts: 15,
    })
  );

  // 3. BOSSES, PINNACLES & TRIALS (70)
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_pin_kills',
      category: 'bosses',
      titlePrefix: 'Pinnacle Reckoning',
      descFn: (v) => `Defeat ${fmtCompact(v)} total Pinnacle Bosses.`,
      statKey: 'pinnacleKillsTotal',
      targets: [1, 2, 5, 10, 18, 28, 40, 55, 70, 85, 100, 150],
      icon: '♛',
      color: '#f59e0b',
      basePts: 20,
      stepPts: 12,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_pin_tier',
      category: 'bosses',
      titlePrefix: 'Titan Ascent',
      descFn: (v) => `Defeat any Pinnacle Boss at Tier ${v} or higher.`,
      statKey: 'maxPinnacleTier',
      targets: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      icon: '▲',
      color: '#fbbf24',
      basePts: 20,
      stepPts: 14,
    })
  );
  // 5 specific Pinnacle bosses x (4 kill tiers + 1 Tier-5 mastery) = 25
  for (const pb of PINNACLE_META) {
    [1, 3, 10, 25].forEach((k, idx) => {
      out.push({
        id: `tri_${pb.id}_k${idx + 1}`,
        category: 'bosses',
        name: `Bane of ${pb.short} ${ROMAN_TIERS[idx]}`,
        desc: `Defeat ${pb.full} ${k} time${k > 1 ? 's' : ''}.`,
        points: 20 + idx * 20,
        icon: '♛',
        color: pb.color,
        rule: { kind: 'pinnacleKills', bossId: pb.id, target: k },
      });
    });
    out.push({
      id: `tri_${pb.id}_t10`,
      category: 'bosses',
      name: `${pb.short}, Uncrowned`,
      desc: `Defeat ${pb.full} at Tier 6 or higher.`,
      points: 90,
      icon: '✦',
      color: pb.color,
      rule: { kind: 'pinnacleTier', bossId: pb.id, target: 6 },
    });
  }
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_secret_boss',
      category: 'bosses',
      titlePrefix: 'Hidden Sentinel Hunter',
      descFn: (v) => `Slay ${fmtCompact(v)} Secret Bosses.`,
      statKey: 'secretBossKills',
      targets: [1, 3, 8, 15, 30, 60],
      icon: '◉',
      color: '#34d399',
      basePts: 20,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_trial_rite',
      category: 'bosses',
      titlePrefix: 'Ascendancy Initiate',
      descFn: (v) => `Complete Ascendancy Rite ${ROMAN_TIERS[v - 1] || v}.`,
      statKey: 'maxTrialRite',
      targets: [1, 2, 3, 4],
      icon: '✧',
      color: '#9bf2ea',
      basePts: 25,
      stepPts: 20,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_crest_hunt',
      category: 'bosses',
      titlePrefix: 'Crest Prime Conqueror',
      descFn: (v) => `Defeat ${fmtCompact(v)} Crest Hunt Primes.`,
      statKey: 'crestHuntKills',
      targets: [1, 3, 5, 10, 20, 35, 60, 100],
      icon: '♛',
      color: '#60a5fa',
      basePts: 20,
      stepPts: 15,
    })
  );

  // 4. CRAFTING, FORGING & VOWS (65)
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_craft_orbs',
      category: 'crafting',
      titlePrefix: 'Harbor Artificer',
      descFn: (v) => `Spend ${fmtCompact(v)} Crafting Orbs or Augments.`,
      statKey: 'craftOrbsUsed',
      targets: [1, 5, 20, 50, 125, 250, 500, 1000, 1750, 2750, 3750, 5000],
      icon: '⚒',
      color: '#fb923c',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_enh_lvl',
      category: 'crafting',
      titlePrefix: 'Master Forging',
      descFn: (v) => `Enhance an item to +${v}.`,
      statKey: 'maxItemEnhance',
      targets: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      icon: '★',
      color: '#fde047',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_enh_cnt',
      category: 'crafting',
      titlePrefix: 'Anvil Relentless',
      descFn: (v) => `Perform ${fmtCompact(v)} item enhancements.`,
      statKey: 'enhancesTotal',
      targets: [1, 10, 35, 100, 250, 500],
      icon: '⚒',
      color: '#fbbf24',
      basePts: 10,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_corrupt',
      category: 'crafting',
      titlePrefix: 'Vaal Daredevil',
      descFn: (v) => `Apply ${fmtCompact(v)} Orbs of Corruption.`,
      statKey: 'corruptsUsed',
      targets: [1, 3, 10, 25, 60, 125, 250, 500],
      icon: '🩸',
      color: '#ff3b5c',
      basePts: 15,
      stepPts: 12,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_vows',
      category: 'crafting',
      titlePrefix: 'Oathbound Crafter',
      descFn: (v) => `Consume ${fmtCompact(v)} Crafting Vows / Omens.`,
      statKey: 'vowsUsed',
      targets: [1, 3, 10, 25, 60, 125, 250, 500],
      icon: '✧',
      color: '#c084fc',
      basePts: 15,
      stepPts: 15,
    }),
    { id: 'tri_vow_twin', category: 'crafting', name: 'Twin Echoed Craft', desc: 'Consume a Vow of Twin Echoes (2x Aug) while crafting.', points: 30, icon: '✧', color: '#38bdf8', rule: { kind: 'stat', key: 'usedVowTwin', target: 1 } },
    { id: 'tri_vow_pruning', category: 'crafting', name: 'Surgeon of Affixes', desc: 'Consume a Vow of the Pruning Knife (Low-iLvl) while crafting.', points: 30, icon: '✧', color: '#fb923c', rule: { kind: 'stat', key: 'usedVowPruning', target: 1 } },
    { id: 'tri_vow_ward', category: 'crafting', name: 'Cursed Yet Whole', desc: 'Consume a Vow of the Twice-Cursed (Safe Vaal) while corrupting.', points: 35, icon: '✧', color: '#f43f5e', rule: { kind: 'stat', key: 'usedVowWard', target: 1 } },
    { id: 'tri_vow_trinity', category: 'crafting', name: 'Keeper of Rare Vows', desc: 'Consume at least 5 Twin Echoes Vows across your crafting career.', points: 60, icon: '✦', color: '#6ee7ff', rule: { kind: 'stat', key: 'usedVowTwin', target: 5 } },
    ...makeLadderTriumphs({
      idPrefix: 'tri_linker',
      category: 'crafting',
      titlePrefix: 'Socket Architect',
      descFn: (v) => `Use ${fmtCompact(v)} Linker Prisms.`,
      statKey: 'linkersUsed',
      targets: [1, 5, 15, 40, 100],
      icon: '◇',
      color: '#2dd4bf',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_seals_annul',
      category: 'crafting',
      titlePrefix: 'Precision Fracture',
      descFn: (v) => `Use ${fmtCompact(v)} Fracturing Seals or Orbs of Annulment.`,
      statKey: 'sealsAndAnnulsUsed',
      targets: [1, 5, 15, 40, 100, 250],
      icon: '❖',
      color: '#fde047',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_salvage',
      category: 'crafting',
      titlePrefix: 'Scrap & Shards',
      descFn: (v) => `Salvage or sell ${fmtCompact(v)} pieces of gear.`,
      statKey: 'itemsSalvaged',
      targets: [5, 25, 100, 350, 1000, 3000],
      icon: '♻',
      color: '#94a3b8',
      basePts: 10,
      stepPts: 10,
    })
  );

  // 5. LOOT, WEALTH & COLLECTION (65)
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_gold',
      category: 'collection',
      titlePrefix: 'Harbor Tycoon',
      descFn: (v) => `Earn ${fmtCompact(v)} total Gold across your account.`,
      statKey: 'goldEarned',
      targets: [1e3, 5e3, 2e4, 7.5e4, 2.5e5, 7.5e5, 2e6, 5e6, 1e7, 1.5e7, 2e7, 2.5e7],
      icon: '◈',
      color: '#facc15',
      basePts: 10,
      stepPts: 12,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_shards',
      category: 'collection',
      titlePrefix: 'Soul Collector',
      descFn: (v) => `Collect ${fmtCompact(v)} Soul Shards.`,
      statKey: 'shardsEarned',
      targets: [10, 50, 200, 600, 2000, 6000, 15000, 35000, 65000, 100000],
      icon: '❖',
      color: '#d9a8ff',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_uniques',
      category: 'collection',
      titlePrefix: 'Relic Hoarder',
      descFn: (v) => `Obtain ${fmtCompact(v)} Unique items.`,
      statKey: 'uniquesFound',
      targets: [1, 3, 6, 12, 20, 30, 40, 50, 60, 75],
      icon: '★',
      color: '#ff9a47',
      basePts: 15,
      stepPts: 12,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_gems_found',
      category: 'collection',
      titlePrefix: 'Gemstone Vault',
      descFn: (v) => `Collect ${fmtCompact(v)} Legendary Gems.`,
      statKey: 'gemsFound',
      targets: [1, 3, 8, 18, 35, 65, 100],
      icon: '◆',
      color: '#38bdf8',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_gem_rank',
      category: 'collection',
      titlePrefix: 'Resonant Polisher',
      descFn: (v) => `Upgrade any Legendary Gem to Rank ${v}.`,
      statKey: 'maxGemRank',
      targets: [2, 4, 6, 8, 10],
      icon: '✦',
      color: '#6ee7ff',
      basePts: 20,
      stepPts: 20,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_jewels',
      category: 'collection',
      titlePrefix: 'Web Jeweler',
      descFn: (v) => `Collect ${fmtCompact(v)} Skill Web Jewels.`,
      statKey: 'jewelsFound',
      targets: [1, 4, 12, 30, 75],
      icon: '◇',
      color: '#a78bfa',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_sets',
      category: 'collection',
      titlePrefix: 'Armory Curator',
      descFn: (v) => `Collect ${fmtCompact(v)} Armor Set pieces.`,
      statKey: 'setPiecesFound',
      targets: [1, 4, 10, 25, 50],
      icon: '⛨',
      color: '#4ade80',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_runes',
      category: 'collection',
      titlePrefix: 'Runesmith',
      descFn: (v) => `Socket ${fmtCompact(v)} Runes into equipment.`,
      statKey: 'runesSocketed',
      targets: [1, 10, 35],
      icon: 'ᛟ',
      color: '#2dd4bf',
      basePts: 15,
      stepPts: 20,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_ilvl',
      category: 'collection',
      titlePrefix: 'Apex Armaments',
      descFn: (v) =>
        v > 100
          ? `Obtain an item of iLvl 100(${v - 100}) or higher.`
          : `Obtain an item of iLvl ${v} or higher.`,
      statKey: 'maxIlvl',
      targets: [25, 50, 75, 100, 120, 150, 175, 200],
      icon: '⚔',
      color: '#c084fc',
      basePts: 15,
      stepPts: 15,
    })
  );

  // 6. PROGRESSION, DEPTH & PRESTIGE (65)
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_lvl',
      category: 'progression',
      titlePrefix: 'Seasoned Gleaner',
      descFn: (v) => `Reach Hero Level ${v}.`,
      statKey: 'maxHeroLvl',
      targets: [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 100],
      icon: '★',
      color: '#facc15',
      basePts: 10,
      stepPts: 10,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_prestige',
      category: 'progression',
      titlePrefix: 'Paragon Ascendant',
      descFn: (v) => `Reach Prestige Level 100(${v}).`,
      statKey: 'maxPrestigeLvl',
      targets: [1, 5, 10, 15, 25, 35, 45, 55, 65, 75, 85, 90, 95, 100, 101],
      icon: '✦',
      color: '#c084fc',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_depth',
      category: 'progression',
      titlePrefix: 'Abyssal Delver',
      descFn: (v) => `Reach Depth ${v}.`,
      statKey: 'maxDepth',
      targets: [5, 10, 15, 20, 25, 30, 40, 50, 65, 80, 100, 125, 150, 200, 250],
      icon: '▼',
      color: '#60a5fa',
      basePts: 10,
      stepPts: 12,
    })
  );
  // 7 campaign regions + overflow + all 7 = 9
  for (const reg of REGION_TRIUMPH_META) {
    out.push({
      id: `tri_reg_${reg.id}`,
      category: 'progression',
      name: reg.title,
      desc: `Clear the campaign boss of ${reg.name}.`,
      points: 25,
      icon: '⚑',
      color: reg.color,
      rule: { kind: 'region', regionId: reg.id },
    });
  }
  out.push(
    { id: 'tri_overflow_open', category: 'progression', name: 'Into the Overflow', desc: 'Break the Cistern and unlock the Endgame Overflow.', points: 50, icon: '✦', color: '#ffe066', rule: { kind: 'stat', key: 'overflowUnlocked', target: 1 } },
    { id: 'tri_all_regions', category: 'progression', name: 'Cartographer of the Seven Rains', desc: 'Clear all 7 Campaign Regions.', points: 75, icon: '♛', color: '#fbbf24', rule: { kind: 'allRegions', target: 7 } },
    // Roster & Bloodlines (13)
    ...makeLadderTriumphs({
      idPrefix: 'tri_heroes',
      category: 'progression',
      titlePrefix: 'Company of Graves',
      descFn: (v) => `Have ${v} Heroes created in your roster.`,
      statKey: 'heroesCreated',
      targets: [2, 4, 6],
      icon: '⚑',
      color: '#93c5fd',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_cls100',
      category: 'progression',
      titlePrefix: 'Polymath Champion',
      descFn: (v) => `Reach Level 100 on ${v} different classes.`,
      statKey: 'classesAt100',
      targets: [2, 3, 5],
      icon: '★',
      color: '#fcd34d',
      basePts: 40,
      stepPts: 30,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_races',
      category: 'progression',
      titlePrefix: 'Bloodline Awakened',
      descFn: (v) => `Unlock ${v} Pinnacle Bloodline Race${v > 1 ? 's' : ''}.`,
      statKey: 'racesUnlocked',
      targets: [1, 2, 3, 5],
      icon: '◈',
      color: '#f472b6',
      basePts: 30,
      stepPts: 25,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_webpts',
      category: 'progression',
      titlePrefix: 'Weaver of Fate',
      descFn: (v) => `Allocate ${v}+ points in the Skill Web on a single hero.`,
      statKey: 'maxWebPtsSpent',
      targets: [25, 75, 120],
      icon: '🕸',
      color: '#a78bfa',
      basePts: 15,
      stepPts: 25,
    })
  );

  // 7. ENDGAME: SPIRE, ASTROLABES & CO-OP (45)
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_spire',
      category: 'endgame',
      titlePrefix: 'Spire Ascendant',
      descFn: (v) => `Reach Floor ${v} in the Endless Spire.`,
      statKey: 'maxSpireFloor',
      targets: [1, 5, 10, 15, 20, 30, 40, 50, 65, 80, 100, 125, 150, 200, 250],
      icon: '▲',
      color: '#818cf8',
      basePts: 15,
      stepPts: 12,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_ast_cnt',
      category: 'endgame',
      titlePrefix: 'Star Chart Navigator',
      descFn: (v) => `Clear ${fmtCompact(v)} Astrolabe expeditions.`,
      statKey: 'astrolabesCleared',
      targets: [1, 3, 10, 25, 50, 100, 175, 275, 400, 600],
      icon: '✺',
      color: '#38bdf8',
      basePts: 15,
      stepPts: 12,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_ast_tier',
      category: 'endgame',
      titlePrefix: 'Celestial Cartographer',
      descFn: (v) => `Clear a Tier ${v} Astrolabe.`,
      statKey: 'maxAstrolabeTier',
      targets: [1, 3, 5, 7, 9, 10],
      icon: '✦',
      color: '#6ee7ff',
      basePts: 20,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_party',
      category: 'endgame',
      titlePrefix: 'Fellowship of the Harbor',
      descFn: (v) => `Join or host ${v} Multiplayer Party session${v > 1 ? 's' : ''}.`,
      statKey: 'partiesJoined',
      targets: [1, 3, 10, 25],
      icon: '⚑',
      color: '#34d399',
      basePts: 15,
      stepPts: 15,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_revives',
      category: 'endgame',
      titlePrefix: 'Lifeline of the Cistern',
      descFn: (v) => `Revive ${v} downed party all${v > 1 ? 'ies' : 'y'} in Co-op.`,
      statKey: 'alliesRevived',
      targets: [1, 3, 10, 25],
      icon: '✚',
      color: '#4ade80',
      basePts: 20,
      stepPts: 20,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_trades',
      category: 'endgame',
      titlePrefix: 'Harbor Broker',
      descFn: (v) => `Complete ${v} Live Player Trade${v > 1 ? 's' : ''}.`,
      statKey: 'tradesCompleted',
      targets: [1, 3, 8, 15, 25, 50],
      icon: '⇄',
      color: '#fbbf24',
      basePts: 15,
      stepPts: 15,
    })
  );

  // 8. CISTERN & RELIQUARY EXTENDED MASTERY (20)
  out.push(
    ...makeLadderTriumphs({
      idPrefix: 'tri_cis_clears',
      category: 'cistern',
      titlePrefix: 'Cistern Veteran',
      descFn: (v) => `Complete The Cistern Reliquary raid ${v} times.`,
      statKey: 'cisternClears',
      targets: [2, 4, 8, 15, 25, 50],
      icon: '◈',
      color: '#38bdf8',
      basePts: 30,
      stepPts: 20,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_cis_flaw',
      category: 'cistern',
      titlePrefix: 'Immortal Diver',
      descFn: (v) => `Complete ${v} Flawless Cistern Reliquary runs.`,
      statKey: 'cisternFlawless',
      targets: [2, 4, 8, 15],
      icon: '✦',
      color: '#fbbf24',
      basePts: 60,
      stepPts: 30,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_cis_spd',
      category: 'cistern',
      titlePrefix: 'Riptide Sprinter',
      descFn: (v) => `Clear The Cistern Reliquary in under ${Math.round(v / 60)} minutes.`,
      statKey: 'cisternBestSec',
      targets: [540, 420, 300],
      icon: '⚡',
      color: '#22d3ee',
      basePts: 70,
      stepPts: 35,
      mode: 'ltePositive',
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_req_clears',
      category: 'reliquary',
      titlePrefix: 'Echo Vanquisher',
      descFn: (v) => `Defeat ${v} Reliquary of Echoes bosses.`,
      statKey: 'reliquaryBossClears',
      targets: [3, 10, 25, 60],
      icon: '⛨',
      color: '#c084fc',
      basePts: 25,
      stepPts: 20,
    }),
    ...makeLadderTriumphs({
      idPrefix: 'tri_seal_keys',
      category: 'reliquary',
      titlePrefix: 'Keymaster of Echoes',
      descFn: (v) => `Earn ${v} Reliquary Seal Keys.`,
      statKey: 'sealKeysEarned',
      targets: [3, 12, 35],
      icon: '⚷',
      color: '#6ee7ff',
      basePts: 20,
      stepPts: 25,
    })
  );

  // 9. ACCOUNT MASTERY & RECORD BOOK (25)
  const countMilestones = [25, 50, 75, 100, 150, 200, 250, 300, 350, 400, 425, 450, 475, 500, 515];
  countMilestones.forEach((cnt, idx) => {
    out.push({
      id: `tri_book_cnt_${idx + 1}`,
      category: 'mastery',
      name: `Living Archive ${ROMAN_TIERS[idx] || idx + 1}`,
      desc: `Unlock ${cnt} Triumphs in your Account Record Book.`,
      points: 25 + idx * 15,
      icon: '❖',
      color: '#e2e8f0',
      rule: { kind: 'triumphCount', target: cnt },
    });
  });
  const ptsMilestones = [1000, 2500, 5000, 7500, 10000, 15000, 20000, 25000, 30000, 35000];
  ptsMilestones.forEach((pts, idx) => {
    out.push({
      id: `tri_book_pts_${idx + 1}`,
      category: 'mastery',
      name: `Renown of the Grave ${ROMAN_TIERS[idx] || idx + 1}`,
      desc: `Accumulate ${fmtCompact(pts)} Account Triumph Points.`,
      points: 30 + idx * 20,
      icon: '✦',
      color: '#fbbf24',
      rule: { kind: 'triumphPoints', target: pts },
    });
  });

  return out;
}

export const TRIUMPHS: TriumphDef[] = [...CORE_TRIUMPHS, ...buildExpandedTriumphs()];

export const TRIUMPH_BY_ID: Record<string, TriumphDef> = Object.fromEntries(TRIUMPHS.map(t => [t.id, t]));

export interface CosmeticTitleDef {
  id: string;
  label: string;
  prefix?: boolean; // false/omitted = suffix ("Name, the ..."), true = prefix ("Title Name")
  color: string;
  border: string;
  desc: string;
  unlockRequirement: { triumphIds?: string[]; minTriumphs?: number; minPoints?: number };
}

export const COSMETIC_TITLES: CosmeticTitleDef[] = [
  // ORIGINAL 10 TITLES
  {
    id: 'title_cistern_diver',
    label: 'Cistern Diver',
    color: '#38bdf8',
    border: '#0284c7',
    desc: 'Unlocked by completing The Cistern Reliquary raid.',
    unlockRequirement: { triumphIds: ['tri_cistern_clear'] },
  },
  {
    id: 'title_unbroken_echo',
    label: 'The Unbroken Echo',
    color: '#fbbf24',
    border: '#d97706',
    desc: 'Unlocked by clearing The Cistern Reliquary flawlessly (0 deaths, 0 wipes).',
    unlockRequirement: { triumphIds: ['tri_cistern_flawless'] },
  },
  {
    id: 'title_tide_breaker',
    label: 'Tidebreaker',
    color: '#22d3ee',
    border: '#0891b2',
    desc: 'Unlocked by clearing The Cistern Reliquary in under 10 minutes.',
    unlockRequirement: { triumphIds: ['tri_cistern_speed'] },
  },
  {
    id: 'title_reliquary_curator',
    label: 'Reliquary Curator',
    color: '#f59e0b',
    border: '#b45309',
    desc: 'Unlocked by collecting all 5 Exclusive Reliquary Relics.',
    unlockRequirement: { triumphIds: ['tri_req_all_relics'] },
  },
  {
    id: 'title_apex_blade',
    label: 'Apex Executioner',
    color: '#ff3b7f',
    border: '#be123c',
    desc: 'Unlocked by landing a Tier 3 Apex Overcrit (!!!).',
    unlockRequirement: { triumphIds: ['tri_overcrit_t3'] },
  },
  {
    id: 'title_brink_walker',
    label: 'Brinkwalker',
    color: '#f87171',
    border: '#b91c1c',
    desc: 'Unlocked by slaying a boss with Covenant of the Brink allocated.',
    unlockRequirement: { triumphIds: ['tri_low_life_brink'] },
  },
  {
    id: 'title_mirror_breaker',
    label: 'Mirrorbreaker',
    color: '#c084fc',
    border: '#7e22ce',
    desc: 'Unlocked by defeating Vespera & Nyx with Riptide Instability under 40%.',
    unlockRequirement: { triumphIds: ['tri_cistern_still_water'] },
  },
  {
    id: 'title_sovereign',
    label: 'Sovereign Slayer',
    color: '#fcd34d',
    border: '#ca8a04',
    desc: 'Unlocked by defeating a Tier 5+ Pinnacle Boss.',
    unlockRequirement: { triumphIds: ['tri_pinnacle_t5'] },
  },
  {
    id: 'title_chronicler',
    label: 'Grand Chronicler',
    color: '#e2e8f0',
    border: '#94a3b8',
    desc: 'Unlocked by earning 12+ Triumphs in your Record Book.',
    unlockRequirement: { minTriumphs: 12 },
  },
  {
    id: 'title_abyssal_seal',
    label: 'Sealer of the Abyss',
    color: '#34d399',
    border: '#059669',
    desc: 'Unlocked by reaching 500+ Triumph Points.',
    unlockRequirement: { minPoints: 500 },
  },

  // 15 NEW COSMETIC TITLES
  {
    id: 'title_grave_harvester',
    label: 'Grave Harvester',
    color: '#f87171',
    border: '#dc2626',
    desc: 'Unlocked by slaying 4,000+ enemies (Grave Harvester VIII).',
    unlockRequirement: { triumphIds: ['tri_kills_8'] },
  },
  {
    id: 'title_abyss_reaper',
    label: 'Reaper of Legions',
    color: '#ef4444',
    border: '#991b1b',
    desc: 'Unlocked by slaying 25,000+ enemies (Grave Harvester XI).',
    unlockRequirement: { triumphIds: ['tri_kills_11'] },
  },
  {
    id: 'title_trillionaire_blow',
    label: 'Worldbreaker',
    color: '#fde047',
    border: '#ca8a04',
    desc: 'Unlocked by landing a single hit of 1 Billion+ damage (Cataclysmic Strike XI).',
    unlockRequirement: { triumphIds: ['tri_max_hit_11'] },
  },
  {
    id: 'title_iron_bulwark',
    label: 'Iron Bulwark',
    color: '#93c5fd',
    border: '#2563eb',
    desc: 'Unlocked by executing 150+ lifetime Buckler Parries (Steel Bastion V).',
    unlockRequirement: { triumphIds: ['tri_parries_5'] },
  },
  {
    id: 'title_pinnacle_ascendant',
    label: 'Pinnacle Ascendant',
    color: '#fb923c',
    border: '#c2410c',
    desc: 'Unlocked by defeating a Tier 6+ Pinnacle Boss (Titan Ascent VI).',
    unlockRequirement: { triumphIds: ['tri_pin_tier_6'] },
  },
  {
    id: 'title_pinnacle_godslayer',
    label: 'Apex Godslayer',
    color: '#f43f5e',
    border: '#9f1239',
    desc: 'Unlocked by defeating a Tier 10+ Pinnacle Boss (Titan Ascent X).',
    unlockRequirement: { triumphIds: ['tri_pin_tier_10'] },
  },
  {
    id: 'title_spire_eternal',
    label: 'Eternal Spirelord',
    color: '#818cf8',
    border: '#4338ca',
    desc: 'Unlocked by reaching Floor 100 in the Endless Spire (Spire Ascendant XI).',
    unlockRequirement: { triumphIds: ['tri_spire_11'] },
  },
  {
    id: 'title_master_artificer',
    label: 'Grand Artificer',
    color: '#fb923c',
    border: '#ea580c',
    desc: 'Unlocked by spending 250+ Crafting Orbs (Harbor Artificer VI).',
    unlockRequirement: { triumphIds: ['tri_craft_orbs_6'] },
  },
  {
    id: 'title_vow_keeper',
    label: 'Oathbound Smith',
    color: '#d8b4fe',
    border: '#9333ea',
    desc: 'Unlocked by consuming 25+ Crafting Vows (Oathbound Crafter IV).',
    unlockRequirement: { triumphIds: ['tri_vows_4'] },
  },
  {
    id: 'title_gilded_baron',
    label: 'Gilded Harbor Baron',
    color: '#facc15',
    border: '#a16207',
    desc: 'Unlocked by amassing 10M+ lifetime Gold (Harbor Tycoon IX).',
    unlockRequirement: { triumphIds: ['tri_gold_9'] },
  },
  {
    id: 'title_prestige_paragon',
    label: 'Paragon of the Hundredth',
    color: '#c084fc',
    border: '#7e22ce',
    desc: 'Unlocked by reaching Prestige Level 100(100) (Paragon Ascendant XIV).',
    unlockRequirement: { triumphIds: ['tri_prestige_14'] },
  },
  {
    id: 'title_beyond_the_cap',
    label: 'Transcendent Outlier',
    color: '#e879f9',
    border: '#a21caf',
    desc: 'Unlocked by breaking past the Prestige soft cap to 100(101)+.',
    unlockRequirement: { triumphIds: ['tri_prestige_15'] },
  },
  {
    id: 'title_star_navigator',
    label: 'Star Navigator',
    color: '#6ee7ff',
    border: '#0284c7',
    desc: 'Unlocked by clearing a Tier 10 Astrolabe (Celestial Cartographer VI).',
    unlockRequirement: { triumphIds: ['tri_ast_tier_6'] },
  },
  {
    id: 'title_harbor_merchant',
    label: "Broker's Equal",
    color: '#4ade80',
    border: '#15803d',
    desc: 'Unlocked by completing 8+ Live Player Trades (Harbor Broker III).',
    unlockRequirement: { triumphIds: ['tri_trades_3'] },
  },
  {
    id: 'title_living_legend',
    label: 'Living Legend of the Grave',
    color: '#fef08a',
    border: '#eab308',
    desc: 'Unlocked by completing 250+ Triumphs in your Record Book.',
    unlockRequirement: { minTriumphs: 250 },
  },
];

export const TITLE_BY_ID: Record<string, CosmeticTitleDef> = Object.fromEntries(COSMETIC_TITLES.map(t => [t.id, t]));

export function getTriumphPoints(unlockedIds: string[]): number {
  let pts = 0;
  for (const id of unlockedIds) {
    const t = TRIUMPH_BY_ID[id];
    if (t) pts += t.points;
  }
  return pts;
}

export function isTitleUnlocked(title: CosmeticTitleDef, unlockedIds: string[]): boolean {
  const req = title.unlockRequirement;
  if (req.triumphIds && req.triumphIds.length > 0) {
    if (!req.triumphIds.every(id => unlockedIds.includes(id))) return false;
  }
  if (req.minTriumphs && unlockedIds.length < req.minTriumphs) return false;
  if (req.minPoints && getTriumphPoints(unlockedIds) < req.minPoints) return false;
  return true;
}

export function getUnlockedTitles(unlockedIds: string[]): CosmeticTitleDef[] {
  return COSMETIC_TITLES.filter(t => isTitleUnlocked(t, unlockedIds));
}

export function getTitleById(id: string | null | undefined): CosmeticTitleDef | null {
  if (!id) return null;
  return TITLE_BY_ID[id] || null;
}

export function formatPlayerWithTitle(name: string, titleId: string | null | undefined): string {
  const t = getTitleById(titleId);
  if (!t) return name;
  return `${name} · ${t.label}`;
}

export function getTriumphProgress(
  tr: TriumphDef,
  unlockedSet: Set<string>,
  stats?: ClientTriumphStats | null,
  meta?: { unlockedCount: number; totalPoints: number }
): { current: number; target: number; text: string } | null {
  if (!tr.rule) return null;
  const r = tr.rule;
  if (r.kind === 'triumphCount') {
    const cur = meta ? meta.unlockedCount : unlockedSet.size;
    return { current: Math.min(cur, r.target), target: r.target, text: `${cur}/${r.target}` };
  }
  if (r.kind === 'triumphPoints') {
    const cur = meta ? meta.totalPoints : 0;
    return { current: Math.min(cur, r.target), target: r.target, text: `${fmtCompact(cur)}/${fmtCompact(r.target)} pts` };
  }
  if (!stats) return null;
  if (r.kind === 'stat') {
    const rawVal = Number((stats as any)[r.key] || 0);
    if (r.mode === 'ltePositive') {
      const done = rawVal > 0 && rawVal <= r.target;
      const bestTxt = rawVal > 0 ? `${Math.floor(rawVal / 60)}:${String(Math.round(rawVal % 60)).padStart(2, '0')}` : '—';
      return { current: done ? 1 : 0, target: 1, text: `Best ${bestTxt} (≤${Math.round(r.target / 60)}:00)` };
    }
    return { current: Math.min(rawVal, r.target), target: r.target, text: `${fmtCompact(rawVal)} / ${fmtCompact(r.target)}` };
  }
  if (r.kind === 'pinnacleKills') {
    const cur = Number(stats.pinnacleKillsById?.[r.bossId] || 0);
    return { current: Math.min(cur, r.target), target: r.target, text: `${cur}/${r.target}` };
  }
  if (r.kind === 'pinnacleTier') {
    const cur = Number(stats.pinnacleTierById?.[r.bossId] || 0);
    return { current: Math.min(cur, r.target), target: r.target, text: `T${cur}/T${r.target}` };
  }
  if (r.kind === 'region') {
    const done = Array.isArray(stats.clearedRegions) && stats.clearedRegions.includes(r.regionId);
    return { current: done ? 1 : 0, target: 1, text: done ? 'Cleared' : '0/1' };
  }
  if (r.kind === 'allRegions') {
    const cur = Array.isArray(stats.clearedRegions) ? stats.clearedRegions.length : 0;
    return { current: Math.min(cur, r.target), target: r.target, text: `${cur}/${r.target}` };
  }
  return null;
}

export interface TriumphEvalContext {
  cisternClear?: boolean;
  cisternDeaths?: number;
  cisternWipes?: number;
  cisternDurationSec?: number;
  cisternSolo?: boolean;
  galleryZeroMistakes?: boolean;
  twinsMaxInstability?: number;
  coresSyncSec?: number;
  reliquaryClearedBossIds?: string[];
  reliquaryRelics?: string[];
  overcritTier?: number;
  parriesInLife?: number;
  bossKillWithAlwaysLowLife?: boolean;
  dummyDps?: number;
  pinnacleTierKilled?: number;
  spireFloor?: number;
  maxSkillSockets?: number;
  maxSkillRank?: number;
  maxSetPieces?: number;
  stats?: ClientTriumphStats;
}

export function evaluateTriumphs(existingUnlocked: string[], ctx: TriumphEvalContext): string[] {
  const set = new Set<string>(existingUnlocked);
  const newly: string[] = [];
  const grant = (id: string) => {
    if (!set.has(id) && TRIUMPH_BY_ID[id]) {
      set.add(id);
      newly.push(id);
    }
  };

  if (ctx.cisternClear) {
    grant('tri_cistern_clear');
    if ((ctx.cisternDeaths || 0) === 0 && (ctx.cisternWipes || 0) === 0) grant('tri_cistern_flawless');
    if ((ctx.cisternWipes || 0) === 0) grant('tri_cistern_no_wipe');
    if (typeof ctx.cisternDurationSec === 'number' && ctx.cisternDurationSec > 0 && ctx.cisternDurationSec <= 600) {
      grant('tri_cistern_speed');
    }
    if (ctx.cisternSolo) grant('tri_cistern_solo');
  }
  if (ctx.galleryZeroMistakes) grant('tri_cistern_gallery_perfect');
  if (typeof ctx.twinsMaxInstability === 'number' && ctx.twinsMaxInstability < 40) grant('tri_cistern_still_water');
  if (typeof ctx.coresSyncSec === 'number' && ctx.coresSyncSec >= 0 && ctx.coresSyncSec <= 4.0) grant('tri_cistern_cores_fast');

  const cleared = ctx.reliquaryClearedBossIds || [];
  if (cleared.includes('reliquary_warden')) grant('tri_req_warden');
  if (cleared.includes('reliquary_twins')) grant('tri_req_twins');
  if (cleared.includes('reliquary_bellringer')) grant('tri_req_bellringer');
  if (cleared.includes('reliquary_choir')) grant('tri_req_choir');
  if ((ctx.reliquaryRelics || []).length >= Object.keys(RELIQUARY_RELICS).length) grant('tri_req_all_relics');

  if ((ctx.overcritTier || 0) >= 2) grant('tri_overcrit_t2');
  if ((ctx.overcritTier || 0) >= 3) grant('tri_overcrit_t3');
  if ((ctx.parriesInLife || 0) >= 10) grant('tri_buckler_parry');
  if (ctx.bossKillWithAlwaysLowLife) grant('tri_low_life_brink');
  if ((ctx.dummyDps || 0) >= 25000) grant('tri_dummy_100k');

  if ((ctx.pinnacleTierKilled || 0) >= 5) grant('tri_pinnacle_t5');
  if ((ctx.spireFloor || 0) >= 25) grant('tri_spire_25');
  if ((ctx.maxSkillSockets || 0) >= 5) grant('tri_six_link');
  if ((ctx.maxSkillRank || 0) >= 5) grant('tri_skill_rank5');
  if ((ctx.maxSetPieces || 0) >= 4) grant('tri_set_4pc');

  // Evaluate rule-driven triumphs from client-side stats (purely local!)
  const st = ctx.stats;
  if (st) {
    if (st.maxPinnacleTier >= 5) grant('tri_pinnacle_t5');
    if (st.maxSpireFloor >= 25) grant('tri_spire_25');
    if (st.bestDummyDps >= 25000) grant('tri_dummy_100k');
    for (let i = 0; i < TRIUMPHS.length; i++) {
      const tr = TRIUMPHS[i];
      if (!tr.rule || set.has(tr.id)) continue;
      const r = tr.rule;
      if (r.kind === 'stat') {
        const v = Number((st as any)[r.key] || 0);
        if (r.mode === 'ltePositive') {
          if (v > 0 && v <= r.target) grant(tr.id);
        } else if (v >= r.target) {
          grant(tr.id);
        }
      } else if (r.kind === 'pinnacleKills') {
        if (Number(st.pinnacleKillsById?.[r.bossId] || 0) >= r.target) grant(tr.id);
      } else if (r.kind === 'pinnacleTier') {
        if (Number(st.pinnacleTierById?.[r.bossId] || 0) >= r.target) grant(tr.id);
      } else if (r.kind === 'region') {
        if (Array.isArray(st.clearedRegions) && st.clearedRegions.includes(r.regionId)) grant(tr.id);
      } else if (r.kind === 'allRegions') {
        if (Array.isArray(st.clearedRegions) && st.clearedRegions.length >= r.target) grant(tr.id);
      }
    }
  }

  // Evaluate meta count & point triumphs in a converging pass (max 3 iterations)
  for (let pass = 0; pass < 3; pass++) {
    const before = set.size;
    let totalPts = 0;
    set.forEach((id) => {
      const d = TRIUMPH_BY_ID[id];
      if (d) totalPts += d.points;
    });
    for (let i = 0; i < TRIUMPHS.length; i++) {
      const tr = TRIUMPHS[i];
      if (!tr.rule || set.has(tr.id)) continue;
      if (tr.rule.kind === 'triumphCount' && set.size >= tr.rule.target) grant(tr.id);
      else if (tr.rule.kind === 'triumphPoints' && totalPts >= tr.rule.target) grant(tr.id);
    }
    if (set.size === before) break;
  }

  return newly;
}

