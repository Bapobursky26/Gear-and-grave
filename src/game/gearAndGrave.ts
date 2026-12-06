/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  SKILL_WEB,
  ASCENDANCIES,
  MAX_LEVEL,
  MAX_BONUS_PTS,
  MAX_TOTAL_PTS,
  startNodeForClass,
  canAllocateNode,
  canRefundNode,
  shortestPathToNode
} from './skillWeb';
import {
  REGIONS,
  REGION_ORDER,
  EXPLORE_W_BASE,
  EXPLORE_H,
  EXPLORE_FLOOR,
  BOSS_W,
  BOSS_H,
  BOSS_FLOOR,
  TRIAL_CONFIGS,
  VERTICAL_LAYOUTS,
  regionForDepth,
  pickBranchRegions,
  type RegionId
} from './campaignRegions';
import {
  SPITE_WEB,
  canUnlockSpiteNode,
  aggregateSpiteEffects
} from './spiteWeb';
import {
  ENEMY_RARITY_META,
  ENEMY_AFFIXES,
  ENEMY_TYPES,
  REGION_ENEMIES,
  RARE_EPITHETS,
  ELEM_META,
  SECRET_BOSSES,
  SECRET_BOSS_BY_ID,
  ascendancySpikeMults,
  campaignResPenalty,
  campaignChaosPenalty,
  type EnemyRarity,
  type ElementType
} from './enemyDefs';
import {
  SKILLS_DATA,
  SUPPORT_GEMS,
  SKILL_IDS,
  SUPPORT_IDS,
  SKILL_TIER_COLORS,
  WEAPON_REQ_LABELS,
  checkSkillWeapon,
  unlockedSupportSocketsForLevel,
  MAX_SUPPORT_SOCKETS,
  isSupportCompatible,
  aggregateSupports,
  type SkillDef,
  type AggregatedSupportMods
} from './skillsAndSupports';
import {
  SET_SLOTS,
  SET_SLOT_BY_ID,
  ITEM_SETS,
  SET_IDS,
  makeSetPiece,
  setPieceSVG,
  evaluateSetBonuses,
  SHARD_COLORS,
  SHARD_COLOR_ORDER,
  rollColorShard,
  shardSVG,
  aggregateEquippedShards,
  PINNACLE_BOSSES,
  PINNACLE_BOSS_BY_ID,
  PINNACLE_UNIQUES,
  CLASS_TESTER_BUILDS,
  type SetSlotId,
  type SetId,
  type SetPieceItem,
  type ShardColor,
  type ColorShardItem
} from './endgameSystem';
import {
  DRAFT_BOONS,
  DRAFT_BY_ID,
  rollDraftChoices,
  ENEMY_MODIFIERS,
  rollEnemyModifiers
} from './draftSystem';
import { drawDetailedHero, drawDetailedEnemy, drawPinnacleBoss, drawHeroPreviewCanvas, drawNamedNpc, drawMinion } from './pixelArt';
import {
  ESSENCE_BOSSES,
  ESSENCE_AURAS,
  CAST_ON_GEMS,
  CAST_ON_BY_ID,
  ESSENCE_SUPPORTS,
  ESSENCE_SUPPORT_IDS,
  isEssenceSupportCompatible,
  MINION_BLUEPRINTS,
  MINION_ORDER,
  SCEPTRE_INNATE_MINIONS,
  calcEnemyAccuracy,
  calcEvasionChanceFromRating,
  ES_RECHARGE_DELAY,
  ES_BASE_RECHARGE_RATE,
  EXTRA_ITEM_BASES,
  EXTRA_UNIQUES,
  type MinionArchetypeId,
  type CastOnGemId
} from './summonerAndDefenses';
import {
  TRIAL_KEYS,
  TRIAL_KEY_FOR_TIER,
  TRIAL2_BURDENS,
  rollTrialBurdens,
  SOUL_RELIC_SLOTS,
  makeSoulRelic,
  aggregateSoulRelics,
  soulRelicSVG,
  CAMPAIGN_NPCS,
  CAMPAIGN_NPC_ORDER,
  type TrialKeyId,
  type TrialBurdenDef,
  type SoulRelicSlot,
  type SoulRelicItem,
  type HubNpcId
} from './soulAndTrials';
import {
  UNIQUE_JEWELS,
  makeSkillJewel,
  jewelSVG,
  evaluateSocketedJewels,
  PRESTIGE_FLAT_STATS,
  aggregatePrestigeFlatAlloc,
  spentPrestigeFlatPoints,
  getRaidBossesForTier,
  highestUnlockedRaidTier,
  prestigeCapFromRaids,
  rollRaidRelic,
  RAID_CHEST_SLOTS,
  aggregateRaidProgress,
  type SkillJewelItem,
  type RaidRelicItem,
  type RaidBossDef
} from './jewelsAndRaids';
import { MultiplayerClient } from './multiplayer/client';
import {
  computePartyDamageScale,
  type RoomSummary,
  type TradeSessionState,
  type CombatActionPayload,
  type NetEnemyState,
  type EnemyAttackPayload,
  type EnemyKilledPayload,
  type PlayerPresence
} from './multiplayer/protocol';
import {
  PINNACLE_KEYS,
  PINNACLE_KEY_IDS,
  PINNACLE_KEY_BY_BOSS,
  pinnacleKeySVG,
  MAP_MODS,
  MAP_MOD_BY_ID,
  aggregateMapMods,
  endlessFloorScaling,
  generateRoomEnvironment,
  type RoomEnvObject
} from './roomMechanics';
import {
  RACES,
  RACE_ORDER,
  HAIR_STYLES,
  FACE_DETAILS,
  SKIN_PALETTE,
  HAIR_PALETTE,
  EYE_PALETTE,
  CLOAK_PALETTE,
  defaultAppearanceForRace,
  normalizeAppearance,
  randomAppearance,
  loadSettings,
  saveSettings,
  HUD_THEMES,
  HUD_THEME_ORDER,
  FPS_CAP_OPTIONS,
  ANTI_ALIAS_OPTIONS,
  resolveHudPalette,
  type RaceId,
  type HeroAppearance,
  type GameSettings,
  type FpsCapOption,
  type HudThemeId,
  type AntiAliasMode
} from './racesAndAppearance';
import {
  WebGLAntiAliasPass,
  detectHardwareAntiAlias,
  resolveAntiAliasSpec
} from './antiAliasPass';
import { SoundtrackEngine, type MusicTrackId } from './musicEngine';
import { ControllerMenuCursor } from './padCursor';
import {
  detectGamepadBrand,
  resolvePadPrompts,
  formatPadHintBar,
  type PadPrompts,
  type PadPromptPref
} from './gamepadProfiles';
import {
  MOVE_TELEGRAPH_LABELS,
  getBossBlueprint,
  getBossPhaseSpec,
  checkBossPhaseTransition,
  executeBossMove,
  tickBiomeBossArena,
  tickBossConstruct,
  updateBossArenaObjects,
  drawBossArenaObjects,
  drawBossConstruct,
  type BossArenaObj,
  type BossConstructKind,
  type BossHostContext
} from './bossEncounters';
import {
  RAINS,
  RAIN_ORDER,
  RAIN_BY_REGION,
  VOWS,
  VOW_ORDER,
  AWNING_TIERS,
  KEEPER_PIPE_WHISPERS,
  describeForecastCombo,
  storyActFromProgress,
  type RainId,
  type VowId
} from './sevenRains';
import {
  pinnacleTierScaling,
  PRESTIGE_WEB,
  prestigeXpNeed,
  formatHeroLevel,
  formatHeroLevelHTML,
  spentPrestigePts,
  canAllocatePrestigeNode,
  canRefundPrestigeNode,
  aggregatePrestigeStats,
  ASTROLABE_AFFIXES,
  ASTROLABE_AFFIX_BY_ID,
  UNIQUE_ASTROLABES,
  UNIQUE_ASTROLABE_BY_ID,
  MAX_MAP_TIER,
  mapTierScaling,
  astrolabeTier,
  makeAstrolabe,
  craftAstrolabe,
  computeAstrolabeStats,
  astrolabeDisplayLevel,
  astrolabeDisplayLevelHTML,
  astrolabeSVG,
  FLASK_TYPES,
  FLASK_KIND_LIST,
  flaskTypeSVG,
  CRAFT_CURRENCIES,
  CORRUPT_IMPLICITS,
  DEFAULT_LOOT_FILTER,
  LOOT_FILTER_PRESETS,
  FILTER_AFFIX_OPTIONS,
  evaluateLootFilter,
  isItemUpgradeForHero,
  type AstrolabeItem,
  type ComputedAstrolabeStats,
  type FlaskKind,
  type LootFilterConfig
} from './astrolabeAndPrestige';

export function mountGearAndGrave(elements: {
  canvas: HTMLCanvasElement;
  menu: HTMLDivElement;
  wrap: HTMLDivElement;
  touchPad: HTMLDivElement;
  hint: HTMLParagraphElement;
}): () => void {
  const cv = elements.canvas;
  const g = cv.getContext('2d')!;
  const menu = elements.menu;
  const wrap = elements.wrap;
  const touchPad = elements.touchPad;
  const hint = elements.hint;

  const W = 480,
    H = 270,
    FLOOR = 240,
    KEY = 'gearAndGrave.v4',
    SANDBOX_KEY = 'gearAndGrave.sandbox.v1',
    PREV_KEYS = ['gearAndGrave.v3', 'gearAndGrave.v2'];
  let RENDER_SCALE = 2;
  const aaPass = new WebGLAntiAliasPass(wrap);
  let lastFrameDt = 1 / 60;
  const GRID_W = 12,
    GRID_H = 6,
    CELL = 30;
  const MAX_CHAR_SLOTS = 6;
  const FOG_COLS = 44,
    FOG_ROWS = 22;

  let destroyed = false;
  let rafId = 0;

  let settings: GameSettings = loadSettings();
  let shakeT = 0;
  let shakeMag = 0;
  let hitStopT = 0;
  let slashes: any[] = [];

  function rnd(a: number, b: number) {
    return a + Math.random() * (b - a);
  }
  function ri(a: number, b: number) {
    return Math.floor(rnd(a, b + 1));
  }
  function pick<T>(a: T[]): T {
    return a[Math.floor(Math.random() * a.length)];
  }
  function clamp(v: number, a: number, b: number) {
    return Math.max(a, Math.min(b, v));
  }
  function formatNum(n: number): string {
    if (!Number.isFinite(n)) return '0';
    const abs = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (abs >= 1e9) return sign + (abs / 1e9).toFixed(abs >= 1e10 ? 1 : 2) + 'B';
    if (abs >= 1e6) return sign + (abs / 1e6).toFixed(abs >= 1e7 ? 1 : 2) + 'M';
    if (abs >= 1e4) return sign + (abs / 1e3).toFixed(abs >= 1e5 ? 0 : 1) + 'K';
    if (abs >= 1e3) return sign + (abs / 1e3).toFixed(1) + 'K';
    return sign + String(Math.max(1, Math.round(abs)));
  }
  function isHushActive(): boolean {
    if (!S || S.mode !== 'run') return false;
    if (S.region === 'elder_sanctum') return true;
    const ms = S.mapModStats;
    return !!(ms && Array.isArray(ms.rains) && ms.rains.includes('hush'));
  }
  const MAX_FX = 110;
  const MAX_TEXTS = 26;
  const MAX_SLASHES = 18;
  const MAX_SHOTS = 135;
  const MAX_COMBAT_DEPTH = 2;
  const MAX_FX_PER_FRAME = 22;
  let combatDepth = 0;
  let frameFxCount = 0;
  let lastHitStopAt = -1;
  let statsDirty = false;
  function markStatsDirty() {
    statsDirty = true;
  }

  function addShake(mag: number, dur = 0.14) {
    if (settings.screenShake === 'off') return;
    const mult = settings.screenShake === 'high' ? 1.45 : 1;
    shakeMag = Math.max(shakeMag, mag * mult);
    shakeT = Math.max(shakeT, dur);
  }
  function addHitStop(dur: number) {
    if (settings.vfxQuality === 'normal') return;
    const nowT = S && typeof S.t === 'number' ? S.t : 0;
    if (hitStopT > 0 || nowT - lastHitStopAt < 0.22) return;
    lastHitStopAt = nowT;
    hitStopT = Math.min(0.045, dur);
  }
  function weaponTrailColor(): string {
    if (!hero || !ST) return '#eef4ff';
    const main = hero.gear?.main;
    const u = main?.u;
    if (u === 'pyre') return '#ff7a3d';
    if (u === 'wave' || u === 'sky') return '#7fe0ff';
    if (u === 'viper' || u === 'plague') return '#8ee05a';
    if (u === 'spine') return '#d9a8ff';
    if (u === 'world' || u === 'spark') return '#ffe066';
    const R = ST.runes || {};
    if (R.fire) return '#ff7a3d';
    if (R.frost) return '#7fe0ff';
    if (R.storm) return '#ffe066';
    if (R.venom) return '#8ee05a';
    if (R.blood) return '#ff5d6c';
    if (R.chaos) return '#e056fd';
    if (R.solar) return '#ffe066';
    if (R.gale) return '#8ee05a';
    if (main && main.rar === 4) return '#ff9a47';
    if (main && main.rar === 3) return '#ffe066';
    if (main && main.rar === 2) return '#8cb8ff';
    if (hero.cls === 'mage') return '#c98aff';
    if (hero.cls === 'ranger') return '#8ee05a';
    return '#eef4ff';
  }
  function burstParticles(
    x: number,
    y: number,
    count: number,
    col: string,
    spdMin = 35,
    spdMax = 140,
    opts?: { grav?: number; size?: number; life?: number; glow?: boolean; ang?: number; spread?: number; altCol?: string }
  ) {
    if (fx.length >= MAX_FX || frameFxCount >= MAX_FX_PER_FRAME) return;
    const scale = settings.vfxQuality === 'max' ? 0.85 : 0.45;
    const room = Math.min(MAX_FX - fx.length, MAX_FX_PER_FRAME - frameFxCount);
    const n = Math.min(room, Math.max(1, Math.round(count * scale)));
    if (n <= 0) return;
    frameFxCount += n;
    const grav = opts?.grav ?? 260;
    const size = opts?.size ?? 2.5;
    const life = opts?.life ?? 0.34;
    const baseAng = opts?.ang;
    const spread = opts?.spread ?? Math.PI * 2;
    for (let i = 0; i < n; i++) {
      const a = baseAng !== undefined ? baseAng + rnd(-spread / 2, spread / 2) : rnd(0, Math.PI * 2);
      const sp = rnd(spdMin, spdMax);
      const t = life * rnd(0.65, 1.2);
      fx.push({
        p: [x + rnd(-2, 2), y + rnd(-2, 2), Math.cos(a) * sp, Math.sin(a) * sp],
        c: opts?.altCol && i % 2 === 1 ? opts.altCol : col,
        t,
        maxT: t,
        grav,
        sz: size * rnd(0.75, 1.25),
        glow: opts?.glow !== false
      });
    }
  }
  function spawnSlash(x: number, y: number, reach: number, ang: number, col: string, thick = 4, dur = 0.19) {
    if (slashes.length >= MAX_SLASHES) slashes.shift();
    slashes.push({ x, y, r: reach, ang, col, thick, t: dur, maxT: dur, dir: P ? P.face : 1 });
  }

  /* ---------- Terraria-grade layered Web Audio SFX ---------- */
  let AC: AudioContext | null = null;
  let noiseBuf: AudioBuffer | null = null;
  let muted = settings.muted;
  const sfxLastAt: Record<string, number> = {};

  function ensureNoise(ctx: AudioContext) {
    if (noiseBuf) return noiseBuf;
    const len = Math.floor(ctx.sampleRate * 0.4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    noiseBuf = buf;
    return buf;
  }

  function sfx(type: string) {
    const isUiSound =
      type === 'ui_click' ||
      type === 'ui_tab' ||
      type === 'ui_open' ||
      type === 'ui_close' ||
      type === 'equip' ||
      type === 'unequip' ||
      type === 'socket' ||
      type === 'craft' ||
      type === 'corrupt_good' ||
      type === 'corrupt_brick' ||
      type === 'allocate' ||
      type === 'deny' ||
      type === 'gold';
    if (muted || settings.muted || settings.sfxVolume <= 0.01 || (!isUiSound && isHushActive())) return;
    const nowMs = performance.now();
    const cdMs =
      type === 'step'
        ? 210
        : type === 'hit' || type === 'crit' || type === 'kill' || type === 'swing' || type === 'shoot' || type === 'magic' || type === 'slash' || type === 'bow'
          ? 45
          : 22;
    if (nowMs - (sfxLastAt[type] || 0) < cdMs) return;
    sfxLastAt[type] = nowMs;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) AC = new AudioCtx();
      if (AC.state === 'suspended') AC.resume();
      const ctx = AC;
      const t = ctx.currentTime;
      const vol = clamp(settings.sfxVolume, 0.05, 1);

      const tone = (
        oscType: OscillatorType,
        f0: number,
        f1: number,
        dur: number,
        gainVal: number,
        delay = 0,
        exp = true
      ) => {
        const o = ctx.createOscillator();
        const gn = ctx.createGain();
        o.type = oscType;
        o.frequency.setValueAtTime(Math.max(20, f0), t + delay);
        if (exp) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + delay + dur);
        else o.frequency.linearRampToValueAtTime(Math.max(20, f1), t + delay + dur);
        gn.gain.setValueAtTime(Math.max(0.0001, gainVal * vol), t + delay);
        gn.gain.exponentialRampToValueAtTime(0.0008, t + delay + dur);
        o.connect(gn);
        gn.connect(ctx.destination);
        o.start(t + delay);
        o.stop(t + delay + dur + 0.01);
      };

      const noise = (filterType: BiquadFilterType, freq: number, q: number, dur: number, gainVal: number, delay = 0, freqEnd?: number) => {
        const src = ctx.createBufferSource();
        src.buffer = ensureNoise(ctx);
        const flt = ctx.createBiquadFilter();
        flt.type = filterType;
        flt.frequency.setValueAtTime(freq, t + delay);
        if (freqEnd) flt.frequency.exponentialRampToValueAtTime(freqEnd, t + delay + dur);
        flt.Q.value = q;
        const gn = ctx.createGain();
        gn.gain.setValueAtTime(Math.max(0.0001, gainVal * vol), t + delay);
        gn.gain.exponentialRampToValueAtTime(0.0008, t + delay + dur);
        src.connect(flt);
        flt.connect(gn);
        gn.connect(ctx.destination);
        src.start(t + delay);
        src.stop(t + delay + dur + 0.01);
      };

      if (type === 'swing') {
        noise('bandpass', 1600, 1.6, 0.11, 0.14, 0, 320);
        tone('triangle', 340, 105, 0.09, 0.08);
        tone('sine', 780, 260, 0.06, 0.04);
      } else if (type === 'heavy_swing') {
        noise('bandpass', 950, 1.2, 0.17, 0.18, 0, 180);
        tone('sawtooth', 190, 58, 0.15, 0.1);
        tone('triangle', 420, 120, 0.11, 0.06);
      } else if (type === 'shoot') {
        tone('triangle', 680, 240, 0.08, 0.08);
        noise('highpass', 2400, 1.4, 0.055, 0.09, 0, 900);
        tone('sine', 290, 170, 0.09, 0.06);
      } else if (type === 'magic') {
        tone('sine', 520, 1180, 0.11, 0.08);
        tone('triangle', 780, 380, 0.13, 0.06, 0.02);
        noise('bandpass', 2800, 3.0, 0.11, 0.06, 0, 900);
      } else if (type === 'hit') {
        tone('square', 185, 58, 0.065, 0.075);
        noise('lowpass', 1100, 0.8, 0.055, 0.11, 0, 220);
      } else if (type === 'crit') {
        tone('sawtooth', 480, 1240, 0.11, 0.08);
        tone('triangle', 960, 1580, 0.14, 0.08, 0.025);
        tone('sine', 1480, 1980, 0.16, 0.05, 0.045);
        noise('bandpass', 2200, 1.8, 0.09, 0.12, 0, 600);
      } else if (type === 'kill') {
        noise('bandpass', 1400, 0.9, 0.16, 0.16, 0, 220);
        tone('sawtooth', 260, 62, 0.16, 0.09);
        tone('sine', 520, 880, 0.12, 0.05, 0.04);
      } else if (type === 'hurt') {
        tone('sawtooth', 160, 48, 0.18, 0.13, 0, false);
        noise('lowpass', 720, 1.0, 0.14, 0.15, 0, 140);
      } else if (type === 'flask') {
        tone('sine', 360, 740, 0.13, 0.08);
        tone('sine', 540, 1080, 0.16, 0.07, 0.06);
        noise('bandpass', 3200, 2.5, 0.12, 0.05, 0.03, 1400);
      } else if (type === 'draft') {
        tone('triangle', 392, 587, 0.14, 0.07, 0);
        tone('triangle', 523, 784, 0.16, 0.075, 0.08);
        tone('sine', 659, 1046, 0.22, 0.08, 0.16);
      } else if (type === 'key_slot') {
        tone('sawtooth', 140, 95, 0.18, 0.1, 0);
        tone('triangle', 520, 880, 0.22, 0.09, 0.12);
        tone('sine', 880, 1320, 0.28, 0.08, 0.24);
        noise('bandpass', 1800, 2.2, 0.24, 0.12, 0.15, 650);
      } else if (type === 'seal_open') {
        tone('sawtooth', 92, 46, 0.55, 0.14, 0);
        tone('triangle', 260, 520, 0.4, 0.1, 0.06);
        tone('sine', 520, 1040, 0.45, 0.09, 0.16);
        noise('lowpass', 900, 1.1, 0.5, 0.18, 0, 180);
      } else if (type === 'boss_roar') {
        tone('sawtooth', 120, 44, 0.52, 0.15, 0);
        tone('square', 84, 38, 0.48, 0.1, 0.05);
        noise('lowpass', 650, 0.9, 0.48, 0.2, 0, 130);
      } else if (type === 'skill') {
        tone('sawtooth', 220, 760, 0.19, 0.09);
        tone('triangle', 440, 1120, 0.22, 0.07, 0.04);
        noise('bandpass', 1800, 1.4, 0.2, 0.14, 0, 480);
      } else if (type === 'lvl') {
        [440, 554.37, 659.25, 880].forEach((freq, idx) => {
          tone('triangle', freq, freq * 1.01, 0.24, 0.09, idx * 0.065);
          tone('sine', freq * 2, freq * 2.01, 0.2, 0.04, idx * 0.065);
        });
      } else if (type === 'loot' || type === 'coin') {
        tone('sine', 880, 1320, 0.09, 0.07);
        tone('triangle', 1320, 1760, 0.12, 0.06, 0.045);
      } else if (type === 'jump') {
        tone('sine', 210, 460, 0.08, 0.06);
      } else if (type === 'walljump') {
        tone('triangle', 280, 620, 0.09, 0.07);
        noise('highpass', 1800, 1.2, 0.05, 0.07);
      } else if (type === 'dodge') {
        noise('bandpass', 1400, 1.3, 0.14, 0.12, 0, 380);
        tone('sine', 380, 160, 0.1, 0.05);
      } else if (type === 'transition') {
        tone('sine', 220, 95, 0.34, 0.09);
        tone('triangle', 330, 148, 0.34, 0.05, 0.04);
        noise('lowpass', 640, 0.9, 0.3, 0.08, 0, 160);
      } else if (type === 'mirror') {
        [587.33, 880, 1174.66].forEach((freq, idx) => {
          tone('sine', freq, freq * 1.02, 0.22, 0.06, idx * 0.05);
        });
      } else if (type === 'ui_click') {
        tone('triangle', 620, 440, 0.032, 0.045);
      } else if (type === 'ui_tab') {
        tone('sine', 520, 760, 0.05, 0.05);
        tone('triangle', 760, 920, 0.04, 0.03, 0.02);
      } else if (type === 'ui_open') {
        tone('sine', 340, 540, 0.07, 0.05);
        tone('triangle', 540, 740, 0.07, 0.04, 0.03);
      } else if (type === 'ui_close') {
        tone('sine', 500, 300, 0.06, 0.045);
      } else if (type === 'equip') {
        noise('bandpass', 1800, 2.2, 0.06, 0.08, 0, 900);
        tone('triangle', 320, 580, 0.08, 0.07);
        tone('sine', 640, 880, 0.07, 0.05, 0.03);
      } else if (type === 'unequip') {
        tone('triangle', 460, 240, 0.07, 0.06);
        noise('lowpass', 900, 1.2, 0.05, 0.05);
      } else if (type === 'socket') {
        tone('sine', 740, 1320, 0.11, 0.07);
        tone('triangle', 1100, 1680, 0.13, 0.06, 0.04);
      } else if (type === 'craft') {
        noise('highpass', 2200, 1.8, 0.08, 0.09, 0, 800);
        tone('triangle', 420, 880, 0.12, 0.08);
        tone('sine', 880, 1320, 0.14, 0.07, 0.05);
      } else if (type === 'corrupt_good') {
        tone('sawtooth', 190, 560, 0.24, 0.09);
        tone('triangle', 440, 1180, 0.28, 0.08, 0.06);
        tone('sine', 880, 1760, 0.3, 0.07, 0.12);
        noise('bandpass', 2400, 2.0, 0.22, 0.11, 0.04, 650);
      } else if (type === 'corrupt_brick') {
        tone('sawtooth', 260, 52, 0.34, 0.12, 0, false);
        tone('square', 130, 42, 0.3, 0.08, 0.04, false);
        noise('lowpass', 820, 1.1, 0.28, 0.14, 0, 120);
      } else if (type === 'allocate') {
        tone('sine', 587, 880, 0.09, 0.065);
        tone('triangle', 880, 1174, 0.11, 0.05, 0.035);
      } else if (type === 'gold') {
        tone('sine', 1240, 1680, 0.07, 0.06);
        tone('sine', 1680, 2120, 0.09, 0.05, 0.04);
      } else if (type === 'deny') {
        tone('sawtooth', 180, 120, 0.09, 0.07, 0, false);
        tone('sawtooth', 140, 95, 0.1, 0.06, 0.07, false);
      } else if (type === 'step') {
        noise('lowpass', 520, 0.9, 0.032, 0.042, 0, 160);
        tone('sine', 110 + (Math.random() * 25), 65, 0.03, 0.025);
      } else if (type === 'land') {
        noise('lowpass', 480, 0.8, 0.065, 0.08, 0, 130);
        tone('sine', 125, 52, 0.06, 0.055);
      } else if (type === 'chest') {
        tone('triangle', 320, 480, 0.1, 0.07);
        tone('sine', 640, 1120, 0.16, 0.07, 0.06);
        tone('sine', 960, 1480, 0.18, 0.06, 0.12);
      } else if (type === 'evade') {
        noise('highpass', 2400, 1.8, 0.07, 0.07, 0, 1200);
        tone('sine', 620, 920, 0.07, 0.045);
      } else if (type === 'slash') {
        noise('bandpass', 2000, 1.5, 0.1, 0.13, 0, 420);
        tone('triangle', 460, 130, 0.09, 0.08);
      } else if (type === 'bow') {
        tone('triangle', 740, 260, 0.075, 0.08);
        noise('highpass', 2600, 1.3, 0.05, 0.085, 0, 950);
      } else if (type === 'fire') {
        noise('bandpass', 720, 0.9, 0.22, 0.15, 0, 240);
        tone('sawtooth', 210, 75, 0.2, 0.09);
      } else if (type === 'cold') {
        tone('sine', 1280, 1920, 0.11, 0.07);
        tone('triangle', 960, 520, 0.14, 0.06, 0.02);
        noise('highpass', 3200, 2.2, 0.1, 0.08, 0, 1400);
      } else if (type === 'light') {
        tone('sawtooth', 1420, 260, 0.12, 0.08);
        noise('bandpass', 3400, 2.4, 0.12, 0.12, 0, 820);
      } else if (type === 'chaos') {
        tone('sawtooth', 320, 110, 0.19, 0.08);
        tone('sine', 490, 230, 0.22, 0.07, 0.03);
        noise('bandpass', 1200, 2.2, 0.18, 0.1, 0, 320);
      } else if (type === 'slam') {
        tone('sawtooth', 140, 38, 0.24, 0.14);
        tone('sine', 95, 32, 0.26, 0.12);
        noise('lowpass', 640, 0.9, 0.22, 0.18, 0, 110);
      } else if (type === 'drop_unique') {
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, idx) => {
          tone('triangle', freq, freq * 1.01, 0.26, 0.08, idx * 0.055);
        });
      }
    } catch {
      /* audio blocked */
    }
  }

  /* ---------- item bases & sizes ---------- */
  const BASES: Record<string, any> = {
    shortsword: { slot: 'main', kind: 'melee', name: 'Shortsword', dmg: 11, cd: 0.27, reach: 26, crit: 7, mult: 0.8, weight: 6, sock: 2, w: 1, h: 2 },
    sword: { slot: 'main', kind: 'melee', name: 'Arming Sword', dmg: 15, cd: 0.36, reach: 32, crit: 5, mult: 0.88, weight: 6, sock: 2, w: 1, h: 3 },
    longsword: { slot: 'main', kind: 'melee', name: 'Longsword', dmg: 26, cd: 0.5, reach: 44, crit: 5, mult: 1.3, weight: 5, sock: 3, two: true, w: 1, h: 4 },
    greatsword: { slot: 'main', kind: 'melee', name: 'Greatsword', dmg: 40, cd: 0.72, reach: 56, crit: 6, mult: 1.5, weight: 4, sock: 4, two: true, w: 2, h: 4 },
    hammer: { slot: 'main', kind: 'melee', name: 'Warhammer', dmg: 46, cd: 0.82, reach: 50, crit: 5, mult: 1.55, weight: 4, sock: 4, two: true, w: 2, h: 4 },
    shortbow: { slot: 'main', kind: 'bow', name: 'Shortbow', dmg: 11, cd: 0.29, spd: 390, crit: 6, mult: 0.8, weight: 6, sock: 2, w: 1, h: 3 },
    bow: { slot: 'main', kind: 'bow', name: 'Longbow', dmg: 16, cd: 0.42, spd: 350, crit: 7, mult: 0.9, weight: 5, sock: 3, w: 2, h: 3 },
    heavybow: { slot: 'main', kind: 'bow', name: 'Heavy Bow', dmg: 31, cd: 0.64, spd: 440, pierce: 1, crit: 8, mult: 1.4, weight: 4, sock: 3, two: true, w: 2, h: 4 },
    wand: { slot: 'main', kind: 'magic', name: 'Wand', dmg: 12, cd: 0.35, spd: 290, crit: 6, mult: 0.82, weight: 6, sock: 2, w: 1, h: 2 },
    staff: { slot: 'main', kind: 'magic', name: 'Staff', dmg: 24, cd: 0.76, spd: 210, crit: 5, mult: 1.4, weight: 5, sock: 3, two: true, w: 1, h: 4 },
    quiver: { slot: 'off', name: 'Quiver', mult: 0.65, weight: 5, sock: 1, w: 1, h: 2 },
    focus: { slot: 'off', name: 'Grimoire', mult: 0.65, weight: 5, sock: 1, w: 1, h: 2 },
    shield: { slot: 'off', name: 'Shield', def: 5, mult: 0.7, weight: 5, sock: 2, w: 2, h: 2 },
    helm: { slot: 'helm', name: 'Helm', def: 2, mult: 0.7, weight: 6, sock: 2, w: 2, h: 2 },
    armor: { slot: 'armor', name: 'Chestpiece', def: 4, mult: 0.9, weight: 6, sock: 3, w: 2, h: 3 },
    gloves: { slot: 'gloves', name: 'Gloves', def: 1, mult: 0.65, weight: 6, sock: 2, w: 2, h: 2 },
    belt: { slot: 'belt', name: 'Belt', mult: 0.65, weight: 6, sock: 0, w: 2, h: 1 },
    greaves: { slot: 'greaves', name: 'Greaves', def: 3, mult: 0.7, weight: 6, sock: 2, w: 2, h: 2 },
    boots: { slot: 'boots', name: 'Boots', def: 1, mult: 0.65, weight: 6, sock: 2, w: 2, h: 2 },
    amulet: { slot: 'amulet', name: 'Amulet', mult: 0.75, weight: 5, sock: 0, w: 1, h: 1 },
    ring: { slot: 'ring', name: 'Ring', mult: 0.55, weight: 14, sock: 0, w: 1, h: 1 },
    flask: { slot: 'flask', name: 'Health Flask', mult: 0.65, weight: 0, sock: 0, w: 1, h: 1 }
  };
  // Merge Sceptres, Essence Balls, and Evasion / Energy Shield / Hybrid Armor Bases
  Object.keys(EXTRA_ITEM_BASES).forEach((bk) => {
    const eb = EXTRA_ITEM_BASES[bk];
    const normSlot = eb.slot === 'chest' ? 'armor' : eb.slot;
    const rawDmg = Array.isArray(eb.dmg) ? Math.round((eb.dmg[0] + eb.dmg[1]) / 2) : eb.dmg;
    const normCd = eb.cd ?? (eb.spd && eb.spd < 5 ? Number((0.36 / eb.spd).toFixed(2)) : undefined);
    const normSpd = eb.spd && eb.spd < 5 ? 420 : eb.spd;
    BASES[bk] = {
      slot: normSlot,
      kind: eb.kind || (normSlot === 'off' ? 'off' : 'armor'),
      name: eb.name,
      dmg: rawDmg,
      cd: normCd,
      spd: normSpd,
      reach: eb.reach,
      crit: eb.crit || 6,
      def: eb.def ?? eb.armor,
      evasion: eb.evasion,
      es: eb.es,
      essenceFlat: eb.essenceFlat ?? eb.essence,
      innateMinion: eb.innateMinion,
      innateMinionCount: eb.innateMinionCount,
      defenseClass: eb.defenseClass ?? eb.defType,
      mult: eb.mult || 0.85,
      weight: eb.weight || 4,
      sock: eb.sock ?? 2,
      w: eb.w || (normSlot === 'armor' ? 2 : normSlot === 'main' ? 1 : 2),
      h: eb.h || (normSlot === 'armor' ? 3 : normSlot === 'main' ? 3 : 2)
    };
  });
  const SLOTS = ['main', 'off', 'helm', 'amulet', 'armor', 'gloves', 'belt', 'greaves', 'boots', 'ring1', 'ring2', 'ring3', 'ring4', 'ring5', 'ring6', 'ring7', 'ring8', 'ring9', 'ring10'];

  function partNames(base: string) {
    const B = BASES[base];
    if (!B) return ['Core', 'Binding'];
    if (B.kind === 'melee') return ['Blade', 'Hilt'];
    if (B.kind === 'bow') return ['Limb', 'String'];
    if (B.kind === 'magic' || B.kind === 'sceptre') return ['Core', 'Sigil'];
    if (base === 'quiver') return ['Fletching', 'Strap'];
    if (base === 'focus' || base.startsWith('ball_')) return ['Vessel', 'Binding'];
    if (base === 'shield') return ['Boss', 'Rim'];
    if (base === 'belt') return ['Strap', 'Buckle'];
    if (base === 'ring' || base === 'amulet') return ['Band', 'Setting'];
    if (base === 'flask') return ['Draft', 'Vial'];
    return ['Plate', 'Lining'];
  }

  const TIER_LVLS = [1, 10, 20, 30, 40, 50, 60, 70, 75, 80];
  function maxTierForIlvl(ilvl: number) {
    let t = 1;
    for (let i = 0; i < TIER_LVLS.length; i++) if (ilvl >= TIER_LVLS[i]) t = i + 1;
    return t;
  }
  function rollTierValue(def: any[], tier: number, mult: number) {
    const m = def[5] ? mult : 1;
    const minT = def[7] || 1;
    const maxCap = def[8];
    const stepIdx = Math.max(0, tier - minT);
    let lo = (def[1] + stepIdx * def[3]) * m;
    let hi = (def[2] + stepIdx * def[3]) * m;
    if (maxCap !== undefined) {
      lo = Math.min(lo, maxCap);
      hi = Math.min(hi, maxCap);
    }
    const v = rnd(lo, hi);
    const out = def[6] ? Math.max(0.2, Math.round(v * 10) / 10) : Math.max(1, Math.round(v));
    return maxCap !== undefined ? Math.min(maxCap, out) : out;
  }

  const WEP_PRE: Record<string, any[]> = {
    wPct: ['Cruel', 20, 30, 15, '% local physical damage', true, false],
    wFlat: ['Tempered', 3, 6, 5, ' local physical damage', true, false],
    wElemPct: ['Kindled', 10, 16, 8, '% local elemental damage', true, false],
    wElemFlat: ['Arcane', 2, 3.5, 2.8, ' local elemental damage', true, true],
    wFireFlat: ['Scorching', 2.5, 4.2, 3.1, ' local fire damage', true, true],
    wColdFlat: ['Glacial', 2.5, 4.2, 3.1, ' local cold damage', true, true],
    wLightFlat: ['Crackling', 2.5, 4.4, 3.2, ' local lightning damage', true, true],
    wChaosFlat: ['Blighted', 2.4, 4.0, 3.0, ' local chaos damage', true, true, 3],
    wExec: ["Executioner's", 8, 15, 6, '% damage to low-life foes', true, false],
    wCritFlat: ["Deadeye's", 0.6, 1.1, 0.35, '% to weapon base crit chance', false, true, 5],
    skillDmgPct: ['Runebound', 8, 15, 6, '% skill damage', true, false]
  };
  const WEP_SUF: Record<string, any[]> = {
    wHaste: ['of Alacrity', 5, 10, 5, '% local attack speed', false, false],
    wCrit: ['of Precision', 5, 10, 6, '% increased crit chance', false, false],
    wCritDmg: ['of Ruin', 12, 20, 10, '% local crit damage', true, false],
    wLeech: ['of Bloodletting', 0.4, 0.9, 0.35, '% life leech', false, true],
    burnPct: ['of Ash', 10, 18, 8, '% burn damage', true, false],
    poisonPct: ['of Venom', 10, 18, 8, '% poison damage', true, false],
    aoePct: ['of Reach', 6, 12, 5, '% area of effect', false, false],
    projPct: ['of Flight', 8, 14, 6, '% projectile damage', true, false],
    cdr: ['of Cadence', 3, 6, 3, '% skill cooldown recovery', false, false]
  };
  const ARM_PRE: Record<string, any[]> = {
    armor: ['Plated', 3, 6, 5, ' armor', true, false],
    armorPct: ['Reinforced', 8, 15, 6, '% armor', false, false],
    life: ['Vigorous', 14, 26, 14, ' max life', true, false],
    maxLifePct: ['Titanic', 3, 6, 2.5, '% max life', false, true, 3],
    dmgPct: ["Warlord's", 6, 12, 5, '% global damage', true, false],
    elem: ['Channeled', 5, 10, 5, '% global elemental damage', true, false],
    critDmg: ['Vicious', 8, 15, 7, '% crit damage', true, false],
    dmgReduce: ['Bastion', 1, 2, 1, '% damage reduction', false, false],
    evadeChance: ['Ghostweave', 2, 4, 2, '% evade chance', false, false],
    aoePct: ['Expansive', 5, 10, 4, '% area of effect', false, false],
    skillDmgPct: ["Arcanist's", 6, 12, 5, '% skill damage', true, false]
  };
  const ARM_SUF: Record<string, any[]> = {
    move: ['of the Fox', 3, 5, 2.5, '% move speed', false, false],
    proc: ['of Omens', 3, 5, 2.5, '% rune chance', false, false],
    leech: ['of the Leech', 0.4, 0.8, 0.3, '% life leech', false, true],
    haste: ['of Celerity', 2, 5, 2.5, '% global attack speed', false, false],
    cdr: ['of Focus', 3, 6, 3, '% skill cooldown recovery', false, false],
    regen: ['of Renewal', 1.2, 2.5, 1.4, ' life regen/sec', true, true],
    onKill: ['of Reaping', 3, 6, 4, ' life on kill', true, false],
    crit: ['of the Hawk', 5, 10, 5, '% increased crit chance', false, false],
    burnPct: ['of Cinders', 8, 16, 7, '% burn damage', true, false],
    poisonPct: ['of Blight', 8, 16, 7, '% poison damage', true, false],
    thornsPct: ['of Brambles', 10, 18, 9, '% thorns reflection', true, false],
    str: ['of the Titan', 4, 8, 5, ' Strength', true, false],
    dex: ['of the Wind', 4, 8, 5, ' Dexterity', true, false],
    int: ['of the Sage', 4, 8, 5, ' Intelligence', true, false],
    resFire: ['of Embers', 10, 18, 5, '% Fire Resistance', false, false],
    resCold: ['of Rime', 10, 18, 5, '% Cold Resistance', false, false],
    resLight: ['of Grounding', 10, 18, 5, '% Lightning Resistance', false, false],
    resVoid: ['of Warding', 10, 18, 5, '% Void Resistance', false, false],
    resAll: ['of the Prism', 6, 11, 3, '% All Elemental Res', false, false]
  };
  const OFF_PRE: Record<string, any[]> = {
    dmgPct: ['Fierce', 8, 14, 7, '% global damage', true, false],
    elem: ['Emberborn', 7, 13, 6, '% global elemental damage', true, false],
    armor: ['Fortified', 3, 7, 5, ' armor', true, false],
    life: ['Bulwark', 14, 24, 12, ' max life', true, false],
    maxLifePct: ['Vital', 3, 6, 2.5, '% max life', false, true, 3],
    crit: ['Keen', 6, 12, 6, '% increased crit chance', false, false],
    critDmg: ['Ruinous', 10, 18, 8, '% crit damage', true, false],
    aoePct: ['Shattering', 6, 12, 5, '% area of effect', false, false],
    skillDmgPct: ['Runic', 7, 14, 6, '% skill damage', true, false],
    projPct: ['Fletched', 8, 15, 6, '% projectile damage', true, false],
    resAll: ['Prismatic', 6, 12, 3, '% All Elemental Res', false, false]
  };
  const RING_PRE: Record<string, any[]> = {
    life: ['Stout', 12, 22, 12, ' max life', true, false],
    armor: ['Iron', 3, 6, 4, ' armor', true, false],
    regen: ['Mending', 0.8, 1.8, 1, ' life regen/sec', true, true],
    onKill: ['Siphoning', 2, 5, 3, ' life on kill', true, false],
    allStat: ['Paragon', 1, 2, 1, ' to all attributes', false, false],
    dmgPct: ['Fierce', 5, 10, 5, '% global damage', true, false],
    physDmgPct: ['Tempered', 6, 12, 5, '% physical damage', true, false],
    elem: ['Aetheric', 6, 12, 5, '% elemental damage', true, false],
    crit: ['Eagle-Eye', 5, 10, 5, '% increased crit chance', false, false],
    critDmg: ['Cruel', 8, 15, 7, '% crit damage', true, false],
    str: ["Brute's", 4, 8, 4, ' Strength', true, false],
    dex: ['Nimble', 4, 8, 4, ' Dexterity', true, false],
    int: ["Scholar's", 4, 8, 4, ' Intelligence', true, false]
  };
  const RING_SUF: Record<string, any[]> = {
    goldPct: ['of Greed', 8, 15, 6, '% gold find', false, false],
    xpPct: ['of Wisdom', 5, 10, 4, '% bonus XP', false, false],
    flaskPct: ['of Alchemy', 8, 16, 6, '% flask healing', false, false],
    flaskFill: ['of Flowing', 6, 12, 5, '% flask fill gained', false, false],
    dodgeCd: ['of Swiftness', 4, 9, 4, '% dodge recovery', false, false],
    cdr: ['of Mastery', 3, 6, 3, '% skill cooldown recovery', false, false],
    haste: ['of Zeal', 2, 5, 2.5, '% global attack speed', false, false],
    move: ['of Stride', 2, 5, 2, '% move speed', false, false],
    leech: ['of Thirst', 0.4, 0.8, 0.3, '% life leech', false, true],
    proc: ['of Fate', 3, 6, 2.5, '% rune chance', false, false],
    burnPct: ['of Embers', 8, 15, 6, '% burn damage', true, false],
    poisonPct: ['of Decay', 8, 15, 6, '% poison damage', true, false],
    aoePct: ['of Echoes', 5, 10, 4, '% area of effect', false, false],
    skillDmgPct: ['of Power', 6, 12, 5, '% skill damage', true, false],
    resFire: ['of the Hearth', 11, 19, 5, '% Fire Resistance', false, false],
    resCold: ['of the Glacier', 11, 19, 5, '% Cold Resistance', false, false],
    resLight: ['of the Conduit', 11, 19, 5, '% Lightning Resistance', false, false],
    resVoid: ['of the Veil', 11, 19, 5, '% Void Resistance', false, false],
    resAll: ['of Harmony', 7, 12, 3, '% All Elemental Res', false, false]
  };
  const FLASK_PRE: Record<string, any[]> = {
    flaskHeal: ['Brimming', 12, 22, 8, '% extra healing', false, false],
    flaskDur: ['Enduring', 12, 24, 8, '% flask buff duration', false, false],
    flaskCost: ['Thrifty', 6, 14, 4, '% reduced charge cost', false, false],
    flaskInstant: ['Surging', 10, 18, 6, '% bonus instant heal', false, false]
  };
  const FLASK_SUF: Record<string, any[]> = {
    flaskMaxFill: ['Ample', 20, 35, 15, ' max fill', false, false],
    flaskMove: ['of Adrenaline', 10, 18, 5, '% move speed during flask', false, false],
    flaskArmor: ['of Iron Skin', 15, 28, 12, ' armor during flask', false, false],
    flaskCrit: ['of Precision', 12, 22, 8, '% crit chance during flask', false, false],
    flaskRes: ['of Warding', 8, 16, 4, '% all res during flask', false, false],
    flaskHaste: ['of Frenzy', 8, 16, 5, '% attack speed during flask', false, false]
  };
  // Chaos resistance: only starts dropping at mid-tiers (T4+, ilvl 30+), starts low (4-6%), maxes at 20% on select armors
  const CHAOS_ARM_SUF: Record<string, any[]> = {
    resChaos: ['of the Abyss', 4, 6, 2, '% Chaos Resistance', false, false, 4, 20]
  };
  // Evasion, Energy Shield, Essence & Summoner Affix Pools (balanced alongside Armor & Life)
  const EV_ES_PRE: Record<string, any[]> = {
    evasion: ['Fleet', 20, 38, 19, ' Evasion Rating', true, false],
    evasionPct: ['Phantasmal', 8, 15, 6, '% Evasion Rating', false, false],
    maxES: ['Glimmering', 10, 18, 9, ' Energy Shield', true, false],
    esPct: ['Aetheric', 8, 15, 6, '% Energy Shield', false, false]
  };
  const EV_ES_SUF: Record<string, any[]> = {
    esRechargePct: ['of Renewal', 8, 15, 5, '% ES Recharge Rate', false, false],
    esRechargeDelayPct: ['of Swift Recovery', 6, 10, 3, '% Reduced ES Recharge Delay', false, false, 1, 24],
    auraEffPct: ['of Resonance', 4, 8, 3, '% Aura Effect', false, false, 2]
  };
  const SCEPTRE_PRE: Record<string, any[]> = {
    ...WEP_PRE,
    minionDmgPct: ['Shepherd’s', 10, 20, 9, '% Minion Damage', true, false],
    minionLifePct: ['Ossuary', 10, 18, 8, '% Minion Life', true, false],
    maxMinions: ['Sovereign', 1, 1, 0, ' Max Passive Minions', false, false, 4, 2]
  };
  const SCEPTRE_SUF: Record<string, any[]> = {
    ...WEP_SUF,
    minionSpdPct: ['of the Pack', 6, 12, 5, '% Minion Attack Speed', false, false],
    minionCrit: ['of the Grave', 8, 14, 5, '% Minion Crit Chance', false, false],
    minionMarkedDmgPct: ['of the Brand', 8, 15, 6, '% Minion Dmg vs Marked', false, false],
    auraEffPct: ['of the Choir', 5, 10, 4, '% Aura Effect', false, false]
  };
  const BALL_PRE: Record<string, any[]> = {
    ...OFF_PRE,
    essencePct: ['Brimming', 12, 22, 9, '% Increased Essence', false, false, 1, 100],
    maxES: ['Luminous', 12, 22, 10, ' Energy Shield', true, false],
    minionDmgPct: ['Binding', 10, 18, 8, '% Minion Damage', true, false]
  };
  const BALL_SUF: Record<string, any[]> = {
    ...ARM_SUF,
    ...EV_ES_SUF,
    minionSpdPct: ['of Command', 6, 12, 5, '% Minion Attack Speed', false, false]
  };
  const AMULET_PRE: Record<string, any[]> = {
    ...OFF_PRE,
    essenceFlat: ['Hollow-Well', 6, 10, 3, ' Base Essence', false, false, 1, 30],
    maxES: ['Glimmering', 10, 20, 9, ' Energy Shield', true, false]
  };
  const ALL_MODS: Record<string, any[]> = {};
  [
    WEP_PRE,
    WEP_SUF,
    ARM_PRE,
    ARM_SUF,
    OFF_PRE,
    RING_PRE,
    RING_SUF,
    FLASK_PRE,
    FLASK_SUF,
    CHAOS_ARM_SUF,
    EV_ES_PRE,
    EV_ES_SUF,
    SCEPTRE_PRE,
    SCEPTRE_SUF,
    BALL_PRE,
    BALL_SUF,
    AMULET_PRE
  ].forEach((p) => {
    Object.keys(p).forEach((k) => {
      ALL_MODS[k] = p[k];
    });
  });

  const RUNES: Record<string, { name: string; color: string; text: string; svg: string }> = {
    fire: { name: 'Ember rune', color: '#ff7a3d', text: 'Hits can Burn (damage over time)', svg: '<path d="M8 1C8 1 13 5 13 9.5A5 5 0 0 1 3 9.5C3 6.5 5 4.5 5 4.5C5 4.5 5.5 7 7 7C6 5 8 1 8 1Z" fill="#ff7a3d"/>' },
    frost: { name: 'Rime rune', color: '#7fe0ff', text: 'Hits can Chill; 3 chills Freeze', svg: '<path d="M8 1V15M2 4.5L14 11.5M14 4.5L2 11.5M6 2.5L8 4.5L10 2.5M6 13.5L8 11.5L10 13.5" stroke="#7fe0ff" stroke-width="1.6" stroke-linecap="round"/>' },
    venom: { name: 'Venom rune', color: '#8ee05a', text: 'Hits can Poison; stacks without limit', svg: '<path d="M8 2C8 2 13 8 13 11A5 5 0 0 1 3 11C3 8 8 2 8 2Z" fill="#8ee05a"/><circle cx="6.5" cy="11.5" r="1.2" fill="#1b2030"/>' },
    storm: { name: 'Arc rune', color: '#d9a8ff', text: 'Hits can chain to a second foe', svg: '<path d="M9.5 1L3.5 9H8L6.5 15L12.5 7H8L9.5 1Z" fill="#d9a8ff"/>' },
    blood: { name: 'Blood rune', color: '#ff5d7a', text: '+2% life leech', svg: '<path d="M8 14S2 9.8 2 5.8A3.2 3.2 0 0 1 8 4A3.2 3.2 0 0 1 14 5.8C14 9.8 8 14 8 14Z" fill="#ff5d7a"/>' },
    chaos: { name: 'Abyss rune', color: '#e056fd', text: 'Hits can Wither (+18% taken) & +8% elem dmg', svg: '<circle cx="8" cy="8" r="5.5" fill="none" stroke="#e056fd" stroke-width="1.8"/><circle cx="8" cy="8" r="2.2" fill="#ffe066"/>' },
    solar: { name: 'Solar rune', color: '#ffe066', text: '+14% crit damage & +4% base crit scaling', svg: '<circle cx="8" cy="8" r="3.4" fill="#ffe066"/><path d="M8 1V3.5M8 12.5V15M1 8H3.5M12.5 8H15M3 3L4.8 4.8M11.2 11.2L13 13M13 3L11.2 4.8M4.8 11.2L3 13" stroke="#ff9a47" stroke-width="1.4"/>' },
    gale: { name: 'Gale rune', color: '#7be0c3', text: '+8% attack speed & +6% move speed', svg: '<path d="M2 6H11A2 2 0 1 0 11 2M2 10H13A2 2 0 1 1 13 14M2 8H9" fill="none" stroke="#7be0c3" stroke-width="1.6" stroke-linecap="round"/>' },
    aegis: { name: 'Aegis rune', color: '#8fb4ff', text: '+18 armor & +4% all elemental resistance', svg: '<path d="M8 1.5L13.5 4V8.5C13.5 12 8 14.5 8 14.5C8 14.5 2.5 12 2.5 8.5V4Z" fill="none" stroke="#8fb4ff" stroke-width="1.7"/><path d="M8 4.5V11.5M5 8H11" stroke="#ffe066" stroke-width="1.4"/>' },
    shatter: { name: 'Glacier rune', color: '#bdefff', text: '+22% damage vs Chilled/Frozen foes', svg: '<polygon points="8,1 13,8 8,15 3,8" fill="#7fe0ff" stroke="#ffffff" stroke-width="1.1"/>' },
    vamp: { name: 'Crimson rune', color: '#d6336c', text: '+14 life on kill & +1.5% life leech', svg: '<path d="M8 1L12 7L8 15L4 7Z" fill="#d6336c"/><circle cx="8" cy="7" r="1.8" fill="#ffe066"/>' },
    astral: { name: 'Astral rune', color: '#c98aff', text: '+12% skill damage & +6% cooldown recovery', svg: '<polygon points="8,1 9.8,6 15,6.5 11,9.8 12.2,15 8,12 3.8,15 5,9.8 1,6.5 6.2,6" fill="#c98aff"/>' },
    blight: { name: 'Plague rune', color: '#a3e635', text: '+24% poison & burn damage, +6% rune chance', svg: '<circle cx="8" cy="6" r="2.6" fill="#a3e635"/><circle cx="5" cy="11" r="2.3" fill="#8ee05a"/><circle cx="11" cy="11" r="2.3" fill="#8ee05a"/>' },
    titan: { name: 'Titan rune', color: '#f59e0b', text: '+35 max life, +16% melee & physical damage', svg: '<rect x="3" y="3" width="10" height="10" fill="none" stroke="#f59e0b" stroke-width="2"/><rect x="6" y="6" width="4" height="4" fill="#ffe066"/>' },
    phantom: { name: 'Phantom rune', color: '#94a3b8', text: '+10% evade chance, +14% dodge recovery & +8% double-hit', svg: '<path d="M8 2L13 8L8 14L3 8Z" fill="none" stroke="#94a3b8" stroke-width="1.8"/><circle cx="8" cy="8" r="2" fill="#eef0f7"/>' },
    inferno: { name: 'Pyre rune', color: '#ff5233', text: '+32% burn damage & +14% spell/attack AoE', svg: '<path d="M8 1L12 7L10 14L6 14L4 7Z" fill="#ff5233"/><path d="M8 4L10 8L8 12L6 8Z" fill="#ffe066"/>' },
    tempest: { name: 'Fulmination rune', color: '#facc15', text: '+35% chain lightning dmg & +12% overload proc', svg: '<path d="M9 1L4 8H8L6 15L13 7H9Z" fill="#facc15" stroke="#ffffff" stroke-width="0.6"/>' },
    void_eye: { name: 'Oculus rune', color: '#a855f7', text: '+0.6% base weapon crit & +26% crit damage', svg: '<path d="M1.5 8C3.5 4 12.5 4 14.5 8C12.5 12 3.5 12 1.5 8Z" fill="none" stroke="#a855f7" stroke-width="1.6"/><circle cx="8" cy="8" r="2.4" fill="#ffe066"/>' },
    serpent: { name: 'Viper Fang rune', color: '#4ade80', text: '+20% poison chance & +18% dmg vs Poisoned foes', svg: '<path d="M4 2L7 12L10 4L12 13" fill="none" stroke="#4ade80" stroke-width="1.8" stroke-linecap="round"/>' },
    ironclad: { name: 'Bastion rune', color: '#60a5fa', text: '+26 armor, +4% damage reduction & +5% chaos res', svg: '<path d="M8 1.5L13.5 4.5V9.5L8 14.5L2.5 9.5V4.5Z" fill="#253657" stroke="#60a5fa" stroke-width="1.6"/>' },
    chrono: { name: 'Chrono rune', color: '#38bdf8', text: '+10% skill CDR, +10% attack speed & +12% flask fill', svg: '<circle cx="8" cy="8" r="5.5" fill="none" stroke="#38bdf8" stroke-width="1.6"/><path d="M8 4.5V8L10.8 9.6" stroke="#ffe066" stroke-width="1.5" stroke-linecap="round"/>' },
    eclipse: { name: 'Eclipse rune', color: '#f472b6', text: '+18% projectile & elemental damage, +1 arrow pierce', svg: '<circle cx="8" cy="8" r="5.2" fill="#f472b6"/><circle cx="10" cy="7" r="4.2" fill="#161925"/>' },
    corrupt_core: { name: 'Riftheart rune', color: '#ff3b5c', text: '+22% global damage & +30% crit damage, -5% all res', svg: '<polygon points="8,1 14,5 12,14 4,14 2,5" fill="#ff3b5c" stroke="#ffe066" stroke-width="1.1"/>' }
  };

  const UNIQUES: any[] = [
    { base: 'shortbow', req: 5, dmg: [20, 30], name: 'Splitstring', u: 'split', text: 'Fires 3 arrows, each dealing 60% damage', mods: [['wHaste', 8, 15], ['wCrit', 15, 25]] },
    { base: 'shortsword', req: 5, dmg: [18, 26], name: "Viper's Tooth", u: 'viper', text: 'Every hit Poisons. +25% local attack speed', mods: [['wHaste', 20, 30], ['wCrit', 20, 35]] },
    { base: 'wand', req: 6, dmg: [19, 27], name: 'Sparkbranch', u: 'spark', text: 'Fires 2 bolts that chain to nearby foes', mods: [['wElemFlat', 6, 10], ['wHaste', 10, 18]] },
    { base: 'boots', req: 6, def: [4, 8], name: 'Cinderwalkers', u: 'cinder', text: 'Dodging releases fire that Burns everything nearby', mods: [['move', 8, 14], ['elem', 10, 18]] },
    { base: 'ring', req: 8, name: "Miser's Band", u: 'miser', text: '+25% gold find. +1 armor per 60 gold held, up to +25 armor', mods: [['goldPct', 20, 30], ['life', 15, 25]] },
    { base: 'quiver', req: 10, name: 'Bottomless Quiver', u: 'pierce', text: 'Arrows pierce every foe', mods: [['dmgPct', 15, 25], ['haste', 6, 12]] },
    { base: 'focus', req: 10, name: 'Aether Codex', u: 'codex', text: '+30% global elemental damage and spells explode 35% wider', mods: [['elem', 22, 35], ['cdr', 8, 14]] },
    { base: 'sword', req: 12, dmg: [28, 40], name: "Winter's Argument", u: 'shatter', text: 'Hits often Chill without a rune. Hits on Frozen foes deal triple damage', mods: [['wElemFlat', 8, 14], ['wCrit', 20, 35]] },
    { base: 'belt', req: 14, flasks: 5, name: "Alchemist's Harness", u: 'alch', text: 'Always 5 flask slots. +40% flask healing and +50% flask fill gained', mods: [['life', 25, 45], ['flaskFill', 20, 35]] },
    { base: 'shield', req: 16, def: [14, 24], name: 'Mirror Ward', u: 'mirror', text: 'Being hit releases a blast for 250% damage', mods: [['armor', 10, 18], ['dmgReduce', 3, 6]] },
    { base: 'helm', req: 18, def: [10, 16], name: 'Crown of the Last Stand', u: 'last', text: '+90% damage while below 40% life', mods: [['armor', 8, 14], ['critDmg', 20, 35]] },
    { base: 'gloves', req: 20, def: [6, 11], name: 'Dull Knuckles', u: 'dull', text: 'You can never crit. +55% damage', mods: [['haste', 10, 18], ['armor', 6, 12]] },
    { base: 'amulet', req: 22, name: 'Second Thought', u: 'rolls', text: 'Dodging releases a storm of damage', mods: [['dodgeCd', 12, 22], ['cdr', 8, 16]] },
    { base: 'ring', req: 24, name: 'Twin Echo', u: 'echo', text: '20% chance for a hit to strike twice', mods: [['allStat', 2, 4], ['life', 20, 35]] },
    { base: 'longsword', req: 28, dmg: [65, 88], name: 'Oathbreaker', u: 'wave', text: 'Every swing throws a blade wave. 15% slower attacks', mods: [['wPct', 45, 75], ['wCritDmg', 30, 50]] },
    { base: 'bow', req: 32, dmg: [55, 75], name: 'The Long Rot', u: 'plague', text: 'Every hit Poisons. Poison spreads when its host dies', mods: [['wElemFlat', 16, 26], ['wHaste', 15, 25]] },
    { base: 'staff', req: 36, dmg: [75, 102], name: 'Pyre Choir', u: 'pyre', text: 'Every hit Burns. Burning foes explode on death', mods: [['wElemFlat', 22, 34], ['wElemPct', 35, 60]] },
    { base: 'armor', req: 40, def: [18, 28], name: 'Glass Oath', u: 'glass', text: '+60% damage, 35% less max life', mods: [['critDmg', 35, 60], ['elem', 25, 40]] },
    { base: 'greaves', req: 42, def: [14, 22], name: 'Skyfall Greaves', u: 'sky', text: 'Triple jump. +45% damage while airborne', mods: [['move', 12, 20], ['dodgeCd', 10, 18]] },
    { base: 'belt', req: 45, flasks: [3, 4], name: 'Hungry Cord', u: 'hungry', text: 'Triple life leech. No healing between rooms', mods: [['life', 45, 70], ['armor', 12, 20]] },
    { base: 'staff', req: 50, dmg: [110, 145], name: 'Stormspine', u: 'spine', text: 'Every hit arcs to another foe. 25% less direct damage', mods: [['wElemFlat', 30, 45], ['wHaste', 22, 34]] },
    { base: 'heavybow', req: 55, dmg: [140, 185], name: 'Siegebreaker', u: 'siege', text: 'Arrows pierce all foes and deal +45% damage from afar', mods: [['wPct', 65, 100], ['wCrit', 30, 55]] },
    { base: 'greatsword', req: 60, dmg: [165, 220], name: 'Tombstone', u: 'tomb', text: 'Massive shockwave on hit. +90% crit damage', mods: [['wPct', 70, 110], ['wFlat', 25, 40]] },
    { base: 'hammer', req: 65, dmg: [190, 255], name: 'Worldbreaker', u: 'world', text: 'Slams unleash earthshatter blasts on every hit. Stuns non-bosses briefly', mods: [['wPct', 80, 125], ['wCritDmg', 60, 95]] },
    // 18 New Expansion Uniques across all gear categories & Rain lore
    { base: 'helm', req: 15, def: [12, 20], name: 'Salt-Cured Mask', u: 'saltmask', text: '+18% All Elemental Res & +20% armor. Immune to Freeze', mods: [['resAll', 12, 20], ['life', 35, 60]] },
    { base: 'armor', req: 26, def: [26, 38], name: 'Prismatic Lensplate', u: 'lensplate', text: '+22% All Elemental Res, +25% elemental damage, +15% AoE', mods: [['resAll', 14, 22], ['elem', 20, 35]] },
    { base: 'gloves', req: 30, def: [12, 20], name: 'Scrivener’s Ink-Grips', u: 'inkgrips', text: '+25% skill damage & +18% cooldown recovery', mods: [['skillDmgPct', 18, 30], ['cdr', 10, 18]] },
    { base: 'boots', req: 34, def: [14, 22], name: 'Tallow-Striders', u: 'tallowboots', text: '+20% move speed & +40% burn damage. Leaves searing wake on dodge', mods: [['move', 14, 22], ['burnPct', 28, 45]] },
    { base: 'greaves', req: 48, def: [22, 34], name: 'Iron Orchard Sabatons', u: 'rustgreaves', text: '+35% armor & +8% damage reduction. +1% damage per 12 armor', mods: [['armor', 28, 46], ['dmgReduce', 5, 9]] },
    { base: 'shield', req: 38, def: [30, 46], name: 'Hush-Bell Bulwark', u: 'hushshield', text: '+20% All Res, +10% Chaos Res & +8% damage reduction', mods: [['armor', 24, 42], ['resAll', 12, 20]] },
    { base: 'quiver', req: 44, name: 'Rain-Feather Quiver', u: 'rainquiver', text: '+25% projectile damage, +18% bow speed & +20% crit chance', mods: [['projPct', 18, 32], ['haste', 12, 20]] },
    { base: 'focus', req: 52, name: 'Cistern Grimoire', u: 'cisterntome', text: '+45% skill damage, +22% CDR & +30% AoE', mods: [['elem', 30, 48], ['cdr', 14, 24]] },
    { base: 'ring', req: 35, name: 'Band of the Hollow Pipe', u: 'pipering', text: '+12% Chaos Resistance, +14% All Elemental Res & +15% max life', mods: [['resAll', 10, 16], ['life', 45, 75]] },
    { base: 'ring', req: 58, name: 'Singularity Signet', u: 'voidsignet', text: '+45% crit damage, +20% skill damage & +18% AoE', mods: [['critDmg', 32, 55], ['allStat', 4, 8]] },
    { base: 'amulet', req: 46, name: 'Pendant of Seven Rains', u: 'sevenpendant', text: '+15% All Res, +12% Chaos Res, +30% elemental dmg & +15% XP', mods: [['resAll', 12, 18], ['elem', 24, 40]] },
    { base: 'amulet', req: 68, name: 'Heart of the Cistern', u: 'cisternheart', text: '+28% max life, +25 life regen/sec & +35% global damage', mods: [['maxLifePct', 14, 24], ['regen', 10, 20]] },
    { base: 'belt', req: 62, flasks: 5, name: 'Gleaner’s Master Sash', u: 'gleanersash', text: 'Always 5 flask slots. +45% flask duration & +30% global damage', mods: [['life', 65, 105], ['flaskFill', 25, 45]] },
    { base: 'shortsword', req: 42, dmg: [88, 120], name: 'Needle of Dry Harbor', u: 'harborneedle', text: '+40% attack speed, +25% evade & +2.5% weapon base crit', mods: [['wHaste', 25, 40], ['wCritFlat', 1.8, 3.0]] },
    { base: 'sword', req: 56, dmg: [125, 168], name: 'Glassblade of the Lensmaker', u: 'lensblade', text: '+85% crit damage & hits shatter into arcs of prismatic light', mods: [['wPct', 60, 95], ['wCritDmg', 45, 75]] },
    { base: 'wand', req: 64, dmg: [148, 195], name: 'Quill of the Black Archive', u: 'archivequill', text: 'Spells echo wider (+40% AoE) & hits always Wither foes', mods: [['wElemFlat', 34, 52], ['skillDmgPct', 35, 58]] },
    { base: 'bow', req: 70, dmg: [178, 235], name: 'Wick-King’s Emberbow', u: 'wickbow', text: 'Every arrow Ignites & explodes Burning targets on crit', mods: [['wFireFlat', 32, 50], ['wCritDmg', 55, 85]] },
    { base: 'greatsword', req: 76, dmg: [230, 305], name: 'Cistern-Cleaver', u: 'cisterncleaver', text: '+40% global dmg, +120% crit dmg & +25% double-hit chance', mods: [['wPct', 90, 140], ['wCritDmg', 65, 100]] },
    ...EXTRA_UNIQUES.map((eu) => ({ ...eu }))
  ];
  const SYN = [
    ['fire', 'venom', 'Toxic Fire: Burn deals +60% to Poisoned foes'],
    ['frost', 'storm', 'Superconduct: chains deal double to Chilled foes'],
    ['fire', 'storm', 'Wildfire: chains always Burn'],
    ['venom', 'blood', 'Sanguine: leech also works on Poison damage'],
    ['chaos', 'blight', 'Entropy Rot: +40% DoT & Wither uptime'],
    ['solar', 'fire', 'Helios: +35% crit damage against Burning foes'],
    ['gale', 'astral', 'Tempest Flow: +12% CDR & +12% attack speed'],
    ['aegis', 'vamp', 'Immortal Bastion: +6% damage reduction & +25 life on kill'],
    ['titan', 'ironclad', 'Colossus Frame: +25% Max Life & +120% Thorns Blast'],
    ['phantom', 'void_eye', 'Shadow Precision: +16% Double-Hit & +45% Crit Damage'],
    ['inferno', 'tempest', 'Cataclysm Arc: +40% Elemental Dmg & +20% Overload Proc'],
    ['serpent', 'blight', 'Blight Lord: Poison spreads on death & +45% Poison Dmg'],
    ['chrono', 'eclipse', 'Starlight Tempo: +18% Haste, +15% CDR & +25% Proj Dmg'],
    ['corrupt_core', 'chaos', 'Rift Resonance: +30% Global Damage & +12% Chaos Res']
  ];

  const SKILLS: Record<string, SkillDef> = SKILLS_DATA;

  const DEPTH_BONUS_MILESTONES = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 26, 28, 30
  ];

  const BASE_SVG: Record<string, string> = {
    shortsword: '<path d="M19 5L21 7L11 17L9 15Z" fill="#d9e0f2"/><path d="M7 13L11 17L9 19L5 15Z" fill="#f2c14e"/><path d="M6 18L4 20" stroke="#8a6a4a" stroke-width="2.5"/>',
    sword: '<path d="M20 3L22 5L10 17L8 15Z" fill="#eef0f7"/><path d="M6 13L11 18L9 19L5 15Z" fill="#f2c14e"/><path d="M6 18L3 21" stroke="#8a6a4a" stroke-width="2.5"/>',
    longsword: '<path d="M21 2L22.5 3.5L9 17L7.5 15.5Z" fill="#eef0f7"/><path d="M5 13L11 19" stroke="#f2c14e" stroke-width="2.2"/><path d="M6 18L2.5 21.5" stroke="#8a6a4a" stroke-width="2.5"/>',
    greatsword: '<path d="M20 1L23 4L10 17L7 14Z" fill="#cfd6eb"/><path d="M18 4L9 13" stroke="#9aa3bf" stroke-width="1.2"/><path d="M4 12L12 20" stroke="#f2c14e" stroke-width="2.8"/><path d="M6 18L2 22" stroke="#8a6a4a" stroke-width="3"/>',
    hammer: '<rect x="11" y="3" width="10" height="7" rx="1" transform="rotate(45 16 6.5)" fill="#9aa3bf" stroke="#eef0f7" stroke-width="1.2"/><line x1="15" y1="8" x2="3" y2="20" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/>',
    shortbow: '<path d="M15 4C8 7 8 17 15 20" fill="none" stroke="#c48a54" stroke-width="2.4"/><line x1="15" y1="4" x2="15" y2="20" stroke="#ddd" stroke-width="1"/><line x1="6" y1="12" x2="20" y2="12" stroke="#f2c14e" stroke-width="1.4"/>',
    bow: '<path d="M16 2C7 6 7 18 16 22" fill="none" stroke="#a66c3e" stroke-width="2.6"/><line x1="16" y1="2" x2="16" y2="22" stroke="#ddd" stroke-width="1.2"/><line x1="5" y1="12" x2="21" y2="12" stroke="#f2c14e" stroke-width="1.5"/>',
    heavybow: '<path d="M17 2C6 5 6 19 17 22" fill="none" stroke="#7882a4" stroke-width="3.4"/><path d="M17 2C11 6 11 18 17 22" fill="none" stroke="#f2c14e" stroke-width="1"/><line x1="17" y1="2" x2="17" y2="22" stroke="#fff" stroke-width="1.2"/><line x1="4" y1="12" x2="22" y2="12" stroke="#ff9a47" stroke-width="2"/>',
    wand: '<line x1="5" y1="19" x2="17" y2="7" stroke="#b07a4f" stroke-width="2.6" stroke-linecap="round"/><circle cx="18" cy="6" r="3" fill="#7fe0ff"/><circle cx="18" cy="6" r="1.3" fill="#fff"/>',
    staff: '<line x1="4" y1="21" x2="17" y2="8" stroke="#8a5a3c" stroke-width="2.6" stroke-linecap="round"/><path d="M16 4L21 4L20 9L15 8Z" fill="#f2c14e"/><circle cx="18.5" cy="6" r="2.2" fill="#d9a8ff"/>',
    quiver: '<path d="M9 7L16 5L14 20L8 19Z" fill="#9c6844"/><line x1="10" y1="7" x2="10" y2="3" stroke="#fff" stroke-width="1.4"/><line x1="13" y1="6" x2="14" y2="2.5" stroke="#ff6b6b" stroke-width="1.4"/><line x1="15" y1="6" x2="17" y2="3.5" stroke="#fff" stroke-width="1.4"/>',
    focus: '<rect x="6" y="4" width="12" height="16" rx="1.5" fill="#5e438f" stroke="#b99cff" stroke-width="1.5"/><path d="M12 8L14.5 12L12 16L9.5 12Z" fill="#7fe0ff"/><line x1="8" y1="4" x2="8" y2="20" stroke="#f2c14e" stroke-width="1.5"/>',
    shield: '<path d="M5 4H19V12C19 17 12 21 12 21C12 21 5 17 5 12Z" fill="#6b759c" stroke="#cfd6eb" stroke-width="1.5"/><path d="M12 6V18M7 10H17" stroke="#f2c14e" stroke-width="1.6"/>',
    helm: '<path d="M6 14C6 7 9 5 12 5C15 5 18 7 18 14V19H14V14H10V19H6Z" fill="#8b95b8" stroke="#cfd6eb" stroke-width="1.2"/><rect x="8" y="10" width="8" height="2" fill="#161925"/>',
    armor: '<path d="M6 5L10 4L12 6L14 4L18 5L20 9L17 11V20H7V11L4 9Z" fill="#6d789e" stroke="#cfd6eb" stroke-width="1.2"/><path d="M12 7V19" stroke="#f2c14e" stroke-width="1.3"/>',
    gloves: '<path d="M6 10H10V6H14V10H18V18H6Z" fill="#8a6a4a" stroke="#d8b26e" stroke-width="1.2"/>',
    belt: '<rect x="3" y="8" width="18" height="7" rx="1" fill="#8a5a3c" stroke="#c48a54" stroke-width="1.2"/><rect x="9" y="7" width="6" height="9" fill="none" stroke="#f2c14e" stroke-width="1.8"/>',
    greaves: '<path d="M6 4H18V12L16 20H13V11H11V20H8L6 12Z" fill="#6b759c" stroke="#cfd6eb" stroke-width="1.2"/>',
    boots: '<path d="M7 5H13V14H19V19H7Z" fill="#7a563b" stroke="#c48a54" stroke-width="1.2"/>',
    amulet: '<path d="M7 5C7 10 17 10 17 5" fill="none" stroke="#f2c14e" stroke-width="1.6"/><circle cx="12" cy="14" r="4.5" fill="#d9a8ff" stroke="#f2c14e" stroke-width="1.6"/>',
    ring: '<circle cx="12" cy="13" r="6" fill="none" stroke="#f2c14e" stroke-width="2.6"/><circle cx="12" cy="6.5" r="2.2" fill="#7fe0ff"/>',
    flask: '<rect x="9" y="3" width="6" height="3" fill="#c48a54"/><path d="M10 6H14V9L18 14V20H6V14L10 9Z" fill="#b83244" stroke="#eef0f7" stroke-width="1.3"/><rect x="8" y="14" width="8" height="4" fill="#ff5d6c"/>',
    // Distinct Pure ES (Robes, Silk Circlets, Velvet Gloves, Satin Slippers)
    es_circlet: '<path d="M4 15C5 10 8 8 12 8C16 8 19 10 20 15" fill="none" stroke="#c98aff" stroke-width="2.2"/><path d="M6 15C8 12 16 12 18 15" fill="none" stroke="#f2c14e" stroke-width="1.2"/><polygon points="12,4 14.5,9 12,13 9.5,9" fill="#7fe0ff" stroke="#fff" stroke-width="1"/>',
    es_vestment: '<path d="M8 4L12 7L16 4L19 8L16 11L19 21H5L8 11L5 8Z" fill="#2b265c" stroke="#9bf2ea" stroke-width="1.2"/><path d="M10 7L12 10L14 7V21H10Z" fill="#4f3d8f"/><path d="M12 10V20" stroke="#7fe0ff" stroke-width="1.4"/><path d="M6 19H18" stroke="#f2c14e" stroke-width="1.2"/>',
    es_silk: '<path d="M7 11C7 7 9 6 11 6H14C16 6 17 8 17 11V19H7Z" fill="#3b2f6e" stroke="#9bf2ea" stroke-width="1.2"/><path d="M7 16H17" stroke="#f2c14e" stroke-width="1.5"/><circle cx="12" cy="12" r="1.6" fill="#7fe0ff"/>',
    es_slippers: '<path d="M7 9H12V14C15 14 19 13 20 16C20 18.5 18 19 15 19H7Z" fill="#3a2f6b" stroke="#9bf2ea" stroke-width="1.2"/><circle cx="14" cy="16" r="1.4" fill="#7fe0ff"/>',
    // Distinct Pure Evasion (Hooded Cloaks, Buckled Leather Jerkins, Leather Bracers, Swift Striders)
    ev_hood: '<path d="M5 18L7 8C8 5 10 4 12 4C15 4 17 6 18 10L19 18L15 16L12 18L9 16Z" fill="#254032" stroke="#54d17a" stroke-width="1.2"/><path d="M9 10C10 8 14 8 15 10C15 13 13.5 15 12 15C10.5 15 9 13 9 10Z" fill="#10141f"/>',
    ev_garb: '<path d="M4 7L9 4L12 6L15 4L20 7L18 19L15 17V20H9V17L6 19Z" fill="#243d30" stroke="#54d17a" stroke-width="1.2"/><path d="M8 6L16 17" stroke="#c48a54" stroke-width="2"/><rect x="11" y="10.5" width="3" height="3" fill="#f2c14e"/>',
    ev_wraps: '<path d="M7 8H17V18H7Z" fill="#5e3e28" stroke="#54d17a" stroke-width="1.2"/><line x1="7" y1="11" x2="17" y2="11" stroke="#c48a54" stroke-width="1.5"/><line x1="7" y1="15" x2="17" y2="15" stroke="#c48a54" stroke-width="1.5"/><rect x="10.5" y="10" width="3" height="2" fill="#f2c14e"/>',
    ev_striders: '<path d="M7 6H13V14H19V19H7Z" fill="#385442" stroke="#54d17a" stroke-width="1.2"/><rect x="7" y="6" width="6" height="3" fill="#8a5a3c"/><path d="M5 13L7 12V15L4 15Z" fill="#a8f288"/>',
    // Distinct Hybrids (Brigandine AR+EV, Templar Saintplate AR+ES, Shadowsilk EV+ES)
    hy_ar_ev_helm: '<path d="M6 14C6 7 9 5 12 5C15 5 18 7 18 14V18H6Z" fill="#5e687d" stroke="#54d17a" stroke-width="1.2"/><path d="M7 11H17" stroke="#10131e" stroke-width="2"/><circle cx="9" cy="8" r="0.9" fill="#f2c14e"/><circle cx="15" cy="8" r="0.9" fill="#f2c14e"/>',
    hy_ar_ev_chest: '<path d="M6 5L12 6L18 5L19 10L16 12V20H8V12L5 10Z" fill="#5c4e41" stroke="#9aa8bf" stroke-width="1.3"/><line x1="8" y1="10" x2="16" y2="10" stroke="#cfd6eb" stroke-width="1.4"/><line x1="8" y1="14" x2="16" y2="14" stroke="#cfd6eb" stroke-width="1.4"/><circle cx="10" cy="12" r="0.9" fill="#f2c14e"/><circle cx="14" cy="12" r="0.9" fill="#f2c14e"/>',
    hy_ar_ev_gloves: '<path d="M6 10H10V7H14V10H18V18H6Z" fill="#5c5145" stroke="#54d17a" stroke-width="1.2"/><rect x="8" y="12" width="8" height="2" fill="#9aa8bf"/>',
    hy_ar_ev_boots: '<path d="M7 5H13V14H19V19H7Z" fill="#5c5145" stroke="#54d17a" stroke-width="1.2"/><rect x="7" y="11" width="6" height="2.5" fill="#9aa8bf"/>',
    hy_ar_es_helm: '<path d="M5 17V9L8 12L12 5L16 12L19 9V17Z" fill="#7a88ad" stroke="#f2c14e" stroke-width="1.2"/><circle cx="12" cy="12" r="2" fill="#7fe0ff"/>',
    hy_ar_es_chest: '<path d="M6 5L10 4L12 6L14 4L18 5L20 9L17 11V20H7V11L4 9Z" fill="#6d789e" stroke="#7fe0ff" stroke-width="1.2"/><path d="M10 8H14V20L12 18L10 20Z" fill="#2c3d75" stroke="#f2c14e" stroke-width="1"/><circle cx="12" cy="12" r="1.4" fill="#7fe0ff"/>',
    hy_ar_es_gloves: '<path d="M6 10H10V6H14V10H18V18H6Z" fill="#6b759c" stroke="#7fe0ff" stroke-width="1.2"/><circle cx="12" cy="14" r="1.6" fill="#7fe0ff"/>',
    hy_ar_es_boots: '<path d="M7 5H13V14H19V19H7Z" fill="#6b759c" stroke="#7fe0ff" stroke-width="1.2"/><path d="M8 9H12" stroke="#f2c14e" stroke-width="1.4"/>',
    hy_ev_es_helm: '<path d="M5 18L7 8C8 5 10 4 12 4C15 4 17 6 18 10L19 18L12 16Z" fill="#211d3a" stroke="#7fe0ff" stroke-width="1.2"/><path d="M8 12H16V15L12 16L8 15Z" fill="#3a2f6b"/><line x1="9" y1="11" x2="15" y2="11" stroke="#7fe0ff" stroke-width="1.3"/>',
    hy_ev_es_chest: '<path d="M5 6L10 4L12 7L14 4L19 6L17 20L14 18V21H10V18L7 20Z" fill="#1e2238" stroke="#c98aff" stroke-width="1.2"/><path d="M11 7H13V19H11Z" fill="#7fe0ff"/>',
    hy_ev_es_gloves: '<path d="M7 9H17V18H7Z" fill="#23203d" stroke="#c98aff" stroke-width="1.2"/><path d="M9 12L12 10L15 12L12 15Z" fill="#7fe0ff"/>',
    hy_ev_es_boots: '<path d="M7 6H13V14H19V19H7Z" fill="#23203d" stroke="#c98aff" stroke-width="1.2"/><line x1="7" y1="15" x2="18" y2="15" stroke="#7fe0ff" stroke-width="1.2"/>',
    // Distinct Summoner Sceptres & Essence Orbs
    sceptre_bone: '<line x1="5" y1="20" x2="15" y2="10" stroke="#c9bfa8" stroke-width="2.6" stroke-linecap="round"/><path d="M13 6C13 3.5 18.5 3.5 19.5 7C20.5 10 16 12 14 10Z" fill="#e8eef5" stroke="#9bf2ea" stroke-width="1.3"/><circle cx="16.5" cy="7.5" r="1.5" fill="#7fe0ff"/>',
    sceptre_prism: '<line x1="5" y1="20" x2="15" y2="10" stroke="#7a8eb8" stroke-width="2.6" stroke-linecap="round"/><polygon points="17,3 21,7.5 17,12 13,7.5" fill="#7fe0ff" stroke="#ffffff" stroke-width="1.2"/><circle cx="17" cy="7.5" r="1.6" fill="#d9a8ff"/>',
    sceptre_storm: '<line x1="5" y1="20" x2="14" y2="11" stroke="#4f5f8c" stroke-width="2.6" stroke-linecap="round"/><path d="M13 8L18 3L16 8L21 7L15 13Z" fill="#ffe066" stroke="#7fe0ff" stroke-width="1"/>',
    sceptre_tallow: '<line x1="5" y1="20" x2="15" y2="10" stroke="#8a5a3c" stroke-width="2.6" stroke-linecap="round"/><circle cx="17" cy="7" r="4" fill="#d99a4e" stroke="#ffe066" stroke-width="1.3"/><circle cx="17" cy="7" r="1.8" fill="#ff7a3d"/>',
    sceptre_hollow: '<line x1="4" y1="20" x2="15" y2="9" stroke="#3b2654" stroke-width="2.8" stroke-linecap="round"/><circle cx="17" cy="7" r="4.5" fill="#181028" stroke="#e056fd" stroke-width="1.5"/><circle cx="17" cy="7" r="1.8" fill="#9bf2ea"/>',
    ball_glass: '<circle cx="12" cy="12" r="7.5" fill="#18324a" stroke="#9bf2ea" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="#58d4d4"/><circle cx="10" cy="9.5" r="1.6" fill="#fff"/>',
    ball_ink: '<circle cx="12" cy="12" r="7.5" fill="#1f1636" stroke="#c98aff" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="#7c4dff"/><circle cx="10" cy="9.5" r="1.6" fill="#e0b3ff"/>',
    ball_tallow: '<circle cx="12" cy="12" r="7.5" fill="#3a2314" stroke="#ffe066" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="#ff9a47"/><circle cx="10" cy="9.5" r="1.6" fill="#fff2b0"/>',
    ball_abyss: '<circle cx="12" cy="12" r="7.5" fill="#120b21" stroke="#e056fd" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="#9bf2ea"/><circle cx="12" cy="12" r="2" fill="#1a0d2e"/>'
  };

  const UNIQUE_SVG: Record<string, string> = {
    split: '<path d="M15 2C7 6 7 18 15 22" fill="none" stroke="#c48a54" stroke-width="2.6"/><line x1="15" y1="2" x2="15" y2="22" stroke="#eef0f7" stroke-width="1.1"/><line x1="6" y1="12" x2="21" y2="7" stroke="#ffe066" stroke-width="1.5"/><line x1="5" y1="12" x2="22" y2="12" stroke="#54d17a" stroke-width="1.7"/><line x1="6" y1="12" x2="21" y2="17" stroke="#ffe066" stroke-width="1.5"/><circle cx="21" cy="7" r="1.2" fill="#fff"/><circle cx="22" cy="12" r="1.2" fill="#fff"/><circle cx="21" cy="17" r="1.2" fill="#fff"/>',
    viper: '<path d="M19 4C21 4 21 7 19 9L11 17L9 15L17 7C17 5 18 4 19 4Z" fill="#8ee05a" stroke="#54d17a" stroke-width="0.9"/><path d="M7 13L11 17L9 19L5 15Z" fill="#3a415c"/><path d="M6 18L3.5 20.5" stroke="#8a5a3c" stroke-width="2.4"/><circle cx="19" cy="13" r="1.3" fill="#8ee05a"/><circle cx="16" cy="17" r="1" fill="#54d17a"/>',
    spark: '<line x1="4" y1="20" x2="14" y2="10" stroke="#7c5c3e" stroke-width="2.6" stroke-linecap="round"/><path d="M14 10L16 5L21 4M14 10L19 9L21 14" fill="none" stroke="#f2c14e" stroke-width="1.8"/><path d="M17 6L22 2M18 11L22 15" stroke="#7fe0ff" stroke-width="1.6" stroke-linecap="round"/><circle cx="14" cy="10" r="2.2" fill="#7fe0ff"/>',
    cinder: '<path d="M6 6H12V14H19V19H6Z" fill="#4f2326" stroke="#ff7a3d" stroke-width="1.3"/><path d="M4 17C3 14 5 12 6 14C7 11 9 12 8 15" fill="#ff9a47"/><path d="M12 19H19V17H12Z" fill="#f2c14e"/><path d="M7 9H11V11H7Z" fill="#ff5d6c"/>',
    miser: '<circle cx="12" cy="14" r="6" fill="none" stroke="#f2c14e" stroke-width="2.8"/><circle cx="12" cy="6.5" r="3" fill="#ffe066" stroke="#b88635" stroke-width="1"/><circle cx="7" cy="9" r="2" fill="#f2c14e"/><circle cx="17" cy="9" r="2" fill="#f2c14e"/><text x="12" y="8" font-size="4.5" text-anchor="middle" fill="#5c3d0c" font-weight="bold">$</text>',
    pierce: '<path d="M8 8L17 6L15 21H9Z" fill="#352a4f" stroke="#b99cff" stroke-width="1.4"/><line x1="10" y1="8" x2="9" y2="2" stroke="#7fe0ff" stroke-width="1.6"/><line x1="12.5" y1="7" x2="12.5" y2="1.5" stroke="#fff" stroke-width="1.7"/><line x1="15" y1="7" x2="17" y2="2" stroke="#7fe0ff" stroke-width="1.6"/><path d="M10 14L12.5 11L15 14L12.5 17Z" fill="#7fe0ff"/>',
    codex: '<rect x="5" y="4" width="14" height="16" rx="1.5" fill="#292459" stroke="#7fe0ff" stroke-width="1.5"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="#f2c14e" stroke-width="1.2"/><path d="M12 7V17M7 12H17" stroke="#d9a8ff" stroke-width="1.3"/><circle cx="19" cy="5" r="1.4" fill="#ffe066"/><circle cx="4" cy="18" r="1.4" fill="#7fe0ff"/>',
    shatter: '<path d="M20 2L22 5L14 13L11 13L10 16L8 14L16 6Z" fill="#bdefff" stroke="#7fe0ff" stroke-width="1.2"/><path d="M16 5L19 3M13 8L15 11" stroke="#fff" stroke-width="1.1"/><path d="M6 13L11 18L9 19L5 15Z" fill="#7fa8ff"/><path d="M6 18L3 21" stroke="#3a4570" stroke-width="2.5"/>',
    alch: '<rect x="2" y="8" width="20" height="7" rx="1" fill="#5e3e28" stroke="#c48a54" stroke-width="1.2"/><rect x="4" y="10" width="2.5" height="6" fill="#ff5d6c"/><rect x="7.5" y="10" width="2.5" height="6" fill="#54d17a"/><rect x="11" y="9.5" width="2.5" height="7" fill="#7fe0ff"/><rect x="14.5" y="10" width="2.5" height="6" fill="#f2c14e"/><rect x="18" y="10" width="2.5" height="6" fill="#d9a8ff"/>',
    mirror: '<path d="M5 4H19V12C19 17 12 21 12 21C12 21 5 17 5 12Z" fill="#46658c" stroke="#bdefff" stroke-width="1.6"/><polygon points="12,6 16,11 12,17 8,11" fill="#7fe0ff" stroke="#fff" stroke-width="1"/><line x1="7" y1="8" x2="10" y2="11" stroke="#fff" stroke-width="1"/>',
    last: '<path d="M5 15C5 8 8 5 12 5C16 5 19 8 19 15V20H15V14H9V20H5Z" fill="#b83244" stroke="#f2c14e" stroke-width="1.3"/><path d="M6 5L8 2L11 5L12 1.5L13 5L16 2L18 5" fill="#ffe066"/><rect x="8" y="10" width="8" height="2" fill="#161925"/>',
    dull: '<path d="M5 10H10V6H14V10H19V19H5Z" fill="#59627d" stroke="#cfd6eb" stroke-width="1.4"/><path d="M6 9L7 6M10 6L12 4L14 6M17 9L18 6" stroke="#f2c14e" stroke-width="1.6"/><rect x="7" y="13" width="10" height="3" fill="#3a415c"/>',
    rolls: '<path d="M7 4C7 9 17 9 17 4" fill="none" stroke="#7fe0ff" stroke-width="1.5"/><path d="M9 10H15L12 14L15 18H9L12 14Z" fill="#d9a8ff" stroke="#f2c14e" stroke-width="1.4"/><circle cx="12" cy="14" r="1.4" fill="#fff"/>',
    echo: '<circle cx="9.5" cy="13" r="5" fill="none" stroke="#7fe0ff" stroke-width="2.2"/><circle cx="14.5" cy="11" r="5" fill="none" stroke="#d9a8ff" stroke-width="2.2"/><circle cx="12" cy="6" r="1.6" fill="#fff"/>',
    wave: '<path d="M21 2L22.5 3.5L9 17L7.5 15.5Z" fill="#eef0f7"/><path d="M11 4C16 4 20 8 20 14" fill="none" stroke="#7fe0ff" stroke-width="2" stroke-linecap="round"/><path d="M13 7C16 7 18 9 18 12" fill="none" stroke="#bdefff" stroke-width="1.2"/><path d="M5 13L11 19" stroke="#f2c14e" stroke-width="2.2"/><path d="M6 18L2.5 21.5" stroke="#8a6a4a" stroke-width="2.5"/>',
    plague: '<path d="M16 2C7 6 7 18 16 22" fill="none" stroke="#4f8f5b" stroke-width="3"/><circle cx="12" cy="6" r="1.8" fill="#8ee05a"/><circle cx="10" cy="12" r="2" fill="#95f279"/><circle cx="12" cy="18" r="1.8" fill="#8ee05a"/><line x1="16" y1="2" x2="16" y2="22" stroke="#8ee05a" stroke-width="1.1"/><line x1="5" y1="12" x2="21" y2="12" stroke="#d9ff8f" stroke-width="1.6"/>',
    pyre: '<line x1="4" y1="21" x2="16" y2="9" stroke="#5e3328" stroke-width="2.8" stroke-linecap="round"/><path d="M14 8L20 10L18 4Z" fill="#f2c14e"/><path d="M17 1C17 1 22 4 21 8C20 10 15 9 15 6C15 3.5 17 1 17 1Z" fill="#ff7a3d"/><circle cx="17.5" cy="6" r="1.5" fill="#ffe066"/>',
    glass: '<path d="M6 5L10 4L12 6L14 4L18 5L20 9L17 11V20H7V11L4 9Z" fill="#9e2438" stroke="#ff9aa8" stroke-width="1.3"/><path d="M8 7L13 12L10 18M16 8L12 13L15 17" stroke="#ffcfd6" stroke-width="1.1"/><circle cx="12" cy="10" r="1.6" fill="#ff5d6c"/>',
    sky: '<path d="M6 4H18V12L16 20H13V11H11V20H8L6 12Z" fill="#6ec4eb" stroke="#eef0f7" stroke-width="1.2"/><path d="M6 8L2 5L4 10L1 11L6 12M18 8L22 5L20 10L23 11L18 12" fill="#bdefff"/>',
    hungry: '<rect x="3" y="8" width="18" height="7" rx="1" fill="#5e1b26" stroke="#ff5d6c" stroke-width="1.3"/><path d="M9 8L10.5 12L12 8L13.5 12L15 8" fill="#fff"/><path d="M9 15L10.5 11.5L12 15L13.5 11.5L15 15" fill="#ff9a47"/>',
    spine: '<line x1="4" y1="21" x2="16" y2="9" stroke="#3c4570" stroke-width="2.8"/><circle cx="10" cy="15" r="1.6" fill="#d9a8ff"/><circle cx="13" cy="12" r="1.8" fill="#7fe0ff"/><path d="M17 3L14 8H19L16 13" fill="none" stroke="#d9a8ff" stroke-width="2" stroke-linecap="round"/>',
    siege: '<path d="M17 2C6 5 6 19 17 22" fill="none" stroke="#59627d" stroke-width="3.8"/><path d="M17 2C11 7 11 17 17 22" fill="none" stroke="#f2c14e" stroke-width="1.4"/><rect x="4" y="10.5" width="18" height="3" fill="#8a6a4a"/><path d="M19 9L23 12L19 15Z" fill="#ff9a47"/>',
    tomb: '<path d="M18 1L22 5L10 17L6 13Z" fill="#4f5670" stroke="#cfd6eb" stroke-width="1.2"/><path d="M16 4L10 10M13 6L16 9" stroke="#7fe0ff" stroke-width="1.2"/><path d="M4 12L12 20" stroke="#9aa3bf" stroke-width="2.8"/><path d="M6 18L2 22" stroke="#3a415c" stroke-width="3"/>',
    world: '<rect x="10" y="2" width="12" height="9" rx="1" transform="rotate(45 16 6.5)" fill="#5c3d2e" stroke="#f2c14e" stroke-width="1.5"/><path d="M13 5L17 7L15 10" stroke="#ff7a3d" stroke-width="1.5" fill="none"/><line x1="15" y1="8" x2="3" y2="20" stroke="#8a6a4a" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="5" r="1.4" fill="#ffe066"/>',
    sunreaver: '<path d="M21 1L23 3L10 17L7 14Z" fill="#ff7a3d" stroke="#ffe066" stroke-width="1.2"/><path d="M19 3L9 13" stroke="#fff" stroke-width="1.3"/><circle cx="18" cy="6" r="3" fill="#ffe066" opacity="0.65"/><path d="M4 12L12 20" stroke="#f2c14e" stroke-width="2.8"/><path d="M6 18L2 22" stroke="#6e2323" stroke-width="3"/>',
    eclipsefeather: '<path d="M17 1.5C5 5 5 19 17 22.5" fill="none" stroke="#7fe0ff" stroke-width="3.2"/><path d="M17 2C11 6 11 18 17 22" fill="none" stroke="#c084fc" stroke-width="1.5"/><line x1="17" y1="2" x2="17" y2="22" stroke="#fff" stroke-width="1.2"/><line x1="4" y1="12" x2="22" y2="12" stroke="#7fe0ff" stroke-width="1.8"/><polygon points="20,9 23.5,12 20,15" fill="#ffe066"/>',
    unmaking: '<line x1="4" y1="21" x2="15" y2="10" stroke="#3c2654" stroke-width="2.8" stroke-linecap="round"/><circle cx="17.5" cy="6.5" r="4.5" fill="#231238" stroke="#e056fd" stroke-width="1.8"/><circle cx="17.5" cy="6.5" r="2" fill="#7fe0ff"/><path d="M13 3L22 10M22 3L13 10" stroke="#ffe066" stroke-width="1" opacity="0.7"/>',
    tempusfang: '<path d="M21 2L22.5 3.5L9.5 16.5L8 15Z" fill="#ffe066" stroke="#7fe0ff" stroke-width="1.1"/><circle cx="14" cy="9" r="3.2" fill="none" stroke="#fff" stroke-width="1.1"/><path d="M14 9V7M14 9L15.8 9.8" stroke="#fff" stroke-width="1"/><path d="M5.5 13L11.5 19" stroke="#f2c14e" stroke-width="2.4"/><path d="M6 18L2.5 21.5" stroke="#42588c" stroke-width="2.6"/>',
    saltmask: '<path d="M6 13C6 6 9 4 12 4C15 4 18 6 18 13V19H6Z" fill="#e8eef6" stroke="#9be0ff" stroke-width="1.3"/><rect x="8" y="10" width="3" height="2" fill="#161925"/><rect x="13" y="10" width="3" height="2" fill="#161925"/><path d="M9 15H15" stroke="#7fe0ff" stroke-width="1.2"/>',
    lensplate: '<path d="M6 5L12 3L18 5L20 10L17 12V20H7V12L4 10Z" fill="#2d4c7a" stroke="#7fe0ff" stroke-width="1.3"/><polygon points="12,7 16,12 12,17 8,12" fill="#d9a8ff" stroke="#ffffff" stroke-width="1"/>',
    inkgrips: '<path d="M5 10H10V6H14V10H19V19H5Z" fill="#1f1b33" stroke="#c98aff" stroke-width="1.4"/><path d="M8 13L12 11L16 13L12 16Z" fill="#7fe0ff"/>',
    tallowboots: '<path d="M7 5H13V14H19V19H7Z" fill="#e6be7a" stroke="#ff9a47" stroke-width="1.3"/><path d="M7 11H13M13 16H19" stroke="#ff6b3d" stroke-width="1.4"/>',
    rustgreaves: '<path d="M6 4H18V12L16 20H13V11H11V20H8L6 12Z" fill="#7a442d" stroke="#d98c5f" stroke-width="1.3"/><circle cx="9" cy="8" r="1.2" fill="#ffe066"/><circle cx="15" cy="8" r="1.2" fill="#ffe066"/>',
    hushshield: '<path d="M5 4H19V12C19 17 12 21 12 21C12 21 5 17 5 12Z" fill="#25293e" stroke="#9be0ff" stroke-width="1.5"/><path d="M9 14C9 9 15 9 15 14H9Z" fill="#ffe066"/><circle cx="12" cy="15.5" r="1.2" fill="#7fe0ff"/>',
    rainquiver: '<path d="M8 7L16 5L14 20H8Z" fill="#264b6e" stroke="#7fe0ff" stroke-width="1.3"/><line x1="10" y1="7" x2="9" y2="2" stroke="#9be0ff" stroke-width="1.5"/><line x1="13" y1="6" x2="14" y2="1.5" stroke="#ffe066" stroke-width="1.5"/>',
    cisterntome: '<rect x="5" y="4" width="14" height="16" rx="1.5" fill="#1a3456" stroke="#9be0ff" stroke-width="1.5"/><circle cx="12" cy="12" r="4" fill="none" stroke="#ffe066" stroke-width="1.4"/><circle cx="12" cy="12" r="1.6" fill="#7fe0ff"/>',
    pipering: '<circle cx="12" cy="13" r="6" fill="none" stroke="#9be0ff" stroke-width="2.6"/><circle cx="12" cy="6.5" r="2.6" fill="#e056fd" stroke="#ffffff" stroke-width="0.9"/>',
    voidsignet: '<circle cx="12" cy="13" r="6" fill="none" stroke="#e056fd" stroke-width="2.6"/><circle cx="12" cy="6.5" r="2.8" fill="#1a1030" stroke="#ffe066" stroke-width="1.2"/>',
    sevenpendant: '<path d="M7 4C7 9 17 9 17 4" fill="none" stroke="#ffe066" stroke-width="1.5"/><polygon points="12,9 17,14 12,19 7,14" fill="#7fe0ff" stroke="#ff9a47" stroke-width="1.4"/><circle cx="12" cy="14" r="1.6" fill="#ffffff"/>',
    cisternheart: '<path d="M7 4C7 9 17 9 17 4" fill="none" stroke="#9be0ff" stroke-width="1.5"/><path d="M12 19S6 15 6 11.5A3.2 3.2 0 0 1 12 10A3.2 3.2 0 0 1 18 11.5C18 15 12 19 12 19Z" fill="#ff5d7a" stroke="#ffe066" stroke-width="1.2"/>',
    gleanersash: '<rect x="2" y="8" width="20" height="7" rx="1" fill="#2c3e5e" stroke="#ffe066" stroke-width="1.3"/><rect x="9" y="7" width="6" height="9" fill="#161925" stroke="#7fe0ff" stroke-width="1.6"/>',
    harborneedle: '<path d="M21 3L22 4L10 16L9 15Z" fill="#ffffff" stroke="#7fe0ff" stroke-width="1"/><path d="M6 13L11 18" stroke="#ffe066" stroke-width="2"/><path d="M6 18L3 21" stroke="#5a6b8c" stroke-width="2.2"/>',
    lensblade: '<path d="M21 2L23 4L10 17L8 15Z" fill="#7fe0ff" stroke="#ffffff" stroke-width="1.1"/><path d="M18 5L11 12" stroke="#e056fd" stroke-width="1.3"/><path d="M5 13L11 19" stroke="#ffe066" stroke-width="2.2"/>',
    archivequill: '<path d="M5 20C7 13 13 6 20 3C18 9 14 15 7 19Z" fill="#e056fd" stroke="#ffffff" stroke-width="1"/><line x1="4" y1="21" x2="18" y2="5" stroke="#ffe066" stroke-width="1.2"/>',
    wickbow: '<path d="M16 2C7 6 7 18 16 22" fill="none" stroke="#ff7a3d" stroke-width="3"/><line x1="16" y1="2" x2="16" y2="22" stroke="#ffe066" stroke-width="1.2"/><line x1="5" y1="12" x2="22" y2="12" stroke="#ff5d6c" stroke-width="1.8"/><circle cx="21" cy="12" r="2" fill="#ffe066"/>',
    cisterncleaver: '<path d="M20 1L23 4L10 17L7 14Z" fill="#9be0ff" stroke="#ffe066" stroke-width="1.3"/><path d="M17 4L9 12" stroke="#ffffff" stroke-width="1.5"/><path d="M4 12L12 20" stroke="#ff9a47" stroke-width="3"/><path d="M6 18L2 22" stroke="#2c3e5e" stroke-width="3"/>'
  };

  function itemSVG(it: any, px: number) {
    if (it && it.base === 'flask' && !it.u && it.flaskKind && FLASK_TYPES[it.flaskKind as FlaskKind]) {
      return flaskTypeSVG(it.flaskKind as FlaskKind, px);
    }
    let s = (it && it.u && UNIQUE_SVG[it.u]) || BASE_SVG[it.base];
    if (!s && it && it.base) {
      if (it.base.startsWith('sceptre_')) {
        s = '<line x1="5" y1="20" x2="15" y2="10" stroke="#9e7a56" stroke-width="2.6" stroke-linecap="round"/><path d="M13 6C13 3.5 18.5 3.5 19.5 7C20.5 10 16 12 14 10Z" fill="#9bf2ea" stroke="#c084fc" stroke-width="1.3"/><circle cx="16.5" cy="7.5" r="1.5" fill="#fff"/>';
      } else if (it.base.startsWith('ball_')) {
        s = '<circle cx="12" cy="12" r="7.5" fill="#18324a" stroke="#9bf2ea" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="#58d4d4"/><circle cx="10" cy="9.5" r="1.6" fill="#fff"/>';
      } else if (it.base.includes('helm') || it.base.includes('circlet') || it.base.includes('hood') || it.base.includes('mask')) {
        s = BASE_SVG.helm;
      } else if (it.base.includes('gloves') || it.base.includes('mitts') || it.base.includes('wraps')) {
        s = BASE_SVG.gloves;
      } else if (it.base.includes('boots') || it.base.includes('slippers') || it.base.includes('treads')) {
        s = BASE_SVG.boots;
      } else if (it.base.includes('greaves') || it.base.includes('leggings')) {
        s = BASE_SVG.greaves;
      } else {
        s = BASE_SVG.armor;
      }
    }
    if (!s) s = BASE_SVG.ring;
    return `<svg viewBox="0 0 24 24" width="${px}" height="${px}" style="pointer-events:none;display:block;position:relative;z-index:1">${s}</svg>`;
  }
  function socketsHTML(it: any) {
    if (!it || !it.sock) return '';
    let h = '<div class="item-socks">';
    for (let i = 0; i < it.sock; i++) {
      const rk = it.runes[i];
      if (rk && RUNES[rk])
        h += `<span class="sock-pip" style="border-color:${RUNES[rk].color}"><svg viewBox="0 0 16 16">${RUNES[rk].svg}</svg></span>`;
      else h += '<span class="sock-pip"></span>';
    }
    return h + '</div>';
  }

  /* ---------- save, sandbox & migration ---------- */
  const defaultSandboxFlags = () => ({
    godMode: false,
    oneHitKill: false,
    noCooldowns: false,
    infiniteFlasks: false,
    showHitboxes: false
  });
  const makeDefaultSandboxSave = () => ({
    chars: [],
    stash: [],
    runes: { fire: 5, frost: 5, venom: 5, storm: 5, blood: 5, chaos: 5, solar: 5, gale: 5, aegis: 5, shatter: 5, vamp: 5, astral: 5, blight: 5 },
    best: 30,
    spite: 5000,
    totalSpite: 5000,
    fallen: 0,
    spiteWeb: { spite_core: 1 },
    overflowUnlocked: true,
    vow: 'seal' as VowId,
    awningTier: 3,
    storyAct: 8,
    flags: defaultSandboxFlags()
  });

  let liveSave: any = {
    chars: [],
    stash: [],
    runes: {},
    best: 0,
    spite: 0,
    totalSpite: 0,
    fallen: 0,
    spiteWeb: { spite_core: 1 },
    overflowUnlocked: false,
    vow: null,
    awningTier: 1,
    storyAct: 1
  };
  let sandboxSave: any = makeDefaultSandboxSave();
  let sandboxActive = false;
  let canSave = true;
  try {
    const raw = localStorage.getItem(KEY),
      old = raw && JSON.parse(raw);
    if (old && old.chars && old.stash) liveSave = old;
    else {
      for (let pk = 0; pk < PREV_KEYS.length; pk++) {
        const pv = localStorage.getItem(PREV_KEYS[pk]),
          pp = pv && JSON.parse(pv);
        if (pp && pp.chars) {
          liveSave = pp;
          break;
        }
      }
    }
    const sbRaw = localStorage.getItem(SANDBOX_KEY),
      sbOld = sbRaw && JSON.parse(sbRaw);
    if (sbOld && sbOld.chars && sbOld.stash) sandboxSave = sbOld;
  } catch {
    canSave = false;
  }
  const normalizeSave = (sv: any) => {
    if (sv.spite === undefined) sv.spite = 0;
    if (sv.totalSpite === undefined) sv.totalSpite = 0;
    if (sv.fallen === undefined) sv.fallen = 0;
    if (sv.bestEndlessFloor === undefined) sv.bestEndlessFloor = 0;
    if (!sv.spiteWeb || typeof sv.spiteWeb !== 'object') sv.spiteWeb = { spite_core: 1 };
    sv.spiteWeb.spite_core = 1;
    if (sv.overflowUnlocked === undefined) sv.overflowUnlocked = (sv.best || 0) >= 20;
    if (sv.vow === undefined) sv.vow = null;
    if (!sv.awningTier || sv.awningTier < 1) sv.awningTier = 1;
    sv.awningTier = clamp(sv.awningTier, 1, 3);
    sv.storyAct = Math.max(sv.storyAct || 1, storyActFromProgress(sv.best || 1, !!sv.overflowUnlocked));
    if (!Array.isArray(sv.stash)) sv.stash = [];
    sv.stash = sv.stash.filter((it: any) => it && typeof it === 'object');
    sv.stash.forEach((it: any) => {
      if (!it.base || !BASES[it.base]) it.base = 'ring';
      if (!Array.isArray(it.mods)) it.mods = [];
      if (!Array.isArray(it.runes)) it.runes = [];
    });
  };
  normalizeSave(liveSave);
  normalizeSave(sandboxSave);
  sandboxSave.flags = { ...defaultSandboxFlags(), ...(sandboxSave.flags || {}) };

  let save: any = liveSave;
  function sbFlags() {
    if (!sandboxActive) return defaultSandboxFlags();
    sandboxSave.flags = sandboxSave.flags || defaultSandboxFlags();
    return sandboxSave.flags;
  }

  function persist() {
    if (!sandboxActive && S.mode === 'run') return;
    try {
      localStorage.setItem(sandboxActive ? SANDBOX_KEY : KEY, JSON.stringify(save));
    } catch {
      canSave = false;
    }
  }

  /* ---------- items, tiers & rarity rules ---------- */
  function areaLevel(d: number) {
    return d <= 1 ? 1 : Math.min(100, (d - 1) * 5);
  }
  function weighted() {
    const keys = Object.keys(BASES).filter((k) => BASES[k].weight > 0);
    let total = 0;
    keys.forEach((k) => {
      total += BASES[k].weight;
    });
    let n = Math.random() * total;
    for (let i = 0; i < keys.length; i++) {
      n -= BASES[keys[i]].weight;
      if (n <= 0) return keys[i];
    }
    return 'ring';
  }
  function odds(d: number, boss?: boolean, luckMult?: number) {
    const l = Math.min(2.2, Math.max(0.5, luckMult || 1));
    return [
      Math.min(0.024, (0.0008 + 0.00045 * Math.max(0, d - 1)) * (boss ? 2.4 : 1) * l),
      Math.min(0.42, (0.04 + 0.045 * (d - 1)) * (boss ? 2.2 : 1) * l),
      Math.min(0.45, (0.18 + 0.04 * (d - 1)) * (1 + (l - 1) * 0.4)),
      Math.min(0.48, 0.28 + 0.03 * (d - 1))
    ];
  }
  function ensureFlaskShape(f: any) {
    if (!f || f.base !== 'flask') return f;
    if (!f.flaskKind || !FLASK_TYPES[f.flaskKind as FlaskKind]) f.flaskKind = 'life';
    const ft = FLASK_TYPES[f.flaskKind as FlaskKind];
    if (f.cost === undefined) f.cost = ft.cost || 30;
    if (f.maxFill === undefined) f.maxFill = (f.maxCharges || 3) * f.cost;
    if (f.fill === undefined) f.fill = (f.charges !== undefined ? f.charges : 3) * f.cost;
    if (f.dur === undefined) f.dur = ft.dur || 0;
    f.fill = clamp(f.fill, 0, f.maxFill);
    return f;
  }
  function flaskUses(f: any) {
    ensureFlaskShape(f);
    return Math.floor(f.fill / f.cost);
  }
  function flaskMaxUses(f: any) {
    ensureFlaskShape(f);
    return Math.floor(f.maxFill / f.cost);
  }

  const CHAOS_ARM_SUF_POOL: Record<string, any[]> = { ...ARM_SUF, ...CHAOS_ARM_SUF };
  const CHAOS_SELECT_BASES = new Set(['armor', 'helm', 'shield', 'amulet', 'es_vestment', 'es_circlet', 'hy_ar_es_chest', 'hy_ev_es_chest']);
  const ARM_PRE_EV_ES: Record<string, any[]> = { ...ARM_PRE, ...EV_ES_PRE };
  const ARM_SUF_EV_ES: Record<string, any[]> = { ...ARM_SUF, ...EV_ES_SUF };
  const ARM_SUF_EV_ES_CHAOS: Record<string, any[]> = { ...ARM_SUF, ...EV_ES_SUF, ...CHAOS_ARM_SUF };
  function poolsForBase(base: string) {
    const B = BASES[base] || BASES.ring;
    if (base && base.startsWith('sceptre_')) return [SCEPTRE_PRE, SCEPTRE_SUF];
    if (base && base.startsWith('ball_')) return [BALL_PRE, BALL_SUF];
    if (B.slot === 'main') return [WEP_PRE, WEP_SUF];
    if (base === 'ring') return [RING_PRE, RING_SUF];
    if (base === 'amulet') return [AMULET_PRE, CHAOS_ARM_SUF_POOL];
    if (base === 'quiver' || base === 'focus') return [OFF_PRE, ARM_SUF_EV_ES];
    if (base === 'belt')
      return [
        { life: RING_PRE.life, armor: RING_PRE.armor, maxLifePct: ARM_PRE.maxLifePct, maxES: EV_ES_PRE.maxES },
        {
          flaskPct: RING_SUF.flaskPct,
          flaskFill: RING_SUF.flaskFill,
          dodgeCd: RING_SUF.dodgeCd,
          resFire: RING_SUF.resFire,
          resCold: RING_SUF.resCold,
          resLight: RING_SUF.resLight,
          resVoid: RING_SUF.resVoid,
          resAll: RING_SUF.resAll
        }
      ];
    if (base === 'flask') return [FLASK_PRE, FLASK_SUF];
    if (CHAOS_SELECT_BASES.has(base)) return [ARM_PRE_EV_ES, ARM_SUF_EV_ES_CHAOS];
    return [ARM_PRE_EV_ES, ARM_SUF_EV_ES];
  }
  function addSingleMod(it: any, isPrefix: boolean, skipKeys: string[], tierRange?: [number, number]) {
    const pools = poolsForBase(it.base),
      pool = isPrefix ? pools[0] : pools[1],
      ilvlMaxT = maxTierForIlvl(it.ilvl);
    const maxAllowed = tierRange ? Math.min(tierRange[1], Math.max(ilvlMaxT, tierRange[0] >= 6 ? 10 : ilvlMaxT)) : ilvlMaxT;
    const minAllowed = tierRange ? Math.min(tierRange[0], maxAllowed) : 1;
    const keys = Object.keys(pool).filter((k) => skipKeys.indexOf(k) < 0 && (!pool[k][7] || maxAllowed >= pool[k][7]));
    if (!keys.length) return false;
    let k = pick(keys);
    // Chaos resistance is intentionally rarer even on select mid-to-late armors
    if (k === 'resChaos' && keys.length > 1 && Math.random() < 0.45) {
      k = pick(keys.filter((x) => x !== 'resChaos'));
    }
    const def = pool[k],
      defMinT = def[7] || 1;
    const loT = tierRange ? clamp(Math.max(defMinT, minAllowed), 1, maxAllowed) : Math.max(defMinT, maxAllowed - 2);
    const hiT = Math.max(loT, maxAllowed);
    const tier = ri(loT, hiT);
    const val = rollTierValue(def, tier, (BASES[it.base] || BASES.ring).mult);
    it.mods.push([k, val, isPrefix ? 0 : 1, tier, false]);
    if (it.base === 'flask' && k === 'flaskMaxFill') {
      it.maxFill += val;
      it.fill = it.maxFill;
    }
    return true;
  }
  function nameForItem(it: any) {
    if (it.rar === 4) return it.name;
    const B = BASES[it.base] || BASES.ring;
    let nm = it.base === 'flask' && it.flaskKind && FLASK_TYPES[it.flaskKind as FlaskKind] ? FLASK_TYPES[it.flaskKind as FlaskKind].name : B.name;
    if (it.rar === 0) return nm;
    const pools = poolsForBase(it.base);
    if (it.rar === 1 && it.mods.length) {
      const m = it.mods[0],
        def = pools[m[2]][m[0]];
      if (def) return m[2] === 0 ? `${def[0]} ${nm}` : `${nm} ${def[0]}`;
    }
    if (it.rar === 2) {
      const pre = it.mods.filter((m: any) => m[2] === 0),
        suf = it.mods.filter((m: any) => m[2] === 1);
      if (pre.length && pools[0][pre[0][0]]) nm = `${pools[0][pre[0][0]][0]} ${nm}`;
      if (suf.length && pools[1][suf[0][0]]) nm = `${nm} ${pools[1][suf[0][0]][0]}`;
      if (pre.length === 2 || suf.length === 2) nm = `Twin-${nm}`;
      return nm;
    }
    return `${pick(['Grim', 'Hollow', 'Bright', 'Last', 'Iron', 'Quiet', 'Ashen', 'Dread'])} ${pick(['Vow', 'Bite', 'Echo', 'Thorn', 'Crown', 'Debt', 'Omen'])} ${nm}`;
  }

  function makeFlask(depth?: number, rarOverride?: number, kindOverride?: FlaskKind) {
    const d = depth || 1,
      al = areaLevel(d),
      ilvl = clamp(al + ri(0, 4), 1, 100);
    const r = Math.random(),
      rar = rarOverride !== undefined ? rarOverride : r < 0.12 ? 3 : r < 0.38 ? 2 : r < 0.72 ? 1 : 0;
    const kind: FlaskKind =
      kindOverride || (Math.random() < (d <= 1 ? 0.55 : 0.3) ? 'life' : pick(FLASK_KIND_LIST.filter((k) => k !== 'life')));
    const ft = FLASK_TYPES[kind];
    const it: any = {
      id: Math.random().toString(36).slice(2),
      base: 'flask',
      flaskKind: kind,
      rar,
      ilvl,
      req: Math.max(1, ilvl - 1),
      mods: [],
      runes: [],
      sock: 0,
      heal: ft.healBase > 0 ? ft.healBase + Math.round(ilvl * (ft.id === 'life' ? 5.2 : 3.4)) : 0,
      dur: ft.dur,
      cost: ft.cost,
      maxFill: ft.maxFill,
      fill: ft.maxFill
    };
    if (rar === 1) addSingleMod(it, Math.random() < 0.5, []);
    else if (rar >= 2) {
      addSingleMod(it, true, []);
      addSingleMod(it, false, []);
    }
    it.name = nameForItem(it);
    return it;
  }

  function makeItem(depth?: number, o?: any) {
    o = o || {};
    if (o.base === 'flask') return makeFlask(depth, o.rarity, o.flaskKind);
    const al = areaLevel(depth || 1);
    const spEff = aggregateSpiteEffects(save.spiteWeb || {});
    const astRarityBonus = S && S.astStats ? S.astStats.rarityPct || 0 : 0;
    const astRarityMult = S && S.astStats ? S.astStats.lootRarityMult || 1 : 1;
    const luckMult = Math.max(0.45, (1 + ((spEff.rarityLuck || 0) + astRarityBonus) / 100) * (S && S.astStats ? Math.min(1.25, 0.72 + astRarityMult * 0.35) : 1));
    const c = odds(depth || 1, o.boss, luckMult),
      n = Math.random();
    let rar = n < c[0] ? 4 : n < c[0] + c[1] ? 3 : n < c[0] + c[1] + c[2] ? 2 : n < c[0] + c[1] + c[2] + c[3] ? 1 : 0;
    if (o.rarity !== undefined) rar = o.rarity;
    if (o.minRarity !== undefined && rar < o.minRarity) rar = o.minRarity;
    if (o.noUnique && rar === 4) rar = 3;

    let uq: any = null,
      base = o.base || weighted();
    if (rar === 4) {
      if (o.unique) uq = o.unique;
      else {
        const eligible = UNIQUES.filter((u) => u.req <= al + 4);
        if (eligible.length) uq = pick(eligible);
        else rar = 3;
      }
      if (uq) base = uq.base;
    }

    if (!BASES[base]) base = 'ring';
    const B = BASES[base];
    const ilvl = uq ? uq.req : o.ilvl !== undefined ? clamp(o.ilvl, 1, 100) : o.rarity === 0 && depth === 1 ? 1 : clamp(al + ri(0, 4), 1, 100);
    let sock = 0;
    if (B.sock > 0) {
      if (o.sock !== undefined) sock = clamp(o.sock, 0, B.sock);
      else if (uq) sock = ri(Math.max(1, B.sock - 1), B.sock);
      else sock = ri(0, B.sock);
    }
    const it: any = {
      id: Math.random().toString(36).slice(2),
      base,
      rar,
      ilvl,
      req: uq ? uq.req : Math.max(1, ilvl - 1),
      mods: [],
      runes: [],
      sock
    };

    if (uq) {
      it.u = uq.u;
      it.name = uq.name;
      it.utext = uq.text;
      if (uq.dmg) it.uqDmg = Array.isArray(uq.dmg) ? ri(uq.dmg[0], uq.dmg[1]) : uq.dmg;
      if (uq.def) it.uqDef = Array.isArray(uq.def) ? ri(uq.def[0], uq.def[1]) : uq.def;
      if (uq.evasion) it.uqEv = Array.isArray(uq.evasion) ? ri(uq.evasion[0], uq.evasion[1]) : uq.evasion;
      if (uq.es) it.uqEs = Array.isArray(uq.es) ? ri(uq.es[0], uq.es[1]) : uq.es;
      if (uq.flasks) it.flasks = Array.isArray(uq.flasks) ? ri(uq.flasks[0], uq.flasks[1]) : uq.flasks;
      if (base === 'belt' && !it.flasks) it.flasks = 3;
      (uq.mods || []).forEach((m: any[]) => {
        const isFloat = !Number.isInteger(m[1]) || !Number.isInteger(m[2]);
        const v = isFloat ? Math.round(rnd(m[1], m[2]) * 10) / 10 : ri(m[1], m[2]);
        const isP = !!(WEP_PRE[m[0]] || ARM_PRE[m[0]] || OFF_PRE[m[0]] || RING_PRE[m[0]] || EV_ES_PRE[m[0]] || SCEPTRE_PRE[m[0]] || BALL_PRE[m[0]] || AMULET_PRE[m[0]]);
        it.mods.push([m[0], v, isP ? 0 : 1, 'U', false]);
      });
      return it;
    }

    if (base === 'belt') {
      it.flasks = o.flasks !== undefined ? clamp(o.flasks, 1, 5) : clamp(ri(1, Math.min(5, 2 + Math.floor(ilvl / 15) + (rar >= 3 ? 1 : 0))), 1, 5);
    }

    const used: string[] = [];
    const pools = poolsForBase(base);
    if (Array.isArray(o.forcedMods)) {
      o.forcedMods.forEach((fm: { key: string; isPre?: boolean; tier?: number }) => {
        if (!fm || !fm.key || used.indexOf(fm.key) >= 0) return;
        const isPre = fm.isPre !== undefined ? fm.isPre : !!pools[0][fm.key];
        const def = (isPre ? pools[0] : pools[1])[fm.key];
        if (!def) return;
        const minT = def[7] || 1;
        const maxT = Math.max(minT, maxTierForIlvl(ilvl));
        const tier = clamp(fm.tier || maxT, minT, 10);
        const val = rollTierValue(def, tier, B.mult);
        it.mods.push([fm.key, val, isPre ? 0 : 1, tier, false]);
        used.push(fm.key);
      });
      if (rar === 0 && it.mods.length) rar = it.rar = 1;
    }

    function addOne(isPre: boolean) {
      if (addSingleMod(it, isPre, used)) used.push(it.mods[it.mods.length - 1][0]);
    }
    const curPre = () => it.mods.filter((m: any) => m[2] === 0).length;
    const curSuf = () => it.mods.filter((m: any) => m[2] === 1).length;
    if (rar === 1 && it.mods.length === 0) {
      addOne(Math.random() < 0.5);
    } else if (rar === 2) {
      const targetPre = curPre() > 0 && curSuf() === 0 ? 1 : curSuf() > 0 && curPre() === 0 ? 1 : ri(0, 2) === 0 ? 2 : 1;
      while (curPre() < targetPre && it.mods.length < 2) addOne(true);
      while (it.mods.length < 2) if (!addSingleMod(it, false, used)) break; else used.push(it.mods[it.mods.length - 1][0]);
    } else if (rar === 3) {
      const np = Math.max(curPre(), ri(2, 3)),
        ns = Math.max(curSuf(), ri(2, 3));
      while (curPre() < np) if (!addSingleMod(it, true, used)) break; else used.push(it.mods[it.mods.length - 1][0]);
      while (curSuf() < ns) if (!addSingleMod(it, false, used)) break; else used.push(it.mods[it.mods.length - 1][0]);
    }
    it.name = nameForItem(it);
    // Rain-Forged Residue Material Infusion (from current region or layered Forecast Rains)
    if (rar >= 2 && S && S.mode === 'run') {
      const fRains: RainId[] = (S.mapModStats && S.mapModStats.rains) || [];
      const rainChance = fRains.length ? 0.55 : o.boss ? 0.45 : 0.16;
      if (Math.random() < rainChance) {
        const chosenRainId: RainId =
          fRains.length > 0
            ? pick(fRains)
            : (RAIN_BY_REGION[S.region as RegionId]?.id || 'salt');
        const rDef = RAINS[chosenRainId];
        if (rDef) {
          it.rainMat = rDef.id;
          it.name = `${rDef.materialPrefix} ${it.name}`;
        }
      }
    }
    return it;
  }

  function applyCraft(it: any, kind: string, targetModIdx?: number) {
    if (it.corrupted) return { ok: false, msg: 'Corrupted items are permanently locked and cannot be modified.' };
    if (kind === 'corrupt') {
      it.corrupted = true;
      const roll = Math.random();
      if (roll < 0.2) {
        // JACKPOT 1: Corrupted Implicit pushing item past limits
        const imp = pick(CORRUPT_IMPLICITS);
        it.corruptImplicit = { id: imp.id, label: imp.label, effects: { ...imp.effects } };
        sfx('corrupt_good');
        return { ok: true, msg: `CORRUPTED JACKPOT! Added "${imp.label}"!` };
      }
      if (roll < 0.34) {
        // JACKPOT 2: Limit-Break — +1 Bonus Socket (past cap!) OR Overcharge affix to T11
        if (Math.random() < 0.5 && it.base !== 'flask' && (it.sock || 0) < 4) {
          it.sock = (it.sock || 0) + 1;
          sfx('corrupt_good');
          return { ok: true, msg: `CORRUPTED LIMIT BREAK! Forged +1 extra Rune Socket (${it.sock} sockets)!` };
        }
        if (it.mods && it.mods.length > 0) {
          const idx = ri(0, it.mods.length - 1);
          const m = it.mods[idx];
          m[1] = Math.max(m[1] + 2, Math.round(m[1] * 1.48));
          m[3] = 11;
          sfx('corrupt_good');
          return { ok: true, msg: `CORRUPTED OVERCHARGE! Pushed an affix beyond limits to Tier 11!` };
        }
        const imp = pick(CORRUPT_IMPLICITS);
        it.corruptImplicit = { id: imp.id, label: imp.label, effects: { ...imp.effects } };
        sfx('corrupt_good');
        return { ok: true, msg: `CORRUPTED JACKPOT! Added "${imp.label}"!` };
      }
      if (roll < 0.48) {
        // VOLATILE MUTATION: +2 tiers on one affix, -1 tier on another
        if (it.mods && it.mods.length >= 2) {
          const iUp = ri(0, it.mods.length - 1);
          const iDn = (iUp + 1) % it.mods.length;
          it.mods[iUp][1] = Math.max(it.mods[iUp][1] + 1, Math.round(it.mods[iUp][1] * 1.32));
          it.mods[iUp][3] = typeof it.mods[iUp][3] === 'number' ? Math.min(11, it.mods[iUp][3] + 2) : 10;
          it.mods[iDn][1] = Math.max(1, Math.round(it.mods[iDn][1] * 0.72));
          it.mods[iDn][3] = typeof it.mods[iDn][3] === 'number' ? Math.max(1, it.mods[iDn][3] - 1) : 1;
          sfx('corrupt_good');
          return { ok: true, msg: 'CORRUPTED MUTATION: Surged one affix +2 tiers and drained another -1 tier!' };
        }
        sfx('corrupt_brick');
        return { ok: true, msg: 'CORRUPTED: Item absorbed the rift with no change and is now permanently locked.' };
      }
      if (roll < 0.68) {
        // BRICK 1: TOTAL SCRAMBLE (shatters locks & can even brick Uniques into chaotic Rares!)
        const wasUnique = it.rar === 4;
        if (wasUnique) {
          delete it.u;
          delete it.utext;
          delete it.uqDmg;
          delete it.uqDef;
          it.rar = 3;
        }
        it.mods = [];
        const usedTmp: string[] = [];
        const np = ri(1, 2);
        const ns = ri(1, 2);
        for (let i = 0; i < np; i++) if (addSingleMod(it, true, usedTmp, [1, 3])) usedTmp.push(it.mods[it.mods.length - 1][0]);
        for (let i = 0; i < ns; i++) if (addSingleMod(it, false, usedTmp, [1, 3])) usedTmp.push(it.mods[it.mods.length - 1][0]);
        it.name = `Bricked ${BASES[it.base]?.name || 'Relic'}`;
        sfx('corrupt_brick');
        return {
          ok: true,
          msg: wasUnique
            ? 'CORRUPTION BRICKED! Unique shattered into a chaotic low-tier Rare!'
            : 'CORRUPTION BRICKED! All affixes scrambled into low-tier rolls!'
        };
      }
      if (roll < 0.8) {
        // BRICK 2: SOCKET CRUSH (removes a rune socket, popping rune back to pouch)
        if ((it.sock || 0) > 0) {
          it.sock--;
          if (it.runes && it.runes.length > it.sock) {
            const popped = it.runes.pop();
            if (popped) hero.runes[popped] = (hero.runes[popped] || 0) + 1;
          }
          sfx('corrupt_brick');
          return { ok: true, msg: `CORRUPTION CRUSHED A SOCKET! Item dropped to ${it.sock} socket(s).` };
        }
        // Fallback: lower a mod tier
        if (it.mods && it.mods.length > 0) {
          const idx = ri(0, it.mods.length - 1);
          it.mods[idx][1] = Math.max(1, Math.round(it.mods[idx][1] * 0.65));
          if (typeof it.mods[idx][3] === 'number') it.mods[idx][3] = Math.max(1, it.mods[idx][3] - 2);
          sfx('corrupt_brick');
          return { ok: true, msg: 'CORRUPTION DECAY: Lowered an affix by 2 tiers!' };
        }
        sfx('corrupt_brick');
        return { ok: true, msg: 'CORRUPTED: Item hardened with no stat change.' };
      }
      if (roll < 0.91) {
        // BRICK 3: TIER DECAY on 1-2 affixes
        if (it.mods && it.mods.length > 0) {
          const cnt = Math.min(2, it.mods.length);
          for (let c = 0; c < cnt; c++) {
            const m = it.mods[c];
            m[1] = Math.max(1, Math.round(m[1] * 0.68));
            if (typeof m[3] === 'number') m[3] = Math.max(1, m[3] - 1);
          }
          sfx('corrupt_brick');
          return { ok: true, msg: `CORRUPTION DECAY: Weakened ${cnt} affix(es) by a tier!` };
        }
      }
      sfx('corrupt_brick');
      return { ok: true, msg: 'CORRUPTED: No change, but the item is now permanently sealed.' };
    }
    if (it.rar === 4) return { ok: false, msg: 'Unique items cannot be modified by ordinary crafting (use Orb of Corruption to risk mutating it).' };
    const preCnt = it.mods.filter((m: any) => m[2] === 0).length;
    const sufCnt = it.mods.filter((m: any) => m[2] === 1).length;
    let used: string[] = it.mods.map((m: any) => m[0]);

    if (kind === 'awake') {
      if (it.rar === 0) {
        it.rar = 1;
        addSingleMod(it, Math.random() < 0.5, used, [1, 3]);
        it.name = nameForItem(it);
        return { ok: true, msg: 'Upgraded to Uncommon (Green)!' };
      }
      if (it.rar === 1) {
        it.rar = 2;
        addSingleMod(it, preCnt === 0, used, [1, 4]);
        it.name = nameForItem(it);
        return { ok: true, msg: 'Upgraded to Magic (Blue)!' };
      }
      return { ok: false, msg: 'Awakening Stone only works on White or Green gear.' };
    }

    const augRanges: Record<string, [number, number]> = {
      aug: [1, 2],
      augGreater: [2, 4],
      augExalted: [4, 6],
      augMythic: [6, 10]
    };
    if (augRanges[kind]) {
      const range = augRanges[kind];
      const lbl = CRAFT_CURRENCIES[kind as keyof typeof CRAFT_CURRENCIES]?.name || 'Augment';
      if (it.rar === 2) {
        if (it.mods.length < 2) {
          addSingleMod(it, preCnt < 2 && (sufCnt >= 2 || Math.random() < 0.5), used, range);
          it.name = nameForItem(it);
          return { ok: true, msg: `${lbl}: Added T${range[0]}–T${range[1]} mod!` };
        }
        it.rar = 3;
        addSingleMod(it, preCnt < 3, used, range);
        it.name = nameForItem(it);
        return { ok: true, msg: `${lbl}: Upgraded to Rare with T${range[0]}–T${range[1]} mod!` };
      }
      if (it.rar === 3) {
        if (preCnt >= 3 && sufCnt >= 3) return { ok: false, msg: 'Rare already has 3/3 (6) mods!' };
        const choosePre = preCnt < 3 && (sufCnt >= 3 || Math.random() < 0.5);
        if (!addSingleMod(it, choosePre, used, range))
          if (!addSingleMod(it, !choosePre, used, range)) return { ok: false, msg: 'No more mod slots available.' };
        const added = it.mods[it.mods.length - 1];
        return { ok: true, msg: `${lbl}: Added T${added ? added[3] : range[0]} mod!` };
      }
      return { ok: false, msg: `${lbl} requires Blue or Yellow gear.` };
    }

    if (kind === 'annul') {
      const unlockedIdxs: number[] = [];
      it.mods.forEach((m: any, i: number) => {
        if (!m[4]) unlockedIdxs.push(i);
      });
      if (!unlockedIdxs.length) return { ok: false, msg: 'No unlocked affixes to remove.' };
      const rmIdx =
        targetModIdx !== undefined && targetModIdx >= 0 && targetModIdx < it.mods.length && !it.mods[targetModIdx][4]
          ? targetModIdx
          : pick(unlockedIdxs);
      const removed = it.mods.splice(rmIdx, 1)[0];
      if (it.base === 'flask' && removed && removed[0] === 'flaskMaxFill') {
        it.maxFill = Math.max(60, (it.maxFill || 90) - removed[1]);
        it.fill = Math.min(it.fill, it.maxFill);
      }
      it.name = nameForItem(it);
      return { ok: true, msg: 'Orb of Annulment removed affix!' };
    }

    if (kind === 'lock') {
      if (!it.mods.length) return { ok: false, msg: 'Item has no affixes to lock.' };
      const maxLocks = it.ilvl >= 80 ? 2 : 1;
      const curLocks = it.mods.filter((m: any) => !!m[4]).length;
      if (curLocks >= maxLocks) return { ok: false, msg: `Item already reached max locked affixes (${maxLocks}).` };
      const idx =
        targetModIdx !== undefined && targetModIdx >= 0 && targetModIdx < it.mods.length
          ? targetModIdx
          : it.mods.findIndex((m: any) => !m[4]);
      if (idx < 0 || it.mods[idx][4]) return { ok: false, msg: 'That affix is already permanently locked.' };
      it.mods[idx][4] = true;
      return { ok: true, msg: 'Fracturing Seal: Affix permanently locked!' };
    }

    if (kind === 'reforge') {
      if (it.rar !== 2 && it.rar !== 3) return { ok: false, msg: 'Reforge Stone requires Blue or Yellow gear.' };
      const lockedMods = it.mods.filter((m: any) => !!m[4]);
      if (it.base === 'flask') {
        const ft = FLASK_TYPES[(it.flaskKind as FlaskKind) || 'life'] || FLASK_TYPES.life;
        it.maxFill = ft.maxFill;
        lockedMods.forEach((lm: any) => {
          if (lm[0] === 'flaskMaxFill') it.maxFill += lm[1];
        });
        it.fill = it.maxFill;
      }
      it.mods = lockedMods.slice();
      used = it.mods.map((m: any) => m[0]);
      const lockedPre = it.mods.filter((m: any) => m[2] === 0).length;
      const lockedSuf = it.mods.filter((m: any) => m[2] === 1).length;
      if (it.rar === 2) {
        if (lockedPre < 1 && addSingleMod(it, true, used)) used.push(it.mods[it.mods.length - 1][0]);
        if (lockedSuf < 1 && addSingleMod(it, false, used)) used.push(it.mods[it.mods.length - 1][0]);
      } else {
        const np = Math.max(lockedPre, ri(2, 3)),
          ns = Math.max(lockedSuf, ri(2, 3));
        for (let i = lockedPre; i < np; i++) if (addSingleMod(it, true, used)) used.push(it.mods[it.mods.length - 1][0]);
        for (let i = lockedSuf; i < ns; i++) if (addSingleMod(it, false, used)) used.push(it.mods[it.mods.length - 1][0]);
      }
      it.name = nameForItem(it);
      return { ok: true, msg: lockedMods.length ? `Reforged (${lockedMods.length} locked affix preserved)!` : 'Reforged all mods!' };
    }
    return { ok: false, msg: 'Unknown craft.' };
  }

  function weaponStats(it: any) {
    if (!it) return null;
    const B = BASES[it.base];
    if (!B || !B.dmg) return null;
    const basePhys = it.uqDmg ? it.uqDmg : B.dmg * (1 + (it.ilvl - 1) * 0.08);
    let wFlat = 0,
      wPct = 0,
      wElemFlat = 0,
      wElemPct = 0,
      wHaste = 0,
      wCritPct = 0,
      wCritFlat = 0,
      wCritDmg = 0;
    (it.mods || []).forEach((m: any) => {
      if (m[0] === 'wFlat') wFlat += m[1];
      else if (m[0] === 'wPct') wPct += m[1];
      else if (m[0] === 'wElemFlat' || m[0] === 'wFireFlat' || m[0] === 'wColdFlat' || m[0] === 'wLightFlat' || m[0] === 'wChaosFlat') wElemFlat += m[1];
      else if (m[0] === 'wElemPct') wElemPct += m[1];
      else if (m[0] === 'wHaste') wHaste += m[1];
      else if (m[0] === 'wCrit') wCritPct += m[1];
      else if (m[0] === 'wCritFlat' || m[0] === 'wFlatBaseCrit') wCritFlat += m[1];
      else if (m[0] === 'wCritDmg') wCritDmg += m[1];
    });
    if (it.u === 'viper') wHaste += 25;
    if (it.u === 'harborneedle') wHaste += 40;
    if (it.u === 'wave') wHaste -= 15;
    const phys = (basePhys + wFlat) * (1 + wPct / 100);
    const elem = wElemFlat * (1 + wElemPct / 100);
    const cd = (B.cd || 0.38) / Math.max(0.35, 1 + wHaste / 100);
    const baseCrit = Math.round(((B.crit || 5) + wCritFlat) * 100) / 100;
    const crit = Math.round(baseCrit * (1 + wCritPct / 100) * 100) / 100;
    return { phys, elem, total: phys + elem, cd, baseCrit, crit, wCritPct, wCritFlat, critDmg: wCritDmg, aps: 1 / cd };
  }

  function implicit(it: any) {
    if (!it) return null;
    const B = BASES[it.base],
      n = it.ilvl || 1;
    if (!B) return null;
    if (B.dmg) {
      const ws = weaponStats(it)!;
      const critStr = Number(ws.crit.toFixed(2));
      const baseNote = ws.wCritFlat > 0 ? ` (base ${Number(ws.baseCrit.toFixed(2))}%)` : '';
      const sceptreNote = it.base.startsWith('sceptre_') ? ' · Command Bolt (Marks Foes)' : '';
      return {
        k: 'weapon',
        v: Math.round(ws.total),
        t: `${Math.round(ws.phys)} phys${ws.elem > 0 ? ' + ' + Math.round(ws.elem) + ' elem' : ''} · ${ws.aps.toFixed(1)}/s · ${critStr}% crit${baseNote}${B.two ? ' · 2H' : ''}${sceptreNote}`
      };
    }
    if (B.def || B.evasion || B.es) {
      const parts: string[] = [];
      const scale = 1 + (n - 1) * 0.15;
      const ar = B.def || it.uqDef ? (it.uqDef ? it.uqDef : Math.round(B.def * scale)) : 0;
      const ev = B.evasion || it.uqEv ? (it.uqEv ? it.uqEv : Math.round(B.evasion * scale)) : 0;
      const es = B.es || it.uqEs ? (it.uqEs ? it.uqEs : Math.round(B.es * scale)) : 0;
      const ess = B.essenceFlat || 0;
      if (ar > 0) parts.push(`${ar} Armor`);
      if (ev > 0) parts.push(`${ev} Evasion`);
      if (es > 0) parts.push(`${es} ES`);
      if (ess > 0) parts.push(`+${ess} Base Essence`);
      return { k: 'defenses', v: ar, ar, ev, es, essenceFlat: ess, t: parts.join(' · ') };
    }
    if (B.essenceFlat) {
      return { k: 'essenceFlat', v: B.essenceFlat, t: `+${B.essenceFlat} Base Essence (Essence Orb)` };
    }
    if (it.base === 'belt') {
      const l = 6 + n * 2;
      return { k: 'life', v: l, t: `+${l} max life · ${it.flasks || 1} flask slots` };
    }
    if (it.base === 'quiver') {
      const q = 8 + n * 2;
      return { k: 'dmgPct', v: q, t: `+${q}% bow damage (needs Bow)` };
    }
    if (it.base === 'focus') {
      const f = 8 + n * 2;
      return { k: 'elem', v: f, t: `+${f}% elemental damage (needs Wand)` };
    }
    if (it.base === 'amulet') {
      const a = 3 + n;
      return { k: 'dmgPct', v: a, t: `+${a}% global damage` };
    }
    if (it.base === 'flask') {
      ensureFlaskShape(it);
      const fh = it.heal || 30;
      let extra = 0;
      it.mods.forEach((m: any) => {
        if (m[0] === 'flaskHeal') extra += m[1];
      });
      const tot = Math.round(fh * (1 + extra / 100));
      return {
        k: 'flask',
        v: tot,
        t: `Restores ${tot} life · Fill ${Math.floor(it.fill)}/${it.maxFill} (${flaskUses(it)}/${flaskMaxUses(it)} uses · ${it.cost}/use)`
      };
    }
    return null;
  }

  /* ---------- grid inventory helpers ---------- */
  function itemSize(it: any) {
    const B = (it && BASES[it.base]) || BASES.ring;
    return { w: B.w || 1, h: B.h || 1 };
  }
  function gridOverlaps(bag: any[], gx: number, gy: number, w: number, h: number, skip?: any) {
    const list: any[] = [];
    if (gx < 0 || gy < 0 || gx + w > GRID_W || gy + h > GRID_H) return null;
    bag.forEach((it) => {
      if (it === skip || it.gx === undefined) return;
      const sz = itemSize(it);
      if (gx < it.gx + sz.w && gx + w > it.gx && gy < it.gy + sz.h && gy + h > it.gy) list.push(it);
    });
    return list;
  }
  function findSpot(bag: any[], w: number, h: number, skip?: any) {
    for (let y = 0; y <= GRID_H - h; y++) {
      for (let x = 0; x <= GRID_W - w; x++) {
        const ov = gridOverlaps(bag, x, y, w, h, skip);
        if (ov && ov.length === 0) return { gx: x, gy: y };
      }
    }
    return null;
  }
  function packGrid(items: any[], colFirst: boolean) {
    const placed: any[] = [],
      grid: number[][] = [];
    for (let y = 0; y < GRID_H; y++) {
      grid[y] = [];
      for (let x = 0; x < GRID_W; x++) grid[y][x] = 0;
    }
    function can(x: number, y: number, w: number, h: number) {
      if (x + w > GRID_W || y + h > GRID_H) return false;
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (grid[j][i]) return false;
      return true;
    }
    function put(x: number, y: number, w: number, h: number) {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j][i] = 1;
    }
    for (let k = 0; k < items.length; k++) {
      const it = items[k],
        sz = itemSize(it);
      let done = false;
      if (colFirst) {
        for (let x = 0; x <= GRID_W - sz.w && !done; x++)
          for (let y = 0; y <= GRID_H - sz.h && !done; y++)
            if (can(x, y, sz.w, sz.h)) {
              put(x, y, sz.w, sz.h);
              placed.push({ it, gx: x, gy: y });
              done = true;
            }
      } else {
        for (let y = 0; y <= GRID_H - sz.h && !done; y++)
          for (let x = 0; x <= GRID_W - sz.w && !done; x++)
            if (can(x, y, sz.w, sz.h)) {
              put(x, y, sz.w, sz.h);
              placed.push({ it, gx: x, gy: y });
              done = true;
            }
      }
      if (!done) return null;
    }
    return placed;
  }
  function autoSortBag(bag: any[]) {
    const orders = [
      (a: any, b: any) => {
        const sa = itemSize(a),
          sb = itemSize(b);
        return sb.w * sb.h - sa.w * sa.h || sb.h - sa.h || b.rar - a.rar || b.ilvl - a.ilvl || a.name.localeCompare(b.name);
      },
      (a: any, b: any) => {
        const sa = itemSize(a),
          sb = itemSize(b);
        return sb.h - sa.h || sb.w - sa.w || b.rar - a.rar;
      },
      (a: any, b: any) => {
        const sa = itemSize(a),
          sb = itemSize(b);
        return sb.w - sa.w || sb.h - sa.h || b.rar - a.rar;
      }
    ];
    for (let i = 0; i < orders.length; i++) {
      const sorted = bag.slice().sort(orders[i]);
      const res = packGrid(sorted, false) || packGrid(sorted, true);
      if (res) {
        res.forEach((p: any) => {
          p.it.gx = p.gx;
          p.it.gy = p.gy;
        });
        hero.bag = res.map((p: any) => p.it);
        return true;
      }
    }
    return false;
  }
  function spentTreePts(c: any) {
    const st = startNodeForClass(c.cls);
    let n = 0;
    Object.keys(c.tree || {}).forEach((k) => {
      if (k !== st && c.tree[k] > 0 && SKILL_WEB.byId[k]) n++;
    });
    return n;
  }
  function earnedSkillPts(c: any) {
    const rBonus = c && c.race && RACES[c.race as RaceId]?.mods.startPts ? RACES[c.race as RaceId].mods.startPts! : 0;
    return Math.min(MAX_TOTAL_PTS, Math.min(MAX_LEVEL, c.lvl || 1) + Math.min(MAX_BONUS_PTS, c.bonusPts || 0) + rBonus);
  }
  function totalAscEarned(c: any) {
    return Math.min(4, c.trials || 0);
  }
  function spentAscPts(c: any) {
    if (!c.asc || !ASCENDANCIES[c.asc]) return 0;
    let n = 0;
    ASCENDANCIES[c.asc].nodes.forEach((nd) => {
      if (c.ascTree && c.ascTree[nd.id] > 0) n++;
    });
    return n;
  }
  function charSpiteValue(c: any) {
    if (!c) return 10;
    let wornVal = 0;
    SLOTS.forEach((sl) => {
      const it = c.gear && c.gear[sl];
      if (it) wornVal += 2 + Math.floor((it.ilvl || 1) * 0.4) + [0, 3, 6, 12, 22][it.rar || 0];
    });
    return Math.max(
      10,
      Math.round(
        (c.lvl || 1) * 4 +
          (c.deep || 1) * 8 +
          (c.bossKills || 0) * 14 +
          (c.rareKills || 0) * 5 +
          (c.trials || 0) * 20 +
          wornVal
      )
    );
  }
  function ensureCharShape(c: any) {
    if (!c.race || !RACES[c.race as RaceId]) c.race = 'human';
    c.appearance = normalizeAppearance(c.appearance, c.race as RaceId);
    if (!c.bag) c.bag = [];
    if (!c.flasks) c.flasks = [null, null, null, null, null];
    if (!c.tree) c.tree = {};
    if (c.lvl > MAX_LEVEL) c.lvl = MAX_LEVEL;
    if (c.bonusPts === undefined) c.bonusPts = 0;
    c.bonusPts = clamp(c.bonusPts, 0, MAX_BONUS_PTS);
    if (!c.bonusMilestones) c.bonusMilestones = {};
    if (!c.secretBosses) c.secretBosses = {};
    if (!c.boons || typeof c.boons !== 'object') c.boons = {};
    if (c.roomsForDraft === undefined) c.roomsForDraft = 0;
    if (c.trials === undefined) c.trials = 0;
    if (!c.ascTree) c.ascTree = {};
    if (c.lives === undefined) c.lives = 3;
    if (c.maxLives === undefined) c.maxLives = Math.max(3, c.lives || 3);
    if (c.bossKills === undefined) c.bossKills = 0;
    if (c.rareKills === undefined) c.rareKills = 0;
    if (c.asc && (!ASCENDANCIES[c.asc] || ASCENDANCIES[c.asc].cls !== c.cls)) {
      c.asc = null;
      c.ascTree = {};
    }
    const cleanTree: Record<string, number> = {};
    const st = startNodeForClass(c.cls);
    Object.keys(c.tree).forEach((k) => {
      if (SKILL_WEB.byId[k] && c.tree[k] > 0) cleanTree[k] = 1;
    });
    cleanTree[st] = 1;
    c.tree = cleanTree;
    c.treePts = Math.max(0, earnedSkillPts(c) - spentTreePts(c));
    c.ascPts = Math.max(0, totalAscEarned(c) - spentAscPts(c));
    c.pts = 0;
    if (!c.skills) c.skills = {};
    if (!c.eqSkills) c.eqSkills = [null, null, null];
    if (!c.supports || typeof c.supports !== 'object') c.supports = {};
    if (!Array.isArray(c.eqSupports) || c.eqSupports.length !== 3) {
      c.eqSupports = [
        [null, null, null, null, null, null],
        [null, null, null, null, null, null],
        [null, null, null, null, null, null]
      ];
    } else {
      for (let si = 0; si < 3; si++) {
        if (!Array.isArray(c.eqSupports[si])) c.eqSupports[si] = [];
        while (c.eqSupports[si].length < MAX_SUPPORT_SOCKETS) c.eqSupports[si].push(null);
        c.eqSupports[si] = c.eqSupports[si].slice(0, MAX_SUPPORT_SOCKETS);
      }
    }
    if (!Array.isArray(c.skillBonusSockets) || c.skillBonusSockets.length !== 3) {
      c.skillBonusSockets = [0, 0, 0];
    }
    if (!c.craft) c.craft = {};
    if (c.craft.awake === undefined) c.craft.awake = 1;
    if (c.craft.aug === undefined) c.craft.aug = 0;
    if (c.craft.augGreater === undefined) c.craft.augGreater = 0;
    if (c.craft.augExalted === undefined) c.craft.augExalted = 0;
    if (c.craft.augMythic === undefined) c.craft.augMythic = 0;
    if (c.craft.reforge === undefined) c.craft.reforge = 0;
    if (c.craft.annul === undefined) c.craft.annul = 0;
    if (c.craft.lock === undefined) c.craft.lock = 0;
    if (c.craft.linker === undefined) c.craft.linker = 0;
    if (c.shards === undefined) c.shards = 0;
    if (c.campaignCleared === undefined) c.campaignCleared = (c.lvl || 1) >= MAX_LEVEL || (c.deep || 1) >= 20;
    if (c.prestige === undefined) c.prestige = 0;
    if (c.prestigeXp === undefined) c.prestigeXp = 0;
    if (!c.prestigeWeb || typeof c.prestigeWeb !== 'object') c.prestigeWeb = { p_core: 1 };
    if (!c.prestigeWeb.p_core) c.prestigeWeb.p_core = 1;
    if (!Array.isArray(c.astrolabes)) c.astrolabes = [];
    c.astrolabes.forEach((a: any) => {
      if (a && typeof a === 'object') {
        a.tier = clamp(Math.floor(a.tier || 1), 1, MAX_MAP_TIER);
      }
    });
    if (!c.bestMapTier || typeof c.bestMapTier !== 'object') c.bestMapTier = {};
    if (c.maxMapTierCleared === undefined) c.maxMapTierCleared = 0;
    if (!c.setGear || typeof c.setGear !== 'object') c.setGear = {};
    SET_SLOTS.forEach((sl) => {
      if (c.setGear[sl.id] === undefined) c.setGear[sl.id] = null;
    });
    if (!Array.isArray(c.setBag)) c.setBag = [];
    if (!Array.isArray(c.colorShards)) c.colorShards = [];
    if (!Array.isArray(c.eqShards)) c.eqShards = [null, null, null, null, null, null];
    while (c.eqShards.length < 6) c.eqShards.push(null);
    if (c.eqShards.length > 6) c.eqShards = c.eqShards.slice(0, 6);
    if (!c.pinnacleKills || typeof c.pinnacleKills !== 'object') c.pinnacleKills = {};
    if (!c.pinnacleTiers || typeof c.pinnacleTiers !== 'object') c.pinnacleTiers = {};
    if (!c.pinnacleKeys || typeof c.pinnacleKeys !== 'object') c.pinnacleKeys = {};
    PINNACLE_KEY_IDS.forEach((kid) => {
      if (typeof c.pinnacleKeys[kid] !== 'number') c.pinnacleKeys[kid] = 0;
    });
    // New Expansion State: Essence, Auras, Minions, Jewels, Flat Prestige Allocator, Raids, Soul Form, Trial Keys, Rescued NPCs, Deferred Drafts, Sub-Map Fog
    if (typeof c.baseEssence !== 'number') c.baseEssence = 25;
    if (!c.essenceBossesDefeated || typeof c.essenceBossesDefeated !== 'object') c.essenceBossesDefeated = {};
    if (!Array.isArray(c.activeAuras)) c.activeAuras = [];
    if (!c.activeMinions || typeof c.activeMinions !== 'object') {
      c.activeMinions = c.cls === 'summoner' ? { skel_vanguard: 2 } : {};
    }
    if (!Array.isArray(c.jewelBag)) c.jewelBag = [];
    if (!c.socketedJewels || typeof c.socketedJewels !== 'object') c.socketedJewels = {};
    if (!c.prestigeAlloc || typeof c.prestigeAlloc !== 'object') c.prestigeAlloc = {};
    if (!c.clearedRaidBosses || typeof c.clearedRaidBosses !== 'object') c.clearedRaidBosses = {};
    if (!Array.isArray(c.raidChest)) c.raidChest = new Array(RAID_CHEST_SLOTS).fill(null);
    while (c.raidChest.length < RAID_CHEST_SLOTS) c.raidChest.push(null);
    if (!Array.isArray(c.raidRelicBag)) c.raidRelicBag = [];
    if (!c.trialKeys || typeof c.trialKeys !== 'object') {
      c.trialKeys = { trial_key_1: 0, trial_key_2: 0, trial_key_3: 0, trial_key_4: 0 };
    }
    if (typeof c.soulUnlocked !== 'boolean') c.soulUnlocked = (c.trials || 0) >= 1;
    if (!c.soulRelics || typeof c.soulRelics !== 'object') {
      c.soulRelics = { censer: null, cistern: null, seal: null, bell: null };
    }
    if (!Array.isArray(c.soulRelicBag)) c.soulRelicBag = [];
    if (!c.rescuedNpcs || typeof c.rescuedNpcs !== 'object') {
      // NPCs start locked in Dry Harbor until rescued in campaign rooms (Maren unlocks after Trial 1!)
      c.rescuedNpcs = {
        blacksmith: !!sandboxActive,
        scribe: !!sandboxActive,
        apothecary: !!sandboxActive,
        cartographer: !!sandboxActive,
        classmaster: !!sandboxActive,
        spirit_broker: !!c.soulUnlocked || !!sandboxActive
      };
    }
    if (c.soulUnlocked) c.rescuedNpcs.spirit_broker = true;
    if (!Array.isArray(c.pendingDrafts)) c.pendingDrafts = [];
    if (!c.visitedPois || typeof c.visitedPois !== 'object') c.visitedPois = {};
    if (!save.lootFilter) save.lootFilter = { ...DEFAULT_LOOT_FILTER, targetAffixes: [] };
    if (c.bestEndlessFloor === undefined) c.bestEndlessFloor = 0;
    if (!Array.isArray(c.selectedMapMods)) c.selectedMapMods = [];
    if (!Array.isArray(c.selectedForecastRains)) c.selectedForecastRains = [];
    c.selectedForecastRains = c.selectedForecastRains.filter((r: any) => !!RAINS[r as RainId]).slice(0, save.awningTier || 1);
    // Cast-On Essence Meta Gems & Essence Support Gems initialization
    if (!c.castOn || typeof c.castOn !== 'object') c.castOn = {};
    CAST_ON_GEMS.forEach((cg) => {
      if (!c.castOn[cg.id] || typeof c.castOn[cg.id] !== 'object') {
        c.castOn[cg.id] = { active: false, skillId: null, supports: [null, null] };
      } else {
        c.castOn[cg.id].active = !!c.castOn[cg.id].active;
        if (!Array.isArray(c.castOn[cg.id].supports)) c.castOn[cg.id].supports = [null, null];
        while (c.castOn[cg.id].supports.length < 2) c.castOn[cg.id].supports.push(null);
      }
    });
    if (!c.essenceSupports || typeof c.essenceSupports !== 'object') c.essenceSupports = {};
    if (!c.auraSupports || typeof c.auraSupports !== 'object') c.auraSupports = {};
    if (!c.minionSupports || typeof c.minionSupports !== 'object') c.minionSupports = {};
    // Sanitize equipped gear bases, skill slots & bag items so legacy/invalid refs can never crash
    c.eqSkills = (c.eqSkills || [null, null, null]).slice(0, 3).map((sid: any) => (sid && SKILLS[sid] ? sid : null));
    while (c.eqSkills.length < 3) c.eqSkills.push(null);
    c.eqSupports = c.eqSupports.map((row: any[]) =>
      row.map((supId: any) => (supId && SUPPORT_GEMS[supId] ? supId : null))
    );
    CAST_ON_GEMS.forEach((cg) => {
      const cfg = c.castOn[cg.id];
      if (cfg.skillId && !SKILLS[cfg.skillId]) cfg.skillId = null;
      cfg.supports = cfg.supports.map((eid: any) => (eid && ESSENCE_SUPPORTS[eid] ? eid : null));
    });
    if (c.gear && typeof c.gear === 'object') {
      Object.keys(c.gear).forEach((slotKey) => {
        const gi = c.gear[slotKey];
        if (gi && !BASES[gi.base]) {
          gi.base = slotKey === 'main' ? 'sword' : slotKey === 'off' ? 'shield' : slotKey === 'armor' ? 'armor' : slotKey.startsWith('ring') ? 'ring' : 'helm';
        }
        if (gi && !Array.isArray(gi.mods)) gi.mods = [];
        if (gi && !Array.isArray(gi.runes)) gi.runes = [];
      });
    }
    if (Array.isArray(c.bag)) {
      c.bag = c.bag.filter((bi: any) => bi && typeof bi === 'object');
      c.bag.forEach((bi: any) => {
        if (!bi.base || !BASES[bi.base]) bi.base = 'ring';
        if (!Array.isArray(bi.mods)) bi.mods = [];
        if (!Array.isArray(bi.runes)) bi.runes = [];
      });
    }
    c.flasks.forEach(ensureFlaskShape);
    const unplaced: any[] = [];
    c.bag = c.bag.filter((it: any) => it && typeof it === 'object');
    c.bag.forEach((it: any) => {
      if (!BASES[it.base]) it.base = 'ring';
      if (!Array.isArray(it.mods)) it.mods = [];
      if (!Array.isArray(it.runes)) it.runes = [];
      if (it.base === 'flask') ensureFlaskShape(it);
      if (it.gx === undefined || it.gy === undefined) unplaced.push(it);
      else {
        const sz = itemSize(it),
          ov = gridOverlaps(c.bag, it.gx, it.gy, sz.w, sz.h, it);
        if (!ov || ov.length > 0) {
          delete it.gx;
          delete it.gy;
          unplaced.push(it);
        }
      }
    });
    unplaced.forEach((it) => {
      const sz = itemSize(it),
        sp = findSpot(c.bag, sz.w, sz.h);
      if (sp) {
        it.gx = sp.gx;
        it.gy = sp.gy;
      }
    });
    c.bag = c.bag.filter((it: any) => it.gx !== undefined);
  }

  /* ---------- classes & character creation ---------- */
  const CLASSES: Record<string, any> = {
    melee: {
      name: 'Warrior',
      weapon: 'sword',
      off: 'shield',
      skill: 'cleave',
      text: 'Tough, up close. Melee hits deal +25% damage, +20% max life, takes 20% less damage.'
    },
    ranger: {
      name: 'Ranger',
      weapon: 'shortbow',
      off: 'quiver',
      skill: 'volley',
      text: 'Fast and precise. Arrows pierce a second foe, +25% increased crit chance with a bow.'
    },
    mage: {
      name: 'Mage',
      weapon: 'wand',
      off: 'focus',
      skill: 'nova',
      text: 'Elemental caster. Wands & staves get bigger blasts, +15% elemental damage, starts with an Ember rune.'
    },
    summoner: {
      name: 'Summoner',
      weapon: 'sceptre_bone',
      off: 'ball_glass',
      skill: 'summon_swarm',
      text: 'Essence binder. Wields Sceptres & Essence Orbs to command permanent passive minions and spirit swarms. +25% Minion Damage.'
    }
  };

  function cleanName(n: string) {
    return String(n || '').replace(/[<>&"']/g, '').trim().slice(0, 14);
  }
  function randomName() {
    return pick(['Ash', 'Bryn', 'Cole', 'Dax', 'Eli', 'Finn', 'Gray', 'Juno', 'Kit', 'Rook']) + '-' + ri(10, 99);
  }
  function newChar(id: string, name: string, raceId: RaceId = 'human', appearance?: HeroAppearance) {
    const k = CLASSES[id];
    const safeRace: RaceId = RACES[raceId] ? raceId : 'human';
    const app = normalizeAppearance(appearance, safeRace);
    const spEff = aggregateSpiteEffects(save.spiteWeb || {});
    const startRar = spEff.startUncommon ? 1 : 0;
    function plain(base: string) {
      const safeB = BASES[base] ? base : 'sword';
      const it = makeItem(1, { base: safeB, rarity: startRar, sock: 1 });
      if (startRar === 0) it.name = BASES[safeB].name;
      return it;
    }
    const belt = plain('belt');
    belt.flasks = 2;
    const gear: any = { main: plain(k.weapon), belt };
    if (k.off) gear.off = plain(k.off);
    const sk: any = {};
    sk[k.skill] = 1;
    const startTree: Record<string, number> = {};
    startTree[startNodeForClass(id)] = 1;
    const totalLives = 3 + (spEff.startBonusLife || 0);
    const rBonusPts = RACES[safeRace].mods.startPts || 0;
    const c: any = {
      name: cleanName(name) || randomName(),
      cls: id,
      race: safeRace,
      appearance: app,
      lvl: 1,
      xp: 0,
      pts: 0,
      treePts: 1 + rBonusPts,
      bonusPts: 0,
      bonusMilestones: {},
      secretBosses: {},
      boons: {},
      roomsForDraft: 0,
      trials: 0,
      asc: null,
      ascPts: 0,
      ascTree: {},
      tree: startTree,
      skills: sk,
      eqSkills: [k.skill, null, null],
      supports: {},
      eqSupports: [
        [null, null, null],
        [null, null, null],
        [null, null, null]
      ],
      gear,
      bag: [],
      flasks: [makeFlask(1, 0), makeFlask(1, 0), null, null, null],
      runes: {},
      craft: {
        awake: 1 + (spEff.startAwake || 0),
        aug: spEff.startAug || 0,
        reforge: spEff.startReforge || 0
      },
      shards: 0,
      gold: spEff.startGold || 0,
      deep: 1,
      lives: totalLives,
      maxLives: totalLives,
      bossKills: 0,
      rareKills: 0,
      campaignCleared: false,
      prestige: 0,
      prestigeXp: 0,
      setGear: {
        wrist1: null,
        wrist2: null,
        ear1: null,
        ear2: null,
        lantern: null,
        watch: null,
        brooch: null,
        talisman: null
      },
      setBag: [],
      colorShards: [],
      eqShards: [null, null, null, null, null, null],
      pinnacleKills: {},
      pinnacleKeys: { key_vaelor: 0, key_nyxara: 0, key_malakor: 0, key_aurelius: 0 },
      bestEndlessFloor: 0,
      selectedMapMods: []
    };
    if (id === 'mage') gear.main.runes = ['fire'];
    return c;
  }
  function isEndgameUnlocked(c: any) {
    return !!(c && (c.campaignCleared || (c.lvl || 1) >= MAX_LEVEL || (c.deep || 1) >= 20 || sandboxActive));
  }
  function isPrestigeUnlocked(c: any) {
    return !!(c && (c.lvl || 1) >= MAX_LEVEL);
  }
  function className(c: any) {
    if (c && c.asc && ASCENDANCIES[c.asc]) return ASCENDANCIES[c.asc].name;
    return CLASSES[c.cls] ? CLASSES[c.cls].name : 'Wanderer';
  }

  let hero: any = null;
  function worn() {
    return SLOTS.map((sl) => hero.gear[sl]).filter((x) => !!x);
  }
  function rankOf(id: string) {
    return (hero && hero.tree && hero.tree[id]) || (hero && hero.ascTree && hero.ascTree[id]) || 0;
  }
  function boonRank(id: string) {
    return (hero && hero.boons && hero.boons[id]) || 0;
  }
  function hasU(u: string) {
    return worn().some((it) => it.u === u);
  }
  function isMelee(w: string) {
    return w === 'shortsword' || w === 'sword' || w === 'longsword' || w === 'greatsword' || w === 'hammer' || w === 'fists';
  }
  function isBow(w: string) {
    return w === 'shortbow' || w === 'bow' || w === 'heavybow';
  }
  function isSceptre(w: string) {
    return !!w && w.startsWith('sceptre_');
  }
  function isMagic(w: string) {
    return w === 'wand' || w === 'staff' || isSceptre(w);
  }
  function maxFlaskSlots() {
    return hero && hero.gear.belt ? hero.gear.belt.flasks || 1 : 0;
  }

  /* ---------- state, rooms and hub ---------- */
  let S: any = { mode: 'title' },
    P: any = null,
    foes: any[] = [],
    shots: any[] = [],
    fx: any[] = [],
    texts: any[] = [],
    hazards: any[] = [],
    bossArenaObjs: BossArenaObj[] = [],
    clouds: any[] = [],
    delayedActions: { t: number; fn: () => void }[] = [],
    ST: any,
    PLATS: any[] = [],
    SOLIDS: any[] = [],
    WW = W,
    WH = H,
    curFloor = FLOOR,
    cam = 0,
    camY = 0,
    drops: any[] = [],
    minions: any[] = [],
    deathAnims: any[] = [],
    lvlPulses: any[] = [],
    hitVignetteT = 0,
    hitVignetteCol = '#ff3b5c',
    noticeMsg = '';

  const mpClient = new MultiplayerClient();
  let mpMenuOpen = false;
  let mpTradeDraftItems: any[] = [];
  let mpTradeDraftGold = 0;
  let enemyNetSeq = 0;

  function currentZoneId(): string {
    if (!S || S.mode !== 'run') return 'hub';
    return `${S.region || 'whisperwood'}:${S.depth || 1}:${S.room || 1}`;
  }

  function isNetEnemyGuest(): boolean {
    if (!mpClient.inRoom || !S || S.mode !== 'run') return false;
    return !mpClient.isZoneHost(currentZoneId());
  }

  function isNetEnemyHost(): boolean {
    if (!mpClient.inRoom || !S || S.mode !== 'run') return false;
    return mpClient.isZoneHost(currentZoneId());
  }

  function createSeededRng(seedStr: string): () => number {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return () => {
      h = (h + 0x6d2b79f5) >>> 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function formatZoneLabel(zoneId: string): string {
    if (!zoneId || zoneId === 'hub') return 'Dry Harbor (Hub)';
    const parts = String(zoneId).split(':');
    const regId = parts[0] as RegionId;
    const depth = Number(parts[1]) || 1;
    const room = Number(parts[2]) || 1;
    const reg = REGIONS[regId];
    const regName = reg ? reg.name : regId;
    const roomLbl = room > ROOMS ? 'Boss Chamber' : `Room ${room}/${ROOMS}`;
    return `${regName} · D${depth} · ${roomLbl}`;
  }

  function getMaxUnlockedZoneLevel(): number {
    if (!hero) return 1;
    if (sandboxActive) return 100;
    const maxD = Math.max(hero.best || 0, hero.maxDepth || 0, 0);
    return Math.max(hero.lvl || 1, areaLevel(maxD + 1));
  }

  function canTeleportToZone(zoneId: string): {
    ok: boolean;
    reason?: string;
    region?: RegionId;
    depth?: number;
    room?: number;
  } {
    if (!zoneId || zoneId === 'hub') return { ok: true };
    const parts = String(zoneId).split(':');
    const regId = parts[0] as RegionId;
    const depth = Math.max(1, Math.min(200, Math.floor(Number(parts[1]) || 1)));
    const room = Math.max(1, Math.min(ROOMS + 1, Math.floor(Number(parts[2]) || 1)));
    const reg = REGIONS[regId];
    if (!reg) return { ok: false, reason: 'Unknown destination zone.' };
    if (!hero) return { ok: false, reason: 'Load a hero before teleporting.' };

    const maxUnlockedLvl = getMaxUnlockedZoneLevel();
    const visited = Array.isArray(hero.visitedRegions) && hero.visitedRegions.includes(regId);
    if (!sandboxActive && !visited && maxUnlockedLvl < reg.minLvl) {
      return {
        ok: false,
        reason: `Locked: requires Lv ${reg.minLvl} or campaign progress to ${reg.name}`
      };
    }
    const targetAreaLvl = areaLevel(depth);
    if (!sandboxActive && targetAreaLvl > maxUnlockedLvl + 8) {
      return {
        ok: false,
        reason: `Locked: reach Area Lv ${Math.max(reg.minLvl, targetAreaLvl - 8)} first (yours: Lv ${maxUnlockedLvl})`
      };
    }
    return { ok: true, region: regId, depth, room };
  }

  function forceEmitLocalMovement(): void {
    if (!mpClient.inRoom || !hero || !P) return;
    mpClient.emitMovement(
      {
        x: P.x,
        y: P.y,
        vx: P.vx || 0,
        vy: P.vy || 0,
        face: (P.face >= 0 ? 1 : -1) as -1 | 1,
        aimAngle: P.aimAngle !== undefined ? P.aimAngle : P.face >= 0 ? 0 : Math.PI,
        onGround: !!P.onGround,
        roll: P.roll || 0,
        swing: P.swing || 0,
        hp: P.hp,
        maxHp: ST.maxLife,
        es: P.es || 0,
        maxEs: ST.maxES || 0,
        spectral: !!P.spectral,
        zoneId: currentZoneId(),
        lvl: hero.lvl || 1,
        prestige: hero.prestige || 0,
        rarityLuck: ST.rarityPct || 0
      },
      true
    );
  }

  function teleportToPartyMember(rp: PlayerPresence): void {
    if (!hero || !P) return;
    const chk = canTeleportToZone(rp.zoneId);
    if (!chk.ok) {
      if (P) say(P.x, P.y - 38, chk.reason || 'Zone not unlocked!', '#ff5d6c');
      return;
    }
    mpMenuOpen = false;
    closeMenu();
    if (!rp.zoneId || rp.zoneId === 'hub') {
      toHub();
      P.x = clamp(rp.x || HUB.spawn, 28, WW - 28);
      P.y = curFloor;
      P.vx = 0;
      P.vy = 0;
      say(P.x, P.y - 38, `Teleported to ${rp.name}!`, '#7fe0ff');
      fx.push({ ring: [P.x, P.y - 10, 34], c: '#7fe0ff', t: 0.3, maxT: 0.3 });
      forceEmitLocalMovement();
      return;
    }
    const targetDepth = chk.depth || 1;
    const targetRegion = chk.region || ('whisperwood' as RegionId);
    const targetRoom = chk.room || 1;
    startRun(targetDepth, 0, targetRegion);
    if (S.room !== targetRoom) {
      S.room = targetRoom;
      enterRoom();
    }
    const safePos = nudgeClearOfSolids(
      clamp(rp.x || P.x, 34, WW - 34),
      clamp(rp.y || curFloor, 56, curFloor),
      8,
      20
    );
    P.x = safePos.x;
    P.y = safePos.y;
    P.vx = 0;
    P.vy = 0;
    P.inv = 1.2;
    say(P.x, P.y - 40, `Joined ${rp.name} in ${formatZoneLabel(rp.zoneId)}`, '#7fe0ff');
    fx.push({ ring: [P.x, P.y - 10, 38], c: '#7fe0ff', t: 0.34, maxT: 0.34 });
    forceEmitLocalMovement();
    mpClient.requestEnemiesSync(currentZoneId());
  }

  function emitZoneEnemiesSync(force = false): void {
    if (!isNetEnemyHost()) return;
    mpClient.emitEnemiesSync(
      currentZoneId(),
      S.kills || 0,
      S.need || 12,
      !!S.door,
      !!S.roomCleared,
      serializeEnemiesForNet(),
      force
    );
  }

  function spawnRemoteCombatVisual(playerId: string, action: CombatActionPayload): void {
    if (!S || (S.mode !== 'run' && S.mode !== 'hub')) return;
    if (action.zoneId !== currentZoneId()) return;
    mpClient.triggerRemoteSwing(playerId, action.ang);

    const col = action.color || '#7fe0ff';
    const ox = action.x;
    const oy = action.y;
    const ang = action.ang || 0;
    const count = clamp(Math.round(action.count || 1), 1, 9);
    const spread = action.spread || 0.14;
    const reach = action.reach || 26;
    const spd = action.spd || 320;

    if (action.kind === 'melee') {
      spawnSlash(ox, oy, reach, ang, col, action.twoHand || reach > 32 ? 6 : 4, 0.19);
      burstParticles(ox + Math.cos(ang) * (reach * 0.55), oy + Math.sin(ang) * (reach * 0.55), 7, col, 35, 115, {
        ang,
        spread: 1.4,
        grav: 60,
        size: 2.1,
        altCol: '#ffffff',
        life: 0.24
      });
    } else if (action.kind === 'shoot') {
      if (action.wave) {
        shots.push({
          x: ox + Math.cos(ang) * 8,
          y: oy + Math.sin(ang) * 8,
          vx: Math.cos(ang) * (action.spd || 260),
          vy: Math.sin(ang) * (action.spd || 260),
          ang,
          mine: true,
          remoteVisual: true,
          wave: true,
          t: 0.72,
          hits: [],
          pierce: 99,
          col
        });
        return;
      }
      if (action.magic || action.sceptreMark) {
        fx.push({ ring: [ox + Math.cos(ang) * 8, oy + Math.sin(ang) * 8, action.sceptreMark ? 8 : 11], c: col, t: 0.14, maxT: 0.14 });
      }
      burstParticles(ox + Math.cos(ang) * 8, oy + Math.sin(ang) * 8, 5, col, 28, 95, { ang, spread: 0.9, grav: 25, altCol: '#ffffff', life: 0.2 });
      for (let i = 0; i < count; i++) {
        const off = (i - (count - 1) / 2) * spread;
        const sa = ang + off;
        shots.push({
          x: ox + Math.cos(sa) * 8,
          y: oy + Math.sin(sa) * 8,
          vx: Math.cos(sa) * spd,
          vy: Math.sin(sa) * spd,
          ang: sa,
          mine: true,
          remoteVisual: true,
          magic: !!action.magic || !!action.sceptreMark,
          smallMagic: !!action.smallMagic || !!action.sceptreMark,
          sceptreMark: !!action.sceptreMark,
          t: action.sceptreMark ? 1.25 : 1.5,
          hits: [],
          pierce: 0,
          col
        });
      }
    } else if (action.kind === 'skill') {
      const sk = action.skillId ? SKILLS[action.skillId] : null;
      const skCol = sk?.color || col;
      const aoe = action.aoe || 1;
      const rad = Math.round(42 * aoe);
      fx.push({ ring: [ox, oy, rad], c: skCol, t: 0.28, maxT: 0.28 });
      spawnSlash(ox, oy, Math.max(26, Math.round(32 * aoe)), ang, skCol, 5, 0.22);
      burstParticles(ox, oy, 12, skCol, 45, 165, { ang, spread: 2.2, grav: 65, altCol: '#ffffff', size: 2.4, life: 0.32 });
      const projTotal = clamp(count, 1, 7);
      const wr = sk?.weaponReq;
      const isMagicReq = wr === 'magic' || wr === 'staff' || wr === 'sceptre' || wr === 'magic_or_blade' || wr === 'magic_or_sceptre';
      const isRangedReq = wr === 'bow' || wr === 'bow_or_shortsword' || wr === 'blade_or_bow' || isMagicReq;
      if (isRangedReq || projTotal > 1) {
        const pCount = Math.max(1, Math.min(5, projTotal));
        for (let i = 0; i < pCount; i++) {
          const off = (i - (pCount - 1) / 2) * (spread || 0.16);
          const sa = ang + off;
          shots.push({
            x: ox + Math.cos(sa) * 10,
            y: oy + Math.sin(sa) * 10,
            vx: Math.cos(sa) * spd,
            vy: Math.sin(sa) * spd,
            ang: sa,
            mine: true,
            remoteVisual: true,
            magic: isMagicReq,
            wave: !isRangedReq,
            t: 1.15,
            hits: [],
            pierce: 2,
            col: skCol
          });
        }
      }
    }
  }

  function serializeEnemiesForNet(): NetEnemyState[] {
    const out: NetEnemyState[] = [];
    for (let i = 0; i < foes.length; i++) {
      const e = foes[i];
      if (!e || e.dead || e.type === 'dummy') continue;
      if (!e.netId) e.netId = `e_${++enemyNetSeq}`;
      const isBoss = e.type === 'boss';
      out.push({
        id: e.netId,
        t: e.defId || e.sprite || e.spr || e.type || 'crypt_shambler',
        name: e.bossDef?.name || e.name || 'Foe',
        rar: Number(e.rarity) || 0,
        x: Math.round(e.x * 10) / 10,
        y: Math.round(e.y * 10) / 10,
        vx: Math.round((e.vx || 0) * 10) / 10,
        vy: Math.round((e.vy || 0) * 10) / 10,
        w: e.w || 16,
        h: e.h || 20,
        hp: Math.max(0, Math.round(e.hp)),
        max: Math.max(1, Math.round(e.max)),
        face: (e.vx || 0) < 0 ? -1 : 1,
        col: e.color || '#c9cde0',
        elem: e.elem || 'phys',
        boss: isBoss,
        bossId: e.pinnacleBossId || e.secretBossId || e.kind || undefined,
        affixes: Array.isArray(e.affixes) ? e.affixes.slice(0, 4) : [],
        mods: Array.isArray(e.mods) ? e.mods.slice(0, 4) : [],
        spiritShield: !!e.spiritShield,
        phaseInvuln: (e.phaseInvuln || 0) > 0
      });
    }
    return out;
  }

  function applyRemoteEnemiesSnapshot(list: NetEnemyState[], kills: number, need: number, doorOpen: boolean, roomCleared: boolean): void {
    if (!S || S.mode !== 'run') return;
    S.kills = Math.max(S.kills || 0, kills || 0);
    if (need > 0) S.need = need;
    if (doorOpen) S.door = true;
    if (roomCleared) S.roomCleared = true;

    const existingById = new Map<string, any>();
    for (let i = 0; i < foes.length; i++) {
      if (foes[i].netId) existingById.set(foes[i].netId, foes[i]);
    }
    const nextFoes: any[] = [];
    const baseDmg = Math.max(8, Math.round(14 * dmgScale(S.depth || 1)));

    for (let i = 0; i < list.length; i++) {
      const ne = list[i];
      const prev = existingById.get(ne.id);
      if (prev) {
        prev.netTargetX = ne.x;
        prev.netTargetY = ne.y;
        prev.netVx = ne.vx;
        prev.netVy = ne.vy;
        prev.netUpdatedAt = performance.now();
        // Snap only on large teleports, otherwise interpolate smoothly in update()
        if (Math.hypot(prev.x - ne.x, prev.y - ne.y) > 130) {
          prev.x = ne.x;
          prev.y = ne.y;
        }
        prev.hp = ne.hp;
        prev.max = Math.max(1, ne.max);
        prev.phaseInvuln = ne.phaseInvuln ? 0.5 : 0;
        prev.spiritShield = !!ne.spiritShield;
        nextFoes.push(prev);
      } else {
        const isBoss = !!ne.boss;
        const def = ENEMY_TYPES[ne.t];
        const pb = ne.bossId && PINNACLE_BOSS_BY_ID[ne.bossId] ? PINNACLE_BOSS_BY_ID[ne.bossId] : null;
        const sb = ne.bossId && SECRET_BOSS_BY_ID[ne.bossId] ? SECRET_BOSS_BY_ID[ne.bossId] : null;
        const bKey = ne.bossId && BOSSES[ne.bossId] ? ne.bossId : 'gate';
        const bDef = isBoss
          ? { ...(pb || sb || BOSSES[bKey] || BOSSES.gate), name: ne.name || 'BOSS', color: ne.col || '#d9534f' }
          : undefined;
        const spr = pb ? pb.spr : sb ? sb.spr : def ? def.sprite : bDef?.spr || 'walker';
        const el = (ne.elem || def?.elem || 'phys') as ElementType;
        nextFoes.push({
          netId: ne.id,
          isRemoteSynced: true,
          type: isBoss ? 'boss' : def?.behavior || 'walker',
          defId: def ? def.id : ne.t || 'crypt_shambler',
          kind: ne.bossId || undefined,
          bossDef: bDef,
          pinnacleBossId: pb ? pb.id : null,
          secretBossId: sb ? sb.id : null,
          sprite: spr,
          spr,
          name: ne.name || def?.name || 'Foe',
          color: ne.col || def?.color || '#c9cde0',
          projColor: def?.projColor || (el !== 'phys' ? ELEM_META[el]?.color : '#ff6b6b'),
          elem: el,
          elemRatio: el !== 'phys' ? 0.7 : 0,
          rarity: ne.rar || 0,
          affixes: ne.affixes || [],
          mods: ne.mods || [],
          res: ne.affixes && ne.affixes[0] ? ne.affixes[0] : null,
          x: ne.x,
          y: ne.y,
          netTargetX: ne.x,
          netTargetY: ne.y,
          netVx: ne.vx,
          netVy: ne.vy,
          netUpdatedAt: performance.now(),
          vx: ne.vx,
          vy: ne.vy,
          w: ne.w || 16,
          h: ne.h || 20,
          hp: ne.hp,
          max: Math.max(1, ne.max),
          dmg: isBoss ? baseDmg * 2 : baseDmg,
          cd: 1,
          st: {},
          born: 0,
          wind: 0,
          dash: 0,
          aggro: true,
          phase: 1,
          phaseInvuln: ne.phaseInvuln ? 0.5 : 0,
          spiritShield: !!ne.spiritShield
        });
      }
    }
    const dummies = foes.filter((f) => f.type === 'dummy');
    foes = [...dummies, ...nextFoes];
  }

  function applyRemoteEnemyAttack(att: EnemyAttackPayload): void {
    if (!S || S.mode !== 'run' || att.zoneId !== currentZoneId()) return;
    const el = (att.elem || 'phys') as ElementType;
    if (att.kind === 'shot' && shots.length < MAX_SHOTS) {
      shots.push({
        x: att.x,
        y: att.y,
        vx: att.vx || 0,
        vy: att.vy || 0,
        dmg: att.dmg,
        t: att.t || 2.4,
        col: att.col || '#ff6b6b',
        chill: el === 'cold',
        elem: el,
        elemRatio: att.elemRatio !== undefined ? att.elemRatio : el !== 'phys' ? 0.75 : 0
      });
    } else if (att.kind === 'hazard') {
      hazards.push({
        x: att.x,
        y: att.y,
        t: att.t || 0.85,
        dmg: att.dmg,
        elem: el === 'phys' ? 'light' : el,
        elemRatio: att.elemRatio ?? 0.85,
        chill: el === 'cold'
      });
    }
  }

  function applyRemoteEnemyKilled(ev: EnemyKilledPayload): void {
    if (!S || S.mode !== 'run' || ev.zoneId !== currentZoneId()) return;
    const idx = foes.findIndex((f) => f.netId === ev.enemyId);
    const e = idx >= 0 ? foes[idx] : null;
    if (e) {
      e.dead = true;
      spawnDeathBurst(e);
      foes.splice(idx, 1);
    }
    sfx('kill');
    const col = ev.col || '#ffe066';
    fx.push({ ring: [ev.x, ev.y - 12, ev.boss ? 72 : 24], c: col, t: ev.boss ? 0.42 : 0.22, maxT: ev.boss ? 0.42 : 0.22 });
    burstParticles(ev.x, ev.y - 12, ev.boss ? 36 : 12, col, 50, ev.boss ? 210 : 155, { grav: 290, size: ev.boss ? 3.5 : 2.6, life: 0.45 });
    addShake(ev.boss ? 6 : 1.6, ev.boss ? 0.3 : 0.1);

    S.kills = Math.max(S.kills || 0, ev.kills || 0);
    if (ev.need > 0) S.need = ev.need;
    if (ev.door) S.door = true;
    if (hero) {
      if (ev.gold > 0) {
        hero.gold = (hero.gold || 0) + ev.gold;
        say(ev.x, ev.y - 24, `+${ev.gold}g`, '#f2c14e');
      }
      if (ev.xp > 0) gainXp(ev.xp);
      gainFlaskFill(ev.boss ? 45 : 8);
      if (ST.onKill > 0 && P) P.hp = Math.min(ST.maxLife, P.hp + ST.onKill);
    }
    if (ev.boss) {
      S.door = true;
      S.done = true;
      S.bossExit = { x: clamp(WW - 90, 80, WW - 60), y: curFloor };
      if (P) say(P.x, P.y - 44, 'Boss Defeated with Party!', '#54d17a');
    }
  }

  mpClient.onEvent = (msg) => {
    if (destroyed) return;
    if (msg.type === 'drop:spawned' && msg.drop && S && (S.mode === 'run' || S.mode === 'hub')) {
      const curZone = currentZoneId();
      if (msg.drop.zoneId === curZone && !drops.some((d) => d.dropId === msg.drop.dropId)) {
        drops.push({ x: clamp(msg.drop.x, 24, WW - 24), y: clamp(msg.drop.y, 40, curFloor), item: msg.drop.item, dropId: msg.drop.dropId });
      }
    } else if (msg.type === 'drop:claimed') {
      drops = drops.filter((d) => d.dropId !== msg.dropId);
    } else if (msg.type === 'combat:action_broadcast' && msg.action) {
      spawnRemoteCombatVisual(msg.playerId, msg.action);
    } else if (msg.type === 'combat:hit_broadcast') {
      if (isNetEnemyHost() && msg.zoneId === currentZoneId()) {
        const target = foes.find((f) => !f.dead && f.netId === msg.enemyId);
        if (target) {
          hurt(target, msg.dmg, msg.color || (msg.crit ? '#ffd23f' : '#7fe0ff'), true);
          if (target.hp <= 0) {
            kill(target);
          } else {
            emitZoneEnemiesSync(true);
          }
        }
      }
    } else if (msg.type === 'enemies:sync_broadcast') {
      if (isNetEnemyGuest() && msg.zoneId === currentZoneId()) {
        applyRemoteEnemiesSnapshot(msg.enemies, msg.kills, msg.need, msg.door, msg.roomCleared);
      }
    } else if (msg.type === 'enemies:request_broadcast') {
      if (isNetEnemyHost() && msg.zoneId === currentZoneId()) {
        emitZoneEnemiesSync(true);
      }
    } else if (msg.type === 'enemy:attack_broadcast' && msg.attack) {
      if (isNetEnemyGuest()) {
        applyRemoteEnemyAttack(msg.attack);
      }
    } else if (msg.type === 'enemy:killed_broadcast' && msg.kill) {
      if (isNetEnemyGuest()) {
        applyRemoteEnemyKilled(msg.kill);
      }
    } else if (msg.type === 'trade:incoming' || msg.type === 'trade:state') {
      if (mpMenuOpen || (menu.hidden && msg.type === 'trade:incoming')) {
        openMultiplayerModal();
      }
    } else if (msg.type === 'trade:complete' && hero) {
      // Remove our offered items & gold, add received items & gold atomically!
      const sent = msg.gave || { items: [], gold: 0 };
      const recv = msg.received || { items: [], gold: 0 };
      (sent.items || []).forEach((si: any) => {
        const idx = hero.bag.findIndex((b: any) => b.id === si.id);
        if (idx >= 0) hero.bag.splice(idx, 1);
      });
      hero.gold = Math.max(0, (hero.gold || 0) - Math.max(0, Number(sent.gold) || 0) + Math.max(0, Number(recv.gold) || 0));
      (recv.items || []).forEach((riItem: any) => {
        delete riItem.gx;
        delete riItem.gy;
        placeOrDrop(riItem);
      });
      mpTradeDraftItems = [];
      mpTradeDraftGold = 0;
      sfx('loot');
      persist();
      if (P) say(P.x, P.y - 42, 'Trade Complete!', '#54d17a');
      if (mpMenuOpen) openMultiplayerModal();
    } else if (msg.type === 'trade:cancelled') {
      mpTradeDraftItems = [];
      mpTradeDraftGold = 0;
      if (mpMenuOpen) openMultiplayerModal();
    } else if (
      msg.type === 'room:init' ||
      msg.type === 'room:meta' ||
      msg.type === 'user:joined' ||
      msg.type === 'user:left' ||
      msg.type === 'chat:broadcast' ||
      msg.type === 'room:list_res' ||
      msg.type === 'error'
    ) {
      if (msg.type === 'room:init' || msg.type === 'user:joined') {
        if (S && S.mode === 'run') {
          if (isNetEnemyHost()) {
            emitZoneEnemiesSync(true);
          } else if (isNetEnemyGuest()) {
            mpClient.requestEnemiesSync(currentZoneId());
          }
        }
      }
      if (mpMenuOpen) openMultiplayerModal();
    }
  };

  function stats() {
    const s: any = {
      str: 0,
      dex: 0,
      int: 0,
      flatPhys: 0,
      flatElem: 0,
      dmgPct: 0,
      physDmgPct: 0,
      meleeDmgPct: 0,
      twoHandDmgPct: 0,
      twoHandSpdPct: 0,
      twoHandReachPct: 0,
      oneHandSwordDmg: 0,
      oneHandSwordSpd: 0,
      bowDmgPct: 0,
      bowSpdPct: 0,
      bowCrit: 0,
      magicWepDmgPct: 0,
      shieldArmorPct: 0,
      shieldDmgReduce: 0,
      quiverBowSpd: 0,
      grimoireElemPct: 0,
      grimoireCdr: 0,
      helmChestArmorPct: 0,
      bootsMovePct: 0,
      dmgPerRing: 0,
      lifePerRing: 0,
      flaskPerFlask: 0,
      elemPerRune: 0,
      procPerRune: 0,
      life: 0,
      maxLife: 0,
      maxLifePct: 0,
      armor: 0,
      armorPct: 0,
      elem: 0,
      haste: 0,
      crit: 0,
      critDmg: 50,
      leech: 0,
      move: 0,
      proc: 0,
      regen: 0,
      regenPct: 0,
      onKill: 0,
      goldPct: 0,
      xpPct: 0,
      flaskPct: 0,
      flaskFillPct: 0,
      flaskCostPct: 0,
      dodgeCd: 0,
      cdr: 0,
      dmgReduce: 0,
      allStat: 0,
      wExec: 0,
      wLeech: 0,
      projPct: 0,
      burnPct: 0,
      poisonPct: 0,
      poisonChance: 0,
      aoePct: 0,
      chainPct: 0,
      chillBonus: 0,
      airPct: 0,
      farPct: 0,
      bonusPierce: 0,
      evadeChance: 0,
      thornsPct: 0,
      skillDmgPct: 0,
      skillHealPct: 0,
      skillHasteBuff: 0,
      overloadProc: 0,
      dmgVsPoisoned: 0,
      dmgVsChilled: 0,
      doubleHitChance: 0,
      frenzyOnHit: 0,
      flaskOverdrive: 0,
      burnCritBoom: 0,
      spreadPoison: 0,
      dotLeech: 0,
      freezeImmune: 0,
      deadeye3rd: 0,
      shadowDance: 0,
      dodgeBlast: 0,
      pointBlank: 0,
      duelistGambit: 0,
      physToElem50: 0,
      ironReflexes: 0,
      halfArmor: 0,
      noCrit: 0,
      noCritMult: 0,
      zeroEvade: 0,
      elemPer8Str: 0,
      dmgPer12Armor: 0,
      elemPer18Life: 0,
      dmgPerMove3: 0,
      flatBaseCrit: 0,
      rarityLuck: 0,
      shardLuck: 0,
      spiteGainPct: 0,
      resFire: 0,
      resCold: 0,
      resLight: 0,
      resVoid: 0,
      resChaos: 0,
      resAll: 0,
      resPenalty: 0,
      resChaosPenalty: 0,
      rawResFire: 0,
      rawResCold: 0,
      rawResLight: 0,
      rawResVoid: 0,
      rawResChaos: 0,
      evasion: 0,
      evasionPct: 0,
      evasionRating: 0,
      maxES: 0,
      esPct: 0,
      esRechargePct: 0,
      esRechargeDelayPct: 0,
      esRechargeDelaySec: ES_RECHARGE_DELAY,
      wickedWard: 0,
      ghostDance: 0,
      sovereignBrand: 0,
      essenceFlat: 0,
      essencePct: 0,
      essenceResEffPct: 0,
      triggerEnergyPct: 0,
      triggerDmgPct: 0,
      maxEssence: 25,
      reservedEssence: 0,
      freeEssence: 25,
      minionDmgPct: 0,
      minionLifePct: 0,
      minionSpdPct: 0,
      minionCrit: 0,
      minionMarkedDmgPct: 0,
      sceptreMarkChain: 0,
      maxMinions: 0,
      auraEffPct: 0,
      soulDurPct: 0,
      soulHpPct: 0,
      soulSpeedPct: 0,
      soulLockoutRed: 0,
      soulBuffPct: 0,
      soulBanishPower: 0,
      jewelEval: null as any,
      runes: {}
    };

    let totalRunes = 0;
    let ringCount = 0;
    let shieldBaseArmor = 0;
    let helmChestBaseArmor = 0;

    worn().forEach((it) => {
      if (it.base === 'ring') ringCount++;
      let itemArmor = 0;
      it.mods.forEach((m: any) => {
        if (s[m[0]] !== undefined) s[m[0]] += m[1];
        if (m[0] === 'armor') itemArmor += m[1];
      });
      const im = implicit(it);
      if (im && im.k === 'defenses') {
        if (im.ar) {
          s.armor += im.ar;
          itemArmor += im.ar;
        }
        if (im.ev) s.evasion += im.ev;
        if (im.es) s.maxES += im.es;
        if (im.essenceFlat) s.essenceFlat += im.essenceFlat;
      } else if (im && im.k !== 'weapon' && im.k !== 'flask' && s[im.k] !== undefined) {
        s[im.k] += im.v;
        if (im.k === 'armor') itemArmor += im.v;
      }
      if (it.base === 'shield') shieldBaseArmor += itemArmor;
      if (it.base === 'helm' || it.base === 'armor' || (BASES[it.base] && (BASES[it.base].slot === 'helm' || BASES[it.base].slot === 'armor'))) {
        helmChestBaseArmor += itemArmor;
      }
      if (it.corruptImplicit && it.corruptImplicit.effects) {
        Object.keys(it.corruptImplicit.effects).forEach((ck) => {
          if (s[ck] !== undefined) s[ck] += it.corruptImplicit.effects[ck];
        });
      }
      it.runes.forEach((r: string) => {
        s.runes[r] = Math.min(3, (s.runes[r] || 0) + 1);
        totalRunes++;
      });
    });

    // Aggregate allocated Spider-Web Passive Nodes
    const applyEffects = (eff: Record<string, number>) => {
      Object.keys(eff).forEach((k) => {
        if (s[k] !== undefined) s[k] += eff[k];
      });
    };
    const startId = startNodeForClass(hero.cls);
    if (SKILL_WEB.byId[startId]) applyEffects(SKILL_WEB.byId[startId].effects);
    Object.keys(hero.tree || {}).forEach((nid) => {
      if (nid !== startId && hero.tree[nid] > 0 && SKILL_WEB.byId[nid]) {
        applyEffects(SKILL_WEB.byId[nid].effects);
      }
    });

    // Aggregate allocated Ascendancy Nodes
    if (hero.asc && ASCENDANCIES[hero.asc]) {
      ASCENDANCIES[hero.asc].nodes.forEach((nd) => {
        if (hero.ascTree && hero.ascTree[nd.id] > 0) applyEffects(nd.effects);
      });
    }

    // Aggregate Persistent Spite Web Nodes
    applyEffects(aggregateSpiteEffects(save.spiteWeb || { spite_core: 1 }));

    // Aggregate Roguelite Draft Boons & Corrupted Decrees
    const boons = hero.boons || {};
    Object.keys(boons).forEach((bid) => {
      const rk = boons[bid] || 0;
      const bdef = DRAFT_BY_ID[bid];
      if (rk > 0 && bdef && bdef.statPerRank) {
        Object.keys(bdef.statPerRank).forEach((sk) => {
          if (s[sk] !== undefined) s[sk] += bdef.statPerRank![sk] * rk;
        });
      }
    });

    // Aggregate Post-Campaign 8-Slot Set Pieces & 2/4/6/8 Set Bonuses + 6-Slot Colored/Prismatic Shards
    if (isEndgameUnlocked(hero)) {
      const setEval = evaluateSetBonuses(hero.setGear);
      applyEffects(setEval.totalEffects);
      const shardEff = aggregateEquippedShards(hero.eqShards);
      applyEffects(shardEff);
    }

    // Aggregate Socketed Skill Web Jewels (including Unique Radius Jewels & Unlinked Keystone unlocks!)
    const jEval = evaluateSocketedJewels(hero.tree || {}, hero.socketedJewels || {}, SKILL_WEB);
    s.jewelEval = jEval;
    applyEffects(jEval.effects);

    // Aggregate Prestige Flat Stat Allocator (replaces old web) + Legacy Web fallback
    if (hero.prestigeAlloc && Object.keys(hero.prestigeAlloc).length > 0) {
      applyEffects(aggregatePrestigeFlatAlloc(hero.prestigeAlloc));
    } else if (hero.prestigeWeb) {
      applyEffects(aggregatePrestigeStats(hero.prestigeWeb));
    }

    // Aggregate Deep Raids First-Clear Bonuses & Raid Chest Slotted Relics
    if (hero.clearedRaidBosses || hero.raidChest) {
      const raidAgg = aggregateRaidProgress(hero.clearedRaidBosses || {}, hero.raidChest || []);
      applyEffects(raidAgg);
    }

    // Aggregate Equipped Spectral / Soul Relics (Censer, Cistern, Paper Soul Seal, Spirit Bell)
    if (hero.soulRelics) {
      applyEffects(aggregateSoulRelics(hero.soulRelics));
    }

    // Summoner innate bonus & Pinnacle Sceptre / Essence Unique passives
    if (hero.cls === 'summoner') {
      s.minionDmgPct += 25;
      s.maxMinions += 1;
    }
    if (hasU('hollowbell')) {
      s.minionDmgPct += 75;
      s.minionSpdPct += 25;
      s.maxMinions += 2;
      s.essenceFlat += 30;
    }
    if (hasU('signet_hollow')) s.essenceFlat += 15;
    if (hasU('amulet_cistern_well')) s.essenceFlat += 28;
    if (hasU('ball_abyss_core')) s.essencePct += 65;

    // Essence Pool Calculation: Base (up to 100 from Campaign Essence Bosses) + Gear Flat (Amulet up to 30, Ring +15, Balls +100) * (1 + essencePct%)
    const baseEss = clamp(hero.baseEssence || 25, 25, 100);
    s.maxEssence = Math.max(25, Math.round((baseEss + s.essenceFlat) * Math.max(0.5, 1 + s.essencePct / 100)));

    // Helper: compute effective Essence reservation cost after global Reservation Efficiency & linked Essence Support Gems
    const globalResMult = Math.max(0.45, 1 - (s.essenceResEffPct || 0) / 100);
    const calcEssenceCost = (baseCost: number, linkedSups?: (string | null)[]) => {
      let mult = globalResMult;
      (linkedSups || []).forEach((supId) => {
        if (!supId || !ESSENCE_SUPPORTS[supId]) return;
        const rk = Math.max(1, Math.min(5, (hero.essenceSupports && hero.essenceSupports[supId]) || 1));
        const m = ESSENCE_SUPPORTS[supId].mods;
        if (m.resCostMult) {
          const eff = Math.max(0.68, m.resCostMult - (rk - 1) * 0.03);
          mult *= eff;
        }
      });
      return Math.max(5, Math.round(baseCost * mult));
    };

    // Calculate Essence Reservation from Active Auras, Cast-On Meta Gems, and Passive Minions (with Essence Support Gems!)
    let reserved = 0;
    const baseAuraScale = Math.max(0.5, 1 + (s.auraEffPct || 0) / 100);
    (hero.activeAuras || []).forEach((aid: string) => {
      const ad = ESSENCE_AURAS.find((a) => a.id === aid);
      if (!ad) return;
      const linked = ((hero.auraSupports && hero.auraSupports[aid]) || []).filter((x: any) => x && isEssenceSupportCompatible('aura', x));
      const cost = calcEssenceCost(ad.cost, linked);
      if (reserved + cost <= s.maxEssence) {
        reserved += cost;
        let localAuraEff = baseAuraScale;
        linked.forEach((supId: string) => {
          const def = ESSENCE_SUPPORTS[supId];
          if (!def) return;
          const rk = Math.max(1, Math.min(5, (hero.essenceSupports && hero.essenceSupports[supId]) || 1));
          const rkScale = 1 + (rk - 1) * 0.14;
          if (def.mods.auraEffPct) localAuraEff += (def.mods.auraEffPct * rkScale) / 100;
          if (def.mods.auraMovePct) s.move += Math.round(def.mods.auraMovePct * rkScale);
          if (def.mods.auraCdrPct) s.cdr += Math.round(def.mods.auraCdrPct * rkScale);
          if (def.mods.esPct) s.esPct += Math.round(def.mods.esPct * rkScale);
          if (def.mods.esDelayPct) s.esRechargeDelayPct += Math.round(def.mods.esDelayPct * rkScale);
        });
        Object.keys(ad.effects).forEach((ek) => {
          if (s[ek] !== undefined) s[ek] += Math.round(ad.effects[ek] * localAuraEff * 10) / 10;
        });
      }
    });

    // Reserve 100 Essence (modified by efficiency/supports) for each active Cast-On Meta Gem!
    CAST_ON_GEMS.forEach((cg) => {
      const cfg = hero.castOn && hero.castOn[cg.id];
      if (!cfg || !cfg.active) return;
      const linked = (cfg.supports || []).filter((x: any) => x && isEssenceSupportCompatible('cast_on', x));
      const cost = calcEssenceCost(cg.cost, linked);
      if (reserved + cost <= s.maxEssence) {
        reserved += cost;
        linked.forEach((supId: string) => {
          const def = ESSENCE_SUPPORTS[supId];
          if (!def) return;
          const rk = Math.max(1, Math.min(5, (hero.essenceSupports && hero.essenceSupports[supId]) || 1));
          const rkScale = 1 + (rk - 1) * 0.14;
          if (def.mods.esPct) s.esPct += Math.round(def.mods.esPct * rkScale);
          if (def.mods.esDelayPct) s.esRechargeDelayPct += Math.round(def.mods.esDelayPct * rkScale);
        });
      }
    });

    // Passive Minions can be reserved by Summoners OR any hero wielding a Sceptre/Essence Orb or +maxMinions
    const mainBStat = String(hero.gear?.main?.base || '');
    const offBStat = String(hero.gear?.off?.base || '');
    const canMinionStat = hero.cls === 'summoner' || mainBStat.startsWith('sceptre_') || offBStat.startsWith('ball_') || (s.maxMinions || 0) > 0;
    if (canMinionStat && hero.activeMinions) {
      MINION_ORDER.forEach((mid) => {
        const cnt = Math.max(0, Math.floor(hero.activeMinions[mid] || 0));
        const bp = MINION_BLUEPRINTS[mid];
        if (cnt > 0 && bp) {
          const linked = ((hero.minionSupports && hero.minionSupports[mid]) || []).filter((x: any) => x && isEssenceSupportCompatible('minion', x));
          const unitCost = calcEssenceCost(bp.essenceCost, linked);
          let activeCnt = 0;
          for (let k = 0; k < cnt; k++) {
            if (reserved + unitCost <= s.maxEssence) {
              reserved += unitCost;
              activeCnt++;
            }
          }
          if (activeCnt > 0) {
            linked.forEach((supId: string) => {
              const def = ESSENCE_SUPPORTS[supId];
              if (!def) return;
              const rk = Math.max(1, Math.min(5, (hero.essenceSupports && hero.essenceSupports[supId]) || 1));
              const rkScale = 1 + (rk - 1) * 0.14;
              if (def.mods.minionDmgPct) s.minionDmgPct += Math.round(def.mods.minionDmgPct * rkScale);
              if (def.mods.minionSpdPct) s.minionSpdPct += Math.round(def.mods.minionSpdPct * rkScale);
              if (def.mods.minionLifePct) s.minionLifePct += Math.round(def.mods.minionLifePct * rkScale);
              if (def.mods.minionCrit) s.minionCrit += Math.round(def.mods.minionCrit * rkScale);
              if (def.mods.esPct) s.esPct += Math.round(def.mods.esPct * rkScale);
              if (def.mods.esDelayPct) s.esRechargeDelayPct += Math.round(def.mods.esDelayPct * rkScale);
            });
          }
        }
      });
    }
    s.reservedEssence = reserved;
    s.freeEssence = Math.max(0, s.maxEssence - reserved);

    // Spectral Form Active Buffs (non-damaging buffs cast in Spectral Form!)
    if (P) {
      const sbScale = 1 + (s.soulBuffPct || 0) / 100;
      if (P.soulPhaseT > 0) {
        s.evadeChance += Math.round(22 * sbScale);
        s.move += Math.round(22 * sbScale);
      }
      if (P.soulTetherT > 0) {
        s.dmgPct += Math.round(30 * sbScale);
        s.minionDmgPct += Math.round(35 * sbScale);
      }
      if (P.soulChronoT > 0) {
        s.haste += Math.round(25 * sbScale);
        s.cdr += Math.round(25 * sbScale);
      }
      if (P.soulFractureT > 0) {
        s.dmgReduce -= 12;
        s.move -= 12;
      }
      if (P.spectral) {
        s.move += 24 + (s.soulSpeedPct || 0);
        s.evasion += 14;
      }
    }

    // Aggregate 8 Expanded Runes + 4 New Synergies
    const rn = s.runes;
    if (rn.chaos) {
      s.elem += rn.chaos * 10;
      s.resChaos += rn.chaos * 3;
    }
    if (rn.solar) {
      s.crit += rn.solar * 14;
      s.burnPct += rn.solar * 15;
    }
    if (rn.gale) {
      s.haste += rn.gale * 8;
      s.move += rn.gale * 6;
    }
    if (rn.aegis) {
      s.armor += rn.aegis * 16;
      s.dmgReduce += rn.aegis * 3;
    }
    if (rn.shatter) {
      s.dmgVsChilled += rn.shatter * 22;
      s.critDmg += rn.shatter * 12;
    }
    if (rn.vamp) {
      s.leech += rn.vamp * 2;
      s.onKill += rn.vamp * 5;
    }
    if (rn.astral) {
      s.cdr += rn.astral * 7;
      s.aoePct += rn.astral * 12;
    }
    if (rn.blight) {
      s.poisonPct += rn.blight * 22;
      s.poisonChance += rn.blight * 12;
    }
    // 10 New Expansion Runes
    if (rn.titan) {
      s.life += rn.titan * 35;
      s.meleeDmgPct += rn.titan * 16;
      s.physDmgPct += rn.titan * 16;
    }
    if (rn.phantom) {
      s.evadeChance += rn.phantom * 10;
      s.dodgeCd += rn.phantom * 14;
      s.doubleHitChance += rn.phantom * 8;
    }
    if (rn.inferno) {
      s.burnPct += rn.inferno * 32;
      s.aoePct += rn.inferno * 14;
    }
    if (rn.tempest) {
      s.chainPct += rn.tempest * 35;
      s.overloadProc += rn.tempest * 12;
    }
    if (rn.void_eye) {
      s.flatBaseCrit += rn.void_eye * 0.6;
      s.critDmg += rn.void_eye * 26;
    }
    if (rn.serpent) {
      s.poisonChance += rn.serpent * 20;
      s.dmgVsPoisoned += rn.serpent * 18;
    }
    if (rn.ironclad) {
      s.armor += rn.ironclad * 26;
      s.dmgReduce += rn.ironclad * 4;
      s.resChaos += rn.ironclad * 5;
    }
    if (rn.chrono) {
      s.cdr += rn.chrono * 10;
      s.haste += rn.chrono * 10;
      s.flaskFillPct += rn.chrono * 12;
    }
    if (rn.eclipse) {
      s.projPct += rn.eclipse * 18;
      s.elem += rn.eclipse * 18;
      s.bonusPierce += rn.eclipse;
    }
    if (rn.corrupt_core) {
      s.dmgPct += rn.corrupt_core * 22;
      s.critDmg += rn.corrupt_core * 30;
      s.resAll -= rn.corrupt_core * 5;
    }
    // Rune Synergies
    if (rn.chaos && rn.venom) s.poisonPct += 40;
    if (rn.solar && rn.aegis) {
      s.armorPct += 20;
      s.resAll += 8;
    }
    if (rn.gale && rn.storm) {
      s.haste += 14;
      s.chainPct += 35;
    }
    if (rn.astral && rn.shatter) {
      s.critDmg += 40;
      s.aoePct += 20;
    }
    if (rn.titan && rn.ironclad) {
      s.maxLifePct += 25;
      s.thornsPct += 120;
    }
    if (rn.phantom && rn.void_eye) {
      s.doubleHitChance += 16;
      s.critDmg += 45;
    }
    if (rn.inferno && rn.tempest) {
      s.elem += 40;
      s.overloadProc += 20;
    }
    if (rn.serpent && rn.blight) {
      s.spreadPoison = 1;
      s.poisonPct += 45;
    }
    if (rn.chrono && rn.eclipse) {
      s.haste += 18;
      s.cdr += 15;
      s.projPct += 25;
    }
    if (rn.corrupt_core && rn.chaos) {
      s.dmgPct += 30;
      s.resChaos += 12;
    }

    s.str += s.allStat * 4;
    s.dex += s.allStat * 4;
    s.int += s.allStat * 4;

    s.physDmgPct += s.str * 0.35;
    s.haste += s.dex * 0.15;
    // Dexterity grants slow % increased crit chance scaling off weapon base crit
    s.crit += s.dex * 0.25;
    s.move += s.dex * 0.05;
    s.elem += s.int * 0.35;
    s.cdr += s.int * 0.1;
    s.proc += s.int * 0.08;

    const main = hero.gear.main;
    const off = hero.gear.off;
    const mainBase = main ? main.base : 'fists';
    const mainDef = main ? BASES[mainBase] : null;

    if (isMelee(mainBase)) s.dmgPct += s.meleeDmgPct;
    if (mainDef && mainDef.two) {
      s.dmgPct += s.twoHandDmgPct;
      s.haste += s.twoHandSpdPct;
      if (s.duelistGambit) s.dmgPct -= 25;
    } else if (s.duelistGambit) {
      s.haste += 25;
      s.crit += 45;
    }
    if (mainBase === 'shortsword' || mainBase === 'sword') {
      s.dmgPct += s.oneHandSwordDmg;
      s.haste += s.oneHandSwordSpd;
    }
    if (isBow(mainBase)) {
      s.dmgPct += s.bowDmgPct;
      s.haste += s.bowSpdPct;
      s.crit += s.bowCrit;
      if (off && off.base === 'quiver') s.haste += s.quiverBowSpd;
    }
    if (isMagic(mainBase)) s.dmgPct += s.magicWepDmgPct;

    if (off && off.base === 'shield') {
      s.armor += Math.round((shieldBaseArmor * s.shieldArmorPct) / 100);
      s.dmgReduce += s.shieldDmgReduce;
    }
    if (off && off.base === 'focus') {
      s.elem += s.grimoireElemPct;
      s.cdr += s.grimoireCdr;
    }
    if (helmChestBaseArmor > 0 && s.helmChestArmorPct) {
      s.armor += Math.round((helmChestBaseArmor * s.helmChestArmorPct) / 100);
    }
    if (hero.gear.boots) s.move += s.bootsMovePct;
    if (ringCount > 0) {
      s.dmgPct += ringCount * s.dmgPerRing;
      s.life += ringCount * s.lifePerRing;
    }
    let flaskCount = 0;
    const maxF = maxFlaskSlots();
    for (let fi = 0; fi < maxF; fi++) if (hero.flasks && hero.flasks[fi]) flaskCount++;
    if (flaskCount > 0) s.flaskPct += flaskCount * s.flaskPerFlask;
    if (totalRunes > 0) {
      s.elem += totalRunes * s.elemPerRune;
      s.proc += totalRunes * s.procPerRune;
    }

    // Race Benefits & Drawbacks
    const raceDef = RACES[(hero.race as RaceId) || 'human'] || RACES.human;
    const rm = raceDef.mods;
    if (rm.lifePct) s.maxLifePct += rm.lifePct;
    if (rm.armorPct) s.armorPct += rm.armorPct;
    if (rm.movePct) s.move += rm.movePct;
    if (rm.hastePct) s.haste += rm.hastePct;
    if (rm.dmgPct) s.dmgPct += rm.dmgPct;
    if (rm.meleeDmgPct && isMelee(mainBase)) s.dmgPct += rm.meleeDmgPct;
    if (rm.bowDmgPct && isBow(mainBase)) s.dmgPct += rm.bowDmgPct;
    if (rm.elemDmgPct) s.elem += rm.elemDmgPct;
    if (rm.critPct) s.crit += rm.critPct;
    if (rm.critDmg) s.critDmg += rm.critDmg;
    if (rm.dodgeCdrPct) s.dodgeCd += rm.dodgeCdrPct;
    if (rm.flaskPct) s.flaskPct += rm.flaskPct;
    if (rm.xpPct) s.xpPct += rm.xpPct;
    if (rm.goldPct) s.goldPct += rm.goldPct;
    if (rm.resFire) s.resFire += rm.resFire;
    if (rm.resCold) s.resCold += rm.resCold;
    if (rm.resLight) s.resLight += rm.resLight;
    if (rm.resVoid) s.resVoid += rm.resVoid;
    if (rm.resChaos) s.resChaos += rm.resChaos;
    if (rm.resAll) s.resAll += rm.resAll;

    s.maxLife = (100 + (hero.lvl - 1) * 12 + s.str * 0.6 + s.life) * Math.max(0.25, 1 + s.maxLifePct / 100);
    s.leech += 2 * (s.runes.blood || 0) + s.wLeech;

    if (hero.cls === 'melee') s.maxLife *= 1.2;
    if (hero.cls === 'mage') s.elem += 15;
    if (hero.cls === 'ranger' && main && isBow(mainBase)) s.crit += 25;

    if (hasU('glass')) {
      s.dmgPct += 60;
      s.maxLife *= 0.65;
    }
    if (hasU('dull')) s.dmgPct += 55;
    if (hasU('tomb')) s.critDmg += 90;
    if (hasU('codex')) {
      s.elem += 30;
      s.aoePct += 35;
    }
    if (hasU('alch')) {
      s.flaskPct += 40;
      s.flaskFillPct += 50;
    }
    if (hasU('miser')) {
      s.goldPct += 25;
      s.armor += Math.min(25, Math.floor((hero.gold || 0) / 60));
    }
    if (hasU('hungry')) s.leech *= 3;
    // Pinnacle-Exclusive Unique Weapon passives
    if (hasU('sunreaver')) s.critDmg += 110;
    if (hasU('eclipsefeather')) {
      s.haste += 30;
      s.farPct += 55;
    }
    if (hasU('unmaking')) {
      s.aoePct += 45;
      s.leech += 4;
      s.elem += 30;
    }
    if (hasU('tempusfang')) {
      s.doubleHitChance += 45;
      s.cdr += 30;
      s.move += 20;
    }
    // Expanded Seven-Rains Uniques (18 new uniques)
    if (hasU('saltmask')) {
      s.armorPct += 28;
      s.resAll += 12;
      s.freezeImmune = 1;
    }
    if (hasU('lensplate')) {
      s.elem += 36;
      s.resAll += 15;
      s.chainPct += 30;
    }
    if (hasU('inkgrips')) {
      s.cdr += 18;
      s.skillDmgPct += 28;
      s.proc += 14;
    }
    if (hasU('tallowboots')) {
      s.move += 20;
      s.burnPct += 45;
      s.resFire += 18;
    }
    if (hasU('rustgreaves')) {
      s.armor += 55;
      s.thornsPct += 40;
      s.dmgReduce += 8;
    }
    if (hasU('hushshield')) {
      s.dmgReduce += 14;
      s.resChaos += 18;
      s.resAll += 10;
    }
    if (hasU('rainquiver')) {
      s.bowSpdPct += 26;
      s.bonusPierce += 2;
      s.projPct += 28;
    }
    if (hasU('cisterntome')) {
      s.elem += 45;
      s.aoePct += 32;
      s.cdr += 15;
    }
    if (hasU('pipering')) {
      s.flaskFillPct += 45;
      s.flaskPct += 30;
      s.regenPct += 1.5;
    }
    if (hasU('voidsignet')) {
      s.elem += 32;
      s.resChaos += 12;
      s.critDmg += 45;
    }
    if (hasU('sevenpendant')) {
      s.resAll += 18;
      s.allStat += 8;
      s.rarityLuck += 25;
    }
    if (hasU('cisternheart')) {
      s.maxLifePct += 25;
      s.regenPct += 2.2;
      s.flaskOverdrive = 1;
    }
    if (hasU('gleanersash')) {
      s.flaskFillPct += 35;
      s.goldPct += 30;
      s.move += 12;
    }
    if (hasU('harborneedle')) {
      s.haste += 24;
      s.doubleHitChance += 28;
      s.crit += 25;
    }
    if (hasU('lensblade')) {
      s.elem += 40;
      s.chainPct += 45;
      s.critDmg += 55;
    }
    if (hasU('archivequill')) {
      s.cdr += 24;
      s.skillDmgPct += 38;
      s.elem += 28;
    }
    if (hasU('wickbow')) {
      s.burnPct += 75;
      s.burnCritBoom = 1;
      s.bowCrit += 22;
    }
    if (hasU('cisterncleaver')) {
      s.twoHandDmgPct += 48;
      s.aoePct += 40;
      s.wExec += 35;
    }

    if (P) {
      if (P.warcryT > 0) {
        s.dmgPct += 35;
        s.armor += 20;
      }
      if (P.aegisT > 0) {
        s.armorPct += 40;
        s.dmgReduce += 15;
      }
      if (P.frenzy > 0) s.haste += Math.min(54, P.frenzy * 6);
      if (P.overdriveT > 0) s.dmgPct += s.flaskOverdrive ? 35 : 30;
      if (P.shadowT > 0) s.haste += 30;
      if (P.skillHasteT > 0) s.haste += 20;
      if (P.shrineBuffT > 0) {
        s.dmgPct += 35;
        s.move += 18;
      }
      // Active Flask Type Buffs (10 distinct flask types)
      if (P.flaskBuffs) {
        for (const fk in P.flaskBuffs) {
          if (P.flaskBuffs[fk] > 0) {
            const ft = FLASK_TYPES[fk as FlaskKind];
            if (ft && ft.buffs) {
              Object.keys(ft.buffs).forEach((bk) => {
                if (s[bk] !== undefined) s[bk] += ft.buffs[bk];
              });
            }
          }
        }
      }
      // Active Flask Suffix Buffs
      if (P.flaskModBuffs) {
        for (const mk in P.flaskModBuffs) {
          const mb = P.flaskModBuffs[mk];
          if (mb && mb.t > 0) {
            if (mk === 'flaskMove') s.move += mb.v;
            else if (mk === 'flaskArmor') s.armorPct += mb.v;
            else if (mk === 'flaskCrit') s.crit += mb.v;
            else if (mk === 'flaskRes') s.resAll += mb.v;
            else if (mk === 'flaskHaste') s.haste += mb.v;
          }
        }
      }
      // Active Astrolabe global modifiers (e.g. Temporal Drag CDR penalty / Chronosphere boost)
      if (S && S.astStats) {
        if (S.astStats.playerCdrPenalty) s.cdr -= S.astStats.playerCdrPenalty;
        if (S.astStats.mechanic === 'chrono_spire') {
          s.cdr += 35;
          s.haste += 25;
          s.move += 20;
        }
      }
      if (P.frostStepT > 0 && boonRank('boon_frost_step') > 0) {
        s.haste += 15 * boonRank('boon_frost_step');
      }
      if (P.wallBuffT > 0 && boonRank('boon_wallrunner') > 0) {
        const wr = boonRank('boon_wallrunner');
        s.airPct += 25 * wr;
        s.crit += 18 * wr;
      }
      if (P.reaperT > 0 && P.reaperStacks > 0 && boonRank('boon_kill_tempo') > 0) {
        const kt = boonRank('boon_kill_tempo');
        s.haste += P.reaperStacks * 12 * kt;
        s.move += P.reaperStacks * 6 * kt;
      }
      if (P.momentum > 0 && boonRank('boon_momentum') > 0) {
        const mr = boonRank('boon_momentum');
        s.dmgPct += P.momentum * (4 + mr);
        s.move += P.momentum * 2;
      }
      const berserkRk = boonRank('curse_blood_berserk');
      if (berserkRk > 0 && P.hp > 0 && P.hp < (s.maxLife || 100) * 0.55) {
        s.dmgPct += 95 * berserkRk;
        s.haste += 30 * berserkRk;
      }
    }

    s.maxLife = Math.max(25, Math.round(s.maxLife));
    s.regen += (s.maxLife * s.regenPct) / 100;
    if (boonRank('curse_blood_berserk') > 0) s.regen = 0;

    // Campaign Elemental & Chaos Resistance Penalties:
    // Character-wide hard cap is 75% per element; negatives are NOT floored and amplify incoming damage!
    // All Elemental Res does NOT apply to Chaos Resistance.
    const curAl = areaLevel(S.mode === 'run' ? S.depth || 1 : hero.deep || 1);
    const maxAl = areaLevel(hero.deep || 1);
    const pen = campaignResPenalty(curAl, maxAl);
    const chaosPen = campaignChaosPenalty(curAl, maxAl);
    s.resPenalty = pen;
    s.resChaosPenalty = chaosPen;
    s.rawResFire = Math.round(s.resFire + s.resAll - pen);
    s.rawResCold = Math.round(s.resCold + s.resAll - pen);
    s.rawResLight = Math.round(s.resLight + s.resAll - pen);
    s.rawResVoid = Math.round(s.resVoid + s.resAll - pen);
    s.rawResChaos = Math.round(s.resChaos - chaosPen);
    s.resFire = Math.min(75, s.rawResFire);
    s.resCold = Math.min(75, s.rawResCold);
    s.resLight = Math.min(75, s.rawResLight);
    s.resVoid = Math.min(75, s.rawResVoid);
    s.resChaos = Math.min(75, s.rawResChaos);

    if (s.ironReflexes) {
      s.armor += Math.max(0, s.move) * 6;
      s.move = 0;
    }
    if (s.dmgPerMove3) {
      const mv = Math.max(0, s.move);
      s.elem += mv * 3;
      s.poisonPct += mv * 3;
    }

    s.armor = Math.max(0, Math.round(s.armor * Math.max(0.1, 1 + s.armorPct / 100) * (s.halfArmor ? 0.5 : 1)));
    s.evasionRating = Math.max(0, Math.round((s.evasion + s.dex * 1.6) * Math.max(0.1, 1 + (s.evasionPct || 0) / 100)));
    if (s.ironReflexes) {
      s.armor += Math.round(s.evasionRating * 0.25);
      s.evasionRating = 0;
    }
    s.maxES = Math.max(0, Math.round(s.maxES * Math.max(0.1, 1 + (s.esPct || 0) / 100 + s.int * 0.002)));
    s.esRechargeDelaySec = Math.max(1.5, Number((ES_RECHARGE_DELAY * (1 - clamp((s.esRechargeDelayPct || 0) / 100, 0, 0.7))).toFixed(2)));
    if (s.dmgPer12Armor) s.dmgPct += Math.floor(s.armor / 12) * s.dmgPer12Armor;
    if (s.elemPer8Str) s.elem += Math.floor(s.str / 8) * s.elemPer8Str;
    if (s.elemPer18Life) s.elem += Math.floor(s.maxLife / 18) * s.elemPer18Life;

    const ws = main ? weaponStats(main)! : { phys: 5, elem: 0, cd: 0.4, baseCrit: 5, crit: 5, wCritPct: 0, wCritFlat: 0, critDmg: 0 };
    let phys = ws.phys + (s.flatPhys || 0),
      elem = ws.elem + (s.flatElem || 0);
    const cd = ws.cd;
    const weaponEffectiveBase = Math.max(0.5, (ws.baseCrit || 5) + (s.flatBaseCrit || 0));
    const weaponLocalCrit = weaponEffectiveBase * (1 + (ws.wCritPct || 0) / 100);
    s.critDmg += ws.critDmg;
    if (off && (off.base === 'sword' || off.base === 'shortsword')) {
      const ows = weaponStats(off)!;
      phys += ows.phys * 0.4;
      elem += ows.elem * 0.4;
      s.haste += 15;
    }
    s.haste = clamp(s.haste, -45, 160);
    // All % increased crit chance multiplies off the weapon's base crit (with local weapon % crit applied first)
    s.crit = hasU('dull') || s.noCrit ? 0 : Math.min(85, Math.round(weaponLocalCrit * Math.max(0.1, 1 + s.crit / 100) * 100) / 100);
    if (s.noCritMult) s.critDmg = 0;
    s.move = Math.min(75, s.move);
    s.leech = Math.min(hasU('hungry') ? 15 : 10, s.leech);
    s.proc = Math.min(60, s.proc);
    s.dmgReduce = clamp(s.dmgReduce, -25, 55);
    s.cdr = Math.min(68, s.cdr);
    s.evadeChance = s.zeroEvade ? 0 : Math.min(45, s.evadeChance);
    s.weapon = mainBase;
    s.physDamage = phys * Math.max(0.2, 1 + s.dmgPct / 100) * Math.max(0.2, 1 + s.physDmgPct / 100);
    let rawElem = elem * Math.max(0.2, 1 + s.dmgPct / 100) * Math.max(0.2, 1 + s.elem / 100);
    if (s.physToElem50) {
      const conv = s.physDamage * 0.5;
      s.physDamage -= conv;
      rawElem += conv * Math.max(0.2, 1 + s.elem / 100);
    }
    s.elemDamage = rawElem;
    s.damage = s.physDamage + s.elemDamage;
    s.cd = cd / Math.max(0.35, 1 + s.haste / 100);
    return s;
  }

  function canEquipInSlot(it: any, slot: string, skipItem?: any) {
    if (!it) return { ok: false, why: 'Invalid item' };
    if (hero.lvl < it.req) return { ok: false, why: 'Needs level ' + it.req };
    const B = BASES[it.base];
    if (!B) return { ok: false, why: 'Unknown item base' };
    const main = skipItem && hero.gear.main === skipItem ? null : hero.gear.main;
    if (slot.slice(0, 4) === 'ring') {
      if (it.base !== 'ring') return { ok: false, why: 'Rings only' };
      if (it.u) {
        for (let i = 1; i <= 10; i++) {
          const rk = 'ring' + i;
          if (rk !== slot && hero.gear[rk] && hero.gear[rk] !== skipItem && hero.gear[rk].u === it.u)
            return { ok: false, why: 'Already wearing unique' };
        }
      }
      return { ok: true };
    }
    if (slot === 'main') {
      if (B.slot !== 'main') return { ok: false, why: 'Weapons only' };
      if (B.two && hero.gear.off && hero.gear.off !== skipItem) {
        const osz = itemSize(hero.gear.off);
        if (!findSpot(hero.bag, osz.w, osz.h, it)) return { ok: false, why: "Off-hand won't fit in bag" };
      }
      return { ok: true };
    }
    if (slot === 'off') {
      if (main && BASES[main.base]?.two) return { ok: false, why: 'Main hand is two-handed' };
      if (it.base === 'quiver') return main && isBow(main.base) ? { ok: true } : { ok: false, why: 'Equip a Bow first' };
      if (it.base === 'focus') return main && (main.base === 'wand' || isSceptre(main.base)) ? { ok: true } : { ok: false, why: 'Equip a Wand or Sceptre first' };
      if (it.base && it.base.startsWith('ball_'))
        return !main || isSceptre(main.base) || main.base === 'wand'
          ? { ok: true }
          : { ok: false, why: 'Needs Sceptre, Wand, or empty hand' };
      if (it.base === 'shield')
        return !main || main.base === 'shortsword' || main.base === 'sword' || isSceptre(main.base)
          ? { ok: true }
          : { ok: false, why: 'Needs 1H Sword, Sceptre, or empty hand' };
      if (it.base === 'shortsword' || it.base === 'sword')
        return main && (main.base === 'shortsword' || main.base === 'sword')
          ? { ok: true }
          : { ok: false, why: 'Main hand must be 1H Sword' };
      return { ok: false, why: 'Invalid off-hand' };
    }
    if (B.slot !== slot) return { ok: false, why: 'Wrong slot' };
    return { ok: true };
  }

  function targets(it: any) {
    const slot = (BASES[it?.base] || BASES.ring).slot;
    if (it.base === 'flask') {
      const m = maxFlaskSlots();
      if (m <= 0) return { why: 'Equip a Belt first' };
      for (let i = 0; i < m; i++) if (!hero.flasks[i]) return { list: [['Slot Flask ' + (i + 1), 'flask:' + i]] };
      return { list: [['Swap Flask 1', 'flask:0']] };
    }
    if (slot === 'ring') {
      for (let i = 1; i <= 10; i++)
        if (!hero.gear['ring' + i]) {
          const chk = canEquipInSlot(it, 'ring' + i);
          if (!chk.ok) return { why: chk.why };
          return { list: [['Equip', 'ring' + i]] };
        }
      return { why: 'All 10 ring slots full' };
    }
    if (it.base === 'shortsword' || it.base === 'sword') {
      const res: any[] = [],
        c1 = canEquipInSlot(it, 'main'),
        c2 = canEquipInSlot(it, 'off');
      if (c1.ok) res.push(['Equip main', 'main']);
      if (c2.ok) res.push(['Equip off-hand', 'off']);
      return res.length ? { list: res } : { why: c1.why };
    }
    const c = canEquipInSlot(it, slot);
    return c.ok ? { list: [['Equip', slot]] } : { why: c.why };
  }

  function settle(changed: string) {
    const gObj = hero.gear;
    if (changed === 'off' && gObj.main && BASES[gObj.main.base]?.two) {
      placeOrDrop(gObj.main);
      delete gObj.main;
    }
    if (gObj.off && !canEquipInSlot(gObj.off, 'off').ok) {
      placeOrDrop(gObj.off);
      delete gObj.off;
    }
  }
  function placeOrDrop(it: any) {
    const sz = itemSize(it),
      sp = findSpot(hero.bag, sz.w, sz.h);
    if (sp) {
      it.gx = sp.gx;
      it.gy = sp.gy;
      hero.bag.push(it);
      return true;
    }
    if (S.mode === 'run' || S.mode === 'hub') {
      drops.push({ x: P ? P.x : 200, y: P ? P.y : curFloor, item: it });
      return false;
    }
    save.stash.push(it);
    return false;
  }
  function equipFromBag(it: any, slot: string) {
    if (slot.slice(0, 6) === 'flask:') {
      const fi = Number(slot.split(':')[1]);
      if (fi >= maxFlaskSlots()) return;
      const idx = hero.bag.indexOf(it);
      if (idx >= 0) hero.bag.splice(idx, 1);
      const oldf = hero.flasks[fi];
      hero.flasks[fi] = it;
      if (oldf) placeOrDrop(oldf);
      return;
    }
    if (!canEquipInSlot(it, slot).ok) return;
    const idx = hero.bag.indexOf(it);
    if (idx >= 0) hero.bag.splice(idx, 1);
    const old = hero.gear[slot];
    hero.gear[slot] = it;
    if (old) placeOrDrop(old);
    settle(slot);
  }
  function unequipSlot(slot: string) {
    const it = hero.gear[slot];
    if (!it) return false;
    const sz = itemSize(it),
      sp = findSpot(hero.bag, sz.w, sz.h);
    if (!sp) {
      say(P ? P.x : 200, (P ? P.y : FLOOR) - 30, 'Bag full!', '#ff5d6c');
      return false;
    }
    delete hero.gear[slot];
    it.gx = sp.gx;
    it.gy = sp.gy;
    hero.bag.push(it);
    settle(slot);
    return true;
  }

  const ROOMS = 3,
    HUB = {
      // District 1: West Harbor & Stash
      leave: 58,
      stash: 175,
      spite: 295,
      vessa: 420,
      shop: 545,
      // District 2: Artisan & Craft Row
      blacksmith: 685,
      scribe: 815,
      apothecary: 945,
      mirror: 1065,
      spawn: 1175,
      party: 1175,
      // District 3: Cistern & Lore Plaza
      forecast: 1295,
      pipe: 1415,
      cartographer: 1540,
      classmaster: 1670,
      spirit_broker: 1800,
      vow: 1925,
      cale: 2045,
      // District 4: Training Yard & Residue Gate
      sandbox: 2155,
      solo: 2245,
      group: 2340,
      portal: 2445,
      w: 2520
    };
  const HUB_DISTRICTS: { name: string; x1: number; x2: number; col: string }[] = [
    { name: 'WEST HARBOR', x1: 20, x2: 605, col: '#f2c14e' },
    { name: 'ARTISAN ROW', x1: 625, x2: 1225, col: '#f59e0b' },
    { name: 'CISTERN PLAZA', x1: 1245, x2: 2095, col: '#9be0ff' },
    { name: 'YARD & GATE', x1: 2110, x2: 2500, col: '#7fe0ff' }
  ];
  const HUB_WAYPOINTS: { id: string; label: string; x: number; col: string }[] = [
    { id: 'stash', label: 'STASH', x: HUB.stash, col: '#f2c14e' },
    { id: 'artisans', label: 'FORGE', x: HUB.blacksmith, col: '#f59e0b' },
    { id: 'plaza', label: 'PLAZA', x: HUB.cartographer, col: '#9be0ff' },
    { id: 'dummies', label: 'DUMMIES', x: HUB.solo - 24, col: '#c98aff' },
    { id: 'gate', label: 'GATE', x: HUB.portal - 16, col: '#7fe0ff' }
  ];
  function jumpHubWaypoint(wp: { label: string; x: number; col: string }) {
    if (!P || S.mode !== 'hub') return;
    P.x = clamp(wp.x, 28, HUB.w - 28);
    P.y = curFloor;
    P.vx = 0;
    P.vy = 0;
    fx.push({ ring: [P.x, P.y - 10, 22], c: wp.col, t: 0.24, maxT: 0.24 });
    burstParticles(P.x, P.y - 10, 10, wp.col, 30, 90, { grav: -40, size: 2.2, life: 0.28 });
    sfx('portal');
  }

  function resetPlayer(x: number, y?: number) {
    P = {
      x,
      y: y !== undefined ? y : curFloor,
      vx: 0,
      vy: 0,
      w: 10,
      h: 18,
      face: 1,
      aimAngle: 0,
      aimActive: false,
      dropT: 0,
      onGround: true,
      coyoteT: 0,
      jumpBuf: 0,
      jumpHoldT: 0,
      wallDir: 0,
      wallSlide: false,
      wallJumpLock: 0,
      momentum: 0,
      momentumT: 0,
      wallBuffT: 0,
      frostStepT: 0,
      echoCharges: 0,
      reaperStacks: 0,
      reaperT: 0,
      hitCounter: 0,
      hp: 100,
      es: 0,
      esDelay: 0,
      spectral: false,
      bodyX: x,
      bodyY: y,
      bodyFace: 1,
      bodyActive: false,
      soulNoAtkWarnT: 0,
      soulHp: 100,
      soulMaxHp: 100,
      soulLockout: 0,
      soulFractureT: 0,
      soulPhaseT: 0,
      soulTetherT: 0,
      soulChronoT: 0,
      spectralCds: [0, 0, 0],
      cd: 0,
      roll: 0,
      rollCd: 0,
      inv: 0,
      jumps: 2,
      swing: 0,
      open: 0,
      regenTick: 0,
      walkT: 0,
      shotCount: 0,
      warcryT: 0,
      frenzy: 0,
      frenzyT: 0,
      overdriveT: 0,
      shadowT: 0,
      skillHasteT: 0,
      shrineBuffT: 0,
      chillT: 0,
      skillCds: [0, 0, 0],
      metaMeters: { cast_on_crit: 0, cast_on_evade: 0, cast_on_ailment: 0 } as Record<CastOnGemId, number>,
      metaCds: { cast_on_crit: 0, cast_on_evade: 0, cast_on_ailment: 0 } as Record<CastOnGemId, number>
    };
    ST = stats();
    P.hp = ST.maxLife;
    P.es = ST.maxES || 0;
    P.soulMaxHp = Math.round(ST.maxLife * 0.65 * (1 + (ST.soulHpPct || 0) / 100));
    P.soulHp = P.soulMaxHp;
    rebuildPassiveMinions();
  }
  function clearAll() {
    foes = [];
    shots = [];
    fx = [];
    slashes = [];
    texts = [];
    hazards = [];
    bossArenaObjs = [];
    drops = [];
    clouds = [];
    minions = [];
    deathAnims = [];
    delayedActions = [];
  }

  // Deferred (Non-Interrupting) Draft Queue — never forces a mid-combat popup!
  function queueDraft(titleStr: string, choiceCount = 3) {
    if (!hero) return;
    hero.pendingDrafts = hero.pendingDrafts || [];
    hero.pendingDrafts.push({ title: titleStr, count: choiceCount });
    sfx('draft');
    if (P) say(P.x, P.y - 50, `Draft Ready (${hero.pendingDrafts.length})! Press [P] or Click HUD`, '#ffe066');
  }
  function claimNextPendingDraft() {
    if (!hero || !hero.pendingDrafts || !hero.pendingDrafts.length) return;
    const next = hero.pendingDrafts.shift();
    if (next) openDraftModal(next.title, next.count || 3);
  }

  // Level-up golden/blue pillar & shockwave ring pulse
  function spawnLvlPulse(color = '#f2c14e') {
    if (!P) return;
    lvlPulses.push({ x: P.x, y: P.y, t: 0.95, maxT: 0.95, col: color });
    burstParticles(P.x, P.y - 12, 26, color, 65, 220, { grav: -60, altCol: '#ffffff', size: 2.8 });
    addShake(3.2, 0.16);
  }

  // Lightweight capped enemy death burst/dissolve animation (zero lag even with large swarms!)
  function spawnDeathBurst(e: any) {
    if (!e || e.type === 'dummy') return;
    if (deathAnims.length >= 24) deathAnims.shift();
    deathAnims.push({
      x: e.x,
      y: e.y - (e.h || 16) * 0.5,
      w: e.w || 14,
      h: e.h || 16,
      col: e.color || '#d9534f',
      accent: e.elem && ELEM_META[e.elem as ElementType] ? ELEM_META[e.elem as ElementType].color : '#ffe066',
      t: 0.36,
      maxT: 0.36,
      boss: e.type === 'boss'
    });
  }

  // Helper: compute effective Essence cost for an Essence Gem given global efficiency + linked supports
  function effectiveEssenceCost(baseCost: number, linkedSups?: (string | null)[]) {
    const globalMult = Math.max(0.45, 1 - ((ST && ST.essenceResEffPct) || 0) / 100);
    let mult = globalMult;
    (linkedSups || []).forEach((supId) => {
      if (!supId || !ESSENCE_SUPPORTS[supId]) return;
      const rk = Math.max(1, Math.min(5, (hero && hero.essenceSupports && hero.essenceSupports[supId]) || 1));
      const m = ESSENCE_SUPPORTS[supId].mods;
      if (m.resCostMult) mult *= Math.max(0.68, m.resCostMult - (rk - 1) * 0.03);
    });
    return Math.max(5, Math.round(baseCost * mult));
  }

  // Sync Passive Essence Minions + Sceptre innate minions into live minions[] (despawns & reloads cleanly beside player!)
  function rebuildPassiveMinions() {
    if (!hero || !P) return;
    minions = [];
    const desired: { archId: MinionArchetypeId; innate: boolean }[] = [];
    const main = hero.gear?.main;
    const off = hero.gear?.off;
    if (main && SCEPTRE_INNATE_MINIONS[main.base]) {
      const inn = SCEPTRE_INNATE_MINIONS[main.base];
      for (let i = 0; i < inn.bonusCount; i++) desired.push({ archId: inn.minion, innate: true });
    }
    const mainB = String(main?.base || '');
    const offB = String(off?.base || '');
    const canCommand = hero.cls === 'summoner' || mainB.startsWith('sceptre_') || offB.startsWith('ball_') || ((ST && ST.maxMinions) || 0) > 0;
    if (canCommand && hero.activeMinions) {
      let essUsed = 0;
      const maxEss = (ST && ST.maxEssence) || 25;
      (hero.activeAuras || []).forEach((aid: string) => {
        const ad = ESSENCE_AURAS.find((a) => a.id === aid);
        if (!ad) return;
        const linked = ((hero.auraSupports && hero.auraSupports[aid]) || []).filter((x: any) => x && isEssenceSupportCompatible('aura', x));
        const c = effectiveEssenceCost(ad.cost, linked);
        if (essUsed + c <= maxEss) essUsed += c;
      });
      CAST_ON_GEMS.forEach((cg) => {
        const cfg = hero.castOn && hero.castOn[cg.id];
        if (!cfg || !cfg.active) return;
        const linked = (cfg.supports || []).filter((x: any) => x && isEssenceSupportCompatible('cast_on', x));
        const c = effectiveEssenceCost(cg.cost, linked);
        if (essUsed + c <= maxEss) essUsed += c;
      });
      const cap = 6 + ((ST && ST.maxMinions) || 0);
      MINION_ORDER.forEach((mid) => {
        const bp = MINION_BLUEPRINTS[mid];
        const req = Math.max(0, Math.floor(hero.activeMinions[mid] || 0));
        const linked = ((hero.minionSupports && hero.minionSupports[mid]) || []).filter((x: any) => x && isEssenceSupportCompatible('minion', x));
        const unitCost = effectiveEssenceCost(bp.essenceCost, linked);
        for (let k = 0; k < req; k++) {
          if (desired.length < cap && essUsed + unitCost <= maxEss) {
            desired.push({ archId: mid, innate: false });
            essUsed += unitCost;
          }
        }
      });
    }
    minions = desired.map((d, idx) => {
      const bp = MINION_BLUEPRINTS[d.archId];
      const maxHp = Math.max(40, Math.round(((ST && ST.maxLife) || 120) * bp.hpRatio * (1 + ((ST && ST.minionLifePct) || 0) / 100)));
      const rawMx = clamp(P.x + (idx % 2 === 0 ? -1 : 1) * (18 + idx * 10), 20, WW - 20);
      const safeM = nudgeClearOfSolids(rawMx, P.y, 7, 16, { flyer: bp.role === 'flyer' });
      return {
        archId: d.archId,
        innate: d.innate,
        x: safeM.x,
        y: safeM.y,
        vx: 0,
        vy: 0,
        face: P.face || 1,
        hp: maxHp,
        maxHp,
        cd: rnd(0.2, 0.7),
        respawnT: 0,
        seed: idx * 1.7 + Math.random()
      };
    });
  }

  // Helper: snap player cleanly back into their anchored Mortal Body when exiting Soul Mode
  function snapSoulBackToBody(fractured = false) {
    if (!P) return;
    const fromX = P.x;
    const fromY = P.y;
    const bx = Number.isFinite(P.bodyX) ? P.bodyX : P.x;
    const by = Number.isFinite(P.bodyY) ? P.bodyY : P.y;
    const safeBack = nudgeClearOfSolids(bx, by, 8, 20);
    P.spectral = false;
    P.bodyActive = false;
    P.x = safeBack.x;
    P.y = safeBack.y;
    P.vx = 0;
    P.vy = 0;
    P.roll = 0;
    P.face = P.bodyFace || P.face || 1;
    P.inv = Math.max(P.inv || 0, fractured ? 1.15 : 0.48);
    // Luminous soul-recall tether line & arrival burst
    fx.push({ line: [fromX, fromY - 12, P.x, P.y - 12], c: fractured ? '#ff5d6c' : '#9bf2ea', t: 0.28, maxT: 0.28 });
    fx.push({ ring: [fromX, fromY - 12, 20], c: '#9bf2ea', t: 0.22, maxT: 0.22 });
    fx.push({ ring: [P.x, P.y - 12, fractured ? 48 : 28], c: fractured ? '#ff5d6c' : '#c084fc', t: 0.3, maxT: 0.3 });
    burstParticles(P.x, P.y - 12, 14, fractured ? '#ff5d6c' : '#9bf2ea', 40, 140, { grav: -35, altCol: '#ffffff', size: 2.3 });
  }

  // Soul / Spectral Form Toggle — detaches disembodied soul from mortal body; switching back snaps into body!
  function toggleSpectralForm() {
    if (!hero || !P) return;
    if (!hero.soulUnlocked && !sandboxActive) {
      say(P.x, P.y - 32, 'Clear Ascendancy Trial I to unlock Soul Mode!', '#9bf2ea');
      return;
    }
    if (!P.spectral && (P.soulLockout || 0) > 0) {
      say(P.x, P.y - 32, `Soul Mode recovering (${Math.ceil(P.soulLockout)}s)`, '#ff9a47');
      return;
    }
    if (!P.spectral) {
      // Detach soul from anchored mortal body
      const anchor = nudgeClearOfSolids(P.x, P.y, 8, 20);
      P.bodyX = anchor.x;
      P.bodyY = anchor.y;
      P.bodyFace = P.face || 1;
      P.bodyActive = true;
      P.spectral = true;
      P.soulMaxHp = Math.round(ST.maxLife * 0.65 * (1 + (ST.soulHpPct || 0) / 100));
      P.soulHp = P.soulMaxHp;
      P.vy = Math.min(P.vy || 0, -65);
      P.inv = Math.max(P.inv || 0, 0.35);
      fx.push({ ring: [P.bodyX, P.bodyY - 12, 34], c: '#9bf2ea', t: 0.3, maxT: 0.3 });
      burstParticles(P.bodyX, P.bodyY - 12, 16, '#9bf2ea', 40, 140, { grav: -50, altCol: '#c084fc', size: 2.5 });
      say(P.x, P.y - 36, 'SOUL DETACHED · Non-offensive: Seals & Spirit Barriers · [R] Snap to Body', '#9bf2ea');
      sfx('skill');
    } else {
      snapSoulBackToBody(false);
      say(P.x, P.y - 32, 'Snapped back to Mortal Body', '#eef0f7');
      sfx('dodge');
    }
    ST = stats();
  }

  // Purely non-offensive utility & spirit-disruption abilities usable while disembodied in Soul Mode
  function useSpectralSkill(slotIdx: number) {
    if (!P || !P.spectral) return;
    P.spectralCds = P.spectralCds || [0, 0, 0];
    if (!sbFlags().noCooldowns && P.spectralCds[slotIdx] > 0) return;
    const durScale = 1 + (ST.soulDurPct || 0) / 100;
    if (slotIdx === 0) {
      // Phase Veil: Evade + Speed + Invuln slip through danger
      P.soulPhaseT = 5.5 * durScale;
      P.inv = Math.max(P.inv, 0.65);
      P.spectralCds[0] = 6;
      fx.push({ ring: [P.x, P.y - 12, 36], c: '#9bf2ea', t: 0.26, maxT: 0.26 });
      say(P.x, P.y - 32, 'PHASE VEIL (+Speed & Evade)', '#9bf2ea');
    } else if (slotIdx === 1) {
      // Soul Ward: Mends Soul HP, cleanses chill, and pulses sight-lines toward Spirit Seals & Spiritbound barriers
      P.soulTetherT = 6.5 * durScale;
      P.spectralCds[1] = 8;
      P.soulHp = Math.min(P.soulMaxHp || 100, (P.soulHp || 0) + Math.round((P.soulMaxHp || 100) * 0.35));
      P.chillT = 0;
      minions.forEach((m) => {
        m.hp = m.maxHp;
      });
      (S.spiritPuzzles || []).forEach((sp: any) => {
        if (!sp.solved) fx.push({ line: [P.x, P.y - 12, sp.x, sp.y - 10], c: '#9bf2ea', t: 0.55, maxT: 0.55 });
      });
      foes.forEach((f) => {
        if (!f.dead && f.spiritShield) fx.push({ line: [P.x, P.y - 12, f.x, f.y - f.h / 2], c: '#c084fc', t: 0.45, maxT: 0.45 });
      });
      fx.push({ ring: [P.x, P.y - 12, 52], c: '#c084fc', t: 0.3, maxT: 0.3 });
      say(P.x, P.y - 32, 'SOUL WARD (Mended & Revealed Spirit Targets)', '#c084fc');
    } else {
      // Banish Pulse: Non-damaging pulse that shatters Spiritbound enemy barriers, unlocks Spirit Seals & frees Spirit-Chained NPCs!
      P.soulChronoT = 5.5 * durScale;
      P.spectralCds[2] = 7;
      const rad = 140 + (ST.soulBanishPower || 0) * 1.5;
      fx.push({ ring: [P.x, P.y - 12, rad], c: '#7fe0ff', t: 0.34, maxT: 0.34 });
      let broke = 0;
      let sealed = 0;
      foes.forEach((f) => {
        if (!f.dead && f.spiritShield && Math.hypot(f.x - P.x, f.y - P.y) < rad) {
          f.spiritShield = false;
          broke++;
          say(f.x, f.y - f.h - 14, 'SPIRIT BARRIER SHATTERED!', '#9bf2ea');
          burstParticles(f.x, f.y - f.h / 2, 16, '#9bf2ea', 60, 180, { altCol: '#ffffff', size: 2.6 });
        }
      });
      (S.spiritPuzzles || []).forEach((sp: any) => {
        if (!sp.solved && Math.hypot(sp.x - P.x, sp.y - P.y) < rad) {
          sp.solved = true;
          sealed++;
          say(sp.x, sp.y - 26, 'SPIRIT SEAL ACTIVATED!', '#9bf2ea');
          if (sp.onSolve) sp.onSolve();
        }
      });
      if (S.rescueNpc && !S.rescueNpc.rescued && S.rescueNpc.needsSpirit && Math.hypot(S.rescueNpc.x - P.x, S.rescueNpc.y - P.y) < rad) {
        S.rescueNpc.needsSpirit = false;
        sealed++;
        say(S.rescueNpc.x, S.rescueNpc.y - 36, 'SPIRIT CHAINS SHATTERED!', '#9bf2ea');
      }
      say(
        P.x,
        P.y - 32,
        broke > 0
          ? `BANISH PULSE (${broke} Barrier${broke > 1 ? 's' : ''} Shattered!)`
          : sealed > 0
            ? 'BANISH PULSE (Spirit Seal Unlocked!)'
            : 'BANISH PULSE (+Spirit Haste)',
        '#7fe0ff'
      );
    }
    sfx('skill');
    ST = stats();
  }

  // Drop item from Bag onto the ground (broadcasted to Multiplayer party if connected!)
  function dropItemFromBag(it: any) {
    if (!hero || !it) return;
    const idx = hero.bag.indexOf(it);
    if (idx < 0) return;
    hero.bag.splice(idx, 1);
    delete it.gx;
    delete it.gy;
    const dx = clamp((P ? P.x : 200) + rnd(-16, 16), 24, WW - 24);
    const dy = P ? P.y : curFloor;
    const dropId = `drop_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    drops.push({ x: dx, y: dy, item: it, dropId });
    if (mpClient.inRoom) {
      const curZone = S.mode === 'hub' ? 'hub' : `${S.region || 'whisperwood'}:${S.depth || 1}:${S.room || 1}`;
      mpClient.emitGroundDrop(dropId, dx, dy, curZone, it);
    }
    sfx('loot');
    persist();
    if (P) say(P.x, P.y - 28, `Dropped ${it.name}`, '#cfd6eb');
  }

  // Launch a Post-100 Deep Raid Boss encounter!
  function startRaidBoss(bossDef: RaidBossDef) {
    if (!hero || !bossDef) return;
    startRun(20 + bossDef.tier * 4, 0, bossDef.region as RegionId, 'gate');
    S.raidBoss = bossDef;
    // Replace spawned boss with Raid Boss stats & name
    if (foes.length) {
      const b = foes[0];
      b.bossDef = {
        name: `RAID T${bossDef.tier} · ${bossDef.name.toUpperCase()}`,
        elem: bossDef.elem,
        elemRatio: 0.75,
        color: bossDef.color,
        moves: ['charge', 'slam', 'pillars', 'ring', 'volley']
      };
      b.raidBossDef = bossDef;
      b.elem = bossDef.elem;
      b.color = bossDef.color;
      b.max = Math.round(b.max * bossDef.hpMult * (1 + Math.max(0, mpClient.playerCount - 1)));
      b.hp = b.max;
      b.dmg = Math.round(b.dmg * bossDef.dmgMult);
      b.w = 34;
      b.h = 46;
      S.chamberBanner = {
        region: `DEEP RAID TIER ${bossDef.tier}`,
        chamber: `${bossDef.name} — ${bossDef.title}`,
        act: `PRESTIGE CAP UNLOCK: ${bossDef.tier * 100 + 100}`,
        t: 3.2,
        max: 3.2
      };
    }
    rebuildPassiveMinions();
  }

  // Trial 2 "Build-Your-Boss" Temporary Burden Draft Modal
  function openTrial2BurdenDraft(waveNum: number) {
    if (!hero || S.mode !== 'run') return;
    const picks = rollTrialBurdens(S.trialBurdens || [], 3);
    S.closable = false;
    menu.innerHTML = '';
    menu.hidden = false;
    mouse = false;
    sfx('draft');
    const wrap = el('div', 'draft-modal-anim');
    wrap.innerHTML =
      `<h2>Trial II: Build-Your-Boss · Wave ${waveNum}/4</h2>` +
      `<p class="dim">Choose 1 temporary <b>Burden</b> to empower the Arena Boss for the remainder of this Trial. All Burdens vanish when the Trial ends!</p>` +
      ((S.trialBurdens || []).length
        ? `<div style="margin-bottom:8px;font-size:12px;color:#ff9a47">Active Burdens: ${(S.trialBurdens as TrialBurdenDef[]).map((b) => b.name).join(' · ')}</div>`
        : '');
    const grid = el('div', 'draft-grid');
    picks.forEach((bd, idx) => {
      const card = el('div', 'draft-card draft-card-deal corrupted');
      card.style.setProperty('--card-i', String(idx));
      card.innerHTML =
        `<div class="draft-head"><b style="color:${bd.color}">☠ ${bd.name}</b><span class="draft-rank">Temporary</span></div>` +
        `<p class="draft-desc">${bd.desc}</p>`;
      card.appendChild(
        btn(`Accept Burden & Start Wave ${waveNum}`, () => {
          S.trialBurdens = S.trialBurdens || [];
          S.trialBurdens.push(bd);
          S.trialWave = waveNum;
          S.closable = true;
          closeMenu();
          spawnTrial2Wave(waveNum);
        })
      );
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    menu.appendChild(wrap);
  }

  function spawnTrial2Wave(waveNum: number) {
    foes = [];
    shots = [];
    const burdens: TrialBurdenDef[] = S.trialBurdens || [];
    S.trialNoFlasks = burdens.some((b) => !!b.disablePotions);
    // Lava floor burden
    if (burdens.some((b) => !!b.lavaFloor) && !(S.env || []).some((ev: any) => ev.kind === 'lava_pool')) {
      S.env = S.env || [];
      S.env.push(
        { kind: 'lava_pool', x: 140, y: curFloor - 4, w: 180, h: 12, cd: 0, maxCd: 1, activeT: 0 },
        { kind: 'lava_pool', x: 540, y: curFloor - 4, w: 180, h: 12, cd: 0, maxCd: 1, activeT: 0 }
      );
    }
    spawnBoss(waveNum === 4 ? 'warden' : waveNum === 3 ? 'elder' : waveNum === 2 ? 'matron' : 'gate');
    const b = foes.find((f) => f.type === 'boss');
    if (b) {
      const hpBonusPct = burdens.reduce((acc, x) => acc + (x.bossHpPct || 0), 0);
      const hasteBonusPct = burdens.reduce((acc, x) => acc + (x.bossHastePct || 0), 0);
      const dmgBonusPct = burdens.reduce((acc, x) => acc + (x.bossDmgPct || 0), 0);
      b.bossDef = { ...b.bossDef, name: `TRIAL II WAVE ${waveNum}/4 · ${b.bossDef.name}` };
      b.hp *= (0.45 + waveNum * 0.22) * (1 + hpBonusPct / 100);
      b.max = b.hp;
      if (dmgBonusPct > 0) b.dmg = Math.round(b.dmg * (1 + dmgBonusPct / 100));
      if (hasteBonusPct > 0) b.spdMult *= 1 + hasteBonusPct / 100;
      if (burdens.some((x) => !!x.bossCopiesHighestRes)) b.armorBonus = Math.min(0.5, (b.armorBonus || 0) + 0.32);
      if (burdens.some((x) => !!x.volatileAdds)) {
        spawnFoe('iron_bastion', { x: WW - 220, y: curFloor }, 2);
        spawnFoe('arc_channeler', { x: WW - 140, y: curFloor }, 2);
      }
    }
    say(P.x, P.y - 40, `Trial II Wave ${waveNum}/4 Begins!`, '#ff9a47');
  }
  function refillFlasks() {
    if (!hero || !hero.flasks) return;
    hero.flasks.forEach((f: any) => {
      if (f) {
        ensureFlaskShape(f);
        f.fill = f.maxFill;
      }
    });
  }
  function gainFlaskFill(amt: number) {
    if (!hero || !hero.flasks) return;
    const m = maxFlaskSlots(),
      gained = amt * (1 + (ST ? ST.flaskFillPct : 0) / 100);
    for (let i = 0; i < m; i++) {
      const f = hero.flasks[i];
      if (f) {
        ensureFlaskShape(f);
        if (f.fill < f.maxFill) f.fill = Math.min(f.maxFill, f.fill + gained);
      }
    }
  }
  function dummy(x: number, group?: number) {
    return { type: 'dummy', group: group ? 1 : 0, x, y: FLOOR, w: 14, h: 24, hp: 1e9, max: 1e9, vx: 0, vy: 0, st: {}, res: null, born: 0 };
  }
  function toHub() {
    ensureCharShape(hero);
    refillFlasks();
    S = { mode: 'hub', dps: [], t: 0 };
    WW = HUB.w;
    WH = H;
    curFloor = FLOOR;
    PLATS = [];
    SOLIDS = [];
    clearAll();
    resetPlayer(HUB.spawn, FLOOR);
    foes = [dummy(HUB.solo), dummy(HUB.group - 18, 1), dummy(HUB.group, 1), dummy(HUB.group + 18, 1)];
    closeMenu();
    persist();
  }
  function leaveRun() {
    hero.shop = null;
    toHub();
  }
  function activeMapModStats() {
    if (S && S.mapModStats) return S.mapModStats;
    return aggregateMapMods([], [], save.awningTier || 1);
  }
  function activeEndlessStats() {
    if (S && S.endlessFloor > 0) return endlessFloorScaling(S.endlessFloor);
    return null;
  }

  function startRun(
    startDepth?: number,
    trialTier?: number,
    regionId?: RegionId,
    forcedBoss?: string,
    poiKind?: string,
    secretBossId?: string,
    pinnacleBossId?: string,
    mapModIds?: string[],
    endlessFloor?: number,
    pinnacleTier?: number,
    astrolabe?: AstrolabeItem | null
  ) {
    persist();
    ensureCharShape(hero);
    const ef = endlessFloor && endlessFloor > 0 ? Math.floor(endlessFloor) : 0;
    const efStats = ef > 0 ? endlessFloorScaling(ef) : null;
    const sb = secretBossId ? SECRET_BOSS_BY_ID[secretBossId] : null;
    const pb = pinnacleBossId ? PINNACLE_BOSS_BY_ID[pinnacleBossId] : null;
    const astStats: ComputedAstrolabeStats | null = astrolabe ? computeAstrolabeStats(astrolabe) : null;
    const d = astrolabe
      ? Math.max(20, Math.round(astrolabe.areaLvl / 5) + Math.floor(astrolabe.prestigeLvl / 3))
      : efStats
        ? 20 + Math.floor((efStats.floor - 1) / 2)
        : pb
          ? pb.depth
          : sb
            ? sb.depth
            : startDepth || 1;
    const reg = regionForDepth(d, astrolabe ? (astrolabe.region as RegionId) : efStats ? efStats.region : pb ? pb.region : sb ? sb.region : regionId);
    hero.visitedRegions = Array.isArray(hero.visitedRegions) ? hero.visitedRegions : [REGION_ORDER[0]];
    if (hero.visitedRegions.indexOf(reg.id) < 0) hero.visitedRegions.push(reg.id);
    const isArena = !!(trialTier || forcedBoss || sb || pb || (efStats && efStats.isBossFloor));
    const useMods = pb || trialTier ? [] : Array.isArray(mapModIds) ? mapModIds : hero.selectedMapMods || [];
    const useRains: RainId[] = pb || trialTier ? [] : ((hero.selectedForecastRains || []) as RainId[]).slice(0, save.awningTier || 1);
    const resolvedPinnacleTier = pb ? Math.max(1, Math.floor(pinnacleTier || (hero.pinnacleTiers && hero.pinnacleTiers[pb.id]) || 1)) : 1;
    S = {
      mode: 'run',
      depth: d,
      room: isArena ? ROOMS + 1 : 1,
      trial: trialTier || 0,
      forcedBoss: forcedBoss || null,
      secretBoss: sb ? sb.id : null,
      pinnacleBoss: pb ? pb.id : null,
      pinnacleTier: resolvedPinnacleTier,
      astrolabe: astrolabe || null,
      astStats,
      floodY: astStats && astStats.mechanic === 'rising_water' ? EXPLORE_FLOOR + 22 : null,
      floodDrownT: 0,
      poiKind: poiKind || null,
      region: reg.id,
      endlessFloor: ef,
      mapMods: useMods.slice(),
      forecastRains: useRains.slice(),
      mapModStats: aggregateMapMods(useMods, useRains, save.awningTier || 1),
      cinematic: null,
      targetFoe: null,
      env: [],
      t: 0,
      last: -1,
      exits: [],
      chests: [],
      trialAltar: null
    };
    curFloor = isArena ? BOSS_FLOOR : EXPLORE_FLOOR;
    WH = isArena ? BOSS_H : EXPLORE_H;
    if (poiKind) {
      hero.visitedPois = hero.visitedPois || {};
      hero.visitedPois[`${reg.id}:${poiKind}`] = true;
    }
    resetPlayer(55, curFloor);
    enterRoom();
    closeMenu();
    if (poiKind === 'cursed_altar') {
      queueDraft('Cursed Altar Offering · Choose a Boon or Corrupted Decree', 4);
    }
  }
  function startEndlessSpire(startFloor = 1) {
    startRun(20, 0, undefined, undefined, undefined, undefined, undefined, hero.selectedMapMods || [], Math.max(1, Math.floor(startFloor)));
  }
  function startSecretBoss(sbId: string) {
    const sb = SECRET_BOSS_BY_ID[sbId];
    if (!sb) return;
    startRun(sb.depth, 0, sb.region, undefined, undefined, sb.id);
  }
  function startPinnacleBoss(pbId: string, tier?: number) {
    const pb = PINNACLE_BOSS_BY_ID[pbId];
    if (!pb) return;
    const maxTier = Math.max(1, (hero.pinnacleTiers && hero.pinnacleTiers[pb.id]) || 1);
    const chosen = clamp(Math.floor(tier || maxTier), 1, Math.max(maxTier, sandboxActive ? 15 : maxTier));
    startRun(pb.depth, 0, pb.region, undefined, undefined, undefined, pb.id, [], 0, chosen);
  }
  function startAstrolabe(ast: AstrolabeItem) {
    if (!ast || !hero) return;
    const idx = (hero.astrolabes || []).findIndex((a: AstrolabeItem) => a.id === ast.id);
    if (idx >= 0) hero.astrolabes.splice(idx, 1);
    persist();
    startRun(undefined, 0, ast.region as RegionId, undefined, undefined, undefined, undefined, hero.selectedMapMods || [], 0, 1, ast);
  }
  function enterTrialArena(tier: number) {
    const tr = TRIAL_CONFIGS[tier - 1];
    if (!tr || !hero) return;
    ensureCharShape(hero);
    const reqKeyId = TRIAL_KEY_FOR_TIER[tier as 1 | 2 | 3 | 4];
    if (!sandboxActive && reqKeyId && (hero.trialKeys[reqKeyId] || 0) <= 0) {
      const kd = TRIAL_KEYS[reqKeyId];
      say(P ? P.x : 200, (P ? P.y : curFloor) - 36, `Requires ${kd.name} (rare elite/boss drop)!`, kd.color);
      sfx('hit');
      return;
    }
    if (!sandboxActive && reqKeyId) {
      hero.trialKeys[reqKeyId] = Math.max(0, (hero.trialKeys[reqKeyId] || 1) - 1);
      persist();
    }
    const trialDepth = Math.max(S.depth || 1, Math.round(tr.reqLvl / 5) + 1);
    S.returnState = {
      depth: S.depth,
      room: S.room,
      region: S.region
    };
    S.depth = trialDepth;
    S.room = ROOMS + 1;
    S.trial = tier;
    S.trialBurdens = [];
    S.trialNoFlasks = false;
    S.trialWave = 1;
    S.trialRushIdx = 0;
    S.sandstormL = 0;
    S.sandstormR = BOSS_W;
    S.region = tr.reqLvl >= 75 ? 'elder_sanctum' : tr.reqLvl >= 50 ? 'obsidian_vault' : 'thornmire';
    enterRoom();
    say(P.x, P.y - 36, tr.name + ' · Trial Begins!', '#ff9a47');
  }
  function revealFog() {
    if (!P || !S || S.mode !== 'run' || S.boss || S.trial) return;
    const visionR = 185;
    if (S.fog && S.fog.length === FOG_COLS * FOG_ROWS) {
      const cw = WW / FOG_COLS;
      const ch = WH / FOG_ROWS;
      for (let r = 0; r < FOG_ROWS; r++) {
        const cy = (r + 0.5) * ch;
        for (let c = 0; c < FOG_COLS; c++) {
          const idx = r * FOG_COLS + c;
          if (S.fog[idx]) continue;
          const cx = (c + 0.5) * cw;
          if (Math.hypot(cx - P.x, cy - (P.y - 10)) <= visionR) S.fog[idx] = true;
        }
      }
    }
    const objR = 170;
    PLATS.forEach((p) => {
      if (!p.discovered) {
        const nearX = clamp(P.x, p.x, p.x + p.w);
        if (Math.hypot(nearX - P.x, p.y - P.y) <= objR) p.discovered = true;
      }
    });
    SOLIDS.forEach((b) => {
      if (!b.discovered) {
        const nearX = clamp(P.x, b.x, b.x + b.w);
        const nearY = clamp(P.y - 9, b.y, b.y + b.h);
        if (Math.hypot(nearX - P.x, nearY - (P.y - 9)) <= objR) b.discovered = true;
      }
    });
    (S.chests || []).forEach((ch: any) => {
      if (!ch.discovered && Math.hypot(ch.x - P.x, ch.y - P.y) <= objR) ch.discovered = true;
    });
    (S.secrets || []).forEach((sc: any) => {
      if (!sc.discovered && Math.hypot(sc.x - P.x, sc.y - P.y) <= objR) sc.discovered = true;
    });
    (S.exits || []).forEach((ex: any) => {
      if (!ex.discovered && Math.hypot(ex.x - P.x, ex.y - P.y) <= objR) ex.discovered = true;
    });
    if (S.trialAltar && !S.trialAltar.discovered && Math.hypot(S.trialAltar.x - P.x, S.trialAltar.y - P.y) <= 155) {
      S.trialAltar.discovered = true;
    }
  }

  function overlapsAnySolid(rx: number, ry: number, halfW: number, h: number, pad = 2): boolean {
    for (let i = 0; i < SOLIDS.length; i++) {
      const b = SOLIDS[i];
      if (rx + halfW + pad > b.x && rx - halfW - pad < b.x + b.w && ry > b.y + 1 && ry - h - pad < b.y + b.h - 1) {
        return true;
      }
    }
    return false;
  }

  function nudgeClearOfSolids(
    x: number,
    y: number,
    halfW = 10,
    h = 22,
    opts?: { flyer?: boolean; keepY?: boolean }
  ): { x: number; y: number } {
    const marginX = Math.max(26, halfW + 10);
    const minY = Math.max(36, h + 14);
    const origX = clamp(Number.isFinite(x) ? x : WW * 0.5, marginX, Math.max(marginX, WW - marginX));
    const origY = clamp(Number.isFinite(y) ? y : curFloor, minY, curFloor);
    if (!SOLIDS.length || !overlapsAnySolid(origX, origY, halfW, h, 2)) {
      return { x: origX, y: origY };
    }

    // 1. Try stepping cleanly onto the top surface of the overlapping solid(s) (natural for stepped terraces/ledges!)
    if (!opts?.keepY) {
      let topY = origY;
      for (let climb = 0; climb < 4; climb++) {
        let hitB: any = null;
        for (let i = 0; i < SOLIDS.length; i++) {
          const b = SOLIDS[i];
          if (origX + halfW + 2 > b.x && origX - halfW - 2 < b.x + b.w && topY > b.y + 1 && topY - h - 2 < b.y + b.h - 1) {
            if (!hitB || b.y < hitB.y) hitB = b;
          }
        }
        if (!hitB) break;
        topY = opts?.flyer ? hitB.y - 18 : hitB.y;
      }
      if (topY >= minY && !overlapsAnySolid(origX, topY, halfW, h, 2)) {
        return { x: origX, y: topY };
      }
    }

    // 2. Collect horizontal candidate positions (edges of all solids + outward radial offsets) at origY
    const candXs: number[] = [];
    for (let i = 0; i < SOLIDS.length; i++) {
      const b = SOLIDS[i];
      candXs.push(b.x - halfW - 8, b.x + b.w + halfW + 8);
    }
    const steps = [24, 48, 80, 120, 168, 224, 290, 360, 440, 540, 660];
    for (let s = 0; s < steps.length; s++) {
      candXs.push(origX - steps[s], origX + steps[s]);
    }

    let bestPos: { x: number; y: number } | null = null;
    let bestDist = Infinity;
    const testYList = opts?.keepY ? [origY] : origY < curFloor ? [origY, curFloor] : [curFloor];
    for (let yi = 0; yi < testYList.length; yi++) {
      const ty = testYList[yi];
      for (let ci = 0; ci < candXs.length; ci++) {
        const cx = clamp(candXs[ci], marginX, Math.max(marginX, WW - marginX));
        if (!overlapsAnySolid(cx, ty, halfW, h, 3)) {
          const dist = Math.abs(cx - origX) + (ty !== origY ? 45 : 0);
          if (dist < bestDist) {
            bestDist = dist;
            bestPos = { x: cx, y: ty };
          }
        }
      }
      if (bestPos) return bestPos;
    }

    // 3. Deterministic room sweep fallback along curFloor and walkable platforms so NOTHING ever spawns inside a solid!
    for (let sx = marginX; sx <= WW - marginX; sx += 24) {
      if (!overlapsAnySolid(sx, curFloor, halfW, h, 2)) {
        const dist = Math.abs(sx - origX);
        if (dist < bestDist) {
          bestDist = dist;
          bestPos = { x: sx, y: curFloor };
        }
      }
    }
    if (bestPos) return bestPos;
    for (let pi = 0; pi < PLATS.length; pi++) {
      const pl = PLATS[pi];
      const px = clamp(pl.x + pl.w * 0.5, marginX, Math.max(marginX, WW - marginX));
      if (!overlapsAnySolid(px, pl.y, halfW, h, 2)) return { x: px, y: pl.y };
    }
    return { x: origX, y: Math.max(minY, origY - h - 12) };
  }

  function enterRoom(fromEdge?: 'left' | 'right' | 'top' | 'bottom') {
    clearAll();
    const efStats = activeEndlessStats();
    const mMod = activeMapModStats();
    const astS: ComputedAstrolabeStats | null = S.astStats || null;
    S.boss = S.room > ROOMS || !!(efStats && efStats.isBossFloor);
    S.done = false;
    S.door = !(S.boss || S.trial);
    S.roomCleared = false;
    S.kills = 0;
    const baseNeed = 14 + Math.min(16, S.depth) + S.room * 3;
    S.need = Math.round(baseNeed * mMod.packSizeMult * (astS ? astS.packSizeMult : 1) * (efStats ? 1.15 : 1));
    S.spawn = 0.8;
    S.exits = [];
    S.chests = [];
    S.secrets = [];
    S.env = [];
    S.cinematic = null;
    S.trialAltar = null;
    S.bossExit = null;
    S.fog = [];
    S.exitGraceT = 0.65;
    S.floodY = undefined;
    S.floodTick = 0;

    const regIdNow = (S.region || regionForDepth(S.depth).id) as RegionId;
    const regDefNow = REGIONS[regIdNow] || REGIONS.whisperwood;

    if (S.boss || S.trial) {
      WW = BOSS_W;
      WH = BOSS_H;
      curFloor = BOSS_FLOOR;
      SOLIDS = [];
      PLATS = [
        { x: 125, y: 255, w: 165, tier: 'mid', discovered: true },
        { x: 395, y: 205, w: 170, tier: 'high', discovered: true },
        { x: 670, y: 255, w: 165, tier: 'mid', discovered: true }
      ];
      // Add subtle moving aerial platform in Pinnacle & Endless Warden boss arenas
      if (S.pinnacleBoss || (efStats && efStats.isBossFloor)) {
        PLATS.push({
          x: 340,
          y: 138,
          w: 96,
          tier: 'high',
          discovered: true,
          moving: true,
          baseX: 430,
          baseY: 138,
          moveAxis: 'x',
          moveAmp: 160,
          moveSpd: 1.05,
          movePhase: 0,
          dx: 0,
          dy: 0
        });
      }
      P.x = 64;
      P.y = curFloor;
      P.vx = 0;
      P.vy = 0;
      P.inv = 1;
      P.spectral = false;
      P.bodyActive = false;
      P.bodyX = P.x;
      P.bodyY = P.y;
      P.bodyFace = P.face || 1;
      S.chamberBanner = {
        region: S.pinnacleBoss
          ? PINNACLE_BOSS_BY_ID[S.pinnacleBoss]?.name || 'Pinnacle Boss'
          : efStats
            ? `ABYSSAL SPIRE · FLOOR ${efStats.floor}`
            : S.trial
              ? `Ascendancy Trial ${S.trial}`
              : S.secretBoss
                ? SECRET_BOSS_BY_ID[S.secretBoss]?.name || 'Secret Boss'
                : regDefNow.name,
        chamber: S.pinnacleBoss
          ? PINNACLE_BOSS_BY_ID[S.pinnacleBoss]?.title || 'Endgame Pinnacle Arena'
          : efStats
            ? 'Spire Warden Boss Chamber'
            : S.trial === 1
              ? 'Mirror of the Self · Spectral Reflection'
              : S.trial === 2
                ? 'Crucible of Burdens · 4-Wave Draft Gauntlet'
                : S.trial === 3
                  ? 'Hourglass Tempest · Closing Sandstorm'
                  : S.trial === 4
                    ? 'Hall of Sovereigns · Boss Rush'
                    : S.secretBoss
                      ? 'Hidden Sanctum'
                      : `${regDefNow.bossName}'s Lair`,
        act: S.pinnacleBoss ? 'PINNACLE ENDGAME' : efStats ? 'ENDLESS SPIRE' : regDefNow.act,
        t: S.pinnacleBoss ? 0 : 3.1,
        max: 3.1
      };
      if (isNetEnemyGuest()) {
        // Guest waits for authoritative boss/trial enemy snapshot from zone host
        const curZ = currentZoneId();
        mpClient.requestEnemiesSync(curZ);
        setTimeout(() => {
          if (!destroyed && isNetEnemyGuest() && currentZoneId() === curZ && !foes.length) {
            mpClient.requestEnemiesSync(curZ);
          }
        }, 450);
        rebuildPassiveMinions();
        return;
      }
      if (S.trial === 1) {
        // Trial 1: Spectral Mirror Clone copying player's stats, speed, and skills, splitting into Ascendancy fragments at 70%/40% HP
        const mpMult = 1 + Math.max(0, mpClient.playerCount - 1);
        const mirrorHp = Math.max(900, Math.round(ST.maxLife * 7.5 + ST.damage * 24)) * mpMult;
        foes.push({
          netId: `e_${++enemyNetSeq}`,
          type: 'boss',
          kind: 'mirror',
          isTrialMirror: true,
          splitStage: 0,
          bossDef: {
            name: `MIRROR OF ${String(hero.name || 'GLEANER').toUpperCase()}`,
            elem: 'void',
            elemRatio: 0.55,
            color: '#9bf2ea',
            moves: ['charge', 'blink', 'volley', 'ring']
          },
          spr: 'arcmage',
          sprite: 'arcmage',
          color: '#9bf2ea',
          elem: 'void',
          elemRatio: 0.55,
          projColor: '#9bf2ea',
          spdMult: Math.max(1.05, (ST.moveSpd || 155) / 140),
          rarity: 3,
          affixes: ['frenzied'],
          mods: [],
          x: WW - 140,
          y: curFloor,
          w: 24,
          h: 34,
          hp: mirrorHp,
          max: mirrorHp,
          dmg: Math.max(18, Math.round(ST.damage * 0.28 + 14)),
          vx: 0,
          vy: 0,
          cd: 1.0,
          st: {},
          born: 0.7,
          res: 'frenzied',
          wind: 0,
          act: null,
          dash: 0,
          rest: 0,
          aggro: true
        });
      } else if (S.trial === 2) {
        // Trial 2: Build-Your-Boss Draft Gauntlet (4 Waves)
        S.trialBurdens = [];
        S.trialNoFlasks = false;
        S.trialWave = 1;
        setTimeout(() => {
          if (!destroyed && S.mode === 'run' && S.trial === 2) openTrial2BurdenDraft(1);
        }, 120);
      } else if (S.trial === 3) {
        // Trial 3: Closing Sandstorm Walls accelerating haste & CDR for BOTH player & boss!
        S.sandstormL = 0;
        S.sandstormR = WW;
        spawnBoss('warden');
        if (foes[0]) {
          foes[0].bossDef = { ...foes[0].bossDef, name: 'CHRONO-SOVEREIGN OF THE SANDGLASS' };
          foes[0].color = '#f2c14e';
        }
      } else if (S.trial === 4) {
        // Trial 4: Boss Rush of Act Guardians culminating in the Final Ascendancy Sovereign
        S.trialRushIdx = 0;
        spawnBoss('gate');
        if (foes[0]) {
          foes[0].hp *= 0.62;
          foes[0].max = foes[0].hp;
          foes[0].bossDef = { ...foes[0].bossDef, name: 'TRIAL IV (1/5) · GATEKEEPER ECHO' };
        }
      } else {
        spawnBoss(S.forcedBoss);
      }
      if (isNetEnemyHost()) {
        emitZoneEnemiesSync(true);
      }
      // Despawn & reload all active summons right beside the player in Boss / Trial / Pinnacle Arenas!
      rebuildPassiveMinions();
      return;
    }

    let i: number;
    let flip: boolean;
    let width: number;
    if (mpClient.inRoom) {
      const roomRng = createSeededRng(`${mpClient.snapshot?.seed || 1337}:${currentZoneId()}`);
      i = Math.floor(roomRng() * VERTICAL_LAYOUTS.length);
      flip = roomRng() < 0.5;
      const widths = [2280, 2400, 2560];
      width = widths[Math.floor(roomRng() * widths.length)];
    } else {
      do {
        i = ri(0, VERTICAL_LAYOUTS.length - 1);
      } while (i === S.last);
      flip = Math.random() < 0.5;
      width = pick([2280, 2400, 2560]);
    }
    S.last = i;
    const lay = VERTICAL_LAYOUTS[i];
    const k = width / EXPLORE_W_BASE;
    WW = width;
    WH = EXPLORE_H;
    curFloor = EXPLORE_FLOOR;

    SOLIDS = (lay.solids || []).map((sb) => {
      const bx = flip ? EXPLORE_W_BASE - sb.x - sb.w : sb.x;
      return { x: bx * k, y: sb.y, w: sb.w * k, h: sb.h, kind: sb.kind, discovered: false };
    });

    PLATS = lay.plats.map((q) => {
      const px = flip ? EXPLORE_W_BASE - q.x - q.w : q.x;
      return { x: px * k, y: q.y, w: q.w * k, tier: q.tier, discovered: false };
    });

    // Hollow Knight-style entrance placement matching the side the player crossed from
    let spawnRawX = clamp((flip ? EXPLORE_W_BASE - lay.startX : lay.startX) * k, 46, WW - 46);
    let spawnRawY = lay.startY;
    if (fromEdge === 'right') {
      const leftPlats = PLATS.filter((pl) => pl.x < 260);
      const chosen = leftPlats.length ? leftPlats[0] : null;
      spawnRawX = 48;
      spawnRawY = chosen ? chosen.y : curFloor;
      P.face = 1;
    } else if (fromEdge === 'left') {
      const rightPlats = PLATS.filter((pl) => pl.x + pl.w > WW - 260);
      const chosen = rightPlats.length ? rightPlats[0] : null;
      spawnRawX = WW - 48;
      spawnRawY = chosen ? chosen.y : curFloor;
      P.face = -1;
    } else if (fromEdge === 'bottom') {
      const highPlats = PLATS.filter((pl) => pl.tier === 'high');
      const chosen = highPlats.length ? pick(highPlats) : null;
      spawnRawX = chosen ? chosen.x + chosen.w / 2 : WW * 0.5;
      spawnRawY = chosen ? chosen.y : 220;
    } else if (fromEdge === 'top') {
      spawnRawX = clamp(WW * 0.25, 60, WW - 60);
      spawnRawY = curFloor;
    }

    const pClear = nudgeClearOfSolids(spawnRawX, spawnRawY, 8, 20);
    P.x = pClear.x;
    P.y = pClear.y;
    P.vx = 0;
    P.vy = 0;
    P.inv = 1.05;
    P.spectral = false;
    P.bodyActive = false;
    P.bodyX = P.x;
    P.bodyY = P.y;
    P.bodyFace = P.face || 1;

    const regId = regIdNow;
    const branches = pickBranchRegions(regId, S.depth);
    S.exits = lay.exits.map((ex) => {
      const rawEx = clamp((flip ? EXPLORE_W_BASE - ex.x : ex.x) * k, 38, WW - 38);
      const exPos = nudgeClearOfSolids(rawEx, ex.y, 12, 36);
      let edgeSide = ex.edge;
      if (flip && edgeSide === 'left') edgeSide = 'right';
      else if (flip && edgeSide === 'right') edgeSide = 'left';
      if (S.room >= ROOMS) {
        return {
          x: exPos.x,
          y: exPos.y,
          kind: ex.kind,
          edge: edgeSide,
          nextRegion: regId,
          label: ex.kind === 'high' ? 'Upper Sanctum Gate' : ex.kind === 'low' ? 'Crypt Boss Stair' : 'Boss Sanctum',
          color: '#b99cff',
          discovered: false
        };
      }
      if (ex.kind === 'high') {
        return {
          x: exPos.x,
          y: exPos.y,
          kind: ex.kind,
          edge: edgeSide,
          nextRegion: branches.upper.id,
          label: `Climb -> ${branches.upper.name}`,
          color: branches.upper.palette.accent,
          discovered: false
        };
      }
      if (ex.kind === 'low') {
        return {
          x: exPos.x,
          y: exPos.y,
          kind: ex.kind,
          edge: edgeSide,
          nextRegion: branches.lower.id,
          label: `Descend -> ${branches.lower.name}`,
          color: branches.lower.palette.accent,
          discovered: false
        };
      }
      return {
        x: exPos.x,
        y: exPos.y,
        kind: ex.kind,
        edge: edgeSide,
        nextRegion: regId,
        label: `Passage -> ${REGIONS[regId].name}`,
        color: '#f2c14e',
        discovered: false
      };
    });

    // Special Unique Astrolabe Mechanic: Rising Flood (The Drowning Cistern)
    if (astS && astS.mechanic === 'rising_water') {
      S.floodY = curFloor + 26;
      S.floodTick = 0;
      // Guarantee smooth climbable stepping ledges all the way up to the high escape portal
      const climbX = clamp(WW * 0.78, 360, WW - 240);
      PLATS.push(
        { x: clamp(P.x + 80, 60, WW - 260), y: curFloor - 72, w: 150, tier: 'mid', discovered: true },
        { x: clamp(WW * 0.42, 180, WW - 360), y: curFloor - 148, w: 170, tier: 'mid', discovered: false },
        { x: clamp(WW * 0.62, 220, WW - 320), y: curFloor - 224, w: 170, tier: 'high', discovered: false },
        { x: climbX - 95, y: 122, w: 190, tier: 'high', discovered: false }
      );
      // Place elevated flood-escape exit on the summit platform
      S.exits = [
        {
          x: climbX,
          y: 122,
          kind: 'high',
          edge: 'top',
          nextRegion: regId,
          label: S.room >= ROOMS ? 'Escape Flood -> Boss Chamber' : 'Escape Flood -> Higher Cistern',
          color: '#38bdf8',
          discovered: true
        },
        ...S.exits.slice(0, 1)
      ];
      // Bonus high-ledge gilded chests as reward for climbing fast
      S.chests.push(
        { x: climbX - 58, y: 122, opened: false, kind: 'high', discovered: false },
        { x: clamp(WW * 0.62 + 40, 240, WW - 200), y: curFloor - 224, opened: false, kind: 'high', discovered: false }
      );
    }

    S.chamberBanner = {
      region: S.astrolabe
        ? `${S.astrolabe.name} (${astrolabeDisplayLevel(S.astrolabe)})`
        : efStats
          ? `ABYSSAL SPIRE · FLOOR ${efStats.floor}`
          : REGIONS[regId].name,
      chamber:
        astS && astS.mechanic === 'rising_water'
          ? 'RISING FLOOD — FIGHT UPWARD & ESCAPE!'
          : efStats
            ? `${REGIONS[regId].name} · ${lay.name}`
            : lay.name,
      act: S.astrolabe
        ? `TIER ${astS?.tier || 1} ASTROLABE · ${astS && astS.xpPct >= 0 ? '+' : ''}${astS?.xpPct || 0}% XP · ${astS && astS.rarityPct >= 0 ? '+' : ''}${astS?.rarityPct || 0}% RAR · ${astS && astS.quantPct >= 0 ? '+' : ''}${astS?.quantPct || 0}% QTY`
        : efStats
          ? `ENDLESS · Lv ${100 + (efStats.floor - 1) * 2}`
          : mMod.count > 0
            ? `${REGIONS[regId].act} · +${mMod.count} MAP MODS`
            : REGIONS[regId].act,
      t: 3.1,
      max: 3.1
    };

    // Unique regional environmental hazards, moving platforms, lava flows, poison bushes, dart traps, shock pylons & updrafts
    const trapMult = mMod.trapMult * (astS ? astS.trapMult : 1) * (efStats ? efStats.trapMult : 1);
    S.env = generateRoomEnvironment(regId, WW, curFloor, PLATS, SOLIDS, trapMult);

    // Exploration Chests & Hidden Room Secrets scattered across the expansive chamber
    const secretKinds = ['reliquary', 'shrine', 'spite_echo', 'vault'];
    const isReliqPoi = S.poiKind === 'reliquary';
    lay.secrets.forEach((sc, idx) => {
      const sx = clamp((flip ? EXPLORE_W_BASE - sc.x : sc.x) * k, 44, WW - 44);
      const scPos = nudgeClearOfSolids(sx, sc.y, 10, 22);
      if (isReliqPoi || idx <= 1 || Math.random() < 0.65) {
        const cx = clamp(scPos.x + (scPos.x > WW / 2 ? -30 : 30), 36, WW - 36);
        const cPos = nudgeClearOfSolids(cx, sc.y, 10, 14);
        S.chests.push({ x: cPos.x, y: cPos.y, opened: false, kind: sc.kind, discovered: false });
      }
      if (isReliqPoi || idx < 2 || Math.random() < 0.72) {
        S.secrets.push({
          x: scPos.x,
          y: scPos.y,
          kind: isReliqPoi && idx === 0 ? 'reliquary' : secretKinds[idx % secretKinds.length],
          opened: false,
          discovered: false
        });
      }
    });

    // Ascendancy Trial Rift Altar reliably spawns whenever hero or area meets the Rite level threshold
    const clearedTrials = hero ? hero.trials || 0 : 0;
    const nextTrial = TRIAL_CONFIGS[clearedTrials];
    const al = areaLevel(S.depth);
    if (nextTrial && (al >= nextTrial.minAreaLvl || (hero && hero.lvl >= nextTrial.reqLvl))) {
      const altAnchor = pick(lay.secrets);
      const axRaw = clamp((flip ? EXPLORE_W_BASE - altAnchor.x : altAnchor.x) * k + (altAnchor.kind === 'low' ? 48 : -48), 46, WW - 46);
      const aPos = nudgeClearOfSolids(axRaw, altAnchor.y, 10, 28);
      S.trialAltar = {
        x: aPos.x,
        y: aPos.y,
        tier: nextTrial.tier,
        reqLvl: nextTrial.reqLvl,
        name: nextTrial.name,
        discovered: false
      };
    }

    // Campaign Rescuable Hub NPCs: spawn in their designated region if not yet rescued!
    S.rescueNpc = null;
    if (hero && !S.endlessFloor && !S.astrolabe) {
      const campNpc = Object.values(CAMPAIGN_NPCS).find((n) => n.unlockRegion === regId && !n.requiresAscendancy1 && !hero.rescuedNpcs[n.id]);
      if (campNpc) {
        const anchor = lay.secrets[0] || { x: EXPLORE_W_BASE * 0.55, y: curFloor };
        const rx = clamp((flip ? EXPLORE_W_BASE - anchor.x : anchor.x) * k, 120, WW - 120);
        const rPos = nudgeClearOfSolids(rx, anchor.y, 16, 30);
        S.rescueNpc = {
          npc: campNpc,
          x: rPos.x,
          y: rPos.y,
          rescued: false,
          needsSpirit: !!campNpc.puzzleRequired
        };
      }
    }

    // Spectral Form Puzzles / Spirit Levers in Explore Rooms (interactable ONLY in Spectral Form!)
    S.spiritPuzzles = [];
    if (hero && (hero.soulUnlocked || sandboxActive) && lay.secrets.length > 1) {
      const spAnc = lay.secrets[lay.secrets.length - 1];
      const spX = clamp((flip ? EXPLORE_W_BASE - spAnc.x : spAnc.x) * k, 90, WW - 90);
      const spPos = nudgeClearOfSolids(spX, spAnc.y, 12, 24);
      S.spiritPuzzles.push({
        x: spPos.x,
        y: spPos.y,
        solved: false,
        onSolve: () => {
          dropOnFloor(makeItem(S.depth || 1, { minRarity: 2 }), spPos.x, spPos.y, true);
          hero.shards = (hero.shards || 0) + ri(3, 6);
          if (Math.random() < 0.35) {
            const rel = makeSoulRelic();
            hero.soulRelicBag = hero.soulRelicBag || [];
            hero.soulRelicBag.push(rel);
            say(spPos.x, spPos.y - 42, `+ Spectral Relic: ${rel.name}!`, '#9bf2ea');
          }
          persist();
        }
      });
    }

    // Campaign Essence Bosses (4 bosses granting +25 permanent Base Essence each!)
    S.essenceBossSpawned = false;
    if (!isNetEnemyGuest() && hero && !S.endlessFloor && !S.astrolabe && S.room === 2) {
      const eb = ESSENCE_BOSSES.find((b) => b.region === regId && !(hero.essenceBossesDefeated && hero.essenceBossesDefeated[b.id]));
      if (eb) {
        const ebX = clamp(WW * 0.72, 160, WW - 140);
        const ebPos = nudgeClearOfSolids(ebX, curFloor, 18, 36);
        const mpMult = 1 + Math.max(0, mpClient.playerCount - 1);
        const ebHp = Math.round(420 * hpScale(S.depth || 1) * 1.45 * mpMult);
        foes.push({
          netId: `e_${++enemyNetSeq}`,
          type: 'walker',
          role: 'bruiser',
          defId: 'essence_guardian',
          essenceBossDef: eb,
          sprite: 'arcmage',
          color: eb.color,
          projColor: eb.color,
          elem: 'void',
          elemRatio: 0.65,
          armorBonus: 0.15,
          kbResist: 0.8,
          spdMult: 1.05,
          name: `ESSENCE GUARDIAN · ${eb.name}`,
          rarity: 3,
          affixes: ['warded', 'frenzied'],
          mods: [],
          res: 'warded',
          x: ebPos.x,
          y: ebPos.y,
          w: 24,
          h: 34,
          hp: ebHp,
          max: ebHp,
          dmg: 22 * dmgScale(S.depth || 1),
          vx: 0,
          vy: 0,
          cd: 1.1,
          teleCd: 3.0,
          st: {},
          born: 0,
          wind: 0,
          dash: 0,
          aggro: false,
          homeX: ebPos.x,
          patrolDir: -1
        });
        S.essenceBossSpawned = true;
      }
    }

    S.fog = new Array(FOG_COLS * FOG_ROWS).fill(false);
    revealFog();

    if (isNetEnemyGuest()) {
      // Guest receives authoritative enemy population from the zone host
      const curZ = currentZoneId();
      mpClient.requestEnemiesSync(curZ);
      setTimeout(() => {
        if (!destroyed && isNetEnemyGuest() && currentZoneId() === curZ && !foes.length) {
          mpClient.requestEnemiesSync(curZ);
        }
      }, 450);
    } else {
      // Pre-populate foes throughout all wings, platforms, and vaults of the expansive chamber
      const initCount = Math.min(S.need, Math.max(12, Math.floor(S.need * 0.9)));
      for (let kIdx = 0; kIdx < initCount; kIdx++) {
        let sx = rnd(70, WW - 70);
        let sy = curFloor;
        if (PLATS.length && kIdx % 4 !== 0) {
          const platCandidates = PLATS.filter((pl) => pl.w >= 95 && Math.abs(pl.x + pl.w / 2 - P.x) > 150);
          const pl = platCandidates.length ? pick(platCandidates) : pick(PLATS);
          sx = clamp(rnd(pl.x + 16, pl.x + pl.w - 16), 34, WW - 34);
          sy = pl.y;
        } else {
          let tries = 0;
          while (Math.abs(sx - P.x) < 190 && tries < 8) {
            sx = rnd(70, WW - 70);
            tries++;
          }
        }
        const fPos = nudgeClearOfSolids(sx, sy, 10, 22);
        spawnFoe(undefined, { x: fPos.x, y: fPos.y });
        if (foes.length) foes[foes.length - 1].born = 0;
      }
      if (isNetEnemyHost()) {
        emitZoneEnemiesSync(true);
      }
    }
    // Despawn & reload all active summons right beside the player when loading into any new room/zone!
    rebuildPassiveMinions();
  }

  function beginRoomTransition(exitObj?: any) {
    if (S.trans) return;
    const edge: 'left' | 'right' | 'top' | 'bottom' =
      (exitObj && exitObj.edge) || (exitObj && exitObj.kind === 'high' ? 'top' : exitObj && exitObj.kind === 'low' ? 'bottom' : 'right');
    const dirX = edge === 'left' ? -1 : edge === 'right' ? 1 : P ? P.face : 1;
    const dirY = edge === 'top' ? -1 : edge === 'bottom' ? 1 : 0;
    sfx('transition');
    S.trans = { phase: 'out', t: 0, dur: 0.28, exitObj, edge, dirX, dirY };
  }

  function nextRoom(exitObj?: any) {
    if (S.endlessFloor > 0) {
      advanceEndlessFloor(exitObj?.edge);
      return;
    }
    S.room++;
    if (exitObj && exitObj.nextRegion && REGIONS[exitObj.nextRegion as RegionId]) {
      S.region = exitObj.nextRegion;
    }
    if (!hasU('hungry')) P.hp = Math.min(ST.maxLife, P.hp + ST.maxLife * 0.1 * activeMapModStats().healMult);
    enterRoom(exitObj?.edge);
  }
  function advanceEndlessFloor(fromEdge?: 'left' | 'right' | 'top' | 'bottom') {
    const prevFloor = S.endlessFloor || 1;
    hero.bestEndlessFloor = Math.max(hero.bestEndlessFloor || 0, prevFloor);
    save.bestEndlessFloor = Math.max(save.bestEndlessFloor || 0, prevFloor);
    const nextFl = prevFloor + 1;
    const ef = endlessFloorScaling(nextFl);
    S.endlessFloor = nextFl;
    S.depth = 20 + Math.floor((nextFl - 1) / 2);
    S.region = ef.region;
    S.room = ef.isBossFloor ? ROOMS + 1 : 1;
    S.bonusAwarded = false;
    if (!hasU('hungry')) P.hp = Math.min(ST.maxLife, P.hp + ST.maxLife * 0.25 * activeMapModStats().healMult);
    if (ef.isBossFloor) refillFlasks();
    persist();
    enterRoom(fromEdge);
    closeMenu();
  }
  function nextDepth(targetRegion?: RegionId) {
    S.depth++;
    S.room = 1;
    S.bonusAwarded = false;
    S.trialUnlocked = 0;
    S.trial = 0;
    S.returnState = null;
    if (targetRegion && REGIONS[targetRegion]) S.region = targetRegion;
    else S.region = regionForDepth(S.depth).id;
    if (!hasU('hungry')) P.hp = Math.min(ST.maxLife, P.hp + ST.maxLife * 0.5);
    refillFlasks();
    enterRoom();
    closeMenu();
  }
  function returnFromTrial() {
    if (!S.returnState) {
      leaveRun();
      return;
    }
    const rs = S.returnState;
    S.returnState = null;
    S.trial = 0;
    S.trialUnlocked = 0;
    S.trialBurdens = [];
    S.trialNoFlasks = false;
    S.sandstormL = 0;
    S.sandstormR = BOSS_W;
    S.depth = rs.depth;
    S.room = rs.room;
    S.region = rs.region;
    if (!hasU('hungry')) P.hp = Math.min(ST.maxLife, P.hp + ST.maxLife * 0.4);
    refillFlasks();
    enterRoom();
    closeMenu();
  }

  /* ---------- flasks & active skills ---------- */
  function useFlask(slotIdx?: number) {
    if (!P || !hero) return;
    if (S && S.trialNoFlasks && !sbFlags().infiniteFlasks) {
      say(P.x, P.y - 28, 'Flasks Disabled by Trial II Burden!', '#ff5d6c');
      return;
    }
    const m = maxFlaskSlots();
    const inf = sbFlags().infiniteFlasks;
    let f: any = null;
    if (slotIdx !== undefined) {
      if (slotIdx < m && hero.flasks[slotIdx]) {
        ensureFlaskShape(hero.flasks[slotIdx]);
        if (inf || hero.flasks[slotIdx].fill >= hero.flasks[slotIdx].cost) f = hero.flasks[slotIdx];
      }
    } else {
      // Auto-select: prefer a life/healing flask if hurt, otherwise any ready utility flask
      for (let i = 0; i < m; i++) {
        if (hero.flasks[i]) {
          ensureFlaskShape(hero.flasks[i]);
          const ft = FLASK_TYPES[(hero.flasks[i].flaskKind || 'life') as FlaskKind] || FLASK_TYPES.life;
          if (inf || hero.flasks[i].fill >= hero.flasks[i].cost) {
            if (P.hp < ST.maxLife || ft.dur > 0) {
              f = hero.flasks[i];
              if (P.hp < ST.maxLife * 0.7 && ft.healBase >= 0.6) break;
              if (P.hp >= ST.maxLife && ft.dur > 0) break;
            }
          }
        }
      }
    }
    if (!f) return;
    const fk = (f.flaskKind || 'life') as FlaskKind;
    const ft = FLASK_TYPES[fk] || FLASK_TYPES.life;
    if (ft.dur <= 0 && P.hp >= ST.maxLife) return;

    let modPct = 0,
      localCostPct = 0,
      localDurPct = 0,
      instantPct = 0;
    const sufBuffs: [string, number][] = [];
    (f.mods || []).forEach((mm: any) => {
      if (mm[0] === 'flaskHeal') modPct += mm[1];
      else if (mm[0] === 'flaskCost') localCostPct += mm[1];
      else if (mm[0] === 'flaskDur') localDurPct += mm[1];
      else if (mm[0] === 'flaskInstant') instantPct += mm[1];
      else if (['flaskMove', 'flaskArmor', 'flaskCrit', 'flaskRes', 'flaskHaste'].includes(mm[0])) {
        sufBuffs.push([mm[0], mm[1]]);
      }
    });

    const totalCostPct = Math.min(60, (ST.flaskCostPct || 0) + localCostPct);
    const cost = inf ? 0 : Math.max(1, f.cost * (1 - totalCostPct / 100));
    if (!inf && f.fill < cost) return;
    if (!inf) f.fill = Math.max(0, f.fill - cost);

    const astHealMult = S && S.astStats ? S.astStats.healMult : 1;
    const base = (f.heal || 30) * (ft.healBase ?? 1);
    const healScale = Math.max(0.25, 1 + (modPct + ST.flaskPct + instantPct * 0.4) / 100) * activeMapModStats().healMult * astHealMult;
    const amt = base > 0 ? Math.max(0, Math.round(base * healScale)) : 0;
    if (amt > 0) P.hp = Math.min(ST.maxLife, P.hp + amt);
    if (ft.cleanses) P.chillT = 0;
    if (ft.cdRefreshPct && ft.cdRefreshPct > 0) {
      for (let si = 0; si < 3; si++) {
        if (P.skillCds[si] > 0) P.skillCds[si] = Math.max(0, P.skillCds[si] * (1 - ft.cdRefreshPct));
      }
    }

    let needRecalc = false;
    const buffDur = Math.max(3.5, (ft.dur || 4.5) * (1 + localDurPct / 100));
    if (ft.dur > 0) {
      P.flaskBuffs = P.flaskBuffs || {};
      P.flaskBuffs[fk] = buffDur;
      needRecalc = true;
    }
    if (sufBuffs.length) {
      P.flaskModBuffs = P.flaskModBuffs || {};
      sufBuffs.forEach(([mk, mv]) => {
        P.flaskModBuffs[mk] = { v: mv, t: buffDur };
      });
      needRecalc = true;
    }
    if (ST.flaskOverdrive) {
      P.overdriveT = 5;
      needRecalc = true;
    }
    if (needRecalc) markStatsDirty();

    // Draft Boon: Alchemical Overclock
    const alchRk = boonRank('boon_alch_surge');
    if (alchRk > 0) {
      for (let si = 0; si < 3; si++) {
        if (P.skillCds[si] > 0) P.skillCds[si] = Math.max(0, P.skillCds[si] * (1 - 0.25 * alchRk));
      }
      const targetsList = foes.filter((fe) => !fe.dead && fe.born <= 0).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
      const bolts = 2 + alchRk;
      for (let bi = 0; bi < bolts; bi++) {
        const tg = targetsList[bi % Math.max(1, targetsList.length)];
        const ang = tg ? Math.atan2(tg.y - tg.h / 2 - (P.y - 10), tg.x - P.x) : (bi * Math.PI * 2) / bolts;
        shots.push({
          x: P.x,
          y: P.y - 10,
          vx: Math.cos(ang) * 320,
          vy: Math.sin(ang) * 320,
          ang,
          mine: true,
          magic: true,
          smallMagic: true,
          mult: 0.7 * alchRk,
          t: 1.4,
          hits: [],
          pierce: 0
        });
      }
      fx.push({ ring: [P.x, P.y - 10, 42], c: '#d9a8ff', t: 0.22 });
    }
    sfx('flask');
    if (ft.dur > 0) {
      fx.push({ ring: [P.x, P.y - 10, 26], c: ft.color, t: 0.24 });
      say(P.x, P.y - 26, (amt > 0 ? `+${amt} · ` : '') + ft.name, ft.color);
    } else {
      say(P.x, P.y - 24, '+' + amt, '#54d17a');
    }
  }

  function useSkill(
    idx: number,
    triggerOpts?: {
      skillId: string;
      dmgMult?: number;
      aoeBonus?: number;
      extraProj?: number;
      triggerLabel?: string;
      triggerCol?: string;
    }
  ) {
    if (!P || !hero || !hero.eqSkills) return;
    const isTriggered = !!triggerOpts;
    if (P.spectral) {
      if (!isTriggered) useSpectralSkill(idx);
      return;
    }
    const id = isTriggered ? triggerOpts!.skillId : hero.eqSkills[idx];
    if (!id || !SKILLS[id]) return;
    const sk = SKILLS[id];
    if (!isTriggered && hero.lvl < sk.req) {
      say(P.x, P.y - 30, `${sk.name} requires Lv ${sk.req}`, '#ff9a47');
      return;
    }
    if (!isTriggered) {
      const wChk = checkSkillWeapon(sk.weaponReq, hero.gear.main?.base, hero.gear.off?.base);
      if (!wChk.ok) {
        say(P.x, P.y - 30, `${sk.name}: ${wChk.reason}`, '#ff5d6c');
        sfx('hit');
        return;
      }
      const noCd = sbFlags().noCooldowns;
      if (!noCd && P.skillCds[idx] > 0) return;
    }

    const rk = Math.max(1, (hero.skills && hero.skills[id]) || 1);
    const hotbarMatch = isTriggered ? (hero.eqSkills || []).indexOf(id) : idx;
    const bonusSocks = hotbarMatch >= 0 && hero.skillBonusSockets ? hero.skillBonusSockets[hotbarMatch] || 0 : 0;
    const maxSocks = unlockedSupportSocketsForLevel(hero.lvl || 1, sandboxActive, bonusSocks);
    const linkedIds = hotbarMatch >= 0 ? ((hero.eqSupports && hero.eqSupports[hotbarMatch]) || []).slice(0, maxSocks) : [];
    const sup = aggregateSupports(id, linkedIds, hero.supports || {});
    if (isTriggered && triggerOpts) {
      if (triggerOpts.aoeBonus) sup.aoePct += triggerOpts.aoeBonus;
      if (triggerOpts.extraProj) sup.extraProj += triggerOpts.extraProj;
    }

    // Cursed Decree: Blood Tithe drains 10% current HP on manual skill cast
    if (!isTriggered) {
      const titheRk = boonRank('curse_blood_tithe');
      if (titheRk > 0 && S.mode === 'run' && !sbFlags().godMode) {
        const drain = Math.max(1, Math.round(P.hp * 0.1 * titheRk));
        P.hp = Math.max(1, P.hp - drain);
        say(P.x, P.y - 34, `-${drain} Blood Tithe`, '#d6336c');
      }
    }
    const noCd = sbFlags().noCooldowns;
    const trigMult = isTriggered && triggerOpts?.dmgMult ? triggerOpts.dmgMult : 1;
    const baseMultScale = (1 + (rk - 1) * 0.18) * (1 + ST.skillDmgPct / 100) * trigMult;
    if (!isTriggered) {
      P.skillCds[idx] = noCd ? 0 : (sk.cd * sup.cdMult) / Math.max(0.35, 1 + ST.cdr / 100);
    } else if (triggerOpts?.triggerLabel) {
      say(P.x, P.y - 34, `${triggerOpts.triggerLabel}: ${sk.name}!`, triggerOpts.triggerCol || sk.color || '#ffe066');
    }
    sfx('skill');
    if (ST.skillHealPct > 0) {
      const rHeal = (ST.maxLife * ST.skillHealPct) / 100;
      P.hp = Math.min(ST.maxLife, P.hp + rHeal);
    }
    if (ST.skillHasteBuff > 0) {
      P.skillHasteT = 3;
      ST = stats();
    }
    if (!isTriggered && boonRank('boon_spellblade') > 0) {
      P.echoCharges = 3;
    }

    const executeSkillCast = (echoMult: number, isEcho: boolean) => {
      if (!P || S.mode === 'dead') return;
      const multScale = baseMultScale * echoMult;
      const aoeScale = Math.max(0.45, 1 + (ST.aoePct + sup.aoePct) / 100);
      const aimAng = P.aimAngle !== undefined ? P.aimAngle : P.face > 0 ? 0 : Math.PI;
      const trCol = sk.color || weaponTrailColor();
      const extraProj = sup.extraProj || 0;
      if (mpClient.inRoom && !isEcho) {
        mpClient.emitCombatAction({
          zoneId: currentZoneId(),
          kind: 'skill',
          skillId: id,
          x: P.x,
          y: P.y - 10,
          ang: aimAng,
          color: trCol,
          aoe: aoeScale,
          count: 1 + extraProj,
          spread: 0.16,
          spd: 320
        });
      }
      const bonusPierce = sup.pierce || 0;
      const bonusChain = sup.chain || 0;

      if (id === 'cleave') {
        const rad = Math.round(56 * aoeScale);
        P.swing = 0.25;
        P.reach = rad;
        spawnSlash(P.x, P.y - 10, rad + 6, aimAng, '#f2c14e', 7, 0.25);
        spawnSlash(P.x, P.y - 10, rad - 6, aimAng, '#ffffff', 3, 0.18);
        burstParticles(P.x + Math.cos(aimAng) * 24, P.y - 10 + Math.sin(aimAng) * 24, 22, '#f2c14e', 70, 210, { altCol: trCol, size: 3 });
        addShake(3.6, 0.16);
        for (let c = 0; c < 3; c++) blast(P.x + Math.cos(aimAng) * 18, P.y - 10 + Math.sin(aimAng) * 18, rad, 0.85 * multScale, '#f2c14e', undefined, sup);
      } else if (id === 'volley') {
        const count = 5 + extraProj;
        const spreadStep = 0.14;
        burstParticles(P.x + Math.cos(aimAng) * 8, P.y - 11 + Math.sin(aimAng) * 8, 12, '#a8f288', 60, 150, { ang: aimAng, spread: 0.9, grav: 40 });
        for (let pi = 0; pi < count; pi++) {
          const off = (pi - (count - 1) / 2) * spreadStep;
          const a = aimAng + off;
          shots.push({
            x: P.x,
            y: P.y - 11,
            vx: Math.cos(a) * 375,
            vy: Math.sin(a) * 375,
            ang: a,
            mine: true,
            mult: 0.75 * multScale,
            t: 1.4,
            hits: [],
            pierce: 99,
            chainLeft: bonusChain,
            sup,
            col: trCol
          });
        }
      } else if (id === 'nova') {
        const rad = 75 * aoeScale;
        fx.push({ ring: [P.x, P.y - 10, rad], c: '#7fe0ff', t: 0.3, maxT: 0.3 });
        fx.push({ ring: [P.x, P.y - 10, rad * 0.65], c: '#ffffff', t: 0.2, maxT: 0.2 });
        burstParticles(P.x, P.y - 10, 32, '#7fe0ff', 90, 240, { grav: 40, size: 3.2, altCol: '#ffffff' });
        addShake(4.0, 0.18);
        foes.slice().forEach((f) => {
          if (Math.hypot(f.x - P.x, f.y - f.h / 2 - (P.y - 10)) < rad + f.w / 2) {
            if (!sup.physOnly) {
              f.st.chill = { t: 3, n: 3 };
              if (!isUnstoppableBoss(f)) f.st.freeze = { t: f.type === 'boss' ? 0.7 : 1.8 };
            }
            strike(f, 1.6 * multScale, true, false, sup);
          }
        });
      } else if (id === 'shield_bash') {
        const rad = 64 * aoeScale;
        const dashX = clamp(P.x + Math.cos(aimAng) * 46, 16, WW - 16);
        P.x = dashX;
        P.inv = Math.max(P.inv, 0.25);
        const armorScale = 1 + (ST.armor || 0) * 0.014;
        fx.push({ ring: [P.x + Math.cos(aimAng) * 16, P.y - 10, rad], c: '#8fb4ff', t: 0.26, maxT: 0.26 });
        burstParticles(P.x + Math.cos(aimAng) * 20, P.y - 10, 26, '#8fb4ff', 70, 220, { altCol: '#ffffff', size: 3 });
        addShake(4.4, 0.2);
        foes.slice().forEach((f) => {
          if (Math.hypot(f.x - (P.x + Math.cos(aimAng) * 18), f.y - f.h / 2 - (P.y - 10)) < rad + f.w / 2) {
            if (f.type !== 'boss' && f.type !== 'dummy' && !isUnstoppableBoss(f)) {
              f.st.freeze = { t: Math.max(f.st.freeze?.t || 0, 1.3) };
              f.vx = (f.x >= P.x ? 1 : -1) * 160;
            }
            strike(f, 1.35 * armorScale * multScale, true, false, sup);
          }
        });
      } else if (id === 'warcry') {
        P.warcryT = 6;
        ST = stats();
        const rad = 75 * aoeScale;
        if (!isEcho) say(P.x, P.y - 28, 'WAR CRY!', '#ff9a47');
        fx.push({ ring: [P.x, P.y - 10, rad], c: '#ff9a47', t: 0.28, maxT: 0.28 });
        burstParticles(P.x, P.y - 10, 22, '#ff9a47', 65, 190, { grav: 60, altCol: '#ffe066', size: 3 });
        addShake(3.2, 0.15);
        foes.forEach((f) => {
          if (f.type !== 'dummy' && !isUnstoppableBoss(f) && Math.abs(f.x - P.x) < rad) f.vx = (f.x > P.x ? 1 : -1) * 185;
        });
      } else if (id === 'frost_lance') {
        const count = 1 + extraProj;
        for (let pi = 0; pi < count; pi++) {
          const off = count > 1 ? (pi - (count - 1) / 2) * 0.12 : 0;
          const a = aimAng + off;
          shots.push({
            x: P.x + Math.cos(a) * 8,
            y: P.y - 11 + Math.sin(a) * 8,
            vx: Math.cos(a) * 430,
            vy: Math.sin(a) * 430,
            ang: a,
            mine: true,
            mult: 1.45 * multScale,
            t: 1.4,
            hits: [],
            pierce: 2 + bonusPierce,
            chainLeft: bonusChain,
            shatterCold: true,
            sup,
            col: '#bdefff'
          });
        }
        burstParticles(P.x + Math.cos(aimAng) * 10, P.y - 11, 14, '#7fe0ff', 70, 180, { ang: aimAng, spread: 0.6, altCol: '#ffffff' });
      } else if (id === 'puncture') {
        const count = 1 + extraProj;
        for (let pi = 0; pi < count; pi++) {
          const off = count > 1 ? (pi - (count - 1) / 2) * 0.11 : 0;
          const a = aimAng + off;
          shots.push({
            x: P.x + Math.cos(a) * 6,
            y: P.y - 11 + Math.sin(a) * 6,
            vx: Math.cos(a) * 465,
            vy: Math.sin(a) * 465,
            ang: a,
            mine: true,
            mult: 1.55 * multScale,
            t: 1.6,
            hits: [],
            pierce: 1 + bonusPierce,
            chainLeft: bonusChain,
            distantBonus: 0.55,
            applyRend: true,
            sup,
            col: '#ff7a6b'
          });
        }
        burstParticles(P.x + Math.cos(aimAng) * 8, P.y - 11, 10, '#ff7a6b', 60, 160, { ang: aimAng, spread: 0.5 });
      } else if (id === 'dash') {
        const ox = P.x,
          oy = P.y;
        P.x = clamp(P.x + Math.cos(aimAng) * 115, 16, WW - 16);
        P.y = clamp(P.y + Math.sin(aimAng) * 75, 40, curFloor);
        P.vy = 0;
        P.inv = Math.max(P.inv, 0.42);
        P.open = 1.2;
        const rad = 54 * aoeScale;
        fx.push({ line: [ox, oy - 10, P.x, P.y - 10], c: '#d9a8ff', t: 0.24 });
        burstParticles(ox, oy - 10, 14, '#d9a8ff', 40, 130, { grav: 30, altCol: '#ffffff' });
        burstParticles(P.x, P.y - 10, 18, '#d9a8ff', 60, 180, { grav: 30, altCol: '#7fe0ff' });
        addShake(2.8, 0.12);
        blast((ox + P.x) / 2, (oy + P.y) / 2 - 10, rad, 1.8 * multScale, '#d9a8ff', undefined, sup);
      } else if (id === 'trap') {
        const tx = clamp(P.x + Math.cos(aimAng) * 48, 24, WW - 24);
        const rad = Math.round(58 * aoeScale);
        clouds.push({ x: tx, y: P.y, r: rad, t: 5.2, tick: 0, mult: 0.48 * multScale, wither: !sup.physOnly, sup });
        burstParticles(tx, P.y - 8, 18, '#8ee05a', 30, 120, { grav: -20, altCol: '#e056fd' });
        if (!isEcho) say(tx, P.y - 24, 'Venom Trap', '#8ee05a');
      } else if (id === 'meteor') {
        const aimX = P.x + Math.cos(aimAng) * 115,
          aimY = P.y - 10 + Math.sin(aimAng) * 115;
        const tgt = foes
          .filter((f) => !f.dead && f.born <= 0)
          .sort((a, b) => Math.hypot(a.x - aimX, a.y - aimY) - Math.hypot(b.x - aimX, b.y - aimY))[0];
        const mx = tgt ? tgt.x : clamp(aimX, 24, WW - 24),
          my = tgt ? tgt.y - tgt.h / 2 : clamp(aimY, 40, curFloor - 10);
        const mRad = 68 * aoeScale;
        fx.push({ line: [mx - 20, Math.max(0, my - 180), mx, my], c: '#ff7a3d', t: 0.26 });
        fx.push({ ring: [mx, my, mRad], c: '#ff7a3d', t: 0.34, maxT: 0.34 });
        fx.push({ ring: [mx, my, mRad * 0.55], c: '#ffe066', t: 0.24, maxT: 0.24 });
        burstParticles(mx, my, 36, '#ff7a3d', 80, 260, { grav: 210, size: 3.4, altCol: '#ffe066', life: 0.5 });
        addShake(5.4, 0.24);
        addHitStop(0.035);
        foes.slice().forEach((f) => {
          if (Math.hypot(f.x - mx, f.y - f.h / 2 - my) < mRad + f.w / 2) {
            if (!sup.physOnly) f.st.burn = { t: 4, d: ST.damage * 0.8 * multScale };
            strike(f, 2.75 * multScale, true, false, sup);
          }
        });
      } else if (id === 'earthshatter') {
        const dir = Math.cos(aimAng) >= 0 ? 1 : -1;
        const rad = 46 * aoeScale;
        spawnSlash(P.x, P.y - 10, 56, aimAng, '#ff9a47', 7, 0.22);
        addShake(4.8, 0.2);
        for (let si = 0; si < 3; si++) {
          const sx = clamp(P.x + dir * (42 + si * 54), 24, WW - 24);
          const sy = P.y - 8;
          delayedActions.push({
            t: si * 0.11,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              fx.push({ ring: [sx, sy, rad], c: '#ff9a47', t: 0.26, maxT: 0.26 });
              burstParticles(sx, sy, 18, '#ff9a47', 65, 210, { grav: 260, altCol: '#ffe066', size: 3.2 });
              addShake(3.2, 0.12);
              sfx('heavy_swing');
              blast(sx, sy, rad, 1.3 * multScale, '#ff9a47', undefined, sup);
            }
          });
        }
      } else if (id === 'siphon') {
        const rad = 88 * aoeScale;
        fx.push({ ring: [P.x, P.y - 10, rad], c: '#ff5d7a', t: 0.28, maxT: 0.28 });
        burstParticles(P.x, P.y - 10, 24, '#ff5d7a', 50, 175, { altCol: '#e056fd', size: 2.8 });
        let tot = 0;
        foes.slice().forEach((f) => {
          if (Math.hypot(f.x - P.x, f.y - f.h / 2 - (P.y - 10)) < rad + f.w / 2) {
            const res = strike(f, 1.7 * multScale, true, false, sup);
            if (res) tot += res.dealt;
          }
        });
        if (tot > 0) {
          const hAmt = Math.min(ST.maxLife * 0.45, tot * 0.25);
          P.hp = Math.min(ST.maxLife, P.hp + hAmt);
          say(P.x, P.y - 26, '+' + Math.round(hAmt), '#ff5d7a');
        }
      } else if (id === 'ricochet') {
        const count = 1 + extraProj;
        for (let pi = 0; pi < count; pi++) {
          const off = count > 1 ? (pi - (count - 1) / 2) * 0.14 : 0;
          const a = aimAng + off;
          shots.push({
            x: P.x + Math.cos(a) * 6,
            y: P.y - 11 + Math.sin(a) * 6,
            vx: Math.cos(a) * 410,
            vy: Math.sin(a) * 410,
            ang: a,
            mine: true,
            mult: 1.25 * multScale,
            t: 1.5,
            hits: [],
            pierce: bonusPierce,
            chainLeft: 4 + bonusChain,
            chainScale: 1.18,
            sup,
            col: '#ffe066'
          });
        }
        burstParticles(P.x + Math.cos(aimAng) * 8, P.y - 11, 14, '#ffe066', 65, 170, { ang: aimAng, spread: 0.7, altCol: '#ffffff' });
      } else if (id === 'blight_orb') {
        const count = 1 + extraProj;
        const rad = Math.round(42 * aoeScale);
        for (let pi = 0; pi < count; pi++) {
          const off = count > 1 ? (pi - (count - 1) / 2) * 0.2 : 0;
          const a = aimAng + off;
          shots.push({
            x: P.x + Math.cos(a) * 10,
            y: P.y - 12 + Math.sin(a) * 10,
            vx: Math.cos(a) * 112,
            vy: Math.sin(a) * 112,
            ang: a,
            mine: true,
            wave: true,
            orbPulse: true,
            orbTick: 0.05,
            orbRad: rad,
            mult: 0.62 * multScale,
            t: 2.8,
            hits: [],
            pierce: 99,
            sup,
            col: '#e056fd'
          });
        }
        burstParticles(P.x + Math.cos(aimAng) * 10, P.y - 12, 16, '#e056fd', 40, 140, { altCol: '#c98aff', grav: 10 });
      } else if (id === 'tempest') {
        const maxTargets = 5 + bonusChain;
        const list = foes.filter((f) => !f.dead && f.born <= 0 && Math.hypot(f.x - P.x, f.y - P.y) < 250).slice(0, maxTargets);
        list.forEach((f) => {
          fx.push({ line: [P.x, P.y - 14, f.x, f.y - f.h / 2], c: '#ffe066', t: 0.22 });
          fx.push({ ring: [f.x, f.y - f.h / 2, 24], c: '#d9a8ff', t: 0.18, maxT: 0.18 });
          if (!sup.physOnly) f.st.shock = { t: 3.5 };
          strike(f, 2.05 * multScale, true, false, sup);
        });
        addShake(3.6, 0.16);
      } else if (id === 'blade_flurry') {
        const reach = Math.round(52 * aoeScale);
        for (let fi = 0; fi < 5; fi++) {
          delayedActions.push({
            t: fi * 0.065,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              const aNow = P.aimAngle !== undefined ? P.aimAngle : P.face > 0 ? 0 : Math.PI;
              P.x = clamp(P.x + Math.cos(aNow) * 7, 16, WW - 16);
              P.swing = 0.12;
              spawnSlash(P.x, P.y - 10, reach, aNow + rnd(-0.22, 0.22), '#ff5d6c', 4, 0.14);
              sfx('swing');
              const tx = P.x + Math.cos(aNow) * (reach * 0.55);
              const ty = P.y - 10 + Math.sin(aNow) * (reach * 0.55);
              let gotCrit = false;
              foes.slice().forEach((f) => {
                if (!f.dead && Math.hypot(f.x - tx, f.y - f.h / 2 - ty) < reach * 0.65 + f.w / 2) {
                  const res = strike(f, 0.68 * multScale, true, false, sup);
                  if (res && res.crit) gotCrit = true;
                }
              });
              if (gotCrit && P.skillCds[idx] > 0) {
                P.skillCds[idx] = Math.max(0, P.skillCds[idx] - 0.65);
              }
            }
          });
        }
      } else if (id === 'rain_of_arrows') {
        const aimX = clamp(P.x + Math.cos(aimAng) * 125, 36, WW - 36);
        const aimY = clamp(P.y - 10 + Math.sin(aimAng) * 90, 60, curFloor);
        const spreadR = 66 * aoeScale;
        const arrows = 9 + extraProj * 2;
        fx.push({ ring: [aimX, aimY, spreadR], c: '#7fe0ff', t: 0.45, maxT: 0.45 });
        for (let ai = 0; ai < arrows; ai++) {
          delayedActions.push({
            t: ai * 0.045,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              const rx = clamp(aimX + rnd(-spreadR, spreadR), 18, WW - 18);
              const ry = aimY;
              fx.push({ line: [rx + rnd(-12, 12), Math.max(0, ry - 150), rx, ry], c: '#7fe0ff', t: 0.18 });
              burstParticles(rx, ry, 7, '#7fe0ff', 40, 125, { grav: 180, altCol: '#ffe066', size: 2.2 });
              blast(rx, ry, 28 * aoeScale, 0.62 * multScale, '#7fe0ff', undefined, sup);
            }
          });
        }
      } else if (id === 'hexblast') {
        const rad = 94 * aoeScale;
        fx.push({ ring: [P.x, P.y - 10, rad], c: '#e056fd', t: 0.34, maxT: 0.34 });
        fx.push({ ring: [P.x, P.y - 10, rad * 0.55], c: '#ffffff', t: 0.22, maxT: 0.22 });
        burstParticles(P.x, P.y - 10, 38, '#e056fd', 90, 260, { altCol: '#c98aff', size: 3.3 });
        addShake(4.8, 0.22);
        foes.slice().forEach((f) => {
          if (Math.hypot(f.x - P.x, f.y - f.h / 2 - (P.y - 10)) < rad + f.w / 2) {
            let ailCount = 0;
            if (has(f, 'burn')) ailCount++;
            if (has(f, 'chill') || has(f, 'freeze')) ailCount++;
            if (has(f, 'poison')) ailCount++;
            if (has(f, 'shock')) ailCount++;
            if (has(f, 'wither')) ailCount++;
            const bonus = 1 + ailCount * 0.55;
            if (ailCount > 0) say(f.x, f.y - f.h - 14, `HEX x${ailCount}!`, '#e056fd');
            strike(f, 1.15 * bonus * multScale, true, false, sup);
          }
        });
      } else if (id === 'cataclysm') {
        const dir = Math.cos(aimAng) >= 0 ? 1 : -1;
        P.x = clamp(P.x + dir * 72, 20, WW - 20);
        P.vy = -80;
        P.inv = Math.max(P.inv, 0.32);
        const rad = 84 * aoeScale;
        const strBonus = 1 + (ST.str || 0) * 0.012;
        spawnSlash(P.x, P.y - 12, rad, aimAng, '#ff6b3d', 9, 0.3);
        fx.push({ ring: [P.x, P.y - 6, rad], c: '#ff6b3d', t: 0.36, maxT: 0.36 });
        burstParticles(P.x, P.y - 8, 44, '#ff6b3d', 100, 280, { grav: 240, altCol: '#ffe066', size: 3.6 });
        addShake(6.4, 0.28);
        addHitStop(0.045);
        blast(P.x, P.y - 8, rad, 2.6 * strBonus * multScale, '#ff6b3d', undefined, sup);
        // Twin molten fissures outward
        [-1, 1].forEach((side) => {
          shots.push({
            x: P.x + side * 14,
            y: P.y - 8,
            vx: side * 240,
            vy: 0,
            ang: side > 0 ? 0 : Math.PI,
            mine: true,
            wave: true,
            mult: 1.2 * strBonus * multScale,
            t: 0.85,
            hits: [],
            pierce: 99,
            sup,
            col: '#ff7a3d'
          });
        });
      } else if (id === 'astral_barrage') {
        const count = 6 + extraProj;
        for (let ai = 0; ai < count; ai++) {
          delayedActions.push({
            t: ai * 0.045,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              const aNow = P.aimAngle !== undefined ? P.aimAngle : P.face > 0 ? 0 : Math.PI;
              const spread = (ai - (count - 1) / 2) * 0.055;
              const a = aNow + spread;
              sfx('shoot');
              shots.push({
                x: P.x + Math.cos(a) * 6,
                y: P.y - 11 + Math.sin(a) * 6,
                vx: Math.cos(a) * 440,
                vy: Math.sin(a) * 440,
                ang: a,
                mine: true,
                mult: 0.88 * multScale,
                t: 1.45,
                hits: [],
                pierce: 1 + bonusPierce,
                chainLeft: bonusChain,
                critDmgExtra: 75,
                critPulseChaos: 0.7 * multScale,
                sup,
                col: '#f368e0'
              });
            }
          });
        }
      } else if (id === 'void_singularity') {
        const sx = clamp(P.x + Math.cos(aimAng) * 115, 36, WW - 36);
        const sy = clamp(P.y - 16 + Math.sin(aimAng) * 85, 55, curFloor - 12);
        const rad = 96 * aoeScale;
        for (let pi = 0; pi < 3; pi++) {
          delayedActions.push({
            t: pi * 0.34,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              const pMult = (1.15 + pi * 0.45) * multScale;
              fx.push({ ring: [sx, sy, rad * (1 - pi * 0.1)], c: '#e056fd', t: 0.34, maxT: 0.34 });
              fx.push({ ring: [sx, sy, rad * 0.42], c: '#7fe0ff', t: 0.24, maxT: 0.24 });
              burstParticles(sx, sy, 28, '#e056fd', 55, 195, { altCol: '#c98aff', grav: 0, size: 3 });
              addShake(3.6 + pi * 1.1, 0.16);
              sfx('magic');
              foes.slice().forEach((f) => {
                if (f.dead || f.born > 0) return;
                const dDist = Math.hypot(f.x - sx, f.y - f.h / 2 - sy);
                if (dDist < rad + f.w / 2) {
                  // Gravity pull inward on non-bosses
                  if (f.type !== 'boss' && f.type !== 'dummy') {
                    f.x = clamp(f.x + (sx - f.x) * 0.42, 20, WW - 20);
                  }
                  if (!sup.physOnly) f.st.wither = { t: 4.5 };
                  strike(f, pMult, true, false, sup);
                }
              });
            }
          });
        }
      } else if (id === 'cyclone_slash') {
        const rad = Math.round(62 * aoeScale);
        for (let ci = 0; ci < 3; ci++) {
          delayedActions.push({
            t: ci * 0.14,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              const angSpin = ci * 2.1 + S.t * 8;
              spawnSlash(P.x, P.y - 10, rad, angSpin, '#ff9a47', 6, 0.18);
              spawnSlash(P.x, P.y - 10, rad - 8, angSpin + Math.PI, '#ffe066', 4, 0.16);
              sfx('swing');
              blast(P.x, P.y - 10, rad, 0.92 * multScale, '#ff9a47', undefined, sup);
            }
          });
        }
      } else if (id === 'searing_lance') {
        const count = 1 + extraProj;
        for (let pi = 0; pi < count; pi++) {
          const off = count > 1 ? (pi - (count - 1) / 2) * 0.1 : 0;
          const a = aimAng + off;
          shots.push({
            x: P.x + Math.cos(a) * 10,
            y: P.y - 12 + Math.sin(a) * 10,
            vx: Math.cos(a) * 510,
            vy: Math.sin(a) * 510,
            ang: a,
            mine: true,
            magic: true,
            mult: 1.78 * multScale,
            t: 1.35,
            hits: [],
            pierce: 99,
            chainLeft: bonusChain,
            forceBurn: !sup.physOnly,
            sup,
            col: '#ff6b3d'
          });
        }
        fx.push({ line: [P.x, P.y - 12, P.x + Math.cos(aimAng) * 140, P.y - 12 + Math.sin(aimAng) * 140], c: '#ffe066', t: 0.16 });
        burstParticles(P.x + Math.cos(aimAng) * 12, P.y - 12, 16, '#ff6b3d', 80, 210, { ang: aimAng, spread: 0.5, altCol: '#ffe066' });
        addShake(3.2, 0.14);
      } else if (id === 'frost_comet') {
        const aimX = clamp(P.x + Math.cos(aimAng) * 130, 32, WW - 32);
        const aimY = clamp(P.y - 10 + Math.sin(aimAng) * 90, 48, curFloor - 6);
        const rad = 76 * aoeScale;
        fx.push({ line: [aimX + 35, Math.max(0, aimY - 190), aimX, aimY], c: '#7fe0ff', t: 0.28 });
        fx.push({ ring: [aimX, aimY, rad], c: '#7fe0ff', t: 0.34, maxT: 0.34 });
        burstParticles(aimX, aimY, 22, '#7fe0ff', 75, 220, { grav: 160, altCol: '#ffffff', size: 3 });
        addShake(4.8, 0.2);
        foes.slice().forEach((f) => {
          if (!f.dead && f.born <= 0 && Math.hypot(f.x - aimX, f.y - f.h / 2 - aimY) < rad + f.w / 2) {
            if (!sup.physOnly) {
              f.st.chill = { t: 4, n: 3 };
              if (!isUnstoppableBoss(f)) f.st.freeze = { t: f.type === 'boss' ? 0.75 : 2.1 };
            }
            strike(f, 2.5 * multScale, true, false, sup);
          }
        });
        for (let si = 0; si < 6 + extraProj; si++) {
          const sa = (si * Math.PI * 2) / (6 + extraProj);
          shots.push({
            x: aimX,
            y: aimY,
            vx: Math.cos(sa) * 320,
            vy: Math.sin(sa) * 320,
            ang: sa,
            mine: true,
            magic: true,
            smallMagic: true,
            mult: 0.72 * multScale,
            t: 0.9,
            hits: [],
            pierce: 1 + bonusPierce,
            chainLeft: bonusChain,
            sup,
            col: '#bdefff'
          });
        }
      } else if (id === 'venom_barrage') {
        const count = 7 + extraProj * 2;
        for (let pi = 0; pi < count; pi++) {
          const off = (pi - (count - 1) / 2) * 0.13;
          const a = aimAng + off;
          shots.push({
            x: P.x + Math.cos(a) * 6,
            y: P.y - 11 + Math.sin(a) * 6,
            vx: Math.cos(a) * 395,
            vy: Math.sin(a) * 395,
            ang: a,
            mine: true,
            mult: 0.78 * multScale,
            t: 1.4,
            hits: [],
            pierce: 1 + bonusPierce,
            chainLeft: bonusChain,
            forcePoison: !sup.physOnly,
            sup,
            col: '#8ee05a'
          });
        }
        burstParticles(P.x + Math.cos(aimAng) * 10, P.y - 11, 16, '#8ee05a', 60, 170, { ang: aimAng, spread: 1.0, altCol: '#e056fd' });
      } else if (id === 'aegis_bastion') {
        P.aegisT = 5.5;
        markStatsDirty();
        const rad = 74 * aoeScale;
        const armorScale = 1 + (ST.armor || 0) * 0.015;
        fx.push({ ring: [P.x, P.y - 10, rad], c: '#ffe066', t: 0.34, maxT: 0.34 });
        burstParticles(P.x, P.y - 10, 20, '#ffe066', 60, 190, { altCol: '#8fb4ff', size: 3 });
        addShake(4.2, 0.18);
        if (!isEcho) say(P.x, P.y - 30, 'AEGIS BASTION!', '#ffe066');
        blast(P.x, P.y - 10, rad, 1.55 * armorScale * multScale, '#ffe066', undefined, sup);
      } else if (id === 'solar_beam') {
        const len = Math.round(240 * aoeScale);
        const ex = clamp(P.x + Math.cos(aimAng) * len, 12, WW - 12);
        const ey = clamp(P.y - 12 + Math.sin(aimAng) * len, 16, curFloor);
        fx.push({ line: [P.x, P.y - 12, ex, ey], c: '#ffe066', t: 0.35 });
        fx.push({ ring: [ex, ey, 38 * aoeScale], c: '#ff9a47', t: 0.3, maxT: 0.3 });
        addShake(4.6, 0.2);
        for (let bi = 0; bi < 3; bi++) {
          delayedActions.push({
            t: bi * 0.12,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              const bx2 = clamp(P.x + Math.cos(aimAng) * len, 12, WW - 12);
              const by2 = clamp(P.y - 12 + Math.sin(aimAng) * len, 16, curFloor);
              fx.push({ line: [P.x, P.y - 12, bx2, by2], c: bi === 2 ? '#ffffff' : '#ffe066', t: 0.18 });
              foes.slice().forEach((f) => {
                if (f.dead || f.born > 0) return;
                const vx = bx2 - P.x, vy = by2 - (P.y - 12);
                const l2 = Math.max(1, vx * vx + vy * vy);
                const proj = clamp(((f.x - P.x) * vx + (f.y - f.h / 2 - (P.y - 12)) * vy) / l2, 0, 1);
                const px = P.x + proj * vx, py = P.y - 12 + proj * vy;
                if (Math.hypot(f.x - px, f.y - f.h / 2 - py) < 28 * aoeScale + f.w / 2) {
                  if (!sup.physOnly) {
                    f.st.burn = { t: 3.5, d: Math.max(f.st.burn?.d || 0, ST.damage * 0.55 * multScale) };
                    f.st.shock = { t: 3.0 };
                  }
                  strike(f, 1.15 * multScale, true, false, sup);
                }
              });
            }
          });
        }
      } else if (id === 'reaper_scythe') {
        const rad = Math.round(78 * aoeScale);
        spawnSlash(P.x, P.y - 10, rad, aimAng, '#e056fd', 8, 0.28);
        spawnSlash(P.x, P.y - 10, rad - 10, aimAng + 0.4, '#ff5d6c', 4, 0.22);
        fx.push({ ring: [P.x + Math.cos(aimAng) * 20, P.y - 10, rad * 0.85], c: '#e056fd', t: 0.26, maxT: 0.26 });
        addShake(5.0, 0.2);
        foes.slice().forEach((f) => {
          if (f.dead || f.born > 0) return;
          if (Math.hypot(f.x - (P.x + Math.cos(aimAng) * 24), f.y - f.h / 2 - (P.y - 10)) < rad + f.w / 2) {
            if (!sup.physOnly) f.st.wither = { t: 4.5 };
            const res = strike(f, 2.25 * multScale, true, false, sup);
            if (res && f.hp > 0 && f.type !== 'dummy' && f.hp / Math.max(1, f.max) <= (f.type === 'boss' ? 0.1 : 0.22)) {
              f.hp = 0;
              say(f.x, f.y - f.h - 14, 'REAPED!', '#e056fd');
              kill(f);
            }
          }
        });
      } else if (id === 'frost_shot') {
        const count = 1 + (sup.extraProj || 0);
        for (let i = 0; i < count; i++) {
          const sp = count === 1 ? 0 : (i - (count - 1) / 2) * 0.12;
          const a = aimAng + sp;
          shots.push({
            from: 'p',
            x: P.x,
            y: P.y - 10,
            vx: Math.cos(a) * 320,
            vy: Math.sin(a) * 320,
            m: 1.35 * multScale,
            c: '#7fe0ff',
            pierce: 1 + (sup.pierce || 0),
            chain: sup.chain || 0,
            sup,
            coldCone: true,
            r: Math.round(42 * aoeScale),
            life: 1.2,
            hit: []
          });
        }
        sfx('cold');
      } else if (id === 'chain_frost') {
        const count = 3 + (sup.extraProj || 0);
        for (let i = 0; i < count; i++) {
          const a = aimAng + (i - (count - 1) / 2) * 0.18;
          shots.push({
            from: 'p',
            x: P.x,
            y: P.y - 10,
            vx: Math.cos(a) * 290,
            vy: Math.sin(a) * 290,
            m: 0.85 * multScale,
            c: '#bdefff',
            pierce: sup.pierce || 0,
            chain: 2 + (sup.chain || 0),
            sup,
            life: 1.3,
            hit: []
          });
        }
        sfx('cold');
      } else if (id === 'molten_slam') {
        const rad = Math.round(58 * aoeScale);
        spawnSlash(P.x, P.y - 10, rad, aimAng, '#ff7a3d', 6, 0.24);
        fx.push({ ring: [P.x + Math.cos(aimAng) * 18, P.y - 10, rad], c: '#ff7a3d', t: 0.24, maxT: 0.24 });
        addShake(3.6, 0.16);
        foes.slice().forEach((f) => {
          if (f.dead || f.born > 0) return;
          if (Math.hypot(f.x - (P.x + Math.cos(aimAng) * 18), f.y - f.h / 2 - (P.y - 10)) < rad + f.w / 2) {
            strike(f, 1.45 * multScale, true, false, sup);
            if (!sup.physOnly) f.st.burn = { t: 4, dps: Math.max((f.st.burn && f.st.burn.dps) || 0, ST.damage * 0.55) };
          }
        });
        const orbs = 5 + (sup.extraProj || 0);
        for (let i = 0; i < orbs; i++) {
          const ang = -Math.PI / 2 + (i - (orbs - 1) / 2) * 0.28 + rnd(-0.08, 0.08);
          shots.push({
            from: 'p',
            x: P.x + Math.cos(aimAng) * 16,
            y: P.y - 14,
            vx: Math.cos(ang) * 185 + Math.cos(aimAng) * 75,
            vy: Math.sin(ang) * 190 - 40,
            grav: 420,
            m: 0.65 * multScale,
            c: '#ff7a3d',
            boom: Math.round(28 * aoeScale),
            sup,
            life: 1.1,
            hit: []
          });
        }
        sfx('fire');
      } else if (id === 'blade_vortex') {
        const rad = Math.round(56 * aoeScale);
        for (let w = 0; w < 6; w++) {
          delayedActions.push({
            t: w * 0.12,
            fn: () => {
              spawnSlash(P.x, P.y - 10, rad, w * 1.1, '#eef0f7', 3, 0.14);
              foes.slice().forEach((f) => {
                if (f.dead || f.born > 0) return;
                if (Math.hypot(f.x - P.x, f.y - f.h / 2 - (P.y - 10)) < rad + f.w / 2) {
                  strike(f, 0.58 * multScale, false, false, { ...sup, critChanceBonus: (sup.critChanceBonus || 0) + 25 });
                }
              });
            }
          });
        }
        sfx('slash');
      } else if (id === 'piercing_snipe') {
        const count = 1 + (sup.extraProj || 0);
        for (let i = 0; i < count; i++) {
          const a = aimAng + (count === 1 ? 0 : (i - (count - 1) / 2) * 0.07);
          shots.push({
            from: 'p',
            x: P.x,
            y: P.y - 10,
            vx: Math.cos(a) * 480,
            vy: Math.sin(a) * 480,
            m: 2.4 * multScale,
            c: '#ffe066',
            pierce: 99,
            chain: sup.chain || 0,
            sup: { ...sup, critDmgBonus: (sup.critDmgBonus || 0) + 45 },
            life: 1.1,
            hit: []
          });
        }
        addShake(3.2, 0.12);
        sfx('bow');
      } else if (id === 'arc_nova') {
        const count = 1 + (sup.extraProj || 0);
        for (let i = 0; i < count; i++) {
          const a = aimAng + (count === 1 ? 0 : (i - (count - 1) / 2) * 0.22);
          const bx0 = P.x + Math.cos(a) * 12;
          const by0 = P.y - 10 + Math.sin(a) * 12;
          for (let pulse = 0; pulse < 5; pulse++) {
            delayedActions.push({
              t: pulse * 0.22,
              fn: () => {
                const bx = bx0 + Math.cos(a) * (pulse * 38);
                const by = by0 + Math.sin(a) * (pulse * 38);
                const rad = Math.round(48 * aoeScale);
                fx.push({ ring: [bx, by, rad], c: '#ffe066', t: 0.2, maxT: 0.2 });
                foes.slice().forEach((f) => {
                  if (f.dead || f.born > 0) return;
                  if (Math.hypot(f.x - bx, f.y - f.h / 2 - by) < rad + f.w / 2) {
                    if (!sup.physOnly) f.st.shock = { t: 3.5 };
                    strike(f, 0.62 * multScale, true, false, sup);
                  }
                });
              }
            });
          }
        }
        sfx('light');
      } else if (id === 'titan_leap') {
        const tx = clamp(P.x + Math.cos(aimAng) * 120, 20, WW - 20);
        P.x = tx;
        P.vy = -120;
        const rad = Math.round(78 * aoeScale);
        fx.push({ ring: [P.x, P.y - 6, rad], c: '#ff9a47', t: 0.3, maxT: 0.3 });
        addShake(5.5, 0.22);
        foes.slice().forEach((f) => {
          if (f.dead || f.born > 0) return;
          if (Math.hypot(f.x - P.x, f.y - P.y) < rad + f.w / 2) {
            if (f.type !== 'boss' && !isUnstoppableBoss(f)) f.st.stun = { t: 1.4 };
            strike(f, 2.2 * multScale, true, false, sup);
          }
        });
        sfx('slam');
      } else if (id === 'splitting_steel') {
        const count = 1 + (sup.extraProj || 0);
        for (let i = 0; i < count; i++) {
          const a = aimAng + (count === 1 ? 0 : (i - (count - 1) / 2) * 0.14);
          shots.push({
            from: 'p',
            x: P.x,
            y: P.y - 10,
            vx: Math.cos(a) * 350,
            vy: Math.sin(a) * 350,
            m: 1.65 * multScale,
            c: '#cfd6eb',
            pierce: sup.pierce || 0,
            chain: 2 + (sup.chain || 0),
            boom: Math.round(44 * aoeScale),
            sup,
            life: 1.1,
            hit: []
          });
        }
        sfx('slash');
      } else if (id === 'plague_surge') {
        for (let w = 0; w < 4; w++) {
          delayedActions.push({
            t: w * 0.18,
            fn: () => {
              const wx = clamp(P.x + Math.cos(aimAng) * (44 + w * 46), 16, WW - 16);
              const wy = clamp(P.y - 10 + Math.sin(aimAng) * (w * 16), 24, curFloor);
              const rad = Math.round(52 * aoeScale);
              fx.push({ ring: [wx, wy, rad], c: '#a3e635', t: 0.26, maxT: 0.26 });
              foes.slice().forEach((f) => {
                if (f.dead || f.born > 0) return;
                if (Math.hypot(f.x - wx, f.y - f.h / 2 - wy) < rad + f.w / 2) {
                  if (!sup.physOnly) {
                    addPoisonStack(f, ST.damage * 0.65, 2, 4);
                    f.st.wither = { t: 4.5 };
                  }
                  strike(f, 1.05 * multScale, true, false, sup);
                }
              });
            }
          });
        }
        sfx('chaos');
      } else if (id === 'judgment_cleave') {
        const rad = Math.round(92 * aoeScale);
        spawnSlash(P.x, P.y - 12, rad, aimAng, '#ffe066', 9, 0.3);
        spawnSlash(P.x, P.y - 12, rad - 14, aimAng - 0.35, '#ff7a3d', 5, 0.26);
        fx.push({ ring: [P.x + Math.cos(aimAng) * 32, P.y - 10, rad], c: '#ffe066', t: 0.32, maxT: 0.32 });
        addShake(6.2, 0.24);
        foes.slice().forEach((f) => {
          if (f.dead || f.born > 0) return;
          if (Math.hypot(f.x - (P.x + Math.cos(aimAng) * 30), f.y - f.h / 2 - (P.y - 10)) < rad + f.w / 2) {
            if (!sup.physOnly) {
              f.st.burn = { t: 4.5, dps: Math.max((f.st.burn && f.st.burn.dps) || 0, ST.damage * 0.8) };
              f.st.shock = { t: 4.0 };
            }
            strike(f, 3.2 * multScale, true, false, sup);
          }
        });
        sfx('slam');
      } else if (id === 'eclipse_volley') {
        const count = 8 + (sup.extraProj || 0);
        for (let i = 0; i < count; i++) {
          const a = aimAng + (i - (count - 1) / 2) * 0.1;
          shots.push({
            from: 'p',
            x: P.x,
            y: P.y - 10,
            vx: Math.cos(a) * 370,
            vy: Math.sin(a) * 370,
            m: 0.92 * multScale,
            c: '#c98aff',
            pierce: 3 + (sup.pierce || 0),
            chain: sup.chain || 0,
            sup: { ...sup, chillForce: true, witherForce: true },
            life: 1.35,
            hit: []
          });
        }
        sfx('bow');
      } else if (id === 'supernova') {
        const rad = Math.round(115 * aoeScale);
        fx.push({ ring: [P.x, P.y - 14, rad], c: '#ff9a47', t: 0.38, maxT: 0.38 });
        fx.push({ ring: [P.x, P.y - 14, rad * 0.72], c: '#7fe0ff', t: 0.32, maxT: 0.32 });
        fx.push({ ring: [P.x, P.y - 14, rad * 0.45], c: '#ffe066', t: 0.26, maxT: 0.26 });
        addShake(7.0, 0.28);
        foes.slice().forEach((f) => {
          if (f.dead || f.born > 0) return;
          if (Math.hypot(f.x - P.x, f.y - f.h / 2 - (P.y - 14)) < rad + f.w / 2) {
            if (!sup.physOnly) {
              f.st.burn = { t: 5, dps: Math.max((f.st.burn && f.st.burn.dps) || 0, ST.damage * 0.9) };
              f.st.chill = { t: 3.5, n: Math.min(3, ((f.st.chill && f.st.chill.n) || 0) + 2) };
              f.st.shock = { t: 4.5 };
            }
            strike(f, 3.6 * multScale, true, false, sup);
          }
        });
        sfx('light');
      } else if (id === 'summon_swarm') {
        // Summoner Active: Burst-summon spectral wasps seeking foes
        const count = 3 + extraProj;
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        for (let si = 0; si < count; si++) {
          const ang = aimAng + (si - (count - 1) / 2) * 0.25;
          shots.push({
            x: P.x + Math.cos(ang) * 10,
            y: P.y - 14 + Math.sin(ang) * 10,
            vx: Math.cos(ang) * 280,
            vy: Math.sin(ang) * 280,
            ang,
            mine: true,
            magic: true,
            mult: 0.78 * multScale * mScale,
            t: 1.5,
            hits: [],
            pierce: 1 + bonusPierce,
            chainLeft: bonusChain,
            sup,
            col: '#b99cff'
          });
        }
        fx.push({ ring: [P.x, P.y - 12, 34], c: '#b99cff', t: 0.24, maxT: 0.24 });
        sfx('skill');
      } else if (id === 'bone_lance') {
        // Summoner Active: Piercing bone spear from hero & minions
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        const count = 1 + extraProj;
        for (let bi = 0; bi < count; bi++) {
          const a = aimAng + (bi - (count - 1) / 2) * 0.12;
          shots.push({
            x: P.x,
            y: P.y - 12,
            vx: Math.cos(a) * 410,
            vy: Math.sin(a) * 410,
            ang: a,
            mine: true,
            mult: 1.45 * multScale * mScale,
            t: 1.35,
            hits: [],
            pierce: 3 + bonusPierce,
            chainLeft: bonusChain,
            sup,
            col: '#e8e4d8'
          });
        }
        sfx('bow');
      } else if (id === 'soul_offering') {
        // Summoner Active: Empower all minions with speed & life recovery + nova
        const rad = Math.round(74 * aoeScale);
        P.overdriveT = Math.max(P.overdriveT || 0, 4.5);
        minions.forEach((m) => {
          m.hp = m.maxHp;
          m.cd = 0;
          fx.push({ ring: [m.x, m.y - 10, 26], c: '#9bf2ea', t: 0.24, maxT: 0.24 });
        });
        fx.push({ ring: [P.x, P.y - 12, rad], c: '#9bf2ea', t: 0.3, maxT: 0.3 });
        blast(P.x, P.y - 12, rad, 1.15 * multScale * (1 + (ST.minionDmgPct || 0) / 100), '#9bf2ea', undefined, sup);
        markStatsDirty();
        sfx('skill');
      } else if (id === 'wraith_nova') {
        // Summoner Active: Every active minion + hero unleashes a ghostly chaos/cold nova!
        const rad = Math.round(62 * aoeScale);
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        const origins = [{ x: P.x, y: P.y - 10 }, ...minions.slice(0, 6).map((m) => ({ x: m.x, y: m.y - 10 }))];
        origins.forEach((o) => {
          fx.push({ ring: [o.x, o.y, rad], c: '#c084fc', t: 0.28, maxT: 0.28 });
          blast(o.x, o.y, rad, 0.95 * multScale * mScale, '#c084fc', undefined, sup);
        });
        sfx('chaos');
      } else if (id === 'cistern_command') {
        // Summoner Active: Teleport all minions to target area for a massive synchronized slam
        const tx = clamp(P.x + Math.cos(aimAng) * 95, 24, WW - 24);
        const ty = clamp(P.y + Math.sin(aimAng) * 40, 80, curFloor);
        const rad = Math.round(80 * aoeScale);
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        minions.forEach((m, mi) => {
          m.x = clamp(tx + (mi - minions.length / 2) * 14, 24, WW - 24);
          m.y = ty;
        });
        fx.push({ ring: [tx, ty - 10, rad], c: '#7fe0ff', t: 0.34, maxT: 0.34 });
        addShake(5.0, 0.22);
        blast(tx, ty - 10, rad, (1.5 + Math.min(2.0, minions.length * 0.28)) * multScale * mScale, '#7fe0ff', undefined, sup);
        sfx('slam');
      } else if (id === 'spirit_link') {
        // Summoner Active: Beams of spirit fire tether hero to all minions, damaging enemies crossed
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        minions.forEach((m) => {
          fx.push({ line: [P.x, P.y - 12, m.x, m.y - 10], c: '#ffe066', t: 0.32 });
          blast(m.x, m.y - 10, Math.round(48 * aoeScale), 1.35 * multScale * mScale, '#ffe066', undefined, sup);
        });
        if (!minions.length) blast(P.x, P.y - 12, Math.round(72 * aoeScale), 1.6 * multScale * mScale, '#ffe066', undefined, sup);
        sfx('light');
      } else if (id === 'grave_detonation') {
        // Summoner Active: Detonate necrotic energy around target / minions for massive chaos burst
        const rad = Math.round(92 * aoeScale);
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        const tx = clamp(P.x + Math.cos(aimAng) * 75, 28, WW - 28);
        fx.push({ ring: [tx, P.y - 12, rad], c: '#e056fd', t: 0.36, maxT: 0.36 });
        addShake(6.0, 0.24);
        foes.slice().forEach((f) => {
          if (!f.dead && f.born <= 0 && Math.hypot(f.x - tx, f.y - f.h / 2 - (P.y - 12)) < rad + f.w / 2) {
            if (!sup.physOnly) f.st.wither = { t: 5 };
            strike(f, 2.4 * multScale * mScale, true, false, sup);
          }
        });
        sfx('chaos');
      } else if (id === 'abyssal_choir') {
        // Summoner Tier-3 Capstone: Spectral Choir fires converging void bolts from hero & every minion
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        const shooters = [{ x: P.x, y: P.y - 14 }, ...minions.slice(0, 8).map((m) => ({ x: m.x, y: m.y - 12 }))];
        shooters.forEach((sh) => {
          const tg = foes.filter((f) => !f.dead && f.born <= 0).sort((a, b) => Math.hypot(a.x - sh.x, a.y - sh.y) - Math.hypot(b.x - sh.x, b.y - sh.y))[0];
          const a = tg ? Math.atan2(tg.y - tg.h / 2 - sh.y, tg.x - sh.x) : aimAng;
          shots.push({
            x: sh.x,
            y: sh.y,
            vx: Math.cos(a) * 355,
            vy: Math.sin(a) * 355,
            ang: a,
            mine: true,
            magic: true,
            mult: 1.55 * multScale * mScale,
            t: 1.5,
            hits: [],
            pierce: 2 + bonusPierce,
            chainLeft: 1 + bonusChain,
            sup,
            col: '#d9a8ff'
          });
        });
        fx.push({ ring: [P.x, P.y - 14, 90], c: '#d9a8ff', t: 0.35, maxT: 0.35 });
        sfx('chaos');
      } else if (id === 'convocation') {
        const rad = Math.round(62 * aoeScale);
        minions.forEach((m, mi) => {
          m.x = clamp(P.x + (mi - minions.length / 2) * 14, 24, WW - 24);
          m.y = P.y;
          m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * 0.38));
        });
        fx.push({ ring: [P.x, P.y - 12, rad], c: '#9bf2ea', t: 0.3, maxT: 0.3 });
        blast(P.x, P.y - 12, rad, 1.15 * multScale, '#9bf2ea', undefined, sup);
        say(P.x, P.y - 34, 'CONVOCATION!', '#9bf2ea');
        sfx('skill');
      } else if (id === 'bone_offering') {
        P.offeringT = Math.max(P.offeringT || 0, 6.0);
        P.evadeT = Math.max(P.evadeT || 0, 6.0);
        minions.forEach((m) => {
          m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * 0.25));
          fx.push({ ring: [m.x, m.y - 10, 20], c: '#e8eef5', t: 0.24, maxT: 0.24 });
        });
        fx.push({ ring: [P.x, P.y - 12, 48], c: '#e8eef5', t: 0.3, maxT: 0.3 });
        say(P.x, P.y - 34, 'BONE OFFERING!', '#e8eef5');
        sfx('skill');
      } else if (id === 'minion_detonate') {
        const rad = Math.round(58 * aoeScale);
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        const sources = minions.length > 0 ? minions : [{ x: P.x + Math.cos(aimAng) * 48, y: P.y }];
        sources.forEach((src) => {
          fx.push({ ring: [src.x, src.y - 10, rad], c: '#ff7a3d', t: 0.3, maxT: 0.3 });
          burstParticles(src.x, src.y - 10, 12, '#ff7a3d', 50, 150, { altCol: '#e056fd', size: 2.8 });
          foes.slice().forEach((f) => {
            if (!f.dead && f.born <= 0 && Math.hypot(f.x - src.x, f.y - f.h / 2 - (src.y - 10)) < rad + f.w / 2) {
              if (!sup.physOnly) {
                f.st.burn = { t: 3.5, d: ST.damage * 0.35 };
                f.st.wither = { t: 4.0 };
              }
              strike(f, 1.45 * multScale * mScale, true, false, sup);
            }
          });
        });
        addShake(4.8, 0.2);
        sfx('fire');
      } else if (id === 'spirit_chains') {
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        const targetsList = foes
          .filter((f) => !f.dead && f.born <= 0 && Math.hypot(f.x - P.x, f.y - P.y) < 250)
          .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))
          .slice(0, 5 + bonusChain);
        targetsList.forEach((f) => {
          fx.push({ line: [P.x, P.y - 14, f.x, f.y - f.h / 2], c: '#e056fd', t: 0.34 });
          if (!sup.physOnly) f.st.wither = { t: 5.5 };
          strike(f, 1.65 * multScale * mScale, true, false, sup);
        });
        sfx('chaos');
      } else if (id === 'spectral_legion') {
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        const dir = Math.cos(aimAng) >= 0 ? 1 : -1;
        for (let li = 0; li < 6; li++) {
          const a = (dir >= 0 ? 0 : Math.PI) + (li - 2.5) * 0.1;
          shots.push({
            x: P.x + dir * 8,
            y: P.y - 10 - (li % 3) * 6,
            vx: Math.cos(a) * 320,
            vy: Math.sin(a) * 320,
            ang: a,
            mine: true,
            magic: true,
            mult: 1.25 * multScale * mScale,
            t: 1.2,
            hits: [],
            pierce: 4 + bonusPierce,
            chainLeft: bonusChain,
            sup,
            col: '#7fe0ff'
          });
        }
        fx.push({ ring: [P.x, P.y - 12, 46], c: '#7fe0ff', t: 0.28, maxT: 0.28 });
        sfx('frost');
      } else if (id === 'sovereign_apotheosis') {
        const rad = Math.round(105 * aoeScale);
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        P.offeringT = Math.max(P.offeringT || 0, 7.0);
        minions.forEach((m) => {
          m.hp = m.maxHp;
          fx.push({ ring: [m.x, m.y - 10, 28], c: '#e056fd', t: 0.34, maxT: 0.34 });
        });
        addShake(6.5, 0.28);
        fx.push({ ring: [P.x, P.y - 14, rad], c: '#e056fd', t: 0.4, maxT: 0.4 });
        burstParticles(P.x, P.y - 14, 24, '#e056fd', 60, 210, { altCol: '#9bf2ea', size: 3 });
        blast(P.x, P.y - 14, rad, 3.2 * multScale * mScale, '#e056fd', undefined, sup);
        say(P.x, P.y - 38, 'HOLLOW APOTHEOSIS!', '#e056fd');
        sfx('chaos');
      } else if (id === 'seismic_slam') {
        const rad = Math.round(52 * aoeScale);
        addShake(5.5, 0.22);
        const dir = Math.cos(aimAng) >= 0 ? 1 : -1;
        for (let fi = 0; fi < 3; fi++) {
          const sx = clamp(P.x + dir * (38 + fi * 44), 22, WW - 22);
          delayedActions.push({
            t: fi * 0.1,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              fx.push({ ring: [sx, P.y - 6, rad], c: '#ff9a47', t: 0.28, maxT: 0.28 });
              burstParticles(sx, P.y - 6, 16, '#ff9a47', 65, 195, { altCol: '#ffe066', size: 3 });
              blast(sx, P.y - 8, rad, 1.55 * multScale, '#ff9a47', undefined, sup);
            }
          });
        }
      } else if (id === 'crimson_bladestorm') {
        const rad = Math.round(58 * aoeScale);
        const dir = Math.cos(aimAng) >= 0 ? 1 : -1;
        for (let w = 0; w < 4; w++) {
          const sx = clamp(P.x + dir * (22 + w * 32), 20, WW - 20);
          delayedActions.push({
            t: w * 0.14,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              spawnSlash(sx, P.y - 12, rad, w * 1.4, '#ff4d6d', 6, 0.2);
              fx.push({ ring: [sx, P.y - 12, rad], c: '#ff4d6d', t: 0.22, maxT: 0.22 });
              foes.slice().forEach((f) => {
                if (!f.dead && f.born <= 0 && Math.hypot(f.x - sx, f.y - f.h / 2 - (P.y - 12)) < rad + f.w / 2) {
                  if (!sup.physOnly) addPoisonStack(f, ST.damage * 0.18 * multScale, 1, 4.0);
                  strike(f, 0.95 * multScale, true, false, sup);
                }
              });
            }
          });
        }
      } else if (id === 'sunder_wave') {
        const rad = Math.round(62 * aoeScale);
        const dir = Math.cos(aimAng) >= 0 ? 1 : -1;
        addShake(5.0, 0.22);
        const hitList: any[] = [];
        for (let step = 0; step < 3; step++) {
          const sx = clamp(P.x + dir * (42 + step * 52), 22, WW - 22);
          fx.push({ ring: [sx, P.y - 8, rad * 0.85], c: '#ff7a3d', t: 0.28, maxT: 0.28 });
          foes.slice().forEach((f) => {
            if (!f.dead && f.born <= 0 && !hitList.includes(f) && Math.hypot(f.x - sx, f.y - f.h / 2 - (P.y - 8)) < rad + f.w / 2) {
              hitList.push(f);
              strike(f, 2.15 * multScale, true, false, sup);
              if (!f.dead) blast(f.x, f.y - f.h / 2, Math.round(44 * aoeScale), 0.72 * multScale, '#ff7a3d', f, sup);
            }
          });
        }
      } else if (id === 'riposte_aegis') {
        P.aegisT = Math.max(P.aegisT || 0, 2.5);
        ST = stats();
        const rad = Math.round(86 * aoeScale);
        const armBonus = 1 + (ST.armor || 0) * 0.015;
        fx.push({ ring: [P.x, P.y - 12, rad], c: '#ffe066', t: 0.34, maxT: 0.34 });
        burstParticles(P.x, P.y - 12, 28, '#ffe066', 80, 230, { altCol: '#ffffff', size: 3 });
        addShake(5.2, 0.2);
        blast(P.x, P.y - 12, rad, 2.4 * armBonus * multScale, '#ffe066', undefined, sup);
      } else if (id === 'shrapnel_barrage') {
        const count = 7 + extraProj;
        for (let pi = 0; pi < count; pi++) {
          const a = aimAng + (pi - (count - 1) / 2) * 0.09;
          shots.push({
            x: P.x,
            y: P.y - 11,
            vx: Math.cos(a) * 420,
            vy: Math.sin(a) * 420,
            ang: a,
            mine: true,
            mult: 0.78 * multScale,
            t: 0.85,
            hits: [],
            pierce: 1 + bonusPierce,
            chainLeft: bonusChain,
            sup,
            col: '#f2c14e'
          });
        }
        burstParticles(P.x + Math.cos(aimAng) * 10, P.y - 11, 14, '#f2c14e', 75, 190, { ang: aimAng, spread: 0.8 });
      } else if (id === 'venom_snare') {
        const tx = clamp(P.x + Math.cos(aimAng) * 95, 24, WW - 24);
        const ty = clamp(P.y - 12 + Math.sin(aimAng) * 40, 32, curFloor - 6);
        fx.push({ ring: [tx, ty, Math.round(52 * aoeScale)], c: '#54d17a', t: 0.32, maxT: 0.32 });
        const count = 6 + extraProj;
        for (let pi = 0; pi < count; pi++) {
          const a = (Math.PI * 2 * pi) / count;
          shots.push({
            x: tx,
            y: ty,
            vx: Math.cos(a) * 320,
            vy: Math.sin(a) * 320,
            ang: a,
            mine: true,
            mult: 1.1 * multScale,
            t: 1.1,
            hits: [],
            pierce: 2 + bonusPierce,
            chainLeft: bonusChain,
            sup,
            col: '#54d17a'
          });
        }
        foes.slice().forEach((f) => {
          if (!f.dead && f.born <= 0 && Math.hypot(f.x - tx, f.y - f.h / 2 - ty) < 62 * aoeScale) {
            if (!sup.physOnly) {
              addPoisonStack(f, ST.damage * 0.25 * multScale, 2, 5.0);
              f.st.chill = { t: 3.0, n: 2 };
            }
          }
        });
      } else if (id === 'phantom_volley') {
        const backX = clamp(P.x - Math.cos(aimAng) * 52, 18, WW - 18);
        const echoX = P.x;
        const echoY = P.y - 11;
        P.x = backX;
        P.inv = Math.max(P.inv, 0.32);
        const fireWave = () => {
          if (!P || S.mode === 'dead') return;
          const cnt = 5 + extraProj;
          for (let pi = 0; pi < cnt; pi++) {
            const a = aimAng + (pi - (cnt - 1) / 2) * 0.11;
            shots.push({
              x: echoX,
              y: echoY,
              vx: Math.cos(a) * 410,
              vy: Math.sin(a) * 410,
              ang: a,
              mine: true,
              mult: 1.05 * multScale,
              t: 1.35,
              hits: [],
              pierce: 3 + bonusPierce,
              chainLeft: bonusChain,
              shatterCold: true,
              sup,
              col: '#7fe0ff'
            });
          }
          fx.push({ ring: [echoX, echoY, 26], c: '#7fe0ff', t: 0.22, maxT: 0.22 });
        };
        fireWave();
        delayedActions.push({ t: 0.24, fn: fireWave });
      } else if (id === 'starfall_rain') {
        const count = 10 + extraProj;
        addShake(5.5, 0.28);
        for (let si = 0; si < count; si++) {
          const sx = clamp(P.x + Math.cos(aimAng) * 90 + rnd(-115, 115), 24, WW - 24);
          delayedActions.push({
            t: si * 0.06,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              fx.push({ line: [sx + 18, Math.max(8, P.y - 150), sx, P.y - 4], c: '#ffe066', t: 0.2 });
              fx.push({ ring: [sx, P.y - 6, Math.round(42 * aoeScale)], c: '#ff9a47', t: 0.26, maxT: 0.26 });
              foes.slice().forEach((f) => {
                if (!f.dead && f.born <= 0 && Math.hypot(f.x - sx, f.y - f.h / 2 - (P.y - 8)) < 46 * aoeScale + f.w / 2) {
                  if (!sup.physOnly) {
                    f.st.shock = { t: 3.5 };
                    f.st.burn = { t: 3.5, d: Math.max(f.st.burn?.d || 0, ST.damage * 0.45 * multScale) };
                  }
                  strike(f, 1.65 * multScale, true, false, sup);
                }
              });
            }
          });
        }
      } else if (id === 'frostblink_nova') {
        const rad = Math.round(62 * aoeScale);
        const startX = P.x;
        const startY = P.y - 10;
        const endX = clamp(P.x + Math.cos(aimAng) * 110, 20, WW - 20);
        const doColdNova = (nx: number, ny: number) => {
          fx.push({ ring: [nx, ny, rad], c: '#bdefff', t: 0.26, maxT: 0.26 });
          burstParticles(nx, ny, 16, '#bdefff', 60, 180, { altCol: '#ffffff', size: 2.5 });
          foes.slice().forEach((f) => {
            if (!f.dead && f.born <= 0 && Math.hypot(f.x - nx, f.y - f.h / 2 - ny) < rad + f.w / 2) {
              if (!sup.physOnly) f.st.chill = { t: 3.2, n: 2 };
              strike(f, 1.35 * multScale, true, false, sup);
            }
          });
        };
        doColdNova(startX, startY);
        P.x = endX;
        P.inv = Math.max(P.inv, 0.25);
        doColdNova(P.x, P.y - 10);
      } else if (id === 'stormbrand') {
        const bx = clamp(P.x + Math.cos(aimAng) * 85, 24, WW - 24);
        const by = P.y - 18;
        for (let pulse = 0; pulse < 4; pulse++) {
          delayedActions.push({
            t: pulse * 0.28,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              fx.push({ ring: [bx, by, Math.round(48 * aoeScale)], c: '#ffe066', t: 0.22, maxT: 0.22 });
              const tgts = foes
                .filter((f) => !f.dead && f.born <= 0 && Math.hypot(f.x - bx, f.y - f.h / 2 - by) < 165 * aoeScale)
                .slice(0, 4 + bonusChain);
              tgts.forEach((t) => {
                fx.push({ line: [bx, by, t.x, t.y - t.h / 2], c: '#ffe066', t: 0.16 });
                if (!sup.physOnly) t.st.shock = { t: 3.5 };
                strike(t, 1.05 * multScale, true, false, sup);
              });
            }
          });
        }
      } else if (id === 'prismatic_beam') {
        const beamLen = Math.round(280 * aoeScale);
        const ex = clamp(P.x + Math.cos(aimAng) * beamLen, 8, WW - 8);
        const ey = clamp(P.y - 12 + Math.sin(aimAng) * beamLen, 8, WH - 8);
        fx.push({ line: [P.x, P.y - 12, ex, ey], c: '#ff7a3d', t: 0.28 });
        fx.push({ line: [P.x, P.y - 10, ex, ey + 2], c: '#7fe0ff', t: 0.28 });
        fx.push({ line: [P.x, P.y - 14, ex, ey - 2], c: '#ffe066', t: 0.28 });
        addShake(4.2, 0.18);
        const dx = ex - P.x;
        const dy = ey - (P.y - 12);
        const lenSq = Math.max(1, dx * dx + dy * dy);
        foes.slice().forEach((f) => {
          if (f.dead || f.born > 0) return;
          const proj = clamp(((f.x - P.x) * dx + (f.y - f.h / 2 - (P.y - 12)) * dy) / lenSq, 0, 1);
          const cx = P.x + proj * dx;
          const cy = P.y - 12 + proj * dy;
          if (Math.hypot(f.x - cx, f.y - f.h / 2 - cy) < 28 * aoeScale + f.w / 2) {
            if (!sup.physOnly) {
              f.st.burn = { t: 3.5, d: Math.max(f.st.burn?.d || 0, ST.damage * 0.48 * multScale) };
              f.st.chill = { t: 3.0, n: 2 };
              f.st.shock = { t: 3.5 };
            }
            strike(f, 2.45 * multScale, true, false, sup);
          }
        });
      } else if (id === 'arcane_comet') {
        const tgt = foes
          .filter((f) => !f.dead && f.born <= 0)
          .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
        const tx = tgt ? tgt.x : clamp(P.x + Math.cos(aimAng) * 115, 30, WW - 30);
        const ty = tgt ? tgt.y - 8 : P.y - 8;
        const rad = Math.round(104 * aoeScale);
        fx.push({ line: [tx - 45, Math.max(6, ty - 180), tx, ty], c: '#7fe0ff', t: 0.35 });
        delayedActions.push({
          t: 0.18,
          fn: () => {
            if (!P || S.mode === 'dead') return;
            fx.push({ ring: [tx, ty, rad], c: '#7fe0ff', t: 0.42, maxT: 0.42 });
            fx.push({ ring: [tx, ty, rad * 0.65], c: '#ff7a3d', t: 0.32, maxT: 0.32 });
            burstParticles(tx, ty, 36, '#7fe0ff', 95, 260, { altCol: '#ff7a3d', size: 3.4 });
            addShake(6.5, 0.26);
            foes.slice().forEach((f) => {
              if (!f.dead && f.born <= 0 && Math.hypot(f.x - tx, f.y - f.h / 2 - ty) < rad + f.w / 2) {
                if (!sup.physOnly) {
                  f.st.burn = { t: 4.0, d: Math.max(f.st.burn?.d || 0, ST.damage * 0.65 * multScale) };
                  f.st.chill = { t: 3.5, n: 3 };
                }
                strike(f, 3.6 * multScale, true, false, sup);
              }
            });
          }
        });
      } else if (id === 'convocation_surge') {
        const rad = Math.round(52 * aoeScale);
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        if (!minions.length) rebuildPassiveMinions();
        minions.forEach((m, mi) => {
          m.x = clamp(P.x + (mi % 2 === 0 ? -1 : 1) * (16 + mi * 9), 18, WW - 18);
          m.y = P.y;
          m.respawnT = 0;
          m.hp = Math.min(m.maxHp, m.hp + Math.round(m.maxHp * 0.45));
          m.cd = Math.min(m.cd, 0.12);
          fx.push({ ring: [m.x, m.y - 10, 22], c: '#9bf2ea', t: 0.25, maxT: 0.25 });
        });
        P.skillHasteT = Math.max(P.skillHasteT || 0, 4.0);
        fx.push({ ring: [P.x, P.y - 10, rad], c: '#9bf2ea', t: 0.3, maxT: 0.3 });
        blast(P.x, P.y - 10, rad, 1.15 * multScale * mScale, '#9bf2ea', undefined, sup);
        say(P.x, P.y - 32, 'CONVOCATION SURGE!', '#9bf2ea');
      } else if (id === 'carrion_swarm') {
        const count = 7 + extraProj;
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        for (let pi = 0; pi < count; pi++) {
          const a = aimAng + (pi - (count - 1) / 2) * 0.22;
          shots.push({
            x: P.x,
            y: P.y - 12,
            vx: Math.cos(a) * 310,
            vy: Math.sin(a) * 310,
            ang: a,
            mine: true,
            homing: true,
            mult: 0.92 * multScale * mScale,
            t: 1.8,
            hits: [],
            pierce: 1 + bonusPierce,
            chainLeft: bonusChain,
            sup,
            col: '#c98aff'
          });
        }
        heal(ST.maxLife * 0.06);
      } else if (id === 'soul_offering') {
        const rad = Math.round(82 * aoeScale);
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        P.warcryT = Math.max(P.warcryT || 0, 6.0);
        P.soulTetherT = Math.max(P.soulTetherT || 0, 6.0);
        ST = stats();
        fx.push({ ring: [P.x, P.y - 12, rad], c: '#e056fd', t: 0.34, maxT: 0.34 });
        blast(P.x, P.y - 12, rad, 1.95 * multScale * mScale, '#e056fd', undefined, sup);
        minions.forEach((m) => {
          fx.push({ ring: [m.x, m.y - 10, 26], c: '#e056fd', t: 0.26, maxT: 0.26 });
        });
        say(P.x, P.y - 34, 'SOVEREIGN OFFERING!', '#e056fd');
      } else if (id === 'necrotic_pillar') {
        const mScale = 1 + (ST.minionDmgPct || 0) / 100;
        addShake(5.5, 0.24);
        for (let ob = 0; ob < 4; ob++) {
          const ox = clamp(P.x + (ob - 1.5) * 65, 24, WW - 24);
          const oy = P.y - 16;
          fx.push({ ring: [ox, oy, 32], c: '#9bf2ea', t: 0.4, maxT: 0.4 });
          delayedActions.push({
            t: 0.12 + ob * 0.12,
            fn: () => {
              if (!P || S.mode === 'dead') return;
              const tg = foes
                .filter((f) => !f.dead && f.born <= 0)
                .sort((a, b) => Math.hypot(a.x - ox, a.y - oy) - Math.hypot(b.x - ox, b.y - oy))[0];
              const a = tg ? Math.atan2(tg.y - tg.h / 2 - oy, tg.x - ox) : aimAng;
              shots.push({
                x: ox,
                y: oy,
                vx: Math.cos(a) * 380,
                vy: Math.sin(a) * 380,
                ang: a,
                mine: true,
                magic: true,
                mult: 1.5 * multScale * mScale,
                t: 1.6,
                hits: [],
                pierce: 2 + bonusPierce,
                chainLeft: 1 + bonusChain,
                sup,
                col: '#9bf2ea'
              });
              blast(ox, oy, Math.round(44 * aoeScale), 0.9 * multScale * mScale, '#c98aff', undefined, sup);
            }
          });
        }
      }
    };

    executeSkillCast(1, false);
    // Support Gems: Multistrike (Melee repeat) & Spell Echo (Delayed spell repeat)
    if (!isTriggered && sup.repeatMelee && sk.tags.includes('melee')) {
      delayedActions.push({
        t: 0.2,
        fn: () => executeSkillCast(0.62, true)
      });
    }
    if (!isTriggered && sup.spellEcho && sk.tags.includes('spell')) {
      delayedActions.push({
        t: 0.35,
        fn: () => executeSkillCast(0.62, true)
      });
    }
  }

  // Charge a Cast-On Essence Meta Gem meter (0 -> 100%) and auto-cast its slotted Skill Gem!
  let castOnRecurseGuard = false;
  function chargeCastOnMeter(metaId: CastOnGemId, baseGain: number) {
    if (castOnRecurseGuard || !hero || !P || S.mode === 'dead' || P.spectral) return;
    const cfg = hero.castOn && hero.castOn[metaId];
    if (!cfg || !cfg.active || !cfg.skillId || !SKILLS[cfg.skillId]) return;
    const def = CAST_ON_BY_ID[metaId];
    if (!def) return;
    P.metaMeters = P.metaMeters || { cast_on_crit: 0, cast_on_evade: 0, cast_on_ailment: 0 };
    P.metaCds = P.metaCds || { cast_on_crit: 0, cast_on_evade: 0, cast_on_ailment: 0 };
    if ((P.metaCds[metaId] || 0) > 0) return;

    // Aggregate linked Essence Support Gems on this Cast-On meta gem
    let energyPct = ST.triggerEnergyPct || 0;
    let dmgPct = ST.triggerDmgPct || 0;
    let doubleChance = 0;
    let aoeBonus = 0;
    let extraProj = 0;
    ((cfg.supports || []) as (string | null)[]).forEach((supId) => {
      if (!supId || !ESSENCE_SUPPORTS[supId] || !isEssenceSupportCompatible('cast_on', supId)) return;
      const m = ESSENCE_SUPPORTS[supId].mods;
      const rk = Math.max(1, Math.min(5, (hero.essenceSupports && hero.essenceSupports[supId]) || 1));
      const rkScale = 1 + (rk - 1) * 0.14;
      if (m.energyGainPct) energyPct += m.energyGainPct * rkScale;
      if (m.triggerDmgPct) dmgPct += m.triggerDmgPct * rkScale;
      if (m.doubleTriggerChance) doubleChance = Math.min(0.85, doubleChance + m.doubleTriggerChance * rkScale);
      if (m.triggerAoePct) aoeBonus += Math.round(m.triggerAoePct * rkScale);
      if (m.triggerExtraProj) extraProj += m.triggerExtraProj;
    });

    const gain = baseGain * Math.max(0.25, 1 + energyPct / 100);
    P.metaMeters[metaId] = Math.min(100, (P.metaMeters[metaId] || 0) + gain);
    if (P.metaMeters[metaId] >= 100) {
      P.metaMeters[metaId] = 0;
      P.metaCds[metaId] = def.internalCd;
      const trigMult = Math.max(0.5, 1 + dmgPct / 100);
      castOnRecurseGuard = true;
      try {
        useSkill(-1, {
          skillId: cfg.skillId,
          dmgMult: trigMult,
          aoeBonus,
          extraProj,
          triggerLabel: `${def.icon} ${def.shortName}`,
          triggerCol: def.color
        });
      } finally {
        castOnRecurseGuard = false;
      }
      if (doubleChance > 0 && Math.random() < doubleChance) {
        const echoSid = cfg.skillId;
        delayedActions.push({
          t: 0.22,
          fn: () => {
            if (!P || S.mode === 'dead') return;
            castOnRecurseGuard = true;
            try {
              useSkill(-1, {
                skillId: echoSid,
                dmgMult: trigMult * 0.72,
                aoeBonus,
                extraProj,
                triggerLabel: `${def.icon} ${def.shortName} ECHO`,
                triggerCol: def.color
              });
            } finally {
              castOnRecurseGuard = false;
            }
          }
        });
      }
    }
  }

  /* ---------- enemies & bosses ---------- */
  function hpScale(d: number) {
    const al = areaLevel(d);
    const spike = ascendancySpikeMults(al);
    return (1 + (d - 1) * 0.72 + Math.pow(Math.max(0, d - 1), 1.54) * 0.42) * spike.hp;
  }
  function dmgScale(d: number) {
    const al = areaLevel(d);
    const spike = ascendancySpikeMults(al);
    return (1 + (d - 1) * 0.34 + Math.pow(Math.max(0, d - 1), 1.24) * 0.11) * spike.dmg;
  }
  function hasAffix(e: any, k: string) {
    return e && ((e.affixes && e.affixes.indexOf(k) >= 0) || e.res === k);
  }
  function hasEnemyMod(e: any, k: string) {
    return e && e.mods && e.mods.indexOf(k) >= 0;
  }
  function rollEnemyRarity(d: number): EnemyRarity {
    const gaunBonus = S.poiKind === 'gauntlet' ? 1.65 : S.poiKind === 'reliquary' ? 1.3 : 1;
    const rareCh = Math.min(0.11, (0.025 + d * 0.0042) * gaunBonus);
    const magicCh = Math.min(0.24, (0.09 + d * 0.011) * gaunBonus);
    const uncCh = Math.min(0.32, 0.17 + d * 0.012);
    const r = Math.random();
    if (r < rareCh) return 3;
    if (r < rareCh + magicCh) return 2;
    if (r < rareCh + magicCh + uncCh) return 1;
    return 0;
  }
  function spawnFoe(forcedType?: string, pos?: { x: number; y: number }, forcedRarity?: EnemyRarity, forcedAffixes?: string[], isPackExtra?: boolean) {
    const d = S.depth || 1;
    const al = areaLevel(d);
    const spike = ascendancySpikeMults(al);
    const regId = (S.region || regionForDepth(d).id) as RegionId;
    const regPool = REGION_ENEMIES[regId] || ['crypt_shambler', 'bone_acolyte', 'vault_gargoyle'];
    let typeId = forcedType || pick(regPool);
    if (typeId === 'flyer') typeId = REGIONS[regId]?.biome === 'forest' ? 'spore_wisp' : 'vault_gargoyle';
    if (typeId === 'walker') typeId = REGIONS[regId]?.biome === 'forest' ? 'thorn_stalker' : 'crypt_shambler';
    if (typeId === 'shooter') typeId = REGIONS[regId]?.biome === 'forest' ? 'canopy_archer' : 'bone_acolyte';
    const def = ENEMY_TYPES[typeId] || ENEMY_TYPES.crypt_shambler;

    const astS: ComputedAstrolabeStats | null = S.astStats || null;
    let rarity: EnemyRarity = forcedRarity !== undefined ? forcedRarity : rollEnemyRarity(d);
    if (forcedRarity === undefined && astS && astS.rareChanceMult > 1 && rarity < 3) {
      const promoteOdds = Math.min(0.45, (astS.rareChanceMult - 1) * 0.14);
      if (Math.random() < promoteOdds) rarity = 3;
    }
    const rMeta = ENEMY_RARITY_META[rarity];
    const affixPool = Object.keys(ENEMY_AFFIXES);
    const affixes: string[] = [];
    if (Array.isArray(forcedAffixes)) {
      forcedAffixes.forEach((af) => {
        if (ENEMY_AFFIXES[af] && affixes.indexOf(af) < 0) affixes.push(af);
      });
    }
    const targetAffixes = Math.max(rMeta.affixCount, affixes.length);
    while (affixes.length < targetAffixes && affixPool.length > 0) {
      const pickAf = pick(affixPool);
      if (affixes.indexOf(pickAf) < 0) affixes.push(pickAf);
    }

    // Enemy Draft Modifiers & Cursed Options scaling with Area Level, Ascendancy Spike Tier, Map Mods, Astrolabes & Endless Spire
    const mMod = activeMapModStats();
    const efStats = activeEndlessStats();
    const mods = rollEnemyModifiers(
      al,
      rarity,
      spike.tier + mMod.extraEnemyMods + (astS ? astS.extraEnemyMods : 0) + (efStats ? Math.floor(efStats.floor / 10) : 0)
    );
    let modHpMult = mMod.enemyHpMult * (astS ? astS.enemyHpMult : 1) * (efStats ? efStats.hpMult : 1);
    let modDmgMult = mMod.enemyDmgMult * (astS ? astS.enemyDmgMult : 1) * (efStats ? efStats.dmgMult : 1);
    let modSpdMult = spike.spd * mMod.enemySpdMult * (astS ? astS.enemySpdMult : 1) * (efStats ? efStats.spdMult : 1);
    let elem: ElementType = def.elem || 'phys';
    let elemRatio = def.elemRatio || 0;
    mods.forEach((mid) => {
      const md = ENEMY_MODIFIERS[mid];
      if (!md) return;
      if (md.hpMult) modHpMult *= md.hpMult;
      if (md.dmgMult) modDmgMult *= md.dmgMult;
      if (md.spdMult) modSpdMult *= md.spdMult;
      if (md.elem && elem === 'phys') {
        elem = md.elem;
        elemRatio = Math.max(elemRatio, 0.7);
      }
    });
    if (affixes.indexOf('blazing') >= 0 && elem === 'phys') {
      elem = 'fire';
      elemRatio = Math.max(elemRatio, 0.6);
    } else if (affixes.indexOf('frostbound') >= 0 && elem === 'phys') {
      elem = 'cold';
      elemRatio = Math.max(elemRatio, 0.6);
    } else if (affixes.indexOf('stormforged') >= 0 && elem === 'phys') {
      elem = 'light';
      elemRatio = Math.max(elemRatio, 0.6);
    } else if (affixes.indexOf('voidtouched') >= 0 && elem === 'phys') {
      elem = 'void';
      elemRatio = Math.max(elemRatio, 0.6);
    } else if (affixes.indexOf('chaotic') >= 0 && elem === 'phys') {
      elem = 'chaos';
      elemRatio = Math.max(elemRatio, 0.72);
    }

    let x = pos ? pos.x : P.x + (Math.random() < 0.5 ? -1 : 1) * rnd(150, 320);
    if (!pos && (x < 30 || x > WW - 30)) x = P.x * 2 - x;
    x = clamp(x, 26, WW - 26);
    let sy = pos ? pos.y : curFloor;
    if (!pos) {
      if (def.behavior === 'flyer' || def.behavior === 'valkyrie') sy = clamp(P.y + rnd(-130, 50), 70, curFloor - 34);
      else if (PLATS.length && Math.random() < 0.58) {
        const nearPlats = PLATS.filter((pl) => Math.abs(pl.y - P.y) < 190);
        const pl = nearPlats.length ? pick(nearPlats) : pick(PLATS);
        x = clamp(rnd(pl.x + 12, pl.x + pl.w - 12), 24, WW - 24);
        sy = pl.y;
      }
    } else if ((def.behavior === 'flyer' || def.behavior === 'valkyrie') && sy >= curFloor - 10) {
      sy = clamp(curFloor - rnd(38, 120), 80, curFloor - 30);
    }

    const ew = Math.round((def.w + 2) * rMeta.scale);
    const eh = Math.round(def.h * rMeta.scale);
    const isFlyerType = def.behavior === 'flyer' || def.behavior === 'valkyrie';
    const clearPos = nudgeClearOfSolids(x, sy, ew / 2 + 2, eh, { flyer: isFlyerType });
    x = clearPos.x;
    sy = clearPos.y;

    const mpPartyScale = 1 + Math.max(0, mpClient.playerCount - 1);
    const hp = def.hp * hpScale(d) * rMeta.hpMult * modHpMult * mpPartyScale;
    const dmg = def.dmg * dmgScale(d) * rMeta.dmgMult * modDmgMult;
    const displayName = rarity === 3 ? `${pick(RARE_EPITHETS)} ${def.name}` : def.name;
    const spiritShield = !!(hero && hero.soulUnlocked && al >= 25 && rarity >= 2 && Math.random() < (rarity === 3 ? 0.32 : 0.16));
    const e: any = {
      netId: `e_${++enemyNetSeq}`,
      type: def.behavior,
      role: def.role,
      defId: def.id,
      sprite: def.sprite,
      color: def.color,
      projColor: def.projColor || (elem !== 'phys' ? ELEM_META[elem].color : '#ff6b6b'),
      elem,
      elemRatio,
      armorBonus: def.armorBonus || 0,
      kbResist: def.kbResist || 0,
      spdMult: modSpdMult,
      name: spiritShield ? `Spiritbound ${displayName}` : displayName,
      spiritShield,
      rarity,
      affixes,
      mods,
      res: affixes[0] || null,
      x,
      y: sy,
      w: ew,
      h: eh,
      hp,
      max: hp,
      dmg,
      vx: 0,
      vy: 0,
      cd: rnd(0.6, 1.45),
      teleCd: rnd(2.2, 4),
      st: {},
      born: 0.6,
      wind: 0,
      dash: 0,
      aggro: false,
      homeX: x,
      patrolDir: Math.random() < 0.5 ? -1 : 1
    };
    foes.push(e);

    // Weak swarm types spawn in coordinated packs!
    if (!isPackExtra && def.packSize && def.packSize > 1 && foes.length < 15) {
      for (let pk = 1; pk < def.packSize; pk++) {
        spawnFoe(typeId, { x: clamp(x + (pk % 2 === 0 ? 1 : -1) * (16 + pk * 8), 26, WW - 26), y: sy }, 0, [], true);
      }
    }
  }
  const BOSSES: Record<string, any> = {
    gate: { name: 'GATEKEEPER', hp: 720, dmg: 28, w: 28, h: 38, spr: 'bastion', elem: 'phys', elemRatio: 0.25, color: '#9aa6c8', moves: ['charge', 'slam', 'volley'] },
    matron: { name: 'BROOD MATRON', hp: 620, dmg: 29, w: 36, h: 25, spr: 'flyer', elem: 'void', elemRatio: 0.75, color: '#8ee05a', moves: ['dive', 'brood', 'spray'] },
    warden: { name: 'BELL WARDEN', hp: 680, dmg: 29, w: 24, h: 40, spr: 'arcmage', elem: 'light', elemRatio: 0.85, color: '#ffe066', moves: ['pillars', 'ring', 'blink'] },
    elder: { name: 'BRIAR ELDER', hp: 700, dmg: 28, w: 28, h: 38, spr: 'colossus', elem: 'cold', elemRatio: 0.65, color: '#54d17a', moves: ['charge', 'pillars', 'spray'] }
  };
  function spawnBoss(forcedKind?: string) {
    const d = S.depth;
    const al = areaLevel(d);
    const spike = ascendancySpikeMults(al);
    const sb = S.secretBoss ? SECRET_BOSS_BY_ID[S.secretBoss] : null;
    const pb = S.pinnacleBoss ? PINNACLE_BOSS_BY_ID[S.pinnacleBoss] : null;
    const reg = REGIONS[(S.region || regionForDepth(d).id) as RegionId];
    let kind: string;
    let B: any;
    if (pb) {
      kind = pb.id;
      B = {
        name: pb.name,
        hp: pb.hp,
        dmg: pb.dmg,
        w: pb.w,
        h: pb.h,
        spr: pb.spr,
        elem: pb.elem,
        elemRatio: pb.elemRatio,
        color: pb.color,
        moves: pb.moves
      };
    } else if (sb) {
      kind = sb.id;
      B = {
        name: sb.name,
        hp: sb.hp,
        dmg: sb.dmg,
        w: sb.w,
        h: sb.h,
        spr: sb.spr,
        elem: sb.elem,
        elemRatio: sb.elem === 'phys' ? 0.25 : 0.85,
        color: sb.color,
        moves: sb.moves
      };
    } else if (forcedKind && BOSSES[forcedKind]) {
      kind = forcedKind;
      B = BOSSES[kind];
    } else {
      do {
        kind = pick(reg && reg.biome === 'forest' ? ['elder', 'matron', 'gate'] : ['gate', 'matron', 'warden']);
      } while (kind === S.lastBoss);
      const baseB = BOSSES[kind];
      B = reg && reg.bossName && !S.trial ? { ...baseB, name: reg.bossName.toUpperCase() } : baseB;
    }
    S.lastBoss = kind;
    const mMod = activeMapModStats();
    const efStats = activeEndlessStats();
    const astS: ComputedAstrolabeStats | null = S.astStats || null;
    const isEndlessWarden = !pb && !S.trial && !sb && !!(efStats && efStats.isBossFloor);
    const pTier = pb ? Math.max(1, S.pinnacleTier || 1) : 1;
    const pScale = pb ? pinnacleTierScaling(pTier) : null;
    const astHpMult = astS ? astS.enemyHpMult : 1;
    const astDmgMult = astS ? astS.enemyDmgMult : 1;
    const astSpdMult = astS ? astS.enemySpdMult : 1;
    const trialHpMult = pb
      ? 4.2 * pScale!.hpMult
      : S.trial
        ? 1.55 + S.trial * 0.14
        : sb
          ? 1.35
          : isEndlessWarden
            ? 1.45 * efStats!.hpMult
            : mMod.enemyHpMult * astHpMult;
    const trialDmgMult = pb
      ? 1.85 * pScale!.dmgMult
      : S.trial
        ? 1.24 + S.trial * 0.06
        : sb
          ? 1.15
          : isEndlessWarden
            ? 1.22 * efStats!.dmgMult
            : mMod.enemyDmgMult * astDmgMult;
    const mpPartyScale = 1 + Math.max(0, mpClient.playerCount - 1);
    const hp = B.hp * hpScale(d) * trialHpMult * mpPartyScale;
    if (!S.trial && !pb && !hasU('hungry')) P.hp = Math.min(ST.maxLife, P.hp + ST.maxLife * 0.3 * mMod.healMult);
    const bossRes = pb ? 'frenzied' : S.trial || sb || isEndlessWarden ? pick(['armored', 'warded', 'regen', 'frenzied']) : d >= 2 ? pick(['armored', 'warded', 'regen']) : null;
    const bossAffixes = pb ? ['frenzied', pb.elem === 'chaos' ? 'chaotic' : 'armored'] : bossRes ? [bossRes] : [];
    const bossMods = rollEnemyModifiers(pb ? pb.areaLvl + (pTier - 1) * 4 : al, 3, Math.max(spike.tier, pb ? Math.min(5, 2 + Math.floor(pTier / 2)) : sb ? 1 : 0) + mMod.extraEnemyMods);
    const bossCount = !pb && !S.trial && !sb && astS && astS.twinBoss ? 2 : 1;
    for (let bi = 0; bi < bossCount; bi++) {
      const twinHp = bossCount > 1 ? hp * 0.72 : hp;
      foes.push({
        netId: `e_${++enemyNetSeq}`,
        type: 'boss',
        kind,
        bossDef: pb
          ? { ...B, name: `${B.name} · TIER ${pTier}` }
          : isEndlessWarden
            ? { ...B, name: `SPIRE WARDEN · ${B.name} (F${efStats!.floor})` }
            : bossCount > 1
              ? { ...B, name: `${B.name} ${bi === 0 ? '(I)' : '(II)'}` }
              : B,
        secretBossId: sb ? sb.id : null,
        pinnacleBossId: pb ? pb.id : null,
        pinnacleTier: pb ? pTier : 0,
        isEndlessWarden,
        phase: 1,
        pinnacleDR: pb ? pScale!.innateDR : 0,
        maxSingleHit: pb ? twinHp * pScale!.maxSingleHitPct : 0,
        dpsSoftCapPct: pb ? pScale!.dpsSoftCapPct : 0,
        dpsWinT: 0,
        dpsWinDmg: 0,
        phaseInvuln: 0,
        aggro: true,
        spr: B.spr,
        sprite: B.spr,
        color: B.color || '#d9534f',
        elem: B.elem || 'phys',
        elemRatio: B.elemRatio || 0.35,
        projColor: ELEM_META[(B.elem || 'phys') as ElementType]?.color || '#ff6b6b',
        spdMult: (pb ? spike.spd * (1.06 + Math.min(0.28, (pTier - 1) * 0.025)) : spike.spd) * (isEndlessWarden ? efStats!.spdMult : mMod.enemySpdMult * astSpdMult),
        rarity: 3,
        affixes: bossAffixes,
        mods: bossMods,
        x: WW - 125 - bi * 65,
        y: B.spr === 'flyer' || B.spr === 'valkyrie' ? curFloor - 38 : curFloor,
        w: B.w,
        h: B.h,
        hp: twinHp,
        max: twinHp,
        dmg: B.dmg * dmgScale(d) * trialDmgMult,
        vx: 0,
        vy: 0,
        cd: pb ? 0.85 : S.trial || sb ? 1.15 : 1.7,
        st: {},
        born: pb ? 0 : 1,
        res: bossRes,
        wind: 0,
        act: null,
        dash: 0,
        rest: 0
      });
    }
    if (pb) {
      S.cinematic = {
        bossId: pb.id,
        tier: pTier,
        t: 3.4,
        max: 3.4,
        roared: false
      };
      sfx('seal_open');
      addShake(6, 0.38);
    }
    if (S.trial && S.trial !== 1 && S.trial !== 2 && S.trial !== 4) {
      for (let gIdx = 0; gIdx < 2; gIdx++) {
        spawnFoe(gIdx === 0 ? 'iron_bastion' : 'arc_channeler', { x: WW - 180 + gIdx * 60, y: curFloor }, 2);
      }
    }
  }

  /* ---------- combat ---------- */
  function say(x: number, y: number, s: string, c?: string, isDmg?: boolean) {
    if (isDmg && texts.length >= MAX_TEXTS - 6) {
      // Coalesce rapid damage popups into nearest recent damage popup of same color
      for (let i = texts.length - 1; i >= Math.max(0, texts.length - 8); i--) {
        const tx = texts[i];
        if (tx.isDmg && tx.c === (c || '#fff') && Math.hypot(tx.x - x, tx.y - y) < 26) {
          tx.s = s;
          tx.t = 0.55;
          return;
        }
      }
      texts.shift();
    } else if (texts.length >= MAX_TEXTS) {
      texts.shift();
    }
    texts.push({ x, y, s, c: c || '#fff', t: isDmg ? 0.58 : 0.78, isDmg: !!isDmg });
  }
  function addPoisonStack(e: any, addDps: number, addN = 1, dur = 4) {
    if (!Number.isFinite(addDps) || addDps <= 0) return;
    const v = e.st.poison || { n: 0, d: 0 };
    const maxDps = Math.max(20, (ST ? ST.damage : 25) * 4.5 * (1 + ((ST && ST.poisonPct) || 0) / 100));
    e.st.poison = {
      t: Math.max(v.t || 0, dur),
      n: Math.min(25, (v.n || 0) + addN),
      d: Math.min(maxDps, (v.d || 0) + addDps)
    };
  }
  function isUnstoppableBoss(e: any) {
    return !!(e && (e.pinnacleBossId || e.raidBossDef));
  }
  function hurt(e: any, amt: number, color?: string, fromNet?: boolean) {
    if (!e || e.dead) return;
    if (S.cinematic && S.cinematic.t > 0 && e.pinnacleBossId) return;
    if (!Number.isFinite(amt) || amt <= 0) return;
    const ohk = sbFlags().oneHitKill && e.type !== 'dummy';
    if (e.phaseInvuln > 0 && !ohk) {
      if (S.t - (e.lastWardTxt || 0) > 0.35) {
        e.lastWardTxt = S.t;
        say(e.x, e.y - e.h - 10, 'WARDED', '#ffe066', true);
      }
      return;
    }
    if (e.spiritShield && !ohk) {
      if (S.t - (e.lastWardTxt || 0) > 0.45) {
        e.lastWardTxt = S.t;
        say(e.x, e.y - e.h - 12, 'SPIRIT BARRIER! [R]+C', '#9bf2ea', true);
      }
      return;
    }
    let finalAmt = Math.min(1e12, amt);
    // Automatic Multiplayer Level Downscale: keep your gear, scale outgoing damage to match lower-level party members
    if (mpClient.inRoom && !fromNet && hero && hero.lvl > mpClient.minPlayerLvl && e.type !== 'dummy' && !ohk) {
      finalAmt *= computePartyDamageScale(hero.lvl, mpClient.minPlayerLvl, mpClient.playerCount);
    }
    if (!ohk) {
      if (e.pinnacleDR && e.pinnacleDR > 0) {
        finalAmt *= 1 - e.pinnacleDR;
      }
      if (e.maxSingleHit && e.maxSingleHit > 0) {
        finalAmt = Math.min(finalAmt, e.maxSingleHit);
      }
      // Pinnacle Adaptive DPS Ward scaled per tier so Tier 1 feels crisp while Tier 10+ demands sustained phases
      if (e.pinnacleBossId) {
        if (!e.dpsWinT || S.t - e.dpsWinT >= 1.0) {
          e.dpsWinT = S.t;
          e.dpsWinDmg = 0;
        }
        const softCap = e.max * (e.dpsSoftCapPct || 0.09);
        const room = Math.max(0, softCap - (e.dpsWinDmg || 0));
        if (finalAmt > room) {
          finalAmt = room + (finalAmt - room) * 0.22;
        }
        e.dpsWinDmg = (e.dpsWinDmg || 0) + finalAmt;
      }
    }
    if (!Number.isFinite(finalAmt) || finalAmt <= 0) return;
    if (isNetEnemyGuest() && e.netId && e.type !== 'dummy' && !fromNet) {
      // Guest reports hit to authoritative zone host and keeps enemy at >=1 HP until host confirms death
      e.hp = Math.max(1, e.hp - finalAmt);
      mpClient.emitCombatHit(currentZoneId(), e.netId, finalAmt, color === '#ffd23f', color);
    } else {
      e.hp -= finalAmt;
    }
    e.hitAt = S.t;
    // Trial 1 Mirror Boss splits into Ascendancy Path Fragments at 70% and 40% HP!
    if (e.isTrialMirror && !e.dead && e.hp > 0) {
      const hpPct = e.hp / Math.max(1, e.max);
      if ((e.splitStage || 0) === 0 && hpPct <= 0.7) {
        e.splitStage = 1;
        say(e.x, e.y - e.h - 18, 'MIRROR SPLITS · ASCENDANCY FRAGMENT!', '#9bf2ea');
        fx.push({ ring: [e.x, e.y - 16, 60], c: '#9bf2ea', t: 0.35, maxT: 0.35 });
        spawnFoe('arc_channeler', { x: clamp(e.x - 70, 50, WW - 50), y: curFloor }, 2);
      } else if (e.splitStage === 1 && hpPct <= 0.4) {
        e.splitStage = 2;
        say(e.x, e.y - e.h - 18, 'MIRROR FRACTURES · DUAL FRAGMENTS!', '#c084fc');
        fx.push({ ring: [e.x, e.y - 16, 75], c: '#c084fc', t: 0.35, maxT: 0.35 });
        spawnFoe('iron_bastion', { x: clamp(e.x - 80, 50, WW - 50), y: curFloor }, 2);
        spawnFoe('arc_channeler', { x: clamp(e.x + 80, 50, WW - 50), y: curFloor }, 2);
      }
    }
    if (e.type !== 'dummy' && e.type !== 'boss') {
      e.aggro = true;
      S.targetFoe = e;
      // Alert nearby packmates when hit
      for (let i = 0; i < foes.length; i++) {
        const ally = foes[i];
        if (ally !== e && !ally.dead && !ally.aggro && Math.hypot(ally.x - e.x, ally.y - e.y) < 125) {
          ally.aggro = true;
        }
      }
    }
    if (settings.showDmgNumbers || e.type === 'dummy') {
      // Coalesce rapid multi-hits on the same target within 0.11s to prevent popup flooding & lag
      if (e._dmgPopObj && e._dmgPopObj.t > 0 && S.t - (e._dmgPopAt || 0) < 0.11) {
        e._dmgPopSum = (e._dmgPopSum || 0) + finalAmt;
        e._dmgPopObj.s = formatNum(e._dmgPopSum);
        e._dmgPopObj.t = 0.56;
        if (color === '#ffd23f') e._dmgPopObj.c = color;
      } else {
        e._dmgPopSum = finalAmt;
        e._dmgPopAt = S.t;
        const pop = { x: e.x + rnd(-6, 6), y: e.y - e.h - 2, s: formatNum(finalAmt), c: color || '#fff', t: 0.56, isDmg: true };
        if (texts.length >= MAX_TEXTS) texts.shift();
        texts.push(pop);
        e._dmgPopObj = pop;
      }
    }
    if (e.type === 'dummy') {
      S.dps.push([S.t, finalAmt, e.group]);
      if (S.dps.length > 260) S.dps.splice(0, S.dps.length - 260);
      e.hp = 1e9;
    }
  }
  function has(e: any, k: string) {
    return e.st[k] && e.st[k].t > 0;
  }

  function strike(
    e: any,
    mult: number,
    chained?: boolean,
    isProj?: boolean,
    sup?: AggregatedSupportMods | null,
    extraCritDmg = 0
  ): { dealt: number; crit: boolean } | undefined {
    if (!e || e.dead || e.born > 0) return undefined;
    if (combatDepth >= MAX_COMBAT_DEPTH) return undefined;
    combatDepth++;
    try {
    const supDmgMult = sup ? sup.dmgMult : 1;
    const addedElemTotal = sup && !sup.physOnly ? (sup.addedFire + sup.addedCold + sup.addedLight + sup.addedChaos) : 0;
    const baseHit = sup && sup.physOnly ? ST.physDamage : ST.physDamage + ST.elemDamage;
    let d = baseHit * mult * supDmgMult * (1 + addedElemTotal) * rnd(0.9, 1.1);
    if (!Number.isFinite(d) || d <= 0) return undefined;
    P.shotCount = (P.shotCount || 0) + 1;
    const deadeyeCrit = ST.deadeye3rd && P.shotCount % 3 === 0;
    const effCritChance = ST.crit + (sup ? sup.critChanceBonus : 0);
    const crit = !hasU('dull') && !ST.noCrit && (Math.random() * 100 < effCritChance || P.open > 0 || deadeyeCrit);

    if (hero.cls === 'melee' && isMelee(ST.weapon)) d *= 1.25;
    if (isProj && ST.projPct) d *= 1 + ST.projPct / 100;
    if (has(e, 'shock')) d *= 1.2;
    if (has(e, 'wither')) d *= 1.18;
    const dist = Math.abs(e.x - P.x);
    if (ST.farPct) d *= 1 + (ST.farPct / 100) * Math.min(1, dist / 240);
    if (isProj && ST.pointBlank) {
      const pbMod = dist <= 65 ? 0.45 : Math.max(-0.25, 0.45 - ((dist - 65) / 160) * 0.7);
      d *= 1 + pbMod;
    }
    if (ST.airPct && !P.onGround) d *= 1 + ST.airPct / 100;
    if (ST.wExec && e.hp < e.max * 0.4) d *= 1 + ST.wExec / 100;
    if (ST.dmgVsPoisoned && has(e, 'poison')) d *= 1 + ST.dmgVsPoisoned / 100;
    if (ST.dmgVsChilled && (has(e, 'chill') || has(e, 'freeze'))) d *= 1 + ST.dmgVsChilled / 100;
    // Draft Synergy: Elemental Convergence multiplies damage per status on foe
    const convRk = boonRank('boon_elemental_conv');
    if (convRk > 0) {
      let stCnt = 0;
      if (has(e, 'burn')) stCnt++;
      if (has(e, 'chill') || has(e, 'freeze')) stCnt++;
      if (has(e, 'poison')) stCnt++;
      if (has(e, 'shock')) stCnt++;
      if (has(e, 'wither')) stCnt++;
      if (stCnt > 0) d *= 1 + stCnt * 0.14 * convRk;
    }
    // Cursed Decree: Hex of Perpetual Motion (+75%/rk moving or airborne)
    const kinHex = boonRank('curse_kinetic_hex');
    if (kinHex > 0 && (!P.onGround || Math.abs(P.vx || 0) > 18)) {
      d *= 1 + 0.75 * kinHex;
    }
    // Cursed Decree: Abyssal Acrobats (-25% grounded damage)
    const dreadVault = boonRank('curse_dread_vault');
    if (dreadVault > 0 && P.onGround) {
      d *= 0.75;
    }
    // Draft Boon: Runeblade Resonance Echo charges
    const sbRk = boonRank('boon_spellblade');
    let echoTrigger = false;
    if (!chained && sbRk > 0 && P.echoCharges > 0) {
      P.echoCharges--;
      d *= 1 + 0.3 * sbRk;
      echoTrigger = true;
    }
    if (hasU('last') && P.hp < ST.maxLife * 0.4) d *= 1.9;
    if (hasU('sky') && !P.onGround) d *= 1.45;
    if (hasU('spine')) d *= 0.75;
    if (hasU('siege')) d *= 1 + Math.min(0.45, dist / 350);

    if (hasU('shatter') && !has(e, 'freeze') && Math.random() < 0.35) {
      const k = has(e, 'chill') ? e.st.chill.n + 1 : 1;
      e.st.chill = { t: 2.5, n: k };
      if (k >= 3) {
        if (!isUnstoppableBoss(e)) e.st.freeze = { t: e.type === 'boss' ? 0.6 : 1.5 };
        e.st.chill.n = 0;
      }
    }
    if (hasU('shatter') && has(e, 'freeze')) d *= 3;

    if (crit) {
      const cBonus = ST.critDmg + (deadeyeCrit ? 50 : 0) + (sup ? sup.critDmgBonus : 0) + extraCritDmg;
      d *= 1 + cBonus / 100;
    }
    if (e.armorBonus > 0) d *= 1 - Math.min(0.55, e.armorBonus);
    if (hasAffix(e, 'armored') || hasEnemyMod(e, 'em_ironclad')) d = Math.max(d * 0.25, d - 9 * dmgScale(S.depth || 1) * 1.4);
    if (sbFlags().oneHitKill && e.type !== 'dummy') d = Math.max(d, e.hp + 9999);
    const beforeHp = e.hp;
    const hitCol = crit ? '#ffd23f' : sup && sup.addedChaos > 0 ? '#e056fd' : sup && sup.addedFire > 0 ? '#ff7a3d' : sup && sup.addedCold > 0 ? '#7fe0ff' : '#fff';
    hurt(e, d, hitCol);
    const dealt = Math.max(0, beforeHp - e.hp);
    sfx(crit ? 'crit' : 'hit');
    const hitX = e.x;
    const hitY = e.y - e.h / 2;
    const trCol = sup && sup.colors.length ? sup.colors[0] : weaponTrailColor();
    const hitAng = Math.atan2(hitY - (P.y - 10), hitX - P.x);
    if (crit) {
      fx.push({ star: [hitX, hitY, 16], c: '#ffe066', t: 0.16, maxT: 0.16 });
      fx.push({ ring: [hitX, hitY, 22], c: trCol, t: 0.18, maxT: 0.18 });
      burstParticles(hitX, hitY, 14, '#ffe066', 75, 210, { ang: hitAng, spread: 1.8, altCol: trCol, size: 3 });
      addShake(3.0, 0.12);
      if (!chained && !isUnstoppableBoss(e)) addHitStop(0.028);
      chargeCastOnMeter('cast_on_crit', chained ? 14 : 28);
    } else {
      burstParticles(hitX, hitY, 7, trCol, 45, 140, { ang: hitAng, spread: 1.5, altCol: '#ffffff', size: 2.2 });
      addShake(1.1, 0.06);
    }

    // Support Gem ailments, leech & Culling Strike
    if (sup) {
      if (!sup.physOnly) {
        if (sup.burnChance > 0 && Math.random() < sup.burnChance) {
          e.st.burn = { t: 3.5, d: Math.max(e.st.burn ? e.st.burn.d : 0, ST.damage * 0.42 * (1 + ST.burnPct / 100)) };
        }
        if (sup.chillForce) {
          const c = has(e, 'chill') ? e.st.chill.n + 1 : 1;
          e.st.chill = { t: 2.8, n: c };
          if (c >= 3) {
            if (!isUnstoppableBoss(e)) e.st.freeze = { t: e.type === 'boss' ? 0.6 : 1.5 };
            e.st.chill.n = 0;
          }
        }
        if (sup.shockChance > 0 && Math.random() < sup.shockChance) {
          e.st.shock = { t: 3.5 };
        }
        if (sup.witherForce) {
          e.st.wither = { t: 4.0 };
        }
      }
      if (sup.leechPct > 0 && dealt > 0) {
        const lh = Math.min(ST.maxLife * 0.12, dealt * sup.leechPct);
        P.hp = Math.min(ST.maxLife, P.hp + lh);
      }
      if (sup.cullThreshold > 0 && e.hp > 0 && e.type !== 'dummy') {
        const thresh = e.type === 'boss' ? 0.08 : sup.cullThreshold;
        if (e.hp / Math.max(1, e.max) <= thresh) {
          e.hp = 0;
          say(e.x, e.y - e.h - 14, 'CULLED!', '#ff5d6c');
          fx.push({ ring: [hitX, hitY, 28], c: '#ff5d6c', t: 0.22, maxT: 0.22 });
        }
      }
    }

    if (echoTrigger) {
      blast(e.x, e.y - e.h / 2, 48 * (1 + ST.aoePct / 100), 0.45 * sbRk, '#c98aff', e);
    }

    // Draft Boon: Prismatic Ward 4th-hit Tri-Elemental Nova
    const prisRk = boonRank('boon_prismatic');
    if (!chained && prisRk > 0) {
      P.hitCounter = (P.hitCounter || 0) + 1;
      if (P.hitCounter % 4 === 0) {
        blast(e.x, e.y - e.h / 2, 58, 0.5 * prisRk, '#ffe066', e);
        e.st.burn = { t: 2.5, d: ST.damage * 0.28 * prisRk };
        e.st.chill = { t: 2.2, n: Math.min(3, ((e.st.chill && e.st.chill.n) || 0) + 1) };
      }
    }

    // Cursed Decree: Crown of Entropy random Elemental Burst every hit
    const entRk = boonRank('curse_entropy_crown');
    if (!chained && entRk > 0) {
      const elCols = ['#ff7a3d', '#7fe0ff', '#ffe066', '#c98aff', '#e056fd'];
      const rc = pick(elCols);
      blast(e.x, e.y - e.h / 2, 52, 0.65 * entRk, rc, e);
    }

    // Draft Boon: Storm Conduit (On Crit -> Chain Lightning) & Sanguine Precision (On Crit -> Heal + Frenzy)
    if (!chained && crit) {
      const arcRk = boonRank('boon_arc_crit');
      if (arcRk > 0) {
        const tgts = foes.filter((f) => f !== e && !f.dead && f.born <= 0 && Math.hypot(f.x - e.x, f.y - e.y) < 170).slice(0, 1 + arcRk);
        tgts.forEach((o) => {
          fx.push({ line: [e.x, e.y - e.h / 2, o.x, o.y - o.h / 2], c: '#7fe0ff', t: 0.14 });
          hurt(o, ST.damage * 0.35 * arcRk * (1 + ST.elem / 100), '#7fe0ff');
          if (o.hp <= 0) kill(o);
        });
      }
      const sangRk = boonRank('boon_sanguine_crit');
      if (sangRk > 0) {
        P.hp = Math.min(ST.maxLife, P.hp + ST.maxLife * 0.015 * sangRk);
        const prevFr = P.frenzy || 0;
        P.frenzy = Math.min(9, prevFr + 1);
        P.frenzyT = 4;
        if (P.frenzy !== prevFr) markStatsDirty();
      }
    }

    if (ST.frenzyOnHit) {
      const prevFr = P.frenzy || 0;
      P.frenzy = Math.min(9, prevFr + 1);
      P.frenzyT = 4;
      if (P.frenzy !== prevFr) markStatsDirty();
    }
    if (hasU('world') && e.type !== 'boss' && e.type !== 'dummy' && !isUnstoppableBoss(e)) {
      e.st.freeze = { t: 0.4 };
      if (!chained) blast(e.x, e.y - e.h / 2, 46, 0.5, '#f2c14e', e);
    }

    const em = (1 + ST.elem / 100) * (hasAffix(e, 'warded') ? 0.25 : 1),
      R = ST.runes;
    function proc(k: string) {
      return (!sup || !sup.physOnly) && R[k] && Math.random() * 100 < 22 + R[k] * 10 + ST.proc;
    }
    let ailmentApplied = false;
    if (proc('fire') || proc('solar') || ((!sup || !sup.physOnly) && (hasU('pyre') || hasU('sunreaver') || hasU('wickbow')))) {
      e.st.burn = {
        t: 3.2,
        d: Math.max(e.st.burn ? e.st.burn.d : 0, ST.damage * 0.35 * ((R.fire || 0) + (R.solar || 0) || 1) * em * (1 + ST.burnPct / 100))
      };
      ailmentApplied = true;
    }
    if (proc('venom') || proc('blight') || ((!sup || !sup.physOnly) && (hasU('plague') || hasU('viper') || (ST.poisonChance && Math.random() * 100 < ST.poisonChance)))) {
      addPoisonStack(e, ST.damage * 0.09 * ((R.venom || 0) + (R.blight || 0) || 1) * em * (1 + ST.poisonPct / 100), 1, 4);
      ailmentApplied = true;
    }
    if (proc('chaos') || ((!sup || !sup.physOnly) && hasU('archivequill'))) {
      e.st.wither = { t: 4.5 };
      ailmentApplied = true;
    }
    if (proc('frost') || ((!sup || !sup.physOnly) && (hasU('eclipsefeather') || (ST.chillBonus && Math.random() * 100 < ST.chillBonus)))) {
      const c = has(e, 'chill') ? e.st.chill.n + 1 : 1;
      e.st.chill = { t: 2.5, n: c };
      ailmentApplied = true;
      if (c >= 3) {
        if (!isUnstoppableBoss(e)) e.st.freeze = { t: e.type === 'boss' ? 0.6 : 1.5 };
        e.st.chill.n = 0;
      }
    }
    if (ailmentApplied || (sup && !sup.physOnly && (sup.chillForce || sup.witherForce || sup.burnChance > 0 || sup.shockChance > 0))) {
      chargeCastOnMeter('cast_on_ailment', 18);
    }
    if (!chained && (proc('storm') || hasU('spine') || hasU('spark') || hasU('eclipsefeather') || hasU('lensblade') || (ST.overloadProc && Math.random() * 100 < ST.overloadProc))) {
      const o =
        foes.filter((f) => f !== e && !f.dead && Math.hypot(f.x - e.x, f.y - e.y) < 150)[0] ||
        (e.type === 'boss' || e.type === 'dummy' ? e : null);
      if (o) {
        fx.push({ line: [e.x, e.y - e.h / 2, o.x, o.y - o.h / 2 - (o === e ? 30 : 0)], c: hasU('lensblade') ? '#ffe066' : hasU('eclipsefeather') ? '#7fe0ff' : '#d9a8ff', t: 0.12 });
        const m = 0.55 * em * (R.storm || 1) * (R.frost && has(o, 'chill') ? 2 : 1) * (1 + ST.chainPct / 100);
        hurt(o, ST.damage * m, hasU('lensblade') ? '#ffe066' : '#d9a8ff');
        if (R.fire) o.st.burn = { t: 3, d: ST.damage * 0.35 * R.fire * em * (1 + ST.burnPct / 100) };
      }
    }
    if (!chained && crit && ST.burnCritBoom && has(e, 'burn')) blast(e.x, e.y - e.h / 2, 52 * (1 + ST.aoePct / 100), 1.2, '#ff7a3d', e);
    if (!chained && hasU('tomb')) blast(e.x, e.y - e.h / 2, 44, 0.45, '#cfd6eb', e);
    if (!chained && hasU('sunreaver')) blast(e.x, e.y - e.h / 2, 56 * (1 + ST.aoePct / 100), 0.65, '#ff7a3d', e);
    if (!chained && hasU('unmaking')) blast(e.x, e.y - e.h / 2, 48 * (1 + ST.aoePct / 100), 0.58, '#e056fd', e);
    if (!chained && hasU('cisterncleaver') && crit) blast(e.x, e.y - e.h / 2, 64 * (1 + ST.aoePct / 100), 0.85, '#7fe0ff', e);
    if (ST.leech) heal((d * ST.leech) / 100);
    if (e.hp <= 0) {
      kill(e);
      return { dealt, crit };
    }
    // Enemy Retaliatory Modifiers: Thorned / Cursed Thornstorm / Cursed Detonator
    if (!chained && (hasAffix(e, 'thorned') || hasEnemyMod(e, 'em_curse_retaliate')) && (e.thornCd || 0) <= 0 && e.type !== 'dummy') {
      e.thornCd = hasEnemyMod(e, 'em_curse_retaliate') ? 1.15 : 1.45;
      const tAng = Math.atan2(P.y - 10 - (e.y - e.h / 2), P.x - e.x);
      const isStorm = hasEnemyMod(e, 'em_curse_retaliate');
      (isStorm ? [-0.22, 0, 0.22] : [0]).forEach((off) => {
        shots.push({
          x: e.x,
          y: e.y - e.h / 2,
          vx: Math.cos(tAng + off) * 165,
          vy: Math.sin(tAng + off) * 165,
          dmg: e.dmg * 0.68,
          elem: isStorm ? 'light' : e.elem || 'phys',
          elemRatio: isStorm ? 0.9 : 0.4,
          t: 2.2,
          col: isStorm ? '#ffe066' : '#f2c14e',
          src: e
        });
      });
    }
    if (!chained && hasEnemyMod(e, 'em_curse_volatile') && (e.detCd || 0) <= 0 && e.type !== 'dummy') {
      e.detCd = 2.4;
      hazards.push({ x: clamp(P.x + rnd(-20, 20), 24, WW - 24), y: P.y, t: 0.9, dmg: e.dmg * 0.95, elem: 'fire', elemRatio: 0.95 });
    }
    if (!chained && ((hasU('echo') && Math.random() < 0.2) || (ST.doubleHitChance && Math.random() * 100 < ST.doubleHitChance)))
      strike(e, mult, true, isProj, sup, extraCritDmg);
    return { dealt, crit };
    } finally {
      combatDepth--;
    }
  }
  function heal(v: number) {
    P.hp = Math.min(ST.maxLife, P.hp + Math.min(v, ST.maxLife * 0.04) * activeMapModStats().healMult);
  }
  function dropPinnacleKey(x: number, y: number, favoredBossId?: string) {
    ensureCharShape(hero);
    const keyDef = favoredBossId && PINNACLE_KEY_BY_BOSS[favoredBossId] ? PINNACLE_KEY_BY_BOSS[favoredBossId] : PINNACLE_KEYS[pick(PINNACLE_KEY_IDS)];
    hero.pinnacleKeys[keyDef.id] = (hero.pinnacleKeys[keyDef.id] || 0) + 1;
    sfx('key_slot');
    fx.push({ ring: [x, y - 16, 48], c: keyDef.color, t: 0.45, maxT: 0.45 });
    burstParticles(x, y - 16, 26, keyDef.color, 50, 175, { grav: 110, altCol: '#ffe066', size: 3.2, life: 0.65 });
    say(x, y - 48, `PINNACLE KEY DROP! +1 ${keyDef.name}`, keyDef.color);
    persist();
  }
  function blast(x: number, y: number, r: number, mult: number, c: string, skip?: any, sup?: AggregatedSupportMods | null) {
    if (combatDepth >= MAX_COMBAT_DEPTH) return;
    if (fx.length < MAX_FX) fx.push({ ring: [x, y, r], c, t: 0.24, maxT: 0.24 });
    burstParticles(x, y, 10, c, 50, 170, { grav: 110, altCol: '#ffffff', size: 2.6 });
    foes.slice().forEach((f) => {
      if (f !== skip && !f.dead && Math.hypot(f.x - x, f.y - f.h / 2 - y) < r + f.w / 2) strike(f, mult, true, false, sup);
    });
  }

  function dropOnFloor(it: any, x: number, y?: number, bypassFilter = false) {
    if (!it) return;
    const fRes = bypassFilter ? { show: true, highlight: it.rar >= 4, reason: 'Boss' } : evaluateLootFilter(it, save.lootFilter, hero);
    if (!fRes.show) {
      S.filteredCount = (S.filteredCount || 0) + 1;
      return;
    }
    drops.push({
      x: clamp(x, 22, WW - 22),
      y: y !== undefined && y <= curFloor ? y : curFloor,
      item: it,
      highlight: fRes.highlight,
      reason: fRes.reason
    });
  }

  function grantAstrolabeDrop(
    x: number,
    y: number,
    opts?: string | { forceUnique?: string; tier?: number; region?: RegionId; forceRarity?: 0 | 2 | 3 | 4; labelPrefix?: string }
  ) {
    if (!hero) return;
    hero.astrolabes = hero.astrolabes || [];
    if (hero.astrolabes.length >= 48) return;
    const o = typeof opts === 'string' ? { forceUnique: opts } : opts || {};
    const ast = makeAstrolabe(hero.lvl || 80, hero.prestige || 0, {
      forceUnique: o.forceUnique,
      tier: o.tier || 1,
      region: o.region,
      forceRarity: o.forceRarity
    });
    hero.astrolabes.push(ast);
    const ts = mapTierScaling(ast.tier);
    const col = ast.rar === 4 ? '#ff9a47' : ast.tier >= 8 ? ts.color : ast.rar === 3 ? '#ffe066' : ast.rar === 2 ? '#7fa8ff' : '#60a5fa';
    const prefix = o.labelPrefix || '+ Astrolabe:';
    say(x, y - 48, `${prefix} ${ast.name} (${astrolabeDisplayLevel(ast)})`, col);
  }

  function kill(e: any) {
    if (e.dead || e.type === 'dummy') return;
    e.dead = true;
    if (e.isBossConstruct) {
      const cCol = e.color || '#ffe066';
      sfx('hit');
      addShake(4, 0.16);
      fx.push({ ring: [e.x, e.y - e.h / 2, 46], c: cCol, t: 0.3, maxT: 0.3 });
      burstParticles(e.x, e.y - e.h / 2, 22, cCol, 65, 190, { grav: 90, altCol: '#ffffff', size: 2.8 });
      say(e.x, e.y - e.h - 10, 'CONSTRUCT SHATTERED!', '#ffe066');
      if (e.constructOwner && !e.constructOwner.dead) {
        const backlash = Math.max(45, e.constructOwner.max * 0.025);
        hurt(e.constructOwner, backlash, '#ffe066');
        fx.push({ line: [e.x, e.y - e.h / 2, e.constructOwner.x, e.constructOwner.y - e.constructOwner.h / 2], c: '#ffe066', t: 0.28, maxT: 0.28 });
        say(e.constructOwner.x, e.constructOwner.y - e.constructOwner.h - 14, 'BACKLASH!', '#ffe066');
        if (e.constructOwner.hp <= 0) kill(e.constructOwner);
      }
      return;
    }
    const d = S.depth,
      bossFlag = e.type === 'boss',
      rar = e.rarity || 0;
    if (hasAffix(e, 'volatile') || hasEnemyMod(e, 'em_pyre_nova') || hasEnemyMod(e, 'em_curse_volatile') || (S.astStats && S.astStats.volatileCorpses)) {
      hazards.push({ x: e.x, y: Math.min(curFloor, e.y), t: 0.65, dmg: e.dmg * 1.28, elem: 'fire', elemRatio: 0.95 });
      fx.push({ ring: [e.x, e.y - e.h / 2, 36], c: '#ff7a3d', t: 0.24 });
    }
    // Draft Boon: Combustion Cascade (On Kill Fire Explosion scaling off enemy Max HP)
    const pyreKillRk = boonRank('boon_pyre_kill');
    if (pyreKillRk > 0) {
      const boomDmg = e.max * 0.18 * pyreKillRk;
      fx.push({ ring: [e.x, e.y - e.h / 2, 62], c: '#ff7a3d', t: 0.24 });
      foes.slice().forEach((f) => {
        if (f !== e && !f.dead && Math.hypot(f.x - e.x, f.y - e.y) < 68) {
          hurt(f, boomDmg, '#ff7a3d');
          f.st.burn = { t: 3, d: ST.damage * 0.4 * pyreKillRk };
          if (f.hp <= 0) kill(f);
        }
      });
    }
    // Draft Boon: Plague Catalyst (Poisoned foes burst into toxic cloud on death)
    const venRk = boonRank('boon_venom_bloom');
    if (venRk > 0 && has(e, 'poison')) {
      clouds.push({ x: e.x, y: e.y, r: 58, t: 4.5, tick: 0, mult: 0.45 * venRk });
      fx.push({ ring: [e.x, e.y - e.h / 2, 54], c: '#8ee05a', t: 0.22 });
    }
    // Draft Boon: Reaper Momentum (On Kill stackable attack & move speed)
    if (boonRank('boon_kill_tempo') > 0) {
      const prevRp = P.reaperStacks || 0;
      P.reaperStacks = Math.min(5, prevRp + 1);
      P.reaperT = 4.5;
      if (P.reaperStacks !== prevRp) markStatsDirty();
    }
    if ((hasU('pyre') || hasU('sunreaver')) && has(e, 'burn'))
      blast(e.x, e.y - e.h / 2, hasU('sunreaver') ? 68 : 50, hasU('sunreaver') ? 1.8 : 1, '#ff7a3d', e);
    if ((hasU('plague') || ST.spreadPoison) && has(e, 'poison'))
      foes.forEach((f) => {
        if (f !== e && !f.dead && Math.hypot(f.x - e.x, f.y - e.y) < 100) {
          const p = e.st.poison;
          addPoisonStack(f, p.d * 0.45, Math.min(6, p.n), 4);
        }
      });
    sfx('kill');
    spawnDeathBurst(e);
    const kCol = e.color || '#c9cde0';
    const kElemCol = e.elem && e.elem !== 'phys' ? ELEM_META[e.elem as ElementType]?.color || '#ffe066' : '#ffe066';
    fx.push({ ring: [e.x, e.y - e.h / 2, bossFlag ? 72 : 24], c: kElemCol, t: bossFlag ? 0.42 : 0.22, maxT: bossFlag ? 0.42 : 0.22 });
    burstParticles(e.x, e.y - e.h / 2, bossFlag ? 44 : rar >= 2 ? 22 : 12, kCol, 55, bossFlag ? 240 : 165, {
      grav: 320,
      size: bossFlag ? 4 : 3,
      life: bossFlag ? 0.72 : 0.44,
      altCol: kElemCol
    });
    burstParticles(e.x, e.y - e.h / 2, bossFlag ? 16 : 5, '#ffffff', 25, 95, { grav: -55, size: 2, life: 0.5 });
    addShake(bossFlag ? 7.5 : rar >= 2 ? 3.4 : 1.8, bossFlag ? 0.35 : 0.12);
    if (bossFlag) addHitStop(0.065);
    S.kills++;
    if (ST.onKill > 0) P.hp = Math.min(ST.maxLife, P.hp + ST.onKill);
    gainFlaskFill(bossFlag ? 45 : rar === 3 ? 25 : rar > 0 ? 12 : 7);
    const mMod = activeMapModStats();
    const efStats = activeEndlessStats();
    const astS: ComputedAstrolabeStats | null = S.astStats || null;
    const goldMult = 1 + (mMod.goldBonus + (astS ? astS.goldPct : 0) + (efStats ? efStats.floor * 4 : 0)) / 100;
    const xpModMult = 1 + (mMod.xpBonus + (astS ? astS.xpPct : 0) + (efStats ? efStats.floor * 4 : 0)) / 100;
    const rarGoldMult = bossFlag ? 1 : [1, 1.4, 2.2, 4.5][rar] || 1;
    const gGain = Math.round((bossFlag ? 24 + d * 14 : (ri(2, 5) + d * 1.5) * rarGoldMult) * (1 + ST.goldPct / 100) * goldMult);
    hero.gold = (hero.gold || 0) + gGain;
    say(e.x, e.y - e.h - 10, '+' + gGain + 'g', '#f2c14e');
    const xpMult = bossFlag ? 1 : [1, 1.5, 2.2, 4.0][rar] || 1;
    const xpGain = (bossFlag ? 95 + d * 40 : (11 + d * 5.5) * xpMult) * xpModMult;
    gainXp(xpGain);

    if (isNetEnemyHost() && e.netId) {
      mpClient.emitEnemyKilled({
        zoneId: currentZoneId(),
        enemyId: e.netId,
        x: Math.round(e.x),
        y: Math.round(e.y),
        boss: bossFlag,
        rarity: rar,
        col: kCol,
        elem: e.elem || 'phys',
        gold: gGain,
        xp: Math.round(xpGain),
        kills: S.kills,
        need: S.need,
        door: !!(S.door || S.kills >= S.need || bossFlag)
      });
    }

    // Campaign Essence Boss Kill -> Permanent +25 Base Essence (up to 100!)
    if (e.essenceBossDef) {
      const eb = e.essenceBossDef;
      hero.essenceBossesDefeated = hero.essenceBossesDefeated || {};
      if (!hero.essenceBossesDefeated[eb.id]) {
        hero.essenceBossesDefeated[eb.id] = true;
        hero.baseEssence = Math.min(100, (hero.baseEssence || 0) + eb.essenceReward);
        ST = stats();
        spawnLvlPulse('#b99cff');
        say(P.x, P.y - 68, `ESSENCE BOSS SLAIN! +${eb.essenceReward} Permanent Base Essence (${hero.baseEssence}/100)`, '#b99cff');
      }
      dropOnFloor(makeItem(d, { boss: true, minRarity: 3 }), e.x, e.y, true);
      persist();
    }

    if (bossFlag) {
      // Trial 2 Waves 1-3 -> Open next Burden Draft instead of ending Trial!
      if (S.trial === 2 && (S.trialWave || 1) < 4) {
        foes = [];
        shots = [];
        hazards = [];
        bossArenaObjs = [];
        const nextW = (S.trialWave || 1) + 1;
        say(P.x, P.y - 52, `Wave ${S.trialWave}/4 Cleared! Preparing next Burden...`, '#ffe066');
        setTimeout(() => {
          if (!destroyed && S.mode === 'run' && S.trial === 2) openTrial2BurdenDraft(nextW);
        }, 550);
        return;
      }
      // Trial 4 Boss Rush -> Cycle through all 4 Act Guardians + Final Ascendancy Sovereign!
      if (S.trial === 4 && (S.trialRushIdx || 0) < 4) {
        S.trialRushIdx = (S.trialRushIdx || 0) + 1;
        foes = [];
        shots = [];
        hazards = [];
        bossArenaObjs = [];
        const rushOrder = ['gate', 'matron', 'warden', 'elder', 'warden'];
        const nextKind = rushOrder[S.trialRushIdx] || 'warden';
        spawnBoss(nextKind);
        if (foes[0]) {
          const isFinal = S.trialRushIdx === 4;
          foes[0].hp *= isFinal ? 1.15 : 0.68;
          foes[0].max = foes[0].hp;
          foes[0].bossDef = {
            ...foes[0].bossDef,
            name: isFinal ? 'FINAL ASCENDANCY SOVEREIGN (5/5)' : `TRIAL IV (${S.trialRushIdx + 1}/5) · ${foes[0].bossDef.name}`
          };
          if (isFinal) foes[0].color = '#ff9a47';
        }
        say(P.x, P.y - 52, `Boss Rush ${S.trialRushIdx + 1}/5 Approaches!`, '#ff9a47');
        return;
      }
      S.done = true;
      S.trialBurdens = [];
      S.trialNoFlasks = false;
      hazards = [];
      bossArenaObjs = [];
      clouds = [];
      refillFlasks();
      hero.bossKills = (hero.bossKills || 0) + 1;
      const dropOriginX = clamp(e.x, 70, WW - 110);
      const efLootBonus = efStats ? Math.round((efStats.lootMult - 1) * 100) : 0;
      let count = 2 + (d > 2 ? 1 : 0) + (e.secretBossId ? 1 : 0);
      if (S.astrolabe && astS) {
        // Controlled Map Tier boss drops: T1 nerfed (2 items), T5 classic (3 items), T10 peak (4 items, +1 max if juiced)
        const extraFromJuice = astS.quantPct >= 70 && Math.random() < 0.55 ? 1 : 0;
        count = Math.min(5, astS.bossDropCount + extraFromJuice);
      } else {
        const bonusDrops = Math.floor((mMod.rarityBonus + efLootBonus) / 95);
        count = Math.min(5, count + Math.min(2, bonusDrops));
      }
      const bossMinRar =
        e.secretBossId || mMod.count >= 2 || (S.astrolabe && astS && astS.tier >= 5) ? 2 : undefined;
      for (let j = 0; j < count; j++) {
        dropOnFloor(
          makeItem(d, { boss: true, minRarity: bossMinRar }),
          dropOriginX + (j - 1) * 26,
          curFloor
        );
      }
      if (Math.random() < 0.7) dropOnFloor(makeFlask(d), dropOriginX + count * 22, curFloor);
      const astCraftScale = astS ? astS.lootQuantMult : 1;
      const craftMult = Math.max(0.55, (1 + mMod.craftBonus / 100 + Math.max(0, (astS?.quantPct || 0) / 180) + (astS?.mechanic === 'ash_gauntlet' ? 0.55 : 0)) * astCraftScale);
      const alCur = areaLevel(d);
      if (S.astrolabe) {
        const curTier = astrolabeTier(S.astrolabe);
        const nextTier = Math.min(MAX_MAP_TIER, curTier + 1);
        hero.bestMapTier = hero.bestMapTier || {};
        hero.bestMapTier[S.astrolabe.region] = Math.max(hero.bestMapTier[S.astrolabe.region] || 0, curTier);
        hero.maxMapTierCleared = Math.max(hero.maxMapTierCleared || 0, curTier);
        // Clearing a Map Boss guarantees a Higher-Tier Astrolabe drop (up to Tier 10)!
        grantAstrolabeDrop(dropOriginX, curFloor, {
          tier: nextTier,
          region: Math.random() < 0.55 ? S.astrolabe.region : undefined,
          labelPrefix: nextTier > curTier ? `TIER UP! +T${nextTier}` : `MAX TIER! +T10`
        });
        // Sustain roll for a same-tier Astrolabe
        if (Math.random() < 0.42) {
          grantAstrolabeDrop(dropOriginX + 26, curFloor - 14, { tier: curTier });
        }
      } else if (isEndgameUnlocked(hero) || alCur >= 80) {
        // Campaign / non-Astrolabe Lv 80+ boss starts you at Tier 1 (rarely T2 if already deep into tiers)
        const starterTier = (hero.maxMapTierCleared || 0) >= 6 && Math.random() < 0.25 ? 2 : 1;
        grantAstrolabeDrop(dropOriginX, curFloor, { tier: starterTier });
      }
      hero.shards = (hero.shards || 0) + Math.round((ri(2, 4) + (e.secretBossId ? 3 : 0)) * craftMult);
      hero.craft.awake = (hero.craft.awake || 0) + (Math.random() < mMod.craftBonus / 100 ? 2 : 1);
      if (Math.random() < 0.72 * craftMult) hero.craft.aug = (hero.craft.aug || 0) + 1;
      if (alCur >= 25 && Math.random() < 0.34 * craftMult) {
        hero.craft.augGreater = (hero.craft.augGreater || 0) + 1;
        say(dropOriginX, curFloor - 38, '+1 Greater Augment', '#7fa8ff');
      }
      if (alCur >= 55 && Math.random() < 0.12 * craftMult) {
        hero.craft.augExalted = (hero.craft.augExalted || 0) + 1;
        say(dropOriginX, curFloor - 50, '+1 Exalted Augment!', '#ff9a47');
      }
      if (alCur >= 85 && Math.random() < 0.025 * craftMult) {
        hero.craft.augMythic = (hero.craft.augMythic || 0) + 1;
        say(dropOriginX, curFloor - 62, '+1 MYTHIC AUGMENT!', '#ffe066');
      }
      if (alCur >= 45 && Math.random() < 0.1 * craftMult) {
        hero.craft.annul = (hero.craft.annul || 0) + 1;
        say(dropOriginX, curFloor - 44, '+1 Orb of Annulment', '#ff5d6c');
      }
      if (alCur >= 75 && Math.random() < 0.022 * craftMult) {
        hero.craft.lock = (hero.craft.lock || 0) + 1;
        say(dropOriginX, curFloor - 70, '+1 FRACTURING SEAL!', '#ffe066');
      }
      if (alCur >= 35 && Math.random() < 0.09 * craftMult) {
        hero.craft.linker = (hero.craft.linker || 0) + 1;
        say(dropOriginX, curFloor - 56, '+1 Linker Prism', '#54d17a');
      }
      if (alCur >= 15 && Math.random() < 0.22 * craftMult) {
        hero.craft.corrupt = (hero.craft.corrupt || 0) + 1;
        say(dropOriginX, curFloor - 82, '+1 Orb of Corruption', '#ff3b5c');
      }
      if (Math.random() < 0.55 * craftMult) hero.craft.reforge = (hero.craft.reforge || 0) + 1;
      if (Math.random() < 0.5) dropSkillTome(d);
      if (Math.random() < 0.55) dropSupportGem(d);
      rune();
      hero.deep = Math.max(hero.deep || 1, d);
      if (d > save.best) save.best = d;
      save.storyAct = Math.max(save.storyAct || 1, storyActFromProgress(save.best, !!save.overflowUnlocked));
      const isKeeperClear = (d >= 20 || S.region === 'ashen_citadel' || e.pinnacleBossId) && !S.trial;
      let justUnlockedOverflow = false;
      if (isKeeperClear && !hero.campaignCleared) {
        hero.campaignCleared = true;
        say(P.x, P.y - 84, 'THE CISTERN BREAKS · THE OVERFLOW BEGINS!', '#ffe066');
      }
      if (isKeeperClear && !save.overflowUnlocked) {
        save.overflowUnlocked = true;
        save.storyAct = 8;
        justUnlockedOverflow = true;
      }

      // Extremely rare Pinnacle Key Drops from Endgame Bosses (D18+), Juiced Maps & Endless Spire Wardens
      if (!e.pinnacleBossId && !S.trial) {
        const keyOdds = e.isEndlessWarden
          ? (efStats?.keyDropChance || 0.08) + mMod.keyDropBonus / 100
          : d >= 18 || isEndgameUnlocked(hero)
            ? 0.035 + mMod.keyDropBonus / 100
            : 0;
        if (keyOdds > 0 && Math.random() < keyOdds) {
          dropPinnacleKey(dropOriginX, curFloor);
        }
      }

      // Post-Campaign Set Piece Drops + Multi-Tier Pinnacle Boss Exclusive Loot
      if (e.pinnacleBossId && PINNACLE_BOSS_BY_ID[e.pinnacleBossId]) {
        const pb = PINNACLE_BOSS_BY_ID[e.pinnacleBossId];
        const pTier = Math.max(1, e.pinnacleTier || S.pinnacleTier || 1);
        const pScale = pinnacleTierScaling(pTier);
        hero.pinnacleKills = hero.pinnacleKills || {};
        hero.pinnacleKills[pb.id] = (hero.pinnacleKills[pb.id] || 0) + 1;
        hero.pinnacleTiers = hero.pinnacleTiers || {};
        const curUnlockedTier = hero.pinnacleTiers[pb.id] || 1;
        if (pTier >= curUnlockedTier) {
          hero.pinnacleTiers[pb.id] = curUnlockedTier + 1;
          say(P.x, P.y - 124, `${pb.name} TIER ${curUnlockedTier + 1} UNLOCKED!`, '#7fe0ff');
        }
        hero.setBag = hero.setBag || [];
        hero.colorShards = hero.colorShards || [];

        // Tier-scaled Set Pieces weighted toward this Pinnacle Boss's favored sets
        for (let spi = 0; spi < pScale.setDrops; spi++) {
          const favSet = Math.random() < 0.72 ? pick(pb.favoredSets) : undefined;
          const spItem = makeSetPiece(favSet, undefined, pb.areaLvl + (pTier - 1) * 4);
          hero.setBag.push(spItem);
          say(P.x, P.y - 58 - spi * 13, `+ Set Piece: ${spItem.name}`, ITEM_SETS[spItem.setId].color);
        }

        // Tier-scaled Base Colored Shards (1-15% roll range, color-locked stats)
        for (let bsi = 0; bsi < pScale.shardDrops; bsi++) {
          const sCol = Math.random() < 0.65 ? pick(pb.favoredColors) : undefined;
          const sh = rollColorShard(sCol, false);
          hero.colorShards.push(sh);
          say(e.x + (bsi - 0.5) * 30, e.y - e.h - 24, `+ ${sh.name} (+${sh.val}${sh.statLabel})`, SHARD_COLORS[sh.color].color);
        }

        // Prismatic Charged Shard (15-30% roll range!) scaling with Pinnacle Tier
        if (Math.random() < pScale.prismaticChance) {
          const pCol = Math.random() < 0.6 ? pick(pb.favoredColors) : undefined;
          const psh = rollColorShard(pCol, true);
          hero.colorShards.push(psh);
          say(P.x, P.y - 94, `PRISMATIC DROP! ${psh.name} (+${psh.val}${psh.statLabel})`, '#ffe066');
        }

        // Pinnacle-Exclusive Unique Weapon (T1 low chance & weaker rolls -> T10+ up to 5% chance & massive rolls!)
        if (Math.random() < pScale.uniqueChance) {
          const pUniq = makeItem(d + Math.floor(pTier * 1.2), { rarity: 4, unique: pb.exclusiveUnique });
          pUniq.pinnacleTier = pTier;
          if (pUniq.mods && pScale.uniqueRollMult !== 1) {
            pUniq.mods = pUniq.mods.map((m: any) => [m[0], Math.max(1, Math.round(m[1] * pScale.uniqueRollMult)), m[2], m[3], m[4]]);
          }
          if (pUniq.dmg) pUniq.dmg = Math.max(1, Math.round(pUniq.dmg * pScale.uniqueRollMult));
          dropOnFloor(pUniq, dropOriginX, curFloor);
          say(P.x, P.y - 110, `T${pTier} PINNACLE UNIQUE! ${pUniq.name} (${Math.round(pScale.uniqueRollMult * 100)}% Roll)`, '#ff9a47');
        }

        // Rare endgame crafting drops from Pinnacle clears (Exalted / Mythic Augments, Annulment, Fracturing Seal, Linker)
        if (Math.random() < 0.35 + pTier * 0.04) {
          hero.craft.augExalted = (hero.craft.augExalted || 0) + 1;
          say(P.x, P.y - 76, '+1 Exalted Augment', '#ff9a47');
        }
        if (Math.random() < 0.06 + pTier * 0.025) {
          hero.craft.augMythic = (hero.craft.augMythic || 0) + 1;
          say(P.x, P.y - 86, '+1 MYTHIC AUGMENT!', '#ffe066');
        }
        if (Math.random() < 0.14 + pTier * 0.02) {
          hero.craft.annul = (hero.craft.annul || 0) + 1;
          say(P.x, P.y - 68, '+1 Orb of Annulment', '#ff5d6c');
        }
        if (Math.random() < 0.04 + pTier * 0.018) {
          hero.craft.lock = (hero.craft.lock || 0) + 1;
          say(P.x, P.y - 102, '+1 FRACTURING SEAL!', '#ffe066');
        }
        if (Math.random() < 0.12 + pTier * 0.02) {
          hero.craft.linker = (hero.craft.linker || 0) + 1;
          say(P.x, P.y - 46, '+1 Linker Prism', '#54d17a');
        }
        hero.craft.corrupt = (hero.craft.corrupt || 0) + 1;
        say(P.x, P.y - 118, '+1 Orb of Corruption', '#ff3b5c');
      } else if (e.isEndlessWarden && efStats) {
        // Guaranteed Set Piece + Colored Shard roll on Endless Spire Warden Boss floors!
        hero.setBag = hero.setBag || [];
        const spItem = makeSetPiece(undefined, undefined, Math.max(100, 100 + (efStats.floor - 1) * 2));
        hero.setBag.push(spItem);
        say(P.x, P.y - 62, `Spire Warden Drop: ${spItem.name}`, ITEM_SETS[spItem.setId].color);
        if (Math.random() < 0.45 + mMod.setDropBonus / 100) {
          hero.colorShards = hero.colorShards || [];
          const sh = rollColorShard(undefined, Math.random() < 0.08);
          hero.colorShards.push(sh);
          say(P.x, P.y - 76, `+ ${sh.name} (+${sh.val}${sh.statLabel})`, SHARD_COLORS[sh.color].color);
        }
        hero.bestEndlessFloor = Math.max(hero.bestEndlessFloor || 0, efStats.floor);
        save.bestEndlessFloor = Math.max(save.bestEndlessFloor || 0, efStats.floor);
      } else if (isEndgameUnlocked(hero) && (d >= 20 || e.secretBossId) && Math.random() < 0.65 + mMod.setDropBonus / 100) {
        hero.setBag = hero.setBag || [];
        const spItem = makeSetPiece(undefined, undefined, Math.max(100, areaLevel(d)));
        hero.setBag.push(spItem);
        say(P.x, P.y - 62, `+ Set Piece: ${spItem.name}`, ITEM_SETS[spItem.setId].color);
      }

      hero.bonusMilestones = hero.bonusMilestones || {};
      hero.secretBosses = hero.secretBosses || {};
      hero.bonusPts = hero.bonusPts || 0;

      // Secret Boss defeat awards its dedicated Bonus Skill Points (up to 25 total across all 13 Secret Bosses!)
      if (e.secretBossId && SECRET_BOSS_BY_ID[e.secretBossId]) {
        const sb = SECRET_BOSS_BY_ID[e.secretBossId];
        if (!hero.secretBosses[sb.id]) {
          hero.secretBosses[sb.id] = true;
          const addPts = Math.min(MAX_BONUS_PTS - hero.bonusPts, sb.bonusPts);
          if (addPts > 0) {
            hero.bonusPts += addPts;
            hero.treePts = (hero.treePts || 0) + addPts;
            S.bonusAwarded = addPts;
            say(P.x, P.y - 70, `SECRET BOSS SLAIN! +${addPts} Bonus Skill Pt(s) (${hero.bonusPts}/${MAX_BONUS_PTS})`, '#54d17a');
          }
        }
      } else {
        const mKey = 'd_' + d;
        if (hero.bonusPts < MAX_BONUS_PTS && DEPTH_BONUS_MILESTONES.indexOf(d) >= 0 && !hero.bonusMilestones[mKey]) {
          hero.bonusMilestones[mKey] = true;
          hero.bonusPts++;
          hero.treePts = (hero.treePts || 0) + 1;
          S.bonusAwarded = 1;
          say(P.x, P.y - 68, `+1 Bonus Skill Point (${hero.bonusPts}/${MAX_BONUS_PTS})`, '#54d17a');
        }
      }

      // Deep Raid Boss Clear -> Unlock next 100 Prestige Cap, First-Clear Prestige Bonus & Raid Chest Relic!
      if (e.raidBossDef) {
        const rb: RaidBossDef = e.raidBossDef;
        hero.clearedRaidBosses = hero.clearedRaidBosses || {};
        const firstClear = !hero.clearedRaidBosses[rb.id];
        hero.clearedRaidBosses[rb.id] = true;
        hero.raidRelicBag = hero.raidRelicBag || [];
        const relic = rollRaidRelic(rb);
        hero.raidRelicBag.push(relic);
        say(P.x, P.y - 88, `RAID CLEAR! +Raid Relic: ${relic.name}`, '#f59e0b');
        if (firstClear) {
          hero.prestige = (hero.prestige || 0) + rb.firstClearPrestigePts;
          spawnLvlPulse('#60a5fa');
          say(P.x, P.y - 104, `FIRST CLEAR BONUS! +${rb.firstClearPrestigePts} Prestige Pts!`, '#60a5fa');
        }
        ST = stats();
      }

      // Extremely Rare Trial Key & Skill Web Jewel drops from Bosses!
      if (!S.trial) {
        const alBoss = areaLevel(d);
        const tkTier = alBoss >= 72 ? 4 : alBoss >= 50 ? 3 : alBoss >= 28 ? 2 : 1;
        const tkId = TRIAL_KEY_FOR_TIER[tkTier];
        if (tkId && Math.random() < 0.14 * craftMult) {
          hero.trialKeys[tkId] = (hero.trialKeys[tkId] || 0) + 1;
          say(dropOriginX, curFloor - 76, `TRIAL KEY! +1 ${TRIAL_KEYS[tkId].name}`, TRIAL_KEYS[tkId].color);
        }
        if (Math.random() < (e.pinnacleBossId ? 0.45 : e.raidBossDef ? 0.5 : 0.08) * craftMult) {
          const forceRar = Math.random() < (e.pinnacleBossId ? 0.35 : 0.14) ? (4 as const) : undefined;
          const jw = makeSkillJewel(alBoss, forceRar);
          hero.jewelBag = hero.jewelBag || [];
          hero.jewelBag.push(jw);
          say(dropOriginX, curFloor - 92, `JEWEL DROP! ${jw.name}`, jw.rar === 4 ? '#ff9a47' : '#ffe066');
        }
      }

      if (S.trial) {
        const prevTrials = hero.trials || 0;
        const targetTrials = Math.min(4, Math.max(prevTrials, S.trial));
        if (targetTrials > prevTrials) {
          hero.trials = targetTrials;
          hero.ascPts = Math.max(0, totalAscEarned(hero) - spentAscPts(hero));
          S.trialUnlocked = targetTrials;
          say(P.x, P.y - 82, `Ascendancy Rite ${targetTrials} Complete! (+1 Ascendancy Pt)`, '#ff9a47');
        }
        // Trial 1 unlocks Spectral Form & Spirit Broker Maren in Hub!
        if (S.trial === 1 && !hero.soulUnlocked) {
          hero.soulUnlocked = true;
          hero.rescuedNpcs = hero.rescuedNpcs || {};
          hero.rescuedNpcs.spirit_broker = true;
          spawnLvlPulse('#9bf2ea');
          say(P.x, P.y - 102, 'SPECTRAL FORM UNLOCKED [R]! Spirit Broker Maren joined Dry Harbor!', '#9bf2ea');
        }
        // Every Trial Clear drops a Spectral Relic!
        const sRelic = makeSoulRelic(areaLevel(d), undefined, Math.random() < 0.25 ? 4 : undefined);
        hero.soulRelicBag = hero.soulRelicBag || [];
        hero.soulRelicBag.push(sRelic);
        say(P.x, P.y - 66, `+ Spectral Relic: ${sRelic.name}`, sRelic.rar === 4 ? '#ff9a47' : '#9bf2ea');
      }

      foes.forEach((f) => {
        f.dead = true;
      });
      shots = [];
      S.door = true;
      S.bossExit = { x: WW - 54, y: curFloor };
      sfx('loot');
      say(P.x, P.y - 46, 'Boss Defeated! Collect drops · Bag [I] · Portal [E]', '#54d17a');
      persist();
      // Deferred Milestone Draft Reward (non-interrupting! Or Overflow Vow Ceremony after The Keeper)
      if (justUnlockedOverflow && !save.vow) {
        setTimeout(() => {
          if (!destroyed && S.mode === 'run' && S.done && menu.hidden) openVowModal(true);
        }, 650);
      } else {
        queueDraft(e.secretBossId ? `Secret Boss Vanquished · Claim a Decree` : `Boss Cleared · Draft Milestone Upgrade`, e.secretBossId ? 4 : 3);
      }
    } else {
      const shardMult = (1 + (ST.shardLuck || 0) / 100) * (1 + mMod.craftBonus / 100) * (astS ? astS.lootQuantMult : 1);
      const astQtyMult = astS
        ? Math.max(0.45, Math.min(1.55, astS.lootQuantMult * (1 + Math.max(-30, astS.quantPct) / 220)))
        : 1;
      const astRarMult = astS
        ? Math.max(0.55, Math.min(1.55, astS.lootRarityMult * (1 + Math.max(-30, astS.rarityPct) / 220)))
        : 1;
      const mpRarityBoost = mpClient.inRoom ? 1 + (mpClient.combinedRarity || 0) / 100 : 1 + (ST.rarityPct || 0) / 100;
      const lootBoost = (1 + mMod.rarityBonus / 100) * (efStats ? efStats.lootMult : 1) * astRarMult * mpRarityBoost;
      const alMob = areaLevel(d);
      if (rar === 3) {
        // Rare Trial Key & super-rare Jewel drop from Rare/Elite monsters
        const tkTier = alMob >= 72 ? 4 : alMob >= 50 ? 3 : alMob >= 28 ? 2 : 1;
        const tkId = TRIAL_KEY_FOR_TIER[tkTier];
        if (tkId && Math.random() < 0.035 * shardMult) {
          hero.trialKeys[tkId] = (hero.trialKeys[tkId] || 0) + 1;
          say(e.x, e.y - 68, `TRIAL KEY! +1 ${TRIAL_KEYS[tkId].name}`, TRIAL_KEYS[tkId].color);
        }
        if (Math.random() < 0.014 * shardMult) {
          const jw = makeSkillJewel(alMob, Math.random() < 0.025 ? 4 : undefined);
          hero.jewelBag = hero.jewelBag || [];
          hero.jewelBag.push(jw);
          say(e.x, e.y - 78, `JEWEL DROP! ${jw.name}`, jw.rar === 4 ? '#ff9a47' : '#ffe066');
        }
        if ((isEndgameUnlocked(hero) || alMob >= 80) && Math.random() < (S.astrolabe ? 0.16 : 0.12)) {
          const curT = S.astrolabe ? astrolabeTier(S.astrolabe) : 1;
          grantAstrolabeDrop(e.x, e.y, { tier: curT });
        }
        hero.rareKills = (hero.rareKills || 0) + 1;
        const sh = ri(2, 4);
        hero.shards = (hero.shards || 0) + sh;
        hero.craft.aug = (hero.craft.aug || 0) + 1;
        if (alMob >= 28 && Math.random() < 0.16 * shardMult) {
          hero.craft.augGreater = (hero.craft.augGreater || 0) + 1;
          say(e.x, e.y - 44, '+1 Greater Augment', '#7fa8ff');
        }
        if (alMob >= 60 && Math.random() < 0.045 * shardMult) {
          hero.craft.augExalted = (hero.craft.augExalted || 0) + 1;
          say(e.x, e.y - 52, '+1 Exalted Augment!', '#ff9a47');
        }
        if (alMob >= 90 && Math.random() < 0.008 * shardMult) {
          hero.craft.augMythic = (hero.craft.augMythic || 0) + 1;
          say(e.x, e.y - 60, '+1 MYTHIC AUGMENT!', '#ffe066');
        }
        if (alMob >= 50 && Math.random() < 0.035 * shardMult) {
          hero.craft.annul = (hero.craft.annul || 0) + 1;
          say(e.x, e.y - 48, '+1 Orb of Annulment', '#ff5d6c');
        }
        if (alMob >= 80 && Math.random() < 0.007 * shardMult) {
          hero.craft.lock = (hero.craft.lock || 0) + 1;
          say(e.x, e.y - 64, '+1 FRACTURING SEAL!', '#ffe066');
        }
        if (alMob >= 40 && Math.random() < 0.035 * shardMult) {
          hero.craft.linker = (hero.craft.linker || 0) + 1;
          say(e.x, e.y - 56, '+1 Linker Prism', '#54d17a');
        }
        if (Math.random() < 0.42 * shardMult) hero.craft.reforge = (hero.craft.reforge || 0) + 1;
        say(e.x, e.y - 34, `Rare Loot! +${sh} Shards · +Augment`, '#ffe066');
        if (Math.random() < Math.min(0.95, 0.72 * astQtyMult)) {
          dropOnFloor(makeItem(d, { minRarity: 2, rarity: Math.random() < Math.min(0.032, 0.01 * Math.min(2.5, lootBoost)) ? 4 : 3 }), e.x, e.y);
        } else {
          dropOnFloor(makeFlask(d, 3), e.x, e.y);
        }
        if (Math.random() < 0.4) rune();
        if (Math.random() < 0.15) dropSkillTome(d);
        if (Math.random() < 0.2) dropSupportGem(d);
        // Extremely rare Pinnacle Key drop from Lv 75+ Rare foes (boosted by Juiced Map Mods & Endless Spire)
        if ((alMob >= 75 || (efStats && efStats.floor >= 1)) && Math.random() < 0.012 + mMod.keyDropBonus / 250) {
          dropPinnacleKey(e.x, e.y);
        }
        if (isEndgameUnlocked(hero) && (mMod.setDropBonus > 0 || (efStats && efStats.floor >= 1) || S.astrolabe) && Math.random() < 0.08 + mMod.setDropBonus / 100) {
          hero.setBag = hero.setBag || [];
          const sp = makeSetPiece(undefined, undefined, Math.max(100, alMob));
          hero.setBag.push(sp);
          say(P.x, P.y - 54, `+ Set Piece: ${sp.name}`, ITEM_SETS[sp.setId].color);
        }
      } else {
        if (rar >= 1) {
          if (Math.random() < (rar === 2 ? 0.78 : 0.45) * shardMult) hero.shards = (hero.shards || 0) + 1;
          if (Math.random() < (rar === 2 ? 0.32 : 0.16) * shardMult) {
            hero.craft.awake = (hero.craft.awake || 0) + 1;
            say(e.x, e.y - 28, '+1 Awakening Stone', '#7fa8ff');
          }
          if (rar === 2 && Math.random() < 0.18 * shardMult) {
            hero.craft.aug = (hero.craft.aug || 0) + 1;
            say(e.x, e.y - 36, '+1 Lesser Augment', '#ffe066');
          }
          if (rar === 2 && alMob >= 35 && Math.random() < 0.04 * shardMult) {
            hero.craft.augGreater = (hero.craft.augGreater || 0) + 1;
            say(e.x, e.y - 44, '+1 Greater Augment', '#7fa8ff');
          }
        }
        // Toned-down raw loot spam so meaningful drops stand out cleanly (T1 nerfed, T10 classic-map peak)
        const itemOdds = ([0.045, 0.13, 0.28][rar] || 0.045) * Math.min(1.65, astQtyMult);
        if (Math.random() < itemOdds) dropOnFloor(makeItem(d, rar === 2 ? { minRarity: 1 } : undefined), e.x, e.y);
        else if (Math.random() < 0.025) dropOnFloor(makeFlask(d), e.x, e.y);
        else if (Math.random() < 0.025 * shardMult) {
          hero.craft.awake = (hero.craft.awake || 0) + 1;
          say(P.x, P.y - 36, '+1 Awakening Stone', '#7fa8ff');
        }
        if (Math.random() < (rar === 2 ? 0.06 : 0.018)) rune();
        if (Math.random() < (rar === 2 ? 0.04 : 0.014)) dropSkillTome(d);
        if (Math.random() < (rar === 2 ? 0.06 : 0.014)) dropSupportGem(d);
      }
    }
  }
  function dropSkillTome(d: number) {
    const al = areaLevel(d),
      elig = Object.keys(SKILLS).filter((k) => SKILLS[k].req <= al + 5);
    if (!elig.length) return;
    const sk = pick(elig);
    hero.skills = hero.skills || {};
    hero.skills[sk] = (hero.skills[sk] || 0) + 1;
    if (!hero.eqSkills) hero.eqSkills = [null, null, null];
    const wOk = checkSkillWeapon(SKILLS[sk].weaponReq, hero.gear.main?.base, hero.gear.off?.base).ok;
    if (wOk && hero.lvl >= SKILLS[sk].req) {
      for (let i = 0; i < 3; i++)
        if (!hero.eqSkills[i] && hero.eqSkills.indexOf(sk) < 0) {
          hero.eqSkills[i] = sk;
          break;
        }
    }
    say(P.x, P.y - 52, '+ Skill Gem: ' + SKILLS[sk].name + ' (Rk ' + hero.skills[sk] + ')', '#d9a8ff');
  }
  function dropSupportGem(d: number) {
    const al = areaLevel(d);
    const elig = SUPPORT_IDS.filter((id) => SUPPORT_GEMS[id].req <= al + 6);
    if (!elig.length) return;
    const sid = pick(elig);
    hero.supports = hero.supports || {};
    hero.supports[sid] = Math.min(5, (hero.supports[sid] || 0) + 1);
    const sg = SUPPORT_GEMS[sid];
    say(P.x, P.y - 60, `+ Support: ${sg.name} (Rk ${hero.supports[sid]})`, sg.color);
  }
  function loot(it: any) {
    sfx('loot');
    const sz = itemSize(it);
    let sp = findSpot(hero.bag, sz.w, sz.h);
    if (!sp) {
      autoSortBag(hero.bag);
      sp = findSpot(hero.bag, sz.w, sz.h);
    }
    if (sp) {
      it.gx = sp.gx;
      it.gy = sp.gy;
      hero.bag.push(it);
      say(P.x, P.y - 36, '+ ' + it.name, ['#ddd', '#54d17a', '#7fa8ff', '#ffe066', '#ff9a47'][it.rar]);
    } else {
      drops.push({ x: clamp(P.x + rnd(-12, 12), 20, WW - 20), y: P ? P.y : curFloor, item: it });
      say(P.x, P.y - 36, 'Bag full! Dropped ' + it.name, ['#ddd', '#54d17a', '#7fa8ff', '#ffe066', '#ff9a47'][it.rar]);
    }
  }
  function rune() {
    const k = pick(Object.keys(RUNES));
    hero.runes = hero.runes || {};
    hero.runes[k] = (hero.runes[k] || 0) + 1;
    say(P.x, P.y - 46, '+ ' + RUNES[k].name, RUNES[k].color);
  }
  function gainXp(v: number) {
    const gained = Math.round(v * (1 + ST.xpPct / 100));
    if (hero.lvl >= MAX_LEVEL) {
      hero.xp = 0;
      hero.prestige = hero.prestige || 0;
      const pCap = prestigeCapFromRaids(hero.clearedRaidBosses || {});
      if (hero.prestige >= pCap && !sandboxActive) {
        hero.prestigeXp = 0;
        if (Math.random() < 0.08) say(P.x, P.y - 54, `Prestige Cap (${pCap}) reached · Clear Deep Raid Tier ${Math.floor(pCap / 100)}!`, '#f59e0b');
        return;
      }
      hero.prestigeXp = (hero.prestigeXp || 0) + gained;
      while (hero.prestigeXp >= prestigeXpNeed(hero.prestige) && (sandboxActive || hero.prestige < pCap)) {
        hero.prestigeXp -= prestigeXpNeed(hero.prestige);
        hero.prestige++;
        sfx('lvl');
        spawnLvlPulse('#60a5fa');
        say(P.x, P.y - 56, `LV 100 (${hero.prestige}/${pCap}) · +1 PRESTIGE PT!`, '#60a5fa');
      }
      return;
    }
    hero.xp += gained;
    let triggerDraftLvl = 0;
    while (hero.lvl < MAX_LEVEL && hero.xp >= need()) {
      hero.xp -= need();
      hero.lvl++;
      hero.treePts = Math.max(0, earnedSkillPts(hero) - spentTreePts(hero));
      ST = stats();
      P.hp = Math.min(ST.maxLife, P.hp + ST.maxLife * 0.3);
      sfx('lvl');
      spawnLvlPulse('#f2c14e');
      if (hero.lvl >= MAX_LEVEL) {
        hero.campaignCleared = true;
        say(P.x, P.y - 58, 'LEVEL 100! Prestige Levels & Deep Raids Unlocked!', '#e056fd');
      } else {
        say(P.x, P.y - 54, 'LEVEL ' + hero.lvl, '#f2c14e');
      }
      if (hero.lvl % 5 === 0) triggerDraftLvl = hero.lvl;
    }
    if (hero.lvl >= MAX_LEVEL) hero.xp = 0;
    if (triggerDraftLvl > 0 && S.mode === 'run') {
      queueDraft(`Level ${triggerDraftLvl} Milestone · Draft a Synergy Boon or Decree`, 3);
    }
  }
  function need() {
    return Math.round(45 * Math.pow(hero.lvl, 1.45));
  }
  function damagePlayer(v: number, src?: any, chill?: boolean, elemOverride?: ElementType, elemRatioOverride?: number) {
    if (!P || !hero || !ST || !Number.isFinite(v) || v <= 0) return;
    if (P.inv > 0 || S.mode !== 'run' || S.done) return;
    if (sbFlags().godMode) {
      P.inv = 0.25;
      say(P.x, P.y - 22, 'GOD', '#7fe0ff');
      return;
    }
    // Combined Evasion: Flat Evade + Evasion Rating (converted to %) vs Enemy Accuracy scaling with area/prestige level
    const alEv = areaLevel(S.depth || 1);
    const evRatingChance = ST.evasionRating > 0 ? calcEvasionChanceFromRating(ST.evasionRating, calcEnemyAccuracy(alEv, hero.prestige || 0)) * 100 : 0;
    const totalEvade = Math.min(82, (ST.evadeChance || 0) + evRatingChance);
    if (totalEvade > 0 && Math.random() * 100 < totalEvade) {
      P.inv = 0.28;
      if (hasU('zephyrskin')) {
        P.shadowT = Math.max(P.shadowT || 0, 3.0);
        markStatsDirty();
      }
      if (ST.ghostDance && ST.maxES > 0 && (P.es || 0) < ST.maxES) {
        const esGain = Math.max(4, Math.round((ST.evasionRating || 0) * 0.04));
        P.es = Math.min(ST.maxES, (P.es || 0) + esGain);
        fx.push({ ring: [P.x, P.y - 10, 18], c: '#7fe0ff', t: 0.2, maxT: 0.2 });
        say(P.x, P.y - 22, `EVADE +${esGain} ES`, '#7fe0ff');
      } else {
        say(P.x, P.y - 22, 'EVADE', '#7fe0ff');
      }
      chargeCastOnMeter('cast_on_evade', 42);
      return;
    }

    // Elemental & Chaos vs Physical Damage Split: 75% Character Cap, Negatives Amplify Damage Taken!
    const elem: ElementType = elemOverride || (src && src.elem) || 'phys';
    const ratio = elem === 'phys' ? 0 : elemRatioOverride !== undefined ? elemRatioOverride : src && src.elemRatio !== undefined ? src.elemRatio : 0.65;
    const physPart = v * (1 - ratio) * (45 / (45 + Math.max(0, ST.armor)));
    const resKey =
      elem === 'fire'
        ? 'resFire'
        : elem === 'cold'
          ? 'resCold'
          : elem === 'light'
            ? 'resLight'
            : elem === 'void'
              ? 'resVoid'
              : elem === 'chaos'
                ? 'resChaos'
                : null;
    const astS: ComputedAstrolabeStats | null = S.astStats || null;
    let resVal = resKey ? Math.min(75, ST[resKey] || 0) : 0;
    if (astS && resKey) {
      if (elem === 'chaos' && astS.ignoreChaosRes) resVal -= astS.ignoreChaosRes;
      else if (elem !== 'chaos' && astS.ignoreElemRes) resVal -= astS.ignoreElemRes;
    }
    const elemPart = v * ratio * (1 - resVal / 100);
    let d = (physPart + elemPart) * (hero.cls === 'melee' ? 0.8 : 1) * (1 - ST.dmgReduce / 100);
    if (astS && astS.enemyCritBonus > 0 && Math.random() * 100 < astS.enemyCritBonus) {
      d *= 1.38;
    }
    // Cursed Decree: Hex of Perpetual Motion (+45% damage taken while standing still)
    const kinHex = boonRank('curse_kinetic_hex');
    if (kinHex > 0 && P.onGround && Math.abs(P.vx || 0) < 12) {
      d *= 1 + 0.45 * kinHex;
    }
    // Soul Fractured penalty increases damage taken slightly while recovering
    if ((P.soulFractureT || 0) > 0) d *= 1.25;

    const col = ratio >= 0.4 && elem !== 'phys' ? ELEM_META[elem].color : '#ff5d6c';
    const tag = ratio >= 0.4 && elem !== 'phys' ? ` ${ELEM_META[elem].short}` : '';

    // Spectral Form: takes damage to Spectral HP; lethal hit snaps soul straight back to Mortal Body with Soul Fractured lockout!
    if (P.spectral) {
      P.soulHp = (P.soulHp || 0) - d;
      P.inv = 0.55;
      sfx('hurt');
      addShake(5.5, 0.22);
      hitVignetteT = 0.34;
      hitVignetteCol = '#9bf2ea';
      say(P.x, P.y - 24, `-${Math.round(d)} SOUL${tag}`, '#9bf2ea');
      if (P.soulHp <= 0) {
        P.soulHp = 0;
        P.soulFractureT = 8;
        P.soulLockout = Math.max(6, 18 * (1 - (ST.soulLockoutRed || 0) / 100));
        snapSoulBackToBody(true);
        say(P.x, P.y - 40, 'SOUL FRACTURED! Snapped back to Mortal Body!', '#ff5d6c');
        ST = stats();
      }
      return;
    }

    // Energy Shield absorbs non-chaos damage first before Life!
    // Recharges after 5.0s out of combat (reducible via Skill Web & gear); Wicked Ward protects active recharge for 1.5s!
    const effEsDelay = ST.esRechargeDelaySec || ES_RECHARGE_DELAY;
    const keepRecharging = !!(ST.wickedWard && (P.esUninterruptedT || 0) > 0);
    let remDmg = d;
    if (ST.maxES > 0 && (P.es || 0) > 0 && elem !== 'chaos') {
      const absorbed = Math.min(P.es, remDmg);
      P.es -= absorbed;
      remDmg -= absorbed;
      if (!keepRecharging) {
        P.esDelay = effEsDelay;
        P.esRecharging = false;
      }
      if (remDmg <= 0) {
        P.inv = 0.48;
        sfx('hurt');
        addShake(4.2, 0.18);
        hitVignetteT = 0.26;
        hitVignetteCol = '#7fe0ff';
        say(P.x, P.y - 22, `-${Math.round(absorbed)} ES`, '#7fe0ff');
        return;
      }
    } else if (ST.maxES > 0 && !keepRecharging) {
      P.esDelay = effEsDelay;
      P.esRecharging = false;
    }

    P.hp -= remDmg;
    P.inv = 0.58;
    if (chill || elem === 'cold' || (src && (hasAffix(src, 'frostbound') || hasEnemyMod(src, 'em_frost_aura')))) P.chillT = 1.8;
    if (src && (hasAffix(src, 'vampiric') || hasEnemyMod(src, 'em_void_leech') || (astS && astS.enemyLeech)) && !src.dead) {
      src.hp = Math.min(src.max, src.hp + Math.min(src.max * 0.12, remDmg * 0.85));
    }
    sfx('hurt');
    addShake(6.2, 0.24);
    hitVignetteT = 0.34;
    hitVignetteCol = col;
    burstParticles(P.x, P.y - 10, 14, '#ff5d6c', 55, 165, { grav: 240, altCol: '#ffe066', size: 2.6 });
    say(P.x, P.y - 22, `-${Math.round(remDmg)}${tag}`, col);
    if (P.hp <= 0) {
      die();
      return;
    }
    if (hasU('mirror')) blast(P.x, P.y - 9, 60, 2.5, '#bdefff');
    if (ST.thornsPct > 0) blast(P.x, P.y - 9, 54, ST.thornsPct / 100, '#f2c14e');
    const bastRk = boonRank('boon_bastion_pulse');
    if (bastRk > 0) blast(P.x, P.y - 9, 66, 0.9 * bastRk, '#7fa8ff');
  }
  function die() {
    const h = hero,
      d = S.depth || 1,
      ef = S.endlessFloor || 0;
    ensureCharShape(h);
    if (ef > 0) {
      h.bestEndlessFloor = Math.max(h.bestEndlessFloor || 0, ef);
      save.bestEndlessFloor = Math.max(save.bestEndlessFloor || 0, ef);
    }
    const locStr = ef > 0 ? `Abyssal Spire Floor ${ef} (Best: F${h.bestEndlessFloor || ef})` : `Depth ${d}`;
    h.lives = Math.max(0, (h.lives ?? 3) - 1);
    const spiteMult = 1 + (ST ? ST.spiteGainPct || 0 : 0) / 100;
    const fullVal = Math.round(charSpiteValue(h) * spiteMult);

    if (h.lives > 0) {
      const partialSpite = Math.max(5, Math.round(fullVal * 0.25));
      save.spite = (save.spite || 0) + partialSpite;
      save.totalSpite = (save.totalSpite || 0) + partialSpite;
      S = { mode: 'dead' };
      persist();
      show(
        `<h1>${h.name} fell in ${locStr}</h1>` +
          `<p>Lost 1 Life · <b class="lives-pips">${'♥'.repeat(h.lives)}${'♡'.repeat(Math.max(0, h.maxLives - h.lives))}</b> (${h.lives}/${h.maxLives} remaining).</p>` +
          `<p class="spite-tag">Harvested <b>+${partialSpite} Spite</b> (Total: ${save.spite} Spite). Full Grave Value on final death: ${fullVal} Spite.</p>`,
        [
          ['Return to Hub', toHub],
          [`Altar of Spite (${save.spite} Spite)`, () => spiteMenu(toHub)],
          ['Character Select', title]
        ]
      );
      return;
    }

    save.spite = (save.spite || 0) + fullVal;
    save.totalSpite = (save.totalSpite || 0) + fullVal;
    save.fallen = (save.fallen || 0) + 1;
    save.chars = save.chars.filter((c: any) => c !== h);
    S = { mode: 'dead' };
    persist();
    show(
      `<h1>${h.name} Claimed by the Grave</h1>` +
        `<p>Level ${h.lvl}, ${locStr} · Out of lives (0/${h.maxLives}). Carried gear is lost; the Shared Stash survives.</p>` +
        `<p class="spite-tag">Soul Value Harvested: <b>+${fullVal} Spite</b> (Total: ${save.spite} Spite)</p>`,
      [
        [`Spend Spite at Altar (${save.spite})`, () => spiteMenu(title)],
        ['Back to Characters', title]
      ]
    );
  }

  /* ---------- input ---------- */
  let keys: Record<string, boolean> = {},
    pressed: Record<string, boolean> = {},
    mouse = false,
    padPrev: Record<string, boolean> = {};
  const aimInput = {
    mouseX: 0,
    mouseY: 0,
    mouseAt: 0,
    joyActive: false,
    joyAngle: 0,
    joyMag: 0
  };
  let forceTouchHud = false;
  const MAP: Record<string, string> = {
    a: 'left',
    arrowleft: 'left',
    d: 'right',
    arrowright: 'right',
    s: 'down',
    arrowdown: 'down',
    w: 'jump',
    arrowup: 'jump',
    ' ': 'jump',
    j: 'attack',
    k: 'dodge',
    shift: 'dodge',
    e: 'use',
    i: 'bag',
    escape: 'esc',
    q: 'flask',
    f: 'flask',
    '1': 'f1',
    '2': 'f2',
    '3': 'f3',
    '4': 'f4',
    '5': 'f5',
    z: 's1',
    x: 's2',
    c: 's3',
    r: 'spectral',
    p: 'draft',
    m: 'map',
    t: 'sandbox'
  };

  const musicEngine = new SoundtrackEngine();
  const padCursor = new ControllerMenuCursor();

  let device: 'keys' | 'touch' | 'pad' = 'keys',
    touchAt = 0,
    padDown: Record<string, boolean> = {},
    keyHeld: Record<string, boolean> = {};
  let activePadIndex: number | null = null;
  let activePadId = '';
  let activePadMapping = '';
  let lastPadInputAt = 0;
  let padMissingSince = 0;
  const PAD_SWITCH_LOCK_MS = 1000;
  const PAD_MISSING_TIMEOUT_MS = 1000;
  const deviceSwitchLog: { at: string; from: string; to: string; reason: string }[] = [];

  function fmtDiagTime(): string {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function recordDeviceSwitch(from: string, to: string, reason: string) {
    deviceSwitchLog.unshift({ at: fmtDiagTime(), from, to, reason });
    if (deviceSwitchLog.length > 8) deviceSwitchLog.length = 8;
  }

  let currentPadPrompts: PadPrompts = resolvePadPrompts('', settings.padPrompts);

  const HINTS: Record<string, string> = {
    keys: 'Move A/D · Jump W/Space · Aim+Click/J · Dodge K/Shift · Skills Z/X/C · Flask Q/1-5 · Soul [R] · Draft [P] · Use E · Bag I · Map M',
    touch: 'Left Stick: Move & Drop · Right Stick: 360° Aim & Attack · Tap Canvas to Aim · Use at Exits/Chests',
    pad: formatPadHintBar(currentPadPrompts)
  };
  const LABEL: Record<string, Record<string, string>> = {
    keys: { use: 'E', bag: 'I' },
    touch: { use: 'Use', bag: 'Bag' },
    pad: { use: currentPadPrompts.use, bag: currentPadPrompts.start }
  };
  function refreshPadPrompts() {
    const next = resolvePadPrompts(activePadId, settings.padPrompts);
    currentPadPrompts = next;
    HINTS.pad = formatPadHintBar(next);
    LABEL.pad = { use: next.use, bag: next.start };
    padCursor.setPrompts(next);
    if (device === 'pad') {
      hint.textContent = HINTS.pad;
    }
  }
  function label(k: string) {
    return LABEL[device][k];
  }
  function setDevice(d: 'keys' | 'touch' | 'pad', force?: boolean, reason?: string) {
    const nextD = forceTouchHud && d === 'keys' ? 'touch' : d;
    if (nextD === device && !force) return;
    const prevD = device;
    device = nextD;

    // Release ONLY the inputs owned by the device we are switching away from
    if (prevD !== nextD) {
      recordDeviceSwitch(prevD, nextD, reason || 'Input change');
      if (prevD === 'keys') {
        Object.keys(keyHeld).forEach((k) => {
          if (keyHeld[k]) keys[k] = false;
        });
        keyHeld = {};
        mouse = false;
      } else if (prevD === 'touch') {
        Object.keys(held).forEach((k) => {
          if (held[k]) keys[k] = false;
        });
        held = {};
        aimInput.joyActive = false;
        aimInput.joyMag = 0;
      } else if (prevD === 'pad') {
        Object.keys(padPrev).forEach((k) => {
          if (padPrev[k]) keys[k] = false;
        });
        padPrev = {};
        padDown = {};
        padCursor.setVisible(false);
      }
    }

    if (device === 'pad') {
      refreshPadPrompts();
    }
    document.body.className = device === 'touch' ? 'touch' : device === 'pad' ? 'padmode' : '';
    hint.textContent = HINTS[device];
    syncPad();
    if (device === 'pad' && !menu.hidden) {
      padCursor.setVisible(true, menu);
    } else if (device !== 'pad') {
      padCursor.setVisible(false);
    }
  }
  function applyScreenSettings() {
    const appEl = document.getElementById('app');
    if (appEl) appEl.setAttribute('data-screen-fit', settings.screenFit);
    document.documentElement.setAttribute('data-screen-fit', settings.screenFit);
    const pal = resolveHudPalette(settings);
    const bgHex = pal.bg.replace('#', '');
    const br = parseInt(bgHex.slice(0, 2), 16) || 16;
    const bg = parseInt(bgHex.slice(2, 4), 16) || 19;
    const bb = parseInt(bgHex.slice(4, 6), 16) || 30;
    const hudAlpha = clamp(typeof settings.hudBgAlpha === 'number' ? settings.hudBgAlpha : 0.94, 0.55, 0.98);
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--bg', pal.bg);
    rootStyle.setProperty('--panel', pal.panel);
    rootStyle.setProperty('--panel2', pal.panel2);
    rootStyle.setProperty('--line', pal.line);
    rootStyle.setProperty('--gold', pal.gold);
    rootStyle.setProperty('--fg', pal.fg);
    rootStyle.setProperty('--dim', pal.dim);
    rootStyle.setProperty('--menu-bg', `rgba(${br}, ${bg}, ${bb}, ${hudAlpha.toFixed(2)})`);
    const aaSpec = resolveAntiAliasSpec(settings.antiAlias, settings.pixelSharp);
    RENDER_SCALE = aaSpec.renderScale;
    const targetW = Math.round(W * RENDER_SCALE);
    const targetH = Math.round(H * RENDER_SCALE);
    if (cv.width !== targetW || cv.height !== targetH) {
      cv.width = targetW;
      cv.height = targetH;
    }
    aaPass.configure(aaSpec, targetW, targetH);
    const smoothOn = aaSpec.tier !== 'off';
    g.imageSmoothingEnabled = smoothOn;
    if ('imageSmoothingQuality' in g) {
      (g as unknown as { imageSmoothingQuality: string }).imageSmoothingQuality = smoothOn ? 'high' : 'low';
    }
    cv.style.imageRendering = smoothOn ? 'auto' : 'pixelated';
    muted = settings.muted;
    musicEngine.setConfig(settings.musicVolume, settings.musicEnabled, settings.muted, isHushActive());
    refreshPadPrompts();
    const tOp = clamp(typeof settings.touchOpacity === 'number' ? settings.touchOpacity : 0.48, 0.15, 1);
    touchPad.style.setProperty('--touch-opacity', String(tOp));
    if (settings.touchHud === 'on') {
      forceTouchHud = true;
      setDevice('touch', true, 'Settings: Touch HUD Always On');
    } else if (settings.touchHud === 'off') {
      forceTouchHud = false;
      if (device === 'touch') setDevice('keys', true, 'Settings: Touch HUD Off');
    } else {
      forceTouchHud = false;
    }
    syncPad();
  }

  function syncPad() {
    const hide = settings.touchHud === 'off' || (settings.touchHud !== 'on' && device !== 'touch') || !menu.hidden;
    if (touchPad.hidden !== hide) {
      touchPad.hidden = hide;
      if (hide) {
        moveTouchId = null;
        aimTouchId = null;
        btnTouches.clear();
        aimInput.joyActive = false;
        aimInput.joyMag = 0;
        const mNub = document.getElementById('joy-move-nub');
        const aNub = document.getElementById('joy-aim-nub');
        if (mNub) mNub.style.transform = 'translate(0px,0px)';
        if (aNub) aNub.style.transform = 'translate(0px,0px)';
        [].forEach.call(touchPad.querySelectorAll('.pad-btn,.joy-base'), (x: HTMLElement) => {
          x.classList.remove('on');
        });
      }
    }
    // Keep mobile Spirit Form button & Spectral skill labels synced live
    const soulBtn = document.getElementById('pad-soul-btn');
    if (soulBtn) {
      const canSoul = !!(hero && P && (hero.soulUnlocked || sandboxActive) && (S.mode === 'hub' || S.mode === 'run'));
      soulBtn.hidden = !canSoul;
      if (canSoul) {
        const locked = (P.soulLockout || 0) > 0;
        soulBtn.classList.toggle('spectral-active', !!P.spectral);
        soulBtn.classList.toggle('soul-locked', !P.spectral && locked);
        const wantLbl = locked ? `Soul ${Math.ceil(P.soulLockout)}s` : P.spectral ? 'Mortal' : 'Soul';
        if (soulBtn.textContent !== wantLbl) soulBtn.textContent = wantLbl;
      }
    }
    if (!hide && P) {
      const sMap: [string, string, string][] = [
        ['s1', 'S1', 'Veil'],
        ['s2', 'S2', 'Ward'],
        ['s3', 'S3', 'Banish']
      ];
      sMap.forEach(([kAttr, normLbl, specLbl]) => {
        const b = touchPad.querySelector(`[data-k="${kAttr}"]`);
        const want = P.spectral ? specLbl : normLbl;
        if (b && b.textContent !== want) b.textContent = want;
      });
      const aimLbl = touchPad.querySelector('#joy-aim .joy-lbl');
      if (aimLbl) {
        const wantAim = P.spectral ? 'SOUL (NO ATK)' : 'AIM · ATK';
        if (aimLbl.textContent !== wantAim) aimLbl.textContent = wantAim;
      }
    }
    const showHint = settings.showKeybinds !== false && menu.hidden && hide;
    if (hint.hidden === showHint) hint.hidden = !showHint;
    const c = menu.hidden ? '' : 'open';
    if (wrap.className !== c) wrap.className = c;
    if (menu.hidden || device !== 'pad') {
      padCursor.setVisible(false);
    }
  }

  let held: Record<string, boolean> = {};
  let moveTouchId: number | null = null;
  let aimTouchId: number | null = null;
  const btnTouches = new Map<number, string>();

  function updateJoystickVisual(id: string, dx: number, dy: number, active: boolean) {
    const base = document.getElementById(id);
    const nub = document.getElementById(id + '-nub');
    if (base) {
      if (active) base.classList.add('on');
      else base.classList.remove('on');
    }
    if (nub) nub.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px)`;
  }

  function touches(e: TouchEvent) {
    if (e.cancelable) e.preventDefault();
    const joyMoveEl = document.getElementById('joy-move');
    const joyAimEl = document.getElementById('joy-aim');

    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (e.type === 'touchstart') {
        const hit = document.elementFromPoint(t.clientX, t.clientY);
        if (joyMoveEl && (hit === joyMoveEl || joyMoveEl.contains(hit)) && moveTouchId === null) {
          moveTouchId = t.identifier;
        } else if (joyAimEl && (hit === joyAimEl || joyAimEl.contains(hit)) && aimTouchId === null) {
          aimTouchId = t.identifier;
        } else if (hit) {
          const btnEl = hit.closest('[data-k]') as HTMLElement | null;
          if (btnEl && touchPad.contains(btnEl)) {
            const kAttr = btnEl.getAttribute('data-k');
            if (kAttr) btnTouches.set(t.identifier, kAttr);
          }
        }
      } else if (e.type === 'touchend' || e.type === 'touchcancel') {
        if (t.identifier === moveTouchId) moveTouchId = null;
        if (t.identifier === aimTouchId) {
          // If quick tap on aim stick without dragging far, fire one aimed shot
          if (aimInput.joyMag <= 0.25 && P) pressed.attack = true;
          aimTouchId = null;
        }
        btnTouches.delete(t.identifier);
      }
    }

    const now: Record<string, boolean> = {};
    btnTouches.forEach((k) => {
      now[k] = true;
    });

    // Process Move Joystick
    let moveFound = false;
    if (moveTouchId !== null && joyMoveEl) {
      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i];
        if (t.identifier === moveTouchId) {
          moveFound = true;
          const r = joyMoveEl.getBoundingClientRect();
          const cx = r.left + r.width / 2,
            cy = r.top + r.height / 2;
          let dx = t.clientX - cx,
            dy = t.clientY - cy;
          const maxR = 34;
          const d = Math.hypot(dx, dy);
          if (d > maxR) {
            dx = (dx / d) * maxR;
            dy = (dy / d) * maxR;
          }
          if (dx < -9) now.left = true;
          if (dx > 9) now.right = true;
          if (dy > 20) now.down = true;
          updateJoystickVisual('joy-move', dx, dy, true);
          break;
        }
      }
    }
    if (!moveFound) {
      moveTouchId = null;
      updateJoystickVisual('joy-move', 0, 0, false);
    }

    // Process Aim & Attack Joystick
    let aimFound = false;
    if (aimTouchId !== null && joyAimEl) {
      for (let i = 0; i < e.touches.length; i++) {
        const t = e.touches[i];
        if (t.identifier === aimTouchId) {
          aimFound = true;
          const r = joyAimEl.getBoundingClientRect();
          const cx = r.left + r.width / 2,
            cy = r.top + r.height / 2;
          let dx = t.clientX - cx,
            dy = t.clientY - cy;
          const maxR = 36;
          const d = Math.hypot(dx, dy);
          if (d > maxR) {
            dx = (dx / d) * maxR;
            dy = (dy / d) * maxR;
          }
          const mag = clamp(d / maxR, 0, 1);
          aimInput.joyActive = true;
          aimInput.joyMag = mag;
          if (d > 6) aimInput.joyAngle = Math.atan2(dy, dx);
          if (mag > 0.25) now.attack = true;
          updateJoystickVisual('joy-aim', dx, dy, true);
          break;
        }
      }
    }
    if (!aimFound) {
      aimTouchId = null;
      aimInput.joyActive = false;
      aimInput.joyMag = 0;
      updateJoystickVisual('joy-aim', 0, 0, false);
    }

    [].forEach.call(touchPad.querySelectorAll('.pad-btn'), (x: HTMLElement) => {
      const k = x.getAttribute('data-k') || '',
        on = !!now[k];
      if (on) x.classList.add('on');
      else x.classList.remove('on');
    });
    ['left', 'right', 'down', 'jump', 'dodge', 'attack', 'use', 'flask', 's1', 's2', 's3', 'bag', 'spectral'].forEach((k) => {
      const on = !!now[k];
      if (on !== !!held[k]) {
        keys[k] = on;
        if (on) pressed[k] = true;
      }
    });
    held = now;
  }

  const PINNACLE_MUSIC_IDS: Record<string, MusicTrackId> = {
    pinnacle_vaelor: 'pinnacle_vaelor',
    pinnacle_nyxara: 'pinnacle_nyxara',
    pinnacle_malakor: 'pinnacle_malakor',
    pinnacle_aurelius: 'pinnacle_aurelius',
    pinnacle_vexarion: 'pinnacle_vexarion'
  };
  const BIOME_MUSIC_IDS: Record<string, MusicTrackId> = {
    whisperwood: 'whisperwood',
    moss_crypt: 'moss_crypt',
    sunken_aqueduct: 'sunken_aqueduct',
    thornmire: 'thornmire',
    obsidian_vault: 'obsidian_vault',
    elder_sanctum: 'elder_sanctum',
    ashen_citadel: 'ashen_citadel'
  };

  function syncMusicTrack() {
    let desired: MusicTrackId = 'hub';
    if (S.mode === 'title') {
      desired = 'title';
    } else if (S.mode === 'hub') {
      desired = 'hub';
    } else if (S.mode === 'run') {
      const livePinnacleId =
        S.pinnacleBoss ||
        (foes.find((f) => f && !f.dead && f.pinnacleBossId)?.pinnacleBossId as string | undefined) ||
        null;
      if (livePinnacleId && PINNACLE_MUSIC_IDS[livePinnacleId]) {
        desired = PINNACLE_MUSIC_IDS[livePinnacleId];
      } else if (S.boss || S.trial || S.secretBoss) {
        desired = 'boss_standard';
      } else {
        desired = BIOME_MUSIC_IDS[S.region] || 'whisperwood';
      }
    }
    musicEngine.setTrack(desired);
    musicEngine.setConfig(settings.musicVolume, settings.musicEnabled, settings.muted, isHushActive());
  }

  function hasGamepadActivity(gp: Gamepad): boolean {
    if (gp.buttons) {
      for (let i = 0; i < gp.buttons.length; i++) {
        const btn = gp.buttons[i];
        if (btn && (btn.pressed || btn.value > 0.35)) return true;
      }
    }
    if (gp.axes) {
      const lim = Math.min(4, gp.axes.length);
      for (let i = 0; i < lim; i++) {
        if (Math.abs(gp.axes[i] || 0) > 0.35) return true;
      }
    }
    return false;
  }

  function selectActiveGamepad(list: (Gamepad | null)[]): Gamepad | null {
    const connected: Gamepad[] = [];
    for (let i = 0; i < list.length; i++) {
      const gp = list[i];
      if (gp && gp.connected) connected.push(gp);
    }
    if (!connected.length) return null;

    // If a different connected gamepad is actively receiving real input, switch to it (preferring standard mapping)
    const activeOthers = connected.filter((gp) => gp.index !== activePadIndex && hasGamepadActivity(gp));
    if (activeOthers.length > 0) {
      const picked = activeOthers.find((gp) => gp.mapping === 'standard') || activeOthers[0];
      const changedId = picked.id !== activePadId;
      activePadIndex = picked.index;
      activePadId = picked.id || `Gamepad #${picked.index}`;
      activePadMapping = picked.mapping || 'non-standard';
      if (changedId) refreshPadPrompts();
      return picked;
    }

    // Otherwise stay locked to our remembered gamepad index while connected
    if (activePadIndex !== null) {
      const current = connected.find((gp) => gp.index === activePadIndex);
      if (current) {
        const nextId = current.id || `Gamepad #${current.index}`;
        const changedId = nextId !== activePadId;
        activePadId = nextId;
        activePadMapping = current.mapping || 'non-standard';
        if (changedId) refreshPadPrompts();
        return current;
      }
    }

    // Pick initial pad: prefer mapping === 'standard' over virtual/headset HIDs
    const preferred =
      connected.find((gp) => gp.mapping === 'standard' && hasGamepadActivity(gp)) ||
      connected.find((gp) => gp.mapping === 'standard') ||
      connected.find((gp) => hasGamepadActivity(gp)) ||
      connected[0];
    if (preferred) {
      const nextId = preferred.id || `Gamepad #${preferred.index}`;
      const changedId = nextId !== activePadId;
      activePadIndex = preferred.index;
      activePadId = nextId;
      activePadMapping = preferred.mapping || 'non-standard';
      if (changedId) refreshPadPrompts();
    }
    return preferred || null;
  }

  function pad() {
    let list: (Gamepad | null)[] = [];
    try {
      list = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
    } catch {
      /* gamepad blocked */
    }
    const p = selectActiveGamepad(list);
    const nowMs = performance.now();

    if (!p) {
      // Do NOT immediately drop out of controller mode on a single missing frame — wait >= 1s
      if (device === 'pad') {
        if (padMissingSince === 0) padMissingSince = nowMs;
        if (nowMs - padMissingSince >= PAD_MISSING_TIMEOUT_MS) {
          padMissingSince = 0;
          activePadIndex = null;
          activePadId = '';
          activePadMapping = '';
          refreshPadPrompts();
          setDevice('keys', false, 'Gamepad missing > 1s');
        }
      }
      return;
    }
    padMissingSince = 0;

    function b(n: number) {
      const btn = p && p.buttons[n];
      return !!(btn && (btn.pressed || btn.value > 0.35));
    }
    const ax = p.axes[0] || 0,
      ay = p.axes[1] || 0;
    const rax = p.axes[2] || 0,
      ray = p.axes[3] || 0;

    const now: Record<string, boolean> = {
      left: ax < -0.42 || b(14),
      right: ax > 0.42 || b(15),
      up: ay < -0.52 || b(12),
      down: ay > 0.52 || b(13),
      dpadLeft: b(14),
      dpadRight: b(15),
      dpadUp: b(12),
      dpadDown: b(13),
      jump: b(0),
      dodge: b(1),
      attack: b(2),
      use: b(3),
      flask: b(4),
      s1: b(5),
      s2: b(6),
      s3: b(7),
      bag: b(9)
    };
    const fresh: Record<string, boolean> = {};
    const released: Record<string, boolean> = {};
    let anyFresh = false;
    let anyHeld = false;
    Object.keys(now).forEach((k) => {
      if (now[k]) anyHeld = true;
      if (now[k] && !padDown[k]) {
        fresh[k] = true;
        anyFresh = true;
      }
      if (!now[k] && padDown[k]) {
        released[k] = true;
      }
    });
    const stickActive = Math.hypot(ax, ay) > 0.35 || Math.hypot(rax, ray) > 0.35;
    padDown = now;

    if (anyFresh || anyHeld || stickActive) {
      lastPadInputAt = nowMs;
      musicEngine.unlock();
      if (device !== 'pad') {
        setDevice('pad', false, anyFresh ? 'Gamepad button press' : 'Gamepad stick/input');
      }
    }

    if (device !== 'pad') {
      padCursor.setVisible(false);
      return;
    }

    // Menu navigation via compact Destiny 2-style analog cursor
    if (!menu.hidden) {
      // Ensure held gameplay keys owned by pad release cleanly when a menu is open
      ['left', 'right', 'down', 'jump', 'attack', 'dodge', 'use', 'flask', 's1', 's2', 's3', 'bag'].forEach((k) => {
        if (padPrev[k]) keys[k] = false;
      });
      const res = padCursor.update(lastFrameDt, menu, {
        lx: ax,
        ly: ay,
        rx: rax,
        ry: ray,
        aDown: !!now.jump,
        aPressed: !!fresh.jump,
        aReleased: !!released.jump,
        bPressed: !!fresh.dodge,
        xPressed: !!fresh.attack,
        yPressed: !!fresh.use,
        lbPressed: !!fresh.flask,
        rbPressed: !!fresh.s1,
        startPressed: !!fresh.bag,
        dpadLeft: !!fresh.dpadLeft,
        dpadRight: !!fresh.dpadRight,
        dpadUp: !!fresh.dpadUp,
        dpadDown: !!fresh.dpadDown
      });
      if ((res.closeRequested || (fresh.bag && !res.overlayConsumedStart)) && S.closable) {
        closeMenu();
      }
      padPrev = now;
      return;
    }

    padCursor.setVisible(false);

    if (Math.hypot(rax, ray) > 0.3 && P) {
      P.aimAngle = Math.atan2(ray, rax);
      P.aimActive = true;
    }

    ['left', 'right', 'down', 'jump', 'attack', 'dodge', 'use', 'flask', 's1', 's2', 's3', 'bag'].forEach((k) => {
      if (now[k] !== !!padPrev[k]) {
        keys[k] = now[k];
        if (now[k]) pressed[k] = true;
      }
    });
    padPrev = now;
  }

  /* ---------- update ---------- */
  function angleDiff(a: number, b: number) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  function physics(o: any, dt: number, usePlats: boolean) {
    const oy = o.y;
    const hw = (o.w || 10) / 2;
    const oh = o.h || 18;
    let wallDir = 0;
    o.x += o.vx * dt;
    if (SOLIDS.length) {
      for (let i = 0; i < SOLIDS.length; i++) {
        const b = SOLIDS[i];
        if (o.x + hw > b.x && o.x - hw < b.x + b.w && oy > b.y + 3 && oy - oh < b.y + b.h - 3) {
          if (o.x < b.x + b.w / 2) {
            o.x = b.x - hw;
            wallDir = 1;
          } else {
            o.x = b.x + b.w + hw;
            wallDir = -1;
          }
          o.vx = 0;
        }
      }
    }
    o.vy += 700 * dt;
    o.y += o.vy * dt;
    let land = false;
    if (o.y >= curFloor) {
      o.y = curFloor;
      o.vy = 0;
      land = true;
    }
    if (SOLIDS.length) {
      for (let i = 0; i < SOLIDS.length; i++) {
        const b = SOLIDS[i];
        if (o.x + hw > b.x + 1 && o.x - hw < b.x + b.w - 1) {
          if (o.vy >= 0 && oy <= b.y + 3 && o.y >= b.y) {
            o.y = b.y;
            o.vy = 0;
            land = true;
          } else if (o.vy < 0 && oy - oh >= b.y + b.h - 3 && o.y - oh < b.y + b.h) {
            o.y = b.y + b.h + oh;
            o.vy = 0;
          }
        }
      }
      // De-embed safety: if knockback or stepped terraces ever leave an entity deeply overlapping a solid, lift/push cleanly out
      if (overlapsAnySolid(o.x, o.y, hw, oh, 0)) {
        const esc = nudgeClearOfSolids(o.x, o.y, hw, oh);
        o.x = esc.x;
        o.y = esc.y;
        if (o.vy > 0) o.vy = 0;
      }
    }
    let standPlat: any = null;
    if (!land && usePlats && o.vy >= 0 && !(o === P && P.dropT > 0)) {
      PLATS.forEach((p) => {
        const tol = p.moving ? 6 : 2;
        if (oy <= p.y + tol && o.y >= p.y - (p.moving ? 2 : 0) && o.x > p.x - 4 && o.x < p.x + p.w + 4) {
          o.y = p.y;
          o.vy = 0;
          land = true;
          standPlat = p;
        }
      });
    }
    o.standPlat = standPlat;
    if (o.x <= 8) {
      o.x = 8;
      if (!land) wallDir = -1;
    } else if (o.x >= WW - 8) {
      o.x = WW - 8;
      if (!land) wallDir = 1;
    }
    // Check 2px adjacency to SOLIDS or room edges while airborne for reliable wall-slide / wall-jump
    if (!land && wallDir === 0) {
      if (o.x <= 10.5) wallDir = -1;
      else if (o.x >= WW - 10.5) wallDir = 1;
      else if (SOLIDS.length) {
        for (let i = 0; i < SOLIDS.length; i++) {
          const b = SOLIDS[i];
          if (o.y > b.y + 4 && o.y - oh < b.y + b.h - 4) {
            if (Math.abs(o.x + hw - b.x) <= 2.5) {
              wallDir = 1;
              break;
            }
            if (Math.abs(o.x - hw - (b.x + b.w)) <= 2.5) {
              wallDir = -1;
              break;
            }
          }
        }
      }
    }
    o.onGround = land;
    o.wallDir = land ? 0 : wallDir;
    return land;
  }
  function touching(a: any, b: any) {
    return Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y > b.y - b.h && b.y > a.y - a.h;
  }

  function attack() {
    // Disembodied Soul cannot perform weapon attacks — Soul Mode is for spirit barriers & puzzles!
    if (P.spectral) {
      P.cd = 0.25;
      fx.push({ ring: [P.x, P.y - 10, 14], c: '#9bf2ea', t: 0.16, maxT: 0.16 });
      if ((P.soulNoAtkWarnT || 0) <= 0) {
        P.soulNoAtkWarnT = 2.2;
        say(P.x, P.y - 30, 'Soul cannot attack — [R] / Mortal to snap back to body', '#9bf2ea');
      }
      return;
    }
    P.cd = ST.cd;
    P.shotCount = (P.shotCount || 0) + 1;
    const ang = P.aimAngle !== undefined ? P.aimAngle : P.face > 0 ? 0 : Math.PI;
    P.face = Math.cos(ang) >= 0 ? 1 : -1;
    const B = BASES[ST.weapon] || {};
    const trCol = weaponTrailColor();
    const extraProj = Math.ceil(boonRank('boon_multistrike') / 2) + boonRank('curse_entropy_crown');
    if (isMelee(ST.weapon)) {
      const reach = (B.reach || 22) * (1 + (B.two ? ST.twoHandReachPct / 100 : 0) + ST.aoePct * 0.003);
      P.swing = 0.16;
      P.reach = reach;
      P.swingAngle = ang;
      sfx(B.two ? 'heavy_swing' : 'swing');
      spawnSlash(P.x, P.y - 10, reach, ang, trCol, B.two ? 6 : 4, B.two ? 0.22 : 0.17);
      if (mpClient.inRoom) {
        mpClient.emitCombatAction({
          zoneId: currentZoneId(),
          kind: 'melee',
          x: P.x,
          y: P.y - 10,
          ang,
          color: trCol,
          reach
        });
      }
      burstParticles(P.x + Math.cos(ang) * (reach * 0.6), P.y - 10 + Math.sin(ang) * (reach * 0.6), B.two ? 11 : 6, trCol, 40, 125, {
        ang,
        spread: 1.5,
        grav: 60,
        size: 2.2,
        altCol: '#ffffff',
        life: 0.26
      });
      foes.slice().forEach((e) => {
        const dx = e.x - P.x,
          dy = e.y - e.h / 2 - (P.y - 10),
          dist = Math.hypot(dx, dy),
          angTo = Math.atan2(dy, dx);
        if (touching(P, e) || (dist < reach + e.w / 2 && Math.abs(angleDiff(angTo, ang)) < 1.25)) strike(e, 1, false, false);
      });
      if (hasU('wave') || hasU('tempusfang')) {
        shoot(0, hasU('tempusfang') ? 0.72 : 0.6, false, true);
        if (mpClient.inRoom) {
          mpClient.emitCombatAction({ zoneId: currentZoneId(), kind: 'shoot', wave: true, x: P.x, y: P.y - 10, ang, color: trCol, spd: 260 });
        }
      }
      if (extraProj > 0 && P.shotCount % 2 === 0) {
        shoot(0, 0.55 + extraProj * 0.08, false, true);
        if (mpClient.inRoom) {
          mpClient.emitCombatAction({ zoneId: currentZoneId(), kind: 'shoot', wave: true, x: P.x, y: P.y - 10, ang, color: trCol, spd: 260 });
        }
      }
    } else if (isSceptre(ST.weapon)) {
      // Sceptres fire tiny, fast, low-damage Command Bolts that mark targets for all summons to focus!
      P.swing = 0.12;
      P.swingAngle = ang;
      sfx('magic');
      const mx = P.x + Math.cos(ang) * 10;
      const my = P.y - 10 + Math.sin(ang) * 10;
      fx.push({ ring: [mx, my, 8], c: '#c98aff', t: 0.12, maxT: 0.12 });
      burstParticles(mx, my, 4, '#c98aff', 25, 80, { ang, spread: 0.8, grav: 8, altCol: '#ffe066', life: 0.18, size: 1.8 });
      const total = 1 + extraProj;
      const cmdMult = ST.sovereignBrand ? 0.15 : 0.28;
      const cmdPierce = (ST.sceptreMarkChain || 0) + (ST.bonusPierce || 0);
      if (mpClient.inRoom) {
        mpClient.emitCombatAction({
          zoneId: currentZoneId(),
          kind: 'shoot',
          magic: true,
          smallMagic: true,
          sceptreMark: true,
          x: P.x,
          y: P.y - 10,
          ang,
          color: '#c98aff',
          count: total,
          spread: 0.12,
          spd: 430
        });
      }
      for (let i = 0; i < total; i++) {
        const off = (i - (total - 1) / 2) * 0.12;
        const sa = ang + off;
        shots.push({
          x: mx,
          y: my,
          vx: Math.cos(sa) * 430,
          vy: Math.sin(sa) * 430,
          ang: sa,
          mine: true,
          magic: true,
          smallMagic: true,
          sceptreMark: true,
          mult: cmdMult,
          t: 1.35,
          hits: [],
          pierce: cmdPierce,
          col: '#c98aff'
        });
      }
    } else if (isMagic(ST.weapon)) {
      P.swing = 0.14;
      P.swingAngle = ang;
      sfx('magic');
      const mx = P.x + Math.cos(ang) * 10;
      const my = P.y - 10 + Math.sin(ang) * 10;
      fx.push({ ring: [mx, my, 12], c: trCol, t: 0.14, maxT: 0.14 });
      burstParticles(mx, my, 7, trCol, 30, 100, { ang, spread: 1.2, grav: 15, altCol: '#ffffff', life: 0.25 });
      let magicCount = 1;
      let magicSpread = 0.16;
      let magicSmall = ST.weapon === 'wand';
      if (ST.weapon === 'wand' && hasU('spark')) {
        const total = 2 + extraProj;
        magicCount = total;
        magicSpread = 0.18;
        magicSmall = true;
        for (let i = 0; i < total; i++) {
          const off = (i - (total - 1) / 2) * 0.18;
          shoot(off, 0.75, true, false, true);
        }
      } else if (hasU('unmaking')) {
        const total = 2 + extraProj;
        magicCount = total;
        magicSpread = 0.14;
        magicSmall = false;
        for (let i = 0; i < total; i++) {
          const off = (i - (total - 1) / 2) * 0.14;
          shoot(off, 0.92, true, false, false);
        }
      } else if (extraProj > 0) {
        const total = 1 + extraProj;
        magicCount = total;
        magicSpread = 0.16;
        for (let i = 0; i < total; i++) {
          const off = (i - (total - 1) / 2) * 0.16;
          shoot(off, 0.85, true, false, ST.weapon === 'wand');
        }
      } else {
        shoot(0, 1, true, false, ST.weapon === 'wand');
      }
      if (mpClient.inRoom) {
        mpClient.emitCombatAction({
          zoneId: currentZoneId(),
          kind: 'shoot',
          magic: true,
          smallMagic: magicSmall,
          x: P.x,
          y: P.y - 10,
          ang,
          color: trCol,
          count: magicCount,
          spread: magicSpread,
          spd: B.spd || 210
        });
      }
    } else if (hasU('split') || hasU('eclipsefeather')) {
      P.swing = 0.12;
      P.swingAngle = ang;
      sfx('shoot');
      burstParticles(P.x + Math.cos(ang) * 8, P.y - 10 + Math.sin(ang) * 8, 7, trCol, 45, 120, { ang, spread: 0.95, grav: 40, life: 0.22 });
      const total = (hasU('eclipsefeather') ? 5 : 3) + extraProj;
      const sp = hasU('eclipsefeather') ? 0.12 : 0.15;
      for (let i = 0; i < total; i++) {
        const off = (i - (total - 1) / 2) * sp;
        shoot(off, hasU('eclipsefeather') ? 0.68 : 0.62);
      }
      if (mpClient.inRoom) {
        mpClient.emitCombatAction({
          zoneId: currentZoneId(),
          kind: 'shoot',
          x: P.x,
          y: P.y - 10,
          ang,
          color: trCol,
          count: total,
          spread: sp,
          spd: B.spd || 350
        });
      }
    } else {
      P.swing = 0.12;
      P.swingAngle = ang;
      sfx('shoot');
      burstParticles(P.x + Math.cos(ang) * 8, P.y - 10 + Math.sin(ang) * 8, 5, trCol, 35, 95, { ang, spread: 0.7, grav: 35, life: 0.2 });
      let arrowCount = 1;
      if (extraProj > 0) {
        const total = 1 + extraProj;
        arrowCount = total;
        for (let i = 0; i < total; i++) {
          const off = (i - (total - 1) / 2) * 0.13;
          shoot(off, 0.82);
        }
      } else {
        shoot(0, 1);
      }
      if (ST.deadeye3rd && P.shotCount % 3 === 2) {
        shoot(-0.12, 0.75);
        arrowCount++;
      }
      if (mpClient.inRoom) {
        mpClient.emitCombatAction({
          zoneId: currentZoneId(),
          kind: 'shoot',
          x: P.x,
          y: P.y - 10,
          ang,
          color: trCol,
          count: arrowCount,
          spread: 0.13,
          spd: B.spd || 350
        });
      }
    }
  }
  function shoot(angleOffset: number, mult: number, magic?: boolean, wave?: boolean, smallMagic?: boolean) {
    const B = BASES[ST.weapon] || {};
    const spd = wave ? 260 : B.spd || (magic ? 210 : 350);
    const baseAng = P.aimAngle !== undefined ? P.aimAngle : P.face > 0 ? 0 : Math.PI;
    const ang = baseAng + angleOffset;
    let pierce = wave ? 99 : 0;
    if (!magic && !wave) {
      if (hasU('pierce') || hasU('siege') || hasU('eclipsefeather')) pierce = 99;
      else pierce = (B.pierce || 0) + (hero.cls === 'ranger' ? 1 : 0) + (ST.bonusPierce || 0);
    }
    shots.push({
      x: P.x + Math.cos(ang) * 6,
      y: P.y - 10 + Math.sin(ang) * 6,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      ang,
      mine: true,
      magic,
      smallMagic,
      wave,
      mult,
      t: wave ? 0.75 : 1.6,
      hits: [],
      pierce,
      col: weaponTrailColor()
    });
  }

  function openChest(ch: any) {
    ch.opened = true;
    sfx('loot');
    const d = S.depth || 1;
    const gGain = Math.round(ri(12, 24) + d * 6);
    hero.gold = (hero.gold || 0) + gGain;
    hero.shards = (hero.shards || 0) + 1;
    say(ch.x, ch.y - 24, `+${gGain}g · +1 Shard`, '#7fe0ff');
    if (Math.random() < 0.75) loot(makeItem(d, { rarity: Math.random() < 0.35 ? 3 : 2 }));
    else hero.craft.aug = (hero.craft.aug || 0) + 1;
    if (Math.random() < 0.22) dropSupportGem(d);
  }

  function openSecret(sc: any) {
    sc.opened = true;
    sc.discovered = true;
    sfx('loot');
    const d = S.depth || 1;
    if (sc.kind === 'reliquary') {
      const sh = ri(1, 2);
      hero.shards = (hero.shards || 0) + sh;
      hero.craft.aug = (hero.craft.aug || 0) + 1;
      say(sc.x, sc.y - 26, `Secret Reliquary! +${sh} Shards · +1 Augment`, '#7fa8ff');
      if (Math.random() < 0.6) loot(makeItem(d, { minRarity: 1 }));
    } else if (sc.kind === 'shrine') {
      P.hp = ST.maxLife;
      P.shrineBuffT = 22;
      ST = stats();
      say(sc.x, sc.y - 26, 'Secret Shrine! Full Heal +35% Dmg', '#54d17a');
    } else if (sc.kind === 'spite_echo') {
      const spGain = Math.round((ri(6, 12) + d * 1.5) * (1 + (ST.spiteGainPct || 0) / 100));
      save.spite = (save.spite || 0) + spGain;
      save.totalSpite = (save.totalSpite || 0) + spGain;
      persist();
      say(sc.x, sc.y - 26, `Spite Echo! +${spGain} Spite`, '#d9a8ff');
    } else {
      const gGain = Math.round(ri(28, 48) + d * 12);
      hero.gold = (hero.gold || 0) + gGain;
      say(sc.x, sc.y - 26, `Hidden Vault! +${gGain}g`, '#ffe066');
      loot(makeItem(d, { minRarity: 2, rarity: Math.random() < 0.35 ? 3 : 2 }));
    }
  }

  function update(dt: number) {
    S.t += dt;

    // Update moving platforms smoothly every frame
    PLATS.forEach((p) => {
      if (!p.moving) return;
      const ox = p.x;
      const oy = p.y;
      const ph = S.t * (p.moveSpd || 1) + (p.movePhase || 0);
      const amp = p.moveAmp || 60;
      p.x = p.moveAxis === 'y' ? p.baseX || ox : (p.baseX || ox) + Math.sin(ph) * amp;
      p.y = p.moveAxis === 'y' ? (p.baseY || oy) + Math.sin(ph) * amp : p.baseY || oy;
      p.dx = p.x - ox;
      p.dy = p.y - oy;
    });

    // Pinnacle Boss Unique Opening Cinematic (pauses combat, pans camera smoothly to boss, boss is fully visible & animated!)
    if (S.cinematic && S.cinematic.t > 0) {
      S.cinematic.t -= dt;
      const pbFoe = foes.find((f) => f.pinnacleBossId);
      if (pbFoe) {
        const targetCamX = clamp(pbFoe.x - W * 0.62, 0, Math.max(0, WW - W));
        const targetCamY = clamp(pbFoe.y - pbFoe.h * 0.5 - H * 0.55, 0, Math.max(0, WH - H));
        cam += (targetCamX - cam) * Math.min(1, dt * 5.2);
        camY += (targetCamY - camY) * Math.min(1, dt * 5.2);
      }
      if (!S.cinematic.roared && S.cinematic.t < S.cinematic.max * 0.56) {
        S.cinematic.roared = true;
        sfx('boss_roar');
        addShake(7.5, 0.42);
        if (pbFoe) {
          fx.push({ ring: [pbFoe.x, pbFoe.y - pbFoe.h / 2, 74], c: pbFoe.color || '#ffe066', t: 0.48, maxT: 0.48 });
          burstParticles(pbFoe.x, pbFoe.y - pbFoe.h / 2, 20, pbFoe.color || '#ffe066', 65, 190, { grav: 60, altCol: '#ffffff', size: 3 });
        }
      }
      if (pressed.jump || pressed.use || pressed.attack || pressed.dodge || mouse) {
        S.cinematic.t = 0;
      }
      if (S.cinematic.t <= 0) {
        S.cinematic = null;
        if (P) P.inv = Math.max(P.inv, 0.75);
      }
      return;
    }

    if (P.standPlat && P.standPlat.moving && P.onGround) {
      P.x = clamp(P.x + (P.standPlat.dx || 0), 8, WW - 8);
      P.y += P.standPlat.dy || 0;
    }

    P.cd -= dt;
    P.inv -= dt;
    P.roll -= dt;
    P.rollCd -= dt;
    P.swing -= dt;
    P.open -= dt;
    if (P.dropT > 0) P.dropT -= dt;
    if (P.chillT > 0) P.chillT -= dt;
    if (P.coyoteT > 0) P.coyoteT -= dt;
    if (P.jumpBuf > 0) P.jumpBuf -= dt;
    if (P.wallJumpLock > 0) P.wallJumpLock -= dt;
    for (let si = 0; si < 3; si++) if (P.skillCds[si] > 0) P.skillCds[si] = Math.max(0, P.skillCds[si] - dt);
    if (P.metaCds) {
      (['cast_on_crit', 'cast_on_evade', 'cast_on_ailment'] as CastOnGemId[]).forEach((mk) => {
        if ((P.metaCds[mk] || 0) > 0) P.metaCds[mk] = Math.max(0, P.metaCds[mk] - dt);
      });
    }
    if (delayedActions.length) {
      const ready: (() => void)[] = [];
      for (let di = delayedActions.length - 1; di >= 0; di--) {
        delayedActions[di].t -= dt;
        if (delayedActions[di].t <= 0) {
          ready.push(delayedActions[di].fn);
          delayedActions.splice(di, 1);
        }
      }
      ready.forEach((fn) => fn());
    }
    let buffExpired = false;
    if (P.warcryT > 0) {
      P.warcryT -= dt;
      if (P.warcryT <= 0) buffExpired = true;
    }
    if (P.frenzyT > 0) {
      P.frenzyT -= dt;
      if (P.frenzyT <= 0) {
        P.frenzy = 0;
        buffExpired = true;
      }
    }
    if (P.overdriveT > 0) {
      P.overdriveT -= dt;
      if (P.overdriveT <= 0) buffExpired = true;
    }
    if (P.shadowT > 0) {
      P.shadowT -= dt;
      if (P.shadowT <= 0) buffExpired = true;
    }
    if (P.skillHasteT > 0) {
      P.skillHasteT -= dt;
      if (P.skillHasteT <= 0) buffExpired = true;
    }
    if (P.shrineBuffT > 0) {
      P.shrineBuffT -= dt;
      if (P.shrineBuffT <= 0) buffExpired = true;
    }
    if (P.momentumT > 0) {
      P.momentumT -= dt;
      if (P.momentumT <= 0 && P.momentum > 0) {
        P.momentum = 0;
        buffExpired = true;
      }
    }
    if (P.wallBuffT > 0) {
      P.wallBuffT -= dt;
      if (P.wallBuffT <= 0) buffExpired = true;
    }
    if (P.frostStepT > 0) {
      P.frostStepT -= dt;
      if (P.frostStepT <= 0) buffExpired = true;
    }
    if (P.reaperT > 0) {
      P.reaperT -= dt;
      if (P.reaperT <= 0 && P.reaperStacks > 0) {
        P.reaperStacks = 0;
        buffExpired = true;
      }
    }
    if (P.aegisT > 0) {
      P.aegisT -= dt;
      if (P.aegisT <= 0) buffExpired = true;
    }
    if (P.flaskBuffs) {
      for (const fk in P.flaskBuffs) {
        if (P.flaskBuffs[fk] > 0) {
          P.flaskBuffs[fk] -= dt;
          if (P.flaskBuffs[fk] <= 0) {
            delete P.flaskBuffs[fk];
            buffExpired = true;
          }
        }
      }
    }
    if (P.flaskModBuffs) {
      for (const mk in P.flaskModBuffs) {
        if (P.flaskModBuffs[mk] && P.flaskModBuffs[mk].t > 0) {
          P.flaskModBuffs[mk].t -= dt;
          if (P.flaskModBuffs[mk].t <= 0) {
            delete P.flaskModBuffs[mk];
            buffExpired = true;
          }
        }
      }
    }
    if (P.soulLockout > 0) P.soulLockout = Math.max(0, P.soulLockout - dt);
    if ((P.soulNoAtkWarnT || 0) > 0) P.soulNoAtkWarnT = Math.max(0, P.soulNoAtkWarnT - dt);
    if (P.soulFractureT > 0) {
      P.soulFractureT = Math.max(0, P.soulFractureT - dt);
      if (P.soulFractureT <= 0) buffExpired = true;
    }
    if (P.soulPhaseT > 0) {
      P.soulPhaseT = Math.max(0, P.soulPhaseT - dt);
      if (P.soulPhaseT <= 0) buffExpired = true;
    }
    if (P.soulTetherT > 0) {
      P.soulTetherT = Math.max(0, P.soulTetherT - dt);
      if (P.soulTetherT <= 0) buffExpired = true;
    }
    if (P.soulChronoT > 0) {
      P.soulChronoT = Math.max(0, P.soulChronoT - dt);
      if (P.soulChronoT <= 0) buffExpired = true;
    }
    if (P.spectralCds) {
      for (let si = 0; si < 3; si++) if (P.spectralCds[si] > 0) P.spectralCds[si] = Math.max(0, P.spectralCds[si] - dt);
    }
    // Energy Shield recharge after 5.0s out-of-combat delay (reducible via Skill Web / gear)
    if ((P.esUninterruptedT || 0) > 0) {
      P.esUninterruptedT = Math.max(0, P.esUninterruptedT - dt);
    }
    if (ST.maxES > 0) {
      if ((P.esDelay || 0) > 0) {
        P.esDelay = Math.max(0, P.esDelay - dt);
        if (P.esDelay <= 0 && (P.es || 0) < ST.maxES) {
          P.esRecharging = true;
          if (ST.wickedWard) P.esUninterruptedT = 1.5;
        }
      } else if ((P.es || 0) < ST.maxES) {
        if (!P.esRecharging) {
          P.esRecharging = true;
          if (ST.wickedWard) P.esUninterruptedT = 1.5;
        }
        const esRate = ST.maxES * ES_BASE_RECHARGE_RATE * Math.max(0.25, 1 + (ST.esRechargePct || 0) / 100);
        P.es = Math.min(ST.maxES, (P.es || 0) + esRate * dt);
        if (P.es >= ST.maxES) P.esRecharging = false;
      } else {
        P.esRecharging = false;
      }
    } else {
      P.es = 0;
      P.esRecharging = false;
    }
    // Tick Death Bursts, Level-Up Pulses & Hit Vignette
    for (let di = deathAnims.length - 1; di >= 0; di--) {
      deathAnims[di].t -= dt;
      if (deathAnims[di].t <= 0) deathAnims.splice(di, 1);
    }
    for (let li = lvlPulses.length - 1; li >= 0; li--) {
      lvlPulses[li].t -= dt;
      if (lvlPulses[li].t <= 0) lvlPulses.splice(li, 1);
    }
    if (hitVignetteT > 0) hitVignetteT = Math.max(0, hitVignetteT - dt);

    // Tick Sceptre Command Target Mark
    if ((S.minionMarkT || 0) > 0) {
      S.minionMarkT = Math.max(0, S.minionMarkT - dt);
      const maxMarkRange = S.minionMark && S.minionMark.type === 'dummy' ? 235 : 310;
      if (S.minionMarkT <= 0 || !S.minionMark || S.minionMark.dead || Math.hypot(S.minionMark.x - P.x, S.minionMark.y - P.y) > maxMarkRange) {
        S.minionMark = null;
        S.minionMarkT = 0;
      }
    } else if (S.minionMark) {
      S.minionMark = null;
    }

    // Trial 3 Closing Sandstorm Walls accelerating haste & CDR for BOTH player and boss!
    if (S.mode === 'run' && S.trial === 3 && !S.done) {
      const shrinkSpd = 12.5;
      const maxWall = WW * 0.34;
      S.sandstormL = Math.min(maxWall, (S.sandstormL || 0) + shrinkSpd * dt);
      S.sandstormR = Math.max(WW - maxWall, (S.sandstormR !== undefined ? S.sandstormR : WW) - shrinkSpd * dt);
      const stormProgress = clamp((S.sandstormL || 0) / Math.max(1, maxWall), 0, 1);
      // Accelerated CDR for player & boss speed
      if (stormProgress > 0.05) {
        for (let si = 0; si < 3; si++) if (P.skillCds[si] > 0) P.skillCds[si] = Math.max(0, P.skillCds[si] - dt * stormProgress * 0.9);
        foes.forEach((f) => {
          if (f.type === 'boss' && !f.dead) f.spdMult = 1.05 + stormProgress * 0.65;
        });
      }
      if (P.x < S.sandstormL || P.x > S.sandstormR) {
        damagePlayer(18 * dmgScale(S.depth || 1), undefined, false, 'fire', 0.6);
      }
    }

    // Passive Essence Minions AI (Summoner & Sceptre innate minions) with Player Leashing, Teleport & Sceptre Mark Priority
    if (minions.length && S.mode !== 'dead') {
      const mSpdMult = 1 + (ST.minionSpdPct || 0) / 100;
      const mDmgMult = 1 + (ST.minionDmgPct || 0) / 100;
      // When detached in Soul Mode, passive minions anchor & guard around your resting Mortal Body!
      const anchorX = P.spectral && P.bodyActive && Number.isFinite(P.bodyX) ? P.bodyX : P.x;
      const anchorY = P.spectral && P.bodyActive && Number.isFinite(P.bodyY) ? P.bodyY : P.y;
      const validMark =
        S.minionMark &&
        !S.minionMark.dead &&
        S.minionMark.born <= 0 &&
        (S.minionMarkT || 0) > 0 &&
        Math.hypot(S.minionMark.x - anchorX, S.minionMark.y - anchorY) < (S.minionMark.type === 'dummy' ? 230 : 280)
          ? S.minionMark
          : null;
      minions.forEach((m, mi) => {
        if (m.respawnT > 0) {
          m.respawnT -= dt;
          if (m.respawnT <= 0) {
            m.hp = m.maxHp;
            const rs = nudgeClearOfSolids(clamp(anchorX + (mi % 2 === 0 ? -24 : 24), 20, WW - 20), anchorY, 7, 16);
            m.x = rs.x;
            m.y = rs.y;
          }
          return;
        }
        const bp = MINION_BLUEPRINTS[m.archId as MinionArchetypeId];
        if (!bp) return;
        const isFlying = bp.role === 'flyer';
        const homeX = clamp(anchorX + (mi % 2 === 0 ? -1 : 1) * (24 + Math.floor(mi / 2) * 18), 20, WW - 20);
        const homeY = isFlying ? Math.max(40, anchorY - 24 - (mi % 3) * 8) : anchorY;
        // Teleport / Leash minion immediately if it gets too far from its anchor (prevents getting stuck on dummies or distant foes)
        if (Math.hypot(m.x - anchorX, m.y - anchorY) > 295) {
          fx.push({ ring: [m.x, m.y - 10, 12], c: bp.color, t: 0.16, maxT: 0.16 });
          const safeHome = nudgeClearOfSolids(homeX, homeY, 7, 16, { flyer: isFlying });
          m.x = safeHome.x;
          m.y = safeHome.y;
          m.face = P.face || 1;
          fx.push({ ring: [m.x, m.y - 10, 14], c: '#c98aff', t: 0.18, maxT: 0.18 });
          burstParticles(m.x, m.y - 10, 5, bp.color, 25, 75, { grav: 0, altCol: '#ffffff', life: 0.2, size: 2 });
        }
        // Prioritize Sceptre-Marked foe; otherwise pick nearest foe near the anchor!
        const target =
          validMark ||
          foes
            .filter((f) => !f.dead && f.born <= 0 && Math.hypot(f.x - anchorX, f.y - anchorY) < (f.type === 'dummy' ? 210 : 265))
            .sort((a, b) => Math.hypot(a.x - anchorX, a.y - anchorY) - Math.hypot(b.x - anchorX, b.y - anchorY))[0];
        const tx = target ? target.x : homeX;
        const ty = target ? (isFlying ? Math.max(40, target.y - target.h - 14) : target.y) : homeY;
        const dist = Math.hypot(tx - m.x, ty - m.y);
        const spd = bp.speed * mSpdMult;
        if (dist > (target ? bp.range * 0.78 : 14)) {
          m.x = clamp(m.x + ((tx - m.x) / Math.max(1, dist)) * spd * dt, 16, WW - 16);
          m.y = clamp(m.y + ((ty - m.y) / Math.max(1, dist)) * spd * dt, 36, curFloor);
          m.face = tx >= m.x ? 1 : -1;
        }
        m.cd = Math.max(0, (m.cd || 0) - dt * mSpdMult);
        if (target && dist <= bp.range + 14 && m.cd <= 0) {
          m.cd = bp.atkCd;
          const isMarkedTgt = !!(validMark && target === validMark);
          const markDmgMult = isMarkedTgt ? 1 + (15 + (ST.minionMarkedDmgPct || 0)) / 100 : 1;
          const critChance = (ST.minionCrit || 8) + (isMarkedTgt && ST.sovereignBrand ? 10 : 0);
          const isCrit = Math.random() * 100 < critChance;
          const dmg = Math.max(8, ST.damage * bp.dmgRatio) * mDmgMult * markDmgMult * (isCrit ? 1.65 : 1);
          if (bp.role === 'ranged' || bp.role === 'flyer') {
            const ang = Math.atan2(target.y - target.h / 2 - (m.y - 10), target.x - m.x);
            shots.push({
              x: m.x,
              y: m.y - 10,
              vx: Math.cos(ang) * 320,
              vy: Math.sin(ang) * 320,
              ang,
              mine: true,
              magic: true,
              smallMagic: true,
              mult: Math.max(0.25, dmg / Math.max(1, ST.damage)),
              t: 1.1,
              hits: [],
              pierce: 0,
              col: bp.color
            });
          } else {
            hurt(target, dmg, isCrit ? '#ffd23f' : bp.color);
            fx.push({ ring: [target.x, target.y - target.h / 2, 18], c: bp.color, t: 0.16, maxT: 0.16 });
            if (target.hp <= 0) kill(target);
          }
        }
      });
    }

    // Multiplayer Real-Time Movement Broadcast (~20Hz smooth sync with aim, ground, roll & swing)
    if (mpClient.inRoom && hero && P) {
      mpClient.emitMovement({
        x: P.x,
        y: P.y,
        vx: P.vx || 0,
        vy: P.vy || 0,
        face: (P.face >= 0 ? 1 : -1) as -1 | 1,
        aimAngle: P.aimAngle !== undefined ? P.aimAngle : P.face >= 0 ? 0 : Math.PI,
        onGround: !!P.onGround,
        roll: P.roll || 0,
        swing: P.swing || 0,
        hp: P.hp,
        maxHp: ST.maxLife,
        es: P.es || 0,
        maxEs: ST.maxES || 0,
        spectral: !!P.spectral,
        zoneId: currentZoneId(),
        lvl: hero.lvl || 1,
        prestige: hero.prestige || 0,
        rarityLuck: ST.rarityPct || 0
      });
    }

    if (buffExpired || statsDirty) {
      ST = stats();
      statsDirty = false;
    }

    // Rising Flood Mechanic (Unique Astrolabe: The Drowning Cistern)
    if (S.mode === 'run' && !S.done && !S.boss && S.astStats?.mechanic === 'rising_water' && S.floodY !== undefined) {
      const riseSpd = 12.5 + Math.max(0, (S.room || 1) - 1) * 1.4;
      S.floodY = Math.max(76, S.floodY - riseSpd * dt);
      if (P.y > S.floodY + 8) {
        P.vx *= 0.92;
        S.floodTick = (S.floodTick || 0) + dt;
        if (Math.random() < dt * 8 && fx.length < MAX_FX) {
          fx.push({ p: [P.x + rnd(-8, 8), P.y - rnd(4, 16), rnd(-10, 10), -rnd(22, 48)], c: '#7fe0ff', t: 0.45, maxT: 0.45, sz: 2.5, grav: -30 });
        }
        if (S.floodTick >= 0.72) {
          S.floodTick = 0;
          if (!sbFlags().godMode) {
            const drownDmg = Math.max(5, Math.round(ST.maxLife * 0.085));
            P.hp -= drownDmg;
            sfx('hurt');
            say(P.x, P.y - 26, `-${drownDmg} DROWNING! CLIMB UP!`, '#38bdf8');
            if (P.hp <= 0) {
              die();
              return;
            }
          }
        }
      } else {
        S.floodTick = 0;
      }
    }

    if (ST.regen > 0 && S.mode === 'run' && !S.done) {
      P.regenTick = (P.regenTick || 0) + dt;
      if (P.regenTick >= 0.5) {
        P.regenTick = 0;
        const astH = S.astStats ? S.astStats.healMult : 1;
        P.hp = Math.min(ST.maxLife, P.hp + ST.regen * 0.5 * astH);
      }
    }
    if (pressed.flask) useFlask();
    if (pressed.f1) useFlask(0);
    if (pressed.f2) useFlask(1);
    if (pressed.f3) useFlask(2);
    if (pressed.f4) useFlask(3);
    if (pressed.f5) useFlask(4);
    if (pressed.s1) useSkill(0);
    if (pressed.s2) useSkill(1);
    if (pressed.s3) useSkill(2);

    // Momentum & Movement Engine (smooth acceleration, air momentum preservation, wall-slide, wall-jump, variable jump)
    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0),
      chillMult = P.chillT > 0 ? 0.72 : 1,
      hubBoost = S.mode === 'hub' ? 1.38 : 1,
      spd = 112 * (1 + ST.move / 100) * chillMult * hubBoost;
    if (dir && P.roll <= 0 && !aimInput.joyActive) P.face = dir;

    const dreadVault = boonRank('curse_dread_vault');
    if (P.roll > 0) {
      P.vx = P.face * (dreadVault > 0 ? 320 : 278);
    } else if (P.wallJumpLock > 0) {
      // Preserve crisp wall-jump horizontal kick briefly while allowing light air steering
      if (dir) P.vx += dir * 420 * dt;
    } else {
      const targetVx = dir * spd;
      const accel = P.onGround ? (P.onFrost ? (dir ? 320 : 190) : dir ? 1280 : 1480) : dir ? 780 : 260;
      if (P.vx < targetVx) P.vx = Math.min(targetVx, P.vx + accel * dt);
      else if (P.vx > targetVx) P.vx = Math.max(targetVx, P.vx - accel * dt);
    }

    // Build momentum while sprinting or chaining wall-jumps/dodges
    if (Math.abs(P.vx) > spd * 0.82 && dir !== 0) {
      P._momBuild = (P._momBuild || 0) + dt;
      if (P._momBuild >= 0.75) {
        P._momBuild = 0;
        const nextMom = Math.min(5, (P.momentum || 0) + 1);
        if (nextMom !== P.momentum) {
          P.momentum = nextMom;
          ST = stats();
        }
        P.momentumT = 2.6;
      } else if (P.momentum > 0) {
        P.momentumT = Math.max(P.momentumT, 1.8);
      }
    } else {
      P._momBuild = Math.max(0, (P._momBuild || 0) - dt * 0.7);
    }

    if (Math.abs(P.vx) > 12 && P.onGround) {
      const prevStep = Math.floor(P.walkT / 3.4);
      P.walkT += dt * 11;
      if (Math.floor(P.walkT / 3.4) !== prevStep) sfx('step');
    } else P.walkT = 0;

    if ((pressed.down || (keys.down && Math.abs(P.vy) < 4)) && P.y < curFloor - 2) {
      P.dropT = 0.24;
      P.y += 2;
    }

    if (aimInput.joyActive && aimInput.joyMag > 0.14) {
      P.aimAngle = aimInput.joyAngle;
      P.face = Math.cos(P.aimAngle) >= 0 ? 1 : -1;
      P.aimActive = true;
    } else if (device === 'keys' && (mouse || Date.now() - aimInput.mouseAt < 3500)) {
      const wx = cam + aimInput.mouseX;
      const wy = camY + aimInput.mouseY;
      P.aimAngle = Math.atan2(wy - (P.y - 10), wx - P.x);
      P.aimActive = true;
    } else if (!P.aimActive) {
      P.aimAngle = P.face > 0 ? 0 : Math.PI;
    }

    // Wall-slide check while airborne against walls/solids
    P.wallSlide = !P.onGround && P.wallDir !== 0 && P.vy > 0 && P.roll <= 0;
    if (P.wallSlide) {
      P.vy = Math.min(P.vy, 76);
      if (Math.random() < 0.28) {
        fx.push({ ring: [P.x + P.wallDir * 5, P.y - 8, 3], c: '#cfd6eb', t: 0.14 });
      }
    }

    // Jump buffering, Coyote Time, Wall-Jump & Variable Jump Height
    if (pressed.jump) P.jumpBuf = 0.14;
    const maxJumps = hasU('sky') ? 3 : 2;
    if (P.jumpBuf > 0) {
      if (P.onGround || P.coyoteT > 0) {
        P.vy = -260;
        P.jumpHoldT = 0.28;
        P.jumps = maxJumps - 1;
        P.onGround = false;
        P.coyoteT = 0;
        P.jumpBuf = 0;
        sfx('jump');
        burstParticles(P.x, P.y - 1, 5, '#cfd6eb', 25, 70, { grav: 120, size: 2, life: 0.22 });
        if (Math.abs(P.vx) > spd * 0.7) P.vx *= 1.08;
      } else if (P.wallDir !== 0) {
        // Wall-Jump off room wall or solid pillar!
        const pushDir = -P.wallDir;
        P.vx = pushDir * Math.max(198, spd * 1.48);
        P.face = pushDir;
        P.vy = -270;
        P.jumpHoldT = 0.26;
        P.wallJumpLock = 0.14;
        P.jumps = Math.max(P.jumps, 1);
        P.wallSlide = false;
        P.jumpBuf = 0;
        P.momentum = Math.min(5, (P.momentum || 0) + 1);
        P.momentumT = 3.0;
        sfx('walljump');
        fx.push({ ring: [P.x - pushDir * 5, P.y - 9, 14], c: '#7fe0ff', t: 0.2, maxT: 0.2 });
        burstParticles(P.x - pushDir * 5, P.y - 9, 8, '#7fe0ff', 40, 120, { grav: 110, altCol: '#ffffff', size: 2.2 });
        const wrk = boonRank('boon_wallrunner');
        if (wrk > 0 && !P.spectral) {
          P.wallBuffT = 4.5;
          blast(P.x, P.y - 10, 48 + wrk * 8, 0.55 + wrk * 0.2, '#7fe0ff');
        }
        if (dreadVault > 0 && !P.spectral) {
          blast(P.x, P.y - 10, 56, 0.75 * dreadVault, '#c98aff');
        }
        ST = stats();
      } else if (P.jumps > 0) {
        // Air jump with momentum carry
        P.vy = -246;
        P.jumpHoldT = 0.22;
        P.jumps--;
        P.jumpBuf = 0;
        sfx('jump');
        fx.push({ ring: [P.x, P.y - 2, 12], c: '#a4b4d4', t: 0.16, maxT: 0.16 });
        burstParticles(P.x, P.y - 2, 6, '#a4b4d4', 30, 85, { grav: 80, size: 2, life: 0.22 });
      }
    }

    // Hold jump for first ~0.28s for higher apex; release early for crisp short hop
    if (P.jumpHoldT > 0) {
      if (keys.jump && P.vy < 0) {
        P.vy -= 510 * dt;
        P.jumpHoldT -= dt;
      } else {
        if (P.vy < -115) P.vy *= 0.64;
        P.jumpHoldT = 0;
      }
    }

    if (pressed.dodge && (sbFlags().noCooldowns || P.rollCd <= 0)) {
      P.roll = dreadVault > 0 ? 0.28 : 0.22;
      P.inv = Math.max(P.inv, dreadVault > 0 ? 0.38 : 0.32);
      const dreadCdMult = dreadVault > 0 ? 1 + dreadVault * 0.4 : 1;
      P.rollCd = sbFlags().noCooldowns ? 0 : (0.7 * dreadCdMult) / Math.max(0.35, 1 + ST.dodgeCd / 100);
      P.open = ST.shadowDance ? 1.4 : 1.0;
      P.momentum = Math.min(5, (P.momentum || 0) + 1);
      P.momentumT = 2.6;
      sfx('dodge');
      if (!P.spectral) chargeCastOnMeter('cast_on_evade', 28);
      burstParticles(P.x, P.y - 8, 8, P.spectral ? '#9bf2ea' : '#7fe0ff', 35, 110, { grav: 40, altCol: '#ffffff', size: 2, life: 0.25 });
      if (ST.shadowDance) {
        P.shadowT = 3;
      }
      if (!P.spectral) {
        if (ST.dodgeBlast) blast(P.x, P.y - 9, 58, 1.2, '#d9a8ff');
        if (hasU('rolls')) blast(P.x, P.y - 9, 55, 0.9, '#d9a8ff');
        if (dreadVault > 0) blast(P.x, P.y - 9, 68, 0.95 * dreadVault, '#d9a8ff');
        const fsRk = boonRank('boon_frost_step');
        if (fsRk > 0) {
          P.frostStepT = 3.5;
          fx.push({ ring: [P.x, P.y - 9, 64 + fsRk * 10], c: '#7fe0ff', t: 0.24 });
          foes.forEach((f) => {
            if (!f.dead && f.born <= 0 && Math.hypot(f.x - P.x, f.y - P.y) < 68 + fsRk * 10) {
              f.st.chill = { t: 3.5, n: 2 };
              strike(f, 0.55 + fsRk * 0.22, true);
            }
          });
        }
        const tdRk = boonRank('boon_tempest_dodge');
        if (tdRk > 0) {
          const tgts = foes
            .filter((f) => !f.dead && f.born <= 0 && Math.hypot(f.x - P.x, f.y - P.y) < 220)
            .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))
            .slice(0, 1 + tdRk);
          tgts.forEach((tF) => {
            fx.push({ line: [P.x, P.y - 10, tF.x, tF.y - tF.h / 2], c: '#ffe066', t: 0.18 });
            strike(tF, 0.65 + tdRk * 0.25, true);
          });
        }
        if (hasU('cinder')) {
          fx.push({ ring: [P.x, P.y - 9, 55], c: '#ff7a3d', t: 0.2 });
          foes.forEach((f) => {
            if (f.born <= 0 && Math.hypot(f.x - P.x, f.y - P.y) < 60) {
              f.st.burn = { t: 3, d: ST.damage * 0.6 };
              strike(f, 0.3, true);
            }
          });
        }
      }
      ST = stats();
    }
    if ((keys.attack || pressed.attack || mouse) && P.cd <= 0 && P.roll <= 0) {
      if (!P.spectral || pressed.attack) attack();
    }
    const wasAir = !P.onGround && P.vy > 75;
    const landed = physics(P, dt, true);
    if (landed) {
      if (wasAir) sfx('land');
      P.jumps = maxJumps;
      P.coyoteT = 0.12;
      P.wallSlide = false;
    }
    revealFog();

    clouds.forEach((cl) => {
      cl.t -= dt;
      cl.tick -= dt;
      if (cl.tick <= 0) {
        cl.tick = 0.5;
        foes.forEach((f) => {
          if (!f.dead && f.born <= 0 && Math.hypot(f.x - cl.x, f.y - cl.y) < cl.r) {
            const supMult = cl.sup ? cl.sup.dmgMult : 1;
            addPoisonStack(f, ST.damage * cl.mult * supMult, 1, 4);
            f.st.chill = { t: 1.2, n: Math.max(1, (f.st.chill && f.st.chill.n) || 1) };
            if (cl.wither) f.st.wither = { t: 3.5 };
          }
        });
      }
    });
    clouds = clouds.filter((cl) => cl.t > 0);

    if (pressed.use) {
      if (drops.length) {
        for (let di = drops.length - 1; di >= 0; di--) {
          if (Math.hypot(P.x - drops[di].x, P.y - drops[di].y) < 44) {
            const dObj = drops[di],
              sz = itemSize(dObj.item);
            let sp = findSpot(hero.bag, sz.w, sz.h);
            if (!sp) {
              autoSortBag(hero.bag);
              sp = findSpot(hero.bag, sz.w, sz.h);
            }
            if (sp) {
              if (dObj.dropId && mpClient.inRoom) {
                mpClient.claimGroundDrop(dObj.dropId);
              }
              dObj.item.gx = sp.gx;
              dObj.item.gy = sp.gy;
              hero.bag.push(dObj.item);
              drops.splice(di, 1);
              sfx('loot');
              say(P.x, P.y - 30, 'Picked up ' + dObj.item.name, ['#ddd', '#54d17a', '#7fa8ff', '#ffe066', '#ff9a47'][dObj.item.rar]);
              return;
            } else {
              say(P.x, P.y - 30, 'Bag still full! [' + label('bag') + ']', '#ff5d6c');
              return;
            }
          }
        }
      }
      // Rescue Trapped Campaign Hub NPC!
      if (S.mode === 'run' && S.rescueNpc && !S.rescueNpc.rescued && Math.hypot(P.x - S.rescueNpc.x, P.y - S.rescueNpc.y) < 42) {
        const rn = S.rescueNpc;
        if (rn.needsSpirit && !P.spectral && !sandboxActive) {
          say(rn.x, rn.y - 36, 'Bound by Spirit Chains! Enter Spectral Form [R] to free!', '#9bf2ea');
          return;
        }
        rn.rescued = true;
        hero.rescuedNpcs = hero.rescuedNpcs || {};
        hero.rescuedNpcs[rn.npc.id] = true;
        spawnLvlPulse(rn.npc.color);
        say(rn.x, rn.y - 42, `RESCUED ${rn.npc.name.toUpperCase()}! Joined Dry Harbor!`, rn.npc.color);
        dropOnFloor(makeItem(S.depth || 1, { minRarity: 2 }), rn.x, rn.y, true);
        persist();
        return;
      }
      // Spectral Form Spirit Lever / Puzzle Activation!
      if (S.mode === 'run' && S.spiritPuzzles && S.spiritPuzzles.length) {
        for (let pi = 0; pi < S.spiritPuzzles.length; pi++) {
          const sp = S.spiritPuzzles[pi];
          if (!sp.solved && Math.hypot(P.x - sp.x, P.y - sp.y) < 38) {
            if (!P.spectral && !sandboxActive) {
              say(sp.x, sp.y - 30, 'Spectral Seal · Toggle Spectral Form [R] to activate!', '#9bf2ea');
              return;
            }
            sp.solved = true;
            say(sp.x, sp.y - 32, 'SPECTRAL SEAL UNLOCKED!', '#9bf2ea');
            if (sp.onSolve) sp.onSolve();
            return;
          }
        }
      }
      if (S.mode === 'run' && S.chests) {
        for (let ci = 0; ci < S.chests.length; ci++) {
          const ch = S.chests[ci];
          if (!ch.opened && Math.hypot(P.x - ch.x, P.y - ch.y) < 30) {
            openChest(ch);
            return;
          }
        }
      }
      if (S.mode === 'run' && S.secrets) {
        for (let si = 0; si < S.secrets.length; si++) {
          const sc = S.secrets[si];
          if (!sc.opened && Math.hypot(P.x - sc.x, P.y - sc.y) < 32) {
            openSecret(sc);
            return;
          }
        }
      }
      if (S.mode === 'run' && S.trialAltar && Math.hypot(P.x - S.trialAltar.x, P.y - S.trialAltar.y) < 34) {
        const alt = S.trialAltar;
        if (hero.lvl < alt.reqLvl) {
          say(alt.x, alt.y - 28, `Trial Rift Sealed · Needs Lv ${alt.reqLvl}`, '#ff9a47');
        } else {
          enterTrialArena(alt.tier);
        }
        return;
      }
      if (S.mode === 'run' && S.bossExit && S.door && Math.hypot(P.x - S.bossExit.x, P.y - S.bossExit.y) < 38) {
        bossMenu();
        return;
      }
      if (S.mode === 'run' && S.door && S.exits && S.exits.length) {
        for (let ei = 0; ei < S.exits.length; ei++) {
          const ex = S.exits[ei];
          if (Math.hypot(P.x - ex.x, P.y - ex.y) < 38) {
            beginRoomTransition(ex);
            return;
          }
        }
      }
    }

    // Hollow Knight-style seamless edge passageway transition when walking straight into an open edge doorway
    if (S.exitGraceT > 0) S.exitGraceT -= dt;
    if (S.chamberBanner && S.chamberBanner.t > 0) S.chamberBanner.t -= dt;
    if (S.mode === 'run' && S.door && !S.trans && (S.exitGraceT || 0) <= 0 && S.exits && S.exits.length) {
      for (let ei = 0; ei < S.exits.length; ei++) {
        const ex = S.exits[ei];
        if (!ex.edge) continue;
        const dxEx = Math.abs(P.x - ex.x);
        const dyEx = Math.abs(P.y - ex.y);
        if (ex.edge === 'right' && dxEx < 20 && dyEx < 34 && (keys.right || P.vx > 15)) {
          beginRoomTransition(ex);
          return;
        }
        if (ex.edge === 'left' && dxEx < 20 && dyEx < 34 && (keys.left || P.vx < -15)) {
          beginRoomTransition(ex);
          return;
        }
      }
    }

    if (S.mode === 'hub') {
      S.dps = S.dps.filter((h: any) => S.t - h[0] < 4);
      if (pressed.use) {
        const hasNpc = (id: HubNpcId) => !!(sandboxActive || (hero && hero.rescuedNpcs && hero.rescuedNpcs[id]));
        const hubActions: { x: number; run: () => void }[] = [
          { x: HUB.leave, run: () => title() },
          { x: HUB.stash, run: () => stashMenu() },
          { x: HUB.spite, run: () => spiteMenu() },
          { x: HUB.vessa, run: () => openVessaModal() },
          { x: HUB.shop, run: () => shopMenu() },
          {
            x: HUB.blacksmith,
            run: () =>
              hasNpc('blacksmith')
                ? openBlacksmithModal()
                : say(HUB.blacksmith, curFloor - 38, 'Rescue Ironjaw Torvald in Act I Whisperwood!', '#f59e0b')
          },
          {
            x: HUB.scribe,
            run: () =>
              hasNpc('scribe')
                ? openScribeModal()
                : say(HUB.scribe, curFloor - 38, 'Rescue Lyra of the Prism in Act II Thornmire!', '#a855f7')
          },
          {
            x: HUB.apothecary,
            run: () =>
              hasNpc('apothecary')
                ? openApothecaryModal()
                : say(HUB.apothecary, curFloor - 38, 'Rescue Apothecary Vex in Act III Fungal Hollows!', '#4ade80')
          },
          { x: HUB.mirror, run: () => mirrorMenu() },
          { x: HUB.party, run: () => openMultiplayerModal() },
          { x: HUB.forecast, run: () => openForecastModal() },
          { x: HUB.pipe, run: () => openKeeperPipeModal() },
          {
            x: HUB.cartographer,
            run: () =>
              hasNpc('cartographer')
                ? openCartographerModal()
                : say(HUB.cartographer, curFloor - 38, 'Rescue Orin Star-Chart in Act IV Obsidian Vault!', '#38bdf8')
          },
          {
            x: HUB.classmaster,
            run: () =>
              hasNpc('classmaster')
                ? openClassMasterModal()
                : say(HUB.classmaster, curFloor - 38, 'Rescue Warden Kaelen in Act V Ashen Citadel!', '#ef4444')
          },
          ...(hasNpc('spirit_broker') ? [{ x: HUB.spirit_broker, run: () => openSpiritBrokerModal() }] : []),
          { x: HUB.vow, run: () => openVowModal(false) },
          { x: HUB.cale, run: () => openCaleModal() },
          ...(sandboxActive ? [{ x: HUB.sandbox, run: () => sandboxMenu() }] : []),
          { x: HUB.portal, run: () => worldMapMenu() }
        ];
        let best: { x: number; run: () => void } | null = null;
        let bestDist = 46;
        for (let i = 0; i < hubActions.length; i++) {
          const dist = Math.abs(P.x - hubActions[i].x);
          if (dist < bestDist) {
            bestDist = dist;
            best = hubActions[i];
          }
        }
        if (best) {
          best.run();
          if (best.x === HUB.leave) return;
        }
      }
    } else if (!S.done && !S.boss) {
      S.spawn -= dt;
      if (S.kills >= S.need) {
        if (!foes.length && !S.roomCleared) {
          S.roomCleared = true;
          const bonusGold = Math.round(14 + S.depth * 6);
          hero.gold = (hero.gold || 0) + bonusGold;
          hero.shards = (hero.shards || 0) + 1;
          hero.roomsForDraft = (hero.roomsForDraft || 0) + 1;
          if (!hasU('hungry')) P.hp = Math.min(ST.maxLife, P.hp + ST.maxLife * 0.15);
          say(P.x, P.y - 36, `Room Cleared Bonus! +${bonusGold}g · +1 Shard`, '#54d17a');
          if (hero.roomsForDraft % 2 === 0) {
            queueDraft('Room Milestone · Draft a Synergy Boon or Decree', 3);
          }
        }
      } else if (!isNetEnemyGuest() && S.spawn <= 0 && foes.length < Math.min(13, 6 + Math.floor(S.depth / 2))) {
        spawnFoe();
        S.spawn = Math.max(0.45, 1.35 - S.depth * 0.055);
      }
    }

    hazards.forEach((h) => {
      h.t -= dt;
      if (h.t <= 0 && !h.hit) {
        h.hit = true;
        const hy = h.y !== undefined ? h.y : curFloor;
        if (Math.abs(P.x - h.x) < 22 && Math.abs(P.y - hy) < 68) {
          damagePlayer(h.dmg, h.src, h.chill, h.elem || 'light', h.elemRatio ?? 0.85);
        }
      }
    });
    hazards = hazards.filter((h) => h.t > -0.25);

    if (S.mode === 'run') {
      const bCtx = makeBossCtx();
      if (bossArenaObjs.length) updateBossArenaObjects(dt, bCtx);
      const activeBoss = foes.find((f) => f.type === 'boss' && !f.dead && !(f.born > 0));
      if (activeBoss && !isNetEnemyGuest() && !(S.cinematic && S.cinematic.t > 0)) {
        tickBiomeBossArena(dt, activeBoss, (S.region || 'whisperwood') as RegionId, bCtx);
      }
    }

    // Regional Environmental Hazards & Interactive Aspects (lava, geysers, poison bushes, dart traps, shock pylons, updraft vents, frost patches)
    P.onFrost = false;
    if (S.mode === 'run' && S.env && S.env.length) {
      const envDmgBase = 12 * dmgScale(S.depth || 1) * activeMapModStats().enemyDmgMult * (activeEndlessStats()?.dmgMult || 1);
      S.env.forEach((ev: RoomEnvObject) => {
        if (ev.kind === 'lava_pool') {
          if (!P.spectral && P.x + P.w / 2 > ev.x + 2 && P.x - P.w / 2 < ev.x + ev.w - 2 && P.y >= ev.y) {
            damagePlayer(envDmgBase * 1.15, undefined, false, 'fire', 0.95);
            if (Math.random() < 0.35) burstParticles(P.x, P.y - 4, 3, '#ff7a3d', 30, 85, { grav: 120, altCol: '#ffe066', size: 2 });
          }
        } else if (ev.kind === 'frost_patch') {
          if (!P.spectral && P.onGround && P.x > ev.x && P.x < ev.x + ev.w && P.y >= ev.y - 2 && P.y <= ev.y + ev.h + 4) {
            P.onFrost = true;
          }
        } else if (ev.kind === 'updraft_vent') {
          if (P.x + 6 > ev.x && P.x - 6 < ev.x + ev.w && P.y <= ev.y + ev.h + 4 && P.y >= ev.y) {
            P.vy = Math.max(-295, Math.min(P.vy - 920 * dt, -145));
            P.onGround = false;
            P.jumps = Math.max(P.jumps, 1);
            if (Math.random() < 0.3) burstParticles(P.x, P.y - 4, 2, '#9ce8ff', 20, 60, { grav: -160, size: 2, life: 0.25 });
          }
        } else if (ev.kind === 'poison_bush') {
          ev.cd -= dt;
          if (!P.spectral && P.x + P.w / 2 > ev.x && P.x - P.w / 2 < ev.x + ev.w && P.y > ev.y && P.y - P.h < ev.y + ev.h) {
            P.chillT = Math.max(P.chillT || 0, 0.4);
            if (ev.isWall) {
              // Gentle knock-off away from thorny wall so player doesn't get trapped on wall-slide
              const pushDir = ev.wallSide === 'left' ? 1 : -1;
              P.vx = pushDir * 125;
            }
            if (P.inv <= 0) {
              damagePlayer(envDmgBase * 0.72, undefined, false, ev.elem || 'chaos', 0.75);
              burstParticles(P.x, P.y - 10, 5, '#8ee05a', 25, 75, { grav: 60, size: 2.2 });
            }
          }
          if (ev.cd <= 0) {
            ev.cd = ev.maxCd || 2.8;
            if (ev.isWall) {
              const spX = ev.wallSide === 'left' ? ev.x + ev.w : ev.x;
              const spY = ev.y + Math.random() * Math.max(8, ev.h);
              burstParticles(spX, spY, 4, '#8ee05a', 18, 52, { grav: -15, size: 2.1, life: 0.42 });
            } else {
              const spX = ev.x + 8 + Math.random() * Math.max(6, ev.w - 16);
              burstParticles(spX, ev.y + 2, 5, '#8ee05a', 15, 55, { grav: -35, size: 2.2, life: 0.4 });
            }
          }
        } else if (ev.kind === 'falling_shard') {
          const anchorY = ev.baseY ?? ev.y;
          if (ev.cd > 0) {
            // Respawning crystal/stalactite on ceiling
            ev.cd = Math.max(0, ev.cd - dt);
            if (ev.cd <= 0) {
              ev.dropY = anchorY;
              ev.dropVy = 0;
              ev.activeT = 0;
            }
          } else if (ev.activeT === 0) {
            // Idle hanging — trigger shake telegraph when player walks underneath!
            if (!P.spectral && Math.abs(P.x - (ev.x + ev.w / 2)) < 62 && P.y > anchorY) {
              ev.activeT = 0.46;
            }
          } else if (ev.activeT > 0) {
            // Shaking telegraph before drop
            ev.activeT -= dt;
            if (ev.activeT <= 0) {
              ev.activeT = -1; // Falling!
              ev.dropY = anchorY;
              ev.dropVy = 85;
            }
          } else {
            // Falling toward floor or solid below
            ev.dropVy = Math.min(480, (ev.dropVy || 85) + 740 * dt);
            ev.dropY = (ev.dropY ?? anchorY) + ev.dropVy * dt;
            const sy = ev.dropY;
            const hitPlayer =
              !P.spectral &&
              P.x + P.w / 2 > ev.x + 1 &&
              P.x - P.w / 2 < ev.x + ev.w - 1 &&
              P.y > sy &&
              P.y - P.h < sy + ev.h;
            let hitSolid = sy + ev.h >= curFloor;
            if (!hitSolid) {
              for (let si = 0; si < SOLIDS.length; si++) {
                const s = SOLIDS[si];
                if (ev.x + ev.w - 2 > s.x && ev.x + 2 < s.x + s.w && sy + ev.h >= s.y && sy < s.y + s.h) {
                  hitSolid = true;
                  break;
                }
              }
            }
            if (hitPlayer) {
              damagePlayer(envDmgBase * 1.15, undefined, ev.elem === 'cold', ev.elem || 'phys', ev.elem === 'phys' ? 0.2 : 0.8);
              hitSolid = true;
            }
            if (hitSolid) {
              const sCol = ev.elem === 'fire' ? '#ff7a3d' : ev.elem === 'cold' ? '#7fe0ff' : ev.elem === 'void' ? '#c98aff' : ev.elem === 'light' ? '#ffe066' : '#d8e4f2';
              burstParticles(ev.x + ev.w / 2, Math.min(curFloor - 4, sy + ev.h), 9, sCol, 45, 130, { grav: 240, size: 2.3, life: 0.36 });
              ev.activeT = 0;
              ev.cd = ev.maxCd || 3.4;
              ev.dropY = anchorY;
              ev.dropVy = 0;
            }
          }
        } else if (ev.kind === 'magma_geyser') {
          if (ev.activeT > 0) {
            ev.activeT -= dt;
            if (!P.spectral && P.x + P.w / 2 > ev.x - 2 && P.x - P.w / 2 < ev.x + ev.w + 2 && P.y > ev.y - ev.h && P.y - P.h < ev.y) {
              damagePlayer(envDmgBase * 1.25, undefined, false, 'fire', 0.95);
            }
          } else {
            ev.cd -= dt;
            if (ev.cd <= 0) {
              ev.activeT = 1.05;
              ev.cd = ev.maxCd || 3.2;
              burstParticles(ev.x + ev.w / 2, ev.y - 10, 12, '#ff7a3d', 50, 150, { ang: -Math.PI / 2, spread: 0.5, grav: 120, altCol: '#ffe066', size: 2.6 });
            }
          }
        } else if (ev.kind === 'dart_trap') {
          if (Math.abs(P.x - ev.x) < 440) {
            ev.cd -= dt;
            if (ev.cd <= 0) {
              ev.cd = ev.maxCd || 2.4;
              const dDir = ev.dir || 1;
              shots.push({
                x: ev.x + (dDir > 0 ? ev.w : 0),
                y: ev.y + ev.h * 0.5,
                vx: dDir * 225,
                vy: 0,
                dmg: envDmgBase * 0.95,
                t: 2.4,
                col: ev.elem === 'fire' ? '#ff7a3d' : ev.elem === 'void' ? '#c98aff' : '#e6edf7',
                elem: ev.elem || 'phys',
                elemRatio: ev.elem === 'phys' ? 0.15 : 0.75
              });
              fx.push({ ring: [ev.x + (dDir > 0 ? ev.w : 0), ev.y + ev.h * 0.5, 8], c: '#ffe066', t: 0.14 });
            }
          }
        } else if (ev.kind === 'shock_pylon') {
          if (ev.activeT > 0) {
            ev.activeT -= dt;
          } else if (Math.hypot(P.x - ev.x, P.y - (ev.y + ev.h)) < 310) {
            ev.cd -= dt;
            if (ev.cd <= 0) {
              ev.activeT = 0.3;
              ev.cd = ev.maxCd || 3.0;
              const pCol = ev.elem === 'chaos' ? '#e056fd' : '#ffe066';
              fx.push({ ring: [ev.x + ev.w / 2, ev.y + 6, 68], c: pCol, t: 0.28, maxT: 0.28 });
              if (!P.spectral && Math.hypot(P.x - (ev.x + ev.w / 2), P.y - 10 - (ev.y + 6)) < 68) {
                damagePlayer(envDmgBase * 1.12, undefined, false, ev.elem || 'light', 0.9);
              }
            }
          }
        }
      });
    }

    function hasLineOfSight(x1: number, y1: number, x2: number, y2: number): boolean {
      if (!SOLIDS.length) return true;
      const steps = 10;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        const px = x1 + (x2 - x1) * t;
        const py = y1 + (y2 - y1) * t;
        for (let bi = 0; bi < SOLIDS.length; bi++) {
          const b = SOLIDS[bi];
          if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return false;
        }
      }
      return true;
    }

    foes.forEach((e) => {
      if (e.dead) return;
      if (e.born > 0) {
        e.born -= dt;
        return;
      }
      if (e.phaseInvuln > 0) e.phaseInvuln = Math.max(0, e.phaseInvuln - dt);
      const s = e.st;
      ['burn', 'poison', 'chill', 'freeze', 'stun', 'shock', 'wither'].forEach((k) => {
        if (s[k]) s[k].t -= dt;
      });
      if (isUnstoppableBoss(e)) {
        if (s.freeze) delete s.freeze;
        if (s.stun) delete s.stun;
      }
      s.tick = (s.tick || 0) + dt;
      if (s.tick >= 0.5) {
        s.tick = 0;
        let dotTotal = 0;
        let dotCol = '#ff7a3d';
        if (has(e, 'burn')) {
          const bd = (s.burn.d || s.burn.dps || 0) * 0.5 * (ST.runes.venom && has(e, 'poison') && ST.runes.fire ? 1.6 : 1);
          dotTotal += bd;
          if (ST.dotLeech && ST.leech > 0) heal((bd * ST.leech) / 100);
        }
        if (has(e, 'poison')) {
          const pd = (s.poison.d || 0) * 0.5;
          dotTotal += pd;
          dotCol = has(e, 'burn') ? '#e8c448' : '#8ee05a';
          if ((ST.runes.blood || ST.dotLeech) && ST.leech > 0) heal((pd * ST.leech) / 100);
        } else delete s.poison;
        if (dotTotal > 0) {
          hurt(e, dotTotal, dotCol);
          chargeCastOnMeter('cast_on_ailment', 7);
        }
        if (hasAffix(e, 'regen') && S.t - (e.hitAt || 0) > 2)
          e.hp = Math.min(e.max, e.hp + e.max * (e.type === 'boss' ? 0.0025 : 0.012));
        if (e.hp <= 0) {
          kill(e);
          return;
        }
      }
      if (e.type === 'dummy' || S.mode !== 'run' || (!isUnstoppableBoss(e) && (has(e, 'freeze') || has(e, 'stun')))) return;
      if (isNetEnemyGuest()) {
        // Guest smoothly interpolates enemy position & dead-reckons between host snapshots
        const tx = e.netTargetX !== undefined ? e.netTargetX : e.x;
        const ty = e.netTargetY !== undefined ? e.netTargetY : e.y;
        const ageSec = Math.min(0.22, Math.max(0, (performance.now() - (e.netUpdatedAt || performance.now())) / 1000));
        const predX = clamp(tx + (e.netVx || 0) * ageSec * 0.65, 16, WW - 16);
        const predY = clamp(ty + (e.netVy || 0) * ageSec * 0.65, 24, curFloor);
        const alpha = 1 - Math.exp(-16 * dt);
        e.x += (predX - e.x) * alpha;
        e.y += (predY - e.y) * alpha;
        e.vx = e.netVx || 0;
        e.vy = e.netVy || 0;
        if (touching(P, e)) {
          damagePlayer(
            e.type === 'boss' && !(e.dash > 0) && !e.slam ? e.dmg * 0.6 : e.dash > 0 ? e.dmg * 1.3 : e.dmg,
            e,
            e.elem === 'cold' || hasAffix(e, 'frostbound'),
            e.elem || 'phys',
            e.elemRatio || 0
          );
        }
        return;
      }
      if (e.thornCd > 0) e.thornCd -= dt;
      if (e.isBossConstruct) {
        tickBossConstruct(e, dt, makeBossCtx());
        return;
      }
      const swiftMult = hasAffix(e, 'swift') ? 1.38 : 1;
      const frenzyMult = (hasAffix(e, 'frenzied') || hasEnemyMod(e, 'em_curse_berserk')) && e.hp < e.max * 0.55 ? 1.55 : 1;
      const slow = (has(e, 'chill') ? 0.55 : 1) * swiftMult * frenzyMult * (e.spdMult || 1),
        dx = P.x - e.x,
        dy = P.y - 9 - (e.y - e.h / 2),
        dist = Math.hypot(dx, dy) || 1;
      e.cd -= dt * slow;

      // Non-boss aggro & line-of-sight awareness (eliminates cross-map sniping!)
      const hasLOS = e.type === 'boss' ? true : hasLineOfSight(e.x, e.y - e.h * 0.5, P.x, P.y - 10);
      if (e.type !== 'boss') {
        if (!e.aggro) {
          const canSpot = Math.abs(dx) < 245 && Math.abs(dy) < 140 && hasLOS;
          if (canSpot) {
            e.aggro = true;
          } else {
            // Gentle local patrol around spawn point
            const hx = e.homeX ?? e.x;
            if (Math.abs(e.x - hx) > 42) e.patrolDir = e.x > hx ? -1 : 1;
            if (e.type !== 'fly' && e.type !== 'bat') {
              e.vx = (e.patrolDir || 1) * 20;
              physics(e, dt, true);
            }
            return;
          }
        } else if (dist > 440 && !hasLOS) {
          e.aggro = false;
          e.vx = 0;
          return;
        }
      }

      // Enemy Draft Modifiers: Storm Call & Entropy Rift periodic triggers (only when aggroed & in LOS!)
      if (hasEnemyMod(e, 'em_storm_call') && dist < 245 && hasLOS) {
        e.stormCd = (e.stormCd ?? 3.4) - dt * slow;
        if (e.stormCd <= 0) {
          e.stormCd = 4.2;
          hazards.push({ x: clamp(P.x + rnd(-16, 16), 24, WW - 24), y: P.y, t: 0.85, dmg: e.dmg * 0.95, elem: 'light', elemRatio: 0.9, src: e });
        }
      }
      if (hasEnemyMod(e, 'em_curse_entropy') && dist < 245 && hasLOS) {
        e.entCd = (e.entCd ?? 2.8) - dt * slow;
        if (e.entCd <= 0) {
          e.entCd = 3.2;
          const ea = Math.atan2(dy, dx);
          if (shots.length < MAX_SHOTS) {
            shots.push({
              x: e.x,
              y: e.y - e.h / 2,
              vx: Math.cos(ea) * 145,
              vy: Math.sin(ea) * 145,
              dmg: e.dmg * 0.85,
              t: 2.1,
              col: '#c98aff',
              elem: 'void',
              elemRatio: 0.9,
              src: e
            });
          }
        }
      }

      if (e.type !== 'boss' && hasAffix(e, 'teleporter') && hasLOS) {
        e.teleCd = (e.teleCd || 3) - dt;
        if (e.teleCd <= 0 && dist > 135 && dist < 260) {
          e.teleCd = 3.8;
          fx.push({ ring: [e.x, e.y - e.h / 2, 14], c: '#d9a8ff', t: 0.2 });
          const tpPos = nudgeClearOfSolids(P.x + (dx > 0 ? -70 : 70), P.y, e.w / 2, e.h);
          e.x = tpPos.x;
          e.y = tpPos.y;
          e.vy = 0;
          fx.push({ ring: [e.x, e.y - e.h / 2, 14], c: '#d9a8ff', t: 0.2 });
        }
      }

      const fireFoeShot = (ang: number, spdShot: number, col?: string, frost?: boolean, elemOv?: ElementType, elemRatioOv?: number) => {
        if (!hasLOS || dist > 275 || shots.length >= MAX_SHOTS) return;
        const el: ElementType =
          elemOv ||
          (frost || hasAffix(e, 'frostbound')
            ? 'cold'
            : hasAffix(e, 'blazing')
              ? 'fire'
              : hasAffix(e, 'stormforged')
                ? 'light'
                : hasAffix(e, 'voidtouched')
                  ? 'void'
                  : hasAffix(e, 'chaotic')
                    ? 'chaos'
                    : e.elem || 'phys');
        const eCol = col || (el !== 'phys' ? ELEM_META[el].color : e.projColor || '#ff6b6b');
        shots.push({
          x: e.x,
          y: e.y - e.h / 2,
          vx: Math.cos(ang) * spdShot,
          vy: Math.sin(ang) * spdShot,
          dmg: e.dmg,
          t: 2.1,
          col: eCol,
          chill: frost || el === 'cold' || hasAffix(e, 'frostbound'),
          elem: el,
          elemRatio: elemRatioOv !== undefined ? elemRatioOv : el === 'phys' ? 0 : Math.max(0.7, e.elemRatio || 0.75),
          src: e
        });
        if (isNetEnemyHost() && mpClient.hasRemotePeerInZone(currentZoneId())) {
          mpClient.emitEnemyAttack({
            zoneId: currentZoneId(),
            kind: 'shot',
            x: Math.round(e.x),
            y: Math.round(e.y - e.h / 2),
            vx: Math.round(Math.cos(ang) * spdShot),
            vy: Math.round(Math.sin(ang) * spdShot),
            dmg: Math.round(e.dmg),
            col: eCol,
            elem: el,
            elemRatio: elemRatioOv !== undefined ? elemRatioOv : el === 'phys' ? 0 : Math.max(0.7, e.elemRatio || 0.75),
            t: 2.1
          });
        }
      };

      if (e.type === 'swarm') {
        // Weak swarm packs: fast, jumpy, erratic flankers
        const hopDir = dx > 0 ? 1 : -1;
        e.vx = hopDir * (74 + Math.min(48, S.depth * 3)) * slow;
        if (e.cd <= 0 && e.onGround) {
          e.vy = -215 - rnd(0, 75);
          e.vx = hopDir * (145 + rnd(0, 45)) * slow;
          e.cd = rnd(0.85, 1.5);
        }
        physics(e, dt, true);
        if (e.cd <= 0 && e.elem && e.elem !== 'phys' && dist < 175) {
          fireFoeShot(Math.atan2(dy, dx), 135);
          e.cd = 2.4;
        }
      } else if (e.type === 'shieldtank') {
        // Heavy armored juggernaut: advances steadily with shield brace, slams ground shockwaves
        e.shielded = !(e.wind > 0) && !e.slam;
        if (e.wind > 0) {
          e.vx = 0;
          e.wind -= dt * slow;
          if (e.wind <= 0) {
            e.slam = true;
            e.vy = -255;
            e.vx = (dx > 0 ? 1 : -1) * 125;
            e.cd = 2.5;
          }
        } else if (!e.slam) {
          e.vx = (dx > 0 ? 1 : -1) * (30 + Math.min(20, S.depth * 1.4)) * slow;
          if (e.cd <= 0 && dist < 145 && Math.abs(P.y - e.y) < 55) {
            e.wind = 0.52;
            e.vx = 0;
          } else if (e.cd <= 0 && P.y < e.y - 34 && e.onGround) {
            e.vy = -290;
            e.cd = 2.1;
          }
        }
        const sLand = physics(e, dt, true);
        if (e.slam && sLand) {
          e.slam = false;
          const ringCol = e.elem && e.elem !== 'phys' ? ELEM_META[e.elem as ElementType].color : '#ff9a47';
          fx.push({ ring: [e.x, e.y - 5, 48], c: ringCol, t: 0.25 });
          [-155, 155].forEach((svx) => {
            shots.push({
              x: e.x,
              y: e.y - 6,
              vx: svx,
              vy: 0,
              dmg: e.dmg * 0.9,
              t: 1.9,
              col: ringCol,
              elem: e.elem || 'phys',
              elemRatio: e.elemRatio || 0.4,
              src: e
            });
          });
        }
      } else if (e.type === 'walker' || e.type === 'leaper' || e.type === 'charger') {
        const moveBase = e.type === 'leaper' ? 58 : e.type === 'charger' ? 42 : 48;
        if (e.wind > 0) {
          e.vx = 0;
          e.wind -= dt * slow;
          if (e.wind <= 0) {
            e.dash = e.type === 'charger' ? 0.34 : 0.22;
            e.vx = (dx > 0 ? 1 : -1) * (e.type === 'charger' ? 275 : 230);
            if (e.type === 'leaper') e.vy = -210;
            e.cd = 1.5;
          }
        } else if (e.dash > 0) e.dash -= dt;
        else {
          e.vx = (dx > 0 ? 1 : -1) * (moveBase + Math.min(40, S.depth * 3)) * slow;
          const aggroRange = e.type === 'charger' ? 95 : 62;
          if (e.cd <= 0 && Math.abs(dx) < aggroRange && Math.abs(P.y - e.y) < 34) {
            e.wind = 0.42;
            e.vx = 0;
          } else if (e.cd <= 0 && P.y < e.y - 28 && e.vy === 0) {
            e.vy = e.type === 'leaper' ? -335 : -305;
            e.cd = 1.85;
          }
        }
        physics(e, dt, true);
        if (e.cd <= 0 && (hasAffix(e, 'blazing') || hasAffix(e, 'frostbound') || hasAffix(e, 'stormforged') || hasAffix(e, 'voidtouched') || hasAffix(e, 'chaotic')) && dist < 210) {
          const baseA = Math.atan2(dy, dx);
          fireFoeShot(baseA, 130);
          e.cd = 2.6;
        }
      } else if (e.type === 'stalker') {
        if (e.wind > 0) {
          e.vx = 0;
          e.wind -= dt * slow;
          if (e.wind <= 0) {
            e.dash = 0.26;
            e.vx = (dx > 0 ? 1 : -1) * 290;
            e.cd = 1.7;
          }
        } else if (e.dash > 0) {
          e.dash -= dt;
        } else {
          e.vx = (dx > 0 ? 1 : -1) * (72 + Math.min(45, S.depth * 2.5)) * slow;
          if (e.cd <= 0 && dist < 245) {
            fx.push({ ring: [e.x, e.y - e.h / 2, 13], c: '#b99cff', t: 0.18 });
            const amb = nudgeClearOfSolids(P.x - P.face * 44, P.y, e.w / 2, e.h);
            e.x = amb.x;
            e.y = amb.y;
            e.vy = 0;
            fx.push({ ring: [e.x, e.y - e.h / 2, 13], c: '#b99cff', t: 0.18 });
            e.wind = 0.26;
            e.vx = 0;
          } else if (e.cd <= 0 && P.y < e.y - 24 && e.vy === 0) {
            e.vy = -315;
            e.cd = 1.4;
          }
        }
        physics(e, dt, true);
      } else if (e.type === 'golem') {
        if (e.wind > 0) {
          e.vx = 0;
          e.wind -= dt * slow;
          if (e.wind <= 0) {
            e.slam = true;
            e.vy = -285;
            e.vx = (dx > 0 ? 1 : -1) * 145;
            e.cd = 2.6;
          }
        } else if (!e.slam) {
          e.vx = (dx > 0 ? 1 : -1) * (36 + Math.min(26, S.depth * 1.8)) * slow;
          if (e.cd <= 0 && dist < 160 && Math.abs(P.y - e.y) < 55) {
            e.wind = 0.55;
            e.vx = 0;
          } else if (e.cd <= 0 && P.y < e.y - 32 && e.vy === 0) {
            e.vy = -295;
            e.cd = 2.0;
          }
        }
        const gLand = physics(e, dt, true);
        if (e.slam && gLand) {
          e.slam = false;
          const rCol = e.elem && e.elem !== 'phys' ? ELEM_META[e.elem as ElementType].color : '#ff9a47';
          fx.push({ ring: [e.x, e.y - 4, 42], c: rCol, t: 0.24 });
          [-145, 145].forEach((svx) => {
            shots.push({
              x: e.x,
              y: e.y - 6,
              vx: svx,
              vy: 0,
              dmg: e.dmg * 0.85,
              t: 1.8,
              col: rCol,
              elem: e.elem || 'fire',
              elemRatio: e.elemRatio || 0.6,
              src: e
            });
          });
        }
      } else if (e.type === 'flyer' || e.type === 'frostmatron' || e.type === 'valkyrie') {
        const fSpd = (e.type === 'frostmatron' ? 38 : e.type === 'valkyrie' ? 62 : 45 + Math.min(40, S.depth * 3)) * slow;
        if (e.type === 'valkyrie' && e.dash > 0) {
          e.dash -= dt;
          e.x = clamp(e.x + e.vx * dt, 18, WW - 18);
          e.y = clamp(e.y + e.vy * dt, 44, curFloor - 6);
        } else if ((e.type === 'frostmatron' || e.type === 'valkyrie') && dist < 105) {
          e.x -= (dx / dist) * fSpd * 0.8 * dt;
          e.y += Math.sin(S.t * 3 + e.x * 0.05) * 22 * dt - 12 * dt;
        } else {
          e.x += (dx / dist) * fSpd * dt;
          e.y += ((dy - (e.type === 'valkyrie' ? 42 : 0)) / dist) * fSpd * dt;
        }
        e.x = clamp(e.x, 18, WW - 18);
        e.y = clamp(e.y, 44, curFloor - 16);
        if (e.cd <= 0 && dist < 310) {
          const baseA = Math.atan2(dy, dx);
          if (e.type === 'valkyrie') {
            if (dist < 175 && Math.random() < 0.5) {
              e.dash = 0.36;
              e.vx = Math.cos(baseA) * 240;
              e.vy = Math.sin(baseA) * 240;
              e.cd = 2.0;
            } else {
              [-0.22, 0, 0.22].forEach((off) => fireFoeShot(baseA + off, 168, '#ffe066', false, 'light', 0.85));
              e.cd = 2.15;
            }
          } else if (e.type === 'frostmatron') {
            for (let fi = 0; fi < 6; fi++) {
              fireFoeShot(baseA + (fi * Math.PI * 2) / 6, 120, '#bdefff', true, 'cold', 0.9);
            }
            fireFoeShot(baseA, 160, '#7fe0ff', true, 'cold', 0.9);
            e.cd = 2.55;
          } else if (
            e.defId === 'spore_wisp' ||
            e.defId === 'spark_wasp' ||
            e.defId === 'void_mote' ||
            hasAffix(e, 'blazing') ||
            hasAffix(e, 'frostbound') ||
            hasAffix(e, 'stormforged') ||
            hasAffix(e, 'voidtouched') ||
            hasAffix(e, 'chaotic')
          ) {
            fireFoeShot(baseA, 130);
            if (hasAffix(e, 'multishot')) {
              fireFoeShot(baseA - 0.24, 125);
              fireFoeShot(baseA + 0.24, 125);
            }
            e.cd = 2.4;
          }
        }
      } else if (
        e.type === 'shooter' ||
        e.type === 'pyro' ||
        e.type === 'sentinel' ||
        e.type === 'weaver' ||
        e.type === 'necromancer' ||
        e.type === 'stormcaller' ||
        e.type === 'cryolancer' ||
        e.type === 'arcchanneler'
      ) {
        e.vx = Math.abs(dx) < 115 ? (dx > 0 ? -38 : 38) * slow : Math.abs(dx) > 225 ? (dx > 0 ? 34 : -34) * slow : 0;
        physics(e, dt, true);
        e.wind = e.cd < 0.45 ? 1 : 0;
        if (e.type === 'necromancer') {
          e.summonCd = (e.summonCd ?? 3.5) - dt * slow;
          if (e.summonCd <= 0 && dist < 340 && foes.length < 11) {
            e.summonCd = 6.2;
            const sPos = nudgeClearOfSolids(e.x + (dx > 0 ? 28 : -28), e.y - 26, 8, 14);
            spawnFoe('void_mote', { x: sPos.x, y: sPos.y }, 0, [], true);
            const mn = foes[foes.length - 1];
            if (mn) {
              mn.hp = mn.max = mn.max * 0.55;
              mn.born = 0.35;
            }
            fx.push({ ring: [sPos.x, sPos.y, 16], c: '#c98aff', t: 0.22 });
          }
        }
        if (e.cd <= 0 && dist < 265 && hasLOS) {
          const baseA = Math.atan2(dy, dx);
          if (e.type === 'pyro') {
            fireFoeShot(baseA - 0.16, 138, '#ff7a3d', false, 'fire', 0.9);
            fireFoeShot(baseA + 0.16, 138, '#ff7a3d', false, 'fire', 0.9);
            if (hasAffix(e, 'multishot')) fireFoeShot(baseA, 148, '#ff7a3d', false, 'fire', 0.9);
            e.cd = 2.15;
          } else if (e.type === 'cryolancer') {
            fireFoeShot(baseA, 205, '#7fe0ff', true, 'cold', 0.9);
            fireFoeShot(baseA + 0.08, 185, '#bdefff', true, 'cold', 0.9);
            e.vx = (dx > 0 ? -1 : 1) * 120;
            e.cd = 2.05;
          } else if (e.type === 'arcchanneler') {
            hazards.push({ x: clamp(P.x, 24, WW - 24), y: P.y, t: 0.8, dmg: e.dmg * 1.15, elem: 'light', elemRatio: 0.95, src: e });
            [-0.26, 0, 0.26].forEach((off) => fireFoeShot(baseA + off, 162, '#ffe066', false, 'light', 0.9));
            e.cd = 2.3;
          } else if (e.type === 'sentinel') {
            [-0.22, 0, 0.22].forEach((off) => fireFoeShot(baseA + off, 155, '#7fe0ff', true, 'cold', 0.8));
            e.cd = 2.45;
          } else if (e.type === 'weaver') {
            [-0.18, 0, 0.18].forEach((off) => fireFoeShot(baseA + off, 138, '#8ee05a', false, 'void', 0.75));
            hazards.push({ x: clamp(P.x + rnd(-18, 18), 24, WW - 24), y: P.y, t: 0.85, dmg: e.dmg * 0.95, elem: 'void', elemRatio: 0.8, src: e });
            e.cd = 2.35;
          } else if (e.type === 'necromancer') {
            [-0.25, 0, 0.25].forEach((off) => fireFoeShot(baseA + off, 142, '#c98aff', false, 'void', 0.9));
            e.cd = 2.35;
          } else if (e.type === 'stormcaller') {
            hazards.push({ x: clamp(P.x, 24, WW - 24), y: P.y, t: 0.82, dmg: e.dmg * 1.18, elem: 'light', elemRatio: 0.9, src: e });
            fireFoeShot(baseA, 165, '#ffe066', false, 'light', 0.9);
            if (hasAffix(e, 'multishot')) {
              fireFoeShot(baseA - 0.2, 160, '#ffe066', false, 'light', 0.9);
              fireFoeShot(baseA + 0.2, 160, '#ffe066', false, 'light', 0.9);
            }
            e.cd = 2.3;
          } else {
            fireFoeShot(baseA, 145);
            if (hasAffix(e, 'multishot')) {
              fireFoeShot(baseA - 0.22, 140);
              fireFoeShot(baseA + 0.22, 140);
            }
            e.cd = 2.25;
          }
        }
      } else boss(e, dt, slow, dx);
      if (touching(P, e))
        damagePlayer(
          e.type === 'boss' && !(e.dash > 0) && !e.slam ? e.dmg * 0.6 : e.dash > 0 ? e.dmg * 1.3 : e.dmg,
          e,
          e.elem === 'cold' || hasAffix(e, 'frostbound'),
          e.elem || 'phys',
          e.elemRatio || 0
        );
    });

    if (isNetEnemyHost() && mpClient.hasRemotePeerInZone(currentZoneId())) {
      emitZoneEnemiesSync(false);
    }

    shots.forEach((s) => {
      s.t -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 0 || s.x > WW || s.y > curFloor || s.y < -20) s.t = 0;
      if (s.t > 0 && !s.wave && SOLIDS.length) {
        for (let bi = 0; bi < SOLIDS.length; bi++) {
          const b = SOLIDS[bi];
          if (s.x >= b.x && s.x <= b.x + b.w && s.y >= b.y && s.y <= b.y + b.h) {
            s.t = 0;
            fx.push({ ring: [s.x, s.y, 7], c: s.col || '#cfd6eb', t: 0.1 });
            break;
          }
        }
      }
      if (s.t <= 0) return;
      if (s.remoteVisual) {
        // Purely visual projectile fired by a remote party member: pops impact sparks on enemies without duplicating damage
        for (let i = 0; i < foes.length; i++) {
          const e = foes[i];
          if (!e.dead && e.born <= 0 && s.hits.indexOf(e) < 0 && Math.abs(s.x - e.x) < e.w / 2 + 4 && s.y > e.y - e.h - 4 && s.y < e.y + 4) {
            fx.push({ ring: [s.x, s.y, s.magic ? 14 : 7], c: s.col || '#7fe0ff', t: 0.14 });
            s.hits.push(e);
            if (s.pierce > 0) s.pierce--;
            else {
              s.t = 0;
              break;
            }
          }
        }
        return;
      }
      if (s.mine) {
        if (s.orbPulse) {
          s.orbTick = (s.orbTick ?? 0.2) - dt;
          if (s.orbTick <= 0) {
            s.orbTick = 0.28;
            const oRad = s.orbRad || 42;
            fx.push({ ring: [s.x, s.y, oRad], c: '#e056fd', t: 0.2, maxT: 0.2 });
            burstParticles(s.x, s.y, 7, '#e056fd', 25, 95, { grav: 0, altCol: '#c98aff', size: 2.2 });
            foes.slice().forEach((e) => {
              if (!e.dead && e.born <= 0 && Math.hypot(e.x - s.x, e.y - e.h / 2 - s.y) < oRad + e.w / 2) {
                if (!s.sup || !s.sup.physOnly) e.st.wither = { t: 4.0 };
                strike(e, s.mult, true, true, s.sup);
              }
            });
          }
          return;
        }
        for (let i = 0; i < foes.length; i++) {
          const e = foes[i];
          if (!e.dead && e.born <= 0 && s.hits.indexOf(e) < 0 && Math.abs(s.x - e.x) < e.w / 2 + 4 && s.y > e.y - e.h - 4 && s.y < e.y + 4) {
            let hitMult = s.mult;
            if (s.distantBonus) {
              const dd = Math.hypot(e.x - P.x, e.y - P.y);
              hitMult *= 1 + s.distantBonus * Math.min(1, dd / 220);
            }
            if (s.sceptreMark) {
              // Sceptre Command Bolt: low direct damage + marks target so all summons prioritize focusing it!
              const prevMark = S.minionMark;
              S.minionMark = e;
              S.minionMarkT = 8.0;
              strike(e, hitMult, false, true, s.sup);
              fx.push({ ring: [e.x, e.y - e.h / 2, 16], c: '#e056fd', t: 0.22, maxT: 0.22 });
              if (prevMark !== e && !e.dead) {
                say(e.x, e.y - e.h - 14, 'MARKED', '#e056fd', true);
              }
            } else if (s.magic) {
              const rad = (s.smallMagic ? 18 : hero.cls === 'mage' ? 44 : 34) * (1 + (ST.aoePct + (s.sup ? s.sup.aoePct : 0)) / 100);
              blast(s.x, s.y, rad, hitMult, s.smallMagic ? '#7fe0ff' : '#f2c14e', undefined, s.sup);
            } else {
              const res = strike(e, hitMult, false, true, s.sup, s.critDmgExtra || 0);
              if (s.applyRend && (!s.sup || !s.sup.physOnly)) {
                addPoisonStack(e, ST.damage * 0.22, 2, 4.5);
              }
              if (s.shatterCold && (has(e, 'chill') || has(e, 'freeze'))) {
                blast(e.x, e.y - e.h / 2, 52 * (1 + (ST.aoePct + (s.sup ? s.sup.aoePct : 0)) / 100), hitMult * 0.75, '#bdefff', e, s.sup);
              }
              if (s.critPulseChaos && res && res.crit) {
                blast(e.x, e.y - e.h / 2, 48 * (1 + (ST.aoePct + (s.sup ? s.sup.aoePct : 0)) / 100), s.critPulseChaos, '#e056fd', e, s.sup);
              }
            }
            s.hits.push(e);
            // Chaining / Ricochet redirection to next nearby enemy
            if ((s.chainLeft || 0) > 0) {
              const nxt = foes
                .filter((f) => !f.dead && f.born <= 0 && f !== e && s.hits.indexOf(f) < 0 && Math.hypot(f.x - e.x, f.y - e.y) < 185)
                .sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
              if (nxt) {
                s.chainLeft--;
                if (s.chainScale) s.mult *= s.chainScale;
                const spd = Math.hypot(s.vx, s.vy) || 360;
                const na = Math.atan2(nxt.y - nxt.h / 2 - s.y, nxt.x - s.x);
                s.vx = Math.cos(na) * spd;
                s.vy = Math.sin(na) * spd;
                s.ang = na;
                fx.push({ line: [e.x, e.y - e.h / 2, nxt.x, nxt.y - nxt.h / 2], c: s.col || '#ffe066', t: 0.14 });
                break;
              }
            }
            if (s.pierce > 0) s.pierce--;
            else {
              s.t = 0;
              break;
            }
          }
        }
      } else if (Math.abs(s.x - P.x) < 7 && s.y > P.y - P.h && s.y < P.y && P.inv <= 0) {
        damagePlayer(s.dmg, s.src, s.chill, s.elem || 'phys', s.elemRatio ?? 0);
        s.t = 0;
      }
    });
    shots = shots.filter((s) => s.t > 0);
    foes = foes.filter((e) => !e.dead);
  }

  function bolt(e: any, y: number, a: number, speed: number, mult = 1, elemOv?: ElementType, colOv?: string) {
    const el: ElementType = elemOv || e.elem || 'phys';
    const col = colOv || (elemOv && elemOv !== 'phys' ? ELEM_META[elemOv].color : e.projColor || (el !== 'phys' ? ELEM_META[el].color : '#ff6b6b'));
    shots.push({
      x: e.x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      dmg: e.dmg * mult,
      t: 5,
      col,
      chill: el === 'cold',
      elem: el,
      elemRatio: el === 'phys' ? 0 : Math.max(0.75, e.elemRatio || 0.8),
      src: e
    });
    if (isNetEnemyHost() && mpClient.hasRemotePeerInZone(currentZoneId())) {
      mpClient.emitEnemyAttack({
        zoneId: currentZoneId(),
        kind: 'shot',
        x: Math.round(e.x),
        y: Math.round(y),
        vx: Math.round(Math.cos(a) * speed),
        vy: Math.round(Math.sin(a) * speed),
        dmg: Math.round(e.dmg * mult),
        col,
        elem: el,
        elemRatio: el === 'phys' ? 0 : Math.max(0.75, e.elemRatio || 0.8),
        t: 5
      });
    }
  }

  function spawnBossConstruct(ownerBoss: any, kind: BossConstructKind, x: number, y: number) {
    const existing = foes.filter((f) => !f.dead && f.isBossConstruct);
    if (existing.length >= 4) return;
    const colMap: Record<BossConstructKind, { col: string; elem: ElementType; name: string }> = {
      steam_valve: { col: '#ff7a3d', elem: 'fire', name: 'Sky-Valve' },
      prism_mirror: { col: '#7fe0ff', elem: 'cold', name: 'Prism Mirror' },
      void_eye: { col: '#e056fd', elem: 'chaos', name: 'Void Eye' },
      clock_gear: { col: '#ffe066', elem: 'light', name: 'Chrono Gear' },
      soul_urn: { col: '#c98aff', elem: 'chaos', name: 'Soul Urn' },
      bell_chime: { col: '#ffe066', elem: 'light', name: 'Grave Bell' },
      thorn_pod: { col: '#8ee05a', elem: 'chaos', name: 'Thorn Pod' },
      frost_spire: { col: '#bdefff', elem: 'cold', name: 'Frost Spire' }
    };
    const meta = colMap[kind] || { col: '#ffe066', elem: 'phys', name: 'Construct' };
    const hpVal = Math.max(120, Math.round(ownerBoss.max * 0.032));
    foes.push({
      isBossConstruct: true,
      constructKind: kind,
      constructOwner: ownerBoss,
      constructCd: 1.7 + Math.random() * 0.8,
      type: 'construct',
      name: meta.name,
      aggro: true,
      x: clamp(x, 48, WW - 48),
      y: clamp(y, 70, curFloor),
      vx: 0,
      vy: 0,
      w: 18,
      h: 22,
      hp: hpVal,
      max: hpVal,
      dmg: ownerBoss.dmg,
      elem: meta.elem,
      elemRatio: 0.9,
      color: meta.col,
      projColor: meta.col,
      born: 0.3,
      cd: 1.5,
      st: {},
      affixes: [],
      mods: [],
      rarity: 1
    });
    fx.push({ ring: [x, y - 11, 24], c: meta.col, t: 0.3, maxT: 0.3 });
    burstParticles(x, y - 11, 10, meta.col, 30, 110, { grav: 20, altCol: '#ffffff', size: 2.3 });
  }

  function makeBossCtx(): BossHostContext {
    return {
      WW,
      curFloor,
      S,
      P,
      foes,
      shots,
      hazards,
      fx,
      delayedActions,
      arenaObjs: bossArenaObjs,
      bolt,
      spawnSlash,
      burstParticles,
      damagePlayer,
      say,
      addShake,
      sfx,
      spawnFoe: (k, pos, rar, aff, isMin) => spawnFoe(k, pos, rar as EnemyRarity | undefined, aff, isMin),
      spawnConstruct: spawnBossConstruct,
      clamp,
      rnd
    };
  }

  function boss(e: any, dt: number, slow: number, dx: number) {
    if (S.cinematic && S.cinematic.t > 0) return;
    const bDef = e.bossDef || BOSSES[e.kind] || BOSSES.gate;
    const isPinnacle = !!e.pinnacleBossId;
    e.phase = e.phase || 1;
    const bCtx = makeBossCtx();
    const bp = getBossBlueprint(e);

    // Universal Multi-Phase Transition Check (all Pinnacle, Secret, Campaign & Trial bosses!)
    checkBossPhaseTransition(e, bCtx);
    const phaseSpec = getBossPhaseSpec(bp, e.phase);
    const mad = phaseSpec.cdMult;
    const spdScale = phaseSpec.spdMult;
    const fly = !!bp.fly || e.kind === 'matron' || bDef.spr === 'flyer' || bDef.spr === 'valkyrie' || e.pinnacleBossId === 'pinnacle_nyxara';

    // Periodic Cataclysm Countdown in Final Phase (for Pinnacle bosses & apex secret bosses)
    if (bp.cataclysmMove && e.phase >= bp.phases.length) {
      if (e.cataclysmCd === undefined) e.cataclysmCd = bp.cataclysmCd || 22;
      e.cataclysmCd -= dt * slow;
    }

    // Active Singularity / Gravity Pull Channel (Malakor, Elder, etc.)
    if (e.pullT > 0) {
      e.pullT -= dt;
      const pullAng = Math.atan2(e.y - e.h / 2 - (P.y - 10), e.x - P.x);
      P.x = clamp(P.x + Math.cos(pullAng) * 150 * dt, 12, WW - 12);
      if (Math.random() < 0.45) fx.push({ ring: [e.x, e.y - e.h / 2, 24 + e.pullT * 55], c: e.color || '#e056fd', t: 0.14 });
      if (e.pullT <= 0) {
        fx.push({ ring: [e.x, e.y - e.h / 2, 112], c: e.color || '#e056fd', t: 0.38, maxT: 0.38 });
        burstParticles(e.x, e.y - e.h / 2, 28, e.color || '#e056fd', 75, 220, { grav: 40, altCol: '#ffffff', size: 3 });
        addShake(6.5, 0.28);
        const rays = e.phase >= 3 ? 16 : 12;
        for (let i = 0; i < rays; i++) bolt(e, e.y - e.h / 2, (i * Math.PI * 2) / rays, 148, 0.92);
        if (Math.hypot(P.x - e.x, P.y - 10 - (e.y - e.h / 2)) < 98) {
          damagePlayer(e.dmg * 1.45, e, false, e.elem || 'chaos', 0.95);
        }
      }
    }

    if (e.wind > 0) {
      e.wind -= dt * slow * Math.min(1.3, mad);
      if (e.wind <= 0) {
        const toP = Math.atan2(P.y - 9 - (e.y - e.h / 2), dx);
        const handled = executeBossMove(e, e.act, bCtx);
        if (!handled) {
          if (e.act === 'swipe') {
            fx.push({ ring: [e.x, e.y - e.h / 2, e.w / 2 + 34], c: e.projColor || '#ff6b6b', t: 0.22 });
            if (Math.hypot(P.x - e.x, P.y - 9 - (e.y - e.h / 2)) < e.w / 2 + 38)
              damagePlayer(e.dmg * 1.65, e, e.elem === 'cold', e.elem || 'phys', e.elemRatio || 0.5);
          }
          if (e.act === 'charge') {
            e.vx = (dx > 0 ? 1 : -1) * (270 * spdScale);
            e.dash = 0.68;
          }
          if (e.act === 'slam') {
            e.vy = -335;
            e.vx = clamp(dx * 1.15, -240, 240);
            e.slam = true;
          }
          if (e.act === 'volley') for (let i = 0; i < 6; i++) bolt(e, e.y - 30, Math.PI + (i * Math.PI) / 5, 140, 0.78);
          if (e.act === 'dive') {
            e.dash = 0.58;
            e.vx = Math.cos(toP) * (265 * spdScale);
            e.vy = Math.max(45, Math.sin(toP) * (265 * spdScale));
          }
          if (e.act === 'brood')
            for (let i = 0; i < 2 && foes.length < 7; i++) {
              spawnFoe('flyer', { x: clamp(e.x + rnd(-55, 55), 35, WW - 35), y: curFloor - 64 }, 0, [], true);
              const m = foes[foes.length - 1];
              if (m) m.hp = m.max = m.max * 0.55;
            }
          if (e.act === 'spray') for (let i = -2; i <= 2; i++) bolt(e, e.y - e.h / 2, toP + i * 0.26, 158, 0.78);
          if (e.act === 'pillars') {
            [P.x, P.x - rnd(55, 105), P.x + rnd(55, 105)].forEach((x) => {
              hazards.push({ x: clamp(x, 24, WW - 24), t: 0.8, dmg: e.dmg * 1.2, elem: e.elem || 'light', elemRatio: 0.85, src: e });
            });
          }
          if (e.act === 'ring') for (let i = 0; i < 10; i++) bolt(e, e.y - e.h / 2, (i * Math.PI * 2) / 10 + rnd(0, 0.3), 108, 0.78);
          if (e.act === 'blink') {
            e.x = clamp(P.x + (Math.random() < 0.5 ? -1 : 1) * rnd(65, 150), 34, WW - 34);
            e.act = 'swipe';
            e.actLabel = MOVE_TELEGRAPH_LABELS.swipe?.label || 'SWIPE';
            e.actColor = e.color || '#ff6b6b';
            e.wind = 0.55;
            return;
          }
        }
        e.actLabel = '';
        e.cd = (e.act === 'swipe' ? 1.05 : isPinnacle ? 1.28 : e.secretBossId ? 1.42 : 1.62) / mad;
      }
      return;
    }

    if (fly) {
      if (e.dash > 0) {
        e.dash -= dt;
        e.x = clamp(e.x + e.vx * dt, 24, WW - 24);
        e.y = Math.min(curFloor, e.y + e.vy * dt);
        if (e.dash <= 0) e.rest = 0.65;
      } else if (e.rest > 0) e.rest -= dt;
      else {
        e.x = clamp(e.x + (dx > 0 ? 1 : -1) * (Math.abs(dx) > 85 ? 64 * spdScale : 0) * slow * dt, 28, WW - 28);
        const hoverY = curFloor - 56 - Math.sin(S.t * 2.2) * 14;
        e.y += clamp(hoverY - e.y, -85 * dt, 85 * dt);
      }
    } else {
      if (e.dash > 0) e.dash -= dt;
      else if (!e.slam) e.vx = (dx > 0 ? 1 : -1) * (e.kind === 'warden' ? 24 : isPinnacle ? 48 : 34) * spdScale * slow;
      const land = physics(e, dt, false);
      if (e.slam && land && e.vy === 0) {
        e.slam = false;
        const sCol = e.projColor || e.color || '#ff9a47';
        const sw = e.slamShockwave;
        e.slamShockwave = null;
        addShake(7, 0.3);
        burstParticles(e.x, curFloor - 4, 24, sCol, 60, 210, { grav: 150, altCol: '#ffe066', size: 3 });
        if (sw) {
          bossArenaObjs.push({
            kind: 'shockwave',
            x: e.x,
            y: curFloor,
            r: 18,
            maxR: 390,
            speed: 255,
            thickness: 14,
            jumpable: true,
            hitPlayer: false,
            dmg: e.dmg * 1.25,
            elem: sw.elem || e.elem || 'phys',
            color: sw.color || sCol
          });
          if (sw.count > 1) {
            delayedActions.push({
              t: 0.42,
              fn: () => {
                if (e.dead) return;
                bossArenaObjs.push({
                  kind: 'shockwave',
                  x: e.x,
                  y: curFloor,
                  r: 16,
                  maxR: 420,
                  speed: 285,
                  thickness: 14,
                  jumpable: true,
                  hitPlayer: false,
                  dmg: e.dmg * 1.2,
                  elem: sw.elem || e.elem || 'phys',
                  color: sw.color || sCol
                });
              }
            });
          }
          if (sw.pool) {
            bossArenaObjs.push({
              kind: 'pool',
              x: clamp(e.x - 52, 20, WW - 124),
              y: curFloor,
              w: 104,
              t: 7.0,
              maxT: 7.0,
              tickCd: 0,
              dmg: e.dmg * 0.62,
              elem: sw.elem || e.elem || 'fire',
              color: sw.color || sCol,
              poolStyle: sw.pool,
              slows: sw.pool === 'wax' || sw.pool === 'frost' || sw.pool === 'ink' || sw.pool === 'bramble'
            });
          }
        } else {
          bossArenaObjs.push({
            kind: 'shockwave',
            x: e.x,
            y: curFloor,
            r: 16,
            maxR: 310,
            speed: 230,
            thickness: 12,
            jumpable: true,
            hitPlayer: false,
            dmg: e.dmg * 1.05,
            elem: e.elem || 'phys',
            color: sCol
          });
          shots.push(
            { x: e.x, y: curFloor - 4, vx: 185, vy: 0, dmg: e.dmg * 0.82, t: 3, col: sCol, elem: e.elem || 'phys', elemRatio: e.elemRatio || 0.5, src: e },
            { x: e.x, y: curFloor - 4, vx: -185, vy: 0, dmg: e.dmg * 0.82, t: 3, col: sCol, elem: e.elem || 'phys', elemRatio: e.elemRatio || 0.5, src: e }
          );
        }
      }
    }

    if (e.cd <= 0 && !e.slam && !(e.dash > 0) && !(e.rest > 0) && !(e.pullT > 0)) {
      const close = Math.abs(dx) < e.w / 2 + 38 && Math.abs(P.y - e.y) < 54;
      let nextAct: string;
      if (bp.cataclysmMove && e.phase >= bp.phases.length && e.cataclysmCd <= 0) {
        nextAct = bp.cataclysmMove;
        e.cataclysmCd = bp.cataclysmCd || 22;
      } else {
        const pool = phaseSpec.moves.length ? phaseSpec.moves : bDef.moves && bDef.moves.length ? bDef.moves : ['charge', 'slam', 'volley'];
        if (close && Math.random() < (isPinnacle ? 0.25 : 0.4)) {
          nextAct = 'swipe';
        } else {
          const candidates = pool.length > 1 ? pool.filter((m: string) => m !== e.lastAct) : pool;
          nextAct = pick(candidates);
        }
      }
      e.act = nextAct;
      e.lastAct = nextAct;
      const meta = MOVE_TELEGRAPH_LABELS[nextAct];
      e.actLabel = meta ? meta.label : nextAct.toUpperCase().replace(/_/g, ' ');
      e.actColor = (meta && meta.color) || e.color || '#ffe066';
      e.wind = meta ? meta.wind : nextAct === 'swipe' ? 0.52 : isPinnacle ? 0.68 : 0.76;
      e.vx = 0;
    }
  }

  /* ---------- sprites & drawing ---------- */
  const SPR: Record<string, string[]> = {
    walkerA: ['..mmmm..', '.mmmmmm.', '.memmem.', '.mmmmmm.', '..mmmm..', '.mm..mm.', '.k....k.'],
    walkerB: ['..mmmm..', '.mmmmmm.', '.memmem.', '.mmmmmm.', '..mmmm..', '..m..m..', '..k..k..'],
    walkerWind: ['........', '..mmmm..', '.mmmmmm.', '.memmem.', '..mmmm..', '.mm..mm.', '.k....k.'],
    flyerA: ['m......m', 'mm....mm', '.mmmmmm.', '..meem..', '...mm...'],
    flyerB: ['...mm...', '..meem..', '.mmmmmm.', 'mm....mm', 'm......m'],
    shooterA: ['..mm..', '.mmmm.', '.meem.', '..mm..', '.mmmm.', 'mmmmmm', 'mmmmmm', '.k..k.'],
    shooterB: ['..mm..', '.mmmm.', '.meek.', '..mm..', '.mmmm.', 'mmmmmm', '.mmmm.', '.k..k.'],
    leaperA: ['m....m', '.mmmm.', 'memmem', '.mmmm.', 'm....m', 'k....k'],
    leaperB: ['.mmmm.', 'memmem', '.mmmm.', '.m..m.', '.k..k.', '......'],
    bruteA: ['..mmmm..', '.mmmmmm.', 'mmemmemm', 'mmmmmmmm', 'mmmmmmmm', '.mm..mm.', '.kk..kk.'],
    bruteB: ['..mmmm..', 'mmmmmmmm', 'mmemmemm', 'mmmmmmmm', '.mmmmmm.', '.m....m.', '.k....k.'],
    wispA: ['..ii..', '.meem.', 'mmmmmm', '.mmmm.', '..mm..'],
    wispB: ['.mmmm.', 'me..em', 'mmmmmm', '..ii..', '.m..m.'],
    pyroA: ['..hh..', '.mmmm.', '.meem.', 'mmmmmm', 'mmmmmm', '.mmmm.', '.k..k.'],
    pyroB: ['.h..h.', '.mmmm.', '.meek.', 'mmmmmm', '.mmmm.', 'mmmmmm', '.k..k.'],
    sentinelA: ['.bbbb.', 'bmmmmb', 'bmeemb', 'bmmmmb', '.mmmm.', '.m..m.', '.k..k.'],
    sentinelB: ['.bbbb.', 'bmmmmb', 'bmkkmb', 'bmmmmb', '.mmmm.', 'mm..mm', 'k....k'],
    stalkerA: ['..pp..', '.pmmp.', '.peep.', '..mm..', 'pmmmmp', '.m..m.', '.k..k.'],
    stalkerB: ['.p..p.', '.pmmp.', '.peep.', '..mm..', '.pmmp.', 'pm..mp', 'k....k'],
    weaverA: ['.v..v.', 'vmmmmv', '.meem.', 'vmmmmv', 'k.mm.k', 'k....k'],
    weaverB: ['v....v', '.mmmm.', 'vmeemv', '.mmmm.', 'k.mm.k', '.k..k.'],
    necroA: ['h.pp.h', '.mmmm.', '.peep.', 'pmmmmp', 'mmmmmm', '.mmmm.', '.k..k.'],
    necroB: ['.h..h.', '.mmmm.', '.peep.', '.pmmp.', 'pmmmmp', '.mmmm.', '.k..k.'],
    golemA: ['.ommmmo.', 'ommmmmmo', 'omemmemo', 'omhhhmo.', 'ommmmmmo', '.mm..mm.', 'kk....kk'],
    golemB: ['.ommmmo.', 'ommmmmmo', 'omemmemo', 'omhhhmo.', 'ommmmmmo', '..m..m..', '.kk..kk.'],
    stormA: ['..ii..', '.ibbi.', '.beeb.', 'ibmmbi', '.mmmm.', '..mm..', '.i..i.'],
    stormB: ['.i..i.', '.ibbi.', '.beeb.', '.bmmb.', 'ibmmbi', '..mm..', 'i....i'],
    frostA: ['i....i', 'iimmii', '.ieei.', '.immi.', '..ii..', '.i..i.'],
    frostB: ['..ii..', '.ieei.', 'iimmii', 'i....i', '..ii..', 'i....i'],
    dummy: ['..tt..', '.tttt.', '..tt..', 'tttttt', '..tt..', '.tttt.', '.tttt.', '..ww..', '..ww..', '..ww..', '.wwww.', 'wwwwww']
  };
  const COL: Record<string, string> = {
    h: '#f2c14e',
    f: '#f1c7a0',
    e: '#1d2130',
    b: '#4fb3a9',
    k: '#2b2f45',
    t: '#d8b26e',
    w: '#8a6a4a',
    p: '#b99cff',
    v: '#8ee05a',
    o: '#161925',
    i: '#bdefff',
    s: '#ffffff',
    r: '#ff5d6c'
  };
  function sprite(name: string, x: number, y: number, px: number, flip: boolean, m: string) {
    const r = SPR[name] || SPR.walkerA,
      w = r[0].length;
    for (let j = 0; j < r.length; j++)
      for (let i = 0; i < w; i++) {
        const ch = r[j][flip ? w - 1 - i : i];
        if (ch === '.') continue;
        g.fillStyle = ch === 'm' ? m : COL[ch];
        g.fillRect(Math.round(x - (w * px) / 2 + i * px), Math.round(y - r.length * px + j * px), px, px);
      }
  }
  function box(x: number, y: number, w: number, h: number, c: string) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function text(s: string, x: number, y: number, c?: string, al?: CanvasTextAlign) {
    g.font = '9px Menlo,monospace';
    g.textAlign = al || 'left';
    g.fillStyle = '#10121c';
    g.fillText(s, x + 1, y + 1);
    g.fillStyle = c || '#fff';
    g.fillText(s, x, y);
  }

  function drawHero() {
    drawDetailedHero(g, P, hero, S, curFloor);
  }

  function draw() {
    g.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
    const reg = S.mode === 'run' && S.region && REGIONS[S.region as RegionId] ? REGIONS[S.region as RegionId] : null;
    const pal = reg
      ? reg.palette
      : {
          skyTop: '#242a3f',
          skyBot: '#2f3650',
          farLayer: '#293048',
          midLayer: '#353d59',
          floorFill: '#161925',
          floorTop: '#6b759c',
          platTop: '#6b759c',
          platSide: '#2b2f45',
          accent: '#b99cff',
          particle: '#7fe0ff'
        };

    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(1, pal.skyBot);
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    const shakeOx = shakeT > 0 ? Math.round(rnd(-shakeMag, shakeMag)) : 0;
    const shakeOy = shakeT > 0 ? Math.round(rnd(-shakeMag, shakeMag)) : 0;
    let focusX = P ? P.x : 0;
    let focusY = P ? P.y : 0;
    if (S.cinematic && S.cinematic.t > 0) {
      const pbFoe = foes.find((f) => f.pinnacleBossId);
      if (pbFoe) {
        const prog = clamp((S.cinematic.max - S.cinematic.t) / S.cinematic.max, 0, 1);
        const pan = prog < 0.25 ? prog / 0.25 : prog > 0.82 ? (1 - prog) / 0.18 : 1;
        focusX = P.x + (pbFoe.x - P.x) * pan;
        focusY = P.y + (pbFoe.y - 16 - P.y) * pan;
      }
    }
    cam = P ? Math.round(clamp(focusX - W / 2, 0, Math.max(0, WW - W))) + shakeOx : 0;
    camY = P ? Math.round(clamp(focusY - H * 0.62, 0, Math.max(0, WH - H))) + shakeOy : 0;

    const rainDef = reg ? RAIN_BY_REGION[reg.id] : null;
    if (reg && rainDef) {
      // Bespoke architectural parallax & sky silhouettes for each of the Seven Rains
      if (rainDef.id === 'salt') {
        // Salt Rain — The Cured Orchard: chalk-white petrified trees & preserved canopy beams
        g.fillStyle = 'rgba(244,248,255,0.05)';
        for (let b = 0; b < 4; b++) {
          const bx = ((b * 155 - cam * 0.16) % (W + 140) + W + 140) % (W + 140) - 70;
          g.beginPath();
          g.moveTo(bx, 0);
          g.lineTo(bx + 32, 0);
          g.lineTo(bx + 90, H);
          g.lineTo(bx + 46, H);
          g.closePath();
          g.fill();
        }
        for (let i = 0; i < WW / 52 + 3; i++) {
          const tx = i * 52 - cam * 0.24;
          const topY = 44 + ((i * 31) % 42) - camY * 0.15;
          box(tx + 10, topY + 26, 7, H, pal.farLayer);
          box(tx, topY + 12, 26, 18, pal.farLayer);
          box(tx + 4, topY, 18, 14, pal.farLayer);
          box(tx + 3, topY + 10, 20, 2, 'rgba(232,240,248,0.22)');
        }
        for (let i = 0; i < WW / 74 + 3; i++) {
          const tx = i * 74 - 12 - cam * 0.48;
          const topY = 86 + ((i * 41) % 55) - camY * 0.34;
          box(tx + 12, topY + 26, 9, H, pal.midLayer);
          box(tx + 2, topY + 10, 30, 20, pal.midLayer);
          box(tx + 6, topY - 4, 22, 16, pal.midLayer);
          // Hanging white salt-crystals
          box(tx + 4, topY + 30, 2, 10, '#e8f0f8');
          box(tx + 26, topY + 30, 2, 7, '#d6e4f2');
        }
      } else if (rainDef.id === 'glass') {
        // Glass Rain — The Shatterfields: towering prismatic spires & diagonal light shafts
        for (let i = 0; i < WW / 62 + 3; i++) {
          const sx = i * 62 - cam * 0.25;
          const sy = 34 + ((i * 29) % 48) - camY * 0.18;
          box(sx + 6, sy, 14, H, pal.farLayer);
          box(sx + 10, sy - 16, 6, 16, pal.farLayer);
          box(sx + 12, sy - 26, 2, 10, '#7fe0ff');
        }
        g.fillStyle = 'rgba(127,224,255,0.06)';
        for (let b = 0; b < 5; b++) {
          const bx = ((b * 130 - cam * 0.3) % (W + 120) + W + 120) % (W + 120) - 60;
          g.beginPath();
          g.moveTo(bx, 0);
          g.lineTo(bx + 18, 0);
          g.lineTo(bx + 76, H);
          g.lineTo(bx + 46, H);
          g.closePath();
          g.fill();
        }
        for (let i = 0; i < WW / 82 + 3; i++) {
          const px = i * 82 - cam * 0.52;
          const py = 74 + ((i * 37) % 40) - camY * 0.35;
          box(px, py, 16, H, pal.midLayer);
          box(px + 2, py + 4, 2, H, 'rgba(180,242,255,0.32)');
          box(px + 4, py - 12, 8, 12, pal.midLayer);
        }
      } else if (rainDef.id === 'ink') {
        // Ink Rain — The Black Archive: drowned library bookshelves & drifting script columns
        for (let i = 0; i < WW / 58 + 3; i++) {
          const bx = i * 58 - cam * 0.32;
          const by = 24 + ((i * 19) % 28) - camY * 0.2;
          box(bx, by, 42, H, pal.farLayer);
          for (let sh = 0; sh < 6; sh++) {
            box(bx + 4, by + 18 + sh * 26, 34, 3, pal.skyTop);
            box(bx + 6, by + 10 + sh * 26, 5, 8, '#38466a');
            box(bx + 14, by + 9 + sh * 26, 6, 9, '#2c3554');
            box(bx + 24, by + 11 + sh * 26, 7, 7, '#495a87');
          }
        }
        for (let i = 0; i < WW / 96 + 3; i++) {
          const cx = i * 96 - cam * 0.56;
          box(cx + 12, 0, 2, 120, '#2a3352');
          box(cx + 7, 118, 12, 14, '#1b2038');
          box(cx + 10, 121, 6, 6, '#9cb4ff');
        }
      } else if (rainDef.id === 'wax') {
        // Wax Rain — The Tallow Deep: melted candle-spires with warm glowing wicks
        for (let i = 0; i < WW / 64 + 3; i++) {
          const cx = i * 64 - cam * 0.28;
          const cy = 54 + ((i * 33) % 52) - camY * 0.2;
          box(cx, cy, 24, H, pal.farLayer);
          box(cx - 2, cy + 6, 4, 18, pal.farLayer);
          box(cx + 22, cy + 10, 4, 24, pal.farLayer);
          const flk = Math.floor(S.t * 8 + i) % 2;
          box(cx + 11, cy - 6, 2, 6, '#4a2e20');
          box(cx + 9, cy - 12 - flk, 6, 7, '#ff7a3d');
          box(cx + 10, cy - 10 - flk, 4, 4, '#ffe066');
        }
        for (let i = 0; i < WW / 88 + 3; i++) {
          const cx = i * 88 - cam * 0.5;
          const cy = 96 + ((i * 29) % 45) - camY * 0.36;
          box(cx, cy, 30, H, pal.midLayer);
          box(cx + 3, cy, 6, 22, '#69402e');
          box(cx + 21, cy, 5, 32, '#5c3627');
        }
      } else if (rainDef.id === 'rust') {
        // Rust Rain — The Iron Orchard: riveted Cistern pipes & giant corroded gears
        for (let i = 0; i < WW / 76 + 3; i++) {
          const px = i * 76 - cam * 0.26;
          box(px + 10, 0, 16, H, pal.farLayer);
          box(px + 6, 42 + (i % 3) * 28, 24, 8, pal.midLayer);
          box(px + 6, 124 + (i % 2) * 20, 24, 8, pal.midLayer);
        }
        // Horizontal overhead Cistern conduit
        box(0, 22 - camY * 0.15, W, 14, pal.midLayer);
        for (let rx = 0; rx < W + 40; rx += 32) {
          const rpx = ((rx - cam * 0.45) % (W + 32) + W + 32) % (W + 32) - 16;
          box(rpx, 20 - camY * 0.15, 6, 18, '#663c2c');
        }
        for (let i = 0; i < WW / 92 + 3; i++) {
          const bx = i * 92 - cam * 0.52;
          const by = 82 + ((i * 31) % 36) - camY * 0.35;
          box(bx, by, 14, H, pal.midLayer);
          box(bx + 2, by + 6, 10, 3, '#d97a47');
        }
      } else if (rainDef.id === 'hush') {
        // Hush Rain — The Quiet: soundless monochrome velvet arches & still pale pillars
        for (let i = 0; i < WW / 68 + 3; i++) {
          const ax = i * 68 - cam * 0.28;
          const ay = 36 + ((i * 23) % 32) - camY * 0.18;
          box(ax, ay, 44, H, pal.farLayer);
          box(ax + 8, ay + 14, 28, H, pal.skyTop);
          box(ax + 6, ay + 12, 32, 3, 'rgba(218,224,236,0.14)');
        }
        for (let i = 0; i < WW / 88 + 3; i++) {
          const px = i * 88 - cam * 0.5;
          box(px, 0, 12, H, pal.midLayer);
          box(px + 12, 0, 2, H, 'rgba(218,224,236,0.12)');
        }
      } else {
        // Clear Rain — The Floor: towering Cistern spillway columns & translucent waterfall sheets
        for (let i = 0; i < WW / 70 + 3; i++) {
          const cx = i * 70 - cam * 0.26;
          box(cx, 0, 26, H, pal.farLayer);
          box(cx + 6, 0, 14, H, pal.midLayer);
          // Falling spillway water ribbons between columns
          g.fillStyle = 'rgba(214,242,255,0.08)';
          g.fillRect(Math.round(cx + 30), 0, 14, H);
        }
        for (let i = 0; i < WW / 96 + 3; i++) {
          const px = i * 96 - cam * 0.5;
          box(px, 32 - camY * 0.25, 16, H, pal.midLayer);
          box(px + 16, 32 - camY * 0.25, 3, H, 'rgba(214,242,255,0.22)');
        }
      }
    } else {
      // Dry Harbor twilight harbor skyline behind awning
      for (let i = 0; i < WW / 60 + 3; i++) {
        const bx = i * 60 - 10 - cam * 0.3;
        const by = 68 + ((i * 37) % 48);
        box(bx, by, 38, H, pal.farLayer);
        if (i % 2 === 0) box(bx + 10, by + 16, 6, 8, 'rgba(242,193,78,0.28)');
      }
      for (let i = 0; i < WW / 88 + 3; i++) {
        const bx = i * 88 - cam * 0.48;
        const by = 92 + ((i * 23) % 35);
        box(bx, by, 14, H, pal.midLayer);
      }
    }

    // Active Rain Precipitation Streaks (region Rain + layered Forecast Rains!)
    const activeRainList: RainId[] =
      S.mode === 'run'
        ? Array.from(
            new Set<RainId>([
              ...(rainDef ? [rainDef.id] : []),
              ...(((S.mapModStats && S.mapModStats.rains) || []) as RainId[])
            ])
          )
        : [];
    if (activeRainList.length > 0) {
      const dropsPerRain = Math.max(8, Math.floor(24 / activeRainList.length));
      activeRainList.forEach((rid, rIdx) => {
        const rInfo = RAINS[rid];
        const col = rInfo ? rInfo.color : pal.particle;
        const speedY = rid === 'hush' ? 22 : rid === 'salt' || rid === 'wax' ? 68 : rid === 'clear' ? 210 : 145;
        const driftX = rid === 'hush' ? 0 : rid === 'glass' ? -38 : -18;
        const hLen = rid === 'hush' ? 2 : rid === 'salt' ? 3 : rid === 'wax' ? 4 : rid === 'clear' ? 12 : 8;
        g.fillStyle = col;
        for (let m = 0; m < dropsPerRain; m++) {
          const seed = m * 73 + rIdx * 211;
          const rx = ((seed * 19 + S.t * driftX - cam * 0.65) % (W + 24) + W + 24) % (W + 24) - 12;
          const ry = ((seed * 31 + S.t * speedY - camY * 0.55) % (H + 20) + H + 20) % (H + 20) - 10;
          g.fillRect(Math.round(rx), Math.round(ry), rid === 'wax' ? 2 : 1, hLen);
        }
      });
    } else {
      // Gentle dry harbor lanterns / embers drifting in the night air
      for (let m = 0; m < 10; m++) {
        const mx = ((m * 97 + S.t * (8 + (m % 4) * 3) - cam * 0.5) % (W + 20) + W + 20) % (W + 20) - 10;
        const my = ((m * 53 + Math.sin(S.t * 1.4 + m) * 14) % H + H) % H;
        box(mx, my, 2, 2, pal.particle);
      }
    }

    // Atmospheric horizon mist band & sky celestial accents for fullscreen depth
    const mistGrad = g.createLinearGradient(0, H * 0.42, 0, H);
    mistGrad.addColorStop(0, 'rgba(0,0,0,0)');
    mistGrad.addColorStop(0.68, pal.accent + '14');
    mistGrad.addColorStop(1, pal.skyBot + '48');
    g.fillStyle = mistGrad;
    g.fillRect(0, Math.floor(H * 0.42), W, Math.ceil(H * 0.58));

    // Distant Cistern clouds / glowing horizon dust drifting slowly
    g.fillStyle = pal.accent + '12';
    const cloudT = S.t || 0;
    for (let cl = 0; cl < 4; cl++) {
      const cx = (((cl * 145 + cloudT * (4 + cl) - cam * 0.12) % (W + 140)) + W + 140) % (W + 140) - 70;
      const cy = 26 + cl * 18;
      g.fillRect(Math.round(cx), cy, 68 + (cl % 2) * 26, 6);
      g.fillRect(Math.round(cx + 12), cy - 3, 44, 4);
    }

    if (!P) return;
    g.save();
    g.translate(-cam, -camY);

    const biomeRain: RainId | 'hub' = rainDef ? rainDef.id : 'hub';

    // Overhead ceiling cornice / hanging biome fixtures (so high rooms & suspended walkways feel anchored)
    if (S.mode === 'run') {
      box(0, 0, WW, 7, pal.platSide);
      box(0, 6, WW, 2, 'rgba(0,0,0,0.42)');
      for (let cx = 24; cx < WW - 24; cx += 64) {
        const seed = ((cx * 17 + (S.room || 1) * 31) % 100) / 100;
        if (biomeRain === 'salt') {
          // Hanging white salt icicles & calcified trellis rafters
          box(cx, 7, 3, 9 + Math.floor(seed * 12), '#dbe7f3');
          box(cx + 1, 7, 1, 12 + Math.floor(seed * 14), '#ffffff');
        } else if (biomeRain === 'glass') {
          // Suspended prismatic glass shards catching light
          g.fillStyle = 'rgba(155,232,255,0.45)';
          g.beginPath();
          g.moveTo(cx, 7);
          g.lineTo(cx + 6, 7);
          g.lineTo(cx + 3, 20 + seed * 14);
          g.closePath();
          g.fill();
        } else if (biomeRain === 'rust') {
          // Overhead riveted Cistern conduits & hanging chains
          box(cx, 7, 5, 10, '#4f2c20');
          for (let cy = 17; cy < 34 + seed * 18; cy += 5) {
            box(cx + 1, cy, 3, 3, '#6e3d2b');
          }
        } else if (biomeRain === 'wax') {
          // Hanging melted tallow stalactites
          box(cx, 7, 5, 8 + Math.floor(seed * 10), '#cfa678');
          box(cx + 1, 15 + Math.floor(seed * 10), 2, 5, '#e8caa0');
        } else if (biomeRain === 'ink') {
          // Hanging wrought-iron archive lantern chains
          box(cx + 2, 7, 1, 18 + Math.floor(seed * 16), '#3d4c73');
          box(cx, 25 + Math.floor(seed * 16), 5, 6, '#1c233a');
          box(cx + 1, 26 + Math.floor(seed * 16), 3, 3, '#9cb4ff');
        } else if (biomeRain === 'clear') {
          // Cistern stone weir keystones with dripping water threads
          box(cx - 2, 7, 10, 6, pal.platTop);
          g.fillStyle = 'rgba(180,235,255,0.28)';
          g.fillRect(cx + 2, 13, 1, 18 + ((S.t * 40 + cx) % 24));
        }
      }
    }

    // Richly textured masonry / terrain ground floor
    const floorH = Math.max(44, WH - curFloor + 44);
    const flGrad = g.createLinearGradient(0, curFloor, 0, curFloor + floorH);
    flGrad.addColorStop(0, pal.platSide);
    flGrad.addColorStop(0.24, pal.floorFill);
    flGrad.addColorStop(1, '#090b12');
    g.fillStyle = flGrad;
    g.fillRect(0, curFloor, WW, floorH);
    // Beveled flagstone / road cap along the ground surface
    box(0, curFloor, WW, 5, pal.floorTop);
    box(0, curFloor, WW, 1.2, 'rgba(255,255,255,0.28)');
    box(0, curFloor + 5, WW, 2, 'rgba(0,0,0,0.45)');
    // Staggered stone masonry courses & weathered seams in the floor
    for (let row = 0; row < 3; row++) {
      const ry = curFloor + 7 + row * 10;
      const off = (row % 2) * 14;
      g.fillStyle = 'rgba(0,0,0,0.28)';
      g.fillRect(0, ry + 9, WW, 1);
      for (let fx = off; fx < WW; fx += 28) {
        g.fillStyle = 'rgba(0,0,0,0.32)';
        g.fillRect(fx, ry, 1, 9);
        g.fillStyle = 'rgba(255,255,255,0.06)';
        g.fillRect(fx + 1, ry + 1, 25, 1);
        if ((fx + row * 11) % 56 === 0) {
          box(fx + 6, ry + 3, 10, 3, pal.midLayer);
        }
      }
    }

    // Grounded Biome Surface Details & Props (deterministic, non-blocking depth art)
    for (let gx = 28; gx < WW - 28; gx += 46) {
      const hsh = (gx * 29 + (S.room || 1) * 73) % 97;
      if (hsh < 28) continue;
      if (biomeRain === 'salt') {
        // Calcified salt crystal cluster & white petrified root
        g.fillStyle = '#e8f0f8';
        g.beginPath();
        g.moveTo(gx, curFloor);
        g.lineTo(gx + 3, curFloor - 7 - (hsh % 5));
        g.lineTo(gx + 6, curFloor);
        g.fill();
        g.fillStyle = '#bfd2e6';
        g.beginPath();
        g.moveTo(gx + 5, curFloor);
        g.lineTo(gx + 8, curFloor - 4 - (hsh % 3));
        g.lineTo(gx + 10, curFloor);
        g.fill();
      } else if (biomeRain === 'glass') {
        // Faceted glowing prism cluster on floor
        g.fillStyle = 'rgba(127,224,255,0.55)';
        g.beginPath();
        g.moveTo(gx, curFloor);
        g.lineTo(gx + 2, curFloor - 9);
        g.lineTo(gx + 5, curFloor - 5);
        g.lineTo(gx + 7, curFloor);
        g.fill();
        box(gx + 2, curFloor - 8, 1, 5, '#ffffff');
      } else if (biomeRain === 'ink') {
        // Soaked book stack & shimmering ink puddle
        box(gx - 2, curFloor - 1, 16, 2, '#14192b');
        box(gx + 1, curFloor - 3, 9, 3, '#3b4a73');
        box(gx + 2, curFloor - 6, 7, 3, '#586999');
        box(gx + 3, curFloor - 5, 5, 1, '#9cb4ff');
      } else if (biomeRain === 'wax') {
        // Melted candle cluster with warm tiny flickering flame
        const fl = Math.sin(S.t * 10 + gx) > 0 ? 1 : 0;
        box(gx, curFloor - 6, 4, 6, '#e0bc8d');
        box(gx + 4, curFloor - 4, 3, 4, '#c49b6c');
        box(gx + 1, curFloor - 9 - fl, 2, 3, '#ff7a3d');
        box(gx + 1, curFloor - 8 - fl, 1, 2, '#ffe066');
      } else if (biomeRain === 'rust') {
        // Riveted floor grate & corroded cogwheel half-buried
        box(gx, curFloor - 2, 14, 3, '#4a291e');
        box(gx + 2, curFloor - 1, 2, 1, '#d97a47');
        box(gx + 6, curFloor - 1, 2, 1, '#d97a47');
        box(gx + 10, curFloor - 1, 2, 1, '#d97a47');
        if (hsh > 62) {
          g.strokeStyle = '#8a4a31';
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(gx + 7, curFloor, 5, Math.PI, 0);
          g.stroke();
        }
      } else if (biomeRain === 'hush') {
        // Pale silent stone lantern post
        box(gx + 3, curFloor - 12, 2, 12, '#43495c');
        box(gx + 1, curFloor - 16, 6, 5, '#2b3040');
        box(gx + 2, curFloor - 15, 4, 3, 'rgba(218,224,236,0.7)');
      } else if (biomeRain === 'clear') {
        // Rippling clear cistern puddle & reeds
        box(gx - 3, curFloor - 1, 18, 2, 'rgba(155,224,255,0.45)');
        box(gx + 1, curFloor - 1, 6, 1, 'rgba(255,255,255,0.55)');
        box(gx + 12, curFloor - 7, 1, 7, '#4c8f7b');
        box(gx + 14, curFloor - 5, 1, 5, '#66b59d');
      } else {
        // Dry Harbor wooden dock bollards & warm lantern tufts
        box(gx, curFloor - 5, 4, 5, '#594230');
        box(gx - 1, curFloor - 6, 6, 2, '#7d5d43');
      }
    }

    // Solid architectural structures (walls, terraces, pillars, retaining cliffs) with rich stonework
    SOLIDS.forEach((b) => {
      if (b.kind === 'earth') {
        const eg = g.createLinearGradient(0, b.y, 0, b.y + b.h);
        eg.addColorStop(0, pal.platSide);
        eg.addColorStop(0.25, pal.floorFill);
        eg.addColorStop(1, '#0b0e17');
        g.fillStyle = eg;
        g.fillRect(b.x, b.y, b.w, b.h);
        box(b.x, b.y, b.w, 5, pal.floorTop);
        box(b.x, b.y, b.w, 1.2, 'rgba(255,255,255,0.28)');
        box(b.x, b.y + 5, b.w, 2, 'rgba(0,0,0,0.42)');
        // Retaining stone courses
        for (let sy = b.y + 10; sy < b.y + b.h - 4; sy += 12) {
          g.fillStyle = 'rgba(0,0,0,0.26)';
          g.fillRect(b.x, sy, b.w, 1);
          const off = (Math.floor((sy - b.y) / 12) % 2) * 12;
          for (let sx = b.x + off + 10; sx < b.x + b.w - 6; sx += 24) {
            g.fillStyle = 'rgba(0,0,0,0.3)';
            g.fillRect(sx, sy - 11, 1, 11);
            g.fillStyle = 'rgba(255,255,255,0.06)';
            g.fillRect(sx + 1, sy - 10, Math.min(18, b.x + b.w - sx - 2), 1);
          }
        }
      } else if (b.kind === 'pillar') {
        box(b.x, b.y, b.w, b.h, pal.platSide);
        // Fluted architectural column grooves & rim light
        box(b.x + 2, b.y + 5, Math.max(2, b.w - 4), Math.max(2, b.h - 10), pal.midLayer);
        box(b.x + 4, b.y + 6, 2, Math.max(2, b.h - 12), 'rgba(255,255,255,0.16)');
        if (b.w >= 14) box(b.x + b.w - 5, b.y + 6, 2, Math.max(2, b.h - 12), 'rgba(0,0,0,0.28)');
        // Stepped capital & plinth base
        box(b.x - 3, b.y, b.w + 6, 5, pal.platTop);
        box(b.x - 3, b.y, b.w + 6, 1.2, 'rgba(255,255,255,0.32)');
        box(b.x - 1, b.y + 5, b.w + 2, 2, 'rgba(0,0,0,0.38)');
        box(b.x - 3, b.y + b.h - 5, b.w + 6, 5, pal.platTop);
        box(b.x - 1, b.y + b.h - 7, b.w + 2, 2, pal.platSide);
      } else {
        box(b.x, b.y, b.w, b.h, pal.platSide);
        box(b.x, b.y, b.w, 4, pal.platTop);
        box(b.x, b.y, b.w, 1.2, 'rgba(255,255,255,0.26)');
        box(b.x, b.y, 2, b.h, 'rgba(255,255,255,0.12)');
        box(b.x + b.w - 2, b.y, 2, b.h, 'rgba(0,0,0,0.35)');
        for (let sy = b.y + 12; sy < b.y + b.h - 6; sy += 14) {
          box(b.x + 2, sy, Math.max(4, b.w - 4), 1.5, 'rgba(0,0,0,0.34)');
          box(b.x + 2, sy + 1.5, Math.max(4, b.w - 4), 1, 'rgba(255,255,255,0.06)');
        }
      }
    });

    // Helper: find nearest solid ground/block top directly under a given (x, fromY) so supports land cleanly!
    const findSupportFloorY = (sx: number, fromY: number): number => {
      let best = curFloor;
      for (let i = 0; i < SOLIDS.length; i++) {
        const s = SOLIDS[i];
        if (sx >= s.x && sx <= s.x + s.w && s.y >= fromY && s.y < best) {
          best = s.y;
        }
      }
      return best;
    };

    // GROUNDED ARCHITECTURAL PLATFORMS — ZERO random floating platforms!
    // Pass 1: Background structural supports (pillars, trusses, bookcases, arches, cantilever wall brackets, or ceiling suspension chains)
    PLATS.forEach((p) => {
      if (p.moving) {
        const amp = p.moveAmp || 60;
        const bx = p.baseX || p.x;
        const by = p.baseY || p.y;
        const rx = p.moveAxis === 'y' ? 0 : amp;
        const ry = p.moveAxis === 'y' ? amp : 0;
        const x1 = bx - rx + p.w / 2;
        const y1 = by - ry + 4;
        const x2 = bx + rx + p.w / 2;
        const y2 = by + ry + 4;
        // Riveted iron rail beam + terminal anchor pylons
        g.save();
        g.strokeStyle = '#2d344a';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
        g.strokeStyle = 'rgba(242,193,78,0.52)';
        g.lineWidth = 1.4;
        g.setLineDash([5, 4]);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
        g.restore();
        // Anchor caps at rail ends (with thin cable/post anchor to wall or floor)
        box(x1 - 4, y1 - 4, 8, 8, '#3f4761');
        box(x1 - 2, y1 - 2, 4, 4, '#f2c14e');
        box(x2 - 4, y2 - 4, 8, 8, '#3f4761');
        box(x2 - 2, y2 - 2, 4, 4, '#f2c14e');
        if (p.moveAxis === 'y') {
          // Vertical lift shaft chains up to ceiling
          g.fillStyle = 'rgba(72,82,110,0.55)';
          g.fillRect(Math.round(x1 - 1), 0, 2, Math.round(y1 - 4));
        }
        return;
      }

      // Check if platform edges abut a solid wall for stone/iron cantilever brackets
      const leftWall = SOLIDS.some((s) => Math.abs(s.x + s.w - p.x) <= 10 && p.y >= s.y - 4 && p.y <= s.y + s.h);
      const rightWall = SOLIDS.some((s) => Math.abs(s.x - (p.x + p.w)) <= 10 && p.y >= s.y - 4 && p.y <= s.y + s.h);
      const leftFloor = findSupportFloorY(p.x + 8, p.y + 7);
      const rightFloor = findSupportFloorY(p.x + p.w - 8, p.y + 7);
      const dropDist = Math.min(leftFloor, rightFloor) - (p.y + 7);
      const isSuspended = !leftWall && !rightWall && dropDist > 132;

      if (leftWall) {
        // Forged iron / carved stone cantilever corbel bracket into left wall
        g.fillStyle = pal.platSide;
        g.beginPath();
        g.moveTo(p.x, p.y + 7);
        g.lineTo(p.x + Math.min(24, p.w * 0.45), p.y + 7);
        g.lineTo(p.x, p.y + 26);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.16)';
        g.lineWidth = 1;
        g.stroke();
      }
      if (rightWall) {
        g.fillStyle = pal.platSide;
        g.beginPath();
        g.moveTo(p.x + p.w, p.y + 7);
        g.lineTo(p.x + p.w - Math.min(24, p.w * 0.45), p.y + 7);
        g.lineTo(p.x + p.w, p.y + 26);
        g.closePath();
        g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.16)';
        g.lineWidth = 1;
        g.stroke();
      }

      if (isSuspended) {
        // High catwalk / hanging gallery — suspended cleanly from ceiling beams by iron chains & shackles
        const anchors = p.w >= 90 ? [p.x + 10, p.x + p.w - 10] : [p.x + 8, p.x + p.w - 8];
        anchors.forEach((ax) => {
          g.fillStyle = 'rgba(18,22,36,0.65)';
          g.fillRect(Math.round(ax - 1.5), 6, 3, Math.max(0, Math.round(p.y - 6)));
          // Individual chain links
          for (let cy = 8; cy < p.y - 2; cy += 6) {
            box(ax - 1.5, cy, 3, 4, '#5a6482');
            box(ax - 0.5, cy + 1, 1, 2, '#161b29');
          }
          // Ceiling shackle & deck ring
          box(ax - 3, 6, 6, 3, pal.platTop);
          box(ax - 3, p.y - 2, 6, 3, '#7b87a8');
        });
      } else if (!(leftWall && rightWall && p.w < 96)) {
        // Grounded architectural supports reaching all the way to the floor or solid beneath!
        const posts =
          p.w >= 115
            ? [p.x + 10, p.x + p.w / 2, p.x + p.w - 10]
            : p.w >= 52
              ? [p.x + 9, p.x + p.w - 9]
              : [p.x + p.w / 2];

        posts.forEach((px, pi) => {
          const fy = findSupportFloorY(px, p.y + 7);
          const ph = Math.max(0, fy - (p.y + 7));
          if (ph <= 2) return;
          if (biomeRain === 'salt') {
            // Petrified white orchard post + cross-brace
            box(px - 3, p.y + 7, 6, ph, '#273545');
            box(px - 2, p.y + 7, 3, ph, '#506780');
            box(px - 4, p.y + 7, 8, 3, '#c8d8e8');
            box(px - 4, fy - 3, 8, 3, '#9bb2c9');
          } else if (biomeRain === 'glass') {
            // Translucent crystal strut pillar
            g.fillStyle = 'rgba(72,146,184,0.34)';
            g.fillRect(Math.round(px - 3.5), Math.round(p.y + 7), 7, Math.round(ph));
            g.fillStyle = 'rgba(180,242,255,0.42)';
            g.fillRect(Math.round(px - 1.5), Math.round(p.y + 7), 1.5, Math.round(ph));
            box(px - 4.5, p.y + 7, 9, 3, '#7fe0ff');
          } else if (biomeRain === 'ink') {
            // Archive wooden/iron bookshelf stanchion
            box(px - 4, p.y + 7, 8, ph, '#1b2238');
            box(px - 3, p.y + 7, 6, ph, '#2b3554');
            for (let sy = p.y + 16; sy < fy - 6; sy += 14) {
              box(px - 3, sy, 6, 2, '#495a87');
            }
          } else if (biomeRain === 'rust') {
            // Riveted iron girder trestle
            box(px - 3, p.y + 7, 6, ph, '#3d2219');
            box(px - 1, p.y + 7, 2, ph, '#7a4531');
            for (let sy = p.y + 13; sy < fy - 4; sy += 12) {
              box(px - 3, sy, 6, 2, '#9e573b');
            }
          } else {
            // Carved stone masonry colonnade pier (wax / hush / clear / hub)
            box(px - 3.5, p.y + 7, 7, ph, pal.platSide);
            box(px - 2, p.y + 7, 2, ph, 'rgba(255,255,255,0.12)');
            box(px - 5, p.y + 7, 10, 3, pal.platTop);
            box(px - 5, fy - 4, 10, 4, pal.platTop);
          }

          // Subtle arch / diagonal truss brace connecting adjacent posts under wide bridges
          if (pi < posts.length - 1 && ph >= 18) {
            const nextPx = posts[pi + 1];
            const span = nextPx - px;
            if (span > 22 && span < 120) {
              g.strokeStyle = biomeRain === 'rust' ? 'rgba(148,82,54,0.45)' : 'rgba(255,255,255,0.11)';
              g.lineWidth = 1.4;
              g.beginPath();
              if (biomeRain === 'rust') {
                // Steel X-truss brace beneath bridge deck
                const braceH = Math.min(26, ph * 0.55);
                g.moveTo(px + 2, p.y + 8);
                g.lineTo(nextPx - 2, p.y + 8 + braceH);
                g.moveTo(nextPx - 2, p.y + 8);
                g.lineTo(px + 2, p.y + 8 + braceH);
              } else {
                // Architectural vaulted arch under stone/wood bridge
                g.moveTo(px + 3, p.y + 18);
                g.quadraticCurveTo((px + nextPx) / 2, p.y + 5, nextPx - 3, p.y + 18);
              }
              g.stroke();
            }
          }
        });
      }
    });

    // Pass 2: Crisp detailed platform walking decks & trims
    PLATS.forEach((p) => {
      if (p.moving) {
        box(p.x, p.y, p.w, 8, '#3f4763');
        box(p.x, p.y, p.w, 3, '#f2c14e');
        box(p.x, p.y, p.w, 1, '#fff6c2');
        box(p.x + 3, p.y + 6, 6, 4, '#242a3d');
        box(p.x + p.w - 9, p.y + 6, 6, 4, '#242a3d');
        const gearPulse = Math.floor(S.t * 6) % 2;
        box(p.x + 5 + gearPulse, p.y + 7, 2, 2, '#ffe066');
        box(p.x + p.w - 7 - gearPulse, p.y + 7, 2, 2, '#ffe066');
      } else {
        // Layered deck stone/timber slab with end-cap molding & bevel highlight
        box(p.x - 1, p.y, p.w + 2, 4, pal.platTop);
        box(p.x - 1, p.y, p.w + 2, 1.2, 'rgba(255,255,255,0.34)');
        box(p.x, p.y + 4, p.w, 4, pal.platSide);
        box(p.x + 1, p.y + 8, p.w - 2, 1.5, 'rgba(0,0,0,0.42)');
        // Stone joint lines / rivets / biome overhang accents
        for (let px = p.x + 10; px < p.x + p.w - 6; px += 18) {
          box(px, p.y + 1, 1, 6, 'rgba(0,0,0,0.32)');
          box(px + 1, p.y + 1, 1, 3, 'rgba(255,255,255,0.12)');
          if ((Math.round(px) % 36) < 18) {
            box(px + 5, p.y + 7, 2, 3, pal.accent);
          }
        }
      }
    });

    // Render Unique Regional Environmental Hazards & Aspects
    if (S.mode === 'run' && S.env && S.env.length) {
      S.env.forEach((ev: RoomEnvObject) => {
        if (ev.kind === 'lava_pool') {
          // Radiant heat glow above trench
          g.save();
          const lg = g.createLinearGradient(0, ev.y - 16, 0, ev.y + ev.h);
          lg.addColorStop(0, 'rgba(255,100,30,0)');
          lg.addColorStop(0.75, 'rgba(255,110,36,0.22)');
          lg.addColorStop(1, 'rgba(255,150,55,0.4)');
          g.fillStyle = lg;
          g.fillRect(Math.round(ev.x - 2), Math.round(ev.y - 16), Math.round(ev.w + 4), Math.round(ev.h + 16));
          g.restore();
          // Scorched basalt rim & molten body
          box(ev.x - 3, ev.y - 1, ev.w + 6, 10, '#2a1210');
          box(ev.x - 1, ev.y - 1, 2, 4, '#4f241c');
          box(ev.x + ev.w - 1, ev.y - 1, 2, 4, '#4f241c');
          box(ev.x, ev.y, ev.w, ev.h, '#b82a14');
          box(ev.x + 2, ev.y, ev.w - 4, 4, '#ff682b');
          box(ev.x + 4, ev.y, ev.w - 8, 1.5, '#ffd452');
          // Dark cooling magma crust rafts + bright rising bubbles
          for (let lx = ev.x + 6; lx < ev.x + ev.w - 10; lx += 16) {
            const drift = Math.sin(S.t * 1.4 + lx * 0.1) * 3;
            box(lx + drift, ev.y + 3, 7, 2, '#59160d');
            const bub = Math.sin(S.t * 5.2 + lx * 0.23) * 2.2;
            box(lx + 2, ev.y - 1.5 + bub, 5, 2, '#ffe875');
          }
        } else if (ev.kind === 'frost_patch') {
          // Translucent crystalline ice sheet with diagonal shimmer glints
          box(ev.x - 1, ev.y + 1, ev.w + 2, 5, '#2b6b8f');
          box(ev.x, ev.y + 1, ev.w, 3.5, '#7fe0ff');
          box(ev.x + 2, ev.y + 1, ev.w - 4, 1.5, '#dcf8ff');
          for (let ix = ev.x + 6; ix < ev.x + ev.w - 6; ix += 14) {
            const gl = Math.sin(S.t * 4 + ix * 0.15) > 0.35;
            box(ix, ev.y - 1, 2, 2, gl ? '#ffffff' : '#a8ecff');
            box(ix + 5, ev.y + 2, 4, 1, 'rgba(255,255,255,0.65)');
          }
        } else if (ev.kind === 'updraft_vent') {
          const baseY = ev.y + ev.h;
          const isFire = ev.elem === 'fire';
          const vCol = isFire ? '#ff9a47' : '#7fe0ff';
          const vTint = isFire ? 'rgba(255,140,66,0.16)' : 'rgba(127,224,255,0.15)';
          box(ev.x - 2, baseY - 6, ev.w + 4, 6, isFire ? '#3d221c' : '#2e4059');
          box(ev.x + 2, baseY - 5, ev.w - 4, 3, vCol);
          g.save();
          g.fillStyle = vTint;
          g.fillRect(Math.round(ev.x + 2), Math.round(ev.y), ev.w - 4, ev.h - 4);
          g.fillStyle = isFire ? 'rgba(255,224,120,0.6)' : 'rgba(220,248,255,0.6)';
          for (let s = 0; s < 6; s++) {
            const ry = baseY - 8 - ((S.t * 105 + s * (ev.h / 6)) % Math.max(12, ev.h - 10));
            g.fillRect(Math.round(ev.x + 4 + ((s * 7) % Math.max(6, ev.w - 8))), Math.round(ry), 2, 11);
          }
          g.restore();
        } else if (ev.kind === 'poison_bush') {
          // Detailed Variable-Length Floor/Platform AND Wall-Mounted Green Spike Mats!
          const seed = Math.round(ev.x * 7 + ev.y * 13);
          if (ev.isWall) {
            const faceRight = ev.wallSide === 'left';
            const wallX = faceRight ? ev.x : ev.x + ev.w;
            const outDir = faceRight ? 1 : -1;
            // Dark mossy creeping root runner clinging to the wall
            box(faceRight ? ev.x : ev.x + ev.w - 6, ev.y, 6, ev.h, '#142d1a');
            box(faceRight ? ev.x + 2 : ev.x + ev.w - 8, ev.y + 2, 5, Math.max(4, ev.h - 4), '#234f2b');
            box(faceRight ? ev.x + 3 : ev.x + ev.w - 6, ev.y + 3, 2, Math.max(4, ev.h - 6), '#35733b');
            // Outward-pointing thorny green spikes & crimson tips spanning the full vertical length
            for (let by = ev.y + 3; by < ev.y + ev.h - 4; by += 7) {
              const sLen = 6 + ((seed + Math.round(by)) % 5);
              const tipX = wallX + outDir * (4 + sLen);
              const baseX = wallX + outDir * 3;
              g.fillStyle = ((by + seed) % 14) < 7 ? '#4fa347' : '#6cc954';
              g.beginPath();
              g.moveTo(baseX, by - 2.5);
              g.lineTo(tipX, by + 0.5);
              g.lineTo(baseX, by + 3.5);
              g.closePath();
              g.fill();
              // Sharp needle tip highlight
              box(tipX - (faceRight ? 2 : 0), by, 2, 1.5, ((by + seed) % 21) < 7 ? '#ff6b81' : '#b7ff75');
              // Pulsing toxic spore pod every ~21px
              if (Math.round(by - ev.y) % 21 < 7) {
                const spCol = Math.floor(S.t * 3 + by) % 2 ? '#9ef567' : '#d599ff';
                box(wallX + outDir * 5, by - 1, 3, 3, spCol);
              }
            }
          } else {
            // Horizontal floor or platform Green Spike Mat of variable length (24px..146px)
            const baseY = ev.y + ev.h;
            // Shadow + tangled dark-emerald root carpet
            box(ev.x + 1, baseY - 2, ev.w - 2, 3, 'rgba(0,0,0,0.4)');
            box(ev.x, baseY - 6, ev.w, 6, '#142d1a');
            box(ev.x + 2, baseY - 8, Math.max(6, ev.w - 4), 5, '#24522c');
            box(ev.x + 4, baseY - 7, Math.max(4, ev.w - 8), 2, '#3a7d41');
            // Alternating jagged triangular thorns & briar blades along full width
            for (let bx = ev.x + 4; bx < ev.x + ev.w - 4; bx += 7) {
              const spikeH = 7 + ((seed + Math.round(bx)) % 6);
              g.fillStyle = ((bx + seed) % 14) < 7 ? '#4ea346' : '#6ecc54';
              g.beginPath();
              g.moveTo(bx - 3, baseY - 5);
              g.lineTo(bx + 0.5, baseY - 5 - spikeH);
              g.lineTo(bx + 4, baseY - 5);
              g.closePath();
              g.fill();
              // Bright toxic thorn tip / crimson barb
              box(bx - 0.5, baseY - 6 - spikeH, 2, 2, ((bx + seed) % 21) < 7 ? '#ff6b81' : '#c0ff7a');
              // Pulsing spore bulb scattered along the mat
              if (Math.round(bx - ev.x) % 21 < 7) {
                const spCol = Math.floor(S.t * 3.2 + bx) % 2 ? '#9ef567' : '#d599ff';
                box(bx - 1, baseY - 10, 3, 3, spCol);
              }
            }
          }
        } else if (ev.kind === 'falling_shard') {
          const anchorY = ev.baseY ?? ev.y;
          const curY = ev.activeT < 0 ? (ev.dropY ?? anchorY) : anchorY;
          const shakeX = ev.activeT > 0 ? Math.sin(S.t * 58 + ev.x) * 2.2 : 0;
          const isFire = ev.elem === 'fire';
          const isCold = ev.elem === 'cold';
          const isVoid = ev.elem === 'void';
          const isLight = ev.elem === 'light';
          const mainCol = isFire ? '#ff7a3d' : isCold ? '#7fe0ff' : isVoid ? '#c98aff' : isLight ? '#ffe885' : '#cdd8e8';
          const darkCol = isFire ? '#6e2314' : isCold ? '#2b5e7a' : isVoid ? '#452463' : isLight ? '#7a6321' : '#536278';
          // Ceiling socket mount
          box(ev.x - 2, anchorY - 4, ev.w + 4, 5, '#2b3247');
          box(ev.x, anchorY - 3, ev.w, 2, darkCol);
          // Respawn cooldown: show tiny regrowing nub
          if (ev.cd > 0) {
            const grow = clamp(1 - ev.cd / Math.max(0.5, ev.maxCd || 3.4), 0.1, 1);
            box(ev.x + 4, anchorY, 6, Math.round(8 * grow), darkCol);
          } else {
            // Telegraph warning dotted drop line
            if (ev.activeT > 0) {
              g.save();
              g.strokeStyle = 'rgba(255,93,108,0.5)';
              g.lineWidth = 1;
              g.setLineDash([4, 4]);
              g.beginPath();
              g.moveTo(ev.x + ev.w / 2, curY + ev.h);
              g.lineTo(ev.x + ev.w / 2, curFloor);
              g.stroke();
              g.restore();
            }
            // Faceted hanging/falling shard body
            const sx = ev.x + shakeX;
            g.fillStyle = darkCol;
            g.beginPath();
            g.moveTo(sx + 1, curY);
            g.lineTo(sx + ev.w - 1, curY);
            g.lineTo(sx + ev.w / 2, curY + ev.h);
            g.closePath();
            g.fill();
            g.fillStyle = mainCol;
            g.beginPath();
            g.moveTo(sx + 3, curY);
            g.lineTo(sx + ev.w / 2 + 1, curY);
            g.lineTo(sx + ev.w / 2, curY + ev.h - 2);
            g.closePath();
            g.fill();
            box(sx + ev.w / 2 - 1, curY + 2, 1.5, ev.h * 0.45, '#ffffff');
          }
        } else if (ev.kind === 'magma_geyser') {
          const tele = ev.activeT <= 0 && ev.cd <= 0.85;
          box(ev.x - 4, ev.y - 7, ev.w + 8, 7, '#2d1a18');
          box(ev.x - 2, ev.y - 6, ev.w + 4, 5, '#4c2720');
          box(ev.x + 2, ev.y - 5, ev.w - 4, 4, ev.activeT > 0 || tele ? '#ff7a3d' : '#7a2517');
          if (tele) {
            g.fillStyle = 'rgba(255,122,61,0.34)';
            g.fillRect(Math.round(ev.x + 2), Math.round(ev.y - ev.h), ev.w - 4, ev.h);
            box(ev.x + 4, ev.y - 10 - (Math.floor(S.t * 14) % 8), ev.w - 8, 4, '#ffe066');
          } else if (ev.activeT > 0) {
            g.fillStyle = 'rgba(255,95,36,0.35)';
            g.fillRect(Math.round(ev.x - 3), Math.round(ev.y - ev.h), ev.w + 6, ev.h);
            box(ev.x, ev.y - ev.h, ev.w, ev.h, '#ff5924');
            box(ev.x + 4, ev.y - ev.h, ev.w - 8, ev.h, '#ffe066');
            box(ev.x + 7, ev.y - ev.h, Math.max(2, ev.w - 14), ev.h, '#fff7cc');
          }
        } else if (ev.kind === 'dart_trap') {
          const dDir = ev.dir || 1;
          const tele = ev.cd <= 0.55;
          const my = ev.y + ev.h * 0.5;
          box(ev.x, ev.y, ev.w, ev.h, '#2e344a');
          box(ev.x + 1, ev.y + 1, ev.w - 2, 2, '#545f82');
          box(ev.x + (dDir > 0 ? ev.w - 4 : 0), my - 2.5, 4, 5, '#121520');
          if (tele) {
            box(ev.x + (dDir > 0 ? ev.w - 2 : -1), my - 2, 3, 4, '#ff5d6c');
            g.strokeStyle = 'rgba(255,93,108,0.5)';
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(ev.x + (dDir > 0 ? ev.w : 0), my);
            g.lineTo(ev.x + (dDir > 0 ? ev.w + 88 : -88), my);
            g.stroke();
          }
        } else if (ev.kind === 'shock_pylon') {
          const pCol = ev.elem === 'chaos' ? '#e056fd' : '#ffe066';
          const tele = ev.activeT <= 0 && ev.cd <= 0.78;
          // Stepped bronze/obsidian coil pedestal
          box(ev.x - 2, ev.y + ev.h - 4, ev.w + 4, 4, '#1f2336');
          box(ev.x, ev.y + 4, ev.w, ev.h - 8, '#2c324a');
          box(ev.x - 1, ev.y + 11, ev.w + 2, 2, '#5f6c94');
          box(ev.x - 1, ev.y + 16, ev.w + 2, 2, '#5f6c94');
          box(ev.x + 3, ev.y + 2, ev.w - 6, 8, tele || ev.activeT > 0 ? pCol : '#58628a');
          box(ev.x + 5, ev.y + 3, Math.max(2, ev.w - 10), 4, tele || ev.activeT > 0 ? '#ffffff' : '#8d9bc9');
          if (tele) {
            g.strokeStyle = pCol;
            g.lineWidth = 1.5;
            g.beginPath();
            g.arc(ev.x + ev.w / 2, ev.y + 6, 14 + Math.sin(S.t * 24) * 4, 0, Math.PI * 2);
            g.stroke();
          }
        }
      });
    }

    if (S.mode === 'hub') drawHub();

    if (S.mode === 'run' && S.chests) {
      S.chests.forEach((ch: any) => {
        if (ch.opened) {
          box(ch.x - 8, ch.y - 8, 16, 8, '#3b2d22');
          box(ch.x - 6, ch.y - 6, 12, 4, '#1b1510');
        } else {
          box(ch.x - 9, ch.y - 11, 18, 11, '#8a5a32');
          box(ch.x - 9, ch.y - 7, 18, 2, '#f2c14e');
          box(ch.x - 2, ch.y - 9, 4, 4, '#ffe066');
          if (Math.hypot(P.x - ch.x, P.y - ch.y) < 34) {
            text(`[${label('use')}] Open Chest`, ch.x, ch.y - 16, '#ffe066', 'center');
          }
        }
      });
    }

    if (S.mode === 'run' && S.secrets) {
      S.secrets.forEach((sc: any) => {
        if (sc.opened) {
          box(sc.x - 6, sc.y - 6, 12, 6, '#262b3d');
          return;
        }
        const col =
          sc.kind === 'reliquary'
            ? '#7fa8ff'
            : sc.kind === 'shrine'
              ? '#54d17a'
              : sc.kind === 'spite_echo'
                ? '#d9a8ff'
                : '#ffe066';
        const lbl =
          sc.kind === 'reliquary'
            ? 'Secret Reliquary'
            : sc.kind === 'shrine'
              ? 'Ancient Shrine'
              : sc.kind === 'spite_echo'
                ? 'Spite Echo'
                : 'Hidden Vault';
        box(sc.x - 7, sc.y - 20, 14, 20, '#23283b');
        box(sc.x - 4, sc.y - 16, 8, 10, col);
        if (Math.floor(S.t * 4) % 2) box(sc.x - 2, sc.y - 24, 4, 3, col);
        if (Math.hypot(P.x - sc.x, P.y - sc.y) < 36) {
          text(`[${label('use')}] ${lbl}`, sc.x, sc.y - 29, col, 'center');
        }
      });
    }

    if (S.mode === 'run' && S.trialAltar) {
      const alt = S.trialAltar;
      const pulse = Math.floor(S.t * 5) % 2;
      g.fillStyle = 'rgba(255,154,71,0.12)';
      g.fillRect(alt.x - 10, alt.y - 64, 20, 40);
      box(alt.x - 7, alt.y - 26, 14, 26, '#262033');
      box(alt.x - 5, alt.y - 22, 10, 18, alt.discovered ? (pulse ? '#ff9a47' : '#d66835') : '#4d3b66');
      box(alt.x - 2, alt.y - 18, 4, 8, alt.discovered ? '#ffe066' : '#7f62a6');
      box(alt.x - 3, alt.y - 36 - pulse * 2, 6, 6, '#ffe066');
      if (Math.hypot(P.x - alt.x, P.y - alt.y) < 38) {
        const rTxt =
          hero.lvl < alt.reqLvl
            ? `Sealed Trial Rift (Needs Lv ${alt.reqLvl})`
            : `[${label('use')}] Trial ${alt.tier}: ${alt.name}`;
        text(rTxt, alt.x, alt.y - 44, hero.lvl < alt.reqLvl ? '#98a1bd' : '#ff9a47', 'center');
      } else if (alt.discovered) {
        text('TRIAL -> ASCENDANCY', alt.x, alt.y - 44, '#ff9a47', 'center');
      }
    }

    const drawZoneGateway = (gx: number, gy: number, open: boolean, eCol: string, edge?: string) => {
      const gKind = rainDef ? rainDef.gatewayKind : 'salt_arch';
      // Atmospheric light leak for open gateways
      if (open) {
        const glowPulse = 0.13 + Math.sin(S.t * 3.5 + gx * 0.02) * 0.04;
        const lGrad = g.createRadialGradient(gx, gy - 20, 4, gx, gy - 20, 44);
        lGrad.addColorStop(0, eCol + '55');
        lGrad.addColorStop(1, eCol + '00');
        g.fillStyle = lGrad;
        g.fillRect(gx - 44, gy - 62, 88, 66);
        if (edge === 'right' || edge === 'left') {
          const beamDir = edge === 'right' ? -1 : 1;
          g.fillStyle = `rgba(255,250,235,${glowPulse.toFixed(3)})`;
          g.beginPath();
          g.moveTo(gx, gy - 36);
          g.lineTo(gx + beamDir * 48, gy - 44);
          g.lineTo(gx + beamDir * 48, gy);
          g.lineTo(gx, gy);
          g.closePath();
          g.fill();
        }
      }
      if (gKind === 'archive_ladder' || gKind === 'rust_ladder') {
        // Tall iron / corroded Cistern shaft ladder climbing into an open hatch!
        const railCol = gKind === 'rust_ladder' ? '#b86239' : '#7f93c4';
        const frameCol = gKind === 'rust_ladder' ? '#4a261c' : '#1b2038';
        box(gx - 12, gy - 54, 24, 10, frameCol);
        box(gx - 9, gy - 52, 18, 6, open ? eCol : '#111420');
        if (gKind === 'rust_ladder') {
          // Valve wheel on hatch
          box(gx - 14, gy - 44, 4, 4, '#d97a47');
        }
        box(gx - 8, gy - 46, 3, 46, railCol);
        box(gx + 5, gy - 46, 3, 46, railCol);
        for (let ry = gy - 42; ry <= gy - 6; ry += 7) {
          box(gx - 6, ry, 12, 2, open ? '#e8eef7' : '#586280');
        }
      } else if (gKind === 'salt_arch') {
        // Petrified chalk-white orchard trellis archway with hanging salt crystals
        box(gx - 16, gy - 44, 5, 44, '#cfdbe8');
        box(gx + 11, gy - 44, 5, 44, '#cfdbe8');
        box(gx - 18, gy - 46, 36, 7, '#e8f0f8');
        box(gx - 11, gy - 39, 22, 39, open ? '#1a2736' : '#141a24');
        if (open) {
          box(gx - 8, gy - 36, 16, 36, eCol);
          box(gx - 4, gy - 32, 8, 30, '#f4f9ff');
        }
        box(gx - 14, gy - 39, 2, 7, '#ffffff');
        box(gx + 12, gy - 39, 2, 6, '#ffffff');
      } else if (gKind === 'prism_mirror') {
        // Fractured tall prismatic mirror doorway
        box(gx - 14, gy - 44, 28, 44, '#182b40');
        box(gx - 12, gy - 42, 24, 42, '#7fe0ff');
        box(gx - 10, gy - 40, 20, 40, open ? '#1e4266' : '#101b29');
        if (open) {
          box(gx - 7, gy - 36, 14, 34, eCol);
          const glint = Math.round(((S.t * 16 + gx) % 26) - 4);
          box(gx - 6, clamp(gy - 34 + glint, gy - 36, gy - 8), 12, 3, '#ffffff');
        }
        box(gx - 4, gy - 48, 8, 5, '#bdefff');
      } else if (gKind === 'tallow_arch') {
        // Twin melted candle pillars with burning golden wicks
        box(gx - 16, gy - 38, 8, 38, '#d9b589');
        box(gx + 8, gy - 38, 8, 38, '#d9b589');
        box(gx - 18, gy - 32, 3, 14, '#b88f63');
        box(gx + 15, gy - 30, 3, 16, '#b88f63');
        box(gx - 14, gy - 43, 4, 5, '#ff7a3d');
        box(gx + 10, gy - 43, 4, 5, '#ff7a3d');
        box(gx - 13, gy - 42, 2, 3, '#ffe066');
        box(gx + 11, gy - 42, 2, 3, '#ffe066');
        box(gx - 8, gy - 36, 16, 36, open ? eCol : '#1f1512');
        if (open) box(gx - 4, gy - 32, 8, 30, '#fff2cc');
      } else if (gKind === 'hush_door') {
        // Soundless draped monochrome velvet threshold
        box(gx - 15, gy - 44, 30, 44, '#1c1f29');
        box(gx - 13, gy - 42, 26, 42, '#3c4254');
        box(gx - 9, gy - 38, 18, 38, open ? '#cfd6e6' : '#12141c');
        if (open) box(gx - 5, gy - 34, 10, 32, '#f2f5fa');
        // Draped quiet curtains
        box(gx - 12, gy - 40, 4, 24, '#242836');
        box(gx + 8, gy - 40, 4, 24, '#242836');
      } else {
        // Clear Rain — Stone Cistern Spillway Weir with flowing clear water
        box(gx - 16, gy - 44, 32, 44, '#1c3042');
        box(gx - 14, gy - 42, 28, 42, '#476f91');
        box(gx - 10, gy - 36, 20, 36, open ? '#9be0ff' : '#12202e');
        if (open) {
          box(gx - 6, gy - 34, 12, 34, '#e6f8ff');
          const ripple = Math.floor(S.t * 14) % 8;
          box(gx - 8, gy - 34 + ripple, 16, 2, '#ffffff');
          box(gx - 8, gy - 18 + ripple, 16, 2, '#ffffff');
        }
      }
      if (open) {
        const moteY = gy - 6 - ((S.t * 18 + gx) % 30);
        box(gx + Math.sin(S.t * 4 + gx) * 7, moteY, 2, 2, eCol);
      }
    };

    if (S.mode === 'run' && S.exits && S.exits.length) {
      S.exits.forEach((ex: any) => {
        const open = !!S.door;
        const eCol = ex.color || (rainDef ? rainDef.color : '#b99cff');
        drawZoneGateway(ex.x, ex.y, open, eCol, ex.edge);
        if (open) {
          if (Math.hypot(P.x - ex.x, P.y - ex.y) < 54) {
            const walkHint = ex.edge === 'left' || ex.edge === 'right' ? 'Walk or ' : '';
            text(`${walkHint}[${label('use')}] ${ex.label}`, ex.x, ex.y - 54, eCol, 'center');
          } else {
            text(rainDef ? rainDef.gatewayLabel.toUpperCase() : ex.kind === 'high' ? 'UP' : 'PASSAGE', ex.x, ex.y - 52, eCol, 'center');
          }
        } else if (Math.hypot(P.x - ex.x, P.y - ex.y) < 38) {
          text('Sealed', ex.x, ex.y - 52, '#98a1bd', 'center');
        }
      });
    } else if (S.door && (S.boss || S.trial) && S.bossExit) {
      const bx = S.bossExit.x,
        by = S.bossExit.y;
      drawZoneGateway(bx, by, true, rainDef ? rainDef.color : '#b99cff');
      if (Math.hypot(P.x - bx, P.y - by) < 48) {
        text(`[${label('use')}] Continue / Return`, bx, by - 54, '#54d17a', 'center');
      } else {
        text('EXIT', bx, by - 52, rainDef ? rainDef.color : '#b99cff', 'center');
      }
    }

    clouds.forEach((cl) => {
      g.fillStyle = 'rgba(142,224,90,.25)';
      g.beginPath();
      g.arc(cl.x, cl.y - 10, cl.r, 0, 7);
      g.fill();
    });
    drops.forEach((d) => {
      const rc = ['#ddd', '#54d17a', '#7fa8ff', '#ffe066', '#ff9a47'][d.item.rar];
      if (d.highlight || d.item.rar >= 4) {
        // Luminous loot filter highlight beam
        const beamH = d.item.rar === 4 ? 72 : 44;
        const bCol = d.reason === 'Upgrade' ? '#54d17a' : d.item.rar === 4 ? '#ff9a47' : rc;
        g.save();
        g.globalAlpha = 0.26 + Math.sin(S.t * 6 + d.x) * 0.08;
        g.fillStyle = bCol;
        g.fillRect(Math.round(d.x - 3), Math.round(d.y - beamH), 6, beamH);
        g.globalAlpha = 0.65;
        g.fillRect(Math.round(d.x - 1), Math.round(d.y - beamH), 2, beamH);
        g.restore();
      }
      box(d.x - 4, d.y - 8, 8, 8, rc);
      box(d.x - 2, d.y - 6, 4, 4, '#161925');
      if (Math.hypot(P.x - d.x, P.y - d.y) < 38) {
        const tag = d.reason === 'Upgrade' ? ' ★UPG' : d.reason === 'Matched Affix' ? ' ★MATCH' : '';
        text(`[${label('use')}] ${d.item.name}${tag}`, d.x, d.y - 14, rc, 'center');
      }
    });
    hazards.forEach((h) => {
      const hy = h.y !== undefined ? h.y : curFloor;
      const hc = h.elem && ELEM_META[h.elem as ElementType] ? ELEM_META[h.elem as ElementType].color : '#ffb14e';
      if (h.hit) box(h.x - 12, hy - 70, 24, 70, hc);
      else {
        box(h.x - 18, hy - 3, 36, 3, hc);
        if (Math.floor(S.t * 14) % 2) box(h.x - 2, hy - 14, 4, 8, hc);
      }
    });
    if (bossArenaObjs.length) {
      drawBossArenaObjects(g, bossArenaObjs, S.t, WW, WH);
    }

    let big: any = null;
    foes.forEach((e) => {
      if (e.born > 0) {
        box(e.x - 5, e.y - 3, 10, 3, '#ff6b6b');
        return;
      }
      if (e.isBossConstruct) {
        drawBossConstruct(g, e, S.t);
        return;
      }
      const rar: EnemyRarity = (e.rarity || 0) as EnemyRarity;
      const rCol = ENEMY_RARITY_META[rar]?.color || '#d4d8e8';
      const hasCursed = (e.mods || []).some((m: string) => ENEMY_MODIFIERS[m]?.corrupted);

      if (rar > 0 && e.type !== 'boss' && e.type !== 'dummy') {
        if (rar === 3) {
          g.fillStyle = 'rgba(255,224,102,0.14)';
          g.beginPath();
          g.arc(e.x, e.y - e.h / 2, e.w * 0.72 + Math.sin(S.t * 6) * 2, 0, Math.PI * 2);
          g.fill();
        }
        g.strokeStyle = hasCursed ? '#ff4d79' : rCol;
        g.lineWidth = rar === 3 || hasCursed ? 2 : 1;
        g.strokeRect(Math.round(e.x - e.w / 2 - 2), Math.round(e.y - e.h - 2), e.w + 4, e.h + 3);
      }

      if (e.type === 'boss') {
        big = e;
        if (e.pinnacleBossId) {
          drawPinnacleBoss(g, e, S.t);
        } else {
          drawDetailedEnemy(g, e, S.t);
        }
        if (e.phaseInvuln > 0) {
          g.save();
          g.strokeStyle = '#ffe066';
          g.lineWidth = 2;
          g.beginPath();
          g.arc(e.x, e.y - e.h / 2, Math.max(e.w, e.h) * 0.78 + Math.sin(S.t * 20) * 3, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
        if (e.wind > 0) {
          const tCol = e.actColor || e.projColor || '#ffe066';
          g.save();
          g.strokeStyle = tCol;
          g.lineWidth = e.act === 'swipe' ? 2 : 1.5;
          g.globalAlpha = 0.65 + 0.3 * Math.sin(S.t * 24);
          g.beginPath();
          const rad = e.act === 'swipe' ? e.w / 2 + 34 : Math.max(e.w, e.h) * 0.62 + Math.max(0, e.wind) * 14;
          g.arc(e.x, e.y - e.h / 2, rad, 0, Math.PI * 2);
          g.stroke();
          g.restore();
          if (e.actLabel) {
            text(`! ${e.actLabel}`, e.x, e.y - e.h - 14, tCol, 'center');
          }
        }
      } else {
        drawDetailedEnemy(g, e, S.t);
        if (e.hitAt && S.t - e.hitAt < 0.06) {
          g.fillStyle = 'rgba(255,255,255,0.45)';
          g.fillRect(Math.round(e.x - e.w / 2), Math.round(e.y - e.h), e.w, e.h);
        }
        if (e.wind > 0) box(e.x - 1, e.y - e.h - 4, 2, 2, '#ff6b6b');
      }

      if (has(e, 'burn')) box(e.x - 6, e.y - e.h - 4, 3, 3, '#ff7a3d');
      if (has(e, 'poison')) box(e.x - 1, e.y - e.h - 4, 3, 3, '#8ee05a');
      if (has(e, 'chill')) box(e.x + 4, e.y - e.h - 4, 3, 3, '#7fe0ff');

      if (e.type !== 'dummy' && e.type !== 'boss') {
        // Compact colored affix/mod pips instead of cluttered bracket walls
        const affixPipCol = (a: string) =>
          a === 'blazing' || a === 'volatile'
            ? '#ff7a3d'
            : a === 'frostbound'
              ? '#7fe0ff'
              : a === 'stormforged' || a === 'swift'
                ? '#ffe066'
                : a === 'voidtouched' || a === 'teleporter'
                  ? '#c98aff'
                  : a === 'chaotic'
                    ? '#e056fd'
                    : a === 'regen'
                      ? '#54d17a'
                      : a === 'vampiric' || a === 'frenzied'
                        ? '#ff5d6c'
                        : '#d8e0f0';
        const pips: string[] = [];
        (e.affixes || []).forEach((a: string) => pips.push(affixPipCol(a)));
        (e.mods || []).forEach((m: string) => pips.push(ENEMY_MODIFIERS[m]?.corrupted ? '#ff4d79' : '#c98aff'));
        if (pips.length > 0) {
          const totalW = pips.length * 4 - 1;
          const sx = e.x - totalW / 2;
          pips.slice(0, 6).forEach((pc, pi) => {
            box(sx + pi * 4, e.y - e.h - 13, 3, 3, pc);
          });
        }
        if ((rar === 3 || hasCursed) && Math.hypot(P.x - e.x, P.y - e.y) < 170) {
          text(e.name, e.x, e.y - e.h - 17, hasCursed ? '#ff7096' : rCol, 'center');
        }
        if (e.spiritShield) {
          g.save();
          g.strokeStyle = '#9bf2ea';
          g.lineWidth = 1.6;
          g.setLineDash([4, 3]);
          g.beginPath();
          g.arc(e.x, e.y - e.h / 2, Math.max(e.w, e.h) * 0.72, S.t * 2, S.t * 2 + Math.PI * 2);
          g.stroke();
          g.setLineDash([]);
          g.restore();
        }
        if (e.hp < e.max || rar > 0 || hasCursed) {
          box(e.x - 9, e.y - e.h - 8, 18, 2, '#10121c');
          box(e.x - 9, e.y - e.h - 8, Math.max(0, (18 * e.hp) / e.max), 2, hasCursed ? '#ff4d79' : rar > 0 ? rCol : '#ff6b6b');
        }
      }
      // Sceptre Command Target Mark reticle (pulsing violet-gold lock above marked enemy)
      if (S.minionMark === e && (S.minionMarkT || 0) > 0 && !e.dead) {
        const my = e.y - e.h - 22 + Math.sin(S.t * 8) * 1.8;
        g.save();
        g.strokeStyle = '#e056fd';
        g.lineWidth = 1.6;
        g.beginPath();
        g.arc(e.x, my, 5.5, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.moveTo(e.x - 8, my);
        g.lineTo(e.x - 3, my);
        g.moveTo(e.x + 3, my);
        g.lineTo(e.x + 8, my);
        g.moveTo(e.x, my - 8);
        g.lineTo(e.x, my - 3);
        g.moveTo(e.x, my + 3);
        g.lineTo(e.x, my + 8);
        g.stroke();
        g.fillStyle = '#ffe066';
        g.fillRect(Math.round(e.x - 1), Math.round(my - 1), 2, 2);
        g.restore();
      }
    });

    // Campaign Rescuable NPC Cage / Shrine
    if (S.mode === 'run' && S.rescueNpc && !S.rescueNpc.rescued) {
      const rn = S.rescueNpc;
      drawNamedNpc(g, rn.npc.id, rn.x, rn.y, S.t);
      g.save();
      g.strokeStyle = rn.needsSpirit ? '#9bf2ea' : '#f2c14e';
      g.lineWidth = 1.5;
      g.strokeRect(rn.x - 15, rn.y - 34, 30, 34);
      g.restore();
      text(`RESCUE ${rn.npc.name.toUpperCase()} [${label('use')}]`, rn.x, rn.y - 40, rn.needsSpirit ? '#9bf2ea' : rn.npc.color, 'center');
    }

    // Spectral Form Spirit Levers / Puzzles
    if (S.mode === 'run' && S.spiritPuzzles && S.spiritPuzzles.length) {
      S.spiritPuzzles.forEach((sp: any) => {
        const pulse = 0.5 + 0.5 * Math.sin(S.t * 5);
        g.save();
        g.globalAlpha = sp.solved ? 0.35 : P.spectral ? 0.95 : 0.45 + pulse * 0.25;
        box(sp.x - 6, sp.y - 20, 12, 20, sp.solved ? '#334155' : '#1e3a4c');
        box(sp.x - 3, sp.y - 16, 6, 10, sp.solved ? '#64748b' : '#9bf2ea');
        g.restore();
        if (!sp.solved && Math.hypot(P.x - sp.x, P.y - sp.y) < 120) {
          text(P.spectral ? `SPIRIT SEAL [${label('use')}]` : 'SPIRIT SEAL (Use [R])', sp.x, sp.y - 25, '#9bf2ea', 'center');
        }
      });
    }

    // Passive Essence Minions
    minions.forEach((m) => {
      if (m.respawnT <= 0) {
        const bp = MINION_BLUEPRINTS[m.archId as MinionArchetypeId];
        drawMinion(g, { ...m, id: m.archId, color: bp?.color, glow: bp?.glow }, S.t + (m.seed || 0));
      }
    });

    // Remote Multiplayer Party Members in same zone (100ms buffered interpolation + dead reckoning)
    if (mpClient.inRoom) {
      const curZone = currentZoneId();
      Object.values(mpClient.remotePlayers).forEach((rp) => {
        if (rp.zoneId !== curZone) return;
        const sm = mpClient.sampleRemotePlayer(rp.playerId, lastFrameDt);
        const rx = sm ? sm.x : rp.x;
        const ry = sm ? sm.y : rp.y;
        const rFace = sm ? sm.face : rp.face;
        const rAim = sm ? sm.aimAngle : rFace > 0 ? 0 : Math.PI;
        const fakeP = {
          x: rx,
          y: ry,
          face: rFace,
          walkT: sm ? sm.walkT : 0,
          spectral: rp.spectral,
          roll: sm ? sm.roll : 0,
          swing: sm ? sm.swing : 0,
          swingAngle: rAim,
          onGround: sm ? sm.onGround : true,
          aimAngle: rAim
        };
        const fakeH = { cls: rp.cls, race: rp.race, appearance: rp.appearance, gear: {} };
        drawDetailedHero(g, fakeP, fakeH, S, curFloor);
        // Remote player HP bar & name tag
        const hpRatio = clamp((rp.hp || 0) / Math.max(1, rp.maxHp || 100), 0, 1);
        box(rx - 14, ry - 30, 28, 3, '#101421');
        box(rx - 13, ry - 29, Math.round(26 * hpRatio), 1.5, '#54d17a');
        const isLeader = mpClient.leaderId === rp.playerId;
        text(`${isLeader ? '★ ' : ''}${rp.name} (Lv${rp.lvl})`, rx, ry - 35, '#7fe0ff', 'center');
      });
    }

    // Lightweight Capped Enemy Death Burst / Dissolve Animations
    deathAnims.forEach((da) => {
      const prog = 1 - clamp(da.t / Math.max(0.01, da.maxT), 0, 1);
      g.save();
      g.globalAlpha = (1 - prog) * 0.85;
      const rad = (da.boss ? 28 : 12) + prog * (da.boss ? 44 : 18);
      g.strokeStyle = da.accent;
      g.lineWidth = Math.max(1, (1 - prog) * (da.boss ? 4 : 2.2));
      g.beginPath();
      g.arc(da.x, da.y, rad, 0, Math.PI * 2);
      g.stroke();
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2 + prog * 1.4;
        const dDist = prog * (da.boss ? 28 : 14);
        box(da.x + Math.cos(ang) * dDist - 2, da.y + Math.sin(ang) * dDist - 2, 4, 4, k % 2 === 0 ? da.col : da.accent);
      }
      g.restore();
    });

    // Level-Up & Prestige Golden/Blue Pillar & Shockwave Pulses
    lvlPulses.forEach((lp) => {
      const prog = 1 - clamp(lp.t / Math.max(0.01, lp.maxT), 0, 1);
      g.save();
      g.globalAlpha = (1 - prog) * 0.45;
      const pw = 14 + prog * 36;
      g.fillStyle = lp.col;
      g.fillRect(lp.x - pw / 2, 0, pw, lp.y);
      g.globalAlpha = (1 - prog) * 0.9;
      g.strokeStyle = lp.col;
      g.lineWidth = 3 * (1 - prog);
      g.beginPath();
      g.arc(lp.x, lp.y - 12, 14 + prog * 92, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    });

    // Trial 3 Closing Sandstorm Walls
    if (S.mode === 'run' && S.trial === 3 && !S.done) {
      const sl = S.sandstormL || 0;
      const sr = S.sandstormR !== undefined ? S.sandstormR : WW;
      g.save();
      g.fillStyle = 'rgba(217, 155, 62, 0.44)';
      if (sl > 0) g.fillRect(0, 0, sl, WH);
      if (sr < WW) g.fillRect(sr, 0, WW - sr, WH);
      g.fillStyle = '#ffe066';
      if (sl > 0) g.fillRect(sl - 2, 0, 3, WH);
      if (sr < WW) g.fillRect(sr - 1, 0, 3, WH);
      g.restore();
    }

    // Detached Mortal Body Anchor + Ethereal Soul Tether when Soul Mode is active
    if (P.spectral && P.bodyActive && Number.isFinite(P.bodyX) && Number.isFinite(P.bodyY)) {
      const bx = P.bodyX;
      const by = P.bodyY;
      // Glowing cyan-violet tether curving softly from Mortal Body to Soul
      g.save();
      const midX = (bx + P.x) * 0.5;
      const midY = (by + P.y) * 0.5 - 18 - Math.sin((S.t || 0) * 4) * 5;
      g.strokeStyle = 'rgba(155, 242, 234, 0.36)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(bx, by - 12);
      g.quadraticCurveTo(midX, midY, P.x, P.y - 12);
      g.stroke();
      g.strokeStyle = 'rgba(208, 168, 255, 0.72)';
      g.lineWidth = 1.2;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(bx, by - 12);
      g.quadraticCurveTo(midX, midY, P.x, P.y - 12);
      g.stroke();
      g.setLineDash([]);
      // Animated soul-mote travelling along the tether
      const mt = ((S.t || 0) * 1.4) % 1;
      const invMt = 1 - mt;
      const mx = invMt * invMt * bx + 2 * invMt * mt * midX + mt * mt * P.x;
      const my = invMt * invMt * (by - 12) + 2 * invMt * mt * midY + mt * mt * (P.y - 12);
      box(mx - 1.5, my - 1.5, 3, 3, '#e0fbff');
      // Protective stasis rune ring beneath anchored Mortal Body
      g.strokeStyle = 'rgba(155, 242, 234, 0.55)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(bx, by - 1, 12, 3.5, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();

      const bodyProxy = {
        x: bx,
        y: by,
        vx: 0,
        vy: 0,
        face: P.bodyFace || 1,
        walkT: 0,
        spectral: false,
        roll: 0,
        swing: 0,
        onGround: true,
        aimAngle: (P.bodyFace || 1) > 0 ? 0 : Math.PI
      };
      g.save();
      g.globalAlpha = 0.88;
      drawDetailedHero(g, bodyProxy, hero, S, curFloor);
      g.restore();
      if (Math.hypot(P.x - bx, P.y - by) > 36) {
        text('BODY [R]', bx, by - 32, '#9bf2ea', 'center');
      }
    }

    if (!(P.inv > 0 && Math.floor(S.t * 20) % 2)) drawHero();

    if (!P.spectral && menu.hidden && (P.aimActive || aimInput.joyActive || device === 'touch')) {
      const a = P.aimAngle !== undefined ? P.aimAngle : P.face > 0 ? 0 : Math.PI;
      const rx = P.x + Math.cos(a) * 34;
      const ry = P.y - 10 + Math.sin(a) * 34;
      g.strokeStyle = aimInput.joyActive ? '#ff9a47' : 'rgba(242,193,78,0.8)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(rx, ry, 4, 0, Math.PI * 2);
      g.stroke();
      box(rx - 1, ry - 1, 2, 2, '#fff');
    }

    // Terraria-grade multi-layer luminous crescent slashes
    slashes.forEach((sl) => {
      const prog = clamp(sl.t / Math.max(0.01, sl.maxT), 0, 1);
      g.save();
      g.globalAlpha = prog * 0.42;
      g.strokeStyle = sl.col;
      g.lineWidth = sl.thick * 2.4;
      g.lineCap = 'round';
      const sr = Math.max(4, sl.r || 12);
      g.beginPath();
      g.arc(sl.x, sl.y, sr - 3, sl.ang - 1.15, sl.ang + 1.15);
      g.stroke();

      g.globalAlpha = prog * 0.92;
      g.strokeStyle = sl.col;
      g.lineWidth = sl.thick;
      g.beginPath();
      g.arc(sl.x, sl.y, sr - 2, sl.ang - 1.1, sl.ang + 1.1);
      g.stroke();

      g.globalAlpha = prog;
      g.strokeStyle = '#ffffff';
      g.lineWidth = Math.max(1.5, sl.thick * 0.42);
      g.beginPath();
      g.arc(sl.x, sl.y, sr, sl.ang - 0.95, sl.ang + 0.95);
      g.stroke();
      g.restore();
    });

    shots.forEach((s) => {
      const sCol = s.col || (s.smallMagic ? '#7fe0ff' : s.magic ? '#f2c14e' : s.mine ? '#ffe066' : '#ff6b6b');
      // Glowing comet motion tail behind projectiles
      g.save();
      g.globalAlpha = 0.48;
      g.strokeStyle = sCol;
      g.lineWidth = s.wave ? 5 : s.magic ? 4 : 2;
      g.beginPath();
      g.moveTo(s.x, s.y);
      g.lineTo(s.x - s.vx * 0.045, s.y - s.vy * 0.045);
      g.stroke();
      g.restore();

      if (s.wave) {
        g.save();
        g.translate(s.x, s.y);
        g.rotate(s.ang || 0);
        g.globalAlpha = 0.35;
        box(-6, -13, 10, 26, sCol);
        g.globalAlpha = 1;
        box(-3, -11, 5, 22, '#bdefff');
        box(-1, -9, 2, 18, '#ffffff');
        g.restore();
      } else if (s.mine) {
        if (s.sceptreMark) {
          g.save();
          g.globalAlpha = 0.4;
          g.fillStyle = '#e056fd';
          g.beginPath();
          g.arc(s.x, s.y, 4, 0, Math.PI * 2);
          g.fill();
          g.globalAlpha = 1;
          box(s.x - 1.5, s.y - 1.5, 3, 3, '#ffe066');
          g.restore();
        } else if (s.magic) {
          const sz = s.smallMagic ? 5 : 8;
          g.save();
          g.globalAlpha = 0.35;
          g.fillStyle = sCol;
          g.beginPath();
          g.arc(s.x, s.y, sz * 1.15, 0, Math.PI * 2);
          g.fill();
          g.globalAlpha = 1;
          box(s.x - sz / 2, s.y - sz / 2, sz, sz, sCol);
          box(s.x - sz / 4, s.y - sz / 4, Math.max(2, sz / 2), Math.max(2, sz / 2), '#ffffff');
          g.restore();
        } else {
          g.save();
          g.translate(s.x, s.y);
          g.rotate(s.ang !== undefined ? s.ang : s.vx >= 0 ? 0 : Math.PI);
          box(-6, -1, 11, 2, '#eef4ff');
          box(3, -2, 4, 4, sCol);
          box(5, -1, 2, 2, '#ffffff');
          g.restore();
        }
      } else {
        g.save();
        g.globalAlpha = 0.34;
        g.fillStyle = sCol;
        g.beginPath();
        g.arc(s.x, s.y, 6.5, 0, Math.PI * 2);
        g.fill();
        g.globalAlpha = 1;
        box(s.x - 3, s.y - 3, 6, 6, sCol);
        box(s.x - 1, s.y - 1, 2, 2, '#ffffff');
        g.restore();
      }
    });
    for (let fi = 0; fi < fx.length; fi++) {
      const f = fx[fi];
      const alpha = f.maxT ? clamp(f.t / f.maxT, 0, 1) : 1;
      g.globalAlpha = alpha;
      if (f.p) {
        const sz = f.sz || 3;
        if (f.glow) {
          g.globalAlpha = alpha * 0.32;
          g.fillStyle = f.c;
          g.fillRect(Math.round(f.p[0] - sz * 0.8), Math.round(f.p[1] - sz * 0.8), Math.round(sz * 1.8), Math.round(sz * 1.8));
          g.globalAlpha = alpha;
        }
        g.fillStyle = f.c;
        g.fillRect(Math.round(f.p[0] - sz / 2), Math.round(f.p[1] - sz / 2), Math.round(sz), Math.round(sz));
      } else if (f.line) {
        g.strokeStyle = f.c;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(f.line[0], f.line[1]);
        g.lineTo(f.line[2], f.line[3]);
        g.stroke();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 1;
        g.stroke();
      } else if (f.star) {
        const [sx, sy, sr] = f.star;
        const rad = sr * (1.2 - alpha * 0.4);
        g.strokeStyle = f.c;
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(sx - rad, sy);
        g.lineTo(sx + rad, sy);
        g.moveTo(sx, sy - rad);
        g.lineTo(sx, sy + rad);
        g.moveTo(sx - rad * 0.65, sy - rad * 0.65);
        g.lineTo(sx + rad * 0.65, sy + rad * 0.65);
        g.moveTo(sx + rad * 0.65, sy - rad * 0.65);
        g.lineTo(sx - rad * 0.65, sy + rad * 0.65);
        g.stroke();
        g.fillStyle = '#ffffff';
        g.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 4);
      } else if (f.ring) {
        const exp = f.maxT ? 0.35 + (1 - alpha) * 0.65 : 1;
        const rRad = Math.max(0.5, (f.ring[2] || 4) * exp);
        g.strokeStyle = f.c;
        g.lineWidth = Math.max(1, 3 * alpha);
        g.beginPath();
        g.arc(f.ring[0], f.ring[1], rRad, 0, Math.PI * 2);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    texts.forEach((t) => text(t.s, t.x, t.y, t.c, 'center'));
    if (sandboxActive && sbFlags().showHitboxes) {
      g.strokeStyle = '#54d17a';
      g.lineWidth = 1;
      g.strokeRect(P.x - P.w / 2, P.y - P.h, P.w, P.h);
      const a = P.aimAngle !== undefined ? P.aimAngle : P.face > 0 ? 0 : Math.PI;
      g.strokeStyle = 'rgba(127,224,255,0.6)';
      g.beginPath();
      g.moveTo(P.x, P.y - 10);
      g.lineTo(P.x + Math.cos(a) * 60, P.y - 10 + Math.sin(a) * 60);
      g.stroke();
      foes.forEach((fe) => {
        if (fe.dead) return;
        g.strokeStyle = fe.rarity === 3 ? '#ffe066' : '#ff5d6c';
        g.strokeRect(fe.x - fe.w / 2, fe.y - fe.h, fe.w, fe.h);
      });
      text(`x:${Math.round(P.x)} y:${Math.round(P.y)}`, P.x, P.y - P.h - 6, '#7fe0ff', 'center');
    }
    // Rising Clear Rain Flood Plane (The Drowning Cistern Unique Astrolabe)
    if (S.mode === 'run' && S.astStats?.mechanic === 'rising_water' && S.floodY !== undefined) {
      const fy = Math.round(S.floodY);
      const waterH = Math.max(0, WH - fy + 40);
      g.save();
      g.fillStyle = 'rgba(28, 128, 198, 0.42)';
      g.fillRect(0, fy, WW, waterH);
      g.fillStyle = 'rgba(127, 224, 255, 0.55)';
      for (let wx = 0; wx < WW; wx += 28) {
        const wy = fy + Math.round(Math.sin(S.t * 4.5 + wx * 0.06) * 2.5);
        g.fillRect(wx, wy, 22, 3);
      }
      g.fillStyle = 'rgba(210, 245, 255, 0.85)';
      g.fillRect(0, fy, WW, 2);
      g.restore();
    }
    g.restore();

    // Rising Flood Warning HUD Gauge
    if (S.mode === 'run' && !S.boss && S.astStats?.mechanic === 'rising_water' && S.floodY !== undefined) {
      const pct = clamp(1 - (S.floodY - 76) / Math.max(1, curFloor + 26 - 76), 0, 1);
      box(148, 8, 184, 12, 'rgba(9,16,28,0.88)');
      box(150, 10, Math.round(180 * pct), 8, P.y > S.floodY + 6 ? '#ff5d6c' : '#38bdf8');
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 1;
      g.strokeRect(148.5, 8.5, 183, 11);
      text(P.y > S.floodY + 6 ? 'SUBMERGED — CLIMB NOW!' : `RISING FLOOD ${Math.round(pct * 100)}% · CLIMB TO EXIT`, 240, 29, '#7fe0ff', 'center');
    }

    // Hush Rain — The Quiet: subtle soundless desaturation veil & quiet caption
    const hushNow = isHushActive();
    if (hushNow) {
      g.save();
      g.fillStyle = 'rgba(20, 22, 30, 0.22)';
      g.fillRect(0, 0, W, H);
      g.restore();
    }

    if (big && !(S.cinematic && S.cinematic.t > 0)) {
      const bName = big.bossDef ? big.bossDef.name : BOSSES[big.kind]?.name || 'BOSS';
      const bMods = (big.mods || []).map((m: string) => ENEMY_MODIFIERS[m]?.name || m).slice(0, 3).join(' · ');
      const isPin = !!big.pinnacleBossId;
      const bp = getBossBlueprint(big);
      const totalPh = bp.phases.length;
      const curPh = Math.max(1, big.phase || 1);
      const phRoman = curPh === 3 ? 'III' : curPh === 2 ? 'II' : 'I';
      const phLabel = totalPh > 1 ? ` · PHASE ${phRoman}/${totalPh === 3 ? 'III' : 'II'}` : '';
      box(98, 46, 284, 11, '#090b12');
      box(100, 48, Math.max(0, (280 * big.hp) / big.max), 7, big.phaseInvuln > 0 ? '#ffe066' : isPin ? big.color || '#ff9a47' : S.secretBoss ? '#ff4d79' : '#ff6b6b');
      if (isPin || totalPh > 1) {
        g.strokeStyle = isPin ? '#ffe066' : 'rgba(255,224,102,0.55)';
        g.lineWidth = 1;
        g.strokeRect(99.5, 47.5, 281, 8);
        for (let pi = 1; pi < bp.phases.length; pi++) {
          const thr = bp.phases[pi].threshold;
          box(100 + Math.round(280 * thr), 47, 1, 9, '#090b12');
        }
      }
      text(
        (isPin ? 'OVERFLOW WARDEN · ' : S.trial ? `TRIAL ${S.trial} · ` : S.secretBoss ? 'SECRET BOSS · ' : '') +
          bName +
          phLabel +
          `  (${formatNum(big.hp)} / ${formatNum(big.max)})`,
        240,
        66,
        isPin || S.secretBoss ? '#ffe066' : '#fff',
        'center'
      );
      const subLine = [bp.arenaLabel, big.res, bMods].filter(Boolean).join(' · ');
      if (subLine) {
        text(subLine, 240, 76, '#b8c4e0', 'center');
      }
    } else if (S.mode === 'run') {
      // Clean ARPG Top-Center Target Frame for engaged Magic / Rare / Cursed enemies
      let tf = S.targetFoe && !S.targetFoe.dead && S.targetFoe.type !== 'boss' && S.targetFoe.type !== 'dummy' ? S.targetFoe : null;
      if (!tf || Math.hypot(tf.x - P.x, tf.y - P.y) > 250) {
        tf =
          foes
            .filter((f) => !f.dead && f.type !== 'boss' && f.type !== 'dummy' && (f.rarity >= 2 || (f.mods && f.mods.length > 0)) && Math.hypot(f.x - P.x, f.y - P.y) < 210)
            .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0] || null;
      }
      if (tf) {
        const tfRar: EnemyRarity = (tf.rarity || 0) as EnemyRarity;
        const tfCol = (tf.mods || []).some((m: string) => ENEMY_MODIFIERS[m]?.corrupted)
          ? '#ff7096'
          : ENEMY_RARITY_META[tfRar]?.color || '#eef0f7';
        const tfTags = [
          ...(tf.affixes || []).map((a: string) => ENEMY_AFFIXES[a]?.label || a),
          ...(tf.mods || []).map((m: string) => ENEMY_MODIFIERS[m]?.name || m)
        ].slice(0, 4);
        box(156, 44, 168, 8, '#090b12');
        box(158, 46, Math.max(0, (164 * tf.hp) / Math.max(1, tf.max)), 4, tfCol);
        text(`${tf.name}  ${formatNum(tf.hp)}/${formatNum(tf.max)}`, 240, 40, tfCol, 'center');
        if (tfTags.length) text(tfTags.join(' · '), 240, 61, '#aeb8d4', 'center');
      }
    }
    if (hushNow) {
      text('THE QUIET · ALL SOUND STILLED', 240, H - 10, '#cfd6e6', 'center');
    }
    // Directional / Edge Hit Vignette Pulse on Player Damage
    if (hitVignetteT > 0) {
      g.save();
      const va = clamp(hitVignetteT / 0.34, 0, 1) * 0.36;
      g.strokeStyle = hitVignetteCol || '#ff5d6c';
      g.globalAlpha = va;
      g.lineWidth = 14;
      g.strokeRect(0, 0, W, H);
      g.restore();
    }

    const hudPal = resolveHudPalette(settings);
    box(8, 8, 104, 9, hudPal.canvasBg);
    box(10, 10, Math.max(0, (100 * P.hp) / ST.maxLife), 5, P.spectral ? '#9bf2ea' : hudPal.canvasHp);
    let barY = 19;
    // Sleek Energy Shield Bar directly beneath Health Bar — ONLY visible when character has Energy Shield > 0!
    if (ST.maxES > 0) {
      box(8, barY, 104, 5, hudPal.canvasBg);
      const esBarCol = P.esRecharging ? '#a5f3fc' : hudPal.canvasEs;
      box(10, barY + 1, Math.max(0, (100 * (P.es || 0)) / ST.maxES), 3, esBarCol);
      if ((P.es || 0) < ST.maxES && (P.esDelay || 0) > 0) {
        const effD = ST.esRechargeDelaySec || ES_RECHARGE_DELAY;
        const pctLeft = clamp(P.esDelay / Math.max(0.1, effD), 0, 1);
        box(10, barY + 3, Math.round(100 * pctLeft), 1, '#c98aff');
      }
      barY += 6;
    }
    box(8, barY, 104, 5, hudPal.canvasBg);
    box(
      10,
      barY + 1,
      hero.lvl >= MAX_LEVEL
        ? Math.min(100, (100 * (hero.prestigeXp || 0)) / prestigeXpNeed(hero.prestige || 0))
        : (100 * hero.xp) / need(),
      3,
      hero.lvl >= MAX_LEVEL ? '#60a5fa' : hudPal.canvasXp
    );
    const lvLives = hero.lives ?? 3;
    const lvMax = hero.maxLives ?? 3;
    const infoY = barY + 15;
    const baseLvTxt = `${hero.name}  Lv ${hero.lvl}`;
    text(baseLvTxt, 8, infoY, hudPal.canvasText);
    const baseLvW = g.measureText(baseLvTxt).width;
    let nextX = 8 + baseLvW;
    if (hero.lvl >= MAX_LEVEL && (hero.prestige || 0) > 0) {
      const pTxt = ` (${hero.prestige})`;
      text(pTxt, nextX, infoY, '#60a5fa');
      nextX += g.measureText(pTxt).width;
    }
    text(
      `  ${Math.max(0, Math.ceil(P.hp))}/${ST.maxLife}` + (ST.maxES > 0 ? ` · ES ${Math.ceil(P.es || 0)}` : ''),
      nextX,
      infoY,
      ST.maxES > 0 ? hudPal.canvasEs : hudPal.canvasText
    );
    text(`Lives ${'♥'.repeat(lvLives)}${'♡'.repeat(Math.max(0, lvMax - lvLives))}`, 118, 16, hudPal.canvasHp);
    box(118, 20, 46, 13, hudPal.canvasBg);
    g.strokeStyle = hudPal.canvasAccent;
    g.lineWidth = 1;
    g.strokeRect(118.5, 20.5, 45, 12);
    text('MAP [M]', 141, 30, hudPal.canvasAccent, 'center');

    box(167, 20, 28, 13, hudPal.canvasBg);
    g.strokeStyle = hudPal.canvasBorder;
    g.lineWidth = 1;
    g.strokeRect(167.5, 20.5, 27, 12);
    text('SET', 181, 30, hudPal.canvasText, 'center');

    box(198, 20, 48, 13, mpClient.inRoom ? '#13302a' : '#142436');
    g.strokeStyle = mpClient.inRoom ? '#54d17a' : '#7fe0ff';
    g.lineWidth = 1;
    g.strokeRect(198.5, 20.5, 47, 12);
    text(mpClient.inRoom ? `CO-OP ${mpClient.playerCount}P` : 'CO-OP', 222, 30, mpClient.inRoom ? '#54d17a' : '#7fe0ff', 'center');

    let hudBtnX = 249;
    if (sandboxActive) {
      box(hudBtnX, 20, 70, 13, '#182838');
      g.strokeStyle = '#7fe0ff';
      g.lineWidth = 1;
      g.strokeRect(hudBtnX + 0.5, 20.5, 69, 12);
      text('SANDBOX [T]', hudBtnX + 35, 30, '#7fe0ff', 'center');
      hudBtnX += 73;
    }
    if (hero.soulUnlocked || sandboxActive) {
      const locked = (P.soulLockout || 0) > 0;
      box(hudBtnX, 20, 58, 13, P.spectral ? '#184452' : hudPal.canvasBg);
      g.strokeStyle = P.spectral ? '#9bf2ea' : locked ? '#ff5d6c' : hudPal.canvasBorder;
      g.lineWidth = 1;
      g.strokeRect(hudBtnX + 0.5, 20.5, 57, 12);
      text(locked ? `SOUL ${Math.ceil(P.soulLockout)}s` : P.spectral ? 'SPECTRAL' : 'SOUL [R]', hudBtnX + 29, 30, P.spectral ? '#9bf2ea' : hudPal.canvasText, 'center');
      hudBtnX += 61;
    }
    if (hero.pendingDrafts && hero.pendingDrafts.length > 0) {
      const pulseCol = Math.floor(S.t * 4) % 2 ? '#ffe066' : '#ff9a47';
      box(hudBtnX, 20, 74, 13, '#2d2110');
      g.strokeStyle = pulseCol;
      g.lineWidth = 1;
      g.strokeRect(hudBtnX + 0.5, 20.5, 73, 12);
      text(`DRAFT [P] (${hero.pendingDrafts.length})`, hudBtnX + 37, 30, pulseCol, 'center');
    }

    // Dry Harbor Quick-Travel Strip (top-right second row in Hub so it never overlaps CO-OP / Gold / Best Depth!)
    if (S.mode === 'hub') {
      const wpW = 42;
      const wpGap = 3;
      const totalWpW = HUB_WAYPOINTS.length * wpW + (HUB_WAYPOINTS.length - 1) * wpGap;
      const wpStartX = W - totalWpW - 8;
      text('WARP:', wpStartX - 28, 45, '#8d9bc9', 'left');
      HUB_WAYPOINTS.forEach((wp, i) => {
        const bx = wpStartX + i * (wpW + wpGap);
        const near = Math.abs(P.x - wp.x) < 120;
        box(bx, 35, wpW, 13, near ? '#1e2c42' : hudPal.canvasBg);
        g.strokeStyle = near ? wp.col : hudPal.canvasBorder;
        g.lineWidth = 1;
        g.strokeRect(bx + 0.5, 35.5, wpW - 1, 12);
        text(wp.label, bx + wpW / 2, 45, near ? wp.col : hudPal.canvasText, 'center');
      });
    }

    const maxF = maxFlaskSlots();
    for (let i = 0; i < 5; i++) {
      const fx0 = 8 + i * 20,
        fy0 = 40,
        locked = i >= maxF,
        fl = hero.flasks[i];
      box(fx0, fy0, 17, 17, locked ? hudPal.canvasBg : hudPal.panel2);
      if (locked) {
        g.strokeStyle = '#2c334a';
        g.lineWidth = 1;
        g.strokeRect(fx0 + 0.5, fy0 + 0.5, 16, 16);
        text('X', fx0 + 8.5, fy0 + 12, '#444d6b', 'center');
      } else if (fl) {
        ensureFlaskShape(fl);
        const uses = flaskUses(fl),
          hFill = Math.round(15 * (fl.fill / fl.maxFill));
        if (hFill > 0) box(fx0 + 1, fy0 + 16 - hFill, 15, hFill, uses > 0 ? '#d9384a' : '#782431');
        g.strokeStyle = uses > 0 ? hudPal.canvasHp : hudPal.canvasBorder;
        g.lineWidth = 1;
        g.strokeRect(fx0 + 0.5, fy0 + 0.5, 16, 16);
        text(String(uses), fx0 + 8.5, fy0 + 12, uses > 0 ? '#fff' : '#98a1bd', 'center');
      } else {
        g.strokeStyle = hudPal.canvasBorder;
        g.lineWidth = 1;
        g.strokeRect(fx0 + 0.5, fy0 + 0.5, 16, 16);
        text(String(i + 1), fx0 + 8.5, fy0 + 12, '#555f7d', 'center');
      }
    }

    const skKeys = ['Z', 'X', 'C'];
    const specLabels = ['Veil', 'Ward', 'Banish'];
    for (let i = 0; i < 3; i++) {
      const sx0 = 8 + i * 22,
        sy0 = ST.maxES > 0 ? 67 : 61,
        sid = hero.eqSkills && hero.eqSkills[i],
        cd = P.spectral ? (P.spectralCds && P.spectralCds[i]) || 0 : P.skillCds[i] || 0;
      const slotMaxHudSocks = unlockedSupportSocketsForLevel(hero.lvl || 1, sandboxActive, (hero.skillBonusSockets && hero.skillBonusSockets[i]) || 0);
      box(sx0, sy0, 20, 16, P.spectral ? '#132a36' : hudPal.panel2);
      if (P.spectral) {
        g.strokeStyle = cd > 0 ? '#475569' : '#9bf2ea';
        g.lineWidth = 1;
        g.strokeRect(sx0 + 0.5, sy0 + 0.5, 19, 15);
        text(cd > 0 ? String(Math.ceil(cd)) : specLabels[i], sx0 + 10, sy0 + 11, cd > 0 ? '#94a3b8' : '#9bf2ea', 'center');
      } else if (sid && SKILLS[sid]) {
        const sk = SKILLS[sid];
        const wOk = checkSkillWeapon(sk.weaponReq, hero.gear.main?.base, hero.gear.off?.base).ok && (hero.lvl || 1) >= sk.req;
        g.strokeStyle = !wOk ? '#ff5d6c' : cd > 0 ? hudPal.canvasBorder : sk.color || '#d9a8ff';
        g.lineWidth = 1;
        g.strokeRect(sx0 + 0.5, sy0 + 0.5, 19, 15);
        text(
          !wOk ? '×' : cd > 0 ? String(Math.ceil(cd)) : skKeys[i],
          sx0 + 10,
          sy0 + 11,
          !wOk ? '#ff5d6c' : cd > 0 ? '#98a1bd' : '#fff',
          'center'
        );
        // Tiny colored dots along bottom showing up to 6 linked Support Gems
        const linked = ((hero.eqSupports && hero.eqSupports[i]) || []).slice(0, slotMaxHudSocks);
        linked.forEach((supId: string | null, sIdx: number) => {
          if (supId && SUPPORT_GEMS[supId] && isSupportCompatible(sid, supId)) {
            box(sx0 + 2 + sIdx * 3, sy0 + 13, 2, 2, SUPPORT_GEMS[supId].color);
          }
        });
      } else {
        g.strokeStyle = '#2c334a';
        g.lineWidth = 1;
        g.strokeRect(sx0 + 0.5, sy0 + 0.5, 19, 15);
        text('-', sx0 + 10, sy0 + 11, '#444d6b', 'center');
      }
    }
    let essLineY = ST.maxES > 0 ? 79 : 73;
    if ((ST.maxEssence || 0) > 0) {
      text(`ESS ${ST.freeEssence}/${ST.maxEssence}`, 76, essLineY, '#b99cff');
      essLineY += 10;
    }
    // Compact Cast-On Trigger Meter HUD bars when any Cast-On Meta Gem is active
    const activeCastOns = CAST_ON_GEMS.filter((cg) => hero.castOn && hero.castOn[cg.id]?.active && hero.castOn[cg.id]?.skillId);
    if (activeCastOns.length > 0) {
      let mx = 76;
      const my = essLineY - 7;
      activeCastOns.forEach((cg) => {
        const pct = clamp(Math.round((P.metaMeters && P.metaMeters[cg.id]) || 0), 0, 100);
        box(mx, my, 42, 8, hudPal.canvasBg);
        box(mx + 1, my + 1, Math.round((40 * pct) / 100), 6, cg.color);
        g.strokeStyle = cg.color;
        g.lineWidth = 1;
        g.strokeRect(mx + 0.5, my + 0.5, 41, 7);
        text(`${cg.shortName} ${pct}%`, mx + 21, my + 7, pct >= 60 ? '#0c0e14' : '#ffffff', 'center');
        mx += 45;
      });
      essLineY += 11;
    }
    if (mpClient.inRoom) {
      text(`PARTY ${mpClient.roomId} (${mpClient.playerCount}P)`, 76, essLineY, '#7fe0ff');
    }
    if (hero.treePts || hero.ascPts) text(`Skill Pts [${label('bag')}]`, 8, ST.maxES > 0 ? 95 : 89, hudPal.canvasAccent);
    const totalBoonRks = Object.values(hero.boons || {}).reduce((acc: number, v: any) => acc + (Number(v) || 0), 0);
    if (P.momentum > 0 || totalBoonRks > 0) {
      text(
        (P.momentum > 0 ? `MOM x${P.momentum}  ` : '') + (totalBoonRks > 0 ? `BOONS:${totalBoonRks}` : ''),
        8,
        (hero.treePts || hero.ascPts ? 100 : 89) + (ST.maxES > 0 ? 6 : 0),
        P.momentum >= 4 ? '#7fe0ff' : '#d9a8ff'
      );
    }

    if (S.mode === 'run') {
      const regName = reg ? reg.name : '';
      const al = areaLevel(S.depth);
      const spikeTier = ascendancySpikeMults(al).tier;
      const resPen = campaignResPenalty(al, areaLevel(hero.deep || 1));
      const chPen = campaignChaosPenalty(al, areaLevel(hero.deep || 1));
      text(
        S.pinnacleBoss
          ? `PINNACLE · ${PINNACLE_BOSS_BY_ID[S.pinnacleBoss]?.name || ''}`
          : S.endlessFloor > 0
            ? `ABYSSAL SPIRE F${S.endlessFloor} · ${regName}${S.boss ? ' (Warden)' : ` (${Math.min(S.kills, S.need)}/${S.need})`}`
            : S.trial
              ? `Trial ${S.trial} · Guardian`
              : S.secretBoss
                ? `Secret Boss · ${SECRET_BOSS_BY_ID[S.secretBoss]?.name || ''}`
                : `${regName} · Lv${al} D${S.depth}${S.boss ? ' Boss' : ` R${S.room}/${ROOMS}${S.roomCleared ? ' · Bonus!' : ` (${Math.min(S.kills, S.need)}/${S.need})`}`}`,
        W - 8,
        14,
        S.endlessFloor > 0 ? '#e056fd' : '#fff',
        'right'
      );
      text(
        `Gold ${hero.gold || 0}  Shards ${hero.shards || 0}  Spite ${save.spite || 0}` +
          (S.mapMods && S.mapMods.length ? `  [+${S.mapMods.length} Mods]` : ''),
        W - 8,
        26,
        '#f2c14e',
        'right'
      );
      if (spikeTier > 0 || resPen > 0 || chPen > 0) {
        const unasc = (hero.trials || 0) < spikeTier;
        const warnParts: string[] = [];
        if (spikeTier > 0) warnParts.push(`SURGE T${spikeTier}${unasc ? '!' : ''}`);
        if (resPen > 0) warnParts.push(`Elem -${resPen}%`);
        if (chPen > 0) warnParts.push(`Chaos -${chPen}%`);
        text(warnParts.join(' · '), W - 8, 37, unasc ? '#ff5d6c' : '#ff9a47', 'right');
      }

      // Fog-of-War Vertical Exploration Minimap (only explored areas, solids, chests, secrets, exits appear)
      if (!S.boss && !S.trial) {
        const mw = 92,
          mh = Math.round((mw * WH) / Math.max(1, WW)),
          mx = W - mw - 8,
          my = 34;
        g.fillStyle = 'rgba(9,11,18,0.88)';
        g.fillRect(mx, my, mw, mh);

        if (S.fog && S.fog.length === FOG_COLS * FOG_ROWS) {
          const cw = mw / FOG_COLS;
          const ch = mh / FOG_ROWS;
          for (let r = 0; r < FOG_ROWS; r++) {
            for (let c = 0; c < FOG_COLS; c++) {
              if (S.fog[r * FOG_COLS + c]) {
                box(mx + c * cw, my + r * ch, Math.ceil(cw), Math.ceil(ch), 'rgba(42,50,76,0.58)');
              }
            }
          }
        }

        g.strokeStyle = '#4b5575';
        g.lineWidth = 1;
        g.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);
        const sx = mw / WW,
          sy = mh / WH;
        SOLIDS.forEach((b) => {
          if (b.discovered) box(mx + b.x * sx, my + b.y * sy, Math.max(2, b.w * sx), Math.max(2, b.h * sy), '#566287');
        });
        PLATS.forEach((p) => {
          if (p.discovered) box(mx + p.x * sx, my + p.y * sy, Math.max(2, p.w * sx), 1.5, '#7e8ab5');
        });
        (S.chests || []).forEach((ch: any) => {
          if (ch.discovered && !ch.opened) box(mx + ch.x * sx - 1, my + ch.y * sy - 2, 2.5, 2.5, '#7fe0ff');
        });
        (S.secrets || []).forEach((sc: any) => {
          if (sc.discovered && !sc.opened) box(mx + sc.x * sx - 1, my + sc.y * sy - 2, 2.5, 2.5, '#d9a8ff');
        });
        if (S.trialAltar && S.trialAltar.discovered) {
          box(mx + S.trialAltar.x * sx - 1.5, my + S.trialAltar.y * sy - 2.5, 3, 3, '#ff9a47');
        }
        (S.exits || []).forEach((ex: any) => {
          if (ex.discovered) box(mx + ex.x * sx - 1.5, my + ex.y * sy - 3, 3, 3, S.door ? ex.color || '#b99cff' : '#5a6485');
        });
        foes.forEach((e) => {
          if (!e.dead && Math.hypot(e.x - P.x, e.y - P.y) < 185) {
            box(mx + e.x * sx - 1, my + e.y * sy - 2, 2, 2, e.rarity === 3 ? '#ffe066' : '#ff5d6c');
          }
        });
        box(mx + P.x * sx - 1.5, my + P.y * sy - 2.5, 3, 3, '#54d17a');
      }
    } else {
      text(`Gold ${hero.gold || 0}  Shards ${hero.shards || 0}  Spite ${save.spite || 0}`, W - 8, 14, '#f2c14e', 'right');
      text(`Best depth ${save.best}`, W - 8, 26, '#fff', 'right');
    }

    // Hollow Knight-style atmospheric Chamber & Region Title Banner
    if (S.mode === 'run' && S.chamberBanner && S.chamberBanner.t > 0 && menu.hidden) {
      const cb = S.chamberBanner;
      const elapsed = cb.max - cb.t;
      const fadeIn = clamp(elapsed / 0.45, 0, 1);
      const fadeOut = clamp(cb.t / 0.65, 0, 1);
      const a = Math.min(fadeIn, fadeOut);
      if (a > 0.02) {
        g.save();
        g.globalAlpha = a;
        g.fillStyle = 'rgba(10,12,20,0.62)';
        g.fillRect(W / 2 - 142, 48, 284, 42);
        // Ornate thin horizontal flourish line
        g.fillStyle = '#f2c14e';
        g.fillRect(W / 2 - 110, 68, 220, 1);
        g.fillRect(W / 2 - 3, 66, 6, 5);
        g.font = 'bold 12px Menlo,Consolas,monospace';
        g.textAlign = 'center';
        g.fillStyle = '#090b12';
        g.fillText(cb.region.toUpperCase(), W / 2 + 1, 63);
        g.fillStyle = '#eef4ff';
        g.fillText(cb.region.toUpperCase(), W / 2, 62);
        g.font = '9px Menlo,Consolas,monospace';
        g.fillStyle = '#c5cfe8';
        g.fillText(`${cb.chamber}  ·  ${cb.act}`, W / 2, 82);
        g.restore();
      }
    }

    // Unique Per-Boss Pinnacle Opening Cinematic (letterbox bars + signature atmospheric intro + title card)
    if (S.cinematic && S.cinematic.t > 0 && menu.hidden) {
      const cin = S.cinematic;
      const pb = PINNACLE_BOSS_BY_ID[cin.bossId];
      const pk = PINNACLE_KEY_BY_BOSS[cin.bossId];
      const elapsed = cin.max - cin.t;
      const p = clamp(elapsed / cin.max, 0, 1);
      const barH = Math.round(32 * (p < 0.14 ? p / 0.14 : p > 0.86 ? (1 - p) / 0.14 : 1));
      g.save();
      // Boss-specific atmospheric screen signature
      if (cin.bossId === 'pinnacle_vaelor') {
        const glow = g.createRadialGradient(W * 0.65, H * 0.55, 10, W * 0.65, H * 0.55, 220);
        glow.addColorStop(0, `rgba(255,140,40,${(0.32 * Math.sin(p * Math.PI)).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(255,60,0,0)');
        g.fillStyle = glow;
        g.fillRect(0, 0, W, H);
        // Rising embers
        for (let ei = 0; ei < 18; ei++) {
          const ex = ((ei * 37 + elapsed * 25) % W);
          const ey = H - ((elapsed * 120 + ei * 29) % H);
          box(ex, ey, 2, 3, ei % 2 ? '#ffe066' : '#ff7a3d');
        }
      } else if (cin.bossId === 'pinnacle_nyxara') {
        // Shattering diagonal glacial rift across screen
        g.strokeStyle = `rgba(127,224,255,${(0.75 * Math.sin(p * Math.PI)).toFixed(3)})`;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(W * 0.25, barH);
        g.lineTo(W * 0.78, H - barH);
        g.stroke();
        g.strokeStyle = 'rgba(255,255,255,0.85)';
        g.lineWidth = 1;
        g.stroke();
      } else if (cin.bossId === 'pinnacle_malakor') {
        // Swirling violet-black singularity lines converging
        const cx = W * 0.62, cy = H * 0.52;
        g.strokeStyle = `rgba(224,86,253,${(0.55 * Math.sin(p * Math.PI)).toFixed(3)})`;
        g.lineWidth = 2;
        for (let ri = 0; ri < 8; ri++) {
          const ang = elapsed * 2.4 + (ri * Math.PI * 2) / 8;
          const r0 = 20 + ((1 - p) * 160);
          g.beginPath();
          g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
          g.lineTo(cx + Math.cos(ang + 0.35) * (r0 + 36), cy + Math.sin(ang + 0.35) * (r0 + 36));
          g.stroke();
        }
      } else if (cin.bossId === 'pinnacle_aurelius') {
        // Giant spinning golden clockwork dial fracturing backward in time
        const cx = W * 0.62, cy = H * 0.5;
        g.strokeStyle = `rgba(255,224,102,${(0.52 * Math.sin(p * Math.PI)).toFixed(3)})`;
        g.lineWidth = 2;
        g.beginPath();
        g.arc(cx, cy, 64, 0, Math.PI * 2);
        g.stroke();
        for (let h = 0; h < 12; h++) {
          const ha = -elapsed * 1.6 + (h * Math.PI * 2) / 12;
          g.beginPath();
          g.moveTo(cx + Math.cos(ha) * 56, cy + Math.sin(ha) * 56);
          g.lineTo(cx + Math.cos(ha) * 64, cy + Math.sin(ha) * 64);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx + Math.cos(-elapsed * 4.5) * 44, cy + Math.sin(-elapsed * 4.5) * 44);
        g.stroke();
      }

      // Dramatic awakening spotlight ring centered on the Pinnacle Boss so it commands the frame
      const pbVis = foes.find((f) => f.pinnacleBossId && !f.dead);
      if (pbVis && pb) {
        const bx = pbVis.x - cam;
        const by = pbVis.y - pbVis.h * 0.5 - camY;
        const rad = 52 + Math.sin(elapsed * 7) * 6;
        g.strokeStyle = pb.color;
        g.globalAlpha = 0.55 * Math.sin(p * Math.PI);
        g.lineWidth = 2;
        g.beginPath();
        g.arc(bx, by, rad, 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = 1;
      }

      // Cinema letterbox bars
      g.fillStyle = '#07080e';
      g.fillRect(0, 0, W, barH);
      g.fillRect(0, H - barH, W, barH);
      if (barH >= 18 && pb) {
        const textA = clamp((p - 0.14) / 0.16, 0, 1) * clamp((0.88 - p) / 0.16, 0, 1);
        g.globalAlpha = textA;
        g.fillStyle = pb.color;
        g.fillRect(W / 2 - 132, H - 62, 264, 1);
        g.font = 'bold 13px Menlo,Consolas,monospace';
        g.textAlign = 'center';
        const cinTitle = `${pb.name.toUpperCase()}  ·  TIER ${cin.tier || 1}`;
        g.fillStyle = '#090b12';
        g.fillText(cinTitle, W / 2 + 1, H - 67);
        g.fillStyle = '#ffffff';
        g.fillText(cinTitle, W / 2, H - 68);
        g.font = '9px Menlo,Consolas,monospace';
        g.fillStyle = pb.color;
        g.fillText(pk ? pk.cinematicSubtitle : pb.title, W / 2, H - 48);
        g.globalAlpha = 0.72;
        g.fillStyle = '#9aa6c8';
        g.fillText('PRESS SPACE OR CLICK TO SKIP', W / 2, H - 11);
      }
      g.restore();
    }

    // Hollow Knight-style fade-to-black curtain during room transitions
    if (S.trans) {
      const tr = S.trans;
      const alpha = tr.phase === 'out' ? clamp(tr.t / tr.dur, 0, 1) : clamp(1 - tr.t / tr.dur, 0, 1);
      g.save();
      g.fillStyle = `rgba(7,8,14,${alpha.toFixed(3)})`;
      g.fillRect(0, 0, W, H);
      g.restore();
    }

    // GPU WebGL FXAA + Contrast-Adaptive Sharpening post-process pass
    if (aaPass.isActive) {
      aaPass.present(cv);
    }
  }
  function drawHub() {
    const useKey = label('use');
    const actNum = save.storyAct || 1;
    const tier = save.awningTier || 1;
    const activeVow = save.vow && VOWS[save.vow as VowId] ? VOWS[save.vow as VowId] : null;
    const trimCol = activeVow ? activeVow.color : tier >= 3 ? '#7fe0ff' : tier === 2 ? '#f2c14e' : '#c48f5a';

    // 1. Harbor Dock Pier Pilings & Rippling Water Under Deck
    g.save();
    g.fillStyle = '#0d1929';
    g.fillRect(0, curFloor + 14, HUB.w, H - curFloor);
    for (let wx = 12; wx < HUB.w; wx += 48) {
      const shim = Math.sin(S.t * 2.2 + wx * 0.08) * 5;
      g.fillStyle = 'rgba(127,205,255,0.14)';
      g.fillRect(Math.round(wx + shim), curFloor + 20, 22, 2);
      g.fillRect(Math.round(wx - shim * 0.7), curFloor + 30, 14, 1.5);
    }
    // Timber pier decking trim along top edge of floor
    box(0, curFloor, HUB.w, 4, '#4d3a2c');
    box(0, curFloor, HUB.w, 1, '#7a5c44');
    for (let px = 0; px < HUB.w; px += 22) {
      box(px, curFloor, 1, 5, '#2b1f18');
    }
    g.restore();

    // 2. Dry Harbor Overhead Patchwork Canvas Awning & Warm Strung Harbor Lanterns
    const patchW = 54;
    const patchCols = ['#6a4c3b', '#523b32', '#7a5943', '#49526b', '#63483e', '#58444b'];
    const holeCount = Math.max(0, Math.min(8, actNum - 1) - (tier - 1) * 3);
    for (let px = 0; px < HUB.w; px += patchW) {
      const idx = Math.floor(px / patchW);
      const isHole = holeCount > 0 && ((idx * 7 + 3) % 11) < holeCount;
      // Timber support pillars every 4 patches with cross-beam brackets
      if (idx % 4 === 0) {
        box(px + 2, 22, 5, curFloor - 22, '#281f1d');
        box(px + 4, 22, 1.5, curFloor - 22, '#473630');
        box(px - 2, 26, 13, 3, '#3b2c26');
        // Warm glowing lantern hung on support timber
        const sway = Math.sin(S.t * 2.4 + idx) * 1.2;
        const lx = px + 8 + sway;
        const ly = 34;
        g.save();
        const lg = g.createRadialGradient(lx + 2, ly + 4, 1, lx + 2, ly + 4, 24);
        lg.addColorStop(0, 'rgba(255,210,110,0.28)');
        lg.addColorStop(1, 'rgba(255,190,80,0)');
        g.fillStyle = lg;
        g.fillRect(lx - 22, ly - 20, 48, 48);
        g.restore();
        box(lx + 1, 29, 1, 5, '#59483b');
        box(lx, ly, 5, 7, '#3a2d28');
        box(lx + 1, ly + 1, 3, 5, '#ffd466');
      }
      if (!isHole) {
        const sag = (idx % 2) * 3;
        box(px, 12 + sag, patchW - 1, 14, patchCols[idx % patchCols.length]);
        box(px, 24 + sag, patchW - 1, 2, trimCol);
        if (tier >= 2) {
          box(px + 5, 15 + sag, 2, 2, '#f2c14e');
          box(px + patchW - 8, 15 + sag, 2, 2, '#f2c14e');
        }
        if (tier >= 3) {
          box(px + 1, 12 + sag, patchW - 3, 2, '#7fe0ff');
        }
      } else {
        const dropY = 18 + ((S.t * 140 + idx * 37) % (curFloor - 24));
        box(px + 20, dropY, 1, 6, '#9be0ff');
        box(px + 34, (dropY + 60) % (curFloor - 18) + 18, 1, 5, '#cfd8e8');
      }
    }

    // 3. District Overhead Banners (cleanly divides Dry Harbor into 4 readable zones!)
    HUB_DISTRICTS.forEach((d) => {
      const mid = Math.round((d.x1 + d.x2) / 2);
      // Subtle floor divider posts at district boundaries
      box(d.x1, curFloor - 14, 3, 14, '#3d3028');
      box(d.x1 - 1, curFloor - 16, 5, 2, d.col);
      // Overhead district plaque
      g.save();
      g.font = 'bold 8px monospace';
      const tw = g.measureText(d.name).width;
      const pw = Math.round(tw + 14);
      g.fillStyle = 'rgba(13,16,26,0.72)';
      g.fillRect(Math.round(mid - pw / 2), 36, pw, 13);
      g.strokeStyle = d.col;
      g.globalAlpha = 0.55;
      g.lineWidth = 1;
      g.strokeRect(Math.round(mid - pw / 2) + 0.5, 36.5, pw - 1, 12);
      g.globalAlpha = 0.92;
      g.fillStyle = d.col;
      g.textAlign = 'center';
      g.fillText(d.name, mid, 45);
      g.restore();
    });

    // Active Vow Harbor Banner Pennants hanging under the awning
    if (activeVow) {
      for (let bx = 240; bx < HUB.w - 140; bx += 260) {
        box(bx, 26, 10, 18, activeVow.color);
        box(bx + 2, 28, 6, 12, '#141724');
        box(bx + 4, 31, 2, 6, activeVow.color);
      }
    }

    // Helper: crisp pill-backed non-overlapping station sign (shows [E] & subtitle ONLY on proximity!)
    const hubSign = (title: string, x: number, baseY: number, col: string, sub?: string, interactable = true) => {
      const near = Math.abs(P.x - x) < 52;
      const mainLabel = near && interactable ? `${title} [${useKey}]` : title;
      g.save();
      g.font = near ? 'bold 8px monospace' : '8px monospace';
      const wMain = g.measureText(mainLabel).width;
      const bw = Math.round(wMain + 10);
      const bx = Math.round(x - bw / 2);
      const by = Math.round(baseY - 10);
      g.fillStyle = near ? 'rgba(16,22,36,0.92)' : 'rgba(13,16,26,0.72)';
      g.fillRect(bx, by, bw, 12);
      g.strokeStyle = near ? col : 'rgba(140,160,200,0.28)';
      g.lineWidth = 1;
      g.strokeRect(bx + 0.5, by + 0.5, bw - 1, 11);
      g.fillStyle = near ? '#ffffff' : col;
      g.textAlign = 'center';
      g.fillText(mainLabel, Math.round(x), by + 9);
      if (near && sub) {
        g.font = '7px monospace';
        const sw = g.measureText(sub).width + 8;
        g.fillStyle = 'rgba(10,13,22,0.86)';
        g.fillRect(Math.round(x - sw / 2), by - 12, Math.round(sw), 11);
        g.fillStyle = col;
        g.fillText(sub, Math.round(x), by - 4);
      }
      g.restore();
    };

    function door(x: number, c1: string, c2: string) {
      box(x - 14, curFloor - 42, 28, 42, '#1f2436');
      box(x - 12, curFloor - 40, 24, 40, c1);
      box(x - 7, curFloor - 34, 14, 34, c2);
      box(x - 15, curFloor - 44, 30, 3, c2);
    }
    function sum(grp: number) {
      let v = 0;
      S.dps.forEach((h: any) => {
        if (h[2] === grp) v += h[1];
      });
      return formatNum(Math.round(v / 4));
    }

    // ===== DISTRICT 1: WEST HARBOR & STASH =====
    door(HUB.leave, '#5a4a3a', '#8a6a4a');
    hubSign('ROSTER', HUB.leave, curFloor - 48, '#d8b26e', 'Switch Character');

    // Stash chest + stacked crates
    box(HUB.stash - 24, curFloor - 11, 10, 11, '#4f3a29');
    box(HUB.stash - 16, curFloor - 18, 32, 18, '#8a6a4a');
    box(HUB.stash - 16, curFloor - 12, 32, 3, '#f2c14e');
    box(HUB.stash - 2, curFloor - 13, 4, 5, '#ffe066');
    hubSign('STASH', HUB.stash, curFloor - 26, '#f2c14e', 'Shared Vault');

    // Spite Altar
    box(HUB.spite - 14, curFloor - 4, 28, 4, '#241730');
    box(HUB.spite - 12, curFloor - 28, 24, 24, '#352242');
    box(HUB.spite - 7, curFloor - 24, 14, 14, '#7d4ea6');
    box(HUB.spite - 3, curFloor - 21, 6, 8, '#d9a8ff');
    hubSign('SPITE ALTAR', HUB.spite, curFloor - 34, '#d9a8ff', 'Account Boons');

    // Sister Vessa — Shelter Keeper (own dedicated tent!)
    box(HUB.vessa - 22, curFloor - 40, 44, 6, '#3c6e59');
    box(HUB.vessa - 20, curFloor - 34, 2, 34, '#6b503c');
    box(HUB.vessa + 18, curFloor - 34, 2, 34, '#6b503c');
    sprite('shooterA', HUB.vessa, curFloor, 1.85, false, '#7ad1a4');
    box(HUB.vessa + 11, curFloor - 15, 4, 7, '#ffe066');
    hubSign('VESSA', HUB.vessa, curFloor - 46, '#7ad1a4', 'Shelter Keeper');

    // Pell — Basic Dry Harbor Provisioner (own dedicated stall!)
    box(HUB.shop - 24, curFloor - 44, 48, 6, '#c4546a');
    box(HUB.shop - 22, curFloor - 38, 2, 38, '#8a6a4a');
    box(HUB.shop + 20, curFloor - 38, 2, 38, '#8a6a4a');
    sprite('shooterA', HUB.shop, curFloor - 6, 1.9, false, '#c4546a');
    box(HUB.shop - 22, curFloor - 14, 44, 14, '#8a6a4a');
    box(HUB.shop - 18, curFloor - 12, 36, 2, '#d4a373');
    hubSign('PELL · SHOP', HUB.shop, curFloor - 50, '#ff9a9a', 'Provisioner');

    // ===== DISTRICT 2: ARTISAN & CRAFT ROW + DISTRICT 3 NPCs =====
    const rescued = (id: HubNpcId) => !!(sandboxActive || (hero && hero.rescuedNpcs && hero.rescuedNpcs[id]));
    CAMPAIGN_NPC_ORDER.forEach((npcId) => {
      const npc = CAMPAIGN_NPCS[npcId];
      const nx = (HUB as any)[npc.id];
      if (!nx) return;
      if (rescued(npc.id)) {
        // Warm hearth glow for Blacksmith Torvald
        if (npc.id === 'blacksmith') {
          g.save();
          const fg = g.createRadialGradient(nx - 14, curFloor - 12, 2, nx - 14, curFloor - 12, 28);
          fg.addColorStop(0, 'rgba(255,130,45,0.34)');
          fg.addColorStop(1, 'rgba(255,100,20,0)');
          g.fillStyle = fg;
          g.fillRect(nx - 42, curFloor - 40, 56, 40);
          g.restore();
        }
        drawNamedNpc(g, npc.id, nx, curFloor, S.t);
        const shortName = npc.name.split(' ')[0].toUpperCase();
        hubSign(shortName, nx, curFloor - 48, npc.color, `${npc.name} · ${npc.title}`);
      } else if (npc.id !== 'spirit_broker') {
        box(nx - 12, curFloor - 8, 24, 8, '#262b3d');
        box(nx - 1, curFloor - 22, 2, 14, '#5a637c');
        hubSign('EMPTY POST', nx, curFloor - 28, '#64748b', `Rescue ${npc.name}`);
      }
    });

    // Ornate Hub Vanity Mirror
    const mx = HUB.mirror;
    box(mx - 12, curFloor - 4, 24, 4, '#5a6585');
    box(mx - 10, curFloor - 42, 20, 38, '#141724');
    box(mx - 9, curFloor - 41, 18, 36, '#c7d2ed');
    box(mx - 7, curFloor - 39, 14, 32, '#3d5c85');
    box(mx - 6, curFloor - 38, 12, 30, '#6ba4db');
    const glint = Math.round(((S.t * 14) % 24) - 6);
    box(mx - 5, clamp(curFloor - 36 + glint, curFloor - 38, curFloor - 12), 10, 3, '#d6f4ff');
    box(mx - 2, curFloor - 45, 4, 4, '#f2c14e');
    hubSign('MIRROR', mx, curFloor - 50, '#7fe0ff', 'Appearance');

    // Center Harbor Spawn Welcome Stone & Co-op Party Notice Board
    const pbx = HUB.party;
    box(pbx - 18, curFloor - 3, 36, 3, trimCol);
    box(pbx - 12, curFloor - 5, 24, 2, '#eef2ff');
    // Timber Co-op Notice Board + glowing signal lantern right at Harbor Spawn
    box(pbx - 13, curFloor - 37, 3, 34, '#5a3d28');
    box(pbx + 10, curFloor - 37, 3, 34, '#5a3d28');
    box(pbx - 16, curFloor - 39, 32, 22, '#3d2a1d');
    box(pbx - 14, curFloor - 37, 28, 18, '#1a2436');
    // Posted party flyers & live beacon dot
    box(pbx - 11, curFloor - 34, 8, 9, '#e9dfc4');
    box(pbx - 1, curFloor - 34, 9, 7, '#bfe8ff');
    box(pbx - 11, curFloor - 23, 18, 2, mpClient.inRoom ? '#54d17a' : '#7fe0ff');
    const coopPulse = Math.floor(S.t * 3) % 2;
    box(pbx - 3, curFloor - 44, 6, 5, mpClient.inRoom ? '#54d17a' : coopPulse ? '#7fe0ff' : '#38bdf8');
    hubSign(
      mpClient.inRoom ? `CO-OP (${mpClient.playerCount}P)` : 'CO-OP BOARD',
      pbx,
      curFloor - 51,
      mpClient.inRoom ? '#54d17a' : '#7fe0ff',
      mpClient.inRoom ? `Room ${mpClient.roomId}` : 'Host / Join [E]'
    );

    // ===== DISTRICT 3: CISTERN & LORE PLAZA =====
    // Pell's Forecast Chalkboard & Awning Upgrades
    const fxX = HUB.forecast;
    box(fxX - 18, curFloor - 38, 36, 28, '#4a3728');
    box(fxX - 15, curFloor - 35, 30, 22, '#162028');
    box(fxX - 4, curFloor - 10, 3, 10, '#4a3728');
    box(fxX + 1, curFloor - 10, 3, 10, '#4a3728');
    const selRains: RainId[] = (hero && hero.selectedForecastRains) || [];
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const rCol = selRains[rIdx] && RAINS[selRains[rIdx]] ? RAINS[selRains[rIdx]].color : rIdx < tier ? '#4a5d75' : '#262d3d';
      box(fxX - 11 + rIdx * 9, curFloor - 29, 6, 6, rCol);
    }
    box(fxX - 11, curFloor - 19, 22, 2, '#9bb6cc');
    hubSign(`FORECAST T${tier}`, fxX, curFloor - 46, '#9be0ff', 'Rain Mods & Awning');

    // Awning Rain Pipe (The Keeper speaks through Dry Harbor's drainage pipe)
    const pxPipe = HUB.pipe;
    box(pxPipe - 4, 24, 8, curFloor - 34, '#4c596e');
    box(pxPipe - 6, curFloor - 24, 12, 5, '#6d7f9c');
    box(pxPipe - 8, curFloor - 12, 16, 12, '#2d3748');
    if (Math.floor(S.t * 4) % 2) box(pxPipe - 1, curFloor - 16, 2, 4, '#9be0ff');
    hubSign('RAIN PIPE', pxPipe, curFloor - 32, '#9be0ff', 'Voice of the Keeper');

    // Cistern Vow Shrine (Overflow Vow Selection & Swapping)
    const vx = HUB.vow;
    box(vx - 11, curFloor - 28, 22, 28, '#23283b');
    box(vx - 7, curFloor - 24, 14, 16, activeVow ? activeVow.color : save.overflowUnlocked ? '#f2c14e' : '#3a425c');
    box(vx - 3, curFloor - 20, 6, 8, '#eef4ff');
    hubSign(
      activeVow ? `VOW: ${activeVow.shortName.toUpperCase()}` : save.overflowUnlocked ? 'VOW SHRINE' : 'VOW (ACT VII)',
      vx,
      curFloor - 36,
      activeVow ? activeVow.color : '#f2c14e',
      activeVow ? activeVow.name : 'Overflow Pact'
    );

    // Cale Auron — Rival Gleaner (own dedicated space!)
    sprite('shooterA', HUB.cale, curFloor, 1.9, true, '#ff9a47');
    box(HUB.cale + 8, curFloor - 16, 2, 16, '#cfd6eb');
    hubSign('CALE', HUB.cale, curFloor - 36, '#ff9a47', 'Rival Gleaner');

    // ===== DISTRICT 4: TRAINING YARD & RESIDUE GATE =====
    if (sandboxActive) {
      box(HUB.sandbox - 14, curFloor - 28, 28, 28, '#172b3b');
      box(HUB.sandbox - 10, curFloor - 24, 20, 14, '#275c7a');
      box(HUB.sandbox - 4, curFloor - 21, 8, 8, '#7fe0ff');
      hubSign('SANDBOX', HUB.sandbox, curFloor - 36, '#7fe0ff', 'Test Tools');
    }
    hubSign(`1x: ${sum(0)} DPS`, HUB.solo, curFloor - 34, '#e2e8f0', undefined, false);
    hubSign(`3x: ${sum(1)} DPS`, HUB.group, curFloor - 34, '#e2e8f0', undefined, false);

    // Ornate Residue Gate Portal
    g.save();
    const pg = g.createRadialGradient(HUB.portal, curFloor - 22, 3, HUB.portal, curFloor - 22, 32);
    pg.addColorStop(0, 'rgba(127,224,255,0.42)');
    pg.addColorStop(1, 'rgba(127,224,255,0)');
    g.fillStyle = pg;
    g.fillRect(HUB.portal - 34, curFloor - 54, 68, 56);
    g.restore();
    door(HUB.portal, '#384f70', '#9be0ff');
    hubSign('RESIDUE GATE', HUB.portal, curFloor - 50, '#9be0ff', 'Atlas & Astrolabes');
  }

  let last = 0;
  let lastRenderTs = 0;
  function frame(ts: number) {
    if (destroyed) return;
    if (settings.fpsCap && settings.fpsCap > 0) {
      const minInterval = 1000 / settings.fpsCap;
      if (lastRenderTs > 0 && ts - lastRenderTs < minInterval - 0.6) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      lastRenderTs = ts;
    }
    frameFxCount = 0;
    const maxDt = settings.fpsCap === 30 ? 0.05 : 0.033;
    const dt = Math.min(maxDt, Math.max(0, (ts - last) / 1000 || 0));
    lastFrameDt = dt || 1 / 60;
    last = ts;
    try {
      pad();
      syncMusicTrack();
      if (pressed.esc) {
        if (!menu.hidden && S.closable) closeMenu();
        else if (menu.hidden && P && (S.mode === 'hub' || S.mode === 'run')) {
          sfx('ui_open');
          bagMenu();
        }
      } else if (pressed.sandbox && sandboxActive && P && (S.mode === 'hub' || S.mode === 'run')) {
        if (menu.hidden) {
          sfx('ui_open');
          sandboxMenu();
        } else if (S.closable) closeMenu();
      } else if (pressed.map && P && (S.mode === 'hub' || S.mode === 'run')) {
        if (menu.hidden) {
          sfx('ui_open');
          worldMapMenu();
        } else if (S.closable) closeMenu();
      } else if (pressed.bag && P && (S.mode === 'hub' || S.mode === 'run')) {
        if (menu.hidden) {
          sfx('ui_open');
          bagMenu();
        } else if (S.closable) closeMenu();
      } else if (pressed.spectral && menu.hidden && P && (S.mode === 'hub' || S.mode === 'run')) {
        toggleSpectralForm();
      } else if (pressed.draft && menu.hidden && P && hero && hero.pendingDrafts && hero.pendingDrafts.length > 0) {
        claimNextPendingDraft();
      }
      if (menu.hidden && (S.mode === 'hub' || S.mode === 'run')) {
        if (shakeT > 0) {
          shakeT = Math.max(0, shakeT - dt);
          if (shakeT <= 0) shakeMag = 0;
        }
        if (S.trans) {
          const tr = S.trans;
          tr.t += dt;
          if (P) {
            P.x = clamp(P.x + tr.dirX * 68 * dt, 6, WW - 6);
            P.walkT = (P.walkT || 0) + dt * 9;
            P.inv = Math.max(P.inv, 0.35);
          }
          if (tr.phase === 'out' && tr.t >= tr.dur) {
            nextRoom(tr.exitObj);
            S.trans = { phase: 'in', t: 0, dur: 0.34, exitObj: tr.exitObj, edge: tr.edge, dirX: tr.dirX, dirY: 0 };
          } else if (tr.phase === 'in' && tr.t >= tr.dur) {
            S.trans = null;
          }
        } else if (hitStopT > 0) {
          hitStopT = Math.max(0, hitStopT - dt);
        } else {
          update(dt);
        }
        for (let si = slashes.length - 1; si >= 0; si--) {
          slashes[si].t -= dt;
          if (slashes[si].t <= 0) slashes.splice(si, 1);
        }
        for (let fi = fx.length - 1; fi >= 0; fi--) {
          const f = fx[fi];
          f.t -= dt;
          if (f.t <= 0) {
            fx.splice(fi, 1);
            continue;
          }
          if (f.p) {
            f.p[0] += f.p[2] * dt;
            f.p[1] += f.p[3] * dt;
            f.p[3] += (f.grav !== undefined ? f.grav : 280) * dt;
          }
        }
        for (let ti = texts.length - 1; ti >= 0; ti--) {
          texts[ti].t -= dt;
          texts[ti].y -= 22 * dt;
          if (texts[ti].t <= 0) texts.splice(ti, 1);
        }
      }
      pressed = {};
      syncPad();
      draw();
    } catch (err) {
      console.error('Frame error recovered:', err);
      combatDepth = 0;
    }
    rafId = requestAnimationFrame(frame);
  }

  /* ---------- drag & drop + visual inventory ---------- */
  let drag: any = null,
    pending: any = null,
    selectedRef: any = null,
    bagHandlers: any = null,
    bagTab = 'gear',
    skillFilter: 'all' | 'usable' | '1' | '2' | '3' | '4' = 'all',
    trainerTab: 't1' | 't2' | 't34' | 'sup' | 'ess_sup' = 't1',
    openSocketPicker: { slot: number; sock: number } | null = null,
    activeItemPopover: HTMLElement | null = null,
    webView: {
      cx: number;
      cy: number;
      zoom: number;
      selId: string | null;
      search: string;
      heroTag: string;
      popoverOpen: boolean;
      showAsc: boolean;
    } = {
      cx: 0,
      cy: 0,
      zoom: 0.56,
      selId: null,
      search: '',
      heroTag: '',
      popoverOpen: false,
      showAsc: false
    };

  function hideItemPopover() {
    if (activeItemPopover && activeItemPopover.parentNode) {
      activeItemPopover.parentNode.removeChild(activeItemPopover);
    }
    activeItemPopover = null;
  }

  function placeOverlayNearRect(
    popEl: HTMLElement,
    targetRect: { left: number; top: number; right: number; bottom: number; width?: number; height?: number },
    bounds: { left: number; top: number; right: number; bottom: number },
    mode: 'around' | 'over'
  ) {
    const gap = 8;
    const pw = popEl.offsetWidth || 270;
    const ph = popEl.offsetHeight || 180;
    const bw = bounds.right - bounds.left;
    const bh = bounds.bottom - bounds.top;

    let left = bounds.left;
    let top = bounds.top;

    if (mode === 'over') {
      const cx = (targetRect.left + targetRect.right) / 2;
      const cy = (targetRect.top + targetRect.bottom) / 2;
      left = cx - pw / 2;
      // Place directly over or slightly offset from node so user sees it where touched
      top = cy - ph / 2;
    } else {
      const spaceRight = bounds.right - (targetRect.right + gap);
      const spaceLeft = targetRect.left - gap - bounds.left;
      const spaceBelow = bounds.bottom - (targetRect.bottom + gap);
      const spaceAbove = targetRect.top - gap - bounds.top;

      if (spaceRight >= pw) {
        left = targetRect.right + gap;
        top = targetRect.top;
      } else if (spaceLeft >= pw) {
        left = targetRect.left - gap - pw;
        top = targetRect.top;
      } else if (spaceBelow >= ph) {
        left = (targetRect.left + targetRect.right) / 2 - pw / 2;
        top = targetRect.bottom + gap;
      } else if (spaceAbove >= ph) {
        left = (targetRect.left + targetRect.right) / 2 - pw / 2;
        top = targetRect.top - gap - ph;
      } else {
        // Pick whichever side has the most room
        const bestH = Math.max(spaceRight, spaceLeft);
        const bestV = Math.max(spaceBelow, spaceAbove);
        if (bestH >= bestV) {
          left = spaceRight >= spaceLeft ? targetRect.right + gap : targetRect.left - gap - pw;
          top = targetRect.top;
        } else {
          left = (targetRect.left + targetRect.right) / 2 - pw / 2;
          top = spaceBelow >= spaceAbove ? targetRect.bottom + gap : targetRect.top - gap - ph;
        }
      }
    }

    const maxL = bounds.left + Math.max(0, bw - pw);
    const maxT = bounds.top + Math.max(0, bh - ph);
    popEl.style.left = Math.round(clamp(left, bounds.left, maxL)) + 'px';
    popEl.style.top = Math.round(clamp(top, bounds.top, maxT)) + 'px';
  }

  function clearGhost() {
    if (drag && drag.ghost && drag.ghost.parentNode) drag.ghost.parentNode.removeChild(drag.ghost);
    drag = null;
    pending = null;
  }
  function cancelOrReturnDrag() {
    if (!drag) {
      pending = null;
      return;
    }
    const it = drag.item,
      fr = drag.from;
    clearGhost();
    if (fr.type === 'cursor') placeOrDrop(it);
  }
  function makeGhost(it: any, x: number, y: number) {
    const gEl = document.createElement('div');
    gEl.id = 'drag-ghost';
    const sz = itemSize(it);
    gEl.style.width = sz.w * CELL + 'px';
    gEl.style.height = sz.h * CELL + 'px';
    gEl.className = 'b' + it.rar;
    gEl.innerHTML = itemSVG(it, Math.min(sz.w, sz.h) * 22) + socketsHTML(it);
    gEl.style.left = x - (sz.w * CELL) / 2 + 'px';
    gEl.style.top = y - (sz.h * CELL) / 2 + 'px';
    document.body.appendChild(gEl);
    return gEl;
  }
  function moveGhost(x: number, y: number) {
    if (!drag || !drag.ghost) return;
    const sz = itemSize(drag.item);
    drag.ghost.style.left = x - (sz.w * CELL) / 2 + 'px';
    drag.ghost.style.top = y - (sz.h * CELL) / 2 + 'px';
  }

  type GameNavTab =
    | 'gear'
    | 'skills'
    | 'tree'
    | 'essence'
    | 'boons'
    | 'endgame'
    | 'prestige'
    | 'raids'
    | 'map'
    | 'mp'
    | 'spite'
    | 'filter'
    | 'settings'
    | 'sandbox';

  function renderGameNavBar(activeTab: GameNavTab): HTMLElement {
    const bar = el('div', 'game-nav-bar');
    const left = el('div', 'game-nav-group');
    const right = el('div', 'game-nav-group game-nav-right');

    const hasAscAccess = hero && ((hero.trials || 0) >= 1 || !!hero.asc);
    const treeBadge = hero ? (hero.treePts || 0) + (hasAscAccess ? hero.ascPts || 0 : 0) : 0;
    const prestSpentFlat = hero && hero.prestigeAlloc ? Object.values(hero.prestigeAlloc).reduce((a: number, b: any) => a + (Number(b) || 0), 0) : 0;
    const prestAvail = hero ? Math.max(0, (hero.prestige || 0) - prestSpentFlat) : 0;
    const boonTotalRks = hero ? Object.values(hero.boons || {}).reduce((acc: number, v: any) => acc + (Number(v) || 0), 0) : 0;
    const egUnl = hero ? isEndgameUnlocked(hero) : false;
    const setEqCount = hero ? SET_SLOTS.filter((sl) => hero.setGear && hero.setGear[sl.id]).length : 0;
    const pendDrafts = hero && hero.pendingDrafts ? hero.pendingDrafts.length : 0;

    const addTab = (container: HTMLElement, id: GameNavTab, label: string, onClick: () => void, badge?: string, extraCls?: string) => {
      const b = document.createElement('button');
      b.className = 'game-nav-tab' + (activeTab === id ? ' active' : '') + (extraCls ? ' ' + extraCls : '');
      b.textContent = label;
      if (badge) {
        const sp = document.createElement('span');
        sp.className = 'game-nav-badge';
        sp.textContent = badge;
        b.appendChild(sp);
      }
      b.onclick = () => {
        if (activeTab === id) return;
        sfx('ui_tab');
        onClick();
      };
      container.appendChild(b);
    };

    addTab(left, 'gear', 'Gear', () => {
      bagTab = 'gear';
      bagMenu();
    });
    addTab(left, 'skills', 'Skills', () => {
      bagTab = 'skills';
      openSocketPicker = null;
      bagMenu();
    });
    addTab(
      left,
      'tree',
      'Web',
      () => {
        bagTab = 'tree';
        bagMenu();
      },
      treeBadge > 0 ? String(treeBadge) : undefined
    );
    addTab(
      left,
      'essence',
      'Essence',
      () => openEssenceModal(),
      ST && ST.maxEssence > 0 ? `${ST.freeEssence}/${ST.maxEssence}` : undefined
    );
    addTab(
      left,
      'boons',
      'Boons',
      () => {
        bagTab = 'boons';
        bagMenu();
      },
      boonTotalRks > 0 ? String(boonTotalRks) : undefined
    );
    if (egUnl || sandboxActive || setEqCount > 0) {
      addTab(
        left,
        'endgame',
        'Sets',
        () => {
          bagTab = 'endgame';
          bagMenu();
        },
        `${setEqCount}/8`
      );
    }
    if (hero && (hero.lvl >= MAX_LEVEL || (hero.prestige || 0) > 0 || sandboxActive)) {
      addTab(
        left,
        'prestige',
        'Prestige',
        () => openPrestigeWebModal(),
        prestAvail > 0 ? String(prestAvail) : undefined,
        'nav-prestige'
      );
      addTab(left, 'raids', 'Raids', () => openRaidsModal(), undefined, 'nav-prestige');
    }
    addTab(left, 'map', 'Map', () => worldMapMenu());
    addTab(
      left,
      'mp',
      'Co-op',
      () => openMultiplayerModal(),
      mpClient.inRoom ? mpClient.roomId : undefined,
      'nav-sandbox'
    );
    addTab(
      left,
      'spite',
      'Spite',
      () => spiteMenu(),
      (save.spite || 0) > 0 ? String(save.spite) : undefined,
      'nav-spite'
    );

    if (pendDrafts > 0) {
      const drBtn = document.createElement('button');
      drBtn.className = 'game-nav-tab nav-draft-pulse';
      drBtn.textContent = `Draft (${pendDrafts})`;
      drBtn.onclick = () => claimNextPendingDraft();
      right.appendChild(drBtn);
    }
    addTab(right, 'filter', 'Filter', () => openLootFilterModal(), undefined, 'nav-util');
    addTab(right, 'settings', 'Settings', () => settingsMenu(), undefined, 'nav-util');
    if (sandboxActive) {
      addTab(right, 'sandbox', 'Sandbox', () => sandboxMenu(), undefined, 'nav-util nav-sandbox');
    }
    if (S.mode === 'hub') {
      const hBtn = document.createElement('button');
      hBtn.className = 'game-nav-tab nav-util';
      hBtn.textContent = 'Heroes';
      hBtn.onclick = () => {
        sfx('ui_click');
        persist();
        closeMenu();
        title();
      };
      right.appendChild(hBtn);
    }
    const resBtn = document.createElement('button');
    resBtn.className = 'game-nav-tab game-nav-resume';
    resBtn.textContent = 'Resume';
    resBtn.onclick = closeMenu;
    right.appendChild(resBtn);

    bar.appendChild(left);
    bar.appendChild(right);
    return bar;
  }

  /* ---------- menus ---------- */
  function show(html: string, buttons?: [string, () => void][], navTab?: GameNavTab) {
    mpMenuOpen = false;
    hideItemPopover();
    cancelOrReturnDrag();
    bagHandlers = null;
    menu.innerHTML = '';
    menu.hidden = false;
    mouse = false;
    if (navTab && hero && (S.mode === 'hub' || S.mode === 'run')) {
      menu.appendChild(renderGameNavBar(navTab));
    }
    if (noticeMsg) {
      const nb = el('div', 'notice-bar');
      nb.textContent = noticeMsg;
      menu.appendChild(nb);
      noticeMsg = '';
    }
    if (html) {
      const wrapHtml = el('div', 'menu-head-block', html);
      menu.appendChild(wrapHtml);
    }
    if (buttons && buttons.length) {
      const actRow = el('div', 'menu-sub-actions');
      buttons.forEach((b) => actRow.appendChild(btn(b[0], b[1])));
      menu.appendChild(actRow);
    }
    if (device === 'pad') {
      const f = menu.querySelector('button') as HTMLButtonElement | null;
      if (f) f.focus();
    }
  }
  function btn(lbl: string, fn: () => void) {
    const b = document.createElement('button');
    b.textContent = lbl;
    b.onclick = () => {
      sfx('ui_click');
      fn();
    };
    return b;
  }
  function el(tag: string, cls?: string | null, html?: string) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }
  function closeMenu() {
    mpMenuOpen = false;
    if (!menu.hidden) sfx('ui_close');
    hideItemPopover();
    cancelOrReturnDrag();
    bagHandlers = null;
    menu.hidden = true;
    S.closable = false;
    keys = {};
    held = {};
    noticeMsg = '';
  }

  const TESTER_CODE_STORAGE_KEY = 'gg_tester_code';
  let testerAuthorized = false;

  async function verifyTesterCode(code: string): Promise<{ ok: boolean; message?: string }> {
    const clean = (code || '').trim();
    if (!clean) return { ok: false, message: 'Enter your tester access code.' };
    const httpBase = mpClient.getResolvedHttpBase();
    if (!httpBase) {
      return { ok: false, message: 'Tester verification requires the online server.' };
    }
    try {
      const r = await fetch(`${httpBase}/api/tester/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean })
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data?.ok) {
        testerAuthorized = true;
        try {
          window.localStorage.setItem(TESTER_CODE_STORAGE_KEY, clean);
        } catch {
          /* ignore storage restrictions */
        }
        return { ok: true };
      }
      return { ok: false, message: data?.message || 'Invalid tester access code.' };
    } catch {
      return { ok: false, message: 'Could not reach server to verify tester code.' };
    }
  }

  function lockTesterAccess() {
    testerAuthorized = false;
    try {
      window.localStorage.removeItem(TESTER_CODE_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    if (sandboxActive) {
      exitSandbox();
    } else {
      title();
    }
  }

  function openTesterUnlockModal() {
    if (testerAuthorized) {
      enterSandbox();
      return;
    }
    S = { mode: 'title' };
    show(
      `<h2>Authorized Tester Access</h2>` +
        `<p class="dim">Enter your server tester access code to unlock the Sandbox Lab &amp; Class Quick Testers.</p>`,
      [['Back', () => title()]]
    );
    const boxDiv = el('div', 'item');
    boxDiv.style.maxWidth = '420px';

    const inpRow = document.createElement('div');
    inpRow.style.display = 'flex';
    inpRow.style.gap = '6px';
    inpRow.style.marginBottom = '8px';

    const inp = document.createElement('input');
    inp.type = 'password';
    inp.placeholder = 'Tester Access Code';
    inp.maxLength = 128;
    inp.style.flex = '1 1 auto';
    inp.style.minWidth = '0';
    inpRow.appendChild(inp);

    const showBtn = btn('Show', () => {
      const showing = inp.type === 'text';
      inp.type = showing ? 'password' : 'text';
      showBtn.textContent = showing ? 'Show' : 'Hide';
    });
    showBtn.style.flex = '0 0 auto';
    inpRow.appendChild(showBtn);
    boxDiv.appendChild(inpRow);

    const statusLine = document.createElement('small');
    statusLine.className = 'dim';
    statusLine.style.display = 'block';
    statusLine.style.marginTop = '8px';

    const doVerify = async () => {
      submitBtn.disabled = true;
      statusLine.style.color = '#7fe0ff';
      statusLine.textContent = 'Verifying code with server...';
      const res = await verifyTesterCode(inp.value);
      submitBtn.disabled = false;
      if (res.ok) {
        noticeMsg = 'Tester access unlocked.';
        title();
      } else {
        statusLine.style.color = '#ff7b89';
        statusLine.textContent = res.message || 'Access denied.';
        inp.focus();
      }
    };

    inp.onkeydown = (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        doVerify();
      }
    };

    const submitBtn = btn('Unlock Tester Mode', doVerify);
    submitBtn.className = 'primary-btn';
    boxDiv.appendChild(submitBtn);
    boxDiv.appendChild(statusLine);
    menu.appendChild(boxDiv);
    if (device !== 'pad') {
      setTimeout(() => inp.focus(), 20);
    }
  }

  function equipScaledRareKit(target: any, lvl: number) {
    const ilvl = clamp(lvl, 1, 100);
    const depthApprox = Math.max(1, Math.round((ilvl - 1) / 5) + 1);
    const mainBase =
      target.cls === 'summoner'
        ? ilvl >= 50
          ? 'sceptre_hollow'
          : ilvl >= 25
            ? 'sceptre_tallow'
            : 'sceptre_bone'
        : target.cls === 'ranger'
          ? ilvl >= 35
            ? 'heavybow'
            : ilvl >= 15
              ? 'bow'
              : 'shortbow'
          : target.cls === 'mage'
            ? ilvl >= 35
              ? 'staff'
              : 'wand'
            : ilvl >= 40
              ? 'greatsword'
              : 'sword';
    const makeEq = (base: string, extra?: any) => {
      const bKey = BASES[base] ? base : 'armor';
      return makeItem(depthApprox, { base: bKey, rarity: 3, ilvl, sock: BASES[bKey]?.sock || 0, ...extra });
    };
    const belt = makeEq('belt', { flasks: 5 });
    target.gear = {
      main: makeEq(mainBase),
      helm: makeEq(target.cls === 'summoner' || target.cls === 'mage' ? 'es_circlet' : target.cls === 'ranger' ? 'ev_hood' : 'helm'),
      armor: makeEq(target.cls === 'summoner' ? 'hy_ar_es_chest' : target.cls === 'mage' ? 'es_vestment' : target.cls === 'ranger' ? 'ev_garb' : 'armor'),
      gloves: makeEq(target.cls === 'summoner' ? 'hy_ar_es_gloves' : target.cls === 'mage' ? 'es_silk' : target.cls === 'ranger' ? 'ev_wraps' : 'gloves'),
      belt,
      greaves: makeEq('greaves'),
      boots: makeEq(target.cls === 'ranger' ? 'ev_striders' : target.cls === 'mage' || target.cls === 'summoner' ? 'es_slippers' : 'boots'),
      amulet: makeEq('amulet'),
      ring1: makeEq('ring'),
      ring2: makeEq('ring')
    };
    if (!BASES[mainBase]?.two) {
      target.gear.off = makeEq(
        target.cls === 'summoner' ? (ilvl >= 50 ? 'ball_abyss' : 'ball_glass') : target.cls === 'ranger' ? 'quiver' : target.cls === 'mage' ? 'focus' : 'shield'
      );
    }
    target.flasks = [0, 1, 2, 3, 4].map(() => makeFlask(depthApprox, 3));
  }

  let sandboxTesterLvl: 25 | 50 | 100 = 100;

  function allocateBuildSkillWeb(c: any, clsId: string, targets: string[]) {
    const startId = startNodeForClass(clsId);
    c.tree = {};
    c.tree[startId] = 1;
    let budget = earnedSkillPts(c);
    // Walk shortest connected paths to each curated cluster/keystone target
    for (let i = 0; i < targets.length && budget > 0; i++) {
      const tid = targets[i];
      if (!SKILL_WEB.byId[tid] || c.tree[tid]) continue;
      const path = shortestPathToNode(c.tree, tid, clsId);
      if (path && path.length > 0 && path.length <= budget) {
        path.forEach((pid) => {
          c.tree[pid] = 1;
        });
        budget -= path.length;
      }
    }
    // Spend any leftover points greedily on adjacent nodes matching the class attribute first
    const prefAttr = clsId === 'melee' ? 'str' : clsId === 'ranger' ? 'dex' : 'int';
    let guard = 0;
    while (budget > 0 && guard++ < 160) {
      const candidates = SKILL_WEB.nodes.filter((nd) => !c.tree[nd.id] && canAllocateNode(c.tree, nd.id, clsId));
      if (!candidates.length) break;
      candidates.sort((a, b) => {
        const aPref = a.attr === prefAttr ? 2 : a.attr === 'hybrid' ? 1 : 0;
        const bPref = b.attr === prefAttr ? 2 : b.attr === 'hybrid' ? 1 : 0;
        const aKind = a.kind === 'major' ? 3 : a.kind === 'lesser' ? 2 : a.kind === 'attr' ? 1 : 0;
        const bKind = b.kind === 'major' ? 3 : b.kind === 'lesser' ? 2 : b.kind === 'attr' ? 1 : 0;
        return bPref - aPref || bKind - aKind;
      });
      c.tree[candidates[0].id] = 1;
      budget--;
    }
  }

  function makePresetTesterHero(clsId: string, lvl: number) {
    const safeCls: 'melee' | 'ranger' | 'mage' | 'summoner' =
      clsId === 'summoner' ? 'summoner' : clsId === 'ranger' ? 'ranger' : clsId === 'mage' ? 'mage' : 'melee';
    const k = CLASSES[safeCls];
    const build = CLASS_TESTER_BUILDS[safeCls];
    const c = newChar(safeCls, `${k.name}-${lvl}`);
    c.lvl = clamp(lvl, 1, MAX_LEVEL);
    c.xp = 0;
    c.deep = Math.max(1, Math.min(30, Math.floor((c.lvl - 1) / 4) + 1));
    c.gold = 75000;
    c.shards = 450;
    c.craft = { awake: 25, aug: 25, reforge: 25, augGreater: 12, augExalted: 6, augMythic: 3, annul: 6, lock: 4, linker: 8, corrupt: 10 };
    c.trials = c.lvl >= 85 ? 4 : c.lvl >= 75 ? 3 : c.lvl >= 50 ? 2 : c.lvl >= 25 ? 1 : 0;
    c.soulUnlocked = c.trials >= 1;
    c.baseEssence = c.lvl >= 75 ? 100 : c.lvl >= 50 ? 75 : c.lvl >= 25 ? 50 : 25;
    if (safeCls === 'summoner') {
      c.activeMinions = { skel_vanguard: 2, glass_wraith: 2, tallow_golem: c.lvl >= 50 ? 1 : 0 };
    }
    c.rescuedNpcs = { blacksmith: true, scribe: true, apothecary: true, cartographer: true, classmaster: true, spirit_broker: c.trials >= 1 };
    c.trialKeys = { trial_key_1: 3, trial_key_2: 3, trial_key_3: 3, trial_key_4: 3 };
    c.jewelBag = [makeSkillJewel(c.lvl, 4), makeSkillJewel(c.lvl, 3)];
    c.bonusPts = c.lvl >= 100 ? 18 : c.lvl >= 50 ? 10 : c.lvl >= 25 ? 4 : 0;
    c.campaignCleared = c.lvl >= 100;

    // Equip class-matched scaled Rare kit + tailored weapon/offhand bases
    equipScaledRareKit(c, c.lvl);
    const depthApprox = Math.max(1, Math.round((c.lvl - 1) / 4) + 1);
    const wantMain = BASES[build.mainBase(c.lvl)] ? build.mainBase(c.lvl) : 'sword';
    const wantOffRaw = build.offBase(c.lvl);
    const wantOff = wantOffRaw && BASES[wantOffRaw] ? wantOffRaw : '';
    c.gear.main = makeItem(depthApprox, { base: wantMain, rarity: 3, ilvl: c.lvl, sock: BASES[wantMain]?.sock || 2 });
    if (wantOff && !BASES[wantMain]?.two) {
      c.gear.off = makeItem(depthApprox, { base: wantOff, rarity: 3, ilvl: c.lvl, sock: BASES[wantOff]?.sock || 1 });
    } else {
      delete c.gear.off;
    }

    // Socket synergistic runes into weapon & armor
    ['fire', 'frost', 'venom', 'storm', 'blood'].forEach((rk) => {
      c.runes[rk] = 5;
    });
    if (c.gear.main && c.gear.main.sock > 0) {
      c.gear.main.runes = [];
      for (let ri2 = 0; ri2 < c.gear.main.sock; ri2++) {
        c.gear.main.runes.push(build.runes[ri2 % build.runes.length]);
      }
    }
    if (c.gear.armor && c.gear.armor.sock > 0) {
      c.gear.armor.runes = [];
      for (let ri2 = 0; ri2 < c.gear.armor.sock; ri2++) {
        c.gear.armor.runes.push(build.runes[(ri2 + 1) % build.runes.length]);
      }
    }

    // Spend real connected Skill Web points for the class build
    allocateBuildSkillWeb(c, safeCls, build.targetWebNodes);

    // Choose Ascendancy & spend all earned Ascendancy points
    if (c.trials > 0 && ASCENDANCIES[build.ascId]) {
      c.asc = build.ascId;
      c.ascTree = {};
      build.ascNodes.slice(0, c.trials).forEach((nid) => {
        c.ascTree[nid] = 1;
      });
    }

    // Teach unlocked Skill Gems & Support Gems, then slot 3 weapon-compatible skills + compatible supports
    const skillRank = c.lvl >= 75 ? 5 : c.lvl >= 50 ? 3 : 2;
    const supRank = c.lvl >= 75 ? 4 : c.lvl >= 50 ? 3 : 2;
    SKILL_IDS.forEach((sid) => {
      if (SKILLS[sid].req <= c.lvl) c.skills[sid] = skillRank;
    });
    SUPPORT_IDS.forEach((supId) => {
      if (SUPPORT_GEMS[supId].req <= c.lvl) c.supports[supId] = supRank;
    });
    c.essenceSupports = c.essenceSupports || {};
    ESSENCE_SUPPORT_IDS.forEach((eid) => {
      if (ESSENCE_SUPPORTS[eid].req <= c.lvl) c.essenceSupports[eid] = supRank;
    });

    const maxSocks = unlockedSupportSocketsForLevel(c.lvl, true);
    const mainB = c.gear.main?.base;
    const offB = c.gear.off?.base;
    c.eqSkills = [null, null, null];
    c.eqSupports = [
      [null, null, null],
      [null, null, null],
      [null, null, null]
    ];

    build.skills.forEach((slotPlan, slotI) => {
      let chosen = slotPlan.id;
      const skPrimary = SKILLS[chosen];
      if (!skPrimary || skPrimary.req > c.lvl || !checkSkillWeapon(skPrimary.weaponReq, mainB, offB).ok) {
        chosen = slotPlan.fallbackId;
      }
      const skCheck = SKILLS[chosen];
      if (!skCheck || skCheck.req > c.lvl || !checkSkillWeapon(skCheck.weaponReq, mainB, offB).ok) {
        const anyValid = SKILL_IDS.find(
          (sid) =>
            SKILLS[sid].req <= c.lvl &&
            checkSkillWeapon(SKILLS[sid].weaponReq, mainB, offB).ok &&
            c.eqSkills.indexOf(sid) < 0
        );
        chosen = anyValid || k.skill;
      }
      c.skills[chosen] = Math.max(c.skills[chosen] || 0, skillRank);
      c.eqSkills[slotI] = chosen;

      // Slot compatible Support Gems up to maxSocks
      let sPos = 0;
      slotPlan.supports.forEach((supId) => {
        if (sPos >= maxSocks) return;
        const sg = SUPPORT_GEMS[supId];
        if (sg && sg.req <= c.lvl && isSupportCompatible(chosen, supId)) {
          c.supports[supId] = Math.max(c.supports[supId] || 0, supRank);
          c.eqSupports[slotI][sPos++] = supId;
        }
      });
      // Fill any remaining unlocked socket with another compatible support
      if (sPos < maxSocks) {
        for (let i = 0; i < SUPPORT_IDS.length && sPos < maxSocks; i++) {
          const cand = SUPPORT_IDS[i];
          if (
            SUPPORT_GEMS[cand].req <= c.lvl &&
            isSupportCompatible(chosen, cand) &&
            c.eqSupports[slotI].indexOf(cand) < 0
          ) {
            c.supports[cand] = Math.max(c.supports[cand] || 0, supRank);
            c.eqSupports[slotI][sPos++] = cand;
          }
        }
      }
    });

    // At Lv 100 endgame, equip 4-piece starter Set + 4 mix-and-match Set Pieces in bag + starter Colored/Prismatic Shards
    if (c.lvl >= 100) {
      const altSet: SetId = build.starterSet === 'chronoweaver' ? 'abyssal_bulwark' : 'chronoweaver';
      (['wrist1', 'wrist2', 'lantern', 'watch'] as SetSlotId[]).forEach((sl) => {
        c.setGear[sl] = makeSetPiece(build.starterSet, sl, 100);
      });
      (['ear1', 'ear2', 'brooch', 'talisman'] as SetSlotId[]).forEach((sl) => {
        c.setGear[sl] = makeSetPiece(altSet, sl, 100);
      });
      // Put extra pieces of the primary set in setBag so tester can test 6pc/8pc swaps immediately
      (['ear1', 'ear2', 'brooch', 'talisman'] as SetSlotId[]).forEach((sl) => {
        c.setBag.push(makeSetPiece(build.starterSet, sl, 100));
      });
      // Equip 2 Base Shards + 1 Prismatic Charged Shard + extra shards in vault
      c.eqShards = [
        rollColorShard(build.starterShards[0], false),
        rollColorShard(build.starterShards[1], false),
        rollColorShard(build.starterShards[2], true),
        null,
        null,
        null
      ];
      SHARD_COLOR_ORDER.forEach((col) => {
        c.colorShards.push(rollColorShard(col, false));
      });
      // Give Lv 100 Quick Testers 1 of each rare Pinnacle Key to immediately test Key-Slotting & Boss Cinematics
      PINNACLE_KEY_IDS.forEach((kid) => {
        c.pinnacleKeys[kid] = 1;
      });
    }

    ensureCharShape(c);
    return c;
  }

  function enterSandbox(preset?: { cls?: string; lvl?: number }) {
    if (!testerAuthorized) return;
    sandboxActive = true;
    save = sandboxSave;
    normalizeSave(save);
    save.flags = { ...defaultSandboxFlags(), ...(save.flags || {}) };
    if (preset && preset.lvl) {
      const th = makePresetTesterHero(preset.cls || 'melee', preset.lvl);
      if (save.chars.length >= MAX_CHAR_SLOTS) save.chars.pop();
      save.chars.unshift(th);
      hero = th;
      persist();
      toHub();
      return;
    }
    if (save.chars.length === 0) {
      save.chars.push(makePresetTesterHero('melee', 100));
      save.chars.push(makePresetTesterHero('ranger', 100));
      save.chars.push(makePresetTesterHero('mage', 100));
    }
    persist();
    title();
  }

  function exitSandbox() {
    if (sandboxActive) persist();
    sandboxActive = false;
    save = liveSave;
    normalizeSave(save);
    hero = null;
    P = null;
    title();
  }

  const sbUi: {
    tab: 'hero' | 'forge' | 'world' | 'cheats';
    forgeBase: string;
    forgeRar: number;
    forgeIlvl: number;
    forgeSock: number;
    forgePre: string;
    forgeSuf: string;
    uniqIdx: number;
    worldRegion: RegionId;
    worldDepth: number;
    bossKind: string;
    enemyType: string;
    enemyRarity: EnemyRarity;
    enemyAffix: string;
    secretKind: string;
    resetConfirm: boolean;
  } = {
    tab: 'hero',
    forgeBase: 'sword',
    forgeRar: 3,
    forgeIlvl: 50,
    forgeSock: -1,
    forgePre: '',
    forgeSuf: '',
    uniqIdx: 0,
    worldRegion: 'whisperwood',
    worldDepth: 5,
    bossKind: 'gate',
    enemyType: 'thorn_stalker',
    enemyRarity: 3,
    enemyAffix: '',
    secretKind: 'spite_echo',
    resetConfirm: false
  };

  function sandboxMenu() {
    if (!testerAuthorized || !sandboxActive || !hero) return;
    S.closable = true;
    ensureCharShape(hero);
    const s = stats();
    const top = menu.scrollTop;

    menu.innerHTML = '';
    menu.hidden = false;
    mouse = false;
    hideItemPopover();
    cancelOrReturnDrag();
    bagHandlers = null;

    menu.appendChild(renderGameNavBar('sandbox'));

    if (noticeMsg) {
      const nb = el('div', 'notice-bar');
      nb.textContent = noticeMsg;
      menu.appendChild(nb);
      noticeMsg = '';
    }

    const banner = el(
      'div',
      'sandbox-banner',
      `<div><b style="color:#7fe0ff">SANDBOX LAB</b> · <span class="dim">Isolated test save · Hero: <b>${hero.name}</b> (Lv ${formatHeroLevelHTML(hero.lvl, hero.prestige)} ${className(hero)}, ${S.mode === 'run' ? `Run D${S.depth}` : 'Hub'})</span></div>`
    );
    const bRow = el('div', 'sandbox-row');
    bRow.appendChild(btn('Resume', closeMenu));
    bRow.appendChild(btn('Open Bag / Web [I]', bagMenu));
    bRow.appendChild(btn('Prestige Web', () => openPrestigeWebModal(sandboxMenu)));
    bRow.appendChild(btn('Loot Filter', () => openLootFilterModal(sandboxMenu)));
    bRow.appendChild(btn('Altar of Spite', () => spiteMenu(sandboxMenu)));
    if (S.mode === 'run') bRow.appendChild(btn('Return to Hub', toHub));
    bRow.appendChild(btn('Exit to Campaign', exitSandbox));
    banner.appendChild(bRow);
    menu.appendChild(banner);

    const tabs = el('div', 'sandbox-tabs');
    (
      [
        ['hero', 'Hero & Stats'],
        ['forge', 'Item Forge'],
        ['world', 'World, Bosses & Foes'],
        ['cheats', 'Toggles & Utilities']
      ] as ['hero' | 'forge' | 'world' | 'cheats', string][]
    ).forEach(([tid, lbl]) => {
      tabs.appendChild(
        btn(sbUi.tab === tid ? `[${lbl}]` : lbl, () => {
          sbUi.tab = tid;
          sbUi.resetConfirm = false;
          sandboxMenu();
        })
      );
    });
    menu.appendChild(tabs);

    const refreshHero = (msg?: string) => {
      ensureCharShape(hero);
      ST = stats();
      if (P) P.hp = Math.min(ST.maxLife, P.hp);
      if (msg) noticeMsg = msg;
      persist();
      sandboxMenu();
    };

    if (sbUi.tab === 'hero') {
      const grid = el('div', 'sandbox-grid');

      const lvlBox = el('div', 'sandbox-box', '<h3>Level, Points & Trials</h3>');
      const setLvl = (lv: number) => {
        hero.lvl = clamp(Math.round(lv) || 1, 1, MAX_LEVEL);
        hero.xp = 0;
        refreshHero(`Level set to ${hero.lvl} (${hero.treePts} passive pts available).`);
      };
      const lPresets = el('div', 'sandbox-row');
      [1, 10, 25, 50, 75, 85, 100].forEach((lv) => {
        lPresets.appendChild(btn(`Lv ${lv}`, () => setLvl(lv)));
      });
      lvlBox.appendChild(lPresets);

      const lCustom = el('div', 'sandbox-row');
      lCustom.appendChild(el('label', null, 'Custom Lv:'));
      const lvIn = document.createElement('input');
      lvIn.type = 'number';
      lvIn.min = '1';
      lvIn.max = String(MAX_LEVEL);
      lvIn.value = String(hero.lvl);
      lvIn.style.width = '72px';
      lCustom.appendChild(lvIn);
      lCustom.appendChild(btn('Apply Lv', () => setLvl(Number(lvIn.value))));
      lCustom.appendChild(btn('+5 Bonus Pts', () => {
        hero.bonusPts = clamp((hero.bonusPts || 0) + 5, 0, MAX_BONUS_PTS);
        refreshHero(`Bonus Skill Points: ${hero.bonusPts}/${MAX_BONUS_PTS}.`);
      }));
      lCustom.appendChild(btn('Respec Web (Free)', () => {
        hero.tree = { [startNodeForClass(hero.cls)]: 1 };
        refreshHero('Passive Skill Web reset.');
      }));
      lvlBox.appendChild(lCustom);

      const clsRow = el('div', 'sandbox-row');
      clsRow.appendChild(el('label', null, 'Class:'));
      ['melee', 'ranger', 'mage', 'summoner'].forEach((cid) => {
        clsRow.appendChild(
          btn(hero.cls === cid ? `[${CLASSES[cid].name}]` : CLASSES[cid].name, () => {
            hero.cls = cid;
            hero.asc = null;
            hero.ascTree = {};
            hero.tree = { [startNodeForClass(cid)]: 1 };
            refreshHero(`Switched class to ${CLASSES[cid].name}.`);
          })
        );
      });
      lvlBox.appendChild(clsRow);

      const trRow = el('div', 'sandbox-row');
      trRow.appendChild(el('label', null, `Trials (${hero.trials || 0}/4):`));
      [0, 1, 2, 3, 4].forEach((tr) => {
        trRow.appendChild(
          btn(`${tr}`, () => {
            hero.trials = tr;
            if (tr === 0) {
              hero.asc = null;
              hero.ascTree = {};
            }
            refreshHero(`Ascendancy Trials set to ${tr}/4.`);
          })
        );
      });
      trRow.appendChild(
        btn('Clear Subclass', () => {
          hero.asc = null;
          hero.ascTree = {};
          refreshHero('Cleared Ascendancy subclass.');
        })
      );
      lvlBox.appendChild(trRow);
      grid.appendChild(lvlBox);

      const resBox = el('div', 'sandbox-box', '<h3>Resources, Spite & Skills</h3>');
      const r1 = el('div', 'sandbox-row');
      r1.appendChild(btn('+10,000 Gold', () => { hero.gold = (hero.gold || 0) + 10000; refreshHero('+10,000 Gold'); }));
      r1.appendChild(btn('+100 Shards', () => { hero.shards = (hero.shards || 0) + 100; refreshHero('+100 Shards'); }));
      r1.appendChild(btn('+20 All Currencies', () => {
        hero.craft.awake = (hero.craft.awake || 0) + 20;
        hero.craft.aug = (hero.craft.aug || 0) + 20;
        hero.craft.augGreater = (hero.craft.augGreater || 0) + 15;
        hero.craft.augExalted = (hero.craft.augExalted || 0) + 10;
        hero.craft.augMythic = (hero.craft.augMythic || 0) + 6;
        hero.craft.reforge = (hero.craft.reforge || 0) + 20;
        hero.craft.annul = (hero.craft.annul || 0) + 10;
        hero.craft.lock = (hero.craft.lock || 0) + 6;
        hero.craft.linker = (hero.craft.linker || 0) + 9;
        hero.craft.corrupt = (hero.craft.corrupt || 0) + 15;
        refreshHero('+All Tiered Augments, Annul, Lock Seals, Linker Prisms & Corruption Orbs');
      }));
      r1.appendChild(btn('+10 Prestige Pts', () => {
        hero.lvl = MAX_LEVEL;
        hero.campaignCleared = true;
        hero.prestige = (hero.prestige || 0) + 10;
        refreshHero(`Lv 100 (${hero.prestige}) — open Prestige Web to spend points!`);
      }));
      r1.appendChild(btn('+5 Astrolabes (T1–T10 + Flood)', () => {
        hero.campaignCleared = true;
        hero.astrolabes = hero.astrolabes || [];
        hero.astrolabes.push(makeAstrolabe(hero.lvl || 100, hero.prestige || 0, { forceUnique: 'u_ast_flood', tier: 10 }));
        [1, 3, 5, 8].forEach((t) => hero.astrolabes.push(makeAstrolabe(hero.lvl || 100, hero.prestige || 0, { tier: t })));
        refreshHero('Added 5 Astrolabes across Tiers 1, 3, 5, 8 & T10 Unique Flood!');
      }));
      r1.appendChild(btn('+5 All Runes', () => {
        Object.keys(RUNES).forEach((rk) => { hero.runes[rk] = (hero.runes[rk] || 0) + 5; });
        refreshHero('+5 of every Rune');
      }));
      resBox.appendChild(r1);

      const r2 = el('div', 'sandbox-row');
      r2.appendChild(btn('Refill Lives (Max)', () => {
        const spEff = aggregateSpiteEffects(save.spiteWeb || {});
        hero.maxLives = 3 + (spEff.startBonusLife || 0);
        hero.lives = hero.maxLives;
        refreshHero(`Lives restored to ${hero.lives}/${hero.maxLives}.`);
      }));
      r2.appendChild(btn('Max All Skills & Supports', () => {
        hero.skills = hero.skills || {};
        hero.supports = hero.supports || {};
        hero.essenceSupports = hero.essenceSupports || {};
        SKILL_IDS.forEach((sid) => { hero.skills[sid] = 5; });
        SUPPORT_IDS.forEach((supId) => { hero.supports[supId] = 5; });
        ESSENCE_SUPPORT_IDS.forEach((eid) => { hero.essenceSupports[eid] = 5; });
        refreshHero(`Unlocked all ${SKILL_IDS.length} Skills, ${SUPPORT_IDS.length} Skill Supports & ${ESSENCE_SUPPORT_IDS.length} Essence Supports at Rank 5.`);
      }));
      r2.appendChild(btn('Equip Scaled Rare Kit', () => {
        equipScaledRareKit(hero, hero.lvl);
        refreshHero(`Equipped full Lv ${hero.lvl} Rare kit + 5 Flasks.`);
      }));
      resBox.appendChild(r2);

      const r3 = el('div', 'sandbox-row');
      r3.appendChild(btn('+1,000 Spite', () => {
        save.spite = (save.spite || 0) + 1000;
        refreshHero(`Sandbox Spite: ${save.spite}`);
      }));
      r3.appendChild(btn('Unlock All Spite Web', () => {
        SPITE_WEB.nodes.forEach((n) => { save.spiteWeb[n.id] = 1; });
        const spEff = aggregateSpiteEffects(save.spiteWeb);
        hero.maxLives = 3 + (spEff.startBonusLife || 0);
        hero.lives = Math.max(hero.lives || 0, hero.maxLives);
        refreshHero('All Spite Web nodes unlocked in Sandbox!');
      }));
      r3.appendChild(btn('Reset Spite Web', () => {
        save.spiteWeb = { spite_core: 1 };
        save.spite = 5000;
        refreshHero('Sandbox Spite Web reset (5,000 Spite ready).');
      }));
      r3.appendChild(btn('Trigger Draft (4)', () => {
        openDraftModal('Sandbox Draft · Pick a Synergy Boon or Cursed Decree', 4);
      }));
      r3.appendChild(btn('Clear Boons', () => {
        hero.boons = {};
        refreshHero('Cleared all Draft Boons & Cursed Decrees.');
      }));
      r3.appendChild(btn('+1 All Pinnacle Keys', () => {
        ensureCharShape(hero);
        PINNACLE_KEY_IDS.forEach((kid) => {
          hero.pinnacleKeys[kid] = (hero.pinnacleKeys[kid] || 0) + 1;
        });
        refreshHero('Added +1 of every Pinnacle Boss Key!');
      }));
      resBox.appendChild(r3);
      grid.appendChild(resBox);

      const main = hero.gear.main;
      const ws = main ? weaponStats(main)! : { phys: 5, elem: 0, cd: 0.4, baseCrit: 5, crit: 5, wCritPct: 0, wCritFlat: 0, critDmg: 0 };
      const critBox = el('div', 'sandbox-box', '<h3>Live Combat, Crit & Resistances</h3>');
      critBox.innerHTML +=
        `<div class="sandbox-stat-line"><span>Weapon Base Crit</span><b>${Number((ws.baseCrit || 5).toFixed(2))}%</b></div>` +
        `<div class="sandbox-stat-line"><span>Local Weapon % Crit</span><b>+${ws.wCritPct || 0}% -> ${Number((ws.crit || 5).toFixed(2))}%</b></div>` +
        `<div class="sandbox-stat-line"><span>Final Effective Crit</span><b class="r3">${Number(s.crit.toFixed(2))}% (Mult +${Math.round(s.critDmg)}%)</b></div>` +
        `<div class="sandbox-stat-line"><span>Total Hit Damage</span><b>${Math.round(s.damage)} (${Math.round(s.physDamage)} phys / ${Math.round(s.elemDamage)} elem)</b></div>` +
        `<div class="sandbox-stat-line"><span>Attack Rate / Move</span><b>${(1 / s.cd).toFixed(2)}/s · +${Math.round(s.move)}% Move</b></div>` +
        `<div class="sandbox-stat-line"><span>Defense / Regen</span><b>${s.maxLife} HP · ${s.armor} Armor · ${Math.round(s.dmgReduce)}% DR · ${s.regen.toFixed(1)}/s</b></div>` +
        `<div class="sandbox-stat-line"><span>Resistances (Max 75%)</span><b>F ${s.resFire}% · C ${s.resCold}% · L ${s.resLight}% · V ${s.resVoid}% · Ch ${s.resChaos}%</b></div>`;
      grid.appendChild(critBox);
      menu.appendChild(grid);
    } else if (sbUi.tab === 'forge') {
      const grid = el('div', 'sandbox-grid');
      const fBox = el('div', 'sandbox-box', '<h3>Custom Item Generator</h3>');

      const baseRow = el('div', 'sandbox-row');
      baseRow.appendChild(el('label', null, 'Base:'));
      const baseSel = document.createElement('select');
      Object.keys(BASES).forEach((bk) => {
        const opt = document.createElement('option');
        opt.value = bk;
        opt.textContent = `${BASES[bk].name} (${BASES[bk].slot})`;
        if (bk === sbUi.forgeBase) opt.selected = true;
        baseSel.appendChild(opt);
      });
      baseSel.onchange = () => {
        sbUi.forgeBase = baseSel.value;
        sbUi.forgePre = '';
        sbUi.forgeSuf = '';
        sandboxMenu();
      };
      baseRow.appendChild(baseSel);

      baseRow.appendChild(el('label', null, 'Rarity:'));
      const rarSel = document.createElement('select');
      ['Common (0)', 'Uncommon (1)', 'Magic (2)', 'Rare (3)'].forEach((rl, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = rl;
        if (idx === sbUi.forgeRar) opt.selected = true;
        rarSel.appendChild(opt);
      });
      rarSel.onchange = () => { sbUi.forgeRar = Number(rarSel.value); };
      baseRow.appendChild(rarSel);
      fBox.appendChild(baseRow);

      const lvlRow = el('div', 'sandbox-row');
      lvlRow.appendChild(el('label', null, 'iLvl (1-100):'));
      const ilvlIn = document.createElement('input');
      ilvlIn.type = 'number';
      ilvlIn.min = '1';
      ilvlIn.max = '100';
      ilvlIn.value = String(sbUi.forgeIlvl);
      ilvlIn.style.width = '68px';
      ilvlIn.onchange = () => { sbUi.forgeIlvl = clamp(Number(ilvlIn.value) || 1, 1, 100); };
      lvlRow.appendChild(ilvlIn);
      [1, 25, 40, 50, 75, 100].forEach((iv) => {
        lvlRow.appendChild(btn(`${iv}`, () => { sbUi.forgeIlvl = iv; sandboxMenu(); }));
      });
      fBox.appendChild(lvlRow);

      const sockRow = el('div', 'sandbox-row');
      sockRow.appendChild(el('label', null, 'Sockets:'));
      const maxS = BASES[sbUi.forgeBase]?.sock || 0;
      const skSel = document.createElement('select');
      const aOpt = document.createElement('option');
      aOpt.value = '-1';
      aOpt.textContent = 'Auto';
      if (sbUi.forgeSock < 0) aOpt.selected = true;
      skSel.appendChild(aOpt);
      for (let si = 0; si <= maxS; si++) {
        const o = document.createElement('option');
        o.value = String(si);
        o.textContent = String(si);
        if (sbUi.forgeSock === si) o.selected = true;
        skSel.appendChild(o);
      }
      skSel.onchange = () => { sbUi.forgeSock = Number(skSel.value); };
      sockRow.appendChild(skSel);
      fBox.appendChild(sockRow);

      const pools = poolsForBase(sbUi.forgeBase);
      const modRow = el('div', 'sandbox-row');
      modRow.appendChild(el('label', null, 'Prefix:'));
      const preSel = document.createElement('select');
      const preNone = document.createElement('option');
      preNone.value = '';
      preNone.textContent = 'Random';
      preSel.appendChild(preNone);
      Object.keys(pools[0]).forEach((mk) => {
        const o = document.createElement('option');
        o.value = mk;
        o.textContent = `${pools[0][mk][0]} (${mk}${pools[0][mk][7] ? ` T${pools[0][mk][7]}+` : ''})`;
        if (mk === sbUi.forgePre) o.selected = true;
        preSel.appendChild(o);
      });
      preSel.onchange = () => { sbUi.forgePre = preSel.value; };
      modRow.appendChild(preSel);

      modRow.appendChild(el('label', null, 'Suffix:'));
      const sufSel = document.createElement('select');
      const sufNone = document.createElement('option');
      sufNone.value = '';
      sufNone.textContent = 'Random';
      sufSel.appendChild(sufNone);
      Object.keys(pools[1]).forEach((mk) => {
        const o = document.createElement('option');
        o.value = mk;
        o.textContent = `${pools[1][mk][0]} (${mk})`;
        if (mk === sbUi.forgeSuf) o.selected = true;
        sufSel.appendChild(o);
      });
      sufSel.onchange = () => { sbUi.forgeSuf = sufSel.value; };
      modRow.appendChild(sufSel);
      fBox.appendChild(modRow);

      const buildCustomItem = () => {
        const ilvl = clamp(Number(ilvlIn.value) || sbUi.forgeIlvl, 1, 100);
        sbUi.forgeIlvl = ilvl;
        const forcedMods: { key: string; isPre: boolean; tier: number }[] = [];
        if (sbUi.forgePre) forcedMods.push({ key: sbUi.forgePre, isPre: true, tier: Math.max(pools[0][sbUi.forgePre]?.[7] || 1, maxTierForIlvl(ilvl)) });
        if (sbUi.forgeSuf) forcedMods.push({ key: sbUi.forgeSuf, isPre: false, tier: Math.max(pools[1][sbUi.forgeSuf]?.[7] || 1, maxTierForIlvl(ilvl)) });
        const dApprox = Math.max(1, Math.round((ilvl - 1) / 5) + 1);
        return makeItem(dApprox, {
          base: sbUi.forgeBase,
          rarity: sbUi.forgeRar,
          ilvl,
          sock: sbUi.forgeSock >= 0 ? sbUi.forgeSock : undefined,
          forcedMods: forcedMods.length ? forcedMods : undefined
        });
      };

      const actRow = el('div', 'sandbox-row');
      actRow.appendChild(btn('Spawn to Bag', () => {
        const it = buildCustomItem();
        placeOrDrop(it);
        refreshHero(`Forged ${it.name} (iLvl ${it.ilvl}).`);
      }));
      actRow.appendChild(btn('Drop at Feet', () => {
        const it = buildCustomItem();
        dropOnFloor(it, P.x, P.y);
        refreshHero(`Dropped ${it.name} on ground.`);
      }));
      actRow.appendChild(btn('Clear Bag', () => {
        hero.bag = [];
        refreshHero('Bag cleared.');
      }));
      fBox.appendChild(actRow);
      grid.appendChild(fBox);

      const uBox = el('div', 'sandbox-box', '<h3>Unique Catalog Spawner</h3>');
      const uRow = el('div', 'sandbox-row');
      const uSel = document.createElement('select');
      UNIQUES.forEach((u, idx) => {
        const o = document.createElement('option');
        o.value = String(idx);
        o.textContent = `${u.name} (${BASES[u.base].name} · Lv ${u.req})`;
        if (idx === sbUi.uniqIdx) o.selected = true;
        uSel.appendChild(o);
      });
      uSel.onchange = () => { sbUi.uniqIdx = Number(uSel.value); sandboxMenu(); };
      uRow.appendChild(uSel);
      uBox.appendChild(uRow);
      const curU = UNIQUES[sbUi.uniqIdx] || UNIQUES[0];
      uBox.appendChild(el('p', 'r4', `<small>${curU.text}</small>`));
      const uAct = el('div', 'sandbox-row');
      uAct.appendChild(btn('Spawn Unique to Bag', () => {
        const it = makeItem(1, { rarity: 4, unique: curU });
        placeOrDrop(it);
        refreshHero(`Spawned ${it.name}.`);
      }));
      uAct.appendChild(btn('Drop Unique at Feet', () => {
        const it = makeItem(1, { rarity: 4, unique: curU });
        dropOnFloor(it, P.x, P.y);
        refreshHero(`Dropped ${it.name}.`);
      }));
      uAct.appendChild(btn('Random Unique', () => {
        const uq = pick(UNIQUES);
        const it = makeItem(1, { rarity: 4, unique: uq });
        placeOrDrop(it);
        refreshHero(`Spawned ${it.name}.`);
      }));
      uBox.appendChild(uAct);
      grid.appendChild(uBox);

      // Endgame Spawner: 8-Slot Set Pieces, 6-Color Base & Prismatic Shards, and Pinnacle-Exclusive Weapons
      const egBox = el('div', 'sandbox-box', '<h3>Endgame Set Pieces, Shards & Pinnacle Uniques</h3>');
      const setRow = el('div', 'sandbox-row');
      const setSel = document.createElement('select');
      SET_IDS.forEach((sid) => {
        const o = document.createElement('option');
        o.value = sid;
        o.textContent = ITEM_SETS[sid].name;
        setSel.appendChild(o);
      });
      const slotSel = document.createElement('select');
      SET_SLOTS.forEach((sl) => {
        const o = document.createElement('option');
        o.value = sl.id;
        o.textContent = sl.label;
        slotSel.appendChild(o);
      });
      setRow.appendChild(setSel);
      setRow.appendChild(slotSel);
      setRow.appendChild(
        btn('Add Set Piece', () => {
          hero.campaignCleared = true;
          hero.setBag = hero.setBag || [];
          const sp = makeSetPiece(setSel.value as SetId, slotSel.value as SetSlotId, 100);
          hero.setBag.push(sp);
          refreshHero(`Added ${sp.name} to Set Bag.`);
        })
      );
      setRow.appendChild(
        btn('Full 8pc Set', () => {
          hero.campaignCleared = true;
          hero.setBag = hero.setBag || [];
          SET_SLOTS.forEach((sl) => {
            hero.setBag.push(makeSetPiece(setSel.value as SetId, sl.id, 100));
          });
          refreshHero(`Added all 8 pieces of ${ITEM_SETS[setSel.value as SetId].name} to Set Bag.`);
        })
      );
      egBox.appendChild(setRow);

      const shRow = el('div', 'sandbox-row');
      const shSel = document.createElement('select');
      SHARD_COLOR_ORDER.forEach((sc) => {
        const o = document.createElement('option');
        o.value = sc;
        o.textContent = `${SHARD_COLORS[sc].name} (${SHARD_COLORS[sc].title})`;
        shSel.appendChild(o);
      });
      shRow.appendChild(shSel);
      shRow.appendChild(
        btn('Add Base Shard (1-15%)', () => {
          hero.campaignCleared = true;
          hero.colorShards = hero.colorShards || [];
          const sh = rollColorShard(shSel.value as ShardColor, false);
          hero.colorShards.push(sh);
          refreshHero(`Added ${sh.name} (+${sh.val}${sh.statLabel}).`);
        })
      );
      shRow.appendChild(
        btn('Add Prismatic Shard (15-30%)', () => {
          hero.campaignCleared = true;
          hero.colorShards = hero.colorShards || [];
          const sh = rollColorShard(shSel.value as ShardColor, true);
          hero.colorShards.push(sh);
          refreshHero(`Added ${sh.name} (+${sh.val}${sh.statLabel}).`);
        })
      );
      egBox.appendChild(shRow);

      const puRow = el('div', 'sandbox-row');
      const puSel = document.createElement('select');
      PINNACLE_UNIQUES.forEach((pu, idx) => {
        const o = document.createElement('option');
        o.value = String(idx);
        o.textContent = `${pu.name} (${BASES[pu.base].name})`;
        puSel.appendChild(o);
      });
      puRow.appendChild(puSel);
      puRow.appendChild(
        btn('Spawn Pinnacle Weapon', () => {
          const pu = PINNACLE_UNIQUES[Number(puSel.value)] || PINNACLE_UNIQUES[0];
          const it = makeItem(25, { rarity: 4, unique: pu });
          placeOrDrop(it);
          refreshHero(`Spawned Pinnacle Unique ${it.name}.`);
        })
      );
      egBox.appendChild(puRow);
      grid.appendChild(egBox);
      menu.appendChild(grid);
    } else if (sbUi.tab === 'world') {
      const grid = el('div', 'sandbox-grid');
      const wBox = el('div', 'sandbox-box', '<h3>Region, Depth & Boss Launcher</h3>');

      const wRow = el('div', 'sandbox-row');
      wRow.appendChild(el('label', null, 'Region:'));
      const rSel = document.createElement('select');
      REGION_ORDER.forEach((rid) => {
        const o = document.createElement('option');
        o.value = rid;
        o.textContent = `${REGIONS[rid].name} (Lv ${REGIONS[rid].minLvl}+)`;
        if (rid === sbUi.worldRegion) o.selected = true;
        rSel.appendChild(o);
      });
      rSel.onchange = () => { sbUi.worldRegion = rSel.value as RegionId; };
      wRow.appendChild(rSel);

      wRow.appendChild(el('label', null, 'Depth:'));
      const dIn = document.createElement('input');
      dIn.type = 'number';
      dIn.min = '1';
      dIn.max = '40';
      dIn.value = String(sbUi.worldDepth);
      dIn.style.width = '64px';
      dIn.onchange = () => { sbUi.worldDepth = clamp(Number(dIn.value) || 1, 1, 40); };
      wRow.appendChild(dIn);
      wBox.appendChild(wRow);

      const dQuick = el('div', 'sandbox-row');
      [1, 3, 6, 11, 16, 20].forEach((dv) => {
        dQuick.appendChild(btn(`D${dv} (Lv${areaLevel(dv)})`, () => { sbUi.worldDepth = dv; sandboxMenu(); }));
      });
      wBox.appendChild(dQuick);

      const launchRow = el('div', 'sandbox-row');
      launchRow.appendChild(btn('Enter Exploration Room', () => {
        sbUi.worldDepth = clamp(Number(dIn.value) || sbUi.worldDepth, 1, 40);
        startRun(sbUi.worldDepth, 0, sbUi.worldRegion);
      }));
      if (S.mode === 'run') launchRow.appendChild(btn('Return to Hub', toHub));
      wBox.appendChild(launchRow);

      const bRow = el('div', 'sandbox-row');
      bRow.appendChild(el('label', null, 'Boss:'));
      const bSel = document.createElement('select');
      Object.keys(BOSSES).forEach((bk) => {
        const o = document.createElement('option');
        o.value = bk;
        o.textContent = BOSSES[bk].name;
        if (bk === sbUi.bossKind) o.selected = true;
        bSel.appendChild(o);
      });
      bSel.onchange = () => { sbUi.bossKind = bSel.value; };
      bRow.appendChild(bSel);
      bRow.appendChild(btn('Fight Boss', () => {
        sbUi.worldDepth = clamp(Number(dIn.value) || sbUi.worldDepth, 1, 40);
        startRun(sbUi.worldDepth, 0, sbUi.worldRegion, sbUi.bossKind);
      }));
      wBox.appendChild(bRow);

      const sbRow = el('div', 'sandbox-row');
      sbRow.appendChild(el('label', null, 'Secret Boss:'));
      const sbSel = document.createElement('select');
      SECRET_BOSSES.forEach((sb) => {
        const o = document.createElement('option');
        o.value = sb.id;
        o.textContent = `${sb.name} (${REGIONS[sb.region].name} · +${sb.bonusPts} Pts)`;
        sbSel.appendChild(o);
      });
      sbRow.appendChild(sbSel);
      sbRow.appendChild(btn('Fight Secret Boss', () => startSecretBoss(sbSel.value)));
      wBox.appendChild(sbRow);

      const pbRow = el('div', 'sandbox-row');
      pbRow.appendChild(el('label', null, 'Pinnacle Boss:'));
      const pbSel = document.createElement('select');
      PINNACLE_BOSSES.forEach((pb) => {
        const o = document.createElement('option');
        o.value = pb.id;
        o.textContent = `${pb.name} (Lv ${pb.areaLvl} · ${Math.round(pb.uniqueDropChance * 1000) / 10}% Unique)`;
        pbSel.appendChild(o);
      });
      pbRow.appendChild(pbSel);
      pbRow.appendChild(btn('Key Seal Altar', () => openPinnacleKeyAltar(pbSel.value, sandboxMenu)));
      pbRow.appendChild(btn('Direct Fight', () => startPinnacleBoss(pbSel.value)));
      wBox.appendChild(pbRow);

      const endRow = el('div', 'sandbox-row');
      endRow.appendChild(el('label', null, 'Endless Spire Floor:'));
      const efIn = document.createElement('input');
      efIn.type = 'number';
      efIn.min = '1';
      efIn.max = '999';
      efIn.value = String(Math.max(1, hero.bestEndlessFloor || 1));
      efIn.style.width = '64px';
      endRow.appendChild(efIn);
      endRow.appendChild(btn('Launch Endless Floor', () => startEndlessSpire(Number(efIn.value) || 1)));
      endRow.appendChild(btn('Spire Boss (F5)', () => startEndlessSpire(5)));
      wBox.appendChild(endRow);

      const trRow = el('div', 'sandbox-row');
      trRow.appendChild(el('label', null, 'Trials:'));
      TRIAL_CONFIGS.forEach((tr) => {
        trRow.appendChild(btn(`Rite ${tr.tier}`, () => startRun(Math.max(1, Math.round(tr.reqLvl / 5) + 1), tr.tier)));
      });
      wBox.appendChild(trRow);
      grid.appendChild(wBox);

      const fBox = el('div', 'sandbox-box', '<h3>Room & Enemy Spawner</h3>');
      if (S.mode !== 'run') {
        fBox.appendChild(el('p', 'dim', 'Enter a room or boss arena to spawn enemies, chests, secrets, or test fog-of-war controls.'));
      } else {
        const eRow = el('div', 'sandbox-row');
        const eSel = document.createElement('select');
        Object.keys(ENEMY_TYPES).forEach((ek) => {
          const o = document.createElement('option');
          o.value = ek;
          o.textContent = ENEMY_TYPES[ek].name;
          if (ek === sbUi.enemyType) o.selected = true;
          eSel.appendChild(o);
        });
        eSel.onchange = () => { sbUi.enemyType = eSel.value; };
        eRow.appendChild(eSel);

        const erSel = document.createElement('select');
        ([0, 1, 2, 3] as EnemyRarity[]).forEach((rr) => {
          const o = document.createElement('option');
          o.value = String(rr);
          o.textContent = ENEMY_RARITY_META[rr].name;
          if (rr === sbUi.enemyRarity) o.selected = true;
          erSel.appendChild(o);
        });
        erSel.onchange = () => { sbUi.enemyRarity = Number(erSel.value) as EnemyRarity; };
        eRow.appendChild(erSel);

        const afSel = document.createElement('select');
        const afAny = document.createElement('option');
        afAny.value = '';
        afAny.textContent = 'Affix: Auto';
        afSel.appendChild(afAny);
        Object.keys(ENEMY_AFFIXES).forEach((ak) => {
          const o = document.createElement('option');
          o.value = ak;
          o.textContent = ENEMY_AFFIXES[ak].label;
          if (ak === sbUi.enemyAffix) o.selected = true;
          afSel.appendChild(o);
        });
        afSel.onchange = () => { sbUi.enemyAffix = afSel.value; };
        eRow.appendChild(afSel);
        fBox.appendChild(eRow);

        const spRow = el('div', 'sandbox-row');
        spRow.appendChild(btn('Spawn Enemy Nearby', () => {
          const sx = clamp(P.x + (P.face >= 0 ? 95 : -95), 32, WW - 32);
          spawnFoe(sbUi.enemyType, { x: sx, y: P.y }, sbUi.enemyRarity, sbUi.enemyAffix ? [sbUi.enemyAffix] : undefined);
          closeMenu();
        }));
        spRow.appendChild(btn('Spawn Pack (x3)', () => {
          for (let i = 0; i < 3; i++) {
            const sx = clamp(P.x + (i - 1) * 55 + 80, 32, WW - 32);
            spawnFoe(sbUi.enemyType, { x: sx, y: P.y }, sbUi.enemyRarity, sbUi.enemyAffix ? [sbUi.enemyAffix] : undefined);
          }
          closeMenu();
        }));
        fBox.appendChild(spRow);

        const objRow = el('div', 'sandbox-row');
        objRow.appendChild(btn('Spawn Chest', () => {
          S.chests = S.chests || [];
          S.chests.push({ x: clamp(P.x + 38, 30, WW - 30), y: P.y, opened: false, kind: 'mid', discovered: true });
          closeMenu();
        }));
        const scSel = document.createElement('select');
        ['reliquary', 'shrine', 'spite_echo', 'vault'].forEach((sk) => {
          const o = document.createElement('option');
          o.value = sk;
          o.textContent = sk;
          if (sk === sbUi.secretKind) o.selected = true;
          scSel.appendChild(o);
        });
        scSel.onchange = () => { sbUi.secretKind = scSel.value; };
        objRow.appendChild(scSel);
        objRow.appendChild(btn('Spawn Secret', () => {
          S.secrets = S.secrets || [];
          S.secrets.push({ x: clamp(P.x - 38, 30, WW - 30), y: P.y, kind: sbUi.secretKind, opened: false, discovered: true });
          closeMenu();
        }));
        fBox.appendChild(objRow);

        const rmRow = el('div', 'sandbox-row');
        rmRow.appendChild(btn('Reveal Full Fog & Map', () => {
          if (S.fog) S.fog = new Array(FOG_COLS * FOG_ROWS).fill(true);
          PLATS.forEach((p) => { p.discovered = true; });
          (S.chests || []).forEach((ch: any) => { ch.discovered = true; });
          (S.secrets || []).forEach((sc: any) => { sc.discovered = true; });
          (S.exits || []).forEach((ex: any) => { ex.discovered = true; });
          if (S.trialAltar) S.trialAltar.discovered = true;
          closeMenu();
        }));
        rmRow.appendChild(btn('Kill All Foes', () => {
          foes.slice().forEach((fe) => {
            if (!fe.dead && fe.type !== 'dummy') {
              fe.hp = 0;
              kill(fe);
            }
          });
          foes = foes.filter((fe) => !fe.dead);
          closeMenu();
        }));
        rmRow.appendChild(btn('Open Room Exits', () => {
          S.kills = S.need;
          S.door = true;
          closeMenu();
        }));
        fBox.appendChild(rmRow);
      }
      grid.appendChild(fBox);
      menu.appendChild(grid);
    } else {
      const grid = el('div', 'sandbox-grid');
      const fl = sbFlags();
      const tBox = el('div', 'sandbox-box', '<h3>Gameplay & Debug Toggles</h3>');
      (
        [
          ['godMode', 'God Mode (Invincible)', 'Ignore enemy & hazard damage'],
          ['oneHitKill', 'One-Hit Kill', 'Instantly defeat any non-dummy foe'],
          ['noCooldowns', 'No Cooldowns', 'Skills & Dodge have 0s cooldown'],
          ['infiniteFlasks', 'Infinite Flasks', 'Flasks consume 0 charges'],
          ['showHitboxes', 'Show Hitboxes & Coords', 'Render bounding boxes, aim ray & (x,y)']
        ] as [keyof typeof fl, string, string][]
      ).forEach(([fk, lbl, desc]) => {
        const row = el('div', 'sandbox-row');
        row.appendChild(
          btn(`${fl[fk] ? '[ON] ' : '[OFF] '}${lbl}`, () => {
            sandboxSave.flags[fk] = !sandboxSave.flags[fk];
            refreshHero(`${lbl}: ${sandboxSave.flags[fk] ? 'ON' : 'OFF'}`);
          })
        );
        row.appendChild(el('span', 'dim', `<small>${desc}</small>`));
        tBox.appendChild(row);
      });
      grid.appendChild(tBox);

      const uBox = el('div', 'sandbox-box', '<h3>Quick Actions & Save Reset</h3>');
      const u1 = el('div', 'sandbox-row');
      u1.appendChild(btn('Full Heal & Refill Flasks', () => {
        if (P) P.hp = ST.maxLife;
        refillFlasks();
        refreshHero('HP and Flasks refilled.');
      }));
      u1.appendChild(btn('Reset Cooldowns & Buffs', () => {
        if (P) {
          P.skillCds = [0, 0, 0];
          P.rollCd = 0;
          P.chillT = 0;
        }
        refreshHero('Cooldowns and chill cleared.');
      }));
      uBox.appendChild(u1);

      const u2 = el('div', 'sandbox-row');
      if (!sbUi.resetConfirm) {
        u2.appendChild(btn('Reset Sandbox Save...', () => { sbUi.resetConfirm = true; sandboxMenu(); }));
      } else {
        u2.appendChild(btn('Confirm Wipe Sandbox Save', () => {
          sandboxSave = makeDefaultSandboxSave();
          save = sandboxSave;
          sbUi.resetConfirm = false;
          const th = makePresetTesterHero('melee', 50);
          save.chars.push(th);
          hero = th;
          persist();
          noticeMsg = 'Sandbox save reset to fresh Lv 50 tester + 5,000 Spite.';
          toHub();
        }));
        u2.appendChild(btn('Cancel', () => { sbUi.resetConfirm = false; sandboxMenu(); }));
      }
      uBox.appendChild(u2);
      grid.appendChild(uBox);
      menu.appendChild(grid);
    }

    menu.scrollTop = top;
  }

  function title(retireConfirm?: any) {
    S = { mode: 'title' };
    hero = null;
    P = null;
    save.spiteWeb = save.spiteWeb || { spite_core: 1 };
    save.spiteWeb.spite_core = 1;
    const canCreate = save.chars.length < MAX_CHAR_SLOTS;
    const vowMeta = save.vow && VOWS[save.vow as VowId] ? VOWS[save.vow as VowId] : null;
    show(
      `<h1>${sandboxActive ? 'The Seven Rains · Sandbox Lab' : 'Gear and Grave · The Seven Rains'}</h1>` +
        (sandboxActive
          ? `<div class="sandbox-banner"><div><b style="color:#7fe0ff">SANDBOX SAVE ACTIVE</b> · <span class="dim">Your campaign save is untouched. Launch a pre-built tester or press <b>[T]</b> anytime for the Sandbox Console.</span></div></div>`
          : `<p>The sky is a built Cistern, and it is emptying. From beneath <b>Dry Harbor's</b> patchwork canvas awning, your <b>Gleaners</b> venture into the seven Residue lands. Each Gleaner holds <b>3 Lives</b>—when they fall, their Grave Value feeds <b class="spite-tag">Spite</b> while Dry Harbor's world state, Awning, and Vow endure across every slot.</p>`) +
        `<p class="dim">Gleaners: <b>${save.chars.length}/${MAX_CHAR_SLOTS}</b> · <b class="spite-tag">Spite: ${save.spite || 0}</b> · Awning Tier <b>${save.awningTier || 1}/3</b> · ${save.overflowUnlocked ? `<b style="color:#9be0ff">The Overflow</b>${vowMeta ? ` · Vow: <b style="color:${vowMeta.color}">${vowMeta.shortName}</b>` : ''}` : `Act ${Math.min(7, save.storyAct || 1)}/7`} · Best depth: ${save.best} · Fallen: ${save.fallen || 0}${canSave ? '' : ' · Saving blocked'}</p>`
    );

    const topAct = el('div');
    const newBtn = btn(canCreate ? `+ New Character (${save.chars.length}/${MAX_CHAR_SLOTS})` : `Slots Full (${MAX_CHAR_SLOTS}/${MAX_CHAR_SLOTS})`, () => classMenu());
    if (!canCreate) newBtn.disabled = true;
    topAct.appendChild(newBtn);
    topAct.appendChild(btn(`Altar of Spite (${save.spite || 0} Spite)`, () => spiteMenu(title)));
    topAct.appendChild(btn('Settings', () => settingsMenu(() => title())));
    if (!sandboxActive) {
      if (testerAuthorized) {
        topAct.appendChild(btn('Sandbox Lab (Testing)', () => enterSandbox()));
        topAct.appendChild(btn('Lock Tester Mode', lockTesterAccess));
      }
    } else {
      topAct.appendChild(btn('Back to Campaign Save', exitSandbox));
      if (liveSave.chars && liveSave.chars.length) {
        topAct.appendChild(btn(`Clone Campaign Hero (${liveSave.chars[0].name})`, () => {
          const clone = JSON.parse(JSON.stringify(liveSave.chars[0]));
          clone.name = cleanName('SB-' + clone.name) || 'SB-Hero';
          if (save.chars.length >= MAX_CHAR_SLOTS) save.chars.pop();
          save.chars.unshift(clone);
          hero = clone;
          persist();
          toHub();
        }));
      }
    }
    menu.appendChild(topAct);

    // Hidden trigger for authorized testers: tap/click the title heading 5 times rapidly
    const titleHeading = menu.querySelector('h1');
    if (titleHeading && !testerAuthorized) {
      let secretTaps = 0;
      let lastTapAt = 0;
      titleHeading.addEventListener('click', () => {
        const now = Date.now();
        if (now - lastTapAt > 1400) secretTaps = 0;
        lastTapAt = now;
        secretTaps += 1;
        if (secretTaps >= 5) {
          secretTaps = 0;
          openTesterUnlockModal();
        }
      });
    }

    // Quick Class Testers Panel (one complete pre-built character per class!)
    if (sandboxActive) {
      const qtWrap = el('div', 'quick-testers-box');
      const qtTop = el('div', 'quick-testers-head');
      qtTop.innerHTML =
        '<div><b>Class Quick Testers</b> · <span class="dim">Pre-built with connected Skill Web points, Ascendancy, weapon-matched Skill Gems & linked Support Gems (Lv 100 includes Set Pieces & Shards)</span></div>';
      const lvlRow = el('div', 'cust-row');
      ([25, 50, 100] as (25 | 50 | 100)[]).forEach((lv) => {
        const lb = btn(`Lv ${lv}`, () => {
          sandboxTesterLvl = lv;
          title();
        });
        if (sandboxTesterLvl === lv) lb.className = 'active-opt';
        lvlRow.appendChild(lb);
      });
      qtTop.appendChild(lvlRow);
      qtWrap.appendChild(qtTop);

      const qtGrid = el('div', 'quick-testers-grid');
      (['melee', 'ranger', 'mage', 'summoner'] as ('melee' | 'ranger' | 'mage' | 'summoner')[]).forEach((cid) => {
        const bdef = CLASS_TESTER_BUILDS[cid];
        const card = el(
          'div',
          'quick-tester-card',
          `<b>${bdef.title}</b>` +
            `<small class="dim">${bdef.archetype} · ${ASCENDANCIES[bdef.ascId]?.name || 'Ascendancy'}</small>` +
            `<div class="dim" style="font-size:11px;margin:4px 0 6px">Skills: ${bdef.skills
              .map((sk) => {
                const pickId = SKILLS[sk.id] && SKILLS[sk.id].req <= sandboxTesterLvl ? sk.id : sk.fallbackId;
                return SKILLS[pickId]?.name || pickId;
              })
              .join(' / ')}</div>`
        );
        card.appendChild(
          btn(`Launch ${CLASSES[cid].name} (Lv ${sandboxTesterLvl})`, () => enterSandbox({ cls: cid, lvl: sandboxTesterLvl }))
        );
        qtGrid.appendChild(card);
      });
      qtWrap.appendChild(qtGrid);
      menu.appendChild(qtWrap);
    }

    if (save.chars.length) {
      const grid = el('div', 'char-grid');
      save.chars.forEach((c: any) => {
        ensureCharShape(c);
        const sVal = charSpiteValue(c);
        const rName = RACES[(c.race as RaceId) || 'human']?.name || 'Human';
        const hearts = '♥'.repeat(c.lives) + '♡'.repeat(Math.max(0, c.maxLives - c.lives));
        const card = el('div', 'char-card char-card-with-preview');
        const bodyRow = el('div', 'char-card-body-row');
        const prevCv = document.createElement('canvas');
        prevCv.width = 64;
        prevCv.height = 72;
        prevCv.className = 'char-preview-canvas';
        drawHeroPreviewCanvas(prevCv, (c.race as RaceId) || 'human', c.cls || 'melee', c.appearance, c.gear, 0);
        bodyRow.appendChild(prevCv);
        const infoDiv = el(
          'div',
          'char-card-info',
          `<b>${c.name}</b> <small class="dim">Lv ${formatHeroLevelHTML(c.lvl, c.prestige)} ${rName} ${className(c)} · Deep ${c.deep || 1}</small>` +
            `<div style="margin-top:4px"><span class="lives-pips">${hearts}</span> (${c.lives}/${c.maxLives} Lives)</div>` +
            `<div class="spite-tag" style="font-size:11px;margin-top:2px">Grave Value: <b>+${sVal} Spite</b></div>`
        );
        bodyRow.appendChild(infoDiv);
        card.appendChild(bodyRow);
        const row = el('div', 'char-card-actions');
        row.appendChild(
          btn('Play', () => {
            hero = c;
            toHub();
          })
        );
        const coopBtn = btn('Co-op', () => {
          hero = c;
          toHub();
          openMultiplayerModal();
        });
        coopBtn.title = 'Enter Dry Harbor and open Multiplayer Co-op Setup';
        row.appendChild(coopBtn);
        if (retireConfirm === c) {
          row.appendChild(
            btn(`Confirm Retire (+${sVal} Spite)`, () => {
              const eff = aggregateSpiteEffects(save.spiteWeb || {});
              const gained = Math.round(sVal * (1 + (eff.spiteGainPct || 0) / 100));
              save.spite = (save.spite || 0) + gained;
              save.totalSpite = (save.totalSpite || 0) + gained;
              save.fallen = (save.fallen || 0) + 1;
              save.chars = save.chars.filter((x: any) => x !== c);
              noticeMsg = `${c.name} claimed by the Altar for +${gained} Spite.`;
              persist();
              title();
            })
          );
          row.appendChild(btn('Cancel', () => title()));
        } else {
          row.appendChild(btn(`Retire (+${sVal} Spite)`, () => title(c)));
        }
        card.appendChild(row);
        grid.appendChild(card);
      });
      menu.appendChild(grid);
    } else {
      menu.appendChild(el('p', 'dim', 'No active characters. Create a new adventurer above.'));
    }
    if (device === 'pad') {
      const f = menu.querySelector('button') as HTMLButtonElement | null;
      if (f) f.focus();
    }
  }

  function buildAppearanceControls(
    container: HTMLElement,
    app: HeroAppearance,
    onUpdate: (next: HeroAppearance) => void
  ) {
    const styleSec = el('div', 'cust-group', '<small class="dim">Hair Style</small>');
    const styleRow = el('div', 'cust-row');
    HAIR_STYLES.forEach((hs) => {
      const b = btn(hs.label, () => onUpdate({ ...app, hairStyle: hs.id }));
      if (app.hairStyle === hs.id) b.className = 'active-opt';
      styleRow.appendChild(b);
    });
    styleSec.appendChild(styleRow);
    container.appendChild(styleSec);

    const detailSec = el('div', 'cust-group', '<small class="dim">Facial Feature</small>');
    const detailRow = el('div', 'cust-row');
    FACE_DETAILS.forEach((fd) => {
      const b = btn(fd.label, () => onUpdate({ ...app, detail: fd.id }));
      if (app.detail === fd.id) b.className = 'active-opt';
      detailRow.appendChild(b);
    });
    detailSec.appendChild(detailRow);
    container.appendChild(detailSec);

    const addSwatches = (titleTxt: string, palette: string[], cur: string, key: 'skin' | 'hairColor' | 'eyeColor' | 'cloakColor') => {
      const grp = el('div', 'cust-group', `<small class="dim">${titleTxt}</small>`);
      const swRow = el('div', 'swatch-row');
      palette.forEach((col) => {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'swatch-btn' + (cur.toLowerCase() === col.toLowerCase() ? ' active-swatch' : '');
        sw.style.background = col;
        sw.setAttribute('aria-label', `${titleTxt} ${col}`);
        sw.onclick = () => onUpdate({ ...app, [key]: col });
        swRow.appendChild(sw);
      });
      grp.appendChild(swRow);
      container.appendChild(grp);
    };

    addSwatches('Skin Tone', SKIN_PALETTE, app.skin, 'skin');
    addSwatches('Hair Color', HAIR_PALETTE, app.hairColor, 'hairColor');
    addSwatches('Eye Color', EYE_PALETTE, app.eyeColor, 'eyeColor');
    addSwatches('Cloak / Tunic Accent', CLOAK_PALETTE, app.cloakColor, 'cloakColor');

    const helmRow = el('div', 'cust-group');
    const helmBtn = btn(app.hideHelm ? 'Helmet Visibility: Hidden (Show Hair)' : 'Helmet Visibility: Shown', () =>
      onUpdate({ ...app, hideHelm: !app.hideHelm })
    );
    if (app.hideHelm) helmBtn.className = 'active-opt';
    helmRow.appendChild(helmBtn);
    container.appendChild(helmRow);
  }

  let creatorState: { name: string; cls: string; race: RaceId; app: HeroAppearance } | null = null;
  function classMenu(reset?: boolean) {
    if (save.chars.length >= MAX_CHAR_SLOTS) {
      noticeMsg = `All ${MAX_CHAR_SLOTS} character slots are full. Retire a character to free a slot.`;
      title();
      return;
    }
    if (!creatorState || reset) {
      creatorState = {
        name: randomName(),
        cls: 'melee',
        race: 'human',
        app: defaultAppearanceForRace('human')
      };
    }
    const cs = creatorState;
    const raceDef = RACES[cs.race];
    const clsDef = CLASSES[cs.cls];

    show(
      `<h2>Forge Character (${save.chars.length + 1}/${MAX_CHAR_SLOTS})</h2><p class="dim">Choose your permanent <b>Race</b> (with unique strengths & drawbacks), starting <b>Class</b> (retrainable later for Gold), and visual look.</p>`,
      [['Back', () => { creatorState = null; title(); }]]
    );

    const layout = el('div', 'creator-layout');
    const leftCol = el('div', 'creator-preview-col');
    const rightCol = el('div', 'creator-opts-col');

    // Name input + Live Hero Preview Canvas
    const nameRow = el('div', 'cust-group');
    nameRow.innerHTML = `<label for="name" class="dim" style="display:block;margin-bottom:4px">Hero Name</label>`;
    const nameInp = document.createElement('input');
    nameInp.id = 'name';
    nameInp.maxLength = 14;
    nameInp.autocomplete = 'off';
    nameInp.value = cs.name;
    nameInp.oninput = () => {
      cs.name = nameInp.value;
    };
    nameRow.appendChild(nameInp);
    leftCol.appendChild(nameRow);

    const previewWrap = el('div', 'preview-box');
    const prevCv = document.createElement('canvas');
    prevCv.width = 144;
    prevCv.height = 128;
    prevCv.className = 'preview-canvas';
    drawHeroPreviewCanvas(prevCv, cs.race, cs.cls, cs.app, undefined, 0.4);
    previewWrap.appendChild(prevCv);
    const prevCap = el(
      'div',
      'preview-caption',
      `<b style="color:${raceDef.color}">${raceDef.name} ${clsDef.name}</b><small class="dim">${raceDef.title}</small>`
    );
    previewWrap.appendChild(prevCap);
    leftCol.appendChild(previewWrap);

    const raceSummary = el(
      'div',
      'race-detail-card',
      `<b style="color:${raceDef.color}">${raceDef.name}</b> <small class="dim">· ${raceDef.title}</small>` +
        `<p class="dim" style="margin:4px 0 6px">${raceDef.lore}</p>` +
        `<div class="race-pros">${raceDef.benefits.map((b) => `<div style="color:#54d17a">+ ${b}</div>`).join('')}</div>` +
        `<div class="race-cons">${raceDef.drawbacks.map((d) => `<div style="color:#ff5d6c">− ${d}</div>`).join('')}</div>`
    );
    leftCol.appendChild(raceSummary);

    const actRow = el('div', 'cust-row');
    actRow.appendChild(
      btn('Randomize Look', () => {
        cs.app = randomAppearance(cs.race);
        classMenu();
      })
    );
    const startBtn = btn(`Begin Journey as ${raceDef.name} ${clsDef.name}`, () => {
      const finalName = cleanName(nameInp.value || cs.name) || randomName();
      hero = newChar(cs.cls, finalName, cs.race, cs.app);
      save.chars.push(hero);
      creatorState = null;
      persist();
      toHub();
    });
    startBtn.className = 'primary-btn';
    leftCol.appendChild(actRow);
    leftCol.appendChild(startBtn);

    // Right Column: Race Picker -> Class Picker -> Appearance Customization
    const raceBox = el('div', 'item', '<b>1. Race (Permanent — cannot be changed at Mirror)</b>');
    const raceRow = el('div', 'cust-row');
    RACE_ORDER.forEach((rid) => {
      const rd = RACES[rid];
      const b = btn(rd.name, () => {
        cs.race = rid;
        cs.app = defaultAppearanceForRace(rid);
        classMenu();
      });
      b.style.borderColor = cs.race === rid ? rd.color : '';
      if (cs.race === rid) b.className = 'active-opt';
      raceRow.appendChild(b);
    });
    raceBox.appendChild(raceRow);
    rightCol.appendChild(raceBox);

    const clsBox = el('div', 'item', '<b>2. Starting Class</b>');
    const clsRow = el('div', 'cust-row');
    Object.keys(CLASSES).forEach((cid) => {
      const k = CLASSES[cid];
      const b = btn(k.name, () => {
        cs.cls = cid;
        classMenu();
      });
      if (cs.cls === cid) b.className = 'active-opt';
      clsRow.appendChild(b);
    });
    clsBox.appendChild(clsRow);
    clsBox.appendChild(
      el(
        'small',
        'dim',
        `${BASES[clsDef.weapon].name}${clsDef.off ? ' + ' + BASES[clsDef.off].name : ''} · Starts with ${SKILLS[clsDef.skill].name}. ${clsDef.text}`
      )
    );
    rightCol.appendChild(clsBox);

    const appBox = el('div', 'item', '<b>3. Visual Customization</b>');
    buildAppearanceControls(appBox, cs.app, (nextApp) => {
      cs.app = nextApp;
      classMenu();
    });
    rightCol.appendChild(appBox);

    layout.appendChild(leftCol);
    layout.appendChild(rightCol);
    menu.appendChild(layout);
  }

  function mirrorMenu() {
    if (!hero) return;
    ensureCharShape(hero);
    S.closable = true;
    const raceId = (hero.race || 'human') as RaceId;
    const raceDef = RACES[raceId] || RACES.human;
    show(
      `<h2>Vanity Mirror · Appearance</h2><p class="dim">Change your hairstyle, skin, eyes, cloak accent, facial feature, or helmet visibility anytime for free. Your race (<b style="color:${raceDef.color}">${raceDef.name}</b>) is permanent and cannot be altered.</p>`,
      [['Close Mirror', closeMenu]]
    );

    const layout = el('div', 'creator-layout');
    const leftCol = el('div', 'creator-preview-col');
    const rightCol = el('div', 'creator-opts-col');

    const previewWrap = el('div', 'preview-box');
    const prevCv = document.createElement('canvas');
    prevCv.width = 144;
    prevCv.height = 128;
    prevCv.className = 'preview-canvas';
    drawHeroPreviewCanvas(prevCv, raceId, hero.cls, hero.appearance, hero.gear, S.t || 0);
    previewWrap.appendChild(prevCv);
    previewWrap.appendChild(
      el('div', 'preview-caption', `<b style="color:${raceDef.color}">${hero.name}</b><small class="dim">${raceDef.name} (Locked) · ${className(hero)}</small>`)
    );
    leftCol.appendChild(previewWrap);

    const lockedBox = el(
      'div',
      'item',
      `<b>Race: <span style="color:${raceDef.color}">${raceDef.name}</span> (Locked)</b>` +
        `<small class="dim">Bloodlines cannot be rewritten by the Vanity Mirror.</small>` +
        `<div style="margin-top:4px;font-size:11px;color:#54d17a">${raceDef.benefits.map((x) => `+ ${x}`).join(' · ')}</div>` +
        `<div style="font-size:11px;color:#ff5d6c">${raceDef.drawbacks.map((x) => `− ${x}`).join(' · ')}</div>`
    );
    leftCol.appendChild(lockedBox);

    const actRow = el('div', 'cust-row');
    actRow.appendChild(
      btn('Randomize Look', () => {
        hero.appearance = randomAppearance(raceId);
        sfx('mirror');
        persist();
        mirrorMenu();
      })
    );
    actRow.appendChild(
      btn('Reset to Race Default', () => {
        hero.appearance = defaultAppearanceForRace(raceId);
        sfx('mirror');
        persist();
        mirrorMenu();
      })
    );
    leftCol.appendChild(actRow);

    const appBox = el('div', 'item', '<b>Customize Appearance</b>');
    buildAppearanceControls(appBox, hero.appearance, (nextApp) => {
      hero.appearance = nextApp;
      sfx('mirror');
      persist();
      mirrorMenu();
    });
    rightCol.appendChild(appBox);

    layout.appendChild(leftCol);
    layout.appendChild(rightCol);
    menu.appendChild(layout);
  }

  function settingsMenu(onBack?: () => void) {
    const backFn = onBack || closeMenu;
    const inGame = !!hero && (S.mode === 'hub' || S.mode === 'run');
    S.closable = inGame;
    show(
      `<h2>Display, Audio & Combat Settings</h2><p class="dim">Adjust viewport fitting, VFX intensity, screen shake, audio volume, and touch controls.</p>`,
      inGame ? undefined : [['Back', backFn]],
      inGame ? 'settings' : undefined
    );

    const updateSetting = (patch: Partial<GameSettings>) => {
      settings = { ...settings, ...patch };
      saveSettings(settings);
      applyScreenSettings();
      settingsMenu(onBack);
    };

    const grid = el('div', 'settings-grid');

    // Screen Fit & FPS Cap card
    const disp = el('div', 'item', `<b>Screen, Resolution &amp; FPS Cap (${settings.fpsCap ? `${settings.fpsCap} FPS` : 'Uncapped'})</b><small class="dim">Adapts the game canvas to fit your window and caps frame rate to save battery or smooth thermals.</small>`);
    const fitRow = el('div', 'cust-row');
    (
      [
        ['auto', 'Auto-Fit Screen'],
        ['fill', 'Fill Window'],
        ['compact', 'Compact']
      ] as const
    ).forEach(([mode, lbl]) => {
      const b = btn(lbl, () => updateSetting({ screenFit: mode }));
      if (settings.screenFit === mode) b.className = 'active-opt';
      fitRow.appendChild(b);
    });
    disp.appendChild(fitRow);
    const fpsRow = el('div', 'cust-row');
    FPS_CAP_OPTIONS.forEach((cap) => {
      const b = btn(cap === 0 ? 'FPS: Uncapped' : `${cap} FPS`, () => updateSetting({ fpsCap: cap }));
      if (settings.fpsCap === cap) b.className = 'active-opt';
      fpsRow.appendChild(b);
    });
    disp.appendChild(fpsRow);
    const hwProfile = detectHardwareAntiAlias();
    const activeAaSpec = resolveAntiAliasSpec(settings.antiAlias, settings.pixelSharp);
    const aaHeader = el(
      'div',
      'dim',
      `<b>Anti-Aliasing Shader:</b> ${activeAaSpec.label} · Detected: ${hwProfile.label}${hwProfile.webglSupported ? ' (WebGL FXAA)' : ' (Hi-DPI 2D)'}`
    );
    aaHeader.style.marginTop = '8px';
    aaHeader.style.fontSize = '11px';
    disp.appendChild(aaHeader);
    const aaRow = el('div', 'cust-row');
    ANTI_ALIAS_OPTIONS.forEach((mode: AntiAliasMode) => {
      const lbl =
        mode === 'auto'
          ? `Auto (${hwProfile.tier})`
          : mode === 'off'
            ? 'Off (Pixel)'
            : `${mode.toUpperCase()} AA`;
      const b = btn(lbl, () => updateSetting({ antiAlias: mode, pixelSharp: mode === 'off' }));
      if ((settings.antiAlias || 'auto') === mode) b.className = 'active-opt';
      aaRow.appendChild(b);
    });
    disp.appendChild(aaRow);
    grid.appendChild(disp);

    // HUD Theme & Color Customization card
    const curHudAlpha = clamp(typeof settings.hudBgAlpha === 'number' ? settings.hudBgAlpha : 0.94, 0.55, 0.98);
    const hudCard = el(
      'div',
      'item',
      `<b>HUD Theme &amp; Color Customization</b><small class="dim">Switch between curated Cistern HUD palettes, pick a custom accent color, or adjust panel translucency.</small>`
    );
    const themeRow = el('div', 'hud-theme-swatches');
    HUD_THEME_ORDER.forEach((tid) => {
      const preset = HUD_THEMES[tid];
      const tb = btn(preset.name, () => updateSetting({ hudTheme: tid, hudAccent: preset.gold }));
      tb.style.borderColor = preset.gold;
      if (settings.hudTheme === tid) tb.className = 'active-opt';
      themeRow.appendChild(tb);
    });
    hudCard.appendChild(themeRow);

    const accentRow = el('div', 'hud-color-row');
    accentRow.appendChild(el('span', 'dim', 'Custom Accent:'));
    const colIn = document.createElement('input');
    colIn.type = 'color';
    colIn.value = settings.hudAccent || '#f2c14e';
    colIn.oninput = () => {
      settings = { ...settings, hudTheme: 'custom', hudAccent: colIn.value };
      saveSettings(settings);
      applyScreenSettings();
    };
    accentRow.appendChild(colIn);
    ['#f2c14e', '#7fe0ff', '#ff5d6c', '#54d17a', '#c98aff', '#ff9a47'].forEach((hex) => {
      const sw = btn('', () => updateSetting({ hudTheme: 'custom', hudAccent: hex }));
      sw.style.background = hex;
      sw.style.width = '22px';
      sw.style.height = '22px';
      sw.style.padding = '0';
      sw.style.minWidth = '22px';
      sw.title = `Accent ${hex}`;
      if (settings.hudTheme === 'custom' && settings.hudAccent.toLowerCase() === hex.toLowerCase()) {
        sw.style.outline = '2px solid #ffffff';
      }
      accentRow.appendChild(sw);
    });
    hudCard.appendChild(accentRow);

    const alphaRow = el('div', 'touch-opacity-row');
    alphaRow.appendChild(el('span', 'dim', 'HUD Panel Opacity:'));
    const alphaSl = document.createElement('input');
    alphaSl.type = 'range';
    alphaSl.min = '55';
    alphaSl.max = '98';
    alphaSl.step = '3';
    alphaSl.value = String(Math.round(curHudAlpha * 100));
    const alphaVal = el('span', '', `${Math.round(curHudAlpha * 100)}%`);
    alphaSl.oninput = () => {
      const v = clamp(Number(alphaSl.value) / 100, 0.55, 0.98);
      alphaVal.textContent = `${Math.round(v * 100)}%`;
      settings = { ...settings, hudBgAlpha: v };
      saveSettings(settings);
      applyScreenSettings();
    };
    alphaRow.appendChild(alphaSl);
    alphaRow.appendChild(alphaVal);
    hudCard.appendChild(alphaRow);
    grid.appendChild(hudCard);

    // Audio & Soundtrack card
    const curMusicVol = clamp(typeof settings.musicVolume === 'number' ? settings.musicVolume : 0.45, 0, 1);
    const aud = el(
      'div',
      'item',
      `<b>Audio & Soundtrack</b><small class="dim">SFX (${settings.muted ? 'Muted' : Math.round(settings.sfxVolume * 100) + '%'}) · Ambient biome, hub & unique Pinnacle Boss music.</small>`
    );
    const volRow = el('div', 'cust-row');
    const muteBtn = btn(settings.muted ? 'Unmute All' : 'Mute All', () => updateSetting({ muted: !settings.muted }));
    if (settings.muted) muteBtn.className = 'active-opt';
    volRow.appendChild(muteBtn);
    [0.25, 0.5, 0.75, 1.0].forEach((v) => {
      const b = btn(`SFX ${Math.round(v * 100)}%`, () => {
        settings = { ...settings, sfxVolume: v, muted: false };
        saveSettings(settings);
        applyScreenSettings();
        sfx('crit');
        settingsMenu(onBack);
      });
      if (!settings.muted && Math.abs(settings.sfxVolume - v) < 0.05) b.className = 'active-opt';
      volRow.appendChild(b);
    });
    aud.appendChild(volRow);

    const musRow = el('div', 'cust-row');
    const musToggle = btn(settings.musicEnabled ? 'Music: On' : 'Music: Off', () => {
      musicEngine.unlock();
      updateSetting({ musicEnabled: !settings.musicEnabled });
    });
    if (settings.musicEnabled && !settings.muted) musToggle.className = 'active-opt';
    musRow.appendChild(musToggle);
    [0.2, 0.45, 0.7, 1.0].forEach((v) => {
      const b = btn(`${Math.round(v * 100)}%`, () => {
        musicEngine.unlock();
        updateSetting({ musicVolume: v, musicEnabled: true, muted: false });
      });
      if (settings.musicEnabled && !settings.muted && Math.abs(curMusicVol - v) < 0.06) b.className = 'active-opt';
      musRow.appendChild(b);
    });
    aud.appendChild(musRow);

    const musSlRow = el('div', 'touch-opacity-row');
    musSlRow.appendChild(el('span', 'dim', 'Music Vol:'));
    const musSl = document.createElement('input');
    musSl.type = 'range';
    musSl.min = '0';
    musSl.max = '100';
    musSl.step = '5';
    musSl.value = String(Math.round(curMusicVol * 100));
    const musVal = el('span', '', `${Math.round(curMusicVol * 100)}%`);
    musSl.oninput = () => {
      musicEngine.unlock();
      const v = clamp(Number(musSl.value) / 100, 0, 1);
      musVal.textContent = `${Math.round(v * 100)}%`;
      settings = { ...settings, musicVolume: v, musicEnabled: v > 0 };
      saveSettings(settings);
      applyScreenSettings();
    };
    musSlRow.appendChild(musSl);
    musSlRow.appendChild(musVal);
    aud.appendChild(musSlRow);

    const trackBadge = document.createElement('div');
    trackBadge.className = 'dim';
    trackBadge.style.fontSize = '11px';
    trackBadge.style.marginTop = '4px';
    trackBadge.textContent = `Now Playing: ${settings.musicEnabled && !settings.muted ? musicEngine.getCurrentTrackLabel() : 'Paused'}`;
    aud.appendChild(trackBadge);
    grid.appendChild(aud);

    // VFX & Shake card
    const vfxCard = el('div', 'item', '<b>Combat VFX & Camera Feedback</b><small class="dim">Control hit-stop, slash sparks, screen shake, and floating damage numbers.</small>');
    const shakeRow = el('div', 'cust-row');
    (
      [
        ['off', 'Shake: Off'],
        ['normal', 'Shake: Normal'],
        ['high', 'Shake: High']
      ] as const
    ).forEach(([lv, lbl]) => {
      const b = btn(lbl, () => updateSetting({ screenShake: lv }));
      if (settings.screenShake === lv) b.className = 'active-opt';
      shakeRow.appendChild(b);
    });
    vfxCard.appendChild(shakeRow);
    const vfxRow = el('div', 'cust-row');
    const qualBtn = btn(settings.vfxQuality === 'max' ? 'VFX Intensity: Terraria Max' : 'VFX Intensity: Standard', () =>
      updateSetting({ vfxQuality: settings.vfxQuality === 'max' ? 'normal' : 'max' })
    );
    if (settings.vfxQuality === 'max') qualBtn.className = 'active-opt';
    vfxRow.appendChild(qualBtn);
    const dmgBtn = btn(settings.showDmgNumbers ? 'Damage Numbers: Shown' : 'Damage Numbers: Hidden', () =>
      updateSetting({ showDmgNumbers: !settings.showDmgNumbers })
    );
    vfxRow.appendChild(dmgBtn);
    vfxCard.appendChild(vfxRow);
    grid.appendChild(vfxCard);

    // Controls / Touch HUD & Keybinds card
    const curOp = clamp(typeof settings.touchOpacity === 'number' ? settings.touchOpacity : 0.48, 0.15, 1);
    const ctrlCard = el(
      'div',
      'item',
      `<b>Touch Controls & Keybind Bar</b><small class="dim">Transparent outline touch controls (opacity ${Math.round(curOp * 100)}%) and toggleable on-screen keybind hints.</small>`
    );
    const tRow = el('div', 'cust-row');
    (
      [
        ['auto', 'Touch HUD: Auto'],
        ['on', 'Touch HUD: Always On'],
        ['off', 'Touch HUD: Off']
      ] as const
    ).forEach(([tm, lbl]) => {
      const b = btn(lbl, () => updateSetting({ touchHud: tm }));
      if (settings.touchHud === tm) b.className = 'active-opt';
      tRow.appendChild(b);
    });
    ctrlCard.appendChild(tRow);

    // Touch Opacity Slider + Presets
    const opWrap = el('div', 'touch-opacity-row');
    opWrap.appendChild(el('span', 'dim', 'Touch Opacity:'));
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '15';
    slider.max = '100';
    slider.step = '5';
    slider.value = String(Math.round(curOp * 100));
    const opVal = el('span', '', `${Math.round(curOp * 100)}%`);
    slider.oninput = () => {
      const v = clamp(Number(slider.value) / 100, 0.15, 1);
      opVal.textContent = `${Math.round(v * 100)}%`;
      settings = { ...settings, touchOpacity: v };
      saveSettings(settings);
      applyScreenSettings();
    };
    opWrap.appendChild(slider);
    opWrap.appendChild(opVal);
    ctrlCard.appendChild(opWrap);

    const opPresetRow = el('div', 'cust-row');
    [0.2, 0.4, 0.6, 0.85, 1.0].forEach((v) => {
      const b = btn(`${Math.round(v * 100)}%`, () => updateSetting({ touchOpacity: v }));
      if (Math.abs(curOp - v) < 0.04) b.className = 'active-opt';
      opPresetRow.appendChild(b);
    });
    ctrlCard.appendChild(opPresetRow);

    // Toggleable On-Screen Keybinds & In-House Loot Filter shortcut
    const kbRow = el('div', 'cust-row');
    const kbBtn = btn(
      settings.showKeybinds !== false ? 'On-Screen Keybinds: Shown' : 'On-Screen Keybinds: Hidden',
      () => updateSetting({ showKeybinds: settings.showKeybinds === false })
    );
    if (settings.showKeybinds !== false) kbBtn.className = 'active-opt';
    kbRow.appendChild(kbBtn);
    kbRow.appendChild(
      btn('Configure Loot Filter', () => openLootFilterModal(() => settingsMenu(onBack)))
    );
    ctrlCard.appendChild(kbRow);

    // Controller Prompt Style (Auto-detects PlayStation / Xbox / Nintendo, or manual override)
    const promptRow = el('div', 'cust-row');
    (
      [
        ['auto', 'Pad Prompts: Auto'],
        ['playstation', 'PlayStation (✕○□△)'],
        ['xbox', 'Xbox (ABXY)'],
        ['nintendo', 'Nintendo (BAYX)']
      ] as [PadPromptPref, string][]
    ).forEach(([pref, lbl]) => {
      const b = btn(lbl, () => updateSetting({ padPrompts: pref }));
      if ((settings.padPrompts || 'auto') === pref) b.className = 'active-opt';
      promptRow.appendChild(b);
    });
    ctrlCard.appendChild(promptRow);

    // Compact Input & Controller Diagnostics panel (safe textContent only)
    const diagBox = document.createElement('div');
    diagBox.style.marginTop = '8px';
    diagBox.style.padding = '7px 9px';
    diagBox.style.borderRadius = '6px';
    diagBox.style.border = '1px solid rgba(255,255,255,0.12)';
    diagBox.style.background = 'rgba(0,0,0,0.28)';
    diagBox.style.fontSize = '11px';
    diagBox.style.lineHeight = '1.45';

    const diagHeader = document.createElement('div');
    diagHeader.style.display = 'flex';
    diagHeader.style.justifyContent = 'space-between';
    diagHeader.style.alignItems = 'center';
    diagHeader.style.marginBottom = '4px';
    const diagTitle = document.createElement('strong');
    diagTitle.textContent = 'Input Diagnostics';
    const diagRefresh = btn('Refresh', () => settingsMenu(onBack));
    diagRefresh.style.padding = '2px 7px';
    diagRefresh.style.fontSize = '10px';
    diagHeader.appendChild(diagTitle);
    diagHeader.appendChild(diagRefresh);
    diagBox.appendChild(diagHeader);

    const detectedBrand = detectGamepadBrand(activePadId);
    const detectedLabel =
      detectedBrand === 'playstation'
        ? 'PlayStation'
        : detectedBrand === 'xbox'
          ? 'Xbox'
          : detectedBrand === 'nintendo'
            ? 'Nintendo'
            : 'Generic';
    const padLabel =
      activePadIndex !== null
        ? `#${activePadIndex} (${activePadMapping || 'unknown'} · ${detectedLabel}) · ${activePadId || 'Connected'}`
        : 'None detected';
    const lockRemaining =
      device === 'pad' ? Math.max(0, Math.round(PAD_SWITCH_LOCK_MS - (performance.now() - lastPadInputAt))) : 0;

    const line1 = document.createElement('div');
    line1.className = 'dim';
    line1.textContent =
      `Device: ${device.toUpperCase()} · Prompts: ${currentPadPrompts.brandName} (${settings.padPrompts === 'auto' ? 'Auto' : 'Manual'}) · ` +
      `Pad Lock: ${lockRemaining > 0 ? lockRemaining + 'ms' : 'Idle'}`;
    diagBox.appendChild(line1);

    const lineCursor = document.createElement('div');
    lineCursor.className = 'dim';
    lineCursor.textContent =
      `Menu Cursor: ${currentPadPrompts.lstick} Move · ${currentPadPrompts.confirm} Click/Type/Drag · ` +
      `${currentPadPrompts.rstick} Scroll · ${currentPadPrompts.lb}/${currentPadPrompts.rb} Tabs · ${currentPadPrompts.cancel} Back`;
    diagBox.appendChild(lineCursor);

    const line2 = document.createElement('div');
    line2.className = 'dim';
    line2.textContent = `Gamepad: ${padLabel}`;
    diagBox.appendChild(line2);

    const line3 = document.createElement('div');
    line3.className = 'dim';
    line3.style.marginTop = '3px';
    if (deviceSwitchLog.length === 0) {
      line3.textContent = 'Last Switches: None yet';
    } else {
      const recent = deviceSwitchLog
        .slice(0, 4)
        .map((e) => `[${e.at}] ${e.from}->${e.to} (${e.reason})`)
        .join(' | ');
      line3.textContent = `Switches: ${recent}`;
    }
    diagBox.appendChild(line3);
    ctrlCard.appendChild(diagBox);

    grid.appendChild(ctrlCard);

    menu.appendChild(grid);
  }

  const spiteView = { cx: 0, cy: 0, zoom: 0.62, selId: 'spite_core' as string | null, popOpen: false };
  function spiteMenu(onBack?: () => void) {
    const inGame = !!hero && (S.mode === 'hub' || S.mode === 'run');
    const backFn = onBack || (inGame ? closeMenu : () => title());
    S.closable = inGame;
    save.spiteWeb = save.spiteWeb || { spite_core: 1 };
    save.spiteWeb.spite_core = 1;
    const unlockedCount = Object.keys(save.spiteWeb).filter((k) => save.spiteWeb[k] > 0).length;

    show(
      `<h2>Altar of Spite · <span class="spite-tag">${save.spite || 0} Spite Available</span></h2>` +
        `<p class="dim">Permanent grave-forged upgrades shared across all character slots (${unlockedCount}/${SPITE_WEB.nodes.length} nodes unlocked).</p>`,
      inGame ? undefined : [['Back', backFn]],
      inGame ? 'spite' : undefined
    );

    const vp = el('div', 'web-viewport');
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    const applyVB = () => {
      const vw = 960 / spiteView.zoom;
      const vh = 600 / spiteView.zoom;
      svg.setAttribute('viewBox', `${spiteView.cx - vw / 2} ${spiteView.cy - vh / 2} ${vw} ${vh}`);
    };
    applyVB();

    const bg = document.createElementNS(svgNS, 'g');
    [110, 205, 295, 405, 495, 590, 680].forEach((r) => {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', '0');
      c.setAttribute('cy', '0');
      c.setAttribute('r', String(r));
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', '#2a2038');
      c.setAttribute('stroke-width', '1.5');
      c.setAttribute('stroke-dasharray', '5 5');
      bg.appendChild(c);
    });
    const branchLbls: [number, number, string, string][] = [
      [-740, 0, 'OFFENSE', '#ff6b6b'],
      [0, -730, 'BASTION', '#54d17a'],
      [740, 0, 'AVARICE', '#ffe066'],
      [0, 735, 'LEGACY', '#7fe0ff']
    ];
    branchLbls.forEach((bl) => {
      const t = document.createElementNS(svgNS, 'text');
      t.setAttribute('x', String(bl[0]));
      t.setAttribute('y', String(bl[1]));
      t.setAttribute('fill', bl[3]);
      t.setAttribute('font-size', '18');
      t.setAttribute('font-weight', 'bold');
      t.setAttribute('text-anchor', 'middle');
      t.textContent = bl[2];
      bg.appendChild(t);
    });
    svg.appendChild(bg);

    const eg = document.createElementNS(svgNS, 'g');
    SPITE_WEB.edges.forEach((ed) => {
      const a = SPITE_WEB.byId[ed[0]],
        b = SPITE_WEB.byId[ed[1]];
      if (!a || !b) return;
      const on = !!(save.spiteWeb[a.id] && save.spiteWeb[b.id]);
      const ln = document.createElementNS(svgNS, 'line');
      ln.setAttribute('x1', String(a.x));
      ln.setAttribute('y1', String(a.y));
      ln.setAttribute('x2', String(b.x));
      ln.setAttribute('y2', String(b.y));
      ln.setAttribute('stroke', on ? '#d9a8ff' : '#3a3052');
      ln.setAttribute('stroke-width', on ? '4' : '2');
      eg.appendChild(ln);
    });
    svg.appendChild(eg);

    const ng = document.createElementNS(svgNS, 'g');
    const bCols: Record<string, string> = { core: '#d9a8ff', offense: '#e05a5a', bastion: '#54d17a', avarice: '#ffe066', legacy: '#7fe0ff' };
    SPITE_WEB.nodes.forEach((nd) => {
      const owned = !!save.spiteWeb[nd.id];
      const avail = canUnlockSpiteNode(save.spiteWeb, nd.id);
      const col = bCols[nd.branch] || '#d9a8ff';
      const r = nd.kind === 'apex' ? 22 : nd.kind === 'core' ? 24 : nd.kind === 'major' ? 17 : 13;
      const gn = document.createElementNS(svgNS, 'g');
      gn.setAttribute('class', 'web-node-btn');
      gn.setAttribute('data-snid', nd.id);

      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', String(nd.x));
      c.setAttribute('cy', String(nd.y));
      c.setAttribute('r', String(r));
      c.setAttribute('fill', owned ? col : '#181424');
      c.setAttribute('stroke', owned ? '#fff' : avail ? '#f2c14e' : col);
      c.setAttribute('stroke-width', owned || avail ? '3' : '1.8');
      gn.appendChild(c);

      const lb = document.createElementNS(svgNS, 'text');
      lb.setAttribute('x', String(nd.x));
      lb.setAttribute('y', String(nd.y + r + 13));
      lb.setAttribute('fill', owned ? '#d9a8ff' : avail ? '#ffe066' : '#98a1bd');
      lb.setAttribute('font-size', '11');
      lb.setAttribute('text-anchor', 'middle');
      lb.setAttribute('pointer-events', 'none');
      lb.textContent = nd.cost > 0 && !owned ? `${nd.name.replace('APEX: ', '')} (${nd.cost})` : nd.name.replace('APEX: ', '');
      gn.appendChild(lb);
      ng.appendChild(gn);
    });
    svg.appendChild(ng);
    vp.appendChild(svg);

    const ctrl = el('div', 'web-vp-controls');
    ctrl.appendChild(
      btn('-', () => {
        spiteView.zoom = clamp(spiteView.zoom * 0.8, 0.24, 2.2);
        spiteView.popOpen = false;
        renderSpitePop();
        applyVB();
      })
    );
    ctrl.appendChild(
      btn('+', () => {
        spiteView.zoom = clamp(spiteView.zoom * 1.25, 0.24, 2.2);
        spiteView.popOpen = false;
        renderSpitePop();
        applyVB();
      })
    );
    ctrl.appendChild(
      btn('Center', () => {
        spiteView.cx = 0;
        spiteView.cy = 0;
        spiteView.zoom = 0.58;
        spiteView.popOpen = false;
        renderSpitePop();
        applyVB();
      })
    );
    ctrl.appendChild(
      btn('Fit', () => {
        spiteView.cx = 0;
        spiteView.cy = 0;
        spiteView.zoom = 0.36;
        spiteView.popOpen = false;
        renderSpitePop();
        applyVB();
      })
    );
    vp.appendChild(ctrl);
    vp.appendChild(el('div', 'web-legend', 'Drag: Pan · Wheel/Pinch/+/-: Zoom · Tap node: Inspect & Unlock with Spite'));

    let popEl: HTMLElement | null = null;
    const closePop = () => {
      if (popEl && popEl.parentNode) popEl.parentNode.removeChild(popEl);
      popEl = null;
    };
    const renderSpitePop = () => {
      closePop();
      if (!spiteView.popOpen || !spiteView.selId) return;
      const nd = SPITE_WEB.byId[spiteView.selId];
      if (!nd) return;
      const owned = !!save.spiteWeb[nd.id];
      const avail = canUnlockSpiteNode(save.spiteWeb, nd.id);
      const pop = el('div', 'spite-popover');
      pop.id = 'web-node-popover';
      const pHdr = el('div', 'popover-hdr');
      pHdr.appendChild(el('div', null, `<span class="badge-kind">${nd.kind}</span><span class="badge-kind">${nd.branch}</span>`));
      const cBtn = btn('×', () => {
        spiteView.popOpen = false;
        closePop();
      });
      cBtn.className = 'popover-close';
      pHdr.appendChild(cBtn);
      pop.appendChild(pHdr);
      pop.appendChild(el('div', null, `<b class="${owned ? 'r1' : 'r3'}">${nd.name}</b><p style="margin:4px 0 6px">${nd.desc}</p>`));
      if (owned) {
        pop.appendChild(el('div', 'r1', '<small>Unlocked Permanently</small>'));
      } else if (avail) {
        const canAfford = (save.spite || 0) >= nd.cost;
        const uBtn = btn(canAfford ? `Unlock (${nd.cost} Spite)` : `Need ${nd.cost} Spite`, () => {
          if ((save.spite || 0) < nd.cost) return;
          save.spite -= nd.cost;
          save.spiteWeb[nd.id] = 1;
          persist();
          if (hero && P) {
            ST = stats();
            P.hp = Math.min(ST.maxLife, P.hp);
          }
          spiteMenu(backFn);
        });
        if (!canAfford) uBtn.disabled = true;
        pop.appendChild(uBtn);
      } else {
        pop.appendChild(el('div', 'dim', `<small>Unlock an adjacent node first (${nd.cost} Spite)</small>`));
      }
      vp.appendChild(pop);
      popEl = pop;

      const vpRect = vp.getBoundingClientRect();
      const dom = ng.querySelector(`[data-snid="${nd.id}"]`);
      const nRect = dom ? dom.getBoundingClientRect() : vpRect;
      placeOverlayNearRect(
        pop,
        { left: nRect.left - vpRect.left, top: nRect.top - vpRect.top, right: nRect.right - vpRect.left, bottom: nRect.bottom - vpRect.top },
        { left: 8, top: 8, right: Math.max(100, vp.clientWidth - 8), bottom: Math.max(100, vp.clientHeight - 8) },
        'over'
      );
    };

    const ptrs = new Map<number, { x: number; y: number }>();
    let pan: { x: number; y: number; cx: number; cy: number; moved: boolean } | null = null;
    let pinch: { d0: number; zoom0: number } | null = null;

    vp.addEventListener('pointerdown', (e: PointerEvent) => {
      if ((e.target as Element)?.closest('#web-node-popover,.web-vp-controls')) return;
      e.preventDefault();
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 1) {
        pan = { x: e.clientX, y: e.clientY, cx: spiteView.cx, cy: spiteView.cy, moved: false };
        pinch = null;
        vp.classList.add('grabbing');
      } else if (ptrs.size === 2) {
        const pts = Array.from(ptrs.values());
        pinch = {
          d0: Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
          zoom0: spiteView.zoom
        };
        if (pan) pan.moved = true;
        spiteView.popOpen = false;
        closePop();
      }
    });
    vp.addEventListener('pointermove', (e: PointerEvent) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size === 2 && pinch) {
        const pts = Array.from(ptrs.values());
        const d1 = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
        spiteView.zoom = clamp(pinch.zoom0 * (d1 / pinch.d0), 0.24, 2.2);
        applyVB();
        return;
      }
      if (ptrs.size === 1 && pan) {
        const dx = e.clientX - pan.x,
          dy = e.clientY - pan.y;
        if (!pan.moved && Math.hypot(dx, dy) > 6) {
          pan.moved = true;
          spiteView.popOpen = false;
          closePop();
        }
        if (pan.moved) {
          const sc = 960 / spiteView.zoom / Math.max(1, vp.clientWidth);
          spiteView.cx = clamp(pan.cx - dx * sc, -850, 850);
          spiteView.cy = clamp(pan.cy - dy * sc, -850, 850);
          applyVB();
        }
      }
    });
    const endSpitePtr = (e: PointerEvent) => {
      const had = ptrs.has(e.pointerId);
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = null;
      if (ptrs.size === 0) {
        const moved = pan ? pan.moved : true;
        pan = null;
        vp.classList.remove('grabbing');
        if (had && !moved && !(e.target as Element)?.closest('#web-node-popover,.web-vp-controls')) {
          const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-snid]');
          if (hit) {
            spiteView.selId = hit.getAttribute('data-snid');
            spiteView.popOpen = true;
            renderSpitePop();
          } else {
            spiteView.popOpen = false;
            closePop();
          }
        }
      }
    };
    vp.addEventListener('pointerup', endSpitePtr);
    vp.addEventListener('pointercancel', (e: PointerEvent) => {
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = null;
      if (ptrs.size === 0) {
        pan = null;
        vp.classList.remove('grabbing');
      }
    });
    vp.addEventListener(
      'wheel',
      (e: WheelEvent) => {
        e.preventDefault();
        spiteView.zoom = clamp(spiteView.zoom * (e.deltaY < 0 ? 1.14 : 0.88), 0.24, 2.2);
        spiteView.popOpen = false;
        closePop();
        applyVB();
      },
      { passive: false }
    );

    menu.appendChild(vp);
    if (spiteView.popOpen) renderSpitePop();
  }

  let selectedMapRegion: RegionId = 'whisperwood';
  let mapTab: 'atlas' | 'pinnacle' | 'astrolabes' | RegionId = 'atlas';
  const prestigeView = { cx: 0, cy: 0, zoom: 0.72, selId: 'p_core' };

  function openPrestigeWebModal(onBack?: () => void) {
    if (!hero) return;
    ensureCharShape(hero);
    hero.prestigeAlloc = hero.prestigeAlloc || {};
    S.closable = true;
    const totalPts = hero.prestige || 0;
    const spent = Object.values(hero.prestigeAlloc).reduce((acc: number, v: any) => acc + (Number(v) || 0), 0);
    const avail = Math.max(0, totalPts - spent);
    const pCap = prestigeCapFromRaids(hero.clearedRaidBosses || {});
    const pNeed = prestigeXpNeed(totalPts);

    show(
      `<h2>Prestige Flat-Stat Allocator · Lv ${formatHeroLevelHTML(hero.lvl, hero.prestige)}</h2>` +
        `<p class="dim">Prestige Cap: <b style="color:#60a5fa">${totalPts} / ${pCap}</b> (${hero.prestigeXp || 0}/${pNeed} XP to next) · Clear all 5 bosses of <b>Deep Raid Tier ${Math.floor(pCap / 100)}</b> to unlock the next +100 Prestige Cap! Unspent Points: <b style="color:#ffe066">${avail}</b></p>`,
      [
        ['Open Deep Raids & Raid Chest', () => openRaidsModal(() => openPrestigeWebModal(onBack))],
        [
          'Reset All Points (Free)',
          () => {
            hero.prestigeAlloc = {};
            ST = stats();
            persist();
            openPrestigeWebModal(onBack);
          }
        ]
      ],
      'prestige'
    );

    const grid = el('div', 'prestige-alloc-grid');
    PRESTIGE_FLAT_STATS.forEach((st) => {
      const pts = Math.max(0, Math.floor(hero.prestigeAlloc[st.id] || 0));
      const totVal = Number((pts * st.perRank).toFixed(2));
      const card = el(
        'div',
        'item prestige-stat-card',
        `<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:${st.color}">${st.name}</b><span class="badge-kind">${pts} pts</span></div>` +
          `<div class="dim" style="font-size:11px;margin:3px 0">${st.desc}</div>` +
          `<div style="font-size:12px;color:#eef0f7;margin-bottom:6px">Current Bonus: <b style="color:${st.color}">+${totVal} ${st.unit}</b></div>`
      );
      const row = el('div', 'cust-row');
      const b1 = btn('+1', () => {
        if (avail < 1) return;
        hero.prestigeAlloc[st.id] = pts + 1;
        ST = stats();
        persist();
        openPrestigeWebModal(onBack);
      });
      if (avail < 1) b1.disabled = true;
      const b5 = btn('+5', () => {
        const add = Math.min(5, avail);
        if (add < 1) return;
        hero.prestigeAlloc[st.id] = pts + add;
        ST = stats();
        persist();
        openPrestigeWebModal(onBack);
      });
      if (avail < 1) b5.disabled = true;
      const bSub = btn('-1', () => {
        if (pts < 1) return;
        hero.prestigeAlloc[st.id] = pts - 1;
        ST = stats();
        persist();
        openPrestigeWebModal(onBack);
      });
      if (pts < 1) bSub.disabled = true;
      row.appendChild(b1);
      row.appendChild(b5);
      row.appendChild(bSub);
      card.appendChild(row);
      grid.appendChild(card);
    });
    menu.appendChild(grid);
  }

  function openLootFilterModal(onBack?: () => void) {
    save.lootFilter = save.lootFilter || { ...DEFAULT_LOOT_FILTER, categories: { ...DEFAULT_LOOT_FILTER.categories }, highlightAffixes: [...DEFAULT_LOOT_FILTER.highlightAffixes] };
    const lf: LootFilterConfig = save.lootFilter;
    const backFn = onBack || closeMenu;
    S.closable = true;

    const saveLf = () => {
      persist();
      openLootFilterModal(onBack);
    };

    show(
      `<h2>In-House Loot Filter</h2><p class="dim">Hide junk drops automatically while highlighting Uniques, Upgrades, and items carrying your desired affixes with vertical light beams.</p>`,
      undefined,
      'filter'
    );

    const pBox = el('div', 'item loot-filter-panel', '<b>Quick Filter Presets & Master Switch</b>');
    const pRow = el('div', 'cust-row');
    const masterBtn = btn(lf.enabled ? 'Filter: ENABLED' : 'Filter: DISABLED (Show All)', () => {
      lf.enabled = !lf.enabled;
      saveLf();
    });
    if (lf.enabled) masterBtn.className = 'active-opt';
    pRow.appendChild(masterBtn);
    (
      [
        ['all', 'Show All'],
        ['leveling', 'Leveling (Uncommon+)'],
        ['endgame', 'Endgame (Magic+)'],
        ['uber', 'Uber Strict (Rare+)']
      ] as const
    ).forEach(([pk, pl]) => {
      const b = btn(pl, () => {
        const pre = LOOT_FILTER_PRESETS[pk];
        save.lootFilter = {
          ...pre,
          categories: { ...pre.categories },
          highlightAffixes: [...pre.highlightAffixes]
        };
        saveLf();
      });
      if (lf.preset === pk) b.className = 'active-opt';
      pRow.appendChild(b);
    });
    pBox.appendChild(pRow);
    menu.appendChild(pBox);

    const rBox = el('div', 'item loot-filter-panel', '<b>Minimum Rarity & Smart Overrides</b>');
    const rRow = el('div', 'cust-row');
    (['Common+', 'Uncommon+', 'Magic+', 'Rare+', 'Unique Only'] as const).forEach((lbl, idx) => {
      const b = btn(lbl, () => {
        lf.minRarity = idx as 0 | 1 | 2 | 3 | 4;
        lf.preset = 'custom';
        saveLf();
      });
      if (lf.minRarity === idx) b.className = 'active-opt';
      rRow.appendChild(b);
    });
    rBox.appendChild(rRow);
    const ovRow = el('div', 'cust-row');
    const uBtn = btn(lf.alwaysShowUniques ? 'Always Show Uniques: ON' : 'Always Show Uniques: OFF', () => {
      lf.alwaysShowUniques = !lf.alwaysShowUniques;
      lf.preset = 'custom';
      saveLf();
    });
    if (lf.alwaysShowUniques) uBtn.className = 'active-opt';
    const upgBtn = btn(lf.alwaysShowUpgrades ? 'Always Show Upgrades: ON' : 'Always Show Upgrades: OFF', () => {
      lf.alwaysShowUpgrades = !lf.alwaysShowUpgrades;
      lf.preset = 'custom';
      saveLf();
    });
    if (lf.alwaysShowUpgrades) upgBtn.className = 'active-opt';
    const reqBtn = btn(lf.requireAffixMatch ? 'Strict Target Affixes Only: ON' : 'Highlight Target Affixes (Soft)', () => {
      lf.requireAffixMatch = !lf.requireAffixMatch;
      lf.preset = 'custom';
      saveLf();
    });
    if (lf.requireAffixMatch) reqBtn.className = 'active-opt';
    ovRow.appendChild(uBtn);
    ovRow.appendChild(upgBtn);
    ovRow.appendChild(reqBtn);
    rBox.appendChild(ovRow);
    menu.appendChild(rBox);

    const cBox = el('div', 'item loot-filter-panel', '<b>Visible Item Categories</b>');
    const cRow = el('div', 'cust-row');
    (
      [
        ['weapon', 'Weapons'],
        ['armor', 'Armor'],
        ['offhand', 'Offhands'],
        ['jewelry', 'Rings/Amulets/Belts'],
        ['flask', 'Flasks']
      ] as const
    ).forEach(([ck, cl]) => {
      const on = lf.categories[ck] !== false;
      const b = btn(`${cl}: ${on ? 'SHOW' : 'HIDE'}`, () => {
        lf.categories[ck] = !on;
        lf.preset = 'custom';
        saveLf();
      });
      if (on) b.className = 'active-opt';
      cRow.appendChild(b);
    });
    cBox.appendChild(cRow);
    menu.appendChild(cBox);

    const aBox = el('div', 'item loot-filter-panel', '<b>Target Affixes (Highlighted with Light Beams / Required if Strict ON)</b>');
    const aRow = el('div', 'cust-row');
    FILTER_AFFIX_OPTIONS.forEach((opt) => {
      const on = (lf.highlightAffixes || []).includes(opt.key);
      const b = btn(opt.label, () => {
        lf.highlightAffixes = lf.highlightAffixes || [];
        const i = lf.highlightAffixes.indexOf(opt.key);
        if (i >= 0) lf.highlightAffixes.splice(i, 1);
        else lf.highlightAffixes.push(opt.key);
        lf.preset = 'custom';
        saveLf();
      });
      if (on) b.className = 'active-opt';
      aRow.appendChild(b);
    });
    aBox.appendChild(aRow);
    menu.appendChild(aBox);
  }
  let endgameBagSub: 'sets' | 'shards' = 'sets';
  let shardColorFilter: 'all' | ShardColor = 'all';
  let selectedShardSlot = 0;
  let selectedZoneNodeId: string = '';

  function openDraftModal(titleStr: string, choiceCount = 3) {
    if (!hero) return;
    ensureCharShape(hero);
    const choices = rollDraftChoices(hero.boons || {}, choiceCount);
    if (!choices.length) return;
    S.closable = false;
    hideItemPopover();
    cancelOrReturnDrag();
    menu.innerHTML = '';
    menu.hidden = false;
    mouse = false;
    sfx('draft');

    const wrapAnim = el('div', 'draft-modal-anim');
    const totalBoons = Object.values(hero.boons || {}).reduce((a: number, b: any) => a + (Number(b) || 0), 0);
    wrapAnim.appendChild(
      el(
        'div',
        'draft-header-anim',
        `<h2>${titleStr}</h2>` +
          `<p class="dim">Choose 1 of ${choices.length} randomized upgrades. Stack ranks & combine synergy triggers to snowball past the normal power cap, or accept a crimson <b>Corrupted Decree</b> for massive risk-reward power. Active ranks: <b>${totalBoons}</b>.</p>`
      )
    );

    const grid = el('div', 'draft-grid');
    choices.forEach((boon, idx) => {
      const curRk = boonRank(boon.id);
      const nextRk = Math.min(boon.maxRank, curRk + 1);
      const card = el('div', 'draft-card draft-card-deal' + (boon.corrupted ? ' corrupted' : ''));
      card.style.setProperty('--card-i', String(idx));
      const tagsHtml = boon.tags.map((tg) => `<span class="draft-tag">${tg.toUpperCase()}</span>`).join('');
      card.innerHTML =
        `<div class="draft-head"><b style="color:${boon.color}">${boon.corrupted ? '☠ ' : '✦ '}${boon.name}</b>` +
        `<span class="draft-rank">Rank ${curRk} → ${nextRk}/${boon.maxRank}</span></div>` +
        `<div class="draft-tags">${tagsHtml}</div>` +
        `<p class="draft-desc">${boon.summary(nextRk)}</p>` +
        (boon.penalty ? `<p class="draft-penalty"><b>Curse Penalty:</b> ${boon.penalty}</p>` : '');
      const pickBtn = btn(boon.corrupted ? `Accept Decree (Rank ${nextRk})` : `Draft Upgrade (Rank ${nextRk})`, () => {
        hero.boons = hero.boons || {};
        hero.boons[boon.id] = nextRk;
        ST = stats();
        if (P) P.hp = Math.min(ST.maxLife, P.hp);
        sfx('level');
        persist();
        S.closable = true;
        closeMenu();
        if (P) say(P.x, P.y - 34, `${boon.name} (R${nextRk})!`, boon.color);
      });
      card.appendChild(pickBtn);
      grid.appendChild(card);
    });
    wrapAnim.appendChild(grid);

    const foot = el('div', 'item-actions');
    const skipGold = Math.round(35 + (S.depth || 1) * 14);
    foot.appendChild(
      btn(`Skip Draft (+${skipGold} Gold)`, () => {
        hero.gold = (hero.gold || 0) + skipGold;
        persist();
        S.closable = true;
        closeMenu();
      })
    );
    wrapAnim.appendChild(foot);
    menu.appendChild(wrapAnim);
  }

  function openPinnacleKeyAltar(pbId: string, onBack?: () => void, chosenTier?: number) {
    ensureCharShape(hero);
    const pb = PINNACLE_BOSS_BY_ID[pbId];
    const keyDef = PINNACLE_KEY_BY_BOSS[pbId];
    if (!pb || !keyDef) return;
    const owned = (hero.pinnacleKeys && hero.pinnacleKeys[keyDef.id]) || 0;
    const maxUnlocked = Math.max(1, (hero.pinnacleTiers && hero.pinnacleTiers[pb.id]) || 1, sandboxActive ? 10 : 1);
    const selTier = clamp(chosenTier || Math.min(maxUnlocked, (hero.pinnacleTiers && hero.pinnacleTiers[pb.id]) || 1), 1, maxUnlocked);
    const ts = pinnacleTierScaling(selTier);
    const backFn = onBack || (() => worldMapMenu(undefined, 'pinnacle'));

    S.closable = true;
    menu.innerHTML = '';
    menu.hidden = false;
    mouse = false;

    const modal = el('div', 'key-altar-modal');
    modal.style.setProperty('--seal-col', keyDef.color);
    modal.innerHTML =
      `<div class="key-altar-head">` +
      `<h2 style="color:${pb.color}">${pb.name} · Tier ${selTier} Sanctum</h2>` +
      `<p class="dim">${pb.title} · Highest Unlocked: <b style="color:#7fe0ff">Tier ${maxUnlocked}</b> · Requires 1x <b style="color:${keyDef.color}">${keyDef.name}</b> (Owned: <b>${owned}</b>)</p>` +
      `</div>` +
      `<div class="pinnacle-tier-stats">` +
      `<span>HP: <b>${Math.round(ts.hpMult * 100)}%</b></span> · ` +
      `<span>Dmg: <b>${Math.round(ts.dmgMult * 100)}%</b></span> · ` +
      `<span>Unique Drop: <b class="r4">${(ts.uniqueChance * 100).toFixed(2)}%</b></span> · ` +
      `<span>Unique Roll Power: <b class="r3">${Math.round(ts.uniqueRollMult * 100)}%</b></span> · ` +
      `<span>Prismatic: <b style="color:#ffe066">${Math.round(ts.prismaticChance * 100)}%</b></span>` +
      `</div>` +
      `<div class="key-seal-stage" id="keySealStage">` +
      `<div class="key-seal-ring outer"></div>` +
      `<div class="key-seal-ring inner"></div>` +
      `<div class="key-seal-socket"></div>` +
      `<div class="key-seal-burst"></div>` +
      `<div class="key-seal-item">${pinnacleKeySVG(keyDef.id, 62)}</div>` +
      `</div>` +
      `<p class="key-altar-sub" id="keyAltarStatus">${owned > 0 ? keyDef.desc : `No ${keyDef.name} in inventory. Rare drops from Lv 75+ Rares, Depth 18+ Bosses, Astrolabes & Abyssal Spire Wardens.`}</p>`;

    // Tier Selector Row (Tier 1..maxUnlocked)
    const tierBar = el('div', 'item-actions');
    tierBar.style.justifyContent = 'center';
    tierBar.style.marginBottom = '8px';
    const maxShow = Math.min(maxUnlocked, 12);
    for (let t = 1; t <= maxShow; t++) {
      const tb = btn(t === selTier ? `[Tier ${t}]` : `T${t}`, () => openPinnacleKeyAltar(pbId, backFn, t));
      if (t === selTier) tb.style.borderColor = pb.color;
      tierBar.appendChild(tb);
    }
    if (maxUnlocked > 12) {
      tierBar.appendChild(
        btn(selTier === maxUnlocked ? `[Tier ${maxUnlocked}]` : `T${maxUnlocked}`, () => openPinnacleKeyAltar(pbId, backFn, maxUnlocked))
      );
    }
    modal.appendChild(tierBar);

    const acts = el('div', 'item-actions');
    const slotBtn = btn(owned > 0 ? `Slot ${keyDef.name} & Enter Tier ${selTier}` : `Need 1x ${keyDef.name}`, () => {
      if (owned <= 0) return;
      S.closable = false;
      slotBtn.disabled = true;
      hero.pinnacleKeys[keyDef.id] = Math.max(0, (hero.pinnacleKeys[keyDef.id] || 1) - 1);
      persist();
      const stage = modal.querySelector('#keySealStage');
      const statusEl = modal.querySelector('#keyAltarStatus');
      if (stage) stage.classList.add('slotting');
      if (statusEl) statusEl.textContent = `${keyDef.cinematicSubtitle} (Tier ${selTier})`;
      sfx('key_slot');
      setTimeout(() => {
        if (destroyed) return;
        sfx('seal_open');
        if (stage) stage.classList.add('unlocked');
      }, 900);
      setTimeout(() => {
        if (destroyed) return;
        S.closable = true;
        startPinnacleBoss(pb.id, selTier);
      }, 1750);
    });
    if (owned <= 0) slotBtn.disabled = true;
    acts.appendChild(slotBtn);
    if (sandboxActive && owned <= 0) {
      acts.appendChild(
        btn('Sandbox: Grant +1 Key', () => {
          hero.pinnacleKeys[keyDef.id] = (hero.pinnacleKeys[keyDef.id] || 0) + 1;
          persist();
          openPinnacleKeyAltar(pbId, backFn, selTier);
        })
      );
    }
    acts.appendChild(btn('Back', backFn));
    modal.appendChild(acts);
    menu.appendChild(modal);
  }

  function openVessaModal() {
    S.closable = true;
    const act = Math.min(7, save.storyAct || 1);
    const v = save.vow && VOWS[save.vow as VowId] ? VOWS[save.vow as VowId] : null;
    if (P && ST) {
      P.hp = ST.maxLife;
      refillFlasks();
    }
    const actQuote =
      act <= 2
        ? '“Every salt-crusted orchard and shattered street was once somebody’s roof. We keep the lantern lit for whoever walks back under the canvas.”'
        : act <= 4
          ? '“Ink that remembers names, wax that refuses to cool—the Residue isn’t just ruin. It’s trying to hold onto what fell.”'
          : act <= 6
            ? '“Iron pipes in the clouds, and now a silence that swallows prayers. Whatever built that Cistern never asked who lived underneath.”'
            : save.overflowUnlocked
              ? '“The Cistern has broken open, yet Dry Harbor still stands. We patch the awning, tend the bruised, and keep shelter for every Gleaner.”'
              : '“Clear Rain washes even salt and iron away. Come back whole from the Floor, Gleaner.”';
    const vowReaction = v
      ? v.id === 'fall'
        ? v.patronQuote
        : v.id === 'seal'
          ? '“You’ve sworn to seal the cracks alongside Cale. Just be gentle with whatever still breathes beneath them.”'
          : '“Sending the water back onto the Wrights is fierce justice—just don’t let Dry Harbor forget mercy.”'
      : '“When the Cistern finally breaks, remember we owe mercy to what survives beneath it.”';
    show(
      `<h2 style="color:#7ad1a4">Sister Vessa · Dry Harbor Shelter</h2>` +
        `<p class="harbor-quote">${actQuote}</p>` +
        `<div class="harbor-note"><b>Health & Flasks Restored.</b> ${vowReaction}</div>` +
        `<p class="dim">Fallen Gleaners remembered at the Shelter: <b>${save.fallen || 0}</b> · Current Awning Tier: <b>${save.awningTier || 1}/3</b></p>`,
      [['Thank Sister Vessa [Esc]', closeMenu]]
    );
  }

  function openCaleModal() {
    S.closable = true;
    const act = Math.min(7, save.storyAct || 1);
    const v = save.vow && VOWS[save.vow as VowId] ? VOWS[save.vow as VowId] : null;
    const curReg = REGIONS[REGION_ORDER[Math.min(6, act - 1)]];
    const line =
      save.overflowUnlocked && v
        ? v.id === 'seal'
          ? v.patronQuote
          : v.id === 'fall'
            ? '“Letting the sky empty? Bold gamble, Gleaner. Keep your blade sharp if something worse than Salt grows out of it.”'
            : '“Flooding the Wrights’ own world back up the pipes? Hah—Pell’s scheming rubbed off on you. I’ll watch the valves.”'
        : act <= 3
          ? `“You’re still dry behind the ears, Gleaner. Next crack on the board is <b>${curReg.name}</b> — watch for <b>${curReg.bossName}</b> and don’t linger where the rain pools.”`
          : `“Saw riveted conduit hanging out of the clouds in the Iron Orchard. Somebody engineered this flood, and I intend to weld their valves shut.”`;
    show(
      `<h2 style="color:#ff9a47">Cale Auron · Rival Gleaner</h2>` +
        `<p class="harbor-quote">${line}</p>` +
        `<div class="harbor-note"><b>Field Briefing · ${curReg.act}:</b> ${curReg.name}. Act Boss: <b>${curReg.bossName}</b>. ${curReg.desc}</div>` +
        `<p class="dim">“My tally’s still ahead of yours — you’ve got <b>${hero.bossKills || 0}</b> boss kills and <b>${save.fallen || 0}</b> graves on the books.”</p>`,
      [
        ['Open World Atlas', () => worldMapMenu()],
        ['Leave [Esc]', closeMenu]
      ]
    );
  }

  function openKeeperPipeModal() {
    S.closable = true;
    const act = Math.min(8, Math.max(1, save.storyAct || 1));
    const whisper = KEEPER_PIPE_WHISPERS[act - 1] || KEEPER_PIPE_WHISPERS[0];
    show(
      `<h2 style="color:#9be0ff">The Awning Rain Pipe · Voice of the Keeper</h2>` +
        `<p class="dim">Pressing an ear to Dry Harbor’s brass drainage pipe carries a calm, hollow resonance straight down from the Cistern overhead.</p>` +
        `<p class="harbor-quote" style="border-color:#9be0ff">${whisper}</p>` +
        `<p class="dim">Story State: <b>${save.overflowUnlocked ? 'The Overflow (Cistern Broken)' : `Act ${act} of 7`}</b> · Account-wide progression shared across all Gleaner slots.</p>`,
      [['Step Back [Esc]', closeMenu]]
    );
  }

  function openForecastModal(onBack?: () => void) {
    S.closable = true;
    ensureCharShape(hero);
    const backFn = onBack || closeMenu;
    const tier = save.awningTier || 1;
    const tierDef = AWNING_TIERS[tier - 1] || AWNING_TIERS[0];
    const nextTier = AWNING_TIERS[tier] || null;
    const selRains: RainId[] = hero.selectedForecastRains || [];
    const agg = aggregateMapMods(hero.selectedMapMods || [], selRains, tier);

    show(
      `<h2 style="color:#9be0ff">Pell’s Forecast Chalkboard · Dry Harbor Awning</h2>` +
        `<p class="dim">Layer up to <b>${tierDef.maxForecastRains} Rain(s)</b> onto any Residue expedition for stacked Rain hazards, superior loot, and <b>Rain-Forged materials</b>. Upgrade Dry Harbor’s patchwork Awning (account-wide) to weather 2-Rain and 3-Rain Forecasts.</p>`,
      [
        ['Open World Atlas', () => worldMapMenu()],
        ['Close [Esc]', backFn]
      ]
    );

    // Awning Tier Upgrade Card
    const awnBox = el('div', 'awning-box');
    awnBox.innerHTML =
      `<div class="awning-head"><b>${tierDef.name}</b> <span class="dim">· Max Layered Rains: <b>${tierDef.maxForecastRains}</b></span></div>` +
      `<p class="dim" style="margin:4px 0 8px">${tierDef.desc}</p>`;
    if (nextTier) {
      const canGold = (hero.gold || 0) >= nextTier.goldCost;
      const canShards = (hero.shards || 0) >= nextTier.shardCost;
      const uBtn = btn(
        `Upgrade to ${nextTier.name} (${nextTier.goldCost}g + ${nextTier.shardCost} Shards)`,
        () => {
          if (!canGold || !canShards) return;
          hero.gold -= nextTier.goldCost;
          hero.shards -= nextTier.shardCost;
          save.awningTier = nextTier.tier;
          sfx('level');
          persist();
          openForecastModal(backFn);
        }
      );
      if (!canGold || !canShards) uBtn.disabled = true;
      awnBox.appendChild(uBtn);
    } else {
      awnBox.appendChild(el('div', 'r1', '<small>Maximum Dry Harbor Awning reached — 3-Rain Forecasts & full synergy unlocked!</small>'));
    }
    menu.appendChild(awnBox);

    // Active Forecast Combo Summary
    const sumEl = el(
      'div',
      'forecast-summary',
      `<b>Active Forecast (${selRains.length}/${tierDef.maxForecastRains}):</b> ` +
        `<span style="color:#9be0ff">${describeForecastCombo(selRains)}</span>` +
        (selRains.length
          ? `<div class="dim" style="margin-top:4px">Threat: HP ×${agg.enemyHpMult.toFixed(2)} · DMG ×${agg.enemyDmgMult.toFixed(2)} · Loot: +${agg.rarityBonus}% Rarity · +${agg.craftBonus}% Craft · +${agg.setDropBonus}% Set · +${agg.keyDropBonus}% Cistern Key Odds</div>`
          : '')
    );
    menu.appendChild(sumEl);

    // 7 Rains Chalkboard Grid
    const grid = el('div', 'forecast-grid');
    RAIN_ORDER.forEach((rid) => {
      const r = RAINS[rid];
      const on = selRains.includes(rid);
      const card = el('div', 'forecast-card' + (on ? ' active' : ''));
      card.style.borderColor = on ? r.color : '';
      card.innerHTML =
        `<div class="forecast-top"><b style="color:${r.color}">${on ? '✓ ' : ''}${r.name}</b> <span class="dim">${r.materialPrefix}</span></div>` +
        `<div class="forecast-hazard">${r.forecastDownside}</div>` +
        `<div class="forecast-reward">${r.forecastReward}</div>`;
      card.onclick = () => {
        const cur: RainId[] = (hero.selectedForecastRains || []).slice();
        const ix = cur.indexOf(rid);
        if (ix >= 0) cur.splice(ix, 1);
        else {
          if (cur.length >= tierDef.maxForecastRains) cur.shift();
          cur.push(rid);
        }
        hero.selectedForecastRains = cur;
        persist();
        openForecastModal(backFn);
      };
      grid.appendChild(card);
    });
    menu.appendChild(grid);
  }

  function openVowModal(isClimax = false, onBack?: () => void) {
    S.closable = !isClimax;
    const backFn = onBack || closeMenu;
    const curVow = save.vow as VowId | null;

    if (!save.overflowUnlocked && !sandboxActive) {
      show(
        `<h2>The Cistern Vow · Sealed Until The Overflow</h2>` +
          `<p class="dim">Defeat <b>The Keeper</b> on the Floor (Act VII · Clear Rain · Depth 20) to break the Cistern and trigger <b>The Overflow</b>. Once the Overflow begins, your account chooses a power-neutral Vow that reshapes Dry Harbor, NPC reactions, and a themed chase relic.</p>`,
        [['Close [Esc]', backFn]]
      );
      return;
    }

    show(
      `<h2 style="color:#9be0ff">${isClimax ? 'The Cistern Breaks · The Overflow Begins' : 'Dry Harbor Vow · Choose Your Stance'}</h2>` +
        `<p>${
          isClimax
            ? 'Clear Rain pours from the fractured sky above the Floor, dissolving the old seals across every Residue. Dry Harbor survives under its patchwork awning, and the world asks what Gleaners will do with the Overflow.'
            : 'Every Vow is power-neutral and can be swapped anytime in Dry Harbor. Your Vow sets Dry Harbor’s awning & banners, the cast’s stance, your ending epilogue, and your Vow chase unique.'
        }</p>`,
      isClimax ? [] : [['Close [Esc]', backFn]]
    );

    const grid = el('div', 'vow-grid');
    VOW_ORDER.forEach((vid) => {
      const v = VOWS[vid];
      const active = curVow === vid;
      const card = el('div', 'vow-card' + (active ? ' active' : ''));
      card.style.borderColor = active ? v.color : '';
      card.innerHTML =
        `<div class="vow-head"><b style="color:${v.color}">${active ? '✦ ' : ''}${v.name}</b> <span class="dim">${v.tagline}</span></div>` +
        `<p class="vow-desc">${v.desc}</p>` +
        `<p class="dim"><small><b>Ending:</b> ${v.endingScene}</small></p>` +
        `<p class="dim"><small><b>Patron:</b> ${v.patronName} · <b>Chase Relic:</b> <span style="color:#ff9a47">${v.chaseUniqueName}</span></small></p>`;
      const b = btn(active ? 'Current Vow' : `Swear Vow: ${v.shortName}`, () => {
        save.vow = vid;
        save.overflowUnlocked = true;
        save.storyAct = 8;
        sfx('level');
        persist();
        S.closable = true;
        if (isClimax) {
          closeMenu();
          if (P) say(P.x, P.y - 46, `Vow Sworn: ${v.name}!`, v.color);
        } else {
          openVowModal(false, backFn);
        }
      });
      if (active) b.disabled = true;
      card.appendChild(b);
      grid.appendChild(card);
    });
    menu.appendChild(grid);
  }

  function renderMapModsPanel(onChange: () => void) {
    ensureCharShape(hero);
    const activeIds: string[] = hero.selectedMapMods || [];
    const activeRains: RainId[] = hero.selectedForecastRains || [];
    const tier = save.awningTier || 1;
    const agg = aggregateMapMods(activeIds, activeRains, tier);
    const boxEl = el('div', 'map-mods-box');
    const hdr = el(
      'div',
      'map-mods-head',
      `<div><b>Pell’s Forecast & Map Modifiers</b> <small class="dim">(${activeRains.length}/${tier} Rains · ${agg.count}/${MAP_MODS.length} Mods — applies to Residue & Abyssal Spire)</small></div>` +
        `<div class="map-mods-summary">` +
        (agg.count > 0 || activeRains.length > 0
          ? `<span style="color:#9be0ff">${describeForecastCombo(activeRains)}</span> · ` +
            `<span style="color:#ff5d6c">Threat: HP ×${agg.enemyHpMult.toFixed(2)} · DMG ×${agg.enemyDmgMult.toFixed(2)}</span> · ` +
            `<span style="color:#54d17a">Loot: +${agg.rarityBonus}% Rarity · +${agg.craftBonus}% Craft · +${agg.setDropBonus}% Set · +${agg.keyDropBonus}% Key Odds</span>`
          : `<span class="dim">Layer Forecast Rains (max ${tier}, upgrade Awning in Dry Harbor) or Map Modifiers to boost loot, Rain-Forged materials, and Cistern Key drops.</span>`) +
        `</div>`
    );
    boxEl.appendChild(hdr);

    // Compact Forecast Rain toggles right inside the Map Device!
    const rainRow = el('div', 'forecast-inline-row');
    RAIN_ORDER.forEach((rid) => {
      const r = RAINS[rid];
      const on = activeRains.includes(rid);
      const rb = btn(`${on ? '✓ ' : ''}${r.name}`, () => {
        const cur: RainId[] = (hero.selectedForecastRains || []).slice();
        const ix = cur.indexOf(rid);
        if (ix >= 0) cur.splice(ix, 1);
        else {
          if (cur.length >= tier) cur.shift();
          cur.push(rid);
        }
        hero.selectedForecastRains = cur;
        persist();
        onChange();
      });
      if (on) {
        rb.style.borderColor = r.color;
        rb.style.color = r.color;
      }
      rainRow.appendChild(rb);
    });
    rainRow.appendChild(btn(`Awning T${tier} Chalkboard`, () => openForecastModal(onChange)));
    boxEl.appendChild(rainRow);

    const grid = el('div', 'map-mods-grid');
    MAP_MODS.forEach((m) => {
      const on = activeIds.indexOf(m.id) >= 0;
      const card = el('div', 'map-mod-card' + (on ? ' active' : ''));
      card.innerHTML =
        `<div class="map-mod-top"><b style="color:${on ? m.color : '#eef0f7'}">${on ? '✓ ' : ''}${m.name}</b></div>` +
        `<div class="map-mod-down">${m.penaltyText}</div>` +
        `<div class="map-mod-up">${m.rewardText}</div>`;
      card.onclick = () => {
        const cur = hero.selectedMapMods || [];
        const ix = cur.indexOf(m.id);
        if (ix >= 0) cur.splice(ix, 1);
        else cur.push(m.id);
        hero.selectedMapMods = cur;
        persist();
        onChange();
      };
      grid.appendChild(card);
    });
    boxEl.appendChild(grid);
    return boxEl;
  }

  function worldMapMenu(onBack?: () => void, initialTab?: 'atlas' | 'pinnacle' | 'astrolabes' | RegionId) {
    S.closable = true;
    ensureCharShape(hero);
    const backFn = onBack || closeMenu;
    if (initialTab) mapTab = initialTab;
    const maxD = sandboxActive ? Math.max(24, hero.deep || 1) : Math.max(1, hero.deep || 1);
    const maxUnlockedLvl = sandboxActive ? 100 : Math.max(hero.lvl || 1, areaLevel(maxD + 1));
    const curRegion = (S.mode === 'run' && S.region ? S.region : regionForDepth(hero.deep || 1).id) as RegionId;
    if (!REGIONS[selectedMapRegion]) selectedMapRegion = curRegion;
    const sNow = stats();
    const slainSB = Object.keys(hero.secretBosses || {}).length;
    const egUnlocked = isEndgameUnlocked(hero);
    const prestUnlocked = isPrestigeUnlocked(hero);
    const astCount = (hero.astrolabes || []).length;

    // Fog-of-war progression: show only Dry Harbor, visited/cleared acts, and the NEXT region in progression!
    const visitedSet = new Set<RegionId>(
      Array.isArray(hero.visitedRegions) && hero.visitedRegions.length ? (hero.visitedRegions as RegionId[]) : [REGION_ORDER[0]]
    );
    visitedSet.add(REGION_ORDER[0]);
    if (S.mode === 'run' && S.region && REGIONS[S.region as RegionId]) visitedSet.add(S.region as RegionId);
    REGION_ORDER.forEach((rid) => {
      if (sandboxActive || egUnlocked || areaLevel(hero.deep || 1) >= REGIONS[rid].minLvl) {
        visitedSet.add(rid);
      }
    });
    const nextFrontierSet = new Set<RegionId>();
    let highestVisitedIdx = 0;
    REGION_ORDER.forEach((rid, idx) => {
      if (visitedSet.has(rid)) {
        highestVisitedIdx = Math.max(highestVisitedIdx, idx);
        REGIONS[rid].nextRoutes.forEach((nid) => {
          if (!visitedSet.has(nid)) nextFrontierSet.add(nid);
        });
      }
    });
    if (highestVisitedIdx + 1 < REGION_ORDER.length) {
      const immediateNext = REGION_ORDER[highestVisitedIdx + 1];
      if (!visitedSet.has(immediateNext)) nextFrontierSet.add(immediateNext);
    }
    const isRegionRevealed = (rid: RegionId) => sandboxActive || egUnlocked || visitedSet.has(rid) || nextFrontierSet.has(rid);
    if (!isRegionRevealed(selectedMapRegion)) selectedMapRegion = curRegion;
    if (mapTab !== 'atlas' && mapTab !== 'pinnacle' && mapTab !== 'astrolabes' && !isRegionRevealed(mapTab)) {
      mapTab = 'atlas';
    }

    show(
      `<h2>The Seven Rains · Residue Atlas · <span class="r3">Bonus Pts ${hero.bonusPts || 0}/${MAX_BONUS_PTS} (${slainSB}/${SECRET_BOSSES.length} Secret Bosses)</span></h2>` +
        `<p class="dim">Charted lands reveal as you push deeper into the Residue. Unexplored acts stay veiled in Cistern mist until reached. Res (Max 75%): F ${sNow.resFire}% · C ${sNow.resCold}% · L ${sNow.resLight}% · V ${sNow.resVoid}% · Chaos ${sNow.resChaos}%.</p>`,
      [
        ['Pell’s Forecast', () => openForecastModal(() => worldMapMenu(backFn))],
        ['Quick Depth List', portalMenu]
      ],
      'map'
    );

    // Interactive Zone Tab Bar (World Atlas + Astrolabes + Endgame/Pinnacle + Revealed Zones only!)
    const tabBar = el('div', 'map-tabs');
    tabBar.appendChild(
      btn(mapTab === 'atlas' ? '[World Atlas]' : 'World Atlas', () => {
        mapTab = 'atlas';
        worldMapMenu(backFn);
      })
    );
    if (egUnlocked || sandboxActive) {
      tabBar.appendChild(
        btn(mapTab === 'astrolabes' ? `[Astrolabes (${astCount})]` : `Astrolabes (${astCount})`, () => {
          mapTab = 'astrolabes';
          worldMapMenu(backFn);
        })
      );
      tabBar.appendChild(
        btn(mapTab === 'pinnacle' ? '[Endgame & Pinnacle]' : 'Endgame & Pinnacle', () => {
          mapTab = 'pinnacle';
          worldMapMenu(backFn);
        })
      );
    }
    const ACT_ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    REGION_ORDER.forEach((rid, rIdx) => {
      if (!isRegionRevealed(rid)) return;
      const rg = REGIONS[rid];
      const visited = visitedSet.has(rid);
      const roman = ACT_ROMAN[rIdx] || String(rIdx + 1);
      const lbl = visited ? roman : `${roman} (Next)`;
      const tb = btn(mapTab === rid ? `[${lbl}]` : lbl, () => {
        selectedMapRegion = rid;
        mapTab = rid;
        selectedZoneNodeId = '';
        worldMapMenu(backFn);
      });
      tb.title = `${rg.act} — ${rg.name}`;
      if (!visited) tb.style.opacity = '0.82';
      tabBar.appendChild(tb);
    });
    menu.appendChild(tabBar);

    const svgNS = 'http://www.w3.org/2000/svg';

    // ===== POST-CAMPAIGN ASTROLABES TAB (TIERS 1–10) =====
    if (mapTab === 'astrolabes') {
      const cr = hero.craft || {};
      const bestTierOverall = hero.maxMapTierCleared || 0;
      const tierSummary = REGION_ORDER.map((rid, rIdx) => {
        const bt = (hero.bestMapTier && hero.bestMapTier[rid]) || 0;
        const roman = ACT_ROMAN[rIdx] || String(rIdx + 1);
        const ts = mapTierScaling(Math.max(1, bt));
        return `<span title="${REGIONS[rid].name}" style="margin-right:8px;color:${bt > 0 ? ts.color : '#64748b'}">Act ${roman}: <b>${bt > 0 ? `T${bt}` : '—'}</b></span>`;
      }).join('');
      const astHdr = el(
        'div',
        'endgame-banner',
        `<div><b style="color:#60a5fa">Charted Astrolabes · Map Tiers 1–10</b> · Owned: <b>${astCount}/48</b> · Highest Cleared: <b style="color:${mapTierScaling(Math.max(1, bestTierOverall)).color}">Tier ${bestTierOverall}/${MAX_MAP_TIER}</b></div>` +
          `<div class="dim" style="font-size:11px;margin-top:3px">Defeat a Map Boss to earn a <b>Higher-Tier Astrolabe</b> (T1 → T10). <b>Tier 1</b> has toned-down starter loot; climbing to <b>Tier 10</b> pushes monster HP/Damage to the limit for peak classic-map rewards!</div>` +
          `<div style="font-size:11px;margin-top:5px">${tierSummary}</div>`
      );
      const aTopRow = el('div', 'cust-row');
      aTopRow.appendChild(
        btn(`Forge Tier 1 Blank Astrolabe (40 Shards · Own ${hero.shards || 0})`, () => {
          if (!egUnlocked && !sandboxActive) {
            noticeMsg = 'Clear the Campaign (Depth 20) or reach Lv 100 to unlock Astrolabes.';
            worldMapMenu(backFn, 'astrolabes');
            return;
          }
          if ((hero.shards || 0) < 40) {
            noticeMsg = 'Need 40 Soul Shards to forge a blank Tier 1 Astrolabe.';
            worldMapMenu(backFn, 'astrolabes');
            return;
          }
          hero.shards -= 40;
          hero.astrolabes = hero.astrolabes || [];
          hero.astrolabes.push(makeAstrolabe(hero.lvl || 80, hero.prestige || 0, { forceRarity: 0, tier: 1 }));
          sfx('loot');
          persist();
          worldMapMenu(backFn, 'astrolabes');
        })
      );
      astHdr.appendChild(aTopRow);
      menu.appendChild(astHdr);

      const list: AstrolabeItem[] = (hero.astrolabes || [])
        .slice()
        .sort((a: AstrolabeItem, b: AstrolabeItem) => astrolabeTier(b) - astrolabeTier(a) || b.rar - a.rar);
      if (!list.length) {
        menu.appendChild(
          el(
            'p',
            'dim',
            egUnlocked
              ? 'No Astrolabes in your satchel yet. Defeat Lv 80+ Bosses, Rare Elites, or forge a Tier 1 Blank Astrolabe above!'
              : 'Complete the Campaign (Depth 20) or reach Level 100 to begin dropping Astrolabes.'
          )
        );
      } else {
        const aGrid = el('div', 'pinnacle-grid');
        list.forEach((ast) => {
          const st = computeAstrolabeStats(ast);
          const ts = mapTierScaling(st.tier);
          const regName = REGIONS[ast.region]?.name || ast.region;
          const uDef = ast.uniqueId ? UNIQUE_ASTROLABE_BY_ID[ast.uniqueId] : null;
          const rarCol = ['#cfd6eb', '#54d17a', '#7fa8ff', '#ffe066', '#ff9a47'][ast.rar] || '#cfd6eb';
          const fmtPct = (v: number) => `${v >= 0 ? '+' : ''}${v}%`;
          const card = el('div', 'item astrolabe-card b' + ast.rar);
          const affHtml = uDef
            ? `<div style="color:${uDef.color};font-size:11px;margin:4px 0"><b>${uDef.tagline}</b> — ${uDef.desc}</div>`
            : (ast.affixes || []).length
              ? (ast.affixes || [])
                  .map((aid) => {
                    const ad = ASTROLABE_AFFIX_BY_ID[aid];
                    return ad ? `<div style="font-size:11px;color:${ad.color}">• <b>${ad.name}:</b> ${ad.desc}</div>` : '';
                  })
                  .join('')
              : `<div class="dim" style="font-size:11px;margin:3px 0">Unmodified Tier ${st.tier} Astrolabe — Awaken/Augment to boost rewards, or clear its Boss to drop Tier ${Math.min(MAX_MAP_TIER, st.tier + 1)}!</div>`;
          card.innerHTML =
            `<div style="display:flex;gap:8px;align-items:center">` +
            `<div>${astrolabeSVG(ast, 32)}</div>` +
            `<div><b style="color:${rarCol}">${ast.name}</b> <small class="dim">· ${astrolabeDisplayLevelHTML(ast)} · ${regName}</small>` +
            `<div style="font-size:11px;margin-top:2px;color:#54d17a">${fmtPct(st.xpPct)} XP · ${fmtPct(st.goldPct)} Gold · ${fmtPct(st.rarityPct)} Rar · ${fmtPct(st.quantPct)} Qty</div>` +
            `<div style="font-size:10px;color:${ts.color}">Foes: ${st.enemyHpMult.toFixed(2)}x HP · ${st.enemyDmgMult.toFixed(2)}x DMG · Boss Drops: ${st.bossDropCount} items + T${Math.min(MAX_MAP_TIER, st.tier + 1)} Map</div></div>` +
            `</div>` +
            `<div style="margin-top:4px">${affHtml}</div>`;

          const actR = el('div', 'cust-row');
          const openBtn = btn(`Open T${st.tier} Portal`, () => {
            startAstrolabe(ast);
          });
          openBtn.className = 'primary-btn';
          actR.appendChild(openBtn);

          if (ast.rar !== 4) {
            if (ast.rar === 0 && (cr.awake || 0) > 0) {
              actR.appendChild(
                btn(`Awaken (${cr.awake})`, () => {
                  const r = craftAstrolabe(ast, 'awake');
                  if (r.ok) {
                    cr.awake--;
                    sfx('loot');
                    persist();
                  } else noticeMsg = r.msg;
                  worldMapMenu(backFn, 'astrolabes');
                })
              );
            }
            if (ast.rar > 0 && ast.affixes.length < 6 && (cr.aug || 0) > 0) {
              actR.appendChild(
                btn(`Augment (${cr.aug})`, () => {
                  const r = craftAstrolabe(ast, 'aug');
                  if (r.ok) {
                    cr.aug--;
                    sfx('loot');
                    persist();
                  } else noticeMsg = r.msg;
                  worldMapMenu(backFn, 'astrolabes');
                })
              );
            }
            if (ast.rar > 0 && (cr.reforge || 0) > 0) {
              actR.appendChild(
                btn(`Reforge (${cr.reforge})`, () => {
                  const r = craftAstrolabe(ast, 'reforge');
                  if (r.ok) {
                    cr.reforge--;
                    sfx('loot');
                    persist();
                  } else noticeMsg = r.msg;
                  worldMapMenu(backFn, 'astrolabes');
                })
              );
            }
            if (ast.affixes.length > 0 && (cr.annul || 0) > 0) {
              actR.appendChild(
                btn(`Annul (${cr.annul})`, () => {
                  const r = craftAstrolabe(ast, 'annul');
                  if (r.ok) {
                    cr.annul--;
                    sfx('loot');
                    persist();
                  } else noticeMsg = r.msg;
                  worldMapMenu(backFn, 'astrolabes');
                })
              );
            }
          }
          actR.appendChild(
            btn('Discard', () => {
              const realIdx = (hero.astrolabes || []).findIndex((a: AstrolabeItem) => a.id === ast.id);
              if (realIdx >= 0) hero.astrolabes.splice(realIdx, 1);
              persist();
              worldMapMenu(backFn, 'astrolabes');
            })
          );
          card.appendChild(actR);
          aGrid.appendChild(card);
        });
        menu.appendChild(aGrid);
      }
      return;
    }

    // ===== ENDGAME, PRESTIGE, DEEP RAIDS & PINNACLE BOSSES VIEW =====
    if (mapTab === 'pinnacle') {
      const pNeed = prestigeXpNeed(hero.prestige || 0);
      const pAvail = Math.max(0, (hero.prestige || 0) - spentPrestigePts(hero.prestigeWeb));
      const egStatus = el(
        'div',
        'endgame-banner',
        `<div><b>Post-Campaign Endgame</b> · Status: <span style="color:${egUnlocked ? '#54d17a' : '#ff9a47'}">${egUnlocked ? 'Unlocked' : 'Locked (Clear Depth 20 Boss or reach Lv 100)'}</span></div>` +
          `<div class="endgame-milestones">` +
          `<span><b>Set Pieces (8 Slots):</b> ${egUnlocked ? 'Unlocked in Bag -> Set & Shards' : 'Unlocks after Campaign'}</span> · ` +
          `<span><b>Prestige:</b> ${prestUnlocked ? `Lv ${formatHeroLevelHTML(hero.lvl, hero.prestige)} (${hero.prestigeXp || 0}/${pNeed} XP · ${pAvail} pts free)` : 'Unlocks at Lv 100'}</span> · ` +
          `<span><b>Astrolabes:</b> ${astCount} charted</span>` +
          `</div>`
      );
      if (prestUnlocked || sandboxActive) {
        const pBtnRow = el('div', 'cust-row');
        pBtnRow.appendChild(btn(`Open Prestige Flat-Stat Web (${pAvail} pts)`, () => openPrestigeWebModal(() => worldMapMenu(backFn, 'pinnacle'))));
        pBtnRow.appendChild(btn(`Open Astrolabes (${astCount})`, () => worldMapMenu(backFn, 'astrolabes')));
        egStatus.appendChild(pBtnRow);
      }
      menu.appendChild(egStatus);

      // ===== THE ABYSSAL SPIRE (ENDLESS FLOORS) =====
      const bestFl = Math.max(hero.bestEndlessFloor || 0, save.bestEndlessFloor || 0);
      const spireBox = el(
        'div',
        'endless-spire-box',
        `<div><b style="color:#e056fd">The Abyssal Spire · Endless Floors</b> · Personal Record: <b class="r3">Floor ${hero.bestEndlessFloor || 0}</b> · Account Best: <b>Floor ${bestFl}</b></div>` +
          `<p class="dim" style="margin:4px 0 8px">Climb infinitely scaling chambers rotating through all 7 biomes. Every 5th floor spawns a <b>Spire Warden Boss</b> dropping guaranteed Set Pieces, Draft Boons, and elevated <b>Pinnacle Key</b> odds. See how far your build survives!</p>`
      );
      const spRow = el('div', 'item-actions');
      const sp1 = btn(egUnlocked ? 'Enter Spire · Floor 1' : 'Locked · Clear Campaign / Lv 100', () => startEndlessSpire(1));
      if (!egUnlocked) sp1.disabled = true;
      spRow.appendChild(sp1);
      if (egUnlocked && bestFl >= 5) {
        const chk = Math.floor(bestFl / 5) * 5;
        spRow.appendChild(btn(`Resume Checkpoint · Floor ${chk}`, () => startEndlessSpire(chk)));
      }
      spireBox.appendChild(spRow);
      menu.appendChild(spireBox);

      // ===== JUICED MAP MODIFIERS DEVICE =====
      menu.appendChild(renderMapModsPanel(() => worldMapMenu(backFn, 'pinnacle')));

      // ===== KEY-LOCKED MULTI-TIER PINNACLE BOSSES =====
      const totalKeys = PINNACLE_KEY_IDS.reduce((acc, k) => acc + ((hero.pinnacleKeys && hero.pinnacleKeys[k]) || 0), 0);
      menu.appendChild(
        el(
          'p',
          'dim',
          `Pinnacle Bosses feature <b>Multi-Tier Progression (Tier 1 -> Tier 10+)</b>! Defeating Tier N unlocks Tier N+1. Lower tiers have gentler HP/damage and lower unique drop chance & stat rolls; higher tiers unleash massive unique odds (up to ~5%) and supercharged stat rolls! Keys Owned: <b>${totalKeys}</b>.`
        )
      );

      const pGrid = el('div', 'pinnacle-grid');
      PINNACLE_BOSSES.forEach((pb) => {
        const kills = (hero.pinnacleKills && hero.pinnacleKills[pb.id]) || 0;
        const maxTier = Math.max(1, (hero.pinnacleTiers && hero.pinnacleTiers[pb.id]) || 1);
        const tScale = pinnacleTierScaling(maxTier);
        const elMeta = ELEM_META[pb.elem];
        const pu = pb.exclusiveUnique;
        const keyDef = PINNACLE_KEY_BY_BOSS[pb.id];
        const keyOwned = keyDef && hero.pinnacleKeys ? hero.pinnacleKeys[keyDef.id] || 0 : 0;
        const dropPct = (tScale.uniqueChance * 100).toFixed(1).replace(/\.0$/, '');
        const prisPct = Math.round(tScale.prismaticChance * 100);
        const card = el('div', 'item pinnacle-card');
        card.innerHTML =
          `<div class="pinnacle-head">` +
          `<div><b style="color:${pb.color}">${pb.name}</b> <small class="dim">Unlocked: <b style="color:#ffe066">Tier ${maxTier}</b> · ${elMeta.name} · 3 Phases · Kills: ${kills}</small></div>` +
          `<div class="dim" style="font-size:11px">${pb.title}</div>` +
          `</div>` +
          `<p style="margin:4px 0 6px">${pb.lore}</p>` +
          `<div class="pinnacle-key-req">` +
          `<div class="pinnacle-key-ico">${keyDef ? pinnacleKeySVG(keyDef.id, 24) : ''}</div>` +
          `<div><b style="color:${keyDef ? keyDef.color : '#ffe066'}">${keyDef ? keyDef.name : 'Pinnacle Key'}</b> · Owned: <b class="${keyOwned > 0 ? 'r1' : 'dim'}">${keyOwned}</b></div>` +
          `</div>` +
          `<div class="pinnacle-loot-meta">` +
          `<span>Favored Sets: ${pb.favoredSets.map((s) => ITEM_SETS[s].name).join(' / ')}</span><br/>` +
          `<span>At Tier ${maxTier}: Unique Drop <b>${dropPct}%</b> (<b>${Math.round(tScale.uniqueRollMult * 100)}%</b> Stat Roll) · Prismatic <b>${prisPct}%</b> · ${tScale.setDrops}x Set</span>` +
          `</div>` +
          `<div class="pinnacle-unique-box">` +
          `<div class="pinnacle-u-ico">${itemSVG({ base: pu.base, u: pu.u }, 28)}</div>` +
          `<div><b class="r4">${pu.name}</b> <small class="dim">(${BASES[pu.base].name} · Pinnacle Exclusive)</small><div class="dim" style="font-size:11px">${pu.text}</div></div>` +
          `</div>`;
        const go = btn(
          !egUnlocked
            ? 'Locked · Clear Campaign / Lv 100'
            : keyOwned > 0
              ? `Open Seal Altar · Tier 1–${maxTier} (Slot Key)`
              : `Inspect Seal Altar · Tier 1–${maxTier} (0 Keys)`,
          () => openPinnacleKeyAltar(pb.id, () => worldMapMenu(backFn, 'pinnacle'), maxTier)
        );
        if (!egUnlocked) go.disabled = true;
        card.appendChild(go);
        pGrid.appendChild(card);
      });
      menu.appendChild(pGrid);
      return;
    }

    // ===== ZONE SUB-MAP VIEW =====
    if (mapTab !== 'atlas' && REGIONS[mapTab]) {
      const zReg = REGIONS[mapTab];
      const zUnlocked = maxUnlockedLvl >= zReg.minLvl;
      const zBosses = SECRET_BOSSES.filter((sb) => sb.region === zReg.id);
      const zPois = zReg.pois || [];
      const zAreaLvl = areaLevel(zReg.baseDepth);
      const zSpike = ascendancySpikeMults(zAreaLvl).tier;
      const zResPen = campaignResPenalty(zAreaLvl, areaLevel(hero.deep || 1));
      const zElem = ELEM_META[zReg.elemThreat];

      const infoBar = el(
        'div',
        'surge-badge',
        `<b>${zReg.name}</b> (${zReg.act} · Lv ${zReg.minLvl}+) · Elemental Threat: <b style="color:${zElem.color}">${zElem.name}</b>` +
          (zResPen > 0 ? ` · Campaign Res Penalty: <b style="color:#ff5d6c">-${zResPen}%</b>` : '') +
          (zSpike > 0
            ? ` · <b style="color:#ff9a47">Ascendancy Power Spike T${zSpike} Active!</b>${(hero.trials || 0) < zSpike ? ' (Unascended — High Danger!)' : ''}`
            : '')
      );
      menu.appendChild(infoBar);

      const wrapMap = el('div', 'world-map-wrap zone-map-wrap');
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 960 340');
      svg.setAttribute('class', 'world-map-svg');

      // Illustrated Cartographic Zone Sub-Map Backdrop with elevation contours, ridges & compass
      const zBgMarkup =
        `<defs>` +
        `<radialGradient id="zRad" cx="50%" cy="46%" r="65%"><stop offset="0%" stop-color="${zReg.palette.skyBot}"/><stop offset="100%" stop-color="${zReg.palette.floorFill}"/></radialGradient>` +
        `</defs>` +
        `<rect x="0" y="0" width="960" height="340" fill="url(#zRad)"/>` +
        `<path d="M 35 280 Q 170 210 340 245 T 670 220 T 930 265 L 930 325 L 35 325 Z" fill="${zReg.palette.midLayer}" opacity="0.48"/>` +
        `<path d="M 25 110 Q 210 55 440 90 T 880 65 L 935 125 L 935 285 Q 700 315 480 285 T 40 295 Z" fill="${zReg.palette.farLayer}" opacity="0.52" stroke="${zReg.palette.accent}" stroke-opacity="0.24" stroke-width="1.5"/>` +
        `<path d="M 90 150 Q 280 105 490 135 T 850 115" fill="none" stroke="${zReg.palette.accent}" stroke-opacity="0.16" stroke-width="1.2" stroke-dasharray="3 4"/>` +
        `<path d="M 110 225 Q 340 190 540 218 T 845 198" fill="none" stroke="${zReg.palette.accent}" stroke-opacity="0.14" stroke-width="1.2" stroke-dasharray="3 4"/>` +
        `<rect x="10" y="10" width="940" height="320" fill="none" stroke="${zReg.palette.accent}" stroke-opacity="0.32" stroke-width="1.2"/>` +
        `<g transform="translate(912,48)" opacity="0.65"><circle r="18" fill="none" stroke="${zReg.palette.accent}" stroke-width="1"/><polygon points="0,-16 3.5,-3 0,-6 -3.5,-3" fill="#ffe066"/><polygon points="0,16 3.5,3 0,6 -3.5,3" fill="${zReg.palette.accent}"/><text x="0" y="-21" fill="#ffe066" font-size="8" text-anchor="middle" font-weight="bold">N</text></g>`;
      svg.insertAdjacentHTML('beforeend', zBgMarkup);

      // Zone Sub-Map Fog-of-War: Hide Secret Bosses completely & hide unvisited pathways until discovered!
      const visitedPoiMap = hero.visitedPois || {};
      const visiblePois = zPois.filter((p, idx) => idx === 0 || !!visitedPoiMap[`${zReg.id}:${p.kind}`] || !!visitedPoiMap[p.id]);

      // Connect ONLY discovered POIs with dashed trails (no unvisited pathways shown!)
      for (let i = 0; i < visiblePois.length - 1; i++) {
        const ln = document.createElementNS(svgNS, 'line');
        ln.setAttribute('x1', String(visiblePois[i].mapX));
        ln.setAttribute('y1', String(visiblePois[i].mapY));
        ln.setAttribute('x2', String(visiblePois[i + 1].mapX));
        ln.setAttribute('y2', String(visiblePois[i + 1].mapY));
        ln.setAttribute('stroke', zReg.palette.accent);
        ln.setAttribute('stroke-opacity', '0.52');
        ln.setAttribute('stroke-width', '2.5');
        ln.setAttribute('stroke-dasharray', '6 5');
        svg.appendChild(ln);
      }

      if (!selectedZoneNodeId || selectedZoneNodeId.startsWith('sb:') || !visiblePois.some((p) => 'poi:' + p.id === selectedZoneNodeId)) {
        selectedZoneNodeId = visiblePois[0] ? 'poi:' + visiblePois[0].id : '';
      }

      // Draw ONLY Discovered Zone POIs (Secret Bosses are strictly omitted from Zone Sub-Maps!)
      visiblePois.forEach((poi) => {
        const nodeKey = 'poi:' + poi.id;
        const isSel = selectedZoneNodeId === nodeKey;
        const col =
          poi.kind === 'cursed_altar'
            ? '#d9a8ff'
            : poi.kind === 'reliquary'
              ? '#7fe0ff'
              : poi.kind === 'gauntlet'
                ? '#ffe066'
                : poi.kind === 'trial'
                  ? '#ff9a47'
                  : '#54d17a';
        const iconTxt =
          poi.kind === 'cursed_altar'
            ? '✦'
            : poi.kind === 'reliquary'
              ? '◆'
              : poi.kind === 'gauntlet'
                ? '⚔'
                : poi.kind === 'trial'
                  ? '▲'
                  : '◎';

        const gp = document.createElementNS(svgNS, 'g');
        gp.setAttribute('style', 'cursor:pointer');
        gp.onclick = () => {
          selectedZoneNodeId = nodeKey;
          worldMapMenu(backFn);
        };
        if (isSel) {
          const halo = document.createElementNS(svgNS, 'circle');
          halo.setAttribute('cx', String(poi.mapX));
          halo.setAttribute('cy', String(poi.mapY));
          halo.setAttribute('r', '26');
          halo.setAttribute('fill', 'none');
          halo.setAttribute('stroke', '#f2c14e');
          halo.setAttribute('stroke-width', '2.5');
          gp.appendChild(halo);
        }
        const circ = document.createElementNS(svgNS, 'circle');
        circ.setAttribute('cx', String(poi.mapX));
        circ.setAttribute('cy', String(poi.mapY));
        circ.setAttribute('r', '19');
        circ.setAttribute('fill', '#161b2c');
        circ.setAttribute('stroke', col);
        circ.setAttribute('stroke-width', '3');
        gp.appendChild(circ);

        const sym = document.createElementNS(svgNS, 'text');
        sym.setAttribute('x', String(poi.mapX));
        sym.setAttribute('y', String(poi.mapY + 5));
        sym.setAttribute('fill', col);
        sym.setAttribute('font-size', '14');
        sym.setAttribute('font-weight', 'bold');
        sym.setAttribute('text-anchor', 'middle');
        sym.textContent = iconTxt;
        gp.appendChild(sym);

        const nm = document.createElementNS(svgNS, 'text');
        nm.setAttribute('x', String(poi.mapX));
        nm.setAttribute('y', String(poi.mapY + 34));
        nm.setAttribute('fill', '#eef0f7');
        nm.setAttribute('font-size', '11');
        nm.setAttribute('font-weight', 'bold');
        nm.setAttribute('text-anchor', 'middle');
        nm.textContent = poi.name;
        gp.appendChild(nm);

        const sub = document.createElementNS(svgNS, 'text');
        sub.setAttribute('x', String(poi.mapX));
        sub.setAttribute('y', String(poi.mapY - 24));
        sub.setAttribute('fill', col);
        sub.setAttribute('font-size', '10');
        sub.setAttribute('text-anchor', 'middle');
        sub.textContent = poi.kind.replace('_', ' ').toUpperCase();
        gp.appendChild(sub);
        svg.appendChild(gp);
      });

      wrapMap.appendChild(svg);
      menu.appendChild(wrapMap);

      // Selected Discovered Zone Node Detail Card
      if (selectedZoneNodeId.startsWith('poi:')) {
        const poi = visiblePois.find((p) => p.id === selectedZoneNodeId.slice(4));
        if (poi) {
          const pDepth = Math.max(1, zReg.baseDepth + poi.depthOffset);
          const det = el(
            'div',
            'asc-card active',
            `<h3><span style="color:${zReg.palette.accent}">${poi.name}</span> · ${poi.kind.replace('_', ' ').toUpperCase()} · Depth ${pDepth} (Area Lv ${areaLevel(pDepth)})</h3>` +
              `<p>${poi.desc}</p>` +
              `<p class="dim">Uncharted trails and hidden chambers remain shrouded in Fog-of-War until explored on foot.</p>`
          );
          const actRow = el('div', 'item-actions');
          if (poi.kind === 'trial' && poi.trialTier) {
            const trCfg = TRIAL_CONFIGS[poi.trialTier - 1];
            const canTr = sandboxActive || hero.lvl >= trCfg.reqLvl;
            const trB = btn(
              canTr ? `Enter Ascendancy Rite ${trCfg.tier}: ${trCfg.name}` : `Requires Hero Lv ${trCfg.reqLvl}`,
              () => startRun(pDepth, trCfg.tier, zReg.id)
            );
            if (!canTr) trB.disabled = true;
            actRow.appendChild(trB);
          } else {
            const goB = btn(
              zUnlocked ? `Travel to ${poi.name} (Depth ${pDepth})` : `Unlock Zone at Lv ${zReg.minLvl}`,
              () => startRun(pDepth, 0, zReg.id, undefined, poi.kind)
            );
            if (!zUnlocked) goB.disabled = true;
            actRow.appendChild(goB);
          }
          actRow.appendChild(btn('Back to World Atlas', () => { mapTab = 'atlas'; worldMapMenu(backFn); }));
          det.appendChild(actRow);
          menu.appendChild(det);
        }
      }
      return;
    }

    // ===== ILLUSTRATED CARTOGRAPHIC WORLD ATLAS WITH FOG-OF-WAR =====
    const wrapMap = el('div', 'world-map-wrap');
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 960 360');
    svg.setAttribute('class', 'world-map-svg');

    // Deep bathymetric Cistern Sea, sculpted Residue continent, coastal elevation rings, river channels & compass rose
    const atlasBaseMarkup =
      `<defs>` +
      `<linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0e1424"/><stop offset="50%" stop-color="#131c30"/><stop offset="100%" stop-color="#0b101d"/></linearGradient>` +
      `<linearGradient id="landGrad" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0%" stop-color="#242c40"/><stop offset="35%" stop-color="#222a3e"/><stop offset="70%" stop-color="#262438"/><stop offset="100%" stop-color="#1f2c3b"/></linearGradient>` +
      `<radialGradient id="fogGrad" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#1a2033" stop-opacity="0.96"/><stop offset="70%" stop-color="#121726" stop-opacity="0.88"/><stop offset="100%" stop-color="#0d111d" stop-opacity="0"/></radialGradient>` +
      `</defs>` +
      `<rect x="0" y="0" width="960" height="360" fill="url(#seaGrad)"/>` +
      // Subtle maritime rhumb lines & bathymetry rings
      `<g stroke="#2a3859" stroke-opacity="0.28" fill="none" stroke-width="1">` +
      `<path d="M 0 180 L 960 180 M 480 0 L 480 300 M 140 0 L 820 300 M 820 0 L 140 300"/>` +
      `<ellipse cx="490" cy="158" rx="448" ry="132" stroke-dasharray="4 6"/>` +
      `<ellipse cx="490" cy="158" rx="464" ry="142" stroke-opacity="0.16"/>` +
      `</g>` +
      // Sculpted Residue Continent Mass (Outer Shelf + Main Land + Highland Contours)
      `<path d="M 42 184 Q 56 105 140 76 Q 235 42 360 52 Q 485 30 618 46 Q 748 34 868 68 Q 934 94 926 174 Q 920 250 842 276 Q 718 294 585 278 Q 440 296 310 274 Q 178 286 94 252 Q 36 226 42 184 Z" fill="#172033" stroke="#3c5078" stroke-opacity="0.45" stroke-width="2"/>` +
      `<path d="M 56 180 Q 72 114 152 86 Q 246 56 364 64 Q 484 44 612 58 Q 742 46 854 78 Q 914 102 908 172 Q 902 238 832 262 Q 716 278 584 264 Q 442 280 314 260 Q 186 270 108 240 Q 52 216 56 180 Z" fill="url(#landGrad)" stroke="#5b6e99" stroke-opacity="0.38" stroke-width="1.4"/>` +
      // Interior mountain ridges & Cistern runoff rivers
      `<path d="M 160 135 Q 250 112 340 138 T 540 124 T 760 138" fill="none" stroke="#6f87b8" stroke-opacity="0.2" stroke-width="2"/>` +
      `<path d="M 210 218 Q 340 198 480 212 T 785 202" fill="none" stroke="#547aa8" stroke-opacity="0.22" stroke-width="1.8"/>` +
      `<path d="M 852 150 Q 740 158 630 148 T 410 170 T 175 186 T 66 190" fill="none" stroke="#6ec7eb" stroke-opacity="0.18" stroke-width="2.4"/>` +
      // Cartographic border frame & Compass Rose (bottom-right)
      `<rect x="8" y="8" width="944" height="292" fill="none" stroke="#47557a" stroke-opacity="0.48" stroke-width="1.2"/>` +
      `<g transform="translate(918,266)" opacity="0.82"><circle r="19" fill="#121829" stroke="#6c7da6" stroke-width="1.2"/><polygon points="0,-17 3.5,-3 0,-6 -3.5,-3" fill="#ffe066"/><polygon points="0,17 3.5,3 0,6 -3.5,3" fill="#6c7da6"/><polygon points="-17,0 -3,-3.5 -6,0 -3,3.5" fill="#6c7da6"/><polygon points="17,0 3,-3.5 6,0 3,3.5" fill="#6c7da6"/><text x="0" y="-21" fill="#ffe066" font-size="8" font-weight="bold" text-anchor="middle">N</text></g>`;
    svg.insertAdjacentHTML('beforeend', atlasBaseMarkup);

    // Dry Harbor Home Sanctuary Port on Western Shore (clickable to return to Dry Harbor!)
    const dhG = document.createElementNS(svgNS, 'g');
    dhG.setAttribute('style', 'cursor:pointer');
    dhG.onclick = () => {
      if (S.mode === 'run') toHub();
      else closeMenu();
    };
    dhG.innerHTML =
      `<path d="M 40 184 L 78 172 L 90 192 L 46 196 Z" fill="#3a2d24" stroke="#f2c14e" stroke-width="1.4"/>` +
      `<path d="M 46 174 L 64 162 L 82 174 Z" fill="#d9a441" stroke="#ffe599" stroke-width="1"/>` +
      `<circle cx="64" cy="182" r="5" fill="#ffe066"/>` +
      `<text x="64" y="210" fill="#ffe066" font-size="10" font-weight="bold" text-anchor="middle">DRY HARBOR</text>` +
      `<text x="64" y="220" fill="#98a1bd" font-size="8.5" text-anchor="middle">Safe Awning</text>`;
    svg.appendChild(dhG);

    // Charted route from Dry Harbor to Act 1
    const firstReg = REGIONS[REGION_ORDER[0]];
    if (firstReg) {
      svg.insertAdjacentHTML(
        'beforeend',
        `<path d="M 86 184 Q ${(86 + firstReg.mapX) / 2} ${(184 + firstReg.mapY) / 2 - 14} ${firstReg.mapX} ${firstReg.mapY}" fill="none" stroke="#f2c14e" stroke-opacity="0.58" stroke-width="2.4" stroke-dasharray="5 4"/>`
      );
    }

    // Region route edges (only draw routes connecting revealed regions!)
    REGION_ORDER.forEach((rid) => {
      if (!isRegionRevealed(rid)) return;
      const a = REGIONS[rid];
      a.nextRoutes.forEach((nid) => {
        if (nid === rid || !isRegionRevealed(nid)) return;
        const b = REGIONS[nid];
        if (!b || a.mapX > b.mapX) return;
        const bothVisited = visitedSet.has(rid) && visitedSet.has(nid);
        const mx = (a.mapX + b.mapX) / 2;
        const my = (a.mapY + b.mapY) / 2 - 16;
        const pth = document.createElementNS(svgNS, 'path');
        pth.setAttribute('d', `M ${a.mapX} ${a.mapY} Q ${mx} ${my} ${b.mapX} ${b.mapY}`);
        pth.setAttribute('fill', 'none');
        pth.setAttribute('stroke', bothVisited ? '#85a2db' : '#586991');
        pth.setAttribute('stroke-width', bothVisited ? '2.8' : '2');
        pth.setAttribute('stroke-dasharray', bothVisited ? '' : '6 5');
        svg.appendChild(pth);
      });
    });

    // Helper: Miniature illustrated landmark SVG per Residue region
    const regionLandmarkSVG = (rid: RegionId, mx: number, my: number, accent: string): string => {
      const rId = RAIN_BY_REGION[rid]?.id || 'salt';
      if (rId === 'salt') {
        // White petrified orchard trees
        return `<g transform="translate(${mx},${my - 2})" opacity="0.92"><line x1="-11" y1="6" x2="-11" y2="-4" stroke="#d8e4f0" stroke-width="2"/><circle cx="-11" cy="-6" r="5" fill="#eaf3fc"/><line x1="10" y1="6" x2="10" y2="-2" stroke="#c3d4e6" stroke-width="1.8"/><circle cx="10" cy="-4" r="4" fill="#d8e7f5"/></g>`;
      }
      if (rId === 'glass') {
        // Jagged prismatic crystal spires
        return `<g transform="translate(${mx},${my})"><polygon points="-13,8 -8,-11 -3,8" fill="#58b8db" stroke="#bdf2ff" stroke-width="0.9"/><polygon points="2,8 8,-14 14,8" fill="#7fe0ff" stroke="#ffffff" stroke-width="0.9"/></g>`;
      }
      if (rId === 'ink') {
        // Flooded archive library dome & stacks
        return `<g transform="translate(${mx},${my})"><path d="M -13 8 L -13 -1 Q 0 -14 13 -1 L 13 8 Z" fill="#2c385e" stroke="#9cb4ff" stroke-width="1.1"/><rect x="-7" y="1" width="14" height="7" fill="#182038"/></g>`;
      }
      if (rId === 'wax') {
        // Melted candle towers with golden flames
        return `<g transform="translate(${mx},${my})"><rect x="-11" y="-5" width="7" height="13" fill="#d9b589" stroke="#593822" stroke-width="0.8"/><rect x="4" y="-8" width="7" height="16" fill="#e6c69c" stroke="#593822" stroke-width="0.8"/><polygon points="-7.5,-11 -5,-5 -10,-5" fill="#ff9a47"/><polygon points="7.5,-15 10,-8 5,-8" fill="#ffe066"/></g>`;
      }
      if (rId === 'rust') {
        // Riveted iron aqueduct & gear silhouette
        return `<g transform="translate(${mx},${my})"><path d="M -14 8 L -14 -4 L 14 -4 L 14 8 M -8 8 L -8 0 Q 0 -4 8 0 L 8 8" fill="none" stroke="#d97a47" stroke-width="2.2"/><circle cx="0" cy="-8" r="4.5" fill="none" stroke="#ff9a47" stroke-width="1.5"/></g>`;
      }
      if (rId === 'hush') {
        // Twin pale silent monoliths
        return `<g transform="translate(${mx},${my})"><polygon points="-12,8 -10,-12 -4,-10 -5,8" fill="#c7cfe0"/><polygon points="5,8 4,-13 11,-11 12,8" fill="#9ea8bf"/></g>`;
      }
      // Clear Rain: Cistern Spillway arches
      return `<g transform="translate(${mx},${my})"><path d="M -14 8 L -14 -7 L 14 -7 L 14 8" fill="#3a6385" stroke="${accent}" stroke-width="1.2"/><rect x="-8" y="-3" width="16" height="11" fill="#8ce4ff" opacity="0.72"/></g>`;
    };

    // Region nodes: Revealed regions show rich illustrated landmarks & interactive sub-map entry;
    // Unreached future acts stay shrouded in Cistern Storm Fog!
    REGION_ORDER.forEach((rid) => {
      const reg = REGIONS[rid];
      const revealed = isRegionRevealed(rid);
      const visited = visitedSet.has(rid);
      const isNext = nextFrontierSet.has(rid);

      if (!revealed) {
        // Uncharted Cistern Fog-of-War cloud bank (non-clickable, no spoilers)
        const fogG = document.createElementNS(svgNS, 'g');
        fogG.innerHTML =
          `<circle cx="${reg.mapX}" cy="${reg.mapY}" r="54" fill="url(#fogGrad)"/>` +
          `<ellipse cx="${reg.mapX - 18}" cy="${reg.mapY - 6}" rx="28" ry="18" fill="#182034" opacity="0.82"/>` +
          `<ellipse cx="${reg.mapX + 16}" cy="${reg.mapY + 6}" rx="30" ry="18" fill="#13192b" opacity="0.86"/>` +
          `<text x="${reg.mapX}" y="${reg.mapY + 3}" fill="#606d91" font-size="11" font-weight="bold" text-anchor="middle">???</text>` +
          `<text x="${reg.mapX}" y="${reg.mapY + 18}" fill="#495370" font-size="8.5" text-anchor="middle">Uncharted Residue</text>`;
        svg.appendChild(fogG);
        return;
      }

      const isCur = rid === curRegion;
      const isSel = rid === selectedMapRegion;
      const zBosses = SECRET_BOSSES.filter((sb) => sb.region === rid);
      const zSlain = zBosses.filter((sb) => hero.secretBosses && hero.secretBosses[sb.id]).length;
      const gn = document.createElementNS(svgNS, 'g');
      gn.setAttribute('style', 'cursor:pointer');
      gn.onclick = () => {
        sfx('ui_tab');
        selectedMapRegion = rid;
        mapTab = rid;
        selectedZoneNodeId = '';
        worldMapMenu(backFn);
      };

      // Biome terrain patch aura under the node
      const patch = document.createElementNS(svgNS, 'ellipse');
      patch.setAttribute('cx', String(reg.mapX));
      patch.setAttribute('cy', String(reg.mapY + 2));
      patch.setAttribute('rx', '42');
      patch.setAttribute('ry', '26');
      patch.setAttribute('fill', reg.palette.skyBot);
      patch.setAttribute('fill-opacity', visited ? '0.45' : '0.24');
      patch.setAttribute('stroke', reg.palette.accent);
      patch.setAttribute('stroke-opacity', visited ? '0.35' : '0.18');
      patch.setAttribute('stroke-dasharray', visited ? '' : '4 3');
      gn.appendChild(patch);

      if (isCur || isSel) {
        const halo = document.createElementNS(svgNS, 'circle');
        halo.setAttribute('cx', String(reg.mapX));
        halo.setAttribute('cy', String(reg.mapY));
        halo.setAttribute('r', '26');
        halo.setAttribute('fill', 'none');
        halo.setAttribute('stroke', isSel ? '#f2c14e' : '#54d17a');
        halo.setAttribute('stroke-width', '2.5');
        gn.appendChild(halo);
      }

      // Medallion disc + illustrated biome landmark icon
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', String(reg.mapX));
      c.setAttribute('cy', String(reg.mapY));
      c.setAttribute('r', '20');
      c.setAttribute('fill', visited ? reg.palette.floorFill : '#151927');
      c.setAttribute('stroke', isNext ? '#ffe066' : reg.palette.accent);
      c.setAttribute('stroke-width', isNext ? '2.5' : '2.8');
      gn.appendChild(c);

      gn.insertAdjacentHTML('beforeend', regionLandmarkSVG(rid, reg.mapX, reg.mapY, reg.palette.accent));

      // Crisp name banner & status
      const lbl = document.createElementNS(svgNS, 'text');
      lbl.setAttribute('x', String(reg.mapX));
      lbl.setAttribute('y', String(reg.mapY + 33));
      lbl.setAttribute('fill', isNext ? '#ffe599' : '#eef2fa');
      lbl.setAttribute('font-size', '11.5');
      lbl.setAttribute('font-weight', 'bold');
      lbl.setAttribute('text-anchor', 'middle');
      lbl.textContent = reg.name;
      gn.appendChild(lbl);

      const subLbl = document.createElementNS(svgNS, 'text');
      subLbl.setAttribute('x', String(reg.mapX));
      subLbl.setAttribute('y', String(reg.mapY + 44));
      subLbl.setAttribute('fill', '#a9b4d1');
      subLbl.setAttribute('font-size', '9.5');
      subLbl.setAttribute('text-anchor', 'middle');
      subLbl.textContent = isNext ? `NEXT · Lv ${reg.minLvl}+` : `Lv ${reg.minLvl}+ · ${ELEM_META[reg.elemThreat].name}`;
      gn.appendChild(subLbl);

      const bLbl = document.createElementNS(svgNS, 'text');
      bLbl.setAttribute('x', String(reg.mapX));
      bLbl.setAttribute('y', String(reg.mapY - 25));
      bLbl.setAttribute('fill', isNext ? '#ffe066' : '#54d17a');
      bLbl.setAttribute('font-size', '9.5');
      bLbl.setAttribute('font-weight', 'bold');
      bLbl.setAttribute('text-anchor', 'middle');
      bLbl.textContent = isNext ? 'NEW FRONTIER' : 'EXPLORED';
      gn.appendChild(bLbl);

      svg.appendChild(gn);
    });

    // Ascendancy Trial Rift strip at bottom of Atlas
    TRIAL_CONFIGS.forEach((tr, ti) => {
      const tx = 140 + ti * 225;
      const ty = 328;
      const cleared = (hero.trials || 0) >= tr.tier;
      const ready = (hero.lvl >= tr.reqLvl || sandboxActive) && (hero.trials || 0) === tr.tier - 1;
      const gt = document.createElementNS(svgNS, 'g');
      gt.setAttribute('style', 'cursor:pointer');
      gt.onclick = () => {
        if (hero.lvl >= tr.reqLvl || sandboxActive) startRun(Math.max(1, Math.round(tr.reqLvl / 5) + 1), tr.tier);
      };
      const r = document.createElementNS(svgNS, 'rect');
      r.setAttribute('x', String(tx - 95));
      r.setAttribute('y', String(ty - 17));
      r.setAttribute('width', '190');
      r.setAttribute('height', '34');
      r.setAttribute('fill', cleared ? '#1b2c25' : ready ? '#352218' : '#181c2b');
      r.setAttribute('stroke', cleared ? '#54d17a' : ready ? '#ff9a47' : '#3d4766');
      r.setAttribute('stroke-width', ready || cleared ? '2' : '1.5');
      gt.appendChild(r);

      const txt = document.createElementNS(svgNS, 'text');
      txt.setAttribute('x', String(tx));
      txt.setAttribute('y', String(ty - 1));
      txt.setAttribute('fill', cleared ? '#54d17a' : ready ? '#ff9a47' : '#98a1bd');
      txt.setAttribute('font-size', '11');
      txt.setAttribute('font-weight', 'bold');
      txt.setAttribute('text-anchor', 'middle');
      txt.textContent = `Rite ${tr.tier} · Lv ${tr.reqLvl}+ ${cleared ? '✓' : ready ? 'READY' : 'LOCKED'}`;
      gt.appendChild(txt);

      const sub = document.createElementNS(svgNS, 'text');
      sub.setAttribute('x', String(tx));
      sub.setAttribute('y', String(ty + 11));
      sub.setAttribute('fill', '#c2c8db');
      sub.setAttribute('font-size', '10');
      sub.setAttribute('text-anchor', 'middle');
      sub.textContent = tr.name;
      gt.appendChild(sub);
      svg.appendChild(gt);
    });

    wrapMap.appendChild(svg);
    menu.appendChild(wrapMap);

    const selReg = REGIONS[selectedMapRegion];
    const selUnlocked = maxUnlockedLvl >= selReg.minLvl;
    const enterDepth = Math.max(selReg.baseDepth, selReg.id === 'whisperwood' ? 1 : selReg.baseDepth);
    const det = el(
      'div',
      'asc-card active',
      `<h3><span style="color:${selReg.palette.accent}">${selReg.name}</span> · ${selReg.act} · Area Lv ${selReg.minLvl}+ (Depth ${enterDepth})</h3>` +
        `<p>${selReg.desc}</p>` +
        `<p class="dim">Boss: <b>${selReg.bossName}</b> · Element: <b style="color:${ELEM_META[selReg.elemThreat].color}">${ELEM_META[selReg.elemThreat].name}</b> · Connected Exits: ${selReg.nextRoutes.map((r) => REGIONS[r].name).join(', ')}</p>`
    );
    const actRow = el('div', 'item-actions');
    actRow.appendChild(
      btn(`Open ${selReg.name} Sub-Map`, () => {
        mapTab = selReg.id;
        selectedZoneNodeId = '';
        worldMapMenu(backFn);
      })
    );
    const goBtn = btn(selUnlocked ? `Travel to ${selReg.name} (Depth ${enterDepth})` : `Unlock at Lv ${selReg.minLvl}`, () =>
      startRun(enterDepth, 0, selReg.id)
    );
    if (!selUnlocked) goBtn.disabled = true;
    actRow.appendChild(goBtn);
    det.appendChild(actRow);
    menu.appendChild(det);

    // Map Modifier Device directly accessible from World Atlas too
    menu.appendChild(renderMapModsPanel(() => worldMapMenu(backFn, 'atlas')));
  }

  function portalMenu() {
    S.closable = true;
    ensureCharShape(hero);
    const maxD = sandboxActive ? Math.max(24, hero.deep || 1) : Math.max(1, hero.deep || 1);
    const maxUnlockedLvl = sandboxActive ? 100 : Math.max(hero.lvl || 1, areaLevel(maxD + 1));
    show(
      `<h2>Descent Portal · Campaign Frontier</h2><p class="dim">Climb high canopies, descend sunken crypts, and branch between regions at room exits. Max Lv ${MAX_LEVEL} · Bonus Points: ${hero.bonusPts || 0}/${MAX_BONUS_PTS}.</p>`,
      [
        ['Cancel', closeMenu],
        ['Interactive World Map [M]', () => worldMapMenu(portalMenu)]
      ]
    );

    // Quick Ascendancy Rites section
    const curTrials = hero.trials || 0;
    const ascBox = el(
      'div',
      'asc-guide-box',
      `<b>Ascendancy Rites (${curTrials}/4 Cleared)</b> · Complete Rites at Lv 25, 50, 75, and 85 to unlock your Subclass and earn up to 4 Ascendancy Points. Find glowing orange <b>Trial Rift Altars</b> in Lv 25+ rooms or enter directly below.`
    );
    const trRow = el('div', 'item-actions');
    TRIAL_CONFIGS.forEach((tr) => {
      const cleared = curTrials >= tr.tier;
      const canEnter = hero.lvl >= tr.reqLvl || sandboxActive;
      const tb = btn(
        cleared ? `Rite ${tr.tier} ✓ (${tr.name})` : canEnter ? `Enter Rite ${tr.tier} (Lv ${tr.reqLvl})` : `Rite ${tr.tier} (Lv ${tr.reqLvl})`,
        () => startRun(Math.max(1, Math.round(tr.reqLvl / 5) + 1), tr.tier)
      );
      if (!canEnter) tb.disabled = true;
      trRow.appendChild(tb);
    });
    ascBox.appendChild(trRow);
    menu.appendChild(ascBox);

    menu.appendChild(el('h3', null, 'Campaign Regions (Forestry & Dungeons)'));
    const regGrid = el('div', 'region-grid');
    REGION_ORDER.forEach((rid) => {
      const reg = REGIONS[rid];
      const unlocked = maxUnlockedLvl >= reg.minLvl;
      const enterDepth = Math.max(reg.baseDepth, rid === 'whisperwood' ? 1 : reg.baseDepth);
      const card = el(
        'div',
        'region-card' + (unlocked ? '' : ' dim'),
        `<b style="color:${unlocked ? reg.palette.accent : '#7a829e'}">${reg.name}</b>` +
          `<small class="dim" style="display:block">${reg.act} · Lv ${reg.minLvl}+ (Depth ${enterDepth}) · Boss: ${reg.bossName}</small>` +
          `<p style="margin:4px 0 6px;font-size:12px">${reg.desc}</p>`
      );
      const b = btn(unlocked ? `Enter ${reg.name}` : `Reach Lv ${reg.minLvl} to unlock`, () =>
        startRun(enterDepth, 0, reg.id)
      );
      if (!unlocked) b.disabled = true;
      card.appendChild(b);
      regGrid.appendChild(card);
    });
    menu.appendChild(regGrid);

    menu.appendChild(el('h3', null, 'Direct Depth Jump'));
    const row = el('div');
    const depths = [1];
    for (let d = 2; d <= maxD + 1; d++) if (d <= 6 || d % 2 === 0 || d === maxD + 1) depths.push(d);
    depths.forEach((d) => {
      const hasBonus = DEPTH_BONUS_MILESTONES.indexOf(d) >= 0 && !(hero.bonusMilestones && hero.bonusMilestones['d_' + d]);
      row.appendChild(btn(`Depth ${d} (Lv ${areaLevel(d)})${hasBonus ? ' ★+1 Pt' : ''}`, () => startRun(d)));
    });
    menu.appendChild(row);
  }

  function itemCard(it: any, actions?: [string, () => void][]) {
    const sz = itemSize(it);
    const d = el('div', 'item b' + it.rar + (it.corrupted ? ' corrupted-item' : ''));
    const parts = partNames(it.base);
    const rarName = ['Common', 'Uncommon', 'Magic', 'Rare', 'Unique'][it.rar];
    const pTierTag = it.pinnacleTier ? ` · <span style="color:#ff9a47">Pinnacle T${it.pinnacleTier}</span>` : '';
    const corrTag = it.corrupted ? ' <span style="color:#ff3b5c;font-weight:700">[CORRUPTED]</span>' : '';
    const baseMeta = BASES[it.base] || BASES.ring;
    let h = `<div style="display:flex;gap:8px;align-items:center"><div style="flex:0 0 auto;background:#161925;border:1px solid ${it.corrupted ? '#ff3b5c' : '#3d4766'};padding:3px;position:relative">${itemSVG(it, 28)}${socketsHTML(it)}</div><div><b class="r${it.rar}">${it.name}</b>${corrTag}<small>${rarName} ${baseMeta.name} (${sz.w}x${sz.h}) · iLvl ${it.ilvl} · Req Lv ${it.req}${pTierTag}</small></div></div>`;
    const im = implicit(it);
    if (im) h += `<div style="margin-top:4px">${im.t}</div>`;
    if (it.corruptImplicit && it.corruptImplicit.label) {
      h += `<div style="margin-top:3px;color:#ff4d79;font-weight:700">✦ ${it.corruptImplicit.label}</div>`;
    }
    if (it.base === 'flask' && it.flaskKind && FLASK_TYPES[it.flaskKind as FlaskKind]) {
      const ftd = FLASK_TYPES[it.flaskKind as FlaskKind];
      h += `<div style="margin-top:3px;font-size:11px;color:${ftd.color}"><b>${ftd.name}:</b> ${ftd.desc}</div>`;
    }
    it.mods.forEach((m: any) => {
      const t = ALL_MODS[m[0]];
      if (t) {
        const pLbl = m[2] === 0 ? parts[0] : parts[1];
        const tStr = m[3] === 'U' ? 'Unique' : 'T' + m[3];
        const lockTag = m[4] ? ' <span class="locked-mod-tag">[LOCKED]</span>' : '';
        h += `<div class="r${Math.min(3, Math.max(1, it.rar))}"><span class="part-tag">[${pLbl}]</span> +${m[1]}${t[4]} <span class="tier-tag">[${tStr}]</span>${lockTag}</div>`;
      }
    });
    if (it.utext) h += `<div class="r4" style="margin-top:3px">${it.utext}</div>`;
    if (it.sock) {
      h += `<div style="margin-top:4px;font-size:11px">Sockets (${it.runes.length}/${it.sock}): `;
      for (let i = 0; i < it.sock; i++) {
        const rk = it.runes[i];
        if (rk && RUNES[rk])
          h += `<span class="rune-pill" style="border-color:${RUNES[rk].color}"><svg viewBox="0 0 16 16" width="12" height="12">${RUNES[rk].svg}</svg>${RUNES[rk].name}</span>`;
        else h += '<span class="rune-pill dim">[empty]</span>';
      }
      h += '</div>';
    }
    if (it.corrupted) {
      h += `<div style="margin-top:4px;font-size:11px;color:#ff5d6c;font-weight:700">CORRUPTED — Permanently locked against crafting or rune changes.</div>`;
    }
    d.innerHTML = h;
    if (actions && actions.length) {
      const actWrap = el('div', 'item-actions');
      actions.forEach((a) => actWrap.appendChild(btn(a[0], a[1])));
      d.appendChild(actWrap);
    }
    return d;
  }

  function bagMenu() {
    S.closable = true;
    hero.runes = hero.runes || {};
    ensureCharShape(hero);
    const top = menu.scrollTop,
      s = stats(),
      inHub = S.mode === 'hub';
    const hasAscAccess = (hero.trials || 0) >= 1 || !!hero.asc;
    const egUnl = isEndgameUnlocked(hero);
    const setEqCount = SET_SLOTS.filter((sl) => hero.setGear && hero.setGear[sl.id]).length;
    const heldDrag = drag && drag.from.type === 'cursor' ? drag : null;
    if (!heldDrag) cancelOrReturnDrag();
    hideItemPopover();
    bagHandlers = null;
    menu.innerHTML = '';
    menu.hidden = false;
    mouse = false;
    menu.appendChild(renderGameNavBar(bagTab as GameNavTab));
    if (noticeMsg) {
      const nb = el('div', 'notice-bar');
      nb.textContent = noticeMsg;
      menu.appendChild(nb);
      noticeMsg = '';
    }

    const hearts = '♥'.repeat(hero.lives ?? 3) + '♡'.repeat(Math.max(0, (hero.maxLives ?? 3) - (hero.lives ?? 3)));
    const resFmt = (lbl: string, val: number, raw: number, col: string) => {
      const over = raw > 75 ? ` <small class="dim">(${raw}%)</small>` : '';
      const negWarn = val < 0 ? ` <small style="color:#ff5d6c">(+${Math.abs(val)}%)</small>` : '';
      return `<span style="color:${val < 0 ? '#ff5d6c' : val >= 75 ? '#54d17a' : col}"><b>${lbl} ${val}%</b>${over}${negWarn}</span>`;
    };
    const raceName = RACES[(hero.race as RaceId) || 'human']?.name || 'Human';
    const hdr = el(
      'div',
      'hero-summary-strip',
      `<div class="hero-sum-top"><b>${hero.name}</b> <span class="dim">· ${raceName} ${className(hero)} · Lv</span> ${formatHeroLevelHTML(hero.lvl, hero.prestige)} · <span class="lives-pips">${hearts}</span> · <span style="color:#f2c14e">${hero.gold || 0}g</span> · <span style="color:#7fe0ff">${hero.shards || 0} Shards</span> · <span class="spite-tag">${save.spite || 0} Spite</span></div>` +
        `<div class="hero-sum-stats">DPS ${Math.round(s.damage)} (${Math.round(s.physDamage)}p + ${Math.round(s.elemDamage)}e) · ${(1 / s.cd).toFixed(1)}/s · Crit ${Number(s.crit.toFixed(1))}% · Life ${s.maxLife} · Armor ${s.armor} · STR ${Math.round(s.str)} / DEX ${Math.round(s.dex)} / INT ${Math.round(s.int)}</div>` +
        `<div class="res-strip">Res (Cap 75%${s.resPenalty > 0 ? ` · Pen -${s.resPenalty}%` : ''}${s.resChaosPenalty > 0 ? ` · Chaos -${s.resChaosPenalty}%` : ''}): ${resFmt('F', s.resFire, s.rawResFire, '#ff7a3d')} · ${resFmt('C', s.resCold, s.rawResCold, '#7fe0ff')} · ${resFmt('L', s.resLight, s.rawResLight, '#ffe066')} · ${resFmt('V', s.resVoid, s.rawResVoid, '#c98aff')} · ${resFmt('Ch', s.resChaos, s.rawResChaos, '#e056fd')}</div>`
    );
    menu.appendChild(hdr);

    function redo() {
      ensureCharShape(hero);
      ST = stats();
      P.hp = Math.min(P.hp, ST.maxLife);
      persist();
      bagMenu();
    }

    if (bagTab === 'tree') {
      cancelOrReturnDrag();
      const startId = startNodeForClass(hero.cls);
      const startNode = SKILL_WEB.byId[startId];
      const tag = `${hero.name}_${hero.cls}`;
      if (webView.heroTag !== tag) {
        webView.heroTag = tag;
        webView.cx = startNode ? startNode.x * 0.65 : 0;
        webView.cy = startNode ? startNode.y * 0.65 : 0;
        webView.zoom = 0.46;
        webView.selId = startId;
        webView.search = '';
        webView.popoverOpen = false;
        webView.showAsc = false;
      }
      if (!webView.selId || !SKILL_WEB.byId[webView.selId]) webView.selId = startId;

      const spent = spentTreePts(hero);
      const ascSummary = hasAscAccess
        ? ` · <b>Ascendancy:</b> ${hero.asc ? ASCENDANCIES[hero.asc].name : 'Unlocked!'} (${hero.ascPts}/${totalAscEarned(hero)} pts)`
        : ` · <b>Ascendancy:</b> Trial Rites at Lv 25/50/75/85`;
      menu.appendChild(
        el(
          'p',
          null,
          `<b>Passive Skill Web:</b> ${hero.treePts} available · Spent <b>${spent}/${MAX_TOTAL_PTS}</b> (Lv ${hero.lvl}/${MAX_LEVEL} + Bonus ${hero.bonusPts || 0}/${MAX_BONUS_PTS})${ascSummary}`
        )
      );

      const tb = el('div', 'web-toolbar');
      const searchIn = document.createElement('input');
      searchIn.id = 'web-search';
      searchIn.placeholder = 'Search node / stat / keystone...';
      searchIn.value = webView.search;
      tb.appendChild(searchIn);

      tb.appendChild(
        btn(
          webView.showAsc
            ? 'Back to Passive Web'
            : hasAscAccess
              ? `Ascendancy (${hero.ascPts || 0} Pts)`
              : `Ascendancy Guide (${hero.trials || 0}/4)`,
          () => {
            webView.showAsc = !webView.showAsc;
            webView.popoverOpen = false;
            bagMenu();
          }
        )
      );

      if (inHub) {
        const rCost = 25 + hero.lvl * 5;
        tb.appendChild(
          btn(`Respec Web (${rCost}g)`, () => {
            if (spent <= 0) return;
            if (hero.gold < rCost) {
              noticeMsg = `Need ${rCost}g to respec the web.`;
              bagMenu();
              return;
            }
            hero.gold -= rCost;
            hero.tree = { [startId]: 1 };
            webView.popoverOpen = false;
            redo();
          })
        );
      }
      menu.appendChild(tb);

      // Show Ascendancy Guide & Subclass Preview (and allocation once Trial I is cleared)
      if (webView.showAsc) {
        const ascSection = el('div', 'asc-card' + (hero.asc ? ' active' : ''));
        const classAscs = Object.keys(ASCENDANCIES)
          .map((k) => ASCENDANCIES[k])
          .filter((a) => a.cls === hero.cls);
        ascSection.innerHTML =
          `<h3>Ascendancy Rites (${hero.trials || 0}/4 Cleared · ${hero.ascPts || 0} Pts Available)</h3>` +
          `<div class="asc-guide-box"><b>How to Unlock Ascendancies:</b> Clear the 4 <b>Trial Rites</b> at <b>Lv 25, 50, 75, and 85</b> (+1 Ascendancy Point each = 4 max).<br>` +
          `Enter Trials through glowing orange <b>Trial Rift Altars</b> inside Lv 25+ exploration rooms, or launch unlocked Trials directly from the <b>World Map [M]</b> / Descent Portal.</div>`;

        if (!hasAscAccess) {
          const mapBtn = btn('Open World Map & Trial Rites [M]', () => worldMapMenu(() => bagMenu()));
          ascSection.appendChild(mapBtn);
          ascSection.appendChild(el('p', 'dim', `Preview all 3 ${className(hero)} Subclasses (unlocks after Trial I at Lv 25):`));
          classAscs.forEach((a) => {
            const card = el('div', 'asc-node', `<b class="r4">${a.name}</b><small class="dim" style="display:block;margin-bottom:4px">${a.tagline}</small>`);
            a.nodes.forEach((nd, ni) => {
              card.innerHTML += `<div style="font-size:11px;margin-top:2px"><span class="tier-tag">[Tier ${ni + 1}]</span> <b>${nd.name}:</b> ${nd.desc}</div>`;
            });
            ascSection.appendChild(card);
          });
        } else if (!hero.asc) {
          ascSection.appendChild(el('p', 'r3', `Choose your Subclass (${hero.ascPts} Ascendancy Pts ready):`));
          classAscs.forEach((a) => {
            const card = el('div', 'asc-node avail', `<b>${a.name}</b><small class="dim" style="display:block;margin-bottom:4px">${a.tagline}</small>`);
            a.nodes.forEach((nd, ni) => {
              card.innerHTML += `<div style="font-size:11px;margin-top:2px"><span class="tier-tag">[Tier ${ni + 1}]</span> <b>${nd.name}:</b> ${nd.desc}</div>`;
            });
            card.appendChild(
              btn('Choose ' + a.name, () => {
                hero.asc = a.id;
                hero.ascTree = {};
                redo();
              })
            );
            ascSection.appendChild(card);
          });
        } else {
          const curAsc = ASCENDANCIES[hero.asc];
          ascSection.appendChild(
            el(
              'div',
              null,
              `<b class="r4">${curAsc.name}</b> · <span class="r3">${hero.ascPts} Ascendancy Pts</span><small class="dim">${curAsc.tagline}</small>`
            )
          );
          curAsc.nodes.forEach((nd) => {
            const owned = !!(hero.ascTree && hero.ascTree[nd.id]);
            const reqOk = !nd.req || !!(hero.ascTree && hero.ascTree[nd.req]);
            const canTake = !owned && reqOk && hero.ascPts > 0;
            const nEl = el(
              'div',
              'asc-node' + (owned ? ' owned' : canTake ? ' avail' : ''),
              `<b>${nd.name}</b><small>${nd.desc}</small>`
            );
            if (canTake) {
              nEl.appendChild(
                btn('Unlock (+1)', () => {
                  hero.ascTree = hero.ascTree || {};
                  hero.ascTree[nd.id] = 1;
                  redo();
                })
              );
            }
            ascSection.appendChild(nEl);
          });
          if (inHub) {
            const sCost = 150;
            ascSection.appendChild(
              btn(`Switch Subclass (${sCost}g)`, () => {
                if (hero.gold < sCost) {
                  noticeMsg = `Need ${sCost}g to switch Ascendancy.`;
                  bagMenu();
                  return;
                }
                hero.gold -= sCost;
                hero.asc = null;
                hero.ascTree = {};
                redo();
              })
            );
          }
        }
        menu.appendChild(ascSection);
        menu.scrollTop = top;
        return;
      }

      const layoutEl = el('div', 'web-layout');
      const vp = el('div', 'web-viewport');
      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      const applyViewBox = () => {
        const vw = 960 / webView.zoom;
        const vh = 640 / webView.zoom;
        svg.setAttribute('viewBox', `${webView.cx - vw / 2} ${webView.cy - vh / 2} ${vw} ${vh}`);
      };
      applyViewBox();

      const selId = webView.selId!;
      const previewPath = !hero.tree[selId] ? shortestPathToNode(hero.tree, selId, hero.cls) || [] : [];
      const pathSet: Record<string, boolean> = {};
      previewPath.forEach((pid) => {
        pathSet[pid] = true;
      });
      const qTerm = webView.search.trim().toLowerCase();
      const isMatch = (n: any) =>
        !!qTerm &&
        (n.name.toLowerCase().indexOf(qTerm) >= 0 ||
          n.desc.toLowerCase().indexOf(qTerm) >= 0 ||
          n.kind.toLowerCase().indexOf(qTerm) >= 0);

      // Background concentric spider-web rings and sector spokes
      const bgGroup = document.createElementNS(svgNS, 'g');
      [128, 235, 390, 565, 725, 930, 1100].forEach((r) => {
        const c = document.createElementNS(svgNS, 'circle');
        c.setAttribute('cx', '0');
        c.setAttribute('cy', '0');
        c.setAttribute('r', String(r));
        c.setAttribute('fill', 'none');
        c.setAttribute('stroke', '#232a40');
        c.setAttribute('stroke-width', '1.5');
        c.setAttribute('stroke-dasharray', '6 6');
        bgGroup.appendChild(c);
      });
      const sectorLabels: [number, string, string][] = [
        [150, 'WARRIOR · STR', '#e05a5a'],
        [210, 'TEMPLAR · STR/INT', '#c78dff'],
        [270, 'MAGE · INT', '#6498ff'],
        [330, 'SHADOW · DEX/INT', '#7fe0ff'],
        [30, 'RANGER · DEX', '#54d17a'],
        [90, 'GLADIATOR · STR/DEX', '#f2c14e']
      ];
      sectorLabels.forEach((sl) => {
        const rad = (sl[0] * Math.PI) / 180;
        const ln = document.createElementNS(svgNS, 'line');
        ln.setAttribute('x1', '0');
        ln.setAttribute('y1', '0');
        ln.setAttribute('x2', String(Math.cos(rad) * 1220));
        ln.setAttribute('y2', String(Math.sin(rad) * 1220));
        ln.setAttribute('stroke', '#20263a');
        ln.setAttribute('stroke-width', '1.5');
        bgGroup.appendChild(ln);
        const lb = document.createElementNS(svgNS, 'text');
        lb.setAttribute('x', String(Math.cos(rad) * 1265));
        lb.setAttribute('y', String(Math.sin(rad) * 1265));
        lb.setAttribute('fill', sl[2]);
        lb.setAttribute('font-size', '22');
        lb.setAttribute('font-weight', 'bold');
        lb.setAttribute('text-anchor', 'middle');
        lb.setAttribute('dominant-baseline', 'middle');
        lb.textContent = sl[1];
        bgGroup.appendChild(lb);
      });
      svg.appendChild(bgGroup);

      // Edges
      const edgeGroup = document.createElementNS(svgNS, 'g');
      SKILL_WEB.edges.forEach((ed) => {
        const a = SKILL_WEB.byId[ed[0]],
          b = SKILL_WEB.byId[ed[1]];
        if (!a || !b) return;
        const activeEdge = !!(hero.tree[a.id] && hero.tree[b.id]);
        const pathEdge =
          (pathSet[a.id] && (pathSet[b.id] || hero.tree[b.id])) ||
          (pathSet[b.id] && (pathSet[a.id] || hero.tree[a.id]));
        const ln = document.createElementNS(svgNS, 'line');
        ln.setAttribute('x1', String(a.x));
        ln.setAttribute('y1', String(a.y));
        ln.setAttribute('x2', String(b.x));
        ln.setAttribute('y2', String(b.y));
        ln.setAttribute('stroke', activeEdge ? '#54d17a' : pathEdge ? '#f2c14e' : '#323b57');
        ln.setAttribute('stroke-width', activeEdge ? '4.5' : pathEdge ? '3.5' : '2');
        if (!activeEdge && !pathEdge) ln.setAttribute('stroke-opacity', '0.85');
        edgeGroup.appendChild(ln);
      });
      svg.appendChild(edgeGroup);

      // Socketed Unique Radius Jewel Aura Circles on the Skill Web!
      const extraJewelUnlocks: Set<string> = (ST && ST.jewelEval && ST.jewelEval.unlinkedUnlockNodeIds) || new Set<string>();
      const radiusGroup = document.createElementNS(svgNS, 'g');
      Object.entries(hero.socketedJewels || {}).forEach(([sockId, jw]: [string, any]) => {
        if (!jw || !jw.radius || !hero.tree[sockId]) return;
        const snd = SKILL_WEB.byId[sockId];
        if (!snd) return;
        const rPx = jw.radius === 'large' ? 390 : jw.radius === 'medium' ? 285 : 185;
        const rc = document.createElementNS(svgNS, 'circle');
        rc.setAttribute('cx', String(snd.x));
        rc.setAttribute('cy', String(snd.y));
        rc.setAttribute('r', String(rPx));
        rc.setAttribute('fill', 'rgba(127,224,255,0.06)');
        rc.setAttribute('stroke', jw.rar === 4 ? '#ff9a47' : '#7fe0ff');
        rc.setAttribute('stroke-width', '2');
        rc.setAttribute('stroke-dasharray', '7 5');
        rc.setAttribute('pointer-events', 'none');
        radiusGroup.appendChild(rc);
      });
      svg.appendChild(radiusGroup);

      // Nodes
      const nodeGroup = document.createElementNS(svgNS, 'g');
      const attrFill: Record<string, string> = {
        str: '#b8424a',
        dex: '#3c995c',
        int: '#4270c9',
        hybrid: '#8a5bc4'
      };
      SKILL_WEB.nodes.forEach((nd) => {
        const owned = !!hero.tree[nd.id];
        const avail = canAllocateNode(hero.tree, nd.id, hero.cls, extraJewelUnlocks);
        const onPath = !!pathSet[nd.id];
        const matched = isMatch(nd);
        const isSel = nd.id === selId && webView.popoverOpen;
        const sockJewel = nd.kind === 'jewel' && hero.socketedJewels ? hero.socketedJewels[nd.id] : null;
        const rad = nd.kind === 'keystone' ? 23 : nd.kind === 'start' ? 20 : nd.kind === 'jewel' ? 17 : nd.kind === 'major' ? 16 : nd.kind === 'lesser' ? 12 : 9.5;
        const baseCol = attrFill[nd.attr || 'hybrid'] || '#7d6bd6';

        const gNode = document.createElementNS(svgNS, 'g');
        gNode.setAttribute('class', 'web-node-btn');
        gNode.setAttribute('data-nid', nd.id);

        if (matched || isSel) {
          const halo = document.createElementNS(svgNS, 'circle');
          halo.setAttribute('cx', String(nd.x));
          halo.setAttribute('cy', String(nd.y));
          halo.setAttribute('r', String(rad + 7));
          halo.setAttribute('fill', 'none');
          halo.setAttribute('stroke', isSel ? '#ffffff' : '#7fe0ff');
          halo.setAttribute('stroke-width', isSel ? '3' : '2.5');
          gNode.appendChild(halo);
        }

        if (nd.kind === 'jewel') {
          const poly = document.createElementNS(svgNS, 'polygon');
          poly.setAttribute(
            'points',
            `${nd.x},${nd.y - rad} ${nd.x + rad},${nd.y} ${nd.x},${nd.y + rad} ${nd.x - rad},${nd.y}`
          );
          const jCol = sockJewel ? (sockJewel.rar === 4 ? '#ff9a47' : sockJewel.rar === 3 ? '#ffe066' : '#7fe0ff') : owned ? '#1d3c4d' : '#141928';
          poly.setAttribute('fill', jCol);
          poly.setAttribute('stroke', sockJewel ? '#ffffff' : owned ? '#7fe0ff' : avail ? '#f2c14e' : '#4a6085');
          poly.setAttribute('stroke-width', owned || sockJewel ? '3' : '2');
          gNode.appendChild(poly);
          const jt = document.createElementNS(svgNS, 'text');
          jt.setAttribute('x', String(nd.x));
          jt.setAttribute('y', String(nd.y + 4));
          jt.setAttribute('fill', '#ffffff');
          jt.setAttribute('font-size', '12');
          jt.setAttribute('font-weight', 'bold');
          jt.setAttribute('text-anchor', 'middle');
          jt.setAttribute('pointer-events', 'none');
          jt.textContent = sockJewel ? '✦' : '◇';
          gNode.appendChild(jt);
        } else if (nd.kind === 'keystone') {
          const pts: string[] = [];
          for (let k = 0; k < 8; k++) {
            const ang = (k * Math.PI) / 4;
            pts.push(`${nd.x + Math.cos(ang) * rad},${nd.y + Math.sin(ang) * rad}`);
          }
          const poly = document.createElementNS(svgNS, 'polygon');
          poly.setAttribute('points', pts.join(' '));
          poly.setAttribute('fill', owned ? '#f2c14e' : '#261e1a');
          poly.setAttribute('stroke', owned ? '#fff' : avail ? '#f2c14e' : onPath ? '#f2c14e' : '#b88635');
          poly.setAttribute('stroke-width', owned || avail ? '3.5' : '2.2');
          gNode.appendChild(poly);

          const kLbl = document.createElementNS(svgNS, 'text');
          kLbl.setAttribute('x', String(nd.x));
          kLbl.setAttribute('y', String(nd.y + rad + 15));
          kLbl.setAttribute('fill', owned ? '#54d17a' : '#f2c14e');
          kLbl.setAttribute('font-size', '12');
          kLbl.setAttribute('font-weight', 'bold');
          kLbl.setAttribute('text-anchor', 'middle');
          kLbl.setAttribute('pointer-events', 'none');
          kLbl.textContent = nd.name.replace('KEYSTONE: ', '');
          gNode.appendChild(kLbl);
        } else if (nd.kind === 'major') {
          const poly = document.createElementNS(svgNS, 'polygon');
          poly.setAttribute(
            'points',
            `${nd.x},${nd.y - rad} ${nd.x + rad},${nd.y} ${nd.x},${nd.y + rad} ${nd.x - rad},${nd.y}`
          );
          poly.setAttribute('fill', owned ? baseCol : '#1b2030');
          poly.setAttribute('stroke', owned ? '#54d17a' : avail ? '#f2c14e' : onPath ? '#f2c14e' : baseCol);
          poly.setAttribute('stroke-width', owned || avail ? '3' : '2');
          gNode.appendChild(poly);
        } else {
          const c = document.createElementNS(svgNS, 'circle');
          c.setAttribute('cx', String(nd.x));
          c.setAttribute('cy', String(nd.y));
          c.setAttribute('r', String(rad));
          c.setAttribute('fill', owned ? baseCol : '#181c2b');
          c.setAttribute('stroke', owned ? '#54d17a' : avail ? '#f2c14e' : onPath ? '#f2c14e' : baseCol);
          c.setAttribute('stroke-width', nd.kind === 'start' ? '3.5' : owned || avail ? '2.5' : '1.6');
          gNode.appendChild(c);
        }

        if (nd.kind === 'start') {
          const t = document.createElementNS(svgNS, 'text');
          t.setAttribute('x', String(nd.x));
          t.setAttribute('y', String(nd.y + 5));
          t.setAttribute('fill', '#fff');
          t.setAttribute('font-size', '14');
          t.setAttribute('font-weight', 'bold');
          t.setAttribute('text-anchor', 'middle');
          t.setAttribute('pointer-events', 'none');
          t.textContent = nd.cls === 'melee' ? 'W' : nd.cls === 'ranger' ? 'R' : nd.cls === 'summoner' ? 'S' : 'M';
          gNode.appendChild(t);
        }
        nodeGroup.appendChild(gNode);
      });
      svg.appendChild(nodeGroup);
      vp.appendChild(svg);

      // Floating Zoom / Recenter Controls inside Viewport
      const vpCtrl = el('div', 'web-vp-controls');
      vpCtrl.appendChild(
        btn('-', () => {
          webView.zoom = clamp(webView.zoom * 0.78, 0.18, 1.85);
          webView.popoverOpen = false;
          renderNodePopover();
          applyViewBox();
        })
      );
      vpCtrl.appendChild(
        btn('+', () => {
          webView.zoom = clamp(webView.zoom * 1.28, 0.18, 1.85);
          webView.popoverOpen = false;
          renderNodePopover();
          applyViewBox();
        })
      );
      vpCtrl.appendChild(
        btn('Hero', () => {
          webView.cx = startNode ? startNode.x * 0.65 : 0;
          webView.cy = startNode ? startNode.y * 0.65 : 0;
          webView.zoom = 0.46;
          webView.popoverOpen = false;
          renderNodePopover();
          applyViewBox();
        })
      );
      vpCtrl.appendChild(
        btn('Fit', () => {
          webView.cx = 0;
          webView.cy = 0;
          webView.zoom = 0.22;
          webView.popoverOpen = false;
          renderNodePopover();
          applyViewBox();
        })
      );
      vp.appendChild(vpCtrl);

      const leg = el(
        'div',
        'web-legend',
        'Drag: Pan · Pinch/Wheel/+/-: Zoom · Tap node: Overlay & Allocate · Green = Owned · Gold = Available'
      );
      vp.appendChild(leg);

      // Floating Node Info Overlay placed over the touched node
      let nodePopEl: HTMLElement | null = null;
      const closeNodePopover = () => {
        if (nodePopEl && nodePopEl.parentNode) nodePopEl.parentNode.removeChild(nodePopEl);
        nodePopEl = null;
      };
      const renderNodePopover = () => {
        closeNodePopover();
        if (!webView.popoverOpen || !webView.selId) return;
        const selNode = SKILL_WEB.byId[webView.selId];
        if (!selNode) return;
        const owned = !!hero.tree[selNode.id];
        const canAlloc = canAllocateNode(hero.tree, selNode.id, hero.cls, extraJewelUnlocks);
        const isStart = selNode.id === startId;
        const pPath = !owned ? shortestPathToNode(hero.tree, selNode.id, hero.cls) || [] : [];

        const pop = el('div');
        pop.id = 'web-node-popover';

        const pHdr = el('div', 'popover-hdr');
        pHdr.appendChild(
          el(
            'div',
            null,
            `<span class="badge-kind">${selNode.kind}</span>${selNode.attr ? `<span class="badge-kind">${selNode.attr}</span>` : ''}`
          )
        );
        const clsBtn = btn('×', () => {
          webView.popoverOpen = false;
          closeNodePopover();
        });
        clsBtn.className = 'popover-close';
        pHdr.appendChild(clsBtn);
        pop.appendChild(pHdr);

        pop.appendChild(
          el(
            'div',
            null,
            `<b class="${selNode.kind === 'keystone' ? 'r4' : owned ? 'r1' : 'r3'}">${selNode.name}</b><p style="margin:4px 0 6px">${selNode.desc}</p>`
          )
        );

        // Jewel Slotting Picker inside allocated Jewel Sockets!
        if (owned && selNode.kind === 'jewel') {
          hero.socketedJewels = hero.socketedJewels || {};
          hero.jewelBag = hero.jewelBag || [];
          const curJw: SkillJewelItem | undefined = hero.socketedJewels[selNode.id];
          const jBox = el('div', 'jewel-picker-box');
          if (curJw) {
            jBox.innerHTML = `<div style="margin-bottom:4px"><b class="r${curJw.rar}">${curJw.name}</b>${curJw.radius ? ` <span class="badge-kind">Radius ${curJw.radius}</span>` : ''}<div class="dim" style="font-size:11px">${curJw.uniqueDesc || curJw.mods.map((m: [string, number, string]) => `+${m[1]} ${m[0]}`).join(' · ')}</div></div>`;
            jBox.appendChild(
              btn('Unslot Jewel to Bag', () => {
                hero.jewelBag.push(curJw);
                delete hero.socketedJewels[selNode.id];
                ST = stats();
                persist();
                redo();
              })
            );
          } else if (hero.jewelBag.length > 0) {
            jBox.appendChild(el('div', 'dim', '<small>Socket a Jewel from your Jewel Bag:</small>'));
            hero.jewelBag.slice(0, 6).forEach((jw: SkillJewelItem, ji: number) => {
              jBox.appendChild(
                btn(`Socket: ${jw.name}${jw.radius ? ` (R${jw.radius})` : ''}`, () => {
                  hero.socketedJewels[selNode.id] = jw;
                  hero.jewelBag.splice(ji, 1);
                  sfx('socket');
                  ST = stats();
                  persist();
                  redo();
                })
              );
            });
          } else {
            jBox.appendChild(el('div', 'dim', '<small>Empty Jewel Socket — Defeat Bosses & Elites to drop rare & unique Radius Jewels!</small>'));
          }
          pop.appendChild(jBox);
        }

        if (owned) {
          if (isStart) {
            pop.appendChild(el('div', 'r1', '<small>Class Starting Origin (Active)</small>'));
          } else if (inHub) {
            const refOk = canRefundNode(hero.tree, selNode.id, hero.cls, extraJewelUnlocks);
            const rBtn = btn(refOk ? 'Refund Node (+1 Pt)' : 'Locked (Required for path)', () => {
              if (!refOk) return;
              if (hero.socketedJewels && hero.socketedJewels[selNode.id]) {
                hero.jewelBag = hero.jewelBag || [];
                hero.jewelBag.push(hero.socketedJewels[selNode.id]);
                delete hero.socketedJewels[selNode.id];
              }
              delete hero.tree[selNode.id];
              redo();
            });
            if (!refOk) rBtn.disabled = true;
            pop.appendChild(rBtn);
          } else {
            pop.appendChild(el('div', 'r1', '<small>Allocated (Refundable in Hub)</small>'));
          }
        } else if (canAlloc) {
          const aBtn = btn(hero.treePts > 0 ? 'Allocate Node (1 Pt)' : 'Need 1 Skill Point', () => {
            if (hero.treePts <= 0) return;
            hero.tree[selNode.id] = 1;
            redo();
          });
          if (hero.treePts <= 0) aBtn.disabled = true;
          pop.appendChild(aBtn);
        } else if (pPath.length > 0) {
          const canPath = hero.treePts >= pPath.length;
          const pBtn = btn(
            canPath ? `Allocate Path (${pPath.length} Pts)` : `Path Needs ${pPath.length} Pts`,
            () => {
              if (hero.treePts < pPath.length) return;
              pPath.forEach((pid) => {
                hero.tree[pid] = 1;
              });
              redo();
            }
          );
          if (!canPath) pBtn.disabled = true;
          pop.appendChild(pBtn);
        }

        vp.appendChild(pop);
        nodePopEl = pop;

        // Position floating overlay over the node inside vp
        const vpRect = vp.getBoundingClientRect();
        const nodeDom = nodeGroup.querySelector(`[data-nid="${selNode.id}"]`);
        const nRect = nodeDom ? nodeDom.getBoundingClientRect() : vpRect;
        const localRect = {
          left: nRect.left - vpRect.left,
          top: nRect.top - vpRect.top,
          right: nRect.right - vpRect.left,
          bottom: nRect.bottom - vpRect.top
        };
        placeOverlayNearRect(
          pop,
          localRect,
          { left: 8, top: 8, right: Math.max(100, vp.clientWidth - 8), bottom: Math.max(100, vp.clientHeight - 8) },
          'over'
        );
      };

      // Search input live filter highlight without losing focus
      searchIn.oninput = () => {
        webView.search = searchIn.value;
        const term = webView.search.trim().toLowerCase();
        nodeGroup.querySelectorAll('.web-node-btn').forEach((gn) => {
          const nid = gn.getAttribute('data-nid') || '';
          const nd = SKILL_WEB.byId[nid];
          if (!nd) return;
          const m =
            !!term &&
            (nd.name.toLowerCase().indexOf(term) >= 0 ||
              nd.desc.toLowerCase().indexOf(term) >= 0 ||
              nd.kind.toLowerCase().indexOf(term) >= 0);
          const first = gn.firstChild as SVGElement | null;
          if (nid === webView.selId && webView.popoverOpen) return;
          if (first && first.tagName === 'circle' && first.getAttribute('fill') === 'none') {
            if (!m) gn.removeChild(first);
          } else if (m) {
            const rad = nd.kind === 'keystone' ? 23 : nd.kind === 'start' ? 20 : nd.kind === 'major' ? 16 : nd.kind === 'lesser' ? 12 : 9.5;
            const halo = document.createElementNS(svgNS, 'circle');
            halo.setAttribute('cx', String(nd.x));
            halo.setAttribute('cy', String(nd.y));
            halo.setAttribute('r', String(rad + 7));
            halo.setAttribute('fill', 'none');
            halo.setAttribute('stroke', '#7fe0ff');
            halo.setAttribute('stroke-width', '2.5');
            gn.insertBefore(halo, gn.firstChild);
          }
        });
      };

      // Multi-pointer Pan + Pinch-to-Zoom + Tap Node Overlay on Viewport
      const vpPointers = new Map<number, { x: number; y: number }>();
      let panState: { x: number; y: number; cx: number; cy: number; moved: boolean } | null = null;
      let pinchState: { d0: number; zoom0: number } | null = null;

      vp.addEventListener('pointerdown', (e: PointerEvent) => {
        if ((e.target as Element)?.closest('#web-node-popover,.web-vp-controls')) return;
        e.preventDefault();
        vpPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (vpPointers.size === 1) {
          panState = { x: e.clientX, y: e.clientY, cx: webView.cx, cy: webView.cy, moved: false };
          pinchState = null;
          vp.classList.add('grabbing');
        } else if (vpPointers.size === 2) {
          const pts = Array.from(vpPointers.values());
          pinchState = {
            d0: Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)),
            zoom0: webView.zoom
          };
          if (panState) panState.moved = true;
          webView.popoverOpen = false;
          closeNodePopover();
        }
      });
      vp.addEventListener('pointermove', (e: PointerEvent) => {
        if (!vpPointers.has(e.pointerId)) return;
        vpPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (vpPointers.size === 2 && pinchState) {
          const pts = Array.from(vpPointers.values());
          const d1 = Math.max(10, Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y));
          webView.zoom = clamp(pinchState.zoom0 * (d1 / pinchState.d0), 0.18, 1.85);
          applyViewBox();
          return;
        }
        if (vpPointers.size === 1 && panState) {
          const dx = e.clientX - panState.x;
          const dy = e.clientY - panState.y;
          if (!panState.moved && Math.hypot(dx, dy) > 6) {
            panState.moved = true;
            webView.popoverOpen = false;
            closeNodePopover();
          }
          if (panState.moved) {
            const scale = 960 / webView.zoom / Math.max(1, vp.clientWidth);
            webView.cx = clamp(panState.cx - dx * scale, -1350, 1350);
            webView.cy = clamp(panState.cy - dy * scale, -1350, 1350);
            applyViewBox();
          }
        }
      });
      const endPan = (e: PointerEvent) => {
        const hadPtr = vpPointers.has(e.pointerId);
        vpPointers.delete(e.pointerId);
        if (vpPointers.size < 2) pinchState = null;
        if (vpPointers.size === 0) {
          const wasMoved = panState ? panState.moved : true;
          panState = null;
          vp.classList.remove('grabbing');
          if (hadPtr && !wasMoved && !(e.target as Element)?.closest('#web-node-popover,.web-vp-controls')) {
            const tgt = document.elementFromPoint(e.clientX, e.clientY);
            const nEl = tgt && tgt.closest('[data-nid]');
            if (nEl) {
              const nid = nEl.getAttribute('data-nid')!;
              webView.selId = nid;
              webView.popoverOpen = true;
              bagMenu();
            } else {
              webView.popoverOpen = false;
              closeNodePopover();
            }
          }
        }
      };
      vp.addEventListener('pointerup', endPan);
      vp.addEventListener('pointercancel', (e: PointerEvent) => {
        vpPointers.delete(e.pointerId);
        if (vpPointers.size < 2) pinchState = null;
        if (vpPointers.size === 0) {
          panState = null;
          vp.classList.remove('grabbing');
        }
      });
      vp.addEventListener(
        'wheel',
        (e: WheelEvent) => {
          e.preventDefault();
          webView.zoom = clamp(webView.zoom * (e.deltaY < 0 ? 1.15 : 0.87), 0.18, 1.85);
          webView.popoverOpen = false;
          closeNodePopover();
          applyViewBox();
        },
        { passive: false }
      );

      layoutEl.appendChild(vp);
      menu.appendChild(layoutEl);
      if (webView.popoverOpen) renderNodePopover();
      menu.scrollTop = top;
      return;
    }

    if (bagTab === 'skills') {
      cancelOrReturnDrag();
      const baseMaxSocks = unlockedSupportSocketsForLevel(hero.lvl || 1, sandboxActive, 0);
      const ownedSupIds = SUPPORT_IDS.filter((id) => (hero.supports && hero.supports[id] > 0));
      const mainBase = hero.gear.main?.base || null;
      const offBase = hero.gear.off?.base || null;
      const linkerCount = (hero.craft && hero.craft.linker) || 0;
      menu.appendChild(
        el(
          'p',
          'dim',
          `Equip up to 3 active Skill Gems on [Z], [X], [C] and link compatible Support Gems (Base ${baseMaxSocks}/3 sockets by level; expand any skill slot up to ${MAX_SUPPORT_SOCKETS} sockets using Gleaner's Linker Prisms: <b>${linkerCount}</b> owned).`
        )
      );

      const eqRow = el('div', 'cols skill-slots-row');
      const ks = ['Z', 'X', 'C'];
      for (let si = 0; si < 3; si++) {
        ((slotI: number) => {
          const sid = hero.eqSkills[slotI];
          const bonusSocks = (hero.skillBonusSockets && hero.skillBonusSockets[slotI]) || 0;
          const slotMaxSocks = unlockedSupportSocketsForLevel(hero.lvl || 1, sandboxActive, bonusSocks);
          const card = el('div', 'col item skill-slot-card');
          card.innerHTML = `<div class="skill-slot-head"><b>Slot ${slotI + 1} [${ks[slotI]}]</b> <small class="dim">(${slotMaxSocks}/${MAX_SUPPORT_SOCKETS} Links)</small></div>`;
          if (sid && SKILLS[sid]) {
            const sk = SKILLS[sid];
            const rk = hero.skills[sid] || 1;
            const wChk = checkSkillWeapon(sk.weaponReq, mainBase, offBase);
            const lvlOk = (hero.lvl || 1) >= sk.req;
            const linked = (hero.eqSupports && hero.eqSupports[slotI]) || [null, null, null, null, null, null];
            const supAgg = aggregateSupports(sid, linked.slice(0, slotMaxSocks), hero.supports || {});
            const effCd = ((sk.cd * supAgg.cdMult) / Math.max(0.35, 1 + s.cdr / 100)).toFixed(1);
            const tCol = SKILL_TIER_COLORS[sk.tier as 1 | 2 | 3 | 4] || '#eef0f7';

            card.innerHTML +=
              `<div style="color:${tCol}"><b>${sk.name}</b> <small class="dim">Tier ${sk.tier} · Rank ${rk}</small></div>` +
              `<div class="skill-meta-line">CD ${effCd}s (${sk.cd}s base${supAgg.cdMult !== 1 ? ` ×${supAgg.cdMult.toFixed(2)}` : ''}) · ${sk.tags.join(' / ')}</div>` +
              `<div class="skill-weapon-line" style="color:${wChk.ok && lvlOk ? '#54d17a' : '#ff5d6c'}">${!lvlOk ? `Locked: Req Lv ${sk.req}` : wChk.ok ? `Ready · ${WEAPON_REQ_LABELS[sk.weaponReq]}` : wChk.reason}</div>` +
              `<small class="dim">${sk.desc}</small>`;

            // Support Gem Sockets Row (up to 6 sockets)
            const sockBar = el('div', 'support-sockets-bar');
            const showCount = Math.min(MAX_SUPPORT_SOCKETS, Math.max(3, slotMaxSocks));
            for (let k = 0; k < showCount; k++) {
              ((sockI: number) => {
                const locked = sockI >= slotMaxSocks;
                const reqLv = sockI === 0 ? 1 : sockI === 1 ? 15 : 35;
                const curSupId = linked[sockI];
                const curSup = curSupId && SUPPORT_GEMS[curSupId] ? SUPPORT_GEMS[curSupId] : null;
                const compat = curSup ? isSupportCompatible(sid, curSup.id) : true;
                const isOpen = openSocketPicker && openSocketPicker.slot === slotI && openSocketPicker.sock === sockI;
                const sb = document.createElement('button');
                sb.type = 'button';
                sb.className = 'support-sock-btn' + (isOpen ? ' active-opt' : '') + (locked ? ' locked-sock' : '');
                if (locked) {
                  sb.disabled = true;
                  sb.textContent = `Lock Lv${reqLv}`;
                } else if (curSup) {
                  sb.style.borderColor = compat ? curSup.color : '#ff5d6c';
                  sb.style.color = compat ? curSup.color : '#ff5d6c';
                  sb.textContent = `${curSup.code} R${hero.supports[curSup.id] || 1}${compat ? '' : ' !'}`;
                  sb.title = `${curSup.name}: ${curSup.desc}`;
                } else {
                  sb.textContent = `+ Gem ${sockI + 1}`;
                }
                sb.onclick = () => {
                  openSocketPicker = isOpen ? null : { slot: slotI, sock: sockI };
                  redo();
                };
                sockBar.appendChild(sb);
              })(k);
            }
            card.appendChild(sockBar);

            // Inline Support Gem Picker when this slot's socket is clicked
            if (openSocketPicker && openSocketPicker.slot === slotI) {
              const sockI = openSocketPicker.sock;
              const picker = el('div', 'support-picker');
              picker.innerHTML = `<small class="dim">Link Support Gem into Socket ${sockI + 1} (${sk.name}):</small>`;
              const pRow = el('div', 'cust-row');
              const curLinkedHere = linked[sockI];
              if (curLinkedHere) {
                pRow.appendChild(
                  btn('Remove Gem', () => {
                    hero.eqSupports[slotI][sockI] = null;
                    openSocketPicker = null;
                    redo();
                  })
                );
              }
              const compatOwned = ownedSupIds.filter((supId) => {
                const sg = SUPPORT_GEMS[supId];
                if (!isSupportCompatible(sid, supId)) return false;
                if ((hero.lvl || 1) < sg.req) return false;
                if (linked.some((x: string | null, idx2: number) => idx2 !== sockI && x === supId)) return false;
                return true;
              });
              if (!compatOwned.length) {
                picker.appendChild(
                  el('div', 'dim', 'No compatible unlocked Support Gems owned yet. Find them as drops or buy them at the Hub Gem Trainer.')
                );
              } else {
                compatOwned.forEach((supId) => {
                  const sg = SUPPORT_GEMS[supId];
                  const b = btn(`${sg.name} (R${hero.supports[supId]})`, () => {
                    hero.eqSupports[slotI][sockI] = supId;
                    openSocketPicker = null;
                    redo();
                  });
                  b.style.borderColor = sg.color;
                  b.title = sg.desc;
                  pRow.appendChild(b);
                });
              }
              picker.appendChild(pRow);
              card.appendChild(picker);
            }

            const actRow = el('div', 'cust-row');
            if (slotMaxSocks < MAX_SUPPORT_SOCKETS) {
              const lBtn = btn(`+1 Support Socket (Linker: ${linkerCount})`, () => {
                if ((hero.craft.linker || 0) <= 0) {
                  noticeMsg = 'Need a Gleaner Linker Prism (drops from Bosses, Rare elites, Astrolabes & Pinnacles).';
                  bagMenu();
                  return;
                }
                hero.craft.linker--;
                hero.skillBonusSockets = hero.skillBonusSockets || [0, 0, 0];
                hero.skillBonusSockets[slotI] = (hero.skillBonusSockets[slotI] || 0) + 1;
                sfx('loot');
                noticeMsg = `Expanded Slot ${slotI + 1} to ${Math.min(MAX_SUPPORT_SOCKETS, slotMaxSocks + 1)} Support Sockets!`;
                redo();
              });
              lBtn.style.borderColor = linkerCount > 0 ? '#54d17a' : '';
              actRow.appendChild(lBtn);
            }
            actRow.appendChild(
              btn('Unequip Skill', () => {
                hero.eqSkills[slotI] = null;
                openSocketPicker = null;
                redo();
              })
            );
            card.appendChild(actRow);
          } else {
            card.innerHTML += '<div class="dim">Empty Skill Slot — assign a learned Skill Gem below.</div>';
          }
          eqRow.appendChild(card);
        })(si);
      }
      menu.appendChild(eqRow);

      // Learned Skills Filter Bar
      const filtRow = el('div', 'cust-row');
      (
        [
          ['all', 'All Learned'],
          ['usable', 'Usable With Weapon'],
          ['1', 'Tier 1'],
          ['2', 'Tier 2'],
          ['3', 'Tier 3'],
          ['4', 'Tier 4']
        ] as [typeof skillFilter, string][]
      ).forEach(([fk, fl]) => {
        const fb = btn(fl, () => {
          skillFilter = fk;
          redo();
        });
        if (skillFilter === fk) fb.className = 'active-opt';
        filtRow.appendChild(fb);
      });
      menu.appendChild(el('h3', null, 'Learned Skill Gems'));
      menu.appendChild(filtRow);

      const learned = SKILL_IDS.filter((sid) => (hero.skills && hero.skills[sid] > 0)).filter((sid) => {
        const sk = SKILLS[sid];
        if (skillFilter === 'usable') return checkSkillWeapon(sk.weaponReq, mainBase, offBase).ok && (hero.lvl || 1) >= sk.req;
        if (skillFilter === '1' || skillFilter === '2' || skillFilter === '3' || skillFilter === '4') return String(sk.tier) === skillFilter;
        return true;
      });
      if (!learned.length) menu.appendChild(el('p', 'dim', 'No matching learned skills. Buy tiered Skill Gems from the Hub Trainer or hunt enemies.'));
      const skillGrid = el('div', 'skill-list-grid');
      learned.forEach((sid) => {
        const sk = SKILLS[sid];
        const wChk = checkSkillWeapon(sk.weaponReq, mainBase, offBase);
        const lvlOk = (hero.lvl || 1) >= sk.req;
        const tCol = SKILL_TIER_COLORS[sk.tier as 1 | 2 | 3 | 4] || '#eef0f7';
        const d = el(
          'div',
          'item skill-card',
          `<div style="color:${tCol}"><b>${sk.name}</b> <small class="dim">Tier ${sk.tier} · Rank ${hero.skills[sid]} · Req Lv ${sk.req} · CD ${sk.cd}s</small></div>` +
            `<div class="skill-weapon-line" style="color:${wChk.ok ? '#54d17a' : '#ff9a47'}">${WEAPON_REQ_LABELS[sk.weaponReq]}${wChk.ok ? ' (Equipped)' : ' (Swap weapon to cast)'}</div>` +
            `<div class="skill-meta-line">Tags: ${sk.tags.join(' · ')}</div>` +
            `<p>${sk.desc}</p>` +
            `<small class="dim">${sk.synergyNote}</small>`
        );
        const bRow = el('div', 'cust-row');
        if (!lvlOk) bRow.appendChild(el('span', 'r4', `Level-Locked · Requires Lv ${sk.req}`));
        else
          [0, 1, 2].forEach((slotI) => {
            bRow.appendChild(
              btn(`Set [${ks[slotI]}]`, () => {
                for (let j = 0; j < 3; j++) if (hero.eqSkills[j] === sid) hero.eqSkills[j] = null;
                hero.eqSkills[slotI] = sid;
                redo();
              })
            );
          });
        d.appendChild(bRow);
        skillGrid.appendChild(d);
      });
      menu.appendChild(skillGrid);

      // Owned Support Gems Roster
      menu.appendChild(el('h3', null, `Owned Support Gems (${ownedSupIds.length}/${SUPPORT_IDS.length})`));
      if (!ownedSupIds.length) {
        menu.appendChild(el('p', 'dim', 'No Support Gems yet. Defeat bosses, rare foes, open chests, or visit the Hub Gem Trainer!'));
      } else {
        const supGrid = el('div', 'skill-list-grid');
        ownedSupIds.forEach((supId) => {
          const sg = SUPPORT_GEMS[supId];
          const rk = hero.supports[supId] || 1;
          const card = el(
            'div',
            'item skill-card',
            `<div style="color:${sg.color}"><b>${sg.name}</b> <small class="dim">Tier ${sg.tier} · Rank ${rk}/5 · Req Lv ${sg.req}</small></div>` +
              `<div class="skill-meta-line">Supports: ${sg.tags.join(' / ')} · CD ×${sg.cdMult.toFixed(2)}</div>` +
              `<small>${sg.desc}</small>`
          );
          supGrid.appendChild(card);
        });
        menu.appendChild(supGrid);
      }
      menu.scrollTop = top;
      return;
    }

    if (bagTab === 'endgame') {
      cancelOrReturnDrag();
      const redoEg = () => {
        ST = stats();
        if (P) P.hp = Math.min(ST.maxLife, P.hp);
        persist();
        bagMenu();
      };

      const prestUnl = isPrestigeUnlocked(hero);
      const pNeed = prestigeXpNeed(hero.prestige || 0);
      menu.appendChild(
        el(
          'div',
          'endgame-banner',
          `<div><b>Post-Campaign Endgame · Set Pieces & Pinnacle Shards</b></div>` +
            `<div class="endgame-milestones">` +
            `<span><b>Prestige:</b> ${prestUnl ? `Prestige ${hero.prestige || 0} (${hero.prestigeXp || 0}/${pNeed} XP · Prestige Trees coming soon)` : 'Unlocks at Level 100'}</span> · ` +
            `<span><b>Deep Raids:</b> ${prestUnl ? 'Unlocked (Raid Wings in development)' : 'Unlocks at Level 100'}</span>` +
            `</div>`
        )
      );

      if (!egUnl) {
        menu.appendChild(
          el(
            'div',
            'item',
            `<h3>Locked Until Post-Campaign</h3>` +
              `<p>Defeat the Depth 20 Campaign Boss (Ashen Citadel) or reach <b>Level 100</b> to unlock the 8 separate <b>Set Piece</b> slots (2 Wrists, 2 Ears, Lantern, Watch, Brooch, Talisman), 2/4/6/8-piece Set Bonuses, and the 6-Color <b>Pinnacle Shard</b> Matrix.</p>`
          )
        );
        menu.scrollTop = top;
        return;
      }

      const subBar = el('div', 'cust-row');
      const bSets = btn(
        endgameBagSub === 'sets'
          ? `[Set Pieces · 8 Slots (${setEqCount}/8)]`
          : `Set Pieces · 8 Slots (${setEqCount}/8)`,
        () => {
          endgameBagSub = 'sets';
          bagMenu();
        }
      );
      const eqShCnt = (hero.eqShards || []).filter((x: any) => !!x).length;
      const bShards = btn(
        endgameBagSub === 'shards'
          ? `[Pinnacle Shards · 6 Slots (${eqShCnt}/6)]`
          : `Pinnacle Shards · 6 Slots (${eqShCnt}/6)`,
        () => {
          endgameBagSub = 'shards';
          bagMenu();
        }
      );
      subBar.appendChild(bSets);
      subBar.appendChild(bShards);
      subBar.appendChild(btn('Open Pinnacle Bosses', () => worldMapMenu(() => bagMenu(), 'pinnacle')));
      menu.appendChild(subBar);

      if (endgameBagSub === 'sets') {
        const setEval = evaluateSetBonuses(hero.setGear);

        // 8-Slot Equipped Set Pieces Grid
        menu.appendChild(el('h3', null, 'Equipped Set Pieces (8 Separate Slots · Mix & Match Sets)'));
        const slotGrid = el('div', 'set-slots-grid');
        SET_SLOTS.forEach((slDef) => {
          const it: SetPieceItem | null = hero.setGear ? hero.setGear[slDef.id] : null;
          const card = el('div', 'item set-slot-card');
          if (it && ITEM_SETS[it.setId]) {
            const sdef = ITEM_SETS[it.setId];
            card.style.borderColor = sdef.color;
            const modsHtml = [
              `<div style="color:#7fe0ff">+${it.implicit[1]}${it.implicit[2]}</div>`,
              ...(it.mods || []).map((m) => `<div>+${m[1]}${m[2]}</div>`)
            ].join('');
            card.innerHTML =
              `<div class="set-slot-head"><span class="dim">${slDef.label}</span><span style="color:${sdef.color}"><b>${sdef.shortName}</b></span></div>` +
              `<div class="set-slot-body">${setPieceSVG(slDef.id, it.setId, 26)}<div><b style="color:${sdef.color}">${it.name}</b><div class="set-mod-list">${modsHtml}</div></div></div>`;
            card.appendChild(
              btn('Unequip', () => {
                hero.setBag = hero.setBag || [];
                hero.setBag.push(it);
                hero.setGear[slDef.id] = null;
                redoEg();
              })
            );
          } else {
            card.innerHTML =
              `<div class="set-slot-head"><span class="dim">${slDef.label}</span><span class="dim">Empty</span></div>` +
              `<div class="dim" style="font-size:11px;margin-top:4px">Implicit pool: ${slDef.implicitLabel}</div>`;
          }
          slotGrid.appendChild(card);
        });
        menu.appendChild(slotGrid);

        // Active & Partial Mix-and-Match Set Bonuses (2 / 4 / 6 / 8)
        menu.appendChild(el('h3', null, 'Active Set Bonuses (2 / 4 / 6 / 8 Piece Thresholds)'));
        const wornSets = SET_IDS.filter((sid) => setEval.counts[sid] > 0);
        if (!wornSets.length) {
          menu.appendChild(el('p', 'dim', 'Equip 2, 4, 6, or 8 pieces from any set to activate bonuses. You can mix sets (e.g., 4+4, 6+2, or 2+2+2+2).'));
        } else {
          const bonGrid = el('div', 'set-bonus-grid');
          wornSets.forEach((sid) => {
            const sdef = ITEM_SETS[sid];
            const cnt = setEval.counts[sid];
            const bCard = el('div', 'item set-bonus-card');
            bCard.style.borderColor = sdef.color;
            let html = `<div style="color:${sdef.color}"><b>${sdef.name}</b> <span class="dim">(${cnt}/8 equipped · ${sdef.theme})</span></div>`;
            sdef.bonuses.forEach((b) => {
              const on = cnt >= b.pieces;
              html += `<div class="set-tier-line" style="color:${on ? '#eef0f7' : '#737c99'}"><b style="color:${on ? '#54d17a' : '#737c99'}">(${b.pieces}pc${on ? ' ACTIVE' : ''})</b> ${b.label}</div>`;
            });
            bCard.innerHTML = html;
            bonGrid.appendChild(bCard);
          });
          menu.appendChild(bonGrid);
        }

        // Set Piece Bag Inventory
        const setBag: SetPieceItem[] = hero.setBag || [];
        menu.appendChild(el('h3', null, `Set Piece Inventory (${setBag.length})`));
        if (!setBag.length) {
          menu.appendChild(el('p', 'dim', 'Defeat Pinnacle Bosses (World Map -> Endgame & Pinnacle) or post-campaign Depth 20+ Bosses to earn Set Pieces.'));
        } else {
          const bagGrid = el('div', 'set-slots-grid');
          setBag.forEach((sp, idx) => {
            const sdef = ITEM_SETS[sp.setId] || ITEM_SETS.ashen_sovereign;
            const slDef = SET_SLOT_BY_ID[sp.slot];
            const curInSlot = hero.setGear ? hero.setGear[sp.slot] : null;
            const card = el('div', 'item set-slot-card');
            card.style.borderColor = sdef.color;
            const modsHtml = [
              `<div style="color:#7fe0ff">+${sp.implicit[1]}${sp.implicit[2]}</div>`,
              ...(sp.mods || []).map((m) => `<div>+${m[1]}${m[2]}</div>`)
            ].join('');
            card.innerHTML =
              `<div class="set-slot-head"><span class="dim">${slDef ? slDef.label : sp.slot}</span><span style="color:${sdef.color}"><b>${sdef.name}</b></span></div>` +
              `<div class="set-slot-body">${setPieceSVG(sp.slot, sp.setId, 24)}<div><b style="color:${sdef.color}">${sp.name}</b><div class="set-mod-list">${modsHtml}</div></div></div>`;
            const actR = el('div', 'cust-row');
            actR.appendChild(
              btn(curInSlot ? 'Swap Equip' : 'Equip', () => {
                hero.setBag.splice(idx, 1);
                if (curInSlot) hero.setBag.push(curInSlot);
                hero.setGear[sp.slot] = sp;
                sfx('loot');
                redoEg();
              })
            );
            actR.appendChild(
              btn('Salvage (+15 Shards)', () => {
                hero.setBag.splice(idx, 1);
                hero.shards = (hero.shards || 0) + 15;
                redoEg();
              })
            );
            card.appendChild(actR);
            bagGrid.appendChild(card);
          });
          menu.appendChild(bagGrid);
        }
      } else {
        // ===== 6-SLOT PINNACLE SHARD MATRIX & 6-COLOR VAULT =====
        menu.appendChild(
          el(
            'p',
            'dim',
            'Pinnacle Bosses drop 6 color-locked Shards (Red, Orange, Yellow, Green, Blue, Purple). Each color rolls stats exclusive to that color: Base Shards roll 1–15%, while rare Prismatic Charged Shards roll 15–30%. Socket up to 6 Shards below.'
          )
        );
        menu.appendChild(el('h3', null, `Equipped Pinnacle Shard Matrix (${eqShCnt}/6)`));
        const mGrid = el('div', 'shard-matrix-grid');
        for (let si = 0; si < 6; si++) {
          ((slotI: number) => {
            const sh: ColorShardItem | null = hero.eqShards[slotI] || null;
            const isSel = selectedShardSlot === slotI;
            const card = el('div', 'item shard-slot-card' + (sh && sh.prismatic ? ' prismatic-card' : '') + (isSel ? ' active-opt' : ''));
            if (sh) {
              const cdef = SHARD_COLORS[sh.color] || SHARD_COLORS.red;
              card.style.borderColor = sh.prismatic ? '#ffe066' : cdef.color;
              card.innerHTML =
                `<div class="set-slot-head"><span class="dim">Socket ${slotI + 1}</span><span style="color:${sh.prismatic ? '#ffe066' : cdef.color}">${sh.prismatic ? 'Prismatic 15–30%' : 'Base 1–15%'}</span></div>` +
                `<div class="set-slot-body">${shardSVG(sh.color, sh.prismatic, 26)}<div><b style="color:${cdef.color}">${sh.name}</b><div style="color:#eef0f7"><b>+${sh.val}${sh.statLabel}</b></div></div></div>`;
              const r = el('div', 'cust-row');
              r.appendChild(
                btn(isSel ? 'Target Socket' : 'Select', () => {
                  selectedShardSlot = slotI;
                  bagMenu();
                })
              );
              r.appendChild(
                btn('Remove', () => {
                  hero.colorShards = hero.colorShards || [];
                  hero.colorShards.push(sh);
                  hero.eqShards[slotI] = null;
                  redoEg();
                })
              );
              card.appendChild(r);
            } else {
              card.innerHTML =
                `<div class="set-slot-head"><span class="dim">Socket ${slotI + 1}</span><span class="dim">Empty</span></div>` +
                `<div class="dim" style="font-size:11px;margin:6px 0">Select this socket and equip a Shard from your vault below.</div>`;
              card.appendChild(
                btn(isSel ? 'Target Socket' : 'Select Socket', () => {
                  selectedShardSlot = slotI;
                  bagMenu();
                })
              );
            }
            mGrid.appendChild(card);
          })(si);
        }
        menu.appendChild(mGrid);

        // Color filter bar + Color stat legend
        const cFilt = el('div', 'cust-row');
        const allBtn = btn(shardColorFilter === 'all' ? '[All Colors]' : 'All Colors', () => {
          shardColorFilter = 'all';
          bagMenu();
        });
        cFilt.appendChild(allBtn);
        SHARD_COLOR_ORDER.forEach((sc) => {
          const def = SHARD_COLORS[sc];
          const fb = btn(shardColorFilter === sc ? `[${def.name.split(' ')[0]}]` : def.name.split(' ')[0], () => {
            shardColorFilter = sc;
            bagMenu();
          });
          fb.style.borderColor = def.color;
          cFilt.appendChild(fb);
        });
        menu.appendChild(el('h3', null, `Colored & Prismatic Shard Vault (${(hero.colorShards || []).length})`));
        menu.appendChild(cFilt);

        const vault: ColorShardItem[] = (hero.colorShards || []).filter(
          (sh: ColorShardItem) => shardColorFilter === 'all' || sh.color === shardColorFilter
        );
        if (!vault.length) {
          menu.appendChild(el('p', 'dim', 'No matching shards in your vault. Defeat Pinnacle Bosses to farm Base (1–15%) and Prismatic Charged (15–30%) Shards.'));
        } else {
          const vGrid = el('div', 'shard-matrix-grid');
          vault.forEach((sh) => {
            const realIdx = hero.colorShards.indexOf(sh);
            const cdef = SHARD_COLORS[sh.color] || SHARD_COLORS.red;
            const card = el('div', 'item shard-slot-card' + (sh.prismatic ? ' prismatic-card' : ''));
            card.style.borderColor = sh.prismatic ? '#ffe066' : cdef.color;
            card.innerHTML =
              `<div class="set-slot-head"><span style="color:${cdef.color}"><b>${cdef.title}</b></span><span class="dim">${sh.prismatic ? 'Prismatic · 15–30%' : 'Base · 1–15%'}</span></div>` +
              `<div class="set-slot-body">${shardSVG(sh.color, sh.prismatic, 24)}<div><b style="color:${cdef.color}">${sh.name}</b><div style="color:#eef0f7"><b>+${sh.val}${sh.statLabel}</b></div></div></div>`;
            const actR = el('div', 'cust-row');
            actR.appendChild(
              btn(`Socket -> S${selectedShardSlot + 1}`, () => {
                if (realIdx < 0) return;
                // Prefer first empty socket if target socket is occupied and an empty one exists
                let target = selectedShardSlot;
                if (hero.eqShards[target]) {
                  const emptyI = hero.eqShards.findIndex((x: any) => !x);
                  if (emptyI >= 0) target = emptyI;
                }
                const prev = hero.eqShards[target];
                hero.colorShards.splice(realIdx, 1);
                if (prev) hero.colorShards.push(prev);
                hero.eqShards[target] = sh;
                sfx('loot');
                redoEg();
              })
            );
            actR.appendChild(
              btn(sh.prismatic ? 'Salvage (+40 Shards)' : 'Salvage (+10 Shards)', () => {
                if (realIdx < 0) return;
                hero.colorShards.splice(realIdx, 1);
                hero.shards = (hero.shards || 0) + (sh.prismatic ? 40 : 10);
                redoEg();
              })
            );
            card.appendChild(actR);
            vGrid.appendChild(card);
          });
          menu.appendChild(vGrid);
        }
      }

      menu.scrollTop = top;
      return;
    }

    if (bagTab === 'boons') {
      cancelOrReturnDrag();
      const ownedIds = Object.keys(hero.boons || {}).filter((id) => (hero.boons[id] || 0) > 0);
      menu.appendChild(
        el(
          'p',
          'dim',
          'Draft Synergy Boons & Corrupted Decrees are earned every 2 room clears, every 5 levels, after Boss/Secret Boss kills, and at Cursed Draft Altar POIs on Zone Maps.'
        )
      );
      if (!ownedIds.length) {
        menu.appendChild(el('p', 'dim', 'No active Draft Boons or Corrupted Decrees yet. Clear 2 rooms or visit a Cursed Altar POI to trigger your first draft!'));
      } else {
        const bGrid = el('div', 'draft-grid');
        ownedIds.forEach((bid) => {
          const def = DRAFT_BY_ID[bid];
          if (!def) return;
          const rk = hero.boons[bid];
          const card = el('div', 'draft-card' + (def.corrupted ? ' corrupted' : ''));
          const tagsHtml = def.tags.map((tg) => `<span class="draft-tag">${tg.toUpperCase()}</span>`).join('');
          card.innerHTML =
            `<div class="draft-head"><b style="color:${def.color}">${def.corrupted ? '☠ ' : '✦ '}${def.name}</b>` +
            `<span class="draft-rank">Rank ${rk}/${def.maxRank}</span></div>` +
            `<div class="draft-tags">${tagsHtml}</div>` +
            `<p class="draft-desc">${def.summary(rk)}</p>` +
            (def.penalty ? `<p class="draft-penalty"><b>Curse Penalty:</b> ${def.penalty}</p>` : '');
          bGrid.appendChild(card);
        });
        menu.appendChild(bGrid);
      }
      menu.scrollTop = top;
      return;
    }

    const layout = el('div', 'inv-layout');
    const pd = el('div', 'paperdoll', '<h3>Equipment</h3>');
    const pdGrid = el('div', 'pd-grid');
    const PD_SLOTS: [string, string, number?][] = [
      ['helm', 'Helm'],
      ['amulet', 'Amulet'],
      ['off', 'Off-Hand'],
      ['main', 'Main Hand', 1],
      ['armor', 'Chest', 1],
      ['gloves', 'Gloves', 1],
      ['belt', 'Belt'],
      ['greaves', 'Greaves'],
      ['boots', 'Boots']
    ];
    const slotEls: Record<string, HTMLElement> = {},
      ringEls: Record<string, HTMLElement> = {},
      flaskEls: HTMLElement[] = [];
    PD_SLOTS.forEach((def) => {
      const sl = def[0],
        lbl = def[1],
        tall = def[2],
        it = hero.gear[sl];
      const boxEl = el('div', 'eq-slot' + (tall ? ' tall' : '') + (it ? ' b' + it.rar : ''));
      boxEl.setAttribute('data-drop-gear', sl);
      boxEl.innerHTML = `<span class="slot-lbl">${lbl}</span>${it ? itemSVG(it, 32) + socketsHTML(it) : '<span class="dim" style="font-size:10px">empty</span>'}`;
      if (selectedRef && selectedRef.type === 'gear' && selectedRef.slot === sl) boxEl.classList.add('selected');
      slotEls[sl] = boxEl;
      pdGrid.appendChild(boxEl);
    });
    pd.appendChild(pdGrid);

    pd.appendChild(el('div', 'dim', '<small>Rings (10 slots)</small>'));
    const rgWrap = el('div', 'eq-slot ring-grid-wrap');
    rgWrap.style.height = 'auto';
    rgWrap.style.border = 'none';
    rgWrap.style.background = 'transparent';
    for (let ri2 = 1; ri2 <= 10; ri2++) {
      ((sl: string) => {
        const it = hero.gear[sl],
          rEl = el('div', 'ring-slot' + (it ? ' b' + it.rar : ''));
        rEl.setAttribute('data-drop-gear', sl);
        rEl.innerHTML = `<span class="slot-lbl">R${ri2}</span>${it ? itemSVG(it, 22) : ''}`;
        if (selectedRef && selectedRef.type === 'gear' && selectedRef.slot === sl) rEl.classList.add('selected');
        ringEls[sl] = rEl;
        rgWrap.appendChild(rEl);
      })('ring' + ri2);
    }
    pd.appendChild(rgWrap);

    const maxF = maxFlaskSlots();
    pd.appendChild(el('div', 'dim', `<small>Belt Flasks (${maxF}/5 unlocked)</small>`));
    const flBar = el('div', 'flask-bar');
    for (let fi = 0; fi < 5; fi++) {
      const locked = fi >= maxF,
        fl = hero.flasks[fi];
      const fEl = el('div', 'flask-slot' + (locked ? ' locked' : '') + (fl ? ' b' + fl.rar : ''));
      fEl.setAttribute('data-drop-flask', String(fi));
      if (locked) fEl.innerHTML = `<span class="slot-lbl">F${fi + 1}</span><span style="font-size:10px;color:#5a6485">LOCK</span>`;
      else if (fl) {
        ensureFlaskShape(fl);
        const pct = Math.round((100 * fl.fill) / fl.maxFill);
        fEl.innerHTML = `<span class="slot-lbl">F${fi + 1}</span><div class="flask-fill-bg" style="height:${pct}%"></div>${itemSVG(fl, 24)}<span class="slot-key">${flaskUses(fl)}/${flaskMaxUses(fl)}</span>`;
      } else fEl.innerHTML = `<span class="slot-lbl">F${fi + 1}</span><span class="dim" style="font-size:9px">empty</span>`;
      if (selectedRef && selectedRef.type === 'flask' && selectedRef.idx === fi) fEl.classList.add('selected');
      flaskEls.push(fEl);
      flBar.appendChild(fEl);
    }
    pd.appendChild(flBar);
    layout.appendChild(pd);

    const bagArea = el('div', 'bag-area');
    const bagTop = el('div');
    bagTop.appendChild(el('b', null, `Bag (${GRID_W}x${GRID_H} · ${hero.bag.length} items) `));
    bagTop.appendChild(
      btn('Auto-Sort', () => {
        selectedRef = null;
        hideItemPopover();
        autoSortBag(hero.bag);
        redo();
      })
    );
    bagTop.appendChild(el('span', 'dim', '<small>Tap any item to inspect or forge · Drag to equip or move</small>'));
    bagArea.appendChild(bagTop);

    const gridWrap = el('div', 'grid-wrap');
    for (let gy = 0; gy < GRID_H; gy++)
      for (let gx = 0; gx < GRID_W; gx++) {
        const c = el('div', 'grid-cell');
        c.style.left = gx * CELL + 'px';
        c.style.top = gy * CELL + 'px';
        gridWrap.appendChild(c);
      }
    const hlEl = el('div', 'grid-hl');
    hlEl.hidden = true;
    gridWrap.appendChild(hlEl);

    const itemEls: { it: any; el: HTMLElement }[] = [];
    hero.bag.forEach((it: any) => {
      const sz = itemSize(it),
        bEl = el('div', 'grid-item b' + it.rar);
      bEl.style.left = it.gx * CELL + 'px';
      bEl.style.top = it.gy * CELL + 'px';
      bEl.style.width = sz.w * CELL + 'px';
      bEl.style.height = sz.h * CELL + 'px';
      bEl.innerHTML =
        itemSVG(it, Math.min(sz.w, sz.h) * 22) +
        socketsHTML(it) +
        (it.base === 'flask' ? `<span class="item-badge">${flaskUses(it)}/${flaskMaxUses(it)}</span>` : '');
      if (selectedRef && selectedRef.type === 'grid' && selectedRef.item === it) bEl.classList.add('selected');
      itemEls.push({ it, el: bEl });
      gridWrap.appendChild(bEl);
    });
    bagArea.appendChild(gridWrap);

    const have = Object.keys(RUNES).filter((k) => hero.runes[k] > 0);
    const cr = hero.craft || {};
    const rp = el(
      'div',
      'item',
      `<b>Runes & Forging Pouch</b>` +
        `<div class="dim" style="font-size:11px;margin-top:2px">` +
        `Awaken: <b>${cr.awake || 0}</b> · ` +
        `<span style="color:#cfd6eb">Lesser Aug (T1–2): <b>${cr.aug || 0}</b></span> · ` +
        `<span style="color:#7fa8ff">Greater Aug (T2–4): <b>${cr.augGreater || 0}</b></span> · ` +
        `<span style="color:#ff9a47">Exalted Aug (T4–6): <b>${cr.augExalted || 0}</b></span> · ` +
        `<span style="color:#ffe066">Mythic Aug (T6–10): <b>${cr.augMythic || 0}</b></span>` +
        `</div>` +
        `<div class="dim" style="font-size:11px;margin-top:2px">` +
        `Reforge: <b>${cr.reforge || 0}</b> · ` +
        `<span style="color:#ff5d6c">Annulment: <b>${cr.annul || 0}</b></span> · ` +
        `<span style="color:#ffe066">Fracturing Seal (Lock): <b>${cr.lock || 0}</b></span> · ` +
        `<span style="color:#54d17a">Linker Prism: <b>${cr.linker || 0}</b></span> · ` +
        `<span style="color:#ff3b5c">Orb of Corruption: <b>${cr.corrupt || 0}</b></span>` +
        `</div>`
    );
    if (!have.length) rp.appendChild(el('div', 'dim', 'No runes yet.'));
    else
      have.forEach((k) => {
        rp.appendChild(el('span', 'rune-pill', `<svg viewBox="0 0 16 16" width="13" height="13">${RUNES[k].svg}</svg>${RUNES[k].name} x${hero.runes[k]}`));
      });
    rp.appendChild(
      el(
        'div',
        'dim',
        `<small>Synergies: ${SYN.map((x) => (s.runes[x[0]] && s.runes[x[1]] ? '<b style="color:#54d17a">[ACTIVE]</b> ' : '') + x[2]).join(' · ')}</small>`
      )
    );
    bagArea.appendChild(rp);
    layout.appendChild(bagArea);
    menu.appendChild(layout);

    function syncSelectedClasses() {
      menu.querySelectorAll('.selected').forEach((node) => node.classList.remove('selected'));
      if (!selectedRef) return;
      if (selectedRef.type === 'grid') {
        const f = itemEls.find((o) => o.it === selectedRef.item);
        if (f) f.el.classList.add('selected');
      } else if (selectedRef.type === 'gear') {
        const d = slotEls[selectedRef.slot] || ringEls[selectedRef.slot];
        if (d) d.classList.add('selected');
      } else if (selectedRef.type === 'flask') {
        const f = flaskEls[selectedRef.idx];
        if (f) f.classList.add('selected');
      }
    }

    function openItemPopoverForRef(ref: any, anchorEl: HTMLElement | null) {
      // Hides any previously displayed item overlay immediately when another item is fetched
      hideItemPopover();
      if (!ref || !anchorEl) return;
      let sel: any = null,
        selSlot: string | null = null,
        selFlask = -1;
      if (ref.type === 'grid' && hero.bag.indexOf(ref.item) >= 0) sel = ref.item;
      else if (ref.type === 'gear' && hero.gear[ref.slot]) {
        sel = hero.gear[ref.slot];
        selSlot = ref.slot;
      } else if (ref.type === 'flask' && hero.flasks[ref.idx]) {
        sel = hero.flasks[ref.idx];
        selFlask = ref.idx;
      }
      if (!sel) return;

      const acts: [string, () => void][] = [];
      if (selSlot) {
        acts.push([
          'Unequip',
          () => {
            if (unequipSlot(selSlot!)) {
              selectedRef = null;
              hideItemPopover();
              redo();
            }
          }
        ]);
      } else if (selFlask >= 0) {
        if (S.mode === 'run' || S.mode === 'hub')
          acts.push([
            'Drink',
            () => {
              useFlask(selFlask);
              hideItemPopover();
              redo();
            }
          ]);
        acts.push([
          'To bag',
          () => {
            const f = hero.flasks[selFlask];
            hero.flasks[selFlask] = null;
            placeOrDrop(f);
            selectedRef = null;
            hideItemPopover();
            redo();
          }
        ]);
      } else {
        const t = targets(sel);
        if (t.why) acts.push([t.why, () => {}]);
        else
          (t.list || []).forEach((x: any) => {
            acts.push([
              x[0],
              () => {
                equipFromBag(sel, x[1]);
                selectedRef = null;
                hideItemPopover();
                redo();
              }
            ]);
          });
        if (inHub)
          acts.push([
            'To stash',
            () => {
              const idx = hero.bag.indexOf(sel);
              if (idx >= 0) {
                hero.bag.splice(idx, 1);
                delete sel.gx;
                delete sel.gy;
                save.stash.push(sel);
                selectedRef = null;
                hideItemPopover();
                redo();
              }
            }
          ]);
        acts.push([
          'Drop',
          () => {
            dropItemFromBag(sel);
            selectedRef = null;
            hideItemPopover();
            redo();
          }
        ]);
        acts.push([
          'Discard',
          () => {
            const idx = hero.bag.indexOf(sel);
            if (idx >= 0) {
              hero.bag.splice(idx, 1);
              selectedRef = null;
              hideItemPopover();
              redo();
            }
          }
        ]);
      }
      if (!sel.corrupted && sel.sock && sel.runes.length < sel.sock)
        have.forEach((k) => {
          acts.push([
            'Socket ' + RUNES[k].name,
            () => {
              sel.runes.push(k);
              hero.runes[k]--;
              sfx('socket');
              redo();
            }
          ]);
        });
      if (!sel.corrupted && sel.rar !== 4) {
        if ((cr.awake || 0) > 0 && (sel.rar === 0 || sel.rar === 1))
          acts.push([
            `Awaken (${cr.awake})`,
            () => {
              const r = applyCraft(sel, 'awake');
              if (r.ok) {
                cr.awake--;
                sfx('craft');
                redo();
              } else {
                noticeMsg = r.msg;
                sfx('deny');
                bagMenu();
              }
            }
          ]);
        if (sel.rar === 2 || sel.rar === 3) {
          const augSpecs: [string, string][] = [
            ['aug', `Lesser Aug T1–2 (${cr.aug || 0})`],
            ['augGreater', `Greater Aug T2–4 (${cr.augGreater || 0})`],
            ['augExalted', `Exalted Aug T4–6 (${cr.augExalted || 0})`],
            ['augMythic', `Mythic Aug T6–10 (${cr.augMythic || 0})`]
          ];
          augSpecs.forEach(([ak, lbl]) => {
            if ((cr[ak] || 0) > 0) {
              acts.push([
                lbl,
                () => {
                  const r = applyCraft(sel, ak);
                  if (r.ok) {
                    cr[ak]--;
                    noticeMsg = r.msg;
                    sfx('craft');
                    redo();
                  } else {
                    noticeMsg = r.msg;
                    sfx('deny');
                    bagMenu();
                  }
                }
              ]);
            }
          });
        }
        if ((cr.reforge || 0) > 0 && (sel.rar === 2 || sel.rar === 3))
          acts.push([
            `Reforge (${cr.reforge})`,
            () => {
              const r = applyCraft(sel, 'reforge');
              if (r.ok) {
                cr.reforge--;
                noticeMsg = r.msg;
                sfx('craft');
                redo();
              } else {
                noticeMsg = r.msg;
                sfx('deny');
                bagMenu();
              }
            }
          ]);
        // Targeted Annulment & Permanent Fracturing Seal Lock per unlocked affix
        if (sel.mods && sel.mods.length > 0 && ((cr.annul || 0) > 0 || (cr.lock || 0) > 0)) {
          sel.mods.forEach((m: any, mi: number) => {
            if (m[4]) return; // already permanently locked
            const mt = ALL_MODS[m[0]];
            const shortName = mt ? `+${m[1]}${mt[4]}` : m[0];
            if ((cr.annul || 0) > 0) {
              acts.push([
                `Annul ${shortName} (${cr.annul})`,
                () => {
                  const r = applyCraft(sel, 'annul', mi);
                  if (r.ok) {
                    cr.annul--;
                    noticeMsg = r.msg;
                    sfx('craft');
                    redo();
                  } else {
                    noticeMsg = r.msg;
                    sfx('deny');
                    bagMenu();
                  }
                }
              ]);
            }
            if ((cr.lock || 0) > 0 && !sel.mods.some((mm: any) => mm[4])) {
              acts.push([
                `Lock ${shortName} (${cr.lock})`,
                () => {
                  const r = applyCraft(sel, 'lock', mi);
                  if (r.ok) {
                    cr.lock--;
                    noticeMsg = r.msg;
                    sfx('craft');
                    redo();
                  } else {
                    noticeMsg = r.msg;
                    sfx('deny');
                    bagMenu();
                  }
                }
              ]);
            }
          });
        }
      }
      if (!sel.corrupted && (cr.corrupt || 0) > 0) {
        acts.push([
          `Corrupt Item (${cr.corrupt}) — RISK`,
          () => {
            const r = applyCraft(sel, 'corrupt');
            if (r.ok) {
              cr.corrupt--;
              noticeMsg = r.msg;
              redo();
            } else {
              noticeMsg = r.msg;
              sfx('deny');
              bagMenu();
            }
          }
        ]);
      }

      const pop = el('div', 'b' + sel.rar);
      pop.id = 'item-popover';
      const pHdr = el('div', 'popover-hdr');
      pHdr.appendChild(el('span', 'dim', '<small>Item Details</small>'));
      const clsBtn = btn('×', () => {
        selectedRef = null;
        hideItemPopover();
        syncSelectedClasses();
      });
      clsBtn.className = 'popover-close';
      pHdr.appendChild(clsBtn);
      pop.appendChild(pHdr);
      pop.appendChild(itemCard(sel, acts));
      if (sel.rar === 4) {
        pop.appendChild(el('div', 'r4', '<small>Unique items cannot be altered by ordinary crafting.</small>'));
      }
      document.body.appendChild(pop);
      activeItemPopover = pop;
      placeOverlayNearRect(
        pop,
        anchorEl.getBoundingClientRect(),
        { left: 8, top: 8, right: window.innerWidth - 8, bottom: window.innerHeight - 8 },
        'around'
      );
    }

    // Re-open item overlay if selection is still valid after an in-place craft/socket action
    if (selectedRef) {
      let anchor: HTMLElement | null = null;
      if (selectedRef.type === 'grid') {
        const f = itemEls.find((o) => o.it === selectedRef.item);
        if (f) anchor = f.el;
      } else if (selectedRef.type === 'gear') {
        anchor = slotEls[selectedRef.slot] || ringEls[selectedRef.slot] || null;
      } else if (selectedRef.type === 'flask') {
        anchor = flaskEls[selectedRef.idx] || null;
      }
      if (anchor) openItemPopoverForRef(selectedRef, anchor);
      else selectedRef = null;
    }

    function clearHighlights() {
      hlEl.hidden = true;
      hlEl.className = 'grid-hl';
      Object.keys(slotEls).forEach((k) => slotEls[k].classList.remove('drop-ok', 'drop-swap', 'drop-bad'));
      Object.keys(ringEls).forEach((k) => ringEls[k].classList.remove('drop-ok', 'drop-swap', 'drop-bad'));
      flaskEls.forEach((e) => e.classList.remove('drop-ok', 'drop-swap', 'drop-bad'));
    }
    function removeOriginItem(fr: any, it: any) {
      if (fr.type === 'grid') {
        const i = hero.bag.indexOf(it);
        if (i >= 0) hero.bag.splice(i, 1);
      } else if (fr.type === 'gear') {
        if (hero.gear[fr.slot] === it) delete hero.gear[fr.slot];
      } else if (fr.type === 'flask') {
        if (hero.flasks[fr.idx] === it) hero.flasks[fr.idx] = null;
      }
    }
    function evaluateTarget(px: number, py: number) {
      clearHighlights();
      if (!drag) return null;
      const it = drag.item,
        sz = itemSize(it),
        gr = gridWrap.getBoundingClientRect();
      if (px >= gr.left && px <= gr.right && py >= gr.top && py <= gr.bottom) {
        const gx = clamp(Math.floor((px - gr.left) / CELL - sz.w / 2 + 0.5), 0, GRID_W - sz.w);
        const gy = clamp(Math.floor((py - gr.top) / CELL - sz.h / 2 + 0.5), 0, GRID_H - sz.h);
        const ov = gridOverlaps(hero.bag, gx, gy, sz.w, sz.h, it);
        hlEl.hidden = false;
        hlEl.style.left = gx * CELL + 'px';
        hlEl.style.top = gy * CELL + 'px';
        hlEl.style.width = sz.w * CELL + 'px';
        hlEl.style.height = sz.h * CELL + 'px';
        if (!ov || ov.length > 1) {
          hlEl.classList.add('drop-bad');
          return { type: 'bad' };
        }
        if (ov.length === 1) {
          hlEl.classList.add('drop-swap');
          return { type: 'grid', gx, gy, swap: ov[0] };
        }
        hlEl.classList.add('drop-ok');
        return { type: 'grid', gx, gy, swap: null };
      }
      const elUnder = document.elementFromPoint(px, py),
        tNode = elUnder && elUnder.closest('[data-drop-gear],[data-drop-flask]');
      if (tNode) {
        const gSlot = tNode.getAttribute('data-drop-gear');
        if (gSlot) {
          if (drag.from.type === 'gear' && drag.from.slot === gSlot) {
            tNode.classList.add('drop-ok');
            return { type: 'same' };
          }
          const chk = canEquipInSlot(it, gSlot, it);
          if (!chk.ok) {
            tNode.classList.add('drop-bad');
            return { type: 'bad' };
          }
          tNode.classList.add(hero.gear[gSlot] ? 'drop-swap' : 'drop-ok');
          return { type: 'gear', slot: gSlot };
        }
        const fIdx = Number(tNode.getAttribute('data-drop-flask'));
        if (drag.from.type === 'flask' && drag.from.idx === fIdx) {
          tNode.classList.add('drop-ok');
          return { type: 'same' };
        }
        if (fIdx >= maxFlaskSlots() || it.base !== 'flask') {
          tNode.classList.add('drop-bad');
          return { type: 'bad' };
        }
        tNode.classList.add(hero.flasks[fIdx] ? 'drop-swap' : 'drop-ok');
        return { type: 'flask', idx: fIdx };
      }
      return { type: 'bad' };
    }
    function commitDrop(res: any) {
      clearHighlights();
      if (!drag) return;
      if (!res || res.type === 'bad' || res.type === 'same') {
        if (drag.from.type === 'cursor') return;
        if (drag.dom) drag.dom.classList.remove('dragging');
        clearGhost();
        return;
      }
      const it = drag.item,
        fr = drag.from;
      if (res.type === 'grid') {
        if (res.swap) {
          removeOriginItem(fr, it);
          const swIdx = hero.bag.indexOf(res.swap);
          if (swIdx >= 0) hero.bag.splice(swIdx, 1);
          delete res.swap.gx;
          delete res.swap.gy;
          it.gx = res.gx;
          it.gy = res.gy;
          hero.bag.push(it);
          settle('grid');
          clearGhost();
          drag = { item: res.swap, from: { type: 'cursor' }, ghost: makeGhost(res.swap, lastPtr.x, lastPtr.y), moved: true };
          selectedRef = null;
          redo();
          return;
        } else {
          removeOriginItem(fr, it);
          it.gx = res.gx;
          it.gy = res.gy;
          hero.bag.push(it);
          settle('grid');
          clearGhost();
          selectedRef = null;
          redo();
          return;
        }
      }
      if (res.type === 'gear') {
        const sl = res.slot,
          old = hero.gear[sl];
        removeOriginItem(fr, it);
        if (sl === 'main' && BASES[it.base]?.two && hero.gear.off) {
          const off = hero.gear.off;
          delete hero.gear.off;
          placeOrDrop(off);
        }
        hero.gear[sl] = it;
        delete it.gx;
        delete it.gy;
        clearGhost();
        if (old) drag = { item: old, from: { type: 'cursor' }, ghost: makeGhost(old, lastPtr.x, lastPtr.y), moved: true };
        settle(sl);
        selectedRef = null;
        redo();
        return;
      }
      if (res.type === 'flask') {
        const fi = res.idx,
          oldF = hero.flasks[fi];
        removeOriginItem(fr, it);
        hero.flasks[fi] = it;
        delete it.gx;
        delete it.gy;
        clearGhost();
        if (oldF) drag = { item: oldF, from: { type: 'cursor' }, ghost: makeGhost(oldF, lastPtr.x, lastPtr.y), moved: true };
        selectedRef = null;
        redo();
        return;
      }
    }

    let lastPtr = { x: 0, y: 0 };
    bagHandlers = {
      move(e: PointerEvent) {
        lastPtr = { x: e.clientX, y: e.clientY };
        if (pending && !drag && Math.hypot(e.clientX - pending.x, e.clientY - pending.y) > 5) {
          hideItemPopover();
          const p = pending;
          pending = null;
          p.dom.classList.add('dragging');
          drag = { item: p.item, from: p.from, dom: p.dom, ghost: makeGhost(p.item, e.clientX, e.clientY), moved: true };
        }
        if (drag) {
          moveGhost(e.clientX, e.clientY);
          evaluateTarget(e.clientX, e.clientY);
        }
      },
      up(e: PointerEvent) {
        lastPtr = { x: e.clientX, y: e.clientY };
        if (pending) {
          const p = pending;
          pending = null;
          selectedRef = p.sel;
          syncSelectedClasses();
          openItemPopoverForRef(p.sel, p.dom);
          return;
        }
        if (drag && drag.moved) {
          if (drag.from.type === 'cursor' && e.button === 2) {
            cancelOrReturnDrag();
            redo();
            return;
          }
          commitDrop(evaluateTarget(e.clientX, e.clientY));
        }
      },
      cancel() {
        if (pending) {
          pending = null;
          return;
        }
        if (drag) {
          if (drag.from.type !== 'cursor') {
            if (drag.dom) drag.dom.classList.remove('dragging');
            clearHighlights();
            clearGhost();
          } else {
            cancelOrReturnDrag();
            redo();
          }
        }
      }
    };
    function bindSource(dom: HTMLElement, item: any, from: any, sel: any) {
      dom.addEventListener('pointerdown', (e: PointerEvent) => {
        if (e.button === 2) {
          if (drag) {
            e.preventDefault();
            cancelOrReturnDrag();
            redo();
          }
          return;
        }
        lastPtr = { x: e.clientX, y: e.clientY };
        if (drag && drag.from.type === 'cursor') {
          e.preventDefault();
          commitDrop(evaluateTarget(e.clientX, e.clientY));
          return;
        }
        e.preventDefault();
        pending = { item, from, sel, dom, x: e.clientX, y: e.clientY };
      });
    }
    itemEls.forEach((o) => bindSource(o.el, o.it, { type: 'grid', gx: o.it.gx, gy: o.it.gy }, { type: 'grid', item: o.it }));
    Object.keys(slotEls).forEach((sl) => {
      if (hero.gear[sl]) bindSource(slotEls[sl], hero.gear[sl], { type: 'gear', slot: sl }, { type: 'gear', slot: sl });
      else
        slotEls[sl].addEventListener('pointerdown', () => {
          hideItemPopover();
          if (drag && drag.from.type === 'cursor') commitDrop(evaluateTarget(lastPtr.x, lastPtr.y));
        });
    });
    Object.keys(ringEls).forEach((sl) => {
      if (hero.gear[sl]) bindSource(ringEls[sl], hero.gear[sl], { type: 'gear', slot: sl }, { type: 'gear', slot: sl });
      else
        ringEls[sl].addEventListener('pointerdown', () => {
          hideItemPopover();
          if (drag && drag.from.type === 'cursor') commitDrop(evaluateTarget(lastPtr.x, lastPtr.y));
        });
    });
    flaskEls.forEach((fEl, fi) => {
      if (hero.flasks[fi]) bindSource(fEl, hero.flasks[fi], { type: 'flask', idx: fi }, { type: 'flask', idx: fi });
      else
        fEl.addEventListener('pointerdown', () => {
          hideItemPopover();
          if (drag && drag.from.type === 'cursor') commitDrop(evaluateTarget(lastPtr.x, lastPtr.y));
        });
    });
    gridWrap.addEventListener('pointerdown', (e) => {
      if (drag && drag.from.type === 'cursor' && e.target === gridWrap) commitDrop(evaluateTarget(e.clientX, e.clientY));
    });
    menu.onpointerdown = (e) => {
      const tgt = e.target as Element | null;
      if (tgt && !tgt.closest('#item-popover,.grid-item,.eq-slot,.ring-slot,.flask-slot')) {
        if (activeItemPopover) {
          selectedRef = null;
          hideItemPopover();
          syncSelectedClasses();
        }
      }
    };
    menu.oncontextmenu = (e) => {
      if (drag) {
        e.preventDefault();
        cancelOrReturnDrag();
        redo();
      }
    };
    menu.scrollTop = top;
  }

  function stashMenu() {
    S.closable = true;
    const top = menu.scrollTop;
    show(
      `<h2>Shared stash (${save.stash.length} items)</h2><p class="dim">Every character can reach it. Open the bag to put items in.</p>`,
      [
        ['Close', closeMenu],
        [
          'Open bag',
          () => {
            bagTab = 'gear';
            bagMenu();
          }
        ]
      ]
    );
    if (!save.stash.length) menu.appendChild(el('p', null, 'The stash is empty.'));
    const cols = el('div', 'cols');
    menu.appendChild(cols);
    save.stash.forEach((it: any, i: number) => {
      const c = el('div', 'col');
      c.appendChild(
        itemCard(it, [
          [
            'Take to bag',
            () => {
              const sz = itemSize(it),
                sp = findSpot(hero.bag, sz.w, sz.h);
              if (!sp) {
                noticeMsg = `No room in bag (${sz.w}x${sz.h} needed).`;
                stashMenu();
                return;
              }
              save.stash.splice(i, 1);
              it.gx = sp.gx;
              it.gy = sp.gy;
              hero.bag.push(it);
              persist();
              stashMenu();
            }
          ]
        ])
      );
      cols.appendChild(c);
    });
    menu.scrollTop = top;
  }

  function worth(it: any) {
    return Math.round((4 + it.ilvl * 2.5) * [1, 1.6, 2.8, 6, 14][it.rar] + it.runes.length * 10);
  }
  function stock() {
    const list: any[] = [];
    while (list.length < 4) list.push(makeItem(hero.deep || 1, { noUnique: true }));
    list.push(makeFlask(hero.deep || 1));
    return { items: list, rune: pick(Object.keys(RUNES)) };
  }
  function shopMenu() {
    S.closable = true;
    const top = menu.scrollTop;
    hero.gold = hero.gold || 0;
    hero.shards = hero.shards || 0;
    hero.shop = hero.shop || stock();
    ensureCharShape(hero);
    persist();
    show(
      `<h2>Shop & Trainer · ${hero.gold}g · ${hero.shards} Soul Shards</h2><p class="dim">Buy gear, forging stones, runes, or unlock Active Skills with Soul Shards.</p>`,
      [['Close', closeMenu]]
    );
    const cols = el('div', 'cols'),
      a = el('div', 'col', '<h3>Merchant</h3>'),
      b = el('div', 'col', '<h3>Sell from bag</h3>'),
      c = el('div', 'col', '<h3>Skill Trainer (Soul Shards)</h3>');
    cols.appendChild(a);
    cols.appendChild(b);
    cols.appendChild(c);
    menu.appendChild(cols);
    function done() {
      persist();
      shopMenu();
    }
    function buy(price: number, give: () => boolean): [string, () => void] {
      return [
        (hero.gold >= price ? 'Buy ' : 'Need ') + price + 'g',
        () => {
          if (hero.gold < price) return;
          if (give()) {
            hero.gold -= price;
            done();
          }
        }
      ];
    }

    const crBox = el('div', 'item', '<b>Forging Stones</b><small class="dim">Add mods to items in your Bag.</small>');
    (
      [
        ['Awakening Stone (White->Green->Blue)', 25, 'awake'],
        ['Augment Orb (+Mod / ->Rare)', 55, 'aug'],
        ['Reforge Stone (Reroll mods)', 45, 'reforge']
      ] as [string, number, string][]
    ).forEach((st) => {
      crBox.appendChild(
        btn(`${st[0]} · ${st[1]}g`, () => {
          if (hero.gold < st[1]) return;
          hero.gold -= st[1];
          hero.craft[st[2]] = (hero.craft[st[2]] || 0) + 1;
          done();
        })
      );
    });
    a.appendChild(crBox);

    hero.shop.items.forEach((it: any, i: number) => {
      a.appendChild(
        itemCard(it, [
          buy(worth(it) * 4, () => {
            const sz = itemSize(it),
              sp = findSpot(hero.bag, sz.w, sz.h);
            if (!sp) {
              noticeMsg = 'Bag full!';
              shopMenu();
              return false;
            }
            hero.shop.items.splice(i, 1);
            it.gx = sp.gx;
            it.gy = sp.gy;
            hero.bag.push(it);
            return true;
          })
        ])
      );
    });
    const r = hero.shop.rune;
    if (r) {
      const d = el(
        'div',
        'item',
        `<div style="display:flex;align-items:center;gap:6px"><svg viewBox="0 0 16 16" width="16" height="16">${RUNES[r].svg}</svg><b>${RUNES[r].name}</b></div><small>${RUNES[r].text}</small>`
      );
      const o = buy(60, () => {
        hero.runes = hero.runes || {};
        hero.runes[r] = (hero.runes[r] || 0) + 1;
        hero.shop.rune = null;
        return true;
      });
      d.appendChild(btn(o[0], o[1]));
      a.appendChild(d);
    }

    const bulk = el('div');
    [0, 1, 2].forEach((rr) => {
      const nm = ['Common', 'Uncommon', 'Magic'][rr];
      const matches = hero.bag.filter((it: any) => it.rar === rr && it.base !== 'flask');
      if (matches.length) {
        const sum = matches.reduce((acc: number, it: any) => acc + worth(it), 0);
        bulk.appendChild(
          btn(`Sell ${nm} (${matches.length} · +${sum}g)`, () => {
            hero.gold += sum;
            hero.bag = hero.bag.filter((it: any) => !(it.rar === rr && it.base !== 'flask'));
            done();
          })
        );
      }
    });
    b.appendChild(bulk);
    if (!hero.bag.length) b.appendChild(el('p', 'dim', 'Bag empty.'));
    hero.bag.forEach((it: any, i: number) => {
      b.appendChild(
        itemCard(it, [
          [
            `Sell ${worth(it)}g`,
            () => {
              hero.gold += worth(it);
              hero.bag.splice(i, 1);
              done();
            }
          ]
        ])
      );
    });

    // Class Retraining (Gold Fee) — refunds passive web & ascendancy cleanly to new class
    const retrainFee = 150 + (hero.lvl || 1) * 25;
    const clsRetrainBox = el(
      'div',
      'item',
      `<b>Class Retraining · ${retrainFee}g</b>` +
        `<small class="dim">Current: <b>${CLASSES[hero.cls]?.name || hero.cls}</b>. Switching classes refunds all Skill Web points to the new class origin${hero.asc ? ' and resets your Ascendancy choice (points refunded)' : ''}.</small>`
    );
    const retrainRow = el('div', 'cust-row');
    Object.keys(CLASSES).forEach((cid) => {
      if (cid === hero.cls) return;
      const canPay = (hero.gold || 0) >= retrainFee;
      const cb = btn(
        canPay ? `Switch -> ${CLASSES[cid].name} (${retrainFee}g)` : `${CLASSES[cid].name} (Need ${retrainFee}g)`,
        () => {
          if ((hero.gold || 0) < retrainFee) return;
          hero.gold -= retrainFee;
          hero.cls = cid;
          hero.tree = { [startNodeForClass(cid)]: 1 };
          if (hero.asc && ASCENDANCIES[hero.asc]?.cls !== cid) {
            hero.asc = null;
            hero.ascTree = {};
          }
          ensureCharShape(hero);
          ST = stats();
          if (P) P.hp = Math.min(P.hp, ST.maxLife);
          sfx('lvl');
          noticeMsg = `Retrained as ${CLASSES[cid].name} for ${retrainFee}g! All Skill Web points refunded.`;
          done();
        }
      );
      if (!canPay) cb.disabled = true;
      retrainRow.appendChild(cb);
    });
    clsRetrainBox.appendChild(retrainRow);
    c.appendChild(clsRetrainBox);

    // Tiered Skill Gem, Support Gem & Essence Support Trainer
    const tTabs = el('div', 'cust-row');
    (
      [
        ['t1', 'Skills T1'],
        ['t2', 'Skills T2'],
        ['t34', 'Skills T3–T4'],
        ['sup', 'Skill Supports'],
        ['ess_sup', 'Essence Supports']
      ] as [typeof trainerTab, string][]
    ).forEach(([tk, tl]) => {
      const tb = btn(tl, () => {
        trainerTab = tk;
        done();
      });
      if (trainerTab === tk) tb.className = 'active-opt';
      tTabs.appendChild(tb);
    });
    c.appendChild(tTabs);

    if (trainerTab === 'ess_sup') {
      ESSENCE_SUPPORT_IDS.forEach((eid) => {
        const eg = ESSENCE_SUPPORTS[eid];
        const cur = (hero.essenceSupports && hero.essenceSupports[eid]) || 0;
        const maxed = cur >= 5;
        const shardCost = Math.max(2, Math.round((eg.cost || 120) / 45));
        const sd = el(
          'div',
          'item',
          `<b style="color:${eg.color}">[${eg.code}] ${eg.name}${cur ? ` (Rank ${cur}/5)` : ''}</b>` +
            `<small class="dim">Req Lv ${eg.req} · Links to: ${eg.targets.join(' / ').toUpperCase()}</small>` +
            `<small>${eg.desc}</small>`
        );
        const buyBtn = btn(maxed ? 'Max Rank (5/5)' : `${cur ? 'Upgrade' : 'Buy'} (${shardCost} Shards)`, () => {
          if (maxed || hero.shards < shardCost) return;
          hero.shards -= shardCost;
          hero.essenceSupports = hero.essenceSupports || {};
          hero.essenceSupports[eid] = Math.min(5, (hero.essenceSupports[eid] || 0) + 1);
          ST = stats();
          rebuildPassiveMinions();
          sfx('loot');
          done();
        });
        if (maxed || hero.shards < shardCost) buyBtn.disabled = true;
        sd.appendChild(buyBtn);
        c.appendChild(sd);
      });
    } else if (trainerTab === 'sup') {
      SUPPORT_IDS.forEach((supId) => {
        const sg = SUPPORT_GEMS[supId];
        const cur = (hero.supports && hero.supports[supId]) || 0;
        const maxed = cur >= 5;
        const sd = el(
          'div',
          'item',
          `<b style="color:${sg.color}">${sg.name}${cur ? ` (Rank ${cur}/5)` : ''}</b>` +
            `<small class="dim">Tier ${sg.tier} · Req Lv ${sg.req} · Supports: ${sg.tags.join(' / ')} · CD ×${sg.cdMult.toFixed(2)}</small>` +
            `<small>${sg.desc}</small>`
        );
        const buyBtn = btn(maxed ? 'Max Rank (5/5)' : `${cur ? 'Upgrade' : 'Buy'} (${sg.cost} Shards)`, () => {
          if (maxed || hero.shards < sg.cost) return;
          hero.shards -= sg.cost;
          hero.supports = hero.supports || {};
          hero.supports[supId] = Math.min(5, (hero.supports[supId] || 0) + 1);
          sfx('loot');
          done();
        });
        if (maxed || hero.shards < sg.cost) buyBtn.disabled = true;
        sd.appendChild(buyBtn);
        c.appendChild(sd);
      });
    } else {
      const showIds = SKILL_IDS.filter((sid) => {
        const t = SKILLS[sid].tier;
        if (trainerTab === 't1') return t === 1;
        if (trainerTab === 't2') return t === 2;
        return t >= 3;
      });
      showIds.forEach((sid) => {
        const sk = SKILLS[sid],
          cur = (hero.skills && hero.skills[sid]) || 0;
        const tCol = SKILL_TIER_COLORS[sk.tier as 1 | 2 | 3 | 4] || '#eef0f7';
        const sd = el(
          'div',
          'item',
          `<b style="color:${tCol}">${sk.name}${cur ? ` (Rank ${cur})` : ''}</b>` +
            `<small class="dim">Tier ${sk.tier} · Req Lv ${sk.req} · CD ${sk.cd}s · ${WEAPON_REQ_LABELS[sk.weaponReq]}</small>` +
            `<small>${sk.desc}</small>`
        );
        const buyBtn = btn(`${cur ? 'Upgrade Rank ' : 'Learn '}(${sk.cost} Shards)`, () => {
          if (hero.shards < sk.cost) return;
          hero.shards -= sk.cost;
          hero.skills = hero.skills || {};
          hero.skills[sid] = (hero.skills[sid] || 0) + 1;
          const wOk = checkSkillWeapon(sk.weaponReq, hero.gear.main?.base, hero.gear.off?.base).ok;
          if (wOk && (hero.lvl || 1) >= sk.req) {
            for (let j = 0; j < 3; j++)
              if (!hero.eqSkills[j] && hero.eqSkills.indexOf(sid) < 0) {
                hero.eqSkills[j] = sid;
                break;
              }
          }
          sfx('loot');
          done();
        });
        if (hero.shards < sk.cost) buyBtn.disabled = true;
        sd.appendChild(buyBtn);
        c.appendChild(sd);
      });
    }
    menu.scrollTop = top;
  }

  function bossMenu() {
    if (S.mode !== 'run') return;
    let extra = '';
    if (S.bonusAwarded)
      extra += `<p class="r1"><b>+${S.bonusAwarded} Bonus Skill Point${S.bonusAwarded > 1 ? 's' : ''} unlocked!</b> (${hero.bonusPts}/${MAX_BONUS_PTS} Bonus Points)</p>`;
    if (S.trialUnlocked)
      extra += `<p class="r4"><b>Ascendancy Rite ${S.trialUnlocked} Complete!</b> Open your Skill Web [${label('bag')}] to access your Ascendancy.</p>`;
    const sbDef = S.secretBoss ? SECRET_BOSS_BY_ID[S.secretBoss] : null;
    const pbDef = S.pinnacleBoss ? PINNACLE_BOSS_BY_ID[S.pinnacleBoss] : null;
    const titleStr = S.endlessFloor > 0
      ? `Abyssal Spire · Floor ${S.endlessFloor} Warden Slain!`
      : pbDef
        ? `Pinnacle Titan Vanquished · ${pbDef.name}`
        : S.trial
          ? `Ascendancy Trial ${S.trial} Complete!`
          : sbDef
            ? `Secret Boss Defeated · ${sbDef.name}`
            : `Depth ${S.depth} cleared`;
    const acts: [string, () => void][] = [];
    acts.push(['Stay in Boss Room', closeMenu]);
    if (S.endlessFloor > 0) acts.push([`Ascend to Spire Floor ${S.endlessFloor + 1}`, () => advanceEndlessFloor()]);
    if (S.trial && S.returnState) acts.push(['Return to Run', returnFromTrial]);
    acts.push(['Open World Map [M]', () => worldMapMenu(bossMenu)]);
    acts.push(['Leave for the hub', leaveRun]);
    if (!S.trial && !S.secretBoss && !S.pinnacleBoss && !(S.endlessFloor > 0)) acts.push(['Go to depth ' + (S.depth + 1), nextDepth]);
    show(
      `<h1>${titleStr}</h1>${extra}<p>You may stay in the arena to pick up any remaining drops, return to the hub, or continue onward.</p>`,
      acts
    );
  }

  /* ============================================================================
     NEW MODALS: DEEP RAIDS, ESSENCE & MINIONS, SPIRIT BROKER, 5 RESCUED HUB NPCS,
     AND LIVE WEBSOCKET MULTIPLAYER HUB + PARTY CHAT + ATOMIC PLAYER TRADING
     ============================================================================ */

  let activeRaidTierView = 1;

  function openRaidsModal(onBack?: () => void) {
    if (!hero) return;
    ensureCharShape(hero);
    ST = stats();
    S.closable = true;
    const unlockedTier = highestUnlockedRaidTier(hero.clearedRaidBosses);
    const pCap = prestigeCapFromRaids(hero.clearedRaidBosses);
    if (activeRaidTierView < 1 || activeRaidTierView > unlockedTier + 1) activeRaidTierView = unlockedTier;
    const tierBosses = getRaidBossesForTier(activeRaidTierView);
    const clearedInTier = tierBosses.filter((b) => hero.clearedRaidBosses && hero.clearedRaidBosses[b.id]).length;

    const topActs: [string, () => void][] = [];
    if (onBack) topActs.push(['Back', onBack]);
    topActs.push(['Open Prestige Allocator', () => openPrestigeWebModal(() => openRaidsModal(onBack))]);
    topActs.push(['Resume', closeMenu]);

    show(
      `<h1>Deep Raids &amp; Raid Chest</h1>` +
        `<p>Current Level: <b>${formatHeroLevelHTML(hero)}</b> · Prestige Cap: <b style="color:#7fe0ff">P${pCap}</b> · Highest Unlocked Raid Tier: <b style="color:#ffe066">Tier ${unlockedTier}</b></p>` +
        `<p class="dim">Defeat all 5 Raid Bosses of a Tier to raise your Prestige Level Cap by +100 and unlock the next Deep Raid Tier. Every Raid Boss grants a permanent first-clear stat bonus and drops Raid Crests for your 10-slot Raid Chest.</p>`,
      topActs,
      'raids'
    );

    // Tier Selector Row
    const tierBar = el('div', 'cust-row');
    const maxShowTier = Math.max(unlockedTier + 1, activeRaidTierView);
    for (let t = 1; t <= maxShowTier; t++) {
      const tb = btn(`Tier ${t} (P${(t - 1) * 100}–P${t * 100})${t > unlockedTier ? ' [Locked]' : ''}`, () => {
        activeRaidTierView = t;
        openRaidsModal(onBack);
      });
      if (t === activeRaidTierView) tb.className = 'active-opt';
      tierBar.appendChild(tb);
    }
    menu.appendChild(tierBar);

    const tierMeta = el(
      'div',
      'endgame-banner',
      `<b>Tier ${activeRaidTierView} Deep Raid Progress: ${clearedInTier} / 5 Bosses Vanquished</b>` +
        `<div class="endgame-milestones">${
          activeRaidTierView <= unlockedTier
            ? clearedInTier >= 5
              ? `Tier ${activeRaidTierView} Complete! Prestige Cap raised to P${(activeRaidTierView + 1) * 100}.`
              : `Clear all 5 wings to push your Prestige Cap to P${(activeRaidTierView + 1) * 100}.`
            : `Clear all 5 bosses of Tier ${activeRaidTierView - 1} to unlock Tier ${activeRaidTierView}.`
        }</div>`
    );
    menu.appendChild(tierMeta);

    const bossGrid = el('div', 'pinnacle-grid');
    tierBosses.forEach((bDef) => {
      const isCleared = !!(hero.clearedRaidBosses && hero.clearedRaidBosses[bDef.id]);
      const tierUnlocked = activeRaidTierView <= unlockedTier || sandboxActive;
      const lvlReady = (hero.lvl || 1) >= MAX_LEVEL && ((hero.prestige || 0) >= bDef.reqPrestige || sandboxActive);
      const canFight = tierUnlocked && lvlReady;
      const card = el(
        'div',
        'item raid-boss-card',
        `<div class="pinnacle-head">` +
          `<b style="color:${bDef.color}">${bDef.name} ${isCleared ? '<span class="r1">[CLEARED]</span>' : ''}</b>` +
          `<small class="dim">${bDef.title} · Req Lv 100 / P${bDef.reqPrestige} · ${ELEM_META[bDef.elem]?.name || bDef.elem}</small>` +
          `</div>` +
          `<small>First-Clear Bonus: <b style="color:#ffe066">+${bDef.firstClearBonus.val} ${bDef.firstClearBonus.label}</b> &amp; +${bDef.firstClearPrestigePts} Prestige Pts</small>` +
          `<small class="dim">Scaling: HP ×${bDef.hpMult} · DMG ×${bDef.dmgMult} · Drops Raid Crest for 10-Slot Raid Chest</small>`
      );
      const actBtn = btn(
        canFight ? (isCleared ? `Re-Challenge ${bDef.name}` : `Enter Raid · ${bDef.name}`) : `Locked (Need Tier ${activeRaidTierView} & P${bDef.reqPrestige})`,
        () => {
          if (!canFight) return;
          closeMenu();
          startRaidBoss(bDef);
        }
      );
      if (canFight) actBtn.className = 'primary-btn';
      else actBtn.disabled = true;
      card.appendChild(actBtn);
      bossGrid.appendChild(card);
    });
    menu.appendChild(bossGrid);

    // 10-Slot Raid Chest
    menu.appendChild(el('h2', null, `10-Slot Raid Chest (${(hero.raidChest || []).filter(Boolean).length}/${RAID_CHEST_SLOTS} Slotted)`));
    const chestGrid = el('div', 'raid-chest-grid');
    for (let idx = 0; idx < RAID_CHEST_SLOTS; idx++) {
      const sl = hero.raidChest[idx] as RaidRelicItem | null;
      const card = el('div', 'item raid-chest-slot');
      if (sl) {
        card.style.borderColor = sl.color || '#7fe0ff';
        card.innerHTML =
          `<small class="dim">Slot #${idx + 1} · T${sl.tier}</small>` +
          `<b style="color:${sl.color}">${sl.name}</b>` +
          `<small style="color:#54d17a">+${sl.statVal} ${sl.statLabel}</small>`;
        card.appendChild(
          btn('Unequip', () => {
            hero.raidRelicBag = hero.raidRelicBag || [];
            hero.raidRelicBag.push(sl);
            hero.raidChest[idx] = null;
            ST = stats();
            persist();
            openRaidsModal(onBack);
          })
        );
      } else {
        card.innerHTML = `<small class="dim">Slot #${idx + 1}</small><span class="dim">Empty Crest Slot</span>`;
      }
      chestGrid.appendChild(card);
    }
    menu.appendChild(chestGrid);

    // Raid Relic Bag
    const rBag: RaidRelicItem[] = hero.raidRelicBag || [];
    menu.appendChild(el('h3', null, `Raid Crest Stash (${rBag.length})`));
    if (!rBag.length) {
      menu.appendChild(el('p', 'dim', 'No unequipped Raid Crests. Defeat Deep Raid Bosses to collect Raid Crests and slot up to 10 in your Raid Chest.'));
    } else {
      const bagWrap = el('div', 'raid-chest-grid');
      rBag.forEach((rel, rIdx) => {
        const rc = el(
          'div',
          'item',
          `<b style="color:${rel.color}">${rel.name}</b><small class="dim">Tier ${rel.tier} Crest</small><small style="color:#54d17a">+${rel.statVal} ${rel.statLabel}</small>`
        );
        const freeSlot = hero.raidChest.findIndex((x: any) => !x);
        const eqBtn = btn(freeSlot >= 0 ? `Slot (#${freeSlot + 1})` : 'Chest Full', () => {
          if (freeSlot < 0) return;
          hero.raidChest[freeSlot] = rel;
          hero.raidRelicBag.splice(rIdx, 1);
          ST = stats();
          persist();
          sfx('loot');
          openRaidsModal(onBack);
        });
        if (freeSlot < 0) eqBtn.disabled = true;
        rc.appendChild(eqBtn);
        rc.appendChild(
          btn('Salvage (+120g)', () => {
            hero.gold = (hero.gold || 0) + 120 * Math.max(1, rel.tier);
            hero.raidRelicBag.splice(rIdx, 1);
            persist();
            openRaidsModal(onBack);
          })
        );
        bagWrap.appendChild(rc);
      });
      menu.appendChild(bagWrap);
    }
  }

  function openEssenceModal(onBack?: () => void) {
    if (!hero) return;
    ensureCharShape(hero);
    ST = stats();
    S.closable = true;

    const topActs: [string, () => void][] = [];
    if (onBack) topActs.push(['Back', onBack]);
    topActs.push(['Resume', closeMenu]);

    const essDefeated = ESSENCE_BOSSES.filter((b) => hero.essenceBossesDefeated && hero.essenceBossesDefeated[b.id]).length;
    const globalResMult = Math.max(0.45, 1 - (ST.essenceResEffPct || 0) / 100);
    const calcEssCostUI = (baseCost: number, linkedSups?: (string | null)[]) => {
      let mult = globalResMult;
      (linkedSups || []).forEach((supId) => {
        if (!supId || !ESSENCE_SUPPORTS[supId]) return;
        const rk = Math.max(1, Math.min(5, (hero.essenceSupports && hero.essenceSupports[supId]) || 1));
        const m = ESSENCE_SUPPORTS[supId].mods;
        if (m.resCostMult) mult *= Math.max(0.68, m.resCostMult - (rk - 1) * 0.03);
      });
      return Math.max(5, Math.round(baseCost * mult));
    };

    const ownedEssSups = ESSENCE_SUPPORT_IDS.filter((eid) => ((hero.essenceSupports && hero.essenceSupports[eid]) || 0) > 0);
    const buildEssSupRow = (
      targetKind: 'aura' | 'minion' | 'cast_on',
      linkedArr: (string | null)[],
      onUpdate: (nextArr: (string | null)[]) => void
    ) => {
      const row = el('div', 'ess-sup-row');
      const compat = ownedEssSups.filter((eid) => isEssenceSupportCompatible(targetKind, eid));
      if (compat.length === 0) {
        row.appendChild(el('small', 'dim', 'No compatible Essence Supports owned (buy in Trainer -> Essence Supports).'));
        return row;
      }
      for (let sIdx = 0; sIdx < 2; sIdx++) {
        const sel = document.createElement('select');
        sel.className = 'cast-on-select';
        const emptyOpt = document.createElement('option');
        emptyOpt.value = '';
        emptyOpt.textContent = `Essence Support ${sIdx + 1}: (Empty)`;
        sel.appendChild(emptyOpt);
        const curVal = linkedArr[sIdx] || '';
        compat.forEach((eid) => {
          const def = ESSENCE_SUPPORTS[eid];
          const rk = (hero.essenceSupports && hero.essenceSupports[eid]) || 1;
          const o = document.createElement('option');
          o.value = eid;
          o.textContent = `[${def.code}] ${def.name} (R${rk})`;
          if (eid === curVal) o.selected = true;
          sel.appendChild(o);
        });
        sel.onchange = () => {
          const next: (string | null)[] = [linkedArr[0] || null, linkedArr[1] || null];
          const picked = sel.value || null;
          // Avoid duplicate support in the other slot
          const other = sIdx === 0 ? 1 : 0;
          if (picked && next[other] === picked) next[other] = null;
          next[sIdx] = picked;
          onUpdate(next);
        };
        row.appendChild(sel);
      }
      return row;
    };

    show(
      `<h1>Essence, Cast-On Triggers, Minions &amp; Auras</h1>` +
        `<p>Available Essence: <b style="color:#c98aff">${ST.freeEssence} / ${ST.maxEssence}</b> · Reserved: <b>${ST.reservedEssence || 0}</b>` +
        ((ST.essenceResEffPct || 0) > 0 ? ` · Reservation Efficiency: <b style="color:#7fe0ff">+${ST.essenceResEffPct}%</b>` : '') +
        ` · Essence Wardens: <b style="color:#7fe0ff">${essDefeated} / ${ESSENCE_BOSSES.length}</b></p>` +
        `<p class="dim">Reserve Essence to power <b>Cast-On Meta Gems (100 Base Essence)</b>, Passive Minions, and Permanent Auras. Link <b>Essence Support Gems</b> (Class Trainer -> Essence Supports) to amplify or discount reservations.</p>`,
      topActs,
      'essence'
    );

    // 1. "Cast On" Essence Meta Gems Section (100 Essence each, 0->100% Trigger Meter)
    const activeCastCount = CAST_ON_GEMS.filter((cg) => hero.castOn && hero.castOn[cg.id]?.active).length;
    menu.appendChild(
      el(
        'h2',
        null,
        `"Cast On" Essence Meta Gems (${activeCastCount}/${CAST_ON_GEMS.length} Active · 100 Base Essence)`
      )
    );
    const ownedSkillIds = SKILL_IDS.filter((sid) => ((hero.skills && hero.skills[sid]) || 0) > 0);
    const castGrid = el('div', 'essence-grid');
    CAST_ON_GEMS.forEach((cg) => {
      const cfg = (hero.castOn && hero.castOn[cg.id]) || { active: false, skillId: null, supports: [null, null] };
      const linked = Array.isArray(cfg.supports) ? cfg.supports : [null, null];
      const effCost = calcEssCostUI(cg.cost, linked);
      const isOn = !!cfg.active;
      const canToggleOn = !isOn && (ST.freeEssence || 0) >= effCost;
      const meterPct = clamp(Math.round((P && P.metaMeters && P.metaMeters[cg.id]) || 0), 0, 100);
      const slottedSk = cfg.skillId && SKILLS[cfg.skillId] ? SKILLS[cfg.skillId] : null;
      const card = el(
        'div',
        'item' + (isOn ? ' b2' : ''),
        `<b style="color:${cg.color}">${cg.icon} ${cg.name} ${isOn ? '<span class="r1">[ACTIVE]</span>' : ''}</b>` +
          `<small class="dim">Reserves ${effCost} Essence (Base ${cg.cost}) · Trigger: ${cg.triggerLabel}</small>` +
          `<small>${cg.desc}</small>`
      );

      // Trigger Meter bar
      const meterWrap = el('div', 'cast-on-meter-bar');
      const meterFill = el('div', 'cast-on-meter-fill');
      meterFill.style.width = `${meterPct}%`;
      meterFill.style.background = cg.color;
      meterWrap.appendChild(meterFill);
      card.appendChild(meterWrap);
      card.appendChild(
        el(
          'small',
          'dim',
          `Trigger Energy: ${meterPct}% / 100%${slottedSk ? ` · Auto-Casts: ${slottedSk.name}` : ' · Select a Skill Gem below'}`
        )
      );

      // Slotted Skill Gem dropdown
      const skSel = document.createElement('select');
      skSel.className = 'cast-on-select';
      const noneOpt = document.createElement('option');
      noneOpt.value = '';
      noneOpt.textContent = '-- Slot Active Skill Gem to Trigger --';
      skSel.appendChild(noneOpt);
      ownedSkillIds.forEach((sid) => {
        const sk = SKILLS[sid];
        const rk = (hero.skills && hero.skills[sid]) || 1;
        const wOk = checkSkillWeapon(sk.weaponReq, hero.gear.main?.base, hero.gear.off?.base).ok;
        const o = document.createElement('option');
        o.value = sid;
        o.textContent = `${sk.name} (R${rk})${wOk ? '' : ' [Wrong Weapon]'}`;
        if (cfg.skillId === sid) o.selected = true;
        skSel.appendChild(o);
      });
      skSel.onchange = () => {
        hero.castOn = hero.castOn || {};
        hero.castOn[cg.id] = { active: isOn, skillId: skSel.value || null, supports: linked };
        persist();
        openEssenceModal(onBack);
      };
      card.appendChild(skSel);

      // 2 Essence Support Gem sockets for this Cast-On Meta Gem
      card.appendChild(
        buildEssSupRow('cast_on', linked, (nextSups) => {
          hero.castOn = hero.castOn || {};
          hero.castOn[cg.id] = { active: isOn, skillId: cfg.skillId || null, supports: nextSups };
          ST = stats();
          persist();
          openEssenceModal(onBack);
        })
      );

      const tog = btn(isOn ? `Deactivate (+${effCost} Ess)` : `Activate (-${effCost} Ess)`, () => {
        hero.castOn = hero.castOn || {};
        if (isOn) {
          hero.castOn[cg.id] = { active: false, skillId: cfg.skillId || null, supports: linked };
        } else {
          if ((ST.freeEssence || 0) < effCost) return;
          hero.castOn[cg.id] = { active: true, skillId: cfg.skillId || ownedSkillIds[0] || null, supports: linked };
        }
        ST = stats();
        if (P) P.hp = Math.min(P.hp, ST.maxLife);
        persist();
        sfx('ui_click');
        openEssenceModal(onBack);
      });
      if (isOn) tog.className = 'active-opt';
      else if (!canToggleOn) tog.disabled = true;
      card.appendChild(tog);
      castGrid.appendChild(card);
    });
    menu.appendChild(castGrid);

    const mainB = String(hero.gear?.main?.base || '');
    const offB = String(hero.gear?.off?.base || '');
    const hasSceptre = mainB.startsWith('sceptre_') || offB.startsWith('ball_');
    const canCommandMinions = hero.cls === 'summoner' || hasSceptre || (ST.maxMinions || 0) > 0;

    // 2. Passive Minions Section
    menu.appendChild(
      el(
        'h2',
        null,
        `Passive Minion Retinue (${minions.length} Active${canCommandMinions ? '' : ' · Equip Sceptre / Orb or play Summoner'})`
      )
    );
    const minGrid = el('div', 'essence-grid');
    MINION_ORDER.forEach((mid: MinionArchetypeId) => {
      const bp = MINION_BLUEPRINTS[mid];
      const curCnt = (hero.activeMinions && hero.activeMinions[mid]) || 0;
      const linked = (hero.minionSupports && hero.minionSupports[mid]) || [null, null];
      const effCost = calcEssCostUI(bp.essenceCost, linked);
      const capCnt = bp.maxBase + (ST.maxMinions || 0);
      const canAdd = canCommandMinions && curCnt < capCnt && (ST.freeEssence || 0) >= effCost;
      const card = el(
        'div',
        'item',
        `<b style="color:${bp.color}">${bp.name} (${curCnt}/${capCnt})</b>` +
          `<small class="dim">Cost: ${effCost} Essence (Base ${bp.essenceCost}) · ${bp.role.toUpperCase()} · ${bp.elem.toUpperCase()}</small>` +
          `<small>${bp.desc}</small>`
      );
      const row = el('div', 'cust-row');
      const minusB = btn('-1', () => {
        if (curCnt <= 0) return;
        hero.activeMinions[mid] = curCnt - 1;
        ST = stats();
        rebuildPassiveMinions();
        persist();
        openEssenceModal(onBack);
      });
      if (curCnt <= 0) minusB.disabled = true;
      const plusB = btn(`+1 (${effCost} Ess)`, () => {
        if (!canAdd) return;
        hero.activeMinions[mid] = curCnt + 1;
        ST = stats();
        rebuildPassiveMinions();
        persist();
        sfx('lvl');
        openEssenceModal(onBack);
      });
      if (!canAdd) plusB.disabled = true;
      row.appendChild(minusB);
      row.appendChild(plusB);
      card.appendChild(row);
      card.appendChild(
        buildEssSupRow('minion', linked, (nextSups) => {
          hero.minionSupports = hero.minionSupports || {};
          hero.minionSupports[mid] = nextSups;
          ST = stats();
          rebuildPassiveMinions();
          persist();
          openEssenceModal(onBack);
        })
      );
      minGrid.appendChild(card);
    });
    menu.appendChild(minGrid);

    // 3. Always-Active Essence Auras (All Classes)
    menu.appendChild(el('h2', null, `Essence Auras (${(hero.activeAuras || []).length} Active)`));
    const auraGrid = el('div', 'essence-grid');
    ESSENCE_AURAS.forEach((au) => {
      const isOn = (hero.activeAuras || []).includes(au.id);
      const linked = (hero.auraSupports && hero.auraSupports[au.id]) || [null, null];
      const effCost = calcEssCostUI(au.cost, linked);
      const canToggleOn = !isOn && (ST.freeEssence || 0) >= effCost;
      const card = el(
        'div',
        'item' + (isOn ? ' b2' : ''),
        `<b style="color:${au.color}">${au.icon} ${au.name} ${isOn ? '<span class="r1">[ACTIVE]</span>' : ''}</b>` +
          `<small class="dim">Reserves ${effCost} Essence (Base ${au.cost}) · Ideal: ${au.recommendedFor}</small>` +
          `<small>${au.desc}</small>`
      );
      card.appendChild(
        buildEssSupRow('aura', linked, (nextSups) => {
          hero.auraSupports = hero.auraSupports || {};
          hero.auraSupports[au.id] = nextSups;
          ST = stats();
          if (P) P.hp = Math.min(P.hp, ST.maxLife);
          persist();
          openEssenceModal(onBack);
        })
      );
      const tog = btn(isOn ? `Deactivate (+${effCost} Ess)` : `Activate (-${effCost} Ess)`, () => {
        if (isOn) {
          hero.activeAuras = (hero.activeAuras || []).filter((x: string) => x !== au.id);
        } else {
          if ((ST.freeEssence || 0) < effCost) return;
          hero.activeAuras = [...(hero.activeAuras || []), au.id];
        }
        ST = stats();
        if (P) P.hp = Math.min(P.hp, ST.maxLife);
        persist();
        sfx('ui_click');
        openEssenceModal(onBack);
      });
      if (isOn) tog.className = 'active-opt';
      else if (!canToggleOn) tog.disabled = true;
      card.appendChild(tog);
      auraGrid.appendChild(card);
    });
    menu.appendChild(auraGrid);

    // 4. Campaign Essence Wardens Tracker
    menu.appendChild(el('h2', null, `Campaign Essence Wardens (${essDefeated}/${ESSENCE_BOSSES.length})`));
    const bossRow = el('div', 'essence-grid');
    ESSENCE_BOSSES.forEach((eb) => {
      const done = !!(hero.essenceBossesDefeated && hero.essenceBossesDefeated[eb.id]);
      const regName = REGIONS[eb.region]?.name || eb.region;
      bossRow.appendChild(
        el(
          'div',
          'item',
          `<b style="color:${eb.color}">${eb.name} ${done ? '<span class="r1">[SLAIN +25 ESS]</span>' : '<span class="dim">[UNDISCOVERED]</span>'}</b>` +
            `<small class="dim">Found in: ${regName} (Depth ${eb.minDepth}+) · Area Lv ${eb.areaLvl}</small>` +
            `<small>${eb.lore}</small>`
        )
      );
    });
    menu.appendChild(bossRow);
  }

  function openSpiritBrokerModal() {
    if (!hero) return;
    ensureCharShape(hero);
    ST = stats();
    S.closable = true;
    const npc = CAMPAIGN_NPCS.spirit_broker;
    const soulAgg = aggregateSoulRelics(hero.soulRelics);
    const craftCost = 180 + (hero.lvl || 1) * 14;

    const acts: [string, () => void][] = [
      [
        P && P.spectral ? 'Return to Mortal Body [R]' : 'Enter Spectral Form [R]',
        () => {
          toggleSpectralForm();
          openSpiritBrokerModal();
        }
      ],
      [
        `Conjure Spectral Relic (${craftCost}g)`,
        () => {
          if ((hero.gold || 0) < craftCost) {
            noticeMsg = `Need ${craftCost}g to conjure a Spectral Relic.`;
            openSpiritBrokerModal();
            return;
          }
          hero.gold -= craftCost;
          const rel = makeSoulRelic(Math.max(25, hero.lvl || 25));
          hero.soulRelicBag = hero.soulRelicBag || [];
          hero.soulRelicBag.push(rel);
          sfx('loot');
          persist();
          noticeMsg = `Maren conjured: ${rel.name}!`;
          openSpiritBrokerModal();
        }
      ],
      ['Leave Maren', closeMenu]
    ];

    show(
      `<h1 style="color:${npc.color}">${npc.name}</h1>` +
        `<p class="dim"><i>"${npc.greeting}"</i></p>` +
        `<p>Gold: <b style="color:var(--gold)">${hero.gold}g</b> · Spectral Dur: <b>+${soulAgg.soulDurPct || 0}%</b> · Spectral HP: <b>+${soulAgg.soulHpPct || 0}%</b> · Spectral Buff: <b>+${soulAgg.soulBuffPct || 0}%</b> · Spirit Banish: <b>+${soulAgg.soulBanishPower || 0}%</b></p>`,
      acts
    );

    // 4 Equipped Soul Relic Slots
    menu.appendChild(el('h2', null, 'Equipped Spectral Relics (4 Slots)'));
    const eqGrid = el('div', 'soul-relic-grid');
    SOUL_RELIC_SLOTS.forEach((sl) => {
      const eq = hero.soulRelics ? (hero.soulRelics[sl.id] as SoulRelicItem | null) : null;
      const card = el('div', 'item');
      card.style.borderColor = eq ? sl.color : 'var(--line)';
      if (eq) {
        const modHtml = (eq.mods || []).map((m) => `<small class="r1">+${m[1]}${m[2]}</small>`).join('');
        card.innerHTML =
          `<div style="display:flex;align-items:center;gap:8px">${soulRelicSVG(eq.slot, eq.rar, 26)}<div><b class="r${eq.rar}">${eq.name}</b><small class="dim">${sl.name} · iLv ${eq.ilvl}</small></div></div>` +
          modHtml +
          (eq.uniqueText ? `<small style="color:#ff9a47">${eq.uniqueText}</small>` : '');
        card.appendChild(
          btn('Unequip', () => {
            hero.soulRelicBag = hero.soulRelicBag || [];
            hero.soulRelicBag.push(eq);
            hero.soulRelics[sl.id] = null;
            ST = stats();
            persist();
            openSpiritBrokerModal();
          })
        );
      } else {
        card.innerHTML =
          `<div style="display:flex;align-items:center;gap:8px">${soulRelicSVG(sl.id, 0, 24)}<div><b style="color:${sl.color}">${sl.name}</b><small class="dim">Empty Slot</small></div></div>` +
          `<small class="dim">${sl.desc}</small>`;
      }
      eqGrid.appendChild(card);
    });
    menu.appendChild(eqGrid);

    // Soul Relic Bag
    const bag: SoulRelicItem[] = hero.soulRelicBag || [];
    menu.appendChild(el('h2', null, `Spectral Relic Satchel (${bag.length})`));
    if (!bag.length) {
      menu.appendChild(el('p', 'dim', 'No unequipped Spectral Relics yet. Conjure one above, complete Spirit Puzzles, or defeat Trials & Bosses.'));
    } else {
      const bGrid = el('div', 'soul-relic-grid');
      bag.forEach((rel, idx) => {
        const modHtml = (rel.mods || []).map((m) => `<small class="r1">+${m[1]}${m[2]}</small>`).join('');
        const card = el(
          'div',
          'item',
          `<div style="display:flex;align-items:center;gap:8px">${soulRelicSVG(rel.slot, rel.rar, 24)}<div><b class="r${rel.rar}">${rel.name}</b><small class="dim">${rel.slot.toUpperCase()} · iLv ${rel.ilvl}</small></div></div>` +
            modHtml +
            (rel.uniqueText ? `<small style="color:#ff9a47">${rel.uniqueText}</small>` : '')
        );
        const row = el('div', 'cust-row');
        row.appendChild(
          btn('Equip', () => {
            const prev = hero.soulRelics[rel.slot];
            hero.soulRelics[rel.slot] = rel;
            hero.soulRelicBag.splice(idx, 1);
            if (prev) hero.soulRelicBag.push(prev);
            ST = stats();
            persist();
            sfx('loot');
            openSpiritBrokerModal();
          })
        );
        row.appendChild(
          btn('Sell (+65g)', () => {
            hero.gold = (hero.gold || 0) + 65 + rel.rar * 35;
            hero.soulRelicBag.splice(idx, 1);
            persist();
            openSpiritBrokerModal();
          })
        );
        card.appendChild(row);
        bGrid.appendChild(card);
      });
      menu.appendChild(bGrid);
    }
  }

  /* ---------- 5 Bespoke Rescued Hub NPC Menus ---------- */

  function openBlacksmithModal() {
    if (!hero) return;
    ensureCharShape(hero);
    S.closable = true;
    const npc = CAMPAIGN_NPCS.blacksmith;
    const forgeBases = ['sword', 'greatsword', 'bow', 'staff', 'sceptre_prism', 'ball_glass', 'armor', 'ev_garb', 'es_vestment', 'hy_ar_ev_chest', 'hy_ar_es_chest', 'hy_ev_es_chest'];
    const rollCost = 90 + (hero.lvl || 1) * 10;

    show(
      `<h1 style="color:${npc.color}">${npc.name} · ${npc.title}</h1>` +
        `<p class="dim"><i>"${npc.greeting}"</i></p>` +
        `<p>Gold: <b style="color:var(--gold)">${hero.gold}g</b> · Shards: <b>${hero.shards}</b> · Rescued from Brine-Salt Orchard.</p>`,
      [
        ['Open Full Market & Selling', () => shopMenu()],
        ['Open Gear & Crafting', () => { bagTab = 'gear'; bagMenu(); }],
        ['Leave Forge', closeMenu]
      ]
    );

    menu.appendChild(el('h2', null, `Commission Masterwork Gear (${rollCost}g each)`));
    const grid = el('div', 'essence-grid');
    forgeBases.forEach((baseKey) => {
      const bDef = BASES[baseKey];
      if (!bDef) return;
      const card = el(
        'div',
        'item',
        `<b>${bDef.name}</b><small class="dim">Slot: ${bDef.slot.toUpperCase()} · Forged at your Depth (${Math.max(1, hero.deep || 1)}) with Magic/Rare guarantee</small>`
      );
      const b = btn(`Forge ${bDef.name} (${rollCost}g)`, () => {
        if ((hero.gold || 0) < rollCost) {
          noticeMsg = `Need ${rollCost}g.`;
          openBlacksmithModal();
          return;
        }
        const it = makeItem(Math.max(1, hero.deep || 1), { base: baseKey, rarity: Math.random() < 0.48 ? 3 : 2 });
        const sz = itemSize(it);
        const sp = findSpot(hero.bag, sz.w, sz.h);
        if (!sp) {
          noticeMsg = 'Bag is full! Sell or drop items first.';
          openBlacksmithModal();
          return;
        }
        hero.gold -= rollCost;
        it.gx = sp.gx;
        it.gy = sp.gy;
        hero.bag.push(it);
        sfx('loot');
        persist();
        noticeMsg = `Torvald forged ${it.name}!`;
        openBlacksmithModal();
      });
      if ((hero.gold || 0) < rollCost) b.disabled = true;
      card.appendChild(b);
      grid.appendChild(card);
    });
    menu.appendChild(grid);

    // Quick Rune Socket Service
    menu.appendChild(el('h2', null, 'Forge Services'));
    const svc = el('div', 'cust-row');
    svc.appendChild(
      btn('Buy Iron Whetstone / Augmentation Orb (160g)', () => {
        if ((hero.gold || 0) < 160) {
          noticeMsg = 'Need 160g.';
          openBlacksmithModal();
          return;
        }
        hero.gold -= 160;
        hero.augOrbs = hero.augOrbs || { t1: 0, t2: 0, t3: 0, t4: 0 };
        hero.augOrbs.t1 = (hero.augOrbs.t1 || 0) + 1;
        sfx('loot');
        persist();
        noticeMsg = 'Purchased +1 Lesser Augmentation Orb (T1)!';
        openBlacksmithModal();
      })
    );
    menu.appendChild(svc);
  }

  function openScribeModal() {
    if (!hero) return;
    ensureCharShape(hero);
    S.closable = true;
    const npc = CAMPAIGN_NPCS.scribe;
    const prismCost = 240;

    show(
      `<h1 style="color:${npc.color}">${npc.name} · ${npc.title}</h1>` +
        `<p class="dim"><i>"${npc.greeting}"</i></p>` +
        `<p>Gold: <b style="color:var(--gold)">${hero.gold}g</b> · Shards: <b>${hero.shards}</b> · Linker Prisms: <b style="color:#7fe0ff">${hero.linkPrisms || 0}</b></p>`,
      [
        ['Open Skill & Support Socket Bench', () => { bagTab = 'skills'; bagMenu(); }],
        ['Open Full Skill Trainer', () => shopMenu()],
        ['Leave Lectern', closeMenu]
      ]
    );

    // Quick Linker Prism & Jewel Craft
    const utilRow = el('div', 'cust-row');
    utilRow.appendChild(
      btn(`Bind Linker Prism (+1 Support Socket) · ${prismCost}g`, () => {
        if ((hero.gold || 0) < prismCost) {
          noticeMsg = `Need ${prismCost}g.`;
          openScribeModal();
          return;
        }
        hero.gold -= prismCost;
        hero.linkPrisms = (hero.linkPrisms || 0) + 1;
        sfx('loot');
        persist();
        noticeMsg = 'Acquired +1 Linker Prism! Use it in the Skills tab to add a Support Socket.';
        openScribeModal();
      })
    );
    utilRow.appendChild(
      btn(`Cut Skill Web Jewel · 220g`, () => {
        if ((hero.gold || 0) < 220) {
          noticeMsg = 'Need 220g.';
          openScribeModal();
          return;
        }
        hero.gold -= 220;
        const jw = makeSkillJewel(Math.max(20, hero.lvl || 20));
        hero.jewelBag = hero.jewelBag || [];
        hero.jewelBag.push(jw);
        sfx('loot');
        persist();
        noticeMsg = `Lyra cut a Skill Web Jewel: ${jw.name}! Socket it in your Web tab.`;
        openScribeModal();
      })
    );
    menu.appendChild(utilRow);

    // Featured Summoner & High-Synergy Skills / Supports
    menu.appendChild(el('h2', null, 'Curated Skill Gems (Shards)'));
    const skGrid = el('div', 'essence-grid');
    SKILL_IDS.slice(0, 14).forEach((sid) => {
      const sk = SKILLS[sid];
      const cur = (hero.skills && hero.skills[sid]) || 0;
      const tCol = SKILL_TIER_COLORS[sk.tier as 1 | 2 | 3 | 4] || '#eef0f7';
      const card = el(
        'div',
        'item',
        `<b style="color:${tCol}">${sk.name}${cur ? ` (Rk ${cur})` : ''}</b>` +
          `<small class="dim">T${sk.tier} · Req Lv ${sk.req} · ${WEAPON_REQ_LABELS[sk.weaponReq]}</small>` +
          `<small>${sk.desc}</small>`
      );
      const buyB = btn(`${cur ? 'Upgrade' : 'Learn'} (${sk.cost} Shards)`, () => {
        if ((hero.shards || 0) < sk.cost) return;
        hero.shards -= sk.cost;
        hero.skills[sid] = (hero.skills[sid] || 0) + 1;
        sfx('loot');
        persist();
        openScribeModal();
      });
      if ((hero.shards || 0) < sk.cost) buyB.disabled = true;
      card.appendChild(buyB);
      skGrid.appendChild(card);
    });
    menu.appendChild(skGrid);
  }

  function openApothecaryModal() {
    if (!hero) return;
    ensureCharShape(hero);
    S.closable = true;
    const npc = CAMPAIGN_NPCS.apothecary;
    const flaskCost = 75 + (hero.lvl || 1) * 6;

    show(
      `<h1 style="color:${npc.color}">${npc.name} · ${npc.title}</h1>` +
        `<p class="dim"><i>"${npc.greeting}"</i></p>` +
        `<p>Gold: <b style="color:var(--gold)">${hero.gold}g</b> · All equipped flasks are automatically topped off when visiting Dry Harbor.</p>`,
      [
        [
          'Refill All Flasks (Free)',
          () => {
            (hero.flasks || []).forEach((f: any) => {
              if (f) f.charges = f.maxCharges || 3;
            });
            sfx('heal');
            noticeMsg = 'Vex refilled every flask on your belt to full charges!';
            openApothecaryModal();
          }
        ],
        ['Leave Distillery', closeMenu]
      ]
    );

    menu.appendChild(el('h2', null, `Brew Specialized Cistern Flasks (${flaskCost}g each)`));
    const grid = el('div', 'essence-grid');
    FLASK_KIND_LIST.forEach((fk) => {
      const fMeta = FLASK_TYPES[fk];
      if (!fMeta) return;
      const card = el(
        'div',
        'item',
        `<div style="display:flex;align-items:center;gap:8px">${flaskTypeSVG(fk, 24)}<div><b style="color:${fMeta.color}">${fMeta.name}</b><small class="dim">${fMeta.dur > 0 ? `Duration ${fMeta.dur}s · ` : ''}${Math.max(1, Math.floor(fMeta.maxFill / Math.max(1, fMeta.cost)))} uses</small></div></div>` +
          `<small>${fMeta.desc}</small>`
      );
      const b = btn(`Brew ${fMeta.name} (${flaskCost}g)`, () => {
        if ((hero.gold || 0) < flaskCost) {
          noticeMsg = `Need ${flaskCost}g.`;
          openApothecaryModal();
          return;
        }
        const fl = makeFlask(Math.max(1, hero.deep || 1), Math.random() < 0.45 ? 3 : 2, fk);
        const sz = itemSize(fl);
        const sp = findSpot(hero.bag, sz.w, sz.h);
        if (!sp) {
          noticeMsg = 'Bag is full! Make room for this flask.';
          openApothecaryModal();
          return;
        }
        hero.gold -= flaskCost;
        fl.gx = sp.gx;
        fl.gy = sp.gy;
        hero.bag.push(fl);
        sfx('loot');
        persist();
        noticeMsg = `Vex brewed ${fl.name}!`;
        openApothecaryModal();
      });
      if ((hero.gold || 0) < flaskCost) b.disabled = true;
      card.appendChild(b);
      grid.appendChild(card);
    });
    menu.appendChild(grid);
  }

  function openCartographerModal() {
    if (!hero) return;
    ensureCharShape(hero);
    S.closable = true;
    const npc = CAMPAIGN_NPCS.cartographer;
    const astroCost = 140 + (hero.lvl || 1) * 10;

    show(
      `<h1 style="color:${npc.color}">${npc.name} · ${npc.title}</h1>` +
        `<p class="dim"><i>"${npc.greeting}"</i></p>` +
        `<p>Gold: <b style="color:var(--gold)">${hero.gold}g</b> · Deepest Depth: <b>${hero.deep || 1}</b> · Astrolabes Owned: <b style="color:#7fe0ff">${(hero.astrolabes || []).length}</b></p>`,
      [
        ['Open World Atlas &amp; Sub-Maps', () => worldMapMenu(() => openCartographerModal())],
        ['Open Deep Raids &amp; Raid Chest', () => openRaidsModal(() => openCartographerModal())],
        ['Leave Chart Table', closeMenu]
      ]
    );

    const chartRow = el('div', 'cust-row');
    chartRow.appendChild(
      btn(`Chart New Astrolabe Map (${astroCost}g)`, () => {
        if ((hero.gold || 0) < astroCost) {
          noticeMsg = `Need ${astroCost}g.`;
          openCartographerModal();
          return;
        }
        hero.gold -= astroCost;
        const ast = makeAstrolabe(hero.lvl || 80, hero.prestige || 0, { tier: 1 });
        hero.astrolabes = hero.astrolabes || [];
        hero.astrolabes.push(ast);
        sfx('loot');
        persist();
        noticeMsg = `Orin charted: ${ast.name} (${astrolabeDisplayLevel(ast)})! Launch it from the World Map.`;
        openCartographerModal();
      })
    );
    menu.appendChild(chartRow);

    // Pinnacle Keys Overview
    menu.appendChild(el('h2', null, 'Pinnacle Boss Keys &amp; Ascendancy Trial Keys'));
    const kGrid = el('div', 'essence-grid');
    (['trial_key_1', 'trial_key_2', 'trial_key_3', 'trial_key_4'] as TrialKeyId[]).forEach((tk) => {
      const def = TRIAL_KEYS[tk];
      const cnt = (hero.trialKeys && hero.trialKeys[tk]) || 0;
      kGrid.appendChild(
        el(
          'div',
          'item',
          `<b style="color:${def.color}">${def.name} ×${cnt}</b>` +
            `<small class="dim">${def.trialTitle} · Drops Lv ${def.minAreaLvl}+</small>` +
            `<small>${def.gimmickSummary}</small>`
        )
      );
    });
    PINNACLE_KEY_IDS.forEach((pk) => {
      const def = PINNACLE_KEYS[pk];
      const cnt = (hero.pinnacleKeys && hero.pinnacleKeys[pk]) || 0;
      kGrid.appendChild(
        el(
          'div',
          'item',
          `<div style="display:flex;align-items:center;gap:6px">${pinnacleKeySVG(pk, 20)}<b style="color:${def.color}">${def.name} ×${cnt}</b></div>` +
            `<small class="dim">${def.desc}</small>`
        )
      );
    });
    menu.appendChild(kGrid);
  }

  function openClassMasterModal() {
    if (!hero) return;
    ensureCharShape(hero);
    S.closable = true;
    const npc = CAMPAIGN_NPCS.classmaster;
    const retrainFee = 150 + (hero.lvl || 1) * 25; // Reuses existing gold fee, never double-charged

    show(
      `<h1 style="color:${npc.color}">${npc.name} · ${npc.title}</h1>` +
        `<p class="dim"><i>"${npc.greeting}"</i></p>` +
        `<p>Current Class: <b style="color:var(--gold)">${CLASSES[hero.cls]?.name || hero.cls}</b> · Trials Completed: <b style="color:#7fe0ff">${hero.trials || 0}/4</b> · Gold: <b style="color:var(--gold)">${hero.gold}g</b></p>`,
      [
        ['Open Skill Web', () => { bagTab = 'tree'; bagMenu(); }],
        ['Leave Quartermaster', closeMenu]
      ]
    );

    // Class Re-specialization (uses existing retrainFee)
    const clsBox = el(
      'div',
      'item',
      `<b>Class Discipline Retraining · ${retrainFee}g</b>` +
        `<small class="dim">Switch between Warrior, Ranger, Mage, and Summoner. Refunds all Skill Web points to the new origin.</small>`
    );
    const clsRow = el('div', 'cust-row');
    Object.keys(CLASSES).forEach((cid) => {
      if (cid === hero.cls) return;
      const canPay = (hero.gold || 0) >= retrainFee;
      const cb = btn(canPay ? `Retrain -> ${CLASSES[cid].name} (${retrainFee}g)` : `${CLASSES[cid].name} (${retrainFee}g)`, () => {
        if ((hero.gold || 0) < retrainFee) return;
        hero.gold -= retrainFee;
        hero.cls = cid;
        hero.tree = { [startNodeForClass(cid)]: 1 };
        if (hero.asc && ASCENDANCIES[hero.asc]?.cls !== cid) {
          hero.asc = null;
          hero.ascTree = {};
        }
        ensureCharShape(hero);
        ST = stats();
        if (P) P.hp = Math.min(P.hp, ST.maxLife);
        rebuildPassiveMinions();
        sfx('lvl');
        persist();
        noticeMsg = `Warden Kaelen retrained you as ${CLASSES[cid].name}!`;
        openClassMasterModal();
      });
      if (!canPay) cb.disabled = true;
      clsRow.appendChild(cb);
    });
    clsBox.appendChild(clsRow);
    menu.appendChild(clsBox);

    // Direct Ascendancy Trial Launch (requires matching Trial Key!)
    menu.appendChild(el('h2', null, 'Ascendancy Trials (Requires Matching Trial Key)'));
    const trGrid = el('div', 'essence-grid');
    ([1, 2, 3, 4] as (1 | 2 | 3 | 4)[]).forEach((tier) => {
      const tkId = TRIAL_KEY_FOR_TIER[tier];
      const def = TRIAL_KEYS[tkId];
      const keyCnt = (hero.trialKeys && hero.trialKeys[tkId]) || 0;
      const cleared = (hero.trials || 0) >= tier;
      const canEnter = keyCnt > 0 || sandboxActive;
      const card = el(
        'div',
        'item',
        `<b style="color:${def.color}">${def.trialTitle} ${cleared ? '<span class="r1">[CLEARED]</span>' : ''}</b>` +
          `<small class="dim">Key Required: ${def.name} (Owned: ${keyCnt})</small>` +
          `<small>${def.gimmickSummary}</small>`
      );
      const goBtn = btn(canEnter ? `Enter Trial ${tier} (Consumes 1 Key)` : `Need ${def.name}`, () => {
        if (!canEnter) return;
        closeMenu();
        enterTrialArena(tier);
      });
      if (canEnter) goBtn.className = 'primary-btn';
      else goBtn.disabled = true;
      card.appendChild(goBtn);
      trGrid.appendChild(card);
    });
    menu.appendChild(trGrid);
  }

  /* ---------- Live WebSocket Multiplayer Hub, Party Chat & Atomic Trading ---------- */
  // SECURITY: All remote/user-authored strings (room names, player names, chat, traded item names)
  // are strictly rendered via textContent / DOM nodes — NEVER innerHTML!

  function buildLocalPlayerPresence() {
    const curZone = S.mode === 'hub' ? 'hub' : `${S.region || 'whisperwood'}:${S.depth || 1}:${S.room || 1}`;
    const safeCls: 'melee' | 'ranger' | 'mage' | 'summoner' =
      hero?.cls === 'summoner' ? 'summoner' : hero?.cls === 'ranger' ? 'ranger' : hero?.cls === 'mage' ? 'mage' : 'melee';
    return {
      playerId: mpClient.localPlayerId || `p_${Math.random().toString(36).slice(2, 8)}`,
      roomId: mpClient.roomId || '',
      name: String(hero?.name || 'Gleaner').slice(0, 24),
      cls: safeCls,
      race: String(hero?.race || 'human'),
      lvl: Math.max(1, Number(hero?.lvl) || 1),
      prestige: Math.max(0, Number(hero?.prestige) || 0),
      rarityLuck: Math.round(ST?.rarityPct || 0),
      appearance: hero?.appearance,
      zoneId: curZone,
      x: Math.round(P?.x || 160),
      y: Math.round(P?.y || curFloor),
      vx: Math.round(P?.vx || 0),
      vy: Math.round(P?.vy || 0),
      face: ((P?.face || 1) >= 0 ? 1 : -1) as -1 | 1,
      hp: Math.round(P?.hp || 100),
      maxHp: Math.round(ST?.maxLife || 100),
      es: Math.round(P?.es || 0),
      maxEs: Math.round(ST?.maxES || 0),
      spectral: !!(P && P.spectral)
    };
  }

  function openMultiplayerModal() {
    if (!hero) return;
    ensureCharShape(hero);
    ST = stats();
    S.closable = true;

    show(
      `<h1>Co-op Multiplayer · Dry Harbor Party Hall</h1>` +
        `<p class="dim">Play live with friends! Enemies scale +1× HP per party member, party Item Rarity combines for every drop, high-level players sync damage down to match lower-level allies, and you can safely trade items &amp; gold.</p>`,
      [['Resume', closeMenu]],
      'mp'
    );
    mpMenuOpen = true;

    if (mpClient.connecting) {
      const connBox = el('div', 'notice-bar');
      connBox.style.color = '#7fe0ff';
      connBox.textContent = 'Connecting to the Party Server...';
      menu.appendChild(connBox);
    }

    if (mpClient.lastError) {
      const errBox = el('div', 'notice-bar');
      errBox.textContent = mpClient.lastError;
      menu.appendChild(errBox);
    }

    if (!mpClient.inRoom) {
      // Quick 3-step guide so anyone can set up co-op in seconds
      const guide = el(
        'div',
        'asc-guide-box',
        `<b style="color:#7fe0ff">Quick Setup (3 Steps):</b> ` +
          `<b>1.</b> Click <b>Host Public Game</b> or <b>Host Private Game</b> below · ` +
          `<b>2.</b> Click <b>Copy Code</b> to share your 6-character code · ` +
          `<b>3.</b> Friends click <b>CO-OP</b> on the HUD (or the <b>CO-OP BOARD</b> at Harbor spawn) and paste the code or pick your room from Open Public Games.`
      );
      menu.appendChild(guide);

      // NOT IN ROOM: 1-Click Host Game + Join by Code
      const cols = el('div', 'cols');

      // Left: Instant Host Room
      const createCard = el('div', 'col item');
      const ch = document.createElement('h3');
      ch.textContent = '1. Host a Co-op Game';
      createCard.appendChild(ch);

      const nameLbl = document.createElement('small');
      nameLbl.className = 'dim';
      nameLbl.textContent = 'Party Name (optional)';
      createCard.appendChild(nameLbl);

      const roomNameInput = document.createElement('input');
      roomNameInput.type = 'text';
      roomNameInput.maxLength = 32;
      roomNameInput.value = `${hero.name || 'Gleaner'}'s Party`;
      roomNameInput.style.width = '100%';
      roomNameInput.style.marginBottom = '8px';
      createCard.appendChild(roomNameInput);

      const launchHost = (isPublicRoom: boolean) => {
        const curZone = S.mode === 'hub' ? 'hub' : `${S.region || 'whisperwood'}:${S.depth || 1}:${S.room || 1}`;
        mpClient.createRoom(
          roomNameInput.value.trim() || `${hero.name}'s Party`,
          isPublicRoom,
          curZone,
          Math.max(1, hero.lvl || 1),
          buildLocalPlayerPresence()
        );
      };

      const hostRow = el('div', 'cust-row');
      const hostPubBtn = btn(mpClient.connecting ? 'Connecting...' : 'Host Public Game', () => launchHost(true));
      hostPubBtn.className = 'primary-btn';
      hostPubBtn.disabled = mpClient.connecting;
      const hostPrivBtn = btn('Host Private (Code Only)', () => launchHost(false));
      hostPrivBtn.disabled = mpClient.connecting;
      hostRow.appendChild(hostPubBtn);
      hostRow.appendChild(hostPrivBtn);
      createCard.appendChild(hostRow);

      const hostNote = document.createElement('small');
      hostNote.className = 'dim';
      hostNote.style.display = 'block';
      hostNote.style.marginTop = '6px';
      hostNote.textContent = 'Public games appear in Open Public Games below AND give you a 6-letter join code.';
      createCard.appendChild(hostNote);
      cols.appendChild(createCard);

      // Right: Join by Code
      const joinCard = el('div', 'col item');
      const jh = document.createElement('h3');
      jh.textContent = '2. Join a Friend by Code';
      joinCard.appendChild(jh);

      const codeLbl = document.createElement('small');
      codeLbl.className = 'dim';
      codeLbl.textContent = 'Paste 6-Character Room Code (e.g. A7K9Q2)';
      joinCard.appendChild(codeLbl);

      const codeInput = document.createElement('input');
      codeInput.type = 'text';
      codeInput.maxLength = 8;
      codeInput.placeholder = 'ENTER CODE';
      codeInput.style.width = '100%';
      codeInput.style.textTransform = 'uppercase';
      codeInput.style.letterSpacing = '2px';
      codeInput.style.fontWeight = 'bold';
      codeInput.style.marginBottom = '8px';
      joinCard.appendChild(codeInput);

      const joinErr = document.createElement('small');
      joinErr.style.color = '#ff7b89';
      joinErr.style.display = 'none';
      joinErr.style.marginBottom = '6px';
      joinCard.appendChild(joinErr);

      const doJoin = () => {
        const clean = codeInput.value.trim().toUpperCase();
        if (clean.length < 4) {
          joinErr.textContent = 'Enter a 6-character code from your host first.';
          joinErr.style.display = 'block';
          codeInput.focus();
          return;
        }
        joinErr.style.display = 'none';
        mpClient.joinRoom(clean, buildLocalPlayerPresence());
      };

      codeInput.onkeydown = (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          doJoin();
        }
      };

      const joinBtn = btn(mpClient.connecting ? 'Joining...' : 'Join Party Now', doJoin);
      joinBtn.className = 'primary-btn';
      joinBtn.disabled = mpClient.connecting;
      joinCard.appendChild(joinBtn);
      cols.appendChild(joinCard);
      menu.appendChild(cols);

      // Public Rooms Directory
      const dirHead = el('div', 'cust-row');
      const dh = document.createElement('h2');
      dh.textContent = `Open Public Games (${mpClient.publicRooms.length})`;
      dh.style.margin = '0';
      dirHead.appendChild(dh);
      dirHead.appendChild(
        btn('Refresh Directory', () => {
          mpClient.fetchPublicRooms().then(() => {
            if (mpMenuOpen) openMultiplayerModal();
          });
        })
      );
      menu.appendChild(dirHead);

      const roomListWrap = el('div', 'essence-grid');
      if (!mpClient.publicRooms.length) {
        const emptyP = document.createElement('p');
        emptyP.className = 'dim';
        emptyP.textContent = 'No public rooms active right now. Click "Host Public Game" above to start one!';
        menu.appendChild(emptyP);
      } else {
        mpClient.publicRooms.forEach((rm: RoomSummary) => {
          const rc = el('div', 'item mp-room-card');
          const titleB = document.createElement('b');
          titleB.style.color = '#7fe0ff';
          titleB.textContent = rm.name;
          rc.appendChild(titleB);

          const meta = document.createElement('small');
          meta.className = 'dim';
          meta.textContent = `Code: ${rm.roomId} · Host: ${rm.hostName} · ${rm.playerCount}/${rm.maxPlayers} Players · Area Lv ${rm.areaLvl}`;
          rc.appendChild(meta);

          const jb = btn(`Join [${rm.roomId}]`, () => {
            mpClient.joinRoom(rm.roomId, buildLocalPlayerPresence());
          });
          if (rm.playerCount >= rm.maxPlayers) jb.disabled = true;
          rc.appendChild(jb);
          roomListWrap.appendChild(rc);
        });
        menu.appendChild(roomListWrap);
      }

      // Kick off an automatic refresh once when opening empty directory
      if (!mpClient.publicRooms.length && !mpClient.isStaticHostLikely()) {
        mpClient.fetchPublicRooms().then((list) => {
          if (list.length && mpMenuOpen && !mpClient.inRoom) openMultiplayerModal();
        });
      }

      // Server Connection Box (supports GitHub Pages -> Render/Railway server OR waking sleeping free-tier servers)
      const srvCard = el('div', 'item');
      srvCard.style.marginTop = '12px';
      const srvTitle = document.createElement('b');
      srvTitle.style.color = mpClient.isStaticHostLikely() ? '#ffe066' : '#9be0ff';
      srvTitle.textContent = mpClient.isStaticHostLikely()
        ? 'Static Host Detected (GitHub Pages / Offline) — Set Your Multiplayer Server URL'
        : `Multiplayer Server: ${mpClient.getCustomServerUrl() || 'Same Site (Built-in)'}`;
      srvCard.appendChild(srvTitle);

      const srvDesc = document.createElement('small');
      srvDesc.className = 'dim';
      srvDesc.style.display = 'block';
      srvDesc.style.margin = '4px 0 6px';
      srvDesc.textContent = mpClient.isStaticHostLikely()
        ? 'GitHub Pages only serves static files, so there is no WebSocket server here. Deploy this repo to Render or Railway (free, using render.yaml) so the game and server share one URL — or paste your Render/Railway URL below to play from GitHub Pages.'
        : 'Running on Render or Railway free tier? Click "Wake / Test Server" if it just woke from sleep, or paste a custom Node server URL.';
      srvCard.appendChild(srvDesc);

      const srvRow = el('div', 'cust-row');
      const srvInput = document.createElement('input');
      srvInput.type = 'text';
      srvInput.placeholder = 'https://your-game.onrender.com (blank = same site)';
      srvInput.value = mpClient.getCustomServerUrl();
      srvInput.style.flex = '1 1 220px';
      srvRow.appendChild(srvInput);

      const srvStatus = document.createElement('small');
      srvStatus.style.display = 'block';
      srvStatus.style.marginTop = '6px';
      srvStatus.className = 'dim';

      const runPing = () => {
        srvStatus.style.color = '#7fe0ff';
        srvStatus.textContent = 'Pinging server (free hosts can take 15–30s to wake up)...';
        mpClient.pingServer().then((res) => {
          if (res.ok) {
            srvStatus.style.color = '#54d17a';
            srvStatus.textContent = `Server Online (${res.latencyMs}ms · ${res.rooms || 0} public room(s)). Ready for Co-op!`;
            mpClient.lastError = '';
            mpClient.fetchPublicRooms();
          } else {
            srvStatus.style.color = '#ff7b89';
            srvStatus.textContent = res.error || 'Could not reach server.';
          }
        });
      };

      const saveSrvBtn = btn('Save & Test', () => {
        const res = mpClient.setCustomServerUrl(srvInput.value);
        if (!res.ok) {
          srvStatus.style.color = '#ff7b89';
          srvStatus.textContent = res.error || 'Invalid URL.';
          return;
        }
        srvInput.value = res.normalized;
        runPing();
      });
      saveSrvBtn.className = 'primary-btn';
      srvRow.appendChild(saveSrvBtn);

      srvRow.appendChild(btn('Wake / Test Server', runPing));
      if (mpClient.getCustomServerUrl()) {
        srvRow.appendChild(
          btn('Reset to Same Site', () => {
            mpClient.setCustomServerUrl('');
            openMultiplayerModal();
          })
        );
      }
      srvCard.appendChild(srvRow);
      srvCard.appendChild(srvStatus);
      menu.appendChild(srvCard);
      return;
    }

    // IN ROOM VIEW
    const banner = el('div', 'endgame-banner');
    const codeHeaderRow = el('div', 'cust-row');
    codeHeaderRow.style.alignItems = 'center';
    const bTitle = document.createElement('b');
    bTitle.style.color = '#54d17a';
    bTitle.style.fontSize = '15px';
    bTitle.style.letterSpacing = '1.5px';
    bTitle.textContent = `CONNECTED · ROOM CODE: ${mpClient.roomId}`;
    codeHeaderRow.appendChild(bTitle);

    const copyBtn = btn('Copy Room Code', () => {
      const code = mpClient.roomId;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(code)
          .then(() => {
            copyBtn.textContent = `Copied "${code}"!`;
            setTimeout(() => {
              copyBtn.textContent = 'Copy Room Code';
            }, 2200);
          })
          .catch(() => {
            copyBtn.textContent = `Share Code: ${code}`;
          });
      } else {
        copyBtn.textContent = `Share Code: ${code}`;
      }
    });
    copyBtn.className = 'primary-btn';
    codeHeaderRow.appendChild(copyBtn);
    codeHeaderRow.appendChild(
      btn('Leave Party Room', () => {
        mpClient.leaveRoom();
        openMultiplayerModal();
      })
    );
    banner.appendChild(codeHeaderRow);

    const bStats = document.createElement('div');
    bStats.className = 'endgame-milestones';
    bStats.textContent = `Party Size: ${mpClient.playerCount} Players · Enemy HP Scale: ${mpClient.playerCount}× · Combined Party Rarity: +${mpClient.combinedRarity}% · Lowest Party Lv: ${mpClient.minPlayerLvl}`;
    banner.appendChild(bStats);

    if ((hero.lvl || 1) > mpClient.minPlayerLvl) {
      const downPct = Math.round(computePartyDamageScale(hero.lvl || 1, mpClient.minPlayerLvl, mpClient.playerCount) * 100);
      const scaleNote = document.createElement('div');
      scaleNote.style.color = '#ffe066';
      scaleNote.style.marginTop = '4px';
      scaleNote.textContent = `Level Sync Active: You keep all gear, but effective outgoing damage is scaled to ${downPct}% to match Lv ${mpClient.minPlayerLvl} allies.`;
      banner.appendChild(scaleNote);
    }

    menu.appendChild(banner);

    // Active Atomic Trade Session Panel (if open)
    if (mpClient.activeTrade) {
      const tr: TradeSessionState = mpClient.activeTrade;
      const isA = tr.aId === mpClient.localPlayerId;
      const myOffer = isA ? tr.aOffer : tr.bOffer;
      const theirOffer = isA ? tr.bOffer : tr.aOffer;
      const myLocked = isA ? tr.aLocked : tr.bLocked;
      const theirLocked = isA ? tr.bLocked : tr.aLocked;
      const myConfirmed = isA ? tr.aConfirmed : tr.bConfirmed;
      const theirName = isA ? tr.bName : tr.aName;

      const trBox = el('div', 'item b3');
      const th = document.createElement('h2');
      th.textContent = `Live Player Trade with ${theirName} (${tr.status.toUpperCase()})`;
      trBox.appendChild(th);

      if (tr.status === 'pending' && !isA) {
        const pLine = document.createElement('p');
        pLine.textContent = `${tr.aName} invited you to trade items & gold.`;
        trBox.appendChild(pLine);
        const rRow = el('div', 'cust-row');
        const acc = btn('Accept Trade', () => mpClient.respondTrade(tr.tradeId, true));
        acc.className = 'primary-btn';
        rRow.appendChild(acc);
        rRow.appendChild(btn('Decline', () => mpClient.respondTrade(tr.tradeId, false)));
        trBox.appendChild(rRow);
      } else if (tr.status === 'pending' && isA) {
        const waitP = document.createElement('p');
        waitP.className = 'dim';
        waitP.textContent = `Waiting for ${theirName} to accept trade request...`;
        trBox.appendChild(waitP);
        trBox.appendChild(btn('Cancel Request', () => mpClient.cancelTrade(tr.tradeId)));
      } else {
        const tGrid = el('div', 'mp-trade-grid');

        // My Offer Column
        const myCol = el('div', 'item');
        const mh = document.createElement('b');
        mh.textContent = `Your Offer ${myLocked ? '[LOCKED]' : '[EDITING]'}`;
        myCol.appendChild(mh);

        const gRow = el('div', 'cust-row');
        gRow.style.marginTop = '4px';
        const gInp = document.createElement('input');
        gInp.type = 'number';
        gInp.min = '0';
        gInp.max = String(hero.gold || 0);
        gInp.value = String(mpTradeDraftGold);
        gInp.style.width = '90px';
        gInp.disabled = myLocked;
        gRow.appendChild(gInp);
        const setG = btn('Set Gold', () => {
          mpTradeDraftGold = clamp(Math.floor(Number(gInp.value) || 0), 0, hero.gold || 0);
          mpClient.updateTradeOffer(tr.tradeId, { items: mpTradeDraftItems, gold: mpTradeDraftGold });
        });
        setG.disabled = myLocked;
        gRow.appendChild(setG);
        myCol.appendChild(gRow);

        const myList = el('div', 'cust-row');
        myList.style.marginTop = '6px';
        (hero.bag || []).slice(0, 12).forEach((bagIt: any) => {
          const offered = mpTradeDraftItems.some((x) => x.id === bagIt.id);
          const ib = btn(`${offered ? '✓ ' : '+ '}${bagIt.name}`, () => {
            if (myLocked) return;
            if (offered) mpTradeDraftItems = mpTradeDraftItems.filter((x) => x.id !== bagIt.id);
            else if (mpTradeDraftItems.length < 6) mpTradeDraftItems.push(bagIt);
            mpClient.updateTradeOffer(tr.tradeId, { items: mpTradeDraftItems, gold: mpTradeDraftGold });
          });
          if (offered) ib.className = 'active-opt';
          if (myLocked) ib.disabled = true;
          myList.appendChild(ib);
        });
        myCol.appendChild(myList);

        const mySum = document.createElement('small');
        mySum.className = 'dim';
        mySum.textContent = `Offering: ${myOffer.items.length} item(s) · ${myOffer.gold}g`;
        myCol.appendChild(mySum);
        tGrid.appendChild(myCol);

        // Partner Offer Column
        const thCol = el('div', 'item');
        const thTitle = document.createElement('b');
        thTitle.textContent = `${theirName}'s Offer ${theirLocked ? '[LOCKED]' : '[EDITING]'}`;
        thCol.appendChild(thTitle);

        const thGold = document.createElement('small');
        thGold.style.color = 'var(--gold)';
        thGold.textContent = `Gold: ${theirOffer.gold || 0}g`;
        thCol.appendChild(thGold);

        if (!theirOffer.items.length) {
          const noneS = document.createElement('small');
          noneS.className = 'dim';
          noneS.textContent = 'No items offered yet.';
          thCol.appendChild(noneS);
        } else {
          theirOffer.items.forEach((it: any) => {
            const line = document.createElement('small');
            line.className = `r${it.rar || 0}`;
            line.textContent = `• ${String(it.name || 'Item')} (iLv ${it.ilvl || 1})`;
            thCol.appendChild(line);
          });
        }
        tGrid.appendChild(thCol);
        trBox.appendChild(tGrid);

        const trActs = el('div', 'cust-row');
        trActs.style.marginTop = '8px';
        trActs.appendChild(
          btn(myLocked ? 'Unlock Offer' : 'Lock Offer', () => {
            mpClient.lockTrade(tr.tradeId, !myLocked);
          })
        );
        const cfmBtn = btn(myConfirmed ? 'Confirmed (Waiting...)' : 'Confirm Atomic Trade', () => {
          mpClient.confirmTrade(tr.tradeId);
        });
        cfmBtn.className = 'primary-btn';
        cfmBtn.disabled = !(myLocked && theirLocked) || myConfirmed;
        trActs.appendChild(cfmBtn);
        trActs.appendChild(btn('Cancel Trade', () => mpClient.cancelTrade(tr.tradeId)));
        trBox.appendChild(trActs);
      }
      menu.appendChild(trBox);
    }

    // Party Roster + Party Chat side-by-side
    const bodyCols = el('div', 'cols');

    // Roster Column
    const rosCol = el('div', 'col item');
    const rh = document.createElement('h3');
    rh.textContent = `Party Roster (${mpClient.playerCount})`;
    rosCol.appendChild(rh);

    const curZ = currentZoneId();
    // Local Player Entry
    const selfRow = el('div', 'item');
    const selfB = document.createElement('b');
    selfB.style.color = '#ffe066';
    const selfIsLeader = mpClient.leaderId === mpClient.localPlayerId;
    selfB.textContent = `${selfIsLeader ? '★ ' : ''}${hero.name} (You) · Lv ${hero.lvl}${hero.prestige ? `+P${hero.prestige}` : ''}`;
    selfRow.appendChild(selfB);
    const selfS = document.createElement('small');
    selfS.className = 'dim';
    selfS.textContent = `${CLASSES[hero.cls]?.name || hero.cls} · ${formatZoneLabel(curZ)} · Rarity +${Math.round(ST.rarityPct || 0)}%`;
    selfRow.appendChild(selfS);
    rosCol.appendChild(selfRow);

    const remotes = Object.values(mpClient.remotePlayers);
    if (!remotes.length) {
      const alone = document.createElement('p');
      alone.className = 'dim';
      alone.textContent = `Share code "${mpClient.roomId}" with friends so they can join your instance!`;
      rosCol.appendChild(alone);
    } else {
      remotes.forEach((rp) => {
        const pr = el('div', 'item');
        const pb = document.createElement('b');
        pb.style.color = '#7fe0ff';
        const isLeader = mpClient.leaderId === rp.playerId;
        pb.textContent = `${isLeader ? '★ ' : ''}${rp.name} · Lv ${rp.lvl}${rp.prestige ? `+P${rp.prestige}` : ''}`;
        pr.appendChild(pb);
        const ps = document.createElement('small');
        ps.className = 'dim';
        ps.textContent = `${CLASSES[rp.cls]?.name || rp.cls} · ${formatZoneLabel(rp.zoneId)} · Rarity +${rp.rarityLuck || 0}%`;
        pr.appendChild(ps);

        const actRow = el('div', 'cust-row');
        if (rp.zoneId === curZ) {
          const sameTag = document.createElement('span');
          sameTag.className = 'dim';
          sameTag.style.fontSize = '11px';
          sameTag.style.padding = '4px 6px';
          sameTag.textContent = 'Same Zone (Synced)';
          actRow.appendChild(sameTag);
        } else {
          const tpChk = canTeleportToZone(rp.zoneId);
          const tpBtn = btn(tpChk.ok ? `Teleport to ${rp.name}` : 'Zone Locked', () => teleportToPartyMember(rp));
          if (!tpChk.ok) {
            tpBtn.disabled = true;
            tpBtn.title = tpChk.reason || 'Zone locked';
          }
          actRow.appendChild(tpBtn);
          if (!tpChk.ok && tpChk.reason) {
            const lockNote = document.createElement('small');
            lockNote.style.color = '#ff8fa3';
            lockNote.style.display = 'block';
            lockNote.style.marginTop = '4px';
            lockNote.textContent = tpChk.reason;
            pr.appendChild(lockNote);
          }
        }

        const trBtn = btn('Trade Items / Gold', () => {
          mpTradeDraftItems = [];
          mpTradeDraftGold = 0;
          mpClient.requestTrade(rp.playerId);
        });
        if (mpClient.activeTrade) trBtn.disabled = true;
        actRow.appendChild(trBtn);
        pr.appendChild(actRow);
        rosCol.appendChild(pr);
      });
    }
    bodyCols.appendChild(rosCol);

    // Party Chat Column (STRICTLY textContent!)
    const chatCol = el('div', 'col item');
    const chH = document.createElement('h3');
    chH.textContent = 'Party Chat';
    chatCol.appendChild(chH);

    const chatBox = el('div', 'mp-chat-box');
    if (!mpClient.chatLog.length) {
      const emptyC = document.createElement('small');
      emptyC.className = 'dim';
      emptyC.textContent = 'No messages yet. Say hello to your party!';
      chatBox.appendChild(emptyC);
    } else {
      mpClient.chatLog.slice(-24).forEach((m) => {
        const line = document.createElement('div');
        line.className = 'mp-chat-line';
        const nm = document.createElement('b');
        nm.style.color = '#7fe0ff';
        nm.textContent = `${m.name}: `;
        const tx = document.createElement('span');
        tx.textContent = m.text;
        line.appendChild(nm);
        line.appendChild(tx);
        chatBox.appendChild(line);
      });
    }
    chatCol.appendChild(chatBox);
    chatBox.scrollTop = chatBox.scrollHeight;

    const sendRow = el('div', 'cust-row');
    sendRow.style.marginTop = '6px';
    const chatInput = document.createElement('input');
    chatInput.type = 'text';
    chatInput.maxLength = 160;
    chatInput.placeholder = 'Message party...';
    chatInput.style.flex = '1 1 160px';
    const doSend = () => {
      const txt = chatInput.value.trim();
      if (!txt) return;
      mpClient.sendChat(txt);
      chatInput.value = '';
    };
    chatInput.onkeydown = (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        doSend();
      }
    };
    sendRow.appendChild(chatInput);
    sendRow.appendChild(btn('Send', doSend));
    chatCol.appendChild(sendRow);
    bodyCols.appendChild(chatCol);

    menu.appendChild(bodyCols);
  }

  /* ---------- event wiring & cleanup ---------- */
  const onKeyDown = (e: KeyboardEvent) => {
    if (!e.isTrusted) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    const a = MAP[e.key.toLowerCase()];
    if (!a) return;
    if (typing && a !== 'esc') return;
    if (menu.hidden || a === 'esc') e.preventDefault();
    if (!keys[a]) pressed[a] = true;
    keys[a] = true;
    keyHeld[a] = true;
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const a = MAP[e.key.toLowerCase()];
    if (a) {
      keys[a] = false;
      keyHeld[a] = false;
    }
  };
  const onBlur = () => {
    keys = {};
    keyHeld = {};
    mouse = false;
  };
  const onWinKeyDown = (e: KeyboardEvent) => {
    if (!e.isTrusted || e.repeat) return;
    musicEngine.unlock();
    // Never flip controller mode to keyboard while typing inside an input/textarea/select or OSK
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || padCursor.isOverlayOpen()) return;
    const mapped = MAP[e.key.toLowerCase()];
    if (!mapped) return;
    if (device === 'pad' && performance.now() - lastPadInputAt < PAD_SWITCH_LOCK_MS) return;
    setDevice('keys', false, `Mapped key (${e.key})`);
  };
  const onWinTouchStart = (e: TouchEvent) => {
    musicEngine.unlock();
    touchAt = Date.now();
    // Allow tapping inside Controller OSK / Select Picker without kicking out of pad mode
    const tgt = e.target as Element | null;
    if (tgt && tgt.closest('#pad-osk-overlay, #pad-select-overlay')) return;
    setDevice('touch', false, 'Touch input');
  };
  const onWinTouchEnd = () => {
    touchAt = Date.now();
  };
  const onWinMouseDown = (e: MouseEvent) => {
    if (!e.isTrusted) return;
    musicEngine.unlock();
    const tgt = e.target as Element | null;
    if (tgt && tgt.closest('#pad-osk-overlay, #pad-select-overlay')) return;
    if (Date.now() - touchAt <= 900) return;
    if (device === 'pad' && performance.now() - lastPadInputAt < PAD_SWITCH_LOCK_MS) return;
    setDevice('keys', false, 'Mouse click');
  };
  const onGamepadConnected = (e: GamepadEvent) => {
    const gp = e.gamepad;
    if (!gp) return;
    if (activePadIndex === null || (gp.mapping === 'standard' && activePadMapping !== 'standard')) {
      activePadIndex = gp.index;
      activePadId = gp.id || `Gamepad #${gp.index}`;
      activePadMapping = gp.mapping || 'non-standard';
      refreshPadPrompts();
    }
  };
  const onGamepadDisconnected = (e: GamepadEvent) => {
    const gp = e.gamepad;
    if (!gp) return;
    if (gp.index === activePadIndex) {
      activePadIndex = null;
      activePadId = '';
      activePadMapping = '';
      padMissingSince = 0;
      refreshPadPrompts();
      if (device === 'pad') {
        setDevice('keys', false, `Gamepad #${gp.index} disconnected`);
      }
    }
  };
  const onCanvasMouseMove = (e: MouseEvent) => {
    const rect = cv.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    aimInput.mouseX = ((e.clientX - rect.left) / rect.width) * W;
    aimInput.mouseY = ((e.clientY - rect.top) / rect.height) * H;
    aimInput.mouseAt = Date.now();
  };
  const onCanvasMouseDown = (e: MouseEvent) => {
    const rect = cv.getBoundingClientRect(),
      cx = ((e.clientX - rect.left) / rect.width) * W,
      cy = ((e.clientY - rect.top) / rect.height) * H;
    aimInput.mouseX = cx;
    aimInput.mouseY = cy;
    aimInput.mouseAt = Date.now();
    if (P && hero && (S.mode === 'hub' || S.mode === 'run') && menu.hidden) {
      if (cy >= 16 && cy <= 35) {
        if (cx >= 116 && cx <= 165) {
          worldMapMenu();
          return;
        }
        if (cx >= 166 && cx <= 196) {
          settingsMenu();
          return;
        }
        if (cx >= 197 && cx <= 247) {
          openMultiplayerModal();
          return;
        }
        let hx = 249;
        if (sandboxActive) {
          if (cx >= hx - 1 && cx <= hx + 71) {
            sandboxMenu();
            return;
          }
          hx += 73;
        }
        if (hero.soulUnlocked || sandboxActive) {
          if (cx >= hx - 2 && cx <= hx + 60) {
            toggleSpectralForm();
            return;
          }
          hx += 61;
        }
        if (hero.pendingDrafts && hero.pendingDrafts.length > 0 && cx >= hx - 2 && cx <= hx + 76) {
          claimNextPendingDraft();
          return;
        }
      }
      if (S.mode === 'hub' && cy >= 34 && cy <= 50) {
        const wpW = 42,
          wpGap = 3;
        const totalWpW = HUB_WAYPOINTS.length * wpW + (HUB_WAYPOINTS.length - 1) * wpGap;
        const wpStartX = W - totalWpW - 8;
        for (let i = 0; i < HUB_WAYPOINTS.length; i++) {
          const bx = wpStartX + i * (wpW + wpGap);
          if (cx >= bx - 1 && cx <= bx + wpW + 1) {
            jumpHubWaypoint(HUB_WAYPOINTS[i]);
            return;
          }
        }
      }
    }
    if (device === 'keys') {
      if (cy >= 40 && cy <= 57 && cx >= 8 && cx <= 108) {
        const fi = Math.floor((cx - 8) / 20);
        if (fi >= 0 && fi < 5) {
          useFlask(fi);
          return;
        }
      }
      const sy0 = ST && ST.maxES > 0 ? 67 : 61;
      if (cy >= sy0 && cy <= sy0 + 17 && cx >= 8 && cx <= 74) {
        const si = Math.floor((cx - 8) / 22);
        if (si >= 0 && si < 3) {
          useSkill(si);
          return;
        }
      }
      mouse = true;
    }
  };
  let cvTouchId: number | null = null;
  const aimAtCanvasPoint = (clientX: number, clientY: number) => {
    if (!P) return;
    const rect = cv.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const cx = ((clientX - rect.left) / rect.width) * W;
    const cy = ((clientY - rect.top) / rect.height) * H;
    aimInput.mouseX = cx;
    aimInput.mouseY = cy;
    aimInput.mouseAt = Date.now();
    P.aimAngle = Math.atan2(camY + cy - (P.y - 10), cam + cx - P.x);
    P.face = Math.cos(P.aimAngle) >= 0 ? 1 : -1;
    P.aimActive = true;
  };
  const onCanvasTouchStart = (e: TouchEvent) => {
    if (!menu.hidden) return;
    if (e.cancelable) e.preventDefault();
    const t = e.changedTouches[0];
    if (!t) return;
    const rect = cv.getBoundingClientRect();
    const cx = ((t.clientX - rect.left) / Math.max(1, rect.width)) * W;
    const cy = ((t.clientY - rect.top) / Math.max(1, rect.height)) * H;
    if (P && hero && (S.mode === 'hub' || S.mode === 'run')) {
      if (cy >= 14 && cy <= 35) {
        if (cx >= 115 && cx <= 166) {
          worldMapMenu();
          return;
        }
        if (cx >= 166 && cx <= 197) {
          settingsMenu();
          return;
        }
        if (cx >= 197 && cx <= 248) {
          openMultiplayerModal();
          return;
        }
        let hx = 249;
        if (sandboxActive) {
          if (cx >= hx - 2 && cx <= hx + 72) {
            sandboxMenu();
            return;
          }
          hx += 73;
        }
        if (hero.soulUnlocked || sandboxActive) {
          if (cx >= hx - 3 && cx <= hx + 61) {
            toggleSpectralForm();
            return;
          }
          hx += 61;
        }
        if (hero.pendingDrafts && hero.pendingDrafts.length > 0 && cx >= hx - 2 && cx <= hx + 76) {
          claimNextPendingDraft();
          return;
        }
      }
      if (S.mode === 'hub' && cy >= 34 && cy <= 51) {
        const wpW = 42,
          wpGap = 3;
        const totalWpW = HUB_WAYPOINTS.length * wpW + (HUB_WAYPOINTS.length - 1) * wpGap;
        const wpStartX = W - totalWpW - 8;
        for (let i = 0; i < HUB_WAYPOINTS.length; i++) {
          const bx = wpStartX + i * (wpW + wpGap);
          if (cx >= bx - 2 && cx <= bx + wpW + 2) {
            jumpHubWaypoint(HUB_WAYPOINTS[i]);
            return;
          }
        }
      }
    }
    if (cy >= 38 && cy <= 59 && cx >= 6 && cx <= 110) {
      const fi = Math.floor((cx - 8) / 20);
      if (fi >= 0 && fi < 5) {
        useFlask(fi);
        return;
      }
    }
    const sy0 = ST && ST.maxES > 0 ? 67 : 61;
    if (cy >= sy0 - 2 && cy <= sy0 + 18 && cx >= 6 && cx <= 76) {
      const si = Math.floor((cx - 8) / 22);
      if (si >= 0 && si < 3) {
        useSkill(si);
        return;
      }
    }
    cvTouchId = t.identifier;
    aimAtCanvasPoint(t.clientX, t.clientY);
    mouse = true;
  };
  const onCanvasTouchMove = (e: TouchEvent) => {
    if (!menu.hidden || cvTouchId === null) return;
    if (e.cancelable) e.preventDefault();
    for (let i = 0; i < e.touches.length; i++) {
      if (e.touches[i].identifier === cvTouchId) {
        aimAtCanvasPoint(e.touches[i].clientX, e.touches[i].clientY);
        break;
      }
    }
  };
  const onCanvasTouchEnd = (e: TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === cvTouchId) {
        cvTouchId = null;
        mouse = false;
      }
    }
  };
  const onWinMouseUp = () => {
    mouse = false;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (bagHandlers) bagHandlers.move(e);
  };
  const onPointerUp = (e: PointerEvent) => {
    if (bagHandlers) bagHandlers.up(e);
  };
  const onPointerCancel = () => {
    if (bagHandlers) bagHandlers.cancel();
  };
  const onPadContext = (e: MouseEvent) => e.preventDefault();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  window.addEventListener('keydown', onWinKeyDown, true);
  window.addEventListener('touchstart', onWinTouchStart, { capture: true, passive: true });
  window.addEventListener('touchend', onWinTouchEnd, { capture: true, passive: true });
  window.addEventListener('mousedown', onWinMouseDown, true);
  window.addEventListener('gamepadconnected', onGamepadConnected);
  window.addEventListener('gamepaddisconnected', onGamepadDisconnected);
  cv.addEventListener('mousemove', onCanvasMouseMove);
  cv.addEventListener('mousedown', onCanvasMouseDown);
  cv.addEventListener('touchstart', onCanvasTouchStart, { passive: false });
  cv.addEventListener('touchmove', onCanvasTouchMove, { passive: false });
  cv.addEventListener('touchend', onCanvasTouchEnd);
  cv.addEventListener('touchcancel', onCanvasTouchEnd);
  window.addEventListener('mouseup', onWinMouseUp);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerCancel);
  (['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const).forEach((n) => {
    touchPad.addEventListener(n, touches as EventListener, { passive: false });
  });
  touchPad.addEventListener('contextmenu', onPadContext);

  (window as any).__game = {
    makeItem,
    UNIQUES,
    SKILLS,
    SKILL_WEB,
    SPITE_WEB,
    canUnlockSpiteNode,
    aggregateSpiteEffects,
    ASCENDANCIES,
    startNodeForClass,
    canAllocateNode,
    canRefundNode,
    shortestPathToNode,
    applyCraft,
    stats: () => stats(),
    equipFromBag,
    targets,
    autoSortBag,
    useFlask,
    useSkill,
    gainFlaskFill,
    refresh: () => {
      ST = stats();
    },
    enterRoom: () => enterRoom(),
    plats: () => PLATS,
    solids: () => SOLIDS,
    worldMapMenu,
    HUB,
    S: () => S,
    hero: () => hero,
    foes: () => foes,
    P: () => P,
    enterSandbox,
    exitSandbox,
    sandboxMenu,
    sandboxActive: () => sandboxActive
  };

  setDevice('keys', true);
  applyScreenSettings();
  title();
  rafId = requestAnimationFrame(frame);

  // Silently re-verify saved tester code against server (revoking on Render immediately locks out old sessions)
  (() => {
    let wantsPrompt = false;
    try {
      const sp = new URLSearchParams(window.location.search);
      wantsPrompt = sp.get('tester') === '1' || sp.get('tester') === 'true';
    } catch {
      /* ignore */
    }
    let savedCode = '';
    try {
      savedCode = window.localStorage.getItem(TESTER_CODE_STORAGE_KEY) || '';
    } catch {
      /* ignore */
    }
    if (savedCode) {
      verifyTesterCode(savedCode).then((res) => {
        if (destroyed) return;
        if (res.ok) {
          if (S.mode === 'title') title();
        } else {
          try {
            window.localStorage.removeItem(TESTER_CODE_STORAGE_KEY);
          } catch {
            /* ignore */
          }
          if (wantsPrompt && S.mode === 'title') openTesterUnlockModal();
        }
      });
    } else if (wantsPrompt) {
      openTesterUnlockModal();
    }
  })();

  return () => {
    destroyed = true;
    cancelAnimationFrame(rafId);
    hideItemPopover();
    clearGhost();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('keydown', onWinKeyDown, true);
    window.removeEventListener('touchstart', onWinTouchStart, true);
    window.removeEventListener('touchend', onWinTouchEnd, true);
    window.removeEventListener('mousedown', onWinMouseDown, true);
    window.removeEventListener('gamepadconnected', onGamepadConnected);
    window.removeEventListener('gamepaddisconnected', onGamepadDisconnected);
    cv.removeEventListener('mousemove', onCanvasMouseMove);
    cv.removeEventListener('mousedown', onCanvasMouseDown);
    cv.removeEventListener('touchstart', onCanvasTouchStart);
    cv.removeEventListener('touchmove', onCanvasTouchMove);
    cv.removeEventListener('touchend', onCanvasTouchEnd);
    cv.removeEventListener('touchcancel', onCanvasTouchEnd);
    window.removeEventListener('mouseup', onWinMouseUp);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
    (['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const).forEach((n) => {
      touchPad.removeEventListener(n, touches as EventListener);
    });
    touchPad.removeEventListener('contextmenu', onPadContext);
    padCursor.destroy();
    musicEngine.destroy();
    aaPass.destroy();
    mpClient.disconnect();
    if (AC) {
      AC.close().catch(() => {});
      AC = null;
    }
  };
}
