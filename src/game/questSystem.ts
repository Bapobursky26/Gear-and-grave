/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Def-Driven Quest, System Unlock & Cistern Raid Chronicle Framework
 * Ties together:
 *  - Core System-Unlocking Quests (Legendary Gems, Broker Vaelis NPC, Pinnacle Boss Gates, Prestige Ladder, Brand Loom)
 *  - "The Drowned Architecture" — 6-Chapter Deep Storytelling Saga Unlocking The Cistern Reliquary Raid
 *  - Campaign Act Milestones, Harbor Vendor Contracts, Apex Bounties, Mythic Discoveries, Raid Contracts & Weekly Board
 * High-value rewards & permanent account/hero unlocks only — zero filler chores.
 */

export type QuestCategory = 'unlock' | 'raid_story' | 'act' | 'vendor' | 'bounty' | 'discovery' | 'raid' | 'weekly';

export type QuestVendorId = 'ironjaw' | 'lyra' | 'orin' | 'reliquary' | 'journal';

export type SystemUnlockKey =
  | 'legendary_gems'
  | 'npc_vaelis'
  | 'pinnacle_gates'
  | 'prestige_ladder'
  | 'cistern_raid';

export interface QuestObjectiveDef {
  id: string;
  label: string;
  event:
    | 'boss_kill'
    | 'pinnacle_kill'
    | 'reliquary_boss_kill'
    | 'cistern_rite'
    | 'flux_weaver_kill'
    | 'depth_clear'
    | 'act_clear'
    | 'forge_craft'
    | 'soul_sever'
    | 'soul_cache'
    | 'raid_clear'
    | 'raid_mastery'
    | 'sixth_symbol'
    | 'yamato_quench'
    | 'enemy_kill'
    | 'essence_kill';
  target: number;
  minDepth?: number;
  minAct?: number;
}

export interface QuestRewardBundle {
  label: string;
  systemUnlock?: SystemUnlockKey;
  systemUnlockLabel?: string;
  craftOrbs?: Record<string, number>;
  brandFlux?: number;
  unattunedBrands?: number;
  reliquaryKeys?: number;
  pinnacleKeyRandom?: boolean;
  astrolabeTier?: number;
  gemPower?: number;
  spite?: number;
  shards?: number;
  bonusSkillPts?: number;
  legendaryGem?: boolean;
  targetedUniqueSlot?: 'main' | 'armor' | 'amulet' | 'ring';
  guaranteedRareWeaponIlvl?: number;
  unlockMasterworkStock?: boolean;
  titleId?: string;
}

export interface QuestDef {
  id: string;
  title: string;
  category: QuestCategory;
  vendor: QuestVendorId;
  vendorName: string;
  color: string;
  summary: string;
  lore?: string;
  storyParagraphs?: string[];
  chapterNum?: number;
  chapterTotal?: number;
  prereqQuestId?: string;
  hiddenUntilDiscovered?: boolean;
  repeatableWeekly?: boolean;
  objectives: QuestObjectiveDef[];
  reward: QuestRewardBundle;
}

export interface HeroQuestState {
  progress: Record<string, Record<string, number>>; // questId -> objectiveId -> count
  claimed: Record<string, number>; // questId -> timestamp claimed
  discovered: Record<string, boolean>; // for hidden/mythic quests
  unlocks: Partial<Record<SystemUnlockKey, boolean>>;
  weeklySeed: string; // YYYY-WW rotation key
  weeklyClaimed: Record<string, boolean>;
  masterworkStockUnlocked?: boolean;
}

export interface QuestEventPayload {
  type: QuestObjectiveDef['event'];
  amount?: number;
  depth?: number;
  act?: number;
}

export const QUEST_CATEGORY_META: Record<QuestCategory, { label: string; color: string }> = {
  unlock: { label: 'System Unlock', color: '#ffd166' },
  raid_story: { label: 'Cistern Saga', color: '#c084fc' },
  act: { label: 'Campaign Acts', color: '#f59e0b' },
  vendor: { label: 'Harbor Contracts', color: '#38bdf8' },
  bounty: { label: 'Apex Bounties', color: '#fb7185' },
  discovery: { label: 'Mythic Discoveries', color: '#ff5cd6' },
  raid: { label: 'Cistern Raid', color: '#a78bfa' },
  weekly: { label: 'Weekly Board', color: '#54d17a' }
};

export const CISTERN_SAGA_IDS = [
  'raid_saga_1',
  'raid_saga_2',
  'raid_saga_3',
  'raid_saga_4',
  'raid_saga_5',
  'raid_saga_6'
] as const;

export const QUEST_DEFS: QuestDef[] = [
  // ===========================================================================
  // 1. CORE SYSTEM-UNLOCKING QUESTS (NPCs, Gems, Pinnacle Gates, Prestige, Loom)
  // ===========================================================================
  {
    id: 'unlock_legendary_gems',
    title: 'The Resonant Facets',
    category: 'unlock',
    vendor: 'lyra',
    vendorName: 'Scribe Lyra',
    color: '#7fe0ff',
    summary: 'Recover resonant bone-prisms from early Act Wardens so Scribe Lyra can awaken your Legendary Gem Vault & Resonance.',
    lore: '"Mortal steel can only be hammered so sharp. To surpass flesh, you must teach your armor to sing in Resonance."',
    storyParagraphs: [
      'Scribe Lyra holds a cracked blue crystal to the harbor lamp. Inside its facets, a faint heartbeat answers the distant surf. "The wardens of the outer rains are not merely monsters—they are kilns," she murmurs. "Their marrow crystallizes around old hymns."',
      'Defeat two dungeon bosses and break through Act II so Lyra can calibrate your Resonance Sockets and open your Legendary Gem Vault permanently.'
    ],
    objectives: [
      { id: 'act2', label: 'Clear Act II Boss', event: 'act_clear', target: 1, minAct: 2 },
      { id: 'boss2', label: 'Defeat 2 Bosses', event: 'boss_kill', target: 2 }
    ],
    reward: {
      label: '✦ UNLOCKS LEGENDARY GEMS & RESONANCE · 1 Starter Legendary Gem · +20 Gem Power · 2 Regal Orbs',
      systemUnlock: 'legendary_gems',
      systemUnlockLabel: 'Legendary Gems & Resonance Vault',
      legendaryGem: true,
      gemPower: 20,
      craftOrbs: { regal: 2 }
    }
  },
  {
    id: 'unlock_npc_vaelis',
    title: 'The Sunken Ledger (Unlock Broker Vaelis)',
    category: 'unlock',
    vendor: 'orin',
    vendorName: 'Quartermaster Orin',
    color: '#ffe066',
    summary: 'Follow an encrypted Sanctum manifest into Depth 12+ and break an Essence Guardian to summon Broker Vaelis to the Astrolabe Sanctum.',
    lore: '"Vaelis deals in star-charts, Astrolabes, and forbidden Crafting Vows—but he refuses to open his stall for amateurs."',
    storyParagraphs: [
      'Quartermaster Orin slides a salt-stained brass ledger across his table. Its margins are stamped with an astrolabe crest no Harbor guild owns. "Broker Vaelis was exiled from the upper observatories for selling sealed maps to grave-divers," Orin says.',
      '"He left a courier beacon down past Depth 12, guarded by an Essence Warden. Break that seal and prove your steel—Vaelis will open his Sanctum Quartermaster stall to you."'
    ],
    objectives: [
      { id: 'd12', label: 'Clear 2 Depth 12+ Rooms', event: 'depth_clear', target: 2, minDepth: 12 },
      { id: 'ess1', label: 'Defeat 1 Essence Boss', event: 'essence_kill', target: 1 }
    ],
    reward: {
      label: '✦ UNLOCKS NPC: BROKER VAELIS (Sanctum Quartermaster) · 1 Tier 1 Astrolabe · 3 Exalted Augments · +1 Skill Pt',
      systemUnlock: 'npc_vaelis',
      systemUnlockLabel: 'Broker Vaelis · Sanctum Quartermaster',
      astrolabeTier: 1,
      craftOrbs: { augExalted: 3 },
      bonusSkillPts: 1
    }
  },
  {
    id: 'unlock_pinnacle_gates',
    title: 'Keys to the Five Thrones',
    category: 'unlock',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#fb7185',
    summary: 'Break the Seventh Gate, survive Depth 18+, and master Soul Severing to awaken the Five Pinnacle Boss Key Altars.',
    lore: '"Vaelor, Nyxara, Malakor, Vexarion, Aurelius—five thrones sealed behind dead starlight, waiting for a challenger who can cut through the Veil."',
    storyParagraphs: [
      'Beneath the Astrolabe Sanctum stand five towering stone thresholds—cold, silent, and sealed against mortal touch. The Reliquary Keeper traces the burnt sigil on each arch: "These five sovereigns did not fall when the Rains began. They locked themselves in their vaults and waited."',
      'Conquer Act VII, clear chambers at Depth 18 or deeper, and sever three enemies or veils in Soul Form [R] to wake the Five Throne Altars and claim your first Pinnacle Boss Key.'
    ],
    objectives: [
      { id: 'act7_p', label: 'Clear Act VII Boss', event: 'act_clear', target: 1, minAct: 7 },
      { id: 'd18_p', label: 'Clear 2 Depth 18+ Rooms', event: 'depth_clear', target: 2, minDepth: 18 },
      { id: 'sev_p', label: 'Soul-Sever 3 Foes or Veils', event: 'soul_sever', target: 3 }
    ],
    reward: {
      label: '✦ UNLOCKS ALL 5 PINNACLE BOSS GATES · 1 Pinnacle Boss Key · 2 Mythic Augments · +1 Skill Pt',
      systemUnlock: 'pinnacle_gates',
      systemUnlockLabel: 'Five Pinnacle Boss Sanctum Gates',
      pinnacleKeyRandom: true,
      craftOrbs: { augMythic: 2 },
      bonusSkillPts: 1
    }
  },
  {
    id: 'unlock_prestige_ladder',
    title: 'Crown Beyond the Hundredth',
    category: 'unlock',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#c084fc',
    summary: 'Fell a Pinnacle Sovereign and conquer Depth 20+ to ignite the Prestige Base-Stat Allocator and Crest Hunt Ladder.',
    lore: '"Mortal growth ends at the hundredth step. Beyond it lies the Prestige staircase—carved from sovereign marrow and raided crests."',
    storyParagraphs: [
      'When a hero approaches the ceiling of mortal mastery, the ancient scales inside the Sanctum begin to tip. Ordinary experience can no longer temper your base damage or defenses—only sovereign ash can.',
      'Slay any Pinnacle Boss and clear two Depth 20+ chambers to break the mortal cap, permanently awakening your Prestige Base-Stat Allocator and the Crest Hunt Prestige Ladder.'
    ],
    prereqQuestId: 'unlock_pinnacle_gates',
    objectives: [
      { id: 'pin1_pr', label: 'Defeat 1 Pinnacle Boss', event: 'pinnacle_kill', target: 1 },
      { id: 'd20_pr', label: 'Clear 2 Depth 20+ Rooms', event: 'depth_clear', target: 2, minDepth: 20 }
    ],
    reward: {
      label: '✦ UNLOCKS PRESTIGE LADDER & CREST HUNTS · 100 Brand Flux · 2 Lock Orbs · +1 Skill Pt',
      systemUnlock: 'prestige_ladder',
      systemUnlockLabel: 'Prestige Allocator & Crest Hunt Ladder',
      brandFlux: 100,
      craftOrbs: { lock: 2 },
      bonusSkillPts: 1
    }
  },
  {
    id: 'unlock_brand_loom',
    title: 'Sparks of the Fractured Loom',
    category: 'unlock',
    vendor: 'ironjaw',
    vendorName: 'Torvald Ironjaw',
    color: '#e879f9',
    summary: 'Hunt your first Flux Weaver Harbinger and temper steel at the anvil so Ironjaw can attune a fresh Weapon Brand for you.',
    lore: '"Those prismatic weavers tear echoes straight out of alternate timelines. Bring me one’s dust and I’ll show you how to bind a Brand to a blade."',
    objectives: [
      { id: 'fw1', label: 'Slay 1 Flux Weaver Harbinger', event: 'flux_weaver_kill', target: 1 },
      { id: 'cr3', label: 'Craft or Enhance 3 Items', event: 'forge_craft', target: 3 }
    ],
    reward: {
      label: '1 Unattuned Weapon Brand · 90 Brand Flux · 2 Exalted Augments',
      unattunedBrands: 1,
      brandFlux: 90,
      craftOrbs: { augExalted: 2 }
    }
  },
  {
    id: 'spine_depth20_power',
    title: 'Post-100 Spine: Raise the Power Floor',
    category: 'vendor',
    vendor: 'lyra',
    vendorName: 'Scribe Lyra',
    color: '#ffd166',
    summary: 'Push Depth 20+ to lift your item-level base floor and start the post-100 Item Power climb.',
    lore: '"After Level 100, raw XP stops carrying you. Higher depths raise your Item Power floor — slot your weapon first, then fill every weak piece."',
    objectives: [
      { id: 'sp_d20', label: 'Clear 2 Depth 20+ Rooms', event: 'depth_clear', target: 2, minDepth: 20 }
    ],
    reward: {
      label: '3 Exalted Augments · 60 Gem Power · 1 Tier-1 Astrolabe',
      craftOrbs: { augExalted: 3 },
      gemPower: 60,
      astrolabeTier: 1
    }
  },
  {
    id: 'spine_blacksmith_reforge',
    title: 'Ironjaw’s Reforge Lesson (Depth 30 Weapon)',
    category: 'vendor',
    vendor: 'ironjaw',
    vendorName: 'Torvald Ironjaw',
    color: '#fb923c',
    summary: 'Reach Depth 30+ and work the anvil once — Ironjaw will teach you how a high-iLvl crafted Rare weapon beats a low-iLvl Unique.',
    lore: '"Bring me heat from Depth 30 and strike the anvil once. A high-iLvl Rare base with two clean rolls will carry you straight through Pinnacles."',
    objectives: [
      { id: 'sp_d30', label: 'Clear 1 Depth 30+ Room', event: 'depth_clear', target: 1, minDepth: 30 },
      { id: 'sp_craft1', label: 'Craft or Reforge 1 Item at Forge', event: 'forge_craft', target: 1 }
    ],
    reward: {
      label: 'Guaranteed High-iLvl Useful Rare Weapon · 3 Exalted + 3 Regal + 1 Lock Orb',
      guaranteedRareWeaponIlvl: 105,
      craftOrbs: { augExalted: 3, regal: 3, lock: 1 }
    }
  },
  {
    id: 'spine_pinnacle_hunt',
    title: 'Pinnacle Sovereign Hunt',
    category: 'bounty',
    vendor: 'orin',
    vendorName: 'Cartographer Orin',
    color: '#f472b6',
    summary: 'Defeat 2 Pinnacle Bosses once your Item Power hits 385+ to farm advertised Uniques, Prestige XP, and Reliquary Seal Keys.',
    lore: '"Every Pinnacle throne guards build-defining Uniques and the Seal Keys that open the Cistern below."',
    objectives: [
      { id: 'sp_pin2', label: 'Defeat 2 Pinnacle Bosses', event: 'pinnacle_kill', target: 2 }
    ],
    reward: {
      label: '1 Reliquary Seal Key · 1 Random Pinnacle Key · 1 Legendary Gem',
      reliquaryKeys: 1,
      pinnacleKeyRandom: true,
      legendaryGem: true
    }
  },
  {
    id: 'spine_cistern_ready',
    title: 'Reliquary Readiness: Seal & Descend',
    category: 'raid',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#38bdf8',
    summary: 'Prove your build in the Reliquary Ladder or Cistern Rite (Rec Power 430–480) to earn Raid Seal Keys and Brand Flux.',
    lore: '"Raid relics are the peak chase, not the starter kit. Bring 480 Power, a Seal Key, and a sharp weapon."',
    objectives: [
      { id: 'sp_rq1', label: 'Defeat 1 Reliquary Boss or Cistern Rite', event: 'cistern_rite', target: 1 }
    ],
    reward: {
      label: '1 Reliquary Seal Key · 120 Brand Flux · 1 Unattuned Weapon Brand',
      reliquaryKeys: 1,
      brandFlux: 120,
      unattunedBrands: 1
    }
  },

  // ===========================================================================
  // 2. "THE DROWNED ARCHITECTURE" — 6-CHAPTER STORYLINE UNLOCKING CISTERN RAID
  // ===========================================================================
  {
    id: 'raid_saga_1',
    title: 'I. The Salt Beneath Dry Harbor',
    category: 'raid_story',
    vendor: 'lyra',
    vendorName: 'Scribe Lyra',
    color: '#7fe0ff',
    chapterNum: 1,
    chapterTotal: 6,
    summary: 'Investigate the five-beat tremor vibrating beneath Dry Harbor by clearing Act III and breaching a Spirit Barrier Soul Cache.',
    lore: '"Dry Harbor does not rest on stone. It rests on the roof of an inverted cathedral built to hold a drowned god’s breath."',
    storyParagraphs: [
      'For three nights, Scribe Lyra’s inkwells have refused to sit still. Every seventeen seconds, five concentric ripples bloom across the black ink—four steady pulses, and a fifth that strikes like a submerged bell. When she pressed her ear to the quay stones at low tide, she heard iron chains groaning half a mile below the pilings.',
      '"We thought the Seven Rains were weather," Lyra whispers, spreading a trembling chart of the harbor bedrock. "They aren’t. They are overflow. Something vast and mechanical lies under our feet, and its spillways are waking up."',
      'Break through Act III and phase through a Spirit Barrier wall in Soul Form [R] to recover a salt-encrusted mason’s cache before the tide erases its script.'
    ],
    objectives: [
      { id: 'rs1_act3', label: 'Clear Act III Boss', event: 'act_clear', target: 1, minAct: 3 },
      { id: 'rs1_cache', label: 'Claim 1 Spirit Barrier Soul Cache', event: 'soul_cache', target: 1 }
    ],
    reward: {
      label: 'Advances Cistern Saga → Ch. II · 3 Regal Orbs · +45 Spite',
      craftOrbs: { regal: 3 },
      spite: 45
    }
  },
  {
    id: 'raid_saga_2',
    title: 'II. Five Glyphs of the Flood',
    category: 'raid_story',
    vendor: 'lyra',
    vendorName: 'Scribe Lyra',
    color: '#38bdf8',
    chapterNum: 2,
    chapterTotal: 6,
    prereqQuestId: 'raid_saga_1',
    summary: 'Help Scribe Lyra map the Cistern’s five valve glyphs by shattering 2 Essence Guardians and Soul-Severing 4 shielded foes.',
    lore: '"Sun, Crescent, Chalice, Bell, Crown. Not prayers—valve commands. The entire Cistern is one enormous machine."',
    storyParagraphs: [
      'Inside the mason’s cache you brought back lay a lead rubbing of five geometric sigils—Sun, Crescent, Chalice, Bell, and Crown. Lyra spent the night cross-referencing them against Harbor flood ledgers and came away pale.',
      '"Every glyph is a mechanical order," she explains. "The Sun burns the floodgates; the Crescent flips the mirror-valves; the Chalice holds still water; the Bell calls the deep weight; the Crown seals the core. And there is a scratched-out sixth margin—someone tried to chisel an escape hatch into the glass."',
      'To trace where the upper aqueducts feed the machine, hunt down two Essence Bosses and sever four enemies or spectral veils in Soul Form [R] so Lyra can follow the leaking current.'
    ],
    objectives: [
      { id: 'rs2_ess', label: 'Defeat 2 Essence Bosses', event: 'essence_kill', target: 2 },
      { id: 'rs2_sev', label: 'Soul-Sever 4 Foes or Veils', event: 'soul_sever', target: 4 }
    ],
    reward: {
      label: 'Advances Cistern Saga → Ch. III · 1 Legendary Gem · 3 Exalted Augments',
      legendaryGem: true,
      craftOrbs: { augExalted: 3 }
    }
  },
  {
    id: 'raid_saga_3',
    title: 'III. The Iron Floodgate & The Warden’s Oath',
    category: 'raid_story',
    vendor: 'ironjaw',
    vendorName: 'Torvald Ironjaw',
    color: '#fb923c',
    chapterNum: 3,
    chapterTotal: 6,
    prereqQuestId: 'raid_saga_2',
    summary: 'Temper a counter-resonant keyframe with Torvald Ironjaw by surviving Depth 18+ heat and working the forge 4 times.',
    lore: '"Thalassar did not guard the Cistern against thieves. He chained himself to the floodgate to keep what is inside from climbing out."',
    storyParagraphs: [
      'When you show Lyra’s rubbings to Torvald Ironjaw, the old smith sets his tongs down with sudden reverence. He points to a triple-linked iron stamp beneath the Chalice glyph. "My great-grandfather’s forge-mark," Torvald growls. "Three chains, tempered in brine-oil, each thick as a ship’s mast."',
      '"They bound the first great Warden—Thalassar—into the floodgate wall by his own oath. If you snap his chains carelessly, the whole upper hall floods and the stone faces above go mad. You’ll need an alloy that rings at the gate’s own frequency just to slip the outer tumblers."',
      'Survive three chambers at Depth 18 or deeper to gather deep-slag heat and temper four crafts or enhancements at the anvil.'
    ],
    objectives: [
      { id: 'rs3_d18', label: 'Clear 3 Depth 18+ Rooms', event: 'depth_clear', target: 3, minDepth: 18 },
      { id: 'rs3_craft', label: 'Craft or Enhance 4 Items', event: 'forge_craft', target: 4 }
    ],
    reward: {
      label: 'Advances Cistern Saga → Ch. IV · 1 Reliquary Seal Key · 85 Brand Flux',
      reliquaryKeys: 1,
      brandFlux: 85
    }
  },
  {
    id: 'raid_saga_4',
    title: 'IV. Voices in the Mirror Basin',
    category: 'raid_story',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#e879f9',
    chapterNum: 4,
    chapterTotal: 6,
    prereqQuestId: 'raid_saga_3',
    summary: 'Uncover the fate of the Twin Refractions by felling 2 Pinnacle Bosses and conquering Depth 22+.',
    lore: '"The Mirror Basin does not reflect your face. It keeps a copy, teaches it to breathe, and waits for you to step out of Still Water."',
    storyParagraphs: [
      'At the foot of the Astrolabe Sanctum, the Reliquary Keeper inspects Torvald’s freshly quenched keyframe and laughs softly—a dry sound like salt blowing over marble. "So the surface folk finally remember the Cistern," the Keeper says.',
      '"Past Thalassar’s iron lies the Whispering Gallery, where stone faces repeat the names of the dead—though half of them lie. Beyond that waits the Mirror Basin, where the twin wardens Vespera and Nyx split every diver’s soul into riptide and reflection. Only Still Water keeps a mind whole down there."',
      'Prove your build can withstand sovereign pressure: defeat two Pinnacle Bosses and clear two chambers at Depth 22 or deeper.'
    ],
    objectives: [
      { id: 'rs4_pin', label: 'Defeat 2 Pinnacle Bosses', event: 'pinnacle_kill', target: 2 },
      { id: 'rs4_d22', label: 'Clear 2 Depth 22+ Rooms', event: 'depth_clear', target: 2, minDepth: 22 }
    ],
    reward: {
      label: 'Advances Cistern Saga → Ch. V · 1 Reliquary Seal Key · 1 Unattuned Brand · 3 Mythic Augments',
      reliquaryKeys: 1,
      unattunedBrands: 1,
      craftOrbs: { augMythic: 3 }
    }
  },
  {
    id: 'raid_saga_5',
    title: 'V. The Reliquary Reckoning',
    category: 'raid_story',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#c084fc',
    chapterNum: 5,
    chapterTotal: 6,
    prereqQuestId: 'raid_saga_4',
    summary: 'Step into the Reliquary of Echoes to defeat a Reliquary projection and harvest a Flux Weaver Harbinger’s prism core.',
    lore: '"Before you face the Living Span and the Heart itself, test your cadence against the Reliquary’s echoes—and tear a prism core from the Void."',
    storyParagraphs: [
      'The Keeper unlocks an iron lantern whose blue flame refuses to flicker. "The Reliquary of Echoes is the rehearsal hall of the Sunken Cistern," they tell you. "Every boss trapped in the ladder is an afterimage of the true machinery below—Thalassar, the Twins, the Bellringer, the Choir, and the Heart’s faintest pulse."',
      '"Beyond the Twins’ basin stretches the Living Span: three crumbling aqueducts held up only by stone husks that freeze when watched. And at the bottom hangs the Heart of the Cistern—a bone-and-salt cathedral that changes shape three times before it stops breathing."',
      'Defeat at least one boss inside the Reliquary of Echoes Ladder and slay a Flux Weaver Harbinger to bind the prism core into your Cistern Keyframe.'
    ],
    objectives: [
      { id: 'rs5_rel', label: 'Defeat 1 Reliquary Ladder Boss', event: 'reliquary_boss_kill', target: 1 },
      { id: 'rs5_fw', label: 'Slay 1 Flux Weaver Harbinger', event: 'flux_weaver_kill', target: 1 }
    ],
    reward: {
      label: 'Advances Cistern Saga → Ch. VI (Finale) · 2 Reliquary Seal Keys · 120 Brand Flux · +1 Skill Pt',
      reliquaryKeys: 2,
      brandFlux: 120,
      bonusSkillPts: 1
    }
  },
  {
    id: 'raid_saga_6',
    title: 'VI. Break the Seal of the Sunken Cistern',
    category: 'raid_story',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#ffd166',
    chapterNum: 6,
    chapterTotal: 6,
    prereqQuestId: 'raid_saga_5',
    summary: 'Complete the Final Attunement Rite—unseal the Reliquary Gate or fell one more Reliquary/Pinnacle Sovereign—to permanently open The Cistern Reliquary Raid.',
    lore: '"Listen to the water. Read the glass. When the Heart finally stills, wait in the silence—and remember what lies beneath the harbor."',
    storyParagraphs: [
      'The five harmonic locks beneath Dry Harbor now sing in unbroken unison. Lyra stands beside Torvald and the Reliquary Keeper at the lip of the flooded shaft, watching blue steam curl out of the grate.',
      'The Keeper presses the completed Sunken Keyframe into your palm. It is freezing cold and heavy as an anchor. "Once this seal breaks, the Drowned Gate opens to you and your allies forever," the Keeper warns. "No voice down there will hold your hand. Trust your eyes, trust your partner, and if you find the sixth glyph hidden behind the glass—bring it to the Heart."',
      'Perform the Final Attunement Rite by unsealing the Reliquary Gate with a Seal Key, defeating a Reliquary Ladder Boss, or felling a Pinnacle Sovereign to unlock The Cistern Reliquary Raid forever!'
    ],
    objectives: [
      { id: 'rs6_rite', label: 'Complete the Final Cistern Rite (Unseal Reliquary Gate or Slay a Reliquary/Pinnacle Boss)', event: 'cistern_rite', target: 1 }
    ],
    reward: {
      label: '✦ PERMANENTLY UNLOCKS THE CISTERN RELIQUARY RAID · 2 Seal Keys · 1 Legendary Gem · 150 Brand Flux · +1 Skill Pt',
      systemUnlock: 'cistern_raid',
      systemUnlockLabel: 'The Cistern Reliquary (6-Stage Raid)',
      reliquaryKeys: 2,
      legendaryGem: true,
      brandFlux: 150,
      bonusSkillPts: 1
    }
  },

  // ===========================================================================
  // 3. CAMPAIGN ACT BEATS
  // ===========================================================================
  {
    id: 'act_whisperwood_breach',
    title: 'Break the Whisperwood Siege',
    category: 'act',
    vendor: 'orin',
    vendorName: 'Quartermaster Orin',
    color: '#54d17a',
    summary: 'Clear Act I Whisperwood and defeat its Warden Boss to open Dry Harbor.',
    lore: '"Every smith and scholar we lost in the pines is worth ten crates of salt. Bring them home."',
    objectives: [
      { id: 'act1', label: 'Clear Act I Boss', event: 'act_clear', target: 1, minAct: 1 }
    ],
    reward: {
      label: '+1 Bonus Skill Point · 3 Regal Orbs · 2 Exalted Augments',
      bonusSkillPts: 1,
      craftOrbs: { regal: 3, augExalted: 2 }
    }
  },
  {
    id: 'act_mid_campaign_descent',
    title: 'Into the Sunken Vaults',
    category: 'act',
    vendor: 'orin',
    vendorName: 'Quartermaster Orin',
    color: '#f59e0b',
    summary: 'Push through Act IV and prove your build against deeper biome bosses.',
    lore: '"Past the third gate the stone starts humming. Bring better steel than what you arrived in."',
    objectives: [
      { id: 'act4', label: 'Clear Act IV Boss', event: 'act_clear', target: 1, minAct: 4 },
      { id: 'bosses4', label: 'Defeat 4 Campaign/Depth Bosses', event: 'boss_kill', target: 4 }
    ],
    reward: {
      label: '+1 Bonus Skill Point · 1 Reliquary Seal Key · 3 Exalted Augments',
      bonusSkillPts: 1,
      reliquaryKeys: 1,
      craftOrbs: { augExalted: 3, annul: 2 }
    }
  },
  {
    id: 'act_endgame_threshold',
    title: 'Crown of the Seventh Gate',
    category: 'act',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#fbbf24',
    summary: 'Conquer Act VII and survive the Endgame Threshold to claim the Abyssal Signet.',
    lore: '"Seven seals hold the harbor dry. Break the last and the Depths open without mercy."',
    objectives: [
      { id: 'act7', label: 'Clear Act VII Boss', event: 'act_clear', target: 1, minAct: 7 }
    ],
    reward: {
      label: '+2 Bonus Skill Points · 2 Reliquary Seal Keys · 1 Legendary Gem',
      bonusSkillPts: 2,
      reliquaryKeys: 2,
      legendaryGem: true
    }
  },

  // ===========================================================================
  // 4. VENDOR CONTRACTS
  // ===========================================================================
  {
    id: 'vendor_ironjaw_masterwork',
    title: 'Ironjaw’s Masterwork Anvil',
    category: 'vendor',
    vendor: 'ironjaw',
    vendorName: 'Torvald Ironjaw',
    color: '#fb923c',
    summary: 'Forge or enhance gear 6 times and conquer Depth 15+ bosses to unlock Torvald’s Masterwork Discount & Stock.',
    lore: '"Bring me heat from Depth 15 and I’ll stop holding back my royal stock."',
    objectives: [
      { id: 'crafts', label: 'Craft or Forge 6 Items', event: 'forge_craft', target: 6 },
      { id: 'd15', label: 'Clear 2 Depth 15+ Rooms', event: 'depth_clear', target: 2, minDepth: 15 }
    ],
    reward: {
      label: 'Permanent Ironjaw Masterwork (-25% Forge Gold) · 4 Exalted & 3 Annul Orbs',
      unlockMasterworkStock: true,
      craftOrbs: { augExalted: 4, annul: 3, lock: 2 }
    }
  },
  {
    id: 'vendor_lyra_soul_resonance',
    title: 'Lyra’s Spectral Resonance',
    category: 'vendor',
    vendor: 'lyra',
    vendorName: 'Scribe Lyra',
    color: '#7fe0ff',
    summary: 'Use Soul Form [R] to Sever enemy shields/veils and breach Spirit Barrier Caches in the Depths.',
    lore: '"The mortal blade stops at bone. Strike in Soul Form and even the Veil splits cleanly."',
    objectives: [
      { id: 'severs', label: 'Soul-Sever 5 Enemies or Boss Veils', event: 'soul_sever', target: 5 },
      { id: 'caches', label: 'Claim 2 Spirit Barrier Soul Caches', event: 'soul_cache', target: 2 }
    ],
    reward: {
      label: '1 Random Legendary Gem · 4 Sovereign Orbs · 3 Mythic Augments',
      legendaryGem: true,
      craftOrbs: { sovereign: 4, augMythic: 3 }
    }
  },
  {
    id: 'vendor_orin_depth_cartographer',
    title: 'Orin’s Abyssal Cartography',
    category: 'vendor',
    vendor: 'orin',
    vendorName: 'Quartermaster Orin',
    color: '#38bdf8',
    summary: 'Push deep into the Endgame Atlas (Depth 20+) and harvest Essence Guardians.',
    lore: '"Charts end at Depth 20. Everything beyond that is yours to name."',
    objectives: [
      { id: 'd20', label: 'Clear 3 Depth 20+ Rooms', event: 'depth_clear', target: 3, minDepth: 20 },
      { id: 'ess', label: 'Defeat 2 Essence Bosses', event: 'essence_kill', target: 2 }
    ],
    reward: {
      label: '2 Reliquary Seal Keys · 1 Targeted Unique Weapon · +80 Spite',
      reliquaryKeys: 2,
      targetedUniqueSlot: 'main',
      spite: 80
    }
  },

  // ===========================================================================
  // 5. APEX BOUNTIES
  // ===========================================================================
  {
    id: 'bounty_flux_weaver',
    title: 'Hunt the Flux Weaver',
    category: 'bounty',
    vendor: 'ironjaw',
    vendorName: 'Torvald Ironjaw',
    color: '#e879f9',
    summary: 'Track and slay Flux Weaver Harbingers in Depth 10+ chambers to harvest raw Brand Flux.',
    lore: '"Those prism-spiders spin weapon brands straight out of fractured timelines."',
    objectives: [
      { id: 'fw', label: 'Slay 2 Flux Weaver Harbingers', event: 'flux_weaver_kill', target: 2 }
    ],
    reward: {
      label: '120 Brand Flux · 2 Unattuned Weapon Brands · 2 Exalted Augments',
      brandFlux: 120,
      unattunedBrands: 2,
      craftOrbs: { augExalted: 2 }
    }
  },
  {
    id: 'bounty_pinnacle_slayer',
    title: 'Trial of the Pinnacle',
    category: 'bounty',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#fb7185',
    summary: 'Enter Pinnacle Arenas and fell three Endgame Pinnacle Bosses.',
    lore: '"Only the sharpest builds survive the throne rooms below the Cistern."',
    objectives: [
      { id: 'pin', label: 'Defeat 3 Pinnacle Bosses', event: 'pinnacle_kill', target: 3 }
    ],
    reward: {
      label: '1 Targeted Unique Amulet · 3 Mythic Augments · 2 Reliquary Keys',
      targetedUniqueSlot: 'amulet',
      reliquaryKeys: 2,
      craftOrbs: { augMythic: 3, lock: 2 }
    }
  },

  // ===========================================================================
  // 6. MYTHIC DISCOVERIES
  // ===========================================================================
  {
    id: 'discovery_severed_horizon',
    title: 'The Severed Horizon (Yamato)',
    category: 'discovery',
    vendor: 'ironjaw',
    vendorName: 'Torvald Ironjaw',
    color: '#ff5cd6',
    summary: 'Recover the Severed Sheath Fragment from a live Cistern Raid clear, temper it with 5 Pinnacle kills and Depth 25+, then quench YAMATO at Ironjaw’s anvil.',
    lore: '"A blade that cuts distance itself cannot be forged from iron alone."',
    hiddenUntilDiscovered: true,
    objectives: [
      { id: 'quench', label: 'Awaken Exotic Katana YAMATO at Ironjaw', event: 'yamato_quench', target: 1 }
    ],
    reward: {
      label: '150 Brand Flux · 3 Mythic Augments · Mythic Acclaim',
      brandFlux: 150,
      craftOrbs: { augMythic: 3 }
    }
  },
  {
    id: 'discovery_sixth_symbol',
    title: 'The Sixth Symbol · Severed Mirror',
    category: 'discovery',
    vendor: 'lyra',
    vendorName: 'Scribe Lyra',
    color: '#ff5cd6',
    summary: 'Uncover the hidden 6th Cistern glyph (Severed Mirror) through Soul Form reflection inside the Sunken Cistern Raid.',
    lore: '"The architects carved five glyphs for the water, and a sixth for what escaped the glass."',
    hiddenUntilDiscovered: true,
    objectives: [
      { id: 'sym6', label: 'Attune the Hidden 6th Cistern Symbol', event: 'sixth_symbol', target: 1 }
    ],
    reward: {
      label: '1 Legendary Gem · 150 Brand Flux · 2 Reliquary Seal Keys',
      legendaryGem: true,
      brandFlux: 150,
      reliquaryKeys: 2
    }
  },

  // ===========================================================================
  // 7. CISTERN RAID CONTRACTS
  // ===========================================================================
  {
    id: 'raid_cistern_first_clear',
    title: 'Silence the Sunken Cistern',
    category: 'raid',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#c084fc',
    summary: 'Complete a full live clear of the Sunken Cistern Raid and still the Heart of the Cistern.',
    lore: '"The whole structure is one enormous machine. Listen to the water and break its rhythm."',
    objectives: [
      { id: 'clear1', label: 'Complete the Sunken Cistern Raid', event: 'raid_clear', target: 1 }
    ],
    reward: {
      label: '2 Unattuned Brands · 160 Brand Flux · 4 Mythic Augments',
      unattunedBrands: 2,
      brandFlux: 160,
      craftOrbs: { augMythic: 4, annul: 3 }
    }
  },
  {
    id: 'raid_cistern_mastery',
    title: 'Architect of the Cistern',
    category: 'raid',
    vendor: 'reliquary',
    vendorName: 'Reliquary Keeper',
    color: '#ffd166',
    summary: 'Complete 2 optional Boss Mastery Challenges inside the Sunken Cistern Raid.',
    lore: '"Any raider can break a lock. A master turns the lock without waking the vault."',
    objectives: [
      { id: 'mast2', label: 'Complete 2 Cistern Mastery Challenges', event: 'raid_mastery', target: 2 }
    ],
    reward: {
      label: '1 Targeted Unique Armor · 200 Brand Flux · 3 Reliquary Keys',
      targetedUniqueSlot: 'armor',
      brandFlux: 200,
      reliquaryKeys: 3
    }
  }
];

const WEEKLY_POOL: QuestDef[] = [
  {
    id: 'weekly_slayer',
    title: 'Weekly: Cull the Depths',
    category: 'weekly',
    vendor: 'orin',
    vendorName: 'Weekly Board',
    color: '#54d17a',
    repeatableWeekly: true,
    summary: 'Slay 120 enemies across Campaign or Endgame Depths.',
    objectives: [{ id: 'wk_kills', label: 'Defeat 120 Enemies', event: 'enemy_kill', target: 120 }],
    reward: { label: '3 Exalted Augments · 2 Annul Orbs · 60 Brand Flux', craftOrbs: { augExalted: 3, annul: 2 }, brandFlux: 60 }
  },
  {
    id: 'weekly_boss_rush',
    title: 'Weekly: Warden Bounty',
    category: 'weekly',
    vendor: 'orin',
    vendorName: 'Weekly Board',
    color: '#54d17a',
    repeatableWeekly: true,
    summary: 'Defeat 5 Dungeon or Endgame Bosses.',
    objectives: [{ id: 'wk_boss', label: 'Defeat 5 Bosses', event: 'boss_kill', target: 5 }],
    reward: { label: '1 Reliquary Seal Key · 2 Mythic Augments · 80 Spite', reliquaryKeys: 1, craftOrbs: { augMythic: 2 }, spite: 80 }
  },
  {
    id: 'weekly_soul_reaper',
    title: 'Weekly: Veil Breaker',
    category: 'weekly',
    vendor: 'lyra',
    vendorName: 'Weekly Board',
    color: '#54d17a',
    repeatableWeekly: true,
    summary: 'Sever 6 spectral shields or Ethereal Veils using Soul Form [R].',
    objectives: [{ id: 'wk_sever', label: 'Soul-Sever 6 Foes', event: 'soul_sever', target: 6 }],
    reward: { label: '1 Unattuned Weapon Brand · 75 Brand Flux', unattunedBrands: 1, brandFlux: 75 }
  },
  {
    id: 'weekly_flux_harvest',
    title: 'Weekly: Prism Harvest',
    category: 'weekly',
    vendor: 'ironjaw',
    vendorName: 'Weekly Board',
    color: '#54d17a',
    repeatableWeekly: true,
    summary: 'Hunt 1 Flux Weaver Harbinger and craft/enhance 4 items.',
    objectives: [
      { id: 'wk_fw', label: 'Slay 1 Flux Weaver', event: 'flux_weaver_kill', target: 1 },
      { id: 'wk_craft', label: 'Craft 4 Times', event: 'forge_craft', target: 4 }
    ],
    reward: { label: '110 Brand Flux · 2 Lock Orbs', brandFlux: 110, craftOrbs: { lock: 2 } }
  },
  {
    id: 'weekly_cistern_expedition',
    title: 'Weekly: Cistern Resonance',
    category: 'weekly',
    vendor: 'reliquary',
    vendorName: 'Weekly Board',
    color: '#54d17a',
    repeatableWeekly: true,
    summary: 'Defeat 2 Pinnacle Bosses to stabilize the Cistern resonance.',
    objectives: [{ id: 'wk_pin', label: 'Defeat 2 Pinnacle Bosses', event: 'pinnacle_kill', target: 2 }],
    reward: { label: '2 Reliquary Seal Keys · 120 Brand Flux', reliquaryKeys: 2, brandFlux: 120 }
  }
];

export function getCurrentWeeklySeed(): string {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  const diffDays = Math.floor((now.getTime() - start.getTime()) / 86400000);
  const week = Math.floor((diffDays + start.getUTCDay()) / 7) + 1;
  return `${now.getUTCFullYear()}-W${week}`;
}

export function getActiveWeeklyQuests(seed = getCurrentWeeklySeed()): QuestDef[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const picked: QuestDef[] = [];
  const used = new Set<number>();
  for (let i = 0; i < 3; i++) {
    let idx = (hash + i * 7) % WEEKLY_POOL.length;
    while (used.has(idx)) idx = (idx + 1) % WEEKLY_POOL.length;
    used.add(idx);
    picked.push(WEEKLY_POOL[idx]);
  }
  return picked;
}

export function getAllActiveQuestDefs(seed = getCurrentWeeklySeed()): QuestDef[] {
  return [...QUEST_DEFS, ...getActiveWeeklyQuests(seed)];
}

export function ensureQuestState(hero: any): HeroQuestState {
  const curSeed = getCurrentWeeklySeed();
  if (!hero.quests || typeof hero.quests !== 'object') {
    hero.quests = {
      progress: {},
      claimed: {},
      discovered: {},
      unlocks: {},
      weeklySeed: curSeed,
      weeklyClaimed: {},
      masterworkStockUnlocked: false
    } as HeroQuestState;
  }
  const qs = hero.quests as HeroQuestState;
  if (!qs.progress) qs.progress = {};
  if (!qs.claimed) qs.claimed = {};
  if (!qs.discovered) qs.discovered = {};
  if (!qs.unlocks) qs.unlocks = {};
  if (!qs.weeklyClaimed) qs.weeklyClaimed = {};
  if (qs.weeklySeed !== curSeed) {
    qs.weeklySeed = curSeed;
    qs.weeklyClaimed = {};
    WEEKLY_POOL.forEach((wq) => {
      delete qs.progress[wq.id];
    });
  }

  // Retroactive progression sync so veteran saves keep unlocked systems & credit!
  if ((hero.yamatoQuest?.stage || 0) >= 1) {
    qs.discovered['discovery_severed_horizon'] = true;
    if ((hero.yamatoQuest?.stage || 0) >= 4) {
      qs.progress['discovery_severed_horizon'] = { ...(qs.progress['discovery_severed_horizon'] || {}), quench: 1 };
    }
  }
  const bestAct = hero.bestAct || hero.act || 1;
  if (bestAct >= 2) {
    qs.progress['act_whisperwood_breach'] = { act1: 1 };
  }
  if (bestAct >= 3) {
    qs.progress['unlock_legendary_gems'] = { ...(qs.progress['unlock_legendary_gems'] || {}), act2: 1 };
  }
  if (bestAct >= 4) {
    qs.progress['raid_saga_1'] = { ...(qs.progress['raid_saga_1'] || {}), rs1_act3: 1 };
  }
  if (bestAct >= 5) {
    qs.progress['act_mid_campaign_descent'] = { ...(qs.progress['act_mid_campaign_descent'] || {}), act4: 1 };
  }
  if (bestAct >= 8 || hero.campaignCleared) {
    qs.progress['act_endgame_threshold'] = { act7: 1 };
    qs.progress['unlock_pinnacle_gates'] = { ...(qs.progress['unlock_pinnacle_gates'] || {}), act7_p: 1 };
  }

  // Retroactive system unlocks ONLY for heroes who already used/cleared those systems before v2.8.0
  const hasEquippedGem = hero.legendaryGems && Object.values(hero.legendaryGems).some(Boolean);
  if (hasEquippedGem || (hero.gemBag?.length || 0) > 0 || (hero.gemPower || 0) > 0) {
    qs.unlocks.legendary_gems = true;
  }
  if ((hero.maxMapTierCleared || 0) >= 1 || (hero.endgameShop?.length || 0) > 0) {
    qs.unlocks.npc_vaelis = true;
  }
  const hasBeatPinnacle = hero.pinnacleTiers && Object.values(hero.pinnacleTiers).some((t: any) => Number(t) > 1);
  if (hasBeatPinnacle) {
    qs.unlocks.pinnacle_gates = true;
  }
  if ((hero.prestige || 0) > 0 || Object.keys(hero.clearedRaidBosses || {}).length > 0) {
    qs.unlocks.prestige_ladder = true;
  }
  if ((hero.reliquary?.cisternClears || 0) > 0) {
    qs.unlocks.cistern_raid = true;
  }
  return qs;
}

export function hasSystemUnlock(hero: any, key: SystemUnlockKey, isSandbox = false): boolean {
  if (isSandbox) return true;
  if (!hero) return false;
  const qs = ensureQuestState(hero);
  return !!qs.unlocks[key];
}

export function isQuestUnlockedByPrereq(hero: any, q: QuestDef): boolean {
  if (!q.prereqQuestId) return true;
  const qs = ensureQuestState(hero);
  return !!qs.claimed[q.prereqQuestId];
}

export function isQuestDiscovered(hero: any, q: QuestDef): boolean {
  if (!isQuestUnlockedByPrereq(hero, q)) return false;
  if (!q.hiddenUntilDiscovered) return true;
  const qs = ensureQuestState(hero);
  return !!qs.discovered[q.id];
}

export function isQuestClaimed(hero: any, q: QuestDef): boolean {
  const qs = ensureQuestState(hero);
  return q.repeatableWeekly ? !!qs.weeklyClaimed[q.id] : !!qs.claimed[q.id];
}

export function getObjectiveProgress(hero: any, q: QuestDef, obj: QuestObjectiveDef): number {
  const qs = ensureQuestState(hero);
  return Math.min(obj.target, qs.progress[q.id]?.[obj.id] || 0);
}

export function isQuestReadyToClaim(hero: any, q: QuestDef): boolean {
  if (!isQuestDiscovered(hero, q) || isQuestClaimed(hero, q)) return false;
  return q.objectives.every((obj) => getObjectiveProgress(hero, q, obj) >= obj.target);
}

export function getReadyQuests(hero: any, vendorFilter?: QuestVendorId): QuestDef[] {
  const qs = ensureQuestState(hero);
  return getAllActiveQuestDefs(qs.weeklySeed).filter(
    (q) => (!vendorFilter || q.vendor === vendorFilter) && isQuestReadyToClaim(hero, q)
  );
}

export function getTurnInReadyCount(hero: any, vendorFilter?: QuestVendorId): number {
  return getReadyQuests(hero, vendorFilter).length;
}

export function discoverQuest(hero: any, questId: string): boolean {
  const qs = ensureQuestState(hero);
  if (qs.discovered[questId]) return false;
  qs.discovered[questId] = true;
  return true;
}

export function getCisternSagaProgress(hero: any): {
  completedCount: number;
  totalChapters: number;
  currentChapter: QuestDef | null;
  allDone: boolean;
  chapters: QuestDef[];
} {
  const qs = ensureQuestState(hero);
  const chapters = CISTERN_SAGA_IDS.map((id) => QUEST_DEFS.find((q) => q.id === id)!).filter(Boolean);
  const completedCount = chapters.filter((ch) => !!qs.claimed[ch.id]).length;
  const currentChapter = chapters.find((ch) => !qs.claimed[ch.id]) || null;
  return {
    completedCount,
    totalChapters: chapters.length,
    currentChapter,
    allDone: completedCount >= chapters.length || !!qs.unlocks.cistern_raid,
    chapters
  };
}

export function advanceQuestEvent(hero: any, ev: QuestEventPayload): QuestDef[] {
  if (!hero) return [];
  const qs = ensureQuestState(hero);
  const amt = Math.max(1, ev.amount || 1);
  const newlyReady: QuestDef[] = [];

  for (const q of getAllActiveQuestDefs(qs.weeklySeed)) {
    if (!isQuestDiscovered(hero, q) || isQuestClaimed(hero, q)) continue;
    const wasReady = isQuestReadyToClaim(hero, q);
    let touched = false;
    for (const obj of q.objectives) {
      if (obj.event !== ev.type) continue;
      if (obj.minDepth != null && (ev.depth || 0) < obj.minDepth) continue;
      if (obj.minAct != null && (ev.act || 0) < obj.minAct) continue;
      if (!qs.progress[q.id]) qs.progress[q.id] = {};
      const cur = qs.progress[q.id][obj.id] || 0;
      if (cur < obj.target) {
        qs.progress[q.id][obj.id] = Math.min(obj.target, cur + amt);
        touched = true;
      }
    }
    if (touched && !wasReady && isQuestReadyToClaim(hero, q)) {
      newlyReady.push(q);
    }
  }
  return newlyReady;
}
