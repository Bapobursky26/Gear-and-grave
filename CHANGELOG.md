# Changelog

All notable changes to **Gear & Grave** are documented in this file.

This project strictly adheres to [Semantic Versioning 2.0.0](https://semver.org/):
- **MAJOR** (`X.0.0`): Incompatible save schema, co-op protocol, or public API changes.
- **MINOR** (`x.Y.0`): Backward-compatible features, bosses, items, skills, or save migrations.
- **PATCH** (`x.y.Z`): Backward-compatible bug fixes and balance/visual adjustments.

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
