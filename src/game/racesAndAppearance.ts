/* eslint-disable @typescript-eslint/no-explicit-any */
import { detectDefaultGraphicsPreset, type GraphicsPreset } from './perfBudgets';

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
    dmgPct?: number;
    skillDmgPct?: number;
    meleeDmgPct?: number;
    bowDmgPct?: number;
    projPct?: number;
    elemDmgPct?: number;
    poisonPct?: number;
    minionDmgPct?: number;
    minionSpdPct?: number;
    minionCrit?: number;
    critPct?: number;
    critDmg?: number;
    doubleHitChance?: number;
    aoePct?: number;
    armorPen?: number;
    elemPen?: number;
    leech?: number;
    auraEffPct?: number;
    reloadSpeed?: number;
    chamberGainPct?: number;
    brandPowerPct?: number;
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
    title: 'Adaptable Tactician',
    lore: 'Relentless frontier seekers who master Weapon Brands rapidly and adapt any weapon style to lethal effect.',
    color: '#f2c14e',
    benefits: ['+1 Starting Skill Web Point', '+14% Weapon Brand Power', '+12% All Damage', '+15% XP & Gold Find'],
    drawbacks: ['-10% All Elemental Resistances', '-8% Maximum Life'],
    defaultSkin: '#f1c7a0',
    defaultHair: '#d99e38',
    defaultEye: '#26344d',
    defaultCloak: '#3b8c86',
    defaultDetail: 'none',
    traits: { ears: 'normal', horns: 'none', stature: 'normal', eyeGlow: false },
    mods: { startPts: 1, brandPowerPct: 14, dmgPct: 12, xpPct: 15, goldPct: 15, resAll: -10, lifePct: -8 }
  },
  ashborn: {
    id: 'ashborn',
    name: 'Ashborn',
    title: 'Ember-Horned Scion',
    lore: 'Forged in volcanic rifts, their obsidian horns sear through elemental wards with sprawling blast waves.',
    color: '#ff7a3d',
    benefits: ['+20% Elemental Damage', '+14% Elemental Penetration', '+16% Area of Effect', '+20% Fire Resistance'],
    drawbacks: ['-15% Cold Resistance', '-10% Evasion Rating'],
    defaultSkin: '#c96f5d',
    defaultHair: '#2b181d',
    defaultEye: '#ffe066',
    defaultCloak: '#9e322b',
    defaultDetail: 'none',
    traits: { ears: 'pointed', horns: 'curved', stature: 'normal', eyeGlow: true, auraColor: '#ff7a3d' },
    mods: { elemDmgPct: 20, elemPen: 14, aoePct: 16, resFire: 20, resCold: -15, evasionPct: -10 }
  },
  sylvan: {
    id: 'sylvan',
    name: 'Sylvan',
    title: 'Canopy Windrunner',
    lore: 'Swift forest-born marksmen whose effortless reflexes accelerate bows, crossbows, and gunblade chambers alike.',
    color: '#54d17a',
    benefits: ['+16% Projectile & Bow Damage', '+18% Evasion Rating', '+14% Reload & Chamber Speed', '+10% Move Speed'],
    drawbacks: ['-10% Maximum Life', '-14% Armor'],
    defaultSkin: '#f5d9bf',
    defaultHair: '#d8e8b0',
    defaultEye: '#54d17a',
    defaultCloak: '#2d6e47',
    defaultDetail: 'circlet',
    traits: { ears: 'pointed', horns: 'none', stature: 'lithe', eyeGlow: true },
    mods: { projPct: 16, bowDmgPct: 8, evasionPct: 18, reloadSpeed: 14, chamberGainPct: 14, movePct: 10, lifePct: -10, armorPct: -14 }
  },
  stoneforged: {
    id: 'stoneforged',
    name: 'Stoneforged',
    title: 'Deephold Bastion',
    lore: 'Iron-blooded mountain kin whose granite bones shrug off siege blows while sundering enemy plate.',
    color: '#9aa8c7',
    benefits: ['+24% Armor', '+16% Maximum Life', '+14% Armor Penetration', '+12% All Elemental Resistances'],
    drawbacks: ['-8% Move Speed', '-12% Dodge Cooldown Recovery'],
    defaultSkin: '#d9a78b',
    defaultHair: '#b55635',
    defaultEye: '#7fe0ff',
    defaultCloak: '#515c7a',
    defaultDetail: 'beard',
    traits: { ears: 'normal', horns: 'none', stature: 'stout', eyeGlow: false },
    mods: { armorPct: 24, lifePct: 16, armorPen: 14, resAll: 12, movePct: -8, dodgeCdrPct: -12 }
  },
  gloomkin: {
    id: 'gloomkin',
    name: 'Gloomkin',
    title: 'Umbral Shadowborn',
    lore: 'Touched by the Abyssal Veil, their phantom strikes echo twice and siphon vitality straight from foes.',
    color: '#c98aff',
    benefits: ['+12% Double-Hit Chance', '+22% Critical Damage', '+2.5% Life Leech', '+20% Void Resistance'],
    drawbacks: ['-18% Flask Healing', '-12% Fire Resistance'],
    defaultSkin: '#9b96b8',
    defaultHair: '#1f1c30',
    defaultEye: '#d9a8ff',
    defaultCloak: '#4c2c73',
    defaultDetail: 'warpaint',
    traits: { ears: 'pointed', horns: 'none', stature: 'lithe', eyeGlow: true, auraColor: '#c98aff' },
    mods: { doubleHitChance: 12, critDmg: 22, leech: 2.5, resVoid: 20, flaskPct: -18, resFire: -12 }
  },
  frostborn: {
    id: 'frostborn',
    name: 'Frostborn',
    title: 'Rime-Crowned Giantkin',
    lore: 'Towering northern warriors whose glacier-heavy swings cleave wide arcs across melee and gunblade forms.',
    color: '#7fe0ff',
    benefits: ['+18% Melee & Blade Damage', '+16% Area of Effect', '+14% Maximum Life', '+22% Cold Resistance'],
    drawbacks: ['-15% Fire Resistance', '-6% Attack Speed'],
    defaultSkin: '#c7e3f2',
    defaultHair: '#eef7ff',
    defaultEye: '#7fe0ff',
    defaultCloak: '#2b5f8a',
    defaultDetail: 'scar',
    traits: { ears: 'normal', horns: 'frost', stature: 'tall', eyeGlow: true, auraColor: '#7fe0ff' },
    mods: { meleeDmgPct: 18, aoePct: 16, lifePct: 14, resCold: 22, resFire: -15, hastePct: -6 }
  },
  tideborn: {
    id: 'tideborn',
    name: 'Tideborn',
    title: 'Brine-Fin Strider',
    lore: 'Amphibious harbor divers hardened by Salt Rain currents, famous for fluid parries and relentless agility.',
    color: '#38bdf8',
    benefits: ['+22% Evasion Rating', '+16% Dodge Recovery', '+30% Parry Counter Damage', '+10% Attack Speed'],
    drawbacks: ['-12% Armor', '-12% Lightning Resistance'],
    defaultSkin: '#8ebfd4',
    defaultHair: '#1c4d66',
    defaultEye: '#7fe0ff',
    defaultCloak: '#1d5b7a',
    defaultDetail: 'none',
    traits: { ears: 'normal', horns: 'fins', stature: 'lithe', eyeGlow: true, auraColor: '#38bdf8' },
    mods: { evasionPct: 22, dodgeCdrPct: 16, parryDmgPct: 30, hastePct: 10, armorPct: -12, resLight: -12 }
  },
  cinderkin: {
    id: 'cinderkin',
    name: 'Cinderkin',
    title: 'Brass-Heart Artificer',
    lore: 'Clockwork-plated furnace folk built from Wright brass who cycle gunblade chambers and bolts at blistering tempo.',
    color: '#f59e0b',
    benefits: ['+22% Chamber & Reload Speed', '+18% Armor', '+18% Critical Damage', '+20% Fire Resistance'],
    drawbacks: ['-8% Move Speed', '-14% Lightning Resistance'],
    defaultSkin: '#c9935b',
    defaultHair: '#4a2819',
    defaultEye: '#ff7a3d',
    defaultCloak: '#6e3422',
    defaultDetail: 'visor',
    traits: { ears: 'normal', horns: 'curved', stature: 'stout', eyeGlow: true, auraColor: '#f59e0b' },
    mods: { chamberGainPct: 22, reloadSpeed: 22, armorPct: 18, critDmg: 18, resFire: 20, movePct: -8, resLight: -14 }
  },
  blightling: {
    id: 'blightling',
    name: 'Blightling',
    title: 'Spore-Cap Alchemist',
    lore: 'Mycelial burrowers of the damp cistern roots who brew volatile venoms and drink lethal tinctures unharmed.',
    color: '#84cc16',
    benefits: ['+28% Poison Damage', '+24% Flask Healing', '+14% Skill Cooldown Recovery', '+18% Chaos Resistance'],
    drawbacks: ['-12% Fire Resistance', '-10% Energy Shield'],
    defaultSkin: '#9ab894',
    defaultHair: '#4d7c0f',
    defaultEye: '#d9f99d',
    defaultCloak: '#365314',
    defaultDetail: 'plague_beak',
    traits: { ears: 'pointed', horns: 'cap', stature: 'stout', eyeGlow: true, auraColor: '#84cc16' },
    mods: { poisonPct: 28, flaskPct: 24, cdr: 14, resChaos: 18, resFire: -12, esPct: -10 }
  },
  duskstalker: {
    id: 'duskstalker',
    name: 'Duskstalker',
    title: 'Nocturne Prowler',
    lore: 'Silent feline hunters from the upper ledges who chain lightning-fast strikes and twin ambush cuts.',
    color: '#f472b6',
    benefits: ['+12% Attack Speed', '+14% Critical Chance', '+10% Double-Hit Chance', '+10% Move Speed'],
    drawbacks: ['-12% Maximum Life', '-12% Armor'],
    defaultSkin: '#a8968a',
    defaultHair: '#2b2430',
    defaultEye: '#ffe066',
    defaultCloak: '#4a2138',
    defaultDetail: 'scar',
    traits: { ears: 'pointed', horns: 'ears_cat', stature: 'lithe', eyeGlow: true, auraColor: '#f472b6' },
    mods: { hastePct: 12, critPct: 14, doubleHitChance: 10, movePct: 10, lifePct: -12, armorPct: -12 }
  },
  // === 5 PINNACLE-BOSS-UNLOCKED ARCHETYPE RACES (Equal power budget, specialized mechanics!) ===
  solarborn: {
    id: 'solarborn',
    name: 'Solarborn',
    title: 'Pinnacle Lineage · Vaelor’s Flame',
    lore: 'Tempered in the cracked sky-valves after felling Vaelor, their marrow amplifies Weapon Brands and furnace plate.',
    color: '#ff6b3d',
    unlockPinnacleBossId: 'pinnacle_vaelor',
    unlockHint: 'Defeat Pinnacle Boss: Vaelor, Warden of Wax & Rust',
    benefits: ['+16% Weapon Brand Power', '+18% Elemental Damage', '+18% Armor', '+18% Fire Resistance'],
    drawbacks: ['-16% Cold Resistance', '-8% Move Speed'],
    defaultSkin: '#d98657',
    defaultHair: '#ffe066',
    defaultEye: '#ffffff',
    defaultCloak: '#9a2a19',
    defaultDetail: 'eye_flame',
    traits: { ears: 'pointed', horns: 'solar', stature: 'tall', eyeGlow: true, auraColor: '#ff6b3d' },
    mods: { brandPowerPct: 16, elemDmgPct: 18, armorPct: 18, resFire: 18, resCold: -16, movePct: -8 }
  },
  prismwright: {
    id: 'prismwright',
    name: 'Prismwright',
    title: 'Pinnacle Lineage · Nyxara’s Shard',
    lore: 'Crystalline scholars awakened by defeating Nyxara; refracted precision pierces wards across bows, magic, and gunblades.',
    color: '#67e8f9',
    unlockPinnacleBossId: 'pinnacle_nyxara',
    unlockHint: 'Defeat Pinnacle Boss: Nyxara, Warden of Glass & Ink',
    benefits: ['+18% Energy Shield', '+16% Critical Chance', '+14% Elemental Penetration', '+16% Projectile Damage'],
    drawbacks: ['-12% Maximum Life', '-12% Armor'],
    defaultSkin: '#d0eef7',
    defaultHair: '#7fe0ff',
    defaultEye: '#ffffff',
    defaultCloak: '#1e4b6e',
    defaultDetail: 'astral_tats',
    traits: { ears: 'pointed', horns: 'prism', stature: 'lithe', eyeGlow: true, auraColor: '#67e8f9' },
    mods: { esPct: 18, critPct: 16, elemPen: 14, projPct: 16, lifePct: -12, armorPct: -12 }
  },
  hushweaver: {
    id: 'hushweaver',
    name: 'Hushweaver',
    title: 'Pinnacle Lineage · Malakor’s Silence',
    lore: 'Touched by the Quiet after overcoming Malakor, they weave potent Auras and serene Energy Shield barriers.',
    color: '#d946ef',
    unlockPinnacleBossId: 'pinnacle_malakor',
    unlockHint: 'Defeat Pinnacle Boss: Malakor, Echo of the Hush',
    benefits: ['+22% Energy Shield', '+16% Aura Effect', '+16% Skill Cooldown Recovery', '+20% Chaos Resistance'],
    drawbacks: ['-18% Flask Healing', '-12% Armor'],
    defaultSkin: '#b5a8d4',
    defaultHair: '#2b1847',
    defaultEye: '#f0abfc',
    defaultCloak: '#4a1d6e',
    defaultDetail: 'runes',
    traits: { ears: 'pointed', horns: 'halo', stature: 'lithe', eyeGlow: true, auraColor: '#d946ef' },
    mods: { esPct: 22, auraEffPct: 16, cdr: 16, resChaos: 20, flaskPct: -18, armorPct: -12 }
  },
  chronokin: {
    id: 'chronokin',
    name: 'Chronokin',
    title: 'Pinnacle Lineage · Aurelius’s Dial',
    lore: 'Heirs of the Wrights’ final clockwork echo; time bends gently around their reloads, dodges, and cooldowns.',
    color: '#fde047',
    unlockPinnacleBossId: 'pinnacle_aurelius',
    unlockHint: 'Defeat Pinnacle Boss: Aurelius, Prime Echo of the Keeper',
    benefits: ['+12% Attack Speed', '+16% Skill Cooldown Recovery', '+16% Dodge Recovery', '+14% Chamber & Reload Speed'],
    drawbacks: ['-12% Maximum Life', '-12% Chaos Resistance'],
    defaultSkin: '#ede0c7',
    defaultHair: '#f2c14e',
    defaultEye: '#7fe0ff',
    defaultCloak: '#6e521b',
    defaultDetail: 'halo',
    traits: { ears: 'normal', horns: 'halo', stature: 'normal', eyeGlow: true, auraColor: '#fde047' },
    mods: { hastePct: 12, cdr: 16, dodgeCdrPct: 16, chamberGainPct: 14, reloadSpeed: 14, lifePct: -12, resChaos: -12 }
  },
  hollowborn: {
    id: 'hollowborn',
    name: 'Hollowborn',
    title: 'Pinnacle Lineage · Vexarion’s Choir',
    lore: 'Vessels of sovereign soul-glass unlocked by felling Vexarion, accelerating spectral legions into relentless tempo.',
    color: '#c084fc',
    unlockPinnacleBossId: 'pinnacle_vexarion',
    unlockHint: 'Defeat Pinnacle Boss: Vexarion, Shepherd of the Hollow',
    benefits: ['+24% Minion Damage', '+18% Minion Attack Speed', '+14% Minion Crit Chance', '+18% Energy Shield'],
    drawbacks: ['-12% Armor', '-14% Fire Resistance'],
    defaultSkin: '#a5a1c4',
    defaultHair: '#e2e8f0',
    defaultEye: '#c084fc',
    defaultCloak: '#312054',
    defaultDetail: 'mask',
    traits: { ears: 'pointed', horns: 'hollow', stature: 'tall', eyeGlow: true, auraColor: '#c084fc' },
    mods: { minionDmgPct: 24, minionSpdPct: 18, minionCrit: 14, esPct: 18, armorPct: -12, resFire: -14 }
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
export type HudThemeId = 'harbor_brass' | 'cistern_glass' | 'ashen_iron' | 'thornmire' | 'relic_gold' | 'custom';
export type HudThemeMotif = 'rivets' | 'wave' | 'iron' | 'thorns' | 'relic';

export interface HudThemePreset {
  id: HudThemeId;
  name: string;
  tagline: string;
  // Core chrome palette tokens (full swap across canvas HUD, minimap, slots, and touch controls)
  panelFill: string;
  panelEdgeHi: string;
  panelEdgeLo: string;
  barLife: string;
  barES: string;
  barAccent: string;
  textPrimary: string;
  textMuted: string;
  slotEmpty: string;
  slotFilled: string;
  buttonFace: string;
  buttonEdge: string;
  motif: HudThemeMotif;
  // Shared menu & legacy-compatible aliases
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
  harbor_brass: {
    id: 'harbor_brass',
    name: 'Harbor Brass',
    tagline: 'Deep maritime navy · burnished brass · warm gold',
    panelFill: 'rgba(10, 22, 44, 0.86)',
    panelEdgeHi: '#e3aa42',
    panelEdgeLo: '#050b18',
    barLife: '#e54858',
    barES: '#5ad2f4',
    barAccent: '#ffd166',
    textPrimary: '#f2f6ff',
    textMuted: '#99b0d4',
    slotEmpty: 'rgba(7, 15, 30, 0.80)',
    slotFilled: 'rgba(24, 44, 76, 0.92)',
    buttonFace: 'rgba(13, 28, 54, 0.56)',
    buttonEdge: 'rgba(227, 170, 66, 0.86)',
    motif: 'rivets',
    bg: '#0c1628',
    panel: '#162540',
    panel2: '#101d33',
    line: '#a37832',
    gold: '#ffd166',
    fg: '#f2f6ff',
    dim: '#99b0d4',
    canvasBg: '#0a162c',
    canvasBorder: '#e3aa42',
    canvasAccent: '#ffd166',
    canvasHp: '#e54858',
    canvasEs: '#5ad2f4',
    canvasXp: '#ffd166',
    canvasText: '#f2f6ff'
  },
  cistern_glass: {
    id: 'cistern_glass',
    name: 'Cistern Glass',
    tagline: 'Translucent brine glass · ice-cyan rim · frosted aqua',
    panelFill: 'rgba(6, 36, 46, 0.80)',
    panelEdgeHi: '#59e8ff',
    panelEdgeLo: '#02151c',
    barLife: '#ff5e84',
    barES: '#b4f4ff',
    barAccent: '#6df5ff',
    textPrimary: '#e4fbff',
    textMuted: '#7ec4d6',
    slotEmpty: 'rgba(4, 24, 32, 0.76)',
    slotFilled: 'rgba(14, 62, 78, 0.88)',
    buttonFace: 'rgba(8, 44, 58, 0.50)',
    buttonEdge: 'rgba(89, 232, 255, 0.88)',
    motif: 'wave',
    bg: '#06202b',
    panel: '#0e3645',
    panel2: '#092a36',
    line: '#33a9c7',
    gold: '#6df5ff',
    fg: '#e4fbff',
    dim: '#7ec4d6',
    canvasBg: '#06242e',
    canvasBorder: '#59e8ff',
    canvasAccent: '#6df5ff',
    canvasHp: '#ff5e84',
    canvasEs: '#b4f4ff',
    canvasXp: '#38d9f8',
    canvasText: '#e4fbff'
  },
  ashen_iron: {
    id: 'ashen_iron',
    name: 'Ashen Iron',
    tagline: 'Bolted gunmetal steel · charcoal plate · forge ember',
    panelFill: 'rgba(28, 30, 35, 0.90)',
    panelEdgeHi: '#c2cad8',
    panelEdgeLo: '#0c0d10',
    barLife: '#f04438',
    barES: '#8db4d8',
    barAccent: '#ff7b29',
    textPrimary: '#f3f4f6',
    textMuted: '#a2a8b4',
    slotEmpty: 'rgba(18, 19, 23, 0.86)',
    slotFilled: 'rgba(46, 49, 58, 0.94)',
    buttonFace: 'rgba(34, 36, 42, 0.62)',
    buttonEdge: 'rgba(194, 202, 216, 0.84)',
    motif: 'iron',
    bg: '#181a1f',
    panel: '#282b33',
    panel2: '#202229',
    line: '#7d8696',
    gold: '#ff7b29',
    fg: '#f3f4f6',
    dim: '#a2a8b4',
    canvasBg: '#1c1e23',
    canvasBorder: '#c2cad8',
    canvasAccent: '#ff7b29',
    canvasHp: '#f04438',
    canvasEs: '#8db4d8',
    canvasXp: '#ff7b29',
    canvasText: '#f3f4f6'
  },
  thornmire: {
    id: 'thornmire',
    name: 'Thornmire',
    tagline: 'Bog emerald · weathered bone · venom chartreuse',
    panelFill: 'rgba(14, 34, 19, 0.88)',
    panelEdgeHi: '#dfd4a6',
    panelEdgeLo: '#061108',
    barLife: '#d63c65',
    barES: '#5ef2b5',
    barAccent: '#a6f23c',
    textPrimary: '#eef7e2',
    textMuted: '#99b88c',
    slotEmpty: 'rgba(9, 22, 12, 0.82)',
    slotFilled: 'rgba(27, 56, 32, 0.92)',
    buttonFace: 'rgba(18, 44, 24, 0.58)',
    buttonEdge: 'rgba(223, 212, 166, 0.84)',
    motif: 'thorns',
    bg: '#0e1f12',
    panel: '#1a3620',
    panel2: '#132a18',
    line: '#7b8a57',
    gold: '#a6f23c',
    fg: '#eef7e2',
    dim: '#99b88c',
    canvasBg: '#0e2213',
    canvasBorder: '#dfd4a6',
    canvasAccent: '#a6f23c',
    canvasHp: '#d63c65',
    canvasEs: '#5ef2b5',
    canvasXp: '#a6f23c',
    canvasText: '#eef7e2'
  },
  relic_gold: {
    id: 'relic_gold',
    name: 'Relic Gold',
    tagline: 'Imperial plum velvet · cathedral gold · rose filigree',
    panelFill: 'rgba(42, 14, 38, 0.88)',
    panelEdgeHi: '#ffd24c',
    panelEdgeLo: '#160514',
    barLife: '#ff3b6b',
    barES: '#d8a4ff',
    barAccent: '#ff9ef2',
    textPrimary: '#fff2e8',
    textMuted: '#d0a3c8',
    slotEmpty: 'rgba(28, 9, 26, 0.82)',
    slotFilled: 'rgba(68, 22, 60, 0.92)',
    buttonFace: 'rgba(52, 16, 46, 0.58)',
    buttonEdge: 'rgba(255, 210, 76, 0.90)',
    motif: 'relic',
    bg: '#240d21',
    panel: '#3b1636',
    panel2: '#2e112a',
    line: '#bd8a3c',
    gold: '#ffd24c',
    fg: '#fff2e8',
    dim: '#d0a3c8',
    canvasBg: '#2a0e26',
    canvasBorder: '#ffd24c',
    canvasAccent: '#ff9ef2',
    canvasHp: '#ff3b6b',
    canvasEs: '#d8a4ff',
    canvasXp: '#ff9ef2',
    canvasText: '#fff2e8'
  }
};

export const HUD_THEME_ORDER: Exclude<HudThemeId, 'custom'>[] = [
  'harbor_brass',
  'cistern_glass',
  'ashen_iron',
  'thornmire',
  'relic_gold'
];

export type AntiAliasMode = 'auto' | 'off' | '4x' | '8x' | '16x' | '32x';
export const ANTI_ALIAS_OPTIONS: AntiAliasMode[] = ['auto', 'off', '4x', '8x', '16x', '32x'];
export type PbrShadingMode = 'auto' | 'high' | 'balanced' | 'off';
export const PBR_SHADING_OPTIONS: PbrShadingMode[] = ['auto', 'high', 'balanced', 'off'];
export type QuestTrackerMode = 'compact' | 'mini' | 'hidden';
export const QUEST_TRACKER_OPTIONS: QuestTrackerMode[] = ['compact', 'mini', 'hidden'];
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
  showEndgameGuide: boolean;
  showDummyOverlay: boolean;
  sandboxPowerOverride: number | null;
  showKeybinds: boolean;
  padPrompts: PadPromptSetting;
  cursorSpeed: number;
  keyBindings: Record<string, string>;
  padBindings: Record<string, number>;
  touchLayout: Record<string, TouchControlOffset>;
  pixelSharp: boolean;
  antiAlias: AntiAliasMode;
  pbrShading: PbrShadingMode;
  questTrackerMode: QuestTrackerMode;
  graphicsPreset: GraphicsPreset;
  fpsCap: FpsCapOption;
  hudTheme: HudThemeId;
  hudAccent: string;
  hudBgAlpha: number;
  cameraZoom: number;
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
  showEndgameGuide: false,
  showDummyOverlay: true,
  sandboxPowerOverride: null,
  showKeybinds: true,
  padPrompts: 'auto',
  cursorSpeed: 1.0,
  keyBindings: { ...DEFAULT_KEY_BINDINGS },
  padBindings: { ...DEFAULT_PAD_BINDINGS },
  touchLayout: {},
  pixelSharp: false,
  antiAlias: 'auto',
  pbrShading: 'auto',
  questTrackerMode: 'compact',
  graphicsPreset: detectDefaultGraphicsPreset(),
  fpsCap: 0,
  hudTheme: 'harbor_brass',
  hudAccent: '#ffd166',
  hudBgAlpha: 0.90,
  cameraZoom: 1.0
};

const LEGACY_HUD_THEME_MAP: Record<string, Exclude<HudThemeId, 'custom'>> = {
  cistern: 'harbor_brass',
  obsidian: 'cistern_glass',
  crimson: 'ashen_iron',
  emerald: 'thornmire',
  amethyst: 'relic_gold',
  gilded: 'relic_gold'
};

export function resolveHudPalette(s: GameSettings): HudThemePreset {
  const mappedId =
    s.hudTheme && s.hudTheme !== 'custom'
      ? (s.hudTheme in HUD_THEMES ? (s.hudTheme as Exclude<HudThemeId, 'custom'>) : LEGACY_HUD_THEME_MAP[s.hudTheme])
      : undefined;
  const base = mappedId && HUD_THEMES[mappedId] ? HUD_THEMES[mappedId] : HUD_THEMES.harbor_brass;
  if (s.hudTheme === 'custom' && /^#[0-9a-fA-F]{6}$/.test(s.hudAccent || '')) {
    return {
      ...base,
      id: 'custom',
      name: 'Custom Accent',
      panelEdgeHi: s.hudAccent,
      barAccent: s.hudAccent,
      buttonEdge: s.hudAccent,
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
    const rawTheme = typeof p.hudTheme === 'string' ? p.hudTheme : '';
    const validTheme: HudThemeId =
      rawTheme === 'custom'
        ? 'custom'
        : rawTheme in HUD_THEMES
          ? (rawTheme as HudThemeId)
          : rawTheme in LEGACY_HUD_THEME_MAP
            ? LEGACY_HUD_THEME_MAP[rawTheme]
            : 'harbor_brass';
    const validAccent =
      typeof p.hudAccent === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.hudAccent)
        ? p.hudAccent
        : DEFAULT_SETTINGS.hudAccent;
    const validAA: AntiAliasMode = ANTI_ALIAS_OPTIONS.includes(p.antiAlias as AntiAliasMode)
      ? (p.antiAlias as AntiAliasMode)
      : 'auto';
    const validPbr: PbrShadingMode = PBR_SHADING_OPTIONS.includes(p.pbrShading as PbrShadingMode)
      ? (p.pbrShading as PbrShadingMode)
      : 'auto';
    const validQuestTracker: QuestTrackerMode = QUEST_TRACKER_OPTIONS.includes(p.questTrackerMode as QuestTrackerMode)
      ? (p.questTrackerMode as QuestTrackerMode)
      : 'compact';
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
      showEndgameGuide: Boolean(p.showEndgameGuide),
      showDummyOverlay: p.showDummyOverlay !== false,
      sandboxPowerOverride:
        typeof p.sandboxPowerOverride === 'number' && Number.isFinite(p.sandboxPowerOverride) && p.sandboxPowerOverride >= 100
          ? Math.round(p.sandboxPowerOverride)
          : null,
      showKeybinds: p.showKeybinds !== false,
      padPrompts: validPadPrompts,
      cursorSpeed: typeof p.cursorSpeed === 'number' && Number.isFinite(p.cursorSpeed) ? Math.max(0.4, Math.min(2.2, p.cursorSpeed)) : 1.0,
      keyBindings,
      padBindings,
      touchLayout,
      pixelSharp: validAA === 'off',
      antiAlias: validAA,
      pbrShading: validPbr,
      questTrackerMode: validQuestTracker,
      graphicsPreset: p.graphicsPreset === 'low' || p.graphicsPreset === 'high' ? p.graphicsPreset : detectDefaultGraphicsPreset(),
      fpsCap: validFps,
      hudTheme: validTheme,
      hudAccent: validAccent,
      hudBgAlpha: typeof p.hudBgAlpha === 'number' ? Math.max(0.55, Math.min(0.98, p.hudBgAlpha)) : DEFAULT_SETTINGS.hudBgAlpha,
      cameraZoom: typeof p.cameraZoom === 'number' && Number.isFinite(p.cameraZoom) ? Math.max(0.62, Math.min(1.15, p.cameraZoom)) : 1.0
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
