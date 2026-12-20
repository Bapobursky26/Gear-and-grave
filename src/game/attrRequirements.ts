/* eslint-disable @typescript-eslint/no-explicit-any */

export interface AttrReq {
  str?: number;
  dex?: number;
  int?: number;
}

export type AttrKey = 'str' | 'dex' | 'int';

export type GearAttrProfile =
  | 'none'
  | 'str'
  | 'dex'
  | 'int'
  | 'str_dex'
  | 'str_int'
  | 'dex_int'
  | 'tri';

const ATTR_META: Record<AttrKey, { label: string; color: string; short: string }> = {
  str: { label: 'STR', color: '#f87171', short: 'S' },
  dex: { label: 'DEX', color: '#4ade80', short: 'D' },
  int: { label: 'INT', color: '#60a5fa', short: 'I' }
};

export function baseHeroAttrsForClass(cls: string, lvl: number): { str: number; dex: number; int: number } {
  const lv = Math.max(1, Math.min(100, Math.floor(lvl || 1))) - 1;
  switch (cls) {
    case 'melee':
      return {
        str: Math.round(18 + lv * 2.15),
        dex: Math.round(9 + lv * 0.85),
        int: Math.round(7 + lv * 0.65)
      };
    case 'ranger':
      return {
        str: Math.round(9 + lv * 0.85),
        dex: Math.round(18 + lv * 2.15),
        int: Math.round(8 + lv * 0.7)
      };
    case 'mage':
      return {
        str: Math.round(7 + lv * 0.65),
        dex: Math.round(9 + lv * 0.85),
        int: Math.round(18 + lv * 2.15)
      };
    case 'summoner':
      return {
        str: Math.round(8 + lv * 0.7),
        dex: Math.round(9 + lv * 0.8),
        int: Math.round(18 + lv * 2.1)
      };
    case 'thief':
      return {
        str: Math.round(10 + lv * 0.9),
        dex: Math.round(18 + lv * 2.1),
        int: Math.round(9 + lv * 0.85)
      };
    case 'gunblade':
      return {
        str: Math.round(15 + lv * 1.55),
        dex: Math.round(15 + lv * 1.55),
        int: Math.round(9 + lv * 0.75)
      };
    case 'spellblade':
      return {
        str: Math.round(15 + lv * 1.55),
        dex: Math.round(9 + lv * 0.85),
        int: Math.round(15 + lv * 1.55)
      };
    default:
      return {
        str: Math.round(12 + lv * 1.2),
        dex: Math.round(12 + lv * 1.2),
        int: Math.round(12 + lv * 1.2)
      };
  }
}

export function getGearAttrProfile(it: any, baseMeta?: any): GearAttrProfile {
  if (!it || !it.base) return 'none';
  const base = String(it.base);
  const u = String(it.u || '');
  const defClass = String(baseMeta?.defenseClass || '');
  const wClass = String(baseMeta?.wClass || '');
  const kind = String(baseMeta?.kind || '');
  const slot = String(baseMeta?.slot || '');

  // Flasks & generic rings/amulets stay free to equip unless special exotic/tri-hybrid unique
  if (base === 'flask' || slot === 'flask') return 'none';
  if (u === 'lensplate' || u === 'sevenpendant' || u === 'yamato' || u === 'prism_chorus_crown') {
    return 'tri';
  }
  if (base === 'ring' || base === 'amulet' || slot === 'ring' || slot === 'amulet') {
    return (it.rar || 0) >= 5 ? 'tri' : 'none';
  }

  // Dedicated armor & greaves defense archetypes
  if (defClass === 'ar_ev' || base.startsWith('hy_ar_ev') || base === 'greaves_hybrid') return 'str_dex';
  if (defClass === 'ar_es' || base.startsWith('hy_ar_es') || base === 'greaves_ar_es') return 'str_int';
  if (defClass === 'ev_es' || base.startsWith('hy_ev_es') || base === 'greaves_ev_es') return 'dex_int';
  if (defClass === 'ev' || base.startsWith('ev_') || base === 'greaves_ev') return 'dex';
  if (defClass === 'es' || base.startsWith('es_') || base === 'greaves_es') return 'int';
  if (base === 'helm' || base === 'armor' || base === 'gloves' || base === 'greaves' || base === 'boots') return 'str';
  if (base === 'belt_vanguard') return 'str';
  if (base === 'belt_stalker' || base === 'belt_cutthroat') return 'dex';
  if (base === 'belt_arcanist' || base === 'belt_shepherd') return 'int';
  if (base === 'belt_gunbreaker') return 'str_dex';
  if (base === 'belt_spellblade') return 'str_int';
  if (base === 'belt' || slot === 'belt') return 'none';

  // Offhands
  if (base === 'shield') return 'str';
  if (base === 'quiver') return 'dex';
  if (base === 'focus' || base.startsWith('ball_')) return 'int';
  if (base === 'spell_sigil' || wClass === 'spell_sigil') return 'str_int';
  if (base === 'buckler_runed') return 'dex_int';
  if (base === 'buckler' || base.startsWith('buckler_')) return 'str_dex';
  if (base.startsWith('ammo_')) return base === 'ammo_void' ? 'dex_int' : 'str_dex';

  // Weapons
  if (kind === 'spellblade' || wClass === 'spellblade' || base === 'wandblade' || base === 'tomeblade' || base === 'staffblade' || base === 'catalyst_maul') {
    return 'str_int';
  }
  if (kind === 'gunblade' || wClass === 'gunblade' || base === 'pistolblade' || base === 'rifleblade' || base === 'shotgunblade') {
    return 'str_dex';
  }
  if (base === 'katana' || base === 'scimitar' || base === 'cutlass' || wClass === 'scimitar') return 'str_dex';
  if (base === 'hammer' || base === 'greatsword' || base === 'longsword') return 'str';
  if (base === 'sword' || base === 'shortsword') return 'str';
  if (wClass === 'dagger' || base === 'dagger' || base === 'stiletto' || base === 'kris' || base === 'kukri') return 'dex';
  if (kind === 'bow' || wClass === 'crossbow' || base.includes('bow')) return 'dex';
  if (kind === 'magic' || kind === 'sceptre' || wClass === 'sceptre' || base === 'wand' || base === 'staff' || base.startsWith('sceptre_')) return 'int';

  if ((it.rar || 0) >= 5) return 'tri';
  return 'none';
}

export function getItemAttrReq(it: any, baseMeta?: any): AttrReq {
  if (!it) return {};
  if (it.reqAttr && typeof it.reqAttr === 'object') {
    const out: AttrReq = {};
    if (Number(it.reqAttr.str) > 0) out.str = Math.round(Number(it.reqAttr.str));
    if (Number(it.reqAttr.dex) > 0) out.dex = Math.round(Number(it.reqAttr.dex));
    if (Number(it.reqAttr.int) > 0) out.int = Math.round(Number(it.reqAttr.int));
    return out;
  }

  const profile = getGearAttrProfile(it, baseMeta);
  if (profile === 'none') return {};

  const reqLv = Math.max(1, Math.min(100, Math.floor(Number(it.req) || 1)));
  // Level 1 starters need very gentle requirements (<= 14 pure, <= 10 hybrid) so class starters always equip cleanly.
  const twoHandBoost = baseMeta?.two ? 1.12 : 1.0;
  const rarBoost = (it.rar || 0) >= 5 ? 1.12 : (it.rar || 0) >= 4 ? 1.06 : 1.0;
  const slotScale = baseMeta?.slot === 'armor' || baseMeta?.slot === 'main' ? 1.0 : 0.84;

  const rawPure = Math.max(0, Math.round((10 + (reqLv - 1) * 1.48) * twoHandBoost * rarBoost * slotScale));
  const rawHybrid = Math.max(0, Math.round((8 + (reqLv - 1) * 1.04) * twoHandBoost * rarBoost * slotScale));
  const rawTri = Math.max(0, Math.round((10 + (reqLv - 1) * 0.88) * rarBoost * slotScale));

  // Level 1-2 items stay forgiving so brand-new characters never get locked out of early drops
  const capLv1 = (v: number, hyb: boolean) => (reqLv <= 2 ? Math.min(v, hyb ? 11 : 14) : v);

  switch (profile) {
    case 'str':
      return { str: capLv1(rawPure, false) };
    case 'dex':
      return { dex: capLv1(rawPure, false) };
    case 'int':
      return { int: capLv1(rawPure, false) };
    case 'str_dex':
      return { str: capLv1(rawHybrid, true), dex: capLv1(rawHybrid, true) };
    case 'str_int':
      return { str: capLv1(rawHybrid, true), int: capLv1(rawHybrid, true) };
    case 'dex_int':
      return { dex: capLv1(rawHybrid, true), int: capLv1(rawHybrid, true) };
    case 'tri':
      return { str: capLv1(rawTri, true), dex: capLv1(rawTri, true), int: capLv1(rawTri, true) };
    default:
      return {};
  }
}

export function getAttrProfileLabel(profile: GearAttrProfile): string {
  switch (profile) {
    case 'str': return 'Strength';
    case 'dex': return 'Dexterity';
    case 'int': return 'Intelligence';
    case 'str_dex': return 'STR / DEX Hybrid';
    case 'str_int': return 'STR / INT Hybrid';
    case 'dex_int': return 'DEX / INT Hybrid';
    case 'tri': return 'Tri-Attribute Relic';
    default: return '';
  }
}

export function checkItemAttrReq(
  req: AttrReq,
  heroStats?: { str?: number; dex?: number; int?: number } | null
): { ok: boolean; missing: string[]; entries: { key: AttrKey; need: number; have: number; ok: boolean }[] } {
  const entries: { key: AttrKey; need: number; have: number; ok: boolean }[] = [];
  const missing: string[] = [];
  (['str', 'dex', 'int'] as AttrKey[]).forEach((k) => {
    const need = Math.round(Number(req[k]) || 0);
    if (need <= 0) return;
    const have = Math.round(Number(heroStats?.[k]) || 0);
    const ok = have >= need;
    entries.push({ key: k, need, have, ok });
    if (!ok) {
      missing.push(`${ATTR_META[k].label} ${need} (${have}/${need})`);
    }
  });
  return { ok: missing.length === 0, missing, entries };
}

export function formatAttrReqShort(req: AttrReq): string {
  const parts: string[] = [];
  (['str', 'dex', 'int'] as AttrKey[]).forEach((k) => {
    const v = Math.round(Number(req[k]) || 0);
    if (v > 0) parts.push(`${ATTR_META[k].label} ${v}`);
  });
  return parts.join(' · ');
}

export function formatAttrReqHTML(
  req: AttrReq,
  heroStats?: { str?: number; dex?: number; int?: number } | null,
  profile?: GearAttrProfile
): string {
  const chk = checkItemAttrReq(req, heroStats);
  if (!chk.entries.length) return '';
  const isHybrid = chk.entries.length >= 2;
  const parts = chk.entries.map((e) => {
    const meta = ATTR_META[e.key];
    const col = e.ok ? meta.color : '#ff6b7a';
    const mark = e.ok ? '✓' : '✕';
    return `<span style="color:${col};font-weight:700">${mark} ${meta.label} ${e.need}</span>${!e.ok ? ` <span style="color:#fda4af;font-size:10px">(${e.have}/${e.need})</span>` : ''}`;
  });
  const hybTag = isHybrid && profile && profile !== 'none'
    ? ` <span style="color:#cbd5e1;font-size:10px">${getAttrProfileLabel(profile)}</span>`
    : '';
  return `<div class="attr-req-line" style="margin-top:3px;font-size:11px;line-height:1.35"><span class="dim">Req:</span> ${parts.join(' <span class="dim">·</span> ')}${hybTag}</div>`;
}
