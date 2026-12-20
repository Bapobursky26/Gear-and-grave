/* ============================================================================
   WEAPON BRANDS (WARFRAME-STYLE RIVEN SYSTEM — SINGLE WEAPON BRAND SOCKET)
   Unlocks strictly after completing the Second Ascendancy (hero.trials >= 2).
   - Every weapon features 1 dedicated Brand Socket.
   - Brands drop Unattuned from the rare Flux Harbinger enemy & endgame bosses.
   - Unveiling attunes a Brand permanently to a specific weapon base (1★–5★ Disposition).
   - Reroll stats with Brand Flux while keeping attunement, with Keep vs Accept preview!
   - Optional Curse/Downside boosts all positive rolls by +32%.
   ============================================================================ */

export interface BrandRoll {
  stat: string;
  label: string;
  value: number;
  isCurse?: boolean;
}

export interface WeaponBrand {
  id: string;
  unattuned: boolean;
  weaponBase: string | null;
  weaponName: string;
  disposition: 1 | 2 | 3 | 4 | 5;
  name: string;
  rolls: BrandRoll[];
  rerollCount: number;
  pendingRoll?: {
    name: string;
    rolls: BrandRoll[];
  } | null;
}

export interface BrandStatSpec {
  stat: string;
  label: string;
  prefix: string;
  suffix: string;
  min: number;
  max: number;
  curseMin?: number;
  curseMax?: number;
  decimal?: boolean;
}

export const BRAND_STAT_POOL: BrandStatSpec[] = [
  { stat: 'wPhysPct', label: '% Weapon Physical Damage', prefix: 'Visi', suffix: 'ata', min: 38, max: 95, curseMin: -28, curseMax: -14 },
  { stat: 'wElemPct', label: '% Weapon Elemental Damage', prefix: 'Vexi', suffix: 'tis', min: 40, max: 98, curseMin: -28, curseMax: -14 },
  { stat: 'dmgPct', label: '% Total Damage', prefix: 'Sati', suffix: 'can', min: 26, max: 64, curseMin: -18, curseMax: -9 },
  { stat: 'crit', label: '% Increased Crit Chance', prefix: 'Crita', suffix: 'cron', min: 35, max: 90, curseMin: -26, curseMax: -12 },
  { stat: 'critDmg', label: '% Crit Damage', prefix: 'Acri', suffix: 'tis', min: 45, max: 118, curseMin: -32, curseMax: -15 },
  { stat: 'flatBaseCrit', label: '% Flat Base Crit', prefix: 'Loxi', suffix: 'dra', min: 0.6, max: 1.8, decimal: true },
  { stat: 'haste', label: '% Attack Speed', prefix: 'Fury', suffix: 'dra', min: 16, max: 42, curseMin: -16, curseMax: -8 },
  { stat: 'skillDmgPct', label: '% Active Skill Damage', prefix: 'Arca', suffix: 'nex', min: 32, max: 82 },
  { stat: 'aoePct', label: '% Skill Area of Effect', prefix: 'Magna', suffix: 'ton', min: 18, max: 46, curseMin: -16, curseMax: -8 },
  { stat: 'cdr', label: '% Skill Cooldown Recovery', prefix: 'Chroni', suffix: 'vex', min: 12, max: 30, curseMin: -12, curseMax: -6 },
  { stat: 'elem', label: '% Elemental Damage', prefix: 'Igni', suffix: 'pha', min: 32, max: 78 },
  { stat: 'physDmgPct', label: '% Physical Damage', prefix: 'Bruta', suffix: 'nok', min: 32, max: 78 },
  { stat: 'projPct', label: '% Projectile Damage', prefix: 'Gali', suffix: 'tak', min: 30, max: 74, curseMin: -20, curseMax: -10 },
  { stat: 'meleeDmgPct', label: '% Melee Damage', prefix: 'Kera', suffix: 'tor', min: 30, max: 74 },
  { stat: 'minionDmgPct', label: '% Minion Damage', prefix: 'Necro', suffix: 'hex', min: 40, max: 96 },
  { stat: 'minionSpdPct', label: '% Minion Attack Speed', prefix: 'Horde', suffix: 'zul', min: 18, max: 44 },
  { stat: 'doubleHitChance', label: '% Double-Hit Chance', prefix: 'Gemi', suffix: 'duo', min: 8, max: 22 },
  { stat: 'parryDmgPct', label: '% Parry Counter Damage', prefix: 'Ripo', suffix: 'stal', min: 45, max: 110 },
  { stat: 'leech', label: '% Life Leech', prefix: 'Sangi', suffix: 'vor', min: 1.4, max: 3.8, decimal: true },
  { stat: 'move', label: '% Move Speed', prefix: 'Zeph', suffix: 'run', min: 10, max: 26, curseMin: -14, curseMax: -6 },
  { stat: 'armorPct', label: '% Armor', prefix: 'Ferro', suffix: 'bul', min: 20, max: 52, curseMin: -18, curseMax: -9 },
  { stat: 'esPct', label: '% Max Energy Shield', prefix: 'Aeth', suffix: 'ward', min: 20, max: 52, curseMin: -18, curseMax: -9 },
  { stat: 'evasionPct', label: '% Increased Evasion', prefix: 'Umbra', suffix: 'slip', min: 20, max: 52, curseMin: -18, curseMax: -9 },
  { stat: 'reloadSpeed', label: '% Reload Speed', prefix: 'Quik', suffix: 'mag', min: 18, max: 45, curseMin: -18, curseMax: -8 },
  { stat: 'chamberGainPct', label: '% Gunblade Chamber Speed', prefix: 'Chamb', suffix: 'bore', min: 22, max: 56 },
  { stat: 'auraEffPct', label: '% Aura Effect', prefix: 'Choir', suffix: 'sol', min: 12, max: 30 }
];

const CURSE_ONLY_POOL: Array<{ stat: string; label: string; min: number; max: number }> = [
  { stat: 'armorPct', label: '% Armor', min: -22, max: -10 },
  { stat: 'move', label: '% Move Speed', min: -14, max: -6 },
  { stat: 'flaskPct', label: '% Flask Healing', min: -20, max: -10 },
  { stat: 'evasionPct', label: '% Increased Evasion', min: -20, max: -10 },
  { stat: 'reloadSpeed', label: '% Reload Speed', min: -18, max: -8 },
  { stat: 'haste', label: '% Attack Speed', min: -12, max: -6 },
  { stat: 'crit', label: '% Increased Crit Chance', min: -22, max: -10 },
  { stat: 'maxLifePct', label: '% Max Life', min: -12, max: -6 }
];

const DISPOSITION_MULT: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 0.78,
  2: 0.94,
  3: 1.12,
  4: 1.32,
  5: 1.54
};

/** Deterministic 1★..5★ Weapon Disposition rating per weapon base (niche/early bases get higher disposition!). */
export function getWeaponDisposition(baseKey: string, baseDef?: { req?: number; twoH?: boolean }): 1 | 2 | 3 | 4 | 5 {
  const req = baseDef?.req ?? 20;
  let hash = 0;
  for (let i = 0; i < baseKey.length; i++) {
    hash = (hash * 31 + baseKey.charCodeAt(i)) % 997;
  }
  if (req <= 10) return hash % 3 === 0 ? 5 : 4;
  if (req <= 28) return (hash % 2 === 0 ? 4 : 5) as 4 | 5;
  if (req <= 48) return (hash % 3 === 0 ? 4 : 3) as 3 | 4;
  if (req <= 68) return (hash % 3 === 0 ? 3 : 2) as 2 | 3;
  return (hash % 4 === 0 ? 3 : hash % 2 === 0 ? 2 : 1) as 1 | 2 | 3;
}

export function dispositionStars(disp: 1 | 2 | 3 | 4 | 5): string {
  return '★'.repeat(disp) + '☆'.repeat(5 - disp);
}

export function brandRerollCost(rerollCount: number): number {
  return 15 + Math.min(10, Math.max(0, rerollCount)) * 5;
}

function pickUniqueSpecs(count: number, weaponKind?: string, wClass?: string): BrandStatSpec[] {
  const pool = BRAND_STAT_POOL.filter((spec) => {
    if (spec.stat === 'minionDmgPct' || spec.stat === 'minionSpdPct' || spec.stat === 'auraEffPct') {
      return wClass === 'sceptre' || wClass === 'staff' || Math.random() < 0.25;
    }
    if (spec.stat === 'reloadSpeed') {
      return wClass === 'crossbow' || wClass === 'gunblade' || Math.random() < 0.15;
    }
    if (spec.stat === 'chamberGainPct') {
      return wClass === 'gunblade' || weaponKind === 'gunblade';
    }
    if (spec.stat === 'projPct') {
      return weaponKind === 'ranged' || weaponKind === 'bow' || weaponKind === 'gunblade' || weaponKind === 'magic' || weaponKind === 'spellblade' || Math.random() < 0.25;
    }
    if (spec.stat === 'meleeDmgPct' || spec.stat === 'parryDmgPct') {
      return weaponKind === 'melee' || weaponKind === 'gunblade' || weaponKind === 'spellblade' || Math.random() < 0.2;
    }
    return true;
  });
  const avail = pool.length >= count ? [...pool] : [...BRAND_STAT_POOL];
  const out: BrandStatSpec[] = [];
  while (out.length < count && avail.length > 0) {
    const idx = Math.floor(Math.random() * avail.length);
    out.push(avail.splice(idx, 1)[0]);
  }
  return out;
}

export function rollBrandStats(
  disposition: 1 | 2 | 3 | 4 | 5,
  weaponKind?: string,
  wClass?: string
): { name: string; rolls: BrandRoll[] } {
  const dispMult = DISPOSITION_MULT[disposition] || 1;
  const posCount = Math.random() < 0.52 ? 3 : 2;
  const hasCurse = Math.random() < 0.48;
  // Classic Riven rule: 2 positives roll ~18% stronger than 3 positives; having a curse boosts all positives by +32%!
  const countBoost = posCount === 2 ? 1.18 : 1.0;
  const curseBoost = hasCurse ? 1.32 : 1.0;
  const totalMult = dispMult * countBoost * curseBoost;

  const chosen = pickUniqueSpecs(posCount, weaponKind, wClass);
  const rolls: BrandRoll[] = chosen.map((spec) => {
    const raw = spec.min + Math.random() * (spec.max - spec.min);
    const scaled = raw * totalMult;
    const value = spec.decimal ? Math.round(scaled * 10) / 10 : Math.max(1, Math.round(scaled));
    return { stat: spec.stat, label: spec.label, value };
  });

  if (hasCurse) {
    const used = new Set(rolls.map((r) => r.stat));
    const curseCandidates = CURSE_ONLY_POOL.filter((c) => !used.has(c.stat));
    const cursePick = curseCandidates[Math.floor(Math.random() * curseCandidates.length)] || CURSE_ONLY_POOL[0];
    const cVal = Math.round((cursePick.min + Math.random() * (cursePick.max - cursePick.min)) * (0.85 + dispMult * 0.2));
    rolls.push({
      stat: cursePick.stat,
      label: cursePick.label,
      value: Math.min(-3, cVal),
      isCurse: true
    });
  }

  const name =
    chosen.length >= 2
      ? `${chosen[0].prefix}-${chosen[1].prefix.toLowerCase()}${chosen[chosen.length - 1].suffix}`
      : `${chosen[0].prefix}${chosen[0].suffix}`;

  return { name, rolls };
}

export function createUnattunedBrand(): WeaponBrand {
  return {
    id: `brand_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    unattuned: true,
    weaponBase: null,
    weaponName: 'Unattuned Weapon Brand',
    disposition: 3,
    name: 'Veiled Prism Brand',
    rolls: [],
    rerollCount: 0,
    pendingRoll: null
  };
}

export function unveilBrand(
  brand: WeaponBrand,
  weaponBases: Record<string, { slot?: string; name?: string; req?: number; kind?: string; wClass?: string; twoH?: boolean }>,
  preferredBase?: string | null
): WeaponBrand {
  const validKeys = Object.keys(weaponBases).filter((k) => weaponBases[k]?.slot === 'main');
  const chosenKey =
    preferredBase && weaponBases[preferredBase]?.slot === 'main'
      ? preferredBase
      : validKeys[Math.floor(Math.random() * validKeys.length)] || 'sword';
  const def = weaponBases[chosenKey] || { name: chosenKey, req: 20, kind: 'melee' };
  const disp = getWeaponDisposition(chosenKey, def);
  const rolled = rollBrandStats(disp, def.kind, def.wClass);
  return {
    ...brand,
    unattuned: false,
    weaponBase: chosenKey,
    weaponName: def.name || chosenKey,
    disposition: disp,
    name: rolled.name,
    rolls: rolled.rolls,
    rerollCount: 0,
    pendingRoll: null
  };
}

export function formatBrandRoll(r: BrandRoll): string {
  const sign = r.value >= 0 ? '+' : '';
  return `${sign}${r.value}${r.label}`;
}

/** Crisp prismatic hexagonal crystal model SVG for a Weapon Brand */
export function brandCrystalSVG(brand: WeaponBrand | null | undefined, size = 38): string {
  const veiled = !brand || brand.unattuned;
  const uid = `bc_${Math.random().toString(36).slice(2, 7)}`;
  const stars = brand && !veiled ? brand.disposition : 0;
  const pipDots = Array.from({ length: 5 }, (_, i) => {
    const cx = 14 + i * 9;
    const on = i < stars;
    return `<circle cx="${cx}" cy="58" r="2.2" fill="${on ? '#fde047' : 'rgba(148,163,184,0.28)'}" stroke="#090b14" stroke-width="0.7"/>`;
  }).join('');
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 64 64" style="display:inline-block;vertical-align:middle;flex-shrink:0">` +
    `<defs>` +
    `<linearGradient id="${uid}_g" x1="0%" y1="0%" x2="100%" y2="100%">` +
    (veiled
      ? `<stop offset="0%" stop-color="#c084fc"/><stop offset="50%" stop-color="#6366f1"/><stop offset="100%" stop-color="#f472b6"/>`
      : `<stop offset="0%" stop-color="#f472b6"/><stop offset="35%" stop-color="#a855f7"/><stop offset="70%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#fde047"/>`) +
    `</linearGradient>` +
    `<radialGradient id="${uid}_c" cx="50%" cy="42%" r="48%">` +
    `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>` +
    `<stop offset="45%" stop-color="${veiled ? '#d8b4fe' : '#e879f9'}" stop-opacity="0.7"/>` +
    `<stop offset="100%" stop-color="#1e1038" stop-opacity="0.95"/>` +
    `</radialGradient>` +
    `</defs>` +
    `<polygon points="32,4 56,18 56,44 32,56 8,44 8,18" fill="#120c24" stroke="url(#${uid}_g)" stroke-width="3"/>` +
    `<polygon points="32,9 50,20 50,41 32,51 14,41 14,20" fill="url(#${uid}_c)" stroke="#ffffff" stroke-opacity="0.45" stroke-width="1"/>` +
    `<polygon points="32,14 44,29 32,45 20,29" fill="url(#${uid}_g)" fill-opacity="0.82" stroke="#ffffff" stroke-width="1"/>` +
    `<line x1="32" y1="9" x2="32" y2="51" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1"/>` +
    `<line x1="14" y1="20" x2="50" y2="41" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/>` +
    `<line x1="50" y1="20" x2="14" y2="41" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1"/>` +
    (veiled
      ? `<text x="32" y="34" text-anchor="middle" fill="#ffffff" font-size="18" font-weight="bold" font-family="monospace">?</text>`
      : `<polygon points="32,21 38,29 32,37 26,29" fill="#ffffff" fill-opacity="0.9"/>` + pipDots) +
    `</svg>`
  );
}

/** Crisp Weapon Brand Socket bezel model SVG (empty engraved void-gold recess vs filled prismatic Brand crystal) */
export function brandSocketSVG(filled: boolean, size = 22): string {
  const uid = `bs_${Math.random().toString(36).slice(2, 7)}`;
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 32 32" style="display:inline-block;vertical-align:middle;flex-shrink:0">` +
    `<defs><linearGradient id="${uid}" x1="0%" y1="0%" x2="100%" y2="100%">` +
    `<stop offset="0%" stop-color="#f472b6"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#38bdf8"/>` +
    `</linearGradient></defs>` +
    `<polygon points="16,2 29,9 29,23 16,30 3,23 3,9" fill="${filled ? '#24103e' : '#0c101c'}" stroke="${filled ? `url(#${uid})` : '#7c6aa8'}" stroke-width="2.2"/>` +
    (filled
      ? `<polygon points="16,6 24,16 16,26 8,16" fill="url(#${uid})" stroke="#ffffff" stroke-width="1"/><circle cx="16" cy="16" r="3" fill="#ffffff"/>`
      : `<polygon points="16,8 22,16 16,24 10,16" fill="none" stroke="#5b4d82" stroke-width="1.2" stroke-dasharray="2 2"/>`) +
    `</svg>`
  );
}

/** Luminous Brand Flux currency icon SVG */
export function brandFluxSVG(size = 18): string {
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 28 28" style="display:inline-block;vertical-align:middle;flex-shrink:0">` +
    `<circle cx="14" cy="14" r="11" fill="#1d0f36" stroke="#e879f9" stroke-width="2"/>` +
    `<path d="M14 5 C19 10, 20 15, 14 23 C8 15, 9 10, 14 5 Z" fill="#c084fc"/>` +
    `<path d="M14 8 C16.5 11.5, 17 15, 14 20 C11 15, 11.5 11.5, 14 8 Z" fill="#38bdf8"/>` +
    `<circle cx="14" cy="14" r="2.6" fill="#ffffff"/>` +
    `</svg>`
  );
}
