/* eslint-disable @typescript-eslint/no-explicit-any */
import crypto from 'crypto';
import type {
  ClientNetMessage,
  NetEnemyDelta,
  NetEnemyState,
  NetMinionDelta,
  NetMinionState,
  PlayerPresence,
  RoomStateSnapshot,
  RoomSummary,
  ServerNetMessage,
  SharedAstrolabePortal,
  TradeOfferPayload,
  TradeSessionState
} from './protocol';
import { APP_VERSION, COOP_PROTOCOL_VERSION, checkSemVerCompat } from '../version';
import { CHART_REGION_BY_ID, sanitizeAstrolabeChart } from '../astrolabeChart';

export interface PeerSocketLike {
  id: string;
  ip?: string;
  roomId?: string;
  lastChatAt?: number;
  send: (payload: string) => void;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PARTY_COLORS = ['#f2c14e', '#38bdf8', '#54d17a', '#f472b6'];
const BASE_ID_REGEX = /^[a-zA-Z0-9_-]{1,40}$/;
const MOD_KEY_REGEX = /^[a-zA-Z0-9_-]{1,32}$/;
const SAFE_KEY_REGEX = /^[a-zA-Z0-9_:\-]{1,64}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty']);

function isSafeKey(k: unknown): k is string {
  return typeof k === 'string' && SAFE_KEY_REGEX.test(k) && !FORBIDDEN_KEYS.has(k);
}

export const MAX_ACTIVE_ROOMS = 100;
export const MAX_ROOMS_PER_IP = 4;
export const MAX_TRADE_GOLD = 5_000_000;
export const MAX_TRADES_PER_ROOM = 4;
export const SERVER_BATCH_INTERVAL_MS = 60;

function sanitizeText(s: unknown, maxLen: number): string {
  if (typeof s !== 'string') return '';
  return s
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\ufeff]/g, '')
    .trim()
    .slice(0, maxLen);
}

function sanitizeRoomCode(s: unknown): string {
  if (typeof s !== 'string') return '';
  return s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function clampNum(v: unknown, min: number, max: number, fallback = 0): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

function sanitizeGearVisuals(raw: any): PlayerPresence['gearVisuals'] | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: NonNullable<PlayerPresence['gearVisuals']> = {};
  const slots: Array<'main' | 'off' | 'armor' | 'helm'> = ['main', 'off', 'armor', 'helm'];
  let any = false;
  for (const sl of slots) {
    const entry = raw[sl];
    if (!entry || typeof entry !== 'object') continue;
    const base = typeof entry.base === 'string' && BASE_ID_REGEX.test(entry.base.trim()) ? entry.base.trim() : '';
    if (!base) continue;
    const clean: { base: string; rar?: number; u?: string } = { base };
    if (entry.rar !== undefined) clean.rar = Math.floor(clampNum(entry.rar, 0, 4, 0));
    if (typeof entry.u === 'string' && BASE_ID_REGEX.test(entry.u.trim())) clean.u = entry.u.trim();
    out[sl] = clean;
    any = true;
  }
  return any ? out : undefined;
}

function sanitizeAppearance(raw: any): Record<string, any> | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const out: Record<string, any> = Object.create(null);
  const keys = Object.keys(raw).slice(0, 20);
  for (const k of keys) {
    if (!/^[a-zA-Z0-9_]{1,28}$/.test(k) || FORBIDDEN_KEYS.has(k)) continue;
    const v = raw[k];
    if (typeof v === 'string') out[k] = sanitizeText(v, 32);
    else if (typeof v === 'number' && Number.isFinite(v)) out[k] = clampNum(v, -100, 1000, 0);
    else if (typeof v === 'boolean') out[k] = v;
  }
  return Object.keys(out).length ? out : undefined;
}

function sanitizeModEntry(raw: any): any | null {
  if (!raw) return null;
  // Support Gear & Grave native tuple mods: [key, val, isSuf?, tier?, locked?, ilvl?]
  if (Array.isArray(raw)) {
    const keyRaw = typeof raw[0] === 'string' ? raw[0] : '';
    if (!MOD_KEY_REGEX.test(keyRaw) || FORBIDDEN_KEYS.has(keyRaw)) return null;
    const valRaw = typeof raw[1] === 'number' ? raw[1] : NaN;
    if (!Number.isFinite(valRaw) || valRaw < -100_000 || valRaw > 1_000_000) return null;
    const cleanVal = Math.round(clampNum(valRaw, -100_000, 1_000_000, 0) * 1000) / 1000;
    const out: any[] = [keyRaw, cleanVal];
    if (raw.length > 2) out.push(raw[2] ? 1 : 0);
    if (raw.length > 3) {
      if (raw[3] === 'U' || raw[3] === 'C') out.push(raw[3]);
      else if (typeof raw[3] === 'number' && Number.isFinite(raw[3])) out.push(Math.floor(clampNum(raw[3], 1, 15, 1)));
      else out.push(1);
    }
    if (raw.length > 4) out.push(Boolean(raw[4]));
    if (raw.length > 5) out.push(Math.floor(clampNum(raw[5], 1, 10_000, 1)));
    return out;
  }
  if (typeof raw !== 'object') return null;
  const keyRaw = typeof raw.k === 'string' ? raw.k : typeof raw.key === 'string' ? raw.key : '';
  if (!MOD_KEY_REGEX.test(keyRaw) || FORBIDDEN_KEYS.has(keyRaw)) return null;
  const valRaw = typeof raw.v === 'number' ? raw.v : typeof raw.val === 'number' ? raw.val : NaN;
  if (!Number.isFinite(valRaw) || valRaw < -100_000 || valRaw > 1_000_000) return null;
  const cleanVal = Math.round(clampNum(valRaw, -100_000, 1_000_000, 0) * 1000) / 1000;
  const out: Record<string, any> = {};
  if (typeof raw.k === 'string') out.k = keyRaw;
  else out.key = keyRaw;
  if (typeof raw.v === 'number') out.v = cleanVal;
  else out.val = cleanVal;
  if (typeof raw.name === 'string') out.name = sanitizeText(raw.name, 48);
  if (typeof raw.label === 'string') out.label = sanitizeText(raw.label, 64);
  if (raw.ilvl !== undefined) out.ilvl = Math.floor(clampNum(raw.ilvl, 1, 10_000, 1));
  if (raw.locked !== undefined) out.locked = Boolean(raw.locked);
  if (raw.slot === 'p' || raw.slot === 's' || raw.slot === 'prefix' || raw.slot === 'suffix') out.slot = raw.slot;
  if (raw.tier !== undefined) {
    out.tier = raw.tier === 'U' || raw.tier === 'C' ? raw.tier : Math.floor(clampNum(raw.tier, 1, 15, 1));
  }
  return out;
}

/**
 * Strict server-side item validation shared by drop:spawn and trade:update.
 * Supports Gear & Grave tuple mods and preserves all legitimate item/unique/flask/gem/set properties
 * while rejecting forged bases, out-of-range rarities/ilvls/enhancements, and non-finite stat exploits.
 */
export function validateNetItem(raw: unknown): Record<string, any> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const it = raw as Record<string, any>;

  const name = sanitizeText(it.name, 80);
  if (!name) return null;

  const isFlask = Boolean(it.isFlask || it.slot === 'flask' || it.flaskKind);
  const isGem = Boolean(it.isGem || it.gemId);
  let base = typeof it.base === 'string' ? it.base.trim() : '';
  if (!base && isFlask && typeof it.flaskKind === 'string') base = it.flaskKind.trim();
  if (!base && isGem && typeof it.gemId === 'string') base = it.gemId.trim();
  if (!base && typeof it.setId === 'string') base = it.setId.trim();
  if (!base || !BASE_ID_REGEX.test(base) || FORBIDDEN_KEYS.has(base)) return null;

  if (it.rar !== undefined && (typeof it.rar !== 'number' || !Number.isFinite(it.rar) || it.rar < 0 || it.rar > 4)) {
    return null;
  }
  const rar = Math.floor(clampNum(it.rar, 0, 4, 0));

  if (it.ilvl !== undefined && (typeof it.ilvl !== 'number' || !Number.isFinite(it.ilvl) || it.ilvl < 1 || it.ilvl > 10_000)) {
    return null;
  }
  const ilvl = Math.floor(clampNum(it.ilvl, 1, 10_000, 1));

  if (
    it.enhance !== undefined &&
    (typeof it.enhance !== 'number' || !Number.isFinite(it.enhance) || it.enhance < 0 || it.enhance > 15)
  ) {
    return null;
  }
  const enhance = Math.floor(clampNum(it.enhance, 0, 15, 0));

  let mods: any[] | undefined;
  if (it.mods !== undefined) {
    if (!Array.isArray(it.mods) || it.mods.length > 12) return null;
    mods = [];
    for (let i = 0; i < it.mods.length; i++) {
      const m = sanitizeModEntry(it.mods[i]);
      if (!m) return null;
      mods.push(m);
    }
  }

  const out: Record<string, any> = { name, base, rar, ilvl };
  if (enhance > 0) out.enhance = enhance;
  if (mods) out.mods = mods;

  if (typeof it.id === 'string') out.id = sanitizeText(it.id, 64);
  if (typeof it.slot === 'string' && BASE_ID_REGEX.test(it.slot)) out.slot = it.slot;
  if (typeof it.kind === 'string' && BASE_ID_REGEX.test(it.kind)) out.kind = it.kind;
  if (it.twoHand !== undefined) out.twoHand = Boolean(it.twoHand);
  if (it.req !== undefined) out.req = Math.floor(clampNum(it.req, 1, 150, 1));
  if (it.dmg !== undefined) out.dmg = Math.round(clampNum(it.dmg, 0, 250_000, 0) * 100) / 100;
  if (it.minDmg !== undefined) out.minDmg = Math.round(clampNum(it.minDmg, 0, 250_000, 0));
  if (it.maxDmg !== undefined) out.maxDmg = Math.round(clampNum(it.maxDmg, 0, 250_000, 0));
  if (it.spd !== undefined) out.spd = Math.round(clampNum(it.spd, 0.2, 6, 1) * 100) / 100;
  if (it.arm !== undefined) out.arm = Math.round(clampNum(it.arm, 0, 500_000, 0));
  if (it.eva !== undefined) out.eva = Math.round(clampNum(it.eva, 0, 500_000, 0));
  if (it.es !== undefined) out.es = Math.round(clampNum(it.es, 0, 500_000, 0));
  if (it.blk !== undefined) out.blk = Math.round(clampNum(it.blk, 0, 75, 0));
  if (it.crit !== undefined) out.crit = Math.round(clampNum(it.crit, 0, 100, 5) * 100) / 100;
  if (it.w !== undefined) out.w = Math.floor(clampNum(it.w, 1, 4, 1));
  if (it.h !== undefined) out.h = Math.floor(clampNum(it.h, 1, 4, 1));
  if (it.uniq !== undefined) out.uniq = Boolean(it.uniq);
  if (typeof it.uniqId === 'string' && BASE_ID_REGEX.test(it.uniqId)) out.uniqId = it.uniqId;
  if (typeof it.uniqDesc === 'string') out.uniqDesc = sanitizeText(it.uniqDesc, 260);
  // Native Gear & Grave Unique & Gear fields
  if (typeof it.u === 'string' && BASE_ID_REGEX.test(it.u)) out.u = it.u;
  if (typeof it.utext === 'string') out.utext = sanitizeText(it.utext, 260);
  if (it.uqDmg !== undefined) out.uqDmg = Math.round(clampNum(it.uqDmg, 0, 500_000, 0) * 100) / 100;
  if (it.uqDef !== undefined) out.uqDef = Math.round(clampNum(it.uqDef, 0, 500_000, 0));
  if (it.uqEv !== undefined) out.uqEv = Math.round(clampNum(it.uqEv, 0, 500_000, 0));
  if (it.uqEs !== undefined) out.uqEs = Math.round(clampNum(it.uqEs, 0, 500_000, 0));
  if (it.flasks !== undefined) out.flasks = Math.floor(clampNum(it.flasks, 0, 6, 1));
  if (it.sock !== undefined) out.sock = Math.floor(clampNum(it.sock, 0, 6, 0));
  if (it.rainMat !== undefined) out.rainMat = Boolean(it.rainMat);
  if (it.pinnacleTier !== undefined) out.pinnacleTier = Math.floor(clampNum(it.pinnacleTier, 0, 20, 0));
  if (typeof it.affix === 'string') out.affix = sanitizeText(it.affix, 64);
  if (typeof it.flavor === 'string') out.flavor = sanitizeText(it.flavor, 180);
  if (it.corruptImplicit && typeof it.corruptImplicit === 'object' && !Array.isArray(it.corruptImplicit)) {
    if (it.corruptImplicit.effects && typeof it.corruptImplicit.effects === 'object') {
      const cleanEff: Record<string, number> = Object.create(null);
      Object.keys(it.corruptImplicit.effects)
        .slice(0, 8)
        .forEach((ek) => {
          if (!MOD_KEY_REGEX.test(ek) || FORBIDDEN_KEYS.has(ek)) return;
          const ev = Number(it.corruptImplicit.effects[ek]);
          if (Number.isFinite(ev)) cleanEff[ek] = Math.round(clampNum(ev, -10_000, 100_000, 0) * 1000) / 1000;
        });
      out.corruptImplicit = {
        id: typeof it.corruptImplicit.id === 'string' ? sanitizeText(it.corruptImplicit.id, 40) : undefined,
        label: typeof it.corruptImplicit.label === 'string' ? sanitizeText(it.corruptImplicit.label, 96) : 'Corrupted Implicit',
        effects: cleanEff
      };
    } else {
      const cleanCI = sanitizeModEntry(it.corruptImplicit);
      if (cleanCI) out.corruptImplicit = cleanCI;
    }
  }
  if (it.stats && typeof it.stats === 'object' && !Array.isArray(it.stats)) {
    const cleanStats: Record<string, number> = Object.create(null);
    const statKeys = Object.keys(it.stats).slice(0, 16);
    for (let si = 0; si < statKeys.length; si++) {
      const sk = statKeys[si];
      if (!MOD_KEY_REGEX.test(sk) || FORBIDDEN_KEYS.has(sk)) continue;
      const sv = Number(it.stats[sk]);
      if (Number.isFinite(sv)) cleanStats[sk] = Math.round(clampNum(sv, -10_000, 100_000, 0) * 1000) / 1000;
    }
    if (Object.keys(cleanStats).length > 0) out.stats = cleanStats;
  }
  if (it.corrupted !== undefined) out.corrupted = Boolean(it.corrupted);
  if (it.sockets !== undefined) out.sockets = Math.floor(clampNum(it.sockets, 0, 6, 0));
  if (Array.isArray(it.runes)) {
    out.runes = it.runes
      .slice(0, 6)
      .map((r: any) => (typeof r === 'string' && BASE_ID_REGEX.test(r) && !FORBIDDEN_KEYS.has(r) ? r : null))
      .filter((r: any) => r !== null);
  }
  if (it.implicit) {
    const cleanImp = sanitizeModEntry(it.implicit);
    if (cleanImp) out.implicit = cleanImp;
  }
  if (Array.isArray(it.implicits)) {
    out.implicits = it.implicits.slice(0, 3).map(sanitizeModEntry).filter(Boolean);
  }
  if (isFlask) {
    out.isFlask = true;
    if (typeof it.flaskKind === 'string' && BASE_ID_REGEX.test(it.flaskKind)) out.flaskKind = it.flaskKind;
    if (it.charges !== undefined) out.charges = Math.floor(clampNum(it.charges, 0, 200, 0));
    if (it.maxCharges !== undefined) out.maxCharges = Math.floor(clampNum(it.maxCharges, 1, 200, 30));
    if (it.fill !== undefined) out.fill = Math.floor(clampNum(it.fill, 0, 200, 0));
    if (it.maxFill !== undefined) out.maxFill = Math.floor(clampNum(it.maxFill, 1, 200, 30));
    if (it.heal !== undefined) out.heal = Math.round(clampNum(it.heal, 0, 500_000, 0));
    if (it.dur !== undefined) out.dur = Math.round(clampNum(it.dur, 0, 60, 4) * 100) / 100;
  }
  if (isGem) {
    out.isGem = true;
    if (typeof it.gemId === 'string' && BASE_ID_REGEX.test(it.gemId)) out.gemId = it.gemId;
    if (it.star !== undefined) out.star = Math.floor(clampNum(it.star, 1, 5, 1));
    if (it.maxStar !== undefined) out.maxStar = Math.floor(clampNum(it.maxStar, 1, 5, 1));
    if (it.rank !== undefined) out.rank = Math.floor(clampNum(it.rank, 1, 10, 1));
  }
  if (typeof it.setId === 'string' && BASE_ID_REGEX.test(it.setId)) out.setId = it.setId;
  if (typeof it.setName === 'string') out.setName = sanitizeText(it.setName, 48);
  if (typeof it.elem === 'string' && BASE_ID_REGEX.test(it.elem)) out.elem = it.elem;
  if (it.elemDmg !== undefined) out.elemDmg = Math.round(clampNum(it.elemDmg, 0, 250_000, 0));
  if (typeof it.classBelt === 'string' && BASE_ID_REGEX.test(it.classBelt)) out.classBelt = it.classBelt;
  if (it.parryBonus !== undefined) out.parryBonus = Math.round(clampNum(it.parryBonus, 0, 100, 0));
  if (it.guardDR !== undefined) out.guardDR = Math.round(clampNum(it.guardDR, 0, 85, 0));
  if (it.magSize !== undefined) out.magSize = Math.floor(clampNum(it.magSize, 1, 30, 6));
  if (it.reloadTime !== undefined) out.reloadTime = Math.round(clampNum(it.reloadTime, 0.2, 10, 1.4) * 100) / 100;
  if (it.val !== undefined) out.val = Math.floor(clampNum(it.val, 0, 5_000_000, 0));
  return out;
}

function validateNetBrand(raw: any): Record<string, any> | null {
  if (!raw || typeof raw !== 'object') return null;
  const id = sanitizeText(raw.id, 48) || `br_${Date.now().toString(36)}`;
  const unattuned = Boolean(raw.unattuned);
  const weaponBase = raw.weaponBase && typeof raw.weaponBase === 'string' && BASE_ID_REGEX.test(raw.weaponBase) ? raw.weaponBase : null;
  const weaponName = sanitizeText(raw.weaponName, 40) || 'Unattuned';
  const disposition = Math.floor(clampNum(raw.disposition, 1, 5, 3)) as 1 | 2 | 3 | 4 | 5;
  const name = sanitizeText(raw.name, 56) || 'Weapon Brand';
  const rerollCount = Math.floor(clampNum(raw.rerollCount, 0, 999, 0));
  const rolls: any[] = [];
  if (Array.isArray(raw.rolls)) {
    for (let i = 0; i < Math.min(5, raw.rolls.length); i++) {
      const r = raw.rolls[i];
      if (!r || typeof r !== 'object') continue;
      const stat = sanitizeText(r.stat, 32);
      const label = sanitizeText(r.label, 48);
      if (!stat || !label) continue;
      rolls.push({
        stat,
        label,
        value: Math.round(clampNum(r.value, -200, 500, 0) * 100) / 100,
        isCurse: Boolean(r.isCurse)
      });
    }
  }
  return { id, unattuned, weaponBase, weaponName, disposition, name, rolls, rerollCount, pendingRoll: null };
}

function validateNetJewel(raw: any): Record<string, any> | null {
  if (!raw || typeof raw !== 'object') return null;
  const id = sanitizeText(raw.id, 48) || `jw_${Date.now().toString(36)}`;
  const name = sanitizeText(raw.name, 56) || 'Skill Jewel';
  const rar = Math.floor(clampNum(raw.rar, 0, 4, 2));
  const ilvl = Math.floor(clampNum(raw.ilvl, 1, 2000, 1));
  const color = typeof raw.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(raw.color) ? raw.color : '#7fe0ff';
  const mods: any[] = [];
  if (Array.isArray(raw.mods)) {
    for (let i = 0; i < Math.min(8, raw.mods.length); i++) {
      const m = raw.mods[i];
      if (Array.isArray(m) && typeof m[0] === 'string' && Number.isFinite(Number(m[1]))) {
        mods.push([sanitizeText(m[0], 32), Math.round(clampNum(m[1], -500, 2000, 0) * 100) / 100, sanitizeText(m[2] || '', 48)]);
      }
    }
  }
  const out: Record<string, any> = { id, name, rar, ilvl, color, mods };
  if (typeof raw.uniqueEffect === 'string' && BASE_ID_REGEX.test(raw.uniqueEffect)) out.uniqueEffect = raw.uniqueEffect;
  if (raw.radius === 'small' || raw.radius === 'medium' || raw.radius === 'large') out.radius = raw.radius;
  if (typeof raw.uniqueDesc === 'string') out.uniqueDesc = sanitizeText(raw.uniqueDesc, 180);
  return out;
}

function validateNetGem(raw: any): Record<string, any> | null {
  if (!raw || typeof raw !== 'object') return null;
  const gemId = typeof raw.gemId === 'string' && BASE_ID_REGEX.test(raw.gemId) ? raw.gemId : '';
  if (!gemId) return null;
  const uid = sanitizeText(raw.uid, 48) || `gm_${Date.now().toString(36)}`;
  const rank = Math.floor(clampNum(raw.rank, 1, 10, 1));
  const stars = Math.floor(clampNum(raw.stars, 1, 5, 1));
  const investedGp = Math.floor(clampNum(raw.investedGp, 0, 100_000, 0));
  return { uid, gemId, rank, stars, investedGp };
}

function validateNetSetPiece(raw: any): Record<string, any> | null {
  if (!raw || typeof raw !== 'object') return null;
  const base = typeof raw.base === 'string' && BASE_ID_REGEX.test(raw.base) ? raw.base : 'armor';
  const setId = typeof raw.setId === 'string' && BASE_ID_REGEX.test(raw.setId) ? raw.setId : '';
  if (!setId) return null;
  const out = validateNetItem({ ...raw, base, setId }) || {
    id: sanitizeText(raw.id, 48) || `sp_${Date.now().toString(36)}`,
    name: sanitizeText(raw.name, 56) || 'Set Piece',
    base,
    rar: 3,
    ilvl: Math.floor(clampNum(raw.ilvl, 1, 2000, 80)),
    setId
  };
  out.setId = setId;
  if (typeof raw.slot === 'string' && BASE_ID_REGEX.test(raw.slot)) out.slot = raw.slot;
  if (typeof raw.setName === 'string') out.setName = sanitizeText(raw.setName, 48);
  return out;
}

function sanitizeOffer(raw: any): TradeOfferPayload {
  const gold = Math.floor(clampNum(raw?.gold, 0, MAX_TRADE_GOLD, 0));
  const brandFlux = Math.floor(clampNum(raw?.brandFlux, 0, 50_000, 0));
  const items: any[] = [];
  if (Array.isArray(raw?.items)) {
    for (let i = 0; i < Math.min(8, raw.items.length); i++) {
      const clean = validateNetItem(raw.items[i]);
      if (clean) items.push(clean);
    }
  }
  const brands: any[] = [];
  if (Array.isArray(raw?.brands)) {
    for (let i = 0; i < Math.min(8, raw.brands.length); i++) {
      const clean = validateNetBrand(raw.brands[i]);
      if (clean) brands.push(clean);
    }
  }
  const jewels: any[] = [];
  if (Array.isArray(raw?.jewels)) {
    for (let i = 0; i < Math.min(8, raw.jewels.length); i++) {
      const clean = validateNetJewel(raw.jewels[i]);
      if (clean) jewels.push(clean);
    }
  }
  const gems: any[] = [];
  if (Array.isArray(raw?.gems)) {
    for (let i = 0; i < Math.min(8, raw.gems.length); i++) {
      const clean = validateNetGem(raw.gems[i]);
      if (clean) gems.push(clean);
    }
  }
  const setPieces: any[] = [];
  if (Array.isArray(raw?.setPieces)) {
    for (let i = 0; i < Math.min(8, raw.setPieces.length); i++) {
      const clean = validateNetSetPiece(raw.setPieces[i]);
      if (clean) setPieces.push(clean);
    }
  }
  return { gold, brandFlux, items, brands, jewels, gems, setPieces };
}

interface CachedZoneEnemies {
  hostId: string;
  seq: number;
  kills: number;
  need: number;
  door: boolean;
  roomCleared: boolean;
  enemies: Map<string, NetEnemyState>;
}

interface InternalRoomState extends RoomStateSnapshot {
  createdAt: number;
  hostName: string;
  creatorIp: string;
}

export class AuthoritativePartyHub {
  private rooms = new Map<string, InternalRoomState>();
  private socketsByRoom = new Map<string, Map<string, PeerSocketLike>>();
  private dropItemsByRoom = new Map<string, Map<string, Record<string, any>>>();
  private trades = new Map<string, TradeSessionState>();
  private seenEventsByRoom = new Map<string, Set<string>>();
  private killedByRoom = new Map<string, Set<string>>();
  private zoneEnemiesByRoom = new Map<string, Map<string, CachedZoneEnemies>>();
  private peerSyncedEnemyZone = new Map<string, string>();
  private playerDeltaSeq = new Map<string, number>();
  private outgoingQueues = new Map<string, { peer: PeerSocketLike; msgs: ServerNetMessage[] }>();
  private batchTimer: ReturnType<typeof setInterval> | null = null;
  private serverEventSeq = 0;
  private readonly maxPartySize = 4;

  constructor(enableBatchTimer = true) {
    if (enableBatchTimer) {
      this.batchTimer = setInterval(() => {
        this.flushOutgoing();
      }, SERVER_BATCH_INTERVAL_MS);
      this.batchTimer.unref();
    }
  }

  public dispose(): void {
    this.flushOutgoing();
    if (this.batchTimer !== null) {
      clearInterval(this.batchTimer);
      this.batchTimer = null;
    }
    this.outgoingQueues.clear();
  }

  public flushOutgoing(): void {
    if (this.outgoingQueues.size === 0) return;
    this.outgoingQueues.forEach((entry, peerId) => {
      this.outgoingQueues.delete(peerId);
      if (!entry.msgs.length) return;
      try {
        if (entry.msgs.length === 1) {
          entry.peer.send(JSON.stringify(entry.msgs[0]));
        } else {
          entry.peer.send(JSON.stringify({ type: 'batch', msgs: entry.msgs } as ServerNetMessage));
        }
      } catch {
        /* ignore closed socket */
      }
    });
  }

  private flushPeerQueue(peerId: string): void {
    const entry = this.outgoingQueues.get(peerId);
    if (!entry) return;
    this.outgoingQueues.delete(peerId);
    if (!entry.msgs.length) return;
    try {
      if (entry.msgs.length === 1) {
        entry.peer.send(JSON.stringify(entry.msgs[0]));
      } else {
        entry.peer.send(JSON.stringify({ type: 'batch', msgs: entry.msgs } as ServerNetMessage));
      }
    } catch {
      /* ignore closed socket */
    }
  }

  private enqueueTo(peer: PeerSocketLike, msg: ServerNetMessage): void {
    let entry = this.outgoingQueues.get(peer.id);
    if (!entry) {
      entry = { peer, msgs: [] };
      this.outgoingQueues.set(peer.id, entry);
    }
    entry.msgs.push(msg);
    if (entry.msgs.length >= 64) {
      this.flushPeerQueue(peer.id);
    }
  }

  private nextServerEventId(prefix: string, senderId?: string): string {
    this.serverEventSeq = (this.serverEventSeq + 1) % 1_000_000_000;
    const tag = senderId ? senderId.slice(0, 6) : 'srv';
    return `${prefix}:${tag}:${this.serverEventSeq.toString(36)}`;
  }

  private isDuplicateRoomEvent(roomId: string, eventId: string | undefined): boolean {
    if (!eventId) return false;
    let set = this.seenEventsByRoom.get(roomId);
    if (!set) {
      set = new Set<string>();
      this.seenEventsByRoom.set(roomId, set);
    }
    if (set.has(eventId)) return true;
    set.add(eventId);
    if (set.size > 1000) {
      const first = set.values().next().value;
      if (first) set.delete(first);
    }
    return false;
  }

  private markEnemyKilledOnce(roomId: string, zoneId: string, enemyId: string): boolean {
    const key = `${zoneId}:${enemyId}`;
    let set = this.killedByRoom.get(roomId);
    if (!set) {
      set = new Set<string>();
      this.killedByRoom.set(roomId, set);
    }
    if (set.has(key)) return false;
    set.add(key);
    if (set.size > 600) {
      const first = set.values().next().value;
      if (first) set.delete(first);
    }
    return true;
  }

  private getOrCreateZoneCache(roomId: string, zoneId: string, hostId: string): CachedZoneEnemies {
    let byZone = this.zoneEnemiesByRoom.get(roomId);
    if (!byZone) {
      byZone = new Map<string, CachedZoneEnemies>();
      this.zoneEnemiesByRoom.set(roomId, byZone);
    }
    let cache = byZone.get(zoneId);
    if (!cache) {
      cache = {
        hostId,
        seq: 0,
        kills: 0,
        need: 12,
        door: false,
        roomCleared: false,
        enemies: new Map<string, NetEnemyState>()
      };
      byZone.set(zoneId, cache);
    }
    return cache;
  }

  private sendFullCachedZoneEnemies(peer: PeerSocketLike, roomId: string, zoneId: string): boolean {
    const cache = this.zoneEnemiesByRoom.get(roomId)?.get(zoneId);
    if (!cache) return false;
    this.sendTo(peer, {
      type: 'enemies:sync_broadcast',
      hostId: cache.hostId,
      zoneId,
      seq: cache.seq,
      full: true,
      kills: cache.kills,
      need: cache.need,
      door: cache.door,
      roomCleared: cache.roomCleared,
      enemies: Array.from(cache.enemies.values()),
      serverAt: Date.now()
    });
    this.peerSyncedEnemyZone.set(peer.id, zoneId);
    return true;
  }

  private generateRoomCode(): string {
    for (let attempt = 0; attempt < 20; attempt++) {
      const bytes = crypto.randomBytes(6);
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
      }
      if (!this.rooms.has(code)) return code;
    }
    return 'GG' + Date.now().toString(36).toUpperCase().slice(-4);
  }

  private recomputeMeta(room: RoomStateSnapshot): { playerCount: number; minPlayerLvl: number; combinedRarity: number } {
    const list = Object.values(room.players);
    const playerCount = list.length;
    if (playerCount === 0) {
      room.playerCount = 0;
      room.minPlayerLvl = 1;
      room.combinedRarity = 0;
      return { playerCount: 0, minPlayerLvl: 1, combinedRarity: 0 };
    }
    let minLvl = 999;
    let totalRarity = 0;
    list.forEach((p) => {
      if ((p.lvl || 1) < minLvl) minLvl = p.lvl || 1;
      totalRarity += Math.max(0, Math.round(p.rarityLuck || 0));
    });
    room.playerCount = playerCount;
    room.minPlayerLvl = minLvl === 999 ? 1 : minLvl;
    room.combinedRarity = totalRarity;
    return { playerCount, minPlayerLvl: room.minPlayerLvl, combinedRarity: totalRarity };
  }

  public listPublicRooms(): RoomSummary[] {
    const out: RoomSummary[] = [];
    this.rooms.forEach((r) => {
      if (!r.isPublic) return;
      const meta = this.recomputeMeta(r);
      if (meta.playerCount <= 0) return;
      out.push({
        roomId: r.roomId,
        name: r.name,
        hostName: r.hostName,
        zoneId: r.zoneId,
        areaLvl: r.areaLvl,
        playerCount: meta.playerCount,
        maxPlayers: this.maxPartySize,
        minPlayerLvl: meta.minPlayerLvl,
        combinedRarity: meta.combinedRarity,
        isPublic: r.isPublic,
        createdAt: r.createdAt,
        protocolVersion: COOP_PROTOCOL_VERSION
      });
    });
    return out.sort((a, b) => b.createdAt - a.createdAt).slice(0, 40);
  }

  public handleMessage(peer: PeerSocketLike, msg: ClientNetMessage): void {
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

    if (msg.type === 'batch' && Array.isArray(msg.msgs)) {
      const list = msg.msgs.slice(0, 24);
      for (let i = 0; i < list.length; i++) {
        const sub = list[i];
        if (!sub || typeof sub !== 'object' || typeof sub.type !== 'string' || sub.type === 'batch') continue;
        this.handleMessage(peer, sub);
      }
      return;
    }

    if (msg.type === 'room:list') {
      this.sendTo(peer, {
        type: 'room:list_res',
        rooms: this.listPublicRooms(),
        protocolVersion: COOP_PROTOCOL_VERSION,
        appVersion: APP_VERSION
      });
      return;
    }

    if (msg.type === 'room:create') {
      const clientProto = typeof msg.protocolVersion === 'string' && msg.protocolVersion.trim() ? msg.protocolVersion.trim() : '0.9.0';
      const compat = checkSemVerCompat(clientProto, COOP_PROTOCOL_VERSION, 'Co-op protocol');
      if (!compat.compatible) {
        this.sendTo(peer, { type: 'error', code: 'PROTOCOL_MISMATCH', message: compat.message });
        return;
      }
      if (peer.roomId) this.removePlayer(peer.roomId, peer.id);
      if (this.rooms.size >= MAX_ACTIVE_ROOMS) {
        this.sendTo(peer, { type: 'error', code: 'ROOM_LIMIT', message: 'Server room capacity reached (100 active parties). Try joining an open party.' });
        return;
      }
      const creatorIp = peer.ip || 'unknown';
      if (creatorIp !== 'unknown') {
        let ipRooms = 0;
        this.rooms.forEach((r) => {
          if (r.creatorIp === creatorIp) ipRooms++;
        });
        if (ipRooms >= MAX_ROOMS_PER_IP) {
          this.sendTo(peer, { type: 'error', code: 'ROOM_LIMIT', message: 'Room limit reached for your connection (max 4 active parties).' });
          return;
        }
      }
      const code = this.generateRoomCode();
      const safeName = sanitizeText(msg.roomName, 36) || `${sanitizeText(msg.player?.name, 20) || 'Gleaner'}'s Party`;
      const hostName = sanitizeText(msg.player?.name, 24) || 'Gleaner';
      const cleanZoneSeeds: Record<string, number> = Object.create(null);
      if (msg.zoneSeeds && typeof msg.zoneSeeds === 'object' && !Array.isArray(msg.zoneSeeds)) {
        Object.keys(msg.zoneSeeds)
          .slice(0, 128)
          .forEach((zk) => {
            const cz = sanitizeText(zk, 64);
            const zv = Number(msg.zoneSeeds?.[zk]);
            if (isSafeKey(cz) && Number.isFinite(zv) && zv > 0) cleanZoneSeeds[cz] = Math.floor(clampNum(zv, 1, 2_000_000_000, 1));
          });
      }
      const room: InternalRoomState = {
        roomId: code,
        name: safeName,
        isPublic: Boolean(msg.isPublic),
        seed: crypto.randomInt(1, 1_000_000_000),
        zoneSeeds: cleanZoneSeeds,
        leaderId: peer.id,
        zoneId: sanitizeText(msg.zoneId, 64) || 'hub',
        areaLvl: Math.floor(clampNum(msg.areaLvl, 1, 120, 1)),
        prestigeLvl: Math.floor(clampNum(msg.player?.prestige, 0, 9999, 0)),
        players: {},
        groundDrops: {},
        astrolabePortals: {},
        astrolabeChart: sanitizeAstrolabeChart(msg.astrolabeChart),
        astrolabeChartHostId: peer.id,
        playerCount: 0,
        minPlayerLvl: 1,
        combinedRarity: 0,
        tick: 0,
        createdAt: Date.now(),
        hostName,
        creatorIp
      };
      this.rooms.set(code, room);
      this.socketsByRoom.set(code, new Map());
      this.dropItemsByRoom.set(code, new Map());
      this.joinRoomInternal(peer, code, msg.player, msg.eventId);
      return;
    }

    if (msg.type === 'room:join') {
      const clientProto = typeof msg.protocolVersion === 'string' && msg.protocolVersion.trim() ? msg.protocolVersion.trim() : '0.9.0';
      const compat = checkSemVerCompat(clientProto, COOP_PROTOCOL_VERSION, 'Co-op protocol');
      if (!compat.compatible) {
        this.sendTo(peer, { type: 'error', code: 'PROTOCOL_MISMATCH', message: compat.message });
        return;
      }
      const code = sanitizeRoomCode(msg.roomId);
      if (!code || !this.rooms.has(code)) {
        this.sendTo(peer, { type: 'error', code: 'ROOM_NOT_FOUND', message: `No active game found for code "${code || '?'}".` });
        return;
      }
      if (peer.roomId && peer.roomId !== code) this.removePlayer(peer.roomId, peer.id);
      this.joinRoomInternal(peer, code, msg.player, msg.eventId);
      return;
    }

    if (msg.type === 'room:leave') {
      if (peer.roomId) this.removePlayer(peer.roomId, peer.id, msg.eventId);
      return;
    }

    const roomId = peer.roomId;
    if (!roomId) return;
    const room = this.rooms.get(roomId);
    if (!room) return;
    const sender = room.players[peer.id];
    if (!sender) return;

    if (msg.type === 'zone:seed_set') {
      const cz = sanitizeText(msg.zoneId, 64);
      const zv = Math.floor(clampNum(msg.seed, 1, 2_000_000_000, 1));
      if (!isSafeKey(cz)) return;
      const zoneSeeds: Record<string, number> = room.zoneSeeds ?? Object.create(null);
      room.zoneSeeds = zoneSeeds;
      const alreadySet = typeof zoneSeeds[cz] === 'number' && zoneSeeds[cz] > 0;
      if (alreadySet && sender.playerId !== room.leaderId) {
        // Send canonical seed back to sender so everyone shares identical map layout
        this.sendTo(peer, { type: 'zone:seed_sync', zoneSeeds: { [cz]: zoneSeeds[cz] } });
        return;
      }
      if (Object.keys(zoneSeeds).length > 160) {
        const firstK = Object.keys(zoneSeeds)[0];
        if (firstK) delete zoneSeeds[firstK];
      }
      zoneSeeds[cz] = zv;
      this.broadcast(roomId, { type: 'zone:seed_sync', zoneSeeds: { [cz]: zv } }, sender.playerId);
      return;
    }

    if (msg.type === 'player:move') {
      const prevLvl = sender.lvl;
      const prevRarity = sender.rarityLuck;
      const prevZone = sender.zoneId;
      const sameZoneDelta: Extract<ServerNetMessage, { type: 'player:delta' }> = {
        type: 'player:delta',
        playerId: sender.playerId
      };
      const crossZoneDelta: Extract<ServerNetMessage, { type: 'player:delta' }> = {
        type: 'player:delta',
        playerId: sender.playerId
      };
      let hasSameZoneChange = false;
      let hasCrossZoneChange = false;

      if (msg.x !== undefined) {
        const nx = Math.round(clampNum(msg.x, -200, 24000, sender.x));
        if (nx !== sender.x) {
          sender.x = nx;
          sameZoneDelta.x = nx;
          hasSameZoneChange = true;
        }
      }
      if (msg.y !== undefined) {
        const ny = Math.round(clampNum(msg.y, -200, 3000, sender.y));
        if (ny !== sender.y) {
          sender.y = ny;
          sameZoneDelta.y = ny;
          hasSameZoneChange = true;
        }
      }
      if (msg.vx !== undefined) {
        const nvx = Math.round(clampNum(msg.vx, -1200, 1200, 0));
        if (nvx !== sender.vx) {
          sender.vx = nvx;
          sameZoneDelta.vx = nvx;
          hasSameZoneChange = true;
        }
      }
      if (msg.vy !== undefined) {
        const nvy = Math.round(clampNum(msg.vy, -1200, 1200, 0));
        if (nvy !== sender.vy) {
          sender.vy = nvy;
          sameZoneDelta.vy = nvy;
          hasSameZoneChange = true;
        }
      }
      if (msg.face !== undefined) {
        const nf: -1 | 1 = msg.face === -1 ? -1 : 1;
        if (nf !== sender.face) {
          sender.face = nf;
          sameZoneDelta.face = nf;
          hasSameZoneChange = true;
        }
      }
      if (msg.aimAngle !== undefined) {
        const na = Math.round(clampNum(msg.aimAngle, -Math.PI * 2, Math.PI * 2, sender.face > 0 ? 0 : Math.PI) * 100) / 100;
        if (na !== sender.aimAngle) {
          sender.aimAngle = na;
          sameZoneDelta.aimAngle = na;
          hasSameZoneChange = true;
        }
      }
      if (msg.onGround !== undefined) {
        const nog = msg.onGround !== false;
        if (nog !== sender.onGround) {
          sender.onGround = nog;
          sameZoneDelta.onGround = nog;
          hasSameZoneChange = true;
        }
      }
      if (msg.roll !== undefined) {
        const nr = Math.round(clampNum(msg.roll, 0, 2, 0) * 100) / 100;
        if (nr !== (sender.roll || 0)) {
          sender.roll = nr;
          sameZoneDelta.roll = nr;
          hasSameZoneChange = true;
        }
      }
      if (msg.swing !== undefined) {
        const ns = Math.round(clampNum(msg.swing, 0, 2, 0) * 100) / 100;
        if (ns !== (sender.swing || 0)) {
          sender.swing = ns;
          sameZoneDelta.swing = ns;
          hasSameZoneChange = true;
        }
      }
      if (msg.hp !== undefined) {
        const nhp = Math.round(clampNum(msg.hp, 0, 1_000_000, sender.hp));
        if (nhp !== sender.hp) {
          sender.hp = nhp;
          sameZoneDelta.hp = nhp;
          crossZoneDelta.hp = nhp;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.maxHp !== undefined) {
        const nmax = Math.round(clampNum(msg.maxHp, 1, 1_000_000, sender.maxHp));
        if (nmax !== sender.maxHp) {
          sender.maxHp = nmax;
          sameZoneDelta.maxHp = nmax;
          crossZoneDelta.maxHp = nmax;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.es !== undefined) {
        const nes = Math.round(clampNum(msg.es, 0, 1_000_000, 0));
        if (nes !== (sender.es || 0)) {
          sender.es = nes;
          sameZoneDelta.es = nes;
          hasSameZoneChange = true;
        }
      }
      if (msg.maxEs !== undefined) {
        const nmes = Math.round(clampNum(msg.maxEs, 0, 1_000_000, 0));
        if (nmes !== (sender.maxEs || 0)) {
          sender.maxEs = nmes;
          sameZoneDelta.maxEs = nmes;
          hasSameZoneChange = true;
        }
      }
      if (msg.spectral !== undefined) {
        const nsp = Boolean(msg.spectral);
        if (nsp !== Boolean(sender.spectral)) {
          sender.spectral = nsp;
          sameZoneDelta.spectral = nsp;
          crossZoneDelta.spectral = nsp;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.downed !== undefined) {
        const ndn = Boolean(msg.downed);
        if (ndn !== Boolean(sender.downed)) {
          sender.downed = ndn;
          sameZoneDelta.downed = ndn;
          crossZoneDelta.downed = ndn;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (Array.isArray(msg.activeAuras)) {
        const cleanAuras = Array.from(
          new Set(msg.activeAuras.slice(0, 16).map((a) => sanitizeText(a, 32)).filter(Boolean))
        ).sort();
        const prevKey = (sender.activeAuras || []).join(',');
        const nextKey = cleanAuras.join(',');
        if (nextKey !== prevKey) {
          sender.activeAuras = cleanAuras;
          sameZoneDelta.activeAuras = cleanAuras;
          crossZoneDelta.activeAuras = cleanAuras;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.auraEffPct !== undefined) {
        const nae = Math.round(clampNum(msg.auraEffPct, 0, 500, 0));
        if (nae !== (sender.auraEffPct || 0)) {
          sender.auraEffPct = nae;
          sameZoneDelta.auraEffPct = nae;
          crossZoneDelta.auraEffPct = nae;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }

      // Sparse minion updates: full spawn list, per-minion position/hp deltas, or removals
      if (Array.isArray(msg.minions)) {
        const cleanMinions: NetMinionState[] = msg.minions.slice(0, 12).map((m) => ({
          id: sanitizeText(m?.id, 32) || 'm',
          archId: sanitizeText(m?.archId, 28) || 'skel_vanguard',
          x: Math.round(clampNum(m?.x, -200, 24000, sender.x)),
          y: Math.round(clampNum(m?.y, -200, 3000, sender.y)),
          face: (m?.face === -1 ? -1 : 1) as -1 | 1,
          hp: Math.round(clampNum(m?.hp, 0, 1_000_000, 10)),
          maxHp: Math.round(clampNum(m?.maxHp, 1, 1_000_000, 10)),
          seed: clampNum(m?.seed, 0, 1000, 0)
        }));
        // If minionDeltas or minionsRemoved also exist, treat msg.minions as spawned additions; otherwise full replace
        if (Array.isArray(msg.minionDeltas) || Array.isArray(msg.minionsRemoved)) {
          const cur = Array.isArray(sender.minions) ? [...sender.minions] : [];
          cleanMinions.forEach((cm) => {
            const idx = cur.findIndex((em) => em.id === cm.id);
            if (idx >= 0) cur[idx] = cm;
            else if (cur.length < 12) cur.push(cm);
          });
          sender.minions = cur;
        } else {
          sender.minions = cleanMinions;
        }
        sameZoneDelta.minions = cleanMinions;
        hasSameZoneChange = true;
      }
      if (Array.isArray(msg.minionDeltas) && msg.minionDeltas.length > 0) {
        const cur = Array.isArray(sender.minions) ? sender.minions : [];
        const safeDeltas: NetMinionDelta[] = [];
        for (const md of msg.minionDeltas.slice(0, 12)) {
          const id = sanitizeText(md?.id, 32);
          if (!id) continue;
          const existing = cur.find((m) => m.id === id);
          const outD: NetMinionDelta = { id };
          let anyField = false;
          if (md.x !== undefined) {
            outD.x = Math.round(clampNum(md.x, -200, 24000, existing?.x ?? sender.x));
            if (existing) existing.x = outD.x;
            anyField = true;
          }
          if (md.y !== undefined) {
            outD.y = Math.round(clampNum(md.y, -200, 3000, existing?.y ?? sender.y));
            if (existing) existing.y = outD.y;
            anyField = true;
          }
          if (md.face !== undefined) {
            outD.face = (md.face === -1 ? -1 : 1) as -1 | 1;
            if (existing) existing.face = outD.face;
            anyField = true;
          }
          if (md.hp !== undefined) {
            outD.hp = Math.round(clampNum(md.hp, 0, 1_000_000, existing?.hp ?? 10));
            if (existing) existing.hp = outD.hp;
            anyField = true;
          }
          if (md.maxHp !== undefined) {
            outD.maxHp = Math.round(clampNum(md.maxHp, 1, 1_000_000, existing?.maxHp ?? 10));
            if (existing) existing.maxHp = outD.maxHp;
            anyField = true;
          }
          if (anyField) safeDeltas.push(outD);
        }
        if (safeDeltas.length > 0) {
          sameZoneDelta.minionDeltas = safeDeltas;
          hasSameZoneChange = true;
        }
      }
      if (Array.isArray(msg.minionsRemoved) && msg.minionsRemoved.length > 0) {
        const remSet = new Set(msg.minionsRemoved.slice(0, 16).map((s) => sanitizeText(s, 32)).filter(Boolean));
        if (remSet.size > 0) {
          sender.minions = (sender.minions || []).filter((m) => !remSet.has(m.id));
          sameZoneDelta.minionsRemoved = Array.from(remSet);
          hasSameZoneChange = true;
        }
      }

      if (msg.zoneId !== undefined) {
        const nz = sanitizeText(msg.zoneId, 64) || sender.zoneId;
        if (nz !== sender.zoneId) {
          sender.zoneId = nz;
          sameZoneDelta.zoneId = nz;
          crossZoneDelta.zoneId = nz;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.lvl !== undefined) {
        const nlvl = Math.floor(clampNum(msg.lvl, 1, 100, sender.lvl));
        if (nlvl !== sender.lvl) {
          sender.lvl = nlvl;
          sameZoneDelta.lvl = nlvl;
          crossZoneDelta.lvl = nlvl;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.prestige !== undefined) {
        const npr = Math.floor(clampNum(msg.prestige, 0, 99999, sender.prestige));
        if (npr !== sender.prestige) {
          sender.prestige = npr;
          sameZoneDelta.prestige = npr;
          crossZoneDelta.prestige = npr;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }
      if (msg.rarityLuck !== undefined) {
        const nrl = Math.floor(clampNum(msg.rarityLuck, 0, 10000, sender.rarityLuck));
        if (nrl !== sender.rarityLuck) {
          sender.rarityLuck = nrl;
          sameZoneDelta.rarityLuck = nrl;
          crossZoneDelta.rarityLuck = nrl;
          hasSameZoneChange = true;
          hasCrossZoneChange = true;
        }
      }

      const zoneChanged = prevZone !== sender.zoneId;
      sender.updatedAt = Date.now();
      if (sender.playerId === room.leaderId) {
        room.zoneId = sender.zoneId;
      }

      const nextPSeq = (this.playerDeltaSeq.get(sender.playerId) || 0) + 1;
      this.playerDeltaSeq.set(sender.playerId, nextPSeq);
      sameZoneDelta.seq = nextPSeq;
      crossZoneDelta.seq = nextPSeq;

      const peers = this.socketsByRoom.get(roomId);
      if (peers && (hasSameZoneChange || hasCrossZoneChange || zoneChanged)) {
        if (zoneChanged) {
          this.peerSyncedEnemyZone.delete(sender.playerId);
          // Entering a zone: give peers in destination zone a full dynamic state snapshot of sender,
          // and hydrate sender with cached dynamic state of peers already in that zone!
          const fullEnterDelta: Extract<ServerNetMessage, { type: 'player:delta' }> = {
            type: 'player:delta',
            playerId: sender.playerId,
            seq: nextPSeq,
            x: sender.x,
            y: sender.y,
            vx: sender.vx,
            vy: sender.vy,
            face: sender.face,
            aimAngle: sender.aimAngle,
            onGround: sender.onGround,
            roll: sender.roll,
            swing: sender.swing,
            hp: sender.hp,
            maxHp: sender.maxHp,
            es: sender.es,
            maxEs: sender.maxEs,
            spectral: sender.spectral,
            downed: sender.downed,
            activeAuras: sender.activeAuras || [],
            auraEffPct: sender.auraEffPct || 0,
            minions: sender.minions || [],
            zoneId: sender.zoneId,
            lvl: sender.lvl,
            prestige: sender.prestige,
            rarityLuck: sender.rarityLuck
          };
          const fullEnterRaw = JSON.stringify(fullEnterDelta);
          const crossRaw = JSON.stringify(crossZoneDelta);
          let hasPeerInDestZone = false;
          peers.forEach((p, id) => {
            if (id === sender.playerId) return;
            const other = room.players[id];
            if (!other) return;
            if (other.zoneId === sender.zoneId) {
              hasPeerInDestZone = true;
              try {
                p.send(fullEnterRaw);
              } catch {
                /* ignore */
              }
              // Hydrate the entering player with this peer's cached position, auras & summons in the destination zone
              this.sendTo(peer, {
                type: 'player:delta',
                playerId: other.playerId,
                seq: this.playerDeltaSeq.get(other.playerId) || 1,
                x: other.x,
                y: other.y,
                vx: other.vx,
                vy: other.vy,
                face: other.face,
                aimAngle: other.aimAngle,
                onGround: other.onGround,
                roll: other.roll,
                swing: other.swing,
                hp: other.hp,
                maxHp: other.maxHp,
                es: other.es,
                maxEs: other.maxEs,
                spectral: other.spectral,
                downed: other.downed,
                activeAuras: other.activeAuras || [],
                auraEffPct: other.auraEffPct || 0,
                minions: other.minions || [],
                zoneId: other.zoneId
              });
            } else {
              try {
                p.send(crossRaw);
              } catch {
                /* ignore */
              }
            }
          });
          // Hydrate entering player with compact ground drops already on the floor in destination zone
          Object.values(room.groundDrops).forEach((gd) => {
            if (gd && gd.zoneId === sender.zoneId) {
              this.sendTo(peer, {
                type: 'drop:spawned',
                eventId: `dr_sync_${gd.dropId}`,
                drop: gd
              });
            }
          });
          // Send complete initial enemy snapshot (with full static metadata) BEFORE any delta updates begin
          if (hasPeerInDestZone && sender.zoneId !== 'hub' && sender.zoneId !== 'endgame_hub') {
            if (!this.sendFullCachedZoneEnemies(peer, roomId, sender.zoneId)) {
              this.broadcastZone(
                roomId,
                sender.zoneId,
                { type: 'enemies:request_broadcast', requesterId: sender.playerId, zoneId: sender.zoneId },
                sender.playerId
              );
            }
          }
          // Prune ground drops & stale enemy cache if nobody remains in the zone sender just left (including hub!)
          this.pruneEmptyZoneState(roomId, prevZone);
        } else {
          peers.forEach((p, id) => {
            if (id === sender.playerId) return;
            const other = room.players[id];
            if (!other) return;
            if (other.zoneId === sender.zoneId) {
              if (hasSameZoneChange) this.enqueueTo(p, sameZoneDelta);
            } else if (hasCrossZoneChange) {
              this.enqueueTo(p, crossZoneDelta);
            }
          });
        }
      }

      if (prevLvl !== sender.lvl || prevRarity !== sender.rarityLuck) {
        const meta = this.recomputeMeta(room);
        this.broadcast(roomId, { type: 'room:meta', ...meta, leaderId: room.leaderId });
      }
      return;
    }

    if (msg.type === 'combat:action' && msg.action && typeof msg.action === 'object') {
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('act', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const a = msg.action;
      const kind = a.kind === 'melee' || a.kind === 'shoot' || a.kind === 'skill' ? a.kind : 'melee';
      const targetZone = sanitizeText(a.zoneId, 64) || sender.zoneId;
      this.broadcastZoneQueued(
        roomId,
        targetZone,
        {
          type: 'combat:action_broadcast',
          eventId: evId,
          playerId: sender.playerId,
          action: {
            kind,
            zoneId: targetZone,
            x: Math.round(clampNum(a.x, -200, 24000, sender.x)),
            y: Math.round(clampNum(a.y, -200, 3000, sender.y)),
            ang: Math.round(clampNum(a.ang, -Math.PI * 2, Math.PI * 2, 0) * 100) / 100,
            color: sanitizeText(a.color, 24) || undefined,
            weapon: sanitizeText(a.weapon, 32) || undefined,
            skillId: sanitizeText(a.skillId, 40) || undefined,
            reach: a.reach !== undefined ? Math.round(clampNum(a.reach, 8, 220, 24)) : undefined,
            twoHand: a.twoHand ? true : undefined,
            magic: a.magic ? true : undefined,
            wave: a.wave ? true : undefined,
            smallMagic: a.smallMagic ? true : undefined,
            sceptreMark: a.sceptreMark ? true : undefined,
            count: a.count && a.count > 1 ? Math.floor(clampNum(a.count, 1, 12, 1)) : undefined,
            spread: a.spread !== undefined ? Math.round(clampNum(a.spread, 0, 2, 0.14) * 100) / 100 : undefined,
            spd: a.spd !== undefined ? Math.round(clampNum(a.spd, 60, 750, 320)) : undefined,
            aoe: a.aoe !== undefined && a.aoe !== 1 ? Math.round(clampNum(a.aoe, 0.35, 3.5, 1) * 100) / 100 : undefined
          }
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'combat:hit') {
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('hit', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const dmg = Math.max(1, Math.round(clampNum(msg.dmg, 0, 1e14, 0)));
      const enemyId = sanitizeText(msg.enemyId, 40);
      if (!enemyId || !msg.dmg || msg.dmg <= 0) return;
      const targetZone = sanitizeText(msg.zoneId, 64) || sender.zoneId;
      // Ignore hits targeting already-confirmed dead enemies
      if (this.killedByRoom.get(roomId)?.has(`${targetZone}:${enemyId}`)) return;
      this.broadcastZoneQueued(
        roomId,
        targetZone,
        {
          type: 'combat:hit_broadcast',
          eventId: evId,
          playerId: sender.playerId,
          zoneId: targetZone,
          enemyId,
          dmg,
          crit: Boolean(msg.crit),
          color: sanitizeText(msg.color, 24) || undefined,
          status: sanitizeText(msg.status, 24) || undefined
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemies:sync') {
      const targetZone = sanitizeText(msg.zoneId, 64) || sender.zoneId;
      const cache = this.getOrCreateZoneCache(roomId, targetZone, sender.playerId);
      cache.hostId = sender.playerId;
      const killedSet = this.killedByRoom.get(roomId);

      const sanitizeFullEnemy = (e: any): NetEnemyState => ({
        id: sanitizeText(e?.id, 32),
        t: sanitizeText(e?.t, 32) || 'slime',
        name: sanitizeText(e?.name, 48) || 'Foe',
        rar: Math.floor(clampNum(e?.rar, 0, 4, 0)),
        x: Math.round(clampNum(e?.x, -200, 24000, 120)),
        y: Math.round(clampNum(e?.y, -200, 3000, 220)),
        vx: Math.round(clampNum(e?.vx, -1000, 1000, 0)),
        vy: Math.round(clampNum(e?.vy, -1000, 1000, 0)),
        w: Math.round(clampNum(e?.w, 8, 120, 16)),
        h: Math.round(clampNum(e?.h, 8, 140, 20)),
        hp: Math.round(clampNum(e?.hp, 0, 1e15, 1)),
        max: Math.round(clampNum(e?.max, 1, 1e15, 1)),
        face: (e?.face === -1 ? -1 : 1) as -1 | 1,
        col: sanitizeText(e?.col, 24) || undefined,
        elem: sanitizeText(e?.elem, 20) || undefined,
        boss: e?.boss ? true : undefined,
        bossId: sanitizeText(e?.bossId, 40) || undefined,
        sprite: sanitizeText(e?.sprite, 40) || undefined,
        defId: sanitizeText(e?.defId, 40) || undefined,
        role: sanitizeText(e?.role, 24) || undefined,
        projColor: sanitizeText(e?.projColor, 24) || undefined,
        pinnacleId: sanitizeText(e?.pinnacleId, 40) || undefined,
        secretId: sanitizeText(e?.secretId, 40) || undefined,
        essenceBossId: sanitizeText(e?.essenceBossId, 40) || undefined,
        affixes: Array.isArray(e?.affixes) && e.affixes.length ? e.affixes.slice(0, 6).map((x: any) => sanitizeText(x, 24)) : undefined,
        mods: Array.isArray(e?.mods) && e.mods.length ? e.mods.slice(0, 6).map((x: any) => sanitizeText(x, 32)) : undefined,
        st: Array.isArray(e?.st) && e.st.length ? e.st.slice(0, 6).map((x: any) => sanitizeText(x, 16)) : undefined,
        spiritShield: e?.spiritShield ? true : undefined,
        phaseInvuln: e?.phaseInvuln ? true : undefined,
        isEchoPillar: e?.isEchoPillar ? true : undefined,
        symbolId: sanitizeText(e?.symbolId, 20) || undefined,
        pillarOrder: typeof e?.pillarOrder === 'number' ? Math.floor(clampNum(e.pillarOrder, 0, 12, 0)) : undefined,
        isRaidTether: e?.isRaidTether ? true : undefined,
        isMirrorHusk: e?.isMirrorHusk ? true : undefined
      });

      const outMsg: Extract<ServerNetMessage, { type: 'enemies:sync_broadcast' }> = {
        type: 'enemies:sync_broadcast',
        hostId: sender.playerId,
        zoneId: targetZone
      };
      let hasPayload = false;

      if (msg.kills !== undefined) {
        const kVal = Math.floor(clampNum(msg.kills, 0, 9999, 0));
        cache.kills = Math.max(cache.kills, kVal);
        outMsg.kills = cache.kills;
        hasPayload = true;
      }
      if (msg.need !== undefined) {
        cache.need = Math.floor(clampNum(msg.need, 1, 9999, 1));
        outMsg.need = cache.need;
        hasPayload = true;
      }
      if (msg.door !== undefined) {
        cache.door = Boolean(msg.door);
        outMsg.door = cache.door;
        hasPayload = true;
      }
      if (msg.roomCleared !== undefined) {
        cache.roomCleared = Boolean(msg.roomCleared);
        outMsg.roomCleared = cache.roomCleared;
        hasPayload = true;
      }

      if (msg.full || Array.isArray(msg.enemies)) {
        const safeList = (msg.enemies || [])
          .slice(0, 36)
          .map(sanitizeFullEnemy)
          .filter((e) => e.id && e.hp > 0 && !(killedSet && killedSet.has(`${targetZone}:${e.id}`)));
        cache.enemies.clear();
        safeList.forEach((e) => cache.enemies.set(e.id, e));
        outMsg.full = true;
        outMsg.enemies = safeList;
        hasPayload = true;
      } else {
        if (Array.isArray(msg.spawned) && msg.spawned.length > 0) {
          const sp = msg.spawned
            .slice(0, 36)
            .map(sanitizeFullEnemy)
            .filter((e) => e.id && e.hp > 0 && !(killedSet && killedSet.has(`${targetZone}:${e.id}`)));
          if (sp.length > 0) {
            sp.forEach((e) => cache.enemies.set(e.id, e));
            outMsg.spawned = sp;
            hasPayload = true;
          }
        }
        if (Array.isArray(msg.updated) && msg.updated.length > 0) {
          const up: NetEnemyDelta[] = [];
          for (const d of msg.updated.slice(0, 36)) {
            const id = sanitizeText(d?.id, 32);
            if (!id) continue;
            const cached = cache.enemies.get(id);
            const clean: NetEnemyDelta = { id };
            let anyField = false;
            if (d.x !== undefined) {
              clean.x = Math.round(clampNum(d.x, -200, 24000, cached?.x ?? 120));
              if (cached) cached.x = clean.x;
              anyField = true;
            }
            if (d.y !== undefined) {
              clean.y = Math.round(clampNum(d.y, -200, 3000, cached?.y ?? 220));
              if (cached) cached.y = clean.y;
              anyField = true;
            }
            if (d.vx !== undefined) {
              clean.vx = Math.round(clampNum(d.vx, -1000, 1000, 0));
              if (cached) cached.vx = clean.vx;
              anyField = true;
            }
            if (d.vy !== undefined) {
              clean.vy = Math.round(clampNum(d.vy, -1000, 1000, 0));
              if (cached) cached.vy = clean.vy;
              anyField = true;
            }
            if (d.hp !== undefined) {
              clean.hp = Math.round(clampNum(d.hp, 0, 1e15, 0));
              if (cached) cached.hp = clean.hp;
              anyField = true;
            }
            if (d.max !== undefined) {
              clean.max = Math.round(clampNum(d.max, 1, 1e15, 1));
              if (cached) cached.max = clean.max;
              anyField = true;
            }
            if (d.face !== undefined) {
              clean.face = (d.face === -1 ? -1 : 1) as -1 | 1;
              if (cached) cached.face = clean.face;
              anyField = true;
            }
            if (d.spiritShield !== undefined) {
              clean.spiritShield = Boolean(d.spiritShield);
              if (cached) cached.spiritShield = clean.spiritShield || undefined;
              anyField = true;
            }
            if (d.phaseInvuln !== undefined) {
              clean.phaseInvuln = Boolean(d.phaseInvuln);
              if (cached) cached.phaseInvuln = clean.phaseInvuln || undefined;
              anyField = true;
            }
            if (anyField) up.push(clean);
          }
          if (up.length > 0) {
            outMsg.updated = up;
            hasPayload = true;
          }
        }
        if (Array.isArray(msg.removed) && msg.removed.length > 0) {
          const rem = msg.removed.slice(0, 36).map((s) => sanitizeText(s, 32)).filter(Boolean);
          if (rem.length > 0) {
            rem.forEach((id) => cache.enemies.delete(id));
            outMsg.removed = rem;
            hasPayload = true;
          }
        }
      }

      if (hasPayload) {
        cache.seq += 1;
        outMsg.seq = cache.seq;
        const peers = this.socketsByRoom.get(roomId);
        if (peers) {
          let fullMsg: ServerNetMessage | null = null;
          peers.forEach((p, id) => {
            if (id === sender.playerId) return;
            const pl = room.players[id];
            if (!pl || pl.zoneId !== targetZone) return;
            // Full-before-delta guarantee: any peer who hasn't received the initial full snapshot
            // for this zone gets the complete cached snapshot immediately (unbatched)!
            if (outMsg.full || this.peerSyncedEnemyZone.get(id) !== targetZone) {
              if (fullMsg === null) {
                fullMsg = {
                  type: 'enemies:sync_broadcast',
                  hostId: cache.hostId,
                  zoneId: targetZone,
                  seq: cache.seq,
                  full: true,
                  kills: cache.kills,
                  need: cache.need,
                  door: cache.door,
                  roomCleared: cache.roomCleared,
                  enemies: Array.from(cache.enemies.values())
                };
              }
              this.sendTo(p, fullMsg);
              this.peerSyncedEnemyZone.set(id, targetZone);
            } else {
              this.enqueueTo(p, outMsg);
            }
          });
        }
      }
      return;
    }

    if (msg.type === 'enemies:request') {
      const targetZone = sanitizeText(msg.zoneId, 64) || sender.zoneId;
      // Serve immediately from authoritative server cache if present, AND still notify host if empty
      if (this.sendFullCachedZoneEnemies(peer, roomId, targetZone)) {
        return;
      }
      this.peerSyncedEnemyZone.delete(sender.playerId);
      this.broadcastZone(
        roomId,
        targetZone,
        {
          type: 'enemies:request_broadcast',
          requesterId: sender.playerId,
          zoneId: targetZone
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemy:attack' && msg.attack && typeof msg.attack === 'object') {
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('eatk', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const atk = msg.attack;
      const targetZone = sanitizeText(atk.zoneId, 64) || sender.zoneId;
      this.broadcastZoneQueued(
        roomId,
        targetZone,
        {
          type: 'enemy:attack_broadcast',
          eventId: evId,
          hostId: sender.playerId,
          attack: {
            zoneId: targetZone,
            kind: atk.kind === 'hazard' ? 'hazard' : 'shot',
            x: Math.round(clampNum(atk.x, -200, 24000, 120)),
            y: Math.round(clampNum(atk.y, -200, 3000, 220)),
            vx: atk.vx !== undefined ? Math.round(clampNum(atk.vx, -900, 900, 0)) : undefined,
            vy: atk.vy !== undefined ? Math.round(clampNum(atk.vy, -900, 900, 0)) : undefined,
            r: atk.r !== undefined ? Math.round(clampNum(atk.r, 10, 260, 32)) : undefined,
            label: sanitizeText(atk.label, 32) || undefined,
            dmg: Math.round(clampNum(atk.dmg, 1, 10_000_000, 10)),
            col: sanitizeText(atk.col, 24) || undefined,
            elem: sanitizeText(atk.elem, 20) || 'phys',
            elemRatio: atk.elemRatio !== undefined ? Math.round(clampNum(atk.elemRatio, 0, 1, 0) * 100) / 100 : undefined,
            t: atk.t !== undefined ? Math.round(clampNum(atk.t, 0.1, 4, 0.8) * 100) / 100 : undefined
          }
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemy:killed' && msg.kill && typeof msg.kill === 'object') {
      const kl = msg.kill;
      const eid = sanitizeText(kl.enemyId, 40);
      if (!eid) return;
      const targetZone = sanitizeText(kl.zoneId, 64) || sender.zoneId;
      const evId = sanitizeText(msg.eventId, 48) || `ek_${targetZone}_${eid}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      // Guarantee each enemy death broadcasts at most once across the zone!
      if (!this.markEnemyKilledOnce(roomId, targetZone, eid)) return;
      // Remove immediately from cached zone enemy state so joining/reconnecting peers never see a dead ghost
      const cache = this.zoneEnemiesByRoom.get(roomId)?.get(targetZone);
      if (cache) {
        cache.enemies.delete(eid);
        cache.kills = Math.max(cache.kills, Math.floor(clampNum(kl.kills, 0, 9999, 0)));
        if (kl.door) cache.door = true;
      }
      this.broadcastZone(
        roomId,
        targetZone,
        {
          type: 'enemy:killed_broadcast',
          eventId: evId,
          hostId: sender.playerId,
          kill: {
            zoneId: targetZone,
            enemyId: eid,
            x: Math.round(clampNum(kl.x, -200, 24000, 120)),
            y: Math.round(clampNum(kl.y, -200, 3000, 220)),
            boss: Boolean(kl.boss),
            rarity: Math.floor(clampNum(kl.rarity, 0, 4, 0)),
            col: sanitizeText(kl.col, 24) || undefined,
            elem: sanitizeText(kl.elem, 20) || 'phys',
            gold: Math.floor(clampNum(kl.gold, 0, 5_000_000, 0)),
            xp: Math.floor(clampNum(kl.xp, 0, 50_000_000, 0)),
            kills: Math.floor(clampNum(kl.kills, 0, 9999, 0)),
            need: Math.floor(clampNum(kl.need, 1, 9999, 1)),
            door: Boolean(kl.door),
            depth: kl.depth !== undefined ? Math.floor(clampNum(kl.depth, 1, 500, 1)) : undefined,
            isMidBoss: kl.isMidBoss ? true : undefined,
            midBossName: sanitizeText(kl.midBossName, 48) || undefined,
            essenceBossId: sanitizeText(kl.essenceBossId, 48) || undefined,
            essenceReward: kl.essenceReward !== undefined ? Math.floor(clampNum(kl.essenceReward, 0, 500, 0)) : undefined,
            secretBossId: sanitizeText(kl.secretBossId, 48) || undefined,
            pinnacleBossId: sanitizeText(kl.pinnacleBossId, 48) || undefined,
            pinnacleTier: kl.pinnacleTier !== undefined ? Math.floor(clampNum(kl.pinnacleTier, 0, 20, 0)) : undefined,
            reliquaryBossId: sanitizeText(kl.reliquaryBossId, 48) || undefined,
            raidBossId: sanitizeText(kl.raidBossId, 48) || undefined,
            isEndlessWarden: kl.isEndlessWarden ? true : undefined
          }
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'enemy:spirit_break') {
      const eid = sanitizeText(msg.enemyId, 40);
      if (!eid) return;
      const targetZone = sanitizeText(msg.zoneId, 64) || sender.zoneId;
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('sb', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const cache = this.zoneEnemiesByRoom.get(roomId)?.get(targetZone);
      const cached = cache?.enemies.get(eid);
      if (cached) cached.spiritShield = undefined;
      this.broadcastZone(roomId, targetZone, {
        type: 'enemy:spirit_break_broadcast',
        eventId: evId,
        playerId: sender.playerId,
        zoneId: targetZone,
        enemyId: eid
      });
      return;
    }

    if (msg.type === 'coop:revive') {
      const targetId = sanitizeText(msg.targetPlayerId, 48);
      if (!targetId || !room.players[targetId]) return;
      room.players[targetId].downed = false;
      this.broadcast(roomId, {
        type: 'coop:revived',
        eventId: sanitizeText(msg.eventId, 48) || this.nextServerEventId('rev', sender.playerId),
        targetPlayerId: targetId,
        reviverId: sender.playerId,
        reviverName: sender.name
      });
      return;
    }

    if (msg.type === 'coop:party_wipe') {
      const z = sanitizeText(msg.zoneId, 64) || sender.zoneId;
      Object.values(room.players).forEach((pl) => {
        if (pl.zoneId === z) pl.downed = false;
      });
      this.broadcast(roomId, {
        type: 'coop:party_wipe_broadcast',
        eventId: sanitizeText(msg.eventId, 48) || this.nextServerEventId('wipe', sender.playerId),
        zoneId: z,
        triggeredBy: sender.playerId
      });
      return;
    }

    if (msg.type === 'coop:progress' && msg.progress && typeof msg.progress === 'object') {
      const pr = msg.progress;
      this.broadcast(
        roomId,
        {
          type: 'coop:progress_broadcast',
          eventId: sanitizeText(msg.eventId, 48) || this.nextServerEventId('prog', sender.playerId),
          playerId: sender.playerId,
          progress: {
            deep: Math.floor(clampNum(pr.deep, 1, 999, 1)),
            region: sanitizeText(pr.region, 32) || 'sunken',
            storyAct: Math.floor(clampNum(pr.storyAct, 1, 10, 1)),
            best: Math.floor(clampNum(pr.best, 0, 999, 0)),
            overflowUnlocked: Boolean(pr.overflowUnlocked),
            bossKilled: sanitizeText(pr.bossKilled, 40) || undefined
          }
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'drop:spawn') {
      const cleanItem = validateNetItem(msg.item);
      if (!cleanItem) {
        this.sendTo(peer, { type: 'error', code: 'INVALID_ITEM', message: 'Invalid ground drop payload rejected.' });
        return;
      }
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('dr', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;

      let itemMap = this.dropItemsByRoom.get(roomId);
      if (!itemMap) {
        itemMap = new Map();
        this.dropItemsByRoom.set(roomId, itemMap);
      }
      const dropKeys = Object.keys(room.groundDrops);
      if (dropKeys.length >= 60) {
        const oldest = dropKeys[0];
        delete room.groundDrops[oldest];
        itemMap.delete(oldest);
      }

      const rawDropId = sanitizeText(msg.dropId, 40);
      const dropId = isSafeKey(rawDropId) ? rawDropId : `dr_${crypto.randomBytes(6).toString('hex')}`;
      const requestedZone = sanitizeText(msg.zoneId, 64);
      // Enforce same-zone drop spawning so guests cannot flood other zones with phantom drops
      const targetZone = sender.zoneId;
      if (requestedZone && requestedZone !== sender.zoneId) return;
      const compactDrop = {
        dropId,
        ownerName: sender.name,
        x: Math.round(clampNum(msg.x, 0, 24000, sender.x)),
        y: Math.round(clampNum(msg.y, 0, 3000, sender.y)),
        zoneId: targetZone,
        name: cleanItem.name,
        rar: cleanItem.rar,
        base: cleanItem.base,
        ilvl: cleanItem.ilvl,
        enhance: cleanItem.enhance || undefined,
        isFlask: cleanItem.isFlask ? true : undefined,
        isGem: cleanItem.isGem ? true : undefined,
        corrupted: cleanItem.corrupted ? true : undefined
      };
      room.groundDrops[dropId] = compactDrop;
      itemMap.set(dropId, cleanItem);

      // Broadcast compact drop summary strictly to same-zone peers (saving full affix JSON bandwidth)
      this.broadcastZone(roomId, targetZone, { type: 'drop:spawned', eventId: evId, drop: compactDrop });
      return;
    }

    if (msg.type === 'drop:claim') {
      const dropId = sanitizeText(msg.dropId, 40);
      if (!isSafeKey(dropId)) return;
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('dc', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const compactDrop = room.groundDrops[dropId];
      if (!compactDrop) return; // Server-authoritative anti-dupe!
      if (compactDrop.zoneId !== sender.zoneId) return; // Prevent cross-zone drop sniping!
      const itemMap = this.dropItemsByRoom.get(roomId);
      const fullItem = itemMap?.get(dropId);
      delete room.groundDrops[dropId];
      itemMap?.delete(dropId);

      // Deliver full validated item ONLY to the winning claimer; peers receive compact removal!
      this.sendTo(peer, {
        type: 'drop:claimed',
        eventId: evId,
        dropId,
        playerId: sender.playerId,
        item: fullItem
      });
      this.broadcastZone(
        roomId,
        compactDrop.zoneId,
        {
          type: 'drop:claimed',
          eventId: evId,
          dropId,
          playerId: sender.playerId
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'chat:send') {
      const now = Date.now();
      if (peer.lastChatAt && now - peer.lastChatAt < 450) return;
      const evId = sanitizeText(msg.eventId, 48) || `chat_${now}_${crypto.randomBytes(3).toString('hex')}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      peer.lastChatAt = now;
      const clean = sanitizeText(msg.text, 160);
      if (!clean) return;
      this.broadcast(roomId, {
        type: 'chat:broadcast',
        eventId: evId,
        playerId: sender.playerId,
        name: sender.name,
        text: clean,
        at: now
      });
      return;
    }

    // === SERVER-AUTHORITATIVE PLAYER-TO-PLAYER TRADING ===
    if (msg.type === 'trade:request') {
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('tr', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const targetId = sanitizeText(msg.targetPlayerId, 48);
      if (!targetId || !isSafeKey(targetId) || targetId === sender.playerId) return;
      const targetPlayer = room.players[targetId];
      const peers = this.socketsByRoom.get(roomId);
      const targetPeer = peers?.get(targetId);
      if (!targetPlayer || !targetPeer) {
        this.sendTo(peer, { type: 'error', code: 'TRADE_TARGET_MISSING', message: 'Player is no longer in the party.' });
        return;
      }
      // Enforce bounded active trade sessions (max 1 per player, max MAX_TRADES_PER_ROOM per room)
      let roomTrades = 0;
      for (const existing of this.trades.values()) {
        if (existing.roomId !== roomId) continue;
        roomTrades++;
        if (
          existing.aId === sender.playerId ||
          existing.bId === sender.playerId ||
          existing.aId === targetPlayer.playerId ||
          existing.bId === targetPlayer.playerId
        ) {
          this.sendTo(peer, { type: 'error', code: 'TRADE_BUSY', message: 'One of you already has an active trade.' });
          return;
        }
      }
      if (roomTrades >= MAX_TRADES_PER_ROOM) {
        this.sendTo(peer, { type: 'error', code: 'TRADE_LIMIT', message: 'Too many active trades in this party right now.' });
        return;
      }
      const tradeId = `tr_${crypto.randomBytes(6).toString('hex')}`;
      const tr: TradeSessionState = {
        tradeId,
        roomId,
        aId: sender.playerId,
        bId: targetPlayer.playerId,
        aName: sender.name,
        bName: targetPlayer.name,
        aOffer: { gold: 0, brandFlux: 0, items: [], brands: [], jewels: [], gems: [], setPieces: [] },
        bOffer: { gold: 0, brandFlux: 0, items: [], brands: [], jewels: [], gems: [], setPieces: [] },
        aLocked: false,
        bLocked: false,
        aConfirmed: false,
        bConfirmed: false,
        status: 'pending'
      };
      this.trades.set(tradeId, tr);
      this.sendTo(targetPeer, { type: 'trade:incoming', trade: tr });
      this.sendTo(peer, { type: 'trade:state', trade: tr });
      return;
    }

    if (msg.type === 'trade:respond') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId || tr.bId !== sender.playerId || tr.status !== 'pending') return;
      if (!msg.accept) {
        this.cancelTrade(tr, `${sender.name} declined the trade.`);
        return;
      }
      tr.status = 'open';
      this.syncTradeToBoth(tr);
      return;
    }

    if (msg.type === 'trade:update') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId || tr.status !== 'open') return;
      if (tr.aId !== sender.playerId && tr.bId !== sender.playerId) return;
      const cleanOffer = sanitizeOffer(msg.offer);
      if (tr.aId === sender.playerId) tr.aOffer = cleanOffer;
      else tr.bOffer = cleanOffer;
      // Modifying an offer automatically unlocks both sides for safety!
      tr.aLocked = false;
      tr.bLocked = false;
      tr.aConfirmed = false;
      tr.bConfirmed = false;
      this.syncTradeToBoth(tr);
      return;
    }

    if (msg.type === 'trade:lock') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId || tr.status !== 'open') return;
      if (tr.aId === sender.playerId) {
        tr.aLocked = Boolean(msg.locked);
        if (!tr.aLocked) tr.aConfirmed = false;
      } else if (tr.bId === sender.playerId) {
        tr.bLocked = Boolean(msg.locked);
        if (!tr.bLocked) tr.bConfirmed = false;
      } else return;
      this.syncTradeToBoth(tr);
      return;
    }

    if (msg.type === 'trade:confirm') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId || tr.status !== 'open') return;
      if (!tr.aLocked || !tr.bLocked) return;
      if (tr.aId === sender.playerId) tr.aConfirmed = true;
      else if (tr.bId === sender.playerId) tr.bConfirmed = true;
      else return;

      if (tr.aConfirmed && tr.bConfirmed) {
        tr.status = 'completed';
        this.trades.delete(tr.tradeId); // Atomic one-time completion
        const peers = this.socketsByRoom.get(roomId);
        const peerA = peers?.get(tr.aId);
        const peerB = peers?.get(tr.bId);
        if (peerA) {
          this.sendTo(peerA, {
            type: 'trade:complete',
            tradeId: tr.tradeId,
            received: tr.bOffer,
            gave: tr.aOffer,
            partnerName: tr.bName
          });
        }
        if (peerB) {
          this.sendTo(peerB, {
            type: 'trade:complete',
            tradeId: tr.tradeId,
            received: tr.aOffer,
            gave: tr.bOffer,
            partnerName: tr.aName
          });
        }
      } else {
        this.syncTradeToBoth(tr);
      }
      return;
    }

    if (msg.type === 'trade:cancel') {
      const tr = this.trades.get(sanitizeText(msg.tradeId, 40));
      if (!tr || tr.roomId !== roomId) return;
      if (tr.aId !== sender.playerId && tr.bId !== sender.playerId) return;
      this.cancelTrade(tr, `${sender.name} cancelled the trade.`);
      return;
    }

    // === SHARED ENDGAME HUB ASTROLABE PORTALS ===
    if (msg.type === 'hub:open_astrolabe' && msg.astrolabe && typeof msg.astrolabe === 'object') {
      const evId = sanitizeText(msg.eventId, 48) || `hap_${Date.now()}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const portals: Record<string, SharedAstrolabePortal> = room.astrolabePortals ?? Object.create(null);
      room.astrolabePortals = portals;
      const rawPortalId = sanitizeText(msg.portalId, 48);
      const portalId = isSafeKey(rawPortalId) ? rawPortalId : `ap_${crypto.randomBytes(6).toString('hex')}`;
      // Keep max 4 active portals in the Endgame Hub (replace previous portal owned by same player)
      Object.keys(portals).forEach((pid) => {
        if (portals[pid]?.ownerId === sender.playerId) {
          delete portals[pid];
        }
      });
      const keys = Object.keys(portals);
      if (keys.length >= 4) delete portals[keys[0]];
      const ast = msg.astrolabe;
      const validRarRaw = Math.floor(clampNum(ast.rar ?? ast.rarity, 0, 4, 0));
      const cleanRar: 0 | 2 | 3 | 4 = validRarRaw === 4 ? 4 : validRarRaw === 3 ? 3 : validRarRaw === 2 ? 2 : 0;
      const cleanTier = Math.floor(clampNum(ast.tier, 1, 10, 1));
      const rawRegion = sanitizeText(ast.region, 32);
      const cleanRegion = CHART_REGION_BY_ID[rawRegion] ? rawRegion : 'whisperwood';
      const cleanAst = {
        id: sanitizeText(ast.id, 64) || portalId,
        name: sanitizeText(ast.name, 64) || 'Charted Astrolabe',
        region: cleanRegion,
        tier: cleanTier,
        areaLvl: Math.floor(clampNum(ast.areaLvl ?? ast.ilvl, 1, 120, Math.min(100, 78 + cleanTier * 2))),
        prestigeLvl: Math.floor(clampNum(ast.prestigeLvl, 0, 9999, 0)),
        rar: cleanRar,
        affixes: Array.isArray(ast.affixes)
          ? ast.affixes
              .filter((aid: any) => typeof aid === 'string' && aid.trim().length > 0)
              .slice(0, 10)
              .map((aid: string) => sanitizeText(aid, 48))
          : [],
        uniqueId: typeof ast.uniqueId === 'string' && ast.uniqueId.trim() ? sanitizeText(ast.uniqueId, 48) : undefined,
        lockedAffix: typeof ast.lockedAffix === 'string' && ast.lockedAffix.trim() ? sanitizeText(ast.lockedAffix, 48) : undefined,
        quality: Math.floor(clampNum(ast.quality, 0, 20, 0)),
        corrupted: Boolean(ast.corrupted)
      };
      const portal: SharedAstrolabePortal = {
        portalId,
        ownerId: sender.playerId,
        ownerName: sender.name,
        zoneId: `run:ast_${portalId}:${cleanAst.region}:1`,
        astrolabe: cleanAst,
        x: Math.round(clampNum(msg.x, 80, 1800, 520)),
        y: Math.round(clampNum(msg.y, 80, 900, 320)),
        createdAt: Date.now()
      };
      portals[portalId] = portal;
      this.broadcast(roomId, { type: 'hub:astrolabe_portal', eventId: evId, portal });
      return;
    }

    if (msg.type === 'hub:close_astrolabe') {
      const portalId = sanitizeText(msg.portalId, 48);
      if (!isSafeKey(portalId) || !room.astrolabePortals || !room.astrolabePortals[portalId]) return;
      const portal = room.astrolabePortals[portalId];
      // Only the portal owner or party leader can close an active Astrolabe portal
      if (portal.ownerId !== sender.playerId && room.leaderId !== sender.playerId) return;
      delete room.astrolabePortals[portalId];
      this.broadcast(roomId, {
        type: 'hub:astrolabe_closed',
        eventId: sanitizeText(msg.eventId, 48) || `hcp_${portalId}`,
        portalId
      });
      return;
    }

    // === HOST-AUTHORITATIVE ASTROLABE STAR-CHART SYNC ===
    if (msg.type === 'astrolabe_chart:sync') {
      if (room.leaderId !== sender.playerId) return;
      const evId = sanitizeText(msg.eventId, 48) || `acs_${Date.now()}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const cleanChart = sanitizeAstrolabeChart(msg.chart);
      if (!cleanChart) return;
      const prevRev = room.astrolabeChart?.rev || 0;
      const sameHost = room.astrolabeChartHostId === sender.playerId;
      // Enforce monotonic revision for the same host to reject stale/reordered packets
      if (sameHost && cleanChart.rev < prevRev) return;
      room.astrolabeChart = cleanChart;
      room.astrolabeChartHostId = sender.playerId;
      this.broadcast(roomId, {
        type: 'astrolabe_chart:updated',
        eventId: evId,
        hostId: sender.playerId,
        hostName: sender.name,
        chart: cleanChart
      });
      return;
    }

    // === BATCHED SOFTCORE SPITE SYNC (sent only every 10 Spite earned to minimize WS traffic) ===
    if (msg.type === 'spite:batch') {
      const evId = sanitizeText(msg.eventId, 48) || `spb_${Date.now()}`;
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const deltaSpite = Math.floor(clampNum(msg.deltaSpite, 0, 10000, 0));
      const totalSpite = Math.floor(clampNum(msg.totalSpite, 0, 10_000_000, 0));
      if (deltaSpite <= 0) return;
      this.sendTo(peer, {
        type: 'spite:ack',
        eventId: evId,
        playerId: sender.playerId,
        totalSpite
      });
      return;
    }

    // === LEAN EVENT-DRIVEN HOST-AUTHORITATIVE CISTERN RAID SYNC ===
    if (msg.type === 'raid:stage_start') {
      if (sender.playerId !== room.leaderId) return;
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('rst', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const stage = Math.floor(clampNum(msg.stage, 1, 6, 1));
      const segmentId = sanitizeText(msg.segmentId, 32) || undefined;
      const seed = Math.floor(clampNum(msg.seed, 1, 1_000_000_000, room.seed));
      const runId = sanitizeText(msg.runId, 40) || `raid_${Date.now().toString(36)}`;
      const symbolSeq = Array.isArray(msg.symbolSeq)
        ? msg.symbolSeq.slice(0, 5).map((s) => sanitizeText(s, 16)).filter(Boolean)
        : [];
      const practice = Boolean(msg.practice);
      room.activeRaid = {
        runId,
        stage,
        segmentId,
        seed,
        symbolSeq,
        practice,
        bossHpPct: 1000,
        phase: 1,
        arenaPhase: 1,
        pulled: false,
        wipes: room.activeRaid && room.activeRaid.runId === runId ? room.activeRaid.wipes || 0 : 0,
        sideKeyFound: false
      };
      const spawnSide = msg.spawnSide === 'east' || msg.spawnSide === 'door' ? msg.spawnSide : msg.spawnSide === 'west' ? 'west' : undefined;
      const preserveCleared = Boolean(msg.preserveCleared);
      this.broadcast(
        roomId,
        {
          type: 'raid:stage_start',
          eventId: evId,
          hostId: sender.playerId,
          runId,
          stage,
          segmentId,
          seed,
          symbolSeq,
          practice,
          spawnSide,
          preserveCleared
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'raid:interact') {
      const token = sanitizeText(msg.token, 64);
      if (!token) return;
      // Strict idempotency dedupe by interaction token so double-presses never double-trigger!
      if (this.isDuplicateRoomEvent(roomId, `rint:${token}`)) return;
      const validKinds = new Set([
        'brazier', 'statue', 'relic', 'pedestal', 'gate', 'pull',
        'sym_drop', 'sym_pickup', 'sym_dunk', 'oracle_attune', 'conduit', 'side_key', 'vault_node', 'room_nav', 'segment', 'stele'
      ]);
      const kind = (validKinds.has(msg.kind) ? msg.kind : 'brazier') as any;
      const id = sanitizeText(msg.id, 128);
      const leaderPeer = this.socketsByRoom.get(roomId)?.get(room.leaderId);
      const out: ServerNetMessage = {
        type: 'raid:interact',
        eventId: sanitizeText(msg.eventId, 48) || this.nextServerEventId('ri', sender.playerId),
        playerId: sender.playerId,
        kind,
        id,
        token
      };
      if (leaderPeer && room.leaderId !== sender.playerId) {
        this.sendTo(leaderPeer, out);
      } else {
        this.broadcast(roomId, out, sender.playerId);
      }
      return;
    }

    if (msg.type === 'raid:interact_result') {
      if (sender.playerId !== room.leaderId) return;
      const token = sanitizeText(msg.token, 64);
      if (!token) return;
      if (this.isDuplicateRoomEvent(roomId, `rres:${token}`)) return;
      const validKinds = new Set([
        'brazier', 'statue', 'relic', 'pedestal', 'gate', 'pull',
        'sym_drop', 'sym_pickup', 'sym_dunk', 'oracle_attune', 'conduit', 'side_key', 'vault_node', 'room_nav', 'segment', 'stele'
      ]);
      const kind = (validKinds.has(msg.kind) ? msg.kind : 'brazier') as any;
      this.broadcast(
        roomId,
        {
          type: 'raid:interact_result',
          eventId: sanitizeText(msg.eventId, 48) || this.nextServerEventId('rr', sender.playerId),
          kind,
          id: sanitizeText(msg.id, 128),
          token,
          success: Boolean(msg.success),
          nextIdx: Math.floor(clampNum(msg.nextIdx, 0, 12, 0)),
          byPlayerId: sanitizeText(msg.byPlayerId, 48) || sender.playerId
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'raid:boss_hp') {
      if (sender.playerId !== room.leaderId) return;
      const hpPct = Math.floor(clampNum(msg.hpPct, 0, 1000, 1000));
      const phase = Math.floor(clampNum(msg.phase, 1, 5, 1));
      if (room.activeRaid) {
        room.activeRaid.bossHpPct = hpPct;
        room.activeRaid.phase = phase;
      }
      const peers = this.socketsByRoom.get(roomId);
      if (peers) {
        peers.forEach((p, id) => {
          if (id !== sender.playerId) this.enqueueTo(p, { type: 'raid:boss_hp', hpPct, phase });
        });
      }
      return;
    }

    if (msg.type === 'raid:zone_update') {
      if (sender.playerId !== room.leaderId) return;
      const stillWaterX = Math.round(clampNum(msg.stillWaterX, 0, 24000, 400));
      const stillWaterY = typeof msg.stillWaterY === 'number' ? Math.round(clampNum(msg.stillWaterY, 0, 1600, 504)) : undefined;
      const riptides = Array.isArray(msg.riptides)
        ? msg.riptides.slice(0, 10).map((x) => Math.round(clampNum(x, 0, 24000, 0)))
        : [];
      const waterY = Math.round(clampNum(msg.waterY, 0, 1600, 400));
      const instab = Math.round(clampNum(msg.instab, 0, 100, 0));
      const segmentId = msg.segmentId ? sanitizeText(msg.segmentId, 32) : undefined;
      const arenaPhase = typeof msg.arenaPhase === 'number' ? Math.floor(clampNum(msg.arenaPhase, 1, 5, 1)) : undefined;
      const twinsState = msg.twinsState === 'A' || msg.twinsState === 'B' || msg.twinsState === 'C' ? msg.twinsState : undefined;
      const mirrorShield = typeof msg.mirrorShield === 'boolean' ? msg.mirrorShield : undefined;
      const stillWaterHeld = typeof msg.stillWaterHeld === 'boolean' ? msg.stillWaterHeld : undefined;
      const pillarSeq = Array.isArray(msg.pillarSeq)
        ? msg.pillarSeq.slice(0, 5).map((s) => sanitizeText(s, 16)).filter(Boolean)
        : undefined;
      const symbolRelics = Array.isArray(msg.symbolRelics)
        ? msg.symbolRelics.slice(0, 8).map((r) => ({
            id: sanitizeText(r?.id, 40),
            symbol: sanitizeText(r?.symbol, 16),
            order: Math.floor(clampNum(r?.order, 0, 8, 0)),
            x: Math.round(clampNum(r?.x, 0, 24000, 200)),
            y: Math.round(clampNum(r?.y, 0, 1600, 300)),
            heldBy: r?.heldBy ? sanitizeText(r.heldBy, 48) : null,
            dunked: Boolean(r?.dunked),
            expireTimer: typeof r?.expireTimer === 'number' ? Math.round(clampNum(r.expireTimer, 0, 60, 10) * 10) / 10 : undefined
          }))
        : undefined;
      const conduitSlammed = typeof msg.conduitSlammed === 'boolean' ? msg.conduitSlammed : undefined;
      const sideKeyFound = typeof msg.sideKeyFound === 'boolean' ? msg.sideKeyFound : undefined;
      const dunkedCount = typeof msg.dunkedCount === 'number' ? Math.floor(clampNum(msg.dunkedCount, 0, 10, 0)) : undefined;
      const floodInset = typeof msg.floodInset === 'number' ? Math.round(clampNum(msg.floodInset, 0, 0.45, 0) * 1000) / 1000 : undefined;
      const stage1SeqStarted = typeof msg.stage1SeqStarted === 'boolean' ? msg.stage1SeqStarted : undefined;
      const wardenRitual =
        msg.wardenRitual && typeof msg.wardenRitual === 'object'
          ? {
              phase: (msg.wardenRitual.phase === 'listen' || msg.wardenRitual.phase === 'resetting' || msg.wardenRitual.phase === 'dps'
                ? msg.wardenRitual.phase
                : 'playback') as 'playback' | 'listen' | 'resetting' | 'dps',
              round: Math.floor(clampNum(msg.wardenRitual.round, 1, 3, 1)),
              seq: Array.isArray(msg.wardenRitual.seq)
                ? msg.wardenRitual.seq.slice(0, 5).map((n: any) => Math.floor(clampNum(n, 0, 5, 0)))
                : [],
              step: Math.floor(clampNum(msg.wardenRitual.step, 0, 5, 0)),
              dpsT: typeof msg.wardenRitual.dpsT === 'number' ? Math.round(clampNum(msg.wardenRitual.dpsT, 0, 30, 0) * 10) / 10 : undefined,
              seqCursor: typeof msg.wardenRitual.seqCursor === 'number' ? Math.floor(clampNum(msg.wardenRitual.seqCursor, -1, 6, -1)) : undefined,
              playbackActiveIdx: typeof msg.wardenRitual.playbackActiveIdx === 'number' ? Math.floor(clampNum(msg.wardenRitual.playbackActiveIdx, -1, 5, -1)) : undefined,
              wrongFlashIdx: typeof msg.wardenRitual.wrongFlashIdx === 'number' ? Math.floor(clampNum(msg.wardenRitual.wrongFlashIdx, -1, 5, -1)) : undefined,
              wrongFlashT: typeof msg.wardenRitual.wrongFlashT === 'number' ? Math.round(clampNum(msg.wardenRitual.wrongFlashT, 0, 5, 0) * 10) / 10 : undefined,
              chainBreaks: typeof msg.wardenRitual.chainBreaks === 'number' ? Math.floor(clampNum(msg.wardenRitual.chainBreaks, 0, 3, 0)) : undefined,
              wardenState: (msg.wardenRitual.wardenState === 'breached' || msg.wardenRitual.wardenState === 'collapse'
                ? msg.wardenRitual.wardenState
                : 'sealed') as 'sealed' | 'breached' | 'collapse'
            }
          : undefined;
      const safeZone =
        msg.safeZone && typeof msg.safeZone === 'object'
          ? {
              x: Math.round(clampNum(msg.safeZone.x, 40, 24000, 340)),
              y: Math.round(clampNum(msg.safeZone.y, 40, 1600, 215)),
              r: Math.round(clampNum(msg.safeZone.r, 32, 220, 68)),
              active: Boolean(msg.safeZone.active),
              warning: Boolean(msg.safeZone.warning)
            }
          : undefined;

      if (room.activeRaid) {
        if (segmentId) room.activeRaid.segmentId = segmentId;
        if (arenaPhase !== undefined) room.activeRaid.arenaPhase = arenaPhase;
        if (pillarSeq && pillarSeq.length) room.activeRaid.symbolSeq = pillarSeq;
        if (sideKeyFound !== undefined) room.activeRaid.sideKeyFound = sideKeyFound;
      }

      const peers = this.socketsByRoom.get(roomId);
      if (peers) {
        peers.forEach((p, id) => {
          if (id !== sender.playerId) {
            this.enqueueTo(p, {
              type: 'raid:zone_update',
              stillWaterX,
              stillWaterY,
              riptides,
              waterY,
              instab,
              segmentId,
              arenaPhase,
              twinsState,
              mirrorShield,
              stillWaterHeld,
              pillarSeq,
              symbolRelics,
              conduitSlammed,
              sideKeyFound,
              dunkedCount,
              floodInset,
              stage1SeqStarted,
              wardenRitual,
              safeZone
            });
          }
        });
      }
      return;
    }

    if (msg.type === 'raid:whisper') {
      if (sender.playerId !== room.leaderId) return;
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('rwh', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const text = sanitizeText(msg.text, 140);
      if (!text) return;
      const durationSec = Math.round(clampNum(msg.durationSec, 1.5, 10, 5) * 10) / 10;
      const whisperId = msg.whisperId ? sanitizeText(msg.whisperId, 48) : undefined;
      const source = msg.source === 'boss' ? 'boss' : 'cistern';
      const speaker = msg.speaker ? sanitizeText(msg.speaker, 36) : undefined;
      this.broadcast(
        roomId,
        { type: 'raid:whisper', eventId: evId, text, durationSec, whisperId, replace: Boolean(msg.replace), source, speaker },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'raid:twins_state') {
      if (sender.playerId !== room.leaderId) return;
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('rtw', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const state = msg.state === 'B' || msg.state === 'C' ? msg.state : 'A';
      const transitionT = Math.round(clampNum(msg.transitionT, 0, 5, 1.6) * 10) / 10;
      const stillWaterX = Math.round(clampNum(msg.stillWaterX, 0, 24000, 1020));
      const stillWaterY = Math.round(clampNum(msg.stillWaterY, 0, 1600, 504));
      this.broadcast(
        roomId,
        {
          type: 'raid:twins_state',
          eventId: evId,
          state,
          transitionT,
          stillWaterX,
          stillWaterY,
          irisOpen: Boolean(msg.irisOpen)
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'raid:pull') {
      if (sender.playerId !== room.leaderId) return;
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('rpl', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const stage = Math.floor(clampNum(msg.stage, 1, 6, 2));
      const countdown = Math.round(clampNum(msg.countdown, 0, 5, 3) * 10) / 10;
      if (room.activeRaid) room.activeRaid.pulled = true;
      this.broadcast(roomId, { type: 'raid:pull', eventId: evId, stage, countdown }, sender.playerId);
      return;
    }

    if (msg.type === 'raid:wipe') {
      if (sender.playerId !== room.leaderId) return;
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('rwp', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const stage = Math.floor(clampNum(msg.stage, 1, 6, 1));
      const wipes = Math.floor(clampNum(msg.wipes, 0, 9999, 1));
      const reason = sanitizeText(msg.reason, 120) || 'Encounter Wipe — Stage resets';
      const stats = Array.isArray(msg.stats)
        ? msg.stats.slice(0, 6).map((s) => ({
            label: sanitizeText(s?.label, 32),
            value: sanitizeText(s?.value, 24),
            accent: sanitizeText(s?.accent, 16) || undefined
          }))
        : [];
      if (room.activeRaid) {
        room.activeRaid.wipes = wipes;
        room.activeRaid.pulled = false;
      }
      this.broadcast(
        roomId,
        {
          type: 'raid:wipe',
          eventId: evId,
          reason,
          stage,
          wipes,
          stats,
          isDisconnectHalt: Boolean(msg.isDisconnectHalt)
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'raid:checkpoint') {
      if (sender.playerId !== room.leaderId) return;
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('rck', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const stage = Math.floor(clampNum(msg.stage, 1, 6, 1));
      if (room.activeRaid) room.activeRaid.stage = stage;
      this.broadcast(roomId, { type: 'raid:checkpoint', eventId: evId, stage }, sender.playerId);
      return;
    }

    if (msg.type === 'raid:complete') {
      if (sender.playerId !== room.leaderId) return;
      const runId = sanitizeText(msg.runId, 40) || 'raid';
      if (this.isDuplicateRoomEvent(roomId, `rcomp:${runId}`)) return;
      room.activeRaid = null;
      this.broadcast(
        roomId,
        {
          type: 'raid:complete',
          eventId: sanitizeText(msg.eventId, 48) || `rcomp_${runId}`,
          runId,
          timeSec: Math.floor(clampNum(msg.timeSec, 1, 86400, 60)),
          wipes: Math.floor(clampNum(msg.wipes, 0, 9999, 0)),
          deaths: Math.floor(clampNum(msg.deaths, 0, 9999, 0)),
          practice: Boolean(msg.practice),
          triumphs: Array.isArray(msg.triumphs) ? msg.triumphs.slice(0, 16).map((t) => sanitizeText(t, 40)).filter(Boolean) : []
        },
        sender.playerId
      );
      return;
    }

    // === COMPLETION-ONLY TRIUMPHS & TITLES (ZERO PROGRESS TRAFFIC) ===
    if (msg.type === 'triumph:completed') {
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('tri', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const ids = Array.isArray(msg.triumphIds)
        ? msg.triumphIds
            .slice(0, 12)
            .map((t) => sanitizeText(t, 44))
            .filter((t) => /^[a-z0-9_]+$/i.test(t))
        : [];
      if (!ids.length) return;
      const totalCompleted = Math.floor(clampNum(msg.totalCompleted, 0, 2000, ids.length));
      const totalPoints = Math.floor(clampNum(msg.totalPoints, 0, 1_000_000, 0));
      this.broadcast(
        roomId,
        {
          type: 'triumph:announced',
          eventId: evId,
          playerId: sender.playerId,
          name: sender.name,
          triumphIds: ids,
          totalCompleted,
          totalPoints
        },
        sender.playerId
      );
      return;
    }

    if (msg.type === 'title:equipped') {
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('ttl', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const rawTitle = msg.titleId === null ? null : sanitizeText(msg.titleId, 44);
      const cleanTitle = rawTitle && /^[a-z0-9_]+$/i.test(rawTitle) ? rawTitle : null;
      sender.equippedTitle = cleanTitle;
      this.broadcast(
        roomId,
        {
          type: 'title:updated',
          eventId: evId,
          playerId: sender.playerId,
          titleId: cleanTitle
        },
        sender.playerId
      );
      return;
    }

    // === FULL CHARACTER SWITCH / CUSTOMIZATION / GEAR PROFILE REFRESH ===
    if (msg.type === 'player:profile') {
      const evId = sanitizeText(msg.eventId, 48) || this.nextServerEventId('prf', sender.playerId);
      if (this.isDuplicateRoomEvent(roomId, evId)) return;
      const cls =
        msg.cls === 'ranger' || msg.cls === 'mage' || msg.cls === 'summoner' || msg.cls === 'thief' || msg.cls === 'gunblade' || msg.cls === 'spellblade'
          ? msg.cls
          : 'melee';
      const cleanName = sanitizeText(msg.name, 24) || sender.name || 'Gleaner';
      const cleanRace = sanitizeText(msg.race, 20) || sender.race || 'human';
      const cleanLvl = Math.floor(clampNum(msg.lvl, 1, 100, sender.lvl));
      const cleanPrestige = Math.floor(clampNum(msg.prestige, 0, 99999, sender.prestige));
      const cleanRarity = Math.floor(clampNum(msg.rarityLuck, 0, 10000, sender.rarityLuck));
      const rawTitle = msg.equippedTitle === null || msg.equippedTitle === undefined ? null : sanitizeText(msg.equippedTitle, 44);
      const cleanTitle = rawTitle && /^[a-z0-9_]+$/i.test(rawTitle) ? rawTitle : null;
      const cleanAppearance = sanitizeAppearance(msg.appearance);
      const cleanGear = sanitizeGearVisuals(msg.gearVisuals);
      const prevLvl = sender.lvl;
      const prevRarity = sender.rarityLuck;

      sender.name = cleanName;
      sender.cls = cls;
      sender.race = cleanRace;
      sender.lvl = cleanLvl;
      sender.prestige = cleanPrestige;
      sender.rarityLuck = cleanRarity;
      sender.equippedTitle = cleanTitle;
      if (cleanAppearance !== undefined) sender.appearance = cleanAppearance;
      sender.gearVisuals = cleanGear;
      if (msg.hp !== undefined) sender.hp = Math.round(clampNum(msg.hp, 0, 1_000_000, sender.hp));
      if (msg.maxHp !== undefined) sender.maxHp = Math.round(clampNum(msg.maxHp, 1, 1_000_000, sender.maxHp));
      if (msg.es !== undefined) sender.es = Math.round(clampNum(msg.es, 0, 1_000_000, sender.es || 0));
      if (msg.maxEs !== undefined) sender.maxEs = Math.round(clampNum(msg.maxEs, 0, 1_000_000, sender.maxEs || 0));
      if (msg.spectral !== undefined) sender.spectral = Boolean(msg.spectral);
      if (Array.isArray(msg.activeAuras)) {
        sender.activeAuras = Array.from(
          new Set(msg.activeAuras.slice(0, 16).map((a) => sanitizeText(a, 32)).filter(Boolean))
        ).sort();
      }
      if (msg.auraEffPct !== undefined) sender.auraEffPct = Math.round(clampNum(msg.auraEffPct, 0, 500, sender.auraEffPct || 0));
      sender.updatedAt = Date.now();
      if (sender.playerId === room.leaderId) {
        room.hostName = cleanName;
      }

      this.broadcast(
        roomId,
        {
          type: 'player:profile_updated',
          eventId: evId,
          playerId: sender.playerId,
          name: sender.name,
          cls: sender.cls,
          race: sender.race,
          lvl: sender.lvl,
          prestige: sender.prestige,
          rarityLuck: sender.rarityLuck,
          equippedTitle: sender.equippedTitle,
          appearance: sender.appearance,
          gearVisuals: sender.gearVisuals,
          hp: sender.hp,
          maxHp: sender.maxHp,
          es: sender.es,
          maxEs: sender.maxEs,
          spectral: sender.spectral,
          activeAuras: sender.activeAuras,
          auraEffPct: sender.auraEffPct
        },
        sender.playerId
      );

      if (prevLvl !== sender.lvl || prevRarity !== sender.rarityLuck) {
        const meta = this.recomputeMeta(room);
        this.broadcast(roomId, { type: 'room:meta', ...meta, leaderId: room.leaderId });
      }
      return;
    }
  }

  private joinRoomInternal(
    peer: PeerSocketLike,
    roomId: string,
    rawPlayer: Omit<PlayerPresence, 'role' | 'updatedAt'>,
    eventId: string
  ): void {
    const room = this.rooms.get(roomId);
    const peers = this.socketsByRoom.get(roomId);
    if (!room || !peers) return;

    const existingCount = Object.keys(room.players).length;
    if (existingCount >= this.maxPartySize && !room.players[peer.id]) {
      this.sendTo(peer, { type: 'error', code: 'ROOM_FULL', message: 'Party is full (4/4 Gleaners).' });
      return;
    }

    const cls =
      rawPlayer?.cls === 'ranger' ||
      rawPlayer?.cls === 'mage' ||
      rawPlayer?.cls === 'summoner' ||
      rawPlayer?.cls === 'thief' ||
      rawPlayer?.cls === 'gunblade' ||
      rawPlayer?.cls === 'spellblade'
        ? rawPlayer.cls
        : 'melee';
    const usedColors = new Set(Object.values(room.players).map((p) => p.partyColor).filter(Boolean));
    const partyColor = PARTY_COLORS.find((c) => !usedColors.has(c)) || PARTY_COLORS[existingCount % PARTY_COLORS.length];
    const presence: PlayerPresence = {
      playerId: peer.id, // Always server-bound to connection ID
      name: sanitizeText(rawPlayer?.name, 24) || 'Gleaner',
      cls,
      race: sanitizeText(rawPlayer?.race, 20) || 'human',
      lvl: Math.floor(clampNum(rawPlayer?.lvl, 1, 100, 1)),
      prestige: Math.floor(clampNum(rawPlayer?.prestige, 0, 99999, 0)),
      rarityLuck: Math.floor(clampNum(rawPlayer?.rarityLuck, 0, 10000, 0)),
      partyColor,
      equippedTitle:
        typeof rawPlayer?.equippedTitle === 'string' && /^[a-z0-9_]+$/i.test(rawPlayer.equippedTitle)
          ? sanitizeText(rawPlayer.equippedTitle, 44)
          : null,
      appearance: sanitizeAppearance(rawPlayer?.appearance),
      gearVisuals: sanitizeGearVisuals(rawPlayer?.gearVisuals),
      x: clampNum(rawPlayer?.x, 0, 24000, 120),
      y: clampNum(rawPlayer?.y, 0, 3000, 220),
      vx: 0,
      vy: 0,
      face: rawPlayer?.face === -1 ? -1 : 1,
      hp: clampNum(rawPlayer?.hp, 1, 1_000_000, 100),
      maxHp: clampNum(rawPlayer?.maxHp, 1, 1_000_000, 100),
      es: clampNum(rawPlayer?.es, 0, 1_000_000, 0),
      maxEs: clampNum(rawPlayer?.maxEs, 0, 1_000_000, 0),
      spectral: Boolean(rawPlayer?.spectral),
      downed: false,
      activeAuras: Array.isArray(rawPlayer?.activeAuras)
        ? Array.from(new Set(rawPlayer.activeAuras.slice(0, 16).map((a) => sanitizeText(a, 32)).filter(Boolean))).sort()
        : [],
      auraEffPct: Math.round(clampNum(rawPlayer?.auraEffPct, 0, 500, 0)),
      minions: [],
      zoneId: sanitizeText(rawPlayer?.zoneId, 64) || room.zoneId,
      roomId,
      role: existingCount === 0 ? 'leader' : 'member',
      updatedAt: Date.now()
    };

    room.players[peer.id] = presence;
    peers.set(peer.id, peer);
    peer.roomId = roomId;
    if (!room.leaderId || !room.players[room.leaderId]) {
      room.leaderId = peer.id;
      presence.role = 'leader';
    }
    const meta = this.recomputeMeta(room);

    this.peerSyncedEnemyZone.delete(peer.id);
    this.sendTo(peer, {
      type: 'room:init',
      snapshot: room,
      localPlayerId: peer.id,
      protocolVersion: COOP_PROTOCOL_VERSION,
      appVersion: APP_VERSION
    });
    // Guarantee joining/reconnecting player receives complete cached enemy snapshot (including static metadata)
    // BEFORE any delta updates begin!
    if (presence.zoneId && presence.zoneId !== 'hub' && presence.zoneId !== 'endgame_hub') {
      if (!this.sendFullCachedZoneEnemies(peer, roomId, presence.zoneId)) {
        this.broadcastZone(
          roomId,
          presence.zoneId,
          { type: 'enemies:request_broadcast', requesterId: peer.id, zoneId: presence.zoneId },
          peer.id
        );
      }
    }
    this.broadcast(
      roomId,
      {
        type: 'user:joined',
        eventId: sanitizeText(eventId, 48) || `join_${peer.id}_${Date.now()}`,
        player: presence,
        ...meta,
        leaderId: room.leaderId
      },
      peer.id
    );
  }

  public removePlayer(roomId: string, playerId: string, eventId = `leave_${playerId}_${Date.now()}`): void {
    const room = this.rooms.get(roomId);
    const peers = this.socketsByRoom.get(roomId);
    if (!room || !peers) return;

    // Cancel any active trades involving this player
    this.trades.forEach((tr) => {
      if (tr.roomId === roomId && (tr.aId === playerId || tr.bId === playerId)) {
        this.cancelTrade(tr, 'Partner left the party.');
      }
    });

    const p = peers.get(playerId);
    const departingZone = room.players[playerId]?.zoneId || '';
    if (p) p.roomId = undefined;
    delete room.players[playerId];
    peers.delete(playerId);
    this.outgoingQueues.delete(playerId);
    this.peerSyncedEnemyZone.delete(playerId);
    this.playerDeltaSeq.delete(playerId);

    // Promote a new party leader seamlessly if the current leader left
    let leaderMigrated = false;
    if (room.leaderId === playerId) {
      leaderMigrated = true;
      const nextIds = Object.keys(room.players);
      room.leaderId = nextIds[0] || '';
      if (room.leaderId && room.players[room.leaderId]) {
        room.players[room.leaderId].role = 'leader';
        room.hostName = room.players[room.leaderId].name;
      }
      // Clear stale chart from departed host; newly promoted host will immediately push theirs
      room.astrolabeChart = null;
      room.astrolabeChartHostId = room.leaderId || '';
    }

    const meta = this.recomputeMeta(room);
    this.broadcast(roomId, { type: 'user:left', eventId, playerId, ...meta, leaderId: room.leaderId });
    if (leaderMigrated && room.leaderId) {
      this.broadcast(roomId, {
        type: 'astrolabe_chart:updated',
        eventId: this.nextServerEventId('acm', room.leaderId),
        hostId: room.leaderId,
        hostName: room.hostName || 'Host',
        chart: null
      });
    }

    // Disconnect / Leaver Protection for Live Duo-Minimum Cistern Raid:
    // If party drops below 2 during a Live Cistern Raid, safely halt/wipe with 0 lives lost so nobody soft-locks!
    if (meta.playerCount === 1 && room.activeRaid && !room.activeRaid.practice) {
      const activeStage = room.activeRaid.stage || 1;
      const wipesNow = room.activeRaid.wipes || 0;
      room.activeRaid.pulled = false;
      this.broadcast(roomId, {
        type: 'raid:wipe',
        eventId: this.nextServerEventId('rdc', playerId),
        reason: 'Ally disconnected — Encounter safely halted (0 lives lost). Re-group with 2+ players to resume.',
        stage: activeStage,
        wipes: wipesNow,
        stats: [
          { label: 'Cause', value: 'Ally Disconnected', accent: '#fbbf24' },
          { label: 'Lives Lost', value: '0', accent: '#54d17a' },
          { label: 'Checkpoint', value: `Stage ${activeStage}`, accent: '#38bdf8' }
        ],
        isDisconnectHalt: true
      });
    }

    if (meta.playerCount === 0) {
      this.rooms.delete(roomId);
      this.socketsByRoom.delete(roomId);
      this.dropItemsByRoom.delete(roomId);
      this.seenEventsByRoom.delete(roomId);
      this.killedByRoom.delete(roomId);
      this.zoneEnemiesByRoom.delete(roomId);
    } else if (departingZone) {
      this.pruneEmptyZoneState(roomId, departingZone);
    }
  }

  private pruneEmptyZoneState(roomId: string, zoneId: string): void {
    if (!zoneId) return;
    const room = this.rooms.get(roomId);
    if (!room) return;
    const anyLeftInZone = Object.values(room.players).some((pl) => pl && pl.zoneId === zoneId);
    if (anyLeftInZone) return;

    // Clear all ground drops belonging to this now-empty zone (including Hub!)
    let removedDrops = 0;
    const itemMap = this.dropItemsByRoom.get(roomId);
    for (const dropId of Object.keys(room.groundDrops)) {
      if (room.groundDrops[dropId]?.zoneId === zoneId) {
        delete room.groundDrops[dropId];
        itemMap?.delete(dropId);
        removedDrops++;
      }
    }
    if (removedDrops > 0) {
      this.broadcast(roomId, { type: 'drop:zone_cleared', zoneId });
    }

    // Clear cached enemies & kill log for empty non-hub dungeon zone so re-entry starts clean with zero ghosts
    if (zoneId !== 'hub' && zoneId !== 'endgame_hub') {
      const zMap = this.zoneEnemiesByRoom.get(roomId);
      if (zMap) zMap.delete(zoneId);
      const kSet = this.killedByRoom.get(roomId);
      if (kSet) {
        const prefix = `${zoneId}:`;
        kSet.forEach((entry) => {
          if (entry.startsWith(prefix)) kSet.delete(entry);
        });
      }
    }
  }

  private syncTradeToBoth(tr: TradeSessionState): void {
    const peers = this.socketsByRoom.get(tr.roomId);
    if (!peers) return;
    const a = peers.get(tr.aId);
    const b = peers.get(tr.bId);
    if (a) this.sendTo(a, { type: 'trade:state', trade: tr });
    if (b) this.sendTo(b, { type: 'trade:state', trade: tr });
  }

  private cancelTrade(tr: TradeSessionState, reason: string): void {
    tr.status = 'cancelled';
    this.trades.delete(tr.tradeId);
    const peers = this.socketsByRoom.get(tr.roomId);
    if (!peers) return;
    const a = peers.get(tr.aId);
    const b = peers.get(tr.bId);
    if (a) this.sendTo(a, { type: 'trade:cancelled', tradeId: tr.tradeId, reason });
    if (b) this.sendTo(b, { type: 'trade:cancelled', tradeId: tr.tradeId, reason });
  }

  private sendTo(peer: PeerSocketLike, msg: ServerNetMessage): void {
    this.flushPeerQueue(peer.id);
    try {
      peer.send(JSON.stringify(msg));
    } catch {
      /* ignore closed socket */
    }
  }

  private broadcast(roomId: string, msg: ServerNetMessage, excludeId?: string): void {
    const peers = this.socketsByRoom.get(roomId);
    if (!peers) return;
    const raw = JSON.stringify(msg);
    peers.forEach((p, id) => {
      if (id !== excludeId) {
        this.flushPeerQueue(id);
        try {
          p.send(raw);
        } catch {
          /* ignore */
        }
      }
    });
  }

  private broadcastZone(roomId: string, zoneId: string, msg: ServerNetMessage, excludeId?: string): void {
    const room = this.rooms.get(roomId);
    const peers = this.socketsByRoom.get(roomId);
    if (!room || !peers) return;
    let raw: string | null = null;
    peers.forEach((p, id) => {
      if (id === excludeId) return;
      const pl = room.players[id];
      if (!pl || pl.zoneId !== zoneId) return;
      this.flushPeerQueue(id);
      if (raw === null) raw = JSON.stringify(msg);
      try {
        p.send(raw);
      } catch {
        /* ignore */
      }
    });
  }

  private broadcastZoneQueued(roomId: string, zoneId: string, msg: ServerNetMessage, excludeId?: string): void {
    const room = this.rooms.get(roomId);
    const peers = this.socketsByRoom.get(roomId);
    if (!room || !peers) return;
    peers.forEach((p, id) => {
      if (id === excludeId) return;
      const pl = room.players[id];
      if (!pl || pl.zoneId !== zoneId) return;
      this.enqueueTo(p, msg);
    });
  }
}
