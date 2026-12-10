// ============================================================================
// GEAR & GRAVE — THE RELIQUARY OF ECHOES, CISTERN RELIQUARY RAID & TRIUMPHS
// ============================================================================

export type CisternSymbolId = 'crescent' | 'chalice' | 'eye' | 'bell' | 'crown';

export interface CisternSymbolDef {
  id: CisternSymbolId;
  name: string;
  glyph: string;
  color: string;
  glow: string;
}

export const CISTERN_SYMBOLS: Record<CisternSymbolId, CisternSymbolDef> = {
  crescent: { id: 'crescent', name: 'Tide Crescent', glyph: '☽', color: '#6ee7ff', glow: '#22d3ee' },
  chalice:  { id: 'chalice',  name: 'Sunken Chalice', glyph: '☤', color: '#a78bfa', glow: '#7c3aed' },
  eye:      { id: 'eye',      name: 'Watcher Eye',    glyph: '◉', color: '#fbbf24', glow: '#d97706' },
  bell:     { id: 'bell',     name: 'Toll Bell',      glyph: '⍾', color: '#f87171', glow: '#dc2626' },
  crown:    { id: 'crown',    name: 'Drowned Crown',  glyph: '♛', color: '#34d399', glow: '#059669' },
};

export const CISTERN_SYMBOL_LIST: CisternSymbolId[] = ['crescent', 'chalice', 'eye', 'bell', 'crown'];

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
    sizeW: 54,
    sizeH: 64,
    relicId: 'relic_floodgate_seal',
    mechanicSummary: 'Summons 2 drowned waves then raises Floodgate Immunity — shatter the 3 Echo Pillars in their exact flashed symbol order.',
    wipeRule: 'Breaking an Echo Pillar out of order detonates the Seal (Encounter Wipe).',
    lore: 'An ancient iron-clad sluice guardian fused to the cistern floodgates by salt and rust.',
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

export interface CisternEnemyDef {
  id: 'drowned_acolyte' | 'mirror_husk' | 'cistern_dredger' | 'echo_construct';
  name: string;
  hpMult: number;
  dmgMult: number;
  speed: number;
  w: number;
  h: number;
  behavior: 'caster' | 'gaze_lunge' | 'heavy_slam' | 'tether_drone';
  desc: string;
}

export const CISTERN_ENEMIES: Record<CisternEnemyDef['id'], CisternEnemyDef> = {
  drowned_acolyte: {
    id: 'drowned_acolyte',
    name: 'Drowned Acolyte',
    hpMult: 0.95,
    dmgMult: 0.92,
    speed: 62,
    w: 24,
    h: 34,
    behavior: 'caster',
    desc: 'Chants brine bolts from mid-range and floods nearby ledges.',
  },
  mirror_husk: {
    id: 'mirror_husk',
    name: 'Mirror Husk',
    hpMult: 1.10,
    dmgMult: 1.25,
    speed: 96,
    w: 26,
    h: 36,
    behavior: 'gaze_lunge',
    desc: 'Stands eerily still until stared at too long, then lunges through glass.',
  },
  cistern_dredger: {
    id: 'cistern_dredger',
    name: 'Cistern Dredger',
    hpMult: 1.75,
    dmgMult: 1.30,
    speed: 50,
    w: 34,
    h: 42,
    behavior: 'heavy_slam',
    desc: 'Armored anchor-hauler whose slam cracks stone and shoves divers into riptides.',
  },
  echo_construct: {
    id: 'echo_construct',
    name: 'Echo Construct',
    hpMult: 1.15,
    dmgMult: 1.05,
    speed: 74,
    w: 28,
    h: 32,
    behavior: 'tether_drone',
    desc: 'Hovering glass automaton that channels harmonic shielding to nearby bosses.',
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
// TRIUMPHS RECORD BOOK (24 ACCOUNT-WIDE FEATS) & COSMETIC TITLES (10)
// ============================================================================

export type TriumphCategory = 'cistern' | 'reliquary' | 'combat' | 'endgame' | 'mastery';

export interface TriumphDef {
  id: string;
  category: TriumphCategory;
  name: string;
  desc: string;
  points: number;
  icon: string;
  color: string;
  secret?: boolean;
}

export const TRIUMPHS: TriumphDef[] = [
  // CISTERN RELIQUARY RAID (8)
  { id: 'tri_cistern_clear', category: 'cistern', name: 'Diver of the Cistern', desc: 'Complete all 6 stages of The Cistern Reliquary raid.', points: 50, icon: '◈', color: '#38bdf8' },
  { id: 'tri_cistern_flawless', category: 'cistern', name: 'Unbroken Echo', desc: 'Clear The Cistern Reliquary with zero true deaths and zero encounter wipes.', points: 100, icon: '✦', color: '#fbbf24' },
  { id: 'tri_cistern_speed', category: 'cistern', name: 'Before the Tide Rises', desc: 'Complete The Cistern Reliquary in under 10 minutes.', points: 75, icon: '⚡', color: '#22d3ee' },
  { id: 'tri_cistern_no_wipe', category: 'cistern', name: 'Flawless Choreography', desc: 'Clear The Cistern Reliquary without triggering a single Encounter Wipe.', points: 75, icon: '☽', color: '#6ee7ff' },
  { id: 'tri_cistern_gallery_perfect', category: 'cistern', name: 'Eidetic Memory', desc: 'Solve The Whispering Gallery on the first try with zero wrong statues.', points: 40, icon: '◉', color: '#a78bfa' },
  { id: 'tri_cistern_still_water', category: 'cistern', name: 'Calm in the Riptide', desc: 'Defeat Vespera & Nyx while keeping Riptide Instability under 40%.', points: 50, icon: '☤', color: '#c084fc' },
  { id: 'tri_cistern_cores_fast', category: 'cistern', name: 'Tri-Core Execution', desc: 'Shatter all 3 Orbiting Abyssal Cores within 4 seconds of the first falling.', points: 65, icon: '♛', color: '#f43f5e' },
  { id: 'tri_cistern_solo', category: 'cistern', name: 'Lone Reliquary Seal', desc: 'Complete The Cistern Reliquary completely solo.', points: 60, icon: '⛨', color: '#34d399' },

  // RELIQUARY OF ECHOES 5-BOSS LADDER (5)
  { id: 'tri_req_warden', category: 'reliquary', name: 'Floodgate Breaker', desc: 'Defeat Thalassar, The Gate Warden in the Reliquary of Echoes.', points: 25, icon: '⛨', color: '#38bdf8' },
  { id: 'tri_req_twins', category: 'reliquary', name: 'Mirror Shatterer', desc: 'Defeat Vespera & Nyx, The Twin Refractions.', points: 35, icon: '◈', color: '#c084fc' },
  { id: 'tri_req_bellringer', category: 'reliquary', name: 'Silencer of the Knell', desc: 'Defeat Malgorith, The Sunken Bellringer.', points: 45, icon: '⍾', color: '#fb923c' },
  { id: 'tri_req_choir', category: 'reliquary', name: 'Blind the Choir', desc: 'Defeat Ocularis, The Weeping Choir.', points: 55, icon: '◉', color: '#f472b6' },
  { id: 'tri_req_all_relics', category: 'reliquary', name: 'Curator of the Reliquary', desc: 'Collect all 5 Exclusive Reliquary Relics from the 5-boss ladder.', points: 90, icon: '✦', color: '#fbbf24' },

  // COMBAT MASTERY (5)
  { id: 'tri_overcrit_t2', category: 'combat', name: 'Beyond Certainty', desc: 'Land an Overcrit (Tier 2 !!) with a Crit-specialist class or ascendancy.', points: 30, icon: '‼', color: '#ff8c1a' },
  { id: 'tri_overcrit_t3', category: 'combat', name: 'Apex Executioner', desc: 'Land an Apex Overcrit (Tier 3 !!!) exceeding 200% Critical Strike Chance.', points: 60, icon: '✦', color: '#ff3b7f' },
  { id: 'tri_buckler_parry', category: 'combat', name: 'Iron Deflection', desc: 'Execute 10 successful Buckler Parries in a single life.', points: 30, icon: '⛨', color: '#93c5fd' },
  { id: 'tri_low_life_brink', category: 'combat', name: 'Oath of the Brink', desc: 'Defeat a Boss while bound by Covenant of the Brink (Always Low Life).', points: 45, icon: '☠', color: '#ef4444' },
  { id: 'tri_dummy_100k', category: 'combat', name: 'Harbor Tactician', desc: 'Sustain 25,000+ DPS on a Dry Harbor Smart Dummy.', points: 35, icon: '⚔', color: '#facc15' },

  // ENDGAME & PINNACLE (3)
  { id: 'tri_pinnacle_t5', category: 'endgame', name: 'Sovereign Slayer', desc: 'Defeat any Pinnacle Boss at Tier 5 or higher.', points: 50, icon: '♛', color: '#f59e0b' },
  { id: 'tri_spire_25', category: 'endgame', name: 'Spire Climber', desc: 'Reach Floor 25 in the Endless Spire.', points: 50, icon: '▲', color: '#818cf8' },
  { id: 'tri_six_link', category: 'endgame', name: 'Prism Weaver', desc: 'Expand any Skill Slot to 5 Support Sockets using Linker Prisms.', points: 40, icon: '◇', color: '#2dd4bf' },

  // PROGRESSION & COLLECTION (3)
  { id: 'tri_skill_rank5', category: 'mastery', name: 'Grandmaster of Craft', desc: 'Train any active Skill to Rank 5 or higher.', points: 30, icon: '★', color: '#fcd34d' },
  { id: 'tri_set_4pc', category: 'mastery', name: 'Regalia Complete', desc: 'Activate a 4-piece or higher Armor Set bonus.', points: 40, icon: '❖', color: '#4ade80' },
  { id: 'tri_triumph_12', category: 'mastery', name: 'Chronicler of Graves', desc: 'Unlock at least 12 Triumphs in your Account Record Book.', points: 75, icon: '❖', color: '#e2e8f0' },
];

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

  if (set.size >= 12) grant('tri_triumph_12');
  return newly;
}
