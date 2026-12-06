import type { ElementType } from './enemyDefs';
import type { RegionId } from './campaignRegions';
import { RAINS, type RainId } from './sevenRains';

/* ============================================================================
   1. PINNACLE / OVERFLOW BOSS KEYS (EXTREMELY RARE DROPS)
   ============================================================================ */

export interface PinnacleKeyDef {
  id: string;
  bossId: string;
  name: string;
  color: string;
  accent: string;
  desc: string;
  cinematicSubtitle: string;
  svg: string;
}

export const PINNACLE_KEYS: Record<string, PinnacleKeyDef> = {
  key_vaelor: {
    id: 'key_vaelor',
    bossId: 'pinnacle_vaelor',
    name: 'Wick-Seal Valve Key',
    color: '#ff6b3d',
    accent: '#ffe066',
    desc: 'Unlocks the Overflow Crucible to Vaelor, Warden of Wax & Rust.',
    cinematicSubtitle: 'THE OVERFLOW VALVE IGNITES',
    svg: '<circle cx="8" cy="12" r="4.5" fill="none" stroke="#ff6b3d" stroke-width="2.2"/><circle cx="8" cy="12" r="1.8" fill="#ffe066"/><path d="M12.5 12H21M17 12V16M20 12V15.5" stroke="#ff6b3d" stroke-width="2.2" stroke-linecap="round"/><path d="M5 7L8 4L11 7" fill="none" stroke="#ffe066" stroke-width="1.4"/>'
  },
  key_nyxara: {
    id: 'key_nyxara',
    bossId: 'pinnacle_nyxara',
    name: 'Shatter-Prism Lens Key',
    color: '#7fe0ff',
    accent: '#c084fc',
    desc: 'Unlocks the Refracted Veil to Nyxara, Warden of Glass & Ink.',
    cinematicSubtitle: 'THE GLASS CISTERN FRACTURES',
    svg: '<polygon points="8,6.5 12.5,12 8,17.5 3.5,12" fill="none" stroke="#7fe0ff" stroke-width="2"/><polygon points="8,9 10.2,12 8,15 5.8,12" fill="#c084fc"/><path d="M12.5 12H21.5M16.5 12V15.5M19.5 12V16.5" stroke="#7fe0ff" stroke-width="2" stroke-linecap="round"/>'
  },
  key_malakor: {
    id: 'key_malakor',
    bossId: 'pinnacle_malakor',
    name: 'Hush-Choir Tuning Key',
    color: '#e056fd',
    accent: '#7fe0ff',
    desc: 'Unlocks the Silent Cistern of Malakor, Echo of the Unmaking.',
    cinematicSubtitle: 'ALL SOUND DROWNS IN THE HUSH',
    svg: '<circle cx="8" cy="12" r="4.8" fill="#231238" stroke="#e056fd" stroke-width="2"/><path d="M5.5 9.5L10.5 14.5M10.5 9.5L5.5 14.5" stroke="#7fe0ff" stroke-width="1.4"/><path d="M12.8 12H21.5M16 12V16M19 12V14.5M21 12V16.5" stroke="#e056fd" stroke-width="2" stroke-linecap="round"/>'
  },
  key_aurelius: {
    id: 'key_aurelius',
    bossId: 'pinnacle_aurelius',
    name: 'Last Wright’s Cistern Key',
    color: '#ffe066',
    accent: '#7fe0ff',
    desc: 'Unlocks the Sky-Spillway to Aurelius, Prime Echo of the Keeper.',
    cinematicSubtitle: 'THE SKY CISTERN OPENS WIDE',
    svg: '<circle cx="8" cy="12" r="4.8" fill="#1b2030" stroke="#ffe066" stroke-width="2"/><path d="M8 12V8.8M8 12L10.6 13.4" stroke="#7fe0ff" stroke-width="1.5" stroke-linecap="round"/><path d="M12.8 12H21.5M17.2 12V16.2M20.2 12V15" stroke="#ffe066" stroke-width="2.2" stroke-linecap="round"/>'
  },
  key_vexarion: {
    id: 'key_vexarion',
    bossId: 'pinnacle_vexarion',
    name: 'Hollowbell Chime Key',
    color: '#9bf2ea',
    accent: '#c084fc',
    desc: 'Unlocks the Ossuary Spire to Vexarion, Shepherd of the Hollow (5% Pinnacle Sceptre drop).',
    cinematicSubtitle: 'THE HOLLOW BELL SUMMONS ITS FLOCK',
    svg: '<path d="M5 14C5 9 7 7 8 7C9 7 11 9 11 14H5Z" fill="#231838" stroke="#9bf2ea" stroke-width="1.8"/><circle cx="8" cy="15.5" r="1.4" fill="#c084fc"/><path d="M11.5 12H21.5M16 12V16M19.5 12V15.5" stroke="#9bf2ea" stroke-width="2.1" stroke-linecap="round"/>'
  }
};

export const PINNACLE_KEY_IDS = Object.keys(PINNACLE_KEYS);

export const PINNACLE_KEY_BY_BOSS: Record<string, PinnacleKeyDef> = Object.values(PINNACLE_KEYS).reduce(
  (acc, k) => {
    acc[k.bossId] = k;
    return acc;
  },
  {} as Record<string, PinnacleKeyDef>
);

export function pinnacleKeySVG(keyId: string, px = 24): string {
  const k = PINNACLE_KEYS[keyId] || PINNACLE_KEYS.key_vaelor;
  return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" style="display:block;pointer-events:none">${k.svg}</svg>`;
}

/* ============================================================================
   2. HARDER MAPS FOR BETTER LOOT (STACKABLE MAP MODIFIERS + FORECAST RAINS)
   ============================================================================ */

export interface MapModDef {
  id: string;
  name: string;
  color: string;
  penaltyText: string;
  rewardText: string;
  enemyHpPct: number;
  enemyDmgPct: number;
  enemySpdPct: number;
  packSizePct: number;
  trapMult: number;
  extraEnemyMods: number;
  healPenaltyPct: number;
  // Rewards
  rarityBonus: number;
  craftBonus: number;
  setDropBonus: number;
  keyDropBonus: number;
  xpBonus: number;
  goldBonus: number;
}

export const MAP_MODS: MapModDef[] = [
  {
    id: 'mod_brutal',
    name: 'Brutal Titanblood',
    color: '#ff5d6c',
    penaltyText: 'Enemies have +65% Life & +30% Damage',
    rewardText: '+45% Item Rarity · +35% Craft Orbs · +2% Overflow Key Chance',
    enemyHpPct: 65,
    enemyDmgPct: 30,
    enemySpdPct: 0,
    packSizePct: 0,
    trapMult: 0,
    extraEnemyMods: 0,
    healPenaltyPct: 0,
    rarityBonus: 45,
    craftBonus: 35,
    setDropBonus: 15,
    keyDropBonus: 2.0,
    xpBonus: 20,
    goldBonus: 25
  },
  {
    id: 'mod_frenzy',
    name: 'Swarming Frenzy',
    color: '#ff9a47',
    penaltyText: 'Enemies move & strike +24% faster · +45% larger packs',
    rewardText: '+40% Loot Drops · +35% XP · +1.5% Overflow Key Chance',
    enemyHpPct: 20,
    enemyDmgPct: 12,
    enemySpdPct: 24,
    packSizePct: 45,
    trapMult: 0,
    extraEnemyMods: 0,
    healPenaltyPct: 0,
    rarityBonus: 40,
    craftBonus: 30,
    setDropBonus: 15,
    keyDropBonus: 1.5,
    xpBonus: 35,
    goldBonus: 30
  },
  {
    id: 'mod_cataclysm',
    name: 'Elemental & Chaos Surge',
    color: '#e056fd',
    penaltyText: 'Enemies deal +40% Extra Elemental/Chaos Damage',
    rewardText: '+55% Set Piece Drops · +45% Craft Orbs · +2% Key Chance',
    enemyHpPct: 30,
    enemyDmgPct: 40,
    enemySpdPct: 8,
    packSizePct: 0,
    trapMult: 0.25,
    extraEnemyMods: 0,
    healPenaltyPct: 0,
    rarityBonus: 45,
    craftBonus: 45,
    setDropBonus: 55,
    keyDropBonus: 2.0,
    xpBonus: 25,
    goldBonus: 30
  },
  {
    id: 'mod_traps',
    name: 'Treacherous Gauntlet',
    color: '#ffe066',
    penaltyText: 'Double Lava, Dart Traps, Poison Brambles & faster cycles',
    rewardText: '+55% Gold · +45% Item Rarity · +40% Craft Orbs',
    enemyHpPct: 15,
    enemyDmgPct: 15,
    enemySpdPct: 0,
    packSizePct: 15,
    trapMult: 1.0,
    extraEnemyMods: 0,
    healPenaltyPct: 0,
    rarityBonus: 45,
    craftBonus: 40,
    setDropBonus: 20,
    keyDropBonus: 1.5,
    xpBonus: 20,
    goldBonus: 55
  },
  {
    id: 'mod_cursed',
    name: 'Cursed Conclave',
    color: '#c084fc',
    penaltyText: 'All Magic/Rare foes & Bosses gain +1 extra Cursed Modifier',
    rewardText: '+60% Item Rarity · +50% Craft Orbs · +2.5% Key Chance',
    enemyHpPct: 45,
    enemyDmgPct: 22,
    enemySpdPct: 10,
    packSizePct: 10,
    trapMult: 0,
    extraEnemyMods: 1,
    healPenaltyPct: 0,
    rarityBonus: 60,
    craftBonus: 50,
    setDropBonus: 35,
    keyDropBonus: 2.5,
    xpBonus: 30,
    goldBonus: 35
  },
  {
    id: 'mod_drought',
    name: 'Sanguine Drought',
    color: '#ff6b81',
    penaltyText: '-30% Flask Healing & Life Regen inside the run',
    rewardText: '+75% Item Rarity · +60% Set Piece Drops · +3% Key Chance',
    enemyHpPct: 25,
    enemyDmgPct: 20,
    enemySpdPct: 0,
    packSizePct: 0,
    trapMult: 0.25,
    extraEnemyMods: 0,
    healPenaltyPct: 30,
    rarityBonus: 75,
    craftBonus: 55,
    setDropBonus: 60,
    keyDropBonus: 3.0,
    xpBonus: 35,
    goldBonus: 40
  }
];

export const MAP_MOD_BY_ID: Record<string, MapModDef> = MAP_MODS.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<string, MapModDef>
);

export interface AggregatedMapMods {
  count: number;
  rainCount: number;
  rains: RainId[];
  enemyHpMult: number;
  enemyDmgMult: number;
  enemySpdMult: number;
  packSizeMult: number;
  trapMult: number;
  extraEnemyMods: number;
  healMult: number;
  rarityBonus: number;
  craftBonus: number;
  setDropBonus: number;
  keyDropBonus: number;
  xpBonus: number;
  goldBonus: number;
}

export function aggregateMapMods(ids: string[] | undefined, forecastRains?: RainId[], awningTier = 1): AggregatedMapMods {
  const out: AggregatedMapMods = {
    count: 0,
    rainCount: 0,
    rains: [],
    enemyHpMult: 1,
    enemyDmgMult: 1,
    enemySpdMult: 1,
    packSizeMult: 1,
    trapMult: 1,
    extraEnemyMods: 0,
    healMult: 1,
    rarityBonus: 0,
    craftBonus: 0,
    setDropBonus: 0,
    keyDropBonus: 0,
    xpBonus: 0,
    goldBonus: 0
  };
  let hpPct = 0,
    dmgPct = 0,
    spdPct = 0,
    packPct = 0,
    healPen = 0;

  if (Array.isArray(ids)) {
    ids.forEach((id) => {
      const m = MAP_MOD_BY_ID[id];
      if (!m) return;
      out.count++;
      hpPct += m.enemyHpPct;
      dmgPct += m.enemyDmgPct;
      spdPct += m.enemySpdPct;
      packPct += m.packSizePct;
      out.trapMult += m.trapMult;
      out.extraEnemyMods += m.extraEnemyMods;
      healPen += m.healPenaltyPct;
      out.rarityBonus += m.rarityBonus;
      out.craftBonus += m.craftBonus;
      out.setDropBonus += m.setDropBonus;
      out.keyDropBonus += m.keyDropBonus;
      out.xpBonus += m.xpBonus;
      out.goldBonus += m.goldBonus;
    });
  }

  if (Array.isArray(forecastRains) && forecastRains.length) {
    const uniq = Array.from(new Set(forecastRains.filter((r) => !!RAINS[r]))).slice(0, Math.max(1, Math.min(3, awningTier)));
    out.rains = uniq;
    out.rainCount = uniq.length;
    uniq.forEach((rid) => {
      const r = RAINS[rid];
      out.count++;
      hpPct += r.enemyHpPct;
      dmgPct += r.enemyDmgPct;
      spdPct += r.enemySpdPct;
      packPct += r.packSizePct;
      out.trapMult += r.trapMult;
      out.extraEnemyMods += r.extraMods;
      if (rid === 'clear') healPen += 28;
      out.rarityBonus += r.rarityBonus;
      out.craftBonus += r.craftBonus;
      out.setDropBonus += r.setBonus;
      out.keyDropBonus += r.keyBonus;
      out.xpBonus += 25;
      out.goldBonus += 30;
    });
    // Awning Tier synergy bonus when stacking Rains
    if (awningTier >= 2 && uniq.length >= 2) {
      out.setDropBonus += awningTier >= 3 ? 30 : 15;
      out.rarityBonus += awningTier >= 3 ? 30 : 15;
      out.keyDropBonus += awningTier >= 3 ? 1.5 : 0.75;
    }
  }

  out.enemyHpMult = 1 + hpPct / 100;
  out.enemyDmgMult = 1 + dmgPct / 100;
  out.enemySpdMult = 1 + spdPct / 100;
  out.packSizeMult = 1 + packPct / 100;
  out.healMult = Math.max(0.35, 1 - healPen / 100);
  return out;
}

/* ============================================================================
   3. ENDLESS FLOORS ("THE ABYSSAL SPIRE")
   ============================================================================ */

export interface EndlessFloorInfo {
  floor: number;
  isBossFloor: boolean;
  region: RegionId;
  hpMult: number;
  dmgMult: number;
  spdMult: number;
  lootMult: number;
  keyDropChance: number; // Boss floor Pinnacle Key chance
  setDropChance: number;
  trapMult: number;
}

const ENDLESS_ROTATION: RegionId[] = [
  'whisperwood',
  'moss_crypt',
  'sunken_aqueduct',
  'thornmire',
  'obsidian_vault',
  'elder_sanctum',
  'ashen_citadel'
];

export function endlessFloorScaling(floor: number): EndlessFloorInfo {
  const f = Math.max(1, Math.floor(floor || 1));
  const isBossFloor = f % 5 === 0;
  const region = ENDLESS_ROTATION[(f - 1) % ENDLESS_ROTATION.length];
  return {
    floor: f,
    isBossFloor,
    region,
    hpMult: Math.pow(1.16, f - 1),
    dmgMult: Math.pow(1.09, f - 1),
    spdMult: Math.min(1.55, 1 + (f - 1) * 0.018),
    lootMult: 1 + (f - 1) * 0.14,
    keyDropChance: Math.min(0.28, 0.045 + f * 0.008),
    setDropChance: isBossFloor ? 1.0 : Math.min(0.45, 0.12 + f * 0.015),
    trapMult: Math.min(2.4, 1 + Math.floor(f / 4) * 0.25)
  };
}

/* ============================================================================
   4. UNIQUE ENVIRONMENTAL ASPECTS PER MAP & ROOM
   Moving platforms, Lava flows, Poisonous bushes, Dart traps,
   Frost patches, Updraft vents, and Arcane Shock Pylons
   ============================================================================ */

export type RoomHazardKind =
  | 'lava_pool'
  | 'magma_geyser'
  | 'poison_bush'
  | 'dart_trap'
  | 'shock_pylon'
  | 'updraft_vent'
  | 'frost_patch'
  | 'falling_shard';

export interface RoomEnvObject {
  kind: RoomHazardKind;
  x: number;
  y: number;
  w: number;
  h: number;
  dir?: -1 | 1;
  isWall?: boolean;
  wallSide?: 'left' | 'right'; // 'left' = grows from a wall on its left (spikes face right); 'right' = grows from a wall on its right (spikes face left)
  baseY?: number; // For falling_shard ceiling anchor
  dropY?: number; // Current falling Y
  dropVy?: number; // Current falling velocity
  cd: number;
  maxCd: number;
  activeT: number;
  elem: ElementType;
  phase: number;
}

function rInt(a: number, b: number) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

export function generateRoomEnvironment(
  regionId: RegionId,
  WW: number,
  curFloor: number,
  PLATS: any[],
  SOLIDS: any[],
  trapMult = 1
): RoomEnvObject[] {
  const env: RoomEnvObject[] = [];
  const scale = Math.max(0.85, Math.min(2.6, trapMult || 1));

  // 1. Moving Platforms (smooth horizontal or vertical motion that carries the hero)
  const moveChance =
    regionId === 'sunken_aqueduct' || regionId === 'obsidian_vault' || regionId === 'elder_sanctum'
      ? 0.48
      : 0.3;
  let movedCount = 0;
  const maxMoving = Math.round(4 * scale);
  PLATS.forEach((p, idx) => {
    if (movedCount >= maxMoving || idx === 0) return;
    if (p.w <= 175 && Math.random() < moveChance) {
      const vertical = p.tier === 'mid' && Math.random() < 0.46;
      p.moving = true;
      p.baseX = p.x;
      p.baseY = p.y;
      p.moveAxis = vertical ? 'y' : 'x';
      p.moveAmp = vertical ? rInt(34, 56) : rInt(54, 96);
      p.moveSpd = (vertical ? 1.15 : 1.08) * (0.85 + Math.random() * 0.35);
      p.movePhase = Math.random() * Math.PI * 2;
      p.dx = 0;
      p.dy = 0;
      movedCount++;
    }
  });

  // Helper to ensure floor hazards don't overlap spawn edges, solid terrain blocks, or existing floor hazards
  const overlapsSolidAtFloor = (x: number, w: number) => {
    for (let i = 0; i < SOLIDS.length; i++) {
      const b = SOLIDS[i];
      if (x + w + 4 > b.x && x - 4 < b.x + b.w && curFloor > b.y + 2 && curFloor - 26 < b.y + b.h) {
        return true;
      }
    }
    return false;
  };
  const overlapsEnvRect = (x: number, y: number, w: number, h: number, pad = 6) => {
    for (let i = 0; i < env.length; i++) {
      const e = env[i];
      if (x + w + pad > e.x && x - pad < e.x + e.w && y + h + pad > e.y && y - pad < e.y + e.h) {
        return true;
      }
    }
    return false;
  };
  const safeX = (minX: number, maxX: number, w = 36) => {
    const lo = Math.max(150, minX);
    const hi = Math.max(lo + 20, Math.min(WW - 170 - w, maxX));
    for (let tries = 0; tries < 18; tries++) {
      const cand = rInt(lo, hi);
      if (!overlapsSolidAtFloor(cand, w) && !overlapsEnvRect(cand, curFloor - 18, w, 18, 8)) return cand;
    }
    for (let cx = lo; cx <= hi; cx += 22) {
      if (!overlapsSolidAtFloor(cx, w) && !overlapsEnvRect(cx, curFloor - 18, w, 18, 4)) return cx;
    }
    for (let cx = lo; cx <= hi; cx += 22) {
      if (!overlapsSolidAtFloor(cx, w)) return cx;
    }
    return -1;
  };

  // Helper: Spawn variable-length floor/platform AND wall-growing Green Spike Mats (poison_bush)
  const spawnGreenSpikeMats = (floorCount: number, wallCount: number, elem: ElementType) => {
    // 2a. Floor & Platform Green Spike Mats with dramatic length variety (short clumps, medium mats, long creeping carpets)
    for (let i = 0; i < floorCount; i++) {
      const lenRoll = Math.random();
      const targetW = lenRoll < 0.3 ? rInt(24, 42) : lenRoll < 0.72 ? rInt(48, 84) : rInt(92, 146);
      const onPlat = PLATS.length > 1 && Math.random() < 0.48;
      if (onPlat) {
        const eligiblePlats = PLATS.filter((pl) => !pl.moving && pl.w >= 58);
        if (eligiblePlats.length) {
          const pl = eligiblePlats[rInt(0, eligiblePlats.length - 1)];
          // Leave landing space on platform edges while still varying length widely
          const maxFit = Math.max(24, Math.floor(pl.w * 0.68));
          const bw = Math.min(targetW, maxFit);
          const bx = Math.round(pl.x + rInt(10, Math.max(11, Math.floor(pl.w - bw - 10))));
          if (!overlapsEnvRect(bx, pl.y - 15, bw, 15, 6)) {
            env.push({
              kind: 'poison_bush',
              x: bx,
              y: pl.y - 14,
              w: bw,
              h: 14,
              isWall: false,
              cd: 0.7 + Math.random() * 2.1,
              maxCd: Math.max(1.7, 3.0 / Math.sqrt(scale)),
              activeT: 0,
              elem,
              phase: Math.random() * 6.28
            });
            continue;
          }
        }
      }
      const fx = safeX(170, WW - 180 - targetW, targetW);
      if (fx >= 0) {
        env.push({
          kind: 'poison_bush',
          x: fx,
          y: curFloor - 15,
          w: targetW,
          h: 15,
          isWall: false,
          cd: 0.8 + Math.random() * 2.1,
          maxCd: Math.max(1.8, 3.2 / Math.sqrt(scale)),
          activeT: 0,
          elem,
          phase: Math.random() * 6.28
        });
      }
    }

    // 2b. Vertical Wall-Growing Green Spike Mats on SOLIDS faces & room perimeter walls!
    const wallCandidates: { x: number; y: number; h: number; wallSide: 'left' | 'right' }[] = [];
    SOLIDS.forEach((b) => {
      if (b.h < 42) return;
      // Left-facing exterior of solid (wall is on mat's right -> wallSide: 'right', spikes point left)
      if (b.x > 130 && b.x < WW - 130) {
        const mh = Math.min(b.h - 10, rInt(34, 110));
        const my = Math.round(b.y + rInt(4, Math.max(5, Math.floor(b.h - mh - 4))));
        wallCandidates.push({ x: b.x - 13, y: my, h: mh, wallSide: 'right' });
      }
      // Right-facing exterior of solid (wall is on mat's left -> wallSide: 'left', spikes point right)
      if (b.x + b.w > 130 && b.x + b.w < WW - 130) {
        const mh = Math.min(b.h - 10, rInt(34, 110));
        const my = Math.round(b.y + rInt(4, Math.max(5, Math.floor(b.h - mh - 4))));
        wallCandidates.push({ x: b.x + b.w, y: my, h: mh, wallSide: 'left' });
      }
    });
    // Also allow elevated creeping wall-briar mats on left/right chamber outer walls (well above entry doorways!)
    if (curFloor > 170) {
      const h1 = rInt(46, 116);
      wallCandidates.push({ x: 6, y: Math.max(38, curFloor - 115 - h1), h: h1, wallSide: 'left' });
      const h2 = rInt(46, 116);
      wallCandidates.push({ x: WW - 19, y: Math.max(38, curFloor - 115 - h2), h: h2, wallSide: 'right' });
    }
    // Shuffle candidates & place up to wallCount non-overlapping vertical spike mats
    for (let i = wallCandidates.length - 1; i > 0; i--) {
      const j = rInt(0, i);
      const tmp = wallCandidates[i];
      wallCandidates[i] = wallCandidates[j];
      wallCandidates[j] = tmp;
    }
    let wallPlaced = 0;
    for (let i = 0; i < wallCandidates.length && wallPlaced < wallCount; i++) {
      const c = wallCandidates[i];
      if (overlapsEnvRect(c.x, c.y, 13, c.h, 6)) continue;
      // Ensure the mat doesn't sit inside another solid block
      let insideSolid = false;
      for (let si = 0; si < SOLIDS.length; si++) {
        const s = SOLIDS[si];
        if (c.x + 11 > s.x && c.x + 2 < s.x + s.w && c.y + c.h - 2 > s.y && c.y + 2 < s.y + s.h) {
          insideSolid = true;
          break;
        }
      }
      if (insideSolid) continue;
      env.push({
        kind: 'poison_bush',
        x: c.x,
        y: c.y,
        w: 13,
        h: c.h,
        isWall: true,
        wallSide: c.wallSide,
        cd: 1.0 + Math.random() * 2.2,
        maxCd: Math.max(2.0, 3.4 / Math.sqrt(scale)),
        activeT: 0,
        elem,
        phase: Math.random() * 6.28
      });
      wallPlaced++;
    }
  };

  // Helper: Spawn Hanging / Falling Ceiling Shards (salt spires, glass prisms, icicles, obsidian spikes)
  const spawnFallingShards = (count: number, elem: ElementType) => {
    const segW = (WW - 360) / Math.max(1, count);
    for (let i = 0; i < count; i++) {
      const sx = Math.round(180 + i * segW + rInt(16, Math.max(18, Math.floor(segW - 24))));
      const baseY = rInt(20, 44);
      env.push({
        kind: 'falling_shard',
        x: sx,
        y: baseY,
        baseY,
        dropY: baseY,
        dropVy: 0,
        w: 14,
        h: 22,
        cd: 0, // 0 = armed on ceiling, >0 = telegraph/respawn timer
        maxCd: Math.max(2.4, 3.8 / Math.sqrt(scale)),
        activeT: 0, // 0 = idle hanging, >0 = telegraph shaking (0..0.48), <0 = falling!
        elem,
        phase: Math.random() * 6.28
      });
    }
  };

  // 2. Region-specific Environmental Hazards & Features (richer density & variety across ALL 7 biomes!)
  if (regionId === 'ashen_citadel' || regionId === 'obsidian_vault') {
    // Lava Flows along floor trenches
    const lavaCnt = Math.round((regionId === 'ashen_citadel' ? 5 : 4) * scale);
    for (let i = 0; i < lavaCnt; i++) {
      const segW = (WW - 340) / Math.max(1, lavaCnt);
      const lw = rInt(68, 132);
      const segStart = Math.round(170 + i * segW);
      const lx = safeX(segStart, Math.round(segStart + segW - lw), lw);
      if (lx < 0) continue;
      env.push({
        kind: 'lava_pool',
        x: lx,
        y: curFloor - 6,
        w: lw,
        h: 8,
        cd: 0,
        maxCd: 0,
        activeT: 1,
        elem: 'fire',
        phase: Math.random() * 6.28
      });
    }
    // Periodic Erupting Magma Geysers
    const geyCnt = Math.round((regionId === 'ashen_citadel' ? 4 : 3) * scale);
    for (let i = 0; i < geyCnt; i++) {
      const gx = safeX(200, WW - 210, 24);
      if (gx < 0) continue;
      env.push({
        kind: 'magma_geyser',
        x: gx,
        y: curFloor,
        w: 22,
        h: rInt(92, 120),
        cd: 1.4 + Math.random() * 2.2,
        maxCd: Math.max(1.8, 3.2 / Math.sqrt(scale)),
        activeT: 0,
        elem: 'fire',
        phase: Math.random() * 6.28
      });
    }
    // Scorched Rust/Obsidian Falling Spires + Updraft Thermal Vents
    spawnFallingShards(Math.round(3 * scale), 'fire');
    const thermCnt = Math.round(2 * scale);
    for (let i = 0; i < thermCnt; i++) {
      const vx = safeX(210, WW - 210, 28);
      if (vx >= 0) {
        env.push({
          kind: 'updraft_vent',
          x: vx,
          y: curFloor - 125,
          w: 28,
          h: 125,
          cd: 0,
          maxCd: 0,
          activeT: 1,
          elem: 'fire',
          phase: Math.random() * 6.28
        });
      }
    }
  }

  if (regionId === 'whisperwood' || regionId === 'thornmire') {
    // Rich Variable-Length Floor/Platform + Wall-Growing Green Spike Mats!
    const floorBriars = Math.round((regionId === 'thornmire' ? 7 : 5) * scale);
    const wallBriars = Math.round((regionId === 'thornmire' ? 5 : 4) * scale);
    spawnGreenSpikeMats(floorBriars, wallBriars, regionId === 'thornmire' ? 'chaos' : 'void');
    // Hanging Calcified Salt Spires / Wax Stalactites
    spawnFallingShards(Math.round(3 * scale), regionId === 'thornmire' ? 'fire' : 'phys');
  }

  if (regionId === 'moss_crypt' || regionId === 'sunken_aqueduct') {
    // Creeping Moss/Glass-Briar Green Spike Mats (both variable-length floor & wall mats!)
    spawnGreenSpikeMats(Math.round(3 * scale), Math.round(3 * scale), regionId === 'moss_crypt' ? 'void' : 'cold');
    // Falling Prism Glass Shards / Drowned Archive Icicles
    spawnFallingShards(Math.round(4 * scale), regionId === 'moss_crypt' ? 'light' : 'cold');
  }

  if (
    regionId === 'moss_crypt' ||
    regionId === 'obsidian_vault' ||
    regionId === 'elder_sanctum' ||
    regionId === 'ashen_citadel' ||
    regionId === 'thornmire'
  ) {
    // Wall & Pillar Dart Traps
    const dartCnt = Math.round((regionId === 'moss_crypt' ? 6 : regionId === 'thornmire' ? 3 : 4) * scale);
    let placed = 0;
    SOLIDS.forEach((b) => {
      if (placed >= dartCnt || b.h < 34) return;
      const dir: -1 | 1 = Math.random() < 0.5 ? 1 : -1;
      const dx = dir > 0 ? b.x + b.w : b.x - 10;
      const dy = Math.min(curFloor - 20, Math.round(b.y + b.h * 0.52));
      if (overlapsEnvRect(dx, dy, 10, 12, 4)) return;
      env.push({
        kind: 'dart_trap',
        x: dx,
        y: dy,
        w: 10,
        h: 12,
        dir,
        cd: 1.0 + Math.random() * 1.8,
        maxCd: Math.max(1.4, 2.6 / Math.sqrt(scale)),
        activeT: 0,
        elem: regionId === 'elder_sanctum' ? 'void' : regionId === 'ashen_citadel' ? 'fire' : 'phys',
        phase: Math.random() * 6.28
      });
      placed++;
    });
    while (placed < dartCnt) {
      const dir: -1 | 1 = placed % 2 === 0 ? -1 : 1;
      const dx = safeX(230, WW - 230, 14);
      if (dx < 0) break;
      env.push({
        kind: 'dart_trap',
        x: dx,
        y: curFloor - 20,
        w: 12,
        h: 20,
        dir,
        cd: 1.1 + Math.random() * 1.8,
        maxCd: Math.max(1.5, 2.7 / Math.sqrt(scale)),
        activeT: 0,
        elem: regionId === 'elder_sanctum' ? 'void' : 'phys',
        phase: Math.random() * 6.28
      });
      placed++;
    }
  }

  if (regionId === 'sunken_aqueduct') {
    // Surging Water Updraft Vents + Icy Frost Patches
    const ventCnt = Math.round(4 * scale);
    for (let i = 0; i < ventCnt; i++) {
      const vx = safeX(190, WW - 190, 28);
      if (vx < 0) continue;
      env.push({
        kind: 'updraft_vent',
        x: vx,
        y: curFloor - 120,
        w: 28,
        h: 120,
        cd: 0,
        maxCd: 0,
        activeT: 1,
        elem: 'cold',
        phase: Math.random() * 6.28
      });
    }
    const frostCnt = Math.round(5 * scale);
    for (let i = 0; i < frostCnt; i++) {
      const fw = rInt(68, 130);
      const fx = safeX(170, WW - 170 - fw, fw);
      if (fx < 0) continue;
      env.push({
        kind: 'frost_patch',
        x: fx,
        y: curFloor - 4,
        w: fw,
        h: 6,
        cd: 0,
        maxCd: 0,
        activeT: 1,
        elem: 'cold',
        phase: Math.random() * 6.28
      });
    }
  }

  if (regionId === 'elder_sanctum' || regionId === 'thornmire' || regionId === 'moss_crypt' || regionId === 'obsidian_vault') {
    // Crackling Arcane / Chaos / Prism Shock Pylons
    const pylCnt = Math.round((regionId === 'elder_sanctum' ? 5 : 3) * scale);
    for (let i = 0; i < pylCnt; i++) {
      const onPlat = PLATS.length > 1 && Math.random() < 0.55;
      const pl = onPlat ? PLATS[rInt(0, PLATS.length - 1)] : null;
      const px = pl && !pl.moving ? Math.round(pl.x + pl.w * 0.5 - 7) : safeX(210, WW - 210, 16);
      if (px < 0) continue;
      const py = pl && !pl.moving ? pl.y - 24 : curFloor - 24;
      if (overlapsEnvRect(px, py, 14, 24, 6)) continue;
      env.push({
        kind: 'shock_pylon',
        x: px,
        y: py,
        w: 14,
        h: 24,
        cd: 1.2 + Math.random() * 2.0,
        maxCd: Math.max(1.8, 3.2 / Math.sqrt(scale)),
        activeT: 0,
        elem: regionId === 'thornmire' ? 'chaos' : 'light',
        phase: Math.random() * 6.28
      });
    }
  }

  if (regionId === 'elder_sanctum') {
    // Silent Void Falling Shards & Frost Patches in Hush Sanctum
    spawnFallingShards(Math.round(3 * scale), 'void');
    const frostCnt = Math.round(2 * scale);
    for (let i = 0; i < frostCnt; i++) {
      const fw = rInt(64, 110);
      const fx = safeX(190, WW - 190 - fw, fw);
      if (fx >= 0) {
        env.push({
          kind: 'frost_patch',
          x: fx,
          y: curFloor - 4,
          w: fw,
          h: 6,
          cd: 0,
          maxCd: 0,
          activeT: 1,
          elem: 'cold',
          phase: Math.random() * 6.28
        });
      }
    }
  }

  // Updraft Vents in Whisperwood canopy & Thornmire for vertical traversal
  if (regionId === 'whisperwood' || regionId === 'thornmire') {
    const vCnt = regionId === 'whisperwood' ? 3 : 2;
    for (let i = 0; i < vCnt; i++) {
      const vx = safeX(Math.round(WW * (0.2 + i * 0.28)), Math.round(WW * (0.34 + i * 0.28)), 28);
      if (vx >= 0) {
        env.push({
          kind: 'updraft_vent',
          x: vx,
          y: curFloor - 130,
          w: 28,
          h: 130,
          cd: 0,
          maxCd: 0,
          activeT: 1,
          elem: 'phys',
          phase: Math.random() * 6.28
        });
      }
    }
  }

  return env;
}
