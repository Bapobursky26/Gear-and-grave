/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — Story Bible Narrative Data, Cross-Act Secrets, Side Quests & Bespoke SVG Art
 *
 * Tone: Quiet dread with dry humour from people sheltering under a patched awning.
 * Weather is the horror, not gore. Lines are short, slightly poetic, and never coach.
 * All narrative state is account-level/local so co-op is never gated by lore or Vow.
 */

import type { RegionId } from './campaignRegions';
import type { RainId, VowId } from './sevenRains';

export type CastNpcId = 'pell' | 'vessa' | 'cale' | 'torvald' | 'vaelis' | 'penance' | 'keeper';

export interface StoryFlags {
  ledgerPages: string[];
  chalkMarks: string[];
  pipeKnocks: string[];
  sideAreas: string[];
  activeQuests: string[];
  questProgress: Record<string, number>;
  doneQuests: string[];
  seenActIntros: number[];
  seenActOutros: number[];
  seenBossIntros: string[];
  offerRefusals: number;
  pipeTaps: number;
  unlockedTriActs: number[];
  cosmetics: string[];
}

export function createDefaultStoryFlags(): StoryFlags {
  return {
    ledgerPages: [],
    chalkMarks: [],
    pipeKnocks: [],
    sideAreas: [],
    activeQuests: [],
    questProgress: {},
    doneQuests: [],
    seenActIntros: [],
    seenActOutros: [],
    seenBossIntros: [],
    offerRefusals: 0,
    pipeTaps: 0,
    unlockedTriActs: [],
    cosmetics: []
  };
}

export function ensureStoryFlags(sv: any): StoryFlags {
  if (!sv || typeof sv !== 'object') return createDefaultStoryFlags();
  if (!sv.storyFlags || typeof sv.storyFlags !== 'object') {
    sv.storyFlags = createDefaultStoryFlags();
  }
  const f = sv.storyFlags;
  if (!Array.isArray(f.ledgerPages)) f.ledgerPages = [];
  if (!Array.isArray(f.chalkMarks)) f.chalkMarks = [];
  if (!Array.isArray(f.pipeKnocks)) f.pipeKnocks = [];
  if (!Array.isArray(f.sideAreas)) f.sideAreas = [];
  if (!Array.isArray(f.activeQuests)) f.activeQuests = [];
  if (!f.questProgress || typeof f.questProgress !== 'object') f.questProgress = {};
  if (!Array.isArray(f.doneQuests)) f.doneQuests = [];
  if (!Array.isArray(f.seenActIntros)) f.seenActIntros = [];
  if (!Array.isArray(f.seenActOutros)) f.seenActOutros = [];
  if (!Array.isArray(f.seenBossIntros)) f.seenBossIntros = [];
  if (typeof f.offerRefusals !== 'number' || !Number.isFinite(f.offerRefusals)) f.offerRefusals = 0;
  if (typeof f.pipeTaps !== 'number' || !Number.isFinite(f.pipeTaps)) f.pipeTaps = 0;
  if (!Array.isArray(f.unlockedTriActs)) f.unlockedTriActs = [];
  if (!Array.isArray(f.cosmetics)) f.cosmetics = [];
  return f as StoryFlags;
}

export interface ActSideAreaDef {
  id: string;
  name: string;
  what: string;
  why: string;
  plaqueTitle: string;
  plaqueText: string;
}

export interface ActLedgerDef {
  id: string;
  title: string;
  foundIn: string;
  excerpt: string;
}

export interface ActChalkDef {
  id: string;
  location: string;
  note: string;
}

export interface ActPipeKnockDef {
  id: string;
  tapsNeeded: number;
  pattern: string;
  whisper: string;
}

export interface ActStoryDef {
  actNum: number;
  roman: string;
  regionId: RegionId;
  rainId: RainId;
  rainName: string;
  landName: string;
  bossName: string;
  vanguardName: string;
  color: string;
  accent: string;
  introLine: string;
  outroLine: string;
  bossIntroLine: string;
  bossDefeatedLine: string;
  storyBeat: string;
  revealLine: string;
  bossHookHint: string;
  hubChange: string;
  triScene: string;
  sideArea: ActSideAreaDef;
  ledgerPage: ActLedgerDef;
  chalkMark: ActChalkDef;
  pipeKnock: ActPipeKnockDef;
}

export const ACT_STORIES: ActStoryDef[] = [
  {
    actNum: 1,
    roman: 'I',
    regionId: 'whisperwood',
    rainId: 'salt',
    rainName: 'Salt Rain',
    landName: 'The Cured Orchard',
    bossName: 'The Curer',
    vanguardName: 'Salt-Bound Harvester',
    color: '#e8eef5',
    accent: '#9bd8c8',
    introLine: 'White trees hold their breath. Nothing rots here—nothing moves on.',
    outroLine: 'The salt crust cracks, yet the orchard remembers its harvest.',
    bossIntroLine: 'Brine remembers every hand that reached for a branch.',
    bossDefeatedLine: 'The salt does not kill. It keeps.',
    storyBeat: 'Every bough is glazed in white crust. Beasts stand frozen mid-stride, and Cale Auron has already marked the outpost wall in dry chalk.',
    revealLine: 'The salt does not kill. It preserves. Something above wants things kept exactly as they were.',
    bossHookHint: 'Crust gathers where the Curer treads; shatter the brine before it locks the floor.',
    hubChange: 'Pell opens the Forecast chalkboard with one slot. Sister Vessa swears the drainage pipe hummed the night Salt Rain fell.',
    triScene: 'On Pell’s table sits a salt-cured peach, a strip of Cale’s chalk, and a brass echo from the awning pipe. Neither rots. Neither belongs here.',
    sideArea: {
      id: 'preserved_hall',
      name: 'The Preserved Hall',
      what: 'A sealed dining room behind a salt wall, laid with a frozen feast.',
      why: 'The Rain did not only take beasts. It kept people mid-meal, mid-laugh, waiting.',
      plaqueTitle: 'Table for Twelve, Unfinished',
      plaqueText: 'Cups remain half-raised. White crystal bridges sleeve to bowl. A chair stands pushed back as if someone heard rain hit the slate and never reached the door.'
    },
    ledgerPage: {
      id: 'ledger_act1',
      title: 'Tally Sheet · Release One',
      foundIn: 'Salt-Rim Outskirts & Brine Reliquary',
      excerpt: '“Batch I (Brine, Fine Grade). Apply evenly over timber and livestock. Objective: zero spoilage prior to scheduled descent. Signed in a Gleaner’s hand—not ours.”'
    },
    chalkMark: {
      id: 'chalk_act1',
      location: 'Salt-Rim Outpost',
      note: 'Three neat strokes and a dry arrow pointing west. Beside it: “Don’t lick the bark. Lost two coins to a dare.” — C.A.'
    },
    pipeKnock: {
      id: 'knock_act1',
      tapsNeeded: 2,
      pattern: '· ·',
      whisper: 'Two dry taps answer through the salt-rimmed brass. Something overhead counts who came in out of the weather.'
    }
  },
  {
    actNum: 2,
    roman: 'II',
    regionId: 'moss_crypt',
    rainId: 'glass',
    rainName: 'Glass Rain',
    landName: 'The Shatterfields',
    bossName: 'The Lensmaker',
    vanguardName: 'Refracted Sentinel',
    color: '#bdefff',
    accent: '#7fe0ff',
    introLine: 'A city turned into knives of noon. Mind where two beams cross.',
    outroLine: 'The prisms go dark, yet every facet still faces the clouds.',
    bossIntroLine: 'Hold still. I am adjusting the sky’s focus.',
    bossDefeatedLine: 'Stand back from the glass. The lens was never aimed at us.',
    storyBeat: 'Streets frozen into cutting prisms where morning light splits like taut wire. From the Observatory, the whole city reads as a single mirror.',
    revealLine: 'The facets form a pattern. Looked at from above, the whole city is a lens pointed straight up at the sky.',
    bossHookHint: 'Split beams leave quiet crossroads where they intersect.',
    hubChange: 'Torvald Ironjaw turns a Glass-Edged shard between calloused thumbs, calls it Wright work, and quietly asks for more.',
    triScene: 'Held together, the glass splinter, Cale’s chalk sketch, and the humming pipe bend lanternlight into an upward cone—aimed past the canvas.',
    sideArea: {
      id: 'focal_chamber',
      name: 'The Focal Chamber',
      what: 'A curved mirror room beneath the Shatterfields tilted straight upward.',
      why: 'Someone built this town to inspect whatever hangs above the rainclouds.',
      plaqueTitle: 'Sightline 26.5° North',
      plaqueText: 'Every mirror shard focuses light to one point three spans above the ceiling. Even cracked, the reflection shows riveted iron—never stars.'
    },
    ledgerPage: {
      id: 'ledger_act2',
      title: 'Optical Calibration Note',
      foundIn: 'Prism Causeway & Lensmaker’s Cache',
      excerpt: '“Refraction drift within acceptable tolerance. Surface dwellers have begun naming the glare ‘weather.’ Leave the mirrors aligned for Phase Two inspection.”'
    },
    chalkMark: {
      id: 'chalk_act2',
      location: 'Refractory Crossing',
      note: 'A crooked triangle scratched into uncracked marble. “Stay where the lines cross. Blink once and you’ll shave an eyebrow.” — C.A.'
    },
    pipeKnock: {
      id: 'knock_act2',
      tapsNeeded: 4,
      pattern: '· — ·',
      whisper: 'Glass-bright resonance rings down the conduit like a wine rim rubbed in the dark.'
    }
  },
  {
    actNum: 3,
    roman: 'III',
    regionId: 'sunken_aqueduct',
    rainId: 'ink',
    rainName: 'Ink Rain',
    landName: 'The Black Archive',
    bossName: 'The Scrivener',
    vanguardName: 'Ledger Automaton',
    color: '#a389f4',
    accent: '#63e2c6',
    introLine: 'Drowned shelves whisper wet ink. Do not let an unfinished word rise.',
    outroLine: 'The ledgers match Pell’s chalkboard down to the hour.',
    bossIntroLine: 'Everything below the brim is written. Now you enter the margin.',
    bossDefeatedLine: 'The sky is not a sky. It is a Cistern.',
    storyBeat: 'A submerged library where script peels off the walls and hunts. Here lie the first dry Wright ledgers—and they match Pell’s rainfall counts.',
    revealLine: 'The sky is a Cistern, and the seven Rains are a scheduled release. Disaster was always a timetable.',
    bossHookHint: 'Names inked on the flagstones rise unless stepped on before the pen finishes.',
    hubChange: 'Pell reads the recovered ledger aloud beside the chalkboard. From now on, the Forecast reveals the schedule of coming Rains.',
    triScene: 'By lanternlight, Pell sets the drowned folio beside your chalk scrap. The handwriting matches every Dry Harbor receipt—and none of it is yours.',
    sideArea: {
      id: 'reading_room',
      name: 'The Reading Room',
      what: 'One dry vaulted desk rising above the flooded stacks.',
      why: 'Holds the complete Release Charter for players who want the full truth.',
      plaqueTitle: 'Charter of the Seven Rinses',
      plaqueText: '“Item I: Salt to hold. Item II: Glass to inspect. Item III: Ink to record. Item IV: Wax to seal. Item V: Rust to retire. Item VI: Hush to listen. Item VII: Clear to empty. Prepare the Floor for return.”'
    },
    ledgerPage: {
      id: 'ledger_act3',
      title: 'The Cistern Release Schedule',
      foundIn: 'Sunken Scriptorium & Wright Vault',
      excerpt: '“Overhead Basin Capacity: Seven Stages. When Residue reaches threshold, open next sluice until Floor reads spotless. No provision listed for occupants under canvas.”'
    },
    chalkMark: {
      id: 'chalk_act3',
      location: 'Wright Vault Checkpoint',
      note: 'Two frantic underlines under a single word: “Basin.” Then, smaller: “Tell Pell her ledger wasn’t superstition.” — C.A.'
    },
    pipeKnock: {
      id: 'knock_act3',
      tapsNeeded: 6,
      pattern: '· · — · ·',
      whisper: 'Wet ink-slow drops beat an exact seven-count rhythm—a timetable drumming over Dry Harbor’s roof.'
    }
  },
  {
    actNum: 4,
    roman: 'IV',
    regionId: 'thornmire',
    rainId: 'wax',
    rainName: 'Wax Rain',
    landName: 'The Tallow Deep',
    bossName: 'The Wick-King',
    vanguardName: 'Tallow Inquisitor',
    color: '#ffb84d',
    accent: '#ff7a3d',
    introLine: 'Candle-cities drip without hurry. The seals were broken from above.',
    outroLine: 'Cale sets down his chalk and stops laughing.',
    bossIntroLine: 'Heat kept the lid shut. Someone pried it open anyway.',
    bossDefeatedLine: 'Disaster became decision the moment the wax cracked inward.',
    storyBeat: 'Melted spires gutter in warm amber rain. Every tallow seal bears a Wright stamp—pried open cleanly from the outside in.',
    revealLine: 'The Cistern did not fail on its own. Every crack was opened on purpose—this is where disaster becomes decision.',
    bossHookHint: 'Flame only dims once cooling tallow sets tight around the Wick-King.',
    hubChange: 'Cale Auron stops joking. He leans on the rail and asks plainly whether the Rains can be stopped at all.',
    triScene: 'Wax seals the chalk mark cleanly to the ledger margin. For the first time, the awning feels thinner than a sheet of wet paper.',
    sideArea: {
      id: 'cold_kiln',
      name: 'The Cold Kiln',
      what: 'A single stone kiln that stayed stone-cold through the entire Wax Rain.',
      why: 'Proof that the tallow can be stopped—planting the seed for the Vow of the Seal.',
      plaqueTitle: 'A Hearth Without Ember',
      plaqueText: 'Someone plugged the flue with lead, tar, and patience. The wax piled ten hands deep outside and never once burned through.'
    },
    ledgerPage: {
      id: 'ledger_act4',
      title: 'Inspection Log · Broken Seals',
      foundIn: 'Inquisitor’s Kiln & Amber Catacombs',
      excerpt: '“Fourth seal fractured from exterior ridge. Tool marks match standard Wright crowbar. No weather event noted. Proceeding with Rinse IV regardless.”'
    },
    chalkMark: {
      id: 'chalk_act4',
      location: 'Candle-Spire Overlook',
      note: 'No joke this time. Just a cold tally mark and: “I tried to joke about the wax. Nobody laughed. Not even me.” — C.A.'
    },
    pipeKnock: {
      id: 'knock_act4',
      tapsNeeded: 8,
      pattern: '— · · —',
      whisper: 'A warm, thick clunk travels the pipe, like a seal cracking quietly in an empty hallway upstairs.'
    }
  },
  {
    actNum: 5,
    roman: 'V',
    regionId: 'obsidian_vault',
    rainId: 'rust',
    rainName: 'Rust Rain',
    landName: 'The Iron Orchard',
    bossName: 'The Tap-Keeper',
    vanguardName: 'Sluice-Iron Colossus',
    color: '#d97852',
    accent: '#ff6b6b',
    introLine: 'Lifts built for taller hands. Every warden down here wore a shift tag.',
    outroLine: 'Torvald puts his hammer down and will not melt another relic.',
    bossIntroLine: 'Check the pressure before you turn the wheel, little hand.',
    bossDefeatedLine: 'They were never monsters. They were the night shift.',
    storyBeat: 'Corroded Cistern valves and iron lifts built for giants, still grinding through their cycles long after their keepers went feral.',
    revealLine: 'The Wardens you killed were the Wrights’ own maintenance keepers, flushed through the leaks and left down here to rust.',
    bossHookHint: 'Each valve feeds a different pipe; listen to the drip before turning.',
    hubChange: 'Sister Vessa asks you to stop bringing Warden relics back to the awning. Torvald Ironjaw refuses to melt them down.',
    triScene: 'A stamped shift tag, Cale’s solemn note, and a rust-flaked pipe echo rest side by side. Every enemy had a bunk and a number.',
    sideArea: {
      id: 'keepers_quarters',
      name: 'The Keepers’ Quarters',
      what: 'A sunken barracks of oversized bunks and tin mugs.',
      why: 'Gives faces and names to the Wardens you spent four acts slaying.',
      plaqueTitle: 'Shift Roster · Lower Manifold',
      plaqueText: 'Tall cots made up tight. Tin whistles on nails. One mug scratched with the words: “Relief arrives after Rinse Seven.” No date.'
    },
    ledgerPage: {
      id: 'ledger_act5',
      title: 'Maintenance Roster · Flushed Personnel',
      foundIn: 'Pressure Valve Gate & Tap-Valve Crucible',
      excerpt: '“Fourteen lower-manifold keepers swept through Spillway C during Seal IV failure. Retrieve lanterns if convenient. Do not pause scheduled Rinses.”'
    },
    chalkMark: {
      id: 'chalk_act5',
      location: 'Sky-Gear Foundry',
      note: '“Left my wrench by the third bunk. Couldn’t bring myself to take his.” — C.A.'
    },
    pipeKnock: {
      id: 'knock_act5',
      tapsNeeded: 10,
      pattern: '· — · — ·',
      whisper: 'Iron rings dull and tired—the sound of an old wrench tapping twice on a valve nobody remembers to oil.'
    }
  },
  {
    actNum: 6,
    roman: 'VI',
    regionId: 'elder_sanctum',
    rainId: 'hush',
    rainName: 'Hush Rain',
    landName: 'The Quiet',
    bossName: 'The Mute Choir',
    vanguardName: 'Cantor of the Hush',
    color: '#9db4d9',
    accent: '#7fe0ff',
    introLine: 'Bells swing without a sound. Read the floor by tremor alone.',
    outroLine: 'In the silence, the Keeper spoke clearly for the first time.',
    bossIntroLine: 'She names the Wrights her makers. She asks you to step aside.',
    bossDefeatedLine: 'I am not your enemy. I am simply rinsing the floor before they come home.',
    storyBeat: 'Every chime and footstep drops away. With no pipe and no voice to distort her, the Keeper addresses you in plain silence.',
    revealLine: 'The Keeper does not hate Dry Harbor. She believes her makers are returning and asks gently for you to clear the way.',
    bossHookHint: 'Rhythm lives in the shaking dust and raised staves—never in the ear.',
    hubChange: 'Dry Harbor’s own bell and harbor ambience go completely still whenever Hush Rain sits on the Forecast.',
    triScene: 'No word spoken aloud. Yet under the quiet canvas, everyone hears the same gentle plea—and knows how small the room beneath the sky really is.',
    sideArea: {
      id: 'unheard_chapel',
      name: 'The Unheard Chapel',
      what: 'A single vaulted corner where sound refuses to die.',
      why: 'The only place inside the Quiet where a low, tired hum still lingers.',
      plaqueTitle: 'Where One Hum Stays',
      plaqueText: 'Press a palm to the stone and your chest remembers song. Not triumph—just a custodian humming while sweeping an empty hall for centuries.'
    },
    ledgerPage: {
      id: 'ledger_act6',
      title: 'Personal Memorandum · Last Custodian',
      foundIn: 'Cantor’s Belfry & Choir Reliquary',
      excerpt: '“Sound dampeners engaged so the Rinse would frighten them less. They built patchwork roofs from old sails. They are very stubborn. I have waited a very long time.”'
    },
    chalkMark: {
      id: 'chalk_act6',
      location: 'Whisperless Cloister',
      note: 'Tiny careful letters, pressed hard so you could read them by touch in the dark: “Don’t shout. Doesn’t work anyway.” — C.A.'
    },
    pipeKnock: {
      id: 'knock_act6',
      tapsNeeded: 12,
      pattern: '· · ·',
      whisper: '(No sound leaves the brass pipe. Only a cool vibration spells out a quiet plea: “Step aside, small gleaner. Let me finish.”)'
    }
  },
  {
    actNum: 7,
    roman: 'VII',
    regionId: 'ashen_citadel',
    rainId: 'clear',
    rainName: 'Clear Rain',
    landName: 'The Floor',
    bossName: 'The Keeper',
    vanguardName: 'Spillway Arbitrator',
    color: '#e6f7ff',
    accent: '#ffe066',
    introLine: 'Water so pure it forgets what we are made of. Heal carefully.',
    outroLine: 'The Floor fractures. All seven Rains fall at once—The Overflow.',
    bossIntroLine: 'Step aside, Gleaner. You may keep what you built beneath the awning.',
    bossDefeatedLine: 'All seven Rains fall together now. Choose what Dry Harbor keeps.',
    storyBeat: 'Spotless water dissolves Residue—and anyone shaped partly by it. At the end waits the last Wright, offering passage three times before cracking the Floor.',
    revealLine: 'The Keeper is the last Wright, rinsing the world spotless for makers who have not answered in centuries.',
    bossHookHint: 'Each time her form breaks, she pauses—watch the shape of the next tide.',
    hubChange: 'Defeating her cracks the Floor and opens The Overflow. Now Dry Harbor asks which Vow you swear beneath the seven-colored sky.',
    triScene: 'On the ledge above the Floor, every raindrop is clear as glass. Beneath you hangs one stubborn patchwork awning—lit by lanterns nobody asked to extinguish.',
    sideArea: {
      id: 'overflow_terrace',
      name: 'The Overflow Terrace',
      what: 'A wind-scoured ledge overlooking both the Floor and Dry Harbor’s skyline.',
      why: 'The quiet lookout where the harbor’s awning and your Vow meet the horizon.',
      plaqueTitle: 'Above the Patchwork Roof',
      plaqueText: 'From up here, Dry Harbor looks no larger than a lantern left out in the rain. Somehow it is still dry. Somehow the kettle is still warm.'
    },
    ledgerPage: {
      id: 'ledger_act7',
      title: 'Final Entry · Unanswered Call',
      foundIn: 'Cistern Foundation & Cistern Drain',
      excerpt: '“Rinse Seven complete pending Floor clearance. Return signal sent to Makers. Response: none. Re-sending. Response: none. I will keep the basin clean until they answer.”'
    },
    chalkMark: {
      id: 'chalk_act7',
      location: 'Spillway Approach',
      note: 'One neat rivet sketch beside two initials: “See you under the canvas. First cup’s on Pell.” — C.A.'
    },
    pipeKnock: {
      id: 'knock_act7',
      tapsNeeded: 14,
      pattern: '· — — ·',
      whisper: 'Seven notes descend together as one chord, clear and aching. Then nothing but steady harbor rain.'
    }
  }
];

export const ACT_STORY_BY_NUM: Record<number, ActStoryDef> = Object.fromEntries(
  ACT_STORIES.map((a) => [a.actNum, a])
);

export const ACT_STORY_BY_REGION: Record<string, ActStoryDef> = Object.fromEntries(
  ACT_STORIES.map((a) => [a.regionId, a])
);

/* ============================================================================
   CAST DIALOGUE TABLES (keyed by storyAct 1..8 and Vow)
   ============================================================================ */

export interface NpcStoryDef {
  id: CastNpcId;
  name: string;
  role: string;
  voice: string;
  color: string;
  dialogueByAct: Record<number, string>;
  dialogueByVow: Record<VowId, string>;
}

export const NPC_STORIES: Record<CastNpcId, NpcStoryDef> = {
  pell: {
    id: 'pell',
    name: 'Pell',
    role: 'Quartermaster & Provisioner',
    voice: 'Dry, numbers-minded, schemer',
    color: '#f59e0b',
    dialogueByAct: {
      1: '“Salt Rain drops Tuesday, clears Thursday—well, clears enough to dry a boot. One slot open on the chalkboard. Don’t spend it foolishly.”',
      2: '“Prisms sell high and cut fingers cheap. Logged forty-two Glass squalls this quarter. Patterns shouldn’t keep books this neat.”',
      3: '“Set those wet pages on the counter. My rainfall column and your Wright ledger line up to the hour. Somebody up there keeps better receipts than I do.”',
      4: '“Wax seals broken from the outside in. That’s not weather, Gleaner—that’s a maintenance order. And we’re the floor they’re mopping.”',
      5: '“Crossed out the ‘Monster Salvage’ column. Wrote ‘Keepers’ instead. Doesn’t change the price of rivets, just makes the ink heavier.”',
      6: '“Chalk doesn’t squeak in Hush Rain. Neither do my boots. Oddly peaceful, if you don’t think about what’s listening.”',
      7: '“Packed three ledgers and a spare siphon wrench. If the Floor cracks, we’ll want clean numbers on every drop coming down.”',
      8: '“All seven Rains at once, and business is booming. Pick a Vow and keep the awning patched—somebody still has to balance the sky.”'
    },
    dialogueByVow: {
      seal: '“Cale’s got the rivet guns singing. I’ll keep ordering lead until the cracks quit arguing.”',
      fall: '“Letting the sky empty without a lid? Brave accounting, Gleaner. Hope whatever blooms pays rent.”',
      redirect: '“Now that’s my kind of ledger. Every drop they dumped on us goes right back up the return pipe—with interest.”'
    }
  },
  vessa: {
    id: 'vessa',
    name: 'Sister Vessa',
    role: 'Shelter Keeper',
    voice: 'Gentle, unhurried',
    color: '#7ad1a4',
    dialogueByAct: {
      1: '“The brass pipe hummed before the first white flake hit the canvas. Sit by the kettle; salt waits for nobody.”',
      2: '“Glass remembers the noon it fell. Bring your boots in before you track shards onto the mats.”',
      3: '“A Cistern above our heads—and still the rain feels like grief, not malice. Even ink wants to be remembered.”',
      4: '“Cale stopped smiling at supper. When a practical man goes quiet, pour him a warmer cup and leave the lantern high.”',
      5: '“Please stop setting Warden relics by my cot. They wore shift tags once, Gleaner. Let the dead keep their keys.”',
      6: '“When the bell stops ringing, you can hear how tired the Keeper is. Rest your hands a moment before you climb again.”',
      7: '“Clear Rain washes even salt and iron away. Come back whole from the Floor—someone has to remember what lived here.”',
      8: '“The Floor broke open, yet our kettle is still warm. We keep the awning stitched for every soul walking home in seven colors.”'
    },
    dialogueByVow: {
      seal: '“You’ve sworn to mend the cracks with Cale. Only be gentle with whatever still breathes behind the brass.”',
      fall: '“Do not fear the weather, Gleaner. The sky is weeping its oldest memories—walk gently and gather what takes root.”',
      redirect: '“Returning the flood to its makers is fierce justice. Just remember mercy once the pipes run dry.”'
    }
  },
  cale: {
    id: 'cale',
    name: 'Cale Auron',
    role: 'Rival Gleaner',
    voice: 'Blunt, practical',
    color: '#ff9a47',
    dialogueByAct: {
      1: '“Beat you to the outpost by an hour. Left a chalk mark by the salt gate—try not to lose your eyebrows licking the trees.”',
      2: '“Prism light sliced my cloak clean in half. Whole city’s staring upward like it owes the sky money.”',
      3: '“So Pell’s chalkboard matches the Wrights’ own ledger. Great. First time I’ve ever raced a schedule.”',
      4: '“...Not joking this time. Found a crowbar notch in a wax seal. Do you actually think the Rains can be stopped?”',
      5: '“Saw a tin mug beside a Warden’s bunk. Same chip on the rim as mine. I’m done keeping score.”',
      6: '“Didn’t hear my own boots for two hours. Left you a note pressed into the slate. Stay sharp out there.”',
      7: '“Made it to the spillway and waited. First cup under the awning’s on Pell once we finish this.”',
      8: '“Seven Rains falling and the roof still holds. You take the point; I’ll bring the rivets.”'
    },
    dialogueByVow: {
      seal: '“Good. Stop listening to prayers and hand me a rivet hammer. Every crack has an edge—we cap them all.”',
      fall: '“Letting the sky empty? Bold gamble. Keep your blade oiled if something worse than Salt grows out of it.”',
      redirect: '“Flooding the Wrights’ own house back up the pipes? Pell’s rubbing off on you. I’ll watch the valves.”'
    }
  },
  torvald: {
    id: 'torvald',
    name: 'Torvald Ironjaw',
    role: 'Master Forger',
    voice: 'Gruff craftsman',
    color: '#fb923c',
    dialogueByAct: {
      1: '“Salt-forged iron holds an edge stubborn as an old mule. Bring me clean steel—not white powder.”',
      2: '“Hold up—that Glass-Edged shard rings wrong. Not harbor work. Too straight. First smiths who copied Wright brass burned their wrists trying.”',
      3: '“So the whole sky’s riveted plate. Explains why no mortal bellows ever melted this alloy cleanly.”',
      4: '“Tallow seals cracked inward. Tell me you’ve got a rivet gun big enough for a ceiling, Gleaner.”',
      5: '“Take that Warden relic off my anvil. I won’t melt down a night-shift keeper’s badge. Not for gold, not for shards.”',
      6: '“Never liked a quiet forge. Hammer still lands, though. Show me what needs tempering.”',
      7: '“If you’re walking onto the Floor, tighten every strap twice. Pure water eats lazy welds.”',
      8: '“Seven rains hitting my chimney at once, and the steel’s never sung cleaner. Pick your stance—I’ll forge for it.”'
    },
    dialogueByVow: {
      seal: '“Rivets, clamps, brass plates—that’s honest work. Let’s close the ceiling one seam at a time.”',
      fall: '“Leaving the roof open, eh? Better double-temper your oilskin, Gleaner.”',
      redirect: '“Flipping the sluices takes heavy gears and thicker bolts. My anvil’s ready.”'
    }
  },
  vaelis: {
    id: 'vaelis',
    name: 'Vaelis',
    role: 'Astrolabe Sanctum Merchant',
    voice: 'Cool, precise',
    color: '#ffe066',
    dialogueByAct: {
      1: '“Your boots smell of salt. Come back when you notice the geometry overhead.”',
      2: '“Prism work is the first honesty in this ruin. The facets tell you who built the sky—before anyone dares speak the name.”',
      3: '“Say it aloud once: Wright. Architects, not gods. Everything they built can be priced, mapped, and entered.”',
      4: '“A seal broken deliberately is an invitation, Gleaner. Decide whether you are a guest or a repairman.”',
      5: '“The Wardens kept the valves moving while their makers stayed away. Efficiency outlives loyalty.”',
      6: '“Silence is expensive. Most empires collapse the moment no one answers their bell.”',
      7: '“Clear Rain removes every stain—including the ones you are proud of. Trade well before stepping onto the Floor.”',
      8: '“All three Vows look tidy from the Sanctum. Seal, Fall, Return—none of them answers what fills an empty Cistern.”'
    },
    dialogueByVow: {
      seal: '“Patching cracks preserves the harbor. It does not change who still owns the blueprints.”',
      fall: '“Curiosity is a sharp currency. Spend it carefully beneath seven falling colors.”',
      redirect: '“An elegant reversal of pressure. Let us see if anyone still lives upstairs to notice.”'
    }
  },
  penance: {
    id: 'penance',
    name: 'The Penance Warden',
    role: 'Keeper of the Trial of Penance',
    voice: 'Solemn',
    color: '#cbd5e1',
    dialogueByAct: {
      1: '“I bought back my own lives once with salt and marrow. I do not sell them cheaply now.”',
      2: '“Every fracture reflects the one you chose to ignore. Step cleanly, Gleaner.”',
      3: '“You learned the sky is a basin. Good. Now you know how deep a mistake can fill.”',
      4: '“No seal holds forever. Prove you deserve the breath you ask to recover.”',
      5: '“I knew those keepers before the leaks turned them hollow. Give their iron a proper rest.”',
      6: '“Silence weighs more than chain. Let your discipline speak where your voice cannot.”',
      7: '“Clear water leaves no excuses. Stand before the scales and reclaim what you earned.”',
      8: '“Seven Rains fall together, yet debt stays debt. Come when you are ready to pay.”'
    },
    dialogueByVow: {
      seal: '“A stubborn vow. Keep your grip steady when the next clamp slips.”',
      fall: '“You choose to endure the flood untouched. Let us see if your footing agrees.”',
      redirect: '“Turning a burden back on its maker still demands weight on your shoulders.”'
    }
  },
  keeper: {
    id: 'keeper',
    name: 'The Keeper',
    role: 'Last Wright · Voice in the Pipes',
    voice: 'Soft, patient, not cruel',
    color: '#9be0ff',
    dialogueByAct: {
      1: '“...drip... drip... do you hear the cistern above your canvas, small gleaner?”',
      2: '“...salt preserves what must be weighed. glass shows what must be cut...”',
      3: '“...the Wrights built this reservoir long before your harbor stitched its first sail...”',
      4: '“...every crack was measured. every flood was scheduled...”',
      5: '“...the wardens below were mine once, before the leaks drove them hollow...”',
      6: '“I am not your enemy. The Wrights are my makers, and they are coming home. Please—step aside so I may rinse the floor.”',
      7: '“I am not cruel. Clear Rain simply cleans the basin before they return. I will ask you three times to pass in peace.”',
      8: '“...the Floor broke. all seven Rains fall at once now. keep your Vow, Gleaner...”'
    },
    dialogueByVow: {
      seal: '“...still hammering iron beneath the leak? My makers would have smiled at your patience...”',
      fall: '“...you stay out in the weather and watch. Perhaps you see what I waited centuries to notice...”',
      redirect: '“...turning the sluices upward? Go on, then. Knock twice. See if anyone answers...”'
    }
  }
};

export const EXTENDED_PIPE_WHISPERS: string[] = [
  '“...drip... drip... do you hear the cistern above your canvas, small gleaner?”',
  '“...salt preserves what must be weighed. glass shows what must be cut...”',
  '“...the Wrights built this reservoir long before your harbor stitched its first sail...”',
  '“...every crack was measured. every flood was scheduled...”',
  '“...the wardens below were mine once, before the leaks drove them hollow...”',
  '“...in the Quiet, you will finally hear me without the rain in the way...”',
  '“...I am not cruel. Clear Rain simply rinses the floor before the makers return...”',
  '“...the Floor broke. all seven Rains fall at once now. keep your Vow, Gleaner...”',
  // Secret lines unlocked by tapping the brass pipe or refusing the Offer of Passage
  '“...three times I offered passage. You declined like a harborwright guarding a leaky roof...”',
  '“...when the water drains out completely, do you hear the echoes still waiting below?”'
];

/* ============================================================================
   14 SIDE QUESTS — PELL'S CHALKBOARD (max 3 active at a time, account-level)
   ============================================================================ */

export type SideQuestKind =
  | 'chalk_marks_act1'
  | 'salt_kills'
  | 'glass_samples'
  | 'prism_crossings'
  | 'archive_pages'
  | 'script_beast_clear'
  | 'tallow_braziers'
  | 'wax_candles'
  | 'iron_valves'
  | 'warden_nameplate'
  | 'quiet_stage_clear'
  | 'choir_fragments'
  | 'floor_all_rains'
  | 'refuse_keeper_3';

export interface SideQuestDef {
  id: string;
  act: number;
  title: string;
  giver: CastNpcId;
  giverName: string;
  objective: string;
  target: number;
  kind: SideQuestKind;
  rewardLabel: string;
  gold?: number;
  shards?: number;
  cosmeticId?: string;
  ledgerUnlock?: string;
  pipeWhisperUnlock?: boolean;
  flavor: string;
}

export const SIDE_QUEST_DEFS: SideQuestDef[] = [
  {
    id: 'sq_chalk_mark',
    act: 1,
    title: 'The Chalk Mark',
    giver: 'cale',
    giverName: 'Cale Auron',
    objective: 'Find 3 chalk marks left in The Cured Orchard',
    target: 3,
    kind: 'chalk_marks_act1',
    rewardLabel: 'Cale’s lost satchel (120g + 8 Shards)',
    gold: 120,
    shards: 8,
    flavor: '“Left three arrows by the brine fence. Grab what I stashed before the hounds do.”'
  },
  {
    id: 'sq_gleaners_count',
    act: 1,
    title: 'Gleaner’s Count',
    giver: 'pell',
    giverName: 'Pell',
    objective: 'Defeat 40 foes in Salt Rain (Act I or Salt Forecast)',
    target: 40,
    kind: 'salt_kills',
    rewardLabel: 'Forecast ledger discount (150g + 10 Shards)',
    gold: 150,
    shards: 10,
    flavor: '“Need fresh numbers for the chalkboard. Forty crusted beasts should settle Tuesday’s column.”'
  },
  {
    id: 'sq_samples_ironjaw',
    act: 2,
    title: 'Samples for Ironjaw',
    giver: 'torvald',
    giverName: 'Torvald Ironjaw',
    objective: 'Clear 3 Shatterfield stages carrying Glass-Edged residue',
    target: 3,
    kind: 'glass_samples',
    rewardLabel: 'Cosmetic: Glass-Etched Forge Skin',
    cosmeticId: 'ironjaw_glass_skin',
    gold: 160,
    flavor: '“Bring me glass that didn’t come from a harbor kiln. Want to hear it ring.”'
  },
  {
    id: 'sq_facet_reading',
    act: 2,
    title: 'Facet Reading',
    giver: 'pell',
    giverName: 'Pell',
    objective: 'Cross 3 refracting beams in The Shatterfields',
    target: 3,
    kind: 'prism_crossings',
    rewardLabel: 'Unlocks Wright Schematic Ledger Page',
    ledgerUnlock: 'ledger_act2',
    shards: 10,
    flavor: '“Stand where two lines meet. Write down what the ceiling looks like.”'
  },
  {
    id: 'sq_drowned_ledger',
    act: 3,
    title: 'The Drowned Ledger',
    giver: 'pell',
    giverName: 'Pell',
    objective: 'Recover 5 ink-soaked ledger pages from The Black Archive',
    target: 5,
    kind: 'archive_pages',
    rewardLabel: 'Full Rain Schedule pinned to chalkboard (+200g)',
    gold: 200,
    ledgerUnlock: 'ledger_act3',
    flavor: '“Five dry corners of paper. Enough to prove the sky’s been keeping a calendar.”'
  },
  {
    id: 'sq_words_that_stay',
    act: 3,
    title: 'Words That Stay',
    giver: 'vessa',
    giverName: 'Sister Vessa',
    objective: 'Defeat 2 Script elites in The Black Archive',
    target: 2,
    kind: 'script_beast_clear',
    rewardLabel: 'Cosmetic Title: Ink-Witness',
    cosmeticId: 'title_ink_witness',
    shards: 14,
    flavor: '“Do not let a stolen name finish spelling itself out in the wet.”'
  },
  {
    id: 'sq_the_cooling',
    act: 4,
    title: 'The Cooling',
    giver: 'vessa',
    giverName: 'Sister Vessa',
    objective: 'Extinguish 3 tallow threats in The Tallow Deep',
    target: 3,
    kind: 'tallow_braziers',
    rewardLabel: 'Cosmetic: Warm Hearth for Dry Harbor',
    cosmeticId: 'harbor_hearth',
    gold: 220,
    flavor: '“Bring back one ember that refuses to burn too hot. Our awning deserves a gentle fire.”'
  },
  {
    id: 'sq_candle_dead',
    act: 4,
    title: 'Candle for the Dead',
    giver: 'cale',
    giverName: 'Cale Auron',
    objective: 'Clear 3 stages in The Tallow Deep',
    target: 3,
    kind: 'wax_candles',
    rewardLabel: 'Unlocks Cale’s Act IV Chalk Note (+180g)',
    gold: 180,
    shards: 12,
    flavor: '“One wick for every Gleaner who didn’t make it back under the sail.”'
  },
  {
    id: 'sq_valve_count',
    act: 5,
    title: 'Valve Count',
    giver: 'torvald',
    giverName: 'Torvald Ironjaw',
    objective: 'Defeat 9 corroded foes or constructs in The Iron Orchard',
    target: 9,
    kind: 'iron_valves',
    rewardLabel: 'Cosmetic: Sluice-Iron Forge Trim (+250g)',
    cosmeticId: 'ironjaw_rust_trim',
    gold: 250,
    flavor: '“Count nine pressure ticks before the manifold shakes itself loose.”'
  },
  {
    id: 'sq_wardens_name',
    act: 5,
    title: 'The Warden’s Name',
    giver: 'vessa',
    giverName: 'Sister Vessa',
    objective: 'Clear The Iron Orchard Vanguard or recover a shift tag',
    target: 1,
    kind: 'warden_nameplate',
    rewardLabel: 'Cosmetic Title: Keeper-Remembered (+18 Shards)',
    cosmeticId: 'title_keeper_remembered',
    shards: 18,
    flavor: '“Bring me one name from their barracks. No more counting them like stray iron.”'
  },
  {
    id: 'sq_quiet_hours',
    act: 6,
    title: 'Quiet Hours',
    giver: 'pell',
    giverName: 'Pell',
    objective: 'Clear 1 stage in The Quiet (Hush Rain)',
    target: 1,
    kind: 'quiet_stage_clear',
    rewardLabel: 'Cosmetic: Hush Chime Emblem (+260g)',
    cosmeticId: 'hush_hud_chime',
    gold: 260,
    flavor: '“A whole run without hearing your own boots. Try not to trip.”'
  },
  {
    id: 'sq_choir_kept',
    act: 6,
    title: 'What the Choir Kept',
    giver: 'vaelis',
    giverName: 'Vaelis',
    objective: 'Recover 3 Hush notation fragments in The Quiet',
    target: 3,
    kind: 'choir_fragments',
    rewardLabel: 'Sanctum favor (+300g + 20 Shards)',
    gold: 300,
    shards: 20,
    flavor: '“Three silent measures. The Wrights left melodies where others leave locks.”'
  },
  {
    id: 'sq_last_delivery',
    act: 7,
    title: 'The Last Delivery',
    giver: 'pell',
    giverName: 'Pell',
    objective: 'Reach The Floor (Act VII) or clear Clear Rain',
    target: 1,
    kind: 'floor_all_rains',
    rewardLabel: 'Cosmetic: Overflow Banner for Dry Harbor',
    cosmeticId: 'overflow_banner',
    gold: 400,
    flavor: '“One last mark on the chalkboard before the ceiling breaks open.”'
  },
  {
    id: 'sq_offer_passage',
    act: 7,
    title: 'Offer of Passage',
    giver: 'keeper',
    giverName: 'The Keeper',
    objective: 'Refuse The Keeper’s gentle offer 3 times',
    target: 3,
    kind: 'refuse_keeper_3',
    rewardLabel: 'Unlocks Hidden Keeper Pipe Whisper',
    pipeWhisperUnlock: true,
    shards: 25,
    flavor: '“Step aside, small gleaner. You may keep what sits beneath your patchwork roof.”'
  }
];

export const SIDE_QUEST_BY_ID: Record<string, SideQuestDef> = Object.fromEntries(
  SIDE_QUEST_DEFS.map((q) => [q.id, q])
);

/* ============================================================================
   RITES, PINNACLES & CISTERN RAID FINAL CHAPTER LORE
   ============================================================================ */

export const RITE_LORE: { id: string; title: string; color: string; line: string }[] = [
  {
    id: 'rite_iron',
    title: 'Rite of Iron · First Keeper Test',
    color: '#cbd5e1',
    line: 'Built to check whether a lower-manifold keeper could hold a sluice door steady when pressure doubled.'
  },
  {
    id: 'rite_ash',
    title: 'Rite of Ash · Second Keeper Test',
    color: '#fb923c',
    line: 'A furnace trial meant to keep keepers awake through Wax and Rust shifts when the lamps guttered low.'
  },
  {
    id: 'rite_thorns',
    title: 'Rite of Thorns · Third Keeper Test',
    color: '#7ad1a4',
    line: 'Endurance in corrosive mist—the Wrights’ measure for how long a keeper lasted before needing relief.'
  },
  {
    id: 'rite_eternity',
    title: 'Rite of Eternity · Fourth Keeper Test',
    color: '#7fe0ff',
    line: 'The quiet test. Waiting decades beside an unanswered signal without turning the master wheel.'
  }
];

export const PINNACLE_LORE: { id: string; name: string; color: string; line: string }[] = [
  { id: 'vaelor', name: 'Vaelor · Sovereign of Salt', color: '#e8eef5', line: 'The Wrights’ first preservation warden, left behind to keep a memory intact past its welcome.' },
  { id: 'nyxara', name: 'Nyxara · Mirror-Keeper', color: '#a389f4', line: 'Calibrated the lens arrays aimed upward toward makers who stopped answering.' },
  { id: 'malakor', name: 'Malakor · Kiln-Warden', color: '#ff7a3d', line: 'Stamped every wax seal that held the upper basin closed—until someone pried them inward.' },
  { id: 'vexarion', name: 'Vexarion · Conduit Sovereign', color: '#d97852', line: 'Supervised the giant manifolds where lower keepers spent their last silent shifts.' },
  { id: 'aurelius', name: 'Aurelius · Last Architect', color: '#ffe066', line: 'The final signature on the Release Charter, blurred by centuries of clear rainwater.' }
];

export const HEART_STORY_LINES = {
  phase2: 'It remembers the hands that built the rim—and wonders why they never came back.',
  phase3: 'All seven Rains were only one rinse. The basin is almost empty now.',
  finalQuestion: 'Now that the water is out, who decides what to do with the empty Cistern?'
};

export const POI_LORE_MAP: Record<string, string> = {
  brine_reliquary: 'A salt-packed reliquary where Wright inspectors stored seeds before Rinse One.',
  lensmakers_cache: 'Glass quadrants tuned to inspect iron seams above the clouds.',
  wright_ledger_shrine: 'Dry ink tablets spared from the Archive flood—stamped with a seven-step timetable.',
  tap_valve_crucible: 'A maintenance valve shrine scaled for hands twice the height of any Gleaner.',
  choir_reliquary: 'Silent glass bells hung to muffle the sound of the coming rinse.',
  cistern_drain: 'The final sluice weir overlooking Dry Harbor’s stubborn patchwork awning.'
};

/* ============================================================================
   BESPOKE INLINE SVG ARTWORK (hand-crafted atmospheric emblems & portraits)
   ============================================================================ */

export function rainEmblemSVG(rainId: RainId, size = 48): string {
  const s = size;
  switch (rainId) {
    case 'salt':
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs><radialGradient id="rg-salt" cx="50%" cy="40%" r="55%"><stop offset="0%" stop-color="#f1f5f9" stop-opacity="0.35"/><stop offset="100%" stop-color="#0f172a" stop-opacity="0"/></radialGradient></defs>
        <circle cx="32" cy="32" r="28" fill="url(#rg-salt)" stroke="#cbd5e1" stroke-opacity="0.45" stroke-width="1.2"/>
        <polygon points="32,8 44,24 32,56 20,24" fill="#1e293b" stroke="#e8eef5" stroke-width="1.8"/>
        <polygon points="32,8 44,24 32,29 20,24" fill="#9bd8c8" fill-opacity="0.45"/>
        <line x1="32" y1="8" x2="32" y2="56" stroke="#e8eef5" stroke-opacity="0.7" stroke-width="1"/>
        <path d="M14 36l8-4m20 0l8 4M18 46l6-2m16 0l6 2" stroke="#cbd5e1" stroke-width="1.4" stroke-linecap="round"/>
      </svg>`;
    case 'glass':
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" stroke="#7fe0ff" stroke-opacity="0.4" stroke-width="1.2"/>
        <polygon points="32,9 53,45 11,45" fill="#0c2233" stroke="#bdefff" stroke-width="1.8"/>
        <polygon points="32,9 42,45 22,45" fill="#7fe0ff" fill-opacity="0.28"/>
        <line x1="8" y1="22" x2="56" y2="38" stroke="#7fe0ff" stroke-width="1.2" stroke-opacity="0.8"/>
        <line x1="56" y1="22" x2="8" y2="38" stroke="#e0f2fe" stroke-width="1.2" stroke-opacity="0.65"/>
        <circle cx="32" cy="30" r="3.5" fill="#ffffff"/>
      </svg>`;
    case 'ink':
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" stroke="#a389f4" stroke-opacity="0.45" stroke-width="1.2"/>
        <path d="M32 10c10 14 14 24 14 31a14 14 0 1 1-28 0c0-7 4-17 14-31z" fill="#17122c" stroke="#a389f4" stroke-width="1.8"/>
        <path d="M32 22v28M23 39c3-2 6-2 9 0s6 2 9 0" stroke="#63e2c6" stroke-width="1.5" stroke-linecap="round"/>
        <circle cx="32" cy="21" r="2.2" fill="#e9d5ff"/>
      </svg>`;
    case 'wax':
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" stroke="#ffb84d" stroke-opacity="0.45" stroke-width="1.2"/>
        <path d="M32 8c5 7 9 12 9 17a9 9 0 0 1-18 0c0-5 4-10 9-17z" fill="#ff7a3d" stroke="#fde68a" stroke-width="1.4"/>
        <path d="M20 35h24v12a5 5 0 0 1-5 5H25a5 5 0 0 1-5-5V35z" fill="#2c1d13" stroke="#ffb84d" stroke-width="1.8"/>
        <path d="M26 35v7m12-7v11" stroke="#ffb84d" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="32" cy="24" r="3" fill="#fff7ed"/>
      </svg>`;
    case 'rust':
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" stroke="#d97852" stroke-opacity="0.48" stroke-width="1.2"/>
        <circle cx="32" cy="32" r="16" fill="#241512" stroke="#d97852" stroke-width="2.2"/>
        <circle cx="32" cy="32" r="7" fill="none" stroke="#ff6b6b" stroke-width="1.5"/>
        <path d="M32 8v10M32 46v10M8 32h10M46 32h10M15 15l7 7M42 42l7 7M49 15l-7 7M22 42l-7 7" stroke="#d97852" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="32" cy="32" r="2.6" fill="#ffd8c2"/>
      </svg>`;
    case 'hush':
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" stroke="#9db4d9" stroke-opacity="0.4" stroke-width="1.2" stroke-dasharray="4 4"/>
        <path d="M23 14v18a9 9 0 0 0 18 0V14" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="32" y1="41" x2="32" y2="54" stroke="#7fe0ff" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="15" y1="49" x2="49" y2="15" stroke="#9db4d9" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    case 'clear':
      return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="27" stroke="#e6f7ff" stroke-opacity="0.55" stroke-width="1.4"/>
        <circle cx="32" cy="32" r="18" stroke="#7fe0ff" stroke-opacity="0.6" stroke-width="1.2"/>
        <path d="M32 9v15M32 40v15M9 32h15M40 32h15" stroke="#e6f7ff" stroke-width="1.5"/>
        <path d="M22 22l20 20M42 22L22 42" stroke="#ffe066" stroke-opacity="0.8" stroke-width="1.4"/>
        <circle cx="32" cy="32" r="5" fill="#e6f7ff"/>
      </svg>`;
  }
}

export function vowCrestSVG(vowId: VowId, size = 46): string {
  const s = size;
  if (vowId === 'seal') {
    return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <polygon points="32,6 54,19 54,45 32,58 10,45 10,19" fill="#241c13" stroke="#f2c14e" stroke-width="2"/>
      <rect x="20" y="25" width="24" height="14" rx="2" fill="#3a2c1c" stroke="#f2c14e" stroke-width="1.6"/>
      <circle cx="25" cy="32" r="2.5" fill="#f2c14e"/><circle cx="39" cy="32" r="2.5" fill="#f2c14e"/>
      <path d="M18 19l28 26" stroke="#fde68a" stroke-opacity="0.6" stroke-width="1.6"/>
    </svg>`;
  }
  if (vowId === 'fall') {
    return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="25" fill="#102326" stroke="#63e2c6" stroke-width="2"/>
      <path d="M32 10c9 13 13 21 13 28a13 13 0 0 1-26 0c0-7 4-15 13-28z" fill="#193b3f" stroke="#63e2c6" stroke-width="1.8"/>
      <path d="M32 45V28M32 37c-4-4-7-4-8-2M32 34c4-4 7-4 8-2" stroke="#a7f3d0" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }
  return `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <polygon points="32,8 56,50 8,50" fill="#111a2e" stroke="#7fe0ff" stroke-width="2"/>
    <polygon points="32,54 49,24 15,24" fill="none" stroke="#60a5fa" stroke-opacity="0.7" stroke-width="1.5"/>
    <path d="M32 46V18M25 25l7-7 7 7" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function npcPortraitSVG(npcId: CastNpcId, size = 56): string {
  const s = size;
  const portraits: Record<CastNpcId, string> = {
    pell: `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#1b1512" stroke="#f59e0b" stroke-opacity="0.7" stroke-width="1.5"/>
      <path d="M12 62c2-14 10-20 20-20s18 6 20 20" fill="#4a3122" stroke="#0c0e14" stroke-width="1.5"/>
      <rect x="20" y="18" width="24" height="23" rx="10" fill="#d9b08c" stroke="#0c0e14" stroke-width="1.5"/>
      <path d="M16 20h32l-4-9H20l-4 9z" fill="#853b4a" stroke="#f59e0b" stroke-width="1.4"/>
      <circle cx="27" cy="29" r="1.8" fill="#1e293b"/><circle cx="37" cy="29" r="3" stroke="#f59e0b" stroke-width="1.4" fill="#fde68a" fill-opacity="0.25"/>
      <path d="M27 36c3 1.5 7 1.5 10 0" stroke="#5c3a21" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M46 42h9v12h-9z" fill="#1e293b" stroke="#f59e0b" stroke-width="1.2"/>
    </svg>`,
    vessa: `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#0f1d1b" stroke="#7ad1a4" stroke-opacity="0.7" stroke-width="1.5"/>
      <path d="M12 62c3-15 10-21 20-21s17 6 20 21" fill="#2c5347" stroke="#0b1114" stroke-width="1.5"/>
      <path d="M17 42c-1-17 5-28 15-28s16 11 15 28" fill="#3c6e59" stroke="#7ad1a4" stroke-width="1.3"/>
      <circle cx="32" cy="29" r="9.5" fill="#d8b99c"/>
      <circle cx="28.5" cy="28" r="1.5" fill="#1e293b"/><circle cx="35.5" cy="28" r="1.5" fill="#1e293b"/>
      <path d="M29 33.5c2 1.2 4 1.2 6 0" stroke="#5b3d28" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="49" cy="26" r="4.5" fill="#fde68a" fill-opacity="0.85"/><circle cx="49" cy="26" r="8" stroke="#fde68a" stroke-opacity="0.35" stroke-width="1.2"/>
    </svg>`,
    cale: `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#1d1410" stroke="#ff9a47" stroke-opacity="0.7" stroke-width="1.5"/>
      <path d="M10 62c4-14 11-20 22-20s18 6 22 20" fill="#593524" stroke="#0b0c10" stroke-width="1.5"/>
      <path d="M18 45l28-6-2 10H20l-2-4z" fill="#c2592e" stroke="#ff9a47" stroke-width="1.1"/>
      <rect x="22" y="19" width="20" height="21" rx="8" fill="#c89a74"/>
      <path d="M18 22l14-12 14 12-4 3H22l-4-3z" fill="#2d313f" stroke="#94a3b8" stroke-width="1.2"/>
      <path d="M27 29h3M34 29h3" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
      <path d="M28 35h8" stroke="#5a3820" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`,
    torvald: `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#1c120d" stroke="#fb923c" stroke-opacity="0.75" stroke-width="1.5"/>
      <path d="M8 62c4-15 11-21 24-21s20 6 24 21" fill="#3b261c" stroke="#090a0e" stroke-width="1.5"/>
      <rect x="20" y="17" width="24" height="22" rx="7" fill="#c79570"/>
      <path d="M19 29c0 12 6 19 13 19s13-7 13-19l-5 4H24l-5-4z" fill="#64748b" stroke="#0f172a" stroke-width="1.4"/>
      <path d="M24 25h6M34 25h6" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M22 17h20v4H22z" fill="#9a3412" stroke="#fb923c" stroke-width="1.1"/>
      <circle cx="51" cy="48" r="5" fill="#fb923c" fill-opacity="0.4"/>
    </svg>`,
    vaelis: `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#121426" stroke="#ffe066" stroke-opacity="0.72" stroke-width="1.5"/>
      <path d="M12 62c4-15 10-20 20-20s16 5 20 20" fill="#1e243d" stroke="#ffe066" stroke-opacity="0.55" stroke-width="1.3"/>
      <polygon points="32,12 43,26 39,40 25,40 21,26" fill="#0f172a" stroke="#ffe066" stroke-width="1.6"/>
      <path d="M21 20l-6-8 10 4M43 20l6-8-10 4" stroke="#ffe066" stroke-width="1.6" stroke-linecap="round"/>
      <line x1="25" y1="27" x2="39" y2="27" stroke="#7fe0ff" stroke-width="2"/>
      <circle cx="32" cy="18" r="2.2" fill="#ffe066"/>
    </svg>`,
    penance: `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#10151d" stroke="#cbd5e1" stroke-opacity="0.65" stroke-width="1.5"/>
      <path d="M11 62c3-16 11-22 21-22s18 6 21 22" fill="#273142" stroke="#090b10" stroke-width="1.5"/>
      <path d="M22 14h20v24l-10 7-10-7V14z" fill="#334155" stroke="#cbd5e1" stroke-width="1.6"/>
      <line x1="22" y1="27" x2="42" y2="27" stroke="#0f172a" stroke-width="3"/>
      <circle cx="28" cy="27" r="1.4" fill="#e2e8f0"/><circle cx="36" cy="27" r="1.4" fill="#e2e8f0"/>
      <path d="M32 10v44" stroke="#94a3b8" stroke-opacity="0.28" stroke-width="1.2"/>
    </svg>`,
    keeper: `<svg width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="8" fill="#0d1826" stroke="#9be0ff" stroke-opacity="0.78" stroke-width="1.5"/>
      <circle cx="32" cy="26" r="19" stroke="#7fe0ff" stroke-opacity="0.35" stroke-width="1.2" stroke-dasharray="3 3"/>
      <path d="M14 62c2-14 8-22 18-22s16 8 18 22" fill="#172a3e" stroke="#9be0ff" stroke-opacity="0.6" stroke-width="1.3"/>
      <ellipse cx="32" cy="27" rx="10" ry="13" fill="#e6f7ff" fill-opacity="0.16" stroke="#e6f7ff" stroke-width="1.6"/>
      <circle cx="32" cy="25" r="4" fill="#e6f7ff"/>
      <path d="M22 14l10-6 10 6" stroke="#ffe066" stroke-opacity="0.85" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`
  };
  return portraits[npcId];
}

export function ledgerPageSVG(rainId: RainId): string {
  const act = ACT_STORIES.find((a) => a.rainId === rainId) || ACT_STORIES[0];
  return `<svg width="38" height="44" viewBox="0 0 38 44" fill="none" aria-hidden="true">
    <path d="M5 4h20l8 8v28H5V4z" fill="#1a1f2e" stroke="${act.color}" stroke-width="1.4"/>
    <path d="M25 4v8h8" fill="#0f172a" stroke="${act.color}" stroke-width="1.2"/>
    <line x1="10" y1="18" x2="27" y2="18" stroke="${act.accent}" stroke-width="1.4" stroke-linecap="round"/>
    <line x1="10" y1="24" x2="25" y2="24" stroke="${act.color}" stroke-opacity="0.65" stroke-width="1.2"/>
    <line x1="10" y1="30" x2="21" y2="30" stroke="${act.color}" stroke-opacity="0.5" stroke-width="1.2"/>
    <circle cx="26" cy="33" r="3" fill="${act.accent}" fill-opacity="0.8"/>
  </svg>`;
}

export function chalkMarkSVG(): string {
  return `<svg width="38" height="38" viewBox="0 0 38 38" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="34" height="34" rx="5" fill="#171b24" stroke="#94a3b8" stroke-opacity="0.45"/>
    <path d="M9 12l4 14M16 11l3 15M22 12l3 13M8 28h22" stroke="#f1f5f9" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 0"/>
    <path d="M27 12l4 4-4 4" stroke="#ff9a47" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function pipeKnockSVG(): string {
  return `<svg width="38" height="38" viewBox="0 0 38 38" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="34" height="34" rx="5" fill="#121c29" stroke="#7fe0ff" stroke-opacity="0.45"/>
    <rect x="14" y="6" width="10" height="26" rx="2" fill="#2c3e52" stroke="#c49566" stroke-width="1.4"/>
    <path d="M9 15c-2 2.5-2 5.5 0 8M29 15c2 2.5 2 5.5 0 8M5 12c-3 4-3 10 0 14M33 12c3 4 3 10 0 14" stroke="#7fe0ff" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`;
}

export function questBoardBadgeSVG(): string {
  return `<svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect x="4" y="6" width="32" height="28" rx="3" fill="#18202c" stroke="#f59e0b" stroke-width="1.8"/>
    <line x1="9" y1="14" x2="31" y2="14" stroke="#e2e8f0" stroke-opacity="0.7" stroke-width="1.6"/>
    <line x1="9" y1="20" x2="26" y2="20" stroke="#9bd8c8" stroke-width="1.4"/>
    <line x1="9" y1="26" x2="22" y2="26" stroke="#f59e0b" stroke-width="1.4"/>
    <circle cx="29" cy="25" r="3" fill="#f59e0b"/>
  </svg>`;
}
