/**
 * Gear & Grave — Semantic Versioning 2.0.0 (https://semver.org/)
 *
 * Central version registry and strict SemVer 2.0.0 parser, validator,
 * precedence comparator, and compatibility checker shared across:
 *   1. Application & package.json releases
 *   2. Save file schemas & automated save migration
 *   3. Live Co-op WebSocket protocol handshakes
 *   4. In-game release notes & changelog
 */

export const APP_VERSION = '3.11.0';
export const SAVE_SCHEMA_VERSION = '1.8.0';
export const COOP_PROTOCOL_VERSION = '2.3.0';

/**
 * Official SemVer 2.0.0 ECMAScript-compatible regular expression.
 * Enforces no leading zeroes on numeric identifiers, valid ASCII [0-9A-Za-z-],
 * non-empty dot-separated pre-release and build metadata segments.
 */
export const SEMVER_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const DIGITS_ONLY = /^(0|[1-9]\d*)$/;

export interface ParsedSemVer {
  raw: string;
  major: number;
  minor: number;
  patch: number;
  prerelease: (number | string)[];
  build: string[];
}

export function isValidSemVer(input: unknown): input is string {
  return typeof input === 'string' && SEMVER_REGEX.test(input);
}

/**
 * Strictly parses a SemVer 2.0.0 string.
 * Note per spec: strings with a leading "v" (e.g. "v1.2.3") are NOT valid SemVer.
 */
export function parseSemVer(input: unknown): ParsedSemVer | null {
  if (typeof input !== 'string') return null;
  const m = SEMVER_REGEX.exec(input);
  if (!m) return null;
  const major = Number(m[1]);
  const minor = Number(m[2]);
  const patch = Number(m[3]);
  const prerelease = m[4]
    ? m[4].split('.').map((id) => (DIGITS_ONLY.test(id) ? Number(id) : id))
    : [];
  const build = m[5] ? m[5].split('.') : [];
  return { raw: input, major, minor, patch, prerelease, build };
}

/**
 * Compares two SemVer 2.0.0 strings according to Section 11 Precedence rules:
 * - Major, minor, patch compared numerically.
 * - Normal version has higher precedence than a pre-release version with equal core.
 * - Pre-release identifiers compared left-to-right:
 *     - Digits-only compared numerically.
 *     - Alphanumeric/hyphen compared lexically in ASCII sort order.
 *     - Numeric identifiers always have lower precedence than non-numeric.
 *     - Larger set of fields has higher precedence if preceding identifiers match.
 * - Build metadata is ALWAYS ignored for precedence.
 *
 * Returns -1 if a < b, 0 if equal precedence, 1 if a > b.
 */
export function compareSemVer(a: string, b: string): -1 | 0 | 1 {
  const pa = parseSemVer(a);
  const pb = parseSemVer(b);
  if (!pa || !pb) {
    if (!pa && !pb) return 0;
    return pa ? 1 : -1;
  }
  if (pa.major !== pb.major) return pa.major < pb.major ? -1 : 1;
  if (pa.minor !== pb.minor) return pa.minor < pb.minor ? -1 : 1;
  if (pa.patch !== pb.patch) return pa.patch < pb.patch ? -1 : 1;

  const aPre = pa.prerelease;
  const bPre = pb.prerelease;
  if (aPre.length === 0 && bPre.length === 0) return 0;
  if (aPre.length === 0) return 1; // Normal > Pre-release
  if (bPre.length === 0) return -1;

  const len = Math.max(aPre.length, bPre.length);
  for (let i = 0; i < len; i++) {
    if (i >= aPre.length) return -1; // Shorter set < Larger set
    if (i >= bPre.length) return 1;
    const ai = aPre[i];
    const bi = bPre[i];
    if (ai === bi) continue;
    const aNum = typeof ai === 'number';
    const bNum = typeof bi === 'number';
    if (aNum && bNum) return (ai as number) < (bi as number) ? -1 : 1;
    if (aNum && !bNum) return -1; // Numeric < Non-numeric
    if (!aNum && bNum) return 1;
    // Strict ASCII lexical comparison
    return String(ai) < String(bi) ? -1 : 1;
  }
  return 0;
}

export type SemVerCompatStatus =
  | 'exact'
  | 'compatible_older'
  | 'compatible_newer'
  | 'incompatible_major'
  | 'incompatible_zero_minor'
  | 'invalid';

export interface SemVerCompatResult {
  compatible: boolean;
  status: SemVerCompatStatus;
  clientVersion: string;
  serverVersion: string;
  message: string;
}

/**
 * Evaluates SemVer 2.0.0 compatibility between a client and server (or save and engine):
 * - For MAJOR >= 1: identical MAJOR versions are backward-compatible.
 * - For MAJOR === 0 (initial development): both MAJOR and MINOR must match.
 */
export function checkSemVerCompat(clientVer: string, serverVer: string, label = 'Co-op protocol'): SemVerCompatResult {
  const pc = parseSemVer(clientVer);
  const ps = parseSemVer(serverVer);
  if (!pc || !ps) {
    return {
      compatible: false,
      status: 'invalid',
      clientVersion: clientVer || 'unknown',
      serverVersion: serverVer || 'unknown',
      message: `Invalid ${label} version (client: ${clientVer || 'missing'}, server: ${serverVer || 'missing'}). Refresh to update.`
    };
  }

  if (pc.major !== ps.major) {
    return {
      compatible: false,
      status: 'incompatible_major',
      clientVersion: clientVer,
      serverVersion: serverVer,
      message: `${label} mismatch: your client is ${clientVer}, but the server requires ${ps.major}.x.x (${serverVer}). Refresh or update to play together.`
    };
  }

  if (ps.major === 0 && pc.minor !== ps.minor) {
    return {
      compatible: false,
      status: 'incompatible_zero_minor',
      clientVersion: clientVer,
      serverVersion: serverVer,
      message: `Pre-1.0 ${label} mismatch: client ${clientVer} vs server ${serverVer}. Refresh to update.`
    };
  }

  const cmp = compareSemVer(clientVer, serverVer);
  if (cmp === 0) {
    return {
      compatible: true,
      status: 'exact',
      clientVersion: clientVer,
      serverVersion: serverVer,
      message: `${label} ${clientVer} (exact match)`
    };
  }
  if (cmp < 0) {
    return {
      compatible: true,
      status: 'compatible_older',
      clientVersion: clientVer,
      serverVersion: serverVer,
      message: `Connected (${label} ${clientVer} → server ${serverVer}). A newer compatible update is available.`
    };
  }
  return {
    compatible: true,
    status: 'compatible_newer',
    clientVersion: clientVer,
    serverVersion: serverVer,
    message: `Connected (${label} ${clientVer} with server ${serverVer}).`
  };
}

export interface ReleaseNoteEntry {
  version: string;
  date: string;
  title: string;
  saveSchema: string;
  coopProtocol: string;
  changes: {
    added?: string[];
    changed?: string[];
    fixed?: string[];
  };
}

export const RELEASE_NOTES: ReleaseNoteEntry[] = [
  {
    version: '3.11.0',
    date: '2026-12-20',
    title: 'Story Bible Narrative Integration, Bespoke HUD & Skill Icons, Attribute Requirements, Local Elemental Runes, Raid Boss Cutscenes & App Icon Suite',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Full Gear and Grave Story Bible Narrative Integration: Integrated all 7 Acts (Salt through Clear Rain), 7 Cast NPCs with per-Act (1–8) and per-Vow dialogue tables, 14 Side Quests on Pell\'s 3-slot Chalkboard, 7 Act-specific Side Areas, cross-act collectibles (Wright ledger pages, Cale\'s chalk marks, and Dry Harbor pipe knocks), Story & Lore Journal tab, Rite/Pinnacle/Heart lore, animated atmospheric Dry Harbor transformations (Vow sky tints, hearth, prism stand, ledger stack, rain pipes), and skippable bottom-left Ominous Line queue, Act Intro/Outro title cards, and Boss Intro beats.',
        'Bespoke App Icon Suite & Web Manifest: Generated a bespoke antique-brass gear and carved darkstone headstone icon with luminous cyan cistern raindrop and warm amber lantern ember, wired across Google recents & search favicons (16/32/48px + multi-size ICO), Android adaptive/maskable launcher icons (192/512px), Apple Home Screen touch icons (120/152/167/180px), Safari pinned-tab SVG, Windows tile config, and 1200×630 OpenGraph/Twitter social share card.',
        'Raid Boss Design & Seamless Entrance Cutscenes: Reworked isometric raid bosses with 3–5× scale contrast, asymmetrical multi-part segmented animations, grounded contact shadows, glowing telegraphed weak points, phase-threshold visual transformations, environmental foreshadowing, smooth pan-and-zoom entrance cutscenes, power-flex animations, audio swell/silence drops, and seamless return to combat.',
        'Bespoke HUD, Unique Skill Icons & Expanded Character Customization: Rebuilt the HUD beyond basic two-tone framing with custom art, created bespoke 24×24 pixel-art icons for every active skill (scaled cleanly onto the skill bar), upgraded the Character Customization screen, enhanced player sprites, and added more visible armor art variations across gear slots.',
        'Gear Attribute Requirements (STR/DEX/INT & Hybrids): Added attribute requirements to equip items, including dual/hybrid attribute requirements on hybrid gear.',
        'Desktop & Controller Hover Tooltips with Slide-Out Quick Compare: Added instant stat hover menus on non-mobile platforms plus a hold-to-compare quick button that slides currently equipped gear out beside the hover tooltip for side-by-side comparison.',
        '10 New Elemental Damage Runes (Local & Uncapped): Added flat and % local elemental runes for Fire, Cold, Lightning, Void, and Chaos (Cinder Core, Pyrebrand, Frostshard, Permafrost, Sparkcore, Stormcoil, Nullshard, Umbra, Riftmote, and Maelstrom), each granting weapon elemental damage or armor defenses/resistances with uncapped duplicate stacking.',
        '8 New Elemental-Build Uniques: Added Cinderheart Sunblade (Fire), Glacier-Crown Spire (Cold), Storm-Arc Baton (Lightning), Void-Mirror Kris (Void), Rift-Tide Longbow (Chaos), Triune Prism Codex, Conduit of Five Flames, and Astral Spectrum Torc.',
        'Camera Zoom-Out Setting: Added an adjustable camera zoom-out option in Settings to reduce screen clutter and improve enemy readability during chaotic encounters.'
      ],
      changed: [
        'Decluttered Navigation & Inventory Bag: Streamlined bag buttons, tabs, and HUD controls so inventory management stays clean and fast across desktop and mobile.',
        'Corrupt Orb Rune Socket Mutations & Elemental Viability: Orbs of Corruption can now add a rune socket (up to 5) or remove a rune socket (returning any socketed rune); duplicate runes now always stack effects; elemental weapon affixes and % elemental damage scaling were buffed (with an infusion floor) to compete directly with physical builds.',
        'Act VI Hush Atmospheric Silence: Dry Harbor bells, ambience, and Keeper whispers respect Hush Rain as silent text-only beats.',
        'Zero-Fallback Bespoke Sprites: Replaced remaining fallback sprites game-wide so every item, rune, skill, NPC, enemy, and boss displays its own bespoke art.'
      ],
      fixed: [
        'Fixed mobile HUD layout bugs across combat, the Character Customization screen, and secondary menus.',
        'Fixed duplicate rune effects not stacking and ensured removed rune sockets via Corruption safely return socketed runes.',
        'Fixed Story Bible lore and save-state formatting edge cases (account-local story flags ensure co-op is never gated by narrative progress or Vow choice).'
      ]
    }
  },
  {
    version: '3.10.0',
    date: '2026-12-16',
    title: 'Bespoke Hub NPC Art Overhaul, Rescue-Gated Dry Harbor, 42-Zone Campaign & Canvas World Atlas',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Bespoke 3/4 Isometric Hub NPC Art Overhaul: Rebuilt every Dry Harbor and Astrolabe Sanctum NPC from scratch with grounded contact shadows, crisp silhouettes, multi-material lighting, ambient point lights, and signature animated props (Torvald\'s anvil & glowing forge hammer, Lyra\'s floating sapphire prism & illuminated codex, Pell\'s balance scale & strongbox, Vex\'s bubbling emerald back-tank & mismatched brass goggles, Orin\'s rotating twin-ring brass astrolabe halo, Kaelen\'s sweeping crimson mantle & planted runed greatsword, Sister Vessa\'s swaying storm-lantern crook, Cale\'s scouting poncho & hooked storm-blade, Maren\'s levitating porcelain mask & 3 orbiting paper soul seals, Broker Vaelis\'s gilded horned visor & floating void-gold cube, and a carved Cistern Vow Stele monument).',
        '3/4 Brine-Forged Captive Rescue Cages: Campaign rescue targets now render with their exact bespoke character sprite trapped inside a depth-layered iron cage with pulsing distress beacons and glowing Spirit Chains when Spirit Form is required.',
        '42-Zone Multi-Pathway Campaign & 21-Chapter Act Chronicles: Expanded all 7 Acts into 6 interconnected zones/pathways backed by a sequential 21-chapter story questline and a hardware-accelerated interactive Canvas World & Zone Atlas with smooth pan, zoom, and direct zone travel.',
        'Build-Defining & Alt-Twink Uniques, Catalyst Tempering, Astrolabe Juicing & Stash Filters: Added 8 new uniques, deterministic Blacksmith Catalyst Tempering, Astrolabe Chisel (+20% Quality) & Vaal Corruption crafting, and Shared Stash category/Twink filters.'
      ],
      changed: [
        'Full Rescue-Gated Dry Harbor Progression: Every Dry Harbor NPC (Torvald, Lyra, Pell, Vex, Vessa, Orin, Cale, Kaelen, and Maren) plus Broker Vaelis in the Astrolabe Sanctum now remain completely absent from town—no sprites, labels, or ghost prompts—until rescued across Acts I–V or unlocked via Trial/quest progression (all remain visible in Sandbox mode).',
        'Slower Campaign Pacing & Visceral Combat Loop: Rebalanced XP requirements and kill XP for a deeper multi-act leveling curve, enhanced overcrit hit-stop, bouncing ragdoll debris, rarity drop flare rings, tall loot beams, and tiered drop chimes.'
      ],
      fixed: [
        'Fixed unrescued Dry Harbor NPCs appearing visually in town and fixed campaign captive NPCs displaying generic "CAPTIVE ARTISAN" merchant sprites instead of the actual captive NPC\'s name and model.'
      ]
    }
  },
  {
    version: '3.9.0',
    date: '2026-12-13',
    title: 'Proc Stability, Xbox Twin-Stick Aiming, 15–30 Non-Grid Zones & Full Isometric Hero Customization',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        '15–30 Organic Non-Grid Interconnected Chambers: Rebuilt procedural zone generation so campaign, Astrolabe, and Endless zones branch and loop freely across 15–30 variably sized chambers connected by straight and L-shaped corridors without rigid grid snapping.',
        'True Exit & Chest Discovery Minimap: Expanded the multi-room zone minimap into a zoomed player-centered radar that keeps exit doors, chests, and distant monsters hidden until you physically explore near them.',
        'Full Isometric Character & Customization Port: Brought all 15 races (stature, ears, horns, halos, glowing eyes), 20 hair styles, 18 face/headpiece details, 7 back styles (cloaks, wings, scarf, pack), 6 ambient auras, eye/trim colors, and Hide Helm into the 3/4 isometric renderer and character preview.'
      ],
      changed: [
        'Xbox / Gamepad Twin-Stick Aiming: Independent right-stick 360° aiming now locks aim direction smoothly while strafing with the left stick without movement overriding your aim vector.'
      ],
      fixed: [
        'Heavy Proc Chain Stutters & Crash Prevention: Bounded delayed proc queues, cloud/hazard spawns, recursive kill-blast chains, and per-frame WebAudio voices, plus wrapped the game UI in a resilient recovery boundary so dense proc storms never freeze or reset your session.'
      ]
    }
  },
  {
    version: '3.8.0',
    date: '2026-12-12',
    title: 'Monumental Cistern Culmination: Living Oracles, Restored Classic Bosses & Cathedral-Machine Vistas',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Living Destiny-Style Oracles: Replaced flat Cistern symbol pedestals, depositories, choir statues, refraction prisms, and Heart cores with floating geometric Oracles featuring volumetric light shafts, counter-rotating astrolabe rings, ambient room-darkening halos, harmonic crystal-bell chords, and dissonant wrong-Oracle shrieks.',
        'Monumental Per-Stage Cistern Architecture & All-6-Stage Vistas: Built receding abyss columns, Stage I colossal sluice dam & pouring waterfalls, Stage II anchor chains into darkness & arena cracks, Stage III infinite mirror colonnade with lying reflections, Stage IV opposing silver/obsidian glass thrones, Stage V ribbed chasm aqueduct with the distant Heart glowing ahead, and Stage VI 3-phase physically transforming Heart Cathedral.',
        '3-Second Pre-Oracle Stillness & Boss Phase-Drop Silence: Added echoing water-drip stillness before Stage I Oracles wake and negative-space silence cuts during boss phase transitions.'
      ],
      changed: [
        'Restored Classic Pinnacle & Campaign Boss Models: Reverted all 5 Pinnacle Titans (Vaelor, Nyxara, Malakor, Vexarion, Aurelius) and Campaign/Secret/Trial bosses to their original high-detail multi-layer pixel-art models with grounded isometric telegraphs.',
        'Overhauled All Cistern Raid Bosses & Enemies: Rebuilt Thalassar (fused into floodgate yoke & snapping floor chains), Vespera & Nyx (distinct silver-glass seraph vs obsidian-eclipse sovereign with mirror tether), the 3-form transforming Heart of the Cistern, and all 6 Cistern enemy archetypes.'
      ]
    }
  },
  {
    version: '3.7.0',
    date: '2026-12-12',
    title: 'Isometric Boss/Prop Overhaul, Audio Unlock, Rarity Clarity, Yamato Hitbox & Cistern Stages 1–6 Rework',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Bespoke 3/4 Isometric Boss, Pinnacle & Dual Twins Models: Built dedicated multi-material isometric sprites for campaign bosses, Pinnacle Titans, and both Stage 4 Twins (Vespera & Nyx) with distinct silhouettes, weapon telegraphs, and footprints.',
        'Stage 2 Floodgate Hall Wing Traversal: Expanded Thalassar\'s arena with NW, NE, and South Glyph Keeper wings so players traverse the hall, slay mobile Glyph Keepers, and carry 18s Symbol Relics back to the center Conduit Plate and depositories.',
        'True Dual-Boss Stage 4 Twins Encounter: Split Vespera & Nyx into two independent isometric entities sharing synchronized HP, mirror shields, shatter windows, and a unified boss bar.'
      ],
      changed: [
        'Revamped Chest & Shrine Models: Rebuilt ground chests and shrines as grounded 3/4 isometric stonework and banded reliquary coffers.',
        'Clear Rare vs Unique Drop Colors: Separated Rare items (#fde047 bright yellow) from Unique items (#ff6b1a vivid orange) across ground beams, labels, and pickup feed, fixing the missing green index shift in the rarity palette.',
        'Yamato Hit 5 (Judgment Cut End) Alignment: Tightened the rendered sapphire slash cluster and expanded the hit check so every visible slice connects reliably.'
      ],
      fixed: [
        'Web Audio SFX & Music Unlocking: Deferred Web Audio node creation until AudioContext resume completes, added unlock hooks across all keyboard/mouse/touch/button handlers, and replaced abrupt audio mute during hush cues with 0.35x soft attenuation.',
        'Boss Drops & Exits on 3/4 Floor: Clamped all boss loot drops, reward callouts, and boss exit portals directly onto the walkable 3/4 isometric floor instead of the legacy 2D floor line.',
        'Cistern Stages 1, 3, 4, 5 & 6 Polish: Delayed Stage 1 brazier flash sequence by 1.25s after moving in or engaging, removed out-of-bounds glowing yellow vault boxes, expanded Stage 3 Whispering Gallery with Y-sorted statues and environmental clues, updated Stage 4 Still Water/Riptides/Stone Iris, and aligned Stage 5 Span geysers/levers/plates and Stage 6 Heart dome orbits to the isometric plane.'
      ]
    }
  },
  {
    version: '3.6.0',
    date: '2026-12-12',
    title: 'Cistern + HUD + Raid QA Hard Fix: Landmarked Camera Pans, Sequential Symbol Audio Cues, Distinct 5-Theme HUD & Zero-OOB Doors/Spawns',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'All 6 Cistern Wings Visually & Musically Unique: Gave every Cistern Reliquary stage its own isometric floor/wall palette, bespoke animated architectural landmarks (Stage 1 waterfalls & drain grates, Stage 2 rotating bronze chain-wheel gear & brine conduits, Stage 3 gothic rib-vault candlelight, Stage 4 split cyan/magenta mirror floor & Stone Iris, Stage 5 chasm wind & swinging brass pendulums, Stage 6 gilded cathedral sunburst), and distinct Stage 3 & Stage 5 soundtrack beds.',
        'All-Input Smart Dummy Overlay Toggle: Hide or show the Dry Harbor Smart Dummy breakdown panel from Keyboard [B], Gamepad Select/Recall in Hub, Mobile Touch button, clickable Hub action chip, panel [×] close button, Settings, or Sandbox — persisted in settings with zero draw or input interception when hidden.',
        'Post-Pull Sequential Symbol Flash & Pitch-Stepped Audio Cues: Removed permanent glowing tutorial halos; Stage 1 braziers and Stage 2 Thalassar symbol depositories now trigger ONLY after engagement/pull, flashing once in exact order with ascending harmonic tones before going quiet, paired with real wrong-deposit punishments.'
      ],
      changed: [
        'Unmistakably Distinct 5 HUD Themes: Rebuilt Harbor Brass, Cistern Glass, Ashen Iron, Thornmire, and Relic Gold with dramatic surface color separation, distinct bevel/corner silhouettes, themed interior sheens, bold corner ornaments, and consistent styling across Cistern HUD plates, Smart Dummy, Combat Debug, and bottom action chips.',
        'Focused Landmark Camera Pans: Replaced empty-space Stage 2 pan with crisp ~2.15s architectural pans landing directly on the Chain-Wheel Sluice Lock, Choir Triad, Abyssal Pendulum Span, and Heart Core Dais.'
      ],
      fixed: [
        'Hardened Locked Doors & Zero Out-of-Bounds Spawns: Synchronized physical gate_lock collision barriers 1:1 with every locked Cistern Gate (including vanguard & plate locks), active boss return gates, and locked zone boss gates, and clamped all enemy, pillar, core, and vanguard spawns strictly inside walkable rooms and corridors.'
      ]
    }
  },
  {
    version: '3.5.0',
    date: '2026-12-12',
    title: 'HUD Chrome Overhaul, 5 Fantasy Themes, Combat Visibility & Cistern Gate Cleanup',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        '5 Full-Palette Fantasy HUD Themes: Added Harbor Brass (default), Cistern Glass, Ashen Iron, Thornmire, and Relic Gold—each swapping panel chrome, chamfered bevel edges, motifs (rivets/wave/iron/thorns/relic), bar fills, slots, minimap framing, menus, and mobile touch controls.',
        'Live Mini-Preview Theme Picker: Upgraded Settings with named theme cards showing inline HP/ES bar and skill slot previews, instant apply, and persistent saves with automatic legacy theme migration.',
        'Post-FX Enemy Readability Layer & Crowd Dampening: Dense proc storms automatically dampen additive FX opacity while a crisp silhouette base ring, rarity/windup rim, and HP bar keep enemies readable at all times.'
      ],
      changed: [
        'Chamfered HUD Chrome & Text Layering: Redesigned Vitals, Skill/Flask dock (distinct empty vs filled wells), Boss Banner, Objective/Power/Cistern tablets, Utility micro-dock, and framed isometric minimap with chamfered beveled plates; floating damage numbers now render above HUD chrome.',
        'Strobe-Free Enemy Hit Feedback: Replaced rapid full-body white hit flashes on campaign enemies, Cistern foes, and bosses with gentle impact recoil and a calm, throttled warm rim outline.'
      ],
      fixed: [
        'Duplicate Cistern Raid Portal: Removed the overlapping purple doorway and flat 2D gate box when finishing Stage 1 (and Stages 2–5) so only the single 3D East Sluice Gate opens to advance.'
      ]
    }
  },
  {
    version: '3.4.0',
    date: '2026-12-12',
    title: 'Hand-Authored Multi-Wing Cistern Reliquary, Bespoke Ground Drops, Front Cape Fix, Tactical Packs & Weekly Featured Chase',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Hand-Authored Multi-Wing Cistern Reliquary (Stages I–VI): Rebuilt every Cistern Reliquary stage into a deterministic, set-layout interconnected wing map (Drainage Atrium, Sluice Valve Halls, Bell Span & Resonant Vestibules, Reflecting Gallery, Twin Spires & Hidden Soul Crypt, Flooded Nave, and Vault of Quiet Water) with working East Sluice Gate stage progression and Resonant Door placement.',
        'Bespoke Isometric Ground Item Drops & Visible iLvl: Replaced generic loot boxes with distinct 3/4 isometric drop models for Gold, Shards, Orbs, Gems, Seal Keys, Weapon Brands, Astrolabes, Weapons, Armor, Jewelry, and Flasks, plus visible iLvl tags on Rare+ ground drops.',
        'Weekly Featured Chase & Signature Build VFX: Added a deterministic weekly rotating chase (Cistern Vanguard / Throne Breaker / Depth Conqueror) pinned in Dry Harbor and claimable in the Quest Journal, plus visible signature hero VFX for active Set Bonuses, Uniques, and Ascendancy builds.',
        'Tactical Mixed-Role Packs, Elite Floor Telegraphs, Off-Screen Enemy Chevrons & Landmark Vistas: Enemy packs now spawn in balanced tank/melee/ranged compositions, elites project pulsing floor wind-up telegraphs, off-screen active threats show edge directional chevrons with smart room-leash de-aggro, and map entry shows live YOUR PWR vs REC PWR with Landmark Vista discovery banners.'
      ],
      changed: [
        'Readable Dodge I-Frames & Terse Purpose-Labeled Exits: Dodge rolls now show twin ghost afterimages and a crisp cyan-white invulnerability halo (removing harsh sprite disappearance flicker), and exit doors display terse labels (CONTINUE / SIDE WING / BOSS GATE [LOCKED]) with objective-locked Boss Gates.',
        'Mobile & Co-op Resilience: Tightened particle/FX budgets on touch devices, verified live world simulation when one co-op player opens a menu, and added automatic wall-spawn rescue for older saves.'
      ],
      fixed: [
        'Front-Facing Cape Clipping & Incomplete Enemy Models: Fixed cape/quiver depth ordering so capes sit cleanly behind legs when facing forward and drape over the back when facing north; upgraded silhouettes, outlines, and weapons on Shardlings, Leapers, Golems, Colossi, Plague Hulks, Brutes, Bastions, Sentinels, Shooters, and Walkers.',
        'Cistern Reliquary Progression Blocker: Fixed legacy off-arena door coordinates and the East Sluice Gate [E] deny bug so clearing any Cistern stage reliably opens the gate and advances to the next stage.'
      ]
    }
  },
  {
    version: '3.3.0',
    date: '2026-12-12',
    title: 'Multi-Room Procedural Zones, 25 Bespoke Isometric Enemies, Armor Variants, Jumpable Shockwaves & Melee/Bow Rebalance',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'PoE / Diablo Multi-Room Procedural Zones: Rebuilt non-boss campaign, Astrolabe, and Endless zones into interconnected 5–10 room isometric maps (line, line+branches, scenic loop, hub-and-spokes) with distinct Entrance, Combat, Landmark, Treasure, Elite, and Exit rooms, Act-specific floor styles, outdoor sky/horizon strips and props, room discovery toasts, and a live multi-room discovery minimap (Cistern Raid & Boss/Trial/Pinnacle arenas remain hand-authored).',
        'Jumpable Ground Shockwaves: Heavy enemies (Shieldtanks, Golems) and bosses now unleash clearly telegraphed golden ground-plane shockwave rings with pulsing upward jump chevrons — tap Space to hop cleanly over them for VAULTED! feedback.',
        'All 25 Campaign Enemy Families in Bespoke 3/4 Isometric Art: Added dedicated 3/4 isometric silhouettes, footprints, shadows, and animations for all 25 campaign enemy sprite families with zero generic fallthrough, plus distinct hero geometry for all 6 chestplates, 6 helmets, armor set accents, and 3-pose melee & bow animations.'
      ],
      changed: [
        'Isometric Melee vs. Bow Rebalance: Tightened basic melee reach and forward swing cone (removing free hits behind the player while adding crisp forward lunge steps) and boosted bow/crossbow arrow speeds and base DPS for parity.'
      ],
      fixed: [
        'Spirit Wall Door & Body Trap Fix: Spirit Walls now spawn deep inside room interiors well clear of entrances and exits, exiting doors automatically ends Spirit Form, and recalling into a locked Spirit Wall/alcove cleanly disperses the seal so your mortal body can never be trapped.'
      ]
    }
  },
  {
    version: '3.2.0',
    date: '2026-12-12',
    title: 'Isometric Quality Hammer — Grounded Boss/Arena Attacks, Enemy Silhouette Contract, 3D Cistern Landmarks & Audio/Co-op Polish',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Bespoke Enemy Silhouette & Material Contract: Redrew all 6 Cistern raid foes (Anchor Dredger, Looking-Glass Husk, Brine Cantor, Riptide Larva, Echo Bell-Drone, Salt-Veined Sentinel) with zero campaign body sharing and upgraded all campaign isometric enemy families with grounded contact shadows, 3-material contrast, distinct idle vs windup poses, size tiers, and floor danger telegraphs.',
        'Per-Enemy Death Dissolves & Material/Surface Audio: Added 6 unique enemy death dissolves (glass crack, brine pop, salt shatter, bronze sink, bell ring, ash crumble), surface-aware footsteps (stone, wet, metal), material hit SFX (metal, glass, wet, bone), and elite windup cues.',
        '3D Isometric Cistern Stage I Landmarks & Co-op Clarity: Built depth-sorted 3D stone-and-bronze pedestal braziers, a monolithic 3D East Sluice Gate with iron portcullis bars, inlaid drainage sightlines, colorblind-safe double-ring safe zones with cardinal chevrons, synced co-op hazard radii/labels, and clamped off-edge downed ally revive beacons.'
      ],
      changed: [
        'Grounded Floor Craft & Dry Harbor Hub Clarity: Added beveled curb flagstones, hairline cracks, and glossy wet patches to arena floors; tightened FX caps and hit flash durations; added solid vendor stall/counter collisions and proximity-based floating labels in Dry Harbor.',
        'Combat Weight & Flinch Policy: Matched enemy hitboxes to visual footprints, enforced safe spawn clearance away from the player and solids, and implemented tiered flinch rules (trash enemies briefly stagger while elites, bosses, and raid units hold poise through attacks).'
      ],
      fixed: [
        '2D-Floor Boss & Environmental Attack Migration: Converted all boss slam shockwaves, meteors, jump-slams, sweeping walls, biome arena hazards, Trial II lava pools, and environmental hazards onto the true 3/4 isometric floor plane with native isometric rendering and 2D/Z-hop collision.'
      ]
    }
  },
  {
    version: '3.1.0',
    date: '2026-12-12',
    title: 'Isometric Polish Slice — Equipped Armor Sprites, Readable Dry Harbor, Combat Feel, Optional Post-100 Guide & Tight Co-op Cistern Stage I',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Visible Equipped Isometric Armor & Off-Hands: Local and co-op heroes now display equipped Helm/Crown/Hood, Chest Armor (Plate Pauldrons, Silk Mantle, Brigandine), Gloves/Gauntlets, Greaves, Boots, Off-Hand Shields/Bucklers/Quivers/Orbs, and bespoke weapon silhouettes in 3/4 view.',
        'Optional Post-100 Guide HUD Toggle & Sandbox Power Override: Added a Settings & Sandbox toggle for the Post-100 Guide HUD (default OFF, repositioned clear of minimap/HUD when ON), Sandbox Power Override presets (Auto / 400 / 446 / 480 / 550), and clear Req Power 480 callouts on Cistern Stage I entry buttons.',
        'Host-Authoritative Co-op Safe-Zone Circle in Cistern Stage I: Compacted Stage I into a single camera-readable floor arena (3 Sluice Braziers, 3 bespoke Cistern foes, floor brine-surge telegraphs, and East Gate) featuring a host-synced pulsing Tide Surge & Safe-Zone circle shared identically across all party members.'
      ],
      changed: [
        'Floor/Wall Separation & Dry Harbor Landmarks: Increased floor-vs-wall luminance separation, added deeper wall-base ambient occlusion and directional skylight lighting, grouped Dry Harbor into Craft / Market-Social / Gate districts with distinct themed merchant awnings, and paved a luminous cobblestone boulevard straight to the East Gate & Astrolabe Plaza.',
        'Combat Feel, Camera Stability & Controls: Added exponential camera damping with subtle combat zoom, enemy hit-recoil reactions and 3/4 floor wind-up telegraphs, telegraph-safe nameplate suppression, gentle melee sticky target assist, closest+facing interact priority, touch skill-button isolation, and out-of-bounds floor rescue.'
      ],
      fixed: [
        'Post-100 Guide Progression & Stage I Flood Readability: Completed Craft Bridge now advances directly to Depth 30 / Pinnacle Bosses / Power 480; removed the leftover side-view horizontal water bar from Cistern Stage I in favor of true isometric perimeter surges.'
      ]
    }
  },
  {
    version: '3.0.0',
    date: '2026-12-12',
    title: 'Gear & Grave 3.0 — Full 3/4 Isometric Top-Down Action RPG Pivot',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'True 3/4 Isometric Spatial Engine & Art Pipeline: Rebuilt the entire game onto a unified 2D ground plane (X/Y movement + optional Space tactical hop z) with strict painter\'s-algorithm Y-depth sorting, mandatory elliptical ground shadows, top-left key lighting, locked biome palettes, automatic wall/pillar occlusion fade, and a live top-down isometric minimap.',
        'Isometric Arenas Everywhere: Rebuilt Dry Harbor Town Square, Astrolabe Sanctum, all 11 campaign biomes (Pillared Courtyards, Cruciform Vaults, Sunken Amphitheaters, Twin-Bridge Chasms, Cathedral Naves), Side Rooms, Boss Halls, Pinnacle Arenas, Astrolabes, Abyssal Spire, Reliquary Ladder, and all 6 stages of The Cistern Reliquary Raid as bounded 3/4 top-down floor spaces.',
        '3/4 Isometric Characters, Raid-Exclusive Cistern Foes & Multi-Phase Bosses: Added bespoke 8-directional top-down hero rendering (with Yamato electric-blue 5-hit choreographed combo), 3/4 NPCs, campaign enemies, dedicated Cistern raid-only enemies, multi-phase bosses, elliptical floor telegraphs, and co-op Z-hop presence sync.'
      ],
      changed: [
        '360° Planar Movement, Combat & Dodge: Upgraded WASD/Arrow, Twin-Stick Gamepad, and Touch controls to full 360° floor movement with 360° dodge rolls, short Space tactical hops over ground hazards/riptides, circle-vs-solid wall sliding, and full 2D melee arcs, projectiles, minions, and obstacle-steering enemy AI.',
        'Isometric Cistern Reliquary & Rising Flood Mechanics: Converted Still Water Refraction Basins, bounded Riptide pools, Echo Pillars, Abyssal Core orbits, and Rising Flood hazards into true 2D floor arenas with perimeter tide surges and hop-dodgeable ground rings while preserving all saves, loot, Item Power, Quests, Gems, Brands, Triumphs, and Co-op Host Authority.'
      ]
    }
  },
  {
    version: '2.12.1',
    date: '2026-12-11',
    title: 'Adaptive Post-100 Guide, Fixed Chest/2H Slot Power Detection & Prominent Equipment Item Power Banner',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      changed: [
        'Prominent Item Power Display Above Equipment Slots: Added a bold golden Item Power banner directly above the paperdoll gear slots (showing total Item Power, Gear/Weapon/Prestige/Gem/Relic/Ring breakdown, and weakest-slot callout), plus per-slot Power badges on every equipped piece and a "2H Covered" indicator on Off-Hand when wielding a two-handed weapon.',
        'Adaptive Post-100 Endgame Directive & Live Checklist: Rewrote the Post-100 Directive and Endgame & Gear Guide to adapt dynamically to your real equipped slots, resistances, unspent Prestige points, lagging gear slot, specific next uncleared Pinnacle Boss, Gem Resonance, Seal Keys, and Cistern/Reliquary clears.'
      ],
      fixed: [
        'Fixed False Empty Chest & Off-Hand Detection: Fixed Item Power reading the wrong key for Chest armor (`armor`) and missing several two-handed weapon bases and ring slots 3–10, which previously caused the guide to claim equipped slots were empty.'
      ]
    }
  },
  {
    version: '2.12.0',
    date: '2026-12-11',
    title: 'Item Power & Endgame Spine, Terrain-Carved Spirit Wall Caves, FPS Proc Governor & Astrolabe SFX Fix',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Item Power & Destiny-Style Power Attenuation: Added a single authoritative Item Power score on every item card, the Character Sheet, and HUD, paired with Recommended Power and Rewards-up-to-Power tags across Depths, Pinnacles, Astrolabes, the Reliquary Ladder, and The Cistern Reliquary. Damage dealt and taken now scale smoothly by Player Power vs. Activity Power (including minions), replacing pure DPS softcaps as the primary endgame progression gate.',
        'Endgame Directive, Always-Visible Prestige Bar & Gear Guide: Added a crisp "Next / Why / Then" Endgame Directive card in the Hub and Character Sheet, an always-visible post-100 Prestige progress bar (Lv 100 · P#), an Endgame & Gear Guide tab inside the Quest Journal with an Activity Purpose Matrix and Gear Upgrade Rules of Thumb, advertised Pinnacle Boss Uniques, and 4 progression-spine quests including Torvald Ironjaw\'s Depth-30 Rare Weapon Reforge Lesson.'
      ],
      changed: [
        'Terrain-Integrated Spirit Wall Caves & Alcoves: Rebuilt Spirit Wall room generation to carve sealed ashlar stone caves and alcoves directly into room terrain (side cliff caves, recessed mid-vault alcoves, and upper grottos) with solid stone ceilings, rear masonry walls, walkable roofs, and recessed glowing cavern art so Spirit Walls can no longer be jumped over or bypassed.'
      ],
      fixed: [
        'FPS Optimization, Proc/VFX Throttle & Grey-Screen Canvas Protection: Added a dynamic frame-time governor that adaptively throttles cascading secondary procs, coalesces damage numbers, caps FX/projectiles with finite-coordinate sanitization, switches projectile trails to a fast path under heavy load, and wraps world rendering in a canvas-state guard so heavy proc storms can no longer drop frames or turn the screen grey.',
        'Astrolabe Initial Load Sound FX: Fixed combat sound effects occasionally starting silent when entering an Astrolabe (especially Elder Sanctum rolls) by exempting Astrolabes from Elder Sanctum hush muting and unlocking/resuming the Web Audio context cleanly on entry.'
      ]
    }
  },
  {
    version: '2.11.0',
    date: '2026-12-11',
    title: 'Cistern Reliquary Atmosphere, Staged Raid Score, Scripted Vista Beats & Boss Aura / Voice Lines',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Staged Cistern Reliquary Soundtrack Family & Shared 4-Note Brine Motif: Composed 11 bespoke Cistern tracks (Approach, Explore, Vista Swell, Boss Seal, Thalassar, Vespera & Nyx, Heart Phases 1–3, Wipe Drone, and Vault Aftermath) woven around a single recurring 4-note brine motif that shifts keys across Heart phases and resolves in the Vault of Echoes — with smooth 2–4s crossfades, hard cuts strictly on wipe, and real-time combat intensity scaling.',
        'Scripted Cistern Vista Camera Beats: Added four once-per-run architectural vista reveals across major raid transitions (Sluice Floodgate, Whispering Gallery, Collapsing Span, and The Heart Vault) featuring smooth camera pull-back and slight zoom-out, thin cinema letterbox bars, a sweeping Vista motif peak, and a single atmospheric whisper (skippable after 1.3s).',
        'Boss Voice Lines, Entry Stare & Combat Aura: Added rare, authored voice lines for Thalassar, Vespera & Nyx, and The Heart of the Cistern across engagement, pre-pull stalling, wrong orders, Breaker shatters, phase transitions, soft enrage, and wipes (synced across co-op), paired with a 2.0s Boss Pull Entry Stare (closing Stone Iris, confrontation camera pan, eye-flare aura, tension ostinato), idle pre-pull threats, heavy boss hit-stop, and sparing screen-edge brine/glass spray on heavy impacts.'
      ]
    }
  },
  {
    version: '2.10.0',
    date: '2026-12-11',
    title: 'Cistern Reliquary Combat, Streaming & Encounter Overhaul: Fixed Attenuation, Anti-Stun Hyper-Armor, Zero-Fade Wing Streaming & Compact Active Mechanics',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      changed: [
        'Fixed Cistern Boss Damage Attenuation: Under-target DPS now deals a full 100% raw damage (scale = 1.00) with the hidden 3–4% boss single-hit cap removed; over-target burst now scales through a smooth, monotonic soft ceiling (floor 0.40) over a fast-recovering 1.5s post-scale rolling window with generous 9–10% anti-one-shot valves, 100% unattenuated raid adds/trash, and live ATT % + recent/target readout on the bottom-right Cistern HUD chip.',
        'Raid Enemy Anti-Stun, Hyper-Armor & Knockback Immunity: Normal attacks never stun-lock or cancel Cistern enemy AI; true CC skills and parries apply a brief capped stagger (0.34–0.48s) followed by 3.5s stun immunity; Anchor Dredger, Salt-Veined Sentinel, Looking-Glass Husk, and all Cistern bosses ignore knockback; active telegraphs, casts, and Looking-Glass Husk gaze/lunge carry full hyper-armor; Frozen status remains for shatter/proc synergy without perma-freezing raid foes.',
        'Seamless Zero-Black-Fade Cistern Wing Streaming: Removed black fade curtains, hallway entry freezes, and hallway title banners when crossing open Cistern wings — gates now stream directly into the next wing with stitched previous-wing masonry, smooth camera glide, carried player velocity, continuous audio bed, walk-through open East gates, and an in-world Stone Iris seal on boss pulls (black fades reserved strictly for wipes and true death).',
        'Compacted Cistern Arenas & Active "True Bones" Encounter Rewrites: Tightened all Stage I–VI room widths to eliminate warehouse commutes, replaced Twins & Heart P2 AFK Still-Water parking and the 25% holder damage penalty with contested Refraction Basin Crystals (shatter via strikes or 1.2s [E] under Mirror Lance pressure for a 6.5s +35%/+30% Shatter Burst Window), shortened Stage V Mid-Span plates from 4.0s passive holds to 1.5s active Seal Breaks, and compacted Heart P3 Core Orbit to 780px.'
      ]
    }
  },
  {
    version: '2.9.0',
    date: '2026-12-11',
    title: 'The Cistern Reliquary Raid-Exclusive Overhaul: 6 Bespoke Enemies, Built Crypt Architecture & Multi-Form Raid Bosses',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        '6 Raid-Only Cistern Enemies (Exclusive Art, AI, Telegraphs & Death FX): Replaced every campaign enemy remap inside The Cistern Reliquary with dedicated pixel-art foes — Brine Cantor (rising pressurized water lanes, empty water burst), Looking-Glass Husk (gaze-frozen mirror humanoid that lunges when ignored, glass shatter), Anchor Dredger (armored diving juggernaut with chain-pull & brine shockwave slam), Echo Bell-Drone (aerial etched glass bell tethering bosses/elites with harmonic heal beams), Salt-Veined Sentinel (carved limestone statue awakening off chamber walls with crystalline cleaves), and Riptide Larva (bioluminescent brine floor-wyrm leaving brine trails) — plus bespoke basalt Echo Pillars and 3 distinct Phase-3 Abyssal Core shards.',
        'Built Crypt & Machine Stage Architecture: Eliminated floating platform-strip layouts across Stages I–VI, rebuilding every chamber with continuous solid ashlar stone terraces, recessed drainage culverts, vaulted stone aqueduct bridges, sunken brine basins, midground iron chains/cages/flood pipes, and chiaroscuro ceiling gloom.'
      ],
      changed: [
        'Raid-Legend Boss Art & True Phase Silhouette Transformations: Redrew Thalassar (taut floodgate chains & bulkhead armor plates visibly blown off across phases to expose his hydro-dynamo core), Vespera & Nyx (distinct asymmetrical lunar-silver and obsidian-prism silhouettes, live desynced mirror echoes, and Phase 3 fractured starburst halo), and The Heart of the Cistern (3 radically distinct forms — P1 Chained Cathedral Reliquary Cage, P2 Ruptured Weeping Abyssal Mass, and P3 Blazing Singularity orbited by 3 distinct architectural shards).'
      ]
    }
  },
  {
    version: '2.8.1',
    date: '2026-12-11',
    title: 'Single-Step Combo Input Fix, Proportional Attack-Speed Combos & Live Combo Pips',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Live Combo Step Pips: Displays sleek pixel combo pips beneath your hero while chaining attacks (1–5 electric-blue pips for Yamato, 1–3 gold pips for all other weapons) so every step and finisher is readable at a glance.'
      ],
      changed: [
        'Proportional Attack-Speed Combo Cadence (All Weapons): Removed the multi-fire per-frame while-loop and clamped idle cooldown decay to 0 so every tap advances strictly one combo step instead of dumping an entire string in one frame; attack speed scales swing speed proportionally up to a readable cadence floor while folding excess hyper-APS cleanly into hit damage (zero DPS loss).',
        'Sleek Yamato Setup Cuts (Hits 1–4): Trimmed Hits 1–4 down to compact, lower-alpha singular blue spatial cuts with zero screen shake or burst, reserving the full Judgment Cut End sphere, shockwave, and shake exclusively for Hit 5.'
      ]
    }
  },
  {
    version: '2.8.0',
    date: '2026-12-11',
    title: 'Yamato Electric-Blue 5-Hit Choreographed Combo, System-Unlocking Quests & 6-Chapter Cistern Raid Storyline',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Core System-Unlocking Quests: Added impactful progression quests that permanently unlock core game systems — "The Resonant Facets" (Legendary Gems & Resonance Vault), "The Sunken Ledger" (Broker Vaelis Sanctum Quartermaster NPC), "Keys to the Five Thrones" (All 5 Pinnacle Boss Gates), "Crown Beyond the Hundredth" (Prestige Base-Stat Allocator & Crest Hunt Ladder), and "Sparks of the Fractured Loom" (Weapon Brand Loom), with retroactive auto-unlock for veteran characters and Sandbox bypass.',
        '"The Drowned Architecture" — 6-Chapter Storytelling Questline Unlocking The Cistern Reliquary Raid: Added a dedicated Cistern Saga Chronicle tab in the Quest Journal spanning 6 deeply written sequential chapters with Scribe Lyra, Torvald Ironjaw, and the Reliquary Keeper that culminate in breaking the final seal to permanently unlock The Cistern Reliquary Raid.'
      ],
      changed: [
        'Yamato Electric-Blue Attack VFX & True 5-Hit Choreographed Combo: Restored Yamato’s attacks, blade aura, spatial slices, and Judgment Cut End to iconic electric/ice blue (while keeping Exotic rarity UI Mythic Magenta-Gold), removed the heavy burst from Hits 1–4, and choreographed 5 completely distinct weapon and slash animations (1: low quick-draw horizontal cut, 2: rising diagonal uppercut, 3: downward backhand cross-cut, 4: straight piercing lance-thrust, 5: Judgment Cut End sheath-click & shattered sapphire multi-slash sphere).'
      ]
    }
  },
  {
    version: '2.7.0',
    date: '2026-12-11',
    title: 'Yamato 5-Hit Combo & Mythic Exotic Styling, Full Quest System, Expanded Soul Form, 6 Greaves + Armor Sets & Complete Cistern Raid Machine',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Full Quest System & Journal UI: Added a def-driven Quest Journal (Active, Ready to Claim, Weekly Board, Completed) with HUD ready-count badge, inline Dry Harbor vendor turn-in banners (Ironjaw, Scribe Lyra, Orin, Reliquary), Campaign Acts, Apex Bounties, Mythic Discoveries (Yamato & 6th Cistern Symbol), Cistern Raid Contracts, and a 3-contract rotating Weekly Board paying meaningful rewards (Skill Points, Brand Flux, Exalted Orbs, Reliquary Seal Keys, permanent -25% Forge discount).',
        'Expanded Soul Form Mechanics: Added phaseable Spirit Barrier Walls protecting Soul Caches across dungeon rooms, a Soul Sever attack in Soul Form [R] that shatters boss Ethereal Veils / Spirit Shields and applies 10s +35% vulnerability, and Ethereal Veil boss phases.',
        '6 Greaves Bases + Bespoke Pixel Icons & Connected 6-Archetype Base Armor Sets: Added Templar Gilded Greaves and Mirage Weave Greaves (6 total Greaves bases with unique inventory & ground-drop pixel sprites) and connected 2pc/4pc/5pc Base Armor Set Bonuses across Helm, Chest, Gloves, Greaves, and Boots.',
        'Complete Cistern Raid "One Enormous Machine" Vision: Added the hidden 6th Secret Symbol (Severed Mirror — discovered in Stage III via Soul Form and attuned at Stage VI), Raid-Wide Continuity across encounters, optional Mastery Challenges (+Brand Flux), Stage II Warden 3-chain/3-state recoverable failure, Stage III genuine vs deceptive mirror reflections & hostile statue eyes, Stage V Counterweight Cage lever & gaze-frozen Anchor Mirror Husks, and Stage VI Heart 3-Form core mutations, Soul-Severable Veil, and 1.8s silence beat.'
      ],
      changed: [
        'Yamato Buff, 5-Hit Dimensional Combo & Distinct Exotic Rarity Color: Buffed Yamato scaling to 4,000+ damage at Lv 100 (+10), upgraded attacks to a 5-hit combo (4 varied singular spatial slices culminating in a multi-slash Judgment Cut End sphere on Hit 5), and changed Exotic rarity styling from blue to unmistakable Mythic Magenta-Rose & Gold (#ff5cd6 / #ffd166).'
      ],
      fixed: [
        'Cistern Stage IV Bounded Pool Hitboxes & Bidirectional Linked Doors: Bounded Riptide and Still Water pools strictly in both width and vertical height so jumping/ledges cleanly avoid Riptide instability, and linked Manifested Resonant Doors bidirectionally so leaving an encounter returns directly to the exact host room and doorway coordinates.'
      ]
    }
  },
  {
    version: '2.6.0',
    date: '2026-12-11',
    title: 'Exotic Katana YAMATO, Choreographed Melee Combos, Draft Skip Weighting, Gunblade Recoil Cap & Cistern Raid Architecture/Heart Overhaul',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Secret Exotic Katana — YAMATO (Rarity 5 Exotic): Adaptive-scaling mythic katana (Lv 1 → Lv 100(P)) with custom pixel-art blade/icon, spatial unsheathe SFX, Judgment Cut (Hits 1–2) & Judgment Cut End (Hit 3) dimensional fracture slashes, a hidden post-Cistern questline ("The Severed Horizon" at Torvald Ironjaw), and instant Sandbox access in both the Sandbox banner and Uniques & Exotics Grid.',
        'Draft Skip Weighting & Scribe Lyra Reset: Skipping a Draft lowers the roll weight of all offered boons (100% → 45% → 15% → Banished at 3 skips), with a free "Reset Skipped Draft Odds" service on Scribe Lyra in Dry Harbor.',
        'Cistern Raid Monumental Silhouettes & Heart of the Cistern 3-Form Beats: Added towering cathedral statues, iron floodgate god-mask, whispering stone relief nave, mirror monoliths, hanging cages over the void, and a closing ribbed bone-and-salt Heart dome, plus recoverable Stage I Gate mistakes and scripted multi-second Heart phase transformation beats.'
      ],
      changed: [
        'Choreographed Melee Combos, Held Models & Skill VFX: Upgraded 3-step melee combos with forehand/reverse-crescent/overhead animations, aligned held weapon and armor sprites to match inventory pixel icons, and sharpened slash crescents, feathered broadhead arrows, lightning arcs, and shockwave rings.',
        'Gunblade Self-Knockback Cap & Rarer Chase Unique Jewels: Capped single-cast and rolling Gunblade recoil so rapid shots and skills never fling you uncontrollably backward, and tightened Unique Skill Web Jewel drop rates and chase-jewel weights so top-end jewels feel genuinely rare.'
      ]
    }
  },
  {
    version: '2.5.0',
    date: '2026-12-11',
    title: 'Ascendancy Apex Overhaul, Primary Attack Supports, Universal Cross-Platform Picker, Gunblade Expansion & Co-op/Rendering Fixes',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        '18 Unique Ascendancy Apex Mechanics: Every subclass across all 6 classes now possesses an exclusive game-changing Apex mechanic — Titan Warcry Shockwave Stun, Juggernaut Unyielding Counter-Quake, Battlemaster Blade Tempest, Deadeye Ricochet Marks, Pathfinder Alchemical Catalyst, Windwarden Zephyr Tailwind, Chronomancer Temporal Echo, Pyromancer Living Inferno, Voidcaller Singularity Collapse, Necrolord Soul Harvest, Archon Sacred Resonance, Plaguebringer Pandemic Burst, Shadowstalker Shadow Clone Ambush, Nightblade Crimson Hemorrhage, Trickster Mirror Blink, Gunbreaker Detonation Shells, Spellslinger Mystic Cartridge, and Railgunner Gauss Overpenetration.',
        'Basic / Primary Attack Support Sockets: Socket up to 6 Support Gems directly into your Primary Attack on the Skill Bench (with dynamic weapon tag matching and Gleaner Linker Prism expansion) to add Extra Projectiles, Chain, Pierce, AoE, Elemental Damage, and Ailments to basic weapon swings and shots.',
        'Gunblade Expansion: Added 4 new Gunblade skills, 4 new Gunblade & Ammo uniques, dedicated Gunblade Skill Web nodes, 4 Gunblade Draft Boons, and bespoke pixel ground-drop icons for all Gunblade & Ammo bases.',
        'Universal Cross-Platform Categorized Picker Modal: Replaced every native <select> dropdown in the game with a keyboard-, mouse-, and Xbox/controller-friendly categorized grid modal with instant search, LB/RB tab switching, and Clear/Unsocket buttons.',
        'Greaves Forge Tab & Bases: Added Shadow-Mesh Greaves, Astral Silk Cuisses, and Vanguard Brigandine Greaves alongside Torvald Ironjaw\'s new dedicated Greaves tab, plus boots-exclusive flat Move Speed and Jump Height stats.'
      ],
      changed: [
        '4-Column Support Gem Shop & Tabbed Essence/Aura Bench: Rebuilt both Support Gem shops into compact 4-column grids and redesigned the Essence/Aura modal with an Essence Pool reservation bar, clean category tabs, and 5-slot Aura Support pickers.',
        'Combat Combos, Bow Draw Animation & Cleaner VFX: Added 3-step weapon combo cadences with distinct animations, smooth Bow string pull-back visuals, crisp non-blocking Cast-On triggers without popup spam, and slightly eased Cistern Raid boss attenuation paired with player-level/stat-aware enemy damage scaling.'
      ],
      fixed: [
        'Full-Screen Grey Render & Sprite Fallback Fix: Guarded canvas filter transforms and isolated dynamic offscreen canvas blits so sprites never disappear or turn the screen grey.',
        'Ground Drop Icons for Gunblades & Ammo: Fixed ground loot rendering falling back to generic icons for Gunblade weapons and Ammo off-hands.',
        'Co-op Late-Join Map Seed & Raid 1-HP Sync Fix: Synchronized room generation seeds when party members join an active dungeon mid-run, and ensured raid enemies cleanly die at 0 HP on non-host clients.'
      ]
    }
  },
  {
    version: '2.4.0',
    date: '2026-12-10',
    title: 'Dynamic Cistern Vaults, Interconnected Raid Rooms & Multi-Asset Trading',
    saveSchema: '1.8.0',
    coopProtocol: '2.3.0',
    changes: {
      added: [
        'Dynamic Cistern Secret Vaults: Every raid secret vault now rolls a seeded multi-phase encounter (Vault Guardian Trial, Timed Rune Relay, Cipher Chimes, or Sunken Relic Sigil) with guaranteed Uniques/Brands/Legendary Gems/Set Pieces, Brand Flux, and a stacking Cistern Vault Blessing (+8% Move Speed, +10% Damage, +15% Rarity Luck per opened vault).',
        'Interconnected Persistent Raid Rooms: Every Cistern Reliquary room is bidirectionally linked like depth special rooms — backtrack freely all the way to Stage 1 Drowned Gate while cleared chambers stay cleared and safe.',
        'Dynamic Next-Encounter Door Spawning: Completing a raid encounter manifests the next encounter\'s Resonant Gate in a random previously visited room (tracked on the Raid Room Chain HUD and guided by purple Echo Resonance compass glows on connecting doors).',
        'Expanded Player-to-Player Trading: Trade Weapon Brands (veiled & attuned), Skill Web Jewels, Legendary Gems, Set Pieces, and Brand Flux alongside Gear and Gold — complete with server-validated atomic swaps, market value appraisals, rip-off detection, and click-to-inspect stat cards.'
      ],
      changed: [
        'Global Damage Attenuation tuned to 0.6 across the game.',
        'Cistern Raid Boss Attenuation toned down to a balanced midpoint between v2.2.0 and v2.3.0 (higher target DPS windows, gentler exponent 0.56, raised 0.25 attenuation floor, and lower raid boss HP multipliers).'
      ]
    }
  },
  {
    version: '2.3.0',
    date: '2026-12-10',
    title: 'Gunblade Class, Complete 15-Race Rework, Pit-of-Heresy-Scale Cistern Raid Overhaul, Raid Chase Uniques & Co-op Sync Fixes',
    saveSchema: '1.8.0',
    coopProtocol: '2.2.0',
    changes: {
      added: [
        '6th Playable Class — Gunblade: Master the Chamber-to-Fire combat loop with Blade Form and Gun Form stances, 3 Gunblade weapon bases (Pistolblade, Rifleblade, Shotgunblade), 3 Ammo Off-Hands, the Gunbreaker Belt, 4 Gunblade skills (Trigger Slash, Recoil Vault, Salvo Overdrive, Caliber Execution), 4 Gunblade/Ammo Uniques (including 1-handed Shotgunblade override), a dedicated Skill Web origin with Revolver-Bayonet crest, 3 Ascendancies, 2 Keystones, bespoke pixel sprites, and a Sandbox Quick Tester build.',
        'Pit-of-Heresy-Scale Multi-Segment Cistern Reliquary: Rebuilt all 6 raid stages into massive linked multi-screen zones (4,000–8,000px combat segments, 15,600px 3-span Stage 5 crossing, zoomed-out 0.74–0.80 raid camera) featuring evolving boss arenas, Secret Side Vaults, Stage 3 Entry Echo Memory Stele with persistent Stage II Recall HUD strip, Stage 4 West Still Water / East locked Twins / Side Reflection Wing Conduit / sunken floor, Stage 5 oscillating counterweight lifts + Brine Geysers + 4s Mid-Span Hold Plate, and Stage 6 dual Echo Pillar waves + 2,560px Core orbit (10s sync) + East Pedestal carry.',
        '5 Raid-Exclusive Chase Uniques & Major Raid Loot Overhaul: Added 5 exclusive Cistern Reliquary Chase Uniques (Floodgate Breacher, Abyssal Sovereign Blade, Prism Chorus Crown, Refraction Aegis, Heart of the Cistern), added Mid-Boss Spoils for Stage 2 Warden & Stage 4 Twins (+15 Brand Flux, +1 Exalted, +3,500g, 35% Chase Unique roll), and supercharged Vault of Echoes completion rewards (guaranteed Chase Unique [2 on Flawless], 2 Legendary Gems, guaranteed iLvl 100 Raid Set Piece, +60 Brand Flux, 1 Unattuned Weapon Brand, +3 Exalted, +12,000 Gold, +2 Seal Keys).'
      ],
      changed: [
        'Complete 15-Race Rework: Rebalanced all 5 starting races, 6 unlockable races, and 4 Pinnacle Bloodlines with distinct, endgame-viable synergies across Brand Power, Chamber Gain, Armor/Elem Penetration, Double-Hit, AoE, Aura Effect, and Minion Scaling.',
        'Outdoor Depth Attenuation & Raid Tuning: Eased outdoor depth damage attenuation (DEPTH_DMG_GLOBAL 0.5 → 0.8) so deep endgame builds feel stronger outside raids, while Cistern Raid bosses retain hardened adaptive attenuation and elevated multi-phase health pools.'
      ],
      fixed: [
        'Co-op Cistern Raid Desync Fixes: Eliminated host/client raid drift using deterministic seeded symbol sequences, segment-scoped zone IDs, Echo Pillar metadata in enemy state snapshots, and authoritative raid:stage_start / raid:zone_update broadcasts covering segments, pillars, symbol relics, arena phases, conduits, side keys, and dunk counts.'
      ]
    }
  },
  {
    version: '2.2.0',
    date: '2026-12-10',
    title: 'Weapon Brands (Riven Forge), 5-Slot Auras & Lineage Supports, Complete Unique & VFX Overhaul, 6-Sector Skill Web & Co-op Refresh',
    saveSchema: '1.8.0',
    coopProtocol: '2.1.0',
    changes: {
      added: [
        'Weapon Brands (Riven Socket System): Unlocks after completing the 2nd Ascendancy Rite. Hunt the rare Flux Weaver Harbinger (custom animated prismatic-crystal enemy) and Endgame/Pinnacle/Reliquary/Raid bosses for Brand Flux and Unattuned Weapon Brands. Socket 1 Brand per weapon, attune to weapon-disposition-scaled positive/optional-downside rolls, and reroll with Keep vs. Accept comparison in the Brand Forge & Vault.',
        '5 Support Slots on Auras & 12 PoE2-Style Lineage Support Gems: Expanded every Aura to 5 support sockets and added 8 Active Skill Lineage Supports + 4 Aura Lineage Supports with golden badges that drop from endgame bosses.',
        '500+ Account-Wide Triumphs & 25 Cosmetic Titles (Client-Tracked): Expanded the Record Book to 518 balanced, achievable Triumphs and 15 new Cosmetic Titles; progress tracks 100% client-side and only syncs on completion to save WebSocket bandwidth.',
        'Cross-Mode Shared Stash & Upgraded Live Trade: Unified Campaign and Sandbox Shared Stash vaults (while keeping Spite, characters, and triumphs strictly isolated) and upgraded Trade with clickable stat inspection, comparison arrows, and fair-value appraisal.'
      ],
      changed: [
        'Complete Unique & Skill Visual Overhaul: Reworked all Uniques into build-defining powerhouses with bespoke visual procs (including screen-wide Prismatic Rainbow Light for Glassblade of the Lensmaker), upgraded every Active Skill visual with cast rune circles, lightning arcs, slash arcs, beams, and afterimages, and heavily buffed teleport/mobility skills.',
        'Additive Skill Damage & High-Depth Attenuation Rebalance: Changed % increased skill damage to add directly onto each skill’s base % multiplier; eased high-depth and Pinnacle boss damage attenuation so Depth 229+ and Pinnacle fights scale proportionally without crushing endgame builds.',
        '6-Sector Reorganized Skill Web & Summoner Stat Cleanup: Re-sorted the Skill Web into 6 clean, non-overlapping class sectors and replaced all dead minion-health/death stats with active Minion Damage, Attack Speed, Crit, and Essence stats.',
        'Prestige Item Requirements & Ironjaw Crafting: Prestige-level items (iLvl 100(P)) now require matching Prestige level to equip (purple Req Lv 100(P)), and Torvald Ironjaw now forges gear at your hero level or +1 higher (including Prestige).'
      ],
      fixed: [
        'Co-op Character Switch Full Refresh: Switching heroes, customizing appearance, changing titles, or swapping gear in Co-op now immediately refreshes sprite, weapon/armor visuals, name, class, race, level, prestige, and title across the entire party.',
        'Smart Dummy Rolling DPS & Console Popup Scrolling: Fixed Smart Dummies occasionally reporting cumulative total damage instead of rolling per-second DPS, and enabled controller Right-Stick and D-pad scrolling inside green popup menus.'
      ]
    }
  },
  {
    version: '2.1.0',
    date: '2026-12-09',
    title: 'The Reliquary of Echoes, Continuous 6-Stage Cistern Reliquary Raid, Triumphs & Titles, Overcrit, Smart Dummies & Comprehensive Balance Overhaul',
    saveSchema: '1.7.0',
    coopProtocol: '2.0.0',
    changes: {
      added: [
        'The Reliquary of Echoes (5-Boss Escalating Ladder): Unlock the Reliquary Gate with a Reliquary Seal Key (dropped by Pinnacles & Spire Wardens) to challenge 5 unique pixel-art raid bosses — Thalassar (Gate Warden), Vespera & Nyx (Twin Refractions), Malgorith (Sunken Bellringer), Ocularis (Weeping Choir), and The Heart of the Cistern — each granting an Exclusive Reliquary Relic, Legendary Gem, and Rare Set roll. Failing a Reliquary boss re-seals the gate until another Seal Key is spent.',
        'The Cistern Reliquary (Continuous 6-Stage Raid): Full 6-stage continuous raid (Drowned Gate floodwater & braziers → Thalassar & Echo Pillars → Whispering Gallery symbol memory → Vespera & Nyx Still Water shield break & Riptide Instability → Collapsing Span crumbling bridges & gaze-sensitive Mirror Husks → 3-phase Heart of the Cistern with 8s Orbiting Abyssal Cores & Core Relic sealing) culminating in the Vault of Echoes Loot & Triumph Check screen. Encounter Wipes cleanly reset the stage with 0 lives lost, distinct from True HP death (−1 Life).',
        'Account-Wide Triumphs Record Book (24 Feats) & 10 Equippable Cosmetic Titles: Track raid, reliquary, combat, endgame, and mastery feats account-wide with live canvas unlock toasts and equippable Cosmetic Titles displayed on Character Select, HUD, and Inventory.',
        'Smart Dummies, Full Character Stat Breakdown & Sandbox Big-Hit Debug: Raised Dummy DPS banners above damage numbers, added a live per-source Smart Dummy Damage Breakdown overlay in Dry Harbor ([B] toggle / [Y] reset), added a comprehensive Stats breakdown tab in Inventory showing every offensive, defensive, utility, and relic stat, and added a Sandbox-only Big-Hit Multiplier Debug readout.',
        'Crit-Specialist Overcrit & Covenant of the Brink Keystone: Thief, Ranger, Deadeye, Shadowstalker, Nightblade, Arbalest, and Battlemaster can now scale Crit Chance up to 250% for Tier 2 (!! orange, +40% crit mult) and Tier 3 (!!! crimson-gold, +75% crit mult) Overcrits (other classes capped at 85%). Added the Covenant of the Brink Skill Web Keystone (Always Low Life).'
      ],
      changed: [
        'Original Legendary Gem Names & Pixel Art: Renamed all 36 Legendary Gems to original dark-fantasy lore names and gave every gem a unique cached 24×24 pixel-art sprite across inventory, tooltips, and sockets.',
        'Comprehensive Multiplier & Scaling Balance Overhaul: Uncapped Miser’s Band at 0.001 Armor per 60 Gold; soft-capped and diminished dmgPer12Armor (30 Armor/1%, multi-source diminishing, +240% cap), attribute-scaling conversions, Armor-scaling skills, Support Gem MORE multipliers (≤2.2× linear, 3.2× ceiling), Crit Multiplier (+250% linear → +450% ceiling), and Double-Hit Chance (35% linear → 60% ceiling, 75% hit, no re-chain); raised offensive Aura costs with 3+ aura stacking diminishing returns; tuned CoC/CoA meters and gave Summons 1/20th CoC/CoA charge.',
        'Skill Rank Scaling & Set Piece Rarity: Skill Ranks above 1 now grant real scaling (+14% MORE damage, +1.5% Crit, +2% AoE per rank); Set Piece drops made ~5–8× rarer across Pinnacle, Spire, Depth 20+, and Rare mobs (salvage shards adjusted 8 → 2).'
      ],
      fixed: [
        'Phantom Spite Fix & Save Isolation: Eliminated phantom +3,000 Spite grants by removing partial-life-loss Spite payouts and enforcing strict Sandbox/Live save isolation.',
        'Linker Prism & Buckler Fixes: Fixed Linker Prisms to expand support sockets on all 5 skill slots (including empty slots), crafted bespoke pixel-art sprites for all 4 base and 4 unique Bucklers (icons, ground drops, held sprites), and repaired invalid Quick Tester buckler base IDs.'
      ]
    }
  },
  {
    version: '2.0.0',
    date: '2026-12-08',
    title: 'Legendary Gems & Resonance, Buckler Parry vs. Shield Guard, Major Combat & Recovery Overhaul, Mobile Touch Flicks & WebSocket 2.0',
    saveSchema: '1.6.0',
    coopProtocol: '2.0.0',
    changes: {
      added: [
        '36 Legendary Gems & Resonance System: Added 36 distinct Legendary Gems (12× 1★, 12× 2★, 12× 5★ with 2/5–5/5 star quality rolls), 6 gear gem sockets, Diablo Immortal–style Rank 1–10 upgrades using Gem Power + duplicate copies, star quality upgrades, salvage-to-GP, Resonance stat scaling (+1% gear base stats per 20 Resonance), and active offensive/defensive combat procs with internal cooldowns.',
        'Buckler Off-Hand Base & 4 Unique Bucklers: Separated Parry and Guard by equipment — Bucklers (4 base tiers + Mirror Targe, Warden’s Riposte, Quicksilver Parrier, Sunglass Rondache) unlock Active Parry & projectile reflection, while Shields unlock Active Guard (70% DR + bash stagger).',
        'Perfect Dodge & Last Stand: Dodging through an enemy projectile or melee wind-up grants Perfect Dodge (+25% Move Speed, +15% Damage for 2.5s, 3s CD); taking lethal damage triggers Last Stand (survive at 1 HP + 1.2s invulnerability + 20% ES burst, 90s CD).',
        'Mobile Enhanced Touch Controls: Optional setting allowing left-thumbstick upward flicks to Jump & Double Jump and double-tapping the left thumbstick to Dodge Roll.',
        'Combat EHP Debug HUD: Toggleable live diagnostic overlay showing EHP, Phys/Elem/Chaos DR, Trauma, Grievous Wound, and leaky-bucket recovery rates.'
      ],
      changed: [
        'Major Combat, Scaling & Anti-One-Shot Overhaul: Smoothed late-game enemy damage growth past depth 18, added single-hit damage caps (38% normal / 44% deep & Astrolabe / 50% Pinnacle / 85% telegraphed Cataclysm), capped enemy penetration (38% Armor / 25% Elem), lifted Armor mitigation floor to 28%, sped up Energy Shield recharge (3.6s delay, 28%/s), and lengthened post-hit i-frames.',
        'Unified Recovery Caps & Boss Counterplay: Enforced rolling leaky-bucket recovery limits (20%/s leech, 20%/s regen, 32%/s soft cap, 42%/s hard cap), 40% instant + 60% HoT life flasks, Fight Trauma (up to 30% Max Life cap), and Grievous Wound on boss hits.',
        'Skill & Tester Balance: Added a 1.5s manual skill cooldown floor, diminishing returns on Armor/Strength scaling skills, buffed 6 underperforming skills (Blade Flurry, Cataclysm, Judgment Cleave, Supernova, Arcane Comet, Executioner’s Finale), toned two dominant supports, and upgraded Quick Class Testers with balanced life/res/defense kits, Buckler/Shield swaps, and starter Legendary Gems.',
        'Economy, Boss Exit & Trial of Penance Rules: Vendors now sell only Sprout Transmute and Sapphire Ascension orbs (higher orbs drop naturally at tightened rates); boss rooms seal portals/map/recall while the boss is alive and allow Recall once the boss is defeated; Trial of Penance is limited to 2 uses per Hardcore character with escalating gold cost and returns strictly to Dry Harbor.',
        'Softcore HUD Cleanup: Softcore heroes now display a dedicated SOFTCORE badge and hide the 3-Lives heart pips across HUD, Character Select, and Inventory.'
      ],
      fixed: [
        'WebSocket 2.0 Bandwidth & Security Overhaul: Added 60ms server-side message batching, 100ms client combat-hit coalescing, zone-scoped compact ground drop summaries with claimer-only validated item delivery, context-takeover zlib compression, strict server-side item/trade validation (5M gold cap, max 6 mods), per-IP socket & room limits, 4-minute idle disconnect, and token-bucket rate limiting.',
        'Save Integrity Protection & Mid-Run Checkpoints: Added raw backup preservation on load failure with visible HUD warnings so corrupted storage never silently overwrites saves, plus mid-run checkpoints on major boss/gem drops.',
        'Co-op Enemy IDs & Blacksmith Slot Filters: Prefixed enemy network IDs per peer to prevent collisions, guarded delayed trial callbacks with run tokens, and fixed Blacksmith main/off-hand slot filters.'
      ]
    }
  },
  {
    version: '1.9.0',
    date: '2026-12-08',
    title: 'Astrolabe Sanctum Endgame Hub, Softcore Mode, 11 Crafting Vows, Active Parry, Layered Combos, 15 Auras & 15 Races',
    saveSchema: '1.5.0',
    coopProtocol: '1.5.0',
    changes: {
      added: [
        'Astrolabe Sanctum (Endgame Hub): Dedicated walkable endgame hub reachable from Dry Harbor featuring the Astrolabe Map Device with live Co-op Shared Astrolabe Portals (party members enter your exact map together), all 5 Pinnacle Boss Key Doors, the Abyssal Spire Tower Gate, Shared Stash, and Endgame Merchant Vaelis.',
        'Softcore Character Mode: Choose Hardcore (3 Lives, full Spite on grave) or Softcore (infinite lives, respawn in Dry Harbor with gear intact, earning fractional Spite per kill — 0.005 normal / 0.025 rare / 0.10 boss — batched to WebSocket strictly every 10 Spite).',
        'Natural Corruption Orb Drops & 11 Crafting Vows (Omens): Orbs of Corruption now drop naturally, joined by 11 original Crafting Vows (Left/Right Hand & Twin Exaltation, Left/Right Hand Alchemy, Left/Right Hand Annulment, Left/Right Hand Erasure, Vow of Pruning, Vow of the Crux, and Vow of the Sanctified Seal) tracked with per-mod item levels.',
        'Active Parry & Guard Combat: Time [K], Canvas Right-Click, Controller Guard, or Touch Guard against telegraphed enemy wind-ups for a 0.35s Perfect Parry (0 damage, reflects projectiles at 180%, staggers melee attackers with Brittle+Sunder, restores 8% Life/ES, and trims CD to 0.5s) or a 0.30s Guard (65% damage reduction).',
        'Layered Skill Combos + 10 New Active Skills & 12 New Support Gems: Apply Brittle, Sundered, Marked, and Primed enemy states with primers and detonate them with finishers across 10 new skills and 12 new supports (including Fork, Returning Projectiles, Impale, Detonate, and Execute).',
        '15 Auras with Subtle Visuals & Co-op Party Sharing: Added 5 new Auras (total 15), gave every single aura a subtle bespoke canvas visual on local and remote heroes, and synced active party auras across co-op allies in the same zone.',
        '15 Playable Races (10 Starter + 5 Pinnacle-Boss-Locked): Added 4 new starter bloodlines plus 5 account-wide Pinnacle-Boss-unlocked races (Ashdrake, Star-Moth, Voidspawn, Chime-Wraith, and Sol-Archon).'
      ],
      changed: [
        'Expansive 5-Stage Campaign Acts: Expanded all 7 Acts to 5 distinct stages + Act Finale Boss with a Stage 3 Mid-Act Vanguard Mini-Boss awarding guaranteed Rare loot and a Draft reward.',
        'Curated Secret Room Boons: Secret Alcove Boon lecterns now offer 3–4 random uncapped boons (still ignoring level locks) instead of listing every boon in the game.',
        'Ironjaw Full Masterwork Armory: Torvald Ironjaw can now forge every weapon type, armor slot (Helm, Chest, Gloves, Boots, Off-Hand), belt, ring, and amulet base in the game.',
        'Expanded & Spaced Skill Web: Added 84 new outer frontier nodes with 1.22× layout expansion and 44px minimum node spacing for clean readability.',
        'Unique Item-Level Scaling: Higher-iLvl Uniques now scale their stats and modifiers smoothly upward while keeping their original level requirement (req).'
      ]
    }
  },
  {
    version: '1.8.0',
    date: '2026-12-07',
    title: 'Co-op Sync Overhaul, +1–+10 Gear Enhancement, Trial of Penance, Drag-to-Socket Runes & Combat Balance',
    saveSchema: '1.4.0',
    coopProtocol: '1.4.0',
    changes: {
      added: [
        'Item Enhancement (+1 to +10): Upgrade any weapon, armor, belt, ring, or amulet at the Blacksmith (or item popover in Dry Harbor) up to +10, appending +N to its name and scaling base damage, defenses, implicits, and affixes.',
        'Trial of Penance (+1 Life Recovery): Defy fate from the Altar of Spite or Death screen to challenge the scaled Penance Warden in a dedicated arena and reclaim a lost Life (once per character).',
        'Bleed Out Option While Downed: Downed players in co-op can now choose to Bleed Out immediately via [X] or clicking the HUD prompt.',
        'Bag Multi-Select Drop & Stash Auto-Sort: Select multiple bag items at once to drop together, and sort your Stash cleanly by item type with one click.',
        'Flat Elemental Damage on Weapons: Weapons can now roll flat Fire, Frost, Lightning, Poison, and Void added damage prefixes.',
        'Draggable Rune Slotting & Overwriting: Drag or tap-to-slot Runes directly onto socketed gear just like Forge Orbs, with full support for overwriting existing runes in full sockets.'
      ],
      changed: [
        'Support Gem Dropdown Menus: Replaced cramped support socket button grids with clean native dropdown selectors.',
        'Weapon-Appropriate Affix Pools: Separated melee, bow, crossbow, and sceptre affix pools so melee weapons never roll projectile stats and ranged weapons never roll melee stats.',
        'Active Frozen Bosses & Freeze Diminishing Returns: Bosses can still receive Chilled/Frozen debuffs for shatter/status procs while continuing to move and attack (28% slow while Frozen), and thawed enemies stack Freeze resistance each thaw.',
        'Thorns & Defense Penetration Rebalance: Reduced all Thorns scaling by 25%, and made enemy Precision, Armor Penetration, and Elemental Penetration scale faster against late-game defenses.',
        'Decluttered Run HUD: Compacted top bars and moved contextual status indicators into clean bottom-center chips with zero overlap.',
        'Exclusive Secret Side Room Choices: Players entering an Alcove Side Room enter a private instance hidden from the main chamber and can claim strictly ONE of the three offerings.'
      ],
      fixed: [
        'Complete Co-op Sync Overhaul: Deterministic seeded platforms, gates, doors, traps, chests, and secret doors across all players; full enemy sprite/boss visual metadata sync; eliminated ghost/dead enemies; prevented duplicate boss spawns on co-op teleport; synced shared ground drops and auto-cleared ground loot when all players leave a room (including Dry Harbor).',
        'Co-op Downed Physics & Live Simulation: Downed players (host or guest) never pause/freeze the world, enemies, or projectiles; downed bodies land on the nearest standable platform instead of falling into walls; DoTs and chill timers clear cleanly on down/revive.',
        'All Active Skills Audited & Fixed: Repaired Shatter Shards and 5 other projectile skills so every skill fires, splits, chills, and detonates properly.',
        'Full Summon Hit & Kill Proc Inheritance: Minion kills and hits now trigger on-kill/on-hit effects from weapons, armor, drafts, skill web, and sets.',
        'Slotted Rings, Skill Web Overlap, Level-Up Death Safety & Orin Typos: Fixed ring slot clicks/drags, resolved all overlapping Skill Web nodes with a repulsion pass, guarded level-up popups against death races, and fixed Orin Cartographer UI text.'
      ]
    }
  },
  {
    version: '1.7.0',
    date: '2026-12-07',
    title: '100 Summoner Skill Web Nodes, 5 Active Skill Slots, Rare Secret Side Rooms, Gold Refunds & Responsive Menus',
    saveSchema: '1.4.0',
    coopProtocol: '1.4.0',
    changes: {
      added: [
        '+100 Dedicated Summoner Skill Web Nodes: Added 16 Inner Summoner Sanctum nodes radiating directly off the Summoner origin for immediate Lv.1 builds, plus 72 Grand Necropolis Halo wheel nodes, 6 Summoner Jewel Sockets, and 6 Summoner Sovereign Keystones covering Minion Damage/Speed/Life/Crit, Max Minions, Marked Targets, Essence, Reservation Efficiency, Aura Effect, Energy Shield, Cast-On Triggers, and Spectral synergy.',
        '5 Active Skill Slots: Expanded active skill hotbars, support socket arrays, HUD slots, keybinds (Q/R/C/Z/H), controller bindings, mobile touch buttons (S1–S5), and automatic 1.4.0 save migration from 3 slots to 5.',
        'Rare Secret Side Rooms (Alcoves): Regular explore chambers can now spawn glowing side-room doorways leading into safe smaller chambers (Scriptorium of Choice, Gilded Relic Alcove, Alchemist’s Sanctum) with a Return Door back to your exact spot, Run Blessing shrines, Relic caches, and an interactive Targeted Boon Lectern letting you search, filter, and choose any specific Boon.'
      ],
      changed: [
        'Gold-Per-Point Refunding (Full Respec Removed): Removed the full Respec Web button and updated every individual Passive Skill Web node and Ascendancy node refund to cost Gold per point.',
        'Retire Grants Full Grave Spite: Retiring a hero on the character screen now awards their full Grave Value of Spite directly into your Spite total.',
        'Responsive Cross-Platform Menu Sizing: Scaled up menu typography, buttons, cards, Skill Web viewport, popovers, and 5-skill layouts across PC monitors, laptops, tablets, and mobile screens for comfortable access.'
      ]
    }
  },
  {
    version: '1.6.2',
    date: '2026-12-07',
    title: 'Multiplayer Live Inventory, Strict Act Order, Co-op Proximity AI, Summon Wall/Cast-On Fixes & Earned Essence Skills',
    saveSchema: '1.3.0',
    coopProtocol: '1.4.0',
    changes: {
      added: [
        'Active-Only Cast-On HUD Meters: Each Cast-On Meta Gem now displays its own compact pixel progress bar on the HUD exclusively when that specific Cast-On gem is activated, flashing bright white on trigger.',
        'Earned & Purchased Essence/Aura/Cast-On Unlocks: Essence Auras, Passive Minions, and Cast-On Meta Gems are now unlocked by purchasing them from the Dry Harbor Trainer, Scribe Lyra, or Essence UI (Shards + Gold) or earned from Campaign Bosses and Essence Wardens.'
      ],
      changed: [
        'Strict Sequential Act Progression & Same-Act Branching: Players must defeat each Act’s boss in order to unlock the next Act across World Map, Portal, Direct Depth Jump, and Co-op Teleport. Room exits never cross into other Acts while keeping 2–3 distinct non-linear pathways (Vaults, Gauntlets, Cursed Altars, Side Wings) within the current Act.',
        'Rebalanced Shard Economy & Skill Costs: Kept Tier 1 active skill and support costs unchanged while moderately increasing T2–T4 skill, T2–T3 support, and Essence Support shard costs and trimming excess shard drops across enemies, chests, room clears, puzzles, and salvaging.',
        'Summons Charge Cast-On Meters: Summon critical hits and summon-inflicted ailments (burn, chill, shock, wither/poison, laceration) now charge Cast-On Crit and Cast-On Ailment meters cleanly for both melee and ranged summons.'
      ],
      fixed: [
        'No Pause on Inventory in Multiplayer: Opening inventory or in-run overlays while in a multiplayer room no longer pauses simulation or freezes enemies for the party (solo play continues to pause cleanly).',
        'Co-op Enemy Proximity Pathing: Enemies now target the closest standing party member (ignoring downed players) with sticky hysteresis to eliminate target oscillation and erratic co-op pathing.',
        'Summons Blocked by Solid Walls: Enforced solid wall collision on summon movement and strict line-of-sight checks before summon target acquisition or melee/ranged attacks so minions cannot attack or phase through walls.'
      ]
    }
  },
  {
    version: '1.6.1',
    date: '2026-12-07',
    title: 'Co-op Reliability Hardening, Roll-Trigger Cooldowns, Harder Scaling & Clean Interactables',
    saveSchema: '1.3.0',
    coopProtocol: '1.4.0',
    changes: {
      changed: [
        'Trigger-on-Roll Cooldowns (6–8s): Added 6–8 second internal cooldowns to all dodge-roll and wall-jump trigger effects (Shadow Dance, Mirage Strike, Cinder Wraith set, Second Thought, Cinderwalkers, Glacial Slipstream, Thunderstep, Abyssal Acrobats, Cast on Evade roll-charge, and roll guaranteed-crit windows) and documented them on tooltips.',
        'Harder Enemy & Boss Scaling: Steepened enemy HP, damage, Precision (Lv.1 unchanged at 100), Ascendancy surge tiers, rarity elites, boss stats, attack cadence, and enemy-inflicted ailment severity so combat demands tighter dodging and build defenses.'
      ],
      fixed: [
        'Packet-Loss & Jitter Interpolation: Added adaptive jitter buffering, smooth exponential velocity decay, sequence-gap detection, and teleport-only snap thresholds so dropped or delayed WebSocket packets glide smoothly without visible snapping.',
        'Combat Event & Kill Deduplication: Replaced timestamp-collision event IDs with monotonic per-client sequences, added server-side event and kill deduplication, prevented guest double-kills, and ensured throttled urgent enemy HP deltas flush automatically.',
        'Complete Initial State & Auto-Reconnection: Enforced server-side full-before-delta zone snapshots (with full static metadata) for joining, zone-entering, and reconnecting players, plus automatic WebSocket reconnection with exponential backoff.',
        'Non-Overlapping Chests & Room Interactables: Added a shared surface-aware clearance registry across chests, shrines/reliquaries/vaults, Trial Altars, Rescue NPCs, Spirit Puzzles, gateways, and spawns so interactables never stack on top of each other.'
      ]
    }
  },
  {
    version: '1.6.0',
    date: '2026-12-07',
    title: 'WebSocket Bandwidth Overhaul: Delta Sync, Compression, 5 Hz Cadence & Metadata Caching',
    saveSchema: '1.3.0',
    coopProtocol: '1.4.0',
    changes: {
      added: [
        'WebSocket permessage-deflate Compression: Enabled tuned RFC 7692 zlib compression on the multiplayer WebSocket server (128-byte threshold, low-CPU level 3) so repetitive JSON payloads shrink dramatically over the wire.',
        'Zone-Scoped Broadcasts & Smooth 60 FPS Summon Interpolation: Combat actions, enemy updates, and movement ticks now route strictly to party members in the same zone, while remote players, enemies, and summons glide smoothly at 60 FPS via client-side interpolation.'
      ],
      changed: [
        'Strict Delta-Only Syncing: Players, summons, and enemies now diff against last-sent snapshots with integer/angle quantization and send ONLY changed fields (0 bytes transmitted while idle, solo in a room, or when nothing moved).',
        'Static Metadata Caching: Static/infrequently changing player profiles, summon archetypes, and enemy descriptors (names, affixes, modifiers, sprites, sizes, colors) are now sent once on join/spawn and cached instead of repeated every tick.',
        'Reduced Sync Cadence (20 Hz / 14 Hz → 5 Hz): Lowered steady player and enemy synchronization intervals to 5 Hz (200 ms) with immediate edge-triggered flushes on discrete state transitions (rolls, swings, stop/start, zone changes, and hits), decoupled from smooth 60 FPS rendering.'
      ]
    }
  },
  {
    version: '1.5.1',
    date: '2026-12-07',
    title: 'PC Mouse-Tracking Crosshair, Split Hub/Run HUD, Grounded Gateways & Wall-Slide Fix',
    saveSchema: '1.3.0',
    coopProtocol: '1.3.0',
    changes: {
      changed: [
        'PC Free-Tracking Mouse Crosshair: On PC (keyboard & mouse), the aim reticle now tracks directly on the real mouse cursor anywhere on screen instead of being rigidly tethered around the character.',
        'Dedicated Hub vs. Diving HUD: Split the canvas HUD cleanly between Dry Harbor (currencies, best depth, town warp bar) and active dives (flasks, skills, combat meters, zone progress, and minimap — removing Gold/Shards/Spite, Skill Pts [I], Momentum/Boons clutter, and confusing red penalty text from runs).'
      ],
      fixed: [
        'Gateway & Spawn Spike Safety Zones: Added an automatic hazard-free buffer around every room gateway and player spawn so spikes, wall briars, traps, and falling shards can never spawn on top of gates.',
        'Tall Wall Slide Teleport Glitch: Replaced the vertical-lift solid de-embed in player physics with Minimum-Translation-Vector (MTV) axis resolution and closed the bottom 3px wall collision gap so sliding to the bottom of a tall wall never teleports you to the top.',
        'Floating Gateways: Grounded every room exit strictly onto the floor, a solid ledge, or a locked immovable landing platform so gateways never spawn hovering in mid-air or lose their floor to moving platforms.'
      ]
    }
  },
  {
    version: '1.5.0',
    date: '2026-12-07',
    title: 'Unique Pinnacle Bosses, Overhauled Enemies, Biome Shrubbery, Pixel Maps & Mobile Lock-On Fire',
    saveSchema: '1.3.0',
    coopProtocol: '1.3.0',
    changes: {
      added: [
        'Grounded Biome Shrubbery & Surface Props: Added deterministic pixel-art ground foliage and biome props across all 7 Rains and Dry Harbor (calcified brambles, crystalline ferns, ink reeds, dripping wax shrines, rusted pipe vents, pale cypress shrubs, emerald cistern rushes, and harbor crates/barrels).',
        'Live Pinnacle Boss Portrait Previews: Each Pinnacle Boss card in the Endgame Atlas now renders a crisp pixel-art portrait preview of that boss’s unique silhouette.'
      ],
      changed: [
        '5 Radically Unique Pinnacle Boss Designs: Fixed the ID-matching bug that made all 5 Pinnacle Bosses share one sprite, and redesigned each with bespoke sizes and creative Calamity-style silhouettes — Vaelor (Colossal Molten Furnace-Dragon), Nyxara (Stained-Glass Cosmic Moth-Seraph), Malakor (Eldritch Brain-Skull Kraken with detached clawed hands), Vexarion (Haunted Cathedral Bell-Titan), and Aurelius (Grand Celestial Sun-Orrery Archon).',
        'Elevated All 24 Enemy Archetypes: Rebuilt every enemy at higher 60×60–72×72 pixel density with 3-frame animations, larger readable silhouettes, and 6 completely distinct elemental spellcasters.',
        'Pixel-Art Flasks, Astrolabes & Pinnacle Keys: Overhauled all 10 flask types with unique pixel-art glass bottle designs across inventory, ground drops, and HUD flask slots, plus matching pixel-art Astrolabe and Pinnacle Key icons.',
        'Pixel-Art Interactive World Atlas, Zone Sub-Maps & Minimap: Upgraded the in-run Fog-of-War minimap, World Atlas continent, biome landmarks, Zone Sub-Map POIs, co-op party pins, and Ascendancy Rite cards to unified crisp pixel cartography.'
      ],
      fixed: [
        'Grounded Parallax Trees & Backdrops: Anchored all biome background trees, spires, and structures firmly into layered terrain ridges so nothing floats above the floor.',
        'Mobile Lock-On Firing: Holding or tapping the right Aim-Attack pad while locked onto an enemy now continuously fires directly at the locked target instead of breaking lock-on aim, with golden "HOLD TO FIRE" visual feedback.',
        'Tucked Somersault Roll Animation & Character Select Framing: Replaced the foot-anchored windmilling roll with a center-anchored tucked somersault roll with speed afterimages, and fixed Character Select preview canvas scaling so heroes stand crisply centered on the stone dais.'
      ]
    }
  },
  {
    version: '1.4.0',
    date: '2026-12-07',
    title: 'Full Terraria & Calamity-Grade Pixel-Art Graphical Overhaul',
    saveSchema: '1.3.0',
    coopProtocol: '1.3.0',
    changes: {
      added: [
        'Procedural Pixel-Art Raster Engine: Introduced a dedicated nearest-neighbor pixel-art renderer with hue-shifted 5-tone shading ramps, 2x2 Bayer dithering, crisp 1px dark-ink auto-outlines, bevel highlights, and high-FPS offscreen sprite caching rendered at 4x pixel density.',
        'Multi-Layer Articulated Pinnacle Bosses: Rebuilt all 5 Pinnacle Bosses (Vaelor, Nyxara, Malakor, Vexarion, and Aurelius) with high-detail pixel-art anatomy, independently animated molten/crystalline/skeletal wings, eldritch tentacles, spinning astrolabe cog halos, glowing cores, and colossal boss weapons.'
      ],
      changed: [
        'Heroes, Held Weapons & Character Preview: Replaced blocky rectangle heroes with detailed pixel-art sprites featuring distinct armor archetypes, all 5 class belts, race traits, 20 hairstyles, 18 face details, 7 back mantles/wings, directional pixel-art weapons, and a crisp stone-dais character preview.',
        'All 24 Enemy Archetypes, 8 Hub NPCs & 6 Minions: Replaced all smooth vector enemies and boxy NPCs/summons with high-density pixel-art creatures (including toxic sludges, floating brain-eye horrors, winged valkyries, golems, reapers, and spellcasters), detailed hub townsfolk, and custom summoner minions.',
        'Pixel-Art Equipment Icons & Ground Drops: Rebuilt every base and unique weapon, armor, belt, ring, amulet, flask, and ground loot drop icon with crisp pixel-art bevels, glowing energy edges, and runic gems.',
        'Consistent Room Masonry, Parallax Backdrops & World Props: Upgraded room floors, platforms, walls, biome parallax silhouettes, chests, shrines, trial obelisks, zone gateways, and Dry Harbor Hub altars/mirrors to unified crisp pixel art.'
      ]
    }
  },
  {
    version: '1.3.1',
    date: '2026-12-07',
    title: 'Draggable 1-Box Forge Orbs & Decluttered Item HUD',
    saveSchema: '1.3.0',
    coopProtocol: '1.3.0',
    changes: {
      added: [
        '1-Box Draggable Forge Orbs: All 12 Forge Orbs (Sprout Transmute, Sapphire Ascension, Gilded Sovereign, Verdant/Cobalt/Exalted/Apex Augments, Reforge Stone, Orb of Annulment, Fracturing Seal, Orb of Corruption, and Linker Prism) now appear as compact 1-box pixel-art currency tiles with distinct custom designs.',
        'Drag-and-Drop & Tap-to-Apply Crafting: Drag any Forge Orb directly onto bag items, equipped gear, rings, or flasks (or tap/click an orb, then tap/click a glowing valid item — hold Shift on PC to chain-craft).',
        'Compact Targeted Affix Picker: Dropping an Orb of Annulment or Fracturing Seal onto gear with multiple unlocked affixes opens a clean targeted affix selector.'
      ],
      changed: [
        'Decluttered Item Details HUD: Removed the wall of crafting buttons from the item inspection popover so gear tooltips stay compact and readable.'
      ]
    }
  },
  {
    version: '1.3.0',
    date: '2026-12-07',
    title: 'Crossbow Reload Mechanics, Full Thief & Sandbox Integration & Room Pixel-Art Overhaul',
    saveSchema: '1.3.0',
    coopProtocol: '1.3.0',
    changes: {
      added: [
        'Crossbow Magazine & Reload System: Hand Crossbows (6 bolts), Heavy Arbalests (2 piercing bolts), and Clockwork Repeaters (10 twin bolts) now reload automatically when empty or manually via [X] / Controller D-pad Up / Touch ↻ Load, featuring live HUD bolt pips, an overhead reload bar, and mechanical ratchet audio.',
        'Reload Speed Scaling: Crossbow reload speed scales from BOTH dedicated +% Reload Speed modifiers (gear affixes, Shadow-Blade Belt, Thief passive, Skill Web, Arbalest & Deadeye Ascendancies, and Draft Boons including the new Clockwork Winch boon) AND Attack Speed (haste).',
        'Full Thief & Class Belt Sandbox Integration: Added Thief (Nightblade / Arbalest) to Quick Class Testers and Sandbox default roster, added a 1-click Equip Arbalest Crossbow Kit button, upgraded Sandbox Rare Kits to equip all 5 Class Belts, and expanded Sandbox Live Stats with Evasion vs Precision, Phys DR %, Energy Shield, and Crossbow Reload metrics.'
      ],
      changed: [
        'Substantial Crossbow Damage Buff: Roughly doubled base and Unique Crossbow damage to reward tactical reloading, and wired signature passives for Tidebreaker Sabre, Bastion Arbalest, Clockwork Barrage, and Skycleaver Ballista.',
        'Room & Dry Harbor Hub Pixel-Art Consistency Overhaul: Upgraded room flagstones, brick courses, walls, fluted pillars, platform decks, gilded treasure chests, secret shrines, trial obelisks, and all Dry Harbor Hub stalls, canopies, doors, and altars with crisp dark-ink outlines and multi-tone beveled pixel shading matching heroes, enemies, and items.'
      ],
      fixed: [
        'Eliminated chestplate model fallbacks on Thief weapons, Crossbows, and Class Belts by preserving weapon kinds, two-hand flags, sizes, and implicits across all EXTRA_ITEM_BASES and adding bespoke pixel SVG icons for every Thief Unique.',
        'Registered all missing Unique modifier keys in ALL_MODS so Thief and expansion Uniques roll and display cleanly with zero blank lines.',
        'Fixed Thief origin glyph on the Skill Web ("T"), Co-op party presence class sync, and Warden Kaelen retraining copy.'
      ]
    }
  },
  {
    version: '1.2.0',
    date: '2026-12-07',
    title: 'Local Defense Math, Player Status Effects, Class Belts & Visual Overhaul',
    saveSchema: '1.2.0',
    coopProtocol: '1.2.0',
    changes: {
      added: [
        'Enemy-inflicted status effects on the player (Poison, Bleed, Burn, Chill, Shock, Wither, Corrupt) with live animated HUD health bar transformations (green poison bubbles, dark crimson bleed drips, fiery orange burn flames, icy frost glints, electric shock arcs, void tendrils, corruption pulses) plus explicit status tags and cleansing flask support.',
        'Five distinct Class Belt variants (Ironclad Warbelt, Gale-Leather Bandolier, Astral Silk Sash, Ossuary Soul-Cincture, Shadow-Blade Utility Belt) with bespoke global implicits, affix pools, pixel models, and class-matched starter gear.',
        'Expanded Character Customization with 6 new hairstyles (Samurai, Wild Mane, Valkyrie, Cultist, Ronin Hat, Flame Locks), 6 new facial details (Visor, Oni Mask, Mini Horns, Astral Tattoos, Plague Beak, Flame Eye), 7 Back Mantles/Wings, 6 Ambient Auras, and 12 Armor Trim colors.'
      ],
      changed: [
        'Local vs. Global Defense Overhaul: all Armor, Evasion, and Energy Shield flat and % rolls on armor pieces now apply strictly locally to that piece; global defense scaling comes exclusively from Rings, Amulets, Belts, the Skill Web, Ascendancies, Spite Web, Drafts, and Runes.',
        'Evasion & Physical-Only Armor Math: Evasion Rating ((flat) × (1 + %)) is weighed directly against scaling enemy Precision (Lv.1 = 100 Precision; 200 Evasion = 50% evade chance), while Armor DR applies strictly to Physical damage only and never mitigates Elemental or Chaos hits.',
        'Comprehensive pixel-art graphical overhaul across all item models, Thief weapons, Class Belts, Hero armors, Enemies, and Pinnacle Bosses with crisp dark outlines, multi-tone shading, specular highlights, and orbiting phase runes.'
      ]
    }
  },
  {
    version: '1.1.0',
    date: '2026-12-07',
    title: 'Thief Class, Co-op Overhaul, Tiered Crafting & Controls Expansion',
    saveSchema: '1.1.0',
    coopProtocol: '1.1.0',
    changes: {
      added: [
        'New Thief class with 3 Ascendancies, Daggers, Scimitars, Crossbows, 14 new Active Skills, 10 Support Gems, 16 Uniques, and 12 new regional enemies.',
        'Expanded the Skill Web by over 220 interconnected outer nodes across all archetypes.',
        'Co-op Downed/Revive state & Party Wipe life-loss rule, synced Co-op Summons, distinct Party Member colors on the map, and 3.0s Channeled Friend Teleport across any depth.',
        'Rarity-locked Crafting Currencies: Sprout Transmute (Grey→Green), Sapphire Ascension (Green→Blue), Gilded Sovereign (Blue→Yellow), plus strictly rarity-matched Augment Orbs.',
        'Side-by-side Item Compare modal, Keyboard & Controller remapping, Controller Cursor Speed slider, draggable Touch Layout Editor, single-character JSON Export/Import, Cash App Support page, and Basic + 8-chapter Advanced Tutorial.'
      ],
      changed: [
        'Evasion Rating overhaul: all % Evasion modifiers now multiply flat Evasion Rating cleanly.',
        'Rebalanced Drafts with level-gated tiers, 20+ new drafts, 1-stack buff caps, and auto-chaining pending draft selection.',
        'Rescaled Altar of Spite costs, closed low-level Spite farming exploits, and moved Active Skill unlocks exclusively to Scribe Lyra in Dry Harbor.',
        'Redesigned all 6 passive minion sprites, added 6 hairstyles and 6 face details, and clarified all Rune descriptions.'
      ],
      fixed: [
        'Deterministic room hazard seeding so co-op hazards match across clients and never spawn inside solid walls.',
        'Fixed Rescue NPCs spawning floating inside boss arenas; scattered rescue targets across Acts I–V.',
        'Fixed room exit spacing and tied doors & Cured Orchard map exploration to distinct branching pathways.',
        'Fixed Co-op progression sync so cleared depths and bosses credit all party members.'
      ]
    }
  },
  {
    version: '1.0.0',
    date: '2026-12-06',
    title: 'Initial Stable SemVer 2.0.0 Release & Hub Recall',
    saveSchema: '1.0.0',
    coopProtocol: '1.0.0',
    changes: {
      added: [
        'Adopted Semantic Versioning 2.0.0 across App, Save Schema, Co-op Protocol, and Release Notes.',
        'Automatic & manual Save File Migration system with JSON Export / Import and automatic pre-upgrade backups.',
        'Co-op protocol SemVer compatibility validation on party creation, joining, and server health checks.',
        'Hub Recall channel (3.0s cast via [B], Controller Back/Share/View, HUD button, or Mobile ⌂ Hub) — disabled in boss rooms and interrupted on taking damage.'
      ],
      changed: [
        'Reworked Pinnacle, Region, Trial, and Secret Bosses with multi-phase mechanics and signature attacks.',
        'Added explicit Mobile Enemy Lock-On button with solid-wall line-of-sight checks.'
      ],
      fixed: [
        'Co-op enemies now target and draw aggro from all party members in the zone.',
        'Co-op loot drops and boss rewards now sync properly to party guests.',
        'Fixed oversized remote player skill VFX and controller-to-keyboard mode flickering.'
      ]
    }
  }
];
