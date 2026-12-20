# Changelog

All notable changes to **Gear & Grave** are documented in this file.

This project strictly adheres to [Semantic Versioning 2.0.0](https://semver.org/):
- **MAJOR** (`X.0.0`): Incompatible save schema, co-op protocol, or public API changes.
- **MINOR** (`x.Y.0`): Backward-compatible features, bosses, items, skills, or save migrations.
- **PATCH** (`x.y.Z`): Backward-compatible bug fixes and balance/visual adjustments.

## [3.11.0] - 2026-12-20
- **App Version**: `3.11.0`
- **Save Schema Version**: `1.8.0`
- **Co-op Protocol Version**: `2.3.0`

### Added
- **Full *Gear and Grave* Story Bible Narrative Integration**: Integrated all 7 Acts (Salt through Clear Rain), 7 Cast NPCs with per-Act (1–8) and per-Vow dialogue tables, 14 Side Quests on Pell's 3-slot Chalkboard, 7 Act-specific Side Areas, cross-act collectibles (Wright ledger pages, Cale's chalk marks, and Dry Harbor pipe knocks), Story & Lore Journal tab, Rite/Pinnacle/Heart lore, animated Dry Harbor Vow transformations (sky tints, hearth, prism stand, ledger stack, rain pipes), and skippable bottom-left Ominous Line queue, Act Intro/Outro cards, and Boss Intro beats.
- **Bespoke App Icon Suite & Web Manifest**: Created a bespoke antique-brass gear and carved darkstone headstone icon with luminous cyan cistern raindrop and warm amber ember, wired for Google recents & search favicons (`16/32/48px` + multi-size ICO), Android adaptive/maskable launchers (`192/512px`), Apple Home Screen icons (`120/152/167/180px`), Safari pinned-tab SVG, Windows tile config, and `1200×630` OpenGraph/Twitter share card.
- **Raid Boss Design & Seamless Entrance Cutscenes**: Rebuilt isometric raid bosses with 3–5× scale contrast, asymmetrical multi-part segmented animations, grounded contact shadows, glowing telegraphed weak points, phase-threshold visual transformations, environmental foreshadowing, smooth pan-and-zoom entrance cutscenes, power-flex animations, audio swell/silence drops, and seamless transition back to combat.
- **Bespoke HUD, Unique Skill Icons & Upgraded Character Customization**: Rebuilt the HUD with bespoke visuals, generated unique `24×24` pixel-art icons for every active skill (scaled onto the HUD skill bar), upgraded the Character Customization screen, refined player sprites, and expanded visible armor art variations on the player model.
- **Attribute Requirements (STR/DEX/INT & Hybrids)**: Added attribute requirements to equip items, including dual/hybrid requirements on hybrid gear.
- **Desktop & Controller Hover Tooltips with Slide-Out Quick Compare**: Added instant stat hover menus on non-mobile platforms plus a hold-to-compare button that slides currently equipped gear out beside the hover tooltip.
- **10 New Elemental Damage Runes (Local & Uncapped)**: Added flat and `%` local elemental runes for Fire, Cold, Lightning, Void, and Chaos (`Cinder Core`, `Pyrebrand`, `Frostshard`, `Permafrost`, `Sparkcore`, `Stormcoil`, `Nullshard`, `Umbra`, `Riftmote`, and `Maelstrom`) with uncapped duplicate stacking.
- **8 New Elemental-Build Uniques**: Added `Cinderheart Sunblade`, `Glacier-Crown Spire`, `Storm-Arc Baton`, `Void-Mirror Kris`, `Rift-Tide Longbow`, `Triune Prism Codex`, `Conduit of Five Flames`, and `Astral Spectrum Torc`.
- **Camera Zoom-Out Setting**: Added an adjustable camera zoom-out option in Settings to widen battlefield visibility and reduce clutter.

### Changed
- **Decluttered Bag & HUD Controls**: Streamlined inventory tabs, bag action buttons, and screen chrome for faster navigation.
- **Corruption Socket Mutations & Elemental Damage Overhaul**: Orbs of Corruption can now add a rune socket (up to 5) or remove a socket (returning the socketed rune); duplicate runes stack uncapped; elemental weapon affixes and `%` elemental damage scaling were buffed with an infusion floor to rival physical builds.
- **Act VI Hush Atmospheric Silence**: Dry Harbor bells, ambience, and Keeper whispers switch to silent text-only beats during Hush Rain.
- **Zero-Fallback Bespoke Sprites**: Eliminated remaining fallback sprites so every item, rune, skill, NPC, enemy, and boss uses bespoke art.

### Fixed
- **Mobile HUD & Customization Fixes**: Resolved overlapping and clipped mobile HUD elements across combat, Character Customization, and secondary screens.
- **Duplicate Rune Stacking & Safe Socket Removal**: Fixed duplicate rune effects not stacking and ensured Corruption socket removal returns socketed runes safely.
- **Story State & Co-op Safety**: Kept narrative progress, collectibles, and Vow selection account-local so co-op entry is never gated by story flags.

## [2.1.0] - 2026-12-09
- **App Version**: `2.1.0`
- **Save Schema Version**: `1.7.0`
- **Co-op Protocol Version**: `2.0.0`

### Added
- **The Reliquary of Echoes (5-Boss Escalating Ladder)**: Seal-Key-gated 5-boss ladder (`Thalassar`, `Vespera & Nyx`, `Malgorith`, `Ocularis`, `The Heart of the Cistern`) with bespoke multi-layer pixel-art sprites, Exclusive Reliquary Relics, Legendary Gems, Rare Set rolls, and gate re-sealing on failure.
- **The Cistern Reliquary (Continuous 6-Stage Raid)**: Continuous 6-stage raid with rising floodwater, Echo Pillar symbol memory carried into The Whispering Gallery, Still Water shield break & Riptide Instability, crumbling spans with gaze-sensitive Mirror Husks, 3-phase Heart of the Cistern (8s Orbiting Abyssal Cores + Core Relic sealing), Vault of Echoes Loot & Triumph Check, and clean Encounter Wipes (`0` lives lost) distinct from True Death (`-1` Life).
- **Triumphs Record Book (24 Account Feats) & 10 Cosmetic Titles**: Account-wide achievement tracker with live unlock banners and equippable Cosmetic Titles displayed across Character Select, HUD, and Inventory.
- **Smart Dummies, Full Character Stat Breakdown & Sandbox Big-Hit Debug**: Raised Dummy DPS signs, live Dry Harbor per-source Damage Breakdown overlay (`[B]` toggle / `[Y]` reset), comprehensive Inventory `Stats` tab, and Sandbox-only Big-Hit Multiplier Debug readout.
- **Crit-Specialist Overcrit & Covenant of the Brink**: Crit-specialist classes/ascendancies scale Crit Chance up to `250%` (Tier 2 `!!` and Tier 3 `!!!` Overcrits); non-crit specialists capped at `85%`. Added the `Covenant of the Brink` (Always Low Life) Skill Web Keystone.

### Changed
- **Original Legendary Gem Names & Pixel Art**: Renamed all 36 Legendary Gems to original dark-fantasy lore names with bespoke cached `24×24` pixel-art sprites.
- **Balance & Scaling Overhaul**: Uncapped Miser's Band at `0.001` Armor per `60` Gold; diminished & soft-capped `dmgPer12Armor`, attribute-scaling conversions, Armor-scaling skills, Support `MORE` multipliers (`≤2.2×` linear / `3.2×` ceiling), Crit Multiplier (`+250%` linear / `+450%` ceiling), Double-Hit (`35%` linear / `60%` ceiling, `75%` hit, no re-chain), and 3+ offensive Aura stacking; tuned CoC/CoA with 1/20th Summon charging; added real Skill Rank scaling (`+14%` MORE dmg, `+1.5%` Crit, `+2%` AoE per rank); made Set Pieces ~5–8× rarer.

### Fixed
- **Phantom Spite, Linker Prism & Buckler Fixes**: Removed partial-life-loss Spite payouts with strict Sandbox/Live save isolation; fixed Linker Prism socket upgrades across all 5 skill slots; added bespoke pixel-art icons, ground drops, and held sprites for all 8 Bucklers; repaired invalid tester buckler bases.

## [2.0.0] - 2026-12-08
- **App Version**: `2.0.0`
- **Save Schema Version**: `1.6.0`
- **Co-op Protocol Version**: `2.0.0`

### Added
- **36 Legendary Gems & Resonance System**: 36 unique Legendary Gems (12× 1★, 12× 2★, 12× 5★ with 2/5–5/5 star quality), 6 gear gem slots, Rank 1–10 upgrades via Gem Power + duplicate copies, star quality upgrades, salvage-to-GP, Resonance gear-stat scaling, and active combat procs with internal cooldowns.
- **Bucklers & Item-Specific Parry / Guard**: 4 Buckler bases and 4 Unique Bucklers (`Mirror Targe`, `Warden's Riposte`, `Quicksilver Parrier`, `Sunglass Rondache`); Bucklers enable Active Parry & projectile reflect while Shields enable Active Guard (70% DR + bash stagger).
- **Perfect Dodge & Last Stand**: Dodging past enemy projectiles/wind-ups grants Perfect Dodge (`+25%` Move Speed, `+15%` Damage for `2.5s`, `3s` CD); fatal hits trigger Last Stand (`1 HP` + `1.2s` invulnerability + `20%` ES burst, `90s` CD).
- **Mobile Enhanced Touch Controls**: Optional left-stick upward flick to Jump & Double Jump and double-tap left stick to Dodge Roll.
- **Combat EHP Debug HUD**: Toggleable live overlay displaying EHP, Phys/Elem/Chaos DR, Trauma, Grievous Wound, and recovery rates.

### Changed
- **Combat Scaling, Anti-One-Shot & Recovery Overhaul**: Sub-linear late-game enemy damage past depth 18, single-hit damage caps (`38%` normal / `44%` deep & Astrolabe / `50%` Pinnacle / `85%` telegraphed Cataclysm), capped enemy penetration, `28%` Armor floor, faster ES recharge, rolling leaky-bucket recovery limits (`20%/s` leech, `20%/s` regen, `32%/s` soft / `42%/s` hard cap), `40%` instant + `60%` HoT flasks, Fight Trauma, and Boss Grievous Wound.
- **Skill, Tester & Economy Rebalance**: `1.5s` manual skill CD floor, diminishing Armor/Strength skill formulas, 6 buffed underperforming skills, stronger Quick Class Testers with starter gems and Buckler/Shield swaps, vendors restricted to Sprout Transmute & Sapphire Ascension orbs, boss rooms seal exits while alive and allow Recall after boss defeat, Trial of Penance capped at 2 Hardcore recoveries with escalating gold cost, and Softcore HUD hides the 3-Lives pips.

### Fixed
- **WebSocket 2.0 Bandwidth & Security**: 60ms server-side outgoing batching, 100ms client `combat:hit` coalescing, zone-scoped compact ground drop summaries with claimer-only validated item delivery, context-takeover `perMessageDeflate`, strict server-side item/trade validation (`5M` gold cap, max `6` mods), per-IP socket & room caps, 4-minute idle timeout, and token-bucket rate limiting.
- **Save Integrity & Co-op Fixes**: Automatic raw backup preservation with visible HUD warning on load failure, mid-run checkpoints on major drops, per-peer enemy network ID prefixes, run-token guarded delayed callbacks, and Blacksmith slot filter fixes.

## [1.9.0] - 2026-12-08
- **App Version**: `1.9.0`
- **Save Schema Version**: `1.5.0`
- **Co-op Protocol Version**: `1.5.0`

### Added
- **Astrolabe Sanctum (Endgame Hub)**: Dedicated walkable hub with the Astrolabe Map Device (spawning live WebSocket-synced Shared Astrolabe Portals so party members enter your exact map), all 5 Pinnacle Boss Key Doors, Abyssal Spire Tower Gate, Shared Stash, and Endgame Merchant Vaelis.
- **Softcore Mode**: Infinite-life characters that respawn in Dry Harbor with gear intact and earn fractional Spite per kill (`0.005` normal / `0.025` rare / `0.10` boss), strictly batched over WebSocket every 10 Spite.
- **Natural Corruption Orbs & 11 Crafting Vows (Omens)**: Natural Corruption Orb drops plus 11 original dark-fantasy Vow Omens (prefix/suffix Exaltation, Twin Exaltation, Alchemy, Annulment, Erasure, lowest-iLvl Pruning, Double-Corrupt Crux, and Brick-Protection Seal) with per-mod item-level tracking and an in-bag toggle strip.
- **Active Parry / Guard**: Keybindable `[K]` / Canvas RMB / Gamepad / Touch Guard with telegraphed enemy wind-up cues, 0.35s Perfect Parry (0 dmg, 180% projectile reflection, melee stagger + Brittle/Sunder, 8% Life/ES recovery, 0.5s CD reset) and 0.30s Guard (65% reduction).
- **Layered Skill Combos + 10 Active Skills & 12 Support Gems**: Primer/finisher combat states (`Brittle`, `Sundered`, `Marked`, `Primed`) alongside 10 new skills and 12 new supports.
- **15 Auras with Subtle Visuals & Co-op Sharing**: 5 new Auras (15 total), unique subtle canvas visuals for every aura on local & remote heroes, and automatic same-zone co-op party aura sharing.
- **15 Playable Races**: 10 starter races plus 5 account-wide Pinnacle-Boss-unlocked bloodlines (`Ashdrake`, `Star-Moth`, `Voidspawn`, `Chime-Wraith`, `Sol-Archon`).

### Changed
- **Expansive 5-Stage Campaign Acts**: All 7 Acts now span 5 named stages + Act Finale Boss, including a Stage 3 Mid-Act Vanguard Mini-Boss with guaranteed Rare loot and Draft reward.
- **Curated Secret Room Offerings**: Secret Alcove Boon lecterns now present 3–4 curated uncapped boons (ignoring level locks) instead of every boon in the game.
- **Ironjaw Full Masterwork Forge**: Torvald Ironjaw now forges every weapon type, armor slot, off-hand, belt, and jewelry base across categorized tabs.
- **Expanded Skill Web & Unique iLvl Scaling**: Added 84 outer frontier Skill Web nodes with 44px minimum spacing, and scaled Unique item stats smoothly with item level while preserving original `req`.

## [1.8.0] - 2026-12-07
- **App Version**: `1.8.0`
- **Save Schema Version**: `1.4.0`
- **Co-op Protocol Version**: `1.4.0`

### Added
- **Item Enhancement (+1 to +10)**: Enhance weapons, armor, rings, amulets, and belts up to `+10` at the Blacksmith or Dry Harbor item popover, appending `+N` to the item name and scaling all stats and substats.
- **Trial of Penance (+1 Life)**: Challenge the Penance Warden from the Altar of Spite or Death screen to recover a lost Life.
- **Downed Bleed Out**: Press `[X]` or click the HUD prompt while downed in co-op to bleed out immediately.
- **Bag Multi-Drop & Stash Auto-Sort**: Multi-select bag items to drop together and sort the Stash by item type in one click.
- **Flat Elemental Damage on Weapons**: Weapons can now roll flat Fire, Frost, Lightning, Poison, and Void damage prefixes.
- **Drag-to-Socket & Overwrite Runes**: Runes now use the same drag-and-drop / tap-to-apply UX as Forge Orbs and can overwrite existing runes on full sockets.

### Changed
- **Support Gem Dropdowns**: Replaced support socket pickers with clean dropdown menus.
- **Weapon-Appropriate Affixes**: Split melee, bow, crossbow, and sceptre affix pools so weapons only roll matching stats.
- **Freeze Diminishing Returns & Active Frozen Bosses**: Bosses take Chill/Freeze debuffs for procs while staying mobile and lethal (28% slow while Frozen), and thawed enemies become progressively harder to re-freeze.
- **Thorns & Enemy Penetration Balance**: Lowered Thorns scaling by 25% across all sources and steepened enemy Precision, Armor Penetration, and Elemental Penetration scaling.
- **Decluttered Run HUD & Exclusive Private Alcoves**: Simplified top HUD layout to eliminate overlap, synced Alcove doors for all party members, isolated players inside their private side room, and enforced a 1-of-3 choice inside Alcoves.

### Fixed
- **Co-op Synchronization Overhaul**: Deterministic room generation (platforms, gates, doors, traps, chests, side rooms) for late joiners, full enemy visual/sprite sync, dead/ghost enemy filtering, no duplicate boss spawn when teleporting into boss arenas, reliable shared drops across all zone IDs, and automatic drop cleanup when all players leave a room (including Dry Harbor).
- **Live Downed State & Safe Grounding**: Downed players never freeze the world, enemies, or projectiles; downed bodies land on the nearest standable platform; DoTs and health bar status effects reset cleanly on down/revive.
- **All Active Skills & Shatter Shards**: Fixed Shatter Shards and five other projectile skills so every skill fires and behaves properly.
- **Summon Kill/Hit Procs, Slotted Rings, Skill Web Spacing, Level-Up Death Safety & Orin UI**: Minions now trigger all on-kill/on-hit procs; slotted rings are fully interactive; all Skill Web nodes are cleanly spaced without overlap; level-up death edge cases are guarded; Orin Cartographer typos are fixed.

## [1.7.0] - 2026-12-07
- **App Version**: `1.7.0`
- **Save Schema Version**: `1.4.0`
- **Co-op Protocol Version**: `1.4.0`

### Added
- **+100 Dedicated Summoner Skill Web Nodes**: Added 16 Inner Summoner Sanctum nodes directly off `start_summoner` plus 12 Grand Necropolis Summoner Wheels (72 nodes), 6 Summoner Jewel Sockets, and 6 Summoner Keystones.
- **5 Active Skill Slots**: Expanded equipped active skills, support gem arrays, bonus sockets, HUD skill bar, keyboard/controller/touch bindings, and save migration (`1.3.0 → 1.4.0`) to 5 slots.
- **Rare Special Side Rooms Inside Chambers**: Added glowing Alcove Doorways leading into compact sanctuary side rooms (Scriptorium of Choice, Gilded Relic Alcove, Alchemist’s Sanctum) with a Return Door, Run Blessing shrines, Gilded Relic caches, and a searchable Targeted Boon Picker lectern.

### Changed
- **Gold-Per-Node Refunds**: Removed the full Respec Web button and made every individual Skill Web and Ascendancy point refund cost Gold.
- **Full Grave Spite on Retire**: Retiring a hero now awards their full Grave Value of Spite.
- **Responsive Menu Sizing**: Adapted menu typography, buttons, grids, popovers, and viewports generously across wide PC displays, tablets, and mobile devices.

## [1.6.2] - 2026-12-07
- **App Version**: `1.6.2`
- **Save Schema Version**: `1.3.0`
- **Co-op Protocol Version**: `1.4.0`

### Added
- **Dedicated Active-Only Cast-On HUD Bars**: Added individual compact Cast-On progress bars on the HUD that appear strictly when each corresponding Cast-On gem is activated, with trigger flashes.
- **Earned & Purchased Essence, Aura & Cast-On Skills**: Essence Auras, Passive Minions, and Cast-On Meta Gems are no longer intrinsic — unlock them via Dry Harbor Trainer, Scribe Lyra, or the Essence Hub UI (Shards + Gold), or earn them from Campaign Bosses and Essence Wardens.

### Changed
- **Strict Act Progression & Same-Act Multi-Pathways**: Enforced sequential Act completion (beat previous Act boss to unlock the next Act) and removed cross-Act doors while preserving 2–3 distinct non-linear pathways inside every Act.
- **Rebalanced Shard & Skill Economy**: Preserved Tier 1 skill/support costs while raising T2–T4 skill, T2–T3 support, and Essence Support costs moderately and reducing excess shard drop rates across combat, chests, room clears, puzzles, and salvaging.
- **Summons Trigger Cast-On Meters**: Both melee and ranged summon crits and ailments now charge Cast-On Crit and Cast-On Ailment meters.

### Fixed
- **Multiplayer Live Inventory**: Opening inventory or menus in multiplayer no longer pauses the game or freezes enemies for party members (solo pause preserved).
- **Co-op Enemy Proximity Targeting**: Enemies cleanly target the nearest standing player with anti-jitter hysteresis.
- **Summon Wall Collision & Line-of-Sight**: Prevented minions from phasing or attacking through solid walls.

## [1.6.1] - 2026-12-07
- **App Version**: `1.6.1`
- **Save Schema Version**: `1.3.0`
- **Co-op Protocol Version**: `1.4.0`

### Changed
- **Trigger-on-Roll Cooldowns (6–8s)**: Gated all dodge-roll and wall-vault trigger effects with 6–8 second internal cooldowns and updated their descriptions across skills, passives, sets, uniques, and drafts.
- **Harder Enemy & Boss Scaling**: Increased enemy HP, damage, Precision above Lv.1, Ascendancy surge scaling, rarity elite multipliers, boss strength, attack cadence, and ailment punishment.

### Fixed
- **Smooth Packet-Loss Interpolation**: Upgraded remote player, summon, and guest enemy interpolation with adaptive jitter buffering, exponential velocity decay, and sequence-gap recovery to eliminate visible snapping on delayed or lost packets.
- **Combat Sync & Kill Deduplication**: Added monotonic event IDs, server-side event/kill deduplication, guest kill guards, and pending urgent HP flush guarantees so rapid attacks, damage hits, and kills are never lost or duplicated.
- **Full-Before-Delta Sync & Auto-Reconnect**: Guaranteed full zone snapshots (including static metadata) before any deltas for joining, zone-switching, and reconnecting peers, plus exponential-backoff WebSocket auto-reconnection.
- **Overlapping Chests & Interactables**: Added a unified surface-aware placement registry in room generation so chests, shrines, vaults, Trial Altars, Rescue NPCs, and Spirit Puzzles never spawn on top of one another.

## [1.6.0] - 2026-12-07
- **App Version**: `1.6.0`
- **Save Schema Version**: `1.3.0`
- **Co-op Protocol Version**: `1.4.0`

### Added
- **WebSocket `permessage-deflate` Compression**: Enabled tuned zlib compression on `/ws/party` (128-byte threshold, level 3, no context takeover) to compress JSON payloads on the wire without changing game data.
- **Zone-Scoped Co-op Broadcasting & 60 FPS Minion Interpolation**: Restricted high-frequency movement, combat VFX, and enemy traffic to party members in the same zone and added client-side interpolation for remote summons.

### Changed
- **Strict Delta-Only Synchronization**: Players, summons, and enemies now diff against cached last-sent snapshots and transmit only changed properties (zero bytes sent while idle, solo in a room, or unchanged).
- **Static Metadata Caching**: Sent static player profiles, summon blueprints, and enemy descriptors (names, sprites, affixes, mods, dimensions, colors) only once on join/spawn and reused cached values on delta ticks.
- **Reduced Network Update Frequency (5 Hz)**: Lowered steady player and enemy sync rates from 20 Hz / 14 Hz down to 5 Hz (200 ms) with edge-triggered flushes on discrete state changes and tuned 60 FPS client-side extrapolation/interpolation.

## [1.5.1] - 2026-12-07
- **App Version**: `1.5.1`
- **Save Schema Version**: `1.3.0`
- **Co-op Protocol Version**: `1.3.0`

### Changed
- **PC Mouse-Tracking Crosshair**: On PC, replaced the hero-tethered aim reticle with a crisp pixel crosshair that follows the real mouse cursor freely across the viewport.
- **Dedicated Hub vs. Diving HUD**: Separated the Dry Harbor Hub HUD (Gold, Shards, Spite, Best Depth, and Warp strip) from the Diving Run HUD (non-overlapping flasks, skills, combat meters, zone progress, and minimap), removing Gold/Shards/Spite, `Skill Pts [I]`, `MOM / BOONS`, and confusing red penalty clutter from combat runs.

### Fixed
- **Spike / Hazard Safety Zones Around Gateways**: Enforced an automatic hazard exclusion zone around all room gateways and player spawns so spikes, briars, traps, and falling shards cannot spawn on top of gates.
- **Tall Wall Slide Teleport Glitch**: Fixed the bottom-edge solid collision gap and switched physics de-embedding to Minimum-Translation-Vector (MTV) resolution so sliding to the bottom of a tall wall never teleports the player to the top.
- **Floating Gateways**: Grounded every room exit cleanly onto the floor, a solid ledge, or an immovable landing platform (locking supporting platforms against moving-platform conversion).

## [1.5.0] - 2026-12-07
- **App Version**: `1.5.0`
- **Save Schema Version**: `1.3.0`
- **Co-op Protocol Version**: `1.3.0`

### Added
- **Grounded Biome Shrubbery & Surface Flora**: Added crisp pixel-art biome shrubbery, flora, and grounded props across all 7 Rains and Dry Harbor.
- **Pinnacle Boss Atlas Portrait Previews**: Added live pixel-art boss portrait previews directly inside every Pinnacle Boss card in the Endgame Atlas.

### Changed
- **5 Unique Pinnacle Bosses**: Fixed the `pinnacle_` prefix bug that caused all 5 Pinnacle Bosses to render identically and rebuilt all 5 with radically different sizes and bespoke silhouettes (Molten Furnace-Dragon, Cosmic Stained-Glass Moth-Seraph, Eldritch Brain-Skull Kraken with detached clawed hands, Haunted Cathedral Bell-Titan, and Celestial Clockwork Sun-Orrery Archon).
- **Elevated 24 Pixel-Art Enemies**: Upgraded all 24 enemy archetypes to larger, higher-density 60×60–72×72 3-frame pixel sprites with 6 unique elemental spellcaster silhouettes.
- **Overhauled Pixel-Art Flasks, Astrolabes & Pinnacle Keys**: Rebuilt all 10 flask types with distinct bottle silhouettes in bags, ground drops, and HUD flask slots, plus crisp pixel-art Astrolabe and Pinnacle Key icons.
- **Pixel-Art World Atlas, Zone Sub-Maps & Minimap**: Rebuilt the in-run Fog-of-War minimap, World Atlas continent, biome landmarks, Zone Sub-Map POIs, co-op party pins, and Ascendancy Rite bar in crisp pixel-art cartography.

### Fixed
- **Floating Parallax Trees**: Anchored all biome parallax trees and backdrop landmarks solidly into horizon terrain banks.
- **Mobile Lock-On Firing**: Touching or holding the right Aim-Attack pad while locked onto an enemy now fires straight at the locked target with golden `HOLD TO FIRE` feedback instead of overriding lock-on aim.
- **Hero Roll Animation & Character Select Framing**: Replaced the foot-pivoting roll spin with a center-anchored tucked somersault + afterimages, and dynamically scaled Character Select hero previews on larger 84×92 dais portraits.

## [1.4.0] - 2026-12-07
- **App Version**: `1.4.0`
- **Save Schema Version**: `1.3.0`
- **Co-op Protocol Version**: `1.3.0`

### Added
- **Procedural Pixel-Art Raster Engine**: Dedicated nearest-neighbor pixel-art engine featuring hue-shifted 5-tone color ramps, 2×2 Bayer dithering, crisp 1px dark-ink auto-outlines, and LRU-cached offscreen sprites blitted at 4× pixel density (`0.5` world scale) for sharp pixel art at full framerate.
- **Multi-Layer Articulated Pinnacle Bosses**: Rebuilt all 5 Pinnacle Bosses (Vaelor, Nyxara, Malakor, Vexarion, and Aurelius) with animated layered wings, eldritch tentacles, orbiting prisms/wisps, spinning astrolabe gears, glowing cores, and colossal pixel weapons.

### Changed
- **Heroes, Held Weapons & Customization Preview**: Replaced blocky rectangle heroes with rich Terraria-scale pixel-art characters showcasing all 6 armor archetypes, 5 class belts, race traits, 20 hairstyles, 18 face details, 7 back mantles/wings, oriented pixel-art main/off-hand weapons, and an ornate stone-dais preview.
- **All 24 Enemy Archetypes, 8 Hub NPCs & 6 Summoner Minions**: Replaced smooth vector enemies and legacy NPC/minion shapes with crisp pixel-art monsters (including toxic sludges, brain-eye horrors, valkyries, golems, reapers, and mages), bespoke Dry Harbor NPCs, and distinct minions.
- **Pixel-Art Item Icons & Ground Loot Drops**: Rebuilt all base and unique item icons and ground loot drops with crisp beveled pixel geometry, glowing energy blades, and gem highlights.
- **Unified Pixel-Art Rooms, Backdrops & Props**: Replaced flat room geometry with cached beveled masonry tiles, biome parallax pixel backdrops, treasure chests, shrines, trial obelisks, zone gateways, and Dry Harbor fixtures.

## [1.3.1] - 2026-12-07
- **App Version**: `1.3.1`
- **Save Schema Version**: `1.3.0`
- **Co-op Protocol Version**: `1.3.0`

### Added
- **Draggable 1-Box Forge Orbs**: Converted all 12 Forge Orbs (Sprout Transmute, Sapphire Ascension, Gilded Sovereign, Verdant/Cobalt/Exalted/Apex Augments, Reforge Stone, Orb of Annulment, Fracturing Seal, Orb of Corruption, and Gleaner's Linker Prism) into compact 1-box currency tiles with distinct custom pixel-art silhouettes and color schemes.
- **Drag-and-Drop & Tap-to-Apply Crafting**: Drag any Forge Orb directly onto bag items, equipped gear, rings, or flasks (or tap/click an orb and then tap/click a glowing valid target item; hold Shift on PC to chain-craft).
- **Targeted Affix Picker**: Applying an Orb of Annulment or Fracturing Seal onto gear with multiple unlocked affixes opens a compact affix selector right beside the item.

### Changed
- **Decluttered Item HUD**: Removed the long wall of crafting buttons from the item details popover so item inspection stays clean and readable.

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
