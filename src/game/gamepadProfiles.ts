/**
 * Gamepad brand detection & platform-accurate button prompt mapping.
 * Recognizes PlayStation (DualSense / DualShock / Sony 054c),
 * Xbox (XInput / Xbox 360 / One / Series / Microsoft 045e),
 * Nintendo (Switch Pro / Joy-Con / 057e), and generic standard controllers.
 */

export type PadBrand = 'playstation' | 'xbox' | 'nintendo' | 'generic';
export type PadPromptPref = 'auto' | 'playstation' | 'xbox' | 'nintendo';

export const PAD_PROMPT_OPTIONS: PadPromptPref[] = ['auto', 'playstation', 'xbox', 'nintendo'];

export interface PadPrompts {
  brand: PadBrand;
  brandName: string;
  /** Standard button 0 (bottom face button: Xbox A / PS ✕ / Nintendo B) */
  confirm: string;
  /** Standard button 1 (right face button: Xbox B / PS ○ / Nintendo A) */
  cancel: string;
  /** Standard button 2 (left face button: Xbox X / PS □ / Nintendo Y) */
  attack: string;
  /** Standard button 3 (top face button: Xbox Y / PS △ / Nintendo X) */
  use: string;
  /** Standard button 4 */
  lb: string;
  /** Standard button 5 */
  rb: string;
  /** Standard button 6 */
  lt: string;
  /** Standard button 7 */
  rt: string;
  /** Standard button 8 */
  select: string;
  /** Standard button 9 */
  start: string;
  lstick: string;
  rstick: string;
  accentColor: string;
}

const PROFILES: Record<PadBrand, PadPrompts> = {
  playstation: {
    brand: 'playstation',
    brandName: 'PlayStation',
    confirm: '✕',
    cancel: '○',
    attack: '□',
    use: '△',
    lb: 'L1',
    rb: 'R1',
    lt: 'L2',
    rt: 'R2',
    select: 'Share',
    start: 'Options',
    lstick: 'L-Stick',
    rstick: 'R-Stick',
    accentColor: '#6bb8ff'
  },
  xbox: {
    brand: 'xbox',
    brandName: 'Xbox',
    confirm: 'A',
    cancel: 'B',
    attack: 'X',
    use: 'Y',
    lb: 'LB',
    rb: 'RB',
    lt: 'LT',
    rt: 'RT',
    select: 'View',
    start: 'Menu',
    lstick: 'L-Stick',
    rstick: 'R-Stick',
    accentColor: '#6be38a'
  },
  nintendo: {
    brand: 'nintendo',
    brandName: 'Nintendo',
    confirm: 'B',
    cancel: 'A',
    attack: 'Y',
    use: 'X',
    lb: 'L',
    rb: 'R',
    lt: 'ZL',
    rt: 'ZR',
    select: '−',
    start: '+',
    lstick: 'L-Stick',
    rstick: 'R-Stick',
    accentColor: '#ff7b89'
  },
  generic: {
    brand: 'generic',
    brandName: 'Standard Controller',
    confirm: 'A',
    cancel: 'B',
    attack: 'X',
    use: 'Y',
    lb: 'LB',
    rb: 'RB',
    lt: 'LT',
    rt: 'RT',
    select: 'Back',
    start: 'Start',
    lstick: 'L-Stick',
    rstick: 'R-Stick',
    accentColor: '#f2c14e'
  }
};

export function detectGamepadBrand(gamepadId: string): PadBrand {
  const id = (gamepadId || '').toLowerCase();
  if (!id) return 'generic';

  // PlayStation: DualSense, DualShock 3/4, Sony Vendor ID 054c, iOS/macOS "Wireless Controller"
  if (
    id.includes('dualsense') ||
    id.includes('dualshock') ||
    id.includes('playstation') ||
    id.includes('sony') ||
    id.includes('054c') ||
    id.includes('ps5') ||
    id.includes('ps4') ||
    id.includes('ps3') ||
    id.includes('sixaxis') ||
    id.includes('scuf reflex') ||
    id.includes('wireless controller')
  ) {
    return 'playstation';
  }

  // Nintendo: Switch Pro Controller, Joy-Con, Vendor ID 057e
  if (
    id.includes('nintendo') ||
    id.includes('joy-con') ||
    id.includes('joycon') ||
    id.includes('pro controller') ||
    id.includes('switch') ||
    id.includes('057e')
  ) {
    return 'nintendo';
  }

  // Xbox: Xbox 360 / One / Series X|S, XInput, Microsoft Vendor ID 045e, common Xbox-layout pads
  if (
    id.includes('xbox') ||
    id.includes('x-box') ||
    id.includes('xinput') ||
    id.includes('microsoft') ||
    id.includes('045e') ||
    id.includes('razer wolverine') ||
    id.includes('scuf instinct') ||
    id.includes('8bitdo')
  ) {
    return 'xbox';
  }

  return 'generic';
}

export function resolvePadPrompts(gamepadId: string, pref: PadPromptPref = 'auto'): PadPrompts {
  if (pref !== 'auto' && PROFILES[pref]) {
    return PROFILES[pref];
  }
  const detected = detectGamepadBrand(gamepadId);
  return PROFILES[detected];
}

export function formatPadHintBar(p: PadPrompts): string {
  return (
    `${p.lstick}/D-pad · Jump ${p.confirm} · Attack ${p.attack} · Dodge ${p.cancel} · ` +
    `Skills ${p.rb}/${p.lt}/${p.rt} · Flask ${p.lb} · Use ${p.use} · Recall ${p.select} · Bag ${p.start} · ` +
    `Menu: ${p.lstick} Cursor · ${p.confirm} Click/Drag · ${p.rstick} Scroll`
  );
}
