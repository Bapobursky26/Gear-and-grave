/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Gear & Grave — SemVer 2.0.0 Save File Versioning & Migration Pipeline
 *
 * Stamps every campaign, sandbox, and exported save file with a SemVer 2.0.0
 * `schemaVersion` and `appVersion`. Automatically upgrades legacy or older
 * SemVer saves sequentially to SAVE_SCHEMA_VERSION while creating backups and
 * protecting against incompatible future MAJOR versions.
 */

import {
  APP_VERSION,
  SAVE_SCHEMA_VERSION,
  checkSemVerCompat,
  compareSemVer,
  isValidSemVer
} from './version';
import { ensureReliquaryState } from './raidAndTriumphs';
import { ensureStoryFlags } from './storyBible';

export interface SaveMigrationRecord {
  from: string;
  to: string;
  at: string;
  notes: string;
}

export interface SaveMigrationStep {
  from: string;
  to: string;
  description: string;
  apply: (sv: any) => void;
}

export interface SaveMigrationResult {
  ok: boolean;
  upgraded: boolean;
  fromVersion: string;
  toVersion: string;
  stepsRun: string[];
  warning?: string;
  error?: string;
  incompatibleFuture?: boolean;
  data?: any;
}

/**
 * Ordered sequential save migrations.
 * Future schema updates simply append a new step here (e.g. 1.0.0 -> 1.1.0)
 * and bump SAVE_SCHEMA_VERSION in src/game/version.ts.
 */
export const SAVE_MIGRATIONS: SaveMigrationStep[] = [
  {
    from: '0.1.0',
    to: '0.2.0',
    description: 'Initialize shared stash, runes, Spite economy, and Altar of Spite web',
    apply: (sv: any) => {
      if (!Array.isArray(sv.chars)) sv.chars = [];
      if (!Array.isArray(sv.stash)) sv.stash = [];
      if (!sv.runes || typeof sv.runes !== 'object') sv.runes = {};
      if (typeof sv.best !== 'number' || !Number.isFinite(sv.best)) sv.best = 0;
      if (typeof sv.spite !== 'number' || !Number.isFinite(sv.spite)) sv.spite = 0;
      if (typeof sv.totalSpite !== 'number' || !Number.isFinite(sv.totalSpite)) sv.totalSpite = sv.spite || 0;
      if (typeof sv.fallen !== 'number' || !Number.isFinite(sv.fallen)) sv.fallen = 0;
      if (!sv.spiteWeb || typeof sv.spiteWeb !== 'object') sv.spiteWeb = { spite_core: 1 };
      sv.spiteWeb.spite_core = 1;
    }
  },
  {
    from: '0.2.0',
    to: '0.3.0',
    description: 'Add Seven Rains world state (Awning Tier, Story Act, Vow, Overflow, Abyssal Spire)',
    apply: (sv: any) => {
      if (sv.bestEndlessFloor === undefined) sv.bestEndlessFloor = 0;
      if (sv.overflowUnlocked === undefined) sv.overflowUnlocked = (sv.best || 0) >= 20;
      if (sv.vow === undefined) sv.vow = null;
      if (typeof sv.awningTier !== 'number' || sv.awningTier < 1) sv.awningTier = 1;
      sv.awningTier = Math.max(1, Math.min(3, Math.floor(sv.awningTier)));
      if (typeof sv.storyAct !== 'number' || sv.storyAct < 1) sv.storyAct = 1;
    }
  },
  {
    from: '0.3.0',
    to: '1.0.0',
    description: 'Upgrade to SemVer 2.0.0 stable schema (1.0.0) & sanitize character/stash payloads',
    apply: (sv: any) => {
      if (!Array.isArray(sv.chars)) sv.chars = [];
      sv.chars = sv.chars.filter((c: any) => c && typeof c === 'object');
      sv.chars.forEach((c: any) => {
        if (!Array.isArray(c.bag)) c.bag = [];
        if (!c.gear || typeof c.gear !== 'object') c.gear = {};
        if (!Array.isArray(c.flasks)) c.flasks = [];
        if (!Array.isArray(c.eqSkills)) c.eqSkills = [null, null, null];
        if (!Array.isArray(c.eqSupports)) c.eqSupports = [[], [], []];
        if (!Array.isArray(c.visitedRegions) || !c.visitedRegions.length) c.visitedRegions = ['whisperwood'];
        if (!c.pinnacleTiers || typeof c.pinnacleTiers !== 'object') c.pinnacleTiers = {};
        if (!c.boons || typeof c.boons !== 'object') c.boons = {};
        if (typeof c.lives !== 'number') c.lives = 3;
        if (typeof c.maxLives !== 'number') c.maxLives = Math.max(3, c.lives || 3);
      });
      if (!Array.isArray(sv.stash)) sv.stash = [];
      sv.stash = sv.stash.filter((it: any) => it && typeof it === 'object');
    }
  },
  {
    from: '1.0.0',
    to: '1.1.0',
    description: 'Initialize tiered crafting orbs (regal/sovereign), Scribe Lyra unlock, explored pathways & tutorial flag',
    apply: (sv: any) => {
      if (!sv.rescuedNpcs || typeof sv.rescuedNpcs !== 'object') sv.rescuedNpcs = {};
      if (sv.seenBasicTutorial === undefined) {
        sv.seenBasicTutorial = Array.isArray(sv.chars) && sv.chars.length > 0;
      }
      if (Array.isArray(sv.chars)) {
        sv.chars.forEach((c: any) => {
          if (!c || typeof c !== 'object') return;
          if (!c.craft || typeof c.craft !== 'object') c.craft = {};
          if (typeof c.craft.regal !== 'number') c.craft.regal = 0;
          if (typeof c.craft.sovereign !== 'number') c.craft.sovereign = 0;
          if (!Array.isArray(c.exploredPathways)) c.exploredPathways = [];
        });
      }
    }
  },
  {
    from: '1.1.0',
    to: '1.2.0',
    description: 'Initialize expanded appearance options (backStyle, trimColor, auraStyle) for v1.2.0 customization',
    apply: (sv: any) => {
      if (Array.isArray(sv.chars)) {
        sv.chars.forEach((c: any) => {
          if (!c || typeof c !== 'object') return;
          if (c.appearance && typeof c.appearance === 'object') {
            if (!c.appearance.backStyle) c.appearance.backStyle = 'cloak';
            if (!c.appearance.trimColor) c.appearance.trimColor = '#f2c14e';
            if (!c.appearance.auraStyle) c.appearance.auraStyle = 'none';
          }
        });
      }
    }
  },
  {
    from: '1.2.0',
    to: '1.3.0',
    description: 'Upgrade Smuggler Bandolier base to Shadow-Blade Utility Belt & sanitize Thief/Crossbow item metadata',
    apply: (sv: any) => {
      const fixItem = (it: any) => {
        if (!it || typeof it !== 'object') return;
        if (it.u === 'smuggler_bandolier' && it.base === 'belt') {
          it.base = 'belt_cutthroat';
        }
      };
      if (Array.isArray(sv.stash)) sv.stash.forEach(fixItem);
      if (Array.isArray(sv.chars)) {
        sv.chars.forEach((c: any) => {
          if (!c || typeof c !== 'object') return;
          if (Array.isArray(c.bag)) c.bag.forEach(fixItem);
          if (c.gear && typeof c.gear === 'object') {
            Object.values(c.gear).forEach(fixItem);
          }
        });
      }
    }
  },
  {
    from: '1.3.0',
    to: '1.4.0',
    description: 'Expand active skill hotbar, support sockets, and bonus socket arrays from 3 slots to 5 slots',
    apply: (sv: any) => {
      if (Array.isArray(sv.chars)) {
        sv.chars.forEach((c: any) => {
          if (!c || typeof c !== 'object') return;
          if (!Array.isArray(c.eqSkills)) c.eqSkills = [];
          while (c.eqSkills.length < 5) c.eqSkills.push(null);
          c.eqSkills = c.eqSkills.slice(0, 5);
          if (!Array.isArray(c.eqSupports)) c.eqSupports = [];
          while (c.eqSupports.length < 5) c.eqSupports.push([]);
          c.eqSupports = c.eqSupports.slice(0, 5);
          if (!Array.isArray(c.skillBonusSockets)) c.skillBonusSockets = [];
          while (c.skillBonusSockets.length < 5) c.skillBonusSockets.push(0);
          c.skillBonusSockets = c.skillBonusSockets.slice(0, 5);
        });
      }
    }
  },
  {
    from: '1.4.0',
    to: '1.6.0',
    description: 'Initialize Legendary Gems bag, Gem Power, 6 equipped gem slots, and Trial of Penance use tracking for v2.0.0',
    apply: (sv: any) => {
      if (Array.isArray(sv.chars)) {
        sv.chars.forEach((c: any) => {
          if (!c || typeof c !== 'object') return;
          if (!Array.isArray(c.gemBag)) c.gemBag = [];
          if (typeof c.gemPower !== 'number' || !Number.isFinite(c.gemPower)) c.gemPower = 0;
          if (!c.equippedGems || typeof c.equippedGems !== 'object') c.equippedGems = {};
          if (typeof c.penanceUses !== 'number' || !Number.isFinite(c.penanceUses)) {
            c.penanceUses = c.penanceCleared ? 1 : 0;
          }
        });
      }
    }
  },
  {
    from: '1.6.0',
    to: '1.7.0',
    description: 'Initialize account-wide Triumphs Record Book, Cosmetic Titles, and per-hero Reliquary of Echoes & Cistern Raid state for v2.1.0',
    apply: (sv: any) => {
      if (!Array.isArray(sv.triumphs)) sv.triumphs = [];
      if (sv.equippedTitle === undefined) sv.equippedTitle = null;
      if (Array.isArray(sv.chars)) {
        sv.chars.forEach((c: any) => {
          if (!c || typeof c !== 'object') return;
          c.reliquary = ensureReliquaryState(c.reliquary);
          if (typeof c.parriesInLife !== 'number' || !Number.isFinite(c.parriesInLife)) c.parriesInLife = 0;
        });
      }
    }
  },
  {
    from: '1.7.0',
    to: '1.8.0',
    description: 'Initialize Weapon Brand Vault, Brand Flux currency, and 5-slot Aura Support state for v2.2.0',
    apply: (sv: any) => {
      if (Array.isArray(sv.chars)) {
        sv.chars.forEach((c: any) => {
          if (!c || typeof c !== 'object') return;
          if (typeof c.brandFlux !== 'number' || !Number.isFinite(c.brandFlux)) c.brandFlux = 0;
          if (!Array.isArray(c.brandBag)) c.brandBag = [];
          if (!c.auraSupports || typeof c.auraSupports !== 'object') c.auraSupports = {};
        });
      }
    }
  },
  {
    from: '1.8.0',
    to: '2.0.0',
    description: 'Initialize Primary/Basic Attack support gem sockets for v2.5.0',
    apply: (sv: any) => {
      if (Array.isArray(sv.chars)) {
        sv.chars.forEach((c: any) => {
          if (!c || typeof c !== 'object') return;
          if (!Array.isArray(c.basicSupports)) c.basicSupports = [null, null, null, null, null, null];
          if (typeof c.basicBonusSockets !== 'number' || !Number.isFinite(c.basicBonusSockets)) c.basicBonusSockets = 0;
        });
      }
    }
  }
];

/**
 * Determines the SemVer schema version of a raw save object.
 * Unversioned legacy saves (v2/v3/v4 pre-SemVer) are mapped to 0.1.0 / 0.2.0 / 0.3.0.
 */
export function detectSaveVersion(raw: any): string {
  if (!raw || typeof raw !== 'object') return '0.1.0';
  if (isValidSemVer(raw.schemaVersion)) return raw.schemaVersion;
  if (isValidSemVer(raw.semver)) return raw.semver;
  if (raw.awningTier !== undefined || raw.storyAct !== undefined || raw.overflowUnlocked !== undefined) {
    return '0.3.0';
  }
  if (raw.spiteWeb !== undefined || raw.spite !== undefined) {
    return '0.2.0';
  }
  return '0.1.0';
}

export function stampSaveMetadata(sv: any): any {
  if (!sv || typeof sv !== 'object') return sv;
  sv.schemaVersion = SAVE_SCHEMA_VERSION;
  sv.appVersion = APP_VERSION;
  sv.savedAt = Date.now();
  ensureStoryFlags(sv);
  return sv;
}

/**
 * Clones and migrates any legacy or older SemVer save object to SAVE_SCHEMA_VERSION.
 * Rejects saves from an incompatible newer MAJOR version to prevent data loss.
 */
export function migrateSavePayload(raw: any): SaveMigrationResult {
  if (!raw || typeof raw !== 'object' || (!Array.isArray(raw.chars) && !Array.isArray(raw.stash))) {
    return {
      ok: false,
      upgraded: false,
      fromVersion: 'unknown',
      toVersion: SAVE_SCHEMA_VERSION,
      stepsRun: [],
      error: 'Not a valid Gear & Grave save file (missing character or stash data).'
    };
  }

  let data: any;
  try {
    data = JSON.parse(JSON.stringify(raw));
  } catch {
    return {
      ok: false,
      upgraded: false,
      fromVersion: 'unknown',
      toVersion: SAVE_SCHEMA_VERSION,
      stepsRun: [],
      error: 'Save payload could not be parsed cleanly.'
    };
  }

  // Unwrap optional export envelope `{ format: 'gear-and-grave-save', schemaVersion, save: { ... } }`
  if (data.format === 'gear-and-grave-save' && data.save && typeof data.save === 'object') {
    const envSchema = isValidSemVer(data.schemaVersion) ? data.schemaVersion : undefined;
    data = data.save;
    if (envSchema && !isValidSemVer(data.schemaVersion)) {
      data.schemaVersion = envSchema;
    }
  }

  const fromVersion = detectSaveVersion(data);
  const cmp = compareSemVer(fromVersion, SAVE_SCHEMA_VERSION);

  // Newer save than this engine supports
  if (cmp > 0) {
    const compat = checkSemVerCompat(SAVE_SCHEMA_VERSION, fromVersion, 'Save schema');
    if (!compat.compatible) {
      return {
        ok: false,
        upgraded: false,
        incompatibleFuture: true,
        fromVersion,
        toVersion: SAVE_SCHEMA_VERSION,
        stepsRun: [],
        error: `This save uses newer breaking schema ${fromVersion}, while this build supports up to ${SAVE_SCHEMA_VERSION}. Update the game before loading this file.`
      };
    }
    return {
      ok: true,
      upgraded: false,
      fromVersion,
      toVersion: fromVersion,
      stepsRun: [],
      warning: `Loaded newer backward-compatible save (${fromVersion}) on engine ${SAVE_SCHEMA_VERSION}.`,
      data
    };
  }

  // Exact match — just ensure metadata stamped
  if (cmp === 0) {
    stampSaveMetadata(data);
    return {
      ok: true,
      upgraded: false,
      fromVersion,
      toVersion: SAVE_SCHEMA_VERSION,
      stepsRun: [],
      data
    };
  }

  // Older save — run all sequential migration steps up to SAVE_SCHEMA_VERSION
  let curVer = fromVersion;
  const stepsRun: string[] = [];
  for (let i = 0; i < SAVE_MIGRATIONS.length; i++) {
    const step = SAVE_MIGRATIONS[i];
    if (compareSemVer(curVer, step.to) < 0 && compareSemVer(step.to, SAVE_SCHEMA_VERSION) <= 0) {
      step.apply(data);
      stepsRun.push(`${step.from} → ${step.to}: ${step.description}`);
      curVer = step.to;
    }
  }

  const history: SaveMigrationRecord[] = Array.isArray(data.migrationHistory) ? data.migrationHistory.slice(-12) : [];
  history.push({
    from: fromVersion,
    to: SAVE_SCHEMA_VERSION,
    at: new Date().toISOString(),
    notes: stepsRun.length ? stepsRun.join(' | ') : `Upgraded ${fromVersion} → ${SAVE_SCHEMA_VERSION}`
  });
  data.migrationHistory = history;
  stampSaveMetadata(data);

  return {
    ok: true,
    upgraded: true,
    fromVersion,
    toVersion: SAVE_SCHEMA_VERSION,
    stepsRun,
    data
  };
}

export function buildExportedSaveEnvelope(saveObj: any, kind: 'campaign' | 'sandbox' = 'campaign'): string {
  const cloned = JSON.parse(JSON.stringify(saveObj));
  stampSaveMetadata(cloned);
  const envelope = {
    format: 'gear-and-grave-save',
    kind,
    appVersion: APP_VERSION,
    schemaVersion: SAVE_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    save: cloned
  };
  return JSON.stringify(envelope, null, 2);
}
