# Changelog

All notable changes to **Gear & Grave** are documented in this file.

This project strictly adheres to [Semantic Versioning 2.0.0](https://semver.org/):
- **MAJOR** (`X.0.0`): Incompatible save schema, co-op protocol, or public API changes.
- **MINOR** (`x.Y.0`): Backward-compatible features, bosses, items, skills, or save migrations.
- **PATCH** (`x.y.Z`): Backward-compatible bug fixes and balance/visual adjustments.

## [1.3.0] - 2026-12-07
- **App Version**: `1.3.0`
- **Save Schema Version**: `1.3.0`
- **Co-op Protocol Version**: `1.3.0`

### Added
- **Crossbow Reload System & High-Damage Overhaul**: Hand Crossbows (6 bolts), Heavy Arbalests (2 piercing bolts), and Clockwork Repeaters (10 twin bolts) now use magazines and reload automatically when empty or manually (`[X]` on keyboard, D-pad Up on controller, `↻ Load` on touch), displaying HUD bolt pips and an overhead reload progress bar. Base and Unique Crossbow damage was roughly doubled to reward tactical reload pacing.
- **Dual Reload Speed Scaling**: Crossbow reload time scales from BOTH dedicated `+% Reload Speed` stats (gear affixes, Shadow-Blade Utility Belt, Thief innate, Skill Web, Arbalest & Deadeye Ascendancies, and the new *Clockwork Winch* Draft Boon) AND Attack Speed (`haste`).
- **Full Thief & Class Belt Sandbox Parity**: Added Thief (*Nightblade / Arbalest*) to Sandbox Quick Class Testers and default Sandbox roster, added a 1-click *Equip Arbalest Crossbow Kit* button, updated Sandbox Scaled Kits to equip all 5 Class Belts, and expanded Sandbox Live Stats with Evasion vs Precision, Phys DR %, Energy Shield, and Crossbow Mag/Reload readouts.

### Changed
- **Room & Dry Harbor Hub Pixel-Art Consistency Overhaul**: Rebuilt room floors, staggered stone masonry, walls, fluted columns, platform decks, gilded treasure chests, secret shrines, trial obelisks, and all Dry Harbor Hub stalls, canopies, doors, and altars with crisp dark-ink outlines and multi-tone beveled shading matching heroes, enemies, bosses, and items.

### Fixed
- Eliminated chestplate fallback models on Thief weapons, Crossbows, and Class Belts by preserving base kinds, two-hand flags, grid sizes, and implicits on `EXTRA_ITEM_BASES` and adding bespoke pixel SVG icons for every Thief weapon unique.
- Registered all missing expansion Unique modifier keys in `ALL_MODS` and wired bespoke passives for *Tidebreaker Sabre*, *Bastion Arbalest*, *Clockwork Barrage*, and *Skycleaver Ballista*.
- Fixed Thief's Skill Web origin badge (`T`), Co-op presence class reporting, and Warden Kaelen class retraining text.

## [1.2.0] - 2026-12-07
- **App Version**: `1.2.0`
- **Save Schema Version**: `1.2.0`
- **Co-op Protocol Version**: `1.2.0`

### Added
- **Enemy-Inflicted Player Status Effects & Reactive Health Bar**: Enemies and hazards can now inflict Poison, Bleed, Burn, Chill, Shock, Wither, and Corrupt on the player, visibly transforming the HUD Health Bar with animated effects (green poison bubbles, dark crimson bleed drips, fiery orange burn flames, frost glints, crackling lightning arcs, void wisps, and corruption pulses) plus explicit status timer badges and Cleansing Flask cure support.
- **5 Class-Specific Belt Variants**: Added Ironclad Warbelt (Warrior), Gale-Leather Bandolier (Ranger), Astral Silk Sash (Mage), Ossuary Soul-Cincture (Summoner), and Shadow-Blade Utility Belt (Thief), each with tailored global implicits, affix pools, artwork, and character waist sprites.
- **Expanded Character Customization**: Added 6 new hairstyles, 6 new facial details, 7 Back Mantles/Wings (including Feathered Wings, Shadow Wings, Scarf, and Explorer Pack), 6 Ambient Auras, and 12 Armor Trim accent colors in both Character Creation and the Vanity Mirror.

### Changed
- **Local vs. Global Defense Math**: All Armor, Evasion, and Energy Shield flat and `%` modifiers on armor pieces are now strictly local to each piece (`[Local]` tagged on item tooltips); global defense bonuses come exclusively from Rings, Amulets, Belts, and the Skill Web / Ascendancies / Spite Web / Drafts / Runes.
- **Evasion vs. Scaling Precision & Physical-Only Armor DR**: Evasion Rating (`flat × (1 + % evasion)`) is weighed against scaling Enemy Precision (`Lv.1 = 100`, where `200 Evasion = 50%` evade), while Armor DR scales against enemy level/hit size and applies strictly to Physical damage only (zero mitigation against Elemental or Chaos damage).
- **Pixel-Art Graphical Overhaul**: Upgraded all item SVG models, Hero armors/weapons/belts, Enemies, and Pinnacle Bosses with crisp dark ink outlines, layered multi-tone shading, specular highlights, and orbiting phase runes.

## [1.1.0] - 2026-12-07
- **App Version**: `1.1.0`
- **Save Schema Version**: `1.1.0`
- **Co-op Protocol Version**: `1.1.0`

### Added
- **Thief Class**: Playable Thief class with 3 Ascendancies, Daggers, Scimitars, Crossbows, 14 new Active Skills, 10 new Support Gems, 16 new Uniques, and 12 new regional enemies.
- **Expanded Skill Web**: Over 220 new interconnected outer nodes across all five class sectors.
- **Co-op Overhaul**: Co-op-only Downed & Revive state (lives lost only on full party wipe), synced Co-op Summons, distinct Party Member colors on the world/room map, 3.0-second Channeled Friend Teleport to any depth/zone, and shared Co-op Depth/Boss progression.
- **Tiered Crafting Currencies**: Separate rarity upgrade currencies (Sprout Transmute Grey→Green, Sapphire Ascension Green→Blue, Gilded Sovereign Blue→Yellow) and strictly rarity-locked Augment Orbs.
- **QoL, Controls & Tutorial**: Side-by-side Gear Compare modal, Keyboard & Controller button remapping, Controller Cursor Speed slider, draggable Touch Controls Layout Editor, single-character JSON Export/Import, Cash App Support modal, and Basic + 8-chapter Advanced Systems Tutorial.

### Changed
- **Evasion Rating Math**: All `% Increased Evasion` bonuses now scale off Flat Evasion Rating rather than flat additive dodge chance.
- **Drafts & Spite Economy**: Level-gated powerful drafts, rebalanced OP drafts, added 20+ new drafts, capped triggered buffs cleanly to 1 stack, auto-chained pending draft picks, scaled Spite Web costs, and closed low-level Spite farming exploits.
- **Minions, Runes & Cosmetics**: Redesigned all 6 passive minion sprites with owner rings, added 6 hairstyles and 6 face details, clarified Rune descriptions, and moved skill unlocks exclusively to Scribe Lyra.

### Fixed
- Seeded room hazards deterministically for Co-op consistency and filtered solid wall overlaps so traps never spawn inside walls.
- Prevented Rescue NPCs from spawning floating in boss arenas and distributed rescue targets across Acts I–V.
- Tied room exits and Cured Orchard map pathways to distinct branching destinations with safe spawn spacing.

## [1.0.0] - 2026-12-06
- **App Version**: `1.0.0`
- **Save Schema Version**: `1.0.0`
- **Co-op Protocol Version**: `1.0.0`

### Added
- Strict Semantic Versioning 2.0.0 engine (`src/game/version.ts`) with BNF validation, Section 11 precedence comparison, and compatibility checks.
- Versioned save files with automatic and manual Save Migration pipeline (`src/game/saveMigration.ts`), automatic pre-upgrade local backups, and JSON Save Export / Import in Settings.
- SemVer Co-op protocol version negotiation across WebSocket room creation/joining and `/api/health`.
- Hub Recall channel: 3.0-second channeled teleport back to Dry Harbor (`B` on keyboard, Back/Share/View on controller, HUD button, and `⌂ Hub` button on mobile). Blocked in all boss rooms and interrupted immediately upon taking damage.
- Explicit mobile enemy Lock-On toggle button (`◎ Lock`) with solid-wall line-of-sight validation.

### Changed
- Reworked Pinnacle, Region, Trial, and Secret Bosses with multi-phase mechanics and unique attack repertoires.
- Enhanced controller input stability, PlayStation/Xbox/Nintendo prompt auto-detection, and compact Destiny-style menu cursor.

### Fixed
- Co-op enemies and bosses now target and draw aggro from all party members in the zone.
- Co-op ground drops and guest boss rewards now synchronize properly across party members.
- Fixed oversized remote player skill VFX scaling on co-op screens.
