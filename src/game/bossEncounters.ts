/**
 * Comprehensive Multi-Phase Boss Encounter, Signature Ability & Arena Hazard Engine.
 * Covers all 5 Pinnacle Bosses (3 phases), all 13 Secret Bosses (2-3 phases),
 * all 4 Core Campaign/Trial Bosses (2 phases), and all 7 Biome-Specific Arena Mechanics.
 */

import type { RegionId } from './campaignRegions';
import type { ElementType } from './enemyDefs';

export type BossConstructKind =
  | 'steam_valve'
  | 'prism_mirror'
  | 'void_eye'
  | 'clock_gear'
  | 'soul_urn'
  | 'bell_chime'
  | 'thorn_pod'
  | 'frost_spire';

export interface BossBeamObj {
  kind: 'beam';
  x: number;
  y: number;
  angle: number;
  sweepSpd: number;
  len: number;
  width: number;
  warnT: number;
  maxWarnT: number;
  activeT: number;
  tickCd: number;
  dmg: number;
  elem: ElementType;
  color: string;
  anchorBoss?: any;
  offsetY?: number;
}

export interface BossPoolObj {
  kind: 'pool';
  x: number;
  y: number;
  w: number;
  t: number;
  maxT: number;
  tickCd: number;
  dmg: number;
  elem: ElementType;
  color: string;
  poolStyle: 'lava' | 'wax' | 'frost' | 'ink' | 'blight' | 'bramble' | 'salt';
  slows?: boolean;
}

export interface BossWallObj {
  kind: 'wall';
  x: number;
  yTop: number;
  yBot: number;
  vx: number;
  w: number;
  gapY: number;
  gapH: number;
  t: number;
  dmg: number;
  elem: ElementType;
  color: string;
  label?: string;
}

export interface BossSafeZoneObj {
  kind: 'safe_zone';
  x: number;
  y: number;
  r: number;
  warnT: number;
  maxWarnT: number;
  detonated: boolean;
  flashT: number;
  dmg: number;
  elem: ElementType;
  color: string;
  label: string;
  bossRef?: any;
}

export interface BossMeteorObj {
  kind: 'meteor';
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  r: number;
  warnT: number;
  maxWarnT: number;
  falling: boolean;
  speed: number;
  dmg: number;
  elem: ElementType;
  color: string;
  leavesPool?: BossPoolObj['poolStyle'];
  poolDur?: number;
}

export interface BossShockwaveObj {
  kind: 'shockwave';
  x: number;
  y: number;
  r: number;
  maxR: number;
  speed: number;
  thickness: number;
  jumpable: boolean;
  hitPlayer: boolean;
  vaulted?: boolean;
  dmg: number;
  elem: ElementType;
  color: string;
}

export interface BossCleaveWedgeObj {
  kind: 'cleave_wedge';
  x: number;
  y: number;
  angle: number;
  halfAngle: number;
  r: number;
  warnT: number;
  maxWarnT: number;
  detonated: boolean;
  flashT: number;
  dmg: number;
  elem: ElementType;
  color: string;
  bossRef?: any;
}

export type BossArenaObj =
  | BossBeamObj
  | BossPoolObj
  | BossWallObj
  | BossSafeZoneObj
  | BossMeteorObj
  | BossShockwaveObj
  | BossCleaveWedgeObj;

export interface BossPhaseSpec {
  threshold: number; // HP fraction (e.g. 0.66, 0.33, 0.52)
  title: string;
  color: string;
  moves: string[];
  cdMult: number;
  spdMult: number;
  onEnterMove?: string;
  spawnConstruct?: { kind: BossConstructKind; count: number };
}

export interface BossBlueprint {
  id: string;
  phases: BossPhaseSpec[]; // Phase 1 = index 0 (threshold 1.0), Phase 2 = index 1, Phase 3 = index 2
  arenaLabel: string;
  cataclysmMove?: string;
  cataclysmCd?: number;
  constructKind?: BossConstructKind;
  fly?: boolean;
}

export const BOSS_BLUEPRINTS: Record<string, BossBlueprint> = {
  /* ==================== 5 PINNACLE BOSSES (3 FULL PHASES EACH) ==================== */
  pinnacle_vaelor: {
    id: 'pinnacle_vaelor',
    arenaLabel: 'Pressurized Sky-Valves & Molten Wax',
    constructKind: 'steam_valve',
    cataclysmMove: 'meltdown_cataclysm',
    cataclysmCd: 22,
    phases: [
      {
        threshold: 1.0,
        title: 'PHASE I — CRUCIBLE IGNITION',
        color: '#ff7a3d',
        moves: ['solar_cleave', 'cinder_rain', 'anvil_drop', 'furnace_sweep'],
        cdMult: 1.0,
        spdMult: 1.0
      },
      {
        threshold: 0.66,
        title: 'PHASE II — OVERFLOW VALVES BLOWN!',
        color: '#ff5d47',
        moves: ['solar_cleave', 'cinder_rain', 'anvil_drop', 'furnace_sweep', 'molten_wall', 'crucible_nova'],
        cdMult: 1.24,
        spdMult: 1.18,
        onEnterMove: 'crucible_nova',
        spawnConstruct: { kind: 'steam_valve', count: 2 }
      },
      {
        threshold: 0.33,
        title: 'PHASE III — MELTDOWN PROTOCOL!',
        color: '#ffe066',
        moves: ['rust_barrage', 'molten_wall', 'furnace_sweep', 'anvil_drop', 'crucible_nova', 'cinder_rain'],
        cdMult: 1.48,
        spdMult: 1.32,
        onEnterMove: 'meltdown_cataclysm',
        spawnConstruct: { kind: 'steam_valve', count: 2 }
      }
    ]
  },

  pinnacle_nyxara: {
    id: 'pinnacle_nyxara',
    arenaLabel: 'Refractive Prism Mirrors & Ink Wells',
    constructKind: 'prism_mirror',
    cataclysmMove: 'prism_shatter_cataclysm',
    cataclysmCd: 21,
    fly: true,
    phases: [
      {
        threshold: 1.0,
        title: 'PHASE I — FRACTURED SCRIPT',
        color: '#7fe0ff',
        moves: ['rift_barrage', 'frost_prism', 'starless_dash', 'ink_geyser'],
        cdMult: 1.0,
        spdMult: 1.05
      },
      {
        threshold: 0.66,
        title: 'PHASE II — PRISM REFRACTION!',
        color: '#bdefff',
        moves: ['rift_barrage', 'frost_prism', 'mirror_waltz', 'glass_curtain', 'ink_geyser'],
        cdMult: 1.26,
        spdMult: 1.22,
        onEnterMove: 'mirror_waltz',
        spawnConstruct: { kind: 'prism_mirror', count: 2 }
      },
      {
        threshold: 0.33,
        title: 'PHASE III — ABSOLUTE ZERO ARCHIVE!',
        color: '#ffffff',
        moves: ['prismatic_spiral', 'mirror_waltz', 'glass_curtain', 'rift_barrage', 'frost_prism'],
        cdMult: 1.5,
        spdMult: 1.35,
        onEnterMove: 'prism_shatter_cataclysm',
        spawnConstruct: { kind: 'prism_mirror', count: 2 }
      }
    ]
  },

  pinnacle_malakor: {
    id: 'pinnacle_malakor',
    arenaLabel: 'Void Eyes & Unraveling Gravity',
    constructKind: 'void_eye',
    cataclysmMove: 'hush_annihilation',
    cataclysmCd: 22,
    phases: [
      {
        threshold: 1.0,
        title: 'PHASE I — THE QUIET STIRS',
        color: '#e056fd',
        moves: ['entropy_beams', 'singularity_pull', 'blight_eruption', 'hush_blink'],
        cdMult: 1.0,
        spdMult: 1.0
      },
      {
        threshold: 0.66,
        title: 'PHASE II — REALITY FRACTURE!',
        color: '#c084fc',
        moves: ['void_cross', 'entropy_wall', 'singularity_pull', 'blight_eruption', 'hush_blink'],
        cdMult: 1.25,
        spdMult: 1.18,
        onEnterMove: 'void_cross',
        spawnConstruct: { kind: 'void_eye', count: 2 }
      },
      {
        threshold: 0.33,
        title: 'PHASE III — UNMAKING OF ALL SOUND!',
        color: '#ff70d9',
        moves: ['chaos_collapse', 'void_cross', 'entropy_wall', 'entropy_beams', 'hush_blink'],
        cdMult: 1.52,
        spdMult: 1.32,
        onEnterMove: 'hush_annihilation',
        spawnConstruct: { kind: 'void_eye', count: 2 }
      }
    ]
  },

  pinnacle_aurelius: {
    id: 'pinnacle_aurelius',
    arenaLabel: 'The Grand Clockface & Chrono Gears',
    constructKind: 'clock_gear',
    cataclysmMove: 'midnight_judgment',
    cataclysmCd: 21,
    phases: [
      {
        threshold: 1.0,
        title: 'PHASE I — THE FIRST CHIME',
        color: '#ffe066',
        moves: ['chrono_slash', 'clockwork_ring', 'time_fracture', 'pendulum_beam'],
        cdMult: 1.0,
        spdMult: 1.05
      },
      {
        threshold: 0.66,
        title: 'PHASE II — CLEANSING SCHEDULE ACCELERATES!',
        color: '#ffd23f',
        moves: ['temporal_echo', 'pendulum_beam', 'clockwork_ring', 'cistern_barrage', 'time_fracture'],
        cdMult: 1.28,
        spdMult: 1.22,
        onEnterMove: 'temporal_echo',
        spawnConstruct: { kind: 'clock_gear', count: 2 }
      },
      {
        threshold: 0.33,
        title: 'PHASE III — FINAL HOUR OF THE KEEPER!',
        color: '#ffffff',
        moves: ['clockface_overdrive', 'temporal_echo', 'cistern_barrage', 'chrono_slash', 'clockwork_ring'],
        cdMult: 1.54,
        spdMult: 1.36,
        onEnterMove: 'midnight_judgment',
        spawnConstruct: { kind: 'clock_gear', count: 2 }
      }
    ]
  },

  pinnacle_vexarion: {
    id: 'pinnacle_vexarion',
    arenaLabel: 'Gilded Soul Urns & Hollow Choir',
    constructKind: 'soul_urn',
    cataclysmMove: 'soul_harvest_cataclysm',
    cataclysmCd: 22,
    phases: [
      {
        threshold: 1.0,
        title: 'PHASE I — SHEPHERD OF ASH',
        color: '#c98aff',
        moves: ['soul_urn_summon', 'shepherd_reap', 'wraith_choir', 'cistern_toll'],
        cdMult: 1.0,
        spdMult: 1.0
      },
      {
        threshold: 0.66,
        title: 'PHASE II — THE HOLLOW CHOIR AWAKENS!',
        color: '#9bf2ea',
        moves: ['soul_tether_beam', 'shepherd_reap', 'wraith_choir', 'grave_surge', 'cistern_toll'],
        cdMult: 1.26,
        spdMult: 1.18,
        onEnterMove: 'soul_urn_summon',
        spawnConstruct: { kind: 'soul_urn', count: 2 }
      },
      {
        threshold: 0.33,
        title: 'PHASE III — CONGREGATION OF THE DAMNED!',
        color: '#e056fd',
        moves: ['choir_crescendo', 'soul_tether_beam', 'grave_surge', 'shepherd_reap', 'wraith_choir'],
        cdMult: 1.52,
        spdMult: 1.32,
        onEnterMove: 'soul_harvest_cataclysm',
        spawnConstruct: { kind: 'soul_urn', count: 2 }
      }
    ]
  },

  /* ==================== 13 SECRET BOSSES (ALL UNIQUE WITH 2-3 PHASES) ==================== */
  sb_stag_king: {
    id: 'sb_stag_king',
    arenaLabel: 'Petrified Canopy & Antler Spears',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#7be078', moves: ['stag_stampede', 'salt_spears', 'bramble_quake'], cdMult: 1.0, spdMult: 1.05 },
      { threshold: 0.55, title: 'PHASE II — CANOPY STAMPEDE!', color: '#b5ff9e', moves: ['stag_stampede', 'salt_spears', 'bramble_quake', 'bramble_curtain'], cdMult: 1.34, spdMult: 1.25, onEnterMove: 'salt_spears' }
    ]
  },
  sb_root_mother: {
    id: 'sb_root_mother',
    arenaLabel: 'Venom Thorn Pods & Creeping Roots',
    constructKind: 'thorn_pod',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#54d17a', moves: ['bramble_creep', 'thorn_pod_summon', 'bramble_quake', 'ring'], cdMult: 1.0, spdMult: 0.95 },
      { threshold: 0.55, title: 'PHASE II — OVERGROWN HEART!', color: '#8ee05a', moves: ['bramble_curtain', 'thorn_pod_summon', 'bramble_creep', 'brood'], cdMult: 1.35, spdMult: 1.18, onEnterMove: 'bramble_curtain', spawnConstruct: { kind: 'thorn_pod', count: 2 } }
    ]
  },
  sb_ossuary_king: {
    id: 'sb_ossuary_king',
    arenaLabel: 'Bone Shockwaves & Shield Guillotine',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#cfd6eb', moves: ['ossuary_quake', 'charge', 'volley'], cdMult: 1.0, spdMult: 1.0 },
      { threshold: 0.55, title: 'PHASE II — MARROW GUILLOTINE!', color: '#ffffff', moves: ['ossuary_quake', 'marrow_wall', 'rust_barrage', 'volley'], cdMult: 1.36, spdMult: 1.22, onEnterMove: 'ossuary_quake' }
    ]
  },
  sb_bell_keeper: {
    id: 'sb_bell_keeper',
    arenaLabel: 'Resonant Thunder Bells',
    constructKind: 'bell_chime',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#ffe066', moves: ['bell_summon', 'bell_toll_beam', 'ring', 'blink'], cdMult: 1.0, spdMult: 1.05 },
      { threshold: 0.55, title: 'PHASE II — THE GREAT TOLL!', color: '#fff4a3', moves: ['bell_toll_beam', 'time_fracture', 'bell_summon', 'clockwork_ring'], cdMult: 1.38, spdMult: 1.24, onEnterMove: 'bell_toll_beam', spawnConstruct: { kind: 'bell_chime', count: 2 } }
    ]
  },
  sb_tide_siren: {
    id: 'sb_tide_siren',
    arenaLabel: 'Sluice Tidal Walls & Frost Spirals',
    fly: true,
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#7fe0ff', moves: ['tidal_wall', 'siren_spiral', 'ink_geyser', 'dive'], cdMult: 1.0, spdMult: 1.08 },
      { threshold: 0.55, title: 'PHASE II — MAELSTROM SLUICE!', color: '#bdefff', moves: ['tidal_wall', 'siren_spiral', 'glass_curtain', 'frost_prism'], cdMult: 1.38, spdMult: 1.26, onEnterMove: 'tidal_wall' }
    ]
  },
  sb_sluice_leviathan: {
    id: 'sb_sluice_leviathan',
    arenaLabel: 'Pressurized Hydro-Jet & Glacial Slams',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#63e2c6', moves: ['hydro_beam', 'leviathan_slam', 'salt_spears'], cdMult: 1.0, spdMult: 0.98 },
      { threshold: 0.55, title: 'PHASE II — LOCKGATE BREACH!', color: '#9bf2ea', moves: ['tidal_wall', 'hydro_beam', 'leviathan_slam', 'frost_prism'], cdMult: 1.36, spdMult: 1.2, onEnterMove: 'hydro_beam' }
    ]
  },
  sb_bramble_matriarch: {
    id: 'sb_bramble_matriarch',
    arenaLabel: 'Venom Egg-Sacs & Swarm Dives',
    constructKind: 'thorn_pod',
    fly: true,
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#a8f288', moves: ['venom_dive', 'thorn_pod_summon', 'brood', 'spray'], cdMult: 1.0, spdMult: 1.08 },
      { threshold: 0.55, title: 'PHASE II — SWARM FRENZY!', color: '#54d17a', moves: ['venom_dive', 'bramble_curtain', 'thorn_pod_summon', 'wraith_choir'], cdMult: 1.38, spdMult: 1.26, onEnterMove: 'venom_dive', spawnConstruct: { kind: 'thorn_pod', count: 2 } }
    ]
  },
  sb_amber_apex: {
    id: 'sb_amber_apex',
    arenaLabel: 'Blazing Predator Trails & Molten Wax',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#ffb84d', moves: ['apex_hunt', 'cinder_rain', 'solar_cleave'], cdMult: 1.05, spdMult: 1.15 },
      { threshold: 0.55, title: 'PHASE II — CRUCIBLE PROWL!', color: '#ff7a3d', moves: ['apex_hunt', 'rust_barrage', 'molten_wall', 'cinder_rain'], cdMult: 1.42, spdMult: 1.3, onEnterMove: 'apex_hunt' }
    ]
  },
  sb_cinder_colossus: {
    id: 'sb_cinder_colossus',
    arenaLabel: 'Basalt Fissures & Furnace Beams',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#ff7a3d', moves: ['anvil_drop', 'furnace_sweep', 'cinder_rain'], cdMult: 1.0, spdMult: 0.96 },
      { threshold: 0.55, title: 'PHASE II — CRUCIBLE MELTDOWN!', color: '#ff4d4d', moves: ['molten_wall', 'anvil_drop', 'furnace_sweep', 'crucible_nova'], cdMult: 1.38, spdMult: 1.2, onEnterMove: 'molten_wall' }
    ]
  },
  sb_ash_lord: {
    id: 'sb_ash_lord',
    arenaLabel: 'Cursed Flame Cross & Ash Judgment',
    cataclysmMove: 'meltdown_cataclysm',
    cataclysmCd: 25,
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#ff5d6c', moves: ['ash_decree', 'furnace_sweep', 'crucible_nova'], cdMult: 1.05, spdMult: 1.12 },
      { threshold: 0.52, title: 'PHASE II — CURSED DECREE!', color: '#ff9a47', moves: ['ash_decree', 'rust_barrage', 'molten_wall', 'cinder_rain'], cdMult: 1.42, spdMult: 1.28, onEnterMove: 'meltdown_cataclysm' }
    ]
  },
  sb_star_archon: {
    id: 'sb_star_archon',
    arenaLabel: 'Starfall Meteors & Celestial Beams',
    fly: true,
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#ffe066', moves: ['starfall', 'pendulum_beam', 'siren_spiral', 'dive'], cdMult: 1.05, spdMult: 1.12 },
      { threshold: 0.52, title: 'PHASE II — SUPERNOVA COLLAPSE!', color: '#ffffff', moves: ['clockface_overdrive', 'starfall', 'cistern_barrage', 'temporal_echo'], cdMult: 1.42, spdMult: 1.28, onEnterMove: 'starfall' }
    ]
  },
  sb_rime_empress: {
    id: 'sb_rime_empress',
    arenaLabel: 'Frost Spires & Zero-Kelvin Blizzard',
    constructKind: 'frost_spire',
    cataclysmMove: 'prism_shatter_cataclysm',
    cataclysmCd: 25,
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#bdefff', moves: ['frost_spire_summon', 'glass_curtain', 'frost_prism', 'starless_dash'], cdMult: 1.05, spdMult: 1.1 },
      { threshold: 0.52, title: 'PHASE II — ZERO-KELVIN REIGN!', color: '#7fe0ff', moves: ['prismatic_spiral', 'frost_spire_summon', 'glass_curtain', 'mirror_waltz'], cdMult: 1.42, spdMult: 1.26, onEnterMove: 'prism_shatter_cataclysm', spawnConstruct: { kind: 'frost_spire', count: 2 } }
    ]
  },
  sb_uncrowned: {
    id: 'sb_uncrowned',
    arenaLabel: 'Sovereign Void Eyes & Crown Judgment',
    constructKind: 'void_eye',
    cataclysmMove: 'hush_annihilation',
    cataclysmCd: 21,
    phases: [
      { threshold: 1.0, title: 'PHASE I — THE UNCROWNED', color: '#d9a8ff', moves: ['chrono_slash', 'void_cross', 'grave_surge', 'entropy_beams'], cdMult: 1.05, spdMult: 1.08 },
      { threshold: 0.65, title: 'PHASE II — SHATTERED CROWN!', color: '#ffe066', moves: ['temporal_echo', 'void_cross', 'entropy_wall', 'wraith_choir'], cdMult: 1.3, spdMult: 1.22, onEnterMove: 'void_cross', spawnConstruct: { kind: 'void_eye', count: 2 } },
      { threshold: 0.32, title: 'PHASE III — APEX OF THE SPIRE!', color: '#ff70d9', moves: ['clockface_overdrive', 'chaos_collapse', 'shepherd_reap', 'starfall'], cdMult: 1.54, spdMult: 1.35, onEnterMove: 'hush_annihilation', spawnConstruct: { kind: 'void_eye', count: 2 } }
    ]
  },

  /* ==================== 4 CORE CAMPAIGN / MAP / TRIAL BOSSES (2 PHASES EACH) ==================== */
  gate: {
    id: 'gate',
    arenaLabel: 'Seismic Shockwaves & Siege Debris',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#9aa6c8', moves: ['ossuary_quake', 'charge', 'volley'], cdMult: 1.0, spdMult: 1.0 },
      { threshold: 0.52, title: 'PHASE II — BASTION SIEGE!', color: '#ffe066', moves: ['ossuary_quake', 'marrow_wall', 'anvil_drop', 'volley'], cdMult: 1.34, spdMult: 1.2, onEnterMove: 'ossuary_quake' }
    ]
  },
  matron: {
    id: 'matron',
    arenaLabel: 'Venom Pools & Brood Pods',
    constructKind: 'thorn_pod',
    fly: true,
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#8ee05a', moves: ['venom_dive', 'brood', 'spray'], cdMult: 1.0, spdMult: 1.04 },
      { threshold: 0.52, title: 'PHASE II — HIVE OVERDRIVE!', color: '#c4ff78', moves: ['venom_dive', 'thorn_pod_summon', 'siren_spiral', 'brood'], cdMult: 1.34, spdMult: 1.22, onEnterMove: 'venom_dive', spawnConstruct: { kind: 'thorn_pod', count: 1 } }
    ]
  },
  warden: {
    id: 'warden',
    arenaLabel: 'Arc Bells & Thunder Curtains',
    constructKind: 'bell_chime',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#ffe066', moves: ['bell_toll_beam', 'pillars', 'ring', 'blink'], cdMult: 1.0, spdMult: 1.04 },
      { threshold: 0.52, title: 'PHASE II — THUNDEROUS TOLL!', color: '#ffffff', moves: ['bell_toll_beam', 'bell_summon', 'time_fracture', 'clockwork_ring'], cdMult: 1.36, spdMult: 1.22, onEnterMove: 'bell_toll_beam', spawnConstruct: { kind: 'bell_chime', count: 1 } }
    ]
  },
  elder: {
    id: 'elder',
    arenaLabel: 'Bramble Creep & Canopy Shards',
    constructKind: 'thorn_pod',
    phases: [
      { threshold: 1.0, title: 'PHASE I', color: '#54d17a', moves: ['bramble_creep', 'salt_spears', 'bramble_quake'], cdMult: 1.0, spdMult: 1.0 },
      { threshold: 0.52, title: 'PHASE II — ANCIENT AWAKENING!', color: '#9bf2ea', moves: ['bramble_curtain', 'salt_spears', 'thorn_pod_summon', 'bramble_quake'], cdMult: 1.34, spdMult: 1.2, onEnterMove: 'bramble_curtain', spawnConstruct: { kind: 'thorn_pod', count: 1 } }
    ]
  }
};

export const MOVE_TELEGRAPH_LABELS: Record<string, { label: string; wind: number; color?: string }> = {
  swipe: { label: 'CLEAVE', wind: 0.52 },
  solar_cleave: { label: 'SOLAR CLEAVE', wind: 0.62, color: '#ff7a3d' },
  cinder_rain: { label: 'CINDER METEORS', wind: 0.68, color: '#ff7a3d' },
  anvil_drop: { label: 'ANVIL SHOCKWAVE', wind: 0.72, color: '#ff9a47' },
  furnace_sweep: { label: 'FURNACE BEAM', wind: 0.78, color: '#ff5d47' },
  molten_wall: { label: 'MOLTEN WALL', wind: 0.85, color: '#ff6b3d' },
  crucible_nova: { label: 'CRUCIBLE SPIRAL', wind: 0.72, color: '#ffe066' },
  rust_barrage: { label: 'TRIPLE RUSH', wind: 0.7, color: '#ff7a3d' },
  meltdown_cataclysm: { label: 'MELTDOWN!', wind: 0.85, color: '#ffe066' },

  rift_barrage: { label: 'PRISM BARRAGE', wind: 0.62, color: '#7fe0ff' },
  frost_prism: { label: 'FROST PRISM', wind: 0.68, color: '#bdefff' },
  starless_dash: { label: 'STARLESS CUT', wind: 0.64, color: '#7fe0ff' },
  ink_geyser: { label: 'INK & ICICLES', wind: 0.68, color: '#9cb4ff' },
  mirror_waltz: { label: 'MIRROR WALTZ', wind: 0.74, color: '#bdefff' },
  glass_curtain: { label: 'GLASS CURTAIN', wind: 0.82, color: '#7fe0ff' },
  prismatic_spiral: { label: 'PRISM CROSS-BEAM', wind: 0.82, color: '#ffffff' },
  prism_shatter_cataclysm: { label: 'PRISM SHATTER!', wind: 0.85, color: '#7fe0ff' },

  entropy_beams: { label: 'ENTROPY STAR', wind: 0.68, color: '#e056fd' },
  singularity_pull: { label: 'SINGULARITY', wind: 0.72, color: '#e056fd' },
  blight_eruption: { label: 'CHASING BLIGHT', wind: 0.66, color: '#c084fc' },
  hush_blink: { label: 'VOID PLUNGE', wind: 0.64, color: '#c084fc' },
  void_cross: { label: 'VOID CROSS-BEAMS', wind: 0.82, color: '#e056fd' },
  entropy_wall: { label: 'SILENCE WAVE', wind: 0.82, color: '#c084fc' },
  chaos_collapse: { label: 'CHAOS COLLAPSE', wind: 0.8, color: '#ff70d9' },
  hush_annihilation: { label: 'HUSH UNMAKING!', wind: 0.85, color: '#e056fd' },

  chrono_slash: { label: 'CHRONO SLASH', wind: 0.62, color: '#ffe066' },
  clockwork_ring: { label: 'CLOCKWORK RING', wind: 0.68, color: '#ffe066' },
  time_fracture: { label: 'TIME FRACTURE', wind: 0.72, color: '#ffe066' },
  pendulum_beam: { label: 'PENDULUM LASER', wind: 0.78, color: '#ffe066' },
  temporal_echo: { label: 'TEMPORAL ECHO', wind: 0.74, color: '#ffd23f' },
  cistern_barrage: { label: 'LIGHTNING LANCES', wind: 0.7, color: '#ffe066' },
  clockface_overdrive: { label: 'CLOCKFACE LASERS', wind: 0.82, color: '#ffffff' },
  midnight_judgment: { label: 'MIDNIGHT JUDGMENT!', wind: 0.85, color: '#ffe066' },

  soul_urn_summon: { label: 'RAISE SOUL URNS', wind: 0.72, color: '#c98aff' },
  shepherd_reap: { label: 'SCYTHE SWEEP', wind: 0.72, color: '#9bf2ea' },
  wraith_choir: { label: 'WRAITH CHOIR', wind: 0.72, color: '#c98aff' },
  cistern_toll: { label: 'CISTERN TOLL', wind: 0.68, color: '#c98aff' },
  soul_tether_beam: { label: 'SOUL BEAMS', wind: 0.78, color: '#9bf2ea' },
  grave_surge: { label: 'GRAVE SHOCKWAVE', wind: 0.7, color: '#c98aff' },
  choir_crescendo: { label: 'CHOIR CRESCENDO', wind: 0.82, color: '#e056fd' },
  soul_harvest_cataclysm: { label: 'SOUL HARVEST!', wind: 0.85, color: '#9bf2ea' },

  stag_stampede: { label: 'ANTLER STAMPEDE', wind: 0.66, color: '#7be078' },
  salt_spears: { label: 'SALT SPEARS', wind: 0.68, color: '#e8f0f8' },
  bramble_quake: { label: 'ROOT SHOCKWAVE', wind: 0.68, color: '#54d17a' },
  bramble_creep: { label: 'CREEPING BRAMBLES', wind: 0.68, color: '#54d17a' },
  bramble_curtain: { label: 'BRAMBLE WAVE', wind: 0.78, color: '#8ee05a' },
  thorn_pod_summon: { label: 'THORN PODS', wind: 0.7, color: '#8ee05a' },
  ossuary_quake: { label: 'SEISMIC SLAM', wind: 0.72, color: '#cfd6eb' },
  marrow_wall: { label: 'BONE WALL', wind: 0.8, color: '#cfd6eb' },
  bell_summon: { label: 'RESONANT BELLS', wind: 0.7, color: '#ffe066' },
  bell_toll_beam: { label: 'THUNDER BEAM', wind: 0.78, color: '#ffe066' },
  tidal_wall: { label: 'TIDAL SURGE', wind: 0.8, color: '#7fe0ff' },
  siren_spiral: { label: 'FROST SPIRAL', wind: 0.68, color: '#7fe0ff' },
  hydro_beam: { label: 'SLUICE JET', wind: 0.78, color: '#63e2c6' },
  leviathan_slam: { label: 'GLACIAL CRUSH', wind: 0.72, color: '#63e2c6' },
  venom_dive: { label: 'VENOM SWOOP', wind: 0.66, color: '#a8f288' },
  apex_hunt: { label: 'APEX BLITZ', wind: 0.68, color: '#ffb84d' },
  ash_decree: { label: 'ASH DECREE', wind: 0.72, color: '#ff5d6c' },
  starfall: { label: 'STARFALL', wind: 0.72, color: '#ffe066' },
  frost_spire_summon: { label: 'FROST SPIRES', wind: 0.7, color: '#bdefff' },

  warden_slam: { label: 'FLOODGATE SLAM', wind: 0.74, color: '#38bdf8' },
  warden_cleave: { label: 'GATEBREAKER CLEAVE', wind: 0.78, color: '#fbbf24' },
  warden_flood_ring: { label: 'PRESSURE SURGE', wind: 0.72, color: '#67e8f9' },
  warden_chain_quake: { label: 'OVERHEAT FLAIL', wind: 0.84, color: '#fb923c' }
};

export interface BossHostContext {
  WW: number;
  WH?: number;
  curFloor: number;
  S: any;
  P: any;
  foes: any[];
  shots: any[];
  hazards: any[];
  fx: any[];
  delayedActions: { t: number; fn: () => void }[];
  arenaObjs: BossArenaObj[];
  bolt: (e: any, y: number, a: number, speed: number, mult?: number, elemOv?: ElementType, colOv?: string) => void;
  spawnSlash: (x: number, y: number, r: number, a: number, col: string, w: number, dur: number) => void;
  burstParticles: (x: number, y: number, n: number, col: string, s0: number, s1: number, opts?: any) => void;
  damagePlayer: (amt: number, src?: any, chill?: boolean, elem?: ElementType, elemRatio?: number) => void;
  say: (x: number, y: number, s: string, c?: string, isDmg?: boolean) => void;
  addShake: (mag: number, dur: number) => void;
  sfx: (name: string) => void;
  spawnFoe: (kind: string, pos?: { x: number; y: number }, rarity?: number, affixes?: string[], isMinion?: boolean) => void;
  spawnConstruct: (boss: any, kind: BossConstructKind, x: number, y: number) => void;
  clamp: (v: number, lo: number, hi: number) => number;
  rnd: (a: number, b: number) => number;
}

export function getBossBlueprint(e: any): BossBlueprint {
  if (e.pinnacleBossId && BOSS_BLUEPRINTS[e.pinnacleBossId]) return BOSS_BLUEPRINTS[e.pinnacleBossId];
  if (e.secretBossId && BOSS_BLUEPRINTS[e.secretBossId]) return BOSS_BLUEPRINTS[e.secretBossId];
  if (e.kind && BOSS_BLUEPRINTS[e.kind]) return BOSS_BLUEPRINTS[e.kind];
  return BOSS_BLUEPRINTS.gate;
}

export function getBossPhaseSpec(bp: BossBlueprint, phaseNum: number): BossPhaseSpec {
  const idx = Math.max(0, Math.min(bp.phases.length - 1, (phaseNum || 1) - 1));
  return bp.phases[idx];
}

/**
 * Check and trigger phase transitions for ALL bosses (Pinnacle, Secret, Campaign/Trial).
 */
export function checkBossPhaseTransition(e: any, ctx: BossHostContext): boolean {
  const bp = getBossBlueprint(e);
  const hpPct = e.hp / Math.max(1, e.max);
  const curPhase = e.phase || 1;
  if (curPhase >= bp.phases.length) return false;
  const nextSpec = bp.phases[curPhase]; // 0-indexed, so index `curPhase` is phase `curPhase + 1`
  if (!nextSpec || hpPct > nextSpec.threshold) return false;

  e.phase = curPhase + 1;
  e.phaseInvuln = e.pinnacleBossId ? 1.3 : 0.85;
  e.hp = Math.max(e.hp, e.max * (nextSpec.threshold - 0.015));
  e.wind = 0;
  e.act = null;
  e.dash = 0;
  e.pullT = 0;
  e.cd = 0.55;

  ctx.sfx('boss_roar');
  ctx.addShake(e.pinnacleBossId ? 9.5 : 6.5, 0.45);
  ctx.fx.push({ ring: [e.x, e.y - e.h / 2, e.pinnacleBossId ? 125 : 85], c: nextSpec.color, t: 0.5, maxT: 0.5 });
  ctx.burstParticles(e.x, e.y - e.h / 2, e.pinnacleBossId ? 38 : 24, nextSpec.color, 85, 240, {
    grav: 60,
    altCol: '#ffffff',
    size: 3.4
  });
  ctx.say(e.x, e.y - e.h - 24, nextSpec.title, nextSpec.color);

  // Spawn phase constructs if specified
  if (nextSpec.spawnConstruct) {
    const existing = ctx.foes.filter((f) => !f.dead && f.isBossConstruct).length;
    const toSpawn = Math.max(0, Math.min(nextSpec.spawnConstruct.count, 3 - existing));
    for (let i = 0; i < toSpawn; i++) {
      const cx = i === 0 ? 195 : i === 1 ? ctx.WW - 195 : ctx.WW * 0.5;
      const cy = nextSpec.spawnConstruct.kind === 'prism_mirror' || nextSpec.spawnConstruct.kind === 'void_eye' ? 175 : 255;
      ctx.spawnConstruct(e, nextSpec.spawnConstruct.kind, cx, cy);
    }
  }

  // Trigger dramatic phase-entry signature move after brief transition beat
  if (nextSpec.onEnterMove) {
    const enterMove = nextSpec.onEnterMove;
    ctx.delayedActions.push({
      t: 0.62,
      fn: () => {
        if (e.dead) return;
        executeBossMove(e, enterMove, ctx);
      }
    });
  }
  return true;
}

/**
 * Execute any of the 40+ unique boss abilities with distinct patterns, hazards, beams, walls & safe zones!
 */
export function executeBossMove(e: any, act: string, ctx: BossHostContext): boolean {
  const { P, WW, curFloor, arenaObjs, hazards, fx, delayedActions, clamp, rnd } = ctx;
  const WH = ctx.WH || Math.max(420, Math.round(curFloor * 1.85));
  const isoY = (yVal?: number) => clamp(yVal !== undefined ? yVal : P.y, 48, WH - 42);
  const randIsoY = () => clamp(rnd(68, WH - 58), 52, WH - 48);
  const spawnIsoMeteor = (
    tx: number,
    ty: number,
    r: number,
    warnT: number,
    speed: number,
    dmg: number,
    elem: ElementType,
    color: string,
    leavesPool?: 'lava' | 'frost' | 'ink' | 'wax' | 'salt' | 'blight' | 'bramble',
    poolDur?: number
  ) => {
    const cx = clamp(tx, 38, WW - 38);
    const cy = isoY(ty);
    arenaObjs.push({
      kind: 'meteor',
      x: cx - 22,
      y: cy - 125,
      targetX: cx,
      targetY: cy,
      r,
      warnT,
      maxWarnT: warnT,
      falling: false,
      speed,
      dmg,
      elem,
      color,
      leavesPool,
      poolDur
    });
  };
  const dx = P.x - e.x;
  const dy = P.y - e.y;
  const toP = Math.atan2(dy, dx);
  const ph = e.phase || 1;
  const dir = dx >= 0 ? 1 : -1;
  const col = e.projColor || e.color || '#ff7a3d';
  const el: ElementType = e.elem || 'phys';

  const spawnSafeZone = (label: string, zoneColor: string, zoneElem: ElementType, warnSec: number) => {
    const spots = [
      { x: Math.round(WW * 0.25), y: Math.round(WH * 0.32) },
      { x: Math.round(WW * 0.75), y: Math.round(WH * 0.32) },
      { x: Math.round(WW * 0.25), y: Math.round(WH * 0.68) },
      { x: Math.round(WW * 0.75), y: Math.round(WH * 0.68) },
      { x: Math.round(WW * 0.50), y: Math.round(WH * 0.50) }
    ];
    // Pick a spot across the isometric floor so players actively reposition
    const sorted = spots.sort((a, b) => Math.hypot(b.x - P.x, b.y - P.y) - Math.hypot(a.x - P.x, a.y - P.y));
    const chosen = sorted[Math.random() < 0.65 ? 0 : 1];
    ctx.say(e.x, e.y - e.h - 24, label, zoneColor);
    ctx.sfx('boss_roar');
    arenaObjs.push({
      kind: 'safe_zone',
      x: chosen.x,
      y: chosen.y,
      r: 62,
      warnT: warnSec,
      maxWarnT: warnSec,
      detonated: false,
      flashT: 0,
      dmg: e.dmg * 2.15,
      elem: zoneElem,
      color: zoneColor,
      label,
      bossRef: e
    });
  };

  const spawnConstructPair = (kind: BossConstructKind, count: number, msg: string, msgCol: string) => {
    const existing = ctx.foes.filter((f) => !f.dead && f.isBossConstruct).length;
    const allow = Math.max(0, Math.min(count, 3 - existing));
    if (allow > 0) {
      ctx.say(e.x, e.y - e.h - 16, msg, msgCol);
      for (let i = 0; i < allow; i++) {
        const cx = clamp(i === 0 ? WW * 0.26 : i === 1 ? WW * 0.74 : WW * 0.5, 80, WW - 80);
        const cy = clamp(i === 0 ? WH * 0.30 : i === 1 ? WH * 0.70 : WH * 0.5, 68, WH - 60);
        ctx.spawnConstruct(e, kind, cx, cy);
      }
    }
    for (let i = -2; i <= 2; i++) ctx.bolt(e, e.y - 8, toP + i * 0.22, 165, 0.82, el, col);
  };

  switch (act) {
    /* ===== VAELOR (WAX & RUST) ===== */
    case 'solar_cleave': {
      e.vx = Math.cos(toP) * 320;
      e.vy = Math.sin(toP) * 320;
      e.dash = 0.44;
      ctx.spawnSlash(e.x + Math.cos(toP) * 26, e.y - 10 + Math.sin(toP) * 18, 66, toP, '#ff7a3d', 8, 0.28);
      ctx.addShake(5.5, 0.2);
      const waves = ph >= 3 ? 5 : 3;
      for (let wi = -Math.floor(waves / 2); wi <= Math.floor(waves / 2); wi++) {
        ctx.bolt(e, e.y - 8, toP + wi * 0.17, 220, 0.95, 'fire', '#ff7a3d');
      }
      return true;
    }
    case 'cinder_rain': {
      const cnt = 4 + ph * 2;
      for (let ci = 0; ci < cnt; ci++) {
        const tx = ci === 0 ? P.x : rnd(65, WW - 65);
        const ty = ci === 0 ? P.y : randIsoY();
        spawnIsoMeteor(tx, ty, 24, 0.72 + ci * 0.13, 440, e.dmg * 1.25, 'fire', '#ff7a3d', 'wax', 5.5);
      }
      ctx.burstParticles(e.x, e.y - 18, 16, '#ff7a3d', 50, 140, { ang: -Math.PI / 2, spread: 1.2, grav: 160, altCol: '#ffe066', size: 2.6 });
      return true;
    }
    case 'anvil_drop': {
      e.vz = 250;
      e.z = 1;
      e.vx = Math.cos(toP) * 210;
      e.vy = Math.sin(toP) * 210;
      e.slam = true;
      e.slamShockwave = { color: '#ff7a3d', elem: 'fire', count: ph >= 2 ? 2 : 1, pool: 'lava' };
      return true;
    }
    case 'furnace_sweep': {
      arenaObjs.push({
        kind: 'beam',
        x: e.x,
        y: e.y - 10,
        angle: toP - 0.55,
        sweepSpd: 0.72,
        len: 480,
        width: 14,
        warnT: 0.72,
        maxWarnT: 0.72,
        activeT: 1.15,
        tickCd: 0,
        dmg: e.dmg * 1.15,
        elem: 'fire',
        color: '#ff6b3d',
        anchorBoss: e,
        offsetY: -10
      });
      return true;
    }
    case 'molten_wall': {
      const fromLeft = e.x < WW / 2;
      const gapY = clamp(P.y + rnd(-55, 55), 90, WH - 90);
      ctx.say(e.x, e.y - e.h - 18, 'MOLTEN WALL — PASS THE GAP!', '#ff7a3d');
      arenaObjs.push({
        kind: 'wall',
        x: fromLeft ? 20 : WW - 36,
        yTop: 30,
        yBot: WH - 30,
        vx: fromLeft ? 168 + ph * 16 : -(168 + ph * 16),
        w: 22,
        gapY,
        gapH: 88,
        t: 6.2,
        dmg: e.dmg * 1.35,
        elem: 'fire',
        color: '#ff6b3d'
      });
      return true;
    }
    case 'crucible_nova': {
      const cnt = 10 + ph * 3;
      fx.push({ ring: [e.x, e.y - 6, 76], c: '#ff7a3d', t: 0.34, maxT: 0.34 });
      ctx.addShake(5.5, 0.22);
      for (let i = 0; i < cnt; i++) {
        ctx.bolt(e, e.y - 8, (i * Math.PI * 2) / cnt + ctx.S.t * 0.4, 152, 0.88, 'fire', '#ff7a3d');
      }
      arenaObjs.push({
        kind: 'shockwave',
        x: e.x,
        y: e.y,
        r: 20,
        maxR: 360,
        speed: 200 + ph * 18,
        thickness: 14,
        jumpable: true,
        hitPlayer: false,
        dmg: e.dmg * 1.15,
        elem: 'fire',
        color: '#ff9a47'
      });
      delayedActions.push({
        t: 0.36,
        fn: () => {
          if (e.dead) return;
          for (let i = 0; i < cnt; i++) ctx.bolt(e, e.y - 8, (i * Math.PI * 2) / cnt + Math.PI / cnt, 128, 0.85, 'fire', '#ffe066');
        }
      });
      return true;
    }
    case 'rust_barrage': {
      for (let step = 0; step < 3; step++) {
        delayedActions.push({
          t: step * 0.42,
          fn: () => {
            if (e.dead) return;
            const sAng = Math.atan2(P.y - e.y, P.x - e.x);
            e.vx = Math.cos(sAng) * 340;
            e.vy = Math.sin(sAng) * 340;
            e.dash = 0.32;
            ctx.spawnSlash(e.x + Math.cos(sAng) * 24, e.y - 10 + Math.sin(sAng) * 16, 58, sAng, '#ff7a3d', 7, 0.22);
            arenaObjs.push({
              kind: 'pool',
              x: clamp(e.x - 32, 24, WW - 88),
              y: isoY(e.y),
              w: 64,
              t: 4.5,
              maxT: 4.5,
              tickCd: 0,
              dmg: e.dmg * 0.52,
              elem: 'fire',
              color: '#ff7a3d',
              poolStyle: 'wax'
            });
            for (let i = -1; i <= 1; i++) ctx.bolt(e, e.y - 8, sAng + i * 0.2, 205, 0.85, 'fire', '#ffe066');
          }
        });
      }
      return true;
    }
    case 'meltdown_cataclysm': {
      spawnSafeZone('MELTDOWN! ENTER COOLING VENT!', '#ff7a3d', 'fire', 3.4);
      return true;
    }

    /* ===== NYXARA (GLASS & INK) ===== */
    case 'rift_barrage': {
      const fan = ph >= 3 ? 3 : 2;
      for (let i = -fan; i <= fan; i++) ctx.bolt(e, e.y - 8, toP + i * 0.15, 215, 0.86, 'cold', '#7fe0ff');
      delayedActions.push({
        t: 0.3,
        fn: () => {
          if (e.dead) return;
          const a2 = Math.atan2(P.y - e.y, P.x - e.x);
          for (let i = -2; i <= 2; i++) ctx.bolt(e, e.y - 8, a2 + i * 0.18, 240, 0.9, 'cold', '#bdefff');
        }
      });
      return true;
    }
    case 'frost_prism': {
      const existingMirrors = ctx.foes.filter((f) => !f.dead && f.isBossConstruct).length;
      if (existingMirrors < 2 && Math.random() < 0.55) {
        ctx.spawnConstruct(e, 'prism_mirror', clamp(rnd(140, WW - 140), 90, WW - 90), randIsoY());
      }
      const pts = [
        { x: P.x, y: P.y },
        { x: P.x - 75, y: P.y - 36 },
        { x: P.x + 75, y: P.y + 36 },
        { x: P.x + (dx > 0 ? 115 : -115), y: P.y }
      ];
      pts.slice(0, 2 + ph).forEach((pt, idx) => {
        const wt = 0.74 + idx * 0.08;
        hazards.push({ x: clamp(pt.x, 34, WW - 34), y: isoY(pt.y), r: 28, t: wt, maxT: wt, col: '#7fe0ff', dmg: e.dmg * 1.25, chill: true, elem: 'cold', elemRatio: 0.92, src: e });
      });
      for (let i = 0; i < 6 + ph * 2; i++) ctx.bolt(e, e.y - 8, (i * Math.PI * 2) / (6 + ph * 2), 135, 0.82, 'cold', '#7fe0ff');
      return true;
    }
    case 'starless_dash': {
      const ox = e.x;
      const oy = e.y - 8;
      const destX = clamp(P.x + Math.cos(toP) * 86, 44, WW - 44);
      const destY = isoY(P.y + Math.sin(toP) * 58);
      const ang = Math.atan2(destY - oy, destX - ox);
      const dist = Math.hypot(destX - ox, destY - oy);
      arenaObjs.push({
        kind: 'beam',
        x: ox,
        y: oy,
        angle: ang,
        sweepSpd: 0,
        len: Math.max(120, dist + 60),
        width: 11,
        warnT: 0.48,
        maxWarnT: 0.48,
        activeT: 0.48,
        tickCd: 0,
        dmg: e.dmg * 1.15,
        elem: 'cold',
        color: '#bdefff'
      });
      e.x = destX;
      e.y = destY;
      ctx.spawnSlash(e.x, e.y - 10, 54, Math.atan2(P.y - e.y, P.x - e.x), '#7fe0ff', 7, 0.24);
      if (Math.hypot(P.x - e.x, P.y - e.y) < 68) {
        ctx.damagePlayer(e.dmg * 1.35, e, true, 'cold', 0.95);
      }
      return true;
    }
    case 'ink_geyser': {
      for (let i = 0; i < 2 + Math.min(2, ph); i++) {
        const px = i === 0 ? clamp(P.x - 38, 28, WW - 104) : clamp(rnd(44, WW - 110), 28, WW - 104);
        const py = i === 0 ? isoY(P.y) : randIsoY();
        arenaObjs.push({
          kind: 'pool',
          x: px,
          y: py,
          w: 76,
          t: 6.2,
          maxT: 6.2,
          tickCd: 0,
          dmg: e.dmg * 0.48,
          elem: 'cold',
          color: '#6384d6',
          poolStyle: 'ink',
          slows: true
        });
      }
      for (let i = 0; i < 4 + ph; i++) {
        const tx = P.x + (i - 2) * 58 + rnd(-18, 18);
        const ty = P.y + rnd(-46, 46);
        spawnIsoMeteor(tx, ty, 20, 0.62 + i * 0.12, 480, e.dmg * 1.15, 'cold', '#bdefff');
      }
      return true;
    }
    case 'mirror_waltz': {
      for (let step = 0; step < 3; step++) {
        delayedActions.push({
          t: step * 0.34,
          fn: () => {
            if (e.dead) return;
            const ox = e.x;
            const oy = e.y - 8;
            const nx = step === 0 ? clamp(P.x - 110, 50, WW - 50) : step === 1 ? clamp(P.x + 110, 50, WW - 50) : clamp(P.x, 70, WW - 70);
            const ny = step === 2 ? isoY(P.y - 72) : isoY(P.y + (step === 0 ? -42 : 48));
            const ang = Math.atan2(ny - oy, nx - ox);
            arenaObjs.push({
              kind: 'beam',
              x: ox,
              y: oy,
              angle: ang,
              sweepSpd: 0,
              len: Math.max(180, Math.hypot(nx - ox, ny - oy) + 60),
              width: 10,
              warnT: 0.55,
              maxWarnT: 0.55,
              activeT: 0.5,
              tickCd: 0,
              dmg: e.dmg * 1.1,
              elem: 'cold',
              color: '#7fe0ff'
            });
            e.x = nx;
            e.y = ny;
            fx.push({ ring: [nx, ny, 28], c: '#bdefff', t: 0.24 });
          }
        });
      }
      return true;
    }
    case 'glass_curtain': {
      const fromLeft = Math.random() < 0.5;
      arenaObjs.push({
        kind: 'wall',
        x: fromLeft ? 20 : WW - 36,
        yTop: 30,
        yBot: WH - 30,
        vx: fromLeft ? 185 + ph * 14 : -(185 + ph * 14),
        w: 18,
        gapY: clamp(P.y + rnd(-60, 60), 90, WH - 90),
        gapH: 88,
        t: 5.8,
        dmg: e.dmg * 1.25,
        elem: 'cold',
        color: '#7fe0ff'
      });
      return true;
    }
    case 'prismatic_spiral': {
      e.x = clamp(WW * 0.5, 90, WW - 90);
      e.y = clamp(WH * 0.5, 80, WH - 80);
      const arms = ph >= 3 ? 4 : 2;
      const base = Math.random() * Math.PI;
      for (let i = 0; i < arms; i++) {
        arenaObjs.push({
          kind: 'beam',
          x: e.x,
          y: e.y - 8,
          angle: base + (i * Math.PI * 2) / arms,
          sweepSpd: 0.58,
          len: 500,
          width: 11,
          warnT: 0.82,
          maxWarnT: 0.82,
          activeT: 2.3,
          tickCd: 0,
          dmg: e.dmg * 1.1,
          elem: 'cold',
          color: '#7fe0ff',
          anchorBoss: e,
          offsetY: -8
        });
      }
      return true;
    }
    case 'prism_shatter_cataclysm': {
      spawnSafeZone('PRISM SHATTER! STAND IN INK SHADOW!', '#7fe0ff', 'cold', 3.4);
      return true;
    }

    /* ===== MALAKOR (THE HUSH / CHAOS) ===== */
    case 'entropy_beams': {
      const arms = 6 + ph * 2;
      for (let i = 0; i < arms; i++) ctx.bolt(e, e.y - 8, toP + (i * Math.PI * 2) / arms, 165, 0.9, 'chaos', '#e056fd');
      arenaObjs.push({
        kind: 'beam',
        x: e.x,
        y: e.y - 8,
        angle: toP - 0.38,
        sweepSpd: 0.72,
        len: 480,
        width: 12,
        warnT: 0.65,
        maxWarnT: 0.65,
        activeT: 0.95,
        tickCd: 0,
        dmg: e.dmg * 1.15,
        elem: 'chaos',
        color: '#e056fd',
        anchorBoss: e,
        offsetY: -8
      });
      return true;
    }
    case 'singularity_pull': {
      e.pullT = 0.92;
      ctx.say(e.x, e.y - e.h - 14, 'SINGULARITY PULL!', '#e056fd');
      fx.push({ ring: [e.x, e.y - 8, 100], c: '#e056fd', t: 0.42, maxT: 0.42 });
      return true;
    }
    case 'blight_eruption': {
      for (let i = 0; i < 4 + ph; i++) {
        delayedActions.push({
          t: i * 0.24,
          fn: () => {
            if (e.dead) return;
            const hx = clamp(P.x + rnd(-22, 22), 34, WW - 34);
            const hy = isoY(P.y + rnd(-22, 22));
            hazards.push({ x: hx, y: hy, r: 28, t: 0.68, maxT: 0.68, col: '#c084fc', dmg: e.dmg * 1.3, elem: 'chaos', elemRatio: 0.95, src: e });
            if (i % 2 === 0) {
              arenaObjs.push({
                kind: 'pool',
                x: clamp(hx - 30, 24, WW - 86),
                y: hy,
                w: 60,
                t: 5.0,
                maxT: 5.0,
                tickCd: 0,
                dmg: e.dmg * 0.5,
                elem: 'chaos',
                color: '#c084fc',
                poolStyle: 'blight'
              });
            }
          }
        });
      }
      return true;
    }
    case 'hush_blink': {
      fx.push({ ring: [e.x, e.y - 8, 30], c: '#c084fc', t: 0.24 });
      e.x = clamp(P.x, 55, WW - 55);
      e.y = isoY(P.y);
      e.z = 56;
      e.vz = -180;
      e.slam = true;
      e.slamShockwave = { color: '#e056fd', elem: 'chaos', count: 1 };
      return true;
    }
    case 'void_cross': {
      const cx = clamp(e.x, 110, WW - 110);
      const cy = isoY(e.y);
      for (let i = 0; i < 2; i++) {
        arenaObjs.push({
          kind: 'beam',
          x: cx,
          y: cy,
          angle: i === 0 ? 0.2 : Math.PI - 0.2,
          sweepSpd: i === 0 ? 0.62 : -0.62,
          len: 500,
          width: 13,
          warnT: 0.78,
          maxWarnT: 0.78,
          activeT: 1.9,
          tickCd: 0,
          dmg: e.dmg * 1.18,
          elem: 'chaos',
          color: '#e056fd'
        });
      }
      return true;
    }
    case 'entropy_wall': {
      const fromLeft = Math.random() < 0.5;
      arenaObjs.push({
        kind: 'wall',
        x: fromLeft ? 20 : WW - 36,
        yTop: 30,
        yBot: WH - 30,
        vx: fromLeft ? 175 + ph * 14 : -(175 + ph * 14),
        w: 20,
        gapY: clamp(P.y + rnd(-55, 55), 90, WH - 90),
        gapH: 88,
        t: 6.0,
        dmg: e.dmg * 1.32,
        elem: 'chaos',
        color: '#c084fc'
      });
      return true;
    }
    case 'chaos_collapse': {
      e.pullT = 0.85;
      for (let i = 0; i < 5; i++) {
        const ang = (i * Math.PI * 2) / 5;
        const tx = e.x + Math.cos(ang) * 115;
        const ty = e.y + Math.sin(ang) * 78;
        spawnIsoMeteor(tx, ty, 24, 0.8 + i * 0.14, 430, e.dmg * 1.25, 'chaos', '#ff70d9', 'blight', 4.5);
      }
      return true;
    }
    case 'hush_annihilation': {
      spawnSafeZone('HUSH UNMAKING! ENTER RESONANCE WARD!', '#e056fd', 'chaos', 3.4);
      return true;
    }

    /* ===== AURELIUS (CLOCKWORK KEEPER) ===== */
    case 'chrono_slash': {
      const targetX = clamp(P.x + (dx > 0 ? -52 : 52), 42, WW - 42);
      const targetY = isoY(P.y + rnd(-20, 20));
      fx.push({ line: [e.x, e.y - 10, targetX, targetY - 10], c: '#ffe066', t: 0.3, maxT: 0.3 });
      e.x = targetX;
      e.y = targetY;
      ctx.spawnSlash(e.x, e.y - 10, 68, Math.atan2(P.y - e.y, P.x - e.x), '#ffe066', 8, 0.26);
      ctx.addShake(6, 0.2);
      if (Math.hypot(P.x - e.x, P.y - e.y) < 74) {
        ctx.damagePlayer(e.dmg * 1.55, e, false, 'light', 0.9);
      }
      for (let i = 0; i < 4; i++) ctx.bolt(e, e.y - 8, (i * Math.PI) / 2 + Math.PI / 4, 192, 0.88, 'light', '#ffe066');
      return true;
    }
    case 'clockwork_ring': {
      const hands = 12;
      const off = ctx.S.t * 1.1;
      fx.push({ ring: [e.x, e.y - 8, 68], c: '#ffe066', t: 0.3, maxT: 0.3 });
      for (let i = 0; i < hands; i++) ctx.bolt(e, e.y - 8, off + (i * Math.PI * 2) / hands, 145, 0.86, 'light', '#ffe066');
      delayedActions.push({
        t: 0.38,
        fn: () => {
          if (e.dead) return;
          for (let i = 0; i < hands; i++) ctx.bolt(e, e.y - 8, -off + (i * Math.PI * 2) / hands + 0.14, 170, 0.86, 'light', '#ffffff');
        }
      });
      return true;
    }
    case 'time_fracture': {
      const sweepDir = Math.random() < 0.5 ? 1 : -1;
      const count = 6 + ph;
      const bandY = isoY(P.y);
      for (let i = 0; i < count; i++) {
        const px = sweepDir > 0 ? 75 + i * ((WW - 150) / (count - 1)) : WW - 75 - i * ((WW - 150) / (count - 1));
        const wt = 0.62 + i * 0.14;
        hazards.push({ x: clamp(px, 34, WW - 34), y: isoY(bandY + ((i % 2) * 2 - 1) * 26), r: 28, t: wt, maxT: wt, col: '#ffe066', dmg: e.dmg * 1.3, elem: 'light', elemRatio: 0.95, src: e });
      }
      for (let i = -2; i <= 2; i++) ctx.bolt(e, e.y - 8, toP + i * 0.18, 195, 0.85, 'light', '#ffe066');
      return true;
    }
    case 'pendulum_beam': {
      const fromRight = Math.random() < 0.5;
      arenaObjs.push({
        kind: 'beam',
        x: WW * 0.5,
        y: WH * 0.5,
        angle: fromRight ? 0.35 : Math.PI - 0.35,
        sweepSpd: fromRight ? 0.78 : -0.78,
        len: 460,
        width: 14,
        warnT: 0.78,
        maxWarnT: 0.78,
        activeT: 2.1,
        tickCd: 0,
        dmg: e.dmg * 1.22,
        elem: 'light',
        color: '#ffe066'
      });
      return true;
    }
    case 'temporal_echo': {
      const echoes: { x: number; y: number; ang: number }[] = [];
      for (let step = 0; step < 3; step++) {
        delayedActions.push({
          t: step * 0.34,
          fn: () => {
            if (e.dead) return;
            const nx = clamp(P.x + (step % 2 === 0 ? -55 : 55), 42, WW - 42);
            const ny = isoY(P.y + (step === 1 ? -28 : 24));
            const ang = Math.atan2(P.y - ny, P.x - nx);
            fx.push({ line: [e.x, e.y - 10, nx, ny - 10], c: '#ffe066', t: 0.25, maxT: 0.25 });
            e.x = nx;
            e.y = ny;
            ctx.spawnSlash(nx, ny - 10, 60, ang, '#ffe066', 7, 0.22);
            if (Math.hypot(P.x - nx, P.y - ny) < 64) {
              ctx.damagePlayer(e.dmg * 1.15, e, false, 'light', 0.9);
            }
            echoes.push({ x: nx, y: ny, ang });
          }
        });
        delayedActions.push({
          t: step * 0.34 + 0.65,
          fn: () => {
            if (e.dead) return;
            const ec = echoes[step];
            if (!ec) return;
            ctx.spawnSlash(ec.x, ec.y - 10, 68, ec.ang, '#ffffff', 8, 0.26);
            fx.push({ ring: [ec.x, ec.y, 44], c: '#ffe066', t: 0.26 });
            if (Math.hypot(P.x - ec.x, P.y - ec.y) < 62) {
              ctx.damagePlayer(e.dmg * 1.1, e, false, 'light', 0.9);
            }
            ctx.bolt(e, ec.y - 8, ec.ang, 210, 0.85, 'light', '#ffe066');
          }
        });
      }
      return true;
    }
    case 'cistern_barrage': {
      for (let i = 0; i < 6 + ph; i++) {
        const tx = i % 2 === 0 ? P.x + rnd(-35, 35) : rnd(65, WW - 65);
        const ty = i % 2 === 0 ? P.y + rnd(-28, 28) : randIsoY();
        spawnIsoMeteor(tx, ty, 22, 0.62 + i * 0.13, 510, e.dmg * 1.25, 'light', '#ffe066');
      }
      return true;
    }
    case 'clockface_overdrive': {
      const cx = WW * 0.5;
      const cy = WH * 0.5;
      arenaObjs.push(
        {
          kind: 'beam',
          x: cx,
          y: cy,
          angle: 0,
          sweepSpd: 0.62,
          len: 500,
          width: 13,
          warnT: 0.82,
          maxWarnT: 0.82,
          activeT: 2.6,
          tickCd: 0,
          dmg: e.dmg * 1.2,
          elem: 'light',
          color: '#ffe066'
        },
        {
          kind: 'beam',
          x: cx,
          y: cy,
          angle: Math.PI,
          sweepSpd: -0.42,
          len: 500,
          width: 13,
          warnT: 0.82,
          maxWarnT: 0.82,
          activeT: 2.6,
          tickCd: 0,
          dmg: e.dmg * 1.2,
          elem: 'light',
          color: '#ffffff'
        }
      );
      return true;
    }
    case 'midnight_judgment': {
      spawnSafeZone('MIDNIGHT JUDGMENT! ENTER KEEPER DIAL!', '#ffe066', 'light', 3.4);
      return true;
    }

    /* ===== VEXARION (SHEPHERD OF THE HOLLOW) ===== */
    case 'soul_urn_summon': {
      spawnConstructPair('soul_urn', ph >= 2 ? 2 : 1, 'SOUL URNS RAISED! SHATTER THEM!', '#9bf2ea');
      return true;
    }
    case 'shepherd_reap': {
      const fromBoss = e.x < P.x;
      arenaObjs.push({
        kind: 'wall',
        x: e.x,
        yTop: 32,
        yBot: WH - 32,
        vx: fromBoss ? 210 + ph * 16 : -(210 + ph * 16),
        w: 20,
        gapY: clamp(P.y + (Math.random() < 0.5 ? -75 : 75), 86, WH - 86),
        gapH: 88,
        t: 4.5,
        dmg: e.dmg * 1.32,
        elem: 'chaos',
        color: '#9bf2ea'
      });
      ctx.spawnSlash(e.x + Math.cos(toP) * 28, e.y - 10 + Math.sin(toP) * 18, 70, toP, '#c98aff', 8, 0.28);
      return true;
    }
    case 'wraith_choir': {
      const cnt = 5 + ph;
      ctx.say(e.x, e.y - e.h - 16, 'HOLLOW CHOIR!', '#c98aff');
      for (let i = 0; i < cnt; i++) {
        const angOff = (i / Math.max(1, cnt)) * Math.PI * 2;
        const sx = clamp(e.x + Math.cos(angOff) * 56, 34, WW - 34);
        const sy = isoY(e.y + Math.sin(angOff) * 38);
        fx.push({ ring: [sx, sy, 14], c: '#9bf2ea', t: 0.35 + i * 0.14 });
        delayedActions.push({
          t: 0.32 + i * 0.15,
          fn: () => {
            if (e.dead) return;
            const aim = Math.atan2(P.y - sy, P.x - sx);
            ctx.shots.push({
              x: sx,
              y: sy,
              vx: Math.cos(aim) * (205 + ph * 15),
              vy: Math.sin(aim) * (205 + ph * 15),
              dmg: e.dmg * 0.92,
              t: 3.2,
              col: i % 2 === 0 ? '#c98aff' : '#9bf2ea',
              elem: 'chaos',
              elemRatio: 0.92,
              src: e
            });
          }
        });
      }
      return true;
    }
    case 'cistern_toll': {
      for (let i = -1; i <= 1; i++) {
        const px = clamp(P.x + i * 74, 34, WW - 34);
        const py = isoY(P.y + i * 26);
        const wt = 0.72 + Math.abs(i) * 0.12;
        hazards.push({ x: px, y: py, r: 28, t: wt, maxT: wt, col: '#9bf2ea', dmg: e.dmg * 1.25, elem: 'chaos', elemRatio: 0.92, src: e });
      }
      arenaObjs.push({
        kind: 'pool',
        x: clamp(P.x - 42, 24, WW - 108),
        y: isoY(P.y),
        w: 84,
        t: 6.0,
        maxT: 6.0,
        tickCd: 0,
        dmg: e.dmg * 0.52,
        elem: 'chaos',
        color: '#9bf2ea',
        poolStyle: 'blight'
      });
      return true;
    }
    case 'soul_tether_beam': {
      arenaObjs.push(
        {
          kind: 'beam',
          x: e.x,
          y: e.y - 8,
          angle: toP - 0.45,
          sweepSpd: 0.55,
          len: 480,
          width: 12,
          warnT: 0.72,
          maxWarnT: 0.72,
          activeT: 1.4,
          tickCd: 0,
          dmg: e.dmg * 1.15,
          elem: 'chaos',
          color: '#9bf2ea',
          anchorBoss: e,
          offsetY: -8
        },
        {
          kind: 'beam',
          x: e.x,
          y: e.y - 8,
          angle: toP + 0.45,
          sweepSpd: -0.55,
          len: 480,
          width: 12,
          warnT: 0.72,
          maxWarnT: 0.72,
          activeT: 1.4,
          tickCd: 0,
          dmg: e.dmg * 1.15,
          elem: 'chaos',
          color: '#c98aff',
          anchorBoss: e,
          offsetY: -8
        }
      );
      return true;
    }
    case 'grave_surge': {
      for (let w = 0; w < (ph >= 2 ? 2 : 1); w++) {
        delayedActions.push({
          t: w * 0.42,
          fn: () => {
            if (e.dead) return;
            arenaObjs.push({
              kind: 'shockwave',
              x: e.x,
              y: e.y,
              r: 18,
              maxR: 420,
              speed: 215 + w * 24,
              thickness: 15,
              jumpable: true,
              hitPlayer: false,
              dmg: e.dmg * 1.2,
              elem: 'chaos',
              color: w === 0 ? '#c98aff' : '#9bf2ea'
            });
          }
        });
      }
      return true;
    }
    case 'choir_crescendo': {
      executeBossMove(e, 'shepherd_reap', ctx);
      delayedActions.push({
        t: 0.45,
        fn: () => {
          if (!e.dead) executeBossMove(e, 'wraith_choir', ctx);
        }
      });
      return true;
    }
    case 'soul_harvest_cataclysm': {
      spawnSafeZone('SOUL HARVEST! STAND ON HALLOWED SEAL!', '#9bf2ea', 'chaos', 3.4);
      return true;
    }

    /* ===== SECRET & CAMPAIGN BOSS UNIQUE SIGNATURES ===== */
    case 'stag_stampede': {
      const dashes = ph >= 2 ? 3 : 2;
      for (let step = 0; step < dashes; step++) {
        delayedActions.push({
          t: step * 0.52,
          fn: () => {
            if (e.dead) return;
            const sAng = Math.atan2(P.y - e.y, P.x - e.x);
            e.vx = Math.cos(sAng) * (290 + ph * 22);
            e.vy = Math.sin(sAng) * (290 + ph * 22);
            e.dash = 0.42;
            ctx.spawnSlash(e.x + Math.cos(sAng) * 20, e.y - 8 + Math.sin(sAng) * 14, 48, sAng, '#7be078', 6, 0.22);
            if (step === dashes - 1) {
              arenaObjs.push({
                kind: 'shockwave',
                x: e.x,
                y: e.y,
                r: 16,
                maxR: 260,
                speed: 195,
                thickness: 12,
                jumpable: true,
                hitPlayer: false,
                dmg: e.dmg * 1.05,
                elem: 'void',
                color: '#7be078'
              });
            }
          }
        });
      }
      return true;
    }
    case 'salt_spears': {
      const cnt = 4 + ph * 2;
      for (let i = 0; i < cnt; i++) {
        const tx = i === 0 ? P.x : rnd(55, WW - 55);
        const ty = i === 0 ? P.y : randIsoY();
        spawnIsoMeteor(tx, ty, 20, 0.62 + i * 0.12, 450, e.dmg * 1.15, el, '#e8f0f8', 'salt', 4.5);
      }
      return true;
    }
    case 'bramble_quake': {
      e.vz = 235;
      e.z = 1;
      e.vx = Math.cos(toP) * 180;
      e.vy = Math.sin(toP) * 180;
      e.slam = true;
      e.slamShockwave = { color: '#54d17a', elem: 'void', count: ph >= 2 ? 2 : 1, pool: 'bramble' };
      return true;
    }
    case 'bramble_creep': {
      for (let i = 0; i < 2 + ph; i++) {
        const px = i === 0 ? clamp(P.x - 38, 24, WW - 100) : clamp(rnd(44, WW - 110), 24, WW - 100);
        const py = i === 0 ? isoY(P.y) : randIsoY();
        arenaObjs.push({
          kind: 'pool',
          x: px,
          y: py,
          w: 76,
          t: 6.5,
          maxT: 6.5,
          tickCd: 0,
          dmg: e.dmg * 0.46,
          elem: 'void',
          color: '#54d17a',
          poolStyle: 'bramble',
          slows: true
        });
      }
      for (let i = -2; i <= 2; i++) ctx.bolt(e, e.y - 8, toP + i * 0.24, 155, 0.78, 'void', '#8ee05a');
      return true;
    }
    case 'bramble_curtain': {
      const fromLeft = Math.random() < 0.5;
      arenaObjs.push({
        kind: 'wall',
        x: fromLeft ? 20 : WW - 36,
        yTop: 32,
        yBot: WH - 32,
        vx: fromLeft ? 185 : -185,
        w: 22,
        gapY: clamp(P.y + (Math.random() < 0.5 ? -70 : 70), 86, WH - 86),
        gapH: 86,
        t: 5.2,
        dmg: e.dmg * 1.2,
        elem: 'void',
        color: '#54d17a'
      });
      return true;
    }
    case 'thorn_pod_summon': {
      spawnConstructPair('thorn_pod', ph >= 2 ? 2 : 1, 'THORN PODS SPROUTED!', '#8ee05a');
      return true;
    }
    case 'ossuary_quake': {
      e.vz = 245;
      e.z = 1;
      e.vx = Math.cos(toP) * 195;
      e.vy = Math.sin(toP) * 195;
      e.slam = true;
      e.slamShockwave = { color: '#cfd6eb', elem: 'phys', count: ph >= 2 ? 2 : 1 };
      return true;
    }
    case 'marrow_wall': {
      const fromLeft = e.x < WW / 2;
      arenaObjs.push({
        kind: 'wall',
        x: fromLeft ? 20 : WW - 36,
        yTop: 32,
        yBot: WH - 32,
        vx: fromLeft ? 175 : -175,
        w: 20,
        gapY: clamp(P.y + rnd(-55, 55), 88, WH - 88),
        gapH: 88,
        t: 5.8,
        dmg: e.dmg * 1.25,
        elem: 'phys',
        color: '#cfd6eb'
      });
      return true;
    }
    case 'bell_summon': {
      spawnConstructPair('bell_chime', ph >= 2 ? 2 : 1, 'RESONANT BELLS SUMMONED!', '#ffe066');
      return true;
    }
    case 'bell_toll_beam': {
      const cnt = ph >= 2 ? 3 : 2;
      for (let i = 0; i < cnt; i++) {
        const tx = i === 0 ? P.x : rnd(75, WW - 75);
        const ty = i === 0 ? P.y : randIsoY();
        const wt = 0.78 + i * 0.14;
        hazards.push({ x: clamp(tx, 38, WW - 38), y: isoY(ty), r: 30, t: wt, maxT: wt, col: '#ffe066', dmg: e.dmg * 1.25, elem: 'light', elemRatio: 0.92, src: e, label: 'TOLL' });
      }
      return true;
    }
    case 'tidal_wall': {
      const fromLeft = Math.random() < 0.5;
      arenaObjs.push({
        kind: 'wall',
        x: fromLeft ? 20 : WW - 36,
        yTop: 32,
        yBot: WH - 32,
        vx: fromLeft ? 178 + ph * 14 : -(178 + ph * 14),
        w: 22,
        gapY: clamp(P.y + rnd(-60, 60), 88, WH - 88),
        gapH: 88,
        t: 6.0,
        dmg: e.dmg * 1.22,
        elem: 'cold',
        color: '#7fe0ff'
      });
      return true;
    }
    case 'siren_spiral': {
      const waves = ph >= 2 ? 2 : 1;
      for (let w = 0; w < waves; w++) {
        delayedActions.push({
          t: w * 0.35,
          fn: () => {
            if (e.dead) return;
            const n = 10;
            for (let i = 0; i < n; i++) {
              ctx.bolt(e, e.y - 8, (i * Math.PI * 2) / n + w * 0.32, 138 + w * 24, 0.8, el, col);
            }
          }
        });
      }
      return true;
    }
    case 'hydro_beam': {
      arenaObjs.push({
        kind: 'beam',
        x: e.x,
        y: e.y - 8,
        angle: toP - 0.45,
        sweepSpd: 0.52,
        len: 480,
        width: 15,
        warnT: 0.72,
        maxWarnT: 0.72,
        activeT: 1.25,
        tickCd: 0,
        dmg: e.dmg * 1.15,
        elem: 'cold',
        color: '#63e2c6',
        anchorBoss: e,
        offsetY: -8
      });
      return true;
    }
    case 'leviathan_slam': {
      e.vz = 240;
      e.z = 1;
      e.vx = Math.cos(toP) * 185;
      e.vy = Math.sin(toP) * 185;
      e.slam = true;
      e.slamShockwave = { color: '#63e2c6', elem: 'cold', count: ph >= 2 ? 2 : 1, pool: 'frost' };
      return true;
    }
    case 'venom_dive': {
      e.dash = 0.62;
      e.vx = Math.cos(toP) * 265;
      e.vy = Math.sin(toP) * 265;
      delayedActions.push({
        t: 0.38,
        fn: () => {
          if (e.dead) return;
          arenaObjs.push({
            kind: 'pool',
            x: clamp(e.x - 36, 24, WW - 96),
            y: isoY(e.y),
            w: 72,
            t: 5.8,
            maxT: 5.8,
            tickCd: 0,
            dmg: e.dmg * 0.48,
            elem: 'void',
            color: '#a8f288',
            poolStyle: 'bramble',
            slows: true
          });
        }
      });
      return true;
    }
    case 'apex_hunt': {
      const dashes = ph >= 2 ? 3 : 2;
      for (let step = 0; step < dashes; step++) {
        delayedActions.push({
          t: step * 0.36,
          fn: () => {
            if (e.dead) return;
            const ox = e.x;
            const oy = e.y - 8;
            const nx = clamp(P.x + (step % 2 === 0 ? 75 : -75), 42, WW - 42);
            const ny = isoY(P.y + (step === 1 ? -34 : 30));
            const ang = Math.atan2(ny - oy, nx - ox);
            arenaObjs.push({
              kind: 'beam',
              x: ox,
              y: oy,
              angle: ang,
              sweepSpd: 0,
              len: Math.max(130, Math.hypot(nx - ox, ny - oy) + 40),
              width: 11,
              warnT: 0.42,
              maxWarnT: 0.42,
              activeT: 0.42,
              tickCd: 0,
              dmg: e.dmg * 1.05,
              elem: 'fire',
              color: '#ffb84d'
            });
            e.x = nx;
            e.y = ny;
            ctx.spawnSlash(nx, ny - 10, 54, Math.atan2(P.y - ny, P.x - nx), '#ffb84d', 6, 0.2);
          }
        });
      }
      return true;
    }
    case 'ash_decree': {
      const cx = clamp(P.x, 80, WW - 80);
      const cy = isoY(P.y);
      for (let i = 0; i < 2; i++) {
        arenaObjs.push({
          kind: 'beam',
          x: cx,
          y: cy,
          angle: i === 0 ? Math.PI / 4 : (3 * Math.PI) / 4,
          sweepSpd: ph >= 2 ? (i === 0 ? 0.35 : -0.35) : 0,
          len: 360,
          width: 12,
          warnT: 0.72,
          maxWarnT: 0.72,
          activeT: 1.1,
          tickCd: 0,
          dmg: e.dmg * 1.18,
          elem: 'fire',
          color: '#ff5d6c'
        });
      }
      e.x = clamp(P.x + (dx > 0 ? -70 : 70), 38, WW - 38);
      e.y = isoY(P.y);
      for (let i = -2; i <= 2; i++) ctx.bolt(e, e.y - 8, toP + i * 0.22, 185, 0.85, 'fire', '#ff5d6c');
      return true;
    }
    case 'starfall': {
      const cnt = 5 + ph * 2;
      for (let i = 0; i < cnt; i++) {
        const tx = i === 0 ? P.x : rnd(55, WW - 55);
        const ty = i === 0 ? P.y : randIsoY();
        spawnIsoMeteor(tx, ty, 22, 0.60 + i * 0.12, 490, e.dmg * 1.2, 'light', '#ffe066');
      }
      return true;
    }
    case 'frost_spire_summon': {
      spawnConstructPair('frost_spire', ph >= 2 ? 2 : 1, 'FROST SPIRES RAISED!', '#bdefff');
      return true;
    }

    case 'warden_slam': {
      const slamX = e.x;
      const slamY = clamp(e.y, 60, WH - 50);
      ctx.addShake(9.5, 0.4);
      ctx.sfx('phase_drop');
      ctx.burstParticles(slamX, slamY - 8, 28, '#38bdf8', 70, 220, { grav: 150, altCol: '#fde047', size: 3.2 });
      arenaObjs.push({
        kind: 'shockwave',
        x: slamX,
        y: slamY,
        r: 26,
        maxR: 520,
        speed: 255,
        thickness: 15,
        jumpable: true,
        hitPlayer: false,
        dmg: e.dmg * 1.18,
        elem: 'cold',
        color: '#38bdf8'
      });
      delayedActions.push({
        t: 0.42,
        fn: () => {
          if (e.dead) return;
          ctx.sfx('stone_iris');
          arenaObjs.push({
            kind: 'shockwave',
            x: e.x,
            y: clamp(e.y, 60, WH - 50),
            r: 26,
            maxR: 520,
            speed: 290,
            thickness: 14,
            jumpable: true,
            hitPlayer: false,
            dmg: e.dmg * 1.1,
            elem: 'cold',
            color: '#fbbf24'
          });
        }
      });
      return true;
    }
    case 'warden_cleave': {
      ctx.sfx('warning');
      arenaObjs.push({
        kind: 'cleave_wedge',
        x: e.x,
        y: e.y,
        angle: toP,
        halfAngle: 0.98,
        r: 215,
        warnT: 0.62,
        maxWarnT: 0.62,
        detonated: false,
        flashT: 0,
        dmg: e.dmg * 1.42,
        elem: ph >= 2 ? 'fire' : 'cold',
        color: ph >= 2 ? '#fb923c' : '#fbbf24',
        bossRef: e
      });
      return true;
    }
    case 'warden_flood_ring': {
      const nBolts = ph >= 2 ? 14 : 10;
      const offset = (ctx.S?.t || 0) * 0.7;
      for (let i = 0; i < nBolts; i++) {
        ctx.bolt(e, e.y - 12, offset + (i * Math.PI * 2) / nBolts, ph >= 2 ? 172 : 145, 0.85, 'cold', '#67e8f9');
      }
      for (let hi = 0; hi < 3; hi++) {
        const ha = toP + (hi - 1) * 0.65;
        const hd = 92 + hi * 38;
        hazards.push({
          x: clamp(P.x + Math.cos(ha) * hd * 0.45, 70, WW - 70),
          y: isoY(P.y + Math.sin(ha) * hd * 0.35),
          r: 34,
          t: 0.95,
          maxT: 0.95,
          col: '#38bdf8',
          dmg: e.dmg * 0.96,
          elem: 'cold',
          elemRatio: 0.88,
          label: 'SURGE'
        });
      }
      return true;
    }
    case 'warden_chain_quake': {
      ctx.sfx('boss_roar');
      arenaObjs.push({
        kind: 'cleave_wedge',
        x: e.x,
        y: e.y,
        angle: toP,
        halfAngle: 1.22,
        r: 255,
        warnT: 0.68,
        maxWarnT: 0.68,
        detonated: false,
        flashT: 0,
        dmg: e.dmg * 1.55,
        elem: 'fire',
        color: '#fb923c',
        bossRef: e
      });
      arenaObjs.push({
        kind: 'shockwave',
        x: e.x,
        y: clamp(e.y, 60, WH - 50),
        r: 30,
        maxR: 560,
        speed: 310,
        thickness: 15,
        jumpable: true,
        hitPlayer: false,
        dmg: e.dmg * 1.22,
        elem: 'fire',
        color: '#fb923c'
      });
      return true;
    }

    case 'warden_slam': {
      const slamX = e.x;
      const slamY = clamp(e.y, 60, WH - 50);
      ctx.addShake(9.5, 0.4);
      ctx.sfx('phase_drop');
      ctx.burstParticles(slamX, slamY - 8, 28, '#38bdf8', 70, 220, { grav: 150, altCol: '#fde047', size: 3.2 });
      arenaObjs.push({
        kind: 'shockwave',
        x: slamX,
        y: slamY,
        r: 26,
        maxR: 520,
        speed: 255,
        thickness: 15,
        jumpable: true,
        hitPlayer: false,
        dmg: e.dmg * 1.18,
        elem: 'cold',
        color: '#38bdf8'
      });
      delayedActions.push({
        t: 0.42,
        fn: () => {
          if (e.dead) return;
          ctx.sfx('stone_iris');
          arenaObjs.push({
            kind: 'shockwave',
            x: e.x,
            y: clamp(e.y, 60, WH - 50),
            r: 26,
            maxR: 520,
            speed: 290,
            thickness: 14,
            jumpable: true,
            hitPlayer: false,
            dmg: e.dmg * 1.1,
            elem: 'cold',
            color: '#fbbf24'
          });
        }
      });
      return true;
    }
    case 'warden_cleave': {
      ctx.sfx('warning');
      arenaObjs.push({
        kind: 'cleave_wedge',
        x: e.x,
        y: e.y,
        angle: toP,
        halfAngle: 0.98,
        r: 215,
        warnT: 0.62,
        maxWarnT: 0.62,
        detonated: false,
        flashT: 0,
        dmg: e.dmg * 1.42,
        elem: ph >= 2 ? 'fire' : 'cold',
        color: ph >= 2 ? '#fb923c' : '#fbbf24',
        bossRef: e
      });
      return true;
    }
    case 'warden_flood_ring': {
      const nBolts = ph >= 2 ? 14 : 10;
      const offset = (ctx.S?.t || 0) * 0.7;
      for (let i = 0; i < nBolts; i++) {
        ctx.bolt(e, e.y - 12, offset + (i * Math.PI * 2) / nBolts, ph >= 2 ? 172 : 145, 0.85, 'cold', '#67e8f9');
      }
      for (let hi = 0; hi < 3; hi++) {
        const ha = toP + (hi - 1) * 0.65;
        const hd = 92 + hi * 38;
        hazards.push({
          x: clamp(P.x + Math.cos(ha) * hd * 0.45, 70, WW - 70),
          y: isoY(P.y + Math.sin(ha) * hd * 0.35),
          r: 34,
          t: 0.95,
          maxT: 0.95,
          col: '#38bdf8',
          dmg: e.dmg * 0.96,
          elem: 'cold',
          elemRatio: 0.88,
          label: 'SURGE'
        });
      }
      return true;
    }
    case 'warden_chain_quake': {
      ctx.sfx('boss_roar');
      arenaObjs.push({
        kind: 'cleave_wedge',
        x: e.x,
        y: e.y,
        angle: toP,
        halfAngle: 1.22,
        r: 255,
        warnT: 0.68,
        maxWarnT: 0.68,
        detonated: false,
        flashT: 0,
        dmg: e.dmg * 1.55,
        elem: 'fire',
        color: '#fb923c',
        bossRef: e
      });
      arenaObjs.push({
        kind: 'shockwave',
        x: e.x,
        y: clamp(e.y, 60, WH - 50),
        r: 30,
        maxR: 560,
        speed: 310,
        thickness: 15,
        jumpable: true,
        hitPlayer: false,
        dmg: e.dmg * 1.22,
        elem: 'fire',
        color: '#fb923c'
      });
      return true;
    }

    default:
      return false;
  }
}

/**
 * Biome-Specific Boss Arena Environmental Mechanics — keeps every region's boss room distinct!
 */
export function tickBiomeBossArena(dt: number, boss: any, regionId: RegionId, ctx: BossHostContext): void {
  if (!boss || boss.dead) return;
  if (ctx.S.cinematic && ctx.S.cinematic.t > 0) return;
  ctx.S.bossEnvCd = (ctx.S.bossEnvCd ?? 5.5) - dt;
  if (ctx.S.bossEnvCd > 0) return;

  const ph = boss.phase || 1;
  ctx.S.bossEnvCd = Math.max(6.2, 9.8 - ph * 0.9);
  const { WW, curFloor, P, arenaObjs, hazards, clamp, rnd } = ctx;
  const WH = ctx.WH || Math.max(420, Math.round(curFloor * 1.85));
  const isoY = (yVal?: number) => clamp(yVal !== undefined ? yVal : P.y, 48, WH - 42);
  const dmg = boss.dmg * 0.9;

  switch (regionId) {
    case 'whisperwood': {
      // Cured Orchard (Salt Rain): Falling petrified canopy salt-shards landing on isometric floor
      for (let i = 0; i < 2; i++) {
        const tx = i === 0 ? clamp(P.x + rnd(-28, 28), 42, WW - 42) : clamp(rnd(70, WW - 70), 42, WW - 42);
        const ty = i === 0 ? isoY(P.y + rnd(-22, 22)) : clamp(rnd(70, WH - 60), 50, WH - 50);
        arenaObjs.push({
          kind: 'meteor',
          x: tx - 18,
          y: ty - 120,
          targetX: tx,
          targetY: ty,
          r: 20,
          warnT: 0.85 + i * 0.18,
          maxWarnT: 0.85 + i * 0.18,
          falling: false,
          speed: 420,
          dmg,
          elem: 'void',
          color: '#e8f0f8',
          leavesPool: 'salt',
          poolDur: 4.0
        });
      }
      break;
    }
    case 'moss_crypt': {
      // Shatterfields (Glass Rain): Refractive glass glint beam across the isometric floor
      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft ? 34 : WW - 34;
      const startY = clamp(P.y + rnd(-45, 45), 60, WH - 60);
      const aim = Math.atan2(P.y - startY, P.x - startX);
      arenaObjs.push({
        kind: 'beam',
        x: startX,
        y: startY,
        angle: aim,
        sweepSpd: 0,
        len: 700,
        width: 11,
        warnT: 0.95,
        maxWarnT: 0.95,
        activeT: 0.45,
        tickCd: 0,
        dmg,
        elem: 'cold',
        color: '#7fe0ff'
      });
      break;
    }
    case 'sunken_aqueduct': {
      // Black Archive (Ink Rain): Creeping cold ink sluice pool on isometric floor
      const px = clamp(P.x - 45, 28, WW - 118);
      arenaObjs.push({
        kind: 'pool',
        x: px,
        y: isoY(P.y),
        w: 90,
        t: 5.8,
        maxT: 5.8,
        tickCd: 0,
        dmg: dmg * 0.52,
        elem: 'cold',
        color: '#6384d6',
        poolStyle: 'ink',
        slows: true
      });
      break;
    }
    case 'thornmire': {
      // Tallow Deep (Wax Rain): Dripping molten wax globules onto isometric floor
      const tx = clamp(P.x + rnd(-36, 36), 44, WW - 44);
      const ty = isoY(P.y + rnd(-28, 28));
      arenaObjs.push({
        kind: 'meteor',
        x: tx - 14,
        y: ty - 115,
        targetX: tx,
        targetY: ty,
        r: 20,
        warnT: 0.88,
        maxWarnT: 0.88,
        falling: false,
        speed: 380,
        dmg,
        elem: 'fire',
        color: '#ffb84d',
        leavesPool: 'wax',
        poolDur: 5.2
      });
      break;
    }
    case 'obsidian_vault': {
      // Iron Orchard (Rust Rain): Pressurized isometric floor steam-vent eruption
      const vx = clamp(P.x + rnd(-42, 42), 54, WW - 54);
      const vy = isoY(P.y + rnd(-34, 34));
      hazards.push({
        x: vx,
        y: vy,
        r: 32,
        t: 0.95,
        maxT: 0.95,
        col: '#ff7a3d',
        dmg: dmg * 1.05,
        elem: 'fire',
        elemRatio: 0.92,
        label: 'STEAM VENT'
      });
      break;
    }
    case 'elder_sanctum': {
      // The Quiet (Hush Rain): Hoppable silent resonance ring across the isometric floor
      arenaObjs.push({
        kind: 'shockwave',
        x: WW * 0.5,
        y: WH * 0.5,
        r: 20,
        maxR: 460,
        speed: 185,
        thickness: 14,
        jumpable: true,
        hitPlayer: false,
        dmg,
        elem: 'chaos',
        color: '#c084fc'
      });
      break;
    }
    case 'ashen_citadel': {
      // The Floor (Clear Rain): Isometric lightning lance striking near player
      const lx = clamp(P.x + rnd(-24, 24), 40, WW - 40);
      const ly = isoY(P.y + rnd(-20, 20));
      hazards.push({
        x: lx,
        y: ly,
        r: 28,
        t: 0.85,
        maxT: 0.85,
        col: '#ffe066',
        dmg: dmg * 1.05,
        elem: 'light',
        elemRatio: 0.92,
        label: 'LANCE'
      });
      break;
    }
  }
}

/**
 * Update behavior for destructible Boss Constructs (Soul Urns, Prism Mirrors, Steam Valves, Chrono Gears, etc.)
 */
export function tickBossConstruct(e: any, dt: number, ctx: BossHostContext): void {
  e.constructCd = (e.constructCd ?? 2.2) - dt;
  e.pulseT = (e.pulseT || 0) + dt;
  if (e.constructCd > 0) return;

  const { P, arenaObjs } = ctx;
  const kind: BossConstructKind = e.constructKind;
  const toP = Math.atan2(P.y - e.y, P.x - e.x);

  if (kind === 'steam_valve') {
    e.constructCd = 3.2;
    for (let i = -1; i <= 1; i++) ctx.bolt(e, e.y - 8, toP + i * 0.24, 155, 0.72, 'fire', '#ff7a3d');
  } else if (kind === 'prism_mirror') {
    e.constructCd = 3.6;
    arenaObjs.push({
      kind: 'beam',
      x: e.x,
      y: e.y - 8,
      angle: toP,
      sweepSpd: 0,
      len: 460,
      width: 9,
      warnT: 0.72,
      maxWarnT: 0.72,
      activeT: 0.42,
      tickCd: 0,
      dmg: e.dmg * 0.9,
      elem: 'cold',
      color: '#7fe0ff'
    });
  } else if (kind === 'void_eye') {
    e.constructCd = 3.5;
    arenaObjs.push({
      kind: 'beam',
      x: e.x,
      y: e.y - 8,
      angle: toP,
      sweepSpd: 0,
      len: 480,
      width: 10,
      warnT: 0.78,
      maxWarnT: 0.78,
      activeT: 0.44,
      tickCd: 0,
      dmg: e.dmg * 0.95,
      elem: 'chaos',
      color: '#e056fd'
    });
  } else if (kind === 'clock_gear') {
    e.constructCd = 3.4;
    for (let i = 0; i < 6; i++) {
      ctx.bolt(e, e.y - 8, e.pulseT + (i * Math.PI * 2) / 6, 130, 0.72, 'light', '#ffe066');
    }
  } else if (kind === 'soul_urn') {
    e.constructCd = 3.8;
    ctx.bolt(e, e.y - 8, toP - 0.14, 155, 0.76, 'chaos', '#9bf2ea');
    ctx.bolt(e, e.y - 8, toP + 0.14, 155, 0.76, 'chaos', '#c98aff');
  } else if (kind === 'bell_chime') {
    e.constructCd = 3.4;
    arenaObjs.push({
      kind: 'shockwave',
      x: e.x,
      y: e.y,
      r: 16,
      maxR: 320,
      speed: 195,
      thickness: 13,
      jumpable: true,
      hitPlayer: false,
      dmg: e.dmg * 0.85,
      elem: 'light',
      color: '#ffe066'
    });
  } else if (kind === 'thorn_pod') {
    e.constructCd = 3.1;
    for (let i = -1; i <= 1; i++) ctx.bolt(e, e.y - 8, toP + i * 0.28, 140, 0.7, 'void', '#8ee05a');
  } else if (kind === 'frost_spire') {
    e.constructCd = 3.2;
    for (let i = 0; i < 4; i++) ctx.bolt(e, e.y - 8, toP + (i * Math.PI) / 2, 148, 0.74, 'cold', '#bdefff');
  }
}

/**
 * Point-to-segment distance helper for crisp laser beam collision.
 */
function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const lenSq = vx * vx + vy * vy;
  if (lenSq <= 0.001) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / lenSq));
  return Math.hypot(px - (x1 + t * vx), py - (y1 + t * vy));
}

/**
 * Update all active BossArenaObj instances on the 3/4 isometric floor plane.
 */
export function updateBossArenaObjects(dt: number, ctx: BossHostContext): void {
  const { arenaObjs, P, WW, fx } = ctx;
  const px = P.x;
  const py = P.y;
  const pz = Number(P.z || 0);

  for (let i = arenaObjs.length - 1; i >= 0; i--) {
    const obj = arenaObjs[i];

    if (obj.kind === 'beam') {
      if (obj.anchorBoss) {
        if (obj.anchorBoss.dead) {
          arenaObjs.splice(i, 1);
          continue;
        }
        obj.x = obj.anchorBoss.x;
        obj.y = obj.anchorBoss.y + (obj.offsetY || -8);
      }
      if (obj.warnT > 0) {
        obj.warnT -= dt;
      } else {
        obj.activeT -= dt;
        obj.angle += obj.sweepSpd * dt;
        obj.tickCd -= dt;
        if (obj.tickCd <= 0 && !P.spectral) {
          const x2 = obj.x + Math.cos(obj.angle) * obj.len;
          const y2 = obj.y + Math.sin(obj.angle) * obj.len;
          const d = distToSegment(px, py - 6, obj.x, obj.y, x2, y2);
          if (d < obj.width * 0.55 + 7) {
            obj.tickCd = 0.28;
            ctx.damagePlayer(obj.dmg, obj.anchorBoss, obj.elem === 'cold', obj.elem, 0.92);
          }
        }
        if (obj.activeT <= 0) {
          arenaObjs.splice(i, 1);
        }
      }
    } else if (obj.kind === 'pool') {
      obj.t -= dt;
      obj.tickCd -= dt;
      const rx = Math.max(18, obj.w * 0.5);
      const ry = rx * 0.62;
      const cx = obj.x + rx;
      const cy = obj.y;
      const normDist = Math.hypot((px - cx) / rx, (py - cy) / ry);
      if (!P.spectral && pz <= 6 && normDist <= 1.05) {
        if (obj.slows) P.chillT = Math.max(P.chillT || 0, 0.35);
        if (obj.tickCd <= 0) {
          obj.tickCd = 0.48;
          ctx.damagePlayer(obj.dmg, undefined, obj.elem === 'cold', obj.elem, 0.9);
        }
      }
      if (obj.t <= 0) arenaObjs.splice(i, 1);
    } else if (obj.kind === 'wall') {
      obj.t -= dt;
      obj.x += obj.vx * dt;
      if (!P.spectral && pz <= 10 && px + 6 > obj.x && px - 6 < obj.x + obj.w) {
        const inGap = py > obj.gapY - obj.gapH * 0.5 && py < obj.gapY + obj.gapH * 0.5;
        const inSpan = py >= obj.yTop && py <= obj.yBot;
        if (inSpan && !inGap) {
          ctx.damagePlayer(obj.dmg, undefined, obj.elem === 'cold', obj.elem, 0.92);
        }
      }
      if (obj.t <= 0 || obj.x < -60 || obj.x > WW + 60) {
        arenaObjs.splice(i, 1);
      }
    } else if (obj.kind === 'safe_zone') {
      if (obj.bossRef && obj.bossRef.dead) {
        arenaObjs.splice(i, 1);
        continue;
      }
      if (!obj.detonated) {
        obj.warnT -= dt;
        if (obj.warnT <= 0) {
          obj.detonated = true;
          obj.flashT = 0.55;
          ctx.sfx('boss_roar');
          ctx.addShake(11, 0.45);
          fx.push({ ring: [obj.x, obj.y, 460], c: obj.color, t: 0.45, maxT: 0.45 });
          const dist = Math.hypot(px - obj.x, py - obj.y);
          if (dist > obj.r + 8) {
            ctx.damagePlayer(obj.dmg, obj.bossRef, obj.elem === 'cold', obj.elem, 0.95);
            ctx.say(P.x, P.y - 34, 'CAUGHT IN CATACLYSM!', '#ff5d6c');
          } else {
            ctx.say(P.x, P.y - 34, 'SHELTERED!', '#54d17a');
          }
        }
      } else {
        obj.flashT -= dt;
        if (obj.flashT <= 0) arenaObjs.splice(i, 1);
      }
    } else if (obj.kind === 'meteor') {
      if (!obj.falling) {
        obj.warnT -= dt;
        if (obj.warnT <= 0) obj.falling = true;
      } else {
        const dx = obj.targetX - obj.x;
        const dy = obj.targetY - obj.y;
        const d = Math.hypot(dx, dy);
        const step = obj.speed * dt;
        if (d <= step + 4) {
          ctx.addShake(3.2, 0.13);
          fx.push({ ring: [obj.targetX, obj.targetY, obj.r + 10], c: obj.color, t: 0.26, maxT: 0.26 });
          ctx.burstParticles(obj.targetX, obj.targetY, 10, obj.color, 40, 125, { grav: 140, size: 2.3 });
          if (!P.spectral && Math.hypot(px - obj.targetX, py - obj.targetY) < obj.r + 8) {
            ctx.damagePlayer(obj.dmg, undefined, obj.elem === 'cold', obj.elem, 0.92);
          }
          if (obj.leavesPool) {
            arenaObjs.push({
              kind: 'pool',
              x: ctx.clamp(obj.targetX - 30, 22, WW - 82),
              y: obj.targetY,
              w: 60,
              t: obj.poolDur || 4.8,
              maxT: obj.poolDur || 4.8,
              tickCd: 0.2,
              dmg: obj.dmg * 0.42,
              elem: obj.elem,
              color: obj.color,
              poolStyle: obj.leavesPool,
              slows: obj.leavesPool === 'frost' || obj.leavesPool === 'ink' || obj.leavesPool === 'bramble'
            });
          }
          arenaObjs.splice(i, 1);
        } else {
          obj.x += (dx / d) * step;
          obj.y += (dy / d) * step;
        }
      }
    } else if (obj.kind === 'shockwave') {
      obj.r += obj.speed * dt;
      if (!obj.hitPlayer && !P.spectral) {
        const dRing = Math.hypot(px - obj.x, (py - obj.y) / 0.62);
        const onRing = Math.abs(dRing - obj.r) < obj.thickness;
        if (onRing) {
          if (obj.jumpable && pz > 9) {
            if (!obj.vaulted) {
              obj.vaulted = true;
              ctx.say(px, py - 24, 'VAULTED!', '#7fe0ff');
              ctx.sfx('dodge');
            }
          } else {
            obj.hitPlayer = true;
            ctx.damagePlayer(obj.dmg, undefined, obj.elem === 'cold', obj.elem, 0.9);
          }
        }
      }
      if (obj.r >= obj.maxR) arenaObjs.splice(i, 1);
    } else if (obj.kind === 'cleave_wedge') {
      if (obj.bossRef && obj.bossRef.dead) {
        arenaObjs.splice(i, 1);
        continue;
      }
      if (obj.bossRef) {
        obj.x = obj.bossRef.x;
        obj.y = obj.bossRef.y;
      }
      if (!obj.detonated) {
        obj.warnT -= dt;
        if (obj.warnT <= 0) {
          obj.detonated = true;
          obj.flashT = 0.28;
          ctx.addShake(8.5, 0.26);
          ctx.sfx('hit');
          ctx.spawnSlash(
            obj.x + Math.cos(obj.angle) * (obj.r * 0.45),
            obj.y - 16 + Math.sin(obj.angle) * (obj.r * 0.35),
            obj.r * 0.85,
            obj.angle,
            obj.color,
            12,
            0.26
          );
          if (!P.spectral) {
            const dx = px - obj.x;
            const dy = (py - obj.y) / 0.62;
            const dist = Math.hypot(dx, dy);
            if (dist <= obj.r + 12) {
              let diff = Math.atan2(py - obj.y, px - obj.x) - obj.angle;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              if (Math.abs(diff) <= obj.halfAngle + 0.08) {
                ctx.damagePlayer(obj.dmg, obj.bossRef, obj.elem === 'cold', obj.elem, 0.9);
              }
            }
          }
        }
      } else {
        obj.flashT -= dt;
        if (obj.flashT <= 0) arenaObjs.splice(i, 1);
      }
    }
  }
}

/**
 * Render all BossArenaObj hazards, telegraphs, 3/4 floor pools, walls, colorblind-safe domes, meteors & shockwaves.
 */
export function drawBossArenaObjects(g: CanvasRenderingContext2D, arenaObjs: BossArenaObj[], t: number, WW: number, WH: number): void {
  if (!arenaObjs.length) return;
  const ISO_Y = 0.62;
  g.save();
  for (let i = 0; i < arenaObjs.length; i++) {
    const obj = arenaObjs[i];

    if (obj.kind === 'pool') {
      const alpha = Math.min(1, obj.t / 0.8) * 0.52;
      const rx = Math.max(18, obj.w * 0.5);
      const ry = rx * ISO_Y;
      const cx = obj.x + rx;
      const cy = obj.y;
      g.fillStyle = obj.color;
      g.globalAlpha = alpha;
      g.beginPath();
      g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = Math.min(0.85, alpha + 0.25);
      g.strokeStyle = obj.color;
      g.lineWidth = 1.6;
      g.stroke();
      g.globalAlpha = alpha * 0.7;
      g.fillStyle = '#ffffff';
      for (let bi = 0; bi < 3; bi++) {
        const ang = t * 1.4 + bi * 2.1;
        const bx = cx + Math.cos(ang) * rx * 0.48;
        const by = cy + Math.sin(ang) * ry * 0.48;
        g.fillRect(Math.round(bx), Math.round(by), 2.5, 2);
      }
      g.globalAlpha = 1;
    } else if (obj.kind === 'beam') {
      const x2 = obj.x + Math.cos(obj.angle) * obj.len;
      const y2 = obj.y + Math.sin(obj.angle) * obj.len;
      if (obj.warnT > 0) {
        const pulse = 0.45 + 0.45 * Math.sin(t * 28);
        g.strokeStyle = obj.color;
        g.globalAlpha = pulse * 0.35;
        g.lineWidth = obj.width;
        g.beginPath();
        g.moveTo(obj.x, obj.y);
        g.lineTo(x2, y2);
        g.stroke();
        g.globalAlpha = pulse;
        g.lineWidth = 2;
        g.setLineDash([6, 5]);
        g.beginPath();
        g.moveTo(obj.x, obj.y);
        g.lineTo(x2, y2);
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
      } else {
        g.strokeStyle = obj.color;
        g.globalAlpha = 0.42;
        g.lineWidth = obj.width + 6;
        g.beginPath();
        g.moveTo(obj.x, obj.y);
        g.lineTo(x2, y2);
        g.stroke();
        g.globalAlpha = 0.92;
        g.lineWidth = obj.width;
        g.beginPath();
        g.moveTo(obj.x, obj.y);
        g.lineTo(x2, y2);
        g.stroke();
        g.strokeStyle = '#ffffff';
        g.lineWidth = Math.max(3, obj.width * 0.36);
        g.beginPath();
        g.moveTo(obj.x, obj.y);
        g.lineTo(x2, y2);
        g.stroke();
        g.globalAlpha = 1;
      }
    } else if (obj.kind === 'wall') {
      const gapTop = obj.gapY - obj.gapH * 0.5;
      const gapBot = obj.gapY + obj.gapH * 0.5;
      g.fillStyle = obj.color;
      g.globalAlpha = 0.78;
      if (gapTop > obj.yTop) {
        g.fillRect(Math.round(obj.x), Math.round(obj.yTop), obj.w, Math.round(gapTop - obj.yTop));
      }
      if (obj.yBot > gapBot) {
        g.fillRect(Math.round(obj.x), Math.round(gapBot), obj.w, Math.round(obj.yBot - gapBot));
      }
      g.fillStyle = '#ffffff';
      g.globalAlpha = 0.55;
      if (gapTop > obj.yTop) {
        g.fillRect(Math.round(obj.x + obj.w * 0.35), Math.round(obj.yTop), Math.max(3, obj.w * 0.3), Math.round(gapTop - obj.yTop));
      }
      if (obj.yBot > gapBot) {
        g.fillRect(Math.round(obj.x + obj.w * 0.35), Math.round(gapBot), Math.max(3, obj.w * 0.3), Math.round(obj.yBot - gapBot));
      }
      // Colorblind-safe dashed chevron safe-gap frame
      g.strokeStyle = '#38bdf8';
      g.globalAlpha = 0.92;
      g.lineWidth = 2;
      g.setLineDash([4, 3]);
      g.strokeRect(Math.round(obj.x - 1), Math.round(gapTop), obj.w + 2, Math.round(obj.gapH));
      g.setLineDash([]);
      g.globalAlpha = 1;
    } else if (obj.kind === 'safe_zone') {
      if (!obj.detonated) {
        const ratio = Math.max(0, obj.warnT / Math.max(0.1, obj.maxWarnT));
        const rx = obj.r;
        const ry = rx * ISO_Y;
        g.fillStyle = obj.color;
        g.globalAlpha = 0.08 + (1 - ratio) * 0.12;
        g.fillRect(0, 0, WW, WH);
        // Colorblind-safe Sanctuary Floor Ellipse (double-ring + 4 cardinal diamond chevrons + interior crosshatch)
        g.globalAlpha = 0.24;
        g.fillStyle = '#38bdf8';
        g.beginPath();
        g.ellipse(obj.x, obj.y, rx, ry, 0, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 0.95;
        g.strokeStyle = '#e0f2fe';
        g.lineWidth = 2.6;
        g.beginPath();
        g.ellipse(obj.x, obj.y, rx, ry, 0, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = '#34d399';
        g.lineWidth = 1.6;
        g.setLineDash([6, 4]);
        g.beginPath();
        g.ellipse(obj.x, obj.y, rx * 0.78, ry * 0.78, 0, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);
        // 4 cardinal diamond markers (shape-coded safe zone, readable in grayscale!)
        g.fillStyle = '#ffffff';
        [
          [obj.x, obj.y - ry],
          [obj.x, obj.y + ry],
          [obj.x - rx, obj.y],
          [obj.x + rx, obj.y]
        ].forEach(([dx, dy]) => {
          g.beginPath();
          g.moveTo(dx, dy - 4);
          g.lineTo(dx + 4, dy);
          g.lineTo(dx, dy + 4);
          g.lineTo(dx - 4, dy);
          g.closePath();
          g.fill();
        });
        // Shrinking countdown ellipse
        g.strokeStyle = '#ffe066';
        g.lineWidth = 1.8;
        g.beginPath();
        g.ellipse(obj.x, obj.y, rx * (1 + ratio * 1.15), ry * (1 + ratio * 1.15), 0, 0, Math.PI * 2);
        g.stroke();
        g.font = 'bold 9px Menlo,monospace';
        g.textAlign = 'center';
        g.fillStyle = '#ffffff';
        g.fillText(`SAFE (${obj.warnT.toFixed(1)}s)`, obj.x, obj.y - ry - 8);
        g.globalAlpha = 1;
      } else {
        g.fillStyle = obj.color;
        g.globalAlpha = Math.max(0, obj.flashT) * 0.58;
        g.fillRect(0, 0, WW, WH);
        g.globalAlpha = 1;
      }
    } else if (obj.kind === 'meteor') {
      // Filled 3/4 floor danger circle + growing impact fill BEFORE hit!
      const prog = obj.falling ? 1 : Math.max(0, Math.min(1, 1 - obj.warnT / Math.max(0.1, obj.maxWarnT)));
      const rx = obj.r;
      const ry = rx * ISO_Y;
      g.fillStyle = obj.color;
      g.globalAlpha = 0.16 + prog * 0.18;
      g.beginPath();
      g.ellipse(obj.targetX, obj.targetY, rx, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 0.32;
      g.beginPath();
      g.ellipse(obj.targetX, obj.targetY, rx * prog, ry * prog, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = obj.color;
      g.globalAlpha = 0.92;
      g.lineWidth = 1.8;
      g.beginPath();
      g.ellipse(obj.targetX, obj.targetY, rx, ry, 0, 0, Math.PI * 2);
      g.stroke();
      if (obj.falling) {
        g.globalAlpha = 0.95;
        g.fillStyle = obj.color;
        g.beginPath();
        g.arc(obj.x, obj.y, 7, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(obj.x, obj.y, 3.5, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
    } else if (obj.kind === 'shockwave') {
      const rx = obj.r;
      const ry = obj.r * ISO_Y;
      const alpha = Math.max(0.32, 1 - obj.r / obj.maxR);
      if (obj.jumpable) {
        // Jumpable ground-plane shockwave: unmistakable golden-amber double wave + upward jump chevrons!
        g.strokeStyle = obj.color;
        g.globalAlpha = alpha * 0.42;
        g.lineWidth = 8.5;
        g.beginPath();
        g.ellipse(obj.x, obj.y, rx, ry, 0, 0, Math.PI * 2);
        g.stroke();

        g.strokeStyle = '#ffe066';
        g.globalAlpha = Math.min(1, alpha + 0.15);
        g.lineWidth = 3.4;
        g.beginPath();
        g.ellipse(obj.x, obj.y, rx, ry, 0, 0, Math.PI * 2);
        g.stroke();

        g.strokeStyle = '#ffffff';
        g.globalAlpha = Math.min(0.95, alpha + 0.1);
        g.lineWidth = 1.4;
        g.setLineDash([7, 5]);
        g.beginPath();
        g.ellipse(obj.x, obj.y, Math.max(4, rx - 4), Math.max(3, ry - 2.5), 0, 0, Math.PI * 2);
        g.stroke();
        g.setLineDash([]);

        // Upward jump chevrons at 4 cardinal points on the wave crest
        g.strokeStyle = '#fef08a';
        g.lineWidth = 1.6;
        const hop = Math.sin(t * 14) * 2;
        [
          [obj.x, obj.y - ry],
          [obj.x, obj.y + ry],
          [obj.x - rx, obj.y],
          [obj.x + rx, obj.y]
        ].forEach(([cx, cy]) => {
          g.beginPath();
          g.moveTo(cx - 4, cy - 2 + hop);
          g.lineTo(cx, cy - 7 + hop);
          g.lineTo(cx + 4, cy - 2 + hop);
          g.stroke();
        });
      } else {
        g.strokeStyle = obj.color;
        g.globalAlpha = alpha;
        g.lineWidth = 3;
        g.beginPath();
        g.ellipse(obj.x, obj.y, rx, ry, 0, 0, Math.PI * 2);
        g.stroke();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 1.4;
        g.beginPath();
        g.ellipse(obj.x, obj.y, rx, ry, 0, 0, Math.PI * 2);
        g.stroke();
      }
      g.globalAlpha = 1;
    } else if (obj.kind === 'cleave_wedge') {
      const prog = obj.detonated ? 1 : Math.max(0, Math.min(1, 1 - obj.warnT / Math.max(0.1, obj.maxWarnT)));
      const a0 = obj.angle - obj.halfAngle;
      const a1 = obj.angle + obj.halfAngle;
      g.save();
      g.translate(obj.x, obj.y);
      g.scale(1, ISO_Y);
      if (!obj.detonated) {
        g.fillStyle = obj.color;
        g.globalAlpha = 0.16 + prog * 0.16;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, obj.r, a0, a1);
        g.closePath();
        g.fill();

        g.globalAlpha = 0.34;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, obj.r * prog, a0, a1);
        g.closePath();
        g.fill();

        g.strokeStyle = obj.color;
        g.globalAlpha = 0.92;
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, obj.r, a0, a1);
        g.closePath();
        g.stroke();
      } else {
        const fAlpha = Math.max(0, obj.flashT / 0.28);
        g.fillStyle = '#ffffff';
        g.globalAlpha = fAlpha * 0.52;
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, obj.r, a0, a1);
        g.closePath();
        g.fill();
        g.strokeStyle = obj.color;
        g.globalAlpha = fAlpha * 0.95;
        g.lineWidth = 4;
        g.stroke();
      }
      g.restore();
      g.globalAlpha = 1;
    }
  }
  g.restore();
}

/**
 * Draw custom glowing visuals for destructible Boss Constructs (Soul Urns, Mirrors, Valves, Bells, etc.).
 */
export function drawBossConstruct(g: CanvasRenderingContext2D, e: any, t: number): void {
  const cx = Math.round(e.x);
  const cy = Math.round(e.y - e.h / 2 + Math.sin(t * 5 + e.x) * 2.5);
  const col = e.color || '#ffe066';
  const kind: BossConstructKind = e.constructKind;
  g.save();

  // Pulsing outer aura
  g.strokeStyle = col;
  g.globalAlpha = 0.5 + 0.35 * Math.sin(t * 9);
  g.lineWidth = 1.5;
  g.beginPath();
  g.arc(cx, cy, 13, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;

  // Distinct silhouette per construct
  g.fillStyle = '#141826';
  g.strokeStyle = col;
  g.lineWidth = 2;
  if (kind === 'prism_mirror' || kind === 'frost_spire') {
    g.beginPath();
    g.moveTo(cx, cy - 11);
    g.lineTo(cx + 8, cy);
    g.lineTo(cx, cy + 11);
    g.lineTo(cx - 8, cy);
    g.closePath();
    g.fill();
    g.stroke();
  } else if (kind === 'clock_gear') {
    g.beginPath();
    g.arc(cx, cy, 9, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    const rot = t * 2.4;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(rot) * 7, cy + Math.sin(rot) * 7);
    g.stroke();
  } else if (kind === 'void_eye') {
    g.beginPath();
    g.ellipse(cx, cy, 10, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(cx, cy, 3, 0, Math.PI * 2);
    g.fill();
  } else {
    // soul_urn, steam_valve, bell_chime, thorn_pod
    g.fillRect(cx - 7, cy - 9, 14, 18);
    g.strokeRect(cx - 7, cy - 9, 14, 18);
    g.fillStyle = col;
    g.fillRect(cx - 3, cy - 5, 6, 8);
  }

  // Compact HP bar above construct so players immediately see it's destructible!
  const pct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.max)));
  g.fillStyle = '#090b12';
  g.fillRect(cx - 12, cy - 18, 24, 4);
  g.fillStyle = col;
  g.fillRect(cx - 11, cy - 17, Math.round(22 * pct), 2);

  g.restore();
}
