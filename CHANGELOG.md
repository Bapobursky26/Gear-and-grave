# Changelog

All notable changes to **Gear & Grave** are documented in this file.

This project strictly adheres to [Semantic Versioning 2.0.0](https://semver.org/):
- **MAJOR** (`X.0.0`): Incompatible save schema, co-op protocol, or public API changes.
- **MINOR** (`x.Y.0`): Backward-compatible features, bosses, items, skills, or save migrations.
- **PATCH** (`x.y.Z`): Backward-compatible bug fixes and balance/visual adjustments.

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
