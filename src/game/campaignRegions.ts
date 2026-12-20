export type BiomeKind = 'forest' | 'dungeon';

export type RegionId =
  | 'whisperwood'
  | 'moss_crypt'
  | 'sunken_aqueduct'
  | 'thornmire'
  | 'obsidian_vault'
  | 'elder_sanctum'
  | 'ashen_citadel';

export interface RegionPalette {
  skyTop: string;
  skyBot: string;
  farLayer: string;
  midLayer: string;
  floorFill: string;
  floorTop: string;
  platTop: string;
  platSide: string;
  accent: string;
  particle: string;
}

export interface ZonePoi {
  id: string;
  name: string;
  kind: 'entry' | 'reliquary' | 'cursed_altar' | 'gauntlet' | 'trial';
  mapX: number;
  mapY: number;
  depthOffset: number;
  trialTier?: number;
  desc: string;
}

export type ActZoneKind =
  | 'entry'
  | 'story'
  | 'reliquary'
  | 'cursed_altar'
  | 'gauntlet'
  | 'vanguard'
  | 'trial'
  | 'boss';

export interface ActZoneNode {
  id: string;
  name: string;
  kind: ActZoneKind;
  mapX: number;
  mapY: number;
  depthOffset: number;
  edges: string[];
  stageIdx: number;
  trialTier?: number;
  lore: string;
  desc: string;
}

export interface RegionDef {
  id: RegionId;
  name: string;
  act: string;
  actNum: 1 | 2 | 3;
  biome: BiomeKind;
  minLvl: number;
  baseDepth: number;
  bossName: string;
  midBossName: string;
  midBossTitle: string;
  midBossSpr: string;
  stageNames: [string, string, string, string, string, string];
  mapX: number;
  mapY: number;
  elemThreat: 'phys' | 'fire' | 'cold' | 'light' | 'void' | 'chaos';
  desc: string;
  palette: RegionPalette;
  nextRoutes: RegionId[];
  pois: ZonePoi[];
  zoneNodes: ActZoneNode[];
}

export interface RoomPlatform {
  x: number; // normalized against EXPLORE_W_BASE (1680)
  y: number;
  w: number;
  tier: 'high' | 'mid' | 'low';
}

export interface RoomSolid {
  x: number; // normalized against EXPLORE_W_BASE (1680)
  y: number;
  w: number;
  h: number;
  kind: 'stone' | 'wood' | 'pillar' | 'earth';
}

export interface RoomAnchor {
  x: number; // normalized against EXPLORE_W_BASE (2400)
  y: number;
  kind: 'high' | 'mid' | 'low';
  edge?: 'left' | 'right' | 'top' | 'bottom';
}

export interface VerticalLayout {
  name: string;
  startX: number;
  startY: number;
  plats: RoomPlatform[];
  solids: RoomSolid[];
  exits: RoomAnchor[];
  secrets: RoomAnchor[];
}

export const EXPLORE_W_BASE = 2400;
export const EXPLORE_H = 960;
export const EXPLORE_FLOOR = 910;
export const BOSS_W = 960;
export const BOSS_H = 380;
export const BOSS_FLOOR = 340;

export const TRIAL_CONFIGS = [
  { tier: 1, name: 'First Rite of Iron', reqLvl: 25, minAreaLvl: 25, rewardPts: 1 },
  { tier: 2, name: 'Second Rite of Ash', reqLvl: 50, minAreaLvl: 50, rewardPts: 1 },
  { tier: 3, name: 'Third Rite of Thorns', reqLvl: 75, minAreaLvl: 75, rewardPts: 1 },
  { tier: 4, name: 'Fourth Rite of Eternity', reqLvl: 85, minAreaLvl: 85, rewardPts: 1 }
] as const;

export const REGIONS: Record<RegionId, RegionDef> = {
  whisperwood: {
    id: 'whisperwood',
    name: 'The Cured Orchard',
    act: 'Act I · Salt Rain',
    actNum: 1,
    biome: 'forest',
    minLvl: 1,
    baseDepth: 1,
    bossName: 'The Curer',
    midBossName: 'Salt-Bound Harvester',
    midBossTitle: 'Act I Vanguard · Brine Gatekeeper',
    midBossSpr: 'brute',
    stageNames: [
      'Salt-Rim Outskirts',
      'Petrified Terraces',
      'Brine Reliquary Wing',
      'Brine-Gate Vanguard',
      'Chalk Root Warren',
      'The Curer’s Approach'
    ],
    mapX: 110,
    mapY: 130,
    elemThreat: 'phys',
    desc: 'Salt Rain petrified every bough in chalk-white crust and preserved the orchard’s beasts. Drops Salt-Forged relics.',
    palette: {
      skyTop: '#1a232b',
      skyBot: '#2d3a42',
      farLayer: '#243038',
      midLayer: '#38464f',
      floorFill: '#181f24',
      floorTop: '#cbd6df',
      platTop: '#b7c4ce',
      platSide: '#54616e',
      accent: '#e8eef5',
      particle: '#f4f8fc'
    },
    nextRoutes: ['whisperwood', 'moss_crypt', 'sunken_aqueduct'],
    pois: [
      { id: 'ww_gate', name: 'Salt-Rim Outpost', kind: 'entry', mapX: 120, mapY: 185, depthOffset: 0, desc: 'Standard Gleaner descent through petrified orchard terraces.' },
      { id: 'ww_shrine', name: 'Cured Draft Altar', kind: 'cursed_altar', mapX: 485, mapY: 175, depthOffset: 1, desc: 'Begin with a Roguelite Draft Boon or Corrupted Decree offer.' },
      { id: 'ww_vault', name: 'Brine Reliquary', kind: 'reliquary', mapX: 500, mapY: 270, depthOffset: 1, desc: 'Preserved Salt-Forged vaults guarded by Magic and Rare packs.' }
    ],
    zoneNodes: [
      {
        id: 'ww_z1',
        name: 'Salt-Rim Outskirts',
        kind: 'entry',
        mapX: 96,
        mapY: 190,
        depthOffset: 0,
        edges: ['ww_z2', 'ww_z3'],
        stageIdx: 1,
        lore: 'The orchard fence posts still stand straight as soldiers, crystallized white from three centuries of Salt Rain.',
        desc: 'Entry ridge overlooking the chalk-locked timberline.'
      },
      {
        id: 'ww_z2',
        name: 'Petrified Terraces',
        kind: 'story',
        mapX: 235,
        mapY: 120,
        depthOffset: 0,
        edges: ['ww_z3', 'ww_z4'],
        stageIdx: 2,
        lore: 'Stone apples hang unbroken in the frost-white branches; every step snaps dried brine crust.',
        desc: 'Stepped orchard clearings along the main trail.'
      },
      {
        id: 'ww_z3',
        name: 'Brine Reliquary Wing',
        kind: 'reliquary',
        mapX: 280,
        mapY: 275,
        depthOffset: 1,
        edges: ['ww_z4', 'ww_z5'],
        stageIdx: 3,
        lore: 'Old harvesters hid untouched iron tools inside salted cellars when the first bells rang.',
        desc: 'Optional cellar wing rich with Magic packs & preserved Salt-Forged chests.'
      },
      {
        id: 'ww_z4',
        name: 'Brine-Gate Vanguard',
        kind: 'vanguard',
        mapX: 430,
        mapY: 165,
        depthOffset: 1,
        edges: ['ww_z5'],
        stageIdx: 4,
        lore: 'The Harvester patrols the orchard’s iron lock, its scythes crusted with bone-white sediment.',
        desc: 'Mid-Act Vanguard Gate guarded by the Salt-Bound Harvester.'
      },
      {
        id: 'ww_z5',
        name: 'Chalk Root Warren',
        kind: 'cursed_altar',
        mapX: 560,
        mapY: 235,
        depthOffset: 2,
        edges: ['ww_z6'],
        stageIdx: 5,
        lore: 'Hollow taproots twist toward Dry Harbor like frozen lightning beneath the soil.',
        desc: 'Subterranean root-vaults with Draft Altar shrines leading to The Curer.'
      },
      {
        id: 'ww_z6',
        name: 'The Curer’s Approach',
        kind: 'boss',
        mapX: 685,
        mapY: 165,
        depthOffset: 2,
        edges: [],
        stageIdx: 6,
        lore: 'The Curer awaits among silent salt statues, still tending trees that died before anyone alive was born.',
        desc: 'Act I Sanctuary Lair · Defeat The Curer to unseal Act II.'
      }
    ]
  },
  moss_crypt: {
    id: 'moss_crypt',
    name: 'The Shatterfields',
    act: 'Act II · Glass Rain',
    actNum: 1,
    biome: 'dungeon',
    minLvl: 10,
    baseDepth: 3,
    bossName: 'The Lensmaker',
    midBossName: 'Refracted Sentinel',
    midBossTitle: 'Act II Vanguard · Prism Warden',
    midBossSpr: 'valkyrie',
    stageNames: [
      'Prism Causeway',
      'Splinter Arcade',
      'Mirror Gauntlet Wing',
      'Refractory Crossing',
      'Razor Mirror Halls',
      'Lensmaker’s Observatory'
    ],
    mapX: 255,
    mapY: 255,
    elemThreat: 'light',
    desc: 'Glass Rain froze a city into prisms and blades where refracted light cuts like wire. Drops Glass-Edged relics.',
    palette: {
      skyTop: '#121c2b',
      skyBot: '#1f334a',
      farLayer: '#19293d',
      midLayer: '#294461',
      floorFill: '#0e1622',
      floorTop: '#8ad8f5',
      platTop: '#9de3ff',
      platSide: '#3b607d',
      accent: '#7fe0ff',
      particle: '#d9f6ff'
    },
    nextRoutes: ['moss_crypt', 'sunken_aqueduct', 'thornmire'],
    pois: [
      { id: 'mc_gate', name: 'Prism Causeway', kind: 'entry', mapX: 125, mapY: 175, depthOffset: 0, desc: 'Shard-streets patrolled by refracted sentinels and glass constructs.' },
      { id: 'mc_gauntlet', name: 'Mirror Gauntlet', kind: 'gauntlet', mapX: 505, mapY: 185, depthOffset: 1, desc: 'High-density Shatterfield ambush with elevated Rare & Shard drops.' },
      { id: 'mc_reliquary', name: 'Lensmaker’s Cache', kind: 'reliquary', mapX: 515, mapY: 275, depthOffset: 1, desc: 'Extra hidden chests and Glass-Edged critical gear.' }
    ],
    zoneNodes: [
      {
        id: 'mc_z1',
        name: 'Prism Causeway',
        kind: 'entry',
        mapX: 96,
        mapY: 195,
        depthOffset: 0,
        edges: ['mc_z2', 'mc_z3'],
        stageIdx: 1,
        lore: 'Glass Rain fell hard enough to fuse cobble into mirror-road; footsteps chime like thin goblets.',
        desc: 'Outer shard-road into the refracted city.'
      },
      {
        id: 'mc_z2',
        name: 'Splinter Arcade',
        kind: 'story',
        mapX: 235,
        mapY: 265,
        depthOffset: 0,
        edges: ['mc_z3', 'mc_z4'],
        stageIdx: 2,
        lore: 'Merchant colonnades hold silhouettes of citizens caught mid-stride inside clear amber-glass pillars.',
        desc: 'Covered prismatic market arches.'
      },
      {
        id: 'mc_z3',
        name: 'Mirror Gauntlet Wing',
        kind: 'gauntlet',
        mapX: 280,
        mapY: 112,
        depthOffset: 1,
        edges: ['mc_z4', 'mc_z5'],
        stageIdx: 3,
        lore: 'Seven angled mirrors magnify every stray bolt into a lattice of cutting rays.',
        desc: 'Optional high-density Mirror Ambush packed with Rare glass constructs.'
      },
      {
        id: 'mc_z4',
        name: 'Refractory Crossing',
        kind: 'vanguard',
        mapX: 430,
        mapY: 205,
        depthOffset: 1,
        edges: ['mc_z5'],
        stageIdx: 4,
        lore: 'The Refracted Sentinel guards the bridge between lower market and lensmaker spires.',
        desc: 'Mid-Act Vanguard Crossing guarded by the Refracted Sentinel.'
      },
      {
        id: 'mc_z5',
        name: 'Razor Mirror Halls',
        kind: 'reliquary',
        mapX: 560,
        mapY: 130,
        depthOffset: 2,
        edges: ['mc_z6'],
        stageIdx: 5,
        lore: 'Optical grinders still hum softly, cutting crystal disks tuned toward something far overhead.',
        desc: 'Optical workshop galleries leading to the Observatory.'
      },
      {
        id: 'mc_z6',
        name: 'Lensmaker’s Observatory',
        kind: 'boss',
        mapX: 685,
        mapY: 195,
        depthOffset: 2,
        edges: [],
        stageIdx: 6,
        lore: 'The Lensmaker polishes a telescope aimed straight through the storm clouds—not at stars, but hinges.',
        desc: 'Act II Observatory · Shatter The Lensmaker to reach The Black Archive.'
      }
    ]
  },
  sunken_aqueduct: {
    id: 'sunken_aqueduct',
    name: 'The Black Archive',
    act: 'Act III · Ink Rain',
    actNum: 2,
    biome: 'dungeon',
    minLvl: 18,
    baseDepth: 5,
    bossName: 'The Scrivener',
    midBossName: 'Ledger Automaton',
    midBossTitle: 'Act III Vanguard · Ink-Bound Keeper',
    midBossSpr: 'arcmage',
    stageNames: [
      'Drowned Stacks',
      'Sunken Scriptorium',
      'Wright Ledger Shrine',
      'Wright Vault Checkpoint',
      'Flooded Folio Nave',
      'Scrivener’s Cloister'
    ],
    mapX: 400,
    mapY: 165,
    elemThreat: 'cold',
    desc: 'Ink Rain drowned a vast library; its creatures are living script. Here the ledgers reveal the Cistern was built by the Wrights.',
    palette: {
      skyTop: '#10101e',
      skyBot: '#1c1b36',
      farLayer: '#16162b',
      midLayer: '#252347',
      floorFill: '#0a0a14',
      floorTop: '#7668b8',
      platTop: '#8a7cc9',
      platSide: '#332f5c',
      accent: '#a389f4',
      particle: '#63e2c6'
    },
    nextRoutes: ['sunken_aqueduct', 'thornmire', 'obsidian_vault'],
    pois: [
      { id: 'sa_gate', name: 'Drowned Stacks', kind: 'entry', mapX: 120, mapY: 185, depthOffset: 0, desc: 'Submerged reading halls haunted by Ink-Bound script beasts.' },
      { id: 'sa_altar', name: 'Wright Ledger Shrine', kind: 'cursed_altar', mapX: 505, mapY: 175, depthOffset: 1, desc: 'Immediate Draft Decree selection and boosted Ink-Bound drops.' },
      { id: 'sa_trial1', name: 'Rite I: Iron Rift (Lv 25)', kind: 'trial', mapX: 510, mapY: 275, depthOffset: 1, trialTier: 1, desc: 'Ascendancy Rite I portal. Clear at Lv 25+ to unlock your Subclass.' }
    ],
    zoneNodes: [
      {
        id: 'sa_z1',
        name: 'Drowned Stacks',
        kind: 'entry',
        mapX: 96,
        mapY: 185,
        depthOffset: 0,
        edges: ['sa_z2', 'sa_z3'],
        stageIdx: 1,
        lore: 'Knee-deep black ink mirrors chandeliers overhead; syllables drift upward whenever steel strikes water.',
        desc: 'Outer submerged book-stacks of The Black Archive.'
      },
      {
        id: 'sa_z2',
        name: 'Sunken Scriptorium',
        kind: 'story',
        mapX: 235,
        mapY: 115,
        depthOffset: 0,
        edges: ['sa_z3', 'sa_z4'],
        stageIdx: 2,
        lore: 'Brass plaques still legible beneath the ink name the Seven Rains as Drainage Cycles rather than weather.',
        desc: 'Copyist halls where Wright blueprints remain chained to lecterns.'
      },
      {
        id: 'sa_z3',
        name: 'Wright Ledger Shrine',
        kind: 'cursed_altar',
        mapX: 280,
        mapY: 270,
        depthOffset: 1,
        edges: ['sa_z4', 'sa_z5'],
        stageIdx: 3,
        lore: 'A dry stone dais surrounded by whistling siphon tubes holds inked decrees waiting to be signed.',
        desc: 'Optional Decree Wing with Draft Altar & elevated Ink-Bound gear.'
      },
      {
        id: 'sa_z4',
        name: 'Wright Vault Checkpoint',
        kind: 'vanguard',
        mapX: 430,
        mapY: 175,
        depthOffset: 1,
        edges: ['sa_z5'],
        stageIdx: 4,
        lore: 'Its bronze nibs click like shears as the Ledger Automaton audits every intruding soul.',
        desc: 'Mid-Act Vanguard Lockhouse guarded by the Ledger Automaton.'
      },
      {
        id: 'sa_z5',
        name: 'Flooded Folio Nave',
        kind: 'trial',
        mapX: 560,
        mapY: 250,
        depthOffset: 2,
        trialTier: 1,
        edges: ['sa_z6'],
        stageIdx: 5,
        lore: 'Torn index chains sink into an iron manhole stamped with the First Rite of Ascendancy.',
        desc: 'Grand drowned nave hosting the First Ascendancy Rite rift (Lv 25).'
      },
      {
        id: 'sa_z6',
        name: 'Scrivener’s Cloister',
        kind: 'boss',
        mapX: 685,
        mapY: 175,
        depthOffset: 2,
        edges: [],
        stageIdx: 6,
        lore: 'The Scrivener writes without inkwell or pause—recording every drop that falls from the Cistern.',
        desc: 'Act III Inner Cloister · Fell The Scrivener to enter The Tallow Deep.'
      }
    ]
  },
  thornmire: {
    id: 'thornmire',
    name: 'The Tallow Deep',
    act: 'Act IV · Wax Rain',
    actNum: 2,
    biome: 'forest',
    minLvl: 25,
    baseDepth: 7,
    bossName: 'The Wick-King',
    midBossName: 'Tallow Inquisitor',
    midBossTitle: 'Act IV Vanguard · Waxen Executioner',
    midBossSpr: 'pyro',
    stageNames: [
      'Candle-Spire Overlook',
      'Melting Cisterns',
      'Wick-Bearer Ambush',
      'Inquisitor’s Kiln',
      'Amber Catacombs',
      'Wick-King’s Brazier'
    ],
    mapX: 545,
    mapY: 100,
    elemThreat: 'fire',
    desc: 'Melted candle-cities and slow amber fire. The tallow seals prove the cracks above were opened on purpose. Ascendancy I Surge active.',
    palette: {
      skyTop: '#241712',
      skyBot: '#3d261a',
      farLayer: '#2e1d15',
      midLayer: '#4d3020',
      floorFill: '#1a100c',
      floorTop: '#d49a4a',
      platTop: '#e0aa58',
      platSide: '#6b4423',
      accent: '#ffb84d',
      particle: '#ffd26a'
    },
    nextRoutes: ['thornmire', 'obsidian_vault', 'elder_sanctum'],
    pois: [
      { id: 'tm_gate', name: 'Candle-Spire Overlook', kind: 'entry', mapX: 120, mapY: 170, depthOffset: 0, desc: 'Lv 25+ Ascendancy I Surge zone awash in burning Wax-Sealed Residue.' },
      { id: 'tm_trial1', name: 'Rite I: Iron Rift (Lv 25)', kind: 'trial', mapX: 505, mapY: 165, depthOffset: 0, trialTier: 1, desc: 'Challenge the First Rite of Iron directly from the Tallow Deep.' },
      { id: 'tm_gauntlet', name: 'Wick-Bearer Ambush', kind: 'gauntlet', mapX: 515, mapY: 268, depthOffset: 2, desc: 'Elite candle-vault ambush packed with Cursed & Rare enemies.' }
    ],
    zoneNodes: [
      {
        id: 'tm_z1',
        name: 'Candle-Spire Overlook',
        kind: 'entry',
        mapX: 96,
        mapY: 185,
        depthOffset: 0,
        edges: ['tm_z2', 'tm_z3'],
        stageIdx: 1,
        lore: 'Roofs melted like dripping cathedral tapers hold glowing embers that never cool in the wind.',
        desc: 'Upper waxen terraces overlooking the burning spires.'
      },
      {
        id: 'tm_z2',
        name: 'Melting Cisterns',
        kind: 'story',
        mapX: 235,
        mapY: 118,
        depthOffset: 0,
        edges: ['tm_z3', 'tm_z4'],
        stageIdx: 2,
        lore: 'Wright inspection seals melted into the masonry reveal the overflow vents were chiseled open deliberately.',
        desc: 'Warm amber basins fed by overhead tallow cataracts.'
      },
      {
        id: 'tm_z3',
        name: 'Wick-Bearer Ambush',
        kind: 'gauntlet',
        mapX: 280,
        mapY: 270,
        depthOffset: 2,
        edges: ['tm_z4', 'tm_z5'],
        stageIdx: 3,
        lore: 'Fanatics drape molten wicks across iron cages to ignite anyone seeking shelter.',
        desc: 'Optional Elite Crucible packed with burning packs & bonus drops.'
      },
      {
        id: 'tm_z4',
        name: 'Inquisitor’s Kiln',
        kind: 'vanguard',
        mapX: 430,
        mapY: 180,
        depthOffset: 1,
        edges: ['tm_z5'],
        stageIdx: 4,
        lore: 'The Tallow Inquisitor brands unsealed intruders before the Wick-King’s heat.',
        desc: 'Mid-Act Vanguard Furnace guarded by the Tallow Inquisitor.'
      },
      {
        id: 'tm_z5',
        name: 'Amber Catacombs',
        kind: 'reliquary',
        mapX: 560,
        mapY: 120,
        depthOffset: 2,
        edges: ['tm_z6'],
        stageIdx: 5,
        lore: 'Hardened honey-gold tombs preserve relic blades mid-swing inside luminous wax.',
        desc: 'Sealed amber vaults beneath the great brazier.'
      },
      {
        id: 'tm_z6',
        name: 'Wick-King’s Brazier',
        kind: 'boss',
        mapX: 685,
        mapY: 190,
        depthOffset: 2,
        edges: [],
        stageIdx: 6,
        lore: 'A crown of braided wicks burns atop a throne of fused beeswax and brass valves.',
        desc: 'Act IV Hearth · Snuff The Wick-King to ascend to The Iron Orchard.'
      }
    ]
  },
  obsidian_vault: {
    id: 'obsidian_vault',
    name: 'The Iron Orchard',
    act: 'Act V · Rust Rain',
    actNum: 2,
    biome: 'dungeon',
    minLvl: 50,
    baseDepth: 11,
    bossName: 'The Tap-Keeper',
    midBossName: 'Sluice-Iron Colossus',
    midBossTitle: 'Act V Vanguard · Valve Juggernaut',
    midBossSpr: 'colossus',
    stageNames: [
      'Corroded Sluice Lift',
      'Rusted Conduit Bay',
      'Tap-Valve Crucible',
      'Pressure Valve Gate',
      'Sky-Gear Foundry',
      'Tap-Keeper’s Manifold'
    ],
    mapX: 605,
    mapY: 270,
    elemThreat: 'fire',
    desc: 'Corroded sky-machines and valves—the first proof the sky was built, and its Wardens were feral Wright keepers. Ascendancy II Surge active.',
    palette: {
      skyTop: '#1d1314',
      skyBot: '#331e1c',
      farLayer: '#261717',
      midLayer: '#422723',
      floorFill: '#140c0c',
      floorTop: '#a85a44',
      platTop: '#bf6c50',
      platSide: '#542a21',
      accent: '#d97852',
      particle: '#ff8a5c'
    },
    nextRoutes: ['obsidian_vault', 'elder_sanctum', 'ashen_citadel'],
    pois: [
      { id: 'ov_gate', name: 'Corroded Sluice Lift', kind: 'entry', mapX: 120, mapY: 185, depthOffset: 0, desc: 'Lv 50+ vaults of rusted sky-machinery and feral Wright constructs.' },
      { id: 'ov_trial2', name: 'Rite II: Ash Rift (Lv 50)', kind: 'trial', mapX: 505, mapY: 175, depthOffset: 0, trialTier: 2, desc: 'Ascendancy Rite II portal. Earn your 2nd Ascendancy Point.' },
      { id: 'ov_altar', name: 'Tap-Valve Crucible', kind: 'cursed_altar', mapX: 515, mapY: 275, depthOffset: 2, desc: 'Immediate Draft Boon + Rust-Tempered resistance armor drops.' }
    ],
    zoneNodes: [
      {
        id: 'ov_z1',
        name: 'Corroded Sluice Lift',
        kind: 'entry',
        mapX: 96,
        mapY: 205,
        depthOffset: 0,
        edges: ['ov_z2', 'ov_z3'],
        stageIdx: 1,
        lore: 'Copper pistons the thickness of oaks groan skyward, trailing red rain-rust into the basin.',
        desc: 'Entry hoistway into the fallen sky-engines.'
      },
      {
        id: 'ov_z2',
        name: 'Rusted Conduit Bay',
        kind: 'story',
        mapX: 235,
        mapY: 135,
        depthOffset: 0,
        edges: ['ov_z3', 'ov_z4'],
        stageIdx: 2,
        lore: 'Stamped serial numbers on fallen aqueduct ribs match the rivets beneath Dry Harbor.',
        desc: 'Catwalks running beside ruptured sky-pipes.'
      },
      {
        id: 'ov_z3',
        name: 'Tap-Valve Crucible',
        kind: 'cursed_altar',
        mapX: 280,
        mapY: 280,
        depthOffset: 2,
        edges: ['ov_z4', 'ov_z5'],
        stageIdx: 3,
        lore: 'Overpressured vents hiss Rust-Tempered sparks across sacrificial valve wheels.',
        desc: 'Optional Crucible Wing with Draft Altar & Rust-Tempered drops.'
      },
      {
        id: 'ov_z4',
        name: 'Pressure Valve Gate',
        kind: 'vanguard',
        mapX: 430,
        mapY: 195,
        depthOffset: 1,
        edges: ['ov_z5'],
        stageIdx: 4,
        lore: 'The Sluice-Iron Colossus welds itself into the main bulkhead to choke off intruders.',
        desc: 'Mid-Act Vanguard Bulkhead guarded by the Sluice-Iron Colossus.'
      },
      {
        id: 'ov_z5',
        name: 'Sky-Gear Foundry',
        kind: 'trial',
        mapX: 560,
        mapY: 255,
        depthOffset: 2,
        trialTier: 2,
        edges: ['ov_z6'],
        stageIdx: 5,
        lore: 'Massive toothed flywheels still turn inside Ash Rift steam beneath Rite II.',
        desc: 'Central gear-hall hosting the Second Ascendancy Rite (Lv 50).'
      },
      {
        id: 'ov_z6',
        name: 'Tap-Keeper’s Manifold',
        kind: 'boss',
        mapX: 685,
        mapY: 185,
        depthOffset: 2,
        edges: [],
        stageIdx: 6,
        lore: 'The Tap-Keeper clutches a wheel big as a rose window, refusing to surrender the rain-cocks.',
        desc: 'Act V Core · Defeat The Tap-Keeper to enter The Quiet.'
      }
    ]
  },
  elder_sanctum: {
    id: 'elder_sanctum',
    name: 'The Quiet',
    act: 'Act VI · Hush Rain',
    actNum: 3,
    biome: 'dungeon',
    minLvl: 75,
    baseDepth: 16,
    bossName: 'The Mute Choir',
    midBossName: 'Cantor of the Hush',
    midBossTitle: 'Act VI Vanguard · Soundless Herald',
    midBossSpr: 'reaper',
    stageNames: [
      'Soundless Nave',
      'Whisperless Cloister',
      'Choir Reliquary Wing',
      'Cantor’s Belfry',
      'Hollow Acoustics',
      'Choir Sanctum'
    ],
    mapX: 760,
    mapY: 155,
    elemThreat: 'void',
    desc: 'A region stripped of all sound—audio and UI fall silent with it. In the Hush, the Keeper finally speaks. Drops Hush-Forged gear.',
    palette: {
      skyTop: '#111521',
      skyBot: '#1b2236',
      farLayer: '#161b2b',
      midLayer: '#232c42',
      floorFill: '#0b0e17',
      floorTop: '#7f93b8',
      platTop: '#8fa4c9',
      platSide: '#323d57',
      accent: '#9db4d9',
      particle: '#cfdcf2'
    },
    nextRoutes: ['elder_sanctum', 'ashen_citadel', 'thornmire'],
    pois: [
      { id: 'es_gate', name: 'Soundless Nave', kind: 'entry', mapX: 120, mapY: 185, depthOffset: 0, desc: 'Lv 75+ Ascendancy III Surge zone. Audio dims to silence inside The Quiet.' },
      { id: 'es_trial3', name: 'Rite III: Thorns Rift (Lv 75)', kind: 'trial', mapX: 505, mapY: 175, depthOffset: 0, trialTier: 3, desc: 'Ascendancy Rite III portal. Earn your 3rd Ascendancy Point.' },
      { id: 'es_reliquary', name: 'Choir Reliquary', kind: 'reliquary', mapX: 515, mapY: 275, depthOffset: 1, desc: 'High-ilvl Hush-Forged Chaos Resistance vaults & shrines.' }
    ],
    zoneNodes: [
      {
        id: 'es_z1',
        name: 'Soundless Nave',
        kind: 'entry',
        mapX: 96,
        mapY: 190,
        depthOffset: 0,
        edges: ['es_z2', 'es_z3'],
        stageIdx: 1,
        lore: 'Not even sword-clashes ring here—Hush Rain drinks vibration straight out of the stone.',
        desc: 'Entry vestibule draped in silver dampeners.'
      },
      {
        id: 'es_z2',
        name: 'Whisperless Cloister',
        kind: 'story',
        mapX: 235,
        mapY: 118,
        depthOffset: 0,
        edges: ['es_z3', 'es_z4'],
        stageIdx: 2,
        lore: 'Through the silence, a voice not carried by air speaks directly inside bone: the Keeper warns you back.',
        desc: 'Still arcades haunted by soundless shades.'
      },
      {
        id: 'es_z3',
        name: 'Choir Reliquary Wing',
        kind: 'reliquary',
        mapX: 280,
        mapY: 272,
        depthOffset: 1,
        edges: ['es_z4', 'es_z5'],
        stageIdx: 3,
        lore: 'Wrapped tuning forks of dark silver lie sealed beside Hush-Forged vestments.',
        desc: 'Optional Vault rich with Chaos Resistance & Hush-Forged chests.'
      },
      {
        id: 'es_z4',
        name: 'Cantor’s Belfry',
        kind: 'vanguard',
        mapX: 430,
        mapY: 185,
        depthOffset: 1,
        edges: ['es_z5'],
        stageIdx: 4,
        lore: 'Bells swing violently overhead yet produce no toll—only shockwaves of bent silence.',
        desc: 'Mid-Act Vanguard Tower guarded by the Cantor of the Hush.'
      },
      {
        id: 'es_z5',
        name: 'Hollow Acoustics',
        kind: 'trial',
        mapX: 560,
        mapY: 255,
        depthOffset: 2,
        trialTier: 3,
        edges: ['es_z6'],
        stageIdx: 5,
        lore: 'An inverted dome amplifies every heartbeat into the Third Rite of Thorns.',
        desc: 'Resonant chamber hosting the Third Ascendancy Rite (Lv 75).'
      },
      {
        id: 'es_z6',
        name: 'Choir Sanctum',
        kind: 'boss',
        mapX: 685,
        mapY: 175,
        depthOffset: 2,
        edges: [],
        stageIdx: 6,
        lore: 'Sixty masked singers sway in perfect time, conducting the quiet before the Flood.',
        desc: 'Act VI Apse · Still The Mute Choir to reach The Floor.'
      }
    ]
  },
  ashen_citadel: {
    id: 'ashen_citadel',
    name: 'The Floor',
    act: 'Act VII · Clear Rain',
    actNum: 3,
    biome: 'dungeon',
    minLvl: 85,
    baseDepth: 19,
    bossName: 'The Keeper',
    midBossName: 'Spillway Arbitrator',
    midBossTitle: 'Act VII Vanguard · Last Wright Guard',
    midBossSpr: 'knight',
    stageNames: [
      'Spillway Approach',
      'Dissolving Causeway',
      'Cistern Drain Gauntlet',
      'Arbitrator’s Lock',
      'Cistern Foundation',
      'The Keeper’s Throne'
    ],
    mapX: 855,
    mapY: 255,
    elemThreat: 'chaos',
    desc: 'Pure water that dissolves Residue—and humans made partly of it. Defeat the last Wright to break the Cistern and trigger the Overflow.',
    palette: {
      skyTop: '#101c29',
      skyBot: '#1d364d',
      farLayer: '#152738',
      midLayer: '#22415c',
      floorFill: '#0a121c',
      floorTop: '#a6e3ff',
      platTop: '#bfeaff',
      platSide: '#325a7a',
      accent: '#e6f7ff',
      particle: '#ffffff'
    },
    nextRoutes: ['ashen_citadel', 'elder_sanctum', 'obsidian_vault'],
    pois: [
      { id: 'ac_gate', name: 'Spillway Approach', kind: 'entry', mapX: 120, mapY: 185, depthOffset: 0, desc: 'Lv 85–100 Apex Surge zone beneath the breaking Cistern Floor.' },
      { id: 'ac_trial4', name: 'Rite IV: Eternity Rift (Lv 85)', kind: 'trial', mapX: 300, mapY: 270, depthOffset: 0, trialTier: 4, desc: 'Final Ascendancy Rite IV portal. Unlock your 4th Ascendancy Point.' },
      { id: 'ac_gauntlet', name: 'Cistern Drain', kind: 'cursed_altar', mapX: 730, mapY: 245, depthOffset: 2, desc: 'Depth 21+ apex gauntlet where Clear-Washed relics drop.' }
    ],
    zoneNodes: [
      {
        id: 'ac_z1',
        name: 'Spillway Approach',
        kind: 'entry',
        mapX: 96,
        mapY: 205,
        depthOffset: 0,
        edges: ['ac_z2', 'ac_z3'],
        stageIdx: 1,
        lore: 'Crystal-pure water courses down pale marble stairs, washing centuries of colored Residue back to bare stone.',
        desc: 'Outer spillway ascending toward the Cistern Floor.'
      },
      {
        id: 'ac_z2',
        name: 'Dissolving Causeway',
        kind: 'story',
        mapX: 235,
        mapY: 125,
        depthOffset: 0,
        edges: ['ac_z3', 'ac_z4'],
        stageIdx: 2,
        lore: 'Half-dissolved statues mark where the Keeper’s loyal Wrights held the line against Clear Rain.',
        desc: 'Glass-clear aqueducts spanning the lower abyss.'
      },
      {
        id: 'ac_z3',
        name: 'Cistern Drain Gauntlet',
        kind: 'cursed_altar',
        mapX: 280,
        mapY: 278,
        depthOffset: 2,
        edges: ['ac_z4', 'ac_z5'],
        stageIdx: 3,
        lore: 'Whirlpools of Clear-Washed torrent sharpen blades brave enough to endure the current.',
        desc: 'Optional Depth 21+ Apex Gauntlet with Draft Altar & Clear-Washed drops.'
      },
      {
        id: 'ac_z4',
        name: 'Arbitrator’s Lock',
        kind: 'vanguard',
        mapX: 430,
        mapY: 195,
        depthOffset: 1,
        edges: ['ac_z5'],
        stageIdx: 4,
        lore: 'The last armored Wright stands sentinel over the upper lock-pin, blade gleaming in clear water.',
        desc: 'Mid-Act Vanguard Lockhouse guarded by the Spillway Arbitrator.'
      },
      {
        id: 'ac_z5',
        name: 'Cistern Foundation',
        kind: 'trial',
        mapX: 560,
        mapY: 135,
        depthOffset: 2,
        trialTier: 4,
        edges: ['ac_z6'],
        stageIdx: 5,
        lore: 'Beneath the Keeper’s Dais, the Fourth Rite of Eternity burns beneath translucent floods.',
        desc: 'Bedrock vault hosting the Fourth Ascendancy Rite (Lv 85).'
      },
      {
        id: 'ac_z6',
        name: 'The Keeper’s Throne',
        kind: 'boss',
        mapX: 685,
        mapY: 205,
        depthOffset: 2,
        edges: [],
        stageIdx: 6,
        lore: 'One final strike breaks the Cistern Floor—deciding whether the Overflow drowns or cleanses Dry Harbor.',
        desc: 'Act VII Summit · Defeat The Keeper to trigger the Overflow Endgame.'
      }
    ]
  }
};

export const REGION_ORDER: RegionId[] = [
  'whisperwood',
  'moss_crypt',
  'sunken_aqueduct',
  'thornmire',
  'obsidian_vault',
  'elder_sanctum',
  'ashen_citadel'
];

export function getActZoneNode(regionId: RegionId | string, zoneId?: string): ActZoneNode | null {
  const reg = REGIONS[regionId as RegionId];
  if (!reg || !Array.isArray(reg.zoneNodes) || !reg.zoneNodes.length) return null;
  if (zoneId) {
    const found = reg.zoneNodes.find((z) => z.id === zoneId);
    if (found) return found;
  }
  return reg.zoneNodes[0] || null;
}

export function regionForDepth(depth: number, preferred?: RegionId): RegionDef {
  if (preferred && REGIONS[preferred]) return REGIONS[preferred];
  if (depth >= 19) return REGIONS.ashen_citadel;
  if (depth >= 16) return REGIONS.elder_sanctum;
  if (depth >= 11) return REGIONS.obsidian_vault;
  if (depth >= 7) return REGIONS.thornmire;
  if (depth >= 5) return REGIONS.sunken_aqueduct;
  if (depth >= 3) return REGIONS.moss_crypt;
  return REGIONS.whisperwood;
}

export function pickBranchRegions(current: RegionId, depth: number): { upper: RegionDef; lower: RegionDef } {
  const forestPool: RegionId[] = depth >= 7 ? ['thornmire', 'whisperwood'] : ['whisperwood', 'thornmire'];
  const dungeonPool: RegionId[] =
    depth >= 19
      ? ['ashen_citadel', 'elder_sanctum']
      : depth >= 16
        ? ['elder_sanctum', 'obsidian_vault']
        : depth >= 11
          ? ['obsidian_vault', 'sunken_aqueduct']
          : depth >= 5
            ? ['sunken_aqueduct', 'moss_crypt']
            : ['moss_crypt', 'sunken_aqueduct'];

  const uId = current === forestPool[0] ? forestPool[1] : forestPool[0];
  const lId = current === dungeonPool[0] ? dungeonPool[1] : dungeonPool[0];
  return {
    upper: REGIONS[uId] || REGIONS.whisperwood,
    lower: REGIONS[lId] || REGIONS.moss_crypt
  };
}

// Normalized against width = 2400 (EXPLORE_W_BASE), height = 960 (EXPLORE_H), floor = 910 (EXPLORE_FLOOR)
// Sprawling multi-chamber rooms with Hollow Knight-style vertical shafts, wall-jump chimneys, subterranean tunnels, and natural edge exits.
export const VERTICAL_LAYOUTS: VerticalLayout[] = [
  {
    name: 'Terraced Canopy & Hollow Vault',
    startX: 70,
    startY: 540,
    solids: [
      // Left-center earthen terrace step & lower cavern arch
      { x: 420, y: 690, w: 165, h: 220, kind: 'earth' },
      { x: 585, y: 745, w: 135, h: 165, kind: 'earth' },
      // Grand central stone dividing bastion (open canopy over y:280 & lower vaulted tunnel y:780..910)
      { x: 1090, y: 280, w: 86, h: 495, kind: 'stone' },
      // Mid-right hanging masonry ceiling separating upper gallery & lower sanctum
      { x: 1520, y: 0, w: 84, h: 310, kind: 'stone' },
      // Far right terraced cliffside plateau
      { x: 1740, y: 665, w: 185, h: 245, kind: 'earth' },
      { x: 1925, y: 585, w: 155, h: 325, kind: 'stone' }
    ],
    plats: [
      // Entry promenade & mid-level bridges
      { x: 20, y: 540, w: 265, tier: 'mid' },
      { x: 325, y: 585, w: 180, tier: 'mid' },
      { x: 555, y: 525, w: 245, tier: 'mid' },
      { x: 845, y: 475, w: 210, tier: 'mid' },
      { x: 1210, y: 485, w: 260, tier: 'mid' },
      { x: 1515, y: 530, w: 225, tier: 'mid' },
      { x: 2110, y: 505, w: 270, tier: 'mid' },

      // Upper canopy climbs & towering skyways over central bastion
      { x: 210, y: 445, w: 210, tier: 'mid' },
      { x: 465, y: 375, w: 220, tier: 'high' },
      { x: 255, y: 300, w: 205, tier: 'high' },
      { x: 40, y: 215, w: 245, tier: 'high' },
      { x: 740, y: 310, w: 240, tier: 'high' },
      { x: 1030, y: 240, w: 205, tier: 'high' },
      { x: 1265, y: 195, w: 225, tier: 'high' },
      { x: 1645, y: 250, w: 240, tier: 'high' },
      { x: 1930, y: 185, w: 265, tier: 'high' },
      { x: 1365, y: 365, w: 220, tier: 'mid' },

      // Lower hollow descent & subterranean archway approaches
      { x: 110, y: 660, w: 230, tier: 'low' },
      { x: 195, y: 785, w: 195, tier: 'low' },
      { x: 765, y: 635, w: 210, tier: 'low' },
      { x: 785, y: 785, w: 245, tier: 'low' },
      { x: 1225, y: 695, w: 250, tier: 'low' },
      { x: 1390, y: 805, w: 235, tier: 'low' },
      { x: 2120, y: 735, w: 245, tier: 'low' }
    ],
    exits: [
      { x: 64, y: 215, kind: 'high', edge: 'left' },
      { x: 2348, y: 505, kind: 'mid', edge: 'right' },
      { x: 1475, y: EXPLORE_FLOOR, kind: 'low', edge: 'bottom' }
    ],
    secrets: [
      { x: 2055, y: 185, kind: 'high' },
      { x: 1132, y: 240, kind: 'high' },
      { x: 2260, y: EXPLORE_FLOOR, kind: 'low' },
      { x: 95, y: EXPLORE_FLOOR, kind: 'low' }
    ]
  },
  {
    name: 'Shattered Citadel Shafts',
    startX: 72,
    startY: EXPLORE_FLOOR,
    solids: [
      // Left tall chimney wall (wall-jump friendly! Open above y:230 & below y:780)
      { x: 580, y: 230, w: 72, h: 545, kind: 'pillar' },
      // Elevated central hall dais block
      { x: 960, y: 725, w: 295, h: 185, kind: 'stone' },
      // Hanging stone vault ceiling dividing center & eastern cloister
      { x: 1445, y: 0, w: 92, h: 350, kind: 'stone' },
      // Eastern spire retaining pillar (open above y:320 & below y:785)
      { x: 1855, y: 320, w: 74, h: 465, kind: 'pillar' }
    ],
    plats: [
      // Western climbing switchbacks
      { x: 220, y: 825, w: 250, tier: 'low' },
      { x: 35, y: 735, w: 220, tier: 'low' },
      { x: 270, y: 645, w: 245, tier: 'mid' },
      { x: 35, y: 550, w: 235, tier: 'mid' },
      { x: 290, y: 455, w: 235, tier: 'mid' },
      { x: 65, y: 355, w: 235, tier: 'high' },
      { x: 325, y: 265, w: 225, tier: 'high' },
      { x: 525, y: 175, w: 280, tier: 'high' },

      // Grand center atrium bridges & clerestory balconies
      { x: 695, y: 615, w: 245, tier: 'mid' },
      { x: 695, y: 440, w: 255, tier: 'mid' },
      { x: 1020, y: 540, w: 290, tier: 'mid' },
      { x: 915, y: 290, w: 280, tier: 'high' },
      { x: 1185, y: 190, w: 225, tier: 'high' },
      { x: 1295, y: 445, w: 235, tier: 'mid' },

      // Eastern cloister upper & lower wings
      { x: 1585, y: 385, w: 230, tier: 'mid' },
      { x: 1620, y: 240, w: 260, tier: 'high' },
      { x: 1965, y: 185, w: 395, tier: 'high' },
      { x: 1475, y: 615, w: 275, tier: 'mid' },
      { x: 1975, y: 560, w: 380, tier: 'mid' },
      { x: 1975, y: 745, w: 320, tier: 'low' }
    ],
    exits: [
      { x: 2346, y: 185, kind: 'high', edge: 'right' },
      { x: 64, y: 550, kind: 'mid', edge: 'left' },
      { x: 2344, y: EXPLORE_FLOOR, kind: 'low', edge: 'right' }
    ],
    secrets: [
      { x: 660, y: 175, kind: 'high' },
      { x: 1105, y: 725, kind: 'low' },
      { x: 2150, y: 560, kind: 'mid' },
      { x: 830, y: EXPLORE_FLOOR, kind: 'low' }
    ]
  },
  {
    name: 'Ravine Bridges & Undercroft',
    startX: 76,
    startY: 250,
    solids: [
      // Western cliff overlook
      { x: 0, y: 405, w: 270, h: 145, kind: 'earth' },
      // Massive ravine monolith rising from the abyss
      { x: 775, y: 530, w: 120, h: 380, kind: 'stone' },
      // Central sunken vault massif (walkable roof y:665)
      { x: 1415, y: 665, w: 320, h: 245, kind: 'stone' },
      // Eastern fortress parapet with high & low pass-throughs
      { x: 1975, y: 240, w: 72, h: 335, kind: 'pillar' }
    ],
    plats: [
      // High suspension viaducts spanning the ravine
      { x: 25, y: 250, w: 280, tier: 'high' },
      { x: 375, y: 215, w: 275, tier: 'high' },
      { x: 745, y: 175, w: 315, tier: 'high' },
      { x: 1145, y: 225, w: 290, tier: 'high' },
      { x: 1530, y: 180, w: 295, tier: 'high' },
      { x: 2075, y: 235, w: 300, tier: 'high' },

      // Mid-canyon cantilevered walkways
      { x: 325, y: 405, w: 285, tier: 'mid' },
      { x: 945, y: 420, w: 310, tier: 'mid' },
      { x: 1350, y: 445, w: 315, tier: 'mid' },
      { x: 1715, y: 390, w: 225, tier: 'mid' },
      { x: 2085, y: 430, w: 285, tier: 'mid' },
      { x: 410, y: 575, w: 295, tier: 'mid' },
      { x: 950, y: 585, w: 305, tier: 'mid' },

      // Undercroft stepped descents
      { x: 325, y: 725, w: 285, tier: 'low' },
      { x: 65, y: 805, w: 245, tier: 'low' },
      { x: 985, y: 775, w: 315, tier: 'low' },
      { x: 1810, y: 745, w: 330, tier: 'low' }
    ],
    exits: [
      { x: 1680, y: 180, kind: 'high', edge: 'top' },
      { x: 2348, y: 430, kind: 'mid', edge: 'right' },
      { x: 74, y: EXPLORE_FLOOR, kind: 'low', edge: 'left' }
    ],
    secrets: [
      { x: 900, y: 175, kind: 'high' },
      { x: 2225, y: 235, kind: 'high' },
      { x: 1575, y: 665, kind: 'low' },
      { x: 1090, y: EXPLORE_FLOOR, kind: 'low' }
    ]
  },
  {
    name: 'Twin Galleries & Central Monolith',
    startX: 1200,
    startY: 525,
    solids: [
      // Floating central monolith obelisk (open above y:205 and all around below y:475)
      { x: 1135, y: 225, w: 130, h: 225, kind: 'stone' },
      // West masonry terrace
      { x: 345, y: 705, w: 220, h: 205, kind: 'stone' },
      // East masonry terrace
      { x: 1835, y: 705, w: 220, h: 205, kind: 'stone' },
      // Twin flanking sanctum piers (great for wall-jump ascents)
      { x: 735, y: 375, w: 62, h: 410, kind: 'pillar' },
      { x: 1603, y: 375, w: 62, h: 410, kind: 'pillar' }
    ],
    plats: [
      // Central nexus atrium
      { x: 1015, y: 525, w: 370, tier: 'mid' },
      { x: 830, y: 390, w: 255, tier: 'mid' },
      { x: 1315, y: 390, w: 255, tier: 'mid' },
      { x: 845, y: 695, w: 255, tier: 'low' },
      { x: 1300, y: 695, w: 255, tier: 'low' },

      // Western wing galleries
      { x: 355, y: 465, w: 310, tier: 'mid' },
      { x: 30, y: 390, w: 280, tier: 'mid' },
      { x: 255, y: 270, w: 300, tier: 'high' },
      { x: 645, y: 190, w: 340, tier: 'high' },
      { x: 55, y: 635, w: 245, tier: 'low' },
      { x: 95, y: 805, w: 225, tier: 'low' },

      // Eastern wing galleries
      { x: 1735, y: 465, w: 310, tier: 'mid' },
      { x: 2090, y: 390, w: 280, tier: 'mid' },
      { x: 1845, y: 270, w: 300, tier: 'high' },
      { x: 1415, y: 190, w: 340, tier: 'high' },
      { x: 2100, y: 635, w: 245, tier: 'low' },
      { x: 2080, y: 805, w: 225, tier: 'low' }
    ],
    exits: [
      { x: 810, y: 190, kind: 'high', edge: 'top' },
      { x: 2346, y: 390, kind: 'mid', edge: 'right' },
      { x: 68, y: EXPLORE_FLOOR, kind: 'low', edge: 'left' }
    ],
    secrets: [
      { x: 405, y: 270, kind: 'high' },
      { x: 1995, y: 270, kind: 'high' },
      { x: 455, y: 705, kind: 'low' },
      { x: 1945, y: 705, kind: 'low' }
    ]
  },
  {
    name: 'Stepped Ziggurat & Sunken Pit',
    startX: 72,
    startY: 675,
    solids: [
      // West raised landing terrace
      { x: 0, y: 675, w: 285, h: 235, kind: 'earth' },
      // Monumental stepped central ziggurat
      { x: 735, y: 720, w: 165, h: 190, kind: 'stone' },
      { x: 900, y: 585, w: 185, h: 325, kind: 'stone' },
      { x: 1085, y: 465, w: 230, h: 445, kind: 'stone' },
      { x: 1315, y: 585, w: 185, h: 325, kind: 'stone' },
      { x: 1500, y: 720, w: 165, h: 190, kind: 'stone' },
      // Far east elevated sanctuary ledge
      { x: 2045, y: 625, w: 355, h: 285, kind: 'stone' }
    ],
    plats: [
      { x: 335, y: 615, w: 300, tier: 'low' },
      { x: 95, y: 485, w: 280, tier: 'mid' },
      { x: 450, y: 395, w: 300, tier: 'mid' },
      { x: 155, y: 265, w: 305, tier: 'high' },
      { x: 565, y: 205, w: 320, tier: 'high' },
      { x: 1020, y: 265, w: 360, tier: 'high' },
      { x: 1475, y: 205, w: 325, tier: 'high' },
      { x: 1895, y: 265, w: 310, tier: 'high' },
      { x: 1585, y: 405, w: 310, tier: 'mid' },
      { x: 1975, y: 465, w: 315, tier: 'mid' },
      { x: 1715, y: 585, w: 270, tier: 'mid' },
      { x: 355, y: 795, w: 285, tier: 'low' },
      { x: 1710, y: 795, w: 275, tier: 'low' }
    ],
    exits: [
      { x: 1200, y: 265, kind: 'high', edge: 'top' },
      { x: 2348, y: 625, kind: 'mid', edge: 'right' },
      { x: 500, y: EXPLORE_FLOOR, kind: 'low', edge: 'bottom' }
    ],
    secrets: [
      { x: 305, y: 265, kind: 'high' },
      { x: 2050, y: 265, kind: 'high' },
      { x: 1200, y: 465, kind: 'mid' },
      { x: 1845, y: EXPLORE_FLOOR, kind: 'low' }
    ]
  },
  {
    name: 'Cathedral Nave & Abyssal Wells',
    startX: 74,
    startY: 530,
    solids: [
      // Three soaring cathedral nave columns creating vertical shafts & alcoves
      { x: 490, y: 0, w: 72, h: 430, kind: 'pillar' },
      { x: 960, y: 450, w: 80, h: 460, kind: 'stone' },
      { x: 1380, y: 0, w: 78, h: 470, kind: 'pillar' },
      { x: 1840, y: 485, w: 84, h: 425, kind: 'stone' }
    ],
    plats: [
      // Western vestibule & nave floor approaches
      { x: 25, y: 530, w: 280, tier: 'mid' },
      { x: 345, y: 625, w: 285, tier: 'low' },
      { x: 125, y: 750, w: 275, tier: 'low' },
      { x: 615, y: 525, w: 295, tier: 'mid' },
      { x: 635, y: 725, w: 275, tier: 'low' },

      // Soaring rose-window triforium walkways
      { x: 110, y: 385, w: 285, tier: 'mid' },
      { x: 145, y: 240, w: 280, tier: 'high' },
      { x: 620, y: 365, w: 300, tier: 'mid' },
      { x: 645, y: 210, w: 340, tier: 'high' },
      { x: 1030, y: 290, w: 295, tier: 'high' },
      { x: 1055, y: 165, w: 270, tier: 'high' },

      // Central well crossing & choir galleries
      { x: 1085, y: 550, w: 295, tier: 'mid' },
      { x: 1125, y: 735, w: 285, tier: 'low' },
      { x: 1495, y: 600, w: 295, tier: 'mid' },
      { x: 1495, y: 770, w: 290, tier: 'low' },

      // Eastern apse & bell-tower ascent
      { x: 1525, y: 385, w: 285, tier: 'mid' },
      { x: 1545, y: 225, w: 315, tier: 'high' },
      { x: 1965, y: 350, w: 360, tier: 'mid' },
      { x: 1965, y: 200, w: 350, tier: 'high' },
      { x: 1985, y: 580, w: 355, tier: 'mid' },
      { x: 2010, y: 760, w: 310, tier: 'low' }
    ],
    exits: [
      { x: 2348, y: 200, kind: 'high', edge: 'right' },
      { x: 2348, y: 580, kind: 'mid', edge: 'right' },
      { x: 1265, y: EXPLORE_FLOOR, kind: 'low', edge: 'bottom' }
    ],
    secrets: [
      { x: 275, y: 240, kind: 'high' },
      { x: 1185, y: 165, kind: 'high' },
      { x: 2180, y: EXPLORE_FLOOR, kind: 'low' },
      { x: 760, y: EXPLORE_FLOOR, kind: 'low' }
    ]
  }
];

