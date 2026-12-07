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

export const APP_VERSION = '1.3.0';
export const SAVE_SCHEMA_VERSION = '1.3.0';
export const COOP_PROTOCOL_VERSION = '1.3.0';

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
