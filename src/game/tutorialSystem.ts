/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Interactive System Tutorial Guide
 *
 * Covers Basic Controls & Movement first, then offers the choice to continue
 * into the full Advanced Systems Tutorial or dive straight into the game.
 * Also accessible anytime from Settings / Hub / Nav.
 */

export interface TutorialChapter {
  id: string;
  section: 'basic' | 'advanced';
  title: string;
  subtitle: string;
  accent: string;
  bullets: { label: string; body: string }[];
  tip: string;
}

export const BASIC_TUTORIAL_CHAPTERS: TutorialChapter[] = [
  {
    id: 'tut_controls',
    section: 'basic',
    title: 'Controls & Movement',
    subtitle: 'Master footing, aiming, dodging, and survival before entering the Rain.',
    accent: '#f2c14e',
    bullets: [
      {
        label: 'Move & Platforming',
        body: 'Keyboard: A / D (or Arrows) to run, W / Space to Jump, S to drop through thin ledges. Jump into any solid wall to Wall-Slide & Wall-Kick upward! Controller: Left Stick + A / Cross. Touch: Left Thumbstick + Jump button.'
      },
      {
        label: 'Aim & Basic Attack',
        body: 'Keyboard/Mouse: Aim with cursor and hold Left Click (or J). Controller: Right Stick to aim + X / Square to strike. Touch: Right Aim Joystick fires automatically or tap Lock-On to snap onto the nearest visible enemy!'
      },
      {
        label: 'Dodge Roll (Invulnerability)',
        body: 'Press Shift / K (Controller B / Circle) to dodge-roll cleanly through enemy projectiles, boss slams, and ground hazards. Watch your dodge cooldown ring!'
      },
      {
        label: 'Flasks, Skills & Recall',
        body: 'Press F (LB/L1) to drink a Flask, Q / R / C (RB / LT / RT) for your 3 equipped Active Skills, E (Y/Triangle) to interact with chests/doors/NPCs, and B (Select) to channel a 3-second Recall back to Dry Harbor (unavailable in boss rooms; canceled if you take damage).'
      }
    ],
    tip: 'You can remap Keyboard & Controller buttons, adjust Controller Cursor Speed, or drag Touchscreen buttons anywhere in Settings!'
  },
  {
    id: 'tut_combat_flow',
    section: 'basic',
    title: 'Rooms, Pathways & Dying',
    subtitle: 'Explore branching rooms, rescue Dry Harbor vendors, and protect your Lives.',
    accent: '#7fe0ff',
    bullets: [
      {
        label: 'Branching Doors & Map Pathways',
        body: 'Clear the room quota to unlock its exits. Different doors lead to different wings & neighboring regions! Open your World Map (M) to inspect revealed rooms and pathways.'
      },
      {
        label: 'Rescuing Dry Harbor Vendors',
        body: 'Key crafters & merchants are trapped across the Campaign Acts. Find and free them in exploration rooms to unlock their services permanently in Dry Harbor. Active Skills are learned exclusively from the Skill Merchant (Scribe Lyra).'
      },
      {
        label: 'Lives, Spite & Co-op Downed State',
        body: 'Each character has 3 Lives. Losing all lives claims the character and harvests Spite from their progress for the permanent Altar of Spite. In Co-op, hitting 0 HP puts you in a Downed state so allies can revive you — you only lose a Life if the entire party wipes!'
      }
    ],
    tip: 'Finish this basic briefing to either head straight into Dry Harbor or continue into the Advanced Systems Tutorial.'
  }
];

export const ADVANCED_TUTORIAL_CHAPTERS: TutorialChapter[] = [
  {
    id: 'tut_weapons',
    section: 'advanced',
    title: 'Weapons & Archetypes',
    subtitle: 'Every weapon family has distinct attack feel, speed, reach, and skill compatibility.',
    accent: '#ff9a47',
    bullets: [
      {
        label: 'Swords, Greatswords & Hammers',
        body: '1H Shortswords & Swords pair with Shields for balanced speed and defense. 2H Longswords, Greatswords, and Warhammers swing slower but hit with crushing stagger and huge AoE.'
      },
      {
        label: 'Daggers, Scimitars & Crossbows (Thief Arsenal)',
        body: 'Daggers (Stiletto, Kris, Kukri) deliver blistering attack speed and high base Crit. Scimitars & Cutlasses carve wide agile arcs with Evasion synergy. Hand, Heavy, and Repeater Crossbows fire high-velocity piercing quarrels!'
      },
      {
        label: 'Bows, Wands, Staves & Sceptres',
        body: 'Bows excel at long-range volleys and Far-Shot scaling (pair with Quivers). Wands & Staves cast elemental bolts and amplify spells (pair Wands with Focuses). Sceptres command Passive Minions and mark targets for your swarm (pair with Essence Orbs).'
      }
    ],
    tip: 'Active Skills check your equipped weapon type — inspect a skill card at Scribe Lyra to see which weapons can cast it.'
  },
  {
    id: 'tut_armor',
    section: 'advanced',
    title: 'Armor Types & Defenses',
    subtitle: 'Choose pure Armor, pure Evasion, pure Energy Shield, or Hybrid layers.',
    accent: '#60a5fa',
    bullets: [
      {
        label: 'Armor (Plate & Greaves)',
        body: 'Reduces incoming Physical hit damage via diminishing mitigation. Strongest against heavy melee slams and physical arrows, but does not reduce Elemental or Chaos hits.'
      },
      {
        label: 'Evasion Rating (Leather & Cloaks)',
        body: 'Flat Evasion Rating rolls against enemy Accuracy to completely dodge incoming attacks! ALL "% Increased Evasion" bonuses multiply your Flat Evasion Rating — so stack flat Evasion first, then multiply it with % Evasion.'
      },
      {
        label: 'Energy Shield (Silk Robes & Circlets)',
        body: 'Forms a glowing cyan barrier above your Life that absorbs Physical and Elemental damage first. After 5 seconds without taking damage (reducible on the Web), ES rapidly recharges to full. Chaos damage bypasses Energy Shield!'
      },
      {
        label: 'Hybrid Gear & Resistances',
        body: 'Brigandine (Armor+Evasion), Saintplate (Armor+ES), and Shadowsilk (Evasion+ES) blend two layers. Keep Fire, Cold, Lightning, Void, and Chaos Resistances positive — negative resistances amplify damage taken!'
      }
    ],
    tip: 'Use the Compare button in your Bag or Stash to inspect two pieces of gear side-by-side before swapping.'
  },
  {
    id: 'tut_affixes',
    section: 'advanced',
    title: 'Prefixes, Suffixes & Crafting',
    subtitle: 'Understand item affixes, Runes, and rarity-specific Crafting Currencies.',
    accent: '#54d17a',
    bullets: [
      {
        label: 'Prefixes & Suffixes (Up to 3 + 3)',
        body: 'Every rolled affix is either a Prefix (offense, flat damage, Max Life, Armor/Evasion/ES) or a Suffix (Attack Speed, Crit, Resistances, Cooldown Recovery, Move Speed). Higher Item Levels unlock higher Tiers (T1 up to T10!).'
      },
      {
        label: 'Rarity Upgrade Orbs (Separate Currencies)',
        body: 'Sprout Transmute Orb upgrades Grey → Green. Sapphire Ascension Orb upgrades Green → Blue. Gilded Sovereign Orb upgrades Blue → Yellow. Each upgrade currency is strictly tied to its rarity step!'
      },
      {
        label: 'Rarity-Locked Augment Orbs & Meta Crafting',
        body: 'Verdant Augment adds a T1–T2 mod to GREEN items only. Cobalt Augment adds T2–T4 to BLUE items only. Exalted (T4–T6) and Cistern Apex (T6–T10) Augments work on YELLOW items only. Use Fracturing Seals to permanently Lock a god-roll affix before using Reforge Stones or Orbs of Annulment!'
      },
      {
        label: 'Socketed Runes & Corruption',
        body: 'Socket Runes into gear for guaranteed elemental ailments, crit, speed, or defensive layers. Orbs of Corruption can mutate any item (even Uniques!) past normal limits — or permanently brick it.'
      }
    ],
    tip: 'Always check whether an item has open Prefix or Suffix slots before spending an Augment Orb.'
  },
  {
    id: 'tut_web',
    section: 'advanced',
    title: 'The Skill Web & Ascendancies',
    subtitle: 'Plan builds across hundreds of interconnected nodes, Jewel Sockets, and Keystones.',
    accent: '#c98aff',
    bullets: [
      {
        label: 'Web Node Types',
        body: 'Start at your Class Origin and path outward through Attribute nodes (STR/DEX/INT), Lesser nodes, powerful Notable/Major wheels, and build-defining Keystones (big upside paired with a real trade-off).'
      },
      {
        label: 'Jewel Sockets',
        body: 'Over 30 Jewel Sockets dot the inner, mid, outer, and grand rim rings. Allocate a Socket to slot Normal, Magic, Rare, or Unique Radius Jewels that transform nearby passive nodes.'
      },
      {
        label: 'Ascendancy Trials',
        body: 'Conquer Ascendancy Trial Altars in the campaign to choose one of 3 specialized Ascendancy subclasses per class (15 total across Warrior, Ranger, Mage, Summoner, and Thief!).'
      }
    ],
    tip: 'Click any distant node on the Skill Web to preview the shortest path to reach it.'
  },
  {
    id: 'tut_drafts',
    section: 'advanced',
    title: 'Drafts & Cursed Decrees',
    subtitle: 'Stack synergistic run-altering boons as you level and clear chambers.',
    accent: '#ffe066',
    bullets: [
      {
        label: 'Level-Gated Progression',
        body: 'Early drafts offer foundational stats and weapon/defense synergies. High-impact boons and Cursed Decrees unlock as your character climbs through higher level thresholds.'
      },
      {
        label: 'Clean 1-Stack Triggers & Auto-Chaining',
        body: 'Triggered draft buffs (like dodge-crit or wall-jump surges) refresh cleanly at 1 stack instead of exploiting infinite stacks. If you have multiple pending drafts, picking one automatically chains straight into the next choice!'
      },
      {
        label: 'Cursed Decrees',
        body: 'Crimson Cursed drafts pair huge build multipliers with dangerous downsides (like lower resistances or standing-still vulnerability). Weigh the risk carefully!'
      }
    ],
    tip: 'Look for matching synergy tags (Crit, Dodge, Elemental, Momentum, Defense) to snowball a cohesive build.'
  },
  {
    id: 'tut_essence',
    section: 'advanced',
    title: 'The Essence Mechanic',
    subtitle: 'Reserve Essence to sustain permanent Minions, Auras, and Cast-On Triggers.',
    accent: '#38bdf8',
    bullets: [
      {
        label: 'Base Pool & Essence Orbs',
        body: 'Your Essence pool (open via the Essence tab) powers persistent abilities. Equipping an Off-Hand Essence Orb/Ball grants +100 Base Essence, and Essence Bosses in the campaign permanently expand your pool by +25 each!'
      },
      {
        label: 'Passive Minions',
        body: 'Reserve Essence to summon permanent Skeletal Vanguards, Glass Wraiths, Ink Sentinels, Tallow Golems, Storm Sprites, or Abyssal Reapers. They fight autonomously, cross room transitions with you, and sync to co-op allies!'
      },
      {
        label: 'Auras & Cast-On Triggers',
        body: 'Reserve Essence for permanent Auras (defensive wards, haste, crit, elemental power) or Meta Cast-On Triggers (Cast on Crit, Cast on Evade, Cast on Ailment) that auto-fire socketed skills when charged.'
      }
    ],
    tip: 'Scale Essence Reservation Efficiency on the Skill Web and jewelry to run multiple Auras, Triggers, and Minions at once.'
  },
  {
    id: 'tut_soul',
    section: 'advanced',
    title: 'The Soul Form (Spectral) Mechanic',
    subtitle: 'Step loose of your mortal body to solve Spirit Puzzles and unleash Spectral power.',
    accent: '#9bf2ea',
    bullets: [
      {
        label: 'Entering Spectral Form',
        body: 'After unlocking Spectral Form (Trial I / Campaign Rite), press G (Controller R3) to leave your Mortal Body behind and phase into your ghostly Soul Form.'
      },
      {
        label: 'Spirit Puzzles & Spectral Relics',
        body: 'Only your Spectral Form can shatter Spirit Chains on trapped NPCs and activate hidden Spectral Levers inside chambers for bonus shards and Soul Relics. Visit Maren the Spirit Broker in Dry Harbor to equip Censers, Soul Cisterns, Paper Seals & Spirit Bells!'
      },
      {
        label: 'Spectral HP & Soul Fracture',
        body: 'While in Spectral Form, damage hits your Spectral HP instead of your Life. If Spectral HP hits 0, you snap violently back to your Mortal Body with a temporary Soul Fracture lockout.'
      }
    ],
    tip: 'Use Spectral Form tactically to scout hazards, trigger Spirit Puzzles, or unleash burst windows safely.'
  },
  {
    id: 'tut_pinnacle',
    section: 'advanced',
    title: 'Pinnacle Bosses, Sets & Boss Shards',
    subtitle: 'Conquer endgame multi-phase Pinnacle encounters for 8-slot Sets and Prismatic Shards.',
    accent: '#f472b6',
    bullets: [
      {
        label: 'Unlocking Endgame & The Sets/Shards Tab',
        body: 'Defeat the Campaign Boss (Depth 20) or reach Level 100 to unlock Pinnacle Boss encounters and reveal the Sets & Shards tab in your Bag!'
      },
      {
        label: '8-Slot Mix-and-Match Set Pieces',
        body: 'Pinnacle Bosses drop Set Pieces for 8 separate endgame slots (2 Wrists, 2 Ears, Lantern, Watch, Brooch, Talisman). Combine 2, 4, 6, or 8 pieces from any sets (e.g., 4+4 or 6+2) for massive build-defining bonuses.'
      },
      {
        label: '6-Color Base & Prismatic Charged Shards',
        body: 'Socket up to 6 color-locked Boss Shards (Red, Orange, Yellow, Green, Blue, Purple). Base Shards roll 1–15% in their color-exclusive stat pool, while rare Prismatic Charged Shards roll an extraordinary 15–30%!'
      }
    ],
    tip: 'Pinnacle Bosses feature distinct multi-phase arenas and signature mechanics — bring capped resistances and strong mobility!'
  }
];

export const ALL_TUTORIAL_CHAPTERS: TutorialChapter[] = [
  ...BASIC_TUTORIAL_CHAPTERS,
  ...ADVANCED_TUTORIAL_CHAPTERS
];
