/**
 * Gear & Grave — Semantic Versioning 2.0.0 (https://semver.org/)
 *
 * Central version registry and strict SemVer 2.0.0 parser, validator,
 * precedence comparator, and compatibility checker shared across:
 *   1. Application & package.json releases
 *   2. Save file schemas & automated save migration
 *   3. Live Co-op WebSocket protocol handshakes
 *   4. In-game release notes & changelog
 */

export const APP_VERSION = '1.0.0';
export const SAVE_SCHEMA_VERSION = '1.0.0';
export const COOP_PROTOCOL_VERSION = '1.0.0';

/**
 * Official SemVer 2.0.0 ECMAScript-compatible regular expression.
 * Enforces no leading zeroes on numeric identifiers, valid ASCII [0-9A-Za-z-],
 * non-empty dot-separated pre-release and build metadata segments.
 */
export const SEMVER_REGEX =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

const DIGITS_ONLY = /^(0|[1-9]\d*)$/;

export interface ParsedSemVer {
  raw: string;
  major: number;
  minor: number;
  patch: number;
  prerelease: (number | string)[];
  build: string[];
}

export function isValidSemVer(input: unknown): input is string {
  return typeof input === 'string' && SEMVER_REGEX.test(input);
}

/**
 * Strictly parses a SemVer 2.0.0 string.
 * Note per spec: strings with a leading "v" (e.g. "v1.2.3") are NOT valid SemVer.
 */
export function parseSemVer(input: unknown): ParsedSemVer | null {
  if (typeof input !== 'string') return null;
  const m = SEMVER_REGEX.exec(input);
  if (!m) return null;
  const major = Number(m[1]);
  const minor = Number(m[2]);
  const patch = Number(m[3]);
  const prerelease = m[4]
    ? m[4].split('.').map((id) => (DIGITS_ONLY.test(id) ? Number(id) : id))
    : [];
  const build = m[5] ? m[5].split('.') : [];
  return { raw: input, major, minor, patch, prerelease, build };
}

/**
 * Compares two SemVer 2.0.0 strings according to Section 11 Precedence rules:
 * - Major, minor, patch compared numerically.
 * - Normal version has higher precedence than a pre-release version with equal core.
 * - Pre-release identifiers compared left-to-right:
 *     - Digits-only compared numerically.
 *     - Alphanumeric/hyphen compared lexically in ASCII sort order.
 *     - Numeric identifiers always have lower precedence than non-numeric.
 *     - Larger set of fields has higher precedence if preceding identifiers match.
 * - Build metadata is ALWAYS ignored for precedence.
 *
 * Returns -1 if a < b, 0 if equal precedence, 1 if a > b.
 */
export function compareSemVer(a: string, b: string): -1 | 0 | 1 {
  const pa = parseSemVer(a);
  const pb = parseSemVer(b);
  if (!pa || !pb) {
    if (!pa && !pb) return 0;
    return pa ? 1 : -1;
  }
  if (pa.major !== pb.major) return pa.major < pb.major ? -1 : 1;
  if (pa.minor !== pb.minor) return pa.minor < pb.minor ? -1 : 1;
  if (pa.patch !== pb.patch) return pa.patch < pb.patch ? -1 : 1;

  const aPre = pa.prerelease;
  const bPre = pb.prerelease;
  if (aPre.length === 0 && bPre.length === 0) return 0;
  if (aPre.length === 0) return 1; // Normal > Pre-release
  if (bPre.length === 0) return -1;

  const len = Math.max(aPre.length, bPre.length);
  for (let i = 0; i < len; i++) {
    if (i >= aPre.length) return -1; // Shorter set < Larger set
    if (i >= bPre.length) return 1;
    const ai = aPre[i];
    const bi = bPre[i];
    if (ai === bi) continue;
    const aNum = typeof ai === 'number';
    const bNum = typeof bi === 'number';
    if (aNum && bNum) return (ai as number) < (bi as number) ? -1 : 1;
    if (aNum && !bNum) return -1; // Numeric < Non-numeric
    if (!aNum && bNum) return 1;
    // Strict ASCII lexical comparison
    return String(ai) < String(bi) ? -1 : 1;
  }
  return 0;
}

export type SemVerCompatStatus =
  | 'exact'
  | 'compatible_older'
  | 'compatible_newer'
  | 'incompatible_major'
  | 'incompatible_zero_minor'
  | 'invalid';

export interface SemVerCompatResult {
  compatible: boolean;
  status: SemVerCompatStatus;
  clientVersion: string;
  serverVersion: string;
  message: string;
}

/**
 * Evaluates SemVer 2.0.0 compatibility between a client and server (or save and engine):
 * - For MAJOR >= 1: identical MAJOR versions are backward-compatible.
 * - For MAJOR === 0 (initial development): both MAJOR and MINOR must match.
 */
export function checkSemVerCompat(clientVer: string, serverVer: string, label = 'Co-op protocol'): SemVerCompatResult {
  const pc = parseSemVer(clientVer);
  const ps = parseSemVer(serverVer);
  if (!pc || !ps) {
    return {
      compatible: false,
      status: 'invalid',
      clientVersion: clientVer || 'unknown',
      serverVersion: serverVer || 'unknown',
      message: `Invalid ${label} version (client: ${clientVer || 'missing'}, server: ${serverVer || 'missing'}). Refresh to update.`
    };
  }

  if (pc.major !== ps.major) {
    return {
      compatible: false,
      status: 'incompatible_major',
      clientVersion: clientVer,
      serverVersion: serverVer,
      message: `${label} mismatch: your client is ${clientVer}, but the server requires ${ps.major}.x.x (${serverVer}). Refresh or update to play together.`
    };
  }

  if (ps.major === 0 && pc.minor !== ps.minor) {
    return {
      compatible: false,
      status: 'incompatible_zero_minor',
      clientVersion: clientVer,
      serverVersion: serverVer,
      message: `Pre-1.0 ${label} mismatch: client ${clientVer} vs server ${serverVer}. Refresh to update.`
    };
  }

  const cmp = compareSemVer(clientVer, serverVer);
  if (cmp === 0) {
    return {
      compatible: true,
      status: 'exact',
      clientVersion: clientVer,
      serverVersion: serverVer,
      message: `${label} ${clientVer} (exact match)`
    };
  }
  if (cmp < 0) {
    return {
      compatible: true,
      status: 'compatible_older',
      clientVersion: clientVer,
      serverVersion: serverVer,
      message: `Connected (${label} ${clientVer} → server ${serverVer}). A newer compatible update is available.`
    };
  }
  return {
    compatible: true,
    status: 'compatible_newer',
    clientVersion: clientVer,
    serverVersion: serverVer,
    message: `Connected (${label} ${clientVer} with server ${serverVer}).`
  };
}

export interface ReleaseNoteEntry {
  version: string;
  date: string;
  title: string;
  saveSchema: string;
  coopProtocol: string;
  changes: {
    added?: string[];
    changed?: string[];
    fixed?: string[];
  };
}

export const RELEASE_NOTES: ReleaseNoteEntry[] = [
  {
    version: '1.0.0',
    date: '2026-12-06',
    title: 'Initial Stable SemVer 2.0.0 Release & Hub Recall',
    saveSchema: '1.0.0',
    coopProtocol: '1.0.0',
    changes: {
      added: [
        'Adopted Semantic Versioning 2.0.0 across App, Save Schema, Co-op Protocol, and Release Notes.',
        'Automatic & manual Save File Migration system with JSON Export / Import and automatic pre-upgrade backups.',
        'Co-op protocol SemVer compatibility validation on party creation, joining, and server health checks.',
        'Hub Recall channel (3.0s cast via [B], Controller Back/Share/View, HUD button, or Mobile ⌂ Hub) — disabled in boss rooms and interrupted on taking damage.'
      ],
      changed: [
        'Reworked Pinnacle, Region, Trial, and Secret Bosses with multi-phase mechanics and signature attacks.',
        'Added explicit Mobile Enemy Lock-On button with solid-wall line-of-sight checks.'
      ],
      fixed: [
        'Co-op enemies now target and draw aggro from all party members in the zone.',
        'Co-op loot drops and boss rewards now sync properly to party guests.',
        'Fixed oversized remote player skill VFX and controller-to-keyboard mode flickering.'
      ]
    }
  }
];
