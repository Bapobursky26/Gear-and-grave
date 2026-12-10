/* eslint-disable @typescript-eslint/no-explicit-any */

export type RaceId =
  | 'human'
  | 'ashborn'
  | 'sylvan'
  | 'stoneforged'
  | 'gloomkin'
  | 'frostborn'
  | 'tideborn'
  | 'cinderkin'
  | 'blightling'
  | 'duskstalker'
  | 'solarborn'
  | 'prismwright'
  | 'hushweaver'
  | 'chronokin'
  | 'hollowborn';

export type HairStyleId =
  | 'spiky'
  | 'long'
  | 'ponytail'
  | 'crest'
  | 'bob'
  | 'braided'
  | 'hood'
  | 'shaved'
  | 'mohawk'
  | 'dreads'
  | 'twintails'
  | 'swept'
  | 'bandana_wrap'
  | 'crowned'
  | 'samurai'
  | 'wildmane'
  | 'valkyrie'
  | 'cultist'
  | 'ronin'
  | 'flamelocks';
export type FaceDetailId =
  | 'none'
  | 'scar'
  | 'beard'
  | 'warpaint'
  | 'circlet'
  | 'fangs'
  | 'eyepatch'
  | 'monocle'
  | 'mask'
  | 'goggles'
  | 'runes'
  | 'halo'
  | 'visor'
  | 'oni_mask'
  | 'horns_mini'
  | 'astral_tats'
  | 'plague_beak'
  | 'eye_flame';
export type BackStyleId =
  | 'cloak'
  | 'tattered'
  | 'scarf'
  | 'wings_feathered'
  | 'wings_shadow'
  | 'pack'
  | 'none';
export type AuraStyleId = 'none' | 'embers' | 'frost' | 'arcane' | 'shadow' | 'golden';

export interface RaceDef {
  id: RaceId;
  name: string;
  title: string;
  lore: string;
  color: string;
  unlockPinnacleBossId?: string;
  unlockHint?: string;
  benefits: string[];
  drawbacks: string[];
  defaultSkin: string;
  defaultHair: string;
  defaultEye: string;
  defaultCloak: string;
  defaultDetail: FaceDetailId;
  traits: {
    ears?: 'pointed' | 'normal';
    horns?: 'curved' | 'frost' | 'solar' | 'prism' | 'halo' | 'ears_cat' | 'fins' | 'cap' | 'hollow' | 'none';
    stature?: 'stout' | 'tall' | 'lithe' | 'normal';
    eyeGlow?: boolean;
    auraColor?: string;
  };
  mods: {
    lifePct?: number;
    armorPct?: number;
    evasionPct?: number;
    esPct?: number;
    movePct?: number;
    hastePct?: number;
    skillDmgPct?: number;
    meleeDmgPct?: number;
    bowDmgPct?: number;
    elemDmgPct?: number;
    poisonPct?: number;
    minionDmgPct?: number;
    critPct?: number;
    critDmg?: number;
    cdr?: number;
    parryDmgPct?: number;
    dodgeCdrPct?: number;
    flaskPct?: number;
    xpPct?: number;
    goldPct?: number;
    startPts?: number;
    resFire?: number;
    resCold?: number;
    resLight?: number;
    resVoid?: number;
    resChaos?: number;
    resAll?: number;
  };
}

export const RACE_ORDER: RaceId[] = [
  'human',
  'ashborn',
  'sylvan',
  'stoneforged',
  'gloomkin',
  'frostborn',
  'tideborn',
  'cinderkin',
  'blightling',
  'duskstalker',
  'solarborn',
  'prismwright',
  'hushweaver',
  'chronokin',
  'hollowborn'
];

export const RACES: Record<RaceId, RaceDef> = {
  human: {
    id: 'human',
    name: 'Human',
    title: 'Adaptable Wayfarer',
    lore: 'Relentless frontier seekers who master any craft quickly and claim extra bounty from the depths.',
    color: '#f2c14e',
    benefits: ['+1 Starting Skill Web Point', '+12% Experience Gain', '+15% Gold Find'],
    drawbacks: ['No innate elemental resistance bonus', '-5% Elemental Damage scaling'],
    defaultSkin: '#f1c7a0',
    defaultHair: '#d99e38',
    defaultEye: '#26344d',
    defaultCloak: '#3b8c86',
    defaultDetail: 'none',
    traits: { ears: 'normal', horns: 'none', stature: 'normal', eyeGlow: false },
    mods: { startPts: 1, xpPct: 12, goldPct: 15, elemDmgPct: -5 }
  },
  ashborn: {
    id: 'ashborn',
    name: 'Ashborn',
    title: 'Ember-Horned Scion',
    lore: 'Forged in volcanic rifts, their obsidian horns crackle with heat and amplify elemental strikes.',
    color: '#ff7a3d',
    benefits: ['+25% Fire Resistance', '+18% Elemental Damage', '+10% Critical Damage'],
    drawbacks: ['-15% Cold Resistance', '-8% Maximum Life'],
    defaultSkin: '#c96f5d',
    defaultHair: '#2b181d',
    defaultEye: '#ffe066',
    defaultCloak: '#9e322b',
    defaultDetail: 'none',
    traits: { ears: 'pointed', horns: 'curved', stature: 'normal', eyeGlow: true, auraColor: '#ff7a3d' },
    mods: { resFire: 25, elemDmgPct: 18, critDmg: 10, resCold: -15, lifePct: -8 }
  },
  sylvan: {
    id: 'sylvan',
    name: 'Sylvan',
    title: 'Canopy Windrunner',
    lore: 'Swift forest-born archers and duelists with keen sight and effortless agility across cliffs.',
    color: '#54d17a',
    benefits: ['+12% Move Speed', '+14% Bow & Ranged Damage', '+14% Dodge Cooldown Recovery', '+8% Critical Chance'],
    drawbacks: ['-12% Maximum Life', '-15% Armor'],
    defaultSkin: '#f5d9bf',
    defaultHair: '#d8e8b0',
    defaultEye: '#54d17a',
    defaultCloak: '#2d6e47',
    defaultDetail: 'circlet',
    traits: { ears: 'pointed', horns: 'none', stature: 'lithe', eyeGlow: true },
    mods: { movePct: 12, bowDmgPct: 14, dodgeCdrPct: 14, critPct: 8, lifePct: -12, armorPct: -15 }
  },
  stoneforged: {
    id: 'stoneforged',
    name: 'Stoneforged',
    title: 'Deephold Bastion',
    lore: 'Iron-blooded mountain kin whose granite bones shrug off blows that shatter lesser delvers.',
    color: '#9aa8c7',
    benefits: ['+24% Armor', '+18% Maximum Life', '+10% All Elemental Resistances'],
    drawbacks: ['-10% Move Speed', '-14% Dodge Cooldown Recovery'],
    defaultSkin: '#d9a78b',
    defaultHair: '#b55635',
    defaultEye: '#7fe0ff',
    defaultCloak: '#515c7a',
    defaultDetail: 'beard',
    traits: { ears: 'normal', horns: 'none', stature: 'stout', eyeGlow: false },
    mods: { armorPct: 24, lifePct: 18, resAll: 10, movePct: -10, dodgeCdrPct: -14 }
  },
  gloomkin: {
    id: 'gloomkin',
    name: 'Gloomkin',
    title: 'Umbral Shadowborn',
    lore: 'Touched by the Abyssal Veil, they strike with blinding ferocity at the cost of mortal vitality.',
    color: '#c98aff',
    benefits: ['+25% Void & +8% Chaos Resistance', '+10% Attack Speed', '+22% Critical Damage'],
    drawbacks: ['-20% Flask Healing', '-12% Fire Resistance'],
    defaultSkin: '#9b96b8',
    defaultHair: '#1f1c30',
    defaultEye: '#d9a8ff',
    defaultCloak: '#4c2c73',
    defaultDetail: 'warpaint',
    traits: { ears: 'pointed', horns: 'none', stature: 'lithe', eyeGlow: true, auraColor: '#c98aff' },
    mods: { resVoid: 25, resChaos: 8, hastePct: 10, critDmg: 22, flaskPct: -20, resFire: -12 }
  },
  frostborn: {
    id: 'frostborn',
    name: 'Frostborn',
    title: 'Rime-Crowned Giantkin',
    lore: 'Towering northern warriors whose glacier-cold blood fuels crushing blows and unyielding resolve.',
    color: '#7fe0ff',
    benefits: ['+25% Cold Resistance', '+16% Melee Damage', '+12% Maximum Life'],
    drawbacks: ['-15% Fire Resistance', '-6% Attack Speed'],
    defaultSkin: '#c7e3f2',
    defaultHair: '#eef7ff',
    defaultEye: '#7fe0ff',
    defaultCloak: '#2b5f8a',
    defaultDetail: 'scar',
    traits: { ears: 'normal', horns: 'frost', stature: 'tall', eyeGlow: true, auraColor: '#7fe0ff' },
    mods: { resCold: 25, meleeDmgPct: 16, lifePct: 12, resFire: -15, hastePct: -6 }
  },
  tideborn: {
    id: 'tideborn',
    name: 'Tideborn',
    title: 'Brine-Fin Strider',
    lore: 'Amphibious harbor divers hardened by Salt Rain currents, famous for fluid parries and relentless agility.',
    color: '#38bdf8',
    benefits: ['+20% Evasion Rating', '+18% Cold & Lightning Res', '+25% Parry Counter Damage', '+8% Move Speed'],
    drawbacks: ['-10% Armor', '-10% Fire Resistance'],
    defaultSkin: '#8ebfd4',
    defaultHair: '#1c4d66',
    defaultEye: '#7fe0ff',
    defaultCloak: '#1d5b7a',
    defaultDetail: 'none',
    traits: { ears: 'normal', horns: 'fins', stature: 'lithe', eyeGlow: true, auraColor: '#38bdf8' },
    mods: { evasionPct: 20, resCold: 18, resLight: 18, parryDmgPct: 25, movePct: 8, armorPct: -10, resFire: -10 }
  },
  cinderkin: {
    id: 'cinderkin',
    name: 'Cinderkin',
    title: 'Brass-Heart Construct',
    lore: 'Clockwork-plated furnace folk built from Wright brass who shrug off shrapnel and answer blows with embers.',
    color: '#f59e0b',
    benefits: ['+22% Armor', '+20% Fire Resistance', '+30% Parry Counter Damage', '+10% Melee Damage'],
    drawbacks: ['-8% Move Speed', '-14% Lightning Resistance'],
    defaultSkin: '#c9935b',
    defaultHair: '#4a2819',
    defaultEye: '#ff7a3d',
    defaultCloak: '#6e3422',
    defaultDetail: 'visor',
    traits: { ears: 'normal', horns: 'curved', stature: 'stout', eyeGlow: true, auraColor: '#f59e0b' },
    mods: { armorPct: 22, resFire: 20, parryDmgPct: 30, meleeDmgPct: 10, movePct: -8, resLight: -14 }
  },
  blightling: {
    id: 'blightling',
    name: 'Blightling',
    title: 'Spore-Cap Alchemist',
    lore: 'Mycelial burrowers of the damp cistern roots who brew volatile venoms and drink lethal tinctures unharmed.',
    color: '#84cc16',
    benefits: ['+28% Poison Damage', '+22% Flask Healing', '+16% Chaos Resistance', '+10% Skill Cooldown Recovery'],
    drawbacks: ['-12% Fire Resistance', '-8% Armor'],
    defaultSkin: '#9ab894',
    defaultHair: '#4d7c0f',
    defaultEye: '#d9f99d',
    defaultCloak: '#365314',
    defaultDetail: 'plague_beak',
    traits: { ears: 'pointed', horns: 'cap', stature: 'stout', eyeGlow: true, auraColor: '#84cc16' },
    mods: { poisonPct: 28, flaskPct: 22, resChaos: 16, cdr: 10, resFire: -12, armorPct: -8 }
  },
  duskstalker: {
    id: 'duskstalker',
    name: 'Duskstalker',
    title: 'Nocturne Prowler',
    lore: 'Silent feline hunters from the upper ledges who chain lightning-fast strikes and deadly ambushes.',
    color: '#f472b6',
    benefits: ['+10% Attack Speed', '+10% Move Speed', '+14% Critical Chance', '+18% Critical Damage'],
    drawbacks: ['-14% Maximum Life', '-10% All Elemental Resistances'],
    defaultSkin: '#a8968a',
    defaultHair: '#2b2430',
    defaultEye: '#ffe066',
    defaultCloak: '#4a2138',
    defaultDetail: 'scar',
    traits: { ears: 'pointed', horns: 'ears_cat', stature: 'lithe', eyeGlow: true, auraColor: '#f472b6' },
    mods: { hastePct: 10, movePct: 10, critPct: 14, critDmg: 18, lifePct: -14, resAll: -10 }
  },
  // === 5 PINNACLE-BOSS-LOCKED PRESTIGE RACES ===
  solarborn: {
    id: 'solarborn',
    name: 'Solarborn',
    title: 'Pinnacle Lineage · Vaelor’s Flame',
    lore: 'Tempered in the cracked sky-valves after felling Vaelor, their marrow burns with controlled furnace-light.',
    color: '#ff6b3d',
    unlockPinnacleBossId: 'pinnacle_vaelor',
    unlockHint: 'Defeat Pinnacle Boss: Vaelor, Warden of Wax & Rust',
    benefits: ['+24% Elemental Damage', '+20% Armor', '+22% Fire Res & +10% All Res', '+20% Crit Damage'],
    drawbacks: ['-15% Cold Resistance', '-8% Move Speed'],
    defaultSkin: '#d98657',
    defaultHair: '#ffe066',
    defaultEye: '#ffffff',
    defaultCloak: '#9a2a19',
    defaultDetail: 'eye_flame',
    traits: { ears: 'pointed', horns: 'solar', stature: 'tall', eyeGlow: true, auraColor: '#ff6b3d' },
    mods: { elemDmgPct: 24, armorPct: 20, resFire: 22, resAll: 10, critDmg: 20, resCold: -15, movePct: -8 }
  },
  prismwright: {
    id: 'prismwright',
    name: 'Prismwright',
    title: 'Pinnacle Lineage · Nyxara’s Shard',
    lore: 'Crystalline scholars awakened by defeating Nyxara; light refracts across their brow to guide impossible shots.',
    color: '#67e8f9',
    unlockPinnacleBossId: 'pinnacle_nyxara',
    unlockHint: 'Defeat Pinnacle Boss: Nyxara, Warden of Glass & Ink',
    benefits: ['+20% Bow & Projectile Damage', '+18% Critical Chance', '+22% Energy Shield', '+18% Cold & Light Res'],
    drawbacks: ['-14% Maximum Life', '-10% Armor'],
    defaultSkin: '#d0eef7',
    defaultHair: '#7fe0ff',
    defaultEye: '#ffffff',
    defaultCloak: '#1e4b6e',
    defaultDetail: 'astral_tats',
    traits: { ears: 'pointed', horns: 'prism', stature: 'lithe', eyeGlow: true, auraColor: '#67e8f9' },
    mods: { bowDmgPct: 20, critPct: 18, esPct: 22, resCold: 18, resLight: 18, lifePct: -14, armorPct: -10 }
  },
  hushweaver: {
    id: 'hushweaver',
    name: 'Hushweaver',
    title: 'Pinnacle Lineage · Malakor’s Silence',
    lore: 'Touched by the Quiet after overcoming Malakor, they siphon Chaos untouched and weave silent arcane echoes.',
    color: '#d946ef',
    unlockPinnacleBossId: 'pinnacle_malakor',
    unlockHint: 'Defeat Pinnacle Boss: Malakor, Echo of the Hush',
    benefits: ['+24% Chaos Resistance', '+26% Energy Shield', '+18% Skill Cooldown Recovery', '+16% Elemental Damage'],
    drawbacks: ['-18% Flask Healing', '-10% Armor'],
    defaultSkin: '#b5a8d4',
    defaultHair: '#2b1847',
    defaultEye: '#f0abfc',
    defaultCloak: '#4a1d6e',
    defaultDetail: 'runes',
    traits: { ears: 'pointed', horns: 'halo', stature: 'lithe', eyeGlow: true, auraColor: '#d946ef' },
    mods: { resChaos: 24, esPct: 26, cdr: 18, elemDmgPct: 16, flaskPct: -18, armorPct: -10 }
  },
  chronokin: {
    id: 'chronokin',
    name: 'Chronokin',
    title: 'Pinnacle Lineage · Aurelius’s Dial',
    lore: 'Heirs of the Wrights’ final clockwork echo; time bends gently around their parries, dodges, and strikes.',
    color: '#fde047',
    unlockPinnacleBossId: 'pinnacle_aurelius',
    unlockHint: 'Defeat Pinnacle Boss: Aurelius, Prime Echo of the Keeper',
    benefits: ['+14% Attack Speed', '+16% Skill Cooldown Recovery', '+18% Dodge Recovery', '+12% All Res & +15% XP'],
    drawbacks: ['-12% Maximum Life', '-10% Chaos Resistance'],
    defaultSkin: '#ede0c7',
    defaultHair: '#f2c14e',
    defaultEye: '#7fe0ff',
    defaultCloak: '#6e521b',
    defaultDetail: 'halo',
    traits: { ears: 'normal', horns: 'halo', stature: 'normal', eyeGlow: true, auraColor: '#fde047' },
    mods: { hastePct: 14, cdr: 16, dodgeCdrPct: 18, resAll: 12, xpPct: 15, lifePct: -12, resChaos: -10 }
  },
  hollowborn: {
    id: 'hollowborn',
    name: 'Hollowborn',
    title: 'Pinnacle Lineage · Vexarion’s Choir',
    lore: 'Vessels of sovereign soul-glass unlocked by felling Vexarion, commanding spectral hosts with unmatched authority.',
    color: '#c084fc',
    unlockPinnacleBossId: 'pinnacle_vexarion',
    unlockHint: 'Defeat Pinnacle Boss: Vexarion, Shepherd of the Hollow',
    benefits: ['+30% Minion Damage', '+24% Energy Shield', '+22% Void Resistance', '+12% Skill Damage'],
    drawbacks: ['-12% Armor', '-12% Fire Resistance'],
    defaultSkin: '#a5a1c4',
    defaultHair: '#e2e8f0',
    defaultEye: '#c084fc',
    defaultCloak: '#312054',
    defaultDetail: 'mask',
    traits: { ears: 'pointed', horns: 'hollow', stature: 'tall', eyeGlow: true, auraColor: '#c084fc' },
    mods: { minionDmgPct: 30, esPct: 24, resVoid: 22, skillDmgPct: 12, armorPct: -12, resFire: -12 }
  }
};

export interface HeroAppearance {
  skin: string;
  hairStyle: HairStyleId;
  hairColor: string;
  eyeColor: string;
  cloakColor: string;
  detail: FaceDetailId;
  hideHelm: boolean;
  backStyle?: BackStyleId;
  trimColor?: string;
  auraStyle?: AuraStyleId;
}

export const HAIR_STYLES: { id: HairStyleId; label: string }[] = [
  { id: 'spiky', label: 'Spiky' },
  { id: 'long', label: 'Flowing' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'crest', label: 'Crest' },
  { id: 'bob', label: 'Cut Bob' },
  { id: 'braided', label: 'Braided' },
  { id: 'hood', label: 'Cowl' },
  { id: 'shaved', label: 'Shaved' },
  { id: 'mohawk', label: 'Mohawk' },
  { id: 'dreads', label: 'Locs' },
  { id: 'twintails', label: 'Twin Tails' },
  { id: 'swept', label: 'Wind-Swept' },
  { id: 'bandana_wrap', label: 'Headwrap' },
  { id: 'crowned', label: 'Noble Locks' },
  { id: 'samurai', label: 'Topknot' },
  { id: 'wildmane', label: 'Wild Mane' },
  { id: 'valkyrie', label: 'Winged Locks' },
  { id: 'cultist', label: 'Arcane Cowl' },
  { id: 'ronin', label: 'Ronin Hat' },
  { id: 'flamelocks', label: 'Ember Spikes' }
];

export const FACE_DETAILS: { id: FaceDetailId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'beard', label: 'Beard' },
  { id: 'scar', label: 'Battle Scar' },
  { id: 'warpaint', label: 'Warpaint' },
  { id: 'circlet', label: 'Circlet' },
  { id: 'fangs', label: 'Fangs / Maw' },
  { id: 'eyepatch', label: 'Corsair Eyepatch' },
  { id: 'monocle', label: 'Brass Monocle' },
  { id: 'mask', label: 'Shadow Veil' },
  { id: 'goggles', label: 'Tinker Goggles' },
  { id: 'runes', label: 'Glowing Runes' },
  { id: 'halo', label: 'Aether Halo' },
  { id: 'visor', label: 'Crystal Visor' },
  { id: 'oni_mask', label: 'Oni Half-Mask' },
  { id: 'horns_mini', label: 'Crown Horns' },
  { id: 'astral_tats', label: 'Astral Tattoos' },
  { id: 'plague_beak', label: 'Alchemist Mask' },
  { id: 'eye_flame', label: 'Blazing Eye' }
];

export const BACK_STYLES: { id: BackStyleId; label: string }[] = [
  { id: 'cloak', label: 'Classic Cloak' },
  { id: 'tattered', label: 'Tattered Mantle' },
  { id: 'scarf', label: 'Battle Scarf' },
  { id: 'wings_feathered', label: 'Seraph Wings' },
  { id: 'wings_shadow', label: 'Umbral Wings' },
  { id: 'pack', label: 'Relic Pack' },
  { id: 'none', label: 'None' }
];

export const AURA_STYLES: { id: AuraStyleId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'embers', label: 'Ember Sparks' },
  { id: 'frost', label: 'Rime Crystals' },
  { id: 'arcane', label: 'Arcane Runes' },
  { id: 'shadow', label: 'Umbral Wisps' },
  { id: 'golden', label: 'Radiant Motes' }
];

export const SKIN_PALETTE = [
  '#fde3cc',
  '#f1c7a0',
  '#d9a78b',
  '#b57a55',
  '#7d4f38',
  '#4e3226',
  '#c96f5d',
  '#9b96b8',
  '#c7e3f2',
  '#98bfa0',
  '#d9c6e8',
  '#e8c99b',
  '#383d54',
  '#e8b4b8'
];

export const HAIR_PALETTE = [
  '#1b1e2b',
  '#523526',
  '#b55635',
  '#d99e38',
  '#eef0f7',
  '#c43b5a',
  '#3b9e6c',
  '#4f86f7',
  '#a855f7',
  '#ff7a3d',
  '#14b8a6',
  '#f472b6',
  '#94a3b8',
  '#4e86db',
  '#9d63d6',
  '#ffe066',
  '#38bdf8'
];

export const EYE_PALETTE = [
  '#1b2030',
  '#54d17a',
  '#7fe0ff',
  '#ffe066',
  '#ff5d6c',
  '#d9a8ff',
  '#ff9a47',
  '#ffffff',
  '#34d399',
  '#e056fd',
  '#38bdf8',
  '#f43f5e'
];

export const CLOAK_PALETTE = [
  '#3b8c86',
  '#9e322b',
  '#2d6e47',
  '#4c2c73',
  '#2b5f8a',
  '#b8822e',
  '#515c7a',
  '#232738',
  '#a63a72',
  '#d97706',
  '#0f766e',
  '#6d28d9',
  '#b91c1c',
  '#cbd5e1'
];

export const TRIM_PALETTE = [
  '#f2c14e',
  '#e2e8f0',
  '#ff5d6c',
  '#54d17a',
  '#7fe0ff',
  '#c98aff',
  '#334155',
  '#fb7185',
  '#38bdf8',
  '#d97706',
  '#e056fd',
  '#e7d7c1'
];

export function defaultAppearanceForRace(raceId: RaceId): HeroAppearance {
  const r = RACES[raceId] || RACES.human;
  const defaultStyle: HairStyleId =
    raceId === 'sylvan' || raceId === 'prismwright'
      ? 'long'
      : raceId === 'stoneforged' || raceId === 'cinderkin'
        ? 'braided'
        : raceId === 'gloomkin' || raceId === 'hushweaver' || raceId === 'hollowborn'
          ? 'hood'
          : raceId === 'frostborn' || raceId === 'tideborn'
            ? 'crest'
            : raceId === 'solarborn'
              ? 'flamelocks'
              : raceId === 'chronokin'
                ? 'crowned'
                : raceId === 'duskstalker'
                  ? 'wildmane'
                  : 'spiky';
  return {
    skin: r.defaultSkin,
    hairStyle: defaultStyle,
    hairColor: r.defaultHair,
    eyeColor: r.defaultEye,
    cloakColor: r.defaultCloak,
    detail: r.defaultDetail,
    hideHelm: false,
    backStyle: 'cloak',
    trimColor: r.color || '#f2c14e',
    auraStyle: 'none'
  };
}

export function normalizeAppearance(app: Partial<HeroAppearance> | undefined, raceId: RaceId): HeroAppearance {
  const base = defaultAppearanceForRace(raceId);
  if (!app || typeof app !== 'object') return base;
  return {
    skin: typeof app.skin === 'string' && app.skin ? app.skin : base.skin,
    hairStyle: HAIR_STYLES.some((h) => h.id === app.hairStyle) ? (app.hairStyle as HairStyleId) : base.hairStyle,
    hairColor: typeof app.hairColor === 'string' && app.hairColor ? app.hairColor : base.hairColor,
    eyeColor: typeof app.eyeColor === 'string' && app.eyeColor ? app.eyeColor : base.eyeColor,
    cloakColor: typeof app.cloakColor === 'string' && app.cloakColor ? app.cloakColor : base.cloakColor,
    detail: FACE_DETAILS.some((d) => d.id === app.detail) ? (app.detail as FaceDetailId) : base.detail,
    hideHelm: Boolean(app.hideHelm),
    backStyle: BACK_STYLES.some((b) => b.id === app.backStyle) ? (app.backStyle as BackStyleId) : base.backStyle,
    trimColor: typeof app.trimColor === 'string' && app.trimColor ? app.trimColor : base.trimColor,
    auraStyle: AURA_STYLES.some((a) => a.id === app.auraStyle) ? (app.auraStyle as AuraStyleId) : base.auraStyle
  };
}

export function randomAppearance(raceId: RaceId): HeroAppearance {
  const pickOne = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  return {
    skin: pickOne(SKIN_PALETTE),
    hairStyle: pickOne(HAIR_STYLES).id,
    hairColor: pickOne(HAIR_PALETTE),
    eyeColor: pickOne(EYE_PALETTE),
    cloakColor: pickOne(CLOAK_PALETTE),
    detail: pickOne(FACE_DETAILS).id,
    hideHelm: Math.random() < 0.35,
    backStyle: pickOne(BACK_STYLES).id,
    trimColor: pickOne(TRIM_PALETTE),
    auraStyle: Math.random() < 0.5 ? 'none' : pickOne(AURA_STYLES).id
  };
}

/* ---------- Persistent Game Settings ---------- */
export type ScreenFitMode = 'auto' | 'fill' | 'compact';
export type ShakeLevel = 'off' | 'normal' | 'high';
export type VfxQuality = 'normal' | 'max';
export type TouchHudMode = 'auto' | 'on' | 'off';
export type FpsCapOption = 0 | 30 | 60 | 90 | 120 | 144;
export type HudThemeId = 'cistern' | 'crimson' | 'emerald' | 'amethyst' | 'obsidian' | 'gilded' | 'custom';

export interface HudThemePreset {
  id: HudThemeId;
  name: string;
  bg: string;
  panel: string;
  panel2: string;
  line: string;
  gold: string;
  fg: string;
  dim: string;
  canvasBg: string;
  canvasBorder: string;
  canvasAccent: string;
  canvasHp: string;
  canvasEs: string;
  canvasXp: string;
  canvasText: string;
}

export const HUD_THEMES: Record<Exclude<HudThemeId, 'custom'>, HudThemePreset> = {
  cistern: {
    id: 'cistern',
    name: 'Cistern Gold (Default)',
    bg: '#161925',
    panel: '#22283a',
    panel2: '#1b2030',
    line: '#3d4766',
    gold: '#f2c14e',
    fg: '#eef0f7',
    dim: '#98a1bd',
    canvasBg: '#10121c',
    canvasBorder: '#3d4766',
    canvasAccent: '#f2c14e',
    canvasHp: '#ff6b6b',
    canvasEs: '#7fe0ff',
    canvasXp: '#f2c14e',
    canvasText: '#eef0f7'
  },
  crimson: {
    id: 'crimson',
    name: 'Blood Altar',
    bg: '#1b1116',
    panel: '#2d1a22',
    panel2: '#23141b',
    line: '#6b3242',
    gold: '#ff6b7a',
    fg: '#faeef0',
    dim: '#c298a1',
    canvasBg: '#160d11',
    canvasBorder: '#7a3347',
    canvasAccent: '#ff6b7a',
    canvasHp: '#ff4757',
    canvasEs: '#ffb8c6',
    canvasXp: '#ff9f43',
    canvasText: '#faeef0'
  },
  emerald: {
    id: 'emerald',
    name: 'Verdant Saltwood',
    bg: '#101c19',
    panel: '#1a2e28',
    panel2: '#142420',
    line: '#316354',
    gold: '#54e08a',
    fg: '#eafaf2',
    dim: '#8fb8a8',
    canvasBg: '#0c1613',
    canvasBorder: '#316354',
    canvasAccent: '#54e08a',
    canvasHp: '#ff6b6b',
    canvasEs: '#64f5d2',
    canvasXp: '#a8f288',
    canvasText: '#eafaf2'
  },
  amethyst: {
    id: 'amethyst',
    name: 'Hollow Veil',
    bg: '#161124',
    panel: '#251d3d',
    panel2: '#1d1631',
    line: '#554185',
    gold: '#c98aff',
    fg: '#f3edff',
    dim: '#a89bc9',
    canvasBg: '#110d1c',
    canvasBorder: '#5f4896',
    canvasAccent: '#c98aff',
    canvasHp: '#ff5d8f',
    canvasEs: '#9bf2ea',
    canvasXp: '#e056fd',
    canvasText: '#f3edff'
  },
  obsidian: {
    id: 'obsidian',
    name: 'Obsidian Frost',
    bg: '#0d121a',
    panel: '#182230',
    panel2: '#121a26',
    line: '#334a66',
    gold: '#7fe0ff',
    fg: '#e8f4fc',
    dim: '#8aa4bf',
    canvasBg: '#0a0f17',
    canvasBorder: '#365578',
    canvasAccent: '#7fe0ff',
    canvasHp: '#ff6b6b',
    canvasEs: '#7fe0ff',
    canvasXp: '#60a5fa',
    canvasText: '#e8f4fc'
  },
  gilded: {
    id: 'gilded',
    name: 'Sovereign Ivory',
    bg: '#1c1812',
    panel: '#2e271d',
    panel2: '#241e16',
    line: '#6b5a3e',
    gold: '#ffe066',
    fg: '#fbf6e9',
    dim: '#bfb299',
    canvasBg: '#16120d',
    canvasBorder: '#7a6544',
    canvasAccent: '#ffe066',
    canvasHp: '#f25c54',
    canvasEs: '#90e0ef',
    canvasXp: '#ffe066',
    canvasText: '#fbf6e9'
  }
};

export const HUD_THEME_ORDER: Exclude<HudThemeId, 'custom'>[] = [
  'cistern',
  'obsidian',
  'crimson',
  'emerald',
  'amethyst',
  'gilded'
];

export type AntiAliasMode = 'auto' | 'off' | '4x' | '8x' | '16x' | '32x';
export const ANTI_ALIAS_OPTIONS: AntiAliasMode[] = ['auto', 'off', '4x', '8x', '16x', '32x'];
export const FPS_CAP_OPTIONS: FpsCapOption[] = [0, 30, 60, 90, 120, 144];
export type PadPromptSetting = 'auto' | 'playstation' | 'xbox' | 'nintendo';
export const PAD_PROMPT_SETTINGS: PadPromptSetting[] = ['auto', 'playstation', 'xbox', 'nintendo'];

export type RemappableActionId =
  | 'left'
  | 'right'
  | 'down'
  | 'jump'
  | 'attack'
  | 'dodge'
  | 'parry'
  | 'use'
  | 'flask'
  | 's1'
  | 's2'
  | 's3'
  | 's4'
  | 's5'
  | 'spectral'
  | 'reload'
  | 'bag'
  | 'map'
  | 'recall'
  | 'draft';

export const DEFAULT_KEY_BINDINGS: Record<RemappableActionId, string> = {
  left: 'a',
  right: 'd',
  down: 's',
  jump: 'w',
  attack: 'j',
  dodge: 'shift',
  parry: 'k',
  use: 'e',
  flask: 'f',
  s1: 'q',
  s2: 'r',
  s3: 'c',
  s4: 'z',
  s5: 'h',
  spectral: 'g',
  reload: 'x',
  bag: 'i',
  map: 'm',
  recall: 'b',
  draft: 'v'
};

export const DEFAULT_PAD_BINDINGS: Record<Exclude<RemappableActionId, 'left' | 'right' | 'down' | 'draft'>, number> = {
  jump: 0,      // A / Cross
  dodge: 1,     // B / Circle
  attack: 2,    // X / Square
  use: 3,       // Y / Triangle
  flask: 4,     // LB / L1
  s1: 5,        // RB / R1
  s2: 6,        // LT / L2
  s3: 7,        // RT / R2
  recall: 8,    // Select / Share
  bag: 9,       // Start / Options
  spectral: 10, // L3
  map: 11,      // R3
  reload: 12,   // D-pad Up
  s4: 13,       // D-pad Down
  s5: 14,       // D-pad Left
  parry: 15     // D-pad Right
};

export interface TouchControlOffset {
  dx: number;
  dy: number;
}

export interface GameSettings {
  screenFit: ScreenFitMode;
  sfxVolume: number;
  musicVolume: number;
  musicEnabled: boolean;
  muted: boolean;
  screenShake: ShakeLevel;
  vfxQuality: VfxQuality;
  showDmgNumbers: boolean;
  touchHud: TouchHudMode;
  touchOpacity: number;
  mobileFlickControls: boolean;
  combatDebug: boolean;
  showKeybinds: boolean;
  padPrompts: PadPromptSetting;
  cursorSpeed: number;
  keyBindings: Record<string, string>;
  padBindings: Record<string, number>;
  touchLayout: Record<string, TouchControlOffset>;
  pixelSharp: boolean;
  antiAlias: AntiAliasMode;
  fpsCap: FpsCapOption;
  hudTheme: HudThemeId;
  hudAccent: string;
  hudBgAlpha: number;
}

const SETTINGS_KEY = 'gearAndGrave.settings.v1';

export const DEFAULT_SETTINGS: GameSettings = {
  screenFit: 'fill',
  sfxVolume: 0.75,
  musicVolume: 0.45,
  musicEnabled: true,
  muted: false,
  screenShake: 'normal',
  vfxQuality: 'max',
  showDmgNumbers: true,
  touchHud: 'auto',
  touchOpacity: 0.48,
  mobileFlickControls: false,
  combatDebug: false,
  showKeybinds: true,
  padPrompts: 'auto',
  cursorSpeed: 1.0,
  keyBindings: { ...DEFAULT_KEY_BINDINGS },
  padBindings: { ...DEFAULT_PAD_BINDINGS },
  touchLayout: {},
  pixelSharp: false,
  antiAlias: 'auto',
  fpsCap: 0,
  hudTheme: 'cistern',
  hudAccent: '#f2c14e',
  hudBgAlpha: 0.94
};

export function resolveHudPalette(s: GameSettings): HudThemePreset {
  const base =
    s.hudTheme && s.hudTheme !== 'custom' && HUD_THEMES[s.hudTheme]
      ? HUD_THEMES[s.hudTheme]
      : HUD_THEMES.cistern;
  if (s.hudTheme === 'custom' && /^#[0-9a-fA-F]{6}$/.test(s.hudAccent || '')) {
    return {
      ...base,
      id: 'custom',
      name: 'Custom Accent',
      gold: s.hudAccent,
      line: s.hudAccent,
      canvasBorder: s.hudAccent,
      canvasAccent: s.hudAccent
    };
  }
  return base;
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS, keyBindings: { ...DEFAULT_KEY_BINDINGS }, padBindings: { ...DEFAULT_PAD_BINDINGS }, touchLayout: {} };
    const p = JSON.parse(raw);
    const validFps: FpsCapOption = FPS_CAP_OPTIONS.includes(Number(p.fpsCap) as FpsCapOption)
      ? (Number(p.fpsCap) as FpsCapOption)
      : 0;
    const validTheme: HudThemeId =
      p.hudTheme === 'custom' || (typeof p.hudTheme === 'string' && p.hudTheme in HUD_THEMES)
        ? (p.hudTheme as HudThemeId)
        : 'cistern';
    const validAccent =
      typeof p.hudAccent === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.hudAccent)
        ? p.hudAccent
        : DEFAULT_SETTINGS.hudAccent;
    const validAA: AntiAliasMode = ANTI_ALIAS_OPTIONS.includes(p.antiAlias as AntiAliasMode)
      ? (p.antiAlias as AntiAliasMode)
      : 'auto';
    const validPadPrompts: PadPromptSetting = PAD_PROMPT_SETTINGS.includes(p.padPrompts as PadPromptSetting)
      ? (p.padPrompts as PadPromptSetting)
      : 'auto';
    const keyBindings: Record<string, string> = { ...DEFAULT_KEY_BINDINGS };
    if (p.keyBindings && typeof p.keyBindings === 'object') {
      Object.keys(DEFAULT_KEY_BINDINGS).forEach((k) => {
        if (typeof p.keyBindings[k] === 'string' && p.keyBindings[k].length > 0 && p.keyBindings[k].length <= 16) {
          keyBindings[k] = p.keyBindings[k].toLowerCase();
        }
      });
    }
    const padBindings: Record<string, number> = { ...DEFAULT_PAD_BINDINGS };
    if (p.padBindings && typeof p.padBindings === 'object') {
      Object.keys(DEFAULT_PAD_BINDINGS).forEach((k) => {
        const v = Number(p.padBindings[k]);
        if (Number.isInteger(v) && v >= 0 && v <= 16) padBindings[k] = v;
      });
    }
    const touchLayout: Record<string, TouchControlOffset> = {};
    if (p.touchLayout && typeof p.touchLayout === 'object') {
      Object.keys(p.touchLayout).forEach((k) => {
        const o = p.touchLayout[k];
        if (o && typeof o.dx === 'number' && typeof o.dy === 'number' && Number.isFinite(o.dx) && Number.isFinite(o.dy)) {
          touchLayout[k] = {
            dx: Math.max(-240, Math.min(240, Math.round(o.dx))),
            dy: Math.max(-240, Math.min(240, Math.round(o.dy)))
          };
        }
      });
    }
    return {
      screenFit: p.screenFit === 'auto' || p.screenFit === 'compact' ? p.screenFit : 'fill',
      sfxVolume: typeof p.sfxVolume === 'number' ? Math.max(0, Math.min(1, p.sfxVolume)) : DEFAULT_SETTINGS.sfxVolume,
      musicVolume: typeof p.musicVolume === 'number' ? Math.max(0, Math.min(1, p.musicVolume)) : DEFAULT_SETTINGS.musicVolume,
      musicEnabled: p.musicEnabled !== false,
      muted: Boolean(p.muted),
      screenShake: p.screenShake === 'off' || p.screenShake === 'high' ? p.screenShake : 'normal',
      vfxQuality: p.vfxQuality === 'normal' ? 'normal' : 'max',
      showDmgNumbers: p.showDmgNumbers !== false,
      touchHud: p.touchHud === 'on' || p.touchHud === 'off' ? p.touchHud : 'auto',
      touchOpacity: typeof p.touchOpacity === 'number' ? Math.max(0.15, Math.min(1, p.touchOpacity)) : DEFAULT_SETTINGS.touchOpacity,
      mobileFlickControls: Boolean(p.mobileFlickControls),
      combatDebug: Boolean(p.combatDebug),
      showKeybinds: p.showKeybinds !== false,
      padPrompts: validPadPrompts,
      cursorSpeed: typeof p.cursorSpeed === 'number' && Number.isFinite(p.cursorSpeed) ? Math.max(0.4, Math.min(2.2, p.cursorSpeed)) : 1.0,
      keyBindings,
      padBindings,
      touchLayout,
      pixelSharp: validAA === 'off',
      antiAlias: validAA,
      fpsCap: validFps,
      hudTheme: validTheme,
      hudAccent: validAccent,
      hudBgAlpha: typeof p.hudBgAlpha === 'number' ? Math.max(0.55, Math.min(0.98, p.hudBgAlpha)) : DEFAULT_SETTINGS.hudBgAlpha
    };
  } catch {
    return { ...DEFAULT_SETTINGS, keyBindings: { ...DEFAULT_KEY_BINDINGS }, padBindings: { ...DEFAULT_PAD_BINDINGS }, touchLayout: {} };
  }
}

export function saveSettings(s: GameSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* ignore storage block */
  }
}
